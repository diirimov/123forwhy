// ============================================================================
// TETANUS · production environments (replace the pre-production sets of tt_sets.js, which stay for the sheets).
// The user's note: "the current environments are too clean and empty". Every set here is lived-in: grime and soot
// overlays, worn timber, clutter seeded per prop, light that comes from somewhere (fire, door, window, candle,
// moon) and falls on things, moving air (smoke, dust, embers), and a foreground layer.
//
//   ttForgeW   the smithy (variants: day | cold | memory). A wide world (x -700..1800) that shots frame with cameras
//   ttStreetW  the village street at dusk: jettied houses, signs, a well, a cart, laundry, villagers, mud and ruts
//   ttHomeW    the family room: hearth with a pot, beams with herbs, dresser, window, the table with supper
//   ttRoomW    the sickroom under the roof: sloped beams, stained plaster, the bed, nightstand, moon window, candle
// ============================================================================
'use strict';
const ttD = (c, k, a = 1) => col(mix(c, '#000000', k), a);       // darker colour with alpha (shade() returns rgba, so it cannot be fed back to col)
const ttLt = (c, k, a = 1) => col(mix(c, '#ffffff', k), a);
const ttM = (c1, c2, k, a = 1) => col(mix(c1, c2, k), a);
// ---------------------------------------------------------------- grime, soot and noise (tiles made once)
function ttBlotchTile(seed = 1) {
    return ttTex('blotch' + seed, 512, 512, (x, w, h) => {
        const r = rngFrom(seed * 7 + 3);
        for (let k = 0; k < 140; k++) { const px = r() * w, py = r() * h, rr = 10 + Math.pow(r(), 2) * 120, a = 0.05 + r() * 0.14;
            for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); } }
        for (let k = 0; k < 2600; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.16})`; x.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); }
        for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(255,240,220,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    });
}
function ttGrime(ctx, x, y, w, h, a = 1, seed = 1, sc = 1) { ctx.save(); ctx.globalAlpha = a; ttFillTile(ctx, ttBlotchTile(seed), x, y, w, h, sc, x * 0.37, y * 0.21); ctx.restore(); }
// a soot plume above a heat source: dark, rising, soft
function ttSoot(ctx, x, y, w, h, a = 0.7) { ctx.save(); ctx.translate(x, y); ctx.scale(w / 200, h / 400);
    ctx.fillStyle = rg(ctx, 0, 0, 10, 220, [[0, `rgba(8,5,3,${a})`], [0.6, `rgba(8,5,3,${a * 0.5})`], [1, 'rgba(8,5,3,0)']], 0, -60); ctx.beginPath(); ctx.ellipse(0, -140, 200, 300, 0, 0, TAU); ctx.fill(); ctx.restore(); }
// cracks in plaster / stone
function ttCracks(ctx, x, y, n, len, seed, c = 'rgba(20,12,8,0.45)') { const r = rngFrom(seed); ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { let px = x + (r() - 0.5) * len, py = y + (r() - 0.5) * len * 0.6, a = r() * TAU; ctx.lineWidth = 1.2 + r() * 1.6; ctx.beginPath(); ctx.moveTo(px, py);
        for (let s = 0; s < 6; s++) { a += (r() - 0.5) * 1.2; px += Math.cos(a) * len * 0.09; py += Math.sin(a) * len * 0.09; ctx.lineTo(px, py); if (r() < 0.25) { ctx.moveTo(px, py); } } ctx.stroke(); } }
// floating dust in a light beam (screen-blended specks drifting slowly)
function ttMotes(ctx, t, x, y, w, h, n = 60, c = '#ffe8c0', a = 0.6, seed = 1) { const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const px = x + ((r() * w + t * (4 + r() * 10) + Math.sin(t * 0.5 + i) * 18) % w + w) % w, py = y + ((r() * h - t * (2 + r() * 6)) % h + h) % h, s = 0.8 + r() * 2.2, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + i);
        ctx.fillStyle = col(c, a * tw * (0.3 + r() * 0.7)); ctx.beginPath(); ctx.arc(px, py, s, 0, TAU); ctx.fill(); } ctx.restore(); }
// rising curling smoke (puffs that expand and fade), from a point
function ttSmoke(ctx, t, x, y, c = '#6a5a50', a = 0.25, seed = 1, n = 9, rise = 220, spread = 1) { const r = rngFrom(seed);
    for (let i = 0; i < n; i++) { const ph = ((t * (0.12 + r() * 0.06) + i / n) % 1), px = x + Math.sin(ph * 5 + i + t * 0.4) * 50 * ph * spread + (r() - 0.5) * 30, py = y - ph * rise * 4, rr = (30 + 140 * ph) * spread;
        ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, col(c, a * Math.sin(ph * Math.PI))], [1, col(c, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); } }
// warm light falling on a surface (additive pool)
function ttPool(ctx, x, y, rx, ry, c, a) { if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.fillStyle = rg(ctx, 0, 0, 1, rx, [[0, col(c, a)], [0.5, col(c, a * 0.4)], [1, col(c, 0)]]); ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); }
// a timber beam with grain, chamfer highlight and wear
function ttBeam(ctx, x, y, w, h, c = '#3a2414', lit = 0.3, seed = 1, vertical = null) {
    const v = vertical ?? h > w, r = rngFrom(seed);
    ctx.fillStyle = v ? lg(ctx, x, 0, x + w, 0, [[0, ttD(c, 0.45)], [0.25, ttLt(c, 0.08 * lit)], [0.7, c], [1, ttD(c, 0.5)]]) : lg(ctx, 0, y, 0, y + h, [[0, ttLt(c, 0.12 * lit)], [0.3, c], [1, ttD(c, 0.55)]]);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = ttD(c, 0.6, 0.45); ctx.lineWidth = 1.4;
    for (let k = 0; k < (v ? w : h) / 7; k++) { ctx.beginPath(); if (v) { const gx = x + 3 + r() * (w - 6); ctx.moveTo(gx, y); for (let yy = y; yy < y + h; yy += 40) ctx.lineTo(gx + Math.sin(yy * 0.013 + k) * 3, yy); } else { const gy = y + 3 + r() * (h - 6); ctx.moveTo(x, gy); for (let xx = x; xx < x + w; xx += 40) ctx.lineTo(xx, gy + Math.sin(xx * 0.011 + k) * 3); } ctx.stroke(); }
    for (let k = 0; k < (v ? h : w) / 160; k++) { ctx.fillStyle = ttD(c, 0.7, 0.7); const kx = v ? x + w * (0.3 + r() * 0.4) : x + r() * w, ky = v ? y + r() * h : y + h * (0.3 + r() * 0.4); ellipse(ctx, kx, ky, v ? 5 : 9, v ? 9 : 5); ctx.fill(); }   // knots
    ctx.fillStyle = ttLt(c, 0.25, 0.18 * lit); if (v) ctx.fillRect(x + 2, y, 3, h); else ctx.fillRect(x, y + 2, w, 3);
}
// ---------------------------------------------------------------- props
function ttBarrel(ctx, x, y, s, c = '#5a3a22', lx = -0.5, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = lg(ctx, -60, 0, 60, 0, lx < 0 ? [[0, ttLt(c, 0.12)], [0.35, c], [1, ttD(c, 0.65)]] : [[0, ttD(c, 0.65)], [0.65, c], [1, ttLt(c, 0.12)]]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-52, -150); ctx.quadraticCurveTo(-66, -75, -52, 0); ctx.lineTo(52, 0); ctx.quadraticCurveTo(66, -75, 52, -150); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ttD(c, 0.6, 0.5); ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 15, -150); ctx.quadraticCurveTo(k * 19, -75, k * 15, 0); ctx.stroke(); }
    ctx.strokeStyle = '#26221e'; ctx.lineWidth = 7; for (const yy of [-132, -96, -54, -18]) { const ww = 52 + 12 * Math.sin((yy + 150) / 150 * Math.PI); ctx.beginPath(); ctx.moveTo(-ww, yy); ctx.quadraticCurveTo(0, yy + 6, ww, yy); ctx.stroke(); }
    ctx.fillStyle = o.top || ttD(c, 0.35); ellipse(ctx, 0, -150, 52, 11); ctx.fill(); ctx.strokeStyle = '#26221e'; ctx.lineWidth = 4; ctx.stroke();
    if (o.water) { ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#0a0e14'], [0.5, '#1a2430'], [1, '#080a0e']]); ellipse(ctx, 0, -148, 46, 8); ctx.fill(); ctx.fillStyle = col(o.water, 0.5); ellipse(ctx, -12, -149, 22, 3); ctx.fill(); }
    ctx.restore();
}
function ttBucket(ctx, x, y, s, lx = -0.5) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#3a2a1c'], [0.4, '#6a4a2e'], [1, '#22160c']]); ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(40, -70); ctx.lineTo(32, 0); ctx.lineTo(-32, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 5; for (const yy of [-58, -12]) { ctx.beginPath(); ctx.moveTo(-39 + (yy + 70) * 0.1, yy); ctx.lineTo(39 - (yy + 70) * 0.1, yy); ctx.stroke(); }
    ctx.strokeStyle = '#1a1614'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-38, -66); ctx.quadraticCurveTo(0, -130, 38, -66); ctx.stroke(); ctx.fillStyle = '#16120e'; ellipse(ctx, 0, -70, 40, 7); ctx.fill(); ctx.restore(); }
function ttSack(ctx, x, y, s, c = '#8a7656', seed = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = rngFrom(seed);
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, ttD(c, 0.45)], [0.45, c], [1, ttD(c, 0.6)]]); ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-74, -70, -40, -110); ctx.quadraticCurveTo(-10, -140, 4, -130); ctx.quadraticCurveTo(22, -150, 40, -112); ctx.quadraticCurveTo(76, -70, 60, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ttD(c, 0.6, 0.45); ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const x0 = -40 + r() * 80; ctx.beginPath(); ctx.moveTo(x0, -110 + r() * 20); ctx.quadraticCurveTo(x0 + 10, -60, x0 + (r() - 0.5) * 20, -6); ctx.stroke(); }
    ctx.strokeStyle = ttD(c, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -126); ctx.lineTo(18, -128); ctx.stroke(); ctx.restore(); }
function ttCrate(ctx, x, y, w, h, c = '#5a4028', seed = 1) { ctx.fillStyle = c; ctx.fillRect(x, y - h, w, h); const r = rngFrom(seed);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = ttD(c, r() * 0.25); ctx.fillRect(x + 2, y - h + k * h / 4 + 2, w - 4, h / 4 - 3); }
    ctx.strokeStyle = ttD(c, 0.5); ctx.lineWidth = 6; ctx.strokeRect(x + 3, y - h + 3, w - 6, h - 6); ctx.beginPath(); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x + w - 3, y - h + 3); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + w * 0.7, y - h, w * 0.3, h); }
// a stack of iron bar stock leaning on the wall
function ttRods(ctx, x, y, n, len, seed = 1, warm = 0.3) { const r = rngFrom(seed); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const bx = x + k * 9 + r() * 6, tx = bx + 40 + r() * 50, lw = 5 + r() * 6;
        ctx.strokeStyle = `rgb(${38 + r() * 20 | 0},${34 + r() * 16 | 0},${32 + r() * 14 | 0})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(tx, y - len * (0.75 + r() * 0.25)); ctx.stroke();
        ctx.strokeStyle = `rgba(255,${180 + r() * 40 | 0},140,${0.12 + warm * 0.2})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - lw * 0.3, y); ctx.lineTo(tx - lw * 0.3, y - len * 0.8); ctx.stroke(); } }
// hanging tools on a rack: tongs, hammers, punches, fullers, a rasp; swing a hair
function ttRack(ctx, x, y, w, t, seed = 3, lx = -0.6, warm = 0.4) {
    ttBeam(ctx, x - 12, y - 10, w + 24, 22, '#3a2414', 0.6, seed);
    const r = rngFrom(seed * 13); let xx = x + 18;
    while (xx < x + w - 14) { const kind = Math.floor(r() * 6), sw = Math.sin(t * 0.8 + xx * 0.1) * 0.015, L_ = 130 + r() * 110;
        ctx.save(); ctx.translate(xx, y + 8); ctx.rotate(sw + (r() - 0.5) * 0.08); ctx.lineCap = 'round';
        const iron = `rgb(${34 + r() * 18 | 0},${32 + r() * 14 | 0},${30 + r() * 12 | 0})`, hi = `rgba(255,190,130,${0.2 * warm + 0.08})`;
        if (kind <= 1) { ctx.strokeStyle = iron; ctx.lineWidth = 6; for (const o of [-1, 1]) { ctx.beginPath(); ctx.moveTo(o * 3, 0); ctx.quadraticCurveTo(o * 10, L_ * 0.5, o * 8, L_); ctx.lineTo(o * 2, L_ + 40); ctx.stroke(); } ctx.fillStyle = iron; ellipse(ctx, 0, L_ * 0.72, 7, 7); ctx.fill(); ctx.strokeStyle = hi; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-10, L_); ctx.stroke(); xx += 34; }
        else if (kind === 2) { ctx.fillStyle = lg(ctx, -6, 0, 6, 0, [[0, '#4a2e18'], [0.5, '#7a5634'], [1, '#2a1a0c']]); ctx.fillRect(-6, 0, 12, L_); ctx.fillStyle = lg(ctx, 0, L_, 0, L_ + 50, [[0, '#55585e'], [1, '#1e2024']]); ctx.beginPath(); ctx.roundRect(-30, L_, 60, 46, 5); ctx.fill(); ctx.fillStyle = hi; ctx.fillRect(-28, L_ + 3, 4, 40); xx += 62; }
        else if (kind === 3) { ctx.strokeStyle = iron; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L_ * 0.7); ctx.stroke(); ctx.fillStyle = iron; ctx.beginPath(); ctx.moveTo(-10, L_ * 0.7); ctx.lineTo(10, L_ * 0.7); ctx.lineTo(3, L_ * 0.95); ctx.lineTo(-3, L_ * 0.95); ctx.closePath(); ctx.fill(); xx += 26; }
        else if (kind === 4) { ctx.strokeStyle = iron; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 46, 34, Math.PI * 0.78, Math.PI * 2.22); ctx.stroke(); ctx.fillStyle = '#0c0a08'; for (let n = 0; n < 6; n++) { const a = Math.PI * (0.85 + n * 0.25); ellipse(ctx, Math.cos(a) * 34, 46 + Math.sin(a) * 34, 2.2, 2.2); ctx.fill(); } xx += 74; }
        else { ctx.fillStyle = '#5a3a20'; ctx.fillRect(-5, 0, 10, 60); ctx.fillStyle = iron; ctx.fillRect(-7, 60, 14, L_ * 0.8); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; for (let n = 0; n < L_ * 0.8; n += 5) { ctx.beginPath(); ctx.moveTo(-7, 60 + n); ctx.lineTo(7, 63 + n); ctx.stroke(); } xx += 26; }
        ctx.restore(); }
}
// a shelf with jars, tins, a lamp, rags, nails in a box
function ttShelf(ctx, x, y, w, seed = 5, warm = 0.4) {
    ttBeam(ctx, x, y, w, 16, '#4a2e18', 0.7, seed); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y + 16, w, 10);
    const r = rngFrom(seed * 7); let xx = x + 12;
    while (xx < x + w - 30) { const k = Math.floor(r() * 5);
        if (k === 0) { const h = 40 + r() * 30, c = ['#3a4a3a', '#5a4030', '#4a3a2a', '#2a3a4a'][Math.floor(r() * 4)]; ctx.fillStyle = lg(ctx, xx, 0, xx + 30, 0, [[0, ttD(c, 0.3)], [0.35, ttLt(c, 0.2)], [1, ttD(c, 0.6)]]); ctx.beginPath(); ctx.roundRect(xx, y - h, 30, h, [8, 8, 3, 3]); ctx.fill(); ctx.fillStyle = '#2a1a10'; ctx.fillRect(xx + 8, y - h - 8, 14, 9); xx += 38; }
        else if (k === 1) { const h = 26 + r() * 16; ctx.fillStyle = lg(ctx, xx, 0, xx + 40, 0, [[0, '#2a2624'], [0.3, '#6a625a'], [1, '#1a1614']]); ctx.fillRect(xx, y - h, 40, h); ctx.fillStyle = 'rgba(160,80,30,0.35)'; ctx.fillRect(xx, y - h * 0.5, 40, h * 0.5); xx += 48; }
        else if (k === 2) { ctx.fillStyle = '#c8b89a'; ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 10, y - 30, xx + 30, y - 18); ctx.quadraticCurveTo(xx + 50, y - 26, xx + 56, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(40,24,12,0.35)'; ellipse(ctx, xx + 26, y - 10, 14, 5); ctx.fill(); xx += 62; }
        else if (k === 3) { ctx.fillStyle = '#4a3420'; ctx.fillRect(xx, y - 24, 50, 24); ctx.fillStyle = '#2a2826'; for (let n = 0; n < 9; n++) { ctx.fillRect(xx + 4 + r() * 40, y - 30 - r() * 6, 2, 10); } xx += 58; }
        else { ctx.strokeStyle = '#2a2624'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(xx + 22, y - 22, 20, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); xx += 50; }
    }
}
// row of horseshoes nailed to a post (luck, opening up)
function ttShoes(ctx, x, y, n, seed = 2) { const r = rngFrom(seed); for (let k = 0; k < n; k++) { const yy = y + k * 62, a = (r() - 0.5) * 0.4; ctx.save(); ctx.translate(x + (r() - 0.5) * 8, yy); ctx.rotate(a); ctx.strokeStyle = `rgb(${46 + r() * 30 | 0},${36 + r() * 16 | 0},${28 + r() * 10 | 0})`; ctx.lineWidth = 8; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(0, 0, 20, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke(); ctx.fillStyle = '#16120e'; ellipse(ctx, 0, -20, 2.5, 2.5); ctx.fill(); ctx.restore(); } }
// a hanging chain with a hook
function ttChain(ctx, x, y, len, t, seed = 1) { const sw = Math.sin(t * 0.9 + seed) * 0.03; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.strokeStyle = '#2a2624'; ctx.lineWidth = 3.5;
    for (let k = 0; k < len / 16; k++) { ctx.beginPath(); if (k % 2) ctx.ellipse(0, k * 16 + 8, 3, 9, 0, 0, TAU); else ctx.ellipse(0, k * 16 + 8, 7, 10, 0, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(10, len + 22, 16, Math.PI * 1.0, Math.PI * 2.5); ctx.stroke(); ctx.restore(); }
// lantern (oil) with a warm glow
function ttLantern(ctx, x, y, s, t, on = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.moveTo(-26, -60); ctx.lineTo(26, -60); ctx.lineTo(16, -80); ctx.lineTo(-16, -80); ctx.closePath(); ctx.fill(); ctx.fillRect(-28, 0, 56, 10);
    const f = 0.85 + 0.15 * fbm(t * 5, x); ctx.fillStyle = on ? `rgba(255,${190 + 40 * f | 0},110,${0.85 * on})` : 'rgba(60,60,70,0.5)'; ctx.fillRect(-22, -60, 44, 60); ctx.strokeStyle = '#1e1a16'; ctx.lineWidth = 4; for (const xx of [-22, 0, 22]) { ctx.beginPath(); ctx.moveTo(xx, -60); ctx.lineTo(xx, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -90, 12, Math.PI, 0); ctx.stroke(); ctx.restore(); if (on) { glow(ctx, x, y - 30 * s, 260 * s, '#ffb060', 0.45 * on * f); glow(ctx, x, y - 30 * s, 70 * s, '#fff0c8', 0.5 * on); } }

// ============================================================================ THE FORGE (wide world)
// v: 'day' (window + open door, the fire roaring), 'cold' (fire out, grey light, dust; after his death),
//    'memory' (golden, soft: the warm memory at the end). Layers: 0.55 wall, 0.8 hearth + rack, 1.0 floor/props.
// World: the back wall stands on the floor line y = 1300; the camera frames x -700..1800.
const TT_FORGE = { floor: 1300, ax: 560, ay: 1560 };
function ttForgeW(ctx, t, cam, o = {}) {
    const v = o.v || 'day', cold = v === 'cold', mem = v === 'memory', fireK = cold ? 0 : (o.fire ?? 1);
    const fl = 0.84 + 0.16 * fbm(t * 3.3, 9) + 0.06 * Math.sin(t * 17.3), hf = fireK * fl, FY = TT_FORGE.floor;
    const day = cold ? '#c8ccd0' : mem ? '#ffd8a0' : '#ffe8c4', dayA = cold ? 0.55 : mem ? 0.75 : 0.8;
    // ---- back wall (stone below, wattle-and-plaster above the tie beam), posts, rafters
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#0a0705'; ctx.fillRect(-1400, -900, 4200, 3400);
        ttFillTile(ctx, ttStoneTile('#5a4a3e'), -1400, 260, 4200, FY - 260 + 500, 0.95);
        ttFillTile(ctx, ttPlankTile('#3a2818', true), -1400, -900, 4200, 1180, 1);
        ttGrime(ctx, -1400, -900, 4200, FY + 900, 0.95, 3, 1.2); ttGrime(ctx, -1400, 300, 4200, FY - 300, 0.8, 4, 0.7);
        // the stone darkens toward the floor (damp, soot), lighter in the window's reach
        ctx.fillStyle = lg(ctx, 0, FY - 420, 0, FY + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,4,2,0.6)']]); ctx.fillRect(-1400, FY - 420, 4200, 460); ctx.fillStyle = 'rgba(6,4,2,0.6)'; ctx.fillRect(-1400, FY + 40, 4200, 500);
        // rafters and the tie beam
        for (let k = -6; k < 16; k++) { const rx = k * 180 - 40; ttBeam(ctx, rx, -900, 40, 1110, '#24160c', 0.25, 30 + k); }
        ttBeam(ctx, -1400, 190, 4200, 74, '#2e1c0e', 0.6, 7);
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-1400, 264, 4200, 26);
        // window: daylight, a cracked pane, cobweb, a bottle on the sill
        const wx = 640, wy = 400, ww = 300, wh = 320;
        ctx.fillStyle = '#120a06'; ctx.fillRect(wx - 30, wy - 30, ww + 60, wh + 60);
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, cold ? [[0, '#9aa4ae'], [1, '#c8ccc8']] : mem ? [[0, '#ffd890'], [1, '#ffeacc']] : [[0, '#cfe0ec'], [1, '#f4ead0']]); ctx.fillRect(wx, wy, ww, wh);
        // view: the opposite roof and a tree through the glass (soft, light)
        ctx.fillStyle = cold ? 'rgba(90,96,104,0.55)' : 'rgba(150,110,80,0.4)'; ctx.beginPath(); ctx.moveTo(wx, wy + 230); ctx.lineTo(wx + 140, wy + 150); ctx.lineTo(wx + 300, wy + 240); ctx.lineTo(wx + 300, wy + wh); ctx.lineTo(wx, wy + wh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cold ? 'rgba(70,80,80,0.5)' : 'rgba(90,120,70,0.45)'; for (let k = 0; k < 7; k++) { ellipse(ctx, wx + 230 + Math.sin(k) * 40, wy + 80 + k * 18, 50, 34); ctx.fill(); }
        ctx.strokeStyle = '#140a06'; ctx.lineWidth = 12; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 7; ctx.beginPath(); for (const u of [1 / 3, 2 / 3]) { ctx.moveTo(wx + ww * u, wy); ctx.lineTo(wx + ww * u, wy + wh); } ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        ctx.fillStyle = 'rgba(40,30,20,0.35)'; ctx.fillRect(wx, wy, ww, wh);   // dirty glass
        ttCracks(ctx, wx + 250, wy + 60, 3, 70, 5, 'rgba(255,255,255,0.35)');
        ctx.strokeStyle = 'rgba(220,220,210,0.18)'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(wx, wy + k * 14); ctx.quadraticCurveTo(wx + 30, wy + 30, wx + k * 14, wy); ctx.stroke(); }
        ttBeam(ctx, wx - 40, wy + wh + 8, ww + 80, 24, '#3a2414', 0.7, 2);
        ctx.fillStyle = 'rgba(70,90,70,0.85)'; ctx.beginPath(); ctx.roundRect(wx + 30, wy + wh - 58, 22, 58, [6, 6, 2, 2]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(wx + 34, wy + wh - 50, 4, 40);
        // the open door (right): a bright day street beyond, the door leaf swung in, a worn threshold
        const dx = 1250, dw = 380, dy = 640;
        ctx.fillStyle = '#100806'; ctx.fillRect(dx - 30, dy - 40, dw + 60, FY - dy + 40);
        ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, FY - dy); ctx.clip();
        ctx.fillStyle = cold ? '#a8b0b4' : mem ? '#ffe2b0' : '#f8eedc'; ctx.fillRect(dx, dy, dw, FY - dy);
        // outside: the house across the lane (plaster, a beam, a window), the lane ground
        ctx.fillStyle = cold ? '#8a8e8e' : '#e0cfae'; ctx.fillRect(dx, dy + 40, dw, FY - dy - 120); ctx.strokeStyle = cold ? '#4a4a48' : '#6a4a2e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(dx + 120, dy + 40); ctx.lineTo(dx + 120, FY - 80); ctx.moveTo(dx, dy + 240); ctx.lineTo(dx + dw, dy + 240); ctx.moveTo(dx + 120, dy + 240); ctx.lineTo(dx + 300, dy + 40); ctx.stroke();
        ctx.fillStyle = cold ? '#3a4048' : '#4a5a6a'; ctx.fillRect(dx + 200, dy + 300, 90, 110); ctx.fillStyle = cold ? '#b4b8b8' : '#c8a878'; ctx.fillRect(dx, FY - 80, dw, 80);
        ctx.fillStyle = `rgba(255,250,235,${cold ? 0.3 : 0.5})`; ctx.fillRect(dx, dy, dw, FY - dy);   // overexposed daylight
        ctx.restore();
        ttBeam(ctx, dx - 40, dy - 50, dw + 80, 44, '#2e1c0e', 0.7, 9); ttBeam(ctx, dx - 40, dy - 10, 40, FY - dy + 10, '#2e1c0e', 0.5, 10, true); ttBeam(ctx, dx + dw, dy - 10, 40, FY - dy + 10, '#2e1c0e', 0.9, 11, true);
        ctx.save(); ctx.translate(dx + dw + 40, dy); ctx.transform(0.55, 0.1, 0, 1, 0, 0); ttFillTile(ctx, ttPlankTile('#4a3020', true), 0, 0, 300, FY - dy, 0.7); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, 300, FY - dy); ctx.strokeStyle = '#1e1a16'; ctx.lineWidth = 10; for (const yy of [120, 520]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(240, yy); ctx.stroke(); } ctx.restore();
        // posts, the tool rack, the shelf, horseshoes, chains
        for (const px of [-120, 470, 1170]) ttBeam(ctx, px, 250, 52, FY - 250, '#2e1c0e', 0.5, px + 3, true);
        ttRack(ctx, 70, 330, 370, t, 3, -0.6, cold ? 0.05 : 0.5);
        ttShelf(ctx, 60, 760, 390, 5, 0.4); ttShelf(ctx, 960, 900, 190, 8, 0.3);
        ttShoes(ctx, 496, 360, 6, 2); ttShoes(ctx, 1196, 420, 4, 6);
        ttChain(ctx, 820, 264, 180, t, 1); ttLantern(ctx, 1080, 330, 0.9, t, cold ? 0 : mem ? 0.7 : 0.2);
        // under the roof: soot thickens upward; things hang from the tie beam (rope, a horse collar, shoes on a nail), cobwebs
        ctx.fillStyle = lg(ctx, 0, -900, 0, 200, [[0, 'rgba(2,1,1,0.85)'], [1, 'rgba(2,1,1,0.2)']]); ctx.fillRect(-1400, -900, 4200, 1100);
        for (const [hx_, kind] of [[-20, 0], [300, 1], [560, 2], [930, 0], [1400, 1], [1700, 2]]) { ctx.save(); ctx.translate(hx_, 250); ctx.rotate(Math.sin(t * 0.7 + hx_) * 0.02);
            if (kind === 0) { ctx.strokeStyle = '#6a5636'; ctx.lineWidth = 7; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(0, 70 + k * 3, 46 - k * 2, 64 - k * 3, 0.1 * k, 0, TAU); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,220,170,0.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-4, 66, 44, 62, 0, Math.PI, Math.PI * 1.6); ctx.stroke(); }
            else if (kind === 1) { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 26; ctx.beginPath(); ctx.ellipse(0, 110, 58, 84, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 110, 58, 84, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, 60); ctx.lineTo(-64, 30); ctx.moveTo(50, 60); ctx.lineTo(64, 30); ctx.stroke(); }
            else { ctx.strokeStyle = '#1a1612'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 40); ctx.stroke(); ttShoes(ctx, 0, 60, 3, hx_); }
            ctx.restore(); }
        ctx.strokeStyle = 'rgba(200,200,190,0.14)'; ctx.lineWidth = 1; for (const [cx_, cy_, sx] of [[-94, 264, 1], [520, 264, -1], [1170, 264, -1]]) for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(cx_, cy_ + k * 12); ctx.quadraticCurveTo(cx_ + sx * 40, cy_ + 40, cx_ + sx * k * 13, cy_); ctx.stroke(); }
        // the daylight on the wall from the window, the firelight on the left
        ttShaft(ctx, [[wx, wy], [wx + ww, wy], [wx + ww + 260, FY + 400], [wx - 120, FY + 400]], day, 0.07 * dayA);
        if (hf > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, -260, 980, 20, 1300, [[0, `rgba(255,120,40,${0.32 * hf})`], [0.5, `rgba(200,70,20,${0.12 * hf})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1400, -900, 4200, 3400); ctx.restore(); }
        if (cold) { ctx.fillStyle = 'rgba(30,40,50,0.35)'; ctx.fillRect(-1400, -900, 4200, 3400); }
    });
    // ---- the hearth: a brick forge with a stone hood, soot above, coals, flames, bellows with a lever and chain
    layer(ctx, cam, 0.8, () => {
        const hx = -640, hw = 560, top = 640, bed = 980;
        // the hood and chimney: brick, soot-blackened upward
        ctx.save(); ctx.beginPath(); ctx.moveTo(hx + 120, -900); ctx.lineTo(hx + 400, -900); ctx.lineTo(hx + 400, 330); ctx.lineTo(hx + hw + 40, top); ctx.lineTo(hx - 60, top); ctx.lineTo(hx + 120, 330); ctx.closePath(); ctx.clip();
        ttFillTile(ctx, ttBrickTile('#7a4030'), hx - 100, -900, hw + 200, top + 900, 1.0); ttGrime(ctx, hx - 100, -900, hw + 200, top + 900, 1, 6, 0.8);
        ctx.fillStyle = lg(ctx, 0, -300, 0, top, [[0, 'rgba(4,3,2,0.92)'], [0.6, 'rgba(12,6,3,0.6)'], [1, `rgba(255,110,40,${0.28 * hf})`]]); ctx.fillRect(hx - 100, -900, hw + 300, top + 900); ctx.restore();
        ttBeam(ctx, hx - 70, top - 26, hw + 120, 34, '#24160c', 0.8, 12);
        // body
        ttFillTile(ctx, ttBrickTile('#6a3424'), hx, top + 8, hw, FY - top + 300, 1.0, 20); ttGrime(ctx, hx, top + 8, hw, FY - top + 300, 0.9, 7, 0.6);
        ctx.fillStyle = lg(ctx, hx, 0, hx + hw, 0, [[0, 'rgba(0,0,0,0.55)'], [0.75, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(hx, top + 8, hw, FY - top + 10);
        ctx.fillStyle = '#0c0504'; ctx.beginPath(); ctx.roundRect(hx + 70, bed - 150, hw - 140, 240, [90, 90, 6, 6]); ctx.fill();
        if (fireK > 0) { ttCoals(ctx, hx + hw / 2, bed + 40, hw - 160, 90, t, hf, 3);
            for (let k = 0; k < 5; k++) flame(ctx, hx + 150 + k * 62, bed + 30, 46 + k * 3, (110 + 50 * fbm(t * 2 + k, k)) * fireK, t, fireK, k + 1);
            glow(ctx, hx + hw / 2, bed, 600, '#ff7a2a', 0.5 * hf); glow(ctx, hx + hw / 2, bed - 40, 200, '#ffd890', 0.3 * hf); }
        else { ctx.fillStyle = '#2a2624'; ellipse(ctx, hx + hw / 2, bed + 40, hw / 2 - 90, 40); ctx.fill(); const r = rngFrom(4); for (let k = 0; k < 40; k++) { ctx.fillStyle = r() < 0.5 ? '#4a4644' : '#1a1818'; ellipse(ctx, hx + hw / 2 + (r() - 0.5) * (hw - 200), bed + 30 + (r() - 0.5) * 50, 6 + r() * 12, 4 + r() * 6); ctx.fill(); } }
        ttBeam(ctx, hx - 20, bed + 150, hw + 40, 30, '#2a1a10', 0.6, 13); ctx.fillStyle = `rgba(255,160,90,${0.4 * hf})`; ctx.fillRect(hx - 20, bed + 150, hw + 40, 4);
        // the quench slack tub and the coal bin at the hearth foot
        ttCrate(ctx, hx + hw - 10, FY + 20, 170, 120, '#3a2818', 4); { const r = rngFrom(8); for (let k = 0; k < 30; k++) { ctx.fillStyle = r() < 0.6 ? '#141212' : '#2a2828'; ellipse(ctx, hx + hw + 10 + r() * 130, FY - 100 + (r() - 0.5) * 12, 8 + r() * 10, 6 + r() * 6, r()); ctx.fill(); } }
        // bellows: a big leather pear with boards, the rocker lever and chain; it breathes slowly (or follows o.blow)
        const pump = o.blow ?? (cold ? 0.3 : 0.5 + 0.5 * Math.sin(t * 2.0));
        ctx.save(); ctx.translate(hx - 40, bed - 330); ctx.fillStyle = lg(ctx, 0, -100, 0, 100, [[0, '#4a2c18'], [0.5, '#3a2214'], [1, '#1a0e08']]);
        ctx.beginPath(); ctx.moveTo(0, -80 - pump * 40); ctx.quadraticCurveTo(160, -70 - pump * 30, 250, -14); ctx.lineTo(250, 14); ctx.quadraticCurveTo(160, 70, 0, 80); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#120804'; ctx.lineWidth = 3; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(k * 36, -70 + k * 10 - pump * 40 * (1 - k / 7)); ctx.quadraticCurveTo(k * 36 + 14, 0, k * 36, 70 - k * 10); ctx.stroke(); }
        ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-10, -96 - pump * 40, 260, 14); ctx.fillStyle = '#5a5654'; ctx.fillRect(250, -8, 80, 16); ctx.restore();
        ctx.strokeStyle = '#1e1a16'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx + 80, bed - 430 - pump * 40); ctx.lineTo(hx + 80, -100); ctx.stroke(); ttBeam(ctx, hx - 200, -120, 500, 22, '#2a1a0e', 0.4, 14);
        // tongs and pokers leaning on the hearth
        ctx.lineCap = 'round'; for (let k = 0; k < 4; k++) { ctx.strokeStyle = '#1a1614'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(hx + hw - 30 + k * 12, FY - 110); ctx.lineTo(hx + hw + 20 + k * 22, FY - 560 + k * 30); ctx.stroke(); ctx.strokeStyle = `rgba(255,150,80,${0.3 * hf})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx + hw - 33 + k * 12, FY - 110); ctx.lineTo(hx + hw + 17 + k * 22, FY - 560 + k * 30); ctx.stroke(); }
        // bar stock against the wall by the door
        ttRods(ctx, 1000, FY - 10, 16, 520, 3, cold ? 0 : 0.3);
        ttBarrel(ctx, 1140, FY + 10, 1.1, '#4a3020', 0.6);
    });
    // ---- floor: beaten earth with ash, iron scale and coal grit; worn paths; light pools
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, FY, 0, FY + 900, [[0, cold ? '#2a2624' : '#30221a'], [0.5, '#1e150e'], [1, '#0e0906']]); ctx.fillRect(-1400, FY, 4200, 1600);
        ttGrime(ctx, -1400, FY, 4200, 1600, 1, 9, 1.4);
        const r = rngFrom(71); for (let k = 0; k < 700; k++) { const px = r() * 3200 - 900, d = Math.pow(r(), 1.3), py = FY + d * 900, sz = 0.5 + d * 2.2, kind = r();
            ctx.fillStyle = kind < 0.45 ? 'rgba(8,5,3,0.55)' : kind < 0.75 ? 'rgba(130,110,95,0.2)' : kind < 0.9 ? 'rgba(60,40,30,0.5)' : 'rgba(150,80,50,0.25)'; ellipse(ctx, px, py, (2 + r() * 5) * sz, (1 + r() * 2) * sz, r() * 0.6); ctx.fill(); }
        // the worn path from the hearth to the anvil to the door
        ctx.fillStyle = 'rgba(90,70,55,0.16)'; ctx.beginPath(); ctx.moveTo(-200, FY + 80); ctx.quadraticCurveTo(400, FY + 420, 1500, FY + 40); ctx.lineTo(1520, FY + 140); ctx.quadraticCurveTo(500, FY + 560, -260, FY + 200); ctx.closePath(); ctx.fill();
        // a dropped horseshoe, offcuts, a broom
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(250, FY + 520, 30, 12, 0.3, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
        ctx.lineWidth = 6; for (const [x0, y0, a] of [[880, FY + 600, 0.4], [930, FY + 640, -0.2], [120, FY + 300, 1.2]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * 50, y0 + Math.sin(a) * 50 * 0.4); ctx.stroke(); }
        // light pools: the door's daylight, the window shaft, the fire
        ttPool(ctx, 1420, FY + 160, 520, 150, day, 0.32 * dayA); ttPool(ctx, 820, FY + 260, 420, 140, day, 0.16 * dayA);
        if (hf > 0) ttPool(ctx, -200, FY + 140, 900, 300, '#ff8a3a', 0.3 * hf);
        // the water trough (quench) right of the anvil
        if (o.trough !== false) { const tx = 880, ty = FY + 210; ctx.fillStyle = lg(ctx, 0, ty - 110, 0, ty, [[0, '#4a3020'], [1, '#1e140c']]); ctx.beginPath(); ctx.moveTo(tx, ty - 110); ctx.lineTo(tx + 300, ty - 120); ctx.lineTo(tx + 290, ty); ctx.lineTo(tx + 10, ty + 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#0c1014'; ctx.beginPath(); ctx.moveTo(tx + 12, ty - 106); ctx.lineTo(tx + 290, ty - 116); ctx.lineTo(tx + 284, ty - 92); ctx.lineTo(tx + 16, ty - 84); ctx.closePath(); ctx.fill(); ctx.fillStyle = col(day, 0.22); ctx.fillRect(tx + 60, ty - 104, 120, 4);
            ctx.strokeStyle = '#26221e'; ctx.lineWidth = 6; ctx.strokeRect(tx + 4, ty - 112, 292, 116); }
        // coal heap at the hearth, the swage block, a scrap pile, a bucket with a ladle
        { const r = rngFrom(31); for (let k = 0; k < 120; k++) { const u = r(), w_ = 360 * (1 - u * 0.8), px = -170 + (r() - 0.5) * w_, py = FY + 70 - u * 110 + r() * 20; ctx.fillStyle = r() < 0.5 ? '#0e0c0c' : r() < 0.6 ? '#22201e' : '#3a3634'; ellipse(ctx, px, py, 8 + r() * 12, 6 + r() * 7, r() * 3); ctx.fill(); }
          ctx.fillStyle = `rgba(255,140,60,${0.25 * hf})`; ellipse(ctx, -240, FY + 10, 120, 16); ctx.fill(); }
        { const bx = 170, by = FY + 330; ctx.fillStyle = lg(ctx, bx, 0, bx + 170, 0, [[0, '#3a3c40'], [0.5, '#24262a'], [1, '#121316']]); ctx.fillRect(bx, by - 110, 170, 110); ctx.fillStyle = '#4a4c50'; ctx.beginPath(); ctx.moveTo(bx, by - 110); ctx.lineTo(bx + 30, by - 140); ctx.lineTo(bx + 200, by - 140); ctx.lineTo(bx + 170, by - 110); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#0c0c0e'; for (let k = 0; k < 4; k++) { ellipse(ctx, bx + 40 + k * 40, by - 125, 9, 4); ctx.fill(); ctx.fillRect(bx + 24 + k * 38, by - 80, 14, 22); } }
        { const r = rngFrom(44); ctx.lineCap = 'round'; for (let k = 0; k < 22; k++) { ctx.strokeStyle = r() < 0.5 ? '#2a2622' : '#3a2a22'; ctx.lineWidth = 4 + r() * 6; const px = 1180 + r() * 220, py = FY + 120 + r() * 60, a = r() * 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * 60, py + Math.sin(a) * 20); ctx.stroke(); } }
        ttBucket(ctx, 760, FY + 70, 1.0);
        if (o.anvil !== false) { contactShadow(ctx, TT_FORGE.ax + 20, TT_FORGE.ay + 6, 240, 0.7); ttAnvil(ctx, TT_FORGE.ax, TT_FORGE.ay, 1.0, t, o.anvilHeat ?? (cold ? 0 : 0.6)); }
    });
}
// the forge's moving air, drawn over the characters: smoke in the light, embers from the hearth, dust motes
function ttForgeAir(ctx, t, cam, o = {}) {
    const cold = o.v === 'cold', hf = cold ? 0 : (o.fire ?? 1) * (0.84 + 0.16 * fbm(t * 3.3, 9)), FY = TT_FORGE.floor;
    layer(ctx, cam, 0.8, () => {
        if (!cold) { ttSmoke(ctx, t, -360, 620, '#3a2a22', 0.22, 2, 8, 260, 1.6); fogLayer(ctx, t, 520, 500, '#5a4030', 0.14, 12, 4); }
        else fogLayer(ctx, t, 700, 600, '#8a9098', 0.1, 5, 4);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = rngFrom(19);
        if (hf > 0) for (let i = 0; i < 46; i++) { const ph = (t * (0.16 + r() * 0.2) + r()) % 1, ex = -560 + r() * 420 + Math.sin(ph * 9 + i) * 50, ey = 980 - ph * 1100;
            ctx.fillStyle = `rgba(255,${150 + r() * 80 | 0},70,${(1 - ph) * 0.85 * hf})`; ctx.beginPath(); ctx.arc(ex, ey, 1.4 + r() * 2.6, 0, TAU); ctx.fill(); }
        ctx.restore();
        ttMotes(ctx, t, 560, 420, 700, 1000, 70, cold ? '#dfe6ee' : '#ffe8c0', cold ? 0.5 : 0.55, 3);
        ttMotes(ctx, t, 1200, 600, 500, 700, 40, '#fff4e0', 0.5, 5);
    });
}
// foreground occluders (out of focus): an iron chain and hook, the grindstone, a bucket; drawn soft
function ttForgeFG(ctx, t, cam, which = 'grind', k = 4) {
    soft(ctx, 'ffg' + which, k, c => { layer(c, cam, 1.45, () => {
        if (which === 'grind') { const gx = -40, gy = 2050; c.fillStyle = '#120906'; c.fillRect(gx - 40, gy - 300, 46, 300); c.fillRect(gx + 220, gy - 300, 46, 300);
            c.fillStyle = lg(c, gx + 110, gy - 640, gx + 110, gy - 300, [[0, '#5a544e'], [1, '#1a1614']]); c.beginPath(); c.arc(gx + 110, gy - 470, 190, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,140,70,0.3)'; c.lineWidth = 6; c.beginPath(); c.arc(gx + 110, gy - 470, 186, -2.6, -1.4); c.stroke(); }
        if (which === 'chain' || which === 'both') { c.save(); c.translate(980, -80); c.strokeStyle = '#0e0a08'; c.lineWidth = 12; for (let n = 0; n < 22; n++) { c.beginPath(); if (n % 2) c.ellipse(0, n * 40 + 20, 7, 22, 0, 0, TAU); else c.ellipse(0, n * 40 + 20, 18, 26, 0, 0, TAU); c.stroke(); } c.lineWidth = 18; c.beginPath(); c.arc(24, 920, 40, Math.PI, Math.PI * 2.5); c.stroke(); c.restore(); }
        if (which === 'tongs' || which === 'both') { c.strokeStyle = '#0c0806'; c.lineCap = 'round'; c.lineWidth = 26; c.beginPath(); c.moveTo(-100, 1500); c.lineTo(260, 2100); c.moveTo(-60, 1440); c.lineTo(330, 2060); c.stroke(); }
    }); });
}

// ============================================================================ THE VILLAGE STREET (dusk, lived-in)
// A crooked lane rising slightly to the church: jettied timber houses of different heights and ages, a bakery sign,
// a tavern lantern, a well, a hay cart, laundry between upper floors, firewood stacks, mud with ruts and puddles that
// mirror the sky, grass at the walls. Villagers (small figures) go about their evening. World floor line y = 1250.
const TT_STREET = { floor: 1250 };
function ttJettyHouse(ctx, x, y, w, h, o = {}) {
    const r = rngFrom(o.seed || 1), fl = o.floors || (h > 520 ? 3 : 2), jet = 18 + r() * 16, plaster = o.plaster || ['#d2c09c', '#c4ae88', '#dccaa8', '#bca480', '#cdb69a'][Math.floor(r() * 5)];
    const beam = o.beam || ['#3a2414', '#2e1c10', '#4a2e1a'][Math.floor(r() * 3)], lit = o.lit ?? 0.5, fogA = o.fog ?? 0, fh = h / fl;
    for (let f = 0; f < fl; f++) { const ww = w + f * jet * 2, L = x - ww / 2, T = y - fh * (f + 1), B = y - fh * f;
        if (f === 0 && o.stone) { ttFillTile(ctx, ttStoneTile('#7a6e60'), L, T, ww, fh, 0.6); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(L, T, ww, fh); }
        else { ctx.fillStyle = plaster; ctx.fillRect(L, T, ww, fh); ttGrime(ctx, L, T, ww, fh, 0.55, 2 + f, 0.5);
            ctx.strokeStyle = beam; ctx.lineWidth = Math.max(3, ww * 0.03); ctx.beginPath(); const posts = 3 + Math.floor(r() * 2);
            for (let k = 0; k <= posts; k++) { const px = L + ww * k / posts; ctx.moveTo(px, T); ctx.lineTo(px, B); }
            ctx.moveTo(L, T + 3); ctx.lineTo(L + ww, T + 3); for (let k = 0; k < posts; k++) { if (r() < 0.5) { ctx.moveTo(L + ww * k / posts, B); ctx.lineTo(L + ww * (k + 1) / posts, T + fh * 0.4); } else if (r() < 0.5) { ctx.moveTo(L + ww * k / posts, T + fh * 0.6); ctx.lineTo(L + ww * (k + 0.5) / posts, T); ctx.lineTo(L + ww * (k + 1) / posts, T + fh * 0.6); } } ctx.stroke(); }
        // the jetty: a beam shadow under each overhang
        if (f > 0) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(L, B, ww, 14); ttBeam(ctx, L - 4, B - 6, ww + 8, 16, beam, 0.6, f + (o.seed || 1)); }
        // windows: leaded panes, warm or dark, shutters, a flower box sometimes
        const nwin = Math.max(1, Math.round(ww / 120)); for (let k = 0; k < nwin; k++) { if (f === 0 && k === Math.floor(nwin / 2)) continue; if (r() < 0.2) continue;
            const cx = L + ww * (k + 0.5) / nwin, cy = T + fh * 0.45, wW = Math.min(64, ww / nwin * 0.45), wH = fh * 0.38, on = r() < lit;
            ctx.fillStyle = '#1a120c'; ctx.fillRect(cx - wW / 2 - 4, cy - wH / 2 - 4, wW + 8, wH + 8);
            ctx.fillStyle = on ? lg(ctx, 0, cy - wH / 2, 0, cy + wH / 2, [[0, '#ffe0a0'], [1, '#e08a30']]) : lg(ctx, 0, cy - wH / 2, 0, cy + wH / 2, [[0, '#5a6a8a'], [1, '#2a3048']]); ctx.fillRect(cx - wW / 2, cy - wH / 2, wW, wH);
            ctx.strokeStyle = 'rgba(20,14,10,0.7)'; ctx.lineWidth = 1.2; for (let d = -wW; d < wW; d += 10) { ctx.beginPath(); ctx.moveTo(cx + d, cy - wH / 2); ctx.lineTo(cx + d + wH * 0.5, cy + wH / 2); ctx.moveTo(cx + d + wH * 0.5, cy - wH / 2); ctx.lineTo(cx + d, cy + wH / 2); ctx.stroke(); }
            if (on) { glow(ctx, cx, cy, wW * 2.4, '#ffb060', 0.3); if (r() < 0.35) { ctx.fillStyle = 'rgba(30,20,14,0.6)'; ellipse(ctx, cx + (r() - 0.5) * wW * 0.4, cy + 4, wW * 0.16, wH * 0.3); ctx.fill(); } }   // someone inside
            const sc = o.shutter || ['#4a5a3a', '#3a4a5a', '#6a3a2a', '#5a4a30'][Math.floor(r() * 4)]; ctx.fillStyle = sc; ctx.fillRect(cx - wW / 2 - wW * 0.42, cy - wH / 2, wW * 0.36, wH); ctx.fillRect(cx + wW / 2 + wW * 0.06, cy - wH / 2, wW * 0.36, wH);
            if (r() < 0.3) { ctx.fillStyle = '#4a2e1a'; ctx.fillRect(cx - wW / 2 - 6, cy + wH / 2 + 4, wW + 12, 14); for (let n = 0; n < 6; n++) { ctx.fillStyle = ['#c83a2a', '#e8c040', '#d85a8a'][n % 3]; ellipse(ctx, cx - wW / 2 + n * wW / 5, cy + wH / 2 + 2, 5, 5); ctx.fill(); ctx.fillStyle = '#3a5a2a'; ellipse(ctx, cx - wW / 2 + n * wW / 5 + 4, cy + wH / 2 + 8, 6, 3); ctx.fill(); } } }
        if (f === 0) { const dx = L + ww * (Math.floor(nwin / 2) + 0.5) / nwin, dw = Math.min(90, ww * 0.22), dh = fh * 0.78; ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.roundRect(dx - dw / 2, y - dh, dw, dh, [dw * 0.3, dw * 0.3, 0, 0]); ctx.fill(); ttFillTile(ctx, ttPlankTile('#3a2616', true), dx - dw / 2 + 5, y - dh + 8, dw - 10, dh - 8, 0.4);
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(dx - dw / 2 + 5, y - dh + 8, dw - 10, dh - 8); ctx.fillStyle = '#6a6460'; ctx.fillRect(dx - dw / 2 - 10, y - 8, dw + 20, 10); ctx.fillStyle = '#c8a050'; ellipse(ctx, dx + dw * 0.3, y - dh * 0.45, 3, 3); ctx.fill(); }
    }
    // the steep roof: tile courses, a dormer or two, a chimney with smoke
    const tw_ = w + (fl - 1) * jet * 2 + 30, T = y - h, rh = tw_ * (0.6 + r() * 0.35), rc = o.roof || ['#6a3226', '#5a2e24', '#4a3a34', '#7a4430', '#3e3632'][Math.floor(r() * 5)];
    ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - tw_ / 2 - 14, T + 8); ctx.lineTo(x, T - rh); ctx.lineTo(x + tw_ / 2 + 14, T + 8); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = ttD(rc, 0.5, 0.6); ctx.lineWidth = 2; for (let yy = T + 8; yy > T - rh; yy -= 14) { ctx.beginPath(); ctx.moveTo(x - tw_, yy); ctx.lineTo(x + tw_, yy); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, x - tw_ / 2, 0, x + tw_ / 2, 0, [[0, 'rgba(255,200,150,0.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); ctx.fillRect(x - tw_, T - rh, tw_ * 2, rh + 10); ttGrime(ctx, x - tw_ / 2, T - rh, tw_, rh + 10, 0.7, 8, 0.5); ctx.restore();
    if (r() < 0.6) { const dx = x + (r() - 0.5) * tw_ * 0.3, dy = T - rh * 0.35; ctx.fillStyle = plaster; ctx.fillRect(dx - 28, dy - 30, 56, 50); ctx.fillStyle = r() < lit ? '#f0a850' : '#2a3448'; ctx.fillRect(dx - 14, dy - 18, 28, 30); ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(dx - 38, dy - 26); ctx.lineTo(dx, dy - 62); ctx.lineTo(dx + 38, dy - 26); ctx.closePath(); ctx.fill(); }
    const chx = x + tw_ * (r() < 0.5 ? -0.2 : 0.2), chy = T - rh * 0.45; ctx.fillStyle = '#5a3e30'; ctx.fillRect(chx - 18, chy - rh * 0.4, 36, rh * 0.45); ctx.fillStyle = '#2a1a14'; ctx.fillRect(chx - 22, chy - rh * 0.42, 44, 10);
    if (fogA) { ctx.fillStyle = col(o.fogC || '#8a90b0', fogA); ctx.beginPath(); ctx.moveTo(x - tw_ / 2 - 14, T + 8); ctx.lineTo(x, T - rh); ctx.lineTo(x + tw_ / 2 + 14, T + 8); ctx.closePath(); ctx.fill();
        for (let f = 0; f < fl; f++) { const ww = w + f * jet * 2; ctx.fillRect(x - ww / 2, y - fh * (f + 1), ww, fh); } ctx.fillRect(chx - 22, chy - rh * 0.42, 44, rh * 0.45); }
    return { chim: [chx, chy - rh * 0.42], L: x - w / 2, R: x + w / 2, T, roofTop: [x, T - rh] };
}
function ttStreetW(ctx, t, cam, o = {}) {
    const FY = TT_STREET.floor, tm = o.time || 'dusk', fogC = tm === 'night' ? '#2a3458' : '#9a7a8a', lit = tm === 'night' ? 0.8 : 0.6;
    layer(ctx, cam, 0.12, () => {
        ctx.fillStyle = lg(ctx, 0, -500, 0, 1100, tm === 'night' ? [[0, '#060a1a'], [0.7, '#1a2448'], [1, '#3a4468']] : [[0, '#1e2a58'], [0.45, '#6a5a8a'], [0.75, '#c87a62'], [1, '#f2b070']]); ctx.fillRect(-900, -900, 3000, 2100);
        const r = rngFrom(4); ctx.fillStyle = '#fff'; for (let k = 0; k < 90; k++) { ctx.globalAlpha = r() * 0.5 * (tm === 'night' ? 1.5 : 0.6); ctx.fillRect(r() * 2400 - 700, r() * 500 - 400, 2, 2); } ctx.globalAlpha = 1;
        ttClouds(ctx, t, -600, 1700, -200, 500, tm === 'night' ? '#3a4a78' : '#b87a7a', 0.45, 3, 12);
        glow(ctx, 860, 120, 300, '#ffd0a0', 0.35); ctx.fillStyle = '#fff2dc'; ellipse(ctx, 860, 120, 40, 40); ctx.fill();
        ctx.strokeStyle = 'rgba(20,16,24,0.7)'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { const bx = ((t * 50 + k * 190) % 1900) - 400, by = 260 + Math.sin(k * 3 + t * 0.6) * 40 + k * 16, f_ = Math.sin(t * 9 + k) * 8; ctx.beginPath(); ctx.moveTo(bx - 14, by - f_); ctx.quadraticCurveTo(bx - 6, by - 4, bx, by); ctx.quadraticCurveTo(bx + 6, by - 4, bx + 14, by - f_); ctx.stroke(); }
    });
    // far: the church closes the lane on a rise; roofs of the far houses; hills and trees
    layer(ctx, cam, 0.3, () => {
        ctx.fillStyle = col(mix('#3a3050', fogC, 0.4)); ctx.beginPath(); ctx.moveTo(-900, 860); for (let x = -900; x <= 2100; x += 60) ctx.lineTo(x, 820 + Math.sin(x * 0.004) * 50 + Math.sin(x * 0.013) * 16); ctx.lineTo(2100, 1300); ctx.lineTo(-900, 1300); ctx.fill();
        const r = rngFrom(8); for (let k = 0; k < 14; k++) { const hx = -500 + k * 150 + (r() - 0.5) * 40; if (Math.abs(hx - 560) < 160) continue; ttJettyHouse(ctx, hx, 1040, 120 + r() * 40, 150 + r() * 110, { seed: 40 + k, lit, fog: 0.5, fogC, floors: 2 }); }
        ttChurch(ctx, 560, 1030, 0.6, { stone: ttHex(mix('#8a8478', fogC, 0.35)) });
    });
    layer(ctx, cam, 0.55, () => { const r = rngFrom(9);
        for (const [x, w, h, sd] of [[-420, 300, 520, 1], [-120, 250, 420, 2], [190, 200, 360, 3], [930, 220, 380, 4], [1210, 270, 470, 5], [1520, 300, 560, 6]]) { const hs = ttJettyHouse(ctx, x, 1120, w, h, { seed: 60 + sd, lit, fog: 0.22, fogC }); ttSmoke(ctx, t, hs.chim[0], hs.chim[1], '#8a7a88', 0.18, sd, 6, 120, 0.6); }
        // laundry line across the lane between upper floors
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(290, 860); ctx.quadraticCurveTo(560, 930, 820, 850); ctx.stroke();
        for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7, lx_ = lerp(290, 820, u), ly = lerp(860, 850, u) + Math.sin(u * Math.PI) * 70, sw = Math.sin(t * 1.4 + k) * 6; ctx.fillStyle = ['#e8e0d0', '#8a3a32', '#d8ccb8', '#4a5a7a', '#efe8dc', '#9a8a6a', '#c8c0b0'][k]; ctx.beginPath(); ctx.moveTo(lx_ - 22, ly); ctx.lineTo(lx_ + 22, ly); ctx.lineTo(lx_ + 20 + sw, ly + 50 + (k % 3) * 14); ctx.lineTo(lx_ - 20 + sw, ly + 50 + (k % 3) * 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(lx_ + 6 + sw, ly, 14, 50); }
        fogLayer(ctx, t, 1040, 240, fogC, 0.3, 8, 2);
    });
    // the lane: packed mud with ruts, stones, puddles that reflect the sky, grass at the walls, a gutter
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, FY - 140, 0, FY + 900, [[0, '#6a5a50'], [0.25, '#4a3c32'], [1, '#1e1812']]); ctx.beginPath(); ctx.moveTo(-900, FY + 900); ctx.lineTo(-900, FY - 80); ctx.lineTo(420, FY - 150); ctx.lineTo(700, FY - 150); ctx.lineTo(2100, FY - 80); ctx.lineTo(2100, FY + 900); ctx.fill();
        ttGrime(ctx, -900, FY - 150, 3000, 1100, 1, 11, 1.2);
        // ruts converge toward the church
        ctx.strokeStyle = 'rgba(20,14,10,0.22)'; for (const [x0, x1] of [[240, 520], [800, 600], [290, 528], [750, 592]]) { ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0, FY + 900); ctx.quadraticCurveTo((x0 + x1) / 2 + 40, FY + 200, x1, FY - 140); ctx.stroke(); }
        // stones and the cobbled strip before the doors
        const r = rngFrom(13); for (let k = 0; k < 260; k++) { const d = Math.pow(r(), 1.5), py = FY - 140 + d * 1040, px = 560 + (r() - 0.5) * (300 + d * 3200), sz = 2 + d * 18;
            const g_ = 60 + r() * 40 | 0; ctx.fillStyle = `rgba(${g_ + 10},${g_},${g_ - 8},${0.35 + r() * 0.35})`; ellipse(ctx, px, py, sz, sz * 0.45, r()); ctx.fill(); ctx.fillStyle = 'rgba(255,220,190,0.12)'; ellipse(ctx, px - sz * 0.2, py - sz * 0.15, sz * 0.5, sz * 0.15); ctx.fill(); }
        // puddles with the sky in them
        for (const [px, py, w] of [[420, FY + 160, 160], [720, FY + 420, 260], [180, FY + 700, 320], [880, FY + 60, 90]]) { ctx.fillStyle = lg(ctx, 0, py - w * 0.15, 0, py + w * 0.15, [[0, '#c88a6a'], [0.5, '#6a5a7a'], [1, '#2a2a40']]); ctx.beginPath(); ctx.ellipse(px, py, w, w * 0.16, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,14,0.6)'; ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = 'rgba(255,220,170,0.4)'; ctx.fillRect(px - w * 0.5, py - 2 + Math.sin(t * 2 + px) * 1.5, w * 0.6, 2); }
        // grass and weeds along the walls
        ctx.strokeStyle = '#4a5a32'; ctx.lineWidth = 2; for (let k = 0; k < 180; k++) { const side = r() < 0.5 ? -1 : 1, d = r(), px = 560 + side * (230 + d * 1100) + (r() - 0.5) * 60, py = FY - 120 + d * 520; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 4, py - 10 - d * 20, px + (r() - 0.5) * 16 + Math.sin(t * 2 + k) * 2, py - 14 - d * 30); ctx.stroke(); }
    });
    // props in the lane: the well, the hay cart, firewood, barrels, a bench; the bakery sign; the tavern lantern
    layer(ctx, cam, 1.0, () => {
        // the well (left-centre)
        const wx = 250, wy = FY + 40; ttFillTile(ctx, ttStoneTile('#7a7064'), wx - 90, wy - 110, 180, 110, 0.4); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(wx - 90, wy - 110, 180, 110); ctx.fillStyle = '#0a0806'; ellipse(ctx, wx, wy - 110, 90, 16); ctx.fill();
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(wx - 80, wy - 110); ctx.lineTo(wx - 80, wy - 300); ctx.moveTo(wx + 80, wy - 110); ctx.lineTo(wx + 80, wy - 300); ctx.stroke(); ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.moveTo(wx - 120, wy - 290); ctx.lineTo(wx, wy - 380); ctx.lineTo(wx + 120, wy - 290); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx - 80, wy - 250); ctx.lineTo(wx + 80, wy - 250); ctx.stroke(); ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx, wy - 250); ctx.lineTo(wx, wy - 170); ctx.stroke(); ttBucket(ctx, wx, wy - 130, 0.55);
        // the hay cart (right), shafts down, a wheel
        const cx = 840, cy = FY + 70; ctx.fillStyle = '#4a3020'; ctx.fillRect(cx - 160, cy - 150, 320, 30); ctx.fillStyle = lg(ctx, 0, cy - 300, 0, cy - 140, [[0, '#d8b860'], [1, '#8a6a2a']]); ctx.beginPath(); ctx.moveTo(cx - 170, cy - 150); ctx.quadraticCurveTo(cx - 150, cy - 290, cx, cy - 300); ctx.quadraticCurveTo(cx + 160, cy - 290, cx + 170, cy - 150); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,90,30,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 30; k++) { const a = r_(k) * Math.PI; ctx.beginPath(); ctx.moveTo(cx - 150 + k * 10, cy - 160); ctx.lineTo(cx - 150 + k * 10 + Math.cos(a) * 20, cy - 280 + Math.sin(k) * 20); ctx.stroke(); }
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx - 90, cy - 60, 70, 0, TAU); ctx.stroke(); ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; ctx.beginPath(); ctx.moveTo(cx - 90 + Math.cos(a) * 68, cy - 60 + Math.sin(a) * 68); ctx.lineTo(cx - 90 - Math.cos(a) * 68, cy - 60 - Math.sin(a) * 68); ctx.stroke(); }
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - 160, cy - 130); ctx.lineTo(cx - 330, cy + 10); ctx.stroke();
        // firewood stack and barrels by the left door, a bench on the right
        { const r = rngFrom(5); for (let row = 0; row < 5; row++) for (let k = 0; k < 6; k++) { const lx = -150 + k * 30 + (row % 2) * 15, ly = FY + 50 - row * 26; ctx.fillStyle = '#5a3e26'; ellipse(ctx, lx, ly, 15, 13); ctx.fill(); ctx.fillStyle = '#b89060'; ellipse(ctx, lx, ly, 10, 9); ctx.fill(); ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 1; ellipse(ctx, lx, ly, 5 + r() * 2, 4); ctx.stroke(); } }
        ttBarrel(ctx, 1080, FY + 60, 0.8, '#4a3020', 0.5); ttBarrel(ctx, 1170, FY + 80, 0.9, '#5a3a22', 0.5);
        // street lamp on a bracket; o.lamp 0..1 (the lamplighter lights it)
        const lampOn = o.lamp ?? 1; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1010, FY - 400); ctx.lineTo(1010, FY + 50); ctx.stroke(); ttLantern(ctx, 1010, FY - 400, 1.0, t, lampOn);
        // bakery sign (a pretzel) swinging over the left lane
        const sw = Math.sin(t * 1.2) * 0.06; ctx.save(); ctx.translate(40, FY - 520); ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(60, 0); ctx.moveTo(-120, -50); ctx.lineTo(40, 0); ctx.stroke(); ctx.rotate(sw);
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke(); ctx.strokeStyle = '#a8782e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-36, 70); ctx.bezierCurveTo(-60, 30, 0, 20, 20, 80); ctx.moveTo(36, 70); ctx.bezierCurveTo(60, 30, 0, 20, -20, 80); ctx.moveTo(-36, 70); ctx.quadraticCurveTo(0, 120, 36, 70); ctx.stroke(); ctx.restore();
    });
}
function r_(k) { return hash(k * 7.31 + 1.7); }

// ============================================================================ THE FAMILY ROOM (supper by candle and hearth)
// World: back wall on y = 1250. o.tick: the clock pendulum phase follows the beat; o.dusk 0..1 window light.
const TT_HOME = { floor: 1250, tableY: 1420 };
function ttHomeW(ctx, t, cam, o = {}) {
    const FY = TT_HOME.floor, fl = 0.85 + 0.15 * fbm(t * 3.7, 2), fire = o.fire ?? 0.8;
    layer(ctx, cam, 0.7, () => {
        ctx.fillStyle = '#0c0806'; ctx.fillRect(-1200, -900, 3600, 3000);
        ctx.fillStyle = '#b8a482'; ctx.fillRect(-1200, -200, 3600, FY + 600); ttGrime(ctx, -1200, -200, 3600, FY + 600, 1, 12, 0.9);
        ctx.fillStyle = lg(ctx, 0, -200, 0, FY, [[0, 'rgba(10,6,4,0.75)'], [0.5, 'rgba(30,20,12,0.35)'], [1, 'rgba(10,6,4,0.55)']]); ctx.fillRect(-1200, -200, 3600, FY + 200);
        ttCracks(ctx, 860, 300, 4, 160, 7); ttCracks(ctx, -200, 700, 3, 120, 9);
        // ceiling joists and a main beam with herbs, onions and a ham hanging
        ttBeam(ctx, -1200, -200, 3600, 70, '#2a1a0e', 0.5, 21); for (let k = -6; k < 14; k++) ttBeam(ctx, k * 200, -900, 36, 700, '#22140a', 0.3, 50 + k);
        for (let k = 0; k < 9; k++) { const hx = -300 + k * 150, sw = Math.sin(t * 0.8 + k) * 0.03; ctx.save(); ctx.translate(hx, -130); ctx.rotate(sw); ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 40); ctx.stroke();
            if (k % 3 === 0) { for (let n = 0; n < 9; n++) { ctx.strokeStyle = n % 2 ? '#5a6a3a' : '#6a7a42'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo((n - 4) * 6, 90, (n - 4) * 10, 140 + (n % 3) * 10); ctx.stroke(); } }
            else if (k % 3 === 1) { for (let n = 0; n < 5; n++) { ctx.fillStyle = n % 2 ? '#c89a5a' : '#b0844a'; ellipse(ctx, (n % 2 ? 8 : -8), 60 + n * 26, 16, 18); ctx.fill(); ctx.fillStyle = 'rgba(255,230,180,0.25)'; ellipse(ctx, (n % 2 ? 4 : -12), 54 + n * 26, 5, 7); ctx.fill(); } }
            else { ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(46, 90, 30, 180); ctx.quadraticCurveTo(0, 210, -30, 180); ctx.quadraticCurveTo(-46, 90, 0, 40); ctx.fill(); ctx.fillStyle = 'rgba(240,200,160,0.25)'; ellipse(ctx, -10, 120, 10, 40); ctx.fill(); }
            ctx.restore(); }
        // posts and a rail
        for (const px of [-40, 700]) ttBeam(ctx, px, -140, 46, FY + 140, '#2e1c0e', 0.5, px + 9, true);
        // the hearth (left): stone surround, mantel, a pot on a hook, the fire
        const hx = -620, hw = 520, hy = 560;
        ttFillTile(ctx, ttStoneTile('#7a6a5a'), hx, hy - 60, hw, FY - hy + 60 + 100, 0.6); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(hx, hy - 60, hw, FY - hy + 160);
        ctx.fillStyle = '#0c0604'; ctx.beginPath(); ctx.roundRect(hx + 70, hy + 120, hw - 140, FY - hy - 120, [60, 60, 0, 0]); ctx.fill(); ttSoot(ctx, hx + hw / 2, hy + 120, 160, 200, 0.6);
        flame(ctx, hx + hw / 2 - 40, FY - 30, 60, 110 * fire, t, fire, 2); flame(ctx, hx + hw / 2 + 30, FY - 30, 50, 90 * fire, t, fire, 3); glow(ctx, hx + hw / 2, FY - 60, 420, '#ff8a3a', 0.45 * fire * fl);
        ctx.strokeStyle = '#1a1614'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx + hw / 2, hy + 130); ctx.lineTo(hx + hw / 2, hy + 280); ctx.stroke(); ctx.fillStyle = lg(ctx, hx + hw / 2 - 70, 0, hx + hw / 2 + 70, 0, [[0, '#121212'], [0.4, '#3a3634'], [1, '#0c0c0c']]); ctx.beginPath(); ctx.moveTo(hx + hw / 2 - 70, hy + 290); ctx.quadraticCurveTo(hx + hw / 2 - 80, hy + 400, hx + hw / 2, hy + 410); ctx.quadraticCurveTo(hx + hw / 2 + 80, hy + 400, hx + hw / 2 + 70, hy + 290); ctx.closePath(); ctx.fill();
        ttSmoke(ctx, t, hx + hw / 2, hy + 280, '#d8d0c8', 0.12, 3, 6, 60, 0.5);   // steam from the pot
        ttBeam(ctx, hx - 40, hy - 90, hw + 80, 40, '#3a2414', 0.8, 31);
        for (const [mx, kind] of [[hx + 40, 0], [hx + 140, 1], [hx + 300, 2], [hx + 420, 0]]) { if (kind === 0) { ctx.fillStyle = '#c8b070'; ctx.fillRect(mx, hy - 150, 18, 60); glow(ctx, mx + 9, hy - 160, 40, '#ffd090', 0.2); } else if (kind === 1) { ctx.fillStyle = lg(ctx, mx, 0, mx + 60, 0, [[0, '#5a6a8a'], [0.4, '#9ab0c8'], [1, '#3a4a6a']]); ctx.beginPath(); ctx.moveTo(mx, hy - 90); ctx.quadraticCurveTo(mx - 6, hy - 150, mx + 20, hy - 160); ctx.lineTo(mx + 40, hy - 160); ctx.quadraticCurveTo(mx + 66, hy - 150, mx + 60, hy - 90); ctx.closePath(); ctx.fill(); } else { ctx.fillStyle = '#5a3a22'; ctx.fillRect(mx, hy - 200, 90, 110); ctx.fillStyle = '#e8dcc0'; ellipse(ctx, mx + 45, hy - 150, 30, 30); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + 45, hy - 150); ctx.lineTo(mx + 45, hy - 172); ctx.moveTo(mx + 45, hy - 150); ctx.lineTo(mx + 60, hy - 146); ctx.stroke(); } }
        // window at dusk with geraniums
        const wx = 80, wy = 380, ww = 250, wh = 300, dk = o.dusk ?? 1;
        ctx.fillStyle = '#1a100a'; ctx.fillRect(wx - 26, wy - 26, ww + 52, wh + 52); ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, ttM('#9ab4d0', '#3a4a7a', dk)], [1, ttM('#f0e0c0', '#c8806a', dk)]]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(40,40,60,0.5)'; ctx.beginPath(); ctx.moveTo(wx, wy + 200); ctx.lineTo(wx + 80, wy + 150); ctx.lineTo(wx + 170, wy + 190); ctx.lineTo(wx + ww, wy + 160); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh); ctx.fill();
        ctx.strokeStyle = '#1a100a'; ctx.lineWidth = 9; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        ttBeam(ctx, wx - 40, wy + wh + 10, ww + 80, 22, '#3a2414', 0.7, 3); ctx.fillStyle = '#8a4a2a'; ctx.fillRect(wx + 40, wy + wh - 40, 60, 50); for (let n = 0; n < 7; n++) { ctx.fillStyle = '#3a5a2a'; ellipse(ctx, wx + 50 + n * 8, wy + wh - 50 - (n % 3) * 10, 14, 9, n); ctx.fill(); ctx.fillStyle = '#c8302a'; ellipse(ctx, wx + 48 + n * 9, wy + wh - 66 - (n % 2) * 14, 6, 6); ctx.fill(); }
        ctx.fillStyle = 'rgba(232,220,196,0.85)'; ctx.beginPath(); ctx.moveTo(wx - 20, wy - 30); ctx.quadraticCurveTo(wx + 20, wy + 150, wx - 10, wy + wh + 10); ctx.lineTo(wx - 34, wy + wh + 10); ctx.lineTo(wx - 34, wy - 30); ctx.fill();
        // the dresser (right): plates on the rack, jugs, a coffee mill
        const dx = 760, dw = 380; ttFillTile(ctx, ttPlankTile('#5a3a22', true), dx, 250, dw, FY - 250, 0.6); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(dx, 250, dw, FY - 250);
        for (const yy of [420, 600, 780]) { ttBeam(ctx, dx - 10, yy, dw + 20, 18, '#4a2e18', 0.8, yy); for (let n = 0; n < 5; n++) { const px = dx + 40 + n * 72, c = n % 2 ? '#e8e0cc' : '#d8e0e8'; ctx.fillStyle = c; ellipse(ctx, px, yy - 40, 32, 34); ctx.fill(); ctx.strokeStyle = n % 2 ? '#3a5a9a' : '#9a3a2a'; ctx.lineWidth = 3; ellipse(ctx, px, yy - 40, 24, 26); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, px - 10, yy - 54, 6, 10, 0.5); ctx.fill(); } }
        ttBeam(ctx, dx - 20, 860, dw + 40, 30, '#4a2e18', 0.9, 7); for (const [px, c] of [[dx + 30, '#7a5a3a'], [dx + 130, '#4a6a8a'], [dx + 250, '#9a8a6a']]) { ctx.fillStyle = lg(ctx, px, 0, px + 70, 0, [[0, ttD(c, 0.3)], [0.4, ttLt(c, 0.25)], [1, ttD(c, 0.6)]]); ctx.beginPath(); ctx.moveTo(px, 860); ctx.quadraticCurveTo(px - 10, 790, px + 20, 770); ctx.lineTo(px + 50, 770); ctx.quadraticCurveTo(px + 80, 790, px + 70, 860); ctx.closePath(); ctx.fill(); }
        // the wall clock: the pendulum swings on the beat
        const ck = 560, cy0 = 260, sw = Math.sin((o.tick ?? t * 2.27) * Math.PI) * 0.22; ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.roundRect(ck - 55, cy0 - 70, 110, 330, 14); ctx.fill(); ctx.fillStyle = '#efe4c8'; ellipse(ctx, ck, cy0, 42, 42); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.stroke();
        for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; ctx.beginPath(); ctx.moveTo(ck + Math.cos(a) * 34, cy0 + Math.sin(a) * 34); ctx.lineTo(ck + Math.cos(a) * 38, cy0 + Math.sin(a) * 38); ctx.stroke(); }
        ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ck, cy0); ctx.lineTo(ck + 18, cy0 - 18); ctx.moveTo(ck, cy0); ctx.lineTo(ck - 4, cy0 + 28); ctx.stroke();
        ctx.save(); ctx.translate(ck, cy0 + 50); ctx.rotate(sw); ctx.strokeStyle = '#a88a40'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 170); ctx.stroke(); ctx.fillStyle = '#d8b050'; ellipse(ctx, 0, 180, 18, 18); ctx.fill(); ctx.restore();
        // a holy picture
        ctx.fillStyle = '#5a3a1e'; ctx.fillRect(400, 560, 130, 170); ctx.fillStyle = '#c8a878'; ctx.fillRect(412, 572, 106, 146); ctx.fillStyle = 'rgba(60,40,80,0.6)'; ellipse(ctx, 465, 640, 30, 50); ctx.fill(); ctx.fillStyle = 'rgba(240,210,120,0.6)'; ellipse(ctx, 465, 600, 20, 20); ctx.fill();
        // warm light: hearth from the left, candle at the table
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, -360, 1100, 20, 1200, [[0, `rgba(255,130,50,${0.3 * fire * fl})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1200, -900, 3600, 3000);
        ctx.fillStyle = rg(ctx, 540, 1150, 20, 900, [[0, `rgba(255,200,120,${0.28 * fl})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1200, -900, 3600, 3000); ctx.restore();
    });
    layer(ctx, cam, 1.0, () => {   // plank floor
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(-1200, FY, 3600, 1400);
        for (let k = 0; k < 40; k++) { const u = k / 40, y = FY + Math.pow(u, 1.6) * 1200; ctx.strokeStyle = 'rgba(10,6,4,0.6)'; ctx.lineWidth = 1 + u * 3; ctx.beginPath(); ctx.moveTo(-1200, y); ctx.lineTo(2400, y); ctx.stroke(); }
        ttGrime(ctx, -1200, FY, 3600, 1400, 1, 13, 1.3); ttPool(ctx, 540, FY + 260, 700, 200, '#ffb060', 0.22 * fl); ttPool(ctx, -300, FY + 100, 600, 160, '#ff8a3a', 0.2 * fire);
        // a cat basket? no: a rag rug and a basket of wool
        ctx.fillStyle = 'rgba(120,60,40,0.55)'; ctx.beginPath(); ctx.ellipse(500, FY + 420, 420, 70, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(200,160,110,0.35)'; ctx.lineWidth = 4; for (let n = 1; n < 5; n++) { ctx.beginPath(); ctx.ellipse(500, FY + 420, 420 - n * 70, 70 - n * 12, 0, 0, TAU); ctx.stroke(); }
    });
}
// the supper table in front of the family: a cloth, the loaf, bowls with steam, spoons, a jug, a candle. o.candle 0..1
function ttTable(ctx, t, x, y, w, o = {}) {
    const fl = 0.85 + 0.15 * fbm(t * 4.3, 5);
    ctx.fillStyle = lg(ctx, 0, y - 60, 0, y + 40, [[0, '#e6dcc4'], [1, '#b8a888']]); ctx.beginPath(); ctx.moveTo(x - w / 2 + 40, y - 60); ctx.lineTo(x + w / 2 - 40, y - 60); ctx.lineTo(x + w / 2 + 10, y + 40); ctx.lineTo(x - w / 2 - 10, y + 40); ctx.closePath(); ctx.fill();
    // V3: a long linen cloth hangs from the table edge to the floor (well past the frame), so the table stands on the
    // floor and nothing floats below it: soft vertical folds, the light falling off toward the floor
    { const D = o.drop ?? 1400, x0 = x - w / 2 - 10, x1 = x + w / 2 + 10;
      ctx.fillStyle = lg(ctx, 0, y + 40, 0, y + D, [[0, '#cbbb9b'], [0.25, '#9a8a6c'], [0.6, '#4a3e2e'], [1, '#1e1812']]); ctx.beginPath(); ctx.moveTo(x0, y + 40); ctx.lineTo(x1, y + 40); ctx.lineTo(x1 + 24, y + D); ctx.lineTo(x0 - 24, y + D); ctx.closePath(); ctx.fill();
      const n = Math.max(6, Math.round(w / 110));
      for (let k = 0; k <= n; k++) { const fx_ = x0 + (k + 0.5) * (x1 - x0) / (n + 1), sw = 18 + 10 * hash(k * 7 + 3);
          ctx.fillStyle = lg(ctx, 0, y + 40, 0, y + D, [[0, 'rgba(70,56,36,0.1)'], [0.4, 'rgba(40,30,20,0.3)'], [1, 'rgba(10,8,6,0.4)']]); ctx.beginPath(); ctx.moveTo(fx_ - 4, y + 60); ctx.quadraticCurveTo(fx_ - sw, y + D * 0.5, fx_ - sw * 1.4 - (k - n / 2) * 3, y + D); ctx.lineTo(fx_ + sw * 0.6 - (k - n / 2) * 3, y + D); ctx.quadraticCurveTo(fx_ + sw * 0.3, y + D * 0.5, fx_ + 4, y + 60); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,240,210,0.12)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx_ + 8, y + 56); ctx.quadraticCurveTo(fx_ + sw * 0.6, y + D * 0.5, fx_ + sw - (k - n / 2) * 3, y + D); ctx.stroke(); }
      // the edge of the tabletop casts a soft shadow onto the cloth; an embroidered band along the edge
      ctx.fillStyle = lg(ctx, 0, y + 40, 0, y + 90, [[0, 'rgba(30,20,12,0.45)'], [1, 'rgba(30,20,12,0)']]); ctx.fillRect(x0, y + 40, x1 - x0, 50);
      ctx.strokeStyle = 'rgba(150,60,40,0.45)'; ctx.lineWidth = 5; ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.moveTo(x0 + 4, y + 70); ctx.lineTo(x1 - 4, y + 70); ctx.stroke(); ctx.setLineDash([]); }
    if (o.items !== false) {
        // the loaf on a board (a piece missing if o.cut)
        ctx.fillStyle = '#6a4a2a'; ellipse(ctx, x - 40, y - 14, 110, 22); ctx.fill(); ctx.fillStyle = lg(ctx, 0, y - 70, 0, y - 10, [[0, '#d8a050'], [1, '#8a5420']]); ctx.beginPath(); ctx.ellipse(x - 40, y - 30, 86, 38, 0, Math.PI, TAU); ctx.lineTo(x + 46, y - 22); ctx.lineTo(x - 126, y - 22); ctx.fill();
        ctx.strokeStyle = 'rgba(80,40,10,0.6)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x - 40 + k * 26 - 10, y - 58); ctx.lineTo(x - 40 + k * 26 + 10, y - 40); ctx.stroke(); }
        for (const [bx, s] of [[x - 260, 1], [x + 200, 1], [x + 330, 0.9]]) { ctx.fillStyle = lg(ctx, bx - 50, 0, bx + 50, 0, [[0, '#7a6a5a'], [0.4, '#d8d0c0'], [1, '#6a5a4a']]); ctx.beginPath(); ctx.ellipse(bx, y - 20, 54 * s, 14 * s, 0, 0, Math.PI); ctx.lineTo(bx - 54 * s, y - 20); ctx.fill(); ctx.fillStyle = '#8a5a2a'; ellipse(ctx, bx, y - 22, 46 * s, 9 * s); ctx.fill(); ttSmoke(ctx, t, bx, y - 30, '#e8e0d8', 0.1, bx, 4, 24, 0.25); ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx + 40 * s, y - 12); ctx.lineTo(bx + 80 * s, y + 6); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, x + 70, 0, x + 130, 0, [[0, '#3a4a6a'], [0.4, '#8aa0c0'], [1, '#2a3450']]); ctx.beginPath(); ctx.moveTo(x + 70, y - 20); ctx.quadraticCurveTo(x + 60, y - 100, x + 90, y - 110); ctx.lineTo(x + 112, y - 110); ctx.quadraticCurveTo(x + 140, y - 100, x + 130, y - 20); ctx.closePath(); ctx.fill();
        // candle in a brass holder
        const cx = x + 10, cy = y - 40, ck = o.candle ?? 1; ctx.fillStyle = '#a88a40'; ellipse(ctx, cx, cy + 16, 30, 8); ctx.fill(); ctx.fillStyle = lg(ctx, cx - 10, 0, cx + 10, 0, [[0, '#d8c8a0'], [0.4, '#fff4dc'], [1, '#b8a880']]); ctx.fillRect(cx - 9, cy - 90, 18, 104);
        if (ck > 0) { flame(ctx, cx, cy - 92, 14, 40 * ck, t, ck, 7); glow(ctx, cx, cy - 110, 300, '#ffc27a', 0.45 * ck * fl); glow(ctx, cx, cy - 110, 60, '#fff0c8', 0.55 * ck); }
    }
}

// ============================================================================ THE SICKROOM (under the roof, night)
// Sloped ceiling, stained plaster, a narrow window with the moon, curtain, crucifix, a framed print; the bed is drawn by
// ttBedW so the patient can lie ON it (not under a blanket). o.candle 0..1 (snuffed at 52.5), o.op 0..1 oppression.
const TT_ROOM = { floor: 1300 };
function ttRoomW(ctx, t, cam, o = {}) {
    const FY = TT_ROOM.floor, ck = o.candle ?? 1, op = o.op ?? 0, fl = 0.82 + 0.18 * fbm(t * 4.1, 8) + 0.05 * Math.sin(t * 19);
    layer(ctx, cam, 0.7, () => {
        ctx.fillStyle = '#05060c'; ctx.fillRect(-1200, -900, 3600, 3200);
        ctx.fillStyle = '#7a7466'; ctx.fillRect(-1200, -300, 3600, FY + 700); ttGrime(ctx, -1200, -300, 3600, FY + 700, 1, 15, 0.9); ttGrime(ctx, -1200, -300, 3600, FY + 700, 0.25, 16, 2.2);
        // water stains: brown rings under the roof
        for (const [sx, sy, r] of [[-180, 120, 160], [980, 60, 200], [420, -40, 120]]) { ctx.strokeStyle = 'rgba(90,60,30,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.7, 0.3, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(80,60,30,0.14)'; ctx.beginPath(); ctx.ellipse(sx, sy, r * 0.9, r * 0.6, 0.3, 0, TAU); ctx.fill(); }
        ttCracks(ctx, 200, 500, 5, 200, 11); ttCracks(ctx, 900, 800, 4, 180, 13);
        // the sloped ceiling on the left: rafters coming down to a low knee wall
        ctx.fillStyle = '#4a443c'; ctx.beginPath(); ctx.moveTo(-1200, -900); ctx.lineTo(300, -900); ctx.lineTo(-500, 700); ctx.lineTo(-1200, 700); ctx.closePath(); ctx.fill(); ttGrime(ctx, -1200, -900, 1500, 1600, 0.9, 17, 1);
        for (let k = 0; k < 7; k++) { ctx.save(); ctx.translate(-1100 + k * 230, -900); ctx.rotate(0.46); ttBeam(ctx, 0, 0, 44, 1900, '#2a1a0e', 0.25, 70 + k, true); ctx.restore(); }
        ttBeam(ctx, -1200, -300, 3600, 60, '#24160c', 0.4, 9);
        // window with the moon, a cracked pane, the curtain moving
        const wx = 640, wy = 230, ww = 280, wh = 360;
        ctx.fillStyle = '#0c0a08'; ctx.fillRect(wx - 26, wy - 26, ww + 52, wh + 52); ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#0c1636'], [1, '#2a3a6a']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = '#e8eeff'; ellipse(ctx, wx + 190, wy + 90, 34, 34); ctx.fill(); glow(ctx, wx + 190, wy + 90, 160, '#a9bcff', 0.5); ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); ttClouds(ctx, t * 0.5, wx - 100, wx + ww, wy + 40, wy + 200, '#3a4a78', 0.4, 7, 4); ctx.restore();
        ctx.fillStyle = '#10141e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = wx; x <= wx + ww; x += 20) ctx.lineTo(x, wy + wh - 50 - Math.abs(Math.sin(x * 0.05)) * 50); ctx.lineTo(wx + ww, wy + wh); ctx.fill();   // roofs outside
        ctx.strokeStyle = '#0c0a08'; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        ttCracks(ctx, wx + 70, wy + 80, 2, 60, 3, 'rgba(200,210,255,0.4)');
        const cw = Math.sin(t * 0.9) * 10 + fbm(t * 0.6, 3) * 8; ctx.fillStyle = lg(ctx, wx - 60, 0, wx + 40, 0, [[0, '#2a1218'], [0.5, '#5a2a30'], [1, '#2a1018']]); ctx.beginPath(); ctx.moveTo(wx - 70, wy - 40); ctx.lineTo(wx + 50, wy - 40); ctx.quadraticCurveTo(wx + 30 + cw, wy + 200, wx + 60 + cw * 1.5, wy + wh + 80); ctx.lineTo(wx - 60, wy + wh + 80); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(wx - 50 + k * 22, wy - 30); ctx.quadraticCurveTo(wx - 46 + k * 22 + cw * 0.5, wy + 200, wx - 40 + k * 24 + cw, wy + wh + 70); ctx.stroke(); }
        ttShaft(ctx, [[wx, wy], [wx + ww, wy], [wx + ww - 200, FY + 300], [wx - 520, FY + 300]], '#a9bcff', 0.12);
        // crucifix and a framed print over the bed
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(196, 300, 14, 120); ctx.fillRect(170, 330, 66, 12); ctx.fillStyle = '#4a3a24'; ctx.fillRect(-180, 340, 180, 140); ctx.fillStyle = '#9a8a6a'; ctx.fillRect(-168, 352, 156, 116); ctx.fillStyle = 'rgba(40,30,20,0.5)'; ctx.fillRect(-150, 380, 120, 70);
        // shelf with bottles (the doctor's remedies), a basin on a stand at the right
        ttShelf(ctx, 940, 760, 220, 21, 0.2);
        // candle light on the walls (warm, flickering) vs moon blue; the oppression darkens it all
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, -60, 980, 20, 1100, [[0, `rgba(255,180,100,${0.36 * ck * fl})`], [0.4, `rgba(200,110,50,${0.12 * ck * fl})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1200, -900, 3600, 3200); ctx.restore();
        ctx.fillStyle = `rgba(4,6,18,${0.35 + 0.35 * op + 0.25 * (1 - ck)})`; ctx.fillRect(-1200, -900, 3600, 3200);
    });
    layer(ctx, cam, 1.0, () => {   // floor boards, a rag rug
        ctx.fillStyle = '#1e140c'; ctx.fillRect(-1200, FY, 3600, 1400); for (let k = 0; k < 30; k++) { const u = k / 30, y = FY + Math.pow(u, 1.6) * 1200; ctx.strokeStyle = 'rgba(6,4,2,0.7)'; ctx.lineWidth = 1 + u * 3; ctx.beginPath(); ctx.moveTo(-1200, y); ctx.lineTo(2400, y); ctx.stroke(); }
        ttGrime(ctx, -1200, FY, 3600, 1400, 1, 19, 1.3);
        ctx.fillStyle = 'rgba(60,30,40,0.6)'; ctx.beginPath(); ctx.ellipse(460, FY + 380, 460, 80, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,120,90,0.25)'; ctx.lineWidth = 4; for (let n = 1; n < 4; n++) { ctx.beginPath(); ctx.ellipse(460, FY + 380, 460 - n * 90, 80 - n * 18, 0, 0, TAU); ctx.stroke(); }
        ttPool(ctx, 300, FY + 260, 600, 160, '#a9bcff', 0.12); ttPool(ctx, -40, FY + 160, 500, 130, '#ffb060', 0.25 * ck * fl);
        ctx.fillStyle = `rgba(4,6,18,${0.3 + 0.35 * op + 0.2 * (1 - ck)})`; ctx.fillRect(-1200, FY, 3600, 1400);
    });
}
// the bed: a heavy wooden frame, a straw mattress with a rumpled linen sheet, two pillows; the quilt pushed to the
// foot and half on the floor. Returns the mattress top line {x0, x1, y, headX}.
function ttBedW(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // headboard (left) and footboard
    for (const [bx, h] of [[-40, 420], [1040, 300]]) { ttBeam(ctx, bx - 26, -h, 52, h + 10, '#3a2210', 0.6, bx + 3, true); ctx.fillStyle = '#2a180c'; ellipse(ctx, bx, -h, 34, 14); ctx.fill(); }
    ttFillTile(ctx, ttPlankTile('#4a2c16', true), -20, -360, 50, 300, 0.5);
    ctx.fillStyle = lg(ctx, 0, -150, 0, -40, [[0, '#4a2e18'], [1, '#1e1208']]); ctx.fillRect(-30, -150, 1080, 110);   // side rail
    ctx.strokeStyle = 'rgba(255,200,150,0.12)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -148); ctx.lineTo(1050, -148); ctx.stroke();
    // the far half of the mattress seen from slightly above: a lit sheet plane (so an arched back shows sheet under it, not a void)
    ctx.fillStyle = lg(ctx, 0, -330, 0, -230, [[0, '#9a9488'], [1, '#e2dccf']]); ctx.beginPath(); ctx.moveTo(10, -232); ctx.lineTo(30, -320); for (let k = 0; k <= 20; k++) ctx.lineTo(30 + k * 50, -322 + Math.sin(k * 2.1) * 6); ctx.lineTo(1030, -232); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,80,70,0.3)'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(80 + k * 80, -310); ctx.quadraticCurveTo(110 + k * 80, -280, 70 + k * 82, -236); ctx.stroke(); }
    ttBeam(ctx, 20, -340, 1000, 18, '#3a2210', 0.5, 77);
    // mattress + sheet (rumpled folds), the pillows
    ctx.fillStyle = lg(ctx, 0, -250, 0, -140, [[0, '#d8d2c4'], [1, '#8a8476']]); ctx.beginPath(); ctx.moveTo(-10, -150); ctx.lineTo(-10, -222); for (let k = 0; k <= 20; k++) ctx.lineTo(k * 52, -236 + Math.sin(k * 1.7) * 5); ctx.lineTo(1040, -150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ece6da'; ctx.beginPath(); ctx.moveTo(-10, -150); ctx.lineTo(1040, -150); ctx.lineTo(1040, -110); for (let k = 0; k <= 16; k++) ctx.lineTo(1040 - k * 66, -104 + Math.sin(k * 2.3) * 14 + (k % 2) * 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 2.5; for (let k = 0; k < 14; k++) { const fx = 40 + k * 70; ctx.beginPath(); ctx.moveTo(fx, -226); ctx.quadraticCurveTo(fx + 20, -180, fx - 10, -112 + (k % 3) * 6); ctx.stroke(); }
    for (const [px, w] of [[90, 160], [130, 150]]) { ctx.fillStyle = lg(ctx, 0, -300, 0, -220, [[0, '#f4efe4'], [1, '#a8a294']]); ctx.beginPath(); ctx.ellipse(px, -262, w * 0.6, 44, -0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,80,70,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    // the quilt: pushed off to the foot, a patchwork, hanging over the edge to the floor
    if (o.quilt !== false) { ctx.save(); ctx.beginPath(); ctx.moveTo(780, -240); ctx.quadraticCurveTo(900, -290, 1040, -250); ctx.lineTo(1060, -150); ctx.quadraticCurveTo(1090, 0, 1080, 110); ctx.lineTo(760, 120); ctx.quadraticCurveTo(740, -20, 780, -240); ctx.closePath(); ctx.clip();
        const r = rngFrom(23); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = ['#7a3a32', '#3a4a6a', '#c8b890', '#5a6a3a', '#8a6a4a', '#9a4a3a'][Math.floor(r() * 6)]; ctx.fillRect(740 + i * 60, -300 + j * 54, 60, 54); }
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(740, -150, 400, 300); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(780 + k * 50, -260); ctx.quadraticCurveTo(800 + k * 50, -100, 770 + k * 56, 110); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
    return { x0: x + 60 * s, x1: x + 980 * s, y: y - 232 * s, headX: x + 110 * s, s };
}
// the nightstand: the candle (o.candle 0..1, o.snuff: time of snuffing for the smoke), a basin and jug, a cloth, the tin cup
function ttNightstand(ctx, t, x, y, s, o = {}) {
    const ck = o.candle ?? 1, fl = 0.82 + 0.18 * fbm(t * 4.1, 8);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, '#4a2e18'], [0.5, '#3a2212'], [1, '#160c06']]); ctx.fillRect(-110, -330, 220, 330); ctx.fillStyle = '#5a3a20'; ctx.fillRect(-124, -344, 248, 22); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 4; ctx.strokeRect(-90, -280, 180, 120); ctx.fillStyle = '#a88a40'; ellipse(ctx, 0, -220, 7, 7); ctx.fill();
    // jug and basin, a folded cloth, a bottle
    ctx.fillStyle = lg(ctx, 20, 0, 110, 0, [[0, '#8a8478'], [0.4, '#e8e2d4'], [1, '#6a6458']]); ctx.beginPath(); ctx.ellipse(60, -352, 56, 12, 0, 0, Math.PI); ctx.lineTo(4, -352); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, -352); ctx.quadraticCurveTo(20, -430, 50, -450); ctx.lineTo(80, -450); ctx.quadraticCurveTo(100, -430, 90, -352); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8d0c0'; ctx.fillRect(-100, -360, 70, 16); ctx.fillStyle = lg(ctx, -30, 0, 0, 0, [[0, '#2a3a2a'], [0.5, '#5a7a5a'], [1, '#1a2a1a']]); ctx.beginPath(); ctx.roundRect(-34, -420, 26, 70, [6, 6, 2, 2]); ctx.fill();
    // the candle in a chamberstick
    const cx = -70, cy = -360; ctx.fillStyle = '#8a7030'; ellipse(ctx, cx, cy, 34, 9); ctx.fill(); ctx.fillStyle = lg(ctx, cx - 10, 0, cx + 10, 0, [[0, '#c8b890'], [0.4, '#f4ecd8'], [1, '#a89870']]); ctx.fillRect(cx - 9, cy - 70, 18, 70); ctx.fillStyle = 'rgba(240,230,200,0.9)'; ellipse(ctx, cx + 6, cy - 50, 4, 12); ctx.fill();
    ctx.restore();
    const fxp = x + cx * s, fyp = y + (cy - 72) * s;
    if (ck > 0) { flame(ctx, fxp, fyp, 13 * s, 38 * s * ck, t, ck, 4); glow(ctx, fxp, fyp - 14 * s, 360 * s, '#ffc27a', 0.5 * ck * fl); glow(ctx, fxp, fyp - 14 * s, 60 * s, '#fff0c8', 0.6 * ck); }
    if (o.snuff != null && t > o.snuff) { const d = t - o.snuff; ctx.save(); ctx.strokeStyle = `rgba(200,200,210,${0.5 * Math.exp(-d / 1.4)})`; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(fxp, fyp); for (let k = 1; k < 20; k++) ctx.lineTo(fxp + Math.sin(k * 0.6 + d * 3) * k * 2.4 * s, fyp - k * 14 * s * Math.min(1, d * 1.5)); ctx.stroke(); ctx.restore(); glow(ctx, fxp, fyp, 20 * s, '#ff6a2a', 0.7 * Math.exp(-d / 0.5)); }
    return [fxp, fyp];
}

