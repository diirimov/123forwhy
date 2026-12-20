'use strict';
// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V2, shots 5-9b (5.217-12.174): the bedroom shirt and the mirror.
// Replaces sa_shots_home.js's shots (saClearShots) and keeps their cut times, beats and captions.
//   * a real cloth shirt: a Verlet sheet in world metres (body, two sleeves), simulated from a fixed start time every
//     frame (memoised: frames rendered in order continue the same fixed-step run, so a frame is still a pure function
//     of t), pinned to his hands while he holds it; flannel plaid mapped through the mesh triangle by triangle, shaded
//     from the sheet's own normals (folds where it bunches), a collar, placket and cuffs; it flies and crumples.
//   * the mirror: planned blinks and saccades, a forced smile that is held too long and fades, a swallow, hands that
//     keep fixing the hoodie (one continuous arm from each shoulder), shoulders held up.
// ============================================================================
saClearShots(5.2174, 12.1739);

// ---------------------------------------------------------------- the shirt: layout
// flat layout (front view): u across (+ toward the wearer's left), v down from the shoulder line, metres
const SA_SH = { cols: 9, rows: 12, hw: 0.185, len: 0.62, sl: 0.47, sr: 7, ah: 3 };
function saShirtLayout() {
    const B = SA_SH, UV = [], ZO = [], id = {}, cons = [], tris = [];
    const add = (key, u, v, z) => { id[key] = UV.length; UV.push([u, v]); ZO.push(z); };
    for (let j = 0; j < B.rows; j++) for (let i = 0; i < B.cols; i++) {
        const u = lerp(-B.hw, B.hw, i / (B.cols - 1)), a = Math.abs(u) / B.hw, v0 = 0.05 * Math.pow(a, 1.3) + 0.055 * Math.max(0, 1 - Math.abs(u) / 0.08);
        add('b' + i + '_' + j, u, lerp(v0, B.len + 0.015 * a, j / (B.rows - 1)), 0.003 * Math.sin(i * 1.7 + j * 2.3)); }
    const b = (i, j) => id['b' + i + '_' + j];
    for (const sd of [-1, 1]) { const ie = sd < 0 ? 0 : B.cols - 1, S = UV[b(ie, 0)], A = UV[b(ie, B.ah)], ang = 0.42, d = [sd * Math.sin(ang), Math.cos(ang)];
        id['s' + sd + 't0'] = b(ie, 0); id['s' + sd + 'b0'] = b(ie, B.ah);
        for (let k = 1; k <= B.sr; k++) { const f = k / B.sr, T = [S[0] + d[0] * B.sl * f, S[1] + d[1] * B.sl * f], Q0 = [A[0] + d[0] * B.sl * 0.84 * f, A[1] + d[1] * B.sl * 0.84 * f], Q = [lerp(Q0[0], T[0], 0.3 * f), lerp(Q0[1], T[1], 0.3 * f)];
            add('s' + sd + 't' + k, T[0], T[1], 0.014); add('s' + sd + 'b' + k, Q[0], Q[1], 0.014); } }
    const dist = (a, c) => Math.hypot(UV[a][0] - UV[c][0], UV[a][1] - UV[c][1]);
    const link = (a, c, k) => cons.push([a, c, dist(a, c), k]);
    for (let j = 0; j < B.rows; j++) for (let i = 0; i < B.cols; i++) {
        if (i + 1 < B.cols) link(b(i, j), b(i + 1, j), 1); if (j + 1 < B.rows) link(b(i, j), b(i, j + 1), 1);
        if (i + 1 < B.cols && j + 1 < B.rows) { link(b(i, j), b(i + 1, j + 1), 0.45); link(b(i + 1, j), b(i, j + 1), 0.45); }
        if (i + 2 < B.cols) link(b(i, j), b(i + 2, j), 0.1); if (j + 2 < B.rows) link(b(i, j), b(i, j + 2), 0.1); }
    for (const sd of [-1, 1]) { const T = k => id['s' + sd + 't' + k], Q = k => id['s' + sd + 'b' + k];
        for (let k = 0; k < B.sr; k++) { link(T(k), T(k + 1), 1); link(Q(k), Q(k + 1), 1); link(T(k), Q(k + 1), 0.45); link(Q(k), T(k + 1), 0.45); if (k + 2 <= B.sr) { link(T(k), T(k + 2), 0.12); link(Q(k), Q(k + 2), 0.12); } }
        for (let k = 1; k <= B.sr; k++) link(T(k), Q(k), 1);
        // the sleeve root holds its angle a little against the body (a set-in sleeve is not a free flap)
        const ie = sd < 0 ? 0 : B.cols - 1; link(T(1), b(ie - sd, 0), 0.25); link(Q(1), b(ie, B.ah + 1), 0.25); }
    // triangles (with which of their edges are the garment's border, for the ink)
    const tri = (a, c, d, edges, part) => tris.push({ v: [a, c, d], e: edges, part });
    for (let j = 0; j < B.rows - 1; j++) for (let i = 0; i < B.cols - 1; i++) {
        const p00 = b(i, j), p10 = b(i + 1, j), p01 = b(i, j + 1), p11 = b(i + 1, j + 1);
        const top = j === 0, bot = j === B.rows - 2, lf = i === 0 && j >= B.ah, rt = i === B.cols - 2 && j >= B.ah;
        tri(p00, p10, p11, [top, rt, false], 'body'); tri(p00, p11, p01, [false, bot, lf], 'body'); }
    for (const sd of [-1, 1]) for (let k = 0; k < B.sr; k++) { const T0 = id['s' + sd + 't' + k], T1 = id['s' + sd + 't' + (k + 1)], Q0 = id['s' + sd + 'b' + k], Q1 = id['s' + sd + 'b' + (k + 1)];
        tri(T0, T1, Q1, [true, k === B.sr - 1, false], 'sleeve'); tri(T0, Q1, Q0, [false, true, false], 'sleeve'); }
    return { UV, ZO, id, cons, tris, n: UV.length, b };
}
const SA_SHL = saShirtLayout();

