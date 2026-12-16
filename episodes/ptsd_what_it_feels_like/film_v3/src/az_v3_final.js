// ============================================================================
// ALZHEIMER'S V3 · the final dance (45.692 - 53.538): the song finds her body before it finds her mind.
//   FA 45.692  her face: the tune reaches her; she listens, her head tips toward it
//   FB 46.385  her hand on the throw: the fingers find the beat, then reach across and take her daughter's hand
//   FC 48.000  their feet (the kitchen's lens, now the living-room floor): Mom steps it alone - step, close, rise,
//              settle - her daughter's feet frozen in front of hers
//   FD 49.846  her daughter: she knows it. The tears, and the smile through them
//   FE 50.769  their feet: on beat 3 they RISE together
//   FF 51.231  match cut: the same rise, 1989, the red shoes riding on the cream ones
//   FG 51.692  wide, against the low sun: the whole step together, then her daughter draws her in and holds her
// ============================================================================
'use strict';
const AZ3_FA = 45.692, AZ3_FB = 46.385, AZ3_FC = 48.0, AZ3_FD = 49.846, AZ3_FE = 50.769, AZ3_FF = 51.231, AZ3_FG = 51.692, AZ3_FEND = 53.538;

// ---------------------------------------------------------------- the looks today
const AZ3_LK_OLD = { B: AZF_BODY.mom, skin: AZ_SKIN.mom, legs: 'bare', shoe: 'slip',
    skirt: { col: '#6e5662', dark: '#3a2a32', light: '#a8909c', lining: '#43323a', len: 29, rh: 19.5, folds: 9, creases: true, hemWave: 0.9 },
    top: { col: AZ_MOM.knit, dark: '#6a4a4e', light: '#e2c4c4' }, sleeve: AZ_MOM.knit, hair: { type: 'bun', col: '#d6d2cc' } };
const AZ3_LK_DTR = { B: AZF_BODY.dtr, skin: AZ_SKIN.dtr, legs: 'trousers', trouser: '#56505a', shoe: 'flat',
    top: { col: AZ_DTR.knit, dark: '#3e4c40', light: '#c2d4c0' }, sleeve: AZ_DTR.knit, hair: { type: 'long', col: AZ_DTR.hairCol } };

// ---------------------------------------------------------------- the choreography (world cm, X right, Mom facing right)
// Mom leads from the bar at 48.0. Her daughter stands frozen a bar and a half; she joins on the RISE at 50.769 and from
// 51.692 they step it together (she goes back as her mother comes forward: partners, not mirrors).
// no embrace in the wide: they finish the step together hand in hand, at arm's length, and never come face to face
// (an embrace there read as a kiss in silhouette); the embrace is kept for the last shot of the film. AZ3_EMB is the
// time the step-in / hold would start, so Infinity turns it off everywhere
const AZ3_DUO = { X: -18, D: 13, gap: 31, join: AZ3_FE - 0.06 }, AZ3_EMB = Infinity;
// the embrace: her daughter steps in past her (a little behind her, away from the lens) so their heads come cheek to
// cheek, each chin over the other's shoulder; in silhouette the two heads merge (her bun on one side, the long hair on
// the other) and the faces never meet in profile. ml/dl lean, mp/dp head pitch (added to the dance values), step and dz
// the step in (cm), lift the foot's lift as it travels
const AZ3_HUG = { ml: 0.12, mp: 0.2, dl: 0.1, dp: -0.02, step: 24, dz: -14, lift: 2, h0: -0.14, hd: 0.34 };   // h0/hd: the heads turn first (s)
const az3Hug = () => Object.assign({}, AZ3_HUG, window.EM);
function az3Duo(t) {
    const ph = Math.max(0, (t - AZ3_FC) / BM.beat), st = azStepPose(ph, { X: AZ3_DUO.X, Z: 0, D: AZ3_DUO.D, momB: 'mom' }), Pm = st.mom;
    // an old woman's rise: the heels come up less, the knees stay softer
    for (const sd of ['L', 'R']) Pm.feet[sd].th -= 0.38 * st.S.rise * 0.4;
    Pm.lean = 0.03 + 0.02 * Math.sin(Math.PI * st.p / 2); Pm.swing = [-2.4 * Math.sin(Math.PI * st.p / 2) * (ph > 0 ? 1 : 0), 0];
    azPelFit(Pm, AZF_BODY.mom, st.S.dip * 0.7, 0.99);
    // her daughter: frozen on the first-bar marks (a small uncertain weight shift), or stepping with her mother
    const j = clamp((t - AZ3_DUO.join) / 0.12), rest = azStepPose(0, { X: AZ3_DUO.X, Z: 0, D: AZ3_DUO.D, momB: 'mom' }).mom.feet, Bd = AZF_BODY.dtr;
    const feet = {};
    for (const [sd, ms] of [['L', 'R'], ['R', 'L']]) {
        const src = j > 0 ? Pm.feet[ms] : rest[ms], B = [src.B[0] + AZ3_DUO.gap, src.B[1] * j, src.B[2] + (sd === 'L' ? 0.4 : -0.4)];
        feet[sd] = { B, d: [-1, 0, 0], th: j > 0 ? (Pm.feet[ms].th + 0.38 * st.S.rise * 0.4) * j : 0 };
        // the embrace: she steps in to her (near foot, then far), a small slide each, the heel leading down
        const t0 = AZ3_EMB + (sd === 'L' ? 0 : 0.2), u = clamp((t - t0) / 0.3), bmp = Math.sin(Math.PI * u);
        if (u > 0) { const EM = az3Hug(); feet[sd].B[0] -= EM.step * easeInOut(u, 2); feet[sd].B[2] += EM.dz * easeInOut(u, 2); feet[sd].B[1] += EM.lift * bmp; feet[sd].B[1] += 1.8 * bmp; feet[sd].th += 0.12 * bmp; }
    }
    const shift = j > 0 ? 0 : 1.4 * Math.sin(TAU * (t - AZ3_FC) / (BM.beat * 3.2)) * clamp((t - 48.6) / 0.5);
    const ax = (feet.L.B[0] + feet.R.B[0]) / 2 + 0.52 * Bd.footL;
    const Pd = { root: [ax, 0, (feet.L.B[2] + feet.R.B[2]) / 2], h: -Math.PI / 2, pel: [-st.S.pf * 0 + shift * 0.2, 0, 0], roll: j > 0 ? -st.S.roll : 0.012 * shift, feet, lean: 0.01, chestYaw: 0 };
    azPelFit(Pd, Bd, j > 0 ? st.S.dip * 0.6 : 0.2, 0.994);
    return { st, Pm, Pd, j, ph };
}

