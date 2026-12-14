'use strict';
let OUT, octx, SCENE, sctx, BUF;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf', {}], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf', {}],
                   ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-Italic-VF.ttf', { style: 'italic' }]];
    for (const [n, u, d] of fonts) { const f = new FontFace(n, `url(${u})`, Object.assign({ weight: '300 900' }, d)); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initTextures(); initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
window.renderFrame = function (t) {
    const sh = findShot(t);
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none';
    sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
    sctx.save(); sh.fn(sctx, t - sh.a, t, Math.min(sh.b, 66.5) - sh.a); sctx.restore();
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over';
    octx.drawImage(SCENE, 0, 0);
    // cut flash: 1-frame exposure kick at every cut (subtle)
    const sinceCut = t - sh.a;
    if (sinceCut < 2 / 60 && sh.a > 0.01) { octx.fillStyle = 'rgba(255,240,220,0.06)'; octx.fillRect(0, 0, W, H); }
    post(octx, t, sh);
    for (const c of CAPTIONS) caption(octx, t, c);
    titles(octx, t);
    // global fade-in from black on frame 0..4, fade out at the very end
    const fin = 1 - span(t, 0, 0.08), fout = span(t, 66.1, 66.5);
    if (fin > 0 || fout > 0) { octx.fillStyle = `rgba(0,0,0,${Math.max(fin, fout)})`; octx.fillRect(0, 0, W, H); }
};