// ---------------------------------------------------------------- the shirt: simulation
// script: { t0, dt, origin(t) -> [x, y, z] the shoulder-line centre at rest, fwd [x, z] the shirt's facing, left [x, z],
//   pins(t) -> [[particle, [x, y, z]], ...], guide: {t0, t1, T: [x, y, z]}, ground(x, z) -> y, body(t) -> plane or null }
function saShirtInit(S) {
    const L = SA_SHL, O = S.origin, n = L.n, p = new Float64Array(n * 3), w = new Float64Array(n).fill(1);
    if (S.init) { S.init(p); return { k: 0, p, q: Float64Array.from(p), w }; }
    for (let i = 0; i < n; i++) { const [u, v] = L.UV[i], z = 0.1 + L.ZO[i];
        p[i * 3] = O[0] + u * S.left[0] + z * S.fwd[0]; p[i * 3 + 1] = O[1] - v; p[i * 3 + 2] = O[2] + u * S.left[1] + z * S.fwd[1]; }
    return { k: 0, p, q: Float64Array.from(p), w };
}
function saShirtStep(S, st) {
    const L = SA_SHL, n = L.n, p = st.p, q = st.q, dt = S.dt, t = S.t0 + st.k * dt, t1 = t + dt;
    const pins = S.pins(t1), pinned = new Uint8Array(n); for (const [i] of pins) pinned[i] = 1;
    // forces: gravity, air (a light drag on everything, and on each face against its own motion through the air)
    const acc = new Float64Array(n * 3); for (let i = 0; i < n; i++) acc[i * 3 + 1] = -9.8;
    const air = S.air ?? 1;
    for (const T of L.tris) { const [a, b, c] = T.v, ax = p[b * 3] - p[a * 3], ay = p[b * 3 + 1] - p[a * 3 + 1], az = p[b * 3 + 2] - p[a * 3 + 2], bx = p[c * 3] - p[a * 3], by = p[c * 3 + 1] - p[a * 3 + 1], bz = p[c * 3 + 2] - p[a * 3 + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const A2 = Math.hypot(nx, ny, nz) || 1e-9; nx /= A2; ny /= A2; nz /= A2;
        let vx = 0, vy = 0, vz = 0; for (const i of T.v) { vx += p[i * 3] - q[i * 3]; vy += p[i * 3 + 1] - q[i * 3 + 1]; vz += p[i * 3 + 2] - q[i * 3 + 2]; } vx /= 3 * dt; vy /= 3 * dt; vz /= 3 * dt;
        const vn = vx * nx + vy * ny + vz * nz, f = -air * 2.2 * vn * Math.abs(vn) * A2 * 0.5 / (A2 * 0.5 * 0.35 + 0.004);
        for (const i of T.v) { acc[i * 3] += f * nx / 3; acc[i * 3 + 1] += f * ny / 3; acc[i * 3 + 2] += f * nz / 3; } }
    // the throw is steered so that it lands where (and when) the music wants it: a homing acceleration on the whole sheet
    if (S.guide && t1 > S.guide.t0 && t1 < S.guide.t1) { let cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0; for (let i = 0; i < n; i++) { cx += p[i * 3]; cy += p[i * 3 + 1]; cz += p[i * 3 + 2]; vx += p[i * 3] - q[i * 3]; vy += p[i * 3 + 1] - q[i * 3 + 1]; vz += p[i * 3 + 2] - q[i * 3 + 2]; }
        cx /= n; cy /= n; cz /= n; vx /= n * dt; vy /= n * dt; vz /= n * dt; const tau = Math.max(0.05, S.guide.t1 - t1), T = S.guide.T, k = S.guide.k ?? 0.85;
        const ar = [2 * (T[0] - cx - vx * tau) / (tau * tau), 2 * (T[1] - cy - vy * tau) / (tau * tau) + 9.8, 2 * (T[2] - cz - vz * tau) / (tau * tau)].map(v => clamp(v * k, -60, 60));
        for (let i = 0; i < n; i++) { acc[i * 3] += ar[0]; acc[i * 3 + 1] += ar[1]; acc[i * 3 + 2] += ar[2]; } }
    // V3: an optional art-directed landing (S.lay): each free particle is steered by a critically damped spring toward
    // a target layout that drops with the music's landing, its gain ramped by S.lay.w(t) and weighted per particle
    // (the sleeves follow loosely, so they lag and flop down after the body), so the sheet opens and lays itself down
    if (S.lay) { const Tg = S.lay.at(t1);
        for (let i = 0; i < n; i++) { const wi = S.lay.wi[i] * S.lay.w(t1, i); if (!(wi > 0)) continue; const kp = S.lay.kp * wi, kd = S.lay.kd * wi;
            for (let c = 0; c < 3; c++) { const j = i * 3 + c, v = (p[j] - q[j]) / dt; acc[j] += kp * (Tg.p[j] - p[j]) + kd * ((c === 1 ? Tg.vy[i] : 0) - v); } } }
    // after it lands, the cloth's own friction and weight kill its motion quickly (it slumps instead of skating on)
    let damp = S.settle && t1 > S.settle.t ? lerp(S.damp ?? 0.996, S.settle.damp, clamp((t1 - S.settle.t) / 0.05)) : (S.damp ?? 0.996);
    if (S.settle && S.settle.t2 != null && t1 > S.settle.t2) damp = lerp(damp, S.settle.damp2, clamp((t1 - S.settle.t2) / 0.15));
    for (let i = 0; i < n; i++) { if (pinned[i]) continue; for (let c = 0; c < 3; c++) { const j = i * 3 + c, v = (p[j] - q[j]) * damp; q[j] = p[j]; p[j] += v + acc[j] * dt * dt; } }
    for (const [i, P] of pins) for (let c = 0; c < 3; c++) { q[i * 3 + c] = p[i * 3 + c]; p[i * 3 + c] = P[c]; }
    const p0 = S.stick ? Float64Array.from(q) : null;   // where each particle started this step (static friction)
    // constraints
    const it = S.iters ?? 5, cons = L.cons, bk = S.bendK ? S.bendK(t1) : 1;   // V3: optional limpness (bending links scaled)
    for (let r = 0; r < it; r++) {
        for (const [a, b, rest, k0] of cons) { const k = k0 < 0.3 ? k0 * bk : k0; const ia = a * 3, ib = b * 3, dx = p[ib] - p[ia], dy = p[ib + 1] - p[ia + 1], dz = p[ib + 2] - p[ia + 2], d = Math.hypot(dx, dy, dz) || 1e-9;
            let diff = (d - rest) / d; if (k0 < 0.3 && diff < 0) diff *= 0.4;   // bending resists stretching more than buckling
            const wa = pinned[a] ? 0 : 1, wb = pinned[b] ? 0 : 1, ws = wa + wb; if (!ws) continue; const g = diff * k / ws;
            p[ia] += dx * g * wa; p[ia + 1] += dy * g * wa; p[ia + 2] += dz * g * wa; p[ib] -= dx * g * wb; p[ib + 1] -= dy * g * wb; p[ib + 2] -= dz * g * wb; }
        // collisions: the ground (the heap, the bed, the floor), his body while he holds it
        for (let i = 0; i < n; i++) { if (pinned[i]) continue; const j = i * 3, ks = S.stick ? S.stick(t1 - (S.lay ? S.lay.dw[i] : 0)) : 0;
            if (S.collide) S.collide(p, q, j);
            if (S.ground) { const gy = S.ground(p[j], p[j + 2], t1) + 0.006 + (S.gOff ? S.gOff[i] : 0); if (p[j + 1] < gy) { p[j + 1] = gy; const fr = S.fric ?? 0.8; if (ks > 0) { p[j] = lerp(p[j], p0[j], ks); p[j + 2] = lerp(p[j + 2], p0[j + 2], ks); } q[j] = lerp(q[j], p[j], fr); q[j + 2] = lerp(q[j + 2], p[j + 2], fr); q[j + 1] = p[j + 1]; }
                else if (ks > 0 && p[j + 1] < gy + 0.012) { p[j] = lerp(p[j], p0[j], ks); p[j + 2] = lerp(p[j + 2], p0[j + 2], ks); } }
            const pl = S.body && S.body(t1); if (pl && p[j + 1] > pl.yMin) { const ex_ = (p[j] - pl.o[0]) / pl.rx, ez_ = (p[j + 2] - pl.o[2]) / pl.rz, rr = Math.hypot(ex_, ez_);
                if (rr < 1 && rr > 1e-6) { const yk = p[j + 1] > pl.yMax ? clamp(1 - (p[j + 1] - pl.yMax) / 0.06) : 1, f_ = lerp(1, 1 / rr, yk); p[j] = pl.o[0] + ex_ * pl.rx * f_; p[j + 2] = pl.o[2] + ez_ * pl.rz * f_; } } }
    }
    st.k++;
}
const SA_SHIRT_MEMO = {};
// the state at time t (fixed steps from S.t0; frames in order continue the cached run, others re-run from the start)
function saShirtAt(S, t) {
    const K = Math.max(0, Math.round((Math.min(t, S.tEnd ?? 1e9) - S.t0) / S.dt));
    let st = SA_SHIRT_MEMO[S.id]; if (!st || st.k > K) st = SA_SHIRT_MEMO[S.id] = saShirtInit(S);
    while (st.k < K) saShirtStep(S, st);
    return st;
}

// ---------------------------------------------------------------- the shirt: drawing
// the flannel: green and navy checks, cream and rust overchecks, a twill grain; the placket, buttons, a chest pocket
// and the cuffs painted in the flat layout, so the triangles carry them
const SA_TEX = { ppm: 700, u0: -0.72, v0: -0.08, w: 1.44, h: 0.84 };
let SA_PLAID = null;
function saPlaidTex() {
    if (SA_PLAID) return SA_PLAID; const T = SA_TEX, c = mkCanvas(Math.round(T.w * T.ppm), Math.round(T.h * T.ppm)), x = c.getContext('2d'), L = SA_SHL;
    const U = u => (u - T.u0) * T.ppm, V = v => (v - T.v0) * T.ppm;
    const base = '#3c6650', navy = '#1e2c44', cream = '#e2d6b4', rust = '#a2472e';
    const plaid = (ctx, ang) => { ctx.save(); ctx.translate(c.width / 2, c.height / 2); ctx.rotate(ang); ctx.translate(-c.width / 2, -c.height / 2);
        ctx.fillStyle = base; ctx.fillRect(-600, -600, c.width + 1200, c.height + 1200); const P = 0.125 * T.ppm;
        for (const dir of [0, 1]) for (let k = -12; k < 24; k++) { const o = k * P;
            const band = (off, w, col_, a) => { ctx.fillStyle = col(col_, a); if (dir) ctx.fillRect(o + off, -600, w, c.height + 1200); else ctx.fillRect(-600, o + off, c.width + 1200, w); };
            band(0, 0.045 * T.ppm, navy, 0.62); band(0.062 * T.ppm, 0.008 * T.ppm, cream, 0.6); band(0.094 * T.ppm, 0.005 * T.ppm, rust, 0.65); band(0.016 * T.ppm, 0.004 * T.ppm, '#6a9a78', 0.4); }
        // twill: fine diagonals; a brushed fuzz
        ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 1; for (let k = -c.height; k < c.width + c.height; k += 4) { ctx.beginPath(); ctx.moveTo(k, -600); ctx.lineTo(k - c.height - 1200, c.height + 600); ctx.stroke(); }
        const r = rngFrom(919); for (let k = 0; k < 9000; k++) { ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,240,0.07)' : 'rgba(0,0,0,0.07)'; ctx.fillRect(r() * c.width, r() * c.height, 1.5, 1.5); }
        ctx.restore(); };
    plaid(x, 0);
    // the sleeves are cut along their own length: the checks run with the sleeve
    for (const sd of [-1, 1]) { const poly = []; for (let k = 0; k <= SA_SH.sr; k++) poly.push(L.UV[L.id['s' + sd + 't' + k]]); for (let k = SA_SH.sr; k >= 0; k--) poly.push(L.UV[L.id['s' + sd + 'b' + k]]);
        x.save(); x.beginPath(); poly.forEach((q, i) => i ? x.lineTo(U(q[0]), V(q[1])) : x.moveTo(U(q[0]), V(q[1]))); x.closePath(); x.clip(); plaid(x, -sd * 0.42);
        // the cuff: a band at the sleeve's end, its checks across; a button; the seam above it
        const t6 = L.UV[L.id['s' + sd + 't' + (SA_SH.sr - 1)]], t7 = L.UV[L.id['s' + sd + 't' + SA_SH.sr]], b6 = L.UV[L.id['s' + sd + 'b' + (SA_SH.sr - 1)]], b7 = L.UV[L.id['s' + sd + 'b' + SA_SH.sr]];
        const cf = [[lerp(t6[0], t7[0], 0.25), lerp(t6[1], t7[1], 0.25)], t7, b7, [lerp(b6[0], b7[0], 0.25), lerp(b6[1], b7[1], 0.25)]];
        x.beginPath(); cf.forEach((q, i) => i ? x.lineTo(U(q[0]), V(q[1])) : x.moveTo(U(q[0]), V(q[1]))); x.closePath(); x.save(); x.clip(); plaid(x, -sd * 0.42 + Math.PI / 2); x.restore();
        x.strokeStyle = 'rgba(14,20,16,0.55)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(U(cf[0][0]), V(cf[0][1])); x.lineTo(U(cf[3][0]), V(cf[3][1])); x.stroke();
        const bq = [lerp(cf[1][0], cf[2][0], 0.3) * 0.5 + lerp(cf[0][0], cf[3][0], 0.3) * 0.5, lerp(cf[1][1], cf[2][1], 0.3) * 0.5 + lerp(cf[0][1], cf[3][1], 0.3) * 0.5];
        x.fillStyle = '#e8e0cc'; x.beginPath(); x.arc(U(bq[0]), V(bq[1]), 5, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,50,30,0.6)'; x.lineWidth = 1.2; x.stroke();
        x.restore(); }
    // the placket: a band down the centre front (its checks matched), its two stitch lines, the buttons
    { const a = U(-0.017), b = U(0.017); x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(a, V(0.06), b - a, V(0.7) - V(0.06));
      x.strokeStyle = 'rgba(16,22,18,0.6)'; x.lineWidth = 2.4; for (const q of [a, b]) { x.beginPath(); x.moveTo(q, V(0.06)); x.lineTo(q, V(0.72)); x.stroke(); }
      x.strokeStyle = 'rgba(230,220,190,0.35)'; x.lineWidth = 1.2; x.setLineDash([4, 3]); for (const q of [a + 4, b - 4]) { x.beginPath(); x.moveTo(q, V(0.06)); x.lineTo(q, V(0.72)); x.stroke(); } x.setLineDash([]);
      for (let k = 0; k < 7; k++) { const by = V(0.1 + k * 0.088), bx = U(0); x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.arc(bx + 1.5, by + 2, 7.5, 0, TAU); x.fill();
          x.fillStyle = '#ebe3cf'; x.beginPath(); x.arc(bx, by, 7, 0, TAU); x.fill(); x.fillStyle = 'rgba(80,70,50,0.6)'; for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { x.beginPath(); x.arc(bx + dx, by + dy, 1.1, 0, TAU); x.fill(); } } }
    // a chest pocket with a flap (the wearer's left), its checks matched a little off
    { const p0 = U(0.05), p1 = U(0.14), q0 = V(0.15), q1 = V(0.28); x.save(); x.beginPath(); x.moveTo(p0, q0); x.lineTo(p1, q0); x.lineTo(p1, q1 - 8); x.lineTo((p0 + p1) / 2, q1); x.lineTo(p0, q1 - 8); x.closePath(); x.clip(); x.translate(9, 6); plaid(x, 0); x.restore();
      x.strokeStyle = 'rgba(16,22,18,0.6)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(p0, q0); x.lineTo(p1, q0); x.lineTo(p1, q1 - 8); x.lineTo((p0 + p1) / 2, q1); x.lineTo(p0, q1 - 8); x.closePath(); x.stroke();
      x.beginPath(); x.moveTo(p0, q0 + 0.035 * T.ppm); x.lineTo(p1, q0 + 0.035 * T.ppm); x.stroke(); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(p0, q0 + 0.035 * T.ppm, p1 - p0, 5);
      x.fillStyle = '#ebe3cf'; x.beginPath(); x.arc((p0 + p1) / 2, q0 + 0.024 * T.ppm, 5, 0, TAU); x.fill(); }
    // the shoulder yoke seam and the hem's stitched edge
    x.strokeStyle = 'rgba(16,22,18,0.45)'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = lerp(-SA_SH.hw, SA_SH.hw, i / 20), v = 0.06 + 0.05 * Math.pow(Math.abs(u) / SA_SH.hw, 1.3); i ? x.lineTo(U(u), V(v)) : x.moveTo(U(u), V(v)); } x.stroke();
    x.strokeStyle = 'rgba(230,220,190,0.3)'; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(U(-0.3), V(SA_SH.len - 0.012)); x.lineTo(U(0.3), V(SA_SH.len - 0.012)); x.stroke(); x.setLineDash([]);
    SA_PLAID = c; return c;
}
// draw the shirt state through camera C. o.light: world direction toward the key (unit), o.fill: toward the fill;
// o.clip(ctx): optional clip; returns its screen bounding box
function saShirtDraw(ctx, C, st, Lt, o = {}) {
    const L = SA_SHL, p = st.p, n = L.n, T = SA_TEX, tex = o.tex || saPlaidTex();
    const S = new Array(n), Z = new Float64Array(n); for (let i = 0; i < n; i++) { const q = saP(C, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); S[i] = q; Z[i] = q[2]; }
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const q of S) { bx0 = Math.min(bx0, q[0]); by0 = Math.min(by0, q[1]); bx1 = Math.max(bx1, q[0]); by1 = Math.max(by1, q[1]); }
    const Lk = o.light || [0.3, 0.55, 0.78], Lf = o.fill || [0.55, 0.35, -0.76], cam = C.pos;
    const order = L.tris.map((T_, k) => ({ T: T_, z: (Z[T_.v[0]] + Z[T_.v[1]] + Z[T_.v[2]]) / 3, k })).sort((a, b) => b.z - a.z || a.k - b.k);
    const lay = pooled('saShirtA', W, H), lx = lay.getContext('2d'), shd = pooled('saShirtB', W, H), sx = shd.getContext('2d'), hil = pooled('saShirtC', W, H), hx = hil.getContext('2d');
    const M0 = ctx.getTransform(); for (const c_ of [lx, sx, hx]) c_.setTransform(M0);
    const ink = 'rgba(14,18,16,0.62)';
    for (const { T: tr } of order) {
        const [a, b, c] = tr.v, A = S[a], B = S[b], Cq = S[c];
        // the face's normal in the world (toward the camera = the front face we see)
        const ax = p[b * 3] - p[a * 3], ay = p[b * 3 + 1] - p[a * 3 + 1], az = p[b * 3 + 2] - p[a * 3 + 2], bxx = p[c * 3] - p[a * 3], byy = p[c * 3 + 1] - p[a * 3 + 1], bzz = p[c * 3 + 2] - p[a * 3 + 2];
        let nx = ay * bzz - az * byy, ny = az * bxx - ax * bzz, nz = ax * byy - ay * bxx; const nl = Math.hypot(nx, ny, nz) || 1e-9; nx /= nl; ny /= nl; nz /= nl;
        const vx = cam[0] - p[a * 3], vy = cam[1] - p[a * 3 + 1], vz = cam[2] - p[a * 3 + 2], facing = nx * vx + ny * vy + nz * vz; if (facing < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const back = (facing < 0) !== (o.flip || false);   // the inside of the shirt
        const dk = nx * Lk[0] + ny * Lk[1] + nz * Lk[2], df = nx * Lf[0] + ny * Lf[1] + nz * Lf[2];
        const light = 0.42 + 0.38 * Math.max(0, df) + 0.5 * Math.max(0, dk), dark = clamp(0.62 - light * 0.62 + (back ? 0.16 : 0), 0, 0.7), hi = Math.max(0, dk) * 0.22 + (back && dk < 0 ? 0.08 : 0);
        // the triangle, grown by half a pixel against seams
        const cx = (A[0] + B[0] + Cq[0]) / 3, cy = (A[1] + B[1] + Cq[1]) / 3, g = q => { const dx = q[0] - cx, dy = q[1] - cy, d = Math.hypot(dx, dy) || 1; return [q[0] + dx / d * 0.7, q[1] + dy / d * 0.7]; };
        const A2 = g(A), B2 = g(B), C2 = g(Cq), path = x_ => { x_.beginPath(); x_.moveTo(A2[0], A2[1]); x_.lineTo(B2[0], B2[1]); x_.lineTo(C2[0], C2[1]); x_.closePath(); };
        // affine: texture pixels -> screen
        const U = i => (L.UV[i][0] - T.u0) * T.ppm, V = i => (L.UV[i][1] - T.v0) * T.ppm;
        const du1 = U(b) - U(a), dv1 = V(b) - V(a), du2 = U(c) - U(a), dv2 = V(c) - V(a), det = du1 * dv2 - du2 * dv1;
        if (Math.abs(det) > 1e-6) { const dx1 = B[0] - A[0], dy1 = B[1] - A[1], dx2 = Cq[0] - A[0], dy2 = Cq[1] - A[1];
            const m11 = (dx1 * dv2 - dx2 * dv1) / det, m12 = (dx2 * du1 - dx1 * du2) / det, m21 = (dy1 * dv2 - dy2 * dv1) / det, m22 = (dy2 * du1 - dy1 * du2) / det;
            lx.save(); path(lx); lx.clip(); lx.transform(m11, m21, m12, m22, A[0] - m11 * U(a) - m12 * V(a), A[1] - m21 * U(a) - m22 * V(a)); lx.drawImage(tex, 0, 0); lx.restore();
            if (back) { lx.save(); path(lx); lx.fillStyle = 'rgba(20,30,24,0.28)'; lx.fill(); lx.restore(); } }
        // shade and light layers (painted in the same order: what is in front covers what is behind)
        path(sx); sx.fillStyle = `rgba(6,8,20,${dark.toFixed(3)})`; sx.fill();
        path(hx); hx.fillStyle = `rgba(255,${Math.round(214 + 20 * (1 - hi))},${Math.round(160 + 40 * (1 - hi))},${hi.toFixed(3)})`; hx.fill();
        // its border edges: the garment's outline
        const E = [[A, B], [B, Cq], [Cq, A]]; lx.strokeStyle = ink; lx.lineWidth = Math.max(1.2, (o.inkW || 2.2)); lx.lineCap = 'round';
        for (let k = 0; k < 3; k++) if (tr.e[k]) { lx.beginPath(); lx.moveTo(E[k][0][0], E[k][0][1]); lx.lineTo(E[k][1][0], E[k][1][1]); lx.stroke(); }
    }
    // the shading, softened into folds; then the light (screen) on the faces turned toward the key
    const pad = 40, bb = [Math.max(0, Math.floor(bx0 - pad)), Math.max(0, Math.floor(by0 - pad)), 0, 0]; bb[2] = Math.min(W, Math.ceil(bx1 + pad)) - bb[0]; bb[3] = Math.min(H, Math.ceil(by1 + pad)) - bb[1];
    if (bb[2] > 0 && bb[3] > 0) {
        const bl = Math.max(1.5, (o.soft ?? 5));
        lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-atop'; lx.filter = `blur(${bl}px)`; lx.drawImage(shd, bb[0], bb[1], bb[2], bb[3], bb[0], bb[1], bb[2], bb[3]);
        lx.globalCompositeOperation = 'source-atop'; lx.drawImage(hil, bb[0], bb[1], bb[2], bb[3], bb[0], bb[1], bb[2], bb[3]); lx.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.drawImage(lay, bb[0], bb[1], bb[2], bb[3], bb[0], bb[1], bb[2], bb[3]); ctx.restore(); }
    return { bb: [bx0, by0, bx1, by1], S };
}
function sbL3(a, c, k) { return [lerp(a[0], c[0], k), lerp(a[1], c[1], k), lerp(a[2], c[2], k)]; }
// the collar: the back of its stand showing as a band above the neckline, and the two points lying on the chest,
// built in the world from the neckline particles (so they move with the cloth)
function saShirtCollar(ctx, C, st, Lt, o = {}) {
    const L = SA_SHL, p = st.p, b = L.b, X = i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], Pp = q => saP(C, q[0], q[1], q[2]);
    const add = (a, c, k = 1) => [a[0] + c[0] * k, a[1] + c[1] * k, a[2] + c[2] * k], sub = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]], nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
    const N = [2, 3, 4, 5, 6].map(i => X(b(i, 0)));
    // one shared "up" for the stand (the average over the neckline: the cloth there is bunched by his grip, and
    // per-particle normals would make the band's edge saw-toothed)
    const up = nrm(N.reduce((a, q, k) => add(a, sub(q, X(b(2 + k, 1)))), [0, 0, 0])), hs = 0.024;
    const band = N.map((q, k) => add(q, up, hs * [0.8, 1.0, 1.08, 1.0, 0.8][k])), nl = N.map(Pp), bl = band.map(Pp);
    // the flannel, mapped at the cloth's own scale (screen px per metre at the neck / the texture's px per metre)
    const sc = Math.hypot(nl[4][0] - nl[0][0], nl[4][1] - nl[0][1]) / (Math.hypot(...sub(N[4], N[0])) || 1) / SA_TEX.ppm, pat = ctx.createPattern(saPlaidTex(), 'repeat');
    const plaid = (ang, ox, oy) => { const m = new DOMMatrix([sc * Math.cos(ang), sc * Math.sin(ang), -sc * Math.sin(ang), sc * Math.cos(ang), ox, oy]); pat.setTransform(m); return pat; };
    const curve = pts => { ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length - 1; k++) { const m = [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2]; ctx.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); } ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // the stand: the back of the collar, a band above the neckline (its inside, in shadow)
    ctx.beginPath(); curve(nl); ctx.lineTo(bl[4][0], bl[4][1]); curve(bl.slice().reverse()); ctx.closePath();
    ctx.fillStyle = plaid(0.04, nl[2][0], nl[2][1]); ctx.fill(); ctx.fillStyle = lg(ctx, 0, bl[2][1], 0, nl[2][1], [[0, 'rgba(10,16,24,0.2)'], [1, 'rgba(10,16,24,0.55)']]); ctx.fill();
    ctx.strokeStyle = 'rgba(12,16,14,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(220,240,210,0.22)'; ctx.lineWidth = 1.2; ctx.beginPath(); curve(bl); ctx.stroke();
    // the points: from the side of the neck and the centre front down onto the chest, a little apart at the tips,
    // bias-cut checks, a soft shadow under each and the fold line lit along its top
    for (const sd of [-1, 1]) { const iS = sd < 0 ? 0 : 4, iC = 2;
        const A = add(N[iC], up, hs * 0.35), B = add(N[iS], up, hs * 0.9), lo = sbL3(X(b(sd < 0 ? 3 : 5, 1)), X(b(sd < 0 ? 3 : 5, 2)), 0.5), T = add(lo, nrm(sub(lo, X(b(sd < 0 ? 3 : 5, 0)))), -0.004);
        const pa = Pp(A), pb = Pp(B), pt = Pp(T), pm = Pp(sbL3(A, T, 0.5)), pn = Pp(sbL3(B, T, 0.5));
        ctx.save(); ctx.filter = 'blur(3px)'; ctx.fillStyle = 'rgba(8,12,10,0.32)'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1] + 3); ctx.lineTo(pt[0] + 2, pt[1] + 6); ctx.lineTo(pb[0] + sd * 3, pb[1] + 5); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.beginPath(); ctx.moveTo(pb[0], pb[1]); ctx.quadraticCurveTo(pn[0] + sd * 2, pn[1], pt[0], pt[1]); ctx.quadraticCurveTo(pm[0], pm[1] - 1, pa[0], pa[1]); ctx.closePath();
        ctx.fillStyle = plaid(sd * 0.62, pb[0], pb[1]); ctx.fill();
        ctx.fillStyle = lg(ctx, pb[0], pb[1], pt[0], pt[1], [[0, 'rgba(10,16,24,0.38)'], [0.5, 'rgba(10,16,24,0.12)'], [1, 'rgba(255,230,190,0.08)']]); ctx.fill();
        ctx.strokeStyle = 'rgba(12,16,14,0.7)'; ctx.lineWidth = 1.7; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,236,200,0.28)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(lerp(pb[0], pa[0], 0.08), lerp(pb[1], pa[1], 0.08) + 1.5); ctx.lineTo(lerp(pa[0], pb[0], 0.08), lerp(pa[1], pb[1], 0.08) + 1.5); ctx.stroke(); }
    ctx.restore();
}


