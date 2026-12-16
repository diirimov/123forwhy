// ============================================================================
// ALZHEIMER'S V3 · the step she taught her: "step, close, rise" (one bar of four beats).
//   beat 1  the leader's near foot steps (forward on the first bar, back on the next, so they stay where they are)
//   beat 2  the other foot closes beside it; the weight is over both
//   beat 3  they RISE onto the balls of their feet together (the little lift a child remembers)
//   beat 4  and settle, the knees giving softly
// Mom leads, facing right (side view); her partner faces her, toes to her toes, and steps it with her foot for foot (her
// mother steps forward, she steps back): long ago the little girl on the kitchen floor, at the end her grown daughter.
// ============================================================================
'use strict';
// one bar's footwork for the leader, in her own frame: returns { R: {f, lift, th}, L: {f, lift, th}, pf (pelvis forward), rise, dip }
function azStepBar(p, D) {
    const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a));
    const sR = easeInOut(clamp((p - 0.06) / 0.86), 2), sL = easeInOut(clamp((p - 1.06) / 0.86), 2);
    const fw = D > 0 ? 1 : -1;
    const swingTh = s => fw > 0 ? 0.42 * bump(s, 0, 0.42) - 0.2 * bump(s, 0.55, 1.0) : -0.12 * bump(s, 0, 0.4) + 0.34 * bump(s, 0.5, 1.0);
    const rise = p < 2 ? 0 : p < 2.8 ? easeOut(clamp((p - 2.0) / 0.75), 2) : p < 3.05 ? 1 : 1 - easeInOut(clamp((p - 3.05) / 0.55), 2);
    const dip = 2.2 * bump(p, 3.3, 3.95) + 1.2 * bump(p, 0.6, 1.1) + 1.0 * bump(p, 1.6, 2.05);
    return { R: { f: D * sR, lift: 3.4 * bump(sR, 0, 1) * (p < 1.05 ? 1 : 0), th: (p < 1.05 ? swingTh(sR) : 0) + 0.38 * rise },
             L: { f: D * sL, lift: 3.4 * bump(sL, 0, 1) * (p > 1 && p < 2.05 ? 1 : 0), th: (p > 1 && p < 2.05 ? swingTh(sL) : 0) + 0.38 * rise },
             pf: D * (0.5 * easeInOut(clamp((p - 0.25) / 0.8), 2) + 0.5 * easeInOut(clamp((p - 1.2) / 0.8), 2)), rise, dip,
             roll: 0.035 * (bump(p, 0.1, 0.95) - bump(p, 1.1, 1.95)) };
}
// the pair's poses at bar phase ph (beats from the start of the first bar). o: { X (Mom's start, world X), Z (depth), D (step
// length), girl: true (the child on her shoes) | false (the grown daughter beside her), dGap (cm between them), dLag (beats
// the daughter lags behind), dJoin (0..1: 0 = she stands still, 1 = she dances it) }
function azStepPose(ph, o) {
    const bar = Math.floor(ph / 4), p = ph - bar * 4, D = (bar % 2 ? -1 : 1) * (o.D || 20), X0 = o.X + (bar % 2 ? (o.D || 20) : 0);
    const S = azStepBar(p, D), BM_ = AZF_BODY[o.momB || 'young'];
    const h = Math.PI / 2, Fr = azfFrame([X0, 0, o.Z || 0], h);
    const foot = (sd, k) => { const st = S[sd]; return { B: Fr.W(st.f + 0.72 * BM_.footL - 0.2 * BM_.footL, st.lift, k * BM_.hipW * 0.95), d: Fr.f, th: st.th }; };
    const feet = { R: foot('R', -1), L: foot('L', 1) };
    // pelvis height: as high as both legs allow with the knees just soft; the dip on the landings
    const pelU = J0 => J0;
    const mom = { root: [X0, 0, o.Z || 0], h, pel: [S.pf, 0, 0], roll: S.roll, feet, lean: 0.02 + 0.03 * Math.sin(Math.PI * p / 2), swing: [-S.pf * 0.0, 0], dip: S.dip, rise: S.rise };
    return { mom, S, D, bar, p, Fr };
}
// the pelvis height for a pose (legs nearly straight: 98.5% of their reach), less a dip
function azPelFit(P, B, dip = 0, soft = 0.985) {
    const Fr = azfFrame(P.root, P.h); let u = 1e9;
    for (const [sd, k] of [['L', 1], ['R', -1]]) { const Ft = azfFoot(P.feet[sd].B, P.feet[sd].d, P.feet[sd].th || 0, B), hip = Fr.W(P.pel[0], 0, k * B.hipW);
        const dh = Math.hypot(Ft.ankle[0] - hip[0], Ft.ankle[2] - hip[2]), r = soft * (B.thigh + B.shin); u = Math.min(u, Ft.ankle[1] + Math.sqrt(Math.max(1, r * r - dh * dh))); }
    P.pel[1] = u + B.pelH * 0.5 - dip; return P;
}
// ---------------------------------------------------------------- the looks
const AZ3_LK_YOUNG = { B: AZF_BODY.young, skin: AZ_SKIN.young, legs: 'bare', shoe: 'pump',
    skirt: { col: '#f1e4cc', dark: '#a48a66', light: '#fffaf0', lining: '#7a6448', len: 44, rh: 24, folds: 9, dots: 'rgba(196,88,96,0.6)' },
    top: { col: '#f1e4cc', dark: '#a48a66', light: '#fffaf0' }, sleeve: '#f1e4cc', hair: { type: 'retro', col: '#8a4a2a' } };
