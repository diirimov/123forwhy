// ============================================================================
// MANICHAEISM — a Sasanian courtyard (iwan, stucco, cypress), the cosmos split into light and darkness,
// the two cosmic powers (a visualisation of the belief), light trapped in matter, the luminous human,
// the Elect freeing light to the moon and sun, and the historical map of the religion's spread.
// Palette: ivory, luminous gold, deep violet, cosmic black.
// ============================================================================
'use strict';
const MA = { ivory: '#f3ead6', gold: '#f2c463', violet: '#3a1a5a', violetD: '#14061f', black: '#030208' };
const LMA = { x: -0.4, warm: '#ffe2a8', rim: '#fff0c8', k: 1 };

// Sasanian courtyard: great pointed iwan arch with stucco ornament, brick walls, cypresses, evening glow
function maniCourt(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#2a1a4a'); g.addColorStop(0.5, '#a86a5a'); g.addColorStop(1, '#f2c880');
    ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, 2000);
    glow(ctx, 540, 1150, 800, '#ffd08a', 0.5);
    // walls with brick courses
    ctx.fillStyle = '#c9a070'; ctx.fillRect(-300, 300, W + 600, 1100);
    ctx.strokeStyle = 'rgba(90,60,30,0.25)'; ctx.lineWidth = 2; for (let y = 320; y < 1400; y += 26) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); for (let x = -300 + ((y / 26) % 2) * 30; x < W + 300; x += 60) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke(); } }
    // the iwan: a great pointed vault opening
    ctx.fillStyle = '#5a3a2a'; ctx.beginPath(); ctx.moveTo(200, 1400); ctx.lineTo(200, 760); ctx.quadraticCurveTo(220, 380, 540, 260); ctx.quadraticCurveTo(860, 380, 880, 760); ctx.lineTo(880, 1400); ctx.closePath(); ctx.fill();
    const ig = ctx.createLinearGradient(0, 300, 0, 1400); ig.addColorStop(0, '#2a1a2a'); ig.addColorStop(1, '#7a5040'); ctx.fillStyle = ig;
    ctx.beginPath(); ctx.moveTo(250, 1400); ctx.lineTo(250, 780); ctx.quadraticCurveTo(270, 430, 540, 320); ctx.quadraticCurveTo(810, 430, 830, 780); ctx.lineTo(830, 1400); ctx.closePath(); ctx.fill();
    // stucco band: interlaced roundels (Sasanian ornament) framing the arch
    ctx.strokeStyle = '#e8d0a0'; ctx.lineWidth = 4;
    for (let i = 0; i < 26; i++) { const u = i / 25, a = Math.PI * (1 - u); const x = 540 + Math.cos(a) * 340 * (u < .5 ? 1 : 1), y = 800 - Math.sin(a) * 500 * (0.94 + 0.06 * Math.sin(u * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#e8d0a0'; [190, 890].forEach(x => { for (let y = 780; y < 1400; y += 50) { ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); } });
    // hanging lamps in the iwan
    [400, 540, 680].forEach((x, i) => { ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x, 560 + i % 2 * 40); ctx.stroke(); flame(ctx, x, 560 + i % 2 * 40, 16, 34, t, 1, i + 20); glow(ctx, x, 560 + i % 2 * 40, 120, '#ffd08a', 0.4); });
    // cypresses
    cypress(ctx, 60, 1420, 760, 90, '#1a2a1a'); cypress(ctx, 1020, 1420, 760, 90, '#1a2a1a');
    // floor: patterned tiles
    ctx.fillStyle = '#8a6040'; ctx.fillRect(-300, 1400, W + 600, 700);
    for (let r = 0; r < 8; r++) for (let c = -2; c < 14; c++) { const y = 1400 + r * r * 9 + r * 30, x = c * 100 - r * 20 + (r % 2) * 50; ctx.fillStyle = (r + c) % 2 ? 'rgba(40,60,90,0.35)' : 'rgba(240,210,150,0.18)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y + 15 + r * 3); ctx.lineTo(x, y + 30 + r * 6); ctx.lineTo(x - 50, y + 15 + r * 3); ctx.closePath(); ctx.fill(); }
}

// cosmos: the universe torn into Light (gold, upper-left) and Darkness (violet-black, lower-right)
function cosmosSplit(ctx, t, k, seam = 0) {
    fill(ctx, MA.black);
    stars(ctx, t, 1, 51, 300, [0, 0, W, H], '#d8d0ff');
    if (k <= 0) return;
    const ang = -0.55 + seam * 0.0, cx = 540, cy = 960;
    const nx = Math.cos(ang), ny = Math.sin(ang);
    const gap = 40 * k;
    // light half
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - nx * 3000 - ny * gap, cy - ny * 3000 + nx * gap); ctx.lineTo(cx + nx * 3000 - ny * gap, cy + ny * 3000 + nx * gap); ctx.lineTo(cx + nx * 3000 - ny * 3000, cy + ny * 3000 - nx * -3000); ctx.lineTo(-3000, -3000); ctx.closePath();
    ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    const off = 1000 * (1 - k);
    let g = ctx.createLinearGradient(0, -1600, 0, -gap); g.addColorStop(0, '#5a3a10'); g.addColorStop(0.6, '#f2b84a'); g.addColorStop(1, '#fff6d8');
    ctx.fillStyle = g; ctx.globalAlpha = k; ctx.fillRect(-2000, -1600 - off, 4000, 1600 - gap);
    g = ctx.createLinearGradient(0, gap, 0, 1600); g.addColorStop(0, '#5a2a8a'); g.addColorStop(0.4, '#2a0a4a'); g.addColorStop(1, '#05010a');
    ctx.fillStyle = g; ctx.fillRect(-2000, gap + off, 4000, 1600);
    // nebulae: billowing light above, violet storm below
    for (let q = 0; q < 9; q++) { glow(ctx, -900 + q * 230 + Math.sin(t * 0.4 + q) * 60, -500 - (q % 3) * 260, 420, q % 2 ? '#fff0c0' : '#ffb84a', 0.35 * k); glow(ctx, -900 + q * 230 + Math.cos(t * 0.5 + q) * 60, 500 + (q % 3) * 260, 420, q % 2 ? '#6a2aaa' : '#2a0a5a', 0.55 * k); }
    godRays(ctx, -600, -900, 20, 1800, t, '#fff2d0', 0.16 * k, Math.PI * 0.6, 0.1, 31);
    // the seam crackles with energy
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = i ? 'rgba(255,240,200,0.45)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = i ? 8 : 2.5; ctx.beginPath(); for (let x = -1300; x <= 1300; x += 40) ctx.lineTo(x, Math.sin(x * 0.02 + t * 9 + i) * 10 * k + fbm(x * 0.01 + t * 3, i) * 18 * k); ctx.stroke(); }
    ctx.restore();
}
// the two cosmic powers (visualised): a radiant giant of light and a smoky colossus of darkness
function powerOfLight(ctx, x, y, s, t, k = 1, reach = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = k;
    glow(ctx, 0, -300, 900, '#ffe2a0', 0.6); glow(ctx, 0, -300, 400, '#ffffff', 0.5);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, -700, 0, 400); g.addColorStop(0, 'rgba(255,255,240,0.95)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-60, -600); ctx.bezierCurveTo(-200, -560, -260, -300, -300, 400); ctx.lineTo(300, 400); ctx.bezierCurveTo(260, -300, 200, -560, 60, -600); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -660, 90, 0, TAU); ctx.fill();
    // arms of light reaching toward the darkness
    ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 60; ctx.beginPath(); ctx.moveTo(150, -440); ctx.quadraticCurveTo(350 + 200 * reach, -400 - 100 * reach, 480 + 300 * reach, -260); ctx.stroke();
    ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(-150, -440); ctx.quadraticCurveTo(-300, -600, -260, -760); ctx.stroke();
    godRays(ctx, 0, -660, 24, 900, t, '#fff0c8', 0.18, TAU, t * 0.1, 3);
    ctx.restore();
}
function powerOfDark(ctx, x, y, s, t, k = 1, reach = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = k;
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; glow(ctx, Math.cos(a + t * 0.3) * 260, -260 + Math.sin(a * 2 + t * 0.4) * 300, 380, '#2a0a3a', 0.9, 'source-over'); }
    ctx.fillStyle = '#08020e'; ctx.beginPath(); ctx.moveTo(-80, -620); ctx.bezierCurveTo(-320, -560, -380, -200, -420, 420); ctx.lineTo(420, 420); ctx.bezierCurveTo(380, -200, 320, -560, 80, -620); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -680, 110, 0, TAU); ctx.fill();
    // horns of smoke + ember eyes
    ctx.strokeStyle = '#08020e'; ctx.lineCap = 'round';
    for (let q = 0; q < 7; q++) { const a = -Math.PI / 2 + (q - 3) * 0.32; ctx.lineWidth = 26 - q % 3 * 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 90, -680 + Math.sin(a) * 90); ctx.quadraticCurveTo(Math.cos(a) * 220 + Math.sin(t * 1.7 + q) * 30, -680 + Math.sin(a) * 220, Math.cos(a) * 300 + Math.sin(t * 2.3 + q * 2) * 50, -680 + Math.sin(a) * 320); ctx.stroke(); }   // tendrils of smoke
    ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(-180, -440); ctx.quadraticCurveTo(-380 - 200 * reach, -420 - 80 * reach, -520 - 300 * reach, -260); ctx.stroke();
    [-1, 1].forEach(sd => { glow(ctx, sd * 40, -690, 70, '#ff3a6a', 0.9); ctx.fillStyle = '#ffb0c0'; ellipse(ctx, sd * 40, -690, 16, 7); ctx.fill(); });
    smoke(ctx, 0, 300, 900, 1400, t, 0.8, '#1a0628', 7);
    ctx.restore();
}
// light trapped in matter: mountains, trees, rocks and bodies, each with embedded glowing particles
function trappedWorld(ctx, t, k, glowK = 1) {
    const g = ctx.createLinearGradient(0, -800, 0, H); g.addColorStop(0, '#05020c'); g.addColorStop(0.6, '#2a1040'); g.addColorStop(1, '#100618');
    ctx.fillStyle = g; ctx.fillRect(-200, -900, W + 400, H + 1100);
    stars(ctx, t, 1, 61, 220, [0, -800, W, 900], '#d8d0ff');
    // mountains
    [[0.45, '#1e0c30', 900], [0.6, '#160824', 1100], [0.8, '#0e0418', 1300]].forEach(([sc, c, y0], li) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-100, H); for (let i = 0; i <= 12; i++) ctx.lineTo(-100 + i * 110, y0 - Math.abs(Math.sin(i * 1.3 + li)) * 320 * sc - 60); ctx.lineTo(W + 100, H); ctx.closePath(); ctx.fill();
    });
    // trees
    for (let i = 0; i < 5; i++) { const x = 100 + i * 220, y = 1500 + (i % 2) * 80; ctx.fillStyle = '#0c0614'; ctx.fillRect(x - 8, y - 160, 16, 160); ellipse(ctx, x, y - 200, 90, 110); ctx.fill(); }
    // embedded particles: they pulse on the echo and glow from inside matter
    const r = rngFrom(71);
    for (let i = 0; i < 160; i++) {
        const x = r() * W, y = 900 + r() * 950, s = 2 + r() * 4, ph = r() * TAU;
        const born = r() * 0.9, vis = clamp((k - born) / 0.1);
        if (vis <= 0) continue;
        const pu = 0.6 + 0.4 * Math.sin(t * 2 + ph) + 0.6 * noteOn('bass', t - r() * 0.05, 0.2);
        glow(ctx, x, y, s * 8, '#ffd88a', 0.25 * vis * pu * glowK); ctx.fillStyle = col('#fff6d8', vis * glowK); ellipse(ctx, x, y, s * 0.6, s * 0.6); ctx.fill();
    }
}
// a human silhouette containing luminous particles (the soul as trapped light)
function luminousHuman(ctx, x, y, s, t, k = 1, pulse = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.arc(0, -620, 70, 0, TAU); ctx.moveTo(-60, -540); ctx.bezierCurveTo(-150, -520, -170, -400, -170, -250); ctx.lineTo(-200, -20); ctx.lineTo(-150, -10); ctx.lineTo(-120, -240); ctx.lineTo(-110, 0); ctx.lineTo(-90, 340); ctx.lineTo(-20, 340); ctx.lineTo(0, 40); ctx.lineTo(20, 340); ctx.lineTo(90, 340); ctx.lineTo(110, 0); ctx.lineTo(120, -240); ctx.lineTo(150, -10); ctx.lineTo(200, -20); ctx.lineTo(170, -250); ctx.bezierCurveTo(170, -400, 150, -520, 60, -540); ctx.closePath(); };
    body(); ctx.fillStyle = '#0a0614'; ctx.fill(); ctx.strokeStyle = col('#c8a0ff', 0.5); ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); body(); ctx.clip();
    const r = rngFrom(81);
    for (let i = 0; i < 140; i++) { const px = (r() - 0.5) * 360, py = -700 + r() * 1040, ph = r() * TAU, sz = 2 + r() * 5; const pu = 0.5 + 0.5 * Math.sin(t * 3 + ph) + pulse; const yy = py + Math.sin(t * 0.8 + ph) * 12;
        glow(ctx, px, yy, sz * 9, '#ffd88a', 0.3 * k * pu); ctx.fillStyle = col('#fffae8', k * clamp(pu)); ellipse(ctx, px, yy, sz * 0.6, sz * 0.6); ctx.fill(); }
    glow(ctx, 0, -380, 260, '#ffcf7a', 0.4 * k * (0.7 + pulse));
    ctx.restore();
    ctx.restore();
}
// moon as a vessel filling with liberated light (the Manichaean "ships of light")
function moonVessel(ctx, x, y, r, fillK, t) {
    glow(ctx, x, y, r * 4, '#e8e0ff', 0.35 + 0.3 * fillK);
    ctx.fillStyle = '#2a2440'; ellipse(ctx, x, y, r, r); ctx.fill();
    ctx.save(); ellipse(ctx, x, y, r, r); ctx.clip();
    ctx.fillStyle = '#f4f0ff'; ellipse(ctx, x + r * 2 * (1 - fillK) - r * 0.0, y, r * (0.4 + fillK * 0.6) * 1.0 + r * 0.6, r * 1.02); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ellipse(ctx, x, y, r, r); ctx.stroke();
}

