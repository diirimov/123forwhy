// ============================================================================
// ALZHEIMER'S V3 · a hand posed in 3D, drawn in the film's 2D hand style (skin capsules with a warm shadow edge and
// one ink outline, nails, knuckles). It is built to hold the music box's winding key the way such a key is held: the
// bow pinched between the thumb's pad and the side of the curled forefinger (a key pinch), the key's shaft running
// on out of the fist. Because every joint is a 3D point, the contact is exact in every frame and from any camera: the
// hand turns with the key about its shaft, lets go, swings back and takes hold again.
//
// Hand-local axes (a right hand): f toward the fingers, r toward the thumb, d out of the back of the hand (cm).
// ============================================================================
'use strict';
const AZH3 = {
    F: [{ m: [8.3, 2.3, 0.3], s: 0.06, L: [4.0, 2.4, 1.9], R: [0.84, 0.76, 0.68, 0.6] },     // fore
        { m: [8.6, 0.6, 0.4], s: 0.0, L: [4.5, 2.8, 2.0], R: [0.88, 0.8, 0.72, 0.62] },       // middle
        { m: [8.1, -1.1, 0.3], s: -0.06, L: [4.2, 2.6, 1.95], R: [0.82, 0.74, 0.66, 0.58] },  // ring
        { m: [7.3, -2.6, 0.05], s: -0.14, L: [3.4, 2.0, 1.75], R: [0.72, 0.64, 0.58, 0.5] }], // little
    T: { cmc: [1.9, 2.1, -0.9], L: [4.4, 3.0, 2.5], R: [1.25, 1.0, 0.92, 0.8] },
    palm: [[0.3, 2.0, -0.1, 1.3], [0.3, -2.1, -0.1, 1.3], [4.6, 2.5, -0.3, 1.2], [4.6, -2.6, -0.25, 1.15], [8.3, 2.3, 0.3, 0.92], [8.6, 0.6, 0.4, 0.96], [8.1, -1.1, 0.3, 0.9], [7.3, -2.6, 0.05, 0.8]],
    pinch: { fl: [[0.95, 1.3, 0.45], [1.25, 1.45, 0.7], [1.3, 1.5, 0.7], [1.35, 1.45, 0.65]], at: 0.85, up: 1.4, vp: 1.0, X: [-1, 0, 0.12], Tp: [0.12, 0, 1] },
};
const h3 = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cr: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };
// a finger: joints from the knuckle, each flexion bending toward the palm (-d) in the finger's own plane
function azh3Finger(f, ang) {
    const d0 = [Math.cos(f.s), Math.sin(f.s), 0], dir = a => [Math.cos(a) * d0[0], Math.cos(a) * d0[1], -Math.sin(a)];
    let p = f.m.slice(), a = 0; const J = [p], A = [];
    for (let i = 0; i < 3; i++) { a += ang[i]; A.push(a); p = h3.add(p, dir(a), f.L[i]); J.push(p); }
    return { J, A, rad: [-Math.sin(f.s), Math.cos(f.s), 0], dor: a => [Math.sin(a) * d0[0], Math.sin(a) * d0[1], Math.cos(a)] };
}
// the key pinch, in hand-local space: the finger joints, the thumb reaching the bow's far face, and the key's own frame
// (o: the shaft's root at the box side, X: along the shaft out of the box, T: along the wings, N: the bow's normal)
// open 0..1 lifts the thumb off and eases the fingers (letting go)
function azh3Pinch(open = 0) {
    const Q = AZH3.pinch, fl = Q.fl.map((a, i) => i === 0 ? [a[0] - 0.12 * open, a[1] - 0.22 * open, a[2] - 0.1 * open] : [a[0] - 0.08 * open, a[1] - 0.12 * open, a[2]]);
    const fingers = AZH3.F.map((f, i) => azh3Finger(f, fl[i]));
    // the bow's contact: the forefinger's radial side, near its last joint (computed on the CLOSED pose, so the key's frame
    // does not move while the hand opens)
    const F0 = azh3Finger(AZH3.F[0], Q.fl[0]), J = F0.J, rr = lerp(AZH3.F[0].R[1], AZH3.F[0].R[2], Q.at);
    const Ci = h3.add(h3.lerp(J[1], J[2], Q.at), F0.rad, rr), N = F0.rad;
    const pr = (v, n) => h3.nm(h3.sub(v, [n[0] * h3.dot(v, n), n[1] * h3.dot(v, n), n[2] * h3.dot(v, n)]));
    const X = pr(Q.X, N); let T = pr(Q.Tp, N); T = h3.nm(h3.sub(T, [X[0] * h3.dot(T, X), X[1] * h3.dot(T, X), X[2] * h3.dot(T, X)]));
    const bt = AZB3.bowT, mid = h3.add(Ci, N, bt / 2);
    const root = h3.add(h3.add(mid, X, -Q.up * AZB3.bs), T, -Q.vp * AZB3.bs), o = h3.add(root, X, -AZB3.ks);
    // the thumb: its pad on the bow's other face, lying along it, pointing away from its base; the knuckle where the two
    // bones from the base and from the pad meet, bulging out toward the palm side
    const Th = AZH3.T, Ct = h3.add(mid, N, bt / 2 + 0.02 + 1.1 * open), pc = h3.add(Ct, N, Th.R[2]);
    const dd = pr(h3.sub(pc, Th.cmc), N), ip = h3.add(pc, dd, -0.55 * Th.L[2]), tip = h3.add(pc, dd, 0.45 * Th.L[2] - 0.15 * open);
    const c = Math.hypot(...h3.sub(ip, Th.cmc)), u = h3.nm(h3.sub(ip, Th.cmc)), Lm = Th.L[0], L2 = Th.L[1];
    let mcp; if (c >= Lm + L2 - 1e-3) mcp = h3.add(Th.cmc, u, Lm * c / (Lm + L2)); else { const a = (Lm * Lm - L2 * L2 + c * c) / (2 * c), h = Math.sqrt(Math.max(0, Lm * Lm - a * a)), pref = h3.nm([0.2, 0.75, -0.35]), w = pr(pref, u); mcp = h3.add(h3.add(Th.cmc, u, a), w, h); }
    return { fingers, thumb: [Th.cmc, mcp, ip, tip], key: { o, X, T, N, root, mid } };
}
// hand-local -> world: the key frame in hand space is laid onto the key's frame in the world (a rotation, so a right
// hand stays a right hand). off: extra { x (along the shaft), n (along the bow normal), ang (turn about the shaft) }
function azh3Xf(H, KF, off = {}) {
    const k = H.key, a = KF.ang + (off.ang || 0), Tw = [0, Math.cos(a), -Math.sin(a)], Nw = [0, Math.sin(a), Math.cos(a)], Xw = [1, 0, 0];
    const Nl = h3.cr(k.X, k.T);   // the third local axis, right-handed
    const sh = h3.add(h3.add([0, 0, 0], Xw, off.x || 0), Nw, off.n || 0), o = KF.o;
    return p => { const q = h3.sub(p, k.o), x = h3.dot(q, k.X), y = h3.dot(q, k.T), z = h3.dot(q, Nl);
        return [o[0] + Xw[0] * x + Tw[0] * y + Nw[0] * z + sh[0], o[1] + Xw[1] * x + Tw[1] * y + Nw[1] * z + sh[1], o[2] + Xw[2] * x + Tw[2] * y + Nw[2] * z + sh[2]]; };
}
function azh3Dir(H, KF, off = {}) { const f = azh3Xf(H, KF, off), z = f([0, 0, 0]); return d => h3.sub(f(d), z); }
// ---------------------------------------------------------------- drawing
// o: { V, H (azh3Pinch), KF (key frame), off, skin, knit, elbow (world point the forearm comes from), light [sx, sy] (screen),
//      layer: 'far' | 'near' | 'all' (relative to the bow's plane), blur }
function azh3Draw(ctx, o) {
    const V = o.V, H = o.H, X = azh3Xf(H, o.KF, o.off), D = azh3Dir(H, o.KF, o.off), S = o.skin || AZ_SKIN.dtr;
    const ink = 'rgba(96,52,40,0.85)', inkW = Math.max(1.2, V.s * 0.028), Wg = { skin: S, light: o.light || [-0.55, -0.83], young: true, ink, inkW, knit: o.knit || AZ_DTR.knit };
    // the bow's plane (in the world, at the key's own angle) and the side the camera sees
    const KF = o.KF, kn = KF.N, kmid = h3.add(KF.o, [1, 0, 0], AZB3.ks + 1), camSide = V.nz(kn) >= 0 ? 1 : -1;
    const side = p => (h3.dot(h3.sub(p, kmid), kn) >= 0 ? 1 : -1) * camSide;   // +1: on the camera's side of the bow
    const P = p => V.P(p), dorW = D([0, 0, 1]), radW = D([0, 1, 0]);
    const dorVis = V.nz(dorW), units = [];
    // forearm and sleeve: from the elbow (fixed in the room) to the wrist
    const wr = X([0, 0, 0]), elbow = o.elbow || h3.add(wr, D([-1, 0, -0.05]), 24);
    units.push({ c: h3.lerp(wr, elbow, 0.5), z: -1e5, draw: c => {
        const A = P(elbow), Bq = P(wr), fr = 2.45 * Bq[3];
        c.fillStyle = ink; b5Cap(c, A[0], A[1], fr * 1.12, Bq[0], Bq[1], fr * 0.95, inkW); c.fill();
        azGripSeg(c, Wg, A, Bq, fr * 1.12, fr * 0.95);
        azKnitSleeve(c, Object.assign({}, Wg, { knit: Wg.knit }), [A[0], A[1]], [lerp(A[0], Bq[0], 0.93), lerp(A[1], Bq[1], 0.93)], fr * 1.05);
    } });
    // the body of the hand: one hull through the wrist, the heel of the hand (hypothenar), the ball of the thumb
    // (thenar, along the thumb's own long bone, so the thumb grows out of the hand instead of being stuck on) and the
    // knuckle row; it narrows to the wrist the way a hand does and meets the forearm at the same width
    const Tm = H.thumb, bodyL = [[[0.1, 1.45, -0.15], 1.2], [[0.1, -1.45, -0.15], 1.15], [[3.6, -2.55, -0.35], 1.1], [[6.2, -2.75, -0.1], 0.95],
        [h3.lerp(Tm[0], Tm[1], 0.12), 1.45], [h3.lerp(Tm[0], Tm[1], 0.45), 1.3], [h3.lerp(Tm[0], Tm[1], 0.8), 1.05], [[4.2, 1.6, -0.75], 1.15],
        ...AZH3.F.map(f => [[f.m[0] - 0.35, f.m[1], f.m[2] - 0.12], f.R[0] * 1.08])];
    const bodyW = bodyL.map(([q, r]) => [X(q), r]);
    units.push({ c: X([4.5, 0, 0]), palm: true, draw: c => {
        const pts = []; for (const [p, r] of bodyW) { const s = P(p), R = r * s[3]; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; pts.push([s[0] + Math.cos(a) * R, s[1] + Math.sin(a) * R]); } }
        const hull = azbHull(pts), kn = AZH3.F.map((f, i) => { const q = P(X([f.m[0], f.m[1], f.m[2] + 0.3])); return [q, f.R[0] * 0.95 * q[3]]; });
        c.save(); c.lineJoin = 'round';
        c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = inkW * 2; azbPoly(c, hull); c.stroke(); c.fill();
        c.fillStyle = S.base; azbPoly(c, hull); c.fill(); azbPoly(c, hull); c.clip();
        // form: light from the lamp's side, the turned-away edge in warm shade, and a broad soft sheen on the back
        // of the hand (no hard highlight: skin, not plastic)
        const up = dorVis >= 0 ? 1 : -1, cc = P(X([4.2, 0.1, 1.2 * up])), ex = P(X([4.2, -3.2, 0])), R = Math.hypot(ex[0] - cc[0], ex[1] - cc[1]) * 1.3 + 4;
        c.fillStyle = rg(c, cc[0] + Wg.light[0] * R * 0.3, cc[1] + Wg.light[1] * R * 0.3, 1, R, [[0, col(S.light, 0.5)], [0.4, col(S.light, 0.14)], [0.72, col(S.dark, 0.1)], [1, col(S.dark, 0.38)]]); c.fillRect(-1e4, -1e4, 2e4, 2e4);
        // toward the wrist the hand rounds into the forearm: a soft fall-off
        const w0 = P(X([-0.4, 0, 0])), w1 = P(X([2.6, 0, 0]));
        c.fillStyle = lg(c, w0[0], w0[1], w1[0], w1[1], [[0, col(S.dark, 0.2)], [1, col(S.dark, 0)]]); c.fillRect(-1e4, -1e4, 2e4, 2e4);
        // warm translucency on the outline (thin skin glows)
        c.strokeStyle = col('#e46a58', 0.14); c.lineWidth = 0.5 * P(X([4, 0, 0]))[3]; azbPoly(c, hull); c.stroke();
        if (dorVis > 0.1) {   // the back of the hand: the metacarpals as faint long swellings, the knuckles as soft bumps
            c.globalAlpha = clamp((dorVis - 0.1) / 0.4);
            for (const f of AZH3.F) { const a = P(X([2.2, f.m[1] * 0.45, 1.0])), b = P(X([f.m[0] - 0.8, f.m[1], f.m[2] + 0.95]));
                c.strokeStyle = col(S.light, 0.07); c.lineWidth = Math.max(1, 0.5 * a[3]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
            for (let i = 0; i < 3; i++) { const A = AZH3.F[i].m, Bm = AZH3.F[i + 1].m, m = [(A[0] + Bm[0]) / 2, (A[1] + Bm[1]) / 2, (A[2] + Bm[2]) / 2], a = P(X([m[0] - 1.4, m[1], m[2] + 0.7])), b = P(X([m[0] + 0.3, m[1], m[2] + 0.45]));
                c.strokeStyle = col(S.dark, 0.08); c.lineWidth = Math.max(1, 0.4 * a[3]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
            for (const [q, r] of kn) { c.fillStyle = rg(c, q[0] + Wg.light[0] * r * 0.3, q[1] + Wg.light[1] * r * 0.3, 0, r * 1.1, [[0, col(S.light, 0.22)], [1, col(S.light, 0)]]); c.beginPath(); c.arc(q[0], q[1], r * 1.1, 0, TAU); c.fill(); }
            c.globalAlpha = 1; }
        else {   // the palm: the creases of a closed hand
            c.globalAlpha = clamp((-dorVis - 0.1) / 0.4); const a = P(X([5.5, 2.4, -1.2])), m = P(X([4.6, 0, -1.3])), b = P(X([7.4, -2.6, -1.0]));
            c.strokeStyle = col(S.dark, 0.3); c.lineWidth = Math.max(1, 0.12 * a[3]); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke();
            const t0 = P(h3.lerp(Tm[0], Tm[1], 0.2)), t1 = P(X([5.2, 1.2, -1.3])), t2 = P(X([1.2, 0.2, -1.2]));
            c.beginPath(); c.moveTo(t1[0], t1[1]); c.quadraticCurveTo(t0[0], t0[1], t2[0], t2[1]); c.stroke(); c.globalAlpha = 1; }
        c.restore();
    } });
    // the fingers and the thumb: chains of tapered capsules, outlined as one; each finger is two units (the bone off the
    // knuckle, then the two bent ones), so a fist seen from the back shows its knuckles and hides its curled tips
    const chain = (J, R, nailN, k0, k1, isThumb) => c => {
        const Sq = J.map(P), r = R.map((x, i) => x * Sq[i][3]);
        c.fillStyle = ink; for (let i = k0; i < k1; i++) { b5Cap(c, Sq[i][0], Sq[i][1], r[i], Sq[i + 1][0], Sq[i + 1][1], r[i + 1], inkW); c.fill(); }
        for (let i = k0; i < k1; i++) azGripSeg(c, Wg, Sq[i], Sq[i + 1], r[i], r[i + 1], { along: i === 0 ? [isThumb ? 0.1 : 0.25, 0] : [0.06, 0.12] });
        for (let i = Math.max(1, k0); i < Math.min(3, k1 + 1); i++) { const vis = V.nz(nailN(i)); if (vis < 0.15) continue; const q = P(h3.add(J[i], nailN(i), R[i] * 0.85)), ax = Sq[i + 1][0] - Sq[i - 1][0], ay = Sq[i + 1][1] - Sq[i - 1][1];
            c.strokeStyle = col(S.dark, 0.32 * clamp(vis * 2)); c.lineWidth = Math.max(0.8, 0.07 * q[3]); c.beginPath(); c.ellipse(q[0], q[1], r[i] * 0.5, r[i] * 0.18, Math.atan2(ay, ax) + Math.PI / 2, 0.3, Math.PI - 0.3); c.stroke(); }
        if (k1 < 3) return;
        const nN = nailN(3), vis = V.nz(nN); if (vis > 0.04) {
            const nd = h3.nm(h3.sub(J[3], J[2])), side_ = h3.nm(h3.cr(nd, nN)), cen = h3.add(h3.lerp(J[2], J[3], 0.66), nN, R[3] * 0.95), L3 = Math.hypot(...h3.sub(J[3], J[2]));
            const q0 = P(cen), qa = P(h3.add(cen, nd, L3 * 0.24)), qb = P(h3.add(cen, side_, R[3] * (isThumb ? 0.66 : 0.6)));
            c.save(); c.globalAlpha = clamp(vis / 0.2); c.setTransform(c.getTransform().multiply(new DOMMatrix([qa[0] - q0[0], qa[1] - q0[1], qb[0] - q0[0], qb[1] - q0[1], q0[0], q0[1]])));
            c.fillStyle = '#f7dcd2'; c.beginPath(); c.roundRect(-1, -1, 2, 2, 0.8); c.fill(); c.lineWidth = 0.08; c.strokeStyle = col(S.dark, 0.5); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-0.15, -0.3, 0.45, 0.16, 0, 0, TAU); c.fill(); c.restore(); }
    };
    H.fingers.forEach((F, i) => { const Jw = F.J.map(X), R = AZH3.F[i].R, nN = k => D(F.dor(k === 3 ? F.A[2] : (F.A[k - 1] + F.A[k]) / 2));
        units.push({ c: h3.lerp(Jw[0], Jw[1], 0.5), draw: chain(Jw, R, nN, 0, 1, false) });
        units.push({ c: h3.lerp(Jw[1], Jw[3], 0.4), draw: chain(Jw, R, nN, 1, 3, false) }); });
    { const Jw = H.thumb.map(X), Nl = h3.cr(H.key.X, H.key.T), nN = () => D(Nl);
      units.push({ c: h3.lerp(Jw[0], Jw[1], 0.55), draw: chain(Jw, AZH3.T.R, nN, 0, 1, true) });
      units.push({ c: h3.lerp(Jw[1], Jw[3], 0.5), draw: chain(Jw, AZH3.T.R, nN, 1, 3, true) }); }
    // order: the arm first; the rest by depth (the palm by its surface that faces us)
    const arm = units[0], rest = units.slice(1).map(u => [V.P(u.palm ? X([4.5, 0, dorVis >= 0 ? 1.0 : -1.2]) : u.c)[2], u]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.blur) ctx.filter = `blur(${o.blur.toFixed(2)}px)`;
    for (const u of [arm, ...rest]) { const sd = u === arm ? -1 : side(u.c); if (o.layer === 'far' && sd > 0) continue; if (o.layer === 'near' && sd < 0) continue; u.draw(ctx); }
    ctx.restore();
}
