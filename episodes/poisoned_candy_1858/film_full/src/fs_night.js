// ============================================================================
// THE POISONED CANDY · full film · the night streets (N1-N4, bt 96-106) and the rainy market (R1-R3, bt 112-120). Prefix ni. Init nightInit().
// People who move are built in 3-D (cm: x right, y up, z toward the viewer) and seen through camPr: a planted foot keeps its place in the world,
// the pelvis turns against the shoulders, coats and capes come a tenth of a second late.
// ============================================================================
'use strict';
const niV = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const niN = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const niMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// Catmull-Rom through keys [[v, x, y], ...] with uneven spacing
function niCR(v, K) { let i = 0; while (i < K.length - 2 && v > K[i + 1][0]) i++; const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)], h = p2[0] - p1[0], u = clamp((v - p1[0]) / h), u2 = u * u, u3 = u2 * u;
    return [1, 2].map(j => (2 * u3 - 3 * u2 + 1) * p1[j] + (u3 - 2 * u2 + u) * (p2[j] - p0[j]) / (p2[0] - p0[0] || 1) * h + (-2 * u3 + 3 * u2) * p2[j] + (u3 - u2) * (p3[j] - p1[j]) / (p3[0] - p1[0] || 1) * h); }
// where the ankle is when the planted foot is pitched: heel up (p > 0) turns on the toe, toe up (p < 0) on the heel. [forward, up] from the flat ankle's ground point
const niRoll = p => p >= 0 ? [13 + 15.81 * Math.cos(2.536 - p), 15.81 * Math.sin(2.536 - p)] : [-6 + 10.82 * Math.cos(0.983 - p), 10.82 * Math.sin(0.983 - p)];

// ---------------------------------------------------------------- the skeleton of a man (or woman) at time t
// G: { gait 'run'|'walk'|'stand', x0, z0 (where the hips are at t0), t0, psi (heading, 0 = at us, + = to the right), v cm/s, L stride cm, s0 (phase), k size,
//      beta, lean, kick (heel height), gy(z), arms: [fn(t, c) -> {a1, a2, ab, cr} | null, ...] (0 = his left, on our right), look: fn(t) -> head yaw extra }
function niPose(G, t) {
    const k = G.k || 1, gait = G.gait || 'run', run = gait === 'run', L = G.L || (run ? 250 : 120), beta = G.beta ?? (run ? 0.34 : 0.62), lead = (run ? 0.40 : 0.50) * beta * L;
    const s0 = G.s0 || 0, s = s0 + (G.v || 0) * (t - (G.t0 || 0)), c = s / L, psi = G.psi || 0, F = [Math.sin(psi), 0, Math.cos(psi)], S = [Math.cos(psi), 0, -Math.sin(psi)], U = [0, 1, 0], gy = G.gy || (() => 0);
    const at = (a, side, y) => { const X = G.x0 + F[0] * (a - s0) + S[0] * side, Z = G.z0 + F[2] * (a - s0) + S[2] * side; return [X, gy(Z) + y, Z]; };
    const feet = [0, 1].map(i => { const sd = i ? -1 : 1;
        if (gait === 'stand') { const a = s0 + (i ? 9 : -7) * k, side = sd * (i ? 11 : 13) * k; return { a, side, y: 9 * k, pit: 0, planted: true, p: at(a, side, 9 * k) }; }
        const ci = c + i * 0.5, n = Math.floor(ci), u = ci - n, P = (n - i * 0.5) * L + lead * 1, side = sd * (run ? 7 : 9) * k; let a, y, pit, planted = false, sw = 0;
        const stPit = st => -0.25 * (1 - smooth(st / 0.16)) + (run ? 1.0 : 0.65) * smooth((st - (run ? 0.56 : 0.66)) / (run ? 0.44 : 0.34));
        if (u < beta) { const st = u / beta; pit = stPit(st); const [da, dy] = niRoll(pit); a = P + da * k; y = dy * k; planted = true; }
        else { const v = (u - beta) / (1 - beta), e = niRoll(stPit(1)), b = niRoll(stPit(0)), kk = G.kick ?? 1, x0 = lead - beta * L + e[0] * k, x1 = lead + b[0] * k; sw = v;
            const q = run ? niCR(v, [[0, x0, e[1] * k], [0.18, x0 - 9 * k, 36 * kk * k], [0.42, -14 * k, 54 * kk * k], [0.64, 26 * k, 42 * kk * k], [0.85, lead + 17 * k, 22 * k], [1, x1, b[1] * k]])
                : niCR(v, [[0, x0, e[1] * k], [0.28, x0 * 0.55, 18 * k], [0.62, 12 * k, 14 * k], [0.86, lead + 5 * k, 12 * k], [1, x1, b[1] * k]]);
            a = s + q[0]; y = q[1]; pit = run ? track(v, [[0, stPit(1)], [0.2, 1.15], [0.52, 0.5], [0.82, -0.05], [1, stPit(0)]]) : track(v, [[0, stPit(1)], [0.3, 0.45], [0.75, -0.12], [1, stPit(0)]]); }
        return { a, side, y, pit, planted, sw, u, p: at(a, side, y) }; });
    // pelvis: sinks as the weight lands, rises through the flight
    const q = ((c * 2) % 1 + 1) % 1; let h;
    if (run) { const e = 2 * beta; h = 85 * k - (q < e ? 5.5 * k * Math.sin(Math.PI * q / e) : -4.5 * k * Math.sin(Math.PI * (q - e) / (1 - e))); }
    else if (gait === 'walk') h = 90 * k - 2.6 * k * Math.cos(TAU * 2 * c - 0.7);
    else h = 91.5 * k + 0.6 * Math.sin(t * 2.1 + s0);
    const sway = run ? 1.6 * k * Math.cos(TAU * c - 0.9) : gait === 'walk' ? 2.6 * k * Math.cos(TAU * c - 1.6) : 2.5 * k * Math.sin(t * 1.3 + s0);
    let hipC = at(s, sway, h); const l1 = 43 * k, l2 = 42 * k;
    if (gait !== 'stand') for (const f of feet) if (f.planted) { const dx = f.p[0] - hipC[0], dz = f.p[2] - hipC[2], hz = Math.hypot(dx, dz), m = (l1 + l2) * 0.996, maxY = f.p[1] + Math.sqrt(Math.max(400, m * m - hz * hz)); if (hipC[1] > maxY) hipC = [hipC[0], maxY, hipC[2]]; }
    const yawP = psi + (gait === 'stand' ? 0 : -(run ? 0.16 : 0.07) * Math.cos(TAU * c)), yawS = psi + (gait === 'stand' ? 0.02 * Math.sin(t * 0.9) : (run ? 0.27 : 0.09) * Math.cos(TAU * (c - 0.05)));
    const th = (G.lean ?? (run ? 0.24 : 0.06)) + (run ? 0.045 * Math.cos(TAU * 2 * c - 1.2) : 0.008 * Math.sin(t * 2.2));
    const side = hh => { const a = lerp(yawP, yawS, clamp(hh / (45 * k))); return [Math.cos(a), 0, -Math.sin(a)]; }, front = hh => { const a = lerp(yawP, yawS, clamp(hh / (45 * k))); return [Math.sin(a), 0, Math.cos(a)]; };
    const C = hh => { const bend = th * (0.7 + 0.5 * clamp(hh / (60 * k))); return [hipC[0] + F[0] * Math.sin(bend) * hh, hipC[1] + Math.cos(bend) * hh, hipC[2] + F[2] * Math.sin(bend) * hh]; };
    const hips = [1, -1].map(sd => niV(niV(hipC, side(0), sd * 9 * k), U, -2 * k));
    const legs = [0, 1].map(i => { const sd = i ? -1 : 1, pole = niN(niV(niV(F, S, sd * 0.10), U, 0.05)), r = ik3(hips[i], feet[i].p, l1, l2, pole); return { H: hips[i], K: r[0], A: r[1], f: feet[i] }; });
    const SS = side(50 * k), FS = front(50 * k);
    const arms = [0, 1].map(i => { const sd = i ? -1 : 1, w = gait === 'stand' ? 0 : -sd * Math.cos(TAU * (c - 0.03));
        let a1 = run ? -0.20 + 0.85 * w : 0.30 * w + 0.04, a2 = run ? a1 + 1.50 + 0.22 * w : a1 + 0.24 + 0.16 * Math.max(0, w), ab = run ? 0.24 - 0.10 * w : 0.12, cr = run ? 0.24 * Math.max(0, w) : 0;
        const ov = G.arms && G.arms[i] && G.arms[i](t, c, w); if (ov) { const u = ov.u ?? 1; a1 = lerp(a1, ov.a1, u); a2 = lerp(a2, ov.a2, u); ab = lerp(ab, ov.ab ?? ab, u); cr = lerp(cr, ov.cr ?? 0, u); }
        const Sh = niV(niV(C(46 * k), SS, sd * 16.2 * k), U, (run ? 1.6 * Math.max(0, w) : 0) * k);
        const E = niV(Sh, niN(niV(niV([FS[0] * Math.sin(a1), -Math.cos(a1), FS[2] * Math.sin(a1)], SS, sd * ab), U, 0)), 30 * k);
        const W_ = niV(E, niN(niV([FS[0] * Math.sin(a2), -Math.cos(a2), FS[2] * Math.sin(a2)], SS, -sd * cr)), 27 * k);
        return { S: Sh, E, W: W_, sd, w, a2 }; });
    const headLag = run ? (() => { const q2 = (((c - 0.04) * 2) % 1 + 1) % 1, e = 2 * beta, hh = x => x < e ? -5.5 * Math.sin(Math.PI * x / e) : 4.5 * Math.sin(Math.PI * (x - e) / (1 - e)); return (hh(q2) - hh(q)) * 0.55 * k; })() : 0;
    const head = niV(niV(C(65.2 * k), F, 3.8 * k), U, headLag);
    return { k, s, c, q, F, S, psi, hipC, hips, legs, arms, C, side, front, yawS, yawP, th, head, neck: C(55 * k), gy, run, gait };
}

