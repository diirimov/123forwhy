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
    twirl: { f: [[0.02, 0.86, 1.04, 0.48], [0.00, 1.00, 1.30, 0.65], [0.05, 1.15, 1.35, 0.70], [0.12, 1.25, 1.30, 0.65]], th: [0.36, 0.70, 0.24, 0.08, 0.14] },
    knock: { f: [[-0.03, 0.12, 0.12, 0.08], [0, 1.05, 1.30, 0.70], [0.03, 1.15, 1.35, 0.70], [0.08, 1.20, 1.30, 0.70]], th: [0.40, 0.72, 0.55, 0.40, 0.45] },
    grip: { f: [[-0.04, 0.55, 0.85, 0.50], [0, 0.62, 0.92, 0.52], [0.04, 0.70, 0.95, 0.52], [0.08, 0.78, 0.92, 0.50]], th: [0.80, 0.52, 0.50, 0.18, 0.24] },
    chalk: { f: [[0.00, 0.76, 0.92, 0.42], [0.02, 0.95, 1.20, 0.60], [0.06, 1.12, 1.30, 0.65], [0.12, 1.20, 1.25, 0.60]], th: [0.40, 0.70, 0.30, 0.12, 0.16] },
    wipe: { f: [[-0.08, 0.06, 0.10, 0.06], [-0.01, 0.10, 0.12, 0.08], [0.06, 0.16, 0.18, 0.10], [0.16, 0.24, 0.24, 0.14]], th: [0.62, 0.30, 0.90, 0.10, 0.12] },
};
const mrPose = (f, K) => { let i = 0; while (i < K.length - 1 && f >= K[i + 1][0]) i++; if (i >= K.length - 1) return MRP[K[i][1]]; const u = clamp((f - K[i][0]) / (K[i + 1][0] - K[i][0])); return KH.mix(MRP[K[i][1]], MRP[K[i + 1][1]], smoother(u)); };
const mrWrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
// where a point of the hand lies, seen from its wrist
function mrOff(o, how) { const G = KH.hand(Object.assign({}, o, { x: 0, y: 0 })); if (how === 'pinch') { const a = G.tip(0), b = G.tip(4); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } if (how === 'index') { const a = G.tip(0); return [a[0], a[1]]; } if (how === 'palm') { const a = G.palm(95, 0, 0); return [a[0], a[1]]; } return [0, 0]; }
// the elbow: two bones from the shoulder to the wrist, the elbow hanging down and a little out
const mrElbow = (S, W, side, pole) => ik3([S[0], S[1], 0], [W[0], W[1], W[2]], MRL1, MRL2, pole || [side * 0.55, 1.0, 0.12])[0];
const mrPole = (P, f) => !P || typeof P[0] === 'number' ? P : [0, 1, 2].map(i => mrV(P.map(k => [k[0], k[1][i]]), f));
const mrBend = b => Math.abs(b) <= 0.75 ? b : Math.sign(b) * (0.75 + 0.3 * Math.tanh((Math.abs(b) - 0.75) / 0.5));
// a hand's track: rows [f, x, y, z, a, roll, pitch, how] ('w' wrist | 'pinch' | 'index' | 'palm' names what x,y is). Once, each key is turned into
// wrist position + wrist bend (against the forearm of that moment), so the hand can never fold back or flip between keys.
function mrHandTrack(rows, poses, h, body, side, pole) {
    let prev = null;
    const W = rows.map(r => {
        const [f, x, y, z0, a, roll, pitch, how] = r, z = z0 * 0.4, b = mrAll(body, f), B = { x: b.x, y: b.y, tilt: b.tilt, tw: b.tw, shL: b.shL, shR: b.shR, br: 0 }, S = mrShoulder(B, mrFrameOf(B), side), p = mrPose(f, poses);
        let aa = a, wx = x, wy = y, bend = 0;
        for (let it = 0; it < 14; it++) {
            const off = mrOff({ s: MRKS * (1 + z / 2200), a: aa, roll, pitch, h, K: 'm', p }, how || 'w'); wx = x - off[0]; wy = y - off[1];
            const E = mrElbow(S, [wx, wy, z], side, mrPole(pole, f)), armA = Math.atan2(wy - E[1], wx - E[0]), len = Math.hypot(wx - E[0], wy - E[1]), k = smooth((len - 50) / 90);
            bend = mrBend(mrWrap(a - armA)); const to = a + mrWrap(armA + bend - a) * k; aa += mrWrap(to - aa) * 0.5;
        }
        if (prev !== null) aa = prev + mrWrap(aa - prev); prev = aa;
        return [f, wx, wy, z, bend, aa, roll, pitch];
    });
    const T = mrTab(['x', 'y', 'z', 'bend', 'a', 'roll', 'pitch'], W); T.poses = poses; T.h = h; T.rows = W; return T;
}
function mrHandAt(T, f, t) { return { x: mrV(T.x, f), y: mrV(T.y, f), z: mrV(T.z, f), bend: mrV(T.bend, f), a: mrV(T.a, f), roll: mrV(T.roll, f), pitch: mrV(T.pitch, f), h: T.h, p: KH.live(mrPose(f, T.poses), t, 0.025) }; }

// ---------------------------------------------------------------- the arm: shoulder -> elbow (3D, toward us is +z) -> wrist
function mrArmGeo(S, H, side, pole) {
    const E = mrElbow(S, [H.x, H.y, H.z], side, pole), armA = Math.atan2(H.y - E[1], H.x - E[0]), len = Math.hypot(H.x - E[0], H.y - E[1]);
    const a = H.bend === undefined ? H.a : H.a + mrWrap(armA + H.bend - H.a) * smooth((len - 50) / 90);
    return mrArmE(S, [E[0], E[1]], Object.assign({}, H, { a }), side, E[2]);
}
// the same arm with the elbow placed by hand (he leans on the counter): the hand keeps its own angle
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

// the brass scale of the counter (as pc_stall draws it), its beam tipping by tl when a finger taps a pan
function mrScale(ctx, x, y, tl) {
    ctx.save(); ctx.translate(x, y); line(ctx, [[0, 20], [0, -96]], 12, '#3a240c'); line(ctx, [[0, 20], [0, -96]], 5, '#d8a84c'); ctx.fillStyle = '#6a4816'; ellipse(ctx, 0, 24, 44, 11); ctx.fill(); ink(ctx, 3);
    line(ctx, [[-72, -96 + 72 * tl], [72, -96 - 72 * tl]], 10, '#3a240c'); line(ctx, [[-72, -96 + 72 * tl], [72, -96 - 72 * tl]], 4, '#f0c870');
    for (const sd of [-1, 1]) { const px = sd * 72, py = -96 - sd * 72 * tl; line(ctx, [[px - 28, py + 52], [px, py], [px + 28, py + 52]], 2.4, '#4a3010'); ctx.beginPath(); ctx.ellipse(px, py + 54, 34, 9, 0, 0, Math.PI); ctx.fillStyle = lg(ctx, px - 34, 0, px + 34, 0, [[0, '#f6d890'], [0.5, '#b8862c'], [1, '#54360c']]); ctx.fill(); ink(ctx, 2.6); }
    ctx.fillStyle = '#d8a84c'; ellipse(ctx, 0, -102, 9, 9); ctx.fill(); ink(ctx, 2.4); ctx.restore();
}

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
    if (wipe < 1) { const P = pooled('mrPrice', 400, 220), p = P.getContext('2d'); p.save(); p.scale(2, 2); p.translate(100, 55); mrStrokes(p, MRCH.old, 1, '#f2eedc', 6.4);
        if (wipe > 0) { p.globalCompositeOperation = 'destination-out'; p.lineCap = 'round'; p.lineJoin = 'round'; p.lineWidth = 34; p.strokeStyle = 'rgba(0,0,0,0.95)'; const W0 = MRWIPE, n = 40; p.beginPath(); for (let i = 0; i <= Math.round(n * wipe); i++) { const q = mrWipeAt(i / n); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } p.stroke(); }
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
function mrDust(ctx, x, y, u, s, seed) { if (u <= 0 || u >= 1) return; const r = rngFrom(seed); ctx.save(); for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.02 + 0.96 * r()), d = s * (0.35 + r()) * (1 - (1 - u) ** 2.4), rr = s * (0.05 + 0.10 * r()) * (0.6 + u); ctx.fillStyle = `rgba(236,224,200,${(1 - u) * (0.30 + 0.3 * r())})`; ellipse(ctx, x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d * 0.55, rr, rr * 0.8); ctx.fill(); } ctx.restore(); }

