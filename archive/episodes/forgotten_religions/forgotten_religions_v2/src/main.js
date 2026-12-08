'use strict';
// frame driver: one shot active per frame (shots may draw a transition from the previous one themselves)
let OUT, octx, SCENE, sctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initTextures(); initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
}
window.renderFrame = function (t) {
    const sh = findShot(t);
    drawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, sh);
    if (sh.after) sh.after(octx, t - sh.a, t);
    for (const T of TITLES) drawTitle(octx, t, T);
    for (const c of CAPS) drawCaption(octx, t, c);
};