// historical map: the Mediterranean to China (equirectangular, lon -8..128, lat 5..55)
const MAPX = lon => 40 + (lon + 8) / 136 * 1000, MAPY = lat => 380 + (55 - lat) / 50 * 760;
const SEAS = {
    med: [[-5, 36], [-2, 37], [0, 39], [3, 42], [7, 43.5], [10, 44], [12, 41.5], [15.5, 40], [16, 38], [17, 39], [18.5, 40], [16, 41.5], [13.5, 43.5], [12.5, 45.3], [14, 45.3], [16, 43.5], [19.5, 41.8], [20, 39.5], [22, 37], [23.5, 38], [23, 40], [26, 40.8], [28.8, 41], [27, 38.5], [28, 37], [30, 36.3], [32, 36.6], [36, 36.6], [35.8, 34.5], [35, 33], [34.2, 31.3], [32, 31.2], [30, 31.4], [25, 31.8], [20, 31], [19.5, 30.4], [15.5, 31.5], [11, 33.5], [10, 36], [8, 37], [3, 36.8], [0, 35.8], [-5, 35.8]],
    black: [[28, 41.2], [29, 44], [31, 46.5], [33.5, 46], [37, 47], [39, 45], [41.5, 41.5], [36, 41.6], [31, 41.2]],
    caspian: [[47, 44.5], [50, 46.5], [53, 46], [53, 42], [54, 38], [51, 36.8], [49, 37.5], [49, 40], [47.5, 42]],
    gulf: [[48, 30], [50, 30], [52, 27.5], [56, 26.5], [56.5, 24.5], [54, 24], [51.5, 25], [50, 26.5], [48, 29]],
    red: [[32.5, 30], [35, 27.5], [39, 21], [43, 13], [43.5, 12.5], [42, 15], [38, 22], [34, 27]],
    ocean: [[35, 5], [43, 12], [45, 13], [52, 15], [57, 19], [59, 22.5], [57, 25], [62, 25], [67, 24.5], [70, 21], [73, 18], [75, 12], [77, 8], [80, 10], [80, 15], [85, 20], [88, 22], [91, 22], [94, 18], [97, 16], [98, 10], [100, 5]],
    east: [[105, 5], [105, 20], [109, 21], [113, 22.3], [117, 23.5], [120, 26], [121, 30.5], [122, 32], [120, 35], [122, 37], [121.5, 39], [124, 40], [126, 37], [126, 35], [130, 35], [130, 5]],
    atlantic: [[-8, 55], [-8, 35], [-5, 36], [-9, 39], [-9, 43], [-2, 43.5], [-4, 48], [0, 50], [-8, 55]],
};
const CITIES = { rome: [12.5, 41.9, 'Rome'], hippo: [7.8, 36.9, 'Hippo'], alex: [29.9, 31.2, 'Alexandria'], ctes: [44.6, 33.1, 'Ctesiphon'], merv: [61.8, 37.6, 'Merv'], samar: [67, 39.6, 'Samarkand'], turfan: [89.5, 42.9, 'Turfan'], changan: [108.9, 34.3, "Chang'an"], quanzhou: [118.6, 24.9, 'Quanzhou'] };
const ROUTES = [['ctes', 'alex'], ['alex', 'hippo'], ['hippo', 'rome'], ['ctes', 'merv'], ['merv', 'samar'], ['samar', 'turfan'], ['turfan', 'changan'], ['changan', 'quanzhou']];
function historicalMap(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 300, 0, 1500); g.addColorStop(0, '#2a1a3a'); g.addColorStop(1, '#140a20'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // land (parchment-gold, dim)
    ctx.fillStyle = '#9a7a4e'; ctx.fillRect(40, 380, 1000, 760);
    const r = rngFrom(91); for (let i = 0; i < 300; i++) { ctx.fillStyle = `rgba(${r() < .5 ? '30,20,10' : '230,200,150'},${0.04 + r() * 0.05})`; ellipse(ctx, 40 + r() * 1000, 380 + r() * 760, 6 + r() * 30, 3 + r() * 14); ctx.fill(); }
    // seas
    ctx.fillStyle = '#120a26';
    Object.values(SEAS).forEach(poly => { ctx.beginPath(); poly.forEach(([lo, la], i) => i ? ctx.lineTo(MAPX(lo), MAPY(la)) : ctx.moveTo(MAPX(lo), MAPY(la))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(232,200,140,0.5)'; ctx.lineWidth = 2; ctx.stroke(); });
    // frame
    ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 6; ctx.strokeRect(40, 380, 1000, 760); ctx.lineWidth = 2; ctx.strokeRect(52, 392, 976, 736);
    // routes grow (fraction per route given in o.routes), cities light up, then fade (o.fade per city)
    const rk = o.routes || [], fade = o.fade || {};
    ROUTES.forEach(([a, b], i) => {
        const k = clamp(rk[i] || 0); if (k <= 0) return;
        const A = CITIES[a], B = CITIES[b], ax = MAPX(A[0]), ay = MAPY(A[1]), bx = MAPX(B[0]), by = MAPY(B[1]);
        const mx = (ax + bx) / 2, my = (ay + by) / 2 - 40;
        const fd = Math.min(1 - (fade[a] || 0), 1 - (fade[b] || 0));
        ctx.strokeStyle = col('#ffd27a', 0.85 * fd); ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath();
        for (let s = 0; s <= 30 * k; s++) { const u = s / 30, x = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * bx, y = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * my + u * u * by; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
    });
    Object.entries(CITIES).forEach(([key, [lo, la, name]]) => {
        const on = clamp(o.cities?.[key] ?? 0), f = clamp(fade[key] || 0);
        if (on <= 0) return;
        const x = MAPX(lo), y = MAPY(la), a = on * (1 - f);
        glow(ctx, x, y, 90, '#ffd27a', 0.6 * a + 0.1 * on);
        ctx.fillStyle = col(f > 0.5 ? '#8a7a6a' : '#fff2c8', 0.4 + 0.6 * on); ellipse(ctx, x, y, 9, 9); ctx.fill();
        ctx.fillStyle = col('#f3e6cc', 0.85 * on * (1 - f * 0.6)); ctx.font = '700 26px Inter'; ctx.textAlign = 'center'; ctx.fillText(name, x, y - 22);
        if (o.dates && f > 0.05 && o.dates[key]) { ctx.fillStyle = col('#c8a0ff', f); ctx.font = '600 22px Inter'; ctx.fillText(o.dates[key], x, y + 38); }
    });
}
// an illuminated Manichaean manuscript page (after the Turfan fragments): text columns, a painted scene, gold
function manuscript(ctx, x, y, s, rot, t, k = 1, seed = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = k;
    ctx.fillStyle = '#e8dcbc'; ctx.beginPath(); ctx.moveTo(-160, -220); ctx.lineTo(150, -230); ctx.lineTo(165, 200); ctx.quadraticCurveTo(80, 230, -40, 214); ctx.lineTo(-150, 225); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.stroke();
    const r = rngFrom(seed);
    ctx.fillStyle = '#3a2a1e'; for (let l = 0; l < 9; l++) for (let w2 = 0; w2 < 6; w2++) { if (r() < 0.15) continue; ctx.fillRect(-130 + w2 * 45, -190 + l * 22, 30 + r() * 10, 4); }
    ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-130, 20, 260, 150); ctx.fillStyle = '#c8302a'; ctx.fillRect(-130, 20, 260, 14);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#f3ead6'; ellipse(ctx, -90 + i * 60, 110, 18, 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(-104 + i * 60, 76); ctx.lineTo(-90 + i * 60, 30); ctx.lineTo(-76 + i * 60, 76); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8b452'; ellipse(ctx, -90 + i * 60, 60, 14, 14); ctx.fill(); }
    ctx.strokeStyle = '#e8b452'; ctx.lineWidth = 4; ctx.strokeRect(-132, 18, 264, 154);
    ctx.restore();
}
