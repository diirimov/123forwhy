// ============================================================================
// PTSD · film driver (from the Alzheimer's driver). One shot per frame; the locked soundtrack is the clock (src/beat_map.js).
// Post: per-shot grade (cold present / gold past), vignette, grain; a soft bloom on the past; flashes on the cuts
// into memory; captions last (Inter 800, CAP_Y). window.PT_END ends the film (the opening preview fades out there).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, BLOOM, bctx;

window.ready = (async () => {
    for (const [n, u] of [['Cinzel', (window.AZ_FONTS||'')+'assets/fonts/Cinzel-VF.ttf'], ['Inter', (window.AZ_FONTS||'')+'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); BLOOM = mkCanvas(W / 4, H / 4); bctx = BLOOM.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); if (window.ptCaptions) ptCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// a soft bloom (the past glows): the frame at quarter size, blurred, screened back over itself
function azBloom(ctx, k) {
    if (k <= 0.01) return;
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.filter = 'blur(10px)'; bctx.globalAlpha = 1; bctx.clearRect(0, 0, W / 4, H / 4); bctx.drawImage(SCENE, 0, 0, W / 4, H / 4); bctx.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.drawImage(BLOOM, 0, 0, W, H); ctx.restore();
}
window.renderFrame = function (t) {
    const sh = findShot(t); drawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    const P = Object.assign({ grade: AZ_GR.cool, grain: 0.07, vig: 0.85, bloom: 0 }, sh.post || {});
    for (const k of ['grade', 'vig', 'grain']) if (typeof P[k] === 'function') P[k] = P[k](t);
    azBloom(octx, typeof P.bloom === 'function' ? P.bloom(t) : P.bloom);
    post(octx, t, P);
    if (sh.over) sh.over(octx, t - sh.a, t, sh.b - sh.a);
    for (const [c, k, rgb] of AZ_FLASH) if (t >= c && t < c + 0.6) flash(octx, k * Math.exp(-(t - c) / 0.08), rgb || '255,236,210');
    if (window.ptOver) window.ptOver(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
    if (window.PT_END && window.PT_FADE !== false && t > window.PT_END - 0.2) flash(octx, smooth(span(t, window.PT_END - 0.2, window.PT_END)), '0,0,0');
};