// ---------------------------------------------------------------- the living-room floor, in a given lens
function az3LivFloor(ctx, V, t, key) {
    const zw = -70, x0 = -420, x1 = 420;
    const c = pooled(key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const Q = (pts, fill) => { const p = pts.map(V.P); x.fillStyle = fill; x.beginPath(); azfPath(x, p); x.fill(); };
    // the wall: warm cream paper with a faint stripe, lit from the window behind the camera's left
    const wTop = V.P([0, 160, zw])[1], wBot = V.P([0, 0, zw])[1];
    x.fillStyle = lg(x, 0, wTop, 0, wBot, [[0, '#c9a47a'], [1, '#a88058']]); x.fillRect(0, 0, W, wBot + 2);
    for (let k = -30; k < 30; k++) { const a = k * 14; Q([[a, 0, zw], [a + 3, 0, zw], [a + 3, 160, zw], [a, 160, zw]], 'rgba(255,236,200,0.08)'); }
    // the skirting board
    Q([[x0, 0, zw + 1], [x1, 0, zw + 1], [x1, 13, zw + 1], [x0, 13, zw + 1]], '#e8d8bc'); Q([[x0, 11.5, zw + 1.2], [x1, 11.5, zw + 1.2], [x1, 13, zw + 1.2], [x0, 13, zw + 1.2]], '#fff4e0');
    Q([[x0, 0, zw + 1.3], [x1, 0, zw + 1.3], [x1, 1.2, zw + 1.3], [x0, 1.2, zw + 1.3]], 'rgba(90,60,30,0.5)');
    // oak boards running toward us, honey and polished: each its own tone, the joints dark, the sun lying across them
    const bw = 13.5, r = rngFrom(4711);
    for (let i = -32; i < 32; i++) { const a = i * bw, tone = r(), len = 90 + r() * 120;
        for (let z0 = zw - Math.abs(i * 37 % 90); z0 < 228; z0 += len) { const z1 = Math.min(228, z0 + len), zz0 = Math.max(zw, z0);
            if (z1 <= zw) continue;
            Q([[a, 0, zz0], [a + bw, 0, zz0], [a + bw, 0, z1], [a, 0, z1]], ttHex(mix('#9a6a40', '#b8844f', tone)));
            Q([[a, 0, zz0], [a + 0.35, 0, zz0], [a + 0.35, 0, z1], [a, 0, z1]], 'rgba(60,34,16,0.5)');
            Q([[a, 0, z1 - 0.4], [a + bw, 0, z1 - 0.4], [a + bw, 0, z1], [a, 0, z1]], 'rgba(60,34,16,0.35)'); } }
    // the window's light on the boards (behind them) and its long reflection coming toward us
    const sp = V.P([0, 0, -40]);
    x.globalCompositeOperation = 'screen';
    x.fillStyle = rg(x, sp[0], sp[1], 10, 700, [[0, 'rgba(255,214,150,0.55)'], [0.5, 'rgba(255,200,130,0.2)'], [1, 'rgba(255,200,130,0)']]); x.fillRect(0, wBot, W, H);
    x.fillStyle = lg(x, sp[0] - 200, 0, sp[0] + 200, 0, [[0, 'rgba(255,220,170,0)'], [0.5, 'rgba(255,220,170,0.16)'], [1, 'rgba(255,220,170,0)']]); x.fillRect(0, wBot, W, H);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(40,20,8,0.1)'; x.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(4px)'; ctx.drawImage(c, 0, 0); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, V.P([0, 0, -22])[1], W, H); ctx.clip(); ctx.filter = 'blur(1px)'; ctx.drawImage(c, 0, 0); ctx.restore();
}

