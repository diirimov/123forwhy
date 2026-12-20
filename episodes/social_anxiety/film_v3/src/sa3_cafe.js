// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V3, LUNCH (34.783-45.217), fork D: the school cafeteria.
// The warm drop: a living cafeteria at noon. He stands at the end of the lunch line with his tray; across the room
// Lily, Zoe and two friends eat at a long table with one empty chair (Lily's bag on it). What he imagines (the table
// falls silent and every face turns to him) against what happens (nobody is looking; Lily sees him coming, smiles and
// lifts her bag off the chair for him; he is looking at his tray and misses it). The dropout stops him mid-step; he
// turns away and eats alone by the window while the light sinks toward night.
//   D1  34.783-36.522  bar 21  the line's end: him with the tray, frontal medium; the serving line alive behind him
//   D2  36.522-38.261  bar 22  his POV across the room: the table, the empty chair, the bag (warm, natural)
//   D3a 38.261-39.565  bar 23  IMAGINED (cold): close to the table, the talk stops, every head turns to the lens
//   D3b 39.565-40.000          IMAGINED: his face, the tray, a swallow
//   D4  40.000-41.739  bar 24  REAL: a high wide; he walks up the aisle on the kicks; nobody looks up
//   D5  41.739-42.609  bar 25  Lily sees him, smiles, lifts the bag off the chair
//   D6  42.609-43.043  DROPOUT  he stops mid-step, eyes on his tray, breath held, the tray trembling
//   D7  43.043-43.478  slam back: he turns away (from the table's side; her hand still on the chair)
//   D8  43.478-45.217  bar 26  from outside, through the window: he eats alone; deep in the room Lily puts the bag
//                      back; the light sinks to dusk (hand-over to the night)
// Coordinates: metres; x across (-6 the window wall .. +6 the serving wall), y up, z along the room (-3 the entrance
// wall .. 17 the far wall with the mural). Every global here starts with s3d / S3D.
// ============================================================================
'use strict';
const S3D_R = { x0: -6, x1: 6, z0: -3, z1: 17, h: 4.2 };
const S3D_WIN = [[-2.2, 0.6], [1.4, 4.2], [5.0, 7.8], [8.6, 11.4], [12.2, 15.0]];   // window bays in the left wall (z)
const S3D_GY0 = 0.55, S3D_GY1 = 3.9;                                                // glass bottom / top
const S3D_ROWS = [2.6, 5.0, 7.4, 9.8, 12.2, 14.6], S3D_TX = [-2.9, 0.4, 3.7];       // long tables: row z, centre x
const S3D_TL = 1.35, S3D_TD = 0.4, S3D_TH = 0.74;                                   // half length (x), half depth (z), height
const S3D_WT = [3.8, 6.2, 8.6, 11.0, 13.4], S3D_WTX = -5.3;                          // small window tables
const S3D_SUN = (() => { const v = [1.0, -0.74, -0.26], l = Math.hypot(...v); return v.map(a => a / l); })();   // the light travels
const LT_S3D = { x: -0.55, key: '#fff0d8', amb: '#3a3646', rim: '#ffe6c0', rimK: 0.95, k: 1 };     // looking +z (windows screen left)
const LT_S3D_B = { x: 0.55, key: '#fff0d8', amb: '#3a3646', rim: '#ffe6c0', rimK: 0.95, k: 1 };    // looking -z
const LT_S3D_ANX = { x: -0.55, key: '#dfe8ff', amb: '#1a2238', rim: '#b8ccff', rimK: 1.0, k: 0.9 };
// the dusk clock of the last shot (0 noon .. 1 nightfall), read by the set's light
let S3D_DUSK = 0;
function s3dDuskCol(day, dusk, night, k) { return k < 0.5 ? mix(day, dusk, k / 0.5) : mix(dusk, night, (k - 0.5) / 0.5); }

// ---------------------------------------------------------------- small helpers (own copies: no cross-file coupling)
const s3dA = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], s3dS = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], s3dK = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const s3dD = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], s3dL = a => Math.hypot(a[0], a[1], a[2]), s3dN = a => s3dK(a, 1 / (s3dL(a) || 1));
const s3dM = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function s3dUnproj(C, sx, sy, vz) {   // screen point at a camera depth -> world
    const x1 = (sx - C.cx) * vz / C.f, vy = -(sy - C.cy) * vz / C.f, dy = vy * C.c2 + vz * C.s2, z1 = -vy * C.s2 + vz * C.c2;
    return [C.pos[0] + x1 * C.c1 + z1 * C.s1, C.pos[1] + dy, C.pos[2] - x1 * C.s1 + z1 * C.c1];
}
function s3dIK(S, T, a, b, pole) {   // two-bone IK in metres -> [elbow, wrist]
    const d = s3dS(T, S), L = s3dL(d), u = s3dN(d), Lc = clamp(L, Math.abs(a - b) + 0.01, a + b - 0.004), Tw = s3dA(S, s3dK(u, Lc));
    let v = s3dS(pole, s3dK(u, s3dD(pole, u))); if (s3dL(v) < 1e-4) v = [0, -1, 0]; v = s3dN(v);
    const ca = clamp((a * a + Lc * Lc - b * b) / (2 * a * Lc), -1, 1), sa = Math.sqrt(1 - ca * ca);
    return [s3dA(S, s3dA(s3dK(u, a * ca), s3dK(v, a * sa))), Tw];
}
function s3dAim(C, H, T) {   // the yaw/pitch a head at H needs to look at T, as seen from the lens (rig units)
    const hc = saHead(C.pos[0] - H[0], C.pos[2] - H[2]), hg = saHead(T[0] - H[0], T[2] - H[2]);
    const eC = Math.atan2(C.pos[1] - H[1], Math.hypot(C.pos[0] - H[0], C.pos[2] - H[2])), eT = Math.atan2(T[1] - H[1], Math.hypot(T[0] - H[0], T[2] - H[2]));
    return [-saWrap(hg - hc) * 0.85, (eC - eT) * 0.9];
}
const s3dKey = (t, keys) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t0, x, d = 0.25, p = 2] = keys[i]; if (t > t0) v = lerp(v, x, easeInOut(clamp((t - t0) / d), p)); } return v; };
function s3dQuad(ctx, C, pts, fill) { return saFill(ctx, C, pts, fill); }
function s3dRect(ctx, C, x0, x1, y0, y1, z, fill) { return saFill(ctx, C, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill); }
function s3dRectX(ctx, C, x, z0, z1, y0, y1, fill) { return saFill(ctx, C, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], fill); }
// soft blurred ground/contact shadow under a world rectangle
function s3dShadowQuad(ctx, C, x0, x1, z0, z1, a, blur = 5, y = 0.003) {
    if (!saPath(ctx, C, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])) return;
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.fillStyle = `rgba(36,28,24,${a})`; ctx.fill(); ctx.restore();
}
// own copies of the classroom's clipped-layer trick: run fn with the engine's full-frame scratch layers clipped to bb
const S3D_LPOOL = {};
function s3dClipLayer(key, w, h, d) {
    let c = S3D_LPOOL[key]; if (!c || c.width < w || c.height < h) { c = S3D_LPOOL[key] = mkCanvas(Math.max(w, c ? c.width : 0), Math.max(h, c ? c.height : 0)); c.getContext('2d').save(); }
    const x = c.getContext('2d'); x.restore(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.beginPath(); x.rect(d[0], d[1], d[2] - d[0], d[3] - d[1]); x.clip(); x.clearRect(0, 0, c.width, c.height); return c;
}
function s3dScoped(ctx, bb, fn) {
    const T = ctx.getTransform(); let d = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) { const X = T.a * x + T.c * y + T.e, Y = T.b * x + T.d * y + T.f; d = [Math.min(d[0], X), Math.min(d[1], Y), Math.max(d[2], X), Math.max(d[3], Y)]; }
    d = [Math.max(0, Math.floor(d[0])), Math.max(0, Math.floor(d[1])), Math.min(W, Math.ceil(d[2])), Math.min(H, Math.ceil(d[3]))];
    if (d[2] <= d[0] || d[3] <= d[1]) return;
    const oP = pooled, oL = cv2Layer;
    pooled = (k, w, h) => (w >= W * 0.9 && h >= H * 0.9) ? s3dClipLayer('p_' + k, w, h, d) : oP(k, w, h);
    cv2Layer = (P, keep) => { const k = 'L_' + (P.name || 'anon'); if (keep && S3D_LPOOL[k]) return S3D_LPOOL[k]; return s3dClipLayer(k, W, H, d); };
    ctx.save(); ctx.beginPath(); ctx.rect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); ctx.clip();
    try { fn(); } finally { ctx.restore(); pooled = oP; cv2Layer = oL; }
}
// the screen box of a world box
function s3dBox2(C, x0, x1, y0, y1, z0, z1, m = 30) {
    let a = [1e9, 1e9, -1e9, -1e9], n = 0;
    for (const X of [x0, x1]) for (const Y of [y0, y1]) for (const Z of [z0, z1]) { const p = saP(C, X, Y, Z); if (p[2] < 0.1) continue; n++; a = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; }
    return n ? [a[0] - m, a[1] - m, a[2] + m, a[3] + m] : null;
}
const s3dOnScreen = bb => bb && bb[2] > -60 && bb[0] < W + 60 && bb[3] > -60 && bb[1] < H + 60;

