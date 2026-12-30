// ============================================================================
// PELLAGRA · MISSISSIPPI FEVER, the step (V2). One combination of four beats, the same for everybody, written as KEY POSES of the whole body, not as waves:
//   1 STOMP right (knees give, hips over the right foot, shoulders tilt against them), the left heel lifts   2 left HEEL far out, the chest leans away - and TOE behind, crouched
//   3 STEP to the left (weight goes over)   4 right KNEE up, the left hand slaps it, the breath before the next stomp
// Every part has its own keys and arrives in its own time: hips first, chest 25 ms later, shoulders and arms after it, hands and head last. Between keys: monotone cubic curves (no overshoot that nobody wrote).
//   peStep(t, { x0, z0, yaw, adv cm forward per bar, lag s, amp, arms 'free'|'brace'|'skirt', seed, look }) -> { x, z, yaw, pose, hits, sway, hit }
//   arms are angles of the bones: [upper arm out, upper arm forward, forearm out, forearm forward] in degrees (0 = hanging, 90 = out to the side, 180 = up, < 0 = across the body), so that no arm can change its length
// ============================================================================
'use strict';
const PS = 4;                                                                   // beats of one combination
// a periodic monotone cubic through [beat, v0, v1, ...]
const pcTab = K => { const n = K.length, m = K[0].length - 1, E = [...K.slice(-3).map(q => [q[0] - PS, ...q.slice(1)]), ...K, ...K.slice(0, 3).map(q => [q[0] + PS, ...q.slice(1)])], N = E.length, S = E.map(() => Array(m).fill(0)); for (let c = 1; c <= m; c++) for (let i = 1; i < N - 1; i++) { const h0 = E[i][0] - E[i - 1][0], h1 = E[i + 1][0] - E[i][0], d0 = (E[i][c] - E[i - 1][c]) / h0, d1 = (E[i + 1][c] - E[i][c]) / h1; S[i][c - 1] = d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); } return b => { const q = ((b % PS) + PS) % PS; let i = 0; while (i < N - 2 && E[i + 1][0] <= q) i++; const h = E[i + 1][0] - E[i][0], u = (q - E[i][0]) / h, u2 = u * u, u3 = u2 * u, A = E[i], B = E[i + 1]; void n; return S[i].map((s, c) => (2 * u3 - 3 * u2 + 1) * A[c + 1] + (u3 - 2 * u2 + u) * h * s + (-2 * u3 + 3 * u2) * B[c + 1] + (u3 - u2) * h * S[i + 1][c]); }; };
const PK = {
    //      beat   x     up    forward  pitch(+ heel up, - toe up)  turn     -- a foot stands still between equal keys
    footR: [[0, -16, 0, 3, 0, -0.24], [2.22, -16, 0, 3, 0, -0.24], [2.50, -16, 0, 3, 0.46, -0.24], [2.70, -14, 15, -6, 0.84, -0.20], [3.00, -11, 47, 12, 0.42, -0.30], [3.32, -12, 48, 12, 0.30, -0.30], [3.70, -16, 27, 8, 0.02, -0.26], [3.90, -16, 10, 4, -0.03, -0.24]],
    footL: [[0, 15, 0, 0, 0, 0.22], [0.10, 15, 0, 0, 0, 0.22], [0.42, 15, 0, 0, 0.50, 0.22], [0.70, 17, 9, 10, 0.24, 0.30], [0.90, 21, 6, 27, -0.44, 0.38], [1.00, 22, 0, 30, -0.52, 0.38], [1.18, 22, 0, 30, -0.52, 0.38], [1.36, 13, 7, 10, 0.30, 0.20], [1.50, 5, 0, -13, 0.86, 0.02], [1.62, 5, 0, -13, 0.86, 0.02], [1.82, 11, 9, -6, 0.34, 0.14], [2.00, 15, 0, 0, 0, 0.22]],
    //      beat   hips: side, up, forward
    pel: [[0.06, -10, 78.5, 2], [0.52, -13, 88, 0], [0.98, -15, 84.5, -5], [1.22, -14, 87, -3], [1.52, -11, 82.5, 3], [1.80, 1, 88, 1], [2.07, 9, 79.5, 1], [2.52, 13, 88, 0], [3.00, 14.5, 92.5, 0], [3.40, 11, 93.5, -1], [3.74, -1, 90, 0]],
    //      beat   hip roll (+ right side high), hips turn (+ left side back)
    hip: [[0.06, 0.13, 0.02], [0.52, 0.17, -0.06], [1.00, 0.10, -0.26], [1.50, 0.15, 0.24], [2.06, -0.14, 0.02], [2.52, -0.17, 0.05], [3.00, 0.03, 0.22], [3.42, 0.00, 0.12]],
    //      beat   forward, sideways at the waist, sideways more at the neck, chest turn, roundness, squash
    chest: [[0.06, 0.21, 0.02, -0.21, 0.10, 0.14, 0.050], [0.52, 0.04, -0.03, -0.09, 0.02, 0.02, 0], [1.02, -0.05, -0.12, -0.16, 0.34, -0.02, 0.010], [1.52, 0.22, 0.03, -0.12, -0.30, 0.16, 0.030], [2.07, 0.16, -0.02, 0.23, -0.10, 0.10, 0.045], [2.52, 0.02, 0.05, 0.08, 0.06, 0.00, 0], [3.00, 0.15, -0.02, -0.15, -0.42, 0.20, 0.035], [3.40, -0.04, -0.03, -0.02, -0.16, -0.02, 0]],
    //      beat   shoulders: right, left (cm up)
    shr: [[0.10, -1.0, 2.6], [0.32, 2.6, 1.0], [0.56, 0.2, 0.0], [1.02, 1.6, -0.6], [1.52, 0.4, 2.0], [2.10, 2.4, -1.0], [2.34, 0.8, 2.4], [2.58, 0.0, 0.2], [3.02, 2.2, -0.5], [3.45, 2.6, 2.4]],
    //      beat   head: turn, nod, tilt
    head: [[0.14, 0.02, 0.16, 0.06], [0.56, 0.04, -0.05, 0.03], [1.08, 0.12, -0.04, -0.07], [1.58, -0.02, 0.15, 0.02], [2.14, 0.10, 0.12, -0.07], [2.58, 0.00, -0.04, -0.02], [3.08, -0.14, 0.17, 0.05], [3.48, -0.04, -0.07, 0.01]],
    //      beat   upper arm out, forward, forearm out, forward (the forearm has its own time, a little later)
    armR: [[0.08, 40, -8], [0.55, 47, -4], [1.02, 30, 26], [1.52, 40, -30], [2.08, 56, 2], [2.55, 50, 0], [3.03, 60, -18], [3.45, 76, -2]], foreR: [[0.13, 22, 16], [0.60, 8, 34], [1.08, -58, 34], [1.58, 24, -8], [2.14, 84, 22], [2.62, 66, 26], [3.05, 138, 8], [3.50, 152, 12]],
    armL: [[0.08, 46, -6], [0.55, 44, -4], [1.02, 44, -28], [1.52, 28, 28], [2.08, 60, 4], [2.50, 58, 8], [3.00, 20, 36], [3.45, 52, 10]], foreL: [[0.13, 30, 16], [0.60, 12, 30], [1.08, 30, -6], [1.58, -56, 36], [2.14, 92, 18], [2.56, 96, 22], [3.02, -40, 30], [3.52, 70, 26]],
    // the slap: how much the left hand belongs to the right knee
    slap: [[0, 0], [2.50, 0], [2.97, 1], [3.10, 1], [3.36, 0]], open: [[0.1, 0.2], [1.0, 0.1], [2.1, 0.9], [2.9, 0.8], [3.1, 1], [3.6, 0.5]] };
