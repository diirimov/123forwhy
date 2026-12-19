// walk test bench: a floor grid, walkers at several headings and depths; ?sheet params via window.__WT
'use strict';
let OUTc, octx2;
window.ready = (async () => { for (const [n, u] of [['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUTc = document.getElementById('c'); octx2 = OUTc.getContext('2d'); })();
const WT_PPL = [ssPerson70(7401, { female: true }), ssPerson70(7404, { female: false }), ssPerson70(7308, { female: true }), ssPerson70(7402, { female: false })];
window.renderFrame = function (t) {
    const ctx = octx2; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    const C = cvCam({ f: 900, cx: 540, hy: 760, X: 0, Y: 1.3 });
    // floor grid (1 m)
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (let z = 1; z <= 20; z++) { const a = cvP(C, -10, 0, z), b = cvP(C, 10, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = -10; x <= 10; x++) { const a = cvP(C, x, 0, 1), b = cvP(C, x, 0, 20); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const Lt = { x: 0.6, key: '#fff0d4', amb: '#6a6070', rim: '#ffe2b0', rimK: 1.0, k: 1 };
    const cfg = window.__WT || [{ P: 0, X0: -1.6, Z0: 5.5, head: 0.66, v: 1.3, t0: 0, bag: { side: 'R', col: '#7a2a1a' } }, { P: 1, X0: 1.2, Z0: 7.5, head: -0.5, v: 1.1, cad: 1.8, t0: 0 }, { P: 3, X0: -0.2, Z0: 9, head: 0.05, v: 1.0, cad: 1.7, t0: 0 }];
    const list = cfg.map(c => Object.assign({}, c)).sort((a, b) => b.Z0 - a.Z0);
    for (const c of list) ssWalk(ctx, C, WT_PPL[c.P], Lt, t, c);
};
