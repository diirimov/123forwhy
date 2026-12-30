// ============================================================================
// THE POISONED CANDY · painter A · the Bradford market (shot M1) and the shared market plate.
//   pcMarketPlate()             cached 1080x1920 canvas: the market street behind (horizon y 900, no near figures)
//   pcMarketFolk(ctx, t, o)     small background walkers. o: { y ground line, scale (1 = adult 260 px), a alpha, n count,
//                               x0, x1 range, seed, speed }
// World: cm. X right, Y up (ground 0), Z away from the first camera. mkPr(cam, X, Y, Z) -> [sx, sy, pxPerCm, dist].
// Every global here starts with mk / MK (plus the two pc* names of the interface).
// ============================================================================
'use strict';
const MK = { pots: [], f: 1540, wl: -430, wr: 440, z0: 850, z1: 2650, ts: 1.25, built: false, plate: null };
const mkPr = (cam, X, Y, Z) => { const d = Math.max(20, Z - cam.z), s = MK.f / d; return [540 + (X - cam.x) * s, cam.hy + (cam.y - Y) * s, s, d]; };

// ---------------------------------------------------------------- a tapered limb / cloth tube through points with widths, round ends
function mkTubePath(ctx, P, Wd) {
    const n = P.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = Wd[i] / 2; L.push([P[i][0] - dy * w, P[i][1] + dx * w]); R.push([P[i][0] + dy * w, P[i][1] - dx * w]); }
    const e = P[n - 1], q = P[n - 2], a1 = Math.atan2(e[1] - q[1], e[0] - q[0]), s = P[0], s1 = P[1], a0 = Math.atan2(s[1] - s1[1], s[0] - s1[0]);
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    ctx.arc(e[0], e[1], Wd[n - 1] / 2, a1 + Math.PI / 2, a1 - Math.PI / 2, true);
    for (let i = n - 2; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.arc(s[0], s[1], Wd[0] / 2, a0 + Math.PI / 2, a0 - Math.PI / 2, true);
    ctx.closePath();
}
function mkTube(ctx, P, Wd, fill, lw = 2, c = INK) { mkTubePath(ctx, P, Wd); ctx.fillStyle = fill; ctx.fill(); if (lw > 0) ink(ctx, lw, c, 0.85); }
// an arm: it grows out of its shoulder, so no ink closes it there; the sides fade in from the first joint
function mkArm(ctx, P, Wd, fill, lw = 2, fade = 0.55) {
    mkTubePath(ctx, P, Wd); ctx.fillStyle = fill; ctx.fill(); if (lw <= 0) return;
    const n = P.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = Wd[i] / 2; L.push([P[i][0] - dy * w, P[i][1] + dx * w]); R.push([P[i][0] + dy * w, P[i][1] - dx * w]); }
    const s0 = v2(L[0], L[1], fade), s1 = v2(R[0], R[1], fade), e = P[n - 1], q = P[n - 2], a1 = Math.atan2(e[1] - q[1], e[0] - q[0]);
    ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]); ctx.arc(e[0], e[1], Wd[n - 1] / 2, a1 + Math.PI / 2, a1 - Math.PI / 2, true); for (let i = n - 2; i >= 1; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.lineTo(s1[0], s1[1]); ink(ctx, lw, INK, 0.85);
}
// 2-link IK in the picture: from a to b with lengths l1 l2; bend = +1 / -1 picks the side of the joint
function mkIK(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1]; let d = Math.hypot(dx, dy) || 1e-3; const m = (l1 + l2) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = dx / d, uy = dy / d; return [[a[0] + ux * k - uy * h * bend, a[1] + uy * k + ux * h * bend], [a[0] + dx, a[1] + dy]]; }

// ---------------------------------------------------------------- contact-based walk: distance travelled D -> the two feet
// returns [{x (distance coordinate of the ankle), lift (0..1), toe}] and the hip height factor; a planted foot never moves
function mkFeet(D, L, beta = 0.6) {
    const F = [];
    for (let k = 0; k < 2; k++) { const c = D / L + k * 0.5, i = Math.floor(c), u = c - i, P = (i - k * 0.5) * L + beta * L / 2;
        if (u < beta) F.push({ x: P, lift: 0, st: u / beta });
        else { const v = (u - beta) / (1 - beta), e = v * v * (3 - 2 * v); F.push({ x: P + L * e, lift: Math.sin(Math.PI * v) ** 0.9, sw: v }); } }
    return F;
}

// ---------------------------------------------------------------- the runner: planted while in stance; after push-off the heel kicks up behind, then reaches forward
function mkRunFeet(D, L, H, beta) {
    return [0, 1].map(k => { const c = D / L + k * 0.5, i = Math.floor(c), u = c - i, P = (i - k * 0.5) * L + beta * L / 2; if (u < beta) return { x: P, lift: 0, st: u / beta };
        const v = (u - beta) / (1 - beta); return { x: P + L * smoother(clamp((v - 0.06) / 0.92)), lift: H * 0.20 * Math.sin(Math.PI * Math.pow(v, 0.72)), sw: v }; });
}
// the body's weight: it sinks on landing and rises through the short flight (p: 0..1 of one step)
const mkRunDip = (p, H) => { p = ((p % 1) + 1) % 1; return p < 0.8 ? H * 0.052 * Math.sin(Math.PI * p / 0.8) : -H * 0.030 * Math.sin(Math.PI * (p - 0.8) / 0.2); };
// one whole leg from hip to sole: thigh, knee, calf, ankle boot. The ink goes down first and the cloth over it, so there is no seam at any joint
function mkRunLeg(ctx, hip, K, A, o) {
    const { H, dir, girl, far, f, ground, lw } = o, mid = v2(hip, K, 0.5), sd = [A[0] - K[0], A[1] - K[1]], sl = Math.hypot(sd[0], sd[1]) || 1;
    let n = [-sd[1] / sl, sd[0] / sl]; if (n[0] * dir > 0) n = [-n[0], -n[1]];                                  // the calf swells to the back
    const at = (q, b = 0) => [K[0] + sd[0] * q + n[0] * b * H, K[1] + sd[1] * q + n[1] * b * H], calf = at(0.30, 0.010);
    const col_ = girl ? (far ? ['#a89a86', '#b9ab96'] : ['#d6c8ae', '#efe6d2']) : (far ? ['#5e503e', '#4e4234'] : ['#8c7a60', '#77664f']);      // [stocking or lower cloth, upper cloth]
    const boot = far ? '#46260f' : '#7a4320';
    const thigh = () => mkTubePath(ctx, [hip, mid, K], [H * 0.118, H * 0.102, H * 0.078]), shin = () => mkTubePath(ctx, [K, calf, at(0.62, 0.003), A], [H * 0.076, H * 0.078, H * 0.052, H * 0.042]);
    if (!f.lift) { ctx.fillStyle = 'rgba(8,4,18,0.55)'; ellipse(ctx, A[0] + dir * H * 0.024, ground, H * 0.070, H * 0.013); ctx.fill(); }
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = lw * 2.4; thigh(); ctx.stroke(); shin(); ctx.stroke();
    ctx.fillStyle = col_[0]; shin(); ctx.fill(); ctx.fillStyle = col_[1]; thigh(); ctx.fill();
    ctx.beginPath(); ctx.arc(K[0], K[1], H * 0.036, 0, TAU); ctx.fillStyle = col_[1]; ctx.fill();
    if (girl) { // white pantalettes to below the knee, ending in a frill; the stocking goes on beneath
        mkTubePath(ctx, [mid, K, at(0.30, 0.008)], [H * 0.104, H * 0.084, H * 0.082]); ctx.fill(); const e = at(0.34, 0.008), u = [sd[0] / sl, sd[1] / sl];
        const q_ = (k, d) => [e[0] + n[0] * k * H + u[0] * d * H, e[1] + n[1] * k * H + u[1] * d * H];
        ctx.beginPath(); ctx.moveTo(...q_(-0.044, -0.020)); ctx.lineTo(...q_(-0.050, 0.006)); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(...q_(-0.050 + (i + 0.5) / 6 * 0.100, 0.022), ...q_(-0.050 + (i + 1) / 6 * 0.100, 0.006)); ctx.lineTo(...q_(0.044, -0.020)); ctx.closePath(); ctx.fillStyle = col_[1]; ctx.fill(); ink(ctx, lw * 0.8, '#6a5a50', 0.85);
        line(ctx, [[e[0] - n[0] * H * 0.044 - u[0] * H * 0.016, e[1] - n[1] * H * 0.044 - u[1] * H * 0.016], [e[0] + n[0] * H * 0.044 - u[0] * H * 0.016, e[1] + n[1] * H * 0.044 - u[1] * H * 0.016]], lw * 1.2, '#8a7a6a'); }
    // the light of the lamps down the front of the leg, and the knee
    line(ctx, [[hip[0] + dir * H * 0.040, hip[1]], [K[0] - n[0] * H * 0.030, K[1] - n[1] * H * 0.030], [at(0.55, -0.022)[0], at(0.55, -0.022)[1]]], lw * 1.3, far ? 'rgba(255,200,140,0.18)' : girl ? 'rgba(255,214,160,0.55)' : 'rgba(255,200,140,0.28)');
    line(ctx, [[K[0] + n[0] * H * 0.022 - dir * H * 0.004, K[1] + n[1] * H * 0.022], [K[0] + n[0] * H * 0.004, K[1] + n[1] * H * 0.004 + H * 0.006]], lw, col(INK, 0.55));
    // the boot: flat while it bears her, heel first, then up on the toe; in the air it follows the shin
    const shA = Math.atan2(sd[1], sd[0] * dir), sw = f.sw, ang = sw === undefined ? clamp((f.st - 0.68) / 0.32) * 0.55 - 0.22 * clamp(1 - f.st / 0.16) : lerp(lerp(0.55, (shA - Math.PI / 2) * 0.85, smooth(sw / 0.3)), -0.22, smooth((sw - 0.72) / 0.28));
    mkTube(ctx, [at(0.70, 0.002), A], [H * 0.060, H * 0.052], boot, lw);
    ctx.save(); ctx.translate(A[0], A[1]); ctx.scale(dir, 1); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-H * 0.028, -H * 0.014); ctx.lineTo(H * 0.022, -H * 0.018); ctx.quadraticCurveTo(H * 0.040, H * 0.006, H * 0.064, H * 0.010); ctx.quadraticCurveTo(H * 0.086, H * 0.016, H * 0.080, H * 0.036); ctx.lineTo(-H * 0.012, H * 0.036); ctx.lineTo(-H * 0.014, H * 0.028); ctx.lineTo(-H * 0.032, H * 0.036); ctx.quadraticCurveTo(-H * 0.038, H * 0.008, -H * 0.028, -H * 0.014); ctx.closePath(); ctx.fillStyle = boot; ctx.fill(); ink(ctx, lw * 1.1);
    line(ctx, [[-H * 0.030, H * 0.036], [H * 0.080, H * 0.036]], lw * 1.6, '#160a06'); line(ctx, [[H * 0.030, H * 0.004], [H * 0.062, H * 0.016]], lw * 1.2, 'rgba(255,214,160,0.65)'); for (const k of [0, 1]) line(ctx, [[H * (0.004 + k * 0.012), -H * 0.008 + k * H * 0.006], [H * (0.018 + k * 0.012), -H * 0.012 + k * H * 0.007]], lw * 0.7, '#e8d0a0');
    ctx.restore();
}

// ---------------------------------------------------------------- the background walker (side view). (x, y) = ground under the hip
const MKCOAT = [['#4a2a2c', '#7a4a48', '#1e0e12'], ['#3c2a1c', '#6a4c34', '#180e08'], ['#2e3c32', '#566a56', '#101812'], ['#2a3048', '#4c587c', '#0e1020'], ['#5a452a', '#8c7048', '#241a0e'], ['#38343a', '#605a66', '#141218'], ['#6a2630', '#9c4a50', '#2a0c12'], ['#4e4438', '#7e705c', '#201a14']];
const MKSKIN = [['#e8b896', '#8a4e3a'], ['#d9a482', '#743c2c'], ['#f0c8a8', '#9a5a46'], ['#c8906c', '#62301e']];
const MKHAIR = ['#2a140a', '#5a3218', '#8a6438', '#181012', '#6e6258', '#a04a20'];
function mkPerson(seed, kind) {
    const r = rngFrom(seed * 977 + 31); r(); r();
    const k = kind || (r() < 0.46 ? 'm' : r() < 0.78 ? 'w' : 'm'), child = k === 'c' || k === 'g';
    return { k, seed, child, coat: MKCOAT[Math.floor(r() * MKCOAT.length)], under: MKCOAT[Math.floor(r() * MKCOAT.length)], legs: MKCOAT[[1, 3, 5, 7][Math.floor(r() * 4)]], skin: MKSKIN[Math.floor(r() * MKSKIN.length)], hair: MKHAIR[Math.floor(r() * MKHAIR.length)],
        hat: k === 'w' ? (r() < 0.6 ? 'bonnet' : 'shawl') : k === 'g' ? 'ribbon' : k === 'c' ? 'cap' : ['top', 'cap', 'cap', 'bowler', 'top'][Math.floor(r() * 5)],
        nose: 0.6 + r() * 0.8, chin: r(), beard: k === 'm' && r() < 0.45, bulk: 0.9 + r() * 0.25, hm: child ? 1 : 0.94 + r() * 0.12, basket: k === 'w' && r() < 0.5, stoop: r() * 0.05, gait: r() };
}
// o: { dir: +1 right / -1 left, D: distance travelled px (drives the legs), H: height px, t, run, noArms, key: warm side +1/-1 }
const mkBrowK = P => (P.k === 'm' ? 1 : 0);
function mkWalker(ctx, x, y, P, o) {
    const H = o.H, dir = o.dir || 1, run = o.run || 0, child = P.child, hs = child ? 1.32 : 1;
    const L = H * (child ? 0.66 : P.k === 'w' ? 0.52 : 0.68) * (1 + 0.55 * run) * (0.92 + 0.16 * P.gait);
    const beta = lerp(0.6, 0.40, run), D0 = o.stand ? 0 : (o.D || 0) + P.seed * 0.37 * L, F = o.stand ? [{ x: -H * 0.05, lift: 0 }, { x: H * 0.075, lift: 0 }] : mkFeet(D0, L, beta), l1 = H * 0.245, l2 = H * 0.245, ank = H * 0.035;
    // hip: low enough that each planted foot can be reached; runners fly between steps
    let hh = l1 + l2 - H * 0.004;
    for (const f of F) if (!f.lift) { const off = Math.abs(f.x - D0); hh = Math.min(hh, Math.sqrt(Math.max(0.04 * H * H, ((l1 + l2) * 0.997) ** 2 - off * off))); }
    if (run) { const c = ((D0 / L) * 2) % 1; hh += run * H * 0.035 * Math.sin(Math.PI * clamp((c - 0.55) / 0.45)) - run * H * 0.02; }
    let RF = null, pS = 0;
    if (o.solid) { RF = mkRunFeet(D0, L, H, beta); pS = ((D0 / L) * 2) % 1; hh = H * 0.452 - mkRunDip(pS, H); for (const f of RF) if (!f.lift) hh = Math.min(hh, Math.sqrt(Math.max(0.09 * H * H, ((l1 + l2) * 0.997) ** 2 - (f.x - D0) ** 2))); }
    const hipY = y - ank - hh, hipX = x + (o.sway || 0) * H, lean = (0.05 + P.stoop + 0.26 * run + (o.lean || 0) + (o.solid ? 0.035 * Math.sin(Math.PI * 2 * pS) : 0)) * dir;
    const chest = [hipX + Math.sin(lean) * H * 0.30, hipY - Math.cos(lean) * H * 0.30];
    const neck = [chest[0] + Math.sin(lean) * H * 0.035, chest[1] - H * 0.035];
    const head = [neck[0] + dir * H * 0.012 * hs, neck[1] - H * 0.066 * hs + (o.solid ? (mkRunDip(pS - 0.14, H) - mkRunDip(pS, H)) * 0.6 : 0)];
    const lw = Math.max(1, H * 0.0075), C = P.coat, kx = o.key ?? 1;
    const shade = (c, x0, x1) => lg(ctx, x0, 0, x1, 0, kx > 0 ? [[0, c[2]], [0.45, c[0]], [1, c[1]]] : [[0, c[1]], [0.55, c[0]], [1, c[2]]]);
    const phase = D0 / L * TAU;
    const foot = f => [x + dir * (f.x - D0), y - ank - f.lift * H * (0.055 + 0.13 * run)];
    const leg = (i, far) => { const f = F[i], a = foot(f), hip = [hipX - dir * H * 0.004, hipY], J = mkIK(hip, a, l1, l2, -dir); const c = P.k === 'w' || P.k === 'g' ? ['#2c1c14', '#4a3222', '#120a08'] : P.legs;
        mkTube(ctx, [hip, J[0], J[1]], [H * 0.088 * P.bulk, H * 0.062, H * 0.044], far ? c[2] : c[0], lw);
        // boot: sole flat when planted, toe drops in the swing
        const tilt = f.lift ? (f.sw < 0.5 ? 0.55 : -0.25) * f.lift : 0; ctx.save(); ctx.translate(J[1][0], J[1][1]); ctx.scale(dir, 1); ctx.rotate(tilt);
        ctx.beginPath(); ctx.moveTo(-H * 0.026, -H * 0.022); ctx.lineTo(H * 0.02, -H * 0.022); ctx.quadraticCurveTo(H * 0.072, H * 0.004, H * 0.068, ank); ctx.lineTo(-H * 0.028, ank); ctx.closePath(); ctx.fillStyle = far ? '#0e0806' : '#22140e'; ctx.fill(); ink(ctx, lw); ctx.restore(); };
    const arm = (i, far) => { const s = i ? -1 : 1, sw = Math.sin(phase + (i ? Math.PI : 0)) * (0.36 + 0.55 * run), sh = [chest[0] + dir * s * H * 0.01, chest[1] + H * 0.012];
        let a1 = sw * 0.8 + 0.04, a2 = a1 + 0.22 + 0.3 * Math.max(0, sw) + 1.2 * run;
        if (P.basket && !far) { a1 = 0.10 + sw * 0.12; a2 = 1.25 + sw * 0.1; }
        if (o.solid) { a1 = sw * 0.85 - 0.12; a2 = a1 + 1.45 + 0.25 * sw; }
        const ov = i ? o.arm1 : o.arm0; if (ov) { a1 = ov[0]; a2 = ov[1]; }
        const el = [sh[0] + dir * Math.sin(a1) * H * 0.165, sh[1] + Math.cos(a1) * H * 0.165], wr = [el[0] + dir * Math.sin(a2) * H * 0.15, el[1] + Math.cos(a2) * H * 0.15];
        mkArm(ctx, [sh, el, wr], [H * 0.068 * P.bulk, H * 0.050, H * 0.034], far ? C[2] : shade(C, hipX - H * 0.085 * P.bulk, hipX + H * 0.085 * P.bulk), lw, far ? 0.2 : 0.75);
        // the hand: palm and thumb
        if (!far && o.noHand) return;
        const hd = [wr[0] + dir * Math.sin(a2) * H * 0.026, wr[1] + Math.cos(a2) * H * 0.026], ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        if (H < 260) { ctx.fillStyle = far ? P.skin[1] : P.skin[0]; ellipse(ctx, hd[0], hd[1], H * 0.027, H * 0.017, ang); ctx.fill(); ink(ctx, lw * 0.8); mkTube(ctx, [[wr[0] + dir * H * 0.004, wr[1] + H * 0.004], [hd[0] + dir * H * 0.014, hd[1] - H * 0.002]], [H * 0.012, H * 0.009], far ? P.skin[1] : P.skin[0], lw * 0.6); }
        else { const c = far ? P.skin[1] : P.skin[0], u = [Math.cos(ang), Math.sin(ang)], m = [-u[1], u[0]], q = (a, b) => [wr[0] + u[0] * a * H + m[0] * b * H, wr[1] + u[1] * a * H + m[1] * b * H], th = -dir;
            mkTube(ctx, [q(0.008, th * 0.010), q(0.021, th * 0.024), q(0.034, th * 0.025)], [H * 0.014, H * 0.011, H * 0.008], c, lw * 0.6);
            for (let k = 0; k < 4; k++) { const o_ = (k - 1.5) * 0.0088, ln = 0.056 - Math.abs(k - 1.3) * 0.0045; mkTube(ctx, [q(0.022, o_), q(0.040, o_ * 1.12), q(ln, o_ * 1.2 + 0.002)], [H * 0.0098, H * 0.0088, H * 0.0072], c, lw * 0.55); }
            mkTube(ctx, [q(0.0, 0), q(0.028, 0)], [H * 0.028, H * 0.036], c, 0); line(ctx, [q(0.002, th * 0.015), q(0.012, th * 0.016)], lw * 0.6, col(INK, 0.6)); line(ctx, [q(0.002, -th * 0.015), q(0.026, -th * 0.018)], lw * 0.6, col(INK, 0.6)); }
        if (P.basket && !far) { const bx = wr[0] + dir * H * 0.01, by = wr[1] + H * 0.02, bw = H * 0.11; ctx.strokeStyle = '#2a170a'; ctx.lineWidth = lw * 2.2; ctx.beginPath(); ctx.arc(bx, by + H * 0.035, bw * 0.55, Math.PI, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx - bw * 0.75, by + H * 0.035); ctx.lineTo(bx + bw * 0.75, by + H * 0.035); ctx.lineTo(bx + bw * 0.55, by + H * 0.11); ctx.lineTo(bx - bw * 0.55, by + H * 0.11); ctx.closePath(); ctx.fillStyle = lg(ctx, bx - bw, 0, bx + bw, 0, [[0, '#4a2c12'], [0.6, '#8a5c2c'], [1, '#b88848']]); ctx.fill(); ink(ctx, lw); for (let k = 1; k < 4; k++) line(ctx, [[bx - bw * 0.68, by + H * (0.035 + k * 0.019)], [bx + bw * 0.68, by + H * (0.035 + k * 0.019)]], lw * 0.7, 'rgba(30,14,4,0.6)'); ctx.fillStyle = '#c8b48c'; ellipse(ctx, bx, by + H * 0.032, bw * 0.5, H * 0.012); ctx.fill(); }
    };
    if (!o.noArms) arm(1, true);
    const skirt = P.k === 'w' || P.k === 'g';
    let KN = null;
    if (o.solid) { const J = [0, 1].map(i => { const f = RF[i], r = f.sw === undefined ? clamp((f.st - 0.68) / 0.32) * 0.55 : 0.55 * (1 - smooth(f.sw / 0.3)), a = [x + dir * (f.x - D0 + H * (0.066 * (1 - Math.cos(r)) + 0.035 * Math.sin(r))), y - ank - f.lift + H * (0.035 - 0.066 * Math.sin(r) - 0.035 * Math.cos(r))], hip = [hipX + dir * H * (i ? -0.016 : 0.010), hipY + H * 0.008], q = mkIK(hip, a, l1, l2, -dir); return { hip, K: q[0], A: q[1], f }; });
        KN = J.map(j => j.K);
        for (const i of [1, 0]) mkRunLeg(ctx, J[i].hip, J[i].K, J[i].A, { H, dir, girl: skirt, far: i === 1, f: J[i].f, ground: y, lw }); }
    else { leg(1, true); leg(0, false); }
    if (skirt && o.solid) {
        // a child's dress to the knee: the forward knee lifts the hem, the back of it flies late
        const wy = hipY - H * 0.07, w0 = H * 0.060 * P.bulk, rel = KN.map(k => dir * (k[0] - hipX)), iF = rel[0] > rel[1] ? 0 : 1, fwd = Math.max(rel[iF], 0), back = Math.max(-rel[1 - iF], 0), lag = mkRunDip(pS - 0.22, H);
        const X = a => hipX + dir * a, flare = H * (0.035 + 0.025 * Math.sin(Math.PI * 2 * pS - 1.4)), yF = Math.min(hipY + H * 0.170, KN[iF][1] + H * 0.018), yB = hipY + H * 0.185 - flare * 0.7 + lag * 0.45;
        const Q = [[X(-w0), wy], [X(w0), wy], [X(w0 * 1.5), wy + H * 0.085], [X(Math.max(H * 0.105, fwd + H * 0.040)), yF], [X(Math.max(H * 0.05, fwd * 0.55)), yF + H * 0.030], [X(0), hipY + H * 0.180 + lag * 0.3], [X(-H * 0.075), yB + H * 0.030], [X(-Math.max(H * 0.155, back + H * 0.050) - flare), yB], [X(-w0 * 1.7 - flare * 0.5), wy + H * 0.10]];
        const bodice = [[chest[0] - w0 * 1.1, chest[1] + H * 0.02], [neck[0] - H * 0.02, neck[1]], [neck[0] + H * 0.02, neck[1]], [chest[0] + w0 * 1.1, chest[1] + H * 0.02], [hipX + w0, wy + H * 0.015], [hipX - w0, wy + H * 0.015]];
        smoothPath(ctx, bodice, true, 0.3); ctx.fillStyle = shade(C, hipX - H * 0.10, hipX + H * 0.10); ctx.fill(); ink(ctx, lw * 1.15);
        smoothPath(ctx, Q, true, 0.22); ctx.fillStyle = shade(C, hipX - H * 0.19, hipX + H * 0.15); ctx.fill(); ink(ctx, lw * 1.2);
        for (const [a, b, c_] of [[-0.5, 3, 7], [0.0, 4, 5], [0.55, 3, 3]]) line(ctx, [[X(a * w0), wy + H * 0.02], v2(Q[b], Q[c_], 0.6), v2(Q[b], Q[c_], 0.35)].slice(0, 2).concat([[lerp(Q[7][0], Q[3][0], 0.5 + a * 0.45), lerp(yB, yF, 0.5 + a * 0.45) + H * 0.018]]), lw, 'rgba(10,4,8,0.45)');
        line(ctx, [Q[7], Q[6], Q[5], Q[4], Q[3]].map(p => [p[0], p[1] - H * 0.022]), lw * 1.6, 'rgba(20,4,10,0.45)');
        line(ctx, [[hipX - w0 * 1.02, wy], [hipX + w0 * 1.02, wy]], lw * 2.6, '#1c0e0a');
    } else if (skirt) {
        const wy = hipY - H * 0.07, hem = y - H * (P.k === 'g' ? 0.20 : 0.045) - (hh - (l1 + l2)) * 0, sw = Math.sin(phase * 1) * H * 0.022 - dir * H * 0.02 * (1 + run * 2), w0 = H * 0.055 * P.bulk, w1 = H * (P.k === 'g' ? 0.15 : 0.165) * P.bulk;
        const pts = [[chest[0] - w0 * 1.15, chest[1] + H * 0.02], [hipX - w0, wy], [hipX - w1 * 0.8, lerp(wy, hem, 0.45)], [hipX - w1 + sw, hem], [hipX - w1 * 0.35 + sw, hem + H * 0.018], [hipX + w1 * 0.3 + sw, hem + H * 0.006], [hipX + w1 + sw, hem - H * 0.004], [hipX + w1 * 0.72, lerp(wy, hem, 0.45)], [hipX + w0, wy], [chest[0] + w0 * 1.15, chest[1] + H * 0.02], [neck[0], neck[1]]];
        smoothPath(ctx, pts, true, 0.28); ctx.fillStyle = shade(C, hipX - w1, hipX + w1); ctx.fill(); ink(ctx, lw * 1.15);
        for (const u of [-0.5, 0.05, 0.55]) line(ctx, [[hipX + u * w0, wy + H * 0.02], [hipX + u * w1 * 0.9 + sw * 0.6, lerp(wy, hem, 0.6)], [hipX + u * w1 + sw, hem]], lw, 'rgba(10,4,8,0.45)');
        if (P.k === 'w') { const q = [[neck[0] - H * 0.035, neck[1] - H * 0.008], [neck[0] + H * 0.04, neck[1]], [chest[0] + dir * H * 0.055, chest[1] + H * 0.07], [chest[0] - dir * H * 0.02, chest[1] + H * 0.155], [chest[0] - dir * H * 0.095, chest[1] + H * 0.075]]; smoothPath(ctx, q, true, 0.3); ctx.fillStyle = shade(P.under, chest[0] - H * 0.09, chest[0] + H * 0.09); ctx.fill(); ink(ctx, lw); }
        line(ctx, [[hipX - w0 * 1.02, wy], [hipX + w0 * 1.02, wy]], lw * 2.4, '#1c0e0a');
    } else {
        const hem = hipY + H * (P.k === 'c' ? 0.035 : 0.10), sw = Math.sin(phase * 2) * H * 0.008 - dir * H * 0.03 * run, w = H * 0.072 * P.bulk;
        const pts = [[neck[0] - w * 0.55, neck[1] - H * 0.006], [chest[0] - w, chest[1] + H * 0.035], [hipX - w * 0.82, hipY - H * 0.04], [hipX - w * 1.15 + sw - (dir > 0 ? H * 0.015 : 0), hem], [hipX + sw * 0.5, hem + H * 0.008], [hipX + w * 1.1 + sw + (dir < 0 ? H * 0.015 : 0), hem - H * 0.006], [hipX + w * 0.85, hipY - H * 0.04], [chest[0] + w, chest[1] + H * 0.035], [neck[0] + w * 0.55, neck[1]]];
        smoothPath(ctx, pts, true, 0.22); ctx.fillStyle = shade(C, hipX - w * 1.2, hipX + w * 1.2); ctx.fill(); ink(ctx, lw * 1.15);
        line(ctx, [[neck[0] + dir * w * 0.42, neck[1] + H * 0.012], [chest[0] + dir * w * 0.55, chest[1] + H * 0.11], [hipX + dir * w * 0.3 + sw * 0.6, hem]], lw, 'rgba(8,4,6,0.7)');
        line(ctx, [[neck[0] + dir * w * 0.3, neck[1] + H * 0.006], [chest[0] + dir * w * 0.62, chest[1] + H * 0.075]], lw * 2.2, C[2]);
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#c89a52'; ellipse(ctx, lerp(chest[0], hipX, k * 0.4) + dir * w * 0.66, lerp(chest[1], hipY, k * 0.4) + H * 0.02, H * 0.006, H * 0.006); ctx.fill(); }
    }
    // neckcloth
    ctx.fillStyle = P.seed % 3 ? '#d8cdb4' : '#8a2a34'; poly(ctx, [[neck[0] - H * 0.022, neck[1] - H * 0.008], [neck[0] + H * 0.022, neck[1] - H * 0.008], [neck[0] + dir * H * 0.016, neck[1] + H * 0.035]]); ctx.fill();
    // head in profile
    if (o.noHead) { if (!o.noArms) arm(0, false); return { head, chest, neck, hip: [hipX, hipY] }; }
    const R = H * 0.064 * hs, S = P.skin;
    ctx.save(); ctx.translate(head[0], head[1]); ctx.scale(dir, 1); ctx.rotate(lean * dir * 0.4);
    if (P.hat === 'ribbon' || P.hat === 'bonnet' || P.hat === 'shawl') { ctx.fillStyle = P.hair; ellipse(ctx, -R * 0.35, R * 0.15, R * 0.95, R * 1.05); ctx.fill(); ink(ctx, lw); }
    { const n = P.nose, c = P.chin; ctx.beginPath(); ctx.moveTo(-R * 0.15, -R * 1.0); ctx.bezierCurveTo(R * 0.55, -R * 1.02, R * 0.84, -R * 0.66, R * 0.83, -R * 0.30);
        ctx.quadraticCurveTo(R * 0.86, -R * 0.14, R * 0.80, -R * 0.08); ctx.quadraticCurveTo(R * (0.86 + 0.08 * n), R * 0.06, R * (0.90 + 0.17 * n), R * 0.24); ctx.quadraticCurveTo(R * (0.93 + 0.14 * n), R * 0.34, R * 0.84, R * 0.35);
        ctx.quadraticCurveTo(R * 0.84, R * 0.42, R * 0.88, R * 0.47); ctx.quadraticCurveTo(R * 0.80, R * 0.54, R * 0.85, R * 0.60); ctx.quadraticCurveTo(R * 0.74, R * 0.66, R * 0.76, R * 0.73);
        ctx.quadraticCurveTo(R * (0.82 + 0.1 * c), R * 0.96, R * (0.52 + 0.08 * c), R * 1.02); ctx.quadraticCurveTo(R * 0.12, R * 1.02, -R * 0.12, R * 0.66);
        ctx.quadraticCurveTo(-R * 0.34, R * 0.72, -R * 0.55, R * 0.45); ctx.bezierCurveTo(-R * 1.05, -R * 0.1, -R * 0.95, -R * 0.95, -R * 0.15, -R * 1.0); ctx.closePath(); }
    ctx.fillStyle = lg(ctx, -R, -R * 0.3, R, R * 0.3, kx * dir > 0 ? [[0, S[1]], [0.5, cm(S[0], S[1], 0.18)], [1, S[0]]] : [[0, S[0]], [0.55, S[0]], [1, cm(S[0], S[1], 0.6)]]); ctx.fill(); ink(ctx, lw * 0.9, cm(S[1], '#1a0806', 0.5));
    // the eye: a lid, a white, an iris looking ahead
    const blink = hash(Math.floor((o.t || 0) * 6 + P.seed)) < 0.06;
    ctx.fillStyle = '#f2e4d4'; ellipse(ctx, R * 0.54, -R * 0.07, R * 0.14, R * 0.085); ctx.fill(); ctx.fillStyle = '#20100c'; ellipse(ctx, R * 0.59, -R * 0.065, R * 0.07, R * 0.085); ctx.fill();
    line(ctx, [[R * 0.38, -R * 0.10], [R * 0.55, -R * 0.18], [R * 0.70, -R * 0.12]], Math.max(0.7, R * 0.07), '#2c140c');
    line(ctx, [[R * 0.33, -R * 0.31], [R * 0.56, -R * 0.37], [R * 0.76, -R * 0.28]], Math.max(0.8, R * (0.07 + 0.04 * mkBrowK(P))), cm(P.hair, '#1a0a06', 0.35));
    ctx.fillStyle = 'rgba(196,72,58,0.30)'; ellipse(ctx, R * 0.40, R * 0.30, R * 0.22, R * 0.16); ctx.fill();
    line(ctx, [[R * 0.72, R * 0.24], [R * 0.80, R * 0.31]], Math.max(0.6, R * 0.05), col(S[1], 0.8));
    if (o.mouth > 0.05) { ctx.beginPath(); ctx.moveTo(R * 0.56, R * 0.55); ctx.quadraticCurveTo(R * 0.72, R * (0.56 + 0.3 * o.mouth), R * 0.84, R * 0.52); ctx.closePath(); ctx.fillStyle = '#4a1210'; ctx.fill(); ink(ctx, lw * 0.5); } else line(ctx, [[R * 0.56, R * 0.55], [R * 0.84, R * 0.535]], Math.max(0.7, R * 0.065), '#6a2018');
    if (P.beard) { ctx.beginPath(); ctx.moveTo(R * 0.02, R * 0.12); ctx.quadraticCurveTo(R * 0.30, R * 0.52, R * 0.92, R * 0.44); ctx.quadraticCurveTo(R * 0.86, R * 0.55, R * 0.62, R * 0.56); ctx.lineTo(R * 0.86, R * 0.66); ctx.quadraticCurveTo(R * 0.98, R * 1.30, R * 0.32, R * 1.24); ctx.quadraticCurveTo(-R * 0.22, R * 0.92, R * 0.02, R * 0.12); ctx.fillStyle = P.hair; ctx.fill(); ink(ctx, lw * 0.7); for (let k = 0; k < 5; k++) line(ctx, [[R * (0.12 + 0.12 * k), R * 0.70], [R * (0.18 + 0.13 * k), R * (1.05 + 0.03 * (k % 2))]], Math.max(0.6, R * 0.04), 'rgba(230,210,180,0.22)'); }
    ctx.fillStyle = cm(S[0], S[1], 0.35); ellipse(ctx, -R * 0.10, R * 0.10, R * 0.15, R * 0.23, 0.15); ctx.fill(); ink(ctx, lw * 0.6, cm(S[1], '#1a0806', 0.4)); line(ctx, [[-R * 0.12, R * 0.0], [-R * 0.04, R * 0.10], [-R * 0.12, R * 0.22]], Math.max(0.6, R * 0.05), col(S[1], 0.9));
    const hat = P.hat;
    if (hat === 'top' || hat === 'bowler' || hat === 'cap' || hat === 'ribbon') { ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.35); ctx.quadraticCurveTo(-R * 0.6, -R * 1.2, R * 0.2, -R * 1.02); ctx.quadraticCurveTo(R * 0.75, -R * 0.9, R * 0.62, -R * 0.55); ctx.quadraticCurveTo(0, -R * 0.7, -R * 0.42, -R * 0.3); ctx.quadraticCurveTo(-R * 0.5, R * 0.2, -R * 0.66, R * 0.42); ctx.quadraticCurveTo(-R * 1.05, R * 0.05, -R * 0.9, -R * 0.35); ctx.fillStyle = P.hair; ctx.fill(); ink(ctx, lw * 0.8); }
    const hc = P.seed % 2 ? ['#241a18', '#4a3a36'] : ['#3a2c22', '#6a5442'];
    if (hat === 'top') { ctx.beginPath(); ctx.moveTo(-R * 0.82, -R * 0.82); ctx.lineTo(-R * 0.88, -R * 2.3); ctx.quadraticCurveTo(0, -R * 2.55, R * 0.82, -R * 2.3); ctx.lineTo(R * 0.74, -R * 0.82); ctx.closePath(); ctx.fillStyle = lg(ctx, -R, 0, R, 0, [[0, hc[0]], [0.7, hc[1]], [1, '#14100e']]); ctx.fill(); ink(ctx, lw); line(ctx, [[-R * 0.8, -R * 1.02], [R * 0.74, -R * 1.02]], R * 0.28, '#5a1a22'); line(ctx, [[-R * 1.18, -R * 0.82], [R * 1.22, -R * 0.82]], Math.max(2, R * 0.24), '#171010'); }
    else if (hat === 'bowler') { ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.72); ctx.bezierCurveTo(-R * 0.95, -R * 1.85, R * 0.85, -R * 1.85, R * 0.85, -R * 0.72); ctx.closePath(); ctx.fillStyle = hc[0]; ctx.fill(); ink(ctx, lw); line(ctx, [[-R * 1.15, -R * 0.68], [R * 1.12, -R * 0.74]], Math.max(2, R * 0.2), '#171010'); line(ctx, [[-R * 0.55, -R * 1.4], [-R * 0.1, -R * 1.56]], R * 0.12, 'rgba(255,220,170,0.4)'); }
    else if (hat === 'cap') { ctx.beginPath(); ctx.moveTo(-R * 1.0, -R * 0.5); ctx.bezierCurveTo(-R * 1.1, -R * 1.45, R * 0.6, -R * 1.5, R * 0.9, -R * 0.82); ctx.lineTo(R * 1.35, -R * 0.66); ctx.quadraticCurveTo(R * 1.0, -R * 0.5, R * 0.62, -R * 0.64); ctx.quadraticCurveTo(-R * 0.2, -R * 0.78, -R * 1.0, -R * 0.5); ctx.closePath(); ctx.fillStyle = P.under[0]; ctx.fill(); ink(ctx, lw); }
    else if (hat === 'bonnet') { ctx.beginPath(); ctx.moveTo(R * 0.55, -R * 1.2); ctx.bezierCurveTo(-R * 0.9, -R * 1.8, -R * 1.75, -R * 0.3, -R * 1.05, R * 0.55); ctx.quadraticCurveTo(-R * 0.6, R * 0.4, -R * 0.35, -R * 0.1); ctx.quadraticCurveTo(0, -R * 0.75, R * 0.75, -R * 0.78); ctx.quadraticCurveTo(R * 0.95, -R * 1.05, R * 0.55, -R * 1.2); ctx.closePath(); ctx.fillStyle = lg(ctx, -R, -R, R, 0, [[0, P.under[0]], [1, P.under[1]]]); ctx.fill(); ink(ctx, lw); line(ctx, [[R * 0.45, -R * 0.82], [R * 0.05, R * 0.2], [R * 0.4, R * 1.08]], Math.max(1.2, R * 0.13), '#7a2430'); }
    else if (hat === 'shawl') { ctx.beginPath(); ctx.moveTo(R * 0.8, -R * 0.75); ctx.bezierCurveTo(R * 0.2, -R * 1.55, -R * 1.45, -R * 1.2, -R * 1.25, R * 0.25); ctx.quadraticCurveTo(-R * 1.15, R * 1.2, -R * 0.2, R * 1.5); ctx.quadraticCurveTo(-R * 0.1, R * 0.7, -R * 0.42, -R * 0.05); ctx.quadraticCurveTo(-R * 0.1, -R * 0.75, R * 0.8, -R * 0.75); ctx.closePath(); ctx.fillStyle = lg(ctx, -R * 1.3, 0, R, 0, [[0, P.under[2]], [1, P.under[0]]]); ctx.fill(); ink(ctx, lw); }
    else if (hat === 'ribbon') { ctx.fillStyle = '#9a2a38'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-R * 0.6, -R * 0.85); ctx.quadraticCurveTo(-R * 0.6 + s * R * 0.75, -R * 1.45 - s * R * 0.1, -R * 0.6 + s * R * 0.7, -R * 0.75); ctx.closePath(); ctx.fill(); ink(ctx, lw * 0.7); }
        const b = Math.sin(phase * 2) * R * 0.14; mkTube(ctx, [[-R * 0.75, -R * 0.1], [-R * 1.2 - run * R * 0.5, R * 0.55 + b], [-R * 1.35 - run * R * 0.9, R * 1.3 + b * 1.6]], [R * 0.55, R * 0.42, R * 0.14], P.hair, lw * 0.8); }
    ctx.restore();
    if (!o.noArms) arm(0, false);
    return { head, chest, hip: [hipX, hipY] };
}

