"""Hook voice-over: text -> timed WAV.

usage: python3 make_voice.py [script.json]
needs: ffmpeg on PATH, pip install edge-tts

Reads  script.json  = [["N","line one"], ["N","line two"], ...]
Writes mix.wav, voice_raw.wav, timing.json (per-line start/end).

Timing is frame-exact: 30 fps, lead 0.12 s, gap 0.10 s, then a 2.30 s
tail for the end card. Re-run after editing script.json and the visuals
re-time themselves (hook_shots.js reads BEATS from data.js).
"""
import asyncio, json, os, shutil, subprocess, sys, wave
import edge_tts

ROOT = os.path.dirname(os.path.abspath(__file__))
FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"
SCRIPT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "script.json")
FPS = 30
LEAD = 0.12
GAP = 0.10
TAIL_HOLD = 0.30
CARD = 2.00

VOICES = {
    "N": dict(voice="en-US-BrianNeural", rate="+10%", pitch="+2Hz"),
    "C": dict(voice="en-US-ChristopherNeural", rate="-4%", pitch="-14Hz"),
}


def dur_of(path):
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


async def synth(i, speaker, text):
    out = os.path.join(ROOT, "lines", f"{i:02d}_{speaker}.mp3")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    await edge_tts.Communicate(text, **VOICES[speaker]).save(out)
    return out


def to_wav(mp3, i, speaker):
    out = os.path.join(ROOT, "lines", f"{i:02d}_{speaker}.wav")
    filt = []
    if speaker == "C":
        filt = ["-af", "asetrate=44100*0.93,atempo=1.0752,aecho=0.8:0.55:18:0.22"]
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", mp3, *filt,
                    "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", out], check=True)
    return out


async def main():
    lines = json.load(open(SCRIPT, encoding="utf-8"))
    files, texts, speakers = [], [], []
    for i, (sp, text) in enumerate(lines):
        mp3 = await synth(i, sp, text)
        files.append(to_wav(mp3, i, sp))
        texts.append(text)
        speakers.append(sp)
        print(i, sp, text)

    timing, t = [], LEAD
    with wave.open(os.path.join(ROOT, "voice_raw.wav"), "wb") as out:
        out.setnchannels(1); out.setsampwidth(2); out.setframerate(44100)
        out.writeframes(b"\x00\x00" * int(44100 * LEAD))
        for j, f in enumerate(files):
            with wave.open(f, "rb") as w:
                d = w.readframes(w.getnframes())
                ln = w.getnframes() / 44100.0
            out.writeframes(d)
            timing.append({"t0": round(t, 3), "t1": round(t + ln, 3), "text": texts[j], "speaker": speakers[j]})
            t += ln
            if j < len(files) - 1:
                out.writeframes(b"\x00\x00" * int(44100 * GAP))
                t += GAP

    voice_end = t
    total = voice_end + TAIL_HOLD + CARD
    total = round(-(-total * FPS // 1) / FPS, 3)  # ceil to frame

    subprocess.run([FF, "-y", "-loglevel", "error", "-i", os.path.join(ROOT, "voice_raw.wav"),
                    "-af", f"aformat=channel_layouts=stereo,apad=whole_dur={total},loudnorm=I=-15:TP=-1.5:LRA=11",
                    "-ar", "44100", "-t", str(total), "-c:a", "pcm_s16le",
                    os.path.join(ROOT, "mix.wav")], check=True)

    json.dump({"lines": timing, "voiceEnd": round(voice_end, 3), "total": total},
              open(os.path.join(ROOT, "timing.json"), "w"), indent=1)
    print("voice duration", round(voice_end, 2), "s -> hook", total, "s",
          f"({int(round(total * FPS))} frames)")


asyncio.run(main())
