// ============================================================================
// WHAT ADHD FEELS LIKE · shots 2-3, the bathroom.
//   bt A  3.971 - 6.618  "THE FIRST DISTRACTION"  we are the mirror: Theo brushes his teeth, the phone on the counter
//                         lights up at 5.294, his eyes go to it, the brushing dies out by 6.176 (the hole in the music)
//   bt B  6.618 - 7.500  the phone in his left hand, his point of view: the message (second bubble on 7.059)
//   bt C  7.500 - 8.824  back on him: "oh no", the notebook appears as a thought (7.941), he bolts out screen right, the
//                         notebook swells into the match cut: at 8.824 it is adNotebook(540, 960, 1.0, -0.12)
// ============================================================================
'use strict';
const BT = { x: 540, y: 830, s: 1.55 };

// ---------------------------------------------------------------- the room (painted once, then lit per frame)
function btTiles(x, x0, y0, w, h, sz, c0, c1, seed) {
    const r = rngFrom(seed);
    for (let yy = y0; yy < y0 + h; yy += sz) for (let xx = x0 - ((Math.floor((yy - y0) / sz) % 2) ? sz / 2 : 0); xx < x0 + w; xx += sz) {
        x.fillStyle = csMix(c0, c1, r()); x.fillRect(xx + 2, yy + 2, sz - 4, sz - 4);
        x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(xx + 4, yy + 4, sz - 10, 5); x.fillStyle = 'rgba(0,30,40,0.14)'; x.fillRect(xx + 2, yy + sz - 9, sz - 4, 7);
    }
}
function btRoomPaint(x) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    // upper wall: warm cream paint; lower wall: teal tiles with a border strip
    x.fillStyle = lgr(x, 0, 0, W, 0, [[0, '#cdbd9c'], [0.6, '#ecdcb8'], [1, '#f8e6c0']]); x.fillRect(-100, -100, W + 200, 900);
    x.fillStyle = '#2a6a70'; x.fillRect(-100, 760, W + 200, 1300); btTiles(x, -100, 760, W + 200, 1260, 92, '#3f8f92', '#57a9a6', 5);
    x.fillStyle = '#f2ead8'; x.fillRect(-100, 742, W + 200, 30); x.fillStyle = '#e8935a'; x.fillRect(-100, 750, W + 200, 9); x.strokeStyle = csA(CS_INK, 0.5); x.lineWidth = 3; x.strokeRect(-100, 742, W + 200, 30);
    // window, screen right: frosted glass full of morning
    x.fillStyle = '#f7efe0'; x.beginPath(); x.roundRect(668, 150, 400, 560, 10); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 5; x.stroke();
    x.fillStyle = lgr(x, 0, 180, 0, 690, [[0, '#fff6d8'], [0.55, '#ffd58e'], [1, '#ffb066']]); x.fillRect(694, 176, 348, 508);
    { const r = rngFrom(31); for (let i = 0; i < 240; i++) { x.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.2})`; ellipse(x, 694 + r() * 348, 176 + r() * 508, 3 + r() * 9, 3 + r() * 9); x.fill(); } }
    x.fillStyle = 'rgba(70,120,90,0.4)'; x.beginPath(); x.moveTo(694, 684); x.quadraticCurveTo(760, 520, 820, 600); x.quadraticCurveTo(900, 470, 1042, 560); x.lineTo(1042, 684); x.fill();   // a tree's blur behind the glass
    x.strokeStyle = '#f7efe0'; x.lineWidth = 18; x.beginPath(); x.moveTo(868, 176); x.lineTo(868, 684); x.moveTo(694, 400); x.lineTo(1042, 400); x.stroke();
    x.strokeStyle = csA(CS_INK, 0.6); x.lineWidth = 3; x.strokeRect(694, 176, 348, 508);
    x.fillStyle = '#f7efe0'; x.fillRect(650, 704, 436, 30); x.strokeRect(650, 704, 436, 30);
    // on the sill: a fern in a terracotta pot, a candle
    x.fillStyle = '#c96a3e'; x.beginPath(); x.moveTo(936, 640); x.lineTo(1012, 640); x.lineTo(1000, 704); x.lineTo(948, 704); x.closePath(); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 3.5; x.stroke();
    { const r = rngFrom(8); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.27, L = 90 + r() * 50, ex = 974 + Math.cos(a) * L, ey = 640 + Math.sin(a) * L * 0.9 + Math.abs(i - 5) * 9;
        x.strokeStyle = '#2f6a3c'; x.lineWidth = 5; x.beginPath(); x.moveTo(974, 640); x.quadraticCurveTo(974 + Math.cos(a) * L * 0.5, 640 + Math.sin(a) * L * 0.8, ex, ey); x.stroke();
        for (let k = 0.25; k < 1; k += 0.12) { const px = lerp(974, ex, k), py = lerp(640, ey, k) - Math.sin(k * 3) * 16; x.fillStyle = r() < 0.5 ? '#3f8a4c' : '#5aa85a'; x.beginPath(); x.ellipse(px, py, 15 * (1 - k * 0.6), 5.5, a + 1.2, 0, TAU); x.fill(); x.beginPath(); x.ellipse(px, py, 15 * (1 - k * 0.6), 5.5, a - 1.2, 0, TAU); x.fill(); } } }
    x.fillStyle = '#f4ecd8'; x.fillRect(720, 652, 40, 52); x.strokeRect(720, 652, 40, 52); x.fillStyle = '#ffb45a'; ellipse(x, 740, 640, 6, 11); x.fill();
    // shelf, screen left: bottles, rolled towels, a rubber duck, a jar of cotton
    x.fillStyle = '#8a5a3a'; x.fillRect(150, 520, 440, 24); x.strokeStyle = CS_INK; x.lineWidth = 3.5; x.strokeRect(150, 520, 440, 24); x.fillStyle = '#5a3a26'; x.fillRect(190, 544, 16, 60); x.fillRect(534, 544, 16, 60);
    [[188, 0, '#e8935a'], [238, 1, '#7a58c8'], [292, 2, '#e8e0d0'], [338, 0, '#3aa0c8']].forEach(([bx, k, c]) => { const bw = 40, bh = 96 + k * 22; x.beginPath(); x.roundRect(bx, 520 - bh, bw, bh, 9); x.fillStyle = lgr(x, bx, 0, bx + bw, 0, [[0, csMix(c, '#000000', 0.25)], [0.5, c], [1, csMix(c, '#ffffff', 0.4)]]); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 3; x.stroke();
        x.fillStyle = '#f4ecd8'; x.fillRect(bx + 6, 520 - bh * 0.6, bw - 12, 26); x.fillStyle = '#3a3a44'; x.fillRect(bx + 12, 520 - bh - 16, bw - 24, 18); x.strokeRect(bx + 12, 520 - bh - 16, bw - 24, 18); });
    for (const [tx, tc] of [[420, '#f2ead8'], [486, '#e8935a']]) { x.beginPath(); x.ellipse(tx + 30, 488, 32, 32, 0, 0, TAU); x.fillStyle = tc; x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 3; x.stroke(); x.strokeStyle = csA(CS_INK, 0.45); x.lineWidth = 2.5; x.beginPath(); for (let a = 0; a < 15; a += 0.2) { const rr = 2 + a * 1.9; x.lineTo(tx + 30 + Math.cos(a) * rr, 488 + Math.sin(a) * rr); } x.stroke(); }
    x.fillStyle = '#ffd23a'; ellipse(x, 404, 500, 20, 15); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 2.5; x.stroke(); ellipse(x, 392, 480, 12, 11); x.fill(); x.stroke(); x.fillStyle = '#ff7a2c'; x.beginPath(); x.moveTo(380, 480); x.lineTo(368, 484); x.lineTo(380, 488); x.fill();
    // a framed print above the shelf, a wall lamp
    x.fillStyle = '#3a2a22'; x.fillRect(250, 190, 210, 170); x.fillStyle = lgr(x, 0, 200, 0, 350, [[0, '#1c2a6a'], [1, '#e8935a']]); x.fillRect(262, 202, 186, 146); x.fillStyle = '#ffe9b8'; ellipse(x, 400, 250, 18, 18); x.fill(); x.fillStyle = '#17203a'; x.beginPath(); x.moveTo(262, 348); x.lineTo(320, 280); x.lineTo(360, 320); x.lineTo(400, 296); x.lineTo(448, 348); x.fill();
    // shower curtain at the far left: vertical folds, a wave print, rings on a rail
    x.fillStyle = '#b8c0c8'; x.fillRect(-100, 96, 330, 10); x.strokeStyle = csA(CS_INK, 0.6); x.lineWidth = 2.5; x.strokeRect(-100, 96, 330, 10);
    for (let i = 0; i < 6; i++) { const fx = -60 + i * 46; x.fillStyle = lgr(x, fx, 0, fx + 46, 0, [[0, '#e8f2f0'], [0.5, '#bcd8d6'], [1, '#8fb8b8']]); x.fillRect(fx, 108, 46, 1900);
        x.strokeStyle = '#8a98a4'; x.lineWidth = 4; x.beginPath(); x.arc(fx + 23, 100, 11, 0, TAU); x.stroke(); }
    x.strokeStyle = 'rgba(232,147,90,0.6)'; x.lineWidth = 8; for (let k = 0; k < 9; k++) { x.beginPath(); for (let xx = -60; xx <= 216; xx += 12) x.lineTo(xx, 260 + k * 190 + Math.sin(xx * 0.06 + k) * 18); x.stroke(); }
    x.strokeStyle = csA(CS_INK, 0.6); x.lineWidth = 4; x.beginPath(); x.moveTo(216, 108); x.lineTo(216, 2000); x.stroke();
    // a striped towel on a hook under the window; a wall socket with a charger cable going down to the counter
    x.fillStyle = '#b8c0c8'; ellipse(x, 950, 800, 13, 13); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.moveTo(900, 806); x.quadraticCurveTo(950, 790, 1004, 806); x.lineTo(1018, 1190); x.quadraticCurveTo(950, 1206, 888, 1190); x.closePath(); x.fillStyle = lgr(x, 888, 0, 1018, 0, [[0, '#d87a48'], [0.5, '#f2a060'], [1, '#ffc88a']]); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 4; x.stroke();
    x.save(); x.clip(); x.fillStyle = '#f7efe0'; for (let k = 0; k < 5; k++) x.fillRect(860, 850 + k * 74, 200, 22); x.strokeStyle = 'rgba(120,50,20,0.35)'; x.lineWidth = 5; for (const fx of [926, 972]) { x.beginPath(); x.moveTo(fx, 810); x.quadraticCurveTo(fx - 8, 1000, fx + 4, 1196); x.stroke(); } x.restore();
    x.fillStyle = '#f4ecd8'; x.beginPath(); x.roundRect(742, 1010, 76, 100, 8); x.fill(); x.strokeStyle = CS_INK; x.lineWidth = 3; x.stroke(); x.fillStyle = '#3a3a44'; ellipse(x, 766, 1048, 6, 6); x.fill(); ellipse(x, 794, 1048, 6, 6); x.fill();
    x.fillStyle = '#f7f7f2'; x.beginPath(); x.roundRect(756, 1066, 48, 44, 6); x.fill(); x.stroke(); x.strokeStyle = '#f0f0ea'; x.lineWidth = 6; x.beginPath(); x.moveTo(780, 1110); x.bezierCurveTo(790, 1300, 700, 1420, 790, 1640); x.stroke();
}
let BT_ROOM = null;
function btRoom() { if (!BT_ROOM) { BT_ROOM = mkCanvas(W + 200, H + 200); const x = BT_ROOM.getContext('2d'); x.translate(100, 100); btRoomPaint(x); } return BT_ROOM; }

// the counter in the foreground: marble top, the sink's rim and tap, toothpaste, a cup with a second brush, soap
function btPhoneFlat(ctx, x, y, s, lit, t, jit = 0) {   // the phone lying on the counter, seen at a low angle
    ctx.save(); ctx.translate(x + jit * 5, y); ctx.rotate(-0.22 + jit * 0.035); ctx.transform(1, 0, -0.42, 0.5, 0, 0); ctx.scale(s, s);
    if (lit > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, 0, 40, 560, [[0, col('#9fd0ff', 0.5 * lit)], [1, col('#9fd0ff', 0)]]); ctx.fillRect(-600, -700, 1200, 1400); ctx.restore(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-112, -214, 240, 452, 36); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-120, -230, 240, 460, 36); ctx.fillStyle = '#1a2030'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-108, -218, 216, 436, 26); ctx.fillStyle = lit > 0.02 ? lgr(ctx, 0, -218, 0, 218, [[0, csMix('#10162a', '#3a2a8a', lit)], [0.6, csMix('#10162a', '#7a4ad8', lit)], [1, csMix('#10162a', '#ff9a6a', lit)]]) : '#0c1020'; ctx.fill();
    if (lit > 0.02) { ctx.globalAlpha = lit; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '300 64px Inter'; ctx.fillText('7:42', 0, -120);
        ctx.beginPath(); ctx.roundRect(-94, -60, 188, 96, 18); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill(); ctx.fillStyle = '#3fb86a'; ellipse(ctx, -66, -30, 15, 15); ctx.fill();
        ctx.fillStyle = '#20263c'; ctx.fillRect(-42, -42, 80, 10); ctx.fillStyle = '#5a6278'; ctx.fillRect(-42, -22, 122, 8); ctx.fillRect(-42, -4, 96, 8); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(-108, -150); ctx.lineTo(40, -218); ctx.lineTo(100, -218); ctx.lineTo(-108, -60); ctx.fill(); }
    ctx.restore();
}
function btCounter(ctx, t, o = {}) {
    const y0 = 1540;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = lgr(ctx, 0, y0, 0, 1960, [[0, '#f4ede0'], [0.25, '#e6dccc'], [1, '#bfb4a4']]); ctx.fillRect(-200, y0, W + 400, 500);
    { const r = rngFrom(17); ctx.strokeStyle = 'rgba(140,128,116,0.25)'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const vx = -100 + r() * (W + 200), vy = y0 + r() * 380; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.bezierCurveTo(vx + 60, vy + 20 * r(), vx + 120, vy - 30 * r(), vx + 220 * r() + 80, vy + 40 * r()); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-200, y0, W + 400, 7); ctx.strokeStyle = csA(CS_INK, 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, y0); ctx.lineTo(W + 200, y0); ctx.stroke();
    // warm sun patch from the window across the counter
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, 1080, 1540, 420, 1920, [[0, 'rgba(255,196,110,0.9)'], [0.6, 'rgba(255,196,110,0.3)'], [1, 'rgba(255,196,110,0)']]); ctx.beginPath(); ctx.moveTo(620, y0); ctx.lineTo(1300, y0); ctx.lineTo(1300, 1960); ctx.lineTo(300, 1960); ctx.closePath(); ctx.fill(); ctx.restore();
    // the basin: an oval rim at the bottom centre, water inside; the chrome tap rising in front of the mirror
    ctx.beginPath(); ctx.ellipse(430, 1880, 360, 150, 0, 0, TAU); ctx.fillStyle = '#fbf8f0'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(430, 1894, 318, 122, 0, 0, TAU); ctx.fillStyle = lgr(ctx, 100, 0, 760, 0, [[0, '#a9bcc4'], [0.5, '#dfe8ea'], [1, '#f4f6f2']]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(388, 1920); ctx.bezierCurveTo(380, 1800, 386, 1700, 430, 1688); ctx.bezierCurveTo(476, 1700, 482, 1800, 474, 1920); ctx.closePath(); ctx.fillStyle = lgr(ctx, 384, 0, 478, 0, [[0, '#6a7a86'], [0.3, '#eef4f6'], [0.55, '#a8b6c0'], [0.8, '#f6fafa'], [1, '#7a8a96']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(430, 1694, 30, 12, 0, 0, TAU); ctx.fillStyle = '#dfe8ea'; ctx.fill(); ctx.stroke();
    { const d = (t * 0.9) % 1; ctx.fillStyle = `rgba(190,230,250,${0.9 - d * 0.5})`; ctx.beginPath(); ctx.ellipse(430, 1930 + d * 0, 5, 7 + d * 3, 0, 0, TAU); ctx.fill(); }
    // toothpaste tube (cap off, a curl of paste), cup with a blue brush, soap pump
    ctx.save(); ctx.translate(120, 1650); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.moveTo(-18, -70); ctx.lineTo(18, -70); ctx.lineTo(34, 60); ctx.lineTo(-34, 60); ctx.closePath(); ctx.fillStyle = lgr(ctx, -34, 0, 34, 0, [[0, '#d8e4ee'], [0.5, '#ffffff'], [1, '#b8c8d8']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#3fb8d8'; ctx.fillRect(-26, -20, 52, 40); ctx.fillStyle = '#ff7a3c'; ctx.fillRect(-26, 20, 52, 10); ctx.fillStyle = '#e8eef2'; ctx.fillRect(-10, -86, 20, 18); ctx.strokeRect(-10, -86, 20, 18);
    ctx.strokeStyle = '#8fe0f0'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -88); ctx.quadraticCurveTo(-6, -104, 6, -110); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#e8eef2'; ellipse(ctx, 60, 1596, 13, 9); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.translate(980, 1560);
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(34, -210); ctx.stroke(); ctx.strokeStyle = '#3a8ad8'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(22, -236, 22, 34); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.strokeRect(22, -236, 22, 34);
    ctx.beginPath(); ctx.moveTo(-50, -120); ctx.lineTo(50, -120); ctx.lineTo(40, 30); ctx.lineTo(-40, 30); ctx.closePath(); ctx.fillStyle = lgr(ctx, -50, 0, 50, 0, [[0, 'rgba(120,200,210,0.75)'], [0.6, 'rgba(190,240,240,0.8)'], [1, 'rgba(255,240,210,0.9)']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(18, -108, 10, 110);
    ctx.restore();
    ctx.restore();
}
// steam / mist drifting up from the sink, lit by the window
function btMist(ctx, t, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) { const ph = hash(i * 3.1) * 10, u = ((t * 0.09 + hash(i)) % 1), x = 240 + hash(i + 5) * 600 + Math.sin(t * 0.5 + ph) * 40, y = 1700 - u * 1100, r = 120 + u * 180;
        ctx.fillStyle = rgr(ctx, x, y, 10, r, [[0, `rgba(255,236,206,${0.085 * k * Math.sin(u * Math.PI)})`], [1, 'rgba(255,236,206,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
    ctx.restore();
}
function btLight(ctx, t) {
    csShafts(ctx, t, [{ x0: 1080, y0: 240, x1: 120, y1: 1300, w0: 110, w1: 300, a: 0.3, col: '#ffe0a8' }, { x0: 1090, y0: 520, x1: 260, y1: 1700, w0: 80, w1: 260, a: 0.2, col: '#ffcf96', ph: 2 }]);
    csDust(ctx, t, { x: 0, y: 150, w: W, h: 1400, n: 60, seed: 11, a: 0.5, size: 2.4, lit: (x, y) => clamp(1.25 - Math.abs((x - 1080) * 0.74 + (y - 240) * 0.67) / 400) });
}

// ---------------------------------------------------------------- shot A: brushing, then the phone
const btStop = t => 1 - smoother(span(t, 5.42, 6.16));                 // how much brushing is left
function btStroke(t) { return Math.sin(t / (BM.beat / 2) * TAU) * btStop(t); }   // two strokes a beat
const btActA = csActor(csKeys([
    [3.97, { yaw: 0.07, pitch: 0.03, roll: 0.035, blink: 0.34, squint: 0.2, browDown: 0.15, lookX: 0.0, lookY: 0.05, jaw: 0.34, oh: 0.2, cheek: 0.25 }],
    [4.6, { yaw: 0.05, roll: 0.05, blink: 0.4 }, 'io'], [5.2, { yaw: 0.08, roll: 0.03, blink: 0.32, lookX: 0, lookY: 0.05, browUp: 0 }, 'io'],
    [5.36, { lookX: 0.0, lookY: 0.05 }, 'h'], [5.42, { lookX: 0.5, lookY: 0.85, blink: 0.1, squint: 0 }, 's'],
    [5.56, { browUpR: 0.5, browUpL: 0.2, browDown: 0 }, 'o'], [5.9, { yaw: 0.2, pitch: 0.12, roll: 0.07, lookX: 0.42, lookY: 0.9 }, 'io'],
    [6.18, { yaw: 0.22, pitch: 0.15, roll: 0.08, browUpR: 0.65, browUpL: 0.45, wide: 0.3, jaw: 0.3 }, 'o'], [6.62, { yaw: 0.23, pitch: 0.16 }, 'io']]),
    { blinks: [[4.5, 0.2, 1], [6.3, 0.14, 1]], breath: { rate: 15, amp: 1 }, drift: 0.008, lag: 1.2, seed: 9 });
function btFoam(ctx, mx, my, s, t, k = 1) {   // toothpaste foam at the lips, one drip running down from the corner
    const r = rngFrom(3); ctx.save();
    for (let i = 0; i < 11; i++) { const a = r() * TAU, d = r() * 20 * s, fr = (5 + r() * 8) * s * k * (0.9 + 0.1 * Math.sin(t * 9 + i)), fx = mx - 16 * s + Math.cos(a) * d * 1.5, fy = my + 4 * s + Math.sin(a) * d * 0.6;
        ctx.fillStyle = '#ffffff'; ellipse(ctx, fx, fy, fr, fr * 0.86); ctx.fill(); ctx.strokeStyle = 'rgba(150,180,200,0.65)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = 'rgba(200,236,246,0.8)'; ellipse(ctx, fx - fr * 0.25, fy - fr * 0.25, fr * 0.3, fr * 0.24); ctx.fill(); }
    const dl = clamp((t - 5.0) / 1.6) * 34 * s; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,180,200,0.65)'; ctx.beginPath(); ctx.roundRect(mx - 34 * s, my + 6 * s, 9 * s, 8 * s + dl, 4.5 * s); ctx.fill(); ctx.stroke();
    ctx.restore();
}
function btTheoBrushing(ctx, t, o = {}) {
    const P = CS_PERS.theo, s = BT.s, ex = btActA(t), st = btStroke(t), hs = s * 0.95, bs = s * 0.8;
    ex.headDx = st * 5; ex.roll = (ex.roll || 0) + st * 0.012; ex.shrugL = 0.35 + 0.08 * Math.abs(st);
    const hx = BT.x + ((ex.headDx || 0)) * s, mouth = [hx - 6 * s + (ex.yaw || 0) * 90 * s, BT.y + 130 * s + (ex.pitch || 0) * 60 * s];
    const low = smoother(span(t, 6.2, 6.62)) * 0;   // (the hand stays at the mouth in this shot)
    const fx = mouth[0] - 250 * bs + 30 * s + st * 20 * s, fy = mouth[1] + 4 * s + st * 3 * s, fr = 0.16 + st * 0.03, fs = s * 1.02;
    const H = adFistArmH(fx, fy, fs, fr);
    const opt = { outfit: 'hoodie', t, twist: 0.06, arms: [{ sd: -1, hand: H, defer: true, noHand: true, elbow: [fx - 150 * s + st * 6 * s, fy + 470 * s], Lu: 400, Lf: 300 }] };
    csFig(ctx, BT.x, BT.y, s, P, ex, CS_LT.amber, t, opt);
    for (const A of opt.deferred || []) csArm(ctx, A);
    adFist(ctx, fx, fy, fs, fr, 'back');
    adToothbrush(ctx, fx + 50 * bs, fy, bs, Math.PI / 2 + fr * 0.4, { foam: 1 });
    btFoam(ctx, mouth[0], mouth[1], s, t);
    adFist(ctx, fx, fy, fs, fr, 'front');
    return { mouth, H, ex };
}
shot(3.971, 6.618, (ctx, u, t, d) => {
    const k = easeInOut(u / d, 2), late = smoother(span(t, 5.4, 6.6));
    const cam = { x: 30 * late, y: -20 + 34 * k + 70 * late, z: 1.0 + 0.07 * k + 0.05 * late, r: 0.012 * late };
    const lit = t < 5.294 ? 0 : clamp((t - 5.294) / 0.06), buzz = pulseAt([5.294, 5.515, 5.625, 5.846, 5.956], t, 0.07) * Math.sin(t * 190);
    layer(ctx, cam, 0.8, () => { ctx.drawImage(btRoom(), -100, -100); btLight(ctx, t); });
    layer(ctx, cam, 1, () => {
        btTheoBrushing(ctx, t);
        if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, 800, 1560, 30, 620, [[0, 'rgba(150,200,255,0.85)'], [1, 'rgba(150,200,255,0)']]); ctx.fillRect(0, 700, W, 1220); ctx.restore(); }   // the screen's light under his chin
    });
    layer(ctx, cam, 0.92, () => btMist(ctx, t));
    layer(ctx, cam, 1.22, () => { btCounter(ctx, t); btPhoneFlat(ctx, 800, 1720, 1.0, lit, t, buzz); });
}, { post: { bloom: 0.3, grade: 'rgba(255,190,120,0.10)', vig: 0.6, grain: 0.05 } });

// ---------------------------------------------------------------- shot B: the message (his point of view)
let BT_FLOOR = null;
function btFloor() {   // the counter and floor from above, far out of focus
    if (BT_FLOOR) return BT_FLOOR;
    const a = mkCanvas(W / 2, H / 2), x = a.getContext('2d'); x.scale(0.5, 0.5);
    x.fillStyle = '#2a6a70'; x.fillRect(0, 0, W, H); btTiles(x, 0, 0, W, H, 150, '#3f8f92', '#57a9a6', 9);
    x.fillStyle = '#ece4d6'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 520); x.lineTo(0, 700); x.fill(); x.fillStyle = '#fbf8f0'; ellipse(x, 300, 250, 330, 230); x.fill(); x.fillStyle = '#c4d2d6'; ellipse(x, 300, 260, 270, 180); x.fill();
    x.fillStyle = '#e8935a'; x.beginPath(); x.roundRect(620, 1180, 420, 600, 40); x.fill(); x.fillStyle = '#f7efe0'; for (let k = 0; k < 5; k++) x.fillRect(620, 1230 + k * 110, 420, 34);   // the bath mat
    x.fillStyle = 'rgba(255,200,120,0.5)'; x.beginPath(); x.moveTo(1080, 300); x.lineTo(1080, 1100); x.lineTo(300, 1920); x.lineTo(0, 1920); x.lineTo(0, 1500); x.fill();
    BT_FLOOR = mkCanvas(W / 2, H / 2); const b = BT_FLOOR.getContext('2d'); b.filter = 'blur(12px)'; b.drawImage(a, -24, -24, W / 2 + 48, H / 2 + 48); return BT_FLOOR;
}
function btFingerTip(ctx, x, y, w, len, rot, S, nail) {   // a fingertip (or thumb) as a rounded capsule, optional nail
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.roundRect(-len, -w / 2, len + w * 0.5, w, w / 2); ctx.fillStyle = CS_INK; ctx.fill();
    ctx.beginPath(); ctx.roundRect(-len + 4, -w / 2 + 4, len + w * 0.5 - 8, w - 8, w / 2 - 4); ctx.fillStyle = lgr(ctx, 0, -w / 2, 0, w / 2, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.4)]]); ctx.fill();
    ctx.strokeStyle = csA(S.dark, 0.35); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-len * 0.42, -w * 0.3); ctx.quadraticCurveTo(-len * 0.46, 0, -len * 0.42, w * 0.3); ctx.stroke();
    if (nail) { ctx.beginPath(); ctx.roundRect(-w * 0.5, -w * 0.3, w * 0.74, w * 0.6, w * 0.24); ctx.fillStyle = '#f8ddd0'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.6); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
}
function btPhoneHeld(ctx, t, u) {
    const S = CS_SKIN.theo, rise = backOut(clamp(u / 0.36), 1.25), buzz = pulseAt([7.059], t, 0.09) * Math.sin(t * 170);
    const px = 560 + Math.sin(t * 1.3) * 6 + buzz * 5, py = lerp(1480, 930, rise) + Math.sin(t * 1.9) * 5, rot = -0.07 + (1 - rise) * 0.16 + buzz * 0.012, sc = lerp(0.84, 1, rise);
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = 'round';
    // the palm and wrist behind the phone, coming up from the hoodie sleeve at the bottom left
    ctx.beginPath(); ctx.moveTo(-330, 520); ctx.bezierCurveTo(-350, 280, -300, 60, -250, -40); ctx.lineTo(120, 380); ctx.bezierCurveTo(60, 600, -20, 760, -40, 1100); ctx.lineTo(-420, 1100); ctx.closePath();
    ctx.fillStyle = lgr(ctx, -340, 0, 100, 0, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.5)]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-470, 760); ctx.quadraticCurveTo(-240, 660, 20, 800); ctx.lineTo(60, 1200); ctx.lineTo(-520, 1200); ctx.closePath(); ctx.fillStyle = lgr(ctx, -470, 0, 40, 0, [[0, '#8cc8bc'], [0.5, '#4d918c'], [1, '#1f4d54']]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(31,77,84,0.6)'; ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-440 + i * 40, 770 - Math.sin(i / 11 * Math.PI) * 70); ctx.lineTo(-450 + i * 42, 850 - Math.sin(i / 11 * Math.PI) * 60); ctx.stroke(); }
    // four fingers wrap the right edge from behind (drawn before the phone: only their tips come over the bezel later)
    // the phone
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-262, -500, 548, 1040, 70); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-270, -520, 540, 1040, 70); ctx.fillStyle = lgr(ctx, -270, 0, 270, 0, [[0, '#2a3248'], [0.5, '#1a2030'], [1, '#0e1220']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-246, -496, 492, 992, 50); ctx.clip();
    ctx.fillStyle = lgr(ctx, 0, -496, 0, 496, [[0, '#141a4a'], [0.45, '#4a2aa8'], [0.8, '#c8508a'], [1, '#ff9a5a']]); ctx.fillRect(-246, -496, 492, 992);   // wallpaper: a dusk sky
    { const r = rngFrom(41); for (let i = 0; i < 46; i++) { ctx.fillStyle = col('#ffffff', 0.35 + 0.5 * r() * (0.6 + 0.4 * Math.sin(t * 3 + i))); ellipse(ctx, -240 + r() * 480, -490 + r() * 560, 1.5 + r() * 2.5, 1.5 + r() * 2.5); ctx.fill(); } }
    adPlanet(ctx, 120, 330, 74, t, { glow: 0, moon: 0, spin: 0.3 });
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '300 132px Inter'; ctx.fillText('7:42', 0, -300); ctx.font = '500 30px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText('Thursday, March 12', 0, -248);
    ctx.fillStyle = '#0a0e1a'; ctx.beginPath(); ctx.roundRect(-62, -484, 124, 30, 15); ctx.fill();
    // notification 1 (on screen from the first frame), notification 2 pops on the downbeat
    const note = (y, k, lines, name) => { if (k <= 0) return; const s2 = backOut(clamp(k), 2.2); ctx.save(); ctx.translate(0, y); ctx.scale(s2, s2); ctx.globalAlpha = clamp(k * 3);
        ctx.beginPath(); ctx.roundRect(-226, -70, 452, 140 + (lines.length - 1) * 50, 30); ctx.fillStyle = 'rgba(250,250,252,0.96)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,26,48,0.25)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#3fb86a'; ctx.beginPath(); ctx.roundRect(-206, -52, 54, 54, 14); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-194, -40, 30, 22, 8); ctx.fill(); ctx.beginPath(); ctx.moveTo(-188, -20); ctx.lineTo(-192, -8); ctx.lineTo(-176, -20); ctx.fill();
        ctx.textAlign = 'left'; ctx.fillStyle = '#141a30'; ctx.font = '800 34px Inter'; ctx.fillText(name, -138, -22); ctx.fillStyle = '#7a8296'; ctx.font = '500 24px Inter'; ctx.textAlign = 'right'; ctx.fillText('now', 206, -24);
        ctx.textAlign = 'left'; ctx.fillStyle = '#141a30'; ctx.font = '700 40px Inter'; lines.forEach((l, i) => ctx.fillText(l, -206, 38 + i * 50)); ctx.restore(); };
    note(-110, 1, ['math homework is', 'due TODAY!!'], 'Maya');
    note(120, (t - 7.059) / 0.2, ['did you finish it??'], 'Maya');
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(-246, -300); ctx.lineTo(40, -496); ctx.lineTo(200, -496); ctx.lineTo(-246, -20); ctx.fill();   // glass reflection
    ctx.restore();
    // fingertips over the right bezel, the thumb over the left edge reaching toward the screen
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.beginPath(); ctx.rect(150, -140 + i * 104, 136, 160); ctx.clip(); btFingerTip(ctx, 236 + i * 4, -60 + i * 104, 74 - i * 5, 110, Math.PI + 0.05 * (i - 1.5), S, false); ctx.restore(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(286, -94 + i * 104 + i * 2); ctx.lineTo(286, -26 + i * 104 - i * 2); ctx.stroke(); }
    const th = 0.25 * smoother(span(t, 7.1, 7.4));
    { // the thumb: a tapered form growing out of the palm at the phone's left edge, its pad resting on the glass
        ctx.save(); ctx.translate(-330, 560); ctx.rotate(-0.08 - th * 0.4); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const tp = () => { ctx.beginPath(); ctx.moveTo(-40, 150); ctx.bezierCurveTo(-50, 40, 0, -60, 70, -150); ctx.bezierCurveTo(110, -200, 150, -262, 196, -284); ctx.bezierCurveTo(240, -300, 272, -262, 256, -222); ctx.bezierCurveTo(236, -170, 200, -110, 170, -40); ctx.bezierCurveTo(150, 20, 130, 90, 120, 170); };
        tp(); ctx.closePath(); ctx.fillStyle = lgr(ctx, -40, -100, 220, 20, [[0, S.light], [0.55, S.base], [1, csMix(S.base, S.dark, 0.35)]]); ctx.fill();
        tp(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
        ctx.save(); ctx.translate(214, -246); ctx.rotate(0.62); ctx.beginPath(); ctx.roundRect(-26, -30, 52, 62, 22); ctx.fillStyle = '#f8ddd0'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
        ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(118, -118); ctx.quadraticCurveTo(150, -110, 176, -124); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30, 10); ctx.quadraticCurveTo(80, 30, 130, 10); ctx.stroke();
        ctx.restore(); }
    ctx.restore();
    return { px, py };
}
shot(6.618, 7.5, (ctx, u, t) => {
    const rise = easeOut(clamp(u / 0.4), 2);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1.25 - 0.12 * rise, 1.25 - 0.12 * rise); ctx.rotate(0.05 - 0.03 * rise); ctx.translate(-W / 2, -H / 2 + 60 * (1 - rise)); ctx.drawImage(btFloor(), -80, -80, W + 160, H + 160); ctx.restore();
    // his other hand, low in the frame and out of focus: the fist with the brush, foam still on it
    csAlphaGroup(ctx, 'btB', 1, c => { const yy = 1640 + 40 * (1 - rise); c.fillStyle = CS_INK; c.beginPath(); c.moveTo(900, yy + 150); c.lineTo(1100, yy + 110); c.lineTo(1200, 1960); c.lineTo(860, 1960); c.fill(); c.fillStyle = '#4d918c'; c.beginPath(); c.moveTo(908, yy + 156); c.lineTo(1094, yy + 118); c.lineTo(1190, 1960); c.lineTo(870, 1960); c.fill(); adFist(c, 1000, yy, 1.9, -0.2, 'back', { flip: true }); adToothbrush(c, 1000 - 60, yy - 20, 1.5, -0.2 - Math.PI / 2 + Math.PI, { foam: 1 }); adFist(c, 1000, yy, 1.9, -0.2, 'front', { flip: true }); }, 'blur(5px)');
    const p = btPhoneHeld(ctx, t, u);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, p.px, p.py, 200, 1100, [[0, 'rgba(160,170,255,0.5)'], [1, 'rgba(160,170,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: t => 0.32 + 0.18 * pulseAt([7.059], t, 0.2), grade: 'rgba(200,190,255,0.08)', vig: 0.7, grain: 0.05 } });

// ---------------------------------------------------------------- shot C: oh no -> the notebook -> out
const BT_C = { x: 500, y: 900, s: 1.9 };
const btActC = csActor(csKeys([
    [7.5, { yaw: 0.2, pitch: 0.2, roll: 0.04, lookX: 0.3, lookY: 0.9, wide: 0.75, browUp: 0.9, jaw: 0.28, oh: 0.5, shoulders: 0.3, headDx: 0 }],
    [7.72, { browUp: 0.6, browIn: 0.7, wide: 0.6, jaw: 0.2, oh: 0.3, shoulders: 0.5 }, 'o'],
    [7.9, { yaw: 0.2, pitch: 0.2, lookX: 0.3, lookY: 0.9 }, 'h'], [8.02, { yaw: 0.26, pitch: -0.1, roll: 0.02, lookX: 0.8, lookY: -0.75, browUp: 0.85, browIn: 0.5, wide: 0.9 }, 's'],
    [8.22, { yaw: 0.2, pitch: -0.06, press: 0.5, oh: 0, jaw: 0.02, browIn: 0.85, browUp: 0.3, wide: 0.3, browDown: 0.3, shoulders: 0.2, headDx: -22, roll: -0.05 }, 'io'],   // the decision + anticipation (dips left)
    [8.36, { yaw: 0.55, pitch: 0.02, roll: 0.09, headDx: 30, lookX: 0.9, lookY: 0 }, 'i'], [8.6, { yaw: 0.75, roll: 0.12, headDx: 60 }, 'l']]),
    { blinks: [[7.62, 0.12, 1], [8.26, 0.12, 1]], breath: { rate: 26, amp: 1.2 }, drift: 0.006, lag: 1.6, seed: 13 });
function btNoteState(t) {   // the thought: born beside his temple, then swelling into the match frame
    const a = t - 7.941; if (a < 0) return null;
    const pop = backOut(clamp(a / 0.26), 2.2), grow = smoother(span(t, 8.5, 8.8)), ping = pulseAt([7.941, 8.162, 8.272, 8.382, 8.603], t, 0.1);
    return { x: lerp(lerp(740, 880, pop) + Math.sin(t * 3) * 6, 540, grow), y: lerp(lerp(560, 300, pop) + Math.cos(t * 2.3) * 6, 960, grow), s: lerp(0.3 * pop * (1 + 0.1 * ping), 1.0, grow), rot: lerp(0.1 + Math.sin(t * 2) * 0.03, -0.12, grow), grow, pop, ping };
}
shot(7.5, 8.824, (ctx, u, t) => {
    const N = btNoteState(t), run = easeIn(span(t, 8.3, 8.62), 2.1), dim = N ? smoother(span(t, 8.5, 8.8)) : 0;
    const cam = { x: 20 + 30 * run, y: 10, z: 1.03 + 0.04 * easeOut(u / 0.5, 2), r: 0.01 - 0.015 * run };
    layer(ctx, cam, 0.8, () => { ctx.save(); ctx.translate(-60, -40); ctx.scale(1.16, 1.16); ctx.drawImage(btRoom(), -100, -100); ctx.restore(); btLight(ctx, t); btMist(ctx, t, 1 + 2 * run); });
    layer(ctx, cam, 1, () => {
        const ex = btActC(t), P = CS_PERS.theo, s = BT_C.s, x = BT_C.x + run * 1500, y = BT_C.y + Math.sin(run * Math.PI) * -30;
        ex.hairLag = (ex.hairLag || 0) - run * 60; ex.wind = run * 1.5;
        // his right hand with the brush, lowered from the mouth; it pumps up as he runs
        const fy = lerp(1560, 1300, backOut(span(t, 8.3, 8.5), 1.5)) + Math.sin(t * 2.1) * 6, fx = x - 300 + run * 60, fs = s * 1.02, fr = -0.55 - run * 0.3, H = adFistArmH(fx, fy, fs, fr);
        const opt = { outfit: 'hoodie', t, twist: 0.1 + run * 0.5, stringLag: -run * 60, arms: [{ sd: -1, hand: H, defer: true, noHand: true, elbow: [fx - 170, fy + 620], Lu: 400, Lf: 300 }] };
        const blurPx = run > 0.25 ? Math.round(run * 14) : 0;
        const drawHim = c => { csFig(c, x, y, s, P, ex, CS_LT.amber, t, opt); for (const A of opt.deferred || []) csArm(c, A); opt.deferred = [];
            adFist(c, fx, fy, fs, fr, 'back'); adToothbrush(c, fx + Math.cos(fr) * 60 * s, fy + Math.sin(fr) * 60 * s, s * 0.8, fr + Math.PI / 2, { foam: 0.8 }); adFist(c, fx, fy, fs, fr, 'front');
            const mx = x - 6 * s + (ex.yaw || 0) * 90 * s, my = y + 130 * s; if (run < 0.3) { c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(150,180,200,0.65)'; c.lineWidth = 1.6; for (const [dx, dy, r] of [[-30, 6, 9], [-40, 16, 6], [-22, 14, 5]]) { ellipse(c, mx + dx, my + dy, r, r * 0.85); c.fill(); c.stroke(); } } };
        if (blurPx) { for (let k = 3; k >= 1; k--) { ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(-k * run * 90, 0); drawHim(ctx); ctx.restore(); } }   // speed ghosts
        drawHim(ctx);
        // the phone's glow from below, the thought's glow from the side
        const pg = 1 - run; ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, 820, 1900, 30, 900, [[0, `rgba(150,190,255,${0.8 * pg})`], [1, 'rgba(150,190,255,0)']]); ctx.fillRect(0, 900, W, 1020);
        if (N) { ctx.fillStyle = rgr(ctx, N.x, N.y, 30, 700, [[0, `rgba(255,200,120,${0.6 * N.pop * (1 - N.grow)})`], [1, 'rgba(255,200,120,0)']]); ctx.fillRect(0, 0, W, H); } ctx.restore();
    });
    // the phone held low at the frame edge (its back to us), dropped out of frame as he goes
    layer(ctx, cam, 1.15, () => { const dy = easeIn(span(t, 8.28, 8.5), 2) * 500; ctx.save(); ctx.translate(850 + easeIn(span(t, 8.3, 8.6), 2) * 500, 1790 + dy); ctx.rotate(0.12);
        ctx.beginPath(); ctx.roundRect(-150, -200, 300, 560, 44); ctx.fillStyle = lgr(ctx, -150, 0, 150, 0, [[0, '#2a3248'], [1, '#141a2a']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#0a0e1a'; ctx.beginPath(); ctx.roundRect(-116, -168, 84, 84, 22); ctx.fill(); ctx.fillStyle = '#3a4a6a'; ellipse(ctx, -92, -144, 12, 12); ctx.fill(); ellipse(ctx, -56, -108, 12, 12); ctx.fill();
        for (let i = 0; i < 4; i++) btFingerTip(ctx, 40 + i * 4, -70 + i * 78, 66 - i * 4, 190, 0.05 * (i - 1.5), CS_SKIN.theo, true);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, -260, 10, 300, [[0, 'rgba(150,190,255,0.4)'], [1, 'rgba(150,190,255,0)']]); ctx.fillRect(-400, -600, 800, 700); ctx.restore(); ctx.restore(); });
    // the thought: sketch lines from his temple, the notebook itself, then the swell into the cut
    if (N) {
        if (dim > 0) { ctx.fillStyle = `rgba(32,38,60,${dim})`; ctx.fillRect(0, 0, W, H); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; const k = N.pop * (1 - smoother(span(t, 8.25, 8.45)));
        for (let i = 0; i < 4; i++) { const u2 = (i + 1) / 5, bx = lerp(690, N.x - 120, u2), by = lerp(700, N.y + 70, u2) + Math.sin(t * 5 + i) * 5; ctx.fillStyle = `rgba(255,214,150,${0.75 * k})`; ellipse(ctx, bx, by, 5 + i * 3.5, 5 + i * 3.5); ctx.fill(); }
        ctx.restore();
        const a = lerp(0.86, 1, N.grow) * clamp((t - 7.941) / 0.06);
        ctx.save(); ctx.globalAlpha = a; adNotebook(ctx, N.x, N.y, N.s, N.rot, { glow: (1 - N.grow) * (0.8 + 0.5 * N.ping), shadow: N.grow > 0.5 ? 1 : 0 }); ctx.restore();
    }
}, { post: { bloom: 0.32, grade: 'rgba(255,190,120,0.09)', vig: 0.62, grain: 0.05 } });
