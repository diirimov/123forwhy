// ============================================================================
// PART D · 55.94 – 64.962 s : the final dance under the enormous spectral queen; stop-time hits; home to frame 1.
// Bars 31-35. 56.84 the B7 twist, 57.74 FINAL (E minor), 61.35 climbing variant, 63.16+ stop-time hits, 64.51 final E.
// ============================================================================
'use strict';
// the two lead dancers of the opening (same characters, same marks): the last shot lands on frame 1's composition
const LEADS = (t0k = 1) => [
    { ch: MGC.rasoa, pose: D(11, 230, 1990, 1.45, LT.torch, { move: 'wings', k: t0k }) },
    { ch: mg(21, { male: true }), pose: D(12, 860, 2010, 1.4, LT.torchR, { move: 'stamp', k: t0k }) },
];
// stop-time: between the hits of bar 35 the dancers freeze in the pose they struck (0.09 s after each hit)
function stopTime(t) {
    if (t < 63.15 || t >= 64.6) return t;
    const h = BM.events.acc_hit.map(e => e.t).filter(x => x <= t + 1e-6).pop();
    return h === undefined ? t : h + Math.min(t - h, 0.09);
}

// 55.940 – 57.744  through the crowd: the camera glides between dancers, the queen rises over them
shot(B(31), B(32), (ctx, tl, t) => {
    const u = easeInOut(span(t, B(31), B(32)), 2);
    const c = { x: lerp(-60, 40, u), y: lerp(140, -40, u), z: lerp(1.45, 1.15, u), r: 0 };
    const tw = decayFrom('acc_twist', t, 0.6);
    plazaWorld(ctx, t, c, { gy: lerp(1500, 1380, u), gs: 0.78, ghost: { a: 0.85, armUp: lerp(0.2, 0.55, u), lid: 0.5 + 0.2 * tw, eyes: 1.2 + 1.5 * tw, pitch: 0.05 }, leads: LEADS(1) });
    // foreground dancers pass close to the lens (dark, rim-lit): we are inside the crowd
    const px = (t - B(31)) * 520;
    crowdField(ctx, t, [{ y: 2350, s: 1.6, n: 4, x0: -900 + px, x1: 1500 + px, sil: '#080205', light: 1.0, jit: 0 }], { seed: 191 });
    airMotes(ctx, t, 60, '#ffb060', 0.6, 19);
}, { post: { grade: GRADES.ghost } });

// 57.744 – 59.549  FINAL: home to E minor — the queen enormous, arms open over hundreds
shot(B(32), HB(32, 1) + BAR / 2, (ctx, tl, t) => {
    const u = easeOut(span(t, B(32), B(32) + 1.2), 3);
    const c = { x: 0, y: lerp(-260, -120, u), z: lerp(1.25, 1.05, u), r: 0 };
    plazaWorld(ctx, t, c, { gy: 1700, gs: 1.02, ghost: { a: 0.95, armUp: lerp(0.4, 1.0, u), lid: 0.62, eyes: 2, core: 0.85, pitch: -0.02 }, leads: LEADS(1), k: 1.2 });
    impactBloom(ctx, t, B(32), '#c8b8ff', 0.35, 0.7);
    godRays(ctx, 540, 520, 16, 1400, t, '#c8b8ff', 0.1 + 0.08 * decayFrom('bell', t, 0.6), TAU, t * 0.05, 7);
    airMotes(ctx, t, 80, '#ffb060', 0.6, 21);
}, { post: { grade: GRADES.ghost } });

// 59.549 – 61.353  unison: a line of dancers strikes the same choreography together (one persona, one clock)
shot(B(33), B(34), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 260, z: 1.25 }], [B(1), { x: 0, y: 230, z: 1.32 }]], tl, t, { kick: 0.006 });
    L(ctx, c, 0.3, () => { fill(ctx, '#0c0616'); glow(ctx, 540, 600, 1100, '#5a3ab0', 0.55); });
    L(ctx, c, 0.45, () => ghostQueen(ctx, t, 540, 2000, 0.95, { a: 0.75, armUp: 1.0, lid: 0.6, eyes: 1.5, core: 0.7 }));
    L(ctx, c, 0.7, () => { groundMG(ctx, 1500, 1920, t, { top: '#24141e', bot: '#0c060a', n: 0 }); crowdTorches(ctx, t, 9, 1450, 0.6, { seed: 61 });
        crowdField(ctx, t, [{ y: 1560, s: 0.45, n: 24, fogK: 0.25, light: 0.6 }], { fog: '#1a1030', seed: 201 }); });
    L(ctx, c, 1.0, () => {
        // the same steps, the same instant: half a bar of wings, half a bar of stamps, then turn on the ping
        const P0 = pers(990, { moveset: 'climax' }); P0.lag = 0;
        const seq = tt => { const q = Math.floor((tt - B(33)) / (BAR / 2)); return ['stamp', 'vArms', 'stamp', 'pump'][Math.max(0, q) % 4]; };
        const cast = [mg(941, { male: false }), mg(942, { male: true }), MGC.rasoa, mg(943, { male: true }), mg(944, { male: false })];
        [[120, 1900, 0.82], [330, 1940, 0.9], [540, 1980, 1.0], [750, 1940, 0.9], [960, 1900, 0.82]].forEach(([x, y, s], i) =>
            person(ctx, cast[i], tt => dancer(tt, P0, { x, y, s, light: x < 540 ? LT.torch : x > 540 ? LT.torchR : LT.ghost, move: seq(tt), k: 1, flip: i > 2 }), t));
    });
    airMotes(ctx, t, 60, '#c8b8ff', 0.5, 23);
}, { post: { grade: GRADES.ghost } });

// 61.353 – 64.962  the climbing variant, the title, the stop-time hits — and the camera settles on frame 1
shot(B(34), BM.duration + 1, (ctx, tl, t) => {
    const tf = stopTime(t);
    // ease from a high, wide frame to the opening's exact framing (cam 0,0,1; ghost 0.62 @ 1260), arriving at the loop point
    const u = easeInOut(span(t, B(34), 64.9), 2);
    const z = lerp(1.12, 1.0, u), c = { x: 0, y: lerp(-180, 0, u), z: z * (1 + decayFrom('acc_hit', t, 0.08) * 0.012), r: 0 };
    const fade = span(t, 64.51, 64.96);
    plazaWorld(ctx, tf, c, { gy: lerp(1500, 1260, u), gs: lerp(0.95, 0.62, u),
        ghost: { a: lerp(0.95, 0.6, fade), armUp: lerp(0.9, 0.15, u), lid: lerp(0.62, 0.35, fade), eyes: 1 + 1.5 * decayFrom('acc_hit', t, 0.25), pitch: lerp(-0.02, 0.1, u) },
        leads: LEADS(1), k: lerp(1.2, 1, u) });
    // each stop hit: a flash of torchlight (soft), the final E: the bell glow
    const h = decayFrom('acc_hit', t, 0.12); if (h > 0.01 && t > 63.1) impactBloom(ctx, t, lastEv('acc_hit', t), '#ffcf90', 0.16, 0.15);
    airMotes(ctx, t, 50, '#ffb060', 0.5, 4, [0, 900, W, 1000]);
}, { post: { grade: GRADES.ghost } });
