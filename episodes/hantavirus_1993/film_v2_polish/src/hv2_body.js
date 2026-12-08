// ============================================================================
// HANTAVIRUS V2 · full-body figure (forward kinematics) for a modern cast with bare or clothed limbs.
// Replaces the tube-and-ball look of the Tetanus figure for full shots: every limb is one continuous silhouette
// (thigh + knee + shin share a single ink outline, drawn as a stroked-then-filled union), muscle contours are built
// from width stations on both sides of the bone (quadriceps / hamstring, calf, biceps / triceps, brachioradialis),
// form shade and lit edges follow the limb through its joints, and the whole body is grounded by a contact solver:
// the lowest of heels, toes, knees (and braced hands) is put on the ground, so weight never floats.
// Pose angles are in radians, measured in the figure's frame (dir = 1 faces screen right):
//   sp  spine lean from vertical (+ forward)        ch  extra bend of the upper spine     nk  neck bend (+ head down)
//   l?  legs:  th thigh angle from straight down (+ forward), kn knee flex (+ shin swings back), fa foot angle (0 flat,
//         + toes down; PI/2 toes tucked under, PI instep on the floor)
//   a?  arms:  sh upper arm from straight down (+ forward), el elbow flex (+ forearm forward/up), wr wrist, curl;
//         or to: [x, y] a hand target in ground coordinates (two-bone IK, bend +-1)
// The head is the Tetanus/Kuru face (hvFace, scale 0.31) so faces match the close-ups exactly.
// ============================================================================
'use strict';
const HB = { thigh: 246, shin: 234, foot: 96, ankH: 44, upper: 168, fore: 156, spine: 300 };
const HB_POSE0 = { lift: 0, sp: 0.04, ch: 0, nk: 0, tilt: 0, turn: 0.35, headTurn: null, twist: 0, breath: 0,
    lN: { th: 0.06, kn: 0.06, fa: 0 }, lF: { th: -0.05, kn: 0.05, fa: 0 },
    aN: { sh: 0.1, el: 0.25, wr: 0, curl: 0.42 }, aF: { sh: -0.06, el: 0.22, wr: 0, curl: 0.48 }, ex: {}, ground: true };
// ---------------------------------------------------------------- pose utilities
function hbClone(p) { return JSON.parse(JSON.stringify(p)); }
function hbPose(o = {}) { const p = hbClone(HB_POSE0); for (const k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && p[k] && typeof p[k] === 'object') Object.assign(p[k], o[k]); else p[k] = o[k]; } return p; }
function hbLerp(a, b, u) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => hbLerp(v, b[i], u));
    if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = (k in a && k in b) ? hbLerp(a[k], b[k], u) : (k in b ? (typeof b[k] === 'number' ? hbLerp(0, b[k], u) : (u < 0.5 && k in a ? a[k] : b[k])) : (typeof a[k] === 'number' ? hbLerp(a[k], 0, u) : (u < 0.5 ? a[k] : undefined))); return o; }
    return u < 0.5 ? a : b;
}
// keyframed pose: keys = [[t, poseObj, ease?], ...]; ease 'io' (default), 'in', 'out', 'hit' (fast in, overshoot settle)
function hbKeys(t, keys) {
    if (t <= keys[0][0]) return hbPose(keys[0][1]);
    for (let i = 0; i < keys.length - 1; i++) {
        const [t0, a] = keys[i], [t1, b, e] = keys[i + 1];
        if (t <= t1) { let u = clamp((t - t0) / (t1 - t0));
            u = e === 'in' ? u * u * u : e === 'out' ? 1 - Math.pow(1 - u, 3) : e === 'lin' ? u : e === 'hit' ? (u < 1 ? 1 - Math.pow(1 - u, 4) : 1) : u * u * (3 - 2 * u);
            return hbPose(hbLerp(hbPose(a), hbPose(b), u)); }
    }
    return hbPose(keys[keys.length - 1][1]);
}
// a damped overshoot after an impact at t0 (pure function of t): 0 before, rises to 1, rings and settles
function hbSettle(t, t0, f = 9, d = 7) { const x = t - t0; if (x <= 0) return 0; return 1 - Math.exp(-d * x) * Math.cos(f * x); }
// ---------------------------------------------------------------- skeleton
function hbSolve(p, P) {
    const fem = !!P.female, sp = p.sp, sp1 = sp + p.ch;
    const u0 = [Math.sin(sp), -Math.cos(sp)], u1 = [Math.sin(sp1), -Math.cos(sp1)], q0 = [Math.cos(sp), Math.sin(sp)], q1 = [Math.cos(sp1), Math.sin(sp1)];
    const R = [0, 0], L2 = HB.spine * 0.5;
    const C = [R[0] + u0[0] * L2, R[1] + u0[1] * L2], Sc = [C[0] + u1[0] * L2, C[1] + u1[1] * L2];
    const tf = clamp(0.5 + 1.2 * Math.abs(p.turn), 0.5, 1.05), sw = fem ? 104 : 128;
    const J = { R, C, Sc, u0, u1, q0, q1, tf, sw, hw: fem ? 92 : 84, fem };
    const hs = (fem ? 40 : 36) * tf; J.hip = { N: [R[0] + q0[0] * hs - u0[0] * 26, R[1] + q0[1] * hs - u0[1] * 26], F: [R[0] - q0[0] * hs - u0[0] * 30, R[1] - q0[1] * hs - u0[1] * 30] };
    J.leg = {};
    for (const k of ['N', 'F']) { const L = p['l' + k], H_ = J.hip[k];
        const K = [H_[0] + Math.sin(L.th) * HB.thigh, H_[1] + Math.cos(L.th) * HB.thigh], a2 = L.th - L.kn;
        const A = [K[0] + Math.sin(a2) * HB.shin, K[1] + Math.cos(a2) * HB.shin];
        const fa = L.fa ?? 0, ca = Math.cos(fa), sa = Math.sin(fa), Fp = (x, y) => [A[0] + x * ca - y * sa, A[1] + x * sa + y * ca];
        J.leg[k] = { H: H_, K, A, a1: L.th, a2, fa, heel: Fp(-30, HB.ankH), ball: Fp(62, HB.ankH), toe: Fp(HB.foot, HB.ankH - 4), Fp,
            kb: [K[0] + Math.sin(a2 - Math.PI / 2) * 0 + Math.sin((L.th + a2) / 2 + Math.PI * 0) * 0, K[1] + 30] }; }
    // ground contact: the lowest point of the feet (and of the knees when they bend past 70 degrees) rests on y = 0
    let low = -Infinity;
    for (const k of ['N', 'F']) { const l = J.leg[k]; low = Math.max(low, l.heel[1], l.ball[1], l.toe[1]); if (p['l' + k].kn > 1.2) low = Math.max(low, l.K[1] + 30); }
    if (p.ground === false) low = 0;
    const dy = -low - p.lift; J.dy = dy;
    return J;
}
// ---------------------------------------------------------------- limb geometry: width stations around a joint chain
// chain: [[x,y], [x,y], [x,y]]; st: per segment [[u, front, back], ...] (front = the side the limb's normal (dy,-dx) faces)
function hbPieces(chain, st, ext = 10) {
    const out = [];
    for (let s = 0; s < chain.length - 1; s++) {
        const [x0, y0] = chain[s], [x1, y1] = chain[s + 1], L = Math.hypot(x1 - x0, y1 - y0) || 1, d = [(x1 - x0) / L, (y1 - y0) / L], n = [d[1], -d[0]];
        const F = [], B = [];
        for (const [u, wf, wb] of st[s]) { const e = (u === 0 ? -ext : u === 1 ? ext : 0), cx = x0 + d[0] * (u * L + e), cy = y0 + d[1] * (u * L + e);
            F.push([cx + n[0] * wf, cy + n[1] * wf]); B.push([cx - n[0] * wb, cy - n[1] * wb]); }
        out.push(F.concat(B.reverse()));
    }
    return out;
}
function hbJoint(x, y, r, n = 14) { const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return P; }
function hbUnionPath(ctx, pieces) { ctx.beginPath(); for (const pc of pieces) { if (pc.circle) { ctx.moveTo(pc.x + pc.r, pc.y); ctx.arc(pc.x, pc.y, pc.r, 0, TAU); continue; } const pts = pc; const n = pts.length;
        ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
            ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } ctx.closePath(); } }
