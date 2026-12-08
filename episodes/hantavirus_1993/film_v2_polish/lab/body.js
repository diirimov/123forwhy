'use strict';
let OUT, octx;
window.ready = (async () => {
  for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
const RUNB = Object.assign({}, HV.runner, { outfit: 'runner' });
const PAGES = [
  // 0: runner: stand, run phases
  ctx => { [[hbPose({ ex: {} }), 'stand'], [hbRun(0.0), 'run 0'], [hbRun(0.22), 'run .25'], [hbRun(0.44), 'run .5'], [hbRun(0.66), 'run .75'], [hbRun(0.8), 'run .9']].forEach(([p, n], i) => {
      const x = 140 + (i % 4) * 270, y = 600 + Math.floor(i / 4) * 620; hbFig(ctx, x, y, 0.5, RUNB, p, LT, 1.2); ctx.fillStyle = '#fff'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(n, x, y + 50); }); },
  // 1: collapse key poses
  ctx => { const K = [2.9, 3.02, 3.088, 3.25, 3.45, 3.971, 4.412, 4.7, 4.853, 5.3].map(hvCollapse); K.forEach((p, i) => { const x = 140 + (i % 4) * 270, y = 600 + Math.floor(i / 4) * 620; hbFig(ctx, x, y, 0.5, RUNB, p, LT, 1.2); ctx.fillStyle = '#fff'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('k' + i, x, y + 50); }); },
  // 2: the cast standing / walking
  ctx => { const C = [[Object.assign({}, HV.runner, { outfit: 'flannel', band: 0 }), 'runner flannel'], [Object.assign({}, HV.fian, { outfit: 'fian' }), 'fiancee'], [Object.assign({}, HV.elder, { outfit: 'elder' }), 'elder'], [Object.assign({}, HV.doc, { outfit: 'doc' }), 'doctor'], [Object.assign({}, HV.cdc, { outfit: 'cdc' }), 'cdc'], [Object.assign({}, HV.rn, { outfit: 'rn' }), 'nurse']];
      C.forEach(([P, n], i) => { const x = 180 + (i % 3) * 360, y = 880 + Math.floor(i / 3) * 900; hbFig(ctx, x, y, 0.72, P, i % 2 ? hbWalk(0.3 + i * 0.1) : hbPose({ aN: { sh: 0.2, el: 0.6 } }), LT, 1.2); ctx.fillStyle = '#fff'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(n, x, y + 50); }); },
];

window.renderFrame = t => { const ctx = octx; ctx.fillStyle = '#5a4a58'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#8a7060'; ctx.fillRect(0, 880, W, 40); ctx.fillRect(0, 1780, W, 140); PAGES[Math.floor(t)](ctx); };