// ============================================================================ THE PATIENT ON THE BED (side view)
// Opisthotonus drawn so it reads: the man lies ON the sheet in his nightshirt (the quilt is thrown off), seen from the
// side, head to the left. k 0..1: the back bows up off the mattress, the weight goes onto the back of the head and the
// heels, the head is driven back (chin to the ceiling), the arms go rigid with clenched fists, the feet point.
// bed: the object returned by ttBedW. sp: spasm tremor 0..1. Returns key points (face, chest, hand) for the shot.
function ttArchBody(ctx, bed, P, k, ex, Lt, t, o = {}) {
    const s = bed.s * (o.scale ?? 1), y0 = bed.y + 6 * s, x0 = bed.headX - 20 * s, sp = o.spasm ?? 0, S = P.skin;
    const jit = i => sp ? (Math.sin(t * 37 + i * 1.7) + Math.sin(t * 53 + i)) * 1.6 * sp * s : 0;
    const L = 860 * s, bow = 150 * k * s;
    // the back line: x along the bed, height above the mattress. 0 head ... 1 heel
    const at = u => { const x = x0 + u * L; const lift = u < 0.12 ? 0 : u > 0.9 ? 0 : Math.pow(Math.sin(Math.PI * (u - 0.12) / 0.78), 0.8) * bow * (u > 0.62 ? 0.6 + 0.4 * (0.9 - u) / 0.28 : 1); return [x, y0 - lift - (u < 0.2 ? 6 * s : 0)]; };
    // thickness (back to front) per u: head ~, neck, chest, belly, hips, thigh, knee, shin, foot
    const TH = [[0.12, 70], [0.18, 60], [0.26, 160], [0.4, 150], [0.5, 120], [0.58, 130], [0.66, 90], [0.76, 70], [0.86, 56], [0.9, 50]];
    const th = u => { for (let i = 0; i < TH.length - 1; i++) if (u <= TH[i + 1][0]) return lerp(TH[i][1], TH[i + 1][1], clamp((u - TH[i][0]) / (TH[i + 1][0] - TH[i][0]))) * s; return TH[TH.length - 1][1] * s; };
    const back = [], front = []; for (let i = 0; i <= 40; i++) { const u = 0.15 + i / 40 * 0.75, [x, y] = at(u); back.push([x, y + jit(i)]); front.push([x, y - th(u) + jit(i + 9)]); }
    // shadow on the sheet under the arch (the gap reads as air), contact shadows at the head and heels
    ctx.fillStyle = 'rgba(30,24,40,0.28)'; ctx.beginPath(); back.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.lineTo(back[back.length - 1][0], y0 + 4 * s); ctx.lineTo(back[0][0], y0 + 4 * s); ctx.closePath(); ctx.globalAlpha = k; ctx.fill(); ctx.globalAlpha = 1;
    contactShadow(ctx, x0 + 0.88 * L, y0 + 2 * s, 70 * s, 0.5); contactShadow(ctx, x0 + 40 * s, y0, 90 * s, 0.5);
    // far arm (rigid, beside the body, fist) - mostly hidden
    const shU = 0.24, sh = at(shU), shP = [sh[0], sh[1] - th(shU) * 0.55];
    // legs: stockinged shins and bare feet pointing (plantar flexion in spasm)
    const kn = at(0.7), an = at(0.88), knP = [kn[0], kn[1] - th(0.7) * 0.5], anP = [an[0], an[1] - th(0.88) * 0.5];
    ctx.fillStyle = ttLimbG(ctx, knP[0], knP[1], anP[0], anP[1], 34 * s, '#d8cfbc', 0.1, -0.4); tube(ctx, knP[0], knP[1], anP[0], anP[1], 40 * s, 28 * s, 3, -1); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.translate(anP[0], anP[1]); ctx.rotate(-0.15 - 0.6 * k); ctx.fillStyle = lg(ctx, 0, -30 * s, 0, 30 * s, [[0, S.light], [0.5, S.base], [1, S.dark]]); ctx.beginPath(); ctx.moveTo(-10 * s, -26 * s); ctx.quadraticCurveTo(60 * s, -34 * s, 96 * s, -12 * s); ctx.quadraticCurveTo(104 * s, 6 * s, 90 * s, 16 * s); ctx.quadraticCurveTo(30 * s, 28 * s, -16 * s, 26 * s); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 1.5; for (let n = 0; n < 4; n++) { ctx.beginPath(); ctx.moveTo(86 * s, -10 * s + n * 7 * s); ctx.lineTo(96 * s, -8 * s + n * 7 * s); ctx.stroke(); } ctx.restore();
    // the nightshirt (neck to just below the knee): back and front contours, folds that pull taut over the arch
    const shirtEnd = 28; ctx.beginPath(); for (let i = 0; i <= shirtEnd; i++) { const q = front[i]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } for (let i = shirtEnd; i >= 0; i--) { const q = back[i]; ctx.lineTo(q[0], q[1] + 4 * s); } ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, y0 - bow - 160 * s, 0, y0, [[0, '#f4eee2'], [0.5, '#d4ccbc'], [1, '#8a8274']]); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = `rgba(90,80,70,${0.35 + 0.25 * k})`; ctx.lineWidth = 2.5; for (let i = 2; i < shirtEnd; i += 3) { const a = front[i], b = back[Math.min(shirtEnd, i + 2)]; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 6 * s); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5) + 14 * s * k, lerp(a[1], b[1], 0.5), b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = col(Lt.rim || '#a9bcff', 0.18); ctx.beginPath(); front.slice(0, shirtEnd + 1).forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + 10 * s) : ctx.moveTo(q[0], q[1] + 10 * s)); front.slice(0, shirtEnd + 1).reverse().forEach(q => ctx.lineTo(q[0], q[1] - 4)); ctx.fill(); ctx.restore();
    // neck: extended, the cords standing out; the head thrown back on the pillow
    const nU = 0.16, nb = at(nU), nTop = [nb[0], nb[1] - th(nU) * 0.6], hc = [x0 + 36 * s, y0 - 70 * s - 20 * k * s];
    ctx.fillStyle = lg(ctx, 0, nTop[1] - 60 * s, 0, nb[1], [[0, S.light], [1, S.dark]]); tube(ctx, nTop[0] + 20 * s, nTop[1], hc[0] + 30 * s, hc[1] + 10 * s, 36 * s, 32 * s); ctx.fill();
    if (k > 0.2) { ctx.strokeStyle = col(S.dark, 0.5 * k); ctx.lineWidth = 3 * s; for (const o_ of [-10, 8]) { ctx.beginPath(); ctx.moveTo(nTop[0] + 30 * s, nTop[1] + o_ * s); ctx.lineTo(hc[0] + 50 * s, hc[1] - 10 * s + o_ * s); ctx.stroke(); } }
    ctx.save(); ctx.translate(hc[0] + jit(50) * 0.5, hc[1] + jit(51) * 0.5); ctx.rotate(-Math.PI / 2 - 0.6 * k - 0.1); ttProfile2(ctx, 0.62 * s, P, ex, Lt, t); ctx.restore();
    // near arm: shoulder -> elbow bent a little, rigid, held off the sheet; the fist clenched
    const el = [shP[0] + 120 * s, shP[1] + 46 * s - 20 * k * s + jit(60)], hd = [el[0] + 120 * s, el[1] - 6 * s - 30 * k * s + jit(61)];
    ctx.fillStyle = ttLimbG(ctx, shP[0], shP[1], el[0], el[1], 32 * s, '#e8e0d0', 0.05, -0.5); tube(ctx, shP[0], shP[1], el[0], el[1], 36 * s, 28 * s, 4, 1); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ttLimbG(ctx, el[0], el[1], hd[0], hd[1], 24 * s, S.base, 0, -0.5); tube(ctx, el[0], el[1], hd[0], hd[1], 26 * s, 18 * s, 6, -1); ctx.fill(); ctx.stroke();
    if (k > 0.3) { ctx.strokeStyle = col(S.dark, 0.4 * k); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lerp(el[0], hd[0], 0.2), lerp(el[1], hd[1], 0.2) - 6 * s); ctx.lineTo(lerp(el[0], hd[0], 0.8), lerp(el[1], hd[1], 0.8) - 4 * s); ctx.stroke(); }
    ttHand(ctx, hd[0] + 20 * s, hd[1] - 4 * s, 0.4 * s, Math.atan2(hd[1] - el[1], hd[0] - el[0]) + Math.PI / 2, 1, S, { x: Lt.x ?? -0.6, rim: '#fff0c8' }, { arm: false, curl: 1, spread: 0, back: true });
    return { face: [hc[0] + 40 * s, hc[1] - 60 * s], chest: front[6], hand: hd, heel: anP, apex: front[16] };
}

