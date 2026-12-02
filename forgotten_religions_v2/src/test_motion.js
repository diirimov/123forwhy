'use strict';
let OUT, octx;
window.ready = (async () => {
    const f = new FontFace('Inter', 'url(assets/fonts/Inter-VF.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initTextures(); initPost();
})();
const ROM = crowdOf('roman', 8, 3);
const DANCERS = [
    { ch: C2.gallus1, P: persona(1, { moveset: 'gallus' }), move: 'drum', x: 200, y: 900 },
    { ch: ROM[0], P: persona(2), move: 'aulos', x: 540, y: 900 },
    { ch: C2.gallus2, P: persona(3), move: 'cymbal', x: 880, y: 900 },
    { ch: ROM[1], P: persona(4), move: 'clap', x: 200, y: 1500 },
    { ch: ROM[2], P: persona(5), move: 'hop', x: 540, y: 1500 },
    { ch: ROM[3], P: persona(6), move: 'shimmy', x: 880, y: 1500 },
];
const WALKER = { ch: C2.marcus, P: persona(9) };
window.renderFrame = function (t) {
    const ctx = octx; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5a4434'; ctx.fillRect(0, 900, W, 10); ctx.fillRect(0, 1500, W, 10); ctx.fillRect(0, 1880, W, 10);
    for (const d of DANCERS) { shadowEll(ctx, d.x, d.y, 120); fig(ctx, d.ch, tt => dancer(tt, d.P, { move: d.move, x: d.x, y: d.y, s: 0.62 }), t); }
    const X = tt => -150 + ((tt * 260) % 1400);
    fig(ctx, WALKER.ch, tt => walker(tt, WALKER.P, { X, y: 1880, s: 0.42, t0: 0 }), t);
    ctx.fillStyle = '#fff'; ctx.font = '700 34px Inter'; ctx.fillText('t=' + t.toFixed(2) + '  beat ' + (t / BEAT).toFixed(2), 30, 50);
};