// ---------------------------------------------------------------- interface: small background walkers for anyone's shot
function pcMarketFolk(ctx, t, o = {}) {
    const n = o.n ?? 7, sc = o.scale ?? 1, y = o.y ?? 1100, x0 = o.x0 ?? -160, x1 = o.x1 ?? 1240, seed = o.seed ?? 5, span_ = x1 - x0;
    ctx.save(); if (o.a != null) ctx.globalAlpha *= o.a;
    const L = [];
    for (let i = 0; i < n; i++) {
        const h = k => hash(seed * 13.1 + i * 7.77 + k), dir = h(1) < 0.5 ? -1 : 1, H = 260 * sc * (0.9 + 0.2 * h(2)) * (h(3) < 0.14 ? 0.68 : 1), v = (o.speed ?? 1) * H * (0.42 + 0.25 * h(4));
        const start = (i + 0.15 + 0.7 * h(5)) / n * span_, x = x0 + ((((start + dir * v * t) % span_) + span_) % span_);
        L.push({ x, y: y + (h(6) - 0.5) * 36 * sc, H, dir, D: v * t + h(8) * 900, P: mkPerson(seed * 31 + i, H < 200 * sc ? (h(9) < 0.5 ? 'c' : 'g') : null) });
    }
    L.sort((a, b) => a.y - b.y);
    for (const w of L) { ctx.fillStyle = 'rgba(8,4,20,0.42)'; ellipse(ctx, w.x + w.H * 0.05, w.y, w.H * 0.17, w.H * 0.028); ctx.fill(); mkWalker(ctx, w.x, w.y, w.P, { dir: w.dir, D: w.D, H: w.H * w.P.hm, key: 1 }); }
    ctx.restore();
}

