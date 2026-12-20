// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · Noah's bedroom, 7:40 a.m. (metres, a real camera; the wardrobe mirror is the wall
// at Z = 0, so a camera standing in the mirror looks into the room past him).
// A small teenage room, 3.8 x 4.4 m, 2.55 m high, warm morning sun low through the window on the far wall: curtains
// pulled open, a sheer, a radiator under the sill, a suburban street outside. Left: the unmade bed under a planet
// poster and a string of warm lights. Right: the desk (laptop, lamp, books, a mug, his phone on its charger with
// the cable to the socket), shelves, a band poster, a chair heaped with rejected clothes. Wooden floor, a teal rug,
// a T-shirt and jeans on the floor, sneakers. Dust in the sun.
// ============================================================================
'use strict';
const SA_BED = { x0: -1.9, x1: 1.9, z0: 0, z1: 4.4, h: 2.55 };
const LT_SA_ROOM = { x: 0.35, key: '#ffe6c4', amb: '#4a3444', rim: '#ffcf8a', rimK: 1.25, k: 1 };
// the mirrored camera: render through it, then flip the frame horizontally (what a mirror at Z = 0 shows)
function saMirrorCam(C) { return saCam({ pos: [C.pos[0], C.pos[1], -C.pos[2]], yaw: Math.PI - C.yaw, pitch: C.pitch, f: C.f, cx: W - C.cx, cy: C.cy }); }
function saPlankFloor(ctx, C, R, t) {
    saFill(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]], '#a8784e');
    ctx.save(); if (saPath(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]])) { ctx.clip();
        const r = rngFrom(12); for (let x = R.x0, i = 0; x < R.x1; x += 0.16, i++) { const c = ['#b0805a', '#9e6e46', '#a87a50', '#b88a60'][i % 4];
            saFill(ctx, C, [[x, 0.001, R.z0], [x + 0.16, 0.001, R.z0], [x + 0.16, 0.001, R.z1], [x, 0.001, R.z1]], c); ctx.strokeStyle = 'rgba(60,34,16,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
            for (let z = R.z0 + r() * 1.2; z < R.z1; z += 1.1 + r() * 0.8) { if (saPath(ctx, C, [[x, 0.002, z], [x + 0.16, 0.002, z], [x + 0.16, 0.002, z + 0.006], [x, 0.002, z + 0.006]])) ctx.stroke(); } }
    } ctx.restore();
}
function saWin(ctx, C, t) {
    const Z = SA_BED.z1 - 0.003, x0 = -1.25, x1 = 0.25, y0 = 0.88, y1 = 2.12;
    ctx.save(); if (saPath(ctx, C, [[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]])) { ctx.clip();
        const a = saP(C, 0, y1, Z), b = saP(C, 0, y0, Z);
        ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#9cc4ea'], [0.55, '#d8e8f0'], [0.8, '#ffe8c4'], [1, '#f0d8b0']]); ctx.fillRect(0, 0, W, H);
        // the street: roofs and gables of the houses opposite, trees, a lamp post; the low sun flaring at the left
        const P = (x, y) => saP(C, x, y, Z + 6);
        ctx.fillStyle = '#c8b8a8'; for (const [hx, hw, hh, rc] of [[-2.4, 1.6, 1.5, '#8a5a4a'], [-0.6, 1.4, 1.75, '#6a4a3e'], [1.0, 1.8, 1.45, '#7a5e52']]) {
            const p0 = P(hx, 0.6), p1 = P(hx + hw, 0.6 + hh), pr = P(hx + hw / 2, 0.6 + hh + 0.7);
            ctx.fillStyle = '#e2d4c4'; ctx.fillRect(p0[0], p1[1], p1[0] - p0[0], p0[1] - p1[1]); ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(p0[0] - 6, p1[1]); ctx.lineTo(pr[0], pr[1]); ctx.lineTo(p1[0] + 6, p1[1]); ctx.fill();
            ctx.fillStyle = '#8aa4b8'; for (const wx of [0.25, 0.65]) { const q = P(hx + hw * wx, 0.6 + hh * 0.55); ctx.fillRect(q[0] - 8, q[1] - 10, 16, 20); } }
        const r = rngFrom(31); for (let k = 0; k < 9; k++) { const p = P(-3 + r() * 6, 1.2 + r() * 1.6), rr = 30 + r() * 40; ctx.fillStyle = rg(ctx, p[0], p[1], 2, rr, [[0, 'rgba(120,160,90,0.95)'], [0.7, 'rgba(90,130,70,0.8)'], [1, 'rgba(90,130,70,0)']]); ellipse(ctx, p[0], p[1], rr, rr * 0.85); ctx.fill(); }
        const sun = P(-2.4, 2.4); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, sun[0], sun[1], 4, 420, [[0, 'rgba(255,240,200,0.95)'], [0.25, 'rgba(255,214,150,0.55)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    } ctx.restore();
    // frame, mullion, sill; the radiator under it
    for (const [ax, ay, bx, by] of [[x0, y0, x0, y1], [x1, y0, x1, y1], [(x0 + x1) / 2, y0, (x0 + x1) / 2, y1], [x0, y1, x1, y1], [x0, y0, x1, y0], [x0, (y0 + y1) / 2 + 0.1, x1, (y0 + y1) / 2 + 0.1]]) {
        const p = saP(C, ax, ay, Z - 0.01), q = saP(C, bx, by, Z - 0.01); ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = Math.max(2, C.f * 0.045 / p[2]); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    saBox(ctx, C, x0 - 0.06, x1 + 0.06, y0 - 0.04, y0, Z - 0.18, Z, { top: '#f4f0e8', front: '#dcd6cc', side: '#d0c8bc', bottom: '#b8b0a4' });
    saBox(ctx, C, x0 + 0.05, x1 - 0.05, 0.15, 0.7, Z - 0.1, Z - 0.03, { front: '#ecebe6', top: '#dcdad2', side: '#cfcdc4' });
    { const a = saP(C, x0 + 0.05, 0.2, Z - 0.1), b = saP(C, x1 - 0.05, 0.2, Z - 0.1), c = saP(C, x0 + 0.05, 0.66, Z - 0.1); ctx.strokeStyle = 'rgba(120,120,110,0.35)'; ctx.lineWidth = 1.4; for (let k = 1; k < 18; k++) { const x = lerp(a[0], b[0], k / 18); ctx.beginPath(); ctx.moveTo(x, c[1] + 4); ctx.lineTo(x, a[1] - 4); ctx.stroke(); } }
    // curtains pulled to the sides: deep soft folds, sage linen, lit from behind at the edges
    for (const [ca, cb] of [[x0 - 0.45, x0 + 0.08], [x1 - 0.08, x1 + 0.4]]) {
        const yT = 2.35, yB = 0.25, n = 6;
        for (let k = 0; k < n; k++) { const u0 = ca + (cb - ca) * k / n, u1 = ca + (cb - ca) * (k + 1) / n, lit = k % 2 === 0;
            const p = [[u0, yB + 0.02 * Math.sin(k * 2), Z - 0.12 - (lit ? 0.04 : 0)], [u1, yB, Z - 0.12 - (lit ? 0 : 0.04)], [u1, yT, Z - 0.12 - (lit ? 0 : 0.04)], [u0, yT, Z - 0.12 - (lit ? 0.04 : 0)]];
            if (saPath(ctx, C, p)) { const pa = saP(C, u0, 1.2, Z - 0.12), pb = saP(C, u1, 1.2, Z - 0.12); ctx.fillStyle = lg(ctx, pa[0], 0, pb[0], 0, lit ? [[0, '#a8b898'], [0.5, '#c8d4b4'], [1, '#98a888']] : [[0, '#8a9a7a'], [0.5, '#7a8a6c'], [1, '#8a9a7a']]); ctx.fill(); } }
        const rod = [saP(C, ca - 0.05, yT + 0.02, Z - 0.14), saP(C, cb + 0.05, yT + 0.02, Z - 0.14)]; }
    { const a = saP(C, x0 - 0.55, 2.38, Z - 0.14), b = saP(C, x1 + 0.5, 2.38, Z - 0.14); ctx.strokeStyle = '#3a3a3e'; ctx.lineWidth = Math.max(2, C.f * 0.02 / a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
}
function saPoster(ctx, C, pts, kind) {
    if (!saPath(ctx, C, pts)) return; ctx.save(); ctx.clip(); const P = (u, v) => { const a = pts[0], b = pts[1], d = pts[3]; return saP(C, a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v); };
    const c0 = P(0, 0), c1 = P(1, 1), cx = (c0[0] + c1[0]) / 2, cy = (c0[1] + c1[1]) / 2, sz = Math.abs(c1[1] - c0[1]);
    if (kind === 'planet') { ctx.fillStyle = '#121a36'; ctx.fillRect(-9999, -9999, 1e5, 1e5); const r = rngFrom(4); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 60; k++) { const p = P(r(), r()); ctx.fillRect(p[0], p[1], 1.6, 1.6); }
        const p = P(0.55, 0.42); ctx.fillStyle = rg(ctx, p[0] - sz * 0.08, p[1] - sz * 0.08, 2, sz * 0.26, [[0, '#f0c890'], [0.6, '#c88850'], [1, '#6a3a24']]); ellipse(ctx, p[0], p[1], sz * 0.24, sz * 0.24); ctx.fill();
        ctx.strokeStyle = 'rgba(240,210,160,0.8)'; ctx.lineWidth = sz * 0.02; ctx.beginPath(); ctx.ellipse(p[0], p[1], sz * 0.42, sz * 0.09, -0.25, 0, TAU); ctx.stroke();
        const q = P(0.5, 0.86); ctx.fillStyle = '#e8eef8'; ctx.font = `800 ${Math.max(6, sz * 0.07)}px Inter`; ctx.textAlign = 'center'; ctx.fillText('OUTER LIMITS', q[0], q[1]); }
    if (kind === 'band') { ctx.fillStyle = '#e8462e'; ctx.fillRect(-9999, -9999, 1e5, 1e5); const p = P(0.5, 0.45); ctx.fillStyle = '#1a1a1e'; ellipse(ctx, p[0], p[1], sz * 0.26, sz * 0.26); ctx.fill(); ctx.fillStyle = '#e8462e'; ellipse(ctx, p[0], p[1], sz * 0.08, sz * 0.08); ctx.fill();
        ctx.strokeStyle = 'rgba(232,70,46,0.5)'; for (let k = 1; k < 6; k++) { ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p[0], p[1], sz * (0.09 + k * 0.03), 0, TAU); ctx.stroke(); }
        const q = P(0.5, 0.88); ctx.fillStyle = '#1a1a1e'; ctx.font = `900 ${Math.max(6, sz * 0.1)}px Inter`; ctx.textAlign = 'center'; ctx.fillText('STATIC BLOOM', q[0], q[1]); }
    if (kind === 'film') { ctx.fillStyle = lg(ctx, 0, c0[1], 0, c1[1], [[0, '#1e3a4a'], [1, '#e89a5a']]); ctx.fillRect(-9999, -9999, 1e5, 1e5); const p = P(0.5, 0.7); ctx.fillStyle = '#1a1414';
        ctx.beginPath(); ctx.moveTo(p[0] - sz * 0.05, p[1]); ctx.lineTo(p[0], p[1] - sz * 0.3); ctx.lineTo(p[0] + sz * 0.05, p[1]); ctx.fill(); ellipse(ctx, p[0], p[1] - sz * 0.33, sz * 0.03, sz * 0.03); ctx.fill();
        const q = P(0.5, 0.15); ctx.fillStyle = '#f4ead8'; ctx.font = `800 ${Math.max(6, sz * 0.08)}px Inter`; ctx.textAlign = 'center'; ctx.fillText('NORTHBOUND', q[0], q[1]); }
    ctx.restore(); ctx.strokeStyle = 'rgba(30,20,10,0.25)'; ctx.lineWidth = 1.2; saPath(ctx, C, pts); ctx.stroke();
}
function saBedroom(ctx, C, t, o = {}) {
    const R = SA_BED;
    ctx.fillStyle = '#d8c4a8'; ctx.fillRect(0, 0, W, H);
    // ceiling, walls (warm greige; the far wall in sun), floor
    saFill(ctx, C, [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]], '#ece4d8');
    saFill(ctx, C, [[R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]], '#e2d2bc');
    saFill(ctx, C, [[R.x0, 0, R.z0], [R.x0, 0, R.z1], [R.x0, R.h, R.z1], [R.x0, R.h, R.z0]], '#c8d0c4');
    saFill(ctx, C, [[R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x1, R.h, R.z0]], '#d6c8b4');
    saPlankFloor(ctx, C, R, t);
    for (const [a, b] of [[[R.x0, 0, R.z1 - 0.01], [R.x1, 0, R.z1 - 0.01]], [[R.x0 + 0.01, 0, R.z0], [R.x0 + 0.01, 0, R.z1]], [[R.x1 - 0.01, 0, R.z0], [R.x1 - 0.01, 0, R.z1]]]) saFill(ctx, C, [a, b, [b[0], 0.09, b[2]], [a[0], 0.09, a[2]]], '#f0ebe2');   // skirting
    saWin(ctx, C, t);
    { const r = rngFrom(88); for (let k = 0; k < 9; k++) { const x = -1.6 + k * 0.24, y = 2.36 - 0.07 * Math.sin((k + 0.5) / 9 * Math.PI), a = (r() - 0.5) * 0.2;   // instant photos pegged on a string
        const c = [[x - 0.07, y - 0.2, SA_BED.z1 - 0.01], [x + 0.07, y - 0.2, SA_BED.z1 - 0.01], [x + 0.07, y - 0.02, SA_BED.z1 - 0.01], [x - 0.07, y - 0.02, SA_BED.z1 - 0.01]].map(p => [p[0] + a * (p[1] - y), p[1], p[2]]);
        if (saFill(ctx, C, c, '#f6f4ee')) { ctx.strokeStyle = 'rgba(60,50,40,0.3)'; ctx.lineWidth = 1; ctx.stroke(); }
        saFill(ctx, C, [[c[0][0] + 0.012, c[0][1] + 0.04, c[0][2]], [c[1][0] - 0.012, c[1][1] + 0.04, c[0][2]], [c[2][0] - 0.012, c[2][1] - 0.012, c[0][2]], [c[3][0] + 0.012, c[3][1] - 0.012, c[0][2]]], ['#6a8ab0', '#c88a5a', '#5a7a5a', '#b06a6a', '#8a7ab0'][k % 5]); }
      const a = saP(C, -1.7, 2.37, SA_BED.z1 - 0.02), b = saP(C, 0.5, 2.37, SA_BED.z1 - 0.02), m = saP(C, -0.6, 2.28, SA_BED.z1 - 0.02); ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1] - 6, b[0], b[1]); ctx.stroke(); }
    { const p = saP(C, -0.1, SA_BED.h - 0.42, 2.0), c = saP(C, -0.1, SA_BED.h, 2.0); if (p[2] > 0.3) { const rr = C.f * 0.2 / p[2]; ctx.strokeStyle = '#3a3430'; ctx.lineWidth = Math.max(1, C.f * 0.006 / p[2]); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(p[0], p[1] - rr); ctx.stroke();
        ctx.fillStyle = rg(ctx, p[0] - rr * 0.3, p[1] - rr * 0.3, 2, rr * 1.1, [[0, '#fffaf0'], [0.7, '#f0e6d4'], [1, '#d8ccb8']]); ellipse(ctx, p[0], p[1], rr, rr * 0.95); ctx.fill();
        ctx.strokeStyle = 'rgba(160,140,110,0.35)'; ctx.lineWidth = 1; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(p[0], p[1] + k * rr * 0.26, rr * Math.sqrt(1 - (k * 0.26) ** 2), rr * 0.08, 0, 0, TAU); ctx.stroke(); } } }
    // the sun on the floor and on the left wall (warm parallelograms, soft)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)';
    if (saPath(ctx, C, [[-1.25 + 1.0, 0.003, 4.4 - 2.0], [0.25 + 1.0, 0.003, 4.4 - 2.0], [0.25 + 0.4, 0.003, 4.4 - 0.8], [-1.25 + 0.4, 0.003, 4.4 - 0.8]])) { ctx.fillStyle = 'rgba(255,200,130,0.32)'; ctx.fill(); }
    if (saPath(ctx, C, [[R.x1 - 0.005, 0.8, 2.6], [R.x1 - 0.005, 0.8, 1.6], [R.x1 - 0.005, 1.9, 1.3], [R.x1 - 0.005, 1.9, 2.3]])) { ctx.fillStyle = 'rgba(255,200,130,0.26)'; ctx.fill(); }
    ctx.filter = 'none'; ctx.restore();
    // posters and string lights over the bed (left wall); a band poster and a film poster on the right wall
    saPoster(ctx, C, [[R.x0 + 0.005, 1.95, 2.6], [R.x0 + 0.005, 1.95, 3.25], [R.x0 + 0.005, 1.05, 3.25], [R.x0 + 0.005, 1.05, 2.6]].map(p => p), 'planet');
    saPoster(ctx, C, [[R.x1 - 0.005, 2.05, 3.1], [R.x1 - 0.005, 2.05, 2.55], [R.x1 - 0.005, 1.3, 2.55], [R.x1 - 0.005, 1.3, 3.1]], 'band');
    saPoster(ctx, C, [[R.x1 - 0.005, 2.1, 1.9], [R.x1 - 0.005, 2.1, 1.4], [R.x1 - 0.005, 1.4, 1.4], [R.x1 - 0.005, 1.4, 1.9]], 'film');
    for (let k = 0; k <= 26; k++) { const u = k / 26, z = lerp(1.8, 4.3, u), y = 2.1 - 0.16 * Math.sin(u * Math.PI * 3) ** 2, p = saP(C, R.x0 + 0.02, y, z); if (p[2] < 0.2) continue;
        const rr = C.f * 0.035 / p[2], fl = 0.75 + 0.25 * Math.sin(t * 2.1 + k * 1.7); ctx.fillStyle = rg(ctx, p[0], p[1], 0, rr, [[0, `rgba(255,236,180,${fl})`], [0.3, `rgba(255,190,110,${0.45 * fl})`], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
    // shelves with books and a plant over the desk
    for (const y of [1.55, 1.95]) { saBox(ctx, C, R.x1 - 0.25, R.x1, y - 0.025, y, 2.4, 3.7, { top: '#e8e0d4', side: '#cfc6b8', bottom: '#a89e90', front: '#d8d0c4' });
        const r = rngFrom(Math.floor(y * 100)); let z = 2.45; while (z < 3.6) { const w = 0.025 + r() * 0.03, hh = 0.17 + r() * 0.08; saBox(ctx, C, R.x1 - 0.22, R.x1 - 0.04, y, y + hh, z, z + w, { side: ['#3a5a8a', '#8a3a2a', '#d0a040', '#2a6a5a', '#e8e0d0', '#5a3a6a'][Math.floor(r() * 6)], top: '#e8e0d0', front: '#c8c0b0' }); z += w + 0.004; if (r() < 0.12) z += 0.12; } }
    // the desk: top, legs, laptop (screen glowing), lamp, books, mug, the phone on its charger
    const dx0 = R.x1 - 0.62, dz0 = 2.45, dz1 = 3.75, dh = 0.74;
    for (const [lx, lz] of [[dx0 + 0.03, dz0 + 0.03], [dx0 + 0.03, dz1 - 0.03]]) saBox(ctx, C, lx - 0.02, lx + 0.02, 0, dh - 0.03, lz - 0.02, lz + 0.02, { front: '#3a3a40', side: '#2a2a30', top: '#3a3a40' });
    saBox(ctx, C, dx0, R.x1, dh - 0.03, dh, dz0, dz1, { top: '#e8dcc8', front: '#c8bca8', side: '#bcb09c', back: '#c8bca8' });
    { const T = dh + 0.001; saFill(ctx, C, [[dx0 + 0.12, T, 2.85], [dx0 + 0.42, T, 2.85], [dx0 + 0.42, T, 3.25], [dx0 + 0.12, T, 3.25]], '#2e3036');
      if (saPath(ctx, C, [[dx0 + 0.42, T, 2.86], [dx0 + 0.42, T, 3.24], [dx0 + 0.55, T + 0.24, 3.24], [dx0 + 0.55, T + 0.24, 2.86]])) { ctx.fillStyle = '#2a2c32'; ctx.fill(); }
      if (saPath(ctx, C, [[dx0 + 0.425, T + 0.015, 2.88], [dx0 + 0.425, T + 0.015, 3.22], [dx0 + 0.535, T + 0.225, 3.22], [dx0 + 0.535, T + 0.225, 2.88]])) { ctx.fillStyle = '#7aa8d8'; ctx.fill(); }
      saBox(ctx, C, dx0 + 0.15, dx0 + 0.32, T, T + 0.09, 3.4, 3.62, { top: '#c84a3a', side: '#a03a2c', front: '#e8e0d0' });
      saBox(ctx, C, dx0 + 0.16, dx0 + 0.3, T + 0.09, T + 0.13, 3.42, 3.6, { top: '#3a6a9a', side: '#2a5078', front: '#e8e0d0' });
      { const p = saP(C, dx0 + 0.2, T, 2.62), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = '#e8e4da'; ctx.fillRect(p[0] - 0.04 * s, p[1] - 0.1 * s, 0.08 * s, 0.1 * s); ctx.fillStyle = '#5a3a24'; ellipse(ctx, p[0], p[1] - 0.098 * s, 0.035 * s, 0.009 * s); ctx.fill(); }
      // the phone, face up, its charger cable running off the back edge to the socket on the wall
      saFill(ctx, C, [[dx0 + 0.22, T + 0.008, 2.52], [dx0 + 0.3, T + 0.008, 2.52], [dx0 + 0.3, T + 0.008, 2.68], [dx0 + 0.22, T + 0.008, 2.68]], '#16161a');
      if (saPath(ctx, C, [[dx0 + 0.228, T + 0.009, 2.53], [dx0 + 0.292, T + 0.009, 2.53], [dx0 + 0.292, T + 0.009, 2.67], [dx0 + 0.228, T + 0.009, 2.67]])) { ctx.fillStyle = `rgba(120,170,230,${0.55 + 0.15 * Math.sin(t * 1.3)})`; ctx.fill(); }
      const c0 = saP(C, dx0 + 0.26, T + 0.008, 2.68), c1 = saP(C, R.x1 - 0.1, T + 0.004, 2.75), c2 = saP(C, R.x1 - 0.005, 0.3, 2.8); ctx.strokeStyle = '#f4f4f2'; ctx.lineWidth = Math.max(1.5, C.f * 0.006 / Math.max(0.2, c0[2])); ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.quadraticCurveTo(c1[0], c1[1], c2[0], c2[1]); ctx.stroke();
      saFill(ctx, C, [[R.x1 - 0.004, 0.25, 2.74], [R.x1 - 0.004, 0.25, 2.86], [R.x1 - 0.004, 0.37, 2.86], [R.x1 - 0.004, 0.37, 2.74]], '#f4f2ec');
      // the lamp: a weighted base, an arm, a warm glow
      const lb = saP(C, dx0 + 0.45, T, 3.55), s = C.f / Math.max(0.2, lb[2]); ctx.fillStyle = '#2a2a30'; ellipse(ctx, lb[0], lb[1], 0.07 * s, 0.02 * s); ctx.fill(); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 0.014 * s; ctx.beginPath(); ctx.moveTo(lb[0], lb[1]); ctx.lineTo(lb[0] - 0.05 * s, lb[1] - 0.3 * s); ctx.lineTo(lb[0] - 0.16 * s, lb[1] - 0.36 * s); ctx.stroke();
      ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.moveTo(lb[0] - 0.12 * s, lb[1] - 0.4 * s); ctx.lineTo(lb[0] - 0.24 * s, lb[1] - 0.33 * s); ctx.lineTo(lb[0] - 0.16 * s, lb[1] - 0.28 * s); ctx.fill(); }
    // the desk chair, a heap of rejected clothes on it
    saBox(ctx, C, dx0 - 0.5, dx0 - 0.08, 0.45, 0.5, 2.85, 3.3, { top: '#3a3a42', front: '#2a2a30', side: '#24242a' });
    saBox(ctx, C, dx0 - 0.5, dx0 - 0.46, 0.5, 1.0, 2.85, 3.3, { top: '#3a3a42', front: '#2a2a30', side: '#2e2e34' });
    { const p = saP(C, dx0 - 0.28, 0.5, 3.05), s = C.f / Math.max(0.2, p[2]); const r = rngFrom(5);
      for (const [c, dx, dy, w, h] of [['#7a2a24', -0.1, -0.05, 0.36, 0.14], ['#3a5a8a', 0.04, -0.12, 0.3, 0.12], ['#c8a050', -0.05, -0.2, 0.26, 0.1], ['#e8e2d6', 0.08, -0.27, 0.22, 0.09]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p[0] + dx * s, p[1] + dy * s, w * s / 2, h * s / 2, (r() - 0.5) * 0.4, 0, TAU); ctx.fill(); ctx.strokeStyle = col(_dk(c, 0.35), 0.6); ctx.lineWidth = 1.2; ctx.stroke(); }
      ctx.fillStyle = '#7a2a24'; ctx.beginPath(); ctx.moveTo(p[0] - 0.2 * s, p[1] - 0.02 * s); ctx.quadraticCurveTo(p[0] - 0.26 * s, p[1] + 0.18 * s, p[0] - 0.22 * s, p[1] + 0.34 * s); ctx.lineTo(p[0] - 0.15 * s, p[1] + 0.33 * s); ctx.quadraticCurveTo(p[0] - 0.17 * s, p[1] + 0.12 * s, p[0] - 0.1 * s, p[1]); ctx.fill(); }
    // the bed: frame, mattress, a rumpled navy duvet with folds, two pillows, a grey hoodie thrown on it
    const bx0 = R.x0, bx1 = R.x0 + 1.0, bz0 = 2.2, bz1 = R.z1;
    saBox(ctx, C, bx0, bx1, 0, 0.32, bz0, bz1, { top: '#8a6a4a', front: '#7a5a3a', side: '#6a4a2e' });
    saBox(ctx, C, bx0, bx1, 0.32, 0.5, bz0 + 0.02, bz1 - 0.02, { top: '#f0ece4', front: '#e0dad0', side: '#d4cec4' });
    saBox(ctx, C, bx0, bx1, 0, 0.95, bz1 - 0.06, bz1, { front: '#7a5a3a', top: '#8a6a4a', side: '#6a4a2e' });
    for (const px of [-1.68, -1.2]) saBox(ctx, C, px - 0.2, px + 0.2, 0.5, 0.64, bz1 - 0.5, bz1 - 0.12, { top: '#f6f2ea', front: '#e6e0d6', side: '#dcd6cc' });
    if (saPath(ctx, C, [[bx0, 0.56, bz0 - 0.05], [bx1 + 0.06, 0.58, bz0 - 0.05], [bx1 + 0.08, 0.6, bz1 - 0.7], [bx1 - 0.3, 0.66, bz1 - 0.45], [bx0, 0.6, bz1 - 0.5]])) {
        const a = saP(C, bx0, 0.6, 3), b = saP(C, bx1, 0.6, 3); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#2a3456'], [0.6, '#3a4a78'], [1, '#2a3456']]); ctx.fill(); ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(14,18,36,0.45)'; ctx.lineWidth = Math.max(2, C.f * 0.012 / Math.max(0.3, a[2])); for (let k = 0; k < 6; k++) { const z = bz0 + 0.2 + k * 0.28, p0 = saP(C, bx0 + 0.1, 0.62, z), p1 = saP(C, bx1, 0.6, z + 0.15 * Math.sin(k)), pm = saP(C, (bx0 + bx1) / 2, 0.68, z + 0.1); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); ctx.stroke(); }
        ctx.restore(); }
    if (saPath(ctx, C, [[bx1 + 0.06, 0.58, bz0 - 0.05], [bx1 + 0.08, 0.6, bz1 - 0.7], [bx1 + 0.06, 0.12, bz1 - 0.8], [bx1 + 0.04, 0.15, bz0]])) { ctx.fillStyle = '#26304e'; ctx.fill(); }   // the duvet hanging over the side
    { const p = saP(C, -1.4, 0.68, 3.0), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = '#8a8c94'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.24 * s, 0.07 * s, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a7c84'; ctx.beginPath(); ctx.ellipse(p[0] + 0.18 * s, p[1] + 0.03 * s, 0.12 * s, 0.04 * s, -0.4, 0, TAU); ctx.fill(); }
    // the rug and the clothes on the floor, his sneakers
    if (saPath(ctx, C, Array.from({ length: 24 }, (_, k) => { const a = k / 24 * TAU; return [-0.2 + Math.cos(a) * 0.95, 0.004, 2.0 + Math.sin(a) * 0.7]; }))) { ctx.fillStyle = '#3a7a7a'; ctx.fill(); ctx.strokeStyle = '#2a5a5a'; ctx.lineWidth = 3; ctx.stroke(); }
    for (const [x, z, c, w, d, a] of [[-0.7, 1.9, '#2e3a5a', 0.42, 0.18, 0.4], [0.3, 2.5, '#e8e2d6', 0.3, 0.24, -0.3], [-0.2, 3.2, '#c8a050', 0.26, 0.2, 0.8]]) { const p = saP(C, x, 0.01, z), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p[0], p[1], w * s, d * s * 0.35, a * 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = col(_dk(c, 0.3), 0.6); ctx.lineWidth = 1; ctx.stroke(); }
    for (const [x, z, d] of [[0.9, 1.55, 1], [1.08, 1.7, -1]]) { const p = saP(C, x, 0.0, z), s = C.f / Math.max(0.2, p[2]), L = 0.29 * s * d, hh = 0.09 * s;
        ctx.fillStyle = '#f2f0ea'; ctx.beginPath(); ctx.moveTo(p[0] - L / 2, p[1]); ctx.lineTo(p[0] + L / 2, p[1]); ctx.quadraticCurveTo(p[0] + L * 0.56, p[1] - hh * 0.5, p[0] + L * 0.3, p[1] - hh * 0.62); ctx.lineTo(p[0] - L * 0.1, p[1] - hh); ctx.quadraticCurveTo(p[0] - L * 0.45, p[1] - hh * 1.05, p[0] - L / 2, p[1] - hh * 0.6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,56,50,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#d8d4cc'; ctx.fillRect(Math.min(p[0] - L / 2, p[0] + L / 2), p[1] - hh * 0.18, Math.abs(L), hh * 0.18);
        ctx.strokeStyle = '#3a5a8a'; ctx.lineWidth = Math.max(1, s * 0.006); ctx.beginPath(); ctx.moveTo(p[0] - L * 0.3, p[1] - hh * 0.4); ctx.quadraticCurveTo(p[0], p[1] - hh * 0.75, p[0] + L * 0.25, p[1] - hh * 0.35); ctx.stroke(); }
    // the light in the air: a warm glow from the window, dust motes drifting in the sun
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const wn = saP(C, -0.5, 1.5, 4.3); if (wn[2] > 0.2) { ctx.fillStyle = rg(ctx, wn[0], wn[1], 10, C.f * 2.6 / wn[2], [[0, 'rgba(255,214,150,0.32)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(0, 0, W, H); }
    const r = rngFrom(707); for (let k = 0; k < 70; k++) { const x = -1.4 + r() * 2.4 + 0.08 * Math.sin(t * 0.4 + k), y = 0.4 + r() * 1.9 + 0.05 * Math.sin(t * 0.3 + k * 2), z = 1.0 + r() * 3.2, p = saP(C, x, y, z); if (p[2] < 0.3) continue;
        const rr = C.f * 0.004 / p[2]; ctx.fillStyle = `rgba(255,236,200,${0.25 + 0.35 * r()})`; ellipse(ctx, p[0], p[1], rr, rr); ctx.fill(); }
    ctx.restore();
}
// Noah placed in a set: eye point (X, eyeY, Z), facing heading hd; the face yaw and the chest turn follow from where
// the camera is. o.yaw adds to the face; o.arms, o.pack (the backpack on), o.out
function saNoahAt(ctx, C, X, eyeY, Z, hd, ex, Lt, t, o = {}) {
    const hp = saP(C, X, eyeY, Z), s = saScaleAt(C, X, eyeY, Z); if (hp[2] < 0.1) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(hd - hc) * 0.85;
    const e = Object.assign({}, ex); e.yaw = clamp(rel + (ex.yaw || 0), -0.5, 0.5); e.bodyYaw = clamp(rel * 0.9 + (ex.bodyYaw || 0), -0.6, 0.6);
    const P = o.P || SA_NOAH;
    if (o.pack) saPackTop(ctx, hp[0], hp[1], s, P, e, Lt);
    const out = {}; hvFace(ctx, hp[0], hp[1], s, P, e, Lt, t, Object.assign({ out }, o.face || {}, o.arms !== undefined ? { arms: o.arms } : {}));
    if (o.pack) saStraps(ctx, hp[0], hp[1], s, P, e, Lt, t, o.straps || {});
    return { hp, s, e, out };
}
// Noah standing, the whole figure (cvFig2): the feet on the floor at (X, Z), the scale chosen so that his eyes land
// at eyeY in the set; hd his heading; o.fo extra cvFig2 options (legs, weight, arms, hem)
function saNoahFig(ctx, C, X, Z, hd, ex, Lt, t, o = {}) {
    const P = o.P || SA_NOAH, ft = saP(C, X, 0, Z), ey = saP(C, X, o.eyeY ?? 1.6, Z); if (ft[2] < 0.2) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(hd - hc) * 0.85;
    const e = Object.assign({}, ex); e.yaw = clamp(rel + (ex.yaw || 0), -0.5, 0.5);
    const fo = Object.assign({ bodyYaw: clamp(rel * 0.9 + (ex.bodyYaw || 0), -0.6, 0.6), weight: 0.6, legs: { L: { th: 0.02, kn: 0.04, fd: -0.35 }, R: { th: -0.04, kn: 0.12, fd: 0.4 } } }, o.fo || {}, { ex: e });
    const low = cvFig2Solve(P, fo).low, s = (ft[1] - ey[1]) / low;
    if (o.pack) { const eyeP = [ft[0], ft[1] - low * s]; saPackTop(ctx, eyeP[0], eyeP[1], s, P, e, Lt); }
    const out = {}; fo.out = out; cvFig2(ctx, ft[0], ft[1], s, P, fo, Lt, t);
    if (o.pack) saStraps(ctx, ft[0], ft[1] - low * s, s, P, e, Lt, t, o.straps || {});
    return { s, e, out, eye: [ft[0], ft[1] - low * s], fo };
}
