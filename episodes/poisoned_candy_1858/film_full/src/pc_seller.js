// ============================================================================
// THE POISONED CANDY · V2 · the sweet seller's body, built again, and his three shots.
//   Bones: a rib cage with depth (seF: turning it moves the buttons across it), two shoulders that ride on it on their own and follow the arm (seSh),
//   an arm of constant length bent in space (seIK, elbow falls down and out). Cloth: the sleeve is ONE soft tube from the armhole to the turned-back roll,
//   the waistcoat's edge lies over its head. Hands: KH, placed by what they touch.
//   St = seState(Q, t, f)      Q = { body, head, look, eyes, face, blinks, R(f,t), L(f,t) } -> hands { x, y, z, a, roll, pitch, h, p } in man units
//   seMan(ctx, t, St)          everything but the forearms;   seFore(ctx, A, t, things)  forearm, hand, what it holds, the roll (after the counter)
//   suMan / suFore             the same bones in the wholesale confectioner's coat (the supplier; the story does not name him)
// Shots: M2 bt4–8 · C1 bt8–12 · C2a bt12–14 · C2b bt14–16.  History: he did not know. He is puzzled, he asks, he gets a discount. Nothing else.
// ============================================================================
'use strict';
const SEL1 = 338, SEL2 = 296;                                                     // upper arm, forearm (man units: his head is 286 high)
const SEARM = 1.40;
// ---------------------------------------------------------------- frame of the trunk
function seF(B) {
    const c = Math.cos(B.tilt), s = Math.sin(B.tilt);
    return (x, y, zk = 1) => { const h = clamp((-170 - y) / 420, -0.4, 1.12), w = B.tw * clamp(0.45 + 0.6 * h, 0.1, 1.05), z = 138 * zk * Math.sqrt(Math.max(0, 1 - (x / 246) ** 2)), X = (x * Math.cos(w) + (z - 62) * Math.sin(w)) * (1 + 0.017 * B.br * h), dy = y + 170 - 6 * B.br * h - 5 * (B.puff || 0) * h; return [B.x + X * c - dy * s, -170 + B.y * clamp(0.35 + h, 0, 1) + X * s + dy * c]; };
}
// the shoulder joint: rides on the ribs, lifts (shL / shR), and goes a little after the hand (the blade slides)
function seSh(B, F, side, W) {
    const lift = side < 0 ? B.shL : B.shR, p = F(side * 200, -486, 0.15), S = [p[0], p[1] - lift, side * -Math.sin(B.tw) * 150];
    if (W) { const d = [W[0] - S[0], W[1] - S[1], (W[2] || 0) - S[2]], l = Math.hypot(...d) || 1, up = smooth((-d[1] / l + 0.25) / 1.1); S[0] += clamp(d[0] / l, -1, 1) * 15 - side * 9 * smooth((d[2] / l)); S[1] += -20 * up + 5 * (1 - up); S[2] += 24 * clamp(d[2] / l); }
    return S;
}
function seIK(S, W, side, pole) {
    let d = [W[0] - S[0], W[1] - S[1], W[2] - S[2]], D = Math.hypot(...d); const max = SEL1 + SEL2 - 3; if (D > max) { const k = max / D; W = [S[0] + d[0] * k, S[1] + d[1] * k, S[2] + d[2] * k]; d = d.map(v => v * k); D = max; }
    const a = (SEL1 * SEL1 - SEL2 * SEL2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, SEL1 * SEL1 - a * a)), n = d.map(v => v / D), p = pole || [side * 0.42, 1, -0.30], k = p[0] * n[0] + p[1] * n[1] + p[2] * n[2], q = [p[0] - k * n[0], p[1] - k * n[1], p[2] - k * n[2]], l = Math.hypot(...q) || 1;
    return { E: [S[0] + n[0] * a + q[0] / l * h, S[1] + n[1] * a + q[1] / l * h, S[2] + n[2] * a + q[2] / l * h], W };
}
// the elbow swings round the line shoulder - wrist to where the wrist bends least (a hand continues its forearm). SEWR.on = 0: the plain pole
const SEWR = { on: 1 };
function seBend(E, W, H) { const q = H.pitch || 0, f = [W[0] - E[0], W[1] - E[1], W[2] - E[2]], l = Math.hypot(...f) || 1, d = [Math.cos(q) * Math.cos(H.a), Math.cos(q) * Math.sin(H.a), Math.sin(q)]; return Math.acos(clamp((f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / l, -1, 1)); }
function seElbow(S, W0, side, H) {
    const r = seIK(S, W0, side, H.pole); if (!SEWR.on || H.fix) return r; const { E, W } = r, th0 = seBend(E, W, H); if (th0 < 0.35) return r;
    const d = [W[0] - S[0], W[1] - S[1], W[2] - S[2]], D = Math.hypot(...d) || 1, n = d.map(v => v / D), a = (E[0] - S[0]) * n[0] + (E[1] - S[1]) * n[1] + (E[2] - S[2]) * n[2], C = [S[0] + n[0] * a, S[1] + n[1] * a, S[2] + n[2] * a], u = [E[0] - C[0], E[1] - C[1], E[2] - C[2]], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const at = p => { const c = Math.cos(p), s = Math.sin(p); return [C[0] + u[0] * c + v[0] * s, C[1] + u[1] * c + v[1] * s, C[2] + u[2] * c + v[2] * s]; }, stiff = H.stiff ?? 0.55;
    const cost = p => { const e = at(p), th = Math.max(0, seBend(e, W, H) - 0.30), up = Math.max(0, S[1] + 205 - e[1]) / 95, inn = Math.max(0, side * (S[0] + side * 6) - side * e[0]) / 90, bk = Math.max(0, -170 - e[2]) / 90; return th * th * 3 + stiff * p * p + up * up + inn * inn + bk * bk; };
    let b = 0, bc = 1e9; for (let i = -14; i <= 14; i++) { const p = i * 0.1, c = cost(p); if (c < bc) { bc = c; b = p; } } const c0 = cost(b - 0.1), c2 = cost(b + 0.1), q = c0 - 2 * bc + c2; if (q > 1e-9) b += 0.05 * (c0 - c2) / q; b *= smooth((th0 - 0.35) / 0.35);
    return { E: at(b), W };
}
function seArm(B, F, side, H, K = 'm', o = {}) {
    const S = seSh(B, F, side, [H.x, H.y, H.z]), { E, W } = seElbow(S, [H.x, H.y, H.z], side, H), sz = 1 + W[2] / 2600, s = MRKS * sz, dx = W[0] - E[0], dy = W[1] - E[1], len = Math.hypot(dx, dy);
    const G = KH.hand({ x: W[0], y: W[1], s, a: H.a, roll: H.roll, pitch: H.pitch || 0, h: H.h, K, p: H.p, arm: { a: Math.atan2(dy, dx), len: Math.max(24, len / s * (o.armK ?? 0.62)), w: SEARM } });
    return { S, E, W, G, s, side, len, H, u: len > 1 ? [dx / len, dy / len] : [0, -1], fs: clamp(len / SEL2) };
}
// ---------------------------------------------------------------- cloth: a tube of soft radius along a bent line, shaded in three tones, with folds
function seTube(ctx, C, col3, o = {}) {                                             // C: [[x, y, r], ...] dense centre line
    const m = ctx.getTransform(), L = o.lt || MRLDIR, cv = pooled(o.key || 'seTube', W, H), x = cv.getContext('2d'), inkW = o.ink ?? 3.3; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(m);
    const stamp = (g, c, k, dx, dy, k0 = 0) => { g.fillStyle = c; g.beginPath(); for (const p of C) { const r = Math.max(0.5, p[2] * k + k0), X = p[0] + dx * p[2], Y = p[1] + dy * p[2]; g.moveTo(X + r, Y); g.arc(X, Y, r, 0, TAU); } g.fill('nonzero'); };
    if (o.under !== false) stamp(ctx, INK, 1, 0, 0, inkW);
    stamp(x, cm(col3[0], col3[2], 0.62), 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    x.save(); x.filter = `blur(${(2.2 * Math.hypot(m.a, m.b)).toFixed(1)}px)`; stamp(x, cm(col3[0], col3[2], 0.20), 0.90, L[0] * 0.20, L[1] * 0.20); x.restore();
    stamp(x, col3[0], 0.80, L[0] * 0.27, L[1] * 0.27); x.save(); x.filter = `blur(${(4 * Math.hypot(m.a, m.b)).toFixed(1)}px)`; stamp(x, col3[1], 0.46, L[0] * 0.48, L[1] * 0.48); x.restore();
    if (o.folds) { x.lineCap = 'round'; o.folds(x); }
    x.globalCompositeOperation = 'source-over'; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, 0); ctx.restore();
}
// centre line shoulder -> elbow -> q along the forearm; the elbow is a bend, not a hinge
function seLine(A, q, R) {
    const { S, E, W: Wr } = A, F1 = [Wr[0] - E[0], Wr[1] - E[1]], U = [S[0] - E[0], S[1] - E[1]], lu = Math.hypot(...U) || 1, lf = Math.hypot(...F1) || 1, trim = Math.min(62, lu * 0.3, lf * 0.45 + 8), a = [E[0] + U[0] / lu * trim, E[1] + U[1] / lu * trim], b = [E[0] + F1[0] / lf * trim, E[1] + F1[1] / lf * trim], end = [E[0] + F1[0] * q, E[1] + F1[1] * q], P = [];
    const out = [-(U[0] / lu + F1[0] / lf), -(U[1] / lu + F1[1] / lf)], ol = Math.hypot(...out), nk = clamp(ol / 1.4), oe = ol > 0.05 ? [out[0] / ol, out[1] / ol] : [0, 0];
    for (let i = 0; i < 26; i++) { const u = i / 26; P.push([lerp(S[0], a[0], u), lerp(S[1], a[1], u), R(u * 0.62)]); }
    for (let i = 0; i <= 14; i++) { const u = i / 14, k = u * (1 - u) * 2, e = [E[0] + oe[0] * 6 * nk, E[1] + oe[1] * 6 * nk]; P.push([(1 - u) ** 2 * a[0] + k * e[0] + u * u * b[0], (1 - u) ** 2 * a[1] + k * e[1] + u * u * b[1], R(0.62 + 0.18 * u)]); }
    if (q * lf > trim) for (let i = 1; i <= 12; i++) { const u = i / 12; P.push([lerp(b[0], end[0], u), lerp(b[1], end[1], u), R(0.80 + 0.20 * u)]); }
    return { P, end, uf: [F1[0] / lf, F1[1] / lf], uu: [U[0] / lu, U[1] / lu], bend: nk, inn: [-oe[0], -oe[1]], lu, lf };
}
const seR = side => u => pcKeys(u, [[0, 63], [0.07, 69], [0.18, 73], [0.40, 67], [0.56, 67], [0.70, 66], [0.86, 61], [1, 56]]) + 2.6 * Math.sin(u * 21 + side) * smooth((u - 0.1) / 0.2) + 1.6 * Math.sin(u * 37 + 2 * side);
function seFolds(A, L, c) {
    return x => {
        const { E, S } = A, n = [-L.uu[1], L.uu[0]], at = (d, k) => [E[0] + L.uu[0] * d + n[0] * k, E[1] + L.uu[1] * d + n[1] * k], fold = (p, q, r, w, a, hi) => { x.strokeStyle = hi ? col(c === MRSH ? '#fffaf0' : c[1], a) : col(cm(c[2], c[0], 0.12), a); x.lineWidth = w; x.beginPath(); x.moveTo(...p); x.quadraticCurveTo(...q, ...r); x.stroke(); };
        // from the armhole: two long soft pulls; the slack of the upper arm
        const s = A.side, d1 = L.lu; fold(at(d1 - 6, 46 * s), at(d1 - 66, 26 * s), at(d1 - 120, 34 * s), 5, 0.42); fold(at(d1 - 10, -6 * s), at(d1 - 80, -22 * s), at(d1 - 150, -6 * s), 4, 0.30); fold(at(d1 - 60, -40 * s), at(d1 - 120, -20 * s), at(d1 - 176, -34 * s), 4.5, 0.34);
        // the crook: folds run from the inside of the bend and die on the outside
        const b = 0.35 + 0.65 * L.bend, I = L.inn, t = [-I[1], I[0]], p = (r, k) => [E[0] + I[0] * r + t[0] * k, E[1] + I[1] * r + t[1] * k];
        for (const [k0, k1, r1, w] of [[-9, -46, -18, 5.4], [3, 6, -26, 5.8], [14, 52, -14, 5.0], [-20, -72, 6, 3.8], [26, 78, 10, 3.6]]) { fold(p(58, k0), p(26, lerp(k0, k1, 0.35)), p(r1, k1), w, 0.62 * b); fold(p(56, k0 + 5), p(24, lerp(k0, k1, 0.35) + 6), p(r1 + 8, k1 + 6), w * 0.55, 0.34 * b, true); }
        // gathers above the roll
        const nf = [-L.uf[1], L.uf[0]], e = L.end, q = (d, k) => [e[0] - L.uf[0] * d + nf[0] * k, e[1] - L.uf[1] * d + nf[1] * k]; for (const k of [-36, -14, 9, 30]) fold(q(6, k), q(26, k * 1.05 + 4), q(48 + k * 0.3, k * 0.86), 3.6, 0.46);
        void S;
    };
}
function seSleeve(ctx, A, o = {}) { const q = o.q ?? 0.27, L = seLine(A, q, seR(A.side)); A.L = L; A.q = q; seTube(ctx, L.P, MRSH, { key: 'seT' + (A.side < 0 ? 'R' : 'L'), folds: seFolds(A, L, MRSH) }); }
// the sleeve turned back twice: a band that wraps the forearm, lower edge curved like the ring it is
function seRoll(ctx, A) {
    const { L } = A, e = L.end, u = L.uf, n = [-u[1], u[0]], fs = A.fs, P = (d, k) => [e[0] + u[0] * d * Math.max(0.35, fs) + n[0] * k, e[1] + u[1] * d * Math.max(0.35, fs) + n[1] * k], r = 61, bow = 11 + 16 * (1 - fs), lit = n[0] * MRLDIR[0] + n[1] * MRLDIR[1] > 0 ? 1 : -1;
    const band = (d0, d1, r0, r1) => { ctx.beginPath(); ctx.moveTo(...P(d0, r0)); ctx.quadraticCurveTo(...P((d0 + d1) / 2, r1 + 5), ...P(d1, r1)); ctx.bezierCurveTo(...P(d1 + bow, r1 * 0.55), ...P(d1 + bow, -r1 * 0.55), ...P(d1, -r1)); ctx.quadraticCurveTo(...P((d0 + d1) / 2, -r1 - 5), ...P(d0, -r0)); ctx.bezierCurveTo(...P(d0 + bow * 0.8, -r0 * 0.5), ...P(d0 + bow * 0.8, r0 * 0.5), ...P(d0, r0)); ctx.closePath(); };
    // its shadow on the skin
    ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = 'rgba(70,22,18,0.42)'; ctx.beginPath(); const w = 47; ctx.moveTo(...P(20, w)); ctx.bezierCurveTo(...P(52, w * 0.5), ...P(52, -w * 0.5), ...P(20, -w)); ctx.closePath(); ctx.fill(); ctx.restore();
    const g = (a, b) => lg(ctx, ...P(0, 62 * lit), ...P(0, -62 * lit), [[0, a], [0.34, MRSH[0]], [0.66, cm(MRSH[0], MRSH[2], 0.34)], [1, b]]);
    band(-4, 27, r - 4, r - 8); ctx.fillStyle = g(MRSH[1], cm(MRSH[0], MRSH[2], 0.72)); ctx.fill(); ink(ctx, 3);
    band(-26, 9, r - 2, r); ctx.fillStyle = g('#fffaf0', cm(MRSH[0], MRSH[2], 0.62)); ctx.fill(); ink(ctx, 3.2);
    ctx.save(); band(-26, 9, r - 2, r); ctx.clip(); ctx.lineCap = 'round'; for (const [k, d, w2] of [[-34, 0, 3.4], [-10, 3, 3], [16, -2, 3.6], [38, 2, 2.6]]) { ctx.strokeStyle = col(MRSH[2], 0.55); ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(...P(-22 + d, k)); ctx.quadraticCurveTo(...P(-6, k + 5), ...P(8 + d, k - 2)); ctx.stroke(); } ctx.restore();
}
function seSkinHair(ctx, A) { const { E, u, len } = A; if (len < 150) return; const n = [-u[1], u[0]], r = rngFrom(A.side > 0 ? 91 : 93); ctx.lineCap = 'round'; ctx.strokeStyle = col('#4a2410', 0.20); ctx.lineWidth = 1.2; for (let i = 0; i < 30; i++) { const q = len * (0.40 + 0.42 * r()), k = (r() - 0.5) * 60, x = E[0] + u[0] * q + n[0] * k, y = E[1] + u[1] * q + n[1] * k, l = 5 + r() * 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + u[0] * l * 0.6 + n[0] * 2, y + u[1] * l * 0.6 + n[1] * 2, x + u[0] * l + n[0] * (k > 0 ? 4 : -4), y + u[1] * l + n[1] * (k > 0 ? 4 : -4)); ctx.stroke(); } }
// the forearm comes OUT of the roll: nothing of it may show behind
function seFromRoll(ctx, A, back, fn) { ctx.save(); if (A.fs > 0.14) { const { end: e, uf: u } = A.L, n = [-u[1], u[0]], p = [e[0] - u[0] * back, e[1] - u[1] * back], q = (d, k) => [p[0] + u[0] * d + n[0] * k, p[1] + u[1] * d + n[1] * k]; ctx.beginPath(); ctx.moveTo(...q(0, 1400)); ctx.lineTo(...q(1600, 1400)); ctx.lineTo(...q(1600, -1400)); ctx.lineTo(...q(0, -1400)); ctx.closePath(); ctx.clip(); } fn(); ctx.restore(); }
function seFore(ctx, A, t, things = [], o = {}) { KH.ks(ctx); seFromRoll(ctx, A, 12, () => { KH.draw(ctx, [{ G: A.G, S: SKD.billy, ink: 2.6, zb: o.zb }].concat(things), { lt: MRLDIR }); seSkinHair(ctx, A); }); seRoll(ctx, A); }
// ---------------------------------------------------------------- the trunk
function seShirt(ctx, B, F) {
    const L = B.shL, R = B.shR, P = [F(-70, -598), F(-128, -580 - L * 0.4), F(-168, -560 - L * 0.9), F(-192, -506 - L), F(-198, -420), F(-190, -300), F(-182, -180), F(-186, -30), F(186, -30), F(182, -180), F(190, -300), F(198, -420), F(192, -506 - R), F(168, -560 - R * 0.9), F(128, -580 - R * 0.4), F(70, -598), F(0, -608)], path = () => smoothPath(ctx, P, true, 0.42);
    path(); ctx.fillStyle = lg(ctx, B.x - 210, -480, B.x + 210, -520, [[0, cm(MRSH[0], MRSH[2], 0.85)], [0.35, cm(MRSH[0], MRSH[2], 0.4)], [0.65, MRSH[0]], [1, MRSH[1]]]); ctx.fill(); ink(ctx, 3.4);
}
// where the waistcoat lies over the head of the sleeve: down the armhole to the armpit
const seHole = (F, s, l) => [F(s * 156, -566 - l * 0.9), F(s * 160, -530 - l * 0.8), F(s * 149, -486 - l * 0.6), F(s * 136, -440 - l * 0.3), F(s * 128, -404)];
function seTrunk(ctx, B, F, t, arms, paint) {
    const m = ctx.getTransform(), cv = pooled('seV', W, H), x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(m); paint(x);
    // the arms throw their shade on the cloth of the trunk
    x.globalCompositeOperation = 'source-atop'; x.filter = `blur(${(11 * m.a).toFixed(1)}px)`; x.fillStyle = 'rgba(10,10,24,0.42)'; for (const A of arms) if (A) { const L = seLine(A, 0.8, seR(A.side)); x.beginPath(); for (const p of L.P) { const X = p[0] - 20, Y = p[1] + 20, r = p[2] * 0.94; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); } x.fill(); } x.filter = 'none'; x.globalCompositeOperation = 'source-over';
    const put = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, 0); ctx.restore(); }; put(); return put;
}
// the armhole seam runs from the top of the shoulder across the sleeve to the sleeve's own inner edge, wherever the upper arm points: so nothing of the trunk is ever cut off square over an arm
function seOver(ctx, B, F, put, arms = [], k = 1) {
    for (const s of [-1, 1]) { const l = s < 0 ? B.shL : B.shR, Q = seHole(F, s, l), A = arms[s < 0 ? 0 : 1]; let path, e;
        if (A) { const d = [A.E[0] - A.S[0], A.E[1] - A.S[1]], L = Math.hypot(...d) || 1, a = [d[0] / L, d[1] / L], n = [-s * a[1], s * a[0]], g = Math.min(96, L * 0.42), J = [A.S[0] + a[0] * g + n[0] * 73 * k, A.S[1] + a[1] * g + n[1] * 73 * k]; e = J;
            path = () => { ctx.moveTo(...Q[0]); ctx.bezierCurveTo(...F(s * 166, -546 - l * 0.85), J[0] - a[0] * 66 - n[0] * 12, J[1] - a[1] * 66 - n[1] * 12, ...J); }; }
        else { e = Q[4]; path = () => { ctx.moveTo(...Q[0]); ctx.bezierCurveTo(...F(s * 166, -546 - l * 0.85), ...Q[1], ...Q[2]); ctx.quadraticCurveTo(...Q[3], ...Q[4]); }; }
        const inn = F(s * 44, -640); ctx.save(); ctx.beginPath(); path(); ctx.lineTo(inn[0], e[1] + 2); ctx.lineTo(...inn); ctx.lineTo(...F(s * 150, -640)); ctx.closePath(); ctx.clip(); put(); ctx.restore();
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.beginPath(); path(); ctx.strokeStyle = 'rgba(40,30,50,0.28)'; ctx.lineWidth = 12; ctx.translate(s * 8, 5); ctx.stroke(); ctx.restore(); ctx.beginPath(); path(); ctx.lineCap = 'round'; ink(ctx, 3.3); }
}
function seMan(ctx, t, St) {
    const { B, F, head, face, arms } = St, s = MRHS * (head.s || 1); ctx.save(); pcBillyHead(ctx, head.x, head.y, s, face, MRLT, t, { only: 'back' }); seShirt(ctx, B, F); mrNeck(ctx, B, F, head.x, head.y, face.roll || 0);
    const put = seTrunk(ctx, B, F, t, arms, x => { mrVest(x, B, F, t); mrApron(x, B, F, t); });
    for (const A of arms) if (A) seSleeve(ctx, A); seOver(ctx, B, F, put, arms); mrCravat(ctx, B, F, head.x); pcBillyHead(ctx, head.x, head.y, s, face, MRLT, t, { back: false }); ctx.restore();
}
// ---------------------------------------------------------------- state from key tables. The trunk leads, the head answers a few frames later, cloth last
function seState(Q, t, f, K = 'm') {
    const b = mrAll(Q.body, f), br = Math.sin(t * 2.15 + 0.4), late = (tr, d) => mrV(tr, f - d) - mrV(tr, f);
    const B = { x: b.x + 1.8 * Math.sin(t * 1.3), y: b.y, tilt: b.tilt + 0.003 * Math.sin(t * 1.1 + 1), tw: b.tw, shL: b.shL + 3 * br, shR: b.shR + 3 * Math.sin(t * 2.15 + 0.1), br, puff: b.puff || 0, sway: clamp(late(Q.body.x, 7) * 1.5 + late(Q.body.tilt, 7) * 260, -30, 30) + 2.2 * Math.sin(t * 3.4), apr: clamp(late(Q.body.x, 9) * 0.8, -16, 16) + 1.5 * Math.sin(t * 2.6 + 1) };
    const h = mrAll(Q.head, f), lk = mrAll(Q.look, f), ey = mrAll(Q.eyes, f), face = mrAll(Q.face, f), sac = gzSacc(t, 7, 0.05, 0.37), ly = Math.min(0.62, ey.ly + sac[1]);
    Object.assign(face, { yaw: lk.yaw + 0.010 * Math.sin(t * 1.9), pitch: lk.pitch * 0.85 + 0.012 * br, roll: lk.roll + 0.007 * Math.sin(t * 2.7 + 2), lookX: ey.lx + sac[0], lookY: ly, lidU: (face.lidU ?? 1) + 0.20 * Math.max(0, ly), blink: mrBlinkAt(f, Q.blinks || []), breath: br });
    face.tw = (face.tw || 0) + clamp((mrV(Q.look.yaw, f - 6) - lk.yaw) * 1.6 + (mrV(Q.head.y, f - 6) - h.y) * 0.02, -0.4, 0.4);
    const F = seF(B), nk = F(0, -590, 0.3), head = { x: nk[0] + h.x + B.tilt * 170 + face.yaw * 20, y: nk[1] - 170 + h.y - 3 * br, s: h.s ?? 1 }, St = { B, F, head, face, arms: [null, null] };
    for (const [side, fn] of [[-1, Q.R], [1, Q.L]]) if (fn) { const Hh = fn(f, t, St); if (Hh) St.arms[side < 0 ? 0 : 1] = seArm(B, F, side, Hh, K); } return St;
}
// a hand by key frames: [f, x, y, z, a, roll, pitch, pose]; what: 'wrist' or the point that x, y mean ('pinch', 'palm')
function seHand(K, h, o = {}) {
    K = K.map(k => k.slice()); for (let i = 1; i < K.length; i++) while (Math.abs(K[i][4] - K[i - 1][4]) > Math.PI) K[i][4] += K[i][4] < K[i - 1][4] ? TAU : -TAU;      // the hand turns the short way round
    const T = [1, 2, 3, 4, 5, 6].map(i => K.map(k => [k[0], k[i]]));
    return (f, t) => { const v = T.map(q => mrV(q, f)); let i = 0; while (i < K.length - 1 && f >= K[i + 1][0]) i++; const n = K[Math.min(i + 1, K.length - 1)], u = i >= K.length - 1 ? 1 : (f - K[i][0]) / (n[0] - K[i][0]), pA = MRP[K[i][7]], pB = MRP[n[7]];
        // fingers do not arrive together: the little finger leads, the forefinger follows
        const mixF = { f: pA.f.map((r, j) => { const uu = smoother(clamp(u * 1.24 - (3 - j) * 0.08)); return r.map((z, q) => lerp(z, pB.f[j][q], uu)); }), th: pA.th.map((z, q) => lerp(z, pB.th[q], smoother(u))) }, p0 = KH.live(mixF, t, o.live ?? 0.022, h), gw = o.grip ? o.grip(f) : 0,
            // o.grip(f) 0..1, o.gr the radius of the sweet: thumb and forefinger close exactly on it (the grip of the girl's hand in the hook)
            p = gw > 0.001 ? KH.mix(p0, KH.live(KH.mix(HKPOSE.wide, HKPOSE.shut, hkGrip({ a: v[3], roll: v[4], h, pitch: v[5], K: o.K || 'm' }, 2 * o.gr * 0.985 / (MRKS * (1 + v[2] / 2600)))), t, 0.006, h), gw) : p0;
        // the wrist trails the arm by a few frames: bent back while the hand is carried, straight when it is there
        const vx = mrV(T[0], f) - mrV(T[0], f - 4), vy = mrV(T[1], f) - mrV(T[1], f - 4), a = v[3], drag = clamp((vx * -Math.sin(a) + vy * Math.cos(a)) * -0.011, -0.30, 0.30), H = { x: v[0], y: v[1], z: v[2], a: a + drag, roll: v[4], pitch: v[5], h, p, pole: o.pole };
        if (o.what && o.what !== 'wrist') { const off = o.what === 'pinch' ? mrOff({ s: MRKS * (1 + H.z / 2600), a: H.a, roll: H.roll, pitch: H.pitch, h, K: 'm', p }, 'pinch') : (() => { const G = KH.hand({ x: 0, y: 0, s: MRKS * (1 + H.z / 2600), a: H.a, roll: H.roll, pitch: H.pitch, h, K: 'm', p }); return G.at([92, 0, -30]); })(), w = o.w ? mrV(o.w, f) : 1; H.x -= off[0] * w; H.y -= off[1] * w; }
        return H; };
}
const seFaces = K => mrFaces(K);

