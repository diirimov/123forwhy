// ============================================================================
// ALZHEIMER'S final · the sets of the full film (after the approved opening).
//   azKitchen   ONE kitchen in two eras: o.era 0 = the early 1980s (honey oak, sunflower wallpaper, red gingham, low
//               morning sun), 1 = today (the same room repainted cold grey, plain blinds, overcast light, sticky notes).
//               The clock, the tear-off calendar, the kettle, the radio and the window never move.
//   inserts     the clock face, the tear-off calendar, the kettle on the hob, the open fridge (the keys), sticky notes
//   azHall      the hallway at night (doors, family photos, a runner, moonlight; distortions are parameters)
//   azAlbum     the photo album on the sofa: pages, corner mounts, photographs that can live
// World units are the frame's (1080 x 1920) at camera z = 1.
// ============================================================================
'use strict';
const AZK = { winX: 742, winY: 600, winW: 400, winH: 470, counterY: 1090, floorY: 1560, clock: [210, 330, 74], cal: [150, 760], radio: [300, 1050] };
const AZ_KCOL = {
    past: { wall: '#ecd2a2', wall2: '#e2bf86', paper: '#d8963e', paperB: '#f6e6c0', cab: '#b47a3e', cabD: '#7a4a1e', cabL: '#d8a868', tile: '#e2a04a', tile2: '#c8743a', tileL: '#f2c070', counter: '#efe0bc', cur: '#c8423a', curL: '#f4e6d6', floorA: '#8a5a32', floorB: '#e6d2aa', sky: ['#fff0c8', '#ffd690', '#e8c070'], lightC: '#ffd8a0' },
    now:  { wall: '#c6ccd0', wall2: '#b4bcc2', paper: '#b4bcc2', paperB: '#c6ccd0', cab: '#e2e4e2', cabD: '#a4aaac', cabL: '#f4f6f4', tile: '#c4c4bc', tile2: '#aeb0aa', tileL: '#d8d8d2', counter: '#d4d4d0', cur: '#8e9aa6', curL: '#c4ccd4', floorA: '#6c7076', floorB: '#a6aaae', sky: ['#e8eef2', '#d0d8de', '#b8c0c6'], lightC: '#e4ecf4' } };
function azKC(u) { const A = AZ_KCOL.past, B = AZ_KCOL.now, o = {}; for (const k in A) o[k] = Array.isArray(A[k]) ? A[k].map((c, i) => ttHex(mix(c, B[k][i], u))) : ttHex(mix(A[k], B[k], u)); return o; }

