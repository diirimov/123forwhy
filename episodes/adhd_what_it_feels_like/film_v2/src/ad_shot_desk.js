// ============================================================================
// WHAT ADHD FEELS LIKE · "FORGETTING THE ORIGINAL TASK" 8.824 - 12.000
//   A 8.824 - 10.588  match cut: the notebook thought IS the notebook on his desk. One crane back to an over-the-shoulder
//                     view; the laptop opens (homework page), at 9.706 (Z answers X) he clicks the picture of the day and
//                     the space image blooms; he explores it on the bell notes. The toothbrush is still in his right hand.
//   B 10.588 - 12.000 reverse: his face lit by the screen, the planet in his eyes; the hand with the toothbrush drifts
//                     up, he notices it ("...huh?"), then the screen wins again and the camera starts to fall into his eye.
//                     At exactly 12.000 the frame is adFrontClose(ctx, 12, 540, 900, 3.4) - the mind shot continues it.
// ============================================================================
'use strict';
const DK_N = { x: 232, y: 1168, s: 0.34, r: -0.2 };            // the notebook where it lies on the desk (final framing)
const DK_L = { x: 540, w: 520, h: 344, hinge: 806 };           // the laptop: screen centre x, size, hinge line
const DK_T = { click: 9.706, steps: [9.926, 10.037, 10.147, 10.368] };