// ================================================================ the crate that has come from the wholesaler: deal boards, straw, the batch
function seCrate(ctx, x, y, k, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const w = 330, h = 96; mrShadow(ctx, 4, h + 10, w * 0.62, 22, 0.62);
    poly(ctx, [[-w / 2 + 18, -46], [w / 2 - 18, -46], [w / 2, 8], [-w / 2, 8]]); ctx.fillStyle = lg(ctx, 0, -46, 0, 10, [[0, '#2a160b'], [1, '#4a2c18']]); ctx.fill(); ink(ctx, 3);
    ctx.save(); poly(ctx, [[-w / 2 + 14, -70], [w / 2 - 14, -70], [w / 2 - 6, 12], [-w / 2 + 6, 12]]); ctx.clip(); const r = rngFrom(51); ctx.lineCap = 'round';
    const straw = n => { for (let i = 0; i < n; i++) { const X = (r() - 0.5) * w, Y = -44 + r() * 52, a = (r() - 0.5) * 1.4, l = 18 + r() * 34; ctx.strokeStyle = r() < 0.5 ? '#d8b468' : r() < 0.5 ? '#a8803c' : '#6e4c1e'; ctx.lineWidth = 1.6 + r() * 1.6; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + Math.cos(a) * l * 0.5, Y - 6 + Math.sin(a) * l * 0.5, X + Math.cos(a) * l, Y + Math.sin(a) * l); ctx.stroke(); } }; straw(70);
    const S = []; for (let i = 0; i < 40; i++) { const row = Math.floor(i / 10), u = (i % 10) / 9; S.push([-w / 2 + 38 + u * (w - 76) + (r() - 0.5) * 12 + (row % 2) * 9, -38 + row * 14 + (r() - 0.5) * 5 - 9 * Math.sin(u * Math.PI), r() * 6]); }
    S.forEach(([X, Y, ro], i) => { if (o.skip === i) return; ctx.fillStyle = 'rgba(10,4,4,0.48)'; ellipse(ctx, X + 3, Y + 7, 19, 13); ctx.fill(); pcCandySprite(ctx, X, Y, o.r || 19, i, PCBATCH, ro); }); r(); straw(16); ctx.restore();
    // the front board, nailed, its grain, the stencil
    poly(ctx, [[-w / 2 - 4, 4], [w / 2 + 4, 4], [w / 2, h], [-w / 2, h]]); ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, '#7a5232'], [0.6, '#a87a4c'], [1, '#c8955c']]); ctx.fill(); ink(ctx, 3.2);
    ctx.save(); poly(ctx, [[-w / 2 - 4, 4], [w / 2 + 4, 4], [w / 2, h], [-w / 2, h]]); ctx.clip(); const q = rngFrom(12); for (let i = 0; i < 26; i++) { const Y = 6 + q() * h; ctx.strokeStyle = q() < 0.6 ? 'rgba(60,30,14,0.34)' : 'rgba(255,220,160,0.20)'; ctx.lineWidth = 1 + q() * 1.8; ctx.beginPath(); ctx.moveTo(-w / 2, Y); ctx.bezierCurveTo(-60, Y + 5 * (q() - 0.5), 60, Y + 7 * (q() - 0.5), w / 2, Y + 3 * (q() - 0.5)); ctx.stroke(); } line(ctx, [[-w / 2 - 6, 51], [w / 2 + 6, 50]], 4.5, 'rgba(30,12,6,0.85)'); line(ctx, [[-w / 2 - 6, 54.5], [w / 2 + 6, 53.5]], 1.6, 'rgba(255,214,150,0.4)');
    ctx.fillStyle = 'rgba(36,16,10,0.80)'; ctx.font = '700 33px Cinzel'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HUMBUGS', 0, 29); ctx.font = '700 19px Cinzel'; ctx.fillText('WHOLESALE', 0, 77); ctx.restore();
    for (const X of [-w / 2 + 12, w / 2 - 12]) for (const Y of [18, 40, 66, 88]) { ctx.fillStyle = '#2a1a12'; ellipse(ctx, X, Y, 3.4, 3.4); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.5)'; ellipse(ctx, X - 1, Y - 1, 1.2, 1.2); ctx.fill(); }
    ctx.restore(); return S;
}
const seCrateSpot = (x, y, k, i) => { const S = seCrate(SE0.getContext('2d'), 0, 0, 1, {}); return [x + S[i][0] * k, y + S[i][1] * k]; };
let SE0 = null;

