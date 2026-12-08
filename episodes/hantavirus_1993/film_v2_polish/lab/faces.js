'use strict';
let OUT, octx;
window.ready = (async () => {
  for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
const AIR = { jaw: 0.55, fearMouth: 1, fearBrow: 1, browIn: 1, browUp: 0.5, open: 1.2, wide: 0.6, neck: 1, flare: 1, nostril: 1, pitch: -0.12, sweat: 0.9, cyan: 0.3, tear: 0.35, strain: 0.3 };
const SETS = [
  [ ['air hunger', AIR], ['gasp in (eyes squeezed)', Object.assign({}, AIR, { jaw: 0.8, squint: 0.85, open: 1, wide: 0, pitch: -0.25 })], ['pleading', { jaw: 0.3, fearMouth: 0.6, fearBrow: 1, browIn: 1, open: 1.1, wide: 0.3, tear: 0.8, stream: 0.7, lookY: -0.2, cyan: 0.2, neck: 0.6 }], ['fear (closed)', { fearBrow: 1, browIn: 1, fearMouth: 0.5, press: 0.4, jaw: 0.1, open: 1.25, wide: 0.8, lookX: -0.3 }] ],
];
window.renderFrame = t => {
  const i = Math.floor(t), set = SETS[i]; const ctx = octx; ctx.fillStyle = '#3a3040'; ctx.fillRect(0, 0, W, H);
  set.forEach(([name, ex], k) => { const x = 270 + (k % 2) * 540, y = 380 + Math.floor(k / 2) * 900;
    ctx.save(); ctx.beginPath(); ctx.rect((k % 2) * 540, Math.floor(k / 2) * 960, 540, 960); ctx.clip();
    hvFace(ctx, x, y, 0.95, HV.runner, Object.assign({ yaw: 0.1 }, ex), LT, 1.3); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = '700 34px Inter'; ctx.textAlign = 'center'; ctx.fillText(name, x, Math.floor(k / 2) * 960 + 920); });
};