// draw a union of pieces: one ink outline, a base fill, then form shade (core shadow on the side away from the key)
// and a lit edge (toward the key) that run continuously along the chain, through the joints
function hbDrawUnion(ctx, pieces, base, chain, widths, lx, o = {}) {
    const ink = o.ink ?? 'rgba(30,16,10,0.62)', iw = o.iw ?? 2.6;
    hbUnionPath(ctx, pieces); ctx.strokeStyle = ink; ctx.lineWidth = iw * 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = base; hbUnionPath(ctx, pieces); ctx.fill();
    if (!chain) return;
    ctx.save(); hbUnionPath(ctx, pieces); ctx.clip();
    const k = o.dark ?? 0;
    if (k > 0) { ctx.fillStyle = `rgba(10,6,14,${k})`; ctx.fillRect(-3000, -3000, 6000, 6000); }
    // offsets of the chain toward the shadow and the light (per joint, using the local normal)
    const off = (sgn, f) => chain.map((p, i) => { const a = chain[Math.max(0, i - 1)], b = chain[Math.min(chain.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], s = Math.sign(n[0] * lx || 1) * sgn; return [p[0] + n[0] * widths[i] * f * s, p[1] + n[1] * widths[i] * f * s]; });
    const line = (pts, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); };
    const sh = off(-1, 1.0), wm = Math.max(...widths);
    const sc = o.shadow ?? 'rgba(40,14,20,';
    line(sh, wm * 1.3, sc + '0.16)'); line(sh, wm * 0.85, sc + '0.18)'); line(sh, wm * 0.45, sc + '0.2)');
    const li = off(1, 0.78); const lc = o.light ?? 'rgba(255,236,210,';
    line(li, wm * 0.42, lc + (0.12 * (o.lightK ?? 1)) + ')'); line(li, wm * 0.18, lc + (0.16 * (o.lightK ?? 1)) + ')');
    if (o.rim) { const ri = off(1, 1.05); line(ri, 7, col(o.rim, 0.5 * (o.rimK ?? 1))); }
    ctx.restore();
}
// ---------------------------------------------------------------- widths (anatomy)
// legs: thigh (quad in front, hamstring behind), knee, calf bulge behind the upper shin, slim ankle
function hbLegSt(fem, bulk = 1) { const m = fem ? 0.92 : 1;
    return [[[0, 50 * m * bulk, 52 * m * bulk], [0.3, 50 * m * bulk, 44 * m * bulk], [0.62, 42 * m * bulk, 36 * m * bulk], [0.88, 32 * m, 30 * m], [1, 28 * m, 27 * m]],
            [[0, 27 * m, 28 * m], [0.12, 26 * m, 36 * m * bulk], [0.3, 24 * m, 38 * m * bulk], [0.55, 19 * m, 26 * m], [0.82, 15 * m, 17 * m], [1, 15 * m, 16 * m]]]; }
function hbArmSt(fem, bulk = 1) { const m = fem ? 0.86 : 1;
    return [[[0, 38 * m * bulk, 38 * m * bulk], [0.18, 36 * m * bulk, 34 * m * bulk], [0.45, 31 * m * bulk, 30 * m * bulk], [0.8, 24 * m, 24 * m], [1, 22 * m, 23 * m]],
            [[0, 22 * m, 23 * m], [0.18, 26 * m * bulk, 24 * m], [0.45, 22 * m, 20 * m], [0.8, 15 * m, 15 * m], [1, 14 * m, 14 * m]]]; }
// clothes stations (looser, straighter)
function hbTrouserSt(fem, loose = 1) { const a = fem ? 48 : 54, b = fem ? 34 : 38;
    return [[[0, a * loose, a * loose], [0.5, (a - 4) * loose, (a - 6) * loose], [1, (b + 2) * loose, (b + 2) * loose]], [[0, (b + 2) * loose, (b + 2) * loose], [0.5, b * loose, b * loose], [1, (b - 2) * loose, (b - 2) * loose]]]; }
function hbSleeveSt(fem, loose = 1, cut = 1) { const m = fem ? 0.88 : 1;
    return [[[0, 42 * m * loose, 42 * m * loose], [0.5, 36 * m * loose, 36 * m * loose], [1, 30 * m * loose, 30 * m * loose]], [[0, 30 * m * loose, 30 * m * loose], [0.5, 26 * m * loose, 26 * m * loose], [cut, 23 * m * loose, 23 * m * loose]]]; }