// ---------------------------------------------------------------- the heap: four rejected tops, dropped and crumpled
// the same cloth, simulated once (deterministic) from a held-up start: each falls onto the foot of the bed and folds
// over itself; each later one lands a little higher (the heap grows). Drawn by saBedroom (saHeapCloth) as a still pile.
const SA_CLOTH_TEX = {};
function saClothTex(kind, base) {
    const key = kind + base; if (SA_CLOTH_TEX[key]) return SA_CLOTH_TEX[key];
    const T = SA_TEX, c = mkCanvas(Math.round(T.w * T.ppm), Math.round(T.h * T.ppm)), x = c.getContext('2d'), L = SA_SHL, U = u => (u - T.u0) * T.ppm, V = v => (v - T.v0) * T.ppm, r = rngFrom(key.length * 131 + base.charCodeAt(1));
    x.fillStyle = base; x.fillRect(0, 0, c.width, c.height);
    if (kind === 'stripe') { x.fillStyle = '#2a3a5e'; for (let y = 0; y < c.height; y += 0.05 * T.ppm) x.fillRect(0, y, c.width, 0.018 * T.ppm); }
    if (kind === 'denim') { x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 1.2; for (let k = -c.height; k < c.width; k += 4) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + c.height, c.height); x.stroke(); } }
    // heather / jersey fuzz
    for (let k = 0; k < 14000; k++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)'; x.fillRect(r() * c.width, r() * c.height, 1.6, 1.6); }
    // ribbed cuffs and neckline, the hem's stitch
    x.strokeStyle = 'rgba(0,0,0,0.18)'; x.lineWidth = 2;
    for (const sd of [-1, 1]) { const t6 = L.UV[L.id['s' + sd + 't' + (SA_SH.sr - 1)]], t7 = L.UV[L.id['s' + sd + 't' + SA_SH.sr]], b7 = L.UV[L.id['s' + sd + 'b' + SA_SH.sr]];
        for (let k = 0; k <= 8; k++) { const f = k / 8; x.beginPath(); x.moveTo(U(lerp(t7[0], b7[0], f)), V(lerp(t7[1], b7[1], f))); x.lineTo(U(lerp(t6[0], b7[0], f * 0.6)), V(lerp(t6[1], b7[1], f * 0.6))); x.stroke(); } }
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = lerp(-0.09, 0.09, i / 20), v = 0.055 * (1 - Math.pow(Math.abs(u) / 0.09, 2)) + 0.02; i ? x.lineTo(U(u), V(v)) : x.moveTo(U(u), V(v)); } x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.18)'; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(U(-0.3), V(SA_SH.len - 0.015)); x.lineTo(U(0.3), V(SA_SH.len - 0.015)); x.stroke(); x.setLineDash([]);
    return (SA_CLOTH_TEX[key] = c);
}
// each: [kind, colour, centre x, z, facing angle, how it is folded {v: fold line (the hem flipped up over the body),
//   u: fold line across (folded in half lengthwise), sl: the sleeves thrown across the front}, crumple seed]
const SA_HEAP_ITEMS = [
    ['jersey', '#83858e', -1.3, 2.74, 0.35, { v: 0.34, sl: 1 }, 3],
    ['jersey', '#c39a46', -1.15, 2.6, -1.15, { u: 0.03, v: 0.4, sl: 1 }, 7],
    ['stripe', '#e4ddca', -1.26, 2.6, 2.05, { v: 0.3, sl: 1 }, 11],
    ['denim', '#5272a6', -1.18, 2.78, -2.6, { v: 0.36, sl: 1 }, 17],
];
// the heap's height above the duvet: a grid that each settled garment is splatted into, so the next one (and the
// thrown shirt) lands on top of it
const SA_HG = { x0: -1.95, z0: 2.1, n: 64, c: 0.02 };
let SA_HG_H = new Float64Array(SA_HG.n * SA_HG.n);
function saHeapGridAt(x, z) {
    const G = SA_HG, fx = (x - G.x0) / G.c, fz = (z - G.z0) / G.c, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= G.n - 1 || j >= G.n - 1) return 0;
    const u = fx - i, v = fz - j, h = (a, c) => SA_HG_H[c * G.n + a];
    return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
}
// the bed under the heap (its top 0.6, a rounded edge at the side x -0.86 and the foot z 2.16), a low mound of
// clothes under the visible ones, and the heap grid
function saBedTopY(x, z) {
    if (!(x > -1.92 && x < -0.86 && z > 2.16 && z < 4.42)) return 0;
    const ex = Math.min(x + 1.92, -0.86 - x, z - 2.16), k = clamp(ex / 0.08), dx = x - SA_HEAP.x - 0.02, dz = z - SA_HEAP.z - 0.04;
    return lerp(0.42, 0.6, Math.sqrt(k)) + 0.07 * Math.exp(-(dx * dx / 0.03 + dz * dz / 0.025)) * k + saHeapGridAt(x, z) * k;
}
function saHeapSim(k) {
    const [kind, c0, hx, hz, ang, fold, seed] = SA_HEAP_ITEMS[k], fwd = [Math.sin(ang), Math.cos(ang)], left = [Math.cos(ang), -Math.sin(ang)];
    const L = SA_SHL, r = rngFrom(seed * 977 + 13), ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], gOff = new Float64Array(L.n), ground = saBedTopY;
    const init = p => {
        for (let i = 0; i < L.n; i++) {
            let [u, v] = L.UV[i], lay = 0; const sleeve = i >= SA_SH.cols * SA_SH.rows, sd = Math.sign(u) || 1;
            if (fold.sl && sleeve) { u = 2 * sd * SA_SH.hw * 0.92 - u; v = v * 0.9 + 0.04; lay++; }
            if (fold.u != null && u > fold.u) { u = 2 * fold.u - u; lay++; }
            if (fold.v != null && v > fold.v) { v = 2 * fold.v - v; lay++; }
            const a = u * 0.8, b = (v - SA_SH.len * 0.42) * 0.8;
            const h = 0.03 * (0.5 + 0.5 * Math.sin(a * 19 + ph[0]) * Math.sin(b * 16 + ph[1])) + 0.016 * Math.sin(a * 37 + b * 29 + ph[2]) + 0.014 * Math.sin(a * 9 - b * 24 + ph[3]) + 0.01 * Math.sin(a * 47 - b * 13 + ph[0]);
            const x = hx + a * left[0] + b * fwd[0], z = hz + a * left[1] + b * fwd[1];
            gOff[i] = lay * 0.013; p[i * 3] = x; p[i * 3 + 1] = ground(x, z) + 0.012 + gOff[i] + h; p[i * 3 + 2] = z; } };
    return { id: 'heap' + k, t0: 0, dt: 1 / 150, tEnd: 0.7, init, gOff, fwd, left, iters: 5, damp: 0.985, air: 1, fric: 0.97, pins: () => [], ground, settle: { t: 0.25, damp: 0.93 } };
}
const SA_HEAP_ST = [];
// settle the garments one by one (once, at load: deterministic), each splatted into the grid for the next
(function saHeapBuild() {
    const G = SA_HG;
    for (let k = 0; k < SA_HEAP_ITEMS.length; k++) {
        const S = saHeapSim(k), st = saShirtInit(S); SA_SHIRT_MEMO[S.id] = st; SA_HEAP_ST[k] = saShirtAt(S, S.tEnd);
        const p = SA_HEAP_ST[k].p, add = new Float64Array(SA_HG_H);
        for (let i = 0; i < SA_SHL.n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x > -0.88) continue;
            const h = y - (saBedTopY(x, z) - saHeapGridAt(x, z)) + 0.01, ci = Math.round((x - G.x0) / G.c), cj = Math.round((z - G.z0) / G.c);
            for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= G.n || b >= G.n) continue;
                const d = Math.hypot(di, dj) * G.c, cand = h - (d / 0.07) * (d / 0.07) * 0.025; if (cand > add[b * G.n + a]) add[b * G.n + a] = cand; } }
        SA_HG_H = add; }
})();
function saHeapCloth(ctx, C, t) {
    for (let k = 0; k < SA_HEAP_ITEMS.length; k++) {
        const [kind, c0] = SA_HEAP_ITEMS[k];
        saShirtDraw(ctx, C, SA_HEAP_ST[k], LT_SA_ROOM, { tex: saClothTex(kind, c0), light: SA_SUN_TO, fill: [-0.2, 0.6, -0.77], soft: 3, inkW: 1.6 });
    }
}

// ---------------------------------------------------------------- shot 5 (5.2174-6.9565): the shirt
// He stands by the foot of his bed (window behind him: the sun rims his hair and shoulders), holding a green flannel
// up against his chest by its shoulders, checking it in the wardrobe mirror (off left of the lens). On the lead note
// (5.87) his eyes drop to it, the head follows; on 6.087 the doubt (brows up and in, the mouth pulled aside); the left
// hand lets go, the right swings it back across to his left shoulder (wind-up) and whips it out to his right: it
// leaves his hand at 6.335, opens in the air with its sleeves trailing, and the camera whips after it down onto the
// heap of rejected clothes on the bed, landing with it on the tom fill / clap (6.522). It slumps and settles; his arm
// swings back past the edge of frame; he lets his breath go.
const SA5 = { NX: -0.42, NZ: 2.05, rel: 6.335, land: 6.522, heap: [SA_HEAP.x, 0.0, SA_HEAP.z] };
// his body frame: bx toward his left (+X), by up, bz forward (toward the mirror, -Z)
const sa5W = (bx, by, bz) => [SA5.NX + bx, by, SA5.NZ - bz];
// the bed (x -1.9..-0.9, z 2.2..4.4, its duvet ~0.6 high) and the heap on its foot
function sa5Ground(x, z) { return saBedTopY(x, z); }
// where his hands are (world): the two shoulder pins while he holds it, the right one through the throw
function sa5Hands(t) {
    const B = SA_SHL, rest = i => { const [u, v] = B.UV[i]; return [u, 1.4 - v, 0.05 + B.ZO[i]]; };   // body-local [bx, by, bz]
    const c3 = rest(B.b(3, 0)), c5 = rest(B.b(5, 0)), l0 = rest(B.b(7, 5));
    // the right hand pinches the collar under his chin; the left lies flat on the shirt at his side, pressing it to him
    let R = [0, (c3[1] + c5[1]) / 2 - 0.004, 0.075], Lh = [l0[0] + 0.004, l0[1], 0.045];
    const lift = 0.016 * Math.sin(Math.PI * clamp((t - 5.28) / 0.34)), rock = 0.005 * Math.sin((t - 5.2) * 5.1), br = 0.004 * Math.sin(t * 1.9);
    // the look (5.87): he holds the collar out a little and tips it toward himself to see the shirt
    const out = easeInOut(clamp((t - 5.86) / 0.2), 2), doubt = Math.sin(Math.PI * clamp((t - 6.09) / 0.16)) * 0.6;
    R = [R[0] + rock * 0.4, R[1] + lift + br - 0.02 * out - 0.01 * doubt, R[2] + 0.06 * out];
    Lh = [Lh[0] + rock * 0.3 + 0.02 * out, Lh[1] + lift * 0.5 + br + 0.03 * out, Lh[2] + 0.05 * out];
    // the left hand lets go (6.15); the right swings it back across to his left shoulder, then whips it out
    const relL = 6.15, w0 = 6.16, w1 = 6.27, th1 = SA5.rel;
    let Lfree = t >= relL, Rfree = t >= th1, cw = 0.046;
    if (t >= w0) { const k = easeInOut(clamp((t - w0) / (w1 - w0)), 2), wind = [0.16, 1.42, 0.17]; cw = lerp(0.046, 0.028, k);
        R = [lerp(R[0], wind[0], k), lerp(R[1], wind[1], k) + 0.03 * Math.sin(Math.PI * k), lerp(R[2], wind[2], k)];
        if (t >= w1) { const u = clamp((t - w1) / (th1 - w1)), e = u * u * (3 - 2 * u) * 0.35 + u * u * 0.65;   // accelerating through the release
            const thr = [-0.31, 1.3, 0.05]; R = [lerp(wind[0], thr[0], e), lerp(wind[1], thr[1], e) + 0.05 * Math.sin(Math.PI * e), lerp(wind[2], thr[2], e)]; } }
    return { R: sa5W(...R), L: sa5W(...Lh), Rfree, Lfree, Rl: R, Ll: Lh, cw };
}
// V3: where the shirt comes to lie (world): the shoulders on the front of the heap, the body sloping down toward the
// side of the bed and the hem past its edge (so it drapes over it once the steering lets go), the sleeves spread and
// following loosely (they lag and flop down after the body); laid a little gathered so it buckles into folds, with a
// soft crumple, its middle billowing on the air under it until it touches down (the edges land first)
const S3A_LAY = (() => {
    const L = SA_SHL, B = SA_SH, n = L.n, D = [0.5, -0.866], A = [0.866, 0.5], S0 = [-1.2, 2.85], base = new Float64Array(n * 3), bel = new Float64Array(n), wi = new Float64Array(n), dl = new Float64Array(n), dw = new Float64Array(n), ov = new Float64Array(n), cen = [0, 0, 0];
    for (let i = 0; i < n; i++) { let [u, v] = L.UV[i]; const sl = i >= B.cols * B.rows, sd = Math.sign(u) || 1;
        // the right sleeve (toward the bed's edge) flung out sideways, its cuff past the edge; the left one down along the
        // body, bent a little at the elbow
        if (sl) { const R = L.UV[L.id['s' + sd + 't0']], du = u - R[0], dv = v - R[1], f = Math.hypot(du, dv) / B.sl, th = sd > 0 ? -0.15 - 0.1 * f : -0.35 * f * f;
            u = R[0] + du * Math.cos(th) - dv * Math.sin(th); v = R[1] + du * Math.sin(th) + dv * Math.cos(th); }
        const uu = u * 0.95, vv = v * 0.96, z = S0[1] + vv * D[1] + uu * A[1], cr = 0.018 * Math.sin(u * 23 + v * 9 + 1.3) * Math.sin(v * 17 - u * 7) + 0.01 * Math.sin(u * 41 - v * 33);
        let x = S0[0] + vv * D[0] + uu * A[0], y = saBedTopY(Math.min(x, -0.875), Math.max(z, 2.175)) + 0.022 + cr;
        base[i * 3] = x; base[i * 3 + 1] = y; base[i * 3 + 2] = z; ov[i] = Math.max(0, x + 0.875);
        bel[i] = Math.exp(-(u * u / 0.012 + (v - 0.3) * (v - 0.3) / 0.03)); wi[i] = sl ? (sd < 0 ? 0.6 : 0.55) : 1; dl[i] = sl && sd > 0 ? 0.07 * Math.hypot(L.UV[i][0] - L.UV[L.id['s1t0']][0], L.UV[i][1] - L.UV[L.id['s1t0']][1]) / B.sl : 0; dw[i] = dl[i] + (ov[i] > 0 ? 0.15 : 0); for (let c = 0; c < 3; c++) cen[c] += base[i * 3 + c] / n; }
    const tl = SA5.land, ta = tl - 0.035, vd = 1.3, P = new Float64Array(n * 3), VY = new Float64Array(n);
    return { kp: 1600, kd: 80, wi, dl, dw, cen, c: [-1.1, 2.6],
        w: (t, i) => smooth(clamp((t - dl[i] - 6.34) / 0.1)) * (1 - smooth(clamp((t - dw[i] - tl + 0.01) / 0.04))),
        at: t => { const b = 0.06 * clamp((ta - t) / 0.12);
            for (let i = 0; i < n; i++) { const h = vd * Math.max(0, ta + dl[i] - t); P[i * 3] = base[i * 3]; P[i * 3 + 1] = base[i * 3 + 1] + h + b * bel[i]; P[i * 3 + 2] = base[i * 3 + 2]; VY[i] = t < ta + dl[i] ? -vd : 0;
                // what lies past the bed's side tips over the edge once it is down and hangs against it
                if (ov[i] > 0) { const hg = easeIn(clamp((t - tl - dl[i] + 0.01) / 0.15), 1.6); P[i * 3] = lerp(P[i * 3], -0.852 + 0.02 * ov[i], hg); P[i * 3 + 1] -= 0.95 * ov[i] * hg; } }
            return { p: P, vy: VY }; } };
})();
// the duvet gives under it and springs back a little (the shirt's secondary bounce); the bed's side and foot are walls
// (what hangs over the edge stays outside them instead of popping up onto the top)
function s3aGround5(x, z, t) {
    const u = t - SA5.land; if (!(u > 0)) return saBedTopY(x, z);
    const dx = x - S3A_LAY.c[0], dz = z - S3A_LAY.c[1];
    return saBedTopY(x, z) - 0.018 * Math.exp(-u / 0.1) * Math.sin(TAU * Math.min(u, 0.34) / 0.17) * Math.exp(-(dx * dx + dz * dz) / 0.09);
}
function s3aBedWalls(p, q, j) {
    const x = p[j], y = p[j + 1], z = p[j + 2];
    if (!(x > -1.92 && x < -0.86 && z > 2.16 && z < 4.42) || y > saBedTopY(x, z) - 0.015) return;
    const dS = -0.86 - x, dF = z - 2.16; if (Math.min(dS, dF) > 0.07) return;
    if (dS < dF) { p[j] = -0.856; q[j] = lerp(q[j], p[j], 0.8); } else { p[j + 2] = 2.156; q[j + 2] = lerp(q[j + 2], p[j + 2], 0.8); }
}
const SA5_SIM = { id: 'sa5', t0: 4.1, dt: 1 / 180, tEnd: 7.0, origin: sa5W(0, 1.4, -0.05), fwd: [0, -1], left: [1, 0], iters: 5, damp: 0.995, air: 1, fric: 0.85,
    pins: t => { const h = sa5Hands(t), out = []; if (!h.Rfree) { out.push([SA_SHL.b(3, 0), [h.R[0] - h.cw, h.R[1], h.R[2]]]); out.push([SA_SHL.b(5, 0), [h.R[0] + h.cw, h.R[1], h.R[2]]]); }
        if (!h.Lfree) out.push([SA_SHL.b(7, 5), h.L]); return out; },
    guide: { t0: SA5.rel, t1: SA5.land, T: S3A_LAY.cen, k: 0.9 }, lay: S3A_LAY, settle: { t: SA5.land, damp: 0.992, t2: 6.74, damp2: 0.972 },
    ground: s3aGround5, collide: s3aBedWalls, stick: t => 0.92 * smooth(clamp((t - SA5.land - 0.03) / 0.12)), bendK: t => 1 - 0.7 * smooth(clamp((t - SA5.land) / 0.1)),
    body: t => t < 6.15 ? { o: sa5W(0, 0, -0.03), rx: 0.165, rz: 0.1, yMin: 0.86, yMax: 1.36 } : null };

