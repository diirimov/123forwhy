// ============================================================================
// THE GREAT SMOG OF LONDON · OPENING, shots 4-8: the cold, the hearth, the coal, the smoke over the roofs.
// ============================================================================
'use strict';
// soft smoke sprites (three ragged puffs, tinted per use): thousands can be drawn per frame
const GS_PUFFS = {};
function gsPuffSprite(colr, v) { const k = colr + v; if (GS_PUFFS[k]) return GS_PUFFS[k]; const c = mkCanvas(128, 128), x = c.getContext('2d'), im = x.createImageData(128, 128), [R, G, B] = ttHex ? [parseInt(colr.slice(1, 3), 16), parseInt(colr.slice(3, 5), 16), parseInt(colr.slice(5, 7), 16)] : [0, 0, 0];
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const dx = (i - 64) / 64, dy = (j - 64) / 64, d = Math.hypot(dx, dy), n = gsN2(i * 0.05 + v * 9, j * 0.05, 5 + v) * 0.6 + gsN2(i * 0.12, j * 0.12 + v * 7, 9 + v) * 0.4, a = clamp((1 - d) * 1.7 - (1 - n) * 0.9), lit = 0.82 + 0.32 * (0.5 - dy * 0.5) + (n - 0.5) * 0.25, o = (j * 128 + i) * 4;
        im.data[o] = Math.min(255, R * lit); im.data[o + 1] = Math.min(255, G * lit); im.data[o + 2] = Math.min(255, B * lit); im.data[o + 3] = 255 * a * a * (3 - 2 * a); }
    x.putImageData(im, 0, 0); return GS_PUFFS[k] = c; }