// ---------------------------------------------------------------- the common acting state from the tracks of a shot
// Q: { body: {x,y,tilt,tw,shL,shR}, head: {x,y,s}, look: {yaw,pitch,roll}, eyes: {lx,ly}, face: tracks, blinks: [], R: hand track, L: hand track }
function mrState(Q, t, f) {
    const b = mrAll(Q.body, f), br = Math.sin(t * 2.15 + 0.4);
    const late = (tr, d) => mrV(tr, f - d) - mrV(tr, f);
    const B = { x: b.x, y: b.y, tilt: b.tilt, tw: b.tw, shL: b.shL + 3 * br, shR: b.shR + 3 * br, br, sway: clamp(late(Q.body.x, 7) * 1.5 + late(Q.body.tilt, 7) * 260, -30, 30) + 2.2 * Math.sin(t * 3.4), apr: clamp(late(Q.body.x, 9) * 0.8, -16, 16) + 1.5 * Math.sin(t * 2.6 + 1) };
    const h = mrAll(Q.head, f), lk = mrAll(Q.look, f), ey = mrAll(Q.eyes, f), face = mrAll(Q.face, f);
    const sac = gzSacc(t, 7, 0.07, 0.37);
    const ly = Math.min(0.5, ey.ly + sac[1]);
    Object.assign(face, { yaw: lk.yaw + 0.012 * Math.sin(t * 1.9), pitch: lk.pitch * 0.85 + 0.012 * br, roll: lk.roll + 0.008 * Math.sin(t * 2.7 + 2), lookX: ey.lx + sac[0], lookY: ly, lidU: (face.lidU ?? 1) + 0.22 * Math.max(0, ly) });
    face.blink = Math.max(mrBlinkAt(f, Q.blinks || []), 0);
    face.tw = (face.tw || 0) + clamp((mrV(Q.look.yaw, f - 6) - lk.yaw) * 2.0 + (mrV(Q.head.y, f - 6) - h.y) * 0.02, -0.5, 0.5);
    face.breath = br;
    const head = { x: B.x * 1.05 + B.tw * 30 + h.x + B.tilt * 560, y: -760 + B.y + h.y - 5 * br, s: h.s };
    const F = mrFrameOf(B), arms = [];
    for (const [side, T, pole] of [[-1, Q.R, Q.poleR], [1, Q.L, Q.poleL]]) { if (!T) { arms.push(null); continue; } const H = mrHandAt(T, f, t); const A = mrArmGeo(mrShoulder(B, F, side), H, side, mrPole(pole, f)); A.front = A.E[0] * side < 130; A.H = H; arms.push(A); }
    return { B, head, face, arms, F };
}
// the stall around him: Cam = { x, y, k } places stall space on the picture
const mrCam = (ctx, C) => { ctx.translate(C.x, C.y); ctx.scale(C.k, C.k); };

