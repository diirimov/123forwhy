'use strict';
let OUT, octx;
window.ready = (async () => { OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost(); })();
const LT = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
window.renderFrame = t => {
  const ctx = octx; ctx.fillStyle = '#4a4050'; ctx.fillRect(0, 0, W, H);
  if (t < 1) {
    catFig(ctx, 270, 420, 0.75, CATS.mike, catPose({ head: { pupil: 0.2 } }), LT, 1.3);
    catFig(ctx, 810, 420, 0.75, CATS.tora, catTrembleStand(1.3), LT, 1.3);
    catFig(ctx, 270, 860, 0.75, CATS.kuro, catAtaxia(1.7), LT, 1.7);
    const sp = catSpin(0.3); catFig(ctx, 810, 860, 0.75, CATS.saba, sp.p, LT, 0.3, { dir: sp.dir, sq: sp.sq });
    catHead(ctx, 270, 1280, 0.85, CATS.mike, { pupil: 0.15, yaw: 0.2 }, LT, 1);
    catHead(ctx, 810, 1280, 0.85, CATS.mike, { pupil: 1, yaw: -0.3, ears: 0.7, open: 1.2, whisk: 0.6, trem: 0.3 }, LT, 1);
    catHead(ctx, 270, 1700, 0.85, CATS.tora, { pupil: 0.9, yaw: 0.35, mouth: 0.8, drool: 0.8, ears: 0.9, nyst: 0.7 }, LT, 1);
    catHead(ctx, 810, 1700, 0.85, CATS.kuro, { pupil: 0.7, yaw: 0.1, third: 0.6, drool: 0.5 }, LT, 1);
  } else {
    // paws ECU: a big cat, framed on the forelegs
    catFig(ctx, 300, 1700, 3.2, CATS.mike, catTrembleStand(t), LT, t);
  }
};
