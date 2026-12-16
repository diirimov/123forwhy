'use strict';
// ============================================================================
// PTSD: WHAT IT FEELS LIKE · the birthday dining room (evening, practicals + candle light).
//   ptRoomBack(ctx, t, o)        everything behind the seated leads (wall, window, sideboard, banner, balloons, guests)
//   ptBalloonPop(ctx, t, tPop,o) the red balloon bursting (drawn over the scene)
//   ptTable(ctx, t, o)           the table in front of the leads (cloth, cake, plates, glasses...)
//   ptCake(ctx, x, y, s, t, o)   the cake alone (x, y = centre of the stand's foot)
//   ptRoomFg(ctx, t, o)          out-of-focus foreground at the frame edges
//   ptConfetti(ctx, t, o)        slow ambient confetti and dust motes
//   ptRoomLights(cam, o)         practical lights for bd2Light (screen px)
// World units = screen px at camera zoom 1. Every frame is a pure function of t. Static parts are painted once
// into private canvases (pooled() clears on every call, so it is only used for per-frame scratch buffers).
// ============================================================================
const PT_RED = { x: 250, y: 520, r: 105 };                 // THE red balloon (rest position, world units)
const PT_RED_COL = '#e2231a';
const PT_RED_ANCHOR = { x: 246, y: 806 };                  // its string is tied to the bow of the top present
const PT_ROOM_LAMP = { x: 440, y: 768 };                   // the table lamp's shade (centre)
const PT_ROOM_WINDOW = { x: 730, y: 595, w: 290, h: 590 };
const PT_ROOM_SCONCE = { x: 1045, y: 505 };                // the hall light seen through the doorway
const PT_ROOM_GUESTS = [                                   // eye-line positions of the background guests
    { id: 'gran', x: 36, eye: 612, s: 0.33 }, { id: 'man', x: 868, eye: 522, s: 0.345 },
    { id: 'woman', x: 672, eye: 566, s: 0.33 }, { id: 'boy', x: 770, eye: 822, s: 0.29 }];
const PT_ROOM_BALLOONS = [                                  // the other balloons: [x, y, r, colour, anchorX, anchorY]
    [-10, 345, 72, '#e9b33c', -36, 1040], [-98, 432, 84, '#3b7dbd', -36, 1040], [-44, 528, 64, '#b99ad8', -36, 1040],
    [1004, 388, 84, '#2f9a94', 962, 1060], [922, 468, 74, '#edb53a', 962, 1060], [1012, 548, 66, '#f1e1c4', 962, 1060],
    [1190, 150, 80, '#e9b33c', 1230, 1040], [1300, 232, 86, '#3b7dbd', 1230, 1040], [1392, 120, 70, '#b99ad8', 1230, 1040],
    [-300, 96, 78, '#2f9a94', -300, 252]];
