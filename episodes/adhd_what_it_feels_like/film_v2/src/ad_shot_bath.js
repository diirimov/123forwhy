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

// ---------------------------------------------------------------- shot A (V2): brushing, then the phone
// The stroke: two a beat. Molars first (long strokes, the head of the brush deep in his cheek), a regrip, then the
// front teeth (short quick circles). The phone lights on 5.294: one more half stroke and the hand forgets what it was doing.
const BT_HALF = BM.beat / 2;
function btBrush(t) {
    const stop = 1 - smoother(span(t, 5.33, 5.52)), re = smoother(span(t, 4.66, 4.74)) * (1 - smoother(span(t, 4.8, 4.9))), ph2 = smoother(span(t, 4.68, 4.88));
    const ph = t / BT_HALF * TAU, env = stop * (1 - re) * smoother(span(t, 3.9, 4.05) * 0.5 + 0.5);
    const st = Math.sin(ph) * env, sc = Math.cos(ph) * env;                       // along the brush / a quarter turn later
    return { st, sc, ph2, env, stop, lagSt: Math.sin(ph - 0.9) * env };
}
const btActA = csActor(csKeys([
    [3.97, { yaw: 0.06, pitch: 0.02, roll: 0.05, blink: 0.3, squint: 0.16, browDown: 0.1, browUpR: 0.16, lookX: -0.08, lookY: 0.1, jaw: 0.36, oh: 0.22 }],
    [4.3, { lookX: -0.08, lookY: 0.1 }, 'h'], [4.4, { lookX: 0.34, lookY: -0.34, browUpL: 0.34, blink: 0.18 }, 's'],      // the mind wanders: up and away
    [4.66, { lookX: 0.3, lookY: -0.3, roll: 0.05, yaw: 0.06 }, 'h'], [4.84, { roll: -0.035, yaw: -0.03, pitch: 0.04, lookX: 0, lookY: 0.08, browUpL: 0.1, blink: 0.28, jaw: 0.3, oh: 0.1 }, 'io'],
    [5.36, { lookX: 0, lookY: 0.08 }, 'h'], [5.41, { lookX: 0.46, lookY: 0.86, blink: 0.04, squint: 0 }, 's'],             // the eyes go first
    [5.56, { browUpR: 0.8, browUpL: 0.5, browDown: 0, wide: 0.35 }, 'o'], [5.6, { yaw: -0.03, pitch: 0.04, roll: -0.035 }, 'h'],
    [5.96, { yaw: 0.2, pitch: 0.17, roll: 0.06, lookX: 0.36, lookY: 0.9 }, 'io'],                                           // then the head
    [6.24, { yaw: 0.23, pitch: 0.2, roll: 0.075, browUpR: 0.7, browUpL: 0.6, browIn: 0.3, wide: 0.5, jaw: 0.24, oh: 0.3 }, 'o'], [6.62, { yaw: 0.25, pitch: 0.22 }, 'io']]),
    { blinks: [[4.24, 0.16, 1], [4.8, 0.15, 1], [5.66, 0.13, 1], [6.42, 0.12, 1]], breath: { rate: 15, amp: 1 }, drift: 0.008, lag: 1.2, seed: 9 });
