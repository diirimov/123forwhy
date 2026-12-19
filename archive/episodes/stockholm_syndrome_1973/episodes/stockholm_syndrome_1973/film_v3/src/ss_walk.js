// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2: a natural walk for the cvFig2 figures (written after the V1 review:
// "Several pedestrians currently resemble stiff mannequins… natural walking cycles with weight transfer, alternating
// arm movement, proper foot placement, hip and shoulder rotation, hair and clothing movement, different speeds").
//
// The walk is planned on the floor in metres, then drawn with cvFig2:
//   * each foot lands where the pelvis will be at mid-stance and stays PLANTED there (world space) until toe-off;
//     the figure is anchored on its stance foot every frame, so planted feet never slide on screen;
//   * the pelvis travels continuously, rises over the stance leg and drops in double support (the bob comes out of the
//     leg geometry: a near-straight stance leg, both legs reaching the floor in double support);
//   * the legs are solved by 2-bone IK in their own plane (true lengths) from the planned foot positions: heel strike
//     with the toe up, a flat foot, the heel peeling off before toe-off, the swing foot lifting and clearing the floor;
//   * weight transfer: the pelvis shifts over the stance leg and the hip on that side rides up; the pelvis twists
//     (the swing-side hip goes forward) and the chest counter-rotates; the head stays level with a small nod;
//   * the arms swing against the legs (the elbow flexes on the forward swing), a few frames late;
//   * hair lags the bob; a carried bag hangs from the hand (or the shoulder) as a damped pendulum driven by the walk.
// Coordinates: world X right, Z away from the lens, metres; the camera is a cvCam (C.Z0 is subtracted, as ssAt does).
//
// ssWalk(ctx, C, P, Lt, t, o) draws the walker and returns its info; ssWalkPose(C, P, t, o) only plans it.
//   o.X0, o.Z0   where the pelvis is at t0 (floor point under it), metres
//   o.t0         time of (X0, Z0); o.v speed m/s (default 1.3); o.dist(t) metres travelled (overrides v)
//   o.head       heading on the floor, radians: 0 = straight toward the lens, + = toward screen right (|head| <= ~1.2;
//                the rig has no back view, so walkers come toward the lens or cross; the body turns up to ~0.67 rad)
//   o.cad        steps per second (default one per beat: 2.2); o.ph phase (0..1); o.first 'L'|'R' (default 'R')
//   o.lift       swing-foot lift, metres (default 0.07); o.armK arm swing (default 1); o.bounce bob scale (1)
//   o.ex         face (merged over the walk's own: yaw toward the heading, blinks, a small nod)
//   o.arms(info) -> { L, R } to override one or both arms (info has the sockets, s, the swing angles)
//   o.bag        { side: 'L'|'R', kind: 'hand'|'shoulder', col, w, h (metres), strap } a pendulum bag
//   o.hem, o.shadow (contact shadow strength, default 0.32)
// V3 (K, final pass: "natural weight transfer, anticipation, momentum and secondary movement"), on by default, o.nat
// false restores the V2 walk exactly:
//   * loading response: after each heel strike the stance knee gives (~10-14 deg) and straightens by mid-stance, so the
//     pelvis dips on contact and rises at passing (from the leg geometry, the feet stay pinned);
//   * the shoulders counter-rotate against the pelvis (~5-8 deg), the arms swing a little more, and the forearm trails
//     the upper arm (the elbow lags), per person (ssWalkStyle: a seeded walking style from P.seed);
//   * the body leans into the walk: a shear about the floor line (the feet do not move), more with speed, more while
//     accelerating and less (back) while braking, a small surge at each push-off. o.lean: a number (rad) to set it,
//     false for none (a caller that tips the figure itself, as the D1 gunman does)
//   * o.style: {lr, chest, lean, arm} overrides the seeded style
// ============================================================================
'use strict';
const SS_UPM = 435 / 0.23;   // figure units per metre (1891)
// a person's walking style, seeded: lr the knee's give after the strike (fraction of the leg), chest the shoulders'
// counter-rotation (x the pelvis twist), lean the base forward lean (rad), arm the arm swing scale
function ssWalkStyle(P, o = {}) { const sd = (P && P.seed) || 7, r = k => hash(sd * 7.31 + k * 13.7);
    return Object.assign({ lr: 0.012 + 0.008 * r(1), chest: 0.3 + 0.2 * r(2), lean: 0.022 + 0.022 * r(3), arm: 0.9 + 0.25 * r(4) }, o.style || {}); }