// ================================================================ M2 (318 – 424): trade. He listens to a customer, nods, shows the tray with an open hand, goes back to rest
let SEQ2 = null;
function seQ2() {
    if (SEQ2) return SEQ2;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[310, -4, 4, -0.016, -0.12, 0, 0], [322, -6, 6, -0.020, -0.14, 0, 0], [340, 0, 4, -0.006, -0.02, 2, 5], [352, 7, 6, 0.012, 0.10, 0, 4], [372, 8, 8, 0.014, 0.10, 0, 0], [392, 0, 2, 0.0, -0.04, 0, 0], [410, -6, 5, -0.012, -0.12, 3, 0], [430, -7, 6, -0.014, -0.13, 2, 0]]);
    const head = mrTab(['x', 'y', 's'], [[310, 0, 2, 1], [326, -3, 6, 1], [334, -2, 1, 1], [350, 4, 2, 1], [360, 3, 10, 1], [368, 3, 0, 1], [377, 2, 9, 1], [386, 1, 0, 1], [404, -4, 3, 1], [430, -4, 4, 1]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[310, -0.20, 0.07, 0.05], [326, -0.22, 0.09, 0.07], [340, -0.10, 0.05, 0.02], [352, 0.10, 0.12, -0.03], [366, 0.07, 0.10, -0.045], [376, -0.12, 0.07, -0.02], [392, -0.20, 0.04, 0.03], [410, -0.23, 0.08, 0.075], [430, -0.22, 0.07, 0.07]]);
    const eyes = mrTab(['lx', 'ly'], [[318, -0.28, 0.16], [338, -0.26, 0.16], [342, 0.24, 0.42], [364, 0.22, 0.42], [368, -0.34, 0.14], [424, -0.30, 0.15]]);
    const talk = (f, o) => ({ smile: 0.96, cheek: 0.95, lidL: 0.46, lidU: 0.90, browOut: 0.40, browIn: 0.18, open: 0.12 + o, upper: 0.45 });
    const face = seFaces([[318, { ...PCB_.broad, smile: 0.95, open: 0.18, upper: 0.42, lidL: 0.46, lidU: 0.88 }], [334, { ...PCB_.broad, open: 0.26, upper: 0.45 }], [341, talk(0, 0.16)], [346, talk(0, 0.03)], [351, talk(0, 0.20)], [357, talk(0, 0.05)], [363, talk(0, 0.15)], [370, { ...PCB_.broad, open: 0.20, upper: 0.45 }], [388, { ...PCB_.broad, smile: 1.0, open: 0.34, upper: 0.5 }], [410, { ...PCB_.broad, open: 0.20, upper: 0.45 }], [430, { ...PCB_.broad, open: 0.18, upper: 0.42 }]]);
    // screen-left hand: flat on the wood beside the scale; the weight goes on it and comes off again
    const R = seHand([[310, -262, -40, 150, 0.22, 0.10, 0.42, 'rest'], [336, -260, -42, 150, 0.20, 0.08, 0.42, 'rest'], [362, -254, -44, 150, 0.16, 0.05, 0.40, 'soft'], [396, -262, -40, 150, 0.22, 0.10, 0.42, 'rest'], [430, -264, -39, 150, 0.23, 0.10, 0.42, 'rest']], 1);
    // screen-right hand: lifts from the counter, turns its palm up toward the sweets, stays a moment, goes home
    const L = seHand([[310, 322, -44, 140, 2.98, 0.10, 0.45, 'rest'], [326, 322, -46, 140, 2.98, 0.08, 0.45, 'rest'], [334, 318, -96, 175, 3.02, -0.75, 0.25, 'soft'], [344, 296, -156, 215, 2.92, -1.30, 0.22, 'soft'], [354, 286, -148, 225, 2.80, -1.42, 0.24, 'open'], [364, 292, -156, 222, 2.90, -1.32, 0.24, 'soft'], [376, 310, -128, 190, 2.98, -0.90, 0.28, 'soft'], [388, 322, -48, 145, 3.0, 0.05, 0.42, 'soft'], [396, 322, -43, 140, 2.98, 0.12, 0.45, 'rest'], [430, 322, -44, 140, 2.98, 0.10, 0.45, 'rest']], -1);
    return SEQ2 = { body, head, look, eyes, face, blinks: [331, 366, 407], R, L };
}
// the same man seen from the street in M1 (212 – 318): he sorts sweets on the tray, hears someone, straightens, smiles. Ends in the first pose of M2
let SEQM = null;
function seMarket(ctx, t) {
    const Q2 = seQ2(); if (!SEQM) SEQM = { body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[205, 10, 24, 0.024, 0.16, 0, 0], [236, 12, 27, 0.028, 0.18, 0, 3], [262, 10, 24, 0.024, 0.15, 0, 0], [284, -2, 6, -0.014, -0.08, 0, 0], [300, -4, 4, -0.018, -0.13, 0, 0], [318, -5, 5, -0.018, -0.13, 0, 0], [326, -6, 6, -0.020, -0.14, 0, 0]]),
        head: mrTab(['x', 'y', 's'], [[205, 4, 16, 1], [240, 6, 20, 1], [262, 4, 16, 1], [280, -2, -2, 1], [294, -2, 7, 1], [306, -2, 3, 1], [318, -2, 4, 1], [326, -3, 6, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[205, 0.16, 0.26, 0.03], [240, 0.18, 0.28, 0.05], [262, 0.12, 0.24, 0.03], [278, -0.16, 0.04, 0.0], [294, -0.21, 0.10, 0.05], [318, -0.21, 0.08, 0.06], [326, -0.22, 0.09, 0.07]]), eyes: mrTab(['lx', 'ly'], [[205, 0.2, 0.5], [264, 0.2, 0.5], [269, -0.30, 0.1], [326, -0.28, 0.16]]),
        face: seFaces([[205, { smile: 0.25, cheek: 0.2, lidU: 0.8, lidL: 0.1 }], [264, { smile: 0.28, cheek: 0.2, lidU: 0.84, lidL: 0.1 }], [276, { ...PCB_.friendly, browOut: 0.6, browIn: 0.35 }], [292, { ...PCB_.broad, open: 0.26, upper: 0.45 }], [318, { ...PCB_.broad, smile: 0.95, open: 0.18, upper: 0.42, lidL: 0.46, lidU: 0.88 }], [326, { ...PCB_.broad, smile: 0.95, open: 0.18, upper: 0.42, lidL: 0.46, lidU: 0.88 }]]), blinks: [267, 301],
        R: seHand([[205, -258, -42, 150, 0.20, 0.08, 0.42, 'rest'], [262, -256, -42, 150, 0.18, 0.06, 0.42, 'rest'], [290, -262, -40, 150, 0.22, 0.10, 0.42, 'rest'], [326, -262, -40, 150, 0.22, 0.10, 0.42, 'rest']], 1),
        L: seHand([[205, 300, -96, 170, 2.82, -0.40, 0.35, 'reach'], [220, 268, -88, 175, 2.86, -0.50, 0.38, 'hold'], [234, 296, -112, 175, 2.80, -0.60, 0.32, 'reach'], [248, 262, -90, 175, 2.88, -0.45, 0.38, 'hold'], [262, 292, -100, 170, 2.86, -0.30, 0.36, 'soft'], [282, 322, -48, 142, 2.98, 0.08, 0.45, 'soft'], [318, 322, -45, 140, 2.98, 0.09, 0.45, 'rest'], [326, 322, -46, 140, 2.98, 0.08, 0.45, 'rest']], -1) };
    const St = seState(SEQM, t, t * 60); St.face.lod = 0.7; seMan(ctx, t, St); pcStallCounter(ctx, t, { board: false }); mrBoard(ctx, 424, -30, 0.80, { tilt: 0.04 }); for (const A of St.arms) { const w = A.G.palm(100, 0, 0); mrShadow(ctx, w[0], -26, 104, 17, 0.5); seFore(ctx, A, t); } void Q2;
}
function seShotM2(ctx, t) {
    const f = t * 60, St = seState(seQ2(), t, f), push = smooth(span(f, 318, 424)), C = { x: 540, y: 1334 + 8 * push, k: 0.955 + 0.035 * push };
    mrBackground(ctx, t, -10 + 18 * push, 0, 1.07 + 0.015 * push); mkMistSoft(ctx, t, 1020, 0.30);
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, {}); seMan(ctx, t, St); pcStallCounter(ctx, t, { board: false }); mrBoard(ctx, 424, -30, 0.80, { tilt: 0.04 });
    const [Ra, La] = St.arms; for (const A of [Ra, La]) { const w = A.G.palm(100, 0, 0), up = clamp((-58 - w[1]) / 120); mrShadow(ctx, w[0], -26, 104, 17, 0.55 * (1 - 0.85 * up)); } seFore(ctx, Ra, t); seFore(ctx, La, t); ctx.restore();
    mrAir(ctx, t, 960, 420, 1);
    // the woman he is serving, near the lens on the left: she nods too
    seLady(ctx, lerp(96, 130, smooth(span(f, 318, 350))) + 5 * Math.sin(t * 1.7), 1610 + 8 * Math.sin(Math.PI * span(f, 372, 386)) + 3 * Math.sin(t * 2.3), 1, 0.02 + 0.035 * Math.sin(Math.PI * span(f, 372, 392)));
}