// ---------------------------------------------------------------- drawing
function niBoot(ctx, pr, P, leg, col_, lw, o = {}) {
    const k = P.k, f = leg.f, A = leg.A, F = P.F, p = f.pit, fd = [F[0] * Math.cos(p), -Math.sin(p), F[2] * Math.cos(p)], ud = [F[0] * Math.sin(p), Math.cos(p), F[2] * Math.sin(p)];
    const Q = (a, b, side = 0) => pr(...niV(niV(niV(A, fd, a * k), ud, b * k), P.S, side * k)), s = pr(...A)[2];
    const C = [[-3.2, -5.4, 4.2], [1.0, -5.9, 4.0], [6.5, -6.0, 4.1], [10.5, -6.4, 3.2], [0, 0, 4.6], [0, 6, 4.8], [0, 10, 4.9]].map(([a, b, r]) => { const q = Q(a, b); return [q[0], q[1], r * s * k]; });
    rnHull(ctx, C); ctx.fillStyle = col_[0]; ctx.fill(); ink(ctx, lw * 1.2);
    ctx.save(); rnHull(ctx, C); ctx.clip();
    const sole = [[-7.4, -8.6], [-1, -9.6], [7, -9.6], [13.6, -8.4]].map(([a, b]) => Q(a, b)); line(ctx, sole, 3.4 * s * k, '#0a0608'); line(ctx, sole.map(q => [q[0], q[1] - 1.9 * s * k]), Math.max(1, 0.7 * s * k), col(col_[1], 0.75));
    line(ctx, [Q(-7, -6), Q(-6.5, -9.8)], 3.2 * s * k, '#050304');                                                          // the heel block
    line(ctx, [Q(6.5, -2.6), Q(8.2, -5), Q(8.6, -8)], Math.max(1, 0.55 * s * k), col(col_[1], 0.65));                        // toe cap seam
    line(ctx, [Q(4.2, -1.6), Q(7, -3.0), Q(10.6, -4.8)], Math.max(1, 0.9 * s * k), col(col_[1], 0.6));                           // the light on the toe
    if (s * k > 3.2) {
        { const u0 = pr(...A), u1 = pr(...niV(A, ud, -10 * k)); if (u1[3] < u0[3] - 3 * k) { const under = [[-6.8, -9.4, -3.4], [-1, -9.8, -3.0], [6, -10.0, -4.0], [12.4, -8.8, -1.6], [12.4, -8.8, 1.6], [6, -10.0, 4.0], [-1, -9.8, 3.0], [-6.8, -9.4, 3.4]].map(([a, b, c]) => Q(a, b, c)); smoothPath(ctx, under, true, 0.4); ctx.fillStyle = '#3a2a22'; ctx.fill(); ink(ctx, lw, '#0a0606'); line(ctx, [Q(-1.6, -9.9, -3.6), Q(-1.6, -9.9, 3.6)], 1.4 * s * k, '#120a08'); for (const [a, b] of [[-5, -2.2], [-5, 2.2], [-3, 0], [2, -2.6], [2, 2.6], [5, -3], [5, 0], [5, 3], [8, -2.4], [8, 2.4], [10.6, 0]]) { const q = Q(a, -10, b); ellipse(ctx, q[0], q[1], 0.45 * s * k, 0.45 * s * k); ctx.fillStyle = '#8a8490'; ctx.fill(); } } }
        line(ctx, [Q(-7, -7.4), Q(-1, -8.0), Q(7, -8.1), Q(13, -7.2)], Math.max(1, 0.35 * s * k), 'rgba(150,120,90,0.45)'); for (let a = -6; a < 12.5; a += 1.5) { const q = Q(a, -7.6 + (a > 9 ? (a - 9) * 0.2 : 0)); ellipse(ctx, q[0], q[1], 0.22 * s * k, 0.22 * s * k); ctx.fillStyle = 'rgba(214,190,150,0.4)'; ctx.fill(); }
        line(ctx, [Q(-4.6, 10.4), Q(0, 9.2), Q(4.6, 10.4)], Math.max(1.4, 1.1 * s * k), '#08060a'); line(ctx, [Q(-4.4, 11.2), Q(0, 10.0), Q(4.4, 11.2)], Math.max(1, 0.4 * s * k), col(col_[1], 0.8));
        for (const [a, b, c, d] of [[1.6, 4.4, -3.4, 3.0], [2.0, 1.8, -2.4, -0.4], [3.6, -0.6, 0.0, -2.6]]) line(ctx, [Q(a, b), Q((a + c) / 2 - 0.6, (b + d) / 2), Q(c, d)], Math.max(1, 0.45 * s * k), 'rgba(0,0,0,0.6)');
        for (let i = 0; i < 4; i++) { const y = 0.4 + i * 2.1; line(ctx, [Q(2.2, y), Q(5.0, y + 1.4)], Math.max(1, 0.4 * s * k), 'rgba(150,128,100,0.45)'); } line(ctx, [Q(-4.0, 9), Q(-4.2, 2), Q(-6.0, -3)], Math.max(1, 0.4 * s * k), 'rgba(0,0,0,0.7)'); const r = rngFrom(o.seed || 5); for (let i = 0; i < 26; i++) { const q = Q(-7 + r() * 22, -9 + r() * r() * 9, (r() - 0.5) * 6); ctx.fillStyle = `rgba(120,96,70,${0.25 + 0.35 * r()})`; ellipse(ctx, q[0], q[1], (0.3 + r() * 0.8) * s * k, (0.25 + r() * 0.5) * s * k); ctx.fill(); } }
    ctx.restore();
}
// one leg: thigh, knee, calf, ankle, in one cloth; ink first, cloth over it
function niLeg(ctx, pr, P, i, c, boot, o = {}) {
    const k = P.k, L = P.legs[i], H = pr(...L.H), K = pr(...L.K), A = pr(...L.A), s = K[2], lw = Math.max(1.4, 0.75 * s * k), mid = v2(H, K, 0.5);
    const dx = A[0] - K[0], dy = A[1] - K[1], l = Math.hypot(dx, dy) || 1; let n = [-dy / l, dx / l]; const back = pr(...niV(L.K, P.F, -10)); if ((back[0] - K[0]) * n[0] + (back[1] - K[1]) * n[1] < 0) n = [-n[0], -n[1]];
    const at = (q, b = 0) => [K[0] + dx * q + n[0] * b * s * k, K[1] + dy * q + n[1] * b * s * k];
    const thigh = () => mkTubePath(ctx, [[H[0], H[1]], mid, [K[0], K[1]]], [17.5 * s * k, 14.5 * s * k, 11.6 * s * k]), shin = () => mkTubePath(ctx, [[K[0], K[1]], at(0.3, 1.1), at(0.62, 0.4), at(0.86)], [11.6 * s * k, 11.8 * s * k, 8.6 * s * k, 8.4 * s * k]);
    const behind = A[3] > K[3] + 9 * k, inkIt = path => { path(); ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.95); ctx.lineWidth = lw * 2.2; ctx.stroke(); };
    const drawThigh = () => { ctx.fillStyle = c[0]; thigh(); ctx.fill(); ctx.save(); thigh(); ctx.clip(); line(ctx, [[H[0] - n[0] * 5 * s * k, H[1] - n[1] * 5 * s * k], [mid[0] - n[0] * 4.6 * s * k, mid[1] - n[1] * 4.6 * s * k], at(0, -3.8)], 3.6 * s * k, col(c[1], 0.34)); ctx.restore(); };
    const drawShin = () => { ctx.fillStyle = behind ? cm(c[0], c[2], 0.35) : c[0]; shin(); ctx.fill(); ctx.save(); shin(); ctx.clip(); line(ctx, [at(0, -3.8), at(0.3, -2.8), at(0.86, -2.6)], 2.6 * s * k, col(c[1], 0.34)); line(ctx, [at(0, 4.4), at(0.3, 4.6), at(0.86, 3.2)], 3.6 * s * k, col(c[2], 0.9)); ctx.restore();
        for (const [q, a, b] of [[0.70, -3.4, 1.8], [0.78, 3.0, -1.6]]) line(ctx, [at(q, a), at(q + 0.045, a * 0.25), at(q + 0.015, b)], lw * 0.9, col(c[2], 0.85)); };
    if (behind) { inkIt(shin); drawShin(); niBoot(ctx, pr, P, L, boot, lw, o); inkIt(thigh); drawThigh(); }
    else { inkIt(thigh); inkIt(shin); drawThigh(); drawShin(); }
    // the knee's folds
    for (const [q, a, b] of [[-0.02, 3.8, -0.5], [0.09, 4.2, 0.4]]) if (!behind || q < 0) line(ctx, [at(q, a), at(q + 0.045, a * 0.25), at(q + 0.015, b)], lw * 0.9, col(c[2], 0.85));
    ellipse(ctx, K[0], K[1], 2.2 * s * k, 2.2 * s * k); ctx.fillStyle = col(c[1], 0.22); ctx.fill();
    if (s * k > 3.2) { line(ctx, [[H[0] + n[0] * 4.6 * s * k, H[1] + n[1] * 4.6 * s * k], [mid[0] + n[0] * 3.6 * s * k, mid[1] + n[1] * 3.6 * s * k], at(0, 2.6), at(0.4, 2.2), at(0.84, 1.6)], Math.max(1.2, 0.32 * s * k), col(c[2], 0.9));
        for (const [q, a, b] of [[0.20, 4.6, 0.8], [0.45, -4.2, -0.6], [0.60, 3.8, -0.8], [0.84, -3.2, 2.6]]) line(ctx, [at(q, a), at(q + 0.05, (a + b) / 2), at(q + 0.03, b)], lw * 0.9, col(c[2], 0.8));
        const r = rngFrom((o.seed || 3) * 7 + i); for (let j = 0; j < 36; j++) { const p = at(0.45 + 0.42 * Math.sqrt(r()), (r() - 0.5) * 7.4); ctx.fillStyle = `rgba(126,108,86,${0.2 + 0.4 * r()})`; ellipse(ctx, p[0], p[1], (0.2 + r() * 0.55) * s * k, (0.2 + r() * 0.75) * s * k); ctx.fill(); } }
    if (!behind) niBoot(ctx, pr, P, L, boot, lw, o);
}
// upper arm and forearm in one sleeve. part: 'all' | 'upper' | 'fore'
function niSleeve(ctx, pr, P, A, c, part = 'all') {
    const k = P.k, S = pr(...A.S), E = pr(...A.E), W_ = pr(...A.W), s = E[2], lw = Math.max(1.4, 0.7 * s * k);
    const up = () => [[[S[0], S[1]], v2(S, E, 0.5), [E[0], E[1]]], [11.4 * s * k, 10.4 * s * k, 9.4 * s * k]], fo = () => mkTubePath(ctx, [[E[0], E[1]], v2(E, W_, 0.5), v2(E, W_, 0.93)], [9.6 * s * k, 8.6 * s * k, 7.2 * s * k]);
    const away = part === 'all' && W_[3] > E[3] + 10 * k, drawFo = () => { ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.95); ctx.lineWidth = lw * 2.2; fo(); ctx.stroke(); ctx.fillStyle = c[0]; fo(); ctx.fill(); }, drawUp = () => { const [Q, Wd] = up(); mkArm(ctx, Q, Wd, c[0], lw * 1.1, part === 'all' ? 0.5 : 0.42); line(ctx, [v2(S, E, 0.35), [E[0], E[1]]], 2.2 * s * k, col(c[1], 0.45)); };
    if (away) { drawFo(); drawUp(); }
    else { if (part !== 'upper') { ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.95); ctx.lineWidth = lw * 2.2; fo(); ctx.stroke(); } if (part !== 'fore') drawUp(); if (part !== 'upper') { ctx.fillStyle = c[0]; fo(); ctx.fill(); } }
    if (part !== 'upper') { const u = [W_[0] - E[0], W_[1] - E[1]], l = Math.hypot(u[0], u[1]) || 1, n = [-u[1] / l, u[0] / l];
        ctx.save(); fo(); ctx.clip(); line(ctx, [[E[0] + n[0] * 3.4 * s * k, E[1] + n[1] * 3.4 * s * k], [W_[0] + n[0] * 2.6 * s * k, W_[1] + n[1] * 2.6 * s * k]], 3.0 * s * k, col(c[2], 0.85)); line(ctx, [[E[0] - n[0] * 3.2 * s * k, E[1] - n[1] * 3.2 * s * k], [W_[0] - n[0] * 2.4 * s * k, W_[1] - n[1] * 2.4 * s * k]], 2.0 * s * k, col(c[1], 0.7)); ctx.restore();
        for (const q of [0.07, 0.17]) { const p = v2(E, W_, q); line(ctx, [[p[0] + n[0] * 3.8 * s * k, p[1] + n[1] * 3.8 * s * k], [p[0] + u[0] / l * 1.6 * s * k, p[1] + u[1] / l * 1.6 * s * k], [p[0] - n[0] * 2.4 * s * k, p[1] - n[1] * 2.4 * s * k]], lw * 0.8, col(c[2], 0.9)); }
        const a = v2(E, W_, 0.80), b = v2(E, W_, 0.95); poly(ctx, [[a[0] + n[0] * 4.3 * s * k, a[1] + n[1] * 4.3 * s * k], [b[0] + n[0] * 4.1 * s * k, b[1] + n[1] * 4.1 * s * k], [b[0] - n[0] * 4.1 * s * k, b[1] - n[1] * 4.1 * s * k], [a[0] - n[0] * 4.3 * s * k, a[1] - n[1] * 4.3 * s * k]]); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, lw); const bt_ = v2(a, b, 0.5); ellipse(ctx, bt_[0] + n[0] * 2 * s * k, bt_[1] + n[1] * 2 * s * k, 0.9 * s * k, 0.9 * s * k); ctx.fillStyle = '#d8ac58'; ctx.fill(); }
}
// the hand on the end of the arm; fist by default, or gripping. Returns where the grip is
function niHand(ctx, pr, P, A, o = {}) {
    const k = P.k, E = pr(...A.E), W_ = pr(...A.W), s = W_[2] * k, a = o.a ?? Math.atan2(W_[1] - E[1], W_[0] - E[0]), hs = 19 * s / 256, left = A.sd > 0;
    const G = KH.hand({ x: W_[0], y: W_[1], s: hs, a, roll: o.roll ?? (left ? -1.25 : 1.25), pitch: o.pitch ?? 0.15, h: left ? -1 : 1, K: 'm', p: o.pose || KH.mix(KH.P.fist, KH.P.relax, 0.25), arm: { len: 14, a } });
    const grip = G.palm(78, 0, -26); if (o.under) o.under(ctx, grip, s);
    KH.ks(ctx); KH.draw(ctx, [{ G, S: o.skin || SKD.pcs, ink: clamp(0.5 * s, 1.2, 2.4) }], { lt: o.lt || [-0.6, -0.72] });
    return { G, grip, s };
}
// the silhouette of the trunk: rings [height, half width, half depth] -> the two outlines
function niRings(pr, P, rings) {
    const L = [], R = [], k = P.k; for (const [h, wx, wz] of rings) { const C = P.C(h * k), S = P.side(h * k), F = P.front(h * k); let lo = null, hi = null; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, q = pr(...niV(niV(C, S, Math.cos(a) * wx * k), F, Math.sin(a) * wz * k)); if (!lo || q[0] < lo[0]) lo = q; if (!hi || q[0] > hi[0]) hi = q; } L.push(lo); R.push(hi); } return [L, R];
}
// a point on the front of the trunk (ang 0 = centre front, + toward his left side)
const niFront = (pr, P, h, wx, wz, ang = 0) => { const k = P.k; return pr(...niV(niV(P.C(h * k), P.side(h * k), Math.sin(ang) * wx * k), P.front(h * k), Math.cos(ang) * wz * k)); };
// a hanging piece of cloth (a tail, a ribbon): anchor in space, length, width; it trails and flaps behind the motion
function niTail(ctx, pr, P, anchor, o) {
    const k = P.k, N = 8, sd = o.sd || 1, S = P.side(0), F = P.F, sp = o.speed ?? 1, c = o.c, ph = TAU * 2 * P.c - 1.4 - (sd > 0 ? 0 : 1.9), Q = [], Ao = [], Ai = [], Am = [], Fd = [];
    const fr = P.run ? clamp((F[2] - 0.45) / 0.4) : 0;                             // running toward us: the panels swing out past the hips and we see their lining
    for (let i = 0; i <= N; i++) { const m = i / N, back = sp * (o.stream ?? 26) * Math.pow(m, 1.35) * (1 + 0.24 * Math.sin(ph - m * 2.6)), up = sp * (o.lift ?? 13) * m * m * (1 + 0.75 * Math.sin(ph - m * 3.1)), wave = 4.2 * m * Math.sin(ph - m * 4.4);
        Q.push(pr(...niV(niV(niV(anchor, F, -(back - wave * 0.6) * k), [0, 1, 0], (-(o.len ?? 44) * m + up * (1 - 0.5 * fr) + wave) * k), S, sd * ((o.flare ?? 7) * m + 19 * fr * Math.sin(m * Math.PI * 0.62)) * k))); }
    // a flat panel: its width is laid off across the line of its fall, in the picture, so it never turns into a blade seen edge-on
    let tip = null;
    for (let i = 0; i <= N; i++) { const m = i / N, a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], q = Q[i];
        const w = (9.2 - 2.4 * m) * k * q[2] * (0.86 + 0.14 * Math.sin(ph - m * 2.0)), fold = 0.10 + 0.55 * Math.max(0, Math.sin(ph - m * 3.0 + 0.8)) * Math.sin(Math.PI * Math.min(1, m * 1.05)), at = v => [q[0] + n[0] * w * v, q[1] + n[1] * w * v];
        Ao.push(at(sd)); Ai.push(at(-sd)); Am.push(at(-sd * (1 - 2 * fold))); Fd.push(at(0.28 * Math.sin(m * 5 + ph)));
        if (i === N) { const t_ = at(sd * 0.5); tip = [t_[0] + dx / l * 7.5 * k * q[2], t_[1] + dy / l * 7.5 * k * q[2]]; } }
    const s = Q[0][2] * k, path = () => smoothPath(ctx, Ao.concat([tip], Ai.slice().reverse()), true, 0.10), dk = v => cm(v, c[2], fr * 0.55);
    path(); ctx.fillStyle = lg(ctx, Ao[0][0], Ao[0][1], Ai[N][0], Ai[N][1], [[0, dk(c[0])], [0.55, dk(cm(c[0], c[1], 0.35))], [1, dk(c[0])]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    poly(ctx, Ai.concat([tip], Am.slice().reverse())); ctx.fillStyle = c[2]; ctx.fill(); line(ctx, Am, Math.max(1, 0.55 * s), col(INK, 0.8));      // the lining turned toward us as it flaps
    line(ctx, Fd, Math.max(1.4, 1.5 * s), col(c[2], 0.85)); line(ctx, Fd.map((q, i) => v2(q, Ao[i], 0.45)), Math.max(1, 0.8 * s), col(c[1], 0.6));
    ctx.restore(); path(); ink(ctx, Math.max(1.4, 0.75 * s));
    return Ai[N];
}
// a tall stovepipe hat on a head drawn at (x, y) with head scale hs (head units), tipped r, turned yaw
function niStovepipe(ctx, x, y, hs, r, yaw, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(hs, hs); ctx.translate(0, 120); ctx.rotate(r); ctx.translate(0, -120); const dx = yaw * 26, by = -148;
    ctx.beginPath(); ctx.ellipse(dx, by + 6, 196, 40, -yaw * 0.06, 0, TAU); ctx.fillStyle = '#0b0a10'; ctx.fill(); ink(ctx, 9);
    const crown = () => { ctx.beginPath(); ctx.moveTo(dx - 140, by); ctx.bezierCurveTo(dx - 138, by - 90, dx - 126, by - 172, dx - 136, by - 246); ctx.quadraticCurveTo(dx, by - 284, dx + 136, by - 246); ctx.bezierCurveTo(dx + 126, by - 172, dx + 138, by - 90, dx + 140, by); ctx.quadraticCurveTo(dx, by + 30, dx - 140, by); ctx.closePath(); };
    crown(); ctx.fillStyle = lg(ctx, dx - 140, 0, dx + 140, 0, [[0, '#343042'], [0.24, '#47425a'], [0.34, '#232030'], [0.8, '#17151f'], [1, '#0a0910']]); ctx.fill(); ink(ctx, 9);
    ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#0d0b12'; ctx.fillRect(dx - 150, by - 62, 300, 100); ctx.fillStyle = 'rgba(150,160,210,0.35)'; ctx.fillRect(dx - 150, by - 66, 300, 7); ctx.fillStyle = 'rgba(200,190,230,0.20)'; ctx.fillRect(dx - 108, by - 278, 22, 220); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(dx - 150, by - 246, 300, 16); ctx.restore();
    ctx.beginPath(); ctx.ellipse(dx, by - 250, 134, 28, 0, Math.PI * 1.02, Math.PI * 1.98); ink(ctx, 5, '#8a86a8', 0.6);
    if (o.badge !== false) { ellipse(ctx, dx + yaw * 70, by - 36, 26, 24); ctx.fillStyle = '#c89c48'; ctx.fill(); ink(ctx, 6); ellipse(ctx, dx + yaw * 70 - 6, by - 43, 8, 6); ctx.fillStyle = '#ffe8b0'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(dx - 196, by + 4); ctx.quadraticCurveTo(dx, by + 62, dx + 196, by + 4); ink(ctx, 14, '#14121a', 1); ctx.beginPath(); ctx.moveTo(dx - 186, by + 1); ctx.quadraticCurveTo(dx, by + 52, dx + 186, by + 1); ink(ctx, 4, '#7c78a0', 0.7);
    ctx.restore();
}
// the bellman's cocked hat, three corners, gold braid
function niTricorn(ctx, x, y, hs, r, yaw) {
    ctx.save(); ctx.translate(x, y); ctx.scale(hs, hs); ctx.translate(0, 120); ctx.rotate(r); ctx.translate(0, -120); const dx = yaw * 34, by = -150;
    const crown = [[dx - 150, by + 4], [dx - 132, by - 92], [dx - 60, by - 150], [dx + 40, by - 156], [dx + 128, by - 106], [dx + 152, by]];
    smoothPath(ctx, crown, true, 0.4); ctx.fillStyle = lg(ctx, dx - 150, 0, dx + 150, 0, [[0, '#3a2c22'], [0.5, '#221813'], [1, '#0f0a08']]); ctx.fill(); ink(ctx, 9);
    const brim = [[dx - 262, by - 22], [dx - 208, by - 84], [dx - 120, by - 46], [dx + yaw * 60, by - 20], [dx + 112, by - 52], [dx + 204, by - 96], [dx + 262, by - 30], [dx + 176, by + 24], [dx + yaw * 120, by + 62], [dx - 172, by + 26]];
    smoothPath(ctx, brim, true, 0.42); ctx.fillStyle = lg(ctx, dx - 250, by - 80, dx + 200, by + 60, [[0, '#46352a'], [0.55, '#251a14'], [1, '#120c09']]); ctx.fill(); ink(ctx, 9);
    smoothPath(ctx, brim.slice(0, 7), false, 0.42); ink(ctx, 15, '#8a6a30', 1); smoothPath(ctx, brim.slice(0, 7), false, 0.42); ink(ctx, 5, '#f2d488', 0.9);
    ellipse(ctx, dx - 150, by - 34, 20, 20); ctx.fillStyle = '#b8862f'; ctx.fill(); ink(ctx, 5);
    ctx.restore();
}
// the hand bell. (x, y): the fist; a: the way the bell's mouth points (picture angle), s px per cm
function niBell(ctx, x, y, a, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2); ctx.scale(s, s);
    ctx.beginPath(); ctx.roundRect(-2.4, -9, 4.8, 15, 2); ctx.fillStyle = lg(ctx, -2.4, 0, 2.4, 0, [[0, '#6a4024'], [0.4, '#3a2012'], [1, '#140a06']]); ctx.fill(); ink(ctx, 0.55);
    ellipse(ctx, 0, -9.6, 3.0, 2.0); ctx.fillStyle = '#b8842e'; ctx.fill(); ink(ctx, 0.5);
    ctx.beginPath(); ctx.roundRect(-3, 5.2, 6, 3.2, 1); ctx.fillStyle = '#a87428'; ctx.fill(); ink(ctx, 0.5);
    ctx.beginPath(); ctx.moveTo(-4.2, 8); ctx.bezierCurveTo(-5.4, 13, -5.0, 18, -10.4, 22.5); ctx.quadraticCurveTo(0, 27.5, 10.4, 22.5); ctx.bezierCurveTo(5.0, 18, 5.4, 13, 4.2, 8); ctx.closePath(); ctx.fillStyle = lg(ctx, -10, 0, 10, 0, [[0, '#8a5a1a'], [0.22, '#f4cf74'], [0.36, '#c89438'], [0.7, '#8a5c1c'], [1, '#3a2408']]); ctx.fill(); ink(ctx, 0.65);
    ellipse(ctx, 0, 22.8, 10.2, 2.9); ctx.fillStyle = '#2a1806'; ctx.fill(); ink(ctx, 0.55); const cl = o.clap || 0; line(ctx, [[0, 14], [cl * 6, 24.5]], 1.1, '#1c1006'); ellipse(ctx, cl * 6.4, 25.6, 2.2, 2.4); ctx.fillStyle = '#6a4a18'; ctx.fill(); ink(ctx, 0.5);
    line(ctx, [[-4.6, 17.5], [0, 19], [4.6, 17.5]], 0.5, 'rgba(255,232,170,0.8)');
    if (o.glint > 0.02) { ctx.globalCompositeOperation = 'lighter'; ellipse(ctx, -4.6, 15, 1.2, 3.4, 0.5); ctx.fillStyle = `rgba(255,240,200,${o.glint})`; ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- the people
const niJP = (base, o, j) => Object.assign({}, base, o, { j: Object.assign({}, base.j, { hat: null, glassesJ: 0 }, j) });
function niCast() {
    JF.niPc1 = niJP(JF.clerk, { age: 34, hw: 148, crown: -220, chin: 209, jaw: 1.04, ex: 62, ew: 34, by: -47, bw: 13, ny: 84, nw: 1.14, my: 141, mw: 50, neck: 74, skin: SKD.pcs, hair: HRD.pcs, iris: ['#142030', '#4e7c9c', '#aed0e0'], glassesJ: 0 }, { mous: 1.6 });
    JF.niPc2 = niJP(JF.clerk, { hw: 138, crown: -218, jaw: 0.94, by: -46, bw: 11, skin: SKD.pcs, hair: ['#120a08', '#2e1a10', '#6a4428'], neck: 66, glassesJ: 0 }, { mous: 0.4, stub: 0.7 });
    JF.niBell = niJP(JF.carman, { age: 58, hair: ['#5c5450', '#9a928a', '#e6e0d4'], hw: 150, nw: 1.26, skin: SKD.pcs }, { beard: 'chops', mous: 1.5, old: 0.85, tired: 0.3 });
}
const NICL = {
    pc: { coat: ['#131a32', '#293660', '#050711'], tr: ['#191d30', '#363e5c', '#080910'], boot: ['#19141a', '#655e76'], belt: '#181214' },
    bell: { coat: ['#4a4c34', '#848a5c', '#1f2216'], tr: ['#4a362a', '#806250', '#20140e'], boot: ['#2c1a0e', '#b48a58'], belt: '#241408', cape: ['#565a3c', '#959c68', '#262a1a'] },
};
function niNeck(ctx, pr, P, id, yaw = 0) { const h = pr(...P.head), nk = pr(...P.neck), s = h[2] * P.k, Sk = JF[id].skin; mkTube(ctx, [[nk[0], nk[1] - 3 * s], [lerp(nk[0], h[0], 0.45), lerp(nk[1], h[1], 0.45)], [h[0] - yaw * 2 * s, h[1] + 5 * s]], [9.4 * s, 9.6 * s, 10 * s], cm(Sk.base, Sk.dark, 0.38), Math.max(1.2, 0.5 * s)); }
// head and hat. face: controls; hat 'stove' | 'tri' | null. returns [x, y, hs]
function niHeadOf(ctx, pr, P, t, id, face, o = {}) {
    const k = P.k, h = pr(...P.head), s = h[2] * k, hs = 24.5 * s / 430;
    const F = Object.assign({ yaw: clamp(P.psi * 1.15 + (o.yaw || 0), -1, 1), pitch: 0.03, roll: o.roll || 0 }, face); F.blink = gzBlink(t, o.seed || 3, 2.1);
    mkHead(ctx, 'ni' + id, h[0], h[1], hs, (c, X, Y) => dsHead(c, id, X, Y, hs, F, o.Lt || PCLT.cold, t, {}));
    if (o.hat === 'stove') niStovepipe(ctx, h[0], h[1], hs, F.roll, F.yaw, o); else if (o.hat === 'tri') niTricorn(ctx, h[0], h[1], hs, F.roll, F.yaw);
    return [h[0], h[1], hs];
}
// the collar that stands round the neck
function niCollar(ctx, pr, P, c, o = {}) {
    const k = P.k, pts = [], up = []; for (let i = 0; i <= 12; i++) { const a = -1.9 + 3.8 * i / 12; pts.push(niFront(pr, P, 53.5, 9.6, 9.0, a)); up.push(niFront(pr, P, 59.5 - 2.2 * Math.max(0, Math.cos(a)) ** 6, 7.6, 7.4, a)); }
    const s = pts[0][2] * k, path = () => smoothPath(ctx, pts.concat(up.reverse()), true, 0.2); path(); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, Math.max(1.2, 0.6 * s)); line(ctx, up.slice(2, -2), Math.max(1, 0.5 * s), col(c[1], 0.8));
    if (o.num) { for (const [a, ch] of [[-0.42, 'B'], [-0.22, '1'], [0.22, '2'], [0.42, '7']]) { const q = niFront(pr, P, 55.6, 9.4, 9.2, a); ctx.fillStyle = '#e0c070'; ctx.font = `700 ${2.6 * s}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, q[0], q[1]); } }
}
function niTrunk(ctx, pr, P, c, rings, lit) {
    const [L, R] = niRings(pr, P, rings), path = () => smoothPath(ctx, L.concat(R.slice().reverse()), true, 0.3), m = Math.floor(rings.length / 2), s = L[m][2] * P.k;
    path(); ctx.fillStyle = lg(ctx, L[m][0], 0, R[m][0], 0, lit < 0 ? [[0, c[1]], [0.22, c[0]], [0.66, c[0]], [0.72, c[2]], [1, c[2]]] : [[0, c[2]], [0.28, c[2]], [0.34, c[0]], [0.78, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, Math.max(1.6, 0.8 * s));
    return { L, R, path, s };
}
function niHips(ctx, pr, P, c) { const C = [...P.hips.map(h => { const q = pr(...h); return [q[0], q[1] - 2 * q[2], 9.4 * q[2] * P.k]; }), (() => { const q = pr(...P.C(9 * P.k)); return [q[0], q[1], 12.5 * q[2] * P.k]; })()]; rnHull(ctx, C); ctx.fillStyle = c[0]; ctx.fill(); }
// a short rain cape, or the bellman's two: rings, the back of the hem blown out behind
function niCape(ctx, pr, P, c, rings, o = {}) {
    const k = P.k, F = P.F, n = rings.length, L = [], R = [], hem = [], ph = TAU * 2 * P.c - 1.9;
    const pt = (i, a) => { const [h, wx, wz] = rings[i], u = i / (n - 1), back = Math.max(0, -Math.sin(a)), out = (o.stream ?? 14) * u * u * (0.35 + back) * (1 + 0.22 * Math.sin(ph - u * 2 + a)), up = (o.lift ?? 9) * u * u * back * (1 + 0.45 * Math.sin(ph - 1 + a * 2)) + u * u * 2.2 * Math.sin(ph + a * 3);
        return pr(...niV(niV(niV(niV(P.C(h * k), P.side(h * k), Math.cos(a) * (wx + 2.0 * u * Math.sin(ph + a)) * k), P.front(h * k), Math.sin(a) * wz * k), F, -out * k), [0, 1, 0], up * k)); };
    for (let i = 0; i < n; i++) { let lo = null, hi = null, al = 0, ah = 0; for (let j = 0; j < 24; j++) { const a = j / 24 * TAU, q = pt(i, a); if (!lo || q[0] < lo[0]) { lo = q; al = a; } if (!hi || q[0] > hi[0]) { hi = q; ah = a; } } L.push(lo); R.push(hi); if (i === n - 1) { let d = ((al - ah) % TAU + TAU) % TAU; for (let j = 1; j < 12; j++) hem.push(pt(i, ah + d * j / 12)); } }
    const s = L[1][2] * k, path = () => smoothPath(ctx, L.concat(hem.slice().reverse(), R.slice().reverse()), true, 0.28);
    path(); ctx.fillStyle = lg(ctx, L[n - 2][0], 0, R[n - 2][0], 0, [[0, c[1]], [0.24, c[0]], [0.7, c[0]], [0.76, c[2]], [1, c[2]]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); for (const a of [0.7, 1.25, 1.9, 2.45]) line(ctx, [v2(pt(1, a), pt(n - 1, a + 0.06), 0.45), pt(n - 1, a + 0.10)], 1.1 * s, col(c[2], 0.6)); line(ctx, hem.map(q => [q[0], q[1] - 2.2 * s]), 1.0 * s, col(c[1], 0.65)); ctx.restore(); path(); ink(ctx, Math.max(1.6, 0.8 * s));
}
// the long skirt of a greatcoat: the knees push it, the back streams
function niSkirtCoat(ctx, pr, P, c, o = {}) {
    const k = P.k, F = P.F, ph = TAU * 2 * P.c - 1.7, kf = P.legs.map(l => (l.K[0] - l.H[0]) * F[0] + (l.K[2] - l.H[2]) * F[2]), rings = o.rings || [[14, 14.5, 11], [2, 17, 12.5], [-16, 19, 14], [-33, 21, 16]], n = rings.length;
    const pt = (i, a) => { const [h, wx, wz] = rings[i], u = i / (n - 1), ca = Math.cos(a), sa = Math.sin(a), i_ = ca > 0 ? 0 : 1, push = sa > 0 ? Math.max(0, kf[i_]) * u * Math.min(1, Math.abs(ca) * 1.6 + 0.3) * 0.95 : 0, back = Math.max(0, -sa), stream = (o.stream ?? 20) * u * u * (0.3 + back) * (1 + 0.2 * Math.sin(ph - u * 2)), up = (o.lift ?? 12) * u * u * back * (1 + 0.5 * Math.sin(ph - 1.5));
        return pr(...niV(niV(niV(niV(P.C(Math.max(0, h) * k), P.side(h * k), ca * (wx + 2 * u * Math.sin(ph + a * 2)) * k), P.front(h * k), sa * wz * k), F, (push / k - stream) * k), [0, 1, 0], (Math.min(0, h) + up) * k)); };
    const L = [], R = [], hem = []; for (let i = 0; i < n; i++) { let lo = null, hi = null, al = 0, ah = 0; for (let j = 0; j < 24; j++) { const a = j / 24 * TAU, q = pt(i, a); if (!lo || q[0] < lo[0]) { lo = q; al = a; } if (!hi || q[0] > hi[0]) { hi = q; ah = a; } } L.push(lo); R.push(hi); if (i === n - 1) { const d = ((al - ah) % TAU + TAU) % TAU; for (let j = 1; j < 10; j++) hem.push(pt(i, ah + d * j / 10)); } }
    const s = L[1][2] * k, path = () => smoothPath(ctx, L.concat(hem.slice().reverse(), R.slice().reverse()), true, 0.22);
    path(); ctx.fillStyle = lg(ctx, L[2][0], 0, R[2][0], 0, [[0, c[1]], [0.2, c[0]], [0.68, c[0]], [0.74, c[2]], [1, c[2]]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); for (const a of [0.55, 2.2, 2.75]) line(ctx, [v2(pt(1, a), pt(2, a), 0.3), pt(2, a), pt(3, a + 0.08)], 0.9 * s, col(c[2], 0.55));
    if (o.open) { const a = 1.57, e = [pt(0, a), pt(1, a), pt(2, a + 0.12), pt(3, a + 0.26)], f = [pt(0, a), pt(1, a), pt(2, a - 0.10), pt(3, a - 0.22)]; poly(ctx, e.concat(f.slice().reverse())); ctx.fillStyle = col(c[2], 0.95); ctx.fill(); line(ctx, e, 0.9 * s, col(c[1], 0.7)); line(ctx, f, 0.9 * s, col(INK, 0.9)); }
    else { line(ctx, [pt(0, 1.45), pt(2, 1.45), pt(3, 1.55)], 1.6 * s, col(c[2], 0.9)); line(ctx, [pt(0, 1.72), pt(2, 1.75), pt(3, 1.82)], 0.9 * s, col(c[1], 0.7)); } ctx.restore(); path(); ink(ctx, Math.max(1.6, 0.8 * s));
}
// ---- a constable of 1858: stovepipe hat, swallow-tailed blue coat, one row of buttons, belt, bull's-eye lantern
function niConstable(ctx, pr, t, G, o = {}) {
    const P = niPose(G, t), k = P.k, c = o.coat || NICL.pc.coat, tr = NICL.pc.tr, boot = NICL.pc.boot, lit = o.lit ?? -1;
    const dA = P.arms.map(a => pr(...a.S)[3]), far = dA[0] > dA[1] ? 0 : 1, near = 1 - far, chest = pr(...P.C(40 * k))[3], fw = pr(...P.arms[far].W)[3], farFront = fw < chest - 7 * k;
    const dH = P.hips.map(h => pr(...h)[3]), legFar = dH[0] > dH[1] ? 0 : 1;
    const res = { P };
    const item = (i) => { const A = P.arms[i]; if (o.lantern === i) { const h = niHand(ctx, pr, P, A, { roll: A.sd > 0 ? -1.5 : 1.5, pose: KH.P.grip, lt: [-lit * 0.6, -0.72], under: (cx, g, s) => { const sw = 0.20 * Math.sin(TAU * 2 * P.c - 2.2) + 0.07 * Math.sin(t * 9); res.lamp = bullsEye(cx, g[0], g[1] - 1.2 * s, s * 0.95, { rot: sw, dir: o.beamDir ?? 0.4, k: 0.96 + 0.04 * fbm(t * 9, 3), glow: 0 }); res.ls = s; } }); return h; } return niHand(ctx, pr, P, A, { pose: o.pose && o.pose[i] }); };
    const farArm = part => { niSleeve(ctx, pr, P, P.arms[far], [cm(c[0], c[2], 0.4), c[0], c[2]], part); if (part !== 'upper') item(far); };
    farArm(farFront ? 'upper' : 'all');
    // the tails of the coat, out behind
    for (const sd of [1, -1]) niTail(ctx, pr, P, niV(niV(P.C(14 * k), P.side(0), sd * 7 * k), P.front(0), -9 * k), { sd, c, len: 45, stream: P.run ? 23 : 4, lift: P.run ? 12 : 0, flare: P.run ? 8 : 3, speed: 1 });
    niLeg(ctx, pr, P, legFar, [cm(tr[0], tr[2], 0.45), tr[0], tr[2]], boot, { seed: 7 }); niLeg(ctx, pr, P, 1 - legFar, tr, boot, { seed: 9 });
    niHips(ctx, pr, P, tr);
    niSkirtCoat(ctx, pr, P, c, { rings: [[14, 13.8, 10.6], [6, 15.2, 11.4], [-2, 16.4, 12.2], [-9, 17.4, 13]], stream: P.run ? 12 : 1, lift: P.run ? 9 : 0, open: true });
    const T = niTrunk(ctx, pr, P, c, [[9, 14.6, 11], [17, 13.4, 10.2], [28, 14.8, 11.6], [39, 17.8, 12.6], [47, 19.6, 11.6], [52, 16.5, 10], [56, 8.5, 7.5]], lit), s = T.s;
    // seams, buttons, belt, collar
    ctx.save(); T.path(); ctx.clip(); const mid = []; for (const h of [53, 47, 40, 32, 24, 15, 8]) mid.push(niFront(pr, P, h, 16, h > 36 ? 12.8 : 10.8, 0)); line(ctx, mid, Math.max(1.2, 0.8 * s), col(c[2], 0.95)); line(ctx, mid.map(q => [q[0] - lit * 1.4 * s, q[1]]), Math.max(1, 0.5 * s), col(c[1], 0.55));
    for (const sd of [-1, 1]) line(ctx, [niFront(pr, P, 50, 19, 11, sd * 1.15), niFront(pr, P, 36, 15.4, 12, sd * 0.85), niFront(pr, P, 20, 13.6, 10.4, sd * 0.78)], Math.max(1, 0.6 * s), col(c[2], 0.8));
    for (const [h0, h1, a] of [[36, 31, 0.9], [27, 24, -0.8], [33, 38, -0.95]]) line(ctx, [niFront(pr, P, h0, 16, 12, a * 1.3), niFront(pr, P, (h0 + h1) / 2 - 1.5, 15.5, 12, a * 0.8), niFront(pr, P, h1, 15, 12, a * 0.25)], Math.max(1, 0.7 * s), col(c[2], 0.8)); ctx.restore();
    for (let i = 0; i < 7; i++) { const h = 49 - i * 5.6, q = niFront(pr, P, h, 16, h > 36 ? 13.2 : 11.4, 0.07); ellipse(ctx, q[0], q[1], 1.35 * s, 1.35 * s); ctx.fillStyle = '#c9a050'; ctx.fill(); ink(ctx, Math.max(0.8, 0.4 * s)); ellipse(ctx, q[0] - 0.4 * s, q[1] - 0.45 * s, 0.45 * s, 0.4 * s); ctx.fillStyle = '#ffeab4'; ctx.fill(); }
    { const up = [], dn = []; for (let i = 0; i <= 14; i++) { const a = -1.7 + 3.4 * i / 14; up.push(niFront(pr, P, 19.4, 14.0, 10.8, a)); dn.push(niFront(pr, P, 13.6, 14.3, 11.0, a)); } poly(ctx, up.concat(dn.slice().reverse())); ctx.fillStyle = NICL.pc.belt; ctx.fill(); ink(ctx, Math.max(1, 0.55 * s)); line(ctx, up, Math.max(0.8, 0.45 * s), 'rgba(170,160,200,0.45)'); const q = niFront(pr, P, 16.4, 14.2, 11.6, 0.06); ctx.beginPath(); ctx.roundRect(q[0] - 3.2 * s, q[1] - 2.8 * s, 6.4 * s, 5.6 * s, 1.2 * s); ctx.fillStyle = '#c0a060'; ctx.fill(); ink(ctx, Math.max(1, 0.5 * s)); }
    if (o.cape) niCape(ctx, pr, P, o.cape, [[56, 9, 8.4], [50.5, 22, 13.5], [42, 24.5, 16], [31, 26, 18]], { stream: P.run ? 18 : 2, lift: P.run ? 12 : 0 });
    niNeck(ctx, pr, P, o.id || 'niPc1', o.headYaw || 0); niCollar(ctx, pr, P, c, { num: (o.num ?? 1) && s > 3 });
    res.head = niHeadOf(ctx, pr, P, t, o.id || 'niPc1', o.face || {}, { hat: 'stove', yaw: o.headYaw || 0, roll: o.headRoll ?? P.th * 0.12 * Math.sign(P.psi || 1), seed: o.seed || 4, Lt: o.Lt });
    niSleeve(ctx, pr, P, P.arms[near], c, 'all');
    if (near === 0) { const E = pr(...P.arms[0].E), W_ = pr(...P.arms[0].W), u = [W_[0] - E[0], W_[1] - E[1]], l = Math.hypot(...u) || 1, n = [-u[1] / l, u[0] / l], ss = W_[2] * k; for (let i = 0; i < 5; i++) { const q = v2(E, W_, 0.56 + i * 0.042); line(ctx, [[q[0] - n[0] * 4.3 * ss, q[1] - n[1] * 4.3 * ss], [q[0] + n[0] * 4.3 * ss, q[1] + n[1] * 4.3 * ss]], 1.15 * ss, i % 2 ? '#2a4a9a' : '#e8eaf2'); } }
    item(near);
    if (farFront) farArm('fore');
    return res;
}
// ---- the town bellman: cocked hat, long greatcoat with its capes, the big brass hand bell
function niBellman(ctx, pr, t, G, o = {}) {
    const P = niPose(G, t), k = P.k, C = NICL.bell, lit = o.lit ?? -1, ringArm = o.ring ?? 1, res = { P };
    const dA = P.arms.map(a => pr(...a.S)[3]), far = dA[0] > dA[1] ? 0 : 1, near = 1 - far, chest = pr(...P.C(40 * k))[3];
    const dH = P.hips.map(h => pr(...h)[3]), legFar = dH[0] > dH[1] ? 0 : 1;
    const item = i => { const A = P.arms[i]; if (i !== ringArm) return niHand(ctx, pr, P, A, {}); const E = pr(...A.E), W_ = pr(...A.W), fa = Math.atan2(W_[1] - E[1], W_[0] - E[0]), ba = o.bellA ? o.bellA(t) : Math.PI / 2;
        return niHand(ctx, pr, P, A, { pose: KH.P.grip, roll: A.sd > 0 ? -1.6 : 1.6, under: (cx, g, s) => { res.bell = [g[0], g[1], s]; niBell(cx, g[0], g[1], ba, s * 1.12, { clap: o.clap ? o.clap(t) : 0, glint: o.glint ? o.glint(t) : 0 }); } }); };
    const arm = (i, part) => { const A = P.arms[i]; niSleeve(ctx, pr, P, A, i === far ? [cm(C.coat[0], C.coat[2], 0.4), C.coat[0], C.coat[2]] : C.coat, part); if (part !== 'upper') item(i); };
    const farFront = pr(...P.arms[far].W)[3] < chest - 7 * k;
    arm(far, farFront ? 'upper' : 'all');
    niLeg(ctx, pr, P, legFar, [cm(C.tr[0], C.tr[2], 0.45), C.tr[0], C.tr[2]], C.boot, { seed: 11 }); niLeg(ctx, pr, P, 1 - legFar, C.tr, C.boot, { seed: 13 });
    niHips(ctx, pr, P, C.tr);
    const sm = o.stream ?? 1;
    niSkirtCoat(ctx, pr, P, C.coat, { stream: P.run ? 24 * sm : 2, lift: P.run ? 16 * sm : 0 });
    const T = niTrunk(ctx, pr, P, C.coat, [[10, 15.5, 12], [17, 14.6, 11.4], [28, 16.6, 13], [39, 19, 13.6], [47, 20.6, 12.4], [52, 17, 11], [56, 9, 8]], lit), s = T.s;
    { const up = [], dn = []; for (let i = 0; i <= 14; i++) { const a = -1.7 + 3.4 * i / 14; up.push(niFront(pr, P, 18, 15.4, 12.2, a)); dn.push(niFront(pr, P, 12.5, 15.8, 12.4, a)); } poly(ctx, up.concat(dn.slice().reverse())); ctx.fillStyle = C.belt; ctx.fill(); ink(ctx, Math.max(1, 0.55 * s)); const q = niFront(pr, P, 15.2, 15.6, 13, 0.1); ctx.strokeStyle = '#c0a060'; ctx.lineWidth = 1.3 * s; ctx.strokeRect(q[0] - 2.6 * s, q[1] - 2.4 * s, 5.2 * s, 4.8 * s); }
    { const fr = []; for (const h of [50, 40, 30, 20, 8]) fr.push(niFront(pr, P, h, 18, h > 30 ? 13.8 : 12.4, 0.12)); line(ctx, fr, Math.max(1.2, 0.8 * s), col(C.coat[2], 0.9)); for (const h of [44, 34, 25, 9, -2, -13]) { const q = niFront(pr, P, h, 18, h > 30 ? 14.2 : h > 0 ? 12.8 : 15, 0.24); ellipse(ctx, q[0], q[1], 1.5 * s, 1.5 * s); ctx.fillStyle = '#2a1c12'; ctx.fill(); ink(ctx, Math.max(0.8, 0.4 * s)); ellipse(ctx, q[0] - 0.45 * s, q[1] - 0.5 * s, 0.5 * s, 0.45 * s); ctx.fillStyle = '#c8a070'; ctx.fill(); }
      for (const [h0, a0, h1, a1] of [[36, -1.1, 24, -0.35], [30, 1.15, 21, 0.45], [15, -1.0, 6, -0.3]]) line(ctx, [niFront(pr, P, h0, 17, 12.6, a0), niFront(pr, P, (h0 + h1) / 2 - 2, 16.5, 12.8, (a0 + a1) / 2), niFront(pr, P, h1, 16, 12.6, a1)], Math.max(1, 0.9 * s), col(C.coat[2], 0.75)); }
    niCape(ctx, pr, P, C.cape, [[56, 9.2, 8.6], [51, 23, 14.5], [42, 26.5, 17.5], [28, 29, 20]], { stream: P.run ? 19 * sm : 3, lift: P.run ? 14 * sm : 0 });
    niCape(ctx, pr, P, [cm(C.cape[0], C.cape[1], 0.18), C.cape[1], C.cape[2]], [[57.5, 8.6, 8.0], [53, 19, 13], [46, 23.5, 16], [39, 25, 17]], { stream: P.run ? 12 * sm : 2, lift: P.run ? 9 * sm : 0 });
    // the red neckerchief and its ends
    { const a = niFront(pr, P, 56, 9.4, 9.4, -0.55), b = niFront(pr, P, 56, 9.4, 9.4, 0.55), m = niFront(pr, P, 49, 10, 14, 0.05), fl = P.run ? Math.sin(TAU * 2 * P.c - 2.4) : 0; poly(ctx, [a, b, m]); ctx.fillStyle = '#a02c30'; ctx.fill(); ink(ctx, Math.max(1, 0.5 * s)); mkTube(ctx, [m, [m[0] - 4 * s - 3 * s * fl, m[1] + 4 * s], [m[0] - 9 * s - 6 * s * fl, m[1] + 6 * s - 2 * s * fl]], [4 * s, 3.4 * s, 1.2 * s], '#8a2228', Math.max(1, 0.45 * s)); }
    res.head = niHeadOf(ctx, pr, P, t, 'niBell', o.face || {}, { hat: 'tri', yaw: o.headYaw || 0, roll: o.headRoll ?? -P.th * 0.10, seed: 9, Lt: o.Lt });
    arm(near, 'all');
    if (farFront) arm(far, 'fore');
    return res;
}

// ============================================================================
// THE SET: a steep Bradford street at night. Walls are painted once (u = distance from the near end, v = height), the setts are a tile.
// gy(Z) = -Z * SL: the street climbs away from us.
// ============================================================================
const NIS = { houses: { '-1': [], '1': [] }, SL: 0.12, X: 232, zn: 140, zf: -3300, S: 1.4, y1: 1500, y0: -60, win: { '-1': [], '1': [] }, lamps: [[-178, -640], [178, -1220], [-178, -2000], [178, -2750]] };
const niGy = Z => -Z * NIS.SL;
const niSt = ['#6a5a50', '#5c4e47', '#746256', '#51453f', '#665449', '#7a675a', '#584c46'];
// coursed sandstone, black with mill soot
function niStone(x, X, Y, w, h, S, seed) { const r = rngFrom(seed); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = '#2b2427'; x.fillRect(X, Y, w, h); const bh = 23 * S, rows = Math.ceil(h / bh);
    for (let j = 0; j < rows; j++) { let q = X - r() * 40 * S; const y = Y + j * bh; while (q < X + w) { const bw = (30 + r() * 46) * S, c = niSt[Math.floor(r() * niSt.length)]; x.fillStyle = cm(c, '#1c1618', r() < 0.12 ? 0.5 : 0.1 * r()); x.beginPath(); x.roundRect(q + 1, y + 1, bw - 2.4, bh - 2.4, 2.4 * S); x.fill(); x.fillStyle = 'rgba(255,226,190,0.16)'; x.fillRect(q + 3, y + 1.4, bw - 7, 1.4 * S); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(q + 3, y + bh - 3.6 * S, bw - 7, 2 * S); if (r() < 0.4) for (let k = 0; k < 3; k++) { x.fillStyle = r() < 0.6 ? 'rgba(14,10,14,0.35)' : 'rgba(220,196,160,0.12)'; ellipse(x, q + r() * bw, y + r() * bh, (1 + r() * 4) * S, (0.6 + r() * 2) * S, r() * 3); x.fill(); } q += bw; } }
    for (let i = 0; i < w / (26 * S); i++) { const a = X + r() * w, l = h * (0.15 + 0.6 * r()), y0 = Y + h * 0.5 * r() * r(); x.fillStyle = lg(x, 0, y0, 0, y0 + l, [[0, 'rgba(8,6,10,0.42)'], [1, 'rgba(8,6,10,0)']]); x.fillRect(a, y0, (3 + 12 * r()) * S, l); } x.restore(); }
function niSashPaint(x, X, Y, w, h, S, r) { // stone lintel and sill, a dark sash that holds a little sky
    x.fillStyle = '#8a7a6a'; x.fillRect(X - 9 * S, Y - 20 * S, w + 18 * S, 19 * S); x.strokeStyle = INK; x.lineWidth = 1.6 * S; x.strokeRect(X - 9 * S, Y - 20 * S, w + 18 * S, 19 * S); for (let i = 1; i < 6; i++) line(x, [[X - 9 * S + i * (w + 18 * S) / 6, Y - 19 * S], [X - 9 * S + i * (w + 18 * S) / 6 + (i - 3) * 2 * S, Y - 2 * S]], S, 'rgba(30,20,20,0.6)');
    x.fillStyle = '#0c0b14'; x.fillRect(X - 3 * S, Y - 2 * S, w + 6 * S, h + 4 * S); x.fillStyle = lg(x, X, Y, X + w, Y + h, [[0, '#3c4a72'], [0.35, '#1a2038'], [1, '#0c0e1c']]); x.fillRect(X, Y, w, h);
    if (r() < 0.6) { x.fillStyle = 'rgba(150,140,160,0.22)'; const cw = w * (0.2 + 0.25 * r()); poly(x, [[X, Y], [X + cw, Y], [X + cw * 0.5, Y + h * 0.6], [X + cw * 0.8, Y + h], [X, Y + h]]); x.fill(); poly(x, [[X + w, Y], [X + w - cw, Y], [X + w - cw * 0.5, Y + h * 0.6], [X + w, Y + h * 0.7]]); x.fill(); }
    poly(x, [[X + w * 0.56, Y], [X + w * 0.8, Y], [X + w * 0.3, Y + h], [X + w * 0.06, Y + h]]); x.fillStyle = 'rgba(160,186,240,0.10)'; x.fill();
    const fr = '#6e665c', bar = (a, b, c, d) => { x.fillStyle = fr; x.fillRect(a, b, c, d); x.strokeStyle = 'rgba(10,6,10,0.8)'; x.lineWidth = 0.8 * S; x.strokeRect(a, b, c, d); }; bar(X - 3 * S, Y - 2 * S, 5 * S, h + 4 * S); bar(X + w - 2 * S, Y - 2 * S, 5 * S, h + 4 * S); bar(X, Y - 3 * S, w, 5 * S); bar(X, Y + h * 0.49, w, 6 * S); bar(X + w / 3 - 1.2 * S, Y, 2.4 * S, h); bar(X + 2 * w / 3 - 1.2 * S, Y, 2.4 * S, h); bar(X, Y + h * 0.25, w, 2.4 * S); bar(X, Y + h * 0.75, w, 2.4 * S);
    x.fillStyle = '#9a8a76'; x.fillRect(X - 12 * S, Y + h + 2 * S, w + 24 * S, 11 * S); x.strokeStyle = INK; x.lineWidth = 1.6 * S; x.strokeRect(X - 12 * S, Y + h + 2 * S, w + 24 * S, 11 * S); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(X - 9 * S, Y + h + 13 * S, w + 18 * S, 8 * S);
}
function niWallPaint(side) {
    const S = NIS.S, len = NIS.zn - NIS.zf, c = mkCanvas(Math.round(len * S), Math.round((NIS.y1 - NIS.y0) * S)), x = c.getContext('2d'), r = rngFrom(side < 0 ? 301 : 812), Yp = y => (NIS.y1 - y) * S;
    const U = u => side < 0 ? u * S : (len - u) * S;                                  // u = cm from the near end
    let u = 0, i = 0;
    while (u < len) {
        const w = 330 + Math.floor(r() * 190), u1 = Math.min(len, u + w), Zfar = NIS.zn - u1, floor = niGy(Zfar) - 4, tall = r() < 0.55, top = floor + (tall ? 690 : 545) + r() * 70, X0 = Math.min(U(u), U(u1)), Wd = Math.abs(U(u1) - U(u));
        NIS.houses[side].push({ Z0: NIS.zn - u, Z1: Zfar, top, floor });
        // slate roof
        const ry = Yp(top), rh = 92 * S; poly(x, [[X0, ry], [X0 + 20 * S, ry - rh], [X0 + Wd - 20 * S, ry - rh], [X0 + Wd, ry]]); x.fillStyle = lg(x, 0, ry - rh, 0, ry, [[0, '#5c5c86'], [0.5, '#3a3a5e'], [1, '#22203a']]); x.fill(); ink(x, 2.4 * S);
        for (let y = ry - rh + 9 * S; y < ry; y += 11 * S) { line(x, [[X0 + 6 * S, y], [X0 + Wd - 6 * S, y]], S, 'rgba(10,8,26,0.6)'); for (let q = X0 + 10 * S + r() * 16 * S; q < X0 + Wd - 10 * S; q += 19 * S) line(x, [[q, y], [q, y + 11 * S]], S, 'rgba(10,8,26,0.4)'); } line(x, [[X0 + 20 * S, ry - rh], [X0 + Wd - 20 * S, ry - rh]], 3 * S, '#aab4ee');
        // the face of the house
        niStone(x, X0, ry, Wd, (top - floor) * S, S, i * 13 + (side < 0 ? 5 : 77));
        // plinth down to the sloping street
        { const a = U(u), b = U(u1), ga = Yp(niGy(NIS.zn - u) - 3), gb = Yp(niGy(Zfar) - 3); x.save(); poly(x, [[a, Yp(floor) - 1], [b, Yp(floor) - 1], [b, gb], [a, ga]]); x.clip(); niStone(x, X0, Yp(floor), Wd, (floor - niGy(NIS.zn - u) + 40) * S, S, i * 3 + 9); x.fillStyle = 'rgba(14,10,20,0.45)'; x.fillRect(X0, Yp(floor), Wd, 400 * S); x.restore(); line(x, [[a, Yp(floor)], [b, Yp(floor)]], 3 * S, '#8a7a6a'); line(x, [[a, ga], [b, gb]], 3 * S, 'rgba(8,6,10,0.8)'); }
        // eaves stone and gutter
        x.fillStyle = '#948470'; x.fillRect(X0 - 2 * S, ry - 2 * S, Wd + 4 * S, 13 * S); x.strokeStyle = INK; x.lineWidth = 2 * S; x.strokeRect(X0 - 2 * S, ry - 2 * S, Wd + 4 * S, 13 * S); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(X0, ry + 11 * S, Wd, 12 * S);
        // sash windows: two or three across, one or two floors over the ground floor
        const n = w > 440 ? 3 : 2, floors = tall ? [floor + 330, floor + 520] : [floor + 345];
        for (const fy of floors) for (let k = 0; k < n; k++) { const uc = u + w * (k + 0.5) / n, ww = 82, hh = 128; if (uc + ww / 2 > len) continue; const xa = Math.min(U(uc - ww / 2), U(uc + ww / 2)); niSashPaint(x, xa, Yp(fy + hh), ww * S, hh * S, S, r); NIS.win[side].push({ Z0: NIS.zn - (uc - ww / 2), Z1: NIS.zn - (uc + ww / 2), Y0: fy, Y1: fy + hh, seed: NIS.win[side].length * 7 + (side < 0 ? 1 : 4) }); }
        // door with its fanlight and step, and a ground-floor window
        { const ud = u + w * (i % 2 ? 0.22 : 0.74), xa = Math.min(U(ud - 52), U(ud + 52)), dh = 215; x.fillStyle = '#8c7c6a'; x.fillRect(xa - 14 * S, Yp(floor + dh + 62), 132 * S, (dh + 62) * S); x.strokeStyle = INK; x.lineWidth = 2 * S; x.strokeRect(xa - 14 * S, Yp(floor + dh + 62), 132 * S, (dh + 62) * S); x.fillStyle = '#0c0a12'; x.fillRect(xa, Yp(floor + dh + 46), 104 * S, (dh + 46) * S);
          x.fillStyle = '#20263e'; x.fillRect(xa + 5 * S, Yp(floor + dh + 40), 94 * S, 34 * S); for (let k = 1; k < 4; k++) line(x, [[xa + 52 * S, Yp(floor + dh + 6)], [xa + (5 + 94 * k / 4) * S, Yp(floor + dh + 40)]], 2 * S, '#6e665c');
          const dc = [['#3a2426', '#80504a'], ['#1e2e34', '#4e7078'], ['#2e2a1c', '#6e6440']][i % 3]; x.fillStyle = lg(x, xa, 0, xa + 104 * S, 0, [[0, dc[1]], [0.3, dc[0]], [1, '#0c080c']]); x.fillRect(xa + 5 * S, Yp(floor + dh), 94 * S, dh * S); for (const [a, b, d, e] of [[14, 14, 34, 80], [56, 14, 34, 80], [14, 108, 34, 92], [56, 108, 34, 92]]) { x.strokeStyle = 'rgba(8,4,8,0.9)'; x.lineWidth = 3 * S; x.strokeRect(xa + a * S, Yp(floor + dh - b), d * S, e * S); x.strokeStyle = 'rgba(200,170,150,0.25)'; x.lineWidth = 1.4 * S; x.strokeRect(xa + (a + 3) * S, Yp(floor + dh - b - 3), (d - 6) * S, (e - 6) * S); } ellipse(x, xa + 88 * S, Yp(floor + 104), 4 * S, 4 * S); x.fillStyle = '#c8a058'; x.fill(); x.fillStyle = '#a0907c'; x.fillRect(xa - 20 * S, Yp(floor + 9), 144 * S, 14 * S); x.strokeRect(xa - 20 * S, Yp(floor + 9), 144 * S, 14 * S);
          const uw = u + w * (i % 2 ? 0.68 : 0.28), wa = Math.min(U(uw - 55), U(uw + 55)); if (uw + 55 < len) { niSashPaint(x, wa, Yp(floor + 232), 110 * S, 140 * S, S, r); NIS.win[side].push({ Z0: NIS.zn - (uw - 55), Z1: NIS.zn - (uw + 55), Y0: floor + 92, Y1: floor + 232, seed: NIS.win[side].length * 7 + 2, ground: 1 }); } }
        // a drainpipe in the join
        x.fillStyle = '#17141c'; x.fillRect(X0 + 3 * S, ry + 8 * S, 9 * S, (top - niGy(Zfar)) * S); x.fillStyle = 'rgba(170,180,240,0.35)'; x.fillRect(X0 + 4 * S, ry + 8 * S, 2 * S, (top - niGy(Zfar)) * S);
        u = u1; i++;
    }
    // night lies on it, and each gas lamp has burned its own warm pool into the stone
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,14,46,0.66)'; x.fillRect(0, 0, c.width, c.height);
    for (const [X, Z] of NIS.lamps) { const same = Math.sign(X) === side, cx = U(NIS.zn - Z), cy = Yp(niGy(Z) + 300), R = (same ? 430 : 620) * S; x.fillStyle = rg(x, cx, cy, 4, R, [[0, `rgba(255,186,96,${same ? 0.50 : 0.16})`], [0.35, `rgba(255,150,70,${same ? 0.20 : 0.07})`], [1, 'rgba(255,150,70,0)']]); x.fillRect(cx - R, cy - R, R * 2, R * 2); }
    x.fillStyle = lg(x, 0, 0, 0, c.height, [[0, 'rgba(90,110,190,0.16)'], [0.4, 'rgba(20,20,50,0)'], [1, 'rgba(8,6,16,0.18)']]); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
    return c;
}
// what stands across the roofs and faces us: the gable end of a taller neighbour and the stacks on the party walls
function niRoofs(ctx, cam, side) {
    const pr = camPr(cam), H_ = NIS.houses[side], X = side * NIS.X;
    for (let i = H_.length - 1; i >= 0; i--) { const h = H_[i], near = H_[i - 1], Z = h.Z0, Q = (a, y) => pr(X + side * a, y, Z), s = Q(0, h.top)[2]; if (cam.z - Z < 420 || Q(0, h.top)[1] < -400) continue;
        const nt = near ? near.top : h.floor, lw = Math.max(1, 2.4 * s);
        if (h.top > nt + 20) { poly(ctx, [Q(0, nt - 40), Q(0, h.top), Q(95, h.top + 96), Q(210, h.top), Q(210, nt - 40)]); ctx.fillStyle = lg(ctx, Q(0, 0)[0], 0, Q(210, 0)[0], 0, [[0, '#3a3448'], [1, '#191628']]); ctx.fill(); ink(ctx, lw); line(ctx, [Q(0, h.top), Q(95, h.top + 96), Q(210, h.top)], Math.max(1.2, 9 * s), '#565078'); line(ctx, [Q(0, h.top + 6), Q(95, h.top + 103)], Math.max(1, 3 * s), 'rgba(170,186,250,0.75)');
            for (let y = nt; y < h.top; y += 24) line(ctx, [Q(4, y), Q(206, y)], Math.max(0.8, s), 'rgba(8,6,16,0.45)'); }
        const base = Math.max(h.top, nt) + 30, a0 = 45, a1 = 150, y1 = base + 118;
        poly(ctx, [Q(a0, base - 40), Q(a0, y1), Q(a1, y1), Q(a1, base - 40)]); ctx.fillStyle = lg(ctx, Q(a0, 0)[0], 0, Q(a1, 0)[0], 0, [[0, '#4a4256'], [1, '#1e1a2c']]); ctx.fill(); ink(ctx, lw); line(ctx, [Q(a0 + 3, base - 30), Q(a0 + 3, y1)], Math.max(1, 3 * s), 'rgba(170,186,250,0.6)'); for (let y = base; y < y1; y += 22) line(ctx, [Q(a0 + 2, y), Q(a1 - 2, y)], Math.max(0.8, s), 'rgba(8,6,16,0.4)');
        poly(ctx, [Q(a0 - 8, y1), Q(a0 - 8, y1 + 13), Q(a1 + 8, y1 + 13), Q(a1 + 8, y1)]); ctx.fillStyle = '#5e5468'; ctx.fill(); ink(ctx, lw);
        for (let k = 0; k < 4; k++) { const a = a0 + 6 + k * 26; poly(ctx, [Q(a, y1 + 13), Q(a + 2, y1 + 44 + (k % 2) * 8), Q(a + 15, y1 + 44 + (k % 2) * 8), Q(a + 17, y1 + 13)]); ctx.fillStyle = k % 2 ? '#4e2c30' : '#62363a'; ctx.fill(); ink(ctx, lw * 0.7); }
    }
}
// a wall X = const in perspective: vertical slices of its painted sheet, each pinned to the pavement line at both ends
function niWallDraw(ctx, cam, tex, side) {
    const X = side * NIS.X, S = NIS.S, len = NIS.zn - NIS.zf, d0 = Math.max(150, cam.z - NIS.zn, cam.f * Math.abs(X - cam.x) / 640), d1 = cam.z - NIS.zf, N = Math.ceil(Math.log(d1 / d0) / 0.0048), pr = camPr(cam); let p = null, pz = 0;
    for (let i = 0; i <= N; i++) { const d = d1 * Math.pow(d0 / d1, i / N), Z = cam.z - d, t_ = pr(X, NIS.y1, Z), b_ = pr(X, NIS.y0, Z), g_ = pr(X, niGy(Z), Z), q = [t_[0], t_[1], b_[1], g_[1]];
        if (p) { const L = side < 0 ? q : p, R = side < 0 ? p : q, zL = side < 0 ? Z : pz, zR = side < 0 ? pz : Z;
            if (R[0] > -6 && L[0] < W + 6 && R[0] - L[0] > 0.02) { const uL = side < 0 ? (NIS.zn - zL) * S : (len - (NIS.zn - zL)) * S, uR = side < 0 ? (NIS.zn - zR) * S : (len - (NIS.zn - zR)) * S, du = uR - uL, sm = ((L[2] - L[1]) + (R[2] - R[1])) / 2 / tex.height, vL = (NIS.y1 - niGy(zL)) * S, vR = (NIS.y1 - niGy(zR)) * S, f0 = L[3] - sm * vL, c = (R[3] - f0 - sm * vR) / du, ax = (R[0] - L[0]) / du;
                ctx.save(); ctx.beginPath(); ctx.moveTo(L[0] - 0.6, L[1]); ctx.lineTo(R[0] + 0.6, R[1]); ctx.lineTo(R[0] + 0.6, R[2] + 1); ctx.lineTo(L[0] - 0.6, L[2] + 1); ctx.closePath(); ctx.clip(); ctx.transform(ax, c, 0, sm, L[0], f0); const sx = Math.max(0, uL - 2), sw = Math.min(tex.width - sx, du + 4); if (sw > 0) ctx.drawImage(tex, sx, 0, sw, tex.height, sx - uL, 0, sw, tex.height); ctx.restore(); } }
        p = q; pz = Z; }
}
// a window that wakes: the room behind it, curtains, the bars of the sash against the light. k: 0..1
function niLitWindow(ctx, pr, X, w, k, o = {}) {
    if (k <= 0.01) return null; const Q = (u, v) => pr(X, lerp(w.Y0, w.Y1, v), lerp(w.Z0, w.Z1, u)), A = [Q(0, 1), Q(1, 1), Q(1, 0), Q(0, 0)], c = Q(0.5, 0.5), s = c[2], flick = 0.92 + 0.08 * fbm((o.t || 0) * 7, w.seed);
    if (Math.max(...A.map(p => p[0])) < -20 || Math.min(...A.map(p => p[0])) > W + 20) return null;
    ctx.save(); ctx.globalAlpha = clamp(k); poly(ctx, A); ctx.fillStyle = rg(ctx, c[0], c[1] + 8 * s, 2, 110 * s, [[0, '#fff0bc'], [0.35, '#f8b658'], [1, '#a4521e']]); ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(120,52,20,0.75)'; poly(ctx, [Q(0, 1), Q(0.34, 1), Q(0.14, 0.45), Q(0.2, 0), Q(0, 0)]); ctx.fill(); poly(ctx, [Q(1, 1), Q(0.66, 1), Q(0.88, 0.45), Q(0.82, 0), Q(1, 0)]); ctx.fill();
    if (o.who) o.who(ctx, Q, s);
    for (const u of [1 / 3, 2 / 3]) line(ctx, [Q(u, 0), Q(u, 1)], Math.max(1, 2.6 * s), '#3a1e10'); for (const v of [0.25, 0.75]) line(ctx, [Q(0, v), Q(1, v)], Math.max(1, 2.2 * s), '#3a1e10'); line(ctx, [Q(0, 0.5), Q(1, 0.5)], Math.max(1.4, 6 * s), '#2a150a');
    ctx.restore(); ctx.save(); poly(ctx, A); ink(ctx, Math.max(1.2, 3 * s)); ctx.restore();
    glow(ctx, c[0], c[1], 190 * s, '#ffb860', 0.34 * k * flick); return [c[0], c[1], s];
}
// ---------------------------------------------------------------- the ground: setts in the road, flags at the sides; a second tile says where water stands
function niGroundPaint(S = 2.2, h = 620, seed = 23) {
    const w = NIS.X * 2, T = mtSetts(w, h, S, seed), x = T.c.getContext('2d'), z = T.wet.getContext('2d'), Wp = T.c.width, Hp = T.c.height, r = rngFrom(91), X = v => (v + NIS.X) * S;
    for (const [a, b] of [[-NIS.X, -150], [150, NIS.X]]) { x.fillStyle = '#4a4854'; x.fillRect(X(a), 0, (b - a) * S, Hp); z.fillStyle = '#4a4a4a'; z.fillRect(X(a), 0, (b - a) * S, Hp); for (let j = 0; j < 7; j++) { const y = j * Hp / 7; line(x, [[X(a), y], [X(b), y]], 4, '#161420'); line(x, [[X(a), y + 4], [X(b), y + 4]], 2, 'rgba(220,224,255,0.20)'); const q = X(a) + (j % 2 ? 0.35 : 0.7) * (b - a) * S; line(x, [[q, y], [q, y + Hp / 7]], 4, '#161420'); z.fillStyle = '#000'; z.fillRect(X(a), y - 2, (b - a) * S, 5); } for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(12,8,20,0.35)' : 'rgba(210,214,240,0.10)'; ellipse(x, X(a) + r() * (b - a) * S, r() * Hp, 2 + r() * 8, 1 + r() * 4, r() * 3); x.fill(); } }
    for (const g of [-150, 150]) { x.fillStyle = '#75707c'; x.fillRect(X(g) - 9, 0, 18, Hp); x.fillStyle = '#0e0c16'; x.fillRect(X(g) + (g < 0 ? 9 : -27), 0, 18, Hp); x.fillStyle = 'rgba(160,180,240,0.4)'; x.fillRect(X(g) + (g < 0 ? 13 : -21), 0, 7, Hp); z.fillStyle = '#fff'; z.fillRect(X(g) + (g < 0 ? 9 : -27), 0, 18, Hp); }
    for (let i = 0; i < 26; i++) { const a = X(-130 + r() * 260), b = r() * Hp, rx = (10 + r() * 34) * S, ry = rx * (0.5 + 0.5 * r()); z.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(z, a, b, rx, ry, r()); z.fill(); x.fillStyle = 'rgba(14,16,34,0.45)'; ellipse(x, a, b, rx * 0.9, ry * 0.9, 0); x.fill(); }
    x.fillStyle = 'rgba(10,14,44,0.34)'; x.fillRect(0, 0, Wp, Hp);
    const mip = c => { const M = [c]; for (let k = 1; k < 4; k++) { const p = M[k - 1], q = mkCanvas(p.width >> 1, p.height >> 1); q.getContext('2d').drawImage(p, 0, 0, q.width, q.height); M.push(q); } return M; };
    { const I = z.getImageData(0, 0, Wp, Hp), d = I.data; for (let i = 0; i < d.length; i += 4) { const v = d[i] / 255; d[i + 3] = 255 * Math.pow(v, 2.6); d[i] = d[i + 1] = d[i + 2] = 255; } z.putImageData(I, 0, 0); }
    return { c: mip(T.c), wet: mip(T.wet), S, h };
}
// strips of the tile down the screen, for a street of slope sl. scale: draw into a smaller canvas
function niGround(ctx, cam, G, M, sl, o = {}) {
    const f = cam.f, yH = cam.hy - sl * f, k0 = o.scale ?? 1, yTop = Math.max(0, Math.ceil(yH + (cam.y + sl * cam.z) * f / 4200)), hw = G.c[0].width / G.S / 2;
    for (let y = yTop; y < H; ) { const step = y - yH < 240 ? 3 : y - yH < 560 ? 5 : 8, y1 = Math.min(H, y + step), d0 = (cam.y + sl * cam.z) / (sl + (y - cam.hy) / f), d1 = (cam.y + sl * cam.z) / (sl + (y1 - cam.hy) / f), s = f / ((d0 + d1) / 2), dz = d0 - d1, lv = clamp(Math.floor(Math.log2(Math.max(1, G.S / s * 1.6))), 0, 3), k = G.S / (1 << lv), T = M[lv];
        let v = (((-(d0 - cam.z)) % G.h) + G.h) % G.h, sh = Math.max(1, dz * k), sy = v * k; if (sy + sh > T.height) sy = Math.max(0, T.height - sh);
        let a = (cam.x - W / 2 / s + hw) * k, b = (cam.x + W / 2 / s + hw) * k, dx0 = 0, dx1 = W; const span_ = b - a; if (a < 0) { dx0 = -a / span_ * W; a = 0; } if (b > T.width) { dx1 = W - (b - T.width) / span_ * W; b = T.width; }
        if (b > a && dx1 > dx0) ctx.drawImage(T, a, sy, b - a, Math.min(sh, T.height - sy), dx0 * k0, y * k0, (dx1 - dx0) * k0, (y1 - y) * k0 + 0.7);
        y = y1; }
}
// lamps and windows lying down the wet stones: a broken column of dashes under each, only where the water stands. lights: [[X, Y, Z, strength, colour]]
const NISTREAK = {};
function niStreak(cl) { if (NISTREAK[cl]) return NISTREAK[cl]; const c = mkCanvas(128, 512), x = c.getContext('2d'), r = rngFrom(29);
    for (let i = 0; i < 420; i++) { const v = r(), y = 4 + v * 504, env = Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)), 0.8), w = (6 + 40 * r() * r()) * (0.5 + v * 0.7), cx = 64 + (r() - 0.5) * (r() * 52) * (0.4 + v); x.fillStyle = col(r() < 0.18 ? '#fff0c4' : cl, (0.18 + 0.7 * r()) * env); ellipse(x, cx, y, w / 2, 0.9 + 1.8 * r()); x.fill(); }
    x.fillStyle = lg(x, 0, 0, 0, 512, [[0, col(cl, 0)], [0.35, col(cl, 0.20)], [0.6, col(cl, 0.10)], [1, col(cl, 0)]]); ellipse(x, 64, 256, 16, 250); x.fill(); return NISTREAK[cl] = c; }
function niReflect(ctx, cam, G, sl, lights, gy, t) {
    const L = pooled('niRef', 540, 960), c = L.getContext('2d'), pr = camPr(cam); c.save(); c.scale(0.5, 0.5); c.globalCompositeOperation = 'lighter';
    let i = 0; for (const [X, Y, Z, a, cl] of lights) { i++; if (cam.z - Z < 90) continue; const g = gy(Z), base = pr(X, g, Z), mir = pr(X, g - (Y - g), Z), s = base[2]; if (base[0] < -200 || base[0] > 1280) continue;
        const y0 = base[1] + 3, y1 = mir[1] + 110 * s + 120, wd = Math.max(24, 72 * s), x = mir[0] + 3 * Math.sin(t * 5 + i);
        c.globalAlpha = clamp(a * (0.86 + 0.14 * Math.sin(t * 9 + i * 2.1))); c.drawImage(niStreak(cl || '#ffb050'), x - wd / 2 + 2 * Math.sin(t * 13 + i), y0, wd, y1 - y0); }
    c.restore();
    const M = pooled('niMask', 540, 960), m = M.getContext('2d'); niGround(m, cam, G, G.wet, sl, { scale: 0.5 });
    c.globalCompositeOperation = 'destination-in'; c.drawImage(M, 0, 0); c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(L, 0, 0, 540, 960, 0, 0, W, H); ctx.drawImage(L, 0, 0, 540, 960, 0, 0, W, H); ctx.globalAlpha = 0.10; ctx.drawImage(M, 0, 0, 540, 960, 0, 0, W, H); ctx.restore();
}
// shadows of running figures thrown on the ground by a lamp at L = [X, Y, Z]
function niShadows(ctx, cam, figs, L, gy, a = 0.5) {
    const C = pooled('niShad', 540, 960), c = C.getContext('2d'), pr = camPr(cam); c.save(); c.scale(0.5, 0.5); c.strokeStyle = '#04030e'; c.fillStyle = '#04030e'; c.lineCap = 'round'; c.lineJoin = 'round';
    const onG = P => { const g = gy(P[2]), dy = L[1] - g, k = dy / Math.max(dy * 0.12, L[1] - P[1]); const X = L[0] + (P[0] - L[0]) * Math.min(k, 6), Z = L[2] + (P[2] - L[2]) * Math.min(k, 6); if (cam.z - Z < 70) return null; return pr(X, gy(Z), Z); };
    const seg = (A, B, w) => { const p = onG(A), q = onG(B); if (!p || !q) return; c.lineWidth = w * (p[2] + q[2]) / 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
    for (const P of figs) { const k = P.k; for (const l of P.legs) { seg(l.H, l.K, 16 * k); seg(l.K, l.A, 11 * k); seg(l.A, niV(l.A, P.F, 14), 9 * k); } seg(P.C(4 * k), P.C(30 * k), 30 * k); seg(P.C(30 * k), P.C(50 * k), 37 * k); for (const q of P.arms) { seg(q.S, q.E, 11 * k); seg(q.E, q.W, 9 * k); } seg(P.neck, P.head, 18 * k); seg(P.head, niV(P.head, [0, 1, 0], 22 * k), 17 * k); }
    c.restore(); ctx.save(); ctx.globalAlpha = a; ctx.filter = 'blur(5px)'; ctx.drawImage(C, 0, 0, 540, 960, 0, 0, W, H); ctx.restore();
}
// ---------------------------------------------------------------- sky, the mills on the hill behind, the foreground iron
function niSkyPaint() {
    const c = mkCanvas(1400, 1500), x = c.getContext('2d'), r = rngFrom(66);
    x.fillStyle = lg(x, 0, 0, 0, 1350, [[0, '#0a0e28'], [0.35, '#161e46'], [0.65, '#2c3a6a'], [0.85, '#4c5e8c'], [1, '#6c7c9e']]); x.fillRect(0, 0, 1400, 1500);
    for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(226,232,255,${0.15 + 0.6 * r()})`; ellipse(x, r() * 1400, r() * 700, 0.8 + r() * 1.5, 0.8 + r() * 1.5); x.fill(); }
    const mx = 820, my = 250; glow(x, mx, my, 380, '#8aa0e8', 0.45); glow(x, mx, my, 150, '#cdd8ff', 0.5); x.fillStyle = '#e8ecfa'; ellipse(x, mx, my, 62, 62); x.fill(); for (const [a, b, d] of [[-18, -14, 17], [14, 6, 12], [-6, 26, 9], [26, -22, 7], [-30, 14, 6]]) { x.fillStyle = 'rgba(150,164,206,0.45)'; ellipse(x, mx + a, my + b, d, d * 0.85); x.fill(); }
    for (let i = 0; i < 34; i++) { const y = 140 + Math.pow(r(), 0.9) * 900, px = r() * 1400, w = 240 + r() * 460, h = 16 + r() * 46; const P = [[px - w / 2, y]]; for (let k = 1; k < 8; k++) P.push([px - w / 2 + w * k / 8, y - h * Math.sin(Math.PI * k / 8) * (0.5 + r())]); P.push([px + w / 2, y + 2]); for (let k = 7; k > 0; k--) P.push([px - w / 2 + w * k / 8, y + h * 0.3 * Math.sin(Math.PI * k / 8) * (0.6 + r() * 0.6)]); smoothPath(x, P, true, 0.5); const near = Math.hypot(px - mx, y - my) < 360; x.fillStyle = lg(x, 0, y - h, 0, y + h * 0.3, [[0, near ? 'rgba(170,186,236,0.55)' : 'rgba(78,94,146,0.5)'], [0.5, 'rgba(44,54,100,0.62)'], [1, 'rgba(22,28,62,0.6)']]); x.fill(); }
    return c;
}
// mills, chimneys and a spire at the head of the street, far and blue. 1400 x 900, the ground at y 900
function niTownPaint() {
    const c = mkCanvas(1400, 900), x = c.getContext('2d'), r = rngFrom(47), gy = 900;
    const chim = (cx, h, w) => { poly(x, [[cx - w * 0.6, gy], [cx - w * 0.36, gy - h], [cx + w * 0.36, gy - h], [cx + w * 0.6, gy]]); x.fillStyle = lg(x, cx - w * 0.6, 0, cx + w * 0.6, 0, [[0, '#262c52'], [0.6, '#343c68'], [1, '#5a689c']]); x.fill(); ink(x, 1.6, '#0c0e22'); for (const [dy, k] of [[0, 1.3], [12, 1.1], [36, 0.95]]) { x.fillStyle = '#3c4470'; x.fillRect(cx - w * 0.36 * k - 2, gy - h + dy, w * 0.72 * k + 4, 7); x.fillStyle = 'rgba(180,196,250,0.6)'; x.fillRect(cx + w * 0.36 * k - w * 0.2, gy - h + dy, w * 0.2, 7); } for (let y = gy - h + 50; y < gy; y += 9) line(x, [[cx - w * 0.5, y], [cx + w * 0.5, y]], 0.8, 'rgba(8,8,24,0.35)'); };
    chim(250, 620, 46); chim(500, 470, 34); chim(905, 690, 52); chim(1130, 540, 40); chim(690, 400, 26);
    const mill = (a, w, h) => { x.fillStyle = lg(x, a, 0, a + w, 0, [[0, '#20264a'], [1, '#343e6a']]); x.fillRect(a, gy - h, w, h); poly(x, [[a - 4, gy - h], [a + w * 0.1, gy - h - 24], [a + w * 0.9, gy - h - 24], [a + w + 4, gy - h]]); x.fillStyle = '#1a1e3c'; x.fill(); line(x, [[a + w * 0.1, gy - h - 24], [a + w * 0.9, gy - h - 24]], 2, 'rgba(160,180,240,0.55)'); for (let yy = gy - h + 14; yy < gy - 10; yy += 24) for (let xx = a + 8; xx < a + w - 9; xx += 15) { const lit = r() < 0.10; x.fillStyle = lit ? '#e8a858' : '#141834'; x.fillRect(xx, yy, 7, 13); } };
    mill(60, 260, 250); mill(330, 200, 190); mill(540, 320, 290); mill(880, 180, 210); mill(1070, 300, 260);
    for (let i = 0; i < 18; i++) { const a = r() * 1400, w = 50 + r() * 80, h = 60 + r() * 130; poly(x, [[a, gy], [a, gy - h], [a + w / 2, gy - h - 30], [a + w, gy - h], [a + w, gy]]); x.fillStyle = i % 2 ? '#1c2040' : '#252a50'; x.fill(); line(x, [[a, gy - h], [a + w / 2, gy - h - 30], [a + w, gy - h]], 1.6, 'rgba(160,180,240,0.4)'); if (r() < 0.5) { x.fillStyle = '#f0b060'; x.fillRect(a + 12 + r() * (w - 28), gy - h + 14, 6, 9); } }
    poly(x, [[764, gy], [764, gy - 300], [784, gy - 440], [804, gy - 300], [804, gy]]); x.fillStyle = '#272c54'; x.fill(); ink(x, 1.6, '#0c0e22'); line(x, [[784, gy - 440], [804, gy - 300], [804, gy]], 2, 'rgba(170,190,250,0.6)'); ellipse(x, 784, gy - 262, 9, 9); x.fillStyle = '#f0d898'; x.fill();
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, gy - 420, 0, gy, [[0, 'rgba(100,120,170,0)'], [1, 'rgba(120,140,190,0.55)']]); x.fillRect(0, 0, 1400, 900); x.globalCompositeOperation = 'source-over';
    return c;
}
// the area railings of the nearest house, close to the lens and out of focus
function niRailPaint() {
    const c = mkCanvas(560, 900), x = c.getContext('2d'); x.filter = 'blur(4px)'; const bar = (X, top, w) => { x.fillStyle = lg(x, X - w / 2, 0, X + w / 2, 0, [[0, '#030308'], [0.7, '#0b0c18'], [1, '#3a4470']]); x.fillRect(X - w / 2, top, w, 900 - top); poly(x, [[X - w, top + 26], [X, top - 40], [X + w, top + 26], [X, top + 40]]); x.fillStyle = '#080914'; x.fill(); line(x, [[X + 1, top - 36], [X + w, top + 24]], 3, 'rgba(150,176,250,0.6)'); ellipse(x, X, top + 52, w * 0.8, w * 0.55); x.fill(); };
    for (let i = 0; i < 6; i++) bar(20 + i * 82 + (i % 2) * 3, 130 + i * 62, 21);
    for (const [y0, y1] of [[250, 620], [700, 900]]) { x.strokeStyle = '#06070f'; x.lineWidth = 26; x.beginPath(); x.moveTo(-10, y0); x.lineTo(500, y1); x.stroke(); x.strokeStyle = 'rgba(150,176,250,0.45)'; x.lineWidth = 4; x.beginPath(); x.moveTo(-10, y0 - 11); x.lineTo(500, y1 - 11); x.stroke(); }
    return c;
}
// ============================================================================
// N1 · bt(96)-bt(100): the alarm runs down the hill
// ============================================================================
const niT = { n1: () => bt(96), n2: () => bt(100), n3: () => bt(102), n4: () => bt(104), n5: () => bt(106) };
function niBellSwing(t) { // strokes on the "ands": 1 = the arm high, 0 = down on the stroke
    const ph = (((t - bt(0.5)) / JB) % 1 + 1) % 1; const up = track(ph, [[0, 0], [0.14, 0.22], [0.36, 0.06], [0.82, 1, smoother], [1, 0, t_ => t_ * t_ * t_]]);
    return { up, ph, clap: ph < 0.5 ? Math.exp(-ph * 7) * Math.cos(ph * 26) : -0.8 * smooth((ph - 0.5) / 0.4), glint: ph < 0.2 ? (1 - ph / 0.2) * 0.9 : 0 }; }
const niBellArm = t => { const b = niBellSwing(t); return { a1: lerp(0.55, 1.65, b.up), a2: lerp(1.45, 2.75, b.up), ab: lerp(0.55, 1.05, b.up), cr: -0.25 * b.up }; };
const niBellAngle = t => { const b = niBellSwing(t - 0.045), c = niBellSwing(t); return Math.PI / 2 - 1.15 * b.up + 0.55 * (c.ph < 0.3 ? Math.exp(-c.ph * 9) * Math.cos(c.ph * 17) : 0); };
const niLampArm = t => ({ a1: 0.42 + 0.14 * Math.sin(t * 13.5), a2: 1.35 + 0.10 * Math.sin(t * 13.5 - 1), ab: 0.46, cr: -0.08 });
const niShout = (t, seed, k = 1) => ({ open: k * (0.08 + 0.42 * Math.pow(Math.max(0, Math.sin(t * 8.6 + seed)), 1.5)), upper: 0.2, browPinch: 0.45, browIn: -0.05, lidU: 1.04, lidL: 0.14, smile: -0.1 });
// the bellman's arm swings against his legs like a pendulum with the weight of the bell in it; it is at either end of its swing on the "ands"
const niBellRun = (t, c, w) => ({ a1: -0.20 + 0.98 * w, a2: -0.20 + 0.98 * w + 0.62 + 0.22 * Math.max(0, w), ab: 0.58 + 0.20 * Math.max(0, w), cr: -0.14 });
const niBellTail = G => t => { const c = (G.s0 + G.v * (t - G.t0)) / G.L, b = niBellSwing(t); return Math.PI / 2 - 0.95 * Math.sin(TAU * (c - 0.11)) + 0.40 * (b.ph < 0.3 ? Math.exp(-b.ph * 9) * Math.cos(b.ph * 17) : 0); };
const niPump = (t, c, w) => ({ a1: -0.10 + 1.05 * w, a2: -0.10 + 1.05 * w + 1.30, ab: 0.36, cr: -0.06 });
// where the lens of a lantern will be, from the bones of the arm that carries it (for light that has to be laid before he is drawn)
function niLensEst(pr, P, i) { const E = pr(...P.arms[i].E), Wq = pr(...P.arms[i].W), a = Math.atan2(Wq[1] - E[1], Wq[0] - E[0]), k = Wq[2]; return [Wq[0] + Math.cos(a) * 5 * k, Wq[1] + Math.sin(a) * 5 * k + 13 * k, k]; }
function niRunners(t) {
    const T = bt(96), gy = niGy;
    return {
        a: { x0: 10, z0: -560, t0: T, psi: -0.36, v: 268, L: 238, s0: 40, gy, lean: 0.25, arms: [null, niLampArm] },
        b: { x0: 202, z0: -722, t0: T, psi: -0.46, v: 300, L: 265, s0: 74, k: 1.04, beta: 0.35, gy, lean: 0.36, kick: 1.0, arms: [niBellRun, null] },
        c: { x0: -185, z0: -1240, t0: T, psi: 0.40, v: 345, L: 268, s0: 87, k: 0.97, gy, lean: 0.29, kick: 1.1, arms: [niPump, niPump] },
    };
}
let NIA = null;
function niCamN1(t) { const u = clamp((t - bt(96)) / (4 * JB)); return { x: lerp(-8, 10, smooth(u)), y: lerp(122, 134, smooth(u)), z: lerp(0, 46, smooth(u)), f: 1200, hy: 1130 }; }
function niShotN1(ctx, t, u) {
    const cam = niCamN1(t), pr = camPr(cam), sl = NIS.SL, vy = cam.hy - sl * cam.f, G = NIA.ground, R = niRunners(t);
    ctx.drawImage(NIA.sky, -160 - cam.x * 0.05, vy - 1170);
    { const tx = -160 - cam.x * 0.3, ty = vy + 80 - 900; const L = pooled('niSmk', 540, 960), c = L.getContext('2d'); c.save(); c.scale(0.5, 0.5); for (const [a, h, w, sd] of [[250, 620, 46, 1], [905, 690, 52, 2], [1130, 540, 40, 3], [500, 470, 34, 4]]) mkSmoke(c, t, tx + a, ty + 900 - h, w * 0.9, sd * 11, { T: 4.4, n: 9, a: 0.85, drift: 6.5, rise: 2.6 }); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#56649a'; c.fillRect(0, 0, W, H); c.restore(); ctx.save(); ctx.globalAlpha = 0.7; ctx.drawImage(L, 0, 0, 540, 960, 0, 0, W, H); ctx.restore(); ctx.drawImage(NIA.town, tx, ty); }
    niGround(ctx, cam, G, G.c, sl);
    { ctx.fillStyle = lg(ctx, 0, vy, 0, H, [[0, 'rgba(96,116,170,0.55)'], [0.09, 'rgba(56,70,128,0.24)'], [0.45, 'rgba(14,18,52,0.10)'], [1, 'rgba(2,2,16,0.62)']]); ctx.fillRect(0, vy + 6, W, H - vy); }
    for (const side of [-1, 1]) { niRoofs(ctx, cam, side); niWallDraw(ctx, cam, side < 0 ? NIA.wl : NIA.wr, side); }
    // windows: a few candles already, then they wake as the bell passes
    const lit = [];
    { const wake = [[-1, 820, bt(96.5), 1], [1, 1010, bt(97), 0], [-1, 1330, bt(97.5), 0], [1, 720, bt(98), 1], [-1, 560, bt(99), 0], [1, 1550, bt(98.5), 0], [-1, 2100, bt(97), 0], [1, 2400, bt(99), 0], [1, 1900, -1, 0], [-1, 1750, -1, 0]];
      for (const [side, zz, when, who] of wake) { const w = NIS.win[side].reduce((best, q) => { const d = Math.abs((q.Z0 + q.Z1) / 2 + zz) + (q.ground ? 90 : 0); return !best || d < best[1] ? [q, d] : best; }, null)[0];
          const k = when < 0 ? 0.75 : smooth(span(t, when, when + 0.12)) * (0.85 + 0.15 * Math.exp(-Math.max(0, t - when) * 5));
          const r = niLitWindow(ctx, pr, side * (NIS.X - 1), w, k, { t, who: who ? (c, Q, s) => { const q = smooth(span(t, when + 0.14, when + 0.6)), p = Q(0.5 + 0.12 * q, 0.42); c.fillStyle = 'rgba(46,18,10,0.9)'; ellipse(c, p[0], p[1] - 24 * s, 13 * s, 15 * s); c.fill(); smoothPath(c, [[p[0] - 30 * s, p[1] + 60 * s], [p[0] - 24 * s, p[1]], [p[0], p[1] - 10 * s], [p[0] + 24 * s, p[1]], [p[0] + 30 * s, p[1] + 60 * s]], true, 0.4); c.fill(); } : null });
          if (r) lit.push([side * (NIS.X - 1), (w.Y0 + w.Y1) / 2, (w.Z0 + w.Z1) / 2, 0.42 * k]); } }
    // gas lamps, far to near
    const prG = (X, Y, Z) => pr(X, Y + niGy(Z), Z), lamps = [];
    for (let i = NIS.lamps.length - 1; i >= 0; i--) { const [X, Z] = NIS.lamps[i]; lampPool(ctx, prG, X, Z, 170, 0.42); gasLamp(ctx, prG, X, Z, t, { h: 325, seed: i * 3 + 2, haze: 0.55 }); lamps.push([X, niGy(Z) + 279, Z, 0.75]); }
    // where the runners are, their lantern, and the light it throws
    const Pa = niPose(R.a, t), Pb = niPose(R.b, t), Pc = niPose(R.c, t), lw = Pa.arms[1].W, lamp = [lw[0] - 4, lw[1] - 14, lw[2] + 6], ahead = [lamp[0] + Pa.F[0] * 120, lamp[2] + Pa.F[2] * 120];
    niReflect(ctx, cam, G, sl, lamps.concat(lit, [[lamp[0], lamp[1], lamp[2], 0.95]]), niGy, t);
    const ls = niLensEst(pr, Pa, 1);
    { const g = pr(ahead[0], niGy(ahead[1]), ahead[1]); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(g[0], g[1]); ctx.scale(1, 0.26); ctx.fillStyle = rg(ctx, 0, 0, 4, 230 * g[2], [[0, 'rgba(255,178,84,0.52)'], [0.45, 'rgba(255,150,60,0.20)'], [1, 'rgba(255,140,50,0)']]); ctx.fillRect(-240 * g[2], -240 * g[2], 480 * g[2], 480 * g[2]); ctx.restore(); }
    niShadows(ctx, cam, [Pc, Pb, Pa], lamp, niGy, 0.5);
    // the light sweeping the stone on both sides
    for (const side of [-1, 1]) { const d = Math.abs(side * NIS.X - lamp[0]), p = pr(side * NIS.X, lamp[1] + 40, lamp[2] - 120); glow(ctx, p[0], p[1], 300 * p[2], '#ffac50', 0.19 * clamp(1 - d / 560)); }
    fogBank(ctx, t, pr(0, niGy(-1900) + 80, -1900)[1], 0.17, { c: '#8a9ad0', n: 7, h: 260, speed: 42, seed: 5 });
    // the third constable, far up the hill
    const figs = (c, list) => list.forEach(fn => fn(c));
    const lightL = { mul: '#9a9cc8', warm: [[ls[0] - 30, ls[1] + 40, 430 * ls[2] / 2.4, '#ffcf8e', 0.78], [lamps[lamps.length - 1] ? pr(...lamps[lamps.length - 1].slice(0, 3))[0] : 100, 760, 500, '#ffc478', 0.45]], rims: [[5, 3, '#98b4ff', 0.62, 1.2], [-5, 2, '#ffb262', 0.55, 1.4]] };
    litLayer(ctx, c => niConstable(c, pr, t, R.c, { id: 'niPc2', face: niShout(t, 2.4, 0.8), headYaw: -0.35, seed: 6, lantern: -1 }), Object.assign({}, lightL, { mul: '#848ac0' }));
    fogBank(ctx, t, pr(0, niGy(-1050) + 50, -1050)[1], 0.11, { c: '#7c8cc4', n: 6, h: 220, speed: 60, seed: 9 });
    let Ra = null;
    litLayer(ctx, c => { const order = [[Pb, () => niBellman(c, pr, t, R.b, { ring: 0, stream: 2.3, bellA: niBellTail(R.b), clap: q => niBellSwing(q).clap, glint: q => niBellSwing(q).glint, face: niShout(t, 0.4, 0.7), headYaw: -0.05 })],
            [Pa, () => Ra = niConstable(c, pr, t, R.a, { lantern: 1, face: niShout(t, 4.1), headYaw: track(t, [[bt(96), 0.05], [bt(96.9), 0.0], [bt(97.4), 0.60], [bt(98.1), 0.50], [bt(98.6), 0.05]]), beamDir: -0.5 })]];
        order.sort((p, q) => pr(...q[0].C(30))[3] - pr(...p[0].C(30))[3]); for (const [, fn] of order) fn(c); }, lightL);
    // the lantern's own glare, on its glass; its beam thrown ahead of him onto the setts
    { const fl = 0.92 + 0.08 * fbm(t * 9, 3), l = Ra.lamp, k = Ra.ls, g = pr(ahead[0], niGy(ahead[1]), ahead[1]), d = Math.hypot(g[0] - l[0], g[1] - l[1]);
      beam(ctx, l[0], l[1], Math.atan2(g[1] - l[1], g[0] - l[0]), d, d * 0.24, 0.26 * fl);
      glow(ctx, l[0], l[1], 7 * k, '#fff2c8', 0.75 * fl); glow(ctx, l[0], l[1], 24 * k, '#ffb24e', 0.34 * fl); glow(ctx, l[0], l[1], 80 * k, '#d8863a', 0.11 * fl); }
    // thin veils near us and the iron post
    fogBank(ctx, t, 1500, 0.11, { c: '#96a4d8', n: 5, h: 380, speed: 130, seed: 14, er: 0.4 });
    ctx.drawImage(NIA.rail, -40 - cam.x * 3.0 - cam.z * 2.0, 1120 + cam.z * 2.2);
}
function niBuild() {
    if (NIA) return NIA;
    niCast(); for (const k of ['-1', '1']) { NIS.win[k].length = 0; NIS.houses[k].length = 0; }
    return NIA = { wl: niWallPaint(-1), wr: niWallPaint(1), ground: niGroundPaint(), sky: niSkyPaint(), town: niTownPaint(), rail: niRailPaint(), low: niLowWallPaint(), near: niGroundPaint(4.4, 280, 57), bill: niBillPaint(), brick: niBrickPaint(), facade: niFacadePaint(), room: niRoomPaint() };
}
// ============================================================================
// N2 · bt(100)-bt(102): at the level of the gutter. Boots come down on the beats (and the half beats), water leaps, the lamp in the puddle breaks
// ============================================================================
// a runner whose foot i strikes the ground at time tc at X = atX (world), depth Z
function niStriker(tc, atX, Z, o) { const k = o.k || 1, v = o.v, psi = o.psi, L = o.L, beta = o.beta || 0.34, lead = 0.4 * beta * L, i = o.foot || 0, side = (i ? -1 : 1) * 7 * k;
    const G = Object.assign({ gait: 'run', t0: tc, v, L, psi, beta, s0: (-i * 0.5) * L + 0 }, o); const s0 = -i * 0.5 * L; G.s0 = s0 + L * 4;                        // foot i is at phase 0 at t0: its plant is `lead` ahead of the hips
    G.x0 = atX - Math.sin(psi) * lead - Math.cos(psi) * side; G.z0 = Z - Math.cos(psi) * lead + Math.sin(psi) * side; return G; }
function niStrikes() {
    const a = niStriker(bt(100), -16, -168, { v: 290, L: 2 * 290 * JB, psi: 1.18, foot: 0 }), b = niStriker(bt(100.5), -52, -262, { v: 255, L: 2 * 255 * JB, psi: 1.05, foot: 1, k: 1.03, kick: 0.75 }), c = niStriker(bt(101), -30, -128, { v: 300, L: 2 * 300 * JB, psi: 1.24, foot: 1 });
    // where and when each boot lands: [t, X, Z, strength]
    const hit = []; for (const [G, t0, i0] of [[a, bt(100), 0], [b, bt(100.5), 1], [c, bt(101), 1]]) for (let n = -1; n <= 2; n++) { const t = t0 + n * JB, i = ((i0 + n) % 2 + 2) % 2, P = niPose(G, t + 0.002), f = P.legs[i].f.p; hit.push({ t, X: f[0] + Math.sin(G.psi) * 6, Z: f[2] + Math.cos(G.psi) * 6, k: G === b ? 0.7 : 1, seed: n * 7 + i0 * 3 + 11 }); }
    a.arms = [null, niLampArm]; return { a, b, c, hit };
}
// water thrown up by a boot: a crown of drops on their own arcs, a ragged sheet, rings left behind
function niSplash(ctx, pr, t, h, lamp) {
    const u = t - h.t; if (u < 0 || u > 0.55) return; const r = rngFrom(h.seed * 57 + 3), s = pr(h.X, 0, h.Z)[2], g = 980;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) { const v = u - j * 0.05; if (v <= 0) continue; const R = (9 + 95 * v) * h.k, a = pr(h.X - R, 0, h.Z), b = pr(h.X + R, 0, h.Z), c = pr(h.X, 0, h.Z + R * 0.75); ctx.strokeStyle = `rgba(196,212,250,${0.42 * (1 - v / 0.55) ** 1.5})`; ctx.lineWidth = Math.max(1, (1.6 - j * 0.35) * s * 0.35); ellipse(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, Math.abs(a[1] - c[1])); ctx.stroke(); }
    if (u < 0.17) { const k = u / 0.17; for (let i = 0; i < 13; i++) { const an = (i + 0.5 * r()) / 13 * TAU, rr = (6 + 24 * easeOut(k, 2) * (0.6 + 0.8 * r())) * h.k, hh = (7 + 17 * r()) * h.k * Math.sin(Math.PI * clamp(0.12 + 0.85 * k)), c = Math.cos(an), sn = Math.sin(an) * 0.7, b0 = pr(h.X + c * rr * 0.62 - sn * 2.6, 0, h.Z + sn * rr * 0.62 + c * 2.6), b1 = pr(h.X + c * rr * 0.62 + sn * 2.6, 0, h.Z + sn * rr * 0.62 - c * 2.6), tip = pr(h.X + c * rr * 1.25, hh, h.Z + sn * rr * 1.25), m = pr(h.X + c * rr * 0.8, hh * 0.72, h.Z + sn * rr * 0.8); ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.quadraticCurveTo(m[0], m[1], tip[0], tip[1]); ctx.quadraticCurveTo(m[0], m[1] + 3 * s, b1[0], b1[1]); ctx.closePath(); ctx.fillStyle = `rgba(150,178,236,${0.34 * (1 - k)})`; ctx.fill(); ctx.strokeStyle = `rgba(206,222,255,${0.42 * (1 - k)})`; ctx.lineWidth = Math.max(1, 0.22 * s); ctx.stroke(); } }
    for (let i = 0; i < 30; i++) { const an = r() * TAU, sp = (30 + 115 * r()) * h.k, up = (60 + 190 * r() * r()) * h.k, at = v => pr(h.X + Math.cos(an) * (6 + sp * v), Math.max(0, up * v - g * v * v / 2), h.Z + Math.sin(an) * (4 + sp * v * 0.7)), life = 2 * up / g; if (u > life || u < 0.03) continue; const p = at(u), q = at(Math.max(0, u - 0.016)), warm = Math.cos(an) * (lamp[0] - h.X) > 0 && r() < 0.55, al = 0.7 * (1 - u / life * 0.65);
        ctx.strokeStyle = warm ? `rgba(255,198,120,${al})` : `rgba(180,202,252,${al})`; ctx.lineWidth = Math.max(1, (0.2 + 0.45 * r()) * s * 0.5); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ellipse(ctx, p[0], p[1], ctx.lineWidth * 0.6, ctx.lineWidth * 0.8); ctx.fill(); }
    ctx.restore();
}
// the back of the close wall: the foot of a warehouse, a barred grate, a downpipe; lamp light from the left
function niLowWallPaint() {
    const c = mkCanvas(1900, 1100), x = c.getContext('2d'), r = rngFrom(33), S = 2.6; niStone(x, 0, 0, 1900, 960, S, 19);
    x.fillStyle = '#5c5260'; x.fillRect(0, 930, 1900, 36); x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(-5, 930, 1910, 36); niStone(x, 0, 966, 1900, 140, S, 5); x.fillStyle = 'rgba(6,4,12,0.45)'; x.fillRect(0, 966, 1900, 134);
    { x.fillStyle = '#6e6256'; x.fillRect(318, 640, 344, 250); x.strokeRect(318, 640, 344, 250); x.fillStyle = '#08070e'; x.fillRect(340, 662, 300, 208); for (let i = 0; i < 7; i++) { x.fillStyle = lg(x, 352 + i * 44, 0, 366 + i * 44, 0, [[0, '#3a3a50'], [1, '#101020']]); x.fillRect(352 + i * 44, 662, 13, 208); } x.fillRect(340, 752, 300, 13); }
    { x.fillStyle = lg(x, 1330, 0, 1386, 0, [[0, '#5a5a72'], [0.4, '#2a2a3c'], [1, '#0a0a14']]); x.fillRect(1330, 0, 56, 930); x.strokeRect(1330, -5, 56, 935); for (const y of [180, 520, 850]) { x.fillRect(1318, y, 80, 26); x.strokeRect(1318, y, 80, 26); } }
    // a torn old playbill
    x.save(); x.translate(900, 330); x.rotate(-0.03); x.fillStyle = '#a89c84'; x.fillRect(0, 0, 250, 330); x.strokeRect(0, 0, 250, 330); x.fillStyle = '#2a2018'; x.textAlign = 'center'; x.font = '700 46px Cinzel'; x.fillText('CIRCUS', 125, 70); x.font = '400 34px "Abril Fatface"'; x.fillText('THIS WEEK', 125, 128); x.font = '700 22px "Old Standard TT"'; x.fillText('MARKET STREET', 125, 172); for (let i = 0; i < 6; i++) x.fillRect(34 + (i % 2) * 12, 200 + i * 18, 180 - (i % 3) * 30, 4); poly(x, [[0, 250], [90, 276], [140, 250], [250, 300], [250, 330], [0, 330]]); x.fillStyle = '#4a3e44'; x.fill(); x.restore();
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(60,90,70,${0.1 + 0.25 * r()})`; ellipse(x, r() * 1900, 900 + r() * 40, 8 + r() * 40, 3 + r() * 12); x.fill(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,14,46,0.60)'; x.fillRect(0, 0, 1900, 1100); x.fillStyle = rg(x, 420, 420, 20, 900, [[0, 'rgba(255,176,90,0.46)'], [0.45, 'rgba(255,140,60,0.16)'], [1, 'rgba(255,130,50,0)']]); x.fillRect(0, 0, 1900, 1100); x.globalCompositeOperation = 'source-over';
    return c;
}
// shadows of the runners on that wall: their bones thrown from a lamp behind our left shoulder
function niWallShadows(ctx, cam, figs, L, Zw, a) {
    const C = pooled('niShad', 540, 960), c = C.getContext('2d'), pr = camPr(cam); c.save(); c.scale(0.5, 0.5); c.strokeStyle = '#03020c'; c.lineCap = 'round'; c.lineJoin = 'round';
    const on = P => { const k = (Zw - L[2]) / Math.min(-20, P[2] - L[2]); return pr(L[0] + (P[0] - L[0]) * k, L[1] + (P[1] - L[1]) * k, Zw); };
    const seg = (A, B, w) => { const p = on(A), q = on(B), k = (Zw - L[2]) / Math.min(-20, A[2] - L[2]); c.lineWidth = w * p[2] * k; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
    for (const P of figs) { const k = P.k; for (const l of P.legs) { seg(l.H, l.K, 15 * k); seg(l.K, l.A, 11 * k); seg(l.A, niV(l.A, P.F, 13), 9 * k); } seg(P.C(2 * k), P.C(30 * k), 32 * k); seg(P.C(30 * k), P.C(49 * k), 36 * k); seg(niV(P.C(14 * k), P.F, -10), niV(P.C(-24 * k), P.F, -30), 20 * k); for (const q of P.arms) { seg(q.S, q.E, 11 * k); seg(q.E, q.W, 9 * k); } seg(P.head, P.head, 24 * k); seg(niV(P.head, [0, 1, 0], 8 * k), niV(P.head, [0, 1, 0], 28 * k), 16 * k); }
    c.restore(); ctx.save(); ctx.globalAlpha = a; ctx.filter = 'blur(6px)'; ctx.drawImage(C, 0, 0, 540, 960, 0, 0, W, H); ctx.restore();
}
let NIN2 = null;
function niShotN2(ctx, t, u) {
    NIN2 = NIN2 || niStrikes(); const R = NIN2, v = clamp(u / (2 * JB)), jolt = 0;
    const cam = { x: lerp(-6, 8, v), y: 31, z: lerp(0, 5, v), f: 1400, hy: 975 }, pr = camPr(cam), G = NIA.near, Zw = -520;
    ctx.fillStyle = '#0b0a1a'; ctx.fillRect(0, 0, W, H);
    // the wall behind, and everybody's shadow racing over it
    { const tl = pr(-360, 420, Zw), br = pr(365, 0, Zw); ctx.drawImage(NIA.low, tl[0], tl[1], br[0] - tl[0], (br[1] - tl[1]) * 1100 / 960); }
    const figs = [R.b, R.a, R.c].map(g => niPose(g, t));
    niWallShadows(ctx, cam, figs, [-165, 62, -30], Zw, 0.74);
    niGround(ctx, cam, G, G.c, 0);
    { const hy = pr(0, 0, Zw)[1]; ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, 'rgba(8,8,30,0.66)'], [0.12, 'rgba(20,24,66,0.20)'], [0.55, 'rgba(20,24,66,0.05)'], [1, 'rgba(2,2,14,0.55)']]); ctx.fillRect(0, hy, W, H - hy); }
    // the lantern the first man carries, seen in the water
    const Pa = figs[1], w = Pa.arms[1].W, lamp = [w[0] + 4, w[1] - 12, w[2] + 5];
    niReflect(ctx, cam, G, 0, [[lamp[0], lamp[1], lamp[2], 0.9], [-150, 190, -430, 0.8], [210, 150, -470, 0.55, '#8aa4ff']], () => 0, t);
    // the puddle in the foreground holds the lamp: a splash shatters it and it gathers itself again
    { const px = 16, pz = -150, path = () => { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = 1 + 0.28 * hash(i * 3 + 2) - 0.14; P.push(pr(px + Math.cos(a) * 58 * rr, 0, pz + Math.sin(a) * 34 * rr)); } smoothPath(ctx, P, true, 0.5); };
        const c = pr(px, 0, pz), s = c[2], shake = R.hit.reduce((m, h) => { const d = t - h.t; return d > 0 ? Math.max(m, Math.exp(-d / 0.16) * clamp(1 - Math.hypot(h.X - px, h.Z - pz) / 210)) : m; }, 0);
        ctx.save(); path(); ctx.fillStyle = 'rgba(16,20,48,0.72)'; ctx.fill(); ctx.clip();
        // the sky and the lamp standing on their heads in it
        ctx.fillStyle = lg(ctx, 0, c[1] - 40 * s, 0, c[1] + 40 * s, [[0, 'rgba(60,76,140,0.5)'], [1, 'rgba(20,24,56,0.2)']]); ctx.fillRect(0, c[1] - 60 * s, W, 120 * s);
        const mx = pr(px - 8, -70, pz - 30)[0], my = c[1] + 1 * s; ctx.globalCompositeOperation = 'lighter';
        { const N = 40, ht = 56 * s; for (let i = 0; i < N; i++) { const v = i / (N - 1) - 0.5, yy = my + v * ht, env = Math.cos(Math.PI * v) ** 1.6, wob = shake * 15 * s * Math.sin(i * 1.9 + t * 41) + 0.7 * s * Math.sin(i * 0.8 + t * 7), wd = (2.4 + 6.5 * env + 2.2 * hash(i * 5)) * s * (1 - 0.3 * shake); ctx.fillStyle = `rgba(255,${Math.round(150 + 90 * env)},${Math.round(70 + 90 * env * env)},${0.10 + 0.34 * env})`; ellipse(ctx, mx + wob + (hash(i * 9) - 0.5) * 2.4 * s, yy, wd, ht / N * 0.82); ctx.fill(); } }
        glow(ctx, mx, my, 26 * s, '#ffb050', 0.5 * (1 - 0.5 * shake)); ctx.globalCompositeOperation = 'lighter';
        for (let i = -3; i <= 3; i++) { const yy = my + i * 4.6 * s + 1.2 * s * Math.sin(t * 3 + i), wob = shake * 13 * s * Math.sin(i * 2.3 + t * 39) + 0.8 * s * Math.sin(i * 1.3 + t * 8); line(ctx, [[mx - (7 + 5 * hash(i + 4)) * s + wob, yy], [mx + (6 + 6 * hash(i + 9)) * s + wob, yy]], 0.5 * s, `rgba(255,214,140,${0.45 - Math.abs(i) * 0.09})`); }
        ctx.globalCompositeOperation = 'source-over';
        for (const h of R.hit) { const d = t - h.t; if (d < 0 || d > 0.6) continue; const q = pr(h.X, 0, h.Z); for (let j = 0; j < 4; j++) { const rr = (16 + 150 * d - j * 9) * q[2]; if (rr <= 0) continue; ctx.strokeStyle = `rgba(206,220,255,${0.5 * (1 - d / 0.6)})`; ctx.lineWidth = 0.7 * q[2]; ellipse(ctx, q[0], q[1], rr, rr * 0.22); ctx.stroke(); } }
        ctx.restore(); path(); ctx.strokeStyle = 'rgba(170,188,240,0.45)'; ctx.lineWidth = 2; ctx.stroke(); }
    niShadows(ctx, cam, figs, [-150, 150, -20], () => 0, 0.42);
    // the runners, farthest first; lit low and warm from the lantern, cold from the moon
    const lp = niLensEst(pr, Pa, 1); let Ra = null; const lightL = { mul: '#6c6e98', warm: [[lp[0], lp[1], 620, '#ffc888', 0.62], [120, 1300, 600, '#ffb468', 0.3]], rims: [[6, 3, '#8fb0ff', 0.45, 1.4], [-6, 2, '#ffac58', 0.55, 1.6]] };
    litLayer(ctx, c => niBellman(c, pr, t, R.b, { ring: 0, bellA: niBellAngle, clap: q => niBellSwing(q).clap, glint: q => niBellSwing(q).glint }), Object.assign({}, lightL, { mul: '#585c8a' }));
    for (const h of R.hit) if (h.Z < -215) niSplash(ctx, pr, t, h, lamp);
    litLayer(ctx, c => { Ra = niConstable(c, pr, t, R.a, { lantern: 1, seed: 4 }); niConstable(c, pr, t, R.c, { id: 'niPc2', seed: 6 }); }, lightL);
    for (const h of R.hit) if (h.Z >= -215) niSplash(ctx, pr, t, h, lamp);
    { const fl = 0.92 + 0.08 * fbm(t * 9, 3), l = Ra.lamp; glow(ctx, l[0], l[1], 9 * lp[2], '#fff2c8', 0.7 * fl); glow(ctx, l[0], l[1], 54 * lp[2], '#ffb24e', 0.28 * fl); }
    fogBank(ctx, t, pr(0, 10, -380)[1], 0.16, { c: '#8a98d0', n: 7, h: 180, speed: 70, seed: 21 });
    { const Q = (x, z) => pr(x, 0.4, z); poly(ctx, [Q(-52, -74), Q(-16, -73), Q(-18, -55), Q(-58, -56)]); ctx.fillStyle = '#05050c'; ctx.fill(); ink(ctx, 7, '#1a1a2e'); for (let i = 0; i < 6; i++) { const k = i / 6; line(ctx, [Q(-50 + k * 33, -73), Q(-56 + k * 37, -56)], 13, '#20222f'); line(ctx, [Q(-49.4 + k * 33, -73), Q(-55.4 + k * 37, -56)], 3, 'rgba(150,170,230,0.45)'); }
      const r = rngFrom(12); for (let i = 0; i < 9; i++) { const q = Q(-60 + r() * 130, -52 - r() * 70), k = (2.2 + r() * 2.6) * q[2]; ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.34); ctx.rotate(r() * TAU); ctx.beginPath(); ctx.moveTo(-k, 0); ctx.quadraticCurveTo(-k * 0.3, -k * 0.75, k, 0); ctx.quadraticCurveTo(-k * 0.3, k * 0.75, -k, 0); ctx.fillStyle = ['#4a2c14', '#6a4416', '#35200e'][i % 3]; ctx.fill(); ink(ctx, 3, '#0c0806'); line(ctx, [[-k, 0], [k * 0.8, 0]], 2.4, 'rgba(230,190,120,0.35)'); ctx.restore(); } }
}
// ============================================================================
// N3 · bt(102)-bt(104): the bill goes up. The palm lands on the clap bt(103); the forearm smooths it; faces come out of the fog to read
// ============================================================================
const NIBILL = { x: 238, y: 292, w: 560, h: 772 };
const NIPASTE = { head: 'niPc1', hs: 1.0, w: 1.0, r: 1.0, torso: 'coat', sleeve: 'long', K: 'm', col: { coat: ['#151c38', '#2c3b6a', '#070a18'], shirt: ['#192140', '#324272', '#090c1c'], tie: ['#0f1324', '#202a48', '#05060e'], cuff: ['#101630', '#243158', '#050712'] } };
const NIHOLD = { head: 'niPc2', hs: 0.98, w: 0.96, r: 0.96, torso: 'coat', sleeve: 'long', K: 'm', col: { coat: ['#121831', '#27345c', '#060814'], shirt: ['#161d38', '#2c3960', '#080a18'], tie: ['#0f1324', '#202a48', '#05060e'], cuff: ['#0e132a', '#1f2a4c', '#040610'] } };
// the printed bill, painted once: borough heading, wood-letter caution, paste and damp
function niBillPaint() {
    const w = NIBILL.w, h = NIBILL.h, c = mkCanvas(w, h), x = c.getContext('2d'), r = rngFrom(58);
    x.fillStyle = '#e8ddc0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,96,60,0.10)' : 'rgba(255,250,232,0.16)'; ellipse(x, r() * w, r() * h, 0.6 + r() * 2.4, 0.5 + r() * 1.6, r() * 3); x.fill(); }
    const ink_ = '#1a120c', T = (str, y, font, size, maxW, sp = 0) => { x.font = `${font.replace('#', size)}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink_; if ('letterSpacing' in x) x.letterSpacing = sp + 'px'; x.fillText(str, w / 2, y, maxW); if ('letterSpacing' in x) x.letterSpacing = '0px'; };
    x.strokeStyle = ink_; x.lineWidth = 7; x.strokeRect(16, 16, w - 32, h - 32); x.lineWidth = 2; x.strokeRect(27, 27, w - 54, h - 54);
    T('BOROUGH OF BRADFORD', 66, '700 #px "Old Standard TT"', 33, w - 90, 2);
    line(x, [[60, 92], [w - 60, 92]], 3, ink_); line(x, [[120, 101], [w - 120, 101]], 1.4, ink_);
    T('CAUTION', 176, '400 #px "Abril Fatface"', 128, w - 70);
    line(x, [[60, 250], [w - 60, 250]], 3, ink_);
    T('POISONED', 320, '700 #px "Old Standard TT"', 106, w - 76, 1);
    T('LOZENGES', 428, '700 #px "Old Standard TT"', 106, w - 76, 1);
    x.fillStyle = ink_; x.fillRect(46, 492, w - 92, 10); for (let i = 0; i < 9; i++) { ellipse(x, 90 + i * (w - 180) / 8, 514, 4, 4); x.fill(); }
    T('DO NOT', 574, '400 #px "Abril Fatface"', 100, w - 80);
    T('EAT THEM', 672, '400 #px "Abril Fatface"', 100, w - 70);
    T('By order of the Police · 30th October 1858', 731, 'italic 700 #px "Cormorant Garamond"', 25, w - 90);
    // the grain of wood letters: little bites out of the ink
    x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(232,221,192,${0.2 + 0.5 * r()})`; ellipse(x, r() * w, 130 + r() * 580, 0.5 + r() * 1.8, 0.4 + r()); x.fill(); }
    // damp from the paste: darker blooms, runs, folds that were in his coat
    for (let i = 0; i < 12; i++) { const a = r() * w, b = r() * h, R = 40 + r() * 110; x.fillStyle = rg(x, a, b, 4, R, [[0, 'rgba(116,98,70,0.20)'], [0.8, 'rgba(116,98,70,0.10)'], [1, 'rgba(116,98,70,0)']]); x.fillRect(a - R, b - R, R * 2, R * 2); }
    for (const yy of [262, 516]) { line(x, [[0, yy], [w * 0.3, yy + 6], [w * 0.62, yy - 4], [w, yy + 5]], 3, 'rgba(96,78,54,0.28)'); line(x, [[0, yy + 4], [w * 0.3, yy + 10], [w * 0.62, yy], [w, yy + 9]], 2, 'rgba(255,252,238,0.55)'); }
    for (let i = 0; i < 16; i++) { const a = 24 + r() * (w - 48), y0 = r() * h * 0.4, l = 60 + r() * 260; line(x, [[a, y0], [a + (r() - 0.5) * 8, y0 + l]], 1.5 + r() * 3, `rgba(120,104,80,${0.10 + 0.12 * r()})`); }
    x.globalCompositeOperation = 'source-over';
    return c;
}
function niBrickPaint() {
    const c = mkCanvas(1180, 2000), x = c.getContext('2d'); mtBrick(x, 0, 0, 1180, 2000, 4.4, { kind: 'soot', seed: 17, damp: 60 });
    x.fillStyle = 'rgba(14,16,48,0.50)'; x.fillRect(0, 0, 1180, 2000);
    { const r = rngFrom(8); for (const [a, b, rr] of [[160, 300, -0.05], [1040, 1220, 0.07]]) { x.save(); x.translate(a, b); x.rotate(rr); x.fillStyle = 'rgba(110,104,96,0.6)'; x.fillRect(-120, -90, 240, 190); x.fillStyle = 'rgba(30,22,18,0.8)'; x.font = '700 44px Cinzel'; x.textAlign = 'center'; x.fillText(rr < 0 ? 'SALE' : 'MEETING', 0, -34); for (let i = 0; i < 5; i++) x.fillRect(-90 + r() * 20, -6 + i * 18, 150 + r() * 30, 5); poly(x, [[-120, 40], [-20, 66], [40, 30], [120, 72], [120, 100], [-120, 100]]); x.fillStyle = 'rgba(40,30,34,0.9)'; x.fill(); x.restore(); } }
    return c;
}
let NIQ3 = null;
function niQ3() {
    if (NIQ3) return NIQ3; const F = n => Math.round(bt(n) * 60), a = F(102), hit = F(103), z = F(104);
    const K = { x: 130, y: 1872, k: 1.14 }, M = (sx, sy) => [(sx - K.x) / K.k, (sy - K.y) / K.k];
    const P = (f, p, zz, ang, roll, pitch, pose) => [f, p[0], p[1], zz, ang, roll, pitch, pose];
    const paste = {
        seed: 4,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, -6, 4, 0.01, 0.30, 0, 6], [a + 5, -20, -6, -0.006, 0.20, 0, 22], [a + 13, 8, 6, 0.018, 0.34, 2, 14], [a + 19, -16, -4, -0.004, 0.18, 0, 30], [hit, 34, 16, 0.040, 0.46, 0, -4], [hit + 4, 38, 20, 0.044, 0.48, 0, 2], [hit + 11, 24, 8, 0.028, 0.34, 0, 10], [z - 4, 8, 0, 0.002, -0.02, 2, 6], [z + 6, 4, 0, -0.004, -0.10, 2, 4]]),
        head: mrTab(['x', 'y', 's'], [[a - 4, 4, -2, 1], [a + 13, 12, 0, 1], [hit, 26, 14, 1], [hit + 6, 20, 10, 1], [hit + 14, -6, -2, 1], [z + 6, -16, 0, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, 0.50, -0.02, 0.02], [a + 13, 0.54, 0.05, 0.04], [hit, 0.50, 0.08, 0.07], [hit + 7, 0.34, 0.04, 0.03], [hit + 15, -0.34, 0.02, -0.07], [z + 6, -0.44, 0.04, -0.09]]),
        eyes: mrTab(['lx', 'ly'], [[a - 4, 0.6, -0.15], [a + 14, 0.65, 0.12], [hit, 0.6, 0.16], [hit + 5, 0.3, 0.1], [hit + 9, -0.7, 0.05], [z + 6, -0.62, 0.08]]),
        face: seFaces([[a - 4, { press: 0.35, browPinch: 0.4, lidU: 1.0 }], [hit, { press: 0.6, browPinch: 0.55, lidL: 0.3, lidU: 0.92 }], [hit + 9, { press: 0.2, browPinch: 0.45, browIn: 0.2 }], [hit + 16, { open: 0.55, upper: 0.3, browPinch: 0.5, browIn: 0.35, lidU: 1.12 }], [hit + 22, { open: 0.18, browPinch: 0.5, browIn: 0.35, lidU: 1.08 }], [z + 6, { open: 0.46, upper: 0.25, browPinch: 0.5, browIn: 0.3, lidU: 1.1 }]]),
        blinks: [a + 9, hit + 12],
        L: seHand([P(a - 4, M(640, 742), 70, -0.95, 0.15, 0.10, 'open'), P(a + 5, M(592, 640), 190, -1.30, 0.25, 0.30, 'soft'), P(a + 13, M(684, 850), 60, -0.80, 0.12, 0.08, 'open'), P(a + 19, M(490, 812), 260, -0.80, 0.35, 0.36, 'soft'), P(hit, M(484, 1052), 26, -0.22, 0.05, 0.02, 'open'), P(hit + 3, M(492, 1064), 18, -0.20, 0.05, 0.02, 'open'),
            P(hit + 9, M(596, 1062), 24, -0.28, 0.10, 0.04, 'wipe'), P(hit + 16, M(672, 1046), 24, -0.40, 0.14, 0.04, 'wipe'), P(hit + 22, M(624, 1036), 28, -0.40, 0.14, 0.04, 'wipe'), P(z + 6, M(596, 1032), 28, -0.42, 0.14, 0.04, 'wipe')], -1, { what: 'palm' }),
        R: seHand([P(a - 4, M(122, 1470), 190, -1.22, 1.4, 0.2, 'grip'), P(a + 13, M(132, 1464), 195, -1.30, 1.4, 0.2, 'grip'), P(hit, M(106, 1486), 190, -1.08, 1.4, 0.2, 'grip'), P(hit + 16, M(104, 1468), 200, -1.34, 1.35, 0.2, 'grip'), P(z + 6, M(106, 1462), 200, -1.40, 1.35, 0.2, 'grip')], 1) };
    const K2 = { x: 912, y: 1968, k: 1.0 }, M2 = (sx, sy) => [(sx - K2.x) / K2.k, (sy - K2.y) / K2.k];
    const hold = {
        seed: 11,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, 0, 0, -0.01, -0.36, 50, 0], [hit, -4, -2, -0.016, -0.40, 54, 0], [hit + 5, -6, 4, -0.018, -0.42, 58, 2], [z + 6, 2, 0, -0.006, -0.20, 48, 0]]),
        head: mrTab(['x', 'y', 's'], [[a - 4, 4, 34, 1], [hit, -4, 38, 1], [z + 6, 10, 34, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, -0.48, -0.06, -0.04], [hit, -0.52, -0.02, -0.06], [hit + 12, -0.46, 0.06, -0.03], [hit + 20, -0.12, 0.14, 0.03], [z + 6, -0.05, 0.15, 0.04]]),
        eyes: mrTab(['lx', 'ly'], [[a - 4, -0.6, -0.2], [hit + 8, -0.62, -0.1], [hit + 13, -0.2, 0.45], [z + 6, -0.3, 0.5]]),
        face: seFaces([[a - 4, { press: 0.3, browPinch: 0.3 }], [hit, { press: 0.3, browPinch: 0.45, lidU: 0.9 }], [hit + 18, { press: 0.55, browIn: 0.5, browPinch: 0.4, sad: 0.25 }], [z + 6, { press: 0.55, browIn: 0.55, browPinch: 0.4, sad: 0.3 }]]),
        blinks: [a + 20],
        R: seHand([P(a - 4, M2(876, 772), 130, -1.62, 1.5, 0.15, 'grip'), P(a + 14, M2(870, 758), 135, -1.66, 1.5, 0.15, 'grip'), P(hit, M2(862, 784), 130, -1.70, 1.5, 0.15, 'grip'), P(hit + 6, M2(860, 764), 130, -1.70, 1.5, 0.15, 'grip'), P(z + 6, M2(878, 768), 130, -1.60, 1.5, 0.15, 'grip')], 1) };
    const man = niFolkQ(a, z, { seed: 21, hx: 214, hy: 90, in: 0.05, tilt: 0.014, tw: 0.24, dx: 16, yaw: 0.36, pitch: -0.30, roll: 0.03, blinks: [a + 26], face: [[a - 4, { press: 0.2 }], [a + 18, { lidU: 1.12, browIn: 0.4, browOut: 0.35, pupil: 0.8 }], [hit + 8, { lidU: 1.2, browIn: 0.7, browPinch: 0.35, open: 0.14, pupil: 0.65 }], [z + 6, { lidU: 1.2, browIn: 0.75, browPinch: 0.4, open: 0.18, pupil: 0.6 }]] });
    const wife = niFolkQ(a, z, { seed: 8, hx: 62, hy: 46, in: -1.0, tilt: -0.018, tw: -0.28, dx: -20, yaw: -0.50, pitch: -0.26, roll: -0.05, blinks: [a + 13], face: [[a - 4, { press: 0.25, browPinch: 0.2 }], [a + 16, { browIn: 0.55, browPinch: 0.4, lidU: 1.05, sad: 0.2 }], [hit + 4, { browIn: 0.9, browPinch: 0.55, lidU: 1.18, sad: 0.35, open: 0.10, pupil: 0.7 }], [z + 6, { browIn: 1.0, browPinch: 0.55, lidU: 1.16, sad: 0.45, press: 0.5, pupil: 0.65, wet: 0.6 }]] });
    { const h = paste.L; paste.L = (f, t) => Object.assign(h(f, t), { fix: 1, pole: [-0.30, 0.30, 1] }); }
    // they read it, faces lifted to it; then turn to each other
    man.look = mrTab(['yaw', 'pitch', 'roll'], [[a - 4, 0.58, -0.22, 0.02], [hit, 0.66, -0.36, 0.05], [hit + 9, 0.62, -0.38, 0.05], [hit + 15, 0.96, 0.02, -0.02], [z + 6, 1.0, 0.05, -0.04]]);
    man.eyes = mrTab(['lx', 'ly'], [[a - 4, 0.6, -0.6], [hit + 9, 0.7, -0.7], [hit + 13, 0.9, 0.0], [z + 6, 0.9, 0.05]]);
    man.face = seFaces([[a - 4, { press: 0.2 }], [hit, { lidU: 1.08, browPinch: 0.35, open: 0.10 }], [hit + 9, { lidU: 1.15, browIn: 0.5, browPinch: 0.45, open: 0.14 }], [hit + 17, { lidU: 1.36, browIn: 0.9, browOut: 0.4, browPinch: 0.4, open: 0.38, pupil: 0.6 }], [z + 6, { lidU: 1.36, browIn: 0.95, browPinch: 0.45, open: 0.42, pupil: 0.6 }]]); man.blinks = [a + 8];
    wife.look = mrTab(['yaw', 'pitch', 'roll'], [[a - 4, -0.62, -0.20, -0.02], [hit + 2, -0.72, -0.36, -0.05], [hit + 12, -0.70, -0.36, -0.05], [hit + 19, -0.96, 0.06, 0.03], [z + 6, -1.0, 0.10, 0.05]]);
    wife.eyes = mrTab(['lx', 'ly'], [[a - 4, -0.6, -0.6], [hit + 12, -0.7, -0.7], [hit + 16, -0.9, 0.05], [z + 6, -0.9, 0.1]]);
    wife.face = seFaces([[a - 4, { press: 0.25 }], [hit + 4, { lidU: 1.1, browIn: 0.6, browPinch: 0.4, open: 0.08 }], [hit + 20, { lidU: 1.38, browIn: 1.0, browPinch: 0.6, sad: 0.35, open: 0.34, pupil: 0.6 }], [z + 6, { lidU: 1.36, browIn: 1.05, browPinch: 0.6, sad: 0.45, open: 0.30, pupil: 0.6, wet: 0.6 }]]); wife.blinks = [a + 13];
    return NIQ3 = { paste, hold, man, wife, K, K2, a, hit, z };
}
// a paste brush held upright in a fist: ferrule, stiff bristles, paste on them
function niBrush(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-70, -16, 190, 32, 15); ctx.fillStyle = lg(ctx, 0, -16, 0, 16, [[0, '#a8744a'], [0.45, '#6a4022'], [1, '#2a160a']]); ctx.fill(); ink(ctx, 3.4); ctx.beginPath(); ctx.roundRect(116, -34, 30, 68, 6); ctx.fillStyle = lg(ctx, 0, -34, 0, 34, [[0, '#c8c0b0'], [1, '#4a4650']]); ctx.fill(); ink(ctx, 3); for (let i = 0; i < 26; i++) { const yy = -31 + i * 2.4, l = 74 + 16 * hash(i * 3); line(ctx, [[146, yy], [146 + l * 0.6, yy + (hash(i) - 0.5) * 5], [146 + l, yy + (hash(i + 9) - 0.5) * 12]], 3.2, i % 3 ? '#8a7450' : '#c8b488'); } ctx.fillStyle = 'rgba(242,238,222,0.9)'; smoothPath(ctx, [[196, -30], [232, -22], [238, 4], [224, 28], [198, 30], [208, 0]], true, 0.5); ctx.fill(); ink(ctx, 2, '#6a6450', 0.7); ellipse(ctx, 240, 14, 7, 11, 0.4); ctx.fill(); ctx.restore(); }
// what a constable wears over the coat the kit draws: a stand collar with numbers, one row of buttons, a belt
function niTunicOver(ctx, F, head, hold) {
    const Q = (x, y, z) => F(x, y, z), P = (pts, k = 0.3) => smoothPath(ctx, pts.map(p => Q(p[0], p[1])), true, k), c = NIPASTE.col.coat;
    P([[-176, -262], [0, -240], [176, -262], [178, -212], [0, -190], [-178, -212]]); ctx.fillStyle = '#17121a'; ctx.fill(); ink(ctx, 3.4); smoothPath(ctx, [Q(-170, -254), Q(0, -232), Q(170, -254)], false, 0.4); ink(ctx, 2.4, '#8a86b0', 0.6);
    { const q = Q(4, -216); ctx.beginPath(); ctx.roundRect(q[0] - 30, q[1] - 24, 60, 48, 9); ctx.fillStyle = lg(ctx, q[0] - 30, q[1] + 24, q[0] + 30, q[1] - 24, [[0, '#6a4a18'], [0.6, '#c89c48'], [1, '#ffe4a0']]); ctx.fill(); ink(ctx, 3.2); }
    smoothPath(ctx, [Q(2, -552), Q(8, -420), Q(6, -262)], false, 0.4); ink(ctx, 3.2, '#0a0c1c', 0.95);
    for (let i = 0; i < 6; i++) { const q = Q(30, -528 + i * 50); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ellipse(ctx, q[0] - 3, q[1] + 4, 13, 13); ctx.fill(); ctx.fillStyle = rg(ctx, q[0] + 5, q[1] - 5, 1, 17, [[0, '#fff0bc'], [0.5, '#c89838'], [1, '#54380e']]); ellipse(ctx, q[0], q[1], 12, 12); ctx.fill(); ink(ctx, 2.4); }
    const hx = head.x * 0.55, col_ = [[-74, -610], [-40, -632], [0, -620], [40, -632], [74, -610], [80, -556], [0, -532], [-80, -556]].map(([x, y]) => { const q = Q(x, y); return [q[0] + hx * 0.4, q[1]]; }); smoothPath(ctx, col_, true, 0.22); ctx.fillStyle = lg(ctx, col_[0][0], 0, col_[4][0], 0, [[0, c[2]], [0.55, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3.4); line(ctx, [v2(col_[6], col_[7], 0.04), col_[6], col_[5]], 2.4, col(c[1], 0.8));
    ctx.font = '700 23px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#d8b86a'; for (const [x, ch] of [[-38, hold ? 'C' : 'B'], [-20, hold ? '8' : '1'], [26, hold ? '8' : '1'], [43, hold ? '3' : '2']]) { const q = Q(x, -578); ctx.fillText(ch, q[0] + hx * 0.4, q[1]); }
}
function niMan(ctx, t, Q, C, K) {
    const f = t * 60, St = bkState(Q, t, f, C); St.Lt = { x: 0.7, rim: '#ffbe70', rimK: 1.1, amb: '#141432', sh: 1.45, glint: '#ffdca0' };
    ctx.save(); ctx.translate(K.x, K.y); ctx.scale(K.k, K.k); return { St, C, end: () => ctx.restore() };
}
// neighbours woken from bed, on the body kit: a woman in her night cap, a clerk who pulled on coat and bowler
const NIWIFE = { head: 'wife', hs: 0.95, w: 0.84, r: 0.88, torso: 'bodice', sleeve: 'long', skin: SKD.wife, K: 'f', col: { dress: ['#5a3844', '#946474', '#221018'], collar: ['#ddd4c4', '#f8f0e2', '#8e8474'] } };
const NICLERK = { head: 'clerk', hs: 1.0, w: 0.94, r: 0.92, torso: 'coat', sleeve: 'long', skin: SKD.clerk, K: 'm', col: { coat: ['#4a4636', '#807a5e', '#1c1a12'], shirt: ['#c8c0b0', '#eee6d6', '#706a5c'], tie: ['#2c3a30', '#5c7060', '#101612'], cuff: ['#3a362a', '#66604a', '#141208'] } };
function niFolkQ(a, z, o) {
    return { seed: o.seed, body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, 0, 10, o.tilt, o.tw * 0.5, 8, 8], [a + 22, o.dx, -6, o.tilt * 0.5, o.tw, 0, 2], [z + 6, o.dx * 1.2, -4, o.tilt * 0.4, o.tw, 2, 2]]), head: mrTab(['x', 'y', 's'], [[a - 4, 0, 6, 1], [a + 22, o.dx * 0.4, -4, 1], [z + 6, o.dx * 0.5, -2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, o.yaw * 0.4, 0.06, 0], [a + 16, o.yaw, o.pitch, o.roll], [z + 6, o.yaw * 1.06, o.pitch * 1.1, o.roll * 1.2]]), eyes: mrTab(['lx', 'ly'], [[a - 4, 0, 0.1], [a + 9, o.yaw * 1.1, -0.6], [a + 30, o.yaw * 0.9, -0.66], [z + 6, o.yaw, -0.6]]), face: seFaces(o.face), blinks: o.blinks,
        R: seHand([[a - 4, -o.hx, o.hy, 90, 1.57 - o.in, 0.2, 0.3, 'rest'], [z + 6, -o.hx + 4, o.hy - 6, 90, 1.55 - o.in, 0.2, 0.3, 'rest']], 1), L: seHand([[a - 4, o.hx, o.hy, 90, 1.57 + o.in, 0.2, 0.3, 'rest'], [z + 6, o.hx - 4, o.hy - 6, 90, 1.59 + o.in, 0.2, 0.3, 'rest']], -1) };
}
// a head seen from behind, a little to one side: hair, hat, the edge of a cheek; as it turns the whole profile comes out. dir +1 looks to the right
function niBackHead(ctx, id, x, y, hs, dir, turn, up, shock, t) {
    const Sk = JF[id].skin, hair = JF[id].hair, woman = id === 'wife';
    ctx.save(); ctx.translate(x, y); ctx.scale(hs * dir, hs); ctx.translate(-20, 90); ctx.rotate(-up * 0.82); ctx.translate(20, -90);
    const fx = v => lerp(72 + (v - 72) * 0.42, v, turn);                                   // the face is foreshortened away until he turns
    const jaw = 7 * shock;
    const face = [[60, -186], [116, -150], [fx(146), -66], [fx(134), -34], [fx(176), 40], [fx(142), 60], [fx(154), 84], [fx(136 - 22 * shock), 98 + jaw * 0.3], [fx(150), 116 + jaw], [fx(132), 130 + jaw], [fx(142), 166 + jaw], [fx(104), 198 + jaw], [20, 172 + jaw * 0.6], [-40, 90], [-60, -60]];
    smoothPath(ctx, face, true, 0.22); ctx.fillStyle = lg(ctx, -60, 0, 190, 0, [[0, cm(Sk.base, Sk.dark, 0.6)], [0.55, Sk.base], [1, Sk.light]]); ctx.fill(); ink(ctx, 6, cm(Sk.dark, '#140705', 0.6));
    line(ctx, face.slice(1, 12), 4, 'rgba(255,196,128,0.75)');
    ctx.fillStyle = 'rgba(176,66,50,0.20)'; ellipse(ctx, fx(96), 44, 34, 24); ctx.fill();
    if (turn > 0.3) { ctx.save(); ctx.globalAlpha = clamp((turn - 0.3) * 3);
        const open = 20 + 9 * shock; smoothPath(ctx, [[fx(82), -18], [fx(104), -18 - open * 0.62], [fx(130), -20], [fx(108), -18 + open * 0.42]], true, 0.5); ctx.fillStyle = '#f4ece4'; ctx.fill(); ink(ctx, 4.5, '#1a0c0a'); ellipse(ctx, fx(116), -19, 8, 9.5); ctx.fillStyle = woman ? '#3a2a20' : '#24323c'; ctx.fill();
        line(ctx, [[fx(74), -52 - 8 * shock], [fx(108), -60 - 20 * shock], [fx(138), -50 - 8 * shock]], woman ? 7 : 11, cm(hair[0], hair[1], 0.5));
        if (shock > 0.1) { smoothPath(ctx, [[fx(148 - 16 * shock), 98], [fx(148), 108 + jaw], [fx(120), 106 + jaw * 0.6]], true, 0.4); ctx.fillStyle = '#3a1210'; ctx.fill(); ink(ctx, 3.5); }
        else line(ctx, [[fx(150), 100], [fx(122), 106]], 5, cm(Sk.dark, '#140705', 0.4));
        ellipse(ctx, fx(150), 56, 5, 4); ctx.fillStyle = cm(Sk.dark, '#140705', 0.4); ctx.fill();
        if (!woman) { smoothPath(ctx, [[fx(146), 66], [fx(162), 84], [fx(138), 92], [fx(108), 98], [fx(122), 74]], true, 0.4); ctx.fillStyle = cm(hair[0], hair[1], 0.35); ctx.fill(); ink(ctx, 3); }
        ctx.restore(); }
    // the back of the head, reaching as far forward as the turn allows
    const e = lerp(116, 26, turn), hp = [[e - 8, -196], [20, -226], [-92, -206], [-158, -120], [-166, -10], [-132, 80], [-80, 150], [-26, 128], [e - 62, 96], [e - 30, 40], [e - 6, -40], [e + 20, -130]];
    smoothPath(ctx, hp, true, 0.3); ctx.fillStyle = lg(ctx, -166, 0, e + 20, 0, [[0, hair[0]], [0.6, hair[1]], [1, cm(hair[1], hair[2], 0.55)]]); ctx.fill(); ink(ctx, 6);
    for (let i = 0; i < 9; i++) { const u = i / 8; line(ctx, [[lerp(-110, e - 30, u), -196 + 20 * Math.abs(u - 0.5)], [lerp(-156, e - 44, u), -60 + 30 * u], [lerp(-104, -30, u), 108]], 3.4, i % 3 ? col(hair[0], 0.8) : col(hair[2], 0.55)); }
    // the ear
    { const ex = lerp(62, -6, turn); ctx.save(); ctx.translate(ex, 14); ellipse(ctx, 0, 0, 24, 38, -0.12); ctx.fillStyle = cm(Sk.base, Sk.dark, 0.16); ctx.fill(); ink(ctx, 4.5); line(ctx, [[8, -22], [-9, -6], [-3, 14], [9, 16]], 4, col(Sk.dark, 0.8)); ctx.restore(); }
    if (woman) { // her night cap: the full crown of it from behind, the frill, the string
        const cap = [[e + 30, -150], [70, -232], [-40, -268], [-148, -222], [-196, -110], [-178, -6], [-120, 46], [-92, -30], [-40, -96], [e - 40, -122]];
        smoothPath(ctx, cap, true, 0.32); ctx.fillStyle = lg(ctx, -196, 0, e + 30, 0, [[0, '#9a94a0'], [0.55, '#e4dccc'], [1, '#fff6e2']]); ctx.fill(); ink(ctx, 6);
        for (const [a, b, c_, d] of [[-150, -190, -96, -60], [-90, -240, -60, -110], [-10, -254, -4, -122], [60, -216, 40, -128]]) line(ctx, [[a, b], [(a + c_) / 2 - 12, (b + d) / 2], [c_, d]], 4, 'rgba(90,82,100,0.55)');
        for (let i = 0; i < 11; i++) { const u = i / 10, px = lerp(e + 30, -172, u), py = lerp(-148, -8, Math.pow(u, 1.5)) + 26 * Math.sin(u * Math.PI) * -1 + 20; ellipse(ctx, px, py, 19, 15, u); ctx.fillStyle = '#f0e8da'; ctx.fill(); ink(ctx, 3.6); }
        line(ctx, [[-118, 44], [-86, 108], [-104, 190 + 6 * Math.sin(t * 3)]], 12, '#e4dccc');
    } else { // his bowler from behind
        ctx.beginPath(); ctx.moveTo(-160, -128); ctx.bezierCurveTo(-176, -310, -40, -350, 30, -332); ctx.bezierCurveTo(110, -312, e + 40, -250, e + 26, -146); ctx.quadraticCurveTo(-30, -112, -160, -128); ctx.closePath(); ctx.fillStyle = lg(ctx, -170, 0, e + 40, 0, [[0, '#0a0910'], [0.6, '#1c1a26'], [1, '#4a4258']]); ctx.fill(); ink(ctx, 6);
        ctx.beginPath(); ctx.moveTo(-190, -116); ctx.quadraticCurveTo(-24, -76, e + 64, -138); ctx.quadraticCurveTo(e + 56, -172, e + 26, -156); ctx.quadraticCurveTo(-30, -122, -162, -140); ctx.quadraticCurveTo(-194, -142, -190, -116); ctx.closePath(); ctx.fillStyle = '#121018'; ctx.fill(); ink(ctx, 6);
        line(ctx, [[-156, -152], [-30, -134], [e + 24, -168]], 16, '#060509'); line(ctx, [[-120, -270], [-20, -316], [70, -288]], 6, 'rgba(180,170,210,0.35)');
    }
    ctx.restore();
}
// seen from behind: the back of a coat or a shawl between us and the bill
function niFolk(ctx, t, C, Q, K, rise) {
    const f = t * 60, St = bkState(Q, t, f, C); St.Lt = { x: 0.7, rim: '#ffbe70', rimK: 1.2, amb: '#10142e', sh: 1.6, glint: '#ffe0a8' };
    ctx.save(); ctx.translate(K.x, K.y + rise); ctx.scale(K.k, K.k);
    const c = C.col.coat || C.col.dress, br = 4 * Math.sin(t * 2.2 + Q.seed), w = C.w || 1, woman = C.K === 'f', h = St.head, G = (x, y) => St.F(x * w, y - br * clamp((-y - 200) / 400));
    for (const sd of [-1, 1]) { const P = [G(sd * 150, -540), G(sd * 204, -480), G(sd * 232, -340), G(sd * 240, -190), G(sd * 232, -20), G(sd * 212, 140)];
        mkTube(ctx, P, [84, 100, 92, 82, 74, 68].map(v => v * (C.r || 1)), lg(ctx, P[3][0] - 50, 0, P[3][0] + 50, 0, sd < 0 ? [[0, c[2]], [0.55, c[0]], [1, c[2]]] : [[0, c[2]], [0.45, c[0]], [1, c[1]]]), 3.4); }
    // the back itself
    const back = () => smoothPath(ctx, [[-62, -606], [-150, -576], [-206, -528], [-214, -440], [-194, -300], [-170, -150], [-196, 40], [-212, 170], [212, 170], [196, 40], [170, -150], [194, -300], [214, -440], [206, -528], [150, -576], [62, -606]].map(q => G(q[0], q[1])), true, 0.3);
    back(); ctx.fillStyle = lg(ctx, G(-214, 0)[0], 0, G(214, 0)[0], 0, [[0, c[2]], [0.34, cm(c[0], c[2], 0.45)], [0.62, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3.8);
    line(ctx, [G(0, -590), G(4, -380), G(-2, -160)], 3.4, col(c[2], 0.95));
    for (const sd of [-1, 1]) { line(ctx, [G(sd * 140, -560), G(sd * 126, -460), G(sd * 162, -352)], 3, col(c[2], 0.9)); line(ctx, [G(sd * 44, -450), G(sd * 92, -404), G(sd * 98, -318)], 2.6, col(c[2], 0.7)); }
    if (woman) { const sh = ['#6e5a40', '#a48a60', '#2e2418'], tri = [[-66, -604], [-150, -578], [-214, -520], [-226, -440], [-126, -330], [0, -196], [126, -330], [226, -440], [214, -520], [150, -578], [66, -604]].map(q => G(q[0], q[1]));
        smoothPath(ctx, tri, true, 0.16); ctx.fillStyle = lg(ctx, G(-226, 0)[0], 0, G(226, 0)[0], 0, [[0, sh[2]], [0.5, sh[0]], [1, sh[1]]]); ctx.fill(); ink(ctx, 3.6);
        ctx.save(); smoothPath(ctx, tri, true, 0.16); ctx.clip(); for (let i = -5; i <= 5; i++) { line(ctx, [G(i * 52 - 140, -640), G(i * 52 + 140, -180)], 5, col(sh[2], 0.45)); line(ctx, [G(i * 52 + 140, -640), G(i * 52 - 140, -180)], 2.4, 'rgba(240,214,160,0.28)'); } ctx.restore();
        for (let i = -9; i <= 9; i++) { const u = i / 9, x = u * 218, y = -200 - 236 * Math.pow(Math.abs(u), 1.05); line(ctx, [G(x, y), G(x + 4 * Math.sin(t * 2 + i), y + 34)], 3, i % 2 ? sh[1] : sh[2]); }
        line(ctx, [G(-4, -590), G(0, -420), G(-3, -250)], 3, col(sh[2], 0.8));
    } else { line(ctx, [G(-168, -160), G(0, -146), G(168, -160)], 4, col(c[2], 0.95)); line(ctx, [G(0, -146), G(6, 20), G(2, 170)], 3.4, col(c[2], 0.95)); for (const sd of [-1, 1]) { const q = G(sd * 56, -150); ellipse(ctx, q[0], q[1], 13, 13); ctx.fillStyle = cm(c[0], c[1], 0.4); ctx.fill(); ink(ctx, 3); } }
    // nape, head in profile lifted to the bill, the collar over it
    { const Sk = C.skin || SKD.billy; mkTube(ctx, [G(0, -572), [lerp(G(0, -590)[0], h.x, 0.6), h.y + 130 * h.hs]], [96 * h.hs, 88 * h.hs], cm(Sk.base, Sk.dark, 0.40), 3); }
    { const lag = woman ? 4 : 0, fr = f - lag, hit = NIQ3.hit, turn = track(fr, [[hit - 26, 0.14], [hit, 0.22], [hit + 9, 0.20], [hit + 18, 1.0, smoother]]), up = track(fr, [[hit - 26, 0.38], [hit - 4, 0.70], [hit + 9, 0.74], [hit + 18, 0.06, smoother]]), shock = smooth(span(fr, hit + 12, hit + 20));
      niBackHead(ctx, woman ? 'wife' : 'clerk', h.x, h.y, h.hs, woman ? -1 : 1, turn, up, shock, t); }
    { const dx = (h.x - G(0, -600)[0]) * 0.35, col_ = woman ? ['#ddd4c4', '#f8f0e2', '#8e8474'] : c, P = [[-92, -596], [-70, -634], [0, -614], [70, -634], [92, -596], [50, -566], [0, -556], [-50, -566]].map(q => { const g = G(q[0], q[1]); return [g[0] + dx, g[1]]; });
      smoothPath(ctx, P, true, 0.24); ctx.fillStyle = lg(ctx, P[0][0], 0, P[4][0], 0, [[0, col_[2]], [0.55, col_[0]], [1, col_[1]]]); ctx.fill(); ink(ctx, 3.4); }
    ctx.restore();
}
function niShotN3(ctx, t, u) {
    const Q = niQ3(), f = t * 60, push = smooth(span(f, Q.a, Q.z)), z = 1.0 + 0.035 * push, lampS = { x: 0, y: 0 };
    ctx.save(); ctx.translate(640, 760); ctx.scale(z, z); ctx.translate(-640, -760);
    ctx.drawImage(NIA.brick, -50, -40);
    // the bill: pinned by its head; the foot still curls off the wall until the palm strikes it
    const B = NIBILL, flat = f < Q.hit ? clamp(0.12 * span(f, Q.a, Q.a + 12) + 0.14 * span(f, Q.a + 12, Q.a + 19)) : 1, curl = Math.max(0, 0.30 - flat) * (1 + 0.06 * Math.sin(t * 23)), shudder = f >= Q.hit ? Math.exp(-(f - Q.hit) / 3.5) * Math.sin((f - Q.hit) * 1.9) : 0;
    ctx.save(); ctx.translate(B.x + B.w / 2, B.y); ctx.rotate(-0.014 + 0.004 * shudder); ctx.translate(-B.w / 2, 0);
    { const hh = B.h * (1 - curl); ctx.fillStyle = 'rgba(4,3,12,0.5)'; ctx.fillRect(-9, 12, B.w + 6, hh); ctx.drawImage(NIA.bill, 0, 0, B.w, hh, 0, 0, B.w, hh);
        if (curl > 0.004) { const ch = B.h * curl, lift = ch * 0.55; ctx.fillStyle = 'rgba(4,3,12,0.42)'; poly(ctx, [[-10, hh], [B.w - 20, hh], [B.w - 40, hh + ch * 0.75], [-18, hh + ch * 0.6]]); ctx.fill(); poly(ctx, [[0, hh], [B.w, hh], [B.w + 14, hh + ch - lift], [B.w * 0.5, hh + ch * 0.28], [-12, hh + ch - lift * 0.7]]); ctx.fillStyle = lg(ctx, 0, hh, 0, hh + ch * 0.6, [[0, '#8a7e68'], [0.5, '#d8ccae'], [1, '#f4ead0']]); ctx.fill(); ink(ctx, 3); } }
    ctx.strokeStyle = 'rgba(60,46,30,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, B.w, B.h * (1 - curl));
    if (f >= Q.hit) { const d = f - Q.hit, r = rngFrom(4); if (d < 9) for (let i = 0; i < 16; i++) { const x0 = r() * B.w, v = 4 + 8 * r(), a = (r() - 0.5) * 1.3 + Math.PI / 2, k0 = d * v, k1 = Math.max(0, d - 2) * v; line(ctx, [[x0 + Math.cos(a) * k1 * 1.3, B.h - 6 + Math.sin(a) * k1 * 0.5], [x0 + Math.cos(a) * k0 * 1.3, B.h - 6 + Math.sin(a) * k0 * 0.5 + 0.35 * d * d]], 3 + 3 * r(), `rgba(236,232,212,${0.9 * (1 - d / 9)})`); }
        for (let i = 0; i < 4; i++) { const a = 70 + i * 140 + 30 * r(), l = Math.min(1, d / 26) * (30 + 80 * r()); line(ctx, [[a, B.h - 2], [a + 2, B.h + l]], 6, 'rgba(232,228,208,0.8)'); ellipse(ctx, a + 2, B.h + l, 5, 7); ctx.fill(); } }
    ctx.restore();
    // the man with the lantern: the light comes from his raised fist
    const hm = niMan(ctx, t, Q.hold, NIHOLD, Q.K2), hA = hm.St.arms[0], g = hA.G.palm(80, 0, -24), gq = hA.G.at([98, -4, -30]), lx = Q.K2.x + (gq[0] + 6) * Q.K2.k, ly = Q.K2.y + (gq[1] + 117) * Q.K2.k - 110;
    hm.end();
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fl = 0.93 + 0.07 * fbm(t * 9, 5); ctx.fillStyle = rg(ctx, lx - 60, ly + 60, 20, 780, [[0, `rgba(255,182,92,${0.40 * fl})`], [0.4, `rgba(255,150,70,${0.17 * fl})`], [1, 'rgba(255,130,50,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    fogBank(ctx, t, 1330, 0.20, { c: '#8c98d0', n: 6, h: 320, speed: 46, seed: 31 });
    { const m = niMan(ctx, t, Q.hold, NIHOLD, Q.K2); m.St.over = c => niTunicOver(c, m.St.F, m.St.head, true); bkMan(ctx, t, m.St); niStovepipe(ctx, m.St.head.x, m.St.head.y, m.St.head.hs, m.St.face.roll, m.St.face.yaw);
        const hG = m.St.arms[0].G, hq = hG.at([98, -4, -30]);      // the bail lies in his closed fingers
        bkFore(ctx, m.St.arms[0], t, [{ z: hq[2], draw: c => bullsEye(c, hq[0], hq[1] + 3, 7.6, { rot: 0.10 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13), dir: -0.75, k: 1, glow: 0 }) }], NIHOLD);
        ctx.save(); ctx.beginPath(); ctx.rect(hq[0] - 200, hq[1] + 30, 400, 400); ctx.rect(hq[0] + 22, hq[1] - 20, 200, 60); ctx.clip(); bullsEye(ctx, hq[0], hq[1] + 3, 7.6, { rot: 0.10 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13), dir: -0.75, k: 1, glow: 0 }); ctx.restore(); m.end(); }
    // the man with the brush and the open palm
    { const m = niMan(ctx, t, Q.paste, NIPASTE, Q.K); m.St.over = c => niTunicOver(c, m.St.F, m.St.head, false); bkMan(ctx, t, m.St); niStovepipe(ctx, m.St.head.x, m.St.head.y, m.St.head.hs, m.St.face.roll, m.St.face.yaw);
        const R = m.St.arms[0], rg_ = R.G.palm(84, 0, -26); bkFore(ctx, R, t, [{ z: -2600, draw: c => { c.save(); c.translate(rg_[0], rg_[1]); c.scale(0.62, 0.62); niBrush(c, 0, 0, -2.30 + 0.05 * Math.sin(t * 5)); c.restore(); } }], NIPASTE);
        // the contact shadow of his palm on the wet paper
        const L = m.St.arms[1], pm = L.G.palm(92, 0, -20), press = f >= Q.hit ? 1 : 1 - clamp((Q.hit - f) / 6); ctx.fillStyle = rg(ctx, pm[0] - 16, pm[1] + 24, 10, 104 - 18 * press, [[0, `rgba(36,22,14,${0.14 + 0.18 * press})`], [0.55, `rgba(36,22,14,${0.07 + 0.09 * press})`], [1, 'rgba(36,22,14,0)']]); ellipse(ctx, pm[0] - 16, pm[1] + 24, 110, 92, -0.6); ctx.fill();
        bkFore(ctx, L, t, [], NIPASTE); m.end(); }
    { const s = 1.0; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fl = 0.93 + 0.07 * fbm(t * 9, 5); glow(ctx, lx - 22, ly + 110, 72 * s, '#fff0c0', 0.5 * fl); glow(ctx, lx - 22, ly + 110, 220 * s, '#ffb254', 0.26 * fl); ctx.restore(); }
    // the neighbours come up out of the fog to read, one after the other
    { const k1 = smooth(span(f, Q.a - 8, Q.a + 16)), k2 = smooth(span(f, Q.a - 3, Q.a + 22));
      niFolk(ctx, t, NICLERK, NIQ3.man, { x: 368, y: 1954, k: 0.90 }, 130 * (1 - k2));
      niFolk(ctx, t, NIWIFE, NIQ3.wife, { x: 738, y: 1962, k: 0.90 }, 130 * (1 - k1)); }
    fogBank(ctx, t, 1470, 0.22, { c: '#8f9bd4', n: 6, h: 260, speed: 70, seed: 44, er: 0.3 });
    fogBank(ctx, t, 1640, 0.34, { c: '#8f9bd4', n: 7, h: 420, speed: 60, seed: 41, er: 0.3 });
    ctx.restore();
}
// ============================================================================
// N4 · bt(104)-bt(106): the bell goes by underneath; windows wake one after another; at the nearest one a mother snatches her child back from the bag
// ============================================================================
const NIW = { main: [150, 650, 780, 612], up: [[92, 228, 236, 300], [422, 228, 236, 300], [752, 228, 236, 300]] };
const NIDADN = { head: 'niDad', torso: 'night', sleeve: 'long', K: 'm', skin: SKD.fcdad, col: { shirt: ['#c2bcae', '#ece4d0', '#66606a'] } };
const NIMUMN = { head: 'niMum', hs: 0.95, w: 0.84, r: 0.90, torso: 'night', sleeve: 'long', K: 'f', skin: SKD.fcmam, col: { shirt: ['#ccd0d6', '#eef0f2', '#6c7288'] } };
const NIKID = { head: 'niKid', hs: 1.40, w: 0.80, r: 0.80, torso: 'night', sleeve: 'long', K: 'k', skin: SKD.fcwill, col: { shirt: ['#d6c8b0', '#f4e8d0', '#7a6c60'] } };
function niFamilyCast() {
    if (JF.niDad) return;
    JF.niDad = jfP(Object.assign({}, JF.fcDad, { age: 43, hair: ['#2a140c', '#64351c', '#b06c38'], iris: ['#141c22', '#40607a', '#90b4c8'], hw: 146, chin: 220, nw: 1.08, mw: 47 }), JF.fcDad.j); JF.niDad.j = Object.assign({}, JF.fcDad.j, { hat: null, cut: 'short', stub: 0.45, old: 0.45 });
    JF.niMum = jfP(Object.assign({}, JF.fcMam, { age: 30, hair: ['#120a08', '#2e1c16', '#6a4430'], freckles: 0, chin: 208 }), JF.fcMam.j); JF.niMum.j = Object.assign({}, JF.fcMam.j, { old: 0.1, tired: 0.3 });
    JF.niKid = jfP(Object.assign({}, JF.fcWill, { age: 6, hair: ['#5a3410', '#a8702c', '#e8b464'], iris: ['#141c2a', '#3c6490', '#94bce0'], lash: 0.55, chin: 172 }), JF.fcWill.j); JF.niKid.j = Object.assign({}, JF.fcWill.j, { cut: 'curly', vol: 1.14 }); JF.niKid.young = 1;
}
// the house front, painted once: sky and chimneys, slates, gutter, coursed stone, window holes are painted by the shot
function niFacadePaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d'), r = rngFrom(77);
    x.fillStyle = lg(x, 0, 0, 0, 190, [[0, '#0c1038'], [1, '#232c66']]); x.fillRect(0, 0, 1080, 200); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(220,230,255,${0.2 + 0.5 * r()})`; ellipse(x, r() * 1080, r() * 100, 1 + r() * 1.4, 1 + r() * 1.4); x.fill(); }
    glow(x, 150, 34, 200, '#8fa8ff', 0.5); x.fillStyle = '#e8efff'; ellipse(x, 150, 34, 30, 30); x.fill(); x.fillStyle = 'rgba(150,170,220,0.5)'; ellipse(x, 141, 28, 8, 6); x.fill(); ellipse(x, 160, 45, 5, 5); x.fill();
    for (const [cx, w, h] of [[300, 120, 92], [720, 96, 74], [950, 130, 104]]) { x.fillStyle = '#171530'; x.fillRect(cx, 132 - h, w, h); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(cx, 132 - h, w, h); x.fillStyle = '#242144'; x.fillRect(cx - 8, 132 - h, w + 16, 12); x.strokeRect(cx - 8, 132 - h, w + 16, 12); for (let i = 0; i < 3; i++) { const px = cx + 14 + i * (w - 28) / 2.2; x.fillStyle = '#2a1c2a'; poly(x, [[px - 11, 132 - h], [px - 8, 100 - h], [px + 8, 100 - h], [px + 11, 132 - h]]); x.fill(); x.stroke(); } }
    for (let row = 0; row < 4; row++) { const y = 104 + row * 17; for (let px = -30 + (row % 2) * 24; px < 1100; px += 47) { x.fillStyle = `rgb(${30 + 16 * r()},${32 + 16 * r()},${62 + 22 * r()})`; x.beginPath(); x.roundRect(px, y, 45, 26, [0, 0, 7, 7]); x.fill(); x.strokeStyle = '#0a0a1c'; x.lineWidth = 2; x.stroke(); } }
    x.fillStyle = '#12101e'; x.fillRect(0, 168, 1080, 22); x.fillStyle = 'rgba(160,180,255,0.35)'; x.fillRect(0, 168, 1080, 4);
    niStone(x, 0, 190, 1080, 1730, 3.3, 41);
    x.fillStyle = 'rgba(14,16,52,0.56)'; x.fillRect(0, 190, 1080, 1730); x.fillStyle = lg(x, 0, 190, 0, 330, [[0, 'rgba(2,2,14,0.7)'], [1, 'rgba(2,2,14,0)']]); x.fillRect(0, 190, 1080, 140);
    // string course, door head, quoins, downpipe
    const band = (y, h) => { x.fillStyle = lg(x, 0, y, 0, y + h, [[0, '#8a86a8'], [0.3, '#4c4868'], [1, '#22203a']]); x.fillRect(-4, y, 1088, h); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(-4, y, 1088, h); x.fillStyle = 'rgba(2,2,12,0.45)'; x.fillRect(0, y + h, 1080, h * 0.7); };
    band(566, 26); band(1352, 30);
    for (let y = 196, i = 0; y < 1900; y += 76, i++) { const w = i % 2 ? 46 : 70; x.fillStyle = i % 2 ? '#35324e' : '#403c5a'; x.fillRect(1080 - w, y, w + 6, 70); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(1080 - w, y, w + 6, 70); }
    x.fillStyle = lg(x, 34, 0, 66, 0, [[0, '#5c5c7a'], [0.4, '#2a2a40'], [1, '#0a0a16']]); x.fillRect(34, 190, 32, 1730); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(34, 188, 32, 1740); for (const y of [380, 800, 1250, 1600]) { x.fillRect(26, y, 48, 18); x.strokeRect(26, y, 48, 18); }
    // the door of the house
    x.fillStyle = '#0c0a18'; x.fillRect(636, 1470, 330, 450); x.strokeRect(636, 1470, 330, 450); x.fillStyle = lg(x, 660, 0, 940, 0, [[0, '#2a1e2c'], [1, '#161020']]); x.fillRect(662, 1496, 278, 424); x.strokeRect(662, 1496, 278, 424); for (const [px, py] of [[684, 1520], [812, 1520], [684, 1720], [812, 1720]]) { x.strokeRect(px, py, 106, 170); x.fillStyle = 'rgba(150,170,255,0.08)'; x.fillRect(px + 6, py + 6, 14, 158); }
    // dressed stone round every window: lintel with keystone, jambs
    for (const [wx, wy, ww, wh] of [NIW.main].concat(NIW.up)) { const k = ww > 500 ? 1.5 : 1; x.fillStyle = '#5a5674'; x.fillRect(wx - 30 * k, wy - 44 * k, ww + 60 * k, 44 * k); x.strokeRect(wx - 30 * k, wy - 44 * k, ww + 60 * k, 44 * k); for (let i = 1; i < 7; i++) line(x, [[wx - 30 * k + i * (ww + 60 * k) / 7, wy - 44 * k], [wx - 30 * k + i * (ww + 60 * k) / 7 + (i - 3.5) * 4, wy]], 2, INK); x.fillStyle = '#726c8e'; poly(x, [[wx + ww / 2 - 26 * k, wy - 52 * k], [wx + ww / 2 + 26 * k, wy - 52 * k], [wx + ww / 2 + 17 * k, wy + 2], [wx + ww / 2 - 17 * k, wy + 2]]); x.fill(); x.stroke(); x.fillStyle = '#4a4664'; for (const s of [wx - 20 * k, wx + ww]) { x.fillRect(s, wy, 20 * k, wh); x.strokeRect(s, wy, 20 * k, wh); } x.fillStyle = 'rgba(170,190,255,0.3)'; x.fillRect(wx - 30 * k, wy - 44 * k, ww + 60 * k, 4); }
    return c;
}
// the room behind the big window: papered wall, a shelf, a bed post, in the dark corners
function niRoomPaint() {
    const c = mkCanvas(780, 620), x = c.getContext('2d'), r = rngFrom(9);
    x.fillStyle = '#6a3c34'; x.fillRect(0, 0, 780, 620); for (let px = 12; px < 780; px += 58) { x.fillStyle = 'rgba(40,16,14,0.35)'; x.fillRect(px, 0, 18, 620); x.fillStyle = 'rgba(232,190,130,0.16)'; x.fillRect(px + 30, 0, 4, 620); for (let y = 30 + (px % 100) / 3; y < 620; y += 74) { for (let i = 0; i < 4; i++) { ellipse(x, px + 32 + Math.cos(i * TAU / 4) * 7, y + Math.sin(i * TAU / 4) * 7, 5, 5); x.fill(); } } }
    x.fillStyle = '#2e1810'; x.fillRect(470, 170, 250, 18); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(470, 170, 250, 18); for (const [px, w, h, cc] of [[488, 44, 66, '#9a8a6a'], [546, 60, 46, '#5a6a72'], [628, 30, 84, '#7a5a3a'], [668, 40, 40, '#8a7a5a']]) { x.fillStyle = cc; x.beginPath(); x.roundRect(px, 170 - h, w, h, [w * 0.4, w * 0.4, 4, 4]); x.fill(); x.stroke(); }
    x.fillStyle = '#22100a'; x.fillRect(96, 130, 122, 150); x.strokeRect(96, 130, 122, 150); x.fillStyle = '#b09a74'; x.fillRect(110, 144, 94, 122); x.fillStyle = '#4a3a34'; ellipse(x, 157, 190, 22, 26); x.fill(); poly(x, [[126, 266], [140, 222], [174, 222], [188, 266]]); x.fill();
    x.fillStyle = '#38200f'; x.fillRect(724, 210, 30, 420); x.strokeRect(724, 210, 30, 420); ellipse(x, 739, 204, 26, 26); x.fill(); x.stroke(); x.fillRect(640, 330, 100, 16); x.strokeRect(640, 330, 100, 16);
    x.fillStyle = rg(x, 300, 420, 30, 560, [[0, 'rgba(40,10,4,0)'], [0.55, 'rgba(24,8,10,0.45)'], [1, 'rgba(6,2,12,0.88)']]); x.fillRect(0, 0, 780, 620);
    return c;
}
function niCandle(ctx, x, y, t, k = 1) {
    const fl = 0.9 + 0.1 * fbm(t * 11, 2), lean = 6 * fbm(t * 6, 9) - 3; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = lg(ctx, -15, 0, 15, 0, [[0, '#d8ceb0'], [0.5, '#f8f0d8'], [1, '#a89a7a']]); ctx.beginPath(); ctx.roundRect(-13, -96, 26, 96, 5); ctx.fill(); ink(ctx, 3); ctx.fillStyle = '#fff6dc'; smoothPath(ctx, [[-13, -92], [0, -100], [13, -92], [10, -70], [6, -84], [-2, -82], [-7, -62], [-13, -76]], true, 0.4); ctx.fill(); ink(ctx, 1.6, '#8a7450', 0.7);
    line(ctx, [[0, -98], [lean * 0.3, -110]], 3.5, '#1a100a');
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, lean, -130, 120, '#ffb45a', 0.55 * fl); glow(ctx, lean, -128, 44, '#ffe9b0', 0.7 * fl); ctx.globalCompositeOperation = 'source-over';
    const flame = (w, h, cc) => { ctx.beginPath(); ctx.moveTo(lean * 1.4, -112 - h); ctx.bezierCurveTo(w * 0.5 + lean, -112 - h * 0.6, w, -116, 0, -106); ctx.bezierCurveTo(-w, -116, -w * 0.5 + lean, -112 - h * 0.6, lean * 1.4, -112 - h); ctx.fillStyle = cc; ctx.fill(); };
    flame(17, 52 * fl, '#ff9a2a'); flame(11, 36 * fl, '#ffd860'); flame(5, 18, '#fff8e0');
    ctx.fillStyle = '#8a6a2a'; ellipse(ctx, 0, 6, 46, 12); ctx.fill(); ink(ctx, 3); ctx.fillStyle = '#c8a250'; ellipse(ctx, 0, 1, 34, 7); ctx.fill(); ctx.restore();
}
function niCurtain(ctx, x, y, w, h, side, t, o = {}) {
    const c = o.c || ['#7a2c2c', '#b4584a', '#300e12'], sw = 7 * Math.sin(t * 2.1 + side) + 4 * Math.sin(t * 3.7), tie = o.tie ?? 0.66, P = [[0, 0], [w, 0], [w * 0.82 + sw * 0.4, h * 0.3], [w * 0.34, h * tie], [w * 0.62 + sw, h * 0.86], [w * 0.72 + sw * 1.3, h], [0, h]].map(([px, py]) => [x + px * side, y + py]);
    smoothPath(ctx, P, true, 0.22); ctx.fillStyle = lg(ctx, x, 0, x + w * side, 0, [[0, c[2]], [0.35, c[0]], [0.52, c[2]], [0.68, c[1]], [0.84, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 3);
    for (const k of [0.2, 0.46, 0.72]) line(ctx, [[x + w * k * side, y + 4], [x + (w * k * 0.7 + sw * k) * side, y + h * 0.36], [x + w * 0.3 * k * side, y + h * tie]], 2.6, col(c[2], 0.85));
    line(ctx, [[x + 2 * side, y + h * tie - 4], [x + w * 0.36 * side, y + h * tie + 4]], 11, '#c8a450'); line(ctx, [[x + 2 * side, y + h * tie - 7], [x + w * 0.36 * side, y + h * tie + 1]], 3, '#ffe6a4');
}
const niLit = (f, f0) => { const d = f - f0; return d < 0 ? 0 : d < 2 ? 0.75 : d < 4 ? 0.45 : clamp(0.6 + (d - 4) / 12); };
// a small window upstairs: dark glass until somebody strikes a light; then shapes against the blind
function niSmallWindow(ctx, t, f, i, [x, y, w, h], f0) {
    const L = niLit(f, f0);
    ctx.fillStyle = '#04040e'; ctx.fillRect(x, y, w, h); ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#2a3470'], [0.4, '#10143a'], [1, '#060718']]); ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 8, w - 16, h - 16); ctx.clip();
    if (L > 0) { const d = f - f0, cx = x + w * (i === 2 ? 0.66 - 0.30 * smooth(d / 30) : i === 0 ? 0.36 : 0.62);
        ctx.fillStyle = rg(ctx, cx, y + h * 0.56, 10, w * 0.95, [[0, `rgba(255,218,140,${L})`], [0.45, `rgba(232,142,62,${L * 0.95})`], [1, `rgba(90,34,30,${L * 0.9})`]]); ctx.fillRect(x, y, w, h);
        ctx.fillStyle = `rgba(36,10,18,${0.9 * L})`; const head = (hx, hy, rr, lean) => { ellipse(ctx, hx, hy, rr, rr * 1.16, lean); ctx.fill(); smoothPath(ctx, [[hx - rr * 0.6, hy + rr], [hx - rr * 1.9, hy + rr * 1.8], [hx - rr * 2.1, y + h], [hx + rr * 2.1, y + h], [hx + rr * 1.9, hy + rr * 1.8], [hx + rr * 0.6, hy + rr]], true, 0.3); ctx.fill(); };
        const rise = 34 * (1 - smooth(d / 14));
        if (i === 0) head(x + w * 0.58 - 10 * smooth(d / 20), y + h * 0.50 + rise, 34, -0.18 * smooth(d / 20));
        else if (i === 1) { head(x + w * 0.34, y + h * 0.66 + rise, 25, 0.12); head(x + w * 0.64, y + h * 0.60 + rise * 1.3, 29, -0.10); }
        else { head(x + w * 0.36, y + h * 0.48 + rise * 0.6, 33, 0.14); line(ctx, [[x + w * 0.46, y + h * 0.74], [cx - 6, y + h * 0.64]], 17, `rgba(36,10,18,${0.9 * L})`); niCandle(ctx, cx, y + h * 0.66, t + i, 0.5); }
        niCurtain(ctx, x + 8, y + 8, w * (0.30 - 0.12 * smooth(d / 18) * (i === 0 ? 1 : 0)), h - 16, 1, t + i, { c: ['#8a4a3a', '#c07a54', '#481c1c'] }); niCurtain(ctx, x + w - 8, y + 8, w * 0.28, h - 16, -1, t + i * 2, { c: ['#8a4a3a', '#c07a54', '#481c1c'] }); }
    else { for (const [a, b, ww] of [[0.12, 0.34, 26], [0.34, 0.5, 9]]) line(ctx, [[x + w * a, y + h * 0.9], [x + w * b, y + h * 0.08]], ww, 'rgba(160,185,255,0.14)'); }
    ctx.restore();
    ctx.fillStyle = '#2c2440'; ctx.fillRect(x + 8, y + h * 0.5 - 7, w - 16, 14); ctx.fillRect(x + w / 2 - 5, y + 8, 10, h - 16); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x + 8, y + h * 0.5 - 7, w - 16, 14); ctx.strokeStyle = '#3c3252'; ctx.lineWidth = 12; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.fillStyle = '#6c6890'; ctx.fillRect(x - 24, y + h, w + 48, 22); ctx.strokeRect(x - 24, y + h, w + 48, 22); ctx.fillStyle = 'rgba(2,2,12,0.5)'; ctx.fillRect(x - 16, y + h + 22, w + 32, 14);
    if (L > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x + w / 2, y + h * 0.55, w * 0.95, '#ff9a48', 0.30 * L); ctx.fillStyle = `rgba(255,190,110,${0.30 * L})`; ctx.fillRect(x - 24, y + h, w + 48, 6); ctx.restore(); }
}
let NIQ4 = null;
function niQ4() {
    if (NIQ4) return NIQ4; const F = n => Math.round(bt(n) * 60), a = F(104), b = F(104.5), c = F(105), z = F(106);
    const Kd = { x: 306, y: 1384, k: 0.66 }, Km = { x: 796, y: 1392, k: 0.63 }, Kk = { x: 618, y: 1430, k: 0.52 };
    const M = (K, x, y) => [(x - K.x) / K.k, (y - K.y) / K.k], H = (K, f, x, y, zz, ang, roll, pitch, pose) => [f, ...M(K, x, y), zz, ang, roll, pitch, pose];
    const dad = { seed: 5,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, -26, 20, -0.010, -0.12, 0, 0], [a + 8, -12, -4, 0.004, -0.04, 0, 6], [b + 2, -10, -2, 0.004, -0.02, 0, 4], [b + 12, 16, 6, 0.030, 0.20, -6, 16], [c + 6, 22, 8, 0.034, 0.22, 0, 14], [z + 4, -8, 6, -0.014, -0.10, 4, 8]]),
        head: mrTab(['x', 'y', 's'], [[a - 4, -8, 8, 1], [a + 9, -12, -6, 1], [b + 13, 20, 6, 1], [c + 6, 24, 10, 1], [z + 4, -14, 14, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, -0.20, 0.10, -0.02], [a + 8, -0.44, 0.20, -0.06], [b + 1, -0.40, 0.18, -0.05], [b + 11, 0.50, 0.24, 0.08], [c + 6, 0.52, 0.22, 0.09], [z + 4, -0.30, 0.28, -0.05]]),
        eyes: mrTab(['lx', 'ly'], [[a - 4, -0.5, 0.3], [a + 8, -0.75, 0.55], [b + 3, -0.6, 0.5], [b + 8, 0.7, 0.4], [c + 8, 0.65, 0.4], [z - 2, -0.5, 0.6]]),
        face: seFaces([[a - 4, { lidU: 0.7, press: 0.2 }], [a + 8, { lidU: 1.1, browPinch: 0.5, open: 0.10 }], [b + 10, { lidU: 1.25, browIn: 0.6, browPinch: 0.6, open: 0.42, upper: 0.2, sad: 0.1 }], [c + 8, { lidU: 1.2, browIn: 0.7, browPinch: 0.55, open: 0.20, sad: 0.2 }], [z + 4, { lidU: 1.1, browIn: 0.5, browPinch: 0.6, press: 0.45, sad: 0.25 }]]), blinks: [a + 4],
        R: seHand([H(Kd, a - 4, 232, 1220, 150, -1.60, 1.35, 0.2, 'grip'), H(Kd, a + 9, 206, 1066, 110, -1.68, 1.4, 0.2, 'grip'), H(Kd, b + 2, 204, 1060, 110, -1.68, 1.4, 0.2, 'grip'), H(Kd, b + 14, 194, 1046, 120, -1.78, 1.4, 0.2, 'grip'), H(Kd, c + 8, 196, 1052, 120, -1.76, 1.4, 0.2, 'grip'), H(Kd, z + 4, 200, 1030, 120, -1.70, 1.4, 0.2, 'grip')], 1),
        L: seHand([H(Kd, a - 4, 446, 1330, 90, 3.3, 0.5, 0.2, 'rest'), H(Kd, b, 412, 1250, 160, 3.66, 0.7, 0.3, 'open'), H(Kd, b + 11, 368, 1186, 200, 3.72, 1.0, 0.3, 'reach'), H(Kd, c + 2, 358, 1180, 200, 3.70, 1.1, 0.3, 'grip2'), H(Kd, z + 4, 318, 1178, 200, 3.78, 1.1, 0.3, 'grip2')], -1) };
    const mum = { seed: 9,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, 40, 18, 0.0, -0.10, 0, 0], [a + 9, -58, 10, -0.050, -0.30, 4, 0], [b + 2, -78, 14, -0.066, -0.34, 10, 0], [b + 13, 6, -4, 0.006, -0.18, 24, 10], [c + 6, 16, -2, 0.014, -0.16, 18, 8], [z + 4, 8, 0, 0.004, -0.20, 16, 8]]),
        head: mrTab(['x', 'y', 's'], [[a - 4, 10, 10, 1], [b + 2, -36, 8, 1], [b + 15, 2, -6, 1], [c + 6, 10, 0, 1], [z + 4, -6, 8, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, -0.30, 0.08, -0.02], [a + 9, -0.54, 0.24, -0.08], [b + 3, -0.54, 0.24, -0.08], [b + 13, -0.36, 0.20, -0.14], [c + 8, -0.16, 0.12, -0.16], [z + 4, -0.34, 0.22, -0.12]]),
        eyes: mrTab(['lx', 'ly'], [[a - 4, -0.3, 0.2], [a + 8, -0.75, 0.6], [b + 6, -0.7, 0.55], [b + 16, -0.4, 0.35], [c + 10, 0.0, 0.2], [z + 4, -0.5, 0.45]]),
        face: seFaces([[a - 4, { lidU: 0.8 }], [a + 9, { lidU: 1.3, browIn: 0.9, browPinch: 0.4, open: 0.36, pupil: 0.65, sad: 0.2 }], [b + 4, { lidU: 1.35, browIn: 1.0, browPinch: 0.5, open: 0.46, upper: 0.2, sad: 0.3, pupil: 0.6 }], [b + 16, { lidU: 1.1, browIn: 0.9, browPinch: 0.55, open: 0.14, sad: 0.4, press: 0.2, wet: 0.5 }], [z + 4, { lidU: 1.08, browIn: 1.0, browPinch: 0.55, press: 0.55, sad: 0.5, wet: 0.7, tremble: 0.2 }]]), blinks: [a + 2],
        R: seHand([H(Km, a - 4, 700, 1390, 40, 1.55, 0.3, 0.2, 'rest'), H(Km, z + 4, 700, 1390, 40, 1.55, 0.3, 0.2, 'rest')], 1),
        L: seHand([H(Km, a - 4, 884, 1330, 80, 2.6, 0.3, 0.2, 'rest'), H(Km, a + 9, 806, 1190, 170, 3.05, 0.35, 0.2, 'open'), H(Km, b + 1, 740, 1150, 190, 2.86, 0.35, 0.15, 'rest'), H(Km, b + 13, 806, 1148, 190, 2.90, 0.35, 0.15, 'rest'), H(Km, c + 6, 816, 1150, 190, 2.90, 0.35, 0.15, 'rest'), H(Km, z + 4, 812, 1148, 190, 2.90, 0.35, 0.15, 'rest')], -1) };
    { const h = mum.L; mum.L = (f, t) => Object.assign(h(f, t), { fix: 1 }); }
    { const h = dad.L; dad.L = (f, t) => Object.assign(h(f, t), { fix: 1 }); }        // the cone is on his side of her: the arm has room, the elbow hangs low
    const kid = { seed: 13,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[a - 4, -44, 10, -0.050, -0.22, 8, 0], [a + 9, -66, 16, -0.080, -0.28, 14, 0], [b + 2, -68, 16, -0.082, -0.28, 14, 0], [b + 13, 70, -6, 0.050, 0.02, 10, 10], [c + 6, 90, 0, 0.060, 0.08, 6, 8], [z + 4, 88, 4, 0.056, 0.06, 6, 8]]),
        head: mrTab(['x', 'y', 's'], [[a - 4, -10, 4, 1], [b + 2, -20, 12, 1], [b + 7, -28, 4, 1], [b + 17, 16, -4, 1], [z + 4, 12, 4, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[a - 4, -0.34, 0.20, -0.08], [b + 2, -0.38, 0.26, -0.10], [b + 8, -0.20, 0.10, -0.14], [b + 18, 0.44, -0.24, 0.10], [c + 8, 0.46, -0.26, 0.12], [z + 4, 0.10, 0.02, 0.06]]),
        eyes: mrTab(['lx', 'ly'], [[a - 4, -0.6, 0.6], [b + 4, -0.6, 0.6], [b + 12, 0.6, -0.55], [c + 10, 0.55, -0.6], [z - 2, -0.2, 0.3]]),
        face: seFaces([[a - 4, { smile: 0.25, lidU: 0.95 }], [b + 1, { smile: 0.2, lidU: 1.0 }], [b + 9, { lidU: 1.35, browIn: 0.8, browOut: 0.4, open: 0.32, pupil: 0.8 }], [c + 8, { lidU: 1.2, browIn: 1.0, browPinch: 0.3, open: 0.12, sad: 0.4, wet: 0.5 }], [z + 4, { lidU: 1.1, browIn: 0.9, press: 0.3, sad: 0.45, wet: 0.7 }]]), blinks: [z + 40],
        R: seHand([H(Kk, a - 4, 540, 1372, 90, 1.6, 0.3, 0.2, 'rest'), H(Kk, z + 4, 590, 1372, 90, 1.6, 0.3, 0.2, 'rest')], 1),
        L: seHand([H(Kk, a - 4, 660, 1372, 90, 1.5, 0.3, 0.2, 'rest'), H(Kk, z + 4, 720, 1372, 90, 1.5, 0.3, 0.2, 'rest')], -1) };
    return NIQ4 = { dad, mum, kid, Kd, Km, Kk, a, b, c, z };
}
function niShotN4(ctx, t, u) {
    niFamilyCast(); const Q = niQ4(), f = t * 60, v = clamp(u / (2 * JB)), z = 1.0 + 0.045 * smooth(v), [mx, my, mw, mh] = NIW.main, L = niLit(f, Q.a + 3);
    ctx.save(); ctx.translate(540, 940); ctx.scale(z, z); ctx.translate(-540, -940);
    ctx.drawImage(NIA.facade, 0, 0);
    // the bellman's lamp travels the front of the house, and his shadow runs up it
    const cam = { x: 0, y: 150, z: 0, f: 1400, hy: 1505 }, pr = camPr(cam), G = { gait: 'run', t0: bt(104), x0: -92, z0: -262, psi: 1.40, v: 196, L: 180, s0: 30, k: 1.0, beta: 0.38, lean: 0.14, kick: 0.6, arms: [niBellArm, niLampArm] }, P = niPose(G, t), wl = P.arms[1].W, lp = pr(wl[0], wl[1] - 12, wl[2] + 6);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 1300, W, 620); ctx.clip(); niWallShadows(ctx, cam, [P], [wl[0] + 10, 60, -170], -330, 0.6); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, lp[0], lp[1] - 120, 30, 720, [[0, 'rgba(255,170,80,0.34)'], [0.4, 'rgba(255,140,60,0.14)'], [1, 'rgba(255,130,50,0)']]); ctx.fillRect(0, 560, W, 1360); ctx.restore();
    for (let i = 0; i < 3; i++) niSmallWindow(ctx, t, f, i, NIW.up[i], [Q.b, Q.c, Math.round(bt(105.5) * 60)][i]);
    // ---- the nearest window ----
    ctx.fillStyle = '#05040c'; ctx.fillRect(mx, my, mw, mh);
    ctx.save(); ctx.beginPath(); ctx.rect(mx + 10, my + 10, mw - 20, mh - 10); ctx.clip();
    ctx.drawImage(NIA.room, mx, my);
    { const St = (C, q, K, lx) => { const S = bkState(q, t, f, C); S.Lt = { x: lx, rim: '#ffc47c', rimK: 1.25, amb: '#1a1234', sh: 1.35, glint: '#ffe6b0' }; return S; };
      const on = (K, fn) => { ctx.save(); ctx.translate(K.x, K.y); ctx.scale(K.k, K.k); fn(); ctx.restore(); };
      const D = St(NIDADN, Q.dad, Q.Kd, -0.75), Mm = St(NIMUMN, Q.mum, Q.Km, -0.8), Kd = St(NIKID, Q.kid, Q.Kk, -0.7);
      niCurtain(ctx, mx + 10, my + 10, 132, mh - 40, 1, t, { tie: 0.74 }); niCurtain(ctx, mx + mw - 10, my + 10, 120, mh - 40, -1, t + 1.3, { tie: 0.70 });
      on(Q.Km, () => bkMan(ctx, t, Mm));
      on(Q.Kk, () => bkMan(ctx, t, Kd));
      on(Q.Kd, () => bkMan(ctx, t, D));
      // her arm comes round in front of the child: the sleeve again, then the hand on the little shoulder
      on(Q.Km, () => { const A = Mm.arms[1]; bkCols(NIMUMN, () => { bkSleeve(ctx, A, NIMUMN); bkCap(ctx, A, Mm.B, Mm.F, NIMUMN); }); bkFore(ctx, A, t, [], NIMUMN); });
      on(Q.Kd, () => { const A = D.arms[0], g = A.G.palm(82, 0, -30); bkFore(ctx, A, t, [{ z: -3000, draw: c => niCandle(c, g[0] + 4, g[1] + 14, t, 1.12) }], NIDADN); });
      // the paper cone on the sill, the lozenges that fell out of it; her father's fingers close on its lip and take it away
      { const w1 = smooth(span(f, Q.c + 2, Q.z + 4)), jolt = -0.10 * Math.exp(-Math.max(0, f - Q.b - 9) / 6) * Math.sin(Math.max(0, f - Q.b - 9) * 0.9);
        for (const [px, py, rr, i] of [[362, -12, 17, 3], [398, -8, 15, 7], [250, -6, 14, 1]]) pcCandySprite(ctx, px, my + mh + py, rr, i, PCBATCH, i);
        pcBag(ctx, 304 - 42 * w1, my + mh - 4 - 16 * w1, 0.62, { open: 1 - 0.35 * w1, fill: 1, a: -0.06 + jolt - 0.20 * w1 }); }
      on(Q.Kd, () => bkFore(ctx, D.arms[1], t, [], NIDADN));
    }
    // the dark before the match, and the flare
    if (L < 1) { ctx.fillStyle = `rgba(7,9,34,${0.90 * (1 - L)})`; ctx.fillRect(mx, my, mw, mh); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fl = 0.93 + 0.07 * fbm(t * 10, 4); ctx.fillStyle = rg(ctx, 470, 950, 20, 560, [[0, `rgba(255,170,80,${0.20 * L * fl})`], [1, 'rgba(255,140,60,0)']]); ctx.fillRect(mx, my, mw, mh); ctx.restore();
    ctx.restore();
    // the raised sash, the frame, the sill
    ctx.fillStyle = 'rgba(150,175,255,0.10)'; ctx.fillRect(mx + 14, my + 14, mw - 28, 66);
    for (const y of [my + 8, my + 78, my + 100]) { ctx.fillStyle = lg(ctx, 0, y, 0, y + 18, [[0, '#8a7a84'], [1, '#3a2c44']]); ctx.fillRect(mx + 8, y, mw - 16, y === my + 8 ? 14 : 18); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(mx + 8, y, mw - 16, y === my + 8 ? 14 : 18); }
    for (let i = 1; i < 4; i++) { ctx.fillStyle = '#4a3a54'; ctx.fillRect(mx + i * mw / 4 - 5, my + 20, 10, 58); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(mx + i * mw / 4 - 5, my + 20, 10, 58); }
    ctx.strokeStyle = '#584660'; ctx.lineWidth = 16; ctx.strokeRect(mx + 6, my + 6, mw - 12, mh - 4); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.strokeRect(mx - 2, my - 2, mw + 4, mh + 4); ctx.strokeRect(mx + 14, my + 14, mw - 28, mh - 14);
    { const sy = my + mh; ctx.fillStyle = lg(ctx, 0, sy, 0, sy + 46, [[0, '#a8a0bc'], [0.25, '#6c6688'], [1, '#2a2642']]); ctx.fillRect(mx - 46, sy, mw + 92, 44); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.strokeRect(mx - 46, sy, mw + 92, 44); ctx.fillStyle = 'rgba(2,2,12,0.55)'; ctx.fillRect(mx - 34, sy + 44, mw + 68, 26); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 470, sy, 10, 420, [[0, `rgba(255,180,90,${0.35 * L})`], [1, 'rgba(255,160,70,0)']]); ctx.fillRect(mx - 46, sy, mw + 92, 20); ctx.restore(); }
    ctx.restore();
    // ---- the bellman goes by under the window, close to us, a dark shape with a lamp and a bell ----
    ctx.save(); litLayer(ctx, c => niBellman(c, pr, t, G, { ring: 0, bellA: niBellAngle, clap: q => niBellSwing(q).clap, glint: q => niBellSwing(q).glint }), { mul: '#484a7e', warm: [[lp[0], lp[1], 520, '#ffb868', 0.9]], rims: [[7, 4, '#9ab8ff', 0.9, 1.4], [-6, 2, '#ffac58', 0.7, 1.6]] }); ctx.restore();
    bullsEye(ctx, lp[0], lp[1], 1.5 * lp[2], { rot: 0.12 * Math.sin(t * 9), dir: 0.3, k: 1, glow: 0 });
    { const fl = 0.92 + 0.08 * fbm(t * 9, 3); glow(ctx, lp[0], lp[1], 18 * lp[2], '#fff2c8', 0.6 * fl); glow(ctx, lp[0], lp[1], 75 * lp[2], '#ffae4a', 0.32 * fl); }
    fogBank(ctx, t, 1800, 0.36, { c: '#8a98d4', n: 7, h: 380, speed: 80, seed: 51, er: 0.3 });
    fogBank(ctx, t, 1340, 0.10, { c: '#8a98d4', n: 6, h: 220, speed: 55, seed: 57 });
}
// ============================================================================
// R1 · bt(112)-bt(115): the opening's market again, in the rain: shutters up, the sweet stall left standing, one constable, one woman in black
// ============================================================================
const NIMC = { x: 66, y: 196, z: 600, hy: 880 };
// boards put up over a neighbour's stall
function niShutters(ctx, cam, X, Z, seed) {
    const pr = (x, y) => mkPr(cam, x, y, Z - 40), r = rngFrom(seed), s = pr(X, 0)[2];
    for (let i = 0; i < 8; i++) { const x0 = X - 112 + i * 28, a = pr(x0, 4), b = pr(x0 + 27, 4), c = pr(x0 + 27, 176 + 5 * r()), d = pr(x0, 176 + 5 * r()); poly(ctx, [a, b, c, d]); ctx.fillStyle = ['#5a4634', '#4c3a2c', '#66503a', '#473628'][i % 4]; ctx.fill(); ink(ctx, Math.max(1.2, 0.7 * s)); for (let j = 0; j < 3; j++) line(ctx, [pr(x0 + 6 + 7 * j, 10 + 30 * r()), pr(x0 + 6 + 7 * j + 2 * r(), 120 + 40 * r())], Math.max(1, 0.35 * s), 'rgba(20,10,6,0.45)'); }
    for (const y of [28, 146]) { poly(ctx, [pr(X - 116, y), pr(X + 116, y), pr(X + 116, y + 13), pr(X - 116, y + 13)]); ctx.fillStyle = '#2e2420'; ctx.fill(); ink(ctx, Math.max(1.2, 0.6 * s)); for (let i = -4; i <= 4; i++) { const q = pr(X + i * 27, y + 6); ellipse(ctx, q[0], q[1], 1.6 * s, 1.6 * s); ctx.fillStyle = '#0e0a0a'; ctx.fill(); } }
    line(ctx, [pr(X - 100, 40), pr(X + 100, 146)], 9 * s, '#2a201c'); { const q = pr(X, 93); ctx.beginPath(); ctx.roundRect(q[0] - 6 * s, q[1] - 4 * s, 12 * s, 14 * s, 2 * s); ctx.fillStyle = '#1a1a20'; ctx.fill(); ink(ctx, Math.max(1, 0.5 * s)); }
}
// the whole street under a low sky, painted once, the colour washed out of it
function niMarketPaint() {
    mkBuild(); const f0 = MK.f; MK.f = 1540; const cam = NIMC, c = mkCanvas(W, H), x = c.getContext('2d');
    mkBackdrop(x, cam, 2.0);
    for (const [k, X, Z] of [['pots', -250, 2360], ['cloth', 200, 2300], ['veg', -300, 1760], ['toys', 320, 1640], ['meat', -345, 1300]]) { mkStall(x, cam, k, X, Z); niShutters(x, cam, X, Z, Z); }
    x.globalCompositeOperation = 'saturation'; x.globalAlpha = 0.80; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8e9cb4'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, 0, 0, 0, 1500, [[0, 'rgba(104,120,146,0.34)'], [0.42, 'rgba(128,142,166,0.44)'], [0.56, 'rgba(96,110,136,0.24)'], [1, 'rgba(30,40,60,0.04)']]); x.fillRect(0, 0, W, 1500);
    x.globalCompositeOperation = 'source-over';
    // water lying between the setts: the grey sky and the dark posts in it
    const r = rngFrom(64), pr = (X, Z) => mkPr(cam, X, 0, Z);
    for (let i = 0; i < 46; i++) { const Z = 700 + r() * r() * 1300, X = -330 + r() * 680, p = pr(X, Z), w = (20 + 55 * r()) * p[2], h = w * 0.11 * (1 + r()), B = []; for (let a = 0; a < 14; a++) { const an = a / 14 * TAU, m = 0.55 + 0.75 * hash(i * 17 + a); B.push([p[0] + Math.cos(an) * w * m, p[1] + Math.sin(an) * h * m]); } x.save(); smoothPath(x, B, true, 0.5); x.clip(); x.fillStyle = lg(x, 0, p[1] - h, 0, p[1] + h, [[0, 'rgba(146,160,188,0.55)'], [1, 'rgba(70,82,108,0.40)']]); x.fillRect(p[0] - 1.4 * w, p[1] - 1.4 * h, 2.8 * w, 2.8 * h); for (let j = 0; j < 4; j++) { x.fillStyle = 'rgba(20,24,40,0.35)'; x.fillRect(p[0] - w + 2 * w * r(), p[1] - h, 3 + 8 * r(), 2 * h); } x.restore(); }
    // litter of yesterday: paper cones trodden flat, straw
    for (let i = 0; i < 90; i++) { const p = pr(-300 + r() * 620, 700 + r() * r() * 900), k = p[2]; if (r() < 0.86) line(x, [[p[0], p[1]], [p[0] + (r() - 0.5) * 14 * k, p[1] + (r() - 0.5) * 3 * k]], Math.max(1, 0.6 * k), 'rgba(150,132,90,0.7)'); else { poly(x, [[p[0] - 7 * k, p[1]], [p[0] + 5 * k, p[1] - 2.6 * k], [p[0] + 8 * k, p[1] + 2 * k]]); x.fillStyle = '#8c7a5c'; x.fill(); ink(x, Math.max(1, 0.3 * k)); } }
    MK.f = f0; return c;
}
// someone in black: long skirt, shawl, bonnet. o: face id, bend, hands ('clasp' | 'empty')
function niWoman(ctx, pr, t, G, o = {}) {
    const P = niPose(G, t), k = P.k, c = o.coat || ['#1e1c24', '#4a4858', '#0a090e'], boot = ['#141016', '#3a3440'];
    const dA = P.arms.map(a => pr(...a.S)[3]), far = dA[0] > dA[1] ? 0 : 1, near = 1 - far, dH = P.hips.map(h => pr(...h)[3]), legFar = dH[0] > dH[1] ? 0 : 1;
    const hand = i => niHand(ctx, pr, P, P.arms[i], { pose: o.pose || KH.P.relax });
    niSleeve(ctx, pr, P, P.arms[far], c); hand(far);
    niLeg(ctx, pr, P, legFar, c, boot); niLeg(ctx, pr, P, 1 - legFar, c, boot);
    niSkirtCoat(ctx, pr, P, c, { rings: [[9, 12.5, 10.5], [-6, 17.5, 14], [-34, 20, 16], [-60, 22, 18], [-79, 24, 20]] });
    const tr = niTrunk(ctx, pr, P, c, [[6, 12, 10], [22, 12.5, 10], [36, 14.5, 11], [48, 16, 11], [54, 9, 8]], o.lit ?? -1);
    niNeck(ctx, pr, P, o.face || 'wife');
    niCape(ctx, pr, P, o.shawl || ['#2a2832', '#5a586a', '#100f16'], [[55, 7.5, 7], [48, 18, 12.5], [34, 21, 14], [20, 20, 14]], { stream: 3, lift: 1 });
    // the head inside its bonnet
    const h = pr(...P.head), s = h[2] * k, f = pr(...niV(P.head, P.F, 10)), dir = clamp((f[0] - h[0]) / (10 * s), -1, 1), dn = o.down ?? 0.2;
    const bon = o.bonnet || ['#1a181f', '#46444f', '#08070c'];
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(dir * dn * 0.7);
    smoothPath(ctx, [[-dir * 17 * s, 6 * s], [-dir * 16.5 * s - 2 * s, -8 * s], [-dir * 7 * s, -17 * s], [dir * 7 * s, -17.5 * s], [dir * 13 * s, -9 * s], [dir * 3 * s, 10 * s], [-dir * 9 * s, 12 * s]], true, 0.35); ctx.fillStyle = bon[0]; ctx.fill(); ink(ctx, Math.max(1.4, 0.7 * s)); line(ctx, [[-dir * 15.5 * s, -5 * s], [-dir * 6 * s, -15 * s], [dir * 5 * s, -16 * s]], Math.max(1, 0.8 * s), col(bon[1], 0.9));
    ctx.restore();
    niHeadOf(ctx, pr, P, t, o.face || 'wife', o.expr || PF.neutral, { seed: o.seed || 5, roll: dir * dn * 0.5, Lt: o.Lt });
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(dir * dn * 0.7);
    smoothPath(ctx, [[-dir * 7 * s, -14 * s], [dir * 5 * s, -18.5 * s], [dir * 15 * s, -13 * s], [dir * 18 * s, -4 * s], [dir * 12 * s, -6.5 * s], [dir * 7 * s, -11 * s], [-dir * 3 * s, -10.5 * s], [-dir * 9 * s, -4 * s], [-dir * 10.5 * s, 8 * s], [-dir * 15 * s, 2 * s], [-dir * 14 * s, -9 * s]], true, 0.3); ctx.fillStyle = bon[0]; ctx.fill(); ink(ctx, Math.max(1.4, 0.7 * s));
    line(ctx, [[-dir * 3 * s, -11.5 * s], [dir * 7 * s, -12 * s], [dir * 13 * s, -7 * s]], Math.max(1, 0.7 * s), col(bon[1], 0.9)); line(ctx, [[-dir * 8 * s, 6 * s], [dir * 1 * s, 13 * s], [dir * 3 * s, 20 * s]], Math.max(1.2, 1.6 * s), bon[0]); ctx.restore();
    niSleeve(ctx, pr, P, P.arms[near], c); hand(near);
    return { P };
}
const niClasp = () => ({ a1: -0.28, a2: 0.90, ab: 0.09, cr: 1.10 });
let NIR1 = null;
function niShotR1(ctx, t, u) {
    NIR1 = NIR1 || niMarketPaint(); const v = clamp(u / (3 * JB)), cam = NIMC, z = 1.0 + 0.04 * smooth(v), f0 = MK.f; MK.f = 1540;
    ctx.save(); ctx.translate(600, 1150); ctx.scale(z, z); ctx.translate(-600, -1150);
    ctx.drawImage(NIR1, 0, 0);
    const pc = { x: cam.x, y: cam.y, z: -cam.z, f: 1540, hy: cam.hy }, pr = camPr(pc);
    rainRings(ctx, pr, t, { n: 90, area: [-200, 260, -1500, -700], c: '212,226,252', a: 0.55 });                 // on the street, before anything stands on it
    const DAY = { mul: '#9aa6bc', rims: [[4, 4, '#dce8ff', 0.5, 1.4], [-4, 2, '#8a9cc4', 0.4, 1.6]] }, Lt = { x: -0.6, rim: '#cfe0ff', rimK: 0.8, amb: '#202a40', sh: 1.3, glint: '#e8f0ff' };
    rainFall(ctx, t * 0.8, { n: 260, slant: 0.09, a: 0.11, c: '214,226,246' });
    // one constable left at the corner: weight on one leg, looks up the street, then back at the jars
    { const GC = { gait: 'stand', t0: bt(112), x0: -62, z0: -1330, psi: 0.62, v: 0, L: 100, s0: 0, k: 0.98, lean: 0.03 };
      const turn = smoother(span(v, 0.28, 0.72)), p = pr(GC.x0, 0, GC.z0);
      ctx.save(); ctx.translate(p[0], p[1] + 4); ctx.scale(0.5, 0.08); ctx.fillStyle = rg(ctx, 0, 0, 10, 190, [[0, 'rgba(8,12,28,0.7)'], [1, 'rgba(8,12,28,0)']]); ellipse(ctx, 0, 0, 190, 190); ctx.fill(); ctx.restore();
      { const P = niPose(GC, t); for (const l of P.legs) { const q = pr(l.f.p[0], 0.3, l.f.p[2]), k = q[2]; ctx.fillStyle = 'rgba(4,6,18,0.8)'; ellipse(ctx, q[0], q[1] + 1.5 * k, 13 * k, 4 * k); ctx.fill(); ctx.save(); ctx.globalAlpha = 0.28; line(ctx, [[q[0], q[1] + 3 * k], [q[0] + 2 * k * Math.sin(t * 6), q[1] + 34 * k]], 7 * k, '#141a34'); ctx.restore(); } }
      litLayer(ctx, c => niConstable(c, pr, t, GC, { cape: ['#222a46', '#515c88', '#0f1324'], lantern: -1, id: 'niPc2', seed: 6, Lt, headYaw: lerp(-0.95, 0.05, turn), headRoll: 0.04 * turn, face: Object.assign({}, PF.neutral, { pitch: lerp(0.02, 0.16, turn), sad: 0.3 * turn, lidU: 0.85 }) }), Object.assign({}, DAY, { mul: '#8e9ab2' })); }
    // the stall: the same posts, the same jars, still full. Its awning hangs heavy with water
    const g = mkPr(cam, MKSW.X, 0, MKSW.Z), s = g[2], k = s / 8.2, ox = g[0], oy = g[1] - 684 * k;
    { const p = mkPr(cam, MKSW.X, 0, MKSW.Z - 40); mkUnder(ctx, p[0], p[1], 150 * s, s); }
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
    pcStallBack(ctx, t, { lantern: false });
    ctx.fillStyle = rg(ctx, 0, -520, 60, 520, [[0, 'rgba(8,10,26,0.72)'], [0.6, 'rgba(8,10,26,0.55)'], [1, 'rgba(8,10,26,0)']]); ctx.fillRect(-520, -1000, 1040, 1000);
    pcStallCounter(ctx, t, { tray: false, bags: false, board: false });
    // the rain that reaches the counter top
    for (let i = 0; i < 9; i++) { const T = 0.4 + 0.2 * hash(i + 5), k_ = Math.floor(t / T + hash(i * 7)), q = (t / T + hash(i * 7)) % 1, x = 120 + 450 * hash(k_ * 3.3 + i), y = -76 + 58 * hash(k_ * 7.1 + i * 2); ctx.strokeStyle = `rgba(220,234,255,${0.7 * (1 - q)})`; ctx.lineWidth = 2.6; ellipse(ctx, x, y, 5 + 26 * q, 2 + 7 * q); ctx.stroke(); }
    ctx.restore();
    // wash the stall into the same day, then put back the one warm thing: the lamp nobody took in
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.58; ctx.fillStyle = '#808080'; ctx.fillRect(ox - 700 * k, oy - 1420 * k, 1400 * k, 2100 * k); ctx.restore();
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
    // the valance has taken the water: its middle hangs in a heavy belly, the same striped cloth, scalloped, running wet
    { const br = 6 * Math.sin(t * 1.4), x0 = -400, x1 = 500, top = x => -1098 + 26 * (1 - (x / 700) ** 2), hem = x => top(x) + 46 + (96 + br) * Math.pow(Math.sin(Math.PI * clamp((x - x0) / (x1 - x0))), 1.5);
      for (let i = 3; i < 12; i++) { const a = -700 + 100 * i, b = a + 100, c0 = i % 2 ? ['#cdbd9c', '#e6d8ba', '#8a785e'] : ['#66202c', '#8c3a44', '#300a14'], m = (a + b) / 2;
          const path = () => { ctx.beginPath(); ctx.moveTo(a, top(a)); ctx.lineTo(b, top(b)); ctx.lineTo(b, hem(b)); ctx.quadraticCurveTo(m, hem(m) + 46, a, hem(a)); ctx.closePath(); };
          path(); ctx.fillStyle = lg(ctx, 0, top(m), 0, hem(m) + 24, [[0, c0[0]], [0.62, c0[1]], [1, c0[2]]]); ctx.fill(); ink(ctx, 5);
          line(ctx, [[m - 14, top(m) + 10], [m - 6, (top(m) + hem(m)) / 2], [m - 12, hem(m) - 4]], 6, col(c0[2], 0.7));
          ctx.beginPath(); ctx.moveTo(a + 5, hem(a) - 8); ctx.quadraticCurveTo(m, hem(m) + 34, b - 5, hem(b) - 8); ctx.strokeStyle = col('#c09448', 0.75); ctx.lineWidth = 4; ctx.stroke(); }
      line(ctx, Array.from({ length: 19 }, (_, i) => { const x = x0 + i * 50; return [x, hem(x) + 6]; }), 4, 'rgba(206,224,255,0.45)'); }
    { const sw = 0.13 * Math.sin(t * 2.5 + 0.6) + 0.04 * Math.sin(t * 4.1); pcLantern(ctx, 432, -1062, 1.05, t, { k: 0.34, swing: sw }); }
    // drops gathering along the hem and letting go
    for (let i = 0; i < 17; i++) { const x = -560 + i * 70 + 30 * hash(i), y = -1098 + 26 * (1 - (x / 700) ** 2) + 62 + 96 * Math.pow(Math.sin(Math.PI * clamp((x + 400) / 900)), 1.5), T = 0.34 + 0.3 * hash(i + 3), q = (t / T + hash(i * 5)) % 1, grow = Math.min(1, q / 0.45); ctx.fillStyle = 'rgba(214,230,255,0.85)';
        if (q < 0.45) { ellipse(ctx, x, y + 6 * grow, 4.5 * grow, 8 * grow); ctx.fill(); } else { const fall = (q - 0.45) / 0.55, yy = y + 8 + (y * -1 - 60) * fall * fall; line(ctx, [[x, yy - 26 * fall - 8], [x, yy]], 5, 'rgba(206,224,255,0.7)'); ellipse(ctx, x, yy, 4, 7); ctx.fill(); if (fall > 0.86 && x > -150) { const h = (fall - 0.86) / 0.14; ctx.strokeStyle = `rgba(220,234,255,${0.9 * (1 - h)})`; ctx.lineWidth = 3; ellipse(ctx, x, -62, 8 + 30 * h, 3 + 8 * h); ctx.stroke(); } } }
    ctx.restore();
    // she comes out from behind the stall and goes off up the side street, bent, not looking at it
    const GW = { gait: 'walk', t0: bt(112), x0: 50, z0: -1010, psi: -1.45, v: 58, L: 74, s0: 16, k: 0.93, beta: 0.64, lean: 0.46, arms: [niClasp, niClasp] };
    { const p = pr(GW.x0 - 58 * v * 1.2, 0, GW.z0); ctx.save(); ctx.translate(p[0], p[1] + 6); ctx.scale(1.1, 0.14); ctx.fillStyle = rg(ctx, 0, 0, 8, 110, [[0, 'rgba(10,14,30,0.62)'], [1, 'rgba(10,14,30,0)']]); ellipse(ctx, 0, 0, 110, 110); ctx.fill(); ctx.restore(); }
    litLayer(ctx, c => niWoman(c, pr, t, GW, { face: 'wife', Lt, down: 0.34, seed: 3, expr: Object.assign({}, PF.neutral, { pitch: 0.30, lidU: 0.7, browIn: 0.6, sad: 0.5 }) }), DAY);
    // water jumping off the ground; rain in two nearer depths; the edge of a dripping awning close to us
    rainFall(ctx, t, { n: 150, slant: 0.10, a: 0.20, c: '220,232,250' });
    { ctx.save(); ctx.filter = 'blur(7px)'; const sw = 5 * Math.sin(t * 1.3); ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(700, -40); ctx.lineTo(668, 90); for (let i = 6; i >= 0; i--) { ctx.quadraticCurveTo(i * 100 + 40, 250 - 18 * i + sw, i * 100 - 20, 186 - 17 * i); } ctx.lineTo(-60, 300); ctx.closePath(); ctx.fillStyle = '#0c0e18'; ctx.fill(); ctx.clip(); for (let i = -1; i < 8; i++) { poly(ctx, [[i * 110 + 40, -60], [i * 110 + 96, -60], [i * 118 - 6, 320], [i * 118 - 66, 320]]); ctx.fillStyle = 'rgba(96,88,110,0.30)'; ctx.fill(); } line(ctx, [[-40, 172], [260, 130], [660, 62]], 5, 'rgba(150,170,214,0.45)'); ctx.restore();
      for (let i = 0; i < 6; i++) { const x = 24 + i * 100, y = 208 - 17 * i, q = (t * 0.9 + hash(i * 3)) % 1, fall = Math.max(0, (q - 0.4) / 0.6); ctx.fillStyle = 'rgba(206,222,252,0.42)'; ellipse(ctx, x, y + 900 * fall * fall, 3.6, 7 + 20 * fall); ctx.fill(); } }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const T = 0.3 + 0.16 * hash(i), k_ = Math.floor(t / T + hash(i * 9)), q = (t / T + hash(i * 9)) % 1, x = hash(k_ * 3.7 + i) * W, y = -200 + 2100 * q; ctx.strokeStyle = 'rgba(214,228,252,0.14)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y + 170); ctx.stroke(); } ctx.restore();
    ctx.restore(); MK.f = f0;
}
// ============================================================================
// R2 · bt(115)-bt(118): a puddle between the setts. Three sweets, the torn cone going soft, the stall upside down in the water, someone passing
// ============================================================================
const niPud = (() => { const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, m = 0.90 + 0.20 * hash(i * 5 + 1) + 0.06 * hash(i * 11); P.push([548 + Math.cos(a) * 560 * m, 915 + Math.sin(a) * 520 * m]); } return P; })();
function niCobblePaint() {
    const T = mtSetts(2100, 2500, 6.4, 71), c = mkCanvas(W, H), x = c.getContext('2d'); let ty = 120;
    for (let y = 0; y < H; y += 3) { const s = lerp(0.62, 1.42, y / H), h = 3 / s; x.drawImage(T.c, 0, ty, 2100, h + 1, 540 - 1050 * s, y, 2100 * s, 4); ty += h; }
    x.globalCompositeOperation = 'saturation'; x.globalAlpha = 0.6; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#7e8aa6'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, 0, 0, 0, H, [[0, 'rgba(110,128,166,0.40)'], [0.35, 'rgba(70,84,118,0.16)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    // grit and straw in the joints
    const r = rngFrom(19); for (let i = 0; i < 260; i++) { const a = r() * W, b = r() * H, k = lerp(0.6, 1.6, b / H); if (r() < 0.3) line(x, [[a, b], [a + (r() - 0.5) * 50 * k, b + (r() - 0.5) * 16 * k]], 2.4 * k, 'rgba(168,144,92,0.6)'); else { x.fillStyle = r() < 0.5 ? 'rgba(8,8,14,0.6)' : 'rgba(150,160,190,0.35)'; ellipse(x, a, b, (1.5 + 3 * r()) * k, (1 + 2 * r()) * k); x.fill(); } }
    return c;
}
// the stall seen in the water: upside down, washed
function niPudStallPaint() {
    const c = mkCanvas(W, H), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 380, 0, 1440, [[0, '#323a56'], [0.45, '#67738f'], [1, '#a9b4ca']]); x.fillRect(0, 0, W, H);
    { const r = rngFrom(23); for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(214,222,240,${0.10 + 0.14 * r()})`; ellipse(x, r() * W, 900 + r() * 600, 120 + r() * 260, 30 + r() * 60); x.fill(); } }
    x.save(); x.translate(470, 440); x.scale(0.62, -0.62); pcStallBack(x, 2.0, { lantern: false }); pcStallCounter(x, 2.0, { tray: false, bags: false, board: false }); x.restore();
    x.globalCompositeOperation = 'saturation'; x.globalAlpha = 0.45; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#9ca8c4'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    return c;
}
// the drops that fall into this puddle: [time, x, y, size]
const NISW = [[590, 1036, 92, 0.5, 0.10, 0.44], [776, 832, 66, 2.1, -0.30, 0.50], [330, 1186, 76, 4.0, 0.22, 0.38]];          // [x, y, r, rot, tx, ty]
function niDrops() { const D = [], r = rngFrom(61); let k = 0; while (D.length < 16 && k < 200) { const x = 150 + 790 * r(), y = 560 + 760 * r(), z = 0.6 + 0.7 * r(), jit = 0.05 * r(); k++; if (NISW.some(([sx, sy, sr]) => Math.hypot((x - sx), (y - sy) * 1.6) < sr * 2.3)) continue; D.push([bt(115) - 0.3 + D.length * 0.115 + jit, x, y, z]); } return D; }
function niRing(ctx, t, [t0, x, y, k]) {
    const u = t - t0; if (u < -0.16 || u > 0.8) return; ctx.save(); ctx.lineCap = 'round';
    if (u < 0) { const q = -u / 0.16, yy = y - q * q * 760; line(ctx, [[x + 9 * q, yy - 90 * q - 20], [x + 9 * q * q, yy]], 5 * k, 'rgba(216,230,255,0.75)'); ellipse(ctx, x + 9 * q * q, yy, 5 * k, 9 * k); ctx.fillStyle = 'rgba(232,240,255,0.9)'; ctx.fill(); }
    else { for (let j = 0; j < 3; j++) { const v = u - j * 0.085; if (v <= 0) continue; const R = (14 + 260 * v) * k, a = (1 - v / 0.8) ** 1.6; if (a <= 0) continue; ctx.lineWidth = (7 - j * 1.6) * a + 1; ctx.strokeStyle = `rgba(210,224,255,${0.66 * a})`; ellipse(ctx, x, y, R, R * 0.40); ctx.stroke(); ctx.strokeStyle = `rgba(8,10,26,${0.45 * a})`; ellipse(ctx, x, y + 5 * a + 2, R * 0.985, R * 0.39); ctx.stroke(); }
        if (u < 0.16) { const q = u / 0.16; for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + x, px = x + Math.cos(an) * 34 * q * k, py = y + Math.sin(an) * 14 * q * k - 52 * Math.sin(Math.PI * q) * k * (0.6 + 0.6 * hash(i + x)); line(ctx, [[px - Math.cos(an) * 8, py + 10 * (1 - q)], [px, py]], 3.6 * k, `rgba(226,238,255,${1 - q * 0.5})`); } } }
    ctx.restore();
}
// a sweet lying on the stones in a finger of water: dry on top, wet and darker below the line, resting on its own shadow
function niWetSweet(ctx, t, i) {
    const [x, y, r, rot, tx, ty] = NISW[i], wl = y + r * 0.16, w = a => wl + 1.6 * Math.sin(a * 0.07 + t * 3.4 + i * 2);
    // here the water is a finger deep: the setts it lies on show through, with no edge of their own, and the shadow where it touches them
    { const C = pooled('niShoal', 440, 260), g = C.getContext('2d'), cx = 220, cy = 130, rx = r * 2.15, ry = r * 1.12; g.drawImage(NIR2.setts, x - cx, y + r * 0.66 - cy, 440, 260, 0, 0, 440, 260);
      g.globalCompositeOperation = 'destination-in'; g.save(); g.translate(cx, cy); g.scale(rx, ry); g.fillStyle = rg(g, 0, 0, 0.1, 1, [[0, 'rgba(0,0,0,0.95)'], [0.55, 'rgba(0,0,0,0.82)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-2, -2, 4, 4); g.restore(); g.globalCompositeOperation = 'source-over';
      ctx.drawImage(C, x - cx, y + r * 0.66 - cy); }
    ctx.fillStyle = 'rgba(4,5,14,0.34)'; ellipse(ctx, x + r * 0.10, y + r * 0.86, r * 1.10, r * 0.34); ctx.fill(); ctx.fillStyle = 'rgba(2,3,10,0.80)'; ellipse(ctx, x + r * 0.03, y + r * 0.93, r * 0.62, r * 0.14); ctx.fill();
    pcCandy(ctx, x, y, r, { rot, tx, ty, lit: -0.6, cold: 0.35 });
    const under = () => { ctx.beginPath(); ctx.moveTo(x - r * 1.2, w(x - r)); for (let k = -5; k <= 6; k++) ctx.lineTo(x + k * r * 0.2, w(x + k * r * 0.2) + r * 0.10 * (1 - (k / 6) ** 2)); ctx.lineTo(x + r * 1.2, y + r * 1.3); ctx.lineTo(x - r * 1.2, y + r * 1.3); ctx.closePath(); };
    ctx.save(); ellipse(ctx, x, y, r * 1.02, r * 1.02); ctx.clip(); under(); ctx.fillStyle = 'rgba(20,28,56,0.56)'; ctx.fill(); ctx.restore();
    { const P = []; for (let k = -10; k <= 10; k++) { const u = k / 10, px = x + u * r * 0.99; P.push([px, w(px) + r * 0.10 * (1 - u * u)]); } line(ctx, P, 6, 'rgba(6,8,20,0.85)'); line(ctx, P.map(q => [q[0], q[1] + 5.5]), 2, 'rgba(206,220,255,0.40)'); }
}
function niConePaint() {
    const c = mkCanvas(640, 520), x = c.getContext('2d'); x.translate(320, 300); pcBag(x, 0, 130, 1.55, { open: 0.55, fill: 0 });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = lg(x, 0, 190, 0, 480, [[0, 'rgba(60,40,24,0)'], [0.45, 'rgba(52,34,22,0.34)'], [1, 'rgba(30,20,18,0.78)']]); x.fillRect(0, 0, 640, 520);
    const r = rngFrom(27); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(70,46,28,${0.16 + 0.3 * r()})`; ellipse(x, 200 + r() * 240, 180 + r() * 260, 8 + r() * 34, 6 + r() * 26, r() * 3); x.fill(); }
    for (let i = 0; i < 6; i++) line(x, [[240 + r() * 160, 170 + r() * 80], [280 + r() * 90, 300 + r() * 80], [300 + r() * 40, 420 + r() * 40]], 3, 'rgba(40,24,14,0.5)');
    // torn down one side
    x.globalCompositeOperation = 'destination-out'; poly(x, [[470, 90], [392, 150], [420, 176], [366, 214], [404, 232], [372, 290], [436, 270], [520, 240], [540, 100]]); x.fill(); x.globalCompositeOperation = 'source-over';
    line(x, [[392, 150], [420, 176], [366, 214], [404, 232], [372, 290]], 4, '#e8d8b4');
    return c;
}
let NIR2 = null;
function niShotR2(ctx, t, u) {
    NIR2 = NIR2 || { setts: niCobblePaint(), refl: niPudStallPaint(), cone: niConePaint(), drops: niDrops() };
    const v = clamp(u / (3 * JB)), z = 1.0 + 0.06 * smooth(v), pud = () => smoothPath(ctx, niPud, true, 0.45);
    ctx.save(); ctx.translate(540, 940); ctx.scale(z, z); ctx.translate(-540, -940);
    ctx.drawImage(NIR2.setts, 0, 0);
    // the wet rim, then the water itself
    ctx.save(); pud(); ctx.strokeStyle = 'rgba(6,8,20,0.55)'; ctx.lineWidth = 46; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = 'rgba(4,6,16,0.6)'; ctx.lineWidth = 18; ctx.stroke(); ctx.restore();
    // what the water holds: the stall upside down, and the woman in black going by, both bent by the rings
    const C = pooled('niPud', W, H), x = C.getContext('2d'); x.drawImage(NIR2.refl, 0, 0);
    { const f0 = MK.f, pc = { x: 0, y: 150, z: 0, f: 1500, hy: 900 }, pr = camPr(pc), GW = { gait: 'walk', t0: bt(115), x0: 118, z0: -520, psi: -1.5, v: 62, L: 74, s0: 40, k: 0.93, beta: 0.64, lean: 0.40, arms: [niClasp, niClasp] };
        x.save(); x.translate(0, 1688); x.scale(1, -1); x.globalAlpha = 0.94; niWoman(x, pr, t, GW, { face: 'wife', down: 0.34, seed: 3, coat: ['#10101a', '#2a2a3c', '#05050a'], Lt: { x: -0.5, rim: '#aebcf0', rimK: 0.5, amb: '#10142a', sh: 1.5 } }); x.restore(); MK.f = f0; }
    const C2 = pooled('niPudSoft', W, H), x2 = C2.getContext('2d'); x2.filter = 'blur(1.6px)'; x2.drawImage(C, 0, 0); x2.filter = 'none';
    ctx.save(); pud(); ctx.clip(); ctx.drawImage(C2, 0, 0);
    for (let y = 340; y < 1500; y += 3) { let dx = 3.4 * Math.sin(y / 27 + t * 4.3) + 1.3 * Math.sin(y / 15 - t * 6.1); for (const d of NIR2.drops) { const q = t - d[0]; if (q <= 0 || q > 0.8) continue; const R = (14 + 260 * q) * d[3], e = (y - d[2]) / Math.max(36, R * 0.55); dx += 5 * (1 - q / 0.8) * smooth(q / 0.1) * Math.sin(e * 4.2) * Math.exp(-e * e * 1.4); } ctx.drawImage(C2, 0, y, W, 3, dx, y, W, 3.7); }
    ctx.fillStyle = 'rgba(14,20,46,0.30)'; ctx.fillRect(0, 300, W, 1250);
    // the one warm thing left: the lantern over the stall, trembling far down in the water
    { ctx.globalCompositeOperation = 'lighter'; const lx = 738, ly = 1096; for (let i = -9; i <= 9; i++) { const yy = ly + i * 9, wob = 9 * Math.sin(i * 1.3 + t * 8), wd = (34 - Math.abs(i) * 2.6) * (0.8 + 0.4 * hash(i)); ctx.fillStyle = `rgba(255,${190 - Math.abs(i) * 7},90,${0.55 - Math.abs(i) * 0.04})`; ellipse(ctx, lx + wob, yy, wd, 4.4); ctx.fill(); } glow(ctx, lx, ly, 130, '#ffa844', 0.34); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    ctx.save(); pud(); ctx.strokeStyle = 'rgba(190,206,246,0.55)'; ctx.lineWidth = 3.6; ctx.stroke(); ctx.restore();
    // the torn cone, going soft where it lies in the water
    { const sink = 6 * smooth(v); ctx.save(); ctx.translate(268, 706 + sink); ctx.rotate(-1.92); ctx.fillStyle = 'rgba(4,6,18,0.42)'; ellipse(ctx, -16, 34, 130, 215); ctx.fill(); ctx.drawImage(NIR2.cone, -320, -300); ctx.restore();
        ctx.strokeStyle = 'rgba(224,234,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(300, 800 + sink, 215, 46, -0.12, 0.25, Math.PI - 0.55); ctx.stroke(); }
    // the dye comes off one of them: a dark thread unwinding into the water
    { const g = smooth(clamp(0.15 + 0.95 * v)), base = [604, 1052], P = []; for (let i = 0; i <= 26; i++) { const q = i / 26 * g; P.push([base[0] + 270 * q + 36 * Math.sin(q * 9 + t * 1.7) * q, base[1] + 40 + 170 * q * q + 26 * Math.sin(q * 13 - t * 2.1) * q]); }
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, a] of [[30, 0.14], [15, 0.28], [6, 0.55]]) for (let i = 1; i < P.length; i++) line(ctx, [P[i - 1], P[i]], w * (1 - 0.72 * i / P.length) * (0.55 + 0.45 * g), `rgba(34,10,12,${a * (1 - 0.6 * i / P.length)})`); ctx.restore(); }
    ctx.save(); pud(); ctx.clip(); for (const d of NIR2.drops) niRing(ctx, t, d); ctx.restore();       // rings lie on the water, under whatever rests in it
    niWetSweet(ctx, t, 0); niWetSweet(ctx, t, 1); niWetSweet(ctx, t, 2);
    ctx.restore();
    // rain past the lens, and the dark edge of the kerb close to us
    rainFall(ctx, t, { n: 90, slant: 0.09, a: 0.20, c: '214,228,252' });
    { ctx.save(); ctx.filter = 'blur(9px)'; smoothPath(ctx, [[-60, -60], [1140, -60], [1140, 120], [860, 190], [590, 128], [300, 236], [-60, 330]], true, 0.3); ctx.fillStyle = '#080910'; ctx.fill(); smoothPath(ctx, [[-60, 1700], [180, 1745], [330, 1860], [360, 2000], [-60, 2000]], true, 0.3); ctx.fill(); smoothPath(ctx, [[1140, 1560], [930, 1700], [890, 2000], [1140, 2000]], true, 0.3); ctx.fill(); ctx.restore(); }
}
// ============================================================================
// R3 · bt(118)-bt(120): the hoop from the opening, left lying on a wet doorstep. Out in the fog a mother goes by with nothing in her hand
// ============================================================================
function niStepsPaint() {
    const c = mkCanvas(W, H), x = c.getContext('2d'), r = rngFrom(83);
    // fog sky, the far side of the street, one window with a candle
    x.fillStyle = lg(x, 0, 0, 0, 1000, [[0, '#2c3450'], [0.5, '#6c7894'], [1, '#8b96ae']]); x.fillRect(0, 0, W, H);
    { const C = mkCanvas(W, 1100), k = C.getContext('2d'); let px = -40; while (px < W) { const w = 170 + 150 * r(), top = 150 + 220 * r(); k.fillStyle = `rgb(${Math.round(62 + 14 * r())},${Math.round(70 + 14 * r())},${Math.round(96 + 16 * r())})`; k.fillRect(px, top, w, 760 - top); if (r() < 0.6) { poly(k, [[px, top], [px + w / 2, top - 74], [px + w, top]]); k.fill(); } for (let i = 0; i < 2; i++) { const cx = px + 24 + r() * (w - 60); k.fillRect(cx, top - 90, 26, 96); } for (let wy = top + 34; wy < 690; wy += 108) for (let wx = px + 22; wx < px + w - 50; wx += 68) { k.fillStyle = 'rgba(20,24,46,0.55)'; k.fillRect(wx, wy, 36, 62); k.fillStyle = 'rgba(190,200,226,0.25)'; k.fillRect(wx - 3, wy + 62, 42, 7); } k.fillStyle = 'rgba(10,12,28,0.6)'; k.fillRect(px + w - 6, top, 6, 760 - top); px += w; }
      x.filter = 'blur(5px)'; x.drawImage(C, 0, 0); x.filter = 'none'; }
    glow(x, 842, 512, 90, '#ffb256', 0.75); x.fillStyle = '#ffd48a'; x.fillRect(826, 486, 32, 52); x.fillStyle = '#5a3a2a'; x.fillRect(840, 486, 4, 52); x.fillRect(826, 510, 32, 4);
    x.fillStyle = lg(x, 0, 260, 0, 800, [[0, 'rgba(140,150,174,0)'], [0.30, 'rgba(142,152,176,0.10)'], [1, 'rgba(150,160,182,0.66)']]); x.fillRect(0, 260, W, 550);
    // the street: setts going away, shining
    { const T = mtSetts(2000, 900, 3.4, 29); let ty = 0; for (let y = 770; y < 1090; y += 3) { const s = lerp(0.34, 0.9, (y - 770) / 320), h = 3 / s / 0.7; x.drawImage(T.c, 0, ty, 2000, Math.max(1, h), 540 - 1600 * s, y, 3200 * s, 4); ty += h; } }
    x.fillStyle = lg(x, 0, 762, 0, 1090, [[0, 'rgba(150,160,184,0.97)'], [0.35, 'rgba(96,108,140,0.55)'], [1, 'rgba(40,48,78,0.30)']]); x.fillRect(0, 762, W, 330);
    for (let i = 0; i < 16; i++) { const y = 880 + r() * 200, w = 30 + 120 * r(); x.fillStyle = `rgba(176,188,214,${0.16 + 0.22 * r()})`; ellipse(x, r() * W, y, w, w * 0.07); x.fill(); }
    // three stone steps down from the door we stand in: far tread first
    const step = (y0, y1, y2, w0, w1, seed) => { const q = rngFrom(seed), top = () => poly(x, [[540 - w0, y0], [540 + w0, y0], [540 + w1, y1], [540 - w1, y1]]);
        top(); x.fillStyle = lg(x, 0, y0, 0, y1, [[0, '#7c84a0'], [0.3, '#59607c'], [1, '#474d68']]); x.fill(); x.save(); top(); x.clip(); for (let i = 0; i < 900; i++) { x.fillStyle = q() < 0.55 ? `rgba(16,18,32,${0.1 + 0.3 * q()})` : `rgba(190,200,226,${0.06 + 0.18 * q()})`; const a = 540 + (q() - 0.5) * 2 * w1, b = y0 + q() * (y1 - y0); ellipse(x, a, b, 1 + 5 * q(), 0.6 + 2 * q()); x.fill(); }
          for (let i = 0; i < 6; i++) { const a = 540 + (q() - 0.5) * 2 * w0, b = lerp(y0, y1, q()), w = 60 + 170 * q(); x.fillStyle = 'rgba(160,176,210,0.34)'; ellipse(x, a, b, w, w * 0.09); x.fill(); }
          for (let i = 0; i < 3; i++) { const a = 540 + (q() - 0.5) * 1.8 * w0; line(x, [[a, y0], [a + 14 * (q() - 0.5), lerp(y0, y1, 0.4)], [a + 40 * (q() - 0.5), y1]], 2.4, 'rgba(10,12,24,0.7)'); }
          x.restore(); top(); ink(x, 4);
        line(x, [[540 - w1 + 8, y1 - 3], [540 + w1 - 8, y1 - 3]], 6, 'rgba(208,218,244,0.6)');
        poly(x, [[540 - w1, y1], [540 + w1, y1], [540 + w1, y2], [540 - w1, y2]]); x.fillStyle = lg(x, 0, y1, 0, y2, [[0, '#343a54'], [1, '#151829']]); x.fill(); ink(x, 4); for (let i = 0; i < 26; i++) { const a = 540 + (q() - 0.5) * 2 * w1; line(x, [[a, y1 + 4], [a + 5 * (q() - 0.5), y1 + 12 + q() * (y2 - y1 - 20)]], 2 + 4 * q(), 'rgba(170,186,224,0.16)'); }
        for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(58,82,58,${0.2 + 0.45 * q()})`; ellipse(x, 540 + (q() < 0.5 ? -1 : 1) * w1 * (0.55 + 0.45 * q()), y2 - 4 - q() * 14, 6 + 24 * q(), 3 + 7 * q()); x.fill(); } };
    step(1050, 1092, 1140, 500, 530, 1); step(1140, 1372, 1446, 590, 640, 2); step(1446, 1720, 1810, 700, 760, 3);
    x.fillStyle = '#10121f'; x.fillRect(0, 1810, W, 110);
    return c;
}
// the hoop: an iron-bound wooden ring lying tilted on the step, and its stick
function niHoop(ctx, t, cx, cy, rx, ry, rot) {
    const at = a => [cx + Math.cos(a) * rx * Math.cos(rot) - Math.sin(a) * ry * Math.sin(rot), cy + Math.cos(a) * rx * Math.sin(rot) + Math.sin(a) * ry * Math.cos(rot)], ring = (dy, a0 = 0, a1 = TAU) => { const P = []; for (let i = 0; i <= 60; i++) { const p = at(lerp(a0, a1, i / 60)); P.push([p[0], p[1] + dy]); } return P; };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.filter = 'blur(6px)'; line(ctx, ring(30), 30, 'rgba(6,8,20,0.55)'); ctx.filter = 'none';
    line(ctx, ring(0), 38, INK); line(ctx, ring(0), 30, '#6e4a26'); line(ctx, ring(-6), 16, '#b8823c'); line(ctx, ring(-10, Math.PI * 1.02, Math.PI * 1.98), 5, 'rgba(255,220,150,0.9)'); line(ctx, ring(10), 5, '#1a0c06');
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, p = at(a); ellipse(ctx, p[0], p[1] - 3, 4.6, 4.6); ctx.fillStyle = '#1a1210'; ctx.fill(); ellipse(ctx, p[0] - 1.4, p[1] - 4.6, 1.6, 1.6); ctx.fillStyle = 'rgba(240,232,210,0.8)'; ctx.fill(); }
    // the nailed join and a ribbon a child once tied there
    { const p = at(-0.55); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(0.5 + rot); ctx.fillStyle = '#3a3440'; ctx.fillRect(-26, -18, 52, 36); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-26, -18, 52, 36); ctx.restore();
      const sw = 5 * Math.sin(t * 2.2); for (const [dx, dy, w] of [[58, 66, 14], [18, 92, 12]]) { smoothPath(ctx, [[p[0] - 6, p[1] + 6], [p[0] + dx * 0.5 + sw, p[1] + dy * 0.45], [p[0] + dx + sw, p[1] + dy], [p[0] + dx - w + sw * 1.2, p[1] + dy - 4], [p[0] + dx * 0.4 - w, p[1] + dy * 0.45], [p[0] - 18, p[1] + 10]], true, 0.4); ctx.fillStyle = '#7a3a40'; ctx.fill(); ink(ctx, 2.6); } }
    // rain running round the iron to its lowest point, and dropping from it
    for (let i = 0; i < 9; i++) { const q = (t * (0.55 + 0.25 * hash(i)) + hash(i * 7)) % 1, side = i % 2 ? 1 : -1, a = Math.PI / 2 + side * Math.PI * (1 - q * q), p = at(a), p2 = at(a + side * 0.09); line(ctx, [[p2[0], p2[1] - 7], [p[0], p[1] - 7]], 5, `rgba(226,238,255,${0.35 + 0.6 * q})`); ellipse(ctx, p[0], p[1] - 7, 4 + 2 * q, 4 + 2 * q); ctx.fillStyle = 'rgba(236,244,255,0.9)'; ctx.fill(); }
    { const b = at(Math.PI / 2), q = (t * 2.3) % 1; if (q < 0.55) { ellipse(ctx, b[0], b[1] + 18 + 8 * q, 4 + 5 * q, 6 + 9 * q); ctx.fillStyle = 'rgba(226,238,255,0.9)'; ctx.fill(); } else { const f = (q - 0.55) / 0.45, y = b[1] + 24 + 70 * f * f; line(ctx, [[b[0], y - 20 * f - 6], [b[0], y]], 6, 'rgba(226,238,255,0.8)'); if (f > 0.8) { ctx.strokeStyle = 'rgba(226,238,255,0.7)'; ctx.lineWidth = 3; ellipse(ctx, b[0], b[1] + 96, 10 + 110 * (f - 0.8), 4 + 30 * (f - 0.8)); ctx.stroke(); } } }
    ctx.restore();
}
function niStick(ctx, x0, y0, x1, y1) { ctx.save(); ctx.lineCap = 'round'; ctx.filter = 'blur(5px)'; line(ctx, [[x0, y0 + 22], [x1, y1 + 22]], 24, 'rgba(6,8,20,0.55)'); ctx.filter = 'none'; line(ctx, [[x0, y0], [x1, y1]], 30, INK); line(ctx, [[x0, y0], [x1, y1]], 22, '#7c5230'); line(ctx, [[x0, y0 - 6], [x1, y1 - 6]], 6, '#c89458'); for (const q of [0.06, 0.11, 0.16]) { const px = lerp(x0, x1, q), py = lerp(y0, y1, q); line(ctx, [[px - 4, py - 13], [px + 4, py + 13]], 6, '#2a160a'); } line(ctx, [[lerp(x0, x1, 0.3), lerp(y0, y1, 0.3) - 7], [lerp(x0, x1, 0.85), lerp(y0, y1, 0.85) - 7]], 2.4, 'rgba(236,244,255,0.8)'); ctx.restore(); }
let NIR3 = null;
function niShotR3(ctx, t, u) {
    NIR3 = NIR3 || niStepsPaint(); const v = clamp(u / (2 * JB)), z = 1.0 + 0.05 * smooth(v);
    ctx.save(); ctx.translate(520, 1180); ctx.scale(z, z); ctx.translate(-520, -1180);
    ctx.drawImage(NIR3, 0, 0);
    // out in the street: the mother, slowly, one hand still shaped to hold a smaller one
    { const pc = { x: 0, y: 150, z: 0, f: 1500, hy: 735 }, pr = camPr(pc), GW = { gait: 'walk', t0: bt(118), x0: -112, z0: -640, psi: 1.42, v: 46, L: 66, s0: 22, k: 0.97, beta: 0.66, lean: 0.20, arms: [() => ({ a1: -0.22, a2: 2.50, ab: 0.06, cr: 1.35 }), () => ({ a1: -0.14, a2: 0.12, ab: 0.34, cr: 0 })] };
        rainFall(ctx, t * 0.7, { n: 140, slant: 0.08, a: 0.09, c: '220,230,248' });
        { const p = pr(GW.x0 + 46 * v * 0.88, 0, GW.z0); ctx.save(); ctx.translate(p[0], p[1] + 4); ctx.scale(1, 0.12); ctx.fillStyle = rg(ctx, 0, 0, 6, 120, [[0, 'rgba(12,16,34,0.6)'], [1, 'rgba(12,16,34,0)']]); ellipse(ctx, 0, 0, 120, 120); ctx.fill(); ctx.restore(); }
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1052); ctx.clip(); ctx.filter = 'blur(1.6px)'; litLayer(ctx, c => niWoman(c, pr, t, GW, { face: 'mtcust', down: 0.30, seed: 9, pose: KH.mix(KH.P.relax, KH.P.cup, 0.35), Lt: { x: -0.4, rim: '#cfdcff', rimK: 0.8, amb: '#222c46', sh: 1.3 }, expr: Object.assign({}, PF.neutral, { pitch: 0.26, lidU: 0.6, browIn: 0.8, sad: 0.7, press: 0.3 }) }), { mul: '#a6b0c6', rims: [[4, 4, '#e2ecff', 0.55, 1.4]] }); ctx.restore(); }
    fogBank(ctx, t, 930, 0.34, { c: '#a8b2cc', n: 7, h: 300, speed: 26, seed: 81 }); fogBank(ctx, t, 640, 0.22, { c: '#98a4c0', n: 6, h: 260, speed: 18, seed: 87 });
    // what is left on the step
    niStick(ctx, 196, 1346, 884, 1178);
    niHoop(ctx, t, 510, 1212, 318, 128, -0.07);
    { ctx.save(); ctx.fillStyle = 'rgba(6,8,20,0.5)'; ellipse(ctx, 838, 1318, 44, 16); ctx.fill(); ctx.restore(); pcCandy(ctx, 830, 1292, 40, { rot: 1.4, ty: 0.55, tx: -0.2, lit: -0.6, cold: 0.6 }); }
    // drops breaking on the treads
    { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const T = 0.36 + 0.22 * hash(i), k = Math.floor(t / T + hash(i * 7)), q = (t / T + hash(i * 7)) % 1, far = hash(k * 5.1 + i) < 0.3, x = hash(k * 3.3 + i) * W, y = far ? 1052 + 36 * hash(k + i * 2) : 1150 + 560 * hash(k * 9.1 + i), R = (5 + 30 * q) * (far ? 0.6 : 1); ctx.strokeStyle = `rgba(214,228,255,${0.55 * (1 - q) ** 1.5})`; ctx.lineWidth = 2.4; ellipse(ctx, x, y, R, R * 0.28); ctx.stroke(); if (q < 0.35) { const h = 22 * Math.sin(q / 0.35 * Math.PI); line(ctx, [[x, y], [x, y - h]], 2.6, 'rgba(232,240,255,0.75)'); for (const d of [-1, 1]) { ellipse(ctx, x + d * (6 + 30 * q), y - h * 0.6, 2.2, 2.6); ctx.fillStyle = 'rgba(232,240,255,0.7)'; ctx.fill(); } } } ctx.restore(); }
    ctx.restore();
    rainFall(ctx, t, { n: 130, slant: 0.09, a: 0.22, c: '222,234,252' });
    // the door frame beside us, with its bow of black crepe
    { ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = lg(ctx, 0, 0, 150, 0, [[0, '#07070d'], [1, '#1a1622']]); ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(150, -40); ctx.lineTo(118, 1960); ctx.lineTo(-40, 1960); ctx.closePath(); ctx.fill(); line(ctx, [[146, -40], [115, 1960]], 7, 'rgba(150,166,212,0.55)'); ctx.restore();
      const sw = 7 * Math.sin(t * 1.9); ctx.save(); ctx.filter = 'blur(2.5px)'; for (const [dx, len, w] of [[-22, 300, 46], [30, 370, 40]]) { smoothPath(ctx, [[104, 640], [104 + dx + sw * 0.4, 640 + len * 0.45], [104 + dx * 1.6 + sw, 640 + len], [104 + dx * 1.6 + w * 0.5 + sw, 640 + len - 34], [104 + dx * 1.6 + w + sw, 640 + len - 4], [104 + dx + w * 0.8, 640 + len * 0.42], [132, 636]], true, 0.3); ctx.fillStyle = '#0b0a10'; ctx.fill(); ink(ctx, 3, '#3a3a50'); } for (const d of [-1, 1]) { smoothPath(ctx, [[116, 628], [116 + d * 76, 576], [116 + d * 92, 646], [116 + d * 40, 668]], true, 0.6); ctx.fillStyle = '#101018'; ctx.fill(); ink(ctx, 3, '#4a4a66'); } ellipse(ctx, 118, 636, 20, 24); ctx.fillStyle = '#16141e'; ctx.fill(); ink(ctx, 3, '#4a4a66'); ctx.restore(); }
}
const NIGRADE = ['rgba(80,120,215,0.24)', 'rgba(60,60,130,0.10)', 'rgba(6,8,36,0.36)'];
function nightInit() {
    niBuild();
    sh(bt(96), bt(100), niShotN1, { grade: NIGRADE, vig: 0.6 });
    sh(bt(100), bt(102), niShotN2, { grade: NIGRADE, vig: 0.62 });
    sh(bt(102), bt(104), niShotN3, { grade: ['rgba(120,140,215,0.18)', 'rgba(80,60,110,0.08)', 'rgba(6,8,34,0.30)'], vig: 0.62 });
    sh(bt(104), bt(106), niShotN4, { grade: ['rgba(100,120,215,0.14)', 'rgba(90,60,110,0.06)', 'rgba(6,8,34,0.30)'], vig: 0.6 });
    sh(bt(112), bt(115), niShotR1, { grade: ['rgba(150,166,190,0.14)', 'rgba(90,100,130,0.08)', 'rgba(10,14,30,0.30)'], vig: 0.55 });
    sh(bt(115), bt(118), niShotR2, { grade: ['rgba(150,166,190,0.12)', 'rgba(90,100,130,0.06)', 'rgba(10,14,30,0.30)'], vig: 0.6 });
    sh(bt(118), bt(120), niShotR3, { grade: ['rgba(150,166,190,0.14)', 'rgba(90,100,130,0.06)', 'rgba(10,14,30,0.30)'], vig: 0.62 });
}
