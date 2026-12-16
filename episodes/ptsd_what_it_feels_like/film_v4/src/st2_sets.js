// ============================================================================
// THE STROKE V2 · props and sets.
// ============================================================================
'use strict';
// the mug, in a slight top-down 3/4 view (an ellipse rim), cream glaze with V1's red band. (x, y) = the centre of the
// base; o.handle = +1 / -1 (screen side of the handle), o.fill = coffee level (0..1), o.tilt (rad) about the base,
// o.inner: draw the coffee surface; o.steam: amount of steam.
const ST_MUG = { r: 60, h: 132, ry: 0.32 };
function stMug2(ctx, x, y, s, tilt = 0, o = {}) {
    const r = ST_MUG.r, h = ST_MUG.h, ry = r * (o.ry ?? ST_MUG.ry), hd = o.handle ?? 1, c = o.c || '#ece4d6', t = o.t || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s); ctx.lineJoin = 'round';
    // handle (behind if it faces away: here always on the side, drawn first then partly covered by the body)
    const hp = () => { ctx.beginPath(); ctx.moveTo(hd * (r - 6), -h * 0.78); ctx.bezierCurveTo(hd * (r + 52), -h * 0.86, hd * (r + 54), -h * 0.2, hd * (r - 6), -h * 0.26); };
    if (hd !== 0) { hp(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 27; ctx.lineCap = 'round'; ctx.stroke();
    hp(); ctx.strokeStyle = ttHex(mix(c, '#5a4a3a', 0.25)); ctx.lineWidth = 20; ctx.stroke();
    hp(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.stroke(); }
    // body
    const body = () => { ctx.beginPath(); ctx.moveTo(-r, -h); ctx.lineTo(-r * 0.94, 0); ctx.ellipse(0, 0, r * 0.94, ry * 0.94, 0, Math.PI, 0, true); ctx.lineTo(r, -h); ctx.ellipse(0, -h, r, ry, 0, 0, Math.PI, false); ctx.closePath(); };
    body(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, -r, 0, r, 0, [[0, ttHex(mix(c, '#3a2e26', 0.45))], [0.3, c], [0.48, '#ffffff'], [0.62, c], [1, ttHex(mix(c, '#3a2e26', 0.55))]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // the red band, curving with the cylinder
    ctx.strokeStyle = '#b8442f'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, -h * 0.64, r + 2, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, -h * 0.64, r + 2, ry, 0, Math.PI * 0.75, Math.PI); ctx.stroke();
    // glaze reflection: a window highlight
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.roundRect(-r * 0.42, -h * 0.92, r * 0.16, h * 0.7, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.roundRect(-r * 0.2, -h * 0.9, r * 0.06, h * 0.6, 4); ctx.fill();
    ctx.restore();
    // rim + coffee
    ctx.fillStyle = ttHex(mix(c, '#ffffff', 0.4)); ellipse(ctx, 0, -h, r, ry); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = ttHex(mix(c, '#6a5a4a', 0.35)); ellipse(ctx, 0, -h + 2, r - 7, ry - 3); ctx.fill();
    const fl = o.fill ?? 0.85;
    if (fl > 0) { const cy_ = -h + 4 + (1 - fl) * 14; ctx.fillStyle = rg(ctx, -r * 0.2, cy_ - ry * 0.3, 2, r, [[0, '#6a3a1e'], [0.6, '#3a1e0e'], [1, '#22120a']]); ellipse(ctx, 0, cy_, (r - 9) * (0.96 + 0.04 * fl), (ry - 5)); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,170,0.35)'; ellipse(ctx, -r * 0.25, cy_ - ry * 0.25, r * 0.3, ry * 0.18, -0.1); ctx.fill(); }
    ctx.restore();
    if (o.steam) { ctx.save(); ctx.globalAlpha = 0.25 * o.steam; ctx.strokeStyle = '#fff6ea'; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.lineWidth = (7 - k * 1.5) * s; ctx.beginPath(); const bx = x + (k - 1) * 18 * s, by = y - (h + 14) * s; ctx.moveTo(bx, by); for (let j = 1; j <= 8; j++) ctx.lineTo(bx + Math.sin(t * 2.4 + j * 0.9 + k * 2) * 12 * s, by - j * 22 * s); ctx.stroke(); } ctx.restore(); }
}
// the hand-wrap test: the mug as seen when gripped; returns nothing
// ---------------------------------------------------------------- THE KITCHEN (one fixed world; every kitchen shot
// frames a part of it, so the clock, the window and the table never move). World units = px at cam z = 1.
// Morning: low sun through the window behind the table (warm backlight / rim on both of them), a darker room.
const ST_K = { winX: 540, winY: 600, winW: 440, winH: 600, clock: [905, 300, 66], counterY: 930, floorY: 1250 };
// the time on the kitchen clock (the stroke starts at 7:42; the second hand ticks on the beats)
const ST_TIME2 = { h: 7, m: 42 };
function stKitchen2(ctx, t, o = {}) {
    const K = ST_K, wx = K.winX, wy = K.winY, ww = K.winW, wh = K.winH, cy = K.counterY;
    // wall: warm plaster, brighter round the window
    ctx.fillStyle = lg(ctx, 0, -300, 0, cy, [[0, '#a88e72'], [1, '#c4a684']]); ctx.fillRect(-900, -600, W + 1800, cy + 700);
    ctx.fillStyle = rg(ctx, wx, wy, 60, 1000, [[0, 'rgba(255,230,180,0.6)'], [0.5, 'rgba(255,210,150,0.18)'], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(-900, -600, W + 1800, cy + 700);
    ttGrime(ctx, -900, -600, W + 1800, cy + 700, 0.12, 3, 1.4);
    // the window: sky, a garden hedge, a tree in sun, the low sun itself (top left) flaring
    ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, wy - wh / 2, 0, wy + wh / 2, [[0, '#ffe9c2'], [0.5, '#f8d29a'], [1, '#c8b57a']]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    const r = rngFrom(31); ctx.fillStyle = '#9a9a68';
    for (let k = 0; k < 46; k++) { const px = wx - ww / 2 + r() * ww, py = wy + 60 + r() * wh * 0.45, rr = 26 + r() * 50; ctx.fillStyle = col(mix('#7c8a52', '#d8c88a', r() * 0.8), 0.75); ellipse(ctx, px + Math.sin(t * 0.7 + k) * 2.5, py, rr, rr * 0.75); ctx.fill(); }
    ctx.fillStyle = 'rgba(92,80,56,0.65)'; ctx.fillRect(wx + 90, wy - 60, 18, 420); for (let k = 0; k < 20; k++) { const px = wx + 100 + (r() - 0.5) * 260, py = wy - 120 + r() * 140; ctx.fillStyle = col(mix('#8a9a5a', '#e8d898', r()), 0.7); ellipse(ctx, px + Math.sin(t * 0.9 + k) * 3, py, 40 + r() * 30, 30 + r() * 20); ctx.fill(); }
    glow(ctx, wx - 120, wy - 170, 300, '#fff4d6', 0.95); glow(ctx, wx - 120, wy - 170, 120, '#ffffff', 0.8);
    ctx.restore();
    // frame, mullions, sill
    ctx.strokeStyle = '#efe4cc'; ctx.lineWidth = 24; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.strokeStyle = '#e6d8bc'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy - 40); ctx.lineTo(wx + ww / 2, wy - 40); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,44,30,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(wx - ww / 2 - 12, wy - wh / 2 - 12, ww + 24, wh + 24);
    // linen curtains, half drawn, glowing where the sun comes through
    for (const sd of [-1, 1]) { const x0 = wx + sd * (ww / 2 + 30); ctx.fillStyle = lg(ctx, x0 - 90, 0, x0 + 90, 0, [[0, '#d8c09a'], [0.5, '#f4e2c0'], [1, '#c8ae86']]);
        ctx.beginPath(); ctx.moveTo(x0 - sd * 120, wy - wh / 2 - 60); ctx.lineTo(x0 + sd * 70, wy - wh / 2 - 60); ctx.quadraticCurveTo(x0 + sd * 80, wy, x0 + sd * 90 + Math.sin(t * 0.6 + sd) * 4, wy + wh / 2 + 40); ctx.lineTo(x0 - sd * 60, wy + wh / 2 + 40); ctx.quadraticCurveTo(x0 - sd * 70, wy, x0 - sd * 120, wy - wh / 2 - 60); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(150,120,86,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const xx = x0 - sd * 90 + sd * k * 34; ctx.beginPath(); ctx.moveTo(xx, wy - wh / 2 - 50); ctx.quadraticCurveTo(xx + sd * 8, wy, xx + sd * 22, wy + wh / 2 + 36); ctx.stroke(); } }
    stRect(ctx, -900, wy - wh / 2 - 74, W + 1800, 14, '#6a4e36', 3);   // curtain rail across
    // left: upper cabinets (sage), right: an open shelf with jars and plates; the clock above the shelf
    for (let k = 0; k < 3; k++) { const x = -520 + k * 196; stRect(ctx, x, 120, 186, 360, '#6e7c62', 6); stRect(ctx, x + 14, 136, 158, 328, '#7c8c6e', 4); ctx.strokeStyle = 'rgba(40,50,36,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(x + 14, 136, 158, 328); stRect(ctx, x + 150, 380, 8, 54, '#c8b890', 3); }
    stRect(ctx, -540, 470, 640, 18, '#5a4632', 2);
    const sx = 760; stRect(ctx, sx, 520, 420, 16, '#7a5a3e', 3); stRect(ctx, sx, 690, 420, 16, '#7a5a3e', 3);
    const r2 = rngFrom(7); for (let k = 0; k < 6; k++) { const x = sx + 16 + k * 66, h_ = 60 + r2() * 56, c = ['#d8c8a8', '#a87a4a', '#e8e0d0', '#6a8a9a', '#c86a3a', '#e8d8b0'][k]; stRect(ctx, x, 520 - h_, 48, h_, c, 8); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 8, 530 - h_, 7, h_ - 20); stRect(ctx, x - 2, 508 - h_, 52, 14, shade(c, 0.3), 4); }
    for (let k = 0; k < 5; k++) { ctx.fillStyle = ['#e8e2d6', '#d8cfc0', '#b8c8d0', '#e8e2d6', '#c8b8a0'][k]; ellipse(ctx, sx + 50 + k * 34, 650, 40, 40); ctx.fill(); ctx.strokeStyle = 'rgba(80,60,44,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    stPlant(ctx, sx + 340, 690, 0.8, t, 3);
    // the clock (fixed in the world): 7:42 in the opening
    if (o.clock !== false) { const [cx, cyy, cr] = K.clock; stClock(ctx, cx, cyy, cr, t, { h: o.h ?? ST_TIME2.h, m: o.m ?? ST_TIME2.m, glow: o.clockGlow || 0, sec: o.sec }); }
    // a pendant lamp over the table (off in the morning), its cord from the ceiling
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540, -600); ctx.lineTo(540, 120); ctx.stroke();
    ctx.fillStyle = lg(ctx, 440, 0, 640, 0, [[0, '#24302c'], [0.4, '#4a5a52'], [1, '#1a2220']]); ctx.beginPath(); ctx.moveTo(500, 120); ctx.lineTo(580, 120); ctx.lineTo(650, 220); ctx.lineTo(430, 220); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f2e6c8'; ellipse(ctx, 540, 220, 110, 14); ctx.fill();
    // tiled splashback, the counter, base cabinets, the kettle, the bread bin, a radio
    ctx.save(); ctx.beginPath(); ctx.rect(-900, cy - 220, W + 1800, 220); ctx.clip(); ctx.fillStyle = '#e2d6be'; ctx.fillRect(-900, cy - 220, W + 1800, 220);
    ctx.strokeStyle = 'rgba(140,120,94,0.45)'; ctx.lineWidth = 2; for (let y = cy - 220; y < cy; y += 40) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(W + 900, y); ctx.stroke(); for (let x = -900 + ((y / 40) % 2) * 40; x < W + 900; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); } }
    ctx.restore();
    ctx.fillStyle = lg(ctx, 0, cy, 0, K.floorY, [[0, '#5e6c52'], [1, '#3a4434']]); ctx.fillRect(-900, cy + 30, W + 1800, K.floorY - cy);
    stRect(ctx, -900, cy, W + 1800, 34, '#d6c8ae'); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-900, cy + 34, W + 1800, 16);
    for (let k = 0; k < 9; k++) { const x = -860 + k * 300; ctx.strokeStyle = 'rgba(24,30,20,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(x, cy + 70, 270, K.floorY - cy - 90); stRect(ctx, x + 110, cy + 92, 46, 8, '#c8b890', 3); }
    stKettle(ctx, 170, cy, 1, t); stToaster(ctx, -120, cy, 0.9); stBowl(ctx, 1010, cy, 0.9);
    // floor
    ctx.fillStyle = lg(ctx, 0, K.floorY, 0, K.floorY + 900, [[0, '#6a4e36'], [1, '#2e2016']]); ctx.fillRect(-900, K.floorY, W + 1800, 1400); ttFillTile(ctx, bd2WoodTile('#6a4e36', 5), -900, K.floorY, W + 1800, 1400, 1.4);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-900, K.floorY, W + 1800, 30);
    // sunbeams through the window, falling toward the table (soft, additive)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const bk = o.beams ?? 1;
    for (let k = 0; k < 4; k++) { const x0 = wx - 160 + k * 90, a = 0.05 * bk * (0.8 + 0.2 * Math.sin(t * 0.7 + k * 2));
        ctx.fillStyle = lg(ctx, x0, wy - 200, x0 + 300, 1500, [[0, `rgba(255,224,170,${a})`], [1, 'rgba(255,224,170,0)']]); ctx.beginPath(); ctx.moveTo(x0, wy - 220); ctx.lineTo(x0 + 60, wy - 220); ctx.lineTo(x0 + 420, 1600); ctx.lineTo(x0 + 220, 1600); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// the table in perspective: near edge (y = T.ny, x from T.nl to T.nr), far edge (T.fy, T.fl..T.fr); tPt(u, v) maps
// u = 0..1 across, v = 0 (near) .. 1 (far) to world
const ST_TBL = { ny: 2400, nl: -1500, nr: 2580, fy: 1180, fl: -220, fr: 1300, th: 46 };
function tPt(u, v, T = ST_TBL) { const y = lerp(T.ny, T.fy, v), l = lerp(T.nl, T.fl, v), r = lerp(T.nr, T.fr, v); return [lerp(l, r, u), y]; }
function tScale(v, T = ST_TBL) { return lerp(1, (T.fr - T.fl) / (T.nr - T.nl), v); }
function stTable2(ctx, t, o = {}) {
    const T = ST_TBL;
    // the far edge's thickness and the shadow under the far edge
    ctx.fillStyle = '#3a2618'; ctx.beginPath(); ctx.moveTo(T.fl, T.fy); ctx.lineTo(T.fr, T.fy); ctx.lineTo(T.fr, T.fy + 10); ctx.lineTo(T.fl, T.fy + 10); ctx.closePath(); ctx.fill();
    // side faces (the apron) visible below the side edges
    for (const sd of [-1, 1]) { const a = sd < 0 ? [T.nl, T.ny] : [T.nr, T.ny], b = sd < 0 ? [T.fl, T.fy] : [T.fr, T.fy];
        ctx.fillStyle = lg(ctx, 0, b[1], 0, a[1], [[0, '#4a3020'], [1, '#2a1a10']]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0], b[1] + T.th * 0.6); ctx.lineTo(a[0], a[1] + T.th * 1.6); ctx.closePath(); ctx.fill(); }
    // the top: oiled oak, grain converging, a warm sheen toward the window
    ctx.save(); ctx.beginPath(); ctx.moveTo(T.nl, T.ny); ctx.lineTo(T.fl, T.fy); ctx.lineTo(T.fr, T.fy); ctx.lineTo(T.nr, T.ny); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, T.fy, 0, T.ny, [[0, '#c89a68'], [0.4, '#a87a4e'], [1, '#6a4a30']]); ctx.fill(); ctx.save(); ctx.clip();
    ctx.lineCap = 'round';
    for (let k = 0; k <= 26; k++) { const u = k / 26, a = tPt(u, 0), b = tPt(u, 1); ctx.strokeStyle = `rgba(70,40,20,${0.12 + 0.08 * Math.sin(k * 7.3)})`; ctx.lineWidth = 1.5 + (k % 3); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, ST_K.winX, T.fy - 40, 20, 700, [[0, 'rgba(255,226,170,0.5)'], [1, 'rgba(255,226,170,0)']]); ctx.fillRect(-400, T.fy - 100, W + 800, T.ny - T.fy + 200);
    if (o.spill) o.spill(ctx);
    ctx.restore();
    ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    // near edge thickness
    ctx.fillStyle = lg(ctx, 0, T.ny, 0, T.ny + T.th, [[0, '#5a3a24'], [1, '#2a1a10']]); ctx.fillRect(T.nl - 20, T.ny, T.nr - T.nl + 40, T.th);
}
// objects on the table (world), drawn after the table top: plates, bread board, a coffee press, a small vase
function stTableThings(ctx, t, o = {}) {
    const plate = (u, v, s) => { const [x, y] = tPt(u, v), k = tScale(v) * s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k * 0.36);
        ctx.fillStyle = 'rgba(30,16,8,0.3)'; ellipse(ctx, 10, 26, 150, 150); ctx.fill(); ctx.fillStyle = rg(ctx, -40, -40, 10, 160, [[0, '#ffffff'], [1, '#d6d0c6']]); ellipse(ctx, 0, 0, 150, 150); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4 / (k * 0.36); ctx.stroke(); ctx.strokeStyle = 'rgba(120,110,96,0.45)'; ctx.lineWidth = 4; ellipse(ctx, 0, 0, 104, 104); ctx.stroke(); ctx.restore();
        // toast and a smear of jam
        ctx.save(); ctx.translate(x, y - 8 * k); ctx.scale(k, k); ctx.fillStyle = '#b8783e'; ctx.beginPath(); ctx.roundRect(-70, -22, 120, 36, 10); ctx.fill(); ctx.fillStyle = '#e0aa6a'; ctx.beginPath(); ctx.roundRect(-62, -18, 104, 26, 8); ctx.fill(); ctx.fillStyle = '#a8302a'; ellipse(ctx, -10, -6, 30, 7); ctx.fill(); ctx.restore(); };
    plate(0.33, 0.66, 1.45); plate(0.68, 0.68, 1.35);
    // bread board with a loaf (middle, far)
    { const [x, y] = tPt(0.5, 0.95), k = tScale(0.95) * 0.9; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, 0, 170, 46, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, -70, 0, 10, [[0, '#d8a060'], [1, '#8a5428']]); ctx.beginPath(); ctx.ellipse(-30, -26, 110, 46, 0, Math.PI, TAU); ctx.lineTo(80, -10); ctx.lineTo(-140, -10); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(90,50,20,0.6)'; for (const dx of [-80, -40, 0, 40]) { ctx.beginPath(); ctx.moveTo(-30 + dx, -60); ctx.lineTo(-10 + dx, -40); ctx.stroke(); } ctx.restore(); }
    // a coffee press (glass, dark coffee, a steel frame)
    { const [x, y] = tPt(0.47, 0.88), k = tScale(0.88) * 0.9; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(20,10,4,0.3)'; ellipse(ctx, 6, 8, 70, 18); ctx.fill();
        ctx.fillStyle = 'rgba(200,220,230,0.35)'; ctx.fillRect(-56, -240, 112, 240); ctx.fillStyle = '#3a1e0e'; ctx.fillRect(-52, -170, 104, 168); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-40, -230, 10, 220);
        ctx.strokeStyle = '#9aa2a8'; ctx.lineWidth = 8; ctx.strokeRect(-58, -244, 116, 244); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 2.5; ctx.strokeRect(-62, -248, 124, 252);
        ctx.fillStyle = '#7a8288'; ctx.fillRect(-64, -262, 128, 22); ctx.fillRect(-6, -320, 12, 60); ellipse(ctx, 0, -324, 20, 12); ctx.fill(); ctx.strokeStyle = '#7a8288'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(64, -130, 54, -1.2, 1.2); ctx.stroke(); ctx.restore(); }
    // a small jug of flowers (far right)
    { const [x, y] = tPt(0.56, 0.97), k = tScale(0.97) * 0.85; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22, L_ = 150 + (i % 3) * 30; ctx.strokeStyle = '#4a6a34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -80); ctx.quadraticCurveTo(Math.cos(a) * L_ * 0.4, -80 + Math.sin(a) * L_ * 0.5, Math.cos(a) * L_ * 0.6, -80 + Math.sin(a) * L_); ctx.stroke();
            ctx.fillStyle = ['#f2d8a0', '#e8a060', '#f4f0e0'][i % 3]; for (let p = 0; p < 5; p++) { ellipse(ctx, Math.cos(a) * L_ * 0.6 + Math.cos(p * 1.26) * 12, -80 + Math.sin(a) * L_ + Math.sin(p * 1.26) * 12, 10, 7, p); ctx.fill(); } ctx.fillStyle = '#c87a2a'; ellipse(ctx, Math.cos(a) * L_ * 0.6, -80 + Math.sin(a) * L_, 6, 6); ctx.fill(); }
        ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#6a7c8a'], [0.4, '#a8bccc'], [1, '#4a5a66']]); ctx.beginPath(); ctx.moveTo(-40, -110); ctx.quadraticCurveTo(-64, -40, -44, 0); ctx.lineTo(44, 0); ctx.quadraticCurveTo(64, -40, 40, -110); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
}