// a chimney plume: puffs born at (x, y), rising, widening, bending downwind. s = px per metre
function gsPlume(ctx, t, x, y, s, o = {}) {
    const n = o.n || 14, life = o.life || 5, r = rngFrom(o.seed || 1), h = o.h || 9, wind = o.wind ?? 2.5, c = o.col || '#6e6a68';
    for (let k = 0; k < n; k++) { const p0 = r(), q = r(), u = ((t + 20) / life + k / n + p0 * 0.05) % 1, e = Math.pow(u, 0.75), px = x + (wind * u * u * 2 + (q - 0.5) * u * 1.6 + Math.sin(u * 7 + q * 6 + t * 0.4) * 0.25 * u) * s, py = y - h * e * s, rad = (0.28 + (o.spread || 1.9) * u) * s, a = (o.a || 0.5) * smooth(u / 0.06) * Math.pow(1 - u, 0.9);
        if (px < -rad || px > W + rad || py < -rad || py > H + rad) continue; ctx.globalAlpha = a; ctx.drawImage(gsPuffSprite(c, k % 3), px - rad, py - rad, rad * 2, rad * 2); }
    ctx.globalAlpha = 1;
}
// frost ferns: branching crystals growing inward from the frame's corners, over a milky rime
let GS_FROST = null;
function gsFrostBuild() { const c = mkCanvas(W, H), x = c.getContext('2d'), r = rngFrom(812); x.lineCap = 'round';
    // a plume: a curving midrib, long feathery barbs that sweep forward and taper to the tip, each with its own fine fuzz
    const plume = (px, py, a, len, w) => { const n = Math.ceil(len / 9), cv = (r() - 0.5) * 0.05; let ang = a; for (let k = 0; k < n; k++) { const u = k / n; ang += cv + (r() - 0.5) * 0.05; const nx = px + Math.cos(ang) * 9, ny = py + Math.sin(ang) * 9;
            x.strokeStyle = `rgba(246,251,255,${0.8 * (1 - u * 0.7)})`; x.lineWidth = w * (1 - u) + 0.6; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
            for (const sd of [-1, 1]) { const L = len * 0.3 * Math.pow(1 - u, 0.8) * (0.35 + r() * 0.9), a1 = ang + sd * (0.75 + r() * 0.35), mx = nx + Math.cos(a1) * L * 0.5, my = ny + Math.sin(a1) * L * 0.5, a2 = a1 - sd * (0.25 + r() * 0.3), ex = mx + Math.cos(a2) * L * 0.55, ey = my + Math.sin(a2) * L * 0.55;
                x.strokeStyle = `rgba(236,246,255,${(0.16 + r() * 0.34) * (1 - u * 0.5)})`; x.lineWidth = 0.7 + r() * 1.5 * (1 - u); x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo(mx, my, ex, ey); x.stroke();
                for (let q = 0; q < 5; q++) { const v = 0.2 + r() * 0.8, bx = lerp(nx, ex, v), by = lerp(ny, ey, v), a3 = a2 + (r() - 0.5) * 2.2, l3 = L * 0.16 * (1.2 - v); x.lineWidth = 0.7; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a3) * l3, by + Math.sin(a3) * l3); x.stroke(); } }
            px = nx; py = ny; } };
    for (const [cx, cy, a0, a1] of [[0, 0, 0.15, 1.4], [W, 0, 1.75, 3.0], [0, H, -1.4, -0.15], [W, H, -3.0, -1.75]]) for (let k = 0; k < 5; k++) plume(cx + (r() - 0.5) * 60, cy + (r() - 0.5) * 90, lerp(a0, a1, (k + 0.2 + r() * 0.6) / 5), 170 + r() * 230, 4);
    for (let k = 0; k < 15; k++) { plume(20, 120 + k * 120 + r() * 60, (r() - 0.5) * 1.4, 90 + r() * 150, 3.5); plume(W - 20, 120 + k * 120 + r() * 60, Math.PI + (r() - 0.5) * 1.4, 90 + r() * 150, 3.5); }
    for (let k = 0; k < 9; k++) { plume(60 + k * 120 + r() * 50, 20, 1.57 + (r() - 0.5) * 1.3, 90 + r() * 130, 3.5); plume(60 + k * 120 + r() * 50, H - 40, -1.57 + (r() - 0.5) * 1.3, 90 + r() * 150, 3.5); }
    // the rime itself: granular ice, thick at the frame, breaking up inward along a ragged front
    { const lo = mkCanvas(540, 960), y = lo.getContext('2d'), im = y.createImageData(540, 960); for (let j = 0; j < 960; j++) for (let i = 0; i < 540; i++) { const ex = Math.min(i, 540 - i) / 540, ey = Math.min(j, 960 - j) / 700, d = Math.min(ex, ey) + 0.45 * ex * ey, n = gsN2(i * 0.018, j * 0.018, 3) * 0.5 + gsN2(i * 0.06, j * 0.06, 5) * 0.3 + gsN2(i * 0.22, j * 0.22, 9) * 0.2, a = clamp((n * 0.36 - d) * 6), g = 0.72 + 0.28 * hash(i * 3.1 + j * 7.7), o = (j * 540 + i) * 4; im.data[o] = 226; im.data[o + 1] = 239; im.data[o + 2] = 252; im.data[o + 3] = 215 * a * g; }
        y.putImageData(im, 0, 0); x.globalCompositeOperation = 'destination-over'; x.drawImage(lo, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
    return c; }
function gsFrost(ctx, k) { if (!GS_FROST) GS_FROST = gsFrostBuild(); const c = pooled('gsFrostM', W, H), x = c.getContext('2d');
    const rim = x.createRadialGradient(W / 2, H * 0.47, lerp(860, 330, k), W / 2, H * 0.47, lerp(1080, 620, k)); rim.addColorStop(0, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(255,255,255,1)');
    x.fillStyle = rim; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-in'; x.drawImage(GS_FROST, 0, 0); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(W / 2, H * 0.47, lerp(1000, 560, k), W / 2, H * 0.47, 1180); g.addColorStop(0, 'rgba(214,232,248,0)'); g.addColorStop(1, 'rgba(222,238,252,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 0.95; ctx.drawImage(c, 0, 0); ctx.restore(); }
// ---------------------------------------------------------------- S4 · 3.582 - 4.925 · THE COLD (four days earlier: 5 December)
// The same street, clear and bitterly cold, seen through the family's upstairs window as the frost grows across the glass.
shot(GS_T(3, 1), GS_T(3, 4), (ctx, lt, t, dur) => {
    const gv = Object.assign({}, GSV), u = lt / dur; Object.assign(GSV, { camZ: lerp(-1.4, -0.2, u), eye: 3.1, vy: 1010, camX: lerp(-2.7, -2.3, u) }); let L = [];
    gsStreet(ctx, t, { smog: 0, street: c => { L = gsStreetLife(c, t, { smog: 0 }); } }); gsHalos(ctx, L, 0);
    // rime on the roadway and the pavements, breath smoking from the people on the crossing
    ctx.save(); const g = ctx.createLinearGradient(0, GSV.vy, 0, H); g.addColorStop(0, 'rgba(226,238,250,0.45)'); g.addColorStop(1, 'rgba(226,238,250,0.12)'); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = g; ctx.fillRect(0, GSV.vy, W, H - GSV.vy); ctx.restore();
    { const r = rngFrom(66); ctx.fillStyle = '#f4faff'; for (let k = 0; k < 420; k++) { const z = 2.4 + Math.pow(r(), 2) * 40, X = lerp(-9.4, 9.4, r()), s = gsS(z); ctx.globalAlpha = 0.1 + 0.4 * r() * (0.6 + 0.4 * Math.sin(t * 5 + k)); ellipse(ctx, gsX(X, z), gsY(0.01, z), s * (0.02 + r() * 0.1), s * 0.012); ctx.fill(); } ctx.globalAlpha = 1; }
    for (const [X, Z, d, ph] of [[-3.0, 3.05, -1, 0], [-1.1, 3.9, 1, 0.5], [-4.2, 4.7, -1, 0.25], [-0.4, 5.4, 1, 0.75]]) for (let k = 0; k < 2; k++) { const q = ((t * 0.9 + ph + k * 0.5) % 1), s = gsS(Z), rad = s * (0.07 + 0.24 * q); ctx.globalAlpha = 0.75 * smooth(q / 0.12) * (1 - q); ctx.drawImage(gsPuffSprite('#eef4fa', k), gsX(X + d * (0.17 + q * 0.4), Z) - rad, gsY(1.53 + q * 0.12, Z) - rad, rad * 2, rad * 2); } ctx.globalAlpha = 1;
    Object.assign(GSV, gv);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(196,214,242)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the window's glazing bars, out of focus, and the frost on its panes
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#4a5260'], [0.5, '#6a7484'], [1, '#3a4250']]); ctx.fillRect(-20, -20, 58, H + 40); ctx.fillRect(W - 38, -20, 60, H + 40); ctx.fillRect(-20, -20, W + 40, 50); ctx.fillRect(-20, 640, W + 40, 26); ctx.fillRect(-20, H - 60, W + 40, 90); ctx.restore();
    gsFrost(ctx, easeOut(clamp(u), 1.6));
}, { post: GSP.cold });
// a loaded coal shovel: the blade seen from the side and a little above, lumps heaped on it, a turned wooden handle.
// (x, y) is the grip end; ang the direction to the blade; tilt spills the load
function gsShovel(ctx, x, y, s, ang, load) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, Math.cos(ang) < 0 ? -s : s); ctx.lineJoin = 'round';
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 5; ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#b07a44'], [0.5, '#8a5628'], [1, '#4a2a12']]); ctx.beginPath(); ctx.roundRect(-40, -13, 190, 26, 12); ctx.stroke(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#c8c4bc'], [1, '#4a4642']]); ctx.beginPath(); ctx.roundRect(145, -8, 110, 16, 6); ctx.stroke(); ctx.fill();
    const blade = () => { ctx.beginPath(); ctx.moveTo(245, -34); ctx.lineTo(270, -52); ctx.lineTo(470, -22); ctx.quadraticCurveTo(492, 4, 470, 24); ctx.lineTo(268, 46); ctx.quadraticCurveTo(240, 40, 245, -34); ctx.closePath(); };
    blade(); ctx.fillStyle = lg(ctx, 240, -50, 480, 40, [[0, '#3a3634'], [0.5, '#77706a'], [1, '#2a2624']]); ctx.stroke(); ctx.fill();
    if (load > 0.02) { const r = rngFrom(17); for (let k = 0; k < 15; k++) { const u = r(), px = lerp(275, 455, u), py = -26 - r() * 48 * Math.sin(u * Math.PI) * load; if (r() > load + 0.1) continue; gsLump(ctx, px, py, 20 + r() * 16, r() * 6, k); } }
    ctx.fillStyle = 'rgba(40,36,34,0.95)'; ctx.beginPath(); ctx.moveTo(250, 12); ctx.lineTo(474, 4); ctx.quadraticCurveTo(490, 12, 470, 26); ctx.lineTo(268, 48); ctx.quadraticCurveTo(246, 44, 250, 12); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,120,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(252, 12); ctx.lineTo(474, 4); ctx.stroke();
    ctx.restore(); }
function gsLump(ctx, x, y, r0, rot, sd, hot = 0) { const r = rngFrom(sd * 13 + 5), n = 7, P = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, q = r0 * (0.75 + r() * 0.4); P.push([Math.cos(a) * q, Math.sin(a) * q * 0.85]); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = '#17141a'; ctx.strokeStyle = '#050406'; ctx.lineWidth = 3; ctx.stroke(); ctx.fill();
    ctx.fillStyle = '#34303a'; ctx.beginPath(); ctx.moveTo(P[4][0], P[4][1]); ctx.lineTo(P[5][0], P[5][1]); ctx.lineTo(P[6][0], P[6][1]); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = `rgba(${255},${150 + 60 * (1 - hot)},${90 + 80 * (1 - hot)},0.5)`; ctx.beginPath(); ctx.moveTo(P[5][0] * 0.9, P[5][1] * 0.9); ctx.lineTo(P[6][0] * 0.9, P[6][1] * 0.9); ctx.lineTo(P[6][0] * 0.55, P[6][1] * 0.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,110,40,${0.25 + 0.5 * hot})`; ctx.beginPath(); ctx.moveTo(P[1][0], P[1][1]); ctx.lineTo(P[2][0], P[2][1]); ctx.lineTo(P[2][0] * 0.6, P[2][1] * 0.6); ctx.lineTo(P[1][0] * 0.6, P[1][1] * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
const gsFlick = t => 0.82 + 0.12 * fbm(t * 5, 3) + 0.08 * fbm(t * 13, 8);
// the hearth, close: papered chimney breast, round mirror, mantelshelf, tiled surround, an arched grate with the fire in it
function gsHearth(ctx, t, cx, k = 1) {
    ctx.save(); ctx.fillStyle = ctx.createPattern(gsWallpaperTile(), 'repeat'); ctx.translate(-200, -200); ctx.scale(1.5, 1.5); ctx.fillRect(0, 0, 1100, 1600); ctx.restore();
    ctx.save(); ctx.translate(cx, 0); ctx.lineJoin = 'round';
    // the round mirror, the warm room in it
    ctx.fillStyle = 'rgba(20,10,6,0.35)'; ellipse(ctx, 10, 292, 216, 216); ctx.fill(); ctx.fillStyle = lg(ctx, -200, 80, 200, 480, [[0, '#e8b860'], [0.5, '#8a5a24'], [1, '#d09a48']]); ellipse(ctx, 0, 280, 208, 208); ctx.fill(); ctx.fillStyle = lg(ctx, -180, 100, 180, 460, [[0, '#8a7a70'], [0.45, '#5a4840'], [1, '#a06a40']]); ellipse(ctx, 0, 280, 184, 184); ctx.fill();
    ctx.save(); ellipse(ctx, 0, 280, 184, 184); ctx.clip(); ctx.fillStyle = 'rgba(255,240,215,0.14)'; ctx.beginPath(); ctx.moveTo(-150, 480); ctx.lineTo(-20, 80); ctx.lineTo(50, 80); ctx.lineTo(-70, 480); ctx.fill(); ctx.restore();
    // the breast below the shelf: cream tiles, each with its own tone
    for (let j = 0; j < 9; j++) for (let i = -6; i < 6; i++) { const v = hash(i * 13 + j * 7 + 2), x = i * 88, y = 600 + j * 88; ctx.fillStyle = ttHex(mix('#cfae74', '#e8cf9c', v)); ctx.fillRect(x, y, 88, 88); ctx.strokeStyle = 'rgba(80,50,26,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 88, 88); ctx.fillStyle = 'rgba(255,248,222,0.28)'; ctx.fillRect(x + 7, y + 7, 60, 5); }
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 528, 0, sd * 620, 0, [[0, '#7a4626'], [0.4, '#a8683a'], [1, '#4a2614']]); ctx.fillRect(sd > 0 ? 528 : -620, 580, 92, 1000); }
    // the shelf and what stands on it
    ctx.fillStyle = lg(ctx, 0, 545, 0, 610, [[0, '#b87a48'], [0.3, '#8a4e28'], [1, '#4a2412']]); ctx.beginPath(); ctx.roundRect(-660, 548, 1320, 56, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,220,160,0.5)'; ctx.fillRect(-656, 550, 1312, 4); ctx.fillStyle = 'rgba(20,8,4,0.4)'; ctx.fillRect(-620, 604, 1240, 22);
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.fillStyle = lg(ctx, 0, 410, 0, 548, [[0, '#9a5a30'], [1, '#4a2412']]); ctx.beginPath(); ctx.moveTo(-120, 548); ctx.quadraticCurveTo(-90, 500, -66, 470); ctx.quadraticCurveTo(0, 390, 66, 470); ctx.quadraticCurveTo(90, 500, 120, 548); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2e6c4'; ellipse(ctx, 0, 488, 42, 42); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 488); ctx.lineTo(-15, 468); ctx.moveTo(0, 488); ctx.lineTo(4, 456); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.lineWidth = 3; ctx.fillStyle = '#f0e8da'; ctx.beginPath(); ctx.moveTo(sd * 262, 548); ctx.bezierCurveTo(sd * 200, 540, sd * 206, 480, sd * 232, 470); ctx.bezierCurveTo(sd * 220, 420, sd * 296, 420, sd * 288, 470); ctx.bezierCurveTo(sd * 330, 490, sd * 326, 548, sd * 300, 548); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b85a2a'; ellipse(ctx, sd * 290, 508, 15, 18); ctx.fill(); ctx.beginPath(); ctx.ellipse(sd * 284, 462, 11, 24, -sd * 0.25, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * 232, 464, 9, 20, sd * 0.2, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a1210'; ellipse(ctx, sd * 247, 452, 3.6, 4.6); ctx.fill(); ellipse(ctx, sd * 266, 452, 3.6, 4.6); ctx.fill(); ellipse(ctx, sd * 255, 466, 6, 4); ctx.fill(); ctx.strokeStyle = '#d0a040'; ctx.beginPath(); ctx.arc(sd * 256, 470, 24, 0.5, 2.6); ctx.stroke(); ctx.strokeStyle = TT_INK; }
    // the arched opening
    const arch = q => { ctx.beginPath(); ctx.moveTo(-270 - q, 1330); ctx.lineTo(-270 - q, 900); ctx.quadraticCurveTo(-262 - q, 760 - q, 0, 748 - q); ctx.quadraticCurveTo(262 + q, 760 - q, 270 + q, 900); ctx.lineTo(270 + q, 1330); ctx.closePath(); };
    arch(26); ctx.fillStyle = lg(ctx, -290, 0, 290, 0, [[0, '#6a6460'], [0.5, '#3a3634'], [1, '#6a6460']]); ctx.fill(); ctx.stroke(); arch(0); ctx.fillStyle = '#0c0706'; ctx.fill(); ctx.save(); arch(0); ctx.clip(); gsCoalFire(ctx, 0, 1230, 480, t, { k, seed: 4 }); ctx.restore();
    // hearthstone and brass fender
    ctx.fillStyle = lg(ctx, 0, 1330, 0, 1420, [[0, '#a8744a'], [1, '#5a3420']]); ctx.fillRect(-640, 1330, 1280, 90); ctx.fillStyle = lg(ctx, 0, 1360, 0, 1400, [[0, '#fff0b8'], [0.4, '#c89238'], [1, '#6a4412']]); ctx.beginPath(); ctx.roundRect(-400, 1362, 800, 34, 17); ctx.fill(); ctx.fillStyle = '#4a1f1a'; ctx.fillRect(-900, 1420, 1800, 700);
    ctx.fillStyle = 'rgba(210,150,90,0.22)'; for (let j = 0; j < 5; j++) for (let i = -9; i < 9; i++) { ctx.beginPath(); const x = i * 90 + (j % 2) * 45, y = 1480 + j * 90; ctx.moveTo(x, y - 24); ctx.lineTo(x + 26, y); ctx.lineTo(x, y + 24); ctx.lineTo(x - 26, y); ctx.fill(); }
    ctx.restore();
}
// a sleeved forearm that ends square at the wrist: cloth, hem shadow, a narrow band of shirt cuff
function gsArm(ctx, x0, y0, x1, y1, r0, r1, c, cuff) { const L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    if (cuff) { ctx.fillStyle = lg(ctx, 0, -r1, 0, r1, [[0, cuff], [1, gsCol(shade(cuff, 0.35))]]); ctx.beginPath(); ctx.roundRect(L - 10, -r1 * 0.84, 30, r1 * 1.68, 8); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -r0); ctx.quadraticCurveTo(L * 0.55, -lerp(r0, r1, 0.4), L, -r1); ctx.quadraticCurveTo(L + 12, 0, L, r1); ctx.quadraticCurveTo(L * 0.5, lerp(r0, r1, 0.35) * 1.12, 0, r0); ctx.bezierCurveTo(-r0 * 1.1, r0, -r0 * 1.1, -r0, 0, -r0); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -r0, 0, r0, [[0, gsCol(tint(c, 0.3))], [0.4, c], [1, gsCol(shade(c, 0.5))]]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(6,8,14,0.4)'; ctx.lineWidth = 3; for (const u of [0.45, 0.62, 0.8]) { const r = lerp(r0, r1, u); ctx.beginPath(); ctx.moveTo(L * u, -r * 0.85); ctx.quadraticCurveTo(L * u + 24, -r * 0.1, L * u - 8, r * 0.45); ctx.stroke(); }
    ctx.restore(); }
// ---------------------------------------------------------------- S5a · 4.925 - 6.716 · THE HEARTH
// Harry, hunched and shivering, holds his hands out to the grate and rubs them; the shiver eases.
shot(GS_T(3, 4), GS_T(4, 4), (ctx, lt, t, dur) => {
    const u = lt / dur, fl = gsFlick(t), cam = { x: lerp(-12, 14, u), y: 0, z: lerp(1.01, 1.07, u), r: 0 }, Lt = { x: 0.6, key: '#ffcf98', amb: '#3a2c30', rim: '#ffd8a0', rimK: 1, k: 1 }, ease = smooth(span(lt, 0.4, 1.2));
    layer(ctx, cam, 0.75, () => gsHearth(ctx, t, 730, 0.75 + 0.1 * fl));
    glow(ctx, 730, 1120, 640, '#ff9a40', 0.32 * fl);
    layer(ctx, cam, 1, () => {
        const sh = fbm(lt * 14, 4) * 5 * (1 - 0.8 * ease), rub = Math.sin(lt * 9.5);
        ttFace(ctx, 255 + sh, 650 + Math.sin(lt * 5) * 3, 0.98, gsHarry({ ltCap: false, offDuty: true, neck: 1.0 }), Object.assign({}, TT_EX0, { yaw: 0.44, pitch: 0.14, roll: 0.06, lookX: 0.75, lookY: 0.6, squint: 0.2, browIn: 0.55 - 0.4 * ease, browUp: 0.3, smile: 0.35 * ease, cheek: 0.3 * ease, press: 0.3, shoulders: 0.7 - 0.45 * ease, blink: Math.exp(-Math.pow((lt - 0.62) / 0.05, 2)), pallor: 0.2, breath: Math.sin(lt * 5) }), Lt, t);
        const hx = 560, hy = 1040;
        b5Hand(ctx, { x: hx - 40, y: hy - 26 - rub * 13, ang: -0.16, s: 1.0, flip: false, skin: GS_SKIN.harry, curl: [0.12, 0.14, 0.18, 0.24], tcurl: 0.15, tang: 0.55, spread: 0 });
        gsArm(ctx, 120, 1290, hx - 40, hy - 22 - rub * 12, 112, 56, GS_NAVY, '#e6e2d8');
        b5Hand(ctx, { x: hx - 70, y: hy + 46 + rub * 13, ang: -0.1, s: 1.08, flip: false, skin: GS_SKIN.harry, curl: [0.1, 0.12, 0.16, 0.2], tcurl: 0.1, tang: 0.5, spread: 0 });
        gsArm(ctx, 40, 1360, hx - 70, hy + 50 + rub * 12, 130, 62, GS_NAVY, '#e6e2d8');
        // his breath still shows in the room
        const q = (lt % 1.1) / 1.1, rad = 40 + 110 * q; ctx.globalAlpha = 0.5 * smooth(q / 0.15) * (1 - q) * (1 - 0.6 * ease); ctx.drawImage(gsPuffSprite('#f0e8e0', 1), 370 + q * 130 - rad, 800 - q * 40 - rad, rad * 2, rad * 2); ctx.globalAlpha = 1;
    });
    bd2Light(ctx, '#8f7d86', [{ x: 730, y: 1100, r: 1200, c: '#ffc080', k: 0.85 * fl }, { x: 330, y: 640, r: 460, c: '#ffdcb0', k: 0.5 * fl }]);
    ttMotes(ctx, t, 300, 500, 600, 800, 22, '#ffd8a0', 0.3, 23);
}, { post: GSP.family });
// ---------------------------------------------------------------- S5b · 6.716 - 8.060 · MORE COAL
// Meg leans in and tips a shovel of coal on the fire; Rosie, close by, lights up as the flames jump.
shot(GS_T(4, 4), GS_T(5, 3), (ctx, lt, t, dur) => {
    gsRosieOn(); const u = lt / dur, fl = gsFlick(t), cam = { x: lerp(12, -10, u), y: 0, z: lerp(1.02, 1.07, u), r: 0 }, Lt = { x: -0.6, key: '#ffcf98', amb: '#3a2c30', rim: '#ffd8a0', rimK: 1, k: 1 }, Rt = Object.assign({}, Lt, { x: 0.55 });
    const pour = easeInOut(clamp((lt - 0.12) / 0.42), 2), back = smooth(span(lt, 0.95, 1.3)), flare = lt < 0.62 ? 0 : Math.exp(-(lt - 0.62) / 0.4) * smooth((lt - 0.62) / 0.08);
    layer(ctx, cam, 0.75, () => gsHearth(ctx, t, 400, 0.85 + 0.45 * flare));
    glow(ctx, 400, 1120, 680, '#ff9a40', 0.32 * fl + 0.3 * flare);
    layer(ctx, cam, 1, () => {
        const r = rngFrom(23), grip = [800 - 60 * pour + 60 * back, 965 - 26 * pour], ang = Math.PI - 0.16 - 0.34 * pour + 0.4 * back;
        for (let k = 0; k < 14; k++) { const t0 = 0.34 + k * 0.028 + r() * 0.04, d = lt - t0, sx = 440 + r() * 110, ex = 400 + (r() - 0.5) * 260; if (d < 0 || d > 0.3) continue; const q = d / 0.3; gsLump(ctx, lerp(sx, ex, q), 1080 + 110 * q * q, 16 + r() * 12, d * 9 + k, k, q); }
        ttFace(ctx, 800 - 14 * pour, 600 + 22 * pour - 14 * back, 0.92, gsMeg({ age: 0.04, w: 0.97, jawW: 0.9, gsSoftNose: true, neck: 1.0 }), Object.assign({}, TT_EX.adore, { squint: 0, lidHood: 0, jaw: 0, yaw: -0.34, pitch: 0.16 - 0.1 * back, roll: -0.09 - 0.05 * pour, lookX: lerp(-0.65, -0.9, back), lookY: 0.62, smile: 0.5 + 0.3 * back, cheek: 0.25 + 0.25 * back, browUp: 0.5, browIn: 0, browDown: 0, frown: 0, press: 0.3, blink: Math.exp(-Math.pow((lt - 0.68) / 0.05, 2)) }), Lt, t);
        gsShovel(ctx, grip[0], grip[1], 0.92, ang, 1 - smooth(span(lt, 0.34, 0.72)));
        gsArm(ctx, 1190, 1240, grip[0] + 62, grip[1] + 22, 120, 56, '#4d6e62', 0);
        gsFist(ctx, grip[0] + 40, grip[1] + 24, 0.58, -1.35, GS_SKIN.meg, { lx: -0.5 });
        for (let k = 0; k < 60; k++) { const t0 = 0.6 + r() * 0.35, d = lt - t0, a = r(), b = r(), c = r(); if (d < 0 || d > 0.7) continue; ctx.globalAlpha = 1 - d / 0.7; ctx.fillStyle = a < 0.5 ? '#ffe0a0' : '#ff9a40'; ellipse(ctx, 400 + (b - 0.5) * (300 + 500 * d), 1160 - (200 + c * 620) * d + 260 * d * d, 2 + a * 3, 3 + a * 4); ctx.fill(); } ctx.globalAlpha = 1;
        const rx = 185, ry = 1010 - 8 * flare, rs = 0.72;
        mhKidBust(ctx, rx, ry, rs, { yaw: 0.28, roll: 0.04, breath: Math.sin(lt * 4) * 0.4 }, Rt, t, { head: false });
        mhKidHead(ctx, rx, ry, rs, { yaw: 0.44, roll: 0.05, pitch: 0.02, lookX: 0.85, lookY: 0.35 - 0.3 * flare, smile: 0.4 + 0.45 * flare, cheek: 0.4 + 0.2 * flare, squint: 0.1, open: 0.2 + 0.35 * flare, jaw: 0.03, browUp: 0.35 + 0.5 * flare, blink: Math.exp(-Math.pow((lt - 0.4) / 0.05, 2)), blinkSet: 1, hairLag: 0.05, hat: 0 }, Rt, t, { hat: false });
    });
    bd2Light(ctx, '#8f7d86', [{ x: 400, y: 1100, r: 1200, c: '#ffc080', k: 0.85 * fl + 0.35 * flare }, { x: 740, y: 600, r: 460, c: '#ffdcb0', k: 0.5 * fl + 0.25 * flare }]);
    ttMotes(ctx, t, 300, 500, 600, 800, 22, '#ffd8a0', 0.3, 29);
}, { post: GSP.family });
// ---------------------------------------------------------------- S6 · 8.060 - 8.955 · THE COAL (macro)
// Coal thunders off the shovel on the downbeat; the bed bursts into sparks and the flames leap.
shot(GS_T(5, 3), GS_T(6, 1), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: -10 * gsHit(lt - 0.24, 0.05, 0.03, 0.12), z: 1 + 0.05 * lt / dur, r: 0 }, leap = smooth(span(lt, 0.25, 0.6));
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0c0808'], [0.5, '#2a120a'], [1, '#120806']]); ctx.fillRect(-60, -60, W + 120, H + 120);
        // fire-bricks at the back
        for (let j = 0; j < 14; j++) for (let i = -1; i < 7; i++) { const x = i * 190 + (j % 2) * 95, y = j * 92; ctx.fillStyle = `rgba(${90 + 30 * hash(i * 7 + j)},${40 + 12 * hash(j * 3 + i)},24,${0.18 + 0.5 * smooth((y - 200) / 900)})`; ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 182, 84, 6); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, 1590, 0, H, [[0, '#6a2c14'], [0.3, '#3a1a10'], [1, '#160a08']]); ctx.fillRect(-60, 1590, W + 120, 400); { const q = rngFrom(12); for (let k = 0; k < 60; k++) { const ax = q() * W, ay = 1610 + q() * q() * 260; ctx.fillStyle = q() < 0.3 ? `rgba(255,130,50,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + k))})` : 'rgba(120,96,84,0.55)'; ellipse(ctx, ax, ay, 5 + q() * 13, 3 + q() * 6); ctx.fill(); } }
        gsCoalFire(ctx, 540, 1500, 1020, t, { k: 0.8 + 0.5 * leap, seed: 4 });
        const r = rngFrom(71);
        for (let k = 0; k < 26; k++) { const t0 = k * 0.021 + r() * 0.03 - 0.1, d = lt - t0, sx = 660 + r() * 230, ex = 540 + (r() - 0.5) * 660, sz = 46 + r() * 46, land = 1240 + r() * 170; if (d < 0) { r(); continue; } const T = 0.36, q = Math.min(1, d / T), b = d > T ? Math.exp(-(d - T) * 9) * Math.abs(Math.sin((d - T) * 16)) * 26 : 0; gsLump(ctx, lerp(sx, ex, q), lerp(470, land, q * q) - b, sz, q * (3 + r() * 3) + k, k + 40, clamp((d - T) * 1.4)); }
        gsShovel(ctx, 1230, 180, 1.75, Math.PI - 0.62 - 0.2 * smooth(lt / 0.3) + 0.5 * smooth(span(lt, 0.5, 0.85)), 1 - smooth(lt / 0.42));
        for (let k = 0; k < 150; k++) { const t0 = 0.2 + r() * 0.5, d = lt - t0, L = 0.35 + r() * 0.5, x0 = 540 + (r() - 0.5) * 760, vx = (r() - 0.5) * 700, vy = 500 + r() * 1200; if (d < 0 || d > L) continue; const x = x0 + vx * d, y = 1330 - vy * d + 900 * d * d, vv = vy - 1800 * d; ctx.globalAlpha = 1 - d / L; ctx.strokeStyle = ['#fff2c0', '#ffc860', '#ff8a30'][k % 3]; ctx.lineWidth = 2 + r() * 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx * 0.018, y + vv * 0.018); ctx.stroke(); } ctx.globalAlpha = 1;
        for (let k = 0; k < 16; k++) { const d = lt - 0.25 - r() * 0.3, x = 540 + (r() - 0.5) * 700; if (d < 0) continue; const rad = 90 + d * 420; ctx.globalAlpha = 0.4 * smooth(d / 0.1) * clamp(1 - d / 0.9); ctx.drawImage(gsPuffSprite('#4a3a34', k % 3), x - rad, 1180 - d * 900 - rad, rad * 2, rad * 2); } ctx.globalAlpha = 1;
    });
    glow(ctx, 540, 1350, 900, '#ff8a30', 0.25 + 0.3 * leap);
}, { post: GSP.family });
// ---------------------------------------------------------------- S7 · 8.955 - 9.851 · WARMTH (close-up)
// The flames light his face from below; the cold goes out of it; his eyes follow the smoke up the chimney.
shot(GS_T(6, 1), GS_T(6, 3), (ctx, lt, t, dur) => {
    const u = lt / dur, fl = gsFlick(t * 1.3), up = smooth(span(lt, 0.42, 0.8)), cam = { x: 0, y: -26 * u, z: lerp(1.03, 1.08, u), r: 0.01 };
    layer(ctx, cam, 0.5, () => { ctx.save(); ctx.translate(-260, -200); ctx.scale(1.5, 1.5); soft(ctx, 'warmBg', 6, c => gsParlour(c, t)); ctx.restore(); });
    ctx.fillStyle = 'rgba(20,8,8,0.22)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1, () => ttFace(ctx, 500, 700, 1.75, gsHarry({ ltCap: false, offDuty: true, neck: 1.12 }), Object.assign({}, TT_EX0, { yaw: 0.2, pitch: lerp(0.14, -0.12, up), roll: 0.03, lookX: 0.4, lookY: lerp(0.75, -0.65, up), squint: 0.18, smile: lerp(0.12, 0.42, smooth(u * 1.6)), cheek: 0.3, browUp: lerp(0.15, 0.55, up), browIn: 0.2, press: 0.2, blink: Math.exp(-Math.pow((lt - 0.34) / 0.05, 2)), shoulders: lerp(0.35, 0.05, u), breath: Math.sin(lt * 6) * 0.5 }), { x: 0.6, key: '#ffd09a', amb: '#3a2a2c', rim: '#ffd8a0', rimK: 1, k: 1 }, t));
    bd2Light(ctx, '#93808a', [{ x: 860, y: 1400, r: 1500, c: '#ffb468', k: 0.9 * fl }, { x: 640, y: 800, r: 620, c: '#ffe0b4', k: 0.45 * fl }]);
    { const r = rngFrom(9); for (let k = 0; k < 26; k++) { const q = (t * (0.35 + r() * 0.3) + r()) % 1, x = 500 + r() * 600 + Math.sin(t * 3 + k) * 20; ctx.globalAlpha = 0.8 * Math.sin(q * Math.PI); ctx.fillStyle = '#ffb050'; ellipse(ctx, x, 1800 - q * 1500, 2.4, 3.6); ctx.fill(); } ctx.globalAlpha = 1; }
}, { post: GSP.family });
// ---------------------------------------------------------------- S8 · 9.851 - 12.537 · A CITY OF CHIMNEYS
// Out of the family's own chimney pot with the smoke, then up and back: roofs without end, every stack smoking, the
// smoke flattening into one brown lid over London. The full reveal opens over the last bar.
const GS_ROOF = { rows: null };
function gsRoofRows() { if (GS_ROOF.rows) return GS_ROOF.rows; const R = [], r = rngFrom(1905); let Z = 15;
    for (let j = 0; j < 17; j++) { const H_ = [], w = Z * 0.75 + 14, base = 8.5 + (r() - 0.5) * 2; let X = -w - r() * 5; const kind = r();
        while (X < w) { const ww = 5.2 + r() * 4.2, h = base + (r() < 0.25 ? 1.6 + r() * 1.6 : (r() - 0.5) * 1), g = r() < 0.2; H_.push({ X, w: ww, eave: h, ridge: h + 2.4 + r() * 0.9, gable: g, brick: ['#6a3c30', '#5a3630', '#7a5a42', '#584a42', '#6e4638'][Math.floor(r() * 5)], slate: ['#4a5260', '#434a58', '#565a62', '#5e4a42'][Math.floor(r() * 4)], pots: 2 + Math.floor(r() * 4), sh: 1.5 + r() * 1.1, sw: 1 + r() * 0.8, side: r() < 0.5 ? 0.06 : 0.94, dorm: r() < 0.28, sky: r() < 0.3, aer: r() < 0.12, smoke: r() < 0.8, sd: Math.floor(r() * 9999), lit: r() }); X += ww; }
        R.push({ Z, H: H_ }); Z = Z * 1.2 + 3.2; }
    return GS_ROOF.rows = R; }
function gsStack(c, s, x, y, h, w, pots, col0, lx) { // x centre, y base (px, up is negative), in px
    const W2 = w * s / 2, hh = h * s; c.fillStyle = lg(c, x - W2, 0, x + W2, 0, [[0, gsCol(tint(col0, 0.14))], [0.5, col0], [1, gsCol(shade(col0, 0.4))]]); c.fillRect(x - W2, y - hh, W2 * 2, hh);
    if (s > 26) { c.strokeStyle = 'rgba(20,10,8,0.35)'; c.lineWidth = Math.max(0.7, s * 0.012); for (let k = 0; k < h / 0.15; k++) { const yy = y - k * 0.15 * s; c.beginPath(); c.moveTo(x - W2, yy); c.lineTo(x + W2, yy); for (let q = 0; q < w / 0.22; q++) { const xx = x - W2 + (q + (k % 2) * 0.5) * 0.22 * s; if (xx < x + W2) { c.moveTo(xx, yy); c.lineTo(xx, yy - 0.15 * s); } } c.stroke(); } }
    c.fillStyle = gsCol(tint(col0, 0.08)); c.fillRect(x - W2 - 0.08 * s, y - hh - 0.1 * s, W2 * 2 + 0.16 * s, 0.22 * s); c.fillStyle = 'rgba(10,8,10,0.55)'; c.fillRect(x - W2, y - hh + 0.12 * s, W2 * 2, 0.45 * s * 0.4);
    const P = []; for (let k = 0; k < pots; k++) { const px = x + ((k + 0.5) / pots - 0.5) * w * s, pw = Math.min(0.13, w / pots * 0.4) * s, ph = (0.55 + 0.14 * hash(k + pots * 3 + col0.charCodeAt(2))) * s, py = y - hh - 0.1 * s; c.fillStyle = lg(c, px - pw, 0, px + pw, 0, [[0, '#d08a5a'], [0.4, '#a85e3a'], [1, '#5a2c1c']]); c.beginPath(); c.moveTo(px - pw, py); c.lineTo(px - pw * 0.78, py - ph); c.lineTo(px + pw * 0.78, py - ph); c.lineTo(px + pw, py); c.closePath(); c.fill(); c.fillStyle = '#1a1210'; ellipse(c, px, py - ph, pw * 0.72, pw * 0.26); c.fill(); if (s > 26) { c.strokeStyle = '#7a4028'; c.lineWidth = s * 0.03; c.beginPath(); c.ellipse(px, py - ph, pw * 0.86, pw * 0.32, 0, 0, TAU); c.stroke(); } P.push([px, py - ph]); }
    if (s > 12) { c.strokeStyle = TT_INK; c.lineWidth = Math.max(0.8, s * 0.014); c.strokeRect(x - W2, y - hh, W2 * 2, hh); } return P; }
function gsRoofRow(ctx, t, row, air, wind) { const Z = row.Z, s = gsS(Z), pl = [];
    const fogK = clamp(1 - Math.exp(-(Z - GSV.camZ) / air.vis)), cc = pooled('gsroof', W, H), c = cc.getContext('2d');
    for (const b of row.H) { const x0 = gsX(b.X, Z), x1 = gsX(b.X + b.w, Z); if (x1 < -80 || x0 > W + 80) continue; const ye = gsY(b.eave, Z), yr = gsY(b.ridge, Z), yb = Math.min(H + 10, gsY(0, Z)), w = x1 - x0;
        c.fillStyle = lg(c, 0, ye, 0, ye + 7 * s, [[0, b.brick], [1, gsCol(shade(b.brick, 0.55))]]); c.fillRect(x0, ye, w + 1, Math.max(0, yb - ye));
        for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) { const wx = x0 + w * (0.2 + k * 0.4), wy = ye + (0.7 + f * 2.9) * s, lit = hash(b.sd + f * 3 + k) < 0.42; if (wy > H) continue; c.fillStyle = '#d8cfbc'; c.fillRect(wx - 0.07 * s, wy - 0.07 * s, 1.04 * s, 1.7 * s); c.fillStyle = lit ? '#f0b860' : '#39424e'; c.fillRect(wx, wy, 0.9 * s, 1.54 * s); if (s > 10) { c.fillStyle = '#d8cfbc'; c.fillRect(wx, wy + 0.75 * s, 0.9 * s, 0.06 * s); c.fillRect(wx + 0.42 * s, wy, 0.05 * s, 1.54 * s); } }
        // the slate slope (or a gable facing us)
        c.fillStyle = lg(c, 0, yr, 0, ye, [[0, gsCol(tint(b.slate, 0.2))], [1, gsCol(shade(b.slate, 0.25))]]); c.beginPath(); if (b.gable) { c.moveTo(x0 - 0.15 * s, ye); c.lineTo((x0 + x1) / 2, yr - 0.5 * s); c.lineTo(x1 + 0.15 * s, ye); } else { c.moveTo(x0, ye + 0.12 * s); c.lineTo(x0, yr); c.lineTo(x1 + 1, yr); c.lineTo(x1 + 1, ye + 0.12 * s); } c.closePath(); if (b.gable) { c.fillStyle = b.brick; } c.fill();
        if (b.gable) { c.strokeStyle = '#c8bca4'; c.lineWidth = 0.18 * s; c.beginPath(); c.moveTo(x0 - 0.1 * s, ye); c.lineTo((x0 + x1) / 2, yr - 0.45 * s); c.lineTo(x1 + 0.1 * s, ye); c.stroke(); }
        else { if (s > 9) { c.strokeStyle = 'rgba(16,18,26,0.35)'; c.lineWidth = Math.max(0.6, s * 0.012); const n = 9; for (let k = 1; k < n; k++) { const y = lerp(yr, ye, k / n); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); if (s > 22) for (let q = 0; q < b.w / 0.35; q++) { const xx = x0 + (q + (k % 2) * 0.5) * 0.35 * s; c.moveTo(xx, y); c.lineTo(xx, y + (ye - yr) / n); } c.stroke(); } }
            // hoar frost lying on the slates
            c.fillStyle = 'rgba(226,236,246,0.2)'; c.fillRect(x0, yr, w + 1, (ye - yr) * 0.3); c.fillStyle = '#7a5a4a'; c.fillRect(x0, yr - 0.1 * s, w + 1, 0.18 * s); c.fillStyle = 'rgba(16,14,18,0.6)'; c.fillRect(x0, ye + 0.05 * s, w + 1, 0.14 * s); c.fillStyle = gsCol(shade(b.brick, 0.15)); c.fillRect(x0 - 0.12 * s, yr - 0.28 * s, 0.26 * s, ye - yr + 0.4 * s);
            if (b.dorm) { const dx = x0 + w * 0.5, dy = lerp(yr, ye, 0.35); c.fillStyle = '#cfc6b4'; c.fillRect(dx - 0.55 * s, dy, 1.1 * s, 1.3 * s); c.fillStyle = b.lit < 0.6 ? '#f4c070' : '#3a434e'; c.fillRect(dx - 0.42 * s, dy + 0.18 * s, 0.84 * s, 0.98 * s); c.fillStyle = '#3c424c'; c.beginPath(); c.moveTo(dx - 0.75 * s, dy + 0.05 * s); c.lineTo(dx, dy - 0.55 * s); c.lineTo(dx + 0.75 * s, dy + 0.05 * s); c.fill(); } else if (b.sky) { c.fillStyle = '#8fa2b4'; c.beginPath(); const dx = x0 + w * 0.55, dy = lerp(yr, ye, 0.4); c.moveTo(dx, dy); c.lineTo(dx + 0.8 * s, dy); c.lineTo(dx + 0.86 * s, dy + 0.8 * s); c.lineTo(dx - 0.05 * s, dy + 0.8 * s); c.fill(); } }
        const P = gsStack(c, s, x0 + w * b.side, yr + 0.5 * s, b.sh + 0.5, b.sw, b.pots, b.brick, 0); if (b.smoke) P.forEach((p, i) => { if (hash(b.sd + i * 7) < (s > 14 ? 0.75 : 0.4)) pl.push([p[0], p[1], b.sd + i]); }); }
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = fogK; c.fillStyle = air.col; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; ctx.drawImage(cc, 0, 0);
    // this row's smoke, tinted toward the air with depth
    const sc = mix('#5a5450', air.col, Math.round(fogK * 5) / 6); for (const [x, y, sd] of pl) gsPlume(ctx, t, x, y, s, { seed: sd, n: s > 14 ? 13 : 8, h: 8 + hash(sd) * 7, wind: wind, col: ttHex(sc), a: 0.72 * (1 - fogK * 0.45), spread: 1.7, life: 4 + hash(sd + 1) * 2 });
}
shot(GS_T(6, 3), GS_T(8, 1), (ctx, lt, t, dur) => {
    const u = easeInOut(clamp((lt - 0.45) / 1.85), 2.2), gv = Object.assign({}, GSV), low = smooth(span(lt, 0.9, 2.3));
    // the crane: from just above the family's pots to high over the roofs, drawing back all the while
    Object.assign(GSV, { f: 1000, vx: 540, vy: lerp(1010, 800, u), camX: lerp(0.35, 0, u), camZ: lerp(5.4, -6, u) - 0.25 * Math.max(0, lt - 2.3), eye: lerp(13.6, 20.5, u) });
    const air = { col: ttHex(mix('#aab4c0', '#9a8c6c', low)), vis: lerp(230, 135, low) };
    ctx.fillStyle = lg(ctx, 0, 0, 0, GSV.vy + 60, [[0, ttHex(mix('#5f7a9c', '#5a5342', low))], [0.55, ttHex(mix('#a9bccf', '#8a7a58', low))], [1, ttHex(mix('#e6dccb', '#c2a670', low))]]); ctx.fillRect(0, 0, W, H);
    glow(ctx, 800, GSV.vy - 190, 520, '#ffe6b0', 0.5); ctx.fillStyle = `rgba(255,250,232,${0.95 - 0.25 * low})`; ellipse(ctx, 800, GSV.vy - 190, 34, 34); ctx.fill();
    // the skyline: Westminster, a great domed cathedral, a riverside power station, gasholders, spires, each in the haze
    const sky = pooled('gsSkyl', W, H), x = sky.getContext('2d'), hz = GSV.vy, sq = 1.9; x.fillStyle = '#4c5260'; x.strokeStyle = '#4c5260';
    x.drawImage(gsBigBenTex(), 330 - 9 * sq * 1.6, hz - 98 * sq * 1.6, 18 * sq * 1.6, 98 * sq * 1.6 + 20); x.drawImage(gsPalaceTex(), 60, hz - 74, 250, 84);
    x.beginPath(); x.moveTo(610, hz + 10); x.lineTo(610, hz - 70); x.lineTo(640, hz - 70); x.lineTo(640, hz - 104); x.quadraticCurveTo(646, hz - 168, 690, hz - 176); x.quadraticCurveTo(734, hz - 168, 740, hz - 104); x.lineTo(740, hz - 70); x.lineTo(770, hz - 70); x.lineTo(770, hz + 10); x.fill(); x.fillRect(682, hz - 206, 16, 36); x.fillRect(687, hz - 232, 6, 30); x.fillRect(681, hz - 224, 18, 4); x.fillRect(612, hz - 110, 16, 44); x.fillRect(752, hz - 110, 16, 44);
    x.fillRect(880, hz - 92, 150, 104); for (const px of [884, 1006]) { x.beginPath(); x.moveTo(px - 2, hz - 88); x.lineTo(px + 2, hz - 214); x.lineTo(px + 18, hz - 214); x.lineTo(px + 22, hz - 88); x.fill(); } for (const [px, ph] of [[470, 120], [812, 96], [560, 84]]) { x.beginPath(); x.moveTo(px - 9, hz + 8); x.lineTo(px - 9, hz - ph * 0.5); x.lineTo(px, hz - ph); x.lineTo(px + 9, hz - ph * 0.5); x.lineTo(px + 9, hz + 8); x.fill(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = air.col; x.globalAlpha = lerp(0.5, 0.58, low); x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; ctx.drawImage(sky, 0, 0);
    for (const px of [896, 1018]) gsPlume(ctx, t, px, hz - 214, 11, { seed: px, n: 46, h: 15, wind: 8, col: '#8a8074', a: 0.5, spread: 3.4, life: 9 });
    const rows = gsRoofRows(); for (let j = rows.length - 1; j >= 0; j--) { if (rows[j].Z - GSV.camZ < 3) continue; gsRoofRow(ctx, t, rows[j], air, 2.6);
        // smoke pooling between the terraces
        if (j > 2 && j % 2 === 0) { const y = gsY(9, rows[j].Z), g = ctx.createLinearGradient(0, y - 90, 0, y + 60), c = air.col; g.addColorStop(0, col(c, 0)); g.addColorStop(0.6, col(c, 0.22 + 0.2 * low)); g.addColorStop(1, col(c, 0)); ctx.fillStyle = g; ctx.fillRect(0, y - 90, W, 150); } }
    // the family's own stack, nearest: the smoke we followed
    { const Z = 10, s = gsS(Z), X = 0.2, y0 = gsY(11.2, Z), c = ctx, hr = 11.3, he = 6.6, dz = 6.2, N = 17, zn = GSV.camZ + 0.9, P3 = (x_, v) => { const z = Math.max(zn, Z - dz * v), h = hr - (hr - he) * (Z - z) / dz; return [gsX(x_, z), gsY(h, z)]; };
        // the slope falls toward us in true perspective, slate by slate, hoar frost thinning down from the ridge
        for (let j = 0; j < N; j++) { const v0 = j / N, v1 = (j + 1) / N; if (Z - dz * v0 <= zn) break; const L0 = P3(-22, v0), R0 = P3(22, v0), R1 = P3(22, v1), L1 = P3(-22, v1); c.fillStyle = ttHex(mix('#8d98a8', '#3a4250', clamp(v0 * 1.5))); c.beginPath(); c.moveTo(L0[0], L0[1]); c.lineTo(R0[0], R0[1]); c.lineTo(R1[0], R1[1]); c.lineTo(L1[0], L1[1]); c.fill();
            for (let i = -44; i < 44; i++) { const xa = i * 0.42 + (j % 2) * 0.21, A = P3(xa, v0), B = P3(xa + 0.42, v0), C = P3(xa + 0.42, v1), D = P3(xa, v1); if (B[0] < -40 || A[0] > W + 40) continue; const g = hash(i * 17 + j * 31); c.fillStyle = g < 0.5 ? `rgba(12,16,26,${0.06 + g * 0.4})` : `rgba(226,236,250,${(g - 0.5) * 0.34 * (1 - v0)})`; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(D[0], D[1]); c.fill(); c.strokeStyle = 'rgba(12,14,22,0.5)'; c.lineWidth = 1.6; c.stroke(); } }
        // ridge tiles, and a pair of pigeons keeping warm by the stack
        { const xr0 = gsX(-22, Z), yr = gsY(hr, Z); c.fillStyle = '#8a5a48'; c.fillRect(xr0, yr - 0.12 * s, 44 * s, 0.2 * s); c.fillStyle = 'rgba(240,246,252,0.35)'; c.fillRect(xr0, yr - 0.12 * s, 44 * s, 0.05 * s); c.strokeStyle = 'rgba(30,14,10,0.6)'; c.lineWidth = Math.max(1, s * 0.015); for (let i = 0; i < 98; i++) { const x_ = xr0 + i * 0.45 * s; c.beginPath(); c.moveTo(x_, yr - 0.12 * s); c.lineTo(x_, yr + 0.08 * s); c.stroke(); }
            for (const [px, d, sd] of [[-1.5, 1, 1], [-1.95, -1, 2], [2.6, -1, 3]]) { const bx = gsX(px, Z), by = yr - 0.12 * s, nod = Math.sin(t * 3 + sd * 2) > 0.7 ? 0.03 * s : 0; c.save(); c.translate(bx, by); c.scale(d * s, s); c.fillStyle = '#5c6470'; c.beginPath(); c.ellipse(0, -0.13, 0.17, 0.11, -0.25, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-0.1, -0.13); c.lineTo(-0.32, -0.04); c.lineTo(-0.12, -0.05); c.fill(); c.fillStyle = '#4a5a5e'; c.beginPath(); c.ellipse(0.13, -0.25 + nod / s, 0.06, 0.07, 0, 0, TAU); c.fill(); c.fillRect(0.06, -0.24, 0.1, 0.12); c.fillStyle = '#c88a50'; c.fillRect(0.18, -0.25 + nod / s, 0.05, 0.02); c.fillRect(-0.02, -0.04, 0.02, 0.05); c.fillRect(0.04, -0.04, 0.02, 0.05); c.restore(); }
            for (const [px, k] of [[-7.4, 5], [7.9, 4]]) gsStack(c, s, gsX(px, Z), y0 + 0.3 * s, 1.7, 1.6, k, '#6a3c30', 0).forEach((p, i) => gsPlume(c, t, p[0], p[1], s, { seed: 700 + i + k, n: 18, h: 8, wind: 1.6, col: '#5a544e', a: 0.6, spread: 1.4, life: 3.8 })); }
        const P = gsStack(ctx, s, gsX(X, Z), y0 + 0.3 * s, 1.9, 1.5, 4, '#7a4436', 0); P.forEach((p, i) => gsPlume(ctx, t * 1.25, p[0], p[1], s, { seed: 500 + i, n: 26, h: 8.5, wind: 1.3, col: i % 2 ? '#4e4844' : '#5c5650', a: 0.85, spread: 1.25, life: 3.2 }));
    }
    // the lid: smoke spreading flat under the warm air, thickening over the reveal
    { const r = rngFrom(88); for (let k = 0; k < 46; k++) { const y = lerp(-40, 470, Math.pow(r(), 1.3)), rx = 260 + r() * 330, ry = 46 + r() * 70, px = ((r() * 1.7 * W + t * (14 + r() * 26)) % (1.7 * W)) - 0.35 * W; ctx.globalAlpha = (0.12 + 0.55 * low) * (0.5 + 0.5 * r()); ctx.drawImage(gsPuffSprite(r() < 0.5 ? '#6a604c' : '#857756', k % 3), px - rx, y - ry, rx * 2, ry * 2); } ctx.globalAlpha = 1; }
    // the first instant: we come out of the flue with the smoke
    const veil = 1 - smooth(lt / 0.5); if (veil > 0.01) { const r = rngFrom(5); for (let k = 0; k < 26; k++) { const rad = 260 + r() * 300, px = r() * W, py = r() * H - lt * 900; ctx.globalAlpha = veil * 0.8; ctx.drawImage(gsPuffSprite('#3e3834', k % 3), px - rad, py - rad, rad * 2, rad * 2); } ctx.globalAlpha = 1; }
    Object.assign(GSV, gv); gsSootSpecks(ctx, t, 60);
}, { post: lt => ({ grade: 'rgba(110,96,60,0.14)', vig: 0.75, grain: 0.075 }) });