// ---------------------------------------------------------------- outfits
// colours per outfit; P.outfit selects (runner, casual, flannel, doc, cdc, elder, rn, fian, sweeper)
const HB_OUT = {
    runner:  { top: '#f2efe8', trim: '#1e4a8a', shorts: '#1e2c5a', sock: '#ecebe6', shoe: 'runner' },
    casual:  { top: '#5a2a2a', legs: '#3a4a66', shoe: 'sneaker', sleeve: 'short' },
    flannel: { top: '#7a2a24', check: '#2a1a18', legs: '#34445e', shoe: 'boot', sleeve: 'long' },
    fian:    { top: '#4a6a9a', under: '#ece4d4', legs: '#2e3e5a', shoe: 'boot', sleeve: 'long', jacket: true },
    doc:     { top: '#f2f4f4', under: '#9ab4d4', legs: '#5a5a62', shoe: 'oxford', sleeve: 'long', coat: true },
    cdc:     { top: '#e8ecee', legs: '#e8ecee', shoe: 'bootie', sleeve: 'long', tyvek: true, glove: '#6a8ac8' },
    elder:   { top: '#5a1e4a', skirt: '#2a3a6a', legs: '#2a3a6a', shoe: 'moccasin', sleeve: 'long', skirtL: 1 },
    rn:      { top: '#3a8a8a', legs: '#3a8a8a', shoe: 'sneaker', sleeve: 'short' },
};
function hbShoe(ctx, l, kind, k, lx, O, P) {
    ctx.save(); ctx.translate(l.A[0], l.A[1]); ctx.rotate(l.fa);
    const kd = kind || 'sneaker';
    if (kd === 'runner' || kd === 'sneaker') {
        const c = kd === 'runner' ? '#f4f4f2' : (O.shoeCol || '#e8e4dc');
        if (kd === 'runner') { ctx.fillStyle = O.sock || '#ecebe6'; ctx.beginPath(); ctx.roundRect(-20, -14, 40, 34, 8); ctx.fill(); }
        ctx.beginPath(); ctx.moveTo(-32, 6); ctx.quadraticCurveTo(-30, -4, -14, -2); ctx.quadraticCurveTo(20, -4, 44, 10); ctx.quadraticCurveTo(86, 18, 100, 34); ctx.quadraticCurveTo(102, 46, 92, 50); ctx.lineTo(-30, 50); ctx.quadraticCurveTo(-40, 30, -32, 6); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, -6, 0, 50, [[0, '#ffffff'], [0.6, c], [1, shade(c, 0.25 + k)]]); ctx.fill(); ctx.strokeStyle = 'rgba(30,26,30,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.moveTo(-28, 26); ctx.quadraticCurveTo(30, 14, 84, 30); ctx.lineTo(90, 38); ctx.quadraticCurveTo(30, 28, -30, 38); ctx.closePath(); ctx.fill();
        if (kd === 'runner') { ctx.strokeStyle = '#b0242a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(30, 10, 62, 18); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(80,80,90,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 10, 2 + i * 3); ctx.lineTo(28 + i * 10, -2 + i * 3); ctx.stroke(); }
        ctx.fillStyle = '#4a4a50'; ctx.fillRect(-32, 48, 128, 7); ctx.fillStyle = '#f0f0ec'; ctx.fillRect(-32, 42, 126, 7);
    } else {
        const c = kd === 'boot' ? '#5a3a22' : kd === 'moccasin' ? '#8a6040' : kd === 'bootie' ? '#dfe6ea' : '#1e1612';
        ctx.beginPath(); if (kd === 'boot') { ctx.moveTo(-26, -40); ctx.lineTo(22, -42); ctx.lineTo(22, 0); } else ctx.moveTo(-26, 0);
        ctx.quadraticCurveTo(60, 8, 96, 32); ctx.quadraticCurveTo(100, 48, 88, 52); ctx.lineTo(-30, 52); ctx.quadraticCurveTo(-36, 20, -26, kd === 'boot' ? -40 : 0); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, -40, 0, 52, [[0, tint(c, 0.15)], [0.6, c], [1, shade(c, 0.4 + k)]]); ctx.fill(); ctx.strokeStyle = 'rgba(24,14,10,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = shade(c, 0.55); ctx.fillRect(-30, 46, 124, 7);
        if (kd === 'moccasin') { ctx.fillStyle = '#c8c0b0'; for (let i = 0; i < 6; i++) { ellipse(ctx, 10 + i * 12, 16 + i * 2, 3, 3); ctx.fill(); } }
        if (kd === 'bootie') { ctx.strokeStyle = 'rgba(120,130,140,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 30, 6); ctx.quadraticCurveTo(-6 + i * 30, 26, -14 + i * 30, 44); ctx.stroke(); } }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- the figure
// hbFig(ctx, x, y, s, P, pose, Lt, t, o) : feet on the ground at (x, y); returns screen points {head, hN, hF, hip, kN, kF, aN, aF, top}
function hbFig(ctx, x, y, s, P, pose, Lt, t, o = {}) {
    const p = hbPose(pose), d = p.dir ?? 1, out = P.outfit || 'casual', O = Object.assign({}, HB_OUT[out] || HB_OUT.casual, P.colors || {});
    const S = P.skin, fem = !!P.female, lx = (Lt.x ?? 0.5) * d;
    const X = p.ex || {}, heave = X.shoulders || 0, br = Math.sin(t * 2.1 + (P.seed || 1)) * 3 + p.breath * 6;
    const J = hbSolve(p, P);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); ctx.translate(0, J.dy);
    const M = v => [x + v[0] * s * d, y + (v[1] + J.dy) * s];
    // shoulders (girdle rises with heaving breaths and shrugs)
    const { Sc, u1, q1, tf, sw } = J;
    const shY = -heave * 22 - br * 0.6;
    // in a turned (3/4) figure the shoulder line stays near horizontal in screen space as the spine bends forward (it is
    // a world-horizontal axis seen obliquely); it foreshortens as the back comes level
    const sp1 = p.sp + p.ch, tk = clamp(Math.abs(p.turn) * 2.2), qa = sp1 * (1 - tk), qs = [Math.cos(qa), Math.sin(qa)], fsh = 1 - 0.4 * tk * Math.abs(Math.sin(sp1));
    const shN = [Sc[0] + qs[0] * sw * 0.6 * tf * fsh - u1[0] * 6, Sc[1] + qs[1] * sw * 0.6 * tf * fsh - u1[1] * 6 + shY], shF = [Sc[0] - qs[0] * sw * 0.56 * tf * fsh - u1[0] * 10, Sc[1] - qs[1] * sw * 0.56 * tf * fsh - u1[1] * 10 + shY];
    // arms (FK or IK)
    const arm = (k, sh0) => { const A = p['a' + k];
        if (A.toC) { const c = J.C, sp1 = p.sp + p.ch, ox = A.toC[0], oy = A.toC[1]; A.to = [c[0] + ox * Math.cos(sp1) - oy * Math.sin(sp1), c[1] + ox * Math.sin(sp1) + oy * Math.cos(sp1) + J.dy]; }
        if (A.to) { const tx = A.to[0], ty = A.to[1] - J.dy, r1 = ttIk2(sh0[0], sh0[1], tx, ty, HB.upper, HB.fore, 1), r2 = ttIk2(sh0[0], sh0[1], tx, ty, HB.upper, HB.fore, -1), r = A.bend === 1 ? r1 : A.bend === -1 ? r2 : (r1[1] >= r2[1] ? r1 : r2);
            return { S: sh0, E: [r[0], r[1]], W: [r[2], r[3]], wr: A.wr || 0, curl: A.curl ?? 0.4, A }; }
        const a1 = (p.sp + p.ch) + A.sh, E = [sh0[0] + Math.sin(a1) * HB.upper, sh0[1] + Math.cos(a1) * HB.upper], a2 = a1 + A.el, W_ = [E[0] + Math.sin(a2) * HB.fore, E[1] + Math.cos(a2) * HB.fore];
        return { S: sh0, E, W: W_, wr: A.wr || 0, curl: A.curl ?? 0.4, A }; };
    const AN = arm('N', shN), AF = arm('F', shF);
    const far = 0.3;
    // ---- shadow on the ground under the figure
    if (o.shadow !== false) { const gx = (J.leg.N.A[0] + J.leg.F.A[0]) / 2, gw = Math.abs(J.leg.N.toe[0] - J.leg.F.heel[0]) * 0.6 + 120; ctx.save(); ctx.translate(0, -J.dy); contactShadow(ctx, gx + (o.shX || 0), 0, gw, o.shA ?? 0.45); ctx.restore(); }
    // ---- draw order: far arm, far leg, torso, near leg, near arm, head
    const drawLeg = (k, kk) => hbLeg(ctx, J.leg[k], P, O, kk, lx, Lt, fem, p);
    const drawArm = (A, kk, near) => hbArm(ctx, A, P, O, kk, lx, Lt, fem, near, p, t);
    const armBehind = o.armBehind || p.armBehind;
    drawArm(AF, far, false);
    if (O.skirtL) hbSkirt(ctx, J, P, O, far, lx, Lt, true, p, t);
    drawLeg('F', far);
    if (armBehind) drawArm(AN, 0.05, true);
    hbTorso(ctx, J, P, O, shN, shF, lx, Lt, p, t, heave);
    drawLeg('N', 0);
    if (O.skirtL) hbSkirt(ctx, J, P, O, 0, lx, Lt, false, p, t);
    if (O.coat) hbCoat(ctx, J, P, O, lx, Lt, p, t);
    // neck and head
    const nb = [Sc[0] - u1[0] * 6, Sc[1] - u1[1] * 6 + shY * 0.5], na = p.sp + p.ch + p.nk;
    const hd = [nb[0] + Math.sin(na) * 92 + (p.headX || 0), nb[1] - Math.cos(na) * 92 + (p.headY || 0)];
    const headFirst = !armBehind && (AN.W[1] < nb[1] - 40);   // a hand raised to the face is drawn over the head
    ctx.fillStyle = lg(ctx, nb[0] - 30, 0, nb[0] + 30, 0, [[0, shade(S.base, 0.45)], [0.6 - lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    tube(ctx, nb[0], nb[1] + 20, lerp(nb[0], hd[0], 0.62), lerp(nb[1], hd[1], 0.62), 31 * (P.neck || 1), 29 * (P.neck || 1)); ctx.fill();
    if (O.tyvek) { ctx.fillStyle = '#e4e8ea'; tube(ctx, nb[0], nb[1] + 24, lerp(nb[0], hd[0], 0.35), lerp(nb[1], hd[1], 0.35), 40, 38); ctx.fill(); }
    if (!armBehind && !headFirst) drawArm(AN, 0, true);
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.scale(d, 1);
    hvFace(ctx, 0, 0, 0.31 * (P.headS || 1), P, Object.assign({ yaw: p.headTurn ?? p.turn, blink: blinkAt(t, P.seed || 3) }, X, { roll: (X.roll || 0) + (p.tilt || 0) * d + (na - p.sp * 0.6) * 0.35 * d }), Lt, t, { bust: false, small: true });
    ctx.restore();
    if (!armBehind && headFirst) drawArm(AN, 0, true);
    if (p.hold) p.hold(ctx, AN, AF, J);
    ctx.restore();
    return { head: M(hd), hN: M(AN.W), hF: M(AF.W), hip: M(J.R), kN: M(J.leg.N.K), kF: M(J.leg.F.K), aN: M(J.leg.N.A), aF: M(J.leg.F.A), toeN: M(J.leg.N.toe), toeF: M(J.leg.F.toe), chest: M(J.C), sh: M(Sc) };
}
// legs: skin (runner) or trousers; shoes
function hbLeg(ctx, l, P, O, k, lx, Lt, fem, p) {
    const chain = [l.H, l.K, l.A], S = P.skin;
    const bare = P.outfit === 'runner';
    if (bare || P.outfit === 'elder') {
        const st = hbLegSt(fem, P.bulk || 1), pcs = hbPieces(chain, st); pcs.push(hbJoint(l.K[0], l.K[1], 27 * (fem ? 0.92 : 1)));
        hbDrawUnion(ctx, pcs, S.base, chain, [50, 28, 16], lx, { dark: k * 0.75, shadow: 'rgba(60,20,16,', rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * (1 - k) });
        if (bare) {   // anatomy accents: vastus medialis teardrop above the knee, the patella, the tibia, the calf split
            ctx.save(); hbUnionPath(ctx, pcs); ctx.clip();
            const t1 = [Math.sin(l.a1), Math.cos(l.a1)], n1 = [t1[1], -t1[0]], t2 = [Math.sin(l.a2), Math.cos(l.a2)], n2 = [t2[1], -t2[0]];
            ctx.strokeStyle = col(S.dark, 0.22 * (1 - k * 0.5)); ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(l.K[0] - t1[0] * 70 + n1[0] * 10, l.K[1] - t1[1] * 70 + n1[1] * 10); ctx.quadraticCurveTo(l.K[0] - t1[0] * 26 + n1[0] * 30, l.K[1] - t1[1] * 26 + n1[1] * 30, l.K[0] - t1[0] * 6 + n1[0] * 20, l.K[1] - t1[1] * 6 + n1[1] * 20); ctx.stroke();
            ctx.fillStyle = col(S.light, 0.18 * (1 - k)); ctx.beginPath(); ctx.ellipse(l.K[0] + n1[0] * 14, l.K[1] + n1[1] * 14, 15, 19, l.a1 * -1, 0, TAU); ctx.fill();
            ctx.strokeStyle = col(S.light, 0.22 * (1 - k)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(l.K[0] + t2[0] * 40 + n2[0] * 14, l.K[1] + t2[1] * 40 + n2[1] * 14); ctx.lineTo(l.K[0] + t2[0] * 180 + n2[0] * 8, l.K[1] + t2[1] * 180 + n2[1] * 8); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.18); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(l.K[0] + t2[0] * 30 - n2[0] * 26, l.K[1] + t2[1] * 30 - n2[1] * 26); ctx.quadraticCurveTo(l.K[0] + t2[0] * 80 - n2[0] * 30, l.K[1] + t2[1] * 80 - n2[1] * 30, l.K[0] + t2[0] * 130 - n2[0] * 16, l.K[1] + t2[1] * 130 - n2[1] * 16); ctx.stroke();
            ctx.restore();
            // fitted running shorts: from the hip to a third of the thigh, split hem, a white piping
            const sst = [[[0, 55, 55], [0.5, 53, 49], [1, 50, 45]]], spc = hbPieces([l.H, [lerp(l.H[0], l.K[0], 0.34), lerp(l.H[1], l.K[1], 0.34)]], sst, 6);
            hbDrawUnion(ctx, spc, O.shorts, [l.H, [lerp(l.H[0], l.K[0], 0.34), lerp(l.H[1], l.K[1], 0.34)]], [56, 50], lx, { dark: k * 0.7, shadow: 'rgba(0,0,20,', lightK: 0.7 });
            const e = [lerp(l.H[0], l.K[0], 0.34), lerp(l.H[1], l.K[1], 0.34)], n = [Math.cos(l.a1), -Math.sin(l.a1)];
            ctx.strokeStyle = col('#f4f0e8', 0.75 * (1 - k * 0.6)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(e[0] + n[0] * 50, e[1] + n[1] * 50 - 4); ctx.lineTo(e[0] - n[0] * 46, e[1] - n[1] * 46 - 4); ctx.stroke();
        }
    } else {
        const loose = P.outfit === 'cdc' ? 1.22 : P.outfit === 'doc' ? 1.04 : 1;
        const st = hbTrouserSt(fem, loose), pcs = hbPieces(chain, st); pcs.push(hbJoint(l.K[0], l.K[1], (fem ? 36 : 40) * loose));
        const c = O.legs;
        hbDrawUnion(ctx, pcs, c, chain, [52, 40, 36], lx, { dark: k * 0.7, shadow: 'rgba(10,10,30,', lightK: 0.8, rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * 0.6 * (1 - k) });
        ctx.save(); hbUnionPath(ctx, pcs); ctx.clip();
        const t1 = [Math.sin(l.a1), Math.cos(l.a1)], n1 = [t1[1], -t1[0]], t2 = [Math.sin(l.a2), Math.cos(l.a2)], n2 = [t2[1], -t2[0]];
        // folds: knee creases (more when bent), a seam, denim wear on the thigh, stacking at the ankle
        const bend = clamp((l.a1 - l.a2) / 1.5);
        ctx.strokeStyle = col(shade(c, 0.6), 0.5); ctx.lineWidth = 2.5;
        for (let i = 0; i < 3 + Math.round(bend * 3); i++) { const o_ = -30 + i * 14; ctx.beginPath(); ctx.moveTo(l.K[0] - t1[0] * (o_ + 20) - n1[0] * 36, l.K[1] - t1[1] * (o_ + 20) - n1[1] * 36); ctx.quadraticCurveTo(l.K[0] - t1[0] * o_, l.K[1] - t1[1] * o_, l.K[0] - t1[0] * (o_ + 6) + n1[0] * 30, l.K[1] - t1[1] * (o_ + 6) + n1[1] * 30); ctx.stroke(); }
        ctx.strokeStyle = col(tint(c, 0.3), 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(l.H[0] + n1[0] * 30, l.H[1] + n1[1] * 30); ctx.lineTo(l.K[0] + n1[0] * 22, l.K[1] + n1[1] * 22); ctx.lineTo(l.A[0] + n2[0] * 18, l.A[1] + n2[1] * 18); ctx.stroke();
        if (P.outfit === 'casual' || P.outfit === 'flannel' || P.outfit === 'fian') { ctx.fillStyle = col(tint(c, 0.35), 0.22); ctx.beginPath(); ctx.ellipse(lerp(l.H[0], l.K[0], 0.5) + n1[0] * 18, lerp(l.H[1], l.K[1], 0.5) + n1[1] * 18, 20, 60, -l.a1, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = col(shade(c, 0.5), 0.45); ctx.lineWidth = 2.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(l.A[0] - t2[0] * (20 + i * 14) - n2[0] * 32, l.A[1] - t2[1] * (20 + i * 14) - n2[1] * 32); ctx.quadraticCurveTo(l.A[0] - t2[0] * (30 + i * 14), l.A[1] - t2[1] * (30 + i * 14), l.A[0] - t2[0] * (16 + i * 14) + n2[0] * 32, l.A[1] - t2[1] * (16 + i * 14) + n2[1] * 32); ctx.stroke(); }
        ctx.restore();
    }
    hbShoe(ctx, l, O.shoe, k, lx, O, P);
}
// arms: bare (runner, elder short? no) or sleeves; hands (gloved for the CDC suit)
function hbArm(ctx, A, P, O, k, lx, Lt, fem, near, p, t) {
    const chain = [A.S, A.E, A.W], S = P.skin;
    const bare = P.outfit === 'runner';
    const st = hbArmSt(fem, P.bulk || 1), pcs = hbPieces(chain, st, 0); pcs.push(hbJoint(A.E[0], A.E[1], 22 * (fem ? 0.86 : 1)));
    pcs.push(hbJoint(A.S[0], A.S[1] + 4, 37 * (fem ? 0.86 : 1)));
    hbDrawUnion(ctx, pcs, S.base, chain, [38, 23, 14], lx, { dark: k * 0.75, shadow: 'rgba(60,20,16,', rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * (1 - k) });
    if (bare) { ctx.save(); hbUnionPath(ctx, pcs); ctx.clip(); const t1 = [A.E[0] - A.S[0], A.E[1] - A.S[1]], L = Math.hypot(t1[0], t1[1]) || 1, n1 = [t1[1] / L, -t1[0] / L];
        ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(A.S[0] + t1[0] * 0.15 + n1[0] * 6, A.S[1] + t1[1] * 0.15 + n1[1] * 6); ctx.quadraticCurveTo(A.S[0] + t1[0] * 0.4 + n1[0] * 26, A.S[1] + t1[1] * 0.4 + n1[1] * 26, A.S[0] + t1[0] * 0.25 + n1[0] * 34, A.S[1] + t1[1] * 0.25 + n1[1] * 34); ctx.stroke();   // deltoid insertion
        ctx.restore(); }
    // sleeves
    const sl = O.sleeve, tc = O.top;
    if (!bare && sl) {
        const cut = sl === 'short' ? 0 : 1;
        const loose = O.tyvek ? 1.25 : O.coat ? 1.12 : O.jacket ? 1.12 : 1.02;
        const chainS = sl === 'short' ? [A.S, [lerp(A.S[0], A.E[0], 0.55), lerp(A.S[1], A.E[1], 0.55)]] : chain;
        const sst = hbSleeveSt(fem, loose, 0.9), pcsS = hbPieces(chainS, sl === 'short' ? [[[0, 42, 42], [1, 36, 36]]] : sst); if (sl !== 'short') pcsS.push(hbJoint(A.E[0], A.E[1], 30 * loose));
        pcsS.push(hbJoint(A.S[0], A.S[1] + 4, 41 * loose));
        const sc = O.jacket ? O.top : O.coat ? O.top : tc;
        hbDrawUnion(ctx, pcsS, sc, chainS, sl === 'short' ? [44, 38] : [44, 32, 26], lx, { dark: k * 0.7, shadow: 'rgba(16,10,30,', lightK: 0.8, rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * 0.6 * (1 - k) });
        ctx.save(); hbUnionPath(ctx, pcsS); ctx.clip();
        if (P.outfit === 'flannel') { ctx.strokeStyle = col(O.check, 0.35); ctx.lineWidth = 6; for (let i = -12; i < 12; i++) { ctx.beginPath(); ctx.moveTo(A.S[0] + i * 26 - 300, A.S[1] - 300); ctx.lineTo(A.S[0] + i * 26 + 300, A.S[1] + 300); ctx.stroke(); ctx.beginPath(); ctx.moveTo(A.S[0] + i * 26 + 300, A.S[1] - 300); ctx.lineTo(A.S[0] + i * 26 - 300, A.S[1] + 300); ctx.stroke(); } }
        // elbow folds
        if (sl !== 'short') { const bend = clamp(Math.abs(p['a' + (near ? 'N' : 'F')].el || 0.5) / 1.5); ctx.strokeStyle = col(shade(sc, 0.55), 0.45 + 0.2 * bend); ctx.lineWidth = 2.4;
            for (let i = 0; i < 2 + Math.round(bend * 2); i++) { ctx.beginPath(); ctx.moveTo(A.E[0] - 26 + i * 6, A.E[1] - 10 - i * 12); ctx.quadraticCurveTo(A.E[0], A.E[1] - i * 12 + 6, A.E[0] + 24, A.E[1] - 12 - i * 12); ctx.stroke(); } }
        ctx.restore();
        if (sl !== 'short' && !O.tyvek) { const a = Math.atan2(A.W[1] - A.E[1], A.W[0] - A.E[0]); ctx.save(); ctx.translate(lerp(A.E[0], A.W[0], 0.86), lerp(A.E[1], A.W[1], 0.86)); ctx.rotate(a); ctx.fillStyle = O.coat ? O.under : shade(sc, 0.12 + k); ctx.beginPath(); ctx.roundRect(-8, -26, 18, 52, 5); ctx.fill(); ctx.restore(); }
    }
    // the hand: rotated with the wrist, a little drag on fast moves (the pose supplies wr)
    const fa = Math.atan2(A.W[1] - A.E[1], A.W[0] - A.E[0]), wa = fa + (A.wr || 0) * (near ? 1 : -1);
    const Sk = O.glove ? { base: O.glove, dark: '#2a3a6a', light: '#a8c0ff' } : (k ? { base: ttHex(mix(S.base, '#000000', k * 0.6)), dark: S.dark, light: S.light } : S);
    ttHand(ctx, A.W[0] + Math.cos(wa) * 20, A.W[1] + Math.sin(wa) * 20, 0.36 * (fem ? 0.92 : 1), wa + Math.PI / 2, near ? 1 : -1, Sk, { x: lx, rim: Lt.rim || '#fff0c8' }, { arm: false, curl: A.curl ?? 0.4, spread: A.A.spread ?? 0.1, back: A.A.back ?? true });
}
// the torso: one anatomical contour along the (bent) spine; tops per outfit
function hbTorsoPts(J, shN, shF, w = {}) {
    const { R, u0, u1, q0, q1, hw, sw, tf } = J, fem = J.fem;
    const at = (u, half, side) => { const uu = u <= 0.5 ? u : 0.5, uv = Math.max(0, u - 0.5), L = HB.spine;
        const cx = R[0] + u0[0] * uu * L + u1[0] * uv * L, cy = R[1] + u0[1] * uu * L + u1[1] * uv * L, q = u > 0.5 ? q1 : q0; return [cx + q[0] * half * side, cy + q[1] * half * side]; };
    const wd = (fem ? [66, 88, 58, 72, 80] : [58, 70, 66, 84, 96]).map((v, i) => v * (w.k ? w.k[i] ?? 1 : 1)), tw = tf;
    const nk = 30;
    const rgt = [at(-0.2, wd[0] * 0.8, 1), at(0, wd[1] * tw, 1), at(0.32, wd[2] * tw, 1), at(0.62, wd[3] * tw, 1), at(0.86, wd[4] * tw, 1), [shN[0] + q1[0] * 26, shN[1] + q1[1] * 26 + 20], [shN[0] + q1[0] * 6 - u1[0] * 34, shN[1] - u1[1] * 34], at(1.04, nk + 10, 1), at(1.08, nk, 1)];
    const lft = [at(1.08, nk, -1), at(1.04, nk + 10, -1), [shF[0] - q1[0] * 6 - u1[0] * 32, shF[1] - u1[1] * 32], [shF[0] - q1[0] * 26, shF[1] - q1[1] * 26 + 20], at(0.86, wd[4] * tw, -1), at(0.62, wd[3] * tw, -1), at(0.32, wd[2] * tw, -1), at(0, wd[1] * tw, -1), at(-0.2, wd[0] * 0.8, -1)];
    return { pts: rgt.concat(lft), at };
}
function hbTorso(ctx, J, P, O, shN, shF, lx, Lt, p, t, heave) {
    const S = P.skin, { pts, at } = hbTorsoPts(J, shN, shF), out = P.outfit;
    const chain = [at(-0.1, 0, 1), at(0.5, 0, 1), at(1.0, 0, 1)];
    // skin first (it shows at the neckline and the armholes)
    hbDrawUnion(ctx, [pts], S.base, chain, [80, 76, 90], lx, { shadow: 'rgba(60,20,16,', rim: Lt.rim, rimK: Lt.rimK ?? 0.8 });
    const top = O.top;
    if (out === 'runner') {
        // the singlet: scoop neck, deep armholes, ends at the hips over the shorts' waistband
        const sing = [at(-0.04, 88 * J.tf, 1), at(0.32, 70 * J.tf, 1), at(0.62, 72 * J.tf, 1), at(0.84, 66 * J.tf, 1), at(1.0, 50, 1), at(1.06, 34, 1), at(0.9, 18, 1), at(0.86, 0, 1), at(0.9, 18, -1), at(1.06, 34, -1), at(1.0, 50, -1), at(0.84, 66 * J.tf, -1), at(0.62, 72 * J.tf, -1), at(0.32, 70 * J.tf, -1), at(-0.04, 88 * J.tf, -1)];
        // shorts block first (under the singlet hem)
        const sh = [at(-0.2, 62, 1), at(0.08, 82 * J.tf, 1), at(0.08, 82 * J.tf, -1), at(-0.2, 62, -1)];
        hbDrawUnion(ctx, [sh], O.shorts, chain.slice(0, 2), [80, 70], lx, { shadow: 'rgba(0,0,20,', lightK: 0.6 });
        hbDrawUnion(ctx, [sing], top, chain, [80, 72, 60], lx, { shadow: 'rgba(30,30,60,', lightK: 0.5, rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * 0.7 });
        ctx.save(); hbUnionPath(ctx, [sing]); ctx.clip();
        { const tr = [at(0.62, 72 * J.tf, 1), at(0.84, 66 * J.tf, 1), at(1.0, 50, 1), at(1.06, 34, 1), at(0.9, 18, 1), at(0.86, 0, 1), at(0.9, 18, -1), at(1.06, 34, -1), at(1.0, 50, -1), at(0.84, 66 * J.tf, -1), at(0.62, 72 * J.tf, -1)];
          ctx.strokeStyle = O.trim; ctx.lineWidth = 10; smoothPath(ctx, tr, false, 0.5); ctx.stroke(); }
        // sweat patch down the sternum, fabric creases at the waist
        ctx.fillStyle = 'rgba(150,140,120,0.22)'; const c = at(0.7, 0, 1); ellipse(ctx, c[0], c[1], 40, 70, p.sp); ctx.fill();
        ctx.strokeStyle = 'rgba(120,120,130,0.35)'; ctx.lineWidth = 2.2; for (let i = 0; i < 4; i++) { const a = at(0.1 + i * 0.07, 60, -1), b = at(0.16 + i * 0.07, 60, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 10, b[0], b[1]); ctx.stroke(); }
        // the race bib, pinned, rotated with the torso
        const bc = at(0.52, 0, 1); ctx.save(); ctx.translate(bc[0], bc[1]); ctx.rotate(p.sp * 0.9 + p.ch * 0.5); ctx.scale(0.75 + 0.25 * J.tf, 1);
        ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-48, -40, 96, 80); ctx.fillStyle = '#b0242a'; ctx.fillRect(-48, -40, 96, 16);
        ctx.fillStyle = '#f6f2ea'; ctx.font = '800 11px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAY 1993 10K', 0, -32);
        ctx.fillStyle = '#1a1614'; ctx.font = '900 40px Inter'; ctx.fillText('214', 0, 10); ctx.fillStyle = '#c0c4c8'; for (const [a, b] of [[-42, -34], [42, -34], [-42, 34], [42, 34]]) { ellipse(ctx, a, b, 3, 3); ctx.fill(); }
        ctx.restore(); ctx.restore();
        return;
    }
    // generic tops: tee, flannel, denim jacket over a tee, white coat (front done in hbCoat), Tyvek, velvet blouse, scrubs
    const loose = O.tyvek ? 1.14 : O.coat ? 1.06 : 1.03;
    const shirt = [at(-0.1, 86 * J.tf * loose, 1), at(0.32, 74 * J.tf * loose, 1), at(0.62, 84 * J.tf * loose, 1), at(0.86, 94 * J.tf * loose, 1), [shN[0] + J.q1[0] * 34, shN[1] + 12], [shN[0] + J.q1[0] * 8 - J.u1[0] * 30, shN[1] - J.u1[1] * 30], at(1.05, 38, 1), at(1.0, 26, 1), at(1.0, 26, -1), at(1.05, 38, -1), [shF[0] - J.q1[0] * 8 - J.u1[0] * 28, shF[1] - J.u1[1] * 28], [shF[0] - J.q1[0] * 34, shF[1] + 12], at(0.86, 94 * J.tf * loose, -1), at(0.62, 84 * J.tf * loose, -1), at(0.32, 74 * J.tf * loose, -1), at(-0.1, 86 * J.tf * loose, -1)];
    if (O.skirtL || O.legs) { const lw = [at(-0.24, 72, 1), at(0.06, 86 * J.tf, 1), at(0.06, 86 * J.tf, -1), at(-0.24, 72, -1)]; hbDrawUnion(ctx, [lw], O.skirtL ? O.skirt : O.legs, chain.slice(0, 2), [80, 70], lx, { shadow: 'rgba(10,10,30,', lightK: 0.6 }); }
    const tc = O.coat ? O.under : O.jacket ? O.under : top;
    hbDrawUnion(ctx, [shirt], tc, chain, [86, 80, 94], lx, { shadow: 'rgba(16,10,30,', lightK: 0.8, rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * 0.7 });
    ctx.save(); hbUnionPath(ctx, [shirt]); ctx.clip();
    if (out === 'flannel') { ctx.strokeStyle = col(O.check, 0.32); ctx.lineWidth = 8; const c0 = at(0.5, 0, 1); for (let i = -10; i < 10; i++) { ctx.beginPath(); ctx.moveTo(c0[0] + i * 30, c0[1] - 300); ctx.lineTo(c0[0] + i * 30 + 40, c0[1] + 300); ctx.stroke(); ctx.beginPath(); ctx.moveTo(c0[0] - 300, c0[1] + i * 30); ctx.lineTo(c0[0] + 300, c0[1] + i * 30 + 20); ctx.stroke(); }
        ctx.strokeStyle = col('#f0d0a0', 0.16); ctx.lineWidth = 2; for (let i = -10; i < 10; i++) { ctx.beginPath(); ctx.moveTo(c0[0] + i * 30 + 14, c0[1] - 300); ctx.lineTo(c0[0] + i * 30 + 54, c0[1] + 300); ctx.stroke(); } }
    if (out === 'elder') { // velvet sheen and silver buttons down the front, the squash-blossom necklace
        const c = at(0.72, 0, 1); ctx.fillStyle = rg(ctx, c[0] + lx * 40, c[1], 10, 140, [[0, 'rgba(255,200,240,0.22)'], [1, 'rgba(255,200,240,0)']]); ctx.fillRect(c[0] - 200, c[1] - 200, 400, 400);
        for (let i = 0; i < 4; i++) { const b = at(0.92 - i * 0.12, 0, 1); ctx.fillStyle = '#d8dce0'; ellipse(ctx, b[0], b[1], 6, 6); ctx.fill(); }
        ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 3; const n0 = at(1.0, 34, -1), n1 = at(1.0, 34, 1), nm = at(0.78, 0, 1); ctx.beginPath(); ctx.moveTo(n0[0], n0[1]); ctx.quadraticCurveTo(nm[0] - 30, nm[1], nm[0], nm[1]); ctx.quadraticCurveTo(nm[0] + 30, nm[1], n1[0], n1[1]); ctx.stroke();
        for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, px = lerp(n0[0], n1[0], u), py = lerp(n0[1], n1[1], u) + Math.sin(u * Math.PI) * (nm[1] - n0[1]); ctx.fillStyle = '#3ab0a0'; ellipse(ctx, px, py + 6, 6, 8); ctx.fill(); ctx.fillStyle = '#d8dce0'; ellipse(ctx, px, py - 2, 4, 4); ctx.fill(); }
        ctx.fillStyle = '#d8dce0'; ctx.beginPath(); ctx.arc(nm[0], nm[1] + 12, 14, 0, Math.PI); ctx.fill(); }
    if (O.tyvek) { const c0 = at(0.5, 0, 1), c1 = at(1.02, 0, 1); ctx.fillStyle = '#c8ced2'; ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(p.sp); ctx.fillRect(-6, -200, 12, 320); ctx.restore();
        ctx.strokeStyle = 'rgba(120,130,140,0.4)'; ctx.lineWidth = 2.4; for (let i = 0; i < 8; i++) { const a = at(0.1 + i * 0.1, 80, (i % 2) ? 1 : -1), b = at(0.2 + i * 0.1, 10, (i % 2) ? 1 : -1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 - 16, b[0], b[1]); ctx.stroke(); }
        ctx.fillStyle = 'rgba(40,90,160,0.85)'; ctx.font = '800 20px Inter'; ctx.textAlign = 'center'; const tx = at(0.7, 46, 1); ctx.save(); ctx.translate(tx[0], tx[1]); ctx.rotate(p.sp); ctx.fillText('TYVEK', 0, 0); ctx.restore(); }
    if (out === 'rn') { const v0 = at(1.03, 30, -1), v1 = at(0.82, 0, 1), v2 = at(1.03, 30, 1); ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(v1[0], v1[1]); ctx.lineTo(v2[0], v2[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = shade(top, 0.4); ctx.lineWidth = 3; ctx.stroke(); }
    if (out === 'casual' || out === 'fian' || out === 'flannel' || out === 'doc') { // neckline / collar
        const n0 = at(1.04, 32, -1), n1 = at(1.04, 32, 1), nm = at(0.96, 0, 1); ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(n0[0], n0[1]); ctx.quadraticCurveTo(nm[0], nm[1] + 8, n1[0], n1[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(tc, 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(n0[0], n0[1]); ctx.quadraticCurveTo(nm[0], nm[1] + 8, n1[0], n1[1]); ctx.stroke(); }
    // fabric creases across the waist
    ctx.strokeStyle = col(shade(tc, 0.6), 0.35); ctx.lineWidth = 2.2; for (let i = 0; i < 3; i++) { const a = at(0.18 + i * 0.1, 70, -1), b = at(0.24 + i * 0.1, 70, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12, b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    if (O.jacket) {   // denim jacket: open front panels over the tee, copper buttons, stitched yoke
        for (const sd of [-1, 1]) { const pan = [at(-0.04, 86 * J.tf * 1.06, sd), at(0.32, 76 * J.tf * 1.06, sd), at(0.62, 86 * J.tf * 1.06, sd), at(0.86, 96 * J.tf * 1.06, sd), [ (sd > 0 ? shN : shF)[0] + sd * J.q1[0] * 34, (sd > 0 ? shN : shF)[1] + 12], at(1.05, 40, sd), at(0.7, 24, sd), at(0.3, 30, sd), at(-0.04, 34, sd)];
            hbDrawUnion(ctx, [pan], top, [at(0, 50, sd), at(0.5, 50, sd), at(1, 40, sd)], [60, 60, 50], lx, { shadow: 'rgba(10,10,30,', lightK: 0.7 });
            ctx.fillStyle = '#b87a40'; for (let i = 0; i < 3; i++) { const b = at(0.3 + i * 0.18, 36, sd); ellipse(ctx, b[0], b[1], 5, 5); ctx.fill(); }
            ctx.strokeStyle = col('#e8c890', 0.4); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); const y0 = at(0.82, 90 * J.tf, sd), y1 = at(0.86, 30, sd); ctx.beginPath(); ctx.moveTo(y0[0], y0[1]); ctx.lineTo(y1[0], y1[1]); ctx.stroke(); ctx.setLineDash([]); }
    }
}
// the white coat's skirts hang to the knee, swinging with the stride; lapels over the shirt; stethoscope; ID badge
function hbCoat(ctx, J, P, O, lx, Lt, p, t) {
    const { at } = hbTorsoPts(J, [0, 0], [0, 0]);
    const kN = J.leg.N.K, kF = J.leg.F.K, hemY = Math.max(kN[1], kF[1]) + 30, kx0 = Math.min(kN[0], kF[0]), kx1 = Math.max(kN[0], kF[0]);
    // one garment: shoulders, sides, flaring skirts to the knee; the front opening shows the shirt and tie
    const L = [at(1.03, 40, -1), at(0.92, 98 * J.tf, -1), at(0.62, 88 * J.tf, -1), at(0.3, 82 * J.tf, -1), at(0.0, 86 * J.tf, -1), [Math.min(kx0 - 46, at(0, 90, -1)[0]), hemY]];
    const R_ = [[Math.max(kx1 + 50, at(0, 90, 1)[0]), hemY - 6], at(0.0, 88 * J.tf, 1), at(0.3, 84 * J.tf, 1), at(0.62, 90 * J.tf, 1), at(0.92, 100 * J.tf, 1), at(1.03, 40, 1)];
    const pts = L.concat(R_);
    hbDrawUnion(ctx, [pts], O.top, [at(1, 0, 1), at(0.4, 0, 1), [(kx0 + kx1) / 2, hemY]], [90, 90, 110], lx, { shadow: 'rgba(40,50,80,', lightK: 0.9, rim: Lt.rim, rimK: (Lt.rimK ?? 0.8) * 0.6 });
    ctx.save(); hbUnionPath(ctx, [pts]); ctx.clip();
    // the opening: shirt and tie in a V down to the second button, then the coat's front edges part over the trousers
    const n0 = at(1.02, 30, -1), n1 = at(1.02, 30, 1), v = at(0.48, 8, 1), b0 = at(0.2, 4, 1);
    ctx.fillStyle = O.under; ctx.beginPath(); ctx.moveTo(n0[0], n0[1]); ctx.lineTo(n1[0], n1[1]); ctx.lineTo(v[0] + 6, v[1]); ctx.lineTo(v[0] - 6, v[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a1e24'; const tk = at(0.98, 0, 1), te = at(0.55, 0, 1); ctx.beginPath(); ctx.moveTo(tk[0] - 6, tk[1]); ctx.lineTo(tk[0] + 6, tk[1]); ctx.lineTo(te[0] + 10, te[1]); ctx.lineTo(te[0], te[1] + 14); ctx.lineTo(te[0] - 10, te[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,120,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(n0[0] - 6, n0[1]); ctx.lineTo(v[0] - 4, v[1]); ctx.lineTo(b0[0] - 10, b0[1]); ctx.lineTo((kx0 + kx1) / 2 - 10, hemY + 4); ctx.moveTo(n1[0] + 6, n1[1]); ctx.lineTo(v[0] + 6, v[1]); ctx.stroke();
    ctx.fillStyle = '#d0d4d8'; for (let i = 0; i < 3; i++) { const b = at(0.42 - i * 0.16, 2, 1); ellipse(ctx, b[0] + 8, b[1], 5, 5); ctx.fill(); }
    // lapels (soft shadows), pockets, drape folds
    ctx.strokeStyle = 'rgba(120,130,150,0.35)'; ctx.lineWidth = 2.2; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = at(0.15, 30 + i * 22, sd); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + sd * 8, (a[1] + hemY) / 2, a[0] + sd * (14 + i * 6), hemY); ctx.stroke(); }
    for (const sd of [-1, 1]) { const pk = at(0.12, 52 * J.tf, sd); ctx.strokeStyle = 'rgba(110,120,140,0.5)'; ctx.strokeRect(pk[0] - 26, pk[1] - 6, 52, 40); }
    ctx.restore();
    // stethoscope, badge
    const b = at(0.62, 34, -1);
    ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(n0[0], n0[1] + 4); ctx.quadraticCurveTo(n0[0] - 10, b[1], b[0], b[1] + 20); ctx.moveTo(n1[0], n1[1] + 4); ctx.quadraticCurveTo(n1[0] + 6, b[1] - 20, at(0.66, 34, 1)[0], at(0.66, 34, 1)[1]); ctx.stroke();
    ctx.fillStyle = '#c8ccd0'; ellipse(ctx, b[0], b[1] + 28, 12, 12); ctx.fill();
    const bd = at(0.76, 56 * J.tf, 1); ctx.fillStyle = '#f8f8f6'; ctx.fillRect(bd[0] - 14, bd[1] - 18, 28, 36); ctx.fillStyle = '#2a4a7a'; ctx.fillRect(bd[0] - 14, bd[1] - 18, 28, 8);
}
// long tiered skirt (the elder): hangs from the hips past the knees to the ankles, follows the knees, gathers in folds
function hbSkirt(ctx, J, P, O, k, lx, Lt, back, p, t) {
    const { at } = hbTorsoPts(J, [0, 0], [0, 0]);
    const kN = J.leg.N.K, kF = J.leg.F.K, aN = J.leg.N.A, aF = J.leg.F.A;
    const lo = Math.max(aN[1], aF[1]) - 30, xL = Math.min(kN[0], kF[0], aN[0], aF[0]) - 30, xR = Math.max(kN[0], kF[0], aN[0], aF[0]) + 34;
    const w0 = at(0.04, 72 * J.tf, -1), w1 = at(0.04, 72 * J.tf, 1);
    const sway = Math.sin(t * 2.4) * 8;
    const pts = back ? [w0, w1, [xR + 10, lo - 20], [xL - 10, lo - 20]] : [w0, w1, [Math.max(kN[0], kF[0]) + 70, (kN[1] + lo) / 2], [xR + 20 + sway, lo], [lerp(xL, xR, 0.5), lo + 12], [xL - 20 + sway, lo], [Math.min(kN[0], kF[0]) - 60, (kN[1] + lo) / 2]];
    hbDrawUnion(ctx, [pts], O.skirt, [[lerp(w0[0], w1[0], 0.5), w0[1]], [lerp(xL, xR, 0.5), lo]], [100, 160], lx, { dark: back ? 0.35 : k * 0.5, shadow: 'rgba(10,10,30,', lightK: 0.7, rim: Lt.rim, rimK: back ? 0 : 0.5 });
    if (!back) { ctx.save(); hbUnionPath(ctx, [pts]); ctx.clip();
        ctx.strokeStyle = col(shade(O.skirt, 0.5), 0.5); ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x0 = lerp(w0[0], w1[0], u), x1 = lerp(xL - 20, xR + 20, u) + sway * u; ctx.beginPath(); ctx.moveTo(x0, w0[1] + 20); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 6, lerp(w0[1], lo, 0.5), x1, lo); ctx.stroke(); }
        ctx.strokeStyle = col(tint(O.skirt, 0.3), 0.4); ctx.lineWidth = 5; for (const v of [0.42, 0.72]) { const yy = lerp(w0[1], lo, v); ctx.beginPath(); ctx.moveTo(xL - 40, yy + 10); ctx.quadraticCurveTo(lerp(xL, xR, 0.5), yy + 22, xR + 40, yy + 6); ctx.stroke(); }
        ctx.restore(); }
}
// ---------------------------------------------------------------- pose library
// running: one footfall per beat on the kick (stride = 2 beats). ph in [0,1) per stride; the near foot lands at 0.
function hbRunLeg(ph) {
    const K = [[0, 0.36, 0.22, -0.12], [0.1, 0.08, 0.5, 0], [0.24, -0.38, 0.32, 0.25], [0.32, -0.46, 0.5, 0.55], [0.45, -0.3, 1.65, 0.6], [0.62, 0.45, 1.45, 0.3], [0.8, 0.62, 0.55, 0.0], [1, 0.36, 0.22, -0.12]];
    for (let i = 0; i < K.length - 1; i++) if (ph <= K[i + 1][0]) { const a = K[i], b = K[i + 1], u = (ph - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return { th: lerp(a[1], b[1], e), kn: lerp(a[2], b[2], e), fa: lerp(a[3], b[3], e) }; }
    return { th: 0.36, kn: 0.22, fa: -0.12 };
}
function hbRun(t, o = {}) {
    const st = o.step ?? BM.beat, t0 = o.t0 ?? 0, ph = (((t - t0) / (st * 2)) % 1 + 1) % 1, phF = (ph + 0.5) % 1;
    const lN = hbRunLeg(ph), lF = hbRunLeg(phF);
    const sw = Math.sin(ph * TAU);   // arms swing against the legs
    const fl = Math.max(0, Math.sin(((ph % 0.5) / 0.5 - 0.3) * Math.PI / 0.7 * 1)) ;   // flight lift after toe-off
    const k = o.k ?? 1;
    return hbPose(Object.assign({ sp: 0.16 * k, ch: 0.04, nk: -0.05, lift: 22 * k * Math.max(0, Math.sin((((ph * 2) % 1) - 0.25) / 0.5 * Math.PI)) * ((((ph * 2) % 1) > 0.25 && ((ph * 2) % 1) < 0.75) ? 1 : 0), turn: o.turn ?? 0.3,
        lN: { th: lN.th * k, kn: lN.kn * k + 0.05, fa: lN.fa * k }, lF: { th: lF.th * k, kn: lF.kn * k + 0.05, fa: lF.fa * k },
        aN: { sh: -0.55 * sw * k, el: 1.45 - 0.25 * sw, curl: 0.62 }, aF: { sh: 0.55 * sw * k, el: 1.45 + 0.25 * sw, curl: 0.62 }, breath: 0.5 }, o.over || {}));
}
// walking: one footfall per beat (heel strike on the kick)
function hbWalkLeg(ph) {
    const K = [[0, 0.3, 0.04, -0.22], [0.15, 0.12, 0.16, 0], [0.4, -0.2, 0.06, 0], [0.55, -0.32, 0.3, 0.35], [0.7, -0.12, 0.95, 0.4], [0.85, 0.25, 0.45, 0.05], [1, 0.3, 0.04, -0.22]];
    for (let i = 0; i < K.length - 1; i++) if (ph <= K[i + 1][0]) { const a = K[i], b = K[i + 1], u = (ph - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return { th: lerp(a[1], b[1], e), kn: lerp(a[2], b[2], e), fa: lerp(a[3], b[3], e) }; }
    return { th: 0.3, kn: 0.04, fa: -0.22 };
}
function hbWalk(t, o = {}) {
    const st = o.step ?? BM.beat, t0 = o.t0 ?? 0, ph = (((t - t0) / (st * 2)) % 1 + 1) % 1, phF = (ph + 0.5) % 1, k = o.k ?? 1;
    const lN = hbWalkLeg(ph), lF = hbWalkLeg(phF), sw = Math.sin(ph * TAU);
    return hbPose(Object.assign({ sp: 0.05, ch: 0, turn: o.turn ?? 0.3, lift: 6 * Math.abs(Math.cos(ph * TAU)),
        lN: { th: lN.th * k, kn: lN.kn * k, fa: lN.fa * k }, lF: { th: lF.th * k, kn: lF.kn * k, fa: lF.fa * k },
        aN: { sh: -0.3 * sw * k, el: 0.3, curl: 0.45 }, aF: { sh: 0.3 * sw * k, el: 0.3, curl: 0.5 } }, o.over || {}));
}
// distance covered by a walk / run cycle (for planting feet on a scrolling ground)
function hbStride(kind = 'run') { return kind === 'run' ? 2 * (Math.sin(0.36) + Math.sin(0.38)) * (HB.thigh + HB.shin) * 0.56 : 2 * Math.sin(0.31) * (HB.thigh + HB.shin) * 0.95; }
function hbFigF(ctx, x, y, s, P, poseFn, Lt, t, o = {}) {
    // follow-through: the head and arms lag the body slightly (sampled from the pose a few frames earlier)
    const p = poseFn(t), lag = o.lag ?? 0.06;
    if (lag > 0) { const q = poseFn(t - lag); p.nk = lerp(p.nk, q.nk, 0.5); p.headX = (p.headX || 0); if (!p.aN.to) { p.aN.sh = lerp(p.aN.sh, q.aN.sh, 0.35); p.aN.el = lerp(p.aN.el, q.aN.el, 0.35); } if (!p.aF.to) { p.aF.sh = lerp(p.aF.sh, q.aF.sh, 0.35); p.aF.el = lerp(p.aF.el, q.aF.el, 0.35); } }
    return hbFig(ctx, x, y, s, P, p, Lt, t, o);
}
