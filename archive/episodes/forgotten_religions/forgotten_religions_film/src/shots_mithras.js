// ============================================================================
// STORY TWO — MITHRAISM  (bars 12–19, 22.15–36.92 s): the "ritual" (bass calls, lead echoes) + the build
// ============================================================================
'use strict';
const INI = crowdOf('initiate', 16, 301);
const callNotes = bar => [0, 2, 3, 5, 6].map(s => SS(bar, s));     // the bass call in the ritual bars
const echoNotes = bar => [8, 10, 11, 13, 14].map(s => SS(bar, s)); // the lead echo

title(SB(12) + 0.1, SB(13) - 0.1, 'MITHRAISM', 'ROMAN EMPIRE · 1st – 4th CENTURY AD', { y: 380, col: '#ffcf7a' });
cap(SB(13) + 0.15, SB(14) - 0.08, ['A secret religion', 'of the Roman Empire.'], ['secret', 'Roman', 'Empire']);
cap(SB(15) + 0.15, SB(16) - 0.05, ['They gathered', 'inside hidden temples.'], ['hidden', 'temples']);
cap(SB(16) + 0.15, SB(17) + 1.0, ['Seven mysterious grades', 'of initiation.'], ['Seven', 'grades'], { y: 1500 });
cap(SB(19) + 0.08, SS(19, 12) - 0.02, ['Many of their secrets', 'were lost.'], ['secrets', 'lost']);

// ----------------------------------------------------------------------------- M1 (bar 12): night; Gaius walks to the hidden door
shot(SB(12), SB(13), (ctx, lt, t) => {
    const cam = { x: lerp(-60, 60, lt / 1.85), y: 0, z: 1.0 };
    withCam(ctx, cam, 0.2, () => miNight(ctx, t));
    withCam(ctx, cam, 0.6, () => miHillside(ctx, t, { dx: 760, dy: 1450, open: 0 }));
    withCam(ctx, cam, 0.9, () => {
        fig(ctx, C2.gaius, tt => { const w = walkOnKicks(tt, SB(12), SB(13) + 1, 70); return P({ x: 150 + w.dist, y: 1880, s: 0.95, light: LMI_MOON, pray: false, armL: arm(-60, 100 + w.stepL * 30, 1), armR: arm(70, -60, -1), handR: Object.assign({}, H_GRIP, { prop: 'torch' }), handL: H_REL, stepL: w.stepL, stepR: w.stepR, bob: w.bob, hipX: w.hipX * 0.5, yaw: 0.55, lookX: 0.6, lidL: 0.9, lidR: 0.9, browDown: 0.3, t: tt }); }, t);
        cypress(ctx, -40, 2050, 900, 120, '#020308');
    });
    fogLayer(ctx, t, 1700, 300, '#3a4a80', 0.25, 18, 6, 1.4);
});

// ----------------------------------------------------------------------------- M2 (bar 13): the stone door grinds open on the bass call
shot(SB(13), SB(14), (ctx, lt, t) => {
    const notes = callNotes(13);
    let open = 0; notes.forEach((te, i) => { open += 0.2 * easeOut(clamp((t - te) / 0.11), 3); });
    const cam = { x: 0, y: 40, z: 1.6 + lt * 0.05 };
    const sh = shake(t, 6 * noteOn('bass', t, 0.1), 8); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.3, () => miNight(ctx, t, { mx: 300, my: 300 }));
    withCam(ctx, cam, 1, () => miHillside(ctx, t, { dx: 540, dy: 1400, open }));
    // Gaius, a silhouette in front of the opening, cloak lit amber from inside
    withCam(ctx, cam, 1, () => fig(ctx, C2.gaius, tt => P({ x: 430, y: 1500, s: 0.3, light: { x: 0.9, warm: '#ffb04a', rim: '#ffb04a', k: 1.4 }, sil: '#06050a', pray: false, armL: arm(-60, 100, 1), armR: arm(70, -60, -1), handR: Object.assign({}, H_GRIP, { prop: 'torch' }), yaw: 0.2, t: tt })));
    dustBeat(ctx, t, 50, [300, 700, 800, 1400], 4, 0.6 * open, '#ffc890');
});

// ----------------------------------------------------------------------------- M3 (bar 14): the descent, a step on every kick
shot(SB(14), SB(15), (ctx, lt, t) => {
    const w = walkOnKicks(t, SB(14), SB(15) + 0.5, 1);
    const u = clamp(lt / 1.85), s = lerp(0.35, 1.05, easeIn(u, 1.4));
    const gx = 540, gy = lerp(900, 2000, easeIn(u, 1.3)) + w.bob * s;
    miStairs(ctx, t, gx + 70 * s, gy - 620 * s, 1.25 + 0.25 * hatP(t));
    fig(ctx, C2.gaius, tt => { const ww = walkOnKicks(tt, SB(14), SB(15) + 0.5, 1); return P({ x: gx, y: gy, s, light: { x: 0.7, warm: '#ffb04a', rim: '#ffc070', k: 1.2 }, pray: false, armL: arm(-80, 60, 1), armR: arm(80, -70, -1), handR: Object.assign({}, H_GRIP, { prop: 'torch' }), handL: H_OPEN, stepL: ww.stepL, stepR: ww.stepR, bob: ww.bob, lookY: 0.4, lookX: Math.sin(tt * 1.5) * 0.4, lidL: 1.1, lidR: 1.1, browIn: 0.4, t: tt }); }, t);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,170,100,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
});

