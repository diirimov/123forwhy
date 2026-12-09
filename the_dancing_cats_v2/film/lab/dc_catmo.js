'use strict';
let OUT, octx; window.ready = (async () => { OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost(); })();
// t = page + time: 4 stacked frames of the same pose driver, 0.12 s apart
window.renderFrame = T => { const ctx = octx, pg = Math.floor(T), t0 = (T - pg) * 10; ctx.fillStyle = '#4a4058'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const t = t0 + i * 0.12, y = 440 + i * 470; let p, o = { dir: -1 };
    if (pg === 0) p = catAtaxia(t, 0.9); else if (pg === 1) { const sp = catSpin(t, 1.15, 1); p = sp.p; o = { dir: sp.dir, sq: sp.sq }; } else if (pg === 2) p = catTrembleStand(t, 1); else p = catSeize(t, 1);
    catFig(ctx, 540, y, 1.35, pg === 2 ? CATS.tora : CATS.mike, p, { x: 0.4, key: '#ffe0c0', amb: '#1a1830', rim: '#ffd0a0', rimK: 1, k: 1 }, t, o); }
  post(ctx, T, { grade: 'rgba(0,0,0,0)', grain: 0.05, vig: 0.4 }); };