// ---------------------------------------------------------------- the space picture (static nebula; the planet is live)
let _dkSpace = null;
function dkSpace() {
    if (_dkSpace) return _dkSpace; const w = 1200, h = 800, c = mkCanvas(w, h), g = c.getContext('2d'), r = rngFrom(4107);
    g.fillStyle = lgr(g, 0, 0, w, h, [[0, '#060a24'], [0.5, '#141a4a'], [1, '#1c0c34']]); g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    const cloud = (cx, cy, n, spread, rad, cols, a) => { for (let i = 0; i < n; i++) { const an = r() * TAU, d = Math.pow(r(), 0.7) * spread, x = cx + Math.cos(an) * d * 1.5, y = cy + Math.sin(an) * d * 0.8, rr = rad * (0.4 + r()), cc = cols[i % cols.length];
        g.fillStyle = rgr(g, x, y, 0, rr, [[0, col(cc, a * (0.5 + r() * 0.5))], [1, col(cc, 0)]]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } };
    cloud(420, 330, 46, 260, 170, ['#8a4dff', '#5a36d8', '#3fe0ff'], 0.16); cloud(820, 520, 40, 240, 160, ['#ff8a3c', '#ff5a8a', '#8a4dff'], 0.14);
    cloud(250, 620, 26, 180, 120, ['#3fe0ff', '#2a6cff'], 0.12); cloud(960, 170, 24, 170, 110, ['#3fe0ff', '#b48cff'], 0.13);
    // dark dust lanes
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) { const x = 200 + r() * 800, y = 200 + r() * 420, rr = 60 + r() * 110; g.fillStyle = rgr(g, x, y, 0, rr, [[0, 'rgba(8,8,30,0.3)'], [1, 'rgba(8,8,30,0)']]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    // stars: dust, bright ones with cross flares
    for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, s = r(); g.fillStyle = `rgba(${220 + r() * 35 | 0},${220 + r() * 35 | 0},255,${0.25 + s * 0.7})`; g.beginPath(); g.arc(x, y, 0.5 + s * s * 2.1, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 22, cc = ['#ffffff', '#bfe6ff', '#ffd9a0'][i % 3]; g.fillStyle = rgr(g, x, y, 0, rr, [[0, col(cc, 0.9)], [0.2, col(cc, 0.3)], [1, col(cc, 0)]]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        g.strokeStyle = col(cc, 0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - rr * 1.5, y); g.lineTo(x + rr * 1.5, y); g.moveTo(x, y - rr * 1.5); g.lineTo(x, y + rr * 1.5); g.stroke(); }
    return (_dkSpace = c);
}
// the picture with its live planet; (w,h) box filled "cover", zoom about the planet
function dkSpaceView(ctx, w, h, t, zoom, panX = 0, panY = 0) {
    const im = dkSpace(), sc = Math.max(w / im.width, h / im.height) * zoom, px = 690, py = 400;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    ctx.translate(w / 2 + panX, h / 2 + panY); ctx.scale(sc, sc); ctx.translate(-lerp(600, px, clamp((zoom - 1) * 1.2)), -lerp(400, py, clamp((zoom - 1) * 1.2)));
    ctx.drawImage(im, 0, 0); adPlanet(ctx, px, py, 120, t, { glow: 0.35, moon: 1, spin: 0.25, tilt: -0.32 });
    ctx.restore();
}

// ---------------------------------------------------------------- the room (static, cached): wall, window, posters, desk, clutter
function dkLeaf(g, x, y, a, len, w, c0, c1, lw = 4) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -w * 0.5); g.bezierCurveTo(len * 0.4, -w * 0.62, len * 0.8, -w * 0.3, len, 0); g.bezierCurveTo(len * 0.7, w * 0.3, len * 0.3, w * 0.55, 0, w * 0.5); g.closePath();
    g.fillStyle = lgr(g, 0, 0, len, 0, [[0, c0], [1, c1]]); if (lw) { g.strokeStyle = CS_INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } g.fill(); g.restore();
}
function dkRoomPaint(g) {
    const r = rngFrom(977);
    // wall: teal shadow, warm where the window light lands
    g.fillStyle = lgr(g, 0, 0, W, 900, [[0, '#2a5560'], [0.6, '#22424e'], [1, '#1a3240']]); g.fillRect(-200, -200, W + 400, 1100);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,10,20'},${0.012 + r() * 0.02})`; g.fillRect(-200 + r() * (W + 400), -200 + r() * 1100, 2 + r() * 5, 1 + r() * 2); }
    // window (left): frame, blinds, amber morning
    g.save(); g.translate(40, 110);
    g.fillStyle = '#12222c'; g.fillRect(-18, -18, 326, 476); g.fillStyle = lgr(g, 0, 0, 0, 440, [[0, '#ffe6b0'], [0.55, '#ffc070'], [1, '#ff9a50']]); g.fillRect(0, 0, 290, 440);
    g.fillStyle = 'rgba(120,70,40,0.55)'; g.beginPath(); g.moveTo(0, 440); g.lineTo(0, 330); g.bezierCurveTo(60, 280, 110, 330, 150, 300); g.bezierCurveTo(200, 262, 250, 310, 290, 290); g.lineTo(290, 440); g.fill();   // roofs/trees outside
    g.fillStyle = 'rgba(90,50,30,0.5)'; g.fillRect(190, 230, 46, 80); g.beginPath(); g.moveTo(180, 232); g.lineTo(213, 196); g.lineTo(246, 232); g.fill();
    for (let i = 0; i < 15; i++) { const y = 6 + i * 29; g.fillStyle = lgr(g, 0, y, 0, y + 15, [[0, '#f8e2c0'], [1, '#b88a5c']]); g.fillRect(-4, y, 298, 13); g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(-4, y + 13, 298, 3); }
    g.strokeStyle = CS_INK; g.lineWidth = 6; g.strokeRect(-18, -18, 326, 476); g.strokeStyle = '#0c1820'; g.lineWidth = 8; g.beginPath(); g.moveTo(145, 0); g.lineTo(145, 440); g.stroke();
    g.fillStyle = '#1a2e3a'; g.fillRect(-34, 456, 358, 26); g.strokeRect(-34, 456, 358, 26); g.restore();
    // window light on the wall (soft slats)
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,180,100,${0.07 - i * 0.004})`; g.beginPath(); g.moveTo(350, 150 + i * 44); g.lineTo(1100, 420 + i * 62); g.lineTo(1100, 446 + i * 62); g.lineTo(350, 168 + i * 44); g.fill(); } g.restore();
    // poster 1: a rocket over a ringed planet (screen print look)
    g.save(); g.translate(420, 70); g.rotate(-0.02); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(8, 10, 230, 320);
    g.fillStyle = lgr(g, 0, 0, 0, 320, [[0, '#1a1848'], [1, '#4a2a78']]); g.fillRect(0, 0, 230, 320);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * 230, r() * 320, 0.8 + r() * 1.6, 0, TAU); g.fill(); }
    g.fillStyle = '#ff8a3c'; g.beginPath(); g.arc(150, 215, 58, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,40,90,0.5)'; g.beginPath(); g.arc(170, 232, 58, 0, TAU); g.save(); g.clip(); g.beginPath(); g.arc(150, 215, 58, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = '#3fe0ff'; g.lineWidth = 6; g.beginPath(); g.ellipse(150, 215, 96, 20, -0.35, 0.15, Math.PI - 0.15); g.stroke();
    g.save(); g.translate(70, 110); g.rotate(-0.6); g.fillStyle = '#f4ecdc'; g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(20, -20, 18, 20, 14, 36); g.lineTo(-14, 36); g.bezierCurveTo(-18, 20, -20, -20, 0, -46); g.fill(); g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(-14, 20); g.lineTo(-30, 46); g.lineTo(-14, 36); g.fill(); g.beginPath(); g.moveTo(14, 20); g.lineTo(30, 46); g.lineTo(14, 36); g.fill();
    g.fillStyle = '#3fe0ff'; g.beginPath(); g.arc(0, -8, 8, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,190,90,0.9)'; g.beginPath(); g.moveTo(-9, 38); g.lineTo(0, 78); g.lineTo(9, 38); g.fill(); g.restore();
    g.fillStyle = '#f4ecdc'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('EXPLORE', 115, 300);
    g.strokeStyle = CS_INK; g.lineWidth = 4; g.strokeRect(0, 0, 230, 320); g.fillStyle = '#e8d8b0'; for (const [x, y] of [[12, 8], [218, 8]]) { g.fillRect(x - 14, y - 6, 28, 14); } g.restore();
    // poster 2: a gig poster (sound waves)
    g.save(); g.translate(690, 110); g.rotate(0.03); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(8, 10, 200, 270); g.fillStyle = '#f0d9a8'; g.fillRect(0, 0, 200, 270);
    for (let i = 0; i < 9; i++) { g.strokeStyle = ['#e2573c', '#2a8a8c', '#3a2a58'][i % 3]; g.lineWidth = 6; g.beginPath(); for (let x = 14; x <= 186; x += 4) { const y = 60 + i * 17 + Math.sin(x * 0.07 + i * 0.8) * 10 * Math.sin((x - 14) / 172 * Math.PI); x === 14 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = '#3a2a58'; g.font = '900 26px Inter'; g.textAlign = 'center'; g.fillText('LOUD', 100, 40); g.font = '700 13px Inter'; g.fillText('LIVE \u00b7 FRIDAY \u00b7 8 PM', 100, 246);
    g.strokeStyle = CS_INK; g.lineWidth = 4; g.strokeRect(0, 0, 200, 270); g.restore();
    // cork board with notes, a photo strip and a ticket
    g.save(); g.translate(900, 420); g.fillStyle = '#6a4630'; g.fillRect(-10, -10, 260, 250); g.fillStyle = '#b88a58'; g.fillRect(0, 0, 240, 230);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,50,20,${0.06 + r() * 0.1})`; g.fillRect(r() * 240, r() * 230, 2 + r() * 3, 2); }
    const sticky = (x, y, a, c, lines) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(3, 4, 70, 70); g.fillStyle = c; g.fillRect(0, 0, 70, 70); g.strokeStyle = 'rgba(40,30,20,0.6)'; g.lineWidth = 2.5; for (let i = 0; i < lines; i++) { g.beginPath(); g.moveTo(9, 18 + i * 13); g.lineTo(34 + hash(x + i) * 26, 18 + i * 13); g.stroke(); } g.fillStyle = '#e2573c'; g.beginPath(); g.arc(35, 6, 5, 0, TAU); g.fill(); g.restore(); };
    sticky(14, 16, -0.08, '#ffd86a', 3); sticky(98, 30, 0.06, '#8fe0d0', 4); sticky(20, 120, 0.05, '#ffb0a0', 2); sticky(150, 130, -0.1, '#ffd86a', 4);
    g.save(); g.translate(108, 122); g.rotate(0.12); g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, 36, 96); for (let i = 0; i < 3; i++) { g.fillStyle = ['#5a7a9a', '#c87a5a', '#6a5a8a'][i]; g.fillRect(4, 4 + i * 30, 28, 26); g.fillStyle = '#f0c8a8'; g.beginPath(); g.arc(18, 18 + i * 30, 7, 0, TAU); g.fill(); } g.restore();
    g.strokeStyle = CS_INK; g.lineWidth = 5; g.strokeRect(-10, -10, 260, 250); g.restore();
    // fairy lights along the top
    g.strokeStyle = '#0e1a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(330, 40); for (let i = 0; i < 6; i++) g.quadraticCurveTo(395 + i * 130, 96, 460 + i * 130, 40); g.stroke();
    for (let i = 0; i < 12; i++) { const x = 362 + i * 65, y = 40 + (i % 2 ? 22 : 26) - (i % 2 ? 0 : 2); const cc = ['#ffd27a', '#7fe8ff', '#ff9a6a', '#c9a0ff'][i % 4]; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, x, y + 6, 0, 46, [[0, col(cc, 0.5)], [1, col(cc, 0)]]); g.fillRect(x - 46, y - 40, 92, 92); g.restore(); g.fillStyle = cc; g.beginPath(); g.ellipse(x, y + 6, 7, 10, 0, 0, TAU); g.fill(); }
    // a floating shelf with books, a globe and a small trophy (right, above the board)
    g.fillStyle = '#3a2a22'; g.fillRect(900, 392, 280, 14);
    // ---- the desk
    const dy = 862; g.fillStyle = lgr(g, 0, dy, W, H, [[0, '#a8704a'], [0.45, '#8a5638'], [1, '#553426']]); g.fillRect(-200, dy, W + 400, H - dy + 200);
    g.save(); g.beginPath(); g.rect(-200, dy, W + 400, H); g.clip();
    for (let i = -8; i <= 8; i++) { g.strokeStyle = 'rgba(50,26,14,0.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(540 + i * 150, dy); g.lineTo(540 + i * 520, H + 200); g.stroke(); }
    for (let i = 0; i < 260; i++) { const x = -200 + r() * (W + 400), y = dy + r() * (H - dy + 200), k = (y - dy) / 1000; g.strokeStyle = `rgba(${r() < 0.5 ? '255,210,160' : '40,20,10'},${0.05 + r() * 0.08})`; g.lineWidth = 1 + k * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - 540) * 0.08 + 0.1, y + 30 + k * 120); g.stroke(); }
    g.fillStyle = lgr(g, 0, dy, 0, dy + 26, [[0, 'rgba(255,220,170,0.5)'], [1, 'rgba(255,220,170,0)']]); g.fillRect(-200, dy, W + 400, 26);
    // window light pooling on the left of the desk
    g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, 60, 1040, 20, 620, [[0, 'rgba(255,170,90,0.35)'], [1, 'rgba(255,170,90,0)']]); g.fillRect(-200, dy, 900, 900); g.restore();
    g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-200, dy); g.lineTo(W + 200, dy); g.stroke();
    // cactus in a pot (far left)
    g.save(); g.translate(70, 800); g.fillStyle = 'rgba(30,14,8,0.35)'; g.beginPath(); g.ellipse(14, 84, 70, 12, 0, 0, TAU); g.fill();
    g.fillStyle = lgr(g, -30, 0, 30, 0, [[0, '#7ac07a'], [1, '#2a6a4a']]); g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-26, -76, 52, 110, 26); g.fill(); g.stroke(); g.beginPath(); g.roundRect(22, -40, 26, 50, 13); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-48, -24, 26, 44, 13); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(240,255,230,0.6)'; g.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const x = -18 + (i % 4) * 12, y = -64 + Math.floor(i / 4) * 22; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke(); }
    g.fillStyle = '#ff7a8a'; g.beginPath(); g.arc(0, -80, 9, 0, TAU); g.fill();
    g.fillStyle = lgr(g, -40, 0, 40, 0, [[0, '#e88a5a'], [1, '#a04a30']]); g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, 20); g.lineTo(40, 20); g.lineTo(32, 84); g.lineTo(-32, 84); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c86a44'; g.fillRect(-44, 14, 88, 14); g.strokeRect(-44, 14, 88, 14); g.restore();
    // pencil cup
    g.save(); g.translate(188, 818); g.fillStyle = 'rgba(30,14,8,0.35)'; g.beginPath(); g.ellipse(10, 72, 58, 10, 0, 0, TAU); g.fill();
    [[-20, -0.14, '#ffd24a', 120], [-4, 0.02, '#3fa8e0', 140], [12, 0.12, '#e2573c', 112], [22, 0.26, '#6a4ad0', 126], [-12, -0.3, '#2a2a34', 100]].forEach(([x, a, c, L]) => { g.save(); g.translate(x, 20); g.rotate(a); g.fillStyle = c; g.strokeStyle = CS_INK; g.lineWidth = 3; g.fillRect(-6, -L, 12, L); g.strokeRect(-6, -L, 12, L); g.fillStyle = '#f0d0a0'; g.beginPath(); g.moveTo(-6, -L); g.lineTo(0, -L - 16); g.lineTo(6, -L); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = lgr(g, -36, 0, 36, 0, [[0, '#5ab0c0'], [1, '#1f5a6a']]); g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-36, -10, 72, 84, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-28, -4, 10, 70); g.restore();
    // desk lamp (right): base, two-part arm, shade pointing down-left
    g.save(); g.translate(948, 880); g.fillStyle = 'rgba(30,14,8,0.4)'; g.beginPath(); g.ellipse(0, 10, 86, 14, 0, 0, TAU); g.fill();
    g.fillStyle = '#2a3440'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 66, 16, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = CS_INK; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -4); g.lineTo(44, -170); g.lineTo(-50, -300); g.stroke(); g.strokeStyle = '#e2573c'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -4); g.lineTo(44, -170); g.lineTo(-50, -300); g.stroke();
    g.fillStyle = '#2a3440'; g.beginPath(); g.arc(44, -170, 11, 0, TAU); g.fill();
    g.save(); g.translate(-58, -306); g.rotate(-0.7); g.fillStyle = lgr(g, -50, 0, 50, 0, [[0, '#f07a50'], [1, '#a83a28']]); g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, -40); g.lineTo(26, -40); g.lineTo(62, 44); g.lineTo(-62, 44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff2c8'; g.beginPath(); g.ellipse(0, 44, 60, 12, 0, 0, TAU); g.fill(); g.restore();
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, 830, 640, 10, 300, [[0, 'rgba(255,220,150,0.45)'], [1, 'rgba(255,220,150,0)']]); g.fillRect(500, 340, 620, 620);
    g.fillStyle = rgr(g, 800, 940, 10, 260, [[0, 'rgba(255,200,120,0.3)'], [1, 'rgba(255,200,120,0)']]); g.beginPath(); g.ellipse(800, 950, 280, 90, 0, 0, TAU); g.fill(); g.restore();
    // headphones lying on the desk (left front)
    g.save(); g.translate(86, 1420); g.rotate(-0.3); g.fillStyle = 'rgba(30,14,8,0.35)'; g.beginPath(); g.ellipse(10, 40, 150, 60, 0, 0, TAU); g.fill();
    g.strokeStyle = CS_INK; g.lineWidth = 30; g.beginPath(); g.arc(0, 0, 100, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.strokeStyle = '#2c3446'; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 100, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    for (const sx of [-1, 1]) { g.fillStyle = lgr(g, sx * 60, 0, sx * 140, 0, [[0, '#3a4660'], [1, '#141a2a']]); g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.ellipse(sx * 100, 14, 44, 58, sx * 0.15, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff8a3c'; g.beginPath(); g.ellipse(sx * 100, 14, 18, 26, sx * 0.15, 0, TAU); g.fill(); }
    g.restore();
    // mug with a spoon (right front) and a plate with toast crumbs
    g.save(); g.translate(968, 1120); g.fillStyle = 'rgba(30,14,8,0.4)'; g.beginPath(); g.ellipse(14, 70, 100, 22, 0, 0, TAU); g.fill();
    g.strokeStyle = CS_INK; g.lineWidth = 16; g.beginPath(); g.arc(70, 10, 34, -1.2, 1.2); g.stroke(); g.strokeStyle = '#f0e6d2'; g.lineWidth = 8; g.beginPath(); g.arc(70, 10, 34, -1.2, 1.2); g.stroke();
    g.fillStyle = lgr(g, -70, 0, 70, 0, [[0, '#fff6e2'], [0.6, '#e8dcc4'], [1, '#b8a888']]); g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -60); g.lineTo(70, -60); g.lineTo(60, 70); g.quadraticCurveTo(0, 86, -60, 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#6a3a22'; g.beginPath(); g.ellipse(0, -60, 70, 18, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8a5030'; g.beginPath(); g.ellipse(-8, -58, 50, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#3fe0ff'; g.beginPath(); g.arc(0, 10, 20, 0, TAU); g.fill(); g.fillStyle = '#ff8a3c'; g.beginPath(); g.arc(0, 10, 9, 0, TAU); g.fill(); g.restore();
    // a textbook under where the notebook lies, loose sticky notes, a crumpled paper, an eraser, cable
    g.save(); g.translate(DK_N.x + 20, DK_N.y + 34); g.rotate(-0.08); g.fillStyle = 'rgba(30,14,8,0.4)'; g.fillRect(-176, -110, 372, 250); g.fillStyle = '#2a5a8a'; g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-186, -124, 372, 250, 8); g.fill(); g.stroke(); g.fillStyle = '#f4ecdc'; g.fillRect(-180, 114, 360, 12); g.restore();
    g.save(); g.translate(430, 1010); g.rotate(0.2); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(3, 4, 74, 74); g.fillStyle = '#ffd86a'; g.fillRect(0, 0, 74, 74); g.strokeStyle = 'rgba(40,30,20,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 22); g.lineTo(60, 22); g.moveTo(10, 38); g.lineTo(48, 38); g.moveTo(10, 54); g.lineTo(56, 54); g.stroke(); g.restore();
    g.save(); g.translate(780, 1260); g.fillStyle = 'rgba(30,14,8,0.35)'; g.beginPath(); g.ellipse(6, 30, 60, 16, 0, 0, TAU); g.fill(); g.fillStyle = '#f0ece2'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, rr = 40 + hash(i * 3.1) * 16; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); } g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(80,80,100,0.5)'; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-26 + i * 9, -20 + hash(i) * 20); g.lineTo(-10 + i * 8, 14 - hash(i + 4) * 16); g.stroke(); } g.restore();
    g.strokeStyle = '#141a22'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(806, 880); g.bezierCurveTo(900, 900, 860, 1000, 1000, 1010); g.bezierCurveTo(1120, 1020, 1140, 940, 1280, 960); g.stroke();
}
let _dkRoom = null;
function dkRoom() { if (_dkRoom) return _dkRoom; const c = mkCanvas(W + 400, H + 400), g = c.getContext('2d'); g.translate(200, 200); dkRoomPaint(g); return (_dkRoom = c); }