// foreground things on the near table (drawn after the arms): her phone (it will be used), a juice glass, a napkin
function stTableFront(ctx, t, o = {}) {
    // her phone, face down... no: face up, dark screen, near her side
    if (o.phone !== false) { const [x, y] = tPt(0.62, 0.53), k = tScale(0.53) * 1.2; ctx.save(); ctx.translate(x, y); ctx.scale(k, k * 0.5); ctx.rotate(-0.35);
        ctx.fillStyle = 'rgba(20,10,4,0.35)'; ctx.beginPath(); ctx.roundRect(-104, -196, 220, 412, 30); ctx.fill(); ctx.fillStyle = '#16181c'; ctx.beginPath(); ctx.roundRect(-110, -210, 220, 420, 30); ctx.fill(); ctx.strokeStyle = '#4a4e56'; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = lg(ctx, -100, -200, 100, 200, [[0, '#2a3440'], [1, '#0c1014']]); ctx.beginPath(); ctx.roundRect(-98, -196, 196, 392, 22); ctx.fill(); ctx.fillStyle = 'rgba(255,240,220,0.18)'; ctx.beginPath(); ctx.moveTo(-98, -196); ctx.lineTo(30, -196); ctx.lineTo(-98, 60); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // a glass of orange juice, big and soft in the near left corner
    { const [x, y] = tPt(0.36, 0.5), k = tScale(0.5) * 1.3; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        ctx.fillStyle = 'rgba(30,16,6,0.3)'; ellipse(ctx, 10, 6, 80, 22); ctx.fill();
        ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#c86a10'], [0.4, '#ffb030'], [1, '#b05a0c']]); ctx.beginPath(); ctx.moveTo(-66, -200); ctx.lineTo(66, -200); ctx.lineTo(58, 0); ctx.quadraticCurveTo(0, 14, -58, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-74, -260); ctx.lineTo(74, -260); ctx.lineTo(60, 0); ctx.quadraticCurveTo(0, 16, -60, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ffc860'; ellipse(ctx, 0, -200, 66, 16); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-46, -240, 12, 220); ctx.restore(); }
}
// ---------------------------------------------------------------- table-level close-ups (ECU of hands and the mug)
// the table plane seen from just above its surface: far line at y0, near edge below the frame
function stTableECU(ctx, t, y0 = 1180, o = {}) {
    ctx.save(); ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, '#b88a5c'], [0.35, '#8a603e'], [1, '#3e2818']]); ctx.fillRect(-300, y0, W + 600, H - y0 + 400);
    ctx.beginPath(); ctx.rect(-300, y0, W + 600, H - y0 + 400); ctx.clip();
    for (let k = -20; k <= 20; k++) { const x0 = W / 2 + k * 40, x1 = W / 2 + k * 260; ctx.strokeStyle = `rgba(70,40,20,${0.1 + 0.07 * Math.sin(k * 5.1)})`; ctx.lineWidth = 2 + (k & 1) * 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, H + 200); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, o.gx ?? 600, y0 + 20, 10, 700, [[0, 'rgba(255,224,170,0.55)'], [1, 'rgba(255,224,170,0)']]); ctx.fillRect(-300, y0, W + 600, H);
    ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 40, [[0, 'rgba(255,236,200,0.35)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(-300, y0, W + 600, 40);
    ctx.restore();
}
// spilled coffee: a glossy puddle grown from (x, y) (perspective squash sq), radius R, seeded lobes; u = 0..1 growth
function stPuddle(ctx, x, y, R, u, sq = 0.32, seed = 3, dir = 1) {
    if (u <= 0) return; const r = rngFrom(seed), n = 14, pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU, lobe = 0.7 + r() * 0.6, reach = Math.cos(a) * dir > 0 ? 1.35 : 0.85; pts.push([x + Math.cos(a) * R * u * lobe * reach + dir * R * u * 0.25, y + Math.sin(a) * R * u * lobe * sq]); }
    ctx.save(); ctx.fillStyle = 'rgba(30,14,4,0.35)'; ctx.translate(0, 6); smoothPath(ctx, pts, true, 0.5); ctx.fill(); ctx.restore();
    ctx.fillStyle = rg(ctx, x - R * u * 0.2, y - R * u * sq * 0.4, 4, R * u * 1.4, [[0, '#5a2e12'], [0.6, '#3a1a08'], [1, '#2a1206']]); smoothPath(ctx, pts, true, 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(20,8,2,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,226,180,0.42)'; ellipse(ctx, x - R * u * 0.3, y - R * u * sq * 0.35, R * u * 0.45, R * u * sq * 0.12, -0.05); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.6)'; ellipse(ctx, x - R * u * 0.42, y - R * u * sq * 0.38, R * u * 0.12, R * u * sq * 0.05); ctx.fill();
}
// splash droplets: launched at t0 from (x, y), ballistic, they land on the table plane (y + spread) and leave spots
function stSplash(ctx, t, t0, x, y, k = 1, seed = 5, n = 46, mode = 'all') {
    if (t < t0) return; const r = rngFrom(seed), g = 3400 * k, dt = t - t0;
    for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.6, v = (380 + r() * 820) * k, vx = Math.cos(a) * v * 1.2, vy = Math.sin(a) * v, sz = (3 + r() * 9) * k, land = y + (r() - 0.3) * 90 * k;
        // time to land: y + vy t + g t^2 / 2 = land
        const A = g / 2, Bq = vy, Cq = y - land, tl = (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * Cq))) / (2 * A);
        if (dt < tl) { if (mode === 'landed') continue; const px = x + vx * dt, py = y + vy * dt + g * dt * dt / 2, sp = Math.hypot(vx, vy + g * dt), ang = Math.atan2(vy + g * dt, vx);
            ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = '#4a240c'; ellipse(ctx, 0, 0, sz * (1 + sp / 1600), sz * 0.8); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.5)'; ellipse(ctx, -sz * 0.2, -sz * 0.3, sz * 0.35, sz * 0.2); ctx.fill(); ctx.restore(); }
        else { if (mode === 'air') continue; const lx = x + vx * tl, sp = clamp((dt - tl) / 0.08); ctx.fillStyle = '#3a1a08'; ellipse(ctx, lx, land, sz * (1.2 + 0.8 * sp), sz * 0.45 * (1 + 0.5 * sp)); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.3)'; ellipse(ctx, lx - sz * 0.3, land - sz * 0.15, sz * 0.4, sz * 0.12); ctx.fill(); }
    }
    // the crown: thin arcs that rise and fall in the first 0.18 s
    const c = clamp(dt / 0.18); if (c < 1 && mode === 'all') { ctx.save(); ctx.strokeStyle = `rgba(74,36,12,${0.9 * (1 - c)})`; ctx.lineWidth = 6 * k * (1 - c) + 1; ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, rr = (40 + 120 * easeOut(c, 2)) * k; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rr * 0.5, y + Math.sin(a) * rr * 0.12); ctx.quadraticCurveTo(x + Math.cos(a) * rr * 0.9, y + Math.sin(a) * rr * 0.9 - 40 * k * (1 - c), x + Math.cos(a) * rr * 1.1, y + Math.sin(a) * rr * 0.3); ctx.stroke(); } ctx.restore(); }
}
// a forearm in a knit sleeve entering from off-screen to the wrist (for hand close-ups): tapered, a ribbed cuff, shading
function stSleeveECU(ctx, x0, y0, x1, y1, r0, r1, c, Lt = ST_LT.kitchen) {
    const a = Math.atan2(y1 - y0, x1 - x0), n = [-Math.sin(a), Math.cos(a)], lx = Lt.x ?? 0.5, sg = n[0] * lx >= 0 ? 1 : -1;
    ctx.save(); ctx.fillStyle = ST2_INK; b5Cap(ctx, x0, y0, r0, x1, y1, r1, 3.5); ctx.fill();
    ctx.fillStyle = lg(ctx, (x0 + x1) / 2 - n[0] * sg * r0, (y0 + y1) / 2 - n[1] * sg * r0, (x0 + x1) / 2 + n[0] * sg * r0, (y0 + y1) / 2 + n[1] * sg * r0, [[0, ttHex(mix(c, '#000000', 0.4))], [0.55, c], [1, ttHex(mix(c, '#ffe6c8', 0.18))]]);
    b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
    ctx.save(); b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.clip();
    ctx.strokeStyle = shadeA(c, 0.45, 0.3); ctx.lineWidth = 5; for (const k of [-0.4, 0.15, 0.55]) { ctx.beginPath(); ctx.moveTo(x0 + n[0] * r0 * k, y0 + n[1] * r0 * k); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + n[0] * r0 * (k + 0.2), lerp(y0, y1, 0.5) + n[1] * r0 * (k + 0.2), lerp(x0, x1, 0.85) + n[0] * r1 * k, lerp(y0, y1, 0.85) + n[1] * r1 * k); ctx.stroke(); }
    ctx.restore();
    // ribbed cuff
    const cx0 = x1 - Math.cos(a) * r1 * 1.3, cy0 = y1 - Math.sin(a) * r1 * 1.3; ctx.fillStyle = ST2_INK; b5Cap(ctx, cx0, cy0, r1 * 1.02, x1, y1, r1 * 1.0, 3.5); ctx.fill(); ctx.fillStyle = ttHex(mix(c, '#000000', 0.15)); b5Cap(ctx, cx0, cy0, r1 * 1.02, x1, y1, r1); ctx.fill();
    // hide the cuff's round back end (it would read as a ring on the sleeve): repaint the sleeve on the elbow side of cx0
    ctx.save(); ctx.translate(cx0, cy0); ctx.rotate(a); ctx.beginPath(); ctx.rect(-4000, -4000, 4000, 8000); ctx.rotate(-a); ctx.translate(-cx0, -cy0); ctx.clip();
    b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.clip();
    ctx.fillStyle = lg(ctx, (x0 + x1) / 2 - n[0] * sg * r0, (y0 + y1) / 2 - n[1] * sg * r0, (x0 + x1) / 2 + n[0] * sg * r0, (y0 + y1) / 2 + n[1] * sg * r0, [[0, ttHex(mix(c, '#000000', 0.4))], [0.55, c], [1, ttHex(mix(c, '#ffe6c8', 0.18))]]);
    ctx.fillRect(-4000, -4000, 9000, 9000); ctx.restore();
    ctx.strokeStyle = shadeA(c, 0.5, 0.5); ctx.lineWidth = 3; for (let k = -5; k <= 5; k++) { const px = lerp(cx0, x1, 0.5) + n[0] * k * r1 * 0.17, py = lerp(cy0, y1, 0.5) + n[1] * k * r1 * 0.17; ctx.beginPath(); ctx.moveTo(px - Math.cos(a) * r1 * 0.55, py - Math.sin(a) * r1 * 0.55); ctx.lineTo(px + Math.cos(a) * r1 * 0.55, py + Math.sin(a) * r1 * 0.55); ctx.stroke(); }
    ctx.restore();
}
// a bare wrist + the articulated hand at (x, y) (ECU helper); H = b5Hand options
function stHandECU(ctx, x, y, ang, s, skin, H = {}) {
    ctx.save(); ctx.fillStyle = ST2_INK; b5Cap(ctx, x - Math.cos(ang) * 60 * s, y - Math.sin(ang) * 60 * s, 31 * s, x + Math.cos(ang) * 12 * s, y + Math.sin(ang) * 12 * s, 29 * s, 3); ctx.fill();
    ctx.fillStyle = lg(ctx, x, y - 30 * s, x, y + 30 * s, [[0, skin.light], [0.6, skin.base], [1, ttHex(mix(skin.base, skin.dark, 0.35))]]); b5Cap(ctx, x - Math.cos(ang) * 60 * s, y - Math.sin(ang) * 60 * s, 31 * s, x + Math.cos(ang) * 12 * s, y + Math.sin(ang) * 12 * s, 29 * s); ctx.fill(); ctx.restore();
    const o = Object.assign({ x, y, ang, s, skin, flip: Math.cos(ang) < 0 }, H);
    if (H.grip) { b5Hand(ctx, Object.assign({}, o, { only: 'body' })); H.grip(ctx); b5Hand(ctx, Object.assign({}, o, { only: 'thumb' })); } else b5Hand(ctx, o);
}
// the handle of stMug2 again, only its outer half, so fingers can pass THROUGH the loop (draw it after the fingers)
function stMugHandleFront(ctx, x, y, s, tilt = 0, o = {}) {
    const r = ST_MUG.r, h = ST_MUG.h, hd = o.handle ?? 1, c = o.c || '#ece4d6';
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
    ctx.beginPath(); ctx.rect(hd > 0 ? r + 24 : -r - 80, -h, 56, h); ctx.clip();
    const hp = () => { ctx.beginPath(); ctx.moveTo(hd * (r - 6), -h * 0.78); ctx.bezierCurveTo(hd * (r + 52), -h * 0.86, hd * (r + 54), -h * 0.2, hd * (r - 6), -h * 0.26); };
    hp(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 27; ctx.lineCap = 'round'; ctx.stroke();
    hp(); ctx.strokeStyle = ttHex(mix(c, '#5a4a3a', 0.25)); ctx.lineWidth = 20; ctx.stroke();
    hp(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
}
// handle centre of stMug2 in screen space
function stMugHandleAt(x, y, s, tilt = 0, hd = -1) { const lx = hd * (ST_MUG.r + 36), ly = -ST_MUG.h * 0.52, c = Math.cos(tilt), sn = Math.sin(tilt); return [x + (lx * c - ly * sn) * s, y + (lx * sn + ly * c) * s]; }
// continuity after the drop: his mug on its side and the coffee puddle, on the table near his right hand
function stTableSpill(ctx, t) {
    const [x, y] = tPt(0.25, 0.74), k = tScale(0.74);
    stPuddle(ctx, x + 90 * k, y + 10 * k, 230 * k, 1, 0.28, 7, 1);
    const r = rngFrom(31); for (let i = 0; i < 14; i++) { ctx.fillStyle = '#3a1a08'; ellipse(ctx, x + (r() * 2 - 0.4) * 300 * k, y + (r() - 0.5) * 60 * k, (4 + r() * 8) * k, (2 + r() * 4) * k); ctx.fill(); }
    stMug2(ctx, x - 20 * k, y + 10 * k, 0.95 * k, 1.52, { handle: -1, fill: 0, t });
}
// a foreground back-of-head + shoulder (for over-the-shoulder shots): soft shapes only (it is out of focus)
function stBackHead(ctx, x, y, s, P, knit, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = ttHex(mix(knit, '#000000', 0.35)); ctx.beginPath(); ctx.moveTo(-260, 420); ctx.quadraticCurveTo(-250, 160, -60, 120); ctx.quadraticCurveTo(160, 100, 300, 260); ctx.lineTo(300, 500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ttHex(mix(P.skin.base, '#000000', 0.35)); ctx.beginPath(); ctx.moveTo(-70, 140); ctx.lineTo(-40, -10); ctx.lineTo(70, -10); ctx.lineTo(90, 130); ctx.closePath(); ctx.fill();
    const hc = P.hairCol || '#1a100c'; ctx.fillStyle = ttHex(mix(hc, '#000000', 0.2));
    ctx.beginPath(); ctx.ellipse(0, -120, 150, 165, 0, 0, TAU); ctx.fill();
    if (P.hair !== 'curly') { ellipse(ctx, 30, -250, 70, 60); ctx.fill(); ctx.restore(); return; }   // smooth hair with a bun
    const r = rngFrom(77); for (let i = 0; i < 22; i++) { const a = r() * TAU, rr = 120 + r() * 50; ctx.fillStyle = ttHex(mix(hc, '#5a3a28', r() * 0.4)); ellipse(ctx, Math.cos(a) * rr, -120 + Math.sin(a) * rr * 1.05, 34, 34); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the road (ambulance tracking shot): parallax bands
// scroll = metres travelled (px at depth 1); each band moves with its depth
function st2Road(ctx, t, scroll, o = {}) {
    const hz = o.hz ?? 1050;
    ctx.fillStyle = lg(ctx, 0, 0, 0, hz, [[0, '#8fb2d4'], [0.55, '#e8d8c0'], [1, '#f6dcb8']]); ctx.fillRect(0, 0, W, hz + 10);
    glow(ctx, 820, 320, 520, '#fff0c8', 0.55);
    // clouds (depth 0.05)
    { const r = rngFrom(8); for (let k = 0; k < 6; k++) { const cx = ((k * 330 + r() * 120 - scroll * 0.05) % 1500 + 1500) % 1500 - 250, cy = 120 + r() * 260, sc = 0.7 + r() * 0.6; for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(255,248,236,${0.5 + 0.2 * r()})`; ellipse(ctx, cx + (j - 2.5) * 42 * sc, cy - Math.sin(j / 5 * Math.PI) * 26 * sc, 60 * sc, 34 * sc); ctx.fill(); } } }
    // far houses (0.25) and near houses (0.5): a terrace that repeats seamlessly
    const band = (depth, y0, hmin, hvar, seed, sc, shadeK) => { const per = 220 * sc, off = ((scroll * depth) % per + per) % per;
        for (let k = -2; k < W / per + 3; k++) { const idx = k + Math.floor(scroll * depth / per), r = rngFrom(seed + idx * 13), x = k * per - off, h = (hmin + r() * hvar) * sc, c = ['#b88a6a', '#d8c4a8', '#9a6a52', '#c8b8a0', '#a87a5e', '#c89a78'][Math.floor(r() * 6)];
            ctx.fillStyle = shade(c, shadeK); ctx.fillRect(x, y0 - h, per - 6 * sc, h); ctx.fillStyle = shade(c, shadeK + 0.25); ctx.beginPath(); ctx.moveTo(x - 8 * sc, y0 - h); ctx.lineTo(x + per / 2, y0 - h - 80 * sc); ctx.lineTo(x + per + 2 * sc, y0 - h); ctx.closePath(); ctx.fill();
            for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { ctx.fillStyle = '#3a4a5a'; ctx.fillRect(x + 30 * sc + i * 90 * sc, y0 - h + 50 * sc + j * 110 * sc, 54 * sc, 70 * sc); ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fillRect(x + 32 * sc + i * 90 * sc, y0 - h + 52 * sc + j * 110 * sc, 18 * sc, 66 * sc); }
            if (r() < 0.6) { ctx.fillStyle = col(mix('#5a7a46', '#8aa05a', r()), 0.95); ellipse(ctx, x + per * 0.8, y0 - 50 * sc, 90 * sc, 80 * sc); ctx.fill(); } } };
    band(0.25, hz - 120, 260, 120, 41, 0.75, 0.25);
    band(0.5, hz - 10, 300, 140, 77, 1.0, 0.08);
    // pavement, kerb, a low wall with railings (0.8)
    ctx.fillStyle = '#c0b8ac'; ctx.fillRect(0, hz - 10, W, 70); ctx.fillStyle = '#8a847a'; ctx.fillRect(0, hz + 56, W, 16);
    { const per = 60, off = ((scroll * 0.8) % per + per) % per; ctx.strokeStyle = '#2a2c30'; ctx.lineWidth = 5; for (let x = -off; x < W + per; x += per) { ctx.beginPath(); ctx.moveTo(x, hz - 10); ctx.lineTo(x, hz - 90); ctx.stroke(); } ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, hz - 86); ctx.lineTo(W, hz - 86); ctx.stroke(); }
    // the road (1.0): asphalt, dashed centre line, a soft sheen
    ctx.fillStyle = lg(ctx, 0, hz + 70, 0, H, [[0, '#5e5e66'], [1, '#2c2c34']]); ctx.fillRect(0, hz + 70, W, H - hz);
    { const per = 300, off = ((scroll) % per + per) % per; ctx.fillStyle = 'rgba(245,235,205,0.75)'; for (let x = -off; x < W + per; x += per) { ctx.beginPath(); ctx.moveTo(x, hz + 470); ctx.lineTo(x + 170, hz + 470); ctx.lineTo(x + 178, hz + 492); ctx.lineTo(x - 8, hz + 492); ctx.closePath(); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,240,220,0.06)'; ctx.fillRect(0, hz + 70, W, 200);
}
// the ambulance, side view facing right: body, cab, livery, light bar, wheels that turn with the distance travelled,
// beacons that sweep (and light the road under them), a moving sky reflection on the windows and the body
function st2Ambulance(ctx, x, y, s, t, o = {}) {
    const dist = o.dist || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // beacon pools on the road
    const beacons = [[-470, '#3a6aff', 0], [-120, '#ff3a2a', 1.6], [250, '#3a6aff', 3.1]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [lx, c, ph] of beacons) { const p = Math.max(0, Math.sin(t * 7.5 + ph)); ctx.fillStyle = rg(ctx, lx, 30, 10, 520, [[0, col(c, 0.32 * p)], [1, col(c, 0)]]); ellipse(ctx, lx, 30, 520, 70); ctx.fill(); } ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; ellipse(ctx, -10, 6, 600, 34); ctx.fill();
    // body + cab
    const bodyP = () => { ctx.beginPath(); ctx.roundRect(-540, -520, 720, 440, 20); };
    ctx.fillStyle = ST2_INK; ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = ST2_INK; bodyP(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -520, 0, -80, [[0, '#ffffff'], [0.75, '#eceff0'], [1, '#b8c0c4']]); bodyP(); ctx.fill();
    const cabP = () => { ctx.beginPath(); ctx.moveTo(180, -80); ctx.lineTo(180, -400); ctx.lineTo(340, -400); ctx.quadraticCurveTo(430, -380, 480, -240); ctx.lineTo(520, -220); ctx.quadraticCurveTo(540, -200, 536, -150); ctx.lineTo(530, -80); ctx.closePath(); };
    ctx.lineWidth = 8; ctx.strokeStyle = ST2_INK; cabP(); ctx.stroke(); ctx.fillStyle = lg(ctx, 0, -400, 0, -80, [[0, '#ffffff'], [0.75, '#eceff0'], [1, '#b8c0c4']]); cabP(); ctx.fill();
    // windscreen + side window with the sky sliding across them
    const winP = () => { ctx.beginPath(); ctx.moveTo(206, -380); ctx.lineTo(330, -380); ctx.quadraticCurveTo(400, -360, 442, -250); ctx.lineTo(206, -250); ctx.closePath(); };
    ctx.fillStyle = lg(ctx, 206, -380, 442, -250, [[0, '#2a3a50'], [1, '#4a6078']]); winP(); ctx.fill();
    ctx.save(); winP(); ctx.clip(); const sh = ((dist * 0.6) % 400 + 400) % 400; ctx.fillStyle = 'rgba(255,255,255,0.28)'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(140 + k * 400 - sh + 400, -390); ctx.lineTo(220 + k * 400 - sh + 400, -390); ctx.lineTo(150 + k * 400 - sh + 400, -240); ctx.lineTo(70 + k * 400 - sh + 400, -240); ctx.closePath(); ctx.fill(); }
        // the driver: a dark silhouette
        ctx.fillStyle = 'rgba(14,20,28,0.75)'; ellipse(ctx, 300, -320, 34, 40); ctx.fill(); ctx.fillRect(262, -290, 80, 60); ctx.restore();
    ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; winP(); ctx.stroke();
    // rear windows (frosted), door seams, handles
    for (const wx of [-470, -330]) { ctx.fillStyle = 'rgba(170,190,205,0.85)'; ctx.beginPath(); ctx.roundRect(wx, -470, 110, 120, 10); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(40,50,60,0.45)'; ctx.lineWidth = 4; for (const sx of [-60, 175]) { ctx.beginPath(); ctx.moveTo(sx, -500); ctx.lineTo(sx, -90); ctx.stroke(); }
    // livery: two rows of checks (generic green/yellow), a red stripe, the word
    ctx.save(); bodyP(); ctx.clip(); for (let k = 0; k < 16; k++) { ctx.fillStyle = k % 2 ? '#e8d23a' : '#2e8a4a'; ctx.fillRect(-540 + k * 46, -240, 46, 46); ctx.fillStyle = k % 2 ? '#2e8a4a' : '#e8d23a'; ctx.fillRect(-540 + k * 46, -194, 46, 46); } ctx.restore();
    ctx.save(); cabP(); ctx.clip(); for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#2e8a4a' : '#e8d23a'; ctx.fillRect(180 + k * 46, -240, 46, 46); ctx.fillStyle = k % 2 ? '#e8d23a' : '#2e8a4a'; ctx.fillRect(180 + k * 46, -194, 46, 46); } ctx.restore();
    ctx.fillStyle = '#c8322a'; ctx.fillRect(-540, -270, 1076, 16);
    ctx.fillStyle = '#2a5a8a'; ctx.font = '800 66px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AMBULANCE', -170, -310);
    // a body sheen that slides (the street reflected)
    ctx.save(); bodyP(); ctx.clip(); const sh2 = ((dist * 0.35) % 900 + 900) % 900; ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-900 + sh2, -520, 60, 440); ctx.fillRect(-760 + sh2, -520, 22, 440); ctx.restore();
    // bumper, headlight, mirror
    ctx.fillStyle = '#3a3e44'; ctx.beginPath(); ctx.roundRect(-552, -100, 1100, 36, 10); ctx.fill();
    ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.roundRect(500, -190, 34, 40, 8); ctx.fill(); glow(ctx, 560, -170, 200, '#fff2c0', 0.5);
    ctx.fillStyle = '#2a2e34'; ctx.fillRect(470, -330, 14, 50); ctx.fillRect(478, -336, 30, 40);
    // wheels: tyre, rim, spokes turning with the distance, arch shadow
    for (const wx of [-360, 340]) { ctx.fillStyle = '#1a1c20'; ctx.beginPath(); ctx.arc(wx, -70, 100, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#141416'; ellipse(ctx, wx, -40, 80, 80); ctx.fill(); ctx.fillStyle = lg(ctx, wx - 40, -80, wx + 40, 0, [[0, '#c8ccd2'], [1, '#6a7076']]); ellipse(ctx, wx, -40, 42, 42); ctx.fill();
        const a = dist / 80; ctx.strokeStyle = '#3a3e44'; ctx.lineWidth = 8; for (let k = 0; k < 5; k++) { const b = a + k * TAU / 5; ctx.beginPath(); ctx.moveTo(wx, -40); ctx.lineTo(wx + Math.cos(b) * 38, -40 + Math.sin(b) * 38); ctx.stroke(); }
        if (o.blur) { ctx.strokeStyle = 'rgba(150,155,160,0.35)'; ctx.lineWidth = 10; ellipse(ctx, wx, -40, 30, 30); ctx.stroke(); }
        ctx.fillStyle = '#5a6068'; ellipse(ctx, wx, -40, 10, 10); ctx.fill(); }
    // light bar (beacons sweep: a bright core and a glow that swings)
    for (const [lx, c, ph] of beacons) { const p = 0.5 + 0.5 * Math.sin(t * 7.5 + ph);
        ctx.fillStyle = shade(c, 0.45); ctx.beginPath(); ctx.roundRect(lx - 44, -556, 88, 36, 9); ctx.fill(); ctx.fillStyle = col(c, 0.45 + 0.55 * p); ctx.beginPath(); ctx.roundRect(lx - 38, -552, 76, 26, 7); ctx.fill();
        glow(ctx, lx, -540, 200 + 160 * p, c, 0.55 * p); }
    ctx.restore();
}
