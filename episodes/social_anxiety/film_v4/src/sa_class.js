// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the classroom (metres, a real camera).
// A modern high-school room, 7.8 x 9 m, 3 m high. The door is in the FRONT wall at the right (so entering late
// means facing the whole class: everyone faces the front). Left wall: three tall windows with half-lowered blinds,
// morning sun slanting across the desks. Back wall: a cork board with notices and a map, a clock (8:52), cubbies
// with bags, a bookcase. Ceiling tiles and two rows of light panels; grey vinyl floor. 4 x 4 single desks; 14
// students (his seat in the back row is empty, one more seat is free).
// ============================================================================
'use strict';
const SA_ROOM = { x0: -3.6, x1: 4.2, z0: 0, z1: 7.8, h: 3.0 };
const SA_COLS = [-2.35, -0.85, 0.65, 2.15], SA_ROWS = [2.0, 3.15, 4.3, 5.45];
const SA_SEAT_NOAH = [3, 2], SA_SEAT_FREE = [2, 0];
const SA_BOARD = [-1.0, 0.0];   // the point on the front wall they look at
// ---------------------------------------------------------------- the class (built once)
const SA_CLASS = (() => {
    const out = [], acts = ['write', 'board', 'write', 'whisperL', 'board', 'phone', 'write', 'whisperR', 'board', 'write', 'board', 'phone', 'write', 'board'];
    const fem = [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0];
    let k = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        if ((r === SA_SEAT_NOAH[0] && c === SA_SEAT_NOAH[1]) || (r === SA_SEAT_FREE[0] && c === SA_SEAT_FREE[1])) { out.push({ empty: true, r, c, X: SA_COLS[c], Zd: SA_ROWS[r] }); continue; }
        const seed = 101 + r * 17 + c * 5, P = saStudent(seed, { female: !!fem[r * 4 + c] }), j = rngFrom(seed);
        out.push({ r, c, P, X: SA_COLS[c] + (j() - 0.5) * 0.1, Zd: SA_ROWS[r] + (j() - 0.5) * 0.08, act: acts[k % acts.length], seed, desk: Math.floor(j() * 4), lean: (j() - 0.5) * 0.12, slouch: j() * 0.5 });
        k++;
    }
    return out;
})();
// ---------------------------------------------------------------- room shell
function saClassShell(ctx, C, t, o = {}) {
    const R = SA_ROOM, sun = o.sun ?? 1;
    // floor: grey vinyl tiles, the sun patches from the windows
    saFill(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]], '#9a9790');
    ctx.save(); if (saPath(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]])) { ctx.clip();
        ctx.strokeStyle = 'rgba(60,58,54,0.18)'; ctx.lineWidth = 1.2;
        for (let x = R.x0; x <= R.x1 + 1e-6; x += 0.6) { if (saPath(ctx, C, [[x, 0, R.z0 + 0.01], [x + 0.005, 0, R.z0 + 0.01], [x + 0.005, 0, R.z1], [x, 0, R.z1]])) ctx.stroke(); }
        for (let z = R.z0; z <= R.z1; z += 0.6) { if (saPath(ctx, C, [[R.x0, 0, z], [R.x1, 0, z], [R.x1, 0, z + 0.005], [R.x0, 0, z + 0.005]])) ctx.stroke(); }
        // a soft sheen down the middle (the light panels reflected)
        for (const z of [2.2, 4.4, 6.6]) { const p = saP(C, 0.3, 0, z); if (p[2] > 0.1) { ctx.fillStyle = rg(ctx, p[0], p[1], 2, 900 / p[2], [[0, 'rgba(255,255,250,0.10)'], [1, 'rgba(255,255,250,0)']]); ctx.fillRect(p[0] - 1200 / p[2], p[1] - 300 / p[2], 2400 / p[2], 600 / p[2]); } }
    } ctx.restore();
    // back wall
    saFill(ctx, C, [[R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]], '#e4dac8');
    saFill(ctx, C, [[R.x0, 0, R.z1 - 0.01], [R.x1, 0, R.z1 - 0.01], [R.x1, 1.0, R.z1 - 0.01], [R.x0, 1.0, R.z1 - 0.01]], '#a9bcb2');   // the sage dado
    saFill(ctx, C, [[R.x0, 1.0, R.z1 - 0.02], [R.x1, 1.0, R.z1 - 0.02], [R.x1, 1.05, R.z1 - 0.02], [R.x0, 1.05, R.z1 - 0.02]], '#8a6a48');   // a wooden rail
    // left wall with three windows
    saFill(ctx, C, [[R.x0, 0, R.z0], [R.x0, 0, R.z1], [R.x0, R.h, R.z1], [R.x0, R.h, R.z0]], '#d8cdb8');
    saFill(ctx, C, [[R.x0 + 0.01, 0, R.z0], [R.x0 + 0.01, 0, R.z1], [R.x0 + 0.01, 1.0, R.z1], [R.x0 + 0.01, 1.0, R.z0]], '#9fb2a8');
    // right wall
    saFill(ctx, C, [[R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x1, R.h, R.z0]], '#ddd2bf');
    saFill(ctx, C, [[R.x1 - 0.01, 0, R.z0], [R.x1 - 0.01, 0, R.z1], [R.x1 - 0.01, 1.0, R.z1], [R.x1 - 0.01, 1.0, R.z0]], '#a5b8ae');
    // ceiling: tiles, two rows of light panels
    saFill(ctx, C, [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]], '#e9e6de');
    ctx.save(); if (saPath(ctx, C, [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]])) { ctx.clip(); ctx.strokeStyle = 'rgba(120,116,108,0.35)'; ctx.lineWidth = 1.4;
        for (let x = R.x0; x <= R.x1; x += 0.6) { if (saPath(ctx, C, [[x, R.h, R.z0 + 0.01], [x + 0.01, R.h, R.z0 + 0.01], [x + 0.01, R.h, R.z1], [x, R.h, R.z1]])) ctx.stroke(); }
        for (let z = R.z0; z <= R.z1; z += 0.6) { if (saPath(ctx, C, [[R.x0, R.h, z], [R.x1, R.h, z], [R.x1, R.h, z + 0.01], [R.x0, R.h, z + 0.01]])) ctx.stroke(); }
        for (const x of [-1.5, 1.5]) for (let z = 1.0; z < R.z1 - 0.5; z += 1.8) { if (saPath(ctx, C, [[x - 0.6, R.h - 0.005, z], [x + 0.6, R.h - 0.005, z], [x + 0.6, R.h - 0.005, z + 0.6], [x - 0.6, R.h - 0.005, z + 0.6]])) { ctx.fillStyle = '#fbfaf4'; ctx.fill(); ctx.strokeStyle = 'rgba(140,136,128,0.6)'; ctx.stroke(); } }
    } ctx.restore();
    // windows on the left wall
    for (const [za, zb] of [[1.2, 2.8], [3.4, 5.0], [5.6, 7.2]]) saWindowL(ctx, C, t, za, zb, sun);
    // back wall dressing: cork board, map, clock, cubbies with bags, a bookcase
    const Z = R.z1 - 0.03;
    saFill(ctx, C, [[-2.9, 1.25, Z], [0.4, 1.25, Z], [0.4, 2.35, Z], [-2.9, 2.35, Z]], '#b8895a'); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; ctx.stroke();
    { const r = rngFrom(51); const cols = ['#f4f0e4', '#f8e7a0', '#bfe0f0', '#f6c7c0', '#d8f0c8', '#ffffff'];
      for (let i = 0; i < 16; i++) { const x = -2.8 + r() * 3.0, y = 1.33 + r() * 0.8, w = 0.18 + r() * 0.24, h = 0.2 + r() * 0.26;
          if (saFill(ctx, C, [[x, y, Z - 0.005], [x + w, y, Z - 0.005], [x + w, y + h, Z - 0.005], [x, y + h, Z - 0.005]], cols[i % cols.length])) { ctx.strokeStyle = 'rgba(60,50,40,0.25)'; ctx.lineWidth = 1; ctx.stroke();
              ctx.fillStyle = 'rgba(60,60,70,0.35)'; for (let l = 0; l < 4; l++) { const a = saP(C, x + 0.03, y + h - 0.05 - l * h * 0.18, Z - 0.006), b = saP(C, x + w * (0.5 + r() * 0.4), y + h - 0.05 - l * h * 0.18, Z - 0.006); ctx.fillRect(a[0], a[1], b[0] - a[0], 1.6); }
              const pin = saP(C, x + w / 2, y + h - 0.02, Z - 0.007); ctx.fillStyle = ['#d03a30', '#2a6ad0', '#e0b030'][i % 3]; ellipse(ctx, pin[0], pin[1], 2.4, 2.4); ctx.fill(); } } }
    // the world map
    saFill(ctx, C, [[0.8, 1.35, Z], [2.6, 1.35, Z], [2.6, 2.35, Z], [0.8, 2.35, Z]], '#9cc4d8'); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2.5; ctx.stroke();
    { ctx.save(); if (saPath(ctx, C, [[0.8, 1.35, Z - 0.004], [2.6, 1.35, Z - 0.004], [2.6, 2.35, Z - 0.004], [0.8, 2.35, Z - 0.004]])) { ctx.clip(); const r = rngFrom(9);
        for (const [cx, cy, rx, ry] of [[1.2, 2.0, 0.22, 0.18], [1.3, 1.62, 0.12, 0.2], [1.75, 2.05, 0.18, 0.12], [1.85, 1.7, 0.14, 0.22], [2.25, 1.95, 0.25, 0.18], [2.4, 1.55, 0.1, 0.08]]) {
            ctx.fillStyle = ['#c8d89a', '#e8d49a', '#d8b48a'][Math.floor(r() * 3)]; ctx.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = 0.75 + r() * 0.4, p = saP(C, cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, Z - 0.005); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); } } ctx.restore(); }
    // the clock above the map: 8:52
    { const p = saP(C, 3.4, 2.45, Z), rr = C.f * 0.17 / p[2]; if (p[2] > 0.2) { ctx.fillStyle = '#f6f4ee'; ellipse(ctx, p[0], p[1], rr, rr); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = rr * 0.12; ctx.stroke();
        ctx.strokeStyle = '#222'; ctx.lineCap = 'round'; for (const [a, L, w] of [[TAU * (8 + 52 / 60) / 12, 0.5, 0.09], [TAU * 52 / 60, 0.78, 0.06], [TAU * ((t * 1) % 60) / 60, 0.82, 0.025]]) { ctx.lineWidth = rr * w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.sin(a) * rr * L, p[1] - Math.cos(a) * rr * L); ctx.stroke(); }
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.lineWidth = rr * 0.05; ctx.beginPath(); ctx.moveTo(p[0] + Math.sin(a) * rr * 0.82, p[1] - Math.cos(a) * rr * 0.82); ctx.lineTo(p[0] + Math.sin(a) * rr * 0.92, p[1] - Math.cos(a) * rr * 0.92); ctx.stroke(); } } }
    // cubbies along the back wall with bags and jackets
    for (let i = 0; i < 8; i++) { const x = -3.4 + i * 0.5; saBox(ctx, C, x, x + 0.48, 0, 0.95, Z - 0.42, Z, { top: '#c8a47a', front: '#b08a60', side: '#8a6a48' });
        saFill(ctx, C, [[x + 0.04, 0.08, Z - 0.42], [x + 0.44, 0.08, Z - 0.42], [x + 0.44, 0.88, Z - 0.42], [x + 0.04, 0.88, Z - 0.42]], '#5a4430');
        const bc = ['#2a3a5a', '#7a2a24', '#c8a050', '#3a6a4a', '#d06a4a', '#2a2a30', '#5a6a8a', '#8a3a5a'][i];
        if (i !== 5 && saP(C, x + 0.24, 0.42, Z - 0.44)[2] > 0.2) { const p = saP(C, x + 0.24, 0.42, Z - 0.44), s = C.f / p[2]; ctx.fillStyle = bc; ctx.beginPath(); ctx.roundRect(p[0] - 0.17 * s, p[1] - 0.3 * s, 0.34 * s, 0.6 * s, 0.07 * s); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(p[0] - 0.12 * s, p[1], 0.24 * s, 0.16 * s); } }
}
// a window in the left wall (X = x0): frame, sky and trees outside (soft), half-lowered blinds, the sill
function saWindowL(ctx, C, t, za, zb, sun) {
    const X = SA_ROOM.x0 + 0.005, y0 = 0.95, y1 = 2.6, yb = 2.05 + 0.08 * Math.sin(za);
    ctx.save(); if (saPath(ctx, C, [[X, y0, za], [X, y0, zb], [X, y1, zb], [X, y1, za]])) { ctx.clip();
        const a = saP(C, X, y1, za), b = saP(C, X, y0, za);
        ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#bcd8f0'], [0.6, '#e6f0f4'], [1, '#d8e8d0']]); ctx.fillRect(0, 0, W, H);
        // trees outside: soft green masses, sunlit
        const r = rngFrom(Math.floor(za * 10)); for (let k = 0; k < 7; k++) { const z = lerp(za, zb, r()), y = 1.2 + r() * 0.9, p = saP(C, X - 2, y, z), rr = C.f * (0.35 + r() * 0.3) / Math.max(1, p[2] + 2);
            ctx.fillStyle = rg(ctx, p[0], p[1], 2, rr, [[0, 'rgba(150,190,110,0.9)'], [0.7, 'rgba(110,160,90,0.7)'], [1, 'rgba(110,160,90,0)']]); ellipse(ctx, p[0], p[1], rr, rr * 0.8); ctx.fill(); }
        ctx.fillStyle = `rgba(255,250,230,${0.35 * sun})`; ctx.fillRect(0, 0, W, H);
        // blinds: horizontal slats from the head down to yb
        ctx.strokeStyle = 'rgba(232,226,212,0.95)'; for (let y = y1; y > yb; y -= 0.045) { const p0 = saP(C, X, y, za), p1 = saP(C, X, y, zb); ctx.lineWidth = Math.max(1, C.f * 0.03 / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
        const p0 = saP(C, X, yb, za), p1 = saP(C, X, yb, zb); ctx.strokeStyle = '#cfc7b4'; ctx.lineWidth = Math.max(2, C.f * 0.04 / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    } ctx.restore();
    // frame and mullion
    ctx.strokeStyle = '#f2efe6'; for (const z of [za, zb, (za + zb) / 2]) { const p0 = saP(C, X, y0, z), p1 = saP(C, X, y1, z); ctx.lineWidth = Math.max(2, C.f * 0.06 / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    for (const y of [y0, y1]) { const p0 = saP(C, X, y, za), p1 = saP(C, X, y, zb); ctx.lineWidth = Math.max(2, C.f * 0.06 / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    saBox(ctx, C, SA_ROOM.x0, SA_ROOM.x0 + 0.22, 0.88, 0.95, za - 0.05, zb + 0.05, { top: '#f2efe6', side: '#d6d0c2' });   // the sill
    // a plant on one sill
    if (za > 3 && za < 3.6 && saP(C, SA_ROOM.x0 + 0.12, 0.95, (za + zb) / 2)[2] > 0.2) { const p = saP(C, SA_ROOM.x0 + 0.12, 0.95, (za + zb) / 2), s = C.f / p[2]; ctx.fillStyle = '#b8603e'; ctx.fillRect(p[0] - 0.08 * s, p[1] - 0.14 * s, 0.16 * s, 0.14 * s);
        for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.28; ctx.strokeStyle = k % 2 ? '#3a7a3a' : '#5a9a4a'; ctx.lineWidth = 0.035 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 0.14 * s); ctx.quadraticCurveTo(p[0] + Math.cos(a) * 0.1 * s, p[1] - 0.3 * s, p[0] + Math.cos(a) * 0.2 * s, p[1] - 0.14 * s - Math.abs(Math.sin(a)) * 0.24 * s); ctx.stroke(); } }
}
// the sun through the windows: soft slanted shafts and bright patches on desks and floor (screen blend)
function saSunShafts(ctx, C, t, k = 1) {
    if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [za, zb] of [[1.2, 2.8], [3.4, 5.0], [5.6, 7.2]]) {
        const d = [1.6, -0.9, 0.5];   // the sun's direction (from the window into the room, downward)
        const q = (z, y) => { const s = (y - 0.0) / -d[1]; return [SA_ROOM.x0 + d[0] * s, 0.0, z + d[2] * s]; };
        // the patch on the floor
        const A = q(za, 2.05), B = q(zb, 2.05), Cc = q(zb, 0.95), D = q(za, 0.95);
        if (saPath(ctx, C, [A, B, Cc, D])) { ctx.fillStyle = `rgba(255,214,150,${0.16 * k})`; ctx.filter = 'blur(6px)'; ctx.fill(); ctx.filter = 'none'; }
        // the shaft in the air (dust-lit)
        const top = [[SA_ROOM.x0, 2.05, za], [SA_ROOM.x0, 2.05, zb]], bot = [B, A];
        if (saPath(ctx, C, [top[0], top[1], bot[0], bot[1]])) { ctx.fillStyle = `rgba(255,226,170,${0.07 * k})`; ctx.filter = 'blur(14px)'; ctx.fill(); ctx.filter = 'none'; }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- desks, chairs, things on desks
function saDesk(ctx, C, X, Zd, o = {}) {
    const w = 0.33, d = 0.25, h = 0.74, top = '#d9c3a0', edge = '#7a6a58', metal = '#5a5e66';
    // legs (metal), the modesty panel, the top
    for (const [lx, lz] of [[-w + 0.03, -d + 0.03], [w - 0.03, -d + 0.03], [-w + 0.03, d - 0.03], [w - 0.03, d - 0.03]]) saBox(ctx, C, X + lx - 0.015, X + lx + 0.015, 0, h - 0.03, Zd + lz - 0.015, Zd + lz + 0.015, { front: metal, side: '#40444a', top: metal });
    saBox(ctx, C, X - w + 0.02, X + w - 0.02, 0.3, h - 0.03, Zd - d + 0.04, Zd - d + 0.06, { front: '#8e8a84', back: '#7a7670', side: '#6a6660', top: '#6a6660' });
    saBox(ctx, C, X - w, X + w, h - 0.03, h, Zd - d, Zd + d, { top, front: edge, side: '#6a5a48', back: edge });
    // a shadow on the floor under the desk
    if (saPath(ctx, C, [[X - w, 0.002, Zd - d], [X + w, 0.002, Zd - d], [X + w, 0.002, Zd + d], [X - w, 0.002, Zd + d]])) { ctx.fillStyle = 'rgba(40,36,30,0.22)'; ctx.filter = 'blur(4px)'; ctx.fill(); ctx.filter = 'none'; }
}
function saDeskThings(ctx, C, X, Zd, kind, t, seed) {
    const h = 0.745, r = rngFrom(seed);
    // an open notebook (two pages), a pen; a pencil case or a bottle
    const nx = X + (r() - 0.5) * 0.1, nz = Zd + 0.02;
    saFill(ctx, C, [[nx - 0.2, h, nz - 0.13], [nx + 0.2, h, nz - 0.13], [nx + 0.2, h, nz + 0.13], [nx - 0.2, h, nz + 0.13]], '#f6f2e8');
    ctx.strokeStyle = 'rgba(80,110,160,0.35)'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { const z = nz - 0.1 + k * 0.04; if (saPath(ctx, C, [[nx - 0.18, h + 0.001, z], [nx + 0.18, h + 0.001, z], [nx + 0.18, h + 0.001, z + 0.002], [nx - 0.18, h + 0.001, z + 0.002]])) ctx.stroke(); }
    if (saPath(ctx, C, [[nx - 0.002, h + 0.001, nz - 0.13], [nx + 0.002, h + 0.001, nz - 0.13], [nx + 0.002, h + 0.001, nz + 0.13], [nx - 0.002, h + 0.001, nz + 0.13]])) { ctx.fillStyle = 'rgba(100,90,80,0.4)'; ctx.fill(); }
    if (kind === 0) saBox(ctx, C, X + 0.2, X + 0.3, h, h + 0.05, Zd - 0.12, Zd + 0.05, { top: '#3a6aa8', front: '#2a5088', side: '#1e3a66' });
    if (kind === 1 && saP(C, X - 0.25, h, Zd - 0.05)[2] > 0.15) { const p = saP(C, X - 0.25, h, Zd - 0.05), s = C.f / p[2]; ctx.fillStyle = lg(ctx, p[0] - 0.035 * s, 0, p[0] + 0.035 * s, 0, [[0, '#7ab0c8'], [0.4, '#d8f0f8'], [1, '#5a8aa0']]); ctx.beginPath(); ctx.roundRect(p[0] - 0.035 * s, p[1] - 0.22 * s, 0.07 * s, 0.22 * s, 0.015 * s); ctx.fill(); ctx.fillStyle = '#2a3a4a'; ctx.fillRect(p[0] - 0.03 * s, p[1] - 0.25 * s, 0.06 * s, 0.035 * s); }
    if (kind === 2) saBox(ctx, C, X - 0.3, X - 0.14, h, h + 0.035, Zd - 0.1, Zd + 0.12, { top: '#c84a3a', front: '#a03a2c', side: '#80301e' });   // a textbook
}
function saChair(ctx, C, X, Zs) {
    const c = '#3a5a8a', m = '#4a4e56';
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) saBox(ctx, C, X + lx - 0.012, X + lx + 0.012, 0, 0.44, Zs + lz - 0.012, Zs + lz + 0.012, { front: m, side: m, top: m });
    saBox(ctx, C, X - 0.21, X + 0.21, 0.44, 0.47, Zs - 0.2, Zs + 0.2, { top: c, front: '#2a4268', side: '#24385a' });
    saBox(ctx, C, X - 0.2, X + 0.2, 0.55, 0.86, Zs + 0.18, Zs + 0.21, { front: c, back: '#2a4268', side: '#24385a', top: '#2a4268' });
}
// ---------------------------------------------------------------- the students
// the turn toward the door: from tTurn the eyes snap first (50 ms), the head follows in ~0.24 s with a small
// overshoot, the shoulders a quarter of the way; afterwards they hold the stare and blink once each, at their
// own time. Before: their own activity (writing, looking at the board, whispering, a phone under the desk).
function saStudentEx(S, C, t, tTurn, o = {}) {
    const j = rngFrom(S.seed * 3), ph = j() * 6, bx = SA_BOARD[0], bz = SA_BOARD[1];
    let yaw0 = saYawTo(C, S.X, S.Zd + 0.42, bx, bz), pitch0 = 0.04, lookY0 = 0.05, lookX0 = 0;
    if (S.act === 'write') { pitch0 = 0.3 + 0.05 * Math.sin(t * 1.3 + ph); lookY0 = 0.7; yaw0 *= 0.4; }
    if (S.act === 'phone') { pitch0 = 0.42; lookY0 = 0.85; yaw0 *= 0.2; }
    if (S.act === 'whisperL' || S.act === 'whisperR') { const sd = S.act === 'whisperL' ? -1 : 1; yaw0 = clamp(saYawTo(C, S.X, S.Zd + 0.42, S.X + sd * 1.5, S.Zd + 0.42) * 1.2, -0.5, 0.5); pitch0 = 0.05; }
    if (S.act === 'board') { lookX0 = -0.2; pitch0 = -0.02 + 0.03 * Math.sin(t * 0.7 + ph); }
    const yaw1 = (j() - 0.5) * 0.12, lookX1 = -yaw1 * 0.6 + (j() - 0.5) * 0.1;
    const u = tTurn == null ? 0 : clamp((t - tTurn) / 0.26), ue = u <= 0 ? 0 : backOut(u, 1.4), eye = tTurn == null ? 0 : easeOut(clamp((t - tTurn + 0.02) / 0.07), 2);
    const talk = (S.act === 'whisperL' || S.act === 'whisperR') && u < 0.5 ? Math.max(0, Math.sin(t * 13 + ph)) * 0.25 * (1 - u * 2) : 0;
    const blinkT = tTurn == null ? -9 : tTurn + 0.35 + j() * 0.5;
    const after = tTurn == null ? 0 : clamp((t - tTurn - 0.3) / 0.4);
    return { yaw: lerp(yaw0, yaw1, ue), pitch: lerp(pitch0, -0.04 + (o.pitchStare ?? 0), ue), lookX: lerp(lookX0, lookX1, eye), lookY: lerp(lookY0, 0.02, eye),
        browUp: 0.12 * after + (o.browUp || 0), jaw: talk * 0.6, talk, smile: (j() < 0.25 ? 0.12 : 0) * after, bodyYaw: (() => { const fy = saYawTo(C, S.X, S.Zd + 0.42, S.X, S.Zd - 3) * 0.95; return lerp(fy, fy * 0.7, ue); })(),
        blink: saBlink(t, [blinkT, ph + 0.5, ph + 3.4]), breath: 0.3 * Math.sin(t * 1.6 + ph), roll: S.lean * (1 - ue * 0.6) };
}
// one student at their desk: the bust from the eye line (seated: 1.17 m) without arms; the caller draws the desk,
// then saStudentArms lays the forearms on the desk top (hands over the desk, the armholes covered again)
const SA_SLEEVE = { cardigan: 'knit', pyjama: 'pj', blazer: 'blazer', shirt: 'shirt', hoodie: 'hoodie', tee: 'tee', top: 'tee' };
function saSleeveCol(P) { return { cardigan: P.knit, pyjama: P.pj, blazer: P.blazer, shirt: P.shirtCol, hoodie: P.hoodCol, tee: P.topCol, top: P.topCol }[P.top]; }
function saStudentAt(C, S) { const Zs = S.Zd + 0.42, ey = 1.17 - S.slouch * 0.05, hp = saP(C, S.X, ey, Zs); return { hp, s: saScaleAt(C, S.X, ey, Zs), Zs, ey }; }
function saDrawStudent(ctx, C, S, t, ex, Lt, o = {}) {
    const A = saStudentAt(C, S); if (A.hp[2] < 0.15) return;
    // the bust is cut at the seat (the desk hides the lap); the shins and shoes show under the desk's modesty panel
    const seat = saP(C, S.X, 0.47, A.Zs - 0.12);
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip();
    hvFace(ctx, A.hp[0], A.hp[1], A.s, S.P, ex, Lt, t, { arms: false });
    ctx.restore();
}
const SA_LEGCOL = ['#2e3a52', '#3a3a40', '#4a5a78', '#2a2a2e', '#6a5a48', '#36405a'];
function saStudentLegs(ctx, C, S, t) {
    const j = rngFrom(S.seed * 11), lc = SA_LEGCOL[Math.floor(j() * SA_LEGCOL.length)], shoe = [['#ecebe6', '#b8b4aa', '#ffffff'], ['#2a2c34', '#141418', '#f2f0ea'], ['#5a6a8a', '#2a3448', '#f2f0ea'], ['#8a5a3a', '#4a2e1a', '#e8e0d0'], ['#1e1e22', '#0e0e10', '#2a2a2e']][Math.floor(j() * 5)];
    const spread = 0.06 + j() * 0.05, tap = S.act === 'phone' ? 0 : 0.012 * Math.max(0, Math.sin(t * 7 + S.seed)) * (j() < 0.3 ? 1 : 0);
    for (const sd of [-1, 1]) {
        const x = S.X + sd * spread, kz = S.Zd + 0.06, az = S.Zd + 0.1 + (sd > 0 ? 0.04 : 0), ay = 0.09 + (sd > 0 ? tap : 0);
        const q = [[x - 0.055, 0.5, kz], [x + 0.055, 0.5, kz], [x + 0.042, ay, az], [x - 0.042, ay, az]];
        if (saPath(ctx, C, q)) { const a = saP(C, x - 0.05, 0.3, kz), b = saP(C, x + 0.05, 0.3, kz); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, col(_dk(lc, 0.25))], [0.5, lc], [1, col(_dk(lc, 0.12))]]); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,20,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(); }
        // the shoe: an upper with a rounded toe box toward the lens, a white rubber sole under it
        const h = saP(C, x, ay - 0.02, az), toe = saP(C, x, 0.035, az - 0.15), sw = C.f * 0.048 / Math.max(0.2, h[2]), my = (h[1] + toe[1]) / 2, ry = Math.max(sw * 0.42, Math.abs(toe[1] - h[1]) * 0.55 + sw * 0.25);
        ctx.fillStyle = shoe[2]; ctx.beginPath(); ctx.ellipse((h[0] + toe[0]) / 2, my + ry * 0.28, sw * 1.04, ry * 0.95, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = shoe[0]; ctx.beginPath(); ctx.ellipse((h[0] + toe[0]) / 2, my - ry * 0.05, sw * 0.98, ry * 0.88, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = shoe[1]; ctx.beginPath(); ctx.ellipse(h[0], h[1] + ry * 0.1, sw * 0.62, ry * 0.4, 0, 0, TAU); ctx.fill();   // the opening and the trouser hem over it
        ctx.fillStyle = col(_dk(lc, 0.2)); ctx.beginPath(); ctx.ellipse(h[0], h[1] - ry * 0.25, sw * 0.7, ry * 0.42, 0, 0, TAU); ctx.fill();
    }
}
// forearms resting on the desk top: the elbow near the back edge, out to the side; the wrist forward and in; the hand
// lies flat (foreshortened into the desk plane); a writer's right hand pinches a pen; a phone user's hands hold it low
function saStudentArms(ctx, C, S, t, ex, Lt) {
    const A = saStudentAt(C, S); if (A.hp[2] < 0.15) return; const h = 0.745, s = A.s;
    const wr = S.act === 'write' ? 0.012 * Math.sin(t * 9 + S.seed) : 0, ph = S.act === 'phone';
    for (const sd of [-1, 1]) {
        const sk = cv2Socket(A.hp[0], A.hp[1], s, S.P, ex, {}, sd);
        let el = saP(C, S.X + sd * 0.24, h + 0.05, S.Zd + 0.14), w = saP(C, S.X + sd * 0.1 + (sd > 0 ? wr : 0), h + 0.035, S.Zd - 0.05 + (sd > 0 ? wr * 0.6 : 0));
        let hand = { pose: 'flat', pitch: 1.05, roll: -0.15 * sd };
        if (S.act === 'write' && sd > 0) hand = { pose: 'pinch', pitch: 0.7, roll: 0.3 };
        if (ph) { el = saP(C, S.X + sd * 0.22, h - 0.06, S.Zd + 0.18); w = saP(C, S.X + sd * 0.05, h - 0.1, S.Zd + 0.05); hand = { pose: 'hold', pitch: 0.4, roll: 0 }; }
        cvArm2(ctx, sk[0], sk[1], w[0], w[1], s, sd, S.P, Lt, { sleeve: SA_SLEEVE[S.P.top] || 'knit', col: saSleeveCol(S.P), elbow: [el[0], el[1]], hand, noHand: ph });
    }
    cv2Caps(ctx, A.hp[0], A.hp[1], s, S.P, ex, Lt, t, {});
}
// a school bag on the floor beside a desk, leaning on the desk's leg: a padded body, a front pocket with a zip, a
// grab handle, the straps slumped against it
const SA_BAGCOL = ['#2a3a5a', '#7a2a24', '#3a6a4a', '#1e1e24', '#c8a050', '#5a6a8a', '#8a3a5a', '#d06a4a', '#4a4a52'];
function saFloorBag(ctx, C, X, Z, seed) {
    const j = rngFrom(seed), c = SA_BAGCOL[Math.floor(j() * SA_BAGCOL.length)], w = 0.3 + j() * 0.06, h = 0.36 + j() * 0.08, lean = (j() - 0.5) * 0.2;
    const b = saP(C, X, 0, Z), tp = saP(C, X + lean * h, h, Z), s = C.f / Math.max(0.3, b[2]); if (b[2] < 0.3) return;
    const bw = w * s, x0 = b[0], y0 = b[1], x1 = tp[0], y1 = tp[1];
    ctx.save(); ctx.fillStyle = 'rgba(30,26,22,0.28)'; ctx.filter = 'blur(4px)'; ellipse(ctx, x0, y0, bw * 0.6, bw * 0.16); ctx.fill(); ctx.restore();
    ctx.fillStyle = lg(ctx, x0 - bw / 2, 0, x0 + bw / 2, 0, [[0, col(_lt(c, 0.12))], [0.5, c], [1, col(_dk(c, 0.3))]]);
    ctx.beginPath(); ctx.moveTo(x0 - bw * 0.5, y0); ctx.bezierCurveTo(x0 - bw * 0.56, (y0 + y1) / 2, x1 - bw * 0.5, y1 + bw * 0.1, x1 - bw * 0.3, y1); ctx.quadraticCurveTo(x1, y1 - bw * 0.12, x1 + bw * 0.3, y1);
    ctx.bezierCurveTo(x1 + bw * 0.5, y1 + bw * 0.1, x0 + bw * 0.56, (y0 + y1) / 2, x0 + bw * 0.5, y0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,20,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
    const py = lerp(y0, y1, 0.55), px = lerp(x0, x1, 0.45);
    ctx.fillStyle = col(_dk(c, 0.12)); ctx.beginPath(); ctx.roundRect(px - bw * 0.36, py, bw * 0.72, (y0 - py) * 0.85, bw * 0.12); ctx.fill(); ctx.strokeStyle = col(_dk(c, 0.45)); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = Math.max(1, bw * 0.02); ctx.beginPath(); ctx.moveTo(px - bw * 0.3, py + bw * 0.06); ctx.lineTo(px + bw * 0.3, py + bw * 0.06); ctx.stroke();
    ctx.strokeStyle = col(_dk(c, 0.35)); ctx.lineWidth = Math.max(1.5, bw * 0.06); ctx.beginPath(); ctx.moveTo(x1 - bw * 0.12, y1 + 2); ctx.quadraticCurveTo(x1, y1 - bw * 0.16, x1 + bw * 0.12, y1 + 2); ctx.stroke();
}
// the teacher's desk at the front, by the door (the nearest thing to the lens as he walks in): a wide oak-veneer top
// on a drawer pedestal, a closed laptop and a stack of marked exercise books, a mug of pens, a coffee cup, a plant,
// loose worksheets; the teacher's chair pushed back
function saTeacherDesk(ctx, C, t) {
    const x0 = 1.05, x1 = 2.65, z0 = 0.75, z1 = 1.4, h = 0.76, top = '#c9a77c', edge = '#8a6a48';
    saBox(ctx, C, x0 + 0.04, x0 + 0.5, 0, h - 0.03, z0 + 0.04, z1 - 0.04, { front: '#b08a60', side: '#9a764e', top: '#9a764e', back: '#9a764e' });   // the drawer pedestal
    for (const y of [0.12, 0.34, 0.54]) { const a = saP(C, x0 + 0.27, y + 0.1, z1 - 0.035); if (a[2] > 0.2) { const s = C.f / a[2]; ctx.fillStyle = '#5a5e66'; ctx.fillRect(a[0] - 0.06 * s, a[1] - 0.008 * s, 0.12 * s, 0.016 * s); } }
    saBox(ctx, C, x1 - 0.06, x1 - 0.02, 0, h - 0.03, z0 + 0.04, z0 + 0.08, { front: '#5a5e66', side: '#40444a', top: '#5a5e66' });
    saBox(ctx, C, x1 - 0.06, x1 - 0.02, 0, h - 0.03, z1 - 0.08, z1 - 0.04, { front: '#5a5e66', side: '#40444a', top: '#5a5e66' });
    saBox(ctx, C, x0, x1, h - 0.035, h, z0, z1, { top, front: edge, side: '#6a5238', back: edge });
    // things on it
    const T = h + 0.001;
    saBox(ctx, C, 1.25, 1.62, T, T + 0.018, 0.86, 1.12, { top: '#3a3c42', front: '#2a2c30', side: '#222428', back: '#2a2c30' });   // the laptop, closed
    saFill(ctx, C, [[1.4, T + 0.019, 0.95], [1.47, T + 0.019, 0.95], [1.47, T + 0.019, 1.0], [1.4, T + 0.019, 1.0]], '#6a6c72');
    for (let k = 0; k < 7; k++) { const y = T + k * 0.011, dx = Math.sin(k * 2.3) * 0.012; saBox(ctx, C, 1.75 + dx, 2.0 + dx, y, y + 0.01, 0.9 + dx * 0.5, 1.22 + dx * 0.5, { top: ['#e8e0cc', '#d8e4ec', '#f0e0d0', '#e0ecd8'][k % 4], front: ['#4a6a9a', '#9a4a3a', '#3a7a5a', '#c8a050'][k % 4], side: '#b8b0a0', back: '#4a6a9a' }); }
    for (const [x, z, a] of [[2.12, 0.86, 0.2], [2.2, 1.18, -0.3], [1.15, 1.22, 0.1]]) { const u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)], hw = 0.105, hd = 0.148;
        saFill(ctx, C, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + u[0] * hw * i + v[0] * hd * j, T + 0.002, z + u[1] * hw * i + v[1] * hd * j]), '#f6f3ea'); }
    { const p = saP(C, 2.45, T, 0.95), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = lg(ctx, p[0] - 0.045 * s, 0, p[0] + 0.045 * s, 0, [[0, '#d0d4da'], [0.5, '#f4f6f8'], [1, '#9aa0a8']]); ctx.fillRect(p[0] - 0.04 * s, p[1] - 0.1 * s, 0.08 * s, 0.1 * s);
      for (let k = 0; k < 5; k++) { ctx.strokeStyle = ['#2a4a9a', '#c83a2a', '#1a1a1a', '#2a8a4a', '#e0a020'][k]; ctx.lineWidth = Math.max(1.5, 0.008 * s); ctx.beginPath(); ctx.moveTo(p[0] + (k - 2) * 0.012 * s, p[1] - 0.09 * s); ctx.lineTo(p[0] + (k - 2) * 0.022 * s, p[1] - 0.2 * s); ctx.stroke(); } }
    { const p = saP(C, 2.4, T, 1.25), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = '#eae6dc'; ctx.beginPath(); ctx.roundRect(p[0] - 0.04 * s, p[1] - 0.095 * s, 0.08 * s, 0.095 * s, 0.01 * s); ctx.fill(); ctx.strokeStyle = '#eae6dc'; ctx.lineWidth = 0.012 * s; ctx.beginPath(); ctx.arc(p[0] + 0.05 * s, p[1] - 0.05 * s, 0.022 * s, -1.4, 1.4); ctx.stroke();
      ctx.fillStyle = '#3a2214'; ellipse(ctx, p[0], p[1] - 0.093 * s, 0.034 * s, 0.008 * s); ctx.fill(); ctx.fillStyle = '#c84a3a'; ctx.fillRect(p[0] - 0.04 * s, p[1] - 0.06 * s, 0.08 * s, 0.014 * s); }
    { const p = saP(C, 1.12, T, 0.85), s = C.f / Math.max(0.2, p[2]); ctx.fillStyle = '#b8603e'; ctx.beginPath(); ctx.moveTo(p[0] - 0.06 * s, p[1] - 0.12 * s); ctx.lineTo(p[0] + 0.06 * s, p[1] - 0.12 * s); ctx.lineTo(p[0] + 0.045 * s, p[1]); ctx.lineTo(p[0] - 0.045 * s, p[1]); ctx.fill();
      const r = rngFrom(66); for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, L = (0.12 + r() * 0.14) * s; ctx.strokeStyle = r() < 0.5 ? '#3a7a3a' : '#5a9a4a'; ctx.lineWidth = 0.022 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 0.12 * s); ctx.quadraticCurveTo(p[0] + Math.cos(a) * L * 0.4, p[1] - 0.12 * s - L * 0.8, p[0] + Math.cos(a) * L, p[1] - 0.12 * s + Math.sin(a) * L * 0.6); ctx.stroke(); } }
}
// the whole class in back-to-front order; turn(S) -> the time this student turns (or null)
function saClassPeople(ctx, C, t, Lt, turn, o = {}) {
    const list = SA_CLASS.slice().sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of list) {
        if (S.empty) { saChair(ctx, C, S.X, S.Zd + 0.42); saDesk(ctx, C, S.X, S.Zd); saDeskThings(ctx, C, S.X, S.Zd, 3, t, 77 + S.r * 4 + S.c); continue; }
        saChair(ctx, C, S.X, S.Zd + 0.42);
        const ex = saStudentEx(S, C, t, turn ? turn(S) : null, o);
        saDrawStudent(ctx, C, S, t, ex, Lt, o); saStudentLegs(ctx, C, S, t);
        { const j = rngFrom(S.seed * 5); if (j() < 0.75) { const sd = j() < 0.5 ? -1 : 1; saFloorBag(ctx, C, S.X + sd * (0.44 + j() * 0.06), S.Zd + 0.05 + j() * 0.15, S.seed * 13); } }
        saDesk(ctx, C, S.X, S.Zd); saDeskThings(ctx, C, S.X, S.Zd, S.desk, t, S.seed);
        saStudentArms(ctx, C, S, t, ex, Lt);
    }
}