// ---------------------------------------------------------------- arms that hold things
// an arm whose hand grips a given screen point: the hand is posed (o.hand, o.handRot), its grip point (the pinch of
// thumb and index, or the middle of a closed hand) found on a scratch canvas, and the wrist placed so that the grip
// lands on the target. o.elbow is required (it fixes the forearm's direction).
function saGripArm(ctx, sk, grip, s, sd, P, Lt, o) {
    const ho = Object.assign({ pose: 'relaxed', size: P.child ? 0.78 : (P.female ? 1 : 1.08) }, o.hand || {}), el = o.elbow;
    let rot = o.handRot; if (rot === undefined) rot = Math.atan2(grip[1] - el[1], grip[0] - el[0]) + Math.PI / 2;
    const sc = pooled('saGripScr', 8, 8).getContext('2d'), h = cvHand2(sc, 0, 0, s, rot, sd, P.skin, Lt, ho), g = o.gripAt === 'palm' ? h.palm : o.gripAt === 'knuckles' ? [h.knuckles.reduce((a, q) => a + q[0], 0) / 4, h.knuckles.reduce((a, q) => a + q[1], 0) / 4] : h.pinch;
    const hc = [grip[0] - g[0], grip[1] - g[1]], fx = hc[0] - el[0], fy = hc[1] - el[1], fl = Math.hypot(fx, fy) || 1;
    const wr = [hc[0] - fx / fl * 6 * s, hc[1] - fy / fl * 6 * s];
    return cvArm2(ctx, sk[0], sk[1], wr[0], wr[1], s, sd, P, Lt, Object.assign({ kind: 'teen' }, o, { hand: ho, handRot: rot }));
}
// a clip around a forearm and hand (elbow -> grip, widened), for drawing the part of an arm that is in front of cloth
function saForearmClip(ctx, el, sk, grip, s, wE = 120, wH = 150, up = 0.4) {
    const a = up >= 0 ? [lerp(el[0], sk[0], up), lerp(el[1], sk[1], up)] : [lerp(el[0], grip[0], -up), lerp(el[1], grip[1], -up)], dx = grip[0] - a[0], dy = grip[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const Q = [[a[0] + nx * wE * s, a[1] + ny * wE * s], [grip[0] + nx * wH * s + dx / d * 60 * s, grip[1] + ny * wH * s + dy / d * 60 * s], [grip[0] - nx * wH * s + dx / d * 60 * s, grip[1] - ny * wH * s + dy / d * 60 * s], [a[0] - nx * wE * s, a[1] - ny * wE * s]];
    ctx.beginPath(); Q.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    // the circle round the hand wound the same way as the quad (with the nonzero rule, opposite windings would cut
    // their overlap, the hand itself, out of the clip)
    let ar = 0; for (let i = 0; i < 4; i++) { const p0 = Q[i], p1 = Q[(i + 1) % 4]; ar += p0[0] * p1[1] - p1[0] * p0[1]; }
    ctx.moveTo(grip[0] + 190 * s, grip[1]); ctx.arc(grip[0], grip[1], 190 * s, 0, TAU, ar < 0);
}

// ---------------------------------------------------------------- shot 5 itself
const LT_SA5 = { x: 0.5, key: '#ffe2bc', amb: '#3e2c3a', rim: '#ffd08a', rimK: 1.5, k: 1 };
const SA5_SUN = SA_SUN_TO;   // toward the sun (through the window behind him)
function sa5Cam(t) {
    // from his front right (the window behind him): a slow push in; then the whip after the shirt (6.29-6.51): the camera
    // swings and steps to its left as it turns, so that he leaves the frame and the lens lands on the heap at the foot of
    // the bed with the shirt (a touch of overshoot, then it settles and drifts)
    const u = easeInOut(clamp((t - 5.2174) / 1.1), 2), w = clamp((t - 6.29) / 0.22), wk = w < 1 ? easeInOut(w, 2.4) : 1, ok = clamp((t - 6.51) / 0.32), os = 0.04 * Math.sin(ok * Math.PI) * (1 - ok), dr = clamp((t - 6.51) / 0.45);
    const p0 = [lerp(-0.6, -0.64, u), 1.42, lerp(1.12, 1.19, u)], p1 = [-0.99 - 0.02 * dr, 1.36, 1.44 + 0.03 * dr], pos = [lerp(p0[0], p1[0], wk), lerp(p0[1], p1[1], wk), lerp(p0[2], p1[2], wk)];
    const aim0 = [SA5.NX - 0.02, 1.42, SA5.NZ], aim1 = [SA_HEAP.x + 0.02, 0.93, SA_HEAP.z + 0.1], aim = [lerp(aim0[0], aim1[0], wk), lerp(aim0[1], aim1[1], wk), lerp(aim0[2], aim1[2], wk)];
    const yaw = Math.atan2(aim[0] - pos[0], aim[2] - pos[2]), pitch = Math.atan2(aim[1] - pos[1], Math.hypot(aim[0] - pos[0], aim[2] - pos[2]));
    return saCam({ pos, yaw: yaw - os, pitch: pitch - os * 0.5, f: lerp(1500, 1360, wk), cy: lerp(1240, 1120, wk) });
}
// his hands, world: the shirt's pins while he holds it; after the release the right hand follows through and falls
// to his side; the left drops when it lets go
function sa5ArmPath(t) {
    const h = sa5Hands(t); let R = h.Rl, Lh = h.Ll;
    if (t > SA5.rel) { const f = easeOut(clamp((t - SA5.rel) / 0.07), 2), d = easeInOut(clamp((t - SA5.rel - 0.06) / 0.3), 2), sw = 0.03 * Math.sin(clamp((t - 6.6) / 0.35) * Math.PI * 2) * (1 - clamp((t - 6.6) / 0.35));
        const thr = [-0.31, 1.3, 0.05], ft = [-0.22, 1.1, 0.08], rest = [-0.19, 0.86, 0.02];
        R = [lerp(lerp(thr[0], ft[0], f), rest[0], d) + sw, lerp(lerp(thr[1], ft[1], f), rest[1], d), lerp(lerp(thr[2], ft[2], f), rest[2], d)]; }
    if (h.Lfree) { const d = easeInOut(clamp((t - 6.15) / 0.3), 2), sw = 0.025 * Math.sin(clamp((t - 6.4) / 0.4) * Math.PI * 2) * (1 - clamp((t - 6.4) / 0.4)), rest = [0.26, 0.86, 0.02];
        Lh = [lerp(Lh[0], rest[0], d) + sw, lerp(Lh[1], rest[1], d), lerp(Lh[2], rest[2], d)]; }
    return { R: sa5W(...R), L: sa5W(...Lh), Rl: R, Ll: Lh, Rfree: h.Rfree, Lfree: h.Lfree };
}
shot(5.2174, 6.9565, (ctx, lt, t) => {
    const C = sa5Cam(t), Lt = LT_SA5, P = SA_NOAH_TEE;
    // the room (soft: the lens is focused on him; it sharpens a little as the camera finds the heap)
    const wk = clamp((t - 6.3) / 0.2);
    saBlurLayer(ctx, 'bed5', lerp(2.6, 1.2, wk), x => saBedroom(x, C, t, {}));
    const st = saShirtAt(SA5_SIM, t);
    // his acting
    const g = saGaze(t, [[5.2, -0.12, 0.03], [5.38, -0.22, 0.12], [5.55, -0.06, -0.02], [5.7, -0.2, 0.14], [5.87, -0.08, 2.3], [6.0, 0.14, 2.15], [6.087, -0.16, 1.9], [6.16, -0.3, 0.1], [6.26, -0.55, 0.22], [6.33, -0.8, 0.32], [6.46, -0.72, 0.4], [6.7, -0.6, 0.45]]);
    const down = easeInOut(clamp((t - 5.93) / 0.16), 2) * (1 - easeInOut(clamp((t - 6.14) / 0.12), 2)), doubt = easeInOut(clamp((t - 6.087) / 0.1), 2) * (1 - easeInOut(clamp((t - 6.17) / 0.1), 2));
    const wind = easeInOut(clamp((t - 6.16) / 0.11), 2) * (1 - easeInOut(clamp((t - 6.27) / 0.07), 2)), thr = easeOut(clamp((t - 6.27) / 0.08), 2) * (1 - easeInOut(clamp((t - 6.5) / 0.35), 2));
    const exh = Math.sin(Math.PI * clamp((t - 6.48) / 0.45)), mic = 0.012 * Math.sin(t * 7.3) + 0.008 * Math.sin(t * 11.1);
    const ex = { still: true, lookX: g[0] + mic, lookY: g[1] + mic * 0.6, open: 1 - 0.52 * clamp((g[1] - 0.2) / 2), blink: saBlink(t, [5.47, 6.165, 6.66]),
        pitch: 0.04 + 0.24 * down + 0.06 * doubt - 0.04 * wind + 0.08 * thr, yaw: 0.06 * wind - 0.16 * thr, bodyYaw: 0.14 * wind - 0.2 * thr, roll: 0.03 * doubt - 0.03 * wind + 0.02 * thr,
        browIn: 0.42 + 0.3 * doubt + 0.15 * wind, browUp: 0.22 + 0.28 * doubt - 0.15 * wind + 0.15 * exh, browAsym: 0.45 * doubt, browDown: 0.18 * wind, fearBrow: 0.15 * doubt,
        asym: 0.85 * doubt, press: 0.3 + 0.3 * doubt + 0.35 * wind, frown: 0.28 * doubt, squint: 0.12 * wind, jaw: 0.1 * exh, shut: exh > 0.2 ? 0 : 1,
        shoulders: 0.3 + 0.1 * wind - 0.32 * exh, breath: saBreath(t) + 0.9 * exh, neck: 0 };
    // the shirt is in front of him until it flies past him
    let cz = 0; for (let i = 0; i < SA_SHL.n; i++) cz += saToCam(C, st.p[i * 3], st.p[i * 3 + 1], st.p[i * 3 + 2])[2]; cz /= SA_SHL.n;
    const headZ = saToCam(C, SA5.NX, 1.6, SA5.NZ)[2], behind = cz > headZ + 0.06;
    const shirtO = { light: SA5_SUN, fill: [-0.25, 0.45, -0.86], soft: 5 };
    const drawShirt = () => { saShirtDraw(ctx, C, st, Lt, shirtO); if (t < SA5.rel + 0.02) saShirtCollar(ctx, C, st, Lt); };
    if (behind) drawShirt();
    // he (and the shirt while it is in front of him) goes soft once the lens racks to the heap
    const figAll = x => { const c0 = ctx; ctx = x;
    const r = saNoahAt(ctx, C, SA5.NX, 1.6, SA5.NZ, Math.PI, ex, Lt, t, { P, arms: { L: false, R: false } });
    if (!r) { ctx = c0; return; }
    const { hp, s, e } = r, A = sa5ArmPath(t), pR = saP(C, ...A.R), pL = saP(C, ...A.L);
    const skR = cv2Socket(hp[0], hp[1], s, P, e, {}, -1), skL = cv2Socket(hp[0], hp[1], s, P, e, {}, 1);
    // holding it: the right hand pinches the collar under his chin (the forearm across the shirt, the elbow by his ribs),
    // the left lies flat on it at his side; the left lets go (6.15) and drops; the right swings it back across to his
    // left shoulder (6.16-6.27) and throws (6.335)
    const elR0 = [skR[0] + 30 * s, skR[1] + 440 * s], elL0 = [skL[0] + 95 * s, skL[1] + 455 * s];
    let RA = null, LA = null, clipR = null, clipL = null;
    const armR = () => {
        if (t < 6.16) { clipR = [elR0, skR, pR]; return saGripArm(ctx, skR, [pR[0], pR[1]], s, -1, P, Lt, { sleeve: 'tee', col: P.topCol, elbow: elR0, hand: { poseA: 'hold', poseB: 'fist', k: 0.35, roll: 0.25, pitch: -0.35 }, gripAt: 'knuckles' }); }
        if (t < 6.27) { const k = smooth(clamp((t - 6.16) / 0.11)), el = [lerp(elR0[0], pR[0] - 80 * s, k), lerp(elR0[1], pR[1] + 320 * s, k)]; clipR = [el, skR, pR];
            return saGripArm(ctx, skR, [pR[0], pR[1]], s, -1, P, Lt, { sleeve: 'tee', col: P.topCol, elbow: el, hand: { poseA: 'hold', poseB: 'fist', k: 0.35 + 0.3 * k, roll: 0.25, pitch: lerp(-0.35, 0, k) }, gripAt: 'knuckles' }); }
        if (t < SA5.rel) { const k = smooth(clamp((t - 6.27) / (SA5.rel - 6.27))), el0 = [pR[0] - 80 * s, pR[1] + 320 * s], el1 = cv2Ik(skR[0], skR[1], pR[0], pR[1], 545 * s, 470 * s, 1);
            return saGripArm(ctx, skR, [pR[0], pR[1]], s, -1, P, Lt, { sleeve: 'tee', col: P.topCol, elbow: [lerp(el0[0], el1[0], k), lerp(el0[1], el1[1], k)], hand: { poseA: 'hold', poseB: 'fist', k: 0.65, roll: lerp(0.25, 0.9, k) }, gripAt: 'knuckles' }); }
        const d = clamp((t - SA5.rel - 0.05) / 0.3);
        return cvArm2(ctx, skR[0], skR[1], pR[0], pR[1], s, -1, P, Lt, { sleeve: 'tee', col: P.topCol, kind: 'teen', bend: 1, hand: { poseA: 'open', poseB: 'relaxed', k: smooth(d), roll: lerp(0.9, 0.3, d) } }); };
    const armL = () => {
        if (!A.Lfree) { clipL = [elL0, skL, pL]; return saGripArm(ctx, skL, [pL[0], pL[1]], s, 1, P, Lt, { sleeve: 'tee', col: P.topCol, elbow: elL0, hand: { poseA: 'flat', poseB: 'drape', k: 0.5, roll: 0.12 }, handRot: Math.PI + 0.75, gripAt: 'palm' }); }
        const d = easeIn(clamp((t - 6.15) / 0.24), 1.6), rest = [skL[0] + 40 * s, skL[1] + 520 * s], el = [lerp(elL0[0], rest[0], d), lerp(elL0[1], rest[1], d)];
        return cvArm2(ctx, skL[0], skL[1], pL[0], pL[1], s, 1, P, Lt, { sleeve: 'tee', col: P.topCol, kind: 'teen', elbow: el, hand: { poseA: 'drape', poseB: 'relaxed', k: smooth(d * 1.4), roll: 0.2 } }); };
    {
        if (t < 6.27) {
            LA = armL(); RA = armR(); if (!behind) drawShirt();
            // the forearms and hands are in front of the cloth: drawn again through a clip round each (from the elbow on)
            for (const [cl, fn] of [[clipL, armL], [clipR, armR]]) if (cl) { ctx.save(); saForearmClip(ctx, cl[0], cl[1], cl[2], s, 110, 200, -0.1); ctx.clip(); fn(); ctx.restore(); }
        } else { armL(); if (!behind) drawShirt(); armR(); }
    }
    ctx = c0; };
    saBlurLayer(ctx, 'fig5', 3.4 * smooth(clamp((t - 6.36) / 0.16)), figAll);
    // the whip: motion blur along the camera's swing
    if (t > 6.29 && t < 6.62) { const C2 = sa5Cam(t - 1 / 120), q1 = saP(C, -1.0, 0.9, 2.5), q0 = saP(C2, -1.0, 0.9, 2.5), dx = (q1[0] - q0[0]) * 0.9, dy = (q1[1] - q0[1]) * 0.9;
        if (Math.hypot(dx, dy) > 3) { const cp = pooled('sa5Smear', W, H), cx = cp.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.drawImage(ctx.canvas, 0, 0);
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); smear(ctx, cp, dx, dy, 9); ctx.restore(); } }
}, { post: { grade: SA_GRADE.home, vig: 0.9, grain: 0.06 } });

