// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2, section B (5.455 – 9.091): Norrmalmstorg in the morning, then the bank hall.
// Written after the V1 review ("several pedestrians resemble stiff mannequins… reduce excessive foreground blur…
// the woman carrying the handbag moves too mechanically… make the bank feel alive and occupied"):
//   S04 (5.455 – 7.273) the square: people walking at their own speeds and cadences (ss_walk.js: planted feet, weight
//       transfer, pelvis twist, counter-swinging arms, hair lag, a pendulum handbag), standing people with their own
//       small business (a reader turning his page, two neighbours talking, a man at the kiosk), period traffic as
//       projected solids with turning wheels in both lanes (right-hand since 1967), a cyclist, the bus, pigeons that
//       lift off, lindens whose layered crowns move in the breeze, shop fronts with blade signs and window displays.
//       Nothing is blurred: the near walkers are sharp and come toward the lens diagonally.
//   S05 (7.273 – 9.091) the hall: the woman in the mustard knit walks in from the doors to the queue (stepping on the
//       kicks, her bag swinging from her hand); the tellers work (counting, stamping, a call on the rotary phone with
//       its cord, typing), customers shift their weight, read, write a slip, a man leaves with his briefcase; green
//       desk lamps, telephones, ledgers and the wall clock behind the counter.
// All names here start with sB (other section files are written in parallel).
// ============================================================================
'use strict';
ssSection(5.4545, 9.0909, 'B');
// ---------------------------------------------------------------- shared helpers
// the morning sun from the east (screen right), low and a little behind the lens
function sBShade(c, n, k = 1) { const L = Math.hypot(...n) || 1, nx = n[0] / L, ny = n[1] / L, nz = n[2] / L;
    const sun = clamp(nx * 0.7 + ny * 0.45 - nz * 0.3), amb = 0.62 + 0.25 * ny;
    return col(mix(mix(c, '#2a2a3c', (1 - amb) * 0.7 * k), '#ffe6b8', sun * 0.24)); }
function sBBox(ctx, C, o, Vt, c, glass) {
    const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], out = [];
    for (let i = 0; i < 6; i++) { const P = F[i].map(j => Vt[j]), v = cvVisible(C, o, P); if (!v.vis) continue;
        const pts = cvFacePts(C, o, P); cvPoly(ctx, pts); ctx.fillStyle = (glass && glass(F[i], v.n, i)) || sBShade(c, v.n); ctx.fill(); out.push({ f: F[i], P, pts, n: v.n, i }); }
    return out;
}
// a 1970s Swedish-looking saloon (generic, no badges): long flat bonnet and boot, an upright glasshouse, chrome
// bumpers and trim, rectangular lamps; a projected solid, so it reads from any angle as it passes. o: { X, Z, dir
// (+1 drives toward +X), col, dist (metres driven: the wheels turn), estate, seed }
function sBCar70(ctx, C, o) {
    const O = Object.assign({ ax: 'x' }, o), c = o.col || '#c8782a', L = o.estate ? 4.75 : 4.65, hw = 0.87, hl = L / 2, dist = o.dist || 0, R = 0.32;
    const bob = 0.012 * Math.sin(dist * 2.1 + (o.seed || 0)) + 0.006 * Math.sin(dist * 5.3);   // the suspension over the asphalt
    { const pts = [cvVW(O, -hw - 0.12, 0, -hl - 0.1), cvVW(O, hw + 0.12, 0, -hl - 0.1), cvVW(O, hw + 0.12, 0, hl + 0.1), cvVW(O, -hw - 0.12, 0, hl + 0.1)].map(p => cvP(C, ...p));
      ctx.save(); ctx.filter = `blur(${Math.max(1, C.f * 0.1 / o.Z)}px)`; cvPoly(ctx, pts); ctx.fillStyle = 'rgba(20,16,24,0.5)'; ctx.fill(); ctx.restore(); }
    // the wheels on the side toward the lens: tyre, a chrome hubcap whose slots turn with the distance driven
    for (const sd of [-1, 1]) for (const w of [-hl + 0.98, hl - 1.05]) { const u = sd * (hw - 0.08), cen = cvVW(O, u, R, w), nrm = O.ax === 'x' ? [0, 0, -sd * (O.dir ?? 1)] : [sd * (O.dir ?? 1), 0, 0];
        const camv = [C.X - cen[0], C.Y - cen[1], -cen[2]]; if (nrm[0] * camv[0] + nrm[2] * camv[2] < 0) continue;
        const p = cvP(C, ...cen), pa = cvP(C, ...cvVW(O, u, R, w + R)), pb = cvP(C, ...cvVW(O, u, R * 2, w));
        ctx.save(); ctx.transform(pa[0] - p[0], pa[1] - p[1], pb[0] - p[0], pb[1] - p[1], p[0], p[1]);
        ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a2a2e'; ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, -0.6, -0.6, 0.6, 0.6, [[0, '#f2f4f6'], [0.5, '#9a9ea4'], [1, '#5a5e64']]); ctx.beginPath(); ctx.arc(0, 0, 0.62, 0, TAU); ctx.fill();
        const rot = -dist / R * (O.dir ?? 1);
        for (let g = 0; g < 3; g++) { ctx.strokeStyle = `rgba(40,42,46,${0.6 - g * 0.18})`; ctx.lineWidth = 0.1; for (let q = 0; q < 4; q++) { const a = rot + q / 4 * TAU - g * 0.14 * (O.dir ?? 1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2); ctx.lineTo(Math.cos(a) * 0.52, Math.sin(a) * 0.52); ctx.stroke(); } }
        ctx.fillStyle = '#d8dce0'; ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, TAU); ctx.fill(); ctx.restore(); }
    // the body: a box with the nose and tail drawn in a little, the glasshouse set back (a long bonnet)
    const h0 = 0.3 + bob, h1 = 0.84 + bob, h2 = 1.42 + bob;
    const body = [...cvRing(-hw, hw, h0, -hl, hl), ...cvRing(-hw + 0.02, hw - 0.02, h1, -hl + 0.06, hl - 0.1)];
    const bf = sBBox(ctx, C, O, body, c);
    const cw0 = o.estate ? -hl + 0.12 : -1.22, cw1 = 0.55, ct0 = o.estate ? -hl + 0.16 : -0.98, ct1 = 0.32;
    const cab = [...cvRing(-hw + 0.08, hw - 0.08, h1, cw0, cw1), ...cvRing(-hw + 0.2, hw - 0.2, h2, ct0, ct1)];
    const sky = SS_ST.sky, gl = (f, n, i) => { if (i === 1) return null; const up = n[1] / (Math.hypot(...n) || 1); return col(mix(mix('#24303c', sky[1], 0.22 + 0.4 * clamp(up)), '#ffe6b8', 0.05)); };
    const cf = sBBox(ctx, C, O, cab, c, gl);
    // pillars over the glass (A, B, C), the drip rail
    ctx.strokeStyle = sBShade(c, [0, 1, -0.3]); ctx.lineWidth = Math.max(1, C.f * 0.06 / o.Z); ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (const k of [0, 0.5, 1]) { const wa = lerp(cw0 + 0.05, cw1 - 0.02, k), wb = lerp(ct0, ct1, k), a = cvP(C, ...cvVW(O, sd * (hw - 0.09), h1, wa)), b = cvP(C, ...cvVW(O, sd * (hw - 0.21), h2, wb)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (const F_ of cf) { if (F_.i === 1) continue; ctx.save(); cvPoly(ctx, F_.pts); ctx.clip(); const p = F_.pts; ctx.strokeStyle = 'rgba(255,250,236,0.2)'; ctx.lineWidth = Math.max(1, C.f * 0.14 / o.Z); ctx.beginPath(); ctx.moveTo(lerp(p[0][0], p[1][0], 0.25), lerp(p[0][1], p[1][1], 0.25)); ctx.lineTo(lerp(p[3][0], p[2][0], 0.6), lerp(p[3][1], p[2][1], 0.6)); ctx.stroke(); ctx.restore(); }
    // chrome: the belt line along the sides, the bumpers at both ends (wrapping round the corners)
    const lw = Math.max(1, C.f * 0.03 / o.Z);
    for (const sd of [-1, 1]) { const a = cvP(C, ...cvVW(O, sd * (hw + 0.005), h1 - 0.06, -hl + 0.15)), b = cvP(C, ...cvVW(O, sd * (hw + 0.005), h1 - 0.06, hl - 0.2)); if (!cvVisible(C, O, [[sd * hw, h0, sd > 0 ? -hl : hl], [sd * hw, h0, sd > 0 ? hl : -hl], [sd * hw, h1, 0]]).vis) continue;
        ctx.strokeStyle = 'rgba(236,240,244,0.85)'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        const d0 = cvP(C, ...cvVW(O, sd * (hw + 0.005), h0 + 0.02, cw1 - 0.1)), d1 = cvP(C, ...cvVW(O, sd * (hw + 0.005), h1 - 0.02, cw1 - 0.1)), d2 = cvP(C, ...cvVW(O, sd * (hw + 0.005), h0 + 0.02, (cw0 + cw1) / 2 - 0.05)), d3 = cvP(C, ...cvVW(O, sd * (hw + 0.005), h1 - 0.02, (cw0 + cw1) / 2 - 0.05));
        ctx.strokeStyle = 'rgba(20,14,10,0.35)'; ctx.lineWidth = Math.max(1, lw * 0.6); ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.moveTo(d2[0], d2[1]); ctx.lineTo(d3[0], d3[1]); ctx.stroke(); }
    for (const end of [1, -1]) { const wE = end * (hl + 0.06), bump = [...cvRing(-hw - 0.03, hw + 0.03, 0.36 + bob, end > 0 ? hl - 0.1 : -hl - 0.06, end > 0 ? hl + 0.06 : -hl + 0.1), ...cvRing(-hw - 0.03, hw + 0.03, 0.47 + bob, end > 0 ? hl - 0.1 : -hl - 0.06, end > 0 ? hl + 0.06 : -hl + 0.1)];
        sBBox(ctx, C, O, bump, '#d8dce2');
        const vis = cvVisible(C, O, end > 0 ? [[-hw, h0, hl], [hw, h0, hl], [hw, h1, hl - 0.1]] : [[hw, h0, -hl], [-hw, h0, -hl], [-hw, h1, -hl + 0.06]]); if (!vis.vis) continue;
        const wL = end > 0 ? hl - 0.08 : -hl + 0.04;
        for (const sd of [-1, 1]) { const a = cvP(C, ...cvVW(O, sd * (hw - 0.4), h1 - 0.1, wL)), b = cvP(C, ...cvVW(O, sd * (hw - 0.08), h1 - 0.3, wL)); ctx.fillStyle = end > 0 ? '#f6f2e4' : '#d8382a'; ctx.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]) + 1, Math.abs(b[1] - a[1]) + 1);
            if (end < 0) { ctx.fillStyle = '#e8a030'; ctx.fillRect(Math.min(a[0], b[0]), Math.max(a[1], b[1]) - 2, Math.abs(b[0] - a[0]) + 1, 3); } }
        if (end > 0) { const ga = cvP(C, ...cvVW(O, -0.42, h1 - 0.1, wL)), gb = cvP(C, ...cvVW(O, 0.42, h1 - 0.3, wL)); ctx.fillStyle = '#1e2024'; ctx.fillRect(Math.min(ga[0], gb[0]), ga[1], Math.abs(gb[0] - ga[0]), gb[1] - ga[1]); ctx.strokeStyle = 'rgba(230,234,238,0.8)'; ctx.lineWidth = lw; ctx.strokeRect(Math.min(ga[0], gb[0]), ga[1], Math.abs(gb[0] - ga[0]), gb[1] - ga[1]); }
        const pa = cvP(C, ...cvVW(O, -0.25, 0.62 + bob, wE)), pb = cvP(C, ...cvVW(O, 0.25, 0.52 + bob, wE)); ctx.fillStyle = '#f2efe6'; ctx.fillRect(Math.min(pa[0], pb[0]), pa[1], Math.abs(pb[0] - pa[0]), pb[1] - pa[1]); }
}
// the bus of the period (cream over blue), side view (kept far away, across the square): ssBus70 with turning wheels
function sBBus(ctx, x, y, q, dir, dist) { ssBus70(ctx, x, y, q, dir, {}); ctx.save(); ctx.translate(x, y); ctx.scale(q * dir, q);
    for (const wx of [-3.4, 3.2]) { const a = -dist / 0.45 * dir; ctx.strokeStyle = '#4a4e52'; ctx.lineWidth = 0.05; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(wx, -0.42); ctx.lineTo(wx + Math.cos(a + k * 2.09) * 0.19, -0.42 + Math.sin(a + k * 2.09) * 0.19); ctx.stroke(); } }
    // passengers' heads in the windows
    ctx.fillStyle = 'rgba(40,30,26,0.55)'; for (let k = 0; k < 6; k++) if (hash(k * 3.7) < 0.7) { ctx.beginPath(); ctx.arc(-5.5 + 1.2 + k * 1.45, -2.1, 0.2, 0, TAU); ctx.fill(); } ctx.restore(); }
// a linden with a layered crown: the leaf masses in three depths (shade, mid, sunlit toward the east), each mass
// moving on its own in the breeze; a trunk and limbs; the shadow pool on the ground
const sB_TREE = {};
function sBTreeModel(seed) { if (sB_TREE[seed]) return sB_TREE[seed]; const r = rngFrom(seed * 13 + 5), lobes = [];
    for (let k = 0; k < 11; k++) { const a = -Math.PI * (0.08 + 0.84 * r()), rr = 0.35 + 0.65 * Math.sqrt(r()); lobes.push({ x: Math.cos(a) * rr * 2.2 * (k % 2 ? 1 : 0.85), y: 4.6 - Math.sin(a) * rr * 2.3 + (r() - 0.5) * 0.4, R: 0.85 + r() * 0.65, ph: r() * 10,
        blobs: Array.from({ length: 22 }, () => { const b = r() * TAU, d = Math.sqrt(r()); return { x: Math.cos(b) * d, y: Math.sin(b) * d * 0.85, s: 0.2 + r() * 0.16, rot: r() * 3, k: r() }; }) }); }
    lobes.sort((a, b) => a.y - b.y); return (sB_TREE[seed] = { lobes, lean: (r() - 0.5) * 0.15 }); }