// ============================================================================
// THE WORLD: painted once, then seen through a moving camera
// ============================================================================
// ---- the dusk sky (at infinity): 1400 x 1300, the horizon at y 1100 inside it
function mkSkyPaint() {
    const c = mkCanvas(1400, 1300), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 0, 1180, [[0, '#0d1430'], [0.24, '#1d2a52'], [0.46, '#3a4570'], [0.62, '#6c5a76'], [0.74, '#b06a62'], [0.84, '#e2945a'], [0.92, '#f6c878'], [1, '#c89460']]); x.fillRect(0, 0, 1400, 1300);
    // the low sun behind the mills, left of centre
    glow(x, 520, 1010, 520, '#ffc46a', 0.55); glow(x, 520, 1030, 200, '#fff0b8', 0.5);
    // long ragged clouds: cold bodies, undersides lit from below
    const r = rngFrom(77);
    for (let i = 0; i < 46; i++) {
        const y = 80 + Math.pow(r(), 0.85) * 860, px = r() * 1400, w = 180 + r() * 420, h = 14 + r() * 40 * (1 - y / 1300), warm = clamp((y - 330) / 500);
        const P = [[px - w / 2, y]]; for (let k = 1; k < 8; k++) P.push([px - w / 2 + w * k / 8, y - h * Math.sin(Math.PI * k / 8) * (0.5 + r())]); P.push([px + w / 2, y + 2]); for (let k = 7; k > 0; k--) P.push([px - w / 2 + w * k / 8, y + h * 0.28 * Math.sin(Math.PI * k / 8) * (0.6 + r() * 0.6)]);
        smoothPath(x, P, true, 0.5); x.fillStyle = lg(x, 0, y - h, 0, y + h * 0.35, [[0, col(cm('#1c2448', '#4a3858', warm), 0.55)], [0.62, col(cm('#2c3460', '#8a4a58', warm), 0.6)], [1, col(cm('#4a5080', '#ffb46a', warm), 0.75)]]); x.fill();
    }
    // early stars high up
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(230,236,255,${0.2 + 0.6 * r()})`; ellipse(x, r() * 1400, r() * 330, 1 + r() * 1.4, 1 + r() * 1.4); x.fill(); }
    return c;
}
// ---- far town: mills and chimneys on the hill, at Z = 6000. painted at 0.26 px/cm, X -3800..3800
const MKFAR = { Z: 6200, S: 0.26, X0: -3800, chim: [[-2750, 2200, 120], [-1900, 2700, 140], [-1330, 2450, 100], [-1010, 3250, 150], [-120, 1900, 96], [640, 2500, 112], [1060, 3050, 140], [1750, 2850, 145], [2450, 2150, 110], [3150, 2400, 120]] };
function mkFarPaint() {
    const S = MKFAR.S, Wp = Math.round(7600 * S), Hp = Math.round(6400 * S), c = mkCanvas(Wp, Hp), x = c.getContext('2d'), r = rngFrom(41), gy = Hp, X = v => (v - MKFAR.X0) * S, Y = v => gy - v * S;
    // the far hill
    const hill = [[0, gy], [0, Y(1500)]]; for (let i = 0; i <= 20; i++) hill.push([Wp * i / 20, Y(1500 + 420 * Math.sin(i * 0.53 + 1) + 160 * r())]); hill.push([Wp, gy]); poly(x, hill); x.fillStyle = lg(x, 0, Y(2000), 0, gy, [[0, '#5a4a6a'], [1, '#2c2440']]); x.fill();
    for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.75 ? `rgba(255,190,100,${0.25 + 0.6 * r()})` : 'rgba(160,180,230,0.25)'; x.fillRect(r() * Wp, Y(120 + 1250 * r() * r()), 2, 3); }
    const chim = (cx, h, w) => { const bx = X(cx), top = Y(h), wt = w * S * 0.68, wb = w * S * 1.15; poly(x, [[bx - wb / 2, gy], [bx - wt / 2, top], [bx + wt / 2, top], [bx + wb / 2, gy]]); x.fillStyle = lg(x, bx - wb / 2, 0, bx + wb / 2, 0, [[0, '#a85a48'], [0.3, '#6e3638'], [1, '#261826']]); x.fill(); ink(x, 1.6);
        for (let y = top + 6; y < gy; y += 7) line(x, [[bx - wb / 2, y], [bx + wb / 2, y]], 0.8, 'rgba(20,8,16,0.28)');
        for (const [dy, ex, hh] of [[0, 1.45, 9], [12, 1.22, 5], [34, 1.12, 3]]) { x.fillStyle = '#4a2a36'; x.fillRect(bx - wt * ex / 2, top + dy, wt * ex, hh); x.fillStyle = 'rgba(255,190,130,0.5)'; x.fillRect(bx - wt * ex / 2, top + dy, wt * ex * 0.3, hh); } };
    for (const [cx, h, w] of MKFAR.chim) chim(cx, h, w);
    // the mills: long, five or six floors of arched windows under a shallow slate roof, an engine house with a gable
    const mill = (x0, w, h, seed) => { const q = rngFrom(seed), a = X(x0), b = w * S, top = Y(h); x.fillStyle = lg(x, a, 0, a + b, 0, [[0, '#6a3c44'], [1, '#2c1e34']]); x.fillRect(a, top, b, gy - top); poly(x, [[a - 4, top], [a + b * 0.12, top - 24], [a + b * 0.88, top - 24], [a + b + 4, top]]); x.fillStyle = lg(x, 0, top - 24, 0, top, [[0, '#4a3c5c'], [1, '#221a30']]); x.fill(); ink(x, 1.2); line(x, [[a + b * 0.12, top - 24], [a + b * 0.88, top - 24]], 1.6, 'rgba(255,170,120,0.6)');
        for (let yy = top + 10; yy < gy - 14; yy += 26) { line(x, [[a, yy + 18], [a + b, yy + 18]], 1, 'rgba(20,8,16,0.45)'); for (let xx = a + 8; xx < a + b - 9; xx += 15) { const lit = q() < 0.42; x.fillStyle = lit ? (q() < 0.3 ? '#ffe0a0' : '#ec9e48') : '#1c142a'; x.beginPath(); x.moveTo(xx, yy + 14); x.lineTo(xx, yy + 4); x.arc(xx + 3.5, yy + 4, 3.5, Math.PI, TAU); x.lineTo(xx + 7, yy + 14); x.closePath(); x.fill(); if (lit) line(x, [[xx + 3.5, yy + 1], [xx + 3.5, yy + 14]], 0.9, 'rgba(60,24,16,0.7)'); } }
        const g = a + b * (0.2 + 0.6 * q()), gw = 62; poly(x, [[g, gy], [g, top - 14], [g + gw / 2, top - 50], [g + gw, top - 14], [g + gw, gy]]); x.fillStyle = '#4a2a38'; x.fill(); ink(x, 1.2); line(x, [[g, top - 14], [g + gw / 2, top - 50]], 1.6, 'rgba(255,170,120,0.55)'); ellipse(x, g + gw / 2, top - 16, 9, 9); x.fillStyle = '#f2b866'; x.fill(); ink(x, 1.2); };
    mill(-3600, 1350, 1150, 3); mill(-2150, 950, 850, 4); mill(-1050, 1200, 1250, 5); mill(380, 900, 900, 6); mill(1420, 1250, 1180, 7); mill(2850, 900, 950, 8);
    // gable roofs and a steeple in front
    for (let i = 0; i < 22; i++) { const a = r() * Wp, w = 60 + r() * 90, h = Y(500 + r() * 650); poly(x, [[a, gy], [a, h], [a + w / 2, h - 26 - r() * 20], [a + w, h], [a + w, gy]]); x.fillStyle = i % 2 ? '#2c1e30' : '#36222e'; x.fill(); line(x, [[a, h], [a + w / 2, h - 32], [a + w, h]], 1.4, 'rgba(255,170,120,0.35)'); for (let k = 0; k < 3; k++) if (r() < 0.6) { x.fillStyle = '#f6b660'; x.fillRect(a + 8 + r() * (w - 18), h + 6 + r() * 40, 5, 7); } }
    { const a = X(-1500); poly(x, [[a - 16, gy], [a - 16, Y(1900)], [a, Y(3200)], [a + 16, Y(1900)], [a + 16, gy]]); x.fillStyle = '#33233a'; x.fill(); ink(x, 1.4); line(x, [[a - 16, Y(1900)], [a, Y(3200)]], 1.4, 'rgba(255,180,130,0.6)'); x.fillStyle = '#f6c070'; ellipse(x, a, Y(1650), 7, 7); x.fill(); }
    // haze of the valley
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, Y(2600), 0, gy, [[0, 'rgba(196,120,110,0)'], [0.6, 'rgba(206,132,108,0.22)'], [1, 'rgba(226,156,110,0.45)']]); x.fillRect(0, 0, Wp, Hp);
    return c;
}
// ---- the building that closes the street, at Z = 2650: a soot-stone cloth hall with a clock gable. 0.75 px/cm, X -640..640, Y 0..1600
const MKEND = { S: 0.75, X0: -640, H: 1600 };
function mkEndPaint() {
    const S = MKEND.S, Wp = Math.round(1280 * S), Hp = Math.round(MKEND.H * S), c = mkCanvas(Wp, Hp), x = c.getContext('2d'), gy = Hp, X = v => (v - MKEND.X0) * S, Y = v => gy - v * S, r = rngFrom(12);
    const stone = (x0, x1, h, base) => { x.fillStyle = lg(x, X(x0), 0, X(x1), 0, [[0, cm(base, '#c89a70', 0.35)], [0.3, base], [1, cm(base, '#141022', 0.45)]]); x.fillRect(X(x0), Y(h), (x1 - x0) * S, h * S); for (let y = Y(h); y < gy; y += 24 * S) { line(x, [[X(x0), y], [X(x1), y]], 1, 'rgba(24,14,24,0.38)'); for (let q = X(x0) + r() * 40; q < X(x1); q += 34 + r() * 30) line(x, [[q, y], [q, y + 24 * S]], 1, 'rgba(24,14,24,0.30)'); }
        for (let i = 0; i < 26; i++) { const a = X(x0) + r() * (x1 - x0) * S, l = 30 + r() * 120; x.fillStyle = lg(x, 0, Y(h), 0, Y(h) + l, [[0, 'rgba(16,10,18,0.35)'], [1, 'rgba(16,10,18,0)']]); x.fillRect(a, Y(h), 5 + r() * 12, l); } };
    const win = (cx, yy, w, h, lit) => { const a = X(cx - w / 2), b = Y(yy + h), ww = w * S, hh = h * S; x.beginPath(); x.moveTo(a, b + hh); x.lineTo(a, b + ww / 2); x.arc(a + ww / 2, b + ww / 2, ww / 2, Math.PI, TAU); x.lineTo(a + ww, b + hh); x.closePath(); x.fillStyle = lit ? lg(x, 0, b, 0, b + hh, [[0, '#ffdc90'], [1, '#c87028']]) : lg(x, 0, b, 0, b + hh, [[0, '#3a4470'], [1, '#141830']]); x.fill(); x.strokeStyle = '#c0a890'; x.lineWidth = 3; x.stroke(); ink(x, 1.4); line(x, [[a + ww / 2, b], [a + ww / 2, b + hh]], 1.6, '#3a2418'); line(x, [[a, b + hh * 0.55], [a + ww, b + hh * 0.55]], 1.6, '#3a2418'); x.fillStyle = '#b8a48c'; x.fillRect(a - 4, b + hh, ww + 8, 5); };
    const roof = (x0, x1, y0, y1, c0) => { poly(x, [[X(x0 - 14), Y(y0)], [X(x0 + 60), Y(y1)], [X(x1 - 60), Y(y1)], [X(x1 + 14), Y(y0)]]); x.fillStyle = lg(x, 0, Y(y1), 0, Y(y0), [[0, c0], [1, '#1a1428']]); x.fill(); ink(x, 2); for (let y = Y(y1) + 7; y < Y(y0); y += 8) line(x, [[X(x0 + 40 * (Y(y0) - y) / (Y(y0) - Y(y1))), y], [X(x1 - 40 * (Y(y0) - y) / (Y(y0) - Y(y1))), y]], 1, 'rgba(10,8,20,0.5)'); line(x, [[X(x0 + 60), Y(y1)], [X(x1 - 60), Y(y1)]], 3, '#c89070'); };
    const pots = (cx, h) => { x.fillStyle = '#4a2a30'; x.fillRect(X(cx - 36), Y(h + 110), 72 * S, 110 * S); ink(x, 0); x.strokeStyle = INK; x.lineWidth = 1.6; x.strokeRect(X(cx - 36), Y(h + 110), 72 * S, 110 * S); for (let i = 0; i < 3; i++) { x.fillStyle = '#8a4a34'; x.fillRect(X(cx - 28 + i * 22), Y(h + 150), 13 * S, 40 * S); x.strokeRect(X(cx - 28 + i * 22), Y(h + 150), 13 * S, 40 * S); } };
    // side ranges
    for (const [a, b, h, base] of [[-640, -300, 820, '#6a4a48'], [300, 640, 900, '#5c4650']]) { pots(a + 90, h + 90); pots(b - 70, h + 90); stone(a, b, h, base); roof(a, b, h, h + 190, '#4a4468'); for (const yy of [330, 560]) for (let i = 0; i < 4; i++) win(a + 50 + i * 80, yy, 44, 120, r() < 0.55); for (let i = 0; i < 3; i++) win(a + 70 + i * 100, 40, 66, 190, r() < 0.75); }
    // the middle: taller, with a pediment gable and a clock
    pots(-230, 1060); pots(230, 1060);
    stone(-300, 300, 1040, '#83605a'); poly(x, [[X(-200), Y(1040)], [X(0), Y(1290)], [X(200), Y(1040)]]); x.fillStyle = lg(x, X(-200), 0, X(200), 0, [[0, '#a07868'], [1, '#4a3448']]); x.fill(); ink(x, 2.4); line(x, [[X(-214), Y(1032)], [X(0), Y(1300)]], 5, '#b89c88'); line(x, [[X(0), Y(1300)], [X(214), Y(1032)]], 5, '#b89c88');
    for (const yy of [1040, 800, 530, 290]) { x.fillStyle = '#b09484'; x.fillRect(X(-312), Y(yy), 624 * S, 9); x.strokeStyle = INK; x.lineWidth = 1.4; x.strokeRect(X(-312), Y(yy), 624 * S, 9); }
    for (let i = 0; i < 5; i++) { win(-232 + i * 116, 570, 66, 180, i !== 1); win(-232 + i * 116, 320, 66, 170, i % 2 === 0); }
    for (let i = 0; i < 4; i++) win(-205 + i * 137, 840, 56, 140, i === 1 || i === 2);
    for (let i = 0; i < 3; i++) win(-175 + i * 175, 20, 110, 230, true);
    // clock
    { const cx = X(0), cy = Y(1130), R = 62 * S; glow(x, cx, cy, R * 2.6, '#ffd890', 0.45); ellipse(x, cx, cy, R, R); x.fillStyle = '#f4e4bc'; x.fill(); x.strokeStyle = '#3a2410'; x.lineWidth = 5; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(x, [[cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72], [cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88]], 2, '#2a1a10'); } line(x, [[cx, cy], [cx - R * 0.45, cy - R * 0.30]], 3.4, '#1a0e08'); line(x, [[cx, cy], [cx + R * 0.12, cy + R * 0.68]], 2.4, '#1a0e08'); }
    for (const [a, b] of [[-300, -288], [288, 300]]) { x.fillStyle = '#b89c88'; x.fillRect(X(a) - 2, Y(1040), (b - a) * S + 4, 1040 * S); }
    x.font = '700 30px Cinzel'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2a1818'; x.fillRect(X(-230), Y(800) - 2, 460 * S, 33); x.fillStyle = '#e8c478'; x.fillText('MARKET HALL', X(0), Y(800) + 15, 440 * S);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, Y(1300), 0, gy, [[0, 'rgba(34,40,90,0.30)'], [0.55, 'rgba(120,80,100,0.12)'], [1, 'rgba(255,170,90,0.16)']]); x.fillRect(0, 0, Wp, Hp);
    return c;
}
// ---- the two sides of the street: painted flat (u grows left -> right as seen: near -> far on the left, far -> near on the right), 1.25 px/cm
const MKH = 1250;                                                   // texture height in cm
function mkWallPaint(side) {
    const S = MK.ts, len = MK.z1 - MK.z0, c = mkCanvas(Math.round(len * S), Math.round(MKH * S)), x = c.getContext('2d'), r = rngFrom(side < 0 ? 901 : 577), gy = c.height;
    const blds = side < 0
        ? [{ w: 330, h: 800, k: 'soot', shop: null }, { w: 300, h: 640, k: 'red', shop: 'BAKER', c: ['#3a2a1c', '#7a5c38', '#160e06'] }, { w: 420, h: 900, k: 'stock', shop: 'LINEN DRAPER', c: ['#2e3d34', '#5c7462', '#0f1613'] }, { w: 380, h: 720, k: 'soot', shop: 'TEA DEALER', c: ['#4a1c22', '#8a4448', '#1c0a0c'] }, { w: 370, h: 860, k: 'red', shop: 'IRONMONGER', c: ['#26304a', '#4c5a7c', '#0e1220'] }]
        : [{ w: 340, h: 760, k: 'stock', shop: 'TOBACCONIST', c: ['#3a2a1c', '#7a5c38', '#160e06'] }, { w: 400, h: 920, k: 'red', shop: 'THE WOOLPACK', c: ['#4a1c22', '#8a4448', '#1c0a0c'] }, { w: 330, h: 660, k: 'soot', shop: 'DRUGGIST', c: ['#1e3430', '#40685c', '#0a1412'] }, { w: 420, h: 840, k: 'stock', shop: 'BOOT MAKER', c: ['#3a2320', '#7c4a40', '#150a0a'] }, { w: 310, h: 700, k: 'red', shop: null }];
    let u = 0;
    for (let bi = 0; bi < blds.length; bi++) {
        const b = blds[bi], X = u * S, Wb = b.w * S, top = gy - b.h * S;
        // the roof behind the eaves, and chimney stacks
        for (const q of [0.14, 0.78]) { const cx = X + Wb * q, cy = top - (150 + 60 * r()) * S; MK.pots.push([side, side < 0 ? MK.z0 + (u + b.w * q + 30) : MK.z1 - (u + b.w * q + 30), (gy - cy) / S + 40]); mtBrick(x, cx, cy, 60 * S, top - cy, S, { kind: b.k, seed: bi * 7 + 3, damp: 0 }); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(cx, cy, 60 * S, top - cy); x.fillStyle = '#8a8070'; x.fillRect(cx - 4, cy - 8, 60 * S + 8, 8); for (let k = 0; k < 3; k++) { x.fillStyle = '#8a4a34'; x.fillRect(cx + 6 + k * 17 * S, cy - 8 - 32 * S, 11 * S, 32 * S); x.strokeRect(cx + 6 + k * 17 * S, cy - 8 - 32 * S, 11 * S, 32 * S); } }
        poly(x, [[X, top], [X + 22 * S, top - 92 * S], [X + Wb - 22 * S, top - 92 * S], [X + Wb, top]]); x.fillStyle = lg(x, 0, top - 92 * S, 0, top, [[0, '#56527a'], [0.5, '#383456'], [1, '#201c34']]); x.fill(); ink(x, 2.4); for (let y = top - 92 * S + 9; y < top; y += 10) { line(x, [[X + 4, y], [X + Wb - 4, y]], 1, 'rgba(10,8,22,0.55)'); for (let q = X + 6 + r() * 14; q < X + Wb - 6; q += 16) line(x, [[q, y], [q, y + 10]], 1, 'rgba(10,8,22,0.35)'); } line(x, [[X + 22 * S, top - 92 * S], [X + Wb - 22 * S, top - 92 * S]], 3, '#d8946a');
        mtBrick(x, X, top, Wb, b.h * S, S, { kind: b.k, seed: bi * 13 + (side < 0 ? 1 : 50), damp: 70 });
        // eaves cornice
        x.fillStyle = '#948672'; x.fillRect(X - 2, top - 2, Wb + 4, 12 * S); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(X, top + 12 * S - 2, Wb, 9 * S); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(X - 2, top - 2, Wb + 4, 12 * S);
        // sash windows, floor by floor
        const nx = Math.max(2, Math.floor(b.w / 118)), floors = Math.floor((b.h - 300) / 175);
        for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nx; i++) { const wx = X + (b.w * (i + 0.5) / nx - 36) * S, wy = gy - (300 + fl * 175 + 122) * S; mtSash(x, wx, wy, 72, 122, S, { lit: r() < 0.48 ? 0.7 + 0.3 * r() : 0, curtain: r() < 0.6 ? (r() < 0.5 ? 'lace' : 'drawn') : null, seed: bi * 97 + fl * 11 + i }); }
        if (b.shop) mtShop(x, X + 14 * S, gy, b.w - 28, 265, S, { text: b.shop, c: b.c, lit: 0.95, door: b.w > 320, seed: bi * 5 + 2, goods: mkGoods(bi + (side < 0 ? 0 : 5), b.shop) });
        else { mtDoor(x, X + 40 * S, gy, 86, 190, S, { c: ['#3a2a20', '#7a5c44', '#160c08'], fan: 0.8, num: '7' }); mtSash(x, X + 170 * S, gy - 210 * S, 100, 140, S, { lit: 0.8, curtain: 'drawn', seed: 3 + bi }); }
        // a drainpipe between houses, soot down the join
        if (bi) { mtPipe(x, X - 5 * S, top + 8, gy, S); }
        u += b.w;
    }
    // the dusk on the walls: cold above, warm spill from the shops below
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, 0, 0, gy, [[0, 'rgba(22,30,78,0.55)'], [0.5, 'rgba(30,30,70,0.34)'], [0.78, 'rgba(60,30,50,0.10)'], [1, 'rgba(255,150,70,0.16)']]); x.fillRect(0, 0, c.width, gy);
    x.globalCompositeOperation = 'source-over';
    return c;
}
function mkGoods(seed, name) {
    return (x, X, Y, w, h, S) => { const r = rngFrom(seed * 31 + 9);
        for (let row = 0; row < 3; row++) { const by = Y + h * (0.36 + 0.31 * row); x.fillStyle = 'rgba(40,18,6,0.9)'; x.fillRect(X, by, w, 3 * S); for (let q = X + 6 * S; q < X + w - 14 * S; q += (14 + r() * 14) * S) { const k = r(), hh = (14 + r() * 22) * S, ww = (8 + r() * 10) * S; x.fillStyle = name === 'DRUGGIST' ? ['#2e8a5a', '#a02830', '#2a5a9a', '#c89030'][Math.floor(r() * 4)] : name === 'BAKER' ? ['#c88a3c', '#a86828', '#e0b060'][Math.floor(r() * 3)] : ['#7a2a34', '#3a5a44', '#c8a870', '#5a3a70', '#8a4a20'][Math.floor(r() * 5)];
                    if (name === 'BAKER') { ellipse(x, q + ww, by - hh * 0.28, ww, hh * 0.3); x.fill(); } else if (k < 0.5) { x.beginPath(); x.roundRect(q, by - hh, ww, hh, 3 * S); x.fill(); x.fillStyle = 'rgba(255,240,200,0.45)'; x.fillRect(q + 1.5 * S, by - hh + 2 * S, 2 * S, hh - 5 * S); } else { x.fillRect(q, by - hh * 0.6, ww * 1.4, hh * 0.6); } } }
        if (name === 'DRUGGIST') for (const [u, c] of [[0.18, '#3cc87a'], [0.82, '#e04048']]) { const cx = X + w * u, cy = Y + h * 0.22; glow(x, cx, cy, 26 * S, c, 0.8); ellipse(x, cx, cy, 11 * S, 13 * S); x.fillStyle = c; x.fill(); x.fillRect(cx - 3 * S, cy - 22 * S, 6 * S, 10 * S); x.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(x, cx - 4 * S, cy - 5 * S, 2.4 * S, 4 * S); x.fill(); } };
}
// the wall seen in perspective: vertical slices, each sheared to follow the eaves and the ground
function mkWall(ctx, cam, tex, side) {
    const Xw = side < 0 ? MK.wl : MK.wr, z0 = MK.z0, z1 = MK.z1, S = MK.ts, N = 64;
    // slice borders spaced evenly on screen (in 1/d)
    const d0 = Math.max(60, z0 - cam.z), d1 = z1 - cam.z;
    let pz = null, p = null;
    for (let i = 0; i <= N; i++) {
        const d = 1 / lerp(1 / d1, 1 / d0, i / N), Z = d + cam.z, q = mkPr(cam, Xw, 0, Z);
        if (pz !== null) {
            const a = p, b = q; // a: farther, b: nearer
            const L = side < 0 ? b : a, R = side < 0 ? a : b, zL = side < 0 ? Z : pz, zR = side < 0 ? pz : Z;
            if (R[0] > -4 && L[0] < 1084 && R[0] - L[0] > 0.05) {
                // texture columns: u grows left -> right on screen (left wall near -> far, right wall far -> near)
                const uL = side < 0 ? (zL - z0) * S : (z1 - zL) * S, uR = side < 0 ? (zR - z0) * S : (z1 - zR) * S, du = uR - uL;
                const yT = -MKH, sL = L[2], sR = R[2], tL = L[1] + yT * sL, tR = R[1] + yT * sR, bL = L[1], bR = R[1];
                const sm = ((bL - tL) + (bR - tR)) / 2 / tex.height;
                const mid = ((tL + bL) / 2 + (tR + bR) / 2) / 2, tm = mid - sm * tex.height / 2;
                const slope = ((tR + bR) / 2 - (tL + bL) / 2) / (R[0] - L[0]);
                const ax = (R[0] - L[0]) / Math.max(1e-3, du);
                ctx.save();
                ctx.beginPath(); ctx.moveTo(L[0] - 0.7, tL); ctx.lineTo(R[0] + 0.7, tR); ctx.lineTo(R[0] + 0.7, bR + 1); ctx.lineTo(L[0] - 0.7, bL + 1); ctx.closePath(); ctx.clip();
                ctx.transform(ax, slope * ax, 0, sm, L[0], tm - slope * (R[0] - L[0]) / 2);
                const sx = Math.max(0, uL - 3), sw = Math.min(tex.width - sx, du + 6);
                if (sw > 0) ctx.drawImage(tex, sx, 0, sw, tex.height, sx - uL, 0, sw, tex.height);
                ctx.restore();
            }
        }
        pz = Z; p = q;
    }
}
// ---- the ground: granite setts, gutters and flagstones, with fallen leaves; drawn in perspective strips from a tile
const MKG = { X0: -650, wX: 1300, wZ: 600, S: 2.4 };
function mkGroundPaint() {
    const S = MKG.S, T = mtSetts(MKG.wX, MKG.wZ, S, 11).c, x = T.getContext('2d'), Wp = T.width, Hp = T.height, r = rngFrom(61), X = v => (v - MKG.X0) * S;
    // flagstones by the walls and the gutters
    for (const [a, b] of [[-650, -300], [320, 650]]) { x.fillStyle = '#4a4652'; x.fillRect(X(a), 0, (b - a) * S, Hp); for (let j = 0; j < 8; j++) { const y = j * Hp / 8; line(x, [[X(a), y], [X(b), y]], 3, '#1a161e'); for (let q = X(a) + (j % 2 ? 60 : 130); q < X(b); q += 150 + r() * 60) line(x, [[q, y], [q, y + Hp / 8]], 3, '#1a161e'); line(x, [[X(a), y + 4], [X(b), y + 4]], 1.6, 'rgba(220,210,220,0.14)'); } for (let i = 0; i < 700; i++) { x.fillStyle = r() < 0.5 ? 'rgba(14,10,18,0.3)' : 'rgba(220,214,230,0.10)'; ellipse(x, X(a) + r() * (b - a) * S, r() * Hp, 2 + r() * 9, 1 + r() * 4, r() * 3); x.fill(); } }
    for (const g of [-300, 320]) { x.fillStyle = '#121018'; x.fillRect(X(g) - 18, 0, 36, Hp); x.fillStyle = 'rgba(130,150,200,0.35)'; x.fillRect(X(g) - 7, 0, 9, Hp); x.fillStyle = '#6a6470'; x.fillRect(X(g) + (g < 0 ? -34 : 18), 0, 16, Hp); }
    // wheel ruts
    for (const g of [-110, 40]) { x.fillStyle = lg(x, X(g) - 40, 0, X(g) + 40, 0, [[0, 'rgba(10,8,14,0)'], [0.5, 'rgba(10,8,14,0.38)'], [1, 'rgba(10,8,14,0)']]); x.fillRect(X(g) - 40, 0, 80, Hp); }
    // late autumn leaves and litter, tiles cleanly (kept off the edges)
    for (let i = 0; i < 330; i++) { const a = r() * Wp, b = 14 + r() * (Hp - 28), s = (3.5 + r() * 5) * S, t = r() * TAU; x.save(); x.translate(a, b); x.rotate(t); x.scale(1, 0.62); x.fillStyle = ['#a8541e', '#c8822c', '#7a3a18', '#b89a3c', '#5a2c16'][Math.floor(r() * 5)]; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(-s * 0.3, -s * 0.8, s, 0); x.quadraticCurveTo(-s * 0.3, s * 0.8, -s, 0); x.fill(); x.strokeStyle = 'rgba(30,14,6,0.7)'; x.lineWidth = 1.2; x.stroke(); line(x, [[-s, 0], [s * 0.8, 0]], 1, 'rgba(255,220,150,0.35)'); x.restore(); }
    // mip levels
    const M = [T]; for (let k = 1; k < 4; k++) { const p = M[k - 1], c = mkCanvas(p.width >> 1, p.height >> 1); c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); M.push(c); }
    return M;
}
function mkGround(ctx, cam, M) {
    const yTop = Math.floor(cam.hy + cam.y * MK.f / 3400);
    ctx.fillStyle = '#2a2430'; ctx.fillRect(0, yTop, W, H - yTop);
    for (let y = yTop; y < H; ) {
        const step = y - cam.hy < 260 ? 2 : y - cam.hy < 620 ? 4 : 7, y1 = y + step;
        const d0 = cam.y * MK.f / (y - cam.hy), d1 = cam.y * MK.f / (y1 - cam.hy), s = MK.f / ((d0 + d1) / 2);
        const dz = d0 - d1; // depth covered by this strip
        const texPerPx = MKG.S / s;
        const lv = clamp(Math.floor(Math.log2(Math.max(1, texPerPx * 1.6))), 0, 3), k = MKG.S / (1 << lv), T = M[lv];
        let v = (((-(d0 + cam.z)) % MKG.wZ) + MKG.wZ) % MKG.wZ;   // farther rows are higher in the tile
        let sh = Math.max(1, dz * k), sy = v * k; if (sy + sh > T.height) sy = Math.max(0, T.height - sh);
        const x0 = cam.x - 540 / s, x1 = cam.x + 540 / s;
        let a = (x0 - MKG.X0) * k, b = (x1 - MKG.X0) * k, dx0 = 0, dx1 = W;
        if (a < 0) { dx0 = -a / (b - a) * W; a = 0; } if (b > T.width) { dx1 = W - (b - T.width) / (b - (x0 - MKG.X0) * k) * W; b = T.width; }
        if (b > a) ctx.drawImage(T, a, sy, b - a, sh, dx0, y, dx1 - dx0, y1 - y + 0.6);
        y = y1;
    }
    // evening on the stones: a cold wash near, warm haze far
    ctx.fillStyle = lg(ctx, 0, yTop, 0, H, [[0, 'rgba(196,128,100,0.85)'], [0.07, 'rgba(120,80,90,0.45)'], [0.25, 'rgba(36,30,62,0.18)'], [1, 'rgba(10,10,34,0.55)']]); ctx.fillRect(0, yTop, W, H - yTop);
}
// ---- market stalls, seen from the front (billboards). painted once per kind at 2 px/cm; (0,0) of the sprite = middle of the ground line
const MKST = { S: 2, w: 330, h: 320, kinds: {} };
const MKAWN = { burg: ['#7a2230', '#a8444e', '#3a0c16'], green: ['#35503a', '#5e7e5c', '#142018'], blue: ['#2c3c62', '#4e6494', '#101830'], ochre: ['#9a6a22', '#c89a44', '#4a300a'], cream: ['#e4d2ae', '#fff0d0', '#9a8668'] };
function mkStallPaint(kind) {
    const S = MKST.S, c = mkCanvas(MKST.w * S, MKST.h * S), x = c.getContext('2d'), r = rngFrom(kind.length * 71 + kind.charCodeAt(0)); x.translate(MKST.w * S / 2, MKST.h * S - 8 * S); x.scale(S, S);
    const stripe = { veg: 'green', cloth: 'ochre', pots: 'blue', meat: 'burg', fish: 'blue', toys: 'burg', chest: 'ochre' }[kind] || 'green';
    // posts
    for (const s of [-1, 1]) pcPlank(x, s * 112 - 4, -236, 8, 236, ['#4a2a18', '#7c5230', '#1c0e08'], 7 + s, true);
    // back board and warm light under the awning
    x.fillStyle = lg(x, 0, -200, 0, -95, [[0, '#2a1610'], [1, '#6a3c1e']]); x.fillRect(-108, -200, 216, 108); glow(x, 0, -170, 130, '#ffb860', 0.7);
    // counter
    pcPlank(x, -124, -95, 248, 12, ['#7a4a2a', '#b0784a', '#341a0e'], 5); pcPlank(x, -118, -83, 236, 60, ['#4a2e1c', '#74502e', '#1e1008'], 6);
    for (const s of [-1, 1]) pcPlank(x, s * 108 - 5, -24, 10, 24, ['#3a2214', '#5a3a22', '#140a06'], 8, true);
    // goods
    if (kind === 'veg' || kind === 'fish') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 17 - row * 3; i++) { const px = -110 + i * 13.5 + row * 19 + r() * 4, py = -99 - row * 9, rr = 7 + r() * 3; if (kind === 'veg') { const cc = [['#8ab04c', '#3e5a20'], ['#b83a2c', '#5a120c'], ['#d8942c', '#7a480a'], ['#c8c89a', '#6a6a44']][Math.floor((i + row * 2) / 4) % 4]; x.fillStyle = rg(x, px - rr * 0.35, py - rr * 0.4, 1, rr * 1.4, [[0, '#fff0c0'], [0.25, cc[0]], [1, cc[1]]]); ellipse(x, px, py, rr, rr * 0.92); x.fill(); ink(x, 0.9); } else { x.fillStyle = lg(x, px, py - 4, px, py + 4, [[0, '#cfd8e8'], [1, '#56607a']]); x.beginPath(); x.moveTo(px - 12, py); x.quadraticCurveTo(px, py - 7, px + 10, py); x.lineTo(px + 15, py - 5); x.lineTo(px + 15, py + 5); x.lineTo(px + 10, py); x.quadraticCurveTo(px, py + 6, px - 12, py); x.fill(); ink(x, 0.9); } } }
    else if (kind === 'cloth') { for (let i = 0; i < 9; i++) { const px = -108 + i * 24, cc = ['#8a2a38', '#2e4a70', '#c89a3c', '#3e6048', '#d8ccb0', '#5a3a6a'][i % 6]; x.fillStyle = lg(x, px, -118, px + 20, -96, [[0, '#f0d8b0'], [0.2, cc], [1, '#1c0c10']]); x.beginPath(); x.roundRect(px, -112 - (i % 3) * 7, 21, 17 + (i % 3) * 7, 7); x.fill(); ink(x, 1); ellipse(x, px + 10.5, -112 - (i % 3) * 7 + 8, 4, 4); x.fillStyle = 'rgba(30,10,10,0.6)'; x.fill(); } }
    else if (kind === 'pots') { for (let i = 0; i < 10; i++) { const px = -104 + i * 23, hh = 16 + r() * 24, cc = i % 3 === 0 ? ['#d8a060', '#7a3a1c'] : i % 3 === 1 ? ['#e8e0cc', '#6a7a9a'] : ['#a8a098', '#3a3840']; x.fillStyle = lg(x, px - 10, 0, px + 10, 0, [[0, cc[0]], [1, cc[1]]]); x.beginPath(); x.moveTo(px - 6, -95 - hh); x.quadraticCurveTo(px - 15, -95 - hh * 0.4, px - 8, -95); x.lineTo(px + 8, -95); x.quadraticCurveTo(px + 15, -95 - hh * 0.4, px + 6, -95 - hh); x.closePath(); x.fill(); ink(x, 1.1); x.fillStyle = 'rgba(255,250,220,0.6)'; ellipse(x, px - 4, -95 - hh * 0.55, 1.6, 4); x.fill(); } }
    else if (kind === 'toys') { for (let i = 0; i < 9; i++) { const px = -100 + i * 25; x.fillStyle = ['#b8342c', '#d8a030', '#35606a'][i % 3]; if (i % 3 === 0) { ellipse(x, px, -104, 9, 9); x.fill(); ink(x, 1); line(x, [[px - 9, -104], [px + 9, -104]], 2.4, '#f0d890'); } else if (i % 3 === 1) { poly(x, [[px - 9, -112], [px + 9, -112], [px, -95]]); x.fill(); ink(x, 1); line(x, [[px, -112], [px, -121]], 2, '#3a2010'); } else { x.fillRect(px - 8, -112, 16, 17); x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(px - 8, -112, 16, 17); } } }
    else if (kind === 'meat') { for (let i = 0; i < 8; i++) { const px = -98 + i * 28; line(x, [[px, -198], [px, -176]], 1.5, '#1c100a'); x.fillStyle = lg(x, px - 8, 0, px + 8, 0, [[0, '#d89a70'], [0.5, '#9a3a30'], [1, '#48141a']]); x.beginPath(); x.moveTo(px - 2, -178); x.bezierCurveTo(px - 16, -160, px - 8, -138, px, -138); x.bezierCurveTo(px + 12, -140, px + 14, -164, px + 2, -178); x.closePath(); x.fill(); ink(x, 1.1); } }
    // baskets and a sack at the foot
    for (const [bx, s] of [[-84, 1], [70, 0.8]]) { x.fillStyle = lg(x, bx - 30, 0, bx + 30, 0, [[0, '#9a6a34'], [1, '#3a2008']]); poly(x, [[bx - 30 * s, -34 * s], [bx + 30 * s, -34 * s], [bx + 22 * s, 0], [bx - 22 * s, 0]]); x.fill(); ink(x, 1.4); for (let k = 1; k < 4; k++) line(x, [[bx - 28 * s, -34 * s + k * 9 * s], [bx + 28 * s, -34 * s + k * 9 * s]], 1.2, 'rgba(20,8,2,0.7)'); for (let i = 0; i < 6; i++) { x.fillStyle = ['#b83a2c', '#8ab04c', '#d8942c'][i % 3]; ellipse(x, bx - 20 * s + i * 8 * s, -36 * s - (i % 2) * 4, 6 * s, 6 * s); x.fill(); ink(x, 0.8); } }
    // the awning with scalloped valance
    const n = 10, cr = MKAWN.cream, sc = MKAWN[stripe], W2 = 140;
    for (let i = 0; i < n; i++) { const a = -W2 + 2 * W2 * i / n, b = -W2 + 2 * W2 * (i + 1) / n, cc = i % 2 ? cr : sc; poly(x, [[a * 0.82, -272], [b * 0.82, -272], [b, -214], [a, -214]]); x.fillStyle = lg(x, 0, -272, 0, -214, [[0, cc[2]], [0.6, cc[0]], [1, cc[1]]]); x.fill(); x.strokeStyle = col(INK, 0.6); x.lineWidth = 0.8; x.stroke(); x.beginPath(); x.moveTo(a, -214); x.lineTo(b, -214); x.lineTo(b, -200); x.quadraticCurveTo((a + b) / 2, -184, a, -200); x.closePath(); x.fillStyle = lg(x, 0, -214, 0, -188, [[0, cc[0]], [1, cc[2]]]); x.fill(); x.strokeStyle = col(INK, 0.8); x.lineWidth = 1.1; x.stroke(); }
    x.fillStyle = 'rgba(12,6,14,0.35)'; x.fillRect(-116, -198, 232, 14);
    return c;
}
function mkKeeper(ctx, cam, t, X, Z, seed, kind) {
    const g = mkPr(cam, X, 0, Z), s = g[2]; if (g[0] < -200 || g[0] > 1280) return;
    const top = mkPr(cam, X, 95, Z)[1], P = mkPerson(seed, kind), w = t * (2.1 + hash(seed) * 1.4) + seed;
    ctx.save(); ctx.beginPath(); ctx.rect(g[0] - 80 * s, top - 260 * s, 160 * s, 260 * s); ctx.clip();
    mkWalker(ctx, g[0], g[1] - 6 * s, P, { stand: true, dir: hash(seed + 2) < 0.5 ? -1 : 1, H: 176 * s, key: 1, t, arm0: [0.5 + 0.45 * Math.sin(w), 1.5 + 0.5 * Math.sin(w * 1.3 + 1)], arm1: [0.25 + 0.12 * Math.sin(w * 0.7 + 2), 1.2], lean: 0.05 * Math.sin(w * 0.8), sway: 0.012 * Math.sin(w * 0.6), mouth: Math.max(0, Math.sin(t * 9 + seed)) * 0.8 });
    ctx.restore();
}
const mkStallSprite = k => MKST.kinds[k] || (MKST.kinds[k] = mkStallPaint(k));
// a stall standing at (X, Z); the vendor is drawn by the caller between back and front if wanted
function mkStall(ctx, cam, kind, X, Z, o = {}) {
    const [sx, sy, s] = mkPr(cam, X, 0, Z); if (sx < -400 || sx > 1480) return;
    const k = s / MKST.S * (o.k || 1), tex = mkStallSprite(kind);
    mkUnder(ctx, sx, sy, 150 * s * (o.k || 1), s);
    ctx.drawImage(tex, sx - tex.width / 2 * k, sy - (tex.height - 8 * MKST.S) * k, tex.width * k, tex.height * k);
}
// the dark under a stall: a wide soft pool, deepest between the trestles, leaning away from the lamps
function mkUnder(ctx, x, y, rw, s) { ctx.save(); ctx.translate(x, y + 3 * s); ctx.scale(rw * 1.22, 30 * s); ctx.fillStyle = rg(ctx, 0.05, 0, 0, 1, [[0, 'rgba(6,3,14,0.78)'], [0.5, 'rgba(8,4,18,0.52)'], [0.8, 'rgba(10,6,26,0.18)'], [1, 'rgba(10,6,26,0)']]); ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
// a lamp flame is never still: a slow breath, a quick shiver, now and then a draught bends it down
const mkFlame = (t, sd) => 0.90 + 0.10 * Math.sin(t * 2.3 + sd * 1.7) * Math.sin(t * 3.9 + sd) + 0.13 * fbm(t * 9, sd) - 0.30 * smooth(1 - Math.abs(((t * 0.9 + sd * 0.37) % 1.7) - 0.5) / 0.09);
// evening mist: long flat veils that drift, warmer where a lamp stands in them. y: the ground line on the picture; a: strength
function mkMist(ctx, t, y, a, o = {}) {
    a *= 1.45; const c = o.c || '206,190,206', n = o.n || 7, h = o.h || 74, sp = o.v || 18; ctx.save(); for (let i = 0; i < n; i++) { const r = k => hash(i * 7.3 + k + (o.seed || 0)), w = 300 + 380 * r(1), x = ((((r(2) * 1700 + t * sp * (0.6 + r(3)) * (i % 3 ? 1 : -0.7)) % 1700) + 1700) % 1700) - 310, yy = y + (r(4) - 0.55) * h * 1.3 + 7 * Math.sin(t * 0.8 + i * 2), k = a * (0.55 + 0.45 * Math.sin(t * 0.7 + i * 1.9)); ctx.save(); ctx.translate(x, yy); ctx.rotate(0.03 * Math.sin(i * 2.7)); ctx.scale(w, h * (0.35 + 0.4 * r(5))); ctx.fillStyle = rg(ctx, 0, 0, 0, 1, [[0, `rgba(${c},${0.42 * k})`], [0.5, `rgba(${c},${0.22 * k})`], [1, `rgba(${c},0)`]]); ctx.fillRect(-1, -1, 2, 2); ctx.restore(); } ctx.restore();
}
function mkStallLamp(ctx, cam, X, Y, Z, t, seed) { const [sx, sy, s] = mkPr(cam, X, Y, Z); const k = mkFlame(t, seed); glow(ctx, sx, sy + 40 * s, 210 * s, '#ff9c48', 0.13 * k); glow(ctx, sx, sy, 90 * s, '#ffb454', 0.34 * k); glow(ctx, sx, sy, 24 * s, '#ffe4a8', 0.9 * k); ctx.fillStyle = '#fff6d0'; ellipse(ctx, sx, sy, 4.4 * s, 6.4 * s); ctx.fill(); ink(ctx, Math.max(1, 1.2 * s), '#3a1c08'); line(ctx, [[sx, sy - 6 * s], [sx, sy - 22 * s]], Math.max(1, 1.2 * s), '#140a06'); }

// ---------------------------------------------------------------- smoke: puffs that rise, widen and thin, carried to the right
function mkSmoke(ctx, t, x, y, s, seed, o = {}) {
    const n = o.n || 9, T = o.T || 3.6;
    for (let i = n - 1; i >= 0; i--) {
        const u = (((t / T + i / n + hash(seed) ) % 1) + 1) % 1, k = Math.floor(t / T + i / n + hash(seed)), e = Math.pow(u, 0.85);
        const px = x + s * (e * (o.drift ?? 5.2) + 0.5 * Math.sin(u * 7 + i + seed) * u), py = y - s * (u * (o.rise ?? 3.4) - e * e * 0.8);
        const w = s * (0.7 + 3.0 * e), a = (o.a ?? 0.8) * smooth(u / 0.08) * (1 - smooth((u - 0.45) / 0.55));
        vapour(ctx, px, py, w * 1.25, w * 0.8, 0.35 + hash(seed + i + k) - 0.5, seed + i + k, 0.08 + 0.72 * u, a);
    }
}
// dark smoke drawn on its own layer and tinted, so it reads against the evening sky
function mkSmokeTint(ctx, list, t, tint, a = 1) {
    const L = pooled('mksmk', 540, 960), c = L.getContext('2d'); c.save(); c.scale(0.5, 0.5);
    for (const q of list) mkSmoke(c, t, q[0], q[1], q[2], q[3], q[4] || {});
    c.globalCompositeOperation = 'source-in'; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.drawImage(L, 0, 0, 540, 960, 0, 0, W, H); ctx.restore();
}

// ---------------------------------------------------------------- build once
function mkBuild() {
    if (MK.built) return;
    MK.sky = mkSkyPaint(); MK.far = mkFarPaint(); MK.end = mkEndPaint(); MK.wallL = mkWallPaint(-1); MK.wallR = mkWallPaint(1); MK.ground = mkGroundPaint();
    MK.built = true;
}
// sky, far town with smoke, the closing building, the two walls, the ground
function mkBackdrop(ctx, cam, t) {
    ctx.drawImage(MK.sky, -160 - cam.x * 0.02, cam.hy - 1100);
    { const p = mkPr(cam, MKFAR.X0, 6400, MKFAR.Z), k = p[2] / MKFAR.S;
        // chimney smoke (behind the far layer's tops: it starts at the mouths)
        const list = MKFAR.chim.map(([X, h, w], i) => { const q = mkPr(cam, X, h + 30, MKFAR.Z); return [q[0], q[1], w * q[2] * 1.5, i * 7 + 2, { T: 5.2 + (i % 3), a: 0.95, drift: 6.5 }]; }).filter(q => q[0] > -500 && q[0] < 1300);
        mkSmokeTint(ctx, list, t, '#6a4a68', 0.95);
        ctx.drawImage(MK.far, p[0], p[1], MK.far.width * k, MK.far.height * k); }
    { const p = mkPr(cam, MKEND.X0, MKEND.H, MK.z1), k = p[2] / MKEND.S; ctx.drawImage(MK.end, p[0], p[1], MK.end.width * k, MK.end.height * k); }
    mkGround(ctx, cam, MK.ground);
    mkWall(ctx, cam, MK.wallL, -1); mkWall(ctx, cam, MK.wallR, 1);
    { const list = []; MK.pots.forEach(([side, Z, Y], i) => { if (i % 2 || Z - cam.z < 500) return; const q = mkPr(cam, side < 0 ? MK.wl : MK.wr, Y, Z); if (q[0] > -600 && q[0] < 1300 && q[1] > -300) list.push([q[0], q[1], 30 * q[2], i * 5 + 1, { T: 3.4 + (i % 3) * 0.5, n: 6, a: 0.9, rise: 4.4 }]); });
        if (list.length) mkSmokeTint(ctx, list, t, '#8a7c9c', 0.5); }
}
// the far part of the market: stalls, lamps and little people between Z 1500 and 2500
function mkFarMarket(ctx, cam, t, m1) {
    const folk = (Z, seed, n) => { const g = mkPr(cam, 0, 0, Z), s = g[2]; for (let i = 0; i < n; i++) { const h = k => hash(seed * 9.7 + i * 3.3 + k), dir = h(1) < 0.5 ? -1 : 1, v = 60 + 50 * h(2), X = -370 + (((h(3) * 740 + dir * v * t) % 740) + 740) % 740; const q = mkPr(cam, X, 0, Z + (h(4) - 0.5) * 90); if (q[0] < -80 || q[0] > 1160) continue; ctx.fillStyle = 'rgba(8,4,16,0.4)'; ellipse(ctx, q[0], q[1], 24 * q[2], 5 * q[2]); ctx.fill(); mkWalker(ctx, q[0], q[1], mkPerson(seed * 100 + i), { H: (158 + 24 * h(5)) * q[2], dir, D: v * t * q[2], key: 1 }); } };
    folk(2700, 9, 9); folk(2500, 3, 11); mkMist(ctx, t, mkPr(cam, 0, 40, 2450)[1], 0.75, { h: 60, c: '226,176,150', seed: 3 });
    mkStall(ctx, cam, 'pots', -250, 2360); mkStall(ctx, cam, 'cloth', 200, 2300); mkStallLamp(ctx, cam, -170, 185, 2340, t, 4); mkStallLamp(ctx, cam, 130, 185, 2280, t, 5);
    folk(2150, 4, 11);
    if (m1) { mkStall(ctx, cam, 'veg', -340, 2190); mkStall(ctx, cam, 'fish', 330, 2140); mkStallLamp(ctx, cam, -250, 185, 2170, t, 6); mkStallLamp(ctx, cam, 252, 185, 2120, t, 7); folk(2060, 5, 5); mkCab(ctx, cam, t); }
    else { mkStall(ctx, cam, 'veg', -300, 1900); mkStall(ctx, cam, 'fish', 310, 1820); mkStallLamp(ctx, cam, -210, 185, 1880, t, 6); mkStallLamp(ctx, cam, 232, 185, 1800, t, 7); folk(1700, 5, 6); }
    const pr = (X, Y, Z) => mkPr(cam, X, Y, Z);
    for (const [X, Z, r] of [[-250, 1120, 260], [270, 1180, 260], [0, 1150, 300], [40, 720, 250]]) if (Z - cam.z > 200) lampPool(ctx, pr, X, Z, r, 0.2);
    for (const [X, Z, sd] of [[-345, 2250, 3], [355, 2050, 5], [-350, 1560, 8], [365, 1350, 9]]) { lampPool(ctx, pr, X, Z, 150, 0.34); gasLamp(ctx, pr, X, Z, t, { seed: sd, h: 320 }); }
}
// ---------------------------------------------------------------- interface: the plate behind other shots
function pcMarketPlate() {
    if (MK.plate) return MK.plate;
    mkBuild();
    const f0 = MK.f; MK.f = 1300;
    const c = mkCanvas(W, H), x = c.getContext('2d'), cam = { x: 0, y: 190, z: 640, hy: 900 };
    mkBackdrop(x, cam, 2.0); mkWet(x, cam, 2.0); mkFarMarket(x, cam, 2.0);
    mkStall(x, cam, 'meat', -330, 1420); mkStall(x, cam, 'toys', 330, 1500); mkStallLamp(x, cam, -250, 190, 1400, 2.0, 8); mkStallLamp(x, cam, 250, 190, 1480, 2.0, 9);
    // points of warm light that survive a blur: strings of little flames above the stalls
    const r = rngFrom(88); for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, Z = 1300 + r() * 1100, p = mkPr(cam, side * (130 + r() * 250), 190 + r() * 90, Z); glow(x, p[0], p[1], 50 * p[2] + 12, '#ffb454', 0.45); glow(x, p[0], p[1], 9 * p[2] + 3, '#fff0c0', 0.95); }
    // evening haze at the horizon
    x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, 0, 640, 0, 1300, [[0, 'rgba(180,110,90,0)'], [0.45, 'rgba(180,116,86,0.16)'], [1, 'rgba(120,80,80,0)']]); x.fillRect(0, 640, W, 660); x.globalCompositeOperation = 'source-over';
    MK.f = f0;
    return MK.plate = c;
}

// ============================================================================
// M1 · 3.9706 .. 5.7353 : the camera dollies and cranes down through the market toward the sweet stall
//   beat 0 (238) the market opens, two children run through with a hoop      beat 1 (265, clap) the chestnut pan is shaken: sparks
//   beat 2 (291) a hansom cab trots across, the horse tosses its head, rooks lift    beat 3 (318, clap) a penny lands in the chestnut man's palm
// ============================================================================
const MKT = { t0: PCD, t1: bt(4), clap1: bt(1), horse: bt(2), coin: bt(3) };
function mkCam(t) {
    const u = clamp((t - MKT.t0) / (MKT.t1 - MKT.t0)), e = 0.34 * u + 0.66 * smooth(u);
    return { x: lerp(-46, 58, smooth(Math.pow(u, 1.25))), y: lerp(252, 178, smooth(clamp(u * 1.14))), z: 40 + 520 * e, hy: lerp(846, 896, smooth(u)) };
}
// the long cold shadow of the low autumn sun: from the feet toward the camera and to the right
function mkShadow(ctx, cam, X, Z, halfW, len, a = 0.5) {
    const L = Math.min(len, Math.max(0, Z - cam.z - 90)); if (L < 10) return;
    const p0 = mkPr(cam, X - halfW, 0, Z), p1 = mkPr(cam, X + halfW, 0, Z), q1 = mkPr(cam, X + L * 0.62 + halfW * 0.5, 0, Z - L * 0.78), q0 = mkPr(cam, X + L * 0.62 - halfW * 0.5, 0, Z - L * 0.78);
    poly(ctx, [p0, p1, q1, q0]); ctx.fillStyle = lg(ctx, p0[0], p0[1], q0[0], q0[1], [[0, `rgba(10,10,38,${a})`], [0.6, `rgba(14,16,52,${a * 0.6})`], [1, 'rgba(14,16,52,0)']]); ctx.fill();
    ctx.fillStyle = `rgba(6,4,18,${a * 0.9})`; const c = mkPr(cam, X, 0, Z); ellipse(ctx, c[0], c[1], halfW * 1.25 * c[2], halfW * 0.28 * c[2]); ctx.fill();
}
// ---------------------------------------------------------------- rooks leaving the roofs when the horse comes
function mkRooks(ctx, cam, t) {
    for (let i = 0; i < 13; i++) {
        const u = t - (MKT.horse - 0.08 + 0.035 * i + 0.12 * hash(i)), side = i < 9 ? -1 : 1, X0 = side * (250 + 120 * hash(i + 3)), Y0 = 780 + 190 * hash(i + 5), Z = 2100 + 300 * hash(i + 7);
        const v = Math.max(0, u), p = mkPr(cam, X0 - side * (90 + 120 * hash(i + 1)) * v - 25 * v * v, Y0 + (230 + 190 * hash(i + 2)) * v - 30 * v * v, Z), s = p[2] * (22 + 10 * hash(i + 4)) * smooth(clamp(u / 0.2)), f = u > 0 ? Math.sin(u * (19 + 5 * hash(i)) + i * 2) : -0.8;
        if (u <= 0) continue;
        ctx.fillStyle = `rgba(22,16,40,${0.9 * smooth(clamp(u / 0.14))})`;
        for (const w of [-1, 1]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + w * s * 0.8, p[1] - s * (0.35 + 0.7 * f), p[0] + w * s * 1.55, p[1] - s * 0.85 * f); ctx.quadraticCurveTo(p[0] + w * s * 0.8, p[1] - s * 0.45 * f + s * 0.12, p[0], p[1] + s * 0.28); ctx.closePath(); ctx.fill(); }
        ellipse(ctx, p[0], p[1] + s * 0.06, s * 0.42, s * 0.24); ctx.fill();
    }
}
// ---------------------------------------------------------------- the coachman on his box, facing left. P(x, y): cab-local cm, s px per cm
function mkCoachman(ctx, P, s, t) {
    const lw = Math.max(1, 0.95 * s), jolt = 1.6 * Math.sin(t * 11) + 0.8 * Math.sin(t * 17 + 1), Q = (x, y) => P(x, y + jolt), shp = (pts, c, k = 0.3) => { smoothPath(ctx, pts.map(p => Q(p[0], p[1])), true, k); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw * 1.2); };
    const coat = lg(ctx, P(126, 260)[0], 0, P(176, 250)[0], 0, [[0, '#32415c'], [0.45, '#55688a'], [1, '#2a3148']]), rimC = 'rgba(255,196,128,0.85)';
    // the box: a raised seat with an iron rail and a footboard, standing on the back of the roof
    for (const x of [124, 164]) line(ctx, [P(x, 204), P(x - 3, 222)], 3.4 * s, '#120a0c');
    poly(ctx, [P(120, 220), P(176, 220), P(172, 236), P(124, 236)]); ctx.fillStyle = '#5a2a22'; ctx.fill(); ink(ctx, lw * 1.2); line(ctx, [P(124, 235), P(171, 235)], 1.6 * s, '#d8a850');
    line(ctx, [P(174, 234), P(182, 258), P(164, 262)], 2.2 * s, '#1a1014'); poly(ctx, [P(86, 212), P(112, 212), P(116, 220), P(90, 220)]); ctx.fillStyle = '#2a1812'; ctx.fill(); ink(ctx, lw); line(ctx, [P(112, 214), P(124, 224)], 3 * s, '#120a0c');
    // his legs: thigh forward from the seat, shin down to the footboard, a boot on it
    mkTube(ctx, [Q(150, 242), Q(122, 244), Q(104, 224)], [17 * s, 13 * s, 9 * s], '#4a4034', lw * 1.2); line(ctx, [Q(146, 249), Q(122, 251), Q(106, 232)], 1.6 * s, 'rgba(255,205,150,0.6)');
    poly(ctx, [Q(110, 226), Q(100, 227), Q(91, 216), Q(92, 211), Q(110, 213)]); ctx.fillStyle = '#1a0e0a'; ctx.fill(); ink(ctx, lw);
    // the far arm holds the whip upright
    mkTube(ctx, [Q(154, 272), Q(146, 254), Q(132, 262)], [11 * s, 9 * s, 7 * s], '#283248', lw);
    line(ctx, [Q(131, 262), Q(122, 300), Q(108, 340)], 1.8 * s, '#2a160a'); line(ctx, [Q(108, 340), Q(126, 344), Q(146, 330 + 5 * Math.sin(t * 7)), Q(152, 312 + 7 * Math.sin(t * 7 - 1))], 0.9 * s, '#e8c890');
    { const h = Q(131, 262); ellipse(ctx, h[0], h[1], 4.6 * s, 4.2 * s); ctx.fillStyle = '#3a2418'; ctx.fill(); ink(ctx, lw); }
    // the great coat and its cape
    shp([[137, 236], [134, 258], [137, 278], [147, 286], [161, 280], [169, 262], [172, 240], [162, 232]], coat, 0.35);
    shp([[131, 262], [137, 280], [146, 289], [158, 287], [172, 272], [176, 256], [163, 260], [150, 266]], '#46587a', 0.3);
    line(ctx, [Q(150, 287), Q(166, 278), Q(174, 262), Q(172, 242)], 1.8 * s, rimC); for (const y of [258, 248]) { const c = Q(140, y); ellipse(ctx, c[0], c[1], 1.8 * s, 1.8 * s); ctx.fillStyle = '#e8b860'; ctx.fill(); }
    // the red muffler
    shp([[135, 280], [150, 283], [152, 290], [138, 291]], '#a82e34', 0.4); shp([[150, 284], [166, 281 + 3 * Math.sin(t * 8)], [164, 274 + 3 * Math.sin(t * 8 - 0.6)], [151, 279]], '#8a2430', 0.3);
    // the head in profile: brow, nose, cheek; an eye with its white; moustache, a grizzled full beard; ear; hair
    const face = [[142, 312], [134, 310], [131.5, 304], [132.5, 301], [126.5, 296], [131.5, 294], [131, 290], [134, 285], [150, 286], [154, 298], [152, 310]];
    smoothPath(ctx, face.map(p => Q(p[0], p[1])), true, 0.22); ctx.fillStyle = lg(ctx, Q(128, 300)[0], 0, Q(156, 300)[0], 0, [[0, '#f0bc94'], [0.55, '#d99a72'], [1, '#8a5238']]); ctx.fill(); ink(ctx, lw);
    { const c = Q(137.5, 297); ellipse(ctx, c[0], c[1], 3.0 * s, 1.9 * s); ctx.fillStyle = '#f4e8da'; ctx.fill(); const i = Q(136.3, 297); ellipse(ctx, i[0], i[1], 1.5 * s, 1.8 * s); ctx.fillStyle = '#1a0c08'; ctx.fill(); line(ctx, [Q(134, 298.6), Q(138, 300), Q(141.5, 298.4)], Math.max(0.8, 0.9 * s), '#2a140c'); line(ctx, [Q(133.5, 303), Q(138, 304.6), Q(143, 302.4)], Math.max(1, 2.0 * s), '#5a4a40'); }
    { const c = Q(132, 292); ellipse(ctx, c[0] + 4 * s, c[1] - 1 * s, 2.6 * s, 2.0 * s); ctx.fillStyle = 'rgba(200,80,60,0.45)'; ctx.fill(); }
    shp([[132, 289], [137, 291], [143, 289], [149, 297], [154, 294], [155, 281], [148, 272], [138, 270], [131, 277], [130, 284]], '#8c8078', 0.45);
    for (let k = 0; k < 6; k++) line(ctx, [Q(135 + k * 3.4, 285 - k * 0.3), Q(134 + k * 3.6, 274 + (k % 2) * 2)], Math.max(0.6, 0.6 * s), k % 2 ? 'rgba(240,232,220,0.65)' : 'rgba(50,38,32,0.55)');
    shp([[129.5, 290], [136, 292.5], [143, 290], [146, 284], [137, 287], [131, 286]], '#6a5c52', 0.4);
    shp([[149, 312], [156, 308], [157, 290], [153, 286], [151, 298], [147, 306]], '#5a4a40', 0.35);
    { const c = Q(147.5, 297); ellipse(ctx, c[0], c[1], 2.8 * s, 4 * s); ctx.fillStyle = '#c8845e'; ctx.fill(); ink(ctx, lw * 0.8); }
    // the top hat: crown, band, a brim that shades the brow
    shp([[133, 312], [131, 336], [144, 339], [158, 335], [155, 311]], lg(ctx, P(131, 320)[0], 0, P(158, 320)[0], 0, [[0, '#2c2430'], [0.3, '#4a3e50'], [1, '#161018']]), 0.15);
    line(ctx, [Q(133, 315), Q(155, 314)], 4.2 * s, '#8a2a36'); line(ctx, [Q(124, 310), Q(142, 309), Q(163, 312)], 4.6 * s, '#1a121c'); line(ctx, [Q(156, 334), Q(154, 316)], 1.6 * s, rimC); line(ctx, [Q(126, 312), Q(142, 311.5), Q(161, 314)], 1.1 * s, 'rgba(255,200,140,0.6)');
    // the near arm and the reins gathered in his gloved fist, running to the bit
    const fist = Q(116, 258);
    line(ctx, [fist, P(70, 222), P(-20, 190), P(-140, 172), P(-260, 138)], 1.0 * s, 'rgba(44,20,8,0.95)');
    mkTube(ctx, [Q(150, 274), Q(138, 249), Q(119, 257)], [14 * s, 11 * s, 8 * s], '#3c4c6c', lw * 1.2); line(ctx, [Q(152, 268), Q(139, 243), Q(121, 251)], 1.5 * s, rimC);
    ellipse(ctx, fist[0], fist[1], 5.6 * s, 5.0 * s); ctx.fillStyle = '#6a3e20'; ctx.fill(); ink(ctx, lw); for (let k = -1; k <= 1; k++) line(ctx, [Q(112.5, 258 + k * 2.6), Q(117, 258.6 + k * 2.6)], Math.max(0.6, 0.6 * s), '#2a1408');
}
// ---------------------------------------------------------------- a bay horse in a hansom cab, facing left. (X, Z): the middle of the cab
function mkHorse(ctx, P, s, D, t) {
    // P(x, y): cm relative to the point under the horse's body; x negative = toward the head
    const L = 190, beta = 0.6, lw = Math.max(1, 0.9 * s), toss = Math.sin(Math.PI * clamp((t - MKT.horse + 0.07) / 0.36)) * 1.35;
    const legs = [[-52, 0.25, true, true], [58, 0.0, false, true], [-44, 0.75, true, false], [66, 0.5, false, false]];   // hip x, phase, front?, far? (a four-beat walk)
    const leg = ([hx, ph, front, far]) => {
        const c = D / L + ph, i = Math.floor(c), u = c - i, Pn = (i - ph) * L + beta * L / 2; let fx, lift = 0;
        if (u < beta) fx = Pn; else { const v = (u - beta) / (1 - beta); fx = Pn + L * smooth(v); lift = Math.sin(Math.PI * v); }
        const hoof = [hx - (fx - D), 7 + lift * 24], top = [hx + (front ? 2 : -4), front ? 92 : 98];
        const a = P(top[0], top[1]), b = P(hoof[0] + (front ? 0 : 3), hoof[1] + 9), J = mkIK(a, b, 47 * s, 50 * s, front ? 1 : -1);
        const col0 = far ? '#22100a' : '#4a2414', tube = [a, J[0], J[1]];
        if (lift > 0.05) { const k = front ? 1 : -0.6; J[0][0] -= k * lift * 10 * s; }
        mkTube(ctx, tube, [(front ? 17 : 23) * s, 9 * s, 6.5 * s], col0, lw);
        const h = P(hoof[0], hoof[1]), tilt = lift * (front ? -0.7 : -0.5);
        mkTube(ctx, [J[1], h], [6.5 * s, 7.5 * s], col0, lw); ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(tilt); poly(ctx, [[-4 * s, 0], [4 * s, 0], [6 * s, 7 * s], [-7 * s, 7 * s]]); ctx.fillStyle = '#140c0a'; ctx.fill(); ink(ctx, lw); ctx.restore();
    };
    const bob = Math.sin(D / L * TAU * 2) * 2.4, Q = (x, y) => P(x, y + bob);
    leg(legs[0]); leg(legs[1]);
    // tail
    { const w = 8 * Math.sin(t * 7); const T = [Q(74, 124), Q(96, 112 + w * 0.3), Q(108 + w, 80), Q(104 + w * 1.6, 52)]; mkTube(ctx, T, [10 * s, 19 * s, 14 * s, 3 * s], '#160a08', lw); }
    // barrel, chest and rump
    { const B = [Q(-66, 130), Q(-30, 124), Q(6, 116), Q(40, 122), Q(66, 134), Q(82, 118), Q(78, 90), Q(58, 76), Q(20, 68), Q(-30, 70), Q(-62, 80), Q(-76, 100)]; smoothPath(ctx, B, true, 0.5); const a = Q(-40, 132), b = Q(10, 64); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#a05a30'], [0.35, '#6a3418'], [1, '#2a1008']]); ctx.fill(); ink(ctx, lw * 1.2);
        line(ctx, [Q(-52, 108), Q(-30, 92), Q(-34, 76)], lw, 'rgba(30,10,4,0.55)'); line(ctx, [Q(50, 118), Q(66, 100), Q(56, 82)], lw, 'rgba(30,10,4,0.55)'); line(ctx, [Q(-50, 132), Q(-20, 125), Q(16, 120)], lw * 2, 'rgba(255,196,130,0.35)'); }
    // neck and head (tossing on the beat)
    { const hx = -118 + 10 * toss, hy = 158 + 30 * toss + Math.sin(D / L * TAU * 2 - 0.8) * 3, N = [Q(-72, 98), Q(-56, 134), Q(-82, 156 + 14 * toss), Q(hx + 18, hy + 22), Q(hx, hy + 8), Q(hx + 14, hy - 12), Q(-92, 128 + 10 * toss), Q(-80, 108)];
        smoothPath(ctx, N, true, 0.4); ctx.fillStyle = lg(ctx, Q(-60, 160)[0], Q(-60, 160)[1], Q(-90, 100)[0], Q(-90, 100)[1], [[0, '#94522a'], [1, '#3a1a0c']]); ctx.fill(); ink(ctx, lw * 1.2);
        const H = [Q(hx + 16, hy + 22), Q(hx - 2, hy + 20), Q(hx - 22, hy - 4 - 6 * toss), Q(hx - 38, hy - 22 - 16 * toss), Q(hx - 30, hy - 33 - 16 * toss), Q(hx - 16, hy - 26 - 10 * toss), Q(hx + 6, hy - 14), Q(hx + 20, hy)]; smoothPath(ctx, H, true, 0.45); ctx.fillStyle = lg(ctx, Q(hx, hy + 20)[0], Q(hx, hy + 20)[1], Q(hx - 30, hy - 30)[0], Q(hx - 30, hy - 30)[1], [[0, '#8a4a24'], [0.75, '#4a2210'], [1, '#2a140c']]); ctx.fill(); ink(ctx, lw * 1.2);
        for (const [dx, k] of [[10, 0], [2, 1]]) { poly(ctx, [Q(hx + dx - 2, hy + 19), Q(hx + dx + 1, hy + 36 - k * 3), Q(hx + dx + 7, hy + 21)]); ctx.fillStyle = k ? '#7a3e1e' : '#3a1a0c'; ctx.fill(); ink(ctx, lw); }
        const e = Q(hx - 3, hy + 6); ellipse(ctx, e[0], e[1], 2.6 * s, 2.2 * s); ctx.fillStyle = '#120806'; ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.9)'; ellipse(ctx, e[0] - s, e[1] - s, 0.8 * s, 0.8 * s); ctx.fill(); const n = Q(hx - 31, hy - 24 - 16 * toss); ellipse(ctx, n[0], n[1], 2 * s, 2.8 * s, 0.5); ctx.fillStyle = '#1a0a06'; ctx.fill();
        // mane
        for (let i = 0; i < 9; i++) { const k = i / 8, a = Q(lerp(hx + 14, -52, k), lerp(hy + 26, 134, k) + 8 * Math.sin(Math.PI * k)), w = 6 * Math.sin(t * 9 + i) + 9; mkTube(ctx, [a, [a[0] + w * s, a[1] + (6 + 4 * toss) * s], [a[0] + w * 1.7 * s, a[1] + 17 * s]], [7 * s, 5 * s, 1], '#180c0a', 0); }
        // bridle, collar and the rein
        line(ctx, [Q(hx - 24, hy - 26 - 14 * toss), Q(hx - 6, hy - 8), Q(hx + 10, hy + 18)], lw * 2, '#140a06'); line(ctx, [Q(hx - 26, hy - 6 - 8 * toss), Q(hx - 14, hy - 28 - 12 * toss)], lw * 2, '#140a06'); const r = Q(hx - 25, hy - 25 - 15 * toss); ellipse(ctx, r[0], r[1], 2.4 * s, 2.4 * s); ctx.strokeStyle = '#e8c87a'; ctx.lineWidth = lw * 1.4; ctx.stroke();
        line(ctx, [Q(-52, 138), Q(-70, 118), Q(-72, 92)], 9 * s, '#140a08'); line(ctx, [Q(-54, 136), Q(-70, 118), Q(-71, 96)], 2 * s, '#d8a850');
        // the snort: a cloud from the nostrils on the beat
        const bu = (t - MKT.horse - 0.08) / 0.7; if (bu > 0 && bu < 1) breath(ctx, n[0] - 2 * s, n[1] + 3 * s, 9 * s, bu, 3, -1, 0.55, -0.6); }
    leg(legs[2]); leg(legs[3]);
}
const MKCABV = 180;
function mkCab(ctx, cam, t) {
    const X = 4 - MKCABV * (t - MKT.t0), Z = 1960, D = MKCABV * (t - MKT.t0) + 40, g = mkPr(cam, X, 0, Z), s = g[2]; if (g[0] > 1500 || g[0] < -500) return;
    const P = (x, y) => [g[0] + x * s, g[1] - y * s], lw = Math.max(1, 0.9 * s);
    mkShadow(ctx, cam, X - 130, Z, 70, 260, 0.45); mkShadow(ctx, cam, X + 60, Z, 80, 320, 0.45);
    { const c = P(-40, 170); glow(ctx, c[0], c[1], 300 * s, '#ffc488', 0.34); }
    const wheel = (cx, cy, R, far) => { const c = P(cx, cy), a0 = -D / R; ctx.save(); ctx.translate(c[0], c[1]); ctx.strokeStyle = far ? '#1a0e0a' : '#2a140c'; ctx.lineWidth = 7 * s; ellipse(ctx, 0, 0, R * s, R * s); ctx.stroke(); ctx.strokeStyle = far ? '#3a1a12' : '#8a2830'; ctx.lineWidth = 3.4 * s; ellipse(ctx, 0, 0, (R - 4) * s, (R - 4) * s); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; line(ctx, [[0, 0], [Math.cos(a) * (R - 4) * s, Math.sin(a) * (R - 4) * s]], 2.6 * s, far ? '#3a1a12' : '#a8404c'); } ctx.fillStyle = '#c89a4a'; ellipse(ctx, 0, 0, 7 * s, 7 * s); ctx.fill(); ink(ctx, lw); ctx.strokeStyle = 'rgba(255,200,130,0.55)'; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.arc(0, 0, (R + 2.6) * s, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke(); ctx.restore(); };
    wheel(96, 72, 72, true);
    // shafts and horse
    line(ctx, [P(20, 98), P(-70, 100), P(-160, 112)], 6 * s, '#24120a');
    mkHorse(ctx, (x, y) => P(x - 118, y), s, D, t);
    line(ctx, [P(16, 90), P(-90, 94), P(-190, 102)], 6 * s, '#3a1e10'); line(ctx, [P(16, 92), P(-90, 96), P(-190, 104)], 1.6 * s, '#d8a850');
    // the cab body: black lacquer with a burgundy panel, a lamp, the passenger's window
    { const B = [P(4, 78), P(2, 176), P(14, 204), P(128, 208), P(150, 192), P(152, 120), P(136, 86), P(104, 72), P(40, 66)]; smoothPath(ctx, B, true, 0.18); ctx.fillStyle = lg(ctx, P(0, 210)[0], P(0, 210)[1], P(150, 60)[0], P(150, 60)[1], [[0, '#4a3038'], [0.35, '#241419'], [1, '#0e0609']]); ctx.fill(); ink(ctx, lw * 1.4);
        smoothPath(ctx, [P(14, 126), P(12, 84), P(44, 74), P(102, 80), P(138, 104), P(142, 126)], true, 0.15); ctx.fillStyle = '#5e1a26'; ctx.fill(); ink(ctx, lw); line(ctx, [P(18, 120), P(136, 120)], 1.6 * s, '#d8a850');
        poly(ctx, [P(26, 134), P(26, 190), P(94, 194), P(100, 134)]); ctx.fillStyle = lg(ctx, P(26, 190)[0], P(26, 190)[1], P(100, 134)[0], P(100, 134)[1], [[0, '#d89450'], [0.5, '#8a4a22'], [1, '#2a1610']]); ctx.fill(); ink(ctx, lw * 1.2);
        // the passenger: a dark profile behind the glass
        { const h = P(70, 168); ctx.fillStyle = 'rgba(24,8,8,0.9)'; ellipse(ctx, h[0], h[1], 9 * s, 11 * s); ctx.fill(); smoothPath(ctx, [P(54, 136), P(60, 154), P(78, 156), P(90, 136)], true, 0.4); ctx.fill(); poly(ctx, [P(60, 176), P(61, 192), P(79, 193), P(80, 177)]); ctx.fill(); line(ctx, [P(56, 176), P(84, 177)], 2.4 * s, 'rgba(24,8,8,0.9)'); }
        line(ctx, [P(8, 204), P(70, 212), P(140, 206)], 3 * s, '#c89a70'); line(ctx, [P(14, 207), P(128, 211), P(150, 193), P(152, 122)], 2.2 * s, 'rgba(255,200,134,0.85)'); const l = P(8, 150); glow(ctx, l[0], l[1], 52 * s, '#ffb454', 0.55); poly(ctx, [P(2, 160), P(14, 160), P(12, 138), P(4, 138)]); ctx.fillStyle = '#ffe4a0'; ctx.fill(); ink(ctx, lw * 1.2); }
    mkCoachman(ctx, P, s, t);
    wheel(78, 72, 72, false);
}
// ---------------------------------------------------------------- the draper's rail: lengths of cloth that lift and fall in the wind
function mkDrapes(ctx, cam, t, X, Z) {
    const g = mkPr(cam, X, 0, Z), s = g[2]; if (g[0] < -300 || g[0] > 1400) return; const P = (x, y) => [g[0] + x * s, g[1] - y * s], lw = Math.max(1, 0.9 * s);
    mkShadow(ctx, cam, X, Z, 70, 200, 0.4);
    for (const e of [-78, 78]) mkTube(ctx, [P(e, 0), P(e, 238)], [8 * s, 6 * s], '#2a160c', lw); line(ctx, [P(-84, 232), P(84, 232)], 6 * s, '#4a2a16');
    const C = [['#8a2432', '#c2525c', '#3a0a12'], ['#c89a3c', '#eccb74', '#6a4a10'], ['#2e4a6a', '#5a7ea6', '#101c2c'], ['#47604a', '#7a9678', '#18261a'], ['#d8ccb4', '#f6eed8', '#8a7e66']];
    for (let i = 0; i < 5; i++) {
        const c = C[i], x0 = -70 + i * 29, w = 30, len = 116 + 34 * hash(i + 2), N = 9, L = [], R = [];
        for (let k = 0; k <= N; k++) { const v = k / N, wv = Math.sin(t * 5.2 - v * 4.2 + i * 1.3) * 13 * v * v + 16 * v * v * (0.5 + 0.5 * Math.sin(t * 2.3 + i * 0.7)), y = 232 - len * v + 6 * v * v * Math.sin(t * 5.2 - v * 3 + i); L.push(P(x0 + wv, y)); R.push(P(x0 + w * (1 + 0.12 * Math.sin(v * 7 + t * 3 + i)) + wv * 1.08, y - 3 * v * Math.sin(t * 4 + i))); }
        smoothPath(ctx, L.concat(R.slice().reverse()), true, 0.3); ctx.fillStyle = lg(ctx, L[5][0], 0, R[5][0], 0, [[0, c[2]], [0.3, c[1]], [0.55, c[0]], [0.8, c[1]], [1, c[2]]]); ctx.fill(); ink(ctx, lw);
        for (const u of [0.3, 0.68]) line(ctx, L.map((p, k) => v2(p, R[k], u + 0.08 * Math.sin(k * 0.9 + t * 4 + i))), lw * 1.3, col(c[2], 0.6));
        line(ctx, [v2(L[N - 1], L[N - 2], 0.5), v2(R[N - 1], R[N - 2], 0.5)], 2.4 * s, col('#f0d890', 0.7));
    }
}
// ---------------------------------------------------------------- two traders in talk beside the greengrocer's
const MKM = [mkPerson(5, 'm'), mkPerson(12, 'w'), mkPerson(21, 'm')];
function mkBarrow(ctx, cam, X, Z) {
    const g = mkPr(cam, X, 0, Z), s = g[2]; if (g[0] < -300 || g[0] > 1400) return; const P = (x, y) => [g[0] + x * s, g[1] - y * s], lw = Math.max(1, 0.8 * s);
    mkShadow(ctx, cam, X, Z, 46, 150, 0.4); for (const x of [30, 40]) mkTube(ctx, [P(x, 50), P(x + 2, 0)], [5 * s, 4 * s], '#2a160c', lw);
    { const c = P(-24, 22), R = 21 * s; ctx.strokeStyle = '#1c0e08'; ctx.lineWidth = 5 * s; ellipse(ctx, c[0], c[1], R, R); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; line(ctx, [c, [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], 2 * s, '#6a4022'); } ellipse(ctx, c[0], c[1], 3.6 * s, 3.6 * s); ctx.fillStyle = '#b8863c'; ctx.fill(); }
    for (let i = 0; i < 17; i++) { const x = -38 + (i % 7) * 12 + (i > 6 ? 6 : 0) + (i > 12 ? 6 : 0), y = 63 + (i > 6 ? 8 : 0) + (i > 12 ? 7 : 0), c = P(x, y), r = 7 * s; ctx.fillStyle = rg(ctx, c[0] - r * 0.3, c[1] - r * 0.5, 1, r * 1.5, [[0, '#dcec9c'], [0.4, i % 3 ? '#7ea444' : '#a8b860'], [1, '#2e4a16']]); ellipse(ctx, c[0], c[1], r, r * 0.92); ctx.fill(); ink(ctx, lw * 0.8); line(ctx, [[c[0] - r * 0.5, c[1] + r * 0.2], [c[0], c[1] - r * 0.5], [c[0] + r * 0.4, c[1] + r * 0.1]], lw * 0.6, 'rgba(40,70,16,0.6)'); }
    poly(ctx, [P(-52, 62), P(52, 62), P(45, 40), P(-45, 40)]); ctx.fillStyle = lg(ctx, P(-52, 0)[0], 0, P(52, 0)[0], 0, [[0, '#4a2a16'], [0.6, '#8a5c32'], [1, '#b88850']]); ctx.fill(); ink(ctx, lw * 1.3); for (const y of [55, 47]) line(ctx, [P(-49, y), P(49, y)], lw, 'rgba(30,14,4,0.7)'); line(ctx, [P(46, 56), P(70, 64)], 4 * s, '#4a2a16');
}
function mkMerchants(ctx, cam, t) {
    const one = (X, Z, P, dir, o) => { const g = mkPr(cam, X, 0, Z); if (g[0] < -360 || g[0] > 1400) return null; mkShadow(ctx, cam, X, Z, 22, 190, 0.42); return mkWalker(ctx, g[0], g[1], P, Object.assign({ stand: true, dir, H: 170 * P.hm * g[2], key: -dir }, o)); };
    const q = t - MKT.t0, up = smooth(clamp((q - 0.1) / 0.3)) - 0.6 * smooth(clamp((q - 0.95) / 0.35));
    // the greengrocer holds up a cabbage and praises it; the buyer shakes her head, then nods
    const a = one(-222, 1105, MKM[0], 1, { arm0: [0.5 + 0.85 * up, 1.2 + 1.05 * up], arm1: [-0.15 + 0.1 * Math.sin(t * 4), 0.6 + 0.35 * Math.sin(t * 4.6)], lean: 0.03 * Math.sin(t * 3.1), mouth: Math.max(0, Math.sin(t * 13)) * (q < 1 ? 1 : 0.2), sway: 0.008 * Math.sin(t * 2.6) });
    if (a) { const g = mkPr(cam, -222, 0, 1105), H = 170 * MKM[0].hm * g[2], sh = [a.chest[0], a.chest[1] + H * 0.012], a1 = 0.5 + 0.85 * up, a2 = 1.2 + 1.05 * up, wr = [sh[0] + Math.sin(a1) * H * 0.165 + Math.sin(a2) * H * 0.19, sh[1] + Math.cos(a1) * H * 0.165 + Math.cos(a2) * H * 0.19], R = H * 0.052;
        ctx.fillStyle = rg(ctx, wr[0] - R * 0.3, wr[1] - R * 0.9, 1, R * 1.6, [[0, '#d8ec98'], [0.4, '#7ea444'], [1, '#2e4a16']]); ellipse(ctx, wr[0], wr[1] - R * 0.55, R, R * 0.94); ctx.fill(); ink(ctx, Math.max(1, H * 0.006)); for (const k of [-0.5, 0.1, 0.6]) line(ctx, [[wr[0] + k * R, wr[1] + R * 0.2], [wr[0] + k * R * 0.4, wr[1] - R * 0.7], [wr[0] - k * R * 0.3, wr[1] - R * 1.3]], Math.max(0.8, H * 0.004), 'rgba(40,70,16,0.7)'); ctx.fillStyle = MKM[0].skin[0]; ellipse(ctx, wr[0] + R * 0.1, wr[1] + R * 0.28, R * 0.62, R * 0.3, -0.2); ctx.fill(); ink(ctx, Math.max(0.8, H * 0.004)); }
    one(-126, 1100, MKM[1], -1, { arm1: [0.2, 1.5 + 0.12 * Math.sin(t * 2.4)], lean: -0.05 + 0.09 * smooth(clamp((q - 0.9) / 0.3)), mouth: Math.max(0, Math.sin(t * 11 + 2)) * (q > 0.9 ? 1 : 0), sway: -0.012 * smooth(clamp((q - 0.45) / 0.5)) });
}
// passers-by crossing at several depths, both ways, none in step
function mkCrossers(ctx, cam, t, list) {
    for (const [X0, Z, dir, v, seed, kind, hk] of list) {
        const q = t - MKT.t0 + 4, X = X0 + dir * v * (t - MKT.t0), g = mkPr(cam, X, 0, Z); if (g[0] < -200 || g[0] > 1280) continue;
        const P = mkPerson(seed, kind); mkShadow(ctx, cam, X, Z, 20, 200, 0.4); mkWalker(ctx, g[0], g[1], P, { dir, H: (hk || 170) * P.hm * g[2], D: v * q * g[2], key: dir > 0 ? -1 : 1 });
    }
}
// ============================================================================
// THE SELLER AT THE CUT: the same man as painter B's reveal (M2). His torso, sleeves and forearms are copied from pc_merchant.js
// (B's drawing, renamed mkB*), at B's proportions, so that costume and size do not change across the cut.
// ============================================================================
const MKBHS = 0.66, MKBKS = 0.86;
const MKBSH = ['#d8cdb6', '#f6eeda', '#6e6478'];                                                        // shirt: base, lit, cool shade
const MKBLDIR = [0.62, -0.72];
const MKBLT = { x: 0.6, rim: '#ffbe70', rimK: 1.05, amb: '#241422', sh: 1.12, glint: '#ffdca0' };    // the warm lantern, upper right
function mkBFrameOf(B) {
    const c = Math.cos(B.tilt), s = Math.sin(B.tilt);
    return (x, y) => { const h = clamp((-170 - y) / 420, -0.4, 1.15), X = x * (1 + 0.018 * B.br * h) + B.tw * 36 * h, dy = y + 170 - 7 * B.br * h; return [B.x + X * c - dy * s, -170 + B.y * clamp(0.35 + h, 0, 1) + X * s + dy * c]; };
}
const mkBShoulder = (B, F, side) => F(side * 204, -482 - (side < 0 ? B.shL : B.shR));
function mkBShirt(ctx, B, F) {
    const L = B.shL, R = B.shR;
    const P = [F(-70, -596), F(-138, -572 - L * 0.55), F(-214, -550 - L), F(-254, -504 - L), F(-240, -430 - L * 0.6), F(-212, -372 - L * 0.2), F(-196, -290), F(-180, -180), F(-186, -30), F(186, -30), F(180, -180), F(196, -290), F(212, -372 - R * 0.2), F(240, -430 - R * 0.6), F(254, -504 - R), F(214, -550 - R), F(138, -572 - R * 0.55), F(70, -596), F(0, -606)];
    const path = () => smoothPath(ctx, P, true, 0.42);
    path(); ctx.fillStyle = lg(ctx, B.x - 260, -480, B.x + 260, -520, [[0, cm(MKBSH[0], MKBSH[2], 0.9)], [0.3, cm(MKBSH[0], MKBSH[2], 0.45)], [0.62, MKBSH[0]], [1, MKBSH[1]]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round'; ctx.strokeStyle = col(MKBSH[2], 0.55); ctx.lineWidth = 5;
    for (const s of [-1, 1]) for (const [a, b, c] of [[[s * 150, -560], [s * 190, -505], [s * 232, -488]], [[s * 214, -420], [s * 188, -396], [s * 168, -360]]]) { const p = F(...a), q = F(...b), r = F(...c); ctx.beginPath(); ctx.moveTo(...p); ctx.quadraticCurveTo(...q, ...r); ctx.stroke(); }
    ctx.restore(); path(); ink(ctx, 3.4);
}
function mkBNeck(ctx, B, F, hx, hy, roll) {
    const S = SKD.billy, c = Math.cos(roll), s = Math.sin(roll), pv = 170 * MKBHS, Hp = (x, y) => [hx + x * c - (y - pv) * s, hy + pv + x * s + (y - pv) * c];
    const a = Hp(-62, 66), b = Hp(62, 66), br = F(68, -574), bl = F(-68, -574);
    ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo(a[0] - 2, a[1] + 56, bl[0] + 4, bl[1] - 40, ...bl); ctx.lineTo(...br); ctx.bezierCurveTo(br[0] - 4, br[1] - 40, b[0] + 2, b[1] + 56, ...b); ctx.closePath();
    ctx.fillStyle = lg(ctx, hx - 70, 0, hx + 70, 0, [[0, cm(S.base, S.dark, 0.55)], [0.45, cm(S.base, S.dark, 0.16)], [1, cm(S.base, S.light, 0.35)]]); ctx.fill(); ink(ctx, 3, cm(S.dark, '#140705', 0.7));
    const ch = Hp(0, 143); ctx.fillStyle = rg(ctx, ch[0], ch[1], 10, 84, [[0, col(S.dark, 0.7)], [1, col(S.dark, 0)]]); ctx.fillRect(ch[0] - 84, ch[1] - 40, 168, 110);
}
function mkBVest(ctx, B, F, t) {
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
function mkBApron(ctx, B, F, t) {
    const c = PCBC.apron, sw = B.apr || 0;
    const skirt = () => { ctx.beginPath(); ctx.moveTo(...F(-188, -224)); ctx.quadraticCurveTo(...F(0, -206), ...F(188, -224)); ctx.bezierCurveTo(...F(202, -150), ...F(212 + sw, -70), ...F(214 + sw, 10)); ctx.lineTo(...F(-214 + sw, 10)); ctx.bezierCurveTo(...F(-212 + sw, -70), ...F(-202, -150), ...F(-188, -224)); ctx.closePath(); };
    skirt(); ctx.fillStyle = lg(ctx, B.x - 210, -150, B.x + 210, -190, [[0, cm(c[0], MKBSH[2], 0.85)], [0.3, cm(c[0], c[2], 0.45)], [0.65, c[0]], [1, c[1]]]); ctx.fill();
    ctx.save(); skirt(); ctx.clip(); ctx.lineCap = 'round';
    for (const x of [-132, -68, 14, 84, 146]) { ctx.strokeStyle = col(c[2], 0.6); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(...F(x * 0.82, -214)); ctx.quadraticCurveTo(...F(x + sw * 0.4, -130), ...F(x * 1.1 + sw, 0)); ctx.stroke(); ctx.strokeStyle = col('#fff8e4', 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...F(x * 0.82 + 11, -214)); ctx.quadraticCurveTo(...F(x + sw * 0.4 + 12, -130), ...F(x * 1.1 + sw + 14, 0)); ctx.stroke(); }
    const r = rngFrom(33); for (let i = 0; i < 60; i++) { const p = F(-170 + r() * 340, -200 + r() * 150); ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,248,0.5)' : 'rgba(150,100,60,0.22)'; ellipse(ctx, p[0], p[1], 1 + r() * 4, 1 + r() * 3); ctx.fill(); }
    // the pocket, with the neck of a paper cone in it
    ctx.beginPath(); ctx.moveTo(...F(54, -176)); ctx.quadraticCurveTo(...F(100, -168), ...F(150, -180)); ctx.lineTo(...F(146, -100)); ctx.quadraticCurveTo(...F(100, -86), ...F(58, -98)); ctx.closePath(); ctx.fillStyle = col(c[2], 0.20); ctx.fill(); ink(ctx, 2, '#6a5a40', 0.8);
    ctx.restore(); skirt(); ink(ctx, 3.2);
    // waistband, knot and the two ends of the strings
    ctx.beginPath(); ctx.moveTo(...F(-190, -240)); ctx.quadraticCurveTo(...F(0, -222), ...F(190, -240)); ctx.lineTo(...F(189, -214)); ctx.quadraticCurveTo(...F(0, -196), ...F(-189, -214)); ctx.closePath(); ctx.fillStyle = lg(ctx, B.x - 190, 0, B.x + 190, 0, [[0, cm(c[2], MKBSH[2], 0.6)], [0.6, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3);
    const k = F(-104, -218), ks = sw * 1.6;
    for (const [dx, len, w] of [[-20, 84, 15], [16, 106, 14]]) { ctx.beginPath(); ctx.moveTo(k[0] - w / 2, k[1]); ctx.quadraticCurveTo(k[0] + dx * 0.5 - w, k[1] + len * 0.55, k[0] + dx + ks - w * 0.7, k[1] + len); ctx.lineTo(k[0] + dx + ks + w * 0.7, k[1] + len - 6); ctx.quadraticCurveTo(k[0] + dx * 0.5 + w * 0.4, k[1] + len * 0.5, k[0] + w / 2, k[1]); ctx.closePath(); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 2.6); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k[0], k[1]); ctx.bezierCurveTo(k[0] + s * 22, k[1] - 24, k[0] + s * 42 + ks * 0.3, k[1] - 6, k[0] + s * 34 + ks * 0.3, k[1] + 9); ctx.quadraticCurveTo(k[0] + s * 18, k[1] + 12, k[0], k[1]); ctx.fillStyle = s > 0 ? c[1] : c[0]; ctx.fill(); ink(ctx, 2.6); }
    ctx.fillStyle = c[0]; ellipse(ctx, k[0], k[1], 13, 12); ctx.fill(); ink(ctx, 2.6);
}
function mkBCravat(ctx, B, F, hx) {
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
function mkBArmE(S, E, H, side, ez = 0) {
    const sz = 1 + H.z / 2200, armA = Math.atan2(H.y - E[1], H.x - E[0]), len = Math.hypot(H.x - E[0], H.y - E[1]), s = MKBKS * sz;
    const G = KH.hand({ x: H.x, y: H.y, s, a: H.a, roll: H.roll, pitch: H.pitch, h: H.h, K: 'm', p: H.p, arm: { a: armA, len: Math.max(30, len / s + 6), w: 1.24 } });
    return { S, E, ez, W: [H.x, H.y], G, s, side, len, armA };
}
function mkBUpper(ctx, A, f) {
    const { S, E, side } = A, ez = 1 + A.ez / 2600, dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], n = [-u[1], u[0]];
    const bow = side * (n[0] * side > 0 ? 10 : -10), r = [[0.0, 57], [0.22, 58], [0.55, 51], [0.82, 49 * ez], [1.0, 53 * ez]];
    const P = (q, k) => { const b = Math.sin(Math.PI * q) * bow; return [S[0] + dx * q + n[0] * (k + b), S[1] + dy * q + n[1] * (k + b)]; };
    const L1 = r.map(([q, w]) => P(q, w)), R1 = r.map(([q, w]) => P(q, -w)), a0 = Math.atan2(n[1], n[0]), at = a => [S[0] + Math.cos(a) * 57, S[1] + Math.sin(a) * 57], cap = [];
    for (let i = 7; i >= 1; i--) cap.push(at(a0 + Math.PI * i / 8));
    const elb = []; for (let i = 1; i <= 7; i++) { const th = Math.PI * i / 8, w = 50 * ez; elb.push([E[0] + n[0] * Math.cos(th) * w + u[0] * Math.sin(th) * w * 0.86, E[1] + n[1] * Math.cos(th) * w + u[1] * Math.sin(th) * w * 0.86]); }
    const path = () => { smoothPath(ctx, R1.slice().reverse().concat(cap, L1, elb), true, 0.42); };
    // lit side
    const lit = n[0] * MKBLDIR[0] + n[1] * MKBLDIR[1] > 0 ? 1 : -1, c0 = P(0.5, 64 * lit), c1 = P(0.5, -64 * lit);
    path(); ctx.fillStyle = lg(ctx, c0[0], c0[1], c1[0], c1[1], [[0, MKBSH[1]], [0.34, MKBSH[0]], [0.62, cm(MKBSH[0], MKBSH[2], 0.30)], [0.70, cm(MKBSH[0], MKBSH[2], 0.66)], [1, cm(MKBSH[0], MKBSH[2], 0.9)]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    // gathers at the inner elbow and pulls from the armhole
    for (const [q, k, q2, k2, w] of [[0.60, 52, 0.76, 6, 7], [0.70, -54, 0.84, -2, 6], [0.86, 50, 0.93, -12, 8], [0.93, -48, 0.99, 6, 6], [0.16, -60, 0.40, -20, 6], [0.10, 30, 0.34, -16, 5]]) {
        const a = P(q, k * lit), b = P(q2, k2 * lit), m = P((q + q2) / 2 + 0.05, (k + k2) / 2 * lit);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.strokeStyle = col(MKBSH[2], 0.62); ctx.lineWidth = w; ctx.stroke();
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
function mkBForeEnd(ctx, A, opts = {}) {
    const { E, W, side } = A, dx = W[0] - E[0], dy = W[1] - E[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], n = [-u[1], u[0]];
    // dark hairs on a working man's forearm
    if (L > 150 && !opts.noHair) { const r = rngFrom(side > 0 ? 91 : 93); ctx.lineCap = 'round'; ctx.strokeStyle = col('#3a1c0c', 0.30); ctx.lineWidth = 1.4;
        for (let i = 0; i < 40; i++) { const q = 84 + r() * (L - 140), k = (r() - 0.5) * 56, x = E[0] + u[0] * q + n[0] * k, y = E[1] + u[1] * q + n[1] * k, l = 6 + r() * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + u[0] * l * 0.6 + n[0] * 3, y + u[1] * l * 0.6 + n[1] * 3, x + u[0] * l + n[0] * (k > 0 ? 5 : -5), y + u[1] * l + n[1] * (k > 0 ? 5 : -5)); ctx.stroke(); } }
    mkBCuff(ctx, E, u, n, Math.min(L * 0.24, 46), side, A.S);
}
function mkBCuff(ctx, E, u, n, len, side, S) {
    const v0 = S ? [S[0] - E[0], S[1] - E[1]] : [-u[0], -u[1]], vl = Math.hypot(v0[0], v0[1]) || 1, v = [v0[0] / vl, v0[1] / vl], vn = [-v[1], v[0]];
    const A = (d, k) => [E[0] + v[0] * d + vn[0] * k, E[1] + v[1] * d + vn[1] * k], F = (d, k) => [E[0] + u[0] * d + n[0] * k, E[1] + u[1] * d + n[1] * k], q1 = 18 + len, RU = 52, RF = 49;
    const ball = () => { ctx.beginPath(); ctx.arc(E[0], E[1], RU, 0, TAU); };
    const up = () => { ctx.beginPath(); ctx.moveTo(...A(0, RU)); ctx.lineTo(...A(52, RU + 1)); ctx.lineTo(...A(52, -RU - 1)); ctx.lineTo(...A(0, -RU)); ctx.closePath(); };
    const fore = () => { ctx.beginPath(); ctx.moveTo(...F(0, RF)); ctx.quadraticCurveTo(...F(q1 * 0.5, RF + 4), ...F(q1, RF - 4)); ctx.quadraticCurveTo(...F(q1 + 12, 0), ...F(q1 - 2, -RF + 5)); ctx.quadraticCurveTo(...F(q1 * 0.5, -RF - 4), ...F(0, -RF)); ctx.closePath(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = 6.6;
    ball(); ctx.stroke(); fore(); ctx.stroke();
    for (const k of [RU, -RU]) { ctx.beginPath(); ctx.moveTo(...A(0, k)); ctx.lineTo(...A(52, k * 1.02)); ctx.stroke(); }
    const lit = (n[0] * MKBLDIR[0] + n[1] * MKBLDIR[1]) > 0 ? 1 : -1, P = (q, k) => [E[0] + u[0] * q + n[0] * k * lit, E[1] + u[1] * q + n[1] * k * lit];
    const g = lg(ctx, ...P(len * 0.4, 56), ...P(len * 0.4, -56), [[0, MKBSH[1]], [0.36, MKBSH[0]], [0.66, cm(MKBSH[0], MKBSH[2], 0.36)], [1, cm(MKBSH[0], MKBSH[2], 0.70)]]);
    ctx.fillStyle = g; up(); ctx.fill(); ball(); ctx.fill(); fore(); ctx.fill();
    ctx.save(); fore(); ctx.clip();
    const q = q1 - len * 0.44; ctx.beginPath(); ctx.moveTo(...P(q - 4, 62)); ctx.bezierCurveTo(...P(q + 10, 24), ...P(q - 6, -18), ...P(q + 4, -62)); ctx.strokeStyle = col(MKBSH[2], 0.85); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...P(q + 6, 62)); ctx.bezierCurveTo(...P(q + 20, 24), ...P(q + 4, -18), ...P(q + 13, -62)); ctx.strokeStyle = col('#fffaea', 0.55); ctx.lineWidth = 3.4; ctx.stroke();
    ctx.restore();
    // the cloth gathers where the arm folds
    const c = [v[0] + u[0], v[1] + u[1]], cl = Math.hypot(c[0], c[1]);
    if (cl > 0.3) { const cx = c[0] / cl, cy = c[1] / cl, k = smooth((cl - 0.3) / 0.8); ctx.strokeStyle = col(MKBSH[2], 0.6 * k);
        for (const [r0, r1, o, w] of [[40, 6, -10, 4.4], [34, 8, 14, 3.4]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(E[0] + cx * r0, E[1] + cy * r0); ctx.quadraticCurveTo(E[0] + cx * 18 - cy * o, E[1] + cy * 18 + cx * o, E[0] + cx * r1 - cy * o * 2, E[1] + cy * r1 + cx * o * 2); ctx.stroke(); } }
}
// the seller in M1 (stall space): B's body and arms, posed here; it draws the counter itself, between his torso and his forearms
function mkSeller(ctx, t) {
    const up = smoother(span(t, MKT.coin - 0.14, MKT.coin + 0.30)), br = Math.sin(t * 2.15 + 0.4), late = smoother(span(t, MKT.coin - 0.02, MKT.coin + 0.40));
    const B = { x: lerp(-6, -22, up), y: lerp(22, 6, up), tilt: lerp(0.022, -0.026, up), tw: lerp(0.12, -0.30, up), shL: 2 + 3 * br, shR: lerp(0, 6, up) + 3 * br, br, sway: 12 * Math.sin(Math.PI * late) + 13 * up + 2.2 * Math.sin(t * 3.4), apr: 4.5 * up + 1.5 * Math.sin(t * 2.6 + 1) };
    const F = mkBFrameOf(B), head = { x: lerp(-30, -57, up), y: lerp(-690, -747, smoother(span(t, MKT.coin - 0.24, MKT.coin + 0.24))) - 3 * br, s: 1 };
    const look = smoother(span(t, MKT.coin - 0.30, MKT.coin - 0.04)), grin = smoother(span(t, MKT.coin - 0.02, MKT.coin + 0.34));
    const face = Object.assign({}, PCB_.friendly, { yaw: lerp(0.08, -0.19, look), pitch: lerp(0.34, 0.078, look), roll: lerp(0.05, -0.083, up), lookX: -0.12 * look, lookY: lerp(0.55, 0.18, look), lidU: lerp(0.62, 1.0, look), smile: lerp(0.22, 0.55, grin), open: 0.02 + 0.14 * Math.sin(Math.PI * grin) + 0.04 * grin, cheek: lerp(0.2, 0.5, grin), browOut: lerp(0, 0.3, grin), breath: br, blink: gzBlink(t, 11, 2.4), lod: 0.6 });
    const polar = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
    // screen right: from the tray to his waistcoat, elbow out (B's pose at the cut)
    const SL = mkBShoulder(B, F, 1), EL = [lerp(318, 450, late), lerp(-286, -345, late)], WL = polar(EL, lerp(2.42, 2.758, late), lerp(228, 281, late));
    const L = mkBArmE(SL, EL, { x: WL[0], y: WL[1], z: 30, a: lerp(2.75, 3.673, late), roll: lerp(0.3, 0.45, late), pitch: lerp(0.35, 0.2, late), h: -1, p: KH.live(KH.P.relax, t, 0.03) }, 1);
    // screen left: the welcome; the hand lifts off the counter and rises past his chest, never below the counter's top
    const rise = smoother(span(t, MKT.coin + 0.03, MKT.coin + 0.40)), wave = 0.14 * Math.sin(Math.PI * 2 * clamp((t - MKT.coin - 0.27) / 0.40));
    const SR = mkBShoulder(B, F, -1), ER = [lerp(-384, -388, rise), lerp(-238, -356, rise)], aR = lerp(0.34, -1.64, rise) + wave * rise, WR = polar(ER, aR, lerp(214, 244, rise) * (1 - 0.28 * Math.sin(Math.PI * rise)));
    const R = mkBArmE(SR, ER, { x: WR[0], y: WR[1], z: 30, a: aR + lerp(0.06, -0.10, rise) + wave * 0.6, roll: lerp(0.35, 2.9, rise), pitch: 0.2 + 0.5 * Math.sin(Math.PI * rise), h: 1, p: KH.live(KH.mix(KH.P.relax, KH.P.open, 0.65 * rise), t, 0.03) }, -1);
    const m = ctx.getTransform(), hp = m.transformPoint(new DOMPoint(head.x, head.y)), hs = MKBHS * m.a;
    const headPart = only => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mkHead(ctx, 'billy', hp.x, hp.y, hs, (c, X, Y) => pcBillyHead(c, X, Y, hs, face, MKBLT, t, only ? { only: 'back' } : { back: false })); ctx.restore(); };
    headPart(true);
    mkBShirt(ctx, B, F); mkBNeck(ctx, B, F, head.x, head.y, face.roll);
    mkBUpper(ctx, L); mkBVest(ctx, B, F, t); mkBApron(ctx, B, F, t); mkBCravat(ctx, B, F, head.x); mkBUpper(ctx, R);
    headPart(false);
    pcStallCounter(ctx, t, { board: false });
    pcPriceBoard(ctx, 404, -34, 0.86, { price: '1½d', tilt: 0.04 });
    for (const A of [L, R]) { KH.ks(ctx); KH.draw(ctx, [{ G: A.G, S: SKD.billy, ink: 3.2 }], { lt: MKBLDIR }); mkBForeEnd(ctx, A); }
}
// ---------------------------------------------------------------- the sweet stall: where the camera is heading
const MKSW = { X: 104, Z: 962 };
function mkSweetStall(ctx, cam, t) {
    const g = mkPr(cam, MKSW.X, 0, MKSW.Z), s = g[2], k = s / 8.2;
    mkShadow(ctx, cam, MKSW.X, MKSW.Z, 76, 230, 0.55);
    lampPool(ctx, (X, Y, Z) => mkPr(cam, X, Y, Z), MKSW.X + 10, MKSW.Z - 130, 260, 0.48);
    ctx.save(); ctx.translate(g[0], g[1] - 684 * k); ctx.scale(k, k);
    pcStallBack(ctx, t, {});
    ctx.fillStyle = rg(ctx, 0, -520, 60, 430, [[0, 'rgba(24,10,14,0.66)'], [0.6, 'rgba(24,10,14,0.45)'], [1, 'rgba(24,10,14,0)']]); ctx.fillRect(-295, -960, 590, 870);
    // the seller behind it: bent over his tray, he straightens and greets as we come near; at the cut he stands as B's reveal finds him
    if (typeof seMarket === 'function') seMarket(ctx, t); else mkSeller(ctx, t);
    ctx.restore();
    // warmth spilling from it
    const c = mkPr(cam, MKSW.X + 20, 130, MKSW.Z - 20); glow(ctx, c[0], c[1], 150 * s, '#ffb860', 0.14);
}
// ---------------------------------------------------------------- the two runners and the hoop
Object.assign(JF, {
    mkboy: Object.assign({}, JF.carman, { age: 8, skin: SKD.rose, hair: ['#3a1608', '#9a4a1a', '#e09a50'], iris: ['#141c14', '#4c6a40', '#a8c08c'], hw: 148, crown: -230, chin: 186, jaw: 0.80, ex: 65, ew: 38, eh: 1.10, ir: 19, by: -54, bw: 7, ny: 68, nw: 0.82, my: 116, mw: 42, lip: ['#c4766a', '#8c3c3c'], freckles: 26, neck: 46, j: { cut: 'short', hat: 'cap', hatC: ['#4a4436', '#847a62', '#1e1a10'], mous: 0, beard: null, old: 0, stub: 0, tired: 0 } }),
    mkkid: Object.assign({}, JF.rose, { age: 8, hair: ['#140a08', '#3a2016', '#80543a'], iris: ['#180e08', '#5a3a22', '#b08860'], hw: 146, crown: -232, chin: 184, jaw: 0.78, ex: 65, ew: 39, eh: 1.14, ir: 20, by: -55, bw: 6, ny: 68, nw: 0.8, my: 115, mw: 40, freckles: 10, neck: 44, j: { cut: 'rose', hat: null, old: 0, tired: 0 } }),
});
const mkKidFace = { smile: 0.8, open: 0.34, cheek: 0.75, lidL: 0.42, lidU: 0.95, browOut: 0.45, browIn: 0.2, upper: 0.3, lod: 1 };
const MKK = [mkPerson(3, 'c'), mkPerson(8, 'g')];
Object.assign(MKK[0], { coat: MKCOAT[2], under: MKCOAT[6], hair: '#a04a20', skin: MKSKIN[2] });
Object.assign(MKK[1], { coat: MKCOAT[6], under: MKCOAT[4], hair: '#2a140a', skin: MKSKIN[0] });
function mkKids(ctx, cam, t) {
    const q = t - MKT.t0, v = 188, X = 2 + v * q, Z = 668;
    // the girl behind, then the boy with his hoop
    const run = (Xc, Zc, P, H, phase, o) => { const g = mkPr(cam, Xc, 0, Zc); if (g[0] < -200 || g[0] > 1300) return null; mkShadow(ctx, cam, Xc, Zc, 15, 170, 0.45); const k = mkWalker(ctx, g[0], g[1], P, Object.assign({ dir: 1, run: 1, solid: true, H: H * g[2], D: (v * q + phase) * g[2], key: -1, noHead: true }, o));
        const Hp = H * g[2], hs = Hp * 0.00050, girl = P.k === 'g', hx = k.head[0] + Hp * 0.006, hy = k.head[1] + Hp * 0.004, bob = Math.sin(t * 17 + phase), face = Object.assign({}, mkKidFace, { yaw: 0.62, pitch: -0.04 + 0.03 * bob, roll: 0.06 + 0.03 * bob, lookX: 0.4, blink: gzBlink(t, girl ? 5 : 9, 2.3), open: girl ? 0.4 : 0.26 + 0.08 * bob, sway: [-7 - 5 * bob, 3 * bob], wind: 0.3, mess: 0 });
        mkHead(ctx, girl ? 'kg' : 'kb', hx, hy, hs, (c, X, Y) => { dsHead(c, girl ? 'mkkid' : 'mkboy', X, Y, hs, face, Object.assign({}, PCLT.warm, { x: -0.7 }), t, {});
            if (!girl) { const Q = (a, b) => [X + a * hs, Y + b * hs]; smoothPath(c, [Q(-48, -148), Q(-112, -134), Q(-142, -68), Q(-136, 4), Q(-108, 44), Q(-106, -2), Q(-82, -30), Q(-84, -88), Q(-40, -124)], true, 0.5); c.fillStyle = lg(c, Q(-140, -100)[0], Q(-140, -100)[1], Q(-60, 0)[0], Q(-60, 0)[1], [[0, '#b8601e'], [0.55, '#8a3c12'], [1, '#541e08']]); c.fill(); ink(c, Math.max(1, 6 * hs), '#2a0e04');
                for (let i = 0; i < 6; i++) line(c, [Q(-70 - i * 11, -130 + i * 14), Q(-112 - i * 3, -74 + i * 18), Q(-116 + i * 2, -26 + i * 12)], Math.max(0.8, 4 * hs), i % 2 ? 'rgba(232,150,80,0.6)' : 'rgba(60,20,4,0.6)'); } });
        if (girl) { const R = Hp * 0.085, bx = hx - R * 0.45, by = hy - R * 0.95; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + s * R * 0.7, by - R * 0.6 - s * R * 0.12, bx + s * R * 0.72, by + R * 0.14); ctx.closePath(); ctx.fillStyle = s > 0 ? '#c8404c' : '#8a2030'; ctx.fill(); ink(ctx, Math.max(1, Hp * 0.006)); } ellipse(ctx, bx, by, R * 0.13, R * 0.15); ctx.fillStyle = '#9a2a38'; ctx.fill(); ink(ctx, 1); }
        return k; };
    run(X - 74 - 12 * Math.sin(q * 3), Z + 22, MKK[1], 122, 71, { mouth: 0.8, arm0: [1.05 + 0.25 * Math.sin(q * 12), 1.9] });
    const hx = X + 62, R = 31, gh = mkPr(cam, hx, R, Z - 6), s = gh[2];
    mkShadow(ctx, cam, hx, Z - 6, 6, 90, 0.35);
    const k = run(X, Z, MKK[0], 130, 0, { mouth: 0.6, arm0: [0.75, 1.15], noHand: true });
    const a = (v * q) / R;
    ctx.strokeStyle = '#1a0c06'; ctx.lineWidth = 4.6 * s; ellipse(ctx, gh[0], gh[1], R * s, R * s); ctx.stroke(); ctx.strokeStyle = '#b8823c'; ctx.lineWidth = 2.6 * s; ellipse(ctx, gh[0], gh[1], R * s, R * s); ctx.stroke(); ctx.strokeStyle = '#ffdc96'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(gh[0], gh[1], R * s, a, a + 0.9); ctx.stroke(); ctx.strokeStyle = '#5a3414'; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.arc(gh[0], gh[1], R * s, a + 3.1, a + 3.35); ctx.stroke();
    if (k) { const g = mkPr(cam, X, 0, Z), H = 130 * g[2], sh = [k.chest[0] + H * 0.01, k.chest[1] + H * 0.012], el = [sh[0] + Math.sin(0.75) * H * 0.165, sh[1] + Math.cos(0.75) * H * 0.165], wr = [el[0] + Math.sin(1.15) * H * 0.15, el[1] + Math.cos(1.15) * H * 0.15], sk = MKK[0].skin[0], lw = Math.max(1, H * 0.005);
        // the fist closed round the stick: palm, four curled fingers, the thumb over them
        const fx = wr[0] + H * 0.020, fy = wr[1] + H * 0.008; line(ctx, [[fx - H * 0.004, fy - H * 0.022], [gh[0] - R * s * 0.62, gh[1] - R * s * 0.80]], 2.2 * s, '#2a160a');
        ctx.fillStyle = sk; ellipse(ctx, fx - H * 0.008, fy, H * 0.021, H * 0.019, 0.4); ctx.fill(); ink(ctx, lw);
        for (let i = 0; i < 4; i++) mkTube(ctx, [[fx - H * 0.008 + i * H * 0.0015, fy - H * 0.014 + i * H * 0.0095], [fx + H * 0.012 + i * H * 0.0008, fy - H * 0.012 + i * H * 0.0095], [fx + H * 0.008, fy - H * 0.004 + i * H * 0.0092]], [H * 0.0096, H * 0.0090, H * 0.0076], sk, lw * 0.8);
        mkTube(ctx, [[fx - H * 0.018, fy - H * 0.006], [fx - H * 0.004, fy - H * 0.019], [fx + H * 0.010, fy - H * 0.020]], [H * 0.013, H * 0.011, H * 0.008], sk, lw * 0.8); }
}
// ---------------------------------------------------------------- near things the camera passes: crates, a barrel, sacks
function mkCratePaint() {
    const c = mkCanvas(640, 560), x = c.getContext('2d'), r_ = rngFrom(33); x.translate(320, 540);
    const crate = (a, b, w, h, sd) => { pcPlank(x, a, b - h, w, h, ['#5a3a20', '#8a6034', '#241206'], sd); for (let i = 1; i < 4; i++) line(x, [[a, b - h + h * i / 4], [a + w, b - h + h * i / 4]], 5, '#1c0e06'); for (const u of [0.04, 0.84]) pcPlank(x, a + w * u, b - h, w * 0.12, h, ['#4a2e18', '#74502a', '#1c0e06'], sd + 7, true); };
    crate(-290, 0, 250, 190, 3); crate(-250, -190, 200, 150, 9);
    // barrel
    const B = () => { x.beginPath(); x.moveTo(-10, -330); x.bezierCurveTo(30, -250, 30, -80, -10, 0); x.lineTo(190, 0); x.bezierCurveTo(230, -80, 230, -250, 190, -330); x.closePath(); }; B(); x.fillStyle = lg(x, -10, 0, 220, 0, [[0, '#241006'], [0.25, '#8a5a30'], [0.5, '#6a4022'], [1, '#1c0c04']]); x.fill(); ink(x, 6); x.save(); B(); x.clip(); for (let i = 0; i < 8; i++) line(x, [[5 + i * 26, -330], [-14 + i * 33, -165], [5 + i * 26, 0]], 3, 'rgba(20,8,2,0.7)'); for (const y of [-295, -240, -90, -35]) { line(x, [[-30, y], [90, y + 8], [250, y]], 17, '#2a2830'); line(x, [[-30, y - 6], [90, y + 2], [250, y - 6]], 3, 'rgba(255,200,140,0.5)'); } x.restore(); ellipse(x, 90, -330, 100, 26); x.fillStyle = '#4a2c16'; x.fill(); ink(x, 6);
    for (let i = 0; i < 16; i++) { const px = 30 + (i % 6) * 24 + (i > 5 ? 12 : 0) - (i > 10 ? 6 : 0), py = -334 - Math.floor(i / 6) * 17; x.fillStyle = rg(x, px - 6, py - 7, 2, 22, [[0, '#ffd890'], [0.3, i % 4 ? '#b8382a' : '#d8922c'], [1, '#4a0e08']]); ellipse(x, px, py, 15, 14); x.fill(); ink(x, 3); }
    // a sack
    smoothPath(x, [[150, 0], [138, -90], [170, -168], [205, -180], [196, -205], [236, -200], [230, -178], [270, -150], [300, -70], [288, 0]], true, 0.4); x.fillStyle = lg(x, 140, -180, 300, 0, [[0, '#c0a474'], [0.5, '#8a704a'], [1, '#2e2214']]); x.fill(); ink(x, 6); x.save(); smoothPath(x, [[150, 0], [138, -90], [170, -168], [205, -180], [236, -178], [270, -150], [300, -70], [288, 0]], true, 0.4); x.clip(); for (let i = 0; i < 240; i++) { const a = 140 + r_() * 160, b = -175 * r_(); line(x, [[a, b], [a + 7, b + 1]], 1.4, r_() < 0.5 ? 'rgba(40,24,8,0.35)' : 'rgba(240,214,160,0.22)'); } for (const [a, b, c_] of [[196, 170, 158], [208, 204, 196], [222, 248, 262], [214, 232, 236]]) { x.strokeStyle = 'rgba(38,22,8,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, -172); x.quadraticCurveTo(b, -112, c_, -36 - (a % 40)); x.stroke(); x.strokeStyle = 'rgba(255,230,180,0.2)'; x.lineWidth = 3; x.beginPath(); x.moveTo(a + 7, -170); x.quadraticCurveTo(b + 8, -112, c_ + 8, -38 - (a % 40)); x.stroke(); } x.strokeStyle = 'rgba(30,16,6,0.7)'; x.lineWidth = 2.6; x.strokeRect(232, -104, 46, 40); for (let k = 0; k < 7; k++) line(x, [[232 + k * 7, -108], [236 + k * 7, -100]], 2, '#2a1808'); x.restore(); line(x, [[196, -176], [218, -172], [236, -180]], 9, '#3a2410'); line(x, [[218, -174], [240, -150], [236, -128]], 4, '#4a3016'); line(x, [[216, -174], [204, -146]], 4, '#4a3016');
    { const b = mkCanvas(640, 560), y = b.getContext('2d'); y.filter = 'blur(2.5px)'; y.drawImage(c, 0, 0); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 560); x.drawImage(b, 0, 0); x.restore(); }
    // cold rim from the sky on everything, then darkness toward the ground
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, -340, 0, 0, [[0, 'rgba(20,24,60,0.10)'], [1, 'rgba(8,6,24,0.72)']]); x.fillRect(-320, -540, 640, 560);
    return c;
}
function mkProp(ctx, cam, tex, X, Z, pxPerCm, flip) {
    const d = Z - cam.z; if (d < 55) return; const g = mkPr(cam, X, 0, Z), k = g[2] / pxPerCm; if (g[0] + 330 * k < 0 || g[0] - 330 * k > W) return;
    ctx.save(); ctx.translate(g[0], g[1]); ctx.scale(flip ? -k : k, k); ctx.fillStyle = 'rgba(6,4,18,0.6)'; ellipse(ctx, 0, 0, 300, 40); ctx.fill(); ctx.drawImage(tex, -320, -540); ctx.restore();
}
// a figure very near the lens: painted small and drawn large, so it is soft, dark, with only a warm edge
function mkSoftFigure(ctx, key, draw, dim, edge) {
    const L = pooled(key, 270, 480), c = L.getContext('2d'); c.save(); c.scale(0.25, 0.25); draw(c);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(14,8,28,${dim})`; c.fillRect(0, 0, W, H); c.restore();
    const R = pooled(key + 'r', 270, 480), r = R.getContext('2d'); r.drawImage(L, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(L, edge * 3, 1); r.globalCompositeOperation = 'source-in'; r.fillStyle = 'rgba(255,170,90,0.75)'; r.fillRect(0, 0, R.width, R.height); r.globalCompositeOperation = 'source-over';
    c.drawImage(R, 0, 0);
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.drawImage(L, 0, 0, 270, 480, 0, 0, W, H); ctx.restore();
}
function mkNearMan(ctx, cam, t) {
    const q = t - MKT.t0, X = -150 - 150 * q, Z = 400, d = Z - cam.z; if (d < 70) return; const g = mkPr(cam, X, 0, Z); if (g[0] < -420) return;
    const P = mkPerson(44, 'm'); P.hat = 'top'; P.beard = true;
    mkSoftFigure(ctx, 'mknear', c => mkWalker(c, g[0], g[1], P, { dir: -1, H: 174 * g[2], D: (150 * q + 30) * g[2], key: -1 }), 0.72, -1);
}
// the lantern on its bracket and the market's bunting: the first things we pass under
function mkOverhead(ctx, cam, t) {
    for (const [X, Y, Z, side, ph] of [[-128, 292, 420, -1, 0.7], [150, 318, 560, 1, 2.6]]) { const d = Z - cam.z; if (d < 60) continue; const p = mkPr(cam, X, Y, Z), s = p[2]; if (p[0] < -300 || p[0] > 1380) continue; const a = mkPr(cam, X + side * 150, Y + 8, Z), b = mkPr(cam, X + side * 150, Y - 40, Z), m = mkPr(cam, X + side * 62, Y - 12, Z); line(ctx, [a, [p[0], p[1] - 2 * s]], 5 * s, '#0e0a12'); line(ctx, [b, m, [p[0] + side * 16 * s, p[1]]], 2.6 * s, '#0e0a12'); pcLantern(ctx, p[0], p[1], 0.175 * s, t, { k: 0.8, swing: 0.06 * Math.sin(t * 2.2 + ph) }); }
    { const Z = 690, d = Z - cam.z; if (d > 60) { const A = [-250, 372], B = [265, 350], rope = u => mkPr(cam, lerp(A[0], B[0], u), lerp(A[1], B[1], u) - 46 * Math.sin(Math.PI * u) + 2.5 * Math.sin(t * 2.6 + u * 6), Z);
        const P = [...Array(25)].map((_, i) => rope(i / 24)); { line(ctx, P, 1.4 * P[0][2], '#140a10');
            for (let i = 0; i < 19; i++) { const u = (i + 0.3) / 20, a = rope(u), b = rope(u + 0.032), s = a[2], w = Math.sin(t * 6.2 + i * 1.7) * 6 + 5, cc = [['#8a2632', '#4a0e18'], ['#d8c8a0', '#8a7a5c'], ['#47604a', '#1c2c20'], ['#c89a3c', '#6a4a10']][i % 4], tip = [(a[0] + b[0]) / 2 + w * s, (a[1] + b[1]) / 2 + (25 - 0.6 * Math.abs(w)) * s];
                ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.quadraticCurveTo(b[0] + w * s * 0.3, (b[1] + tip[1]) / 2, tip[0], tip[1]); ctx.quadraticCurveTo(a[0] + w * s * 0.6, (a[1] + tip[1]) / 2, a[0], a[1]); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, cc[1]], [1, cc[0]]]); ctx.fill(); ink(ctx, Math.max(1, 0.45 * s)); const nk = clamp((s - 2.6) / 5); if (nk > 0) { ctx.fillStyle = `rgba(14,8,28,${0.55 * nk})`; ctx.fill(); line(ctx, [[b[0] + w * s * 0.3, (b[1] + tip[1]) / 2], tip], Math.max(1, 0.7 * s), `rgba(255,190,120,${0.5 * nk})`); } } } } }
}
// embers, dust and a few leaves on the wind, in three depths
function mkMotes(ctx, cam, t, z0, z1) {
    for (let i = 0; i < 34; i++) { const Z = 360 + 1300 * hash(i * 3.1), d = Z - cam.z; if (d < 60 || Z < z0 || Z >= z1) continue; const X = -300 + (((hash(i) * 600 + t * (40 + 60 * hash(i + 2))) % 600) + 600) % 600, Y = 30 + (i < 9 ? 110 : 300) * hash(i + 4) + 24 * Math.sin(t * 2 + i), p = mkPr(cam, X, Y, Z), s = Math.min(5.5, p[2]);
        if (i < 9) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(t * (2 + 3 * hash(i)) + i); ctx.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t * 5 + i))); ctx.fillStyle = ['#a8541e', '#c8822c', '#7a3a18'][i % 3]; const k = 4.2 * s; ctx.beginPath(); ctx.moveTo(-k * 1.3, 0); ctx.quadraticCurveTo(-k * 0.6, -k * 0.9, 0, -k * 0.55); ctx.lineTo(k * 0.35, -k * 0.95); ctx.quadraticCurveTo(k * 0.6, -k * 0.4, k * 1.25, 0); ctx.quadraticCurveTo(k * 0.5, k * 0.35, k * 0.4, k * 0.9); ctx.quadraticCurveTo(-k * 0.5, k * 0.8, -k * 1.3, 0); ctx.closePath(); ctx.fill(); ink(ctx, Math.max(0.8, 0.35 * s)); line(ctx, [[-k * 1.7, k * 0.12], [k * 0.8, 0]], Math.max(0.7, 0.3 * s), '#3a1808'); ctx.restore(); }
        else { ctx.fillStyle = `rgba(255,214,150,${0.25 + 0.3 * Math.abs(Math.sin(t * 3 + i * 2))})`; ellipse(ctx, p[0], p[1], clamp(0.8 * s, 1, 2.6), clamp(0.8 * s, 1, 2.6)); ctx.fill(); } }
}
// ---------------------------------------------------------------- wet setts: every lamp lays a long broken reflection toward us
let MKWET = null;
function mkWetPaint() {
    const c = mkCanvas(120, 512), x = c.getContext('2d'), r = rngFrom(19);
    for (let i = 0; i < 260; i++) { const v = Math.pow(r(), 0.8), y = 6 + v * 496, w = (10 + 44 * r()) * (0.35 + v), cx = 60 + (r() - 0.5) * (20 + 50 * v); x.fillStyle = `rgba(255,${170 + Math.round(60 * r())},${80 + Math.round(70 * r())},${(0.10 + 0.45 * r()) * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.08))})`; ellipse(x, cx, y, w / 2, 1.2 + 2.6 * r() * v); x.fill(); }
    return c;
}
function mkWet(ctx, cam, t) {
    if (!MKWET) MKWET = mkWetPaint();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const L = [[-226, 1165, 0.55], [236, 1225, 0.5], [-30, 1450, 0.45], [134, 950, 0.75], [60, 940, 0.4], [-18, 838, 0.7], [-345, 1560, 0.5], [365, 1350, 0.55], [-170, 2340, 0.35], [180, 640, 0.3]];
    let i = 0; for (const [X, Z, a] of L) { i++; if (Z - cam.z < 150) continue; const p = mkPr(cam, X, 0, Z), q = mkPr(cam, X, 0, Math.max(cam.z + 130, Z - 420)), h = Math.min(760, q[1] - p[1]), w = 92 * p[2] * 0.75; ctx.globalAlpha = a * clamp(mkFlame(t, i + 3), 0.3, 1.2) * 0.92; ctx.drawImage(MKWET, p[0] - w / 2 + 2 * Math.sin(t * 3 + i), p[1] + 4, w, h); }
    // single setts catch a lamp as we pass: small wet sparks, each at its own angle, and three shallow puddles that hold the light
    const r = rngFrom(63); for (let k = 0; k < 150; k++) { const X = -300 + 600 * r(), Z = 300 + 1250 * r() ** 0.8, q = r(), sd = r(); if (Z - cam.z < 130) continue; const p = mkPr(cam, X, 0, Z), v = Math.max(0, Math.sin((cam.z * 0.021 + cam.x * 0.05) * (0.7 + sd) + q * 40 + t * 0.6)) ** 6; if (v < 0.05 || p[0] < -20 || p[0] > 1100) continue; ctx.globalAlpha = 0.62 * v; ctx.fillStyle = q < 0.74 ? '#ffc278' : '#a8bcff'; ellipse(ctx, p[0], p[1], 5.4 * p[2] * (0.5 + sd), 0.9 * p[2] + 0.5); ctx.fill(); }
    ctx.globalAlpha = 1; for (const [X, Z, w2, c2] of [[-96, 700, 62, '#ffb060'], [70, 560, 48, '#ff9c50'], [150, 760, 40, '#ffc070'], [-40, 470, 40, '#8fa6f0']]) { if (Z - cam.z < 120) continue; const p = mkPr(cam, X, 0, Z), rx = w2 * p[2], ry = 9 * p[2], f2 = clamp(mkFlame(t, X), 0.4, 1.2); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(rx, ry); ctx.fillStyle = rg(ctx, 0, 0, 0, 1, [[0, col(c2, 0.30 * f2)], [0.55, col(c2, 0.17 * f2)], [0.85, col(c2, 0.10 * f2)], [1, col(c2, 0)]]); ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
    ctx.restore();
}
// a woman passing close under the lens, low in the frame, out of focus: the crowd goes on around us
function mkNearWoman(ctx, t) {
    const q = t - MKT.t0 - 0.68; if (q <= 0) return;
    const P = mkPerson(92, 'w'); P.hat = 'bonnet'; P.basket = true; const x = 1330 - 500 * q;
    mkSoftFigure(ctx, 'mknearw', c => mkWalker(c, x, 2580, P, { dir: -1, H: 1140, D: 500 * q, key: -1 }), 0.62, 1);
}
// ---------------------------------------------------------------- the shot
function mkShot(ctx, t, u) {
    const cam = mkCam(t), q = t - MKT.t0;
    mkBackdrop(ctx, cam, t); mkWet(ctx, cam, t); mkRooks(ctx, cam, t);
    mkFarMarket(ctx, cam, t, true);
    mkCrossers(ctx, cam, t, [[150, 1480, -1, 30, 62, 'w'], [250, 1440, -1, 44, 68, 'c', 120]]);
    fogBank(ctx, t, mkPr(cam, 0, 60, 1500)[1], 0.16, { c: '#c89a90', n: 6, h: 220, speed: 34 });
    mkMist(ctx, t, mkPr(cam, 0, 20, 1500)[1], 0.62, { h: 90, seed: 11, c: '214,178,176' });
    mkStall(ctx, cam, 'toys', 340, 1540); mkKeeper(ctx, cam, t, 312, 1538, 83, 'w'); mkStallLamp(ctx, cam, 268, 188, 1525, t, 11);
    mkStall(ctx, cam, 'veg', -520, 1500); mkKeeper(ctx, cam, t, -548, 1498, 29, 'w'); mkStallLamp(ctx, cam, -448, 188, 1485, t, 10);
    mkCrossers(ctx, cam, t, [[-345, 1210, 1, 66, 71, 'w']]);
    mkCrossers(ctx, cam, t, [[330, 1330, -1, 52, 77, 'm'], [-250, 1390, 1, 38, 55, 'w']]); mkMerchants(ctx, cam, t); mkBarrow(ctx, cam, -196, 1072); mkMist(ctx, t, mkPr(cam, 0, 14, 1090)[1], 0.50, { h: 84, seed: 21, c: '186,178,214' });
    // as we come up to the pair the street behind them sinks into dusk; the sweet stall stays lit
    ctx.fillStyle = `rgba(16,10,34,${0.015 + 0.07 * smooth(clamp((q - 0.55) / 0.5))})`; ctx.fillRect(0, 0, W, H);
    mkMotes(ctx, cam, t, MKSW.Z - 40, 1e9);
    mkSweetStall(ctx, cam, t);
    mkDrapes(ctx, cam, t, -272, 935);
    mkPair(ctx, cam, t);
    mkMotes(ctx, cam, t, 0, MKSW.Z - 40);
    mkProp(ctx, cam, MK.crate, 196, 702, 2.7, true);
    mkKids(ctx, cam, t);
    mkProp(ctx, cam, MK.crate, -196, 590, 2.7, false);
    mkNearMan(ctx, cam, t);
    mkNearWoman(ctx, t);
    mkMist(ctx, t, 1700, 0.34, { h: 150, seed: 31, c: '150,152,206', v: 34 }); mkOverhead(ctx, cam, t);
}
function marketInit() {
    mkBuild(); MK.crate = mkCratePaint();
    sh(PCD, bt(4), mkShot, { grade: ['rgba(255,188,96,0.18)', 'rgba(150,90,90,0.07)', 'rgba(18,22,70,0.32)'], vig: 0.55 });
}
// ============================================================================
// the chestnut seller and his customer (the penny). Designed in cm about (MKP.X, MKP.Z); L(x, y): x right, y up
// ============================================================================
const MKP = { X: -17, Z: 838 };
Object.assign(JF, {
    mkann: Object.assign({}, JF.rose, { iris: ['#1a2030', '#50709a', '#b0c8e0'], freckles: 8, hw: 137, ex: 60, mw: 46, j: Object.assign({}, JF.rose.j, { old: 0, tired: 0 }) }),
    mkjoe: Object.assign({}, JF.carman, { hair: ['#3c3a3c', '#7f7a78', '#cfc9c0'], iris: ['#141c20', '#4a6470', '#a0bcc4'], nw: 1.22, hw: 147, j: Object.assign({}, JF.carman.j, { old: 0.75, tired: 0.2, hatC: ['#3a3630', '#6a6458', '#141210'] }) }),
});
const mkE = (t, q, d) => smoother(span(t, q, q + d));
// a head painted on its own small sheet (the face rig's soft strokes are very slow on a full frame), then laid into the picture
function mkHead(ctx, key, x, y, s, draw) {
    const rx = 390 * s, up = 420 * s, dn = 440 * s, w = Math.ceil(rx * 2) + 4, h = Math.ceil(up + dn) + 4, c = mkCanvas(w, h), c2 = c.getContext('2d'), ox = Math.ceil(rx) + 2, oy = Math.ceil(up) + 2, X = Math.floor(x), Y = Math.floor(y);
    c2.save(); draw(c2, ox + (x - X), oy + (y - Y)); c2.restore(); ctx.drawImage(c, X - ox, Y - oy);
}
function mkPair(ctx, cam, t) {
    const g = mkPr(cam, MKP.X, 0, MKP.Z), s = g[2], T = MKT.coin; if (g[0] < -420 || g[0] > 1500) return;
    const L = (x, y) => [g[0] + x * s, g[1] - y * s], lw = Math.max(1.4, 0.55 * s), br = 0.5 * Math.sin(t * 3.1), fl = 0.9 + 0.1 * fbm(t * 9, 4) + 0.06 * fbm(t * 23, 8);
    const cloth = (c, x0, x1) => lg(ctx, L(x0, 0)[0], 0, L(x1, 0)[0], 0, [[0, c[2]], [0.3, c[0]], [0.72, c[0]], [1, c[1]]]);
    const shape = (P, c, k = 0.3, w = 1.2) => { smoothPath(ctx, P.map(p => L(p[0], p[1])), true, k); ctx.fillStyle = c; ctx.fill(); if (w) ink(ctx, lw * w); };
    mkShadow(ctx, cam, MKP.X - 42, MKP.Z, 30, 260, 0.5); mkShadow(ctx, cam, MKP.X + 8, MKP.Z, 30, 210, 0.45); mkShadow(ctx, cam, MKP.X + 44, MKP.Z, 22, 260, 0.5);
    lampPool(ctx, (X, Y, Z) => mkPr(cam, X, Y, Z), MKP.X + 5, MKP.Z - 10, 120, 0.42 * fl, '255,130,50');
    { const c = L(0, 113); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(c[0], c[1]); ctx.scale(1.25, 0.8); ctx.fillStyle = rg(ctx, 0, 0, 4 * s, 52 * s, [[0, `rgba(255,176,100,${0.34 * fl})`], [0.5, `rgba(235,140,80,${0.22 * fl})`], [1, 'rgba(200,100,60,0)']]); ctx.fillRect(-52 * s, -52 * s, 104 * s, 104 * s); ctx.restore(); }
    // a sleeved arm: one tapered shape from the shoulder, with creases at the elbow and a turned cuff
    const arm = (S, E, Wr, c, lit, tone, wk = 1, fire = false) => {
        const P = [L(S[0], S[1]), L((S[0] + E[0]) / 2, (S[1] + E[1]) / 2 + 0.4), L(E[0], E[1]), L((E[0] + Wr[0]) / 2, (E[1] + Wr[1]) / 2), L(Wr[0], Wr[1])], Wd = [10.5 * s * wk, 9.2 * s * wk, 7.8 * s * wk, 6.6 * s * wk, 5.0 * s * wk];
        mkArm(ctx, P, Wd, tone || lg(ctx, P[0][0], P[0][1] - 6 * s, P[2][0], P[2][1] + 6 * s, [[0, c[1]], [0.4, c[0]], [1, c[2]]]), lw * 1.2, tone ? 0.92 : 0.55);
        ctx.save(); mkTubePath(ctx, P, Wd); ctx.clip();
        const u = [P[3][0] - P[2][0], P[3][1] - P[2][1]], l = Math.hypot(...u) || 1, n = [-u[1] / l, u[0] / l];
        for (const [k, a] of [[-0.16, 0.6], [0.10, 0.45], [0.34, 0.35]]) line(ctx, [[P[2][0] + u[0] * k - n[0] * 4.4 * s, P[2][1] + u[1] * k - n[1] * 4.4 * s], [P[2][0] + u[0] * (k + 0.12), P[2][1] + u[1] * (k + 0.12)], [P[2][0] + u[0] * (k + 0.04) + n[0] * 3 * s, P[2][1] + u[1] * (k + 0.04) + n[1] * 3 * s]], lw, col(c[2], a));
        // two soft rims kept inside the sleeve: the fire from below, the lamps from above (the clip is already the sleeve's own outline)
        if (fire) for (const [dy, c_, w] of [[-1.6, 'rgba(255,150,62,0.55)', 2.0], [1.4, 'rgba(255,220,170,0.34)', 1.5]]) { ctx.save(); ctx.beginPath(); ctx.rect(P[0][0] - 4000, P[1][1] + 2 * s, 8000, 4000); ctx.clip(); ctx.translate(0, dy * s); mkTubePath(ctx, P, Wd); ctx.strokeStyle = c_; ctx.lineWidth = w * s; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }   // not round the shoulder: there it is one cloth with the coat
        line(ctx, [[P[1][0], P[1][1] + lit * 4 * s], [P[2][0], P[2][1] + lit * 3.4 * s], [P[4][0], P[4][1] + lit * 2.2 * s]], 1.1 * s, 'rgba(255,160,80,0.30)'); ctx.restore();
    };
    const cuff = (E, Wr, c) => { const d = [Wr[0] - E[0], Wr[1] - E[1]], l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l]; const a = L(Wr[0] - u[0] * 4, Wr[1] - u[1] * 4), b = L(Wr[0] + u[0] * 0.6, Wr[1] + u[1] * 0.6), n = [u[1], u[0]]; poly(ctx, [[a[0] + n[0] * 3.3 * s, a[1] + n[1] * 3.3 * s], [b[0] + n[0] * 3.0 * s, b[1] + n[1] * 3.0 * s], [b[0] - n[0] * 3.0 * s, b[1] - n[1] * 3.0 * s], [a[0] - n[0] * 3.3 * s, a[1] - n[1] * 3.3 * s]]); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw); };
    const elbow = (S, W2, l1, l2, dir) => { const J = mkIK([S[0], -S[1]], [W2[0], -W2[1]], l1, l2, dir); return [[J[0][0], -J[0][1]], [J[1][0], -J[1][1]]]; };
    const angle = (A, B) => Math.atan2(-(B[1] - A[1]), B[0] - A[0]);
    // ---------------------------------------- what the hands do
    const reachL = mkE(t, T - 0.50, 0.50), liftL = mkE(t, T - 0.82, 0.30), rel = mkE(t, T + 0.02, 0.12), backL = mkE(t, T + 0.14, 0.34);
    const offerR = mkE(t, T - 0.66, 0.36), dip = Math.exp(-Math.max(0, t - T) * 14) * (t >= T ? Math.sin((t - T) * 30) : 0), curl = mkE(t, T + 0.08, 0.16), take = mkE(t, T + 0.22, 0.24);
    // the penny: purse -> lifted -> into the palm, then it goes with his hand
    const purse = [-39, 104], lift = [-33, 116], meet = [-7, 119.5];
    let coinL = mixP(purse, lift, liftL); coinL = mixP(coinL, meet, reachL); coinL[1] += Math.sin(Math.PI * reachL) * 3.5;
    let fingersL = coinL; if (t > T) { fingersL = [lerp(lerp(meet[0], meet[0] - 1.5, rel), -38, backL), lerp(lerp(meet[1], meet[1] + 3, rel), 107, backL)]; }
    const palm = mixP(mixP([33, 103], [meet[0], meet[1] - 2.2], offerR), [14, 108], take); palm[1] -= dip * 1.6; const open_ = t > T - 0.2 && t < T + 0.4;
    // ---------------------------------------- the seller, behind his barrow
    const lean = -3.5 * mkE(t, T - 0.80, 0.38) + 2.5 * mkE(t, T + 0.18, 0.34), shake = Math.max(0, Math.sin(Math.PI * clamp((t - (MKT.clap1 - 0.16)) / 0.34))), toss = Math.sin(Math.PI * clamp((t - (MKT.clap1 - 0.02)) / 0.30));
    const SC = ['#76563a', '#ab8760', '#34220f'];
    for (const [hx, fx, far] of [[44, 52, true], [36, 31, false]]) { mkTube(ctx, [L(hx, 92), L((hx + fx) / 2 - 1.5, 48), L(fx, 7)], [15 * s, 10.5 * s, 8 * s], far ? '#1e1612' : '#3c2e24', lw * 1.2); shape([[fx - 9, 0], [fx - 8, 5], [fx - 2, 8], [fx + 4, 9], [fx + 5, 0]], '#1a100c', 0.3); }
    const hTop = 138 + br * 0.5;
    const panDy = 9 * toss, farS = [49 + lean, hTop - 1], farW = [63, 101 + panDy - 2 * shake], fa = elbow(farS, farW, 27, 25, -1);
    arm(farS, fa[0], fa[1], ['#3a2a1c', '#5e4632', '#180e08'], 1);
    shape([[26, 90], [55, 90], [57, 112], [55 + lean * 0.8, 132], [50 + lean, 143], [40 + lean, 148], [30 + lean, 144], [23 + lean * 0.8, 130], [24, 112]], cloth(SC, 22, 58), 0.45);
    shape([[33 + lean, 146], [41 + lean, 147], [39 + lean * 0.7, 124], [32 + lean * 0.7, 132]], '#cfc0a2', 0.2, 0.9);
    // neckcloth with loose ends that answer the movement
    shape([[30 + lean, 147], [42 + lean, 148], [40 + lean, 142], [33 + lean, 141]], '#9a2a32', 0.4, 1); shape([[34 + lean, 142], [31 + lean * 1.4 - 1.5 * toss, 132], [36 + lean, 134], [38 + lean, 141]], '#7a1c28', 0.2, 0.9);
    // leather apron
    shape([[28 + lean * 0.6, 125], [42 + lean * 0.5, 126], [45, 101], [53, 96], [54, 52], [27, 50], [25, 96], [29, 101]], cloth(['#7a5432', '#b08456', '#3a2412'], 24, 56), 0.12);
    line(ctx, [L(26, 98), L(54, 99)], 1.8 * s, '#3a2010'); line(ctx, [L(29 + lean, 143), L(30 + lean * 0.6, 125)], 1.4 * s, '#3a2010'); line(ctx, [L(33, 78), L(46, 78), L(46, 66), L(33, 66)], lw, 'rgba(40,18,6,0.6)');
    // his head: watches the pan, then the penny, then grins at her
    const lookC = mkE(t, T - 0.62, 0.14), grin = mkE(t, T + 0.14, 0.22);
    const hJ = L(35 + lean * 1.25, 160.5 + br * 0.4 - 1.5 * Math.sin(Math.PI * clamp((t - T - 0.22) / 0.34)) * 2);
    mkHead(ctx, 'joe', hJ[0], hJ[1], 0.056 * s, (c, X, Y) => dsHead(c, 'mkjoe', X, Y, 0.056 * s, Object.assign({}, PF.happy, { lod: 0.6, yaw: -0.52 - 0.08 * lookC, pitch: lerp(0.22, 0.12, lookC) - 0.10 * grin, roll: -0.03, lookX: -0.7 * lookC, lookY: lerp(0.7, 0.55, lookC) - 0.45 * grin, smile: 0.25 + 0.6 * grin, open: 0.04 + 0.2 * grin + 0.16 * Math.sin(Math.PI * clamp((t - (MKT.clap1 - 0.2)) / 0.4)), cheek: 0.4 + 0.5 * grin, blink: open_ ? 0 : gzBlink(t, 3, 2.2) }), Object.assign({}, PCLT.warm, { x: -0.8, rim: '#ff9a50', rimK: 1.3 }), t, {}));
    // ---------------------------------------- the roaster barrow
    { const r = rngFrom(7);
        for (const x of [23, 30]) mkTube(ctx, [L(x, 40), L(x + 1.5, 0)], [4.4 * s, 3.4 * s], x > 25 ? '#1c0e08' : '#3a2214', lw);
        line(ctx, [L(24, 41), L(44, 47)], 3.4 * s, '#4a2a16');
        { const c = L(-12, 16), R = 16 * s; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 4.6 * s; ellipse(ctx, c[0], c[1], R, R); ctx.stroke(); ctx.strokeStyle = '#6a4022'; ctx.lineWidth = 2.6 * s; ellipse(ctx, c[0], c[1], R, R); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = 0.3 + i / 8 * TAU; line(ctx, [c, [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], 2.2 * s, '#4a2a14'); } ellipse(ctx, c[0], c[1], 3.6 * s, 3.6 * s); ctx.fillStyle = '#b8863c'; ctx.fill(); ink(ctx, lw); ctx.strokeStyle = 'rgba(255,170,90,0.6)'; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.arc(c[0], c[1], R + 1.4 * s, -1.9, -0.3); ctx.stroke(); }
        shape([[-23, 33], [34, 33], [34, 42], [-23, 42]], cloth(['#6a4224', '#9a6a3e', '#2a160a'], -23, 34), 0.04);
        // the drum
        shape([[-16, 42], [23, 42], [23.5, 82], [-16.5, 82]], lg(ctx, L(-17, 0)[0], 0, L(24, 0)[0], 0, [[0, '#171218'], [0.2, '#565058'], [0.42, '#35303a'], [1, '#0e0a10']]), 0.08, 1.4);
        for (const y of [46, 78]) line(ctx, [L(-16, y), L(4, y - 1.6), L(23, y)], 2.6 * s, '#1a141a');
        for (let row = 0; row < 3; row++) for (let k = 0; k < 5 - (row === 1 ? 1 : 0); k++) { const x = -10 + k * 7 + (row === 1 ? 3.5 : 0), y = 54 + row * 8, c = L(x, y), f = 0.7 + 0.3 * Math.sin(t * (7 + r() * 9) + r() * 7); ellipse(ctx, c[0], c[1], 2.3 * s, 2.6 * s); ctx.fillStyle = cm('#6a1a08', '#ffc056', f); ctx.fill(); ink(ctx, lw * 0.8, '#0c0608'); }
        shape([[-5, 43], [13, 43], [13, 50], [-5, 50]], '#1a0e0c', 0.1); for (let k = 0; k < 6; k++) { const c = L(-3 + k * 2.8, 45.4 + r()); ellipse(ctx, c[0], c[1], 1.7 * s, 1.5 * s); ctx.fillStyle = cm('#c8401a', '#ffd070', 0.5 + 0.5 * Math.sin(t * 9 + k * 2)); ctx.fill(); }
        // the pan and the chestnuts (jumping when he shakes it)
        const py = panDy * 0.8;
        shape([[-23, 88 + py], [28, 88 + py], [25, 83 + py], [-20, 83 + py]], '#2a2630', 0.1, 1.2); line(ctx, [L(26, 87 + py), L(44, 93 + panDy), L(64, 100 + panDy)], 3 * s, '#1a141c'); line(ctx, [L(52, 96 + panDy), L(68, 101.6 + panDy)], 5 * s, '#6a4022');
        // his far fist round the wooden grip: knuckles and thumb
        { const h = [fa[1][0] - 1, fa[1][1] - 1.5 - 0.5], c = L(h[0], h[1]); ctx.fillStyle = SKD.carman.base; ellipse(ctx, c[0], c[1], 4.6 * s, 4.0 * s, -0.3); ctx.fill(); ink(ctx, lw); for (let k = 0; k < 4; k++) { mkTube(ctx, [L(h[0] - 3.6 + k * 2.2, h[1] + 2.6 + k * 0.5), L(h[0] - 4.4 + k * 2.2, h[1] - 1.6 + k * 0.6)], [2.5 * s, 2.1 * s], SKD.carman.base, lw * 0.8); } mkTube(ctx, [L(h[0] + 3, h[1] + 1), L(h[0] - 0.5, h[1] + 3.8), L(h[0] - 4, h[1] + 3)], [3.2 * s, 2.7 * s, 2.0 * s], SKD.carman.base, lw * 0.8); }
        for (let i = 0; i < 22; i++) { const x = -19 + (i % 8) * 6 + (i > 7 ? 3 : 0) + (i > 15 ? 3 : 0), row = Math.floor(i / 8), air = toss * (6 + 16 * hash(i + 2)) * (row > 0 ? 1 : 0.6) * (hash(i + 9) < 0.7 ? 1 : 0.15), c = L(x + toss * (hash(i) - 0.5) * 5, 90 + row * 3.6 + py + air), a = (hash(i) - 0.5) * 1.4 + air * 0.16; ellipse(ctx, c[0], c[1], 3.4 * s, 2.7 * s, a); ctx.fillStyle = rg(ctx, c[0] - s, c[1] - s, 0.2 * s, 4.4 * s, [[0, '#d8904c'], [0.45, '#7a3a18'], [1, '#2a1008']]); ctx.fill(); ink(ctx, lw * 0.8); if (i % 3 === 0) line(ctx, [[c[0] - 1.6 * s, c[1]], [c[0], c[1] + 0.6 * s], [c[0] + 1.6 * s, c[1] - 0.2 * s]], lw * 0.9, '#f0d090'); }
        line(ctx, [L(-23, 88 + py), L(28, 88 + py)], 1.4 * s, '#c89a6a');
        // the flue pipe
        shape([[25.5, 42], [30.5, 42], [30.5, 66], [25.5, 66]], '#211c24', 0.05, 1); }
    // ---------------------------------------- the customer (her own origin, a step back from the meeting of the hands)
    ctx.save(); ctx.translate(-8 * s, 0);
    const sway = 1.8 * mkE(t, T - 0.38, 0.52) - 1.0 * mkE(t, T + 0.28, 0.40), leanL = 4.5 * mkE(t, T - 0.68, 0.48) - 3 * mkE(t, T + 0.08, 0.36);
    const DR = ['#2f4a40', '#567866', '#12201c'], SH = ['#8a4a26', '#c07a3e', '#3a1a0c'];
    const farSh = [-42 + leanL, 133 + br * 0.4], fw = [-35 + leanL * 0.3, 104], fe = elbow(farSh, fw, 26, 24, 1);
    arm(farSh, fe[0], fe[1], ['#5a3018', '#8a5028', '#241006'], -1);
    // skirt with folds; the hem lags behind the body
    { const hw = sway * 0.3, hemW = 1.2 * Math.sin(t * 4 - 1);
        shape([[-52 + leanL * 0.4, 101], [-55 + sway, 86], [-64 + hw, 52], [-73 + hw + hemW, 5], [-58 + hw, 2], [-42 + hw, 6], [-24 + hw, 2], [-13 + hw - hemW, 5], [-22 + hw, 52], [-29 + sway, 86], [-31 + leanL * 0.4, 101]], cloth(DR, -72, -14), 0.32, 1.4);
        for (const [a, b, c_] of [[-48, -55, -62], [-42, -43, -45], [-36, -31, -27], [-32, -25, -18]]) line(ctx, [L(a + leanL * 0.4, 97), L(b + sway * 0.6, 58), L(c_ + hw, 6)], lw * 1.3, 'rgba(8,20,16,0.6)'), line(ctx, [L(a + 2 + leanL * 0.4, 96), L(b + 2.4 + sway * 0.6, 58), L(c_ + 2.8 + hw, 8)], lw, 'rgba(150,190,160,0.25)');
        for (const y of [17, 25]) line(ctx, [L(-69 + hw + (y - 5) * 0.2, y), L(-42 + hw, y - 2.5), L(-17 + hw - (y - 5) * 0.2, y)], 2.4 * s, 'rgba(8,16,14,0.55)');
        for (const [bx, k] of [[-52, 0], [-30, 1]]) shape([[bx, 0], [bx + 1, 4.6], [bx + 7, 4.4], [bx + 11, 1.6], [bx + 11, 0]], '#1c100c', 0.35, 0.9); }
    // bodice
    shape([[-52 + leanL * 0.4, 100], [-31 + leanL * 0.4, 100], [-28 + leanL * 0.8, 118], [-28 + leanL, 134], [-33 + leanL, 141], [-41 + leanL, 142], [-49 + leanL, 136], [-50 + leanL * 0.7, 118]], cloth(DR, -52, -28), 0.4, 1.3);
    line(ctx, [L(-52 + leanL * 0.4, 101.5), L(-31 + leanL * 0.4, 101.5)], 3 * s, '#141c18'); for (let k = 0; k < 4; k++) { const c = L(-31 + leanL * (0.55 + k * 0.1), 106 + k * 6); ellipse(ctx, c[0], c[1], 0.9 * s, 0.9 * s); ctx.fillStyle = '#d8b060'; ctx.fill(); }
    // the little drawstring purse in her left hand
    { const h = L(fe[1][0] + 2, fe[1][1] - 1); smoothPath(ctx, [L(fe[1][0] + 1, fe[1][1] - 1), L(fe[1][0] + 6, fe[1][1] - 7), L(fe[1][0] + 4, fe[1][1] - 12), L(fe[1][0] - 2, fe[1][1] - 11), L(fe[1][0] - 3, fe[1][1] - 6)], true, 0.5); ctx.fillStyle = lg(ctx, h[0] - 4 * s, h[1], h[0] + 4 * s, h[1] + 9 * s, [[0, '#8a2a34'], [1, '#2a080c']]); ctx.fill(); ink(ctx, lw); ctx.fillStyle = SKD.rose.base; ellipse(ctx, h[0], h[1], 4 * s, 3.3 * s); ctx.fill(); ink(ctx, lw); for (const k of [-1.4, 0.3, 2]) line(ctx, [[h[0] + k * s, h[1] - 1.4 * s], [h[0] + (k + 1.3) * s, h[1] + 2.2 * s]], lw * 0.7, 'rgba(110,50,40,0.8)'); }
    // her face, then the shawl over her shoulders
    const see = mkE(t, T - 0.56, 0.2), smileL = mkE(t, T + 0.10, 0.24), eyes = mkE(t, T - 0.70, 0.10), meetEyes = mkE(t, T + 0.04, 0.10), turn = mkE(t, T - 0.60, 0.34);
    const hA = L(-37 + leanL * 1.2, 155 + br * 0.45 - 1.2 * see + 1.2 * smileL);
    mkHead(ctx, 'ann', hA[0], hA[1], 0.054 * s, (c, X, Y) => dsHead(c, 'mkann', X, Y, 0.054 * s, Object.assign({}, PF.calm, { lod: 0.6, yaw: 0.46 + 0.14 * turn + 0.02 * Math.sin(t * 2.3), pitch: 0.16 * see - 0.12 * smileL, roll: 0.05 * smileL, lookX: 0.6, lookY: 0.65 * eyes - 0.95 * meetEyes + 0.35 * smileL, smile: 0.25 + 0.55 * smileL, open: 0.03 + 0.18 * smileL, cheek: 0.3 + 0.4 * smileL, browOut: 0.3 * smileL, blink: open_ ? 0 : gzBlink(t, 7, 2.6), mess: 0.3, sway: [-3 * reachL * 4 + 8 * backL, 0] }), Object.assign({}, PCLT.warm, { x: 0.8, rim: '#ff9a50', rimK: 1.3 }), t, {}));
    ctx.restore();
    const shawl = () => { ctx.save(); ctx.translate(-8 * s, 0);
    shape([[-37 + leanL, 144], [-30 + leanL, 141], [-24 + leanL, 132], [-31 + leanL * 0.8, 120], [-40 + leanL * 0.7, 114], [-51 + leanL * 0.6, 108 + br], [-55 + leanL * 0.8, 122], [-52 + leanL, 136], [-44 + leanL, 143]], cloth(SH, -55, -24), 0.35, 1.3);
    ctx.save(); smoothPath(ctx, [[-37 + leanL, 144], [-30 + leanL, 141], [-24 + leanL, 132], [-31 + leanL * 0.8, 120], [-40 + leanL * 0.7, 114], [-51 + leanL * 0.6, 108 + br], [-55 + leanL * 0.8, 122], [-52 + leanL, 136], [-44 + leanL, 143]].map(p => L(p[0], p[1])), true, 0.35); ctx.clip(); for (let k = -6; k < 7; k++) { line(ctx, [L(-58 + k * 7 + leanL, 145), L(-44 + k * 7 + leanL, 105)], 1.3 * s, 'rgba(60,20,8,0.45)'); line(ctx, [L(-58 + k * 7 + leanL, 105), L(-44 + k * 7 + leanL, 145)], 0.6 * s, 'rgba(255,210,130,0.35)'); } ctx.restore();
    for (let k = 0; k < 16; k++) { const u = k / 15, a = u < 0.5 ? v2([-24, 132], [-40, 114], u * 2) : v2([-40, 114], [-51, 108], u * 2 - 1); line(ctx, [L(a[0] + leanL * 0.7, a[1]), L(a[0] + leanL * 0.7 + 0.6 * Math.sin(t * 5 + k) - backL, a[1] - 4.5)], lw * 0.9, k % 2 ? '#c07a3e' : '#5a2a12'); }
    ctx.restore(); };
    // ---------------------------------------- the two hands and the penny
    const skinM = SKD.carman, skinF = SKD.rose, hs = 20.5 * s / 256;
    // his open palm (tilted up, so it is seen foreshortened)
    const sR = [32.6 + lean, hTop - 2.6], LX = -8;
    let aR = Math.PI, wrR = [palm[0] + 8, palm[1] - 1.5], JR;
    { JR = elbow(sR, wrR, 27, 25, -1); wrR = JR[1]; const fore = angle(JR[0], wrR); aR = lerp(Math.PI + 0.10, fore < 0 ? fore + TAU : fore, 0.35); }
    // his near sleeve: one cloth from the shoulder over a round elbow to the cuff, in the coat's own tones and ink
    { const S = L(sR[0], sR[1]), E = L(JR[0][0], JR[0][1]), Wq = L(wrR[0], wrR[1]), d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, trim = Math.min(10 * s, 0.55 * d(S, E), 0.55 * d(E, Wq)), A = v2(E, S, trim / d(E, S)), B = v2(E, Wq, trim / d(E, Wq)), P = [];
      for (let i = 0; i < 16; i++) P.push(v2(S, A, i / 16)); for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * E[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * E[1] + u * u * B[1]]); } for (let i = 1; i <= 16; i++) P.push(v2(B, Wq, i / 16));
      const acc = [0]; for (let i = 1; i < P.length; i++) acc.push(acc[i - 1] + d(P[i - 1], P[i])); const R = acc.map(v => { const u = v / acc[acc.length - 1]; return s * (u < 0.55 ? lerp(6.6, 5.0, u / 0.55) : lerp(5.0, 3.3, (u - 0.55) / 0.45)); });
      const tube = (from, k, add, dx, dy) => { ctx.beginPath(); for (let i = from; i < P.length; i++) { const r = R[i] * k + add, X = P[i][0] + dx * R[i], Y = P[i][1] + dy * R[i]; ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, TAU); } };
      tube(5, 1, lw * 1.15, 0, 0); ctx.fillStyle = INK; ctx.fill();                                                  // no line over the top: there it is the coat
      tube(0, 1, 0, 0, 0); ctx.fillStyle = SC[0]; ctx.fill(); ctx.save(); ctx.clip();
      tube(8, 1.05, 0, 0, 0); ctx.fillStyle = cm(SC[0], SC[2], 0.78); ctx.fill(); tube(0, 0.90, 0, 0.16, -0.22); ctx.fillStyle = SC[0]; ctx.fill(); tube(12, 0.30, 0, 0.40, -0.50); ctx.fillStyle = col(SC[1], 0.8); ctx.fill();
      line(ctx, P.slice(32).map((q, i) => [q[0], q[1] + R[32 + i] * 0.80]), 0.9 * s, 'rgba(255,150,62,0.40)'); ctx.restore();
      // the forearm's own edge where it folds across the upper arm, the creases inside the elbow, the armhole seam
      { const n0 = [-(Wq[1] - B[1]), Wq[0] - B[0]], l = Math.hypot(...n0) || 1, sg = n0[0] * (S[0] - B[0]) + n0[1] * (S[1] - B[1]) > 0 ? 1 : -1, n = [n0[0] / l * sg, n0[1] / l * sg];
        line(ctx, P.slice(28).map((q, i) => [q[0] + n[0] * R[28 + i] * 0.98, q[1] + n[1] * R[28 + i] * 0.98]), lw * 1.1, INK); }
      { const M = v2(A, B, 0.5), l = d(E, M), ins = [(M[0] - E[0]) / l, (M[1] - E[1]) / l], tn = [-ins[1], ins[0]]; for (const [j, a, b] of [[20, 0.92, 0.18], [24, 0.96, -0.05], [28, 0.90, 0.30]]) { const q = P[j], r = R[j]; line(ctx, [[q[0] + ins[0] * r * a, q[1] + ins[1] * r * a], [q[0] + ins[0] * r * (a + b) / 2 + tn[0] * r * 0.18, q[1] + ins[1] * r * (a + b) / 2 + tn[1] * r * 0.18], [q[0] + ins[0] * r * b, q[1] + ins[1] * r * b]], lw * 0.9, col(SC[2], 0.85)); } }
      ctx.beginPath(); ctx.moveTo(S[0] - R[0] * 0.15, S[1] - R[0] * 0.98); ctx.quadraticCurveTo(S[0] + R[0] * 1.10, S[1] - R[0] * 0.35, S[0] + R[0] * 0.70, S[1] + R[0] * 1.15); ctx.strokeStyle = col(SC[2], 0.75); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
    const wR = L(wrR[0], wrR[1]), poseR = KH.mix(KH.mix(KH.P.relax, KH.P.open, offerR), KH.P.cup, curl * 0.85 + 0.15);
    ctx.save(); ctx.translate(wR[0], wR[1]); ctx.scale(1, lerp(0.86, 0.66, offerR) + 0.16 * take); ctx.translate(-wR[0], -wR[1]);
    const GR = KH.hand({ x: wR[0], y: wR[1], s: hs * 1.04, a: -aR + TAU, roll: Math.PI * 0.96 - 0.5 * take, h: -1, K: 'o', p: poseR, arm: { len: 30, a: -aR + TAU } });
    KH.ks(ctx); KH.draw(ctx, [{ G: GR, S: skinM, ink: 2.0 }], { lt: [-0.7, -0.6] });
    const palmPt = GR.palm(92, -2, -20);
    ctx.restore();
    cuff(JR[0], wrR, '#d8c8a8');
    const sq = p => [p[0], wR[1] + (p[1] - wR[1]) * (lerp(0.86, 0.66, offerR) + 0.16 * take)];
    const penny = (x, y, flat, a = 1) => { const r = 3.1 * s; pcCoin(ctx, x, y, r, { flat, spin: 0.35 * Math.sin(t * 7) * (1 - flat) }); const gl = Math.max(0, 1 - Math.abs(t - T) / 0.16); glow(ctx, x - r * 0.3, y - r * 0.3, r * (1.8 + 1.2 * gl), '#ffd890', (0.16 + 0.34 * gl) * a); ctx.fillStyle = `rgba(255,250,220,${(0.45 + 0.5 * gl) * a})`; ellipse(ctx, x - r * 0.38, y - r * 0.2, r * 0.2, r * 0.1, -0.6); ctx.fill(); };
    if (t >= T) { const c = sq(palmPt); penny(c[0], c[1], 0.75, 1 - curl * 0.8); }
    // her hand: thumb and forefinger hold the penny over his palm; they open as it lands
    const sL = [-33 + LX + leanL, 133 + br * 0.4], pose = KH.mix(KH.P.pinch, KH.P.relax, rel);
    const target = t >= T ? L(fingersL[0], fingersL[1]) : L(coinL[0], coinL[1]);
    // at the meeting the penny in her fingers is exactly where his palm will hold it
    if (t > T - 0.3) { const u = mkE(t, T - 0.3, 0.3) * (1 - mkE(t, T, 0.2)), c = sq(palmPt); target[0] = lerp(target[0], c[0], u); target[1] = lerp(target[1], c[1] - 0.6 * s, u); }
    let a = -0.05, wx = 0, wy = 0, JL;
    for (let k = 0; k < 2; k++) { const G0 = KH.hand({ x: 0, y: 0, s: hs * 0.94, a, roll: 0.95, h: 1, K: 'f', p: pose }), p0 = G0.tip(0), p4 = G0.tip(4); wx = target[0] - (p0[0] + p4[0]) / 2; wy = target[1] - (p0[1] + p4[1]) / 2; const wc = [(wx - g[0]) / s, (g[1] - wy) / s]; JL = elbow(sL, wc, 27, 25, 1); a = lerp(0.12, -angle(JL[0], JL[1]), 0.5); }
    arm(sL, JL[0], [(wx - g[0]) / s, (g[1] - wy) / s], ['#8a4a26', '#c07a3e', '#3a1a0c'], 1);
    shawl();
    const GL = KH.hand({ x: wx, y: wy, s: hs * 0.94, a, roll: 0.95, h: 1, K: 'f', p: pose, arm: { len: 26, a } });
    const tip0 = GL.tip(0), tip4 = GL.tip(4);
    KH.ks(ctx); KH.draw(ctx, [{ G: GL, S: skinF, ink: 1.9 }, t < T ? { z: (tip0[2] + tip4[2]) / 2 - 2, draw: c => penny((tip0[0] + tip4[0]) / 2, (tip0[1] + tip4[1]) / 2, lerp(0.1, 0.75, smooth(span(t, T - 0.12, T)))) } : null], { lt: [0.7, -0.5] });
    cuff(JL[0], [(wx - g[0]) / s, (g[1] - wy) / s], '#3a1a0c');
    // ---------------------------------------- the fire: glow, sparks on the clap, smoke
    { const fu = (t - MKT.clap1) / 0.46; if (fu > -0.04 && fu < 1) { const k = Math.sin(Math.PI * clamp(fu * 0.85 + 0.12)) * (1 - 0.4 * fu) * smooth(clamp((fu + 0.04) / 0.14)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 11; i++) { const h1 = hash(i * 7.3 + 1), x = -21 + 46 * hash(i * 3.1), mid = 1 - Math.abs(x - 2) / 34, hh = (8 + 40 * h1 * h1) * mid * k * (0.7 + 0.5 * Math.abs(Math.sin(t * (19 + 13 * h1) + i * 2.1))), wv = 6 * Math.sin(t * (17 + 9 * h1) + i * 1.7) * (0.4 + h1), wd = 3 + 5 * hash(i + 11), b = L(x, 86 + 2 * h1), m1 = L(x - wd, 87 + hh * 0.36), tip = L(x + wv, 87 + hh), m2 = L(x + wd * 0.85 + wv * 0.5, 87 + hh * 0.28);
            ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(m1[0], m1[1], tip[0], tip[1]); ctx.quadraticCurveTo(m2[0], m2[1], b[0], b[1]); ctx.fillStyle = lg(ctx, b[0], b[1], tip[0], tip[1], [[0, `rgba(255,214,130,${0.6 * k})`], [0.5, `rgba(255,122,34,${0.55 * k})`], [1, 'rgba(180,40,10,0)']]); ctx.fill(); }
        ctx.restore(); const c = L(0, 104); glow(ctx, c[0], c[1], 90 * s, '#ff9a38', 0.42 * k); } }
    { const c = L(3, 66); glow(ctx, c[0], c[1], 66 * s, '#ff7a2a', 0.30 * fl); glow(ctx, c[0], c[1], 26 * s, '#ffb050', 0.34 * fl); const u2 = L(2, 92); glow(ctx, u2[0], u2[1], 40 * s, '#ff9a40', 0.14 * fl + 0.3 * toss); }
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let i = 0; i < 72; i++) { const burst = i < 60, t0 = burst ? MKT.clap1 - 0.02 + 0.05 * hash(i + 4) : MKT.t0 - 0.5 + (i - 60) * 0.075 + Math.floor((t - MKT.t0 + 0.5 - (i - 60) * 0.075) / 0.9) * 0.9, u = t - t0, life = burst ? 0.30 + 0.32 * hash(i) : 0.8; if (u <= 0 || u >= life) continue;
            const vx = (hash(i * 3.3) - 0.5) * (burst ? 170 : 26), vy = burst ? 90 + 190 * hash(i * 1.7) : 34 + 20 * hash(i), gr = burst ? 210 : -10, P = v => L(2 + (hash(i + 8) - 0.5) * 30 + vx * v + 4 * Math.sin(v * 17 + i), 92 + vy * v - gr * v * v / 2), k = 1 - u / life;
            line(ctx, [P(Math.max(0, u - 0.035)), P(u)], Math.max(1.4, (0.7 + 0.9 * hash(i + 2)) * s * (0.5 + 0.5 * k)), `rgba(255,${150 + Math.round(90 * k)},${60 + Math.round(90 * k)},${0.95 * k})`); }
        ctx.restore(); }
    { const c = L(28, 68); mkSmokeTint(ctx, [[c[0], c[1], 9 * s, 31, { T: 1.9, rise: 9, drift: 3.4, n: 8, a: 0.9 }]], t, '#b8a0a4', 0.55); }
}
