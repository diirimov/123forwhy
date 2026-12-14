// ============================================================================
// KURU — THE LAUGHING DEATH · V2 film driver. One shot is active per frame (shots may draw their own transitions).
// The music (KURU_JUNGLE_DANCE_V3) is the clock: every shot reads the beat map and the stem envelopes.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf']];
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
window.renderFrame = function (t) {
    const sh = findShot(t);
    drawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,40,30,0.14)', grain: 0.06, vig: 0.85 }, sh.post || {}));
    if (sh.after) sh.after(octx, t - sh.a, t);
    // cut flash (shots marked flash), on the cut frame only
    if (sh.flash && t - sh.a < 0.1) flash(octx, (1 - (t - sh.a) / 0.1) * sh.flash * 0.5, sh.flashCol || '255,236,210');
    // global fade-in from black and fade-out at the end
    if (t < 0.12) flash(octx, 1 - t / 0.12, '0,0,0');
    if (t > 66.6) flash(octx, easeIn(span(t, 66.6, 67.5), 2), '0,0,0');
    bigTitle(octx, t, 6.857, 8.45, { stagger: 0.2143, hitK: 0.4, flash: false, y: 700, dy: tt => -160 * easeInOut(span(tt, 6.857, 8.571), 2) });
    bigTitle(octx, t, 65.143, 67.0, { kuru: true, y: 700 });
    for (const c of CAPS) drawCaption(octx, t, c);
};
