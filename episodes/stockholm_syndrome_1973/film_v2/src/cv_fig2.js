// ================================================================ V2 full figures
// cvFig2: a whole person, built from the V2 parts: the V2 torso and face (hvFace with its bust, cut at a hem), V2 arms
// and hands (cvArm2, through the torso), and legs drawn here: trousers with real thigh, knee and calf shapes and a
// break at the shoe, a seat that joins the two legs under the jacket, shoes with a sole, a heel and a toe box.
// The pelvis carries the weight: in a contrapposto stance the weight leg stands straight under the body, the hip on
// that side rides up, the free knee bends forward and in and its foot turns out; the shoulders counter the hips.
// The figure stands so that its lowest foot touches the floor at (x, y); s is the face scale (a head is ~435 units).
//   o.bodyYaw (+ turns the chest toward screen right), o.ex (face), o.weight (-1 the left leg / +1 the right / 0 both),
//   o.legs {L, R}: {th swing in the facing plane (+ forward), kn knee bend, ab out to the side, fa foot pitch (+ heel
//   up), fd foot direction on screen (-1 left .. +1 right, 0 toward the lens)}, o.arms as hvFace's, o.hem, o.trousers,
//   o.shoe, o.out (gets the screen points: hips, knees, ankles, toes, sockets).
CV2_BODY.manFull = Object.assign({}, CV2_BODY.man, { waist: [78, 800], hip: [70, 1130] });
CV2_BODY.adultFull = Object.assign({}, CV2_BODY.adult, { waist: [84, 760], hip: [26, 1090] });
const CV2_FULL = {
    man: { kind: 'manFull', hipJ: 70, hx: 0.46, L1: 770, L2: 720, ank: 132, foot: 500, rad: [150, 168, 146, 116, 108, 98], arm: [600, 520] },
    adult: { kind: 'adultFull', hipJ: 70, hx: 0.46, L1: 730, L2: 690, ank: 124, foot: 450, rad: [140, 158, 130, 100, 92, 82], arm: [560, 490] },
};
function cvFig2Solve(P, o) {
    const G = CV2_FULL[P.female ? 'adult' : 'man'], B = CV2_BODY[G.kind], by = clamp(o.bodyYaw ?? 0, -0.6, 0.6), c = Math.cos(by * 0.9), sxv = Math.sin(by * 1.15);
    const nb = B.nb + (P.bustDrop || 0), wgt = o.weight ?? 0, hjy = nb + B.hip[1] + G.hipJ, hcx = wgt * 44 + (o.hipX || 0), hh = (B.shX - B.hip[0]) * G.hx;
    const legs = {};
    // V2 (Stockholm walk): o.hipYaw (the pelvis's own yaw, default the body's), o.twist (pelvis rotation: the hip on
    // one side forward, units of the half hip width), o.floorTilt (perspective: a foot forward of the hip, toward the
    // lens, lands lower on screen; Ycam/Z of the camera), l.hf (a leg's hip joint forward, units)
    const cH = Math.cos((o.hipYaw ?? by) * 0.9), ft = (o.floorTilt || 0) * Math.cos(by * 1.15), tw = o.twist || 0;
    for (const sd of [-1, 1]) { const l = Object.assign({ th: 0, kn: 0, ab: 0.04, fa: 0, fd: sd * 0.25 }, (o.legs || {})[sd < 0 ? 'L' : 'R'] || {});
        const hf = (l.hf || 0) + sd * tw * hh;
        const Hy = hjy - sd * wgt * 38 + hf * ft, Hx = hcx + sd * hh * cH + hf * sxv;
        const a1 = l.th, a2 = l.th - l.kn, ab = l.ab * sd;
        const K = [Hx + G.L1 * (Math.sin(ab) + Math.sin(a1) * sxv), Hy + G.L1 * (Math.cos(a1) * Math.cos(ab) + Math.sin(a1) * ft)];
        const A = [K[0] + G.L2 * (Math.sin(ab * 0.6) + Math.sin(a2) * sxv), K[1] + G.L2 * (Math.cos(a2) * Math.cos(ab * 0.6) + Math.sin(a2) * ft)];
        // the foot: heel and toe in the foot's own plane, pitched by fa, seen with its direction on screen
        const fdS = Math.sign(l.fd || sd) || 1, fk = 0.28 + 0.72 * Math.abs(l.fd), ca = Math.cos(l.fa), sa = Math.sin(l.fa);
        const fp = (f, v) => [A[0] + (f * ca - v * sa) * G.foot * fk * fdS * (f >= 0 || true ? 1 : 1), A[1] + (f * G.foot * sa * 0.5 + v * G.ank * ca)];
        const toe = fp(0.78, 1), heel = fp(-0.22, 1);
        legs[sd] = { H: [Hx, Hy], K, A, toe, heel, l, fdS, fk, a1, a2, low: Math.max(toe[1], heel[1]) };
    }
    return { G, B, by, c, sxv, nb, hjy, hcx, hh, legs, low: Math.max(legs[-1].low, legs[1].low) };
}
function cvFig2(ctx, x, y, s, P, o, Lt, t) {
    const S = cvFig2Solve(P, o), G = S.G, B = S.B, lx = Lt.x ?? 0.5;
    const fx = x, fy = y - S.low * s, M = p => [fx + p[0] * s, fy + p[1] * s];
    const e = Object.assign({}, o.ex || {}, { bodyYaw: S.by + (o.chestYaw || 0) });   // V2: o.chestYaw, the shoulders' counter-rotation in a walk
    const trou = o.trousers || P.legs || '#2a2e36', shoe = o.shoe || P.shoeCol || '#1e1a18', ink = col(_dk(trou, 0.75), 0.6);
    // ---- the floor shadow (under both feet, longer under the weight foot)
    { const a = M(S.legs[-1].A), b = M(S.legs[1].A), cx = (a[0] + b[0]) / 2, w = Math.abs(a[0] - b[0]) + G.foot * 1.1 * s; ctx.save(); ctx.filter = `blur(${Math.max(2, 18 * s)}px)`; ctx.fillStyle = 'rgba(10,12,16,0.35)'; ellipse(ctx, cx, y + 4 * s, w * 0.62, Math.max(4, 60 * s)); ctx.fill(); ctx.restore(); }
    const far = Math.abs(S.by) > 0.08 ? (S.by > 0 ? 1 : -1) : (S.legs[1].l.th > S.legs[-1].l.th ? -1 : 1);
    const order = [far, -far];
    // ---- shoes and trouser legs
    const drawShoe = (L, k) => { const A = L.A, f = G.foot * L.fk * L.fdS, h = G.ank, ca = Math.cos(L.l.fa), sa = Math.sin(L.l.fa);
        const q = (u, v) => M([A[0] + (u * ca - v * sa * 0.35) * f, A[1] + u * G.foot * sa * 0.5 + v * h * ca]);
        const front = 1 - L.fk, wd = 80 * front;
        const pts = [q(-0.2, -0.15), q(-0.27, 0.25), q(-0.25, 0.95), q(0.1, 1.0), q(0.6, 1.0), q(0.8, 0.86), q(0.84, 0.62), q(0.74, 0.38), q(0.42, 0.16), q(0.12, -0.12)];
        ctx.save(); ctx.beginPath(); smoothPath(ctx, pts, true, 0.5); ctx.closePath();
        const a = q(0, 0), b = q(0.5, 1); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col(_lt(shoe, 0.18))], [0.6, shoe], [1, col(_dk(shoe, 0.45 + k * 0.2))]]); ctx.fill(); ctx.strokeStyle = 'rgba(14,10,8,0.7)'; ctx.lineWidth = Math.max(1, 3 * s); ctx.stroke();
        if (wd > 4) { const tp = q(0.62, 0.7); ctx.fillStyle = col(_dk(shoe, 0.1)); ellipse(ctx, tp[0], tp[1], wd * s, 70 * s * (0.6 + 0.4 * front)); ctx.fill(); ctx.stroke(); }
        // the sole and the heel, a lace line, a highlight on the toe cap
        ctx.strokeStyle = col('#d8d0c4', 0.55 * (1 - k * 0.5)); ctx.lineWidth = Math.max(1, 10 * s); ctx.beginPath(); const s0 = q(-0.24, 0.92), s1 = q(0.62, 0.95), s2 = q(0.8, 0.82); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.quadraticCurveTo(q(0.74, 0.97)[0], q(0.74, 0.97)[1], s2[0], s2[1]); ctx.stroke();
        ctx.strokeStyle = col(_lt(shoe, 0.3), 0.5); ctx.lineWidth = Math.max(1, 5 * s); ctx.beginPath(); const l0 = q(0.18, 0.08), l1 = q(0.48, 0.3); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; const hl = q(0.62, 0.48); ellipse(ctx, hl[0], hl[1], 40 * s * L.fk, 18 * s); ctx.fill(); ctx.restore(); };
    const drawLeg = (L, k) => { const H = L.H, K = L.K, A = L.A, mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
        const brk = [A[0] + (L.toe[0] - A[0]) * 0.08, A[1] + G.ank * 0.62];   // the trouser break rests on the shoe
        const pts = [[H[0] - (H[0] - S.hcx) * 0.1, H[1] - 90], H, mid(H, K, 0.5), K, mid(K, A, 0.45), brk].map(M), rad = G.rad.map(r => r * s);
        const C = cv2Capsule(pts, rad, 6); ctx.save(); ctx.beginPath(); ctx.moveTo(C.L[0][0], C.L[0][1]); for (const p of C.L) ctx.lineTo(p[0], p[1]); for (let i = C.R.length - 1; i >= 0; i--) ctx.lineTo(C.R[i][0], C.R[i][1]); ctx.closePath();
        const nrm = [C.R[8][0] - C.L[8][0], C.R[8][1] - C.L[8][1]], m8 = C.P[8], lit = lx > 0 ? 1 : -1;
        ctx.fillStyle = lg(ctx, m8[0] - nrm[0] * 0.6, m8[1] - nrm[1] * 0.6, m8[0] + nrm[0] * 0.6, m8[1] + nrm[1] * 0.6, lit > 0 ? [[0, col(_dk(trou, 0.4 + k * 0.2))], [0.45, col(_dk(trou, k * 0.25))], [0.8, col(_lt(trou, 0.12 - k * 0.1))], [1, col(_dk(trou, 0.1))]] : [[0, col(_dk(trou, 0.1))], [0.2, col(_lt(trou, 0.12 - k * 0.1))], [0.55, col(_dk(trou, k * 0.25))], [1, col(_dk(trou, 0.4 + k * 0.2))]]);
        ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 3 * s); ctx.stroke(); ctx.clip();
        // cloth: the front crease, drag folds from the knee, bunching at the break, a seam on the outside
        const fold = (a, b, cc, w, al) => { ctx.strokeStyle = col(cc, al); ctx.lineWidth = Math.max(1, w * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5) + (b[1] - a[1]) * 0.08, lerp(a[1], b[1], 0.5), b[0], b[1]); ctx.stroke(); };
        ctx.filter = `blur(${Math.max(0.6, 3 * s)}px)`; const kM = M(K), aM = M(A), hM = M(H), bend = clamp(L.l.kn / 0.5);
        fold(hM, kM, _lt(trou, 0.25), 6, 0.35); fold(kM, M(brk), _lt(trou, 0.22), 5, 0.3);
        for (let i = 0; i < 2 + Math.round(bend * 2); i++) { const u = 0.82 + i * 0.07, p0 = mid(hM, kM, u), dx = (kM[1] - hM[1]) * 0.0, sideK = (i % 2 ? 1 : -1); fold([p0[0] - 60 * s * sideK, p0[1] - 10 * s], [p0[0] + 40 * s * sideK, p0[1] + 28 * s], _dk(trou, 0.6), 5, 0.35 + bend * 0.2); }
        const bM = M(brk); for (let i = 0; i < 2; i++) fold([bM[0] - 70 * s, bM[1] - (60 + i * 55) * s], [bM[0] + 60 * s, bM[1] - (40 + i * 55) * s], _dk(trou, 0.6), 4, 0.35);
        ctx.filter = 'none'; ctx.fillStyle = col(_dk(trou, 0.5), 0.5); ctx.fillRect(bM[0] - 200 * s, bM[1] - 16 * s, 400 * s, 16 * s);
        // light falling off down the leg (the floor is darker than the room), ambient occlusion high on the inner thigh
        ctx.fillStyle = lg(ctx, 0, hM[1], 0, bM[1], [[0, 'rgba(0,0,0,0.15)'], [0.25, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.22)']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        if (Lt.rim) { ctx.filter = `blur(${Math.max(1, 6 * s)}px)`; ctx.strokeStyle = col(Lt.rim, 0.25 * (Lt.rimK ?? 0.6) * (1 - k)); ctx.lineWidth = Math.max(2, 18 * s); ctx.beginPath(); const Sd = lit > 0 ? C.R : C.L; ctx.moveTo(Sd[0][0], Sd[0][1]); for (const p of Sd) ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.filter = 'none'; }
        ctx.restore(); };
    // the seat: joins both legs under the jacket (from the waist to the crotch)
    const drawSeat = () => { const F = cv2BodyFrame(P, e, { kind: G.kind }), yW = S.nb + (o.hem ?? (B.hip[1] + 30)) - 140, l = S.legs[-1].H, r = S.legs[1].H, hwL = cv2SilX(F, B.shX - B.hip[0] - 50, -1), hwR = cv2SilX(F, B.shX - B.hip[0] - 50, 1);
        const pts = [[hwL, yW], [hwR, yW], [hwR + 4, S.hjy - 40], [r[0] + G.rad[0] * 0.7, r[1] + 120], [S.hcx + (r[0] - l[0]) * 0.08, Math.max(l[1], r[1]) + 150], [l[0] - G.rad[0] * 0.7, l[1] + 120], [hwL - 4, S.hjy - 40]].map(M);
        ctx.beginPath(); smoothPath(ctx, pts, true, 0.4); ctx.closePath(); const a = M([hwL, 0]), b = M([hwR, 0]); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, cv2Stops(trou, 1, lx > 0)); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 3 * s); ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = col(_dk(trou, 0.6), 0.4); ctx.lineWidth = Math.max(1, 4 * s); ctx.beginPath(); const z0 = M([S.hcx, yW]), z1 = M([S.hcx, Math.max(l[1], r[1]) + 100]); ctx.moveTo(z0[0], z0[1]); ctx.quadraticCurveTo(z1[0] + 10 * s, (z0[1] + z1[1]) / 2, z1[0], z1[1]); ctx.stroke(); ctx.restore(); };
    for (const sd of order) drawShoe(S.legs[sd], sd === far ? 1 : 0);
    drawLeg(S.legs[far], 1); drawSeat(); drawLeg(S.legs[-far], 0);
    // a soft shadow of the jacket on the seat and thighs
    { const F = cv2BodyFrame(P, e, { kind: G.kind }), hy = S.nb + (o.hem ?? (B.hip[1] + 30)), a = M([cv2SilX(F, B.shX - B.hip[0], -1), hy]), b = M([cv2SilX(F, B.shX - B.hip[0], 1), hy]);
      ctx.save(); ctx.filter = `blur(${Math.max(1, 14 * s)}px)`; ctx.fillStyle = 'rgba(0,0,0,0.26)'; ellipse(ctx, (a[0] + b[0]) / 2, a[1] + 10 * s, (b[0] - a[0]) * 0.42, 46 * s); ctx.fill(); ctx.restore(); }
    // ---- the torso, the arms, the head
    const arms = {}; for (const k of ['L', 'R']) { const a = (o.arms || {})[k]; arms[k] = a === false ? false : Object.assign({ L1: G.arm[0], L2: G.arm[1] }, a || {}); }
    hvFace(ctx, fx, fy, s, P, e, Lt, t, { kind: G.kind, hem: o.hem ?? (B.hip[1] + 30), arms, out: o.outArms });
    if (o.out) { Object.assign(o.out, { hipL: M(S.legs[-1].H), hipR: M(S.legs[1].H), kL: M(S.legs[-1].K), kR: M(S.legs[1].K), aL: M(S.legs[-1].A), aR: M(S.legs[1].A), eye: [fx, fy], s }); }
    return S;
}
// the socket of an arm on screen for a full figure (to aim w targets relative to the shoulder)
function cvFig2Socket(x, y, s, P, o, sd) { const S = cvFig2Solve(P, o), G = S.G; return cv2Socket(x, y - S.low * s, s, P, Object.assign({}, o.ex || {}, { bodyYaw: S.by + (o.chestYaw || 0) }), { kind: G.kind }, sd); }