function ssWalkPlan(C, P, t, o = {}) {
    const nat = o.nat !== false, sty = nat ? ssWalkStyle(P, o) : null;
    const G = CV2_FULL[P.female ? 'adult' : 'man'], L1 = G.L1, L2 = G.L2, Lg = L1 + L2, U = SS_UPM;
    const cad = o.cad ?? 1 / BM.beat, t0 = o.t0 ?? 0, v = o.v ?? 1.3, head = o.head ?? 0.6;
    const dist = o.dist || (tt => v * (tt - t0));
    const dX = Math.sin(head), dZ = -Math.cos(head), lat = [Math.cos(head), Math.sin(head)];
    const by = clamp(head / 1.15, -0.58, 0.58), sxv = Math.sin(by * 1.15);
    const Z0r = C.Z0 || 0, at = (s_) => ({ X: (o.X0 ?? 0) + dX * s_, Z: (o.Z0 ?? 5) + dZ * s_ });
    // step k lands at tk (phase k); even steps are the first foot
    const ph = o.ph ?? 0, kNow = (t - t0) * cad + ph, tk = k => t0 + (k - ph) / cad, ds = 0.2 / cad;   // double support: 20% of a step
    const firstR = (o.first || 'R') === 'R', sideOf = k => ((((k % 2) + 2) % 2) === 0) === firstR ? 1 : -1;
    const land = k => dist(tk(k) + 0.5 / cad);   // the foot lands where the pelvis is at mid-stance
    const fr = 1 - clamp(Math.abs(sxv) / 0.6), dNow = dist(t), liftM = o.lift ?? (0.07 + 0.05 * fr), hipW = 0.085;   // frontal walkers lift more (the step reads by the knee)
    const feet = {};
    for (const sd of [-1, 1]) {
        // the last landing of this foot at or before now (a hair of tolerance so a landing time maps to its own step)
        let k = Math.floor(kNow + 1e-7); if (sideOf(k) !== sd) k -= 1;
        const tL = tk(k), tOff = tk(k + 1) + ds, tNext = tk(k + 2);
        let s_, lift = 0, fa = 0, planted, u = 0;
        if (t < tOff) { planted = true; s_ = land(k); const tau = (t - tL) * cad;   // fraction of a step since the strike
            fa = -0.3 * (1 - smooth(clamp(tau / 0.22))) + 0.62 * smooth(clamp((t - (tOff - 0.42 / cad)) / (0.42 / cad))); }
        else { planted = false; u = clamp((t - tOff) / (tNext - tOff)); const e = u * u * (3 - 2 * u);
            s_ = lerp(land(k), land(k + 2), e); lift = liftM * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.1);
            fa = u < 0.55 ? lerp(0.62, 0.05, smooth(u / 0.55)) : lerp(0.05, -0.32, smooth((u - 0.55) / 0.45)); }
        const rise = 0.11 * Math.sin(Math.max(0, fa)) + 0.03 * Math.sin(Math.max(0, -fa));   // the ankle lifts as the heel (or the toe) leaves the floor
        feet[sd] = { k, s: s_, f: (s_ - dNow) * U, lift: lift * U, rise: rise * U, fa, planted, u, tL, tOff };
    }
    // the pelvis height: the stance leg near straight; in double support both legs must reach the floor
    let h = Infinity; for (const sd of [-1, 1]) { const F = feet[sd]; if (!F.planted) continue; const give = nat ? sty.lr * Math.sin(Math.PI * clamp((t - F.tL) * cad / 0.5)) : 0, reach = Lg * (F.fa > 0.05 ? 0.998 : 0.986) * (1 - give);
        h = Math.min(h, Math.sqrt(Math.max(0, reach * reach - F.f * F.f)) + F.rise); }
    if (!isFinite(h)) h = Lg * 0.98;
    h = lerp(Lg * 0.975, h, o.bounce ?? 1);
    const ik = (f, d) => { const D = clamp(Math.hypot(f, d), Lg * 0.35, Lg * 0.9995), phi = Math.atan2(f, d);
        const al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), be = Math.acos(clamp((L2 * L2 + D * D - L1 * L1) / (2 * L2 * D), -1, 1));
        return { th: phi + al, kn: al + be }; };
    const cyc = kNow * 0.5 * TAU;
    const legs = {};
    // o.persp (opt-in; true = 1.35, or a number): perspective across the screen. A foot forward of the pelvis (toward the
    // lens) lands further from the frame's centre line, by (X - Xcam) / Z per metre; the landing chain in ssWalkPose builds
    // x from rig increments only, so without this term walkers drift toward the centre line (about 20 px a step near the
    // lens, 70 px over 2 s for a far walker). Given to the rig as a sideways swing of the leg; 1.35 measured to null the drift.
    const pK = o.persp === true ? 1.35 : (o.persp || 0), P0e = at(dNow), ftx = pK * ((P0e.X - (C.X ?? 0)) / Math.max(0.5, P0e.Z - Z0r)) * Math.cos(by * 1.15);
    for (const sd of [-1, 1]) { const F = feet[sd], q = ik(F.f, h - F.lift - F.rise), fd = clamp(sxv * 0.95 + sd * 0.1, -0.95, 0.95);
        const abx = pK ? (L1 * Math.sin(q.th) + L2 * Math.sin(q.th - q.kn)) * ftx / (L1 + 0.6 * L2) : 0;
        legs[sd < 0 ? 'L' : 'R'] = { th: q.th, kn: q.kn, ab: 0.03 + sd * abx, fa: F.fa, fd: Math.abs(sxv) < 0.15 ? sd * 0.18 : fd }; }
    // weight over the stance foot (smooth through double support), the pelvis twist, the chest counter-rotation
    const stW = (sd) => { const F = feet[sd]; if (!F.planted) return 0; const a = smooth(clamp((t - F.tL) / (ds * 1.2))), b = 1 - smooth(clamp((t - (F.tOff - ds)) / ds)); return Math.min(a, b); };
    const wR = stW(1), wL = stW(-1), weight = (wR - wL) * 0.62;
    const twist = 0.22 * clamp((feet[-1].f - feet[1].f) / (U * 0.35), -1, 1);
    const P0 = at(dNow), Zr = P0.Z - Z0r;
    const fo = { bodyYaw: by, hipYaw: by, chestYaw: nat ? -sty.chest * twist : -0.35 * twist * 0.25, weight, twist, hipX: weight * 34 * fr, floorTilt: (C.Y ?? 1.2) / Math.max(0.5, Zr), legs, hem: o.hem ?? (CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + 40) };
    const sF = 0.23 * C.f / Math.max(0.5, Zr) / 435, S = cvFig2Solve(P, fo);
    const footW = (sd, k) => { const W_ = at(land(k)); return { X: W_.X + lat[0] * sd * hipW, Z: W_.Z + lat[1] * sd * hipW - Z0r }; };
    return { G, S, fo, s: sF, feet, cyc, by, sxv, head, Zr, P0, kNow, dist: dNow, fr, ft: fo.floorTilt * Math.cos(by * 1.15), t, wR, wL, tk, sideOf, footW, cad, ds, Z0r, nat, sty };
}
// a planted foot's pinned point (rig units): the heel at the strike (toe up), the ball as the heel peels off, the middle
// when flat; uc is where along the sole it is, so the flat-foot reference can be recovered on screen
function ssWalkPinPt(W, sd) { const L = W.S.legs[sd], G = W.G, fa = L.l.fa, ca = Math.cos(fa), sa = Math.sin(fa), fl = G.foot * L.fk * L.fdS;
    const uc = fa >= 0 ? lerp(0.28, 0.7, smooth(clamp(fa / 0.35))) : lerp(0.28, -0.2, smooth(clamp(-fa / 0.2)));
    return { p: [L.A[0] + (uc * ca - sa) * fl, L.A[1] + uc * G.foot * sa * 0.5 + G.ank * ca], du: uc * fl }; }