const PT_ROOM_PARTY = ['#e9b33c', '#2f9a94', '#f1e1c4', '#e58a3c', '#b99ad8', '#3b7dbd'];   // party colours (no red)
const PT_ROOM_ST = { w: 1, cache: {} };
// ---------------------------------------------------------------- colour: warm (1) -> drained cold grey-blue (0)
function ptRoomC(c, a = 1) {
    const v = typeof c === 'string' ? hex2rgb(c) : c, w = PT_ROOM_ST.w;
    if (w >= 0.999) return rgba(v, a);
    const l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2], k = 1 - w;
    return rgba([Math.round(lerp(v[0], l * 0.74, k)), Math.round(lerp(v[1], l * 0.86, k)), Math.round(lerp(v[2], Math.min(255, l * 1.0 + 8), k))], a);
}
function ptRoomSh(c, k, a = 1) { return ptRoomC(mix(c, '#000000', k), a); }
function ptRoomTi(c, k, a = 1) { return ptRoomC(mix(c, '#ffffff', k), a); }
function ptRoomLg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const s of stops) g.addColorStop(s[0], s[1]); return g; }
function ptRoomRr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
function ptRoomSoftEll(ctx, x, y, rx, ry, c, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col(c, a)); g.addColorStop(0.55, col(c, a * 0.55)); g.addColorStop(1, col(c, 0)); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); }
// ---------------------------------------------------------------- a balloon (egg-shaped body, highlights, knot)
function ptRoomBalloonPath(ctx, x, y, r) {
    const ry = r * 1.17; ctx.beginPath(); ctx.moveTo(x, y - ry);
    ctx.bezierCurveTo(x + r * 1.36, y - ry, x + r * 1.2, y + ry * 0.42, x, y + ry);
    ctx.bezierCurveTo(x - r * 1.2, y + ry * 0.42, x - r * 1.36, y - ry, x, y - ry); ctx.closePath();
}
function ptRoomBalloon(ctx, x, y, r, c, o = {}) {
    const ry = r * 1.17, lx = o.lx ?? -1;      // lx: side the key light comes from
    // the knot (behind the body)
    ctx.fillStyle = ptRoomSh(c, 0.35); ctx.beginPath(); ctx.moveTo(x - r * 0.05, y + ry - 2); ctx.lineTo(x - r * 0.11, y + ry + r * 0.13); ctx.lineTo(x + r * 0.11, y + ry + r * 0.13); ctx.lineTo(x + r * 0.05, y + ry - 2); ctx.closePath(); ctx.fill();
    ptRoomBalloonPath(ctx, x, y, r);
    const g = ctx.createRadialGradient(x + lx * r * 0.36, y - r * 0.46, r * 0.05, x + lx * r * 0.1, y - r * 0.1, r * 1.45);
    g.addColorStop(0, ptRoomTi(c, 0.42)); g.addColorStop(0.3, ptRoomC(c)); g.addColorStop(0.72, ptRoomSh(c, 0.34)); g.addColorStop(1, ptRoomSh(c, 0.62));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ptRoomBalloonPath(ctx, x, y, r); ctx.clip();
    // light coming through the far side of the rubber, and a soft bounce from below
    ctx.strokeStyle = ptRoomTi(c, 0.3, 0.5); ctx.lineWidth = r * 0.13; ctx.beginPath(); ctx.ellipse(x, y, r * 0.93, ry * 0.94, 0, lx > 0 ? 2.0 : -0.5, lx > 0 ? 3.6 : 1.1); ctx.stroke();
    ptRoomSoftEll(ctx, x - lx * r * 0.1, y + ry * 0.86, r * 0.6, r * 0.3, '#ffd9a0', 0.22 * PT_ROOM_ST.w);
    // highlights: the lamp (large, soft) and the window (small, cool)
    ctx.fillStyle = 'rgba(255,255,255,0.62)'; ctx.beginPath(); ctx.ellipse(x + lx * r * 0.44, y - ry * 0.5, r * 0.1, r * 0.25, lx * 0.55, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(x + lx * r * 0.6, y - ry * 0.16, r * 0.045, r * 0.1, lx * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(170,200,255,0.26)'; ptRoomRr(ctx, x - lx * r * 0.52, y + ry * 0.1, r * 0.14, r * 0.2, r * 0.04); ctx.fill();
    ctx.restore();
    ptRoomBalloonPath(ctx, x, y, r); ctx.strokeStyle = ptRoomSh(c, 0.7, 0.85); ctx.lineWidth = Math.max(1.6, r * 0.028); ctx.stroke();
}
function ptRoomSway(t, i, k = 1) { return [k * (7 * Math.sin(t * 0.83 + i * 2.3) + 3.5 * Math.sin(t * 1.71 + i * 4.1)), k * (3.2 * Math.sin(t * 1.07 + i * 1.7))]; }
function ptRoomString(ctx, x0, y0, x1, y1, bow, c = '#e8dcc6', lw = 2.2) {
    ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + bow, lerp(y0, y1, 0.35), x1 - bow * 0.6, lerp(y0, y1, 0.7), x1, y1); ctx.stroke();
}
// ---------------------------------------------------------------- a framed family photograph
function ptRoomPhoto(ctx, x, y, w, h, seed, o = {}) {
    const r = rngFrom(seed), fc = o.frame || ['#3a2414', '#6a4a26', '#1e1612', '#8a6a34'][seed % 4], m = Math.min(w, h) * 0.11;
    // shadow on the wall (the lamp is to one side)
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(20,8,2,0.5)'; ctx.fillRect(x + (o.sx ?? 9), y + 12, w, h); ctx.restore();
    ctx.fillStyle = ptRoomLg(ctx, x, y, x + w, y + h, [[0, tint(fc, 0.22)], [0.5, col(fc)], [1, shade(fc, 0.4)]]); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = shade(fc, 0.6); ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = '#e6d8be'; ctx.fillRect(x + m, y + m, w - 2 * m, h - 2 * m);
    const px = x + m * 1.9, py = y + m * 1.9, pw = w - m * 3.8, ph = h - m * 3.8;
    ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    const bg = [['#8aa6b8', '#c8b48a'], ['#b89a6a', '#6a5a3e'], ['#7a8a6a', '#c8c09a'], ['#a8b4c0', '#6a7a86']][seed % 4];
    ctx.fillStyle = ptRoomLg(ctx, 0, py, 0, py + ph, [[0, bg[0]], [1, bg[1]]]); ctx.fillRect(px, py, pw, ph);
    if (o.kind === 'land') { ctx.fillStyle = '#5a6a4a'; ctx.beginPath(); ctx.moveTo(px, py + ph * 0.7); ctx.quadraticCurveTo(px + pw * 0.3, py + ph * 0.35, px + pw * 0.6, py + ph * 0.62); ctx.quadraticCurveTo(px + pw * 0.8, py + ph * 0.45, px + pw, py + ph * 0.6); ctx.lineTo(px + pw, py + ph); ctx.lineTo(px, py + ph); ctx.fill(); ctx.fillStyle = '#f4e6c0'; ellipse(ctx, px + pw * 0.75, py + ph * 0.24, ph * 0.09, ph * 0.09); ctx.fill(); }
    const n = o.n || 1 + Math.floor(r() * 3), skins = ['#e2b394', '#d9a888', '#b07a58', '#efc4a8'], cl = ['#3a4a66', '#c08a2c', '#7e9480', '#f1e4cc', '#5a3a4a', '#2f7f7a'], hr = ['#2a1a14', '#5a3222', '#cfcac4', '#8a4a2a', '#1a120e'];
    for (let i = 0; i < n; i++) {
        const kid = n > 1 && i === n - 1 && r() < 0.8, u = n === 1 ? 0.5 : 0.24 + 0.52 * i / (n - 1), hs = pw * (n === 1 ? 0.2 : 0.14) * (kid ? 0.78 : 1), hx = px + pw * u, hy = py + ph * (kid ? 0.6 : 0.4 + 0.06 * r());
        ctx.fillStyle = cl[Math.floor(r() * cl.length)]; ctx.beginPath(); ctx.moveTo(hx - hs * 2.0, py + ph + 4); ctx.quadraticCurveTo(hx - hs * 1.9, hy + hs * 1.5, hx, hy + hs * 1.15); ctx.quadraticCurveTo(hx + hs * 1.9, hy + hs * 1.5, hx + hs * 2.0, py + ph + 4); ctx.fill();
        const hc = hr[Math.floor(r() * hr.length)], long = r() < 0.5;
        ctx.fillStyle = hc; if (long) { ptRoomRr(ctx, hx - hs * 1.15, hy - hs * 0.9, hs * 2.3, hs * 2.6, hs * 0.9); ctx.fill(); }
        ctx.fillStyle = skins[Math.floor(r() * skins.length)]; ctx.fillRect(hx - hs * 0.3, hy + hs * 0.6, hs * 0.6, hs * 0.8); ellipse(ctx, hx, hy, hs * 0.86, hs); ctx.fill();
        ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(hx, hy - hs * 0.28, hs * 0.94, hs * 0.86, 0, Math.PI * 0.98, TAU * 1.01); ctx.fill();
        ctx.fillStyle = 'rgba(40,20,14,0.75)'; ellipse(ctx, hx - hs * 0.32, hy + hs * 0.08, hs * 0.08, hs * 0.1); ctx.fill(); ellipse(ctx, hx + hs * 0.32, hy + hs * 0.08, hs * 0.08, hs * 0.1); ctx.fill();
        ctx.strokeStyle = 'rgba(120,50,40,0.8)'; ctx.lineWidth = Math.max(1, hs * 0.09); ctx.beginPath(); ctx.arc(hx, hy + hs * 0.32, hs * 0.3, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90,50,20,0.22)'; ctx.fillRect(px, py, pw, ph);       // old print warmth
    ctx.restore();
    // glass: a diagonal reflection
    ctx.save(); ctx.beginPath(); ctx.rect(x + m, y + m, w - 2 * m, h - 2 * m); ctx.clip(); ctx.fillStyle = 'rgba(255,240,210,0.13)'; ctx.beginPath(); ctx.moveTo(x + w * 0.1, y + h); ctx.lineTo(x + w * 0.55, y); ctx.lineTo(x + w * 0.8, y); ctx.lineTo(x + w * 0.35, y + h); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 2, y + h - 2); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x + w - 2, y + 2); ctx.stroke();
}
// ---------------------------------------------------------------- a wrapped present, front view (base centre x, base y)
function ptRoomGift(ctx, x, y, w, h, c, rib, o = {}) {
    const C = ptRoomC, top = o.top ?? 9;
    ctx.fillStyle = ptRoomLg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, ptRoomSh(c, 0.3)], [0.35, C(c)], [0.7, ptRoomTi(c, 0.08)], [1, ptRoomSh(c, 0.42)]]); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.clip();
    if (o.pat === 'dots') { ctx.fillStyle = ptRoomTi(c, 0.5, 0.55); for (let j = 0; j < h / 18 + 1; j++) for (let i = 0; i < w / 18 + 1; i++) { ellipse(ctx, x - w / 2 + 8 + i * 18 + (j % 2) * 9, y - h + 8 + j * 18, 3, 3); ctx.fill(); } }
    else if (o.pat === 'stripes') { ctx.strokeStyle = ptRoomTi(c, 0.55, 0.5); ctx.lineWidth = 6; for (let i = -h; i < w + h; i += 20) { ctx.beginPath(); ctx.moveTo(x - w / 2 + i, y); ctx.lineTo(x - w / 2 + i + h, y - h); ctx.stroke(); } }
    else if (o.pat === 'stars') { ctx.fillStyle = ptRoomTi(c, 0.6, 0.6); const r = rngFrom(w * 7 + h); for (let i = 0; i < w * h / 900; i++) { const sx = x - w / 2 + r() * w, sy = y - h + r() * h; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, rr = k % 2 ? 2 : 5.5; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill(); } }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - w / 2, y - 12, w, 12);
    ctx.restore();
    // the lid's top face (seen slightly from above) and the ribbon
    ctx.fillStyle = ptRoomTi(c, 0.2); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w / 2 + top * 1.2, y - h - top); ctx.lineTo(x + w / 2 - top * 1.2, y - h - top); ctx.lineTo(x + w / 2, y - h); ctx.fill();
    const rw = Math.max(9, w * 0.13);
    ctx.fillStyle = ptRoomLg(ctx, x - rw / 2, 0, x + rw / 2, 0, [[0, ptRoomSh(rib, 0.25)], [0.5, ptRoomTi(rib, 0.25)], [1, ptRoomSh(rib, 0.3)]]); ctx.fillRect(x - rw / 2, y - h, rw, h);
    ctx.beginPath(); ctx.moveTo(x - rw / 2, y - h); ctx.lineTo(x - rw * 0.38, y - h - top); ctx.lineTo(x + rw * 0.38, y - h - top); ctx.lineTo(x + rw / 2, y - h); ctx.fill();
    if (o.band !== false) { ctx.fillStyle = ptRoomSh(rib, 0.12, 0.95); ctx.fillRect(x - w / 2, y - h * 0.56, w, rw * 0.8); }
    ctx.strokeStyle = ptRoomSh(c, 0.72, 0.8); ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h, w, h);
    if (o.bow !== false) {
        const by = y - h - top * 0.6, bs = rw * 1.5;
        for (const sd of [-1, 1]) { ctx.fillStyle = sd < 0 ? ptRoomTi(rib, 0.18) : C(rib); ctx.beginPath(); ctx.moveTo(x, by); ctx.bezierCurveTo(x + sd * bs * 0.5, by - bs * 1.5, x + sd * bs * 2.0, by - bs * 1.1, x + sd * bs * 1.7, by - bs * 0.1); ctx.bezierCurveTo(x + sd * bs * 1.3, by + bs * 0.35, x + sd * bs * 0.4, by + bs * 0.15, x, by); ctx.fill(); ctx.strokeStyle = ptRoomSh(rib, 0.5, 0.8); ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = ptRoomSh(rib, 0.4); ctx.beginPath(); ctx.ellipse(x + sd * bs * 1.05, by - bs * 0.55, bs * 0.4, bs * 0.22, sd * -0.5, 0, TAU); ctx.fill();
            ctx.fillStyle = ptRoomSh(rib, 0.15); ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + sd * bs * 1.2, by + bs * 1.3); ctx.lineTo(x + sd * bs * 0.75, by + bs * 1.45); ctx.lineTo(x + sd * bs * 0.1, by + bs * 0.3); ctx.fill(); }
        ctx.fillStyle = ptRoomTi(rib, 0.3); ellipse(ctx, x, by - 2, bs * 0.36, bs * 0.3); ctx.fill(); ctx.strokeStyle = ptRoomSh(rib, 0.5, 0.8); ctx.stroke();
    }
}
// a twisted crepe streamer following a path fn(u) -> [x, y]
function ptRoomStreamer(ctx, fn, len, c1, c2, w, ph, n) {
    n = n || Math.ceil(len / 7); let p = fn(0);
    for (let i = 1; i <= n; i++) { const u = i / n, q = fn(u), tw = Math.cos(u * len / 19 + ph); ctx.strokeStyle = tw > 0 ? c1 : c2; ctx.lineWidth = w * (0.22 + 0.78 * Math.abs(tw)); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); p = q; }
}
// ============================================================================ the static room (painted once)
function ptRoomStatic() {
    if (PT_ROOM_ST.cache.back) return PT_ROOM_ST.cache.back;
    const S = 1.25, c = mkCanvas(Math.ceil(1880 * S), Math.ceil(2500 * S)), ctx = c.getContext('2d'), r = rngFrom(4711);
    ctx.setTransform(S, 0, 0, S, 400 * S, 300 * S);
    const X0 = -400, X1 = 1480, railY = 1010, ceilY = -70, picY = 118;
    // ------------------------------------------------ wallpaper: warm ochre with a small two-tone trellis pattern
    ctx.fillStyle = ptRoomLg(ctx, 0, ceilY, 0, railY, [[0, '#7c4c2a'], [0.35, '#9a6336'], [1, '#8c5830']]); ctx.fillRect(X0, ceilY, X1 - X0, railY - ceilY);
    for (let x = X0; x < X1; x += 64) {
        ctx.fillStyle = 'rgba(70,34,14,0.16)'; ctx.fillRect(x, picY, 32, railY - picY);
        ctx.fillStyle = 'rgba(236,180,104,0.2)'; ctx.fillRect(x + 31, picY, 2.2, railY - picY); ctx.fillRect(x - 1, picY, 1.2, railY - picY);
        for (let y = picY + 26; y < railY - 10; y += 76) {
            const cx = x + 48, cy = y + ((Math.round((x - X0) / 64) & 1) ? 38 : 0);
            ctx.fillStyle = 'rgba(240,190,112,0.26)'; ctx.beginPath(); ctx.moveTo(cx, cy - 13); ctx.quadraticCurveTo(cx + 3, cy - 3, cx + 9, cy); ctx.quadraticCurveTo(cx + 3, cy + 3, cx, cy + 13); ctx.quadraticCurveTo(cx - 3, cy + 3, cx - 9, cy); ctx.quadraticCurveTo(cx - 3, cy - 3, cx, cy - 13); ctx.fill();
            ctx.fillStyle = 'rgba(60,28,12,0.3)'; ellipse(ctx, cx, cy, 2.4, 2.4); ctx.fill();
            ctx.fillStyle = 'rgba(240,190,112,0.2)'; ellipse(ctx, x + 16, cy + 38, 3, 3); ctx.fill();
        }
    }
    // plaster mottling and fine paper grain
    for (let i = 0; i < 150; i++) { const x = X0 + r() * (X1 - X0), y = ceilY + r() * (railY - ceilY), rr = 60 + r() * 170; ptRoomSoftEll(ctx, x, y, rr, rr * (0.5 + r() * 0.5), r() < 0.6 ? '#3a1c0a' : '#e0a060', 0.05 + r() * 0.05); }
    for (let i = 0; i < 5200; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(40,18,6,0.07)' : 'rgba(255,214,150,0.06)'; ctx.fillRect(X0 + r() * (X1 - X0), ceilY + r() * (railY - ceilY), 1 + r() * 2.2, 1 + r() * 2.6); }
    // frieze above the picture rail, the picture rail, the crown moulding, the ceiling
    ctx.fillStyle = ptRoomLg(ctx, 0, ceilY, 0, picY, [[0, '#5a361e'], [1, '#77492a']]); ctx.fillRect(X0, ceilY, X1 - X0, picY - ceilY);
    ctx.fillStyle = ptRoomLg(ctx, 0, picY - 8, 0, picY + 12, [[0, '#8a5c34'], [0.4, '#5a3620'], [1, '#2c180c']]); ctx.fillRect(X0, picY - 8, X1 - X0, 20);
    ctx.fillStyle = 'rgba(20,8,2,0.35)'; ctx.fillRect(X0, picY + 12, X1 - X0, 9);
    ctx.fillStyle = ptRoomLg(ctx, 0, -300, 0, ceilY, [[0, '#1c120c'], [1, '#3e2a1c']]); ctx.fillRect(X0, -300, X1 - X0, 300 + ceilY);
    ctx.fillStyle = ptRoomLg(ctx, 0, ceilY - 26, 0, ceilY + 22, [[0, '#6a4628'], [0.3, '#9a7044'], [0.55, '#5a3a20'], [1, '#2a180c']]); ctx.fillRect(X0, ceilY - 26, X1 - X0, 48);
    // ------------------------------------------------ wainscot (dark wood panels), baseboard, floor
    ctx.fillStyle = ptRoomLg(ctx, 0, railY, 0, 1500, [[0, '#4e2e1a'], [1, '#2e1a0e']]); ctx.fillRect(X0, railY, X1 - X0, 1500 - railY);
    for (let i = 0; i < 260; i++) { const y = railY + 30 + r() * 460, x = X0 + r() * (X1 - X0); ctx.strokeStyle = r() < 0.5 ? 'rgba(16,6,2,0.2)' : 'rgba(200,140,80,0.08)'; ctx.lineWidth = 0.8 + r() * 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 6, y + 40 + r() * 160); ctx.stroke(); }
    for (let x = X0 + 14; x < X1; x += 188) { ctx.strokeStyle = 'rgba(14,6,2,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(x + 16, railY + 50, 156, 400); ctx.strokeStyle = 'rgba(214,150,86,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 19, railY + 448); ctx.lineTo(x + 170, railY + 448); ctx.lineTo(x + 170, railY + 53); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x + 26, railY + 60, 136, 380); }
    ctx.fillStyle = ptRoomLg(ctx, 0, railY - 6, 0, railY + 26, [[0, '#a8743e'], [0.3, '#7a4c28'], [0.75, '#4a2a16'], [1, '#1c0e06']]); ctx.fillRect(X0, railY - 6, X1 - X0, 32);
    ctx.fillStyle = 'rgba(12,4,0,0.4)'; ctx.fillRect(X0, railY + 26, X1 - X0, 10);
    ctx.fillStyle = '#24140a'; ctx.fillRect(X0, 1500, X1 - X0, 60); ctx.fillStyle = 'rgba(200,140,80,0.2)'; ctx.fillRect(X0, 1500, X1 - X0, 3);
    ctx.fillStyle = ptRoomLg(ctx, 0, 1560, 0, 2200, [[0, '#3a2414'], [1, '#170d07']]); ctx.fillRect(X0, 1560, X1 - X0, 640);
    for (let k = -14; k < 26; k++) { ctx.strokeStyle = 'rgba(10,4,0,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(540 + k * 90, 1560); ctx.lineTo(540 + k * 210, 2200); ctx.stroke(); }
    // ------------------------------------------------ the doorway to the hall (right), a lit hall behind it
    {
        const dx0 = 965, dx1 = 1290, dy0 = 196, dy1 = 1560;
        ctx.save(); ctx.beginPath(); ctx.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.clip();
        ctx.fillStyle = ptRoomLg(ctx, 0, dy0, 0, dy1, [[0, '#3c2a22'], [0.5, '#4a3226'], [1, '#22150e']]); ctx.fillRect(dx0, dy0, 330, dy1 - dy0);
        for (let x = dx0; x < dx1; x += 46) { ctx.fillStyle = 'rgba(190,150,110,0.07)'; ctx.fillRect(x, dy0, 23, 760); }          // hall wallpaper: pale stripes
        ctx.fillStyle = '#2a1a12'; ctx.fillRect(dx0, 960, 330, 420); ctx.fillStyle = '#5a3c26'; ctx.fillRect(dx0, 952, 330, 12);
        ctx.fillStyle = ptRoomLg(ctx, 0, 1380, 0, dy1, [[0, '#3e2a1a'], [1, '#1a100a']]); ctx.fillRect(dx0, 1380, 330, 200);
        // the sconce and its pool of light on the hall wall
        const sx = PT_ROOM_SCONCE.x, sy = PT_ROOM_SCONCE.y;
        ctx.globalCompositeOperation = 'lighter'; ptRoomSoftEll(ctx, sx, sy + 30, 330, 420, '#ff9c4c', 0.42); ptRoomSoftEll(ctx, sx, sy - 10, 120, 150, '#ffc880', 0.5); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#2a1c12'; ctx.fillRect(sx - 5, sy + 30, 10, 44); ptRoomRr(ctx, sx - 16, sy + 66, 32, 12, 4); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, sx - 30, 0, sx + 30, 0, [[0, '#f0b060'], [0.5, '#fff0c4'], [1, '#e89c4c']]); ctx.beginPath(); ctx.moveTo(sx - 20, sy - 34); ctx.lineTo(sx + 20, sy - 34); ctx.lineTo(sx + 32, sy + 34); ctx.lineTo(sx - 32, sy + 34); ctx.fill();
        // a coat rail: hooks, coats, a scarf
        ctx.fillStyle = '#3a2416'; ctx.fillRect(dx0 + 20, 650, 300, 16);
        const coat = (x, w, h, c, sl) => { ctx.fillStyle = '#c8a060'; ellipse(ctx, x, 658, 5, 5); ctx.fill();
            ctx.fillStyle = ptRoomLg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, tint(c, 0.16)], [0.5, col(c)], [1, shade(c, 0.5)]]); ctx.beginPath(); ctx.moveTo(x - 8, 660); ctx.quadraticCurveTo(x - w * 0.5, 676, x - w * 0.56, 730); ctx.lineTo(x - w * 0.5, 660 + h); ctx.lineTo(x + w * 0.5, 660 + h); ctx.lineTo(x + w * 0.56, 730); ctx.quadraticCurveTo(x + w * 0.5, 676, x + 8, 660); ctx.fill();
            ctx.strokeStyle = 'rgba(10,6,4,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + sl, 680); ctx.lineTo(x + sl * 0.6, 660 + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - w * 0.28, 720); ctx.lineTo(x - w * 0.3, 660 + h - 20); ctx.stroke(); };
        coat(1012, 84, 330, '#4a5a44', 6); coat(1104, 92, 370, '#a8824e', -4); coat(1196, 66, 210, '#3e5878', 4);
        ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1052, 664); ctx.quadraticCurveTo(1062, 780, 1054, 900); ctx.stroke(); ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 3; for (let y = 700; y < 900; y += 26) { ctx.beginPath(); ctx.moveTo(1048, y); ctx.lineTo(1066, y + 5); ctx.stroke(); }
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(dx0, dy0, 330, 30);
        // the open door leaf (seen edge-on at the right) and the darkness that the casing throws
        ctx.fillStyle = ptRoomLg(ctx, 1236, 0, 1290, 0, [[0, '#6a4628'], [1, '#2e1a0e']]); ctx.beginPath(); ctx.moveTo(1236, dy0 + 40); ctx.lineTo(1290, dy0); ctx.lineTo(1290, dy1); ctx.lineTo(1236, dy1 - 60); ctx.fill();
        ctx.fillStyle = '#d0a860'; ellipse(ctx, 1250, 900, 7, 9); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, dx0, 0, dx0 + 70, 0, [[0, 'rgba(8,3,0,0.65)'], [1, 'rgba(8,3,0,0)']]); ctx.fillRect(dx0, dy0, 70, dy1 - dy0);
        ctx.restore();
        // casing
        const cw = 34; ctx.fillStyle = ptRoomLg(ctx, dx0 - cw, 0, dx0, 0, [[0, '#3a2212'], [0.35, '#7a5230'], [0.7, '#5a3a20'], [1, '#22120a']]); ctx.fillRect(dx0 - cw, dy0 - cw, cw, dy1 - dy0 + cw);
        ctx.fillStyle = ptRoomLg(ctx, dx1, 0, dx1 + cw, 0, [[0, '#22120a'], [0.35, '#7a5230'], [0.7, '#5a3a20'], [1, '#3a2212']]); ctx.fillRect(dx1, dy0 - cw, cw, dy1 - dy0 + cw);
        ctx.fillStyle = ptRoomLg(ctx, 0, dy0 - cw - 8, 0, dy0, [[0, '#8a6038'], [0.5, '#5a3a20'], [1, '#22120a']]); ctx.fillRect(dx0 - cw - 8, dy0 - cw - 8, dx1 - dx0 + 2 * cw + 16, cw + 8);
        ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(16,6,0,0.5)'; ctx.fillRect(dx0 - cw - 16, dy0, 16, 800); ctx.restore();
    }
    // ------------------------------------------------ the window: night town, frame, sill, curtains
    {
        const Wn = PT_ROOM_WINDOW, wx0 = Wn.x - Wn.w / 2, wx1 = Wn.x + Wn.w / 2, wy0 = Wn.y - Wn.h / 2, wy1 = Wn.y + Wn.h / 2;
        ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, Wn.w, Wn.h); ctx.clip();
        ctx.fillStyle = ptRoomLg(ctx, 0, wy0, 0, wy1, [[0, '#070d22'], [0.55, '#142450'], [0.8, '#2a3a6c'], [1, '#3a4270']]); ctx.fillRect(wx0, wy0, Wn.w, Wn.h);
        const rs = rngFrom(99); for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(220,230,255,${0.3 + rs() * 0.6})`; const s = 1 + rs() * 1.8; ctx.fillRect(wx0 + rs() * Wn.w, wy0 + rs() * Wn.h * 0.55, s, s); }
        ptRoomSoftEll(ctx, wx0 + 62, wy0 + 96, 90, 90, '#8a9ad8', 0.4); ctx.fillStyle = '#eef0e0'; ellipse(ctx, wx0 + 62, wy0 + 96, 21, 21); ctx.fill(); ctx.fillStyle = '#0f1a3c'; ellipse(ctx, wx0 + 71, wy0 + 90, 19, 19); ctx.fill();
        // far roofs, near roofs, lit windows, a street lamp
        const roofs = (y, c, seed, hmin, hmax, lights) => { const q = rngFrom(seed); let x = wx0 - 30; while (x < wx1 + 20) { const w = 50 + q() * 70, h = hmin + q() * (hmax - hmin), top = y - h; ctx.fillStyle = c; ctx.fillRect(x, top, w, h + 300); ctx.beginPath(); ctx.moveTo(x - 6, top); ctx.lineTo(x + w * (0.3 + q() * 0.4), top - 22 - q() * 26); ctx.lineTo(x + w + 6, top); ctx.fill();
                if (q() < 0.6) ctx.fillRect(x + w * 0.62, top - 44, 11, 40);
                for (let k = 0; k < lights; k++) if (q() < 0.55) { const lx = x + 8 + q() * (w - 22), ly = top + 14 + q() * Math.max(10, h - 20); ptRoomSoftEll(ctx, lx + 5, ly + 7, 22, 22, '#ffb050', 0.45); ctx.fillStyle = q() < 0.75 ? '#ffc870' : '#bfe0ff'; ctx.fillRect(lx, ly, 9, 13); ctx.fillStyle = 'rgba(40,20,0,0.6)'; ctx.fillRect(lx + 4, ly, 1.4, 13); }
                x += w + 2; } };
        roofs(wy1 - 150, '#131c3e', 5, 30, 110, 2); roofs(wy1 - 30, '#0a1026', 9, 60, 190, 3);
        ptRoomSoftEll(ctx, wx0 + 196, wy1 - 150, 80, 80, '#ffb860', 0.55); ctx.fillStyle = '#ffe9b0'; ellipse(ctx, wx0 + 196, wy1 - 150, 6, 7); ctx.fill(); ctx.fillStyle = '#060a18'; ctx.fillRect(wx0 + 194, wy1 - 142, 4, 160);
        // reflections of the room in the glass
        ctx.fillStyle = 'rgba(255,190,110,0.07)'; ctx.beginPath(); ctx.moveTo(wx0, wy1); ctx.lineTo(wx0 + 150, wy0); ctx.lineTo(wx0 + 220, wy0); ctx.lineTo(wx0 + 70, wy1); ctx.fill();
        ptRoomSoftEll(ctx, wx0 + 60, wy0 + 330, 46, 60, '#ffb468', 0.3);
        ctx.restore();
        ctx.fillStyle = ptRoomLg(ctx, 0, wy0, 0, wy1, [[0, '#6e4826'], [1, '#3e2512']]);
        ctx.fillRect(wx0 - 20, wy0 - 20, Wn.w + 40, 22); ctx.fillRect(wx0 - 20, wy0 - 20, 22, Wn.h + 40); ctx.fillRect(wx1 - 2, wy0 - 20, 22, Wn.h + 40); ctx.fillRect(wx0 - 20, wy1 - 2, Wn.w + 40, 22);
        ctx.fillStyle = '#5e3c20'; ctx.fillRect(Wn.x - 6, wy0, 12, Wn.h); ctx.fillRect(wx0, wy0 + Wn.h * 0.36 - 5, Wn.w, 10);
        ctx.fillStyle = 'rgba(255,200,130,0.3)'; ctx.fillRect(Wn.x - 6, wy0, 2.5, Wn.h); ctx.fillRect(wx0, wy0 + Wn.h * 0.36 - 5, Wn.w, 2); ctx.fillRect(wx0 - 20, wy0 - 20, 3, Wn.h + 40);
        ctx.fillStyle = 'rgba(8,4,0,0.55)'; ctx.fillRect(wx0, wy0, Wn.w, 7); ctx.fillRect(wx0, wy0, 6, Wn.h);
        // sill with a potted plant
        ctx.fillStyle = ptRoomLg(ctx, 0, wy1 + 18, 0, wy1 + 44, [[0, '#9a6c3c'], [0.4, '#6a4424'], [1, '#2c180c']]); ctx.fillRect(wx0 - 36, wy1 + 18, Wn.w + 72, 26);
        ctx.fillStyle = 'rgba(12,4,0,0.4)'; ctx.fillRect(wx0 - 30, wy1 + 44, Wn.w + 60, 12);
        ctx.fillStyle = '#a45a30'; ctx.beginPath(); ctx.moveTo(wx1 - 86, wy1 - 34); ctx.lineTo(wx1 - 30, wy1 - 34); ctx.lineTo(wx1 - 38, wy1 + 20); ctx.lineTo(wx1 - 78, wy1 + 20); ctx.fill(); ctx.fillStyle = '#c47442'; ctx.fillRect(wx1 - 90, wy1 - 42, 64, 12);
        const rp = rngFrom(31); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.24 + (rp() - 0.5) * 0.2, L = 60 + rp() * 60, bx = wx1 - 58, by = wy1 - 40; ctx.fillStyle = ['#2f5a3a', '#3e7048', '#27482e'][i % 3]; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a - 0.3) * L * 0.6, by + Math.sin(a - 0.3) * L * 0.6, bx + Math.cos(a) * L, by + Math.sin(a) * L); ctx.quadraticCurveTo(bx + Math.cos(a + 0.3) * L * 0.6, by + Math.sin(a + 0.3) * L * 0.6, bx, by); ctx.fill(); }
        // the curtain rod and two gathered curtains
        const rodY = wy0 - 46; ctx.fillStyle = ptRoomLg(ctx, 0, rodY - 6, 0, rodY + 6, [[0, '#d8b070'], [0.5, '#8a6230'], [1, '#3a2410']]); ctx.fillRect(wx0 - 76, rodY - 6, Wn.w + 152, 12);
        for (const fx of [wx0 - 80, wx1 + 80]) { ctx.fillStyle = '#b08a48'; ellipse(ctx, fx, rodY, 13, 13); ctx.fill(); ctx.fillStyle = 'rgba(255,230,170,0.5)'; ellipse(ctx, fx - 4, rodY - 4, 4, 4); ctx.fill(); }
        const curtain = (x0, x1, sd) => {
            const cc = '#3d5c55', yb = wy1 + 150, tie = wy0 + Wn.h * 0.66, n = 7, ax = sd < 0 ? x0 : x1;
            ctx.save(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(16,6,0,0.5)'; ctx.fillRect(x0 + 16, rodY + 20, x1 - x0, yb - rodY - 40); ctx.restore();
            for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n) + 1, ma = lerp(ax, a, 0.62), mb = lerp(ax, b, 0.62);
                ctx.fillStyle = ptRoomLg(ctx, a, 0, b, 0, [[0, shade(cc, 0.52)], [0.35, tint(cc, 0.1)], [0.6, col(cc)], [1, shade(cc, 0.6)]]);
                ctx.beginPath(); ctx.moveTo(a, rodY + 4); ctx.lineTo(b, rodY + 4); ctx.bezierCurveTo(b, lerp(rodY, tie, 0.6), mb, tie - 60, mb, tie); ctx.bezierCurveTo(mb, tie + 80, b, yb - 120, b, yb - 8 * Math.sin(i * 1.7)); ctx.lineTo(a, yb - 8 * Math.sin(i * 1.7 - 1)); ctx.bezierCurveTo(a, yb - 120, ma, tie + 80, ma, tie); ctx.bezierCurveTo(ma, tie - 60, a, lerp(rodY, tie, 0.6), a, rodY + 4); ctx.fill(); }
            for (let i = 0; i <= n; i++) { ctx.strokeStyle = '#c8a058'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lerp(x0, x1, i / n), rodY + 2, 5, 9, 0, 0, TAU); ctx.stroke(); }
            const tx0 = lerp(ax, x0, 0.62), tx1 = lerp(ax, x1, 0.62);
            ctx.strokeStyle = '#8a6428'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(Math.min(tx0, tx1) - 3, tie - 4); ctx.quadraticCurveTo((tx0 + tx1) / 2, tie + 16, Math.max(tx0, tx1) + 3, tie - 4); ctx.stroke();
            ctx.strokeStyle = 'rgba(90,50,10,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.min(tx0, tx1) - 3, tie + 2); ctx.quadraticCurveTo((tx0 + tx1) / 2, tie + 22, Math.max(tx0, tx1) + 3, tie + 2); ctx.stroke();
        };
        curtain(wx0 - 66, wx0 + 34, -1); curtain(wx1 - 34, wx1 + 66, 1);
    }
    // ------------------------------------------------ the tall bookcase (far left, seen on pans) and a wall shelf
    {
        const bx0 = -392, bx1 = -168, by0 = 250; ctx.save(); ctx.filter = 'blur(14px)'; ctx.fillStyle = 'rgba(14,6,0,0.55)'; ctx.fillRect(bx0 + 20, by0 + 10, bx1 - bx0 + 10, 1260); ctx.restore();
        ctx.fillStyle = '#2a170c'; ctx.fillRect(bx0, by0, bx1 - bx0, 1310); ctx.fillStyle = '#170c06'; ctx.fillRect(bx0 + 14, by0 + 14, bx1 - bx0 - 28, 1290);
        const rb = rngFrom(77), bc = ['#6a2e22', '#2e4a5a', '#7a6030', '#3a4a30', '#5a3a50', '#8a7050', '#283848', '#94653a', '#c8b48a'];
        for (let sh = 0; sh < 6; sh++) { const sy = by0 + 178 + sh * 172; let x = bx0 + 18; while (x < bx1 - 26) { const w = 12 + rb() * 18, h = 96 + rb() * 54, c = bc[Math.floor(rb() * bc.length)], lean = rb() < 0.08;
                if (rb() < 0.1) { x += 20 + rb() * 22; continue; }
                ctx.save(); if (lean) { ctx.translate(x, sy); ctx.rotate(0.16); ctx.translate(-x, -sy); }
                ctx.fillStyle = ptRoomLg(ctx, x, 0, x + w, 0, [[0, shade(c, 0.4)], [0.4, col(c)], [1, shade(c, 0.5)]]); ctx.fillRect(x, sy - h, w, h); ctx.fillStyle = 'rgba(240,210,150,0.4)'; ctx.fillRect(x + 2, sy - h + 14, w - 4, 3); ctx.fillRect(x + 2, sy - 22, w - 4, 2); ctx.restore(); x += w + 1; }
            ctx.fillStyle = ptRoomLg(ctx, 0, sy, 0, sy + 16, [[0, '#6a4426'], [1, '#2a170c']]); ctx.fillRect(bx0 + 10, sy, bx1 - bx0 - 20, 16); }
        ctx.fillStyle = ptRoomLg(ctx, bx0, 0, bx1, 0, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0.1)']]); ctx.fillRect(bx0, by0, bx1 - bx0, 1310);
        // the wall shelf with books, a small clock and a trophy cup
        const sx0 = -128, sx1 = 112, sy = 650; ctx.save(); ctx.filter = 'blur(9px)'; ctx.fillStyle = 'rgba(14,6,0,0.5)'; ctx.fillRect(sx0 + 6, sy + 10, sx1 - sx0, 34); ctx.restore();
        let x = sx0 + 12; const hs = [92, 108, 84, 100, 76]; for (let i = 0; i < 5; i++) { const w = 15 + rb() * 10, c = bc[(i * 2 + 1) % bc.length]; ctx.fillStyle = ptRoomLg(ctx, x, 0, x + w, 0, [[0, shade(c, 0.35)], [0.4, tint(c, 0.08)], [1, shade(c, 0.5)]]); ctx.fillRect(x, sy - hs[i], w, hs[i]); ctx.fillStyle = 'rgba(240,210,150,0.5)'; ctx.fillRect(x + 2, sy - hs[i] + 12, w - 4, 3); x += w + 1; }
        ctx.fillStyle = '#d8c8a0'; ellipse(ctx, 38, sy - 36, 34, 34); ctx.fill(); ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(38, sy - 36); ctx.lineTo(38, sy - 58); ctx.moveTo(38, sy - 36); ctx.lineTo(54, sy - 30); ctx.stroke();
        ctx.fillStyle = ptRoomLg(ctx, 78, 0, 104, 0, [[0, '#8a6a2a'], [0.4, '#f0d080'], [1, '#6a4a1a']]); ctx.beginPath(); ctx.moveTo(76, sy - 62); ctx.lineTo(106, sy - 62); ctx.quadraticCurveTo(104, sy - 30, 94, sy - 24); ctx.lineTo(94, sy - 8); ctx.lineTo(102, sy); ctx.lineTo(80, sy); ctx.lineTo(88, sy - 8); ctx.lineTo(88, sy - 24); ctx.quadraticCurveTo(78, sy - 30, 76, sy - 62); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, 0, sy, 0, sy + 18, [[0, '#9a6c3c'], [0.4, '#5e3c20'], [1, '#2a170c']]); ctx.fillRect(sx0, sy, sx1 - sx0, 18);
        for (const bx of [sx0 + 30, sx1 - 40]) { ctx.fillStyle = '#3a2212'; ctx.beginPath(); ctx.moveTo(bx, sy + 18); ctx.lineTo(bx + 10, sy + 18); ctx.lineTo(bx + 10, sy + 30); ctx.quadraticCurveTo(bx + 8, sy + 50, bx, sy + 62); ctx.fill(); }
    }
    // ------------------------------------------------ framed photographs
    ptRoomPhoto(ctx, 384, 436, 124, 152, 5, { n: 3 }); ptRoomPhoto(ctx, 392, 606, 104, 82, 2, { kind: 'land', n: 2, sx: 5 });
    ptRoomPhoto(ctx, 156, 694, 92, 112, 7, { n: 1, sx: -8 }); ptRoomPhoto(ctx, 262, 716, 86, 84, 12, { n: 2, sx: -6 });
    ptRoomPhoto(ctx, -112, 262, 150, 118, 9, { n: 3, sx: -10 });
    ptRoomPhoto(ctx, -60, 760, 96, 120, 14, { n: 1, sx: -10 }); ptRoomPhoto(ctx, 46, 790, 76, 76, 6, { n: 2, sx: -8 });
    ptRoomPhoto(ctx, 1354, 430, 110, 140, 4, { n: 2, sx: 10 }); ptRoomPhoto(ctx, 1360, 610, 100, 80, 11, { kind: 'land', n: 1 });
    // ------------------------------------------------ the sideboard with the lamp, the presents, books, a vase
    {
        const sx0 = 122, sx1 = 566, top = 996;
        ctx.save(); ctx.filter = 'blur(16px)'; ctx.fillStyle = 'rgba(12,4,0,0.6)'; ctx.fillRect(sx0 - 26, top + 10, sx1 - sx0 + 60, 500); ctx.restore();
        ctx.fillStyle = ptRoomLg(ctx, sx0, 0, sx1, 0, [[0, '#3a2010'], [0.5, '#6a4022'], [1, '#42260f']]); ctx.fillRect(sx0, top, sx1 - sx0, 520);
        for (let i = 0; i < 3; i++) { const dx = sx0 + 14 + i * 142; ctx.strokeStyle = 'rgba(14,6,0,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(dx, top + 40, 132, 440); ctx.strokeStyle = 'rgba(230,160,90,0.2)'; ctx.strokeRect(dx + 12, top + 54, 108, 412); ctx.fillStyle = '#d0a860'; ellipse(ctx, dx + 118, top + 150, 6, 6); ctx.fill(); }
        // top slab, seen a little from above
        ctx.fillStyle = ptRoomLg(ctx, 0, top - 16, 0, top + 4, [[0, '#b88046'], [1, '#8a5a2e']]); ctx.beginPath(); ctx.moveTo(sx0 - 10, top + 2); ctx.lineTo(sx0 + 8, top - 16); ctx.lineTo(sx1 - 8, top - 16); ctx.lineTo(sx1 + 10, top + 2); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, 0, top + 2, 0, top + 22, [[0, '#7a4c26'], [1, '#2c170a']]); ctx.fillRect(sx0 - 10, top + 2, sx1 - sx0 + 20, 20);
        ctx.fillStyle = 'rgba(8,3,0,0.4)'; ctx.fillRect(sx0, top + 22, sx1 - sx0, 12);
        const by = top - 6;
        // shadows the objects throw on the wall (the lamp is at x=440)
        ctx.save(); ctx.filter = 'blur(13px)'; ctx.fillStyle = 'rgba(16,6,0,0.55)'; ctx.fillRect(148, 850, 170, 150); ctx.fillRect(178, 790, 96, 80); ctx.fillRect(100, 880, 60, 120); ctx.fillRect(524, 800, 70, 190); ctx.restore();
        // books standing
        const bk = [['#6a2e22', 18, 104], ['#2e4a5a', 14, 92], ['#8a7050', 20, 112], ['#3a4a30', 15, 96]]; let x = 132;
        for (const [c, w, h] of bk) { ctx.fillStyle = ptRoomLg(ctx, x, 0, x + w, 0, [[0, shade(c, 0.4)], [0.5, tint(c, 0.1)], [1, shade(c, 0.35)]]); ctx.fillRect(x, by - h, w, h); ctx.fillStyle = 'rgba(244,214,150,0.55)'; ctx.fillRect(x + 2, by - h + 14, w - 4, 3); ctx.fillRect(x + 2, by - h + 22, w - 4, 1.5); x += w + 1; }
        // presents: a big one, one on top of it (the red balloon is tied to its bow), a tall narrow one
        ctx.fillStyle = 'rgba(8,3,0,0.35)'; ctx.fillRect(196, by - 2, 216, 8);
        ptRoomGift(ctx, 262, by, 148, 116, '#2f8a86', '#f0d9a0', { pat: 'dots', bow: false });
        ptRoomGift(ctx, 246, by - 125, 88, 58, '#e6b23e', '#f6efe0', { pat: 'stripes' });
        ptRoomGift(ctx, 370, by, 56, 150, '#7f68b0', '#f0d9a0', { pat: 'stars', band: false });
        // the vase with flowers
        const vx = 526; ctx.fillStyle = 'rgba(8,3,0,0.35)'; ellipse(ctx, vx + 6, by + 2, 34, 6); ctx.fill();
        const rf = rngFrom(57);
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2 + (rf() - 0.5) * 0.14, L = 110 + rf() * 70, ex = vx + Math.cos(a) * L, ey = by - 92 + Math.sin(a) * L; ctx.strokeStyle = '#3e6a40'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx, by - 92); ctx.quadraticCurveTo(vx + (ex - vx) * 0.2, ey + 30, ex, ey); ctx.stroke();
            ctx.fillStyle = '#2f5a3a'; ctx.beginPath(); ctx.ellipse(lerp(vx, ex, 0.55) + 8, lerp(by - 92, ey, 0.55), 15, 5, a + 0.7, 0, TAU); ctx.fill();
            const fc = ['#f4e6c8', '#f0c04a', '#f3b8a0', '#f8f0dc'][i % 4]; for (let k = 0; k < 7; k++) { const pa = k * TAU / 7; ctx.fillStyle = k % 2 ? fc : shade(fc, 0.12); ellipse(ctx, ex + Math.cos(pa) * 9, ey + Math.sin(pa) * 9, 8, 8); ctx.fill(); } ctx.fillStyle = '#c8862a'; ellipse(ctx, ex, ey, 6, 6); ctx.fill(); }
        ctx.fillStyle = ptRoomLg(ctx, vx - 30, 0, vx + 30, 0, [[0, '#f0e0c0'], [0.3, '#d4b98a'], [1, '#7a5c3a']]); ctx.beginPath(); ctx.moveTo(vx - 15, by - 96); ctx.lineTo(vx + 15, by - 96); ctx.quadraticCurveTo(vx + 10, by - 76, vx + 26, by - 50); ctx.quadraticCurveTo(vx + 34, by - 14, vx + 18, by); ctx.lineTo(vx - 18, by); ctx.quadraticCurveTo(vx - 34, by - 14, vx - 26, by - 50); ctx.quadraticCurveTo(vx - 10, by - 76, vx - 15, by - 96); ctx.fill();
        ctx.strokeStyle = '#3b6f8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx - 28, by - 40); ctx.quadraticCurveTo(vx, by - 30, vx + 28, by - 40); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(ctx, vx - 13, by - 40, 4, 16); ctx.fill();
        // the lamp: ceramic base, brass neck, a glowing fabric shade
        const lx = PT_ROOM_LAMP.x, ly = PT_ROOM_LAMP.y;
        ctx.fillStyle = 'rgba(8,3,0,0.4)'; ellipse(ctx, lx, by + 2, 44, 7); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, lx - 36, 0, lx + 36, 0, [[0, '#1e4a4a'], [0.35, '#4a9a94'], [0.6, '#2f7a76'], [1, '#143434']]); ctx.beginPath(); ctx.moveTo(lx - 12, by - 150); ctx.lineTo(lx + 12, by - 150); ctx.quadraticCurveTo(lx + 44, by - 96, lx + 36, by - 44); ctx.quadraticCurveTo(lx + 30, by - 12, lx + 22, by - 6); ctx.lineTo(lx - 22, by - 6); ctx.quadraticCurveTo(lx - 30, by - 12, lx - 36, by - 44); ctx.quadraticCurveTo(lx - 44, by - 96, lx - 12, by - 150); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.beginPath(); ctx.ellipse(lx - 16, by - 84, 5, 30, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = '#8a6a30'; ptRoomRr(ctx, lx - 28, by - 8, 56, 10, 3); ctx.fill(); ctx.fillStyle = ptRoomLg(ctx, lx - 6, 0, lx + 6, 0, [[0, '#6a4a1a'], [0.5, '#e8c878'], [1, '#6a4a1a']]); ctx.fillRect(lx - 5, ly + 58, 10, by - 150 - ly - 56);
        ctx.globalCompositeOperation = 'lighter'; ptRoomSoftEll(ctx, lx, ly - 20, 560, 520, '#ff9a48', 0.3); ptRoomSoftEll(ctx, lx, ly - 150, 210, 260, '#ffc070', 0.34); ptRoomSoftEll(ctx, lx, ly + 150, 230, 130, '#ffc070', 0.3); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = ptRoomLg(ctx, lx - 86, 0, lx + 86, 0, [[0, '#e89a48'], [0.3, '#ffdc9c'], [0.55, '#fff0c8'], [0.8, '#ffd08a'], [1, '#d8843a']]); ctx.beginPath(); ctx.moveTo(lx - 52, ly - 66); ctx.lineTo(lx + 52, ly - 66); ctx.lineTo(lx + 86, ly + 62); ctx.quadraticCurveTo(lx, ly + 74, lx - 86, ly + 62); ctx.closePath(); ctx.fill();
        ctx.fillStyle = ptRoomLg(ctx, 0, ly - 66, 0, ly + 66, [[0, 'rgba(255,255,230,0.35)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(200,90,20,0.3)']]); ctx.fill();
        ctx.strokeStyle = 'rgba(160,80,20,0.22)'; ctx.lineWidth = 1.6; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(lx + i * 8, ly - 66); ctx.lineTo(lx + i * 13.4, ly + 64); ctx.stroke(); }
        ctx.strokeStyle = '#a8662a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx - 52, ly - 66); ctx.lineTo(lx + 52, ly - 66); ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx - 86, ly + 62); ctx.quadraticCurveTo(lx, ly + 74, lx + 86, ly + 62); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ptRoomSoftEll(ctx, lx, ly, 150, 130, '#ffcf8a', 0.35); ctx.globalCompositeOperation = 'source-over';
    }
    // a big floor plant in the far right corner (seen on pans)
    { const px = 1420, py = 1240, rp = rngFrom(13); for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * 0.2, L = 250 + rp() * 190; ctx.fillStyle = ['#27482e', '#2f5a3a', '#1e3a26'][i % 3]; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + Math.cos(a - 0.25) * L * 0.7, py + Math.sin(a - 0.25) * L * 0.7, px + Math.cos(a) * L, py + Math.sin(a) * L + 40); ctx.quadraticCurveTo(px + Math.cos(a + 0.25) * L * 0.6, py + Math.sin(a + 0.25) * L * 0.6, px, py); ctx.fill(); } ctx.fillStyle = '#7a4a2a'; ctx.fillRect(px - 70, py, 140, 300); }
    // ------------------------------------------------ baked falloff: the corners and the ceiling stay dark
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(470, 720, 240, 520, 760, 1250); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#d9c2ae'); g.addColorStop(0.8, '#8a7468'); g.addColorStop(1, '#5c4a44'); ctx.fillStyle = g; ctx.fillRect(X0, -300, X1 - X0, 2500);
    ctx.fillStyle = ptRoomLg(ctx, 0, -300, 0, 260, [[0, '#4a3a34'], [1, '#ffffff']]); ctx.fillRect(X0, -300, X1 - X0, 560);
    ctx.restore();
    return PT_ROOM_ST.cache.back = c;
}
// ============================================================================ the banner, the bunting, streamers
function ptRoomDecor(ctx, t) {
    // paper bunting along the picture rail: swags between hooks
    const hooks = [-420, 40, 520, 1010, 1500], cols = PT_ROOM_PARTY;
    for (let h = 0; h < hooks.length - 1; h++) {
        const x0 = hooks[h], x1 = hooks[h + 1], sag = 62 + (h % 2) * 10, n = 8, y0 = 22;
        const P = u => [lerp(x0, x1, u), y0 + sag * 4 * u * (1 - u) + 2 * Math.sin(t * 1.1 + h + u * 3)];
        ctx.strokeStyle = '#eadfc8'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const p = P(i / 20); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = P(u), q = P(u + 0.01), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + 0.05 * Math.sin(t * 1.6 + i * 1.9 + h * 3), c = cols[(i + h * 3) % cols.length];
            ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.fillStyle = 'rgba(14,6,0,0.28)'; ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(30, 8); ctx.lineTo(8, 76); ctx.fill();
            ctx.fillStyle = ptRoomLg(ctx, -24, 0, 24, 0, [[0, tint(c, 0.12)], [1, shade(c, 0.22)]]); ctx.beginPath(); ctx.moveTo(-24, -1); ctx.lineTo(24, -1); ctx.lineTo(0, 64); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = shade(c, 0.5); ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(-24, -1, 48, 6); ctx.restore(); }
    }
    // the HAPPY BIRTHDAY banner: two strings of letter cards
    const row = (txt, x0, y0, x1, y1, sag, cw, ch, fs, seed) => {
        const n = txt.length, P = u => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u) + 1.5 * Math.sin(t * 0.9 + seed + u * 4)];
        ctx.strokeStyle = '#eadfc8'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const p = P(i / 24); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        ctx.fillStyle = '#c8a058'; for (const p of [P(0), P(1)]) { ellipse(ctx, p[0], p[1], 6, 6); ctx.fill(); }
        for (let i = 0; i < n; i++) { const u = 0.07 + 0.86 * (n === 1 ? 0.5 : i / (n - 1)), p = P(u), q = P(u + 0.01), a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 0.8 + 0.035 * Math.sin(t * 1.35 + i * 2.1 + seed), c = PT_ROOM_PARTY[(i + seed) % 5];
            ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
            ctx.fillStyle = 'rgba(14,6,0,0.3)'; ptRoomRr(ctx, -cw / 2 + 9, 8, cw, ch, 6); ctx.fill();
            ctx.fillStyle = ptRoomLg(ctx, 0, -4, 0, ch, [[0, tint(c, 0.2)], [1, shade(c, 0.14)]]); ptRoomRr(ctx, -cw / 2, -5, cw, ch, 6); ctx.fill(); ctx.strokeStyle = shade(c, 0.5); ctx.lineWidth = 1.6; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ptRoomRr(ctx, -cw / 2 + 5, 0, cw - 10, ch - 10, 4); ctx.stroke();
            ctx.fillStyle = '#eadfc8'; ellipse(ctx, -cw * 0.26, 1, 3, 3); ctx.fill(); ellipse(ctx, cw * 0.26, 1, 3, 3); ctx.fill();
            ctx.font = `800 ${fs}px Inter, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c === '#f1e1c4' || c === '#e9b33c' ? '#3a2014' : '#fff6e2'; ctx.fillText(txt[i], 0, ch * 0.5 - 1);
            ctx.restore(); }
    };
    row('HAPPY', 262, 158, 818, 150, 34, 92, 96, 66, 0); row('BIRTHDAY', 150, 268, 930, 258, 44, 84, 90, 60, 2);
    // crepe streamers: two swags from the ceiling corners and curls hanging down
    const sw = (x0, y0, x1, y1, sag, c1, c2, ph) => ptRoomStreamer(ctx, u => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u) + 3 * Math.sin(t * 0.8 + ph + u * 5)], Math.hypot(x1 - x0, y1 - y0) * 1.1, c1, c2, 15, ph);
    sw(-420, -60, 150, 268, 110, '#2f9a94', '#1e6a66', 0.4); sw(930, 258, 1500, -40, 120, '#e9b33c', '#a87a1e', 1.7);
    const curl = (x, y, L, c1, c2, ph) => ptRoomStreamer(ctx, u => [x + 13 * Math.sin(u * L / 24 + ph) * (0.4 + u) + 16 * u * Math.sin(t * 0.9 + ph), y + u * L], L * 1.2, c1, c2, 11, ph * 2);
    curl(150, 268, 132, '#e58a3c', '#9a5a1e', 0.3); curl(930, 258, 96, '#b99ad8', '#7a62a0', 2.2); curl(40, 22, 150, '#f1e1c4', '#b8a888', 4.0); curl(1010, 22, 120, '#2f9a94', '#1e6a66', 1.2); curl(520, 22, 78, '#3b7dbd', '#27578a', 5.2);
}
// ============================================================================ the guests
function ptRoomCast() {
    if (PT_ROOM_ST.cast) return PT_ROOM_ST.cast;
    const gran = Object.assign({}, AZ_MOM, { name: 'Grandma', seed: 1201, hair: 'bun', hairCol: '#b9b4ae', knit: '#6c5a8e', collar: '#6c5a8e', sleeve: '#6c5a8e', blouse: '#f0e2c8', bodyW: 1.02, w: 0.99, jawW: 0.98 });
    const man = Object.assign({}, PHYSIO, { name: 'Uncle', seed: 1213, hairCol: '#1a120e', stubble: 0.5, knit: '#5c6e3a', collar: '#5c6e3a', sleeve: '#5c6e3a', bodyW: 1.0, w: 1.03, age: 0.3 });
    const woman = Object.assign({}, AZ_DTR, { name: 'Aunt', seed: 1229, skin: ST_SKIN.maya, hairCol: '#8a4a26', iris: '#3e5a6a', knit: '#2f7f7a', collar: '#2f7f7a', sleeve: '#2f7f7a', necklace: true, bodyW: 0.95, lipT: 1.12, lipLine: 0.3, mouthK: 1.2 });
    const boy = Object.assign({}, AZ_KID, { name: 'Cousin', seed: 1237, female: false, hair: 'tousled', hairCol: '#2c1a10', skin: ST_SKIN.medic, ribbon: null, iris: '#4a3222', knit: '#3f6f9a', collar: '#eadfc8', sleeve: '#3f6f9a', freckles: 0.5, bodyW: 0.76, lashW: 1.4, eyeS: 1.22, browW: 1.15 });
    return PT_ROOM_ST.cast = { gran, man, woman, boy };
}
function ptRoomBeatPh(t, off, mul = 1) { const b = (typeof BM !== 'undefined' && BM.beat) || 0.4348; return (((t - off) / (b * mul)) % 1 + 1) % 1; }
function ptRoomClap(open, y, sp = 1) {
    return { armL: { hand: [-17 - 92 * open * sp, y + 8 * open], elbow: [-262 - 20 * open, y + 96], ang: -1.44 - 0.1 * open, curl: [0.12, 0.1, 0.12, 0.16], tcurl: 0.15 },
        armR: { hand: [17 + 92 * open * sp, y + 4 + 8 * open], elbow: [258 + 20 * open, y + 104], ang: -1.70 + 0.1 * open, curl: [0.12, 0.1, 0.12, 0.16], tcurl: 0.15 } };
}
// The rig costs ~50 ms per figure, so each guest is painted into a small set of pose sprites (clap phases, head turns,
// a blink), each a pure function of its pose index and painted once; per frame only cheap transforms run (sway from the
// hips, bob, hop) and the nearest pose is picked. Every guest has its own rhythm.
function ptRoomGuestSprite(i, key, mk) {
    const id = 'g' + i + '_' + key, hit = PT_ROOM_ST.cache[id]; if (hit) return hit;
    const g = PT_ROOM_GUESTS[i], P = ptRoomCast()[g.id], ny = g.eye + 300 * g.s, sw = Math.ceil(1100 * g.s) + 40, top = Math.floor(g.eye - 330 * g.s) - 10, sh = 1330 - top;
    const c = mkCanvas(sw, sh), x = c.getContext('2d'), f = mk();
    x.translate(sw / 2 - g.x, -top);
    const hw = (P.female ? 272 : 318) * (P.bodyW || 1) * g.s * 0.8;
    x.fillStyle = f.bottoms; x.beginPath(); x.moveTo(g.x - hw * 0.92, ny + 430 * g.s); x.quadraticCurveTo(g.x - hw * 1.12, ny + 640 * g.s, g.x - hw * 1.1, 1340); x.lineTo(g.x + hw * 1.1, 1340); x.quadraticCurveTo(g.x + hw * 1.12, ny + 640 * g.s, g.x + hw * 0.92, ny + 430 * g.s); x.fill();
    x.save(); stFig(x, Object.assign({ P, t: 0, x: g.x, y: ny, s: g.s, breath: 0.5 }, f)); x.restore();
    if (f.gift) { PT_ROOM_ST.w = 1; x.fillStyle = 'rgba(20,8,2,0.35)'; x.fillRect(g.x - 44, ny + 478 * g.s, 96, 10); ptRoomGift(x, g.x + 3, ny + 478 * g.s, 92, 66, '#e58a3c', '#f6efe0', { pat: 'dots', top: 7 }); }
    // background figures sit back: a touch darker and warmer than the leads, fading into the shadow behind the table
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(52,24,10,0.3)'; x.fillRect(0, 0, sw, sh);
    const sg = x.createLinearGradient(0, 960 - top, 0, 1240 - top); sg.addColorStop(0, 'rgba(14,6,2,0)'); sg.addColorStop(1, 'rgba(14,6,2,0.7)'); x.fillStyle = sg; x.fillRect(0, 0, sw, sh);
    return PT_ROOM_ST.cache[id] = { c, sw, sh, top };
}
function ptRoomBlink(t, seed) { const per = 2.6 + 2.2 * hash(seed), k = Math.floor(t / per), d = t - k * per - (0.4 + hash(k * 7.3 + seed) * (per - 0.8)); return d > 0 && d < 0.13; }
// V4: each guest has his or her own business on his or her own clock (never in sync with one another): the grandmother
// sways with her present and looks from the birthday girl to the cake and back; the uncle turns to talk to the aunt and
// laughs, and now and then takes a sip from his mug; the aunt claps in phrases, and between them turns to the uncle and
// talks; the cousin bounces and claps fast and out of time, and keeps stealing looks at the cake. Everyone blinks at
// his or her own irregular rate. Poses are quantised into cached sprites (cheap), positions are unchanged.
function ptRoomCup(ctx, x, y, tilt = 0) {   // a mug (figure units, centre x, y): drawn before the hand that holds it
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1.25, 1.25); ctx.lineJoin = 'round';
    ctx.fillStyle = '#2a1810'; ctx.beginPath(); ctx.roundRect(-44, -58, 88, 112, 12); ctx.fill();
    ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(-46, -2, 22, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#c9b89a'], [0.45, '#f2e6cc'], [1, '#b8a484']]); ctx.beginPath(); ctx.roundRect(-39, -53, 78, 102, 9); ctx.fill();
    ctx.fillStyle = '#b0442e'; ctx.fillRect(-39, -20, 78, 18); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-28, -46, 8, 88);
    ctx.restore();
}
function ptRoomMugArm(sq) {   // the uncle's right hand round his mug: at his belly (sq 0) .. at his mouth, tilted (sq 1)
    const M = [lerp(130, -20, sq), lerp(350, -150, sq)], W = [M[0] + 190, M[1] + 22];
    return { arm: { hand: W, elbow: [lerp(330, 300, sq), lerp(230, 140, sq)], ang: Math.PI + 0.05, curl: [1.05, 1.1, 1.12, 1.15], tcurl: 0.6, tang: 0.5, spread: -0.3, flip: false },
        pre: c => ptRoomCup(c, M[0], M[1], 0.38 * sq * sq) };
}
function ptRoomGuests(ctx, t, which) {
    const LtR = AZ_LT.gold, LtL = AZ_LT.goldL, G = PT_ROOM_GUESTS, q = (v, n) => Math.round(clamp(v) * (n - 1));
    const put = (i, sp, dx, dy, rot) => { const g = G[i]; ctx.save(); ctx.translate(g.x + dx, 1300 + dy); ctx.rotate(rot); ctx.drawImage(sp.c, -sp.sw / 2, sp.top - 1300); ctx.restore(); };
    const bar = (typeof BM !== 'undefined' && BM.bar) || 1.8462;
    // a smooth 0..1 "episode" envelope: on for dur seconds once in every period (offset by seed, jittered per cycle)
    const episode = (per, dur, seed, ramp = 0.3) => { const k = Math.floor((t + seed * per) / per), t0 = k * per - seed * per + (0.15 + 0.5 * hash(k * 5.7 + seed * 13)) * (per - dur), d = t - t0; return smooth(clamp(d / ramp)) * smooth(clamp((dur - d) / ramp)); };
    const draw = (i) => {
        const g = G[i];
        if (g.id === 'gran') {       // holds a wrapped present in both hands, a slow sway, a broad smile; looks from the birthday girl to the cake and back
            const sway = Math.sin(t * 0.62 + 0.4), bl = ptRoomBlink(t, 3.1) ? 1 : 0, lk = q(episode(6.1, 2.2, 0.37, 0.35), 3), lq = lk / 2;
            const sp = ptRoomGuestSprite(i, 'b' + bl + 'l' + lk, () => ({ bottoms: '#3a3046', gift: true, Lt: LtR, twist: 0.26, ex: { smile: 0.8 - 0.15 * lq, cheek: 0.6 - 0.1 * lq, squint: 0.35, browUp: 0.2 + 0.15 * lq, yaw: 0.3 + 0.12 * lq, lookX: 0.35 + 0.25 * lq, lookY: 0.3 * lq, pitch: 0.06 * lq, blink: bl },
                armL: { hand: [-58, 402], elbow: [-250, 334], ang: 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 }, armR: { hand: [60, 410], elbow: [240, 344], ang: Math.PI - 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 } }));
            put(i, sp, 7 * sway, 2 * Math.sin(t * 1.24), 0.014 * sway);
        } else if (g.id === 'man') { // nods to the beat, turns from the table to the woman next to him and back, laughs when he faces her; a sip now and then
            const sip = episode(7.3, 1.7, 0.61, 0.45), bl = ptRoomBlink(t, 7.7) ? 1 : 0;
            const nod = Math.exp(-ptRoomBeatPh(t, 0.03, 1) * 5) * (1 - sip), turn = Math.sin(t * 0.43 + 2.1);
            if (sip > 0.02) {
                const k = q(sip, 5), sq = k / 4;
                const sp = ptRoomGuestSprite(i, 's' + k + 'b' + bl, () => ({ bottoms: '#2c2a30', Lt: LtL, twist: -0.2, lean: 0,
                    ex: { smile: 0.35 - 0.3 * sq, cheek: 0.3 - 0.2 * sq, jaw: 0, press: 0.3 * sq, squint: 0.2, browUp: 0.2, yaw: -0.3 + 0.2 * sq, lookX: -0.3 + 0.1 * sq, lookY: 0.2 - 0.25 * sq, pitch: -0.08 * sq, blink: bl },
                    armL: { hand: [-262, 560], ang: 1.72, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 },
                    armR: ptRoomMugArm(sq).arm, preArms: ptRoomMugArm(sq).pre }));
                put(i, sp, 5 * Math.sin(t * 0.5 + 2), 0, -0.006);
            } else {
                const n = 13, k = q(0.5 + 0.5 * turn, n), tq = k / (n - 1) * 2 - 1, lg2 = Math.pow(clamp(0.5 - 0.5 * tq), 2);
                const sp = ptRoomGuestSprite(i, 't' + k + 'b' + bl, () => ({ bottoms: '#2c2a30', Lt: LtL, twist: -0.2 + 0.14 * tq, lean: 0,
                    ex: { smile: 0.55 + 0.35 * lg2, cheek: 0.45 + 0.35 * lg2, jaw: 0.26 * lg2, squint: 0.2 + 0.3 * lg2, browUp: 0.15, yaw: -0.3 + 0.24 * tq, lookX: -0.3 + 0.2 * tq, lookY: 0.2, blink: bl },
                    armL: { hand: [-262 + 8 * tq, 560], ang: 1.72, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 }, armR: ptRoomMugArm(0).arm, preArms: ptRoomMugArm(0).pre }));
                put(i, sp, 5 * Math.sin(t * 0.5 + 2), 5 * nod, 0.008 * turn - 0.006);
            }
        } else if (g.id === 'woman') { // claps in phrases (a bar or two), and between them turns to the uncle and talks
            const bi = Math.floor((t - 0.19) / bar), talkBar = b => hash(b * 3.17 + 11) < 0.34, bl = ptRoomBlink(t, 5.3) ? 1 : 0, sway = Math.sin(t * 0.95 + 1.3);
            const ph = ((t - 0.19) / bar) - bi, cur = talkBar(bi), nxt = talkBar(bi + 1), prv = talkBar(bi - 1);
            const talk = cur ? Math.min(prv ? 1 : smooth(clamp(ph / 0.2)), nxt ? 1 : smooth(clamp((1 - ph) / 0.2))) : 0;
            if (talk > 0.02) {
                const k = q(talk, 4), tq = k / 3, jw = q(0.5 + 0.5 * Math.sin(t * 13 + 2 * Math.sin(t * 3.1)), 3) * talk;
                const sp = ptRoomGuestSprite(i, 'k' + k + 'j' + Math.round(jw * 2) + 'b' + bl, () => Object.assign({ bottoms: '#4a3a2c', Lt: LtL, twist: -0.12 + 0.2 * tq,
                    ex: { smile: 0.5, cheek: 0.42, jaw: 0.04 + 0.07 * Math.round(jw * 2), squint: 0.22, browUp: 0.38, yaw: -0.16 + 0.42 * tq, lookX: -0.25 + 0.6 * tq, lookY: 0.2 - 0.25 * tq, roll: 0.06 * tq, blink: bl } }, ptRoomClap(0.08, 350, 1)));
                put(i, sp, 9 * sway, 3 * Math.cos(t * 1.9 + 1), 0.02 * sway);
            } else {
                const open = Math.pow(0.5 - 0.5 * Math.cos(TAU * ptRoomBeatPh(t, 0.19, 1)), 0.8), n = 9, k = q(open, n), oq = k / (n - 1);
                const sp = ptRoomGuestSprite(i, 'c' + k + 'b' + bl, () => Object.assign({ bottoms: '#4a3a2c', Lt: LtL, twist: -0.12,
                    ex: { smile: 0.6, cheek: 0.5, jaw: 0.04 + 0.14 * oq, squint: 0.25, browUp: 0.3, yaw: -0.16, lookX: -0.25, lookY: 0.25, blink: bl } }, ptRoomClap(0.15 + 0.85 * oq, 350, 1)));
                put(i, sp, 9 * sway, 3 * Math.cos(t * 1.9 + 1), 0.02 * sway);
            }
        } else {                      // the boy: hops on every other beat, claps fast and out of time, rocks; keeps stealing looks at the cake
            const hop = Math.abs(Math.sin(Math.PI * ptRoomBeatPh(t, 0.27, 2))), open = 0.5 - 0.5 * Math.cos(TAU * ptRoomBeatPh(t, 0.08, 0.5)), n = 7, k = q(open, n), oq = k / (n - 1);
            const bl = ptRoomBlink(t, 9.1) ? 1 : 0, cake = q(episode(4.7, 1.3, 0.83, 0.2), 2);
            const sp = ptRoomGuestSprite(i, 'c' + k + 'b' + bl + 'k' + cake, () => Object.assign({ bottoms: '#33405a', Lt: LtL, twist: 0.06,
                ex: { smile: 0.95 - 0.25 * cake, cheek: 0.8 - 0.2 * cake, jaw: 0.24 + 0.12 * oq, squint: 0.3 - 0.2 * cake, browUp: 0.45 + 0.2 * cake, yaw: 0.12 - 0.34 * cake, lookX: 0.2 - 0.65 * cake, lookY: -0.1 + 0.6 * cake, pitch: 0.1 * cake, blink: bl } }, ptRoomClap(0.1 + 0.9 * oq, 330, 0.9)));
            put(i, sp, 6 * Math.sin(t * 1.3), -13 * hop, 0.035 * Math.sin(t * 1.3 + 0.5));
        }
    };
    for (const i of [0, 1, 2, 3]) if (which === true || (Array.isArray(which) && which.includes(i))) draw(i);
}
// ============================================================================ the red balloon's string
function ptRoomRedString(ctx, t, popT, o = {}) {
    const A = PT_RED_ANCHOR, R = o.red || PT_RED, tau = t - popT;
    if (tau < 0) { const sw = ptRoomSway(t, 7, 1.15), kx = R.x + sw[0], ky = R.y + sw[1] + R.r * 1.17 + R.r * 0.13; ptRoomString(ctx, kx, ky, A.x, A.y, 9 * Math.sin(t * 0.7) + 5, '#efe4cc', 2.4); return; }
    // the string flops over to the right and comes to rest across the presents, the knot still tied to its end
    const L = Math.hypot(R.x - A.x, R.y + R.r * 1.3 - A.y), u = clamp(tau / 0.62), e = u * u * (3 - 2 * u), bounce = tau > 0.62 ? 0.07 * Math.exp(-(tau - 0.62) * 5) * Math.sin((tau - 0.62) * 17) : 0;
    const ph = 0.03 + (2.2 + bounce) * e, len = L * (1 - 0.12 * Math.sin(Math.PI * u)), ex = A.x + Math.sin(ph) * len, ey = A.y - Math.cos(ph) * len;
    const cx = A.x + Math.sin(ph * 0.5) * len * 0.62 + 20 * Math.sin(Math.PI * u), cy = A.y - Math.cos(ph * 0.42) * len * 0.62 - 26 * Math.sin(Math.PI * u) * (1 - u);
    ctx.strokeStyle = '#efe4cc'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ph + 0.4); ctx.fillStyle = ptRoomSh(PT_RED_COL, 0.2); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-13, -11, -5, -19); ctx.quadraticCurveTo(2, -12, 8, -21); ctx.quadraticCurveTo(12, -8, 5, 0); ctx.closePath(); ctx.fill(); ctx.restore();
}
// ============================================================================ ptRoomBack
function ptRoomBack(ctx, t, o = {}) {
    const warm = clamp(o.warm ?? 1), popT = o.popT ?? 1e9, red = o.red !== false, guests = o.guests ?? true;
    PT_ROOM_ST.w = 1;
    ctx.save();
    ctx.drawImage(ptRoomStatic(), -400, -300, 1880, 2500);
    // window life: a few town lights flicker
    for (let i = 0; i < 4; i++) { const lx = 610 + hash(i * 3.1 + 2) * 240, ly = 700 + hash(i * 5.3 + 1) * 150; glow(ctx, lx, ly, 26, '#ffc070', 0.25 * (0.5 + 0.5 * Math.sin(t * (0.7 + i * 0.4) + i * 2))); }
    const alive = red && t < popT;
    // soft shadows of the balloons on the wall (the lamp throws them away from itself)
    const shadow = (bx, by, r) => { const d = bx < PT_ROOM_LAMP.x ? -1 : 1; ptRoomSoftEll(ctx, bx + d * r * 0.34, by + r * 0.2, r * 1.5, r * 1.65, '#140600', 0.42); };
    PT_ROOM_BALLOONS.forEach((b, i) => { const s = ptRoomSway(t, i); shadow(b[0] + s[0], b[1] + s[1], b[2]); });
    if (alive) { const s = ptRoomSway(t, 7, 1.15); shadow(PT_RED.x + s[0], PT_RED.y + s[1], PT_RED.r); }
    ptRoomDecor(ctx, t);
    // balloon clusters
    PT_ROOM_BALLOONS.forEach((b, i) => { const s = ptRoomSway(t, i), x = b[0] + s[0], y = b[1] + s[1]; ptRoomString(ctx, x, y + b[2] * 1.3, b[4], b[5], (i % 2 ? -1 : 1) * (10 + 4 * Math.sin(t * 0.6 + i)), 'rgba(236,226,204,0.85)', 2); });
    PT_ROOM_BALLOONS.forEach((b, i) => { const s = ptRoomSway(t, i); ptRoomBalloon(ctx, b[0] + s[0], b[1] + s[1], b[2], b[3], { lx: b[0] < PT_ROOM_LAMP.x ? 1 : -1 }); });
    const drawRed = () => { ptRoomRedString(ctx, t, popT); if (alive) { const s = ptRoomSway(t, 7, 1.15); ptRoomBalloon(ctx, PT_RED.x + s[0], PT_RED.y + s[1], PT_RED.r, PT_RED_COL, { lx: 1 }); } };
    if (red && !o.redKeep) drawRed();
    if (guests) ptRoomGuests(ctx, t, guests);
    // drained (dissociation): the same room, colour pulled out toward a cold grey-blue
    if (warm < 0.995) { const k = 1 - warm; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.94 * k})`; ctx.fillRect(-1400, -1300, 3900, 4600);
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col(mix('#ffffff', '#8ea4c6', k)); ctx.fillRect(-1400, -1300, 3900, 4600); ctx.globalCompositeOperation = 'source-over'; }
    if (red && o.redKeep) { PT_ROOM_ST.w = Math.max(warm, o.redKeep); drawRed(); PT_ROOM_ST.w = 1; }   // o.redKeep: the red balloon keeps (part of) its colour in the drained room
    ctx.restore();
}
// ============================================================================ ptBalloonPop
function ptBalloonPop(ctx, t, tPop, o = {}) {
    const tau = t - tPop; if (tau < 0 || tau > 0.95) return;
    const x = o.x ?? PT_RED.x, y = o.y ?? PT_RED.y, r = o.r ?? PT_RED.r, c = o.c || PT_RED_COL, ry = r * 1.17;
    PT_ROOM_ST.w = 1;
    ctx.save();
    const tx = x + r * 0.42, ty = y - r * 0.2;          // where the skin gives way
    if (o.string) ptRoomRedString(ctx, t, tPop, { red: { x, y, r } });
    if (tau < 0.05) {
        // 3 frames: the skin still holds its shape while a star-shaped tear races across it
        const u = tau / 0.05, k = 0.25 + 0.75 * u;
        ctx.save(); ctx.translate(x, y); ctx.scale(1 + 0.05 * u, 1 - 0.04 * u); ctx.translate(-x, -y);
        ptRoomBalloon(ctx, x, y, r, c, { lx: 1 });
        ptRoomBalloonPath(ctx, x, y, r); ctx.clip();
        const star = (R, fillc) => { ctx.beginPath(); const n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, rr = (i % 2 ? 0.3 : 1) * R * (0.7 + 0.6 * hash(i * 7.7 + 3)); ctx.lineTo(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr * 1.1); } ctx.closePath(); ctx.fillStyle = fillc; ctx.fill(); };
        star(r * 1.5 * k, ptRoomSh(c, 0.55)); star(r * 1.3 * k, '#ffe6c8'); star(r * 0.95 * k, 'rgba(58,28,18,0.9)');
        ctx.restore();
    }
    // the puff of air: one thin soft ring, gone in 0.2 s (no flash)
    if (tau < 0.22) { const u = tau / 0.22; ctx.strokeStyle = col('#fff0d8', 0.14 * (1 - u)); ctx.lineWidth = 16 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(x, y, r * (1 + 1.5 * easeOut(u, 2)), ry * (1 + 1.4 * easeOut(u, 2)), 0, 0, TAU); ctx.stroke(); }
    if (tau >= 0.033) {
        const tt = tau - 0.033, N = 17, fade = 1 - smooth(span(tau, 0.62, 0.92));
        // talc dust and paper confetti that sat on the balloon
        for (let i = 0; i < 34; i++) { const a = hash(i * 3.3 + 1) * TAU, v = 260 + 620 * hash(i * 5.1 + 2), kd = 6, d = v * (1 - Math.exp(-kd * tt)) / kd, px = x + Math.cos(a) * (r * 0.6 + d), py = y + Math.sin(a) * (ry * 0.6 + d) + 520 * tt * tt * (0.3 + hash(i * 1.7)), al = fade * (0.75 - 0.5 * hash(i * 9.1));
            if (i % 3 === 0) { ctx.save(); ctx.translate(px, py); ctx.rotate(a + tt * 9 * (hash(i) - 0.5)); ctx.scale(1, Math.cos(tt * 11 + i)); ctx.fillStyle = col(PT_ROOM_PARTY[i % 5], al); ctx.fillRect(-5, -3.5, 10, 7); ctx.restore(); }
            else { ctx.fillStyle = col('#ffe2c8', al * 0.6); ellipse(ctx, px, py, 2.2 + 2 * hash(i * 2.9), 2.2 + 2 * hash(i * 2.9)); ctx.fill(); } }
        // rubber shreds: thrown outward (most of them away from the tear), heavy drag, then they fall and tumble
        for (let i = 0; i < N; i++) {
            const a0 = i / N * TAU + (hash(i * 4.1) - 0.5) * 0.5, sx = x + Math.cos(a0) * r * 0.78, sy = y + Math.sin(a0) * ry * 0.8;
            const aw = Math.atan2(sy - ty, sx - tx), a = Math.atan2(0.5 * Math.sin(a0) + 0.5 * Math.sin(aw), 0.5 * Math.cos(a0) + 0.5 * Math.cos(aw));
            const v = 620 + 980 * hash(i * 6.7 + 4), kd = 5.2 + 3 * hash(i * 2.2), d = v * (1 - Math.exp(-kd * tt)) / kd;
            const px = sx + Math.cos(a) * d, py = sy + Math.sin(a) * d + 760 * tt * tt;
            const sz = r * (0.2 + 0.2 * hash(i * 8.3)) * (0.5 + 0.9 * Math.exp(-tt * 26)), rot = a + (hash(i * 1.9) - 0.5) * 22 * (1 - Math.exp(-tt * 3.2));
            ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(tt * 13 + i * 2))); ctx.globalAlpha = fade;
            const q = rngFrom(900 + i), n = 6; ctx.beginPath();
            for (let k = 0; k < n; k++) { const pa = k / n * TAU, rr = sz * (0.55 + 0.8 * q()) * (k % 2 ? 0.7 : 1.25); const X = Math.cos(pa) * rr * 1.5, Y = Math.sin(pa) * rr * 0.75; k ? ctx.quadraticCurveTo(Math.cos(pa - 0.5) * rr * 0.6, Math.sin(pa - 0.5) * rr * 0.3, X, Y) : ctx.moveTo(X, Y); }
            ctx.closePath(); ctx.fillStyle = i % 3 === 0 ? ptRoomSh(c, 0.38) : ptRoomC(c); ctx.fill();
            ctx.strokeStyle = ptRoomSh(c, 0.62, 0.9); ctx.lineWidth = 1.8; ctx.stroke();
            ctx.strokeStyle = ptRoomTi(c, 0.45, 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-sz * 0.9, -sz * 0.12); ctx.quadraticCurveTo(0, -sz * 0.42, sz * 0.8, -sz * 0.06); ctx.stroke();
            ctx.restore();
        }
    }
    ctx.restore();
}
// ============================================================================ table things
function ptRoomFlame(ctx, x, y, s, t, seed, k = 1, blow = 0) {
    if (k <= 0.03) return;
    const fl = bd2Flick(t, seed * 3.1, 1.3), h = 36 * s * (0.35 + 0.65 * k) * fl, w = 12 * s * (0.6 + 0.4 * k), sw = (fbm(t * 4.2 + seed * 7, seed) * 3.4 + blow * 20 + blow * 6 * Math.sin(t * 40 + seed)) * s, wm = PT_ROOM_ST.w;
    glow(ctx, x, y - h * 0.5, 74 * s * k, '#ffac50', (0.2 + 0.26 * wm) * k * fl); glow(ctx, x, y - h * 0.45, 26 * s, '#fff0c0', 0.55 * k);
    const body = (sc) => { ctx.beginPath(); ctx.moveTo(x - w * sc / 2, y - 2 * s); ctx.bezierCurveTo(x - w * sc * 0.8, y - h * sc * 0.42, x + sw * sc - w * 0.08, y - h * sc * 0.7, x + sw * sc * 1.2, y - h * sc); ctx.bezierCurveTo(x + sw * sc + w * 0.08, y - h * sc * 0.7, x + w * sc * 0.8, y - h * sc * 0.42, x + w * sc / 2, y - 2 * s); ctx.quadraticCurveTo(x, y + 4 * s * sc, x - w * sc / 2, y - 2 * s); ctx.closePath(); };
    body(1); ctx.fillStyle = ptRoomLg(ctx, 0, y, 0, y - h, [[0, ptRoomC('#ffd070')], [0.45, ptRoomC('#ffb23c')], [1, ptRoomC('#ff8226', 0.9)]]); ctx.fill();
    body(0.58); ctx.fillStyle = ptRoomC('#fff8dc'); ctx.fill();
    ctx.fillStyle = 'rgba(90,140,255,0.55)'; ellipse(ctx, x, y - 3 * s, w * 0.3, 3.4 * s); ctx.fill();
}
function ptCake(ctx, x, y, s, t, o = {}) {
    const C = ptRoomC, lit = o.lit ?? 7, blow = o.blow || 0, wm = PT_ROOM_ST.w = clamp(o.warm ?? 1);
    const R = 150, ry = 25, plateY = -58, by = plateY - 9, bodyH = 136, topY = by - bodyH, cream = '#f5e3c2', choc = '#55291a', gold = '#e8b84a';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // ---- the stand: foot, stem, plate
    ctx.fillStyle = 'rgba(10,4,0,0.42)'; ctx.beginPath(); ctx.ellipse(8, 3, 150, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ptRoomLg(ctx, -80, 0, 80, 0, [[0, ptRoomSh('#e9e2d6', 0.45)], [0.35, C('#f6f0e6')], [1, ptRoomSh('#e9e2d6', 0.5)]]);
    ctx.beginPath(); ctx.ellipse(0, -4, 80, 13, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-60, -8); ctx.quadraticCurveTo(-22, -16, -18, -34); ctx.lineTo(-30, plateY + 4); ctx.lineTo(30, plateY + 4); ctx.lineTo(18, -34); ctx.quadraticCurveTo(22, -16, 60, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-12, -30, 3, 14, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ptRoomSh('#e9e2d6', 0.42); ctx.beginPath(); ctx.ellipse(0, plateY + 8, 190, 31, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ptRoomLg(ctx, -190, 0, 190, 0, [[0, ptRoomSh('#f2ece0', 0.25)], [0.4, C('#fffaf0')], [1, ptRoomSh('#f2ece0', 0.3)]]); ctx.beginPath(); ctx.ellipse(0, plateY, 190, 31, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C(gold, 0.9); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, plateY, 183, 28.5, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(40,16,4,0.32)'; ctx.beginPath(); ctx.ellipse(6, by + 6, R + 14, ry + 5, 0, 0, TAU); ctx.fill();
    // ---- the body: cream frosting
    const side = () => { ctx.beginPath(); ctx.moveTo(-R, topY); ctx.lineTo(-R, by); ctx.ellipse(0, by, R, ry, 0, Math.PI, 0, true); ctx.lineTo(R, topY); ctx.closePath(); };
    side(); ctx.fillStyle = ptRoomLg(ctx, -R, 0, R, 0, [[0, ptRoomSh(cream, 0.3)], [0.22, ptRoomSh(cream, 0.06)], [0.5, ptRoomTi(cream, 0.45)], [0.8, ptRoomSh(cream, 0.12)], [1, ptRoomSh(cream, 0.42)]]); ctx.fill();
    ctx.save(); side(); ctx.clip();
    ctx.fillStyle = ptRoomLg(ctx, 0, topY, 0, by + ry, [[0, 'rgba(255,214,150,0.25)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(90,40,10,0.3)']]); ctx.fillRect(-R, topY, 2 * R, bodyH + ry + 4);
    // spatula marks, piped swags with gold pearls, sprinkles pressed into the side
    ctx.strokeStyle = ptRoomSh(cream, 0.2, 0.3); ctx.lineWidth = 1.6; for (let k = 1; k < 6; k++) { const yy = topY + 26 + k * 19; ctx.beginPath(); ctx.ellipse(0, yy - ry, R, ry, 0, 0.08, Math.PI - 0.08); ctx.stroke(); }
    const sw = 7; for (let k = 0; k < sw; k++) { const a0 = Math.PI * (1 - k / sw), a1 = Math.PI * (1 - (k + 1) / sw), x0 = R * Math.cos(a0), x1 = R * Math.cos(a1), y0 = topY + 60 + ry * Math.sin(a0), y1 = topY + 60 + ry * Math.sin(a1);
        ctx.strokeStyle = C('#8fcfc6'); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1); ctx.stroke();
        ctx.strokeStyle = ptRoomTi('#8fcfc6', 0.5, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0 - 2); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 30, x1, y1 - 2); ctx.stroke();
        ctx.fillStyle = C(gold); ellipse(ctx, x1, y1 - 2, 6.5, 6.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(ctx, x1 - 2, y1 - 4, 2, 2); ctx.fill(); }
    const rsp = rngFrom(321), spc = ['#f0c04a', '#4ab0a8', '#ffffff', '#c8a8e8', '#f0a060', '#5a90d0'];
    for (let i = 0; i < 70; i++) { const a = Math.PI * rsp(), px = R * 0.97 * Math.cos(a), py = by + ry * Math.sin(a) - 6 - Math.pow(rsp(), 2.2) * 46, an = rsp() * Math.PI; ctx.strokeStyle = C(spc[i % spc.length]); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px - Math.cos(an) * 4, py - Math.sin(an) * 4); ctx.lineTo(px + Math.cos(an) * 4, py + Math.sin(an) * 4); ctx.stroke(); }
    ctx.restore();
    // piped shell border around the base (front half)
    for (let i = 0; i <= 20; i++) { const a = Math.PI * (1 - i / 20), px = (R + 2) * Math.cos(a), py = by + (ry + 2) * Math.sin(a) - 4; ctx.fillStyle = ptRoomLg(ctx, px - 11, py - 11, px + 8, py + 11, [[0, ptRoomTi(cream, 0.6)], [1, ptRoomSh(cream, 0.3)]]); ellipse(ctx, px, py, 11.5, 10); ctx.fill(); ctx.strokeStyle = ptRoomSh(cream, 0.4, 0.5); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(px, py, 6, 0.4, 3.6); ctx.stroke(); }
    // ---- chocolate glaze: the top and the drips
    const rd = rngFrom(88), nd = 15;
    ctx.lineCap = 'round';
    for (let i = 0; i <= nd; i++) { const a = Math.PI * (1 - (i + (rd() - 0.5) * 0.4) / nd), px = (R - 1) * Math.cos(a), py = topY + ry * Math.sin(a), L = 14 + Math.pow(rd(), 1.6) * 64, wd = 13 + rd() * 9;
        ctx.strokeStyle = C(choc); ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px, py + L); ctx.stroke();
        ctx.fillStyle = C(choc); ellipse(ctx, px, py + L + 2, wd * 0.62, wd * 0.7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,180,0.4)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px - wd * 0.22, py + 4); ctx.lineTo(px - wd * 0.22, py + L * 0.8); ctx.stroke(); }
    ctx.strokeStyle = C(choc); ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(0, topY + 5, R - 2, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = ptRoomLg(ctx, -R, topY - ry, R, topY + ry, [[0, ptRoomSh(choc, 0.25)], [0.45, ptRoomTi(choc, 0.14)], [1, ptRoomSh(choc, 0.3)]]); ctx.beginPath(); ctx.ellipse(0, topY, R + 2, ry + 1, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,225,190,0.42)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, topY + 1, R - 8, ry - 4, 0, Math.PI * 1.08, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,225,190,0.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, topY + 2, R - 4, ry - 1, 0, 0.5, 1.5); ctx.stroke();
    // sprinkles on the glaze
    for (let i = 0; i < 46; i++) { const a = rsp() * TAU, rr = Math.sqrt(rsp()) * 0.78, px = R * rr * Math.cos(a), py = topY + ry * rr * Math.sin(a), an = rsp() * Math.PI; ctx.strokeStyle = C(spc[i % spc.length]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - Math.cos(an) * 5, py - Math.sin(an) * 1.6); ctx.lineTo(px + Math.cos(an) * 5, py + Math.sin(an) * 1.6); ctx.stroke(); }
    // cream rosettes around the rim and the seven candles, painted back to front
    const items = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; items.push({ k: 'r', i, x: (R - 22) * Math.cos(a), y: topY + (ry - 4) * Math.sin(a) }); }
    const cc = [['#f6f0e6', '#4ab0a8'], ['#f6f0e6', '#f0c04a'], ['#f6f0e6', '#c8a8e8'], ['#f6f0e6', '#5a90d0'], ['#f6f0e6', '#f0a060'], ['#f6f0e6', '#4ab0a8'], ['#f6f0e6', '#f0c04a']], flames = [];
    const cxs = [-0.7, -0.47, -0.22, 0.02, 0.26, 0.49, 0.71], cys = [0.15, -0.6, 0.55, -0.7, 0.6, -0.55, 0.2];
    for (let i = 0; i < 7; i++) { const hh = 68 + 7 * hash(i * 3.7), cx = R * cxs[i], cy = topY + ry * cys[i]; items.push({ k: 'c', i, x: cx, y: cy, h: hh }); }
    // candle index runs left to right, so o.lit = n keeps the n left-most candles burning
    const cand = items.filter(q => q.k === 'c').sort((p, q) => p.x - q.x); cand.forEach((q, j) => { q.j = j; flames[j] = { x: x + q.x * s, y: y + (q.y - q.h - 22) * s }; });
    items.sort((p, q) => p.y - q.y);
    for (const q of items) {
        if (q.k === 'r') { ctx.fillStyle = 'rgba(30,10,0,0.3)'; ellipse(ctx, q.x + 2, q.y + 5, 18, 8); ctx.fill();
            ctx.fillStyle = ptRoomLg(ctx, q.x - 16, q.y - 20, q.x + 14, q.y + 6, [[0, ptRoomTi(cream, 0.75)], [1, ptRoomSh(cream, 0.26)]]); ctx.beginPath(); ctx.moveTo(q.x - 17, q.y + 3); ctx.quadraticCurveTo(q.x - 17, q.y - 12, q.x - 5, q.y - 15); ctx.quadraticCurveTo(q.x, q.y - 24, q.x + 5, q.y - 15); ctx.quadraticCurveTo(q.x + 17, q.y - 12, q.x + 17, q.y + 3); ctx.quadraticCurveTo(q.x, q.y + 11, q.x - 17, q.y + 3); ctx.fill();
            ctx.strokeStyle = ptRoomSh(cream, 0.38, 0.55); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(q.x - 12, q.y); ctx.quadraticCurveTo(q.x - 2, q.y - 6, q.x + 2, q.y - 17); ctx.moveTo(q.x + 13, q.y - 1); ctx.quadraticCurveTo(q.x + 6, q.y - 8, q.x + 3, q.y - 14); ctx.stroke();
            if (q.i % 2 === 0) { ctx.fillStyle = C(gold); ellipse(ctx, q.x, q.y - 18, 5.5, 5.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(ctx, q.x - 1.6, q.y - 19.6, 1.8, 1.8); ctx.fill(); }
        } else {
            const w = 9, h = q.h, k = clamp(lit - q.j), [c0, c1] = cc[q.j];
            ctx.fillStyle = 'rgba(30,10,0,0.35)'; ellipse(ctx, q.x + 2, q.y + 1, 9, 3.6); ctx.fill();
            ctx.fillStyle = C(gold); ellipse(ctx, q.x, q.y, 8, 3.4); ctx.fill();                      // little holder
            ctx.save(); ctx.beginPath(); ctx.rect(q.x - w / 2, q.y - h, w, h); ctx.clip();
            ctx.fillStyle = ptRoomLg(ctx, q.x - w / 2, 0, q.x + w / 2, 0, [[0, ptRoomSh(c0, 0.22)], [0.4, C(c0)], [1, ptRoomSh(c0, 0.3)]]); ctx.fillRect(q.x - w / 2, q.y - h, w, h);
            ctx.strokeStyle = C(c1); ctx.lineWidth = 3.4; for (let yy = -h - 8; yy < 8; yy += 11) { ctx.beginPath(); ctx.moveTo(q.x - w / 2 - 1, q.y + yy + 7); ctx.lineTo(q.x + w / 2 + 1, q.y + yy); ctx.stroke(); }
            ctx.fillStyle = ptRoomLg(ctx, 0, q.y - h, 0, q.y - h + 26, [[0, `rgba(255,220,150,${0.55 * k * wm})`], [1, 'rgba(255,220,150,0)']]); ctx.fillRect(q.x - w / 2, q.y - h, w, 26);
            ctx.restore();
            ctx.fillStyle = ptRoomTi(c0, 0.3); ellipse(ctx, q.x, q.y - h, w / 2, 2); ctx.fill(); ellipse(ctx, q.x - w * 0.36, q.y - h + 7, 2.2, 5); ctx.fill();
            ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(q.x, q.y - h); ctx.quadraticCurveTo(q.x + 1.5, q.y - h - 5, q.x + 0.5 + blow * 2, q.y - h - 9); ctx.stroke();
            if (k > 0.03) ptRoomFlame(ctx, q.x, q.y - h - 6, 1, t, q.j + 1, k, blow);
            else if (lit < 7) {   // a thin thread of smoke from a blown-out wick
                ctx.strokeStyle = C('#d8d0c8', 0.28); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x + 0.5, q.y - h - 10);
                for (let m = 1; m <= 10; m++) { const u = m / 10; ctx.lineTo(q.x + 0.5 + 12 * u * Math.sin(u * 5 + t * 1.4 + q.j * 2) + blow * 30 * u, q.y - h - 10 - 82 * u); } ctx.stroke(); }
        }
    }
    ctx.restore();
    return flames;
}
function ptRoomPlate(ctx, x, y, rx, o = {}) {
    const C = ptRoomC, ry = rx * 0.2;
    ctx.fillStyle = 'rgba(10,4,0,0.36)'; ellipse(ctx, x + 6, y + 5, rx * 1.04, ry * 1.2); ctx.fill();
    ctx.fillStyle = ptRoomSh('#e6ddd0', 0.36); ellipse(ctx, x, y + 4, rx, ry); ctx.fill();
    ctx.fillStyle = ptRoomLg(ctx, x - rx, 0, x + rx, 0, [[0, ptRoomSh('#f4eee2', 0.22)], [0.45, C('#fffaf0')], [1, ptRoomSh('#f4eee2', 0.26)]]); ellipse(ctx, x, y, rx, ry); ctx.fill();
    ctx.strokeStyle = C(o.rim || '#2f9a94', 0.85); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.93, ry * 0.9, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = ptRoomSh('#f4eee2', 0.14); ellipse(ctx, x, y + 1, rx * 0.62, ry * 0.58); ctx.fill();
    if (o.slice) { const sx = x - rx * 0.16, sy = y + 1, w = rx * 0.62, h = rx * 0.4;      // a slice of the cake, seen from the side
        ctx.fillStyle = 'rgba(20,8,0,0.3)'; ellipse(ctx, sx + w / 2 + 4, sy + 2, w * 0.62, ry * 0.45); ctx.fill();
        ctx.fillStyle = C('#e9c88e'); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + w, sy - 3); ctx.lineTo(sx + w, sy - h); ctx.lineTo(sx, sy - h + 2); ctx.fill();
        ctx.fillStyle = C('#f8ecd4'); ctx.fillRect(sx, sy - h * 0.56, w, h * 0.11); ctx.fillStyle = C('#f5e3c2'); ctx.fillRect(sx + w - 5, sy - h, 6, h - 2);
        ctx.fillStyle = C('#55291a'); ctx.beginPath(); ctx.moveTo(sx - 2, sy - h + 3); ctx.lineTo(sx + w + 2, sy - h); ctx.lineTo(sx + w + 2, sy - h - 7); ctx.lineTo(sx - 2, sy - h - 4); ctx.fill(); ellipse(ctx, sx + w * 0.3, sy - h + 5, 4, 8); ctx.fill(); }
    if (o.crumbs) { const r = rngFrom(o.crumbs); for (let i = 0; i < 9; i++) { ctx.fillStyle = C(i % 2 ? '#c89a5a' : '#55291a'); ellipse(ctx, x + (r() - 0.5) * rx * 0.9, y + (r() - 0.5) * ry * 0.8, 2 + r() * 2.5, 1.4 + r()); ctx.fill(); } }
}
function ptRoomFork(ctx, x, y, L, a) {
    const C = ptRoomC; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(10,4,0,0.35)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-L / 2 + 3, 9); ctx.lineTo(L / 2, 9); ctx.stroke();
    ctx.strokeStyle = C('#b8b4ac'); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L * 0.2, 0); ctx.stroke();
    ctx.fillStyle = C('#c8c4bc'); ctx.beginPath(); ctx.moveTo(L * 0.18, -4); ctx.quadraticCurveTo(L * 0.28, -14, L * 0.34, -14); ctx.lineTo(L / 2, -14); ctx.lineTo(L / 2, 14); ctx.lineTo(L * 0.34, 14); ctx.quadraticCurveTo(L * 0.28, 14, L * 0.18, 4); ctx.fill();
    ctx.strokeStyle = ptRoomSh('#b8b4ac', 0.55); ctx.lineWidth = 2.6; for (const k of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(L * 0.36, k * 1.4); ctx.lineTo(L / 2, k * 1.4); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,240,210,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-L / 2 + 4, -1.6); ctx.lineTo(L * 0.16, -1.6); ctx.stroke();
    ctx.restore();
}
function ptRoomGlass(ctx, x, y, s, juice, fill, o = {}) {
    const C = ptRoomC, w0 = 25 * s, w1 = 33 * s, h = 104 * s, ry0 = 5 * s, ry1 = 6.6 * s, fy = y - h * fill, wf = lerp(w0, w1, fill);
    ctx.fillStyle = 'rgba(10,4,0,0.36)'; ellipse(ctx, x + 7 * s, y + 3 * s, w0 * 1.5, ry0 * 1.7); ctx.fill();
    ptRoomSoftEll(ctx, x - 16 * s, y + 5 * s, 44 * s, 9 * s, juice, 0.32 * PT_ROOM_ST.w);      // a caustic of the juice colour on the cloth
    const body = () => { ctx.beginPath(); ctx.moveTo(-w1 + x, y - h); ctx.lineTo(x - w0, y); ctx.ellipse(x, y, w0, ry0, 0, Math.PI, 0, true); ctx.lineTo(x + w1, y - h); ctx.ellipse(x, y - h, w1, ry1, 0, 0, Math.PI, true); ctx.closePath(); };
    body(); ctx.fillStyle = C('#f4ead8', 0.14); ctx.fill();
    if (fill > 0.02) { ctx.beginPath(); ctx.moveTo(x - wf, fy); ctx.lineTo(x - w0 * 0.92, y - 5 * s); ctx.ellipse(x, y - 5 * s, w0 * 0.92, ry0 * 0.9, 0, Math.PI, 0, true); ctx.lineTo(x + wf, fy); ctx.closePath();
        ctx.fillStyle = ptRoomLg(ctx, x - w1, 0, x + w1, 0, [[0, ptRoomSh(juice, 0.3, 0.94)], [0.3, ptRoomTi(juice, 0.22, 0.92)], [0.62, C(juice, 0.92)], [1, ptRoomSh(juice, 0.42, 0.94)]]); ctx.fill();
        ctx.fillStyle = ptRoomTi(juice, 0.36); ellipse(ctx, x, fy, wf, lerp(ry0, ry1, fill)); ctx.fill(); ctx.strokeStyle = ptRoomSh(juice, 0.3, 0.6); ctx.lineWidth = 1.2; ctx.stroke();
        ptRoomSoftEll(ctx, x, y - h * fill * 0.4, w0 * 0.9, h * fill * 0.4, '#ffdc90', 0.3 * PT_ROOM_ST.w); }
    if (o.straw) { ctx.save(); ctx.lineCap = 'butt'; const sx0 = x - w0 * 0.3, sy0 = y - 10 * s, sx1 = x + w1 * 0.9, sy1 = y - h - 52 * s; ctx.strokeStyle = C('#f6f0e6'); ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke(); ctx.strokeStyle = C(o.straw); ctx.setLineDash([7 * s, 7 * s]); ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke(); ctx.restore(); }
    // glass: thick base, rim, reflections
    ctx.fillStyle = C('#f4ead8', 0.28); ctx.beginPath(); ctx.ellipse(x, y - 2 * s, w0, ry0, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C('#fff6e4', 0.6); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(x, y - h, w1, ry1, 0, 0, TAU); ctx.stroke();
    body(); ctx.strokeStyle = C('#fff6e4', 0.34); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(x - w1 * 0.72, y - h * 0.9); ctx.lineTo(x - w1 * 0.56, y - h * 0.9); ctx.lineTo(x - w0 * 0.62, y - h * 0.16); ctx.lineTo(x - w0 * 0.74, y - h * 0.16); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + w0 * 0.5, y - h * 0.8, 3 * s, h * 0.5);
    ctx.fillStyle = `rgba(255,214,140,${0.75 * PT_ROOM_ST.w})`; ellipse(ctx, x + (o.cx > x ? 1 : -1) * w0 * 0.2, y - h * 0.46, 2.6 * s, 6 * s); ctx.fill();      // the candles, reflected
}
function ptRoomJug(ctx, x, y, s, juice) {
    const C = ptRoomC, w = 52 * s, h = 196 * s, fill = 0.62, fy = y - h * fill;
    ctx.fillStyle = 'rgba(10,4,0,0.38)'; ellipse(ctx, x + 10 * s, y + 4 * s, w * 1.4, 12 * s); ctx.fill(); ptRoomSoftEll(ctx, x - 30 * s, y + 8 * s, 80 * s, 14 * s, juice, 0.3 * PT_ROOM_ST.w);
    ctx.strokeStyle = C('#f4ead8', 0.42); ctx.lineWidth = 11 * s; ctx.beginPath(); ctx.moveTo(x + w * 0.9, y - h * 0.82); ctx.bezierCurveTo(x + w * 2.0, y - h * 0.86, x + w * 1.9, y - h * 0.3, x + w * 0.96, y - h * 0.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w * 1.0, y - h * 0.845); ctx.bezierCurveTo(x + w * 2.06, y - h * 0.9, x + w * 2.0, y - h * 0.3, x + w * 1.0, y - h * 0.272); ctx.stroke();
    const body = () => { ctx.beginPath(); ctx.moveTo(x - w * 0.86, y - h); ctx.quadraticCurveTo(x - w * 0.8, y - h * 0.72, x - w, y - h * 0.5); ctx.quadraticCurveTo(x - w * 1.12, y - h * 0.16, x - w * 0.8, y); ctx.ellipse(x, y, w * 0.8, 8 * s, 0, Math.PI, 0, true); ctx.quadraticCurveTo(x + w * 1.12, y - h * 0.16, x + w, y - h * 0.5); ctx.quadraticCurveTo(x + w * 0.8, y - h * 0.72, x + w * 0.86, y - h); ctx.closePath(); };
    body(); ctx.fillStyle = C('#f4ead8', 0.15); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = ptRoomLg(ctx, x - w, 0, x + w, 0, [[0, ptRoomSh(juice, 0.34, 0.94)], [0.3, ptRoomTi(juice, 0.2, 0.92)], [0.6, C(juice, 0.92)], [1, ptRoomSh(juice, 0.45, 0.94)]]); ctx.fillRect(x - w * 1.2, fy, w * 2.4, h); ptRoomSoftEll(ctx, x, y - h * 0.26, w, h * 0.26, '#ffdc90', 0.3 * PT_ROOM_ST.w);
    for (const [ox, oy, rr] of [[-0.3, 0.3, 17], [0.34, 0.16, 15]]) { ctx.fillStyle = C('#f8c860', 0.85); ellipse(ctx, x + ox * w, y - h * oy, rr * s, rr * s * 0.8); ctx.fill(); ctx.strokeStyle = C('#e07a1e', 0.9); ctx.lineWidth = 2.4 * s; ctx.stroke(); }   // slices of orange
    ctx.restore();
    ctx.fillStyle = ptRoomTi(juice, 0.36); ellipse(ctx, x, fy, w * 0.97, 8 * s); ctx.fill();
    ctx.strokeStyle = C('#fff6e4', 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - h, w * 0.86, 8 * s, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = C('#f4ead8', 0.3); ctx.beginPath(); ctx.moveTo(x - w * 0.86, y - h); ctx.lineTo(x - w * 1.16, y - h - 7 * s); ctx.lineTo(x - w * 0.8, y - h + 16 * s); ctx.fill();
    body(); ctx.strokeStyle = C('#fff6e4', 0.36); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.46)'; ctx.beginPath(); ctx.ellipse(x - w * 0.62, y - h * 0.55, 5 * s, h * 0.3, 0.03, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,214,140,${0.7 * PT_ROOM_ST.w})`; ellipse(ctx, x + w * 0.5, y - h * 0.4, 4 * s, 10 * s); ctx.fill();
}
function ptRoomHat(ctx, x, y, s, rot, c1, c2, seed) {
    const C = ptRoomC, h = 150 * s, w = 54 * s;
    ctx.save(); ctx.translate(x, y); if (rot) { ctx.fillStyle = 'rgba(10,4,0,0.34)'; ellipse(ctx, Math.sin(rot) * h * 0.5, 6 * s, h * 0.55, 11 * s); ctx.fill(); } else { ctx.fillStyle = 'rgba(10,4,0,0.36)'; ellipse(ctx, 6 * s, 3 * s, w * 1.25, 11 * s); ctx.fill(); }
    ctx.rotate(rot);
    const cone = () => { ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(-w, 0); ctx.ellipse(0, 0, w, 9 * s, 0, Math.PI, 0, true); ctx.closePath(); };
    cone(); ctx.fillStyle = ptRoomLg(ctx, -w, 0, w, 0, [[0, ptRoomSh(c1, 0.34)], [0.4, ptRoomTi(c1, 0.14)], [1, ptRoomSh(c1, 0.42)]]); ctx.fill();
    ctx.save(); cone(); ctx.clip();
    if (seed % 2) { ctx.strokeStyle = C(c2); ctx.lineWidth = 11 * s; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(0, -k * 28 * s + 8 * s, w * 1.2, 15 * s, -0.24, 0, Math.PI); ctx.stroke(); } }
    else { const r = rngFrom(seed * 13 + 5); ctx.fillStyle = C(c2); for (let k = 0; k < 20; k++) { const u = r(), yy = -h * u * 0.9, xx = (r() - 0.5) * 2 * w * (1 - u); ellipse(ctx, xx, yy, 6 * s, 6 * s); ctx.fill(); } }
    ctx.fillStyle = ptRoomLg(ctx, -w, 0, w, 0, [[0, 'rgba(0,0,0,0.3)'], [0.4, 'rgba(255,240,200,0.16)'], [1, 'rgba(0,0,0,0.34)']]); ctx.fillRect(-w, -h, 2 * w, h + 12 * s);
    ctx.restore();
    ctx.strokeStyle = C('#f0d9a0'); ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.ellipse(0, 0, w, 9 * s, 0, 0, Math.PI); ctx.stroke();
    const r2 = rngFrom(seed); for (let k = 0; k < 12; k++) { const a = r2() * TAU, d = r2() * 9 * s; ctx.fillStyle = k % 2 ? C(c2) : ptRoomTi(c2, 0.3); ellipse(ctx, Math.cos(a) * d, -h - 4 * s + Math.sin(a) * d, 8 * s, 8 * s); ctx.fill(); }
    ctx.restore();
}
function ptRoomBox(ctx, x, y, w, h, d, c, rib) {     // a small present on the table: front face + top face
    const C = ptRoomC;
    ctx.fillStyle = 'rgba(10,4,0,0.4)'; ellipse(ctx, x + 8, y + 3, w * 0.72, 10); ctx.fill();
    ctx.fillStyle = ptRoomLg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, ptRoomSh(c, 0.26)], [0.5, C(c)], [1, ptRoomSh(c, 0.4)]]); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = ptRoomTi(c, 0.5, 0.5); for (let j = 0; j < h / 14 - 0.5; j++) for (let i = 0; i < w / 14 - 0.5; i++) { ellipse(ctx, x - w / 2 + 7 + i * 14 + (j % 2) * 5, y - h + 7 + j * 14, 2.2, 2.2); ctx.fill(); }
    ctx.fillStyle = ptRoomTi(c, 0.22); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w / 2 + d * 0.9, y - h - d); ctx.lineTo(x + w / 2 - d * 0.9, y - h - d); ctx.lineTo(x + w / 2, y - h); ctx.fill();
    ctx.fillStyle = C(rib); ctx.fillRect(x - 7, y - h, 14, h); ctx.beginPath(); ctx.moveTo(x - 7, y - h); ctx.lineTo(x - 5, y - h - d); ctx.lineTo(x + 5, y - h - d); ctx.lineTo(x + 7, y - h); ctx.fill(); ctx.fillRect(x - w / 2, y - h * 0.58, w, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - w / 2, y - 9, w, 9);
    ctx.strokeStyle = ptRoomSh(c, 0.7, 0.8); ctx.lineWidth = 1.8; ctx.strokeRect(x - w / 2, y - h, w, h);
    const by = y - h - d * 0.6; for (const sd of [-1, 1]) { ctx.fillStyle = sd < 0 ? ptRoomTi(rib, 0.2) : C(rib); ctx.beginPath(); ctx.moveTo(x, by); ctx.bezierCurveTo(x + sd * 10, by - 30, x + sd * 40, by - 24, x + sd * 34, by - 3); ctx.bezierCurveTo(x + sd * 26, by + 6, x + sd * 8, by + 3, x, by); ctx.fill(); ctx.strokeStyle = ptRoomSh(rib, 0.5, 0.8); ctx.lineWidth = 1.4; ctx.stroke(); }
    ctx.fillStyle = ptRoomTi(rib, 0.3); ellipse(ctx, x, by - 2, 7, 6); ctx.fill();
}
function ptRoomNapkin(ctx, x, y, s, c, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.rotate(a);
    ctx.fillStyle = 'rgba(10,4,0,0.3)'; ctx.fillRect(-52 * s + 5, -52 * s + 16, 104 * s, 104 * s);
    ctx.fillStyle = ptRoomC(c); ctx.fillRect(-52 * s, -52 * s, 104 * s, 104 * s);
    ctx.fillStyle = ptRoomTi(c, 0.2); ctx.beginPath(); ctx.moveTo(-52 * s, -52 * s); ctx.lineTo(52 * s, -52 * s); ctx.lineTo(-52 * s, 52 * s); ctx.fill();
    ctx.strokeStyle = ptRoomSh(c, 0.4, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(52 * s, -52 * s); ctx.lineTo(-52 * s, 52 * s); ctx.stroke(); ctx.strokeStyle = ptRoomTi(c, 0.5, 0.7); ctx.setLineDash([5, 5]); ctx.strokeRect(-46 * s, -46 * s, 92 * s, 92 * s);
    ctx.restore();
}
// ============================================================================ ptTable
function ptTable(ctx, t, o = {}) {
    const warm = PT_ROOM_ST.w = clamp(o.warm ?? 1), C = ptRoomC, lit = o.lit ?? 7, cakeX = o.cakeX ?? 540, yF = 1180, yN = 1300, X0 = -460, X1 = 1540, vx = 540, vy = 640;
    const cloth = '#e6d3ae', litK = clamp(lit / 4) * warm * bd2Flick(t, 5, 0.5), px = (x, y) => vx + (x - vx) * (y - vy) / (yN - vy);
    let flames = [];
    ctx.save();
    // ---- under the table: darkness
    ctx.fillStyle = '#0c0705'; ctx.fillRect(X0, 1820, X1 - X0, 480);
    // ---- the top of the table: cloth in perspective, lit by the candles
    ctx.fillStyle = ptRoomLg(ctx, 0, yF, 0, yN, [[0, ptRoomSh(cloth, 0.46)], [0.5, ptRoomSh(cloth, 0.3)], [1, ptRoomSh(cloth, 0.2)]]); ctx.fillRect(X0, yF, X1 - X0, yN - yF);
    ctx.save(); ctx.beginPath(); ctx.rect(X0, yF, X1 - X0, yN - yF); ctx.clip();
    // woven check: bands that converge to the vanishing point and bands across
    ctx.strokeStyle = C('#b8683a', 0.2); for (let k = -16; k <= 16; k++) { const xn = vx + k * 124; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px(xn, yF), yF); ctx.lineTo(xn, yN); ctx.stroke(); }
    ctx.strokeStyle = C('#f8ecd0', 0.16); for (let k = -16; k <= 16; k++) { const xn = vx + k * 124 + 62; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px(xn, yF), yF); ctx.lineTo(xn, yN); ctx.stroke(); }
    for (const [yy, hh] of [[1190, 5], [1207, 7], [1230, 9], [1260, 12]]) { ctx.fillStyle = C('#b8683a', 0.2); ctx.fillRect(X0, yy, X1 - X0, hh); }
    // the candle pool
    ctx.globalCompositeOperation = 'lighter'; ptRoomSoftEll(ctx, cakeX, 1246, 620, 120, '#ffb860', 0.42 * litK); ptRoomSoftEll(ctx, cakeX, 1246, 300, 60, '#ffd898', 0.3 * litK); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ptRoomLg(ctx, 0, yF, 0, yF + 26, [[0, 'rgba(14,6,0,0.5)'], [1, 'rgba(14,6,0,0)']]); ctx.fillRect(X0, yF, X1 - X0, 26);
    ctx.restore();
    ctx.fillStyle = C('#fff0d0', 0.2); ctx.fillRect(X0, yF, X1 - X0, 2);
    // ---- the cloth hanging down in front: folds, a woven border, a scalloped hem
    const hemY = x => 1856 + 13 * Math.sin(x / 61 + 0.7) + 7 * Math.sin(x / 23);
    ctx.beginPath(); ctx.moveTo(X0, yN); ctx.lineTo(X1, yN); for (let x = X1; x >= X0; x -= 20) ctx.lineTo(x, hemY(x)); ctx.closePath();
    ctx.fillStyle = ptRoomLg(ctx, 0, yN, 0, 1870, [[0, ptRoomSh(cloth, 0.26)], [0.12, ptRoomSh(cloth, 0.4)], [0.55, ptRoomSh(cloth, 0.58)], [1, ptRoomSh(cloth, 0.76)]]); ctx.fill();
    ctx.save(); ctx.clip();
    const rf = rngFrom(2024); let fx = X0;
    while (fx < X1) { const w = 46 + rf() * 86, dk = rf() < 0.5, a1 = 0.2 + rf() * 0.16, a2 = (0.07 + rf() * 0.07) * (0.4 + 0.6 * warm);
        ctx.fillStyle = ptRoomLg(ctx, fx, 0, fx + w, 0, dk ? [[0, 'rgba(20,8,2,0)'], [0.5, `rgba(20,8,2,${a1})`], [1, 'rgba(20,8,2,0)']] : [[0, 'rgba(255,228,180,0)'], [0.5, `rgba(255,228,180,${a2})`], [1, 'rgba(255,228,180,0)']]);
        ctx.beginPath(); ctx.moveTo(fx + w * 0.42, yN + 4); ctx.lineTo(fx - w * 0.1, 1900); ctx.lineTo(fx + w * 1.1, 1900); ctx.lineTo(fx + w * 0.58, yN + 4); ctx.fill(); fx += w * (0.55 + rf() * 0.5); }
    ctx.globalCompositeOperation = 'lighter'; ptRoomSoftEll(ctx, cakeX, yN, 560, 250, '#ffb060', 0.2 * litK); ctx.globalCompositeOperation = 'source-over';
    for (const [dy, lw] of [[-64, 15], [-42, 4], [-86, 4]]) { ctx.strokeStyle = C('#b8683a', 0.42); ctx.lineWidth = lw; ctx.beginPath(); for (let x = X0; x <= X1; x += 20) { const y = hemY(x) + dy; x === X0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
    for (let x = X0; x < X1; x += 34) { ctx.fillStyle = ptRoomSh(cloth, 0.72); ctx.beginPath(); ctx.arc(x + 17, hemY(x + 17) - 2, 17, 0, Math.PI); ctx.fill(); ctx.fillStyle = 'rgba(8,3,0,0.6)'; ellipse(ctx, x + 17, hemY(x + 17) + 3, 3.4, 3.4); ctx.fill(); }
    // the edge of the table: a light roll of cloth and the shadow under it
    ctx.fillStyle = ptRoomLg(ctx, 0, yN - 5, 0, yN + 40, [[0, ptRoomTi(cloth, 0.1, 0.75)], [0.16, ptRoomSh(cloth, 0.2, 0.5)], [0.3, 'rgba(20,8,2,0.34)'], [1, 'rgba(20,8,2,0)']]); ctx.fillRect(X0, yN - 5, X1 - X0, 45);
    // confetti lying on the cloth
    const rc = rngFrom(606);
    for (let i = 0; i < 74; i++) { const x = X0 + rc() * (X1 - X0), y = yF + 12 + rc() * (yN - yF - 18), c = PT_ROOM_PARTY[i % 6], a = rc() * Math.PI, sc = 0.7 + (y - yF) / 150;
        ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.rotate(a); ctx.fillStyle = 'rgba(10,4,0,0.3)'; ctx.fillRect(-6 * sc + 2, -4 * sc + 5, 12 * sc, 8 * sc); ctx.fillStyle = C(c); if (i % 3) ctx.fillRect(-6 * sc, -4 * sc, 12 * sc, 8 * sc); else { ellipse(ctx, 0, 0, 6 * sc, 6 * sc); ctx.fill(); } ctx.restore(); }
    // a curl of streamer that fell on the table
    ptRoomStreamer(ctx, u => [cakeX + 250 + u * 170, 1290 - 9 * Math.sin(u * 9) - u * 12], 190, C('#b99ad8'), C('#7a62a0'), 9, 0.5);
    // ---- things on the table, back to front
    const juice = '#f0a22e', apple = '#d8b23a';
    const things = [
        [1196, () => ptRoomJug(ctx, cakeX - 512, 1198, 0.9, juice)],
        [1200, () => ptRoomHat(ctx, cakeX + 258, 1204, 0.8, 0, '#2f9a94', '#f1e1c4', 3)],
        [1202, () => ptRoomGlass(ctx, cakeX - 404, 1204, 0.84, apple, 0.55, { cx: cakeX })],
        [1203, () => ptRoomGlass(ctx, cakeX + 494, 1205, 0.84, juice, 0.7, { cx: cakeX, straw: '#2f9a94' })],
        [1204, () => { ptRoomGlass(ctx, cakeX - 800, 1206, 0.84, juice, 0.4, { cx: cakeX }); ptRoomHat(ctx, cakeX + 800, 1208, 0.8, 0, '#b99ad8', '#f1e1c4', 4); ptRoomJug(ctx, cakeX + 920, 1204, 0.86, apple); }],
        [1222, () => ptRoomBox(ctx, cakeX + 372, 1226, 104, 70, 16, '#e6b23e', '#2f8a86')],
        [1246, () => { flames = ptCake(ctx, cakeX, 1247, 1, t, { lit, warm, blow: o.blow }); }],
        [1250, () => { ptRoomPlate(ctx, cakeX - 290, 1254, 92, { slice: true, rim: '#2f9a94' }); ptRoomFork(ctx, cakeX - 300, 1281, 120, 0.06); }],
        [1252, () => { ptRoomNapkin(ctx, cakeX - 640, 1260, 1, '#2f8a86', 0.5); ptRoomPlate(ctx, cakeX - 690, 1262, 90, { crumbs: 4, rim: '#e9b33c' }); ptRoomFork(ctx, cakeX - 640, 1259, 116, -0.3); }],
        [1258, () => { ptRoomNapkin(ctx, cakeX + 222, 1268, 0.95, '#e9b33c', 0.24); ptRoomFork(ctx, cakeX + 226, 1266, 118, -0.12); }],
        [1262, () => ptRoomHat(ctx, cakeX - 452, 1272, 0.86, 1.33, '#e9b33c', '#3b7dbd', 1)],
        [1264, () => { ptRoomPlate(ctx, cakeX + 520, 1266, 96, { crumbs: 9, rim: '#b99ad8' }); ptRoomFork(ctx, cakeX + 404, 1284, 116, 0.2); }],
        [1270, () => ptRoomGlass(ctx, cakeX + 660, 1274, 0.98, apple, 0.6, { cx: cakeX, straw: '#e9b33c' })],
        [1272, () => { ptRoomPlate(ctx, cakeX + 860, 1268, 92, { slice: true, rim: '#2f9a94' }); ptRoomGlass(ctx, cakeX - 884, 1276, 0.98, apple, 0.75, { cx: cakeX }); }],
    ];
    things.sort((a, b) => a[0] - b[0]); for (const th of things) { PT_ROOM_ST.w = warm; th[1](); }
    ctx.restore(); PT_ROOM_ST.w = 1;
    return { cake: { x: cakeX - 190, y: 1247 - 313, w: 380, h: 329 }, candles: flames, top: yF, edge: yN };
}
// ============================================================================ ptRoomFg (out-of-focus edges)
function ptRoomFg(ctx, t, o = {}) {
    PT_ROOM_ST.w = clamp(o.warm ?? 1); const C = ptRoomC;
    ctx.save();
    // top: a crepe swag across the upper edge and a curl
    ptRoomStreamer(ctx, u => [lerp(-160, 1240, u), -30 + 135 * 4 * u * (1 - u) + 6 * Math.sin(t * 0.7 + u * 4)], 1500, C('#c98a2a'), C('#6e4712'), 34, 0.9, 150);
    ptRoomStreamer(ctx, u => [96 + 26 * Math.sin(u * 7 + 1) * (0.4 + u) + 26 * u * Math.sin(t * 0.8), 60 + u * 300], 380, C('#2a7f7a'), C('#144441'), 26, 2.1, 60);
    // right edge: a big balloon and its string
    const s = ptRoomSway(t, 21, 2.2), bx = 1136 + s[0], by = 430 + s[1], br = 190;
    ptRoomString(ctx, bx, by + br * 1.3, 1066, 2000, 26, C('#d8ccb4', 0.9), 5);
    ptRoomBalloon(ctx, bx, by, br, '#d9a531', { lx: -1 });
    ctx.fillStyle = 'rgba(20,8,2,0.28)'; ptRoomBalloonPath(ctx, bx, by, br); ctx.fill();
    // bottom-left: the back of a guest (shoulder, neck, hair in a bun), breathing and nodding a little
    const bob = 5 * Math.sin(t * 1.3) + 4 * Math.exp(-ptRoomBeatPh(t, 0.05, 2) * 4);
    ctx.save(); ctx.translate(46 + 5 * Math.sin(t * 0.5), 1668 + bob);
    ctx.fillStyle = ptRoomLg(ctx, -300, 0, 330, 0, [[0, ptRoomSh('#35506a', 0.7)], [0.7, ptRoomSh('#35506a', 0.5)], [1, ptRoomSh('#35506a', 0.2)]]); ctx.beginPath(); ctx.moveTo(-320, 420); ctx.quadraticCurveTo(-300, 150, -90, 104); ctx.quadraticCurveTo(170, 96, 318, 236); ctx.quadraticCurveTo(362, 300, 356, 420); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ptRoomSh('#c9906c', 0.42); ctx.beginPath(); ctx.moveTo(-80, 134); ctx.lineTo(-52, -30); ctx.lineTo(84, -30); ctx.lineTo(100, 122); ctx.quadraticCurveTo(10, 150, -80, 134); ctx.fill();
    ctx.fillStyle = ptRoomSh('#3a2216', 0.3); ctx.beginPath(); ctx.ellipse(8, -132, 152, 168, 0, 0, TAU); ctx.fill(); ellipse(ctx, 40, -292, 76, 62); ctx.fill();
    ctx.strokeStyle = C('#ffc884', 0.4); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(8, -132, 146, 162, 0, -1.25, 0.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(150, 136); ctx.quadraticCurveTo(262, 180, 322, 250); ctx.stroke();
    ctx.restore();
    // bottom-right: the tip of a party hat on a child's head
    ctx.save(); ctx.translate(1010 + 6 * Math.sin(t * 1.1 + 2), 1836 - 12 * Math.abs(Math.sin(Math.PI * ptRoomBeatPh(t, 0.2, 2)))); ctx.rotate(0.1 + 0.05 * Math.sin(t * 1.1));
    ctx.fillStyle = ptRoomSh('#7a4a26', 0.5); ctx.beginPath(); ctx.ellipse(0, 120, 190, 150, 0, 0, TAU); ctx.fill();
    ptRoomHat(ctx, -6, 10, 1.55, 0, '#3b7dbd', '#f1e1c4', 2);
    ctx.fillStyle = 'rgba(20,8,2,0.3)'; ctx.beginPath(); ctx.moveTo(-6, -232); ctx.lineTo(-96, 16); ctx.lineTo(84, 16); ctx.fill();
    ctx.restore();
    ctx.restore(); PT_ROOM_ST.w = 1;
}
// ============================================================================ ptConfetti (ambient, slow)
function ptConfetti(ctx, t, o = {}) {
    const n = o.n ?? 26, A = o.area || [0, 0, W, H], warm = PT_ROOM_ST.w = clamp(o.warm ?? 1), r = rngFrom(o.seed || 4242), a0 = o.a ?? 1;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const x0 = r(), y0 = r(), sp = 16 + r() * 30, sw = 14 + r() * 30, ph = r() * TAU, sz = 5 + r() * 7, c = PT_ROOM_PARTY[Math.floor(r() * 6)], fl = 1.2 + r() * 2.4, kind = r();
        const y = A[1] + (((y0 * A[3] + t * sp) % A[3]) + A[3]) % A[3], x = A[0] + x0 * A[2] + sw * Math.sin(t * 0.7 * (0.6 + x0) + ph), edge = Math.min(1, (y - A[1]) / 90, (A[1] + A[3] - y) / 90);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ph + t * (0.5 + x0)); ctx.scale(1, Math.cos(t * fl + ph)); ctx.globalAlpha = clamp(edge) * 0.8 * a0;
        ctx.fillStyle = ptRoomC(c); if (kind < 0.6) ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); else { ellipse(ctx, 0, 0, sz * 0.8, sz * 0.8); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 0.35); ctx.restore();
    }
    // dust motes that catch the warm light
    for (let i = 0; i < Math.round(n * 1.4); i++) { const x0 = r(), y0 = r(), sp = 5 + r() * 9, tw = 0.5 + 0.5 * Math.sin(t * (0.6 + r() * 1.6) + i), x = A[0] + (((x0 * A[2] + t * sp + 24 * Math.sin(t * 0.3 + i)) % A[2]) + A[2]) % A[2], y = A[1] + (((y0 * A[3] - t * sp * 0.6) % A[3]) + A[3]) % A[3], s = 1.6 + r() * 2.6;
        ctx.fillStyle = col(mix('#c0cce0', '#ffe0b0', warm), 0.4 * tw * a0); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    ctx.restore(); PT_ROOM_ST.w = 1;
}
// ============================================================================ ptRoomLights
function ptRoomLights(cam, o = {}) {
    const d = o.depthBack ?? 0.6, warm = clamp(o.warm ?? 1), t = o.t || 0, lit = o.lit ?? 7, zb = bd2Zoom(cam, d), z1 = bd2Zoom(cam, 1);
    const P = (dep, x, y) => bd2Scr(cam, dep, x, y), hx = c => '#' + mix('#93a6c4', c, warm).map(v => v.toString(16).padStart(2, '0')).join('');
    const lamp = P(d, PT_ROOM_LAMP.x, PT_ROOM_LAMP.y - 10), win = P(d, PT_ROOM_WINDOW.x, PT_ROOM_WINDOW.y), sc = P(d, PT_ROOM_SCONCE.x, PT_ROOM_SCONCE.y + 40), ck = P(1, o.cakeX ?? 540, 1010);
    const fk = bd2Flick(t, 5, 0.7), ckK = clamp(lit / 3.5) * (0.35 + 0.65 * warm);
    return [
        { x: lamp[0], y: lamp[1], r: 760 * zb, c: hx('#ffb468'), k: lerp(0.62, 1, warm), bloom: 170 * zb, name: 'lamp' },
        { x: lamp[0], y: lamp[1] - 330 * zb, r: 520 * zb, c: hx('#ff9c50'), k: 0.38 * lerp(0.6, 1, warm), name: 'lampUp' },
        { x: ck[0], y: ck[1], r: 640 * z1, c: hx('#ffc078'), k: 0.95 * fk * ckK, bloom: ckK > 0.05 ? 110 * z1 : 0, name: 'candles' },
        { x: ck[0], y: ck[1] + 250 * z1, r: 760 * z1, c: hx('#ff9a50'), k: 0.42 * fk * ckK, sy: 0.6, name: 'candleCloth' },
        { x: win[0], y: win[1], r: 430 * zb, c: '#5878c0', k: lerp(0.62, 0.4, warm), name: 'window' },
        { x: sc[0], y: sc[1], r: 400 * zb, c: hx('#ffa860'), k: 0.6 * lerp(0.5, 1, warm), name: 'hall' },
    ];
}
// ============================================================================ lab previews
PT_LAB.room = (ctx, t, a) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, a.cam || {});
    layer(ctx, cam, 0.6, () => ptRoomBack(ctx, t, a)); layer(ctx, cam, 1, () => ptTable(ctx, t, a));
    if (a.fg !== false) soft(ctx, 'ptfg', a.fgBlur ?? 3, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, a)));
    ptConfetti(ctx, t, a);
    bd2Light(ctx, a.amb || col(mix('#262a36', '#3a2a26', a.warm ?? 1)), ptRoomLights(cam, Object.assign({ t }, a)));
    layer(ctx, cam, 0.6, () => ptBalloonPop(ctx, t, a.popT ?? 99, a));
};
PT_LAB.roomback = (ctx, t, a) => { ptRoomBack(ctx, t, a); ptBalloonPop(ctx, t, a.popT ?? 99, a); };
PT_LAB.roomblur = (ctx, t, a) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, a.cam || {});
    soft(ctx, 'ptbk', a.blur ?? 5, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, a))); layer(ctx, cam, 1, () => ptTable(ctx, t, a));
    bd2Light(ctx, a.amb || '#3a2a26', ptRoomLights(cam, Object.assign({ t }, a)));
};
PT_LAB.roomtable = (ctx, t, a) => { ctx.fillStyle = '#2a1a12'; ctx.fillRect(0, 0, W, H); ptTable(ctx, t, a); };
PT_LAB.roomcake = (ctx, t, a) => { ctx.fillStyle = ptRoomLg(ctx, 0, 0, 0, H, [[0, '#2a1810'], [1, '#120a06']]); ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#6a5038'; ctx.fillRect(0, 1380, W, 540); const f = ptCake(ctx, 540, 1400, a.s ?? 2.4, t, a); PT_ROOM_ST.w = 1; bd2Light(ctx, '#4a362c', f.map((p, i) => ({ x: p.x, y: p.y + 200, r: 900, c: '#ffc078', k: 0.3 * clamp((a.lit ?? 7) - i) }))); };
PT_LAB.roomfg = (ctx, t, a) => { ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, W, H); ptRoomFg(ctx, t, a); };
PT_LAB.roomperf = (ctx, t, a) => { const cam = { x: 0, y: 0, z: 1, r: 0 }, T = {}, n = 20, tm = (k, fn) => { const t0 = performance.now(); for (let i = 0; i < n; i++) fn(t + i / 60); T[k] = ((performance.now() - t0) / n).toFixed(1); };
    ptRoomBack(ctx, t, a); tm('back', tt => ptRoomBack(ctx, tt, a)); tm('backNoGuests', tt => ptRoomBack(ctx, tt, { guests: false })); tm('backCold', tt => ptRoomBack(ctx, tt, { warm: 0.4 })); tm('table', tt => ptTable(ctx, tt, a)); tm('fg', tt => ptRoomFg(ctx, tt, a)); tm('confetti', tt => ptConfetti(ctx, tt, a)); tm('pop', tt => ptBalloonPop(ctx, 1.1 + (tt - t), 1.0)); tm('full', tt => PT_LAB.room(ctx, tt, a)); tm('back2', tt => ptRoomBack(ctx, tt, a)); tm('full2', tt => PT_LAB.room(ctx, tt, a));
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 500); ctx.fillStyle = '#fff'; ctx.font = '40px monospace'; ctx.textAlign = 'left'; Object.keys(T).forEach((k, i) => ctx.fillText(k + ' ' + T[k] + ' ms', 40, 60 + i * 50)); console.error('PERF ' + JSON.stringify(T)); };
