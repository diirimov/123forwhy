// ============================================================================
// THE STROKE · sets (present day). Painted in the house manner: deep layered backgrounds with parallax, motivated
// light (warm morning kitchen, clean cool hospital, soft rehab morning), grime and clutter so nothing reads empty.
// All coordinates are world pixels of the 1080x1920 frame at camera z = 1; callers wrap them in layer(ctx, cam, d).
// ============================================================================
'use strict';
const ST_INK = 'rgba(26,16,12,0.55)';
function stRect(ctx, x, y, w, h, c, r = 0) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function stInk(ctx, w = 2.4) { ctx.strokeStyle = ST_INK; ctx.lineWidth = w; ctx.stroke(); }
// ---------------------------------------------------------------- the wall clock (7:42; the second hand ticks on kicks)
const ST_TIME = { h: 7, m: 42 };
function stClock(ctx, x, y, r, t, o = {}) {
    const h = o.h ?? ST_TIME.h, m = o.m ?? ST_TIME.m, sec = o.sec ?? ((Math.floor(t / BM.beat) * 1) % 60), glowK = o.glow ?? 0;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 8, 12, r * 1.04, r * 1.04); ctx.fill();
    ctx.fillStyle = lg(ctx, -r, -r, r, r, [[0, '#3a3a3e'], [0.5, '#1e1e22'], [1, '#0e0e10']]); ellipse(ctx, 0, 0, r * 1.06, r * 1.06); ctx.fill();
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, 2, r * 1.2, [[0, '#fbf6ec'], [0.7, '#ece4d4'], [1, '#c8bca8']]); ellipse(ctx, 0, 0, r * 0.94, r * 0.94); ctx.fill();
    if (glowK > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 0, 0, 2, r * 1.6, [[0, `rgba(255,236,200,${0.5 * glowK})`], [1, 'rgba(255,236,200,0)']]); ellipse(ctx, 0, 0, r * 1.6, r * 1.6); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, big = k % 5 === 0; ctx.strokeStyle = big ? '#1a1a1e' : 'rgba(30,30,34,0.5)'; ctx.lineWidth = big ? r * 0.045 : r * 0.015;
        ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * (big ? 0.72 : 0.8), -Math.cos(a) * r * (big ? 0.72 : 0.8)); ctx.lineTo(Math.sin(a) * r * 0.86, -Math.cos(a) * r * 0.86); ctx.stroke(); }
    if (r > 60) { ctx.fillStyle = '#1a1a1e'; ctx.font = `700 ${r * 0.17}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const [n, k] of [[12, 0], [3, 15], [6, 30], [9, 45]]) { const a = k / 60 * TAU; ctx.fillText(String(n), Math.sin(a) * r * 0.58, -Math.cos(a) * r * 0.58); } }
    const hand = (a, L, w, c) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, r * 0.12); ctx.lineTo(-w * 0.6, -L); ctx.lineTo(w * 0.6, -L); ctx.lineTo(w, r * 0.12); ctx.closePath(); ctx.fill(); ctx.restore(); };
    ctx.save(); ctx.translate(4, 5); ctx.globalAlpha = 0.25; hand((h + m / 60) / 12 * TAU, r * 0.48, r * 0.05, '#000'); hand(m / 60 * TAU, r * 0.72, r * 0.035, '#000'); ctx.restore();
    hand((h + m / 60) / 12 * TAU, r * 0.48, r * 0.05, '#18181c'); hand(m / 60 * TAU, r * 0.72, r * 0.035, '#18181c');
    if (o.second !== false) hand(sec / 60 * TAU, r * 0.8, r * 0.012, '#c8322a');
    ctx.fillStyle = '#c8322a'; ellipse(ctx, 0, 0, r * 0.05, r * 0.05); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.4, r * 0.55, r * 0.22, -0.5, 0, TAU); ctx.fill();   // glass reflection
    ctx.restore();
}
// ---------------------------------------------------------------- KITCHEN (morning, warm)
// o.winX: window centre; o.clock: [x,y,r] or false; o.floorY: where the table/counter sits
function stKitchenBack(ctx, t, o = {}) {
    const winX = o.winX ?? 820, winY = o.winY ?? 520, fy = o.floorY ?? 1300;
    // wall: warm cream plaster with a soft gradient from the window
    ctx.fillStyle = lg(ctx, 0, -200, 0, fy, [[0, '#d8c2a0'], [1, '#b89c78']]); ctx.fillRect(-400, -400, W + 800, fy + 400);
    ctx.fillStyle = rg(ctx, winX, winY, 40, 900, [[0, 'rgba(255,236,196,0.55)'], [1, 'rgba(255,236,196,0)']]); ctx.fillRect(-400, -400, W + 800, fy + 400);
    ttGrime(ctx, -400, -400, W + 800, fy + 400, 0.18, 3, 1.4);
    // window: muted green garden, a tree, sky
    const ww = 360, wh = 520;
    ctx.save(); ctx.beginPath(); ctx.rect(winX - ww / 2, winY - wh / 2, ww, wh); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, winY - wh / 2, 0, winY + wh / 2, [[0, '#fff2d4'], [0.45, '#f6d8a8'], [1, '#bcc49a']]); ctx.fillRect(winX - ww / 2, winY - wh / 2, ww, wh);
    const r = rngFrom(31); for (let k = 0; k < 40; k++) { const px = winX - ww / 2 + r() * ww, py = winY - 40 + r() * wh * 0.6, rr = 30 + r() * 60; ctx.fillStyle = col(mix('#8a9a5a', '#c8c088', r()), 0.5); ellipse(ctx, px + Math.sin(t * 0.8 + k) * 3, py, rr, rr * 0.8); ctx.fill(); }
    ctx.fillStyle = 'rgba(80,70,50,0.5)'; ctx.fillRect(winX + 60, winY - 20, 16, 400);
    glow(ctx, winX - 80, winY - 140, 260, '#fff0c8', 0.7);
    ctx.restore();
    // frame + mullions + sill with a plant
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 22; ctx.strokeRect(winX - ww / 2, winY - wh / 2, ww, wh); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(winX, winY - wh / 2); ctx.lineTo(winX, winY + wh / 2); ctx.moveTo(winX - ww / 2, winY); ctx.lineTo(winX + ww / 2, winY); ctx.stroke();
    stRect(ctx, winX - ww / 2 - 40, winY + wh / 2 + 6, ww + 80, 26, '#e8dcc4', 4);
    stPlant(ctx, winX - 110, winY + wh / 2 + 6, 0.9, t, 1); stPlant(ctx, winX + 120, winY + wh / 2 + 6, 0.65, t, 2);
    // upper cabinets (sage green), open shelf with jars, a cutting board
    for (let k = 0; k < 3; k++) { const x = (o.cabX ?? -60) + k * 200; stRect(ctx, x, 120, 188, 330, '#7a8a6e', 6); stRect(ctx, x + 14, 136, 160, 298, '#8a9a7c', 4); ctx.strokeStyle = 'rgba(40,50,36,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(x + 14, 136, 160, 298); stRect(ctx, x + 150, 360, 8, 50, '#c8b890', 3); }
    const shX = o.shelfX ?? -40; stRect(ctx, shX, 560, 520, 16, '#8a6a46', 3);
    const r2 = rngFrom(7); for (let k = 0; k < 7; k++) { const x = shX + 20 + k * 70, h_ = 70 + r2() * 50, c = ['#d8c8a8', '#a87a4a', '#e8e0d0', '#6a8a9a', '#c86a3a', '#e8d8b0', '#8a5a3a'][k]; stRect(ctx, x, 560 - h_, 50, h_, c, 8); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 8, 570 - h_, 8, h_ - 20); stRect(ctx, x - 2, 548 - h_, 54, 16, shade(c, 0.3), 4); }
    // tiled backsplash and the counter line
    const by = o.counterY ?? 880; ctx.save(); ctx.beginPath(); ctx.rect(-400, by - 260, W + 800, 260); ctx.clip();
    ctx.fillStyle = '#e6dcc8'; ctx.fillRect(-400, by - 260, W + 800, 260); ctx.strokeStyle = 'rgba(150,130,100,0.45)'; ctx.lineWidth = 2;
    for (let y = by - 260; y < by; y += 44) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); for (let x = -400 + ((y / 44) % 2) * 44; x < W + 400; x += 88) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke(); } }
    ctx.restore();
    ctx.fillStyle = lg(ctx, 0, fy, 0, H + 600, [[0, '#8a6a4a'], [1, '#4a3424']]); ctx.fillRect(-400, fy, W + 800, H + 800); ttFillTile(ctx, bd2WoodTile('#7a5a3e', 5), -400, fy, W + 800, H + 800, 1.4); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-400, fy, W + 800, 24);
    stRect(ctx, -400, by, W + 800, 40, '#d8ccb4'); stRect(ctx, -400, by + 40, W + 800, fy - by, '#6a7a5e'); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-400, by + 40, W + 800, 20);
    for (let k = 0; k < 6; k++) { const x = -360 + k * 260; ctx.strokeStyle = 'rgba(30,40,26,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(x, by + 80, 230, fy - by - 100); stRect(ctx, x + 100, by + 100, 40, 8, '#c8b890', 3); }
    // counter objects: kettle (a thread of steam), toaster, fruit bowl
    stKettle(ctx, o.kettleX ?? 140, by, 1, t); stToaster(ctx, (o.kettleX ?? 140) + 200, by, 0.9);
    stBowl(ctx, (o.kettleX ?? 140) + 420, by, 0.9);
    if (o.clock !== false) { const [cx, cy, cr] = o.clock || [330, 330, 74]; stClock(ctx, cx, cy, cr, t, { glow: o.clockGlow || 0 }); }
}
function stPlant(ctx, x, y, s, t, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const r = rngFrom(seed * 9); ctx.strokeStyle = '#4a6a34'; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.8 + Math.sin(t * 1.1 + k) * 0.03, L = 60 + r() * 70; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(Math.cos(a) * L * 0.4, -40 + Math.sin(a) * L * 0.6, Math.cos(a) * L, -40 + Math.sin(a) * L); ctx.stroke();
        ctx.fillStyle = r() < 0.5 ? '#5a8a3e' : '#76a24e'; ellipse(ctx, Math.cos(a) * L, -40 + Math.sin(a) * L, 18, 9, a); ctx.fill(); }
    ctx.fillStyle = lg(ctx, -34, 0, 34, 0, [[0, '#9a5a3a'], [0.5, '#c87a4e'], [1, '#8a4a2e']]); ctx.beginPath(); ctx.moveTo(-36, -46); ctx.lineTo(36, -46); ctx.lineTo(28, 0); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fill(); stInk(ctx, 2);
    ctx.restore();
}
function stKettle(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#5a6a70'], [0.4, '#c8d4d8'], [0.7, '#8a9aa0'], [1, '#3a4448']]); ctx.beginPath(); ctx.moveTo(-56, 0); ctx.quadraticCurveTo(-64, -90, -30, -118); ctx.lineTo(30, -118); ctx.quadraticCurveTo(64, -90, 56, 0); ctx.closePath(); ctx.fill(); stInk(ctx);
    ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-34, -112); ctx.quadraticCurveTo(0, -170, 34, -112); ctx.stroke();
    ctx.fillStyle = '#3a4448'; ctx.beginPath(); ctx.moveTo(52, -60); ctx.lineTo(96, -96); ctx.lineTo(100, -86); ctx.lineTo(58, -40); ctx.closePath(); ctx.fill();
    ttSmoke(ctx, t, 100, -100, '#ffffff', 0.12, 4, 5, 160, 0.4);
    ctx.restore();
}
function stToaster(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#8a2a22'], [0.45, '#d8564a'], [1, '#6a1e18']]); ctx.beginPath(); ctx.roundRect(-70, -110, 140, 110, 26); ctx.fill(); stInk(ctx);
    ctx.fillStyle = '#2a1410'; ctx.fillRect(-46, -112, 30, 8); ctx.fillRect(14, -112, 30, 8); ctx.fillStyle = '#c8a070'; ctx.fillRect(-44, -124, 26, 16); ctx.fillRect(16, -122, 26, 14); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-56, -96, 12, 70); ctx.restore(); }
function stBowl(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const [px, py, r, c] of [[-40, -46, 30, '#e8a83a'], [0, -56, 32, '#c83a2a'], [36, -44, 28, '#9ab83a'], [-12, -78, 26, '#e8c84a']]) { ctx.fillStyle = rg(ctx, px - r * 0.3, py - r * 0.3, 2, r, [[0, tint(c, 0.4)], [1, shade(c, 0.3)]]); ellipse(ctx, px, py, r, r); ctx.fill(); }
    ctx.fillStyle = lg(ctx, -80, 0, 80, 0, [[0, '#a8a090'], [0.5, '#f0e8d8'], [1, '#8a8274']]); ctx.beginPath(); ctx.moveTo(-84, -40); ctx.quadraticCurveTo(0, 30, 84, -40); ctx.closePath(); ctx.fill(); stInk(ctx); ctx.restore(); }
// the breakfast table (foreground plane): a wooden top with a linen runner, plates, toast, a jug of juice
function stTable(ctx, y, t, o = {}) {
    const x0 = o.x0 ?? -200, x1 = o.x1 ?? W + 200;
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 400, [[0, '#a87a50'], [0.3, '#8a6040'], [1, '#4a3020']]); ctx.fillRect(x0, y, x1 - x0, 900);
    ttFillTile(ctx, bd2WoodTile('#8a6040', 11), x0, y, x1 - x0, 900, 1.2); ctx.fillStyle = 'rgba(40,20,10,0.25)'; ctx.fillRect(x0, y, x1 - x0, 900);
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 30, [[0, 'rgba(255,230,190,0.5)'], [1, 'rgba(255,230,190,0)']]); ctx.fillRect(x0, y, x1 - x0, 30);
    if (o.runner) { ctx.fillStyle = '#e8dcc6'; ctx.fillRect((o.runX ?? 380), y, 320, 900); ctx.strokeStyle = '#b8563a'; ctx.lineWidth = 6; for (const dx of [16, 304]) { ctx.beginPath(); ctx.moveTo((o.runX ?? 380) + dx, y); ctx.lineTo((o.runX ?? 380) + dx, y + 900); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x0, y, x1 - x0, 6);
}
function stPlate(ctx, x, y, s, toast = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.42);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(ctx, 6, 14, 120, 120); ctx.fill(); ctx.fillStyle = rg(ctx, -30, -30, 10, 130, [[0, '#ffffff'], [1, '#d8d4cc']]); ellipse(ctx, 0, 0, 120, 120); ctx.fill(); ctx.strokeStyle = 'rgba(120,110,100,0.5)'; ctx.lineWidth = 3; ellipse(ctx, 0, 0, 84, 84); ctx.stroke();
    ctx.restore(); if (toast) { ctx.save(); ctx.translate(x, y - 10 * s); ctx.scale(s, s); ctx.fillStyle = '#c88a4a'; ctx.beginPath(); ctx.roundRect(-60, -24, 110, 40, 10); ctx.fill(); ctx.fillStyle = '#e8b878'; ctx.beginPath(); ctx.roundRect(-52, -20, 94, 30, 8); ctx.fill(); ctx.fillStyle = '#f4d070'; ellipse(ctx, -6, -6, 26, 8); ctx.fill(); ctx.restore(); } }
// a coffee mug (side view); o.tilt rotates it, o.fill = coffee level visible at the rim
function stMug(ctx, x, y, s, rot = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const c = o.c || '#e8e0d2';
    ctx.strokeStyle = shade(c, 0.25); ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(62, -62, 34, -1.3, 1.3); ctx.stroke();
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, shade(c, 0.35)], [0.35, c], [0.6, tint(c, 0.3)], [1, shade(c, 0.4)]]); ctx.beginPath(); ctx.moveTo(-58, -128); ctx.lineTo(58, -128); ctx.lineTo(52, 0); ctx.quadraticCurveTo(0, 12, -52, 0); ctx.closePath(); ctx.fill(); stInk(ctx, 2.6);
    ctx.fillStyle = '#b84a3a'; ctx.fillRect(-56, -92, 112, 14);
    ctx.fillStyle = '#3a2214'; ellipse(ctx, 0, -126, 56, 12); ctx.fill(); ctx.fillStyle = 'rgba(255,220,180,0.35)'; ellipse(ctx, -14, -128, 22, 4); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- a smartphone (o.screen: lines of text; o.call: the green call UI)
function stPhone(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.roundRect(-110, -220, 220, 440, 34); ctx.fill(); ctx.strokeStyle = '#3a3e46'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -200, 0, 200, [[0, '#1c2a3a'], [1, '#0c141e']]); ctx.beginPath(); ctx.roundRect(-98, -206, 196, 412, 24); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (o.call) { const p = 0.5 + 0.5 * Math.sin(t * 6);
        ctx.fillStyle = '#ffffff'; ctx.font = '700 22px Inter'; ctx.fillText('EMERGENCY', 0, -120); ctx.font = '600 16px Inter'; ctx.fillStyle = '#9ab4c8'; ctx.fillText(o.status || 'calling…', 0, -88);
        ctx.fillStyle = `rgba(80,200,120,${0.25 + 0.25 * p})`; ellipse(ctx, 0, 110, 46 + 8 * p, 46 + 8 * p); ctx.fill(); ctx.fillStyle = '#e8463a'; ellipse(ctx, 0, 110, 34, 34); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 118, 16, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ellipse(ctx, -56 + j * 56, -20 + k * 46, 18, 18); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(-98, -206); ctx.lineTo(40, -206); ctx.lineTo(-98, 60); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (o.glow) glow(ctx, x, y, 260 * s, '#8ac8ff', 0.4 * o.glow);
}
// ---------------------------------------------------------------- STREET (morning) and the AMBULANCE
function stStreetBack(ctx, t, o = {}) {
    const hz = o.hz ?? 900;
    ctx.fillStyle = lg(ctx, 0, -300, 0, hz, [[0, '#9ab8d4'], [0.6, '#f0d8b8'], [1, '#f8e0c0']]); ctx.fillRect(-500, -500, W + 1000, hz + 500);
    { const r = rngFrom(8); for (let k = 0; k < 7; k++) { const cx = -300 + k * 260 + r() * 80 + t * 6, cy = 80 + r() * 260, sc = 0.7 + r() * 0.6; for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(255,246,232,${0.55 + 0.2 * r()})`; ellipse(ctx, cx + (j - 2.5) * 46 * sc, cy - Math.sin(j / 5 * Math.PI) * 40 * sc, 70 * sc, 52 * sc); ctx.fill(); } } }
    glow(ctx, 860, 300, 420, '#fff0c8', 0.6);
    // houses: a terrace of brick and render, porches, a tree line (3 depth bands)
    const r = rngFrom(41);
    for (let k = 0; k < 9; k++) { const x = -420 + k * 210, h = 300 + r() * 120, c = ['#b88a6a', '#d8c4a8', '#9a6a52', '#c8b8a0', '#a87a5e'][k % 5];
        ctx.fillStyle = shade(c, 0.1); ctx.fillRect(x, hz - h, 200, h); ctx.fillStyle = shade(c, 0.35); ctx.beginPath(); ctx.moveTo(x - 10, hz - h); ctx.lineTo(x + 100, hz - h - 90); ctx.lineTo(x + 210, hz - h); ctx.closePath(); ctx.fill();
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { stRect(ctx, x + 30 + i * 90, hz - h + 60 + j * 120, 56, 76, '#3a4a5a'); ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fillRect(x + 32 + i * 90, hz - h + 62 + j * 120, 20, 72); } }
    for (let k = 0; k < 14; k++) { const x = -400 + k * 130 + r() * 40, rr = 70 + r() * 50; ctx.fillStyle = col(mix('#5a7a46', '#8aa05a', r()), 0.95); ellipse(ctx, x + Math.sin(t * 0.6 + k) * 3, hz - 40 - r() * 60, rr, rr * 0.85); ctx.fill(); }
    // pavement + road
    ctx.fillStyle = '#b8b0a4'; ctx.fillRect(-500, hz, W + 1000, 90); ctx.fillStyle = '#9a9288'; ctx.fillRect(-500, hz + 86, W + 1000, 14);
    ctx.fillStyle = lg(ctx, 0, hz + 100, 0, H + 400, [[0, '#5a5a60'], [1, '#2a2a30']]); ctx.fillRect(-500, hz + 100, W + 1000, H + 400);
    ctx.fillStyle = 'rgba(240,230,200,0.6)'; for (let k = -4; k < 12; k++) ctx.fillRect(k * 220 - ((o.roll || 0) % 220), hz + 420, 120, 14);
}
// the ambulance (side view, facing right), lights rotate (warm/blue sweep, no strobe)
function stAmbulance(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 8, 560, 40); ctx.fill();
    // box body + cab
    ctx.fillStyle = lg(ctx, 0, -520, 0, 0, [[0, '#ffffff'], [0.7, '#e8ecee'], [1, '#b8c0c4']]); ctx.beginPath(); ctx.roundRect(-520, -500, 700, 420, 18); ctx.fill(); stInk(ctx, 3);
    ctx.beginPath(); ctx.moveTo(180, -80); ctx.lineTo(180, -380); ctx.lineTo(330, -380); ctx.quadraticCurveTo(420, -360, 470, -220); ctx.lineTo(500, -200); ctx.lineTo(510, -80); ctx.closePath(); ctx.fill(); stInk(ctx, 3);
    ctx.fillStyle = '#2a3a4a'; ctx.beginPath(); ctx.moveTo(210, -360); ctx.lineTo(320, -360); ctx.quadraticCurveTo(390, -340, 430, -240); ctx.lineTo(210, -240); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(230, -350); ctx.lineTo(280, -350); ctx.lineTo(240, -250); ctx.lineTo(220, -250); ctx.closePath(); ctx.fill();
    // livery: battenburg-like checks (generic green/yellow) and a red stripe, a plain star-of-life free cross
    for (let k = 0; k < 14; k++) { ctx.fillStyle = k % 2 ? '#e8d23a' : '#2e8a4a'; ctx.fillRect(-500 + k * 48, -230, 48, 50); ctx.fillStyle = k % 2 ? '#2e8a4a' : '#e8d23a'; ctx.fillRect(-500 + k * 48, -180, 48, 50); }
    ctx.fillStyle = '#c8322a'; ctx.fillRect(-500, -260, 980, 18);
    ctx.fillStyle = '#2a5a8a'; ctx.font = '800 64px Inter'; ctx.textAlign = 'center'; ctx.fillText('AMBULANCE', -160, -320);
    // wheels
    for (const wx of [-360, 330]) { ctx.fillStyle = '#141416'; ellipse(ctx, wx, -40, 78, 78); ctx.fill(); ctx.fillStyle = '#8a9096'; ellipse(ctx, wx, -40, 38, 38); ctx.fill(); ctx.strokeStyle = '#3a3e44'; ctx.lineWidth = 6; const a = (o.roll || 0) / 78; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(wx, -40); ctx.lineTo(wx + Math.cos(a + k * 1.256) * 36, -40 + Math.sin(a + k * 1.256) * 36); ctx.stroke(); } }
    // light bar: rotating beacons (smooth sweep)
    for (const [lx, c, ph] of [[-480, '#4a7aff', 0], [-120, '#ff4a3a', 1.6], [260, '#4a7aff', 3.1]]) { const p = 0.5 + 0.5 * Math.sin(t * 7 + ph);
        stRect(ctx, lx - 40, -530, 80, 32, shade(c, 0.4), 8); ctx.fillStyle = col(c, 0.5 + 0.5 * p); ctx.beginPath(); ctx.roundRect(lx - 34, -526, 68, 24, 6); ctx.fill(); glow(ctx, lx, -514, 160 + 120 * p, c, 0.5 * p); }
    ctx.restore();
}
// ---------------------------------------------------------------- HOSPITAL (emergency bay: clean, cool)
function stHospBack(ctx, t, o = {}) {
    const fy = o.floorY ?? 1350;
    ctx.fillStyle = lg(ctx, 0, -300, 0, fy, [[0, '#c8d8dc'], [1, '#a8bcc2']]); ctx.fillRect(-400, -400, W + 800, fy + 400);
    // ceiling with light panels
    ctx.fillStyle = '#e4ecee'; ctx.fillRect(-400, -400, W + 800, 360);
    for (let k = 0; k < 4; k++) { const x = -200 + k * 400; stRect(ctx, x, -120, 300, 60, '#ffffff', 4); glow(ctx, x + 150, -60, 380, '#e8f4ff', 0.5); }
    // privacy curtain on a rail (pale teal, soft folds that sway)
    const cx = o.curtX ?? -80; ctx.strokeStyle = '#9aa8ae'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-400, -20); ctx.lineTo(W + 400, -20); ctx.stroke();
    ctx.save(); for (let k = 0; k < 9; k++) { const x = cx + k * 46, sw = Math.sin(t * 0.9 + k * 0.7) * 6; ctx.fillStyle = lg(ctx, x, 0, x + 46, 0, [[0, '#7aa8a4'], [0.5, '#a8d0ca'], [1, '#6a9894']]); ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 46, -10); ctx.lineTo(x + 48 + sw, fy - 60); ctx.lineTo(x + 2 + sw, fy - 60); ctx.closePath(); ctx.fill(); } ctx.restore();
    // wall: oxygen and suction panel, a vital-signs monitor on an arm, a hand-rub dispenser, a wall clock
    const mx = o.monX ?? 760; stRect(ctx, mx - 220, 420, 440, 120, '#dfe6e8', 10); for (let k = 0; k < 4; k++) { stRect(ctx, mx - 190 + k * 100, 450, 60, 60, ['#2a7a4a', '#e8e8e8', '#e8c83a', '#3a5a9a'][k], 30); }
    ctx.strokeStyle = '#7a8a90'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(mx + 120, 380); ctx.lineTo(mx + 60, 240); ctx.stroke();
    stMonitor(ctx, mx, 180, 0.9, t, o);
    stRect(ctx, mx - 330, 600, 70, 130, '#f0f4f4', 8); stRect(ctx, mx - 320, 700, 50, 20, '#3a8ac8', 4);
    if (o.clock) stClock(ctx, o.clock[0], o.clock[1], o.clock[2], t, { h: o.clock[3] ?? 8, m: o.clock[4] ?? 21 });
    // floor: pale vinyl with reflections
    ctx.fillStyle = lg(ctx, 0, fy, 0, H + 400, [[0, '#9aaeb4'], [1, '#6a7e86']]); ctx.fillRect(-400, fy, W + 800, H + 400);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 4; k++) ctx.fillRect(-200 + k * 400, fy + 20, 260, 500);
    ttGrime(ctx, -400, -400, W + 800, fy + 400, 0.07, 5, 1.2);
}
// vital-signs monitor: ECG trace scrolls, the beep (heart) follows the music's tom lub-dub
function stMonitor(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    stRect(ctx, -200, -130, 400, 260, '#2a2e34', 18); stRect(ctx, -182, -112, 364, 224, '#06120e', 8);
    ctx.save(); ctx.beginPath(); ctx.rect(-182, -112, 364, 224); ctx.clip();
    ctx.strokeStyle = 'rgba(80,255,140,0.9)'; ctx.lineWidth = 3.5; ctx.beginPath();
    for (let k = 0; k <= 120; k++) { const px = -180 + k * 3, tt = t - (120 - k) * 0.008, ph = since(TOMS, tt), v = ph < 0.12 ? Math.sin(ph / 0.12 * TAU) * (ph < 0.04 ? 46 : -14) : 0; const py = -30 - v; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.strokeStyle = 'rgba(90,200,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 120; k++) { const px = -180 + k * 3, py = 50 + Math.sin((t - (120 - k) * 0.008) * 6) * 12; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.fillStyle = '#5aff8c'; ctx.font = '800 44px Inter'; ctx.textAlign = 'right'; ctx.fillText(String(o.hr ?? 96), 170, -66); ctx.fillStyle = '#5ac8ff'; ctx.font = '700 26px Inter'; ctx.fillText(o.bp || '168/94', 170, 96);
    ctx.restore(); ctx.restore();
}
// CT room: the gantry ring (blue LED), the patient table, a control window
function stCTRoom(ctx, t, o = {}) {
    const fy = o.floorY ?? 1400;
    ctx.fillStyle = lg(ctx, 0, -300, 0, fy, [[0, '#dce6ea'], [1, '#b4c4ca']]); ctx.fillRect(-400, -400, W + 800, fy + 400);
    stRect(ctx, -380, 260, 520, 360, '#3a4a54', 10); ctx.fillStyle = lg(ctx, -380, 260, 140, 620, [[0, 'rgba(160,210,240,0.5)'], [1, 'rgba(60,110,140,0.4)']]); ctx.fillRect(-360, 280, 480, 320);
    ctx.fillStyle = 'rgba(20,30,40,0.5)'; ctx.fillRect(-300, 420, 120, 180);   // a figure in the control room (silhouette)
    ellipse(ctx, -240, 400, 34, 40); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, fy, 0, H + 400, [[0, '#9aaab0'], [1, '#6a7a80']]); ctx.fillRect(-400, fy, W + 800, H + 400);
    for (let k = 0; k < 3; k++) { stRect(ctx, 100 + k * 360, -140, 260, 50, '#ffffff', 4); glow(ctx, 230 + k * 360, -100, 340, '#eaf4ff', 0.45); }
}
function stGantry(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 460, 520, 50); ctx.fill();
    ctx.fillStyle = lg(ctx, -480, 0, 480, 0, [[0, '#b8c4ca'], [0.4, '#f4f8fa'], [1, '#9aa6ac']]); ctx.beginPath(); ctx.roundRect(-480, -480, 960, 940, 120); ctx.fill(); stInk(ctx, 3);
    ctx.fillStyle = '#2a3440'; ellipse(ctx, 0, -10, 290, 290); ctx.fill();
    const p = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.strokeStyle = `rgba(90,180,255,${0.7 * p})`; ctx.lineWidth = 16; ellipse(ctx, 0, -10, 320, 320); ctx.stroke(); glow(ctx, 0, -10, 520, '#5ab4ff', 0.25 * p);
    ctx.fillStyle = rg(ctx, 0, -10, 40, 290, [[0, '#0a141e'], [1, '#26323e']]); ellipse(ctx, 0, -10, 270, 270); ctx.fill();
    ctx.fillStyle = '#7a8a94'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('CT', 0, -380);
    if (o.laser) { ctx.strokeStyle = 'rgba(255,60,40,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-280, -10); ctx.lineTo(280, -10); ctx.moveTo(0, -290); ctx.lineTo(0, 270); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- REHAB GYM (soft morning)
function stRehabBack(ctx, t, o = {}) {
    const fy = o.floorY ?? 1320;
    ctx.fillStyle = lg(ctx, 0, -300, 0, fy, [[0, '#e8e0d0'], [1, '#c8bca6']]); ctx.fillRect(-400, -400, W + 800, fy + 400);
    // tall windows with soft sunlight, gauzy curtains, trees outside
    for (let k = 0; k < 3; k++) { const x = -260 + k * 420 + (o.winOff || 0), y = 60, w = 300, h = 900;
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#fff6e0'], [0.6, '#f4e4c0'], [1, '#c8d0a8']]); ctx.fillRect(x, y, w, h);
        const r = rngFrom(60 + k); for (let i = 0; i < 18; i++) { ctx.fillStyle = col(mix('#a8b880', '#d8d8a8', r()), 0.55); ellipse(ctx, x + r() * w + Math.sin(t * 0.7 + i) * 4, y + 300 + r() * 500, 60 + r() * 50, 50 + r() * 40); ctx.fill(); }
        glow(ctx, x + w * 0.4, y + 200, 300, '#fff8e8', 0.8); ctx.restore();
        ctx.strokeStyle = '#f8f4ec'; ctx.lineWidth = 18; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y + h * 0.35); ctx.lineTo(x + w, y + h * 0.35); ctx.stroke();
        ctx.fillStyle = 'rgba(255,252,244,0.55)'; ctx.beginPath(); ctx.moveTo(x - 30, y - 20); ctx.quadraticCurveTo(x + 30 + Math.sin(t * 0.8 + k) * 10, y + h * 0.5, x + 10, y + h + 20); ctx.lineTo(x - 40, y + h + 20); ctx.closePath(); ctx.fill(); }
    // wall bars, a mirror strip, a poster with simple exercise figures, a rack of soft weights
    for (let k = 0; k < 10; k++) { ctx.strokeStyle = '#b8905a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo((o.barsX ?? 1000), 400 + k * 80); ctx.lineTo((o.barsX ?? 1000) + 260, 400 + k * 80); ctx.stroke(); }
    stRect(ctx, (o.barsX ?? 1000) - 10, 360, 18, 900, '#8a6a3e'); stRect(ctx, (o.barsX ?? 1000) + 256, 360, 18, 900, '#8a6a3e');
    // floor: warm wood with a blue mat
    ctx.fillStyle = lg(ctx, 0, fy, 0, H + 400, [[0, '#c8a070'], [1, '#8a6a46']]); ctx.fillRect(-400, fy, W + 800, H + 400); ttFillTile(ctx, bd2WoodTile('#b8905e', 21), -400, fy, W + 800, H + 400, 1.6); ctx.fillStyle = 'rgba(255,236,200,0.15)'; ctx.fillRect(-400, fy, W + 800, H + 400);
    stRect(ctx, -100, fy + 80, 900, 260, '#4a7aa0', 12); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-100, fy + 80, 900, 30);
    // a pastel exercise ball and a walking frame
    ctx.fillStyle = rg(ctx, (o.ballX ?? 120) - 30, fy - 120, 10, 130, [[0, '#f4c8a8'], [1, '#c87a5a']]); ellipse(ctx, o.ballX ?? 120, fy - 90, 110, 110); ctx.fill(); stInk(ctx);
}
// parallel bars (front plane): two rails on posts
function stParallelBars(ctx, x0, x1, y, h, t) {
    for (const [dx, dy] of [[0, 0], [60, -40]]) { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 + dx, y - h + dy); ctx.lineTo(x1 + dx, y - h + dy); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + dx, y - h + dy - 4); ctx.lineTo(x1 + dx, y - h + dy - 4); ctx.stroke();
        for (const px of [x0 + 30, x1 - 30]) { ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px + dx, y - h + dy); ctx.lineTo(px + dx, y + dy); ctx.stroke(); } }
}