// ================================================================ the mirror (shots 6-9a) and his own face (9b)
// The mirror POV: the camera stands in the wardrobe mirror and the frame is flipped (a real reflection: the mole is
// on the other side, the posters read backwards); the room behind him soft (the lens is on his face); the window
// behind him rims his hair and shoulders and blooms round his silhouette; the oak frame, the glass's sheen and
// smudges and a photo strip tucked into the frame are on the glass side (not flipped). His arms are the torso's own
// (so the dropped shoulders and caps are right), aimed by where each hand grips (saGripSpec); a soft contact shadow
// under each hand that touches his clothes. Faces are acted by hand: planned saccades and blinks (still: true).
const LT_SA_MIR = { x: -0.45, key: '#ffe2bc', amb: '#3c2a34', rim: '#ffcf86', rimK: 1.75, k: 1 };
function saMirCam(cam) { return saCam(Object.assign({ pos: [0.62, 1.5, 0.04], yaw: 0, pitch: -0.24, f: 1450 }, cam || {})); }
// keyed values: keys [[t, v0, v1, ...], ...] -> the values at t (smoothstep between keys, held outside)
function sbKey(t, keys) {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i], k = smooth((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); }
    return keys[keys.length - 1].slice(1);
}
const sbAvg = a => [a.reduce((q, p) => q + p[0], 0) / a.length, a.reduce((q, p) => q + p[1], 0) / a.length];
// the hand drawn by the arm (o.handFn) with a soft shadow on the cloth under it first; sl: the arm's own scale (1 in
// the torso's local space, the face scale in shot space); sh.a the shadow's strength
function saHandSh(rot, sd, P, Lt, ho, sl, sh = {}) {
    return (c, a) => {
        const hx = a.wx + a.fwdx * 6 * sl, hy = a.wy + a.fwdy * 6 * sl;
        if (sh.a > 0.01) { const M = c.getTransform(), k = Math.hypot(M.a, M.b) * sl, cx = hx + a.fwdx * 52 * sl + (sh.dx ?? 12) * sl, cy = hy + a.fwdy * 52 * sl + (sh.dy ?? 18) * sl;
            c.save(); c.filter = `blur(${Math.max(2, 10 * k).toFixed(1)}px)`; c.fillStyle = `rgba(34,16,10,${sh.a.toFixed(3)})`; c.beginPath(); c.ellipse(cx, cy, 64 * sl, 44 * sl, Math.atan2(a.fwdy, a.fwdx), 0, TAU); c.fill(); c.restore(); }
        return cvHand2(c, hx, hy, sl, rot, sd, P.skin, Lt, ho);
    };
}
// an arm spec for the torso (shot space): the hand's grip point (pinch / palm / knuckles / tips) on grip, the elbow at el
function saGripSpec(grip, el, s, sd, P, Lt, hand, rot, at) {
    const ho = Object.assign({ pose: 'relaxed', child: P.child, size: P.child ? 0.78 : (P.female ? 1 : 1.08) }, hand || {});
    if (ho.poseA) delete ho.pose;
    if (rot === undefined) rot = Math.atan2(grip[1] - el[1], grip[0] - el[0]) + Math.PI / 2;
    const sc = pooled('saGripScr', 8, 8).getContext('2d'), h = cvHand2(sc, 0, 0, s, rot, sd, P.skin, Lt, ho);
    const g = at === 'palm' ? h.palm : at === 'knuckles' ? sbAvg(h.knuckles) : at === 'tips' ? sbAvg(h.tips) : h.pinch;
    const hc = [grip[0] - g[0], grip[1] - g[1]], fx = hc[0] - el[0], fy = hc[1] - el[1], fl = Math.hypot(fx, fy) || 1;
    return { w: [hc[0] - fx / fl * 6 * s, hc[1] - fy / fl * 6 * s], elbow: el, hand: ho, handRot: rot };
}
// one of his arms in the mirror, in face units from the eye point (hp, s): u 0 hanging by his thigh, 1 gripping g
// (elbow el, hand options h, finger direction rot, grip point at); sh: the contact shadow's strength once it touches
function saMirArm(hp, s, sd, P, Lt, u, g, el, h, rot, at, sh = 0.26, extra = {}) {
    const F = (x, y) => [hp[0] + x * s, hp[1] + y * s];
    const sp = saGripSpec(F(g[0], g[1]), F(el[0], el[1]), s, sd, P, Lt, h, rot, at);
    if (u < 0.999) { const rest = F(sd * 300, 1430), rel = F(sd * 290, 965), uu = smooth(u);
        sp.w = [lerp(rest[0], sp.w[0], uu), lerp(rest[1], sp.w[1], uu)]; sp.elbow = [lerp(rel[0], sp.elbow[0], uu), lerp(rel[1], sp.elbow[1], uu)];
        const nat = Math.atan2(sp.w[1] - sp.elbow[1], sp.w[0] - sp.elbow[0]) + Math.PI / 2; let d = sp.handRot - nat; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; sp.handRot = nat + d * uu;
        const tgt = sp.hand; sp.hand = Object.assign({}, tgt, { roll: lerp(1.35, tgt.roll ?? 0.3, uu) }); delete sp.hand.pose; delete sp.hand.poseA; delete sp.hand.poseB;
        sp.hand.poseA = 'relaxed'; sp.hand.poseB = tgt.poseA ? tgt.poseB : (tgt.pose || 'relaxed'); sp.hand.k = uu * (tgt.poseA ? tgt.k ?? 1 : 1); }
    // the torso draws it with s = 1 in its own space
    sp.handFn = saHandSh(sp.handRot, sd, P, Lt, sp.hand, 1, { a: sh * clamp((u - 0.75) / 0.25) });
    return Object.assign(sp, extra);
}
// the frame of the wardrobe mirror (on the glass: not flipped), its glass, a photo strip tucked in on the right
const SA_MIRFRAME = {};
function saMirrorFrame(ctx, t, o = {}) {
    const fw = 48, top = 56;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // the glass: the sheen bands of the window across it, a few soft smudges, the edges darker (the glass's thickness)
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(255,248,236,0.055)'; ctx.beginPath(); ctx.moveTo(150, top); ctx.lineTo(430, top); ctx.lineTo(fw, 830); ctx.lineTo(fw, 470); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,236,0.035)'; ctx.beginPath(); ctx.moveTo(500, top); ctx.lineTo(560, top); ctx.lineTo(fw, 1040); ctx.lineTo(fw, 950); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,236,0.03)'; ctx.beginPath(); ctx.moveTo(W - fw, 1180); ctx.lineTo(W - fw, 1300); ctx.lineTo(760, H); ctx.lineTo(690, H); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const r = rngFrom(733); for (let k = 0; k < 7; k++) { const x = lerp(120, W - 140, r()), y = lerp(180, H - 200, r()), rr = 40 + 90 * r();
        ctx.fillStyle = rg(ctx, x, y, 2, rr, [[0, 'rgba(255,250,240,0.035)'], [1, 'rgba(255,250,240,0)']]); ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    ctx.fillStyle = lg(ctx, fw, 0, fw + 70, 0, [[0, 'rgba(24,14,8,0.42)'], [1, 'rgba(24,14,8,0)']]); ctx.fillRect(fw, 0, 70, H);
    ctx.fillStyle = lg(ctx, W - fw - 70, 0, W - fw, 0, [[0, 'rgba(24,14,8,0)'], [1, 'rgba(24,14,8,0.42)']]); ctx.fillRect(W - fw - 70, 0, 70, H);
    ctx.fillStyle = lg(ctx, 0, top, 0, top + 60, [[0, 'rgba(24,14,8,0.4)'], [1, 'rgba(24,14,8,0)']]); ctx.fillRect(0, top, W, 60);
    // the glass bevel: a thin cool strip inside the frame (the refraction of the frame's edge)
    ctx.fillStyle = 'rgba(200,220,210,0.18)'; ctx.fillRect(fw, top, 6, H - top); ctx.fillRect(W - fw - 6, top, 6, H - top); ctx.fillRect(fw, top, W - 2 * fw, 6);
    // the oak: stiles and the top rail, mitred, with grain; lit from the window side (screen right) on the inner edges
    if (!SA_MIRFRAME.wood) { const c = mkCanvas(64, 512), x = c.getContext('2d'), rr = rngFrom(919);
        x.fillStyle = '#7c5836'; x.fillRect(0, 0, 64, 512);
        for (let k = 0; k < 26; k++) { const x0 = rr() * 64, a = 0.05 + rr() * 0.1; x.strokeStyle = rr() < 0.5 ? `rgba(60,36,18,${a})` : `rgba(170,128,84,${a})`; x.lineWidth = 0.8 + rr() * 2.2; x.beginPath(); x.moveTo(x0, 0);
            for (let y = 0; y <= 512; y += 16) x.lineTo(x0 + 3 * Math.sin(y * 0.02 + k) + 1.5 * Math.sin(y * 0.07 + k * 2), y); x.stroke(); }
        SA_MIRFRAME.wood = c; }
    const wood = ctx.createPattern(SA_MIRFRAME.wood, 'repeat');
    const stile = (x0, lit) => { ctx.save(); ctx.beginPath(); ctx.moveTo(x0 < W / 2 ? 0 : W, 0); ctx.lineTo(x0 < W / 2 ? fw : W - fw, top); ctx.lineTo(x0 < W / 2 ? fw : W - fw, H); ctx.lineTo(x0 < W / 2 ? 0 : W, H); ctx.closePath(); ctx.clip();
        ctx.fillStyle = wood; ctx.fillRect(x0, 0, fw, H);
        ctx.fillStyle = lg(ctx, x0, 0, x0 + fw, 0, lit ? [[0, 'rgba(40,22,10,0.35)'], [0.55, 'rgba(255,220,170,0.05)'], [0.85, 'rgba(255,214,160,0.32)'], [1, 'rgba(60,36,18,0.4)']] : [[0, 'rgba(60,36,18,0.45)'], [0.15, 'rgba(255,214,160,0.14)'], [0.5, 'rgba(40,22,10,0.1)'], [1, 'rgba(30,16,8,0.5)']]);
        ctx.fillRect(x0, 0, fw, H); ctx.restore(); };
    stile(0, false); stile(W - fw, true);
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W - fw, top); ctx.lineTo(fw, top); ctx.closePath(); ctx.clip();
    ctx.translate(0, top); ctx.rotate(-Math.PI / 2); ctx.fillStyle = wood; ctx.fillRect(0, 0, top, W); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lg(ctx, 0, 0, 0, top, [[0, 'rgba(50,28,12,0.4)'], [0.7, 'rgba(255,220,170,0.1)'], [1, 'rgba(255,214,160,0.3)']]); ctx.fillRect(0, 0, W, top); ctx.restore();
    ctx.strokeStyle = 'rgba(30,16,8,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fw, H); ctx.lineTo(fw, top); ctx.lineTo(W - fw, top); ctx.lineTo(W - fw, H); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,16,8,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(fw, top); ctx.moveTo(W, 0); ctx.lineTo(W - fw, top); ctx.stroke();
    // a photo-booth strip tucked under the right stile (three frames of him and a friend, years ago), its shadow on the glass
    if (o.photos !== false) { ctx.save(); ctx.translate(W - fw - 70, 250); ctx.rotate(0.07);
        ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.fillRect(-58, 14, 128, 420); ctx.restore();
        ctx.fillStyle = '#f3efe6'; ctx.fillRect(-64, 0, 128, 420); ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 1.2; ctx.strokeRect(-64, 0, 128, 420);
        for (let k = 0; k < 3; k++) { const y0 = 10 + k * 132; ctx.save(); ctx.beginPath(); ctx.rect(-56, y0, 112, 120); ctx.clip();
            ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 120, [[0, ['#8aa6c4', '#c49a7a', '#9ab48a'][k]], [1, ['#4a6688', '#8a5a44', '#5a7a4a'][k]]]); ctx.fillRect(-56, y0, 112, 120);
            for (const [dx, hc, sc] of [[-24, '#2e1c12', 1], [22, '#6a4426', 0.95]]) { const hx = dx + (k === 1 ? 6 : 0), hy = y0 + 58 + (k === 2 && dx > 0 ? -6 : 0);
                ctx.fillStyle = dx < 0 ? '#3a5a8a' : '#c8a050'; ctx.beginPath(); ctx.ellipse(hx, y0 + 122, 30 * sc, 34, 0, 0, TAU); ctx.fill();
                ctx.fillStyle = '#e8b896'; ctx.beginPath(); ctx.ellipse(hx, hy, 15 * sc, 18 * sc, 0, 0, TAU); ctx.fill();
                ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(hx, hy - 9 * sc, 16 * sc, 11 * sc, 0, Math.PI, TAU); ctx.fill(); }
            ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-56, y0, 112, 30); ctx.restore(); }
        ctx.restore();
        // the stile over its edge
        ctx.save(); ctx.beginPath(); ctx.rect(W - fw, 0, fw, H); ctx.clip(); stile(W - fw, true); ctx.restore(); }
    ctx.restore();
}
// the reflection: the room soft behind him, the window's bloom round him, him (o.arms(hp, s) -> torso arm specs),
// o.after(ctx, r, C, hp, s) to draw over him while still in the reflection; then the glass and the frame
function saMirror2(ctx, t, cam, ex, o = {}) {
    const C = saMirCam(cam), Lt = o.Lt || LT_SA_MIR, P = o.P || SA_NOAH, X = 0.62 + (o.dx || 0), Y = 1.58 + (o.dy || 0), Z = 0.85;
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1);
    saBlurLayer(ctx, o.key || 'mir2', o.blur ?? 3.0, x => saBedroom(x, C, t, {}));
    // the glass gives back a little less than the room: a touch darker and warmer, darker away from the window
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(40,24,14,0.1)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(18,10,8,0.26)'], [0.55, 'rgba(18,10,8,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const hp = saP(C, X, Y, Z), s = saScaleAt(C, X, Y, Z);
    // the window behind him: warm light wrapping round his head and shoulders (on the window side, screen left here)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, hp[0] - 260 * s, hp[1] + 60 * s, 10, 820 * s, [[0, 'rgba(255,210,150,0.26)'], [0.5, 'rgba(255,210,150,0.1)'], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    if (o.before) o.before(ctx, C, hp, s, P, Lt);
    const arms = o.arms ? o.arms(hp, s, P, Lt) : undefined;
    const r = saNoahAt(ctx, C, X, Y, Z, Math.PI, ex, Lt, t, Object.assign({ P }, arms !== undefined ? { arms } : {}, o.pack ? { pack: true, straps: o.straps } : {}));
    if (r && o.after) o.after(ctx, r, C, hp, s, P, Lt);
    ctx.restore();
    if (o.frame !== false) saMirrorFrame(ctx, t, o);
    return r;
}
// a base for his face in the mirror: tense, still (no random blinks or drift), shoulders held up
function saMirEx(t, o) { const mic = 0.014 * Math.sin(t * 9.1) + 0.009 * Math.sin(t * 14.3);
    return Object.assign({ still: true, browIn: 0.45, browUp: 0.22, browAsym: 0.2, press: 0.3, shoulders: 0.42, hunch: 0.12, breath: saBreath(t, 0.6), shut: 1, lookX: mic, lookY: mic * 0.6 }, o); }