// ---------------------------------------------------------------- the laptop
function dkPage(ctx, w, h, t, hover) {   // the homework page before the click (screen-local 0..w, 0..h)
    ctx.fillStyle = '#eef2f8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 16px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('CLASSROOM', 14, 18); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '600 12px Inter'; ctx.textAlign = 'right'; ctx.fillText('Theo', w - 14, 18);
    ctx.textAlign = 'left'; ctx.fillStyle = '#16203a'; ctx.font = '800 24px Inter'; ctx.fillText('Math \u00b7 Homework 7', 20, 66);
    ctx.fillStyle = '#e2573c'; ctx.beginPath(); ctx.roundRect(20, 86, 122, 26, 13); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '800 13px Inter'; ctx.fillText('DUE TODAY 8:30', 30, 100);
    ctx.fillStyle = '#6a7490'; ctx.font = '600 13px Inter'; ctx.fillText('0 of 6 answers submitted', 154, 100);
    for (let i = 0; i < 6; i++) { const y = 128 + i * 32; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c8d0e0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(20, y, 300, 25, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a94aa'; ctx.font = '700 12px Inter'; ctx.fillText((i + 1) + ')', 28, y + 13); ctx.fillStyle = '#d8deea'; ctx.fillRect(50, y + 10, 90 + hash(i) * 120, 6); }
    // sidebar: the picture of the day
    const sx = 340, sy = 52, sw = w - sx - 18, sh = 150;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = hover > 0 ? col('#3fa8ff', 0.4 + 0.6 * hover) : '#c8d0e0'; ctx.lineWidth = 1.5 + 2.5 * hover; ctx.beginPath(); ctx.roundRect(sx - 8, sy - 8, sw + 16, sh + 54, 10); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(sx, sy); dkSpaceView(ctx, sw, sh, t, 1); ctx.restore();
    ctx.fillStyle = '#16203a'; ctx.font = '800 13px Inter'; ctx.fillText('Space picture of the day', sx, sy + sh + 16); ctx.fillStyle = '#6a7490'; ctx.font = '600 11px Inter'; ctx.fillText('A ringed giant, 1.2 billion km away', sx, sy + sh + 33);
    ctx.fillStyle = '#d8deea'; for (let i = 0; i < 3; i++) ctx.fillRect(sx - 8, sy + sh + 64 + i * 16, sw * (0.9 - i * 0.2), 7);
    return { sx, sy, sw, sh };
}
function dkCursor(ctx, x, y, press) { ctx.save(); ctx.translate(x, y); ctx.scale(1 - 0.15 * press, 1 - 0.15 * press); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(6, 17); ctx.lineTo(10, 26); ctx.lineTo(14, 24); ctx.lineTo(10, 15); ctx.lineTo(17, 15); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#101420'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
function dkZoom(t) { let z = 1; DK_T.steps.forEach((e, i) => { z += [0.16, 0.18, 0.22, 0.34][i] * easeOut(clamp((t - e) / 0.16), 3); }); return z + 0.1 * clamp((t - DK_T.click) / 1.2); }
function dkScreen(ctx, w, h, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    const wake = smoother(span(t, 9.3, 9.46)), click = t - DK_T.click, hov = smoother(span(t, 9.56, 9.68));
    ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, w, h);
    if (wake > 0) { ctx.globalAlpha = wake; const R = dkPage(ctx, w, h, t, hov);
        // the cursor wanders from the first answer box to the picture
        const cu = smoother(span(t, 9.44, 9.66)), cx = lerp(120, R.sx + R.sw * 0.56, cu), cy = lerp(142, R.sy + R.sh * 0.5, cu) - Math.sin(cu * Math.PI) * 26;
        if (click >= 0) { const k = backOut(clamp(click / 0.3), 1.2), x0 = lerp(R.sx, 0, k), y0 = lerp(R.sy, 0, k), ww = lerp(R.sw, w, k), hh = lerp(R.sh, h, k);
            ctx.save(); ctx.translate(x0, y0); const z = dkZoom(t); dkSpaceView(ctx, ww, hh, t, z, Math.sin(t * 1.3) * 6, Math.cos(t * 1.1) * 4); ctx.restore();
            const fl = Math.exp(-click / 0.12); if (fl > 0.02) { ctx.fillStyle = `rgba(200,230,255,${0.5 * fl})`; ctx.fillRect(0, 0, w, h); } }
        if (click < 0.12) dkCursor(ctx, cx, cy, clamp(1 - Math.abs(click) / 0.06));
        ctx.globalAlpha = 1; }
    ctx.fillStyle = lgr(ctx, 0, 0, w, h, [[0, 'rgba(255,255,255,0.10)'], [0.4, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, w, h);
    ctx.restore();
}
function dkLaptop(ctx, t) {
    const L = DK_L, lid = backOut(span(t, 8.92, 9.36), 1.3), x0 = L.x - L.w / 2;
    // base (keyboard deck), drawn in perspective
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(30,14,8,0.45)'; ctx.beginPath(); ctx.moveTo(x0 - 24, L.hinge + 10); ctx.lineTo(x0 + L.w + 24, L.hinge + 10); ctx.lineTo(x0 + L.w + 78, L.hinge + 176); ctx.lineTo(x0 - 78, L.hinge + 176); ctx.fill();
    const base = () => { ctx.beginPath(); ctx.moveTo(x0 - 12, L.hinge); ctx.lineTo(x0 + L.w + 12, L.hinge); ctx.lineTo(x0 + L.w + 58, L.hinge + 150); ctx.quadraticCurveTo(L.x, L.hinge + 164, x0 - 58, L.hinge + 150); ctx.closePath(); };
    base(); ctx.fillStyle = lgr(ctx, 0, L.hinge, 0, L.hinge + 160, [[0, '#8a94a8'], [1, '#c2cad8']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); base(); ctx.clip();
    for (let r = 0; r < 5; r++) { const y = L.hinge + 14 + r * 17, k = r / 5, xa = x0 + 6 - k * 28, xb = x0 + L.w - 6 + k * 28, n = 13; for (let i = 0; i < n; i++) { const a = xa + (xb - xa) * i / n, b = xa + (xb - xa) * (i + 1) / n; ctx.fillStyle = '#1c222e'; ctx.beginPath(); ctx.roundRect(a + 2, y, b - a - 4, 13, 3); ctx.fill(); } }
    ctx.fillStyle = '#a2acbe'; ctx.strokeStyle = 'rgba(40,50,70,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(L.x - 76, L.hinge + 104, 152, 40, 6); ctx.fill(); ctx.stroke();
    // the screen's light on the keys
    const sl = lid * smoother(span(t, 9.3, 9.5)); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lgr(ctx, 0, L.hinge, 0, L.hinge + 120, [[0, col(dkScreenCol(t), 0.5 * sl)], [1, col(dkScreenCol(t), 0)]]); ctx.fillRect(x0 - 60, L.hinge, L.w + 120, 160);
    ctx.restore();
    // lid: scaled about the hinge while it opens
    if (lid > 0.02) { ctx.save(); ctx.translate(L.x, L.hinge); ctx.scale(1 + (1 - Math.min(1, lid)) * 0.05, lid); ctx.translate(-L.w / 2, -L.h - 14);
        ctx.beginPath(); ctx.roundRect(-14, -14, L.w + 28, L.h + 30, 16); ctx.fillStyle = '#10141e'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        dkScreen(ctx, L.w, L.h, t); ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.arc(L.w / 2, -6, 3, 0, TAU); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = '#b8c0d0'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 14, L.hinge - 12, L.w + 28, 16, 6); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.roundRect(x0 + 40, L.hinge - 5, L.w - 80, 9, 4); ctx.fill();
    ctx.restore();
}
function dkScreenCol(t) { const k = smoother(span(t, DK_T.click, DK_T.click + 0.3)); return csMix('#cfe0ff', '#9a7cff', k * (0.75 + 0.25 * Math.sin(t * 2.2))); }
function dkScreenGlow(ctx, t) {
    const L = DK_L, on = smoother(span(t, 9.3, 9.5)) * clamp(backOut(span(t, 8.92, 9.36), 1.3)), boom = smoother(span(t, DK_T.click, DK_T.click + 0.25)), pk = pulseAt([DK_T.click, ...DK_T.steps], t, 0.16);
    if (on <= 0) return; const c = dkScreenCol(t), cy = L.hinge - L.h * 0.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgr(ctx, L.x, cy, 60, 760 + 200 * boom, [[0, col(c, (0.3 + 0.2 * boom + 0.12 * pk) * on)], [0.5, col(c, 0.08 * on)], [1, col(c, 0)]]); ctx.fillRect(-200, -200, W + 400, H + 400);
    if (boom > 0) { ctx.fillStyle = rgr(ctx, L.x + 60, cy + 10, 10, 420, [[0, col('#ff9a5a', 0.16 * boom)], [1, col('#ff9a5a', 0)]]); ctx.fillRect(-200, -200, W + 400, H + 400); }
    ctx.restore();
}

// ---------------------------------------------------------------- Theo from behind (hair in individual locks, hood on his back)
function dkBackTheo(ctx, x, y, s, t, o = {}) {
    const P = CS_PERS.theo, S = CS_SKIN.theo, C = CS_OUTFIT.hoodie, rim = o.rim || '#cfe0ff', rk = o.rimK ?? 0, br = Math.sin(t * 1.9) * 3;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // back and shoulders of the oversized hoodie
    const back = () => { ctx.beginPath(); ctx.moveTo(-118, 150); ctx.bezierCurveTo(-200, 190, -380, 220, -452, 330 - br); ctx.bezierCurveTo(-500, 420, -520, 640, -530, 980); ctx.lineTo(530, 980); ctx.bezierCurveTo(520, 640, 500, 420, 452, 330 - br); ctx.bezierCurveTo(380, 220, 200, 190, 118, 150); ctx.closePath(); };
    back(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, -500, 0, 500, 0, [[0, csMix(C.c, C.hi, 0.35)], [0.35, C.c], [1, C.d]]); ctx.fill();
    ctx.save(); back(); ctx.clip();
    ctx.fillStyle = lgr(ctx, 0, 300, 0, 980, [[0, 'rgba(10,30,40,0)'], [1, 'rgba(10,30,40,0.55)']]); ctx.fillRect(-560, 300, 1120, 700);
    // seams and folds
    ctx.strokeStyle = csA(C.d, 0.6); ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 330, 236); ctx.bezierCurveTo(sd * 352, 360, sd * 330, 560, sd * 352, 980); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * 250, 520); ctx.quadraticCurveTo(sd * 200, 640, sd * 236, 800); ctx.stroke(); }
    ctx.strokeStyle = csA(C.hi, 0.3); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-438, 336); ctx.bezierCurveTo(-380, 250, -250, 214, -150, 190); ctx.stroke();
    // screen light on the shoulders' top plane
    if (rk > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lgr(ctx, 0, 150, 0, 420, [[0, col(rim, 0.42 * rk)], [1, col(rim, 0)]]); ctx.fillRect(-560, 140, 1120, 300); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    // neck
    ctx.fillStyle = lgr(ctx, -80, 0, 80, 0, [[0, S.base], [0.5, S.shadow], [1, csMix(S.shadow, S.dark, 0.5)]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-74, 70); ctx.lineTo(-82, 196); ctx.lineTo(82, 196); ctx.lineTo(74, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the hood lying on his back: a soft pouch with a dark opening
    const hood = () => { ctx.beginPath(); ctx.moveTo(-150, 150); ctx.bezierCurveTo(-232, 190, -250, 330, -180, 410); ctx.bezierCurveTo(-110, 486, 110, 486, 180, 410); ctx.bezierCurveTo(250, 330, 232, 190, 150, 150); ctx.bezierCurveTo(90, 196, -90, 196, -150, 150); ctx.closePath(); };
    hood(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, -240, 150, 240, 470, [[0, csMix(C.c, C.hi, 0.5)], [0.5, C.c], [1, C.d]]); ctx.fill();
    ctx.save(); hood(); ctx.clip(); ctx.fillStyle = csA(csMix(C.d, '#000000', 0.45), 0.9); ctx.beginPath(); ctx.moveTo(-128, 168); ctx.bezierCurveTo(-120, 260, -60, 300, 0, 300); ctx.bezierCurveTo(60, 300, 120, 260, 128, 168); ctx.bezierCurveTo(70, 206, -70, 206, -128, 168); ctx.fill();
    ctx.strokeStyle = csA(C.d, 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-160, 330); ctx.quadraticCurveTo(-60, 420, 0, 424); ctx.quadraticCurveTo(70, 420, 164, 326); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 304); ctx.lineTo(0, 470); ctx.stroke();
    if (rk > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(rim, 0.5 * rk); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-150, 160); ctx.bezierCurveTo(-90, 204, 90, 204, 150, 160); ctx.stroke(); }
    ctx.restore();
    // ears
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 146, 14, 22, 36, sd * 0.16, 0, TAU); ctx.fillStyle = sd < 0 ? S.base : S.shadow; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        if (rk > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(rim, 0.55 * rk); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(sd * 148, 10, 19, 32, sd * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); } }
    // hair: outer tufts breaking the silhouette, then the skull mass, then layered locks from the crown whorl
    const hc = P.hairCol, hh = P.hairHi, hd = P.hairD, sway = i => Math.sin(t * 1.3 + i * 1.9) * 0.03 + (o.lag || 0) * 0.1;
    const OUT = [[-2.72, 150, 66, 60], [-2.42, 156, 84, 62], [-2.1, 160, 92, 60], [-1.82, 166, 104, 62], [-1.52, 168, 118, 60], [-1.26, 166, 100, 60], [-0.98, 162, 96, 62], [-0.7, 156, 88, 62], [-0.4, 150, 70, 60], [2.85, 140, 50, 56], [0.26, 140, 50, 56]];
    OUT.forEach(([a, r0, len, w], i) => { const bend = (i % 2 ? 0.3 : -0.26) + sway(i); dkLeaf(ctx, Math.cos(a) * (r0 - 40), -30 + Math.sin(a) * (r0 - 34) * 1.06, a + bend, len + 44, w, hc, hd, 5); });
    const skull = () => { ctx.beginPath(); ctx.moveTo(-146, -10); ctx.bezierCurveTo(-158, -130, -90, -196, 0, -198); ctx.bezierCurveTo(90, -196, 158, -130, 146, -10); ctx.bezierCurveTo(140, 60, 110, 110, 70, 128); ctx.lineTo(-70, 128); ctx.bezierCurveTo(-110, 110, -140, 60, -146, -10); ctx.closePath(); };
    skull(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = rgr(ctx, -40, -90, 20, 260, [[0, csMix(hc, hh, 0.35)], [0.5, hc], [1, hd]]); ctx.fill();
    // nape: short tapered locks over the neck
    for (let i = 0; i < 7; i++) { const u = i / 6, xx = lerp(-76, 76, u); dkLeaf(ctx, xx, 96, Math.PI / 2 + (u - 0.5) * 0.5 + sway(i + 20), 62 + hash(i * 7.7) * 24, 40, hc, hd, 4); }
    // layered locks, outer ring first (each a leaf from the whorl outward), three rings
    const whorl = [14, -76]; let n = 0;
    for (const [ring, cnt, len, w] of [[118, 13, 96, 62], [72, 10, 88, 58], [26, 7, 74, 52]]) for (let i = 0; i < cnt; i++, n++) {
        const a = i / cnt * TAU + ring * 0.013 + hash(n * 3.3) * 0.3, sx = whorl[0] + Math.cos(a) * ring * 0.55, sy = whorl[1] + Math.sin(a) * ring * 0.6, spin = 0.45 + hash(n * 5.1) * 0.25 + sway(n);
        if (sy + Math.sin(a + spin) * len > 150) continue;
        dkLeaf(ctx, sx, sy, a + spin, len + hash(n * 9.1) * 26, w, csMix(hc, hh, 0.12 + 0.3 * hash(n * 2.7) * (Math.sin(a) < 0.2 ? 1 : 0.3)), csMix(hc, hd, 0.5), 3.5);
        // strand lines
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(a + spin); ctx.strokeStyle = csA(hh, 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -w * 0.18); ctx.quadraticCurveTo(len * 0.5, -w * 0.3, len * 0.9, -2); ctx.stroke(); ctx.strokeStyle = csA(hd, 0.4); ctx.beginPath(); ctx.moveTo(8, w * 0.16); ctx.quadraticCurveTo(len * 0.5, w * 0.24, len * 0.86, 4); ctx.stroke(); ctx.restore(); }
    // screen light catching the top locks and the skull's rim
    if (rk > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 7;
        OUT.forEach(([a, r0, len], i) => { if (Math.sin(a) > -0.3) return; const bend = (i % 2 ? 0.3 : -0.26) + sway(i), x0 = Math.cos(a) * (r0 - 40), y0 = -30 + Math.sin(a) * (r0 - 34) * 1.06; return; ctx.strokeStyle = col(rim, 0.6 * rk * clamp(-Math.sin(a))); ctx.beginPath(); ctx.moveTo(x0 + Math.cos(a + bend) * 30, y0 + Math.sin(a + bend) * 30 - 16); ctx.quadraticCurveTo(x0 + Math.cos(a + bend - 0.2) * (len * 0.6 + 20), y0 + Math.sin(a + bend - 0.2) * (len * 0.6 + 20), x0 + Math.cos(a + bend) * (len + 40), y0 + Math.sin(a + bend) * (len + 40)); ctx.stroke(); });
        ctx.fillStyle = rgr(ctx, 0, -260, 10, 240, [[0, col(rim, 0.3 * rk)], [1, col(rim, 0)]]); skull(); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// a hoodie sleeve as a tapered tube between two points, with a ribbed cuff at b
function dkSleeve(ctx, ax, ay, bx, by, wa, wb, o = {}) {
    const C = CS_OUTFIT.hoodie, a = Math.atan2(by - ay, bx - ax), L = Math.hypot(bx - ax, by - ay), bend = o.bend || 0;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.lineJoin = 'round';
    const p = () => { ctx.beginPath(); ctx.moveTo(0, -wa / 2); ctx.bezierCurveTo(L * 0.35, -wa / 2 + bend, L * 0.7, -wb / 2 - 8 + bend, L, -wb / 2); ctx.lineTo(L, wb / 2); ctx.bezierCurveTo(L * 0.7, wb / 2 + 10 + bend, L * 0.35, wa / 2 + bend, 0, wa / 2); ctx.closePath(); };
    p(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -wa / 2, 0, wa / 2, [[0, o.lit ? csMix(C.c, C.hi, 0.5) : C.c], [0.5, C.c], [1, C.d]]); ctx.fill();
    ctx.save(); p(); ctx.clip(); ctx.strokeStyle = csA(C.d, 0.5); ctx.lineWidth = 3.5; for (let i = 0; i < 4; i++) { const u = 0.28 + i * 0.17; ctx.beginPath(); ctx.moveTo(L * u, -wa * 0.4); ctx.quadraticCurveTo(L * (u + 0.05), 0, L * (u - 0.02), wa * 0.4); ctx.stroke(); }
    if (o.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lgr(ctx, 0, -wa / 2, 0, 0, [[0, col(o.glow, o.glowK ?? 0.3)], [1, col(o.glow, 0)]]); ctx.fillRect(0, -wa, L, wa); } ctx.restore();
    // cuff
    ctx.fillStyle = csMix(C.c, C.d, 0.35); ctx.beginPath(); ctx.roundRect(L - 30, -wb / 2 - 5, 34, wb + 10, 8); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = csA(C.d, 0.7); ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = -wb / 2 + (i + 0.5) * wb / 6; ctx.beginPath(); ctx.moveTo(L - 27, yy); ctx.lineTo(L + 1, yy); ctx.stroke(); }
    ctx.restore();
}
// a relaxed hand seen from above/behind, resting on the trackpad: fingers forward (toward -y)
function dkHandRest(ctx, x, y, s, rot, tap = 0) {
    const S = CS_SKIN.theo; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const skin = lgr(ctx, -40, 0, 40, 0, [[0, S.light], [0.6, S.base], [1, S.shadow]]);
    ctx.fillStyle = 'rgba(20,24,40,0.3)'; ctx.beginPath(); ctx.ellipse(6, -8, 52, 60, 0, 0, TAU); ctx.fill();
    // thumb
    ctx.save(); ctx.translate(-36, 4); ctx.rotate(-0.7); ctx.beginPath(); ctx.roundRect(-13, -50, 26, 62, 13); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = skin; ctx.fill(); ctx.restore();
    [[-27, 58, -0.14, 20], [-9, 68 - tap * 8, -0.04, 21], [10, 64, 0.05, 20], [27, 50, 0.16, 18]].forEach(([fx, L, a, w]) => { ctx.save(); ctx.translate(fx, -26); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-w / 2, -L, w, L + 12, w / 2); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = skin; ctx.fill();
        ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-w * 0.3, -L * 0.45); ctx.lineTo(w * 0.3, -L * 0.45); ctx.stroke(); ctx.restore(); });
    ctx.beginPath(); ctx.moveTo(-40, -30); ctx.bezierCurveTo(-46, 6, -40, 40, -30, 62); ctx.lineTo(32, 62); ctx.bezierCurveTo(42, 36, 44, 0, 38, -30); ctx.bezierCurveTo(16, -40, -18, -40, -40, -30); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = skin; ctx.fill();
    ctx.strokeStyle = csA(S.dark, 0.22); ctx.lineWidth = 2; for (const kx of [-26, -8, 10, 27]) { ctx.beginPath(); ctx.arc(kx, -26, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.restore();
}

// ---------------------------------------------------------------- shot A: match cut -> over the shoulder
function dkWorldA(ctx, t, k) {
    const dark = 1 - smoother(span(k, 0.02, 0.62)), push = easeInOut(span(t, 9.4, 10.588)), cam = { x: 0, y: -46 * push, z: 1 + 0.09 * push, r: 0 };
    const sk = smoother(span(t, DK_T.click, DK_T.click + 0.3)), on = smoother(span(t, 9.3, 9.5)), sc = dkScreenCol(t);
    layer(ctx, cam, 0.9, () => { ctx.drawImage(dkRoom(), -200, -200); });
    layer(ctx, cam, 1, () => {
        dkLaptop(ctx, t);
        // dust in the window light
        csDust(ctx, t, { x: 0, y: 100, w: 700, h: 800, n: 40, seed: 8, a: 0.45 * (1 - dark), size: 2.4 });
        dkScreenGlow(ctx, t);
        // the room falls away into #20263c at the start (the thought's backdrop)
        if (dark > 0) { ctx.fillStyle = `rgba(32,38,60,${dark})`; ctx.fillRect(-1400, -1400, W + 2800, H + 2800); }
        adNotebook(ctx, DK_N.x, DK_N.y, DK_N.s, DK_N.r, { glow: 0, shadow: 1 });
        if (on > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, DK_N.x + 60, DK_N.y - 80, 10, 240, [[0, col(sc, 0.14 * on)], [1, col(sc, 0)]]); ctx.fillRect(0, 900, 520, 480); ctx.restore(); }
    });
    // Theo, nearer the lens: left hand on the trackpad, right hand still holding the toothbrush
    const inK = smoother(span(k, 0.15, 0.85)), lean = smoother(span(t, 9.72, 10.25)), nod = pulseAt(DK_T.steps, t, 0.14);
    layer(ctx, cam, 1.22, () => {
        ctx.save(); ctx.globalAlpha = clamp(inK * 1.6); ctx.translate(0, (1 - inK) * 240);
        const hx = 598 - 16 * lean + Math.sin(t * 0.9) * 3, hy = 1392 - 44 * lean + nod * 5, hs = 1.18 + 0.05 * lean;
        // left arm reaching to the trackpad
        const tap = pulseAt([DK_T.click], t, 0.08);
        // typing (four keys), then down to the trackpad, the click, then two-finger scrolls on the steps
        const KEYS = [[9.24, 1], [9.33, 2], [9.41, 0], [9.5, 1]], toPad = easeInOut(span(t, 9.54, 9.68), 2), scr = DK_T.steps.reduce((a, e) => a + pulseAt([e], t, 0.12), 0);
        const pr = [0, 0, 0, 0]; KEYS.forEach(([e, f]) => { pr[f] = Math.max(pr[f], pulse(t, e + 0.025, 0.045)); }); pr[0] = Math.max(pr[0], tap); pr[0] = Math.max(pr[0], scr * 0.5); pr[1] = Math.max(pr[1], scr * 0.5);
        const typeK = 1 - toPad, hop = KEYS.reduce((a, [e]) => a + pulse(t, e, 0.05), 0) * typeK;
        const wx = lerp(486, 508, toPad) + Math.sin(t * 1.4) * 2.5, wy = lerp(962, 1012, toPad) - hop * 5 - scr * 12, hrot = lerp(0.26, 0.34, toPad) + hop * 0.02;
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgr(ctx, wx + 44, wy - 66, 6, 86, [[0, 'rgba(30,34,60,0.42)'], [1, 'rgba(30,34,60,0)']]); ctx.fillRect(wx - 60, wy - 170, 220, 220); ctx.restore();
        dkSleeve(ctx, 150, 1760 - 30 * lean, wx - 6, wy + 16, 250, 84, { bend: -30, lit: 1, glow: sc, glowK: 0.25 * on });
        adHandOpen(ctx, wx, wy, 0.8, hrot, { curl: [0.22 + 0.2 * pr[0], 0.2 + 0.2 * pr[1], 0.24 + 0.2 * pr[2], 0.3 + 0.2 * pr[3]], press: pr, spread: lerp(0.55, 0.35, toPad), thumb: 0.6 });
        dkBackTheo(ctx, hx, hy, hs, t, { rim: sc, rimK: on * (0.65 + 0.35 * sk), rot: -0.02 + 0.03 * lean + Math.sin(t * 1.1) * 0.006, lag: Math.sin(t * 1.7) * 0.2 });
        // right hand: fist round the brush, resting at the desk's edge, forgotten
        const fx = 936 + Math.sin(t * 1.2) * 3, fy = 1230 + Math.cos(t * 1.5) * 4, fr = -0.5, fs = 1.2;
        dkSleeve(ctx, 1130, 1800, fx + 44, fy + 150, 230, 104, { bend: 26, glow: sc, glowK: 0.3 * on });
        adGrip(ctx, fx, fy, fs, fr, 'back', { lx: -0.6 }); adToothbrush(ctx, fx + Math.cos(fr) * 60 * fs, fy + Math.sin(fr) * 60 * fs, 0.92, fr + Math.PI / 2, { foam: 0.7 }); adGrip(ctx, fx, fy, fs, fr, 'front', { lx: -0.6 });
        ctx.restore();
    });
}
shot(8.824, 10.588, (ctx, u, t) => {
    const k = easeInOut(span(t, 8.824, 9.5)), z0 = 1 / DK_N.s, r0 = -0.12 - DK_N.r;
    const z = Math.exp(lerp(Math.log(z0), 0, k)), rr = lerp(r0, 0, k), px = lerp(DK_N.x, 540, k), py = lerp(DK_N.y, 960, k);
    ctx.fillStyle = '#20263c'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 960); ctx.rotate(rr); ctx.scale(z, z); ctx.translate(-px, -py);
    dkWorldA(ctx, t, k);
    ctx.restore();
    // near-lens bokeh of the fairy lights
    csBokeh(ctx, t, { x: -60, y: -40, w: W + 120, h: 420, n: 6, r: 70, a: 0.1 * k, cols: ['#ffd27a', '#7fe8ff', '#c9a0ff'], seed: 31 });
}, { post: { bloom: t => 0.3 + 0.3 * pulseAt([DK_T.click], t, 0.3) + 0.08 * pulseAt(DK_T.steps, t, 0.14), grade: 'rgba(170,170,255,0.07)', vig: 0.66, grain: 0.05 } });

