// ============================================================
//  HOOK  — 7-8 s vertical intro for ForgeGUI clips
//  Built from engine.js (town + rigs) + this file.
//  Shot timing follows the voiced lines (BEATS from data.js),
//  so re-recording the voice re-times the visuals automatically.
// ============================================================

const S = [];
const shot = (t0, t1, fn) => S.push({ t0, t1, fn });
const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cl = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, k) => a + (b - a) * k;
const DEF = { yaw: 0, pitch: 0.1, zoom: 1, fov: 35, roll: 0 };
function mv(box, k, a, b = {}, hand = 0) {
  const q = ss(k), o = {};
  for (const key in DEF) { const va = a[key] ?? DEF[key], vb = b[key] ?? va; o[key] = va + (vb - va) * q; }
  if (hand) { o.yaw += Math.sin(T * 1.3) * 0.02 * hand; o.pitch += Math.sin(T * 1.7 + 1) * 0.014 * hand; }
  return fit(box, o);
}
const lerpCam = (a, b, k) => ({
  pos: a.pos.clone().lerp(b.pos, ss(k)),
  look: a.look.clone().lerp(b.look, ss(k)),
  up: a.up.clone().lerp(b.up, ss(k)).normalize(),
  fov: lerp(a.fov, b.fov, ss(k))
});
const pop = k => 1 + 0.45 * (1 - ss(k * 7));
const envAt = t => ENV[Math.min(ENV.length - 1, Math.max(0, Math.round(t * 30)))];
const talkMouth = t => { const e = envAt(t); return e > 0.42 ? 'talk' : e > 0.14 ? 'o' : 'flat'; };
const B = BEATS;

// ---------- 1. "Nah."  (extreme close-up, wide eyes) ----------
shot(B[0][0], B[0][1] + 0.12, (u, t, k) => {
  mood('day'); banner.visible = false; fountain.visible = false; race.visible = false;
  put(guy, 0, 0, 0, 0);
  guy.pose({ aLx: -0.12, aRx: -0.12, aLz: 0.1, aRz: 0.1 });
  guy.face({ eyes: 'wide', mouth: talkMouth(t), brow: 'up' });
  return {
    cam: mv(ptsBox([[-0.45, 1.55, -0.5], [0.45, 3.12, 0.5]]), k,
      { yaw: 0.07, pitch: 0.05, zoom: 1.14, fov: 33 },
      { yaw: 0.10, pitch: 0.04, zoom: 1.02 }, 3),
    fx: () => { impact('NAH.', W / 2, 1030, 118 * pop(k), '#ffd21f', -0.05); }
  };
});

// ---------- 2. "Game dev is cooked."  (hands out, disbelief) ----------
shot(B[0][1] + 0.12, B[1][1] + 0.12, (u, t, k) => {
  mood('day'); banner.visible = false; fountain.visible = false; race.visible = false;
  put(guy, 0, 0, 0, 0);
  guy.pose({ aLx: -0.35, aRx: -0.35, aLz: 0.95, aRz: 0.95, tx: -0.03 });
  guy.face({ eyes: 'wide', mouth: talkMouth(t), brow: 'angry' });
  return {
    cam: mv(ptsBox([[-0.65, 0.75, -0.6], [0.65, 3.12, 0.6]]), k,
      { yaw: -0.16, pitch: 0.05, zoom: 1.1, fov: 34 },
      { yaw: -0.04, pitch: 0.02, zoom: 1.0 }, 2),
    fx: () => { if (k > 0.32) impact('GAME DEV IS COOKED', W / 2, 1035, 54 * pop(k - 0.32), '#ff5a3a', -0.04); }
  };
});

// ---------- 3. "This AI built a whole Roblox game."  (town reveal) ----------
shot(B[1][1] + 0.12, B[2][1] + 0.12, (u, t, k) => {
  mood('day'); banner.visible = false; fountain.visible = false; race.visible = false;
  put(guy, 0, 0, 0, 0);
  guy.pose({ aLx: -0.2, aRx: -0.2, aLz: 1.15, aRz: 1.15 });
  guy.face({ eyes: 'happy', mouth: talkMouth(t), brow: 'up' });
  return {
    cam: lerpCam(
      cam([1.6, 2.9, 3.8], [0, 2.45, -3], 44),
      cam([-6.6, 4.2, 9.6], [3.0, 2.6, -7], 52), k),
    fx: () => { if (k > 0.45) impact('A WHOLE GAME', W / 2, 250, 64 * pop(k - 0.45), '#3fe0ff', -0.03); }
  };
});

