// ============================================================================
// LEPROSY V2 · the bacilli, one drawing for every scene under the skin (nerve 0:11, skin 0:16, window 0:51).
// Mycobacterium leprae: slender rods, straight or a little bent, about 6 to 9 times as long as thick, uneven (beaded) inside,
// lying together loosely like a dropped handful of matches: roughly one way, never parallel, never evenly spaced.
// ============================================================================
'use strict';
const PI_ = Math.PI;
const LPR_COL = [['#b01446', '#f06a92', '#5e0a2c'], ['#c21c50', '#ff86a6', '#6c0c34'], ['#9a1040', '#e25a86', '#4e0826'], ['#a81a54', '#f27aa6', '#560c32'], ['#c62a4c', '#ff927e', '#701028']];
// layout of a colony in its own unit circle: [{ x, y centre, a direction, l length, w thickness, b bend, c colour, z depth 0 (below) .. 1 (top), p phase, d dividing 0..1 }], far ones first
// pack 0.4 tight .. 0.8 loose; o: spread (rad, how far directions differ), sx (longer than wide), len, thick, strays (share that lie across)
function lpColony(seed, n, o = {}) {
    const r = rngFrom(seed * 97 + 13), sp = o.spread ?? 0.42, sx = o.sx ?? 1.25, L0 = o.len ?? 0.95, W0 = o.thick ?? 0.125, st = o.strays ?? 0.18, pk = o.pack ?? 0.62, A = [], f1_ = (r() - 0.5) * 1.6, f2_ = (r() - 0.5) * 1.6;
    for (let i = 0; i < n; i++) {
        let best = null, bd = -1; for (let k = 0; k < 14; k++) { const q = TAU * r(), d = Math.pow(r(), 0.62) * pk, p = [Math.cos(q) * d * sx, Math.sin(q) * d]; let m = 9; for (const e of A) m = Math.min(m, Math.hypot((e.x - p[0]) * 0.55, (e.y - p[1]) * 1.6)); m *= 0.75 + 0.5 * r(); if (m > bd) { bd = m; best = p; } }
        const cross = r() < st, l = L0 * (0.52 + 0.62 * Math.pow(r(), 0.8)) * (cross ? 0.8 : 1);
        A.push({ x: best[0], y: best[1], a: (cross ? (r() < 0.5 ? -1 : 1) * (0.75 + 0.7 * r()) : (r() + r() - 1) * sp) + f1_ * best[0] * 0.30 + f2_ * best[1] * 0.34, l, w: W0 * (0.84 + 0.34 * r()), b: (r() + r() - 1) * 0.34, c: Math.floor(r() * LPR_COL.length), z: r(), p: r() * TAU, d: r() < 0.14 ? 0.55 + 0.45 * r() : 0 });
    }
    return A.sort((p, q) => p.z - q.z);
}
// centre line of rod e at time t in the unit circle: every rod trembles and turns by itself, slowly, never together
function lpRodLine(e, t, n = 9, live = 1) { const dx = live * (0.018 * Math.sin(t * 1.7 + e.p) + 0.012 * Math.sin(t * 3.9 + e.p * 2.3)), dy = live * (0.016 * Math.cos(t * 1.4 + e.p * 1.7) + 0.010 * Math.sin(t * 4.3 + e.p)), a = e.a + live * (0.050 * Math.sin(t * 1.1 + e.p * 1.3) + 0.022 * Math.sin(t * 3.1 + e.p)), b = e.b * (1 + 0.22 * live * Math.sin(t * 1.9 + e.p)), P = []; for (let i = 0; i <= n; i++) { const u = i / n - 0.5, v = b * e.l * 0.30 * (1 - 4 * u * u); P.push([e.x + dx + Math.cos(a) * u * e.l - Math.sin(a) * v, e.y + dy + Math.sin(a) * u * e.l + Math.cos(a) * v]); } return P; }
// one rod along the points P (pixels), w px thick. c = [body, light, dark]; lod 0 far, 1 middle, 2 near; o: { a, d dividing, beads seed, ink }
function lpRod(x, P, w, c, o = {}) {
    const n = P.length, lod = o.lod ?? (w > 9 ? 2 : w > 4 ? 1 : 0), N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }), up = N[n >> 1][0] * 0.55 + N[n >> 1][1] * 0.83 < 0 ? 1 : -1, dv = o.d || 0;
    // half thickness along the rod: round ends, a little uneven, a waist where it divides
    const h = u => { const e = Math.min(1, Math.min(u, 1 - u) * (P.length > 1 ? o.asp || 7 : 7) * 1.0), cap = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, e * 2), 2))); return 0.5 * cap * (1 + 0.07 * Math.sin(u * 17 + (o.beads || 0))) * (1 - dv * 0.62 * Math.exp(-Math.pow((u - 0.5) / 0.055, 2))); };
    const M = lod > 1 ? 56 : lod ? 34 : 20, Q = [], at = u => { const s = u * (n - 1), i = Math.min(n - 2, Math.floor(s)), f = s - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), lerp(N[i][0], N[i + 1][0], f), lerp(N[i][1], N[i + 1][1], f)]; }; for (let i = 0; i <= M; i++) { const u0 = i / M, u = 0.5 - 0.5 * Math.cos(u0 * PI_) * (1 - 0.35 * Math.sin(u0 * PI_)); Q.push([...at(u), h(u), u]); }
    const shape = (k0, k1) => { x.beginPath(); Q.forEach((q, i) => { const X = q[0] + q[2] * w * q[4] * k1, Y = q[1] + q[3] * w * q[4] * k1; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; x.lineTo(q[0] + q[2] * w * q[4] * k0, q[1] + q[3] * w * q[4] * k0); } x.closePath(); };
    x.save(); x.globalAlpha *= o.a ?? 1; x.lineJoin = x.lineCap = 'round'; shape(-1, 1); x.lineWidth = Math.max(1.3, w * 0.17); x.strokeStyle = o.ink || '#22041a'; x.stroke(); x.fillStyle = c[0]; x.fill();
    if (lod > 0) { shape(-1 * up, -0.18 * up); x.fillStyle = c[2]; x.globalAlpha *= 0.62; x.fill(); x.globalAlpha /= 0.62; }
    if (lod > 1) { x.save(); shape(-0.96, 0.96); x.clip(); const m = Math.max(3, Math.round(o.asp ? o.asp * 0.9 : 6)); for (let i = 0; i < m; i++) { const u = (i + 0.6 + 0.35 * Math.sin(i * 5.1 + (o.beads || 0))) / (m + 0.2), q = at(clamp(u, 0.06, 0.94)), g = w * (0.13 + 0.07 * hash(i * 3.1 + (o.beads || 0))); if (dv && Math.abs(u - 0.5) < 0.08) continue; x.beginPath(); x.ellipse(q[0] + q[2] * w * 0.05, q[1] + q[3] * w * 0.05, g * 1.5, g, Math.atan2(-q[2], q[3]), 0, TAU); x.fillStyle = col(c[2], 0.50); x.fill(); x.beginPath(); x.ellipse(q[0] + q[2] * w * 0.10 * up, q[1] + q[3] * w * 0.10 * up, g * 0.7, g * 0.42, Math.atan2(-q[2], q[3]), 0, TAU); x.fillStyle = col(c[1], 0.40); x.fill(); } x.restore(); }
    if (lod > 0) { x.beginPath(); let on = false; Q.forEach(q => { const u = q[5]; if (u < 0.09 || u > 0.80 || (u > 0.52 && u < 0.58)) { on = false; return; } const X = q[0] + q[2] * w * 0.25 * up * (q[4] * 2), Y = q[1] + q[3] * w * 0.25 * up * (q[4] * 2); on ? x.lineTo(X, Y) : x.moveTo(X, Y); on = true; }); x.lineWidth = Math.max(0.8, w * 0.13); x.strokeStyle = col(c[1], 0.80); x.stroke(); }
    x.restore();
}
// a whole colony on the screen: centre, radius R px, turned by an. o: { al, tint: c => c, lod, live, open 0..1 (the pack loosens and drifts apart), shade (soft bed of shadow under it, default 1) }
function lpColonyDraw(x, cx, cy, R, an, L, t, o = {}) { const ca = Math.cos(an), sa = Math.sin(an), op = o.open || 0, tn = o.tint || (c => c); x.save(); x.globalAlpha *= o.al ?? 1; for (const e of L) { const k = 1 + op * (0.55 + 0.7 * e.z), q = { ...e, x: e.x * k, y: e.y * k, a: e.a + op * 0.9 * Math.sin(e.p) }, P = lpRodLine(q, t, 9, o.live ?? 1).map(p => [cx + (p[0] * ca - p[1] * sa) * R, cy + (p[0] * sa + p[1] * ca) * R]), w = e.w * R; if ((o.shade ?? 1) && w > 2.5) { x.save(); x.globalAlpha *= 0.30; x.translate(w * 0.30, w * 0.42); x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.lineWidth = w * 1.1; x.lineCap = 'round'; x.strokeStyle = '#14021a'; x.stroke(); x.restore(); } const low = 1 - e.z, c = LPR_COL[e.c].map(h => tn(low > 0.6 ? cm(h, '#4a1048', (low - 0.6) * 0.9) : h)); lpRod(x, P, w, c, { lod: o.lod, d: e.d, beads: e.p * 9, asp: e.l / e.w }); } x.restore(); }