// a wall clock: cream face, numerals, hands at h:m (o.m may be fractional; o.jump animates the minute hand ticking)
function azClock(ctx, x, y, r, h, m, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,14,10,0.35)'; ctx.filter = `blur(${Math.max(2, r * 0.08)}px)`; ctx.beginPath(); ctx.arc(r * 0.08, r * 0.12, r * 1.08, 0, TAU); ctx.fill(); ctx.filter = 'none';
    ctx.fillStyle = lg(ctx, -r, -r, r, r, [[0, o.rimL || '#e8d6b0'], [0.5, o.rim || '#a8763a'], [1, '#5a3a18']]); ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, 2, r * 1.1, [[0, '#fffaf0'], [0.8, '#f2e8d4'], [1, '#d8c8a8']]); ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2a1c'; for (let k = 0; k < 60; k++) { const a = k * TAU / 60, big = k % 5 === 0; ctx.lineWidth = big ? r * 0.035 : r * 0.015; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * (big ? 0.78 : 0.86), Math.sin(a) * r * (big ? 0.78 : 0.86)); ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); ctx.stroke(); }
    if (r > 50) { ctx.fillStyle = '#2a1e14'; ctx.font = `600 ${Math.round(r * 0.2)}px Cinzel`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let k = 1; k <= 12; k++) { const a = k * TAU / 12 - Math.PI / 2; ctx.fillText(['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][k - 1], Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); } }
    const ma = m / 60 * TAU - Math.PI / 2, ha = ((h % 12) + m / 60) / 12 * TAU - Math.PI / 2;
    const hand = (a, L, w, c) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-L * 0.18, -w); ctx.lineTo(L * 0.86, -w * 0.5); ctx.lineTo(L, 0); ctx.lineTo(L * 0.86, w * 0.5); ctx.lineTo(-L * 0.18, w); ctx.closePath(); ctx.fill(); ctx.restore(); };
    ctx.save(); ctx.translate(r * 0.03, r * 0.04); ctx.globalAlpha = 0.25; hand(ha, r * 0.5, r * 0.05, '#000'); hand(ma, r * 0.78, r * 0.035, '#000'); ctx.restore();
    hand(ha, r * 0.5, r * 0.05, '#1e1610'); hand(ma, r * 0.78, r * 0.035, '#1e1610');
    if (o.sec != null) { const sa = o.sec / 60 * TAU - Math.PI / 2; ctx.strokeStyle = '#a8302a'; ctx.lineWidth = r * 0.012; ctx.beginPath(); ctx.moveTo(-Math.cos(sa) * r * 0.15, -Math.sin(sa) * r * 0.15); ctx.lineTo(Math.cos(sa) * r * 0.86, Math.sin(sa) * r * 0.86); ctx.stroke(); }
    ctx.fillStyle = '#b8923a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, TAU); ctx.fill();
    // the glass: a soft reflection
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, -r, -r, r * 0.2, r * 0.2, [[0, 'rgba(255,255,255,0.22)'], [0.5, 'rgba(255,255,255,0.05)'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.fill();
    ctx.restore();
}
// a tear-off day calendar: a card back with a small picture, the day block (DAY / date / MONTH)
function azCalendar(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(20,14,10,0.3)'; ctx.filter = 'blur(6px)'; ctx.fillRect(-58, -66, 128, 196); ctx.filter = 'none';
    ctx.fillStyle = o.back || '#7a3a2a'; ctx.beginPath(); ctx.roundRect(-62, -78, 124, 196, 6); ctx.fill();
    ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(0, -66, 5, 0, TAU); ctx.fill();
    // the pad: a stack of pages (edges), the top page
    for (let k = 4; k >= 0; k--) { ctx.fillStyle = k ? '#e8e2d4' : '#fbf8f0'; ctx.fillRect(-50, -40 + k * 1.6, 100, 140); }
    ctx.fillStyle = '#b8302a'; ctx.fillRect(-50, -40, 100, 26);
    ctx.fillStyle = '#fff'; ctx.font = '800 15px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.day || 'TUESDAY', 0, -27);
    ctx.fillStyle = '#1e1a18'; ctx.font = '800 64px Inter'; ctx.fillText(o.date || '14', 0, 26);
    ctx.fillStyle = '#6a625a'; ctx.font = '700 14px Inter'; ctx.fillText(o.month || 'MARCH', 0, 76);
    if (o.peel) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.moveTo(50, 100); ctx.lineTo(50 - 30 * o.peel, 100); ctx.lineTo(50, 100 - 30 * o.peel); ctx.fill(); }
    ctx.restore();
}
// an enamel kettle (o.col), on the hob; o.steam 0..1 (left on: a plume), o.glow (the ring under it)
function azKettle(ctx, x, y, s, t, o = {}) {
    const c = o.col || '#d0602e', cd = ttHex(mix(c, '#000000', 0.45)), cl = ttHex(mix(c, '#ffffff', 0.4));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.glow) { ctx.fillStyle = rg(ctx, 0, 6, 10, 150, [[0, `rgba(255,90,40,${0.55 * o.glow})`], [1, 'rgba(255,90,40,0)']]); ctx.beginPath(); ctx.ellipse(0, 6, 150, 34, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(6, 4, 108, 18, 0, 0, TAU); ctx.fill();
    // the spout, the body, the lid, the handle
    ctx.fillStyle = lg(ctx, 60, -90, 160, -40, [[0, cd], [0.5, c], [1, cd]]); ctx.beginPath(); ctx.moveTo(70, -60); ctx.quadraticCurveTo(120, -70, 150, -128); ctx.lineTo(162, -122); ctx.quadraticCurveTo(140, -50, 80, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, cd], [0.3, c], [0.55, cl], [0.7, c], [1, cd]]); ctx.beginPath(); ctx.moveTo(-96, 0); ctx.bezierCurveTo(-112, -80, -70, -140, 0, -140); ctx.bezierCurveTo(70, -140, 112, -80, 96, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-36, -92, 12, 30, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, cd], [0.5, cl], [1, cd]]); ctx.beginPath(); ctx.ellipse(0, -138, 44, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -152, 12, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a1e16'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-56, -126); ctx.bezierCurveTo(-50, -210, 50, -210, 56, -126); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(-96, -10, 192, 5);
    // steam: a plume from the spout, curling up
    if (o.steam) for (let k = 0; k < 14; k++) { const ph = (t * 0.9 + k / 14) % 1, px = 160 + 40 * ph + 30 * Math.sin(t * 2 + k * 1.7) * ph, py = -130 - 320 * ph, r = 16 + 60 * ph;
        ctx.fillStyle = `rgba(245,245,245,${0.32 * o.steam * Math.sin(Math.PI * ph)})`; ctx.filter = 'blur(10px)'; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.filter = 'none'; }
    ctx.restore();
}
// a sticky note (yellow / pink / blue), handwritten (Inter as a stand-in, slightly rotated), lifting at the corner
function azSticky(ctx, x, y, s, text, o = {}) {
    const c = o.col || '#f6e27a';
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(30,20,10,0.28)'; ctx.filter = 'blur(5px)'; ctx.fillRect(-56, -50, 118, 112); ctx.filter = 'none';
    ctx.fillStyle = lg(ctx, 0, -60, 0, 60, [[0, ttHex(mix(c, '#000000', 0.08))], [0.25, c], [1, ttHex(mix(c, '#ffffff', 0.15))]]); ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, -60); ctx.lineTo(60, 44); ctx.quadraticCurveTo(52, 58, 36, 60); ctx.lineTo(-60, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.moveTo(60, 44); ctx.quadraticCurveTo(46, 46, 36, 60); ctx.quadraticCurveTo(52, 58, 60, 44); ctx.fill();
    ctx.fillStyle = '#2a2a6a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const L = text.split('\n'); ctx.font = `700 ${o.fs || 22}px Inter`;
    L.forEach((ln, i) => { ctx.save(); ctx.translate(0, (i - (L.length - 1) / 2) * (o.fs || 22) * 1.25); ctx.rotate(-0.04 + 0.03 * i); ctx.fillText(ln, 0, 0); ctx.restore(); });
    ctx.restore();
}
// ---------------------------------------------------------------- the kitchen
function azKitchen(ctx, t, o = {}) {
    const u = o.era ?? 0, C = azKC(u), K = AZK, wx = K.winX, wy = K.winY, ww = K.winW, wh = K.winH, cy = K.counterY;
    // wall and wallpaper (sunflower stripes in the past; under paint today: a faint ghost of them)
    ctx.fillStyle = lg(ctx, 0, -200, 0, cy, [[0, C.wall2], [1, C.wall]]); ctx.fillRect(-900, -600, W + 1800, cy + 700);
    ctx.save(); ctx.globalAlpha = lerp(0.55, 0.06, u);
    for (let x = -900; x < W + 900; x += 96) { ctx.fillStyle = C.paper; ctx.fillRect(x, -600, 10, cy + 700); ctx.fillRect(x + 22, -600, 4, cy + 700);
        for (let y = -560; y < cy; y += 120) { const yy = y + ((x / 96) % 2) * 60; ctx.fillStyle = C.paper; for (let p = 0; p < 6; p++) { const a = p * TAU / 6; ctx.beginPath(); ctx.ellipse(x + 60 + Math.cos(a) * 9, yy + Math.sin(a) * 9, 8, 4, a, 0, TAU); ctx.fill(); } ctx.fillStyle = C.cabD; ctx.beginPath(); ctx.arc(x + 60, yy, 4.5, 0, TAU); ctx.fill(); } }
    ctx.restore();
    ctx.fillStyle = rg(ctx, wx, wy, 60, 1100, [[0, col(C.lightC, lerp(0.55, 0.3, u))], [0.5, col(C.lightC, 0.14)], [1, col(C.lightC, 0)]]); ctx.fillRect(-900, -600, W + 1800, cy + 700);
    ttGrime(ctx, -900, -600, W + 1800, cy + 700, 0.1, 9, 1.4);
    // the window: sky and garden (sunny then; overcast now), the glazing bars, the sill
    ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, wy - wh / 2, 0, wy + wh / 2, [[0, C.sky[0]], [0.55, C.sky[1]], [1, C.sky[2]]]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    const r = rngFrom(41); for (let k = 0; k < 40; k++) { const px = wx - ww / 2 + r() * ww, py = wy + 40 + r() * wh * 0.5, rr = 24 + r() * 46; ctx.fillStyle = col(ttHex(mix(mix('#7c8a52', '#d8c88a', r() * 0.7), mix('#6a7670', '#9aa4a0', r()), u)), 0.7); ctx.beginPath(); ctx.arc(px + Math.sin(t * 0.7 + k) * 2, py, rr, 0, TAU); ctx.fill(); }
    if (u < 0.99) { glow(ctx, wx + 110, wy - 150, 320, '#fff2d0', 0.9 * (1 - u)); glow(ctx, wx + 110, wy - 150, 110, '#ffffff', 0.8 * (1 - u)); }
    ctx.restore();
    ctx.strokeStyle = ttHex(mix('#f4ead6', '#e8ecee', u)); ctx.lineWidth = 22; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy - 30); ctx.lineTo(wx + ww / 2, wy - 30); ctx.stroke();
    stRect(ctx, wx - ww / 2 - 30, wy + wh / 2 + 6, ww + 60, 22, ttHex(mix('#e8dcc0', '#dcdedc', u)), 3);
    // curtains: red gingham cafe curtains (past) / a plain grey blind half down (now)
    if (u < 0.999) { ctx.save(); ctx.globalAlpha = 1 - u;
        for (const sd of [-1, 1]) { const x0 = wx + sd * (ww / 2 + 10); ctx.save(); ctx.beginPath(); ctx.moveTo(x0 - sd * 120, wy - wh / 2 - 40); ctx.lineTo(x0 + sd * 60, wy - wh / 2 - 40); ctx.quadraticCurveTo(x0 + sd * 70, wy, x0 + sd * 80 + Math.sin(t * 0.6 + sd) * 4, wy + wh / 2 + 30); ctx.lineTo(x0 - sd * 70, wy + wh / 2 + 30); ctx.quadraticCurveTo(x0 - sd * 40, wy + 40, x0 - sd * 120, wy - wh / 2 - 40); ctx.closePath(); ctx.clip();
            ctx.fillStyle = C.curL; ctx.fillRect(x0 - 200, wy - wh, 400, wh * 2); ctx.fillStyle = col(C.cur, 0.55); for (let k = -10; k < 10; k++) { ctx.fillRect(x0 + k * 22, wy - wh, 11, wh * 2); ctx.fillRect(x0 - 200, wy - wh / 2 + k * 22 + 400, 400, 11); }
            ctx.fillStyle = lg(ctx, x0 - 120, 0, x0 + 120, 0, [[0, 'rgba(60,20,10,0.25)'], [0.5, 'rgba(255,240,220,0.15)'], [1, 'rgba(60,20,10,0.25)']]); ctx.fillRect(x0 - 200, wy - wh, 400, wh * 2); ctx.restore(); }
        ctx.restore(); }
    if (u > 0.001) { ctx.save(); ctx.globalAlpha = u; ctx.fillStyle = lg(ctx, 0, wy - wh / 2, 0, wy - 20, [[0, '#9aa4ae'], [1, '#b8c0c8']]); ctx.fillRect(wx - ww / 2 - 14, wy - wh / 2 - 20, ww + 28, wh * 0.42);
        ctx.strokeStyle = 'rgba(70,80,90,0.25)'; ctx.lineWidth = 2; for (let y = wy - wh / 2; y < wy - wh / 2 + wh * 0.42; y += 16) { ctx.beginPath(); ctx.moveTo(wx - ww / 2 - 14, y); ctx.lineTo(wx + ww / 2 + 14, y); ctx.stroke(); } ctx.restore(); }
    // upper cabinets (left), an open shelf (right of the window)
    for (let k = 0; k < 3; k++) { const x = -330 + k * 200; stRect(ctx, x, 120, 190, 420, C.cabD, 6); stRect(ctx, x + 10, 130, 170, 400, C.cab, 4);
        ctx.fillStyle = lg(ctx, x + 10, 0, x + 180, 0, [[0, col(C.cabL, 0.35)], [0.5, col(C.cabL, 0)], [1, col(C.cabD, 0.25)]]); ctx.fillRect(x + 10, 130, 170, 400);
        ctx.strokeStyle = col(C.cabD, 0.7); ctx.lineWidth = 3; ctx.strokeRect(x + 30, 150, 130, 360); stRect(ctx, x + 150, 470, 10, 34, '#c8a050', 3); }
    stRect(ctx, -340, 540, 640, 16, C.cabD, 2); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-340, 556, 640, 40);
    // the clock on the wall between the cabinets and the window; the calendar below it
    const [ckx, cky, ckr] = K.clock; if (o.clock !== false) azClock(ctx, ckx + 330, cky, ckr, o.h ?? 9, o.m ?? 5, { rim: u > 0.5 ? '#8a9096' : '#a8763a', rimL: u > 0.5 ? '#e8ecee' : '#e8d6b0' });
    if (o.cal !== false) azCalendar(ctx, 540, 760, 0.9, Object.assign({ back: u > 0.5 ? '#3a4a5a' : '#7a3a2a' }, o.calO || {}));
    // tiled splashback, the counter, the base cabinets, the floor
    ctx.save(); ctx.beginPath(); ctx.rect(-900, cy - 230, W + 1800, 230); ctx.clip(); ctx.fillStyle = C.tile; ctx.fillRect(-900, cy - 230, W + 1800, 230);
    for (let y = cy - 230, j = 0; y < cy; y += 46, j++) for (let x = -900, i = 0; x < W + 900; x += 46, i++) { ctx.fillStyle = (i + j) % 3 === 0 ? C.tile2 : (i + j) % 3 === 1 ? C.tile : C.tileL; ctx.fillRect(x + 2, y + 2, 42, 42); if ((i + j) % 4 === 0 && u < 0.6) { ctx.fillStyle = col(C.paperB, 0.6 * (1 - u)); ctx.beginPath(); ctx.arc(x + 23, y + 23, 9, 0, TAU); ctx.fill(); } }
    ctx.restore();
    stRect(ctx, -900, cy, W + 1800, 36, C.counter); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-900, cy + 36, W + 1800, 16);
    ctx.fillStyle = lg(ctx, 0, cy, 0, K.floorY, [[0, C.cab], [1, C.cabD]]); ctx.fillRect(-900, cy + 52, W + 1800, K.floorY - cy - 52);
    for (let k = 0; k < 9; k++) { const x = -860 + k * 300; ctx.strokeStyle = col(C.cabD, 0.8); ctx.lineWidth = 3; ctx.strokeRect(x, cy + 80, 270, K.floorY - cy - 110); stRect(ctx, x + 110, cy + 104, 50, 9, '#c8a050', 3); }
    ctx.save(); ctx.beginPath(); ctx.rect(-900, K.floorY, W + 1800, 900); ctx.clip();
    for (let j = 0; j < 12; j++) for (let i = -12; i < 24; i++) { const y0 = K.floorY + Math.pow(j / 12, 1.6) * 520, y1 = K.floorY + Math.pow((j + 1) / 12, 1.6) * 520, sx = (y) => 1 + (y - K.floorY) / 400;
        ctx.fillStyle = (i + j) % 2 ? C.floorA : C.floorB; ctx.beginPath(); ctx.moveTo(540 + (i * 90 - 540) * sx(y0), y0); ctx.lineTo(540 + ((i + 1) * 90 - 540) * sx(y0), y0); ctx.lineTo(540 + ((i + 1) * 90 - 540) * sx(y1), y1); ctx.lineTo(540 + (i * 90 - 540) * sx(y1), y1); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, K.floorY, 0, K.floorY + 500, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0.05)']]); ctx.fillRect(-900, K.floorY, W + 1800, 600);
    ctx.restore();
    // on the counter: the radio (left), the kettle on the hob (right), a fruit bowl, the music box (the past only)
    const rx = K.radio[0], ry = K.radio[1]; stRect(ctx, rx - 90, ry - 92, 180, 96, ttHex(mix('#8a5a30', '#6a6e72', u)), 10); stRect(ctx, rx - 80, ry - 82, 90, 76, ttHex(mix('#d8c8a0', '#bcc0c2', u)), 6);
    ctx.strokeStyle = 'rgba(40,30,20,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(rx - 76, ry - 74 + k * 10); ctx.lineTo(rx + 6, ry - 74 + k * 10); ctx.stroke(); }
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(rx + 46, ry - 56, 14, 0, TAU); ctx.arc(rx + 46, ry - 22, 10, 0, TAU); ctx.fill();
    if (o.kettle !== false) azKettle(ctx, 960, cy + 4, 0.8, t, { col: u > 0.5 ? '#6a8aa0' : '#d0602e', steam: o.steam || 0, glow: o.hob || 0 });
    if (u < 0.5 && o.box !== false) azMusicBox(ctx, 520, cy + 8, 0.42, t, { lid: 0, spin: 0 });
    // the sticky notes (today): on the cabinets and the window frame
    if (u > 0.5 && o.notes !== false) { const a = (u - 0.5) * 2;
        ctx.save(); ctx.globalAlpha = a; azSticky(ctx, -110, 260, 0.9, 'KEYS\n→ HOOK', { rot: -0.06 }); azSticky(ctx, 70, 330, 0.9, 'KETTLE\nOFF!', { rot: 0.05, col: '#f7b6c2' }); azSticky(ctx, 250, 230, 0.85, 'DOCTOR\nTUE 10:00', { rot: -0.03, col: '#bfe0f2', fs: 19 });
        azSticky(ctx, wx - ww / 2 - 4, wy + 120, 0.8, 'GLASSES?', { rot: 0.08, fs: 20 }); azSticky(ctx, -250, 680, 0.8, 'LUNCH\n12:30', { rot: -0.05 }); ctx.restore(); }
}
