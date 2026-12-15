// PTSD · shared helpers. All new globals in this film are prefixed pt / PT (a const clash silently empties SHOTS).
'use strict';
const PT_LAB = {}; window.PT_LAB = PT_LAB;   // lab/pt_lab.html#name draws PT_LAB[name](ctx, t, arg)
const PT_BAR = i => BM.bars[i];              // start of bar i (0-based), seconds
const PT_BB = (bar, beat = 0, s16 = 0) => BM.bars[bar] + beat * BM.beat + s16 * BM.s16;
// ---------------------------------------------------------------- reflections in the pupils
// ttEye has no hook, so it is wrapped: after the rig has drawn an eye, PT_EYE_FX (set by a shot for the duration of
// one figure draw, then cleared) paints inside the iris. The iris position is the rig's own formula (tt_face.js ttEye).
const PT_TT_EYE = ttEye; let PT_EYE_FX = null;
ttEye = function (ctx, P, e, sd, fx, Lt, t, w) {
    PT_TT_EYE(ctx, P, e, sd, fx, Lt, t, w);
    if (!PT_EYE_FX) return;
    const sz = P.eyeS, cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek, blink = clamp(e.blink), sq = clamp(e.squint + e.cheek * 0.35 + e.smile * 0.15);
    const op = ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.5 * sq) + e.wide * 0.55) * (1 - blink);
    const ih = -16 * sz * op * (P.eyeH || 1), lo = (12 * op - sq * 13) * sz * (P.eyeH || 1);
    const ix = cx + e.lookX * 12 * w + fx(4), iy = cy + e.lookY * 6 + (ih + lo) * 0.12 + 3 * clamp(e.wide - 0.3), R = 14.5 * sz;
    if (op < 0.25) return;
    ctx.save(); ctx.beginPath(); ctx.ellipse(ix, iy, R * Math.min(1, w + 0.1), R, 0, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.rect(ix - R * 1.2, cy + ih * 1.02, R * 2.4, R * 3); ctx.clip();   // under the upper lid
    PT_EYE_FX(ctx, ix, iy, R, sd, 0.42 - 0.16 * clamp(e.wide - 0.2));
    ctx.restore();
};
// the seven birthday candles, small and warm, low in the iris (k = strength)
function ptEyeCandles(ctx, ix, iy, R, t, k) {
    if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, fl = 0.75 + 0.25 * Math.sin(t * 17 + i * 2.3) * Math.sin(t * 7.1 + i), x = ix + u * R * 0.4 - R * 0.1, y = iy + R * (0.5 - 0.08 * u * u);
        ctx.fillStyle = rg(ctx, x, y, 0, R * 0.1, [[0, `rgba(255,232,180,${0.9 * k * fl})`], [0.5, `rgba(255,170,80,${0.35 * k * fl})`], [1, 'rgba(255,140,40,0)']]); ctx.beginPath(); ctx.ellipse(x, y - R * 0.02, R * 0.05, R * 0.1, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = rg(ctx, ix, iy + R * 0.8, 0, R * 0.9, [[0, `rgba(255,170,90,${0.14 * k})`], [1, 'rgba(255,150,60,0)']]); ctx.fillRect(ix - R, iy - R, 2 * R, 2 * R);
    ctx.restore();
}
// two headlights in the pupil: far apart and tiny at k = 0, close and blinding at k = 1
function ptEyeBeams(ctx, ix, iy, R, k, sd) {
    if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sep = R * lerp(0.1, 0.34, k), rr = R * lerp(0.035, 0.26, k * k), y = iy - R * 0.02 + R * 0.1 * (1 - k), a = clamp(k * 3);
    for (const s of [-1, 1]) { const x = ix + s * sep + R * 0.04;
        ctx.fillStyle = rg(ctx, x, y, 0, rr * 3.2, [[0, `rgba(255,255,255,${a})`], [0.22, `rgba(226,240,255,${0.95 * a})`], [0.5, `rgba(120,180,255,${0.35 * a})`], [1, 'rgba(60,120,255,0)']]); ctx.fillRect(ix - R * 1.3, iy - R * 1.3, R * 2.6, R * 2.6);
        ctx.strokeStyle = `rgba(230,242,255,${0.7 * a})`; ctx.lineWidth = Math.max(0.5, rr * 0.22); ctx.beginPath(); ctx.moveTo(x - rr * 4.2, y); ctx.lineTo(x + rr * 4.2, y); ctx.moveTo(x, y - rr * 2.2); ctx.lineTo(x, y + rr * 2.2); ctx.stroke(); }
    // the wet road between them
    ctx.fillStyle = lg(ctx, 0, y, 0, y + R * 0.8, [[0, `rgba(200,225,255,${0.4 * a * k})`], [1, 'rgba(200,225,255,0)']]); ctx.fillRect(ix - sep * 1.2, y + rr, sep * 2.4, R * 0.8);
    ctx.restore();
}
// draw a figure with pupil reflections
function ptWithEyeFx(fx, draw) { PT_EYE_FX = fx; try { draw(); } finally { PT_EYE_FX = null; } }

// ---------------------------------------------------------------- titles drawn in a shot's "over" pass
function ptTitle(ctx, t, t0, t1, o = {}) {
    if (t < t0 || t > t1) return; const a = smooth(clamp((t - t0) / 0.22)) * smooth(clamp((t1 - t) / 0.25)), pop = 1 + 0.06 * (1 - easeOut(clamp((t - t0) / 0.3)));
    const y = o.y ?? 236; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = lg(ctx, 0, -230, 0, 190, [[0, 'rgba(0,0,0,0.62)'], [0.7, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-W, -260, 2 * W, 460);
    ctx.font = '700 178px Cinzel'; if ('letterSpacing' in ctx) ctx.letterSpacing = '14px';
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,6,10,0.92)'; ctx.lineWidth = 14; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5; ctx.strokeText('PTSD', 7, 0); ctx.shadowColor = 'transparent';
    ctx.fillStyle = lg(ctx, 0, -130, 0, 6, [[0, '#fff4cf'], [0.5, '#f2c063'], [1, '#c98a2c']]); ctx.fillText('PTSD', 7, 0);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '5px'; ctx.font = '800 39px Inter'; ctx.strokeStyle = 'rgba(8,6,10,0.92)'; ctx.lineWidth = 9; ctx.strokeText('POST-TRAUMATIC STRESS DISORDER', 2, 66); ctx.fillStyle = '#ffffff'; ctx.fillText('POST-TRAUMATIC STRESS DISORDER', 2, 66);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
}