// ============================================================================ the room
const S3D_PAL = { wall: '#e8dfcf', wall2: '#e2d8c6', tile: '#4f8f88', tileD: '#2f625d', trim: '#2a4f4b', floor: '#d6cdbd', ceil: '#ece8e1' };
// the sky outside (and its dusk), the courtyard: grass, a path, benches, trees, the gym wing opposite
function s3dSkyCols(k) { return [s3dDuskCol('#8fbde4', '#d98a6a', '#22305c', k), s3dDuskCol('#cfe2ee', '#f0b07a', '#3a4a7a', k), s3dDuskCol('#f2ead6', '#f6c890', '#4a4a6e', k)]; }
function s3dOutside(ctx, C, t, za, zb) {
    const R = S3D_R, x = R.x0, k = S3D_DUSK, sc = s3dSkyCols(k);
    const a = saP(C, x - 40, 14, (za + zb) / 2), b = saP(C, x - 40, 0, (za + zb) / 2);
    ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, col(sc[0])], [0.6, col(sc[1])], [1, col(sc[2])]]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
    // clouds (soft, drifting)
    { const r = rngFrom(311); ctx.save(); ctx.globalAlpha = 0.55 * (1 - 0.6 * k);
      for (let i = 0; i < 7; i++) { const cz = za - 30 + r() * 70 + t * 0.15, cy = 9 + r() * 7, p = saP(C, x - 60, cy, cz); if (p[2] < 1) continue; const rr = C.f * (3 + r() * 4) / p[2];
          ctx.fillStyle = rg(ctx, p[0], p[1], 1, rr, [[0, col(s3dDuskCol('#ffffff', '#ffd6b0', '#6a7098', k), 0.9)], [1, col(s3dDuskCol('#ffffff', '#ffd6b0', '#6a7098', k), 0)]]); ellipse(ctx, p[0], p[1], rr * 1.8, rr * 0.55); ctx.fill(); } ctx.restore(); }
    // the gym wing opposite: brick, a band of windows (lit at dusk), a flat roof
    { const X = x - 26, pts = [[X, 0, za - 30], [X, 0, zb + 30], [X, 7.5, zb + 30], [X, 7.5, za - 30]];
      if (saPath(ctx, C, pts)) { ctx.fillStyle = col(s3dDuskCol('#b9876a', '#a8705a', '#3a2c34', k)); ctx.fill(); }
      for (let zz = za - 28; zz < zb + 28; zz += 3.2) for (const yy of [1.4, 4.4]) { const q = [[X + 0.01, yy, zz], [X + 0.01, yy, zz + 2.0], [X + 0.01, yy + 1.8, zz + 2.0], [X + 0.01, yy + 1.8, zz]];
          saFill(ctx, C, q, col(s3dDuskCol('#7f9fb8', '#9a7a7a', '#f0c878', Math.max(0, k * 1.2 - 0.2)))); }
      saFill(ctx, C, [[X + 0.02, 7.2, za - 30], [X + 0.02, 7.2, zb + 30], [X + 0.02, 7.6, zb + 30], [X + 0.02, 7.6, za - 30]], col(s3dDuskCol('#8a8478', '#7a6a62', '#2a2430', k))); }
    // the courtyard: grass, a pale path, two benches
    { const g = [[x - 26, 0, za - 30], [x - 0.2, 0, za - 30], [x - 0.2, 0, zb + 30], [x - 26, 0, zb + 30]]; saFill(ctx, C, g, col(s3dDuskCol('#8aa864', '#7a8a58', '#26302a', k)));
      saFill(ctx, C, [[x - 9, 0.005, za - 30], [x - 6.5, 0.005, za - 30], [x - 6.5, 0.005, zb + 30], [x - 9, 0.005, zb + 30]], col(s3dDuskCol('#d8ccb0', '#c8a88a', '#3a3840', k)));
      for (const bz of [za - 2, zb + 3]) saBox(ctx, C, x - 10.2, x - 9.6, 0.4, 0.48, bz, bz + 1.6, { top: col(s3dDuskCol('#9a6a40', '#8a5a3a', '#2a2026', k)), front: col(s3dDuskCol('#7a5030', '#6a4430', '#1e1a20', k)), side: '#4a3a2a' }); }
    // trees: round canopies on trunks, a darker underside, a lit crown (they sway a little)
    { const r = rngFrom(733); for (let i = 0; i < 6; i++) { const tz = za - 12 + i * 6 + r() * 3, tx = x - 5 - r() * 12, th = 3 + r() * 2.5, cr = 1.8 + r() * 1.4, sw = Math.sin(t * 0.8 + i) * 0.06;
        const base = saP(C, tx, 0, tz), top = saP(C, tx, th, tz); if (base[2] < 1) continue; const s = C.f / base[2];
        ctx.strokeStyle = col(s3dDuskCol('#5a4232', '#4a3428', '#161216', k)); ctx.lineWidth = Math.max(1, 0.3 * s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
        const c0 = saP(C, tx + sw, th + cr * 0.7, tz); const rr = cr * s;
        for (let j = 0; j < 9; j++) { const a = j * 2.4 + i, ox = Math.cos(a) * rr * 0.55, oy = Math.sin(a * 1.3) * rr * 0.35;
            ctx.fillStyle = col(s3dDuskCol(j < 4 ? '#5e8048' : '#7aa05a', '#6a6a48', '#1c2424', k)); ellipse(ctx, c0[0] + ox, c0[1] + oy, rr * 0.55, rr * 0.45); ctx.fill(); }
        ctx.fillStyle = col(s3dDuskCol('#a8c87a', '#d8a86a', '#2a3440', k), 0.6); ellipse(ctx, c0[0] - rr * 0.2, c0[1] - rr * 0.35, rr * 0.4, rr * 0.25); ctx.fill(); } }
}
// one window bay in the left wall: the view outside, the aluminium frame (a mullion and a transom), the deep sill,
// a radiator cover under it
function s3dWindow(ctx, C, t, za, zb) {
    const R = S3D_R, x = R.x0, zm = (za + zb) / 2, yT = 2.9;
    const g = [[x, S3D_GY0, za], [x, S3D_GY0, zb], [x, S3D_GY1, zb], [x, S3D_GY1, za]];
    if (saPath(ctx, C, g)) { ctx.save(); ctx.clip(); s3dOutside(ctx, C, t, za, zb);
        // a faint reflection of the room on the glass (cool, at the edges of the bay)
        const p0 = saP(C, x, 2, za), p1 = saP(C, x, 2, zb); ctx.fillStyle = lg(ctx, p0[0], p0[1], p1[0], p1[1], [[0, 'rgba(255,255,255,0.10)'], [0.3, 'rgba(255,255,255,0)'], [0.7, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.08)']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        ctx.restore(); }
    const fc = '#e9ebe8', fcD = '#b9bcbc', bar = (pts, w) => { if (saPath(ctx, C, pts)) { ctx.fillStyle = fc; ctx.fill(); ctx.strokeStyle = 'rgba(90,96,100,0.45)'; ctx.lineWidth = 1; ctx.stroke(); } };
    const fw = 0.06;
    bar([[x + 0.005, S3D_GY0, zm - fw / 2], [x + 0.005, S3D_GY0, zm + fw / 2], [x + 0.005, S3D_GY1, zm + fw / 2], [x + 0.005, S3D_GY1, zm - fw / 2]]);
    bar([[x + 0.005, yT - fw / 2, za], [x + 0.005, yT - fw / 2, zb], [x + 0.005, yT + fw / 2, zb], [x + 0.005, yT + fw / 2, za]]);
    for (const [z0, z1] of [[za - 0.08, za], [zb, zb + 0.08]]) bar([[x + 0.01, S3D_GY0 - 0.08, z0], [x + 0.01, S3D_GY0 - 0.08, z1], [x + 0.01, S3D_GY1 + 0.08, z1], [x + 0.01, S3D_GY1 + 0.08, z0]]);
    bar([[x + 0.01, S3D_GY1, za], [x + 0.01, S3D_GY1, zb], [x + 0.01, S3D_GY1 + 0.08, zb], [x + 0.01, S3D_GY1 + 0.08, za]]);
    // the frame's depth on the reveal side facing the lens (a thin shaded strip)
    saBox(ctx, C, x, x + 0.22, S3D_GY0 - 0.06, S3D_GY0, za - 0.08, zb + 0.08, { top: '#efece4', front: '#d8d4ca', side: '#cfcac0', back: '#d8d4ca' });   // the sill
    saBox(ctx, C, x, x + 0.16, 0.1, S3D_GY0 - 0.06, za + 0.1, zb - 0.1, { top: '#d8d2c6', front: fcD, side: '#aaa59c', back: fcD });              // the radiator cover
    const rc = [[x + 0.161, 0.16, za + 0.2], [x + 0.161, 0.16, zb - 0.2], [x + 0.161, S3D_GY0 - 0.12, zb - 0.2], [x + 0.161, S3D_GY0 - 0.12, za + 0.2]];
    if (saPath(ctx, C, rc)) { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(90,90,90,0.35)'; ctx.lineWidth = 1.2; for (let z = za + 0.25; z < zb - 0.2; z += 0.06) { const a = saP(C, x + 0.162, 0.17, z), b = saP(C, x + 0.162, S3D_GY0 - 0.13, z); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } ctx.restore(); }
}
// the panes a bay throws on a horizontal plane at height y (the mullion and the transom leave dark bars)
function s3dSunPanes(za, zb, y) {
    const out = [], zm = (za + zb) / 2, yT = 2.9, S = S3D_SUN;
    const q = (z, yw) => { const s = (yw - y) / -S[1]; return [S3D_R.x0 + S[0] * s, y, z + S[2] * s]; };
    for (const [z0, z1] of [[za, zm - 0.03], [zm + 0.03, zb]]) for (const [y0, y1] of [[S3D_GY0, yT - 0.03], [yT + 0.03, S3D_GY1]]) {
        const ya = Math.max(y0, y + 0.02); if (y1 <= ya) continue; out.push([q(z0, y1), q(z1, y1), q(z1, ya), q(z0, ya)]); }
    return out;
}
function s3dSunAmt() { return clamp(1 - S3D_DUSK * 1.6); }
// the shell: floor (terrazzo with the sun's panes and the lamps' reflections), ceiling (tiles, ducts), walls (a teal
// tiled wainscot to 1.2 m, warm plaster above), the window wall
function s3dShell(ctx, C, t) {
    const R = S3D_R, k = S3D_DUSK, sun = s3dSunAmt();
    const fl = [[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]];
    saFill(ctx, C, fl, col(mix(S3D_PAL.floor, '#7a7888', 0.45 * k)));
    ctx.save(); if (saPath(ctx, C, fl)) { ctx.clip();
        // terrazzo batches and the joints
        { const r = rngFrom(402); for (let z = R.z0; z < R.z1; z += 1.2) for (let x = R.x0; x < R.x1; x += 1.2) { const v = r(); if (v < 0.35) saFill(ctx, C, [[x, 0.001, z], [x + 1.2, 0.001, z], [x + 1.2, 0.001, z + 1.2], [x, 0.001, z + 1.2]], v < 0.18 ? 'rgba(255,250,240,0.06)' : 'rgba(80,70,60,0.05)'); } }
        ctx.strokeStyle = 'rgba(110,100,90,0.2)'; ctx.lineWidth = 1.1;
        for (let x = R.x0; x <= R.x1 + 1e-6; x += 1.2) { const a = saP(C, x, 0, Math.max(R.z0, C.pos[2] + 0.25)), b = saP(C, x, 0, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        for (let z = R.z0; z <= R.z1; z += 1.2) { const a = saP(C, R.x0, 0, z), b = saP(C, R.x1, 0, z); if (a[2] > 0.15 && b[2] > 0.15) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        // speckle: a cached tile of chips laid along the floor near the lens (cheap: a few affine draws)
        ctx.globalCompositeOperation = 'screen';
        // the lamps reflected (soft pools), the windows' sheen along the window wall
        for (const lx of S3D_TX) for (let z = 3.8; z < R.z1; z += 2.4) { const p = saP(C, lx, 0, z); if (p[2] < 0.3) continue; const w = C.f * 0.7 / p[2];
            ctx.fillStyle = rg(ctx, p[0], p[1], 1, w, [[0, col('#fff4dc', 0.14 + 0.16 * k)], [1, 'rgba(255,244,220,0)']]); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.3); ctx.fillRect(-w, -w, 2 * w, 2 * w); ctx.restore(); }
        if (sun > 0.01) for (const [za, zb] of S3D_WIN) for (const P of s3dSunPanes(za, zb, 0.002)) if (saPath(ctx, C, P)) { const a = saP(C, ...P[3]), b = saP(C, ...P[0]);
            ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col('#ffd9a0', 0.55 * sun)], [1, col('#ffd090', 0.32 * sun)]]); ctx.fill(); }
        ctx.globalCompositeOperation = 'source-over';
    } ctx.restore();
    // ceiling: tiles, two silver ducts along the room, the pendant cables
    const cl = [[R.x0, R.h, R.z0], [R.x1, R.h, R.z0], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]];
    saFill(ctx, C, cl, col(mix(S3D_PAL.ceil, '#4a4a5e', 0.55 * k)));
    ctx.save(); if (saPath(ctx, C, cl)) { ctx.clip(); ctx.strokeStyle = 'rgba(120,116,108,0.3)'; ctx.lineWidth = 1.2;
        for (let x = R.x0; x <= R.x1; x += 0.6) { const a = saP(C, x, R.h, Math.max(R.z0, C.pos[2] + 0.25)), b = saP(C, x, R.h, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        for (let z = R.z0; z <= R.z1; z += 0.6) { const a = saP(C, R.x0, R.h, z), b = saP(C, R.x1, R.h, z); if (a[2] > 0.15 && b[2] > 0.15) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    } ctx.restore();
    for (const dx of [-1.4, 2.1]) s3dDuct(ctx, C, dx, 3.85, 0.22);
    // the walls
    const wall = (x, sd) => { saFill(ctx, C, [[x, 0, R.z0], [x, 0, R.z1], [x, R.h, R.z1], [x, R.h, R.z0]], col(mix(sd < 0 ? S3D_PAL.wall : S3D_PAL.wall2, '#5a5a70', 0.5 * k)));
        saFill(ctx, C, [[x - sd * 0.004, 0, R.z0], [x - sd * 0.004, 0, R.z1], [x - sd * 0.004, 1.2, R.z1], [x - sd * 0.004, 1.2, R.z0]], col(mix(S3D_PAL.tile, '#203038', 0.5 * k)));
        saFill(ctx, C, [[x - sd * 0.008, 1.2, R.z0], [x - sd * 0.008, 1.2, R.z1], [x - sd * 0.008, 1.26, R.z1], [x - sd * 0.008, 1.26, R.z0]], S3D_PAL.trim);
        // the tile joints (a 15 cm grid, faint)
        ctx.save(); if (saPath(ctx, C, [[x - sd * 0.005, 0, R.z0], [x - sd * 0.005, 0, R.z1], [x - sd * 0.005, 1.2, R.z1], [x - sd * 0.005, 1.2, R.z0]])) { ctx.clip(); ctx.strokeStyle = 'rgba(220,240,236,0.22)'; ctx.lineWidth = 1;
            for (let y = 0.15; y < 1.2; y += 0.15) { const a = saP(C, x, y, Math.max(R.z0, C.pos[2] + 0.3)), b = saP(C, x, y, R.z1); if (a[2] > 0.1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
            for (let z = R.z0; z < R.z1; z += 0.3) { const a = saP(C, x, 0, z), b = saP(C, x, 1.2, z); if (a[2] > 0.3 && b[2] > 0.3) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } } ctx.restore(); };
    const out = C.pos[0] < R.x0; if (!out) wall(R.x0, -1); wall(R.x1, 1);
    if (!out) for (const [za, zb] of S3D_WIN) s3dWindow(ctx, C, t, za, zb);
    s3dNearWall(ctx, C, t); s3dFarWall(ctx, C, t);
}
function s3dDuct(ctx, C, x, y, r) {   // a round galvanised duct along z, hung under the ceiling
    const R = S3D_R, z0 = Math.max(R.z0, C.pos[2] + 0.3), a = saP(C, x, y, z0), b = saP(C, x, y, R.z1); if (a[2] < 0.1) return;
    const ra = C.f * r / a[2], rb = C.f * r / b[2], nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
    ctx.save(); ctx.beginPath(); ctx.moveTo(a[0] + nx / nl * ra, a[1] + ny / nl * ra); ctx.lineTo(b[0] + nx / nl * rb, b[1] + ny / nl * rb); ctx.lineTo(b[0] - nx / nl * rb, b[1] - ny / nl * rb); ctx.lineTo(a[0] - nx / nl * ra, a[1] - ny / nl * ra); ctx.closePath();
    ctx.fillStyle = lg(ctx, a[0] + nx / nl * ra, a[1] + ny / nl * ra, a[0] - nx / nl * ra, a[1] - ny / nl * ra, [[0, '#9aa0a6'], [0.35, '#e8ecee'], [0.6, '#b8bec4'], [1, '#7a8086']]); ctx.fill();
    ctx.clip(); ctx.strokeStyle = 'rgba(70,74,80,0.4)'; ctx.lineWidth = 1.2; for (let z = Math.ceil(z0); z < R.z1; z += 1.5) { const p = saP(C, x, y, z), q = C.f * r / p[2]; ctx.beginPath(); ctx.moveTo(p[0] + nx / nl * q, p[1] + ny / nl * q); ctx.lineTo(p[0] - nx / nl * q, p[1] - ny / nl * q); ctx.stroke(); }
    ctx.restore();
}
// text on a wall: an affine patch at origin o (top-left), u right, v down (1 unit = 1 mm)
function s3dWallText(ctx, C, o, u, v, fn) { ctx.save(); if (saAff(ctx, C, o, u, v)) fn(ctx); ctx.restore(); }
// the entrance wall (z0): double glass doors to the corridor, CAFETERIA over them, a bottle filler, bins, a clock
function s3dNearWall(ctx, C, t) {
    const R = S3D_R, Z = R.z0, k = S3D_DUSK; if (C.pos[2] < Z + 0.3) return;
    saFill(ctx, C, [[R.x0, 0, Z], [R.x1, 0, Z], [R.x1, R.h, Z], [R.x0, R.h, Z]], col(mix(S3D_PAL.wall2, '#5a5a70', 0.5 * k)));
    saFill(ctx, C, [[R.x0, 0, Z + 0.004], [R.x1, 0, Z + 0.004], [R.x1, 1.2, Z + 0.004], [R.x0, 1.2, Z + 0.004]], col(mix(S3D_PAL.tile, '#203038', 0.5 * k)));
    saFill(ctx, C, [[R.x0, 1.2, Z + 0.008], [R.x1, 1.2, Z + 0.008], [R.x1, 1.26, Z + 0.008], [R.x0, 1.26, Z + 0.008]], S3D_PAL.trim);
    // the doors: a frame, two leaves with tall glass onto the lit corridor (lockers seen through), push bars
    saFill(ctx, C, [[-1.15, 0, Z + 0.01], [1.15, 0, Z + 0.01], [1.15, 2.4, Z + 0.01], [-1.15, 2.4, Z + 0.01]], '#5a6068');
    for (const [a, b] of [[-1.05, -0.02], [0.02, 1.05]]) {
        saFill(ctx, C, [[a, 0, Z + 0.02], [b, 0, Z + 0.02], [b, 2.3, Z + 0.02], [a, 2.3, Z + 0.02]], '#8a6a48');
        const g = [[a + 0.12, 0.3, Z + 0.025], [b - 0.12, 0.3, Z + 0.025], [b - 0.12, 2.15, Z + 0.025], [a + 0.12, 2.15, Z + 0.025]];
        if (saPath(ctx, C, g)) { const p0 = saP(C, a, 2.15, Z), p1 = saP(C, a, 0.3, Z); ctx.fillStyle = lg(ctx, 0, p0[1], 0, p1[1], [[0, '#eef0ea'], [0.5, '#dcdcd0'], [1, '#b8b0a0']]); ctx.fill();
            ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) { const q = saP(C, a + 0.15 + i * 0.22, 1.0, Z - 3); ctx.fillStyle = ['#4f7e8c', '#4a7688', '#55808e', '#4f7e8c'][i]; const s = C.f / q[2]; ctx.fillRect(q[0] - 0.1 * s, q[1] - 0.9 * s, 0.19 * s, 1.8 * s); } ctx.restore();
            ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.stroke(); }
        saFill(ctx, C, [[a + 0.1, 1.0, Z + 0.03], [b - 0.1, 1.0, Z + 0.03], [b - 0.1, 1.05, Z + 0.03], [a + 0.1, 1.05, Z + 0.03]], '#c0c4c8');
    }
    // CAFETERIA over the doors (the school's navy and gold), a crest
    { const q = [[-1.9, 2.62, Z + 0.02], [1.9, 2.62, Z + 0.02], [1.9, 3.12, Z + 0.02], [-1.9, 3.12, Z + 0.02]];
      if (saPath(ctx, C, q)) { ctx.fillStyle = '#2a3a5c'; ctx.fill(); s3dWallText(ctx, C, [1.85, 3.08, Z + 0.025], [-1, 0, 0], [0, -1, 0], x => { x.fillStyle = '#f2c063'; x.font = '900 330px Inter'; x.textAlign = 'center'; x.fillText('CAFETERIA', 1850, 375); }); } }
    // the clock (12:15)
    { const p = saP(C, -2.4, 3.3, Z + 0.03); if (p[2] > 0.3) { const rr = C.f * 0.2 / p[2]; ctx.fillStyle = '#f6f4ee'; ellipse(ctx, p[0], p[1], rr, rr); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = rr * 0.12; ctx.stroke();
        ctx.lineCap = 'round'; for (const [a, L, w] of [[TAU * (12.25 / 12), 0.5, 0.09], [TAU * 0.25, 0.78, 0.06]]) { ctx.lineWidth = rr * w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - Math.sin(a) * rr * L, p[1] - Math.cos(a) * rr * L); ctx.stroke(); } } }
    // a bottle filler and fountain, the bins (landfill, recycling, compost) with their lids, posters
    saBox(ctx, C, -3.2, -2.5, 0.0, 1.0, Z + 0.02, Z + 0.32, { front: '#c8ccd0', top: '#e0e4e8', side: '#a8acb0' });
    saBox(ctx, C, -3.1, -2.6, 1.1, 1.9, Z + 0.02, Z + 0.14, { front: '#d8dce0', top: '#e8ecf0', side: '#b8bcc0' });
    for (const [i, c] of [[0, '#4a4e56'], [1, '#2a6ab8'], [2, '#3a8a4a']]) { const x0 = 1.6 + i * 0.6; saBox(ctx, C, x0, x0 + 0.52, 0, 0.92, Z + 0.05, Z + 0.55, { front: c, top: col(_dk(c, 0.25)), side: col(_dk(c, 0.2)) }); }
    for (const [x0, c, txt] of [[-5.2, '#e8a040', 'SPRING DANCE'], [3.8, '#c8483a', 'EAT THE RAINBOW']]) { const q = [[x0, 1.5, Z + 0.02], [x0 + 1.0, 1.5, Z + 0.02], [x0 + 1.0, 2.9, Z + 0.02], [x0, 2.9, Z + 0.02]];
        if (saPath(ctx, C, q)) { ctx.fillStyle = c; ctx.fill(); s3dWallText(ctx, C, [x0 + 0.95, 2.82, Z + 0.025], [-1, 0, 0], [0, -1, 0], x => { x.fillStyle = '#fff6e6'; x.font = '900 120px Inter'; x.textAlign = 'center'; for (const [i, w] of txt.split(' ').entries()) x.fillText(w, 450, 220 + i * 150); x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.arc(450, 900, 260, 0, TAU); x.fill(); }); } }
}
// the far wall (z1): a painted mural (hills, a hawk, HAWKS), exit doors with green signs, a high band of windows
function s3dFarWall(ctx, C, t) {
    const R = S3D_R, Z = R.z1, k = S3D_DUSK; if (C.pos[2] > Z - 0.3) return;
    saFill(ctx, C, [[R.x0, 0, Z], [R.x1, 0, Z], [R.x1, R.h, Z], [R.x0, R.h, Z]], col(mix(S3D_PAL.wall, '#5a5a70', 0.5 * k)));
    saFill(ctx, C, [[R.x0, 0, Z - 0.004], [R.x1, 0, Z - 0.004], [R.x1, 1.2, Z - 0.004], [R.x0, 1.2, Z - 0.004]], col(mix(S3D_PAL.tile, '#203038', 0.5 * k)));
    saFill(ctx, C, [[R.x0, 1.2, Z - 0.008], [R.x1, 1.2, Z - 0.008], [R.x1, 1.26, Z - 0.008], [R.x0, 1.26, Z - 0.008]], S3D_PAL.trim);
    // the mural
    const m = [[-3.6, 1.45, Z - 0.01], [3.6, 1.45, Z - 0.01], [3.6, 3.05, Z - 0.01], [-3.6, 3.05, Z - 0.01]];
    if (saPath(ctx, C, m)) { ctx.save(); ctx.clip(); s3dWallText(ctx, C, [-3.6, 3.05, Z - 0.012], [1, 0, 0], [0, -1, 0], x => {
        x.fillStyle = lg(x, 0, 0, 0, 1600, [[0, '#7ab0d8'], [0.6, '#f0d8a8'], [1, '#e8b880']]); x.fillRect(0, 0, 7200, 1600);
        x.fillStyle = '#5a8a6a'; x.beginPath(); x.moveTo(0, 1100); for (let i = 0; i <= 12; i++) x.lineTo(i * 600, 1000 - 260 * Math.sin(i * 1.3) - 120 * Math.sin(i * 2.9)); x.lineTo(7200, 1600); x.lineTo(0, 1600); x.fill();
        x.fillStyle = '#3e6a52'; x.beginPath(); x.moveTo(0, 1300); for (let i = 0; i <= 12; i++) x.lineTo(i * 600, 1250 - 150 * Math.sin(i * 1.9 + 1)); x.lineTo(7200, 1600); x.lineTo(0, 1600); x.fill();
        x.fillStyle = '#7a3a22'; x.save(); x.translate(5200, 500); x.beginPath(); x.moveTo(-520, 60); x.quadraticCurveTo(-200, -160, 0, 0); x.quadraticCurveTo(200, -160, 520, 60); x.quadraticCurveTo(200, -20, 60, 80); x.lineTo(0, 200); x.lineTo(-60, 80); x.quadraticCurveTo(-200, -20, -520, 60); x.fill(); x.fillStyle = '#f2e6c8'; x.beginPath(); x.arc(0, 20, 40, 0, TAU); x.fill(); x.restore();
        x.fillStyle = '#1e2c4c'; x.font = '900 520px Inter'; x.textAlign = 'left'; x.fillText('HAWKS', 380, 900); x.fillStyle = '#f2c063'; x.fillText('HAWKS', 360, 880); }); ctx.restore();
        ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2; saPath(ctx, C, m); ctx.stroke(); }
    // the exits
    for (const x0 of [-5.2, 4.1]) { saFill(ctx, C, [[x0 - 0.08, 0, Z - 0.01], [x0 + 1.18, 0, Z - 0.01], [x0 + 1.18, 2.28, Z - 0.01], [x0 - 0.08, 2.28, Z - 0.01]], '#5a6068');
        saFill(ctx, C, [[x0, 0, Z - 0.02], [x0 + 1.1, 0, Z - 0.02], [x0 + 1.1, 2.2, Z - 0.02], [x0, 2.2, Z - 0.02]], '#7a8a9a');
        saFill(ctx, C, [[x0 + 0.1, 1.0, Z - 0.03], [x0 + 1.0, 1.0, Z - 0.03], [x0 + 1.0, 1.05, Z - 0.03], [x0 + 0.1, 1.05, Z - 0.03]], '#c0c4c8');
        const q = [[x0 + 0.33, 2.4, Z - 0.03], [x0 + 0.77, 2.4, Z - 0.03], [x0 + 0.77, 2.56, Z - 0.03], [x0 + 0.33, 2.56, Z - 0.03]];
        if (saPath(ctx, C, q)) { ctx.fillStyle = '#1f9a5a'; ctx.fill(); s3dWallText(ctx, C, [x0 + 0.36, 2.54, Z - 0.035], [1, 0, 0], [0, -1, 0], x => { x.fillStyle = '#eafff0'; x.font = '800 110px Inter'; x.fillText('EXIT', 50, 120); }); } }
    // the high windows
    for (let x0 = -5.6; x0 < 5.6; x0 += 1.6) { const q = [[x0, 3.3, Z - 0.01], [x0 + 1.3, 3.3, Z - 0.01], [x0 + 1.3, 4.0, Z - 0.01], [x0, 4.0, Z - 0.01]];
        if (saPath(ctx, C, q)) { const a = saP(C, x0, 4, Z), b = saP(C, x0, 3.3, Z), sc = s3dSkyCols(k); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, col(sc[0])], [1, col(sc[1])]]); ctx.fill(); ctx.strokeStyle = '#e9ebe8'; ctx.lineWidth = 3; ctx.stroke(); } }
}

// ============================================================================ furniture
const S3D_CHAIRC = ['#e07a3a', '#3a8a9a', '#e0b040', '#3a8a9a', '#c8503a', '#e07a3a', '#4a7ab8'];
// a moulded plastic chair on a chrome sled: the sitter faces fz (+1: +z, -1: -z); the back is behind them
function s3dChair(ctx, C, X, Z, fz, c, o = {}) {
    const m = '#9aa0a8', mD = '#5a6068', b = -fz, push = o.push || 0; Z += b * push;
    const sh = col(_dk(c, 0.22)), sh2 = col(_dk(c, 0.34));
    for (const sx of [-1, 1]) { const x = X + sx * 0.19;   // the sled runners and the two uprights
        saBox(ctx, C, x - 0.01, x + 0.01, 0, 0.02, Z - 0.21, Z + 0.21, { top: m, front: mD, side: mD });
        for (const sz of [-1, 1]) { const z = Z + sz * 0.19; saBox(ctx, C, x - 0.01, x + 0.01, 0.02, 0.44, z - 0.01, z + 0.01, { front: m, side: mD, top: m }); } }
    saBox(ctx, C, X - 0.215, X + 0.215, 0.44, 0.47, Z - 0.21, Z + 0.21, { top: c, front: sh, back: sh, side: sh2 });
    const zb = Z + b * 0.2; saBox(ctx, C, X - 0.2, X + 0.2, 0.56, 0.84, zb - 0.015, zb + 0.015, { front: c, back: sh, side: sh2, top: sh });
    for (const sx of [-1, 1]) saBox(ctx, C, X + sx * 0.17 - 0.008, X + sx * 0.17 + 0.008, 0.47, 0.57, zb - 0.008, zb + 0.008, { front: m, side: mD });
}
// a long table: a laminate top with a dark rubber edge, two T-pedestals on the floor
function s3dTable(ctx, C, xc, zc, o = {}) {
    const L = o.L || S3D_TL, D = o.D || S3D_TD, h = S3D_TH, k = S3D_DUSK, leg = '#6a6e76', legD = '#44474e';
    s3dShadowQuad(ctx, C, xc - L * 0.95, xc + L * 0.95, zc - D * 0.85, zc + D * 0.85, 0.22, 7);
    for (const sx of (o.single ? [0] : [-1, 1])) { const x = xc + sx * (L - 0.3);
        saBox(ctx, C, x - 0.035, x + 0.035, 0, 0.03, zc - D * 0.8, zc + D * 0.8, { top: leg, front: legD, side: legD });
        saBox(ctx, C, x - 0.03, x + 0.03, 0.03, h - 0.03, zc - 0.03, zc + 0.03, { front: leg, side: legD, back: leg });
        saBox(ctx, C, x - 0.03, x + 0.03, h - 0.06, h - 0.03, zc - D * 0.8, zc + D * 0.8, { front: legD, side: legD, bottom: legD }); }
    const top = col(mix('#ece6da', '#8a8a9a', 0.45 * k));
    saBox(ctx, C, xc - L, xc + L, h - 0.03, h, zc - D, zc + D, { top, front: '#4a443e', back: '#4a443e', side: '#3a352f', bottom: '#5a544c' });
    // a faint sheen from the lamps and the sun on the top
    const tq = [[xc - L, h + 0.001, zc - D], [xc + L, h + 0.001, zc - D], [xc + L, h + 0.001, zc + D], [xc - L, h + 0.001, zc + D]];
    if (C.pos[1] > h && saPath(ctx, C, tq)) { ctx.save(); ctx.clip();
        const sun = s3dSunAmt(); if (sun > 0.01) { ctx.globalCompositeOperation = 'screen'; for (const [za, zb] of S3D_WIN) for (const P of s3dSunPanes(za, zb, h + 0.001)) saFill(ctx, C, P, col('#ffd8a0', 0.42 * sun)); }
        ctx.globalCompositeOperation = 'source-over'; const a = saP(C, xc - L, h, zc), b = saP(C, xc + L, h, zc);
        ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,255,255,0)'], [0.5, col('#ffffff', 0.08)], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        ctx.restore(); }
}
// ---------------------------------------------------------------- trays and food (all on the plane at height y)
const S3D_TRAYC = ['#a8643a', '#3a6a9a', '#b83a3a', '#4a8a5a', '#d0a050', '#6a5a8a'];
function s3dDisc(C, x, y, z, rx, rz, n = 18) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push([x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]); } return p; }
function s3dCyl(ctx, C, x, y0, y1, z, r, c, cTop) {   // a small upright cylinder (a cup, a bottle, an apple's body) seen from the lens
    const a = saP(C, x, y0, z), b = saP(C, x, y1, z); if (a[2] < 0.1) return; const rr = C.f * r / a[2], tilt = clamp((C.pos[1] - y1) / Math.max(0.3, a[2]), -1, 1) * 0.6;
    ctx.fillStyle = lg(ctx, a[0] - rr, 0, a[0] + rr, 0, [[0, col(_dk(c, 0.25))], [0.35, col(_lt(c, 0.12))], [1, col(_dk(c, 0.35))]]);
    ctx.beginPath(); ctx.moveTo(a[0] - rr, a[1]); ctx.lineTo(b[0] - rr, b[1]); ctx.ellipse(b[0], b[1], rr, rr * Math.abs(tilt), 0, Math.PI, 0, tilt < 0); ctx.lineTo(a[0] + rr, a[1]); ctx.ellipse(a[0], a[1], rr, rr * Math.abs(tilt), 0, 0, Math.PI); ctx.fill();
    if (tilt > 0 && cTop) { ctx.fillStyle = cTop; ellipse(ctx, b[0], b[1], rr, rr * tilt); ctx.fill(); }
}
function s3dBlob(ctx, C, x, y, z, r, c, hi) {   // a mound of food (pasta, rice, mash): a lit dome
    const p = saP(C, x, y + r * 0.35, z); if (p[2] < 0.1) return; const rr = C.f * r / p[2], sq = clamp((C.pos[1] - y) / Math.max(0.3, p[2]), 0.25, 1);
    ctx.fillStyle = rg(ctx, p[0] - rr * 0.3, p[1] - rr * 0.3 * sq, 1, rr * 1.1, [[0, hi || col(_lt(c, 0.2))], [0.6, c], [1, col(_dk(c, 0.25))]]); ellipse(ctx, p[0], p[1], rr, rr * (0.55 + 0.35 * sq)); ctx.fill();
}
// one lunch: the tray, a plate with a main (kind decides: pasta, pizza, burger, salad, rice), a fruit or a cup,
// a carton of milk or a bottle, cutlery; eaten: 0..1 removes food
function s3dTrayFood(ctx, C, x, y, z, rot, seed, o = {}) {
    const r = rngFrom(seed), tc = o.tc || S3D_TRAYC[Math.floor(r() * S3D_TRAYC.length)], kind = o.kind || ['pasta', 'pizza', 'burger', 'salad', 'rice', 'pasta'][Math.floor(r() * 6)];
    const cs = Math.cos(rot), sn = Math.sin(rot), tv = o.tilt || 0, tu = o.rollT || 0, T = (u, v, h = 0) => [x + u * cs + v * sn, y + h + v * tv + u * tu, z - u * sn + v * cs];
    const tw = o.tw || 0.23, td = o.td || 0.17;
    if (!o.noTray && o.thick) { const k = -o.thick, sides = [[T(-tw, -td), T(tw, -td), T(tw, -td, k), T(-tw, -td, k)], [T(tw, -td), T(tw, td), T(tw, td, k), T(tw, -td, k)], [T(tw, td), T(-tw, td), T(-tw, td, k), T(tw, td, k)], [T(-tw, td), T(-tw, -td), T(-tw, -td, k), T(-tw, td, k)]];
        for (const q of sides) if (saPath(ctx, C, q)) { ctx.fillStyle = col(_dk(tc, 0.28)); ctx.fill(); ctx.strokeStyle = col(_dk(tc, 0.5)); ctx.lineWidth = 1.2; ctx.stroke(); } }
    if (!o.noTray) { const q = [T(-tw, -td), T(tw, -td), T(tw, td), T(-tw, td)]; if (saPath(ctx, C, q)) { ctx.fillStyle = tc; ctx.fill(); ctx.strokeStyle = col(_dk(tc, 0.35)); ctx.lineWidth = 1.5; ctx.stroke(); }
        const q2 = [T(-tw + 0.02, -td + 0.02, 0.004), T(tw - 0.02, -td + 0.02, 0.004), T(tw - 0.02, td - 0.02, 0.004), T(-tw + 0.02, td - 0.02, 0.004)]; saFill(ctx, C, q2, col(_lt(tc, 0.06))); }
    const ea = o.eaten ?? r() * 0.6, h = 0.008;
    // the plate
    const pc = T(-0.06, 0.0, h); saFill(ctx, C, s3dDisc(C, pc[0], pc[1], pc[2], 0.11, 0.11), '#f4f2ec'); saFill(ctx, C, s3dDisc(C, pc[0], pc[1] + 0.002, pc[2], 0.08, 0.08), '#e6e2d8');
    const fk = 1 - ea * 0.8;
    if (kind === 'pasta') { s3dBlob(ctx, C, pc[0], pc[1], pc[2], 0.065 * fk, '#e0a848', '#ffe0a0'); s3dBlob(ctx, C, pc[0] + 0.01, pc[1] + 0.02 * fk, pc[2], 0.03 * fk, '#c0402a', '#ff7050'); }
    else if (kind === 'rice') { s3dBlob(ctx, C, pc[0] - 0.02, pc[1], pc[2], 0.05 * fk, '#f2ece0', '#ffffff'); s3dBlob(ctx, C, pc[0] + 0.035, pc[1], pc[2] + 0.01, 0.04 * fk, '#a05a2a', '#d08a4a'); }
    else if (kind === 'salad') { for (let i = 0; i < 6; i++) { const a = i * 1.1 + seed; s3dBlob(ctx, C, pc[0] + Math.cos(a) * 0.035, pc[1], pc[2] + Math.sin(a) * 0.03, 0.03 * fk, i % 3 ? '#6aa04a' : '#c84a3a', i % 3 ? '#a8d878' : '#ff8070'); } }
    else if (kind === 'pizza') { const n = Math.max(1, Math.round(2 * fk)); for (let i = 0; i < n; i++) { const a0 = i * 0.9 + 0.2, q = [T(-0.06, 0, h + 0.004), T(-0.06 + Math.cos(a0) * 0.1, Math.sin(a0) * 0.1, h + 0.004), T(-0.06 + Math.cos(a0 + 0.7) * 0.1, Math.sin(a0 + 0.7) * 0.1, h + 0.004)];
        if (saPath(ctx, C, q)) { ctx.fillStyle = '#f0b84a'; ctx.fill(); ctx.strokeStyle = '#b8742a'; ctx.lineWidth = 2; ctx.stroke(); } const m = T(-0.06 + Math.cos(a0 + 0.35) * 0.06, Math.sin(a0 + 0.35) * 0.06, h + 0.006); s3dBlob(ctx, C, m[0], m[1], m[2], 0.012, '#b83a2a'); } }
    else { if (fk > 0.3) { s3dBlob(ctx, C, pc[0], pc[1], pc[2], 0.055, '#c88a3a', '#f0c070'); s3dBlob(ctx, C, pc[0], pc[1] + 0.03, pc[2], 0.05, '#e0a850', '#ffd890'); } s3dBlob(ctx, C, pc[0] + 0.07, pc[1], pc[2] + 0.04, 0.025, '#f0c848'); }
    // fries / fruit / a cup, the drink, the cutlery
    if (r() < 0.5) { const f = T(0.13, -0.08, h); s3dCyl(ctx, C, f[0], f[1], f[1] + 0.07, f[2], 0.034, ['#c8402a', '#8ac04a', '#f0c040'][Math.floor(r() * 3)], '#f6f0e0'); }
    else { const f = T(0.13, -0.08, h); s3dBlob(ctx, C, f[0], f[1] + 0.01, f[2], 0.035, r() < 0.5 ? '#c8302a' : '#88b83a'); }
    if (!o.noDrink) { const d = T(0.14, 0.08, h); if (r() < 0.55) { saBox(ctx, C, d[0] - 0.03, d[0] + 0.03, d[1], d[1] + 0.09, d[2] - 0.03, d[2] + 0.03, { front: '#f2f0ea', side: '#d8d4ca', top: '#3a6ab8', back: '#e8e4da' }); const tp = saP(C, d[0], d[1] + 0.09, d[2]); if (tp[2] > 0.1) { ctx.fillStyle = '#3a6ab8'; const s = C.f / tp[2]; ctx.fillRect(tp[0] - 0.03 * s, tp[1], 0.06 * s, 0.025 * s); } }
        else { const bc = r() < 0.5 ? '#bfe0f0' : '#f0a060'; s3dCyl(ctx, C, d[0], d[1], d[1] + 0.14, d[2], 0.026, bc, null); s3dCyl(ctx, C, d[0], d[1] + 0.05, d[1] + 0.1, d[2], 0.0265, r() < 0.5 ? '#2a6ab8' : '#e8e2d6', null);
            s3dCyl(ctx, C, d[0], d[1] + 0.14, d[1] + 0.175, d[2], 0.012, bc, null); s3dCyl(ctx, C, d[0], d[1] + 0.175, d[1] + 0.19, d[2], 0.013, '#2a5a9a', '#3a6ab8'); } }
    { const a = T(-0.2, -0.13, h), b = T(-0.2, 0.1, h), pa = saP(C, ...a), pb = saP(C, ...b); if (pa[2] > 0.1) { ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = Math.max(1, C.f * 0.008 / pa[2]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); } }
}
// a backpack on a chair seat, leaning on the back: the 'saved seat'. k: 0 on the chair .. 1 lifted away (the caller
// draws the bag in the hand while it moves)
function s3dBagShape(ctx, x0, y0, x1, y1, bw, c) {
    ctx.fillStyle = lg(ctx, x0 - bw / 2, 0, x0 + bw / 2, 0, [[0, col(_lt(c, 0.12))], [0.5, c], [1, col(_dk(c, 0.3))]]);
    ctx.beginPath(); ctx.moveTo(x0 - bw * 0.5, y0); ctx.bezierCurveTo(x0 - bw * 0.56, (y0 + y1) / 2, x1 - bw * 0.5, y1 + bw * 0.1, x1 - bw * 0.3, y1); ctx.quadraticCurveTo(x1, y1 - bw * 0.12, x1 + bw * 0.3, y1);
    ctx.bezierCurveTo(x1 + bw * 0.5, y1 + bw * 0.1, x0 + bw * 0.56, (y0 + y1) / 2, x0 + bw * 0.5, y0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,20,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
    const py = lerp(y0, y1, 0.55), px = lerp(x0, x1, 0.45);
    ctx.fillStyle = col(_dk(c, 0.12)); ctx.beginPath(); ctx.roundRect(px - bw * 0.36, py, bw * 0.72, (y0 - py) * 0.85, bw * 0.12); ctx.fill(); ctx.strokeStyle = col(_dk(c, 0.45)); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = Math.max(1, bw * 0.02); ctx.beginPath(); ctx.moveTo(px - bw * 0.3, py + bw * 0.06); ctx.lineTo(px + bw * 0.3, py + bw * 0.06); ctx.stroke();
    // a keyring charm (a little star) and the grab handle
    ctx.fillStyle = '#f2c063'; ctx.beginPath(); ctx.arc(px + bw * 0.28, py + bw * 0.16, bw * 0.045, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(_dk(c, 0.35)); ctx.lineWidth = Math.max(1.5, bw * 0.06); ctx.beginPath(); ctx.moveTo(x1 - bw * 0.12, y1 + 2); ctx.quadraticCurveTo(x1, y1 - bw * 0.16, x1 + bw * 0.12, y1 + 2); ctx.stroke();
}
const S3D_LILYBAG = '#5a4a8a';
function s3dBagAt(ctx, C, base, top, w = 0.3, c = S3D_LILYBAG) {   // base, top: world points (bottom centre, top centre)
    const b = saP(C, ...base), tp = saP(C, ...top); if (b[2] < 0.2) return; const bw = w * C.f / b[2];
    s3dBagShape(ctx, b[0], b[1], tp[0], tp[1], bw, c);
}

// ============================================================================ the serving side (right wall, x1)
const S3D_CTR = { x0: 4.4, x1: 5.0, z0: -2.6, z1: 2.4, h: 0.9 };
function s3dKitchenWall(ctx, C, t) {
    const R = S3D_R, X = R.x1 - 0.004, k = S3D_DUSK;
    // behind the counter: white kitchen tiles to 2.1 m, the pass window into the kitchen (steam, a cook moving)
    const z0 = S3D_CTR.z0 - 0.3, z1 = S3D_CTR.z1 + 0.3;
    s3dRectX(ctx, C, X, z0, z1, 0, 2.15, col(mix('#eef0ec', '#6a6a7a', 0.4 * k)));
    ctx.save(); if (saPath(ctx, C, [[X, 0, z0], [X, 0, z1], [X, 2.15, z1], [X, 2.15, z0]])) { ctx.clip(); ctx.strokeStyle = 'rgba(150,160,160,0.35)'; ctx.lineWidth = 1;
        for (let y = 0.15; y < 2.15; y += 0.15) { const a = saP(C, X, y, z0), b = saP(C, X, y, z1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let z = z0; z < z1; z += 0.15) { const a = saP(C, X, 0, z), b = saP(C, X, 2.15, z); if (a[2] > 0.2) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } } ctx.restore();
    const pw = [[X - 0.002, 1.0, -1.6], [X - 0.002, 1.0, 0.9], [X - 0.002, 1.9, 0.9], [X - 0.002, 1.9, -1.6]];
    if (saPath(ctx, C, pw)) { ctx.save(); ctx.clip(); const a = saP(C, X, 1.9, 0), b = saP(C, X, 1.0, 0);
        ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#fff4dc'], [1, '#c8b898']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        // inside: steel shelves, pots, a cook in whites passing behind (her own loop)
        for (const y of [1.25, 1.6]) { const p = saP(C, X + 1.2, y, -1.6), q = saP(C, X + 1.2, y, 0.9); ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        for (let i = 0; i < 5; i++) { const p = saP(C, X + 1.2, 1.25, -1.4 + i * 0.5); if (p[2] < 0.2) continue; const s = C.f / p[2]; ctx.fillStyle = i % 2 ? '#b8bcc2' : '#8a8e96'; ctx.fillRect(p[0] - 0.12 * s, p[1] - 0.2 * s, 0.24 * s, 0.2 * s); }
        const cz = -1.6 + 2.5 * (0.5 + 0.5 * Math.sin(t * 0.55)), cp = saP(C, X + 0.8, 1.55, cz); if (cp[2] > 0.2) { const s = C.f / cp[2];
            ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.ellipse(cp[0], cp[1] + 0.25 * s, 0.22 * s, 0.4 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#c89878'; ellipse(ctx, cp[0], cp[1] - 0.08 * s, 0.1 * s, 0.12 * s); ctx.fill(); ctx.fillStyle = '#ffffff'; ellipse(ctx, cp[0], cp[1] - 0.17 * s, 0.11 * s, 0.06 * s); ctx.fill(); }
        // steam
        ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const ph = (t * 0.4 + i * 0.25) % 1, p = saP(C, X + 0.6, 1.1 + ph * 0.8, -1.0 + i * 0.5); if (p[2] < 0.2) continue; const rr = C.f * (0.1 + ph * 0.2) / p[2]; ctx.fillStyle = rg(ctx, p[0], p[1], 1, rr, [[0, col('#ffffff', 0.25 * (1 - ph))], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
        ctx.restore(); ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 3; saPath(ctx, C, pw); ctx.stroke(); }
    // the menu board above (a dark board in a wood frame, chalk-white lettering, prices)
    const mz0 = -2.2, mz1 = 2.0, my0 = 2.35, my1 = 3.35, mb = [[X - 0.01, my0, mz0], [X - 0.01, my0, mz1], [X - 0.01, my1, mz1], [X - 0.01, my1, mz0]];
    s3dRectX(ctx, C, X - 0.005, mz0 - 0.06, mz1 + 0.06, my0 - 0.06, my1 + 0.06, '#8a5a32');
    if (saPath(ctx, C, mb)) { ctx.fillStyle = '#23302c'; ctx.fill();
        const tx = (z, y, fn) => s3dWallText(ctx, C, [X - 0.015, y, z], [0, 0, -1], [0, -1, 0], fn);
        tx(mz1 - 0.08, my1 - 0.05, x => { x.fillStyle = '#f2c063'; x.font = '900 150px Inter'; x.fillText("TODAY'S", 0, 140); });
        tx(mz1 - 0.86, my1 - 0.05, x => { x.fillStyle = '#f2c063'; x.font = '900 150px Inter'; x.fillText('LUNCH', 0, 140); });
        tx(mz1 - 2.2, my1 - 0.06, x => { x.fillStyle = '#e86a4a'; x.font = '800 92px Inter'; x.fillText('Friday:', 0, 120); });
        tx(mz1 - 2.75, my1 - 0.06, x => { x.fillStyle = '#e86a4a'; x.font = '800 92px Inter'; x.fillText('Taco Day', 0, 120); });
        const items = [['Pasta Bake', '3.20'], ['Pizza Slice', '2.50'], ['Chicken Wrap', '3.00'], ['Salad Bar', '2.80'], ['Fruit + Milk', '0.60']];
        items.forEach(([a, b], i) => { const y = my1 - 0.24 - i * 0.135;
            tx(mz1 - 0.1, y, x => { x.fillStyle = '#f2efe6'; x.font = '700 100px Inter'; x.fillText(a, 0, 100); });
            tx(mz1 - 1.0, y, x => { x.fillStyle = 'rgba(242,239,230,0.3)'; for (let d = 0; d < 1300; d += 60) x.fillRect(d, 70, 24, 10); });
            tx(mz1 - 2.5, y, x => { x.fillStyle = '#f2efe6'; x.font = '700 100px Inter'; x.fillText(b, 0, 100); }); }); }
}
function s3dCounter(ctx, C, t) {
    const Q = S3D_CTR, k = S3D_DUSK, steel = '#c8ccd0', steelD = '#8a9096', steelL = '#e8ecee';
    // the counter body (stainless front with a dark kick plate), its top, the food wells
    saBox(ctx, C, Q.x0, Q.x1, 0, 0.12, Q.z0, Q.z1, { front: '#3a3e44', side: '#2a2e34', top: '#3a3e44' });
    saBox(ctx, C, Q.x0, Q.x1, 0.12, Q.h - 0.04, Q.z0, Q.z1, { front: steel, side: steelD, back: steel, top: steel });
    s3dRectX(ctx, C, Q.x0 - 0.002, Q.z0, Q.z1, 0.12, Q.h - 0.04, col(steelD, 0));
    { const a = saP(C, Q.x0, 0.5, Q.z0), b = saP(C, Q.x0, 0.5, Q.z1); const q = [[Q.x0 - 0.002, 0.12, Q.z0], [Q.x0 - 0.002, 0.12, Q.z1], [Q.x0 - 0.002, Q.h - 0.04, Q.z1], [Q.x0 - 0.002, Q.h - 0.04, Q.z0]];
      if (saPath(ctx, C, q)) { ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, steelD], [0.3, steelL], [0.55, steel], [0.8, steelL], [1, steelD]]); ctx.fill();
          ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,86,92,0.4)'; ctx.lineWidth = 1.2; for (let z = Q.z0; z < Q.z1; z += 1.0) { const p = saP(C, Q.x0, 0.12, z), q2 = saP(C, Q.x0, Q.h, z); if (p[2] > 0.2) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); } } ctx.restore(); } }
    saBox(ctx, C, Q.x0 - 0.04, Q.x1, Q.h - 0.04, Q.h, Q.z0, Q.z1, { top: steelL, front: steelD, side: steelD });
    const wells = [['#e0a848', '#ffe0a0'], ['#c8402a', '#ff7a5a'], ['#6aa04a', '#a8d878'], ['#f0e8d8', '#ffffff'], ['#a0602a', '#d89050'], ['#e8c040', '#fff0a0'], ['#6aa04a', '#c84a3a']];
    if (C.pos[1] > Q.h) wells.forEach((w, i) => { const z0 = Q.z0 + 0.35 + i * 0.6, z1 = z0 + 0.5, q = [[Q.x0 + 0.08, Q.h + 0.002, z0], [Q.x1 - 0.06, Q.h + 0.002, z0], [Q.x1 - 0.06, Q.h + 0.002, z1], [Q.x0 + 0.08, Q.h + 0.002, z1]];
        saFill(ctx, C, q, '#5a6068'); const q2 = q.map(p => [p[0] + (p[0] < 4.7 ? 0.02 : -0.02), Q.h + 0.004, p[2] + (p[2] === z0 ? 0.02 : -0.02)]);
        if (saPath(ctx, C, q2)) { const a = saP(C, ...q2[0]), b = saP(C, ...q2[2]); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, w[0]], [0.5, w[1]], [1, w[0]]]); ctx.fill(); } });
    // the tray rail in front (three steel tubes on brackets)
    for (const y of [0.8, 0.86]) { const a = saP(C, Q.x0 - 0.22, y, Q.z0), b = saP(C, Q.x0 - 0.22, y, Q.z1); if (a[2] < 0.15 && b[2] < 0.15) continue; ctx.strokeStyle = steelL; ctx.lineWidth = Math.max(1.5, C.f * 0.022 / Math.max(0.5, (a[2] + b[2]) / 2)); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let z = Q.z0 + 0.2; z < Q.z1; z += 1.2) saBox(ctx, C, Q.x0 - 0.22, Q.x0, 0.78, 0.8, z - 0.01, z + 0.01, { top: steel, front: steelD, side: steelD });
    // the sneeze guard: posts, a slanted glass pane catching the light, the heat-lamp hood with its orange glow
    for (let z = Q.z0 + 0.1; z <= Q.z1 - 0.1; z += (Q.z1 - Q.z0 - 0.2) / 4) saBox(ctx, C, Q.x0 + 0.1, Q.x0 + 0.12, Q.h, 1.55, z - 0.01, z + 0.01, { front: steel, side: steelD });
    const gl = [[Q.x0 + 0.02, 1.18, Q.z0 + 0.1], [Q.x0 + 0.02, 1.18, Q.z1 - 0.1], [Q.x0 + 0.16, 1.5, Q.z1 - 0.1], [Q.x0 + 0.16, 1.5, Q.z0 + 0.1]];
    if (saPath(ctx, C, gl)) { const a = saP(C, ...gl[0]), b = saP(C, ...gl[1]); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(220,240,255,0.18)'], [0.4, 'rgba(255,255,255,0.32)'], [0.45, 'rgba(220,240,255,0.1)'], [1, 'rgba(220,240,255,0.2)']]); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    saBox(ctx, C, Q.x0 + 0.1, Q.x1, 1.55, 1.63, Q.z0 + 0.05, Q.z1 - 0.05, { front: '#9aa0a6', side: '#7a8086', top: '#b8bcc2', bottom: '#5a5e64' });
    if (C.pos[1] < 1.9) for (let z = Q.z0 + 0.4; z < Q.z1 - 0.2; z += 0.6) { const p = saP(C, Q.x0 + 0.4, 1.53, z); if (p[2] < 0.2) continue; const rr = C.f * 0.12 / p[2]; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, p[0], p[1], 1, rr * 2, [[0, 'rgba(255,170,90,0.6)'], [0.3, 'rgba(255,140,60,0.25)'], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(p[0] - rr * 2, p[1] - rr * 2, rr * 4, rr * 4); ctx.restore(); }
    // the till at the end (a register, a card reader, a tip jar of coins)
    saBox(ctx, C, Q.x0 + 0.05, Q.x0 + 0.4, Q.h, Q.h + 0.16, Q.z1 - 0.5, Q.z1 - 0.15, { front: '#2a2e34', side: '#1e2228', top: '#3a3e44' });
    const scr = [[Q.x0 + 0.08, Q.h + 0.18, Q.z1 - 0.45], [Q.x0 + 0.08, Q.h + 0.18, Q.z1 - 0.2], [Q.x0 + 0.12, Q.h + 0.36, Q.z1 - 0.2], [Q.x0 + 0.12, Q.h + 0.36, Q.z1 - 0.45]];
    saFill(ctx, C, scr, '#1a1e24'); saFill(ctx, C, scr.map(p => [p[0] - 0.003, p[1], p[2]]).map((p, i) => [p[0], lerp(p[1], i < 2 ? p[1] + 0.02 : p[1] - 0.02, 1), p[2] + (i === 0 || i === 3 ? 0.02 : -0.02)]), '#5a9ad8');
}
// the tray and cutlery station, a water dispenser, two vending machines, the noticeboard and posters along x1
function s3dRightWall(ctx, C, t) {
    const R = S3D_R, X = R.x1, k = S3D_DUSK;
    // the tray station: a steel cabinet, stacks of trays, a cutlery caddy, napkins
    saBox(ctx, C, X - 0.65, X, 0, 0.88, 2.9, 4.2, { front: '#b8bcc2', side: '#8a9096', top: '#d8dce0', back: '#b8bcc2' });
    for (let i = 0; i < 3; i++) { const z0 = 3.0 + i * 0.4, c = S3D_TRAYC[i * 2]; saBox(ctx, C, X - 0.6, X - 0.12, 0.88, 0.88 + 0.12 + (i === 1 ? 0.04 : 0), z0, z0 + 0.34, { top: c, front: col(_dk(c, 0.2)), side: col(_dk(c, 0.3)) });
        for (let j = 1; j < 8; j++) { const p = saP(C, X - 0.6, 0.88 + j * 0.016, z0), q = saP(C, X - 0.6, 0.88 + j * 0.016, z0 + 0.34); if (p[2] > 0.2) { ctx.strokeStyle = col(_dk(c, 0.4), 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } } }
    // the drinks fridge (glass door, rows of bottles, a cool glow)
    saBox(ctx, C, X - 0.75, X, 0, 2.0, 4.5, 5.4, { front: '#d8dce0', side: '#a8acb2', top: '#c8ccd0', back: '#d8dce0' });
    { const g = [[X - 0.752, 0.15, 4.58], [X - 0.752, 0.15, 5.32], [X - 0.752, 1.85, 5.32], [X - 0.752, 1.85, 4.58]]; if (saPath(ctx, C, g)) { ctx.fillStyle = '#dff0f8'; ctx.fill(); ctx.save(); ctx.clip();
        const cs = ['#e83a2a', '#f0c040', '#3a8ad8', '#58b048', '#f07a30', '#ffffff'];
        for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const p = saP(C, X - 0.7, 0.25 + r * 0.33, 4.65 + i * 0.11); if (p[2] < 0.2) continue; const s = C.f / p[2]; ctx.fillStyle = cs[(r * 3 + i) % 6]; ctx.fillRect(p[0] - 0.03 * s, p[1] - 0.24 * s, 0.06 * s, 0.24 * s); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(p[0] - 0.015 * s, p[1] - 0.22 * s, 0.01 * s, 0.18 * s); }
        ctx.restore(); ctx.strokeStyle = '#8a9096'; ctx.lineWidth = 3; ctx.stroke(); } }
    // two vending machines (snacks in spirals, a lit panel)
    for (const [z0, c] of [[5.6, '#c8302a'], [6.6, '#2a4a8a']]) { saBox(ctx, C, X - 0.85, X, 0, 1.85, z0, z0 + 0.9, { front: c, side: col(_dk(c, 0.3)), top: col(_dk(c, 0.15)), back: c });
        const g = [[X - 0.852, 0.6, z0 + 0.08], [X - 0.852, 0.6, z0 + 0.62], [X - 0.852, 1.7, z0 + 0.62], [X - 0.852, 1.7, z0 + 0.08]];
        if (saPath(ctx, C, g)) { ctx.fillStyle = '#fff8e8'; ctx.fill(); ctx.save(); ctx.clip(); const cs = ['#f0c040', '#e83a2a', '#58b048', '#3a8ad8', '#8a4ab8', '#f07a30'];
            for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const p = saP(C, X - 0.8, 0.7 + r * 0.21, z0 + 0.14 + i * 0.13); if (p[2] < 0.2) continue; const s = C.f / p[2]; ctx.fillStyle = cs[(r + i * 2 + (z0 > 6 ? 1 : 0)) % 6]; ctx.fillRect(p[0] - 0.045 * s, p[1] - 0.12 * s, 0.09 * s, 0.12 * s); }
            ctx.restore(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 2; ctx.stroke(); }
        const pz = [[X - 0.853, 1.0, z0 + 0.68], [X - 0.853, 1.0, z0 + 0.84], [X - 0.853, 1.5, z0 + 0.84], [X - 0.853, 1.5, z0 + 0.68]]; saFill(ctx, C, pz, '#1e2228');
        const sl = [[X - 0.853, 0.25, z0 + 0.15], [X - 0.853, 0.25, z0 + 0.6], [X - 0.853, 0.45, z0 + 0.6], [X - 0.853, 0.45, z0 + 0.15]]; saFill(ctx, C, sl, '#14161a'); }
    // the noticeboard: cork, pinned flyers (clubs, a lost cat, the spring dance), and two framed posters
    const nb = [[X - 0.01, 1.2, 8.2], [X - 0.01, 1.2, 10.6], [X - 0.01, 2.3, 10.6], [X - 0.01, 2.3, 8.2]];
    s3dRectX(ctx, C, X - 0.005, 8.12, 10.68, 1.12, 2.38, '#7a5232'); saFill(ctx, C, nb, '#c89a62');
    { const r = rngFrom(551), cs = ['#fff6d8', '#ffd8d8', '#d8f0ff', '#e8ffd8', '#ffffff', '#ffe8b8', '#f0d8ff'];
      for (let i = 0; i < 11; i++) { const z = 8.3 + r() * 2.0, y = 1.3 + r() * 0.75, w = 0.18 + r() * 0.14, h = 0.22 + r() * 0.12, c = cs[Math.floor(r() * cs.length)];
        const q = [[X - 0.012, y, z], [X - 0.012, y, z + w], [X - 0.012, y + h, z + w], [X - 0.012, y + h, z]]; if (saPath(ctx, C, q)) { ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.25)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(40,40,60,0.45)'; for (let l = 0; l < 4; l++) { const a = saP(C, X - 0.013, y + h - 0.05 - l * 0.04, z + w - 0.03), b = saP(C, X - 0.013, y + h - 0.05 - l * 0.04, z + 0.03 + (l === 0 ? 0 : 0.04)); ctx.fillRect(Math.min(a[0], b[0]), a[1] - 1.5, Math.abs(b[0] - a[0]), l === 0 ? 4 : 2.5); } ctx.restore();
            const pin = saP(C, X - 0.015, y + h - 0.015, z + w / 2); if (pin[2] > 0.2) { ctx.fillStyle = ['#e83a2a', '#3a8ad8', '#f0c040'][i % 3]; ctx.beginPath(); ctx.arc(pin[0], pin[1], Math.max(1.5, C.f * 0.007 / pin[2]), 0, TAU); ctx.fill(); } } } }
    for (const [z0, c, a, b] of [[11.2, '#2a6a8a', 'MATHS', 'CLUB'], [12.6, '#e0a040', 'BOOK', 'FAIR'], [14.0, '#7a3a8a', 'DRAMA', 'AUDITIONS']]) {
        const q = [[X - 0.01, 1.35, z0], [X - 0.01, 1.35, z0 + 0.9], [X - 0.01, 2.6, z0 + 0.9], [X - 0.01, 2.6, z0]]; s3dRectX(ctx, C, X - 0.006, z0 - 0.04, z0 + 0.94, 1.31, 2.64, '#2a2a2e');
        if (saPath(ctx, C, q)) { ctx.fillStyle = c; ctx.fill(); s3dWallText(ctx, C, [X - 0.012, 2.55, z0 + 0.88], [0, 0, -1], [0, -1, 0], x => { x.fillStyle = '#fff6e6'; x.font = '900 150px Inter'; x.textAlign = 'center'; x.fillText(a, 430, 230); x.font = '800 110px Inter'; x.fillText(b, 430, 380); x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.arc(430, 800, 220, 0, TAU); x.fill(); }); } }
    // a bin station near the far end
    for (const [i, c] of [[0, '#4a4e56'], [1, '#2a6ab8']]) { const z0 = 15.4 + i * 0.6; saBox(ctx, C, X - 0.55, X - 0.05, 0, 0.92, z0, z0 + 0.52, { front: c, side: col(_dk(c, 0.2)), top: col(_dk(c, 0.3)), back: c }); }
}
// the pendant lamps: a drum shade on a cable over each long table (warm, brighter as the light outside goes)
function s3dLamps(ctx, C, t) {
    const k = S3D_DUSK, on = 0.35 + 0.65 * smooth(clamp((k - 0.2) / 0.5));
    for (const z of S3D_ROWS) for (const x of S3D_TX) { if (x > 3 && z < 6) continue; const p = saP(C, x, 3.05, z); if (p[2] < 0.3) continue;
        const top = saP(C, x, S3D_R.h, z), s = C.f / p[2], rw = 0.32 * s, rh = 0.18 * s;
        ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = Math.max(1, 0.008 * s); ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(p[0], p[1] - rh); ctx.stroke();
        ctx.fillStyle = lg(ctx, p[0] - rw, 0, p[0] + rw, 0, [[0, '#1e3a3a'], [0.4, '#2f5a56'], [1, '#183030']]); ctx.beginPath(); ctx.moveTo(p[0] - rw * 0.8, p[1] - rh); ctx.lineTo(p[0] + rw * 0.8, p[1] - rh); ctx.lineTo(p[0] + rw, p[1] + rh * 0.4); ctx.lineTo(p[0] - rw, p[1] + rh * 0.4); ctx.closePath(); ctx.fill();
        const by = p[1] + rh * 0.4; if (C.pos[1] < 3.05) { ctx.fillStyle = col(mix('#fff2d0', '#ffe0a0', k), 0.6 + 0.4 * on); ellipse(ctx, p[0], by, rw, Math.max(1.5, rw * clamp((3.05 - C.pos[1]) / p[2], 0.05, 0.5))); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; const gr = rw * (2.2 + 1.5 * on); ctx.fillStyle = rg(ctx, p[0], by, 1, gr, [[0, col('#ffe6b0', 0.35 * on)], [0.4, col('#ffd890', 0.12 * on)], [1, 'rgba(255,216,144,0)']]); ctx.fillRect(p[0] - gr, by - gr, gr * 2, gr * 2); ctx.restore(); }
}

// ============================================================================ the window counter (a ledge under the windows)
const S3D_WC = { x0: -6.0, x1: -5.52, h: 0.74, z0: 3.1, z1: 15.6 };
const S3D_WSEATS = (() => { const out = []; for (let z = 3.5; z < 15.4; z += 0.7) out.push(z); return out; })();
function s3dWindowCounter(ctx, C, t) {
    const Q = S3D_WC, k = S3D_DUSK;
    for (let z = Q.z0 + 0.3; z < Q.z1; z += 2.4) saBox(ctx, C, Q.x1 - 0.12, Q.x1 - 0.08, 0, Q.h - 0.04, z - 0.02, z + 0.02, { front: '#5a5e66', side: '#44474e' });
    saBox(ctx, C, Q.x0, Q.x1, Q.h - 0.04, Q.h, Q.z0, Q.z1, { top: col(mix('#d8b88a', '#7a7080', 0.45 * k)), front: '#7a5a3a', side: '#6a4a2e', back: '#7a5a3a', bottom: '#5a4028' });
    if (C.pos[1] > Q.h) { const tq = [[Q.x0, Q.h + 0.001, Q.z0], [Q.x1, Q.h + 0.001, Q.z0], [Q.x1, Q.h + 0.001, Q.z1], [Q.x0, Q.h + 0.001, Q.z1]];
        if (saPath(ctx, C, tq)) { ctx.save(); ctx.clip(); const sun = s3dSunAmt(); if (sun > 0.01) { ctx.globalCompositeOperation = 'screen'; for (const [za, zb] of S3D_WIN) for (const P of s3dSunPanes(za, zb, Q.h + 0.001)) saFill(ctx, C, P, col('#ffd8a0', 0.45 * sun)); } ctx.restore(); } }
}
// ============================================================================ the room, drawn back to front
// o.list: extra drawables [{d: camera depth, fn}] (people) sorted in with the tables
function s3dTableSet(ctx, C, t, xc, zc, o = {}) {
    // chairs on the far side first (as seen from the lens), the table, then the near chairs
    const fzCam = Math.sign(C.pos[2] - zc) || 1, seats = [-0.99, -0.33, 0.33, 0.99], j = rngFrom(Math.round(xc * 31 + zc * 7) + 900);
    const chairs = [];
    for (const sz of [-1, 1]) for (const sx of seats) { const cz = zc + sz * 0.6, ci = Math.floor(j() * S3D_CHAIRC.length), push = j() * 0.12; chairs.push({ x: xc + sx, z: cz, fz: -sz, c: S3D_CHAIRC[ci], push, near: sz === fzCam }); }
    for (const ch of chairs) if (!ch.near && !(o.skip && o.skip(ch))) { s3dChair(ctx, C, ch.x, ch.z, ch.fz, ch.c, { push: ch.push }); if (o.afterChair) o.afterChair(ch); }
    if (o.farPeople) o.farPeople();
    s3dTable(ctx, C, xc, zc);
    if (o.onTable) o.onTable();
    if (o.farArms) o.farArms();
    if (o.nearPeople) o.nearPeople();
    for (const ch of chairs) if (ch.near && !(o.skip && o.skip(ch))) { s3dChair(ctx, C, ch.x, ch.z, ch.fz, ch.c, { push: ch.push }); if (o.afterChair) o.afterChair(ch); }
    if (o.afterNear) o.afterNear();
}
function s3dBack(ctx, C, t) {   // everything fixed to the walls: shell, kitchen, counter, right wall, window ledge, lamps
    s3dShell(ctx, C, t); s3dKitchenWall(ctx, C, t); s3dCounter(ctx, C, t); s3dRightWall(ctx, C, t); s3dWindowCounter(ctx, C, t); s3dLamps(ctx, C, t);
}
function s3dRoom(ctx, C, t, o = {}) {
    s3dBack(ctx, C, t);
    const items = (o.list || []).slice();
    for (const z of S3D_ROWS) for (const x of S3D_TX) { if (x > 3 && z < 6) continue; const v = saToCam(C, x, 0.7, z); if (v[2] < -2) continue;
        const hook = o.tables && o.tables[x + ',' + z];
        items.push({ d: v[2], fn: () => s3dTableSet(ctx, C, t, x, z, hook || { onTable: () => s3dDefaultTrays(ctx, C, t, x, z) }) }); }
    items.sort((a, b) => b.d - a.d); for (const it of items) it.fn();
}
function s3dDefaultTrays(ctx, C, t, x, z) {
    const j = rngFrom(Math.round(x * 13 + z * 17) + 5); for (const sz of [-1, 1]) for (const sx of [-0.99, -0.33, 0.33, 0.99]) if (j() < 0.45) s3dTrayFood(ctx, C, x + sx, S3D_TH + 0.001, z + sz * 0.17, sz > 0 ? Math.PI : 0, Math.floor(j() * 1e6));
}


// ============================================================================ light
function s3dHull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); }
function s3dSunFloor(za, zb, y) { const S = S3D_SUN, q = (z, yw) => { const s = (yw - y) / -S[1]; return [S3D_R.x0 + S[0] * s, y, z + S[2] * s]; }; return [q(za, S3D_GY1), q(zb, S3D_GY1), q(zb, S3D_GY0), q(za, S3D_GY0)]; }
// how much sun reaches a world point through the window bays (soft edges); used for the warm wash on people
function s3dSunAt(P) {
    const S = S3D_SUN, sx = (P[0] - S3D_R.x0) / S[0]; if (sx <= 0) return 0; const y = P[1] - S[1] * sx, z = P[2] - S[2] * sx; let k = 0;
    for (const [za, zb] of S3D_WIN) k = Math.max(k, smooth(clamp((y - S3D_GY0) / 0.12)) * smooth(clamp((S3D_GY1 - y) / 0.12)) * smooth(clamp((z - za) / 0.15)) * smooth(clamp((zb - z) / 0.15)));
    return k * s3dSunAmt();
}
// before the people: the room's falloff (the serving side and the ceiling darker and cooler), occlusion in the
// corners, a glow round each window
function s3dRoomLight(ctx, C, t) {
    const R = S3D_R, k = S3D_DUSK, out = C.pos[0] < R.x0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply';
    { const zm = clamp(C.pos[2] + (Math.cos(C.yaw) >= 0 ? 4 : -4), R.z0 + 1, R.z1 - 1), a = saP(C, R.x0, 1.3, zm), b = saP(C, R.x1, 1.3, zm);
      if (a[2] > 0.1 && b[2] > 0.1) { ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,252,246,1)'], [0.5, 'rgba(236,230,232,1)'], [1, 'rgba(196,192,210,1)']]); ctx.fillRect(0, 0, W, H); } }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    if (saPath(ctx, C, [[R.x0, R.h - 0.004, R.z0], [R.x1, R.h - 0.004, R.z0], [R.x1, R.h - 0.004, R.z1], [R.x0, R.h - 0.004, R.z1]])) {
        const zm = clamp(C.pos[2] + 3, R.z0 + 1, R.z1 - 1), a = saP(C, R.x0, R.h, zm), b = saP(C, R.x1, R.h, zm);
        if (a[2] > 0.1 && b[2] > 0.1) { ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(250,236,214,1)'], [0.5, 'rgba(204,198,204,1)'], [1, 'rgba(160,158,180,1)']]); ctx.fill(); } }
    ctx.restore();
    const edge = (A, B, wm, a) => { const pa = saP(C, ...A), pb = saP(C, ...B); if (pa[2] < 0.25 || pb[2] < 0.25) return; const w = C.f * wm / Math.min(pa[2], pb[2]);
        ctx.save(); ctx.filter = `blur(${Math.max(6, Math.min(40, w * 0.45))}px)`; ctx.strokeStyle = `rgba(28,24,40,${a})`; ctx.lineWidth = Math.min(w, 120); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); ctx.restore(); };
    if (C.pos[2] < R.z1 - 1) { edge([R.x0, 0.02, R.z1 - 0.05], [R.x1, 0.02, R.z1 - 0.05], 0.2, 0.26); edge([R.x0, R.h - 0.03, R.z1 - 0.04], [R.x1, R.h - 0.03, R.z1 - 0.04], 0.16, 0.2); }
    if (C.pos[2] > R.z0 + 1) { edge([R.x0, 0.02, R.z0 + 0.05], [R.x1, 0.02, R.z0 + 0.05], 0.2, 0.26); edge([R.x0, R.h - 0.03, R.z0 + 0.04], [R.x1, R.h - 0.03, R.z0 + 0.04], 0.16, 0.2); }
    const zA = Math.max(R.z0, C.pos[2] + 0.8 * Math.sign(Math.cos(C.yaw) || 1)), zB = Math.cos(C.yaw) >= 0 ? R.z1 : R.z0;
    edge([R.x1 - 0.05, 0.02, zA], [R.x1 - 0.05, 0.02, zB], 0.18, 0.26); edge([R.x1 - 0.04, R.h - 0.03, zA], [R.x1 - 0.04, R.h - 0.03, zB], 0.16, 0.22);
    if (!out) { edge([R.x0 + 0.05, 0.02, zA], [R.x0 + 0.05, 0.02, zB], 0.16, 0.2); edge([R.x0 + 0.04, R.h - 0.03, zA], [R.x0 + 0.04, R.h - 0.03, zB], 0.14, 0.2); }
    // the windows glow into the room (daylight: warm; dusk: the blue comes in)
    if (!out) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const wc = s3dDuskCol('#ffe8c0', '#ffb880', '#4a62b0', k);
        for (const [za, zb] of S3D_WIN) { const p = saP(C, R.x0, 2.2, (za + zb) / 2); if (p[2] < 0.3) continue; const r = Math.min(1600, C.f * 2.2 / p[2]);
            ctx.fillStyle = rg(ctx, p[0], p[1], 1, r, [[0, col(wc, 0.28)], [0.45, col(wc, 0.1)], [1, col(wc, 0)]]); ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
        ctx.restore(); }
    // dusk: the room goes cool and dim except near the lamps
    if (k > 0.01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; const m = s3dDuskCol('#ffffff', '#e8d0c0', '#8088b0', k); ctx.fillStyle = col(m); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// after the people: the sun's beams in the air through each bay (one ribbon per pane), dust turning in them
function s3dSunAir(ctx, C, t, kk = 1) {
    const R = S3D_R, S = S3D_SUN, k = kk * s3dSunAmt(); if (k < 0.01 || C.pos[0] < R.x0) return;
    ctx.save();
    for (const [za, zb] of S3D_WIN) {
        const zm = (za + zb) / 2, wc = saP(C, R.x0, 2.2, zm), fF = s3dSunFloor(za, zb, 0.0), fc = saP(C, ...s3dM(fF[0], fF[2], 0.5)); if (wc[2] < 0.3 || fc[2] < 0.3) continue;
        for (const [z0, z1] of [[za + 0.05, zm - 0.06], [zm + 0.06, zb - 0.05]]) for (const [y0, y1] of [[S3D_GY0 + 0.05, 2.85], [2.95, S3D_GY1 - 0.05]]) {
            const Fq = (() => { const q = (z, yw) => { const s = yw / -S[1]; return [R.x0 + S[0] * s, 0, z + S[2] * s]; }; return [q(z0, y1), q(z1, y1), q(z1, y0), q(z0, y0)]; })();
            const Wn = [[R.x0, y0, z0], [R.x0, y0, z1], [R.x0, y1, z0], [R.x0, y1, z1]], bp = Wn.concat(Fq).map(p => saP(C, ...p)); if (bp.some(p => p[2] < 0.2)) continue;
            const hb = s3dHull(bp.map(p => [p[0], p[1]])); ctx.beginPath(); hb.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
            const fl = 0.85 + 0.15 * Math.sin(t * 0.9 + z0 * 1.7 + y0);
            ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, wc[0], wc[1], fc[0], fc[1], [[0, `rgba(255,222,165,${0.075 * k * fl})`], [0.35, `rgba(255,210,145,${0.08 * k * fl})`], [0.75, `rgba(255,206,140,${0.045 * k * fl})`], [1, 'rgba(255,200,130,0)']]); ctx.filter = 'blur(8px)'; ctx.fill(); }
        ctx.filter = 'none';
        const r = rngFrom(Math.floor(za * 100) + 7); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 60; i++) { const zw = lerp(za, zb, r()), yw = lerp(S3D_GY0, S3D_GY1, r()), s = r() * yw / -S[1], ph = r() * 6.28, sp = 0.15 + r() * 0.25;
            const p = [R.x0 + S[0] * s + 0.05 * Math.sin(t * sp + ph), yw + S[1] * s + 0.04 * Math.sin(t * sp * 0.7 + ph * 2), zw + S[2] * s + 0.05 * Math.cos(t * sp * 0.8 + ph)];
            const q = saP(C, ...p); if (q[2] < 0.4 || q[0] < -10 || q[0] > W + 10 || q[1] < -10 || q[1] > H + 10) continue;
            const sz = clamp(C.f * 0.0028 / q[2], 0.7, 3.2), tw = 0.45 + 0.55 * Math.sin(t * (1.5 + r() * 2) + ph);
            ctx.fillStyle = `rgba(255,236,200,${0.5 * k * tw})`; ctx.beginPath(); ctx.arc(q[0], q[1], sz, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
}
// the warm wash of the sun on a person (head and shoulders) from the window side
function s3dSunOn(ctx, C, Hd, s, k0 = 1) {
    const k = k0 * Math.max(s3dSunAt(Hd), 0.7 * s3dSunAt([Hd[0], Hd[1] - 0.25, Hd[2]])); if (k < 0.02) return;
    const p = saP(C, ...Hd), r = s * 520, lp = saP(C, ...s3dA(Hd, s3dK(S3D_SUN, -0.35)));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, lerp(p[0], lp[0], 0.6), lerp(p[1], lp[1], 0.3), r * 0.1, r * 1.3, [[0, `rgba(255,206,140,${0.24 * k})`], [0.6, `rgba(255,196,120,${0.09 * k})`], [1, 'rgba(255,196,120,0)']]);
    ctx.fillRect(p[0] - r * 1.6, p[1] - r * 1.2, r * 3.2, r * 2.6); ctx.restore();
}
// ============================================================================ the outside (D8): the facade round one bay, the glass
function s3dFacade(ctx, C, t, za, zb) {
    const X = S3D_R.x0 - 0.28, k = S3D_DUSK, brick = s3dDuskCol('#b07a5a', '#a0644a', '#2e2a3e', k), mort = s3dDuskCol('#d8c8b0', '#c0a088', '#3a3850', k);
    const y0 = S3D_GY0 - 0.08, y1 = S3D_GY1 + 0.08, z0 = za - 0.08, z1 = zb + 0.08;
    // the reveal (the wall's thickness, lit inside edge) round the opening
    const rv = s3dDuskCol('#d8ccb8', '#c8a890', '#3e3c58', k);
    saFill(ctx, C, [[X, y0, z0], [S3D_R.x0, y0, z0], [S3D_R.x0, y1, z0], [X, y1, z0]], col(_dk(rv, 0.1))); saFill(ctx, C, [[X, y0, z1], [S3D_R.x0, y0, z1], [S3D_R.x0, y1, z1], [X, y1, z1]], col(_dk(rv, 0.25)));
    saFill(ctx, C, [[X, y1, z0], [S3D_R.x0, y1, z0], [S3D_R.x0, y1, z1], [X, y1, z1]], col(_dk(rv, 0.3)));
    // the glass: sky and the courtyard trees reflected (stronger as the room behind goes dim)
    const g = [[S3D_R.x0 - 0.01, S3D_GY0, za], [S3D_R.x0 - 0.01, S3D_GY0, zb], [S3D_R.x0 - 0.01, S3D_GY1, zb], [S3D_R.x0 - 0.01, S3D_GY1, za]];
    if (saPath(ctx, C, g)) { ctx.save(); ctx.clip(); const a = saP(C, S3D_R.x0, S3D_GY1, za), b = saP(C, S3D_R.x0, S3D_GY0, za), sc = s3dSkyCols(k);
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, col(sc[0], 0.32)], [0.6, col(sc[1], 0.16)], [1, col(sc[2], 0.06)]]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        ctx.globalCompositeOperation = 'source-over'; const lt = saP(C, S3D_R.x0, S3D_GY1, za), lb = saP(C, S3D_R.x0, S3D_GY0, zb);
        ctx.fillStyle = lg(ctx, lt[0], lt[1], lb[0], lb[1], [[0, 'rgba(255,255,255,0)'], [0.42, 'rgba(255,255,255,0)'], [0.47, col('#ffffff', 0.12 * (1 - k))], [0.53, col('#ffffff', 0.06 * (1 - k))], [0.6, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
        // a tree reflected at the top left of the bay (soft, dark)
        const tp = saP(C, S3D_R.x0, 3.6, za + 0.4); if (tp[2] > 0.2) { const rr = C.f * 0.9 / tp[2]; ctx.fillStyle = col(s3dDuskCol('#2a4030', '#3a3030', '#10142a', k), 0.22); for (let i = 0; i < 6; i++) { ellipse(ctx, tp[0] + Math.cos(i * 2.1) * rr * 0.6, tp[1] + Math.sin(i * 1.7) * rr * 0.3, rr * 0.5, rr * 0.35); ctx.fill(); } }
        ctx.restore(); }
    // the frame seen from outside (dark anodised), the mullion and transom
    const fc = s3dDuskCol('#4a4e54', '#4a4a50', '#1a1c26', k), bar = pts => saFill(ctx, C, pts, fc), zm = (za + zb) / 2, fw = 0.06;
    bar([[S3D_R.x0 - 0.02, S3D_GY0, zm - fw / 2], [S3D_R.x0 - 0.02, S3D_GY0, zm + fw / 2], [S3D_R.x0 - 0.02, S3D_GY1, zm + fw / 2], [S3D_R.x0 - 0.02, S3D_GY1, zm - fw / 2]]);
    bar([[S3D_R.x0 - 0.02, 2.87, za], [S3D_R.x0 - 0.02, 2.87, zb], [S3D_R.x0 - 0.02, 2.93, zb], [S3D_R.x0 - 0.02, 2.93, za]]);
    for (const [q0, q1] of [[za - 0.06, za], [zb, zb + 0.06]]) bar([[S3D_R.x0 - 0.02, S3D_GY0 - 0.06, q0], [S3D_R.x0 - 0.02, S3D_GY0 - 0.06, q1], [S3D_R.x0 - 0.02, S3D_GY1 + 0.06, q1], [S3D_R.x0 - 0.02, S3D_GY1 + 0.06, q0]]);
    bar([[S3D_R.x0 - 0.02, S3D_GY1, za], [S3D_R.x0 - 0.02, S3D_GY1, zb], [S3D_R.x0 - 0.02, S3D_GY1 + 0.06, zb], [S3D_R.x0 - 0.02, S3D_GY1 + 0.06, za]]);
    // the brick face round the opening (even-odd: a big quad with the opening cut out), mortar courses
    const big = [[X, -0.5, za - 9], [X, -0.5, zb + 9], [X, 6, zb + 9], [X, 6, za - 9]], hole = [[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]];
    ctx.save(); ctx.beginPath(); const add = pts => { const V = pts.map(p => saP(C, ...p)); if (V.some(p => p[2] < 0.1)) return false; V.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); return true; };
    if (add(big) && add(hole)) { ctx.fillStyle = col(brick); ctx.fill('evenodd'); ctx.clip('evenodd');
        ctx.strokeStyle = col(mort, 0.55); ctx.lineWidth = 1.4; for (let y = -0.4; y < 6; y += 0.075) { const a = saP(C, X - 0.001, y, za - 9), b = saP(C, X - 0.001, y, zb + 9); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        ctx.lineWidth = 1.1; const r = rngFrom(77); for (let y = -0.4, row = 0; y < 6; y += 0.075, row++) for (let z = za - 9 + (row % 2) * 0.11; z < zb + 9; z += 0.22) { const a = saP(C, X - 0.001, y, z), b = saP(C, X - 0.001, y + 0.075, z); if (a[2] > 0.2) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
        // the light from the window spilling on the brick at dusk, and the general shade under the eaves
        const wc = saP(C, X, 2.2, (za + zb) / 2), rr = C.f * 2.2 / Math.max(0.3, wc[2]); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, wc[0], wc[1], 1, rr, [[0, col('#ffcf8a', 0.22 * k)], [1, 'rgba(255,207,138,0)']]); ctx.fillRect(wc[0] - rr, wc[1] - rr, rr * 2, rr * 2);
        ctx.globalCompositeOperation = 'multiply'; const tp = saP(C, X, 6, za), bt = saP(C, X, 0, za); ctx.fillStyle = lg(ctx, 0, tp[1], 0, bt[1], [[0, 'rgba(120,110,130,1)'], [0.4, 'rgba(235,230,235,1)'], [1, 'rgba(200,196,210,1)']]); ctx.fillRect(-W, -H, 3 * W, 3 * H); }
    ctx.restore();
    // the concrete sill outside
    saBox(ctx, C, X - 0.08, X + 0.02, y0 - 0.08, y0, z0 - 0.1, z1 + 0.1, { top: col(s3dDuskCol('#d0ccc4', '#c0a898', '#4a4a5e', k)), front: col(s3dDuskCol('#a8a49c', '#987a6a', '#2a2a3a', k)), side: col(s3dDuskCol('#a8a49c', '#987a6a', '#2a2a3a', k)) });
}

// ============================================================================ the people
const S3D_CAST = (() => {
    const pickArr = (a, k) => a[((k * 7919) >>> 0) % a.length];
    const mk = (seed, female, over) => saStudent(seed, { female, over: Object.assign({ legs: pickArr(SA_LEGCOL, seed), shoeCol: pickArr(['#ecebe6', '#2a2a2e', '#8a6a48', '#c8c8cc', '#e8e2d6'], seed * 3) }, over || {}) });
    return {
        // the girls' friends: Marcus (the joker at the end of the table: tight dark curls, a denim-blue shirt),
        // Priya (long black hair, a cream hoodie, round wire glasses)
        marcus: mk(4501, false, { name: 'Marcus', hair: 'curls', hairCol: '#140c08', skin: TT_SKIN.s3, top: 'shirt', shirtCol: '#4a6a9a', iris: '#2c160c', w: 0.98, jawW: 1.02, glasses: undefined, freckles: 0 }),
        priya: mk(4502, true, { name: 'Priya', hair: 'long', hairCol: '#0e0a0a', skin: TT_SKIN.s2, top: 'hoodie', hoodCol: '#e8e0d0', glasses: 'wire', iris: '#2c160c', w: 0.86, jawW: 0.8, freckles: 0, hoop: false }),
        // the line, the staff, the walkers
        l1: mk(4511, false, { hair: 'quiff', hairCol: '#6a4426', skin: TT_SKIN.s4, top: 'hoodie', hoodCol: '#2a2a32' }),
        l2: mk(4512, true, { hair: 'pony', hairCol: '#2e1c12', skin: TT_SKIN.s5, top: 'cardigan', knit: '#c8503a', tee: '#efe6d6' }),
        l3: mk(4513, false, { hair: 'buzz', hairCol: '#120c0a', skin: TT_SKIN.s6, top: 'tee', topCol: '#3a8a5a', hoodCol: '#3a8a5a' }),
        l4: mk(4514, true, { hair: 'bob', hairCol: '#c09a6a', skin: TT_SKIN.s1, top: 'hoodie', hoodCol: '#9ab4d4' }),
        l5: mk(4515, false, { hair: 'messy', hairCol: '#2a2420', skin: TT_SKIN.s2, top: 'shirt', shirtCol: '#e8e2d6', glasses: 'wire' }),
        l6: mk(4516, true, { hair: 'curls', hairCol: '#1a120c', skin: TT_SKIN.s3, top: 'top', topCol: '#d06a4a', hoodCol: '#d06a4a' }),
        cook: mk(4521, true, { name: 'Mrs Ortiz', hair: 'bun', hairCol: '#3a2a20', skin: TT_SKIN.s5, age: 0.48, top: 'shirt', shirtCol: '#f4f2ee', w: 0.98, jawW: 0.92 }),
        cash: mk(4522, false, { name: 'Mr Bell', hair: 'buzz', hairCol: '#8a8278', skin: TT_SKIN.s4, age: 0.5, top: 'shirt', shirtCol: '#f4f2ee', w: 1.02, jawW: 1.06, glasses: 'wire' }),
        w1: mk(4531, true, { hair: 'long', hairCol: '#8a6240', skin: TT_SKIN.s4, top: 'hoodie', hoodCol: '#7a3a5a' }),
        w2: mk(4532, false, { hair: 'sidesweep', hairCol: '#2e1c12', skin: TT_SKIN.s5, top: 'tee', topCol: '#f0eadc', hoodCol: '#f0eadc' }),
        w3: mk(4533, false, { hair: 'curls', hairCol: '#120c0a', skin: TT_SKIN.s6, top: 'hoodie', hoodCol: '#c8a050' }),
        w4: mk(4534, true, { hair: 'bun', hairCol: '#4a2c18', skin: TT_SKIN.s1, top: 'cardigan', knit: '#3a6a4a', tee: '#e8e2d6' }),
    };
})();
const S3D_SLEEVE = { cardigan: 'knit', pyjama: 'pj', blazer: 'blazer', shirt: 'shirt', hoodie: 'hoodie', tee: 'tee', top: 'tee' };
function s3dSleeveCol(P) { return { cardigan: P.knit, pyjama: P.pj, blazer: P.blazer, shirt: P.shirtCol, hoodie: P.hoodCol, tee: P.topCol, top: P.topCol }[P.top] || P.hoodCol || '#5a5a62'; }
const S3D_HANDP = new Map();
function s3dHandP(P) { let Q = S3D_HANDP.get(P); if (Q) return Q; const hx = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), K = P.skin;
    Q = Object.assign({}, P, { skin: Object.assign({}, K, { base: hx(mix(K.base, K.light, 0.38)), dark: hx(mix(K.dark, K.base, 0.25)) }) }); S3D_HANDP.set(P, Q); return Q; }
// ---------------------------------------------------------------- diners: who sits where, and what they are doing
// a diner: { P, X, Zs (seat), fz (faces +-z), Zd (their place on the table), act, seed, to (the one they talk to) }
const S3D_GIRLS_T = [0.4, 9.8];
const S3D_DINERS = (() => {
    const out = [], hairs = [];
    let n = 0;
    for (const zc of S3D_ROWS) for (const xc of S3D_TX) {
        if (xc > 3 && zc < 6) continue; if (xc === S3D_GIRLS_T[0] && zc === S3D_GIRLS_T[1]) continue;
        const r = rngFrom(Math.round(xc * 100 + zc * 1000) + 17), T = [];
        for (const sz of [-1, 1]) for (const sx of [-0.99, -0.33, 0.33, 0.99]) { if (r() < 0.42) continue;
            const seed = 4600 + n++, female = r() < 0.5, P = saStudent(seed, { female, over: { name: 'd' + seed } });
            T.push({ P, X: xc + sx + (r() - 0.5) * 0.06, Zs: zc + sz * 0.6, fz: -sz, Zd: zc + sz * 0.18, xc, zc, sx, seed, kind: ['pasta', 'pizza', 'burger', 'salad', 'rice'][Math.floor(r() * 5)], slouch: r() }); }
        // acts: one talker per side with someone beside them, listeners around, the rest eat (fork, a sandwich, a
        // drink), scroll a phone or look about; each laughs at their own table's jokes, never in sync with another
        const tl = 35.2 + r() * 2.5, tl2 = tl + 3.6 + r() * 3.2, tl3 = tl2 + 3 + r() * 2;
        for (const d of T) { const mates = T.filter(q => q !== d && Math.abs(q.X - d.X) < 1.4);
            const v = r(); d.act = v < 0.3 ? 'fork' : v < 0.45 ? 'sandwich' : v < 0.55 ? 'drink' : v < 0.68 ? 'phone' : v < 0.85 ? 'listen' : 'talk';
            if ((d.act === 'talk' || d.act === 'listen') && !mates.length) d.act = 'fork';
            d.to = mates.length ? mates[Math.floor(r() * mates.length)] : null; d.laughs = [tl + r() * 0.15, tl2 + r() * 0.2, tl3 + r() * 0.15].filter(() => r() < 0.8);
            d.ph = r() * 6; d.sp = 0.85 + r() * 0.35; d.hand = r() < 0.82 ? 'R' : 'L'; }
        out.push(...T);
    }
    // the window ledge: a few on their own (facing the glass, -x)
    { const r = rngFrom(991); for (const z of S3D_WSEATS) { if (r() < 0.62 || (z > 4.4 && z < 8.2)) continue; const seed = 4600 + n++, P = saStudent(seed, { female: r() < 0.5, over: { name: 'd' + seed } });
        out.push({ P, X: S3D_WC.x1 + 0.38, Zs: z, ledge: true, fx: -1, fz: 0, Zd: z, act: r() < 0.5 ? 'phone' : 'fork', seed, kind: 'pasta', slouch: r(), laughs: [], ph: r() * 6, sp: 1, hand: 'R', to: null }); } }
    return out;
})();
// the girls' table: Priya, Zoe, Lily on the far side (facing -z), the chair with Lily's bag, Marcus at the end
const S3D_GT = { xc: 0.4, zc: 9.8, Zs: 10.4, priya: -0.59, zoe: 0.07, lily: 0.73, bag: 1.39, mX: -1.32, mZ: 9.85 };
// laugh envelope for a diner: a short chuckle that rises and settles (no big open laugh), b: 0..1
function s3dChuckle(t, list) { let k = 0; for (const t0 of list || []) { const u = t - t0; if (u > -0.05 && u < 1.6) k = Math.max(k, easeOut(clamp((u + 0.05) / 0.18), 2) * (1 - easeInOut(clamp((u - 0.5) / 1.1), 2))); } return k; }
// what a diner is doing at t: look target, head shares, expression, body aim, the bust's offset, arms
// arms: [{ hand 'R'|'L', w (world wrist), e (elbow hint), pose, roll, pitch, prop }]
function s3dRight(d) { return d.ledge ? [0, 0, -1] : [-d.fz, 0, 0]; }   // the diner's own right, world (facing +-z: right = -fz x)
function s3dFwd(d) { return d.ledge ? [-1, 0, 0] : [0, 0, d.fz]; }
function s3dBusy(d, t) {
    const R = s3dRight(d), F = s3dFwd(d), h = d.ledge ? S3D_WC.h : S3D_TH, P0 = d.ledge ? [d.X - 0.42, h, d.Zs] : [d.X, h, d.Zd];   // their place on the table
    const at = (r, f, y) => [P0[0] + R[0] * r + F[0] * f, y, P0[2] + R[2] * r + F[2] * f];
    const H0 = [d.X + F[0] * 0.06, 1.17 - (d.slouch || 0) * 0.05, d.Zs + F[2] * 0.06];
    const mouth = s3dA(H0, [F[0] * 0.1, -0.11, F[2] * 0.1]);
    const B = { look: at(0, 0.02, h), hk: 0.55, hp: 0.6, ex: {}, body: null, bk: 0, off: [F[0] * 0.04, -0.03, F[2] * 0.04], arms: [], props: {} };
    const ph = d.ph || 0, sp = d.sp || 1, laugh = s3dChuckle(t, d.laughs), hs = d.hand === 'L' ? -1 : 1;
    const rest = (hand, r, f, pose = 'flat') => { const sd = hand === 'R' ? 1 : -1; return { hand, w: at(sd * r, f, h + 0.022), e: at(sd * 0.3, -0.18, h + 0.03), pose, roll: -0.15, pitch: 1.05 }; };
    const chew = (u0) => Math.max(0, Math.sin(t * 8.5 * sp + ph)) * u0;
    const toH = d.to ? [d.to.X, 1.12, d.to.Zs] : at(0.6, 0.6, 1.1);
    switch (d.act) {
        case 'fork': {   // scoop on the plate .. lift .. bite .. down .. chew (3.4-4.2 s a mouthful)
            const T = 3.8 / sp, u = (((t + ph) / T) % 1 + 1) % 1, plate = at(hs * -0.06, 0.0, h + 0.03);
            const up = u < 0.3 ? 0 : u < 0.45 ? easeInOut((u - 0.3) / 0.15, 2) : u < 0.55 ? 1 : u < 0.7 ? 1 - easeInOut((u - 0.55) / 0.15, 2) : 0;
            const scoop = u < 0.3 ? 0.012 * Math.sin(u / 0.3 * TAU * 2) : 0, w = s3dM(s3dA(plate, [R[0] * hs * 0.06 + scoop, 0.02, R[2] * hs * 0.06]), s3dA(mouth, [R[0] * hs * 0.07, -0.05, R[2] * hs * 0.07 - F[2] * 0.06]), up);
            B.look = up > 0.3 ? s3dA(mouth, s3dK(F, 0.25)) : plate; B.hk = 0.5; B.hp = up > 0.3 ? 0.25 : 0.65;
            B.arms = [{ hand: d.hand, w, e: at(hs * 0.3, -0.12, h + 0.02 + 0.12 * up), pose: 'pinch', roll: lerp(-0.35, -0.9, up), pitch: lerp(0.75, 0.2, up), prop: 'fork', tip: up > 0.5 ? mouth : plate }, rest(d.hand === 'R' ? 'L' : 'R', 0.15, 0.04)];
            const bite = u > 0.5 && u < 0.58 ? Math.sin((u - 0.5) / 0.08 * Math.PI) : 0;
            B.ex = { jaw: 0.22 * bite + 0.1 * chew(u > 0.6 || u < 0.25 ? 1 : 0), shut: bite > 0.1 ? 0 : 1, browUp: 0.05 * up, pitch: -0.05 * up };
            B.off = s3dA(B.off, [F[0] * 0.03 * up, -0.01 * up, F[2] * 0.03 * up]);
            break; }
        case 'sandwich': {
            const T = 4.6 / sp, u = (((t + ph) / T) % 1 + 1) % 1, up = u < 0.15 ? easeInOut(u / 0.15, 2) : u < 0.4 ? 1 : u < 0.55 ? 1 - easeInOut((u - 0.4) / 0.15, 2) : 0;
            const low = at(0, -0.06, h + 0.07), hi = s3dA(mouth, [0, -0.04, -F[2] * 0.02 - F[0] * 0.02]), c = s3dM(low, hi, up);
            B.arms = [-1, 1].map(sd => ({ hand: sd > 0 ? 'R' : 'L', w: s3dA(c, [R[0] * sd * 0.07, -0.02, R[2] * sd * 0.07]), e: at(sd * 0.27, -0.16, h + 0.05 + 0.1 * up), pose: 'hold', roll: -0.6, pitch: 0.5 }));
            B.props.sandwich = c; B.look = up > 0.4 ? toH : at(0, 0.05, h); B.hk = up > 0.4 ? 0.7 : 0.5; B.hp = 0.5;
            const bite = u > 0.2 && u < 0.3 ? Math.sin((u - 0.2) / 0.1 * Math.PI) : 0;
            B.ex = { jaw: 0.25 * bite + 0.12 * chew(u > 0.3 ? 1 : 0), shut: bite > 0.1 ? 0 : 1 }; break; }
        case 'drink': {
            const T = 5.2 / sp, u = (((t + ph) / T) % 1 + 1) % 1, up = u < 0.2 ? 0 : u < 0.32 ? easeInOut((u - 0.2) / 0.12, 2) : u < 0.55 ? 1 : u < 0.67 ? 1 - easeInOut((u - 0.55) / 0.12, 2) : 0;
            const c0 = at(hs * 0.14, 0.08, h + 0.05), c1 = s3dA(mouth, [R[0] * hs * 0.02, -0.03, R[2] * hs * 0.02]);
            B.arms = [{ hand: d.hand, w: s3dM(c0, c1, up), e: at(hs * 0.3, -0.15, h + 0.04 + 0.12 * up), pose: 'hold', roll: -0.9, pitch: lerp(0.4, 0.1, up), prop: 'carton' }, rest(d.hand === 'R' ? 'L' : 'R', 0.15, 0.05)];
            B.look = up > 0.3 ? toH : at(0, 0, h); B.hk = 0.6; B.hp = 0.5; B.ex = { pitch: -0.12 * up, shut: 1, jaw: 0.08 * chew(up < 0.2 ? 1 : 0) }; break; }
        case 'phone': {
            const sc = Math.max(0, Math.sin(t * 2.3 * sp + ph)) * 0.01, c = at(0, -0.12, h + 0.1);
            B.arms = [-1, 1].map(sd => ({ hand: sd > 0 ? 'R' : 'L', w: s3dA(c, [R[0] * sd * 0.05, sd > 0 ? sc : 0, R[2] * sd * 0.05]), e: at(sd * 0.22, -0.2, h + 0.02), pose: 'hold', roll: -0.5, pitch: 0.3, noHand: sd < 0 }));
            B.props.phone = c; B.look = s3dA(c, [0, -0.02, 0]); B.hk = 0.6; B.hp = 0.75; B.ex = { smile: 0.08 + 0.1 * Math.max(0, Math.sin(t * 0.7 + ph)), lookX: 0.04 * Math.sin(t * 3 + ph) }; break; }
        case 'talk': {
            const g = Math.sin(t * 3.1 * sp + ph), g2 = Math.sin(t * 1.7 * sp + ph * 2), sd = d.to ? Math.sign(s3dD(s3dS([d.to.X, 0, d.to.Zs], [d.X, 0, d.Zs]), R)) || 1 : 1;
            B.look = toH; B.hk = 0.9; B.hp = 0.5; B.body = toH; B.bk = 0.5; B.off = s3dA(B.off, s3dK(R, sd * 0.03));
            B.ex = { talk: 0.5 + 0.25 * Math.max(0, g2), jaw: 0.2 * Math.max(0, Math.sin(t * 11 * sp + ph)), smile: 0.2 + 0.4 * laugh, browUp: 0.15 + 0.15 * Math.max(0, g), cheek: 0.3 * laugh };
            B.arms = [{ hand: sd > 0 ? 'R' : 'L', w: at(sd * (0.18 + 0.04 * g), 0.02 + 0.03 * g, h + 0.12 + 0.06 * Math.max(0, g2)), e: at(sd * 0.28, -0.15, h + 0.04), pose: { f: [0.12, 0.16, 0.22, 0.3], sp: 0.22, th: { abd: 0.6, opp: 0.1, flex: 0.1 } }, roll: -0.9 + 0.3 * g, pitch: 0.3 },
                rest(sd > 0 ? 'L' : 'R', 0.15, 0.05)];
            break; }
        default: {   // listen (nods, smiles, laughs at the talker's jokes); between bites
            const nod = Math.max(0, Math.sin(t * 4.2 * sp + ph));
            B.look = toH; B.hk = 0.85; B.hp = 0.55; B.body = toH; B.bk = 0.3;
            B.ex = { smile: 0.3 + 0.1 * Math.sin(t * 0.9 + ph), cheek: 0.15, pitch: 0.05 * nod, browUp: 0.1, jaw: 0.06 * chew(1) };
            B.arms = [rest('L', 0.13, 0.05), Object.assign(rest('R', 0.16, 0.08), { pose: 'relaxed', roll: -0.5 })];
        }
    }
    // a laugh at the table's joke: a chuckle with the head tipping back and the shoulders going
    if (laugh > 0.01) { const b = Math.abs(Math.sin((t - (d.laughs[0] || 0)) * 13)); Object.assign(B.ex, { smile: lerp(B.ex.smile || 0, 0.62, laugh), cheek: lerp(B.ex.cheek || 0, 0.5, laugh), squint: 0.3 * laugh, jaw: (B.ex.jaw || 0) * (1 - laugh) + laugh * (0.1 + 0.08 * b), shut: laugh > 0.3 ? 0 : B.ex.shut, browUp: 0.15 * laugh, pitch: (B.ex.pitch || 0) - 0.06 * laugh, shoulders: 0.15 * laugh * b });
        B.off = s3dA(B.off, [0, 0.01 * laugh * b, 0]); }
    B.H0 = H0; B.laugh = laugh;
    return B;
}
// the imagined stare (D3): heads turn to the lens one after another; each with its own flavour
const S3D_FL = ['cold', 'blank', 'judge', 'curious', 'smirk', 'wary'];
function s3dState(d, C, t, o = {}) {
    const B = s3dBusy(d, o.freezeT != null ? Math.min(t, o.freezeT) : t), H = s3dA(B.H0, B.off);
    const [yb, pb] = s3dAim(C, H, B.look), yH = clamp(yb * B.hk, -0.5, 0.5), pH = clamp(pb * B.hp, -0.2, 0.5) + (B.ex.pitch || 0);
    const dn = clamp((pb - 0.12) / 0.7), lx = clamp((yb - yH) * 3.2, -1.6, 1.6) + (B.ex.lookX || 0), ly = 2.2 * dn + clamp(pb - pH, -0.4, 0) * 2;
    const F = s3dFwd(d), front = s3dAim(C, [d.X, 1.17, d.Zs], s3dA([d.X, 1.17, d.Zs], s3dK(F, 3)))[0], bt = B.body ? s3dAim(C, H, B.body)[0] : front;
    const j = rngFrom(d.seed * 7), per = 2.6 + j() * 2, off = j() * per;
    const ex = Object.assign({}, B.ex, { yaw: yH, pitch: pH, lookX: lx, lookY: ly, bodyYaw: clamp(lerp(front, bt, B.bk), -0.6, 0.6), breath: 0.3 * Math.sin(t * 1.6 + d.seed), blink: (() => { const tb = Math.floor((t + off) / per) * per - off; return saBlink(t, [tb, tb + per]); })() });
    // the stare: k from st.t0 (the eyes first, the head 0.11 s later, the shoulders after)
    const S = o.stare; if (S && S.k > 0) {
        const kE = S.kE, kH = S.kH, kS = S.kS, fl = S3D_FL[d.seed % S3D_FL.length], hard = S.hard || 0;
        ex.yaw = lerp(ex.yaw, ex.yaw * 0.06, kH); ex.pitch = lerp(ex.pitch, 0.02 + 0.03 * hard, kH); ex.lookX = lerp(ex.lookX, clamp(-ex.yaw * 3.4, -1.7, 1.7), kE); ex.lookY = lerp(ex.lookY, -0.12, kE);
        ex.bodyYaw = lerp(ex.bodyYaw, ex.bodyYaw * 0.5, kH * 0.8);
        ex.smile = lerp(ex.smile || 0, fl === 'smirk' ? 0.42 : 0, kE); ex.cheek = lerp(ex.cheek || 0, fl === 'smirk' ? 0.22 : 0, kE); ex.jaw = lerp(ex.jaw || 0, fl === 'blank' ? 0.08 : 0.01, kE); ex.talk = lerp(ex.talk || 0, 0, kE); ex.shut = 1;
        ex.browDown = lerp(0, 0.08 + 0.2 * kS + 0.3 * hard, kE); ex.browIn = lerp(0, 0.06 + 0.12 * kS + 0.2 * hard, kE); ex.press = lerp(0, 0.12 + 0.2 * kS, kE); ex.squint = lerp(ex.squint || 0, 0.06 + 0.1 * kS + 0.2 * hard, kE);
        if (fl === 'judge') { ex.browAsym = 0.9 * kE; ex.asym = 0.6 * kE; ex.smile += 0.14 * kE; }
        else if (fl === 'curious') { ex.browUp = 0.3 * kE; ex.browDown *= 0.4; }
        else if (fl === 'blank') { ex.browDown *= 0.3; ex.press *= 0.4; ex.open = 1.05; }
        else if (fl === 'wary') { ex.browIn += 0.25 * kE; ex.lookY -= 0.3 * kE; }
        else if (fl === 'smirk') { ex.asym = 0.8 * kE; ex.press *= 0.3; }
        ex.blink = 0;
    }
    return { B, H, ex };
}
// the stare's clock for one person: t0 when their eyes land
function s3dStareK(t, t0, dur = 0.24) { const kE = easeInOut(clamp((t - (t0 - 0.075)) / 0.075), 2), r = clamp((t - (t0 - 0.11)) / (dur + 0.12)), kH = r <= 0 ? 0 : easeInOut(r, 2.2), kS = clamp((t - t0 - 0.15) / 1.1); return { k: Math.max(kE, kH), kE, kH, kS }; }
// ---------------------------------------------------------------- drawing a diner
function s3dSide(C, d, H, hand) {   // the screen side (-1 left, +1 right) of the diner's own right or left hand
    const R = s3dRight(d), a = saP(C, ...H), b = saP(C, ...s3dA(H, s3dK(R, 0.2))); const sr = b[0] >= a[0] ? 1 : -1; return hand === 'R' ? sr : -sr;
}
function s3dArmSolve(C, d, st, A, arm) {
    const sd = s3dSide(C, d, st.H, arm.hand), sk = cv2Socket(A.hp[0], A.hp[1], A.s, d.P, st.ex, {}, sd), vz = saToCam(C, ...st.H)[2], Sw = s3dUnproj(C, sk[0], sk[1], vz);
    const mid = s3dM(Sw, arm.w, 0.5), pole = arm.e ? s3dS(arm.e, mid) : [0, -1, 0];
    let [E, Wt] = s3dIK(Sw, arm.w, 0.29, 0.27, pole);
    const h = d.ledge ? S3D_WC.h : S3D_TH; if (E[1] < h + 0.025 && Math.abs(E[2] - d.Zd) < 0.45 && !d.ledge) E = [E[0], h + 0.025, E[2]];
    return { sd, sk, E, W: Wt, Sw };
}
function s3dStuArm(ctx, C, d, A, arm, Lt, sol) {
    const Es = saP(C, ...sol.E), Ws = saP(C, ...sol.W), s = (A.s + saScaleAt(C, ...sol.W)) / 2;
    cvArm2(ctx, sol.sk[0], sol.sk[1], Ws[0], Ws[1], s, sol.sd, s3dHandP(d.P), Lt, { sleeve: S3D_SLEEVE[d.P.top] || 'knit', col: s3dSleeveCol(d.P), elbow: [Es[0], Es[1]],
        hand: { pose: arm.pose || 'relaxed', roll: (arm.roll || 0) * sol.sd, pitch: arm.pitch || 0, size: arm.size || 1 }, noHand: !!arm.noHand, kind: 'teen' });
}
function s3dProps(ctx, C, d, st, sols) {
    const B = st.B;
    for (const q of sols) { const a = q.arm, w = q.sol.W;
        if (a.prop === 'fork') { const tip = s3dA(w, s3dK(s3dN(s3dS(a.tip || w, w)), 0.12)), p0 = saP(C, ...s3dA(w, [0, 0.01, 0])), p1 = saP(C, ...tip); if (p0[2] < 0.2) continue;
            const lw = Math.max(1, C.f * 0.007 / p0[2]); ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
            ctx.strokeStyle = 'rgba(60,60,70,0.5)'; ctx.lineWidth = lw * 0.4; ctx.stroke(); }
        if (a.prop === 'carton') { const p = saP(C, ...s3dA(w, [0, 0.05, 0])); if (p[2] < 0.2) continue; const s = C.f / p[2]; ctx.fillStyle = '#f2f0ea'; ctx.fillRect(p[0] - 0.03 * s, p[1] - 0.05 * s, 0.06 * s, 0.09 * s); ctx.fillStyle = '#3a6ab8'; ctx.fillRect(p[0] - 0.03 * s, p[1] - 0.05 * s, 0.06 * s, 0.025 * s); ctx.strokeStyle = 'rgba(40,40,50,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(p[0] - 0.03 * s, p[1] - 0.05 * s, 0.06 * s, 0.09 * s); }
    }
    if (B.props.sandwich) { const p = saP(C, ...B.props.sandwich); if (p[2] > 0.2) { const s = C.f / p[2]; ctx.fillStyle = '#e8c48a'; ctx.beginPath(); ctx.roundRect(p[0] - 0.065 * s, p[1] - 0.035 * s, 0.13 * s, 0.07 * s, 0.02 * s); ctx.fill(); ctx.fillStyle = '#7aa84a'; ctx.fillRect(p[0] - 0.062 * s, p[1] - 0.004 * s, 0.124 * s, 0.012 * s); ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(p[0] - 0.065 * s, p[1] - 0.035 * s, 0.13 * s, 0.07 * s, 0.02 * s); ctx.stroke(); } }
    if (B.props.phone) { const p = saP(C, ...B.props.phone); if (p[2] > 0.2) { const s = C.f * SA_U / p[2]; saPhoneAt(ctx, p[0], p[1], s * 0.85, 0, ['#2a2a32', '#e85a8a', '#3a6ac8', '#f2d6c8'][d.seed % 4]); } }
}
// shins and shoes under the table (far-side diners facing the lens)
function s3dDinerLegs(ctx, C, d, t) {
    if (d.ledge) return; const j = rngFrom(d.seed * 11), lc = SA_LEGCOL[Math.floor(j() * SA_LEGCOL.length)], shoe = [['#ecebe6', '#b8b4aa'], ['#2a2c34', '#141418'], ['#5a6a8a', '#2a3448'], ['#8a5a3a', '#4a2e1a']][Math.floor(j() * 4)];
    const F = s3dFwd(d), R = s3dRight(d), spread = 0.07 + j() * 0.05, tap = 0.012 * Math.max(0, Math.sin(t * 7 + d.seed)) * (j() < 0.3 ? 1 : 0);
    for (const sd of [-1, 1]) { const kx = d.X + R[0] * sd * spread, kz = d.Zs + F[2] * 0.36, az = d.Zs + F[2] * 0.4, ay = 0.09 + (sd > 0 ? tap : 0);
        const q = [[kx - 0.055, 0.48, kz], [kx + 0.055, 0.48, kz], [kx + 0.042, ay, az], [kx - 0.042, ay, az]];
        if (saPath(ctx, C, q)) { ctx.fillStyle = col(_dk(lc, 0.1)); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,20,0.45)'; ctx.lineWidth = 1.1; ctx.stroke(); }
        const h = saP(C, kx, ay - 0.02, az), toe = saP(C, kx, 0.035, az + F[2] * 0.14); if (h[2] < 0.2) continue; const sw = C.f * 0.046 / h[2];
        ctx.fillStyle = '#f2f0ea'; ctx.beginPath(); ctx.ellipse((h[0] + toe[0]) / 2, (h[1] + toe[1]) / 2 + sw * 0.2, sw * 1.02, sw * 0.6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = shoe[0]; ctx.beginPath(); ctx.ellipse((h[0] + toe[0]) / 2, (h[1] + toe[1]) / 2, sw * 0.95, sw * 0.55, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,20,0.4)'; ctx.lineWidth = 1; ctx.stroke(); }
    const p = saP(C, d.X, 0.002, d.Zs + F[2] * 0.3); if (p[2] > 0.2) { const r = C.f * 0.2 / p[2]; saContactShadow(ctx, p[0], p[1], r, r * 0.25, 0.22, Math.max(2, r * 0.12)); }
}
// a diner seen from behind: the back of the head (hair by style), ears, the neck, the garment's back, shoulders and
// upper arms going forward to the table; laughing shakes the shoulders, chewing bobs the head
function s3dBackBust(ctx, C, d, st, Lt) {
    const P = d.P, H = st.H, hp = saP(C, ...H); if (hp[2] < 0.25) return; const u = C.f * SA_U / hp[2], s = u;
    const ex = st.ex, R = s3dRight(d), lean = clamp((saP(C, ...s3dA(H, s3dK(R, 0.1)))[0] - hp[0]) / (0.1 * C.f / hp[2]), -1, 1);   // +1: their right is screen right
    const turn = clamp(-(ex.yaw || 0) * 1.4, -0.6, 0.6) * (lean >= 0 ? 1 : -1), sh = (ex.shoulders || 0) * 30 * s;
    const seat = saP(C, d.X, 0.47, d.Zs), sx = hp[0], sy = hp[1], c = s3dSleeveCol(P), cd = col(_dk(c, 0.3)), lx = Lt.x ?? 0.5;
    const shY = sy + 318 * s - sh, shW = (P.female ? 330 : 372) * s, wY = seat[1];
    const grad = (x0, x1, base) => lg(ctx, x0, 0, x1, 0, [[0, col(lx < 0 ? _lt(base, 0.1) : _dk(base, 0.28))], [0.5, base], [1, col(lx < 0 ? _dk(base, 0.28) : _lt(base, 0.1))]]);
    // upper arms (behind the torso's edge, angled down and forward)
    for (const sd of [-1, 1]) { const ax = sx + sd * (shW - 30 * s), el = [sx + sd * (shW + 40 * s), shY + 360 * s];
        ctx.strokeStyle = cd; ctx.lineWidth = 120 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, shY + 50 * s); ctx.lineTo(el[0], el[1]); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 96 * s; ctx.stroke(); }
    // the torso's back
    ctx.fillStyle = grad(sx - shW, sx + shW, c); ctx.beginPath(); ctx.moveTo(sx - 100 * s, shY - 28 * s);
    ctx.quadraticCurveTo(sx - shW * 0.72, shY - 14 * s, sx - shW, shY + 72 * s); ctx.lineTo(sx - shW * 0.88, wY); ctx.lineTo(sx + shW * 0.88, wY); ctx.lineTo(sx + shW, shY + 72 * s); ctx.quadraticCurveTo(sx + shW * 0.72, shY - 14 * s, sx + 100 * s, shY - 28 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(24,16,20,0.55)'; ctx.lineWidth = Math.max(1, 6 * s); ctx.stroke();
    ctx.strokeStyle = col(_dk(c, 0.22), 0.6); ctx.lineWidth = Math.max(1, 5 * s); ctx.beginPath(); ctx.moveTo(sx + turn * 30 * s, shY + 40 * s); ctx.quadraticCurveTo(sx + turn * 40 * s, (shY + wY) / 2, sx + turn * 20 * s, wY); ctx.stroke();   // the spine fold
    // the neck
    const nk = P.skin.base; ctx.fillStyle = lg(ctx, sx - 60 * s, 0, sx + 60 * s, 0, [[0, col(_dk(nk, 0.25))], [0.5, nk], [1, col(_dk(nk, 0.2))]]); ctx.beginPath(); ctx.roundRect(sx - 92 * s + turn * 20 * s, sy + 90 * s, 184 * s, shY - sy - 70 * s, 50 * s); ctx.fill();
    // the collar / hood
    if (P.top === 'hoodie') { ctx.fillStyle = col(_dk(c, 0.12)); ctx.beginPath(); ctx.ellipse(sx + turn * 10 * s, shY - 10 * s, 210 * s, 90 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(24,16,20,0.45)'; ctx.lineWidth = Math.max(1, 5 * s); ctx.stroke();
        ctx.strokeStyle = col(_dk(c, 0.35)); ctx.beginPath(); ctx.ellipse(sx + turn * 10 * s, shY - 30 * s, 120 * s, 40 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else if (P.top === 'shirt') { ctx.fillStyle = col(_lt(c, 0.08)); ctx.beginPath(); ctx.moveTo(sx - 90 * s, shY - 40 * s); ctx.quadraticCurveTo(sx, shY - 10 * s, sx + 90 * s, shY - 40 * s); ctx.lineTo(sx + 80 * s, shY - 5 * s); ctx.quadraticCurveTo(sx, shY + 20 * s, sx - 80 * s, shY - 5 * s); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(24,16,20,0.4)'; ctx.lineWidth = Math.max(1, 4 * s); ctx.stroke(); }
    else { ctx.strokeStyle = col(_dk(c, 0.3)); ctx.lineWidth = Math.max(1, 10 * s); ctx.beginPath(); ctx.ellipse(sx, shY - 30 * s, 75 * s, 26 * s, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    // the head: ears, the skull (skin under thin hair), the hair mass by style
    const hx = sx + turn * 40 * s, hy = sy - 16 * s + (ex.pitch || 0) * 40 * s, hr = 158 * s, hc = P.hairCol || '#2a1a12', hl = col(_lt(hc, 0.16)), hd2 = col(_dk(hc, 0.3));
    for (const sd of [-1, 1]) { ctx.fillStyle = col(_dk(nk, 0.08)); ctx.beginPath(); ctx.ellipse(hx + sd * (hr + 4 * s) - turn * sd * 18 * s, hy + 40 * s, 26 * s, 52 * s, sd * 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(24,16,20,0.4)'; ctx.lineWidth = Math.max(1, 4 * s); ctx.stroke(); }
    ctx.fillStyle = nk; ctx.beginPath(); ctx.ellipse(hx, hy, hr, 198 * s, 0, 0, TAU); ctx.fill();
    const hairG = lg(ctx, hx - hr, hy - 190 * s, hx + hr, hy + 100 * s, [[0, lx < 0 ? hl : hd2], [0.5, hc], [1, lx < 0 ? hd2 : hl]]), hs = P.hair;
    ctx.fillStyle = hairG; ctx.strokeStyle = 'rgba(20,12,10,0.55)'; ctx.lineWidth = Math.max(1, 5 * s);
    const cap = (bot, puff = 1) => { ctx.beginPath(); ctx.ellipse(hx, hy - 20 * s, hr * 1.06 * puff, 182 * s * puff, 0, Math.PI * 0.98, Math.PI * 2.02); ctx.lineTo(hx + hr * 1.02 * puff, hy + bot * s); ctx.quadraticCurveTo(hx, hy + (bot + 30) * s, hx - hr * 1.02 * puff, hy + bot * s); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (hs === 'buzz') { ctx.save(); ctx.globalAlpha = 0.82; cap(95); ctx.restore(); }
    else if (hs === 'long' || (hs === 'curls' && P.female)) { const L = hs === 'curls' ? 260 : 380, pf = hs === 'curls' ? 1.18 : 1.04; ctx.beginPath(); ctx.ellipse(hx, hy - 20 * s, hr * 1.08 * pf, 186 * s * pf, 0, Math.PI, TAU); ctx.lineTo(hx + hr * 1.12 * pf, hy + L * s); ctx.quadraticCurveTo(hx, hy + (L + 50) * s, hx - hr * 1.12 * pf, hy + L * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col(_dk(hc, 0.4), 0.5); ctx.lineWidth = Math.max(1, 3 * s); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(hx + i * 40 * s, hy - 120 * s); ctx.quadraticCurveTo(hx + i * 55 * s, hy + 80 * s, hx + i * 48 * s, hy + (L - 20) * s); ctx.stroke(); } }
    else if (hs === 'pony') { cap(60); const sw = Math.sin(st.t * 2.1 + d.seed) * 14 * s; ctx.fillStyle = hairG; ctx.beginPath(); ctx.moveTo(hx - 40 * s, hy - 60 * s); ctx.quadraticCurveTo(hx - 70 * s + sw, hy + 200 * s, hx + sw * 1.5, hy + 360 * s); ctx.quadraticCurveTo(hx + 70 * s + sw, hy + 200 * s, hx + 40 * s, hy - 60 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a2a32'; ctx.fillRect(hx - 30 * s, hy - 70 * s, 60 * s, 22 * s); }
    else if (hs === 'bun') { cap(55); ctx.fillStyle = hairG; ctx.beginPath(); ctx.arc(hx, hy - 150 * s, 72 * s, 0, TAU); ctx.fill(); ctx.stroke(); }
    else if (hs === 'bob') { cap(150, 1.08); }
    else if (hs === 'curls') { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI, r = hr * (1.12 + 0.07 * Math.sin(i * 2.7 + d.seed)); const x = hx + Math.cos(a) * r, y = hy - 20 * s + Math.sin(a) * 190 * s * 1.06; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.lineTo(hx + hr * 1.08, hy + 80 * s); ctx.quadraticCurveTo(hx, hy + 120 * s, hx - hr * 1.08, hy + 80 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { cap(hs === 'quiff' ? 70 : 100); ctx.strokeStyle = col(_dk(hc, 0.4), 0.55); ctx.lineWidth = Math.max(1, 3 * s); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(hx + i * 25 * s, hy - 150 * s); ctx.quadraticCurveTo(hx + i * 38 * s, hy - 20 * s, hx + i * 34 * s, hy + 70 * s); ctx.stroke(); } }
    // the window light on their back (rim on the lit side)
    const k = s3dSunAt(H); if (k > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const rx = sx + (lx < 0 ? -1 : 1) * shW; ctx.fillStyle = rg(ctx, rx, shY, 1, shW, [[0, `rgba(255,210,150,${0.3 * k})`], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(rx - shW, shY - shW, shW * 2, shW * 2); ctx.restore(); }
}
// a diner facing the lens: legs, the bust (cut at the seat; the table hides the lap), then (after the table) the arms
function s3dDinerBody(ctx, C, d, st, Lt, t) {
    const hp = saP(C, ...st.H); if (hp[2] < 0.2) return null; const A = { hp, s: saScaleAt(C, ...st.H) };
    s3dDinerLegs(ctx, C, d, t);
    const seat = saP(C, d.X, 0.47, d.Zs - (d.fz || 0) * 0.12);
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip(); hvFace(ctx, hp[0], hp[1], A.s, d.P, st.ex, Lt, t, { arms: false }); ctx.restore();
    s3dSunOn(ctx, C, st.H, A.s);
    return A;
}
function s3dDinerArms(ctx, C, d, st, A, Lt, t) {
    if (!A) return; const sols = st.B.arms.map(arm => ({ arm, sol: s3dArmSolve(C, d, st, A, arm) }));
    for (const q of sols) { if (q.sol.W[1] > S3D_TH + 0.06) continue; const e = saP(C, q.sol.E[0], S3D_TH + 0.001, q.sol.E[2]), w = saP(C, q.sol.W[0], S3D_TH + 0.001, q.sol.W[2]), r = C.f * 0.04 / Math.max(0.3, w[2]);
        ctx.save(); ctx.filter = `blur(${Math.max(2, r * 0.35)}px)`; ctx.strokeStyle = 'rgba(40,28,18,0.28)'; ctx.lineCap = 'round'; ctx.lineWidth = r * 1.3; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(w[0], w[1]); ctx.stroke(); ctx.restore(); }
    for (const q of sols) s3dStuArm(ctx, C, d, A, q.arm, Lt, q.sol);
    s3dProps(ctx, C, d, st, sols);
    const over = [...new Set(sols.map(q => q.sol.sd))]; if (over.length) cv2Caps(ctx, A.hp[0], A.hp[1], A.s, d.P, st.ex, Lt, t, {}, over);
}
// the screen box of a diner (for the clipped layers)
function s3dDinerBox(C, d) { const F = s3dFwd(d), R = s3dRight(d); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const a of [-0.55, 0.55]) for (const f of [-0.3, 0.75]) for (const y of [0, 1.45]) { const p = saP(C, d.X + R[0] * a + F[0] * f, y, d.Zs + R[2] * a + F[2] * f); if (p[2] < 0.1) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    return [x0 - 30, y0 - 30, x1 + 30, y1 + 30]; }
// ---------------------------------------------------------------- one table's people as hooks for s3dTableSet
const S3D_BY = (() => { const m = {}; for (const d of S3D_DINERS) { if (d.ledge) continue; const k = d.xc + ',' + d.zc; (m[k] = m[k] || []).push(d); } return m; })();
function s3dFacing(C, d) { return d.ledge ? C.pos[0] < d.X : (C.pos[2] - d.Zs) * d.fz > 0; }
// o.stare(d) -> stare clock or null; o.extra: { far: [], near: [] } custom people for this table ({draw, arms, d})
function s3dTableHooks(ctx, C, t, xc, zc, Lt, o = {}) {
    const ds = S3D_BY[xc + ',' + zc] || [], far = [], near = [];
    for (const d of ds) (s3dFacing(C, d) ? far : near).push(d);
    const byX = (a, b) => saToCam(C, b.X, 1, b.Zs)[2] - saToCam(C, a.X, 1, a.Zs)[2];
    far.sort(byX); near.sort(byX);
    const st = new Map(), A = new Map(), so = d => ({ stare: o.stare ? o.stare(d) : null });
    const occupied = ch => ds.some(d => Math.abs(d.X - ch.x) < 0.2 && Math.abs(d.Zs - ch.z) < 0.2);
    return {
        farPeople: () => { for (const d of far) { const S = s3dState(d, C, t, so(d)); S.t = t; st.set(d, S); const bb = s3dDinerBox(C, d); if (!s3dOnScreen(bb)) continue; s3dScoped(ctx, bb, () => A.set(d, s3dDinerBody(ctx, C, d, S, Lt, t))); }
            if (o.extra && o.extra.far) o.extra.far.forEach(f => f.body()); },
        onTable: () => { for (const d of ds) s3dTrayFood(ctx, C, d.X, S3D_TH + 0.001, d.Zd, d.fz > 0 ? Math.PI : 0, d.seed * 3 + 1, { kind: d.kind, noDrink: d.act === 'drink' }); if (o.onTable) o.onTable(); },
        farArms: () => { for (const d of far) { if (!A.get(d)) continue; const bb = s3dDinerBox(C, d); s3dScoped(ctx, bb, () => s3dDinerArms(ctx, C, d, st.get(d), A.get(d), Lt, t)); }
            if (o.extra && o.extra.far) o.extra.far.forEach(f => f.arms && f.arms()); },
        nearPeople: () => { for (const d of near) { const S = s3dState(d, C, t, so(d)); S.t = t; s3dBackBust(ctx, C, d, S, Lt); } if (o.extra && o.extra.near) o.extra.near.forEach(f => f.body()); },
        afterNear: o.afterNear,
        skip: o.skip,
    };
}
// the room with everyone at the tables; o.tables: { 'x,z': hooks-override fn(ctx, C, t, Lt) -> hooks }
function s3dScene(ctx, C, t, Lt, o = {}) {
    s3dBack(ctx, C, t); s3dRoomLight(ctx, C, t);
    const items = (o.list || []).slice();
    for (const z of S3D_ROWS) for (const x of S3D_TX) { if (x > 3 && z < 6) continue; const v = saToCam(C, x, 0.7, z); if (v[2] < -1.6) continue;
        const key = x + ',' + z, fn = o.tables && o.tables[key];
        items.push({ d: v[2], fn: () => s3dTableSet(ctx, C, t, x, z, fn ? fn(ctx, C, t, Lt) : s3dTableHooks(ctx, C, t, x, z, Lt, { stare: o.stare })) }); }
    // the ledge diners (backs to the room)
    for (const d of S3D_DINERS) if (d.ledge) { const v = saToCam(C, d.X, 1, d.Zs); if (v[2] < 0.3) continue; items.push({ d: v[2], fn: () => s3dLedgeDiner(ctx, C, d, t, Lt, o) }); }
    items.sort((a, b) => b.d - a.d); for (const it of items) it.fn();
}
function s3dLedgeDiner(ctx, C, d, t, Lt, o = {}) {
    const S = s3dState(d, C, t, { stare: o.stare ? o.stare(d) : null }); S.t = t;
    if (s3dFacing(C, d)) { const bb = s3dDinerBox(C, d); s3dScoped(ctx, bb, () => { const A = s3dDinerBody(ctx, C, d, S, Lt, t); s3dDinerArms(ctx, C, d, S, A, Lt, t); }); }
    else { s3dBackBust(ctx, C, d, S, Lt); s3dChair(ctx, C, d.X, d.Zs, 0, S3D_CHAIRC[d.seed % S3D_CHAIRC.length]); }
}

// ============================================================================ carrying a tray (Noah, the line, walkers)
// the tray's frame for a person at X, Z heading hd: c (centre), R (their right), F (forward); o: y, fwd, tilt, roll, tr
function s3dTrayFrame(X, Z, hd, o = {}) {
    const F = [Math.sin(hd), 0, Math.cos(hd)], R = [Math.cos(hd), 0, -Math.sin(hd)], tr = o.tr || [0, 0, 0];
    const c = [X + F[0] * (o.fwd ?? 0.3) + tr[0], (o.y ?? 1.0) + tr[1], Z + F[2] * (o.fwd ?? 0.3) + tr[2]];
    return { c, F, R, hd, tilt: o.tilt || 0, roll: o.roll || 0 };
}
const s3dTP = (fr, r, f, u) => [fr.c[0] + fr.R[0] * r + fr.F[0] * f, fr.c[1] + u + f * fr.tilt + r * fr.roll, fr.c[2] + fr.R[2] * r + fr.F[2] * f];
// The carrying grip, built in 3D in the tray frame: b = outward from the side rim, f = forward along it, u = up from
// the tray top. Palm up under the side edge, fingers flat under the tray pointing inward-forward, the thumb over the
// rim lying on top. Everything below the tray plane is drawn before the tray (the tray hides what is under it); the
// thumb's last two bones after it.
const S3D_RIM = 0.19, S3D_TRAYT = 0.012;
function s3dGrip(fr, sd) { return { G: s3dTP(fr, sd * (S3D_RIM + 0.0), 0, 0), Wr: s3dTP(fr, sd * (S3D_RIM + 0.052), -0.078, -0.032) }; }
function s3dBlobPath(ctx, pts) { const n = pts.length; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (i === 0) { const z = pts[n - 1], m0 = [(z[0] + a[0]) / 2, (z[1] + a[1]) / 2]; ctx.moveTo(m0[0], m0[1]); } ctx.quadraticCurveTo(a[0], a[1], m[0], m[1]); } ctx.closePath(); }
// a tapered tube through projected points [x, y, depth] with world radii (metres): ink pass, skin pass, a soft
// highlight along the lit top edge
function s3dTube(ctx, C, pts, rw, K, o = {}) {
    if (pts.some(p => p[2] < 0.12)) return; const R = pts.map((p, i) => C.f * rw[i] / p[2]), ink = o.ink || col(mix(K.dark, '#140804', 0.5), 0.85), iw = Math.max(1, (o.iw ?? 0.0026) * C.f / pts[0][2]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; ctx.strokeStyle = pass ? (o.fill || K.base) : ink; ctx.lineWidth = R[i] + R[i + 1] + (pass ? 0 : 2 * iw); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    if (o.hi !== 0) { ctx.strokeStyle = col(K.light, o.hi ?? 0.5); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], r = (R[i] + R[i + 1]) / 2; ctx.lineWidth = r * 0.55; ctx.beginPath(); ctx.moveTo(a[0], a[1] - r * 0.42); ctx.lineTo(b[0], b[1] - r * 0.42); ctx.stroke(); } }
}
function s3dHandGeo(sd) {   // the hand in tray-frame coordinates [b, f, u] (metres)
    const W = [0.052, -0.078, -0.032], dh = [-0.74, 0.67], kl = [0.67, 0.74], M = [W[0] + 0.082 * dh[0], W[1] + 0.082 * dh[1]];
    const at = (p, k, a, u) => [p[0] + kl[0] * k + dh[0] * a, p[1] + kl[1] * k + dh[1] * a, u];
    const palm = []; for (const u of [-S3D_TRAYT - 0.002, -0.042]) palm.push(at(W, 0.026, 0, u + 0.004), at(W, -0.024, 0, u + 0.004), at(M, -0.031, 0, u), at(M, 0.037, 0, u), at(M, 0.042, -0.03, u + 0.002));
    const fingers = [0.028, 0.009, -0.01, -0.027].map((k, i) => { const L = [0.044, 0.05, 0.047, 0.037][i]; return [at(M, k, 0, -0.028), at(M, k, L * 0.55, -S3D_TRAYT - 0.009), at(M, k, L, -S3D_TRAYT - 0.008), at(M, k, L * 1.4, -S3D_TRAYT - 0.012)]; });
    const thumb = [at(W, 0.022, 0.012, -0.03), [0.016, 0.0, -0.012], [0.004, 0.016, 0.003], [-0.016, 0.028, 0.0115], [-0.034, 0.035, 0.0105]];
    return { W, palm, fingers, thumb };
}
function s3dHandUnder(ctx, C, fr, sd, P, Lt) {
    const K = s3dHandP(P).skin, G = s3dHandGeo(sd), w = q => saP(C, ...s3dTP(fr, sd * (S3D_RIM + q[0]), q[1], q[2]));
    const pp = G.palm.map(w); if (pp.some(p => p[2] < 0.15)) return; const sc = C.f / pp[0][2];
    const under = col(mix(K.base, K.dark, 0.32)), ink = col(mix(K.dark, '#140804', 0.5), 0.85);
    // the fingers flat under the tray (mostly hidden by it), then the palm block, then the thumb's metacarpal
    for (const f of G.fingers.slice().reverse()) s3dTube(ctx, C, f.map(w), [0.0095, 0.0088, 0.0081, 0.0072], K, { fill: under, hi: 0.18 });
    const hull = s3dHull(pp.map(p => [p[0], p[1]])); ctx.beginPath(); hull.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    const g0 = w([0, -0.03, -0.02]), g1 = w([0.06, -0.03, -0.02]); ctx.fillStyle = lg(ctx, g0[0], g0[1], g1[0], g1[1], [[0, under], [0.55, K.base], [1, col(mix(K.base, K.light, 0.25))]]);
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 0.0026 * sc); ctx.lineJoin = 'round'; ctx.stroke();
    const th = G.thumb.map(w); s3dTube(ctx, C, th.slice(0, 3), [0.0145, 0.0125, 0.0108], K);
    // the shade of the tray's edge on the hand just under it
    const e0 = w([0.0, -0.09, -0.016]), e1 = w([0.0, 0.03, -0.016]); ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = col(K.dark); ctx.lineWidth = Math.max(1, 0.006 * sc); ctx.filter = `blur(${Math.max(0.8, 0.003 * sc)}px)`; ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.stroke(); ctx.restore();
}
function s3dHandOver(ctx, C, fr, sd, P, Lt) {
    const K = s3dHandP(P).skin, G = s3dHandGeo(sd), w = q => saP(C, ...s3dTP(fr, sd * (S3D_RIM + q[0]), q[1], q[2])), th = G.thumb.map(w); if (th.some(p => p[2] < 0.15)) return;
    const sc = C.f / th[2][2];
    // the thumb's shadow on the tray, then the thumb over the rim (proximal + distal bones) with its knuckle crease and nail
    { const a = w([-0.02, 0.022, 0.002]), r = 0.016 * sc; ctx.save(); ctx.fillStyle = 'rgba(20,16,24,0.22)'; ctx.filter = `blur(${Math.max(1.2, r * 0.35)}px)`; ellipse(ctx, a[0] + r * 0.2, a[1] + r * 0.25, r * 1.4, r * 0.5); ctx.fill(); ctx.restore(); }
    s3dTube(ctx, C, th.slice(1), [0.0122, 0.0108, 0.0098, 0.0088], K);
    const j = th[3], d = Math.atan2(th[4][1] - th[2][1], th[4][0] - th[2][0]), r = 0.01 * sc;
    ctx.strokeStyle = col(K.dark, 0.45); ctx.lineWidth = Math.max(0.7, 0.0014 * sc); ctx.beginPath(); ctx.ellipse(j[0], j[1], r * 0.35, r * 0.9, d, -1.2, 1.2); ctx.stroke();
    const n = w([-0.03, 0.033, 0.0185]); ctx.fillStyle = col(mix(K.light, '#ffe6dc', 0.5), 0.95); ctx.beginPath(); ctx.ellipse(n[0], n[1], r * 0.62, r * 0.42, d, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(K.dark, 0.5); ctx.lineWidth = Math.max(0.6, 0.0012 * sc); ctx.stroke();
}
// a standing / walking person with a tray in both hands. p: { P, X, Z, hd, ex, walk:{t0, v, dir, p0, ref}, tray:{...},
// pack, headK, eyeY, fo }
function s3dCarry(ctx, C, p, t, Lt) {
    const P = p.P, life = Object.assign(saLife(P.seed, t, p.life || {}), p.ex || {}), o = { pack: p.pack, headK: p.headK, eyeY: p.eyeY };
    if (p.walk) { const Wl = saWalkLegs(t, p.walk.t0, { amp: p.walk.amp ?? 1 }), b = Wl.bob; o.fo = Object.assign({ legs: Wl.legs, weight: Wl.weight, hipX: 0 }, p.fo || {}); life.breath = 0.3 * b;
        const k = Math.floor((t - p.walk.t0) / BM.beat), tc = p.walk.t0 + k * BM.beat, dc = p.walk.v * Math.max(0, tc - p.walk.ref) + 0.32;
        const fb = saP(C, p.X, 0, p.Z), fc = saP(C, p.walk.p0[0] + p.walk.dir[0] * dc, 0, p.walk.p0[1] + p.walk.dir[1] * dc); o.anchor = [fb[0], lerp(fb[1], fc[1], 0.85)]; o.eyeY = (P.female ? 1.53 : 1.6) + 0.02 * b; }
    else if (p.fo) o.fo = p.fo;
    else { const I = s3bIdle(P.seed, t, p.idleK ?? 0.6); o.fo = { weight: I.weight, hipX: I.hipX, legs: { L: { th: 0.02, kn: 0.04 + 0.14 * Math.max(0, I.weight), fd: -0.35, fa: 0.1 * Math.max(0, I.weight) }, R: { th: -0.04, kn: 0.04 + 0.14 * Math.max(0, -I.weight), fd: 0.4, fa: 0.1 * Math.max(0, -I.weight) } } }; life.bodyYaw = (life.bodyYaw || 0) + I.bodyYaw; life.roll = (life.roll || 0) + I.roll * 0.5; }
    const bob = p.walk ? 0.012 * saWalkLegs(t, p.walk.t0).bob : 0.004 * Math.sin(t * 1.6 + P.seed);
    const fr = s3dTrayFrame(p.X, p.Z, p.hd, Object.assign({ fwd: 0.27 }, p.tray || {}, { y: ((p.tray && p.tray.y) ?? 1.1) + bob }));
    const cx = saP(C, ...fr.c)[0];
    const sides = [-1, 1].map(sd => { const g = s3dGrip(fr, sd), ws = saP(C, ...g.Wr), el = saP(C, ...s3dTP(fr, sd * (S3D_RIM + 0.02), -0.34, -0.1)); return { sd, ws, el }; });
    o.armsFn = () => { const a = {}; for (const q of sides) { const sl = q.ws[0] < cx ? 'L' : 'R'; a[sl] = { w: [q.ws[0], q.ws[1]], elbow: [q.el[0], q.el[1]], noHand: true }; } return a; };
    o.after = (hp, s, e, out) => {
        for (const sd of [-1, 1]) s3dHandUnder(ctx, C, fr, sd, P, Lt);
        const T = p.tray || {}; s3dTrayShadowOnBody(ctx, C, fr);
        s3dTrayFood(ctx, C, fr.c[0], fr.c[1], fr.c[2], fr.hd, T.seed || P.seed, { tc: T.tc, kind: T.kind, eaten: 0, tilt: fr.tilt, rollT: fr.roll, tw: S3D_RIM, td: 0.15, thick: S3D_TRAYT });
        for (const sd of [-1, 1]) s3dHandOver(ctx, C, fr, sd, P, Lt);
        if (p.after) p.after(hp, s, e, out, fr);
    };
    return saFigAt(ctx, C, p.X, p.Z, p.hd, P, life, Lt, t, o);
}
function s3dTrayShadowOnBody(ctx, C, fr) {   // the tray's soft shadow on the belly just under it
    const a = saP(C, ...s3dTP(fr, -0.2, -0.24, -0.06)), b = saP(C, ...s3dTP(fr, 0.2, -0.24, -0.06)); if (a[2] < 0.2) return; const r = C.f * 0.05 / a[2];
    ctx.save(); ctx.filter = `blur(${Math.max(2, r * 0.6)}px)`; ctx.strokeStyle = 'rgba(30,22,30,0.28)'; ctx.lineWidth = r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- TEMP review shot
shot(34.78, 45.2174, (ctx, lt, t) => {
    const i = Math.floor((t - 34.78) / 1.5);
    const C = i === 0 ? saCam({ pos: [2.95, 1.42, 5.5], yaw: Math.PI - 0.05, pitch: -0.03, f: 1500, cy: 700 }) : saCam({ pos: [3.1, 1.3, 4.6], yaw: Math.PI - 0.02, pitch: -0.05, f: 2400, cy: 700 });
    const Lt = LT_S3D_B; ctx.fillStyle = '#888'; ctx.fillRect(0, 0, W, H);
    const N = { P: SA_NOAH, X: 3.2, Z: 3.55, hd: 0.0, pack: true, ex: Object.assign({}, SA_EX.anxious, { lookX: 0.3, lookY: 0.1 }), tray: { tc: '#3a6a9a', kind: 'pasta', seed: 77 } };
    s3dScene(ctx, C, t, Lt, { list: [{ d: saToCam(C, N.X, 1, N.Z)[2], fn: () => s3dCarry(ctx, C, N, t, Lt) }] });
    s3dSunAir(ctx, C, t);
}, { post: { grade: SA_GRADE.school, grain: 0.04, vig: 0.6 } });
