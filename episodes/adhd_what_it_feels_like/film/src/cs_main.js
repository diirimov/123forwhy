// ============================================================================
// WHAT ADHD FEELS LIKE · film driver (from the Cotard V3 stack). One shot per frame; the locked soundtrack is the clock (src/beat_map.js).
// Each shot draws into SCENE (local time u = t - a, global t, length d). Post: bloom (per shot), the shot's grade,
// vignette, grain; flashes on chosen hits; captions last (Inter 800, CAP_Y); the title is drawn by its shot.
// A shot may cross-blend in from the previous shot (sh.xin seconds; sh.xmode 'dissolve' | 'white').
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, BLOOM, bctx, PREV, pctx;

window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    PREV = mkCanvas(W, H); pctx = PREV.getContext('2d'); BLOOM = mkCanvas(W / 4, H / 4); bctx = BLOOM.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); if (typeof csCaptions === 'function') csCaptions();
})();
function findShot(t) { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].a - 1e-6) i = k; return i; }
function csReset(ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; }
function drawShot(ctx, sh, t) {
    csReset(ctx); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore(); csReset(ctx);
}
function csBloom(ctx, src, k, blur = 10) {
    if (k <= 0.01) return;
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.filter = `blur(${blur}px)`; bctx.globalAlpha = 1; bctx.clearRect(0, 0, W / 4, H / 4); bctx.drawImage(src, 0, 0, W / 4, H / 4); bctx.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.drawImage(BLOOM, 0, 0, W, H); ctx.restore();
}
const fv = (v, t) => (typeof v === 'function' ? v(t) : v);
window.renderFrame = function (t) {
    const i = findShot(t), sh = SHOTS[i];
    drawShot(sctx, sh, t);
    const xin = sh.xin || 0;
    if (xin > 0 && i > 0 && t < sh.a + xin) {   // cross-blend from the previous shot (its frames continue under the new one)
        drawShot(pctx, SHOTS[i - 1], t); const u = smooth((t - sh.a) / xin);
        // redraw: previous on top with fading alpha
        sctx.globalAlpha = 1 - u; sctx.drawImage(PREV, 0, 0); sctx.globalAlpha = 1;
        if (sh.xmode === 'white') flash(sctx, Math.sin(u * Math.PI) * 0.8, '255,244,226');
    }
    csReset(octx); octx.drawImage(SCENE, 0, 0);
    const P = Object.assign({ grade: 'rgba(40,50,80,0.16)', grain: 0.06, vig: 0.75, bloom: 0.25 }, sh.post || {});
    csBloom(octx, SCENE, fv(P.bloom, t), P.blur || 10);
    post(octx, t, { grade: fv(P.grade, t), vig: fv(P.vig, t), grain: fv(P.grain, t) });
    if (sh.over) { octx.save(); sh.over(octx, t - sh.a, t, sh.b - sh.a); octx.restore(); csReset(octx); }
    for (const [c, k, rgb, dec] of CS_FLASH) if (t >= c && t < c + 0.8) flash(octx, k * Math.exp(-(t - c) / (dec || 0.09)), rgb || '255,240,220');
    if (typeof adTitle === 'function') adTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
