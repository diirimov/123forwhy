// ============================================================================
// PTSD · shots 0 - 15 s (the opening). The locked soundtrack is the clock: bar = 1.739 s, beat = 0.435 s.
//   A1  0.000  bar 1        close on Dad, laughing, his eyes on his daughter; seven candle flames in his eyes
//   A2  0.870  bar 1 beat 3 across the table: Mia leans in to the cake; the red balloon bursts on bar 2 (1.739)
//   A3  2.065  top note     his eyes: the smile is gone; headlights grow in his pupils; into the eye
//   B..        3.478  bar 3 five years earlier (the car) ... see below
// ============================================================================
'use strict';
const PT_T = { burst: PT_BAR(1), eyes: PT_BB(1, 0, 3), mem: PT_BAR(2), calm: PT_BAR(3), lights: PT_BAR(4), fear: PT_BAR(5), brake: PT_BB(5, 2), glare: PT_BB(5, 3), impact: PT_BAR(6),
    still: PT_BB(6, 2), table: PT_BAR(7), face: PT_BB(7, 2), hit: PT_BAR(8), end: 15.0 };
// the party behind a close-up: the room out of focus (the fallback keeps the shots working while the set is built)
function ptPartyBg(ctx, cam, t, key, o = {}) {
    const warm = o.warm ?? 1, d = o.blur ?? 5;
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); ptRoomBack(x, t, Object.assign({ warm }, o.room || {})); x.restore(); })); return; }
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, ttHex(mix('#1c2026', '#3a2218', warm))], [1, ttHex(mix('#0c0e12', '#140c0a', warm))]]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.5, () => azBokeh(ctx, t, 26, 5, [-200, 100, 1480, 900], warm > 0.5 ? ['#ffb060', '#ffd890', '#e0503a', '#60a8c0'] : ['#8aa0b8', '#a8b8c8'], { R: 46, a: 0.3 }));
}
// ---------------------------------------------------------------- A1: he is happy
const PT_A1_DAD = [[0, { smile: 0.86, cheek: 0.62, jaw: 0.2, squint: 0.12, browUp: 0.3, lookX: -0.55, lookY: 0.3, yaw: -0.2, roll: -0.05, pitch: 0.05 }],
    [0.3, { jaw: 0.1, smile: 0.8, yaw: -0.24, roll: -0.07, bob: 0.3 }, { shape: 'settle' }],
    [0.62, { jaw: 0.16, smile: 0.9, browUp: 0.42, bob: 0, pitch: 0.08 }, { shape: 'settle' }],
    [0.9, { jaw: 0.06, smile: 0.82, cheek: 0.6 }]];
shot(0, PT_BB(0, 2), (ctx, lt, t) => {
    const cam = stCam([[0, { x: 10, y: 0, z: 1.06, r: -0.006 }], [0.9, { x: -6, y: 6, z: 1.13, r: 0 }]], lt, t, 0.004);
    ptPartyBg(ctx, cam, t, 'a1bg');
    const ex = azEx(PT_A1_DAD, lt, []); const cf = bd2Flick(t, 3, 1);
    const Lt = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.96 + 0.06 * (cf - 1) * 6) });
    ptWithEyeFx((c, ix, iy, R) => ptEyeCandles(c, ix, iy, R, t, 1), () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.22, lean: -0.02 + 0.012 * Math.sin(lt * 5), armL: null, armR: null, breathK: 1.2 }));
    // warm glow from the cake below, out of frame left
    glow(ctx, 200, 1700, 900, '#ffb060', 0.2 * cf); glow(ctx, 585, 835, 520, '#ffd9a0', 0.06);
}, { post: { grade: 'rgba(255,160,70,0.3)', vig: 0.9, grain: 0.07, bloom: 0.14 }, name: 'A1 Dad laughs, candles in his eyes' });

// ---------------------------------------------------------------- A3: the smile is gone; headlights in his pupils
const PT_A3_DAD = [[0, { smile: 0.1, cheek: 0.1, jaw: 0.1, browUp: 0.5, browIn: 0.3, open: 1.18, wide: 0.25, lookX: 0, lookY: 0, yaw: -0.05, roll: 0.0, pitch: -0.02 }],
    [0.22, { smile: 0, cheek: 0, jaw: 0.16, browUp: 0.72, browIn: 0.62, open: 1.3, wide: 0.6, yaw: 0, pallor: 0.2 }, { shape: 'settle' }],
    [0.7, { jaw: 0.2, browIn: 0.85, browUp: 0.8, wide: 0.85, open: 1.34, pallor: 0.5, sweat: 0.25, nostril: 0.5 }],
    [1.41, { jaw: 0.24, wide: 1, browIn: 0.95, pallor: 0.7, sweat: 0.5 }]];
const ptA3Cold = t => smooth(clamp((t - PT_T.eyes - 0.1) / 0.8));
shot(PT_T.eyes, PT_T.mem, (ctx, lt, t, dur) => {
    const u = clamp(lt / dur), dive = easeIn(clamp((lt - (dur - 0.42)) / 0.42), 3);
    // the camera closes on his eyes, then falls into the left pupil (screen right)
    const eyeX = 585 + 64 * 1.92 * 1.02, eyeY = 842;
    const z = lerp(1.0, 1.5, smooth(clamp(lt / (dur - 0.3)))) + dive * 16;
    const cam = { x: lerp(0, eyeX - 540, clamp(u * 1.2) * 0.4 + dive * 0.6), y: lerp(40, eyeY - 960, clamp(u * 1.2) * 0.5 + dive * 0.5), z, r: 0 };
    const cold = ptA3Cold(t);
    ptPartyBg(ctx, cam, t, 'a3bg', { warm: 1 - cold, blur: 7, depth: 0.35 });
    ctx.fillStyle = `rgba(4,8,16,${0.55 * cold})`; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_A3_DAD, lt, []); ex.spasm = 0.12 * cold;
    const beams = smooth(clamp((lt - 0.3) / 0.95));
    const Lt = ptLt(PT_LT.party, PT_LT.beams, cold * 0.85);
    ptWithEyeFx((c, ix, iy, R, sd) => { ptEyeCandles(c, ix, iy, R, t, 1 - clamp(lt / 0.25)); ptEyeBeams(c, ix, iy, R, beams, sd); }, () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.1 * (1 - cold), armL: null, armR: null, breathK: 0.3 }));
    // the light of the beams on his face, then everything is the light
    const [sx, sy] = bd2Scr(cam, 1, eyeX, eyeY);
    glow(ctx, 540, 900, 900, '#cfe4ff', 0.1 * beams); if (dive > 0) { glow(ctx, sx, sy, 300 + 2400 * dive, '#eaf4ff', clamp(dive * 1.5)); flash(ctx, clamp((dive - 0.55) / 0.45), '236,246,255'); }
}, { post: { grade: t => { const c = ptA3Cold(t); return `rgba(${Math.round(lerp(255, 80, c))},${Math.round(lerp(160, 130, c))},${Math.round(lerp(70, 200, c))},0.3)`; }, vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'A3 headlights in his pupils' });
