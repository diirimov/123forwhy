// ============================================================================
// YELLOW FEVER — THE YELLOW DEATH (1793) · film driver. One shot per frame; the soundtrack is the clock.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
window.renderFrame = function (t) {
    const sh = findShot(t);
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none';
    sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
    sctx.save(); sh.fn(sctx, t - sh.a, t, sh.b - sh.a); sctx.restore();
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, sh.post || {});
    if (sh.after) sh.after(octx, t - sh.a, t);
    for (const T of TITLES) drawTitle(octx, t, T);
    for (const c of CAPS) drawCaption(octx, t, c);
};
