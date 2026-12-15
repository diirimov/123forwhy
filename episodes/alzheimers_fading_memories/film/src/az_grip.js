// ============================================================================
// ALZHEIMER'S final · holding on. One model for every grip in the film: a hand closed round something long (a finger,
// a bundle of fingers), seen from above. The back of the hand lies on the near side, the knuckle row along the held
// thing's near edge, the fingers curl over the top and down the far side (their nails foreshortened as they turn
// away); the thumb tucks under it, or (an adult's) lies over the top and can stroke. The baby holds young Mom's
// finger (S7b, F12); the daughter holds old Mom's fingers (F11, F13): the two are built alike so one cuts to the other.
//
// Coordinates: the caller's local space. Positions are given as (u along the held thing, v across it toward the
// holder's wrist), from W.c on its axis. W = {
//   c, d (unit, along), n (unit, across toward the holder), R (held half-width), fw (finger width), sp (finger spacing),
//   L: [proximal, distal] lengths (used while open), kn (knuckle row's gap past the near edge), palmL (knuckles to
//   wrist), g: 0 open/reaching .. 1 closed, lift (extra gap while reaching), skin, young, lens: 4 finger lengths (0..1.2),
//   anchor: forearm start, forearmR, sleeve: null | colour | fn(c, W, anchor, wrist, fr), thumb: 'tuck' | { u, s } | null,
//   thumbSide: +1 | -1 (which end of the knuckle row), ink, inkW, light (toward the key, local; default from the
//   upper right of the screen), ring: colour, ringK: finger index, spots: [[u, v, r]] age spots }
// pass: 'under' (a tucked thumb: before the held hand) | 'over' (contact shadow, hand, fingers: after it)
// ============================================================================
'use strict';
function azGripPt(W, u, v) { return [W.c[0] + W.d[0] * u + W.n[0] * v, W.c[1] + W.d[1] * u + W.n[1] * v]; }
// the key light's direction (pointing toward the light) in the current local space; the film's key is upper right
function azGripLight(c, sv = [0.55, -0.83]) { const M = c.getTransform(), det = M.a * M.d - M.b * M.c || 1;
    const x = (M.d * sv[0] - M.c * sv[1]) / det, y = (-M.b * sv[0] + M.a * sv[1]) / det, L = Math.hypot(x, y) || 1; return [x / L, y / L]; }