// the rig placement (x, y for cvFig2) that puts foot sd's pinned point on its flat-foot screen reference Q
function ssWalkPlace(W, sd, Q) { const q = ssWalkPinPt(W, sd), s = W.s; return { x: Q[0] + q.du * s - q.p[0] * s, y: Q[1] + W.S.low * s - q.p[1] * s }; }
// the walk, anchored: each foot's flat-foot screen point is fixed when it lands (relative to the body as the previous
// foot carries it), so planted feet never slide; the floor height is snapped to the true perspective at each landing
function ssWalkPose(C, P, t, o = {}) {
    const W = ssWalkPlan(C, P, t, o), cad = W.cad, tRef = Math.min(t, o.tRef ?? (o.t0 ?? 0));
    const kRef = Math.floor((tRef - (o.t0 ?? 0)) * cad + (o.ph ?? 0) + 1e-7) - 1, kN = Math.floor(W.kNow + 1e-7);
    // the reference landing: placed on the world floor
    const Qof = (Wk, sd, k) => { const fw = W.footW(sd, k), q = cvP(C, fw.X, 0, fw.Z); return [q[0], q[1]]; };
    const Q = {}; let Wk = ssWalkPlan(C, P, W.tk(kRef) + 1e-6, o), sdR = W.sideOf(kRef);
    Q[kRef] = Qof(Wk, sdR, kRef);
    for (let k = kRef + 1; k <= kN; k++) {
        // at the landing of step k the body is carried by foot k-1 (still planted): place it, then read where foot k is
        const tl = W.tk(k) + 1e-6, Wl = ssWalkPlan(C, P, tl, o), sp = W.sideOf(k - 1), sn = W.sideOf(k), pl = ssWalkPlace(Wl, sp, Q[k - 1]);
        const q = ssWalkPinPt(Wl, sn), xS = pl.x + q.p[0] * Wl.s - q.du * Wl.s, yW = Qof(Wl, sn, k)[1];
        Q[k] = [xS, yW];
    }
    // now: the planted feet carry the body, blended through double support
    let x = 0, y = 0, ws = 0;
    for (const sd of [-1, 1]) { const F = W.feet[sd]; if (!F.planted || Q[F.k] === undefined) continue; const w = Math.max(1e-3, sd > 0 ? W.wR : W.wL); const pl = ssWalkPlace(W, sd, Q[F.k]); x += pl.x * w; y += pl.y * w; ws += w; }
    if (ws > 0) { x /= ws; y /= ws; } else { const pp = cvP(C, W.P0.X, 0, W.Zr); x = pp[0] - W.S.hcx * W.s; y = pp[1]; }
    return Object.assign(W, { x, y });
}
// the arm swing of one side for a walk info W (shot space), a few frames late: the arm goes forward with the opposite leg
function ssWalkArm(W, sd, S_, k = 1, o = {}) {
    const G = W.G, s = W.s, F = W.feet[-sd], Fo = W.feet[sd], U = SS_UPM;
    const swing = clamp((F.f - Fo.f) / (U * 0.6), -1.2, 1.2);   // >0: this arm forward
    const phi = ((o.amp ?? 0.3) * swing + (o.base ?? 0.02)) * k, flex = 0.12 + 0.32 * Math.max(0, phi) / 0.3 + (o.flex ?? 0);
    // o.lagW: a later walk info for the forearm (V3: the forearm trails the upper arm, the elbow lags)
    let phF = phi; if (o.lagW) { const F2 = o.lagW.feet[-sd], Fo2 = o.lagW.feet[sd], sw2 = clamp((F2.f - Fo2.f) / (U * 0.6), -1.2, 1.2); phF = lerp(phi, ((o.amp ?? 0.3) * sw2 + (o.base ?? 0.02)) * k, o.lagK ?? 0.6); }
    const f1 = Math.sin(phi), d1 = Math.cos(phi), f2 = Math.sin(phF + flex), d2 = Math.cos(phF + flex);
    const px = f => f * W.sxv - f * sd * 0.18 * (W.fr || 0), py = f => f * W.ft * 0.6 + Math.abs(f) * 0.05 * (W.fr || 0);
    const out = (o.out ?? 26) * sd * s;
    const El = [S_[0] + out + G.arm[0] * s * px(f1), S_[1] + G.arm[0] * s * (d1 + py(f1))];
    const Wr = [El[0] + out * 0.4 + G.arm[1] * s * px(f2), El[1] + G.arm[1] * s * (d2 + py(f2))];
    return { w: Wr, elbow: El, phi, swing };
}
// a stateless damped pendulum (the bag): integrated over the last 1.4 s from the pivot's acceleration (a function of time)
function ssPendulum(t, accX, len, o = {}) {
    const g = 9.81, c = o.damp ?? 2.2, dt = o.dt ?? 1 / 240, T = o.span ?? 1.4; let th = 0, w = 0;
    for (let tt = t - T; tt < t; tt += dt) { const a = accX(tt); const al = -(g / len) * Math.sin(th) - c * w - (a / len) * Math.cos(th); w += al * dt; th += w * dt; }
    return th;
}
function ssWalk(ctx, C, P, Lt, t, o = {}) {
    const W = ssWalkPose(C, P, t, o), s = W.s, fo = W.fo, lag = ssWalkPose(C, P, t - 0.05, o);
    const sk = { L: cvFig2Socket(W.x, W.y, s, P, fo, -1), R: cvFig2Socket(W.x, W.y, s, P, fo, 1) };
    const hp = Math.sin(W.cyc * 2);   // twice a cycle: once a step
    fo.ex = Object.assign({ yaw: clamp(W.head / 1.3, -0.5, 0.5) * 0.85, lookX: clamp(W.head, -1, 1) * 0.35, pitch: 0.025 * hp, blink: hxBlink(t, (P.seed || 5) + 3, 2.9), breath: 0.45 + 0.1 * Math.sin(t * 3),
        hairLag: 0.22 * Math.sin(W.cyc * 2 - 1.1), hairBounce: 2.5 * Math.sin(W.cyc * 2 - 1.4), hairSwing: 0.05 * Math.sin(W.cyc - 0.8) + 0.04 * W.fo.weight * W.fr, roll: 0.012 * Math.sin(W.cyc) - 0.02 * W.fo.weight * W.fr }, o.ex || {});
    const lag2 = W.nat ? ssWalkPlan(C, P, t - 0.1, o) : null;
    const armK = (o.armK ?? 1) * (W.nat ? W.sty.arm : 1), mk = sd => { const A = ssWalkArm(lag, sd, sk[sd < 0 ? 'L' : 'R'], armK, lag2 ? { lagW: lag2, amp: 0.36, out: 26 + 26 * Math.abs(W.sxv) } : {}); return { w: A.w, elbow: A.elbow, hand: { pose: 'relaxed', roll: 0.25, size: 0.86 } }; };
    fo.arms = { L: mk(-1), R: mk(1) };
    // the bag
    if (o.bag) { const b = o.bag, bs = b.side === 'L' ? -1 : 1, key = bs < 0 ? 'L' : 'R', bw = (b.w ?? 0.25) * SS_UPM, bh = (b.h ?? 0.18) * SS_UPM;   // local (figure) units inside handFn
        if ((b.kind || 'hand') === 'hand') {
            const A = ssWalkArm(lag, bs, sk[key], 0.45 * armK, { out: 60, base: -0.02, flex: 0.06 });
            const hx = tt => ssWalkArmX(ssWalkPose(C, P, tt, o), bs), accX = tt => (hx(tt - 0.02) + hx(tt + 0.02) - 2 * hx(tt)) / 0.0004;
            const th = o.bagTheta ?? ssPendulum(t, accX, b.len ?? 0.22, { span: 1.0, dt: 1 / 120 });
            fo.arms[key] = { w: A.w, elbow: A.elbow, hand: { pose: 'hold', roll: 1.4, size: 0.86 }, handFn: (c, q) => { ssBagDraw(c, q.wx, q.wy, th, bw, bh, b, Lt, s); return cvHand2(c, q.wx + q.fwdx * 4, q.wy + q.fwdy * 4, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, bs, P.skin, Lt, { pose: 'hold', roll: 1.4, size: 0.86 }); } };
        }
    }
    if (o.arms) Object.assign(fo.arms, o.arms(Object.assign({ sockets: sk }, W)) || {});
    const lean = ssWalkLean(W, o, t);
    if (lean) { ctx.save(); const k = Math.tan(lean) * W.sxv; ctx.transform(1, 0, -k, 1, k * W.y, 0); }   // x' = x + k (y_floor - y)
    cvFig2(ctx, W.x, W.y, s, P, fo, Lt, t);
    if (lean) ctx.restore();
    W.lean = lean;
    return W;
}
// the forward lean (rad) of a walk: the style's base, more with speed, more while accelerating and back while braking
// (from the distance curve), a small surge at each push-off; o.lean a number sets it, false (or o.nat false) none
function ssWalkLean(W, o, t) {
    if (o.lean === false || !W.nat) return 0; if (typeof o.lean === 'number') return o.lean;
    const D = o.dist || (tt => (o.v ?? 1.3) * (tt - (o.t0 ?? 0))), v = (D(t + 0.04) - D(t - 0.04)) / 0.08, a = (D(t + 0.1) - 2 * D(t) + D(t - 0.1)) / 0.01;
    return W.sty.lean + 0.05 * clamp((v - 1.2) / 1.5, -0.4, 1.6) + clamp(a * 0.025, -0.07, 0.07) + 0.01 * Math.sin(W.cyc * 2 - 0.6) * clamp(v / 1.3, 0, 1.5);
}
// the screen-plane position of a hand (metres; the pendulum's pivot): the walk's travel and the arm's forward swing,
// projected by the body's turn, plus the sideways sway of the weight transfer
function ssWalkArmX(W, sd, k = 0.45) { const F = W.feet[-sd], Fo = W.feet[sd], swing = clamp((F.f - Fo.f) / (SS_UPM * 0.6), -1.2, 1.2);
    return W.sxv * (W.dist + 0.62 * Math.sin(0.3 * swing * k)) + W.fo.weight * 0.035 * Math.cos(W.head); }
