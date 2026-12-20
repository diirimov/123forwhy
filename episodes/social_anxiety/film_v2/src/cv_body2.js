// ============================================================================
// COVID-19 V2 · hands, arms and the leads' torsos. The V1 review: "forearms are thin mechanical cylinders", "hands
// are disproportionately small", "circular exposed joints", "hands like round objects on mechanical arms".
//
// cvHand2: a hand built as a small 3D model and drawn flat. Each finger is a chain of three phalanges that flex at
// real joints (knuckle, middle, end joint) toward the palm; the thumb has its own saddle joint (abduction and
// opposition) and bends across the palm. The whole hand turns at the wrist (roll: back of the hand -> thumb edge ->
// palm) and tilts toward the lens (pitch). Points are projected and drawn back to front; every finger is ONE smooth
// tapered shape (no joint circles), its outline drawn only along its sides and tip so it grows out of the palm
// without a seam. Nails show on the back, creases on the palm, knuckles and tendons on the back.
// Size: an adult hand is 330 units from wrist to fingertip at s = 1, the same units as the face (a head is ~435), so
// a hand drawn at the face's scale is as long as the face from chin to hairline, as a real hand is.
//
// cvArm2: an arm with a real silhouette and real widths (upper arm, elbow, forearm, wrist), built from a smooth
// centreline through shoulder, elbow and wrist; the sleeve has cloth (folds gather inside the bent elbow, drape
// lines, a cuff); no cap and no outline at the shoulder end, so the arm grows out of the torso.
// ============================================================================
'use strict';
const CV2H = {   // a right hand: wrist at the origin, fingers toward -y, +x toward the little finger, +z out of the back
    mcp: [[-50, -170], [-17, -180], [16, -174], [47, -156]],
    len: [[66, 40, 30], [72, 46, 32], [68, 44, 30], [54, 32, 26]],
    rad: [[17, 15, 13.4, 11.6], [17.6, 15.6, 13.8, 12], [16.6, 14.6, 13, 11.4], [14.6, 13, 11.6, 10.2]],
    palm: [[-48, 0], [-62, -34], [-70, -84], [-68, -136], [-62, -168], [-36, -186], [-4, -192], [28, -186], [52, -168], [64, -138], [64, -86], [56, -34], [46, 0]],
    thick: 20,
    thumb: { cmc: [-40, -38, -12], len: [62, 48, 38], rad: [24, 19.5, 17, 14.6] },
};
// poses: f = finger flex (index..little, 0 straight .. 1 a fist), sp = spread, th = thumb {abd, opp, flex}
const CV2_POSES = {
    relaxed: { f: [0.18, 0.22, 0.29, 0.36], sp: 0.12, th: { abd: 0.38, opp: 0.12, flex: 0.22 } },
    open: { f: [0.04, 0.05, 0.07, 0.1], sp: 0.5, th: { abd: 0.75, opp: 0.05, flex: 0.05 } },
    flat: { f: [0.02, 0.02, 0.03, 0.05], sp: 0.05, th: { abd: 0.2, opp: 0.05, flex: 0.06 } },
    stroke: { f: [0.12, 0.14, 0.18, 0.24], sp: 0.12, th: { abd: 0.45, opp: 0.05, flex: 0.12 } },   // fingers soft and together on hair
    drape: { f: [0.2, 0.24, 0.29, 0.35], sp: 0.07, th: { abd: 0.32, opp: 0.22, flex: 0.2 } },     // a hand lying over a curved surface (a head)
    cup: { f: [0.5, 0.55, 0.6, 0.64], sp: 0.04, th: { abd: 0.55, opp: 0.5, flex: 0.35 } },        // wrapped round a cup
    hold: { f: [0.38, 0.44, 0.5, 0.56], sp: 0.05, th: { abd: 0.5, opp: 0.45, flex: 0.3 } },       // holding something soft (a toy)
    clasp: { f: [0.32, 0.36, 0.42, 0.48], sp: 0.02, th: { abd: 0.25, opp: 0.25, flex: 0.25 } },
    pinch: { f: [0.42, 0.5, 0.6, 0.66], sp: 0.05, th: { abd: 0.4, opp: 0.62, flex: 0.38 }, fj: [[0.5, 0.55, 0.3]], pinch: true },   // thumb and index tips together
    fist: { f: [0.95, 0.97, 1, 1], sp: 0, th: { abd: 0.2, opp: 0.6, flex: 0.6 } },
    point: { f: [0.02, 0.85, 0.9, 0.92], sp: 0.05, th: { abd: 0.3, opp: 0.55, flex: 0.5 } },
};
function cv2PoseMix(a, b, k) {
    const A = typeof a === 'string' ? CV2_POSES[a] : a, B = typeof b === 'string' ? CV2_POSES[b] : b;
    return { f: A.f.map((v, i) => lerp(v, B.f[i], k)), sp: lerp(A.sp, B.sp, k), th: { abd: lerp(A.th.abd, B.th.abd, k), opp: lerp(A.th.opp, B.th.opp, k), flex: lerp(A.th.flex, B.th.flex, k) },
             fj: (A.fj || B.fj) ? [0, 1, 2, 3].map(i => { const ja = A.fj && A.fj[i], jb = B.fj && B.fj[i]; if (!ja && !jb) return null; const da = ja || [A.f[i] * 1.35, A.f[i] * 1.75, A.f[i] * 1.1], db = jb || [B.f[i] * 1.35, B.f[i] * 1.75, B.f[i] * 1.1]; return da.map((v, j) => lerp(v, db[j], k)); }) : null };
}
const _v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
function _v3rot(v, ax, ang) {   // Rodrigues
    const c = Math.cos(ang), s = Math.sin(ang), d = _v3.dot(ax, v), cr = _v3.cross(ax, v);
    return [v[0] * c + cr[0] * s + ax[0] * d * (1 - c), v[1] * c + cr[1] * s + ax[1] * d * (1 - c), v[2] * c + cr[2] * s + ax[2] * d * (1 - c)];
}
// a smooth tapered shape along a polyline with a radius at each point: returns {L, R} side points (screen space)
function cv2Capsule(pts, rad, n = 5) {
    const P = [], Rr = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u;   // Catmull-Rom
            const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
            P.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); Rr.push(lerp(rad[i], rad[i + 1], u)); } }
    P.push(pts[pts.length - 1]); Rr.push(rad[rad.length - 1]);
    const L = [], R = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy);
        if (d < 1e-3) { dx = 0; dy = -1; } else { dx /= d; dy /= d; }
        L.push([P[i][0] - dy * Rr[i], P[i][1] + dx * Rr[i]]); R.push([P[i][0] + dy * Rr[i], P[i][1] - dx * Rr[i]]); }
    return { P, Rr, L, R };
}
function cv2CapsulePath(ctx, C, open) {
    const n = C.P.length, end = C.P[n - 1], r = C.Rr[n - 1], a = C.P[Math.max(0, n - 2)];
    const ang = Math.atan2(end[1] - a[1], end[0] - a[0]);
    ctx.beginPath(); ctx.moveTo(C.L[0][0], C.L[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(C.L[i][0], C.L[i][1]);
    ctx.arc(end[0], end[1], r, ang + Math.PI / 2, ang - Math.PI / 2, true);   // the round fingertip
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(C.R[i][0], C.R[i][1]);
    if (!open) ctx.closePath();
}
function _hull(pts) {   // monotone chain
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop(); return lo.concat(up);
}
// cvHand2(ctx, x, y, s, rot, side, S, Lt, o) -> {tips, thumbTip, pinch, palm, knuckles}
//   (x, y) the wrist; rot: the direction the fingers point (0 = up the screen, + = clockwise); side: +1 right hand, -1 left
//   o.pose: a name or pose object (or o.poseA/o.poseB/o.k to blend); o.roll: 0 back of the hand to the lens, PI/2 the
//   thumb edge, PI the palm; o.pitch: + tips away from the lens; o.size (child ~0.62 of an adult at equal face scale);
//   o.only: 'behind' | 'front' with o.zSplit, to draw the parts of a grip on either side of a held object.
function cvHand2(ctx, x, y, s, rot, side, S, Lt, o = {}) {
    const pose = o.poseA ? cv2PoseMix(o.poseA, o.poseB, o.k ?? 0) : (typeof o.pose === 'object' ? o.pose : CV2_POSES[o.pose || 'relaxed']);
    const roll = o.roll ?? 0, pitch = o.pitch ?? 0, sz = o.size ?? 1, lx = (Lt.x ?? 0.5) * side;
    const cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const V = p => { const x1 = p[0] * cr + p[2] * sr, z1 = -p[0] * sr + p[2] * cr, y2 = p[1] * cp - z1 * sp, z2 = p[1] * sp + z1 * cp; return [x1, y2, z2]; };   // local -> view
    const VD = d => V(d);   // directions transform the same way (no translation)
    // ---- fingers (a child's: shorter, softer, a little plumper)
    const fingers = [], kid = o.child ? 1 : 0, fLen = kid ? 0.86 : 1, fRad = kid ? 1.1 : 1;
    for (let i = 0; i < 4; i++) {
        const fl = pose.f[i] + (o.wig ? o.wig[i] || 0 : 0), J = (pose.fj && pose.fj[i]) || [fl * 1.35, fl * 1.75, fl * 1.1];
        const phi = (i - 1.4) * 0.1 + pose.sp * (i - 1.5) * 0.16 + (o.fan || 0) * (i - 1.5);
        const lat = [Math.cos(phi), Math.sin(phi), 0];   // the joint axis
        let d = [Math.sin(phi), -Math.cos(phi), 0], b = [0, 0, 1], p = [CV2H.mcp[i][0], CV2H.mcp[i][1], 0];
        const pts = [_v3.add(p, _v3.mul(d, -30))];
        pts.push(p);
        for (let k = 0; k < 3; k++) { d = _v3rot(d, lat, J[k]); b = _v3rot(b, lat, J[k]); p = _v3.add(p, _v3.mul(d, CV2H.len[i][k] * fLen)); pts.push(p); }
        fingers.push({ i, pts, b, d, rad: [CV2H.rad[i][0] * 1.1].concat(CV2H.rad[i]).map(r => r * fRad) });
    }
    // ---- thumb: the saddle joint places the metacarpal (abduction out to the side, opposition across the palm), then it bends
    const thumbChain = (th) => { let d = _v3.norm([lerp(-0.2, -0.9, th.abd) + 0.55 * th.opp, lerp(-0.95, -0.5, th.abd) + 0.2 * th.opp, -0.35 - 0.5 * th.opp]);
      const tgt = _v3.norm([0.7, -0.1, -0.7]); let ax = _v3.norm(_v3.cross(d, tgt)); if (!isFinite(ax[0])) ax = [0, 0, 1];
      let p = CV2H.thumb.cmc.slice(); const pts = [_v3.add(p, _v3.mul(d, -14))]; pts.push(p.slice()); let b = _v3.norm(_v3.cross(ax, d)); if (b[2] < 0) b = _v3.mul(b, -1);
      for (let k = 0; k < 3; k++) { if (k > 0) { const a = th.flex * (k === 1 ? 0.9 : 1.2); d = _v3rot(d, ax, a); b = _v3rot(b, ax, a); } p = _v3.add(p, _v3.mul(d, CV2H.thumb.len[k] * (kid ? 0.9 : 1))); pts.push(p.slice()); }
      return { i: 4, pts, b, d, rad: [CV2H.thumb.rad[0] * 1.1].concat(CV2H.thumb.rad).map(r => r * fRad), thumb: true }; };
    let TH = pose.th;
    if (o.pinch || pose.pinch) {   // pinch: search the thumb's joints so its tip meets the index fingertip (a pad-to-pad grip)
        const goal = fingers[0].pts[4], k = o.pinch ?? 1; let best = null, bd = 1e9;
        for (let a = 0; a <= 1.001; a += 0.125) for (let q = 0; q <= 1.001; q += 0.125) for (let f = 0; f <= 1.001; f += 0.125) {
            const c = thumbChain({ abd: a, opp: q, flex: f }), tp = c.pts[4], dd = Math.hypot(tp[0] - goal[0], tp[1] - goal[1], tp[2] - goal[2] + 6); if (dd < bd) { bd = dd; best = { abd: a, opp: q, flex: f }; } }
        TH = { abd: lerp(TH.abd, best.abd, k), opp: lerp(TH.opp, best.opp, k), flex: lerp(TH.flex, best.flex, k) };
    }
    fingers.push(thumbChain(TH));
    // ---- project
    for (const F of fingers) { F.v = F.pts.map(V); const free = F.v.slice(2); F.z = free.reduce((a, q) => a + q[2], 0) / free.length; F.bv = VD(F.b); F.dv = VD(F.d);
        F.C = cv2Capsule(F.v.map(q => [q[0], q[1]]), F.rad.slice(0, F.v.length), 5); }
    // ---- palm: both faces of the slab, projected, plus the thenar (the thumb's metacarpal) -> the hull is the outline
    const palmPts = []; for (const [px, py] of CV2H.palm) for (const z of [-CV2H.thick, CV2H.thick]) palmPts.push(V([px, py, z * (py > -20 ? 1.15 : 1)]));
    { const T = fingers[4].C, n3 = Math.round(T.P.length * 0.36); for (let k = 0; k <= n3; k++) { palmPts.push(T.L[k].concat(0)); palmPts.push(T.R[k].concat(0)); } }
    const palmHull = _hull(palmPts.map(q => [q[0], q[1]]));
    const palmN = VD([0, 0, 1]);   // the back of the hand's normal in view space (z > 0: the back faces the lens)
    // fingers nearer than the palm's z are drawn over it, fading in from their roots
    const els = [{ kind: 'palm', z: -40 }]; for (const F of fingers) els.push({ kind: 'finger', z: F.z + (F.thumb ? 0.5 : 0), F });
    els.sort((a, b) => a.z - b.z || (a.F && b.F ? (palmN[2] > 0 ? b.F.i - a.F.i : a.F.i - b.F.i) : 0));
    const zs = o.zSplit ?? 0, only = o.only, use = E => !(only === 'behind' && E.z > zs) && !(only === 'front' && E.z <= zs);
    // ---- draw: (1) every silhouette as a wide line, (2) the fills back to front, (3) the edges that must show:
    // fingers in front of the palm or beside each other get their sides and tip; fingers tucked behind show only
    // where they leave the palm. So a finger never has a seam where it grows out of the hand.
    const base = S.base, ink = col(mix(S.dark, '#140804', 0.45), 0.62), lw = 2.4 / Math.max(0.2, s * sz);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sz * side, s * sz);
    const kL = lx >= 0 ? 1 : -1;   // which side of the hand is lit (hand space)
    const palmPath = (keep) => { const n = palmHull.length, t_ = 0.6, P = i => palmHull[(i + n) % n]; if (!keep) ctx.beginPath(); ctx.moveTo(P(0)[0], P(0)[1]);
        for (let i = 0; i < n; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t_ / 3, p1[1] + (p2[1] - p0[1]) * t_ / 3, p2[0] - (p3[0] - p1[0]) * t_ / 3, p2[1] - (p3[1] - p1[1]) * t_ / 3, p2[0], p2[1]); } ctx.closePath(); };
    const outsidePalm = () => { ctx.beginPath(); ctx.rect(-900, -1200, 1800, 2400); palmPath(true); ctx.clip('evenodd'); };
    const sides = (F, from) => { const C = F.C, st = Math.floor(C.P.length * from); return { P: C.P.slice(st), Rr: C.Rr.slice(st), L: C.L.slice(st), R: C.R.slice(st) }; };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // (1)
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 2.2;
    for (const E of els) { if (!use(E)) continue; if (E.kind === 'palm') { ctx.save(); ctx.beginPath(); ctx.rect(-400, -600, 800, 600 - 22); ctx.clip(); palmPath(); ctx.stroke(); ctx.restore(); } else { cv2CapsulePath(ctx, sides(E.F, 0.12), true); ctx.stroke(); } }
    // (2)
    for (const E of els) {
        if (!use(E)) continue;
        if (E.kind === 'palm') {
            const back = palmN[2] >= 0, c0 = back ? base : mix(base, '#e8a08a', 0.18);
            palmPath(); ctx.fillStyle = lg(ctx, -kL * 90, 0, kL * 90, 0, [[0, col(_dk(c0, 0.22))], [0.55, col(c0)], [1, col(_lt(c0, 0.1))]]); ctx.fill();
            ctx.save(); palmPath(); ctx.clip();
            if (back) {   // the back: knuckle highlights, soft tendons fanning to the knuckles
                const pz = palmN[2];
                for (let i = 0; i < 4; i++) { const q = V([CV2H.mcp[i][0], CV2H.mcp[i][1] + 6, CV2H.thick]); ctx.fillStyle = rg(ctx, q[0], q[1], 1, 22, [[0, col(_lt(base, 0.2), 0.32 * pz)], [1, col(base, 0)]]); ellipse(ctx, q[0], q[1], 22, 16); ctx.fill(); }
                ctx.strokeStyle = col(_lt(base, 0.16), 0.3 * pz); ctx.lineWidth = 6;
                for (let i = 0; i < 4; i++) { const a = V([CV2H.mcp[i][0] * 0.3, -36, CV2H.thick]), q = V([CV2H.mcp[i][0], CV2H.mcp[i][1] + 18, CV2H.thick]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
                const t0 = V([-34, -46, CV2H.thick]); ctx.fillStyle = rg(ctx, t0[0], t0[1], 2, 46, [[0, col(_dk(base, 0.12), 0.35)], [1, col(base, 0)]]); ellipse(ctx, t0[0], t0[1], 46, 46); ctx.fill();   // the thenar turning away
            } else {      // the palm: the pads and three creases
                const pn = -palmN[2], q0 = V([-36, -64, -20]); ctx.fillStyle = rg(ctx, q0[0], q0[1], 4, 56, [[0, col(_lt(c0, 0.14), 0.6 * pn)], [1, col(c0, 0)]]); ctx.fillRect(-200, -300, 400, 400);
                ctx.strokeStyle = col(_dk(base, 0.38), 0.42 * pn); ctx.lineWidth = 2.4;
                const ln = (pp) => { ctx.beginPath(); pp.forEach((q, k) => { const v = V([q[0], q[1], -CV2H.thick]); k ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]); }); ctx.stroke(); };
                ln([[60, -130], [24, -140], [-14, -152], [-40, -162]]); ln([[-58, -128], [-22, -118], [16, -104], [40, -94]]); ln([[-54, -118], [-34, -86], [-28, -46], [-26, -12]]);
            }
            ctx.fillStyle = lg(ctx, 0, 0, 0, -60, [[0, col(S.dark, 0.25)], [1, col(S.dark, 0)]]); ctx.fillRect(-200, -60, 400, 300);   // into the cuff (V4: the band runs on under the cuff, so a wrist that shows has no edge)
            { const a = V([0, -120, 0]), b = V([0, -225, 0]); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col(S.dark, 0)], [1, col(S.dark, 0.18)]]); ctx.fillRect(-300, -400, 600, 400); }   // the webs between the fingers sit in a little shade
            ctx.restore();
            continue;
        }
        const F = E.F, C = F.C, rad = F.rad;
        const ao = clamp(-F.z / 120) * 0.22, md = F.v[F.v.length - 1], m0 = F.v[1], ang = Math.atan2(md[1] - m0[1], md[0] - m0[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
        const back = F.bv[2] >= 0, c0 = back ? base : mix(base, '#e8a08a', 0.16), cA = mix(c0, S.dark, ao);
        const cx_ = (m0[0] + md[0]) / 2, cy_ = (m0[1] + md[1]) / 2, w_ = rad[2] * 1.1, litSd = (nx * kL) > 0 ? 1 : -1;
        const fillG = lg(ctx, cx_ - nx * w_ * litSd, cy_ - ny * w_ * litSd, cx_ + nx * w_ * litSd, cy_ + ny * w_ * litSd, [[0, col(_dk(cA, 0.22))], [0.5, col(cA)], [0.85, col(_lt(cA, 0.1))], [1, col(_dk(cA, 0.04))]]);
        if (E.z > -40) {   // over the palm: where it overlaps the palm it fades in from its root
            ctx.save(); outsidePalm(); cv2CapsulePath(ctx, C, false); ctx.fillStyle = fillG; ctx.fill(); ctx.restore();
            const r0 = F.v[0], r1 = F.v[F.thumb ? 1 : 0], r2 = F.v[F.thumb ? 2 : 1];
            ctx.save(); palmPath(); ctx.clip(); cv2CapsulePath(ctx, C, false); ctx.fillStyle = lg(ctx, r0[0], r0[1], lerp(r1[0], r2[0], 0.92), lerp(r1[1], r2[1], 0.92), [[0, col(cA, 0)], [1, col(cA, 1)]]); ctx.fill();
            ctx.globalAlpha = 0.55; ctx.fillStyle = fillG; cv2CapsulePath(ctx, C, false); ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, r0[0], r0[1], lerp(r1[0], r2[0], 0.92), lerp(r1[1], r2[1], 0.92), [[0, 'rgba(0,0,0,0)'], [1, col(_dk(cA, 0.1), 0.5)]]); ctx.fillRect(-900, -900, 1800, 1800); ctx.restore(); ctx.restore();
        } else { cv2CapsulePath(ctx, C, false); ctx.fillStyle = fillG; ctx.fill(); }
        ctx.save(); cv2CapsulePath(ctx, C, false); ctx.clip();
        // creases at the middle and end joints (palm side) or soft knuckle wrinkles (back)
        for (let k = 3; k < F.v.length - 1; k++) { const q = F.v[k], a = F.v[k - 1], b2 = F.v[k + 1], ux = b2[0] - a[0], uy = b2[1] - a[1], ul = Math.hypot(ux, uy) || 1, r_ = rad[k] * 0.75;
            if (ul < 6) continue; ctx.strokeStyle = col(_dk(base, 0.4), back ? 0.2 : 0.3); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(q[0] - uy / ul * r_, q[1] + ux / ul * r_); ctx.quadraticCurveTo(q[0] + ux / ul * 3, q[1] + uy / ul * 3, q[0] + uy / ul * r_, q[1] - ux / ul * r_); ctx.stroke(); }
        // the nail on the last phalanx when its back is toward us
        { const bz = F.bv[2]; if (bz > 0.12 && o.nails !== false) { const a = F.v[F.v.length - 2], b2 = F.v[F.v.length - 1], u0 = F.thumb ? 0.4 : 0.46, rr = rad[rad.length - 1];
            const off = rr * 0.5 * Math.sqrt(1 - bz * bz) / Math.max(0.05, Math.hypot(F.bv[0], F.bv[1])), nx0 = lerp(a[0], b2[0], u0) + F.bv[0] * off, ny0 = lerp(a[1], b2[1], u0) + F.bv[1] * off, nx1 = b2[0] + F.bv[0] * off, ny1 = b2[1] + F.bv[1] * off;
            const nl = Math.hypot(nx1 - nx0, ny1 - ny0), na = Math.atan2(ny1 - ny0, nx1 - nx0), nw = rr * 0.74;
            if (nl > 3) { ctx.save(); ctx.translate((nx0 + nx1) / 2, (ny0 + ny1) / 2); ctx.rotate(na); ctx.globalAlpha = clamp(bz * 1.6);
                ctx.fillStyle = col(mix(base, '#f6d6ce', 0.5)); ctx.beginPath(); ctx.roundRect(-nl / 2, -nw, nl, nw * 2, [nw * 0.45, nw, nw, nw * 0.45]); ctx.fill();
                ctx.strokeStyle = col(_dk(base, 0.3), 0.4); ctx.lineWidth = 1.3; ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.ellipse(-nl * 0.02, -nw * 0.32 * kL, nl * 0.26, nw * 0.2, 0, 0, TAU); ctx.fill();
                ctx.restore(); } } }
        ctx.restore();
        // (3) its edges: sides and tip (not the root); a finger tucked behind the palm shows them only beyond it
        ctx.strokeStyle = ink; ctx.lineWidth = lw;
        if (F.z > -40) { cv2CapsulePath(ctx, sides(F, F.thumb ? 0.36 : 0.26), true); ctx.stroke(); }
        else { ctx.save(); outsidePalm(); cv2CapsulePath(ctx, sides(F, 0.2), true); ctx.stroke(); ctx.restore(); }
    }
    // contact points (screen space) for props
    const out = {}; const toScreen = q => { const X = q[0] * s * sz * side, Y = q[1] * s * sz, c = Math.cos(rot), sn = Math.sin(rot); return [x + X * c - Y * sn, y + X * sn + Y * c]; };
    out.tips = fingers.slice(0, 4).map(F => toScreen(F.v[F.v.length - 1])); out.thumbTip = toScreen(fingers[4].v[3]);
    out.pinch = [(out.tips[0][0] + out.thumbTip[0]) / 2, (out.tips[0][1] + out.thumbTip[1]) / 2];
    out.palm = toScreen(V([0, -100, palmN[2] >= 0 ? -CV2H.thick : CV2H.thick])); out.knuckles = [0, 1, 2, 3].map(i => toScreen(V([CV2H.mcp[i][0], CV2H.mcp[i][1], 0])));
    ctx.restore();
    return out;
}
// ---------------------------------------------------------------- arms
// widths are half-widths in face units (a head is ~435): an adult woman's bare arm is ~80 at the deltoid, 58 at the
// elbow, 62 over the forearm muscles and 46 at the wrist; a sleeve adds its own ease. A child's are a little smaller
// and softer (no muscle shapes). Lengths: adult 520 / 450, child 400 / 340.
const CV2_ARM = { adult: { L1: 520, L2: 450, w: [74, 66, 54, 58, 44] }, child: { L1: 420, L2: 360, w: [60, 55, 47, 47, 40] }, man: { L1: 560, L2: 480, w: [88, 78, 62, 68, 50] } };
const CV2_SLEEVE = { knit: 13, pj: 11, blazer: 14, shirt: 8, hoodie: 18, ppe: 22, bare: 0, tee: 0 };
function cv2Ik(sx, sy, wx, wy, L1, L2, bend) {
    const dx = wx - sx, dy = wy - sy, d = Math.max(1, Math.hypot(dx, dy)), dd = Math.min(d, (L1 + L2) * 0.999);
    const a = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1)), base = Math.atan2(dy, dx), ang = base + bend * a;
    return [sx + Math.cos(ang) * L1, sy + Math.sin(ang) * L1];
}
// cvArm2(ctx, sx, sy, wx, wy, s, side, P, Lt, o) -> {sh, el, wr, hand, handArgs}
//   (sx, sy) the shoulder joint, (wx, wy) the wrist; s the character's face scale; side +1 right arm / -1 left;
//   o.bend +1/-1 which way the elbow points; o.elbow [x, y] to place it directly; o.sleeve: 'knit'|'pj'|'blazer'|
//   'shirt'|'hoodie'|'ppe'|'bare'|'tee' (short sleeve); o.col the cloth colour; o.hand: cvHand2 options (pose, roll,
//   pitch...); o.wrist extra wrist bend (radians); o.handRot an absolute hand direction; o.noHand to draw it later
//   with cvHand2(...A.handArgs); o.handFirst (default) draws the hand under the cuff; o.rootFade fades the cloth
//   into the torso at the shoulder.
// cut the loops out of an offset polyline (in place, keeping its length: the loop's points collapse onto the crossing)
function cv2Deloop(P, from = 0) {
    const X = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0]; if (Math.abs(den) < 1e-9) return null;
        const u = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, v = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return (u > 0 && u < 1 && v > 0 && v < 1) ? [a[0] + r[0] * u, a[1] + r[1] * u] : null; };
    for (let i = from; i < P.length - 3; i++) for (let j = Math.min(P.length - 2, i + 16); j >= i + 2; j--) { const x = X(P[i], P[i + 1], P[j], P[j + 1]); if (x) { for (let k = i + 1; k <= j; k++) P[k] = x.slice(); i = j; break; } }
}
function cvArm2(ctx, sx, sy, wx, wy, s, side, P, Lt, o = {}) {
    const kind = o.kind || (P.child ? 'child' : (P.female ? 'adult' : 'man')), A = CV2_ARM[kind], S = P.skin, lx = Lt.x ?? 0.5;
    const sl = o.sleeve || 'knit', ease = o.ease ?? CV2_SLEEVE[sl] ?? 12, cloth = o.col || cvSleeveCol(P);
    let L1 = (o.L1 ?? A.L1) * s, L2 = (o.L2 ?? A.L2) * s; const d = Math.hypot(wx - sx, wy - sy);
    if (d > (L1 + L2) * 0.98) { const g = Math.min(1.12, d / ((L1 + L2) * 0.98)); L1 *= g; L2 *= g; }
    const [ex, ey] = o.elbow || cv2Ik(sx, sy, wx, wy, L1, L2, o.bend ?? 1);
    // the centreline: shoulder -> elbow -> wrist, rounded through the elbow
    const ux1 = ex - sx, uy1 = ey - sy, l1 = Math.hypot(ux1, uy1) || 1, ux2 = wx - ex, uy2 = wy - ey, l2 = Math.hypot(ux2, uy2) || 1;
    const KD = o.dome === false ? 0 : 7, domeH = (o.domeH ?? (kind === 'child' ? 30 : 38)) * s, C = [], U = [], DW = [];
    for (let k = KD; k >= 1; k--) { const f = Math.pow(k / KD, 1.15) * 0.985; C.push([sx - ux1 / l1 * domeH * k / KD, sy - uy1 / l1 * domeH * k / KD]); U.push(0); DW.push(Math.sqrt(1 - f * f)); }
    const N1 = 12 + KD, N2 = 12;
    const round = Math.min(l1, l2) * 0.22;
    const qa = [ex - ux1 / l1 * round, ey - uy1 / l1 * round], qb = [ex + ux2 / l2 * round, ey + uy2 / l2 * round];
    for (let i = 0; i <= N1 - KD; i++) { const u = i / (N1 - KD); C.push([lerp(sx, qa[0], u), lerp(sy, qa[1], u)]); U.push(0.5 * u * (l1 - round) / l1); DW.push(1); }
    for (let i = 1; i <= 6; i++) { const u = i / 6, a = lerp(qa[0], ex, u), b = lerp(ex, qb[0], u), a2 = lerp(qa[1], ey, u), b2 = lerp(ey, qb[1], u); C.push([lerp(a, b, u), lerp(a2, b2, u)]); U.push(0.5 * ((l1 - round) / l1) + u * 0.5 * (round / l1 + round / l2)); DW.push(1); }
    for (let i = 1; i <= N2; i++) { const u = i / N2; C.push([lerp(qb[0], wx, u), lerp(qb[1], wy, u)]); U.push(0.5 + 0.5 * (round / l2 + u * (l2 - round) / l2)); DW.push(1); }
    // which side of the elbow is convex (the point of the elbow) and how much it is bent
    const cross = ux1 * uy2 - uy1 * ux2, bendAmt = clamp(Math.acos(clamp((ux1 * ux2 + uy1 * uy2) / (l1 * l2), -1, 1)) / 2.2), outer = cross > 0 ? -1 : 1;
    // the width profile (u: 0 shoulder, 0.5 elbow, 1 wrist)
    // o.pushed: the sleeve pushed up to just past the elbow (u where it ends), the forearm bare below it
    const pushed = (o.pushed && sl !== 'tee' && sl !== 'bare') ? o.pushed : 0;
    const wU = (u, e = ease) => { const w = A.w; let v;
        if (u < 0.5) { const k = u / 0.5; v = lerp(w[0], w[2], smooth(k)) + (kind === 'child' ? 0 : (w[1] - lerp(w[0], w[2], 0.4)) * Math.sin(clamp(k / 0.8) * Math.PI) * 0.6); }
        else { const k = (u - 0.5) / 0.5; v = k < 0.3 ? lerp(w[2], w[3], smooth(k / 0.3)) : lerp(w[3], w[4], smooth((k - 0.3) / 0.7)); }
        return (v + e * (u < 0.92 ? 1 : 0.7)) * s; };
    const Lp = [], Rp = [];
    for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const u = U[i], el = Math.exp(-Math.pow((u - 0.5) / 0.07, 2)), w = wU(u, pushed && u > pushed - 0.03 ? 0 : ease) * DW[i];
        // at the elbow the convex side keeps its point, the inside of the bend pinches
        const wl = w * (1 + (outer > 0 ? 0.12 : -0.22) * el * bendAmt), wr = w * (1 + (outer < 0 ? 0.12 : -0.22) * el * bendAmt);
        Lp.push([C[i][0] - ty * wl, C[i][1] + tx * wl]); Rp.push([C[i][0] + ty * wr, C[i][1] - tx * wr]); }
    // where the arm bends hard the inside offset line folds back on itself (a loop the rim light would trace): pinch it
    for (const P_ of [Lp, Rp]) cv2Deloop(P_, KD);
    // the sleeve ends a little above the wrist (a long sleeve) or above the elbow (a tee)
    const short = sl === 'tee' || pushed > 0, bare = sl === 'bare', endI = pushed ? Math.max(KD + 2, U.findIndex(v => v >= pushed)) : short ? KD + Math.round((C.length - KD) * 0.32) : C.length - 2;
    const fwdx = ux2 / l2, fwdy = uy2 / l2;
    // ---- the hand (under the cuff)
    const handRot = o.handRot ?? (Math.atan2(fwdy, fwdx) + Math.PI / 2 + (o.wrist || 0) * side);
    const ho = Object.assign({ pose: 'relaxed', child: P.child, size: P.child ? 0.78 : (P.female ? 1 : 1.08) }, o.hand || {});
    const handArgs = [ctx, wx + fwdx * 6 * s, wy + fwdy * 6 * s, s, handRot, side, S, Lt, ho];
    let hand = null; if (o.handFn) hand = o.handFn(ctx, { wx, wy, fwdx, fwdy, el: [ex, ey] }); else if (!o.noHand && o.handFirst !== false) hand = cvHand2(...handArgs);
    // ---- skin (bare forearms, or the arm below a short sleeve)
    const path = (from, to, open) => { ctx.beginPath(); ctx.moveTo(Lp[from][0], Lp[from][1]); for (let i = from + 1; i <= to; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
        if (open === 'sides') { ctx.moveTo(Rp[to][0], Rp[to][1]); } else ctx.lineTo(Rp[to][0], Rp[to][1]);
        for (let i = to - 1; i >= from; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); if (!open) ctx.closePath(); };
    const ink = col(mix(S.dark, '#140804', 0.45), 0.6), lw = 2.4;
    const litN = (() => { const tx = (C[C.length - 1][0] - C[0][0]), ty = (C[C.length - 1][1] - C[0][1]), tl = Math.hypot(tx, ty) || 1; return [-ty / tl, tx / tl]; })();
    // which side of the arm faces the key: by the light's side only (default), or (o.topLit) by a key from above as well,
    // so an arm raised across the body is lit on its upper edge and shaded underneath (not the other way round)
    const litL = o.topLit ? (litN[0] * lx - litN[1] * 0.8) > 0 : (litN[0] * lx) > 0;
    const shadeG = (c, w0) => { if (o.gshade) { const g = o.gshade; return lg(ctx, g.p0[0], g.p0[1], g.p1[0], g.p1[1], cv2Stops(c, 1, g.litR)); }
        const m = C[Math.floor(C.length / 2)], k = litL ? -1 : 1; return lg(ctx, m[0] + litN[0] * w0 * k, m[1] + litN[1] * w0 * k, m[0] - litN[0] * w0 * k, m[1] - litN[1] * w0 * k, [[0, col(_dk(c, 0.3))], [0.55, col(c)], [0.88, col(_lt(c, 0.1))], [1, col(_dk(c, 0.08))]]); };
    // o.shadowClip(ctx): the arm casts a soft shadow onto whatever that clip allows (the torso it lies across)
    if (o.shadowClip) { const k0 = Math.round(C.length * 0.3), off = o.shadowOff || [-(Lt.x ?? 0.5) * 34 * s, 26 * s];
        ctx.save(); o.shadowClip(ctx); ctx.filter = `blur(${Math.max(2, 12 * s)}px)`; ctx.translate(off[0], off[1]); path(k0, C.length - 1); ctx.fillStyle = `rgba(24,12,6,${0.4 * (o.shadowK ?? 1)})`; ctx.fill(); ctx.restore(); }
    if (short || bare) {
        const from = bare ? 0 : Math.max(0, endI - 2), to = C.length - 1;
        ctx.save(); ctx.lineJoin = 'round'; path(from, to, 'sides'); ctx.strokeStyle = ink; ctx.lineWidth = lw * 2; ctx.stroke();
        path(from, to); ctx.fillStyle = shadeG(S.base, A.w[0] * s * 1.3); ctx.fill();
        // the forearm's muscle shading and the elbow
        ctx.save(); path(from, to); ctx.clip(); const e0 = C[N1 + 3];
        ctx.fillStyle = rg(ctx, e0[0], e0[1], 2, 40 * s, [[0, col(S.dark, 0.18 * bendAmt)], [1, col(S.dark, 0)]]); ctx.fillRect(e0[0] - 60 * s, e0[1] - 60 * s, 120 * s, 120 * s);
        ctx.restore(); ctx.restore();
    }
    // ---- the sleeve
    if (!bare) {
        const to = endI, c0 = cloth;
        const fadeRoot = o.rootFade ?? 0, main = ctx;
        let lay = null; if (fadeRoot > 0) { lay = pooled('cvArmLayer', W, H); ctx = lay.getContext('2d'); ctx.setTransform(main.getTransform()); }
        ctx.save(); ctx.lineJoin = 'round';
        // its silhouette (sides only) under the fill
        ctx.strokeStyle = col(_dk(c0, 0.7), 0.55); ctx.lineWidth = lw * 2;
        { const st = Math.max(Math.round(C.length * fadeRoot), o.strokeFrom ?? KD); path(st, to, 'sides'); ctx.stroke(); }
        path(0, to); ctx.fillStyle = shadeG(c0, (A.w[0] + ease) * s * 1.2); ctx.fill();
        ctx.save(); path(0, to); ctx.clip();
        { const sh = litL ? Rp : Lp, aw = (A.w[1] + ease) * s; ctx.save(); ctx.filter = `blur(${Math.max(2, aw * 0.35)}px)`; ctx.strokeStyle = col(_dk(c0, 0.55), 0.3); ctx.lineWidth = aw * 0.7; ctx.lineJoin = 'round';
          ctx.beginPath(); for (let i = KD; i <= to; i++) i > KD ? ctx.lineTo(sh[i][0], sh[i][1]) : ctx.moveTo(sh[i][0], sh[i][1]); ctx.stroke(); ctx.restore(); }
        // folds: radiating from the inside of the elbow when it bends, soft drape lines along the arm
        const eI = N1 + 3, E0 = C[eI], inner = outer > 0 ? Rp : Lp, outerP = outer > 0 ? Lp : Rp;
        ctx.lineCap = 'round';
        ctx.save(); ctx.filter = `blur(${Math.max(1, 3 * s)}px)`;
        for (let k = 0; k < 3; k++) { const fk = bendAmt * (1 - k * 0.22); if (fk < 0.08) continue; const i0 = eI - 2 + k * 2, a = inner[clamp(i0, 0, C.length - 1)], tgtI = clamp(i0 + (k === 1 ? 0 : (k ? 4 : -4)), 0, C.length - 1), b = [lerp(C[tgtI][0], outerP[tgtI][0], 0.35), lerp(C[tgtI][1], outerP[tgtI][1], 0.35)];
            ctx.strokeStyle = col(_dk(c0, 0.6), 0.5 * fk); ctx.lineWidth = (9 - k * 2) * s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(E0[0], E0[1], b[0], b[1]); ctx.stroke();
            ctx.strokeStyle = col(_lt(c0, 0.25), 0.3 * fk); ctx.lineWidth = 5 * s; ctx.beginPath(); const o2 = 9 * s; ctx.moveTo(a[0] + o2 * fwdx, a[1] + o2 * fwdy); ctx.quadraticCurveTo(E0[0] + o2 * fwdx, E0[1] + o2 * fwdy, b[0] + o2 * fwdx, b[1] + o2 * fwdy); ctx.stroke(); }
        ctx.restore();
        { const r = rngFrom((P.seed || 1) * 5 + (side > 0 ? 1 : 2)); for (let k = 0; k < 4; k++) { const i0 = Math.floor(r() * (to - 4)) + 1, v = (r() - 0.5) * 1.2, L = 3 + Math.floor(r() * 4);
            ctx.strokeStyle = col(_dk(c0, 0.5), 0.2); ctx.lineWidth = 3 * s; ctx.beginPath(); for (let i = i0; i < Math.min(to, i0 + L); i++) { const q = [lerp(Lp[i][0], Rp[i][0], 0.5 + v * 0.4), lerp(Lp[i][1], Rp[i][1], 0.5 + v * 0.4)]; i > i0 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); } }
        if (sl === 'knit') {   // knit ribs along the arm and a stitch texture
            for (let k = -6; k <= 6; k++) { const f = 0.5 + k / 14; ctx.strokeStyle = col(_dk(c0, 0.42), 0.26); ctx.lineWidth = 2.6 * s; ctx.beginPath();
                for (let i = 0; i <= to; i++) { const q = [lerp(Lp[i][0], Rp[i][0], f), lerp(Lp[i][1], Rp[i][1], f)]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
                ctx.strokeStyle = col(_lt(c0, 0.28), 0.14); ctx.lineWidth = 1.4 * s; ctx.beginPath(); for (let i = 0; i <= to; i++) { const q = [lerp(Lp[i][0], Rp[i][0], f + 0.02), lerp(Lp[i][1], Rp[i][1], f + 0.02)]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
        } else if (sl === 'pj') { const m = C[Math.floor(C.length / 2)]; cvPrint(ctx, m[0] - 600 * s, m[1] - 600 * s, 1200 * s, 1200 * s, '#fff4c8', P.pjDark || '#6a54a8', (P.seed || 1) + (side > 0 ? 5 : 9), s * 1.0); }
        // the lit edge
        { const lit = litL ? Lp : Rp; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.3 * Math.min(1.4, Lt.rimK ?? 0.6)); ctx.lineWidth = 6 * s; ctx.beginPath(); for (let i = 2; i <= to; i++) i > 2 ? ctx.lineTo(lit[i][0], lit[i][1]) : ctx.moveTo(lit[i][0], lit[i][1]); ctx.stroke(); }
        ctx.restore();
        // a hard bend folds the forearm over the upper arm: one cloth shape would lose the forearm, so where it lies over
        // the upper arm it gets its own edge and a soft shadow on the sleeve beside it
        if (bendAmt > 0.5 && o.overlapEdge !== false) { const eI = N1 + 3, f0 = Math.min(to, eI + 2), k = clamp((bendAmt - 0.5) / 0.3);
            const fore = () => { ctx.beginPath(); ctx.moveTo(Lp[f0][0], Lp[f0][1]); for (let i = f0 + 1; i <= to; i++) ctx.lineTo(Lp[i][0], Lp[i][1]); for (let i = to; i >= f0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
            ctx.save(); path(KD, eI - 2); ctx.clip();
            ctx.save(); ctx.beginPath(); ctx.rect(-6000, -6000, 12000, 12000); ctx.moveTo(Lp[f0][0], Lp[f0][1]); for (let i = f0 + 1; i <= to; i++) ctx.lineTo(Lp[i][0], Lp[i][1]); for (let i = to; i >= f0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ctx.clip('evenodd');
            ctx.filter = `blur(${Math.max(2, 7 * s)}px)`; ctx.strokeStyle = col(_dk(c0, 0.7), 0.4 * k); ctx.lineWidth = 20 * s; fore(); ctx.stroke(); ctx.restore();
            ctx.lineJoin = 'round'; ctx.strokeStyle = col(_dk(c0, 0.72), 0.6 * k); ctx.lineWidth = lw * 1.1; fore(); ctx.stroke(); ctx.restore(); }
        // the cuff: a band at the sleeve's end, its opening a curve that bulges toward the hand; the wrist goes into it
        if (!short) { const a = Lp[to], b = Rp[to], m = C[to], k = 16 * s, tip = [m[0] + fwdx * k, m[1] + fwdy * k], a2 = Lp[to - 2], b2 = Rp[to - 2];
            const band = () => { ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(tip[0] + (a[0] - m[0]) * 0.1, tip[1] + (a[1] - m[1]) * 0.1, b[0], b[1]); ctx.lineTo(b2[0], b2[1]); ctx.quadraticCurveTo(m[0] + fwdx * k * 0.3, m[1] + fwdy * k * 0.3, a2[0], a2[1]); ctx.closePath(); };
            band(); ctx.fillStyle = shadeG(_dk(c0, 0.1), (A.w[4] + ease) * s * 1.2); ctx.fill();
            if (sl === 'knit' || sl === 'pj') { ctx.save(); band(); ctx.clip(); ctx.strokeStyle = col(_dk(c0, 0.5), 0.45); ctx.lineWidth = 2 * s; for (let q = -6; q <= 6; q++) { const f = 0.5 + q / 14; ctx.beginPath(); ctx.moveTo(lerp(a2[0], b2[0], f), lerp(a2[1], b2[1], f)); ctx.lineTo(lerp(a[0], b[0], f) + fwdx * 14 * s, lerp(a[1], b[1], f) + fwdy * 14 * s); ctx.stroke(); } ctx.restore(); }
            ctx.strokeStyle = col(_dk(c0, 0.7), 0.6); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(tip[0], tip[1], b[0], b[1]); ctx.stroke();
            if (sl === 'pj') { ctx.strokeStyle = P.pjDark || '#6a54a8'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(tip[0], tip[1], b[0], b[1]); ctx.stroke(); } }
        else if (pushed) {   // the pushed-up knit bunches in a soft roll round the forearm, just below the elbow
            const i0 = Math.max(KD, to - 3), i1 = Math.min(C.length - 1, to + 2), ww = (A.w[3] + ease * 1.25) * s, ax = C[i1][0] - C[i0][0], ay = C[i1][1] - C[i0][1], al = Math.hypot(ax, ay) || 1, tx = ax / al, ty = ay / al;
            const m0 = C[i0], m1 = C[i1], nX = -ty, nY = tx;
            const rollP = () => { ctx.beginPath(); ctx.moveTo(m0[0] + nX * ww, m0[1] + nY * ww); ctx.quadraticCurveTo((m0[0] + m1[0]) / 2 + nX * ww * 1.12, (m0[1] + m1[1]) / 2 + nY * ww * 1.12, m1[0] + nX * ww * 0.94, m1[1] + nY * ww * 0.94);
                ctx.quadraticCurveTo(m1[0] + tx * 12 * s, m1[1] + ty * 12 * s, m1[0] - nX * ww * 0.94, m1[1] - nY * ww * 0.94); ctx.quadraticCurveTo((m0[0] + m1[0]) / 2 - nX * ww * 1.12, (m0[1] + m1[1]) / 2 - nY * ww * 1.12, m0[0] - nX * ww, m0[1] - nY * ww);
                ctx.quadraticCurveTo(m0[0] - tx * 8 * s, m0[1] - ty * 8 * s, m0[0] + nX * ww, m0[1] + nY * ww); ctx.closePath(); };
            ctx.save(); ctx.filter = `blur(${4 * s}px)`; ctx.fillStyle = col(S.dark, 0.35); ctx.beginPath(); ctx.ellipse(m1[0] + tx * 14 * s, m1[1] + ty * 14 * s, 18 * s, ww * 0.9, Math.atan2(ty, tx), 0, TAU); ctx.fill(); ctx.restore();   // its shadow on the skin
            rollP(); ctx.fillStyle = shadeG(_lt(c0, 0.04), ww * 1.2); ctx.fill();
            ctx.save(); rollP(); ctx.clip(); ctx.lineCap = 'round';
            for (let q = 0; q < 3; q++) { const f = (q + 0.6) / 3.2, c = [lerp(m0[0], m1[0], f), lerp(m0[1], m1[1], f)], wq = ww * (1.05 + 0.06 * Math.sin(q * 2.1));
                ctx.strokeStyle = col(_dk(c0, 0.55), 0.5); ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(c[0] + nX * wq, c[1] + nY * wq); ctx.quadraticCurveTo(c[0] + tx * (8 + q * 2) * s, c[1] + ty * (8 + q * 2) * s, c[0] - nX * wq, c[1] - nY * wq); ctx.stroke();
                ctx.strokeStyle = col(_lt(c0, 0.3), 0.28); ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(c[0] + nX * wq - tx * 5 * s, c[1] + nY * wq - ty * 5 * s); ctx.quadraticCurveTo(c[0] + tx * (3 + q * 2) * s, c[1] + ty * (3 + q * 2) * s, c[0] - nX * wq - tx * 5 * s, c[1] - nY * wq - ty * 5 * s); ctx.stroke(); }
            for (let k = -5; k <= 5; k++) { const f = 0.5 + k / 12; ctx.strokeStyle = col(_dk(c0, 0.42), 0.18); ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(lerp(m0[0] + nX * ww, m0[0] - nX * ww, f), lerp(m0[1] + nY * ww, m0[1] - nY * ww, f)); ctx.lineTo(lerp(m1[0] + nX * ww, m1[0] - nX * ww, f), lerp(m1[1] + nY * ww, m1[1] - nY * ww, f)); ctx.stroke(); }
            ctx.restore(); ctx.strokeStyle = col(_dk(c0, 0.7), 0.6); ctx.lineWidth = lw; rollP(); ctx.stroke(); }
        else { const a = Lp[to], b = Rp[to], m = C[to]; ctx.strokeStyle = col(_dk(c0, 0.7), 0.6); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0] + fwdx * 12 * s, m[1] + fwdy * 12 * s, b[0], b[1]); ctx.stroke(); }
        ctx.restore();
        if (lay) {   // the root dissolves into the torso's cloth (no cap, no seam at the shoulder)
            const a = C[0], b = C[Math.max(2, Math.round(C.length * fadeRoot))]; ctx.save(); ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(0,0,0,1)'], [0.35, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]);
            ctx.beginPath(); const ex_ = 400 * s; ctx.moveTo(a[0] + (a[0] - b[0]) * 3 - litN[0] * ex_, a[1] + (a[1] - b[1]) * 3 - litN[1] * ex_); ctx.lineTo(a[0] + (a[0] - b[0]) * 3 + litN[0] * ex_, a[1] + (a[1] - b[1]) * 3 + litN[1] * ex_); ctx.lineTo(b[0] + litN[0] * ex_, b[1] + litN[1] * ex_); ctx.lineTo(b[0] - litN[0] * ex_, b[1] - litN[1] * ex_); ctx.closePath(); ctx.fill(); ctx.restore();
            ctx = main; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lay, 0, 0); ctx.restore(); }
    }
    if (!o.noHand && o.handFirst === false) hand = cvHand2(...handArgs);
    return { sh: [sx, sy], el: [ex, ey], wr: [wx, wy], hand, handArgs, Lp, Rp, C };
}

// a takeaway cup (paper, kraft sleeve, white lid), centred at (x, y); for a V2 hand to hold (cvHand2 o.only behind/front)
function cv2Cup(ctx, x, y, s, rot, Lt, o = {}) {
    const lx = Lt.x ?? 0.5, w = 74 * s, h = 120 * s, tk = TT_INK;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, '#c8c4bc'], [0.45 + lx * 0.2, '#fbf9f4'], [1, '#bdb8ae']]); ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.5); ctx.lineTo(w * 0.5, -h * 0.5); ctx.lineTo(w * 0.38, h * 0.5); ctx.quadraticCurveTo(0, h * 0.56, -w * 0.38, h * 0.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = tk; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, '#8a6038'], [0.5, '#c0905a'], [1, '#7a5230']]); ctx.beginPath(); ctx.moveTo(-w * 0.47, -h * 0.18); ctx.lineTo(w * 0.47, -h * 0.18); ctx.lineTo(w * 0.42, h * 0.22); ctx.quadraticCurveTo(0, h * 0.27, -w * 0.42, h * 0.22); ctx.closePath(); ctx.fill();   // the kraft sleeve
    ctx.strokeStyle = 'rgba(60,36,16,0.35)'; ctx.lineWidth = 1.4; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * w * 0.13, -h * 0.17); ctx.lineTo(k * w * 0.12, h * 0.22); ctx.stroke(); }   // its corrugation
    if (o.logo !== false) { ctx.fillStyle = 'rgba(255,240,220,0.7)'; ctx.beginPath(); ctx.arc(-w * 0.05, h * 0.02, w * 0.13, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.arc(-w * 0.05, h * 0.02, w * 0.07, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.roundRect(-w * 0.56, -h * 0.62, w * 1.12, h * 0.14, 5 * s); ctx.fill(); ctx.strokeStyle = tk; ctx.lineWidth = 2; ctx.stroke();   // the lid
    ctx.fillStyle = '#e8e6e0'; ctx.beginPath(); ctx.roundRect(-w * 0.4, -h * 0.7, w * 0.8, h * 0.1, 4 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(40,30,20,0.5)'; ctx.beginPath(); ctx.ellipse(w * 0.12, -h * 0.66, w * 0.1, h * 0.018, 0, 0, TAU); ctx.fill();   // the sip hole
    ctx.restore();
}

// ---------------------------------------------------------------- a hand wrapped round a takeaway cup
// cv2CupHold(ctx, x, y, s, rot, side, P, Lt, o) -> {wrist, K}
//   The cup (cv2Cup at (x, y), scale s, tilt rot) held round its sleeve: the palm against the cup's side (side -1 the
//   left side, +1 the right), the back of the hand and its knuckles at that edge, four fingers curling round the front
//   of the cylinder (their backs, knuckle wrinkles and nails toward us), the thumb tucked round the back. o.elbow
//   [x, y] (same space) aims the back of the hand toward the forearm; the returned wrist is where the arm should end.
//   o.size scales the hand (1 a woman's, ~1.08 a man's); o.squeeze 0..1 presses the fingers in; o.geom: no drawing.
function cv2CupHold(ctx, x, y, s, rot, side, P, Lt, o = {}) {
    const w = 74 * s, h = 120 * s, hs = o.size ?? (P.female ? 1 : 1.08), cm = 0.1 * w * hs;   // px per cm of hand
    const rcAt = yy => w * lerp(0.5, 0.38, clamp((yy + h * 0.5) / h));
    const e = 0.07, th0 = -0.22, wrapK = 1.22;
    const FW = [1.62, 1.68, 1.58, 1.36].map(v => v * cm), FL = [9.0, 9.9, 9.3, 7.3].map(v => v * cm), PH = [[0.47, 0.29, 0.24], [0.46, 0.3, 0.24], [0.46, 0.3, 0.24], [0.45, 0.29, 0.26]];
    // the fingers stack down the sleeve, the index on top
    const yTop = -h * 0.17 + (o.gripY || 0) * h, F = []; let yy = yTop;
    for (let k = 0; k < 4; k++) { const r = FW[k] / 2; yy += r; const rc = rcAt(yy) - (o.squeeze || 0) * 0.6 * cm, R = rc + r * 0.92, thT = th0 + FL[k] / R * wrapK;
        F.push({ k, r, yc: yy, R, thT, j: [th0 + FL[k] * PH[k][0] / R * wrapK, th0 + FL[k] * (PH[k][0] + PH[k][1]) / R * wrapK] }); yy += r * 1.02; }
    const K = [-(F[0].R + F[3].R) / 2 * Math.cos(th0) - 0.25 * cm, (F[0].yc + F[3].yc) / 2];   // the knuckles' centre (cup-local, left side)
    // the forearm's direction (cup-local, the hand on the left): toward the elbow, or down and out
    const toLocal = (px, py) => { const dx = px - x, dy = py - y, c = Math.cos(-rot), sn = Math.sin(-rot); let lx_ = dx * c - dy * sn, ly_ = dx * sn + dy * c; if (side > 0) lx_ = -lx_; return [lx_, ly_]; };
    const toShot = (lx_, ly_) => { if (side > 0) lx_ = -lx_; const c = Math.cos(rot), sn = Math.sin(rot); return [x + lx_ * c - ly_ * sn, y + lx_ * sn + ly_ * c]; };
    let dir = [-0.55, 0.84]; if (o.elbow) { const q = toLocal(o.elbow[0], o.elbow[1]), dx = q[0] - K[0], dy = q[1] - K[1], d = Math.hypot(dx, dy) || 1; dir = [dx / d, dy / d]; }
    if (dir[0] > -0.25) { dir[0] = -0.25; const d = Math.hypot(dir[0], dir[1]); dir = [dir[0] / d, dir[1] / d]; }   // the wrist never crosses in front of the cup
    const Lh = 5.6 * cm, Wc = [K[0] + dir[0] * Lh, K[1] + dir[1] * Lh], nrm = [-dir[1], dir[0]];
    const out = { wrist: toShot(Wc[0] - dir[0] * 0.6 * cm, Wc[1] - dir[1] * 0.6 * cm), K: toShot(K[0], K[1]) };
    if (o.geom || !ctx) return out;
    const S = P.skin, base = S.base, lxw = (Lt.x ?? 0.5) * (side > 0 ? -1 : 1), ink = col(mix(S.dark, '#140804', 0.45), 0.62), lw = 2.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (side > 0) ctx.scale(-1, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // o.over: a second pass drawn over the arm (the cup and the hand are nearer the lens than the upper arm), cut
    // off short of the wrist so the cuff from the first pass still wraps it
    if (o.over) { const c0 = [Wc[0] - dir[0] * 1.5 * cm, Wc[1] - dir[1] * 1.5 * cm], big = 4000, tx = -dir[1], ty = dir[0];
        ctx.beginPath(); ctx.moveTo(c0[0] + tx * big, c0[1] + ty * big); ctx.lineTo(c0[0] - tx * big, c0[1] - ty * big); ctx.lineTo(c0[0] - tx * big - dir[0] * big, c0[1] - ty * big - dir[1] * big); ctx.lineTo(c0[0] + tx * big - dir[0] * big, c0[1] + ty * big - dir[1] * big); ctx.closePath(); ctx.clip(); }
    // ---- the thumb, round the back of the cup: only its root shows between the hand and the cup's edge
    { const a = [K[0] - 1.0 * cm, F[0].yc - F[0].r * 0.6], b = [K[0] + 0.4 * cm, F[0].yc - F[0].r * 2.0], c2 = [K[0] + 3.5 * cm, F[0].yc - F[0].r * 2.1];
      ctx.strokeStyle = ink; ctx.lineWidth = 1.9 * cm + lw * 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c2[0], c2[1]); ctx.stroke();
      ctx.strokeStyle = col(_dk(base, 0.12)); ctx.lineWidth = 1.9 * cm; ctx.stroke(); }
    // ---- the cup
    ctx.save(); if (side > 0) ctx.scale(-1, 1); cv2Cup(ctx, 0, 0, s, 0, Lt, o.cup || {}); ctx.restore();
    // the fingers ride a little diagonal round the cylinder (each its own way), tapering to soft pads
    const Y = (f, th) => f.yc + e * f.R * Math.sin(th) + f.dg * (th - th0) * f.r;
    const PQ = (f, th) => [-f.R * Math.cos(th), Y(f, th)], rAt = (f, th) => f.r * lerp(1, 0.84, clamp((th - th0) / (f.thT - th0)));
    F.forEach((f, k) => { f.dg = [0.18, 0.26, 0.34, 0.46][k] + (o.dg || 0); });
    // their shadow on the sleeve
    ctx.save(); ctx.beginPath(); ctx.rect(-w * 0.5, -h * 0.5, w, h); ctx.clip(); ctx.filter = `blur(${2.5 * s}px)`; ctx.fillStyle = 'rgba(40,20,8,0.3)';
    for (const f of F) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const th = lerp(0, f.thT, i / 12), q = PQ(f, th); ctx.lineTo(q[0] + 3 * s, q[1] + rAt(f, th) * 0.6); }
        for (let i = 12; i >= 0; i--) { const th = lerp(0, f.thT, i / 12), q = PQ(f, th); ctx.lineTo(q[0] + 3 * s, q[1] + rAt(f, th) * 1.35); } ctx.fill(); }
    ctx.restore();
    const band = (f, a0, a1, k = 1, tipK = 1) => { const n = 16; ctx.beginPath(); for (let i = 0; i <= n; i++) { const th = lerp(a0, a1, i / n), q = PQ(f, th); ctx.lineTo(q[0], q[1] - rAt(f, th) * k); }
        const qt = PQ(f, a1), rt = rAt(f, a1) * k, sx = Math.max(0.55, Math.sin(a1)) * tipK; ctx.ellipse(qt[0], qt[1], rt * sx, rt, 0, -Math.PI / 2, Math.PI / 2, false);
        for (let i = n; i >= 0; i--) { const th = lerp(a0, a1, i / n), q = PQ(f, th); ctx.lineTo(q[0], q[1] + rAt(f, th) * k); } ctx.closePath(); };
    const xL = -w * 0.5 - 3 * cm, xR = w * 0.5, a0 = -0.05;
    for (let k = 3; k >= 0; k--) { const f = F[k], c0 = mix(base, '#e8a08a', 0.05);
        band(f, a0, f.thT); ctx.strokeStyle = ink; ctx.lineWidth = lw * 2; ctx.stroke();
        const qm = PQ(f, f.thT * 0.5); ctx.fillStyle = lg(ctx, 0, qm[1] - f.r, 0, qm[1] + f.r, [[0, col(_lt(c0, 0.12))], [0.3, col(c0)], [0.78, col(_dk(c0, 0.14))], [1, col(_dk(c0, 0.3))]]); ctx.fill();
        ctx.save(); band(f, a0, f.thT); ctx.clip();
        const tx = PQ(f, f.thT)[0]; ctx.fillStyle = lg(ctx, xL, 0, Math.max(tx + f.r, xL + 1), 0, lxw < 0 ? [[0, 'rgba(255,240,220,0.1)'], [0.55, 'rgba(0,0,0,0)'], [1, col(S.dark, 0.3)]] : [[0, col(S.dark, 0.18)], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,240,220,0.12)']]);
        ctx.fillRect(xL - 50, qm[1] - f.r * 3, xR - xL + 200, f.r * 6);
        // the finger above shades this one's top (they press together)
        if (k > 0) { ctx.fillStyle = lg(ctx, 0, qm[1] - f.r, 0, qm[1] - f.r * 0.35, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.fillRect(xL - 50, qm[1] - f.r * 3, xR - xL + 200, f.r * 3); }
        // the knuckle wrinkles at the two finger joints, a soft light on each knuckle
        for (const jt of f.j) { const q = PQ(f, jt), sq = Math.max(0.3, Math.sin(jt)), rr = rAt(f, jt);
            ctx.fillStyle = rg(ctx, q[0], q[1] - rr * 0.25, 1, rr * 0.9, [[0, col(_lt(base, 0.14), 0.4)], [1, col(base, 0)]]); ellipse(ctx, q[0], q[1] - rr * 0.25, rr * 0.9 * sq, rr * 0.65); ctx.fill();
            ctx.strokeStyle = col(_dk(base, 0.4), 0.3); ctx.lineWidth = 1.2; for (const dx of [-0.2, 0.06]) { ctx.beginPath(); ctx.moveTo(q[0] + dx * rr * sq, q[1] - rr * 0.5); ctx.quadraticCurveTo(q[0] + (dx + 0.14) * rr * sq, q[1] - rr * 0.05, q[0] + dx * rr * sq, q[1] + rr * 0.35); ctx.stroke(); } }
        // the nail on the last joint, toward us: small, the same warm tone, a pale free edge and a glint
        { const tl = (FL[k] * PH[k][2]) / f.R * wrapK, n0 = f.thT - tl * 0.55, n1 = f.thT - tl * 0.03;
          if (Math.sin(n1) > 0.05) { ctx.save(); ctx.globalAlpha = clamp(Math.sin((n0 + n1) / 2) * 1.4) * 0.9; band(f, n0, n1, 0.56, 0.8); ctx.fillStyle = col(mix(base, '#f2cfc4', 0.32)); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.32), 0.4); ctx.lineWidth = 1.1; ctx.stroke();
            const qe = PQ(f, n1 - (n1 - n0) * 0.12); ctx.fillStyle = col(_lt(base, 0.28), 0.5); ellipse(ctx, qe[0], qe[1], f.r * 0.22 * Math.sin(n1), f.r * 0.42); ctx.fill();
            const qn = PQ(f, lerp(n0, n1, 0.42)); ctx.fillStyle = 'rgba(255,255,255,0.38)'; ellipse(ctx, qn[0], qn[1] - f.r * 0.22, f.r * 0.34 * Math.sin(n1), f.r * 0.1); ctx.fill(); ctx.restore(); } }
        ctx.restore();
        ctx.strokeStyle = ink; ctx.lineWidth = lw; band(f, a0, f.thT); ctx.stroke();
    }
    // ---- the back of the hand: smooth knuckle bumps at the cup's edge, the back running down to the wrist
    { const kn = F.map(f => PQ(f, th0 + 0.12)), top = [kn[0][0] - 0.1 * cm, kn[0][1] - F[0].r * 1.0], bot = [kn[3][0] + 0.2 * cm, kn[3][1] + F[3].r * 0.95];
      const ww = 2.8 * cm, up = nrm[1] < 0 ? 1 : -1, wT = [Wc[0] + nrm[0] * ww * up, Wc[1] + nrm[1] * ww * up], wB = [2 * Wc[0] - wT[0], 2 * Wc[1] - wT[1]];
      const thenar = [lerp(top[0], wT[0], 0.42) - 1.1 * cm, lerp(top[1], wT[1], 0.42) - 0.4 * cm], hyp = [lerp(bot[0], wB[0], 0.45) + 0.2 * cm, lerp(bot[1], wB[1], 0.45) + 0.6 * cm];
      const edge = []; for (let k = 0; k < 4; k++) { const q = kn[k], r = F[k].r; edge.push([q[0] + 0.62 * cm, q[1] - r * 0.15]); if (k < 3) edge.push([lerp(q[0], kn[k + 1][0], 0.5) + 0.38 * cm, lerp(q[1], kn[k + 1][1], 0.5) + (F[k].r - F[k + 1].r) * 0.5]); }
      const outline = [top].concat(edge, [bot, hyp, wB, wT, thenar]);
      const back = () => smoothPath(ctx, outline, true, 0.55);
      back(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 2; ctx.stroke();
      ctx.fillStyle = lg(ctx, K[0] - 3.5 * cm, 0, K[0] + 0.8 * cm, 0, lxw < 0 ? [[0, col(_lt(base, 0.08))], [0.6, col(base)], [1, col(_dk(base, 0.1))]] : [[0, col(_dk(base, 0.2))], [0.65, col(base)], [1, col(_lt(base, 0.05))]]); ctx.fill();
      ctx.save(); back(); ctx.clip();
      ctx.fillStyle = lg(ctx, 0, top[1], 0, bot[1] + 1.5 * cm, [[0, 'rgba(255,240,220,0.08)'], [0.6, 'rgba(0,0,0,0)'], [1, col(S.dark, 0.25)]]); ctx.fillRect(-w * 2, -h, w * 4, h * 2);   // rounder: the little-finger side turns under
      for (let k = 0; k < 4; k++) { const q = kn[k]; ctx.fillStyle = rg(ctx, q[0] + 0.25 * cm, q[1] - F[k].r * 0.25, 1, F[k].r * 1.15, [[0, col(_lt(base, 0.2), 0.45)], [1, col(base, 0)]]); ellipse(ctx, q[0] + 0.25 * cm, q[1] - F[k].r * 0.25, F[k].r * 1.1, F[k].r * 0.9); ctx.fill();
          ctx.strokeStyle = col(_lt(base, 0.12), 0.2); ctx.lineWidth = 0.5 * cm; ctx.beginPath(); ctx.moveTo(q[0] - 0.3 * cm, q[1]); ctx.quadraticCurveTo(lerp(q[0], Wc[0], 0.4) - 0.2 * cm, lerp(q[1], Wc[1], 0.4), lerp(q[0], Wc[0], 0.8), lerp(q[1], Wc[1], 0.8)); ctx.stroke(); }
      ctx.fillStyle = lg(ctx, Wc[0] + dir[0] * 0.4 * cm, Wc[1] + dir[1] * 0.4 * cm, Wc[0] - dir[0] * 2.4 * cm, Wc[1] - dir[1] * 2.4 * cm, [[0, col(S.dark, 0.38)], [1, col(S.dark, 0)]]); ctx.fillRect(-w * 2, -h, w * 4, h * 2);   // into the cuff
      ctx.restore();
      ctx.strokeStyle = col(_dk(base, 0.3), 0.3); ctx.lineWidth = 1.3; for (let k = 1; k < 4; k++) { const q = kn[k], r = F[k].r; ctx.beginPath(); ctx.moveTo(q[0] + 0.7 * cm, q[1] - r * 0.98); ctx.lineTo(q[0] + 1.6 * cm, q[1] - r * 0.98 + 0.1 * cm); ctx.stroke(); } }
    ctx.restore();
    return out;
}
