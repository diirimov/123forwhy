'use strict';
let OUT, octx;
window.ready = (async () => {
  for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
// page = floor(t): [persona, [preset names...]] 3x3 grid
const PAGES = [
  ['runner', ['joy', 'laughing', 'tender', 'concern', 'effort', 'panic', 'gasp', 'pleading', 'exhausted']],
  ['runner', ['sob', 'numb', 'worry', 'determined', 'shock', 'fever', 'realize', 'focus', 'listening']],
  ['fian',   ['joy', 'laughing', 'tender', 'fever', 'exhausted', 'worry', 'panic', 'pleading', 'sob']],
  ['doc',    ['concern', 'shock', 'realize', 'determined', 'focus', 'worry', 'listening', 'numb', 'tender']],
  ['elder',  ['knowing', 'speaking', 'sorrow', 'tender', 'concern', 'sob', 'determined', 'listening', 'joy']],
];
window.renderFrame = t => {
  const [who, names] = PAGES[Math.floor(t)]; const ctx = octx; ctx.fillStyle = '#3a3040'; ctx.fillRect(0, 0, W, H);
  names.forEach((name, k) => { const cx = (k % 3) * 360, cy = Math.floor(k / 3) * 640;
    ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, 360, 640); ctx.clip();
    hvFace(ctx, cx + 180, cy + 300, 0.62, HV[who], Object.assign({ yaw: 0.08 }, HX[name]), LT, 1.3); ctx.restore();
    ctx.fillStyle = '#ff0'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(name, cx + 180, cy + 620); });
};