// ============================================================================
// V2 · the busy class, the turn, the stare (fork A)
// Every student has their own business: writing (the pen moving, the other hand holding the page), talking and
// listening, a phone under the desk (its glow on the chin), a page half-turned, a pen tapping on the 8ths, chin on a
// fist, leaning back chewing gum, a book held up, arms folded looking out of the window, a whisper behind a hand.
// From the bar-2 downbeat the class turns to the lens in groups on the loop's notes: the eyes first, the head with lag
// (a blink on the fast turns), then the shoulders; whatever they were doing freezes mid-motion. Then the stare: no
// blinking, the smiles gone, brows lowering, lips pressing, a few heads tilting, some leaning in; the whisperer keeps
// whispering behind her hand without looking away. o.hard (0..1) hardens every face further (shot 4).
// Arms are solved in metres (two-bone IK from the bust's shoulder socket, unprojected to the head's depth) and drawn
// with cvArm2; props (pens, a page, a book, a phone's light) live in the same world space.
// ============================================================================
// per seat: act, t0 = the moment the eyes land on the lens, dur = the head's turn, side = writing hand (-1 = their
// right = world -X), tilt = the head's roll in the stare, lean = leaning in (m), eyeOnly = the head turns only partly
const SA2_SEAT = {   // (the free seat is r2 c0, his own is r3 c2)
    '0,0': { act: 'chin', t0: 2.652, dur: 0.42, tilt: -0.03 , fl: 'judge' },
    '0,1': { act: 'tap', t0: 2.174, dur: 0.30, fast: 1, side: -1, tilt: 0.05, lean: 0.03 , fl: 'blank' },
    '0,2': { act: 'write', t0: 2.070, dur: 0.34, side: -1, tilt: 0.07, lean: 0.04 , fl: 'cold' },
    '0,3': { act: 'phone', t0: 1.739, dur: 0.30, fast: 1, tilt: -0.04 , fl: 'wary' },
    '1,0': { act: 'window', t0: 2.938, dur: 0.52, tilt: -0.05, lean: 0.03 , fl: 'curious' },
    '1,1': { act: 'talk', t0: 2.392, dur: 0.40, to: [1, 2], tilt: 0.03, lean: 0.02 , fl: 'judge' },
    '1,2': { act: 'listen', t0: 2.348, dur: 0.36, to: [1, 1], tilt: -0.08, lean: 0.03 , fl: 'blank' },
    '1,3': { act: 'lean', t0: 1.790, dur: 0.30, fast: 1, tilt: 0.09, lean: 0.06 , fl: 'cold' },
    '2,1': { act: 'listen2', t0: 2.432, dur: 0.40, to: [2, 2], tilt: -0.1, lean: 0.02 , fl: 'wary' },
    '2,2': { act: 'whisper', t0: 2.100, tHead: 2.72, dur: 0.5, to: [2, 1], eyeOnly: 0.45, tilt: 0.04 , fl: 'smirk' },
    '2,3': { act: 'flip', t0: 2.608, dur: 0.38, side: -1, tilt: -0.06, lean: 0.02 , fl: 'curious' },
    '3,0': { act: 'write', t0: 2.825, dur: 0.46, side: 1, tilt: 0.04, lean: 0.03 , fl: 'cold' },
    '3,1': { act: 'book', t0: 2.034, dur: 0.44, tilt: 0.02 , fl: 'wary' },
    '3,3': { act: 'phone', t0: 2.574, dur: 0.36, tilt: 0.06, lean: 0.02 , fl: 'blank' },
};
// how each stare flavour moves the head as it hardens (metres: dy up, dz toward the lens is negative)
const SA2_FL = { cold: { dy: 0, dz: -0.035 }, blank: { dy: 0.004, dz: -0.015 }, judge: { dy: 0.012, dz: 0.03 }, curious: { dy: 0.006, dz: -0.07 }, smirk: { dy: 0, dz: -0.03 }, wary: { dy: -0.02, dz: -0.04 } };
for (const S of SA_CLASS) if (!S.empty) S.v2 = SA2_SEAT[S.r + ',' + S.c] || { act: 'write', t0: 2.6, dur: 0.4, side: -1 };
function sa2Seat(r, c) { return SA_CLASS.find(S => S.r === r && S.c === c); }
// ---------------------------------------------------------------- small vector helpers (metres)
const svA = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], svS = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], svK = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const svD = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], svL = a => Math.hypot(a[0], a[1], a[2]), svN = a => svK(a, 1 / (svL(a) || 1));
const svX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], svM = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// screen point at a camera depth -> world
function sa2Unproj(C, sx, sy, vz) {
    const x1 = (sx - C.cx) * vz / C.f, vy = -(sy - C.cy) * vz / C.f, dy = vy * C.c2 + vz * C.s2, z1 = -vy * C.s2 + vz * C.c2;
    return [C.pos[0] + x1 * C.c1 + z1 * C.s1, C.pos[1] + dy, C.pos[2] - x1 * C.s1 + z1 * C.c1];
}
// two-bone IK: shoulder S, wrist target T, lengths a, b, pole hint -> [elbow, wrist]
function sa2IK(S, T, a, b, pole) {
    let d = svS(T, S), L = svL(d); const u = svN(d), Lc = clamp(L, Math.abs(a - b) + 0.01, a + b - 0.004), Tw = svA(S, svK(u, Lc));
    let v = svS(pole, svK(u, svD(pole, u))); if (svL(v) < 1e-4) v = [0, -1, 0]; v = svN(v);
    const ca = clamp((a * a + Lc * Lc - b * b) / (2 * a * Lc), -1, 1), sa = Math.sqrt(1 - ca * ca);
    return [svA(S, svA(svK(u, a * ca), svK(v, a * sa))), Tw];
}
// view-relative aim (rig units): the yaw and pitch a head at H needs to look at T, as seen from the lens
function sa2Aim(C, H, T) {
    const hc = saHead(C.pos[0] - H[0], C.pos[2] - H[2]), hg = saHead(T[0] - H[0], T[2] - H[2]);
    const eC = Math.atan2(C.pos[1] - H[1], Math.hypot(C.pos[0] - H[0], C.pos[2] - H[2])), eT = Math.atan2(T[1] - H[1], Math.hypot(T[0] - H[0], T[2] - H[2]));
    return [-saWrap(hg - hc) * 0.85, (eC - eT) * 0.9];
}
// ---------------------------------------------------------------- what each student is doing (busy state at time a)
// returns { look, hk (head's share of yaw), hp (head's share of pitch), ex, body (torso aim point or null), bk,
//   off [dx, dy, dz] of the bust, arms [{sd, w, e?, pole?, pose, roll, pitch, size, under, noHand}], props }
function sa2Busy(S, a, t) {
    const V = S.v2, X = S.X, Zd = S.Zd, Zs = Zd + 0.42, h = 0.745, j = rngFrom(S.seed * 31), ph = j() * 6, sp = 0.8 + j() * 0.4;
    const nx = X + (rngFrom(S.seed)() - 0.5) * 0.1, nz = Zd + 0.02;   // the notebook (as saDeskThings places it)
    const B = { look: [X, 0.75, Zd], hk: 0.55, hp: 0.6, ex: {}, body: null, bk: 0.0, off: [0, 0, 0], arms: [], props: {} };
    const restHand = (sd, dz = 0.03, dx = 0.15) => ({ sd, w: [X + sd * dx, h + 0.022, Zd + dz], e: [X + sd * 0.27, h + 0.03, Zd + 0.2], pose: 'relaxed', roll: -0.25 * sd, pitch: 1.0 });
    const nb = n => { const s = sa2Seat(...n); return s ? [s.X, 1.12, s.Zd + 0.42] : [X, 1.1, Zs]; };
    switch (V.act) {
        case 'write': {
            const sd = V.side || -1, cyc = (a * 0.85 + ph) % 1, ret = smooth(clamp((cyc - 0.9) / 0.1)), px = 0.055 * (cyc < 0.9 ? cyc / 0.9 : 1 - ret) - 0.025;
            const wig = [0.0045 * Math.sin(a * 29 * sp), 0.003 * Math.abs(Math.sin(a * 17 * sp)), 0.004 * Math.sin(a * 23 * sp + 1)];
            const w = [nx + sd * 0.07 - sd * px + wig[0], h + 0.028 + wig[1] + 0.012 * ret, nz + 0.02 + wig[2]];
            B.look = [nx + sd * 0.05 - sd * px, h, nz - 0.02]; B.hk = 0.6; B.hp = 0.62; B.off = [sd * 0.015, -0.04, -0.07];
            B.ex = { browIn: 0.15, press: 0.12, roll: -sd * 0.05 + 0.015 * Math.sin(a * 1.3 + ph) };
            B.arms = [{ sd, w, e: [X + sd * 0.25, h + 0.03, Zd + 0.19], pose: 'pinch', roll: 0.35 * -sd, pitch: 0.75, pen: 1 }, Object.assign(restHand(-sd, 0.0, 0.12), { pose: 'flat', roll: 0.1 * sd, pitch: 1.12, w: [nx - sd * 0.12, h + 0.02, nz + 0.0] })];
            break; }
        case 'phone': {
            const scroll = Math.max(0, Math.sin(a * 2.3 * sp + ph)) * 0.012;
            B.look = [X, 0.58, Zd + 0.22]; B.hk = 0.6; B.hp = 0.7; B.off = [0, -0.05, -0.03];
            B.ex = { lookX: 0.05 * Math.sin(a * 3 + ph), smile: 0.1 + 0.08 * Math.sin(a * 0.9 + ph), roll: 0.04 };
            B.arms = [-1, 1].map(sd => ({ sd, w: [X + sd * 0.07, 0.6 + (sd < 0 ? scroll : 0), Zd + 0.24], e: [X + sd * 0.2, 0.74, Zs + 0.02], under: 1, noHand: 1 }));
            B.props.phone = 1; break; }
        case 'talk': {
            const to = nb(V.to), sd = Math.sign(to[0] - X) || 1, g = Math.sin(a * 3.1 * sp + ph), g2 = Math.sin(a * 1.7 * sp + ph * 2);
            B.look = to; B.hk = 0.9; B.hp = 0.5; B.body = to; B.bk = 0.55; B.off = [sd * 0.03, -0.01, -0.02];
            B.ex = { talk: 0.55 + 0.25 * Math.max(0, g2), jaw: 0.25 * Math.max(0, Math.sin(a * 11 * sp + ph)), smile: 0.2, browUp: 0.15 + 0.15 * Math.max(0, g), roll: sd * 0.04 };
            // the gesture freezes on the turn, hangs there, then sinks slowly to the desk (she forgets it, then notices)
            const sk = easeInOut(clamp((t - V.t0 - 0.38) / 0.75), 2), gp = { f: [0.12, 0.16, 0.22, 0.3], sp: 0.22, th: { abd: 0.6, opp: 0.1, flex: 0.1 } };
            B.arms = [{ sd, w: svM([X + sd * (0.2 + 0.03 * g), h + 0.13 + 0.05 * Math.max(0, g2), Zd + 0.1 + 0.02 * g], [X + sd * 0.13, h + 0.024, Zd + 0.06], sk), e: [X + sd * 0.25, h + 0.03, Zd + 0.21],
                pose: sk > 0 ? cv2PoseMix(gp, 'flat', sk) : gp, roll: lerp(-0.9 * sd + 0.3 * g, -0.2 * sd, sk), pitch: lerp(0.3, 1.1, sk) },
                restHand(-sd, 0.05)];
            break; }
        case 'listen': case 'listen2': {
            const to = nb(V.to), sd = Math.sign(to[0] - X) || 1, nod = Math.max(0, Math.sin(a * 4.2 * sp + ph));
            B.look = V.act === 'listen' ? to : [to[0] * 0.5 + X * 0.5, 0.95, Zd + 0.1]; B.hk = 0.85; B.hp = 0.55; B.body = to; B.bk = 0.3; B.off = [sd * 0.02, 0, 0];
            B.ex = { smile: V.act === 'listen' ? 0.42 : 0.3, cheek: 0.2, pitch: 0.06 * nod, roll: sd * 0.1, browUp: 0.1 };
            if (V.act === 'listen') B.arms = [Object.assign(restHand(-1, 0.04, 0.12), { pose: 'flat', pitch: 1.12, roll: 0.15 }), Object.assign(restHand(1, 0.07, 0.15), { pose: 'flat', pitch: 1.12, roll: -0.15 })];
            else B.arms = [{ sd: -1, w: [X - 0.03, h + 0.03, Zd + 0.02], e: [X - 0.25, h + 0.03, Zd + 0.18], pose: 'clasp', roll: 0.6, pitch: 0.9 }, { sd: 1, w: [X + 0.05, h + 0.045, Zd + 0.04], e: [X + 0.26, h + 0.03, Zd + 0.2], pose: 'relaxed', roll: -0.7, pitch: 0.8 }];
            break; }
        case 'book': {
            const bt = 0.42 + 0.04 * Math.sin(a * 0.8 + ph), bc = [X, h + 0.06, Zd + 0.09];
            B.look = [X, h + 0.14, Zd + 0.1]; B.hk = 0.55; B.hp = 0.7; B.off = [0, -0.02, -0.02]; B.ex = { browIn: 0.1, roll: 0.03 * Math.sin(a * 0.7) };
            B.props.book = { c: bc, tilt: bt };
            B.arms = [-1, 1].map(sd => ({ sd, w: [X + sd * 0.16, h + 0.075, Zd + 0.13], e: [X + sd * 0.25, h + 0.03, Zd + 0.24], noHand: 1, book: 1 }));
            break; }
        case 'lean': {
            const ch = Math.max(0, Math.sin(a * 5.2 * sp + ph));
            B.look = [X - 0.6, 2.2, Zd - 2.5]; B.hk = 0.5; B.hp = 0.75; B.off = [0.02, -0.06, 0.09]; B.body = null;
            B.ex = { chew: ch, jaw: 0.12 * ch, roll: 0.1, browDown: 0.05, squint: 0.1 };
            B.arms = [-1, 1].map(sd => ({ sd, w: [X + sd * 0.09, 0.62, Zs - 0.12], e: [X + sd * 0.21, 0.76, Zs + 0.05], under: 1, noHand: 1 }));
            break; }
        case 'flip': {
            const sd = V.side || -1, fs = V.t0 - 0.5, th = Math.PI * easeInOut(clamp((a - fs) / 1.0), 2.2) * (1 - easeInOut(clamp((t - V.t0 - 0.5) / 0.7), 2)), ex2 = [nx + sd * 0.2 * Math.cos(th) * 0.98, h + 0.2 * Math.sin(th) + 0.012, nz + 0.07];
            B.look = [nx + sd * 0.06, h, nz]; B.hk = 0.55; B.hp = 0.6; B.off = [0, -0.03, -0.05]; B.ex = { browUp: 0.05, roll: -0.03 };
            B.props.page = { th, nx, nz, sd };
            B.arms = [{ sd, w: svA(ex2, [sd * 0.03 * Math.cos(th), -0.035, 0.04]), e: [X + sd * 0.26, h + 0.03, Zd + 0.2], pose: { f: [0.25, 0.3, 0.4, 0.5], sp: 0.05, th: { abd: 0.3, opp: 0.6, flex: 0.4 } }, roll: -0.6 * sd + 0.8 * Math.sin(th) * -sd, pitch: lerp(1.0, 0.2, Math.sin(th)) },
                Object.assign(restHand(-sd, 0.0, 0.13), { pose: 'flat', pitch: 1.12, w: [nx - sd * 0.12, h + 0.02, nz] })];
            break; }
        case 'raise': {   // (V3) a hand up to answer from V.ra; called on, it sinks at V.rb; she answers from V.say
            const sd = -1, up = easeOut(clamp((a - V.ra) / 0.28), 2) * (1 - easeInOut(clamp((a - V.rb) / 0.42), 2)), say = clamp((a - V.say) / 0.75), talking = say > 0 && say < 1, arc = Math.sin(Math.PI * up);
            B.look = V.look || [-1.6, 1.5, 1.0]; B.hk = 0.85; B.hp = 0.6; B.off = [0, 0.015 * up, -0.03 - 0.02 * up];
            B.ex = { browUp: 0.2 + 0.2 * up, smile: 0.22 + 0.18 * smooth(clamp((a - V.say - 0.7) / 0.3)), talk: talking ? 0.5 : 0, jaw: talking ? 0.24 * Math.max(0, Math.sin(a * 12.5 + ph)) : 0, roll: -0.05 * up };
            const wd = [X + sd * 0.12, h + 0.03, Zd + 0.06], wu = [X + sd * 0.14 + 0.01 * Math.sin(a * 2.4), 1.6 + 0.01 * Math.sin(a * 3.1), Zs - 0.04];
            // on the way up and down the hand swings out to the side and forward, never across her face
            B.arms = [{ sd, w: svA(svM(wd, wu, up), [sd * 0.16 * arc, 0, -0.08 * arc]), e: svA(svM([X + sd * 0.25, h + 0.03, Zd + 0.2], [X + sd * 0.27, 1.3, Zs + 0.02], up), [sd * 0.1 * arc, 0, 0]), pose: 'flat', roll: lerp(-0.4 * sd, 0, up), pitch: lerp(0.9, -0.4, up) }, restHand(-sd, 0.05)];
            break; }
        case 'doodle': {   // (V3) slow loops in the margin, the head on one side, miles away
            const sd = V.side || -1, th = a * 2.1 + ph, w = [nx + sd * 0.06 + 0.024 * Math.cos(th), h + 0.028, nz + 0.02 + 0.017 * Math.sin(th)];
            B.look = [w[0], h, w[2]]; B.hk = 0.65; B.hp = 0.62; B.off = [sd * 0.02, -0.05, -0.06]; B.ex = { smile: 0.12, squint: 0.18, roll: -sd * 0.13 + 0.02 * Math.sin(a * 0.7), open: 0.85 };
            B.arms = [{ sd, w, e: [X + sd * 0.25, h + 0.03, Zd + 0.19], pose: 'pinch', roll: 0.35 * -sd, pitch: 0.75, pen: 1 }, Object.assign(restHand(-sd, 0.0, 0.12), { pose: 'flat', roll: 0.1 * sd, pitch: 1.12, w: [nx - sd * 0.12, h + 0.02, nz] })];
            break; }
        case 'tap': {
            const sd = V.side || -1, bt = 0.2174, u = ((a + 0.02) % bt) / bt, up0 = Math.pow(Math.sin(u * Math.PI), 0.7);
            // (V3) the tapping stops dead on the turn and hangs; then it starts again, slowly, on the beat, the eyes never leaving him
            const rs = Math.ceil((V.t0 + 1.0) / 0.434783) * 0.434783, u2 = (((t - rs) % 0.434783) + 0.434783) % 0.434783 / 0.434783;
            const up = lerp(up0, 0.75 * Math.pow(Math.sin(u2 * Math.PI), 0.7), smooth(clamp((t - rs) / 0.25)));
            B.look = [SA_BOARD[0], 1.45, SA_BOARD[1]]; B.hk = 0.7; B.hp = 0.6; B.off = [0, 0, 0.02]; B.ex = { browDown: 0.06, press: 0.1, roll: 0.03 * Math.sin(a * 0.6) };
            B.arms = [{ sd, w: [X + sd * 0.14, h + 0.05 + 0.025 * up, Zd + 0.02], e: [X + sd * 0.27, h + 0.03, Zd + 0.21], pose: 'fist', roll: -0.9 * sd, pitch: 0.4, tapPen: up }, restHand(-sd, 0.05)];
            break; }
        case 'chin': {
            const sink = 0.01 * Math.sin(a * 0.5 + ph);
            B.look = [SA_BOARD[0], 1.4, SA_BOARD[1]]; B.hk = 0.75; B.hp = 0.6; B.off = [-0.02, -0.07 + sink, -0.1]; B.ex = { squint: 0.25, browDown: 0.04, roll: -0.06, open: 0.8 };
            B.arms = [{ sd: -1, w: [X - 0.015, 0.0, 0.0], chin: 1, e: [X - 0.08, h + 0.03, Zd + 0.12], pose: 'fist', roll: 0.2, pitch: 0.3, size: 0.95 }, restHand(1, 0.06, 0.13)];
            break; }
        case 'whisper': {
            const to = nb(V.to), sd = Math.sign(to[0] - X) || -1;
            B.look = to; B.hk = 0.85; B.hp = 0.5; B.body = to; B.bk = 0.45; B.off = [sd * 0.07, -0.02, -0.03];
            B.ex = { talk: 0.35 + 0.2 * Math.max(0, Math.sin(a * 2.2 + ph)), jaw: 0.12 * Math.max(0, Math.sin(a * 13 + ph)), smile: 0.18, roll: sd * 0.12 };
            B.arms = [{ sd, w: [0, 0, 0], mouth: 1, e: [X + sd * 0.2, h + 0.03, Zd + 0.15], pose: 'cup', roll: -1.3 * sd, pitch: 0.1, size: 0.95 }, restHand(-sd, 0.05)];
            break; }
        case 'window': {
            B.look = [SA_ROOM.x0 - 3, 1.6, Zd + 1.2]; B.hk = 0.95; B.hp = 0.4; B.off = [-0.02, -0.06, -0.08]; B.body = null;
            B.ex = { squint: 0.15, open: 0.85, roll: -0.04, browUp: 0.05 };
            B.arms = [{ sd: -1, w: [X + 0.1, h + 0.04, Zd + 0.02], e: [X - 0.21, h + 0.035, Zd + 0.12], pose: 'relaxed', roll: 0.9, pitch: 1.1, cross: 1 },
                { sd: 1, w: [X - 0.08, h + 0.07, Zd + 0.06], e: [X + 0.21, h + 0.04, Zd + 0.1], pose: 'relaxed', roll: -0.9, pitch: 1.0, cross: 2 }];
            break; }
    }
    return B;
}
// ---------------------------------------------------------------- (V3) scripted beats of the opening, per seat
// tuck [t, dur, hand side], glance [t, dur, 'up' | down], mutter [t, dur, seat], lend (the listener) [t, dur, seat]
const SA2_LIFE = {
    '1,2': { tuck: [1.0, 0.95, 1], lend: [4.08, 0.95, [1, 1]] },   // tucks her hair while listening; tips her head in to the mutter
    '3,1': { glance: [1.0, 0.62, 'up'] },                           // looks up from the book at the board, back down
    '3,3': { glance: [4.3, 0.5] },                                   // in the stare: the eyes drop to the phone, back up
    '1,1': { mutter: [4.0, 1.0, [1, 2]] },                           // mutters to her neighbour, still staring at him
};
// ---------------------------------------------------------------- busy -> turn -> stare
function sa2State(S, C, t, o = {}) {
    const V = S.v2, j = rngFrom(S.seed * 7), ph = j() * 6, hard = typeof o.hard === 'function' ? o.hard(S, t) : (o.hard || 0), FL = SA2_FL[V.fl || 'cold'];
    const t0 = V.t0, tH = V.tHead ?? t0, dur = V.dur, a = V.act === 'whisper' ? t : Math.min(t, t0 - 0.04);
    const B = sa2Busy(S, a, t);
    const kE = easeInOut(clamp((t - (t0 - 0.075)) / 0.075), 2);
    const hs = tH - (V.fast ? 0.15 : 0.11), kr = clamp((t - hs) / (dur + 0.12)), kH = kr <= 0 ? 0 : (V.fast ? backOut(kr, 1.3) : easeInOut(kr, 2.2));
    const kB = easeInOut(clamp((t - (tH + 0.03)) / (dur + 0.32)), 2), kS = clamp((t - t0 - 0.15) / 1.1);
    const ey = 1.17 - S.slouch * 0.05, Zs = S.Zd + 0.42;
    const offS = [B.off[0] * 0.3, -0.012 - 0.01 * hard + FL.dy * hard, -(V.lean || 0) * (0.4 + 0.6 * kS) - 0.03 * hard + FL.dz * hard + (V.act === 'lean' ? 0.04 * (1 - hard) : 0)];
    // (V3) each student lives on their own clock (SA2_LIFE below): a slow sway of the weight, and in the stare one shift
    // onto the other hip; scripted beats (a hair tuck, a glance away, a mutter to the neighbour) add on top
    const LF = rngFrom(S.seed * 13), f1 = 0.5 + LF() * 0.45, f2 = 0.3 + LF() * 0.3, p1 = LF() * 6, p2 = LF() * 6, p3 = LF() * 6;
    const ts = t0 + 0.75 + LF() * 1.7, sdw = LF() < 0.5 ? -1 : 1, ws = easeInOut(clamp((t - ts) / 0.6), 2), wsb = Math.sin(Math.PI * clamp((t - ts) / 0.6));
    const sway = [0.006 * Math.sin(t * f1 + p1) + sdw * 0.011 * ws, 0.0025 * Math.sin(t * f1 * 2 + p2) - 0.005 * wsb, 0.005 * Math.sin(t * f2 + p3) + 0.004 * ws];
    const LS = SA2_LIFE[S.r + ',' + S.c] || {}, lk = (q, i, o2) => !q ? 0 : smooth(clamp((t - q[0]) / i)) * (1 - smooth(clamp((t - q[0] - q[1] + o2) / o2)));
    const kMu = lk(LS.mutter, 0.25, 0.3), kTk = lk(LS.tuck, 0.3, 0.35), kGl = lk(LS.glance, 0.08, 0.14), kLi = lk(LS.lend, 0.3, 0.3);
    const muS = LS.mutter ? Math.sign(sa2Seat(...LS.mutter[2]).X - S.X) : 0, liS = LS.lend ? Math.sign(sa2Seat(...LS.lend[2]).X - S.X) : 0;
    const off = svA(svM(B.off, offS, kB), svA(sway, [muS * 0.03 * kMu + liS * 0.012 * kLi, -0.006 * kMu, -0.004 * kMu])), H = [S.X + off[0], ey + off[1], Zs + off[2]];
    // the head and the eyes, busy and staring
    const [yb, pb] = sa2Aim(C, H, B.look), yHb = clamp(yb * B.hk, -0.5, 0.5), pHb = clamp(pb * B.hp, -0.2, 0.5) + (B.ex.pitch || 0);
    const dn = clamp((pb - 0.12) / 0.7), lxb = clamp((yb - yHb) * 3.2, -1.6, 1.6) + (B.ex.lookX || 0), lyb = 2.2 * dn + clamp(pb - pHb, -0.4, 0) * 2;
    const sh = V.eyeOnly ?? 0.94, yHs = yHb * (1 - sh), pHs = pHb * (1 - sh) + 0.03 * hard - 0.015;
    const dr = kE * (1 - 0.5 * kGl), yaw = lerp(yHb, yHs, kH) + dr * (0.014 * Math.sin(t * 0.9 + p1) + 0.007 * Math.sin(t * 2.3 + p2)), pitch = lerp(pHb, pHs, kH) + dr * 0.01 * Math.sin(t * 0.7 + p3) + 0.07 * kGl * (LS.glance && LS.glance[2] === 'up' ? -1.6 : 1);
    const lookX = lerp(lxb, clamp(-yaw * 3.4, -1.7, 1.7), kE), lookY = lerp(lyb, -0.15 + 0.2 * hard, kE);
    // the torso: busy (the desk, or turned to a neighbour) -> half-way to the lens
    const front = sa2Aim(C, [S.X, ey, Zs], [S.X, ey, Zs - 3])[0], bt = B.body ? sa2Aim(C, H, B.body)[0] : front, byb = clamp(lerp(front, bt, B.bk), -0.6, 0.6);
    const bodyYaw = lerp(byb, lerp(byb, 0, 0.5), kB);
    // the face: smiles drop as the eyes land, the talk freezes then closes, the stare hardens
    const kSm = clamp((t - t0 + 0.04) / 0.22), e = B.ex, keep = V.act === 'whisper' ? 1 : 0;
    const ex = {
        yaw, pitch, lookX, lookY, bodyYaw,
        roll: lerp(e.roll || 0, (V.tilt || 0) * (0.45 + 0.55 * kS) * (1 + 1.6 * hard), kH),
        smile: lerp(e.smile || 0, keep ? 0.05 : 0, keep ? kE : kSm), cheek: lerp(e.cheek || 0, 0, kSm),
        talk: lerp(e.talk || 0, keep ? (e.talk || 0) * 0.8 : 0, keep ? kE : kS), jaw: lerp(e.jaw || 0, keep ? (e.jaw || 0) : 0.02, keep ? kE : kS), chew: lerp(e.chew || 0, (e.chew || 0) * 0.5, kS),
        browUp: lerp(e.browUp || 0, 0.12 * (1 - kS) + 0.02, kE), browIn: lerp(e.browIn || 0, 0.06 + 0.12 * kS + 0.2 * hard, kE), browDown: lerp(e.browDown || 0, 0.06 + 0.2 * kS + 0.42 * hard, kE),
        press: lerp(e.press || 0, keep ? 0.05 : 0.12 + 0.26 * kS + 0.2 * hard, kE), squint: lerp(e.squint || 0, 0.04 + 0.08 * kS + 0.24 * hard, kE), frown: lerp(0, 0.08 * kS + 0.22 * hard, kE),
        open: lerp((e.open ?? 1) * (1 - 0.55 * dn), 1.07 - 0.1 * kS - 0.06 * hard, kE), shoulders: lerp(0, 0.1, kB) + 0.04 * Math.max(0, Math.sin(t * (1.3 + 0.4 * f2) + ph)), breath: 0.3 * Math.sin(t * (1.3 + 0.4 * f2) + ph) * (1 - 0.3 * kS),
        blink: 0,
    };
    // each stare has its own flavour, growing as it hardens: cold, blank, judging (one brow, a lopsided mouth),
    // curious (brows up, leaning in), a smirk (the whisperer), wary (glaring up from under the brows)
    const kF = kE * (0.3 + 0.7 * Math.max(kS, hard)), fl = V.fl || 'cold';
    if (fl === 'blank') { ex.browDown *= 0.3; ex.browIn *= 0.4; ex.press *= 0.35; ex.squint *= 0.2; ex.frown *= 0.3; ex.open += 0.1 * kF; ex.jaw += 0.12 * kF; }
    else if (fl === 'judge') { ex.browAsym = 0.95 * kF; ex.openL = ex.open * (1 - 0.28 * kF); ex.asym = 0.7 * kF; ex.smile += 0.16 * kF; ex.browDown += 0.1 * kF; }
    else if (fl === 'curious') { ex.browUp += 0.28 * kF; ex.browDown *= 0.45; ex.frown *= 0.5; ex.open += 0.05 * kF; }
    else if (fl === 'smirk') { ex.smile = Math.max(ex.smile, 0.45 * kF); ex.asym = 0.85 * kF; ex.cheek = 0.25 * kF; ex.browDown *= 0.6; ex.squint += 0.14 * kF; ex.press *= 0.3; ex.frown = 0; }
    else if (fl === 'wary') { ex.browIn += 0.28 * kF; ex.browDown += 0.14 * kF; ex.lookY -= 0.35 * kF; ex.press += 0.1 * kF; }
    else { ex.browDown += 0.08 * kF * hard; ex.open -= 0.03 * kF * hard; }
    // blinks: their own while busy; one blink on a fast turn (the eyes move while shut); in the stare (V3) one late,
    // slow blink each, on their own clock (a few blink twice), so the stare never turns to stone
    const plan = [0.35 + j() * 1.2, 1.5 + j() * 1.6, 2.7 + j() * 1.2].filter(x => x < hs - 0.25); if (V.fast) plan.push(hs - 0.01);
    const tb = Math.max(t0 + 0.9, 3.55) + LF() * 1.55; plan.push(tb); if (LF() < 0.35) plan.push(tb + 0.75 + LF() * 0.5);
    ex.blink = saBlink(t, plan);
    // micro-saccades in the stare: the eyes flick between his eyes and mouth every half second or so (45 ms moves)
    const sP = 0.5 + LF() * 0.5, sq = (t + p1) / sP, si = Math.floor(sq), sk = easeOut(clamp((sq - si) * sP / 0.045), 2);
    const sac = i => [hash(S.seed * 3.1 + i * 7.7) - 0.5, hash(S.seed * 5.3 + i * 3.9) - 0.5];
    const s0 = sac(si - 1), s1 = sac(si), kSc = kE * (1 - kGl);
    ex.lookX += kSc * 0.16 * lerp(s0[0], s1[0], sk); ex.lookY += kSc * 0.1 * lerp(s0[1], s1[1], sk);
    // the scripted beats: a glance away (down to the phone, or up from the book to the board) and back
    if (kGl > 0) { if (LS.glance[2] === 'up') { ex.lookY = lerp(ex.lookY, -0.2, kGl); ex.open = Math.max(ex.open, lerp(ex.open, 0.95, kGl)); } else { ex.lookY += 1.05 * kGl; ex.lookX *= 1 - 0.6 * kGl; ex.open -= 0.08 * kGl; } }
    // a mutter to the neighbour without taking the eyes off him; the neighbour tips her head in, a small smirk
    if (kMu > 0) { ex.roll += muS * 0.07 * kMu; ex.talk = Math.max(ex.talk, 0.32 * kMu); ex.jaw += 0.14 * kMu * Math.max(0, Math.sin(t * 13 + ph)); ex.smile += 0.1 * kMu; }
    if (kLi > 0) { ex.roll += liS * 0.06 * kLi; ex.smile += 0.12 * kLi; ex.asym = Math.max(ex.asym || 0, 0.5 * kLi); }
    // the hands are never welded: a slow drift of every resting wrist once the busy motion stops; pens tap twice;
    // a hair tuck behind the ear (the near hand, so it is drawn over the head on the right side)
    const kD = clamp((t - t0 + 0.04) / 0.3), tp = t0 + 0.55 + LF() * 1.4, pu = clamp((t - tp) / 0.5), tap = 0.012 * Math.max(0, Math.sin(pu * Math.PI * 2)) * (pu < 1 ? 1 : 0);
    for (const A of B.arms) {
        if (A.chin || A.mouth || A.under || A.book) continue;
        A.w = svA(A.w, svK([0.003 * Math.sin(t * 1.1 + p1 + A.sd), 0.0015 * Math.sin(t * 1.7 + p2), 0.003 * Math.sin(t * 0.8 + p3 - A.sd)], kD));
        if (A.pen) A.w = svA(A.w, [0, tap, 0]);
        if (kTk > 0 && A.sd === LS.tuck[2]) { const tw = 0.012 * Math.sin((t - LS.tuck[0]) * 9) * kTk;
            // (H is at eye level) the elbow out at shoulder height, the wrist well out beside the ear, so the fingers only
            // brush the side of the hair at the temple and never cross the face
            const kR = smooth(clamp((kTk - 0.1) / 0.55));   // the hand turns edge-on as it rises (no pop)
            A.ear = kTk; A.earOff = [A.sd * 0.175, -0.045 + tw, 0.08]; A.e = svM(A.e, svA(H, [A.sd * 0.45, -0.2, 0.12]), kTk);
            A.pose = 'flat'; A.roll = lerp(A.roll || 0, -A.sd * 1.25, kR); A.pitch = lerp(A.pitch ?? 1, 0.35, kR); A.size = lerp(1, 0.85, kR); }
    }
    return { B, H, ex, a, kE, kH, kB, kS, t0 };
}
// ---------------------------------------------------------------- drawing one student group (chair, body, desk, arms, props)
const SA2_PEN = ['#1e2a5a', '#14161c', '#2a4a9a', '#a02a2a', '#1a5a3a'];
function sa2ArmSolve(C, S, st, A, arm) {
    const sk = cv2Socket(A.hp[0], A.hp[1], A.s, S.P, st.ex, {}, arm.sd), vz = saToCam(C, ...st.H)[2], Sw = sa2Unproj(C, sk[0], sk[1], vz);
    let w = arm.w;
    if (arm.chin) w = svA(st.H, [0.0, -0.235, -0.03]);
    if (arm.mouth) w = svA(st.H, [arm.sd * 0.07, -0.19, -0.05]);
    if (arm.ear) w = svA(svM(w, svA(st.H, arm.earOff), arm.ear), [arm.sd * 0.15 * Math.sin(Math.PI * arm.ear), 0, -0.04 * Math.sin(Math.PI * arm.ear)]);   // swings out, never across the chin
    const mid = svM(Sw, w, 0.5), pole = arm.e ? svS(arm.e, mid) : [arm.sd * 0.8, -0.5, 0.4];
    let [E, Wt] = sa2IK(Sw, w, 0.29, 0.27, pole);
    const inDesk = Math.abs(E[0] - S.X) < 0.34 && E[2] > S.Zd - 0.26 && E[2] < S.Zd + 0.26;
    if (inDesk && E[1] < 0.77) E = [E[0], 0.77, E[2]];
    return { sk, E, W: Wt, Sw };
}
const SA2_HANDP = new Map();
function sa2HandP(P) {   // the same identity with the hand skin lifted toward the face's midtone
    let Q = SA2_HANDP.get(P); if (Q) return Q;
    const hx = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), K = P.skin;
    Q = Object.assign({}, P, { skin: Object.assign({}, K, { base: hx(mix(K.base, K.light, 0.38)), dark: hx(mix(K.dark, K.base, 0.25)) }) }); SA2_HANDP.set(P, Q); return Q;
}
function sa2StuArm(ctx, C, S, st, A, arm, Lt, sol) {
    const Es = saP(C, ...sol.E), Ws = saP(C, ...sol.W), s = (A.s + saScaleAt(C, ...sol.W)) / 2;
    cvArm2(ctx, sol.sk[0], sol.sk[1], Ws[0], Ws[1], s, arm.sd, sa2HandP(S.P), Lt, { sleeve: SA_SLEEVE[S.P.top] || 'knit', col: saSleeveCol(S.P), elbow: [Es[0], Es[1]],
        hand: { pose: arm.pose || 'relaxed', roll: arm.roll || 0, pitch: arm.pitch || 0, size: arm.size || 1 }, noHand: !!arm.noHand, kind: 'teen' });
}
// a pen held in the hand: the tip on the paper ahead of the fingers, the top over the knuckles
function sa2Pen(ctx, C, S, sol, arm, h = 0.745) {
    const fd = svN([sol.W[0] - sol.E[0], 0, sol.W[2] - sol.E[2]]), j = rngFrom(S.seed * 3), c = SA2_PEN[Math.floor(j() * SA2_PEN.length)];
    let tip, top;
    if (arm.tapPen != null) { const G = svA(sol.W, svA(svK(fd, 0.06), [0, 0.01, 0])), d = svN(svA(svK(fd, 0.5), [0, -1, 0])); tip = svA(G, svK(d, 0.07)); top = svA(G, svK(d, -0.075)); }
    else { const G = svA(sol.W, svK(fd, 0.075)); tip = [G[0] + fd[0] * 0.035, h + 0.002, G[2] + fd[2] * 0.035]; top = svA(G, svK(svN(svA(svK(fd, -0.55), [arm.sd * 0.25, 0.8, 0])), 0.11)); }
    const a = saP(C, ...tip), b = saP(C, ...top), w = Math.max(1.6, C.f * 0.0085 / Math.max(0.3, a[2]));
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(20,14,12,0.9)'; ctx.lineWidth = w + 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(lerp(a[0], b[0], 0.2) - w * 0.2, lerp(a[1], b[1], 0.2)); ctx.lineTo(b[0] - w * 0.2, b[1]); ctx.stroke();
    ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.arc(a[0], a[1], w * 0.45, 0, TAU); ctx.fill(); ctx.restore();
}
// the page being turned: a curved sheet hinged on the notebook's spine
function sa2Page(ctx, C, pg, h = 0.745) {
    const N = 7, pts = [], z0 = pg.nz - 0.13, z1 = pg.nz + 0.13;
    for (let i = 0; i <= N; i++) { const u = i / N, th = pg.th * (1 - 0.22 * Math.sin(pg.th) * (1 - u)), r = 0.2 * u; pts.push([pg.nx + pg.sd * r * Math.cos(th), h + 0.002 + r * Math.sin(th)]); }
    const quad = []; for (const p of pts) quad.push([p[0], p[1], z0]); for (let i = pts.length - 1; i >= 0; i--) quad.push([pts[i][0], pts[i][1], z1]);
    const lit = 0.5 + 0.5 * Math.cos(pg.th);   // facing up / toward the window: brighter
    if (pg.th > 0.05) { if (saPath(ctx, C, [[pg.nx, h + 0.001, z0], [pg.nx + pg.sd * 0.2 * Math.cos(pg.th), h + 0.001, z0], [pg.nx + pg.sd * 0.2 * Math.cos(pg.th), h + 0.001, z1], [pg.nx, h + 0.001, z1]])) { ctx.save(); ctx.fillStyle = `rgba(60,50,40,${0.16 * Math.sin(pg.th)})`; ctx.filter = 'blur(3px)'; ctx.fill(); ctx.restore(); } }
    if (saPath(ctx, C, quad)) { ctx.fillStyle = col(mix('#c9c2b2', '#fbf8f0', lit)); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,60,0.45)'; ctx.lineWidth = 1.1; ctx.stroke(); }
}
// a book held up to read: the back covers toward the lens (a shallow V), the fingers wrapped round the lower edges
function sa2Book(ctx, C, S, bk, P) {
    const up = [0, Math.cos(bk.tilt), Math.sin(bk.tilt)], hw = 0.15, hgt = 0.23, op = 0.26, c0 = bk.c;
    const edge = sd => [c0[0] + sd * hw * Math.cos(op), c0[1], c0[2] + hw * Math.sin(op)];
    const j = rngFrom(S.seed * 9), cc = ['#2a5a8a', '#8a2a2a', '#2a6a4a', '#c89a30', '#5a3a7a'][Math.floor(j() * 5)];
    for (const sd of [-1, 1]) { const e = edge(sd), q = [c0, e, svA(e, svK(up, hgt)), svA(c0, svK(up, hgt))];
        if (saPath(ctx, C, q)) { ctx.fillStyle = col(sd < 0 ? _lt(cc, 0.12) : _dk(cc, 0.12)); ctx.fill(); ctx.strokeStyle = 'rgba(20,14,12,0.75)'; ctx.lineWidth = 1.6; ctx.stroke(); }
        const e2 = svA(e, [0, 0.004, 0.012]); if (saPath(ctx, C, [e, e2, svA(e2, svK(up, hgt - 0.006)), svA(e, svK(up, hgt))])) { ctx.fillStyle = '#f2ecdc'; ctx.fill(); } }
    // a title block and a stripe on the right cover
    { const e = edge(1), m = svM(c0, e, 0.5), a = svA(svM(c0, e, 0.2), svK(up, 0.16)), b = svA(svM(c0, e, 0.8), svK(up, 0.16)), d = svA(svM(c0, e, 0.8), svK(up, 0.12)), f = svA(svM(c0, e, 0.2), svK(up, 0.12));
      if (saPath(ctx, C, [a, b, d, f])) { ctx.fillStyle = 'rgba(245,236,214,0.8)'; ctx.fill(); } }
    // the spine
    { const a = saP(C, ...c0), b = saP(C, ...svA(c0, svK(up, hgt))); ctx.strokeStyle = col(_dk(cc, 0.45)); ctx.lineWidth = Math.max(2, C.f * 0.012 / a[2]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the fingers over each outer edge (four short pads, the index highest)
    const sk = P.skin; for (const sd of [-1, 1]) { const e = edge(sd), inw = svN(svS(c0, e));
        for (let k = 0; k < 4; k++) { const base = svA(e, svA(svK(up, 0.025 + k * 0.021), [0, 0, -0.004])), tip = svA(base, svK(inw, 0.026 - k * 0.003));
            const a = saP(C, ...base), b = saP(C, ...tip), w = C.f * (0.0165 - k * 0.0012) / Math.max(0.3, a[2]);
            ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(40,22,16,0.85)'; ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
            ctx.strokeStyle = col(sk.base); ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = col(sk.light, 0.5); ctx.lineWidth = w * 0.35; ctx.beginPath(); ctx.moveTo(a[0], a[1] - w * 0.18); ctx.lineTo(b[0], b[1] - w * 0.18); ctx.stroke(); } }
}
// the screen-space box that holds a student's whole group (for the clip and the scoped engine layers)
function sa2GroupBox(C, S) {
    const Zs = S.Zd + 0.42; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const X of [S.X - 0.66, S.X + 0.66]) for (const Y of [0, 1.5]) for (const Z of [S.Zd - 0.34, Zs + 0.36]) { const p = saP(C, X, Y, Z); if (p[2] < 0.1) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    return [x0 - 40, y0 - 40, x1 + 40, y1 + 40];
}
// run fn with the main ctx clipped to bb (scene coords) and the engine's full-frame scratch layers clipped to it too
// (a blur on a W x H layer costs ~30 ms; clipped to a student it costs ~0.2 ms). Restores the engine globals.
const SA2_LPOOL = {};
function sa2ClipLayer(key, w, h, d) {
    let c = SA2_LPOOL[key]; if (!c || c.width < w || c.height < h) { c = SA2_LPOOL[key] = mkCanvas(Math.max(w, c ? c.width : 0), Math.max(h, c ? c.height : 0)); c.getContext('2d').save(); }
    const x = c.getContext('2d'); x.restore(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.beginPath(); x.rect(d[0], d[1], d[2] - d[0], d[3] - d[1]); x.clip(); x.clearRect(0, 0, c.width, c.height); return c;
}
function sa2Scoped(ctx, bb, fn) {
    const T = ctx.getTransform(); let d = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) { const X = T.a * x + T.c * y + T.e, Y = T.b * x + T.d * y + T.f; d = [Math.min(d[0], X), Math.min(d[1], Y), Math.max(d[2], X), Math.max(d[3], Y)]; }
    d = [Math.max(0, Math.floor(d[0])), Math.max(0, Math.floor(d[1])), Math.min(W, Math.ceil(d[2])), Math.min(H, Math.ceil(d[3]))];
    if (d[2] <= d[0] || d[3] <= d[1]) return;
    const oP = pooled, oL = cv2Layer;
    pooled = (k, w, h) => (w >= W * 0.9 && h >= H * 0.9) ? sa2ClipLayer('p_' + k, w, h, d) : oP(k, w, h);
    cv2Layer = (P, keep) => { const k = 'L_' + (P.name || 'anon'); if (keep && SA2_LPOOL[k]) return SA2_LPOOL[k]; return sa2ClipLayer(k, W, H, d); };
    ctx.save(); ctx.beginPath(); ctx.rect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); ctx.clip();
    try { fn(); } finally { ctx.restore(); pooled = oP; cv2Layer = oL; }
}
function sa2DrawStudentGroup(ctx, C, S, t, Lt, o = {}) {
    const Zs = S.Zd + 0.42;
    if (S.empty) { sa2GroundShadows(ctx, C, S); saChair(ctx, C, S.X, Zs); saDesk(ctx, C, S.X, S.Zd); saDeskThings(ctx, C, S.X, S.Zd, 3, t, 77 + S.r * 4 + S.c); sa2DeskSun(ctx, C, S.X, S.Zd, o.sun ?? 1); return; }
    const st = sa2State(S, C, t, o), B = st.B, hp = saP(C, ...st.H); if (hp[2] < 0.15) return;
    const A = { hp, s: saScaleAt(C, ...st.H) }, arms = B.arms.map(arm => ({ arm, sol: sa2ArmSolve(C, S, st, A, arm) }));
    sa2GroundShadows(ctx, C, S); saChair(ctx, C, S.X, Zs);
    for (const q of arms) if (q.arm.under) sa2StuArm(ctx, C, S, st, A, q.arm, Lt, q.sol);
    const seat = saP(C, S.X, 0.47, Zs - 0.12);
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip(); hvFace(ctx, hp[0], hp[1], A.s, S.P, st.ex, Lt, t, { arms: false }); ctx.restore();
    A.layer = !!o.layer; sa2SunOn(ctx, C, S, st.H, A);
    if (B.props.phone) { const g = saP(C, ...svA(st.H, [0, -0.11, -0.09])), r = C.f * 0.13 / Math.max(0.3, g[2]); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, g[0], g[1], 1, r, [[0, 'rgba(150,190,255,0.55)'], [0.45, 'rgba(120,160,255,0.2)'], [1, 'rgba(120,160,255,0)']]); ctx.fillRect(g[0] - r, g[1] - r, r * 2, r * 2); ctx.restore(); }
    saStudentLegs(ctx, C, S, t);
    { const j = rngFrom(S.seed * 5); if (j() < 0.75) { const sd = j() < 0.5 ? -1 : 1; saFloorBag(ctx, C, S.X + sd * (0.44 + j() * 0.06), S.Zd + 0.05 + j() * 0.15, S.seed * 13); } }
    saDesk(ctx, C, S.X, S.Zd); saDeskThings(ctx, C, S.X, S.Zd, S.desk, t, S.seed); sa2DeskSun(ctx, C, S.X, S.Zd, o.sun ?? 1);
    if (B.props.phone) { const a = saP(C, S.X - 0.2, 0.746, S.Zd + 0.25), b = saP(C, S.X + 0.2, 0.746, S.Zd + 0.25); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(140,180,255,0.3)'; ctx.lineWidth = 3; ctx.filter = 'blur(3px)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
    // the arms' contact shadows on the desk top (forearms and hands that rest on it)
    for (const q of arms) { if (q.arm.under || q.sol.W[1] > 0.83) continue; const e = saP(C, q.sol.E[0], 0.746, q.sol.E[2]), w = saP(C, q.sol.W[0], 0.746, q.sol.W[2] + 0.01), r = C.f * 0.04 / Math.max(0.3, w[2]);
        ctx.save(); ctx.filter = `blur(${Math.max(2, r * 0.35)}px)`; ctx.strokeStyle = 'rgba(40,28,18,0.32)'; ctx.lineCap = 'round'; ctx.lineWidth = r * 1.3; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(w[0], w[1]); ctx.stroke(); ctx.restore(); }
    if (B.props.page) sa2Page(ctx, C, B.props.page);
    for (const q of arms.filter(q => !q.arm.under).sort((p, q) => (p.arm.cross || 0) - (q.arm.cross || 0))) { sa2StuArm(ctx, C, S, st, A, q.arm, Lt, q.sol); if (q.arm.pen || q.arm.tapPen != null) sa2Pen(ctx, C, S, q.sol, q.arm); }
    const over = arms.filter(q => !q.arm.under).map(q => q.arm.sd); if (over.length) cv2Caps(ctx, hp[0], hp[1], A.s, S.P, st.ex, Lt, t, {}, [...new Set(over)]);
    if (B.props.book) sa2Book(ctx, C, S, B.props.book, S.P);
    if (window.__SA2DBG) { ctx.save(); ctx.font = '800 26px Inter'; ctx.fillStyle = '#ff2'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; const l = `${S.r},${S.c} ${S.v2.act}`; ctx.strokeText(l, hp[0] - 40, hp[1] - 60); ctx.fillText(l, hp[0] - 40, hp[1] - 60); ctx.restore(); }
}
function sa2ClassPeople(ctx, C, t, Lt, o = {}) {
    const list = SA_CLASS.slice().sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of list) { const bb = sa2GroupBox(C, S); if (bb[2] < -50 || bb[0] > W + 50 || bb[3] < -50 || bb[1] > H + 50) continue;
        const b = o.dof ? o.dof(saToCam(C, S.X, 1.1, S.Zd + 0.3)[2]) : 0;
        if (b < 0.6) { sa2Scoped(ctx, bb, () => sa2DrawStudentGroup(ctx, C, S, t, Lt, o)); continue; }
        // depth of field: the group drawn into its own (clipped) layer and laid down blurred
        const T = ctx.getTransform(), L = sa2ClipLayer('dof', W, H, [0, 0, W, H]), x = L.getContext('2d'); x.setTransform(T);
        sa2Scoped(x, bb, () => sa2DrawStudentGroup(x, C, S, t, Lt, Object.assign({}, o, { layer: true })));
        let d = [1e9, 1e9, -1e9, -1e9]; for (const [px, py] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) { const X = T.a * px + T.c * py + T.e, Y = T.b * px + T.d * py + T.f; d = [Math.min(d[0], X), Math.min(d[1], Y), Math.max(d[2], X), Math.max(d[3], Y)]; }
        const m = b * 3; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(d[0] - m, d[1] - m, d[2] - d[0] + 2 * m, d[3] - d[1] + 2 * m); ctx.clip(); ctx.filter = `blur(${b}px)`; ctx.drawImage(L, 0, 0); ctx.restore(); }
}
function sa2Classroom(ctx, C, t, Lt, o = {}) {
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    if (o.bgBlur > 0.3) saBlurLayer(ctx, 'shell', o.bgBlur, x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#c8c0b0'; x.fillRect(0, 0, W, H); x.restore(); saClassShell(x, C, t, o); sa2RoomLight(x, C, t, o.sun ?? 1); });
    else { saClassShell(ctx, C, t, o); sa2RoomLight(ctx, C, t, o.sun ?? 1); }
    sa2ClassPeople(ctx, C, t, Lt, o);
    sa2Falloff(ctx, C, o.sun ?? 1);
    sa2SunAir(ctx, C, t, o.sun ?? 1);
    if (o.teacherDesk !== false) saBlurLayer(ctx, 'tdesk', o.deskBlur ?? 2.2, x => saTeacherDesk(x, C, t));
}
// ---------------------------------------------------------------- V2 light: one motivated key (the sun through the left windows)
// Patches of sun on the floor and on the desk tops in its path, the shafts in the air with dust turning in them, a
// cooler, darker back and door side, soft occlusion in the room's corners and under every chair, desk and shoe.
const SA2_SUN = svN([1.5, -0.6, -0.32]), SA2_WIN = [[1.2, 2.8], [3.4, 5.0], [5.6, 7.2]];
function sa2SunPatch(za, zb, y) {   // the sunlit quad on the plane at height y from one window (light enters between the sill and the blinds)
    const yb = 2.05 + 0.08 * Math.sin(za), q = (z, yw) => { const s = (yw - y) / -SA2_SUN[1]; return [SA_ROOM.x0 + SA2_SUN[0] * s, y, z + SA2_SUN[2] * s]; };
    return [q(za, yb), q(zb, yb), q(zb, 0.95), q(za, 0.95)];
}
function sa2Hull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); }
// the room before the people: sun on the floor, the back and the door side pressed down, occlusion along the edges
function sa2RoomLight(ctx, C, t, k = 1) {
    const R = SA_ROOM;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${Math.round(lerp(255, 214, k))},${Math.round(lerp(255, 206, k))},${Math.round(lerp(255, 204, k))},1)`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(7px)';
    for (const [za, zb] of SA2_WIN) if (saPath(ctx, C, sa2SunPatch(za, zb, 0.002))) { ctx.fillStyle = `rgba(255,200,130,${0.55 * k})`; ctx.fill(); }
    ctx.filter = 'none';
    for (const [za, zb] of SA2_WIN) { const p = saP(C, R.x0, 1.6, (za + zb) / 2); if (p[2] < 0.2) continue; const r = C.f * 1.25 / p[2]; ctx.fillStyle = rg(ctx, p[0], p[1], 1, r, [[0, `rgba(255,232,190,${0.32 * k})`], [0.45, `rgba(255,222,170,${0.13 * k})`], [1, 'rgba(255,222,170,0)']]); ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
    ctx.restore();
    // the back wall and the far ceiling: a cooler, darker zone (the sun does not reach); the door side darker too
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    if (saPath(ctx, C, [[R.x0, 0, R.z1 - 0.004], [R.x1, 0, R.z1 - 0.004], [R.x1, R.h, R.z1 - 0.004], [R.x0, R.h, R.z1 - 0.004]])) { const a = saP(C, 0, R.h, R.z1), b = saP(C, 0, 0, R.z1); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, 'rgba(150,150,172,1)'], [0.55, 'rgba(206,204,214,1)'], [1, 'rgba(176,172,186,1)']]); ctx.fill(); }
    if (saPath(ctx, C, [[R.x1 - 0.004, 0, R.z0], [R.x1 - 0.004, 0, R.z1], [R.x1 - 0.004, R.h, R.z1], [R.x1 - 0.004, R.h, R.z0]])) { ctx.fillStyle = 'rgba(176,176,198,1)'; ctx.fill(); }
    // the ceiling: lit only by bounce, warm and light over the window wall, falling to a cool grey over the door side
    // and toward the back (it was the biggest flat area of the frame)
    if (saPath(ctx, C, [[R.x0, R.h - 0.004, R.z0 + 0.01], [R.x1, R.h - 0.004, R.z0 + 0.01], [R.x1, R.h - 0.004, R.z1], [R.x0, R.h - 0.004, R.z1]])) {
        const zm = clamp(C.pos[2] + 3.5, 1.5, R.z1 - 0.5), a = saP(C, R.x0, R.h, zm), b = saP(C, R.x1, R.h, zm);
        if (a[2] > 0.1 && b[2] > 0.1) { ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(252,240,222,1)'], [0.45, 'rgba(206,200,204,1)'], [1, 'rgba(150,150,174,1)']]); ctx.fill(); }
        const c = saP(C, 0, R.h, R.z1); if (c[2] > 0.1) { ctx.fillStyle = rg(ctx, c[0], c[1], 10, C.f * 4.5 / c[2], [[0, 'rgba(170,170,190,1)'], [1, 'rgba(255,255,255,1)']]); ctx.fill(); } }
    ctx.restore();
    // the ceiling panels are on: a soft glow round each
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const x of [-1.5, 1.5]) for (let z = 1.0; z < R.z1 - 0.5; z += 1.8) { const p = saP(C, x, R.h - 0.01, z + 0.3); if (p[2] < 0.3) continue; const r = C.f * 0.95 / p[2];
        ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.45); ctx.fillStyle = rg(ctx, 0, 0, 1, r, [[0, `rgba(250,250,255,${0.3 * k})`], [0.5, `rgba(240,242,255,${0.1 * k})`], [1, 'rgba(240,242,255,0)']]); ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
    ctx.restore();
    // occlusion along the room's edges and corners (soft dark bands)
    const edge = (A, B, wm, a) => { const pa = saP(C, ...A), pb = saP(C, ...B); if (pa[2] < 0.2 || pb[2] < 0.2) return; const w = C.f * wm / Math.min(pa[2], pb[2]);
        ctx.save(); ctx.filter = `blur(${Math.max(6, w * 0.45)}px)`; ctx.strokeStyle = `rgba(28,24,40,${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); ctx.restore(); };
    edge([R.x0, 0.02, R.z1 - 0.05], [R.x1, 0.02, R.z1 - 0.05], 0.18, 0.28 * k); edge([R.x0 + 0.05, 0.02, R.z0 + 0.6], [R.x0 + 0.05, 0.02, R.z1], 0.16, 0.22 * k); edge([R.x1 - 0.05, 0.02, R.z0 + 0.6], [R.x1 - 0.05, 0.02, R.z1], 0.16, 0.26 * k);
    edge([R.x0 + 0.04, 0, R.z1 - 0.04], [R.x0 + 0.04, R.h, R.z1 - 0.04], 0.2, 0.22 * k); edge([R.x1 - 0.04, 0, R.z1 - 0.04], [R.x1 - 0.04, R.h, R.z1 - 0.04], 0.2, 0.3 * k);
    edge([R.x0, R.h - 0.03, R.z1 - 0.04], [R.x1, R.h - 0.03, R.z1 - 0.04], 0.14, 0.22 * k); edge([R.x1 - 0.04, R.h - 0.03, R.z0 + 0.5], [R.x1 - 0.04, R.h - 0.03, R.z1], 0.14, 0.2 * k);
    edge([R.x0, 0.96, R.z1 - 0.45], [R.x1, 0.96, R.z1 - 0.45], 0.06, 0.18 * k);   // under the cubbies' top
}
// the key's falloff: everything away from the window wall (the door side, the near right) a step darker and cooler
function sa2Falloff(ctx, C, k = 1) {
    const zm = clamp(C.pos[2] + 3.2, 1.5, SA_ROOM.z1 - 1), a = saP(C, SA_ROOM.x0, 1.3, zm), b = saP(C, SA_ROOM.x1, 1.3, zm); if (a[2] < 0.1 || b[2] < 0.1) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,255,255,1)'], [0.5, `rgba(${Math.round(lerp(255, 232, k))},${Math.round(lerp(255, 228, k))},${Math.round(lerp(255, 236, k))},1)`], [1, `rgba(${Math.round(lerp(255, 188, k))},${Math.round(lerp(255, 186, k))},${Math.round(lerp(255, 206, k))},1)`]]);
    ctx.fillRect(0, 0, W, H); ctx.restore();
}
// after the people: the shafts in the air (screen, soft) and the dust turning in them
function sa2SunAir(ctx, C, t, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [za, zb] of SA2_WIN) {
        const yb = 2.05 + 0.08 * Math.sin(za), W4 = [[SA_ROOM.x0, 0.95, za], [SA_ROOM.x0, 0.95, zb], [SA_ROOM.x0, yb, za], [SA_ROOM.x0, yb, zb]], F4 = sa2SunPatch(za, zb, 0.0);
        const pts = W4.concat(F4).map(p => saP(C, ...p)); if (pts.some(p => p[2] < 0.15)) continue;
        const hull = sa2Hull(pts.map(p => [p[0], p[1]])), wc = saP(C, SA_ROOM.x0, (0.95 + yb) / 2, (za + zb) / 2), fc = saP(C, ...svM(F4[0], F4[2], 0.5));
        ctx.beginPath(); hull.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, wc[0], wc[1], fc[0], fc[1], [[0, `rgba(255,214,150,${0.1 * k})`], [0.55, `rgba(255,200,130,${0.05 * k})`], [1, `rgba(255,200,130,${0.02 * k})`]]); ctx.filter = 'blur(14px)'; ctx.fill();
        // the beams proper: one per pane (the mullion splits the window in two), each a sharper ribbon of light
        const nb = 4; for (let bI = 0; bI < nb; bI++) { const z0 = lerp(za, zb, (bI + 0.12) / nb), z1 = lerp(za, zb, (bI + 0.88) / nb), F = sa2SunPatch(z0, z1, 0.0), Wn = [[SA_ROOM.x0, 0.95, z0], [SA_ROOM.x0, 0.95, z1], [SA_ROOM.x0, yb, z0], [SA_ROOM.x0, yb, z1]];
            const bp = Wn.concat(F).map(p => saP(C, ...p)); if (bp.some(p => p[2] < 0.15)) continue; const hb = sa2Hull(bp.map(p => [p[0], p[1]]));
            ctx.beginPath(); hb.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
            const fl = 0.85 + 0.15 * Math.sin(t * 0.9 + bI * 1.7 + za);   // the air moving in the beam
            ctx.fillStyle = lg(ctx, wc[0], wc[1], fc[0], fc[1], [[0, `rgba(255,222,165,${0.08 * k * fl})`], [0.3, `rgba(255,210,145,${0.1 * k * fl})`], [0.7, `rgba(255,206,140,${0.06 * k * fl})`], [1, 'rgba(255,200,130,0)']]); ctx.filter = 'blur(5px)'; ctx.fill(); }
        ctx.filter = 'none'; ctx.globalCompositeOperation = 'screen';
        // dust motes in the beam: seeded positions along the rays, drifting and turning slowly
        const r = rngFrom(Math.floor(za * 100) + 7); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 70; i++) { const zw = lerp(za, zb, r()), yw = lerp(0.95, yb, r()), s = r() * (yw - 0.1) / -SA2_SUN[1], ph = r() * 6.28, sp = 0.15 + r() * 0.25;
            const p = [SA_ROOM.x0 + SA2_SUN[0] * s + 0.05 * Math.sin(t * sp + ph), yw + SA2_SUN[1] * s + 0.04 * Math.sin(t * sp * 0.7 + ph * 2) + 0.02 * t * (r() - 0.5), zw + SA2_SUN[2] * s + 0.05 * Math.cos(t * sp * 0.8 + ph)];
            const q = saP(C, ...p); if (q[2] < 0.3 || q[0] < -10 || q[0] > W + 10 || q[1] < -10 || q[1] > H + 10) continue;
            const sz = clamp(C.f * 0.0028 / q[2], 0.7, 3.2), tw = 0.45 + 0.55 * Math.sin(t * (1.5 + r() * 2) + ph);
            ctx.fillStyle = `rgba(255,236,200,${0.55 * k * tw})`; ctx.beginPath(); ctx.arc(q[0], q[1], sz, 0, TAU); ctx.fill(); }
        ctx.globalCompositeOperation = 'screen';
    }
    ctx.restore();
}
// per group: the sun on a desk top (clipped to it), the chair's and the shoes' contact shadows
function sa2DeskSun(ctx, C, X, Zd, k = 1) {
    const y = 0.7465; ctx.save(); if (!saPath(ctx, C, [[X - 0.33, y, Zd - 0.25], [X + 0.33, y, Zd - 0.25], [X + 0.33, y, Zd + 0.25], [X - 0.33, y, Zd + 0.25]])) { ctx.restore(); return; }
    ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(3px)';
    for (const [za, zb] of SA2_WIN) if (saPath(ctx, C, sa2SunPatch(za, zb, y))) { ctx.fillStyle = `rgba(255,214,150,${0.42 * k})`; ctx.fill(); }
    ctx.restore();
}
function sa2SunAt(P) {   // 0..1: how much of the sun a point receives through the windows (soft edges)
    const sx = (P[0] - SA_ROOM.x0) / SA2_SUN[0]; if (sx <= 0) return 0; const y = P[1] - SA2_SUN[1] * sx, z = P[2] - SA2_SUN[2] * sx;
    let k = 0; for (const [za, zb] of SA2_WIN) { const yb = 2.05 + 0.08 * Math.sin(za); k = Math.max(k, smooth(clamp((y - 0.9) / 0.12)) * smooth(clamp((yb - y) / 0.12)) * smooth(clamp((z - za) / 0.15)) * smooth(clamp((zb - z) / 0.15))); }
    return k;
}
function sa2SunOn(ctx, C, S, H, A) {   // a warm wash over a sunlit student's head and shoulders, from the window side
    const k = Math.max(sa2SunAt(H), 0.7 * sa2SunAt([H[0], H[1] - 0.25, H[2]])); if (k < 0.02) return;
    const p = A.hp, r = A.s * 520, lp = saP(C, ...svA(H, svK(SA2_SUN, -0.35)));
    ctx.save(); ctx.globalCompositeOperation = A.layer ? 'source-atop' : 'screen'; ctx.fillStyle = rg(ctx, lerp(p[0], lp[0], 0.6), lerp(p[1], lp[1], 0.3), r * 0.1, r * 1.3, [[0, `rgba(255,206,140,${0.24 * k})`], [0.6, `rgba(255,196,120,${0.09 * k})`], [1, 'rgba(255,196,120,0)']]);
    ctx.fillRect(p[0] - r * 1.6, p[1] - r * 1.2, r * 3.2, r * 2.6); ctx.restore();
}
function sa2GroundShadows(ctx, C, S) {
    const Zs = S.Zd + 0.42;
    if (saPath(ctx, C, [[S.X - 0.25, 0.002, Zs - 0.24], [S.X + 0.25, 0.002, Zs - 0.24], [S.X + 0.25, 0.002, Zs + 0.26], [S.X - 0.25, 0.002, Zs + 0.26]])) { ctx.save(); ctx.fillStyle = 'rgba(30,26,22,0.2)'; ctx.filter = 'blur(6px)'; ctx.fill(); ctx.restore(); }
    if (S.empty) return; const j = rngFrom(S.seed * 11); j(); j(); const spread = 0.06 + j() * 0.05;
    for (const sd of [-1, 1]) { const az = S.Zd + 0.1 + (sd > 0 ? 0.04 : 0), p = saP(C, S.X + sd * spread, 0.0, az - 0.07); if (p[2] < 0.2) continue; const r = C.f * 0.07 / p[2]; saContactShadow(ctx, p[0], p[1], r, r * 0.3, 0.32, Math.max(2, r * 0.15)); }
}