// ---------------------------------------------------------------- shot B: the reverse - his face in the screen's light
const dkActB = csActor(csKeys([
    [10.588, { yaw: 0.03, pitch: 0.05, roll: 0.02, lookX: 0.06, lookY: 0.1, wide: 0.5, browUp: 0.55, smile: 0.25, jaw: 0.12, oh: 0.15, cheek: 0.2, headDx: 0, shoulders: 0 }],
    [10.74, { lookX: -0.14, lookY: 0.04 }, 's'], [10.86, { lookX: 0.1, lookY: 0.16, jaw: 0.34, oh: 0.25, smile: 0.1, browUp: 0.65, wide: 0.6 }, 'io'],          // glued to the screen; the mouth opens for the brush by itself
    [11.16, { lookX: 0.1, lookY: 0.16, yaw: 0.03 }, 'h'],
    [11.22, { yaw: -0.05, pitch: 0.08, lookX: -0.62, lookY: 0.55, browUp: 0.1, browUpL: 0.8, browDownR: 0.5, browIn: 0.3, wide: 0.25, squintR: 0.35, smile: 0 }, 's'],      // ...wait
    [11.4, { yaw: -0.13, pitch: 0.1, roll: -0.06, lookX: -0.66, lookY: 0.5, browUpL: 0.95, browDownR: 0.65, browIn: 0.55, squintR: 0.45, jaw: 0.14, oh: 0.25, headDx: 8 }, 'io'],
    [11.54, { yaw: -0.12, roll: -0.07, lookX: -0.72, lookY: 0.1, jaw: 0.06, oh: 0, press: 0.5, shoulders: 0.5 }, 'io'],                                                  // looks at it, shrugs
    [11.66, { yaw: -0.05, roll: -0.03, lookX: -0.3, lookY: 0.2, browIn: 0.3, press: 0.2, shoulders: 0.15 }, 'io'],
    [11.76, { yaw: 0, pitch: 0.02, roll: 0, lookX: 0, lookY: 0, browUpL: 0, browDownR: 0, browIn: 0, squintR: 0, browUp: 0.5, wide: 0.5, jaw: 0.1, oh: 0.12, smile: 0.12, headDx: 0, press: 0, shoulders: 0 }, 's'],
    [12.0, { browUp: 0.62, wide: 0.7, jaw: 0.14, smile: 0.18, lookX: 0, lookY: 0, yaw: 0, pitch: 0, roll: 0 }, 'io']]),
    { blinks: [[11.29, 0.09, 1], [11.43, 0.1, 1]], breath: { rate: 18, amp: 1.0 }, drift: 0.004, lag: 1.4, seed: 29 });