// ----------------------------------------------------------------------------- M4 (bar 15): torches ignite on the lead echo; the congregation appears
function initiatesRow(ctx, t, lit, o = {}) {
    // seated on the side benches, in perspective; each listens to a different layer
    const seats = [[-1, 0.62, 1500], [-1, 0.48, 1300], [-1, 0.36, 1130], [-1, 0.27, 1010], [1, 0.62, 1500], [1, 0.48, 1300], [1, 0.36, 1130], [1, 0.27, 1010]];
    seats.slice().sort((a, b) => a[1] - b[1]).forEach(([sd, s, y], j) => {
        const i = seats.indexOf(seats.find(q => q[0] === sd && q[1] === s));
        const x = 540 + sd * (110 + (y - 820) * 0.62) * 1.0;
        const k = clamp((o.light ?? 1) * (0.25 + 0.75 * lit));
        fig(ctx, INI[i], tt => {
            const look = noteOn('lead', tt, 0.6), sway = (bassC(tt) - 0.5) * 0.12;
            return P({ x, y, s, kneel: 0.55, light: { x: -sd * 0.8, warm: '#ffb04a', rim: '#ffc070', k }, pray: i % 3 === 0, armL: arm(-30, 40, 1), armR: arm(30, 40, -1), handL: H_REL, handR: H_REL,
                yaw: -sd * 0.55, lookX: -sd * 0.6, lean: sway, head: sway + (i % 2 ? 0.05 : -0.05) * look, lidL: 0.75 + 0.3 * look, lidR: 0.75 + 0.3 * look, browIn: 0.2 });
        }, t);
    });
    ctx.fillStyle = 'rgba(4,3,6,0.0)';
}
shot(SB(15), SB(16), (ctx, lt, t) => {
    const ig = [SB(15) + 0.02, ...echoNotes(15)];     // Gaius's torch lights the first sconce, then one per echo note
    const lit = ig.map(te => easeOut(clamp((t - te) / 0.12), 2));
    const tot = lit.reduce((a, b) => a + b, 0) / 6;
    const cam = { x: 0, y: lerp(60, 0, lt / 1.85), z: 1.08 - 0.06 * lt / 1.85 };
    withCam(ctx, cam, 1, () => {
        miTemple(ctx, t, { lit, relief: tot });
        initiatesRow(ctx, t, tot);
        fig(ctx, C2.gaius, tt => P({ x: 860, y: 2150, s: 0.95, light: LMI, pray: false, armL: arm(-60, 80, 1), armR: arm(90, -120, -1), handR: Object.assign({}, H_GRIP, { prop: 'torch' }), yaw: 0.2, lookX: Math.sin(tt * 3) * 0.7, lidL: 1.25, lidR: 1.25, browOut: 0.5, mouthOpen: 0.15, sil: '#08060a', t: tt }), t);
    });
    ctx.fillStyle = `rgba(2,2,8,${0.65 * (1 - tot)})`; ctx.fillRect(0, 0, W, H);
});

