'use strict';
let OUT, octx;
window.ready = (async () => {
  for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
const PAGES = [
  [['father', 'concern'], ['mother', 'worry'], ['girl', 'tender'], ['grand', 'sorrow'], ['doc', 'focus'], ['nurse', 'concern'], ['neigh', 'worry'], ['DC_MOTHER_HOME', 'joy'], ['DC_GIRL_PAT', 'fever']],
];
window.renderFrame = t => {
  const items = PAGES[Math.floor(t)]; const ctx = octx; ctx.fillStyle = '#3a3040'; ctx.fillRect(0, 0, W, H);
  items.forEach(([who, name], k) => { const cx = (k % 3) * 360, cy = Math.floor(k / 3) * 640; const P = DC[who] || window[who] || eval(who);
    ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, 360, 640); ctx.clip();
    hvFace(ctx, cx + 180, cy + 300, 0.62, P, Object.assign({ yaw: 0.08 }, HX[name]), LT, 1.3); ctx.restore();
    ctx.fillStyle = '#ff0'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(who + ' / ' + name, cx + 180, cy + 620); });
};