// the head follows the eyes a little (looking down tips the head down)
const sbPitch = (ly, base = 0.04) => base + 0.1 * clamp(ly / 2, -0.5, 1);

// ---------------------------------------------------------------- shot 6 (6.9565-8.6957): five fits on the 3:4 ticks
// a match cut on every tick (every three 16ths from 6.957), each cut in the middle of another small fix: the rust
// overshirt's collar point tugged straight (twice); the cream tee, a quarter turn to check his profile (on the clap
// 7.391) while a flat hand smooths it down his stomach; the mustard cardigan pulled shut across his chest, eyes down,
// up to his face on the lead (7.826); the navy shirt: a forced half smile that does not reach his eyes, gone, a shake
// of the head, the hem tugged down; the hoodie (the clap 8.261): he pulls the sleeves down over his hands and lets
// the held breath go, his shoulders dropping a little
const SA6_TICK = [6.9565, 7.2826, 7.6087, 7.9348, 8.2609];
// V4: the navy-shirt hem tug's hands (k 3): a hooked grip
const S3A_HEMH = { pose: { f: [0.6, 0.66, 0.72, 0.78], sp: 0.04, th: { abd: 0.3, opp: 0.6, flex: 0.45 } }, roll: 0.9, size: 1.0, rot: 0.4, at: 'tips', dx: 0 };
shot(6.9565, 8.2609, (ctx, lt, t) => {
    let k = 0; for (let i = 0; i < SA6_TICK.length; i++) if (t >= SA6_TICK[i] - 1e-6) k = i;
    const lk = t - SA6_TICK[k], P = saFit(k);
    let ex, arms;
    if (k === 0) {
        const g = saGaze(t, [[6.9, -0.06, 1.55], [7.13, 0.03, -0.02], [7.215, -0.12, 1.3]]);
        const tug = Math.sin(Math.PI * clamp((lk - 0.01) / 0.11)) + 0.7 * Math.sin(Math.PI * clamp((lk - 0.17) / 0.1));
        ex = saMirEx(t, { lookX: g[0], lookY: g[1], pitch: sbPitch(g[1]), open: 1 - 0.4 * clamp(g[1] / 2), blink: saBlink(t, [7.1]), browIn: 0.55, browAsym: 0.32, press: 0.38, asym: -0.15, shoulders: 0.48 });
        arms = (hp, s, P, Lt) => ({ L: saMirArm(hp, s, -1, P, Lt, 1, [-48 - 4 * tug, 356 + 16 * tug], [-296, 860], { poseA: 'pinch', poseB: 'fist', k: 0.42, roll: 0.3 }, 0.45, 'pinch', 0.3) });
    } else if (k === 1) {
        const tr = easeOut(clamp((t - 7.3) / 0.1), 2.4) * (1 - 0.45 * easeInOut(clamp((t - 7.5) / 0.1), 2)), snap = Math.sin(Math.PI * clamp((t - 7.391) / 0.08));
        const g = saGaze(t, [[7.25, -0.05, 0.9], [7.33, -0.7, 0.1], [7.45, -0.62, 0.3], [7.52, -0.3, 0.55]]);
        const sm = smooth(clamp((t - 7.31) / 0.22));
        ex = saMirEx(t, { lookX: g[0], lookY: g[1], pitch: sbPitch(g[1]), yaw: 0.3 * tr, bodyYaw: 0.42 * tr, roll: 0.025 * snap, blink: saBlink(t, [7.47]), browIn: 0.5, browUp: 0.38, browAsym: -0.25, asym: 0.28, press: 0.26, shoulders: 0.44 });
        arms = (hp, s, P, Lt) => ({ R: saMirArm(hp, s, 1, P, Lt, 1, [lerp(70, 34, sm), lerp(610, 800, sm)], [lerp(282, 292, sm), lerp(780, 900, sm)], { poseA: 'flat', poseB: 'drape', k: 0.6, roll: 0.12 }, -1.75 + 0.2 * sm, 'palm', 0.32) });
    } else if (k === 2) {
        // the cardigan: he pinches both button bands at the chest and pulls the fronts together, eyes down at it; up to
        // his own face on the lead (7.826); then he lets them part a little
        // V3 integration (freeze scan: 7.70-7.80 held still): a second, tighter tug on the fronts as he checks them, the
        // shoulders lifting with it, the eyes moving over the buttons and the head dipping after them
        const tug2 = Math.sin(Math.PI * clamp((t - 7.70) / 0.14));
        const cl = easeOut(clamp((lk + 0.03) / 0.12), 2) * (1 - 0.4 * smooth(clamp((t - 7.85) / 0.08))) + 0.14 * tug2, rch = 1;
        const g = saGaze(t, [[7.58, -0.04, 1.9], [7.7, 0.08, 1.75], [7.75, -0.12, 1.88], [7.826, 0.03, 0.0], [7.9, -0.1, 0.25]]);
        ex = saMirEx(t, { lookX: g[0], lookY: g[1], pitch: sbPitch(g[1], 0.05) + 0.03 * tug2, roll: 0.018 * tug2, open: 1 - 0.4 * clamp(g[1] / 2), blink: saBlink(t, [7.77]), browIn: 0.6 + 0.08 * tug2, browUp: 0.3, browAsym: 0.18, press: 0.42 + 0.1 * tug2, shoulders: 0.5 + 0.08 * tug2, hunch: 0.25 + 0.1 * cl, wrap: Math.min(1, cl) });
        const hs = { poseA: 'pinch', poseB: 'fist', k: 0.42, roll: 0.85, size: 0.96 };
        arms = (hp, s, P, Lt) => ({ L: saMirArm(hp, s, -1, P, Lt, rch, [-78 + 30 * cl, 486 + 8 * cl], [-300, 930], hs, 0.4 - 0.15 * cl, 'pinch', 0.28),
            R: saMirArm(hp, s, 1, P, Lt, rch, [80 - 30 * cl, 494 + 8 * cl], [304, 936], hs, -0.4 + 0.15 * cl, 'pinch', 0.28) });
    } else if (k === 3) {
        const sm = easeOut(clamp((t - 7.945) / 0.05), 2) * (1 - easeInOut(clamp((t - 8.09) / 0.08), 2)), shk = Math.sin(TAU * clamp((t - 8.12) / 0.15)) * (1 - clamp((t - 8.12) / 0.15));
        const tg = Math.sin(Math.PI * clamp((t - 7.95) / 0.15)), u = 1 - smooth(clamp((t - 8.12) / 0.12));
        const g = saGaze(t, [[7.9, 0.0, -0.04], [8.12, -0.25, 0.6], [8.2, 0.12, 0.4]]);
        ex = saMirEx(t, { lookX: g[0], lookY: g[1], pitch: sbPitch(g[1]), yaw: 0.11 * shk, smile: 0.5 * sm, asym: 0.55 * sm, cheek: 0.04 * sm, jaw: 0.03 * sm, shut: 1, browIn: 0.4 + 0.25 * (1 - sm), browUp: 0.35, browAsym: 0.22, press: 0.2 + 0.3 * (1 - sm), blink: saBlink(t, [8.2]), shoulders: 0.45 });
        // V4: the hem tug reads as hands (the 'knuckles' fist from the back read as blobs): fingers hooked over the hem's
        // edge, the knuckles and the thumb turned a little to the lens, the wrists in line with the forearms
        const H = S3A_HEMH, hh = { pose: H.pose, roll: H.roll, size: H.size };
        arms = (hp, s, P, Lt) => ({ L: saMirArm(hp, s, -1, P, Lt, u, [-150 + H.dx, 1225 + 45 * tg], [-272, 875], hh, Math.PI - H.rot, H.at, 0.25),
            R: saMirArm(hp, s, 1, P, Lt, u, [152 - H.dx, 1235 + 45 * tg], [276, 880], hh, Math.PI + H.rot, H.at, 0.25) });
    }
    saMirror2(ctx, t, { f: 1450, pitch: -0.24 }, ex, { P, arms });
}, { post: { grade: SA_GRADE.home, vig: 0.9, grain: 0.06 } });

// ---------------------------------------------------------------- V3: shots 7-9a as ONE continuous take (8.2609-11.3043)
// The V2 cut to a held ECU smile (one frozen frame at f 2500) and back read as the film freezing after the hair fix.
// Now the hoodie fit (the last tick of shot 6) runs on without a cut: the glass eases in from f 1450 to ~1790 on a
// Catmull-Rom path and never resets. He evens the drawstrings and lets the held breath out (8.29-8.72); the left hand
// drops to his side with follow-through (the wrist trails, the fingers swing past and settle); the right hand goes
// straight up beside his face to the fringe (8.62-8.86), pushes it back (8.86-9.06), holds on the lead, and comes down
// on the clap (9.13) elbow first, the hand trailing past his jaw and chest before it swings to his side and settles
// (9.13-9.95); the fringe falls straight back; brows knit, lips press on the lead 9.348. The musical breath
// (9.565-10.0): he breathes in and holds it, his eyes dart between his eyes and mouth, one corner of the mouth tries a
// smile, then the other, the head tilts a little; on 10.0 the breath goes out and the smile slips, he puts it back on
// the lead (10.217) and mouths "hi"; the smile stays on a beat too long (the brows creep up), then fades slowly, one
// corner last (10.7-11.2), a swallow (10.92), the eyes drop, and both hands come up to his chest pulling the sleeves
// over them (sweater paws, now at the chest, clear of the caption). Micro-life throughout: breathing, head sway,
// a slow weight shift, planned blinks and saccades.
// V4 polish: the hand comes down from the fringe smoothing the side of his hair and brushing down the hoodie (no wave);
// the held breath lifts chest and shoulders; the smile is smaller and lopsided, in two tries (9.74, then the practised
// one held 10.48-10.62 for the night memory M4), with a glance away and a swallow (10.80); no sweater paws: he bends
// for the backpack (10.84), lifts it on its strap with the elbow leading out (the pack swinging under the fist) and
// slings it; shot 9b opens on the same arm settling (a match on action at 11.3043).
// keyed splines: s3aK(t, ...values); s3aKs marks a stop (zero velocity at that key)
function s3aK(t, ...v) { return [t, ...v]; }
function s3aKs(t, ...v) { const a = [t, ...v]; a.s = true; return a; }
function s3aSpl(t, K) {
    const n = K.length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0; while (i < n - 2 && t >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2, out = [];
    for (let j = 1; j < a.length; j++) {
        const m0 = (a.s || i === 0) ? 0 : (b[j] - K[i - 1][j]) / (b[0] - K[i - 1][0]);
        const m1 = (b.s || i + 2 >= n) ? 0 : (K[i + 2][j] - a[j]) / (K[i + 2][0] - a[0]);
        out.push(h00 * a[j] + h10 * h * m0 + h01 * b[j] + h11 * h * m1); }
    return out;
}
function s3aAng(a, b, k) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * k; }
function s3aPoseObj(h) { return h.poseA ? cv2PoseMix(h.poseA, h.poseB, h.k ?? 0) : (typeof h.pose === 'object' ? h.pose : CV2_POSES[h.pose || 'relaxed']); }
// blend two arm specs (screen space): wrist, elbow, the hand's direction, its pose, roll, size, the cuff, the shadow
function s3aMix(A, B, k) {
    if (k <= 0) return A; if (k >= 1) return B;
    return { w: [lerp(A.w[0], B.w[0], k), lerp(A.w[1], B.w[1], k)], elbow: [lerp(A.elbow[0], B.elbow[0], k), lerp(A.elbow[1], B.elbow[1], k)], handRot: s3aAng(A.handRot, B.handRot, k),
        hand: { pose: cv2PoseMix(s3aPoseObj(A.hand), s3aPoseObj(B.hand), k), roll: lerp(A.hand.roll ?? 0, B.hand.roll ?? 0, k), size: lerp(A.hand.size ?? 1.08, B.hand.size ?? 1.08, k), pitch: lerp(A.hand.pitch ?? 0, B.hand.pitch ?? 0, k) },
        cuffOver: lerp(A.cuffOver ?? 24, B.cuffOver ?? 24, k), sh: lerp(A.sh || 0, B.sh || 0, k) };
}
// the free (keyed) paths of each arm, in face units from the eye point: [t, wx, wy, ex, ey, handRot, roll, soft->stroke, ->fist, ->flat]
// V4: the hand goes up and comes down loosely closed and turned edge-on (no open palm beside his face). From the fringe
// it does not wave down through the air: it smooths the side of his hair down over the ear (in contact, the fingers
// trailing), turns flat at his neck and brushes down the front of the hoodie (one more check of how he looks), the elbow
// leading out by his ribs, and drops off the bottom of the frame to hang; the hand follows the forearm's line through
// the drop (S3A_RTRAIL), the wrist bent only a little toward the body (never back). The right arm hangs until 10.8,
// when the backpack pickup takes it over (S3A_RPICK)
const S3A_RFREE = [s3aKs(8.50, 142, 730, 280, 936, -0.2, 0.3, 0, 0, 0), s3aK(8.56, 190, 668, 318, 908, -0.05, 0.55, 0, 0, 0), s3aK(8.62, 280, 540, 410, 800, 0.02, 0.75, 0, 0, 0), s3aK(8.70, 352, 380, 482, 660, -0.14, 0.85, 0.1, 0, 0),
    s3aK(8.78, 360, 150, 520, 450, -0.5, 0.9, 0.45, 0, 0), s3aK(8.83, 300, 0, 496, 320, -0.85, 0.72, 0.9, 0, 0), s3aK(8.86, 262, -85, 476, 250, -1.05, 0.6, 1, 0, 0), s3aK(9.06, 232, -145, 476, 250, -1.2, 0.6, 1, 0, 0), s3aKs(9.13, 228, -150, 478, 252, -1.22, 0.6, 1, 0, 0),
    s3aK(9.21, 270, 70, 430, 512, -0.32, 1.0, 1, 0, 0), s3aK(9.29, 282, 234, 416, 685, -0.25, 1.3, 0.95, 0, 0), s3aK(9.35, 280, 418, 355, 878, -0.15, 1.3, 0.7, 0, 0.2),
    s3aK(9.41, 180, 640, 420, 960, -1.2, 0.15, 0, 0, 1), s3aK(9.48, 170, 860, 440, 1000, -1.4, 0.15, 0, 0, 1), s3aK(9.55, 232, 1150, 380, 1000, 2.2, 0.6, 0, 0, 0.5),
    s3aK(9.65, 304, 1440, 290, 966, 3.25, 1.2, 0, 0, 0), s3aK(9.78, 296, 1424, 290, 965, 3.08, 1.35, 0, 0, 0), s3aKs(9.95, 300, 1430, 290, 965, 3.14, 1.35, 0, 0, 0),
    s3aKs(11.4, 300, 1430, 290, 965, 3.14, 1.35, 0, 0, 0)];
