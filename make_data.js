// timing.json + mix.wav -> data.js  (ENV for lip-sync, BEATS for shot timing)
const fs = require('fs');
const path = require('path');
const root = __dirname;

const timing = JSON.parse(fs.readFileSync(path.join(root, 'timing.json'), 'utf8'));
const FPS = 30;
const lines = timing.lines.map(l => [l.t0, l.t1]);
const total = timing.total;
const frames = Math.ceil(total * FPS) + 2;

// ---- read mono 16-bit PCM wav -> per-frame RMS envelope ----
let env = new Array(frames).fill(0);
const wavPath = path.join(root, 'mix.wav');
if (fs.existsSync(wavPath)) {
  const buf = fs.readFileSync(wavPath);
  let off = 12, dataOff = -1, dataLen = 0, channels = 1, rate = 44100, bits = 16;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') {
      channels = buf.readUInt16LE(off + 10);
      rate = buf.readUInt32LE(off + 12);
      bits = buf.readUInt16LE(off + 22);
    } else if (id === 'data') { dataOff = off + 8; dataLen = size; break; }
    off += 8 + size + (size % 2);
  }
  if (dataOff > 0 && bits === 16) {
    const n = Math.min(dataLen, buf.length - dataOff) / 2;
    const samples = new Float32Array(n);
    for (let i = 0; i < n; i++) samples[i] = buf.readInt16LE(dataOff + i * 2) / 32768;
    const per = rate / FPS;
    const tmp = [];
    for (let f = 0; f < frames; f++) {
      const a = Math.floor(f * per), b = Math.min(n, Math.floor((f + 1) * per));
      let s = 0;
      for (let i = a; i < b; i++) s += samples[i] * samples[i];
      tmp.push(b > a ? Math.sqrt(s / (b - a)) : 0);
    }
    const loud = tmp.filter(v => v > 0.01).sort((a, b) => a - b);
    const ref = loud.length ? loud[Math.floor(loud.length * 0.95)] : 1;
    env = tmp.map(v => Math.min(1, Math.round((v / Math.max(1e-6, ref)) * 100) / 100));
  }
}

const js =
  `export const WORDS=[];\n` +
  `export const CHUNKS=[];\n` +
  `export const ENV=${JSON.stringify(env)};\n` +
  `export const AUDIO_DUR=${total.toFixed(2)};\n` +
  `export const BEATS=${JSON.stringify(lines)};\n` +
  `export const TOTAL=${total.toFixed(3)};\n`;
fs.writeFileSync(path.join(root, 'data.js'), js);
console.log(`data.js  ${frames} env frames · ${lines.length} beats · total ${total}s`);
