// ============================================================================
// THE DANCING CATS · sets, built the Tetanus / Hantavirus way: lived-in, light that comes from somewhere, parallax
// layers (L(ctx, cam, depth, fn)), moving air and water, a foreground layer. Japan, the Shiranui Sea coast, 1956.
//   dcDock     the fishing harbour at dawn: islands across the bay, the factory's chimneys far off, wooden boats with
//              cabins rocking at their moorings, nets drying on bamboo racks, a row of tiled fishermen's houses, black
//              pines, paper lanterns, glass floats, wet planks with puddles reflecting the sky, gulls
//   dcHome     the family's room at night: tatami, shoji, a hanging lamp over the round low table (chabudai), supper of
//              rice, miso soup and grilled fish, a tansu chest, the household altar
//   dcWard     the hospital ward, 1956: plaster walls with a painted dado, tall wooden windows with frosted panes and
//              daylight shafts, iron beds, a cloth folding screen, an enamel basin, a glass medicine cabinet
// ============================================================================
'use strict';
const DC_TOD = {
    dawn: { sky: ['#14203e', '#4a4a78', '#c87a6a', '#ffbe7a'], sun: '#ffd8a0', sea: '#22304e', seaL: '#e8a070', far: '#4a4a6a', haze: '#9a7a8a', key: '#ffc890', amb: '#1a1830', rim: '#ffd0a0', ink: '#140e14', wood: '#5a4636', roof: '#2a2a34', wall: '#3a3030' },
    day:  { sky: ['#4a7ab0', '#8ab0d0', '#d8dccc', '#f0ead0'], sun: '#fff4d8', sea: '#2a5a7a', seaL: '#f0f0e0', far: '#6a8aa0', haze: '#b8c8cc', key: '#fff0d8', amb: '#2a3440', rim: '#fff4e0', ink: '#141418', wood: '#7a6048', roof: '#3a3c44', wall: '#5a4a40' },
    dusk: { sky: ['#1a1636', '#5a2a4a', '#c0503a', '#ff9a4a'], sun: '#ffb060', sea: '#2a1e34', seaL: '#ff8a4a', far: '#3a2a40', haze: '#8a4a4a', key: '#ffa868', amb: '#1a1020', rim: '#ffb070', ink: '#120a10', wood: '#4a3428', roof: '#221c24', wall: '#2e2226' },
};
const dcM = (a, b, k) => col(mix(a, b, k));
// ---------------------------------------------------------------- sky, sea, islands
function dcSky(ctx, T, y0 = -200, y1 = 1000, sunX = 760, sunY = 820, t = 0) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, T.sky[0]], [0.45, T.sky[1]], [0.8, T.sky[2]], [1, T.sky[3]]]); ctx.fillRect(-800, y0 - 2000, 2700, y1 - y0 + 2000);
    glow(ctx, sunX, sunY, 700, T.sun, 0.55); glow(ctx, sunX, sunY, 160, '#fff4e0', 0.6);
    // long strands of cloud lit from below
    const r = rngFrom(5); for (let k = 0; k < 9; k++) { const cy = y0 + 120 + r() * (y1 - y0) * 0.6, cx = -400 + r() * 1900 + t * (4 + r() * 6), w = 300 + r() * 500, h = 10 + r() * 22;
        ctx.fillStyle = lg(ctx, 0, cy - h, 0, cy + h, [[0, col(T.sky[1], 0)], [0.5, col(mix(T.sky[2], T.sun, 0.4), 0.35 + 0.3 * (cy - y0) / (y1 - y0))], [1, col(T.sky[1], 0)]]); ellipse(ctx, cx, cy, w, h); ctx.fill(); }
}
function dcIslands(ctx, y, T, seed = 3, layers = 3) {
    for (let L_ = 0; L_ < layers; L_++) { const r = rngFrom(seed + L_ * 7), c = dcM(T.far, T.haze, 0.55 - L_ * 0.2);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-800, y + 10); let x = -800;
        while (x < 1900) { const w = 160 + r() * 360, h = (40 + r() * 120) * (1 - L_ * 0.15) * (r() < 0.3 ? 0.3 : 1); ctx.quadraticCurveTo(x + w * 0.3, y - h, x + w * 0.5, y - h * 0.95); ctx.quadraticCurveTo(x + w * 0.75, y - h * 0.9, x + w, y - h * 0.1 * r()); x += w; }
        ctx.lineTo(1900, y + 10); ctx.closePath(); ctx.fill(); y += 14; }
}
// the sea: deep colour, horizontal ripple streaks catching the sky, a glitter path under the sun (moves with t)
function dcSea(ctx, t, y0, y1, T, sunX = 760, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, dcM(T.sea, T.sky[2], 0.45)], [0.25, T.sea], [1, shade(T.sea, 0.35)]]); ctx.fillRect(-800, y0, 2700, y1 - y0);
    const r = rngFrom(o.seed || 9); ctx.save(); ctx.lineCap = 'round';
    for (let k = 0; k < 260; k++) { const v = r(), yy = y0 + Math.pow(v, 1.6) * (y1 - y0), w = 6 + v * 90 * (0.5 + r()), x = -600 + ((r() * 2200 + t * (8 + v * 26) * (r() < 0.5 ? 1 : -1)) % 2200 + 2200) % 2200 - 0;
        const near = Math.abs(x - sunX) < 120 + v * 260, ph = Math.sin(t * (2 + r() * 3) + k), a = (near ? 0.6 : 0.16) * (0.5 + 0.5 * ph);
        ctx.strokeStyle = col(near ? T.seaL : T.sky[2], a * (0.4 + v * 0.6)); ctx.lineWidth = 1 + v * 3.5; ctx.beginPath(); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the factory, far across the water (foreshadowing)
function dcFactoryFar(ctx, x, y, s, t, T, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const c = dcM(T.far, T.haze, 0.35), d = shade(c, 0.15);
    ctx.fillStyle = c; ctx.fillRect(-260, -60, 520, 60); ctx.fillRect(-180, -110, 160, 50); ctx.fillRect(60, -90, 120, 30);
    ctx.fillStyle = d; for (let k = 0; k < 4; k++) { const cx = -200 + k * 120, h = 240 + (k % 2) * 60; ctx.fillRect(cx - 12, -h, 24, h); ctx.fillRect(cx - 15, -h, 30, 8); }
    for (let k = 0; k < 4; k++) { const cx = -200 + k * 120, h = 240 + (k % 2) * 60; ttSmoke(ctx, t, cx, -h, o.smoke || dcM(T.haze, T.sky[2], 0.3), 0.1, 40 + k, 8, 70, 1.4); }
    ctx.restore();
}
// ---------------------------------------------------------------- a wooden fishing boat (side view), rocking
function dcBoat(ctx, x, y, s, t, T, o = {}) {
    const rock = Math.sin(t * 1.1 + x * 0.01) * 0.035 + (o.rock || 0), bob = Math.sin(t * 1.4 + x * 0.02) * 5;
    ctx.save(); ctx.translate(x, y + bob * s); ctx.rotate(rock); ctx.scale(s * (o.dir || 1), s);
    const wood = o.wood || dcM(T.wood, '#8a6a4a', 0.2), dk = shade(wood, 0.45), lt = tint(wood, 0.2);
    // reflection (flipped, broken by ripples)
    ctx.save(); ctx.scale(1, -0.55); ctx.globalAlpha = 0.28; ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(-40, 60, 320, 0); ctx.lineTo(380, -90); ctx.lineTo(-330, -70); ctx.closePath(); ctx.fill(); ctx.restore();
    // hull: a raked bow on the right, planks, a dark waterline
    const hull = () => { ctx.beginPath(); ctx.moveTo(-330, -70); ctx.lineTo(380, -110); ctx.quadraticCurveTo(340, -20, 300, 0); ctx.quadraticCurveTo(-40, 30, -300, 0); ctx.closePath(); };
    hull(); ctx.fillStyle = lg(ctx, 0, -110, 0, 10, [[0, lt], [0.5, wood], [1, dk]]); ctx.fill();
    ctx.save(); hull(); ctx.clip(); ctx.strokeStyle = col(dk, 0.6); ctx.lineWidth = 2.5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-340, -70 + k * 16); ctx.quadraticCurveTo(0, -80 + k * 18, 390, -110 + k * 18); ctx.stroke(); }
    ctx.fillStyle = col(T.ink, 0.5); ctx.fillRect(-400, -12, 800, 40); ttGrime(ctx, -340, -120, 720, 140, 0.35, 3, 0.6); ctx.restore();
    ctx.strokeStyle = col(T.ink, 0.8); ctx.lineWidth = 3; hull(); ctx.stroke();
    // gunwale highlight
    ctx.strokeStyle = col(T.key, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-330, -72); ctx.lineTo(380, -112); ctx.stroke();
    // a small cabin (the wheelhouse) and the mast with a furled sail
    if (o.cabin !== false) { ctx.fillStyle = lg(ctx, -150, 0, 0, 0, [[0, shade(wood, 0.15)], [1, shade(wood, 0.35)]]); ctx.fillRect(-170, -190, 150, 110); ctx.fillStyle = shade(T.roof, 0.1); ctx.fillRect(-184, -202, 178, 16);
        ctx.fillStyle = o.lit ? 'rgba(255,200,120,0.9)' : col(T.sky[2], 0.6); ctx.fillRect(-150, -170, 40, 30); ctx.fillRect(-90, -170, 40, 30); if (o.lit) glow(ctx, -100, -150, 120, '#ffb060', 0.4); }
    if (o.mast !== false) {
    ctx.strokeStyle = shade(wood, 0.5); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(80, -95); ctx.lineTo(70, -460); ctx.stroke();
    ctx.strokeStyle = col(T.ink, 0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(70, -450); ctx.lineTo(370, -110); ctx.moveTo(70, -450); ctx.lineTo(-320, -75); ctx.stroke();
    ctx.fillStyle = dcM('#c8b89a', T.haze, 0.3); ctx.beginPath(); ctx.moveTo(64, -420); ctx.quadraticCurveTo(30, -300, 60, -170); ctx.lineTo(80, -170); ctx.quadraticCurveTo(100, -300, 78, -420); ctx.closePath(); ctx.fill();
    // a flag at the masthead, fluttering
    const fl = Math.sin(t * 7 + x) * 6; ctx.fillStyle = o.flag || '#b8302a'; ctx.beginPath(); ctx.moveTo(70, -460); ctx.quadraticCurveTo(100, -462 + fl, 128, -455 + fl); ctx.lineTo(126, -430 + fl); ctx.quadraticCurveTo(100, -436 + fl, 70, -432); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- black pine, wind-bent
function dcPine(ctx, x, y, s, t, T, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); const c = o.col || dcM(T.ink, T.far, 0.25), sway = Math.sin(t * 0.9 + x) * 0.015;
    ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(30, -200, -60, -360, 40, -560); ctx.stroke();
    ctx.lineWidth = 14; for (const [bx, by, ex, ey] of [[10, -300, 200, -360], [-20, -420, -220, -470], [30, -500, 220, -600], [40, -560, -60, -700]]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2, by - 60, ex, ey); ctx.stroke(); }
    ctx.rotate(sway); const r = rngFrom(o.seed || 7);
    for (const [cx, cy, w] of [[200, -380, 130], [-220, -490, 140], [220, -620, 120], [-60, -720, 150], [60, -560, 110]]) { for (let q = 0; q < 3; q++) { const ox = (r() - 0.5) * 60, oy = (r() - 0.5) * 20;
        ctx.fillStyle = q === 0 ? c : col(mix(c, T.key, 0.08 * q)); ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy - q * 8, w * (1 - q * 0.2), 36 - q * 6, 0, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- a fisherman's house: tiled roof, plank walls, sliding doors
function dcRoofTile(c) { return ttTex('dcroof' + c, 64, 32, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { x.fillStyle = shade(c, 0.35); x.fillRect(k * 16, 0, 3, h); x.fillStyle = tint(c, 0.12); x.fillRect(k * 16 + 4, 0, 6, h); } x.fillStyle = shade(c, 0.5); x.fillRect(0, h - 4, w, 4); }); }
function dcHouse(ctx, x, y, w, h, T, t, o = {}) {
    const r = rngFrom(o.seed || 3), wall = o.wall || dcM(T.wall, '#2a1e18', 0.2), roof = o.roof || T.roof, rh = h * 0.55;
    ctx.save(); ctx.translate(x, y);
    // walls: vertical boards (charred cedar / weathered), a plaster band under the eaves
    ctx.fillStyle = wall; ctx.fillRect(-w / 2, -h, w, h); ttFillTile(ctx, ttPlankTile(wall, true), -w / 2, -h, w, h, 0.5);
    ctx.fillStyle = dcM('#c8b8a0', T.haze, 0.35); ctx.fillRect(-w / 2, -h, w, h * 0.16);
    // the sliding doors (amado / shoji): a lit one if o.lit
    const dw = w * 0.22; for (let k = 0; k < 2; k++) { const dx = -w / 2 + w * 0.18 + k * dw; ctx.fillStyle = o.lit && k === 0 ? 'rgba(255,214,150,0.92)' : shade(wall, 0.25); ctx.fillRect(dx, -h * 0.72, dw - 6, h * 0.72);
        ctx.strokeStyle = col(T.ink, 0.6); ctx.lineWidth = 2; for (let q = 1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(dx + q * (dw - 6) / 4, -h * 0.72); ctx.lineTo(dx + q * (dw - 6) / 4, 0); ctx.stroke(); } for (let q = 1; q < 6; q++) { ctx.beginPath(); ctx.moveTo(dx, -h * 0.72 + q * h * 0.12); ctx.lineTo(dx + dw - 6, -h * 0.72 + q * h * 0.12); ctx.stroke(); } }
    if (o.lit) { glow(ctx, -w / 2 + w * 0.18 + dw / 2, -h * 0.4, 240, '#ffb860', 0.45); ttPool(ctx, -w / 2 + w * 0.18 + dw / 2, 10, 140, 26, '#ffb060', 0.3); }
    // a noren curtain at the door
    if (o.noren) { const nx = w * 0.18; for (let k = 0; k < 3; k++) { const sw = Math.sin(t * 1.6 + k) * 5; ctx.fillStyle = k % 2 ? '#2a3a62' : '#243258'; ctx.beginPath(); ctx.moveTo(nx + k * 34, -h * 0.74); ctx.lineTo(nx + k * 34 + 32, -h * 0.74); ctx.lineTo(nx + k * 34 + 32 + sw, -h * 0.4); ctx.lineTo(nx + k * 34 + sw, -h * 0.4); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = 'rgba(240,236,226,0.85)'; ellipse(ctx, nx + 50, -h * 0.6, 14, 14); ctx.fill(); }
    // the eave's shadow and the tiled roof (hip-and-gable profile)
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-w / 2, -h, w, h * 0.12);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-w / 2 - 50, -h + 6); ctx.lineTo(-w / 2 + w * 0.12, -h - rh); ctx.lineTo(w / 2 - w * 0.12, -h - rh); ctx.lineTo(w / 2 + 50, -h + 6); ctx.quadraticCurveTo(0, -h - 14, -w / 2 - 50, -h + 6); ctx.closePath();
    ctx.fillStyle = roof; ctx.fill(); ctx.clip(); ttFillTile(ctx, dcRoofTile(roof), -w / 2 - 60, -h - rh, w + 120, rh + 10, 0.8);
    ctx.fillStyle = lg(ctx, 0, -h - rh, 0, -h, [[0, col(T.sky[2], 0.25)], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-w, -h - rh, w * 2, rh + 10); ctx.restore();
    ctx.fillStyle = shade(roof, 0.3); ctx.fillRect(-w / 2 + w * 0.1, -h - rh - 12, w * 0.8, 16); ctx.fillStyle = col(T.key, 0.25); ctx.fillRect(-w / 2 + w * 0.1, -h - rh - 12, w * 0.8, 4);
    // a chimney pipe with a thread of smoke (breakfast fires)
    if (o.smoke) { ctx.fillStyle = shade(roof, 0.4); ctx.fillRect(w * 0.25, -h - rh - 40, 16, 60); ttSmoke(ctx, t, w * 0.25 + 8, -h - rh - 40, dcM(T.haze, '#ffffff', 0.2), 0.18, o.seed || 3, 8, 70, 0.8); }
    ttGrime(ctx, -w / 2, -h, w, h, 0.3, o.seed || 3, 0.5);
    ctx.restore();
}
// ---------------------------------------------------------------- nets drying on bamboo racks (they sway in the wind)
function dcNetRack(ctx, x, y, w, h, t, T, o = {}) {
    ctx.save(); ctx.translate(x, y); const bam = dcM('#a89060', T.haze, 0.25);
    ctx.strokeStyle = bam; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const px of [0, w / 2, w]) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + 6, -h); ctx.stroke(); }
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-10, -h + 6); ctx.lineTo(w + 16, -h + 6); ctx.stroke();
    // the net: a drooping mesh, swaying, with cork floats along the top line
    const nc = o.col || dcM('#4a5a6a', T.haze, 0.2); ctx.strokeStyle = col(nc, 0.75); ctx.lineWidth = 1.4;
    const cols = Math.floor(w / 14), rows = Math.floor(h * 0.8 / 14);
    const P = (i, j) => { const u = i / cols, v = j / rows, sway = Math.sin(t * 1.3 + u * 3 + (o.seed || 0)) * 16 * v * v, sag = Math.sin(u * Math.PI) * 30 * v; return [u * w + sway, -h + 10 + v * h * 0.8 + sag - 20 * Math.sin(u * Math.PI * 2) * (1 - v)]; };
    for (let j = 0; j <= rows; j++) { ctx.beginPath(); for (let i = 0; i <= cols; i++) { const [px, py] = P(i, j); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    for (let i = 0; i <= cols; i++) { ctx.beginPath(); for (let j = 0; j <= rows; j++) { const [px, py] = P(i, j); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.fillStyle = dcM('#c87a3a', T.haze, 0.25); for (let i = 0; i <= cols; i += 3) { const [px, py] = P(i, 0); ellipse(ctx, px, py, 7, 5); ctx.fill(); }
    ctx.restore();
}
// glass fishing floats in rope nets, green and blue, catching the light
function dcFloats(ctx, x, y, s, T, n = 4) {
    const r = rngFrom(17); for (let k = 0; k < n; k++) { const fx = x + k * 74 * s + (r() - 0.5) * 20 * s, fy = y - (k % 2) * 30 * s, rr = (34 + r() * 14) * s, c = r() < 0.6 ? '#4a9a8a' : '#4a7aa8';
        ctx.fillStyle = rg(ctx, fx - rr * 0.3, fy - rr * 0.3, 2, rr, [[0, tint(c, 0.6)], [0.6, col(c, 0.85)], [1, shade(c, 0.4)]]); ellipse(ctx, fx, fy, rr, rr); ctx.fill();
        ctx.strokeStyle = 'rgba(70,56,40,0.75)'; ctx.lineWidth = 2 * s; for (let q = -2; q <= 2; q++) { ctx.beginPath(); ctx.ellipse(fx, fy, Math.abs(q) * rr * 0.3, rr, 0, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(fx, fy, rr, rr * 0.3, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = col(T.key, 0.8); ellipse(ctx, fx - rr * 0.35, fy - rr * 0.4, rr * 0.18, rr * 0.12, -0.6); ctx.fill(); }
}
// a hanging paper lantern (chochin), lit, swaying
function dcChochin(ctx, x, y, s, t, on = 1, o = {}) {
    const sw = Math.sin(t * 1.7 + x * 0.1) * 0.08; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
    ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -20); ctx.stroke();
    ctx.fillStyle = '#1a1210'; ctx.fillRect(-26, -22, 52, 10); ctx.fillRect(-26, 82, 52, 10);
    const f = 0.85 + 0.15 * fbm(t * 6, x), c = o.col || '#e04a2a';
    ctx.fillStyle = rg(ctx, -8, 30, 4, 60, [[0, `rgba(255,${200 + 30 * f | 0},140,${on})`], [0.7, col(c, 0.9)], [1, shade(c, 0.4)]]); ellipse(ctx, 0, 35, 40, 50); ctx.fill();
    ctx.strokeStyle = shadeA(c, 0.5, 0.6); ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(0, 35 + k * 13, 40 * Math.cos(k * 0.38), 4, 0, 0, TAU); ctx.stroke(); }
    ctx.restore(); if (on) { glow(ctx, x, y + 35 * s, 220 * s, '#ff9a50', 0.4 * on * f); }
}
// gulls wheeling
function dcGulls(ctx, t, x, y, n, s, T, seed = 5) {
    const r = rngFrom(seed); ctx.strokeStyle = col(dcM(T.ink, T.haze, 0.3), 0.85); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const ph = r() * TAU, rr = 60 + r() * 140, sp = 0.3 + r() * 0.3, gx = x + Math.cos(t * sp + ph) * rr * 1.6 + (r() - 0.5) * 300, gy = y + Math.sin(t * sp * 1.3 + ph) * rr * 0.3 + (r() - 0.5) * 120, f = Math.sin(t * 9 + k * 2) * 0.5, sz = (10 + r() * 10) * s;
        ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(gx - sz, gy - sz * (0.3 + f * 0.5)); ctx.quadraticCurveTo(gx - sz * 0.4, gy - sz * 0.5, gx, gy); ctx.quadraticCurveTo(gx + sz * 0.4, gy - sz * 0.5, gx + sz, gy - sz * (0.3 + f * 0.5)); ctx.stroke(); }
}
// ---------------------------------------------------------------- the dock: wet planks in perspective, puddles, rope, a basket
function dcPlankTile() { return ttTex('dcplank', 256, 512, (x, w, h) => { const r = rngFrom(41);
    for (let k = 0; k < 4; k++) { const c = mix('#6a5442', '#4a3a2e', r()); x.fillStyle = col(c); x.fillRect(k * 64 + 2, 0, 60, h);
        for (let q = 0; q < 40; q++) { x.strokeStyle = `rgba(30,20,14,${0.12 + r() * 0.2})`; x.lineWidth = 1 + r() * 1.5; const gx = k * 64 + 4 + r() * 56; x.beginPath(); x.moveTo(gx, 0); x.bezierCurveTo(gx + (r() - 0.5) * 8, h * 0.3, gx + (r() - 0.5) * 8, h * 0.6, gx + (r() - 0.5) * 6, h); x.stroke(); }
        x.fillStyle = 'rgba(20,14,10,0.9)'; x.fillRect(k * 64, 0, 3, h); for (const ny of [60 + r() * 40, 300 + r() * 60]) { x.fillStyle = '#2a2420'; x.fillRect(k * 64 + 14, ny, 5, 5); x.fillRect(k * 64 + 44, ny, 5, 5); } } }); }
// draws the deck surface as a perspective plane: horizon hz, near edge y1; light and puddles that mirror the sky
function dcDeck(ctx, t, T, hz, y0, y1, o = {}) {
    // planks run toward the vanishing point (vx, hz): each plank a quad between two rays; cross joints get closer with distance
    const vx = o.vx ?? 540, n = o.n ?? 26, pw = o.pw ?? 150, r = rngFrom(o.seed || 21), yB = y1 + 300, depth = y => (y - hz) / (yB - hz);
    for (let i = -n; i <= n; i++) { const xa = vx + i * pw, xb = vx + (i + 1) * pw, at = y => [vx + (xa - vx) * depth(y), vx + (xb - vx) * depth(y)];
        const c = mix('#7a6048', '#4a382a', r()), [a0, b0] = at(y0), [a1, b1] = at(yB);
        ctx.fillStyle = lg(ctx, 0, y0, 0, yB, [[0, col(mix(c, T.sky[2], 0.35))], [0.35, col(c)], [1, col(mix(c, '#000000', 0.25))]]); ctx.beginPath(); ctx.moveTo(a0, y0); ctx.lineTo(b0, y0); ctx.lineTo(b1, yB); ctx.lineTo(a1, yB); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(25,16,10,0.22)'; ctx.lineWidth = 1.5; for (let q = 0; q < 6; q++) { const u = r(); ctx.beginPath(); ctx.moveTo(lerp(a0, b0, u), y0); ctx.lineTo(lerp(a1, b1, u + (r() - 0.5) * 0.05), yB); ctx.stroke(); }
        // the knots and the worn, lighter middle of each board
        ctx.fillStyle = 'rgba(255,230,190,0.06)'; ctx.beginPath(); ctx.moveTo(lerp(a0, b0, 0.3), y0); ctx.lineTo(lerp(a0, b0, 0.7), y0); ctx.lineTo(lerp(a1, b1, 0.7), yB); ctx.lineTo(lerp(a1, b1, 0.3), yB); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.strokeStyle = 'rgba(14,9,6,0.85)'; ctx.lineWidth = Math.max(1, 6 * depth((y0 + yB) / 2)); ctx.beginPath(); ctx.moveTo(a0, y0); ctx.lineTo(a1, yB); ctx.stroke(); }
    // cross joints and nail pairs
    for (let k = 1; k < 14; k++) { const y = hz + (y0 - hz) * Math.pow(1.22, k); if (y > yB) break; ctx.strokeStyle = 'rgba(14,9,6,0.6)'; ctx.lineWidth = Math.max(1, 3 * depth(y)); ctx.beginPath(); ctx.moveTo(-800, y); ctx.lineTo(1900, y); ctx.stroke();
        for (let i = -n; i <= n; i++) { const x = vx + (i + 0.5) * pw * depth(y); ctx.fillStyle = 'rgba(30,26,24,0.8)'; ellipse(ctx, x - pw * 0.25 * depth(y), y + 6 * depth(y), 2.5 * depth(y) + 0.5, 1.6 * depth(y) + 0.4); ctx.fill(); ellipse(ctx, x + pw * 0.25 * depth(y), y + 6 * depth(y), 2.5 * depth(y) + 0.5, 1.6 * depth(y) + 0.4); ctx.fill(); } }
    // the wet sheen: the sky's glow lies on the boards, strongest toward the sun
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, o.sunX ?? 760, y0, 20, 900, [[0, col(T.sky[3], 0.55)], [0.5, col(T.sky[2], 0.15)], [1, col(T.sky[2], 0)]]); ctx.fillRect(-800, y0, 2700, yB - y0); ctx.restore();
    // puddles: bright mirrors of the sky, rippling
    for (let k = 0; k < (o.puddles ?? 6); k++) { const py = lerp(y0 + 30, y1 - 100, Math.pow(r(), 0.9)), px = vx + (r() - 0.5) * 1500 * depth(py), pw2 = (90 + r() * 200) * depth(py), ph = pw2 * 0.16;
        ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, pw2, ph, 0, 0, TAU); ctx.clip(); ctx.fillStyle = lg(ctx, 0, py - ph, 0, py + ph, [[0, T.sky[2]], [0.6, T.sky[3]], [1, T.sky[1]]]); ctx.globalAlpha = o.puddleA ?? 0.4; ctx.fillRect(px - pw2, py - ph, pw2 * 2, ph * 2);
        ctx.globalAlpha = 1; ctx.strokeStyle = col('#ffffff', 0.35); ctx.lineWidth = 1.5; for (let q = 0; q < 2; q++) { const rp = ((t * 0.6 + k * 0.37 + q * 0.5) % 1); ctx.globalAlpha = 1 - rp; ctx.beginPath(); ctx.ellipse(px + pw2 * 0.2, py, pw2 * rp, ph * rp, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
    // the near edge darkens (the dock in shadow under the camera)
    ctx.fillStyle = lg(ctx, 0, y0, 0, yB, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,0.15)'], [1, col(T.amb, 0.55)]]); ctx.fillRect(-800, y0, 2700, yB - y0);
}
// ---------------------------------------------------------------- the harbour at dawn (world: horizon at o.hz)
function dcDock(ctx, t, cam, o = {}) {
    const T = DC_TOD[o.tod || 'dawn'], hz = o.hz ?? 860, sunX = o.sunX ?? 780;
    L(ctx, cam, 0.06, () => dcSky(ctx, T, hz - 1300, hz, sunX, hz - 30, t));
    L(ctx, cam, 0.12, () => { dcIslands(ctx, hz - 6, T, 3, 3); if (o.factory !== false) dcFactoryFar(ctx, o.facX ?? 230, hz - 30, 0.5, t, T); });
    L(ctx, cam, 0.2, () => { dcSea(ctx, t, hz - 6, hz + 900, T, sunX); dcGulls(ctx, t, 600, hz - 340, 6, 1, T); });
    L(ctx, cam, 0.35, () => { dcBoat(ctx, 130, hz + 70, 0.42, t, T, { dir: 1 }); dcBoat(ctx, 900, hz + 60, 0.36, t + 2, T, { dir: -1, flag: '#e8e2d0' }); dcBoat(ctx, 560, hz + 100, 0.5, t + 4, T, { dir: -1, lit: true }); });
    // the village along the shore on the left, pines, lanterns
    L(ctx, cam, 0.55, () => { const by = hz + 170;
        ctx.fillStyle = dcM('#5a5a5a', T.haze, 0.35); ctx.fillRect(-800, by - 10, 1300, 60);   // the stone sea wall
        ttFillTile(ctx, ttStoneTile(dcM('#6a6660', T.haze, 0.3)), -800, by - 10, 1300, 60, 0.25);
        for (const [hx, w, h, lit, seed] of [[-560, 300, 190, 0, 3], [-260, 280, 210, 1, 5], [40, 260, 180, 0, 7], [300, 240, 170, 1, 9]]) dcHouse(ctx, hx, by - 10, w, h, T, t, { lit, seed, smoke: seed % 2, noren: lit });
        dcPine(ctx, -420, by - 10, 0.62, t, T, { seed: 3 }); dcPine(ctx, 470, by - 10, 0.5, t, T, { seed: 5, dir: -1 });
        for (const lxx of [-330, -60, 230]) dcChochin(ctx, lxx, by - 200, 0.8, t, 1); });
    L(ctx, cam, 0.8, () => { const by = hz + 340; dcNetRack(ctx, -500, by, 520, 300, t, T, { seed: 1 }); dcNetRack(ctx, 640, by + 20, 420, 280, t, T, { seed: 2, col: dcM('#6a4a3a', T.haze, 0.2) }); });
    // the dock in the foreground
    L(ctx, cam, 1, () => { dcDeck(ctx, t, T, hz, hz + 420, o.deckY ?? 1920, { vx: 540, puddles: 7, sunX });
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-800, hz + 412, 2700, 10);
        if (o.props !== false) { dcFloats(ctx, 780, hz + 520, 0.9, T, 4); dcRope(ctx, 150, hz + 600, 1.0, T); dcBasket(ctx, 880, hz + 660, 1, T, t); } });
}
function dcRope(ctx, x, y, s, T) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.45); for (let k = 0; k < 6; k++) { const r = 90 - k * 13; ctx.strokeStyle = k % 2 ? '#8a7650' : '#a88e60'; ctx.lineWidth = 14; ellipse(ctx, 0, -k * 6, r, r); ctx.stroke(); ctx.strokeStyle = 'rgba(40,30,20,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ellipse(ctx, 0, -k * 6, r, r); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); }
function dcBasket(ctx, x, y, s, T, t) {   // a bamboo fish basket with the morning's catch: small silver fish
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, 0, 6, 140, 0.5);
    ctx.fillStyle = '#a88a5a'; ctx.beginPath(); ctx.moveTo(-110, -90); ctx.lineTo(110, -90); ctx.lineTo(90, 0); ctx.lineTo(-90, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,30,0.6)'; ctx.lineWidth = 2; for (let k = -10; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(k * 11, -90); ctx.lineTo(k * 9, 0); ctx.stroke(); } for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-110 + k * 3.4, -90 + k * 15); ctx.lineTo(110 - k * 3.4, -90 + k * 15); ctx.stroke(); }
    const r = rngFrom(4); for (let k = 0; k < 9; k++) { const fx = -80 + r() * 160, fy = -92 - r() * 26, a = (r() - 0.5) * 1.2; dcFish(ctx, fx, fy, 0.5, a, 0); }
    ctx.restore();
}
// a small silver fish (aji / sardine), o.dead dull eyes
function dcFish(ctx, x, y, s, a, dead = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); const c = o.col || '#a8b4bc', gr = o.grilled;
    const body = () => { ctx.beginPath(); ctx.moveTo(-92, 0); ctx.bezierCurveTo(-60, -22, -10, -30, 40, -22); ctx.quadraticCurveTo(70, -16, 78, -2); ctx.quadraticCurveTo(72, 12, 40, 18); ctx.bezierCurveTo(-10, 26, -60, 20, -92, 0); ctx.closePath(); };
    // tail and fins
    ctx.fillStyle = gr ? '#4a3020' : shade(c, 0.2); ctx.beginPath(); ctx.moveTo(-88, 0); ctx.quadraticCurveTo(-110, -10, -126, -26); ctx.quadraticCurveTo(-116, 0, -126, 24); ctx.quadraticCurveTo(-110, 8, -88, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-20, -24); ctx.quadraticCurveTo(-4, -40, 14, -26); ctx.fill(); ctx.beginPath(); ctx.moveTo(-30, 20); ctx.quadraticCurveTo(-16, 32, 0, 21); ctx.fill();
    body(); ctx.fillStyle = lg(ctx, 0, -26, 0, 22, gr ? [[0, '#5a3a22'], [0.35, '#a87a4a'], [0.6, '#d8b88a'], [1, '#e8d8b8']] : [[0, shade(c, 0.4)], [0.45, c], [0.6, tint(c, 0.5)], [1, tint(c, 0.2)]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    if (gr) {   // grilled: charred diagonal bars, blistered skin, a gloss of fat, coarse salt
        ctx.strokeStyle = 'rgba(40,20,10,0.55)'; ctx.lineCap = 'round'; for (let k = 0; k < 6; k++) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-70 + k * 24, -26); ctx.lineTo(-58 + k * 24, 20); ctx.stroke(); }
        const r = rngFrom(17); for (let k = 0; k < 40; k++) { ctx.fillStyle = r() < 0.5 ? 'rgba(60,30,14,0.4)' : 'rgba(255,240,220,0.6)'; ellipse(ctx, -84 + r() * 160, -20 + r() * 36, 1 + r() * 2.5, 1 + r() * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,230,190,0.35)'; ellipse(ctx, -10, -12, 60, 5); ctx.fill();
    } else { ctx.fillStyle = 'rgba(30,40,50,0.25)'; for (let k = 0; k < 30; k++) { const px = -80 + (k % 10) * 15, py = -14 + Math.floor(k / 10) * 9; ctx.beginPath(); ctx.arc(px, py, 6, 0.2, Math.PI - 0.2); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -2); ctx.quadraticCurveTo(0, -8, 50, -4); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, -20); ctx.quadraticCurveTo(38, 0, 30, 16); ctx.stroke();   // the gill line
    ctx.restore(); body(); ctx.strokeStyle = 'rgba(30,24,20,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = dead ? (gr ? '#e8e0d0' : '#9aa0a0') : '#f0e8c0'; ellipse(ctx, 52, -5, 7, 7); ctx.fill(); ctx.fillStyle = gr ? 'rgba(80,70,60,0.8)' : '#101010'; ellipse(ctx, 53, -5, 3.5, 3.5); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- the family room at night (world: floor line o.floor)
function dcTatamiTile() { return ttTex('dctatami', 256, 256, (x, w, h) => { x.fillStyle = '#b8a670'; x.fillRect(0, 0, w, h); const r = rngFrom(3); for (let k = 0; k < h; k += 3) { x.fillStyle = `rgba(${90 + r() * 30},${80 + r() * 20},40,${0.25 + r() * 0.2})`; x.fillRect(0, k, w, 1.5); } for (let k = 0; k < 300; k++) { x.fillStyle = 'rgba(255,240,190,0.15)'; x.fillRect(r() * w, r() * h, 6 + r() * 10, 1); } }); }
function dcHome(ctx, t, cam, o = {}) {
    const fl = o.floor ?? 1180, lampX = o.lampX ?? 540, lampY = o.lampY ?? 260, k = 1 + 0.03 * Math.sin(t * 13) * (o.flicker || 0);
    L(ctx, cam, 0.85, () => {
        // back wall: plaster between posts, a shoji window with the blue night behind it, the tokonoma alcove, beams
        ctx.fillStyle = lg(ctx, 0, -200, 0, fl, [[0, '#3a2a20'], [0.5, '#6a5440'], [1, '#4a3828']]); ctx.fillRect(-600, -400, 2300, fl + 400);
        ttGrime(ctx, -600, -400, 2300, fl + 400, 0.35, 7, 0.6);
        // shoji (left): paper glowing cold blue from the moonlit night, the lattice dark
        const sx = -220, sw = 520, sy = 300, sh = fl - 300 - 40;
        ctx.fillStyle = lg(ctx, sx, sy, sx + sw, sy + sh, [[0, '#5a6a8a'], [1, '#3a4260']]); ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = 'rgba(20,26,40,0.35)'; ctx.beginPath(); ctx.moveTo(sx + 300, sy); ctx.bezierCurveTo(sx + 330, sy + 200, sx + 260, sy + 300, sx + 360, sy + sh); ctx.lineTo(sx + 400, sy + sh); ctx.bezierCurveTo(sx + 300, sy + 300, sx + 380, sy + 200, sx + 340, sy); ctx.fill();   // a pine's shadow on the paper
        ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 6; for (let q = 0; q <= 6; q++) { ctx.beginPath(); ctx.moveTo(sx + q * sw / 6, sy); ctx.lineTo(sx + q * sw / 6, sy + sh); ctx.stroke(); } for (let q = 0; q <= 8; q++) { ctx.beginPath(); ctx.moveTo(sx, sy + q * sh / 8); ctx.lineTo(sx + sw, sy + q * sh / 8); ctx.stroke(); }
        // tokonoma (right): an alcove with a hanging scroll (an ink landscape) and a vase
        const tx = 720, tw = 380; ctx.fillStyle = '#2a1e16'; ctx.fillRect(tx, 200, tw, fl - 200); ctx.fillStyle = lg(ctx, tx, 0, tx + tw, 0, [[0, '#4a3a2a'], [1, '#5a4636']]); ctx.fillRect(tx + 16, 216, tw - 32, fl - 230);
        ctx.fillStyle = '#d8ccb0'; ctx.fillRect(tx + 130, 300, 120, 440); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(tx + 122, 290, 136, 14); ctx.fillRect(tx + 122, 738, 136, 14);
        ctx.fillStyle = 'rgba(40,40,40,0.5)'; ctx.beginPath(); ctx.moveTo(tx + 140, 600); ctx.quadraticCurveTo(tx + 170, 460, tx + 200, 560); ctx.quadraticCurveTo(tx + 220, 480, tx + 240, 600); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(40,40,40,0.3)'; ellipse(ctx, tx + 210, 380, 14, 14); ctx.fill();
        ctx.fillStyle = '#3a2a1e'; ctx.fillRect(tx + 16, fl - 70, tw - 32, 30); ctx.fillStyle = '#6a5a7a'; ctx.beginPath(); ctx.ellipse(tx + 190, fl - 100, 26, 34, 0, 0, TAU); ctx.fill();
        // the household altar shelf with a framed photograph and an incense thread
        ctx.fillStyle = '#1e140e'; ctx.fillRect(360, 360, 260, 200); ctx.fillStyle = '#3a2618'; ctx.fillRect(370, 370, 240, 180); ctx.fillStyle = '#c8a860'; ctx.fillRect(470, 420, 44, 56); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(476, 426, 32, 44);
        ttSmoke(ctx, t, 430, 520, '#a8a0a0', 0.12, 9, 6, 40, 0.4);
        // posts and beams
        for (const px of [-240, 320, 700, 1100]) ttBeam(ctx, px, -400, 34, fl + 400, '#3a2618', 0.4, px | 0);
        ttBeam(ctx, -600, 160, 2300, 40, '#3a2618', 0.5, 3); ttBeam(ctx, -600, fl - 40, 2300, 24, '#2a1a10', 0.3, 5);
    });
    // tatami floor in perspective
    L(ctx, cam, 1, () => { const vx = 540, y0 = fl, y1 = 2400;
        ctx.save(); ctx.beginPath(); ctx.rect(-600, y0, 2300, y1 - y0); ctx.clip(); ctx.fillStyle = '#9a8a5a'; ctx.fillRect(-600, y0, 2300, y1 - y0);
        for (let i = 0; i < 6; i++) { const ya = lerp(y0, y1, Math.pow(i / 6, 1.7)), yb = lerp(y0, y1, Math.pow((i + 1) / 6, 1.7)); ctx.save(); ctx.beginPath(); ctx.rect(-600, ya, 2300, yb - ya); ctx.clip(); ctx.translate(vx, ya); const sc = 0.6 + i * 0.5; ctx.scale(sc, (yb - ya) / 256); ctx.drawImage(dcTatamiTile(), -1000, 0, 2000, 256); ctx.restore();
            ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 8 + i * 3; ctx.beginPath(); ctx.moveTo(-600, ya); ctx.lineTo(1700, ya); ctx.stroke(); }
        for (const fx of [-1.2, -0.4, 0.4, 1.2]) { ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(vx + fx * 300, y0); ctx.lineTo(vx + fx * 1400, y1); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0.55)']]); ctx.fillRect(-600, y0, 2300, y1 - y0); });
    // the lamp: an enamel shade on a cord, a warm pool on the table; the room falls into darkness at the edges
    L(ctx, cam, 1, () => { ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lampX, -400); ctx.lineTo(lampX, lampY - 50); ctx.stroke();
        ctx.fillStyle = lg(ctx, lampX - 110, 0, lampX + 110, 0, [[0, '#4a5a4a'], [0.5, '#8a9a7a'], [1, '#3a4a3a']]); ctx.beginPath(); ctx.moveTo(lampX - 24, lampY - 50); ctx.lineTo(lampX + 24, lampY - 50); ctx.lineTo(lampX + 110, lampY + 10); ctx.lineTo(lampX - 110, lampY + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff4d0'; ellipse(ctx, lampX, lampY + 12, 30, 14); ctx.fill(); glow(ctx, lampX, lampY + 30, 900 * k, '#ffb860', 0.4); glow(ctx, lampX, lampY + 20, 120, '#fff0c0', 0.7); });
    vignette(ctx, 0.0);
}
// the round low table with supper. x,y: centre of the table top (front edge at y + 60*s)
function dcChabudai(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#2a1a10'; for (const lx of [-300, 300]) ctx.fillRect(lx - 18, 20, 36, 160);
    ctx.fillStyle = lg(ctx, 0, -90, 0, 70, [[0, '#7a4a2a'], [1, '#4a2a18']]); ellipse(ctx, 0, 0, 470, 110); ctx.fill();
    ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.ellipse(0, 0, 470, 110, 0, 0, Math.PI); ctx.lineTo(-470, 22); ctx.ellipse(0, 22, 470, 110, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.save(); ellipse(ctx, 0, 0, 468, 108); ctx.clip(); const gr_ = rngFrom(5); ctx.lineWidth = 2; for (let k = 0; k < 60; k++) { const yy = -110 + k * 3.7 + gr_() * 2; ctx.strokeStyle = `rgba(${gr_() < 0.5 ? '40,20,10' : '160,110,70'},${0.12 + gr_() * 0.15})`; ctx.beginPath(); ctx.moveTo(-480, yy); ctx.bezierCurveTo(-200, yy + (gr_() - 0.5) * 10, 200, yy + (gr_() - 0.5) * 10, 480, yy); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, -40, -40, 10, 340, [[0, 'rgba(255,210,150,0.35)'], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(-480, -120, 960, 240); ctx.restore();
    // dishes: rice bowls, miso soup (steam), the grilled fish on a long plate, pickles, the teapot
    const bowl = (bx, by, c, fill) => { ctx.fillStyle = shade(c, 0.3); ctx.beginPath(); ctx.ellipse(bx, by, 52, 16, 0, 0, Math.PI); ctx.lineTo(bx - 30, by + 40); ctx.quadraticCurveTo(bx, by + 50, bx + 30, by + 40); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(bx, by, 52, 16, 0, Math.PI, 0); ctx.ellipse(bx, by, 52, 16, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = fill; ellipse(ctx, bx, by + 1, 44, 12); ctx.fill(); };
    for (const [bx, by] of o.rice || [[-260, -30], [250, -40], [0, -70]]) bowl(bx, by, '#d8d4c8', '#f4f0e6');
    for (const [bx, by] of o.soup || [[-160, 20], [150, 16]]) { bowl(bx, by, '#3a1a14', '#8a6a3a'); ttSmoke(ctx, t, bx, by - 10, '#ffffff', 0.12, bx | 0, 6, 30, 0.3); }
    // the plate of grilled fish: this is what is poisoning them
    ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.roundRect(-150, 40, 300, 60, 16); ctx.fill(); ctx.strokeStyle = '#4a6a9a'; ctx.lineWidth = 4; ctx.stroke();
    dcFish(ctx, 4, 66, 1.0, 0.03, 1, { grilled: true }); ctx.fillStyle = '#f0f0e0'; ellipse(ctx, 110, 80, 16, 6); ctx.fill(); ctx.fillStyle = '#e8e0c0'; ellipse(ctx, 112, 78, 12, 3); ctx.fill();
    ctx.fillStyle = '#e8c84a'; ellipse(ctx, 330, 50, 30, 12); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- the hospital ward, 1956 (world: floor o.floor)
function dcWard(ctx, t, cam, o = {}) {
    const fl = o.floor ?? 1250, day = o.day ?? 1;
    L(ctx, cam, 0.8, () => {
        // walls: cream plaster above, a green-painted dado below, a dark skirting
        ctx.fillStyle = lg(ctx, 0, -300, 0, fl, [[0, '#a8a490'], [0.6, '#d8d2bc'], [1, '#c8c0a8']]); ctx.fillRect(-600, -400, 2300, fl + 400);
        ttGrime(ctx, -600, -400, 2300, fl + 400, 0.28, 11, 0.7); ttCracks(ctx, 900, 200, 4, 120, 3);
        ctx.fillStyle = lg(ctx, 0, fl - 420, 0, fl, [[0, '#5a7a68'], [1, '#3a5244']]); ctx.fillRect(-600, fl - 420, 2300, 420); ttGrime(ctx, -600, fl - 420, 2300, 420, 0.3, 4, 0.5);
        ctx.fillStyle = '#2a3a30'; ctx.fillRect(-600, fl - 426, 2300, 10); ctx.fillStyle = '#2a1e16'; ctx.fillRect(-600, fl - 30, 2300, 30);
        // the tall wooden window: frosted lower panes, sky in the upper, daylight shafts falling across the room
        const wx = o.winX ?? 80, ww = 420, wy = 120, wh = 820;
        ctx.fillStyle = '#5a4630'; ctx.fillRect(wx - 20, wy - 20, ww + 40, wh + 40);
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh * 0.5, [[0, '#c8dcec'], [1, '#e8f0f0']]); ctx.fillRect(wx, wy, ww, wh * 0.5);
        ctx.fillStyle = '#e4e6e0'; ctx.fillRect(wx, wy + wh * 0.5, ww, wh * 0.5); ctx.fillStyle = 'rgba(200,205,200,0.5)'; for (let k = 0; k < 60; k++) ctx.fillRect(wx + hash(k) * ww, wy + wh * 0.5 + hash(k + 50) * wh * 0.5, 3, 3);
        ctx.fillStyle = 'rgba(90,110,90,0.4)'; ctx.beginPath(); ctx.ellipse(wx + 300, wy + 160, 140, 90, 0.3, 0, TAU); ctx.fill();   // a tree outside
        ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 14; for (let q = 1; q < 3; q++) { ctx.beginPath(); ctx.moveTo(wx + q * ww / 3, wy); ctx.lineTo(wx + q * ww / 3, wy + wh); ctx.stroke(); } for (let q = 1; q < 6; q++) { ctx.beginPath(); ctx.moveTo(wx, wy + q * wh / 6); ctx.lineTo(wx + ww, wy + q * wh / 6); ctx.stroke(); }
        glow(ctx, wx + ww / 2, wy + wh * 0.3, 700, '#fff4e0', 0.35 * day);
        // a glass-fronted medicine cabinet, bottles, a clock, a chart on a nail
        const cx = o.cabX ?? 780; ctx.fillStyle = '#e6e2d6'; ctx.fillRect(cx, 360, 260, 520); ctx.strokeStyle = '#8a867a'; ctx.lineWidth = 6; ctx.strokeRect(cx, 360, 260, 520);
        ctx.fillStyle = 'rgba(160,190,200,0.35)'; ctx.fillRect(cx + 16, 376, 228, 300); for (let sh = 0; sh < 3; sh++) { ctx.fillStyle = '#b8b4a8'; ctx.fillRect(cx + 16, 470 + sh * 100, 228, 6);
            for (let b = 0; b < 6; b++) { const bc = ['#7a4a2a', '#4a6a7a', '#c8c0a0', '#3a5a3a'][(b + sh) % 4]; ctx.fillStyle = bc; ctx.fillRect(cx + 26 + b * 36, 470 + sh * 100 - 50 + (b % 2) * 10, 24, 50 - (b % 2) * 10); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(cx + 29 + b * 36, 470 + sh * 100 - 46 + (b % 2) * 10, 4, 30); } }
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(cx + 30, 376); ctx.lineTo(cx + 90, 376); ctx.lineTo(cx + 40, 676); ctx.lineTo(cx + 16, 676); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4f0e6'; ellipse(ctx, 640, 230, 54, 54); ctx.fill(); ctx.strokeStyle = '#3a3026'; ctx.lineWidth = 6; ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(640, 230); ctx.lineTo(640 + Math.sin(t * 0.02 + 2) * 36, 230 - Math.cos(t * 0.02 + 2) * 36); ctx.moveTo(640, 230); ctx.lineTo(640 + Math.sin(t * 0.1) * 26, 230 - Math.cos(t * 0.1) * 26); ctx.stroke();
    });
    // floor: varnished boards in perspective, the window's light lying on them
    L(ctx, cam, 1, () => { const y0 = fl, y1 = 2400; ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, '#6a4a30'], [1, '#3a2618']]); ctx.fillRect(-600, y0, 2300, y1 - y0);
        ctx.strokeStyle = 'rgba(30,18,10,0.5)'; ctx.lineWidth = 3; for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, y0); ctx.lineTo(540 + k * 260, y1); ctx.stroke(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,240,210,${0.25 * day})`; ctx.beginPath(); ctx.moveTo(o.winX ?? 80, y0); ctx.lineTo((o.winX ?? 80) + 420, y0); ctx.lineTo((o.winX ?? 80) + 900, y1); ctx.lineTo((o.winX ?? 80) + 200, y1); ctx.closePath(); ctx.fill(); ctx.restore(); });
    // the daylight shafts through the room's air, dust motes
    L(ctx, cam, 1.05, () => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const wx = o.winX ?? 80; ctx.fillStyle = lg(ctx, wx, 120, wx + 800, 1400, [[0, `rgba(255,244,220,${0.22 * day})`], [1, 'rgba(255,244,220,0)']]);
        ctx.beginPath(); ctx.moveTo(wx, 120); ctx.lineTo(wx + 420, 120); ctx.lineTo(wx + 1100, 1500); ctx.lineTo(wx + 300, 1700); ctx.closePath(); ctx.fill(); ctx.restore(); ttMotes(ctx, t, wx, 200, 900, 1300, 70, '#fff0d8', 0.5 * day, 7); });
}
// an iron hospital bed (3/4 view): white enamel head and foot rails, mattress, sheet, a grey blanket
function dcBed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    contactShadow(ctx, 0, 10, 520, 0.5);
    const en = '#e8e6de', end = '#9a988e'; ctx.strokeStyle = en; ctx.lineWidth = 16; ctx.lineCap = 'round';
    // legs and the frame
    for (const lx of [-460, 440]) { ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, -300); ctx.stroke(); }
    ctx.strokeStyle = end; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-460, -210); ctx.lineTo(440, -210); ctx.stroke();
    // head rail (left, tall) with vertical bars
    ctx.strokeStyle = en; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-460, -300); ctx.lineTo(-460, -620); ctx.quadraticCurveTo(-400, -660, -340, -620); ctx.lineTo(-340, -300); ctx.stroke();
    ctx.lineWidth = 6; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-460 + k * 30, -600); ctx.lineTo(-460 + k * 30, -300); ctx.stroke(); }
    // mattress, sheet, blanket folds
    ctx.fillStyle = lg(ctx, 0, -330, 0, -220, [[0, '#f4f2ec'], [1, '#bcb8ae']]); ctx.beginPath(); ctx.roundRect(-440, -340, 900, 120, 24); ctx.fill();
    if (o.blanket !== false) { ctx.fillStyle = lg(ctx, 0, -360, 0, -200, [[0, '#8a8a84'], [1, '#5a5a56']]); ctx.beginPath(); ctx.moveTo(-120, -350); ctx.quadraticCurveTo(160, -380, 470, -350); ctx.lineTo(480, -200); ctx.quadraticCurveTo(160, -190, -120, -200); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(40,40,40,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-80 + k * 110, -350); ctx.quadraticCurveTo(-60 + k * 110, -280, -100 + k * 110, -200); ctx.stroke(); }
        ctx.fillStyle = '#ece8de'; ctx.fillRect(-130, -356, 40, 156); }
    ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.ellipse(-360, -350, 90, 40, -0.1, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(120,118,110,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
}
function dcScreen(ctx, x, y, s, t, o = {}) {   // a folding cloth screen on a wooden frame, three panels
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = 220, h = 760;
    for (let k = 0; k < 3; k++) { const px = -330 + k * w, skew = (k % 2 ? 1 : -1) * 30; ctx.fillStyle = k % 2 ? '#e4e0d4' : '#d0ccc0'; ctx.beginPath(); ctx.moveTo(px, -h); ctx.lineTo(px + w, -h + skew); ctx.lineTo(px + w, skew); ctx.lineTo(px, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#6a5038'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = 'rgba(120,110,100,0.25)'; ctx.lineWidth = 3; for (let q = 1; q < 5; q++) { ctx.beginPath(); ctx.moveTo(px + q * w / 5, -h + skew * q / 5); ctx.quadraticCurveTo(px + q * w / 5 + 6, -h / 2, px + q * w / 5, skew * q / 5); ctx.stroke(); } }
    ctx.restore();
}
function dcBasin(ctx, x, y, s) {   // an enamel basin on an iron stand
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-40, -300); ctx.moveTo(60, 0); ctx.lineTo(40, -300); ctx.moveTo(0, 0); ctx.lineTo(0, -300); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -300, 80, 18, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f2f0ea'; ctx.beginPath(); ctx.ellipse(0, -310, 100, 24, 0, 0, Math.PI); ctx.lineTo(-70, -270); ctx.quadraticCurveTo(0, -250, 70, -270); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a4a7a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -310, 100, 24, 0, 0, TAU); ctx.stroke(); ctx.restore();
}