// ================================================================ M2 · the reveal (frames 344 - 450): a flourish on 371, a twirl, a tap, "take your pick" on 424
let MRQ2 = null;
function mrQ2() {
    if (MRQ2) return MRQ2;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [338, -16, 2, -0.016, -0.20, 0, 4], [344, -22, 6, -0.026, -0.30, 2, 6], [355, -32, 20, -0.050, -0.46, -8, 2], [368, 20, -12, 0.036, 0.32, 22, 4], [374, 30, -15, 0.046, 0.40, 26, 6], [382, 18, -4, 0.022, 0.22, 10, 2],
        [392, 24, 0, 0.030, 0.16, 14, -2], [399, -14, 6, -0.040, -0.34, 2, 10], [408, -22, 8, -0.048, -0.40, -2, 14], [416, -2, -6, -0.006, -0.06, -6, -4], [425, 14, 20, 0.020, 0.14, 6, 10], [431, 9, 12, 0.012, 0.08, -2, 2], [440, 6, 12, 0.026, 0.10, 4, -4], [450, 12, 8, 0.014, 0.12, 0, 0], [458, 12, 8, 0.014, 0.12, 0, 0]]);
    const head = mrTab(['x', 'y', 's'], [[338, -6, 2, 1], [344, -10, 8, 1], [353, -22, 20, 0.99], [366, 14, -14, 1.02], [372, 22, -10, 1.03], [380, 8, -2, 1.01], [390, 2, 4, 1.0], [400, -26, 12, 1.0], [410, -28, 16, 1.0], [418, 0, -8, 1.01], [426, 12, 22, 1.05], [433, 8, 12, 1.035], [440, 6, 16, 1.04], [450, 8, 10, 1.035]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[338, -0.12, 0.06, -0.06], [344, -0.18, 0.09, -0.075], [354, -0.24, 0.16, -0.10], [366, 0.22, -0.10, 0.09], [372, 0.27, -0.07, 0.115], [381, 0.12, 0.01, 0.06], [388, -0.04, 0.03, -0.055], [395, -0.09, 0.05, -0.085], [402, -0.34, 0.13, -0.06], [410, -0.37, 0.16, -0.045], [418, 0.02, -0.05, 0.02], [425, 0.08, 0.11, 0.10], [432, 0.05, 0.03, 0.065], [439, 0.0, 0.08, 0.13], [450, 0.04, 0.03, 0.08]]);
    const eyes = mrTab(['lx', 'ly'], [[340, -0.05, 0.1], [348, -0.2, 0.25], [353, 0.1, 0.05], [358, 0.45, -0.1], [365, 0.12, 0.0], [371, -0.10, 0.02], [382, -0.05, 0.0], [386, -0.36, 0.02], [394, -0.22, 0.0], [397, -0.66, 0.38], [408, -0.60, 0.46], [413, -0.05, 0.0], [424, -0.06, 0.02], [436, 0.0, 0.05], [450, -0.02, 0.04]]);
    const F = PCB_.friendly;
    const face = mrFaces([
        [338, F], [344, F], [354, { smile: 0.42, cheek: 0.35, lidU: 0.86, lidL: 0.2, browIn: -0.05, browOut: 0.05, press: 0.3 }], [363, { smile: 0.92, cheek: 0.85, open: 0.26, upper: 0.4, lidU: 1.0, lidL: 0.35, browIn: 0.55, browOut: 0.95, tw: 0.3 }], [372, { ...PCB_.welcome, open: 0.62, browOut: 1.0, browIn: 0.7, tw: 0.9 }], [380, { ...PCB_.broad, tw: 0.45 }],
        [388, { ...PCB_.sly, browOutL: 0.2, browInL: 0.1, browOutR: 0.95, browInR: 0.5, tw: 0.7 }], [396, { ...PCB_.sly, browOutR: 0.7, browInR: 0.35, smile: 0.62, tw: 1.0 }], [402, { ...PCB_.pleased, tw: 0.2 }], [410, { ...PCB_.pleased, press: 0.3 }],
        [418, { smile: 0.8, cheek: 0.65, open: 0.14, upper: 0.3, lidU: 1.05, lidL: 0.25, browIn: 0.5, browOut: 0.85 }], [425, { ...PCB_.welcome, open: 0.5, tw: 0.75 }], [433, { ...PCB_.broad, tw: 0.35 }],
        [439, { ...PCB_.broad, smile: 1.0, mR: 0.25, browOutL: -0.35, browOutR: 0.5, tw: 0.5 }], [446, { ...PCB_.pleased, smile: 0.82, browOut: 0.5 }], [450, { ...PCB_.pleased, smile: 0.8 }]]);
    face.blinkR = [[434, 0], [438.5, 1], [442, 1], [446, 0]];                                                                    // a wink, on the screen-right eye
    // his right hand (screen left): off the jar lid, to his lapel, out to tap the big jar, then "these here"
    const R = mrHandTrack([
        [338, -336, -236, 40, -0.25, 0.15, 0.1, 'palm'], [345, -334, -250, 50, -0.45, 0.2, 0.1, 'palm'], [356, -236, -232, 90, -0.75, 0.5, 0.2, 'w'], [368, -176, -352, 100, -0.52, 0.35, 0.15, 'w'], [374, -168, -374, 100, -0.44, 0.3, 0.15, 'w'], [383, -172, -362, 100, -0.50, 0.3, 0.15, 'w'],
        [391, -110, -236, 80, 0.1, 0.25, 0.1, 'index'], [397, -24, -100, 60, 0.42, 0.2, 0.2, 'index'], [400.5, -34, -142, 60, 0.2, 0.2, 0.2, 'index'], [404, -24, -100, 60, 0.42, 0.2, 0.2, 'index'], [408, -46, -150, 60, 0.15, 0.2, 0.2, 'index'],
        [415, -376, -344, 90, -2.5, 1.8, 0.2, 'w'], [424, -354, -266, 100, 2.97, 2.7, 0.35, 'w'], [428, -370, -254, 100, 2.9, 2.75, 0.35, 'w'], [436, -356, -266, 90, 2.97, 2.6, 0.3, 'w'], [450, -362, -268, 90, 2.95, 2.62, 0.3, 'w']],
        [[338, 'rest'], [345, 'soft'], [356, 'rest'], [368, 'soft'], [386, 'rest'], [393, 'knock'], [409, 'knock'], [417, 'open'], [426, 'open'], [440, 'soft']], 1, body, -1);
    // his left hand (screen right): to the heart, the sweep, the moustache, the tray
    const poleL = [[338, [0.55, 1, 0.12]], [377, [0.55, 1, 0.12]], [387, [1.0, 0.7, 0.75]], [397, [1.0, 0.7, 0.75]], [408, [0.55, 1.0, 0.12]], [450, [0.9, 0.8, 0.12]]];
    const tx = 74, ty = -696;                                                                                                  // the tip of the moustache on the screen right
    const L = mrHandTrack([
        [338, 214, -206, 80, -2.25, 0.5, 0.2, 'w'], [344, 190, -240, 90, -2.45, 0.45, 0.2, 'w'], [355, 112, -332, 120, -2.78, 0.35, 0.2, 'w'], [362, 290, -340, 150, -1.0, 1.8, 0.3, 'w'], [368, 362, -448, 100, -0.78, 2.75, 0.2, 'w'], [373, 380, -470, 90, -0.68, 2.85, 0.2, 'w'], [380, 354, -440, 90, -0.78, 2.7, 0.2, 'w'],
        [388, tx + 30, ty + 10, 90, -2.95, -1.3, 0.0, 'pinch'], [391, tx + 42, ty - 2, 90, -2.85, -1.0, 0.0, 'pinch'], [394, tx + 32, ty - 12, 90, -2.75, -1.55, 0.0, 'pinch'], [397, tx + 74, ty - 34, 90, -2.0, -1.0, 0.0, 'pinch'],
        [404, 396, -418, 80, -0.9, 1.6, 0.2, 'w'], [416, 370, -330, 110, -2.7, 2.2, 0.25, 'w'], [424, 320, -204, 110, 2.78, 2.75, 0.4, 'w'], [428, 304, -190, 110, 2.68, 2.8, 0.42, 'w'], [435, 316, -204, 110, 2.78, 2.7, 0.4, 'w'], [450, 312, -200, 110, 2.76, 2.72, 0.4, 'w']],
        [[338, 'rest'], [356, 'soft'], [366, 'open'], [379, 'open'], [387, 'twirl'], [395, 'twirl'], [399, 'open'], [407, 'soft'], [418, 'open'], [450, 'soft']], -1, body, 1, poleL);
    return MRQ2 = { body, head, look, eyes, face, blinks: [359, 414], R, L, poleL };
}
// the waxed tip on the screen right, in man units
function mrTip(head, face) { const C = gzCam(face), P = JF.billy, x = P.mw * 2.0, y = P.my - 46, q = gzP(C, x, y, gzZ(x, y) * 0.86 + 34), c = Math.cos(face.roll || 0), sn = Math.sin(face.roll || 0), s = MRHS * (head.s || 1); return [head.x + (q[0] * c - (q[1] - 170) * sn) * s, head.y + (170 + q[0] * sn + (q[1] - 170) * c) * s]; }
function mrShotM2(ctx, t) {
    const f = t * 60, Q = mrQ2(), St = mrState(Q, t, f), push = smooth(span(f, 344, 450));
    const tw = smoother(span(f, 381, 388)) * (1 - smoother(span(f, 395.5, 400)));
    if (tw > 0) { const tip = mrTip(St.head, St.face), A0 = St.arms[1], H = A0.H, ring = Math.sin((f - 388) * 0.8), o = { s: MRKS * (1 + H.z / 2200), a: H.a, roll: H.roll, pitch: H.pitch, h: -1, K: 'm', p: H.p }, off = mrOff(o, 'pinch');
        const W = [lerp(H.x, tip[0] - off[0] + 5 * ring, tw), lerp(H.y, tip[1] - off[1] - 6 * Math.cos((f - 388) * 0.8) + 6, tw)]; const A = mrArmGeo(mrShoulder(St.B, St.F, 1), Object.assign({}, H, { x: W[0], y: W[1], bend: undefined }), 1, mrPole(Q.poleL, f)); A.front = true; A.H = H; St.arms[1] = A; }
    const C = { x: 540, y: 1334 + 6 * push, k: 0.945 + 0.035 * push };
    mrBackground(ctx, t, -10 + 18 * push, 0, 1.07 + 0.015 * push);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false, scale: false });
    mrBoard(ctx, 404, -34, 0.86, { tilt: 0.04 });
    { let q = 0; for (const h of [397, 404]) { const d = f - h; if (d > 0) q += Math.sin(d * 0.55) * Math.exp(-d / 9); } mrScale(ctx, -92, -48, 0.05 * Math.sin(t * 2.2) - 0.2 * q); }
    for (const A of St.arms) if (A) mrFore(ctx, A, t);
    ctx.restore();
    mrAir(ctx, t, 960, 420, 1);
    // a passer-by near the lens uncovers him
    const u = span(f, 344, 368); if (u < 1) mrPerson(ctx, 0, lerp(250, -520, u ** 1.15), 690 - 14 * Math.abs(Math.sin(f * 0.19)), 1.62, -0.02);
    // a child's cap drifts into the near corner and stays, soft
    const w = smoother(span(f, 372, 415)); mrPerson(ctx, 3, lerp(1330, 1010, w), 1790 - 9 * Math.abs(Math.sin(f * 0.13)) * (1 - w) + 3 * Math.sin(t * 2.3), 1.0, -0.06);
}

