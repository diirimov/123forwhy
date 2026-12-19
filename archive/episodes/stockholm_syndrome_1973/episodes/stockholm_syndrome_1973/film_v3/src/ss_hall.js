// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the bank hall at 10 in the morning, built in metres (cvCam, plus C.Z0: the camera's
// own depth along the hall, so the same room is shot from anywhere along it; nothing behind C.Z0 + 0.3 is drawn).
//   Looking down the hall (+Z) toward the street doors:
//   - left wall (X = -4.2): four tall windows, the low morning sun pouring through them in shafts across the floor,
//     70s drapes in burnt orange tied back at each, radiators under the sills
//   - right side: the long teak counter (its front at X = 1.9, 1.08 m high) with brass-framed glass screens and
//     KASSA signs hanging over each window; behind it (X = 2.6 .. 5.2) the tellers' desks, typewriters, rotary
//     phones, a filing wall, the clock
//   - the far wall (Z = 19): glass double doors in a bronze frame onto the square (bright day, a car going by), the
//     bank's name in brass letters above
//   - a plaster ceiling with long recessed light troughs, opal globe pendants in a row over the customers
//   - a polished terrazzo floor that mirrors the windows and the pendants
// ============================================================================
'use strict';
const SS_HALL = { X0: -4.2, X1: 5.4, H: 4.3, Z1: 19, cX: 1.9, cX2: 2.55, cH: 1.08, gH: 2.05, cZ0: 1.0, cZ1: 15.2, door: { x: -0.2, w: 2.6, h: 2.7 } };
const SS_SUNC = '#ffe2b0';
function ssHP(C, X, Y, Z) { return cvP(C, X, Y, Z - (C.Z0 || 0)); }
function ssHQ(ctx, C, pts) { ctx.beginPath(); pts.forEach(([X, Y, Z], i) => { const p = ssHP(C, X, Y, Z); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
function ssHall(ctx, t, C, o = {}) {
    const V = SS_HALL, z0 = (C.Z0 || 0) + 0.3, P = (X, Y, Z) => ssHP(C, X, Y, Z), C2 = Object.assign({}, C, { Y: C.Y, cx: C.cx - C.f * 0 }), Cz = { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y };
    const zz = Z => Z - (C.Z0 || 0), zN = z0, open = o.doorOpen || 0, sun = o.sun ?? 1;
    // a camera that sees the hall with Z measured from the lens (for the texture helpers)
    const CT = Object.assign({}, Cz); const zr = Z => Z - (C.Z0 || 0);
    ctx.fillStyle = '#3a2c22'; ctx.fillRect(0, 0, W, H);
    // ---- ceiling: warm plaster, long light troughs along Z, the edge mouldings
    ssHQ(ctx, C, [[V.X0, V.H, zN], [V.X1, V.H, zN], [V.X1, V.H, V.Z1], [V.X0, V.H, V.Z1]]); { const a = P(0, V.H, zN), b = P(0, V.H, V.Z1); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#a89880'], [1, '#d8ccb4']]); ctx.fill(); }
    ssTexY(ctx, CT, V.H, V.X0, V.X1, zr(zN), zr(V.Z1), 'plaster', 2.5, 'overlay', 0.6);
    // a coffered ceiling: beams across every 2 m, the panels between them shaded toward the windows
    for (let z = Math.ceil(zN / 2) * 2; z < V.Z1; z += 2) { ssHQ(ctx, C, [[V.X0, V.H - 0.001, z], [V.X1, V.H - 0.001, z], [V.X1, V.H - 0.001, z + 0.28], [V.X0, V.H - 0.001, z + 0.28]]); ctx.fillStyle = 'rgba(90,70,50,0.28)'; ctx.fill(); }
    for (const tx of [-1.0, 3.9]) { ssHQ(ctx, C, [[tx - 0.12, V.H - 0.01, zN], [tx + 0.12, V.H - 0.01, zN], [tx + 0.12, V.H - 0.01, V.Z1 - 0.6], [tx - 0.12, V.H - 0.01, V.Z1 - 0.6]]); ctx.fillStyle = 'rgba(255,246,222,0.55)'; ctx.fill(); }
    // ---- floor: polished terrazzo in a warm cream, a dark border band, the reflections of the windows
    ssHQ(ctx, C, [[V.X0, 0, zN], [V.X1, 0, zN], [V.X1, 0, V.Z1], [V.X0, 0, V.Z1]]); { const a = P(0, 0, zN), b = P(0, 0, V.Z1); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#b8a284'], [1, '#d8c8a8']]); ctx.fill(); }
    ssTexY(ctx, CT, 0, V.X0, V.X1, zr(zN), zr(V.Z1), 'terrazzo', 1.4, 'overlay', 0.7);
    ctx.save(); ctx.strokeStyle = 'rgba(60,36,20,0.55)'; ctx.lineWidth = 2; for (const x of [V.X0 + 0.4, 1.5]) { const p = P(x, 0, zN), q = P(x, 0, V.Z1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    for (let z = Math.ceil(zN / 2) * 2; z < V.Z1; z += 2) { const p = P(V.X0 + 0.4, 0, z), q = P(1.5, 0, z); ctx.strokeStyle = 'rgba(80,50,30,0.18)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } ctx.restore();
    // ---- the far wall with the street doors (drawn early: the counter and figures overlap it)
    ssHallDoors(ctx, t, C, o);
    ssHallReflect(ctx, t, C, o);
    // ---- left wall: cream plaster, a teak dado; four tall windows with the sun; drapes; radiators
    const WZ = [3.2, 7.4, 11.6, 15.6];
    { ssHQ(ctx, C, [[V.X0, 0, zN], [V.X0, V.H, zN], [V.X0, V.H, V.Z1], [V.X0, 0, V.Z1]]); const a = P(V.X0, 2, zN + 0.5), b = P(V.X0, 2, V.Z1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#8a7458'], [1, '#c8b494']]); ctx.fill();
      ssTexX(ctx, CT, V.X0, zr(zN), zr(V.Z1), 0, V.H, 'plaster', 2.0, 'overlay', 0.5);
      ssHQ(ctx, C, [[V.X0, 0, zN], [V.X0, 0.95, zN], [V.X0, 0.95, V.Z1], [V.X0, 0, V.Z1]]); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#4a2c18'], [1, '#7a4a28']]); ctx.fill();
      ssTexX(ctx, CT, V.X0, zr(zN), zr(V.Z1), 0, 0.95, 'wood', 1.0, 'overlay', 0.5); }
    for (const wz of WZ) { if (wz + 1.0 < zN) continue; const za = Math.max(zN, wz - 0.85), zb = wz + 0.85;
        // the glass: bright morning outside (a pale sky, the facade across the street in sun), mullions
        ssHQ(ctx, C, [[V.X0, 1.05, za], [V.X0, 3.75, za], [V.X0, 3.75, zb], [V.X0, 1.05, zb]]); const p = P(V.X0, 2.4, wz), q = P(V.X0, 3.75, wz);
        ctx.fillStyle = lg(ctx, 0, q[1], 0, P(V.X0, 1.05, wz)[1], [[0, '#fff8e8'], [0.5, '#fff0d4'], [1, '#e8d8b8']]); ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(190,160,120,0.35)'; ssHQ(ctx, C, [[V.X0, 1.05, za], [V.X0, 2.6, za], [V.X0, 2.1, zb], [V.X0, 1.05, zb]]); ctx.fill(); ctx.restore();   // the building across the street, soft
        ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = Math.max(2, C.f * 0.05 / zr(wz)); for (const y of [2.3, 3.1]) { const a = P(V.X0, y, za), b = P(V.X0, y, zb); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        { const a = P(V.X0, 1.05, wz), b = P(V.X0, 3.75, wz); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        ctx.lineWidth = Math.max(3, C.f * 0.09 / zr(wz)); ssHQ(ctx, C, [[V.X0, 1.05, za], [V.X0, 3.75, za], [V.X0, 3.75, zb], [V.X0, 1.05, zb]]); ctx.stroke();
        // the drapes: burnt orange, gathered and tied back either side, soft vertical folds
        for (const [d0, d1] of [[za - 0.35, za + 0.12], [zb - 0.12, zb + 0.35]]) { if (d1 < zN) continue; const a0 = Math.max(zN, d0);
            ssHQ(ctx, C, [[V.X0 + 0.06, 0.3, a0], [V.X0 + 0.06, 3.95, a0], [V.X0 + 0.06, 3.95, d1], [V.X0 + 0.06, 0.3, d1]]); const pa = P(V.X0, 2, a0), pb = P(V.X0, 2, d1);
            ctx.fillStyle = lg(ctx, pa[0], 0, pb[0], 0, [[0, '#7a3416'], [0.25, '#c8642a'], [0.5, '#8a3c18'], [0.75, '#d0702e'], [1, '#7a3416']]); ctx.fill();
            const tb = P(V.X0 + 0.06, 1.6, (a0 + d1) / 2); ctx.fillStyle = '#e8b050'; ctx.fillRect(tb[0] - 3, tb[1] - 2, Math.abs(pb[0] - pa[0]) * 0.5 + 6, 5); }
        // a radiator under the sill
        if (za > zN) { ssHQ(ctx, C, [[V.X0 + 0.08, 0.2, za + 0.1], [V.X0 + 0.08, 0.85, za + 0.1], [V.X0 + 0.08, 0.85, zb - 0.1], [V.X0 + 0.08, 0.2, zb - 0.1]]); ctx.fillStyle = '#d8d0bc'; ctx.fill();
            ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 1.2; for (let k = 0; k < 14; k++) { const z = lerp(za + 0.12, zb - 0.12, k / 13), a = P(V.X0 + 0.08, 0.22, z), b = P(V.X0 + 0.08, 0.83, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } }
    // ---- right side: the back wall behind the tellers (X = 5.4): a teak dado, the filing wall, the clock, the sign
    { ssHQ(ctx, C, [[V.X1, 0, zN], [V.X1, V.H, zN], [V.X1, V.H, V.Z1], [V.X1, 0, V.Z1]]); const a = P(V.X1, 2, zN + 0.5), b = P(V.X1, 2, V.Z1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#9a8466'], [1, '#c8b494']]); ctx.fill();
      ssTexX(ctx, CT, V.X1, zr(zN), zr(V.Z1), 0, V.H, 'plaster', 2.0, 'overlay', 0.5);
      // a wall of filing drawers (olive), a band of teak above
      if (zN < 12.9) { ssHQ(ctx, C, [[V.X1, 0, Math.max(zN, 3)], [V.X1, 1.9, Math.max(zN, 3)], [V.X1, 1.9, 13], [V.X1, 0, 13]]); ctx.fillStyle = col('#6a6a40'); ctx.fill();
      ssTexX(ctx, CT, V.X1, zr(Math.max(zN, 3)), zr(13), 0, 1.9, 'steel', 1.0, 'overlay', 0.5);
      ctx.strokeStyle = 'rgba(30,30,10,0.5)'; ctx.lineWidth = 1.2; for (let y = 0.4; y < 1.9; y += 0.38) { const p = P(V.X1, y, Math.max(zN, 3)), q = P(V.X1, y, 13); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } }
      for (let z = 3; z < 13; z += 0.5) { if (z < zN) continue; const p = P(V.X1, 0, z), q = P(V.X1, 1.9, z); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      ssHQ(ctx, C, [[V.X1, 1.9, Math.max(zN, 1)], [V.X1, 2.25, Math.max(zN, 1)], [V.X1, 2.25, V.Z1], [V.X1, 1.9, V.Z1]]); ctx.fillStyle = '#6a3e1e'; ctx.fill();
      // the clock (10:15) and a framed savings poster
      { const cz = 9.0; if (cz > zN + 0.5) { const p = P(V.X1 - 0.02, 3.1, cz), r = C.f * 0.32 / zr(cz); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(0.45, 1); ssClock(ctx, 0, 0, r, 10.25 + (t - 5.4) / 3600, { x: -0.5 }, { sec: (t * 1.0 + 12) % 60 }); ctx.restore(); } }
      { const z0_ = 5.2, z1_ = 6.6; if (z0_ > zN) { ssHQ(ctx, C, [[V.X1, 2.55, z0_], [V.X1, 3.65, z0_], [V.X1, 3.65, z1_], [V.X1, 2.55, z1_]]); ctx.fillStyle = '#d8a038'; ctx.fill(); ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3; ctx.stroke();
          ssHQ(ctx, C, [[V.X1, 2.75, z0_ + 0.2], [V.X1, 3.35, z0_ + 0.2], [V.X1, 3.35, z0_ + 0.65], [V.X1, 2.75, z0_ + 0.65]]); ctx.fillStyle = '#b84a22'; ctx.fill();
          cvWallText(ctx, Cz, V.X1 - 0.01, zr(z0_ + 0.72), zr(z1_ - 0.08), 2.95, 3.4, 'SPARA', '#3a1e10'); } } }
    // ---- the pendants: opal globes on brass rods, a row over the customers' side
    for (const pz of [2.6, 5.6, 8.6, 11.6, 14.6]) { if (pz < zN + 0.4) continue; const top = P(-1.0, V.H, pz), s = C.f / zr(pz), sw = (o.swing && o.swing(pz)) || 0;
        ssPendant(ctx, top[0], top[1], s * 1.15, s * 0.2, sw, { x: 0.3 }, { on: 0.9 }); }
}
// the far wall: bronze-framed glass double doors (o.doorOpen 0..1 swings both leaves inward toward the lens), the
// bright square outside, the bank's name above
function ssHallDoors(ctx, t, C, o = {}) {
    const V = SS_HALL, D = V.door, Z = V.Z1, P = (X, Y) => ssHP(C, X, Y, Z), zr = Z - (C.Z0 || 0), s = C.f / zr, open = o.doorOpen || 0;
    ssHQ(ctx, C, [[V.X0, 0, Z], [V.X1, 0, Z], [V.X1, V.H, Z], [V.X0, V.H, Z]]); ctx.fillStyle = '#b8a688'; ctx.fill();
    ssTexZ(ctx, { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y }, zr, V.X0, V.X1, 0, V.H, 'stone', 2.2, 'overlay', 0.5);
    // the brass letters over the doors
    { const a = P(D.x, 3.45); ctx.save(); ctx.font = `800 ${Math.round(s * 0.36)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,24,10,0.45)'; ctx.fillText('KREDITBANKEN', a[0] + s * 0.02, a[1] + s * 0.025);
      ctx.fillStyle = lg(ctx, 0, a[1] - s * 0.18, 0, a[1] + s * 0.18, [[0, '#fff0b8'], [0.5, '#c8963a'], [1, '#7a5420']]); ctx.fillText('KREDITBANKEN', a[0], a[1]); ctx.restore(); }
    // the opening and the street beyond: sunlit, pale, a facade across the square, a car passing
    const x0 = D.x - D.w / 2, x1 = D.x + D.w / 2, A = P(x0, D.h), B = P(x1, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, A[1], 0, B[1], [[0, '#fff8ea'], [0.55, '#f6e6c8'], [0.56, '#c8b08c'], [1, '#a89070']]); ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
    (o.street || ssStreetView)(ctx, A, B, s, t, C);
    ctx.restore();
    // a soft bloom round the bright opening
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(6, s * 0.25)}px)`; ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.restore();
    // the two leaves: bronze frames, glass with a reflection, a horizontal push bar; swung in about their outer hinges
    for (const sd of [-1, 1]) { const hx = sd < 0 ? x0 : x1, w = D.w / 2, th = open * 1.25 * (sd < 0 ? 1 : -1) * -1;
        const pt = (u, y) => { const ang = sd < 0 ? -open * 1.3 : open * 1.3, X = hx - sd * u * Math.cos(Math.abs(ang)), Zl = Z - u * Math.sin(Math.abs(ang)); return ssHP(C, X, y, Zl); };
        const q = [pt(0, 0), pt(0, D.h), pt(w, D.h), pt(w, 0)];
        ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); { const k = Math.min(1, open * 2); ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, `rgba(90,80,70,${0.15 + 0.45 * k})`], [0.5, `rgba(150,160,165,${0.15 + 0.3 * k})`], [1, `rgba(70,60,50,${0.15 + 0.5 * k})`]]); ctx.fill(); }
        ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, 'rgba(255,255,255,0)'], [0.45, 'rgba(255,250,235,0.22)'], [0.55, 'rgba(255,255,255,0)']]); ctx.fillRect(Math.min(q[0][0], q[2][0]) - 50, q[1][1] - 50, Math.abs(q[2][0] - q[0][0]) + 100, q[0][1] - q[1][1] + 100); ctx.restore();
        ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = Math.max(3, s * 0.13); ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = 'rgba(232,192,112,0.55)'; ctx.lineWidth = Math.max(1, s * 0.025); ctx.stroke();
        const b0 = pt(0.15, 1.05), b1 = pt(w - 0.12, 1.05); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = Math.max(3, s * 0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); }
    // the frame round the opening
    ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = Math.max(4, s * 0.14); ctx.strokeRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
}
// Norrmalmstorg seen through the bank's doors, overexposed by the morning: the stone and stucco facades across the
// square (windows in rows, shop awnings at the ground floor), linden trees, a lamp post, a parked car and one
// passing, people crossing; all washed toward white as a bright exterior seen from a dim room
function ssStreetView(ctx, A, B, s, t, C) {
    const V = SS_HALL, ZS = V.Z1 + 24, P = (X, Y, Z) => ssHP(C, X, Y, Z), zr = Z => Z - (C.Z0 || 0), ss = C.f / zr(ZS);
    ctx.fillStyle = lg(ctx, 0, A[1], 0, B[1], [[0, '#dfe8f0'], [1, '#f4ece0']]); ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
    // the ground of the square, from the doorstep to the facades
    { const g0 = P(-30, 0, V.Z1 + 0.5), g1 = P(-30, 0, ZS); ctx.fillStyle = lg(ctx, 0, g1[1], 0, B[1], [[0, '#c8bca8'], [1, '#e0d4c0']]); ctx.fillRect(A[0], g1[1], B[0] - A[0], B[1] - g1[1]); }
    // the facades: five buildings, stone and ochre stucco, 5 storeys, windows, a cornice, awnings below
    const cols = ['#d8c8a8', '#e0b888', '#c8b8a0', '#d8a878', '#e2d2b4'], r = rngFrom(1973);
    for (let b = 0; b < 5; b++) { const x0 = -16 + b * 6.6, x1 = x0 + 6.4, hgt = 15 + r() * 4, a = P(x0, hgt, ZS), c = P(x1, 0, ZS);
        ctx.fillStyle = cols[b]; ctx.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]);
        ctx.fillStyle = 'rgba(90,70,50,0.35)'; ctx.fillRect(a[0], a[1], c[0] - a[0], Math.max(2, ss * 0.5));
        for (let fl = 1; fl < 5; fl++) for (let w = 0; w < 4; w++) { const p = P(x0 + 0.8 + w * 1.5, 3.4 + fl * 2.9, ZS); ctx.fillStyle = 'rgba(70,80,96,0.5)'; ctx.fillRect(p[0], p[1], ss * 0.8, ss * 1.6); }
        const aw = P(x0 + 0.3, 3.0, ZS), aw2 = P(x1 - 0.3, 2.2, ZS); ctx.fillStyle = ['#c86a2a', '#6a6a40', '#8a2a24', '#c8902c', '#4a5a6a'][b]; ctx.fillRect(aw[0], aw[1], aw2[0] - aw[0], aw2[1] - aw[1]);
        const sh = P(x0 + 0.5, 2.2, ZS), sh2 = P(x1 - 0.5, 0, ZS); ctx.fillStyle = 'rgba(60,60,70,0.35)'; ctx.fillRect(sh[0], sh[1], sh2[0] - sh[0], sh2[1] - sh[1]); }
    // the lindens on the square, a lamp post
    for (const [X, Z] of [[-6, V.Z1 + 12], [5.5, V.Z1 + 14], [-12, V.Z1 + 16]]) { const p = P(X, 0, Z), q = C.f / zr(Z); ctx.fillStyle = '#6a5a44'; ctx.fillRect(p[0] - q * 0.15, p[1] - q * 3, q * 0.3, q * 3);
        ctx.fillStyle = 'rgba(110,130,80,0.85)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(p[0] + Math.cos(k * 2.3) * q * 1.4 + Math.sin(t * 0.8 + k) * q * 0.05, p[1] - q * (4.4 + Math.sin(k * 1.7) * 1.0), q * (1.3 + 0.3 * Math.sin(k)), 0, TAU); ctx.fill(); } }
    { const p = P(2.2, 0, V.Z1 + 6), q = C.f / zr(V.Z1 + 6); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(p[0] - q * 0.05, p[1] - q * 4.2, q * 0.1, q * 4.2); ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - q * 4.2, q * 0.25, q * 0.18, 0, 0, TAU); ctx.fill(); }
    // a parked car (a boxy 70s saloon, mustard) and one passing (white), right-hand traffic
    const car = (X, Z, c, dir) => { const p = P(X, 0, Z), q = C.f / zr(Z); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(p[0] - q * 2.2, p[1] - q * 0.95, q * 4.4, q * 0.6, q * 0.1); ctx.fill(); ctx.beginPath(); ctx.roundRect(p[0] - q * 1.2 + dir * q * 0.2, p[1] - q * 1.4, q * 2.2, q * 0.5, q * 0.1); ctx.fill();
        ctx.fillStyle = 'rgba(90,110,130,0.7)'; ctx.fillRect(p[0] - q * 1.05 + dir * q * 0.2, p[1] - q * 1.32, q * 1.9, q * 0.36); ctx.fillStyle = '#1e1c1a'; for (const dx of [-1.4, 1.4]) { ctx.beginPath(); ctx.arc(p[0] + q * dx, p[1] - q * 0.3, q * 0.3, 0, TAU); ctx.fill(); } ctx.fillStyle = '#e8e8e8'; ctx.fillRect(p[0] - q * 2.2, p[1] - q * 0.55, q * 4.4, q * 0.08); };
    car(-4.5, V.Z1 + 8, '#c8902c', 1);
    { const u = ((t * 0.18 + 0.2) % 1.4) - 0.2; car(lerp(14, -14, u), V.Z1 + 11, '#ece6dc', -1); }
    // people crossing the square (simple, far, washed out)
    for (let k = 0; k < 7; k++) { const rr = rngFrom(500 + k), Z = V.Z1 + 4 + rr() * 14, dir = rr() < 0.5 ? -1 : 1, X = ((rr() * 20 - 10 + dir * t * 1.1) % 20 + 30) % 20 - 10, p = P(X, 0, Z), q = C.f / zr(Z), bob = Math.abs(Math.sin(t * 6 + k)) * q * 0.04;
        ctx.fillStyle = ['#5a3a2a', '#3a4a5a', '#8a5a2a', '#6a2a24', '#2a2a2a', '#c8902c', '#4a5a3a'][k]; ctx.beginPath(); ctx.roundRect(p[0] - q * 0.24, p[1] - q * 1.5 - bob, q * 0.48, q * 0.75, q * 0.12); ctx.fill();
        ctx.fillStyle = '#3a3030'; ctx.fillRect(p[0] - q * 0.18, p[1] - q * 0.78, q * 0.14, q * 0.78); ctx.fillRect(p[0] + q * 0.04, p[1] - q * 0.78, q * 0.14, q * 0.78);
        ctx.fillStyle = '#d8b090'; ctx.beginPath(); ctx.arc(p[0], p[1] - q * 1.66 - bob, q * 0.13, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(p[0], p[1] - q * 1.71 - bob, q * 0.13, Math.PI, TAU); ctx.fill(); }
    // the exposure: everything outside pushed toward white
    ctx.fillStyle = 'rgba(255,248,236,0.45)'; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
}
// the counter: teak front with vertical slats, a dark top, brass-framed glass screens with KASSA signs; drawn after the
// figures behind it (the tellers) and before those in front of it
function ssCounter(ctx, t, C, o = {}) {
    const V = SS_HALL, zN = Math.max((C.Z0 || 0) + 0.3, V.cZ0), P = (X, Y, Z) => ssHP(C, X, Y, Z), zr = Z => Z - (C.Z0 || 0), Cz = { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y };
    if (zN > V.cZ1) return;
    // the top (seen from above or below depending on the eye height), then the front face
    ssHQ(ctx, C, [[V.cX - 0.04, V.cH, zN], [V.cX2, V.cH, zN], [V.cX2, V.cH, V.cZ1], [V.cX - 0.04, V.cH, V.cZ1]]); ctx.fillStyle = '#3a2010'; ctx.fill();
    ssHQ(ctx, C, [[V.cX, 0, zN], [V.cX, V.cH, zN], [V.cX, V.cH, V.cZ1], [V.cX, 0, V.cZ1]]); { const a = P(V.cX, 0.5, zN), b = P(V.cX, 0.5, V.cZ1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#6a3a1a'], [1, '#9a5a2a']]); ctx.fill(); }
    ssTexX(ctx, Cz, V.cX, zr(zN), zr(V.cZ1), 0, V.cH, 'wood', 0.9, 'overlay', 0.7);
    ctx.save(); ssHQ(ctx, C, [[V.cX, 0, zN], [V.cX, V.cH, zN], [V.cX, V.cH, V.cZ1], [V.cX, 0, V.cZ1]]); ctx.clip();
    for (let z = Math.ceil(zN / 0.12) * 0.12; z < V.cZ1; z += 0.12) { const a = P(V.cX, 0.1, z), b = P(V.cX, V.cH - 0.08, z); ctx.strokeStyle = 'rgba(30,14,4,0.35)'; ctx.lineWidth = Math.max(1, C.f * 0.008 / zr(z)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,200,140,0.12)'; ctx.beginPath(); ctx.moveTo(a[0] + 1.5, a[1]); ctx.lineTo(b[0] + 1.5, b[1]); ctx.stroke(); }
    // the plinth and the brass kick rail
    ssHQ(ctx, C, [[V.cX, 0, zN], [V.cX, 0.1, zN], [V.cX, 0.1, V.cZ1], [V.cX, 0, V.cZ1]]); ctx.fillStyle = '#2a160a'; ctx.fill(); ctx.restore();
    { const a = P(V.cX - 0.04, V.cH, zN), b = P(V.cX - 0.04, V.cH, V.cZ1); ctx.strokeStyle = '#d8a858'; ctx.lineWidth = Math.max(2, C.f * 0.03 / zr(zN)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the glass screens: brass posts every window, a sign over each; the speaking slot
    const posts = [2.0, 4.6, 7.2, 9.8, 12.4, 15.0];
    for (let i = 0; i < posts.length; i++) { const z = posts[i]; if (z < zN) continue; const a = P(V.cX + 0.25, V.cH, z), b = P(V.cX + 0.25, V.gH, z);
        ctx.strokeStyle = '#b8883a'; ctx.lineWidth = Math.max(2, C.f * 0.04 / zr(z)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ssHQ(ctx, C, [[V.cX + 0.25, V.cH + 0.22, zN], [V.cX + 0.25, V.gH, zN], [V.cX + 0.25, V.gH, V.cZ1], [V.cX + 0.25, V.cH + 0.22, V.cZ1]]); ctx.fillStyle = 'rgba(220,235,240,0.1)'; ctx.fill();
    { const a = P(V.cX + 0.25, V.gH, zN), b = P(V.cX + 0.25, V.gH, V.cZ1); ctx.strokeStyle = '#b8883a'; ctx.lineWidth = Math.max(2, C.f * 0.04 / zr(zN)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let i = 0; i < posts.length - 1; i++) { const z0 = posts[i] + 0.4, z1 = posts[i + 1] - 0.4; if (z1 < zN) continue;
        // a glint running down each pane
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ssHQ(ctx, C, [[V.cX + 0.25, V.cH + 0.25, Math.max(zN, z0)], [V.cX + 0.25, V.gH - 0.05, Math.max(zN, z0) + 0.5], [V.cX + 0.25, V.gH - 0.05, Math.max(zN, z0) + 0.7], [V.cX + 0.25, V.cH + 0.25, Math.max(zN, z0) + 0.2]]); ctx.fillStyle = 'rgba(255,250,235,0.16)'; ctx.fill(); ctx.restore();
        // the KASSA sign: a dark plate hanging over the window, cream letters
        const zm = (posts[i] + posts[i + 1]) / 2; if (zm < zN + 0.3) continue; const s = C.f / zr(zm);
        ssHQ(ctx, C, [[V.cX + 0.25, V.gH + 0.12, zm - 0.55], [V.cX + 0.25, V.gH + 0.42, zm - 0.55], [V.cX + 0.25, V.gH + 0.42, zm + 0.55], [V.cX + 0.25, V.gH + 0.12, zm + 0.55]]); ctx.fillStyle = '#2a1a12'; ctx.fill();
        cvWallText(ctx, Cz, V.cX + 0.24, zr(zm - 0.48), zr(zm + 0.48), V.gH + 0.17, V.gH + 0.37, 'KASSA ' + (i + 1), '#f0dcb0'); }
}
// the light in the hall: warm daylight from the windows (left), the troughs overhead; the sun on the floor in long
// shafts; a gentle multiply so the far corners and the space under the counter fall darker
function ssHallFinish(ctx, t, C, o = {}) {
    const V = SS_HALL, zN = (C.Z0 || 0) + 0.3, P = (X, Y, Z) => ssHP(C, X, Y, Z), sun = o.sun ?? 1;
    // the sun shafts: from each window, a parallelogram of light thrown across the floor toward the counter (the low
    // sun from the left and a little behind), and the beam itself in the air, with dust
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const wz of [3.2, 7.4, 11.6, 15.6]) { const za = wz - 0.8, zb = wz + 0.8; if (zb < zN + 0.2) continue; const off = 2.6, dz = -1.3;
        const f = [[V.X0, 0, za], [V.X0 + off, 0, za + dz], [V.X0 + off, 0, zb + dz], [V.X0, 0, zb]].map(([X, Y, Z]) => [X, Y, Math.max(zN + 0.05, Z)]);
        ssHQ(ctx, C, f); ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = col(SS_SUNC, 0.38 * sun); ctx.fill(); ctx.restore();
        // the beam in the air: from the window to the floor patch
        const w0 = P(V.X0, 3.7, Math.max(zN + 0.1, za)), w1 = P(V.X0, 3.7, zb), f0 = P(V.X0 + off, 0, Math.max(zN + 0.1, za + dz)), f1 = P(V.X0 + off, 0, zb + dz);
        ctx.save(); ctx.filter = 'blur(18px)'; ctx.fillStyle = lg(ctx, w0[0], w0[1], f0[0], f0[1], [[0, col(SS_SUNC, 0.22 * sun)], [1, col(SS_SUNC, 0.05 * sun)]]); ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.lineTo(w1[0], w1[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f0[0], f0[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // the reflections in the polished floor: the windows' brightness smeared straight down below them
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(12px)';
    for (const wz of [3.2, 7.4, 11.6, 15.6]) { if (wz < zN + 0.5) continue; const a = P(V.X0, 0, wz - 0.6), b = P(V.X0 + 1.2, 0, wz + 0.6), r = P(V.X0 + 0.4, 0, wz); ctx.fillStyle = 'rgba(255,240,210,0.16)'; ctx.beginPath(); ctx.ellipse(r[0], r[1], Math.abs(b[0] - a[0]) * 0.6 + 6, Math.abs(b[1] - a[1]) * 2 + 8, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    const lp = P(V.X0 + 1.5, 1.6, 8), lp2 = P(0, 3.6, 10), dk = P(V.X1, 0.6, 6);
    ssLightPass(ctx, o.amb || '#b49a80', [{ x: lp[0], y: lp[1], r: C.f * 1.2, c: '#fff0dc', a: 0.55 }, { x: lp2[0], y: lp2[1], r: C.f * 1.0, c: '#ffe8c8', a: 0.35 }].concat(o.lights || []));
    ssMotes(ctx, t, 0, 0, W, H, 60, '#fff2d8', 0.35 * sun, 91, { rise: 0.15 });
}
// the customers' writing desk: a teak standing desk (Y = 1.1) with a slanted top, deposit slips in a rack, a pen on a
// chain, a desk calendar turned to 23 AUGUSTI, a glass ashtray with a cigarette left burning (its smoke curling up)
function ssWritingDesk(ctx, t, C, X0, X1, Z0, Z1, Lt) {
    const P = (X, Y, Z) => ssHP(C, X, Y, Z), zr = Z => Z - (C.Z0 || 0), Y = 1.1, Cz = { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y };
    if (zr(Z0) < 0.25) return;
    // the legs (two slab ends), the front panel, the top
    for (const x of [X0 + 0.08, X1 - 0.12]) { ssHQ(ctx, C, [[x, 0, Z0 + 0.1], [x + 0.06, 0, Z0 + 0.1], [x + 0.06, Y, Z0 + 0.1], [x, Y, Z0 + 0.1]]); ctx.fillStyle = '#4a2a14'; ctx.fill(); }
    ssHQ(ctx, C, [[X0, Y - 0.2, Z0], [X1, Y - 0.2, Z0], [X1, Y, Z0], [X0, Y, Z0]]); ctx.fillStyle = '#5a3418'; ctx.fill(); ssTexZ(ctx, Cz, zr(Z0), X0, X1, Y - 0.2, Y, 'wood', 0.8, 'overlay', 0.6);
    ssHQ(ctx, C, [[X0, Y, Z0], [X1, Y, Z0], [X1, Y + 0.08, Z1], [X0, Y + 0.08, Z1]]); { const a = P(X0, Y, Z0), b = P(X0, Y + 0.08, Z1); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#8a5228'], [1, '#6a3c1c']]); ctx.fill(); }
    ssTexY(ctx, Cz, Y + 0.04, X0, X1, zr(Z0), zr(Z1), 'wood', 1.2, 'overlay', 0.55, 10);
    { const a = P(X0, Y, Z0), b = P(X1, Y, Z0); ctx.strokeStyle = '#c8904a'; ctx.lineWidth = Math.max(2, C.f * 0.012 / zr(Z0)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const at = (u, v, h = 0) => P(lerp(X0, X1, u), Y + 0.08 * v + h, lerp(Z0, Z1, v)), sAt = v => C.f / zr(lerp(Z0, Z1, v));
    // forms: a few slips lying askew
    for (const [u, v, r, c] of [[0.3, 0.45, 0.15, '#f2eada'], [0.36, 0.5, -0.1, '#e8dcc0'], [0.62, 0.55, 0.3, '#f6e8c8']]) { const p = at(u, v, 0.002), s = sAt(v); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.38); ctx.rotate(r); ctx.fillStyle = c; ctx.fillRect(-s * 0.1, -s * 0.07, s * 0.2, s * 0.14);
        ctx.fillStyle = 'rgba(60,50,40,0.4)'; for (let k = 0; k < 5; k++) ctx.fillRect(-s * 0.08, -s * 0.05 + k * s * 0.022, s * 0.12, Math.max(1, s * 0.004)); ctx.restore(); }
    // the desk calendar: a small easel, cream card, "23" big in red, AUGUSTI under it
    { const p = at(0.8, 0.35), s = sAt(0.35); ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(p[0] - s * 0.06, p[1]); ctx.lineTo(p[0] - s * 0.045, p[1] - s * 0.12); ctx.lineTo(p[0] + s * 0.045, p[1] - s * 0.12); ctx.lineTo(p[0] + s * 0.06, p[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4ecdc'; ctx.fillRect(p[0] - s * 0.05, p[1] - s * 0.115, s * 0.1, s * 0.105); ctx.fillStyle = '#b8241e'; ctx.font = `800 ${Math.max(6, s * 0.055)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('23', p[0], p[1] - s * 0.072);
      ctx.fillStyle = '#3a2a1a'; ctx.font = `700 ${Math.max(4, s * 0.016)}px Inter`; ctx.fillText('AUGUSTI', p[0], p[1] - s * 0.03); ctx.fillText('1973', p[0], p[1] - s * 0.017); }
    // the pen on its chain, the stand
    { const p = at(0.5, 0.75), s = sAt(0.75); ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.03, s * 0.012, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = Math.max(1.5, s * 0.008); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1] - s * 0.005); ctx.lineTo(p[0] - s * 0.12, p[1] - s * 0.02); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,190,170,0.8)'; ctx.lineWidth = Math.max(1, s * 0.002); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] - s * 0.05, p[1] + s * 0.03, p[0] - s * 0.1, p[1] - s * 0.015); ctx.stroke(); }
    // the glass ashtray and a cigarette burning in it: the smoke rises in a thin curl, drifting
    { const p = at(0.12, 0.3), s = sAt(0.3); ctx.fillStyle = 'rgba(200,220,220,0.45)'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.01, s * 0.06, s * 0.022, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = Math.max(1, s * 0.004); ctx.stroke();
      ctx.strokeStyle = '#f0ece2'; ctx.lineWidth = Math.max(2, s * 0.009); ctx.beginPath(); ctx.moveTo(p[0] + s * 0.01, p[1] - s * 0.015); ctx.lineTo(p[0] + s * 0.075, p[1] - s * 0.03); ctx.stroke();
      const tip = [p[0] + s * 0.075, p[1] - s * 0.03]; glow(ctx, tip[0], tip[1], s * 0.02, '#ff7a30', 0.8);
      ctx.save(); ctx.strokeStyle = 'rgba(230,226,220,0.32)'; ctx.lineWidth = Math.max(1.5, s * 0.008); ctx.filter = `blur(${Math.max(1, s * 0.004)}px)`; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      for (let k = 1; k <= 24; k++) { const u = k / 24, yy = tip[1] - u * s * 0.55, xx = tip[0] + Math.sin(u * 7 - t * 2.4) * s * 0.03 * u + noise1(u * 3 + t * 0.6, 4) * s * 0.06 * u * u; ctx.lineTo(xx, yy); } ctx.stroke(); ctx.restore(); }
}
// the floor mirrors what hangs and stands above it: the pendants' globes and the windows, softly
function ssHallReflect(ctx, t, C, o = {}) {
    const V = SS_HALL, zN = (C.Z0 || 0) + 0.6, P = (X, Y, Z) => ssHP(C, X, Y, Z);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const pz of [2.6, 5.6, 8.6, 11.6, 14.6]) { if (pz < zN) continue; const s = C.f / (pz - (C.Z0 || 0)), p = P(-1.0, -(V.H - 1.15), pz); ctx.save(); ctx.filter = `blur(${Math.max(2, s * 0.08)}px)`; ctx.fillStyle = 'rgba(255,240,200,0.4)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.16, s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    for (const wz of [3.2, 7.4, 11.6, 15.6]) { const za = Math.max(zN, wz - 0.85), zb = wz + 0.85; if (zb < zN) continue; ctx.save(); ctx.filter = 'blur(14px)'; ssHQ(ctx, C, [[V.X0, -1.05, za], [V.X0, -3.0, za], [V.X0, -3.0, zb], [V.X0, -1.05, zb]]); ctx.fillStyle = 'rgba(255,238,210,0.22)'; ctx.fill(); ctx.restore(); }
    { const D = V.door, a = P(D.x - D.w / 2, 0, V.Z1), b = P(D.x + D.w / 2, -D.h * 0.8, V.Z1); ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, 'rgba(255,246,226,0.45)'], [1, 'rgba(255,246,226,0)']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); }
    ctx.restore();
}
// a rubber plant (Ficus elastica) in a glazed orange pot, the 1970s office plant: glossy oval leaves on a curving
// stem, each leaf lit on its upper face, the veins drawn; the leaves sway a little in the draught from the doors
function ssPlant(ctx, C, X, Z, t, o = {}) {
    const zr = Z - (C.Z0 || 0); if (zr < 0.3) return; const A = ssHP(C, X, 0, Z), s = C.f / zr, hgt = o.h ?? 1.5, r = rngFrom(o.seed || 7);
    // the pot
    const pw = 0.22 * s, ph = 0.36 * s, py = A[1];
    ctx.fillStyle = lg(ctx, A[0] - pw, 0, A[0] + pw, 0, [[0, '#8a3a14'], [0.4, '#d8702a'], [1, '#6a2a0e']]); ctx.beginPath(); ctx.moveTo(A[0] - pw, py - ph); ctx.lineTo(A[0] + pw, py - ph); ctx.lineTo(A[0] + pw * 0.78, py); ctx.lineTo(A[0] - pw * 0.78, py); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.fillRect(A[0] - pw * 0.6, py - ph * 0.95, pw * 0.18, ph * 0.85);
    ctx.fillStyle = '#4a2010'; ctx.beginPath(); ctx.ellipse(A[0], py - ph, pw, pw * 0.22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.ellipse(A[0], py - ph + pw * 0.04, pw * 0.86, pw * 0.16, 0, 0, TAU); ctx.fill();
    contactShadow(ctx, A[0], py, pw * 2.4, 0.4);
    // the stems and leaves
    const stems = o.stems || 3;
    for (let k = 0; k < stems; k++) { const lean = (k - (stems - 1) / 2) * 0.18 + (r() - 0.5) * 0.1, hk = hgt * (0.75 + r() * 0.3) * s, base = [A[0] + (r() - 0.5) * pw * 0.6, py - ph];
        const pt = u => { const sw = Math.sin(t * 1.1 + k * 2 + u * 2) * 0.012 * s * u; return [base[0] + lean * hk * u * u + sw, base[1] - hk * u]; };
        ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = Math.max(1.5, s * 0.014); ctx.beginPath(); for (let i = 0; i <= 12; i++) { const p = pt(i / 12); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        for (let j = 0; j < 7; j++) { const u = 0.22 + j * 0.115 + r() * 0.03; if (u > 1) break; const p = pt(u), sd = j % 2 ? 1 : -1, ang = -Math.PI / 2 + sd * (0.7 + r() * 0.5) + lean, L = s * (0.2 + 0.1 * r()) * (1.1 - u * 0.4), Wd = L * 0.42, fl = Math.sin(t * 1.6 + j + k) * 0.06;
            ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang + fl); ctx.fillStyle = lg(ctx, 0, -Wd, 0, Wd, [[0, '#4a7a3a'], [0.45, '#2a5a2a'], [1, '#143a1a']]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(L * 0.25, -Wd, L * 0.85, -Wd * 0.8, L, 0); ctx.bezierCurveTo(L * 0.85, Wd * 0.8, L * 0.25, Wd, 0, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(200,230,170,0.35)'; ctx.lineWidth = Math.max(1, s * 0.004); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.92, 0); ctx.stroke();
            ctx.fillStyle = 'rgba(255,250,220,0.22)'; ctx.beginPath(); ctx.ellipse(L * 0.45, -Wd * 0.4, L * 0.22, Wd * 0.18, -0.1, 0, TAU); ctx.fill(); ctx.restore(); } }
}
// the queue barrier: polished brass posts on round bases, burgundy velvet ropes sagging between them (pts: [X, Z]...)
function ssStanchions(ctx, C, pts, t, o = {}) {
    const zr = Z => Z - (C.Z0 || 0), Hh = 0.95, P = (X, Y, Z) => ssHP(C, X, Y, Z), ok = Z => zr(Z) > 0.25;
    for (let i = 0; i < pts.length - 1; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1]; if (!ok(za) || !ok(zb)) continue;
        const a = P(xa, Hh - 0.06, za), b = P(xb, Hh - 0.06, zb), sg = (C.f / zr((za + zb) / 2)) * (0.16 + 0.01 * Math.sin(t * 1.3 + i)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sg];
        ctx.strokeStyle = '#5a0e16'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, C.f * 0.045 / zr((za + zb) / 2)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1] + sg, b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(220,90,90,0.45)'; ctx.lineWidth *= 0.35; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 2); ctx.quadraticCurveTo(m[0], m[1] + sg - 3, b[0], b[1] - 2); ctx.stroke(); }
    for (const [X, Z] of pts) { if (!ok(Z)) continue; const s = C.f / zr(Z), b = P(X, 0, Z), tp = P(X, Hh, Z), w = 0.028 * s;
        contactShadow(ctx, b[0], b[1], 0.5 * s, 0.35);
        ctx.fillStyle = lg(ctx, b[0] - 0.16 * s, 0, b[0] + 0.16 * s, 0, [[0, '#6a4a1a'], [0.4, '#f0d080'], [0.6, '#c89a40'], [1, '#5a3a12']]); ctx.beginPath(); ctx.ellipse(b[0], b[1] - 0.01 * s, 0.16 * s, 0.045 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, b[0] - w, 0, b[0] + w, 0, [[0, '#6a4a1a'], [0.35, '#ffe8a0'], [0.6, '#c89a40'], [1, '#4a2e0e']]); ctx.fillRect(b[0] - w, tp[1], w * 2, b[1] - tp[1]);
        ctx.beginPath(); ctx.arc(tp[0], tp[1], w * 1.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,240,0.7)'; ctx.beginPath(); ctx.arc(tp[0] - w * 0.5, tp[1] - w * 0.5, w * 0.5, 0, TAU); ctx.fill(); }
}
// people of 1973 (seeded): V2 personas (the V2 face, torso, arms and legs), each face built from its own seed (no two
// alike, none borrowed from earlier films), hair of the time, summer clothes in the period palette (it is August)
const SS70_TOPS = ['#c8902c', '#b85a24', '#6a6a30', '#5a3a22', '#8a2a2a', '#e8dcc0', '#4a5a3a', '#a86a3a', '#7a4a6a', '#3a4a5a', '#d8b878', '#8a5a2a'];
const SS70_LEGS = ['#4a3424', '#2e3a4a', '#6a5a3a', '#3a2a1e', '#5a4a3a', '#2a2a30', '#7a5a3a', '#3a3a2a'];
const SS70_SKINS = [TT_SKIN.p1, TT_SKIN.p4, TT_SKIN.p6, TT_SKIN.p1, TT_SKIN.p4, TT_SKIN.p2];
const SS70_HAIRC = ['#2a1a10', '#4a2c18', '#6a4426', '#8a6240', '#b08a5a', '#c8a468', '#3a2416', '#7a7068'];
function ssPerson70(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 31), pick = a => a[Math.floor(r() * a.length)], female = o.female ?? r() < 0.5, age = o.age ?? r() * 0.7;
    const hairF = ['feather70', 'pony70', 'perm70', 'feather70', 'long', 'wavy', 'pixie'], hairM = ['shag70', 'side70', 'crop', 'side70', 'shag70', 'tousled', 'curly'];
    const topsF = ['blouse70', 'knit70', 'cardigan', 'blouse70', 'shirt'], topsM = ['blazer', 'leather70', 'knit70', 'shirt', 'blazer'];
    const top = female ? pick(topsF) : pick(topsM), c1 = pick(SS70_TOPS), c2 = pick(SS70_TOPS);
    const hc = age > 0.6 ? '#8a8478' : pick(SS70_HAIRC);
    const P = { name: 'p70_' + seed, v2: true, seed, female, age, skin: pick(SS70_SKINS), hair: female ? pick(hairF) : pick(hairM), hairCol: hc, hairHi: _lt(hc, 0.4).length ? cvHex(_lt(hc, 0.42)) : undefined, hairLo: cvHex(_dk(hc, 0.45)),
        w: 0.9 + r() * 0.14, jawW: female ? 0.8 + r() * 0.12 : 0.98 + r() * 0.14, chin: 0.9 + r() * 0.22, eyeS: female ? 0.98 + r() * 0.16 : 0.86 + r() * 0.14, noseW: 0.86 + r() * 0.3, lipT: female ? 0.95 + r() * 0.2 : 0.78 + r() * 0.2,
        neck: female ? 0.86 + r() * 0.1 : 0.98 + r() * 0.14, iris: pick(['#4f7a96', '#3e2616', '#56708a', '#5a3418', '#4a5a36', '#6a8aa0']), browW: female ? 0.85 + r() * 0.2 : 1.05 + r() * 0.3, foreheadK: 0.3 + r() * 0.3,
        top, blouse: female ? pick(['#f2e7d2', '#e8c890', '#d8b8c8', '#c8d8b8']) : undefined, knitCol: c1, knit: c1, tee: '#efe4cc', blazer: pick(['#6a4a2c', '#4a3a2a', '#7a6a4a', '#5a5a3a', '#3a3a4a']), leather: pick(['#5e3a22', '#3a2416', '#6a4a2a']),
        shirtCol: pick(['#e6d8b8', '#c8a868', '#a8c0d8', '#e8e0d0', '#d8a868']), tie: r() < 0.4 ? pick(['#7a2a28', '#2a3a5a', '#c8902c']) : undefined, legs: pick(SS70_LEGS), shoeCol: pick(['#3a2216', '#5a3a22', '#1e1612']), foldK: 0.6,
        moustache: !female && r() < 0.3 ? 1 : 0, moCol: cvHex(_dk(hc, 0.1)), sideburns: !female && r() < 0.5 ? 1 : 0, stubble: !female && r() < 0.25 ? 0.3 : 0, glasses: r() < 0.2 ? pick(['wire', 'big70']) : undefined,
        freckles: female && r() < 0.3 ? 0.3 : 0, noEars: female && r() < 0.5 };
    if (top === 'shirt' && !female) P.tie = P.tie || undefined;
    return Object.assign(P, o.over || {});
}
