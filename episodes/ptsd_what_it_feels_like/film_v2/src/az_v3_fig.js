// ============================================================================
// ALZHEIMER'S V3 · whole figures that stand on the floor. A small 3D rig (cm, world: X right, Y up, Z toward the lens)
// drawn in the film's 2D style: every limb is a contour built from its cross-sections (the shin's straight front, the
// calf swelling behind, the ankle bones), the knee is a real two-bone joint, the shoe is a solid that rests on the
// floor (or on her mother's shoes), the skirt is a bell of panels that the knees push and that swings behind the hips,
// the torso is lofted through rings, the head and hair are solids. Seen from any side, so the same rig serves the
// kitchen dance (side view), the hallway (from behind) and the last dance.
// ============================================================================
'use strict';
const AZF_UP = [0, 1, 0];
// ---------------------------------------------------------------- views
// orthographic: world -> [sx, sy, depth (toward the lens +), px per cm]; el: the lens looks down by el
function azfOrtho(o) { const s = o.s, ce = Math.cos(o.el || 0), se = Math.sin(o.el || 0);
    return { s, el: o.el || 0, P: p => [o.x + s * p[0], o.y - s * (p[1] * ce - p[2] * se), p[2] * ce + p[1] * se, s], dz: d => d[2] * ce + d[1] * se }; }
// perspective: a lens at cam, looking along -Z, tilted down by el; f in px; (cx, cy) the screen centre
function azfPersp(o) { const ce = Math.cos(o.el || 0), se = Math.sin(o.el || 0), C = o.cam;
    const P = p => { const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2], y2 = y * ce - z * se, d = -(y * se + z * ce); return [o.cx + o.f * x / d, o.cy - o.f * y2 / d, -d, o.f / d]; };
    return { s: o.f / (o.d0 || 200), el: o.el || 0, P, dz: d => d[1] * se + d[2] * ce }; }
function azfD(V, p, d, k = 1) { const a = V.P(h3.add(p, d, -0.5 * k)), b = V.P(h3.add(p, d, 0.5 * k)); return [(b[0] - a[0]) / k, (b[1] - a[1]) / k]; }
// a figure's frame: root on the floor, heading h (0 faces the lens, PI/2 faces screen right)
function azfFrame(root, h) { const f = [Math.sin(h), 0, Math.cos(h)], l = [Math.cos(h), 0, -Math.sin(h)];
    return { root, h, f, l, W: (a, u, b) => [root[0] + f[0] * a + l[0] * b, root[1] + u, root[2] + f[2] * a + l[2] * b] }; }
// piecewise-smooth knots [[t, v]...]
function azfK(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], u * u * (3 - 2 * u)); } return K[K.length - 1][1]; }
// ---------------------------------------------------------------- bodies (cm)
const AZF_BODY = {
    young: { thigh: 41, shin: 39.5, ankH: 6.8, footL: 23.5, footW: 8.4, hipW: 8.4, leg: 1.0, calf: 1.0, pelH: 4, torso: 1.0, arm: [28, 23.5], headS: 1.0 },
    mom:   { thigh: 40, shin: 38.5, ankH: 6.8, footL: 23.5, footW: 8.8, hipW: 8.8, leg: 0.98, calf: 0.86, pelH: 4, torso: 1.02, arm: [28, 23.5], headS: 1.0, stoop: 0.12 },
    dtr:   { thigh: 43, shin: 41, ankH: 7.1, footL: 24.5, footW: 9, hipW: 8.8, leg: 1.0, calf: 1.0, pelH: 4, torso: 1.0, arm: [29.5, 24.5], headS: 1.0 },
    kid:   { thigh: 25, shin: 24, ankH: 4.6, footL: 17, footW: 6.6, hipW: 5.6, leg: 0.62, calf: 0.8, pelH: 3, torso: 0.62, arm: [17, 15], headS: 0.86 },
};
// cross-sections [front, back, lateral] along a segment (t: 0 at the upper joint)
function azfShin(t, B) { const k = B.leg;
    return [k * (azfK([[0, 3.9], [0.07, 3.6], [0.2, 3.0], [1, 2.25]], t)), k * B.calf * azfK([[0, 3.7], [0.14, 5.0], [0.3, 5.5], [0.52, 4.3], [0.78, 2.9], [1, 2.3]], t) + k * (1 - B.calf) * 2.6, k * azfK([[0, 4.7], [0.25, 4.9], [0.55, 3.7], [0.84, 2.7], [0.95, 3.0], [1, 2.8]], t)]; }
