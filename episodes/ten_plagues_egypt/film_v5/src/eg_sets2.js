// ============================================================================
// THE TEN PLAGUES OF EGYPT · sets for the plagues: a city lane (one-point perspective, closed by the river and the
// far bank), the throne hall (papyrus columns, a starred ceiling, a painted floor, the dais), a house interior (oven,
// shelves, kneading trough). All built in the world projection egP(cam, X, Y, Z), so a camera can move inside them.
// Moods: o.lit (sunlight 0..1), o.night (lamps glow in windows: returned as screen positions so the shot can draw
// their light after its grade), o.river ('blood' | 'blue' | 'dark').
// ============================================================================
'use strict';
const EG_LANE = {};
const EG_WALLC = ['#efe2c8', '#e6cfa4', '#d8a868', '#b07e52', '#e8c8a8', '#f2e8d6', '#c8946a', '#dcb888'];
function egLaneModel(seed, Lz) {
    const key = seed + ':' + Lz; if (EG_LANE[key]) return EG_LANE[key];
    const r = rngFrom(seed * 31 + 7), segs = [];
    for (const sd of [-1, 1]) {
        let z = -4, i = 0;
        while (z < Lz - 1) {
            const len = 3 + r() * 4.2, h = 3.3 + r() * 3.4 + (r() < 0.2 ? 2 : 0);
            segs.push({ sd, i: i++, z0: z, z1: Math.min(Lz, z + len), set: r() < 0.4 ? 0.35 + r() * 0.7 : r() * 0.2, h, c: EG_WALLC[Math.floor(r() * EG_WALLC.length)],
                door: r() < 0.75 ? { u: 0.2 + r() * 0.5, w: 0.95 + r() * 0.3, h: 2.05 + r() * 0.25, kind: r() < 0.35 ? 'curtain' : 'wood', cc: ['#b8402c', '#2a5aa0', '#e8d8b0', '#6a8a4a'][Math.floor(r() * 4)] } : null,
                wins: Math.floor(1 + r() * 2.6), awning: r() < 0.3 ? ['#b8402c', '#1f3f94', '#2fa6a0', '#c89a3a'][Math.floor(r() * 4)] : null, steps: r() < 0.45, jars: r() < 0.55 ? 1 + Math.floor(r() * 3) : 0,
                palm: r() < 0.3, frieze: r() < 0.35, lamp: r() < 0.75, seed: Math.floor(r() * 1e6) });
            z += len;
        }
    }
    return EG_LANE[key] = segs;
}
// a quad on the wall plane X = const: (y0..y1) x (z0..z1)
function egWallQ(cam, X, y0, y1, z0, z1) { const a = egP(cam, X, y0, z0), b = egP(cam, X, y0, z1), c = egP(cam, X, y1, z1), d = egP(cam, X, y1, z0); return a && b && c && d ? [a, b, c, d] : null; }
function egFaceCol(c, lit, sd, o) {   // the lane's light: low sun from the left lights the right-hand walls
    const L = (o.lit ?? 1), warm = '#ffd8a0', shadeC = '#5a4a78';
    if (sd > 0) return ttHex(mix(mix(c, warm, 0.18 * L), shadeC, 0.18 + 0.25 * (1 - L)));
    return ttHex(mix(c, shadeC, 0.42 + 0.1 * (1 - L)));
}
// a floor quad [nearL, nearR, farR, farL]: if its near edge is above the bottom of the frame, carry it down past it
function egFloorDown(F) { if (Math.max(F[0][1], F[1][1]) < H + 40) { F[0] = [F[0][0] - (F[3][0] - F[0][0]) * 4, H + 400, F[0][2]]; F[1] = [F[1][0] + (F[1][0] - F[2][0]) * 4, H + 400, F[1][2]]; } return F; }
function egLane(ctx, cam, t, o = {}) {
    const Lz = o.Lz || 34, hw = o.hw || 2.4, segs = egLaneModel(o.seed || 3, Lz), lamps = [];
    if (o.skyFn) o.skyFn(ctx, cam, t, o); else egSky(ctx, cam, t, o);
    egHorizon(ctx, cam, t, Object.assign({ pyramids: [] }, o));
    // the far bank across the river: a wall of houses, a temple pylon, palms
    const fz = Lz + 66, r = rngFrom(41 + (o.seed || 0));
    ctx.fillStyle = egMix('#c8a070', 0.6); { const a = egP(cam, -300, 0, fz), b = egP(cam, 300, 0, fz); if (a && b) ctx.fillRect(-200, a[1] - 3, W + 400, 6); }
    for (let i = -14; i <= 14; i++) { const X = i * 6.5 + (r() - 0.5) * 3, w = 4 + r() * 3, h = 4 + r() * 6, c = EG_WALLC[Math.floor(r() * 8)];
        const a = egP(cam, X - w / 2, 0, fz + r() * 6), b = egP(cam, X + w / 2, h, fz); if (!a || !b) continue; ctx.fillStyle = egMix(c, 0.55); ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
        ctx.fillStyle = egMix('#3a2a2a', 0.6); if (r() < 0.6) ctx.fillRect(lerp(a[0], b[0], 0.4), lerp(b[1], a[1], 0.55), (b[0] - a[0]) * 0.18, (a[1] - b[1]) * 0.45); }
    { const X = (o.pylonX ?? 8), a = egP(cam, X - 14, 0, fz + 10), b = egP(cam, X + 14, 0, fz + 10), c = egP(cam, X + 11, 18, fz + 10), d = egP(cam, X - 11, 18, fz + 10);
      if (a && b && c && d) { ctx.fillStyle = egMix('#e8cfa0', 0.5); pathPts(ctx, [a, b, c, d]); ctx.fill(); const g1 = egP(cam, X - 2, 0, fz + 10), g2 = egP(cam, X + 2, 9, fz + 10); ctx.fillStyle = egMix('#4a3430', 0.5); ctx.fillRect(g1[0], g2[1], g2[0] - g1[0], g1[1] - g2[1]);
        ctx.strokeStyle = egMix('#5a4030', 0.45); ctx.lineWidth = Math.max(1, 0.25 * a[2]); for (const fx_ of [-7, -5, 5, 7]) { const p0 = egP(cam, X + fx_, 0, fz + 9), p1 = egP(cam, X + fx_, 24, fz + 9); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
          ctx.fillStyle = egMix(['#b8402c', '#2a5aa0'][fx_ > 0 ? 0 : 1], 0.4); const w_ = Math.sin(t * 3 + fx_) * 0.5; pathPts(ctx, [p1, [p1[0] + 3 * p1[2] + w_ * p1[2], p1[1] + 0.5 * p1[2]], [p1[0], p1[1] + 1.6 * p1[2]]]); ctx.fill(); } } }
    for (let i = 0; i < 7; i++) egPalm(ctx, cam, { X: -30 + i * 11 + (r() - 0.5) * 4, Z: fz - 3 + r() * 4, s: 0.9 + r() * 0.3, seed: 300 + i }, t);
    // the river
    { const zA = Lz + 2.2, zB = fz - 1, P = [egP(cam, -400, 0, zA), egP(cam, 400, 0, zA), egP(cam, 400, 0, zB), egP(cam, -400, 0, zB)];
      if (P.every(Boolean)) { const rv = o.river || 'blood', cA = rv === 'blood' ? ['#5a0a10', '#a8201c', '#d85a3a'] : rv === 'dark' ? ['#0a0c18', '#141a2c', '#2a3048'] : ['#1d5a74', '#3a8aa0', '#bfe0e0'];
        ctx.fillStyle = lg(ctx, 0, P[3][1], 0, P[0][1], [[0, cA[2]], [0.4, cA[1]], [1, cA[0]]]); pathPts(ctx, P); ctx.fill();
        ctx.strokeStyle = col(cA[2], 0.35); ctx.lineWidth = 1.2; for (let q = 0; q < 26; q++) { const zz = lerp(zA, zB, Math.pow(hash(q * 3.1), 1.6)), xx = (hash(q * 7.7) - 0.5) * 80 + Math.sin(t * 0.7 + q) * 1.5, p0 = egP(cam, xx - 2, 0, zz), p1 = egP(cam, xx + 2, 0, zz); if (p0 && p1) { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); } } } }
    // the quay at the end of the lane and the lane floor
    { const Q = [egP(cam, -60, 0, Lz), egP(cam, 60, 0, Lz), egP(cam, 60, 0, Lz + 2.2), egP(cam, -60, 0, Lz + 2.2)]; if (Q.every(Boolean)) { ctx.fillStyle = egMix('#d8c098', 0.25); pathPts(ctx, Q); ctx.fill(); ctx.fillStyle = col('#2a1a14', 0.5); ctx.fillRect(-200, Q[3][1] - 1, W + 400, 3); } }
    { const z0 = cam.z + 0.62, F = [egP(cam, -hw - 1.5, 0, z0), egP(cam, hw + 1.5, 0, z0), egP(cam, hw + 1.5, 0, Lz), egP(cam, -hw - 1.5, 0, Lz)];
      if (F.every(Boolean)) { egFloorDown(F); const L = o.lit ?? 1; ctx.fillStyle = lg(ctx, 0, F[3][1], 0, H, [[0, ttHex(mix('#d8b888', '#6a5a70', 0.3 * (1 - L)))], [0.3, ttHex(mix('#b89464', '#5a4a60', 0.35 * (1 - L)))], [1, ttHex(mix('#8a6a44', '#3a3048', 0.4 * (1 - L)))]]); pathPts(ctx, F); ctx.fill();
        // ruts, stones and straw on the packed earth
        const rr = rngFrom(77); for (let q = 0; q < 160; q++) { const X = (rr() - 0.5) * hw * 2, Z = cam.z + 0.62 + Math.pow(rr(), 1.5) * (Lz - cam.z), p = egP(cam, X, 0, Z); if (!p || p[2] < 4) continue; const s_ = (0.05 + rr() * 0.12) * p[2];
          ctx.fillStyle = rr() < 0.5 ? col('#5a4030', 0.35) : col('#f0d8a8', 0.3); ellipse(ctx, p[0], p[1], s_, s_ * 0.35); ctx.fill(); }
        // the sun across the lane: one long warm patch where a gap lets light through
        if (L > 0.05 && o.sunPatch !== false) { const sz0 = o.patchZ ?? 9, Pp = [egP(cam, -hw, 0, sz0), egP(cam, hw, 0, sz0 + 2.5), egP(cam, hw, 0, sz0 + 5.5), egP(cam, -hw, 0, sz0 + 3)];
          if (Pp.every(Boolean)) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col('#ffe0a0', 0.75 * L); pathPts(ctx, Pp); ctx.fill(); ctx.restore(); } } } }
    // palms behind the walls (their crowns show over the roofs)
    for (const s_ of segs) if (s_.palm) egPalm(ctx, cam, { X: s_.sd * (hw + 7 + (s_.seed % 5)), Z: (s_.z0 + s_.z1) / 2 + 2, s: 0.85, seed: s_.seed % 997 }, t);
    // buildings, far to near on each side
    const order = segs.slice().sort((a, b) => b.z0 - a.z0);
    for (const s_ of order) {
        if (s_.z1 < cam.z + 0.62) continue;
        const X = s_.sd * (hw + s_.set), z0 = Math.max(s_.z0, cam.z + 0.62), z1 = s_.z1, h = s_.h;
        const Q = egWallQ(cam, X, 0, h, z0, z1); if (!Q) continue;
        const fc = egFaceCol(s_.c, o.lit, s_.sd, o);
        ctx.fillStyle = lg(ctx, 0, Q[3][1], 0, Q[0][1], [[0, tint(fc, 0.06)], [0.85, fc], [1, shade(fc, 0.18)]]); pathPts(ctx, Q); ctx.fill();
        // the end face toward the camera where this house steps out further into the lane than its nearer neighbour
        const near = segs.find(q => q.sd === s_.sd && Math.abs(q.z1 - s_.z0) < 0.01);
        if (near && near.set > s_.set && s_.z0 > cam.z + 0.62) { const E = [egP(cam, X, 0, s_.z0), egP(cam, s_.sd * (hw + near.set), 0, s_.z0), egP(cam, s_.sd * (hw + near.set), h, s_.z0), egP(cam, X, h, s_.z0)];
            if (E.every(Boolean)) { ctx.fillStyle = ttHex(mix(s_.c, '#ffe0b0', 0.1 * (o.lit ?? 1))); pathPts(ctx, E); ctx.fill(); } }
        const k = egP(cam, X, 0, (z0 + z1) / 2)[2];
        // parapet (a darker coping) and the roof edge
        const C1 = egWallQ(cam, X, h - 0.22, h, z0, z1); if (C1) { ctx.fillStyle = shade(fc, 0.2); pathPts(ctx, C1); ctx.fill(); }
        if (s_.frieze && k > 6) { const nb = Math.max(3, Math.floor((z1 - z0) * 2)); const cs = ['#1f3f94', '#b8402c', '#e2b046', '#2fa6a0'];
            for (let q = 0; q < nb; q++) { const za = lerp(z0, z1, q / nb), zb = lerp(z0, z1, (q + 0.75) / nb), F_ = egWallQ(cam, X, h - 0.75, h - 0.45, za, zb); if (F_) { ctx.fillStyle = ttHex(mix(cs[(q + s_.seed) % 4], '#5a4a78', s_.sd < 0 ? 0.35 : 0.1)); pathPts(ctx, F_); ctx.fill(); } } }
        // windows: small high slots with a wooden grille; at night some glow
        for (let q = 0; q < s_.wins; q++) { const zc = lerp(z0, z1, (q + 0.5) / s_.wins), ww = 0.38, Wn = egWallQ(cam, X, h - 1.5, h - 0.9, zc - ww, zc + ww); if (!Wn) continue;
            const lit = o.night && s_.lamp && q === 0; ctx.fillStyle = lit ? '#2a1408' : col('#1e140e', 0.85); pathPts(ctx, Wn); ctx.fill();
            if (k > 5) { ctx.strokeStyle = col('#6a4a2a', 0.8); ctx.lineWidth = Math.max(1, 0.05 * k); ctx.beginPath(); for (let b = 1; b < 4; b++) { const u = b / 4; ctx.moveTo(lerp(Wn[0][0], Wn[1][0], u), lerp(Wn[0][1], Wn[1][1], u)); ctx.lineTo(lerp(Wn[3][0], Wn[2][0], u), lerp(Wn[3][1], Wn[2][1], u)); } ctx.stroke(); }
            if (lit) lamps.push({ x: (Wn[0][0] + Wn[2][0]) / 2, y: (Wn[0][1] + Wn[2][1]) / 2, k, Z: zc, sd: s_.sd, id: s_.sd * 1000 + s_.i, quad: Wn }); }
        // the door: a stone frame, a dark recess, a wooden leaf or a hanging curtain; steps; jars by the wall
        if (s_.door) { const d = s_.door, zc = lerp(z0, z1, d.u), D = egWallQ(cam, X, 0, d.h, zc - d.w / 2, zc + d.w / 2), Fr = egWallQ(cam, X, 0, d.h + 0.25, zc - d.w / 2 - 0.18, zc + d.w / 2 + 0.18);
            if (D && Fr && D[1][0] > -50 && D[0][0] < W + 50) { ctx.fillStyle = ttHex(mix('#efe4cc', '#5a4a78', s_.sd < 0 ? 0.4 : 0.12)); pathPts(ctx, Fr); ctx.fill();
                ctx.fillStyle = o.night && s_.lamp ? '#3a1c0c' : '#1a100c'; pathPts(ctx, D); ctx.fill();
                if (d.kind === 'curtain') { ctx.fillStyle = ttHex(mix(d.cc, '#3a2a48', s_.sd < 0 ? 0.45 : 0.15)); const sw = Math.sin(t * 1.3 + s_.seed) * 0.06; const Cq = egWallQ(cam, X, 0.15, d.h, zc - d.w / 2, zc + d.w / 2 - 0.15 + sw); if (Cq) { pathPts(ctx, Cq); ctx.fill(); ctx.strokeStyle = col('#000', 0.18); ctx.lineWidth = Math.max(1, 0.04 * k); ctx.beginPath(); for (let b = 1; b < 5; b++) { const u = b / 5; ctx.moveTo(lerp(Cq[3][0], Cq[2][0], u), lerp(Cq[3][1], Cq[2][1], u)); ctx.lineTo(lerp(Cq[0][0], Cq[1][0], u), lerp(Cq[0][1], Cq[1][1], u)); } ctx.stroke(); } }
                else if (!(o.openDoor && o.openDoor(s_))) { const Lf = egWallQ(cam, X - s_.sd * 0.04, 0.02, d.h - 0.04, zc - d.w / 2 + 0.04, zc + d.w / 2 - 0.04); if (Lf) { ctx.fillStyle = ttHex(mix('#7a4e2a', '#2a2040', s_.sd < 0 ? 0.45 : 0.15)); pathPts(ctx, Lf); ctx.fill(); ctx.strokeStyle = col('#2a160a', 0.6); ctx.lineWidth = Math.max(1, 0.04 * k); ctx.beginPath(); for (let b = 1; b < 4; b++) { const u = b / 4; ctx.moveTo(lerp(Lf[0][0], Lf[1][0], u), lerp(Lf[0][1], Lf[1][1], u)); ctx.lineTo(lerp(Lf[3][0], Lf[2][0], u), lerp(Lf[3][1], Lf[2][1], u)); } ctx.stroke(); } }
                if (o.mark && o.mark(s_)) egDoorMark(ctx, cam, X, zc, d, o.mark(s_), k);
                if (o.night && s_.lamp && d.kind === 'curtain') lamps.push({ x: (D[0][0] + D[2][0]) / 2, y: lerp(D[0][1], D[2][1], 0.5), k, Z: zc, sd: s_.sd, id: s_.sd * 1000 + s_.i + 500, quad: D, door: true });
                s_._door = { X, zc, D };
                if (s_.steps) { const st = [egP(cam, X, 0, zc - d.w / 2 - 0.2), egP(cam, X, 0, zc + d.w / 2 + 0.2), egP(cam, X - s_.sd * 0.45, 0, zc + d.w / 2 + 0.2), egP(cam, X - s_.sd * 0.45, 0, zc - d.w / 2 - 0.2)], st2 = st.map(p => p && [p[0], p[1] - 0.18 * p[2]]);
                    if (st.every(Boolean)) { ctx.fillStyle = ttHex(mix('#d8c8a8', '#5a4a78', 0.25)); pathPts(ctx, [st[0], st[3], st2[3], st2[0]]); ctx.fill(); ctx.fillStyle = '#e8dcc0'; pathPts(ctx, st2); ctx.fill(); } } } }
        if (s_.jars && k > 4) { const rj = rngFrom(s_.seed + 3); for (let q = 0; q < s_.jars; q++) { const zc = lerp(z0, z1, 0.1 + rj() * 0.8), p = egP(cam, X - s_.sd * 0.35, 0, zc); if (!p || (s_.door && Math.abs(zc - lerp(z0, z1, s_.door.u)) < 0.9)) continue;
            const jh = (0.55 + rj() * 0.35) * p[2], jw = jh * 0.42, c = ['#b8683a', '#a85a30', '#c88a58'][q % 3];
            ctx.fillStyle = col('#1a100a', 0.3); ellipse(ctx, p[0], p[1], jw * 1.1, jw * 0.25); ctx.fill();
            ctx.fillStyle = lg(ctx, p[0] - jw, 0, p[0] + jw, 0, [[0, shade(c, 0.35)], [0.45, tint(c, 0.15)], [1, shade(c, 0.45)]]); ctx.beginPath(); ctx.moveTo(p[0] - jw * 0.3, p[1]); ctx.bezierCurveTo(p[0] - jw * 1.2, p[1] - jh * 0.3, p[0] - jw * 1.1, p[1] - jh * 0.8, p[0] - jw * 0.35, p[1] - jh * 0.9); ctx.lineTo(p[0] - jw * 0.4, p[1] - jh); ctx.lineTo(p[0] + jw * 0.4, p[1] - jh); ctx.lineTo(p[0] + jw * 0.35, p[1] - jh * 0.9); ctx.bezierCurveTo(p[0] + jw * 1.1, p[1] - jh * 0.8, p[0] + jw * 1.2, p[1] - jh * 0.3, p[0] + jw * 0.3, p[1]); ctx.closePath(); ctx.fill(); } }
        if (s_.awning && k > 3) { const za = lerp(z0, z1, 0.15), zb = lerp(z0, z1, 0.75), y_ = Math.min(2.7, h - 0.4), xo = X - s_.sd * 1.3, A = [egP(cam, X, y_, za), egP(cam, X, y_, zb), egP(cam, xo, y_ - 0.45, zb), egP(cam, xo, y_ - 0.45, za)];
            if (A.every(Boolean)) { const ns = 7; for (let q = 0; q < ns; q++) { const u0 = q / ns, u1 = (q + 1) / ns, P_ = [[lerp(A[0][0], A[1][0], u0), lerp(A[0][1], A[1][1], u0)], [lerp(A[0][0], A[1][0], u1), lerp(A[0][1], A[1][1], u1)], [lerp(A[3][0], A[2][0], u1), lerp(A[3][1], A[2][1], u1)], [lerp(A[3][0], A[2][0], u0), lerp(A[3][1], A[2][1], u0)]];
                    ctx.fillStyle = q % 2 ? '#efe4cc' : s_.awning; pathPts(ctx, P_); ctx.fill(); }
                ctx.fillStyle = col('#000', 0.15); pathPts(ctx, A); ctx.fill();
                ctx.strokeStyle = '#4a3020'; ctx.lineWidth = Math.max(1, 0.06 * k); for (const z_ of [za, zb]) { const p0 = egP(cam, xo, 0, z_), p1 = egP(cam, xo, y_ - 0.45, z_); if (p0 && p1) { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); } } } }
    }
    // a laundry line across the lane
    if (o.laundry !== false) { const zL = o.laundryZ ?? 13, a = egP(cam, -hw - 0.2, 3.4, zL), b = egP(cam, hw + 0.2, 3.5, zL); if (a && b) { const sag = 0.5 * a[2];
        ctx.strokeStyle = col('#3a2a1a', 0.8); ctx.lineWidth = Math.max(1, 0.025 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); ctx.stroke();
        const cs = ['#f2ece0', '#2a5aa0', '#e8dcc0', '#b8402c', '#f2ece0'];
        for (let q = 0; q < 5; q++) { const u = 0.15 + q * 0.17, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + sag * 4 * u * (1 - u), cw = 0.5 * a[2], chh = (0.6 + 0.2 * (q % 2)) * a[2], sw = Math.sin(t * 2.3 + q * 1.3) * 0.12 * a[2] * (o.wind ?? 1);
            ctx.fillStyle = ttHex(mix(cs[q], '#5a4a78', 0.15)); ctx.beginPath(); ctx.moveTo(x - cw / 2, y); ctx.lineTo(x + cw / 2, y); ctx.lineTo(x + cw / 2 + sw, y + chh); ctx.lineTo(x - cw / 2 + sw * 1.2, y + chh * 0.95); ctx.closePath(); ctx.fill(); } } }
    return { lamps, segs, hw, Lz };
}
// lamb's blood on a doorway: a brushed smear across the lintel and down both posts (prog 0..1 paints it in order)
function egDoorMark(ctx, cam, X, zc, d, prog, k) {
    ctx.save(); ctx.strokeStyle = 'rgba(122,14,16,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, 0.11 * k);
    const seg = (y0, z0_, y1, z1_, p) => { if (p <= 0) return; const a = egP(cam, X, y0, z0_), b = egP(cam, X, lerp(y0, y1, p), lerp(z0_, z1_, p)); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } };
    seg(d.h + 0.12, zc - d.w / 2 - 0.1, d.h + 0.12, zc + d.w / 2 + 0.1, clamp(prog * 3));
    seg(d.h + 0.1, zc - d.w / 2 - 0.1, d.h - 0.8, zc - d.w / 2 - 0.1, clamp(prog * 3 - 1));
    seg(d.h + 0.1, zc + d.w / 2 + 0.1, d.h - 0.8, zc + d.w / 2 + 0.1, clamp(prog * 3 - 2));
    ctx.restore();
}
// ---------------------------------------------------------------- the throne hall
// X -9..9, Z 0..38, ceiling Y 11; two rows of papyrus columns, a dais at the back with the throne, braziers, a starred
// ceiling, painted walls, clerestory slots. o.lit (daylight shafts), o.fire (braziers 0..1), o.storm (window flashes)
function egThroneHall(ctx, cam, t, o = {}) {
    const L = o.lit ?? 1, fire = o.fire ?? 1, back = 38, top = 11;
    const P = (X, Y, Z) => egP(cam, X, Y, Z);
    const wallC = ttHex(mix('#d8b888', '#2a2240', 0.25 + 0.45 * (1 - L))), deep = ttHex(mix('#8a6a4a', '#120c18', 0.4 + 0.4 * (1 - L)));
    // ceiling: deep blue, gold stars
    { const Q = [P(-9, top, cam.z + 0.62), P(9, top, cam.z + 0.62), P(9, top, back), P(-9, top, back)]; if (Q.every(Boolean)) { ctx.fillStyle = ttHex(mix('#142462', '#06081a', 0.3 + 0.5 * (1 - L))); pathPts(ctx, Q); ctx.fill();
        const r = rngFrom(5); ctx.fillStyle = col('#e2b046', 0.75); for (let i = 0; i < 160; i++) { const p = P(-9 + r() * 18, top, cam.z + 1 + r() * (back - cam.z - 1)); if (!p) continue; const s = 0.07 * p[2]; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(r()); for (let a = 0; a < 5; a++) { ctx.rotate(TAU / 5); ctx.fillRect(-s * 0.15, 0, s * 0.3, s); } ctx.restore(); } } }
    // side walls with painted registers and clerestory slots
    for (const sd of [-1, 1]) { const X = sd * 9, Q = egWallQ(cam, X, 0, top, cam.z + 0.62, back); if (!Q) continue;
        ctx.fillStyle = lg(ctx, 0, Q[3][1], 0, Q[0][1], [[0, deep], [0.3, wallC], [1, shade(wallC, 0.3)]]); pathPts(ctx, Q); ctx.fill();
        const cs = ['#1f3f94', '#b8402c', '#e2b046', '#2fa6a0'];
        for (const [y0, y1, ci] of [[0.6, 0.9, 0], [4.6, 4.8, 2], [7.2, 7.4, 1]]) { const B = egWallQ(cam, X, y0, y1, cam.z + 0.62, back); if (B) { ctx.fillStyle = ttHex(mix(cs[ci], '#120c18', 0.3 + 0.4 * (1 - L))); pathPts(ctx, B); ctx.fill(); } }
        // painted figures between the bands: offering bearers in profile (silhouettes in ochre and lapis)
        const r = rngFrom(sd + 11); for (let z = 2; z < back - 2; z += 2.6) { const a = P(X, 1.0, z), b = P(X, 4.4, z + 1.2); if (!a || !b) continue;
            ctx.fillStyle = ttHex(mix(['#a85a30', '#1f3f94', '#c88a3a'][Math.floor(r() * 3)], '#120c18', 0.35 + 0.4 * (1 - L))); const hx = (a[0] + b[0]) / 2, w = Math.abs(b[0] - a[0]);
            ctx.beginPath(); ctx.ellipse(hx, b[1] + (a[1] - b[1]) * 0.12, w * 0.12, (a[1] - b[1]) * 0.08, 0, 0, TAU); ctx.fill(); ctx.fillRect(hx - w * 0.14, b[1] + (a[1] - b[1]) * 0.2, w * 0.28, (a[1] - b[1]) * 0.75); }
        for (let z = 3; z < back; z += 5) { const S = egWallQ(cam, X, 8.4, 9.8, z, z + 2.2); if (!S) continue; ctx.fillStyle = L > 0.3 ? col('#fff0c8', 0.85 * L) : (o.storm ? col('#c8d8ff', 0.3 + 0.7 * (o.storm || 0)) : '#0c0a14'); pathPts(ctx, S); ctx.fill();
            ctx.strokeStyle = col('#2a1a10', 0.9); ctx.lineWidth = Math.max(1, 0.08 * S[0][2]); ctx.beginPath(); for (let b = 1; b < 5; b++) { const u = b / 5; ctx.moveTo(lerp(S[0][0], S[1][0], u), lerp(S[0][1], S[1][1], u)); ctx.lineTo(lerp(S[3][0], S[2][0], u), lerp(S[3][1], S[2][1], u)); } ctx.stroke(); } }
    // back wall: the winged sun over the dais, vertical bands of hieroglyph columns, two niches
    { const Q = [P(-9, 0, back), P(9, 0, back), P(9, top, back), P(-9, top, back)]; if (Q.every(Boolean)) { ctx.fillStyle = lg(ctx, 0, Q[3][1], 0, Q[0][1], [[0, deep], [0.4, wallC], [1, shade(wallC, 0.25)]]); pathPts(ctx, Q); ctx.fill();
        const k = Q[0][2], c = P(0, 8.2, back); ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * L; if (typeof egWingedSun === 'function') egWingedSun(ctx, c[0], c[1], k * 0.012, 1, 1); ctx.restore();
        ctx.fillStyle = ttHex(mix('#1f3f94', '#0a0818', 0.4 * (1 - L))); for (const x of [-6.5, -4.5, 4.5, 6.5]) { const a = P(x - 0.4, 1.2, back), b = P(x + 0.4, 6.8, back); ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
            ctx.fillStyle = col('#e2b046', 0.8); const rr = rngFrom(Math.round(x * 10) + 50); for (let q = 0; q < 12; q++) { const y = lerp(b[1], a[1], (q + 0.5) / 12); ctx.fillRect(lerp(a[0], b[0], 0.2 + rr() * 0.3), y - k * 0.12, (b[0] - a[0]) * (0.2 + rr() * 0.4), k * 0.2); } ctx.fillStyle = ttHex(mix('#1f3f94', '#0a0818', 0.4 * (1 - L))); } } }
    // floor: polished gypsum with a painted marsh pool down the centre (blue water, fish, papyrus)
    { const z0 = cam.z + 0.62, F = [P(-9, 0, z0), P(9, 0, z0), P(9, 0, back), P(-9, 0, back)]; if (F.every(Boolean)) { ctx.fillStyle = lg(ctx, 0, F[3][1], 0, H, [[0, ttHex(mix('#e8d4b0', '#1a1424', 0.3 + 0.5 * (1 - L)))], [1, ttHex(mix('#b89870', '#0e0a14', 0.3 + 0.55 * (1 - L)))]]); pathPts(ctx, F); ctx.fill();
        const Pl = [P(-1.6, 0, Math.max(z0, 8)), P(1.6, 0, Math.max(z0, 8)), P(1.6, 0, 27), P(-1.6, 0, 27)]; if (Pl.every(Boolean)) { ctx.fillStyle = ttHex(mix('#3a6a8a', '#0a1020', 0.35 + 0.5 * (1 - L))); pathPts(ctx, Pl); ctx.fill(); ctx.strokeStyle = ttHex(mix('#c8a050', '#1a1424', 0.5 * (1 - L))); ctx.lineWidth = Math.min(8, Math.max(1, 0.06 * Pl[0][2])); pathPts(ctx, Pl); ctx.stroke();
            const r = rngFrom(9); for (let i = 0; i < 26; i++) { const p = P(-1.8 + r() * 3.6, 0, z0 + 1 + r() * (26 - z0)); if (!p) continue; ctx.fillStyle = col(r() < 0.5 ? '#c8d8a0' : '#e8b060', 0.5 * (0.4 + 0.6 * L)); ellipse(ctx, p[0], p[1], 0.3 * p[2], 0.06 * p[2]); ctx.fill(); } } } }
    // the dais: three steps, the throne (gilded, lion legs, a high back)
    { for (let s = 0; s < 3; s++) { const y = (s + 1) * 0.35, z = 29 + s * 0.9, Fq = [P(-6 + s, 0, z), P(6 - s, 0, z), P(6 - s, y, z), P(-6 + s, y, z)], Tq = [P(-6 + s, y, z), P(6 - s, y, z), P(6 - s, y, back), P(-6 + s, y, back)];
        if (Fq.every(Boolean) && Tq.every(Boolean)) { ctx.fillStyle = ttHex(mix('#c8a878', '#100c16', 0.35 + 0.45 * (1 - L))); pathPts(ctx, Fq); ctx.fill(); ctx.fillStyle = ttHex(mix('#e8d4b0', '#16121e', 0.3 + 0.5 * (1 - L))); pathPts(ctx, Tq); ctx.fill(); } }
      if (o.throne !== false) { const y0 = 1.05, z = 34, a = P(-1.1, y0, z), b = P(1.1, y0 + 3.6, z); if (a && b) { const k = a[2];
        ctx.fillStyle = ttHex(mix('#c89a3a', '#1a1208', 0.3 + 0.5 * (1 - L))); ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.fillStyle = ttHex(mix('#1f3f94', '#0a0818', 0.3 + 0.5 * (1 - L))); ctx.fillRect(a[0] + 0.25 * k, b[1] + 0.3 * k, b[0] - a[0] - 0.5 * k, (a[1] - b[1]) * 0.45);
        if (o.emptyThrone) { ctx.fillStyle = col('#000', 0.15); ctx.fillRect(a[0], a[1] - 1.6 * k, b[0] - a[0], 0.3 * k); } } } }
    // columns: two rows, far to near
    const cols = []; for (const sd of [-1, 1]) for (let z = 4; z <= 28; z += 6) cols.push([sd * 5, z]);
    cols.sort((a, b) => b[1] - a[1]);
    for (const [X, Z] of cols) egHallColumn(ctx, cam, X, Z, top, t, L, o);
    // braziers at the foot of the dais (their fire lights the hall at night)
    const bz = []; for (const X of [-6.5, 6.5]) { const p = P(X, 0, 28.5); if (p) bz.push(p); }
    return { braziers: bz };
}
function egHallColumn(ctx, cam, X, Z, top, t, L, o) {
    const R = 0.95, a = egP(cam, X, 0, Z), b = egP(cam, X, top - 1.2, Z); if (!a || !b) return; const k = a[2], w = R * k;
    if (a[0] + w * 1.6 < -10 || a[0] - w * 1.6 > W + 10) return;
    const lx = clamp((cam.x - X) * 0.08, -0.5, 0.5);   // which side faces the camera / the light
    const g = ctx.createLinearGradient(a[0] - w, 0, a[0] + w, 0), base = ttHex(mix('#e8d0a0', '#1a1222', 0.3 + 0.55 * (1 - L)));
    g.addColorStop(0, shade(base, 0.45)); g.addColorStop(0.35 + lx * 0.3, tint(base, 0.12)); g.addColorStop(1, shade(base, 0.55)); ctx.fillStyle = g; ctx.fillRect(a[0] - w, b[1], 2 * w, a[1] - b[1]);
    // painted bands and the binding at the neck, the open papyrus capital, the abacus
    const cs = ['#1f3f94', '#b8402c', '#e2b046', '#2fa6a0'];
    for (let i = 0; i < 4; i++) { const yy = lerp(b[1], a[1], 0.06 + i * 0.03); ctx.fillStyle = ttHex(mix(cs[i], '#120c18', 0.3 + 0.5 * (1 - L))); ctx.fillRect(a[0] - w, yy, 2 * w, 0.18 * k); }
    ctx.fillStyle = ttHex(mix('#c8a868', '#120c18', 0.3 + 0.5 * (1 - L))); ctx.beginPath(); ctx.moveTo(a[0] - w, b[1]); ctx.bezierCurveTo(a[0] - w * 1.1, b[1] - 0.6 * k, a[0] - w * 1.7, b[1] - 0.9 * k, a[0] - w * 1.6, b[1] - 1.2 * k); ctx.lineTo(a[0] + w * 1.6, b[1] - 1.2 * k); ctx.bezierCurveTo(a[0] + w * 1.7, b[1] - 0.9 * k, a[0] + w * 1.1, b[1] - 0.6 * k, a[0] + w, b[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#2a7a5a', 0.5 * (0.4 + 0.6 * L)); ctx.lineWidth = Math.max(1, 0.06 * k); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(a[0] + i * w * 0.25, b[1]); ctx.lineTo(a[0] + i * w * 0.5, b[1] - 1.15 * k); ctx.stroke(); }
    ctx.fillStyle = ttHex(mix('#b89868', '#100a14', 0.35 + 0.5 * (1 - L))); ctx.fillRect(a[0] - w * 1.2, b[1] - 1.55 * k, w * 2.4, 0.35 * k);
    // the shadow it throws on the floor, toward the camera
    ctx.fillStyle = col('#100a18', 0.18 + 0.2 * L); ellipse(ctx, a[0], a[1], w * 1.3, w * 0.25); ctx.fill();
}
// ---------------------------------------------------------------- a house interior (kitchen): X -3..3, Z 0..6, Y 0..3
function egHouseRoom(ctx, cam, t, o = {}) {
    const P = (X, Y, Z) => egP(cam, X, Y, Z), back = 6, top = 3.1, L = o.lit ?? 1;
    const wall = '#c8a478', wallS = ttHex(mix(wall, '#3a2a40', 0.35)), floorC = '#8a6440';
    // back wall with a doorway to the bright courtyard and a window slot
    { const Q = [P(-3, 0, back), P(3, 0, back), P(3, top, back), P(-3, top, back)]; if (Q.every(Boolean)) { ctx.fillStyle = lg(ctx, 0, Q[3][1], 0, Q[0][1], [[0, shade(wall, 0.25)], [1, shade(wall, 0.05)]]); pathPts(ctx, Q); ctx.fill();
        const d0 = P(0.6, 0, back), d1 = P(1.7, 2.2, back); ctx.fillStyle = lg(ctx, 0, d1[1], 0, d0[1], [[0, '#fff2d0'], [1, '#e8c898']]); ctx.fillRect(d0[0], d1[1], d1[0] - d0[0], d0[1] - d1[1]);
        // the courtyard through the door: a palm trunk, a sunlit wall, a jar
        ctx.fillStyle = '#d8b07a'; ctx.fillRect(d0[0], lerp(d1[1], d0[1], 0.55), d1[0] - d0[0], (d0[1] - d1[1]) * 0.45); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(lerp(d0[0], d1[0], 0.7), d1[1], (d1[0] - d0[0]) * 0.08, (d0[1] - d1[1]) * 0.7);
        const w0 = P(-2.0, 2.1, back), w1 = P(-1.0, 2.5, back); ctx.fillStyle = '#fff0c8'; ctx.fillRect(w0[0], w1[1], w1[0] - w0[0], w0[1] - w1[1]); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = Math.max(1, 0.05 * w0[2]); for (let b = 1; b < 5; b++) { const x = lerp(w0[0], w1[0], b / 5); ctx.beginPath(); ctx.moveTo(x, w1[1]); ctx.lineTo(x, w0[1]); ctx.stroke(); }
        // a niche with a lamp
        const n0 = P(1.9, 1.4, back), n1 = P(2.5, 1.9, back); ctx.fillStyle = shade(wall, 0.5); ctx.fillRect(n0[0], n1[1], n1[0] - n0[0], n0[1] - n1[1]); } }
    // side walls
    for (const sd of [-1, 1]) { const Q = egWallQ(cam, sd * 3, 0, top, cam.z + 0.62, back); if (!Q) continue; ctx.fillStyle = lg(ctx, 0, Q[3][1], 0, Q[0][1], [[0, shade(sd < 0 ? wallS : wall, 0.3)], [1, sd < 0 ? wallS : wall]]); pathPts(ctx, Q); ctx.fill(); }
    // ceiling of palm logs
    { const Q = [P(-3, top, cam.z + 0.62), P(3, top, cam.z + 0.62), P(3, top, back), P(-3, top, back)]; if (Q.every(Boolean)) { ctx.fillStyle = '#3a2618'; pathPts(ctx, Q); ctx.fill(); ctx.strokeStyle = '#5a3a22'; for (let x = -2.7; x <= 2.7; x += 0.45) { const a = P(x, top, cam.z + 0.62), b = P(x, top, back); if (a && b) { ctx.lineWidth = Math.max(1, 0.18 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } } }
    // floor and a reed mat
    { const F = [P(-3, 0, cam.z + 0.62), P(3, 0, cam.z + 0.62), P(3, 0, back), P(-3, 0, back)]; if (F.every(Boolean)) { egFloorDown(F); ctx.fillStyle = lg(ctx, 0, F[3][1], 0, H, [[0, shade(floorC, 0.1)], [1, shade(floorC, 0.35)]]); pathPts(ctx, F); ctx.fill(); }
      const M = [P(-1.6, 0, 2.6), P(1.2, 0, 2.6), P(1.2, 0, 4.6), P(-1.6, 0, 4.6)]; if (M.every(Boolean)) { ctx.fillStyle = '#b89858'; pathPts(ctx, M); ctx.fill(); ctx.strokeStyle = col('#6a5028', 0.5); ctx.lineWidth = 1; for (let q = 1; q < 14; q++) { const u = q / 14; ctx.beginPath(); ctx.moveTo(lerp(M[0][0], M[1][0], u), lerp(M[0][1], M[1][1], u)); ctx.lineTo(lerp(M[3][0], M[2][0], u), lerp(M[3][1], M[2][1], u)); ctx.stroke(); } } }
    // the domed bread oven by the left wall, its mouth glowing
    { const b = P(-2.2, 0, 4.4); if (b) { const k = b[2], w = 0.75 * k, h = 1.05 * k;
        ctx.fillStyle = lg(ctx, b[0] - w, 0, b[0] + w, 0, [[0, '#6a4428'], [0.5, '#a8784a'], [1, '#5a3a22']]); ctx.beginPath(); ctx.moveTo(b[0] - w, b[1]); ctx.bezierCurveTo(b[0] - w, b[1] - h * 1.2, b[0] + w, b[1] - h * 1.2, b[0] + w, b[1]); ctx.closePath(); ctx.fill();
        const gl = (o.oven ?? 1) * (0.85 + 0.15 * fbm(t * 5, 3)); ctx.fillStyle = rg(ctx, b[0] + w * 0.25, b[1] - h * 0.3, 0, w * 0.5, [[0, '#fff0a0'], [0.5, '#ff8a2a'], [1, '#6a1a08']]); ellipse(ctx, b[0] + w * 0.25, b[1] - h * 0.32, w * 0.34, h * 0.28); ctx.fill();
        glow(ctx, b[0] + w * 0.3, b[1] - h * 0.3, 2.2 * k, '#ff8a3a', 0.35 * gl); } }
    // shelves with jars, bowls and hanging onions on the right wall
    for (const [y, z0, z1] of [[1.5, 1.8, 4.6], [2.2, 2.2, 5.0]]) { const S = egWallQ(cam, 2.95, y - 0.06, y, z0, z1); if (S) { ctx.fillStyle = '#5a3a20'; pathPts(ctx, S); ctx.fill(); }
        const rr = rngFrom(Math.round(y * 10)); for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.55 + rr() * 0.3) { const p = egP(cam, 2.75, y, z); if (!p) continue; const k = p[2], jh = (0.3 + rr() * 0.25) * k, jw = jh * 0.4, c = ['#b8683a', '#c88a58', '#d8c8a8', '#8a5a3a'][Math.floor(rr() * 4)];
            ctx.fillStyle = lg(ctx, p[0] - jw, 0, p[0] + jw, 0, [[0, shade(c, 0.3)], [0.5, tint(c, 0.1)], [1, shade(c, 0.5)]]); ellipse(ctx, p[0], p[1] - jh * 0.45, jw, jh * 0.45); ctx.fill(); ctx.fillRect(p[0] - jw * 0.35, p[1] - jh, jw * 0.7, jh * 0.2); } }
    { const p = P(2.6, 2.95, 3.2); if (p) { ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 1.5; for (let q = 0; q < 5; q++) { const x = p[0] - q * 0.18 * p[2], y = p[1] + (0.3 + 0.1 * (q % 2)) * p[2]; ctx.beginPath(); ctx.moveTo(x, p[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = q % 2 ? '#e8d8b8' : '#c89a6a'; ellipse(ctx, x, y, 0.09 * p[2], 0.1 * p[2]); ctx.fill(); } } }
    // the light shaft from the window
    if (L > 0) { const a = P(-2.0, 2.5, back), b = P(-1.0, 2.5, back), c = P(-0.2, 0, 2.6), d = P(-1.4, 0, 2.2); if (a && b && c && d) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, a[1], 0, c[1], [[0, col('#ffe0a0', 0.22 * L)], [1, col('#ffe0a0', 0.04 * L)]]); pathPts(ctx, [a, b, c, d]); ctx.fill(); ctx.restore(); } }
}