// ================================================================ C1 · the odd one (frames 450 - 556): pinch by 465, to his eye on 476, turned, one brow up on 529
const MRC1 = { x: 472, y: 1668, k: 1.45 };                                                                    // the man
const mrC1 = (sx, sy) => [(sx - MRC1.x) / MRC1.k, (sy - MRC1.y) / MRC1.k];
const MRTR = { x: 626, y: 1236, k: 1.9, i: 6 };                                                               // the tray in the picture and the sweet he takes
function mrTraySpot() { const r = rngFrom(23); let p = null; for (let i = 0; i <= MRTR.i; i++) { const row = Math.floor(i / 9), u = (i % 9) / 8, px = -150 + 32 + u * 236 + (r() - 0.5) * 7 + (row - 1) * 6, py = 8 + row * 19 + (r() - 0.5) * 5; r(); p = [px, py]; } return [MRTR.x + p[0] * MRTR.k, MRTR.y + p[1] * MRTR.k]; }
let MRQ1 = null;
function mrQ1() {
    if (MRQ1) return MRQ1;
    const spot = mrTraySpot(), at = mrC1(spot[0], spot[1] - 4), P = (sx, sy) => mrC1(sx, sy);
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [444, 0, 0, 0.0, 0.05, 0, 0], [450, 4, -2, 0.004, 0.08, 0, 0], [455, 0, -8, -0.004, 0.02, 14, 0], [465, 34, 46, 0.050, 0.34, -6, 8], [469, 36, 50, 0.054, 0.36, -8, 8], [478, 6, -4, 0.010, 0.16, 26, -2], [486, 8, 4, 0.016, 0.16, 14, 0], [500, 28, 18, 0.036, 0.26, 16, 4],
        [514, 24, 14, 0.030, 0.22, 10, 2], [524, 28, 20, 0.036, 0.26, 8, 0], [531, -10, -6, -0.022, 0.02, 20, -4], [538, -6, -2, -0.016, 0.05, 14, 0], [556, 2, 4, -0.004, 0.10, 10, 0], [562, 2, 4, 0, 0.1, 10, 0]]);
    const head = mrTab(['x', 'y', 's'], [[444, -4, 0, 1], [450, -2, 0, 1], [456, 0, -4, 1], [466, 26, 40, 1.02], [470, 28, 42, 1.02], [479, 6, -4, 1.0], [486, 8, 0, 1.0], [502, 30, 14, 1.07], [516, 24, 12, 1.055], [524, 32, 18, 1.075], [531, -4, -8, 1.02], [540, 0, -2, 1.025], [556, 8, 6, 1.035], [562, 8, 6, 1.035]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[444, 0.0, 0.02, 0.03], [450, 0.02, 0.02, 0.05], [455, 0.14, 0.05, 0.06], [462, 0.33, 0.26, 0.085], [469, 0.35, 0.30, 0.09], [478, 0.28, -0.04, 0.02], [486, 0.31, 0.02, 0.03], [502, 0.38, 0.07, 0.085], [516, 0.30, 0.0, -0.01], [524, 0.36, 0.09, 0.05], [531, 0.17, -0.02, -0.135], [538, 0.19, 0.01, -0.115], [548, 0.27, 0.05, -0.09], [556, 0.24, 0.07, -0.10], [562, 0.24, 0.07, -0.1]]);
    const eyes = mrTab(['lx', 'ly'], [[448, 0.0, 0.0], [451, 0.05, 0.1], [455, 0.52, 0.72], [465, 0.45, 0.78], [468, 0.42, 0.70], [472, 0.60, 0.20], [476, 0.66, -0.02], [486, 0.62, 0.02], [490, 0.52, -0.06], [495, 0.66, 0.08], [501, 0.54, 0.02], [507, 0.68, -0.05], [513, 0.56, 0.10], [520, 0.66, 0.02], [528, 0.62, 0.02], [533, 0.52, 0.0], [543, 0.56, 0.04], [547, 0.08, 0.05], [552, 0.10, 0.05], [556, 0.55, 0.2], [562, 0.55, 0.2]]);
    const face = mrFaces([
        [444, PCB_.pleased], [450, PCB_.pleased], [457, { smile: 0.34, cheek: 0.25, lidU: 0.86, lidL: 0.16, browIn: 0.05, browOut: 0.2 }], [465, { smile: 0.12, lidU: 0.88, lidL: 0.14, browPinch: 0.15, press: 0.25 }],
        [477, { smile: 0.05, lidU: 1.10, open: 0.06, browIn: 0.3, browOut: 0.45, pupil: 0.95 }], [488, { smile: -0.02, lidU: 0.92, lidL: 0.25, browPinch: 0.35, press: 0.3, pupil: 0.85 }],
        [504, { smile: -0.08, lidU: 0.82, lidL: 0.42, browIn: -0.15, browPinch: 0.75, press: 0.45, nose: 0.5, pupil: 0.8 }], [515, { smile: -0.02, lidU: 0.96, lidL: 0.2, browPinch: 0.3, press: 0.2, skew: -0.2, pupil: 0.85 }],
        [525, { smile: -0.14, lidU: 0.78, lidL: 0.40, browIn: -0.35, browPinch: 0.7, press: 0.6, pupil: 0.8 }],
        [531.5, { ...PCB_.suspect, browOutL: 1.35, browInL: 1.15, browOutR: -0.6, browInR: -0.45, lidUL: 0.20, lidLR: 0.55, skew: 0.62, mR: -0.42, mL: 0.12, tw: 0.95, jawX: 7 }],
        [539, { ...PCB_.suspect, browOutL: 1.08, browInL: 0.92, lidUL: 0.12, lidLR: 0.48, skew: 0.46, mR: -0.30, tw: 0.35, jawX: 4 }],
        [549, { ...PCB_.suspect, browOutL: 1.1, browInL: 0.9, lidLR: 0.5, skew: 0.35, mR: -0.2, mL: -0.1, tw: -0.35, jawX: -3 }], [556, { ...PCB_.suspect, browOutL: 0.95, browInL: 0.8, skew: 0.4, tw: 0.1 }], [562, PCB_.suspect]]);
    // his left hand (screen right) does the work
    const poleL = [[444, [1.0, 0.55, -0.2]], [468, [1.0, 0.55, -0.2]], [473, [0.9, 0.6, -0.3]], [480, [0.6, 1.0, 0.7]], [562, [0.6, 1.0, 0.7]]];
    const a = P(790, 1000), b = P(778, 690), L = mrHandTrack([
        [444, ...P(830, 1180), 190, 0.2, 2.6, 0.4, 'w'], [450, ...P(905, 1120), 190, -2.2, 0.6, 0.3, 'pinch'], [455, ...P(872, 1020), 180, 2.9, -0.9, 0.2, 'pinch'], [461, at[0] + 14, at[1] - 46, 150, 2.42, -1.25, 0.25, 'pinch'], [465, at[0], at[1], 140, 2.34, -1.3, 0.25, 'pinch'], [468.5, at[0] - 1, at[1] + 4, 140, 2.34, -1.32, 0.25, 'pinch'],
        [472, ...P(866, 960), 170, -2.95, -1.4, 0.15, 'pinch'], [477, ...P(806, 590), 190, -2.30, -1.25, 0.05, 'pinch'], [482, ...P(822, 626), 190, -2.34, -1.3, 0.05, 'pinch'], [490, ...P(816, 636), 200, -2.34, -1.2, 0.05, 'pinch'], [500, ...P(826, 646), 215, -2.42, -0.92, 0.1, 'pinch'],
        [510, ...P(814, 626), 205, -2.42, -1.55, -0.04, 'pinch'], [516, ...P(816, 632), 205, -2.50, -1.85, -0.08, 'pinch'], [526, ...P(806, 636), 210, -2.26, -1.15, 0.08, 'pinch'], [531, ...P(848, 610), 190, -2.36, -1.25, 0.05, 'pinch'], [538, ...P(836, 624), 190, -2.34, -1.2, 0.05, 'pinch'], [548, ...P(830, 646), 190, -2.18, -0.75, 0.1, 'pinch'], [556, ...P(832, 660), 190, -2.24, -0.95, 0.08, 'pinch'], [562, ...P(832, 660), 190, -2.24, -0.95, 0.08, 'pinch']],
        [[444, 'soft'], [452, 'soft'], [458, 'reach'], [462, 'reach'], [465.5, 'hold'], [562, 'hold']], -1, body, 1, poleL);
    // his right hand (screen left) rests on the counter's edge and speaks a little
    const R = mrHandTrack([
        [444, ...P(150, 1300), 120, -0.3, 0.3, 0.3, 'w'], [456, ...P(152, 1286), 100, -0.2, 0.15, 0.35, 'w'], [467, ...P(196, 1282), 100, -0.12, 0.12, 0.35, 'w'], [478, ...P(158, 1292), 100, -0.26, 0.12, 0.35, 'w'], [500, ...P(180, 1286), 100, -0.16, 0.1, 0.35, 'w'], [526, ...P(178, 1290), 100, -0.18, 0.1, 0.35, 'w'], [532, ...P(150, 1262), 110, -0.42, 0.45, 0.3, 'w'], [545, ...P(160, 1280), 105, -0.3, 0.25, 0.32, 'w'], [556, ...P(162, 1284), 100, -0.26, 0.2, 0.32, 'w'], [562, ...P(162, 1284), 100, -0.26, 0.2, 0.32, 'w']],
        [[444, 'soft'], [458, 'rest'], [478, 'soft'], [492, 'rest'], [528, 'rest'], [534, 'soft'], [548, 'rest']], 1, body, -1, [-1.0, 0.45, -0.3]);
    return MRQ1 = { body, head, look, eyes, face, blinks: [469, 545], R, L, poleL, poleR: [-1.0, 0.45, -0.3] };
}
function mrShotC1(ctx, t) {
    const f = t * 60, Q = mrQ1(), St = mrState(Q, t, f), push = smooth(span(f, 450, 556)), z = 1 + 0.028 * push;
    ctx.save(); ctx.translate(560, 700); ctx.scale(z, z); ctx.translate(-560, -700);
    mrBackground(ctx, t, -30 - 12 * push, -20, 1.2 + 0.02 * push, 0.10);
    ctx.save(); ctx.translate(505, 1600); ctx.scale(1.36, 1.36); pcStallBack(ctx, t, { lx: 300, ly: 0, ls: 0.86 }); ctx.restore();
    ctx.save(); mrCam(ctx, MRC1); mrMan(ctx, t, St); ctx.restore();
    // the counter is nearer the lens than he is
    ctx.save(); ctx.translate(505, 1428); ctx.scale(1.45, 1.45); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false }); ctx.restore();
    ctx.save(); ctx.translate(150, 1330); pcJar(ctx, -92, 24, 210, 340, { seed: 3, kind: 0, fill: 0.8 }); ctx.restore();
    const taken = f >= 465.5;
    mrTray(ctx, MRTR.x, MRTR.y, MRTR.k, [MRTR.i]);
    const spot = mrTraySpot(); if (!taken) { ctx.fillStyle = 'rgba(10,4,4,0.5)'; ellipse(ctx, spot[0] + 5, spot[1] + 14, 32, 20); ctx.fill(); pcCandy(ctx, spot[0], spot[1] - 2, 34, { rot: 1.1, tx: 0.15, ty: -0.45, bad: 0.75, lit: 0.6 }); }
    ctx.save(); mrCam(ctx, MRC1);
    const [Ra, La] = St.arms; { const w = Ra.G.palm(110, 0, 0); mrShadow(ctx, w[0], w[1] + 34, 120, 24, 0.55); } mrFore(ctx, Ra, t);
    { const sh = clamp((f - 456) / 8) * (1 - clamp((f - 468) / 7)); const p = La.G.tip(0); mrShadow(ctx, p[0], mrC1(0, spot[1] + 20)[1], 54, 16, 0.55 * sh); }
    // the sweet sits between finger and thumb; the wrist turns it to the light
    const a = La.G.tip(0), b = La.G.tip(4), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, near = smooth(span(f, 468, 500)), r = lerp(33, 41, near);
    const turn = mrV([[468, 0], [478, 0.15], [490, -0.35], [500, -0.8], [510, 0.55], [517, 0.75], [527, -0.1], [534, 0.1], [548, -0.6], [556, -0.35]], f);
    const things = taken ? [{ z: (a[2] + b[2]) / 2 - 4, draw: c => pcCandy(c, cx, cy, r, { rot: 1.1 + turn * 1.5, tx: turn * 0.62 + 0.05, ty: -0.2 + 0.28 * Math.sin(turn * 2.4), bad: 0.75, lit: 0.6 }) }] : [];
    mrFore(ctx, La, t, things);
    ctx.restore(); ctx.restore();
    mrAir(ctx, t, 990, 380, 1);
    // a shoulder of a passer-by, far out of focus, at the near left edge
    mrPerson(ctx, 1, -170 + 40 * push, 1850, 1.05, 0.04);
}