// the hand along the forearm through the drop: [t, 0 = the keyed direction .. 1 = the forearm's line, + the wrist's bend (- toward the body)]
const S3A_RTRAIL = [s3aKs(9.14, 0, 0), s3aK(9.21, 1, 0.0), s3aK(9.35, 1, 0.0), s3aK(9.41, 1, -0.5), s3aK(9.5, 1, -0.4), s3aK(9.6, 1, 0.0), s3aKs(9.7, 0, 0)];
const S3A_LFREE = [s3aKs(8.50, -142, 740, -276, 930, 0.2, 0.3, 0, 0, 0), s3aK(8.56, -196, 850, -292, 955, 1.3, 1.15, 0, 0, 0), s3aK(8.66, -262, 1150, -294, 962, 2.6, 1.32, 0, 0, 0),
    s3aK(8.78, -304, 1446, -290, 966, 3.3, 1.35, 0, 0, 0), s3aK(8.90, -293, 1422, -290, 965, 3.06, 1.36, 0, 0, 0), s3aKs(9.03, -300, 1430, -290, 965, 3.14, 1.35, 0, 0, 0),
    s3aKs(10.92, -300, 1430, -290, 965, 3.14, 1.35, 0, 0, 0), s3aK(11.04, -318, 1440, -296, 968, 3.2, 1.35, 0, 0, 0), s3aK(11.18, -286, 1415, -286, 962, 3.05, 1.35, 0, 0, 0), s3aKs(11.4, -300, 1430, -290, 965, 3.14, 1.35, 0, 0, 0)];
// a soft, closed hand for the free paths: the fingers together and loosely curled, the thumb tucked in behind the
// index (V4: with it out the rising hand read as an open "C" beside his face)
const S3A_SOFT = { f: [0.36, 0.42, 0.48, 0.55], sp: 0.0, th: { abd: 0.0, opp: 0.55, flex: 0.5 } };
// fingers together and soft on the hair (the stock 'stroke' spreads them into a fan beside his eye)
const S3A_STROKE = { f: [0.13, 0.14, 0.16, 0.19], sp: 0.02, th: { abd: 0.12, opp: 0.3, flex: 0.36 } };   // the thumb tucked in, not at his eye
// a flat hand brushing down the hoodie (the cream-tee smooth of shot 6)
const S3A_FLAT = cv2PoseMix('flat', 'drape', 0.6);
function s3aFree(K, t, hp, s, sd, P, trail) {
    const v = s3aSpl(t, K), F = (x, y) => [hp[0] + x * s, hp[1] + y * s];
    // hanging: a slow pendulum sway, never quite still
    const hang = clamp((v[1] - 1200) / 230), sw = hang * (5 * Math.sin(t * 1.27 + sd * 1.7) + 2.5 * Math.sin(t * 2.3 + sd));
    const relx = S3A_SOFT, str = S3A_STROKE, fist = cv2PoseMix('hold', 'fist', 0.9);
    const w = F(v[0] + sw, v[1]), el = F(v[2] + 0.4 * sw, v[3]);
    let rot = v[4] + 0.02 * sw;
    if (trail) { const [k, fl] = s3aSpl(t, trail); if (k > 0) rot = s3aAng(rot, Math.atan2(w[1] - el[1], w[0] - el[0]) + Math.PI / 2 + sd * fl, k); }
    const pose = cv2PoseMix(cv2PoseMix(cv2PoseMix(relx, str, clamp(v[6])), fist, clamp(v[7] / 0.9)), S3A_FLAT, clamp(v[8]));
    return { w, elbow: el, handRot: rot, hand: { pose, roll: v[5], size: lerp(1.08, 0.84, clamp((v[7] - 0.5) / 0.4)) }, cuffOver: 24, sh: 0, flat: clamp(v[8]) };
}
// V4: the backpack pickup (his right arm): [t, wx, wy, ex, ey, wrist offset from the forearm's line, roll, ->fist]. He
// reaches down past the frame's edge (10.84-11.01) and takes the pack by its shoulder strap; he straightens and lifts it
// with the elbow leading out and up (the forearm comes in from the frame's edge, the pack swinging under the fist beside
// him), then slings it: the elbow drops, the fist whips up to the front of his shoulder and the pack swings round behind
// him; the cut (11.3043) lands as the strap reaches the shoulder (shot 9b goes on from there). The arm keeps its lengths
// (upper ~560, forearm ~465 units from the socket at 246,404), so the forearm never shortens into a stalk
const S3A_RPICK = [s3aKs(10.84, 300, 1430, 290, 965, 0, 1.35, 0), s3aK(10.93, 330, 1475, 312, 1005, 0, 1.3, 0.25), s3aKs(11.01, 342, 1500, 322, 1030, 0.05, 1.25, 0.9),
    s3aK(11.09, 400, 1380, 470, 900, 0.05, 1.15, 0.9), s3aK(11.16, 430, 1150, 650, 760, 0.08, 1.0, 0.9), s3aK(11.23, 400, 860, 770, 580, 0.1, 0.9, 0.9),
    s3aK(11.3043, 300, 560, 700, 760, 0.12, 0.8, 0.9), s3aK(11.36, 270, 540, 600, 840, 0.12, 0.8, 0.9)];
const S3A_FORE = 465, S3A_PSG = 1;   // the forearm's full length (face units, rest pose); the side the hand pitches to
function s3aPickV(t) { const v = s3aSpl(t, S3A_RPICK), dx = v[0] - v[2], dy = v[1] - v[3], l = Math.hypot(dx, dy) || 1;
    // the hand pitches toward the lens as much as the forearm is shortened (a short forearm with a full-length hand read as a stalk)
    const pit = S3A_PSG * Math.acos(clamp(l / (S3A_FORE * 0.92), 0.25, 1)) * clamp((t - 11.02) / 0.04) * (1 - clamp((t - 11.4) / 0.1));
    return { v, dx: dx / l, dy: dy / l, pit }; }
