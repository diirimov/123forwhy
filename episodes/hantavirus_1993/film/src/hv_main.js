// ============================================================================
// HANTAVIRUS — DROWNING ON DRY LAND · film driver. One shot per frame; the approved soundtrack is the clock.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the musical STOP (27.794 - 28.235): the last live frame is held, desaturated, with a slow push-in and a heartbeat
const HV_STOP = BM.freezes[0];
window.renderFrame = function (t) {
    const frozen = t >= HV_STOP.t && t < HV_STOP.end;
    const tt = frozen ? HV_STOP.t - 1 / 60 : t;
    const sh = findShot(tt);
    drawShot(sctx, sh, tt);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    if (frozen) { const u = (t - HV_STOP.t) / (HV_STOP.end - HV_STOP.t), z = 1 + 0.06 * easeOut(u, 2); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.42); octx.scale(z, z); octx.translate(-W / 2, -H * 0.42); octx.drawImage(SCENE, 0, 0); octx.restore(); hvFreezeLook(octx, easeOut(clamp(u * 4), 2)); }
    else octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,40,120,0.14)', grain: 0.075, vig: 0.85 }, sh.post || {}));
    if (sh.after) sh.after(octx, t - sh.a, t);
    hvStatement(octx, t);
    hvPlaceTitle(octx, t, 3.62, 6.45);
    for (const c of CAPS) drawCaption(octx, t, c);
    hvEndCard(octx, t, 62.0, 64.85);
};