function sBLinden(ctx, C, X, Z, t, seed, o = {}) {
    const p = cvP(C, X, 0, Z), q = C.f / Z, M = sBTreeModel(seed), sc = o.sc ?? 1;
    const at = (x, y) => [p[0] + x * q * sc, p[1] - y * q * sc];
    // the shadow pool, cast toward the left (the sun is east)
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${Math.max(2, q * 0.25)}px)`; ctx.fillStyle = 'rgba(120,110,130,0.55)'; ctx.beginPath(); ctx.ellipse(p[0] - q * 1.6 * sc, p[1] + q * 0.05, q * 2.4 * sc, q * 0.28, 0, 0, TAU); ctx.fill(); ctx.restore();
    // the trunk and the limbs
    const top = at(M.lean * 3, 3.0); ctx.fillStyle = lg(ctx, p[0] - q * 0.2, 0, p[0] + q * 0.2, 0, [[0, '#2e2418'], [0.6, '#5a4632'], [1, '#7a6448']]);
    ctx.beginPath(); ctx.moveTo(p[0] - q * 0.2 * sc, p[1]); ctx.quadraticCurveTo(p[0] - q * 0.12 * sc, p[1] - q * 1.6 * sc, top[0] - q * 0.1 * sc, top[1]); ctx.lineTo(top[0] + q * 0.1 * sc, top[1]); ctx.quadraticCurveTo(p[0] + q * 0.12 * sc, p[1] - q * 1.6 * sc, p[0] + q * 0.22 * sc, p[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,22,14,0.35)'; ctx.lineWidth = Math.max(1, q * 0.015); for (let k = 0; k < 4; k++) { const xo = (k - 1.5) * 0.06; ctx.beginPath(); ctx.moveTo(p[0] + q * xo * sc, p[1] - q * 0.1); ctx.lineTo(lerp(p[0], top[0], 0.9) + q * xo * 0.6 * sc, lerp(p[1], top[1], 0.9)); ctx.stroke(); }
    ctx.strokeStyle = '#4a3a28'; ctx.lineCap = 'round'; for (const [dx, dy, w] of [[-1.3, 1.6, 0.09], [1.2, 1.4, 0.08], [0.2, 2.0, 0.08], [-0.6, 1.1, 0.06]]) { const b = at(M.lean * 3 + dx, 3.0 + dy); ctx.lineWidth = Math.max(1, q * w * sc); ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(lerp(top[0], b[0], 0.3), lerp(top[1], b[1], 0.7), b[0], b[1]); ctx.stroke(); }
    // the crown: three passes (shade, mid, sun), each leaf mass moving in the breeze (more at the top and the rim)
    const wind = (L, k) => { const g = noise1(t * 0.55 + L.ph, seed) * 0.6 + Math.sin(t * 1.7 + L.ph * 2) * 0.25 + Math.sin(t * 3.1 + L.ph) * 0.08; return [g * 0.09 * (L.y / 5), Math.sin(t * 2.3 + L.ph) * 0.02]; };
    const pal = [['#24401e', '#2e4a24'], ['#47662e', '#567636'], ['#86a64a', '#a6bc5e']], off = [[-0.12, -0.1], [0, 0], [0.16, 0.14]];
    for (let pass = 0; pass < 3; pass++) for (const L of M.lobes) { const w = wind(L), c = at(L.x + w[0] + off[pass][0] * L.R + M.lean * 3, L.y + w[1] + off[pass][1] * L.R), rq = q * sc * L.R * (pass === 2 ? 0.72 : pass === 1 ? 0.9 : 1);
        for (const B of L.blobs) { if (pass === 2 && B.x + B.y * -0.4 < -0.1) continue; const fl = pass === 2 ? Math.sin(t * 6 + B.rot * 9 + L.ph) * 0.04 : 0; ctx.fillStyle = pal[pass][B.k < 0.5 ? 0 : 1];
            ctx.beginPath(); ctx.ellipse(c[0] + B.x * rq, c[1] + B.y * rq, rq * B.s * (1 + fl), rq * B.s * 0.72, B.rot + fl * 3, 0, TAU); ctx.fill(); } }
    // a few bright leaf glints catching the sun, flickering as they turn
    for (const L of M.lobes) { const w = wind(L), c = at(L.x + w[0] + 0.25 * L.R + M.lean * 3, L.y + w[1] + 0.25 * L.R); for (let k = 0; k < 4; k++) { const B = L.blobs[k * 5], a = Math.max(0, Math.sin(t * 5 + B.rot * 7 + L.ph * 3)); if (a < 0.3) continue; ctx.fillStyle = `rgba(230,236,170,${0.55 * a})`; ctx.beginPath(); ctx.ellipse(c[0] + B.x * q * sc * L.R * 0.6, c[1] + B.y * q * sc * L.R * 0.6, q * sc * 0.07, q * sc * 0.045, B.rot, 0, TAU); ctx.fill(); } }
}
// a house on the left side of the street (the wall on the plane X = xw, z0..z1): stucco with string courses and
// pilasters, casement windows with sills (flower boxes on some), a balcony, the shop at the ground floor (its window
// display, the door, the glass reflecting the sky), a striped awning with a scalloped valance, a blade sign
function sBSideFacade(ctx, C, xw, z0, z1, h, o, t) {
    const sd = Math.sign(xw - C.X) || 1, Q = pts => cvQuad(ctx, C, pts), P = (y, z, dx = 0) => cvP(C, xw - sd * dx, y, z), r = rngFrom(o.seed || Math.round(z0 * 7));
    Q([[xw, 0, z0], [xw, h, z0], [xw, h, z1], [xw, 0, z1]]); { const a = P(1, z0), b = P(1, z1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, col(mix(o.col, '#2a2030', 0.28))], [1, col(mix(o.col, SS_ST.sky[2], 0.3))]]); ctx.fill(); }
    ssTexX(ctx, C, xw, z0, z1, 0, h, 'plaster', 2.0, 'overlay', 0.4, 10);
    // pilasters at the party walls, string courses at each floor, the cornice
    const band = (y0, y1, c, dx = 0.06) => { Q([[xw - sd * dx, y0, z0], [xw - sd * dx, y1, z0], [xw - sd * dx, y1, z1], [xw - sd * dx, y0, z1]]); ctx.fillStyle = c; ctx.fill(); };
    for (const [za, zb] of [[z0, z0 + 0.45], [z1 - 0.45, z1]]) { Q([[xw - sd * 0.05, 3.3, za], [xw - sd * 0.05, h - 0.6, za], [xw - sd * 0.05, h - 0.6, zb], [xw - sd * 0.05, 3.3, zb]]); ctx.fillStyle = col(mix(o.col, '#ffffff', 0.18)); ctx.fill(); }
    for (let y = 3.3; y < h - 1.5; y += 3.0) band(y - 0.12, y + 0.06, col(mix(o.col, '#ffffff', 0.32)));
    band(h - 0.6, h - 0.35, col(mix(o.col, '#000000', 0.18)), 0.2); band(h - 0.35, h, col(mix(o.col, '#ffffff', 0.25)), 0.28);
    // windows: floors from 3.8 m every 3 m, bays every o.bay metres
    const bay = o.bay || 2.1;
    for (let y = 3.8, fl = 0; y < h - 1.6; y += 3.0, fl++) for (let z = z0 + 0.45 + bay * 0.5; z < z1 - 0.7; z += bay) {
        const ww = 0.42, wh = 1.65, open = hash(z * 3.1 + y) < 0.12;
        Q([[xw, y - 0.05, z - ww - 0.08], [xw, y + wh + 0.08, z - ww - 0.08], [xw, y + wh + 0.08, z + ww + 0.08], [xw, y - 0.05, z + ww + 0.08]]); ctx.fillStyle = col(mix(o.col, '#fff8ec', 0.45)); ctx.fill();
        Q([[xw, y, z - ww], [xw, y + wh, z - ww], [xw, y + wh, z + ww], [xw, y, z + ww]]); { const a = P(y + wh, z), b = P(y, z); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], open ? [[0, '#1e1a1c'], [1, '#3a2e2a']] : [[0, col(mix('#3a4a60', SS_ST.sky[1], 0.5))], [0.55, '#3a4458'], [1, '#2a3040']]); ctx.fill(); }
        if (!open) { const m0 = P(y + wh * 0.68, z - ww), m1 = P(y + wh * 0.68, z + ww), c0 = P(y, z), c1 = P(y + wh, z); ctx.strokeStyle = col(mix(o.col, '#fff8ec', 0.5)); ctx.lineWidth = Math.max(1, C.f * 0.04 / z); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke(); }
        Q([[xw - sd * 0.12, y - 0.14, z - ww - 0.12], [xw - sd * 0.12, y - 0.02, z - ww - 0.12], [xw - sd * 0.12, y - 0.02, z + ww + 0.12], [xw - sd * 0.12, y - 0.14, z + ww + 0.12]]); ctx.fillStyle = col(mix(o.col, '#ffffff', 0.5)); ctx.fill();
        if (fl === 0 && hash(z * 1.7 + o.col.length) < 0.45) {   // a flower box on the sill
            for (let k = 0; k < 7; k++) { const pp = P(y + 0.05 + hash(k + z) * 0.12, z - ww + 0.12 * k + 0.05, 0.18); ctx.fillStyle = k % 3 ? '#c8302a' : '#3a6a2a'; ctx.beginPath(); ctx.arc(pp[0], pp[1], Math.max(1, C.f * 0.06 / z), 0, TAU); ctx.fill(); } }
    }
    // a balcony on the second floor: the slab and its wrought-iron railing
    if (o.balcony) { const yb = 6.75, za = (z0 + z1) / 2 - 0.9, zb = (z0 + z1) / 2 + 0.9; Q([[xw, yb, za], [xw - sd * 0.7, yb, za], [xw - sd * 0.7, yb, zb], [xw, yb, zb]]); ctx.fillStyle = col(mix(o.col, '#000000', 0.25)); ctx.fill();
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = Math.max(1, C.f * 0.025 / za); for (let k = 0; k <= 12; k++) { const z = lerp(za, zb, k / 12), a = P(yb, z, 0.7), b = P(yb + 0.95, z, 0.7); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        const a = P(yb + 0.95, za, 0.7), b = P(yb + 0.95, zb, 0.7); ctx.lineWidth *= 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the shop front: a painted frame, the display window (goods), the door, the glass's sky reflection
    const s0 = z0 + 0.5, s1 = z1 - 0.5, dz = o.door ?? (s0 + 0.5);
    Q([[xw - sd * 0.03, 0.25, s0 - 0.12], [xw - sd * 0.03, 2.95, s0 - 0.12], [xw - sd * 0.03, 2.95, s1 + 0.12], [xw - sd * 0.03, 0.25, s1 + 0.12]]); ctx.fillStyle = o.frame || '#3a2a20'; ctx.fill();
    Q([[xw - sd * 0.04, 0.5, s0], [xw - sd * 0.04, 2.7, s0], [xw - sd * 0.04, 2.7, s1], [xw - sd * 0.04, 0.5, s1]]); { const a = P(2.7, s0), b = P(0.5, s0); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#2a2a30'], [1, '#423a36']]); ctx.fill(); }
    ctx.save(); Q([[xw - sd * 0.04, 0.5, s0], [xw - sd * 0.04, 2.7, s0], [xw - sd * 0.04, 2.7, s1], [xw - sd * 0.04, 0.5, s1]]); ctx.clip();
    // the goods on display: shelves of small lit shapes in the shop's colours
    const goods = o.goods || ['#e8c890', '#c86a4a', '#f2e6d0'];
    for (let sh = 0; sh < 3; sh++) { const y = 0.75 + sh * 0.55; const a = P(y, s0), b = P(y, s1); ctx.strokeStyle = 'rgba(200,180,150,0.5)'; ctx.lineWidth = Math.max(1, C.f * 0.02 / s0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        for (let z = s0 + 0.2; z < s1 - 0.1; z += 0.32) { if (Math.abs(z - dz) < 0.6) continue; const pp = P(y + 0.14, z, 0.3), s = C.f / z; ctx.fillStyle = goods[Math.floor(hash(z * 5 + sh) * goods.length)]; ctx.beginPath(); ctx.ellipse(pp[0], pp[1], s * 0.06, s * 0.12, 0, 0, TAU); ctx.fill(); } }
    // the door: dark wood, a glass upper panel, a brass handle
    { Q([[xw - sd * 0.05, 0, dz - 0.45], [xw - sd * 0.05, 2.4, dz - 0.45], [xw - sd * 0.05, 2.4, dz + 0.45], [xw - sd * 0.05, 0, dz + 0.45]]); ctx.fillStyle = '#4a2e1c'; ctx.fill();
      Q([[xw - sd * 0.06, 1.0, dz - 0.32], [xw - sd * 0.06, 2.2, dz - 0.32], [xw - sd * 0.06, 2.2, dz + 0.32], [xw - sd * 0.06, 1.0, dz + 0.32]]); ctx.fillStyle = '#2a2830'; ctx.fill();
      const hd = P(1.05, dz + 0.3, 0.08); ctx.fillStyle = '#e0b050'; ctx.beginPath(); ctx.arc(hd[0], hd[1], Math.max(1, C.f * 0.03 / dz), 0, TAU); ctx.fill(); }
    // the reflection: the bright street and sky slanting across the glass
    ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 3; k++) { const za = s0 + (k + 0.2) * (s1 - s0) / 3; Q([[xw - sd * 0.06, 0.5, za], [xw - sd * 0.06, 2.7, za + 0.7], [xw - sd * 0.06, 2.7, za + 1.0], [xw - sd * 0.06, 0.5, za + 0.3]]); ctx.fillStyle = 'rgba(220,232,250,0.16)'; ctx.fill(); }
    ctx.restore();
    // the awning: striped canvas sloping out over the pavement, a scalloped valance stirring in the breeze
    if (o.awning) { const ax = xw - sd * 1.35, za = s0 - 0.1, zb = s1 + 0.1, A = (y, z, x) => cvP(C, x, y, z);
        Q([[xw, 3.05, za], [ax, 2.55, za], [ax, 2.55, zb], [xw, 3.05, zb]]); ctx.fillStyle = o.awning; ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,240,220,0.55)'; ctx.lineWidth = Math.max(1.5, C.f * 0.16 / zb); for (let z = za + 0.18; z < zb; z += 0.36) { const p = A(3.05, z, xw), q2 = A(2.55, z, ax); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = col(mix(o.awning, '#000000', 0.2)); ctx.beginPath(); const n = Math.max(4, Math.round((zb - za) / 0.36)); for (let k = 0; k <= n; k++) { const z = lerp(za, zb, k / n), fl = Math.sin(t * 3.2 + z * 1.3) * 0.02, p = A(2.55, z, ax), q2 = A(2.3 + fl, z, ax); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        for (let k = n; k >= 0; k--) { const z = lerp(za, zb, k / n), fl = Math.sin(t * 3.2 + z * 1.3) * 0.02, q2 = A(2.32 + fl, z, ax), q3 = A(2.4 + fl, lerp(za, zb, (k - 0.5) / n), ax); if (k < n) ctx.quadraticCurveTo(q3[0], q3[1] + Math.max(1, C.f * 0.06 / z), q2[0], q2[1]); else ctx.lineTo(q2[0], q2[1]); } ctx.closePath(); ctx.fill(); }
    // the fascia name over the window, and a blade sign standing out from the wall (it faces the lens)
    if (o.sign) { const zm = (s0 + s1) / 2; cvWallText(ctx, C, xw - sd * 0.05, s0 + 0.15, s1 - 0.15, 3.15, 3.55, o.sign, o.signFg || '#f2e6c8');
        const zb = s1 - 0.2, a = cvP(C, xw - sd * 0.15, 4.25, zb), b = cvP(C, xw - sd * 1.05, 3.6, zb), q = C.f / zb;
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = Math.max(1, q * 0.03); ctx.beginPath(); ctx.moveTo(cvP(C, xw, 4.3, zb)[0], a[1]); ctx.lineTo(b[0], a[1]); ctx.stroke();
        const sw = Math.sin(t * 2.1 + z0) * 0.03; ctx.save(); ctx.translate((a[0] + b[0]) / 2, a[1] + q * 0.02); ctx.rotate(sw); ctx.fillStyle = o.signBg || '#1e2a3a'; const w = Math.abs(b[0] - a[0]), hh = q * 0.55;
        ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, hh, q * 0.06); ctx.fill(); ctx.strokeStyle = '#d8b060'; ctx.lineWidth = Math.max(1, q * 0.02); ctx.stroke();
        ctx.fillStyle = o.signFg || '#f2e6c8'; ctx.font = `800 ${Math.max(5, Math.min(hh * 0.45, w * 1.6 / Math.max(4, o.sign.length)))}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.sign, 0, hh / 2); ctx.restore(); }
}
// ---------------------------------------------------------------- the square, V2 (the V1 set re-laid: a deeper near
// pavement for the walkers, the cross street with its two lanes behind them, the square and the bank beyond)
const sB_SQ = { bankZ: 42, kerb: 6.2, cross1: 12.2, zebra: [12.6, 13.6], laneN: 7.75, laneF: 10.55, cyc: 6.85 };
function sBSquare(ctx, t, C, o = {}) {
    C.near = 0.6; const Q = sB_SQ;
    ctx.fillStyle = lg(ctx, 0, 0, 0, C.hy + 40, [[0, SS_ST.sky[0]], [0.65, SS_ST.sky[1]], [1, SS_ST.sky[2]]]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(16px)'; for (let k = 0; k < 6; k++) { const x = ((k * 260 + t * 6) % 1500) - 200, y = 120 + (k % 3) * 120; ctx.fillStyle = 'rgba(255,248,236,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, 220, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 120, y - 30, 140, 50, 0, 0, TAU); ctx.fill(); } ctx.restore();
    // the far facades round the square and the bank closing the view (its flags on the roof stirring)
    ssFrontFacade(ctx, C, Q.bankZ + 8, -30, -8, 20, { col: '#d8c8a8' });
    ssFrontFacade(ctx, C, Q.bankZ + 4, 10, 40, 22, { col: '#c8a880', bay: 2.6 });
    for (let x = 12; x < 40; x += 5.2) { const a = cvP(C, x, 3.0, Q.bankZ + 4), b = cvP(C, x + 4.2, 2.3, Q.bankZ + 4); ctx.fillStyle = CV_AWN[Math.floor(hash(x) * 7)]; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); const c2 = cvP(C, x + 4.2, 0, Q.bankZ + 4); ctx.fillStyle = 'rgba(50,50,60,0.45)'; ctx.fillRect(a[0], b[1], b[0] - a[0], c2[1] - b[1]); }
    ssFrontFacade(ctx, C, Q.bankZ, -8, 10, 21, { col: '#e2d6c0', bay: 2.0, arch: true, letters: 'KREDITBANKEN', roof: 'KREDITBANKEN' });
    for (const x of [-6.5, 8.5]) { const a = cvP(C, x, 21, Q.bankZ), b = cvP(C, x, 25, Q.bankZ), q = C.f / Q.bankZ; ctx.strokeStyle = '#4a4440'; ctx.lineWidth = Math.max(1, q * 0.08); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.fillStyle = '#2a5ea8'; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const u = k / 8, wv = Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 0.05 + wv); } for (let k = 8; k >= 0; k--) { const u = k / 8, wv = Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 1.0 + wv); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f2c41e'; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const u = k / 8, wv = Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 0.43 + wv); } for (let k = 8; k >= 0; k--) { const u = k / 8, wv = Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 0.62 + wv); } ctx.closePath(); ctx.fill();
        ctx.beginPath(); for (let k = 0; k <= 2; k++) { const u = 0.36 + k * 0.05; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 0.05 + Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u); } for (let k = 2; k >= 0; k--) { const u = 0.36 + k * 0.05; ctx.lineTo(b[0] + u * q * 1.6, b[1] + q * 1.0 + Math.sin(t * 5 - u * 4 + x) * q * 0.12 * u); } ctx.closePath(); ctx.fill(); }
    // the ground: the square (cobbles), the main street, the cross street, the near pavement (granite slabs)
    const g = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); };
    g([[-8, 0, 0.6], [26, 0, 0.6], [26, 0, Q.bankZ + 8], [-8, 0, Q.bankZ + 8]], '#b8aa96');
    ssTexY(ctx, C, 0, 2.4, 26, Q.cross1, Q.bankZ, 'cobble', 2.0, 'overlay', 0.55);
    g([[-5.2, 0, Q.cross1], [2.4, 0, Q.cross1], [2.4, 0, Q.bankZ], [-5.2, 0, Q.bankZ]], '#6a6660');
    g([[-30, 0, Q.kerb], [30, 0, Q.kerb], [30, 0, Q.cross1], [-30, 0, Q.cross1]], '#625e58');
    ssTexY(ctx, C, 0, -8, 26, Q.kerb, Q.bankZ, 'asphalt', 1.2, 'overlay', 0.55);
    ssTexY(ctx, C, 0, -8, 26, 0.6, Q.kerb, 'stone', 0.9, 'overlay', 0.6);
    ctx.strokeStyle = 'rgba(60,50,40,0.32)'; ctx.lineWidth = 2; for (let z = 1.0; z < Q.kerb; z += 0.8) { const a = cvP(C, -8, 0, z), b = cvP(C, 26, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = -8; x < 26; x += 1.2) { const a = cvP(C, x, 0, 0.6), b = cvP(C, x, 0, Q.kerb); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // road markings: the centre line of the cross street, the main street's dashes, the zebra
    ctx.fillStyle = '#ece6da'; for (let x = -9; x < 26; x += 3.5) { cvQuad(ctx, C, [[x, 0.01, 9.15], [x + 1.8, 0.01, 9.15], [x + 1.8, 0.01, 9.27], [x, 0.01, 9.27]]); ctx.fill(); }
    for (let z = Q.zebra[1] + 2; z < Q.bankZ - 2; z += 4) { cvQuad(ctx, C, [[-1.45, 0.01, z], [-1.35, 0.01, z], [-1.35, 0.01, z + 2], [-1.45, 0.01, z + 2]]); ctx.fill(); }
    for (let x = -5; x < 2.4; x += 0.9) { cvQuad(ctx, C, [[x, 0.01, Q.zebra[0]], [x + 0.5, 0.01, Q.zebra[0]], [x + 0.5, 0.01, Q.zebra[1]], [x, 0.01, Q.zebra[1]]]); ctx.fill(); }
    // the kerbs
    cvQuad(ctx, C, [[-30, 0, Q.kerb], [-30, 0.14, Q.kerb], [30, 0.14, Q.kerb], [30, 0, Q.kerb]]); ctx.fillStyle = '#a8a294'; ctx.fill();
    cvQuad(ctx, C, [[-30, 0.14, Q.kerb - 0.25], [30, 0.14, Q.kerb - 0.25], [30, 0.14, Q.kerb], [-30, 0.14, Q.kerb]]); ctx.fillStyle = '#c8c0b0'; ctx.fill();
    for (const x of [-5.2, 2.4]) { cvQuad(ctx, C, [[x, 0, Q.cross1], [x, 0.14, Q.cross1], [x, 0.14, Q.bankZ], [x, 0, Q.bankZ]]); ctx.fillStyle = '#9a9488'; ctx.fill(); }
    cvQuad(ctx, C, [[-30, 0, Q.cross1], [-30, 0.14, Q.cross1], [-5.2, 0.14, Q.cross1], [-5.2, 0, Q.cross1]]); ctx.fill(); cvQuad(ctx, C, [[2.4, 0, Q.cross1], [2.4, 0.14, Q.cross1], [30, 0.14, Q.cross1], [30, 0, Q.cross1]]); ctx.fill();
    // the left row of houses and its shops (beyond the cross street), the near corner house
    const L = [[0.6, Q.kerb - 0.4, 17, '#c89a70', 'KAFÉ', '#c86a2a', { goods: ['#f2e6d0', '#c8902c', '#8a4a2a'] }],
        [Q.cross1, 18.5, 18, '#d8a878', 'KONDITORI', '#8a2a24', { goods: ['#f6e8d8', '#e8a8b8', '#c87a3a', '#f2d890'], balcony: true, signBg: '#5a1a1a' }],
        [18.5, 24, 16, '#c8b8a0', 'TOBAK', '#3a5a3a', { goods: ['#c8302a', '#e8c040', '#2a4a8a'], signBg: '#2a4a2a' }],
        [24, 31, 19, '#e0c090', 'UR & GULD', '#2a3a5a', { goods: ['#f2d070', '#d8d8d8', '#c8a050'], balcony: true }],
        [31, 37, 17, '#d8c8a8', 'BLOMMOR', '#6a6a40', { goods: ['#e83a5a', '#f2c82a', '#ffffff', '#c86aa8'], signBg: '#3a4a2a' }],
        [37, Q.bankZ, 20, '#c8a880', 'SKOR', '#8a2a24', {}]];
    const items = (o.extra || []).slice();
    for (const [z0, z1, h, c, sg, aw, oo] of L) items.push({ z: z1 + 0.01, f: () => sBSideFacade(ctx, C, -8, z0, z1, h, Object.assign({ col: c, sign: sg, awning: aw, bay: 2.1, seed: Math.round(z0 * 3) }, oo), t) });
    // the BLOMMOR shop's buckets out on the pavement
    items.push({ z: 33.5, f: () => { for (let k = 0; k < 5; k++) { const z = 31.8 + k * 0.9, p = cvP(C, -7.4, 0, z), q = C.f / z; ctx.fillStyle = '#6a6e72'; ctx.fillRect(p[0] - q * 0.16, p[1] - q * 0.4, q * 0.32, q * 0.4);
        for (let j = 0; j < 6; j++) { ctx.fillStyle = ['#e83a5a', '#f2c82a', '#ffffff', '#c86aa8', '#e86a2a'][(k + j) % 5]; ctx.beginPath(); ctx.arc(p[0] + (hash(k * 7 + j) - 0.5) * q * 0.36, p[1] - q * (0.5 + hash(j * 3 + k) * 0.25), q * 0.06, 0, TAU); ctx.fill(); } } } });
    for (const [X, Z, sd] of [[7, 18.5, 3], [12.5, 27, 5], [16.5, 15.5, 7], [5.6, 33, 9], [20, 22, 11]]) items.push({ z: Z, f: () => sBLinden(ctx, C, X, Z, t, sd, { sc: Z > 30 ? 1.1 : 1 }) });
    items.push({ z: 14.6, f: () => ssKiosk(ctx, C, 4.9, 14.6) });
    for (const z of [12.9, 24, 35]) items.push({ z, f: () => { const p = cvP(C, 3.0, 0, z), q = C.f / z; ctx.fillStyle = '#2e3236'; ctx.fillRect(p[0] - q * 0.06, p[1] - q * 4.6, q * 0.12, q * 4.6); ctx.fillRect(p[0] - q * 0.7, p[1] - q * 4.6, q * 0.7, q * 0.08); ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.ellipse(p[0] - q * 0.7, p[1] - q * 4.5, q * 0.22, q * 0.1, 0, 0, TAU); ctx.fill(); } });
    items.sort((a, b) => b.z - a.z); for (const it of items) if (it.z > C.near) it.f();
    // the morning light: warm from the right, the left houses in soft shade, haze in the distance
    ssLightPass(ctx, '#9a8a90', [{ x: W + 200, y: 500, r: 1500, c: '#fff0d4', a: 0.85 }, { x: 540, y: C.hy, r: 900, c: '#ffe8c8', a: 0.35 }]);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, C.hy - 320, 0, C.hy + 160, [[0, 'rgba(255,236,210,0)'], [0.65, 'rgba(255,236,210,0.2)'], [1, 'rgba(255,236,210,0)']]); ctx.fillRect(0, C.hy - 320, W, 480); ctx.restore();
}
// ---------------------------------------------------------------- people: walkers, standers
// a bag's swing for a walker, computed from the walk plan only (the pendulum needs the hand's path, not the drawing)
function sBBagTheta(C, P, t, o) { const bs = (o.bag.side === 'L') ? -1 : 1, hx = tt => ssWalkArmX(ssWalkPlan(C, P, tt, o), bs), acc = tt => (hx(tt - 0.02) + hx(tt + 0.02) - 2 * hx(tt)) / 0.0004;
    return ssPendulum(t, acc, o.bag.len ?? 0.24, { span: 1.0, dt: 1 / 120, damp: o.bag.damp ?? 2.0 }); }