// a tapered capsule filled with skin and shaded as a cylinder lit from W.light; o.along darkens toward a ([a, b] alphas)
function azGripSeg(c, W, a, b, r0, r1, o = {}) {
    const S = o.skin || W.skin, Lv = W.light;
    const ax = b[0] - a[0], ay = b[1] - a[1], L = Math.hypot(ax, ay) || 1, px = -ay / L, py = ax / L, rm = Math.max(r0, r1), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const sg = px * Lv[0] + py * Lv[1] > 0 ? 1 : -1;
    if (o.ink) { c.fillStyle = W.ink; b5Cap(c, a[0], a[1], r0, b[0], b[1], r1, W.inkW); c.fill(); }
    c.fillStyle = o.fill || S.base; b5Cap(c, a[0], a[1], r0, b[0], b[1], r1); c.fill();
    c.save(); b5Cap(c, a[0], a[1], r0, b[0], b[1], r1); c.clip();
    const box = [Math.min(a[0], b[0]) - rm * 2, Math.min(a[1], b[1]) - rm * 2, Math.abs(ax) + rm * 4, Math.abs(ay) + rm * 4];
    c.fillStyle = lg(c, mx - px * sg * rm, my - py * sg * rm, mx + px * sg * rm, my + py * sg * rm,
        [[0, col(S.dark, 0.5)], [0.28, col(S.dark, 0.1)], [0.58, col(S.light, 0.45)], [0.8, col(S.light, 0.6)], [0.93, col(S.light, 0.2)], [1, col(S.dark, 0.12)]]);
    c.fillRect(...box);
    if (o.along) { c.fillStyle = lg(c, a[0], a[1], b[0], b[1], [[0, col(S.dark, o.along[0])], [0.6, col(S.dark, 0)], [1, col(S.dark, o.along[1])]]); c.fillRect(...box); }
    // warm translucency on the shadow edge (thin skin glows red)
    c.strokeStyle = col('#e46a58', W.young ? 0.16 : 0.1); c.lineWidth = rm * 0.45; c.beginPath(); c.moveTo(a[0] - px * sg * r0 * 0.78, a[1] - py * sg * r0 * 0.78); c.lineTo(b[0] - px * sg * r1 * 0.78, b[1] - py * sg * r1 * 0.78); c.stroke();
    c.restore();
}
// a soft shadow along a path: stacked strokes, wide and faint to narrow and darker (no blur filter needed)
function azGripAO(c, pts, w, a = 0.2, tint = '60,24,16') {
    // one soft stroke, blurred in proportion to its width (concentric hard rings read as ghost outlines)
    const m = c.getTransform(), sc = Math.hypot(m.a, m.b);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.filter = `blur(${Math.max(0.5, w * 0.42 * sc).toFixed(1)}px)`;
    c.strokeStyle = `rgba(${tint},${a * 0.62})`; c.lineWidth = w * 1.2; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    c.restore();
}
function azWrapGeom(W) {
    const g = clamp(W.g ?? 1), N = 4, lens = W.lens || [0.94, 1, 0.97, 0.84], lift = (W.lift || 0), F = [];
    const kv = W.R + W.kn + lift * (1 - g);   // the knuckle row
    for (let k = 0; k < N; k++) {
        const e = k - (N - 1) / 2, u = e * W.sp, ln = lens[k], r0 = W.fw * 0.5 * (0.88 + 0.12 * ln);
        // closed: up the near side, over the top, the tip turning down the far side (short in projection)
        const bC = [u, kv - r0 * 0.25], mC = [u * 1.02, W.R * (0.12 - 0.35 * (ln - 0.9))], tC = [u * 1.05 + (W.skew || 0), -W.R * (0.5 + 0.32 * ln)];
        // open: straight and a little splayed, reaching toward the held thing
        const bO = [u * 1.08, kv], mO = [u * 1.2, kv - W.L[0] * ln], tO = [u * 1.32, kv - (W.L[0] + W.L[1]) * ln];
        const P = (A, B) => azGripPt(W, lerp(A[0], B[0], g), lerp(A[1], B[1], g));
        F.push({ k, e, u, ln, base: P(bO, bC), mid: P(mO, mC), tip: P(tO, tC), r0, r1: r0 * 0.94, r2: r0 * (W.young ? 0.86 : 0.78) });
    }
    const half = 2 * W.sp + W.fw * 0.42, wh = half * (W.young ? 0.9 : 0.72), wv = kv + W.palmL;
    return { g, F, kv, half, wh, wv };
}
// the back of the hand: knuckle row (slightly bowed) to the wrist, as a closed path
function azWrapDorsum(c, W, G, grow = 0) {
    const { kv, half, wh, wv } = G, P = (u, v) => azGripPt(W, u, v), bw = W.fw * 0.3;
    const k0 = P(-half - grow, kv - bw - grow), k1 = P(half + grow, kv - bw - grow), s0 = P(-half * 1.04 - grow, kv + W.palmL * 0.45), s1 = P(half * 1.04 + grow, kv + W.palmL * 0.45);
    const w0 = P(-wh - grow, wv + grow), w1 = P(wh + grow, wv + grow), top = P(0, kv - bw * 2 - grow), bot = P(0, wv + W.palmL * 0.18 + grow);
    c.beginPath(); c.moveTo(k0[0], k0[1]); c.quadraticCurveTo(top[0], top[1], k1[0], k1[1]);
    c.quadraticCurveTo(s1[0], s1[1], w1[0], w1[1]); c.quadraticCurveTo(bot[0], bot[1], w0[0], w0[1]); c.quadraticCurveTo(s0[0], s0[1], k0[0], k0[1]); c.closePath();
}
function azWrapHand(c, W, pass) {
    W = Object.assign({ ink: 'rgba(96,52,40,0.85)', inkW: 1.6, kn: 1, lift: 0, thumbSide: -1 }, W); if (!W.light) W.light = azGripLight(c, W.screenLight);
    const S = W.skin, G = azWrapGeom(W), { g, F, kv, half, wh, wv } = G, P = (u, v) => azGripPt(W, u, v);
    const wrist = P(0, wv + W.palmL * 0.05), anchor = W.anchor || P(0, wv + W.palmL * 2.5), fr = W.forearmR || wh * 0.95;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (pass === 'under') {
        // the thumb tucks under the held thing (its tip is hidden by it): drawn before it
        if (W.thumb === 'tuck') { const s = W.thumbSide, t0 = P(s * half * 0.7, kv + W.palmL * 0.7), t1 = P(s * (half + W.fw * 0.62), kv + W.palmL * 0.18), t2 = P(s * (half + W.fw * 0.1), lerp(kv + W.fw * 0.2, W.R * 0.1, g));
            c.fillStyle = W.ink; b5Cap(c, t0[0], t0[1], W.fw * 0.62, t1[0], t1[1], W.fw * 0.56, W.inkW); c.fill(); b5Cap(c, t1[0], t1[1], W.fw * 0.56, t2[0], t2[1], W.fw * 0.46, W.inkW); c.fill();
            azGripSeg(c, W, t0, t1, W.fw * 0.62, W.fw * 0.56); azGripSeg(c, W, t1, t2, W.fw * 0.56, W.fw * 0.46, { along: [0, 0.25] });
            const nm = [lerp(t1[0], t2[0], 0.72), lerp(t1[1], t2[1], 0.72)]; c.fillStyle = W.young ? '#fbe4de' : '#f2d4ca'; c.strokeStyle = col(S.dark, 0.45); c.lineWidth = W.inkW * 0.5;
            c.beginPath(); c.ellipse(nm[0], nm[1], W.fw * 0.26, W.fw * 0.2, Math.atan2(t2[1] - t1[1], t2[0] - t1[0]), 0, TAU); c.fill(); c.stroke(); }
        c.restore(); return;
    }
    // ---- over: the contact shadow the fist throws on the held thing, then hand, fingers, details
    if (g > 0.2) { const a = 0.36 * clamp((g - 0.2) / 0.5), o = W.aoOff || [-1, 1.5];
        for (const f of F) azGripAO(c, [f.mid, f.tip].map(p => [p[0] + o[0], p[1] + o[1]]), f.r1 * 2.2, a);
        azGripAO(c, [P(-half * 1.02, W.R * 0.6), P(-half * 1.02, -W.R * 0.6)].map(p => [p[0] + o[0], p[1] + o[1]]), W.fw * 0.5, a * 0.8);
        azGripAO(c, [P(half * 1.02, W.R * 0.6), P(half * 1.02, -W.R * 0.6)].map(p => [p[0] + o[0], p[1] + o[1]]), W.fw * 0.5, a * 0.8); }
    // ink first, as one outline round the union (house style), then the skin
    c.fillStyle = W.ink; b5Cap(c, anchor[0], anchor[1], fr, wrist[0], wrist[1], wh * 0.98, W.inkW); c.fill();
    azWrapDorsum(c, W, G, W.inkW); c.fill();
    for (const f of F) { b5Cap(c, f.base[0], f.base[1], f.r0, f.mid[0], f.mid[1], f.r1, W.inkW); c.fill(); b5Cap(c, f.mid[0], f.mid[1], f.r1, f.tip[0], f.tip[1], f.r2, W.inkW); c.fill(); }
    // the wrist and the back of the hand
    azGripSeg(c, W, anchor, wrist, fr, wh * 0.98);
    azWrapDorsum(c, W, G); c.fillStyle = S.base; c.fill();
    c.save(); azWrapDorsum(c, W, G); c.clip();
    const lu = W.light[0] * W.d[0] + W.light[1] * W.d[1], lc = P(lu * half * 0.5, kv + W.palmL * 0.3);
    c.fillStyle = rg(c, lc[0], lc[1], 1, half * 1.6, [[0, col(S.light, 0.75)], [0.45, col(S.light, 0.15)], [1, col(S.dark, 0.35)]]); c.fillRect(-1e4, -1e4, 2e4, 2e4);
    // toward the knuckle row the hand turns over the held thing: a little darker; toward the wrist, soft
    const kq = P(0, kv), wq = P(0, wv); c.fillStyle = lg(c, kq[0], kq[1], wq[0], wq[1], [[0, col(S.dark, 0.18)], [0.3, col(S.dark, 0)], [1, col(S.dark, 0.1)]]); c.fillRect(-1e4, -1e4, 2e4, 2e4);
    if (!W.young) { // tendons fanning from the wrist to the knuckles, and a vein
        c.strokeStyle = col(S.light, 0.35 * (W.tendon ?? 1)); c.lineWidth = W.fw * 0.14; for (const f of F) { const a = P(f.u * 0.35, wv - W.palmL * 0.1), b = P(f.u * 0.95, kv + W.fw * 0.25); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        c.strokeStyle = col('#7a8aa8', 0.16 * (W.tendon ?? 1)); c.lineWidth = W.fw * 0.16; const v0 = P(-wh * 0.2, wv), v1 = P(-half * 0.1, kv + W.palmL * 0.45), v2 = P(-half * 0.55, kv + W.palmL * 0.15); c.beginPath(); c.moveTo(v0[0], v0[1]); c.quadraticCurveTo(v1[0], v1[1], v2[0], v2[1]); c.stroke();
        if (W.spots) for (const [su, sv_, sr] of W.spots) { const p = P(su * half, kv + sv_ * W.palmL); c.fillStyle = col('#a8704a', 0.22); c.beginPath(); c.ellipse(p[0], p[1], sr * W.fw * 0.3, sr * W.fw * 0.22, 0.4, 0, TAU); c.fill(); }
    }
    c.restore();
    // the wrist crease (a baby's soft ring), or a sleeve
    if (W.young) { const a = P(-wh * 0.92, wv + W.palmL * 0.12), b = P(wh * 0.92, wv + W.palmL * 0.12), m = P(0, wv + W.palmL * 0.24); c.strokeStyle = col(S.dark, 0.32); c.lineWidth = Math.max(0.8, W.fw * 0.1); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke(); }
    if (typeof W.sleeve === 'function') W.sleeve(c, W, anchor, wrist, fr);
    else if (W.sleeve) { const se = [lerp(anchor[0], wrist[0], 0.7), lerp(anchor[1], wrist[1], 0.7)]; c.fillStyle = W.ink; b5Cap(c, anchor[0], anchor[1], fr * 1.3, se[0], se[1], fr * 1.22, W.inkW); c.fill(); azGripSeg(c, W, anchor, se, fr * 1.3, fr * 1.22, { fill: W.sleeve, skin: { base: W.sleeve, light: ttHex(mix(W.sleeve, '#ffffff', 0.35)), dark: ttHex(mix(W.sleeve, '#000000', 0.4)) } }); }
    // the fingers: the far ones first, so each nearer finger's edge overlaps the next (they press together)
    const order = F.slice().sort((A, B) => Math.abs(B.e) - Math.abs(A.e));
    for (const f of order) {
        azGripSeg(c, W, f.base, f.mid, f.r0, f.r1, { along: [0.32 * g, 0] });
        azGripSeg(c, W, f.mid, f.tip, f.r1, f.r2, { along: [0, 0.3 * g] });
        // a soft fold where the finger bends over the top (middle joint) and, on an adult, two crease lines
        const dx = f.tip[0] - f.base[0], dy = f.tip[1] - f.base[1], L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
        c.strokeStyle = col(S.dark, (W.young ? 0.22 : 0.3) * g); c.lineWidth = Math.max(0.7, W.fw * 0.07);
        for (const dd of W.young ? [0] : [-0.1, 0.1]) { const cx = f.mid[0] + dx / L * W.fw * dd, cy = f.mid[1] + dy / L * W.fw * dd; c.beginPath(); c.moveTo(cx - px * f.r1 * 0.62, cy - py * f.r1 * 0.62); c.quadraticCurveTo(cx - dx / L * W.fw * 0.1, cy - dy / L * W.fw * 0.1, cx + px * f.r1 * 0.62, cy + py * f.r1 * 0.62); c.stroke(); }
        // the nail: near the tip, short (the tip turns away from us), with a glint
        if (g > 0.4) { const tx = f.tip[0] - f.mid[0], ty = f.tip[1] - f.mid[1], l2 = Math.hypot(tx, ty) || 1, nx_ = f.mid[0] + tx * 0.7, ny_ = f.mid[1] + ty * 0.7;
            c.save(); c.translate(nx_, ny_); c.rotate(Math.atan2(ty, tx)); c.globalAlpha = clamp((g - 0.4) / 0.3);
            c.fillStyle = W.young ? '#fde6e0' : '#f4d6cc'; c.strokeStyle = col(S.dark, 0.45); c.lineWidth = Math.max(0.6, W.fw * 0.05);
            const nl = l2 * (W.young ? 0.32 : 0.4), nw = f.r2 * 1.25; c.beginPath(); c.roundRect(-nl * 0.45, -nw / 2, nl, nw, Math.min(nl, nw) * 0.45); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-nl * 0.05, -nw * 0.18, nl * 0.22, nw * 0.12, 0, 0, TAU); c.fill(); c.restore(); }
        if (W.ring && f.k === W.ringK) { const rp = [lerp(f.base[0], f.mid[0], 0.38), lerp(f.base[1], f.mid[1], 0.38)], ang = Math.atan2(f.mid[1] - f.base[1], f.mid[0] - f.base[0]);
            c.save(); c.translate(rp[0], rp[1]); c.rotate(ang); c.fillStyle = lg(c, 0, -f.r0, 0, f.r0, [[0, '#7a5416'], [0.35, '#ffe9a8'], [0.6, '#d0a040'], [1, '#6a4410']]);
            c.beginPath(); c.roundRect(-f.r0 * 0.28, -f.r0 * 1.02, f.r0 * 0.56, f.r0 * 2.04, f.r0 * 0.2); c.fill(); c.restore(); }
    }
    // the creases between neighbouring fingers, and the knuckles where the fingers leave the hand
    for (let k = 0; k < F.length - 1; k++) { const A = F[k], B = F[k + 1], a = [(A.base[0] + B.base[0]) / 2, (A.base[1] + B.base[1]) / 2], m = [(A.mid[0] + B.mid[0]) / 2, (A.mid[1] + B.mid[1]) / 2];
        c.strokeStyle = col(S.dark, 0.38 * g); c.lineWidth = Math.max(0.7, W.fw * 0.08); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0], m[1]); c.stroke(); }
    for (const f of F) { const q = [f.base[0] + W.n[0] * f.r0 * 0.35, f.base[1] + W.n[1] * f.r0 * 0.35], ang = Math.atan2(W.d[1], W.d[0]);
        if (W.young) { c.fillStyle = col(S.dark, 0.3 * g); c.beginPath(); c.ellipse(q[0], q[1], f.r0 * 0.24, f.r0 * 0.13, ang, 0, TAU); c.fill(); }
        else { c.fillStyle = col(S.light, 0.4 * g); c.beginPath(); c.ellipse(q[0], q[1], f.r0 * 0.5, f.r0 * 0.28, ang, 0, TAU); c.fill(); } }
    // an adult's thumb over the top (it can stroke along the held thing)
    if (W.thumb && W.thumb !== 'tuck') { const T = W.thumb, s = W.thumbSide, su = T.u + Math.sin((T.s || 0) * Math.PI) * W.sp * 0.7;
        const t0 = P(s * half * 0.9, kv + W.palmL * 0.55), t1 = P(su - s * W.sp * 0.1, W.R * 0.55), t2 = P(su + s * W.sp * 0.25, -W.R * 0.3);
        azGripAO(c, [t1, t2].map(p => [p[0] - 1, p[1] + 2]), W.fw * 1.0, 0.3);
        c.fillStyle = W.ink; b5Cap(c, t0[0], t0[1], W.fw * 0.66, t1[0], t1[1], W.fw * 0.56, W.inkW); c.fill(); b5Cap(c, t1[0], t1[1], W.fw * 0.56, t2[0], t2[1], W.fw * 0.48, W.inkW); c.fill();
        azGripSeg(c, W, t0, t1, W.fw * 0.66, W.fw * 0.56); azGripSeg(c, W, t1, t2, W.fw * 0.56, W.fw * 0.48);
        const tx = t2[0] - t1[0], ty = t2[1] - t1[1]; c.save(); c.translate(t1[0] + tx * 0.68, t1[1] + ty * 0.68); c.rotate(Math.atan2(ty, tx)); c.fillStyle = '#f4d6cc'; c.strokeStyle = col(S.dark, 0.45); c.lineWidth = W.fw * 0.05;
        c.beginPath(); c.roundRect(-W.fw * 0.25, -W.fw * 0.3, W.fw * 0.55, W.fw * 0.6, W.fw * 0.22); c.fill(); c.stroke(); c.restore(); }
    c.restore();
}
