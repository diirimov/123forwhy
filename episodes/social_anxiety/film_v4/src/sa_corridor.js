// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the school corridor (shots 10-12, and later the reality cut). A real 3D set seen
// through saCam: lockers on the left wall (banks broken by classroom doors, a noticeboard and a water fountain),
// windows with radiators and a bench on the right wall, a trophy case, double doors and an EXIT sign closing the far
// end, a stairwell window and a vending machine closing the near end. People stand and walk in it as whole figures
// (cvFig2) with their own life: blinks, breath, talk, glances, phones, books, locker doors.
// Coordinates: x across (-1.55 left wall .. +1.55 right wall), y up, z along the corridor (metres).
// ============================================================================
'use strict';
const SA_COR = { x0: -1.55, x1: 1.55, z0: -7.2, z1: 24, h: 2.85 };
const LT_SA_COR = { x: 0.55, key: '#fff2e2', amb: '#3a3e4e', rim: '#fff0d8', rimK: 0.9, k: 1 };      // looking +z: the windows on screen right
const LT_SA_COR_B = { x: -0.55, key: '#fff2e2', amb: '#3a3e4e', rim: '#fff0d8', rimK: 0.9, k: 1 };    // looking -z: the windows on screen left
// an affine patch on a plane: 1 unit = 1 mm from the origin o along u (1 m, "right") and v (1 m, "down")
function saAff(ctx, C, o, u, v) {
    const p0 = saP(C, o[0], o[1], o[2]), p1 = saP(C, o[0] + u[0], o[1] + u[1], o[2] + u[2]), p2 = saP(C, o[0] + v[0], o[1] + v[1], o[2] + v[2]);
    if (p0[2] < 0.15 || p1[2] < 0.15 || p2[2] < 0.15) return false;
    ctx.transform((p1[0] - p0[0]) / 1000, (p1[1] - p0[1]) / 1000, (p2[0] - p0[0]) / 1000, (p2[1] - p0[1]) / 1000, p0[0], p0[1]); return true;
}
// the plane basis of each wall: (origin at a point, "right" along the wall as a viewer facing it reads, "down")
function saWallUV(side) { return side < 0 ? { u: [0, 0, 1], v: [0, -1, 0] } : { u: [0, 0, -1], v: [0, -1, 0] }; }
// ---------------------------------------------------------------- the shell: floor, ceiling, walls, both ends
function saCorShell(ctx, C, t) {
    const R = SA_COR;
    // the floor: warm grey vinyl in 0.6 m tiles, a darker border along each wall, the light panels and the windows
    // reflected as soft pools
    saFill(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]], '#bdb6aa');
    ctx.save(); if (saPath(ctx, C, [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]])) { ctx.clip();
        for (const sd of [-1, 1]) { const xa = sd < 0 ? R.x0 : R.x1 - 0.3, xb = xa + 0.3; saFill(ctx, C, [[xa, 0.001, R.z0], [xb, 0.001, R.z0], [xb, 0.001, R.z1], [xa, 0.001, R.z1]], '#8e877a'); }
        // a checker of slightly different tiles (vinyl batches) then the seams
        { const r = rngFrom(901); for (let z = R.z0; z < R.z1; z += 0.6) for (let x = R.x0 + 0.3; x < R.x1 - 0.3 - 1e-6; x += 0.6) { const k = r(); if (k < 0.3) saFill(ctx, C, [[x, 0.002, z], [x + 0.6, 0.002, z], [x + 0.6, 0.002, z + 0.6], [x, 0.002, z + 0.6]], k < 0.15 ? 'rgba(255,250,240,0.07)' : 'rgba(60,50,40,0.05)'); } }
        ctx.strokeStyle = 'rgba(70,64,56,0.22)'; ctx.lineWidth = 1.2;
        for (let x = R.x0 + 0.3; x <= R.x1 - 0.3 + 1e-6; x += 0.6) { const a = saP(C, x, 0, Math.max(R.z0, C.pos[2] + 0.2)), b = saP(C, x, 0, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        for (let z = R.z0; z <= R.z1; z += 0.6) { if (Math.abs(z - C.pos[2]) < 0.25) continue; const a = saP(C, R.x0, 0, z), b = saP(C, R.x1, 0, z); if (a[2] > 0.1 && b[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        // reflections: the ceiling panels (long soft pools down the middle), the windows (bright slants by the right wall)
        ctx.globalCompositeOperation = 'screen';
        for (let z = R.z0 + 1.2; z < R.z1; z += 2.4) { const p = saP(C, 0, 0, z + 0.3); if (p[2] > 0.2) { const w = 700 / p[2], h = 120 / p[2]; ctx.fillStyle = rg(ctx, p[0], p[1], 1, w, [[0, 'rgba(255,255,248,0.16)'], [1, 'rgba(255,255,248,0)']]); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, h / w); ctx.beginPath(); ctx.arc(0, 0, w, 0, TAU); ctx.fill(); ctx.restore(); } }
        for (const [za, zb] of SA_COR_WIN) { const pts = [[R.x1 - 0.05, 0.003, za + 0.3], [R.x1 - 0.05, 0.003, zb + 0.3], [R.x1 - 1.3, 0.003, zb + 1.2], [R.x1 - 1.3, 0.003, za + 1.2]]; if (saPath(ctx, C, pts)) { const a = saP(C, R.x1, 0, za), b = saP(C, R.x1 - 1.3, 0, za); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,236,200,0.26)'], [1, 'rgba(255,236,200,0)']]); ctx.fill(); } }
        ctx.globalCompositeOperation = 'source-over';
    } ctx.restore();
    // the ceiling: tiles, a central run of light panels, sprinkler heads and smoke detectors
    saFill(ctx, C, [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]], '#e7e4dc');
    ctx.save(); if (saPath(ctx, C, [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]])) { ctx.clip(); ctx.strokeStyle = 'rgba(120,116,108,0.3)'; ctx.lineWidth = 1.2;
        for (let x = R.x0 + 0.35; x < R.x1; x += 0.6) { const a = saP(C, x, R.h, Math.max(R.z0, C.pos[2] + 0.2)), b = saP(C, x, R.h, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        for (let z = R.z0; z <= R.z1; z += 0.6) { const a = saP(C, R.x0, R.h, z), b = saP(C, R.x1, R.h, z); if (a[2] > 0.1 && b[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        for (let z = R.z0 + 1.2; z < R.z1; z += 2.4) { const q = [[-0.3, R.h - 0.004, z], [0.3, R.h - 0.004, z], [0.3, R.h - 0.004, z + 1.2], [-0.3, R.h - 0.004, z + 1.2]]; if (saPath(ctx, C, q)) { ctx.fillStyle = '#fdfcf6'; ctx.fill(); ctx.strokeStyle = 'rgba(150,146,138,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(); const p = saP(C, 0, R.h, z + 0.6); if (p[2] > 0.2) { ctx.fillStyle = rg(ctx, p[0], p[1], 1, 500 / p[2], [[0, 'rgba(255,255,250,0.35)'], [1, 'rgba(255,255,250,0)']]); ctx.fillRect(p[0] - 500 / p[2], p[1] - 500 / p[2], 1000 / p[2], 1000 / p[2]); } }
        }
    } ctx.restore();
    // the walls: painted block (a cream upper, a sage-grey dado below a rail); the windows and the doors cut in later
    for (const sd of [-1, 1]) { const x = sd < 0 ? R.x0 : R.x1;
        saFill(ctx, C, [[x, 0, R.z0], [x, 0, R.z1], [x, R.h, R.z1], [x, R.h, R.z0]], sd < 0 ? '#e2d9c6' : '#ded4c0');
        saFill(ctx, C, [[x, 0, R.z0], [x, 0, R.z1], [x, 1.0, R.z1], [x, 1.0, R.z0]], sd < 0 ? '#9fb0a8' : '#a3b4ac');
        saFill(ctx, C, [[x - sd * 0.01, 1.0, R.z0], [x - sd * 0.01, 1.0, R.z1], [x - sd * 0.01, 1.05, R.z1], [x - sd * 0.01, 1.05, R.z0]], '#8a6c4c');
        saFill(ctx, C, [[x - sd * 0.01, 0, R.z0], [x - sd * 0.01, 0, R.z1], [x - sd * 0.01, 0.1, R.z1], [x - sd * 0.01, 0.1, R.z0]], '#4a4a4e');   // the skirting
        // the block courses (faint), so the walls read as a school's painted blockwork
        ctx.save(); if (saPath(ctx, C, [[x, 1.05, R.z0], [x, 1.05, R.z1], [x, R.h, R.z1], [x, R.h, R.z0]])) { ctx.clip(); ctx.strokeStyle = 'rgba(120,108,90,0.12)'; ctx.lineWidth = 1;
            for (let y = 1.25; y < R.h; y += 0.2) { const a = saP(C, x, y, Math.max(R.z0, C.pos[2] + 0.3)), b = saP(C, x, y, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } }
        ctx.restore(); }
    saCorEndFar(ctx, C, t); saCorEndNear(ctx, C, t);
}
// the far end (z1): double doors with glass onto a bright stair hall, an EXIT sign, a clock, a banner
function saCorEndFar(ctx, C, t) {
    const R = SA_COR, Z = R.z1;
    saFill(ctx, C, [[R.x0, 0, Z], [R.x1, 0, Z], [R.x1, R.h, Z], [R.x0, R.h, Z]], '#e0d6c2');
    saFill(ctx, C, [[R.x0, 0, Z - 0.005], [R.x1, 0, Z - 0.005], [R.x1, 1.0, Z - 0.005], [R.x0, 1.0, Z - 0.005]], '#a0b2a9');
    // the frame and the two leaves, each with a tall glass panel; behind: a lit hall, a window, a stair rail
    const dx0 = -0.85, dx1 = 0.85, dh = 2.2;
    saFill(ctx, C, [[dx0 - 0.08, 0, Z - 0.01], [dx1 + 0.08, 0, Z - 0.01], [dx1 + 0.08, dh + 0.08, Z - 0.01], [dx0 - 0.08, dh + 0.08, Z - 0.01]], '#6a7078');
    for (const [a, b] of [[dx0, 0], [0, dx1]]) {
        saFill(ctx, C, [[a + 0.01, 0, Z - 0.02], [b - 0.01, 0, Z - 0.02], [b - 0.01, dh, Z - 0.02], [a + 0.01, dh, Z - 0.02]], '#8a6a48');
        const g = [[a + 0.16, 0.95, Z - 0.025], [b - 0.16, 0.95, Z - 0.025], [b - 0.16, 1.95, Z - 0.025], [a + 0.16, 1.95, Z - 0.025]];
        if (saPath(ctx, C, g)) { const p0 = saP(C, a, 1.95, Z), p1 = saP(C, a, 0.95, Z); ctx.fillStyle = lg(ctx, 0, p0[1], 0, p1[1], [[0, '#f4f6f2'], [0.55, '#e2e6e0'], [1, '#c8c4b4']]); ctx.fill();
            ctx.save(); ctx.clip(); const q = saP(C, (a + b) / 2, 1.3, Z + 3); ctx.strokeStyle = 'rgba(80,84,90,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0] - 200, q[1] + 40); ctx.lineTo(q[0] + 200, q[1] - 60); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 2; ctx.stroke(); }
        const pb = [[a + 0.12, 1.02, Z - 0.03], [b - 0.12, 1.02, Z - 0.03], [b - 0.12, 1.06, Z - 0.03], [a + 0.12, 1.06, Z - 0.03]]; saFill(ctx, C, pb, '#b8bcc0');   // the push bar
    }
    // the EXIT sign (lit green), a wall clock, a banner across the top
    { const q = [[-0.22, 2.36, Z - 0.03], [0.22, 2.36, Z - 0.03], [0.22, 2.5, Z - 0.03], [-0.22, 2.5, Z - 0.03]]; if (saPath(ctx, C, q)) { ctx.fillStyle = '#1f9a5a'; ctx.fill(); ctx.save(); if (saAff(ctx, C, [-0.2, 2.48, Z - 0.035], [1, 0, 0], [0, -1, 0])) { ctx.fillStyle = '#eafff0'; ctx.font = '800 100px Inter'; ctx.textAlign = 'left'; ctx.fillText('EXIT', 40, 110); } ctx.restore(); const p = saP(C, 0, 2.43, Z); if (p[2] > 0.2) { ctx.fillStyle = rg(ctx, p[0], p[1], 1, 300 / p[2], [[0, 'rgba(80,255,150,0.18)'], [1, 'rgba(80,255,150,0)']]); ctx.fillRect(p[0] - 300 / p[2], p[1] - 300 / p[2], 600 / p[2], 600 / p[2]); } } }
    { const p = saP(C, 1.15, 2.35, Z - 0.03); if (p[2] > 0.2) { const r = 150 / p[2]; ctx.fillStyle = '#f6f4ee'; ellipse(ctx, p[0], p[1], r, r); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = Math.max(1, 14 / p[2]); ctx.stroke(); ctx.lineWidth = Math.max(1, 10 / p[2]); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + r * 0.55 * Math.sin(-0.9), p[1] - r * 0.55 * Math.cos(-0.9)); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + r * 0.8 * Math.sin(2.1), p[1] - r * 0.8 * Math.cos(2.1)); ctx.stroke(); } }
    { const q = [[-1.4, 2.56, Z - 0.03], [-0.5, 2.56, Z - 0.03], [-0.5, 2.78, Z - 0.03], [-1.4, 2.78, Z - 0.03]]; if (saPath(ctx, C, q)) { ctx.fillStyle = '#2f4f7a'; ctx.fill(); ctx.save(); if (saAff(ctx, C, [-1.38, 2.76, Z - 0.035], [1, 0, 0], [0, -1, 0])) { ctx.fillStyle = '#f4d47a'; ctx.font = '900 118px Inter'; ctx.fillText('GO HAWKS', 40, 160); } ctx.restore(); } }
}
// the near end (z0): a stairwell opening with a tall window, a handrail, a vending machine with a lit front
function saCorEndNear(ctx, C, t) {
    const R = SA_COR, Z = R.z0;
    if (C.pos[2] < Z + 0.5) return;
    saFill(ctx, C, [[R.x0, 0, Z], [R.x1, 0, Z], [R.x1, R.h, Z], [R.x0, R.h, Z]], '#ded4c0');
    saFill(ctx, C, [[R.x0, 0, Z + 0.005], [R.x1, 0, Z + 0.005], [R.x1, 1.0, Z + 0.005], [R.x0, 1.0, Z + 0.005]], '#a0b2a9');
    // the stairwell opening (x 0.1 .. 1.5) with its tall window: sky, the top of a tree, the gym roof opposite
    const o = [[0.15, 0, Z + 0.01], [1.5, 0, Z + 0.01], [1.5, 2.6, Z + 0.01], [0.15, 2.6, Z + 0.01]];
    if (saPath(ctx, C, o)) { ctx.fillStyle = '#cfcabd'; ctx.fill(); ctx.save(); ctx.clip();
        const w = [[0.35, 0.9, Z + 0.012], [1.35, 0.9, Z + 0.012], [1.35, 2.5, Z + 0.012], [0.35, 2.5, Z + 0.012]];
        if (saPath(ctx, C, w)) { const a = saP(C, 0.5, 2.5, Z), b = saP(C, 0.5, 0.9, Z); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#a8c8e8'], [0.6, '#dfe9ee'], [1, '#f2ead8']]); ctx.fill(); ctx.save(); ctx.clip();
            const tr = saP(C, 1.0, 1.4, Z), rr = 420 / Math.max(0.3, tr[2]); ctx.fillStyle = '#7a9a6a'; for (let k = 0; k < 7; k++) { ellipse(ctx, tr[0] + Math.cos(k * 1.7) * rr * 0.6, tr[1] + Math.sin(k * 2.3) * rr * 0.3, rr * 0.45, rr * 0.35); ctx.fill(); }
            const g = saP(C, 0.35, 1.15, Z); ctx.fillStyle = '#b8aa96'; ctx.fillRect(g[0] - 2000, g[1], 4000, 2000); ctx.restore();
            ctx.strokeStyle = '#d8dcdc'; ctx.lineWidth = 4; ctx.stroke(); const m = saP(C, 0.85, 0.9, Z), n = saP(C, 0.85, 2.5, Z); ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(n[0], n[1]); ctx.stroke(); }
        // the handrail going down
        ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 5; const h0 = saP(C, 0.2, 0.95, Z + 0.3), h1 = saP(C, 1.45, 0.55, Z + 0.3); ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke();
        ctx.restore(); }
    // the vending machine against the end wall, left of the opening (its lit front faces +z)
    saBox(ctx, C, -1.35, -0.45, 0, 1.85, Z + 0.02, Z + 0.8, '#2a2e3a');
    const f = [[-1.3, 0.12, Z + 0.81], [-0.5, 0.12, Z + 0.81], [-0.5, 1.8, Z + 0.81], [-1.3, 1.8, Z + 0.81]];
    if (saPath(ctx, C, f)) { ctx.fillStyle = '#c83a36'; ctx.fill(); }
    const gl = [[-1.25, 0.7, Z + 0.812], [-0.75, 0.7, Z + 0.812], [-0.75, 1.75, Z + 0.812], [-1.25, 1.75, Z + 0.812]];
    if (saPath(ctx, C, gl)) { ctx.fillStyle = '#eaf0f2'; ctx.fill(); ctx.save(); ctx.clip(); const cols = ['#3a7ac8', '#f0b030', '#4ab060', '#e85a40', '#8a4ac0', '#f0e8d0'];
        for (let row = 0; row < 5; row++) for (let k = 0; k < 5; k++) { const p = saP(C, -1.2 + k * 0.1, 0.78 + row * 0.2, Z + 0.79); if (p[2] < 0.2) continue; ctx.fillStyle = cols[(row * 3 + k) % 6]; ctx.fillRect(p[0] - 18 / p[2], p[1] - 70 / p[2], 36 / p[2], 70 / p[2]); }
        ctx.restore(); }
}
// the window bays on the right wall (z ranges) and what is outside them
const SA_COR_WIN = [[-6.0, -3.6], [-2.6, -0.2], [0.8, 3.2], [4.2, 6.6], [7.6, 10.0]];
function saCorWindows(ctx, C, t) {
    const R = SA_COR, x = R.x1;
    for (const [za, zb] of SA_COR_WIN) {
        const g = [[x - 0.005, 1.1, za], [x - 0.005, 1.1, zb], [x - 0.005, 2.45, zb], [x - 0.005, 2.45, za]];
        if (saPath(ctx, C, g)) { const a = saP(C, x, 2.45, (za + zb) / 2), b = saP(C, x, 1.1, (za + zb) / 2);
            ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#9fc4e6'], [0.55, '#d6e6ee'], [1, '#eee6d2']]); ctx.fill(); ctx.save(); ctx.clip();
            // outside: the opposite wing (brick with windows), a tree, the sky
            const w0 = saP(C, x + 8, 1.0, za), w1 = saP(C, x + 8, 6, zb);
            if (w0[2] > 0.2) { const p0 = saP(C, x + 8, 0, za - 4), p1 = saP(C, x + 8, 0, zb + 4), q0 = saP(C, x + 8, 5.5, za - 4), q1 = saP(C, x + 8, 5.5, zb + 4);
                ctx.fillStyle = '#b07a5a'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q0[0], q0[1]); ctx.fill();
                for (let zz = za - 3.6; zz < zb + 3.6; zz += 1.6) for (const yy of [1.2, 3.4]) { const pts = [[x + 7.99, yy, zz], [x + 7.99, yy, zz + 0.9], [x + 7.99, yy + 1.3, zz + 0.9], [x + 7.99, yy + 1.3, zz]]; saFill(ctx, C, pts, '#6a8aa8'); } }
            const tr = saP(C, x + 4, 3.2, (za + zb) / 2 + 0.5); if (tr[2] > 0.2) { const rr = 1700 / tr[2]; ctx.fillStyle = '#6a8a54'; for (let k = 0; k < 9; k++) { ellipse(ctx, tr[0] + Math.cos(k * 2.2) * rr * 0.5, tr[1] + Math.sin(k * 1.3) * rr * 0.35, rr * 0.38, rr * 0.3); ctx.fill(); } ctx.fillStyle = '#88a86a'; for (let k = 0; k < 5; k++) { ellipse(ctx, tr[0] - rr * 0.1 + Math.cos(k * 1.9) * rr * 0.4, tr[1] - rr * 0.2 + Math.sin(k * 2.9) * rr * 0.2, rr * 0.25, rr * 0.18); ctx.fill(); } }
            ctx.restore();
            // the frame: white aluminium, a transom and mullions, the deep sill
            ctx.strokeStyle = '#eceeee'; ctx.lineWidth = Math.max(2, 4); ctx.stroke();
            for (const u of [0.5]) { const m0 = saP(C, x - 0.01, 1.1, lerp(za, zb, u)), m1 = saP(C, x - 0.01, 2.45, lerp(za, zb, u)); ctx.lineWidth = Math.max(2, 30 / Math.max(0.3, m0[2])); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke(); }
            { const m0 = saP(C, x - 0.01, 2.05, za), m1 = saP(C, x - 0.01, 2.05, zb); ctx.lineWidth = Math.max(2, 24 / Math.max(0.3, m0[2])); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke(); }
        }
        saBox(ctx, C, x - 0.2, x, 1.04, 1.1, za - 0.05, zb + 0.05, '#d8d6ce');   // the sill
        // the radiator under it: a white panel with vertical fins and a pipe
        const rd = [[x - 0.09, 0.2, za + 0.2], [x - 0.09, 0.2, zb - 0.2], [x - 0.09, 0.82, zb - 0.2], [x - 0.09, 0.82, za + 0.2]];
        if (saPath(ctx, C, rd)) { ctx.fillStyle = '#e8e6e0'; ctx.fill(); ctx.strokeStyle = 'rgba(90,90,90,0.4)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(120,118,112,0.35)';
            for (let z = za + 0.25; z < zb - 0.2; z += 0.07) { const a = saP(C, x - 0.09, 0.22, z), b = saP(C, x - 0.09, 0.8, z); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } ctx.restore(); }
    }
}
// a bank of lockers on one wall: side -1 the left wall, +1 the right; tiers 1 or 2; col the paint
const SA_LOCKCOL = ['#4f7e8c', '#4a7688', '#55808e'];
function saLockers(ctx, C, side, za, zb, o = {}) {
    const R = SA_COR, xw = side < 0 ? R.x0 : R.x1, xf = xw - side * 0.42, y0 = 0.12, y1 = 1.86, w = 0.38, col0 = o.col || SA_LOCKCOL[0], tiers = o.tiers || 1, seed = o.seed || 1;
    const r = rngFrom(seed * 31 + 7), pz = C.pos[2];
    // the end panel facing the camera, the plinth, the top cap
    const endZ = pz < za ? za : (pz > zb ? zb : null);
    if (endZ !== null) saFill(ctx, C, [[xw, 0, endZ], [xf, 0, endZ], [xf, y1 + 0.06, endZ], [xw, y1 + 0.12, endZ]], col(_dk(col0, 0.25)));
    saFill(ctx, C, [[xf, 0, za], [xf, 0, zb], [xf, y0, zb], [xf, y0, za]], '#2e3236');
    saFill(ctx, C, [[xf, y1, za], [xf, y1, zb], [xf, y1 + 0.06, zb], [xf, y1 + 0.06, za]], col(_dk(col0, 0.12)));
    if (C.pos[1] > y1 + 0.06) saFill(ctx, C, [[xf, y1 + 0.06, za], [xf, y1 + 0.06, zb], [xw, y1 + 0.12, zb], [xw, y1 + 0.12, za]], col(_lt(col0, 0.1)));
    const n = Math.max(1, Math.round((zb - za) / w)), dw = (zb - za) / n;
    for (let i = 0; i < n; i++) {
        const z0 = za + i * dw, z1 = z0 + dw, rr = rngFrom(seed * 977 + i * 13);
        for (let k = 0; k < tiers; k++) {
            const ya = tiers === 1 ? y0 : (k === 0 ? y0 : (y0 + y1) / 2), yb = tiers === 1 ? y1 : (k === 0 ? (y0 + y1) / 2 : y1);
            const open = o.open && o.open.i === i && o.open.k === k ? o.open.a : 0;
            const tone = (rr() - 0.5) * 0.06, dc = tone > 0 ? _lt(col0, tone) : _dk(col0, -tone);
            const q = [[xf, ya + 0.006, z0 + 0.006], [xf, ya + 0.006, z1 - 0.006], [xf, yb - 0.006, z1 - 0.006], [xf, yb - 0.006, z0 + 0.006]];
            if (open > 0) {   // the inside: dark, a shelf, a hanging jacket, books; the door swung out toward the corridor
                saFill(ctx, C, q, '#20262a'); saFill(ctx, C, [[xf + side * 0.0, yb - 0.32, z0 + 0.01], [xf, yb - 0.32, z1 - 0.01], [xw, yb - 0.32, z1 - 0.01], [xw, yb - 0.32, z0 + 0.01]], '#3a4248');
                saFill(ctx, C, [[xf - side * 0.05, yb - 0.6, z0 + 0.06], [xf - side * 0.05, yb - 0.6, z0 + 0.2], [xf - side * 0.05, ya + 0.3, z0 + 0.2], [xf - side * 0.05, ya + 0.35, z0 + 0.06]], '#8a3a3a');
                saFill(ctx, C, [[xf - side * 0.1, yb - 0.31, z0 + 0.22], [xf - side * 0.1, yb - 0.31, z1 - 0.04], [xf - side * 0.1, yb - 0.08, z1 - 0.04], [xf - side * 0.1, yb - 0.1, z0 + 0.22]], '#d8c8a0');
                const hz = z0 + 0.006, L = dw - 0.012, an = open * 1.7, P = (u, y) => [xf - side * Math.sin(an) * L * u, y, hz + Math.cos(an) * L * u];
                saFill(ctx, C, [P(0, ya + 0.006), P(1, ya + 0.006), P(1, yb - 0.006), P(0, yb - 0.006)], col(_dk(dc, 0.1)));
                continue;
            }
            if (saPath(ctx, C, q)) { const a = saP(C, xf, (ya + yb) / 2, z0), b = saP(C, xf, (ya + yb) / 2, z1); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col(_lt(dc, 0.06))], [1, col(_dk(dc, 0.08))]]); ctx.fill(); ctx.strokeStyle = 'rgba(16,24,28,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); }
            // vents (slots at the top and bottom), the latch, a number plate; some have a padlock, stickers, a scuff
            const { u, v } = saWallUV(side), org = side < 0 ? [xf - 0.001 * side, yb - 0.006, z0 + 0.006] : [xf - 0.001 * side, yb - 0.006, z1 - 0.006];
            const fw = (dw - 0.012) * 1000, fh = (yb - ya - 0.012) * 1000;
            ctx.save(); if (saAff(ctx, C, org, u, v)) {
                ctx.fillStyle = 'rgba(14,22,26,0.6)'; for (const vy of [60, fh - 150]) for (let s5 = 0; s5 < 5; s5++) { ctx.beginPath(); ctx.roundRect(fw * 0.22, vy + s5 * 18, fw * 0.56, 8, 4); ctx.fill(); }
                const ly = Math.min(fh * 0.45, 520); ctx.fillStyle = '#c4ccd0'; ctx.beginPath(); ctx.roundRect(fw - 70, ly - 60, 26, 140, 8); ctx.fill(); ctx.fillStyle = 'rgba(10,14,16,0.5)'; ctx.fillRect(fw - 64, ly - 40, 14, 100);
                if (rr() < 0.35) { ctx.fillStyle = ['#c8a040', '#2a2a2e', '#c83a36', '#3a6ac8'][Math.floor(rr() * 4)]; ctx.beginPath(); ctx.roundRect(fw - 92, ly + 50, 58, 64, 10); ctx.fill(); ctx.strokeStyle = '#b8bcc0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(fw - 63, ly + 50, 18, Math.PI, 0); ctx.stroke(); }
                ctx.fillStyle = '#eeeeea'; ctx.fillRect(fw * 0.3, 190, fw * 0.4, 60); ctx.fillStyle = '#2a2a2e'; ctx.font = '700 46px Inter'; ctx.textAlign = 'center'; ctx.fillText(String(100 + seed * 40 + i * tiers + k), fw * 0.5, 237);
                if (rr() < 0.22) { const sx = 60 + rr() * (fw - 160), sy = 320 + rr() * (fh * 0.5); ctx.fillStyle = ['#f2c063', '#e85a8a', '#ffffff', '#7ac8a0', '#f08a40'][Math.floor(rr() * 5)]; if (rr() < 0.5) { ctx.beginPath(); ctx.arc(sx, sy, 40, 0, TAU); ctx.fill(); } else { ctx.save(); ctx.translate(sx, sy); ctx.rotate(rr() - 0.5); ctx.fillRect(-50, -30, 100, 60); ctx.restore(); } }
                if (rr() < 0.15) { ctx.strokeStyle = 'rgba(30,40,44,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); const sx = 80 + rr() * 150; ctx.moveTo(sx, fh - 400); ctx.quadraticCurveTo(sx + 40, fh - 360, sx + 90, fh - 380); ctx.stroke(); }
            } ctx.restore();
        }
    }
    // a soft light gradient along the bank (the windows opposite), the shadow where the bank meets the floor
    const sh = [[xf - side * 0.001, 0.12, za], [xf - side * 0.001, 0.12, zb], [xf - side * 0.001, 0.5, zb], [xf - side * 0.001, 0.5, za]];
    if (saPath(ctx, C, sh)) { const a = saP(C, xf, 0.12, (za + zb) / 2), b = saP(C, xf, 0.5, (za + zb) / 2); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, 'rgba(10,16,20,0.25)'], [1, 'rgba(10,16,20,0)']]); ctx.fill(); }
}
// a classroom door set into a wall: the frame, the leaf, a vision panel with the lit room behind, a number sign
function saCorDoor(ctx, C, side, za, label) {
    const R = SA_COR, x = side < 0 ? R.x0 : R.x1, zb = za + 1.0, h = 2.1, i = -side * 0.006;
    saFill(ctx, C, [[x + i, 0, za - 0.07], [x + i, 0, zb + 0.07], [x + i, h + 0.07, zb + 0.07], [x + i, h + 0.07, za - 0.07]], '#6a7078');
    const leaf = [[x + 2 * i, 0, za], [x + 2 * i, 0, zb], [x + 2 * i, h, zb], [x + 2 * i, h, za]];
    if (saPath(ctx, C, leaf)) { const a = saP(C, x, 1, za), b = saP(C, x, 1, zb); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#b48858'], [1, '#9a7046']]); ctx.fill(); ctx.strokeStyle = 'rgba(40,24,10,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    const zp = side < 0 ? [zb - 0.36, zb - 0.14] : [za + 0.14, za + 0.36];
    const vp = [[x + 3 * i, 1.2, zp[0]], [x + 3 * i, 1.2, zp[1]], [x + 3 * i, 1.9, zp[1]], [x + 3 * i, 1.9, zp[0]]];
    if (saPath(ctx, C, vp)) { const a = saP(C, x, 1.9, zp[0]), b = saP(C, x, 1.2, zp[0]); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#f2eee0'], [0.6, '#d8cdb4'], [1, '#a89a80']]); ctx.fill(); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.clip(); const m = saP(C, x, 1.45, (zp[0] + zp[1]) / 2); if (m[2] > 0.2) { const r = 70 / m[2]; ctx.fillStyle = 'rgba(80,60,50,0.55)'; ellipse(ctx, m[0] - r, m[1], r * 0.6, r * 0.7); ctx.fill(); ellipse(ctx, m[0] + r * 1.2, m[1] + r * 0.2, r * 0.6, r * 0.7); ctx.fill(); } ctx.restore(); }
    const hz = side < 0 ? za + 0.08 : zb - 0.08; const hd = saP(C, x + 3 * i, 1.0, hz); if (hd[2] > 0.2) { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = Math.max(2, 22 / hd[2]); ctx.lineCap = 'round'; const e = saP(C, x + 8 * i, 1.0, hz + (side < 0 ? 0.12 : -0.12)); ctx.beginPath(); ctx.moveTo(hd[0], hd[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); }
    const { u, v } = saWallUV(side), sz = side < 0 ? za + 0.25 : zb - 0.25; ctx.save(); if (saAff(ctx, C, [x + 2 * i, 2.42, sz], u, v)) { ctx.fillStyle = '#2a3a5a'; ctx.beginPath(); ctx.roundRect(0, 0, 500, 160, 20); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ctx.font = '800 110px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, 250, 120); } ctx.restore();
}
// the noticeboard: cork in an aluminium frame, notices pinned at angles, two headline posters
function saCorNotice(ctx, C, side, za, zb) {
    const R = SA_COR, x = (side < 0 ? R.x0 : R.x1) - side * 0.01, y0 = 1.05, y1 = 2.15;
    const q = [[x, y0, za], [x, y0, zb], [x, y1, zb], [x, y1, za]];
    if (!saPath(ctx, C, q)) return; ctx.fillStyle = '#b88a58'; ctx.fill(); ctx.strokeStyle = '#b8bcc0'; ctx.lineWidth = 4; ctx.stroke();
    const { u, v } = saWallUV(side), W0 = (zb - za) * 1000, H0 = (y1 - y0) * 1000, org = side < 0 ? [x, y1, za] : [x, y1, zb];
    ctx.save(); if (saAff(ctx, C, org, u, v)) {
        const r = rngFrom(707); ctx.fillStyle = 'rgba(80,50,20,0.25)'; for (let k = 0; k < 400; k++) ctx.fillRect(r() * W0, r() * H0, 6, 6);
        const notes = [[60, 60, 380, 500, '#f6f2e8', 'SCIENCE FAIR', '#2a5a9a'], [480, 90, 300, 380, '#f8e27a', 'CHESS CLUB', '#2a2a2e'], [840, 50, 420, 300, '#f6f2e8', 'AUDITIONS', '#c83a36'], [860, 420, 330, 420, '#9ad0e8', 'LOST & FOUND', '#1a3a5a'], [440, 520, 360, 470, '#f4b8c8', 'BAKE SALE', '#8a2a4a'], [70, 620, 330, 400, '#f6f2e8', 'TIMETABLE', '#3a3a3e'], [1260, 120, 360, 500, '#c8e6b0', 'ECO CLUB', '#2a5a2a'], [1250, 660, 380, 380, '#f6f2e8', 'MATHS HELP', '#5a3a8a']];
        for (const [nx, ny, nw, nh, c0, title, tc] of notes) { if (nx + nw > W0 - 20) continue; ctx.save(); ctx.translate(nx + nw / 2, ny + nh / 2); ctx.rotate((r() - 0.5) * 0.08);
            ctx.fillStyle = 'rgba(40,24,10,0.25)'; ctx.fillRect(-nw / 2 + 10, -nh / 2 + 14, nw, nh); ctx.fillStyle = c0; ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
            ctx.fillStyle = tc; ctx.font = `900 ${Math.min(64, nw / 6)}px Inter`; ctx.textAlign = 'center'; ctx.fillText(title, 0, -nh / 2 + 90);
            ctx.fillStyle = 'rgba(40,40,44,0.35)'; for (let l = 0; l < 7; l++) { const lw = nw * (0.5 + r() * 0.3); if (-nh / 2 + 140 + l * 42 > nh / 2 - 30) break; ctx.fillRect(-lw / 2, -nh / 2 + 140 + l * 42, lw, 14); }
            ctx.fillStyle = ['#c83a36', '#3a6ac8', '#f0c030'][Math.floor(r() * 3)]; ctx.beginPath(); ctx.arc(0, -nh / 2 + 24, 14, 0, TAU); ctx.fill(); ctx.restore(); }
    } ctx.restore();
}
// a stainless water fountain and a red fire extinguisher on its bracket
function saCorFountain(ctx, C, side, z) {
    const R = SA_COR, x = side < 0 ? R.x0 : R.x1;
    saBox(ctx, C, side < 0 ? x : x - 0.34, side < 0 ? x + 0.34 : x, 0.75, 0.95, z, z + 0.45, '#a8b0b4');
    saFill(ctx, C, [[x - side * 0.34, 0.95, z + 0.05], [x - side * 0.34, 0.95, z + 0.4], [x - side * 0.05, 0.95, z + 0.4], [x - side * 0.05, 0.95, z + 0.05]], '#c8ced2');
}
function saCorExting(ctx, C, side, z) {
    const R = SA_COR, x = (side < 0 ? R.x0 : R.x1) - side * 0.1, p = saP(C, x, 0.85, z), q = saP(C, x, 1.35, z); if (p[2] < 0.2) return;
    const w = 90 / p[2]; ctx.fillStyle = lg(ctx, p[0] - w, 0, p[0] + w, 0, [[0, '#8a1a18'], [0.4, '#d83a30'], [1, '#7a1614']]); ctx.beginPath(); ctx.roundRect(p[0] - w, q[1], 2 * w, p[1] - q[1], w * 0.8); ctx.fill();
    ctx.fillStyle = '#2a2a2e'; ctx.fillRect(p[0] - w * 0.4, q[1] - w * 0.8, w * 0.8, w * 0.8); ctx.fillStyle = '#f4f0e6'; ctx.fillRect(p[0] - w * 0.6, lerp(q[1], p[1], 0.35), w * 1.2, w * 1.2);
}
// the trophy case: a glass cabinet with gold cups and a pennant
function saCorTrophy(ctx, C, side, za, zb) {
    const R = SA_COR, x = side < 0 ? R.x0 : R.x1, xf = x - side * 0.4;
    saBox(ctx, C, Math.min(x, xf), Math.max(x, xf), 0, 0.9, za, zb, '#6a4a30');
    const g = [[xf, 0.9, za], [xf, 0.9, zb], [xf, 2.1, zb], [xf, 2.1, za]];
    if (saPath(ctx, C, g)) { ctx.fillStyle = '#2a2420'; ctx.fill(); ctx.save(); ctx.clip();
        for (const y of [0.92, 1.32, 1.72]) { saFill(ctx, C, [[xf, y, za], [xf, y, zb], [x, y, zb], [x, y, za]], '#4a3a2a');
            for (let k = 0; k < 6; k++) { const z = lerp(za + 0.15, zb - 0.15, k / 5), p = saP(C, x - side * 0.2, y, z); if (p[2] < 0.2) continue; const hh = (k % 2 ? 260 : 340) / p[2], w = 70 / p[2];
                ctx.fillStyle = lg(ctx, p[0] - w, 0, p[0] + w, 0, [[0, '#8a6a20'], [0.4, '#f8d870'], [1, '#7a5a18']]); ctx.beginPath(); ctx.moveTo(p[0] - w * 0.4, p[1]); ctx.lineTo(p[0] + w * 0.4, p[1]); ctx.lineTo(p[0] + w * 0.25, p[1] - hh * 0.4); ctx.lineTo(p[0] + w, p[1] - hh * 0.6); ctx.lineTo(p[0] + w * 0.9, p[1] - hh); ctx.lineTo(p[0] - w * 0.9, p[1] - hh); ctx.lineTo(p[0] - w, p[1] - hh * 0.6); ctx.lineTo(p[0] - w * 0.25, p[1] - hh * 0.4); ctx.closePath(); ctx.fill(); } }
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; const a = saP(C, xf, 2.1, za), b = saP(C, xf, 0.9, zb); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * 0.3, a[1]); ctx.lineTo(b[0] - (b[0] - a[0]) * 0.5, b[1]); ctx.lineTo(b[0] - (b[0] - a[0]) * 0.8, b[1]); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.stroke(); }
}
// a bench under a window
function saCorBench(ctx, C, side, za, zb) {
    const R = SA_COR, x = side < 0 ? R.x0 : R.x1, xf = x - side * 0.4;
    for (const z of [za + 0.1, zb - 0.1]) saBox(ctx, C, Math.min(x - side * 0.05, xf + side * 0.04), Math.max(x - side * 0.05, xf + side * 0.04), 0, 0.42, z - 0.03, z + 0.03, '#3a3e44');
    saBox(ctx, C, Math.min(x - side * 0.02, xf), Math.max(x - side * 0.02, xf), 0.42, 0.47, za, zb, '#a07a50');
}
// a hanging sign across the corridor
function saCorSign(ctx, C, z, text) {
    const R = SA_COR, q = [[-0.7, 2.45, z], [0.7, 2.45, z], [0.7, 2.68, z], [-0.7, 2.68, z]];
    for (const x of [-0.6, 0.6]) { const a = saP(C, x, 2.68, z), b = saP(C, x, R.h, z); if (a[2] > 0.2) { ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    if (saPath(ctx, C, q)) { ctx.fillStyle = '#2a3a5a'; ctx.fill(); ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); const fwd = C.pos[2] < z; if (saAff(ctx, C, fwd ? [-0.68, 2.65, z] : [0.68, 2.65, z], fwd ? [1, 0, 0] : [-1, 0, 0], [0, -1, 0])) { ctx.fillStyle = '#f4f0e6'; ctx.font = '800 120px Inter'; ctx.textAlign = 'center'; ctx.fillText(text, 680, 150); } ctx.restore(); }
}
// the whole set (without people)
function saCorridor(ctx, C, t, o = {}) {
    const R = SA_COR;
    saCorShell(ctx, C, t);
    saCorWindows(ctx, C, t);
    // the left wall: lockers, doors, the noticeboard, the fountain, an extinguisher
    saLockers(ctx, C, -1, -7.0, -3.0, { seed: 1, tiers: 2, col: SA_LOCKCOL[1] });
    saCorDoor(ctx, C, -1, -2.7, 'B10');
    saLockers(ctx, C, -1, -1.5, 4.6, { seed: 2, open: o.openA, col: SA_LOCKCOL[0] });
    saCorDoor(ctx, C, -1, 4.9, 'B12');
    saLockers(ctx, C, -1, 6.2, 9.2, { seed: 3, tiers: 2, open: o.openB, col: SA_LOCKCOL[2] });
    saCorNotice(ctx, C, -1, 9.4, 11.3);
    saCorFountain(ctx, C, -1, 11.5); saCorExting(ctx, C, -1, 12.25);
    saLockers(ctx, C, -1, 12.6, 18.0, { seed: 4, col: SA_LOCKCOL[0] });
    saCorDoor(ctx, C, -1, 18.3, 'B14');
    saLockers(ctx, C, -1, 19.6, 23.9, { seed: 5, tiers: 2, col: SA_LOCKCOL[1] });
    // the right wall: windows (drawn), a bench, the trophy case, a door, lockers to the end
    saCorBench(ctx, C, 1, 8.0, 9.6); saCorBench(ctx, C, 1, -2.2, -0.8);
    saCorExting(ctx, C, 1, 3.7);
    saCorTrophy(ctx, C, 1, 11.0, 13.2);
    saCorDoor(ctx, C, 1, 14.0, 'B13');
    saLockers(ctx, C, 1, 15.4, 23.9, { seed: 6, tiers: 2, col: SA_LOCKCOL[2] });
    saCorSign(ctx, C, 6.0, 'LIBRARY  ·  GYM'); saCorSign(ctx, C, -3.8, 'SCIENCE  ·  B10–B16');
}
// ---------------------------------------------------------------- people
// a person standing (or walking) as a whole figure in the set: feet on the floor at (X, Z), heading hd (world, the
// way the body faces), eyes at o.eyeY; ex the face; o.armsFn(hp, s, e) -> arms; o.fo extra cvFig2 options; o.pack
function saFigAt(ctx, C, X, Z, hd, P, ex, Lt, t, o = {}) {
    const ft = saP(C, X, 0, Z), ey = saP(C, X, o.eyeY ?? (P.female ? 1.53 : 1.6), Z); if (ft[2] < 0.25) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(hd - hc) * 0.85;
    const e = Object.assign({}, ex); e.yaw = clamp(rel * (o.headK ?? 1) + (ex.yaw || 0), -0.5, 0.5);
    const fo = Object.assign({ bodyYaw: clamp(rel * 0.9 + (ex.bodyYaw || 0), -0.6, 0.6), weight: 0.5, legs: { L: { th: 0.02, kn: 0.04, fd: -0.35 }, R: { th: -0.04, kn: 0.1, fd: 0.4 } } }, o.fo || {}, { ex: e });
    const S = cvFig2Solve(P, fo), low = S.low, s = o.s || (ft[1] - ey[1]) / low;
    const fx = o.anchor ? o.anchor[0] : ft[0], fy = o.anchor ? o.anchor[1] : ft[1], hp = [fx, fy - low * s];
    e.bodyYaw = S.by;
    if (o.armsFn) { const a = o.armsFn(hp, s, e); if (a) fo.arms = a; }
    if (o.pack) saPackTop(ctx, hp[0], hp[1], s, P, e, Lt, { kind: S.G.kind });
    const out = {}; fo.out = out; cvFig2(ctx, fx, fy, s, P, fo, Lt, t);
    if (o.pack) saStraps(ctx, hp[0], hp[1], s, P, e, Lt, t, Object.assign({ kind: S.G.kind }, o.straps || {}));
    if (o.after) o.after(hp, s, e, out);
    return { s, e, hp, out, fo, G: S.G };
}
// a front-view walk cycle (toward the lens): legs, hip sway, bob; the step lands on the kicks (every beat)
function saWalkLegs(t, t0, o = {}) {
    const T = 2 * BM.beat, ph = (((t - t0) / T) % 1 + 1) % 1, L = {}, amp = o.amp ?? 1;
    for (const [nm, off] of [['L', 0], ['R', 0.5]]) {
        const p = (ph + off) % 1;   // 0 contact .. 0.5 the other foot lands .. 1
        let th, kn, fa;
        if (p < 0.5) { const u = p / 0.5; th = lerp(0.18, -0.22, u); kn = 0.05 + 0.08 * Math.sin(u * Math.PI); fa = u > 0.7 ? (u - 0.7) * 1.4 : -0.15 * (1 - u * 3) * (u < 0.33 ? 1 : 0); }
        else { const u = (p - 0.5) / 0.5; th = lerp(-0.22, 0.18, easeInOut(u, 2)); kn = 0.75 * Math.sin(u * Math.PI); fa = lerp(0.42, -0.15, u); }
        L[nm] = { th: th * amp, kn: kn * amp, fa: fa * amp, fd: (nm === 'L' ? -1 : 1) * 0.22, ab: 0.03 };
    }
    const stance = ph < 0.5 ? 'L' : 'R', mid = Math.sin((ph % 0.5) / 0.5 * Math.PI);
    return { legs: L, weight: (stance === 'L' ? -1 : 1) * 0.55 * amp, bob: mid, ph, stance };
}
// background people: their own seeds, clothes, stations and business. role decides the arms and the face
const SA_COR_CAST = (() => {
    const mk = (seed, female, over) => saStudent(seed, { female, over: Object.assign({ legs: pickArr(SA_LEGCOL, seed), shoeCol: pickArr(['#ecebe6', '#2a2a2e', '#8a6a48', '#c8c8cc', '#e8e2d6'], seed * 3) }, over || {}) });
    function pickArr(a, k) { return a[((k * 7919) >>> 0) % a.length]; }
    return {
        // the two girls (they laugh in shot 11): Zoe with dark curls and a mustard cardigan, Lily with a long auburn
        // ponytail and a lilac top, holding her phone
        zoe: mk(4101, true, { name: 'Zoe', hair: 'curls', hairCol: '#1e120c', skin: TT_SKIN.s4, top: 'cardigan', knit: '#c89a44', tee: '#efe6d6', hoop: true, iris: '#3a2010', w: 0.9, jawW: 0.84, lipT: 1.15 }),
        lily: mk(4102, true, { name: 'Lily', hair: 'pony', hairCol: '#8a4a26', skin: TT_SKIN.p4, top: 'top', topCol: '#b8a0d0', hoodCol: '#b8a0d0', freckles: 0.45, iris: '#4e7896', w: 0.86, jawW: 0.8, glasses: undefined }),
        b1: mk(4201, false, { hair: 'quiff', top: 'hoodie', hoodCol: '#2a2a32' }),
        b2: mk(4202, false, { hair: 'buzz', top: 'tee', topCol: '#c83a36', hoodCol: '#c83a36', skin: TT_SKIN.s6 }),
        g3: mk(4203, true, { hair: 'bob', top: 'shirt', shirtCol: '#3a6a4a' }),
        b4: mk(4204, false, { hair: 'sidesweep', top: 'shirt', shirtCol: '#9ab4d4', glasses: 'wire' }),
        g5: mk(4205, true, { hair: 'bun', top: 'hoodie', hoodCol: '#e0c8d8', skin: TT_SKIN.s2 }),
        b6: mk(4206, false, { hair: 'curls', top: 'cardigan', knit: '#5a6a3a', tee: '#efe6d6', skin: TT_SKIN.s5 }),
        g7: mk(4207, true, { hair: 'long', top: 'tee', topCol: '#2a2a32', hoodCol: '#2a2a32', hairCol: '#c09a6a' }),
        b8: mk(4208, false, { hair: 'messy', top: 'hoodie', hoodCol: '#6a3a5a' }),
        g9: mk(4209, true, { hair: 'long', top: 'cardigan', knit: '#384050', tee: '#e8e2d6', hairCol: '#120c0a', skin: TT_SKIN.s3 }),
        b10: mk(4210, false, { hair: 'sidesweep', top: 'tee', topCol: '#f0eadc', hoodCol: '#f0eadc', skin: TT_SKIN.s3 }),
        teach: mk(4301, true, { name: 'Ms Hale', hair: 'bob', hairCol: '#6a5a4a', age: 0.42, top: 'cardigan', knit: '#7a3a3a', tee: '#efe6d6', glasses: 'wire', w: 0.94 }),
        g11: mk(4211, true, { hair: 'pony', top: 'hoodie', hoodCol: '#3a6a9a', hairCol: '#2e1c12' }),
        b12: mk(4212, false, { hair: 'buzz', top: 'shirt', shirtCol: '#5a5a62', skin: TT_SKIN.s4 }),
    };
})();
// the life of a background face: seeded blinks every 2.5-4.5 s, breath, small head turns; talk if talking
function saLife(seed, t, o = {}) {
    const r = rngFrom(seed * 131 + 3), per = 2.5 + r() * 2, off = r() * per, u = ((t + off) % per) / 0.16, bl = u < 1 ? Math.sin(u * Math.PI) : 0;
    const e = { blink: bl, breath: 0.5 * Math.sin(t * (1.6 + r() * 0.6) + r() * 6), lookX: 0.15 * Math.sin(Math.floor((t + off) / 1.3) * 2.7 + seed) };
    if (o.talk) { const v = Math.max(0, Math.sin(t * 11 + seed) * 0.5 + Math.sin(t * 7.3 + seed * 2) * 0.5); e.jaw = 0.22 * v; e.talk = 0.6 * v; e.shut = v > 0.1 ? 0 : 1; e.browUp = 0.2 * Math.max(0, Math.sin(t * 2.1 + seed)); }
    if (o.listen) { e.smile = 0.25 + 0.1 * Math.sin(t * 0.9 + seed); e.pitch = 0.05 * Math.sin(t * 3.1 + seed); e.cheek = 0.12; }
    if (o.laugh) { const b = Math.abs(Math.sin(t * Math.PI / BM.s16)); e.smile = 0.9; e.cheek = 0.75; e.squint = 0.45; e.jaw = 0.28 + 0.22 * b; e.talk = 0.2; e.shut = 0; e.browUp = 0.25; e.shoulders = 0.25 * b; }
    if (o.phone) { e.lookY = 0.75; e.pitch = 0.3; e.lookX = 0; }
    return e;
}
// arm sets, in the face frame of the figure (hp, s)
const SA_ARMS = {
    hang: (sw = 0) => (hp, s) => ({ L: { swing: sw }, R: { swing: -sw } }),
    pockets: () => (hp, s) => ({ L: { w: [hp[0] - 150 * s, hp[1] + 1020 * s], elbow: [hp[0] - 330 * s, hp[1] + 760 * s], noHand: true }, R: { w: [hp[0] + 150 * s, hp[1] + 1020 * s], elbow: [hp[0] + 330 * s, hp[1] + 760 * s], noHand: true } }),
    books: () => (hp, s) => ({ L: { w: [hp[0] + 120 * s, hp[1] + 640 * s], elbow: [hp[0] - 260 * s, hp[1] + 900 * s], hand: { pose: 'cup', roll: 0.8 } }, R: { w: [hp[0] + 270 * s, hp[1] + 900 * s], hand: { pose: 'relaxed', roll: 1.2 } } }),
    phone: () => (hp, s) => ({ L: { w: [hp[0] - 50 * s, hp[1] + 760 * s], elbow: [hp[0] - 270 * s, hp[1] + 900 * s], hand: { pose: 'hold', roll: 0.7 }, handRot: 0.3 }, R: { w: [hp[0] + 50 * s, hp[1] + 760 * s], elbow: [hp[0] + 270 * s, hp[1] + 900 * s], hand: { pose: 'hold', roll: 0.7 }, handRot: -0.3 } }),
    strap: (sd = 1) => (hp, s) => ({ [sd < 0 ? 'L' : 'R']: { w: [hp[0] + sd * 160 * s, hp[1] + 560 * s], elbow: [hp[0] + sd * 300 * s, hp[1] + 860 * s], hand: { pose: 'fist', roll: 0.8 }, handRot: sd * 0.2 }, [sd < 0 ? 'R' : 'L']: { swing: 0 } }),
    crossed: () => (hp, s) => ({ L: { w: [hp[0] + 170 * s, hp[1] + 700 * s], elbow: [hp[0] - 290 * s, hp[1] + 780 * s], hand: { pose: 'relaxed', roll: 1.0 }, handRot: Math.PI / 2 + 0.2 }, R: { w: [hp[0] - 160 * s, hp[1] + 660 * s], elbow: [hp[0] + 290 * s, hp[1] + 740 * s], hand: { pose: 'relaxed', roll: 1.0 }, handRot: -Math.PI / 2 - 0.2 } }),
    gesture: (t, seed) => (hp, s) => { const g = Math.sin(t * 3 + seed) * 0.5 + 0.5; return { R: { w: [hp[0] + (220 + 60 * g) * s, hp[1] + (700 - 120 * g) * s], elbow: [hp[0] + 330 * s, hp[1] + 900 * s], hand: { pose: 'open', roll: 0.6 }, handRot: -0.5 }, L: { swing: 0 } }; },
};
// a phone held in the hands (a small slab with a case, its screen glow toward the holder)
function saPhoneAt(ctx, x, y, s, rot, caseCol, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = caseCol || '#2a2a32'; ctx.beginPath(); ctx.roundRect(-75, -150, 150, 300, 26); ctx.fill(); ctx.strokeStyle = 'rgba(10,10,14,0.7)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(10,10,14,0.85)'; ctx.beginPath(); ctx.roundRect(-55, -132, 46, 60, 12); ctx.fill(); ctx.fillStyle = '#4a4e58'; ellipse(ctx, -42, -116, 10, 10); ctx.fill(); ellipse(ctx, -22, -92, 10, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(-70, -145, 50, 290, 20); ctx.fill(); ctx.restore();
}
