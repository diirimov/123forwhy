// ============================================================================
// THE STROKE V2 · film driver. One shot per frame; the V2 soundtrack is the clock (src/beat_map.js). Post: per-shot
// grade, vignette, grain; flashes on the impacts; captions last (CAP_Y).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const ST_FLASH = [];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); stCaptions2();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
window.renderFrame = function (t) {
    const sh = findShot(t); drawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,40,60,0.12)', grain: 0.075, vig: 0.85 }, sh.post || {}));
    if (sh.over) sh.over(octx, t - sh.a, t, sh.b - sh.a);
    for (const [c, k] of ST_FLASH) if (t >= c && t < c + 0.5) flash(octx, k * Math.exp(-(t - c) / 0.07), '255,236,210');
    for (const c of CAPS) drawCaption(octx, t, c);
};
function stCaptions2() {
    const R = '#ff5a46', G = '#f2c063';
    cap(0.04, 1.84, ['HE WAS FINE', 'A SECOND AGO.'], ['FINE']);
    cap(1.98, 4.20, ['HE WAS HAVING', 'A STROKE.'], ['STROKE']);
    cap(4.35, 7.35, ['HIS SPEECH SLURRED.', 'ONE ARM WENT WEAK.'], ['SLURRED', 'WEAK']);
    cap(7.65, 9.85, ['SHE CALLED FOR HELP', 'AT ONCE.'], ['AT ONCE']);
    cap(11.45, 14.85, ['A CLOT BLOCKED', 'AN ARTERY IN HIS BRAIN.'], ['CLOT']);
    cap(15.12, 17.75, ['WITHOUT BLOOD,', 'BRAIN CELLS START DYING.'], ['DYING']);
    cap(17.95, 20.45, ['MOST STROKES', 'ARE CAUSED BY A CLOT.'], ['CLOT']);
    cap(20.80, 23.90, ['OTHERS ARE CAUSED', 'BY A BLEED.'], ['BLEED']);
    cap(24.15, 26.95, ['EVERY MINUTE', 'MATTERS.'], ['MINUTE']);
    cap(27.35, 29.85, ['SHE NEVER', 'LET GO.'], ['LET GO']);
    cap(31.95, 33.70, ['"WHEN DID', 'IT START?"'], ['START']);
    cap(33.90, 35.50, ['"7:42."'], ['7:42']);
    cap(35.75, 37.45, ['THE SCAN SHOWS', 'WHICH KIND.'], ['SCAN']);
    cap(37.70, 41.05, ['SURVIVING WAS', 'ONLY THE BEGINNING.'], ['BEGINNING']);
    cap(41.40, 44.80, ['RECOVERY IS DIFFERENT', 'FOR EVERYONE.'], ['DIFFERENT']);
    cap(49.85, 52.35, ['HE HELD HIS', 'COFFEE AGAIN.'], ['COFFEE']);
}
