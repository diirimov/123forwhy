// ============================================================================
// THE POISONED CANDY · painter B: THE SWEET SELLER. His body (torso, neck, collar, cravat, waistcoat, watch chain, apron), his two arms
// (each one continuous line from its own shoulder: shirt sleeve, rolled cuff at the elbow, bare forearm and KH hand in one drawing) and
// the shots M2 (reveal), C1 (the odd peppermint), C2 (shrug, cheaper price, welcome). Head: pcBillyHead (pc_cast.js).
// Man coordinates = stall coordinates (0,0 the middle of the counter's front edge, counter top y -92..0). Frames f = t * 60.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- tracks: monotone cubic through [frame, value] keys (no unwanted overshoot;
// an overshoot happens only where a key asks for it, and the motion turns there smoothly)
const MRTAN = new WeakMap();
function mrTan(K) {
    let m = MRTAN.get(K); if (m) return m; const n = K.length, d = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / Math.max(1e-6, K[i + 1][0] - K[i][0]));
    m = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) continue; const a = (d[i - 1] + d[i]) / 2, lim = 2.6 * Math.min(Math.abs(d[i - 1]), Math.abs(d[i])); m[i] = Math.sign(a) * Math.min(Math.abs(a), lim); }
    MRTAN.set(K, m); return m;
}
function mrV(K, f) {
    const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (f > K[i + 1][0]) i++;
    const m = mrTan(K), h = K[i + 1][0] - K[i][0], u = (f - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * K[i + 1][1] + (u3 - u2) * h * m[i + 1];
}
// rows [f, v1, v2, ...] + names -> { name: track }
const mrTab = (names, rows) => { const o = {}; names.forEach((n, i) => o[n] = rows.map(r => [r[0], r[i + 1]])); return o; };
const mrAll = (T, f) => { const o = {}; for (const k in T) o[k] = mrV(T[k], f); return o; };
// faces: [[frame, {controls}], ...]; a control that a key does not name is at rest there
const MRREST = { smile: 0, cheek: 0, open: 0, upper: 0, lidU: 1, lidL: 0, lidUL: 0, lidUR: 0, lidLL: 0, lidLR: 0, browIn: 0, browOut: 0, browPinch: 0, browInL: 0, browInR: 0, browOutL: 0, browOutR: 0, press: 0, skew: 0, sad: 0, mL: 0, mR: 0, pupil: 1, tw: 0, nose: 0, blinkL: 0, blinkR: 0, jawX: 0, wide: 0 };
function mrFaces(keys) { const names = new Set(); for (const [, q] of keys) for (const k in q) names.add(k); const T = {}; for (const n of names) T[n] = keys.map(([f, q]) => [f, q[n] ?? MRREST[n] ?? 0]); return T; }
const mrBlinkAt = (f, L) => { let v = 0; for (const q of L) { const d = f - q; if (d > -0.5 && d < 9) v = Math.max(v, d < 3 ? smooth(d / 3) : 1 - smooth((d - 4) / 5)); } return v; };
const MRLT = { x: 0.6, rim: '#ffbe70', rimK: 1.05, amb: '#241422', sh: 1.12, glint: '#ffdca0' };    // the warm lantern, upper right
const MRLDIR = [0.62, -0.72];
const MRSH = ['#d8cdb6', '#f6eeda', '#6e6478'];                                                        // shirt: base, lit, cool shade
const MRHS = 0.66;                                                                                    // head scale in man units
const MRKS = 0.86;                                                                                    // hand scale (middle finger 256 * s from the wrist)
const MRL1 = 318, MRL2 = 282;                                                                          // upper arm, forearm

// ---------------------------------------------------------------- hand poses
const MRP = {
    rest: { f: [[-0.05, 0.22, 0.34, 0.20], [0, 0.30, 0.40, 0.24], [0.06, 0.40, 0.46, 0.28], [0.13, 0.46, 0.50, 0.30]], th: [0.55, 0.40, 0.85, 0.16, 0.20] },
    soft: { f: [[-0.09, 0.10, 0.20, 0.12], [-0.01, 0.22, 0.30, 0.18], [0.07, 0.34, 0.40, 0.22], [0.18, 0.44, 0.46, 0.26]], th: [0.80, 0.24, 0.95, 0.08, 0.10] },
    open: { f: [[-0.15, 0.02, 0.08, 0.05], [-0.02, 0.08, 0.12, 0.08], [0.10, 0.16, 0.18, 0.12], [0.26, 0.22, 0.24, 0.16]], th: [0.95, 0.20, 0.95, 0.02, 0.02] },
    hold: { f: [[-0.04, 0.30, 0.55, 0.38], [0.00, 0.80, 1.05, 0.55], [0.06, 1.00, 1.15, 0.60], [0.14, 1.10, 1.10, 0.55]], th: [0.62, 0.62, 0.42, 0.16, 0.30] },
    reach: { f: [[-0.08, 0.10, 0.25, 0.18], [0.00, 0.55, 0.75, 0.40], [0.08, 0.80, 0.90, 0.45], [0.16, 0.90, 0.90, 0.45]], th: [0.92, 0.44, 0.70, 0.06, 0.08] },
    twirl: { f: [[-0.04, 1.00, 1.00, 0.55], [0, 1.45, 1.70, 0.90], [0.04, 1.50, 1.70, 0.90], [0.10, 1.50, 1.65, 0.85]], th: [0.49, 0.42, 1.00, 0.50, 0.25] },
    under: { f: [[-0.05, 0.35, 0.55, 0.40], [0.00, 0.55, 0.85, 0.50], [0.05, 0.90, 1.10, 0.55], [0.12, 1.05, 1.10, 0.55]], th: [0.80, 0.45, 0.75, 0.10, 0.20] },
    grip2: { f: [[-0.04, 0.45, 0.70, 0.40], [0, 0.55, 0.80, 0.45], [0.04, 0.65, 0.85, 0.45], [0.08, 0.75, 0.80, 0.45]], th: [0.85, 0.75, 0.45, 0.10, 0.12] },
    knock: { f: [[-0.03, 0.12, 0.12, 0.08], [0, 1.05, 1.30, 0.70], [0.03, 1.15, 1.35, 0.70], [0.08, 1.20, 1.30, 0.70]], th: [0.40, 0.72, 0.55, 0.40, 0.45] },
    grip: { f: [[-0.04, 0.55, 0.85, 0.50], [0, 0.62, 0.92, 0.52], [0.04, 0.70, 0.95, 0.52], [0.08, 0.78, 0.92, 0.50]], th: [0.80, 0.52, 0.50, 0.18, 0.24] },
    chalk: { f: [[0.00, 0.76, 0.92, 0.42], [0.02, 0.95, 1.20, 0.60], [0.06, 1.12, 1.30, 0.65], [0.12, 1.20, 1.25, 0.60]], th: [0.40, 0.70, 0.30, 0.12, 0.16] },
    wipe: { f: [[-0.08, 0.06, 0.10, 0.06], [-0.01, 0.10, 0.12, 0.08], [0.06, 0.16, 0.18, 0.10], [0.16, 0.24, 0.24, 0.14]], th: [0.62, 0.30, 0.90, 0.10, 0.12] },
};
const mrPose = (f, K) => { let i = 0; while (i < K.length - 1 && f >= K[i + 1][0]) i++; if (i >= K.length - 1) return MRP[K[i][1]]; const u = clamp((f - K[i][0]) / (K[i + 1][0] - K[i][0])); return KH.mix(MRP[K[i][1]], MRP[K[i + 1][1]], smoother(u)); };
const mrWrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const mrAng = (a, b, u) => a + mrWrap(b - a) * u;
// where a point of the hand lies, seen from its wrist
function mrOff(o, how) { const G = KH.hand(Object.assign({}, o, { x: 0, y: 0 })); if (how === 'pinch') { const a = G.tip(0), b = G.tip(4); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } if (how === 'thumb') { const a = G.tip(4); return [a[0], a[1]]; } if (how === 'pads') { const a = G.tip(0), b = G.tip(1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } return [0, 0]; }
// the wrist that puts the named point of this hand on (px, py)
function mrAt(how, px, py, a, roll, pitch, pose, h, z = 60) { const off = mrOff({ s: MRKS * (1 + z / 2200), a, roll, pitch, h, K: 'm', p: MRP[pose] }, how); return [px - off[0], py - off[1]]; }
// the elbow of a two-bone arm lying in the picture, bent outward (away from the body)
function mrIK2(S, W, l1, l2, side) {
    const dx = W[0] - S[0], dy = W[1] - S[1], D = Math.hypot(dx, dy) || 1, d = clamp(D, Math.abs(l1 - l2) + 2, l1 + l2 - 1), n = [dx / D, dy / D], a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), s = side * -n[1] >= 0 ? 1 : -1;
    return [S[0] + n[0] * a - n[1] * h * s, S[1] + n[1] * a + n[0] * h * s];
}
const mrShAt = (body, f, side) => { const b = mrAll(body, f), br = Math.sin(f / 60 * 2.15 + 0.4), B = { x: b.x, y: b.y, tilt: b.tilt, tw: b.tw, shL: b.shL + 3 * br, shR: b.shR + 3 * br, br }; return mrShoulder(B, mrFrameOf(B), side); };
// an arm posed by its joints: rows [f, elbowX, elbowY, wristX, wristY, a, roll, pitch, z] in man units. Each key is kept as the angle and length of
// the upper arm from the shoulder, the angle and length of the forearm and the bend of the wrist: the arm keeps its length, the elbow stays an
// elbow, the hand can not flip
function mrJoint(rows, poses, h, body, side) {
    let p = null;
    const W = rows.map(([f, ex, ey, wx, wy, a, roll, pitch, z = 60]) => {
        const S = mrShAt(body, f, side); let t1 = Math.atan2(ey - S[1], ex - S[0]), t2 = Math.atan2(wy - ey, wx - ex), bend = mrWrap(a - t2);
        if (p) { t1 = p[0] + mrWrap(t1 - p[0]); t2 = p[1] + mrWrap(t2 - p[1]); bend = p[2] + mrWrap(bend - p[2]); }
        p = [t1, t2, bend];
        return [f, t1, Math.hypot(ex - S[0], ey - S[1]), t2, Math.hypot(wx - ex, wy - ey), bend, roll, pitch, z];
    });
    const T = mrTab(['t1', 'l1', 't2', 'l2', 'bend', 'roll', 'pitch', 'z'], W);
    return (f, t, S) => { const t1 = mrV(T.t1, f), l1 = mrV(T.l1, f), t2 = mrV(T.t2, f), l2 = mrV(T.l2, f), E = [S[0] + Math.cos(t1) * l1, S[1] + Math.sin(t1) * l1];
        return { E, H: { x: E[0] + Math.cos(t2) * l2, y: E[1] + Math.sin(t2) * l2, z: mrV(T.z, f), a: t2 + mrV(T.bend, f), roll: mrV(T.roll, f), pitch: mrV(T.pitch, f), h, p: KH.live(mrPose(f, poses), t, 0.022) } }; };
}
// a hand that stays where it is put (on the counter): the shoulder moves, the elbow gives
const mrPlant = (W, E2, H, side, l2 = 250) => ({ E: E2 || mrIK2(H.S, W, MRL1, l2, side), H: Object.assign({}, H, { x: W[0], y: W[1] }) });
// two eyes turn in on a near thing (face.conv). The shared rig has one gaze for both, so this adds the convergence for heads that ask for it
const mrEye0 = gzEye;
gzEye = function (ctx, P, C, e, s, Lt, t) { return mrEye0(ctx, P, C, e.conv ? Object.assign({}, e, { lookX: e.lookX - s * e.conv }) : e, s, Lt, t); };

// ---------------------------------------------------------------- the arm drawn: shoulder, elbow, and a KH hand whose forearm runs back to the elbow
function mrArmE(S, E, H, side, ez = 0) {
    const sz = 1 + H.z / 2200, armA = Math.atan2(H.y - E[1], H.x - E[0]), len = Math.hypot(H.x - E[0], H.y - E[1]), s = MRKS * sz;
    const G = KH.hand({ x: H.x, y: H.y, s, a: H.a, roll: H.roll, pitch: H.pitch, h: H.h, K: 'm', p: H.p, arm: { a: armA, len: Math.max(30, len / s + 6), w: 1.24 } });
    return { S, E, ez, W: [H.x, H.y], G, s, side, len, armA };
}
// the upper arm in its shirt sleeve: one tapered cloth tube with a round shoulder
function mrUpper(ctx, A, f) {
    const { S, E, side } = A, ez = 1 + A.ez / 2600, dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], n = [-u[1], u[0]];
    const bow = side * (n[0] * side > 0 ? 10 : -10), r = [[0.0, 57], [0.22, 58], [0.55, 51], [0.82, 49 * ez], [1.0, 53 * ez]];
    const P = (q, k) => { const b = Math.sin(Math.PI * q) * bow; return [S[0] + dx * q + n[0] * (k + b), S[1] + dy * q + n[1] * (k + b)]; };
    const L1 = r.map(([q, w]) => P(q, w)), R1 = r.map(([q, w]) => P(q, -w)), a0 = Math.atan2(n[1], n[0]), at = a => [S[0] + Math.cos(a) * 57, S[1] + Math.sin(a) * 57], cap = [];
    for (let i = 7; i >= 1; i--) cap.push(at(a0 + Math.PI * i / 8));
    const elb = []; for (let i = 1; i <= 7; i++) { const th = Math.PI * i / 8, w = 50 * ez; elb.push([E[0] + n[0] * Math.cos(th) * w + u[0] * Math.sin(th) * w * 0.86, E[1] + n[1] * Math.cos(th) * w + u[1] * Math.sin(th) * w * 0.86]); }
    const path = () => { smoothPath(ctx, R1.slice().reverse().concat(cap, L1, elb), true, 0.42); };
    // lit side
    const lit = n[0] * MRLDIR[0] + n[1] * MRLDIR[1] > 0 ? 1 : -1, c0 = P(0.5, 64 * lit), c1 = P(0.5, -64 * lit);
    path(); ctx.fillStyle = lg(ctx, c0[0], c0[1], c1[0], c1[1], [[0, MRSH[1]], [0.34, MRSH[0]], [0.62, cm(MRSH[0], MRSH[2], 0.30)], [0.70, cm(MRSH[0], MRSH[2], 0.66)], [1, cm(MRSH[0], MRSH[2], 0.9)]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    // gathers at the inner elbow and pulls from the armhole
    for (const [q, k, q2, k2, w] of [[0.60, 52, 0.76, 6, 7], [0.70, -54, 0.84, -2, 6], [0.86, 50, 0.93, -12, 8], [0.93, -48, 0.99, 6, 6], [0.16, -60, 0.40, -20, 6], [0.10, 30, 0.34, -16, 5]]) {
        const a = P(q, k * lit), b = P(q2, k2 * lit), m = P((q + q2) / 2 + 0.05, (k + k2) / 2 * lit);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.strokeStyle = col(MRSH[2], 0.62); ctx.lineWidth = w; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(a[0] + u[0] * 9, a[1] + u[1] * 9); ctx.quadraticCurveTo(m[0] + u[0] * 9, m[1] + u[1] * 9, b[0] + u[0] * 8, b[1] + u[1] * 8); ctx.strokeStyle = col('#fffaea', 0.5); ctx.lineWidth = w * 0.45; ctx.stroke();
    }
    ctx.restore();
    // ink: both sides and the outer round of the shoulder (the inner side grows out of the shirt without a line)
    ctx.strokeStyle = col(INK, 0.88); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    smoothPath(ctx, L1, false, 0.42); ctx.stroke(); smoothPath(ctx, R1, false, 0.42); ctx.stroke();
    smoothPath(ctx, [L1[L1.length - 1], ...elb, R1[R1.length - 1]], false, 0.42); ctx.stroke();
    const plus = side * n[0] >= 0, a = plus ? a0 : a0 + Math.PI, b = a0 + Math.PI * (plus ? 0.56 : 0.44);
    ctx.beginPath(); ctx.arc(S[0], S[1], 57, a, b, b < a); ctx.stroke();
}
// the bare forearm and hand (KH draws them as one), hairs, then the rolled sleeve round the elbow. things: held objects for KH.draw
function mrFore(ctx, A, t, things = [], opts = {}) {
    KH.ks(ctx);
    KH.draw(ctx, [{ G: A.G, S: SKD.billy, ink: 2.6, zb: opts.zb }].concat(things), { lt: MRLDIR });
    mrForeEnd(ctx, A, opts);
}
// both hands grip one thing: thumbs behind it, fingers over its front
function mrHoldBoth(ctx, A, B, t, draw) {
    KH.ks(ctx); const zb = { th: -40000 };
    KH.draw(ctx, [{ G: A.G, S: SKD.billy, ink: 2.6, zb }, { G: B.G, S: SKD.billy, ink: 2.6, zb }, { z: -20000, draw }], { lt: MRLDIR });
    mrForeEnd(ctx, A); mrForeEnd(ctx, B);
}
function mrForeEnd(ctx, A, opts = {}) {
    const { E, W, side } = A, dx = W[0] - E[0], dy = W[1] - E[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], n = [-u[1], u[0]];
    // dark hairs on a working man's forearm
    if (L > 150 && !opts.noHair) { const r = rngFrom(side > 0 ? 91 : 93); ctx.lineCap = 'round'; ctx.strokeStyle = col('#3a1c0c', 0.30); ctx.lineWidth = 1.4;
        for (let i = 0; i < 40; i++) { const q = 84 + r() * (L - 140), k = (r() - 0.5) * 56, x = E[0] + u[0] * q + n[0] * k, y = E[1] + u[1] * q + n[1] * k, l = 6 + r() * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + u[0] * l * 0.6 + n[0] * 3, y + u[1] * l * 0.6 + n[1] * 3, x + u[0] * l + n[0] * (k > 0 ? 5 : -5), y + u[1] * l + n[1] * (k > 0 ? 5 : -5)); ctx.stroke(); } }
    mrCuff(ctx, E, u, n, Math.min(L * 0.24, 46), side, A.S);
}
// the sleeve carries on round the elbow and is turned back just below it. Drawn as a union: all the ink first, then all the cloth
// over it, so there is one outline and no seam inside
function mrCuff(ctx, E, u, n, len, side, S) {
    const v0 = S ? [S[0] - E[0], S[1] - E[1]] : [-u[0], -u[1]], vl = Math.hypot(v0[0], v0[1]) || 1, v = [v0[0] / vl, v0[1] / vl], vn = [-v[1], v[0]];
    const A = (d, k) => [E[0] + v[0] * d + vn[0] * k, E[1] + v[1] * d + vn[1] * k], F = (d, k) => [E[0] + u[0] * d + n[0] * k, E[1] + u[1] * d + n[1] * k], q1 = 18 + len, RU = 52, RF = 49;
    const ball = () => { ctx.beginPath(); ctx.arc(E[0], E[1], RU, 0, TAU); };
    const up = () => { ctx.beginPath(); ctx.moveTo(...A(0, RU)); ctx.lineTo(...A(52, RU + 1)); ctx.lineTo(...A(52, -RU - 1)); ctx.lineTo(...A(0, -RU)); ctx.closePath(); };
    const fore = () => { ctx.beginPath(); ctx.moveTo(...F(0, RF)); ctx.quadraticCurveTo(...F(q1 * 0.5, RF + 4), ...F(q1, RF - 4)); ctx.quadraticCurveTo(...F(q1 + 12, 0), ...F(q1 - 2, -RF + 5)); ctx.quadraticCurveTo(...F(q1 * 0.5, -RF - 4), ...F(0, -RF)); ctx.closePath(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = 6.6;
    ball(); ctx.stroke(); fore(); ctx.stroke();
    for (const k of [RU, -RU]) { ctx.beginPath(); ctx.moveTo(...A(0, k)); ctx.lineTo(...A(52, k * 1.02)); ctx.stroke(); }
    const lit = (n[0] * MRLDIR[0] + n[1] * MRLDIR[1]) > 0 ? 1 : -1, P = (q, k) => [E[0] + u[0] * q + n[0] * k * lit, E[1] + u[1] * q + n[1] * k * lit];
    const g = lg(ctx, ...P(len * 0.4, 56), ...P(len * 0.4, -56), [[0, MRSH[1]], [0.36, MRSH[0]], [0.66, cm(MRSH[0], MRSH[2], 0.36)], [1, cm(MRSH[0], MRSH[2], 0.70)]]);
    ctx.fillStyle = g; up(); ctx.fill(); ball(); ctx.fill(); fore(); ctx.fill();
    ctx.save(); fore(); ctx.clip();
    const q = q1 - len * 0.44; ctx.beginPath(); ctx.moveTo(...P(q - 4, 62)); ctx.bezierCurveTo(...P(q + 10, 24), ...P(q - 6, -18), ...P(q + 4, -62)); ctx.strokeStyle = col(MRSH[2], 0.85); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...P(q + 6, 62)); ctx.bezierCurveTo(...P(q + 20, 24), ...P(q + 4, -18), ...P(q + 13, -62)); ctx.strokeStyle = col('#fffaea', 0.55); ctx.lineWidth = 3.4; ctx.stroke();
    ctx.restore();
    // the cloth gathers where the arm folds
    const c = [v[0] + u[0], v[1] + u[1]], cl = Math.hypot(c[0], c[1]);
    if (cl > 0.3) { const cx = c[0] / cl, cy = c[1] / cl, k = smooth((cl - 0.3) / 0.8); ctx.strokeStyle = col(MRSH[2], 0.6 * k);
        for (const [r0, r1, o, w] of [[40, 6, -10, 4.4], [34, 8, 14, 3.4]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(E[0] + cx * r0, E[1] + cy * r0); ctx.quadraticCurveTo(E[0] + cx * 18 - cy * o, E[1] + cy * 18 + cx * o, E[0] + cx * r1 - cy * o * 2, E[1] + cy * r1 + cx * o * 2); ctx.stroke(); } }
}

// ---------------------------------------------------------------- the torso: shirt shoulders, waistcoat, chain, apron, neck, collar, cravat
function mrFrameOf(B) {
    const c = Math.cos(B.tilt), s = Math.sin(B.tilt);
    return (x, y) => { const h = clamp((-170 - y) / 420, -0.4, 1.15), X = x * (1 + 0.018 * B.br * h) + B.tw * 36 * h, dy = y + 170 - 7 * B.br * h; return [B.x + X * c - dy * s, -170 + B.y * clamp(0.35 + h, 0, 1) + X * s + dy * c]; };
}
const mrShoulder = (B, F, side) => F(side * 204, -482 - (side < 0 ? B.shL : B.shR));
function mrShirt(ctx, B, F) {
    const L = B.shL, R = B.shR;
    const P = [F(-70, -596), F(-138, -572 - L * 0.55), F(-214, -550 - L), F(-254, -504 - L), F(-240, -430 - L * 0.6), F(-212, -372 - L * 0.2), F(-196, -290), F(-180, -180), F(-186, -30), F(186, -30), F(180, -180), F(196, -290), F(212, -372 - R * 0.2), F(240, -430 - R * 0.6), F(254, -504 - R), F(214, -550 - R), F(138, -572 - R * 0.55), F(70, -596), F(0, -606)];
    const path = () => smoothPath(ctx, P, true, 0.42);
    path(); ctx.fillStyle = lg(ctx, B.x - 260, -480, B.x + 260, -520, [[0, cm(MRSH[0], MRSH[2], 0.9)], [0.3, cm(MRSH[0], MRSH[2], 0.45)], [0.62, MRSH[0]], [1, MRSH[1]]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round'; ctx.strokeStyle = col(MRSH[2], 0.55); ctx.lineWidth = 5;
    for (const s of [-1, 1]) for (const [a, b, c] of [[[s * 150, -560], [s * 190, -505], [s * 232, -488]], [[s * 214, -420], [s * 188, -396], [s * 168, -360]]]) { const p = F(...a), q = F(...b), r = F(...c); ctx.beginPath(); ctx.moveTo(...p); ctx.quadraticCurveTo(...q, ...r); ctx.stroke(); }
    ctx.restore(); path(); ink(ctx, 3.4);
}
function mrNeck(ctx, B, F, hx, hy, roll) {
    const S = SKD.billy, c = Math.cos(roll), s = Math.sin(roll), pv = 170 * MRHS, Hp = (x, y) => [hx + x * c - (y - pv) * s, hy + pv + x * s + (y - pv) * c];
    const a = Hp(-62, 66), b = Hp(62, 66), br = F(68, -574), bl = F(-68, -574);
    ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo(a[0] - 2, a[1] + 56, bl[0] + 4, bl[1] - 40, ...bl); ctx.lineTo(...br); ctx.bezierCurveTo(br[0] - 4, br[1] - 40, b[0] + 2, b[1] + 56, ...b); ctx.closePath();
    ctx.fillStyle = lg(ctx, hx - 70, 0, hx + 70, 0, [[0, cm(S.base, S.dark, 0.55)], [0.45, cm(S.base, S.dark, 0.16)], [1, cm(S.base, S.light, 0.35)]]); ctx.fill(); ink(ctx, 3, cm(S.dark, '#140705', 0.7));
    const ch = Hp(0, 143); ctx.fillStyle = rg(ctx, ch[0], ch[1], 10, 84, [[0, col(S.dark, 0.7)], [1, col(S.dark, 0)]]); ctx.fillRect(ch[0] - 84, ch[1] - 40, 168, 110);
}
function mrVest(ctx, B, F, t) {
    const c = PCBC.vest, L = B.shL, R = B.shR, V = F(0, -408);
    const outline = [F(-66, -590), F(-122, -572 - L * 0.55), F(-164, -556 - L * 0.9), F(-172, -500 - L * 0.7), F(-182, -436 - L * 0.4), F(-214, -386 - L * 0.2), F(-198, -300), F(-184, -212), F(-186, -150), F(-90, -118), F(0, -150), F(90, -118), F(186, -150), F(184, -212), F(198, -300), F(214, -386 - R * 0.2), F(182, -436 - R * 0.4), F(172, -500 - R * 0.7), F(164, -556 - R * 0.9), F(122, -572 - R * 0.55), F(66, -590), F(44, -516), V, F(-44, -516)];
    const path = () => smoothPath(ctx, outline, true, 0.22);
    path(); ctx.fillStyle = lg(ctx, B.x - 215, -300, B.x + 215, -470, [[0, c[2]], [0.3, cm(c[0], c[2], 0.45)], [0.6, c[0]], [0.86, c[1]], [1, cm(c[0], c[1], 0.5)]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    // woven stripe of the cloth
    for (let i = -7; i <= 7; i++) { const x = i * 29 + 12; ctx.strokeStyle = col('#c8a860', 0.20); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(...F(x * 0.96, -600)); ctx.quadraticCurveTo(...F(x * 1.05, -380), ...F(x, -100)); ctx.stroke(); ctx.strokeStyle = col(c[2], 0.35); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...F(x * 0.96 + 9, -600)); ctx.quadraticCurveTo(...F(x * 1.05 + 9, -380), ...F(x + 9, -100)); ctx.stroke(); }
    // the round of the belly and the folds that pull from the buttons
    const bp = F(34, -300); ctx.fillStyle = rg(ctx, bp[0] + 30, bp[1] - 40, 10, 220, [[0, 'rgba(255,214,150,0.20)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(bp[0] - 200, bp[1] - 260, 460, 460);
    ctx.strokeStyle = col(c[2], 0.75); for (const [y, d, w] of [[-352, -1, 6], [-305, 1, 5], [-262, -1, 6], [-300, -1, 4], [-258, 1, 5]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...F(d * 10, y)); ctx.quadraticCurveTo(...F(d * 70, y - 4), ...F(d * 138, y - 30)); ctx.stroke(); }
    ctx.restore(); path(); ink(ctx, 3.4);
    // the shawl collar of the waistcoat
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(...F(s * 64, -592)); ctx.bezierCurveTo(...F(s * 108, -560), ...F(s * 98, -498), ...F(s * 70, -478)); ctx.lineTo(...F(s * 82, -464)); ctx.bezierCurveTo(...F(s * 52, -444), ...F(s * 18, -424), ...F(0, -408)); ctx.bezierCurveTo(...F(s * 30, -450), ...F(s * 44, -510), ...F(s * 50, -588)); ctx.closePath(); ctx.fillStyle = s > 0 ? cm(c[0], c[1], 0.55) : cm(c[0], c[2], 0.3); ctx.fill(); ink(ctx, 2.8); ctx.beginPath(); ctx.moveTo(...F(s * 66, -578)); ctx.bezierCurveTo(...F(s * 94, -550), ...F(s * 80, -470), ...F(s * 14, -424)); ink(ctx, 1.4, '#d8c080', 0.5); }
    // placket, four brass buttons, pocket welts
    ctx.beginPath(); ctx.moveTo(...V); ctx.quadraticCurveTo(...F(14, -300), ...F(8, -200)); ink(ctx, 3);
    for (let i = 0; i < 4; i++) { const y = -386 + i * 44, p = F(6 + i, y); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ellipse(ctx, p[0] - 3, p[1] + 4, 12, 12); ctx.fill(); ctx.fillStyle = rg(ctx, p[0] + 4, p[1] - 4, 1, 14, [[0, '#fff0b8'], [0.55, '#c8953a'], [1, '#54340c']]); ellipse(ctx, p[0], p[1], 11.5, 11.5); ctx.fill(); ink(ctx, 2.2); ctx.beginPath(); ctx.moveTo(p[0] - 14, p[1] - 1); ctx.lineTo(p[0] - 25, p[1] - 3); ink(ctx, 2.4, c[2], 0.9); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(...F(s * 76, -300)); ctx.lineTo(...F(s * 158, -316)); ink(ctx, 7, c[2], 0.95); ctx.beginPath(); ctx.moveTo(...F(s * 76, -306)); ctx.lineTo(...F(s * 158, -322)); ink(ctx, 2.4, cm(c[1], '#d8c080', 0.4), 0.9); }
    // the watch chain: from a button to the pocket, swinging a little late
    { const a = F(9, -342), b = F(116, -311), sw = B.sway || 0, m = [(a[0] + b[0]) / 2 + sw, (a[1] + b[1]) / 2 + 66 - Math.abs(sw) * 0.25];
        for (let i = 0; i <= 17; i++) { const q = i / 17, x = (1 - q) * (1 - q) * a[0] + 2 * q * (1 - q) * m[0] + q * q * b[0], y = (1 - q) * (1 - q) * a[1] + 2 * q * (1 - q) * m[1] + q * q * b[1], an = Math.atan2(2 * (1 - q) * (m[1] - a[1]) + 2 * q * (b[1] - m[1]), 2 * (1 - q) * (m[0] - a[0]) + 2 * q * (b[0] - m[0])); ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.beginPath(); ctx.ellipse(0, 0, 6.4, i % 2 ? 2.2 : 4.2, 0, 0, TAU); ctx.strokeStyle = '#2a1804'; ctx.lineWidth = 4.2; ctx.stroke(); ctx.strokeStyle = i % 2 ? '#c89438' : '#ffd878'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore(); }
        const fx = m[0] * 0.5 + (a[0] + b[0]) * 0.25 + sw * 0.6, fy = m[1] * 0.5 + (a[1] + b[1]) * 0.25 + 20; ctx.fillStyle = rg(ctx, fx + 3, fy - 3, 1, 13, [[0, '#fff2b0'], [0.6, '#c08a30'], [1, '#4a2c08']]); ellipse(ctx, fx, fy, 9, 12); ctx.fill(); ink(ctx, 2); }
}
function mrApron(ctx, B, F, t) {
    const c = PCBC.apron, sw = B.apr || 0;
    const skirt = () => { ctx.beginPath(); ctx.moveTo(...F(-188, -224)); ctx.quadraticCurveTo(...F(0, -206), ...F(188, -224)); ctx.bezierCurveTo(...F(202, -150), ...F(212 + sw, -70), ...F(214 + sw, 10)); ctx.lineTo(...F(-214 + sw, 10)); ctx.bezierCurveTo(...F(-212 + sw, -70), ...F(-202, -150), ...F(-188, -224)); ctx.closePath(); };
    skirt(); ctx.fillStyle = lg(ctx, B.x - 210, -150, B.x + 210, -190, [[0, cm(c[0], MRSH[2], 0.85)], [0.3, cm(c[0], c[2], 0.45)], [0.65, c[0]], [1, c[1]]]); ctx.fill();
    ctx.save(); skirt(); ctx.clip(); ctx.lineCap = 'round';
    for (const x of [-132, -68, 14, 84, 146]) { ctx.strokeStyle = col(c[2], 0.6); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(...F(x * 0.82, -214)); ctx.quadraticCurveTo(...F(x + sw * 0.4, -130), ...F(x * 1.1 + sw, 0)); ctx.stroke(); ctx.strokeStyle = col('#fff8e4', 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...F(x * 0.82 + 11, -214)); ctx.quadraticCurveTo(...F(x + sw * 0.4 + 12, -130), ...F(x * 1.1 + sw + 14, 0)); ctx.stroke(); }
    const r = rngFrom(33); for (let i = 0; i < 60; i++) { const p = F(-170 + r() * 340, -200 + r() * 150); ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,248,0.5)' : 'rgba(150,100,60,0.22)'; ellipse(ctx, p[0], p[1], 1 + r() * 4, 1 + r() * 3); ctx.fill(); }
    // the pocket, with the neck of a paper cone in it
    ctx.beginPath(); ctx.moveTo(...F(54, -176)); ctx.quadraticCurveTo(...F(100, -168), ...F(150, -180)); ctx.lineTo(...F(146, -100)); ctx.quadraticCurveTo(...F(100, -86), ...F(58, -98)); ctx.closePath(); ctx.fillStyle = col(c[2], 0.20); ctx.fill(); ink(ctx, 2, '#6a5a40', 0.8);
    ctx.restore(); skirt(); ink(ctx, 3.2);
    // waistband, knot and the two ends of the strings
    ctx.beginPath(); ctx.moveTo(...F(-190, -240)); ctx.quadraticCurveTo(...F(0, -222), ...F(190, -240)); ctx.lineTo(...F(189, -214)); ctx.quadraticCurveTo(...F(0, -196), ...F(-189, -214)); ctx.closePath(); ctx.fillStyle = lg(ctx, B.x - 190, 0, B.x + 190, 0, [[0, cm(c[2], MRSH[2], 0.6)], [0.6, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3);
    const k = F(-104, -218), ks = sw * 1.6;
    for (const [dx, len, w] of [[-20, 84, 15], [16, 106, 14]]) { ctx.beginPath(); ctx.moveTo(k[0] - w / 2, k[1]); ctx.quadraticCurveTo(k[0] + dx * 0.5 - w, k[1] + len * 0.55, k[0] + dx + ks - w * 0.7, k[1] + len); ctx.lineTo(k[0] + dx + ks + w * 0.7, k[1] + len - 6); ctx.quadraticCurveTo(k[0] + dx * 0.5 + w * 0.4, k[1] + len * 0.5, k[0] + w / 2, k[1]); ctx.closePath(); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 2.6); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k[0], k[1]); ctx.bezierCurveTo(k[0] + s * 22, k[1] - 24, k[0] + s * 42 + ks * 0.3, k[1] - 6, k[0] + s * 34 + ks * 0.3, k[1] + 9); ctx.quadraticCurveTo(k[0] + s * 18, k[1] + 12, k[0], k[1]); ctx.fillStyle = s > 0 ? c[1] : c[0]; ctx.fill(); ink(ctx, 2.6); }
    ctx.fillStyle = c[0]; ellipse(ctx, k[0], k[1], 13, 12); ctx.fill(); ink(ctx, 2.6);
}
function mrCravat(ctx, B, F, hx) {
    const c = PCBC.tie, sw = B.sway || 0, lit = ['#fbf6e8', '#d9cfc0'];
    // the white points of the collar under the jaw
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(...F(s * 4, -568)); ctx.lineTo(...F(s * 66, -582)); ctx.quadraticCurveTo(...F(s * 90, -596), ...F(s * 84 + B.tw * 6, -628)); ctx.quadraticCurveTo(...F(s * 52, -606), ...F(s * 8, -582)); ctx.closePath(); ctx.fillStyle = s > 0 ? lit[0] : lit[1]; ctx.fill(); ink(ctx, 2.8); }
    // the band of silk round the neck
    ctx.beginPath(); ctx.moveTo(...F(-70, -588)); ctx.quadraticCurveTo(...F(0, -558), ...F(70, -588)); ctx.lineTo(...F(68, -558)); ctx.quadraticCurveTo(...F(0, -522), ...F(-68, -558)); ctx.closePath(); ctx.fillStyle = lg(ctx, B.x - 70, 0, B.x + 70, 0, [[0, c[2]], [0.55, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3);
    const k = F(0, -542);
    // tails, then the two soft wings of the bow and the knot
    for (const [dx, len] of [[-28, 74], [22, 88]]) { ctx.beginPath(); ctx.moveTo(k[0] - 11, k[1]); ctx.quadraticCurveTo(k[0] + dx * 0.4 - 16, k[1] + len * 0.5, k[0] + dx + sw * 0.7 - 17, k[1] + len - 8); ctx.lineTo(k[0] + dx + sw * 0.7 + 3, k[1] + len + 6); ctx.lineTo(k[0] + dx + sw * 0.7 + 16, k[1] + len - 12); ctx.quadraticCurveTo(k[0] + dx * 0.4 + 14, k[1] + len * 0.45, k[0] + 11, k[1]); ctx.closePath(); ctx.fillStyle = dx > 0 ? c[0] : cm(c[0], c[2], 0.5); ctx.fill(); ink(ctx, 2.8); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k[0], k[1] - 6); ctx.bezierCurveTo(k[0] + s * 26, k[1] - 26, k[0] + s * 62, k[1] - 32 + sw * 0.12 * s, k[0] + s * 66, k[1] - 6 + sw * 0.18 * s); ctx.bezierCurveTo(k[0] + s * 70, k[1] + 22, k[0] + s * 30, k[1] + 24, k[0], k[1] + 7); ctx.closePath(); ctx.fillStyle = lg(ctx, k[0] + s * 66, k[1] - 26, k[0] + s * 20, k[1] + 22, s > 0 ? [[0, c[1]], [0.55, c[0]], [1, c[2]]] : [[0, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.8); ctx.beginPath(); ctx.moveTo(k[0] + s * 12, k[1]); ctx.quadraticCurveTo(k[0] + s * 34, k[1] - 6, k[0] + s * 50, k[1] - 14); ink(ctx, 3, c[2], 0.8); }
    ctx.beginPath(); ctx.roundRect(k[0] - 16, k[1] - 14, 32, 28, 10); ctx.fillStyle = lg(ctx, k[0] - 16, k[1] - 14, k[0] + 16, k[1] + 14, [[0, c[1]], [0.5, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.8);
    ctx.fillStyle = rg(ctx, k[0] + 3, k[1] - 3, 1, 8, [[0, '#fff6d0'], [1, '#a87828']]); ellipse(ctx, k[0], k[1], 5.5, 5.5); ctx.fill(); ink(ctx, 1.6);
}

// ---------------------------------------------------------------- the whole man behind the counter. St = { B body, head {x,y,roll,s}, face, arms: [R, L] geometry }
function mrMan(ctx, t, St) {
    const { B, head, face, arms } = St, F = mrFrameOf(B), s = MRHS * (head.s || 1);
    ctx.save();
    pcBillyHead(ctx, head.x, head.y, s, face, MRLT, t, { only: 'back' });
    mrShirt(ctx, B, F);
    mrNeck(ctx, B, F, head.x, head.y, face.roll || 0);
    for (const A of arms) if (A && !A.front) mrUpper(ctx, A);
    mrVest(ctx, B, F, t);
    mrApron(ctx, B, F, t);
    mrCravat(ctx, B, F, head.x);
    for (const A of arms) if (A && A.front) mrUpper(ctx, A);
    pcBillyHead(ctx, head.x, head.y, s, face, MRLT, t, { back: false });
    // the lantern's pool on his near side, the cool of the street on the other
    ctx.restore();
}

// ---------------------------------------------------------------- what stands behind and in front
let MRPLATE = null, MRPLSRC = null;
function mrPlaceholder() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d'), r = rngFrom(404);
    x.fillStyle = lg(x, 0, 0, 0, 1000, [[0, '#1c2448'], [0.55, '#6a4a60'], [1, '#c8804a']]); x.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 9; i++) { const X = r() * 1080, h = 420 + r() * 300; x.fillStyle = '#241828'; x.fillRect(X, 900 - h, 34, h); x.fillRect(X - 6, 900 - h, 46, 18); for (let k = 0; k < 7; k++) { x.fillStyle = `rgba(90,70,90,${0.26 - k * 0.03})`; ellipse(x, X + 20 + k * 34 + r() * 20, 900 - h - 30 - k * 36, 34 + k * 9, 26 + k * 7); x.fill(); } }
    for (let i = -1; i < 7; i++) { const w = 190, X = i * w + r() * 30, top = 420 + r() * 190; x.fillStyle = ['#3a2630', '#45303a', '#33242e'][(i + 3) % 3]; x.fillRect(X, top, w + 4, 1400 - top); x.beginPath(); x.moveTo(X - 6, top); x.lineTo(X + w / 2, top - 90 - r() * 60); x.lineTo(X + w + 8, top); x.fill();
        for (let yy = top + 46; yy < 1000; yy += 128) for (let xx = X + 26; xx < X + w - 30; xx += 76) { const lit = r() < 0.42; x.fillStyle = lit ? '#f0b45a' : '#1a121c'; x.fillRect(xx, yy, 40, 70); x.fillStyle = '#20141a'; x.fillRect(xx + 18, yy, 4, 70); x.fillRect(xx, yy + 32, 40, 4); if (lit) glow(x, xx + 20, yy + 35, 90, '#ffb050', 0.22); } }
    x.fillStyle = lg(x, 0, 1000, 0, 1920, [[0, '#2c1e22'], [1, '#100a10']]); x.fillRect(0, 1060, 1080, 860);
    return c;
}
function mrBackPlate() {
    const have = typeof pcMarketPlate === 'function'; if (MRPLATE && MRPLSRC === have) return MRPLATE;
    const src = have ? pcMarketPlate() : mrPlaceholder(), c = mkCanvas(1080, 1920), x = c.getContext('2d'); x.filter = 'blur(5px)'; x.drawImage(src, -12, -20, 1104, 1962); x.filter = 'none';
    x.fillStyle = 'rgba(24,16,52,0.20)'; x.fillRect(0, 0, 1080, 1920); MRPLSRC = have; return MRPLATE = c;
}
function mrBackground(ctx, t, px, py = 0, k = 1.06, dim = 0) {
    ctx.save(); ctx.translate(540 + px, 900 + py); ctx.scale(k, k); ctx.drawImage(mrBackPlate(), -540, -900); ctx.restore();
    if (typeof pcMarketFolk === 'function') { ctx.save(); ctx.translate(px * 1.5, py); pcMarketFolk(ctx, t, { y: 1120, scale: 0.95, a: 0.85 }); ctx.restore(); }
    if (dim) { ctx.fillStyle = `rgba(14,8,28,${dim})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// soft dark people near the lens (painted and blurred once): 0 a man in a tall hat, 1 a woman in a bonnet, 2 a lad in a cap, 3 a child
const MRSIL = [];
function mrSil(kind) {
    if (MRSIL[kind]) return MRSIL[kind];
    const c = mkCanvas(700, 1200), x0 = c.getContext('2d'), c2 = mkCanvas(700, 1200), x = c2.getContext('2d'); x.translate(350, 300);
    const coat = [['#1a1018', '#38242c'], ['#2a0e16', '#54202a'], ['#141a18', '#2e3a30'], ['#1c1420', '#40283a']][kind], skin = '#5a3228';
    // shoulders and back
    if (kind === 0) x.translate(0, 30);
    x.beginPath(); x.moveTo(-46, 96); x.bezierCurveTo(-150, 120, -240, 150, -256, 300); x.bezierCurveTo(-276, 500, -286, 700, -296, 900); x.lineTo(296, 900); x.bezierCurveTo(286, 700, 276, 500, 256, 300); x.bezierCurveTo(240, 150, 150, 120, 46, 96); x.closePath(); x.fillStyle = lg(x, -260, 0, 260, 0, [[0, coat[0]], [0.7, coat[0]], [1, coat[1]]]); x.fill(); ink(x, 6, '#0a0408');
    // head seen from behind and a little to the side
    x.fillStyle = skin; x.fillRect(-42, 40, 84, 80); ellipse(x, 0, 0, 104, 116); x.fill(); ink(x, 5, '#0a0408');
    x.fillStyle = '#1c0e0a'; ellipse(x, -4, -14, 108, 104); x.fill();
    if (kind === 0) { const black = lg(x, -110, 0, 110, 0, [[0, '#0c080e'], [0.6, '#1a1218'], [1, '#4a2c24']]);
        for (const sd of [-1, 1]) { x.fillStyle = skin; ellipse(x, sd * 102, 2, 20, 34, sd * 0.2); x.fill(); ink(x, 5, '#0a0408'); }
        x.fillStyle = black; x.beginPath(); x.moveTo(-96, -76); x.bezierCurveTo(-90, -140, -100, -200, -108, -252); x.bezierCurveTo(-60, -284, 60, -284, 108, -252); x.bezierCurveTo(100, -200, 90, -140, 96, -76); x.closePath(); x.fill(); ink(x, 6, '#0a0408');
        x.fillStyle = '#2e1a1c'; ellipse(x, 0, -256, 104, 17); x.fill(); ink(x, 4, '#0a0408');
        x.fillStyle = '#3a1820'; x.beginPath(); x.moveTo(-95, -112); x.quadraticCurveTo(0, -94, 95, -112); x.lineTo(96, -82); x.quadraticCurveTo(0, -62, -96, -82); x.closePath(); x.fill();
        x.fillStyle = black; x.beginPath(); x.moveTo(-160, -88); x.bezierCurveTo(-150, -46, -60, -52, 0, -52); x.bezierCurveTo(60, -52, 150, -46, 160, -88); x.bezierCurveTo(120, -74, 70, -84, 0, -82); x.bezierCurveTo(-70, -84, -120, -74, -160, -88); x.closePath(); x.fill(); ink(x, 6, '#0a0408');
        x.fillStyle = coat[0]; x.beginPath(); x.moveTo(-108, 130); x.quadraticCurveTo(-88, 70, -56, 66); x.quadraticCurveTo(0, 116, 56, 66); x.quadraticCurveTo(88, 70, 108, 130); x.quadraticCurveTo(0, 164, -108, 130); x.fill(); ink(x, 6, '#0a0408'); }
    if (kind === 1) { x.fillStyle = '#4a1822'; x.beginPath(); x.moveTo(-130, 40); x.bezierCurveTo(-170, -110, -60, -170, 30, -156); x.bezierCurveTo(130, -140, 156, -30, 122, 60); x.quadraticCurveTo(0, 16, -130, 40); x.fill(); ink(x, 6, '#0a0408'); x.strokeStyle = '#8a3a42'; x.lineWidth = 12; x.beginPath(); x.moveTo(-124, 30); x.quadraticCurveTo(0, -6, 118, 46); x.stroke(); x.fillStyle = '#20141c'; x.beginPath(); x.moveTo(-200, 190); x.quadraticCurveTo(0, 130, 200, 190); x.lineTo(30, 520); x.closePath(); x.fill(); ink(x, 5, '#0a0408'); }
    if (kind === 2 || kind === 3) { x.fillStyle = kind === 2 ? '#2e2a22' : '#3a2016'; x.beginPath(); x.moveTo(-116, -40); x.bezierCurveTo(-120, -160, 90, -176, 122, -70); x.lineTo(170, -42); x.quadraticCurveTo(60, -30, -116, -40); x.fill(); ink(x, 6, '#0a0408'); }
    // warm rim from the lantern on the upper right
    x.save(); x.globalCompositeOperation = 'source-atop'; x.translate(0, 0); x.fillStyle = rg(x, 210, -200, 20, 620, [[0, 'rgba(255,170,90,0.30)'], [0.6, 'rgba(255,150,80,0.07)'], [1, 'rgba(255,150,80,0)']]); x.fillRect(-350, -300, 700, 1200); x.restore();
    x0.filter = 'blur(7px)'; x0.drawImage(c2, 0, 0); x0.filter = 'none'; return MRSIL[kind] = c;
}
function mrPerson(ctx, kind, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.drawImage(mrSil(kind), -350, -300); ctx.restore(); }
// warm light over the whole picture from the lantern, cool fill from the left
function mrAir(ctx, t, lx, ly, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, lx, ly, 40, 1150, [[0, `rgba(255,190,100,${0.75 * k})`], [0.45, `rgba(255,160,90,${0.30 * k})`], [1, 'rgba(255,150,90,0)']]); ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = lg(ctx, 0, 0, 640, 0, [[0, 'rgba(50,80,170,0.55)'], [1, 'rgba(50,80,170,0)']]); ctx.fillRect(0, 0, 640, 1920); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const h = hash(i * 7.1), x = (lx - 520 + 640 * hash(i * 3.3) + 46 * Math.sin(t * (0.5 + h) + i)) , y = (ly - 40 + 620 * h - ((t * (10 + 16 * hash(i))) % 90)), a = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.7)); ctx.fillStyle = `rgba(255,214,150,${a * k})`; ellipse(ctx, x, y, 2 + 2 * hash(i + 3), 2 + 2 * hash(i + 3)); ctx.fill(); }
    ctx.restore();
}
function mrShadow(ctx, x, y, rx, ry, a) { if (a <= 0.01) return; ctx.fillStyle = rg(ctx, 0, 0, 1, 1, [[0, `rgba(20,6,10,${a})`], [1, 'rgba(20,6,10,0)']]); ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fillStyle = rg(ctx, 0, 0, 0.1, 1, [[0, `rgba(20,6,10,${a})`], [0.6, `rgba(20,6,10,${a * 0.6})`], [1, 'rgba(20,6,10,0)']]); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- the price board, chalked stroke by stroke
const MRCH = {
    old: [[[-50, -13], [-39, -24], [-39, 22]], [[-50, 22], [-28, 22]], [[-16, -20], [-10, -25], [-10, -6]], [[13, -26], [-17, 23]], [[-1, 6], [4, 1], [11, 3], [11, 9], [-1, 21], [14, 20]], [[40, -1], [31, -6], [23, 2], [23, 15], [30, 22], [40, 16]], [[41, -28], [40, 22]]],
    neu: [[[-34, -12], [-18, -28], [-18, 22]], [[-33, 22], [-3, 22]], [[34, 0], [23, -8], [11, 2], [11, 15], [21, 23], [34, 16]], [[35, -30], [34, 22]]],
};
const mrLen = P => P.reduce((a, p, i) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
// the point of the chalk at progress p (0..1) through all strokes (a short lift between strokes)
function mrPen(S, p) {
    const gap = 16, tot = S.reduce((a, P) => a + mrLen(P) + gap, -gap); let d = clamp(p) * tot;
    for (let k = 0; k < S.length; k++) { const P = S[k], L = mrLen(P); if (d <= L) { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return { x: lerp(P[i - 1][0], P[i][0], d / (l || 1)), y: lerp(P[i - 1][1], P[i][1], d / (l || 1)), up: 0 }; d -= l; } } d -= L; if (k < S.length - 1) { if (d <= gap) { const a = P[P.length - 1], b = S[k + 1][0], u = d / gap; return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), up: Math.sin(Math.PI * u) }; } d -= gap; } }
    const P = S[S.length - 1]; return { x: P[P.length - 1][0], y: P[P.length - 1][1], up: 0 };
}
function mrStrokes(ctx, S, p, colr, w) {
    const gap = 16, tot = S.reduce((a, P) => a + mrLen(P) + gap, -gap); let d = clamp(p) * tot; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const P of S) { if (d <= 0) break; const L = mrLen(P), Q = [P[0]]; let q = d; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (q >= l) { Q.push(P[i]); q -= l; } else { Q.push(v2(P[i - 1], P[i], q / (l || 1))); break; } }
        for (const [dx, dy, ww, a] of [[0, 0, w, 0.92], [-1.6, 1.2, w * 0.45, 0.55], [1.5, -1.4, w * 0.35, 0.5]]) { ctx.strokeStyle = col(colr, a); ctx.lineWidth = ww; ctx.beginPath(); Q.forEach((v, i) => i ? ctx.lineTo(v[0] + dx, v[1] + dy) : ctx.moveTo(v[0] + dx, v[1] + dy)); ctx.stroke(); }
        const r = rngFrom(Math.round(L)); ctx.fillStyle = 'rgba(20,28,26,0.55)'; for (let i = 0; i < L / 5; i++) { const k = Math.floor(r() * Math.max(1, Q.length - 1)), u = r(), a = Q[k], b = Q[Math.min(Q.length - 1, k + 1)]; ctx.fillRect(lerp(a[0], b[0], u) + (r() - 0.5) * w, lerp(a[1], b[1], u) + (r() - 0.5) * w, 1.4, 1.4); }
        d -= L + gap; }
}
// (x, y) bottom centre; o: { wipe 0..1 (the old price rubbed out), write 0..1 (the new one chalked), tilt, path: the wiping hand's points }
let MRBOARD = null;
function mrBoard(ctx, x, y, s, o = {}) {
    if (!MRBOARD) { MRBOARD = mkCanvas(440, 400); const b = MRBOARD.getContext('2d'); b.scale(2, 2); b.translate(110, 190);
        pcPlank(b, -102, -184, 204, 184, ['#6a4024', '#a87240', '#2e180c'], 9); for (const [nx, ny] of [[-93, -175], [93, -175], [-93, -9], [93, -9]]) { b.fillStyle = '#c8a060'; ellipse(b, nx, ny, 3.6, 3.6); b.fill(); ink(b, 1.4); }
        b.fillStyle = lg(b, -86, -170, 86, -16, [[0, '#343e38'], [1, '#121816']]); b.fillRect(-87, -169, 174, 154); b.strokeStyle = 'rgba(0,0,0,0.85)'; b.lineWidth = 3; b.strokeRect(-87, -169, 174, 154);
        const r = rngFrom(5); b.fillStyle = 'rgba(220,230,220,0.07)'; for (let i = 0; i < 90; i++) { ellipse(b, -80 + r() * 160, -162 + r() * 140, 2 + r() * 13, 1 + r() * 4, r()); b.fill(); }
        b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillStyle = 'rgba(244,240,224,0.95)'; b.font = '700 29px "Cormorant Garamond"'; b.fillText('PEPPERMINT', 0, -149, 164); b.fillText('HUMBUGS', 0, -122, 164);
        b.strokeStyle = 'rgba(240,236,220,0.6)'; b.lineWidth = 2; b.beginPath(); b.moveTo(-54, -104); b.lineTo(54, -106); b.stroke();
        b.font = 'italic 700 20px "Cormorant Garamond"'; b.fillStyle = 'rgba(240,236,220,0.75)'; b.fillText('the quarter', 0, -25); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(s, s);
    ctx.drawImage(MRBOARD, -110, -190, 220, 200);
    const wipe = o.wipe || 0, write = o.write || 0;
    if (wipe < 0.97) { const P = pooled('mrPrice', 400, 220), p = P.getContext('2d'); p.save(); p.scale(2, 2); p.translate(100, 55); mrStrokes(p, MRCH.old, 1, '#f2eedc', 6.4);
        if (wipe > 0) { p.globalCompositeOperation = 'destination-out'; p.lineCap = 'round'; p.lineJoin = 'round'; p.lineWidth = 46; p.strokeStyle = '#000'; const W0 = MRWIPE, n = 40; p.beginPath(); for (let i = 0; i <= Math.round(n * wipe); i++) { const q = mrWipeAt(i / n); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } p.stroke(); }
        p.restore(); ctx.drawImage(P, -100, -64 - 55, 200, 110); }
    if (wipe > 0.02) { ctx.save(); ctx.translate(0, -64); ctx.lineCap = 'round'; const r = rngFrom(77); for (let i = 0; i < 70; i++) { const q = mrWipeAt(wipe * r()), dy = (r() - 0.5) * 26, l = 10 + r() * 22; ctx.strokeStyle = `rgba(214,222,210,${0.025 + 0.05 * r()})`; ctx.lineWidth = 1.5 + r() * 4; ctx.beginPath(); ctx.moveTo(q[0] - l, q[1] + dy + 3); ctx.quadraticCurveTo(q[0], q[1] + dy - 5, q[0] + l, q[1] + dy + (r() - 0.5) * 6); ctx.stroke(); } ctx.restore(); }
    if (write > 0) { ctx.save(); ctx.translate(0, -64); mrStrokes(ctx, MRCH.neu, write, '#f8d67c', 8.2); ctx.restore(); }
    ctx.restore();
}
const MRWIPE = [[-52, -18], [50, -14], [-44, 2], [46, 6], [-50, 20], [52, 18]];
function mrWipeAt(u) { const n = MRWIPE.length - 1, f = clamp(u, 0, 0.9999) * n, i = Math.floor(f); return v2(MRWIPE[i], MRWIPE[i + 1], smooth(f - i)); }
// a tray of the odd-coloured peppermints at any place: (x, y) the middle of its back edge in picture units; skip: taken sweets
function mrTray(ctx, x, y, k, skip = [], hop = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const w = 300, h = 64;
    mrShadow(ctx, 6, h + 16, w * 0.6, 18, 0.6);
    poly(ctx, [[-w / 2 + 12, 0], [w / 2 - 12, 0], [w / 2, h], [-w / 2, h]]); ctx.fillStyle = lg(ctx, 0, 0, 0, h, [[0, '#2c180c'], [1, '#6a4026']]); ctx.fill(); ink(ctx, 2.8);
    const r = rngFrom(23); for (let i = 0; i < 27; i++) { const row = Math.floor(i / 9), u = (i % 9) / 8, px = -w / 2 + 32 + u * (w - 64) + (r() - 0.5) * 7 + (row - 1) * 6, py = 8 + row * 19 + (r() - 0.5) * 5, ro = r() * 6; if (skip.includes(i)) continue; const j = hop * (8 + 10 * hash(i)) * (hash(i + 4) > 0.4 ? 1 : 0.4); ctx.fillStyle = 'rgba(10,4,4,0.5)'; ellipse(ctx, px + 3, py + 8, 17, 11); ctx.fill(); pcCandySprite(ctx, px, py - j, 17, i, 0.75, ro); }
    poly(ctx, [[-w / 2, h], [w / 2, h], [w / 2 - 4, h + 17], [-w / 2 + 4, h + 17]]); ctx.fillStyle = lg(ctx, 0, h, 0, h + 17, [[0, '#b07c4a'], [1, '#3a2012']]); ctx.fill(); ink(ctx, 2.4);
    ctx.restore();
}
function mrDust(ctx, x, y, u, s, seed) { if (u <= 0 || u >= 1) return; const r = rngFrom(seed); ctx.save(); for (let i = 0; i < 44; i++) { const a = -Math.PI * r(), d = s * (0.2 + r()) * (1 - (1 - u) ** 2.4), g = s * 0.3 * u * u * r(); ctx.fillStyle = `rgba(244,236,214,${(1 - u) * (0.3 + 0.4 * r())})`; ellipse(ctx, x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 0.42 + g, 1.0 + 1.6 * r(), 1.0 + 1.4 * r()); ctx.fill(); } ctx.restore(); }

// ---------------------------------------------------------------- the common acting state from the tracks of a shot
// Q: { body: {x,y,tilt,tw,shL,shR}, head: {x,y,s}, look: {yaw,pitch,roll}, eyes: {lx,ly}, face: tracks, blinks: [], quick: [] (short blinks),
//      R, L: arm functions (f, t, shoulder) -> { E: elbow, H: hand } }
function mrState(Q, t, f) {
    const b = mrAll(Q.body, f), br = Math.sin(t * 2.15 + 0.4);
    const late = (tr, d) => mrV(tr, f - d) - mrV(tr, f);
    const B = { x: b.x, y: b.y, tilt: b.tilt, tw: b.tw, shL: b.shL + 3 * br, shR: b.shR + 3 * br, br, sway: clamp(late(Q.body.x, 7) * 1.5 + late(Q.body.tilt, 7) * 260, -30, 30) + 2.2 * Math.sin(t * 3.4), apr: clamp(late(Q.body.x, 9) * 0.8, -16, 16) + 1.5 * Math.sin(t * 2.6 + 1) };
    const h = mrAll(Q.head, f), lk = mrAll(Q.look, f), ey = mrAll(Q.eyes, f), face = mrAll(Q.face, f);
    const sac = gzSacc(t, 7, 0.06, 0.37);
    const ly = Math.min(0.5, ey.ly + sac[1]);
    Object.assign(face, { yaw: lk.yaw + 0.012 * Math.sin(t * 1.9), pitch: lk.pitch * 0.85 + 0.012 * br, roll: lk.roll + 0.008 * Math.sin(t * 2.7 + 2), lookX: ey.lx + sac[0], lookY: ly, lidU: (face.lidU ?? 1) + 0.22 * Math.max(0, ly) });
    face.blink = mrBlinkAt(f, Q.blinks || []);
    for (const q of Q.quick || []) { const d = f - q; if (d > 0 && d < 5) face.blink = Math.max(face.blink, d < 2 ? d / 2 : 1 - (d - 2) / 3); }
    face.tw = (face.tw || 0) + clamp((mrV(Q.look.yaw, f - 6) - lk.yaw) * 2.0 + (mrV(Q.head.y, f - 6) - h.y) * 0.02, -0.5, 0.5);
    face.breath = br;
    const head = { x: B.x * 1.05 + B.tw * 30 + h.x + B.tilt * 560, y: -760 + B.y + h.y - 5 * br, s: h.s };
    const F = mrFrameOf(B), St = { B, head, face, F, arms: [null, null] };
    mrPut(St, -1, Q.R && Q.R(f, t, mrShoulder(B, F, -1)));
    mrPut(St, 1, Q.L && Q.L(f, t, mrShoulder(B, F, 1)));
    return St;
}
// hang an arm { E, H } on the man
function mrPut(St, side, q) { if (!q) return; const S = mrShoulder(St.B, St.F, side), A = mrArmE(S, q.E, q.H, side); A.front = q.E[0] * side < 130; A.H = q.H; St.arms[side < 0 ? 0 : 1] = A; return A; }
// the stall around him: Cam = { x, y, k } places stall space on the picture
const mrCam = (ctx, C) => { ctx.translate(C.x, C.y); ctx.scale(C.k, C.k); };

// ================================================================ M2 · the reveal (frames 344 - 450). One gesture at a time, the other hand rests on the counter:
// the flourish of welcome on 371, a touch at the tip of the moustache, an open palm over the sweets on 424
let MRQ2 = null;
function mrQ2() {
    if (MRQ2) return MRQ2;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [338, -16, 2, -0.016, -0.20, 0, 4], [344, -22, 6, -0.026, -0.30, 2, 6], [355, -28, 16, -0.040, -0.38, -6, 2], [368, 12, -10, 0.028, 0.24, 6, 20], [374, 18, -13, 0.034, 0.30, 8, 24], [383, 12, -4, 0.022, 0.20, 4, 10],
        [392, 16, 4, 0.024, 0.14, 2, 8], [404, 12, 2, 0.016, 0.10, 4, 6], [413, 2, 6, 0.006, 0.05, 2, 2], [424, 16, 18, 0.026, 0.17, 6, -2], [431, 11, 13, 0.018, 0.12, 2, 0], [450, 10, 10, 0.014, 0.12, 0, 0], [458, 10, 10, 0.014, 0.12, 0, 0]]);
    const head = mrTab(['x', 'y', 's'], [[338, -6, 2, 1], [344, -10, 8, 1], [353, -18, 16, 0.99], [366, 10, -12, 1.02], [372, 16, -10, 1.03], [381, 8, -2, 1.01], [390, 24, 12, 1.02], [401, 24, 12, 1.02], [408, 10, -4, 1.01], [415, 4, 8, 1.0], [426, 12, 22, 1.05], [433, 9, 13, 1.035], [450, 9, 11, 1.035]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[338, -0.12, 0.06, -0.06], [344, -0.18, 0.09, -0.075], [354, -0.20, 0.12, -0.08], [366, 0.16, -0.09, 0.07], [372, 0.22, -0.07, 0.10], [381, 0.12, 0.0, 0.06], [390, 0.06, 0.06, -0.085], [401, 0.04, 0.05, -0.095], [408, 0.08, -0.02, 0.02], [415, 0.22, 0.17, 0.05], [420, 0.20, 0.16, 0.06], [426, 0.06, 0.05, 0.085], [433, 0.04, 0.03, 0.065], [439, 0.0, 0.08, 0.12], [450, 0.04, 0.03, 0.08]]);
    const eyes = mrTab(['lx', 'ly'], [[340, -0.05, 0.1], [350, 0.1, 0.05], [358, 0.35, -0.1], [366, 0.15, 0.0], [373, -0.06, 0.02], [383, 0.12, 0.0], [389, -0.12, 0.02], [401, -0.08, 0.0], [407, 0.2, 0.05], [412, 0.42, 0.45], [418, 0.40, 0.45], [423, -0.04, 0.02], [436, 0.0, 0.05], [450, -0.02, 0.04]]);
    const F = PCB_.friendly;
    const face = mrFaces([
        [338, F], [344, F], [354, { smile: 0.42, cheek: 0.35, lidU: 0.9, lidL: 0.2, browIn: -0.05, browOut: 0.05, press: 0.3 }], [363, { smile: 0.92, cheek: 0.85, open: 0.26, upper: 0.4, lidU: 1.0, lidL: 0.35, browIn: 0.55, browOut: 0.95, tw: 0.3 }], [372, { ...PCB_.welcome, open: 0.62, browOut: 1.0, browIn: 0.7, tw: 0.9 }], [382, { ...PCB_.broad, tw: 0.45 }],
        [389, { ...PCB_.sly, lidU: 0.92, browOutL: 0.2, browInL: 0.1, browOutR: 0.95, browInR: 0.5, tw: 0.5 }], [394, { ...PCB_.sly, lidU: 0.92, browOutR: 0.8, browInR: 0.4, smile: 0.62, tw: 1.0 }], [399, { ...PCB_.sly, lidU: 0.92, smile: 0.6, browOutR: 0.7, tw: 0.4 }], [405, { ...PCB_.pleased, tw: 1.0 }],
        [413, { ...PCB_.pleased, lidU: 1.0, browOut: 0.3 }], [424, { ...PCB_.welcome, open: 0.5, lidL: 0.3, tw: 0.75 }], [433, { ...PCB_.broad, tw: 0.35 }],
        [439, { ...PCB_.broad, smile: 1.0, mR: 0.25, browOutL: -0.35, browOutR: 0.5, tw: 0.5 }], [446, { ...PCB_.pleased, smile: 0.82, browOut: 0.5 }], [450, { ...PCB_.pleased, smile: 0.8 }]]);
    face.blinkR = [[434, 0], [438.5, 1], [442, 1], [446, 0]];                                                                    // a wink, on the screen-right eye
    // his right hand (screen left): comes down off the jar behind the passer-by and rests on the counter for the rest of the shot
    const R = (f, t, S) => {
        const w = smoother(span(f, 345, 358)), tap = Math.max(0, Math.sin(Math.PI * clamp((f - 394) / 8))) + Math.max(0, Math.sin(Math.PI * clamp((f - 422) / 8)));
        const rest = [-300, -72], Er = mrIK2(S, rest, MRL1, 250, -1), E0 = [-308.74, -305.94], W0 = [-398.06, -193.98];
        const E = v2(E0, Er, w), W = v2(W0, rest, w); W[1] -= 46 * Math.sin(Math.PI * w);
        return { E, H: { x: W[0], y: W[1], z: lerp(19, 40, w), a: mrAng(-0.291, 0.10, w), roll: lerp(0.1846, -0.05, w), pitch: lerp(0.1, 0.45, w), h: 1, p: KH.live(KH.mix(mrPose(f, [[338, 'rest'], [345, 'soft'], [358, 'rest']]), MRP.soft, 0.7 * tap), t, 0.02) } };
    };
    // his left hand (screen right) makes every gesture
    const L = mrJoint([
        [338, 449.85, -345.31, 190, -240, -2.604, 0.45, 0.2, 36], [344, 449.85, -345.31, 190, -240, -2.604, 0.45, 0.2, 36], [354, 425, -285, 160, -335, 3.75, 0.35, 0.2, 60], [363, 428, -262, 318, -452, 4.55, 1.9, 0.25, 70],
        [371, 392, -256, 345, -505, -1.15, 2.8, 0.25, 70], [375, 400, -262, 360, -522, -0.98, 2.85, 0.25, 70], [383, 390, -252, 346, -500, -1.17, 2.75, 0.25, 70], [389, 388, -298, 262, -545, -2.5, 0.6, 0.1, 80], [401, 388, -298, 268, -550, -2.45, 0.6, 0.1, 80],
        [408, 405, -292, 335, -505, -1.5, 2.0, 0.2, 80], [416, 420, -292, 270, -320, 3.1, 3.4, 0.4, 90], [424, 424, -292, 180, -210, 2.85, 4.2, 0.45, 100], [428, 428, -287, 166, -196, 2.74, 4.3, 0.47, 100], [437, 422, -290, 182, -212, 2.88, 4.15, 0.43, 100], [450, 420, -292, 178, -208, 2.88, 4.18, 0.43, 100], [458, 420, -292, 178, -208, 2.88, 4.18, 0.43, 100]],
        [[338, 'rest'], [356, 'soft'], [366, 'open'], [380, 'open'], [388, 'twirl'], [401, 'twirl'], [407, 'open'], [414, 'soft'], [422, 'open'], [458, 'open']], -1, body, 1);
    return MRQ2 = { body, head, look, eyes, face, blinks: [359, 405], R, L };
}
// the waxed tip on the screen right, in man units
function mrTip(head, face) { const C = gzCam(face), P = JF.billy, x = P.mw * 2.2, y = P.my - 34, q = gzP(C, x, y, gzZ(x, y) * 0.86 + 34), c = Math.cos(face.roll || 0), sn = Math.sin(face.roll || 0), s = MRHS * (head.s || 1); return [head.x + (q[0] * c - (q[1] - 170) * sn) * s, head.y + (170 + q[0] * sn + (q[1] - 170) * c) * s]; }
function mrShotM2(ctx, t) {
    const f = t * 60, Q = mrQ2(), St = mrState(Q, t, f), push = smooth(span(f, 344, 450));
    // the touch: finger and thumb meet the tip of the moustache itself, roll it once and let it spring
    const tw = smoother(span(f, 383, 389.5)) * (1 - smoother(span(f, 401, 406.5)));
    if (tw > 0) {
        const A0 = St.arms[1], H = A0.H, tip = mrTip(St.head, St.face), turn = Math.sin((f - 389) * 0.52) * smooth(span(f, 389, 392)), roll = -1.57 + 0.45 * turn, a = -2.72, p = KH.mix(H.p, MRP.twirl, tw);
        const off = mrOff({ s: MRKS * (1 + H.z / 2200), a, roll, pitch: 0, h: -1, K: 'm', p: MRP.twirl }, 'pinch'), W = [lerp(H.x, tip[0] - off[0] + 4 * turn, tw), lerp(H.y, tip[1] - off[1] - 5 * Math.abs(turn), tw)];
        St.face.tw += 0.35 * turn * tw;
        mrPut(St, 1, { E: v2(A0.E, [392, -300], tw), H: { x: W[0], y: W[1], z: H.z, a: mrAng(H.a, a, tw), roll: lerp(H.roll, roll, tw), pitch: lerp(H.pitch, 0, tw), h: -1, p } });
    }
    const C = { x: 540, y: 1334 + 6 * push, k: 0.945 + 0.035 * push };
    mrBackground(ctx, t, -10 + 18 * push, 0, 1.07 + 0.015 * push);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false });
    mrBoard(ctx, 404, -34, 0.86, { tilt: 0.04 });
    { const [Ra, La] = St.arms; mrShadow(ctx, -238, -42, 96, 17, 0.6 * smooth(span(f, 350, 358))); mrFore(ctx, Ra, t); mrFore(ctx, La, t); }
    ctx.restore();
    mrAir(ctx, t, 960, 420, 1);
    // a passer-by near the lens uncovers him
    const u = span(f, 344, 368); if (u < 1) mrPerson(ctx, 0, lerp(250, -520, u ** 1.15), 690 - 14 * Math.abs(Math.sin(f * 0.19)), 1.62, -0.02);
    // a child's cap drifts into the near corner and stays, soft
    const w = smoother(span(f, 372, 415)); mrPerson(ctx, 3, lerp(1330, 1010, w), 1790 - 9 * Math.abs(Math.sin(f * 0.13)) * (1 - w) + 3 * Math.sin(t * 2.3), 1.0, -0.06);
}

// ================================================================ C1 · the odd one (frames 450 - 556): pinch by 465, in front of his eyes on 476, turned in the light,
// a glance at the bright jar of good ones and back, one brow up on 529
const MRC1 = { x: 472, y: 1668, k: 1.45 };                                                                    // the man
const mrC1 = (sx, sy) => [(sx - MRC1.x) / MRC1.k, (sy - MRC1.y) / MRC1.k];
const MRTR = { x: 682, y: 1274, k: 1.9, i: 6 };                                                               // the tray in the picture and the sweet he takes
function mrTraySpot() { const r = rngFrom(23); let p = null; for (let i = 0; i <= MRTR.i; i++) { const row = Math.floor(i / 9), u = (i % 9) / 8, px = -150 + 32 + u * 236 + (r() - 0.5) * 7 + (row - 1) * 6, py = 8 + row * 19 + (r() - 0.5) * 5; r(); p = [px, py]; } return [MRTR.x + p[0] * MRTR.k, MRTR.y + p[1] * MRTR.k]; }
let MRQ1 = null;
function mrQ1() {
    if (MRQ1) return MRQ1;
    const spot = mrTraySpot(), P = mrC1;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [444, 0, 0, 0.0, 0.05, 0, 0], [450, 4, -2, 0.004, 0.08, 0, 0], [455, 0, -8, -0.004, 0.02, 0, 14], [465, 30, 44, 0.046, 0.32, 8, -6], [469, 32, 48, 0.050, 0.34, 8, -8], [478, 4, -4, 0.010, 0.16, -2, 24], [486, 8, 4, 0.016, 0.16, 0, 14], [496, 14, 8, 0.022, 0.20, 2, 14],
        [501, -12, 10, -0.010, -0.06, 4, 8], [507, -14, 12, -0.012, -0.08, 4, 8], [514, 16, 12, 0.024, 0.20, 2, 10], [524, 24, 18, 0.032, 0.24, 0, 8], [531, -10, -6, -0.022, 0.02, -4, 22], [538, -6, -2, -0.016, 0.05, 0, 14], [556, 2, 4, -0.004, 0.10, 0, 10], [562, 2, 4, 0, 0.1, 0, 10]]);
    const head = mrTab(['x', 'y', 's'], [[444, -4, 0, 1], [450, -2, 0, 1], [456, 0, -4, 1], [466, 22, 38, 1.02], [470, 24, 40, 1.02], [479, 4, -2, 1.0], [486, 8, 2, 1.0], [495, 10, 6, 1.02], [501, -12, 6, 1.02], [507, -14, 8, 1.02], [515, 4, 8, 1.045], [524, 6, 14, 1.055], [531, -6, -8, 1.02], [540, -2, -2, 1.025], [556, 6, 6, 1.035], [562, 6, 6, 1.035]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[444, 0.0, 0.02, 0.03], [450, 0.02, 0.02, 0.05], [455, 0.14, 0.05, 0.06], [462, 0.30, 0.22, 0.08], [469, 0.32, 0.25, 0.085], [478, 0.30, 0.0, 0.02], [486, 0.33, 0.03, 0.04], [496, 0.32, 0.03, 0.06], [501, -0.14, 0.08, -0.02], [507, -0.17, 0.09, -0.03], [513, 0.30, 0.04, 0.05], [524, 0.30, 0.06, 0.07], [531, 0.20, -0.02, -0.12], [538, 0.22, 0.0, -0.10], [548, 0.30, 0.03, -0.08], [556, 0.27, 0.04, -0.09], [562, 0.27, 0.04, -0.09]]);
    const eyes = mrTab(['lx', 'ly'], [[448, 0.0, 0.0], [451, 0.1, 0.15], [455, 0.52, 0.55], [465, 0.45, 0.60], [470, 0.55, 0.34], [476, 0.60, 0.20], [484, 0.56, 0.22], [488, 0.63, 0.17], [492, 0.55, 0.21], [496, 0.60, 0.20], [499.5, -0.66, 0.40], [506, -0.64, 0.42], [510, 0.60, 0.20], [516, 0.55, 0.18], [521, 0.63, 0.22], [527, 0.58, 0.18], [533, 0.56, 0.14], [545, 0.59, 0.18], [556, 0.55, 0.2], [562, 0.55, 0.2]]);
    const open = { lidUL: 0, lidLR: 0.16, lidLL: 0.08, lidL: 0.06 };
    const face = mrFaces([
        [444, PCB_.pleased], [450, PCB_.pleased], [457, { smile: 0.34, cheek: 0.25, lidU: 0.98, lidL: 0.14, browIn: 0.05, browOut: 0.2 }], [465, { smile: 0.12, lidU: 0.98, lidL: 0.12, browPinch: 0.15, press: 0.25 }],
        [477, { smile: 0.05, lidU: 1.14, open: 0.06, browIn: 0.3, browOut: 0.45, pupil: 0.95, conv: 0.15 }], [488, { smile: -0.02, lidU: 1.04, lidL: 0.16, browPinch: 0.35, press: 0.3, pupil: 0.85, conv: 0.16 }], [496, { smile: -0.06, lidU: 1.0, lidL: 0.18, browPinch: 0.45, press: 0.35, pupil: 0.85, conv: 0.16 }],
        [501, { smile: 0.12, lidU: 1.14, browIn: 0.35, browOut: 0.4, open: 0.05, pupil: 1.0, conv: 0.03 }], [507, { smile: 0.10, lidU: 1.12, browIn: 0.3, browOut: 0.35, open: 0.04, pupil: 1.0, conv: 0.03 }],
        [514, { smile: -0.08, lidU: 1.02, lidL: 0.18, browPinch: 0.55, browIn: -0.1, press: 0.4, pupil: 0.85, conv: 0.15 }], [525, { smile: -0.14, lidU: 0.98, lidL: 0.20, browIn: -0.35, browPinch: 0.7, press: 0.6, pupil: 0.8, conv: 0.15 }],
        [531.5, { ...PCB_.suspect, ...open, lidU: 1.05, lidUR: -0.12, browOutL: 1.4, browInL: 1.2, browOutR: -0.6, browInR: -0.45, skew: 0.62, mR: -0.42, mL: 0.12, tw: 0.95, jawX: 7, conv: 0.14 }],
        [539, { ...PCB_.suspect, ...open, lidU: 1.04, lidUR: -0.10, browOutL: 1.12, browInL: 0.95, skew: 0.46, mR: -0.30, tw: 0.35, jawX: 4, conv: 0.14 }],
        [549, { ...PCB_.suspect, ...open, lidU: 1.02, browOutL: 1.15, browInL: 0.95, skew: 0.35, mR: -0.2, mL: -0.1, tw: -0.35, jawX: -3, conv: 0.14 }], [556, { ...PCB_.suspect, ...open, lidU: 1.0, browOutL: 1.0, browInL: 0.85, skew: 0.4, tw: 0.1, conv: 0.14 }], [562, { ...PCB_.suspect, ...open, lidU: 1.0, conv: 0.14 }]]);
    // his left hand (screen right) takes the sweet and holds it from below, out in front of him, a little under the eyes
    const at = (f, e, px, py, a, roll, pitch, z, pose = 'under') => { const c = P(px, py), w = mrAt('pinch', c[0], c[1], a, roll, pitch, pose, -1, z), E = P(...e); return [f, E[0], E[1], w[0], w[1], a, roll, pitch, z]; };
    const jr = (f, e, w, a, roll, pitch, z) => [f, ...P(...e), ...P(...w), a, roll, pitch, z];
    const L = mrJoint([
        jr(444, [1062, 1150], [905, 1120], 2.75, -0.9, 0.3, 120), jr(450, [1062, 1140], [905, 1112], 2.75, -0.9, 0.3, 120), jr(455, [1072, 1085], [884, 1045], 2.9, -1.1, 0.2, 110),
        at(461, [1084, 1140], spot[0] + 14, spot[1] - 70, 2.45, -1.25, 0.25, 90, 'reach'), at(465, [1082, 1172], spot[0], spot[1] - 2, 2.34, -1.3, 0.25, 85, 'hold'), at(468.5, [1082, 1178], spot[0], spot[1] + 5, 2.34, -1.32, 0.25, 85, 'hold'),
        jr(472, [1056, 1205], [922, 990], -2.5, -1.4, 0.15, 100), at(476.5, [1015, 1222], 800, 694, -1.98, -1.5, 0.12, 110), at(482, [1024, 1216], 814, 724, -2.02, -1.55, 0.15, 110),
        at(491, [1038, 1214], 832, 716, -2.0, -0.95, 0.15, 110), at(500, [1020, 1218], 808, 718, -2.15, -2.45, 0.15, 110), at(509, [1022, 1220], 812, 722, -2.1, -2.1, 0.15, 110), at(518, [1044, 1212], 840, 712, -1.95, -1.25, 0.12, 120),
        at(526, [1038, 1218], 836, 718, -2.05, -1.7, 0.15, 115), at(531, [1036, 1206], 838, 700, -2.05, -1.5, 0.15, 100), at(539, [1030, 1212], 828, 708, -2.05, -1.55, 0.15, 100), at(548, [1028, 1214], 822, 718, -2.15, -2.25, 0.15, 105), at(556, [1030, 1214], 826, 722, -2.05, -1.6, 0.15, 105), at(562, [1030, 1214], 826, 722, -2.05, -1.6, 0.15, 105)],
        [[444, 'soft'], [452, 'soft'], [458, 'reach'], [462, 'reach'], [465.5, 'hold'], [468.5, 'hold'], [475, 'under'], [562, 'under']], -1, body, 1);
    // his right hand (screen left) rests on the counter by the jar of good ones; a finger lifts when the brow does
    const R = (f, t, S) => { const rest = P(236, 1384), tap = Math.max(0, Math.sin(Math.PI * clamp((f - 527) / 10))), E = mrIK2(S, rest, MRL1, 244, -1);
        return { E, H: { x: rest[0], y: rest[1] - 5 * tap, z: 60, a: 0.06 - 0.05 * tap, roll: 0.05, pitch: 0.4, h: 1, p: KH.live(KH.mix(MRP.rest, MRP.soft, tap), t, 0.02) } }; };
    return MRQ1 = { body, head, look, eyes, face, blinks: [], quick: [511], R, L };
}
function mrShotC1(ctx, t) {
    const f = t * 60, Q = mrQ1(), St = mrState(Q, t, f), push = smooth(span(f, 450, 556)), z = 1 + 0.028 * push;
    ctx.save(); ctx.translate(560, 700); ctx.scale(z, z); ctx.translate(-560, -700);
    mrBackground(ctx, t, -30 - 12 * push, -20, 1.2 + 0.02 * push, 0.10);
    ctx.save(); ctx.translate(505, 1620); ctx.scale(1.36, 1.36); pcStallBack(ctx, t, { lx: 300, ly: 0, ls: 0.86 }); ctx.restore();
    ctx.save(); mrCam(ctx, MRC1); mrMan(ctx, t, St); ctx.restore();
    // the counter is nearer the lens than he is
    ctx.save(); ctx.translate(505, 1463); ctx.scale(1.45, 1.45); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false }); ctx.restore();
    const [Ra, La] = St.arms;
    // the good ones: bright cream and black in clean glass, the lantern full on them
    glow(ctx, 140, 1190, 300, '#ffd890', 0.34);
    pcJar(ctx, 128, 1388, 222, 362, { seed: 3, kind: 0, fill: 0.86 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 154, 1206, 10, 170, [[0, 'rgba(255,226,170,0.42)'], [1, 'rgba(255,226,170,0)']]); ctx.fillRect(0, 1036, 290, 340); ctx.restore();
    { const g = Math.sin(Math.PI * span(f, 498, 510)); if (g > 0) { ctx.save(); ctx.translate(182, 1136); ctx.rotate(0.3 * g); ctx.fillStyle = `rgba(255,252,232,${0.95 * g})`; for (const [a, l] of [[0, 34], [Math.PI / 2, 46], [Math.PI, 34], [-Math.PI / 2, 46]]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * l * g, Math.sin(a) * l * g); ctx.lineTo(Math.cos(a + 1.57) * 5, Math.sin(a + 1.57) * 5); ctx.lineTo(Math.cos(a - 1.57) * 5, Math.sin(a - 1.57) * 5); ctx.closePath(); ctx.fill(); } ctx.restore(); } }
    const taken = f >= 465.5;
    mrTray(ctx, MRTR.x, MRTR.y, MRTR.k, [MRTR.i]);
    ctx.save(); mrCam(ctx, MRC1); { const w = Ra.G.palm(110, 0, 0); mrShadow(ctx, w[0], w[1] + 30, 120, 22, 0.55); } mrFore(ctx, Ra, t); ctx.restore();
    const spot = mrTraySpot(); if (!taken) { ctx.fillStyle = 'rgba(10,4,4,0.5)'; ellipse(ctx, spot[0] + 5, spot[1] + 14, 32, 20); ctx.fill(); pcCandy(ctx, spot[0], spot[1] - 2, 34, { rot: 1.1, tx: 0.15, ty: -0.45, bad: 0.85, lit: 0.6 }); }
    ctx.save(); mrCam(ctx, MRC1);
    { const sh = clamp((f - 456) / 8) * (1 - clamp((f - 468) / 7)); const p = La.G.tip(0); mrShadow(ctx, p[0], mrC1(0, spot[1] + 20)[1], 54, 16, 0.55 * sh); }
    // the sweet sits on his finger tips under the thumb; the wrist turns it to the light
    const a = La.G.tip(0), b = La.G.tip(4), near = smooth(span(f, 468, 480)), r = lerp(33, 45, near), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 7 * near;
    const turn = mrV([[468, 0], [478, 0.12], [491, -0.75], [500, 0.8], [509, 0.55], [518, -0.85], [526, -0.05], [531, 0.1], [539, 0.05], [548, 0.7], [556, 0.1]], f);
    const things = taken ? [{ z: (a[2] + b[2]) / 2 - 6, draw: c => pcCandy(c, cx, cy, r, { rot: 1.1 + turn * 1.7, tx: turn * 0.55 + 0.05, ty: -0.16 + 0.22 * Math.sin(turn * 2.4), bad: 0.85, lit: 0.6 }) }] : [];
    mrFore(ctx, La, t, things);
    ctx.restore(); ctx.restore();
    mrAir(ctx, t, 990, 380, 1);
}

// ================================================================ C2 · the sweet goes back, he shrugs it off (556 - 598), chalks it cheaper (598 - 629), bangs the board down on 635 and calls them in
const MRC2 = { x: 540, y: 1434, k: 0.95 };
let MRQA = null;
function mrQA() {
    if (MRQA) return MRQA;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [550, 0, 6, 0.01, 0.12, 0, 6], [556, 2, 8, 0.012, 0.14, 0, 4], [563, 28, 28, 0.040, 0.32, -6, -4], [568, 26, 30, 0.032, 0.28, -10, -8], [573.5, 6, 34, 0.0, 0.10, -20, -18], [579, -8, -4, -0.018, 0.0, 78, 54], [583, -10, -10, -0.022, -0.02, 86, 60], [590, -8, -5, -0.018, 0.0, 76, 52], [600, -8, -5, -0.018, 0.0, 76, 52]]);
    const head = mrTab(['x', 'y', 's'], [[550, 0, 2, 1], [556, 2, 4, 1], [563, 26, 28, 1.02], [568, 24, 28, 1.02], [573.5, 8, 28, 1.01], [579, -12, 14, 1.01], [583, -16, 10, 1.01], [590, -16, 14, 1.015], [600, -16, 14, 1.015]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[550, 0.16, 0.04, -0.06], [556, 0.14, 0.05, -0.06], [563, 0.30, 0.26, 0.03], [568, 0.28, 0.28, 0.02], [573.5, 0.06, 0.10, -0.04], [579, -0.06, 0.0, -0.18], [584, -0.08, -0.01, -0.21], [592, -0.08, 0.0, -0.20], [600, -0.08, 0.01, -0.21]]);
    const eyes = mrTab(['lx', 'ly'], [[554, 0.4, 0.2], [557, 0.44, 0.5], [568, 0.44, 0.55], [573, -0.08, 0.02], [580, -0.06, -0.06], [600, -0.06, -0.04]]);
    const sh = { smile: -0.2, press: 0.85, browIn: 0.95, browOut: 1.15, lidU: 1.04, lidL: 0.06, sad: 0.5, skew: -0.55, tw: -0.7, browOutL: 0.2 };
    const face = mrFaces([
        [550, { ...PCB_.suspect, lidU: 1.0, lidLR: 0.16 }], [556, { ...PCB_.suspect, lidU: 1.0, lidLR: 0.16 }], [564, { smile: -0.12, press: 0.55, lidU: 1.0, lidL: 0.14, browIn: 0.1, browPinch: 0.4, skew: 0.3 }], [573, { smile: -0.14, press: 0.7, lidU: 1.0, lidL: 0.14, browIn: -0.2, browPinch: 0.35, skew: -0.2 }],
        [579, sh], [585, { ...sh, browOut: 1.05, tw: -0.45 }], [592, { ...sh, press: 0.75, tw: -0.55 }], [600, sh]]);
    const at = (f, E, px, py, a, roll, pitch, z, pose) => { const w = mrAt('pinch', px, py, a, roll, pitch, pose, -1, z); return [f, E[0], E[1], w[0], w[1], a, roll, pitch, z]; };
    // left hand (screen right): the sweet goes back to its fellows, then palm up and out
    const L = mrJoint([
        at(550, [392, -300], 286, -392, -2.05, -1.6, 0.15, 105, 'under'), at(556, [388, -292], 268, -356, -2.15, -1.5, 0.2, 110, 'under'), at(562, [372, -272], 208, -214, -3.0, -1.3, 0.25, 130, 'hold'),
        at(567, [334, -238], 168, -102, 2.3, -1.3, 0.35, 140, 'hold'), at(570, [340, -244], 186, -136, 2.45, -1.2, 0.35, 140, 'reach'),
        [574, 372, -250, 262, -180, 2.85, 0.6, 0.3, 120], [579, 300, -262, 382, -408, -0.82, 3.0, 0.3, 200], [583, 306, -270, 398, -424, -0.74, 3.05, 0.3, 200], [590, 294, -254, 380, -402, -0.84, 3.0, 0.3, 200], [600, 296, -256, 383, -406, -0.82, 3.0, 0.3, 200]],
        [[550, 'under'], [560, 'hold'], [567, 'hold'], [570, 'reach'], [574, 'soft'], [579, 'open'], [600, 'open']], -1, body, 1);
    // right hand (screen left): rests on the counter, then palm up and out, higher than the other
    const R = mrJoint([
        [550, -444, -264, -300, -72, 0.10, -0.05, 0.45, 40], [568, -444, -264, -300, -72, 0.10, -0.05, 0.45, 40], [573.5, -420, -262, -318, -116, -0.2, 0.3, 0.35, 70],
        [578, -292, -282, -372, -446, -2.3, 3.0, 0.3, 200], [582, -298, -292, -388, -464, -2.38, 3.05, 0.3, 200], [589, -288, -274, -368, -440, -2.26, 3.0, 0.3, 200], [600, -290, -276, -371, -444, -2.28, 3.0, 0.3, 200]],
        [[550, 'rest'], [570, 'rest'], [577, 'open'], [600, 'open']], 1, body, -1);
    return MRQA = { body, head, look, eyes, face, blinks: [], quick: [558], R, L };
}
function mrShotC2a(ctx, t) {
    const f = t * 60, Q = mrQA(), St = mrState(Q, t, f);
    const C = { x: MRC2.x, y: MRC2.y, k: MRC2.k + 0.012 * smooth(span(f, 556, 598)) };
    mrBackground(ctx, t, 34, 0, 1.12);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false, tray: false });
    const land = f - 569, hop = land > 0 ? Math.abs(Math.sin(land * 0.75)) * Math.exp(-land / 2.4) : 0;
    mrTray(ctx, 150, -88, 1.0, [], 0);
    mrBoard(ctx, 338, -36, 1.08, { tilt: 0.035 });
    const [Ra, La] = St.arms; { const w = Ra.G.palm(110, 0, 0); mrShadow(ctx, -238, -42, 96, 17, 0.6 * (1 - smooth(span(f, 570, 576)))); } mrFore(ctx, Ra, t);
    const a = La.G.tip(0), b = La.G.tip(4), held = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 5 };
    let things = [];
    if (f < 567.5) things = [{ z: (a[2] + b[2]) / 2 - 6, draw: c => pcCandy(c, held.x, held.y, lerp(36, 30, smooth(span(f, 556, 567))), { rot: 0.4 + (f - 556) * 0.012, tx: -0.45, ty: -0.2, bad: 0.85, lit: 0.6 }) }];
    else { const q = mrQA.drop || (mrQA.drop = (() => { const S = mrShAt(Q.body, 567, 1), p = Q.L(567, 567 / 60, S), G = mrArmE(S, p.E, p.H, 1).G, u = G.tip(0), v = G.tip(4); return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 - 5]; })()), fall = clamp(land / 2); const x = q[0] + Math.min(10, Math.max(0, land) * 1.6), y = lerp(q[1], -80, clamp((f - 567.5) / 2) ** 2) - 24 * hop; mrShadow(ctx, q[0] + 6, -70, 32, 11, 0.6); pcCandy(ctx, x, y, lerp(30, 24, clamp((f - 567.5) / 6)), { rot: 0.9 + clamp(land, 0, 6) * 0.16, tx: -0.2, ty: -0.45, bad: 0.85, lit: 0.6 }); }
    mrFore(ctx, La, t, things);
    ctx.restore();
    mrAir(ctx, t, 940, 380, 1);
}
// his grip on the board: the fingers are behind it, the heel of the hand beside it, the thumb lies over the frame. edge: the board's side the hand is on
function mrGripFront(ctx, A, edge, t) {
    const G = A.G, side = A.side, Q = [G.at([14, -14, -6]), G.jt(4, 0), G.jt(4, 1), G.jt(4, 2)], R = [28, 22, 18, 14];
    ctx.save(); ctx.beginPath(); ctx.rect(side < 0 ? edge - 700 : edge, G.wrist[1] - 600, 700, 1200);
    Q.forEach((q, k) => { ctx.moveTo(q[0] + R[k] * G.s, q[1]); ctx.arc(q[0], q[1], R[k] * G.s, 0, TAU); if (!k) return; const a = Q[k - 1], dx = q[0] - a[0], dy = q[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r0 = R[k - 1] * G.s, r1 = R[k] * G.s;
        ctx.moveTo(a[0] - nx * r0, a[1] - ny * r0); ctx.lineTo(q[0] - nx * r1, q[1] - ny * r1); ctx.lineTo(q[0] + nx * r1, q[1] + ny * r1); ctx.lineTo(a[0] + nx * r0, a[1] + ny * r0); ctx.closePath(); });
    ctx.clip(); mrFore(ctx, A, t); ctx.restore();
}
const MRGRIP = { a: [0.02, Math.PI - 0.02], roll: 0, pitch: 0.1 };                                         // [screen-left hand, screen-right hand]
// the insert: the board fills the hand's world; he wipes the old price, lifts his hand off the clean slate, chalks the new one from below, admires
function mrShotC2b(ctx, t) {
    const f = t * 60, u = span(f, 598, 629), bx = 534, by = 1296, bs = 3.0, ox = bx, oy = by - 64 * bs;            // oy: the price line in the picture
    const wipe = smooth(span(f, 599, 605.5)), write = span(f, 610, 623.5);
    mrBackground(ctx, t, -44 + 10 * u, -40, 1.3, 0.22);
    ctx.save(); ctx.translate(540, 1830); ctx.scale(1.5, 1.5); pcStallBack(ctx, t, { lx: 310, ly: 40, ls: 0.9 }); ctx.restore();
    // his face over the board
    const Hd = { x: mrV([[596, 500], [604, 520], [612, 530], [620, 566], [624, 570], [629, 548]], f), y: mrV([[596, 430], [603, 452], [608, 440], [618, 458], [624, 452], [629, 420]], f) };
    const eyeT = write > 0 && write < 1 ? mrPen(MRCH.neu, write) : { x: mrV([[598, -30], [605, 30], [608, 0], [626, 20], [629, 0]], f), y: 0 };
    const F0 = mrFaces([[598, { smile: 0.30, press: 0.45, lidU: 1.1, lidL: 0.12, skew: 0.35, browOut: 0.3 }], [606, { smile: 0.22, press: 0.6, lidU: 1.08, lidL: 0.16, browPinch: 0.25, skew: 0.45 }], [613, { smile: 0.10, open: 0.20, press: 0.0, lidU: 1.14, browIn: 0.45, browOut: 0.35, mL: -0.25, mR: -0.25 }], [620, { smile: 0.16, open: 0.14, lidU: 1.12, browIn: 0.35, browOut: 0.3, mL: -0.2, mR: -0.2 }], [625, { ...PCB_.sly, lidU: 1.0, smile: 0.6 }], [629, { ...PCB_.sly, lidU: 1.0, smile: 0.8, cheek: 0.65, browOutR: 0.9, browInR: 0.5, tw: 0.6 }]]);
    const face = mrAll(F0, f);
    Object.assign(face, { yaw: mrV([[598, -0.06], [608, 0.04], [613, -0.04], [622, 0.12], [629, 0.02]], f), pitch: mrV([[598, 0.12], [604, 0.18], [612, 0.16], [622, 0.18], [629, 0.05]], f), roll: mrV([[598, 0.05], [606, 0.10], [614, -0.06], [622, -0.09], [629, -0.04]], f), lookX: clamp(eyeT.x / 90, -0.4, 0.4), lookY: mrV([[598, 0.42], [622, 0.46], [627, 0.18], [629, 0.02]], f), conv: 0.06 });
    // shoulders and chest behind the board
    const B = { x: 0, y: mrV([[598, 0], [605, 14], [615, 6], [624, 12], [629, -4]], f), tilt: (Hd.x - 540) * 0.00022, tw: 0.12, shL: 16 + 8 * Math.sin(f * 0.5) * (f < 606 ? 1 : 0), shR: 8, br: Math.sin(t * 2.15), sway: 4 * Math.sin(t * 6), apr: 0 };
    const M = { x: 540, y: 0, k: 1.75 }; M.y = Hd.y + 760 * M.k;                                              // the man, placed by his eyes
    const head = { x: (Hd.x - M.x) / M.k, y: -760, s: 1.0 }; B.x = head.x * 0.8;
    ctx.save(); mrCam(ctx, M); mrMan(ctx, t, { B, head, face, arms: [] }); ctx.restore();
    // the upper arms belong behind the board: both elbows come to rest on the counter
    const Fm = mrFrameOf(B), toMan = (x, y) => [(x - M.x) / M.k, (y - M.y) / M.k], elbR = toMan(52, 1340), elbL = toMan(1040 + 8 * Math.sin(f * 0.21) * (f < 624 ? 1 : 0), 1340);
    ctx.save(); mrCam(ctx, M); for (const [sd, E] of [[-1, elbR], [1, elbL]]) mrUpper(ctx, { S: mrShoulder(B, Fm, sd), E, ez: 0, side: sd }); ctx.restore();
    // the counter the board stands on
    ctx.save(); ctx.translate(540, 1350); ctx.scale(1.9, 1.9); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false }); ctx.restore();
    mrShadow(ctx, bx + 20, by + 4, 372, 38, 0.7);
    // screen-left hand steadies the board: behind it, thumb over the frame
    const edge = bx - 102 * bs, tip = toMan(edge + 36, by - 96 * bs + 3 * Math.sin(f * 0.23));
    const gA = MRGRIP.a[0] - 0.12, go = { s: MRKS, a: gA, roll: MRGRIP.roll, pitch: MRGRIP.pitch, h: 1, K: 'm', p: KH.live(MRP.grip2, t, 0.012) }, goff = mrOff(go, 'thumb');
    const AH = mrArmE(mrShoulder(B, Fm, -1), elbR, Object.assign({ x: tip[0] - goff[0], y: tip[1] - goff[1], z: 0 }, go), -1);
    ctx.save(); mrCam(ctx, M); mrFore(ctx, AH, t); ctx.restore();
    mrBoard(ctx, bx, by, bs, { wipe, write });
    ctx.save(); mrCam(ctx, M); mrGripFront(ctx, AH, toMan(edge, 0)[0], t);
    // screen-right hand: wipes with the flat of the fingers, leaves the clean slate, then chalks from below and to the right of each figure
    { const wq = mrWipeAt(wipe), rub = [ox + wq[0] * bs, oy + wq[1] * bs], pen = mrPen(MRCH.neu, write), tipP = [ox + pen.x * bs, oy + pen.y * bs - 14 * pen.up];
        const away = [948, 1058], k0 = smoother(span(f, 605.5, 607.8)), k1 = smoother(span(f, 607.8, 610)), k2 = smoother(span(f, 623.5, 627.5)), enter = 1 - smoother(span(f, 596.5, 599.5));
        const cdir = [-0.64, -0.77], clen = 74, wo = { s: MRKS, a: -2.5, roll: -0.25, pitch: 0.05, h: -1, K: 'm', p: MRP.wipe }, co = { s: MRKS, a: -2.35, roll: -1.25, pitch: 0.2, h: -1, K: 'm', p: MRP.chalk };
        const w1 = mrOff(wo, 'pads'), w2 = mrOff(co, 'pinch'), rm = toMan(...rub), am = toMan(...away), g = toMan(tipP[0] - cdir[0] * clen, tipP[1] - cdir[1] * clen);
        const Wr = [rm[0] - w1[0] + enter * 80, rm[1] - w1[1] + enter * 40], Wa = [am[0] - w2[0], am[1] - w2[1]], Wc = [g[0] - w2[0], g[1] - w2[1]];
        let W = v2(Wr, Wa, k0); W = v2(W, Wc, k1); W = v2(W, Wa, k2);
        const inChalk = Math.min(k0, 1), o = { z: 0, a: mrAng(wo.a, co.a, inChalk) + 0.05 * Math.sin(write * 16) * k1 * (1 - k2), roll: lerp(wo.roll, co.roll, inChalk), pitch: lerp(wo.pitch, co.pitch, inChalk), h: -1, p: KH.live(KH.mix(MRP.wipe, MRP.chalk, inChalk), t, 0.008) };
        const A = mrArmE(mrShoulder(B, Fm, 1), elbL, Object.assign({ x: W[0], y: W[1] }, o), 1);
        const a0 = A.G.tip(0), a4 = A.G.tip(4), gx = (a0[0] + a4[0]) / 2, gy = (a0[1] + a4[1]) / 2, ang = Math.atan2(cdir[1], cdir[0]);
        const chalk = f > 606.5 ? [{ z: (a0[2] + a4[2]) / 2 + 2, draw: c => { c.save(); c.translate(gx, gy); c.rotate(ang); c.beginPath(); c.roundRect(-24, -6.5, 24 + clen / M.k, 13, 5); c.fillStyle = lg(c, 0, -7, 0, 7, [[0, '#fff4c8'], [0.55, '#f2d27c'], [1, '#a8823c']]); c.fill(); ink(c, 2.2); c.restore(); } }] : [];
        mrFore(ctx, A, t, chalk);
    }
    ctx.restore();
    // chalk dust: grains off the wiping fingers, crumbs falling from the point
    if (wipe > 0 && wipe < 1) { const q = mrWipeAt(wipe); for (let i = 0; i < 3; i++) mrDust(ctx, ox + q[0] * bs, oy + q[1] * bs + 20, clamp(wipe * 1.3 - i * 0.18), 80, 30 + i); }
    mrDust(ctx, ox, by - 8, span(f, 605.5, 620), 120, 41);
    if (write > 0) for (let i = 0; i < 16; i++) { const born = 610 + i * 0.84, age = f - born; if (age < 0 || age > 12) continue; const q = mrPen(MRCH.neu, span(born, 610, 623.5)); ctx.fillStyle = `rgba(248,214,124,${0.85 * (1 - age / 12)})`; ellipse(ctx, ox + q.x * bs + (hash(i) - 0.5) * age * 4, oy + q.y * bs + 10 + 0.9 * age * age, 2.2 + 1.4 * hash(i + 2), 2.2); ctx.fill(); }
    mrAir(ctx, t, 1000, 300, 0.9);
}
// the board in his hands and on the counter: its bottom edge stands at y = -18, near the front of the counter top
const mrBoardXY = f => { const kn = f - 635; let y = mrV([[622, -78], [628, -78], [632, -150], [635, -18], [646, -18]], f), tilt = mrV([[628, -0.04], [632, -0.08], [635, 0.012], [638, -0.006], [641, 0]], f), x = mrV([[628, 8], [632, 4], [635, 0], [646, 0]], f); if (kn > 0 && kn < 8) y -= 9 * Math.abs(Math.sin(kn * 0.62)) * Math.exp(-kn / 3); return { x, y, tilt }; };
let MRQB = null;
function mrQB() {
    if (MRQB) return MRQB;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [622, 30, 8, 0.034, 0.34, 4, 10], [628, 30, 6, 0.034, 0.34, 4, 10], [631.5, 16, -16, 0.016, 0.20, 22, 30], [635, 22, 38, 0.040, 0.30, -6, -10], [638, 18, 32, 0.034, 0.26, -4, -6], [646, -12, -26, -0.030, -0.14, 34, 20], [650, -16, -30, -0.036, -0.18, 38, 24], [656, -6, -20, -0.014, -0.06, 20, 10], [662, 2, -22, 0.004, 0.0, 26, 14], [668, 4, -22, 0.006, 0, 26, 14]]);
    const head = mrTab(['x', 'y', 's'], [[622, 26, 6, 1], [628, 26, 4, 1], [632, 8, -20, 1.0], [636, 18, 32, 1.02], [639, 14, 24, 1.02], [647, -10, -24, 1.05], [652, -12, -20, 1.05], [657, -2, -10, 1.04], [662, 2, -16, 1.055], [668, 2, -16, 1.055]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[622, 0.22, 0.14, 0.05], [628, 0.16, 0.10, 0.02], [632, 0.0, -0.08, -0.04], [636, 0.08, 0.18, 0.05], [640, 0.06, 0.08, 0.03], [647, -0.16, -0.12, -0.09], [652, -0.18, -0.11, -0.10], [657, 0.08, -0.04, 0.0], [662, 0.16, -0.06, 0.08], [668, 0.16, -0.06, 0.08]]);
    const eyes = mrTab(['lx', 'ly'], [[622, 0.3, 0.35], [627, -0.05, 0.05], [634, 0.0, 0.3], [639, -0.3, 0.05], [642, -0.5, 0.02], [650, -0.46, 0.02], [654, 0.35, 0.0], [662, 0.1, 0.02], [668, 0.1, 0.02]]);
    const face = mrFaces([
        [622, { ...PCB_.sly, lidU: 1.0 }], [628, PCB_.pleased], [632, { smile: 0.55, cheek: 0.5, open: 0.34, lidU: 1.1, browIn: 0.5, browOut: 0.6, tw: 0.2 }], [636, { smile: 0.8, cheek: 0.7, press: 0.2, lidU: 1.0, lidL: 0.25, browOut: 0.3, tw: 0.7 }],
        [644, { ...PCB_.welcome, lidL: 0.22, lidU: 1.08, cheek: 0.7, open: 0.8, browOut: 1.0, browIn: 0.75, tw: 0.9 }], [650, { ...PCB_.welcome, lidL: 0.25, lidU: 1.05, cheek: 0.75, open: 0.45, tw: 0.3 }], [655, { ...PCB_.welcome, lidL: 0.22, lidU: 1.08, cheek: 0.7, open: 0.72, tw: 0.7 }], [662, { ...PCB_.broad, lidL: 0.3, lidU: 1.0, cheek: 0.7, open: 0.45, tw: 0.4 }], [668, { ...PCB_.broad, lidL: 0.3, lidU: 1.0 }]]);
    // after the knock the hands let go and open wide
    const openR = mrJoint([[636, -440, -290, -300, -150, 0.0, 0.6, 0.2, 90], [642, -414, -292, -352, -330, -1.9, 1.9, 0.25, 130], [649, -322, -240, -352, -470, -2.12, 2.85, 0.3, 140], [653, -328, -246, -366, -486, -2.24, 2.95, 0.3, 140], [659, -318, -236, -346, -462, -2.08, 2.8, 0.3, 140], [662, -320, -238, -350, -468, -2.12, 2.82, 0.3, 140], [668, -320, -238, -350, -468, -2.12, 2.82, 0.3, 140]], [[636, 'grip2'], [644, 'open'], [668, 'open']], 1, body, -1);
    const openL = mrJoint([[636, 440, -290, 300, -150, 3.14, 0.6, 0.2, 90], [642, 418, -286, 362, -290, 4.9, 1.9, 0.25, 130], [649, 332, -232, 356, -384, 5.5, 2.85, 0.35, 140], [653, 338, -236, 372, -394, 5.62, 2.95, 0.35, 140], [659, 326, -228, 350, -374, 5.46, 2.8, 0.35, 140], [662, 330, -230, 355, -380, 5.5, 2.82, 0.35, 140], [668, 330, -230, 355, -380, 5.5, 2.82, 0.35, 140]], [[636, 'grip2'], [644, 'open'], [668, 'open']], -1, body, 1);
    // while he has it: hands at its sides, behind it, thumbs over the frame
    const arm = (side, open) => (f, t, S) => {
        const q = mrBoardXY(f), a = side < 0 ? MRGRIP.a[0] - 0.1 : MRGRIP.a[1] + 0.1, o = { s: MRKS, a, roll: MRGRIP.roll, pitch: MRGRIP.pitch, h: -side, K: 'm', p: MRP.grip2 }, off = mrOff(o, 'thumb');
        const W = [q.x + side * 108 - off[0], q.y - 128 - off[1]], E = mrIK2(S, W, MRL1, 236, side), H = { x: W[0], y: W[1], z: 0, a, roll: o.roll, pitch: o.pitch, h: o.h, p: KH.live(MRP.grip2, t, 0.012) };
        const w = smoother(span(f, 637, 645)); if (w <= 0) return { E, H };
        const j = open(f, t, S);
        return { E: v2(E, j.E, w), H: { x: lerp(H.x, j.H.x, w), y: lerp(H.y, j.H.y, w), z: lerp(0, j.H.z, w), a: mrAng(H.a, j.H.a, w), roll: lerp(H.roll, j.H.roll, w), pitch: lerp(H.pitch, j.H.pitch, w), h: H.h, p: KH.mix(MRP.grip2, j.H.p, w) } };
    };
    return MRQB = { body, head, look, eyes, face, blinks: [], quick: [628], R: arm(-1, openR), L: arm(1, openL) };
}
function mrShotC2c(ctx, t) {
    const f = t * 60, Q = mrQB(), St = mrState(Q, t, f);
    const jolt = f > 635 ? Math.sin((f - 635) * 1.3) * Math.exp(-(f - 635) / 3) : 0;
    const C = { x: 488, y: 1350, k: 0.985 + 0.022 * smooth(span(f, 640, 662)) };
    mrBackground(ctx, t, 6, 0, 1.08);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    const hop = f > 635 ? Math.abs(Math.sin((f - 635) * 0.62)) * Math.exp(-(f - 635) / 5) : 0;
    const q = mrBoardXY(f), bs = 1.34, down = 1 - clamp((-18 - q.y) / 90);
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false, tray: false, scale: false });
    mrTray(ctx, 300, -88 - 3 * jolt, 1.0, [], hop);
    // it stands on the counter: a wide soft shadow and a hard dark line under the frame
    mrShadow(ctx, q.x + 14, -12, 176 - 30 * (1 - down), 22, 0.35 + 0.45 * down);
    ctx.fillStyle = `rgba(16,6,8,${0.62 * down})`; ellipse(ctx, q.x + 4, -16, 138, 6); ctx.fill();
    const [Ra, La] = St.arms, board = () => mrBoard(ctx, q.x, q.y, bs, { wipe: 1, write: 1, tilt: q.tilt });
    if (f < 644) { mrFore(ctx, Ra, t); mrFore(ctx, La, t); board(); mrGripFront(ctx, Ra, q.x - 102 * bs, t); mrGripFront(ctx, La, q.x + 102 * bs, t); }
    else { board(); mrFore(ctx, Ra, t); mrFore(ctx, La, t); }
    mrDust(ctx, q.x - 128, -20, span(f, 635, 650), 110, 7); mrDust(ctx, q.x + 128, -20, span(f, 635.5, 652), 110, 9);
    ctx.restore();
    mrAir(ctx, t, 940, 380, 1.05);
    // customers come up to the counter, their backs to us
    const c1 = easeOut(span(f, 638, 668), 2), c2 = easeOut(span(f, 644, 674), 2), bob = (p, k) => 14 * Math.abs(Math.sin(f * 0.21 + p)) * (1 - k);
    mrPerson(ctx, 1, lerp(-360, 110, c1), 1700 - bob(0, c1), 1.06, 0.05);
    mrPerson(ctx, 2, lerp(1440, 968, c2), 1740 - bob(1.6, c2), 1.02, -0.05);
    mrPerson(ctx, 3, lerp(1500, 660, easeOut(span(f, 648, 678), 2)), 1980 - bob(2.4, 0.3), 0.9, -0.03);
}

function merchantInit() {
    sh(bt(4), bt(8), (ctx, t) => mrShotM2(ctx, t), { grade: 'warm', vig: 0.6 });
    sh(bt(8), bt(12), (ctx, t) => mrShotC1(ctx, t), { grade: 'warm', vig: 0.66 });
    sh(bt(12), 598 / 60, (ctx, t) => mrShotC2a(ctx, t), { grade: 'warm', vig: 0.6 });
    sh(598 / 60, 629 / 60, (ctx, t) => mrShotC2b(ctx, t), { grade: 'warm', vig: 0.66 });
    sh(629 / 60, bt(16), (ctx, t) => mrShotC2c(ctx, t), { grade: 'warm', vig: 0.58 });
}
