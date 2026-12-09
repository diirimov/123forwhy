'use strict';
let OUT, octx;
window.ready = (async () => { OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost(); })();
const LTD = { x: -0.3, key: '#ffc890', amb: '#1a1830', rim: '#ffd0a0', rimK: 1.2, k: 1 };
window.renderFrame = t => {
  const ctx = octx; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const cam = { x: 0, y: 0, z: 1, r: 0 }; const p = Math.floor(t);
  if (p === 0) { soft(ctx, 'bg', 6, c => dcDock(c, t, { x: 0, y: -300, z: 1, r: 0 }, { hz: 1100, props: false }));
    soft(ctx, 'ch', 3, c => catChestECU(c, CATS.mike, 540, 700, 1.3, t, LTD, { trem: 0.6 }));
    catPawECU(ctx, CATS.mike, 330, 1600, 1.45, t, LTD, { trem: 0.6, claw: 0.7, dim: 0.25, seed: 2, lean: 0.08 });
    catPawECU(ctx, CATS.mike, 760, 1680, 1.6, t, LTD, { trem: 0.6, claw: 0.4, lift: 0.0, knuckle: 0, seed: 3, patch: true, lean: -0.06 }); }
  if (p === 1) { soft(ctx, 'bg', 6, c => dcDock(c, t, { x: 0, y: -300, z: 1, r: 0 }, { hz: 1100, props: false }));
    soft(ctx, 'ch', 3, c => catChestECU(c, CATS.mike, 540, 700, 1.3, t, LTD, { trem: 0.6 }));
    catPawECU(ctx, CATS.mike, 330, 1600, 1.45, t, LTD, { trem: 0.6, claw: 0.2, dim: 0.25, seed: 2, lean: 0.08 });
    catPawECU(ctx, CATS.mike, 760, 1680, 1.6, t, LTD, { trem: 0.6, claw: 0.9, lift: 0.5, knuckle: 0.7, seed: 3, patch: true, lean: -0.06 }); }
  post(ctx, t, { grade: 'rgba(40,60,110,0.12)', grain: 0.075, vig: 0.85 });
};