// ---------------------------------------------------------------- their feet, today (o.floorY: the floor line on screen)
const AZ3_FEET_F = 3300, AZ3_FEET_FLOOR = 1185;
function az3FeetNow(ctx, t, o = {}) {
    const D = az3Duo(t), { Pm, Pd } = D;
    const camX = AZ3_DUO.X + 12 + AZ3_DUO.gap * 0.5 + 0.35 * (Pm.pel[0] - 0) + (o.dx || 0);
    const mk = cy => azfPersp({ cam: [camX, 26, 250], el: 0.035, f: AZ3_FEET_F, cx: 540, cy, d0: 250 });
    const V = mk(0), V2 = mk((o.floorY ?? AZ3_FEET_FLOOR) - V.P([camX, 0, 0])[1]);
    az3LivFloor(ctx, V2, t, 'az3floor');
    const Lt = { lx: -0.25, ly: -0.95, wx: -0.3, wz: -0.95, rim: '#ffe0b0', rimK: 0.75 };
    const Jm = azfSolve(Pm, AZ3_LK_OLD), Jd = azfSolve(Pd, AZ3_LK_DTR);
    const clipF = (Math.min(Jd.legs.L.knee[0], Jd.legs.R.knee[0]) - 4) - Jm.pel[0];
    // long soft shadows toward us (the window is behind them), under the contact shadows
    ctx.save(); ctx.filter = 'blur(9px)'; ctx.fillStyle = 'rgba(50,24,10,0.22)';
    for (const [J, B] of [[Jm, AZF_BODY.mom], [Jd, AZF_BODY.dtr]]) for (const sd of ['L', 'R']) { const a = V2.P([J.legs[sd].ankle[0], 0, J.legs[sd].ankle[2]]), b = V2.P([J.legs[sd].ankle[0] + 3, 0, J.legs[sd].ankle[2] + 24]);
        ctx.beginPath(); ctx.moveTo(a[0] - 40, a[1]); ctx.lineTo(a[0] + 40, a[1]); ctx.lineTo(b[0] + 46, b[1]); ctx.lineTo(b[0] - 46, b[1]); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    azfDraw(ctx, V2, Pm, AZ3_LK_OLD, Jm, Lt, { clipF, lowerOnly: true, farOnly: true });
    azfDraw(ctx, V2, Pd, AZ3_LK_DTR, Jd, Lt, { lowerOnly: true, farOnly: true });
    azfDraw(ctx, V2, Pm, AZ3_LK_OLD, Jm, Lt, { clipF, lowerOnly: true, nearOnly: true, shadows: false });
    azfDraw(ctx, V2, Pd, AZ3_LK_DTR, Jd, Lt, { lowerOnly: true, nearOnly: true, shadows: false });
    // the low sun behind them: a warm haze over the top of the frame
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 0, 0, 900, [[0, 'rgba(255,206,140,0.32)'], [1, 'rgba(255,206,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { V: V2, D, Jm, Jd };
}

// ---------------------------------------------------------------- the shots
const AZ3_FD_POST = { grade: AZ_GR.gold, vig: 0.84, bloom: 0.12, grain: 0.07 };
shot(AZ3_FC, AZ3_FD, (ctx, lt, t) => { az3FeetNow(ctx, t); }, { post: AZ3_FD_POST, name: 'FC she steps it alone' });
shot(AZ3_FE, AZ3_FF, (ctx, lt, t) => { az3FeetNow(ctx, t); }, { post: AZ3_FD_POST, name: 'FE they rise together' });
// the match cut: the same rise in 1989, on the same lens and the same floor line (Mom's feet where Mom's feet were)
shot(AZ3_FF, AZ3_FG, (ctx, lt, t) => {
    azF1Scene(ctx, t, { ph0: -(AZ3_FC - AZ_F1) / BM.beat, f: AZ3_FEET_F, camY: 26, el: 0.035, floorY: AZ3_FEET_FLOOR, camDX: window.FFDX ?? 0 });
}, { post: { grade: AZ_GR.gold, vig: 0.84, bloom: 0.1, grain: 0.08 }, name: 'FF the same rise, 1989' });

// ---------------------------------------------------------------- the wide: the upper bodies in hold, then the embrace
// emb 0..1: the dance hold (joined hands between them, her hand on her daughter's shoulder) melts into the embrace (her
// daughter's arms round her back, her cheek on her daughter's shoulder)
function az3DuoUpper(D, t, emb) {
    const { Pm, Pd } = D, e = smooth(emb);
    // they lean in to each other as the hold closes
    const EM = az3Hug();
    // in the dance hold they stand tall, a little back from each other (the hands carry the hold, not the heads)
    Pm.lean = (Pm.lean || 0) + (EM.mb ?? -0.05) + EM.ml * e; Pd.lean = (EM.db ?? -0.03) + EM.dl * e;
    // the heads turn before the bodies close: her face goes down to her daughter's shoulder, her daughter's over her head
    const eh = easeInOut(clamp((t - AZ3_EMB - EM.h0) / EM.hd), 2);
    Pm.head = { yaw: 0, pitch: 0.22 + EM.mp * eh, roll: 0.06 * eh }; Pd.head = { yaw: 0, pitch: -0.26 + EM.dp * eh, roll: -0.06 * eh };
    Pm.hturn = Pd.hturn = eh;   // and turn their faces aside, cheek to shoulder
    Pm.face = { open: e < 0.6, smile: 1.3 }; Pd.face = { open: e < 0.7, smile: 1.4 };
    Pd.swingHair = 1.5 * Math.sin(TAU * (t - AZ3_FG) / (BM.beat * 4));
    let Jm = azfSolve(Pm, AZ3_LK_OLD), Jd = azfSolve(Pd, AZ3_LK_DTR);
    const mid = h3.lerp(Jm.arms.R.sh, Jd.arms.L.sh, 0.5), jh = h3.add(h3.add(mid, AZF_UP, -16 - 10 * e), [0, 0, 1], 15 - 6 * e);
    const A = (p, ...ops) => { let q = p; for (let i = 0; i < ops.length; i += 2) q = h3.add(q, ops[i], ops[i + 1]); return q; }, Z = [0, 0, 1];
    Pm.arms = {
        R: { hand: h3.lerp(jh, A(Jd.waist, Jd.f, -3, Z, 8, AZF_UP, 3), e), elbow: [0.2, -1, 0.5], open: 0.3, hdir: e > 0.5 ? [0, -0.35, -0.94] : null },
        L: { hand: h3.lerp(A(Jd.chest, Jd.f2, -2, AZF_UP, 9, Z, -6), A(Jd.waist, Jd.f, -3, Z, -7, AZF_UP, 6), e), elbow: [0, -1, -0.5], open: 0.6, hdir: [0, -0.6, -0.8] } };
    Pd.arms = {
        L: { hand: h3.lerp(A(jh, [1, 0, 0], 3), A(Jm.chest, Jm.f2, -4, AZF_UP, 7, Z, 7), e), elbow: [-0.2, -1, 0.6], open: 0.3, hdir: e > 0.5 ? [0, -0.6, -0.8] : null },
        R: { hand: h3.lerp(A(Jm.chest, Jm.f2, -3, AZF_UP, 2, Z, -7), A(Jm.chest, Jm.f2, -3, AZF_UP, 4, Z, -8), e), elbow: [0, -1, -0.6], open: 0.7, hdir: [0, -0.5, -0.86] } };
    Jm = azfSolve(Pm, AZ3_LK_OLD); Jd = azfSolve(Pd, AZ3_LK_DTR);
    return { Jm, Jd };
}

// ---------------------------------------------------------------- the wide: two profiles against the low sun
// The rig gives the legs, the feet and the skirt; the upper bodies are drawn here as illustrated profiles over its
// joints (the face line, her bun, her daughter's long hair, the shoulders, the arms in hold). The whole pair is one
// silhouette layer: darkened, a hint of their colours left in it, and a rim of window light round every edge.
const AZ3_PROF = {   // [forward, up] in head cm (centre of the skull), the face line from the crown round to the throat
    mom: [[-1, 11.4], [5.8, 8.6], [8.6, 4.6], [9.2, 2.2], [8.7, 0.7], [11.7, -3.4], [10.1, -4.6], [9.0, -4.7], [9.5, -5.6], [8.9, -6.2], [9.3, -6.9], [8.5, -7.9], [8.9, -9.3], [7.2, -10.9], [3.4, -11.6], [2.4, -14]],
    dtr: [[-1, 11.8], [6.2, 8.8], [8.8, 4.8], [9.4, 2.4], [8.9, 0.8], [11.6, -3.1], [10.2, -4.3], [9.2, -4.4], [9.9, -5.4], [9.2, -6.1], [9.8, -6.9], [8.9, -7.9], [9.6, -9.4], [7.8, -11.0], [3.6, -11.4], [2.6, -14]] };
function az3Profile(ctx, V, J, who, P, o = {}) {
    const Hd = J.head, hs = Hd.s, hp = (a, u, b = 0) => V.P(h3.add(h3.add(h3.add(Hd.c, Hd.f, a * hs), Hd.u, u * hs), Hd.l, b * hs));
    const f = J.f, f2 = J.f2, up = AZF_UP, W3 = (p, ff, k, u = 0) => V.P(h3.add(h3.add(p, ff, k), up, u));
    const top = who === 'mom' ? AZ3_LK_OLD.top.col : AZ3_LK_DTR.top.col, skin = who === 'mom' ? AZ_SKIN.mom.base : AZ_SKIN.dtr.base;
    const hair = who === 'mom' ? '#d6d2cc' : AZ_DTR.hairCol;
    // the torso in profile: front line (belly, bust, upper chest, neckline) and back line (shoulder blade, waist, seat)
    const T = who === 'mom'
        ? [W3(J.pel, f, 11.6, -3), W3(J.waist, f, 11.0), W3(J.chest, f2, 12.2, -4), W3(J.chest, f2, 8.6, 8), W3(J.neck, f2, 5, -3), W3(J.neck, f2, -5.2, -2), W3(J.chest, f2, -10.6, 7), W3(J.chest, f2, -9.8, -6), W3(J.waist, f, -11.6, -1), W3(J.pel, f, -13.4, -1), W3(J.pel, f, -13.4, -9)]
        : [W3(J.pel, f, 9.2, -3), W3(J.waist, f, 8.0), W3(J.chest, f2, 11.6, -4), W3(J.chest, f2, 7.6, 8), W3(J.neck, f2, 4.6, -3), W3(J.neck, f2, -4.6, -2), W3(J.chest, f2, -8.8, 7), W3(J.chest, f2, -8.2, -6), W3(J.waist, f, -7.8), W3(J.pel, f, -10.2, -2), W3(J.pel, f, -10.2, -9)];
    const arm = (sd, colr) => { const A = J.arms[sd], s0 = V.P(A.sh), e0 = V.P(A.el), w0 = V.P(A.wr), k = s0[3];
        ctx.strokeStyle = colr; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineWidth = 9.4 * k; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(lerp(s0[0], e0[0], 0.5), lerp(s0[1], e0[1], 0.5)); ctx.stroke();
        ctx.lineWidth = 7.6 * k; ctx.beginPath(); ctx.moveTo(lerp(s0[0], e0[0], 0.5), lerp(s0[1], e0[1], 0.5)); ctx.lineTo(e0[0], e0[1]); ctx.stroke();
        ctx.lineWidth = 6.2 * k; ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(w0[0], w0[1]); ctx.stroke();
        // the hand: a slim palm and fingers along the forearm (or along a.hdir), the thumb a little off it
        const d = A.a.hdir ? h3.nm(A.a.hdir) : h3.nm(h3.sub(A.wr, A.el)), kn = V.P(h3.add(A.wr, d, 8)), tp = V.P(h3.add(h3.add(A.wr, d, 14.5), up, -1.5 * (1 - (A.a.open || 0))));
        ctx.strokeStyle = skin; ctx.lineWidth = 4.6 * k; ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.lineTo(kn[0], kn[1]); ctx.stroke();
        ctx.lineWidth = 3.4 * k; ctx.beginPath(); ctx.moveTo(kn[0], kn[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
        ctx.strokeStyle = colr; ctx.lineWidth = 6.6 * k; ctx.beginPath(); ctx.moveTo(lerp(e0[0], w0[0], 0.8), lerp(e0[1], w0[1], 0.8)); ctx.lineTo(w0[0], w0[1]); ctx.stroke(); };
    if (o.arms !== 'front') for (const sd of o.backArms || []) arm(sd, top);
    if (o.arms === 'back') return;
    // the long hair falls behind her (under the shoulders' line); the neck; the torso; the head
    if (who === 'dtr') { const sw = P.swingHair || 0, hb = [hp(-1, 12.6), hp(-8.4, 9.4), hp(-11.2, 2), hp(-11.4 + sw * 0.3, -10), hp(-12.2 + sw, -22), hp(-10.6 + sw * 1.2, -32), hp(-5.4 + sw, -33), hp(-4.8, -20), hp(-3.6, -12), hp(2, -6), hp(7.6, 6)];
        ctx.fillStyle = hair; smoothPath(ctx, hb.map(p => [p[0], p[1]]), true, 0.5); ctx.fill(); }
    const nk0 = V.P(h3.add(J.neck, up, -3)), nk1 = hp(-1.2, -8), k0 = nk0[3];
    ctx.strokeStyle = skin; ctx.lineCap = 'round'; ctx.lineWidth = (who === 'mom' ? 9.6 : 9.0) * k0; ctx.beginPath(); ctx.moveTo(nk0[0], nk0[1]); ctx.lineTo(nk1[0], nk1[1]); ctx.stroke();
    ctx.fillStyle = top; smoothPath(ctx, T.map(p => [p[0], p[1]]), true, 0.45); ctx.fill();
    // a head turned away from the lens (cheek to her shoulder) has no profile against the light: the face line rounds
    // into the oval of the skull and jaw seen from the front or the back (P.hturn 0..1)
    const tn = P.hturn || 0, ov = u => u >= -5 ? 7.4 * Math.sqrt(Math.max(0.04, 1 - ((u - 0.5) / 12.6) ** 2)) : Math.max(2.6, 6.66 * Math.sqrt(Math.max(0, 1 - ((u + 5) / 8.2) ** 2)));
    const hq = (a, u) => hp(tn > 0 && Math.abs(a) >= 2 ? lerp(a, Math.sign(a) * ov(u), tn) : a, u);
    const prof = AZ3_PROF[who].map(([a, u]) => hq(a, u)), back = (who === 'mom'
        ? [[-2.8, -11.8], [-6.8, -9.4], [-9.6, -3.6], [-10.2, 2.6], [-8.2, 8.4]]
        : [[-2.8, -11.8], [-6.6, -9.2], [-9.4, -3.4], [-10, 2.6], [-8, 8.4]]).map(([a, u]) => hq(a, u));
    ctx.fillStyle = skin; smoothPath(ctx, prof.concat(back).map(p => [p[0], p[1]]), true, 0.35); ctx.fill();
    // hair over the skull (a soft cap from the hairline at the brow round the back), her bun / her daughter's crown
    const cap = (who === 'mom' ? [[5.6, 8.8], [7.8, 5.6], [3.6, 6.2], [-1.2, 3.2], [-4, -3], [-6.6, -8.6], [-10.4, -4], [-11, 3], [-8.4, 9.6], [-1, 12.2]]
        : [[6.2, 9.2], [8.2, 5.4], [3.8, 6.6], [-1.4, 3.6], [-4.2, -4], [-7, -9.6], [-11.2, -4], [-11.6, 3], [-8.8, 10], [-1, 12.8]]).map(([a, u]) => hq(a, u));
    ctx.fillStyle = hair; smoothPath(ctx, cap.map(p => [p[0], p[1]]), true, 0.45); ctx.fill();
    if (who === 'mom') { const b = hp(lerp(-10.6, -6.4, tn), 7.4), r = 4.4 * hs * b[3]; ctx.beginPath(); ctx.arc(b[0], b[1], r, 0, TAU); ctx.fill(); }
    for (const sd of o.frontArms || []) arm(sd, top);
}
// the room against the light: a tall French window (floor to ceiling) full of low sun, sheer curtains, the boards
function az3WideRoom(ctx, V, t) {
    const zw = -170, Q = (c, pts, fill) => { const p = pts.map(V.P); c.fillStyle = fill; c.beginPath(); azfPath(c, p); c.fill(); };
    const c = pooled('az3wroom', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    x.fillStyle = '#2e1c12'; x.fillRect(0, 0, W, H);
    // the wall, warm and dim, lit around the window
    const wc = V.P([20, 120, zw]); x.fillStyle = rg(x, wc[0], wc[1], 40, 1100, [[0, '#7a4e2c'], [0.5, '#4a2e1a'], [1, '#26160c']]); x.fillRect(0, 0, W, H);
    // the window: 150 cm wide, 8 cm above the floor to 250 cm; the sun low in it, a garden's shapes in the glare
    const wx0 = -55, wx1 = 95, wy0 = 8, wy1 = 250, a = V.P([wx0, wy1, zw]), b = V.P([wx1, wy0, zw]);
    x.save(); x.beginPath(); x.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); x.clip();
    x.fillStyle = lg(x, 0, a[1], 0, b[1], [[0, '#ffe2a8'], [0.55, '#ffc874'], [1, '#f6a656']]); x.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    x.filter = 'blur(10px)'; x.fillStyle = 'rgba(190,120,60,0.35)';   // far trees and a hedge, lost in the light
    x.beginPath(); x.moveTo(a[0], b[1] - 300); for (let i = 0; i <= 12; i++) { const px = lerp(a[0], b[0], i / 12); x.lineTo(px, b[1] - 300 - 120 * (0.5 + 0.5 * Math.sin(i * 1.7 + 1))); } x.lineTo(b[0], b[1]); x.lineTo(a[0], b[1]); x.closePath(); x.fill();
    x.filter = 'none';
    const sun = V.P([60, 70, zw]); x.fillStyle = rg(x, sun[0], sun[1], 0, 420, [[0, 'rgba(255,252,236,1)'], [0.12, 'rgba(255,240,200,0.95)'], [0.4, 'rgba(255,210,140,0.4)'], [1, 'rgba(255,200,120,0)']]); x.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    x.restore();
    // its frame and glazing bars (dark against the glare, haloed)
    const bar = (x0, y0, x1, y1, w) => Q(x, [[x0 - w, y0, zw], [x0 + w, y0, zw], [x1 + w, y1, zw], [x1 - w, y1, zw]], '#2a180c');
    const bar2 = (x0, y0, x1, y1, w) => Q(x, [[x0, y0 - w, zw], [x1, y1 - w, zw], [x1, y1 + w, zw], [x0, y0 + w, zw]], '#2a180c');
    bar(wx0, wy0, wx0, wy1, 4); bar(wx1, wy0, wx1, wy1, 4); bar((wx0 + wx1) / 2, wy0, (wx0 + wx1) / 2, wy1, 3.2);
    for (const xx of [wx0 + 37.5, wx1 - 37.5]) bar(xx, wy0, xx, wy1, 1.3);
    for (const yy of [wy0 + 2, 70, 130, 190, wy1 - 2]) bar2(wx0, yy, wx1, yy, yy < 10 || yy > 240 ? 4 : 1.4);
    // the sheer curtains at each side: soft vertical folds, the sun through them, a slow breath of air
    for (const [x0, x1, s] of [[wx0 - 34, wx0 + 18, 1], [wx1 - 18, wx1 + 34, -1]]) for (let k = 0; k < 9; k++) {
        const u = k / 8, xx = lerp(x0, x1, u) + 2 * Math.sin(t * 1.3 + k * 1.7) * s, w = 5 + 3 * Math.sin(k * 2.3);
        Q(x, [[xx - w, 4, zw + 6], [xx + w, 4, zw + 6], [xx + w + 1.5 * Math.sin(t + k), 258, zw + 6], [xx - w + 1.5 * Math.sin(t + k), 258, zw + 6]], `rgba(255,${226 - 20 * (k % 2)},${180 - 20 * (k % 2)},${0.22 + 0.1 * (k % 3)})`); }
    // the floor: dark boards toward us, the window lying along them in a long polished reflection
    const fy = V.P([0, 0, zw])[1];
    x.fillStyle = lg(x, 0, fy, 0, H, [[0, '#4a2c16'], [1, '#22130a']]); x.fillRect(0, fy, W, H - fy);
    for (let i = -20; i < 20; i++) { const xx = i * 14; Q(x, [[xx, 0, zw], [xx + 0.5, 0, zw], [xx + 0.5, 0, 500], [xx, 0, 500]].map(p => [p[0], p[1], Math.min(p[2], 480)]), 'rgba(20,10,4,0.45)'); }
    const ra = V.P([wx0, 0, zw]), rb = V.P([wx1, 0, zw]);
    x.save(); x.globalCompositeOperation = 'screen'; x.filter = 'blur(14px)';
    x.fillStyle = lg(x, 0, fy, 0, H, [[0, 'rgba(255,200,130,0.75)'], [0.35, 'rgba(255,180,110,0.3)'], [1, 'rgba(255,170,100,0.05)']]);
    x.beginPath(); x.moveTo(ra[0], fy); x.lineTo(rb[0], fy); x.lineTo(rb[0] + 380, H); x.lineTo(ra[0] - 260, H); x.closePath(); x.fill();
    x.restore();
    ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.drawImage(c, 0, 0); ctx.restore();
}
// the pair as one backlit silhouette; returns the layer (for the reflection)
function az3WidePair(V, D, J, t) {
    const c = pooled('az3sil', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const Lt = { lx: 0, ly: -1, wx: 0, wz: -1 };
    const { Jm, Jd } = J;
    az3Profile(x, V, Jd, 'dtr', D.Pd, { arms: 'back', backArms: ['R'] });
    azfDraw(x, V, D.Pd, AZ3_LK_DTR, Jd, Lt, { lowerOnly: true, shadows: false });
    azfDraw(x, V, D.Pm, AZ3_LK_OLD, Jm, Lt, { lowerOnly: true, shadows: false, clipF: (Math.min(Jd.legs.L.knee[0], Jd.legs.R.knee[0]) - 3) - Jm.pel[0] });
    az3Profile(x, V, Jm, 'mom', D.Pm, { backArms: ['L'], frontArms: ['R'] });
    az3Profile(x, V, Jd, 'dtr', D.Pd, { frontArms: ['L'] });
    // darken: the window is behind them; a little of their colour stays (the knit, the hair) in the shadow side
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(24,13,7,0.9)'; x.fillRect(0, 0, W, H);
    x.fillStyle = lg(x, 0, 300, 0, 1300, [[0, 'rgba(60,34,18,0)'], [1, 'rgba(10,5,2,0.35)']]); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    // the rim: the silhouette less itself shifted away from the light (down, and a little to each side)
    const r = pooled('az3rim', W, H), y = r.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, W, H);
    y.drawImage(c, 0, 0); y.globalCompositeOperation = 'destination-out';
    y.drawImage(c, 0, 5); y.drawImage(c, 3.5, 3); y.drawImage(c, -3.5, 3);
    y.globalCompositeOperation = 'source-in'; y.fillStyle = '#ffd89c'; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'source-over';
    return { c, r };
}
function az3DrawPair(ctx, L) {
    ctx.drawImage(L.c, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(1.2px)'; ctx.drawImage(L.r, 0, 0); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.7; ctx.drawImage(L.r, 0, 0); ctx.restore();
}
function az3Wide(ctx, t, lt) {
    const D = az3Duo(t), emb = easeInOut(clamp((t - AZ3_EMB) / 0.62), 1.8);
    // the step in: through the rise her daughter closes the distance (her feet slide in under her)
    const J = az3DuoUpper(D, t, emb);
    // a locked-off wide: no push in (it pressed their faces together); the frame is set on where they stand
    const D0 = az3Duo(AZ3_FG), cx = (D0.Pm.root[0] + D0.Pd.root[0]) / 2 + (window.FGCX ?? 0);
    const mk = cy => azfPersp({ cam: [cx - 3, 104, 600], el: 0.0, f: 3300, cx: 540, cy, d0: 600 });
    const V0 = mk(0), V = mk(1265 - V0.P([cx, 0, 0])[1]);
    az3WideRoom(ctx, V, t);
    // light shafts from the window down into the room, dust turning in them
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)';
    const w0 = V.P([-40, 230, -170]), w1 = V.P([90, 230, -170]);
    for (const [k, a] of [[0, 0.12], [0.35, 0.09], [0.7, 0.11]]) { const xa = lerp(w0[0], w1[0], k); ctx.fillStyle = `rgba(255,214,150,${a})`; ctx.beginPath(); ctx.moveTo(xa, w0[1]); ctx.lineTo(xa + 120, w0[1]); ctx.lineTo(xa + 520, H); ctx.lineTo(xa + 260, H); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // their reflection in the polished boards (flipped at their feet, soft and faint), then the long shadows toward us
    const fl = V.P([cx, 0, 0])[1];
    const L = az3WidePair(V, D, J, t);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.filter = 'blur(5px)'; ctx.translate(0, fl * 2); ctx.scale(1, -1); ctx.drawImage(L.c, 0, 0); ctx.restore();
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(16,8,3,0.4)';
    for (const [Jx] of [[J.Jm], [J.Jd]]) for (const sd of ['L', 'R']) { const an = Jx.legs[sd].ankle, a = V.P([an[0], 0, an[2]]), b = V.P([an[0] + 20, 0, an[2] + 160]);
        ctx.beginPath(); ctx.moveTo(a[0] - 10, a[1]); ctx.lineTo(a[0] + 10, a[1]); ctx.lineTo(b[0] + 26, b[1]); ctx.lineTo(b[0] - 26, b[1]); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, V.P([60, 70, -170])[0], V.P([60, 70, -170])[1], 30, 900, [[0, 'rgba(255,210,140,0.3)'], [1, 'rgba(255,210,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    az3DrawPair(ctx, L);
    ttMotes(ctx, t, 250, 150, 800, 1250, 70, '#ffe4b8', 0.45, 9101);
}
shot(AZ3_FG, AZ3_FEND, (ctx, lt, t) => { az3Wide(ctx, t, lt); }, { post: { grade: 'rgba(255,150,80,0.16)', vig: 0.86, bloom: 0.22, grain: 0.07 }, name: 'FG the whole step, and she holds her' });

// ---------------------------------------------------------------- FA · the tune reaches her: she listens
const AZ3_FA_EX = [[0, { smile: 0.08, cheek: 0.06, browUp: 0.24, browIn: 0.16, open: 0.96, lookX: 0.0, lookY: 0.52, yaw: 0.03, pitch: 0.1, roll: 0, shut: 1 }],
    [0.16, { browUp: 0.52, browIn: 0.04, open: 1.1, wide: 0.14, lookY: 0.4, smile: 0.12 }, { shape: 'settle' }],
    [0.46, { browUp: 0.44, wide: 0.02, open: 0.9, shut: 0.82, lookX: 0.22, lookY: 0.22, smile: 0.32, cheek: 0.26, roll: 0.09, yaw: 0.1, tear: 0.2 }, { shape: 'settle' }],
    [0.69, { smile: 0.42, cheek: 0.34, shut: 0.74, open: 0.86, roll: 0.12, yaw: 0.12, tear: 0.26 }]];
shot(AZ3_FA, AZ3_FB, (ctx, lt, t) => {
    const cam = { z: 1.02 + 0.05 * easeInOut(clamp(lt / 0.7), 2), x: 0, y: 0, r: 0 };
    azLivingWarm(ctx, cam, t, 'f10bbg', 1.3, 200);
    const ex = azEx(AZ3_FA_EX, lt, []);
    ex.pitch = (ex.pitch || 0) - 0.035 * pls([46.154], t, 0.12);     // a small nod, on the beat, without knowing it
    ex.jaw = (ex.jaw || 0) + 0.02 * smooth(clamp((lt - 0.45) / 0.2)) * (0.6 + 0.4 * Math.sin(t * 9));   // a hum
    const br = 0.3 + 0.5 * smooth(clamp((lt - 0.1) / 0.25)) - 0.2 * smooth(clamp((lt - 0.45) / 0.3));
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: Object.assign({}, AZ_LT.gold, { x: 0.2 }), t: lt + 59, cx: 500, cy: 820, s: 1.9, twist: 0.12 + 0.04 * smooth(clamp((lt - 0.3) / 0.35)), lean: 0.03, armL: null, armR: null, breath: br, shrugL: 0.06 * br, shrugR: 0.06 * br });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 520, 1500, 40, 900, [[0, `rgba(255,200,120,${0.32 + 0.12 * azNote(t)})`], [1, 'rgba(255,200,120,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 24, 101, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: -24, drift: 30, size: 3, a: 0.4 });
}, { post: AZ_F10_POST, name: 'FA the tune reaches her' });

// ---------------------------------------------------------------- FB · her fingers find the beat; she takes her daughter's hand
// Her hand on the throw over her knee; her daughter's hand resting beside it. The fingers lift and fall on the beats
// (the index, then the middle on the off-beat: the dance's count); on 47.538 her hand goes over and closes on her
// daughter's, and on the bar they both lift: she is getting up to dance.
const AZ3_TAPS = [[46.615, 0], [46.846, 1], [47.077, 0], [47.192, 1], [47.308, 2]];
function az3TapLift(t, i) { let v = 0; for (const [b, f] of AZ3_TAPS) if (f === i) { const u = (t - (b - 0.15)) / 0.26; if (u > 0 && u < 1) v = Math.max(v, Math.sin(Math.PI * u) * (u < 0.55 ? 1 : 1)); } return v; }
shot(AZ3_FB, AZ3_FC, (ctx, lt, t) => {
    const push = easeInOut(clamp(lt / 1.615), 1.5), lift = easeInOut(clamp((t - 47.76) / 0.3), 2);
    ctx.save(); ctx.translate(540, 960); ctx.scale(1 + 0.05 * push, 1 + 0.05 * push); ctx.translate(-540, -960 + 60 * lift);
    soft(ctx, 'f11bg', 7, x => azThrowBg(x, t));
    const reach = easeInOut(clamp((t - 47.2) / 0.36), 2.2), hold = smooth(clamp((t - 47.5) / 0.22));
    // her daughter's left hand (the right hand drawn mirrored), resting, arm off the right edge; it turns up to meet hers
    const dx = 760 + 40 * lift, dy = 870 - 160 * lift, drot = 0.95 - 0.1 * hold;
    const dh = { x: 0, y: 0, s: 2.1, rot: drot, grips: [0.12 + 0.18 * hold, 0.14 + 0.2 * hold, 0.18 + 0.2 * hold, 0.22 + 0.2 * hold], spread: -0.3, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, armLen: 430, lx: -0.5, t };
    ctx.save(); ctx.translate(dx, dy); ctx.scale(-1, 1); ctx.save(); ctx.filter = 'blur(9px)'; azHandBack(ctx, Object.assign({}, dh, { x: -16, y: 22, sil: 'rgba(60,34,20,0.32)' })); ctx.restore(); azHandBack(ctx, dh); ctx.restore();
    // her hand: rest, the taps, the reach (it lifts a little off the throw on the way: the shadow lets go), the hold
    const tap = [0, 1, 2, 3].map(i => az3TapLift(t, i)), arc = Math.sin(Math.PI * reach);
    const rx = lerp(420, 690, reach), ry = lerp(1180, 900, reach) - 40 * arc, rs = 2.2 + 0.12 * arc, rr = lerp(0.42, 0.62, reach);
    const mh = { x: rx + 40 * lift, y: ry - 160 * lift, s: rs, rot: rr, grips: tap.map((v, i) => [0.2, 0.22, 0.26, 0.3][i] + 0.5 * v * (1 - reach) + hold * [0.22, 0.26, 0.3, 0.32][i]), spread: lerp(-0.3, -0.4, reach), skin: AZ_SKIN.mom, ring: true, cuff: AZ_MOM.knit, armLen: 430, lx: 0.6, tang: 0.2 + 0.2 * hold, tcurl: 0.5 + 0.4 * hold, warm: 0.5, t };
    const sh = 14 + 30 * arc + 8 * Math.max(...tap);
    ctx.save(); ctx.filter = `blur(${(8 + 10 * arc).toFixed(1)}px)`; azHandBack(ctx, Object.assign({}, mh, { x: mh.x + sh * 0.7, y: mh.y + sh, sil: `rgba(60,34,20,${0.34 - 0.12 * arc})` })); ctx.restore();
    azHandBack(ctx, mh);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 200, 300, 1400, [[0, 'rgba(255,214,160,0.2)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 20, 111, ['#fff4dc', '#ffe8c0'], [0, 0, W, H], { fall: 22, drift: 34, size: 4, a: 0.4 });
}, { post: AZ_F11_POST, name: 'FB her fingers find the beat' });

// ---------------------------------------------------------------- FD · her daughter knows it
// She looks down at their feet, frozen (the breath held); the brows lift - she knows the step; her eyes come up to her
// mother's and fill; the smile breaks through, and one tear goes.
const AZ3_FD_EX = [[0, { smile: 0.02, cheek: 0.02, browUp: 0.5, browIn: 0.46, open: 1.0, lookX: -0.2, lookY: 0.75, yaw: -0.18, pitch: 0.2, roll: -0.02, tear: 0.4 }],
    [0.2, { browUp: 0.74, browIn: 0.2, wide: 0.18, open: 1.12, lookY: 0.7, pitch: 0.18 }, { shape: 'settle' }],
    [0.46, { browUp: 0.62, browIn: 0.3, wide: 0.06, open: 1.02, lookX: -0.48, lookY: 0.05, pitch: 0.0, yaw: -0.22, tear: 0.6, smile: 0.2, cheek: 0.16, press: 0.06 }, { shape: 'settle' }],
    [0.92, { smile: 0.62, cheek: 0.58, squint: 0.26, browUp: 0.5, browIn: 0.38, open: 0.92, lookX: -0.5, lookY: 0.02, roll: -0.06, tear: 0.72, stream: 0.7 }, { shape: 'settle' }]];
shot(AZ3_FD, AZ3_FE, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.06 * easeInOut(clamp(lt / 0.92), 2), x: 0, y: 0, r: 0 };
    azLivingWarm(ctx, cam, t, 'f3dbg', 1.3, -160);
    const held = smooth(clamp(lt / 0.12)) * (1 - smooth(clamp((lt - 0.5) / 0.2))), out = smooth(clamp((lt - 0.55) / 0.3));
    const ex = azEx(AZ3_FD_EX, lt, []); ex.breath = (ex.breath || 0) + 0.4 * held - 0.3 * out; ex.jaw = (ex.jaw || 0) + 0.012 * Math.sin(lt * 37) * out;
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: Object.assign({}, AZ_LT.goldL, { k: 0.95 }), t: lt + 71, cx: 600, cy: 800, s: 1.9, twist: -0.3, lean: -0.04, armL: null, armR: null, breath: 0.4 + 0.4 * held - 0.3 * out, shrugL: 0.12 * held, shrugR: 0.1 * held });
    glow(ctx, 0, 700, 700, '#ffd8a8', 0.18);
    azPetals(ctx, t, 20, 113, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: 18, drift: 30, size: 3, a: 0.35 });
}, { post: AZ_F10_POST, name: 'FD she knows it' });

// the V2 climax shots these replace
for (const nm of ['F10b the song reaches her', 'F10c they dance', 'F10d 1968', 'F10e 1989', 'F10f silhouettes', 'F10g her head on her shoulder']) { const i = SHOTS.findIndex(z => z.name === nm); if (i >= 0) SHOTS.splice(i, 1); }