// ----------------------------------------------------------------------------- M5 (bar 16): the seven grades — on the beats, then the 8ths as the snare roll accelerates
const GRADE_T = [SB(16), SB(16) + 0.4615, SB(16) + 0.923, SB(16) + 1.385, SB(16) + 1.615, SB(16) + 1.846, SB(16) + 2.077];
shot(SB(16), SS(17, 4.5), (ctx, lt, t) => {
    miTemple(ctx, t, { lit: [1, 1, 1, 1, 1, 1], relief: 1 });
    ctx.fillStyle = 'rgba(3,3,10,0.78)'; ctx.fillRect(0, 0, W, H);
    // a ladder of initiation, from the Raven (bottom) to the Father (top), each tied to a planet
    const pos = [[300, 1150], [780, 1040], [300, 930], [780, 820], [300, 710], [780, 600], [540, 380]];
    ctx.strokeStyle = 'rgba(232,180,82,0.35)'; ctx.lineWidth = 3; ctx.beginPath();
    GRADE_T.forEach((te, i) => { if (t > te) { const [x, y] = pos[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }); ctx.stroke();
    GRADE_T.forEach((te, i) => { const k = easeOut(clamp((t - te) / 0.2), 3); const [x, y] = pos[i]; gradeSymbol(ctx, i, x, y, 0.95, k, t); if (t > te && t < te + 0.25) glow(ctx, x, y, 260, '#ffd27a', 0.5 * (1 - (t - te) / 0.25)); });
    lightMotes(ctx, t, { n: 40, seed: 31, x: 540, y: 800, rx: 500, ry: 600, size: 2.4, color: '#ffd27a', mode: 'rise', a: 0.6 });
});

// ----------------------------------------------------------------------------- M6 (bar 17): the vault becomes the universe
shot(SS(17, 4.5), SB(18), (ctx, lt, t) => {
    const sky = easeInOut(span(t, SS(17, 4.5), SB(18) - 0.15), 2);
    const cam = { x: 0, y: lerp(-80, -260, lt / 1.4), z: 1.0 };
    withCam(ctx, cam, 1, () => {
        miTemple(ctx, t, { lit: [1, 1, 1, 1, 1, 1], relief: 1, sky });
        initiatesRow(ctx, t, 1);
    });
    // the initiates look up as the stars appear on the open hats
    godRays(ctx, 540, 150, 18, 1400, t, '#9ab0ff', 0.08 * sky, Math.PI, 0, 22);
});

// ----------------------------------------------------------------------------- M7 (bar 18): the tauroctony relief
shot(SB(18), SB(19), (ctx, lt, t) => {
    const u = easeInOut(lt / 1.85, 2);
    fill(ctx, '#050306');
    const s = lerp(0.82, 0.98, u), y = lerp(880, 940, u);
    ctx.save(); ctx.translate(540, y); ctx.scale(s, s); tauroctony(ctx, 0, 0, t, 1); ctx.restore();
    // torch flicker passing across the stone on the hats, light from both sides
    glow(ctx, 60, 1300, 700, '#ff9a3a', 0.35 + 0.15 * hatP(t)); glow(ctx, 1020, 1300, 700, '#ff9a3a', 0.35 + 0.15 * hatP(t + 0.05));
    flame(ctx, 70, 1500, 60, 150, t, 1, 2); flame(ctx, 1010, 1500, 60, 150, t, 1, 5);
    ctx.fillStyle = '#2a1a0c'; ctx.fillRect(62, 1500, 16, 300); ctx.fillRect(1002, 1500, 16, 300);
    stars(ctx, t, 0.6, 41, 80, [0, 0, W, 300], '#c8d0ff');
    ctx.save(); ctx.fillStyle = 'rgba(243,230,204,0.85)'; ctx.font = '600 34px Inter'; ctx.textAlign = 'center'; ctx.globalAlpha = easeOut(span(t, SB(18) + 0.3, SB(18) + 0.8), 2) * (1 - easeIn(span(t, SB(19) - 0.3, SB(19)), 2));
    ctx.fillText('Mithras and the bull — the central image of every mithraeum', 540, 1620); ctx.restore();
});

// ----------------------------------------------------------------------------- M8 (bar 19): pull back; torches go out on the stutter; darkness at 36.46
shot(SB(19), SB(20), (ctx, lt, t) => {
    const stut = [0, 1, 2, 3, 4, 5, 6, 7].map(s => SS(19, s));
    const out = [stut[1], stut[2], stut[3], stut[4], stut[5], stut[6]];
    const lit = out.map(te => 1 - easeOut(clamp((t - te) / 0.09), 2));
    const tot = lit.reduce((a, b) => a + b, 0) / 6;
    const cam = { x: 0, y: 0, z: lerp(1.25, 0.95, easeOut(lt / 1.4, 2)) };
    withCam(ctx, cam, 1, () => { miTemple(ctx, t, { lit, relief: Math.max(tot, 0.3) }); initiatesRow(ctx, t, tot, { light: 1 }); });
    out.forEach((te, i) => { if (t > te && t < te + 0.4) { const [x, y] = MI_TORCH[i]; for (let k = 0; k < 6; k++) { const d = t - te; glow(ctx, x + Math.sin(k * 2) * 20, y - 40 - d * 200 - k * 12, 40, '#8a8aa0', 0.25 * (1 - d / 0.4)); } } });
    ctx.fillStyle = `rgba(1,1,3,${0.9 * (1 - tot)})`; ctx.fillRect(0, 0, W, H);
    // the held breath (36.46–36.92): total darkness, one ember drifting
    const dk = easeOut(span(t, SS(19, 12), SS(19, 12) + 0.06), 2);
    if (dk > 0) { ctx.fillStyle = `rgba(0,0,0,${dk})`; ctx.fillRect(0, 0, W, H); const ey = 1100 - (t - SS(19, 12)) * 160; glow(ctx, 540 + Math.sin(t * 5) * 10, ey, 60, '#ff8a3a', 0.8); ctx.fillStyle = '#ffd090'; ellipse(ctx, 540 + Math.sin(t * 5) * 10, ey, 3, 3); ctx.fill(); }
});
