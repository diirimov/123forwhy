// ============================================================================
// THE STROKE · film driver (modelled on the Black Death final driver). One shot per frame; the LOCKED soundtrack is
// the clock (src/beat_map.js, built from the music's score and checked against its onsets). Post: per-shot grade,
// vignette, grain. The cup's impact (4.6875 s, bar 2 beat 3) is a freeze frame held to the 5.625 downbeat (pushed in,
// drained of colour). Soft flashes on the impacts. Captions last (one position, CAP_Y).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const ST_FREEZE = [BT(2, 2), BM.bars[3]];
const ST_FLASH = [[BM.bars[16], 0.35], [BM.bars[24], 0.18]];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); stCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
function renderShotPost(dst, t) {
    const sh = findShot(t); drawShot(sctx, sh, t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; dst.drawImage(SCENE, 0, 0);
    post(dst, t, Object.assign({ grade: 'rgba(60,40,60,0.14)', grain: 0.075, vig: 0.85 }, sh.post || {})); return sh;
}
window.renderFrame = function (t) {
    if (t >= ST_FREEZE[0] && t < ST_FREEZE[1]) {
        // the frame a few 60ths after impact (the splash in the air) is held
        renderShotPost(hctx, ST_FREEZE[0] + 4 / 60); const u = (t - ST_FREEZE[0]) / (ST_FREEZE[1] - ST_FREEZE[0]), z = 1 + 0.06 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
        octx.save(); octx.translate(W / 2, H * 0.6); octx.scale(z, z); octx.translate(-W / 2, -H * 0.6); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.75 * easeOut(clamp(u / 0.25), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.4 + 0.15 * Math.sin(u * Math.PI), '10,10,30');
        flash(octx, 0.35 * Math.exp(-(t - ST_FREEZE[0]) / 0.06), '255,245,230');
    } else renderShotPost(octx, t);
    for (const [c, k] of ST_FLASH) if (t >= c && t < c + 0.5) flash(octx, k * Math.exp(-(t - c) / 0.07), '255,236,210');
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (at most 7 words; one idea each; no overlap)
function stCaptions() {
    const R = '#ff5a46', G = '#f2c063';
    cap(0.04, 1.84, ['HE WAS FINE', 'A SECOND AGO.'], ['FINE']);                       // the spoken line, subtitled
    cap(1.98, 5.50, ['THEN HIS BRAIN', 'BEGAN TO FAIL.'], ['BRAIN', 'FAIL'], { hlCol: R });
    cap(5.75, 7.40, ['FACE.'], ['FACE'], { hlCol: G, size: 92 });
    cap(7.62, 9.28, ['ARM.'], ['ARM'], { hlCol: G, size: 92 });
    cap(9.50, 11.15, ['SPEECH.'], ['SPEECH'], { hlCol: G, size: 92 });
    cap(14.55, 16.78, ['A CLOT BLOCKED', 'AN ARTERY.'], ['CLOT', 'BLOCKED'], { hlCol: R });
    cap(17.00, 22.35, ['WITHOUT BLOOD,', 'BRAIN CELLS START DYING.'], ['BLOOD', 'DYING'], { hlCol: R });
    cap(22.65, 26.10, ['SOME ARE CLOTS.'], ['CLOTS'], { hlCol: '#7ac8ff' });
    cap(26.40, 29.90, ['OTHERS ARE BLEEDS.'], ['BLEEDS'], { hlCol: R });
    cap(30.15, 33.62, ['CALL NOW.'], ['CALL', 'NOW'], { hlCol: R, size: 86 });
    cap(33.90, 37.42, ['REMEMBER THE TIME.'], ['TIME'], { hlCol: G });
    cap(39.50, 41.15, ['"WHEN DID IT START?"'], ['START']);
    cap(41.37, 42.55, ['"7:42."'], ['7:42'], { hlCol: G, size: 92 });
    cap(42.80, 44.95, ['THE SCAN', 'GUIDES TREATMENT.'], ['SCAN']);
    cap(46.99, 52.35, ['SURVIVING IS ONLY', 'THE BEGINNING.'], ['BEGINNING']);
    cap(52.65, 55.80, ['BE FAST.'], ['FAST'], { hlCol: G, size: 92 });
    cap(56.00, 59.92, ['SEE A SIGN?', 'CALL EMERGENCY SERVICES.'], ['CALL', 'EMERGENCY'], { hlCol: R });
}