const PC = Object.fromEntries(Object.entries(PK).map(([k, v]) => [k, pcTab(v)])), PHIT = [[0, 'R', 1], [1, 'L', 0.4], [1.5, 'L', 0.22], [2, 'L', 0.8]];
const pcMean = Object.fromEntries(Object.entries(PC).map(([k, f]) => [k, (() => { let s = null; for (let i = 0; i < 64; i++) { const v = f(i / 16); s = s ? s.map((a, j) => a + v[j] / 64) : v.map(a => a / 64); } return s; })()]));
// a bone from its two angles
const pcDir = (sd, a, f) => { const A = a * Math.PI / 180, G = f * Math.PI / 180; return [sd * Math.sin(A) * Math.cos(G), -Math.cos(A) * Math.cos(G), Math.sin(G)]; };
function peStep(t, D) { const T = t - (D.lag || 0), b = (T - DROP) / JB, A = D.amp ?? 1, sd = D.seed || 1, adv = D.adv || 0, yaw = D.yaw || 0, bar = Math.floor(b / PS), q = b - bar * PS, V_ = D.vary || {}, G = (k, lag = 0, a = A) => { const v = PC[k](b - lag / JB), m = pcMean[k]; return v.map((x, i) => m[i] + (x - m[i]) * a); };
    // forward travel: a foot carries its own ground
    const fR = PC.footR(b), fL = PC.footL(b), gR = adv * (bar + smooth(clamp((q - 2.5) / 1.45))), gL = adv * (bar - 0.5 + smooth(clamp((q - 0.45) / 0.5)) * 0.5 + smooth(clamp((q - 1.65) / 0.33)) * 0.5), gB = adv * (b / PS - 0.12), foot = (f, g) => [f[0], f[1] * lerp(1, A, 0.8), f[2] * lerp(1, A, 0.5) + g - gB];
    const P0_ = G('pel', 0), h = G('hip', 0.012), c = G('chest', 0.026), s = G('shr', 0.035), hd = G('head', 0.05), uR = G('armR', 0.030), oR = G('foreR', 0.052), uL = G('armL', 0.030), oL = G('foreL', 0.052), sl = PC.slap(b)[0], op = PC.open(b)[0];
    const lk = D.look || 0, nz = k => 0.6 * Math.sin(T * 1.7 + sd * 2.3 + k), P = PZ({ pel: [P0_[0], P0_[1] + (D.dy || 0), P0_[2]], lean: [c[0] + (V_.lean || 0), c[1]], latb: c[2], hrl: h[0], hipR: 8.6 * Math.sin(h[0]), pyaw: h[1], cyaw: c[3], bend: c[4], cmp: c[5], hyaw: hd[0] + lk + 0.03 * nz(1), hpit: hd[1] + (V_.hpit || 0), hrol: hd[2] + 0.02 * nz(2), shr: s, br: 0.8 * Math.sin(T * 5 + sd) });
    P.wk = 1; P.legs = [[fR, gR], [fL, gL]].map(([f, g], i) => { const F_ = foot(f, g), m = i ? 1 : -1, up = clamp(f[1] / 30); return { f: F_, pit: f[3], tr: f[4], kp: [m * lerp(0.42, i ? 0.42 : 0.80, up) + Math.sin(f[4]) * 0.3 + h[1] * 0.4, 0, 1] }; });
    const bd = (DSK[D.id] || {}).bulk ?? 1, sp = [0, 1].map(i => shoulderOf(P, i, bd)), tilt = c[1] + c[2] * 0.9, ro = v => { const w = V.ry(v, c[3] * 0.85), r = tilt * 0.6; return [w[0] * Math.cos(r) + w[1] * Math.sin(r), w[1] * Math.cos(r) - w[0] * Math.sin(r), w[2]]; };
    P.arms = [[uR, oR], [uL, oL]].map(([u, o], i) => { const m = i ? 1 : -1, st = D.arms || 'free'; let U = ro(pcDir(m, u[0], u[1])), O = ro(pcDir(m, o[0], o[1])), E = V.add(sp[i], U, 29.5), Wr = V.add(E, O, 26.5), el = V.sub(E, V.mix(sp[i], Wr, 0.5)), pose = op > 0.45 ? 'rest' : 'relax', a = {};
        const to = (p, k, ee) => { Wr = V.mix(Wr, p, k); el = V.mix(V.nrm(el), ee, k); };
        if (st === 'brace' && !i) { const g = jfAt(jfSpine(P), 27, m * 11.5, 15, c[3]); to(g, 1, [m * 0.95, -0.25, -0.05]); pose = 'grip'; }
        if (st === 'skirt') { const w = Math.abs(u[0]) / 60; to([P.pel[0] + m * (27 + 9 * w), P.pel[1] - 5 + 9 * w, 11 + 8 * Math.sin(b * Math.PI / 2 + i)], i && sl > 0 ? 1 - sl : 1, [m * 0.85, -0.15, -0.5]); pose = 'grip'; }
        if (i && sl > 0) { const hipj = V.add(P.pel, V.ry([-8.6 * bd, -4 + P.hipR, 0], h[1])), l = P.legs[0], kn = ik3(hipj, jfFootT(l, 0)(0, 10.5, -4), 42.5, 41, l.kp)[0], g = V.add(V.mix(kn, hipj, 0.10), [13, 8.5, 6]); to(g, sl, [0.85, -0.35, 0.1]); pose = sl > 0.3 ? 'flat' : pose; }
        return Object.assign(a, { h: Wr, el, pose, wf: (i ? -1 : 1) * 0, roll: 0, pitch: 0 }); });
    // wrists: the hand trails the forearm and flips over at the end of the swing
    const vF = k => (PC[k](b + 0.04)[0] - PC[k](b - 0.10)[0]) * A; P.arms[0].wf = clamp(-vF('foreR') * 0.011, -0.5, 0.5); P.arms[1].wf = clamp(vF('foreL') * 0.011, -0.5, 0.5) * (1 - sl);
    const sdv = [Math.cos(yaw), -Math.sin(yaw)], fw = [Math.sin(yaw), Math.cos(yaw)], k_ = 1, hits = []; for (let n = Math.max(0, bar - 1); n <= bar + 1; n++) for (const [hb, wh, a] of PHIT) { const f = PC[wh === 'R' ? 'footR' : 'footL'](hb), g = adv * (n - (wh === 'R' ? 0 : hb < 1.9 ? 0.0 : -0.5)); hits.push([DROP + (n * PS + hb) * JB + (D.lag || 0), D.x0 + sdv[0] * f[0] + fw[0] * (f[2] + g), D.z0 + sdv[1] * f[0] + fw[1] * (f[2] + g), a]); }
    const vp = (PC.pel(b + 0.05)[0] - PC.pel(b - 0.05)[0]) * 10, tw = c[3] - h[1], hit = Math.max(...PHIT.map(([hb, , a]) => { const d = ((q - hb + PS) % PS) * JB; return d < 0.5 ? a * Math.exp(-d / 0.14) : 0; })); return { x: D.x0 + fw[0] * gB * k_, z: D.z0 + fw[1] * gB * k_, yaw, pose: P, hits, hit, tw, hatL: [clamp((PC.head(b - 0.17)[2] - PC.head(b)[2]) * 0.55 + (PC.pel(b - 0.17)[0] - PC.pel(b)[0]) * 0.007, -0.09, 0.09), clamp((PC.pel(b - 0.12)[1] - PC.pel(b)[1]) * 0.45, 0, 3.2)], sway: [clamp(-vp * 0.28, -14, 14) - 8 * tw, 7 * hit] }; }