function sBWalk(ctx, C, P, Lt, t, o) { const oo = Object.assign({ persp: true }, o); if (oo.bag && oo.bagTheta === undefined) oo.bagTheta = sBBagTheta(C, P, t, oo);
    const W = ssWalkPlan(C, P, t, oo), F = cvP(C, W.P0.X, 0, W.Zr); contactShadow(ctx, F[0], F[1], 0.55 * C.f / W.Zr, o.shadow ?? 0.28);
    return ssWalk(ctx, C, P, Lt, t, oo); }
// the walker's current depth (for sorting with the set)
function sBWalkZ(o, t) { const d = o.dist ? o.dist(t) : (o.v ?? 1.3) * (t - (o.t0 ?? 0)); return (o.Z0 ?? 5) - Math.cos(o.head ?? 0.6) * d; }
// someone standing: weight drifting from foot to foot, breathing, the head moving; o.arms(sL, sR, sF) overrides the arms
function sBStand(ctx, C, X, Z, P, Lt, t, o = {}) {
    const F = ssAt(C, X, 0, Z - (C.Z0 || 0)), sF = F.s, sd_ = (P.seed || 3) * 0.37, wt = o.weight ?? (0.55 * Math.sin(t * (0.55 + 0.1 * hash(sd_)) + sd_ * 5));
    const fo = { bodyYaw: o.yaw ?? 0.3, weight: wt, ex: Object.assign({ yaw: (o.yaw ?? 0.3) * 0.85, lookX: (o.yaw ?? 0.3), blink: hxBlink(t, (P.seed || 5) + 9, 3.1), breath: 0.35 + 0.2 * Math.sin(t * 2.0 + sd_), roll: -0.025 * wt }, o.ex || {}), hem: CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + (o.hem ?? 40),
        legs: o.legs || { L: { th: 0.02 + 0.06 * Math.max(0, wt), kn: 0.03 + 0.16 * Math.max(0, wt), ab: 0.05, fd: -0.45 }, R: { th: 0.04 + 0.06 * Math.max(0, -wt), kn: 0.03 + 0.16 * Math.max(0, -wt), ab: 0.04, fa: 0.04, fd: 0.6 } } };
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1), sw = Math.sin(t * 1.2 + sd_) * 6 * sF;
    const down = (S, sd) => ({ w: [S[0] + sd * 34 * sF + sw, S[1] + 1000 * sF], elbow: [S[0] + sd * 46 * sF, S[1] + 520 * sF], hand: { pose: 'relaxed', roll: 0.25, size: 0.86 } });
    fo.arms = { L: down(sL, -1), R: down(sR, 1) };
    if (o.arms) Object.assign(fo.arms, o.arms(sL, sR, sF, fo) || {});
    contactShadow(ctx, F.x, F.y, 0.62 * C.f / (Z - (C.Z0 || 0)), 0.3);
    cvFig2(ctx, F.x, F.y, sF, P, fo, Lt, t);
    if (o.after) o.after(sL, sR, sF, F);
    return F;
}
// a pigeon in flight (side-ish view): body, tail, two wings beating
function sBPigeonFly(ctx, x, y, s, t, seed, dir) { const fl = Math.sin(t * 34 + seed * 3); ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    ctx.fillStyle = '#6a6e7a'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-26, -24 * fl - 8, -12, -46 * fl - 6); ctx.lineTo(8, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a7e88'; ellipse(ctx, 0, 0, 24, 11, -0.15); ctx.fill(); ctx.fillStyle = '#5a5e68'; ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(-40, 4); ctx.lineTo(-22, 8); ctx.fill();
    ctx.fillStyle = '#4a7a7a'; ellipse(ctx, 18, -6, 8, 7); ctx.fill(); ctx.fillStyle = '#e8a060'; ctx.beginPath(); ctx.moveTo(25, -6); ctx.lineTo(31, -4); ctx.lineTo(25, -3); ctx.fill();
    ctx.fillStyle = '#8a8e98'; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-14, -30 * fl - 4, 2, -52 * fl - 4); ctx.lineTo(10, -3); ctx.closePath(); ctx.fill(); ctx.restore(); }
// the people of the square (seeded; nobody borrowed from the bank's cast)
const sB_P = { w1: ssPerson70(7401, { female: true, over: { top: 'blouse70', blouse: '#e8c890', legs: '#6a4a2a' } }), w2: ssPerson70(7404, { female: false, over: { top: 'blazer', blazer: '#4a3a2a', tie: '#7a2a28' } }),
    rd: SS_ST_PPL[5], k1: ssPerson70(7412, { female: false }), pa: ssPerson70(7413, { female: true }), pb: ssPerson70(7414, { female: false }),
    s1: ssPerson70(7415, { female: true }), s2: ssPerson70(7416, { female: false }), s3: ssPerson70(7417, { female: true }), s4: ssPerson70(7418, { female: false }), s5: ssPerson70(7419, { female: true }),
    l1: ssPerson70(7420, { female: false }), l2: ssPerson70(7421, { female: true }), z1: ssPerson70(7422, { female: false }), cy: ssPerson70(7423, { female: true }) };
