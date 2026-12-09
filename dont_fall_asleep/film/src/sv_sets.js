// ============================================================================
// THE SLEEPING VILLAGE · sets. Rural northern Kazakhstan, 2013 (Kalachi, Akmola region; the village sleeping
// sickness was reported from spring 2013 into 2015). Late-winter / early-spring steppe: flat, brown grass, old snow in
// the ruts, a low white sky, wind. Single-storey houses of whitewashed brick or plastered timber, blue window frames,
// grey corrugated asbestos ('shifer') roofs, picket fences, yellow gas pipes on posts, leaning wooden utility poles.
// Interiors: wallpaper over oil-painted dados, a wall carpet, a radiator under a double window with tulle, oilcloth on
// the table, the cotton-pattern tea set. The hospital: green oil paint, iron beds, a wall clock. The Krasnogorsk
// uranium mine (closed in the 1990s): a riveted headframe, concrete sheds with broken windows, rust, wire fence.
// Static parts are painted once into cached canvases (svCache); moving parts (wind, light, steam) are drawn live.
// ============================================================================
'use strict';
const SV_TEX = {};
function svCache(key, w, h, fn) { if (SV_TEX[key]) return SV_TEX[key]; const c = mkCanvas(w, h), x = c.getContext('2d'); fn(x, w, h); return SV_TEX[key] = c; }
const SV_INK = 'rgba(20,14,10,0.55)';
// ---------------------------------------------------------------- shared painting helpers
function svNoise(ctx, x, y, w, h, n, c, a, seed = 1, sz = 3) { const r = rngFrom(seed); ctx.fillStyle = c; for (let k = 0; k < n; k++) { ctx.globalAlpha = a * (0.3 + 0.7 * r()); ellipse(ctx, x + r() * w, y + r() * h, sz * (0.4 + r()), sz * (0.3 + r() * 0.7), r() * 3); ctx.fill(); } ctx.globalAlpha = 1; }
function svStains(ctx, x, y, w, h, n, c, seed = 1) { const r = rngFrom(seed); for (let k = 0; k < n; k++) { const px = x + r() * w, py = y + r() * h, rr = 20 + r() * 90; ctx.fillStyle = rg(ctx, px, py, 2, rr, [[0, col(c, 0.18 + r() * 0.15)], [1, col(c, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); } }
function svDrips(ctx, x, y, w, len, n, c, seed = 1) { const r = rngFrom(seed); ctx.lineCap = 'round'; for (let k = 0; k < n; k++) { const px = x + r() * w, l = len * (0.3 + r()); ctx.strokeStyle = col(c, 0.12 + 0.2 * r()); ctx.lineWidth = 2 + r() * 6; ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + (r() - 0.5) * 6, y + l); ctx.stroke(); } }
// a sky of low steppe cloud (no empty sky): layered banks, lit from one side; t drifts them with the wind
function svSky(ctx, t, x0, y0, w, h, o = {}) {
    const top = o.top || '#8a94a2', hor = o.hor || '#d8d4cc', warm = o.warm || null;
    ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + h, [[0, top], [0.75, hor], [1, o.low || hor]]); ctx.fillRect(x0, y0, w, h);
    if (warm) { ctx.fillStyle = rg(ctx, x0 + w * (o.sunX ?? 0.7), y0 + h * 0.92, 10, w * 0.8, [[0, col(warm, 0.55)], [1, col(warm, 0)]]); ctx.fillRect(x0, y0, w, h); }
    const r = rngFrom(o.seed || 7), n = o.n || 16, wind = t * (o.wind ?? 12);
    for (let k = 0; k < n; k++) { const band = r(), cy = y0 + h * (0.1 + 0.75 * band), cw = (220 + r() * 520) * (0.6 + band), ch = (26 + r() * 50) * (0.5 + band * 0.8);
        let cx = x0 + ((r() * (w + 900) + wind * (0.5 + band)) % (w + 900)) - 450;
        const c1 = o.cloud || '#c8c6c2', c2 = o.shadow || '#6e7480';
        for (let j = 0; j < 6; j++) { const px = cx + (j - 2.5) * cw * 0.2, py = cy + Math.sin(j * 1.7 + k) * ch * 0.25, rr = ch * (0.8 + 0.5 * Math.sin(j * 2.3 + k));
            ctx.fillStyle = rg(ctx, px, py - rr * 0.3, rr * 0.2, rr * 1.4, [[0, col(c1, 0.55 * (o.ca ?? 1))], [0.6, col(mix(c1, c2, 0.5), 0.35 * (o.ca ?? 1))], [1, col(c2, 0)]]); ellipse(ctx, px, py, rr * 1.6, rr); ctx.fill(); }
        ctx.fillStyle = col(c2, 0.22 * (o.ca ?? 1)); ellipse(ctx, cx, cy + ch * 0.55, cw * 0.55, ch * 0.3); ctx.fill(); }
}
// the flat steppe to the horizon: dry grass bands, old snow, a distant line of birches / a far farm
function svSteppe(ctx, t, x0, hy, w, h, o = {}) {
    const g1 = o.g1 || '#8a7a58', g2 = o.g2 || '#5a4a34';
    ctx.fillStyle = lg(ctx, 0, hy, 0, hy + h, [[0, mix(g1, '#b8b4aa', 0.45).length ? col(mix(g1, '#c0bcb0', 0.45)) : g1], [0.25, g1], [1, g2]]); ctx.fillRect(x0, hy, w, h);
    const r = rngFrom(o.seed || 11);
    if (o.trees !== false) { ctx.fillStyle = col(o.far || '#6a6458', 0.8); for (let k = 0; k < 30; k++) { const tx = x0 + r() * w, tw = 20 + r() * 70; ctx.beginPath(); ctx.ellipse(tx, hy - 2, tw, 6 + r() * 12, 0, Math.PI, TAU); ctx.fill(); } }
    for (let k = 0; k < 90; k++) { const py = hy + Math.pow(r(), 1.6) * h, sc = (py - hy) / h, sx = x0 + r() * w, sw = (40 + r() * 260) * (0.2 + sc * 2);
        ctx.fillStyle = col(r() < 0.3 ? '#e4e2dc' : (r() < 0.5 ? g2 : mix(g1, '#c8b07a', 0.4)), (r() < 0.3 ? 0.55 : 0.3) * (0.4 + sc)); ellipse(ctx, sx, py, sw, sw * 0.06 + 1); ctx.fill(); }
}
// dry grass tufts that bend in the wind (foreground and midground)
function svGrass(ctx, t, x0, x1, y, n, h, seed = 3, c = '#a8925e', wind = 1) {
    const r = rngFrom(seed); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const x = lerp(x0, x1, r()), hh = h * (0.5 + r() * 0.8), b = (Math.sin(t * 2.3 + x * 0.01) * 0.5 + 0.5 + fbm(t * 0.8 + x * 0.003, 4)) * wind;
        const cc = mix(c, r() < 0.5 ? '#5a4a30' : '#d8c898', r() * 0.6); ctx.strokeStyle = col(cc, 0.9); ctx.lineWidth = 1.5 + r() * 2.5 * (h / 60);
        for (let j = 0; j < 5; j++) { const a = (j - 2) * 0.22 + (r() - 0.5) * 0.3, bx = Math.sin(a) * hh * 0.4 + b * hh * 0.45; ctx.beginPath(); ctx.moveTo(x + j * 2, y); ctx.quadraticCurveTo(x + bx * 0.4, y - hh * 0.6, x + bx, y - hh * (0.8 + r() * 0.3)); ctx.stroke(); } }
}
// wind-blown dust / snow grains across the frame
function svDust(ctx, t, n, region, c = '#e8e0d0', a = 0.35, seed = 5, speed = 420) {
    const [x0, y0, w, h] = region, r = rngFrom(seed); ctx.save(); ctx.fillStyle = c;
    for (let k = 0; k < n; k++) { const sp = speed * (0.5 + r()), px = x0 + ((r() * w + t * sp) % w), py = y0 + r() * h + Math.sin(t * 2 + k) * 14, s = 1 + r() * 2.6;
        ctx.globalAlpha = a * (0.3 + 0.7 * r()); ellipse(ctx, px, py, s * 2.4, s * 0.8, 0.08); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- village architecture
// a village house, gable or hip, facing the street. x = left edge, y = ground, w, h = wall height.
function svHouse(ctx, x, y, w, h, o = {}) {
    const r = rngFrom(o.seed || 1), wall = o.wall || '#d8d2c4', trim = o.trim || '#4a7aa8', roof = o.roof || '#8e8c86', lx = o.lx ?? 0.6, rh = o.rh ?? h * 0.62;
    // the wall (whitewashed brick or plaster, with a dark base course)
    ctx.fillStyle = lg(ctx, x, 0, x + w, 0, [[0, ttD(wall, 0.12)], [0.6, wall], [1, ttD(wall, 0.18)]]); ctx.fillRect(x, y - h, w, h);
    svStains(ctx, x, y - h, w, h, 6, '#7a6a52', o.seed || 1); svDrips(ctx, x, y - h + 6, w, h * 0.4, 10, '#6a5e4e', (o.seed || 1) + 3);
    if (o.style === 'silicate') {   // grey-white silicate brick, unplastered, with darker mortar courses
        ctx.fillStyle = '#c8c4b8'; ctx.fillRect(x, y - h, w, h); ctx.strokeStyle = 'rgba(90,86,78,0.35)'; ctx.lineWidth = 1.2; const bh = Math.max(4, h * 0.035);
        for (let yy = y - h, j = 0; yy < y; yy += bh, j++) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); for (let xx = x + (j % 2) * bh; xx < x + w; xx += bh * 2.1) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + bh); ctx.stroke(); } }
        svStains(ctx, x, y - h, w, h, 5, '#6a6458', (o.seed || 1) + 11); }
    if (o.style === 'board') {   // painted horizontal clapboard, the paint peeling to grey wood
        ctx.fillStyle = o.boardCol || '#5a7a8a'; ctx.fillRect(x, y - h, w, h); const bh = Math.max(4, h * 0.06);
        for (let yy = y - h, j = 0; yy < y; yy += bh, j++) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, yy + bh - 2, w, 2); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, yy, w, 2);
            if (r() < 0.5) { ctx.fillStyle = 'rgba(150,140,124,0.7)'; ctx.fillRect(x + r() * w * 0.8, yy + 1, 20 + r() * w * 0.2, bh - 3); } } }
    if (o.brick) { ctx.strokeStyle = 'rgba(120,100,80,0.18)'; ctx.lineWidth = 1.5; for (let yy = y - h + 10; yy < y; yy += 14) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); } }
    // plaster fallen off in patches, showing brick
    for (let k = 0; k < 3; k++) { const px = x + r() * w * 0.8, py = y - h * (0.2 + r() * 0.6), pw = (14 + r() * 30) * w / 1000, ph = (10 + r() * 16) * w / 1000; ctx.fillStyle = 'rgba(138,96,74,0.6)'; ctx.beginPath(); ctx.ellipse(px, py, pw, ph, r(), 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(60,30,20,0.5)'; ctx.lineWidth = 1; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(px - pw * 0.8, py - ph * 0.6 + j * ph * 0.4); ctx.lineTo(px + pw * 0.8, py - ph * 0.6 + j * ph * 0.4); ctx.stroke(); } }
    ctx.fillStyle = o.base || '#5a5450'; ctx.fillRect(x - 4, y - h * 0.13, w + 8, h * 0.13);
    // the roof: corrugated slate in two planes (the near eave overhangs), a brick chimney
    const ov = w * 0.06;
    const roofC = o.roofType === 'iron' ? '#8a4a32' : o.roofType === 'tin' ? '#4a6a58' : roof;
    ctx.fillStyle = lg(ctx, 0, y - h - rh, 0, y - h, [[0, ttLt(roofC, 0.15)], [1, ttD(roofC, 0.25)]]); ctx.beginPath(); ctx.moveTo(x - ov, y - h + 6); ctx.lineTo(x + w * 0.18, y - h - rh); ctx.lineTo(x + w * 0.82, y - h - rh); ctx.lineTo(x + w + ov, y - h + 6); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,40,40,0.28)'; ctx.lineWidth = 3; for (let k = -40; k < w + 80; k += 13) { ctx.beginPath(); ctx.moveTo(x + k, y - h + 6); ctx.lineTo(x + k * 0.64 + w * 0.18, y - h - rh); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; for (let k = -34; k < w + 80; k += 13) { ctx.beginPath(); ctx.moveTo(x + k, y - h + 6); ctx.lineTo(x + k * 0.64 + w * 0.18, y - h - rh); ctx.stroke(); }
    svStains(ctx, x, y - h - rh, w, rh, 5, o.roofType === 'iron' ? '#5a2a18' : '#3a4a2a', (o.seed || 1) + 7);   // lichen / rust
    if (o.roofType === 'iron' || o.roofType === 'tin') { ctx.fillStyle = 'rgba(160,80,40,0.35)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(x + w * (0.1 + r() * 0.8), y - h - rh * r(), 10 + r() * 40, 4 + r() * 10, 0, 0, TAU); ctx.fill(); } }
    if (o.snow) { ctx.fillStyle = 'rgba(240,240,236,0.75)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + w * (0.15 + r() * 0.7), y - h - rh * (0.2 + r() * 0.6), 20 + r() * 50, 6 + r() * 8, -0.1, 0, TAU); ctx.fill(); } }
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - ov, y - h + 2, w + ov * 2, 10);
    if (o.chimney !== false) { const cx = x + w * (0.3 + r() * 0.4), cy = y - h - rh * 0.6; ctx.fillStyle = '#8a4a38'; ctx.fillRect(cx, cy - rh * 0.7, w * 0.07, rh * 0.75); ctx.fillStyle = '#5a5450'; ctx.fillRect(cx - 4, cy - rh * 0.72, w * 0.07 + 8, 8); }
    // gable-end triangle facing us when o.gable: boarded, painted
    if (o.gable) { ctx.fillStyle = o.gableCol || ttD(trim, 0.1); ctx.beginPath(); ctx.moveTo(x + w * 0.16, y - h); ctx.lineTo(x + w * 0.5, y - h - rh * 0.95); ctx.lineTo(x + w * 0.84, y - h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const xx = x + w * (0.18 + k * 0.066); ctx.beginPath(); ctx.moveTo(xx, y - h); ctx.lineTo(xx, y - h - rh * 0.95 * (1 - Math.abs(xx - x - w * 0.5) / (w * 0.34))); ctx.stroke(); } }
    // windows: blue frames with carved 'nalichnik' surrounds, tulle and a geranium; some dark, some boarded (o.empty)
    const nw = o.windows ?? Math.max(1, Math.round(w / 190));
    for (let k = 0; k < nw; k++) { const wx = x + w * (k + 0.5) / nw - w * 0.07, wy = y - h * 0.78, ww = w * 0.14, wh = h * 0.42;
        ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(wx - 12, wy - 8); ctx.lineTo(wx + ww / 2, wy - 30); ctx.lineTo(wx + ww + 12, wy - 8); ctx.lineTo(wx + ww + 12, wy + wh + 14); ctx.lineTo(wx - 12, wy + wh + 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = ttLt(trim, 0.35); for (let j = 0; j < 5; j++) { ellipse(ctx, wx + ww * (j + 0.5) / 5, wy - 4, 4, 3); ctx.fill(); }
        const dark = o.empty || (o.lit === false), lit = o.lit ? o.lit : 0;
        ctx.fillStyle = lit ? lg(ctx, 0, wy, 0, wy + wh, [[0, '#ffd890'], [1, '#d88a40']]) : lg(ctx, 0, wy, 0, wy + wh, [[0, '#3a4048'], [1, '#14161a']]); ctx.fillRect(wx, wy, ww, wh);
        if (!dark) { ctx.fillStyle = 'rgba(240,240,236,0.5)'; ctx.fillRect(wx, wy, ww * 0.45, wh); ctx.fillStyle = 'rgba(240,240,236,0.35)'; for (let j = 0; j < 6; j++) ctx.fillRect(wx + j * ww * 0.08, wy, 2, wh); }
        if (o.empty === 'boarded') { ctx.fillStyle = '#6a5a44'; for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(wx + ww / 2, wy + wh * (0.25 + j * 0.25)); ctx.rotate((j - 1) * 0.12); ctx.fillRect(-ww * 0.65, -9, ww * 1.3, 18); ctx.restore(); } }
        ctx.fillStyle = 'rgba(200,220,240,0.18)'; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww * 0.4, wy); ctx.lineTo(wx, wy + wh * 0.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ttLt(trim, 0.2); ctx.lineWidth = 6; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.33); ctx.lineTo(wx + ww, wy + wh * 0.33); ctx.stroke();
        ctx.fillStyle = ttLt(trim, 0.1); ctx.fillRect(wx - 16, wy + wh + 4, ww + 32, 12);
        if (o.shutters) for (const sd of [-1, 1]) { const sx = sd < 0 ? wx - ww * 0.5 - 14 : wx + ww + 14; ctx.fillStyle = trim; ctx.fillRect(sx, wy - 4, ww * 0.5, wh + 10); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(sx + 8, wy + 6, ww * 0.5 - 16, wh - 10); } }
    // side shading: the wall in the shade of the roof
    ctx.fillStyle = lg(ctx, 0, y - h, 0, y - h + 50, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x, y - h, w, 50);
    svHouseExtras(ctx, x, y, w, h, rh, o, r);
}
// what makes a Kalachi house of 2013 and not a generic cottage: the satellite dish on the wall (Otau TV), the TV
// aerial on the chimney, the yellow gas meter box where the pipe enters, a house number, a glazed side porch
// (veranda), a coal / dried-dung (kizyak) stack by the wall, a stovepipe with a cap.
function svHouseExtras(ctx, x, y, w, h, rh, o, r) {
    const u = w / 1000;
    if (o.porch) { const px = o.porch > 0 ? x + w : x - w * 0.22, pw = w * 0.22, ph = h * 0.82; ctx.fillStyle = ttD(o.trim || '#4a7aa8', 0.15); ctx.fillRect(px, y - ph, pw, ph);
        ctx.fillStyle = '#2a3038'; for (let k = 0; k < 3; k++) ctx.fillRect(px + pw * (0.08 + k * 0.3), y - ph * 0.9, pw * 0.24, ph * 0.38);
        ctx.fillStyle = 'rgba(230,230,224,0.4)'; for (let k = 0; k < 3; k++) ctx.fillRect(px + pw * (0.08 + k * 0.3), y - ph * 0.9, pw * 0.1, ph * 0.38);
        ctx.fillStyle = o.roofType === 'iron' ? '#7a4030' : '#7a7a74'; ctx.beginPath(); ctx.moveTo(px - 6 * u, y - ph); ctx.lineTo(px + pw + 10 * u, y - ph + 30 * u); ctx.lineTo(px + pw + 10 * u, y - ph + 44 * u); ctx.lineTo(px - 6 * u, y - ph + 14 * u); ctx.fill(); }
    if (o.dish) { const dx = x + w * (o.dish > 0 ? 0.86 : 0.1), dy = y - h * 0.9, R = 58 * u;
        ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(dx, dy + R * 0.3); ctx.lineTo(dx + 20 * u, dy + R); ctx.stroke();
        ctx.fillStyle = lg(ctx, dx - R, dy, dx + R, dy, [[0, '#d8d8d4'], [0.5, '#f4f4f0'], [1, '#a8a8a4']]); ctx.beginPath(); ctx.ellipse(dx, dy, R * 0.75, R, -0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2 * u; ctx.stroke();
        ctx.strokeStyle = '#4a4a4a'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(dx - R * 0.3, dy - R * 0.2); ctx.lineTo(dx - R * 1.1, dy - R * 0.3); ctx.stroke(); ctx.fillStyle = '#2a2a2a'; ellipse(ctx, dx - R * 1.15, dy - R * 0.3, 8 * u, 6 * u); ctx.fill(); }
    if (o.antenna !== false && r() < 0.6) { const ax = x + w * (0.4 + r() * 0.2), ay = y - h - rh * 0.9; ctx.strokeStyle = 'rgba(40,40,40,0.85)'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(ax, ay + rh * 0.5); ctx.lineTo(ax, ay - rh * 0.6);
        for (let k = 0; k < 4; k++) { const yy = ay - rh * (0.55 - k * 0.12), l = (70 - k * 10) * u; ctx.moveTo(ax - l, yy); ctx.lineTo(ax + l, yy); } ctx.stroke(); }
    if (o.meter !== false) { const mx = x + w * 0.04, my = y - h * 0.5; ctx.fillStyle = '#d8b028'; ctx.fillRect(mx, my, 60 * u, 80 * u); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(mx, my + 74 * u, 60 * u, 6 * u); ctx.fillStyle = '#c8202a'; ctx.fillRect(mx + 8 * u, my + 10 * u, 44 * u, 8 * u); }
    if (o.number !== false) { const nx = x + w * 0.5 - 40 * u, ny = y - h * 0.97; ctx.fillStyle = '#2a4a8a'; ctx.fillRect(nx, ny, 80 * u, 44 * u); ctx.fillStyle = '#e8e8e4'; ctx.fillRect(nx + 6 * u, ny + 6 * u, 68 * u, 32 * u); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(nx + 18 * u, ny + 14 * u, 14 * u, 16 * u); ctx.fillRect(nx + 42 * u, ny + 14 * u, 18 * u, 16 * u); }
    if (o.fuel) { const fx = o.fuel > 0 ? x + w * 0.72 : x + w * 0.02, fw = w * 0.24, fh = h * 0.3;   // kizyak / coal stack under a sheet of slate
        for (let j = 0; j < 6; j++) for (let k = 0; k < 8; k++) { ctx.fillStyle = mix('#5a4430', '#8a6a48', ((j * 7 + k * 3) % 5) / 5).length ? col(mix('#5a4430', '#8a6a48', ((j * 7 + k * 3) % 5) / 5)) : '#6a5038'; ctx.fillRect(fx + k * fw / 8 + (j % 2) * fw / 16, y - (j + 1) * fh / 6, fw / 8 - 2 * u, fh / 6 - 2 * u); }
        ctx.fillStyle = '#7e7c76'; ctx.beginPath(); ctx.moveTo(fx - 14 * u, y - fh - 4 * u); ctx.lineTo(fx + fw + 20 * u, y - fh + 10 * u); ctx.lineTo(fx + fw + 20 * u, y - fh + 22 * u); ctx.lineTo(fx - 14 * u, y - fh + 8 * u); ctx.fill(); }
}
// picket fence (shtaketnik) with weathered paint; gaps, leaning sections; a gate
function svFence(ctx, x0, x1, y, h, o = {}) {
    const r = rngFrom(o.seed || 9), c = o.col || '#6a8a7a', pw = o.pw || 16, gap = o.gap || 9;
    ctx.fillStyle = '#4a3e30'; ctx.fillRect(x0, y - h * 0.78, x1 - x0, 9); ctx.fillRect(x0, y - h * 0.3, x1 - x0, 9);
    for (let x = x0; x < x1; x += pw + gap) { if (r() < (o.missing ?? 0.06)) continue; const lean = (r() - 0.5) * 0.06 + (o.lean || 0), hh = h * (0.92 + r() * 0.12), pc = mix(c, r() < 0.3 ? '#8a7a64' : '#e0dccc', r() * 0.45);
        ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.fillStyle = lg(ctx, 0, 0, pw, 0, [[0, col(pc)], [1, ttD(col(pc) ? ttHex(pc) : '#666666', 0.3)]]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hh + pw * 0.4); ctx.lineTo(pw / 2, -hh); ctx.lineTo(pw, -hh + pw * 0.4); ctx.lineTo(pw, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(90,70,50,0.35)'; ctx.fillRect(0, -hh * (0.3 + r() * 0.5), pw, hh * 0.2 * r()); ctx.restore(); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x0, y - 4, x1 - x0, 8);
}
// the yellow gas pipe on posts that runs along every village street in Kazakhstan, with a U-bend over gateways
function svGasPipe(ctx, x0, x1, y, o = {}) {
    const ph = o.h || 190, r = o.r || 9, bends = o.bends || [];
    ctx.strokeStyle = '#3a3a36'; ctx.lineWidth = r * 0.9; for (let x = x0; x < x1; x += o.step || 340) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - ph); ctx.stroke(); }
    ctx.lineWidth = r * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const pts = [[x0, y - ph]]; const bh = o.bh ?? 180, bw = o.bw ?? 60; for (const b of bends) pts.push([b - bw, y - ph], [b - bw, y - ph - bh], [b + bw, y - ph - bh], [b + bw, y - ph]); pts.push([x1, y - ph]);
    for (const [c, w, dy] of [['#8a6a10', 2.2, 2], ['#e2b628', 1.6, 0], ['#fff0a0', 0.5, -r * 0.45]]) { ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy)); ctx.stroke(); }
}
// a leaning wooden utility pole with a concrete foot ('pasynok'), crossarm, insulators; returns the wire points
function svPole(ctx, x, y, h, o = {}) {
    const lean = o.lean ?? 0.03, s = o.s ?? 1, tx = x + Math.sin(lean) * h, ty = y - h;
    ctx.fillStyle = '#9a968c'; ctx.beginPath(); ctx.moveTo(x - 10 * s, y); ctx.lineTo(x + 14 * s, y); ctx.lineTo(x + 8 * s + Math.sin(lean) * h * 0.25, y - h * 0.25); ctx.lineTo(x - 6 * s + Math.sin(lean) * h * 0.25, y - h * 0.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 14 * s; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x - 8 * s, y - h * 0.08); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,220,0.15)'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x - 12 * s, y - h * 0.1); ctx.lineTo(tx - 4 * s, ty); ctx.stroke();
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 3 * s; for (const yy of [0.32, 0.5]) { ctx.beginPath(); ctx.moveTo(x + Math.sin(lean) * h * yy - 8 * s, y - h * yy); ctx.lineTo(x + Math.sin(lean) * h * yy + 8 * s, y - h * yy + 6 * s); ctx.stroke(); }   // the steel bands
    const arm = (o.arm ?? 70) * s; ctx.strokeStyle = '#3e3226'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(tx - arm, ty + 22 * s); ctx.lineTo(tx + arm, ty + 18 * s); ctx.stroke();
    const ins = [[tx - arm * 0.85, ty + 6 * s], [tx - arm * 0.3, ty + 4 * s], [tx + arm * 0.3, ty + 3 * s], [tx + arm * 0.85, ty + 2 * s]];
    for (const [ix, iy] of ins) { ctx.fillStyle = '#d8dad6'; ellipse(ctx, ix, iy, 6 * s, 9 * s); ctx.fill(); ctx.fillStyle = '#7a7c78'; ellipse(ctx, ix + 2 * s, iy + 2 * s, 3 * s, 6 * s); ctx.fill(); }
    if (o.lamp) { ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(tx, ty + 80 * s); ctx.quadraticCurveTo(tx + 60 * s, ty + 60 * s, tx + 80 * s, ty + 90 * s); ctx.stroke(); ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.ellipse(tx + 80 * s, ty + 96 * s, 22 * s, 10 * s, 0, 0, TAU); ctx.fill(); if (o.lamp > 0) glow(ctx, tx + 80 * s, ty + 104 * s, 120 * s, '#ffd08a', 0.5 * o.lamp); }
    return ins;
}
// sagging wires between two sets of insulator points, swinging a little in the wind
function svWires(ctx, t, A, B, sag = 60, c = 'rgba(20,20,22,0.8)', w = 2.4) {
    ctx.strokeStyle = c; ctx.lineWidth = w; for (let k = 0; k < Math.min(A.length, B.length); k++) { const sw = Math.sin(t * 1.4 + k) * 6; ctx.beginPath(); ctx.moveTo(A[k][0], A[k][1]); ctx.quadraticCurveTo((A[k][0] + B[k][0]) / 2 + sw, (A[k][1] + B[k][1]) / 2 + sag + k * 4, B[k][0], B[k][1]); ctx.stroke(); }
}
// the unpaved street: frozen ruts, puddles reflecting the sky, old snow along the fences
function svRoad(ctx, t, x0, x1, y0, y1, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, o.far || '#8a7e6c'], [1, o.near || '#4a3e30']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const r = rngFrom(o.seed || 21), vx = o.vx ?? (x0 + x1) / 2;
    for (const off of [-0.22, -0.12, 0.12, 0.22]) { ctx.strokeStyle = 'rgba(30,24,18,0.45)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(vx + off * 200, y0); ctx.quadraticCurveTo(vx + off * 1500, (y0 + y1) / 2, vx + off * 4200, y1); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,190,170,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx + off * 200 + 6, y0); ctx.quadraticCurveTo(vx + off * 1500 + 10, (y0 + y1) / 2, vx + off * 4200 + 20, y1); ctx.stroke(); }
    for (let k = 0; k < (o.puddles ?? 7); k++) { const py = y0 + Math.pow(r(), 0.8) * (y1 - y0), sc = (py - y0) / (y1 - y0), px = vx + (r() - 0.5) * (300 + sc * 1800), pw = (30 + r() * 120) * (0.3 + sc * 2);
        ctx.fillStyle = lg(ctx, 0, py - pw * 0.12, 0, py + pw * 0.12, [[0, col(o.sky || '#c8ccd0', 0.8)], [1, col(o.sky2 || '#8a92a0', 0.8)]]); ellipse(ctx, px, py, pw, pw * 0.11 + 1, (r() - 0.5) * 0.1); ctx.fill();
        ctx.strokeStyle = 'rgba(40,30,20,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    svNoise(ctx, x0, y0, x1 - x0, y1 - y0, 500, '#2a2018', 0.5, (o.seed || 21) + 1, 4);
    svNoise(ctx, x0, y0, x1 - x0, y1 - y0, 200, '#c8bca8', 0.4, (o.seed || 21) + 2, 3);
    if (o.snow !== false) { ctx.fillStyle = 'rgba(236,234,228,0.8)'; for (let k = 0; k < 10; k++) { const sd = r() < 0.5 ? -1 : 1, py = y0 + r() * (y1 - y0), sc = (py - y0) / (y1 - y0), px = vx + sd * (180 + sc * 1500 + r() * 200); ctx.beginPath(); ctx.ellipse(px, py, (40 + r() * 100) * (0.3 + sc * 2), (5 + r() * 8) * (0.3 + sc * 2), 0, 0, TAU); ctx.fill(); } }
}
// ---------------------------------------------------------------- the kitchen (Bolat's house), world = screen at cam 0
function svKitchenStatic(x, w, h) {
    // back wall: wallpaper (faded beige with brown-green sprigs) above a blue-green oil-painted dado
    x.fillStyle = lg(x, 0, 0, 0, 900, [[0, '#a89880'], [1, '#c8b89a']]); x.fillRect(0, 0, w, 900);
    { const r = rngFrom(31); for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) { const px = i * 90 + (j % 2) * 45, py = j * 70 + 10; x.strokeStyle = 'rgba(110,90,60,0.35)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py + 30); x.quadraticCurveTo(px + 10, py + 10, px, py - 10); x.stroke();
        x.fillStyle = 'rgba(120,70,50,0.35)'; ellipse(x, px, py - 12, 7, 9); x.fill(); x.fillStyle = 'rgba(90,110,70,0.35)'; ellipse(x, px - 9, py + 10, 8, 4, -0.6); x.fill(); ellipse(x, px + 9, py + 16, 8, 4, 0.6); x.fill(); } }
    x.strokeStyle = 'rgba(80,60,40,0.18)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 180 + 20, 0); x.lineTo(i * 180 + 20, 900); x.stroke(); }   // wallpaper seams
    svStains(x, 0, 0, w, 900, 14, '#6a5030', 33);
    x.fillStyle = lg(x, 0, 900, 0, 1500, [[0, '#6a9a92'], [1, '#4a7068']]); x.fillRect(0, 900, w, 600);
    x.fillStyle = '#3a4a48'; x.fillRect(0, 894, w, 12);
    svStains(x, 0, 900, w, 600, 10, '#2a3a30', 35); svNoise(x, 0, 900, w, 600, 300, '#d8e8e0', 0.12, 36, 4);
    // the wall carpet (kilem): deep red field, a medallion lattice, a wide border; hung on two nails, sagging a little
    const cx0 = -20, cy0 = 120, cw = 560, ch = 820;
    if (SV_NOCARPET) {   // the carpet is gone: a cleaner, paler rectangle of wallpaper and the two nails remain
        x.fillStyle = 'rgba(255,248,230,0.28)'; x.fillRect(cx0, cy0, cw, ch); x.fillStyle = '#2a2420'; for (const nx of [cx0 + 30, cx0 + cw - 30]) { ellipse(x, nx, cy0 + 10, 5, 5); x.fill(); }
        x.strokeStyle = 'rgba(90,70,50,0.25)'; x.lineWidth = 3; x.strokeRect(cx0, cy0, cw, ch);
    } else {
    x.save(); x.translate(cx0, cy0);
    x.fillStyle = '#5a0e12'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#8a1a1e'; x.fillRect(46, 46, cw - 92, ch - 92);
    x.strokeStyle = '#d8b070'; x.lineWidth = 4; x.strokeRect(30, 30, cw - 60, ch - 60); x.strokeRect(46, 46, cw - 92, ch - 92);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const mx = 150 + i * 260, my = 150 + j * 175;
        x.fillStyle = '#1e2a5a'; x.beginPath(); x.moveTo(mx, my - 70); x.lineTo(mx + 70, my); x.lineTo(mx, my + 70); x.lineTo(mx - 70, my); x.closePath(); x.fill();
        x.strokeStyle = '#e8c890'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#e8c890'; x.beginPath(); x.moveTo(mx, my - 30); x.lineTo(mx + 30, my); x.lineTo(mx, my + 30); x.lineTo(mx - 30, my); x.closePath(); x.fill();
        x.fillStyle = '#5a0e12'; ellipse(x, mx, my, 10, 10); x.fill();
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.fillStyle = '#d88a3a'; ellipse(x, mx + dx * 62, my + dy * 62, 12, 12); x.fill(); x.fillStyle = '#2a4a3a'; ellipse(x, mx + dx * 62, my + dy * 62, 5, 5); x.fill(); } }
    for (let k = 0; k < 28; k++) { const bx = 15 + (k % 14) * ((cw - 30) / 14); x.fillStyle = k % 2 ? '#e8c890' : '#1e2a5a'; x.fillRect(bx, 8, 18, 16); x.fillRect(bx, ch - 24, 18, 16); }
    for (let k = 0; k < 20; k++) { const by = 40 + k * ((ch - 80) / 20); x.fillStyle = k % 2 ? '#e8c890' : '#1e2a5a'; x.fillRect(8, by, 16, 18); x.fillRect(cw - 24, by, 16, 18); }
    svNoise(x, 0, 0, cw, ch, 900, '#000000', 0.25, 41, 3); svNoise(x, 0, 0, cw, ch, 500, '#ffd8b0', 0.08, 42, 2);
    x.fillStyle = lg(x, 0, 0, 0, ch, [[0, 'rgba(0,0,0,0.05)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(0, 0, cw, ch);
    x.restore();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(cx0 + cw, cy0 + 10, 14, ch);   // its shadow on the wall
    }
    // calendar (2013, a page with the mountains near Almaty) and the wall clock
    x.fillStyle = '#efe9dc'; x.fillRect(562, 330, 120, 220); x.fillStyle = lg(x, 0, 340, 0, 430, [[0, '#7a9ac8'], [0.6, '#e8eef4'], [1, '#4a6a4a']]); x.fillRect(570, 340, 104, 90);
    x.fillStyle = '#2a4a3a'; x.beginPath(); x.moveTo(570, 430); x.lineTo(600, 380); x.lineTo(625, 405); x.lineTo(650, 370); x.lineTo(674, 430); x.closePath(); x.fill();
    x.fillStyle = '#b8302a'; x.font = '800 22px Inter'; x.textAlign = 'center'; x.fillText('2013', 622, 458);
    x.fillStyle = '#4a4640'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) x.fillRect(574 + i * 14, 472 + j * 14, 8, 6);
    x.fillStyle = '#b8302a'; x.fillRect(560, 326, 124, 8);
    // the window: deep reveal, double frames painted white, a 'fortochka'
    x.fillStyle = '#e8e4da'; x.fillRect(712, 230, 380, 690);   // reveal
    x.fillStyle = '#b8b2a4'; x.fillRect(712, 230, 380, 24); x.fillRect(712, 230, 24, 690);
    // radiator under the window (cast iron, painted, a towel drying on it)
    for (let k = 0; k < 9; k++) { const rx = 750 + k * 36; x.fillStyle = lg(x, rx, 0, rx + 30, 0, [[0, '#a8a49a'], [0.5, '#e0dcd0'], [1, '#8a867c']]); x.beginPath(); x.roundRect(rx, 960, 30, 170, 10); x.fill(); }
    x.fillStyle = '#5a5650'; x.fillRect(740, 1124, 340, 10);
    x.fillStyle = '#a83a3a'; x.beginPath(); x.moveTo(820, 956); x.lineTo(930, 956); x.lineTo(926, 1080); x.quadraticCurveTo(880, 1090, 824, 1076); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4; for (const yy of [1040, 1056]) { x.beginPath(); x.moveTo(823, yy); x.lineTo(927, yy); x.stroke(); }
    // shelf with jars by the window's left
    x.fillStyle = '#5a4430'; x.fillRect(560, 640, 130, 14);
    for (const [jx, jh, jc] of [[572, 60, '#c8642a'], [608, 74, '#8a2a3a'], [646, 52, '#d8c060']]) { x.fillStyle = col(jc, 0.85); x.beginPath(); x.roundRect(jx, 640 - jh, 30, jh, 6); x.fill(); x.fillStyle = '#c8c4b8'; x.fillRect(jx - 2, 640 - jh - 8, 34, 10); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(jx + 4, 640 - jh + 8, 5, jh - 16); }
}
let SV_NOCARPET = false;
function svKitchen(ctx, t, cam, o = {}) {
    const bg = o.noCarpet ? svCache('kitchenE', 1280, 1500, (x, w, h) => { SV_NOCARPET = true; svKitchenStatic(x, w, h); SV_NOCARPET = false; }) : svCache('kitchen', 1280, 1500, (x, w, h) => svKitchenStatic(x, w, h));
    L(ctx, cam, 0.92, () => {
        ctx.drawImage(bg, -100, 0);
        // outside the window: the street, the steppe, a low white sky (wind moves the clouds and grass)
        ctx.save(); ctx.beginPath(); ctx.rect(744, 262, 324, 620); ctx.clip();
        svSky(ctx, t, 744, 262, 324, 420, { top: '#9aa2ae', hor: '#e2ded4', n: 8, wind: 10, seed: 3 });
        svSteppe(ctx, t, 744, 640, 324, 260, { seed: 5 });
        svHouse(ctx, 820, 700, 220, 74, { seed: 4, rh: 40, windows: 1, roof: '#8a8a84', snow: true, chimney: true });
        svFence(ctx, 744, 1068, 760, 70, { seed: 6, pw: 9, gap: 6 }); svGasPipe(ctx, 744, 1068, 740, { h: 60, r: 4, step: 120 });
        const ins = svPole(ctx, 990, 760, 300, { s: 0.6, lean: -0.04 }); svWires(ctx, t, ins.map(q => [q[0] - 400, q[1] + 10]), ins, 20, 'rgba(20,20,20,0.6)', 1.6);
        ctx.restore();
        // frames, sash bars, the fortochka (a small opening pane) and the sill with a geranium
        ctx.strokeStyle = '#f2efe8'; ctx.lineWidth = 22; ctx.strokeRect(744, 262, 324, 620); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(906, 262); ctx.lineTo(906, 882); ctx.moveTo(744, 470); ctx.lineTo(1068, 470); ctx.stroke();
        ctx.strokeStyle = 'rgba(90,80,70,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(756, 274, 300, 596);
        ctx.fillStyle = 'rgba(220,230,240,0.12)'; ctx.beginPath(); ctx.moveTo(760, 280); ctx.lineTo(860, 280); ctx.lineTo(760, 420); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ece8de'; ctx.fillRect(700, 880, 400, 28); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(700, 906, 400, 12);
        { const px = 960, py = 880; ctx.fillStyle = '#a8502a'; ctx.beginPath(); ctx.moveTo(px - 36, py - 70); ctx.lineTo(px + 36, py - 70); ctx.lineTo(px + 26, py); ctx.lineTo(px - 26, py); ctx.closePath(); ctx.fill();
          const r = rngFrom(8); for (let k = 0; k < 14; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), l = 40 + r() * 50, sw = Math.sin(t * 1.1 + k) * 2; ctx.fillStyle = col(mix('#3a6a2a', '#6a9a4a', r())); ellipse(ctx, px + Math.cos(a) * l + sw, py - 70 + Math.sin(a) * l * 0.8, 22, 16, a); ctx.fill(); }
          for (const [fx_, fy_] of [[-24, -150], [20, -160], [0, -175]]) { for (let k = 0; k < 7; k++) { ctx.fillStyle = col(mix('#d82a2a', '#ff6a5a', r())); ellipse(ctx, px + fx_ + Math.cos(k) * 12, py + fy_ + Math.sin(k) * 10, 8, 8); ctx.fill(); } } }
        // tulle: translucent lace on the left half of the window, breathing in the draught
        ctx.save(); const sw = Math.sin(t * 0.9) * 8 + fbm(t * 0.6, 3) * 10 + (o.gust || 0);
        ctx.beginPath(); ctx.moveTo(720, 236); ctx.lineTo(900 + sw * 0.3, 236); for (let k = 0; k <= 10; k++) ctx.lineTo(900 + sw * (k / 10) + Math.sin(k * 1.3 + t) * 4, 236 + k * 68); ctx.lineTo(720, 916); ctx.closePath();
        ctx.fillStyle = 'rgba(248,246,240,0.38)'; ctx.fill(); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(724 + k * 14, 236); ctx.lineTo(724 + k * 14 + sw * k / 14, 916); ctx.stroke(); }
        for (let j = 0; j < 10; j++) for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(744 + i * 44 + (j % 2) * 22 + sw * 0.3, 300 + j * 64, 12, 0, TAU); ctx.stroke(); }
        ctx.restore();
        // the clock (hands move: real time of the shot, accelerated by o.clockK)
        { const cx = 620, cy = 210, ck = (o.clockK ?? 1) * t + (o.clock0 ?? 7.3 * 3600); ctx.fillStyle = '#3a3430'; ellipse(ctx, cx, cy, 62, 62); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ellipse(ctx, cx, cy, 52, 52); ctx.fill();
          ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42); ctx.lineTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48); ctx.stroke(); }
          const ha = (ck / 43200) * TAU - Math.PI / 2, ma = (ck / 3600) * TAU - Math.PI / 2; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 26, cy + Math.sin(ha) * 26); ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 40, cy + Math.sin(ma) * 40); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.25)'; ellipse(ctx, cx - 16, cy - 20, 22, 12, -0.5); ctx.fill(); }
        // cold daylight from the window falling across the room; dust in the beam
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1060, 300, 300, 1400, [[0, 'rgba(200,215,235,0.28)'], [1, 'rgba(200,215,235,0)']]); ctx.beginPath(); ctx.moveTo(744, 262); ctx.lineTo(1068, 262); ctx.lineTo(700, 1500); ctx.lineTo(200, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
        ttMotes(ctx, t, 300, 300, 800, 1000, 40, '#e8eef8', 0.35, 4);
    });
}
// the table in front: oilcloth top seen from above at an angle (y0 = far edge, y1 = near edge), the dastarkhan
function svTable(ctx, t, x0, x1, y0, y1, o = {}) {
    const ov = 60;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0 + ov, y0); ctx.lineTo(x1 - ov, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.closePath(); ctx.clip();
    svOilcloth(ctx, x0, y0, x1 - x0, y1 - y0, o.seed || 3);
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, 'rgba(30,20,10,0.25)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = 'rgba(220,230,245,0.12)'; ctx.beginPath(); ctx.moveTo(x1 - 500, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1 - 300, y1); ctx.closePath(); ctx.fill();   // window light
    ctx.restore();
    // the near edge hangs down (oilcloth over the table edge)
    ctx.fillStyle = lg(ctx, 0, y1, 0, y1 + 80, [[0, '#a89e88'], [1, '#6a6252']]); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 4, y1 + 70); ctx.quadraticCurveTo((x0 + x1) / 2, y1 + 86, x0 - 4, y1 + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x0, y1 + 70, x1 - x0, H);
}