// the planet in his eyes (iris tint + a small planet inside the pupil)
function dkRefl(t, k = 1) {
    return (ctx, sd, lx, ly, pr, ir) => {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, lx, ly + 2, 1, ir, [[0, col('#9a7cff', 0.22 * k)], [1, col('#3fe0ff', 0)]]); ellipse(ctx, lx, ly, ir, ir); ctx.fill(); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, pr * 0.98, 0, TAU); ctx.clip(); ctx.globalAlpha = k;
        adPlanet(ctx, lx - pr * 0.08, ly + pr * 0.1, pr * 0.42, t, { glow: 0.6, moon: 0, spin: 0.25, tilt: -0.32 }); ctx.restore();
    };
}
// ---- V2: his bedroom behind him (what the laptop sees), painted once, a touch out of focus
let _adBack = null;
function adBedroomBack() {
    if (_adBack) return _adBack;
    const M = 160, a = mkCanvas(W + 2 * M, H + 2 * M), g = a.getContext('2d'); g.translate(M, M); g.lineJoin = 'round'; g.lineCap = 'round';
    const ink = (lw = 4) => { g.strokeStyle = 'rgba(16,20,40,0.85)'; g.lineWidth = lw; g.stroke(); };
    g.fillStyle = lgr(g, 0, -M, 0, H + M, [[0, '#1c2c4c'], [0.5, '#27406a'], [1, '#1c2a48']]); g.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    // wall panels + a warm pool from the desk lamp on the right
    g.strokeStyle = 'rgba(12,20,44,0.35)'; g.lineWidth = 3; for (let x = -100; x < W + 160; x += 180) { g.beginPath(); g.moveTo(x, -M); g.lineTo(x, 1500); g.stroke(); }
    g.fillStyle = rgr(g, 1120, 760, 30, 820, [[0, 'rgba(255,176,96,0.36)'], [1, 'rgba(255,176,96,0)']]); g.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    // glow-in-the-dark stars stuck on the wall
    { const r = rngFrom(61); for (let i = 0; i < 26; i++) { const x = r() * W, y = -60 + r() * 420, q = 5 + r() * 7; g.fillStyle = `rgba(190,255,200,${0.4 + 0.4 * r()})`; g.beginPath(); for (let k = 0; k < 10; k++) { const an = k * Math.PI / 5 - 1.57, rr = k % 2 ? q * 0.45 : q; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); } }
    // shelf (left): books, a globe, a trophy, a small plant
    g.fillStyle = '#8a5a3a'; g.beginPath(); g.roundRect(-40, 430, 400, 26, 6); g.fill(); ink(); g.fillStyle = '#5a3a26'; g.fillRect(20, 456, 16, 40); g.fillRect(290, 456, 16, 40);
    { const cs = ['#e8935a', '#4d918c', '#f2d27a', '#c9603c', '#7a6ad8', '#3a8ad0', '#e8e0d0', '#d85a7a']; let x = -20; for (let i = 0; i < 8; i++) { const w = 22 + (i * 7 % 11), h = 96 + (i * 13 % 44), tilt = i === 5 ? 0.16 : 0; g.save(); g.translate(x + w / 2, 430); g.rotate(tilt); g.fillStyle = cs[i]; g.beginPath(); g.roundRect(-w / 2, -h, w, h, 3); g.fill(); ink(3); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-w / 2 + 4, -h + 14, w - 8, 6); g.restore(); x += w + (i === 4 ? 8 : 1); } }
    g.fillStyle = '#6a4a30'; g.fillRect(254, 404, 60, 10); g.fillStyle = rgr(g, 270, 330, 6, 60, [[0, '#8fe0e8'], [1, '#2a78b8']]); g.beginPath(); g.arc(284, 350, 50, 0, TAU); g.fill(); ink(); g.fillStyle = '#6ab86a'; g.beginPath(); g.ellipse(270, 336, 20, 26, 0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(304, 368, 13, 17, -0.3, 0, TAU); g.fill();
    // a poster (right): a skateboard deck design + a pennant
    g.save(); g.translate(905, 400); g.rotate(0.03); g.fillStyle = '#f2e6d0'; g.beginPath(); g.roundRect(-112, -150, 224, 300, 6); g.fill(); ink(); g.fillStyle = '#e8603c'; g.fillRect(-96, -134, 192, 190); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(0, -40, 60, 0, TAU); g.fill(); g.fillStyle = '#27406a'; g.beginPath(); g.moveTo(-96, 56); g.lineTo(-30, -30); g.lineTo(20, 20); g.lineTo(60, -20); g.lineTo(96, 56); g.fill(); g.fillStyle = '#27406a'; g.fillRect(-80, 78, 160, 14); g.fillRect(-56, 104, 112, 10); g.restore();
    g.fillStyle = '#d85a7a'; g.beginPath(); g.moveTo(640, 210); g.lineTo(820, 250); g.lineTo(640, 296); g.closePath(); g.fill(); ink(3); g.fillStyle = '#fff'; g.fillRect(660, 244, 70, 10);
    // the door (far right), ajar: a slit of hallway light
    g.fillStyle = '#31507e'; g.beginPath(); g.rect(960, 620, 300, 1100); g.fill(); ink(5); g.fillStyle = '#3b5f92'; g.beginPath(); g.roundRect(990, 660, 200, 420, 8); g.fill(); g.beginPath(); g.roundRect(990, 1120, 200, 520, 8); g.fill();
    g.fillStyle = lgr(g, 944, 0, 966, 0, [[0, 'rgba(255,214,150,0)'], [1, 'rgba(255,214,150,0.9)']]); g.fillRect(944, 624, 22, 1096); g.fillStyle = '#e8c07a'; g.beginPath(); g.arc(1000, 1150, 13, 0, TAU); g.fill(); ink(3);
    // the bed (left): headboard, pillow, a kicked-off blanket, a hoodie thrown over it
    g.fillStyle = '#6a4630'; g.beginPath(); g.roundRect(-140, 900, 430, 330, 30); g.fill(); ink(5);
    g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(-140, 1120); g.bezierCurveTo(-20, 1080, 160, 1090, 300, 1130); g.lineTo(330, 1500); g.lineTo(-140, 1500); g.fill(); ink(5);
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.ellipse(60, 1100, 170, 62, -0.06, 0, TAU); g.fill(); ink(4); g.strokeStyle = 'rgba(120,110,130,0.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 1090); g.quadraticCurveTo(40, 1120, 150, 1086); g.stroke();
    g.fillStyle = '#e8935a'; g.beginPath(); g.moveTo(-140, 1250); g.bezierCurveTo(0, 1190, 120, 1290, 340, 1230); g.bezierCurveTo(380, 1380, 360, 1560, 380, 1800); g.lineTo(-140, 1800); g.fill(); ink(5);
    g.strokeStyle = '#f7efe0'; g.lineWidth = 16; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-140, 1330 + k * 110); g.bezierCurveTo(0, 1280 + k * 110, 140, 1370 + k * 110, 370, 1310 + k * 110); g.stroke(); }
    // floor + a rug edge, a backpack by the door
    g.fillStyle = lgr(g, 0, 1500, 0, H + M, [[0, '#5a4034'], [1, '#2c2026']]); g.fillRect(380, 1560, 900, 600); g.fillStyle = 'rgba(12,16,34,0.5)'; g.fillRect(380, 1540, 900, 22);
    g.fillStyle = '#c9603c'; g.beginPath(); g.roundRect(800, 1380, 170, 220, 50); g.fill(); ink(5); g.fillStyle = '#a84a2c'; g.beginPath(); g.roundRect(826, 1470, 118, 100, 20); g.fill(); ink(3);
    // night gathers at the edges
    g.fillStyle = rgr(g, 540, 800, 300, 1300, [[0, 'rgba(8,12,30,0)'], [1, 'rgba(8,12,30,0.6)']]); g.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    _adBack = mkCanvas(W + 2 * M, H + 2 * M); const b = _adBack.getContext('2d'); b.filter = 'blur(2.6px)'; b.drawImage(a, 0, 0); return _adBack;
}
function adBedroomLive(ctx, t, x, y, s) {   // fairy lights along the ceiling line; his shadow thrown on the wall by the screen
    const sc = typeof dkScreenCol === 'function' ? dkScreenCol(t) : '#9a7cff', fl = 0.75 + 0.25 * Math.sin(t * 2.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 540, 1500, 100, 1500, [[0, col(sc, 0.22 * fl)], [1, col(sc, 0)]]); ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    adShadow(ctx, 575, 560 + Math.sin(t * 1.3) * 6, 640, 780, 0.5, 0, '10,14,40');
    ctx.strokeStyle = 'rgba(14,18,40,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12, xx = -80 + u * 1240, yy = 150 + Math.sin(u * Math.PI * 3) * 34 + u * 30; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cs = ['#ffd27a', '#7fe8ff', '#c9a0ff', '#ff9a7a'];
    for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13, xx = -80 + u * 1240, yy = 162 + Math.sin(u * Math.PI * 3) * 34 + u * 30, tw = 0.6 + 0.4 * Math.sin(t * 2.6 + i * 1.9), c = cs[i % 4];
        ctx.fillStyle = rgr(ctx, xx, yy, 2, 46, [[0, col(c, 0.75 * tw)], [0.25, col(c, 0.3 * tw)], [1, col(c, 0)]]); ctx.fillRect(xx - 46, yy - 46, 92, 92); ctx.fillStyle = col('#ffffff', 0.8 * tw); ellipse(ctx, xx, yy, 5, 6); ctx.fill(); }
    ctx.restore();
}
// The close front view shared with the mind shot: his bedroom + Theo in screen light. (x, y, s) is the figure placement.
function adFrontClose(ctx, t, x, y, s, ex, o = {}) {
    const zb = Math.min(5, Math.pow(Math.max(s, 1.5) / 1.5, 0.42));
    ctx.fillStyle = '#16223c'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(x, y - 150 * Math.min(s, 6)); ctx.scale(zb, zb); ctx.translate(-540, -545); ctx.drawImage(adBedroomBack(), -160, -160); adBedroomLive(ctx, t, x, y, s); ctx.restore();
    const fl = 0.75 + 0.25 * Math.sin(t * 2.2) + 0.2 * pulseAt(BM.t.pluck_X.filter(e => e > 10.5 && e < 12.4), t, 0.1), sc = dkScreenCol(t);
    const B = adBody(x, y, s, ex);
    csAlphaGroup(ctx, 'adFC', 1, c => {
        c.save(); B.apply(c);
        window.AD_REFL = dkRefl(t, o.refl ?? 1);
        csFig(c, x, y, s, CS_PERS.theo, ex, CS_LT.screen, t, Object.assign({ outfit: 'hoodie', t }, o.fig || {}));
        window.AD_REFL = null;
        for (const A of (o.fig && o.fig.deferred) || []) csArm(c, A);
        if (o.fig) o.fig.deferred = [];
        if (o.mid) o.mid(c);
        c.restore();
        // light that lands only on him: the screen from below (it moves as the page moves), the lamp on his far cheek
        c.save(); c.globalCompositeOperation = 'source-atop';
        c.fillStyle = lgr(c, 0, y + 560 * s, 0, y - 260 * s, [[0, col(sc, 0.42 * fl)], [0.55, col(sc, 0.14 * fl)], [1, col(sc, 0)]]); c.fillRect(0, 0, W, H);
        for (let k = 0; k < 2; k++) { const u = ((t * 0.9 + k * 0.5) % 1), by = y + lerp(520, -330, u) * s, bh = 90 * s; c.fillStyle = lgr(c, 0, by - bh, 0, by + bh, [[0, col('#bfe0ff', 0)], [0.5, col('#bfe0ff', 0.13 * Math.sin(u * Math.PI))], [1, col('#bfe0ff', 0)]]); c.fillRect(0, by - bh, W, 2 * bh); }
        c.fillStyle = rgr(c, x + 330 * s, y - 120 * s, 10, 420 * s, [[0, 'rgba(255,180,110,0.36)'], [1, 'rgba(255,180,110,0)']]); c.fillRect(0, 0, W, H);
        c.fillStyle = lgr(c, x - 330 * s, 0, x - 120 * s, 0, [[0, 'rgba(10,16,48,0.3)'], [1, 'rgba(10,16,48,0)']]); c.fillRect(0, 0, W, H);
        c.restore();
    }, 'blur(0px)');
    // screen light from below-left (violet/cyan) blooming over the whole close-up
    ctx.save(); ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = rgr(ctx, x - 150 * s, y + 420 * s, 20, 640 * s, [[0, `rgba(150,120,255,${0.3 * fl})`], [0.6, 'rgba(80,200,255,0.08)'], [1, 'rgba(80,200,255,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
function dkFrameB(t) { const p = easeIn(span(t, 11.5, 12.0), 2.2); return { s: lerp(1.5, 3.4, p) + 0.04 * easeOut(span(t, 10.588, 11.5), 2), y: lerp(770, 900, p), x: 540, p }; }
shot(10.588, 12.0, (ctx, u, t) => {
    const F = dkFrameB(t), ex = dkActB(t), s = F.s, x = F.x, y = F.y, HB = BM.beat / 2;
    ex.pupil = 0.35 + 0.3 * F.p; ex.wind = 0.15;
    // the hand with the toothbrush comes up by itself and starts brushing again; he catches it; pulls it out; shrugs; lets it go
    const raise = easeInOut(span(t, 10.66, 10.88), 2), env = raise * (1 - smoother(span(t, 11.12, 11.2))), st = Math.sin(t / HB * TAU) * env, sc2 = Math.cos(t / HB * TAU) * env;
    const pull = backOut(span(t, 11.36, 11.52), 1.4), down = smoother(span(t, 11.64, 11.93)), fz = adWobble(t, 11.19, 6, 9);
    const settle = 1 - smoother(span(t, 11.7, 11.95));
    ex.headDx = (ex.headDx || 0) - st * 2.6; ex.roll = (ex.roll || 0) + st * 0.012; ex.lean = (st * 0.008 + 0.02 * fz - 0.03 * pull * (1 - down)) * settle; ex.bodyDx = st * 2 * settle; ex.bodyDy = (-8 * pulse(t, 11.54, 0.1) + 6 * raise * (1 - pull)) * settle;
    ex.shrugL = (0.3 * raise * (1 - down) + 0.06 * sc2) * settle; ex.cheek = (ex.cheek || 0) + 0.15 * env;
    const mx = x + (ex.headDx || 0) * s - 6 * s + (ex.yaw || 0) * 92 * s, my = y + 131 * s + (ex.pitch || 0) * 62 * s, corner = mx - 15 * s;
    let fr = 0.12 + st * 0.03 + sc2 * 0.02 + fz * 0.03, tx = mx + 18 * s + st * 17 * s, ty = my + 2 * s + sc2 * 2.5 * s;
    tx = lerp(mx - 330 * s, tx, raise); ty = lerp(my + 110 * s, ty, raise); fr = lerp(-0.3, fr, raise);
    tx += pull * -150 * s; ty += pull * -30 * s; fr += pull * -1.37;                                   // held up: "why am I holding this?"
    tx += down * -330 * s; ty += down * 190 * s; fr += down * 0.5;
    const D = 233 * s, fx = tx - Math.cos(fr) * D, fy = ty - Math.sin(fr) * D, fs = s * 0.92, bs = s * 0.76, H = adGripArmH(fx, fy, fs, fr), S = CS_SKIN.theo;
    const inMouth = raise > 0.92 && pull < 0.25;
    const fig = { arms: [{ sd: -1, hand: H, defer: true, noHand: true, elbow: [fx - 130 * s - st * 9 * s, fy + 470 * s] }], twist: -0.04 * pull * (1 - down) };
    adFrontClose(ctx, t, x, y, s, ex, { fig, mid: c => {
        if (env > 0.05) { const bx = mx - 56 * s + st * 12 * s, by = my - 15 * s, r = (19 + 3 * st) * s; c.save(); c.globalAlpha = env; c.fillStyle = rgr(c, bx - r * 0.2, by - r * 0.25, r * 0.1, r * 1.25, [[0, csA(S.light, 0.7)], [0.6, csA(S.light, 0.25)], [1, csA(S.light, 0)]]); ellipse(c, bx, by, r * 1.3, r * 1.1); c.fill(); c.strokeStyle = csA(S.dark, 0.5); c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.beginPath(); c.arc(bx, by, r * 0.98, 0.35, 2.25); c.stroke(); c.restore(); }
        adShadow(c, fx + 40 * s, fy + 120 * s, 150 * s, 110 * s, 0.24, 0, '16,20,50');
        adGrip(c, fx, fy, fs, fr, 'back', { lx: -0.6 });
        c.save(); if (inMouth) { c.beginPath(); c.rect(corner - 3000, my - 1500, 3000 + 3 * s, 3000); c.clip(); }
        adToothbrush(c, fx + Math.cos(fr) * 54 * s, fy + Math.sin(fr) * 54 * s, bs, fr + Math.PI / 2, { foam: 0.8 }); c.restore();
        adGrip(c, fx, fy, fs, fr, 'front', { lx: -0.6, squeeze: 0.5 + 0.5 * Math.abs(st) });
        if (raise > 0.9 && down < 0.9) adFoam(c, corner - 3 * s, my + 4 * s, 9 * s, t, 3, 0.9 * (1 - down));
    } });
    // foreground: the laptop lid's edge, out of focus, glowing
    const ly2 = y + 700 * s;
    if (ly2 < H + 80) csSoft(ctx, 'dkLid', 14, c => { c.fillStyle = '#0c1018'; c.beginPath(); c.roundRect(x - 420 * s, ly2, 840 * s, 600, 40); c.fill(); c.fillStyle = col('#9a7cff', 0.6); c.fillRect(x - 400 * s, ly2 - 6, 800 * s, 10); });
    // motes drifting through the screen light
    csDust(ctx, t, { x: 0, y: 300, w: W, h: 1400, n: 36, seed: 12, a: 0.4, size: 2.6 });
}, { post: { bloom: t => 0.34 + 0.08 * pulseAt([10.588, 11.471], t, 0.2), grade: 'rgba(150,140,255,0.09)', vig: 0.7, grain: 0.05 } });