// ================================================================ C2 · he shrugs it off (556 - 598), chalks it cheaper (598 - 629), bangs the board down on 635 and calls them in
const MRC2 = { x: 528, y: 1352, k: 1.03 };
let MRQA = null;
function mrQA() {
    if (MRQA) return MRQA;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [550, 0, 6, 0.01, 0.12, 6, 0], [556, 2, 8, 0.012, 0.14, 4, 0], [564, 30, 30, 0.042, 0.34, -12, -8], [570, 14, 30, 0.020, 0.20, -18, -12], [581, -18, -6, -0.046, -0.10, 74, 40], [585, -22, -9, -0.052, -0.12, 66, 34], [592, 12, 18, 0.026, 0.28, -6, 2], [595, 22, 22, 0.040, 0.34, -2, -2], [604, 34, 16, 0.040, 0.45, 8, 0]]);
    const head = mrTab(['x', 'y', 's'], [[550, 0, 2, 1], [556, 2, 4, 1], [564, 30, 30, 1.02], [571, 22, 34, 1.02], [581, -30, 12, 1.0], [586, -32, 8, 1.0], [593, 18, 22, 1.01], [604, 34, 16, 1.01]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[550, 0.16, 0.04, -0.06], [556, 0.14, 0.05, -0.06], [564, 0.30, 0.32, 0.03], [570, 0.28, 0.33, 0.02], [580, -0.10, -0.04, -0.20], [586, -0.13, -0.02, -0.21], [593, 0.24, 0.22, 0.0], [598, 0.32, 0.16, 0.06], [604, 0.34, 0.18, 0.06]]);
    const eyes = mrTab(['lx', 'ly'], [[554, 0.4, 0.2], [556, 0.3, 0.35], [560, 0.40, 0.90], [571, 0.42, 0.88], [577, -0.15, -0.25], [586, -0.20, -0.22], [589, 0.35, 0.70], [594, 0.66, 0.60], [604, 0.6, 0.5]]);
    const face = mrFaces([
        [550, PCB_.suspect], [556, PCB_.suspect], [565, { smile: -0.12, press: 0.6, lidU: 0.86, lidL: 0.2, browIn: 0.1, browPinch: 0.4, skew: 0.3 }], [572, { smile: -0.14, press: 0.75, lidU: 0.80, lidL: 0.25, browPinch: 0.35, skew: -0.2 }],
        [581, { ...PCB_.shrug, browIn: 0.95, browOut: 1.1, lidU: 0.66, lidL: 0.1, smile: -0.20, sad: 0.6, press: 0.8, skew: -0.6, tw: -0.7 }], [586, { ...PCB_.shrug, browIn: 0.8, browOut: 0.95, lidU: 0.70, sad: 0.5, skew: -0.5, tw: -0.4 }],
        [593, { smile: 0.30, press: 0.3, lidU: 0.84, lidL: 0.2, browOut: 0.2, skew: 0.2, tw: 0.3 }], [604, { ...PCB_.sly }]]);
    const poleR = [[550, [-0.55, 0.4, -0.75]], [568, [-0.55, 0.4, -0.75]], [578, [-0.25, 1.0, -0.2]], [590, [-0.25, 1.0, -0.2]], [600, [-0.55, 0.7, -0.5]]];
    const poleL = [[550, [0.6, 0.6, -0.5]], [576, [0.55, 1.0, 0.0]], [590, [0.6, 0.8, -0.3]], [604, [0.6, 0.6, -0.5]]];
    // left hand (screen right): the sweet comes down, lifts in the shrug, then goes back to its fellows
    const L = mrHandTrack([
        [550, 262, -336, 150, -2.35, -0.95, 0.1, 'pinch'], [556, 258, -326, 150, -2.38, -0.95, 0.1, 'pinch'], [565, 210, -252, 170, -2.75, -1.1, 0.2, 'pinch'], [571, 206, -244, 170, -2.78, -1.15, 0.2, 'pinch'], [581, 452, -420, 70, -1.05, -1.9, 0.1, 'pinch'], [585, 466, -428, 70, -1.0, -1.95, 0.1, 'pinch'],
        [590, 228, -250, 180, 2.6, -1.3, 0.3, 'pinch'], [593.5, 168, -104, 190, 2.25, -1.3, 0.35, 'pinch'], [597, 190, -150, 190, 2.2, -1.2, 0.3, 'pinch'], [604, 330, -190, 150, 0.6, -0.6, 0.3, 'pinch']],
        [[550, 'hold'], [593, 'hold'], [596, 'reach'], [604, 'soft']], -1, body, 1, poleL);
    // right hand (screen left): turns up in the shrug
    const R = mrHandTrack([
        [550, -274, -110, 100, -0.26, 0.2, 0.3, 'w'], [556, -274, -112, 100, -0.26, 0.2, 0.3, 'w'], [568, -270, -118, 110, -0.4, 0.3, 0.3, 'w'], [581, -334, -306, 560, -2.5, 2.95, 0.35, 'w'], [586, -346, -312, 560, -2.55, 3.0, 0.35, 'w'], [594, -272, -188, 40, -2.0, 1.6, 0.25, 'w'], [604, -260, -160, 110, -0.6, 0.4, 0.3, 'w']],
        [[550, 'rest'], [569, 'rest'], [578, 'soft'], [588, 'soft'], [598, 'soft']], 1, body, -1, poleR);
    return MRQA = { body, head, look, eyes, face, blinks: [561, 587], R, L, poleL, poleR };
}
let MRQB = null;
const mrBoardXY = f => { const kn = f - 635; let y = mrV([[622, -150], [628, -150], [632, -214], [635, -90], [646, -90]], f), tilt = mrV([[628, -0.04], [632, -0.08], [635, 0.015], [646, 0.015]], f), x = mrV([[628, 8], [632, 4], [635, 0], [646, 0]], f); if (kn > 0) { y -= 16 * Math.abs(Math.sin(kn * 0.62)) * Math.exp(-kn / 4.5); tilt += 0.07 * Math.sin(kn * 0.9) * Math.exp(-kn / 5); } return { x, y, tilt }; };
function mrQB() {
    if (MRQB) return MRQB;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [
        [622, 30, 8, 0.034, 0.34, 10, 4], [628, 30, 6, 0.034, 0.34, 10, 4], [631.5, 22, -16, 0.020, 0.24, 30, 22], [635, 42, 40, 0.056, 0.40, -10, -6], [638, 34, 34, 0.046, 0.32, -6, -4], [646, -12, -26, -0.030, -0.14, 34, 22], [650, -16, -30, -0.036, -0.18, 38, 26], [656, -6, -20, -0.014, -0.06, 20, 12], [662, 2, -22, 0.004, 0.0, 26, 14], [668, 4, -22, 0.006, 0, 26, 14]]);
    const head = mrTab(['x', 'y', 's'], [[622, 26, 6, 1], [628, 26, 4, 1], [632, 12, -20, 1.0], [636, 34, 36, 1.02], [639, 28, 26, 1.02], [647, -10, -24, 1.05], [652, -12, -20, 1.05], [657, -2, -10, 1.04], [662, 2, -16, 1.055], [668, 2, -16, 1.055]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[622, 0.22, 0.14, 0.05], [628, 0.18, 0.10, 0.02], [632, 0.02, -0.08, -0.05], [636, 0.20, 0.16, 0.06], [640, 0.10, 0.08, 0.04], [647, -0.16, -0.14, -0.09], [652, -0.18, -0.12, -0.10], [657, 0.08, -0.04, 0.0], [662, 0.16, -0.07, 0.08], [668, 0.16, -0.07, 0.08]]);
    const eyes = mrTab(['lx', 'ly'], [[622, 0.45, 0.4], [627, -0.1, 0.0], [634, 0.0, 0.05], [642, -0.5, 0.02], [650, -0.46, 0.02], [654, 0.35, 0.0], [662, 0.1, 0.02], [668, 0.1, 0.02]]);
    const face = mrFaces([
        [622, PCB_.sly], [628, PCB_.pleased], [632, { smile: 0.55, cheek: 0.5, open: 0.34, lidU: 1.08, browIn: 0.5, browOut: 0.6, tw: 0.2 }], [636, { smile: 0.8, cheek: 0.75, press: 0.2, lidU: 0.8, lidL: 0.4, browOut: 0.3, tw: 0.7 }],
        [644, { ...PCB_.welcome, lidL: 0.22, lidU: 1.08, cheek: 0.7, open: 0.8, browOut: 1.0, browIn: 0.75, tw: 0.9 }], [650, { ...PCB_.welcome, lidL: 0.25, lidU: 1.05, cheek: 0.75, open: 0.45, tw: 0.3 }], [655, { ...PCB_.welcome, lidL: 0.22, lidU: 1.08, cheek: 0.7, open: 0.72, tw: 0.7 }], [662, { ...PCB_.broad, lidL: 0.3, lidU: 1.0, cheek: 0.7, open: 0.45, tw: 0.4 }], [668, { ...PCB_.broad, lidL: 0.3, lidU: 1.0 }]]);
    // both hands on the top corners of the board (placed exactly each frame, see mrShotC2c), then wide open
    const hold = (f, sg) => { const q = mrBoardXY(f); return [q.x + sg * 296, q.y - 112]; };
    const poleL = [[622, [0.6, 0.35, -0.8]], [637, [0.6, 0.35, -0.8]], [647, [0.3, 1.0, -0.3]]], poleR = poleL.map(([f, p]) => [f, [-p[0], p[1], p[2]]]);
    const L = mrHandTrack([
        [622, ...hold(622, 1), 0, 3.14, 0.1, 0.1, 'w'], [632, ...hold(632, 1), 0, 3.14, 0.1, 0.1, 'w'], [635, ...hold(635, 1), 0, 3.14, 0.1, 0.1, 'w'], [637, ...hold(637, 1), 0, 3.14, 0.1, 0.1, 'w'],
        [642, 364, -292, 140, -1.1, 1.9, 0.2, 'w'], [648, 372, -340, 100, -0.42, 2.8, 0.35, 'w'], [652, 392, -330, 100, -0.30, 2.9, 0.35, 'w'], [658, 366, -318, 95, -0.45, 2.75, 0.35, 'w'], [662, 374, -330, 95, -0.42, 2.75, 0.35, 'w'], [668, 374, -330, 95, -0.42, 2.75, 0.35, 'w']],
        [[622, 'grip'], [636, 'grip'], [642, 'open'], [668, 'open']], -1, body, 1, poleL);
    const R = mrHandTrack([
        [622, ...hold(622, -1), 0, 0.0, 0.1, 0.1, 'w'], [632, ...hold(632, -1), 0, 0.0, 0.1, 0.1, 'w'], [635, ...hold(635, -1), 0, 0.0, 0.1, 0.1, 'w'], [637, ...hold(637, -1), 0, 0.0, 0.1, 0.1, 'w'],
        [642, -270, -350, 110, -2.0, 1.6, 0.2, 'w'], [649, -292, -462, 100, -2.2, 2.8, 0.3, 'w'], [653, -306, -474, 100, -2.32, 2.95, 0.3, 'w'], [659, -288, -446, 100, -2.15, 2.75, 0.3, 'w'], [662, -294, -456, 100, -2.2, 2.8, 0.3, 'w'], [668, -294, -456, 100, -2.2, 2.8, 0.3, 'w']],
        [[622, 'grip'], [636, 'grip'], [643, 'open'], [668, 'open']], 1, body, -1, poleR);
    return MRQB = { body, head, look, eyes, face, blinks: [625], R, L, poleL, poleR };
}
function mrShotC2a(ctx, t) {
    const f = t * 60, Q = mrQA(), St = mrState(Q, t, f);
    const C = { x: MRC2.x, y: MRC2.y, k: MRC2.k + 0.012 * smooth(span(f, 556, 598)) };
    mrBackground(ctx, t, 34, 0, 1.12);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false, tray: false });
    const land = f - 594.5, hop = land > 0 ? Math.abs(Math.sin(land * 0.75)) * Math.exp(-land / 2.4) : 0;
    mrTray(ctx, 150, -88, 1.0, [], 0);
    mrBoard(ctx, 338, -36, 1.08, { tilt: 0.035 });
    const [Ra, La] = St.arms; mrFore(ctx, Ra, t);
    const a = La.G.tip(0), b = La.G.tip(4), held = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
    let things = [];
    if (f < 594.5) things = [{ z: (a[2] + b[2]) / 2 - 4, draw: c => pcCandy(c, held.x, held.y, 33, { rot: 0.4 + (f - 556) * 0.012, tx: -0.45, ty: -0.2, bad: 0.75, lit: 0.6 }) }];
    else { const y = -96 - 20 * hop; mrShadow(ctx, 172, -84, 30, 11, 0.6); pcCandy(ctx, 168 + Math.min(9, land * 2), y, lerp(31, 24, clamp(land / 4)), { rot: 0.9 + Math.min(land, 6) * 0.16, tx: -0.2, ty: -0.45, bad: 0.75, lit: 0.6 }); }
    mrFore(ctx, La, t, things);
    ctx.restore();
    mrAir(ctx, t, 940, 380, 1);
    mrPerson(ctx, 2, 1200 - 70 * smooth(span(f, 556, 598)), 1760, 1.0, -0.05);
}
// the insert: the board fills the hand's world; he bends over it, rubs out, chalks, admires
function mrShotC2b(ctx, t) {
    const f = t * 60, u = span(f, 598, 629), bx = 534, by = 1250, bs = 3.0, ox = bx, oy = by - 64 * bs;            // oy: the price line in the picture
    const wipe = smooth(span(f, 599, 607.5)), write = span(f, 610.5, 624);
    mrBackground(ctx, t, -44 + 10 * u, -40, 1.3, 0.22);
    ctx.save(); ctx.translate(540, 1780); ctx.scale(1.5, 1.5); pcStallBack(ctx, t, { lx: 310, ly: 40, ls: 0.9 }); ctx.restore();
    // his face over the board
    const Hd = { x: mrV([[596, 470], [604, 500], [612, 556], [620, 590], [624, 588], [629, 548]], f), y: mrV([[596, 392], [603, 420], [610, 408], [618, 428], [624, 424], [629, 386]], f) };
    const eyeT = write > 0 ? mrPen(MRCH.neu, write) : { x: mrV([[598, -30], [607, 30], [610, -28]], f), y: 0 };
    const F0 = mrFaces([[598, { smile: 0.30, press: 0.45, lidU: 1.08, lidL: 0.2, skew: 0.35, browOut: 0.3 }], [606, { smile: 0.22, press: 0.6, lidU: 1.04, lidL: 0.25, browPinch: 0.25, skew: 0.45 }], [613, { smile: 0.10, open: 0.20, press: 0.0, lidU: 1.12, browIn: 0.45, browOut: 0.35, mL: -0.25, mR: -0.25 }], [620, { smile: 0.16, open: 0.14, lidU: 1.1, browIn: 0.35, browOut: 0.3, mL: -0.2, mR: -0.2 }], [625, { ...PCB_.sly, smile: 0.6 }], [629, { ...PCB_.sly, smile: 0.8, cheek: 0.65, browOutR: 0.9, browInR: 0.5, tw: 0.6 }]]);
    const face = mrAll(F0, f);
    Object.assign(face, { yaw: mrV([[598, -0.06], [608, 0.08], [613, -0.04], [622, 0.12], [629, 0.02]], f), pitch: mrV([[598, 0.14], [604, 0.22], [612, 0.19], [622, 0.21], [629, 0.06]], f), roll: mrV([[598, 0.06], [606, 0.12], [614, -0.06], [622, -0.10], [629, -0.04]], f), lookX: clamp(eyeT.x / 90, -0.4, 0.4), lookY: mrV([[598, 0.45], [622, 0.50], [627, 0.20], [629, 0.02]], f), blink: mrBlinkAt(f, [599]) });
    // shoulders and chest behind the board
    const B = { x: (Hd.x - 540) / 1.62 * 1.0, y: mrV([[598, 0], [605, 14], [615, 6], [624, 12], [629, -4]], f), tilt: (Hd.x - 540) * 0.00022, tw: 0.12, shL: 8, shR: 16 + 8 * Math.sin(f * 0.5) * (f < 608 ? 1 : 0), br: Math.sin(t * 2.15), sway: 4 * Math.sin(t * 6), apr: 0 };
    const M = { x: 540, y: oy + 0, k: 1.75 }; M.y = Hd.y + 760 * M.k;                                              // the man, placed by his eyes
    ctx.save(); mrCam(ctx, M);
    const head = { x: (Hd.x - M.x) / M.k, y: -760, s: 1.0 };
    B.x = head.x * 0.8;
    mrMan(ctx, t, { B, head, face, arms: [] });
    ctx.restore();
    // the upper arms belong behind the board: elbows come to rest on the counter
    const Fm = mrFrameOf(B), toMan = (x, y) => [(x - M.x) / M.k, (y - M.y) / M.k], elbR = toMan(1010 + 6 * Math.sin(f * 0.13), 1215);
    const elbL = wx => toMan(62 + ((wx ?? -200) * M.k + M.x - 300) * 0.16, 1222);
    ctx.save(); mrCam(ctx, M); for (const [sd, E] of [[-1, elbL()], [1, elbR]]) { const S = mrShoulder(B, Fm, sd); mrUpper(ctx, { S, E, ez: 0, side: sd }); } ctx.restore();
    // the counter edge the board stands on
    ctx.save(); ctx.translate(540, 1384); ctx.scale(1.9, 1.9); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false }); ctx.restore();
    mrTray(ctx, 80, 1236, 1.55);
    mrShadow(ctx, bx + 20, by + 4, 360, 36, 0.65);
    mrBoard(ctx, bx, by, bs, { wipe, write });
    // hands: he leans on the counter, his elbows on it, both arms from his own shoulders
    ctx.save(); mrCam(ctx, M);
    // screen-right hand holds the board steady by its side (thumb behind, fingers over the edge)
    { const g = toMan(bx + 92 * bs, by - mrV([[598, 104], [606, 108], [629, 104]], f) * bs), o = { s: MRKS, a: 3.22 + 0.025 * Math.sin(f * 0.2), roll: 0.2, pitch: 0.05, h: -1, K: 'm', p: KH.live(MRP.grip, t, 0.02) }, off = mrOff(o, 'index');
        const A = mrArmE(mrShoulder(B, Fm, 1), elbR, Object.assign({ x: g[0] - off[0], y: g[1] - off[1], z: 80 }, o), 1);
        KH.ks(ctx); KH.draw(ctx, [{ G: A.G, S: SKD.billy, ink: 2.6 }], { lt: MRLDIR }); mrForeEnd(ctx, A); }
    // screen-left hand rubs out with the pads of the fingers, then writes with the chalk
    { const wq = mrWipeAt(wipe), rub = [ox + wq[0] * bs, oy + wq[1] * bs], pen = mrPen(MRCH.neu, write), tip = [ox + pen.x * bs, oy + pen.y * bs - 16 * pen.up];
        const k1 = smoother(span(f, 607.5, 610.5)), k2 = smoother(span(f, 624.5, 629)), enter = 1 - smoother(span(f, 596, 600));
        const roll = lerp(lerp(0.12, 0.55, k1), 0.4, k2), a = lerp(lerp(-0.62 + 0.14 * Math.sin(wipe * 14), -0.88 + 0.07 * Math.sin(write * 11), k1), -0.9, k2), p = KH.mix(MRP.wipe, MRP.chalk, k1), o = { s: MRKS * 0.98, a, roll, pitch: lerp(0.05, 0.3, k1), h: 1, K: 'm', p: KH.live(p, t, 0.012) };
        const G0 = KH.hand(Object.assign({}, o, { x: 0, y: 0 })), t0 = G0.tip(0), t4 = G0.tip(4), grip = [(t0[0] + t4[0]) / 2, (t0[1] + t4[1]) / 2], pads = [(G0.tip(0)[0] + G0.tip(1)[0]) / 2, (G0.tip(0)[1] + G0.tip(1)[1]) / 2];
        const cdir = [Math.cos(-1.05), Math.sin(-1.05)], clen = 40;
        const wW = [toMan(...rub)[0] - pads[0], toMan(...rub)[1] - pads[1]], tp = toMan(...tip), wC = [tp[0] - cdir[0] * clen - grip[0], tp[1] - cdir[1] * clen - grip[1]];
        const lift = toMan(tip[0] - 60, tip[1] + 90), wL = [lift[0] - grip[0], lift[1] - grip[1]];
        let wx = lerp(wW[0], wC[0], k1), wy = lerp(wW[1], wC[1], k1); wx = lerp(wx, wL[0], k2) - enter * 90; wy = lerp(wy, wL[1], k2) + enter * 50 - 20 * Math.sin(Math.PI * k1);
        const A = mrArmE(mrShoulder(B, Fm, -1), elbL(wx), Object.assign({ x: wx, y: wy, z: 110 }, o), -1);
        const a0 = A.G.tip(0), a4 = A.G.tip(4), gx = (a0[0] + a4[0]) / 2, gy = (a0[1] + a4[1]) / 2;
        const chalk = k1 > 0.25 ? [{ z: (a0[2] + a4[2]) / 2 + 2, draw: c => { c.save(); c.translate(gx, gy); c.rotate(-1.05); c.beginPath(); c.roundRect(-30, -7, 30 + clen, 14, 5); c.fillStyle = lg(c, 0, -7, 0, 7, [[0, '#fff4c8'], [0.55, '#f2d27c'], [1, '#a8823c']]); c.fill(); ink(c, 2.2); c.restore(); } }] : [];
        mrFore(ctx, A, t, chalk);
    }
    ctx.restore();
    // chalk dust: a cloud where he rubs, crumbs falling from the point
    if (wipe > 0 && wipe < 1) { const q = mrWipeAt(wipe); for (let i = 0; i < 3; i++) mrDust(ctx, ox + q[0] * bs, oy + q[1] * bs + 20, clamp(wipe * 1.3 - i * 0.18), 90, 30 + i); }
    mrDust(ctx, ox, oy + 40, span(f, 607.5, 622), 150, 41);
    if (write > 0) for (let i = 0; i < 16; i++) { const born = 610.5 + i * 0.84, age = f - born; if (age < 0 || age > 14) continue; const q = mrPen(MRCH.neu, span(born, 610.5, 624)); ctx.fillStyle = `rgba(248,214,124,${0.9 * (1 - age / 14)})`; ellipse(ctx, ox + q.x * bs + (hash(i) - 0.5) * age * 4, oy + q.y * bs + 10 + 0.9 * age * age, 3.4 + 2 * hash(i + 2), 3.4); ctx.fill(); }
    mrAir(ctx, t, 1000, 300, 0.9);
}
function mrShotC2c(ctx, t) {
    const f = t * 60, Q = mrQB(), St = mrState(Q, t, f);
    const jolt = f > 635 ? Math.sin((f - 635) * 1.3) * Math.exp(-(f - 635) / 3) : 0;
    const C = { x: 488, y: 1350, k: 0.985 + 0.022 * smooth(span(f, 640, 662)) };
    mrBackground(ctx, t, 6, 0, 1.08);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {});
    const hop = f > 635 ? Math.abs(Math.sin((f - 635) * 0.62)) * Math.exp(-(f - 635) / 5) : 0;
    const q = mrBoardXY(f);
    const board = c => mrBoard(c, q.x, q.y, 1.34, { wipe: 1, write: 1, tilt: q.tilt });
    // while he holds it, the fingers sit exactly over the top corners; then the hands let go and fly open
    const hw = 1 - smoother(span(f, 636.5, 642));
    let [Ra, La] = St.arms;
    if (hw > 0) { const grab = (A0, side, pole) => { const H = A0.H, a = side < 0 ? 0.04 : 3.1, o = { s: MRKS, a, roll: 0.1, pitch: 0.1, h: -side, K: 'm', p: H.p }, off = mrOff(o, 'index'), c = Math.cos(q.tilt), sn = Math.sin(q.tilt), cx = side * 94, cy = -108, tx = q.x + cx * c - cy * sn - off[0], ty = q.y + cx * sn + cy * c - off[1];
            const W = { x: lerp(H.x, tx, hw), y: lerp(H.y, ty, hw), z: H.z, a: H.a + mrWrap(a - H.a) * hw, roll: lerp(H.roll, 0.1, hw), pitch: lerp(H.pitch, 0.1, hw), h: H.h, p: H.p }; const A = mrArmGeo(mrShoulder(St.B, St.F, side), W, side, mrPole(pole, f)); A.H = H; return A; };
        Ra = grab(Ra, -1, Q.poleR); La = grab(La, 1, Q.poleL); St.arms = [Ra, La]; }
    mrMan(ctx, t, St);
    pcStallCounter(ctx, t, { board: false, tray: false, scale: false });
    mrTray(ctx, 292, -88 - 3 * jolt, 1.0, [], hop);
    mrShadow(ctx, q.x + 8, -84, 150 * (1.2 - clamp((-90 - q.y) / 260)), 18, 0.7 * (1 - clamp((-90 - q.y) / 240)));
    if (f < 639) mrHoldBoth(ctx, Ra, La, t, board); else { board(ctx); mrFore(ctx, Ra, t); mrFore(ctx, La, t); }
    mrDust(ctx, q.x - 128, -88, span(f, 635, 652), 130, 7); mrDust(ctx, q.x + 128, -88, span(f, 635.5, 654), 130, 9);
    ctx.restore();
    mrAir(ctx, t, 940, 380, 1.05);
    // customers come up to the counter, their backs to us
    const c1 = easeOut(span(f, 638, 668), 2), c2 = easeOut(span(f, 644, 674), 2), bob = (p, k) => 14 * Math.abs(Math.sin(f * 0.21 + p)) * (1 - k);
    mrPerson(ctx, 1, lerp(-360, 110, c1), 1612 - bob(0, c1), 1.06, 0.05);
    mrPerson(ctx, 2, lerp(1440, 968, c2), 1658 - bob(1.6, c2), 1.02, -0.05);
    mrPerson(ctx, 3, lerp(1500, 660, easeOut(span(f, 648, 678), 2)), 1936 - bob(2.4, 0.3), 0.9, -0.03);
}

function merchantInit() {
    sh(bt(4), bt(8), (ctx, t) => mrShotM2(ctx, t), { grade: 'warm', vig: 0.6 });
    sh(bt(8), bt(12), (ctx, t) => mrShotC1(ctx, t), { grade: 'warm', vig: 0.66 });
    sh(bt(12), 598 / 60, (ctx, t) => mrShotC2a(ctx, t), { grade: 'warm', vig: 0.6 });
    sh(598 / 60, 629 / 60, (ctx, t) => mrShotC2b(ctx, t), { grade: 'warm', vig: 0.66 });
    sh(629 / 60, bt(16), (ctx, t) => mrShotC2c(ctx, t), { grade: 'warm', vig: 0.58 });
}
