// ============================================================================
// COVID-19 · the world stops: the sets of the 10.9-15 s montage and the café.
//   cvNewsTV      the kitchen TV close: a generic news studio (anchor, BREAKING NEWS, headline, ticker), glare
//   cvGlobe       a turning Earth (Natural Earth land), outbreak points lighting up on every continent, arcs
//   cvSchool      a school's gate chained shut: SCHOOL CLOSED, a child's rainbow, an empty swing in the wind
//   cvShelves     a supermarket aisle stripped bare under cold tubes; LIMIT 2 PER CUSTOMER
//   cvAirport     a departures board flipping to CANCELLED, an empty terminal, a lone traveller
//   cvShutter     the café front: warm inside, then the shutter slams down; a notice on it
//   cvCafe        the café before: tables, an espresso machine, pendant lamps, friends meeting
// Generic words only; no logos, flags or landmarks.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the TV news
function cvNewsTV(ctx, t, o = {}) {
    const sx = 60, sy = 600, sw = 960, sh = 540, hl = o.headline || 'VIRUS SPREADS WORLDWIDE';
    // the kitchen around the set, out of focus (warm wall, a shelf, a plant)
    soft(ctx, 'tvroom', 8, x => { x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#d8c0a0'], [1, '#8a6a4a']]); x.fillRect(0, 0, W, H); x.fillStyle = '#8a5a3a'; x.fillRect(0, sy + sh + 60, W, 40); x.fillStyle = '#5a3a24'; x.fillRect(0, sy + sh + 100, W, 500);
        x.fillStyle = '#c8603e'; x.fillRect(840, sy + sh - 40, 90, 100); x.fillStyle = '#3a6a34'; for (let k = 0; k < 9; k++) { ellipse(x, 885 + Math.cos(k) * 50, sy + sh - 60 - Math.sin(k * 1.7) * 60, 30, 18, k); x.fill(); } });
    // the set's frame and stand
    ctx.fillStyle = '#121416'; ctx.beginPath(); ctx.roundRect(sx - 18, sy - 18, sw + 36, sh + 36, 14); ctx.fill(); ctx.fillStyle = '#2a2c30'; ctx.fillRect(W / 2 - 90, sy + sh + 18, 180, 46);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
    // the studio: deep blue, light bars, a world grid
    ctx.fillStyle = lg(ctx, sx, sy, sx + sw, sy + sh, [[0, '#0c2a5a'], [0.6, '#1a4a8a'], [1, '#081a3a']]); ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = 'rgba(120,180,255,0.15)'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(sx + sw * 0.7, sy + sh * 0.45, 260, 260 * Math.abs(Math.cos(k / 9 * Math.PI)), 0, 0, TAU); ctx.stroke(); } for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(sx + sw * 0.7, sy + sh * 0.45, 260 * Math.abs(Math.cos(k / 6 * Math.PI + t * 0.3)), 260, 0, 0, TAU); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(140,200,255,${0.06 + 0.04 * Math.sin(t * 2 + k)})`; ctx.fillRect(sx + k * 210, sy, 40, sh); }
    // the inset: the virus graphic with a red frame
    const ix = sx + sw * 0.55, iy = sy + 60, iw = sw * 0.38, ih = sh * 0.46; ctx.fillStyle = '#04121a'; ctx.fillRect(ix, iy, iw, ih); ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip(); cvVirion(ctx, ix + iw / 2, iy + ih / 2, ih * 0.28, t, { glowK: 0.6 }); ctx.restore();
    ctx.strokeStyle = '#d8241e'; ctx.lineWidth = 5; ctx.strokeRect(ix, iy, iw, ih); ctx.fillStyle = '#d8241e'; ctx.fillRect(ix, iy + ih, iw, 34); ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GLOBAL OUTBREAK', ix + iw / 2, iy + ih + 17);
    // the anchor: a woman in a navy blazer at the desk, speaking to the lens
    const A = o.anchor || Object.assign({}, cvPerson(77, { female: true, child: false, age: 0.35 }), { hair: 'bun', hairCol: '#2a1a12', top: 'blazer', blazer: '#24324a', shirtCol: '#e8eef4', glasses: undefined, facemask: null });
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw * 0.55, sh); ctx.clip();
    hvFace(ctx, sx + sw * 0.27, sy + sh * 0.5, 0.62, A, Object.assign({}, hx('speaking', 'concern', 0.4), { jaw: hxTalk(t, 1, 3), blink: hxBlink(t, 77), browUp: 0.3 + 0.2 * Math.sin(t * 3) }), { x: 0.3, key: '#f0f4ff', amb: '#1a2a4a', rim: '#8ab8ff', rimK: 1, k: 1 }, t);
    ctx.restore();
    ctx.fillStyle = 'rgba(10,20,40,0.6)'; ctx.fillRect(sx, sy + sh * 0.83, sw * 0.55, sh * 0.17);   // the desk
    // the lower third: BREAKING NEWS + headline + ticker
    const by = sy + sh - 128, slide = easeOut(clamp((o.tl ?? t) / 0.3), 3);
    ctx.fillStyle = '#d8241e'; ctx.fillRect(sx, by, sw * 0.42 * slide, 46); ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('BREAKING NEWS', sx + 20 - (1 - slide) * 300, by + 24);
    ctx.fillStyle = 'rgba(250,250,250,0.96)'; ctx.fillRect(sx, by + 46, sw, 50); ctx.fillStyle = '#121a2a'; ctx.font = '800 32px Inter'; ctx.fillText(hl, sx + 20, by + 72);
    ctx.fillStyle = '#0c1a34'; ctx.fillRect(sx, by + 96, sw, 32); ctx.fillStyle = '#f2c84a'; ctx.font = '700 20px Inter'; const tick = 'SCHOOLS CLOSE  •  FLIGHTS CANCELLED  •  STAY AT HOME  •  HOSPITALS ON ALERT  •  MARKETS FALL  •  ';
    ctx.fillText(tick + tick, sx + 20 - ((t * 160) % ctx.measureText(tick).width), by + 113);
    ctx.fillStyle = '#d8241e'; ctx.beginPath(); ctx.roundRect(sx + 24, sy + 22, 74, 30, 4); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 18px Inter'; ctx.fillText('LIVE', sx + 38, sy + 38); ctx.fillStyle = `rgba(255,60,50,${0.5 + 0.5 * Math.sin(t * 8)})`; ellipse(ctx, sx + 112, sy + 37, 7, 7); ctx.fill();
    // screen texture: scanlines and a soft moire, then the glare of the kitchen window
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = sy; y < sy + sh; y += 4) ctx.fillRect(sx, y, sw, 1.4);
    ctx.fillStyle = lg(ctx, sx, sy, sx + sw * 0.6, sy + sh, [[0, 'rgba(255,255,255,0.12)'], [0.3, 'rgba(255,255,255,0.03)'], [0.31, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
    glow(ctx, W / 2, sy + sh / 2, 900, '#3a7aff', 0.22);   // the set lights the room blue
}
// ---------------------------------------------------------------- the globe
const CV_PTS = (() => {   // points on land (rejection sampling against the Natural Earth rings), with onset order
    if (typeof CV_LAND === 'undefined') return [];
    const inside = (lon, lat, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) c = !c; } return c; };
    const r = rngFrom(2020), P = []; let tries = 0;
    while (P.length < 260 && tries < 20000) { tries++; const lon = -180 + r() * 360, lat = -56 + r() * 128; if (Math.abs(lat) > 70) continue; for (const ring of CV_LAND) if (inside(lon, lat, ring)) { P.push([lon, lat, r()]); break; } }
    return P;
})();
function cvGlobe(ctx, t, o = {}) {
    const cx = o.x ?? 540, cy = o.y ?? 860, R = o.R ?? 420, lon0 = (o.lon0 ?? 20) + t * (o.spin ?? 28), lat0 = o.lat0 ?? 18, spread = o.spread ?? clamp(t / 0.45);
    const L0 = lon0 * Math.PI / 180, P0 = lat0 * Math.PI / 180, sP = Math.sin(P0), cP = Math.cos(P0);
    const proj = (lon, lat) => { const l = lon * Math.PI / 180 - L0, p = lat * Math.PI / 180, cl = Math.cos(l), cp = Math.cos(p), sp = Math.sin(p); const x = cp * Math.sin(l), y = cP * sp - sP * cp * cl, z = sP * sp + cP * cp * cl; return [x, y, z]; };
    // the newsroom backdrop: dark blue, a grid, glows
    ctx.fillStyle = rg(ctx, cx, cy, 60, 1300, [[0, '#0e2a5a'], [0.6, '#06142e'], [1, '#02060e']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(90,150,230,0.1)'; ctx.lineWidth = 1.5; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    glow(ctx, cx, cy, R * 1.6, '#3a8aff', 0.3);
    // the ocean sphere
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = rg(ctx, cx - R * 0.35, cy - R * 0.4, R * 0.1, R * 1.1, [[0, '#2a6ab0'], [0.6, '#123c7a'], [1, '#061634']]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // graticule
    ctx.strokeStyle = 'rgba(140,200,255,0.12)'; ctx.lineWidth = 1.2;
    for (let lon = -180; lon < 180; lon += 30) { ctx.beginPath(); let first = true; for (let lat = -90; lat <= 90; lat += 5) { const [x, y, z] = proj(lon, lat); if (z < 0) { first = true; continue; } const px = cx + x * R, py = cy - y * R; first ? ctx.moveTo(px, py) : ctx.lineTo(px, py); first = false; } ctx.stroke(); }
    for (let lat = -60; lat <= 60; lat += 30) { ctx.beginPath(); let first = true; for (let lon = -180; lon <= 180; lon += 5) { const [x, y, z] = proj(lon, lat); if (z < 0) { first = true; continue; } const px = cx + x * R, py = cy - y * R; first ? ctx.moveTo(px, py) : ctx.lineTo(px, py); first = false; } ctx.stroke(); }
    // land: rings projected; points behind the limb are pushed onto it
    ctx.fillStyle = '#3a8a8a'; ctx.strokeStyle = 'rgba(180,240,230,0.55)'; ctx.lineWidth = 1.4;
    for (const ring of CV_LAND) { let any = false; const pts = ring.map(([lo, la]) => { const [x, y, z] = proj(lo, la); if (z > 0) any = true; if (z >= 0) return [cx + x * R, cy - y * R]; const d = Math.hypot(x, y) || 1; return [cx + x / d * R, cy - y / d * R]; });
        if (!any) continue; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // the shading: lit from the upper left, a dark limb
    ctx.fillStyle = rg(ctx, cx - R * 0.4, cy - R * 0.45, R * 0.2, R * 1.25, [[0, 'rgba(255,255,255,0.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,8,24,0.65)']]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    // the outbreak: points on land light up over the shot (red cores, expanding rings), arcs between some of them
    const vis = [];
    for (const [lo, la, on] of CV_PTS) { if (on > spread) continue; const [x, y, z] = proj(lo, la); if (z < 0.05) continue; vis.push([cx + x * R, cy - y * R, z, on]); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [px, py, z, on] of vis) { const age = (spread - on) * 3, ring = (t * 1.6 + on * 7) % 1;
        glow(ctx, px, py, 26 * z + 10, '#ff3a2a', 0.5 * z); ctx.strokeStyle = `rgba(255,90,70,${0.6 * (1 - ring) * z})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 6 + ring * 34 * z, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(255,${180 - age * 40},140,${0.9 * z})`; ellipse(ctx, px, py, 4 * z + 1.5, 4 * z + 1.5); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,90,70,0.45)'; ctx.lineWidth = 2; for (let i = 0; i + 7 < vis.length; i += 7) { const a = vis[i], b = vis[i + 7]; const mx = (a[0] + b[0]) / 2 + (cy - (a[1] + b[1]) / 2) * 0.15, my = (a[1] + b[1]) / 2 - 80; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    // the atmosphere rim
    ctx.strokeStyle = 'rgba(120,200,255,0.45)'; ctx.lineWidth = 8; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, TAU); ctx.stroke(); ctx.filter = 'none';
    // the counter graphic: a label that ticks up as the points light (no figures that could be wrong: just the word)
    ctx.save(); ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,90,70,0.95)'; ctx.fillText('OUTBREAK', cx, cy - R - 90); ctx.font = '800 30px Inter'; ctx.fillStyle = 'rgba(220,235,255,0.88)'; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '3px'; ctx.fillText('GLOBAL SPREAD', cx, cy - R - 46); ctx.restore();
}
// ---------------------------------------------------------------- the school gate
function cvSchool(ctx, t, o = {}) {
    const C = cvCam({ f: 1300, hy: 760, Y: 1.2, X: o.camX ?? 0 }), M = { sun: '#dfe6ee', lit: 0.85, shade: '#5a6478', sky: ['#8e9cae', '#b4bec8', '#d4d6d6'], lamps: 0 };
    cvSky(ctx, o.open ? CV_MOOD.day : CV_MOOD.empty, t, -100, 900, 7);
    // the school: a two-storey brick block with tall windows (paper cut-outs in them) and a covered entrance
    const Zs = 26; ctx.fillStyle = col('#a8644c'); cvFaceQ(ctx, C, Zs, -16, 16, 0, 9.5); ctx.fill();
    ctx.fillStyle = col('#8a4e3c'); cvFaceQ(ctx, C, Zs, -16, 16, 9.2, 9.8); ctx.fill(); ctx.fillStyle = col('#e8e0d0'); cvFaceQ(ctx, C, Zs, -16, 16, 4.3, 4.6); ctx.fill();
    const r = rngFrom(3); for (let f = 0; f < 2; f++) for (let c = 0; c < 9; c++) { const x = -15 + c * 3.4, y = 1.0 + f * 4.4; ctx.fillStyle = col('#e8e4dc'); cvFaceQ(ctx, C, Zs, x - 0.1, x + 2.3, y - 0.1, y + 2.9); ctx.fill(); ctx.fillStyle = col('#3a4a5a'); cvFaceQ(ctx, C, Zs, x, x + 2.2, y, y + 2.8); ctx.fill();
        ctx.fillStyle = col('#9ab0c4', 0.35); cvFaceQ(ctx, C, Zs, x, x + 2.2, y + 1.6, y + 2.8); ctx.fill();
        if (r() < 0.7) { const p = cvP(C, x + 0.4 + r() * 1.2, y + 0.8 + r() * 1.2, Zs), s = C.f / Zs; ctx.fillStyle = ['#f2c84a', '#e85a4a', '#4ab0e0', '#6ac86a', '#f28ac8'][Math.floor(r() * 5)]; if (r() < 0.5) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? 0.16 : 0.4) * s; ctx.lineTo(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr); } ctx.fill(); } else { ellipse(ctx, p[0], p[1], s * 0.3, s * 0.3); ctx.fill(); } } }
    ctx.fillStyle = col('#2a3a4a'); cvFaceQ(ctx, C, Zs - 0.1, -2, 2, 0, 3.2); ctx.fill(); ctx.fillStyle = col('#c8c0b0'); cvFaceQ(ctx, C, Zs - 1.5, -3, 3, 3.2, 3.6); ctx.fill();
    { const p = cvP(C, 0, 3.4, Zs - 1.5), s = C.f / (Zs - 1.5); ctx.fillStyle = '#2a3a4a'; ctx.font = `800 ${s * 0.32}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PRIMARY SCHOOL', p[0], p[1]); }
    // the empty playground: tarmac with painted hopscotch, a swing frame with one swing moving in the wind
    ctx.fillStyle = lg(ctx, 0, C.hy, 0, H, [[0, '#7a7e84'], [1, '#4a4e54']]); cvQuad(ctx, C, [[-30, 0, Zs], [30, 0, Zs], [30, 0, 2], [-30, 0, 2]]); ctx.fill();
    ctx.strokeStyle = col('#f2e8c8', 0.55); ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { cvQuad(ctx, C, [[-4.5, 0, 14 + k * 0.7], [-3.8, 0, 14 + k * 0.7], [-3.8, 0, 14.7 + k * 0.7], [-4.5, 0, 14.7 + k * 0.7]]); ctx.stroke(); }
    { const z = 17, p0 = cvP(C, 4, 2.4, z), p1 = cvP(C, 7.5, 2.4, z), g0 = cvP(C, 4, 0, z), s = C.f / z; ctx.strokeStyle = '#c8342c'; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.moveTo(g0[0] - s * 0.4, g0[1]); ctx.lineTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p1[0] + s * 0.4, g0[1]); ctx.moveTo(g0[0] + s * 0.4, g0[1]); ctx.lineTo(p0[0], p0[1]); ctx.moveTo(p1[0] - s * 0.4, g0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      const sw = Math.sin(t * 2.1) * 0.35 * (o.wind ?? 1) + Math.sin(t * 0.7) * 0.1, px = lerp(p0[0], p1[0], 0.35), L = s * 1.9; ctx.save(); ctx.translate(px, p0[1]); ctx.rotate(sw); ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(-s * 0.25, 0); ctx.lineTo(-s * 0.25, L); ctx.moveTo(s * 0.25, 0); ctx.lineTo(s * 0.25, L); ctx.stroke(); ctx.fillStyle = '#2a2a30'; ctx.fillRect(-s * 0.32, L, s * 0.64, s * 0.08); ctx.restore(); }
    bd2Haze(ctx, C.hy - 300, C.hy + 100, '#c8ced4', 0.25);
    // the pavement outside the gate (to the bottom of the frame): wet paving slabs, a kerb, leaves stuck to it
    { const Zf0 = 4.2; ctx.fillStyle = lg(ctx, 0, cvP(C, 0, 0, Zf0)[1], 0, H, [[0, '#8a8e94'], [1, '#5e6268']]); cvQuad(ctx, C, [[-30, 0, Zf0 + 0.3], [30, 0, Zf0 + 0.3], [30, 0, 0.45], [-30, 0, 0.45]]); ctx.fill();
      ctx.strokeStyle = 'rgba(40,44,50,0.4)'; for (let z = 0.6; z < Zf0; z += 0.6) { const a = cvP(C, -12, 0, z), b = cvP(C, 12, 0, z); ctx.lineWidth = Math.max(1, C.f * 0.012 / z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      for (let x = -6; x <= 6; x += 0.6) { const a = cvP(C, x + (o.camX ?? 0), 0, 0.5), b = cvP(C, x + (o.camX ?? 0), 0, Zf0); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.fillStyle = 'rgba(200,210,225,0.12)'; ctx.beginPath(); const pc = cvP(C, -0.8, 0, 1.6); ctx.ellipse(pc[0], pc[1], 260, 60, 0.05, 0, TAU); ctx.fill();   // a puddle with the sky in it
      const rl = rngFrom(23); for (let k = 0; k < 26; k++) { const X = -3 + rl() * 6 + (o.camX ?? 0), Z = 0.8 + rl() * 3.2, p = cvP(C, X, 0, Z), sc = C.f / Z * 0.05; ctx.fillStyle = ['#b8642a', '#d08a3a', '#8a4a1e', '#c8a040'][k % 4]; ctx.beginPath(); ctx.ellipse(p[0], p[1], sc, sc * 0.45 * (C.Y / Z) * 3, rl() * 3, 0, TAU); ctx.fill(); } }
    // the fence and the gate in the foreground: green railings, the two gate leaves chained and padlocked
    const Zf = 4.2, rail = '#2f5a4a'; ctx.fillStyle = col(rail);
    const rp = (x) => { const a = cvP(C, x, 2.0, Zf), b = cvP(C, x, 0, Zf), s = C.f / Zf; ctx.fillRect(a[0] - s * 0.025, a[1], s * 0.05, b[1] - a[1]); ctx.beginPath(); ctx.moveTo(a[0] - s * 0.05, a[1] + s * 0.02); ctx.lineTo(a[0], a[1] - s * 0.08); ctx.lineTo(a[0] + s * 0.05, a[1] + s * 0.02); ctx.fill(); };
    for (let x = -4.5; x <= 4.5; x += 0.14) if (!o.open || Math.abs(x) > 1.25) rp(x);
    for (const y of [0.15, 1.85]) { if (o.open) { cvFaceQ(ctx, C, Zf, -4.6, -1.25, y, y + 0.06); ctx.fill(); cvFaceQ(ctx, C, Zf, 1.25, 4.6, y, y + 0.06); ctx.fill(); } else { cvFaceQ(ctx, C, Zf, -4.6, 4.6, y, y + 0.06); ctx.fill(); } }
    if (o.open) for (const sd of [-1, 1]) { const sw = o.open; for (let k = 0; k <= 8; k++) { const u = k / 8, X = sd * lerp(1.25, 1.25 - 0.25 * sw, u), Z = Zf + u * 1.2 * sw, a = cvP(C, X, 2.0, Z), b = cvP(C, X, 0, Z), s2 = C.f / Z; ctx.fillRect(a[0] - s2 * 0.022, a[1], s2 * 0.044, b[1] - a[1]); }
        for (const y of [0.15, 1.85]) { const a = cvP(C, sd * 1.25, y, Zf), b = cvP(C, sd * (1.25 - 0.25 * sw), y, Zf + 1.2 * sw), s2 = C.f / Zf; ctx.strokeStyle = col(rail); ctx.lineWidth = s2 * 0.05; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    // the chain and padlock across the middle
    if (!o.open) { const p = cvP(C, 0, 1.05, Zf - 0.05), s = C.f / Zf; ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = s * 0.018; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.ellipse(p[0] + k * s * 0.06, p[1] + Math.abs(k) * s * 0.004 + Math.sin(k) * s * 0.01, s * 0.04, s * 0.025, k % 2 ? 0 : Math.PI / 2, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = lg(ctx, p[0] - s * 0.08, 0, p[0] + s * 0.08, 0, [[0, '#8a6a24'], [0.5, '#e8c060'], [1, '#6a4a14']]); const sw = Math.sin(t * 2.3) * 0.12; ctx.save(); ctx.translate(p[0], p[1] + s * 0.02); ctx.rotate(sw); ctx.strokeStyle = '#a8aeb4'; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.arc(0, s * 0.06, s * 0.05, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-s * 0.08, s * 0.06, s * 0.16, s * 0.14, s * 0.02); ctx.fill(); ctx.fillStyle = '#3a2a10'; ellipse(ctx, 0, s * 0.13, s * 0.015, s * 0.025); ctx.fill(); ctx.restore(); }
    // the notice: a laminated sheet zip-tied to the gate, fluttering
    if (!o.open) { const p = cvP(C, -1.4, 1.55, Zf - 0.06), s = C.f / Zf, fl = Math.sin(t * 7) * 0.04 + Math.sin(t * 2.6) * 0.03; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-0.04 + fl); ctx.transform(1, fl * 0.5, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(s * 0.03, s * 0.03, s * 0.9, s * 0.62); ctx.fillStyle = '#fbfaf4'; ctx.fillRect(0, 0, s * 0.9, s * 0.62); ctx.fillStyle = '#d8241e'; ctx.fillRect(0, 0, s * 0.9, s * 0.12);
      ctx.fillStyle = '#1a1a20'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${s * 0.13}px Inter`; ctx.fillText('SCHOOL', s * 0.45, s * 0.25); ctx.fillText('CLOSED', s * 0.45, s * 0.39); ctx.font = `600 ${s * 0.045}px Inter`; ctx.fillText('until further notice', s * 0.45, s * 0.52);
      ctx.fillStyle = col('#ffffff', 0.25); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.3, 0); ctx.lineTo(0, s * 0.3); ctx.fill(); ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = s * 0.01; for (const xx of [0.05, 0.85]) { ctx.beginPath(); ctx.moveTo(s * xx, -s * 0.02); ctx.lineTo(s * xx, s * 0.04); ctx.stroke(); } ctx.restore(); }
    // a child's rainbow drawing taped to the railings (the 2020 window rainbows)
    { const p = cvP(C, 1.2, 1.4, Zf - 0.06), s = C.f / Zf; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(0.05 + Math.sin(t * 5) * 0.02); ctx.fillStyle = '#fbf8ee'; ctx.fillRect(0, 0, s * 0.7, s * 0.5); ctx.lineCap = 'round'; ctx.lineWidth = s * 0.035;
      ['#e84a3a', '#f2a030', '#f2d040', '#4ab04a', '#3a7ad8', '#8a4ad8'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(s * 0.35, s * 0.42, s * (0.27 - i * 0.035), Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); });
      ctx.fillStyle = '#ffffff'; for (const xx of [0.12, 0.58]) { ellipse(ctx, s * xx, s * 0.42, s * 0.08, s * 0.045); ctx.fill(); } ctx.fillStyle = 'rgba(240,230,180,0.7)'; ctx.fillRect(s * 0.28, -s * 0.03, s * 0.14, s * 0.06); ctx.restore(); }
    // leaves blowing past
    { const r2 = rngFrom(17); for (let k = 0; k < 7; k++) { const px = (r2() * 1400 + t * (220 + r2() * 160)) % 1400 - 160, py = 900 + r2() * 900 + Math.sin(t * 3 + k) * 30; ctx.save(); ctx.translate(px, py); ctx.rotate(t * 5 + k); ctx.fillStyle = ['#c8843a', '#a85a2a', '#d8a04a'][k % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
}
// ---------------------------------------------------------------- the supermarket aisle
function cvShelves(ctx, t, o = {}) {
    const C = cvCam({ f: 1150, hy: 860, Y: 1.45, X: o.camX ?? 0.1 }), M = { sun: '#e8f4ff', lit: 1, sky: ['#c8d8e4', '#dde6ec', '#eef2f4'], lamps: 0 };
    // ceiling with the tube lights, the back wall, the floor (glossy)
    ctx.fillStyle = '#d8dde0'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = lg(ctx, 0, 0, 0, C.hy, [[0, '#9aa4aa'], [1, '#c8d0d4']]); cvQuad(ctx, C, [[-1.6, 3.2, 1], [1.6, 3.2, 1], [1.6, 3.2, 40], [-1.6, 3.2, 40]]); ctx.fill();
    for (let z = 2; z < 40; z += 2.5) { const a = cvP(C, -0.15, 3.18, z), b = cvP(C, 0.15, 3.18, z + 1.2); ctx.fillStyle = '#f6fcff'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(cvP(C, 0.15, 3.18, z)[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cvP(C, -0.15, 3.18, z + 1.2)[0], b[1]); ctx.fill(); glow(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, C.f * 0.9 / z, '#e8f6ff', 0.35); }
    ctx.fillStyle = '#c8ccc8'; cvFaceQ(ctx, C, 40, -2, 2, 0, 3.2); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, C.hy, 0, H, [[0, '#c8ccc8'], [1, '#9aa0a0']]); cvQuad(ctx, C, [[-1.6, 0, 1], [1.6, 0, 1], [1.6, 0, 40], [-1.6, 0, 40]]); ctx.fill();
    ctx.strokeStyle = 'rgba(80,90,90,0.25)'; ctx.lineWidth = 1.5; for (let z = 1; z < 40; z += 0.6) { const a = cvP(C, -1.6, 0, z), b = cvP(C, 1.6, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let z = 2; z < 40; z += 2.5) { const p = cvP(C, 0, 0, z + 0.6), s = C.f / z; ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, p[0], p[1], s * 0.3, s * 0.05); ctx.fill(); }   // the tubes reflected
    // the shelving units on both sides: uprights, shelves (lips with price tags), the few things left
    const r = rngFrom(o.seed ?? 5);
    for (const sd of [-1, 1]) { const X = sd * 1.1;
        ctx.fillStyle = '#c4cccf'; cvWallQ(ctx, C, sd * 1.6, 1, 40, 0, 2.2); ctx.fill();   // the back panel, a shade darker than the shelves
        ctx.strokeStyle = 'rgba(90,100,108,0.18)'; ctx.lineWidth = 1; for (let z = 1.5; z < 30; z += 0.5) { const a = cvP(C, sd * 1.6, 0, z), b = cvP(C, sd * 1.6, 2.2, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }   // its pegboard seams
        for (let k = 0; k < 6; k++) { const y = 0.15 + k * 0.38; ctx.fillStyle = 'rgba(40,50,60,0.16)'; cvWallQ(ctx, C, sd * 1.6, 1, 40, y - 0.14, y); ctx.fill();   // the shadow under the shelf
            ctx.fillStyle = y < C.Y ? '#f6f8f8' : '#d4dadc'; cvQuad(ctx, C, [[X, y, 1], [sd * 1.6, y, 1], [sd * 1.6, y, 40], [X, y, 40]]); ctx.fill(); ctx.fillStyle = '#7e888e'; cvWallQ(ctx, C, X, 1, 40, y - 0.06, y); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.5)'; cvWallQ(ctx, C, X, 1, 40, y - 0.012, y); ctx.fill();
            for (let z = 1.5; z < 38; z += 0.42 + r() * 0.3) { if (r() < 0.86) { if (r() < 0.2 && z < 16) { const p = cvP(C, X, y - 0.025, z), s = C.f / z; ctx.fillStyle = '#f2d040'; ctx.fillRect(p[0] - s * 0.04, p[1] - s * 0.02, s * 0.08, s * 0.04); } continue; }
                const h = 0.14 + r() * 0.16, c = ['#c84a3a', '#3a6aa8', '#e8c050', '#f2f0e8', '#4a8a5a'][Math.floor(r() * 5)]; ctx.fillStyle = 'rgba(30,40,50,0.22)'; cvQuad(ctx, C, [[X + sd * 0.02, y + 0.002, z - 0.03], [X + sd * 0.36, y + 0.002, z - 0.03], [X + sd * 0.36, y + 0.002, z + 0.2], [X + sd * 0.02, y + 0.002, z + 0.2]]); ctx.fill(); cvBoxW(ctx, C, X + sd * 0.05, X + sd * 0.3, y, y + h, z, z + 0.12, c, M); } }
        for (let z = 1; z < 40; z += 4) { ctx.fillStyle = '#9aa4aa'; cvWallQ(ctx, C, X, z, z + 0.06, 0, 2.2); ctx.fill(); } }
    // the hanging sign: LIMIT 2 PER CUSTOMER
    { const z = 7, p = cvP(C, 0, 2.6, z), s = C.f / z, sw = Math.sin(t * 1.4) * 0.03; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(sw); ctx.strokeStyle = '#6a6e74'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.6); ctx.lineTo(-s * 0.5, 0); ctx.moveTo(s * 0.5, -s * 0.6); ctx.lineTo(s * 0.5, 0); ctx.stroke();
      ctx.fillStyle = '#d8241e'; ctx.fillRect(-s * 0.7, 0, s * 1.4, s * 0.42); ctx.fillStyle = '#ffffff'; ctx.font = `900 ${s * 0.12}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LIMIT 2', 0, s * 0.14); ctx.font = `800 ${s * 0.075}px Inter`; ctx.fillText('PER CUSTOMER', 0, s * 0.3); ctx.restore(); }
    // a lone masked shopper with a trolley far down the aisle
    { const z = 15 - t * 0.6, p = cvP(C, 0.3, 0, z), s = 1.7 * C.f / z / 1030; const P = Object.assign({}, cvPerson(404, { female: true, child: false, mask: true }), { facemask: 'surgical' });
      hbFig(ctx, p[0], p[1], s, P, hbWalk(t, { turn: 0.2, over: { dir: -1, ex: hx('concern'), aN: { to: [-260, -520] }, aF: { to: [-230, -500] } } }), { x: 0.2, key: '#f0f8ff', amb: '#5a6470', rim: '#ffffff', rimK: 0.8, k: 1 }, t);
      const q = cvP(C, 0.3 - 0.55, 0, z + 0.1), sc = C.f / z; ctx.strokeStyle = '#8a9298'; ctx.lineWidth = sc * 0.02; ctx.strokeRect(q[0] - sc * 0.4, q[1] - sc * 0.95, sc * 0.6, sc * 0.5); for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(q[0] - sc * 0.4 + k * sc * 0.12, q[1] - sc * 0.95); ctx.lineTo(q[0] - sc * 0.4 + k * sc * 0.12, q[1] - sc * 0.45); ctx.stroke(); }
      ctx.fillStyle = '#2a2a30'; for (const dx of [-0.35, 0.15]) { ellipse(ctx, q[0] + dx * sc, q[1] - sc * 0.06, sc * 0.05, sc * 0.05); ctx.fill(); } ctx.beginPath(); ctx.moveTo(q[0] - sc * 0.4, q[1] - sc * 0.45); ctx.lineTo(q[0] - sc * 0.35, q[1] - sc * 0.08); ctx.moveTo(q[0] + sc * 0.2, q[1] - sc * 0.45); ctx.lineTo(q[0] + sc * 0.15, q[1] - sc * 0.08); ctx.stroke(); }
}
// ---------------------------------------------------------------- the airport
const CV_DEST = [['07:15', 'LONDON', 'CX 210'], ['07:40', 'NEW YORK', 'AR 118'], ['08:05', 'TOKYO', 'NP 906'], ['08:30', 'PARIS', 'EU 342'], ['08:55', 'SYDNEY', 'SQ 221'], ['09:20', 'DUBAI', 'GA 405'], ['09:45', 'SÃO PAULO', 'TL 772'], ['10:10', 'ROME', 'EU 518'], ['10:35', 'TORONTO', 'NA 830'], ['11:00', 'SEOUL', 'KP 117']];
function cvAirport(ctx, t, o = {}) {
    const flipT = o.flipT ?? [];   // the times rows flip to CANCELLED
    // the terminal: a big glass wall (grey sky, a parked plane), glossy floor, rows of empty seats
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a323a'], [0.45, '#5a646c'], [1, '#2a3036']]); ctx.fillRect(0, 0, W, H);
    soft(ctx, 'apwin', 3, x => { x.fillStyle = lg(x, 0, 900, 0, 1300, [[0, '#a8b4c0'], [1, '#d8dcde']]); x.fillRect(0, 900, W, 420); x.fillStyle = '#7a8088'; x.fillRect(0, 1240, W, 80);
        // the plane: fuselage, tail, wing (a generic white airliner, no livery)
        x.fillStyle = '#eef0f2'; x.beginPath(); x.ellipse(560, 1180, 420, 46, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(900, 1160); x.lineTo(1000, 1040); x.lineTo(1040, 1040); x.lineTo(990, 1170); x.fill(); x.fillStyle = '#c8ccd0'; x.beginPath(); x.moveTo(480, 1190); x.lineTo(700, 1260); x.lineTo(760, 1260); x.lineTo(600, 1185); x.fill();
        x.fillStyle = '#3a4048'; for (let k = 0; k < 22; k++) x.fillRect(260 + k * 26, 1168, 10, 9); x.fillStyle = '#5a6068'; x.fillRect(470, 1196, 70, 26); });
    ctx.fillStyle = '#1a1e22'; for (let x = 0; x <= W; x += 180) ctx.fillRect(x - 6, 880, 12, 450); ctx.fillRect(0, 880, W, 16);
    ctx.fillStyle = lg(ctx, 0, 1330, 0, H, [[0, '#5a6066'], [1, '#2a2e32']]); ctx.fillRect(0, 1330, W, H - 1330);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(0, 2660); ctx.scale(1, -1); ctx.drawImage(ctx.canvas, 0, 1330 - 450, W, 450, 0, 1330 - 450, W, 450); ctx.restore();   // the floor mirrors the window
    for (let k = 0; k < 2; k++) { const y = 1500 + k * 170, s = 1 + k * 0.4; for (let i = 0; i < 7; i++) { const x = 70 + i * 140 * s - k * 60; ctx.fillStyle = '#2a3e5a'; ctx.beginPath(); ctx.roundRect(x, y - 70 * s, 110 * s, 70 * s, 10); ctx.fill(); ctx.fillStyle = '#1e2e44'; ctx.fillRect(x, y - 10 * s, 110 * s, 22 * s); ctx.fillStyle = '#8a9298'; ctx.fillRect(x + 50 * s, y + 12 * s, 8 * s, 50 * s); } }
    // the departures board
    const bx = 40, by = 120, bw = 1000, bh = 700; ctx.fillStyle = '#0c0e12'; ctx.fillRect(bx - 14, by - 14, bw + 28, bh + 28); ctx.fillStyle = '#16181e'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#f2c84a'; ctx.font = '900 46px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('DEPARTURES', bx + 30, by + 46);
    ctx.fillStyle = '#8a8e94'; ctx.font = '700 22px Inter'; ctx.fillText('TIME', bx + 30, by + 100); ctx.fillText('DESTINATION', bx + 170, by + 100); ctx.fillText('FLIGHT', bx + 560, by + 100); ctx.fillText('STATUS', bx + 740, by + 100);
    CV_DEST.forEach(([tm, ds, fl], i) => { const y = by + 150 + i * 54, ft = flipT[i] ?? 0, u = clamp((t - ft) / 0.12), can = o.rev ? t < ft + 0.06 : t >= ft + 0.06;
        ctx.fillStyle = i % 2 ? '#1c1f26' : '#20232a'; ctx.fillRect(bx + 16, y - 24, bw - 32, 48);
        const cell = (x, w, txt, c) => { ctx.fillStyle = '#0c0e12'; for (let k = 0; k < txt.length; k++) ctx.fillRect(x + k * 26, y - 20, 24, 40); ctx.fillStyle = c; ctx.font = '700 28px Inter'; for (let k = 0; k < txt.length; k++) ctx.fillText(txt[k], x + k * 26 + 4, y + 1); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y - 1, txt.length * 26, 2); };
        cell(bx + 30, 0, tm, '#f2f0e8'); cell(bx + 170, 0, ds.padEnd(10, ' ').slice(0, 13), '#f2f0e8'); cell(bx + 560, 0, fl, '#f2f0e8');
        if (u > 0 && u < 1) { ctx.fillStyle = '#f2f0e8'; ctx.save(); ctx.translate(0, y); ctx.scale(1, Math.max(0.05, Math.abs(Math.cos(u * Math.PI * 3)))); ctx.translate(0, -y); if (o.rev) cell(bx + 740, 0, u < 0.5 ? 'CANCELLED' : 'ON TIME', u < 0.5 ? '#ff4a3a' : '#7ae08a'); else cell(bx + 740, 0, u < 0.5 ? 'BOARDING' : 'CANCELLED', u < 0.5 ? '#f2f0e8' : '#ff4a3a'); ctx.restore(); }
        else cell(bx + 740, 0, can ? 'CANCELLED' : 'ON TIME', can ? '#ff4a3a' : '#7ae08a'); });
    // a lone traveller with a wheeled case, looking up at the board (V2 draws its own: o.noTraveller)
    if (!o.noTraveller) { const P = Object.assign({}, cvPerson(512, { female: false, child: false, mask: true }), { facemask: 'surgical', outfit: 'coat' }); const x = 760, y = 1720, s = 0.78;
      ctx.fillStyle = '#2a3a5a'; ctx.beginPath(); ctx.roundRect(x - 250, y - 330, 160, 330, 18); ctx.fill(); ctx.fillStyle = '#1a2a44'; ctx.fillRect(x - 250, y - 170, 160, 10); ctx.strokeStyle = '#8a9298'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 210, y - 330); ctx.lineTo(x - 210, y - 520); ctx.lineTo(x - 130, y - 520); ctx.lineTo(x - 130, y - 330); ctx.stroke();
      ctx.fillStyle = '#141416'; for (const dx of [-230, -110]) { ellipse(ctx, x + dx, y + 4, 16, 16); ctx.fill(); }
      hbFig(ctx, x, y, s, P, hbPose({ turn: 0.25, dir: -1, ex: Object.assign({}, hx('worry'), { pitch: -0.18, lookY: -0.5, lookX: -0.2, blink: hxBlink(t, 5) }), aN: { to: [180, -540] } }), { x: -0.3, key: '#e8eef4', amb: '#2a3036', rim: '#c8e0ff', rimK: 1, k: 1 }, t); }
}
// ---------------------------------------------------------------- the café front and its shutter
function cvShutter(ctx, t, o = {}) {
    const shut = o.shut ?? 0, C = cvCam({ f: 1100, hy: 900, Y: 1.4 }), Z = 4.2;
    // the street behind the camera reflected: a cool overcast day; the café's facade
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#8a7a6a'], [1, '#4a4038']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d8c8a8'; cvFaceQ(ctx, C, Z, -5, 5, 0, 6); ctx.fill(); ctx.fillStyle = '#c8b898'; for (let y = 0.3; y < 6; y += 0.3) { cvFaceQ(ctx, C, Z, -5, 5, y, y + 0.015); ctx.fill(); }
    ctx.fillStyle = '#2f6a5a'; cvFaceQ(ctx, C, Z, -2.3, 2.3, 3.0, 3.6); ctx.fill(); { const p = cvP(C, 0, 3.3, Z), s = C.f / Z; ctx.fillStyle = '#f6eedc'; ctx.font = `800 ${s * 0.36}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CAFÉ', p[0], p[1]); }
    // the window: the warm café inside (tables, lamps), then glass reflections
    const a = cvP(C, -2.2, 2.9, Z), b = cvP(C, 2.2, 0.1, Z); ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#c8905a'], [1, '#5a3a24']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < 4; k++) { const x = lerp(a[0], b[0], 0.15 + k * 0.24), y = a[1] + 60; ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, a[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(x, y, 34, 22, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff0c8'; ellipse(ctx, x, y, 26, 5); ctx.fill(); glow(ctx, x, y + 20, 160, '#ffd8a0', 0.5); }
    for (let k = 0; k < 3; k++) { const x = lerp(a[0], b[0], 0.2 + k * 0.3), y = b[1] - 120; ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 70, y, 140, 12); ctx.fillRect(x - 6, y, 12, 120); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x - 20, y - 22, 16, 22); }
    ctx.fillStyle = '#1a1410'; ctx.fillRect(lerp(a[0], b[0], 0.6), a[1] + 160, 230, 120); ctx.fillStyle = '#f2e8d4'; ctx.font = '700 26px Inter'; ctx.textAlign = 'left'; ['COFFEE', 'TEA', 'CROISSANT', 'CAKE'].forEach((w, i) => ctx.fillText(w, lerp(a[0], b[0], 0.6) + 18, a[1] + 192 + i * 26));
    ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,255,255,0.18)'], [0.4, 'rgba(255,255,255,0.04)'], [0.41, 'rgba(255,255,255,0.1)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.06)']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.restore(); ctx.strokeStyle = '#1e2a26'; ctx.lineWidth = 10; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    // the shutter: slats roll down from the box, slam, bounce once; dust puffs out at the sill
    const yTop = cvP(C, 0, 3.0, Z)[1], yBot = cvP(C, 0, 0, Z)[1], sx0 = cvP(C, -2.4, 0, Z)[0], sx1 = cvP(C, 2.4, 0, Z)[0];
    ctx.fillStyle = '#5a6066'; ctx.fillRect(sx0 - 10, yTop - 40, sx1 - sx0 + 20, 44);
    if (shut > 0) { const yb = lerp(yTop, yBot, shut); ctx.fillStyle = lg(ctx, 0, yTop, 0, yb, [[0, '#a8aeb4'], [1, '#7a8086']]); ctx.fillRect(sx0, yTop, sx1 - sx0, yb - yTop);
        ctx.strokeStyle = 'rgba(40,44,50,0.5)'; ctx.lineWidth = 3; for (let y = yb; y > yTop; y -= 26) { ctx.beginPath(); ctx.moveTo(sx0, y); ctx.lineTo(sx1, y); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = yb - 13; y > yTop; y -= 26) ctx.fillRect(sx0, y, sx1 - sx0, 3);
        ctx.fillStyle = '#3a3e44'; ctx.fillRect(sx0 - 4, yb - 14, sx1 - sx0 + 8, 18);
        if (o.notice) { const nx = W / 2 + 90, ny = yTop + 280, fl = Math.sin(t * 6) * 0.05 + Math.sin(t * 2.1) * 0.04; ctx.save(); ctx.translate(nx, ny); ctx.rotate(0.04 + fl); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(6, 6, 300, 210); ctx.fillStyle = '#fbfaf4'; ctx.fillRect(0, 0, 300, 210);
            ctx.fillStyle = '#1a1a20'; ctx.textAlign = 'center'; ctx.font = '900 44px Inter'; ctx.fillText('CLOSED', 150, 66); ctx.font = '700 22px Inter'; ctx.fillText('until further notice', 150, 108); ctx.font = '600 20px Inter'; ctx.fillText('Stay safe. See you soon.', 150, 150); ctx.fillStyle = '#e84a3a'; ctx.fillText('♥', 150, 186); ctx.fillStyle = 'rgba(240,230,180,0.75)'; ctx.fillRect(110, -12, 80, 24); ctx.restore(); } }
    if (o.dust > 0) { const r = rngFrom(31); for (let k = 0; k < 40; k++) { const u = o.dust, px = W / 2 + (r() - 0.5) * (sx1 - sx0) * (0.6 + u), py = yBot - r() * 60 * u - 10, rr = 20 + r() * 50 * u; ctx.fillStyle = `rgba(200,190,170,${0.25 * (1 - u)})`; ellipse(ctx, px, py, rr, rr * 0.6); ctx.fill(); } }
    // the pavement in front
    ctx.fillStyle = lg(ctx, 0, yBot, 0, H, [[0, '#8a8680'], [1, '#5a5650']]); ctx.fillRect(0, yBot, W, H - yBot); ctx.strokeStyle = 'rgba(40,40,40,0.25)'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { const y = yBot + Math.pow(k / 8, 1.8) * (H - yBot); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
// ---------------------------------------------------------------- the café, before
function cvCafe(ctx, t, C, o = {}) {
    const M = { sun: '#ffe2b8', lit: 1, sky: ['#9cc4e4', '#cfe0ec', '#f6e4c8'], lamps: 0 }, Zb = 7, Xl = -3, Xr = 3.2;
    ctx.fillStyle = '#d8b890'; ctx.fillRect(0, 0, W, H);
    // the street window on the left wall (bright), the back wall with the counter and the menu board, pendant lamps
    cvQuad(ctx, C, [[Xl, 0, 0.6], [Xl, 0, Zb], [Xl, 3, Zb], [Xl, 3, 0.6]]); ctx.fillStyle = '#c8a882'; ctx.fill();
    ctx.save(); cvQuad(ctx, C, [[Xl + 0.01, 0.9, 1.2], [Xl + 0.01, 0.9, 6.5], [Xl + 0.01, 2.6, 6.5], [Xl + 0.01, 2.6, 1.2]]); ctx.clip(); soft(ctx, 'cafewin', 4, x => { x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#cfe4f2'], [1, '#f4e6cc']]); x.fillRect(0, 0, W, H); const r = rngFrom(4); for (let k = 0; k < 12; k++) { x.fillStyle = col(['#d8c8b0', '#c8b8a8', '#e0d0b8'][k % 3]); x.fillRect(-50 + k * 50, 300 + r() * 300, 60, 900); } }); ctx.restore();
    cvQuad(ctx, C, [[Xl, 0, Zb], [Xr, 0, Zb], [Xr, 3, Zb], [Xl, 3, Zb]]); ctx.fillStyle = lg(ctx, 0, cvP(C, 0, 3, Zb)[1], 0, cvP(C, 0, 0, Zb)[1], [[0, '#4a3226'], [1, '#2a1c14']]); ctx.fill();
    cvQuad(ctx, C, [[Xr, 0, 0.6], [Xr, 3, 0.6], [Xr, 3, Zb], [Xr, 0, Zb]]); ctx.fillStyle = '#b89870'; ctx.fill();
    cvQuad(ctx, C, [[Xl, 3, 0.6], [Xr, 3, 0.6], [Xr, 3, Zb], [Xl, 3, Zb]]); ctx.fillStyle = '#3a2a20'; ctx.fill();
    cvQuad(ctx, C, [[Xl, 0, 0.6], [Xr, 0, 0.6], [Xr, 0, Zb], [Xl, 0, Zb]]); ctx.fillStyle = lg(ctx, 0, C.hy, 0, H, [[0, '#7a5a3e'], [1, '#4a3420']]); ctx.fill();
    { ctx.save(); cvQuad(ctx, C, [[Xl, 0, 0.6], [Xr, 0, 0.6], [Xr, 0, Zb], [Xl, 0, Zb]]); ctx.clip(); for (let x = Xl; x < Xr; x += 0.5) for (let z = 0.6; z < Zb; z += 0.5) if (((x - Xl) / 0.5 + (z - 0.6) / 0.5) % 2 < 1) { ctx.fillStyle = 'rgba(240,230,210,0.12)'; cvQuad(ctx, C, [[x, 0, z], [x + 0.5, 0, z], [x + 0.5, 0, z + 0.5], [x, 0, z + 0.5]]); ctx.fill(); } ctx.restore(); }
    // the menu board and shelves of cups on the back wall
    { const a = cvP(C, 0.4, 2.7, Zb), b = cvP(C, 2.6, 1.6, Zb); ctx.fillStyle = '#1a1a18'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 6; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = '#f2ecdc'; const s = (b[0] - a[0]) / 2.2;
      ctx.font = `700 ${s * 0.16}px Inter`; ctx.textAlign = 'left'; ['ESPRESSO', 'CAPPUCCINO', 'TEA', 'CROISSANT'].forEach((w, i) => { ctx.fillText(w, a[0] + s * 0.15, a[1] + s * (0.3 + i * 0.22)); ctx.fillText('·  ' + (2 + i * 0.5).toFixed(2), a[0] + s * 1.5, a[1] + s * (0.3 + i * 0.22)); }); }
    for (const y of [1.9, 2.3]) { cvBoxW(ctx, C, -2.6, -0.4, y, y + 0.04, Zb - 0.3, Zb, '#8a6a4a', M); for (let x = -2.5; x < -0.5; x += 0.2) { const p = cvP(C, x, y + 0.04, Zb - 0.15), s = C.f / (Zb - 0.15); ctx.fillStyle = '#f2ece2'; ctx.fillRect(p[0] - s * 0.05, p[1] - s * 0.1, s * 0.1, s * 0.1); } }
    // the counter with the espresso machine and a pastry case; the barista behind it
    const bar = Object.assign({}, cvPerson(222, { female: false, child: false }), { outfit: 'casual', colors: { top: '#2a2a30', legs: '#2a2a30', under: '#e8e2d6' }, hair: 'tousled' });
    { const p = cvP(C, -1.4, 0, 6.2), s = 1.75 * C.f / 6.2 / 1030; hbFig(ctx, p[0], p[1], s, bar, hbPose({ turn: 0.25, dir: 1, ex: Object.assign({}, CVX.smile, { blink: hxBlink(t, 222), lookX: 0.3 }), aN: { to: [220, -560] }, aF: { to: [160, -600] } }), { x: 0.4, key: '#ffe6c4', amb: '#3a2a20', rim: '#ffd8a0', rimK: 0.9, k: 1 }, t); }
    cvBoxW(ctx, C, -2.9, 1.2, 0, 1.05, 5.3, 5.9, '#5a3a24', M); cvBoxW(ctx, C, -2.95, 1.25, 1.05, 1.1, 5.25, 5.95, '#e8dcc8', M);
    { const p = cvP(C, -2.2, 1.1, 5.6), s = C.f / 5.6; ctx.fillStyle = lg(ctx, p[0] - s * 0.3, 0, p[0] + s * 0.3, 0, [[0, '#6a6e74'], [0.4, '#e8eef2'], [1, '#4a4e54']]); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.3, p[1] - s * 0.45, s * 0.6, s * 0.45, s * 0.04); ctx.fill(); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(p[0] - s * 0.22, p[1] - s * 0.2, s * 0.44, s * 0.05);
      ctx.fillStyle = '#1a1a1e'; ctx.fillRect(p[0] - s * 0.12, p[1] - s * 0.15, s * 0.06, s * 0.08); ctx.fillRect(p[0] + s * 0.06, p[1] - s * 0.15, s * 0.06, s * 0.08); ttSmoke(ctx, t, p[0] + s * 0.25, p[1] - s * 0.45, '#ffffff', 0.25, 9, 6, s * 0.5, 0.4); }
    { const a = cvP(C, -0.6, 1.1, 5.6), b = cvP(C, 0.9, 1.45, 5.6); ctx.fillStyle = 'rgba(220,240,250,0.3)'; ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); const s = C.f / 5.6; for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#c8823a', '#e8c080', '#a8642c'][k % 3]; ellipse(ctx, a[0] + (k + 0.5) * (b[0] - a[0]) / 6, a[1] - s * 0.06, s * 0.08, s * 0.05); ctx.fill(); } }
    for (let z = 1.8; z < Zb; z += 1.6) for (const x of [-1.6, 0.8]) { const p = cvP(C, x, 2.4, z), s = C.f / z; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = Math.max(1, s * 0.01); ctx.beginPath(); ctx.moveTo(p[0], cvP(C, x, 3, z)[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.2, s * 0.14, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff0c8'; ellipse(ctx, p[0], p[1], s * 0.15, s * 0.03); ctx.fill(); glow(ctx, p[0], p[1] + s * 0.1, s * 1.2, '#ffd8a0', 0.4); }
}
