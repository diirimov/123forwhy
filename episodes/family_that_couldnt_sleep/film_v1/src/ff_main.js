// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · film driver. One shot per frame (src/ff_shots_*.js); the locked V2 soundtrack is
// the clock (src/beat_map.js). Per shot: grade, vignette, grain, and the insomnia passes:
//   warp(t)   0..1  reality bends: the frame is resliced in horizontal bands displaced by slow sine waves
//   dbl(t)    0..1  double vision: a second, offset copy of the frame drifts apart and back
//   breathe   the room "breathes": a slow radial scale pulse of the whole picture
// Flashes on the crashes; the one stop (44.357-44.571) holds the last frame, drained; the title card on the three
// tutti hits; captions in one consistent lower-third position, never changing on a cut frame.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, TMP, tctx, HOLD, hctx;
const STOP = [44.3571, 44.5714];
const CRASH = (BM.events.crash || []).map(e => e.t);
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); TMP = mkCanvas(W, H); tctx = TMP.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); ffCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function resetCtx(ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; }
function drawShot(ctx, sh, t) {
    resetCtx(ctx); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore(); resetCtx(ctx);
}
const val = (v, lt, t) => typeof v === 'function' ? v(lt, t) : (v || 0);
// reality bends: horizontal bands of the frame displaced sideways and stretched
function ffWarpPass(dst, src, k, t) {
    if (k <= 0.003) { dst.drawImage(src, 0, 0); return; }
    const n = 48, bh = H / n;
    for (let i = 0; i < n; i++) { const y = i * bh, u = i / n, dx = k * (Math.sin(u * 7.0 + t * 1.6) * 46 + Math.sin(u * 17 - t * 2.3) * 14), sy = 1 + k * 0.06 * Math.sin(u * 5 + t);
        dst.drawImage(src, 0, y, W, bh + 1, dx - (sy - 1) * W / 2, y, W * sy, bh + 1); }
}
function renderShotPost(dst, t) {
    const sh = findShot(t), lt = t - sh.a; drawShot(sctx, sh, t);
    const P = sh.post || {}, wk = val(P.warp, lt, t), dk = val(P.dbl, lt, t), br = val(P.breathe, lt, t);
    resetCtx(dst); dst.fillStyle = '#000'; dst.fillRect(0, 0, W, H);
    let src = SCENE;
    if (wk > 0.003) { resetCtx(tctx); tctx.fillStyle = '#000'; tctx.fillRect(0, 0, W, H); ffWarpPass(tctx, SCENE, wk, t); src = TMP; }
    dst.save(); if (br) { const z = 1 + br * 0.03 * Math.sin(t * 2.2); dst.translate(W / 2, H * 0.45); dst.scale(z, z); dst.translate(-W / 2, -H * 0.45); } dst.drawImage(src, 0, 0); dst.restore();
    if (dk > 0.003) { const ox = dk * (34 + 16 * Math.sin(t * 3.1)), oy = dk * 8 * Math.sin(t * 2.3); dst.save(); dst.globalAlpha = 0.42 * Math.min(1, dk * 1.5); dst.globalCompositeOperation = 'screen'; dst.drawImage(src, ox, oy); dst.globalAlpha = 0.3 * Math.min(1, dk * 1.5); dst.drawImage(src, -ox * 0.6, -oy); dst.restore(); }
    post(dst, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.08, vig: 0.9 }, P.post || {}));
    if (P.fx) P.fx(dst, lt, t);
    return sh;
}
window.renderFrame = function (t) {
    if (t >= STOP[0] && t < STOP[1]) {
        // the kick drops out: the last frame held, pushed in, drained of colour; one heartbeat in the vignette
        renderShotPost(hctx, STOP[0] - 1 / 60); const u = (t - STOP[0]) / (STOP[1] - STOP[0]), z = 1 + 0.06 * easeOut(u, 2);
        resetCtx(octx); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.42); octx.scale(z, z); octx.translate(-W / 2, -H * 0.42); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.8 * easeOut(clamp(u / 0.3), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.55, '10,10,30');
    } else renderShotPost(octx, t);
    for (const c of CRASH) if (t >= c && t < c + 0.4) flash(octx, 0.55 * Math.exp(-(t - c) / 0.07), '230,236,255');
    ffPlaceTitle(octx, t);
    ffEndTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- the place card on the drop (3.429)
function ffPlaceTitle(ctx, t) {
    const t0 = 3.43, t1 = 6.75; if (t < t0 || t > t1 + 0.3) return;
    const a = easeOut(clamp((t - t0) / 0.18), 3) * (1 - easeIn(clamp((t - t1) / 0.3), 2)), y = 300;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, y - 170, 0, y + 170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,0.5)'); g.addColorStop(0.7, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 170, W, 340);
    const sc = 1 + 0.08 * (1 - easeOut(clamp((t - t0) / 0.25), 3)); ctx.translate(W / 2, y); ctx.scale(sc, sc);
    ctx.font = '800 60px Inter'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('NORTHERN ITALY', 0, -62); ctx.fillStyle = '#ffffff'; ctx.fillText('NORTHERN ITALY', 0, -62);
    ctx.font = '700 132px Cinzel'; ctx.lineWidth = 14; ctx.strokeText('1984', 0, 58); const gg = ctx.createLinearGradient(0, 0, 0, 120); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a8742a'); ctx.fillStyle = gg; ctx.fillText('1984', 0, 58);
    ctx.restore();
}
// ---------------------------------------------------------------- the end title, one word per tutti hit
function ffEndTitle(ctx, t) {
    const hits = [61.7143, 61.9286, 62.0714], t0 = hits[0]; if (t < t0 - 0.02) return;
    const words = ['FATAL', 'FAMILIAL', 'INSOMNIA'], y0 = 700;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const band = easeOut(clamp((t - t0) / 0.2), 2); const g = ctx.createLinearGradient(0, y0 - 360, 0, y0 + 620); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, `rgba(0,0,6,${0.55 * band})`); g.addColorStop(0.8, `rgba(0,0,6,${0.55 * band})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y0 - 360, W, 980);
    words.forEach((w, i) => { const ti = hits[i], q = clamp((t - ti) / 0.16); if (t < ti) return; const s = 1 + 0.35 * (1 - easeOut(q, 3)) + 0.03 * Math.exp(-(t - 63.4286) / 0.12) * (t > 63.4286 ? 1 : 0);
        ctx.save(); ctx.translate(W / 2, y0 + i * 150); ctx.scale(s, s); ctx.globalAlpha = easeOut(q, 2);
        ctx.font = `700 ${i === 2 ? 128 : 112}px Cinzel`; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(w, 0, 0);
        const gg = ctx.createLinearGradient(0, -60, 0, 60); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a8742a'); ctx.fillStyle = gg; ctx.fillText(w, 0, 0); ctx.restore(); });
    const q2 = easeOut(clamp((t - 63.43) / 0.3), 2); if (q2 > 0) { ctx.globalAlpha = q2; const rw = 360 * q2; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, y0 + 395); ctx.lineTo(W / 2 + rw, y0 + 395); ctx.stroke();
        ctx.font = '800 64px Inter'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText('The disease', W / 2, y0 + 480); ctx.strokeText('that steals sleep.', W / 2, y0 + 560);
        ctx.fillStyle = '#ffffff'; ctx.fillText('The disease', W / 2, y0 + 480); ctx.fillStyle = '#f2c063'; ctx.fillText('that steals sleep.', W / 2, y0 + 560); }
    ctx.restore();
}
