// ============================================================================
// THE GREAT SMOG OF LONDON (1952) · film driver. One shot per frame (src/gs_shots_*.js); the LOCKED soundtrack is
// the clock (src/beat_map.js, TOXIC LONDON, 134 BPM, bar 1.791 s). Post: per-shot grade, vignette, grain; the main
// title over the pull-back; the narration subtitle; captions.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const GS_BEAT = BM.beat, GS_BAR = BM.bar;
const GS_T = (bar, beat = 1) => (bar - 1) * GS_BAR + (beat - 1) * GS_BEAT;   // bar 1-based
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); gsCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
function renderShotPost(dst, t, sh) {
    sh = sh || findShot(t); drawShot(sctx, sh, t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; dst.drawImage(SCENE, 0, 0);
    const P = typeof sh.post === 'function' ? sh.post(t - sh.a) : sh.post;
    post(dst, t, Object.assign({ grade: 'rgba(120,100,40,0.18)', grain: 0.08, vig: 0.85 }, P || {})); return sh;
}
// ---------------------------------------------------------------- THE GREAT SMOG / OF LONDON / 1952
// Rises as the pull-back begins (3.36 s), held ~2.9 s over the pull-back (the picture keeps moving),
// letters settle out of a sooty haze; the year is set between two rules. Top third: the tower and the bus stay clear.
const GS_TITLE = { t0: 3.36, t1: 6.25 };
function gsTitle(ctx, t) {
    const { t0, t1 } = GS_TITLE; if (t < t0 - 0.02 || t > t1 + 0.5) return;
    const q = easeOut(clamp((t - t0) / 0.45), 3), out = easeIn(clamp((t - t1) / 0.4), 2), a = q * (1 - out);
    const y = 360, sc = lerp(1.08, 1, easeOut(clamp((t - t0) / 1.2), 3)) * (1 + out * 0.04), blur = (1 - q) * 14 + out * 10;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g0 = ctx.createLinearGradient(0, y - 300, 0, y + 330); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(0.3, `rgba(14,10,4,${0.5 * a})`); g0.addColorStop(0.72, `rgba(14,10,4,${0.5 * a})`); g0.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g0; ctx.fillRect(0, y - 300, W, 630);
    ctx.globalAlpha = a; if (blur > 0.4) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.translate(W / 2, y); ctx.scale(sc, sc);
    const gold = (y0, y1) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff6d8'); g.addColorStop(0.45, '#f0cf7a'); g.addColorStop(0.62, '#c8913a'); g.addColorStop(1, '#7a4c16'); return g; };
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
    ctx.font = '700 124px Cinzel'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(10,6,2,0.92)'; ctx.strokeText('THE GREAT', 0, -150); ctx.shadowBlur = 0; ctx.fillStyle = gold(-210, -90); ctx.fillText('THE GREAT', 0, -150);
    ctx.shadowBlur = 22; ctx.font = '700 196px Cinzel'; ctx.lineWidth = 18; ctx.strokeText('SMOG', 0, 0); ctx.shadowBlur = 0;
    const gs = ctx.createLinearGradient(0, -90, 0, 90); gs.addColorStop(0, '#f8f0c8'); gs.addColorStop(0.4, '#d8c070'); gs.addColorStop(0.65, '#9a8030'); gs.addColorStop(1, '#4a3a10'); ctx.fillStyle = gs; ctx.fillText('SMOG', 0, 0);
    // soot drifting across the big word (clipped to the glyphs)
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; const dx = (t - t0) * 60; for (let k = 0; k < 7; k++) { const g = ctx.createRadialGradient(-300 + k * 110 + dx, Math.sin(k * 2.1) * 40, 4, -300 + k * 110 + dx, Math.sin(k * 2.1) * 40, 90); g.addColorStop(0, 'rgba(40,30,10,0.35)'); g.addColorStop(1, 'rgba(40,30,10,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -120, 1000, 240); } ctx.restore();
    ctx.shadowBlur = 22; ctx.font = '700 112px Cinzel'; ctx.lineWidth = 14; ctx.strokeText('OF LONDON', 0, 150); ctx.shadowBlur = 0; ctx.fillStyle = gold(100, 200); ctx.fillText('OF LONDON', 0, 150);
    const rq = easeOut(clamp((t - t0 - 0.35) / 0.5), 3); ctx.shadowBlur = 10; ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 3;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 120, 262); ctx.lineTo(sd * (120 + 200 * rq), 262); ctx.stroke(); }
    ctx.font = '800 72px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(10,6,2,0.9)'; ctx.globalAlpha = a * rq;
    ctx.save(); ctx.letterSpacing = '10px'; ctx.strokeText('1952', 6, 264); ctx.shadowBlur = 0; ctx.fillStyle = '#fff4dc'; ctx.fillText('1952', 6, 264); ctx.restore();
    ctx.restore(); ctx.filter = 'none';
}
window.renderFrame = function (t) {
    renderShotPost(octx, t);
    // soft cuts where the story turns back in time (5 Dec): a smoke dissolve into the cold morning
    const XF = [[GS_T(4, 4), 0.3]];
    for (const [tc, d] of XF) if (t >= tc && t < tc + d) { const sh0 = findShot(tc - 1 / 60); renderShotPost(hctx, tc - 1 / 60, sh0); const q = (t - tc) / d;
        octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1 - smooth(q); octx.drawImage(HOLD, 0, 0); octx.restore(); }
    gsTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (one idea each; after the cuts)
function gsCaptions() {
    const G = '#f2c063', R = '#ff5a46';
    // the narration "In 1952, | a deadly fog killed thousands in London." (voice 0.70 - 4.14 s, pause 1.74 - 2.00)
    cap(0.70, 1.86, ['In 1952,'], ['1952']);
    cap(1.96, 4.40, ['a deadly fog killed', 'thousands in London.'], ['deadly', 'thousands'], { hlCol: R });
    cap(6.95, 9.95, ['December 5, 1952.', 'London was freezing.'], ['freezing'], { hlCol: '#9cd4ff' });
    cap(10.95, 14.25, ['Londoners burned more coal', 'to stay warm.'], ['coal'], { hlCol: G });
}
