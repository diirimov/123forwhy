// ============================================================================
// TETANUS — THE DEADLY SMILE · film driver. One shot per frame (src/tt_shots_*.js); the approved soundtrack is the
// clock (src/beat_map.js). Post: per-shot grade, vignette, grain; flashes on the crashes; the musical freeze at
// 38.382–38.824 (total stillness: the last frame held, pushed in, drained of colour, a heartbeat); the title forged
// from sparks on the first impact; captions (one consistent position, never on a cut frame).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const FREEZE = [38.3824, 38.8235], CRASH = [3.5294, 38.8235, 52.9412, 63.5294];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); ttCaptions();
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
    post(dst, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, sh.post || {})); return sh;
}
// the title, forged: each letter flies in from the spark burst white-hot, cools through orange to gold; it leaves on
// the strike at 5.294 (the next bar), breaking into sparks
function forgedTitle(ctx, t) {
    const t0 = 3.5294, t1 = 5.17; if (t < t0 || t > t1 + 0.35) return;
    const out = easeIn(clamp((t - t1) / 0.3), 2), word = 'TETANUS';
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const y = 290; ctx.font = '700 150px Cinzel'; const ws = [...word].map(c => ctx.measureText(c).width), sp = 10, tot = ws.reduce((a, b) => a + b, 0) + sp * 6; let cx = W / 2 - tot / 2;
    const g = ctx.createLinearGradient(0, y - 230, 0, y + 200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, `rgba(10,4,2,${0.5 * (1 - out)})`); g.addColorStop(0.75, `rgba(10,4,2,${0.5 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 230, W, 430);
    [...word].forEach((c, i) => { const ti = t0 + 0.035 * i, q = easeOut(clamp((t - ti) / 0.22), 3), heat = 1 - clamp((t - ti - 0.12) / 0.7);
        const x = cx + ws[i] / 2, ox = (W / 2 - x) * (1 - q) * 0.6, oy = 520 * (1 - q);
        ctx.save(); ctx.translate(x + ox, y + oy - out * 30 * (i % 2 ? 1 : -1)); ctx.scale(0.4 + 0.6 * q, 0.4 + 0.6 * q); ctx.globalAlpha = q * (1 - out);
        ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(c, 0, 0);
        const gg = ctx.createLinearGradient(0, -75, 0, 75); gg.addColorStop(0, ttM('#fff2c8', '#ffffff', heat)); gg.addColorStop(0.5, ttM('#f2c063', '#ffb050', heat)); gg.addColorStop(1, ttM('#a86a20', '#ff5a1a', heat)); ctx.fillStyle = gg; ctx.fillText(c, 0, 0);
        if (heat > 0) { ctx.shadowColor = `rgba(255,140,50,${0.9 * heat})`; ctx.shadowBlur = 40 * heat; ctx.fillText(c, 0, 0); ctx.shadowBlur = 0; }
        ctx.restore(); cx += ws[i] + sp; });
    const q2 = easeOut(clamp((t - t0 - 0.3) / 0.3), 3) * (1 - out), rw = 330 * q2;
    ctx.globalAlpha = q2; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, y + 100); ctx.lineTo(W / 2 + rw, y + 100); ctx.moveTo(W / 2 - rw, y - 100); ctx.lineTo(W / 2 + rw, y - 100); ctx.stroke();
    ctx.font = '800 50px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; const sub = 'THE DEADLY SMILE'; ctx.strokeText(sub, W / 2, y + 150); ctx.fillStyle = '#ff5a46'; ctx.fillText(sub, W / 2, y + 150);
    ctx.restore();
}
window.renderFrame = function (t) {
    const inFreeze = t >= FREEZE[0] && t < FREEZE[1];
    if (inFreeze) {
        // total stillness: the frame just before the breath, pushed in, colour drained, a heartbeat in the vignette
        renderShotPost(hctx, FREEZE[0] - 1 / 60); const u = (t - FREEZE[0]) / (FREEZE[1] - FREEZE[0]), z = 1 + 0.07 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.42); octx.scale(z, z); octx.translate(-W / 2, -H * 0.42); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.75 * easeOut(clamp(u / 0.3), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        const hb = Math.exp(-((t - FREEZE[0]) % 0.441) / 0.09); vignette(octx, 0.35 + 0.3 * hb, '90,0,0');
    } else renderShotPost(octx, t);
    // flashes on the crashes; a dark breath at the loop seam (frame 0 rises from the same darkness the film ends in)
    for (const c of CRASH) if (t >= c && t < c + 0.5) flash(octx, 0.7 * Math.exp(-(t - c) / 0.07), c > 60 ? '255,250,245' : '255,236,210');
    if (t < 0.15) flash(octx, 0.55 * (1 - t / 0.15), '0,0,0');
    forgedTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (one idea each; enter after cuts)
function ttCaptions() {
    const R = '#ff5a46';
    cap(0.45, 3.40, ['He couldn\'t stop smiling.'], ['smiling'], { hlCol: R, wordTimes: [[0.47, 0.66, 1.06, 1.26]] });
    cap(3.75, 6.95, ['1880. Emil, the', 'village blacksmith.'], ['Emil']);
    cap(7.17, 10.40, ['His daughter Lena', 'loved his smile.'], ['Lena', 'smile']);
    cap(10.70, 13.95, ['Then a rusty nail', 'pierced his foot.'], ['rusty', 'nail'], { hlCol: R });
    cap(14.25, 17.50, ['Spores from the soil', 'slipped into the wound.'], ['Spores']);
    cap(17.78, 21.05, ['Their toxin stops', 'muscles from relaxing.'], ['toxin'], { hlCol: R });
    cap(21.30, 24.55, ['Days later,', 'his jaw locked shut.'], ['locked'], { hlCol: R });
    cap(24.85, 28.10, ['Lena thought he was', 'smiling at her.'], ['smiling']);
    cap(28.35, 30.45, ['Anna ran for the doctor.'], ['doctor']);
    cap(30.60, 32.95, ['Then the spasms began.'], ['spasms'], { hlCol: R });
    cap(33.25, 36.05, ['The doctor knew it:', 'tetanus.'], ['tetanus'], { hlCol: R });
    cap(39.00, 41.80, ['His back arched', 'like a drawn bow.'], ['arched'], { hlCol: R });
    cap(42.05, 45.20, ['His mind stayed awake', 'through it all.'], ['awake']);
    cap(45.55, 48.80, ['Spasms could stop', 'his breathing.'], ['breathing'], { hlCol: R });
    cap(49.10, 52.30, ['In 1880,', 'there was no cure.'], ['no', 'cure'], { hlCol: R });
    cap(53.05, 55.90, ['Today, a vaccine', 'prevents tetanus.'], ['vaccine']);
    cap(56.05, 59.30, ['Deep wounds need', 'urgent medical care.'], ['urgent']);
    cap(61.90, 65.294, ['The smile was', 'never happiness.'], ['never', 'happiness'], { hlCol: R, size: 78 });
}
