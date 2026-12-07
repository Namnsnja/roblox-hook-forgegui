# Roblox hook — 7–8 s vertical intro (ForgeGUI clips)

A reusable, code-only Roblox-world hook that sits **in front of** every clipped
video. No green screen, no keying — drop the MP4 before your clip in CapCut.

- 1080 × 1920, 30 fps, ~7.8 s
- Structure: reaction → "game dev is cooked" → town reveal → "let me show you" → CTA card
- Voice (Edge-TTS), envelope, render — **all on GitHub Actions**, not on your PC

## How it works

```
script.json ──► make_voice.py ──► mix.wav + timing.json
                                     │
                    make_data.js ────┤ (ENV for lip-sync, BEATS for shot timing)
                                     ▼
              engine.js + hook_shots.js ──build──► film.js ──► film-render.js ──► final.mp4
```

Shot boundaries are derived from the **voiced line timings**, so if you edit a
line the visuals re-time themselves automatically.

## Change the line (the normal workflow)

1. Edit `script.json`:
   ```json
   [["N","Nah."],["N","Game dev is cooked."],["N","This AI built a whole Roblox game."],["N","Let me show you."]]
   ```
2. Commit / upload it.
3. Actions runs `hook-render` → release `hook-<n>` → download `final.mp4`.

That's it. ~10 min per hook, no local rendering.

## Local preview (optional, cheap)

```bash
npm install
npx playwright install chromium
node make_data.js && node build.js
node film-render.js still 0.5 3.6 7.3
```

`stills/` gets JPEGs. Render the full thing with `node film-render.js all`
(set `WORKERS=4`). You normally don't need this — use Actions.

## Files

| File | Job |
|---|---|
| `engine.js` | town, rigs, faces, camera helpers (shared with the short pipeline) |
| `hook_shots.js` | the 5 beats + end card |
| `script.json` | the spoken lines |
| `make_voice.py` | Edge-TTS → `mix.wav`, per-line `timing.json` |
| `make_data.js` | WAV → `ENV`, `BEATS` → `data.js` |
| `build.js` | concat → `film.js` |
| `film-render.js` | Playwright + ffmpeg render harness |
| `.github/workflows/render.yml` | the cloud pipeline |

## Notes

- The end-card logo is a placeholder ("FG"). Swap it for the real ForgeGUI
  logo in the edit, or send a PNG and I'll add texture support.
- Campaign rules: dedicated Roblox account, bio line, logo ≥ 2 s,
  `#forgeguipartner #robloxdev #roblox`, pinned comment, max 3 posts/day.
- Hook is 1080×1920/30. If the clip master is 1440×2560/60, downscale the clip
  once — don't uprender the hook.