// ---------- 4. "Let me show you."  (lean in, flash out) ----------
shot(B[2][1] + 0.12, B[3][1] + 0.30, (u, t, k) => {
  mood('day'); banner.visible = false; fountain.visible = false; race.visible = false;
  put(guy, 0, 0, 0, 0);
  guy.pose({ aLx: -1.15, aRx: -0.3, aLz: 0.18, aRz: 0.1, tx: 0.05, hx: 0.04 });
  guy.face({ eyes: 'half', mouth: talkMouth(t), brow: 'angry' });
  return {
    cam: mv(ptsBox([[-0.5, 1.1, -0.55], [0.5, 3.12, 0.55]]), k,
      { yaw: 0.12, pitch: 0.06, zoom: 1.06, fov: 33 },
      { yaw: 0.04, pitch: 0.03, zoom: 0.94 }, 2),
    fx: () => {
      if (k > 0.9) flash(0.9 * ss((k - 0.9) / 0.1));
    }
  };
});

// ---------- 5. end card (logo + CTA, 2.0 s) ----------
shot(B[3][1] + 0.30, TOTAL, (u, t, k) => {
  mood('day'); banner.visible = false; fountain.visible = false; race.visible = false;
  put(guy, 0, 0, 0, 0); guy.face({ eyes: 'happy', mouth: 'smile' });
  return {
    cam: mv(ptsBox([[-2, 0, -2], [2, 3, 2]]), 0, { yaw: 0, pitch: 0.1, fov: 35 }),
    fx: () => endCard(k)
  };
});

function endCard(k) {
  const g = octx;
  g.fillStyle = '#0b0d12'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * 0.44, 30, W / 2, H * 0.44, W * 1.05);
  gr.addColorStop(0, 'rgba(0,176,111,0.30)');
  gr.addColorStop(0.55, 'rgba(0,110,90,0.08)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  const a = ss(cl(k * 3.2));
  g.save(); g.globalAlpha = a;
  g.textAlign = 'center'; g.textBaseline = 'middle';

  // logo block (placeholder — swap for the real ForgeGUI PNG in the edit)
  g.fillStyle = '#00b06f';
  g.beginPath(); g.roundRect(W / 2 - 64, 330, 128, 128, 30); g.fill();
  g.fillStyle = '#06110d'; g.font = '900 66px InterB, Arial Black, sans-serif';
  g.fillText('FG', W / 2, 398);

  g.fillStyle = '#ffffff'; g.font = '900 74px InterB, Arial Black, sans-serif';
  g.fillText('forgegui.com', W / 2, 560);

  g.fillStyle = '#9fb0c8'; g.font = '700 30px InterB, Arial Black, sans-serif';
  g.fillText('The Best AI Tool for Roblox Devs', W / 2, 632);

  g.globalAlpha = a * 0.85;
  g.fillStyle = '#00b06f';
  g.beginPath(); g.roundRect(W / 2 - 150, 720, 300, 6, 3); g.fill();

  g.globalAlpha = a; g.fillStyle = '#e8eef8'; g.font = '700 26px InterB, Arial Black, sans-serif';
  g.fillText('let me show you \u2193', W / 2, 780);
  g.restore();
}

// ---------- driver ----------
const DUR = TOTAL;
window.SHOT_COUNT = S.length;
window.SHOTS = S.map(s => [s.t0, s.t1]);
window.DUR = DUR;
function draw(t) {
  T = t; octx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  if (t >= DUR) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); return; }
  const s = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  reset();
  const u = t - s.t0, k = cl(u / (s.t1 - s.t0));
  const r = s.fn(u, t, k);
  ACT.forEach((a, i) => { if (a.kind === 'human' && a.root.visible) a.head.rotation.z += Math.sin(t * 1.6 + i) * 0.03; });
  applyCam(r.cam); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  octx.drawImage(renderer.domElement, 0, 0, W, H);
  vignette(); r.fx && r.fx(); caption(t);
}
window.renderFrame = t => { draw(t); return out.toDataURL('image/jpeg', 0.92); };
window.renderShot = (i, tt) => { const s = S[i - 1]; return window.renderFrame(tt ?? (s.t0 + s.t1) / 2); };
document.fonts.load('900 60px InterB').then(() => { window.ready = true; });
