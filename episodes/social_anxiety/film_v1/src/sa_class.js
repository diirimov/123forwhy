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
        if (i !== 5) { const p = saP(C, x + 0.24, 0.42, Z - 0.44), s = C.f / p[2]; ctx.fillStyle = bc; ctx.beginPath(); ctx.roundRect(p[0] - 0.17 * s, p[1] - 0.3 * s, 0.34 * s, 0.6 * s, 0.07 * s); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(p[0] - 0.12 * s, p[1], 0.24 * s, 0.16 * s); } }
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
    if (za > 3 && za < 3.6) { const p = saP(C, SA_ROOM.x0 + 0.12, 0.95, (za + zb) / 2), s = C.f / p[2]; ctx.fillStyle = '#b8603e'; ctx.fillRect(p[0] - 0.08 * s, p[1] - 0.14 * s, 0.16 * s, 0.14 * s);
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
    if (kind === 1) { const p = saP(C, X - 0.25, h, Zd - 0.05), s = C.f / p[2]; ctx.fillStyle = lg(ctx, p[0] - 0.035 * s, 0, p[0] + 0.035 * s, 0, [[0, '#7ab0c8'], [0.4, '#d8f0f8'], [1, '#5a8aa0']]); ctx.beginPath(); ctx.roundRect(p[0] - 0.035 * s, p[1] - 0.22 * s, 0.07 * s, 0.22 * s, 0.015 * s); ctx.fill(); ctx.fillStyle = '#2a3a4a'; ctx.fillRect(p[0] - 0.03 * s, p[1] - 0.25 * s, 0.06 * s, 0.035 * s); }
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