// the walks of the square: world metres at t0 = 5.4545 (the cut), headings toward the lens or across it
const sB_T0 = 5.4545;
const sB_WALK = [
    // the two near walkers (sharp, 270 → 460 px): she steps on the kicks with her bag; he is in a hurry
    { P: 'w1', X0: 1.34, Z0: 4.68, head: -0.45, v: 1.2, cad: 1 / BM.beat, ph: 0.0, bag: { side: 'R', col: '#8a2a1a', w: 0.27, h: 0.19, len: 0.25 }, armK: 0.9, freeArm: -1 },
    { P: 'w2', X0: -2.6, Z0: 5.38, head: 0.35, v: 1.45, cad: 2.05, ph: 0.35, first: 'L', armK: 1.15, bag: { side: 'L', col: '#3a2416', w: 0.4, h: 0.28, len: 0.3, damp: 3.2 } },
    // the square: different speeds, cadences, headings
    { P: 's1', X0: 8.6, Z0: 19.5, head: -0.62, v: 1.2, cad: 1.9, ph: 0.37 },
    { P: 's2', X0: 13.2, Z0: 23, head: -0.35, v: 1.0, cad: 1.72, ph: 0.71, first: 'L' },
    { P: 's3', X0: 3.4, Z0: 25, head: 0.4, v: 1.3, cad: 2.08, ph: 0.15 },
    { P: 's4', X0: 10.2, Z0: 31, head: -0.12, v: 0.95, cad: 1.68, ph: 0.52 },
    { P: 's5', X0: 15.5, Z0: 17.8, head: -0.68, v: 1.35, cad: 2.18, ph: 0.83, bag: { side: 'L', col: '#c8902c', w: 0.22, h: 0.17, len: 0.22 } },
    // the left pavement of the main street, coming down toward the cross street
    { P: 'l1', X0: -6.45, Z0: 23, head: 0.07, v: 1.1, cad: 1.86, ph: 0.25 },
    { P: 'l2', X0: -6.9, Z0: 30.5, head: 0.04, v: 0.92, cad: 1.7, ph: 0.6, first: 'L' },
    // stepping off the corner onto the zebra
    { P: 'z1', X0: -4.9, Z0: 13.25, head: 0.7, v: 1.15, cad: 1.96, ph: 0.44 },
];
// ---------------------------------------------------------------- the near pavement's dressing (S04)
// a sun shadow on the pavement: the object's footprint stretched away from the low sun (toward the lens and the left)
function sBLongShadow(ctx, C, pts, len, a = 0.32) { const dX = -0.9 * len, dZ = -0.55 * len;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(3px)'; ctx.beginPath();
    pts.forEach(([X, Z], i) => { const p = cvP(C, X, 0.002, Z); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    for (let i = pts.length - 1; i >= 0; i--) { const [X, Z] = pts[i], p = cvP(C, X + dX, 0.002, Math.max(0.3, Z + dZ)); ctx.lineTo(p[0], p[1]); }
    ctx.closePath(); ctx.fillStyle = `rgba(104,90,118,${a})`; ctx.fill(); ctx.restore(); }
// a bentwood chair (dark steamed beech): round cane seat, four splayed legs with the ring, the hooped back; yaw turns it
function sBBentwood(ctx, C, X, Z, yaw, Lt) {
    const R2 = (x, z) => [X + x * Math.cos(yaw) - z * Math.sin(yaw), Z + x * Math.sin(yaw) + z * Math.cos(yaw)], P = (x, y, z) => { const r = R2(x, z); return cvP(C, r[0], y, r[1]); }, q = C.f / Z;
    const wood = '#3a2012', hi = 'rgba(255,210,160,0.45)', lw = Math.max(2, 0.024 * q);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const line = (a, b, w = lw, c = wood) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    const legs = [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]];
    // the back legs and the hoop first (behind the seat)
    const back = [[-0.15, 0.16], [0.15, 0.16]];
    for (const [x, z] of legs.slice(2)) line(P(x * 1.15, 0, z * 1.15), P(x, 0.44, z));
    ctx.strokeStyle = wood; ctx.lineWidth = lw * 1.1; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20, x = -0.15 * Math.cos(a), y = 0.46 + 0.42 * Math.sin(a) * 0.6 + (i === 0 || i === 20 ? 0 : 0.18), p = P(x, Math.min(0.92, y + 0.25 * Math.sin(a)), 0.17); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.strokeStyle = hi; ctx.lineWidth = lw * 0.3; ctx.stroke();
    for (const [x, z] of back) line(P(x, 0.46, z), P(x * 0.9, 0.7, z + 0.01), lw * 0.8);
    // the ring between the legs
    ctx.strokeStyle = wood; ctx.lineWidth = lw * 0.7; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = TAU * i / 24, p = P(Math.cos(a) * 0.18, 0.2, Math.sin(a) * 0.18); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    // the seat: a cane disc in a bent rim
    ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = TAU * i / 24, p = P(Math.cos(a) * 0.2, 0.46, Math.sin(a) * 0.2); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath();
    ctx.fillStyle = '#c89a5a'; ctx.fill(); ctx.strokeStyle = wood; ctx.lineWidth = lw * 1.2; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = 1; const c0 = P(0, 0.46, 0); for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(c0[0] + k * lw * 1.2 - 200, c0[1] - 200); ctx.lineTo(c0[0] + k * lw * 1.2 + 200, c0[1] + 200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(c0[0] + k * lw * 1.2 + 200, c0[1] - 200); ctx.lineTo(c0[0] + k * lw * 1.2 - 200, c0[1] + 200); ctx.stroke(); } ctx.restore();
    for (const [x, z] of legs.slice(0, 2)) { line(P(x, 0.44, z), P(x * 1.15, 0, z * 1.15)); line(P(x, 0.44, z), P(x * 1.15, 0, z * 1.15), lw * 0.3, hi); }
    ctx.restore();
}
// the café's corner at the lower left: a round marble table on a cast-iron foot, a cup of coffee on its saucer
// (steaming), a sugar bowl, a folded paper; a bentwood chair beside it
function sBCafeCorner(ctx, C, t, Lt) {
    const X = -1.62, Z = 1.0, q = C.f / Z, P = (x, y, z) => cvP(C, X + x, y, Z + z);
    sBLongShadow(ctx, C, [[X - 0.3, Z], [X + 0.3, Z], [X + 0.3, Z + 0.1], [X - 0.3, Z + 0.1]], 1.2, 0.28);
    sBLongShadow(ctx, C, [[-2.2, 1.42], [-1.8, 1.42], [-1.8, 1.8], [-2.2, 1.8]], 1.0, 0.25);
    sBBentwood(ctx, C, -2.0, 1.62, 0.5, Lt);
    // the foot and the column
    const b = P(0, 0, 0), tp = P(0, 0.72, 0); ctx.strokeStyle = '#1e1a1a'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, 0.05 * q); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
    for (const a of [0.3, 2.4, 4.5]) { const f = P(Math.cos(a) * 0.24, 0.01, Math.sin(a) * 0.24); ctx.lineWidth = Math.max(2, 0.03 * q); ctx.beginPath(); ctx.moveTo(b[0], b[1] - 0.06 * q); ctx.quadraticCurveTo(f[0], b[1] - 0.04 * q, f[0], f[1]); ctx.stroke(); }
    // the top: a marble disc with a brass rim (seen from just above)
    ctx.beginPath(); for (let i = 0; i <= 32; i++) { const a = TAU * i / 32, p = P(Math.cos(a) * 0.32, 0.72, Math.sin(a) * 0.32); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath();
    { const a = P(-0.32, 0.72, 0), c = P(0.32, 0.72, 0); ctx.fillStyle = lg(ctx, a[0], 0, c[0], 0, [[0, '#cfc8bc'], [0.6, '#f2eee6'], [1, '#d8d2c6']]); ctx.fill(); }
    ctx.strokeStyle = '#b8883a'; ctx.lineWidth = Math.max(2, 0.018 * q); ctx.stroke();
    { const e = P(-0.32, 0.705, 0), f = P(0.32, 0.705, 0); ctx.fillStyle = '#9a7a4a'; ctx.fillRect(Math.min(e[0], f[0]), e[1], Math.abs(f[0] - e[0]), Math.max(2, 0.02 * q)); }
    // the cup and saucer, the sugar bowl, the paper
    const cs = P(0.12, 0.72, -0.05); ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.ellipse(cs[0], cs[1], 0.075 * q, 0.02 * q, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,60,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = lg(ctx, cs[0] - 0.04 * q, 0, cs[0] + 0.04 * q, 0, [[0, '#d8d2c8'], [0.5, '#ffffff'], [1, '#c8c2b8']]); ctx.beginPath(); ctx.moveTo(cs[0] - 0.042 * q, cs[1] - 0.065 * q); ctx.lineTo(cs[0] + 0.042 * q, cs[1] - 0.065 * q); ctx.quadraticCurveTo(cs[0] + 0.04 * q, cs[1] - 0.01 * q, cs[0], cs[1] - 0.008 * q); ctx.quadraticCurveTo(cs[0] - 0.04 * q, cs[1] - 0.01 * q, cs[0] - 0.042 * q, cs[1] - 0.065 * q); ctx.fill();
    ctx.fillStyle = '#4a2a14'; ctx.beginPath(); ctx.ellipse(cs[0], cs[1] - 0.065 * q, 0.04 * q, 0.009 * q, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e8e2d8'; ctx.lineWidth = Math.max(1.5, 0.008 * q); ctx.beginPath(); ctx.arc(cs[0] + 0.05 * q, cs[1] - 0.04 * q, 0.016 * q, -1.4, 1.4); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, y = cs[1] - 0.07 * q - u * 0.22 * q, x = cs[0] + Math.sin(u * 6 - t * 2.1 + k * 2) * u * 0.025 * q - u * u * 0.03 * q; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = `rgba(240,236,230,${0.14 - k * 0.05})`; ctx.lineWidth = Math.max(1, (0.008 + k * 0.01) * q); ctx.stroke(); }
    ctx.restore();
    const sb = P(-0.12, 0.72, 0.08); ctx.fillStyle = '#e8e4dc'; ctx.beginPath(); ctx.ellipse(sb[0], sb[1] - 0.025 * q, 0.035 * q, 0.03 * q, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#c8b898'; ctx.beginPath(); ctx.ellipse(sb[0], sb[1] - 0.055 * q, 0.012 * q, 0.008 * q, 0, 0, TAU); ctx.fill();
    const pp = P(-0.02, 0.722, 0.16); ssPaper(ctx, pp[0], pp[1], 0.24 * q, 0.04 * q, -0.06, 1, Lt, { seed: 7 });
}
// a long flower trough at the lower right (precast concrete, red geraniums and trailing green), sliding into frame
function sBTrough(ctx, C, t, Lt) {
    const X0 = -0.62, X1 = 0.55, Z0 = 1.02, Z1 = 1.32, Hh = 0.3, q = C.f / Z0;
    sBLongShadow(ctx, C, [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], 0.5, 0.3);
    const Q = (pts, fill) => { ctx.beginPath(); pts.forEach(([X, Y, Z], i) => { const p = cvP(C, X, Y, Z); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    Q([[X0, Hh, Z0], [X1, Hh, Z0], [X1, Hh, Z1], [X0, Hh, Z1]], '#4a3a2a');
    { const a = cvP(C, X0, 0, Z0), b = cvP(C, X1, Hh, Z0); Q([[X0, 0, Z0], [X1, 0, Z0], [X1, Hh, Z0], [X0, Hh, Z0]], lg(ctx, 0, b[1], 0, a[1], [[0, '#b8ac98'], [1, '#8a806e']])); }
    Q([[X0, Hh - 0.03, Z0 - 0.004], [X1, Hh - 0.03, Z0 - 0.004], [X1, Hh, Z0 - 0.004], [X0, Hh, Z0 - 0.004]], '#d8ccb4');
    ctx.save(); ctx.strokeStyle = 'rgba(70,60,50,0.3)'; ctx.lineWidth = 1.5; for (let x = X0 + 0.39; x < X1; x += 0.39) { const a = cvP(C, x, 0, Z0), b = cvP(C, x, Hh, Z0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore();
    // the plants: leaves in clumps, red flower heads, nodding in the wind
    const r = rngFrom(77);
    for (let k = 0; k < 70; k++) { const X = lerp(X0 + 0.04, X1 - 0.04, r()), Z = lerp(Z0 + 0.05, Z1 - 0.04, r()), hgt = 0.04 + r() * 0.13, sw = Math.sin(t * 2.2 + k) * 0.012 + 0.01 * Math.sin(t * 5.3 + k * 3);
        const p = cvP(C, X + sw, Hh + hgt, Z), b = cvP(C, X, Hh, Z), qq = C.f / Z;
        ctx.strokeStyle = '#3a5a2a'; ctx.lineWidth = Math.max(1, 0.006 * qq); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        ctx.fillStyle = ['#2e5a26', '#3a6a2e', '#4a7a34'][k % 3]; for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.ellipse(p[0] + (r() - 0.5) * 0.07 * qq, p[1] + (0.02 + r() * 0.05) * qq, 0.032 * qq, 0.022 * qq, r() * 3, 0, TAU); ctx.fill(); }
        if (k % 4 === 0) { ctx.fillStyle = k % 4 ? '#d8302a' : '#e84a3a'; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(p[0] + (r() - 0.5) * 0.035 * qq, p[1] + (r() - 0.5) * 0.03 * qq, 0.012 * qq, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(255,200,180,0.5)'; ctx.beginPath(); ctx.arc(p[0] - 0.008 * qq, p[1] - 0.008 * qq, 0.007 * qq, 0, TAU); ctx.fill(); } }
}
// a bicycle stand at the kerb (two galvanised hoops on a rail)
function sBBikeStand(ctx, C, X, Z) { const q = C.f / Z; ctx.save(); ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = Math.max(2, 0.025 * q); ctx.lineCap = 'round';
    for (const dx of [-0.35, 0.35]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, p = cvP(C, X + dx + 0.25 * Math.cos(a), 0.55 * Math.sin(a), Z + 0.1); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.restore(); }
// fallen linden leaves on the pavement: a few curled leaves, two of them turning over in the gusts
function sBLeaves(ctx, C, t) { const r = rngFrom(4410);
    for (let k = 0; k < 18; k++) { const X = -2.2 + r() * 3.2, Z = 1.35 + r() * 3.6, gust = Math.max(0, Math.sin(t * 1.3 + k)) ** 4, dx = (k % 5 === 0 ? -0.25 * smooth(span(t, 5.9 + k * 0.03, 6.6)) : 0) - 0.02 * gust, p = cvP(C, X + dx, 0.004, Z), q = C.f / Z;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(r() * 6 + (k % 5 === 0 ? t * 3 : gust * 0.4)); ctx.scale(1, 0.4 + 0.2 * r());
        ctx.fillStyle = ['#a8a040', '#c8a848', '#8a8a3a', '#b8803a'][k % 4]; ctx.beginPath(); ctx.moveTo(-0.035 * q, 0); ctx.quadraticCurveTo(0, -0.03 * q, 0.035 * q, 0); ctx.quadraticCurveTo(0, 0.03 * q, -0.035 * q, 0); ctx.fill();
        ctx.strokeStyle = 'rgba(80,70,30,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-0.03 * q, 0); ctx.lineTo(0.03 * q, 0); ctx.stroke(); ctx.restore(); } }
// a dropped newspaper page sliding over the pavement in the gusts (5.95 and 6.75): the wind gets under its upwind
// edge, which billows up in a curve and flutters while the gust lasts; the page skates to the left, fast at first and
// then slowed by the friction of the stone, and its edge drops back flat; each gust rolls a soft hump under the sheet
// from the upwind edge to the downwind one. Its columns and photograph bend with it.
function sBNewsPage(ctx, C, t) {
    // skid profile: starts from rest, peaks early, long friction tail (1-(1-s)^4(1+4s))
    const skid = s => { s = clamp(s); return 1 - Math.pow(1 - s, 4) * (1 + 4 * s); };
    const s1 = span(t, 5.95, 6.45), s2 = span(t, 6.75, 7.2), g1 = skid(s1), g2 = skid(s2);
    const X = -0.35 - 0.28 * g1 - 0.22 * g2, Z = 1.72 - 0.05 * g1, rot = -0.25 - 0.18 * g1 - 0.1 * g2;
    // gust envelope: the edge rises quickly, holds while the page skates, drops as it slows (a little bounce on landing)
    const env = s => s <= 0 || s >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(s, 0.7)), 1.3);
    const e1 = env(s1), e2 = 0.8 * env(s2), lift = e1 + e2, fl = lift * (0.82 + 0.18 * Math.sin(2 * Math.PI * 6.5 * (t - 5.95)));
    const land = (s, a) => s > 0.78 && s < 1 ? a * Math.sin(Math.PI * (s - 0.78) / 0.22) : 0, bounce = land(s1, 0.006) + land(s2, 0.004);
    const w = 0.42, d = 0.3, c = Math.cos(rot), sn = Math.sin(rot);
    // the height of the sheet at (u, v): a billow rising toward the upwind (u = 1) edge, strongest at the near corner,
    // a travelling ripple along it while it flutters, the old fold ridge at u = 0.15
    const H = (u, v) => { const b = Math.pow(clamp((u - 0.42) / 0.58), 2.2) * (1 - 0.55 * v), rip = 0.006 * lift * Math.sin(2 * Math.PI * (3.2 * (t - 5.95) - 1.4 * v)) * b;
        // the gust rolling under the sheet: a soft hump that travels from the upwind edge to the downwind one
        const roll = (sg, a) => sg > 0 && sg < 1 ? a * Math.sin(Math.PI * sg) * Math.exp(-Math.pow((u - (1.15 - 1.45 * sg)) / 0.17, 2)) * (1 - 0.35 * v) : 0;
        return 0.004 + bounce * b + 0.075 * fl * b + rip + roll(s1, 0.032) + roll(s2, 0.024) + 0.008 * Math.exp(-Math.pow((u - 0.15) / 0.06, 2)); };
    const corner = (u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * d; return cvP(C, X + x * c - z * sn, H(u, v), Z + x * sn + z * c); };
    sBLongShadow(ctx, C, [[X - 0.2, Z - 0.12], [X + 0.2, Z - 0.12], [X + 0.2, Z + 0.12], [X - 0.2, Z + 0.12]], 0.05 + 0.1 * lift, 0.18);
    // the outline, sampled along each edge so the billow reads as a curve
    const N = 10, edge = [];
    for (let i = 0; i <= N; i++) edge.push(corner(i / N, 0)); for (let i = 1; i <= N; i++) edge.push(corner(1, i / N));
    for (let i = N - 1; i >= 0; i--) edge.push(corner(i / N, 1)); for (let i = N - 1; i > 0; i--) edge.push(corner(0, i / N));
    ctx.beginPath(); edge.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = '#ece6d6'; ctx.fill(); ctx.strokeStyle = 'rgba(90,80,60,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.clip();
    const quad = (u0, v0, u1, v1) => { ctx.beginPath(); for (let i = 0; i <= 4; i++) { const p = corner(lerp(u0, u1, i / 4), v0); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } for (let i = 4; i >= 0; i--) { const p = corner(lerp(u0, u1, i / 4), v1); ctx.lineTo(p[0], p[1]); } ctx.closePath(); };
    ctx.fillStyle = 'rgba(30,30,34,0.8)'; quad(0.08, 0.08, 0.92, 0.2); ctx.fill();
    ctx.fillStyle = 'rgba(110,106,100,0.7)'; quad(0.08, 0.26, 0.45, 0.6); ctx.fill();
    ctx.strokeStyle = 'rgba(40,40,46,0.45)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) for (const [u0, u1] of [[0.52, 0.92], [0.08, 0.45]]) { const v = 0.28 + i * 0.075; if (u0 < 0.5 && v < 0.62) continue; ctx.beginPath(); for (let j = 0; j <= 5; j++) { const p = corner(lerp(u0, u1, j / 5), v); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    // the billowed part turns its face from the low sun: a soft shade that grows with the lift, the crest catching light
    if (lift > 0.02) { ctx.fillStyle = `rgba(70,60,50,${(0.22 * lift).toFixed(3)})`; quad(0.6, 0, 1, 1); ctx.fill();
        ctx.strokeStyle = `rgba(255,248,230,${(0.5 * lift).toFixed(3)})`; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const p = corner(0.985, i / 6); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.restore();
}
// the pigeons of the near pavement: each walks a few steps (the head thrusting forward on each step, then held while
// the body catches up), stops, pecks, walks again; its own tempo and heading
const sB_PIGEONS = [{ X: -0.95, Z: 2.25, h: 0.4, v: 0.16, f: 3.1, seed: 41, ph: 0.1 }, { X: -0.45, Z: 2.6, h: 2.9, v: 0.12, f: 2.6, seed: 43, ph: 0.55 }, { X: -0.15, Z: 2.05, h: 3.6, v: 0.14, f: 3.4, seed: 47, ph: 0.3 }];
function sBPigeonWalk(ctx, C, t, pg) {
    const per = 1.4 + pg.seed % 3 * 0.2, u = ((t / per + pg.ph) % 1 + 1) % 1, walking = u < 0.55, cyc = (t - sB_T0) / per + pg.ph;
    // distance: integral of walking phases (whole cycles plus the part of this one)
    const n = Math.floor(cyc), part = Math.min(cyc - n, 0.55), stepT = (cyc - n) * per * pg.f, dist = pg.v * per * (n * 0.55 + part) - (walking ? 0.012 * (1 - (stepT % 1)) : 0);
    const X = pg.X + Math.cos(pg.h) * dist, Z = pg.Z + Math.sin(pg.h) * dist * 0.5, p = cvP(C, X, 0, Z), q = C.f / Z, dir = Math.cos(pg.h) >= 0 ? 1 : -1;
    const thrust = walking ? Math.pow(Math.sin(Math.PI * (stepT % 1)), 2) : 0, peck = walking ? 0 : Math.pow(Math.max(0, Math.sin((u - 0.55) / 0.45 * Math.PI * 3)), 4), leg = walking ? Math.sin(stepT * Math.PI) : 0;
    contactShadow(ctx, p[0], p[1], 0.18 * q, 0.3);
    const s = q * 0.0045, d = dir;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s * d, s);
    ctx.strokeStyle = '#c86a6a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-4 - 5 * leg, 2); ctx.moveTo(6, -6); ctx.lineTo(7 + 5 * leg, 2); ctx.stroke();
    ctx.fillStyle = '#7a7e88'; ellipse(ctx, 0, -18 - 1.5 * Math.abs(leg), 26, 15, -0.15 + 0.08 * peck); ctx.fill(); ctx.fillStyle = '#5a5e68'; ellipse(ctx, -8, -20, 20, 9, -0.2); ctx.fill();
    ctx.fillStyle = '#6a7480'; ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-40, -14 - 4 * peck); ctx.lineTo(-24, -10); ctx.fill();
    const hx = 22 + thrust * 9 + peck * 8, hy = -30 + peck * 22; ctx.fillStyle = '#4a7a7a'; ellipse(ctx, 16 + thrust * 4 + peck * 4, -26 + peck * 10, 8, 9); ctx.fill(); ctx.fillStyle = '#6a6e78'; ellipse(ctx, hx, hy, 8, 7); ctx.fill();
    ctx.fillStyle = '#e8a060'; ctx.beginPath(); ctx.moveTo(hx + 6, hy); ctx.lineTo(hx + 13, hy + 2); ctx.lineTo(hx + 6, hy + 3); ctx.fill(); ctx.fillStyle = '#e87a3a'; ellipse(ctx, hx + 2, hy - 2, 1.8, 1.8); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- S04 · Norrmalmstorg, the morning (5.455 – 7.273)
// The cut from the night vault to the morning of 23 August: the square in the low sun, the Kreditbanken building
// closing the street. Two people come toward the lens over the near pavement (she steps on the kicks, her bag
// swinging; he hurries, briefcase in hand); behind them the traffic of 1973 passes both ways with its wheels turning,
// a cyclist by the kerb, the bus beyond the square; on the square people cross at their own pace, a man reads his
// paper by the kiosk and lowers it to watch a car, two neighbours talk at the corner, pigeons lift off on 6.364.
shot2(5.4545, 7.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 37), u = easeInOut(clamp(lt / 1.818), 2), d = t - sB_T0, Q = sB_SQ;
    const C = cvCam({ f: lerp(890, 915, u), cx: 540 + hh.x, hy: 1170 + hh.y, X: lerp(-0.95, -0.8, u), Y: 1.02 });
    const Lt = SS_LT_ST, ex = [], P = sB_P;
    // traffic: the near lane drives right, the far lane left (right-hand traffic); wheels turn with the distance
    const car = (X, Z, dir, c, dist, o = {}) => ex.push({ z: Z, f: () => sBCar70(ctx, C, Object.assign({ X, Z, dir, col: c, dist, seed: X }, o)) });
    { const xa = -6.4 + 10.5 * d; car(xa, Q.laneN, 1, '#c8782a', xa); const xb = -27 + 10.5 * d; car(xb, Q.laneN, 1, '#5a6a3a', xb, { estate: true }); }
    { const xc = 10.5 - 8.6 * d; car(xc, Q.laneF, -1, '#8aa8c8', -xc); const xd = 25 - 8.6 * d; car(xd, Q.laneF, -1, '#7a2a24', -xd, { estate: true }); }
    car(1.55, 19.5, 1, '#d8c8a0', 0, { ax: 'z' }); car(-4.4, 26, -1, '#3a4a6a', 0, { ax: 'z' });   // parked along the main street
    ex.push({ z: 38.5, f: () => { const X = 19 - 6.5 * d, p = cvP(C, X, 0, 38.5); sBBus(ctx, p[0], p[1], C.f / 38.5, -1, -X); } });
    // the cyclist by the kerb (a woman on a step-through bike, pedalling; she passes behind the near walkers)
    ex.push({ z: Q.cyc, f: () => sBCyclist(ctx, C, -9.5 + 5.2 * d, Q.cyc, P.cy, Lt, t, 5.2 * d) });
    // the walkers
    for (const w of sB_WALK) { const o = Object.assign({ t0: sB_T0, tRef: sB_T0 }, w);
        if (w.freeArm) o.arms = W => { const lag = ssWalkPose(C, P[w.P], t - 0.06, Object.assign({ persp: true }, o)), A = ssWalkArm(lag, w.freeArm, W.sockets[w.freeArm < 0 ? 'L' : 'R'], 1.3, { flex: 0.14, out: 12 }); return { [w.freeArm < 0 ? 'L' : 'R']: { w: A.w, elbow: A.elbow, hand: { pose: 'relaxed', roll: 0.25, size: 0.86 } } }; };
        ex.push({ z: sBWalkZ(o, t), f: () => sBWalk(ctx, C, P[w.P], Lt, t, o) }); }
    // the reader by the kiosk: he lowers the paper to watch the car go by, then goes back to it
    const look = smooth(span(t, 6.0, 6.25)) * (1 - smooth(span(t, 6.8, 7.1)));
    ex.push({ z: 14.1, f: () => ssCustomer(ctx, C, 6.4, 14.1, P.rd, Lt, t, { yaw: lerp(0.3, -0.2, look), pose: 'paper', ex: { yaw: lerp(0.2, -0.45, look), lookY: lerp(0.45, 0.05, look), lookX: lerp(0.2, -0.7, look), pitch: lerp(0.12, 0, look) } }) });
    // the man at the kiosk, paying: his hand goes out with the coins on the beat
    ex.push({ z: 14.2, f: () => sBStand(ctx, C, 3.75, 14.2, P.k1, Lt, t, { yaw: 0.55, ex: { lookX: 0.8, yaw: 0.5 }, arms: (sL, sR, s) => { const r = smooth(span(t, 5.9, 6.2)) * (1 - smooth(span(t, 6.7, 7.0))); return { R: { w: [sR[0] + lerp(40, 330, r) * s, sR[1] + lerp(980, 520, r) * s], elbow: [sR[0] + lerp(50, 170, r) * s, sR[1] + lerp(510, 420, r) * s], hand: { pose: r > 0.5 ? 'pinch' : 'relaxed', roll: 0.6 } } }; } }) });
    // two neighbours talking at the corner: he gestures, she laughs and nods
    ex.push({ z: 13.9, f: () => sBStand(ctx, C, -5.35, 13.9, P.pb, Lt, t, { yaw: -0.5, ex: { lookX: -0.8, yaw: -0.45, jaw: 0.12 * Math.max(0, Math.sin(t * 9)) * (t < 6.6 ? 1 : 0), browUp: 0.2 }, arms: (sL, sR, s) => { const g = 0.5 + 0.5 * Math.sin(t * 3.2), up = smooth(span(t, 5.6, 5.85)) * (1 - smooth(span(t, 6.7, 7.0))); return { L: { w: [sL[0] - lerp(30, 250 + 40 * g, up) * s, sL[1] + lerp(990, 520 - 60 * g, up) * s], elbow: [sL[0] - lerp(40, 120, up) * s, sL[1] + lerp(510, 460, up) * s], hand: { pose: up > 0.5 ? 'open' : 'relaxed', roll: 0.3 } } }; } }) });
    ex.push({ z: 13.45, f: () => sBStand(ctx, C, -6.15, 13.45, P.pa, Lt, t, { yaw: 0.45, ex: Object.assign({}, CVX.smile, { lookX: 0.8, yaw: 0.4, pitch: 0.06 * Math.max(0, Math.sin(t * 4.4)) * (t > 6.5 ? 1 : 0), smile: t > 6.5 ? 0.7 : 0.35 }), arms: (sL, sR, s) => ({ L: { w: [sL[0] + 120 * s, sL[1] + 820 * s], elbow: [sL[0] - 30 * s, sL[1] + 520 * s], hand: { pose: 'hold', roll: 1.2 }, handFn: (c, q) => { ssBagDraw(c, q.wx, q.wy, 0.05 * Math.sin(t * 1.3), 0.24 * SS_UPM, 0.17 * SS_UPM, { col: '#3a5a6a' }, Lt, s); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, -1, P.pa.skin, Lt, { pose: 'hold', roll: 1.2, size: 0.86 }); } } }) }) });
    // pigeons pecking on the cobbles by the kiosk; three of them lift off on the beat at 6.364 as the walker passes
    for (let k = 0; k < 7; k++) { const Z = 13.0 + (k % 4) * 0.28, X = 3.2 + k * 0.42, lift = k % 2 === 0 && k < 6 ? clamp((t - 6.3636 - k * 0.03) / 0.9) : 0;
        ex.push({ z: Z, f: () => { const q = C.f / Z; if (lift <= 0) { const p = cvP(C, X, 0, Z); cvPigeon(ctx, p[0], p[1], q * 0.0045, t, 31 + k, { shade: '#5a5a78' }); }
            else { const p = cvP(C, X + lift * (2.5 + k * 0.3), lift * (3.4 + k * 0.2) - 0.6 * lift * lift, Z); sBPigeonFly(ctx, p[0], p[1], q * 0.0042, t, k, 1); } } }); }
    // the near pavement, dressed to the frame's edges (all sharp): the café's corner at the lower left (a marble table,
    // a bentwood chair, coffee steaming), its board and the postbox further back; a long flower trough sliding in at the
    // lower right; a parked bicycle in its stand at the kerb; pigeons walking and pecking; a dropped newspaper page
    // sliding in the gusts; fallen linden leaves; the long shadows of the morning
    ex.push({ z: 4.4, f: () => ssMenuBoard(ctx, C, -3.3, 4.4, Lt) });
    ex.push({ z: 5.6, f: () => ssPostbox(ctx, C, -4.2, 5.6) });
    ex.push({ z: 5.8, f: () => { sBBikeStand(ctx, C, -0.35, 5.8); ssBike70(ctx, C, -0.35, 5.75, Lt, { col: '#2a6a5a', dir: -1, flowers: true }); } });
    ex.push({ z: 6.0, f: () => sBShadowsNear(ctx, C, t) });
    ex.push({ z: 5.9, f: () => sBLeaves(ctx, C, t) });
    ex.push({ z: 1.62, f: () => sBNewsPage(ctx, C, t) });
    for (const pg of sB_PIGEONS) ex.push({ z: pg.Z, f: () => sBPigeonWalk(ctx, C, t, pg) });
    ex.push({ z: 1.4, f: () => sBCafeCorner(ctx, C, t, Lt) });
    ex.push({ z: 1.05, f: () => sBTrough(ctx, C, t, Lt) });
    sBSquare(ctx, t, C, { extra: ex });
    ssMotes(ctx, t, 0, 0, W, H, 40, '#fff2d8', 0.22, 37, { rise: 0.1 });
}, { post: { grade: 'rgba(170,130,70,0.1)', vig: 0.75 }, name: 'S04 V2 Norrmalmstorg, the morning of 23 August 1973' });
// the long shadows of the morning across the near pavement (a lamp post and the trees out of frame, right)
function sBShadowsNear(ctx, C, t) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const sh = (pts, a) => { cvQuad(ctx, C, pts); ctx.fillStyle = `rgba(110,96,120,${a})`; ctx.fill(); };
    sh([[1.6, 0.001, 5.4], [1.75, 0.001, 5.4], [-3.8, 0.001, 2.6], [-4.05, 0.001, 2.6]], 0.45);
    ctx.filter = 'blur(10px)';
    for (let k = 0; k < 6; k++) { const sw = Math.sin(t * 0.9 + k) * 0.06, z = 1.6 + k * 0.62; cvQuad(ctx, C, [[3.2, 0.001, z], [3.2, 0.001, z + 0.3], [-1.6 + sw, 0.001, z + 0.08], [-1.95 + sw, 0.001, z - 0.16]]); ctx.fillStyle = 'rgba(120,104,128,0.3)'; ctx.fill(); }
    ctx.restore();
}
// a woman cycling by the kerb (a step-through bicycle side on, the wheels and the cranks turning with the distance;
// she sits upright turned three-quarters to the lens, her feet on the pedals, her hands on the bars)
function sBCyclist(ctx, C, X, Z, P, Lt, t, dist) {
    const p = cvP(C, X, 0, Z), q = C.f / Z, r = 0.33, wb = 0.54, cr = dist / r * 0.5;   // the cranks: one turn per two wheel turns (gear)
    if (p[0] < -300 || p[0] > W + 300) return;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    contactShadow(ctx, 0, 0, q * 1.3, 0.35);
    const wheel = x => { ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = Math.max(2, q * 0.04); ctx.beginPath(); ctx.arc(x * q, -r * q, r * q * 0.95, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,202,208,0.6)'; ctx.lineWidth = Math.max(1, q * 0.005); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + dist / r; ctx.beginPath(); ctx.moveTo(x * q, -r * q); ctx.lineTo(x * q + Math.cos(a) * r * q * 0.9, -r * q + Math.sin(a) * r * q * 0.9); ctx.stroke(); }
        ctx.fillStyle = '#9a9ca0'; ctx.beginPath(); ctx.arc(x * q, -r * q, q * 0.03, 0, TAU); ctx.fill(); };
    wheel(-wb); wheel(wb);
    const bb = [0, -r * 0.95], seat = [-0.22, -0.86], head = [0.4, -0.88], c = '#8a2a2a';
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, q * 0.032); ctx.beginPath(); ctx.moveTo(-wb * q, -r * q); ctx.lineTo(bb[0] * q, bb[1] * q); ctx.lineTo(seat[0] * q, seat[1] * q); ctx.moveTo(-wb * q, -r * q); ctx.lineTo((seat[0] + 0.02) * q, (seat[1] + 0.1) * q);
    ctx.moveTo(bb[0] * q, bb[1] * q); ctx.quadraticCurveTo(0.22 * q, -0.42 * q, head[0] * q, (head[1] + 0.12) * q); ctx.moveTo(head[0] * q, head[1] * q); ctx.lineTo(wb * q, -r * q); ctx.stroke();
    ctx.strokeStyle = '#d8dade'; ctx.lineWidth = Math.max(2, q * 0.02); ctx.beginPath(); ctx.moveTo(head[0] * q, head[1] * q); ctx.lineTo((head[0] - 0.03) * q, (head[1] - 0.12) * q); ctx.quadraticCurveTo((head[0] - 0.2) * q, (head[1] - 0.16) * q, (head[0] - 0.24) * q, (head[1] - 0.08) * q); ctx.stroke();
    ctx.fillStyle = '#4a2a18'; ctx.beginPath(); ctx.ellipse((seat[0] - 0.04) * q, (seat[1] - 0.04) * q, q * 0.12, q * 0.035, 0.08, 0, TAU); ctx.fill();
    // the cranks and pedals (screen space, metres → px)
    const ped = sd => { const a = cr + (sd > 0 ? 0 : Math.PI); return [bb[0] + Math.cos(a) * 0.17, bb[1] + Math.sin(a) * 0.17]; };
    ctx.strokeStyle = '#6a6c70'; ctx.lineWidth = Math.max(2, q * 0.02); for (const sd of [-1, 1]) { const pp = ped(sd); ctx.beginPath(); ctx.moveTo(bb[0] * q, bb[1] * q); ctx.lineTo(pp[0] * q, pp[1] * q); ctx.stroke(); }
    // the rider: a cvFig2 placed so that her hip sits on the saddle; legs solved to the pedals in the rig's plane
    const G = CV2_FULL.adult, s = 0.23 * C.f / Z / 435, U = SS_UPM, by = 0.5, sxv = Math.sin(by * 1.15);
    const fo0 = { bodyYaw: by, weight: 0, legs: { L: { th: 0, kn: 0 }, R: { th: 0, kn: 0 } } }, S0 = cvFig2Solve(P, fo0);
    const hipW = [seat[0] + 0.02, seat[1] - 0.06];   // the hip joint in metres (screen plane), above the saddle
    const legs = {}; for (const sd of [-1, 1]) { const pp = ped(sd), f = (pp[0] - hipW[0]) * U / sxv, dv = (pp[1] - hipW[1]) * U - G.ank * 0.8, D = clamp(Math.hypot(f, dv), 200, G.L1 + G.L2 - 4), phi = Math.atan2(f, dv);
        const al = Math.acos(clamp((G.L1 * G.L1 + D * D - G.L2 * G.L2) / (2 * G.L1 * D), -1, 1)), be = Math.acos(clamp((G.L2 * G.L2 + D * D - G.L1 * G.L1) / (2 * G.L2 * D), -1, 1));
        legs[sd < 0 ? 'L' : 'R'] = { th: phi + al, kn: al + be, ab: 0.02, fa: 0.15, fd: 0.8 }; }
    const fo = { bodyYaw: by, weight: 0, legs, hem: CV2_BODY.adultFull.hip[1] + 40, ex: { yaw: 0.35, lookX: 0.5, blink: hxBlink(t, 909, 3.0), hairLag: 0.15 + 0.05 * Math.sin(t * 7), pitch: 0.04 } };
    const S = cvFig2Solve(P, fo), Hl = S.legs[-1].H, y0 = hipW[1] * q - (Hl[1] - S.low) * s, x0 = hipW[0] * q - Hl[0] * s;
    const sk = sd => cvFig2Socket(x0, y0, s, P, fo, sd), hb = [(head[0] - 0.22) * q, (head[1] - 0.1) * q];
    fo.arms = { L: { w: [hb[0] - 10 * s, hb[1]], elbow: [sk(-1)[0] + 160 * s, sk(-1)[1] + 380 * s], hand: { pose: 'fist', roll: 1.0 } }, R: { w: [hb[0] + 30 * s, hb[1] + 10 * s], elbow: [sk(1)[0] + 200 * s, sk(1)[1] + 360 * s], hand: { pose: 'fist', roll: 1.0 } } };
    cvFig2(ctx, x0, y0, s, P, fo, Lt, t);
    // the basket in front (over her hands' level), mudguard
    ctx.fillStyle = '#b8884a'; ctx.beginPath(); ctx.moveTo((head[0] + 0.02) * q, (head[1] - 0.02) * q); ctx.lineTo((head[0] + 0.32) * q, (head[1] - 0.02) * q); ctx.lineTo((head[0] + 0.28) * q, (head[1] + 0.2) * q); ctx.lineTo((head[0] + 0.05) * q, (head[1] + 0.2) * q); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// ================================================================ S05 · the hall at ten past ten (7.273 – 9.091)
// The hall, wide, as in V1 but occupied and working. The woman in the mustard knit comes in from the doors toward the
// queue, diagonally toward the lens, stepping on the kicks, her handbag swinging on its pendulum; a man in a grey suit
// comes in behind her with his briefcase; a customer who has been served walks back along the counter; a clerk carries
// a ledger behind the tellers. The queue at the rope shifts its weight (the man at its head checks his watch, then looks
// round at her); at the windows people lean, read, wait. The tellers work: Sven is on the telephone (the cord curling
// to the dial set on his desk), Maj stamps on the beats, Elin types; green desk lamps, ledgers, trays of forms. At the
// writing desk a man fills in a slip; a porter by the doors. Nobody here moves in step with anybody else.
// a figure with its reflection in the polished floor: fn(c) draws it into an offscreen layer (the shot's transform kept);
// the layer is drawn flipped about the floor line yF, faded over depth px and a touch soft, at alpha a, then itself
function sBReflected(ctx, yF, a, depth, fn) {
    const T = ctx.getTransform(), off = pooled('sBrefl', W, H), oc = off.getContext('2d'); oc.setTransform(T); fn(oc);
    const yD = T.d * yF + T.f, dD = depth * T.d, rf = pooled('sBrefl2', W, H), rc = rf.getContext('2d');
    rc.save(); rc.translate(0, 2 * yD); rc.scale(1, -1); rc.drawImage(off, 0, 0); rc.restore();
    rc.clearRect(0, 0, W, Math.max(0, yD)); rc.globalCompositeOperation = 'destination-in'; rc.fillStyle = lg(rc, 0, yD, 0, yD + dD, [[0, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,0)']]); rc.fillRect(0, yD, W, H - yD); rc.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.filter = 'blur(1.5px)'; ctx.drawImage(rf, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0); ctx.restore();
}
// the writing desk's front closed down to a plinth (a panel of teak with a recessed field), so nothing shows through it
function sBDeskFront(ctx, C, X0, X1, Z) {
    if (Z - C.Z0 < 0.3) return; const Cz = { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y };
    ssHQ(ctx, C, [[X0 + 0.02, 0.04, Z], [X1 - 0.02, 0.04, Z], [X1 - 0.02, 0.9, Z], [X0 + 0.02, 0.9, Z]]); { const a = ssHP(C, X0, 0.5, Z), b = ssHP(C, X1, 0.5, Z); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#4a2a14'], [0.5, '#6a3c1c'], [1, '#4a2812']]); ctx.fill(); }
    ssTexZ(ctx, Cz, Z - C.Z0, X0, X1, 0.04, 0.9, 'wood', 0.8, 'overlay', 0.6);
    ssHQ(ctx, C, [[X0 + 0.12, 0.16, Z - 0.001], [X1 - 0.12, 0.16, Z - 0.001], [X1 - 0.12, 0.78, Z - 0.001], [X0 + 0.12, 0.78, Z - 0.001]]); ctx.strokeStyle = 'rgba(30,14,4,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,150,0.18)'; ctx.lineWidth = 1; ctx.stroke();
    ssHQ(ctx, C, [[X0, 0, Z - 0.01], [X1, 0, Z - 0.01], [X1, 0.05, Z - 0.01], [X0, 0.05, Z - 0.01]]); ctx.fillStyle = '#2a160a'; ctx.fill();
}
// a 1970s teak bank bench at the lower left (slatted seat and back on black steel legs), a customer on it reading the
// bank's brochure: both feet on the floor, the booklet open on his lap; he glances up at the woman passing on 7.9,
// back down, and turns a page on 8.35 (partly cropped by the frame's left edge)
const sB_RD = ssPerson70(7438, { female: false, over: { top: 'knit70', knitCol: '#6a6a30', legs: '#3a2a1e' } });
function sBBenchReader(ctx, C, t, Lt, dx = 0) {
    const X0 = -2.35 + dx, X1 = -1.14 + dx, Zf = 1.25, Zb = 1.62, Y = 0.44, Q = (pts, fill) => { ssHQ(ctx, C, pts); ctx.fillStyle = fill; ctx.fill(); };
    sBLongShadowH(ctx, C, [[X0, Zf], [X1, Zf], [X1, Zb], [X0, Zb]], 0.25);
    // the back slats and the legs behind the seat
    for (const x of [X0 + 0.1, X1 - 0.1]) Q([[x - 0.025, 0, Zb], [x + 0.025, 0, Zb], [x + 0.025, 0.86, Zb], [x - 0.025, 0.86, Zb]], '#1e1a1a');
    for (let k = 0; k < 3; k++) { const y0 = 0.55 + k * 0.1; Q([[X0, y0, Zb + 0.01], [X1, y0, Zb + 0.01], [X1, y0 + 0.07, Zb + 0.01], [X0, y0 + 0.07, Zb + 0.01]], k % 2 ? '#8a5228' : '#7a4620'); }
    // the seat slats and the front legs (under him)
    for (let k = 0; k < 3; k++) { const z0 = Zf + k * 0.12; Q([[X0, Y, z0], [X1, Y, z0], [X1, Y, z0 + 0.09], [X0, Y, z0 + 0.09]], k % 2 ? '#9a6232' : '#8a5428'); }
    Q([[X0, Y - 0.05, Zf], [X1, Y - 0.05, Zf], [X1, Y, Zf], [X0, Y, Zf]], '#5a3418');
    for (const x of [X0 + 0.1, X1 - 0.1]) Q([[x - 0.025, 0, Zf + 0.02], [x + 0.025, 0, Zf + 0.02], [x + 0.025, Y - 0.05, Zf + 0.02], [x - 0.025, Y - 0.05, Zf + 0.02]], '#1e1a1a');
    // the reader (feet on the floor in front of the seat, thighs along it, the booklet open on his lap)
    const zr = 1.47 - C.Z0, F = ssHP(C, -1.42 + dx, 0, 1.12), sF = 0.23 * C.f / (1.12 - C.Z0) / 435, look = smooth(span(t, 7.85, 8.0)) * (1 - smooth(span(t, 8.2, 8.35))), turn = clamp((t - 8.35) / 0.28);
    const fo = { bodyYaw: 0.42, weight: 0.0, floorTilt: C.Y / zr, hem: CV2_BODY[sB_RD.female ? 'adultFull' : 'manFull'].hip[1] + 40,
        legs: { L: { th: 1.42, kn: 1.5, ab: 0.12, fd: 0.35 }, R: { th: 1.36, kn: 1.46, ab: 0.05, fa: 0.04, fd: 0.55 } },
        ex: { yaw: lerp(0.3, 0.5, look), lookX: lerp(0.2, 0.9, look), lookY: lerp(0.75, 0.1, look), pitch: lerp(0.3, 0.05, look), blink: hxBlink(t, 77, 2.7), breath: 0.35 + 0.15 * Math.sin(t * 1.9) } };
    // seat height check: put the hips on the seat (the rig lands the lowest foot on F)
    const sL = cvFig2Socket(F[0], F[1], sF, sB_RD, fo, -1), sR = cvFig2Socket(F[0], F[1], sF, sB_RD, fo, 1);
    const lap = [(sL[0] + sR[0]) / 2 + 60 * sF, Math.max(sL[1], sR[1]) + 560 * sF];
    fo.arms = { L: { w: [lap[0] - 150 * sF, lap[1] - 20 * sF], elbow: [sL[0] - 70 * sF, sL[1] + 470 * sF], hand: { pose: 'hold', roll: 1.1, size: 0.86 } },
        R: { w: [lap[0] + 150 * sF - Math.sin(Math.PI * turn) * 120 * sF, lap[1] - 20 * sF - Math.sin(Math.PI * turn) * 80 * sF], elbow: [sR[0] + 80 * sF, sR[1] + 470 * sF], hand: { pose: turn > 0 && turn < 1 ? 'pinch' : 'hold', roll: 1.1, size: 0.86 } } };
    contactShadow(ctx, F[0], F[1], 0.55 * C.f / (1.12 - C.Z0), 0.3);
    cvFig2(ctx, F[0], F[1], sF, sB_RD, fo, Lt, t);
    // the brochure: two pages open on the lap, the right one turning over on 8.35
    { const bw = 230 * sF, bh = 300 * sF, x = lap[0], y = lap[1] - 120 * sF;
      const page = (sx, k, c) => { ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bw, -14 * sF); ctx.lineTo(bw, bh - 14 * sF); ctx.lineTo(0, bh); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,0.4)'; ctx.lineWidth = 1; ctx.stroke();
          if (k) { ctx.fillStyle = '#c8302a'; ctx.fillRect(bw * 0.12, bh * 0.1, bw * 0.76, bh * 0.16); ctx.fillStyle = 'rgba(40,40,50,0.45)'; for (let i = 0; i < 6; i++) ctx.fillRect(bw * 0.12, bh * (0.36 + i * 0.09), bw * (0.5 + 0.25 * hash(i + k)), Math.max(1, bh * 0.025)); } ctx.restore(); };
      page(-1, 1, '#f0ead8'); page(1, 2, '#f4eee0'); if (turn > 0 && turn < 1) page(Math.cos(Math.PI * turn), 3, turn < 0.5 ? '#f4eee0' : '#e8e0cc'); }

}
function sBLongShadowH(ctx, C, pts, a) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(4px)'; ssHQ(ctx, C, pts.map(([X, Z]) => [X + 0.25, 0.002, Z - 0.1])); ctx.fillStyle = `rgba(90,64,48,${a})`; ctx.fill(); ctx.restore(); }
// a brass-and-glass brochure stand at the lower right: four glass shelves on a brass frame, the bank's leaflets fanned
// on them (SPARA, LÅN, RESOR), one leaflet's corner lifting in the draught from the doors
function sBBrochureStand(ctx, C, X, Z, t, Lt) {
    const zr = Z - C.Z0; if (zr < 0.4) return; const P = (x, y) => ssHP(C, X + x, y, Z), q = C.f / zr, hw = 0.2;
    sBLongShadowH(ctx, C, [[X - hw, Z - 0.12], [X + hw, Z - 0.12], [X + hw, Z + 0.12], [X - hw, Z + 0.12]], 0.3);
    const brass = (x0, x1) => lg(ctx, x0, 0, x1, 0, [[0, '#6a4a1a'], [0.4, '#f0d080'], [0.6, '#c89a40'], [1, '#5a3a12']]);
    for (const sx of [-1, 1]) { const a = P(sx * hw, 0), b = P(sx * hw, 1.2); ctx.fillStyle = brass(a[0] - 0.012 * q, a[0] + 0.012 * q); ctx.fillRect(a[0] - 0.012 * q, b[1], 0.024 * q, a[1] - b[1]); }
    const cols = [['#c8302a', 'SPARA'], ['#2a5a8a', 'LÅN'], ['#e8b030', 'RESOR'], ['#3a7a4a', 'BOSPAR']];
    for (let k = 0; k < 4; k++) { const y = 0.3 + k * 0.26, l = P(-hw, y), r = P(hw, y);
        ctx.fillStyle = 'rgba(210,230,235,0.35)'; ctx.fillRect(l[0], l[1] - 0.01 * q, r[0] - l[0], 0.012 * q); ctx.fillStyle = brass(l[0], r[0]); ctx.fillRect(l[0], l[1], r[0] - l[0], 0.006 * q);
        for (let j = 0; j < 3; j++) { const lift = k === 2 && j === 1 ? 0.04 * Math.max(0, Math.sin(t * 3.1)) ** 3 : 0, cx = lerp(l[0], r[0], 0.2 + j * 0.3), w = 0.085 * q, h = 0.15 * q, rot = -0.08 + j * 0.06 - lift * 2;
            ctx.save(); ctx.translate(cx, l[1] - 0.012 * q); ctx.rotate(rot); ctx.fillStyle = col(mix(cols[(k + j) % 4][0], '#ffffff', 0.05 * j)); ctx.fillRect(-w / 2, -h, w, h); ctx.fillStyle = '#f4eee0'; ctx.fillRect(-w / 2 + 0.008 * q, -h + 0.012 * q, w - 0.016 * q, h * 0.35);
            ctx.fillStyle = '#2a1a12'; ctx.font = `800 ${0.022 * q}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cols[(k + j) % 4][1], 0, -h + 0.04 * q); ctx.restore(); } }
    { const a = P(-hw - 0.02, 1.2), b = P(hw + 0.02, 1.2); ctx.fillStyle = brass(a[0], b[0]); ctx.fillRect(a[0], a[1] - 0.012 * q, b[0] - a[0], 0.024 * q); }
    { const a = P(-hw - 0.05, 0), b = P(hw + 0.05, 0); ctx.fillStyle = brass(a[0], b[0]); ctx.fillRect(a[0], a[1] - 0.03 * q, b[0] - a[0], 0.03 * q); }
}
// a cast-brass heating grille let into the terrazzo (0.7 x 0.26 m): a frame and slots, the warm air shimmering above
function sBGrille(ctx, C, X, Z) {
    if (Z - C.Z0 < 0.4) return; const w = 0.35, d = 0.13, P = (x, z) => ssHP(C, X + x, 0.003, Z + z);
    ssHQ(ctx, C, [[X - w, 0.003, Z - d], [X + w, 0.003, Z - d], [X + w, 0.003, Z + d], [X - w, 0.003, Z + d]]); { const a = P(-w, 0), b = P(w, 0); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#8a6a2a'], [0.45, '#e8c878'], [1, '#7a5a22']]); ctx.fill(); }
    ctx.fillStyle = '#2a1c10'; for (let k = 0; k < 11; k++) { const x0 = -w + 0.05 + k * 0.058, x1 = x0 + 0.03; ssHQ(ctx, C, [[X + x0, 0.004, Z - d + 0.035], [X + x1, 0.004, Z - d + 0.035], [X + x1, 0.004, Z + d - 0.035], [X + x0, 0.004, Z + d - 0.035]]); ctx.fill(); }
}
const sB_HT0 = 7.2727;
const sB_HP = { q1: ssPerson70(7431, { female: false }), q2: ssPerson70(7432, { female: true }), en: ssPerson70(7433, { female: false, over: { top: 'blazer', blazer: '#5a5a60', tie: '#8a5a2a' } }),
    lw: ssPerson70(7434, { female: true }), wr: ssPerson70(7435, { female: false }), gd: ssPerson70(7436, { female: false, over: { top: 'blazer', blazer: '#2a3040', tie: '#2a2a30' } }),
    ck: ssPerson70(7437, { female: false, over: { top: 'shirt' } }) };
// a teller behind the glass (a bust: the counter hides the rest) whose arms work; armFn(A, s, D, sock) returns hvFace
// arms in screen space; D(X, Y, dz) projects a point of the teller's desk at her own depth (+dz further away)
function sBTeller(ctx, C, Z, P, ex, Lt, t, armFn) {
    const zr = Z - (C.Z0 || 0); if (zr < 0.8) return null;
    const A = ssAt(C, 3.05, 1.52, zr), s = A.s, D = (X, Y, dz) => ssHP(C, X, Y, Z + (dz || 0)); if (A.x > W + 30) return null;   // out of frame: not even an arm
    const e = Object.assign({ yaw: -0.4, lookX: -0.5, blink: hxBlink(t, P.seed || 3, 3.3), breath: 0.3 + 0.2 * Math.sin(t * 2 + Z) }, ex);
    const sock = sd => cv2Socket(A.x, A.y, s, P, e, {}, sd);
    hvFace(ctx, A.x, A.y, s, P, e, Lt, t, { arms: armFn ? armFn(A, s, D, sock) : { L: false, R: false } });
    return A;
}
// an elbow for a hand at w from the shoulder socket S: hanging, a little out to the side
function sBElbow(S, w, sd, s, k = 1) { return [lerp(S[0], w[0], 0.3) + sd * 110 * s * k, Math.max(S[1] + 380 * s, w[1] + 120 * s)]; }
// a green-shaded banker's lamp on a desk at the screen point p (q = px per metre): brass base and stem, the glass shade,
// the pull chain, a warm pool on the desk
function sBDeskLamp(ctx, p, q, lit = 1) {
    const x = p[0], y = p[1], k = q / 100;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y, 0, 30 * k, [[0, `rgba(255,214,140,${0.5 * lit})`], [1, 'rgba(255,214,140,0)']]); ctx.beginPath(); ctx.ellipse(x, y, 30 * k, 8 * k, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = lg(ctx, x - 9 * k, 0, x + 9 * k, 0, [[0, '#6a4a1a'], [0.45, '#f0d080'], [1, '#5a3a12']]); ctx.beginPath(); ctx.ellipse(x, y - 1 * k, 9 * k, 2.6 * k, 0, 0, TAU); ctx.fill();
    ctx.fillRect(x - 1.1 * k, y - 22 * k, 2.2 * k, 21 * k);
    // the shade: a half cylinder seen from the side, dark green glass with a light rim, opal inside
    const sy = y - 25 * k;
    ctx.fillStyle = '#f8e8b8'; ctx.beginPath(); ctx.ellipse(x, sy + 1.5 * k, 15 * k, 2.4 * k, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, sy - 7 * k, 0, sy + 2 * k, [[0, '#2a6a3a'], [0.6, '#145028'], [1, '#0a2a14']]); ctx.beginPath(); ctx.moveTo(x - 15 * k, sy + 1.5 * k); ctx.quadraticCurveTo(x - 14 * k, sy - 8 * k, x, sy - 8.5 * k); ctx.quadraticCurveTo(x + 14 * k, sy - 8 * k, x + 15 * k, sy + 1.5 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,230,170,0.55)'; ctx.lineWidth = Math.max(1, 0.8 * k); ctx.beginPath(); ctx.moveTo(x - 11 * k, sy - 5 * k); ctx.quadraticCurveTo(x - 4 * k, sy - 8 * k, x + 3 * k, sy - 7.6 * k); ctx.stroke();
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = Math.max(1, 0.5 * k); ctx.beginPath(); ctx.moveTo(x + 6 * k, sy + 2 * k); ctx.lineTo(x + 6 * k, sy + 9 * k); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, sy + 3 * k, 0, 18 * k, [[0, `rgba(255,236,190,${0.55 * lit})`], [1, 'rgba(255,236,190,0)']]); ctx.fillRect(x - 18 * k, sy - 10 * k, 36 * k, 30 * k); ctx.restore();
}
// the terrazzo of the customers' side, as laid in the sixties: brass divider strips every metre, panels a shade apart,
// a darker border band along the windows and the counter, and an inlaid medallion before the queue (a compass star in
// two tones inside brass rings)
function sBFloor(ctx, C, t) {
    const V = SS_HALL, zA = Math.max(C.Z0 + 0.35, -0.6), zB = V.Z1 - 0.2, xA = V.X0 + 0.4, xB = V.cX - 0.02, P = (X, Z) => ssHP(C, X, 0.003, Z), q = Z => C.f / Math.max(0.3, Z - C.Z0);
    ctx.save();
    // the panels: a faint checker of warmer and cooler terrazzo
    for (let x = Math.ceil(xA); x < xB; x += 1) for (let z = Math.ceil(zA); z < zB; z += 1) { const x2 = Math.min(xB, x + 1), z2 = Math.min(zB, z + 1); if (((x + z) & 1) === 0) continue;
        ssHQ(ctx, C, [[x, 0.003, z], [x2, 0.003, z], [x2, 0.003, z2], [x, 0.003, z2]]); ctx.fillStyle = 'rgba(120,84,54,0.07)'; ctx.fill(); }
    // the border bands (darker terrazzo) along the windows' wall and along the counter
    for (const [a, b] of [[V.X0, xA], [V.cX - 0.42, V.cX]]) { ssHQ(ctx, C, [[a, 0.003, zA], [b, 0.003, zA], [b, 0.003, zB], [a, 0.003, zB]]); ctx.fillStyle = 'rgba(96,58,36,0.32)'; ctx.fill(); }
    // the brass strips: lines across and along, thinning with the distance
    ctx.lineCap = 'butt';
    for (let z = Math.ceil(zA); z < zB; z += 1) { const a = P(xA, z), b = P(xB, z); ctx.strokeStyle = 'rgba(214,170,90,0.55)'; ctx.lineWidth = Math.max(0.8, 0.012 * q(z)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = Math.ceil(xA); x < xB; x += 1) for (let z = Math.ceil(zA) - 1; z < zB; z += 1) { const z0 = Math.max(zA, z), z1 = Math.min(zB, z + 1), a = P(x, z0), b = P(x, z1); ctx.strokeStyle = 'rgba(214,170,90,0.55)'; ctx.lineWidth = Math.max(0.8, 0.012 * q(z0)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (const x of [xA, V.cX - 0.42]) { const a = P(x, zA), b = P(x, zB); ctx.strokeStyle = 'rgba(224,180,96,0.7)'; ctx.lineWidth = Math.max(1, 0.016 * q(zA)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the medallion: rings and an eight-point star, in perspective (sampled points on the floor)
    const mX = -0.75, mZ = 2.05, R = 0.82; if (mZ - R > zA - 0.5) {
        const ring = (r, fill, stroke, w) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, p = P(mX + Math.cos(a) * r, mZ + Math.sin(a) * r); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); } };
        ring(R, 'rgba(90,52,34,0.42)', 'rgba(230,186,100,0.85)', Math.max(1, 0.016 * q(mZ)));
        ring(R * 0.86, 'rgba(232,214,180,0.5)', 'rgba(230,186,100,0.8)', Math.max(1, 0.012 * q(mZ)));
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r1 = k % 2 ? R * 0.55 : R * 0.82, wA = 0.21, tip = P(mX + Math.cos(a) * r1, mZ + Math.sin(a) * r1), l = P(mX + Math.cos(a - wA) * R * 0.2, mZ + Math.sin(a - wA) * R * 0.2), r = P(mX + Math.cos(a + wA) * R * 0.2, mZ + Math.sin(a + wA) * R * 0.2), c = P(mX, mZ);
            ctx.fillStyle = k % 2 ? 'rgba(120,70,40,0.55)' : 'rgba(150,92,46,0.7)'; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(l[0], l[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fill();
            ctx.fillStyle = k % 2 ? 'rgba(200,170,130,0.55)' : 'rgba(236,214,170,0.7)'; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fill(); }
        ring(R * 0.12, 'rgba(214,170,90,0.9)', null, 0);
    }
    ctx.restore();
}
// a chrome pedestal ashtray (1973): a weighted round base, a tall stem, a bowl of sand; a cigarette smoking on its rim
function sBAshtray(ctx, C, X, Z, t) {
    const zr = Z - C.Z0; if (zr < 0.4) return; const b = ssHP(C, X, 0, Z), q = C.f / zr, top = ssHP(C, X, 0.66, Z);
    contactShadow(ctx, b[0], b[1], 0.32 * q, 0.4);
    const chrome = (x0, x1) => lg(ctx, x0, 0, x1, 0, [[0, '#4a4a50'], [0.3, '#f4f4f8'], [0.55, '#9a9aa4'], [1, '#3a3a40']]);
    ctx.fillStyle = chrome(b[0] - 0.16 * q, b[0] + 0.16 * q); ctx.beginPath(); ctx.ellipse(b[0], b[1] - 0.015 * q, 0.16 * q, 0.035 * q, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = chrome(b[0] - 0.016 * q, b[0] + 0.016 * q); ctx.fillRect(b[0] - 0.016 * q, top[1], 0.032 * q, b[1] - top[1] - 0.02 * q);
    ctx.fillStyle = chrome(top[0] - 0.13 * q, top[0] + 0.13 * q); ctx.beginPath(); ctx.moveTo(top[0] - 0.13 * q, top[1] - 0.02 * q); ctx.lineTo(top[0] + 0.13 * q, top[1] - 0.02 * q); ctx.lineTo(top[0] + 0.07 * q, top[1] + 0.05 * q); ctx.lineTo(top[0] - 0.07 * q, top[1] + 0.05 * q); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.ellipse(top[0], top[1] - 0.02 * q, 0.12 * q, 0.018 * q, 0, 0, TAU); ctx.fill();
    // the cigarette on the rim, its ember, the smoke (a ribbon rising and curling, drifting with the air of the doors)
    const c0 = [top[0] + 0.06 * q, top[1] - 0.03 * q], c1 = [top[0] + 0.15 * q, top[1] - 0.045 * q];
    ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = Math.max(1.5, 0.009 * q); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke();
    ctx.fillStyle = '#ff7a3a'; ctx.beginPath(); ctx.arc(c1[0], c1[1], Math.max(1.2, 0.005 * q) * (1 + 0.3 * Math.sin(t * 7)), 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, y = c1[1] - u * 0.55 * q, x = c1[0] + Math.sin(u * 7 - t * 2.4 + k * 1.7) * u * 0.05 * q + u * u * 0.08 * q; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = `rgba(220,220,230,${0.16 - k * 0.04})`; ctx.lineWidth = Math.max(1, (0.006 + k * 0.006) * q); ctx.stroke(); }
    ctx.restore();
}
// a stack of ledgers and a wire tray of forms on a desk at p (q = px per metre)
function sBLedgers(ctx, p, q, seed) {
    const x = p[0], y = p[1], k = q / 100, r = rngFrom(seed);
    const cols = ['#6a1e1a', '#1e3a5a', '#3a4a22', '#5a3a1a'];
    for (let i = 0; i < 3; i++) { const w = (22 + 4 * r()) * k, h = 3.2 * k, dx = (r() - 0.5) * 3 * k; ctx.fillStyle = cols[(seed + i) % 4]; ctx.fillRect(x - 14 * k + dx, y - (i + 1) * h, w, h * 0.92); ctx.fillStyle = 'rgba(240,230,200,0.75)'; ctx.fillRect(x - 14 * k + dx + w - 1.6 * k, y - (i + 1) * h + 0.5 * k, 1.4 * k, h * 0.6); }
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = Math.max(1, 0.5 * k); ctx.strokeRect(x + 12 * k, y - 5 * k, 18 * k, 5 * k);
    ctx.fillStyle = '#f2ecdc'; ctx.fillRect(x + 12.5 * k, y - 4.4 * k, 17 * k, 2.2 * k); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(x + 13 * k, y - 6.2 * k, 16 * k, 1.6 * k);
}
// a telephone handset held at the ear (screen space): earpiece at e, mouthpiece at m, the cord coiling down to the set
function sBHandset(c, e, m, set, s, t, col_ = '#e8dcc0') {
    const n = [-(m[1] - e[1]), m[0] - e[0]], L = Math.hypot(n[0], n[1]) || 1, b = [n[0] / L, n[1] / L], mid = [(e[0] + m[0]) / 2 + b[0] * 40 * s, (e[1] + m[1]) / 2 + b[1] * 40 * s];
    // the cord first (behind the hand): a sagging line with coils, swaying
    c.strokeStyle = 'rgba(40,30,20,0.85)'; c.lineWidth = Math.max(1, 14 * s); c.beginPath();
    const sag = 260 * s + 20 * s * Math.sin(t * 2.3);
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(m[0], set[0], u), y = lerp(m[1], set[1], u) + Math.sin(u * Math.PI) * sag, cw = Math.sin(u * 40 * Math.PI) * 16 * s; i ? c.lineTo(x + cw, y + cw * 0.3) : c.moveTo(x, y); }
    c.stroke();
    c.fillStyle = col(col_); c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = Math.max(1, 6 * s);
    c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo(mid[0], mid[1], m[0], m[1]); c.lineWidth = Math.max(3, 60 * s); c.strokeStyle = col(col_); c.stroke();
    for (const p of [e, m]) { c.fillStyle = col(_dk(col_, 0.1)); c.beginPath(); c.ellipse(p[0], p[1], 56 * s, 42 * s, Math.atan2(m[1] - e[1], m[0] - e[0]), 0, TAU); c.fill(); }
}
// a rubber stamp in the hand (screen space, wrist at w): a turned wooden handle above a brass and rubber foot
function sBStamp(c, w, s) { c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(w[0], w[1] - 10 * s, 30 * s, 34 * s, 0, 0, TAU); c.fill(); c.fillRect(w[0] - 12 * s, w[1], 24 * s, 70 * s);
    c.fillStyle = '#c8a050'; c.fillRect(w[0] - 44 * s, w[1] + 70 * s, 88 * s, 18 * s); c.fillStyle = '#2a1a1a'; c.fillRect(w[0] - 44 * s, w[1] + 88 * s, 88 * s, 10 * s); }
// the people of the hall that stand (independent rhythms: each sways at its own rate and looks round at its own time)
function sBHallStanders(ctx, C, t, Lt, ex) {
    const HP = SS_HALL_PPL, P = sB_HP, sw = (a, b, c) => 0.45 * Math.sin(t * a + b) + 0.15 * Math.sin(t * c + b * 2);
    // at the windows, far to near (V1's customers, alive)
    ex.push({ z: 11.3, f: () => ssCustomer(ctx, C, 1.25, 11.3, HP.c5, Lt, t, { pose: 'counter', weight: 0.4 + sw(0.7, 1, 1.9), ex: { lookX: 0.7, yaw: 0.45 } }) });
    { const turn = smooth(span(t, 8.0, 8.3)) * (1 - smooth(span(t, 8.75, 9.0)));   // he turns a page-ish: lowers the paper and looks at the doors
      ex.push({ z: 10.2, f: () => ssCustomer(ctx, C, 0.55, 10.2, HP.c4, Lt, t, { yaw: 0.3, pose: 'paper', weight: sw(0.5, 2, 1.3), ex: { yaw: lerp(0.3, -0.2, turn), lookX: lerp(0.3, -0.6, turn), lookY: lerp(0.4, 0.05, turn), pitch: lerp(0.1, 0, turn) } }) }); }
    ex.push({ z: 8.7, f: () => ssCustomer(ctx, C, 1.3, 8.7, HP.c3, Lt, t, { pose: 'counter', weight: 0.5 + sw(0.9, 3, 2.3), ex: { lookX: 0.6, lookY: 0.25, pitch: 0.06 * Math.max(0, Math.sin((t - sB_HT0) / BM.beat * Math.PI)) } }) });   // she nods along to Maj's stamping
    ex.push({ z: 7.4, f: () => sBStand(ctx, C, 0.7, 7.4, HP.c6, Lt, t, { yaw: 0.35, weight: sw(0.6, 4, 1.7), ex: { lookX: lerp(0.5, -0.5, smooth(span(t, 8.4, 8.7))), yaw: 0.3 } }) });
    ex.push({ z: 6.1, f: () => ssCustomer(ctx, C, 1.25, 6.1, HP.c2, Lt, t, { pose: 'counter', weight: 0.3 + sw(1.1, 5, 2.9), ex: { lookX: 0.75, yaw: 0.5, browUp: 0.15 } }) });
    ex.push({ z: 3.55, f: () => ssCustomer(ctx, C, 1.3, 3.55, HP.c1, Lt, t, { pose: 'counter', weight: 0.5 + sw(0.8, 6, 2.1), ex: Object.assign({}, CVX.smile, { lookX: 0.7, yaw: 0.45 }) }) });
    // the queue at the rope: the man at its head checks his watch on 7.9, then looks round at her on 8.64
    { const wa = smooth(span(t, 7.75, 8.0)) * (1 - smooth(span(t, 8.45, 8.7))), lk = smooth(span(t, 8.6, 8.8));
      ex.push({ z: 2.9, f: () => sBReflected(ctx, ssHP(C, 0.35, 0, 2.9)[1], 0.16, 0.5 * C.f / (2.9 - C.Z0), cx => sBStand(cx, C, 0.35, 2.9, P.q1, Lt, t, { yaw: 0.4, weight: sw(0.75, 7, 1.6), ex: { yaw: lerp(0.4, -0.35, lk), lookX: lerp(0.5, -0.8, lk), lookY: 0.5 * wa, pitch: 0.18 * wa },
          arms: (sL, sR, s) => ({ L: { w: [lerp(sL[0] - 30 * s, sL[0] + 140 * s, wa), lerp(sL[1] + 1000 * s, sL[1] + 470 * s, wa)], elbow: [sL[0] - lerp(40, 120, wa) * s, sL[1] + lerp(510, 560, wa) * s], hand: { pose: wa > 0.5 ? 'fist' : 'relaxed', roll: 0.3 } } }),
          after: (sL, sR, s) => { if (wa < 0.3) return; } })) }); }
    ex.push({ z: 5.2, f: () => sBStand(ctx, C, 0.55, 5.2, P.q2, Lt, t, { yaw: 0.3, weight: sw(0.55, 8, 1.4), ex: { lookX: 0.45, yaw: 0.3, lookY: 0.2 },
        arms: (sL, sR, s) => ({ L: { w: [sL[0] + 120 * s, sL[1] + 560 * s], elbow: [sL[0] - 40 * s, sL[1] + 560 * s], hand: { pose: 'hold', roll: 1.0 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); c.fillStyle = '#2a4a3a'; c.save(); c.translate(q.wx + 30 * s, q.wy - 20 * s); c.rotate(-0.2); c.fillRect(-60 * s, -90 * s, 120 * s, 170 * s); c.fillStyle = '#c8a050'; c.fillRect(-40 * s, -60 * s, 80 * s, 12 * s); c.restore(); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, -1, P.q2.skin, Lt, { pose: 'hold', roll: 1.0, size: 0.86 }); } } }) }) });
    // the man at the writing desk, filling in a slip: behind the desk, facing the lens, his head down, the pen moving
    ex.push({ z: 5.35, f: () => sBStand(ctx, C, -2.6, 5.35, P.wr, Lt, t, { yaw: 0.15, weight: 0.2 + 0.1 * Math.sin(t * 0.8), ex: { lookY: 0.7, pitch: 0.28, yaw: 0.1, lookX: 0.1 },
        arms: (sL, sR, s) => { const wx = Math.sin(t * 13) * 14 * s + ((t * 2.2) % 1) * 60 * s, d1 = ssHP(C, -2.45, 1.2, 4.95), d0 = ssHP(C, -2.85, 1.19, 4.95);
            return { R: { w: [d1[0] + wx, d1[1] - Math.abs(Math.sin(t * 13)) * 4 * s], elbow: [sR[0] + 90 * s, sR[1] + 460 * s], hand: { pose: 'pinch', roll: 0.5 } }, L: { w: d0, elbow: [sL[0] - 90 * s, sL[1] + 460 * s], hand: { pose: 'flat', roll: 0.6 } } }; } }) });
    // the porter by the doors, rocking on his heels
    { const nod = Math.sin(Math.PI * clamp((t - 7.5) / 0.35)), br = smooth(span(t, 7.45, 7.62)) * (1 - smooth(span(t, 7.85, 8.05))), bk = smooth(span(t, 8.5, 8.8));
      ex.push({ z: 17.0, f: () => sBStand(ctx, C, 1.6, 17.0, P.gd, Lt, t, { yaw: lerp(-0.3, 0.2, bk), weight: 0.3 * Math.sin(t * 1.4), ex: { lookX: lerp(-0.7, 0.5, bk), yaw: lerp(-0.35, 0.25, bk), pitch: 0.16 * nod, smile: 0.3 * nod },
          arms: (sL, sR, s) => br > 0.01 ? { R: { w: [lerp(sR[0] + 30 * s, sR[0] - 60 * s, br), lerp(sR[1] + 1000 * s, sR[1] - 330 * s, br)], elbow: [sR[0] + lerp(40, 200, br) * s, sR[1] + lerp(510, 200, br) * s], hand: { pose: br > 0.5 ? 'flat' : 'relaxed', roll: 0.4 } } } : {} }) }); }
}
const sB_HWALK = () => [
    // she comes in toward the queue: a step on every kick (7.273 + k * 0.4545), the bag on her left, swinging
    { P: SS_HALL_PPL.fg, X0: -1.5, Z0: 4.3, head: 0.42, v: 1.25, cad: 1 / BM.beat, ph: 0, first: 'R', armK: 0.85, bag: { side: 'L', col: '#5a2a16', w: 0.26, h: 0.2, len: 0.26, damp: 1.8 }, key: 'fg' },
    // a man in a grey suit comes in from the doors behind her, briefcase in hand, a longer, slower stride
    { P: sB_HP.en, X0: -1.15, Z0: 13.8, head: 0.06, v: 1.3, cad: 1.8, ph: 0.3, armK: 1.1, bag: { side: 'R', col: '#2a1c12', w: 0.42, h: 0.3, len: 0.3, damp: 3.2 }, key: 'en' },
    // a customer, served, walks back along the counter (inside the rope's line), unhurried
    { P: sB_HP.lw, X0: 0.25, Z0: 9.7, head: -0.06, v: 0.95, cad: 1.7, ph: 0.55, first: 'L', armK: 0.8, bag: { side: 'L', col: '#c8902c', w: 0.22, h: 0.17, len: 0.22 }, key: 'lw' },
    // the clerk behind the tellers with a ledger under his arm (the counter hides his legs)
    { P: sB_HP.ck, X0: 4.35, Z0: 13.4, head: 0.04, v: 1.15, cad: 1.92, ph: 0.15, key: 'ck', ledger: true },
];
shot2(7.2727, 9.0909, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 41), u = easeInOut(clamp(lt / 1.818), 2), Lt = SS_LT_DAY, V = SS_HALL;
    const C = { f: 1000, cx: 420 + hh.x, hy: 1060 + hh.y, X: lerp(-0.52, -0.47, u), Y: 1.0, Z0: lerp(-1.27, -1.13, u) };
    const g = smooth(span(t, 8.12, 8.3)) * (1 - smooth(span(t, 8.7, 8.9)));   // she glances at the windows on 8.18
    const W_ = sB_HWALK().map(w => Object.assign({ t0: sB_HT0, tRef: sB_HT0 }, w));
    ssHall(ctx, t, C, { doorOpen: 0.3 * (1 - smooth(span(t, 7.2727, 7.95))) });
    sBFloor(ctx, C, t);
    // ---- behind the counter: the clerk walking, the tellers working, then the counter over them
    const ck = W_.find(w => w.key === 'ck');
    sBWalk(ctx, C, ck.P, Lt, t, Object.assign({}, ck, { shadow: 0, arms: W => ({ L: { w: [W.sockets.L[0] + 60 * W.s, W.sockets.L[1] + 560 * W.s], elbow: [W.sockets.L[0] - 60 * W.s, W.sockets.L[1] + 470 * W.s], hand: { pose: 'hold', roll: 1.0 },
        handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); c.fillStyle = '#6a1e1a'; c.save(); c.translate(q.wx, q.wy - 40 * W.s); c.rotate(-0.25); c.fillRect(-150 * W.s, -60 * W.s, 300 * W.s, 120 * W.s); c.fillStyle = '#e8dcc0'; c.fillRect(-140 * W.s, 40 * W.s, 280 * W.s, 14 * W.s); c.restore(); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, -1, ck.P.skin, Lt, { pose: 'hold', roll: 1.0, size: 0.86 }); } } }) }));
    const b = BM.beat, kb = (t - sB_HT0) / b, uS = kb - Math.floor(kb), lift = Math.pow(Math.sin(Math.PI * Math.min(1, uS / 0.9)), 0.7);   // Maj's stamp: down on every beat
    const tell = [];
    // Elin (KASSA 5) types: the fingers peck at hash-timed keys
    tell.push(() => sBTeller(ctx, C, 13.7, SS.elin, { lookX: -0.1, lookY: 0.6, pitch: 0.12, yaw: -0.3 }, Lt, t, (A, s, D, sk) => { const r = sd => { const n = Math.floor(t * 9 + (sd > 0 ? 0.5 : 0)); return [(hash(n * 7 + sd) - 0.5) * 30 * s, -Math.abs(Math.sin(t * 28 + sd)) * 22 * s]; };
        const hl = D(2.55, 1.2, 0.12), hr = D(2.55, 1.2, -0.12), a = r(-1), c = r(1); return { L: { w: [hl[0] + a[0], hl[1] + a[1]], elbow: sBElbow(sk(-1), hl, -1, s), hand: { pose: 'relaxed', roll: 0.4 } }, R: { w: [hr[0] + c[0], hr[1] + c[1]], elbow: sBElbow(sk(1), hr, 1, s), hand: { pose: 'relaxed', roll: 0.4 } } }; }));
    // Maj (KASSA 3) stamps a form on every beat, the other hand holding it flat
    tell.push(() => sBTeller(ctx, C, 8.5, SS.maj, { lookX: -0.2, lookY: 0.55, pitch: 0.1 + 0.03 * (1 - lift) }, Lt, t, (A, s, D, sk) => { const hr = D(2.55, 1.16 + 0.17 * lift, -0.2), hl = D(2.55, 1.13, 0.16);
        return { R: { w: hr, elbow: sBElbow(sk(1), hr, 1, s), hand: { pose: 'fist', roll: 0.5 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); sBStamp(c, [q.wx, q.wy + 20 * s], s); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.maj.skin, Lt, { pose: 'fist', roll: 0.5, size: 0.9 }); } },
            L: { w: hl, elbow: sBElbow(sk(-1), hl, -1, s), hand: { pose: 'flat', roll: 0.7 } } }; }));
    // Sven (KASSA 2) on the telephone: the handset at his ear, talking, writing a note with the other hand
    tell.push(() => sBTeller(ctx, C, 5.9, SS.sven, { lookX: -0.15, lookY: 0.35, yaw: -0.3, jaw: 0.14 * Math.max(0, Math.sin(t * 10.5)) * (Math.sin(t * 2.1) > -0.3 ? 1 : 0), browUp: 0.15 }, Lt, t, (A, s, D, sk) => {
        const e = [A.x + 175 * s, A.y - 30 * s], m = [A.x + 95 * s, A.y + 250 * s], w = [A.x + 205 * s, A.y + 130 * s], set = D(2.45, 1.1, -0.5), hl = D(2.55, 1.14, 0.18);
        return { R: { w, elbow: [A.x + 430 * s, A.y + 620 * s], hand: { pose: 'hold', roll: 1.2 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); sBHandset(c, e, m, set, s, t, '#2a2624'); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.sven.skin, Lt, { pose: 'hold', roll: 1.2, size: 0.9 }); } },
            L: { w: [hl[0] + Math.sin(t * 9) * 12 * s, hl[1]], elbow: sBElbow(sk(-1), hl, -1, s), hand: { pose: 'pinch', roll: 0.5 } } }; }));
    // Karin (KASSA 1) counts notes (often out of frame on the right)
    tell.push(() => sBTeller(ctx, C, 3.3, SS.karin, Object.assign({}, CVX.smile, { lookX: -0.7, yaw: -0.42 }), Lt, t, (A, s, D, sk) => { const per = b / 2, k = (t - sB_HT0) / per, fl = smooth(clamp((k - Math.floor(k)) / 0.55)), hl = D(2.55, 1.15, 0.2), hr = D(2.55, 1.14, -0.2);
        return { L: { w: hl, elbow: sBElbow(sk(-1), hl, -1, s), hand: { pose: 'hold', roll: 0.6 } }, R: { w: [lerp(hl[0], hr[0], fl), lerp(hl[1], hr[1], fl) - Math.sin(fl * Math.PI) * 40 * s], elbow: sBElbow(sk(1), hr, 1, s), hand: { pose: 'pinch', roll: 0.5 } } }; }));
    for (const f of tell) f();
    ssCounter(ctx, t, C, {});
    // ---- on the tellers' desks behind the glass: lamps, the telephone set, ledgers, the typewriter's hands
    { const q = Z => C.f / (Z - C.Z0), D = (X, Y, Z) => ssHP(C, X, Y, Z);
      for (const z of [14.45, 11.85, 9.25, 6.65, 4.05]) sBDeskLamp(ctx, D(2.42, V.cH, z), q(z));
      for (const [z, sd] of [[13.2, 3], [10.6, 5], [8.0, 7], [5.4, 9]]) sBLedgers(ctx, D(2.4, V.cH, z), q(z), sd);
      { const p = D(2.45, V.cH, 5.4), s = 0.22 * q(5.4) / 220; ssRotary(ctx, p[0], p[1], s, Lt, { col: '#3a3432', handsetOff: true }); }
      { const p = D(2.48, V.cH, 13.7), s = 0.42 * q(13.7) / 260; ssTypewriter(ctx, p[0], p[1], s, Lt, t, { typing: true });
        for (const sd of [-1, 1]) { const h = D(2.45, 1.17, 13.7 + sd * 0.1), k = q(13.7) / 100, n = Math.floor(t * 9 + (sd > 0 ? 0.5 : 0)); ctx.fillStyle = '#e8b898'; ctx.beginPath(); ctx.ellipse(h[0] + (hash(n * 7 + sd) - 0.5) * 2 * k, h[1] - Math.abs(Math.sin(t * 28 + sd)) * 1.2 * k, 3.2 * k, 1.6 * k, 0, 0, TAU); ctx.fill(); } }
      // Maj's form and the ink pad
      { const p = D(2.42, V.cH + 0.002, 8.5), k = q(8.5) / 100; ssPaper(ctx, p[0], p[1], 16 * k, 3 * k, 0, 1, Lt, { seed: 3 }); ctx.fillStyle = '#2a1a3a'; ctx.fillRect(p[0] + 10 * k, p[1] - 1.5 * k, 8 * k, 2 * k); } }
    // ---- the hall's floor: depth-sorted people and furniture
    const ex = [];
    ex.push({ z: 0.62, f: () => sBGrille(ctx, C, -0.62, 0.62) });
    sBHallStanders(ctx, C, t, Lt, ex);
    for (const w of W_) { if (w.key === 'ck') continue; const o = Object.assign({}, w);
        if (w.key === 'fg') o.ex = Object.assign({}, CVX.smile, { smile: 0.4, lookX: lerp(0.35, 0.9, g), lookY: lerp(0.05, -0.15, g), yaw: lerp(0.28, 0.5, g) });
        if (w.key === 'fg') ex.push({ z: sBWalkZ(o, t), f: () => { const Wp = ssWalkPlan(C, o.P, t, Object.assign({ persp: true }, o)), F = ssHP(C, Wp.P0.X, 0, Wp.P0.Z); sBReflected(ctx, F[1], 0.26, 0.55 * C.f / Wp.Zr, c => sBWalk(c, C, o.P, Lt, t, o)); } });
        else ex.push({ z: sBWalkZ(o, t), f: () => sBWalk(ctx, C, o.P, Lt, t, o) }); }
    ex.push({ z: 6.0, f: () => ssPlant(ctx, C, -3.75, 6.0, t, { h: 1.7, seed: 4 }) });
    ex.push({ z: 4.3, f: () => { ssWritingDesk(ctx, t, C, -3.35, -2.05, 4.3, 5.0, Lt); sBDeskFront(ctx, C, -3.35, -2.05, 4.3); } });
    ex.push({ z: 1.45, f: () => sBBenchReader(ctx, C, t, Lt) });
    ex.push({ z: 0.85, f: () => sBBrochureStand(ctx, C, 0.86, 0.85, t, Lt) });
    // the rope: a segment at a time so the queue stands inside it; a small 'please wait' plate on the near post
    ex.push({ z: 4.7, f: () => { ssStanchions(ctx, C, [[0.15, 3.3], [0.15, 4.7]], t); const a = ssHP(C, 0.15, 0.86, 4.0), k = C.f / (4.0 - C.Z0) / 100, sw = 0.04 * Math.sin(t * 1.7);
        ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(sw); ctx.strokeStyle = '#c89a40'; ctx.lineWidth = Math.max(1, 0.6 * k); ctx.beginPath(); ctx.moveTo(-9 * k, 0); ctx.lineTo(-11 * k, 6 * k); ctx.moveTo(9 * k, 0); ctx.lineTo(11 * k, 6 * k); ctx.stroke();
        ctx.fillStyle = '#2a1a12'; ctx.fillRect(-20 * k, 6 * k, 40 * k, 15 * k); ctx.strokeRect(-20 * k, 6 * k, 40 * k, 15 * k);
        ctx.fillStyle = '#f0dcb0'; ctx.font = `700 ${5.2 * k}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VAR GOD', 0, 10.8 * k); ctx.fillText('VÄNTA HÄR', 0, 16.4 * k); ctx.restore(); } });
    ex.push({ z: 3.3, f: () => ssStanchions(ctx, C, [[0.15, 1.9], [0.15, 3.3]], t) });
    ex.push({ z: 1.9, f: () => ssStanchions(ctx, C, [[0.15, 1.15], [0.15, 1.9]], t) });
    ex.push({ z: 1.15, f: () => ssStanchions(ctx, C, [[0.15, 0.3], [0.15, 1.15]], t) });
    // a chrome standing ashtray by the queue, a cigarette left on it, its smoke curling up
    ex.push({ z: 0.7, f: () => sBAshtray(ctx, C, -1.2, 0.7, t) });
    ex.sort((a, b2) => b2.z - a.z); for (const e of ex) e.f();
    ssHallFinish(ctx, t, C, {});
}, { post: { grade: 'rgba(150,110,60,0.14)', vig: 0.8 }, name: 'S05 V2 the hall at ten: occupied and working' });