function s3aPick(t, hp, s, sd, P) {
    const { v, pit } = s3aPickV(t), F = (x, y) => [hp[0] + x * s, hp[1] + y * s], w = F(v[0], v[1]), el = F(v[2], v[3]);
    const fk = clamp(v[6] / 0.9), rot = Math.atan2(w[1] - el[1], w[0] - el[0]) + Math.PI / 2 + sd * v[4];
    return { w, elbow: el, handRot: rot, hand: { pose: cv2PoseMix(S3A_SOFT, cv2PoseMix('hold', 'fist', 0.9), fk), roll: v[5], size: lerp(1.08, 0.92, fk), pitch: pit }, cuffOver: 24, sh: 0 };
}
// the fist's centre on the strap (face units): along the forearm past the wrist, nearer when the hand points at us
function s3aPickGrip(t) { const { v, dx, dy, pit } = s3aPickV(t), k = 105 * Math.cos(pit); return [v[0] + dx * k, v[1] + dy * k]; }
// the pack on its strap is a pendulum hung from the fist (its centre of mass ~450 units below), integrated from the grab
// (11.01) to t in fixed steps every frame (stateless): it lags as he lifts, swings out as the fist turns in, floats as the
// fist stops at his shoulder. Returns the strap's angle from straight down (+ toward his side)
function s3aPackSwing(t) {
    const g = 18600, L = 450, dt = 1 / 240, c = 3.0; let th = 0.0, om = 0.0;
    const acc = (u) => { const a = s3aPickGrip(u - dt), b = s3aPickGrip(u), d = s3aPickGrip(u + dt); return [(a[0] - 2 * b[0] + d[0]) / (dt * dt), (a[1] - 2 * b[1] + d[1]) / (dt * dt)]; };
    for (let u = 11.01; u < t; u += dt) { const h = Math.min(dt, t - u), [ax, ay] = acc(u);
        const al = (-ax * Math.cos(th) - (g - ay) * Math.sin(th)) / L - c * om; om += al * h; th += om * h; }
    return clamp(th, -1.4, 1.4);
}
// the backpack hanging by one shoulder strap (x, y the strap's root on the pack, ang its hang direction - pi/2), in
// face units (s); drawn in his space (behind him in the reflection)
function s3aPackBody(ctx, x, y, s, ang, Lt) {
    const lx = (Lt && Lt.x) ?? 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(10,8,8,0.25)'; ctx.beginPath(); ctx.ellipse(24, 260, 170, 250, 0, 0, TAU); ctx.fill(); ctx.restore();
    const body = new Path2D(); body.moveTo(-148, 60); body.bezierCurveTo(-150, -6, -92, -28, 0, -28); body.bezierCurveTo(92, -28, 150, -6, 148, 60); body.lineTo(160, 432); body.quadraticCurveTo(162, 482, 112, 484); body.lineTo(-112, 484); body.quadraticCurveTo(-162, 482, -160, 432); body.closePath();
    ctx.fillStyle = lg(ctx, -160, 0, 160, 0, [[0, '#1d2025'], [0.5 + 0.2 * (lx - 0.5), '#363b45'], [1, '#202329']]); ctx.fill(body);
    ctx.save(); ctx.clip(body);
    // the front pocket, a sagging dome of fabric with its own zip
    ctx.fillStyle = lg(ctx, 0, 230, 0, 470, [[0, '#2e333c'], [1, '#22252c']]); ctx.beginPath(); ctx.moveTo(-122, 470); ctx.lineTo(-126, 268); ctx.quadraticCurveTo(0, 226, 126, 268); ctx.lineTo(122, 470); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(12,14,18,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,156,168,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(-110, 286); ctx.quadraticCurveTo(0, 248, 110, 286); ctx.stroke(); ctx.setLineDash([]);
    // the main zip round the top, its mustard pull swinging
    ctx.strokeStyle = 'rgba(10,12,16,0.75)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-138, 120); ctx.bezierCurveTo(-132, 10, 132, 10, 138, 120); ctx.stroke();
    ctx.strokeStyle = 'rgba(170,176,186,0.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-132, 116); ctx.bezierCurveTo(-126, 18, 126, 18, 132, 116); ctx.stroke();
    // a soft key on the window side, the far edge in shadow
    ctx.fillStyle = lg(ctx, -160, 0, 160, 0, [[0, 'rgba(255,230,190,0.10)'], [0.4, 'rgba(255,230,190,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.28)']]); ctx.fillRect(-170, -40, 340, 540);
    ctx.restore();
    ctx.strokeStyle = 'rgba(14,16,22,0.9)'; ctx.lineWidth = 3.2; ctx.stroke(body);
    ctx.fillStyle = '#d8a83a'; ctx.save(); ctx.translate(-70, 52); ctx.rotate(0.25); ctx.beginPath(); ctx.roundRect(-7, 0, 14, 30, 4); ctx.fill(); ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    // the other shoulder strap hanging loose down the back panel's edge
    ctx.strokeStyle = '#363b46'; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(92, 10); ctx.bezierCurveTo(150, 120, 188, 260, 150, 400); ctx.stroke();
    ctx.strokeStyle = 'rgba(14,16,22,0.7)'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(92, 10); ctx.bezierCurveTo(150, 120, 188, 260, 150, 400); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
}
// the pack on its strap from his fist, swinging (drawn in his space, behind him in the reflection)
function s3aPackOnStrap(ctx, t, hp, s, Lt) {
    if (t < 11.01) return;
    const g0 = s3aPickGrip(t), G = [hp[0] + g0[0] * s, hp[1] + g0[1] * s], th = s3aPackSwing(t), Ls = 200 * s, d = [Math.sin(th), Math.cos(th)];
    const R = [G[0] + d[0] * Ls, G[1] + d[1] * Ls];
    s3aPackBody(ctx, R[0], R[1], s, -th, Lt);
    // the strap from the pack's top up into his fist (a little slack in it)
    const m = [(G[0] + R[0]) / 2 - d[1] * 14 * s, (G[1] + R[1]) / 2 + d[0] * 14 * s];
    ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = '#363b46'; ctx.lineWidth = 40 * s; ctx.beginPath(); ctx.moveTo(R[0], R[1]); ctx.quadraticCurveTo(m[0], m[1], G[0], G[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(14,16,22,0.65)'; ctx.lineWidth = 2.2 * s; ctx.setLineDash([6 * s, 5 * s]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}
const S3A_FACE = [   // [t, smile, asym, browIn, browUp, press, shoulders, hunch, roll, yaw, pitch, frown]
    s3aKs(8.2609, 0, 0, 0.5, 0.32, 0.2, 0.52, 0.2, 0, 0, 0, 0), s3aK(8.50, 0, 0, 0.44, 0.32, 0.2, 0.46, 0.18, 0, 0, 0, 0), s3aK(8.70, 0, 0, 0.4, 0.3, 0.22, 0.3, 0.16, 0.005, 0, 0, 0),
    s3aK(8.86, 0, -0.05, 0.42, 0.55, 0.2, 0.36, 0.15, 0.02, 0, -0.06, 0), s3aK(9.06, 0, -0.05, 0.42, 0.6, 0.22, 0.38, 0.15, 0.03, 0, -0.07, 0), s3aK(9.20, 0, -0.1, 0.55, 0.45, 0.3, 0.4, 0.15, 0.02, 0, -0.03, 0.1),
    s3aK(9.36, 0, -0.2, 0.72, 0.3, 0.52, 0.42, 0.16, 0, -0.02, 0.03, 0.22),
    // V4: the held breath lifts the chest and shoulders; the first try at a smile is one corner, small, and it holds
    // while his eyes check it; it slips when the breath goes out; on the lead the second try (and "hi"), a practised,
    // lopsided smile that never reaches his eyes, held a beat too long (the brows creep up); a glance away; one more
    // try; it fades one corner last, a swallow, and his eyes drop to the backpack
    s3aK(9.52, 0, -0.1, 0.6, 0.32, 0.45, 0.5, 0.16, -0.005, 0, 0.0, 0.15), s3aK(9.62, 0.0, 0.2, 0.52, 0.34, 0.3, 0.58, 0.16, 0, 0, -0.01, 0.06),
    s3aK(9.74, 0.16, 0.8, 0.48, 0.36, 0.14, 0.59, 0.16, 0.025, 0.015, -0.01, 0.02), s3aK(9.86, 0.24, 0.75, 0.46, 0.37, 0.1, 0.58, 0.16, 0.035, 0.02, -0.015, 0),
    s3aK(9.95, 0.2, 0.68, 0.5, 0.36, 0.16, 0.57, 0.16, 0.03, 0.0, 0.0, 0.03), s3aK(10.08, 0.06, 0.5, 0.5, 0.33, 0.24, 0.36, 0.15, 0.012, 0, 0.015, 0.06),
    s3aK(10.217, 0.16, 0.55, 0.46, 0.34, 0.1, 0.38, 0.14, 0.0, -0.01, 0, 0.0), s3aK(10.32, 0.42, 0.52, 0.42, 0.38, 0.0, 0.4, 0.14, -0.02, -0.01, -0.01, 0),
    s3aK(10.48, 0.56, 0.5, 0.44, 0.44, 0.0, 0.42, 0.14, -0.03, 0, -0.01, 0), s3aK(10.62, 0.55, 0.5, 0.5, 0.5, 0.0, 0.44, 0.15, -0.025, 0.01, 0, 0),
    s3aK(10.70, 0.36, 0.58, 0.54, 0.46, 0.08, 0.46, 0.16, -0.01, 0.04, 0.02, 0.05), s3aK(10.78, 0.42, 0.55, 0.56, 0.47, 0.05, 0.47, 0.17, -0.01, 0.02, 0.01, 0.02),
    s3aK(10.88, 0.16, 0.5, 0.6, 0.36, 0.25, 0.5, 0.2, 0.005, 0.02, 0.04, 0.18), s3aK(10.98, 0.03, 0.2, 0.58, 0.28, 0.4, 0.52, 0.24, 0.02, 0.05, 0.08, 0.26),
    s3aK(11.08, 0.0, 0.0, 0.6, 0.24, 0.55, 0.5, 0.28, 0.03, 0.07, 0.1, 0.32), s3aK(11.2, 0.0, 0.0, 0.62, 0.24, 0.58, 0.6, 0.26, 0.015, 0.05, 0.06, 0.34),
    s3aK(11.3043, 0.0, 0.0, 0.6, 0.26, 0.5, 0.64, 0.26, 0.0, 0.03, 0.05, 0.3), s3aK(11.36, 0.0, 0.0, 0.6, 0.26, 0.48, 0.64, 0.26, 0.0, 0.03, 0.05, 0.3)];
// the glass's path: [t, f, pitch, camera x]; V4: it eases back a little as he bends for the backpack (no stop at the cut)
const S3A_CAM = [s3aKs(8.2609, 1450, -0.24, 0.62), s3aK(8.95, 1585, -0.16, 0.672), s3aK(9.6, 1680, -0.135, 0.655), s3aK(10.3, 1765, -0.145, 0.63), s3aK(10.86, 1785, -0.16, 0.628),
    s3aK(11.3043, 1600, -0.2, 0.678), s3aK(11.36, 1578, -0.205, 0.684)];
shot(8.2609, 11.3043, (ctx, lt, t) => {
    const P = saFit(4), Lt = LT_SA_MIR;
    // ---- the drawstrings (8.29-8.5), then the breath let out (8.46-8.72)
    const pull = smooth(clamp((t - 8.29) / 0.14)) * (1 - 0.5 * smooth(clamp((t - 8.5) / 0.12))), ex2 = Math.sin(Math.PI * clamp((t - 8.46) / 0.26));
    // ---- the fringe: pushed 8.86-9.06, falls back 9.22-9.44
    const push = easeInOut(clamp((t - 8.86) / 0.2), 2), fall = easeOut(clamp((t - 9.22) / 0.22), 2);
    // ---- the held breath (in 9.45-9.6, held to 10.0, out 10.0-10.18): the chest stays up, a faint tremor in it
    const inh = smooth(clamp((t - 9.45) / 0.15)), outh = smooth(clamp((t - 10.0) / 0.18)), hold = inh * (1 - outh), rec = smooth(clamp((t - 10.18) / 0.4));
    // ---- the pickup: he bends toward the pack (10.9-11.05), straightens with its weight (11.06-11.26)
    const bend = easeInOut(clamp((t - 10.86) / 0.15), 2) * (1 - easeInOut(clamp((t - 11.02) / 0.2), 2)), lift = Math.sin(Math.PI * clamp((t - 11.02) / 0.3));
    const breath = saBreath(t, 0.9) * (1 - hold) + 0.75 * hold + 0.025 * Math.sin(t * 23) * hold - 0.4 * outh * (1 - rec) + 0.6 * ex2 + 0.4 * lift;
    // "hi" mouthed small on the lead; the swallow as the smile fades
    const hi = Math.sin(Math.PI * clamp((t - 10.29) / 0.16)), ehx = Math.sin(Math.PI * clamp((t - 10.0) / 0.17));
    const sw = saSwallow(t, 10.8);
    const jaw = 0.07 * ex2 + 0.06 * ehx + 0.1 * hi + 0.03 * lift;
    const [smile, asym, browIn, browUp, press, shoulders, hunch, roll, yaw, pitchA, frown] = s3aSpl(t, S3A_FACE);
    // the eyes: his own eyes, the hair, his mouth (checking the smile), away, back; down to the backpack
    const g = saGaze(t, [[8.25, -0.05, 1.7], [8.5, 0.02, -0.02], [8.6, -0.12, 0.2], [8.7, 0.04, -0.4], [8.9, 0.06, -1.25], [9.16, 0.0, -0.9], [9.27, -0.08, 0.35], [9.36, -0.2, 0.9],
        [9.52, 0.0, 0.05], [9.63, 0.12, 0.04], [9.72, 0.02, 0.42], [9.82, -0.05, 0.02], [9.9, -0.26, 0.72], [9.98, 0.0, 0.1], [10.08, 0.1, 0.32], [10.2, 0.0, -0.02], [10.34, 0.04, 0.36],
        [10.42, -0.03, 0.0], [10.55, 0.1, -0.04], [10.66, -0.4, 0.45], [10.79, 0.02, 0.06], [10.82, 0.06, 0.42], [10.92, 0.0, 1.3], [11.03, 0.3, 1.7], [11.15, 0.24, 1.25], [11.25, 0.12, 0.85]]);
    // micro-life: the head never parks; the weight moves from foot to foot (the hips under the frame, the shoulders tilt)
    const ws = 0.8 * Math.sin(t * 1.1 + 0.6) + 0.5 * smooth(clamp((t - 10.02) / 0.3)) - 0.5 * smooth(clamp((t - 10.82) / 0.3));
    const lyaw = 0.016 * Math.sin(t * 0.83 + 0.4) + 0.006 * Math.sin(t * 2.1), lroll = 0.01 * Math.sin(t * 0.61 + 1.1), lpit = 0.008 * Math.sin(t * 0.97 + 2), mic = 0.012 * Math.sin(t * 9.1) + 0.008 * Math.sin(t * 14.3);
    const open = jaw > 0.03;
    const ex = saMirEx(t, { lookX: g[0] + mic, lookY: g[1] + mic * 0.6, open: 1 - 0.4 * clamp(g[1] / 2) + 0.04 * clamp(smile / 0.4),
        pitch: sbPitch(g[1]) + pitchA + lpit + sw.pitch + 0.1 * bend, yaw: yaw + lyaw + 0.1 * bend, roll: roll + lroll + 0.05 * bend, bodyYaw: 0.025 * Math.sin(t * 0.7 + 0.3) + 0.3 * yaw + 0.12 * bend, lean: 0.28 * ws + 0.5 * bend,
        smile, asym, cheek: 0.03 * smile, jaw, shut: open ? 0 : 1, press: press + sw.press, frown, neck: sw.neck, browIn, browUp, browAsym: 0.22,
        fringe: push * (1 - 0.65 * fall), blink: saBlink(t, [8.48, 9.3, 9.99, 10.76, 10.95]), breath, shoulders: shoulders + 0.05 * Math.sin(t * 1.9) * (1 - hold), hunch: hunch + 0.08 * bend, strPull: { L: 26 * pull, R: 26 * pull } });
    const [f, pitch, cx] = s3aSpl(t, S3A_CAM);
    const recd = {};
    const arms = (hp, s, P, Lt) => {
        const F = (x, y) => [hp[0] + x * s, hp[1] + y * s];
        const build = sd => {
            const str = saGripSpec(F(sd * 36, (sd > 0 ? 578 : 590) + 26 * pull), F(sd * (sd > 0 ? 280 : 276), sd > 0 ? 936 : 930), s, sd, P, Lt, { poseA: 'pinch', poseB: 'fist', k: 0.45, roll: 0.3 }, -sd * 0.2, 'pinch');
            str.sh = 0.22; str.cuffOver = 24;
            const fr = s3aFree(sd > 0 ? S3A_RFREE : S3A_LFREE, t, hp, s, sd, P, sd > 0 ? S3A_RTRAIL : null);
            if (sd > 0) fr.sh = 0.22 * push * (1 - smooth(clamp((t - 9.13) / 0.12))) + 0.26 * (fr.flat || 0);
            let sp = s3aMix(str, fr, smooth(clamp((t - 8.47) / 0.09)));
            if (sd > 0) sp = s3aMix(sp, s3aPick(t, hp, s, sd, P), smooth(clamp((t - 10.8) / 0.08)));
            const hf = saHandSh(sp.handRot, sd, P, Lt, sp.hand, 1, { a: sp.sh || 0, dx: sd > 0 ? 6 : 12, dy: sd > 0 ? 22 : 18 });
            const spec = { w: sp.w, elbow: sp.elbow, hand: sp.hand, handRot: sp.handRot, cuffOver: sp.cuffOver, handFn: hf };
            // the right hand over his shoulder, hair, ear and jaw: drawn again after the head (the torso's arms are behind it)
            if (sd > 0 && t > 8.52 && t < 9.42) { spec.rec = recd; spec.handFn = (c, q) => { recd.M = c.getTransform(); recd.q = Object.assign({}, q); recd.fn = hf; return hf(c, q); }; }
            return spec; };
        return { L: build(-1), R: build(1) };
    };
    // the hand and its cuff drawn again over the head and the shoulder cap (the cuff over the back of the hand, as drawn first)
    const after = (c) => { if (!recd.fn) return; c.save(); c.setTransform(recd.M); recd.fn(c, recd.q); if (recd.cuff) { c.setTransform(recd.cuffM); recd.cuff(); } c.restore(); };
    // the pack swings up on its strap behind him (only the part beside him shows)
    const before = (c, C, hp, s, P, Lt) => s3aPackOnStrap(c, t, hp, s, Lt);
    saMirror2(ctx, t, { f, pitch, pos: [cx, 1.5, 0.04] }, ex, { P, arms, after, before, blur: lerp(3.0, 2.2, clamp((t - 8.26) / 2.5)), key: 's3aMir', dx: 0.006 * ws + 0.018 * bend, dy: -0.05 * bend + 0.008 * lift });
}, { post: (lt, t) => { const hold = smooth(clamp((t - 9.5) / 0.15)) * (1 - smooth(clamp((t - 10.0) / 0.2)));
    return { grade: SA_GRADE.home, vig: 0.9 + 0.05 * clamp((t - 8.6) / 0.4) + 0.1 * hold, grain: 0.06 }; } });

// ---------------------------------------------------------------- shot 9b (11.3043-12.1739): his real face, the straps
// off the mirror's axis (a gentle 3/4 from his left, the room soft behind him). V4: the cut lands on the sling: the pack
// drops onto his back, his shoulders shrug up and settle under it (the pack's top bounces and settles), his right hand
// slides down the strap it just slung, the left comes up from his side; on the clap (11.739) both hands grip the straps
// at the chest; then he stays alive to the cut: the grip tightens again, a breath, a glance up toward the door and
// back down, a small nod, the pack still settling, the camera easing in
shot(11.3043, 12.1739, (ctx, lt, t) => {
    const Lt = LT_SA_ROOM, pin = easeInOut(clamp(lt / 0.87), 1.6), C = saCam({ pos: [0.9 - 0.02 * lt - 0.03 * pin, 1.5 - 0.006 * pin, 0.16 + 0.04 * lt + 0.05 * pin], yaw: -0.3, pitch: -0.06, f: 1450 + 50 * pin, cy: 860 });
    saBlurLayer(ctx, 'room9b2', 5, x => saBedroom(x, C, t, {}));
    const g = easeInOut(clamp((t - 11.58) / 0.18), 2), sq = clamp((t - 11.739) / 0.1) * (1 - 0.3 * clamp((t - 11.92) / 0.14)) + 0.35 * Math.sin(Math.PI * clamp((t - 12.0) / 0.16)), nod = Math.sin(clamp((t - 11.98) / 0.25) * Math.PI);
    // the pack landing: a shrug up as it drops on (11.30-11.40), down under its weight with an overshoot, settling
    const land = clamp((t - 11.3043) / 0.5), bnc = Math.exp(-land * 4.5) * Math.cos(land * 14), shrug = 0.32 * Math.sin(Math.PI * clamp((t - 11.3043) / 0.22)) - 0.12 * Math.sin(Math.PI * clamp((t - 11.42) / 0.2));
    const pdy = -46 * bnc, br = saBreath(t, 0.6) * (1 - 0.6 * sq) + 0.5 * Math.sin(Math.PI * clamp((t - 11.86) / 0.3));
    const gz = saGaze(t, [[11.3, 0.3, 0.9], [11.42, 0.18, 1.4], [11.6, 0.2, 1.7], [11.86, -0.32, 0.15], [11.97, -0.28, 0.25], [12.06, 0.14, 1.3]]);
    const ex = saMirEx(t, { lookX: gz[0], lookY: Math.min(gz[1], 0.6) - 0.25 * nod, open: 1 - 0.45 * clamp(gz[1] / 2), pitch: 0.1 + 0.08 * nod + 0.07 * clamp(gz[1] - 0.6) - 0.03 * Math.sin(Math.PI * clamp((t - 11.84) / 0.2)),
        shoulders: 0.4 + 0.2 * sq + shrug + 0.04 * Math.sin(t * 1.9), hunch: 0.15 + 0.1 * sq + 0.05 * bnc, press: 0.45 + 0.25 * clamp(sq), frown: 0.15, browIn: 0.55 + 0.08 * Math.sin(Math.PI * clamp((t - 12.0) / 0.16)), browUp: 0.25 + 0.1 * Math.sin(Math.PI * clamp((t - 11.84) / 0.2)),
        roll: 0.015 * Math.sin(t * 0.9 + 0.4) + 0.02 * shrug, breath: br, blink: saBlink(t, [11.4, 11.97]) });
    const X = 0.62, Y = 1.58, Z = 0.9, hp = saP(C, X, Y, Z), s = saScaleAt(C, X, Y, Z);
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = clamp(-saWrap(Math.PI - hc) * 0.85, -0.4, 0.4), e = Object.assign({}, ex, { yaw: rel * 0.8 + 0.06 * Math.sin(Math.PI * clamp((t - 11.84) / 0.24)), bodyYaw: rel * 0.9 });
    // a soft shadow of him on the wall behind (the window key from screen right)
    ctx.save(); ctx.filter = 'blur(40px)'; ctx.fillStyle = 'rgba(30,16,12,0.22)'; ctx.beginPath(); ctx.ellipse(hp[0] - 260 * s, hp[1] + 700 * s, 420 * s, 900 * s, 0.05, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, pdy * s); saPackTop(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt); ctx.restore();
    hvFace(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt, t, { arms: { L: false, R: false } });
    const pl = clamp(-bnc) * 0.6 + 0.15 * clamp(land * 3) * (1 - clamp(land * 1.5));
    saStraps(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt, t, { pull: { L: 0.5 * clamp(sq) + pl, R: 0.5 * clamp(sq) + pl } });
    // the arms: the right forearm comes in level from the frame's edge (as the mirror left it, slinging the pack), the
    // elbow drops and the fist settles down the strap; the left comes up from his side; on the clap both grip the straps at the chest (elbows down by the ribs, fists round
    // the webbing, the backs of the hands to the lens); a contact shadow of each fist on the strap and the chest
    for (const sd of [-1, 1]) { const G = saStrapGeo(hp[0], hp[1], s, SA_NOAH, e, {}, sd), sk = cv2Socket(hp[0], hp[1], s, SA_NOAH, e, {}, sd);
        const tg = [G.mid[0] + sd * 6 * s, G.mid[1] + 150 * s - 20 * s * clamp(sq)], tr = saTremor(t, 1.6, sd > 0 ? 5 : 6);
        let w, el, base, r0;
        if (sd > 0) {   // the sling goes on: the fist still rising onto the front of his shoulder (the elbow out, as the mirror
            // left it), then it slides down the strap and the elbow drops to his ribs, the fist landing on the grip on the clap
            const a0 = easeOut(clamp((t - 11.3043) / 0.06), 2), a = easeInOut(clamp((t - 11.37) / 0.369), 1.8);
            const w0 = [sk[0] + sd * lerp(54, 24, a0) * s, sk[1] + lerp(156, 136, a0) * s], e0 = [sk[0] + sd * lerp(454, 354, a0) * s, sk[1] + lerp(356, 436, a0) * s];
            w = [lerp(w0[0], tg[0], a) + tr.x * s * 0.5 * a, lerp(w0[1], tg[1], a) + tr.y * s * 0.5 * a];
            el = [lerp(e0[0], sk[0] + sd * 120 * s, a), lerp(e0[1], sk[1] + 470 * s, a)]; base = cv2PoseMix('hold', 'fist', 0.92); r0 = 0.8;
        } else {        // up from his side
            const a = easeInOut(clamp((t - 11.36) / 0.3), 2), low = [sk[0] + sd * 70 * s, sk[1] + 760 * s], up = [tg[0] - sd * 40 * s, tg[1] + 130 * s];
            const start = [lerp(low[0], up[0], a) + tr.x * s, lerp(low[1], up[1], a) + tr.y * s];
            w = [lerp(start[0], tg[0], g), lerp(start[1], tg[1], g)];
            el = [sk[0] + sd * lerp(lerp(85, 110, a), 120, g) * s, sk[1] + lerp(lerp(420, 480, a), 470, g) * s]; base = cv2PoseMix(S3A_SOFT, cv2PoseMix('hold', 'fist', 0.6), a); r0 = lerp(1.3, 0.9, a);   // a soft hand, closing as it nears the strap
        }
        const hand = { pose: cv2PoseMix(base, cv2PoseMix('hold', 'fist', 0.62 + 0.35 * clamp(sq)), g), roll: lerp(r0, 0.55, g), size: lerp(sd > 0 ? 0.92 : 1.0, 1.0, g) };
        const rot = Math.atan2(w[1] - el[1], w[0] - el[0]) + Math.PI / 2 + sd * lerp(0.1, 0.18, g);
        cvArm2(ctx, sk[0], sk[1], w[0], w[1], s, sd, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, elbow: el, hand, handRot: rot, rootFade: 0.0, cuffOver: lerp(sd > 0 ? 30 : 40, 50, g),
            handFn: saHandSh(rot, sd, SA_NOAH, Lt, hand, s, { a: 0.25 + 0.05 * g, dx: -10, dy: 20 }) }); }
}, { post: { grade: SA_GRADE.home, vig: 1.0, grain: 0.06 } });