// a proper profile head (face toward +x, crown toward -y), for the patient lying in bed. About 250 px tall at s = 1.
// risus pulls the mouth corner back and bares the teeth; lock clenches the jaw (the masseter bulges); spasm widens the
// eye and lifts the brow; tears run back toward the ear (he is lying down).
function ttProfile2(ctx, s, P, e, Lt, t = 0) {
    e = Object.assign({}, TT_EX0, e); const S = ttSkinMod(P.skin, e), rs = clamp(e.risus || 0), lk = clamp(e.lock || e.clench || 0), sp = clamp(e.spasm || 0), hairC = P.hairCol || '#3a2216';
    ctx.save(); ctx.scale(s, s);
    const head = [[-40, 112], [-66, 60], [-94, -6], [-84, -88], [-28, -130], [38, -122], [78, -86], [90, -46], [84, -30], [116, 8], [112, 16], [94, 20], [86, 24],
        [92 - 8 * rs, 34], [82 - 10 * rs, 42], [90 - 5 * rs, 50], [80, 62], [90, 82], [74, 102], [34, 108], [-6, 84], [-24, 90]];
    smoothPath(ctx, head, true, 0.6); ctx.fillStyle = lg(ctx, -90, -120, 110, 100, [[0, shade(S.base, 0.45)], [0.55, S.base], [1, tint(S.base, 0.12)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(26,14,8,0.75)'; ctx.lineWidth = 3 / s * 0.9; ctx.stroke();
    ctx.save(); smoothPath(ctx, head, true, 0.6); ctx.clip();
    // form: cheek bone light, the hollow under it, jaw shadow, the knotted masseter, stubble, sweat
    ctx.fillStyle = rg(ctx, 52, -6, 4, 50, [[0, col(S.light, 0.4)], [1, col(S.light, 0)]]); ctx.fillRect(-120, -140, 260, 260);
    ctx.fillStyle = rg(ctx, 30, 40, 4, 46, [[0, col(S.dark, 0.25 + 0.2 * rs)], [1, col(S.dark, 0)]]); ctx.fillRect(-120, -140, 260, 260);
    ctx.fillStyle = rg(ctx, 6, 52, 2, 34 + 8 * lk, [[0, col(S.dark, 0.18 + 0.25 * lk)], [0.6, col(S.light, 0.12 * lk)], [1, col(S.dark, 0)]]); ctx.fillRect(-120, -140, 260, 260);
    ctx.fillStyle = 'rgba(40,26,20,0.18)'; ctx.beginPath(); ctx.moveTo(-10, 70); ctx.quadraticCurveTo(40, 110, 92, 84); ctx.lineTo(80, 64); ctx.quadraticCurveTo(40, 80, 0, 50); ctx.fill();   // stubble
    for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(255,250,240,0.5)'; ellipse(ctx, 40 + hash(k * 3) * 40, -100 + hash(k * 7) * 40, 2.4, 3.2); ctx.fill(); }
    // nasolabial fold: deep and straight in risus
    ctx.strokeStyle = col(S.dark, 0.45 + 0.3 * rs); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(90, 18); ctx.quadraticCurveTo(70 - 6 * rs, 30, 72 - 10 * rs, 50); ctx.stroke();
    ctx.restore();
    // hair: back and crown, hairline, sideburn, ear left visible
    ctx.fillStyle = hairC; ctx.beginPath(); ctx.moveTo(-60, 66); ctx.quadraticCurveTo(-104, 10, -96, -60); ctx.quadraticCurveTo(-80, -136, -10, -138); ctx.quadraticCurveTo(50, -138, 74, -100); ctx.quadraticCurveTo(40, -104, 22, -88); ctx.quadraticCurveTo(0, -60, 4, -30); ctx.lineTo(0, 10); ctx.quadraticCurveTo(-20, 0, -30, -14); ctx.quadraticCurveTo(-46, 30, -34, 70); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(tint(hairC, 0.25), 0.5); ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(56 - k * 10, -124 + k * 2); ctx.quadraticCurveTo(-10 - k * 6, -100 + k * 8, -70 - k * 2, -20 + k * 7); ctx.stroke(); }
    // ear
    ctx.fillStyle = shade(S.base, 0.15); ctx.beginPath(); ctx.moveTo(-18, -26); ctx.quadraticCurveTo(-48, -30, -44, 4); ctx.quadraticCurveTo(-40, 30, -16, 28); ctx.quadraticCurveTo(-8, 0, -18, -26); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.7); ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, -14); ctx.quadraticCurveTo(-36, -10, -32, 8); ctx.stroke();
    // eye: wide in spasm, staring; upper lid, lashes; the brow lifted and knotted
    const ew = 1 + 0.35 * sp; ctx.fillStyle = '#f2ece2'; ctx.beginPath(); ctx.moveTo(56, -34); ctx.quadraticCurveTo(68, -44 * ew, 80, -34); ctx.quadraticCurveTo(70, -26, 56, -34); ctx.fill();
    ctx.fillStyle = P.iris || '#5d7a8e'; ellipse(ctx, 73, -36, 5.5, 6 * ew); ctx.fill(); ctx.fillStyle = '#100808'; ellipse(ctx, 75, -36, 2.6, 3); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, 74, -38, 1.2, 1.2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,6,0.9)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(54, -34); ctx.quadraticCurveTo(68, -46 * ew, 82, -34); ctx.stroke();
    ctx.strokeStyle = shade(hairC, 0.2); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(52, -50 - 8 * sp); ctx.quadraticCurveTo(70, -58 - 10 * sp - 6 * (e.browUp || 0), 88, -50); ctx.stroke();
    if (e.tear > 0.05) { ctx.strokeStyle = `rgba(220,235,255,${0.55 * e.tear})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(58, -32); ctx.quadraticCurveTo(30, -26, 0, -10); ctx.stroke(); }
    // the bared teeth of the risus, lips stretched thin
    if (rs > 0.05) { ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(82 - 10 * rs, 36); ctx.lineTo(91 - 6 * rs, 34); ctx.lineTo(92 - 5 * rs, 48); ctx.lineTo(82 - 10 * rs, 46); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a1a14'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(81 - 10 * rs, 41); ctx.lineTo(93 - 5 * rs, 41); for (let k = 0; k < 3; k++) { ctx.moveTo(84 - 9 * rs + k * 3, 35); ctx.lineTo(84 - 9 * rs + k * 3, 47); } ctx.stroke(); }
    ctx.strokeStyle = col(shade(S.base, 0.5), 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(86, 24); ctx.quadraticCurveTo(92 - 8 * rs, 30, 90 - 8 * rs, 35); ctx.moveTo(90 - 5 * rs, 48); ctx.quadraticCurveTo(92 - 4 * rs, 54, 84, 58); ctx.stroke();
    // rims: the moon from above, the candle from the face side
    ctx.save(); ctx.globalCompositeOperation = 'screen'; smoothPath(ctx, head, true, 0.6); ctx.strokeStyle = col(Lt.rim || '#a9bcff', 0.5); ctx.lineWidth = 6; ctx.save(); ctx.beginPath(); ctx.rect(30, -150, 120, 300); ctx.clip(); smoothPath(ctx, head, true, 0.6); ctx.stroke(); ctx.restore(); ctx.restore();
    ctx.restore();
}