function azfThigh(t, B) { const k = B.leg; return [k * azfK([[0, 6.6], [0.7, 5.4], [0.94, 4.4], [1, 4.0]], t), k * azfK([[0, 7.4], [0.35, 6.6], [1, 4.4]], t), k * azfK([[0, 8.0], [0.5, 6.8], [1, 4.9]], t)]; }
// ---------------------------------------------------------------- limb contours
// a segment A -> B; prof(t) -> [front, back, lat]; fwd: the direction its front faces. Returns a closed screen polygon.
function azfLimb(V, A, B, fwd, prof, n = 12, capA = true, capB = true) {
    const a3 = h3.nm(h3.sub(B, A)); let ff = h3.sub(fwd, h3.add([0, 0, 0], a3, h3.dot(fwd, a3))); ff = h3.nm(ff); const ll = h3.cr(a3, ff);
    const PA = V.P(A), PB = V.P(B); let ax = [PB[0] - PA[0], PB[1] - PA[1]]; const al = Math.hypot(ax[0], ax[1]); ax = al > 1e-3 ? [ax[0] / al, ax[1] / al] : [0, 1];
    const n2 = [-ax[1], ax[0]], Lp = [], Rp = [];
    let r0 = 0, r1 = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, c3 = h3.lerp(A, B, t), c = V.P(c3), fs = azfD(V, c3, ff), ls = azfD(V, c3, ll), [rf, rb, rl] = prof(t);
        const kf = fs[0] * n2[0] + fs[1] * n2[1], kl = ls[0] * n2[0] + ls[1] * n2[1];
        const hp = Math.hypot((kf > 0 ? rf : rb) * kf, rl * kl), hm = Math.hypot((kf > 0 ? rb : rf) * kf, rl * kl);
        Lp.push([c[0] + n2[0] * hp, c[1] + n2[1] * hp]); Rp.push([c[0] - n2[0] * hm, c[1] - n2[1] * hm]); if (i === 0) r0 = (hp + hm) / 2; if (i === n) r1 = (hp + hm) / 2; }
    const out = Lp.slice();
    // round caps that bulge away from the segment (the arc's middle must lie beyond the end, along the axis)
    const cap = (P1, P2, r, dirx, diry) => { const m = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], a0 = Math.atan2(P1[1] - m[1], P1[0] - m[0]);
        const sg = (Math.cos(a0 - Math.PI / 2) * dirx + Math.sin(a0 - Math.PI / 2) * diry) > 0 ? 1 : -1;
        for (let k = 1; k < 8; k++) { const a = a0 - sg * Math.PI * k / 8; out.push([m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r]); } };
    if (capB) cap(Lp[n], Rp[n], r1, ax[0], ax[1]);
    for (let i = n; i >= 0; i--) out.push(Rp[i]);
    if (capA) cap(Rp[0], Lp[0], r0, -ax[0], -ax[1]);
    return { poly: out, body: Lp.concat(Rp.slice().reverse()), ax, n2, PA, PB, L: Lp, R: Rp };
}
function azfPath(ctx, q) { ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); }
// a group of shapes filled as one: one ink outline round the union, then the fill, then shading inside
function azfUnion(ctx, polys, fill, ink, inkW, shade) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (ink) { ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = inkW * 2; for (const q of polys) { ctx.beginPath(); azfPath(ctx, q); ctx.stroke(); ctx.fill(); } }
    ctx.fillStyle = fill; for (const q of polys) { ctx.beginPath(); azfPath(ctx, q); ctx.fill(); }
    if (shade) { ctx.beginPath(); for (const q of polys) azfPath(ctx, q); ctx.clip(); shade(ctx); }
    ctx.restore();
}
// shading across a limb: the side away from the light in shade, a soft highlight on the lit side, a rim on the far edge
function azfLimbShade(ctx, lb, w, Lt, C) {
    const m = [(lb.PA[0] + lb.PB[0]) / 2, (lb.PA[1] + lb.PB[1]) / 2], sg = (lb.n2[0] * Lt.lx + lb.n2[1] * Lt.ly) > 0 ? 1 : -1, nx = lb.n2[0] * sg, ny = lb.n2[1] * sg;
    ctx.fillStyle = lg(ctx, m[0] - nx * w, m[1] - ny * w, m[0] + nx * w, m[1] + ny * w, [[0, col(C.dark, 0.55)], [0.22, col(C.dark, 0.2)], [0.5, col(C.light, 0.06)], [0.74, col(C.light, 0.42)], [0.9, col(C.light, 0.3)], [1, col(C.dark, 0.06)]]);
    ctx.beginPath(); azfPath(ctx, lb.body); ctx.fill();
    if (Lt.rim) { ctx.strokeStyle = col(Lt.rim, Lt.rimK ?? 0.5); ctx.lineWidth = Math.max(1.5, w * 0.12); ctx.beginPath(); const E = sg > 0 ? lb.L : lb.R; E.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
}
// ---------------------------------------------------------------- the foot and the shoe
// a foot frame: the ball B (cm, world), the foot's heading d (unit, horizontal), th: heel lift about the ball (+ heel up)
function azfFoot(Bw, d, th, B) {
    const L = B.footL, Lb = 0.72 * L, c = Math.cos(th), s = Math.sin(th);
    const ax = [d[0] * c, -s, d[2] * c], up = [d[0] * s, c, d[2] * s], lat = h3.nm(h3.cr(AZF_UP, d));
    const heel = h3.add(Bw, ax, -Lb);   // the back of the heel at sole level
    // behind the ball the foot is tilted with the heel; the toes stay flat on the ground (they bend at the ball)
    const Pt = (x, y, z) => x <= Lb ? h3.add(h3.add(h3.add(heel, ax, x), lat, y), up, z) : h3.add(h3.add(h3.add(Bw, d, x - Lb), lat, y), h3.nm(h3.lerp(up, AZF_UP, clamp((x - Lb) / (0.12 * L)))), z);
    return { B: Bw, d, th, ax, up, lat, heel, P: Pt, ankle: Pt(0.2 * L, 0, B.ankH), toe: h3.add(Bw, d, 0.28 * L), L, W: B.footW };
}
const AZF_SHOES = {
    pump:  { c: '#efe2c6', d: '#a8906a', sole: '#5a4630', h: [[0, 5.6], [0.3, 4.2], [0.56, 4.4], [0.85, 3.3], [1, 1.8]], side: [[0, 5.2], [0.3, 2.8], [0.6, 2.4], [1, 2.0]], vamp: 0.56, heel: 2.4, shine: 0.35 },
    mj:    { c: '#d4382c', d: '#7a1a12', sole: '#efe6d6', h: [[0, 4.6], [0.35, 3.6], [0.55, 4.0], [0.9, 3.0], [1, 1.9]], side: [[0, 4.4], [0.3, 2.8], [1, 2.4]], vamp: 0.5, heel: 0, shine: 0.7, strap: true },
    slip:  { c: '#9a7a88', d: '#5a4250', sole: '#3a2a2a', h: [[0, 5.2], [0.4, 6.0], [0.7, 5.0], [0.9, 3.8], [1, 2.4]], heel: 0, shine: 0.08, plush: true, closed: true },
    flat:  { c: '#4a3426', d: '#221410', sole: '#1a100a', h: [[0, 4.4], [0.35, 3.2], [0.6, 3.4], [0.9, 2.7], [1, 1.6]], side: [[0, 4.2], [0.3, 2.4], [1, 2.0]], vamp: 0.6, heel: 0, shine: 0.3 },
};
function azfPlan(x) { return azfK([[0, 0.34], [0.18, 0.44], [0.45, 0.41], [0.72, 0.5], [0.9, 0.42], [0.97, 0.3], [1, 0.12]], x); }
function azfShoe(ctx, V, Ft, sh, o) {
    const S = AZF_SHOES[sh], L = Ft.L, W = Ft.W, sole = [], parts = [[], [], []];
    const pr = p => { const q = V.P(p); return [q[0], q[1]]; };
    for (let i = 0; i <= 16; i++) { const x = i / 16, w = azfPlan(x) * W, hz = azfK(S.h, x), side = S.closed ? hz : Math.min(hz, azfK(S.side || [[0, 2.6], [1, 2.2]], x));
        for (const sd of [-1, 1]) { sole.push(pr(Ft.P(x * L, sd * w * 1.04, 0))); sole.push(pr(Ft.P(x * L, sd * w * 1.04, 1.1)));
            parts[1].push(pr(Ft.P(x * L, sd * w, 1.0)), pr(Ft.P(x * L, sd * w * 0.97, side)));
            if (x <= 0.3 || S.closed) parts[0].push(pr(Ft.P(x * L, sd * w * 0.88, hz)), pr(Ft.P(x * L, sd * w, 1.0)));
            if (x >= (S.vamp || 0.55)) parts[2].push(pr(Ft.P(x * L, sd * w * 0.9, hz)), pr(Ft.P(x * L, sd * w, 1.0))); } }
    const hullS = azbHull(sole), hulls = parts.filter(q => q.length > 2).map(azbHull);
    const ink = o.ink, inkW = o.inkW;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = inkW * 2; for (const h of [hullS, ...hulls]) { azbPoly(ctx, h); ctx.stroke(); ctx.fill(); }
    ctx.fillStyle = S.sole; azbPoly(ctx, hullS); ctx.fill();
    ctx.fillStyle = S.c; for (const h of hulls) { azbPoly(ctx, h); ctx.fill(); }
    const hullU = azbHull([].concat(...hulls));
    ctx.save(); ctx.beginPath(); for (const h of hulls) { h.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } ctx.clip();
    const tp = V.P(Ft.P(0.6 * L, 0, 6)), bt = V.P(Ft.P(0.6 * L, 0, 0));
    ctx.fillStyle = lg(ctx, tp[0], tp[1], bt[0], bt[1], [[0, col('#ffffff', 0.12 + S.shine * 0.2)], [0.55, col(S.c, 0)], [1, col(S.d, 0.7)]]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    if (S.plush) { ctx.strokeStyle = col(S.d, 0.35); ctx.lineWidth = Math.max(1, 0.25 * V.s); for (let k = 1; k < 6; k++) { const a = V.P(Ft.P(k / 6 * L * 0.9, -W * 0.5, azfK(S.h, k / 6) * 0.85)), b = V.P(Ft.P(k / 6 * L * 0.9, W * 0.5, azfK(S.h, k / 6) * 0.85)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    // the light on the toe box (patent leather shines)
    const hp = V.P(Ft.P(0.82 * L, 0, 3.0)); ctx.fillStyle = col('#ffffff', 0.25 + S.shine * 0.5); ctx.beginPath(); ctx.ellipse(hp[0] - 0.6 * V.s, hp[1] - 0.4 * V.s, 2.6 * V.s, 0.55 * V.s, Math.atan2(V.P(Ft.toe)[1] - V.P(Ft.heel)[1], V.P(Ft.toe)[0] - V.P(Ft.heel)[0]), 0, TAU); ctx.fill();
    ctx.restore();
    if (!S.closed) { ctx.strokeStyle = col(S.d, 0.8); ctx.lineWidth = Math.max(1.2, 0.3 * V.s); ctx.beginPath(); for (let k = 0; k <= 8; k++) { const a = Math.PI * (k / 8 - 0.5), x = (S.vamp || 0.55) + 0.06 * Math.cos(a), p = V.P(Ft.P(x * L, Math.sin(a) * azfPlan(x) * W * 0.9, azfK(S.h, x))); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    if (S.strap) {   // the Mary Jane strap over the instep, its button on the outside
        const a = V.P(Ft.P(0.42 * L, -W * 0.42, 4.2)), m = V.P(Ft.P(0.42 * L, 0, 6.6)), b = V.P(Ft.P(0.42 * L, W * 0.42, 4.2));
        ctx.strokeStyle = ink; ctx.lineWidth = 1.5 * V.s + inkW * 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = S.d; ctx.lineWidth = 1.5 * V.s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
        const bp = V.P(Ft.P(0.42 * L, W * 0.44 * (V.dz(Ft.lat) > 0 ? 1 : -1), 4.3)); ctx.fillStyle = '#f2e6c8'; ctx.beginPath(); ctx.arc(bp[0], bp[1], 0.55 * V.s, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- two-bone leg
function azfIK(H, A, a, b, kdir) {
    const v = h3.sub(A, H), c0 = Math.hypot(...v), c = Math.min(c0, a + b - 1e-3), u = h3.nm(v);
    let w = h3.sub(kdir, h3.add([0, 0, 0], u, h3.dot(kdir, u))); w = h3.nm(w);
    const ca = clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1), sa = Math.sqrt(1 - ca * ca);
    return h3.add(h3.add(H, u, a * ca), w, a * sa);
}
// ---------------------------------------------------------------- the skirt: a bell of panels
// o: { waist (center, world), f, l (the hips' axes), rw: [front, back, lat], hemY (cm, world), rh, folds, col, dark, lining,
//      swing: [df, dl] (the hem's lag), push: [[point at hem height (world)], r], clipF (max forward reach from the waist) }
function azfSkirtGeo(V, o) {
    const N = 44, Wp = [], Mp = [], Hp = [], hc = [o.waist[0] + o.f[0] * o.swing[0] + o.l[0] * o.swing[1], o.hemY, o.waist[2] + o.f[2] * o.swing[0] + o.l[2] * o.swing[1]];
    for (let k = 0; k <= N; k++) { const ph = k / N * TAU, cf = Math.cos(ph), sl = Math.sin(ph);
        let rh = o.rh * (1 + 0.05 * Math.sin(o.folds * ph + (o.foldPh || 0))) * (cf > 0 ? 1 : 0.94);
        for (const [pt, r] of o.push || []) { const dv = h3.sub(pt, hc), df = dv[0] * o.f[0] + dv[2] * o.f[2], dl = dv[0] * o.l[0] + dv[2] * o.l[2], dd = Math.hypot(df, dl) + r, a = Math.atan2(dl, df);
            const g = Math.cos(clamp(Math.abs(Math.atan2(Math.sin(ph - a), Math.cos(ph - a))) / 1.0, 0, 1) * Math.PI / 2); if (dd > rh * 0.7) rh = Math.max(rh, lerp(rh, dd + 1.2, g * g)); }
        let hf = cf * rh; if (o.clipF != null && hf > o.clipF) hf = lerp(o.clipF, hf, 0.12);
        const rwf = cf > 0 ? o.rw[0] : o.rw[1];
        const Wpt = [o.waist[0] + o.f[0] * cf * rwf + o.l[0] * sl * o.rw[2], o.waist[1], o.waist[2] + o.f[2] * cf * rwf + o.l[2] * sl * o.rw[2]];
        const Hpt = [hc[0] + o.f[0] * hf + o.l[0] * sl * rh, o.hemY + (o.hemWave || 0) * Math.sin(o.folds * ph * 0.5 + 1.3), hc[2] + o.f[2] * hf + o.l[2] * sl * rh];
        const mid = h3.lerp(Wpt, Hpt, 0.42), bell = 0.08 * rh; const Mpt = [mid[0] + (o.f[0] * cf + o.l[0] * sl) * bell, mid[1], mid[2] + (o.f[2] * cf + o.l[2] * sl) * bell];
        Wp.push(Wpt); Mp.push(Mpt); Hp.push(Hpt); }
    return { N, Wp, Mp, Hp, rad: k => { const ph = k / N * TAU; return [o.f[0] * Math.cos(ph) + o.l[0] * Math.sin(ph), 0, o.f[2] * Math.cos(ph) + o.l[2] * Math.sin(ph)]; } };
}
function azfSkirt(ctx, V, o, G, pass, Lt, ink, inkW) {
    const { N, Wp, Mp, Hp } = G, facing = k => V.dz(G.rad(k + 0.5)) > 0;
    ctx.save(); ctx.lineJoin = 'round';
    if (pass === 'back') {   // the lining seen up under the hem
        for (let k = 0; k < N; k++) { if (facing(k)) continue; const q = [Mp[k], Mp[k + 1], Hp[k + 1], Hp[k]].map(V.P); ctx.fillStyle = o.lining; ctx.strokeStyle = o.lining; ctx.lineWidth = 1; ctx.beginPath(); azfPath(ctx, q); ctx.fill(); ctx.stroke(); }
        ctx.restore(); return; }
    const panels = []; for (let k = 0; k < N; k++) if (facing(k)) panels.push(k);
    // ink: the silhouette (the facing panels' union, grown)
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = inkW * 2;
    for (const k of panels) for (const [A, B] of [[Wp, Mp], [Mp, Hp]]) { const q = [A[k], A[k + 1], B[k + 1], B[k]].map(V.P); ctx.beginPath(); azfPath(ctx, q); ctx.fill(); ctx.stroke(); }
    // smooth shading: each panel is a gradient between the tones at its two edges (no banding)
    const tone = k => { const r = G.rad(k), lam = clamp(0.5 + 0.5 * (r[0] * Lt.wx + r[2] * Lt.wz), 0, 1), fold = 0.5 + 0.5 * Math.sin(o.folds * k / N * TAU + (o.foldPh || 0));
        return ttHex(mix(mix(mix(o.dark, o.col, clamp(lam * 0.85 + 0.15)), o.light || o.col, clamp((lam - 0.7) * 1.5) * 0.5), o.dark, (1 - fold) * 0.22)); };
    for (const k of panels) { const c0 = tone(k), c1 = tone(k + 1), a = V.P(Hp[k]), b = V.P(Hp[k + 1]), a2 = V.P(Wp[k]), b2 = V.P(Wp[k + 1]);
        for (const [A, B_, gA, gB] of [[Wp, Mp, a2, b2], [Mp, Hp, a, b]]) { const q = [A[k], A[k + 1], B_[k + 1], B_[k]].map(V.P), g = lg(ctx, gA[0], gA[1], gB[0], gB[1], [[0, c0], [1, c1]]);
            ctx.fillStyle = g; ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.beginPath(); azfPath(ctx, q); ctx.fill(); ctx.stroke(); } }
    // soft creases down from the hips at each fold's trough (wool hanging in tubes), a lit ridge beside each
    if (o.creases) { const per = N / o.folds, k0 = ((0.75 - (o.foldPh || 0) / TAU) * per % per + per) % per;
        ctx.save(); ctx.filter = `blur(${(0.25 * V.s).toFixed(1)}px)`; ctx.lineCap = 'round';
        for (let kf = k0; kf < N; kf += per) { const kk = Math.floor(kf), fr = kf - kk; if (!facing(kk)) continue;
            const W_ = h3.lerp(Wp[kk], Wp[kk + 1], fr), M_ = h3.lerp(Mp[kk], Mp[kk + 1], fr), H_ = h3.lerp(Hp[kk], Hp[kk + 1], fr);
            const a = V.P(h3.lerp(W_, M_, 0.55)), m = V.P(M_), b = V.P(h3.add(H_, AZF_UP, 1.6)), sh = 0.55 * V.s;
            ctx.strokeStyle = col(o.dark, 0.42); ctx.lineWidth = 0.55 * V.s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
            ctx.strokeStyle = col(o.light || o.col, 0.22); ctx.lineWidth = 0.45 * V.s; ctx.beginPath(); ctx.moveTo(a[0] + sh, a[1]); ctx.quadraticCurveTo(m[0] + sh, m[1], b[0] + sh, b[1]); ctx.stroke(); }
        ctx.restore(); }
    // pattern (dots), the hem's turned edge, a little light along it
    if (o.dots) { for (const k of panels) for (let v = 0.12; v < 1; v += 0.2) { const ph = (k + ((Math.round(v * 5) % 2) ? 0.25 : 0.75)) / N, kk = Math.floor(ph * N);
        const A = h3.lerp(Wp[kk], Wp[kk + 1], ph * N - kk), Bq = h3.lerp(Hp[kk], Hp[kk + 1], ph * N - kk), p = V.P(h3.lerp(A, Bq, v)); ctx.fillStyle = o.dots; ctx.beginPath(); ctx.arc(p[0], p[1], 0.42 * V.s, 0, TAU); ctx.fill(); } }
    ctx.strokeStyle = col(o.dark, 0.6); ctx.lineWidth = Math.max(1.5, 0.35 * V.s); ctx.beginPath(); let st = false;
    for (let k = 0; k <= N; k++) { const vis = facing(Math.min(k, N - 1)) || (k > 0 && facing(k - 1)); const p = V.P(h3.add(Hp[k], AZF_UP, 1.1)); if (vis) { st ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); st = true; } else st = false; }
    ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- the figure
// pose: { root, h, pel: [f, u, l] (local), roll, yaw (pelvis), chestYaw, lean, feet: { L: {B (world), d, th}, R }, arms: { L: {hand (world), elbow (dir hint)}, R },
//         head: { yaw, pitch, roll }, swing: [df, dl] }
// look: { B (body), skin, legs: 'bare'|'socks'|'trousers', trouser, sock, shoe, skirt: {col, dark, light, lining, len (hem height), rh, folds, dots},
//         top: {col, dark}, sleeve, hair: {type, col, dark}, ink }
function azfSolve(P, Lk) {
    const B = Lk.B, Fr = azfFrame(P.root, P.h), up = AZF_UP;
    const pel = Fr.W(P.pel[0], P.pel[1], P.pel[2]), py = P.yaw || 0, f = [Math.sin(P.h + py), 0, Math.cos(P.h + py)], l = [Math.cos(P.h + py), 0, -Math.sin(P.h + py)];
    const rl = P.roll || 0, hipUp = h3.nm(h3.add(up, l, Math.sin(rl)));
    const J = { Fr, pel, f, l, legs: {} };
    for (const [sd, k] of [['L', 1], ['R', -1]]) {
        const ft = P.feet[sd], Ft = azfFoot(ft.B, ft.d, ft.th || 0, B), hip = h3.add(h3.add(pel, l, k * B.hipW), hipUp, -B.pelH * 0.5 - Math.sin(rl) * k * B.hipW * 0);
        const hp = h3.add(hip, hipUp, k * Math.sin(rl) * B.hipW * 0.6);
        const knee = azfIK(hp, Ft.ankle, B.thigh, B.shin, h3.add(ft.d, [0, 0, 0], 1));
        J.legs[sd] = { hip: hp, knee, ankle: Ft.ankle, Ft, k };
    }
    // the torso's spine: pelvis -> waist -> chest -> neck, leaning, twisting
    const ts = B.torso, lean = (P.lean || 0) + (B.stoop || 0), cy = P.chestYaw || 0;
    const f2 = [Math.sin(P.h + py + cy), 0, Math.cos(P.h + py + cy)], l2 = [Math.cos(P.h + py + cy), 0, -Math.sin(P.h + py + cy)];
    const sp = (u, ln, ff, ll) => h3.add(h3.add(pel, up, u * ts * Math.cos(ln)), ff, u * ts * Math.sin(ln));
    J.waist = sp(17, lean * 0.4, f, l); J.chest = sp(31, lean * 0.8, f2, l2); J.neck = sp(47, lean, f2, l2); J.f2 = f2; J.l2 = l2; J.lean = lean;
    const hd = P.head || {}, hy = P.h + py + cy + (hd.yaw || 0), hf = [Math.sin(hy), 0, Math.cos(hy)], hl = [Math.cos(hy), 0, -Math.sin(hy)];
    const pit = (hd.pitch || 0) + lean * 0.5, hu = h3.nm(h3.add(h3.add(up, hf, -Math.sin(pit)), hl, Math.sin(hd.roll || 0)));
    const hf2 = h3.nm(h3.sub(hf, h3.add([0, 0, 0], hu, h3.dot(hf, hu)))), hl2 = h3.cr(hu, hf2);
    J.head = { c: h3.add(h3.add(J.neck, up, 14 * B.headS * Math.cos(lean)), f2, 14 * B.headS * Math.sin(lean) + 1.5 * B.headS), f: hf2, u: hu, l: hl2, s: B.headS };
    // arms: shoulders on the shoulder ring, two-bone to the hands
    J.arms = {};
    for (const [sd, k] of [['L', 1], ['R', -1]]) { const a = (P.arms || {})[sd]; const sh = h3.add(h3.add(J.neck, l2, k * 15.5 * ts), up, -4 * ts);
        const hand = a ? a.hand : h3.add(h3.add(sh, up, -(B.arm[0] + B.arm[1]) * 0.96), l2, k * 3);
        const el = azfIK(sh, hand, B.arm[0], B.arm[1], a && a.elbow ? a.elbow : h3.add(h3.add([0, 0, 0], f2, -1), l2, k * 0.4));
        J.arms[sd] = { sh, el, wr: hand, k, a: a || {} }; }
    return J;
}
// light: { lx, ly (screen dir to the light), wx, wz (world horizontal dir to the light), rim, rimK, rimSide, key }
function azfDraw(ctx, V, P, Lk, J, Lt, o = {}) {
    const B = Lk.B, ink = Lk.ink || 'rgba(60,30,22,0.92)', inkW = Math.max(1.4, 0.16 * V.s), S = Lk.skin, s = V.s;
    const C = { dark: S.dark, light: S.light };
    // contact shadows on the floor
    if (o.shadows !== false) for (const sd of ['L', 'R']) { const Ft = J.legs[sd].Ft, gh = Math.max(0, Math.min(Ft.heel[1], Ft.B[1]) - (o.floorY || 0)), a = 0.42 * clamp(1 - gh / 14), c = V.P(h3.add(h3.lerp(Ft.heel, Ft.toe, 0.5), [0, -Ft.B[1] + (o.floorY || 0), 0], 1));
        ctx.save(); ctx.filter = `blur(${(0.9 * s + gh * 0.3 * s).toFixed(1)}px)`; ctx.fillStyle = `rgba(40,18,8,${a})`; const hp = V.P([Ft.heel[0], o.floorY || 0, Ft.heel[2]]), tp = V.P([Ft.toe[0], o.floorY || 0, Ft.toe[2]]);
        ctx.beginPath(); ctx.ellipse(c[0], c[1], Math.hypot(tp[0] - hp[0], tp[1] - hp[1]) / 2 + 2 * s, 1.6 * s + gh * 0.08 * s, Math.atan2(tp[1] - hp[1], tp[0] - hp[0]), 0, TAU); ctx.fill(); ctx.restore(); }
    // order the legs by depth
    const legs = ['L', 'R'].map(sd => [sd, V.P(J.legs[sd].knee)[2] + V.P(J.legs[sd].ankle)[2]]).sort((a, b) => a[1] - b[1]).map(e => e[0]);
    const sk = Lk.skirt; let G = null, so = null;
    if (sk) { const hemY = sk.len, waist = h3.add(J.pel, AZF_UP, 6 * B.torso);
        so = Object.assign({ waist, f: J.f, l: J.l, rw: [11 * B.torso, 12.5 * B.torso, 16 * B.torso], hemY, rh: sk.rh, folds: sk.folds || 9, swing: P.swing || [0, 0], push: ['L', 'R'].map(sd => { const L = J.legs[sd], y = hemY; const t = clamp((L.hip[1] - y) / Math.max(1, L.hip[1] - L.knee[1])); const pt = t < 1 ? h3.lerp(L.hip, L.knee, t) : h3.lerp(L.knee, L.ankle, clamp((L.knee[1] - y) / Math.max(1, L.knee[1] - L.ankle[1]))); return [pt, 5.5 * B.leg]; }), clipF: o.clipF }, sk);
        G = azfSkirtGeo(V, so); if (!o.nearOnly) azfSkirt(ctx, V, so, G, 'back', Lt, ink, inkW); }
    const drawLeg = sd => { const L = J.legs[sd], Ft = L.Ft, lw = Lk.legs || 'bare', tr = lw === 'trousers';
        const prT = t => azfThigh(t, B).map(x => x + (tr ? 1.4 : 0)), prS = t => { const r = azfShin(t, B); return tr ? [r[0] + 1.6, Math.max(r[1], 4.2 * B.leg) + 1.2, r[2] + 1.6] : r; };
        const th = azfLimb(V, L.hip, L.knee, J.f, prT, 10), sh = azfLimb(V, L.knee, tr ? h3.lerp(L.knee, L.ankle, 1.02) : L.ankle, h3.sub(L.knee, h3.lerp(L.hip, L.ankle, 0.5)).map((x, i) => x + Ft.d[i] * 0.5), prS, 14);
        const ft = azfLimb(V, L.ankle, Ft.P(0.7 * Ft.L, 0, 2.2 * B.leg), Ft.up, t => [2.2 * B.leg, 2.2 * B.leg, lerp(3.0, 3.9, t) * B.leg], 6);
        const legC = tr ? Lk.trouser : (lw === 'tights' ? Lk.tights : S.base), CC = tr ? { dark: ttHex(mix(Lk.trouser, '#000000', 0.5)), light: ttHex(mix(Lk.trouser, '#ffffff', 0.25)) } : C;
        if (!tr) { azfUnion(ctx, [ft.poly], S.base, ink, inkW, c => azfLimbShade(c, ft, 3 * s, Lt, C)); }
        azfUnion(ctx, [th.poly, sh.poly], legC, ink, inkW, c => { azfLimbShade(c, th, 7 * s, Lt, CC); azfLimbShade(c, sh, 5 * s, Lt, CC);
            if (!tr) { // the knee: a soft cap and the hollow behind it
                const kp = V.P(h3.add(L.knee, J.f, 3.2 * B.leg)); c.fillStyle = rg(c, kp[0], kp[1], 0, 3.4 * s * B.leg, [[0, col(C.light, 0.28)], [1, col(C.light, 0)]]); c.beginPath(); c.arc(kp[0], kp[1], 3.4 * s * B.leg, 0, TAU); c.fill();
                const kb = V.P(h3.add(L.knee, J.f, -3.0 * B.leg)); c.fillStyle = rg(c, kb[0], kb[1], 0, 3 * s * B.leg, [[0, col(C.dark, 0.22)], [1, col(C.dark, 0)]]); c.beginPath(); c.arc(kb[0], kb[1], 3 * s * B.leg, 0, TAU); c.fill(); }
            else { c.strokeStyle = col(CC.dark, 0.35); c.lineWidth = Math.max(1, 0.25 * s); const a = V.P(h3.add(L.knee, J.f, 2)), b = V.P(h3.lerp(L.knee, L.ankle, 0.95)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } });
        if (lw === 'socks') { const so2 = azfLimb(V, h3.lerp(L.knee, L.ankle, 0.8), L.ankle, J.f, t => azfShin(0.8 + 0.2 * t, B).map(x => x * 1.12), 5); azfUnion(ctx, [so2.poly, ft.poly], Lk.sock || '#f8f4ee', ink, inkW, c => { azfLimbShade(c, so2, 3 * s, Lt, { dark: '#9a948c', light: '#ffffff' });
            c.strokeStyle = 'rgba(150,140,130,0.6)'; c.lineWidth = Math.max(1, 0.2 * s); for (let q = 0; q < 2; q++) { const a = so2.L[q], b = so2.R[q]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }); }
        azfShoe(ctx, V, Ft, Lk.shoe, { ink, inkW, near: V.dz(J.l) * L.k > 0 });
    };
    // the far leg, the near leg (each with its shoe); a pass can stop after the far leg (farOnly) or start at the near one
    if (!o.nearOnly) drawLeg(legs[0]);
    if (o.farOnly) return;
    drawLeg(legs[1]);
    if (o.legsOnly) return;
    if (sk) azfSkirt(ctx, V, so, G, 'front', Lt, ink, inkW);
    if (o.lowerOnly) return;
    azfUpper(ctx, V, P, Lk, J, Lt, ink, inkW);
}
// the upper body: arms behind the torso, the torso (lofted rings), the neck, the head and hair, arms in front
function azfUpper(ctx, V, P, Lk, J, Lt, ink, inkW) {
    const B = Lk.B, ts = B.torso, s = V.s, S = Lk.skin, top = Lk.top || { col: '#888888', dark: '#444444' };
    const ring = (c, ff, ll, rf, rb, rl) => { const q = []; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU, cf = Math.cos(a); q.push(h3.add(h3.add(c, ff, cf * (cf > 0 ? rf : rb)), ll, Math.sin(a) * rl)); } return q; };
    const R = [ring(h3.add(J.pel, AZF_UP, 4 * ts), J.f, J.l, 10 * ts, 11.5 * ts, 16.5 * ts), ring(J.waist, J.f, J.l, 8.5 * ts, 8.5 * ts, 12.8 * ts), ring(J.chest, J.f2, J.l2, 11.5 * ts, 9.5 * ts, 15 * ts), ring(h3.add(J.neck, AZF_UP, -6 * ts), J.f2, J.l2, 8.5 * ts, 8.5 * ts, 16.5 * ts), ring(h3.add(J.neck, AZF_UP, -1 * ts), J.f2, J.l2, 5.5 * ts, 6 * ts, 12 * ts)];
    const torsoHull = azbHull([].concat(...R.map(r => r.map(p => { const q = V.P(p); return [q[0], q[1]]; }))));
    const armUnit = sd => { const A = J.arms[sd], sl = Lk.sleeve || top.col, slD = ttHex(mix(sl, '#000000', 0.45)), CC = { dark: slD, light: ttHex(mix(sl, '#ffffff', 0.3)) };
        const ua = azfLimb(V, A.sh, A.el, J.f2, t => [4.6 * ts * (1 - 0.2 * t), 4.6 * ts * (1 - 0.2 * t), 4.8 * ts * (1 - 0.22 * t)].map(x => x / Math.max(0.7, ts) * ts), 8);
        const fa = azfLimb(V, A.el, A.wr, J.f2, t => [3.8 * ts * (1 - 0.3 * t), 3.8 * ts * (1 - 0.3 * t), 4.1 * ts * (1 - 0.32 * t)], 8);
        azfUnion(ctx, [ua.poly, fa.poly], sl, ink, inkW, c => { azfLimbShade(c, ua, 4 * s, Lt, CC); azfLimbShade(c, fa, 3.5 * s, Lt, CC); });
        // the hand: palm and fingers (a soft mitten), the thumb
        const dir = h3.nm(h3.sub(A.wr, A.el)), hl = A.a.open || 0, hd = A.a.hdir ? h3.nm(A.a.hdir) : dir;
        const kn = h3.add(A.wr, hd, 8.5 * ts / 0.95), tip = h3.add(kn, h3.nm(h3.add(hd, AZF_UP, -0.6 * (1 - hl))), 7 * ts);
        const pa = azfLimb(V, A.wr, kn, AZF_UP, t => [2.0 * ts, 2.0 * ts, lerp(3.0, 3.6, t) * ts], 5), fi = azfLimb(V, kn, tip, AZF_UP, t => [1.5 * ts, 1.5 * ts, lerp(3.3, 2.4, t) * ts], 5);
        const th = azfLimb(V, h3.add(A.wr, J.l2, A.k * 2 * ts), h3.add(h3.add(kn, J.l2, A.k * 3 * ts), hd, -1.5 * ts), AZF_UP, t => [1.3 * ts, 1.3 * ts, 1.3 * ts], 4);
        azfUnion(ctx, [pa.poly, fi.poly, th.poly], S.base, ink, inkW, c => { azfLimbShade(c, pa, 3 * s, Lt, S); azfLimbShade(c, fi, 2 * s, Lt, S); });
    };
    const tc = V.P(J.chest)[2], arms = ['L', 'R'].map(sd => [sd, V.P(J.arms[sd].el)[2]]);
    for (const [sd, z] of arms) if (z < tc) armUnit(sd);
    // the torso
    ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = inkW * 2; azbPoly(ctx, torsoHull); ctx.stroke(); ctx.fill();
    ctx.fillStyle = top.col; azbPoly(ctx, torsoHull); ctx.fill(); ctx.save(); azbPoly(ctx, torsoHull); ctx.clip();
    for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * TAU, ff = i < 2 ? J.f : J.f2, ll = i < 2 ? J.l : J.l2, rad = [ff[0] * Math.cos(a) + ll[0] * Math.sin(a), 0, ff[2] * Math.cos(a) + ll[2] * Math.sin(a)];
        if (V.dz(rad) <= 0) continue; const lam = clamp(0.5 + 0.5 * (rad[0] * Lt.wx + rad[2] * Lt.wz)), q = [R[i][k], R[i][(k + 1) % 20], R[i + 1][(k + 1) % 20], R[i + 1][k]].map(V.P);
        const c = lam > 0.5 ? col(top.light || '#ffffff', (lam - 0.5) * 0.4) : col(top.dark, (0.5 - lam) * 0.9); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); azfPath(ctx, q); ctx.fill(); ctx.stroke(); }
    if (Lk.sash) { const a = R[1].map(V.P), vis = a.filter((p, k) => V.dz([J.f[0] * Math.cos(k / 20 * TAU) + J.l[0] * Math.sin(k / 20 * TAU), 0, J.f[2] * Math.cos(k / 20 * TAU) + J.l[2] * Math.sin(k / 20 * TAU)]) > 0);
        ctx.strokeStyle = Lk.sash; ctx.lineWidth = 3.4 * s; ctx.beginPath(); vis.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    if (Lt.rim) { ctx.strokeStyle = col(Lt.rim, (Lt.rimK ?? 0.5) * 0.8); ctx.lineWidth = 1.2 * s; ctx.save(); ctx.translate(-Lt.lx * 1.0 * s, -Lt.ly * 1.0 * s); azbPoly(ctx, torsoHull); ctx.restore(); ctx.stroke(); }
    ctx.restore(); ctx.restore();
    // the neck and the head
    const Hd = J.head, hs = Hd.s, hp = (a, u, b) => h3.add(h3.add(h3.add(Hd.c, Hd.f, a * hs), Hd.u, u * hs), Hd.l, b * hs);
    const nk = azfLimb(V, h3.add(J.neck, AZF_UP, -3), hp(-1.5, -7, 0), J.f2, () => [4.6 * hs, 5 * hs, 5 * hs], 4);
    azfUnion(ctx, [nk.poly], S.base, ink, inkW, c => azfLimbShade(c, nk, 4 * s, Lt, S));
    const ell = (c3, ra, ru, rb, extra = []) => { const pts = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const th = i / 12 * TAU, ph = (j / 6 - 0.5) * Math.PI; const q = V.P(h3.add(h3.add(h3.add(c3, Hd.f, Math.cos(ph) * Math.cos(th) * ra * hs), Hd.l, Math.cos(ph) * Math.sin(th) * rb * hs), Hd.u, Math.sin(ph) * ru * hs)); pts.push([q[0], q[1]]); } return azbHull(pts.concat(extra.map(p => { const q = V.P(p); return [q[0], q[1]]; }))); };
    const faceTo = V.dz(Hd.f), side = Math.abs(V.dz(Hd.l)) < 0.75 || Math.abs(faceTo) < 0.6;
    const skin = ell(Hd.c, 9.6, 11.2, 7.9, side ? [hp(11.2, -1.5, 0), hp(9.6, -7.5, 0), hp(7.5, -9.8, 0)] : []);
    const hr = Lk.hair || {}, hcol = hr.col || '#5a3222', hdk = ttHex(mix(hcol, '#000000', 0.45));
    const cap = ell(hp(-1.4, 1.4, 0), 9.9, 11.6, 8.7), drawHull = (h, c) => { ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = inkW * 2; azbPoly(ctx, h); ctx.stroke(); ctx.fill(); ctx.fillStyle = c; azbPoly(ctx, h); ctx.fill(); };
    const hang = () => { if (hr.type === 'long') { const pts = []; for (const u of [0, -10, -22]) for (const b of [-1, 1]) for (const a of [-9, -4]) pts.push(hp(a - u * 0.15 + (P.swingHair || 0), u, b * (8.6 + -u * 0.08))); const h = azbHull(pts.map(p => { const q = V.P(p); return [q[0], q[1]]; })); drawHull(h, hdk); }
        if (hr.type === 'braids') for (const b of [-1, 1]) { const a0 = hp(-3, -4, b * 7.6), a1 = hp(-4 + (P.swingHair || 0), -24, b * 8.4); const br = azfLimb(V, a0, a1, Hd.f, t => [1.7 * hs, 1.7 * hs, lerp(2.1, 1.3, t) * hs], 6); azfUnion(ctx, [br.poly], hcol, ink, inkW, c => { c.strokeStyle = col(hdk, 0.7); c.lineWidth = Math.max(1, 0.3 * s); for (let k = 1; k < 7; k++) { const p = V.P(h3.lerp(a0, a1, k / 7)); c.beginPath(); c.arc(p[0], p[1], 1.4 * s * hs, 0.3, Math.PI - 0.3); c.stroke(); } });
            const rp = V.P(a1); ctx.fillStyle = '#e07a8a'; ctx.beginPath(); ctx.arc(rp[0], rp[1], 1.3 * s * hs, 0, TAU); ctx.fill(); } };
    if (faceTo > 0.2) { hang(); drawHull(cap, hcol); drawHull(skin, S.base); }
    else { hang(); drawHull(skin, S.base); }
    // the face side (profile features) when it is turned our way at all
    ctx.save(); azbPoly(ctx, skin); ctx.clip();
    const cc = V.P(Hd.c); ctx.fillStyle = rg(ctx, cc[0] + Lt.lx * 4 * s, cc[1] + Lt.ly * 4 * s, 1, 13 * s * hs, [[0, col(S.light, 0.35)], [0.6, col(S.base, 0)], [1, col(S.dark, 0.35)]]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    if (faceTo > -0.3 && side) { const sd = V.dz(Hd.l) > 0 ? 1 : -1, eye = V.P(hp(7.4, 0.8, sd * 3.8)), m0 = V.P(hp(8.6, -5.2, sd * 1.8)), m1 = V.P(hp(7.0, -5.6, sd * 3.2)), ch = V.P(hp(6, -3, sd * 5.5));
        ctx.strokeStyle = col(S.dark, 0.8); ctx.lineWidth = Math.max(1.2, 0.35 * s); ctx.beginPath(); ctx.arc(eye[0], eye[1], 1.1 * s * hs, 0.2, Math.PI - 0.2); ctx.stroke();
        if (P.face && P.face.open) { ctx.fillStyle = '#2a1a14'; ctx.beginPath(); ctx.arc(eye[0], eye[1] - 0.2 * s, 0.6 * s * hs, 0, TAU); ctx.fill(); }
        ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + (P.face ? P.face.smile || 0 : 0) * s, m1[0], m1[1]); ctx.stroke();
        ctx.fillStyle = col('#e07a70', 0.22); ctx.beginPath(); ctx.arc(ch[0], ch[1], 2.2 * s * hs, 0, TAU); ctx.fill(); }
    ctx.restore();
    if (faceTo <= 0.2) {   // from behind or the side: the hair over the head
        ctx.save(); const capP = side ? ell(hp(-2.4, 1.8, 0), 9.4, 11.4, 8.7) : cap; drawHull(capP, hcol);
        ctx.save(); azbPoly(ctx, capP); ctx.clip(); ctx.strokeStyle = col(hdk, 0.45); ctx.lineWidth = Math.max(1, 0.25 * s);
        for (let k = -3; k <= 3; k++) { ctx.beginPath(); for (let j = 0; j <= 8; j++) { const a = j / 8, p = V.P(hp(lerp(7, -10, a), lerp(9, -2, a) + Math.sin(a * Math.PI) * 3, k * 2.3 * (1 - 0.3 * a))); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
        const cc2 = V.P(hp(0, 4, 0)); ctx.fillStyle = rg(ctx, cc2[0] + Lt.lx * 4 * s, cc2[1] + Lt.ly * 4 * s, 1, 12 * s, [[0, col('#ffffff', 0.22)], [1, col(hdk, 0.3)]]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4); ctx.restore();
        ctx.restore(); }
    if (hr.type === 'bun') { const bp = hp(-8.6, 6.5, 0), bh = ell(bp, 3.8, 3.6, 4.0); drawHull(bh, hcol); const q = V.P(bp); ctx.strokeStyle = col(hdk, 0.5); ctx.lineWidth = Math.max(1, 0.25 * s); ctx.beginPath(); ctx.arc(q[0], q[1], 2.2 * s, 0.4, 4.2); ctx.stroke(); }
    if (hr.type === 'retro' && faceTo <= 0.2) { const fl = ell(hp(-2, -6.5, 0), 9.5, 4.5, 10.2); drawHull(fl, hcol); }
    if (Lt.rim) { ctx.strokeStyle = col(Lt.rim, (Lt.rimK ?? 0.5)); ctx.lineWidth = 1.0 * s; ctx.save(); azbPoly(ctx, cap); ctx.clip(); ctx.translate(-Lt.lx * 1.2 * s, -Lt.ly * 1.2 * s); azbPoly(ctx, cap); ctx.restore(); ctx.stroke(); }
    for (const [sd, z] of arms) if (z >= tc) armUnit(sd);
}