// a 1973 handbag hanging from a hand at (x, y): two handles, a body (leather, a clasp, a seam), swinging by th
function ssBagDraw(c, x, y, th, bw, bh, b, Lt, s) {
    const col_ = b.col || '#6a2a16', lx = Lt.x ?? 0.5;
    c.save(); c.translate(x, y); c.rotate(th);
    const hl = bh * 0.55;   // the handles' drop
    c.strokeStyle = col(_dk(col_, 0.25)); c.lineWidth = Math.max(1.5, bw * 0.05); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-bw * 0.28, hl); c.quadraticCurveTo(-bw * 0.05, -bh * 0.05, 0, 0); c.quadraticCurveTo(bw * 0.05, -bh * 0.05, bw * 0.28, hl); c.stroke();
    c.beginPath(); c.moveTo(-bw * 0.32, hl); c.quadraticCurveTo(-bw * 0.08, bh * 0.05, -bw * 0.02, 0); c.stroke();
    // the body: a trapezoid with soft corners
    c.beginPath(); c.moveTo(-bw * 0.4, hl); c.lineTo(bw * 0.4, hl); c.quadraticCurveTo(bw * 0.52, hl + bh * 0.1, bw * 0.5, hl + bh * 0.75); c.quadraticCurveTo(bw * 0.5, hl + bh, bw * 0.36, hl + bh); c.lineTo(-bw * 0.36, hl + bh); c.quadraticCurveTo(-bw * 0.5, hl + bh, -bw * 0.5, hl + bh * 0.75); c.quadraticCurveTo(-bw * 0.52, hl + bh * 0.1, -bw * 0.4, hl); c.closePath();
    c.fillStyle = lg(c, -bw * 0.5, 0, bw * 0.5, 0, lx < 0 ? [[0, col(_lt(col_, 0.18))], [0.5, col_], [1, col(_dk(col_, 0.35))]] : [[0, col(_dk(col_, 0.35))], [0.5, col_], [1, col(_lt(col_, 0.18))]]); c.fill();
    c.strokeStyle = 'rgba(20,10,6,0.6)'; c.lineWidth = Math.max(1, bw * 0.02); c.stroke();
    // the flap, the clasp, a stitch line
    c.fillStyle = col(_dk(col_, 0.15)); c.beginPath(); c.moveTo(-bw * 0.42, hl + 1); c.lineTo(bw * 0.42, hl + 1); c.quadraticCurveTo(bw * 0.3, hl + bh * 0.42, 0, hl + bh * 0.46); c.quadraticCurveTo(-bw * 0.3, hl + bh * 0.42, -bw * 0.42, hl + 1); c.fill();
    c.fillStyle = '#d8b060'; c.beginPath(); c.roundRect(-bw * 0.05, hl + bh * 0.36, bw * 0.1, bh * 0.12, bw * 0.02); c.fill();
    c.strokeStyle = col(_lt(col_, 0.25), 0.5); c.setLineDash([Math.max(1, bw * 0.03), Math.max(1, bw * 0.025)]); c.lineWidth = Math.max(0.8, bw * 0.01); c.beginPath(); c.moveTo(-bw * 0.36, hl + bh * 0.9); c.lineTo(bw * 0.36, hl + bh * 0.9); c.stroke(); c.setLineDash([]);
    c.restore();
}