function btTheoBrushing(ctx, t, lit = 0) {
    const P = CS_PERS.theo, S = CS_SKIN.theo, s = BT.s, ex = btActA(t), b = btBrush(t), fs = s * 0.92, bs = s * 0.76;
    const fwd = smoother(span(t, 5.7, 6.3)), out = smoother(span(t, 6.0, 6.26)), low = smoother(span(t, 6.16, 6.6)), jolt = adWobble(t, 5.36, 7, 9);
    // the body: pushed a little by every stroke (late), a dip on the regrip, a lean toward the counter once the phone has him
    ex.lean = b.lagSt * 0.010 + 0.035 * fwd + jolt * 0.012; ex.bodyDx = b.lagSt * 2.5 + 8 * fwd; ex.bodyDy = 10 * pulse(t, 4.74, 0.1) + 22 * fwd; ex.squash = 0.012 * pulse(t, 4.74, 0.1);
    ex.headDx = (ex.headDx || 0) - b.lagSt * 3.2; ex.roll = (ex.roll || 0) + b.lagSt * 0.014; ex.yaw = (ex.yaw || 0) - b.lagSt * 0.012;
    ex.shrugL = 0.34 + 0.1 * b.sc * (1 - b.ph2) + 0.05 * Math.abs(b.st) - 0.3 * low; ex.shrugR = 0.06 * fwd; ex.cheek = (ex.cheek || 0) + 0.2 * (1 - out);
    const B = adBody(BT.x, BT.y, s, ex);
    const mx = BT.x + (ex.headDx || 0) * s - 6 * s + (ex.yaw || 0) * 92 * s, my = BT.y + 131 * s + (ex.pitch || 0) * 62 * s, corner = mx - 15 * s;
    // where the head of the brush is, and the angle of the handle
    let fr = lerp(0.14, 0.03, b.ph2) + b.st * 0.03 + b.sc * 0.022 + jolt * 0.03;
    let tx = mx + lerp(20, -2, b.ph2) * s + b.st * lerp(19, 8, b.ph2) * s, ty = my + 2 * s + b.sc * lerp(2.5, 7, b.ph2) * s;
    tx += out * -112 * s; ty += out * 26 * s; fr += out * -0.1;
    const lowK = low; tx += lowK * -40 * s; ty += lowK * 210 * s; fr += lowK * -0.42;
    const D = 233 * s, fx = tx - Math.cos(fr) * D, fy = ty - Math.sin(fr) * D, H = adGripArmH(fx, fy, fs, fr);
    const el = [fx - 150 * s - b.st * 11 * s + lowK * 40 * s, fy + (470 - Math.abs(b.st) * 5) * s - lowK * 60 * s];
    const opt = { outfit: 'hoodie', t, twist: 0.06 + 0.05 * fwd, arms: [{ sd: -1, hand: H, defer: true, noHand: true, elbow: el, Lu: 400, Lf: 300 }] };
    ctx.save(); B.apply(ctx);
    csFig(ctx, BT.x, BT.y, s, P, ex, CS_LT.amber, t, opt);
    // the cheek, pushed out from inside by the head of the brush
    const ck = (1 - out) * (0.4 + 0.6 * b.env);
    if (ck > 0.02) { const k1 = (1 - b.ph2) * ck, bx = mx - 56 * s + b.st * 12 * s, by = my - 15 * s + b.sc * 3 * s, r = (19 + 3 * b.st) * s;
        if (k1 > 0.02) { ctx.save(); ctx.globalAlpha = k1; ctx.fillStyle = rgr(ctx, bx - r * 0.2, by - r * 0.25, r * 0.1, r * 1.25, [[0, csA(S.light, 0.7)], [0.6, csA(S.light, 0.25)], [1, csA(S.light, 0)]]); ellipse(ctx, bx, by, r * 1.3, r * 1.1); ctx.fill();
            ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx, by, r * 0.98, 0.35, 2.25); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(bx, by, r * 0.62, 3.6, 4.9); ctx.stroke(); ctx.restore(); }
        const k2 = b.ph2 * ck; if (k2 > 0.02) { ctx.save(); ctx.globalAlpha = k2 * 0.8; const ux = mx - 8 * s + b.st * 8 * s, uy = my - 17 * s + b.sc * 4 * s; ctx.fillStyle = rgr(ctx, ux, uy, 2, 22 * s, [[0, csA(S.light, 0.85)], [1, csA(S.light, 0)]]); ellipse(ctx, ux, uy, 26 * s, 13 * s); ctx.fill(); ctx.restore(); } }
    // the shadow his fist and forearm throw on his chest
    adShadow(ctx, fx + 40 * s, fy + 120 * s, 150 * s, 110 * s, 0.26);
    for (const A of opt.deferred || []) csArm(ctx, A);
    adGrip(ctx, fx, fy, fs, fr, 'back');
    const bc = [fx + Math.cos(fr) * 54 * s, fy + Math.sin(fr) * 54 * s];
    ctx.save(); if (out < 0.55) { ctx.beginPath(); ctx.rect(corner - 2000, my - 900, 2000 + lerp(3, 12, b.ph2) * s, 1800); ctx.clip(); }      // the head of the brush is inside his mouth
    adToothbrush(ctx, bc[0], bc[1], bs, Math.PI / 2 + fr, { foam: 1 }); ctx.restore();
    adGrip(ctx, fx, fy, fs, fr, 'front', { squeeze: 0.5 + 0.5 * Math.abs(b.st) });
    // lather at the corner of the mouth; a drip creeps down his chin; a blob stays on the lip when the brush leaves
    const fk = lerp(0.72, 1, clamp((t - 3.97) / 1.4));
    const dl = clamp((t - 4.5) / 1.6) * 30 * s; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,185,205,0.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(corner - 7 * s, my + 6 * s, 5 * s, 6 * s + dl * 0.6, 2.5 * s); ctx.fill(); ctx.stroke(); ellipse(ctx, corner - 4.5 * s, my + 11 * s + dl * 0.6, 3.8 * s, 4.6 * s); ctx.fill(); ctx.stroke();
    adFoam(ctx, corner - 3 * s + b.st * 2 * s, my + 4 * s, 12 * s * lerp(1, 0.8, out), t, 3, fk);
    if (b.ph2 > 0.3) adFoam(ctx, mx + 4 * s, my + 10 * s, 10 * s, t, 8, b.ph2 * 0.8);
    // light that belongs to him: the window on his far side, the phone from below
    ctx.restore();
    return { mx, my, ex };
}
function btTap(ctx, t) {   // he left the water running
    const x = 430, y0 = 1782; ctx.save();
    ctx.fillStyle = lgr(ctx, x - 9, 0, x + 9, 0, [[0, 'rgba(190,225,240,0.75)'], [0.4, 'rgba(255,255,255,0.95)'], [1, 'rgba(150,200,225,0.7)']]); ctx.beginPath(); ctx.moveTo(x - 8, y0); ctx.quadraticCurveTo(x - 5 + Math.sin(t * 23) * 1.2, 1850, x - 9, 1930); ctx.lineTo(x + 9, 1930); ctx.quadraticCurveTo(x + 5 + Math.sin(t * 19 + 1) * 1.2, 1850, x + 8, y0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * 3.1 + i * 0.25) % 1, yy = y0 + u * 150; ctx.beginPath(); ctx.moveTo(x - 3 + i * 2, yy); ctx.lineTo(x - 3 + i * 2, yy + 22); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; ctx.lineWidth = 2.5; ellipse(ctx, x, 1908, 26 + u * 90, 7 + u * 22); ctx.stroke(); }
    ctx.restore();
}
function btReach(ctx, t) {   // his left hand comes over the counter for the phone
    const k = easeInOut(span(t, 6.2, 6.6), 2.2); if (k <= 0) return; const S = CS_SKIN.theo;
    const wx = lerp(960, 838, k), wy = lerp(1500, 1612, k) - Math.sin(k * Math.PI) * 46, hs = lerp(1.05, 1.42, k), rot = Math.PI - 0.34 + 0.2 * k, grab = smoother(span(k, 0.6, 1));
    ctx.save(); ctx.globalAlpha = clamp(k * 8);
    adShadow(ctx, lerp(900, 806, k), 1742, 150 * hs * 0.8, 56, 0.34 * k);
    adSleeve(ctx, 1150, 1392, wx + 14, wy - 18, 200, 118 * hs * 0.8);
    adHandOpen(ctx, wx, wy, hs, rot, { flip: true, curl: [0.12 + 0.3 * grab, 0.16 + 0.34 * grab, 0.2 + 0.34 * grab, 0.26 + 0.3 * grab], spread: 0.5 - 0.2 * grab, thumb: 0.7 - 0.3 * grab });
    ctx.restore();
}
let BT_ROOM_SOFT = null;
function btRoomSoft() { if (!BT_ROOM_SOFT) { const r = btRoom(); BT_ROOM_SOFT = mkCanvas(r.width, r.height); const x = BT_ROOM_SOFT.getContext('2d'); x.filter = 'blur(3.2px)'; x.drawImage(r, 0, 0); x.filter = 'none'; } return BT_ROOM_SOFT; }
function btRoomFx(ctx, t, fx, fy, s) {   // what the light does in the room: his shadow on the tiles, glints, steam on the glass
    adShadow(ctx, fx - 150, fy + 190, 520 * s / 1.55, 640 * s / 1.55, 0.3, 0, '24,50,62');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(77);
    for (let i = 0; i < 16; i++) { const x = 40 + r() * 1000, y = 780 + r() * 760, a = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.3)); ctx.fillStyle = rgr(ctx, x, y, 2, 60, [[0, `rgba(255,240,210,${a})`], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(x - 60, y - 60, 120, 120); }
    ctx.fillStyle = lgr(ctx, 1080, 300, 300, 1100, [[0, 'rgba(255,214,150,0.22)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
shot(3.971, 6.618, (ctx, u, t, d) => {
    const k = easeInOut(u / d, 2), late = smoother(span(t, 5.45, 6.6));
    const cam = { x: 26 * late, y: -20 + 30 * k + 78 * late, z: 1.0 + 0.06 * k + 0.06 * late, r: 0.012 * late };
    const lit = t < 5.294 ? 0 : clamp((t - 5.294) / 0.05), buzz = pulseAt([5.294, 5.515, 5.625, 5.846, 5.956], t, 0.07) * Math.sin(t * 190);
    const focus = smoother(span(t, 5.3, 5.62));   // the lens finds the phone
    layer(ctx, cam, 0.8, () => { ctx.drawImage(btRoomSoft(), -100, -100); btRoomFx(ctx, t, BT.x, BT.y, BT.s); btLight(ctx, t); });
    layer(ctx, cam, 1, () => {
        csAlphaGroup(ctx, 'btA', 1, c => {
            btTheoBrushing(c, t, lit);
            c.save(); c.globalCompositeOperation = 'source-atop';
            c.fillStyle = lgr(c, 1000, 300, 560, 900, [[0, 'rgba(255,214,150,0.42)'], [1, 'rgba(255,214,150,0)']]); c.fillRect(-200, -200, W + 400, H + 400);          // window side
            c.fillStyle = lgr(c, 0, 600, 420, 900, [[0, 'rgba(24,60,84,0.3)'], [1, 'rgba(24,60,84,0)']]); c.fillRect(-200, -200, W + 400, H + 400);                    // the shadow side
            if (lit > 0) { const a = lit * (0.5 + 0.12 * Math.sin(t * 40) * pulseAt([5.294, 5.515, 5.625, 5.846, 5.956], t, 0.07)); c.fillStyle = rgr(c, 800, 1780, 40, 900, [[0, `rgba(150,196,255,${a})`], [0.6, `rgba(150,196,255,${a * 0.3})`], [1, 'rgba(150,196,255,0)']]); c.fillRect(-200, 600, W + 400, 1500); }
            c.restore();
        }, focus > 0.02 ? `blur(${(1.6 * focus).toFixed(2)}px)` : 'blur(0px)');
    });
    layer(ctx, cam, 0.92, () => btMist(ctx, t));
    layer(ctx, cam, 1.22, () => {
        csAlphaGroup(ctx, 'btCtr', 1, c => { btCounter(c, t);
            adShadow(c, 812, 1790, 190, 60, 0.3); btPhoneFlat(c, 800, 1720 - 16 * easeInOut(span(t, 6.5, 6.62), 2), 1.0, lit, t, buzz);
            if (lit > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgr(c, 800, 1700, 30, 520, [[0, `rgba(140,180,255,${0.4 * lit})`], [1, 'rgba(140,180,255,0)']]); c.fillRect(200, 1300, 880, 620); c.restore(); }
            btReach(c, t);
        }, `blur(${(5 * (1 - focus)).toFixed(2)}px)`);
    });
}, { post: { bloom: 0.3, grade: 'rgba(255,190,120,0.10)', vig: 0.6, grain: 0.05 } });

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
shot(6.618, 7.25, (ctx, u, t) => {
    const rise = easeOut(clamp(u / 0.4), 2);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1.25 - 0.12 * rise, 1.25 - 0.12 * rise); ctx.rotate(0.05 - 0.03 * rise); ctx.translate(-W / 2, -H / 2 + 60 * (1 - rise)); ctx.drawImage(btFloor(), -80, -80, W + 160, H + 160); ctx.restore();
    // his other hand, low in the frame and out of focus: the fist with the brush, foam still on it
    csAlphaGroup(ctx, 'btB', 1, c => { const yy = 1640 + 40 * (1 - rise); c.fillStyle = CS_INK; c.beginPath(); c.moveTo(900, yy + 150); c.lineTo(1100, yy + 110); c.lineTo(1200, 1960); c.lineTo(860, 1960); c.fill(); c.fillStyle = '#4d918c'; c.beginPath(); c.moveTo(908, yy + 156); c.lineTo(1094, yy + 118); c.lineTo(1190, 1960); c.lineTo(870, 1960); c.fill(); adGrip(c, 1000, yy, 1.9, -0.2, 'back', { flip: true }); adToothbrush(c, 1000 - 60, yy - 20, 1.5, -0.2 - Math.PI / 2 + Math.PI, { foam: 1 }); adGrip(c, 1000, yy, 1.9, -0.2, 'front', { flip: true }); }, 'blur(5px)');
    const p = btPhoneHeld(ctx, t, u);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, p.px, p.py, 200, 1100, [[0, 'rgba(160,170,255,0.5)'], [1, 'rgba(160,170,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: t => 0.32 + 0.18 * pulseAt([7.059], t, 0.2), grade: 'rgba(200,190,255,0.08)', vig: 0.7, grain: 0.05 } });

// ---------------------------------------------------------------- shot C (V2): the take -> the notebook -> out
// 7.25 reading | 7.40 anticipation (sinks, blinks) | 7.50 THE TAKE (up, eyes wide, brows up, jaw drops) | settle |
// 7.94 the notebook thought pops: the eyes dart to it, then the head | 8.16 winds up to the left | 8.30 bolts right.
const BT_C = { x: 500, y: 900, s: 1.9 };
const btActC = csActor(csKeys([
    [7.25, { yaw: 0.2, pitch: 0.22, roll: 0.05, lookX: 0.22, lookY: 0.9, wide: 0.2, browUpR: 0.5, browUpL: 0.3, jaw: 0.2, oh: 0.2 }],
    [7.33, { lookX: 0.22 }, 'h'], [7.37, { lookX: 0.4, lookY: 0.92 }, 's'],                                                 // reads the second message
    [7.4, { browUp: 0, browUpR: 0.5, browUpL: 0.3 }, 'h'], [7.5, { pitch: 0.27, browDown: 0.5, browIn: 0.5, browUpR: 0, browUpL: 0, squint: 0.4, jaw: 0.05, oh: 0, press: 0.4, wide: 0 }, 'io'],
    [7.6, { yaw: 0.16, pitch: 0.06, roll: -0.02, wide: 1, browUp: 1, browDown: 0, browIn: 0.2, squint: 0, jaw: 0.62, oh: 0.75, press: 0, lookX: 0.3, lookY: 0.86, pupil: -0.25 }, 'o'],
    [7.78, { pitch: 0.12, wide: 0.75, browUp: 0.7, browIn: 0.7, jaw: 0.36, oh: 0.5 }, 'io'],
    [7.94, { lookX: 0.3, lookY: 0.86 }, 'h'], [8.0, { lookX: 0.78, lookY: -0.7, wide: 0.9, browUp: 0.9, browIn: 0.4 }, 's'],
    [8.12, { yaw: 0.3, pitch: -0.1, roll: 0.03, jaw: 0.42, oh: 0.3, sad: 0.5, pupil: 0 }, 'io'],
    [8.26, { yaw: 0.16, pitch: -0.02, roll: -0.06, press: 0.6, oh: 0, jaw: 0.04, browIn: 0.9, browUp: 0.2, browDown: 0.4, wide: 0.2, lookX: 0.85, lookY: 0.05, sad: 0 }, 'io'],   // decides; winds up
    [8.38, { yaw: 0.56, pitch: 0.03, roll: 0.1, jaw: 0.3, oh: 0.3, press: 0 }, 'i'], [8.6, { yaw: 0.78, roll: 0.13 }, 'l']]),
    { blinks: [[7.44, 0.1, 1], [7.84, 0.11, 1], [8.2, 0.1, 1]], breath: { rate: 26, amp: 1.2 }, drift: 0.006, lag: 1.6, seed: 13 });
function btNoteState(t) {   // the thought: born beside his temple, then swelling into the match frame
    const a = t - 7.941; if (a < 0) return null;
    const pop = backOut(clamp(a / 0.26), 2.2), grow = smoother(span(t, 8.5, 8.8)), ping = pulseAt([7.941, 8.162, 8.272, 8.382, 8.603], t, 0.1);
    return { x: lerp(lerp(740, 880, pop) + Math.sin(t * 3) * 6, 540, grow), y: lerp(lerp(560, 300, pop) + Math.cos(t * 2.3) * 6, 960, grow), s: lerp(0.3 * pop * (1 + 0.1 * ping), 1.0, grow), rot: lerp(0.1 + Math.sin(t * 2) * 0.03, -0.12, grow), grow, pop, ping };
}
function btPhoneBack(ctx, x, y, sc, rot, t) {   // the phone in his left hand, its back to us; four fingers wrap it from the screen-left edge
    const S = CS_SKIN.theo; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = 'round';
    adSleeve(ctx, 150, 760, 20, 300, 300, 210);
    ctx.beginPath(); ctx.moveTo(-150, 330); ctx.bezierCurveTo(-176, 220, -170, 110, -150, 40); ctx.lineTo(120, 60); ctx.bezierCurveTo(150, 180, 130, 280, 110, 340); ctx.closePath(); ctx.fillStyle = adSkinGrad(ctx, S, -160, 0, 130, 0); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();   // the heel of the hand under the phone
    ctx.fillStyle = 'rgba(30,20,30,0.3)'; ctx.beginPath(); ctx.roundRect(-136, -252, 290, 500, 44); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-150, -270, 300, 520, 46); ctx.fillStyle = lgr(ctx, -150, 0, 150, 0, [[0, '#39435f'], [0.5, '#232a40'], [1, '#141a2a']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#0a0e1a'; ctx.beginPath(); ctx.roundRect(34, -240, 90, 90, 24); ctx.fill(); ctx.fillStyle = '#3a4a6a'; ellipse(ctx, 62, -212, 13, 13); ctx.fill(); ellipse(ctx, 96, -178, 13, 13); ctx.fill(); ctx.fillStyle = 'rgba(160,190,255,0.7)'; ellipse(ctx, 58, -216, 4, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(-150, -120); ctx.lineTo(-20, -270); ctx.lineTo(60, -270); ctx.lineTo(-150, 0); ctx.fill();
    for (let i = 0; i < 4; i++) { const yy = -96 + i * 76, w = 64 - i * 5; ctx.save(); ctx.translate(-176, yy); ctx.rotate(0.06 * (i - 1.5));
        ctx.beginPath(); ctx.roundRect(0, -w / 2, 186 - i * 12 - (i === 0 ? 14 : 0), w, w / 2); ctx.fillStyle = CS_INK; ctx.fill();
        ctx.beginPath(); ctx.roundRect(5, -w / 2 + 5, 176 - i * 12 - (i === 0 ? 14 : 0), w - 10, w / 2 - 5); ctx.fillStyle = lgr(ctx, 0, -w / 2, 0, w / 2, [[0, S.light], [0.55, S.base], [1, csMix(S.base, S.dark, 0.45)]]); ctx.fill();
        const L = 186 - i * 12 - (i === 0 ? 14 : 0); ctx.strokeStyle = csA(S.dark, 0.4); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(L * 0.5, -w * 0.3); ctx.quadraticCurveTo(L * 0.54, 0, L * 0.5, w * 0.3); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(L - w * 0.72, -w * 0.28, w * 0.56, w * 0.56, w * 0.2); ctx.fillStyle = '#f8ddd0'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.55); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, -300, 10, 330, [[0, 'rgba(150,190,255,0.34)'], [1, 'rgba(150,190,255,0)']]); ctx.fillRect(-420, -640, 840, 640); ctx.restore();
    ctx.restore();
}
shot(7.25, 8.824, (ctx, u, t) => {
    const N = btNoteState(t), run = easeIn(span(t, 8.3, 8.62), 2.1), dim = N ? smoother(span(t, 8.5, 8.8)) : 0;
    const take = adSpring(t, 7.5, 3.2, 9), takeK = t < 7.5 ? 0 : 1, ant = pulse(t, 7.46, 0.07), wind = smoother(span(t, 8.14, 8.28)) * (1 - smoother(span(t, 8.3, 8.4)));
    const cam = { x: 20 + 30 * run - 10 * wind, y: 10 - 26 * (take - 0.0) * (1 - smoother(span(t, 7.7, 8.0))) * takeK, z: 1.03 + 0.05 * easeOut(span(t, 7.5, 7.62), 2) + 0.02 * u, r: 0.01 - 0.015 * run };
    layer(ctx, cam, 0.8, () => { ctx.save(); ctx.translate(-60, -40); ctx.scale(1.16, 1.16); ctx.drawImage(btRoomSoft(), -100, -100); ctx.restore(); if (run < 0.5) btRoomFx(ctx, t, BT_C.x + run * 1500, BT_C.y + 60, BT_C.s); btLight(ctx, t); btMist(ctx, t, 1 + 2 * run); });
    layer(ctx, cam, 1, () => {
        const ex = btActC(t), P = CS_PERS.theo, s = BT_C.s, x = BT_C.x + run * 1500, y = BT_C.y + Math.sin(run * Math.PI) * -30;
        // the body: sink -> spring up -> settle; wind up left; throw himself right
        const up = takeK * take * (1 - 0.55 * smoother(span(t, 7.66, 7.95)));
        ex.squash = 0.05 * ant - 0.045 * up * (1 - smoother(span(t, 7.6, 7.8))) + 0.05 * wind - 0.03 * run;
        ex.bodyDy = 20 * ant - 30 * up + 22 * wind; ex.bodyDx = -34 * wind; ex.lean = -0.02 * up - 0.075 * wind + 0.2 * run;
        ex.shoulders = 0.1 + 0.75 * up * (1 - 0.5 * smoother(span(t, 7.7, 8.1))) + 0.2 * wind; ex.headDx = -16 * wind + 40 * run;
        ex.hairLag = (ex.hairLag || 0) - run * 60 - 10 * adWobble(t, 7.5, 4, 6); ex.hairLift = 0.5 * up; ex.wind = run * 1.5;
        const B = adBody(x, y, s, ex);
        // hands in his own space: the brush in his right fist (screen left), the phone in his left
        const jerkR = adWobble(t, 7.52, 5, 7), pump = backOut(span(t, 8.3, 8.5), 1.5);
        const fx = x - 300 + run * 60 - 20 * up, fy = y + lerp(660, 600, pump) - 70 * up + jerkR * 22 + Math.sin(t * 2.1) * 5, fs = s * 0.95, fr = -0.55 - 0.25 * up - run * 0.5 + jerkR * 0.08, H = adGripArmH(fx, fy, fs, fr);
        const px = x + 318 - 30 * up + run * 30, py = y + lerp(770, 690, up) + 16 * ant + Math.sin(t * 1.7) * 4 + pump * 120, prot = 0.1 - 0.08 * up + 0.25 * run;
        const opt = { outfit: 'hoodie', t, twist: 0.1 + run * 0.5, stringLag: -run * 60 + adWobble(t, 7.52, 3, 5) * 14, arms: [{ sd: -1, hand: H, defer: true, noHand: true, elbow: [fx - 170, fy + 620], Lu: 400, Lf: 300 }] };
        const drawHim = c => { c.save(); B.apply(c);
            csFig(c, x, y, s, P, ex, CS_LT.amber, t, opt);
            adShadow(c, fx + 50, fy + 150, 210, 150, 0.22);
            for (const A of opt.deferred || []) csArm(c, A); opt.deferred = [];
            adGrip(c, fx, fy, fs, fr, 'back'); adToothbrush(c, fx + Math.cos(fr) * 56 * s, fy + Math.sin(fr) * 56 * s, s * 0.78, fr + Math.PI / 2, { foam: 0.8 }); adGrip(c, fx, fy, fs, fr, 'front', { squeeze: 0.4 + 0.6 * up });
            const mx = x + (ex.headDx || 0) * s - 6 * s + (ex.yaw || 0) * 92 * s, my = y + 131 * s + (ex.pitch || 0) * 62 * s;
            if (run < 0.4) { adFoam(c, mx - 17 * s, my + 5 * s, 9 * s, t, 3, 0.9); adFoam(c, mx + 6 * s, my + 11 * s, 6 * s, t, 8, 0.8);
                const dr = t - 7.58; if (dr > 0 && dr < 0.6) { const dy = dr * dr * 1500; c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(150,185,205,0.8)'; c.lineWidth = 2; ellipse(c, mx - 20 * s - dr * 30, my + 30 * s + dy, 5 * s, (6 + dr * 8) * s); c.fill(); c.stroke(); } }     // the take shakes a blob of foam loose
            adShadow(c, px - 40, py + 60, 250, 200, 0.2);
            btPhoneBack(c, px, py, 0.92, prot, t);
            c.restore(); };
        const blurPx = run > 0.25 ? 1 : 0;
        if (blurPx) { for (let k = 3; k >= 1; k--) { ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(-k * run * 90, 0); drawHim(ctx); ctx.restore(); } }   // speed ghosts
        csAlphaGroup(ctx, 'btC', 1, c => { drawHim(c);
            c.save(); c.globalCompositeOperation = 'source-atop'; const pg = 1 - run;
            c.fillStyle = lgr(c, 1000, 300, 560, 900, [[0, 'rgba(255,214,150,0.36)'], [1, 'rgba(255,214,150,0)']]); c.fillRect(-300, -300, W + 600, H + 600);
            c.fillStyle = lgr(c, 0, 600, 380, 900, [[0, 'rgba(24,60,84,0.3)'], [1, 'rgba(24,60,84,0)']]); c.fillRect(-300, -300, W + 600, H + 600);
            c.fillStyle = rgr(c, px - 20, py - 260, 30, 760, [[0, `rgba(150,194,255,${0.62 * pg})`], [0.55, `rgba(150,194,255,${0.2 * pg})`], [1, 'rgba(150,194,255,0)']]); c.fillRect(-300, 300, W + 600, 1900);   // the screen on his face
            if (N) { c.fillStyle = rgr(c, N.x, N.y, 30, 760, [[0, `rgba(255,206,130,${0.5 * N.pop * (1 - N.grow)})`], [1, 'rgba(255,206,130,0)']]); c.fillRect(-300, -300, W + 600, H + 600); }
            c.restore(); }, 'blur(0px)');
        // the take: a few quick surprise marks off his head
        const sk = pulse(t, 7.6, 0.1); if (sk > 0.02) { ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.85 * sk})`; ctx.lineWidth = 7; ctx.lineCap = 'round'; const hx = x + 40, hy = y - 150; for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.47, r0 = 430 + 50 * (1 - sk), r1 = r0 + 60 + 20 * (i % 2); ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0 * 0.9); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1 * 0.9); ctx.stroke(); } ctx.restore(); }
    });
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