const AZ3_LK_KID = { B: AZF_BODY.kid, skin: AZ_SKIN_KID, legs: 'socks', shoe: 'mj',
    skirt: { col: '#d9a63a', dark: '#8a5a12', light: '#f6d27a', lining: '#5a3a0a', len: 40, rh: 15, folds: 8 },
    top: { col: '#d9a63a', dark: '#8a5a12', light: '#f6d27a' }, sleeve: '#d9a63a', hair: { type: 'braids', col: '#6a3a24' } };
// the child on the floor facing her mother, toes to her toes: she dances the same step as her partner (her mother steps
// forward, she steps back; they close and rise together), her shoes flat on the checks
const AZ3_KID_GAP = 16;   // cm between the balls of their paired feet (about 4 cm toe to toe)
function azKidOnFloor(st, o = {}) {
    const B = AZF_BODY.kid, rise = st.S.rise, feet = {}, gap = o.gap ?? window.KIDGAP ?? AZ3_KID_GAP;
    for (const [sd, ms] of [['L', 'R'], ['R', 'L']]) { const src = st.mom.feet[ms];
        feet[sd] = { B: [src.B[0] + gap, src.B[1], src.B[2] * 0.72], d: [-1, 0, 0], th: src.th }; }
    const ax = (feet.L.B[0] + feet.R.B[0]) / 2 + 0.52 * B.footL;
    const P = { root: [ax, 0, st.mom.root[2]], h: -Math.PI / 2, pel: [0, 0, 0], roll: -st.S.roll * 0.6, feet, lean: -0.05 - 0.02 * rise, chestYaw: 0,
        head: { yaw: 0, pitch: -0.35, roll: 0 }, swingHair: -2 * Math.sin(Math.PI * st.p / 2), face: { open: true, smile: 1.2 } };
    azPelFit(P, B, 0.5 * st.S.dip, 0.99);
    return P;
}
function azKidArms(P, momJ, rise) {   // her hands up in her mother's (held a little apart, above the frame)
    const mx = (momJ.pel[0] + P.root[0]) / 2 + 2, hy = 92 + 3 * rise;
    P.arms = { L: { hand: [mx, hy, P.root[2] + 13], elbow: [0.3, -1, 0.6] }, R: { hand: [mx, hy, P.root[2] - 13], elbow: [0.3, -1, -0.6] } };
    return P;
}
// ---------------------------------------------------------------- F1 · the kitchen dance, revised
// Low on the sunny kitchen floor, the camera travelling with them: the little girl's red shoes on the checks, toe to toe
// with her mother's cream shoes. Beat 1 her mother steps, beat 2 she closes, beat 3 they RISE together - and the camera rises with them, a
// whip-tilt up the two dresses to their faces, laughing (the faces shot is unchanged). No fill-in shapes: the feet and
// the faces are one continuous strip of film, smeared by the camera's speed.
const AZ3_F1_WHIP = 10.02, AZ3_F1_WD = 0.24;
function azF1Scene(ctx, t, o = {}) {
    const ph = (t - AZ_F1) / BM.beat + (o.ph0 || 0), st = azStepPose(ph, { X: -10, Z: 0, D: 17, momB: 'young' });
    azPelFit(st.mom, AZF_BODY.young, st.S.dip);
    // the lens travels with her hips (eased), low over the floor
    const camX = -10 + 7 + (window.F1CX ?? 20) + st.S.pf * 0.85 + (o.camDX || 0), V = azfPersp({ cam: [camX, o.camY ?? 24, 250], el: o.el ?? 0.03, f: o.f ?? window.F1F ?? 5000, cx: 540, cy: 0, d0: 250 });
    const yF = V.P([camX, 0, 0])[1]; const V2 = azfPersp({ cam: [camX, o.camY ?? 24, 250], el: o.el ?? 0.03, f: o.f ?? window.F1F ?? 5000, cx: 540, cy: (o.floorY ?? 1560) - yF, d0: 250 });
    azF1Room(ctx, V2, t);
    const Lt = { lx: 0.82, ly: -0.45, wx: 0.8, wz: 0.55, rim: '#fff2d6', rimK: 0.55 };
    const Jm = azfSolve(st.mom, AZ3_LK_YOUNG), Pk = azKidArms(azKidOnFloor(st), Jm, st.S.rise), Jk = azfSolve(Pk, AZ3_LK_KID);
    AZ3_LK_KID.skirt.len = Jk.pel[1] - 16;
    // depth: Mom's far leg, the girl's far leg, Mom's near leg + skirt, the girl's near leg + skirt
    // their skirts meet: each one's front is pressed back by the other body
    const kneeX = Math.max(Jm.legs.L.knee[0], Jm.legs.R.knee[0]) + 4.5, clipF = (Jk.pel[0] - 6.5) - Jm.pel[0], clipK = Jk.pel[0] - kneeX;
    azfDraw(ctx, V2, st.mom, AZ3_LK_YOUNG, Jm, Lt, { clipF, lowerOnly: true, farOnly: true });
    azfDraw(ctx, V2, Pk, AZ3_LK_KID, Jk, Lt, { clipF: clipK, farOnly: true, shadows: false });
    azfDraw(ctx, V2, st.mom, AZ3_LK_YOUNG, Jm, Lt, { clipF, lowerOnly: true, nearOnly: true, shadows: false });
    azfDraw(ctx, V2, Pk, AZ3_LK_KID, Jk, Lt, { clipF: clipK, nearOnly: true, shadows: false });
    // sun through the window (right): a warm haze
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 300, 300, 1300, [[0, 'rgba(255,214,150,0.28)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { V: V2, st, Jm, Jk };
}
// the kitchen behind them, in the same lens: the checkered floor, the oak base cabinets and their kick plate
function azF1Room(ctx, V, t) {
    const C = azKC(0), zw = -62, x0 = -400, x1 = 400;
    ctx.fillStyle = C.cabD; ctx.fillRect(0, 0, W, H);
    // cabinets (a band of doors) on the wall plane, softened
    const c = pooled('f1room3', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const Q = (a, b, y0, y1, fill) => { const p = [[a, y0, zw], [b, y0, zw], [b, y1, zw], [a, y1, zw]].map(V.P); x.fillStyle = fill; x.beginPath(); azfPath(x, p); x.fill(); };
    Q(x0, x1, 10, 140, lg(x, 0, V.P([0, 140, zw])[1], 0, V.P([0, 10, zw])[1], [[0, C.cabD], [0.4, C.cab], [1, C.cabD]]));
    for (let k = -10; k < 10; k++) { const a = k * 46, b = a + 44; Q(a + 3, b - 3, 14, 86, col(C.cabL, 0.22)); Q(a + 6, b - 6, 18, 82, col(C.cab, 0.5)); const pl = V.P([a + 22, 80, zw]); x.fillStyle = '#c8a050'; x.beginPath(); x.roundRect(pl[0] - 22, pl[1] - 5, 44, 10, 5); x.fill(); }
    Q(x0, x1, 0, 10, '#3a2210');
    // the floor: 25 cm checks in perspective, the window's sun lying across it
    for (let i = -24; i < 24; i++) for (let j = -3; j < 12; j++) { const a = i * 25, z0 = zw + j * 25; const p = [[a, 0, z0], [a + 25, 0, z0], [a + 25, 0, z0 + 25], [a, 0, z0 + 25]].map(V.P); if (p[0][1] > H + 50 && p[2][1] > H + 50) continue;
        x.fillStyle = (i + j) % 2 ? C.floorA : C.floorB; x.beginPath(); azfPath(x, p); x.fill(); }
    const sp = V.P([60, 0, 20]); x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, sp[0], sp[1], 10, 900, [[0, 'rgba(255,214,150,0.55)'], [1, 'rgba(255,214,150,0)']]); x.fillRect(0, V.P([0, 0, zw])[1], W, H); x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(255,240,220,0.06)'; x.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(3px)'; ctx.drawImage(c, 0, 0); ctx.restore();
    // the floor in front of the cabinets stays sharp where they stand
    ctx.save(); ctx.beginPath(); ctx.rect(0, V.P([0, 0, -20])[1], W, H); ctx.clip(); ctx.drawImage(c, 0, 0); ctx.restore();
}
for (const nm of ['F1 the kitchen dance']) { const i = SHOTS.findIndex(z => z.name === nm); if (i >= 0) SHOTS.splice(i, 1); }
shot(AZ_F1, AZ_F1_END, (ctx, lt, t) => {
    const u = easeInOut(clamp((t - AZ3_F1_WHIP) / AZ3_F1_WD), 2.4);
    const paint = (key, fn) => { const c = pooled(key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); fn(x); x.restore(); return c; };
    if (u <= 0) { azF1Scene(ctx, t); return; }
    if (u >= 1) { azF1Faces(ctx, t, lt); return; }
    // the whip: the feet frame slides down and away, the faces frame follows it in from above; a 180-degree shutter's
    // worth of the move is averaged (eight taps), so the strip smears the way a fast tilt does
    const feet = paint('f1feet3', x => azF1Scene(x, t)), face = paint('f1face3', x => azF1Faces(x, t, lt));
    const du = (easeInOut(clamp((t + 1 / 120 - AZ3_F1_WHIP) / AZ3_F1_WD), 2.4) - easeInOut(clamp((t - 1 / 120 - AZ3_F1_WHIP) / AZ3_F1_WD), 2.4)) * H;
    const acc = pooled('f1acc3', W, H), a = acc.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.fillStyle = '#000'; a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'lighter';
    const N = 18; a.globalAlpha = 1 / N;
    for (let k = 0; k < N; k++) { const y = u * H + (k / (N - 1) - 0.5) * du; a.drawImage(feet, 0, y); a.drawImage(face, 0, y - H); }
    a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    ctx.drawImage(acc, 0, 0);
}, { post: { grade: AZ_GR.gold, vig: 0.84, bloom: 0.1, grain: 0.08 }, name: 'F1 the kitchen dance' });