// ================================================================ C1 (424 – 529): the smile, the crate, one sweet held to the light, the question
const SEC1 = { x: 472, y: 1668, k: 1.45 }, seP1 = (x, y) => [(x - SEC1.x) / SEC1.k, (y - SEC1.y) / SEC1.k], SECR = { x: 724, y: 1300, k: 1.58, i: 13 };
let SEQ1 = null;
function seQ1() {
    if (SEQ1) return SEQ1; SE0 = SE0 || mkCanvas(8, 8);
    const sp = seP1(...seCrateSpot(SECR.x, SECR.y, SECR.k, SECR.i)), e1 = seP1(800, 742);
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[416, 0, 0, -0.004, -0.02, 0, 0], [424, 2, 0, 0.0, 0.02, 0, 0], [432, 12, 14, 0.020, 0.16, 0, -4], [441, 20, 30, 0.032, 0.24, 6, -8], [446, 20, 30, 0.032, 0.24, 6, -8], [457, 4, 2, 0.008, 0.14, 0, 5], [470, 8, 6, 0.014, 0.18, 0, 4], [486, 14, 12, 0.022, 0.22, 3, 6], [500, 12, 10, 0.018, 0.20, 2, 8], [512, 2, 0, -0.004, 0.10, 4, 4], [529, 0, 6, -0.006, 0.08, 0, 0], [536, 0, 7, -0.006, 0.08, 0, 0]]);
    const head = mrTab(['x', 'y', 's'], [[416, 0, 0, 1], [426, 0, 2, 1], [434, 6, 14, 1], [444, 10, 22, 1.01], [456, 2, -2, 1], [470, 4, 4, 1.005], [486, 8, 12, 1.02], [500, 7, 10, 1.02], [510, -2, -4, 1], [520, -3, 2, 1], [536, -3, 4, 1]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[416, -0.12, 0.04, 0.03], [424, -0.06, 0.05, 0.03], [432, 0.24, 0.16, 0.05], [444, 0.30, 0.20, 0.07], [456, 0.30, 0.02, 0.03], [470, 0.33, 0.04, 0.075], [478, 0.31, 0.04, 0.03], [488, 0.34, 0.06, -0.035], [500, 0.33, 0.05, -0.05], [510, 0.14, 0.0, -0.05], [520, 0.10, 0.03, -0.035], [536, 0.10, 0.04, -0.03]]);
    const eyes = mrTab(['lx', 'ly'], [[424, -0.10, 0.10], [427, 0.36, 0.52], [445, 0.42, 0.56], [450, 0.50, 0.40], [457, 0.52, 0.14], [472, 0.46, 0.18], [476, 0.54, 0.10], [486, 0.48, 0.17], [494, 0.53, 0.12], [505, 0.50, 0.15], [509, 0.66, -0.06], [518, 0.62, -0.03], [521, 0.44, 0.34], [536, 0.44, 0.36]]);
    const face = seFaces([
        [424, { ...PCB_.broad, open: 0.18, upper: 0.42 }], [436, { smile: 0.74, cheek: 0.65, open: 0.08, upper: 0.3, lidU: 0.96, lidL: 0.2, browOut: 0.22 }], [446, { smile: 0.36, cheek: 0.26, lidU: 1.0, lidL: 0.14, browOut: 0.30, browIn: 0.12 }],                    // friendly
        [458, { smile: 0.22, cheek: 0.12, lidU: 1.12, browIn: 0.34, browOut: 0.52, open: 0.07, pupil: 0.95, conv: 0.10 }],                                                                                                     // curious
        [474, { smile: 0.02, lidU: 1.04, lidL: 0.12, browIn: 0.12, browOut: 0.24, browPinch: 0.24, press: 0.22, pupil: 0.9, conv: 0.12 }],                                                                                     // not sure
        [488, { smile: -0.06, lidU: 0.98, lidL: 0.20, browIn: 0.02, browPinch: 0.40, browOutL: 0.42, browInL: 0.30, press: 0.38, skew: 0.16, pupil: 0.85, conv: 0.12 }], [502, { smile: -0.06, lidU: 0.99, lidL: 0.20, browIn: 0.10, browPinch: 0.42, browOutL: 0.46, browInL: 0.34, press: 0.34, skew: 0.18, pupil: 0.85, conv: 0.12 }],
        [510, { smile: 0.02, lidU: 1.12, browIn: 0.52, browOut: 0.50, browPinch: 0.22, open: 0.12, pupil: 1.0 }], [516, { smile: 0.04, lidU: 1.08, browIn: 0.54, browOut: 0.46, browPinch: 0.22, open: 0.03, pupil: 1.0 }],     // he looks up to ask
        [529, { smile: -0.02, lidU: 0.98, lidL: 0.10, browIn: 0.46, browOut: 0.28, browPinch: 0.26, press: 0.50, pupil: 0.95 }], [536, { smile: -0.02, lidU: 0.98, lidL: 0.10, browIn: 0.46, browOut: 0.28, browPinch: 0.26, press: 0.50, pupil: 0.95 }]]);
    const P = (f, p, z, a, roll, pitch, pose) => [f, p[0], p[1], z, a, roll, pitch, pose], q = (dx, dy) => [e1[0] + dx, e1[1] + dy];
    const L = seHand([P(416, seP1(890, 1180), 170, 2.70, -0.5, 0.3, 'soft'), P(424, seP1(884, 1172), 175, 2.66, -0.6, 0.3, 'soft'), P(433, [sp[0] + 14, sp[1] - 62], 190, 2.46, -1.15, 0.25, 'reach'), P(439, sp, 185, 2.36, -1.28, 0.25, 'hold'), P(444, [sp[0], sp[1] + 3], 185, 2.34, -1.30, 0.25, 'hold'), P(450, q(26, 190), 205, -2.62, -1.36, 0.18, 'under'),
        P(458, q(0, 0), 205, -2.06, -1.46, 0.14, 'under'), P(470, q(8, 6), 205, -2.02, -1.12, 0.15, 'under'), P(480, q(-6, 4), 210, -2.10, -1.82, 0.15, 'under'), P(490, q(-2, 8), 212, -2.06, -1.40, 0.14, 'under'), P(502, q(-3, 6), 210, -2.08, -1.62, 0.14, 'under'), P(512, q(16, 62), 205, -2.18, -1.50, 0.15, 'under'), P(529, q(20, 96), 200, -2.26, -1.44, 0.16, 'under'), P(536, q(20, 98), 200, -2.26, -1.44, 0.16, 'under')], -1, { what: 'pinch', live: 0.012, pole: [0.75, 1, -0.10], gr: pcCandyR(MRKS, true), grip: f => smooth(span(f, 437, 443)) });
    const r0 = seP1(236, 1392), R = seHand([P(416, r0, 170, 0.10, 0.06, 0.42, 'rest'), P(486, [r0[0] + 2, r0[1] - 3], 170, 0.08, 0.04, 0.42, 'rest'), P(496, [r0[0] + 3, r0[1] - 5], 170, 0.06, 0.03, 0.40, 'soft'), P(512, r0, 170, 0.10, 0.06, 0.42, 'rest'), P(536, r0, 170, 0.10, 0.06, 0.42, 'rest')], 1);
    return SEQ1 = { body, head, look, eyes, face, blinks: [447, 506], R, L };
}
const SETAKE = 441;
function seShotC1(ctx, t) {
    const f = t * 60, St = seState(seQ1(), t, f), push = smooth(span(f, 424, 529)), z = 1 + 0.030 * push; ctx.save(); ctx.translate(600, 760); ctx.scale(z, z); ctx.translate(-600, -760);
    mrBackground(ctx, t, -30 - 12 * push, -20, 1.2 + 0.02 * push, 0.10); ctx.save(); ctx.translate(505, 1620); ctx.scale(1.36, 1.36); pcStallBack(ctx, t, { lx: 300, ly: 0, ls: 0.86 }); ctx.restore();
    ctx.save(); mrCam(ctx, SEC1); seMan(ctx, t, St); ctx.restore();
    ctx.save(); ctx.translate(505, 1463); ctx.scale(1.45, 1.45); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false, bags: false }); ctx.restore();
    const [Ra, La] = St.arms, taken = f >= SETAKE, spot = seCrateSpot(SECR.x, SECR.y, SECR.k, SECR.i);
    ctx.save(); mrCam(ctx, SEC1); { const w = Ra.G.palm(110, 0, 0); mrShadow(ctx, w[0], w[1] + 30, 120, 22, 0.55); } seFore(ctx, Ra, t); ctx.restore();
    seCrate(ctx, SECR.x, SECR.y, SECR.k, { skip: SECR.i }); const r0 = pcCandyR(MRKS * SEC1.k, true) * 0.93; if (!taken) pcCandy(ctx, spot[0], spot[1] - 4, r0, { rot: 1.1, tx: 0.15, ty: -0.35, lit: 0.6 });
    ctx.save(); mrCam(ctx, SEC1); const a = La.G.tip(0), b = La.G.tip(4), near = smooth(span(f, 446, 458)), r = lerp(r0, r0 * 1.07, near) / SEC1.k, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn = mrV([[441, 0], [456, 0.10], [470, -0.55], [480, 0.60], [490, 0.0], [502, 0.28], [512, 0.10], [530, 0.05]], f);
    seFore(ctx, La, t, taken ? [{ z: (a[2] + b[2]) / 2 - 6, draw: g => pcCandy(g, c[0], c[1], r, { rot: 1.1 + turn * 1.7, tx: turn * 0.50 + 0.05, ty: -0.12 + 0.18 * Math.sin(turn * 2.4), lit: 0.6, refl: turn * 1.6 }) }] : []);
    ctx.restore(); ctx.restore(); mrAir(ctx, t, 990, 380, 1);
}
// his customer from behind, near the lens, out of focus: straw bonnet, ribbon, a green shoulder (she is the woman of the later shots)
let SELADY = null;
function seLady(ctx, x, y, s, a) {
    if (!SELADY) { const c = mkCanvas(620, 760), g = c.getContext('2d'); g.filter = 'blur(7px)'; g.translate(310, 250); const E = (px, py, rx, ry, f, ro = 0) => { g.fillStyle = f; ellipse(g, px, py, rx, ry, ro); g.fill(); };
        g.fillStyle = lg(g, -260, 0, 260, 0, [[0, '#1c3420'], [0.6, '#3c5a3c'], [1, '#8a9a62']]); g.beginPath(); g.moveTo(-270, 520); g.bezierCurveTo(-270, 250, -170, 176, -60, 160); g.lineTo(60, 160); g.bezierCurveTo(180, 176, 262, 260, 268, 520); g.closePath(); g.fill();
        g.fillStyle = lg(g, -200, 160, 200, 160, [[0, '#24402a'], [0.7, '#4f6e47'], [1, '#a8a866']]); g.beginPath(); g.moveTo(-190, 300); g.quadraticCurveTo(-150, 150, 0, 140); g.quadraticCurveTo(150, 150, 192, 300); g.quadraticCurveTo(60, 270, 6, 520); g.quadraticCurveTo(-60, 280, -190, 300); g.fill();
        E(0, 100, 62, 80, '#5a3424'); E(0, 96, 92, 60, '#24140e'); E(0, -20, 142, 158, lg(g, -140, 0, 140, 0, [[0, '#2e2418'], [0.65, '#5c4a34'], [1, '#b08a58']])); for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -20, 142 - i * 22, 158 - i * 25, 0, 0, TAU); g.stroke(); }
        g.strokeStyle = '#3a6a4c'; g.lineWidth = 24; g.beginPath(); g.moveTo(-138, 24); g.quadraticCurveTo(0, 104, 138, 24); g.stroke(); E(-34, 92, 40, 22, '#3f7252', -0.4); E(34, 92, 40, 22, '#5a8c64', 0.4); g.fillStyle = '#3a6a4c'; g.fillRect(-20, 96, 16, 120); g.fillRect(6, 96, 16, 140);
        SELADY = c; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.drawImage(SELADY, -310, -250); ctx.restore();
}
// the hand-over in the montage (painter C's S4, his clock and his wrist): the same new body, turned three-quarter to the customer. items stand in picture space
function seS4Billy(ctx, t, items = []) {
    const q = smooth((t - 13.02) / 0.22), down = smooth((t - 13.32) / 0.2), K = 0.86 / MRHS, br = Math.sin(t * 2.15 + 0.4), Mx = 106, My = 338 + 760 * K, man = k => { k.translate(Mx, My); k.scale(K, K); }, P = (x, y) => [(x - Mx) / K, (y - My) / K], W0 = mt4Wrist(Math.min(t, MT4.pass + 0.05)), Wq = Object.assign({}, W0, { p: mt4Wrist(t).p }), free = t > MT4.pass + 0.30 /* only once his open hand has slid clear of the cone */, away = easeInOut(clamp((t - MT4.pass - 0.05) / 0.34), 2.0); Wq.x = lerp(W0.x, 424, away); Wq.y = lerp(W0.y, 918, away) - 10 * Math.sin(Math.PI * away); Wq.a = lerp(W0.a, -0.06, away); Wq.roll = lerp(W0.roll, 0.45, away); const w = P(Wq.x, Wq.y);
    const B = { x: 6 * q, y: 2 + 3 * down, tilt: 0.020 * q, tw: 0.30 + 0.03 * q, shL: 2 + 3 * br, shR: 4 * q + 3 * br, br, puff: 0, sway: 4 * Math.sin((t - 13.0) * 9) * q, apr: 2 * br }, F = seF(B), nk = F(0, -590, 0.3), roll = 0.02 + 0.05 * down, yaw = 0.34 - 0.04 * down;
    const face = Object.assign({}, mixP(PCB_.pleased, Object.assign({}, PCB_.broad, { open: 0.16 }), q), { yaw, pitch: 0.05 + 0.08 * down, roll, lookX: 0.5, lookY: 0.22 + 0.45 * down, blink: gzBlink(t + 0.4, 2, 3.1), breath: br });
    const A = seArm(B, F, 1, { x: w[0], y: w[1], z: 40, a: Wq.a, roll: Wq.roll, pitch: Wq.pitch || 0, h: 1, p: Wq.p, pole: [0.34, 1, -0.35] });
    const St = { B, F, head: { x: nk[0] + yaw * 20 + 6, y: nk[1] - 170 + 3 * down, s: 1 }, face, arms: [null, A] };
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, (typeof MT4 !== 'undefined' && MT4.cy ? MT4.cy : 1180) + 300); ctx.clip(); man(ctx); seMan(ctx, t, St); ctx.restore();
    const e = A.W, G = KH.hand({ x: Mx + e[0] * K, y: My + e[1] * K, s: A.s * K, a: Wq.a, roll: Wq.roll, pitch: Wq.pitch || 0, h: 1, K: 'm', p: Wq.p, arm: { a: Math.atan2(e[1] - A.E[1], e[0] - A.E[0]), len: Math.max(24, A.len / A.s * 0.62), w: SEARM } });
    mtLit(ctx, a => { const m = a.getTransform(); a.save(); man(a); seFromRoll(a, A, 12, () => { a.setTransform(m); KH.ks(a); KH.draw(a, [{ G, S: SKD.billy, ink: 2.6, zb: { th: -600 } }, ...(free ? [] : items)], { lt: [0.62, -0.7] }); }); a.restore(); a.save(); man(a); seRoll(a, A); a.restore(); if (free) { KH.ks(a); KH.draw(a, items, { lt: [0.62, -0.7] }); } }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.18]] }, [40, 420, 1040, 900]);
    return [Wq.x, Wq.y];
}
function sellerInit() {
    if (typeof mt4Billy === 'function') mt4Billy = seS4Billy;
    SE0 = SE0 || mkCanvas(8, 8);
    sh(bt(4), bt(8), (ctx, t) => seShotM2(ctx, t), { grade: 'warm', vig: 0.6 }); sh(bt(8), bt(12), (ctx, t) => seShotC1(ctx, t), { grade: 'warm', vig: 0.64 });
    sh(bt(12), bt(14), (ctx, t) => suShotA(ctx, t), { grade: 'warm', vig: 0.6 }); sh(bt(14), bt(16), (ctx, t) => suShotB(ctx, t), { grade: 'warm', vig: 0.64 });
}
// a low band of evening mist behind the stall (the market painter's file may give a better one)
function mkMistSoft(ctx, t, y, a) { if (typeof mkMist === 'function') return mkMist(ctx, t, y, a); ctx.save(); for (let i = 0; i < 5; i++) { const x = ((i * 331 + t * (14 + i * 5)) % 1700) - 300; ctx.fillStyle = rg(ctx, 0, 0, 0, 1, [[0, `rgba(196,180,196,${0.20 * a})`], [1, 'rgba(196,180,196,0)']]); ctx.save(); ctx.translate(x, y + 24 * Math.sin(i * 2.1)); ctx.scale(420, 74); ctx.fillRect(-1, -1, 2, 2); ctx.restore(); } ctx.restore(); }
