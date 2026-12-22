// ============================================================================
// THE MAD HATTERS · V4 pass: a continuous arm (no rig circles at the joints)
// mhArm(ctx, sh, el, wr, o) draws shoulder → elbow → wrist as ONE smooth silhouette: a soft biceps swell, the elbow
// rounded on its outer side and creased on the inner side, the forearm swelling below the elbow and tapering to the
// wrist. A sleeve is drawn over it as a second silhouette (to the wrist with a cuff, or rolled up above the elbow),
// with folds gathered at the bend. Returns the wrist direction (for the hand's ang).
// o: { r0, r1, r2 (radii at shoulder, elbow, wrist), skin, sleeve, cuff, rolled (0..1 along the forearm where the
//      sleeve ends; 1 = to the wrist), Lt }
// ============================================================================
'use strict';
function mhArmSpine(sh, el, wr, r0, r1, r2, f = 1) {
    const L = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const pts = [[sh, r0], [L(sh, el, 0.45), lerp(r0, r1, 0.45) * 1.07], [el, r1], [L(el, wr, 0.3 * Math.min(1, f / 0.3)), r1 * 1.03]];
    if (f > 0.32) { pts.push([L(el, wr, lerp(0.3, f, 0.55)), lerp(r1 * 1.0, r2, lerp(0.3, f, 0.55))]); pts.push([L(el, wr, f), lerp(r1, r2, f)]); }
    return pts;
}
function mhArmOutline(ctx, sh, el, wr, pts) {
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const nA = nrm(sh, el), nB = nrm(el, wr), cr = (el[0] - sh[0]) * (wr[1] - el[1]) - (el[1] - sh[1]) * (wr[0] - el[0]);
    const side = sd => pts.map(([p, r], i) => { let n; if (i < 2) n = nA; else if (i === 2) { n = [nA[0] + nB[0], nA[1] + nB[1]]; const l = Math.hypot(n[0], n[1]) || 1; n = [n[0] / l, n[1] / l]; } else n = nB;
        // at the elbow: the outer side (away from the bend) keeps its full width, the inner side tucks into a crease
        const inner = i === 2 && Math.sign(cr) === sd, k = i === 2 ? (inner ? 0.78 : 1.06) : 1; return [p[0] + n[0] * r * k * sd, p[1] + n[1] * r * k * sd]; });
    const A = side(1), B = side(-1).reverse();
    const curve = Q => { for (let i = 1; i < Q.length - 1; i++) { const m = [(Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2]; ctx.quadraticCurveTo(Q[i][0], Q[i][1], m[0], m[1]); } ctx.lineTo(Q[Q.length - 1][0], Q[Q.length - 1][1]); };
    ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); curve(A);
    const e = pts[pts.length - 1], en = pts.length > 4 ? nB : nB, dir = [en[1], -en[0]];   // the end: a soft round over the wrist
    ctx.quadraticCurveTo(e[0][0] + dir[0] * e[1] * 0.5, e[0][1] + dir[1] * e[1] * 0.5, B[0][0], B[0][1]); curve(B);
    const s0 = pts[0]; ctx.quadraticCurveTo(s0[0][0] - (el[0] - sh[0]) * 0.18, s0[0][1] - (el[1] - sh[1]) * 0.18, A[0][0], A[0][1]); ctx.closePath();
    return { inner: Math.sign(cr), nA, nB };
}
function mhArmFill(ctx, sh, wr, colr, lx, r) {
    const dx = wr[0] - sh[0], dy = wr[1] - sh[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], c = [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2];
    ctx.fillStyle = lg(ctx, c[0] - n[0] * r * 2.2, c[1] - n[1] * r * 2.2, c[0] + n[0] * r * 2.2, c[1] + n[1] * r * 2.2, [[0, shade(colr, 0.38)], [0.5 + lx * 0.22, colr], [1, shade(colr, 0.42)]]);
}
function mhArm(ctx, sh, el, wr, o = {}) {
    const Lt = o.Lt || { x: -0.5 }, lx = Lt.x ?? 0.5, r0 = o.r0 ?? 52, r1 = o.r1 ?? 40, r2 = o.r2 ?? 30, S = o.skin, sl = o.sleeve, f = o.rolled ?? 1;
    ctx.save(); ctx.lineJoin = 'round';
    // the bare arm (only seen where the sleeve is rolled up)
    if (S && f < 1) { const P = mhArmSpine(sh, el, wr, r0 * 0.92, r1 * 0.9, r2, 1); mhArmOutline(ctx, sh, el, wr, P); mhArmFill(ctx, sh, wr, S.base, lx, r1); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.75); ctx.lineWidth = 2.4; ctx.stroke();
        // forearm muscle and the wrist bone, softly
        const b = [lerp(el[0], wr[0], 0.35), lerp(el[1], wr[1], 0.35)]; ctx.strokeStyle = col(S.dark, 0.18); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(lerp(el[0], wr[0], 0.8), lerp(el[1], wr[1], 0.8)); ctx.stroke(); }
    if (sl) {   // the sleeve: one silhouette from the shoulder to the cuff
        const P = mhArmSpine(sh, el, wr, r0, r1 * 1.08, r2 * 1.22, f), info = mhArmOutline(ctx, sh, el, wr, P);
        mhArmFill(ctx, sh, wr, sl, lx, r1); ctx.fill(); ctx.strokeStyle = col(shade(sl, 0.72), 0.8); ctx.lineWidth = 2.4; ctx.stroke();
        ctx.save(); ctx.clip();
        // folds: gathered on the inner side of the elbow (zig-zag), long drapes down the upper arm, the light edge
        const sd = info.inner, n = [info.nA[0] + info.nB[0], info.nA[1] + info.nB[1]], nl = Math.hypot(n[0], n[1]) || 1, N = [n[0] / nl * sd, n[1] / nl * sd];
        const ua = [el[0] - sh[0], el[1] - sh[1]], ul = Math.hypot(ua[0], ua[1]) || 1, U = [ua[0] / ul, ua[1] / ul];
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) { const c0 = [el[0] + U[0] * k * r1 * 0.38 + N[0] * r1 * 0.45, el[1] + U[1] * k * r1 * 0.38 + N[1] * r1 * 0.45];
            ctx.strokeStyle = col(shade(sl, 0.6), 0.55 - Math.abs(k) * 0.1); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c0[0] + N[0] * r1 * 0.7, c0[1] + N[1] * r1 * 0.7);
            ctx.quadraticCurveTo(c0[0] - U[0] * 14 * (k % 2 ? 1 : -1), c0[1] - U[1] * 14 * (k % 2 ? 1 : -1), c0[0] - N[0] * r1 * 0.5, c0[1] - N[1] * r1 * 0.5); ctx.stroke();
            ctx.strokeStyle = col(tint(sl, 0.4), 0.35 - Math.abs(k) * 0.06); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c0[0] + N[0] * r1 * 0.6 + U[0] * 5, c0[1] + N[1] * r1 * 0.6 + U[1] * 5); ctx.lineTo(c0[0] - N[0] * r1 * 0.3 + U[0] * 5, c0[1] - N[1] * r1 * 0.3 + U[1] * 5); ctx.stroke(); }
        for (let k = 0; k < 3; k++) { const a = [lerp(sh[0], el[0], 0.15 + k * 0.12) + info.nA[0] * r0 * (k - 1) * 0.4, lerp(sh[1], el[1], 0.15 + k * 0.12) + info.nA[1] * r0 * (k - 1) * 0.4];
            ctx.strokeStyle = col(shade(sl, 0.55), 0.22); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + U[0] * 60 + info.nA[0] * 8, a[1] + U[1] * 60 + info.nA[1] * 8, a[0] + U[0] * 120, a[1] + U[1] * 120); ctx.stroke(); }
        ctx.restore();
        // the end of the sleeve: a buttoned cuff at the wrist, or the rolled band below the elbow
        const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]), ce = [lerp(el[0], wr[0], f), lerp(el[1], wr[1], f)], cr = lerp(r1, r2, f) * (f < 1 ? 1.28 : 1.25);
        if (f < 1) {   // the rolled sleeve: two soft rolls of cloth wrapped round the forearm, not a ring
            ctx.save(); ctx.translate(ce[0], ce[1]); ctx.rotate(fa); const c0 = o.cuff || sl;
            for (const [dx, k] of [[-22, 1.06], [4, 1.0]]) { ctx.fillStyle = lg(ctx, 0, -cr, 0, cr, [[0, shade(c0, 0.35)], [0.45 + lx * 0.2, tint(c0, 0.08)], [1, shade(c0, 0.45)]]);
                ctx.beginPath(); ctx.moveTo(dx - 14, -cr * k); ctx.bezierCurveTo(dx + 6, -cr * k - 6, dx + 18, -cr * k * 0.4, dx + 16, 0); ctx.bezierCurveTo(dx + 18, cr * k * 0.4, dx + 6, cr * k + 6, dx - 14, cr * k);
                ctx.bezierCurveTo(dx - 24, cr * k * 0.5, dx - 24, -cr * k * 0.5, dx - 14, -cr * k); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(c0, 0.7), 0.55); ctx.lineWidth = 2; ctx.stroke();
                ctx.strokeStyle = col(shade(c0, 0.55), 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx - 4, -cr * 0.6); ctx.quadraticCurveTo(dx + 4, 0, dx - 2, cr * 0.7); ctx.stroke(); }
            ctx.restore(); ctx.restore(); return Math.atan2(wr[1] - el[1], wr[0] - el[0]); }
        ctx.save(); ctx.translate(ce[0], ce[1]); ctx.rotate(fa); ctx.fillStyle = lg(ctx, 0, -cr, 0, cr, [[0, shade(o.cuff || sl, 0.3)], [0.4 + lx * 0.2, o.cuff || sl], [1, shade(o.cuff || sl, 0.4)]]);
        ctx.beginPath(); ctx.moveTo(-26, -cr); ctx.quadraticCurveTo(0, -cr - 3, 4, -cr * 0.92); ctx.quadraticCurveTo(10, 0, 4, cr * 0.92); ctx.quadraticCurveTo(0, cr + 3, -26, cr); ctx.quadraticCurveTo(-32, 0, -26, -cr); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(o.cuff || sl, 0.7), 0.7); ctx.lineWidth = 2; ctx.stroke();
        if (f >= 1) { ctx.fillStyle = '#e8e0c8'; ellipse(ctx, -12, -cr * 0.55, 4, 4); ctx.fill(); }
        ctx.restore();
    }
    ctx.restore();
    return Math.atan2(wr[1] - el[1], wr[0] - el[0]);
}
// choose the elbow for a shoulder and wrist with fixed bone lengths: 'low' (hangs lower), 'out' (+x), 'in' (-x), or a
// custom score function
function mhElbow(sh, wr, l1, l2, pick = 'low') {
    const j1 = ttIk2(sh[0], sh[1], wr[0], wr[1], l1, l2, 1), j2 = ttIk2(sh[0], sh[1], wr[0], wr[1], l1, l2, -1);
    const sc = typeof pick === 'function' ? pick : pick === 'out' ? j => j[0] : pick === 'in' ? j => -j[0] : j => j[1];
    const j = sc(j1) >= sc(j2) ? j1 : j2; return [j[0], j[1]];
}
