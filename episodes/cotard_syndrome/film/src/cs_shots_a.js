// ============================================================================
// COTARD SYNDROME · shots, part A (0 - 17.910): the mirror hook, the morning room, the hollow.
//   S01 0.000  mirror: warm; the reflection copies her late, then twitches on its own (Ab); she blinks...
//   S02 1.791  ...blink-cut: the reflection opens its eyes as the ghost; frost; "dead"; the glass cracks on the DAP
//   S03 3.582  the morning room (groove in): window seat, sun shafts, dust; she sits absent
//   S04 5.373  her face in the sun, eyes absent: "Something felt wrong."
//   S05 7.164  the drain: cold sweeps in from the window, steam stops, the plant fades
//   S06 8.955  her face, cold now; she looks down at her hands
//   S07-S10 (HOLLOW) hands, the engraving, the empty body, the eye + the stop
// ============================================================================
'use strict';
const BAR = BM.bar, BEAT = BM.beat;
const bt = (bar, step = 0) => bar * BAR + step * BM.s16;
const E = Object.assign;
const ELISE = CS_PERS.elise, MOM = CS_PERS.mom, DOC = CS_PERS.doc;
// knock pulses (lead piano notes) for small head moves
const LEAD_T = BM.events.lead.map(e => e.t);
function lagPulse(t, lag, dec = 0.16) { return pulse(LEAD_T, t - lag, dec); }
// ---------------------------------------------------------------- the vanity mirror set
const MIR = { cx: 640, cy: 720, rx: 300, ry: 440 };
function mirWorld(ctx, t, o) {   // the reflected room inside the oval (o.cold 0..1)
    const { cx, cy, rx, ry } = MIR, g = o.cold || 0;
    ctx.save(); csOval(ctx, cx, cy, rx + 2, ry + 2); ctx.clip();
    csWallpaper(ctx, cx - rx - 20, cy - ry - 20, rx * 2 + 40, ry * 2 + 40, { wall: csMix('#e2c4a2', '#7f8c98', g * 0.8), seed: 9 });
    // the window behind her, seen in the mirror (left), bright
    ctx.save(); ctx.filter = 'blur(5px)'; csWindow(ctx, cx - rx - 60, cy - ry + 60, 300, 560, t, { wind: 0.3, open: 0.4, sky0: csMix('#fff1d6', '#cfe0ea', g), sky1: csMix('#ffd8a0', '#9fb6c8', g), sky2: csMix('#a9c8e0', '#6a8aa0', g), sunX: 0.5 }); ctx.restore();
    ctx.fillStyle = lgr(ctx, cx - rx, 0, cx + rx, 0, [[0, csA(csMix('#ffe0b0', '#b8d4ea', g), 0.35)], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,8,0.25)']]); ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.restore();
}
function mirElise(ctx, t, ex, o = {}) {
    const { cx, cy, rx, ry } = MIR;
    ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip();
    csFig(ctx, cx + (o.dx || 20), cy + (o.dy || 30), o.s || 1.12, ELISE, ex, ex.ghost > 0.5 ? CS_LT.coldL : CS_LT.sunL, t, { outfit: 'knit', twist: (ex.yaw || 0) * 0.6, breath: o.breath ?? 1 });
    ctx.restore();
}
function mirFrameAndGlass(ctx, t, o) {
    const { cx, cy, rx, ry } = MIR;
    csFrost(ctx, cx, cy, rx, ry, o.frost || 0, 5);
    csGlass(ctx, cx, cy, rx, ry, { sheen: o.sheen ?? 0.14, edge: 0.4 + (o.cold || 0) * 0.2, off: Math.sin(t * 0.3) * 0.03 });
    if (o.crack) csCrack(ctx, o.crack.segs, o.crack.p, { w: o.crack.w || 1.2 });
    csMirrorFrame(ctx, cx, cy, rx, ry, { cold: o.cold || 0 });
}
function bedroomWall(ctx, t, o = {}) {
    const g = o.cold || 0;
    csWallpaper(ctx, -300, -300, W + 600, H + 600, { wall: csMix(CS_ROOM.wall, '#8a96a2', g * 0.8), seed: 4 });
    // the window's light falling on the wall: two bright panes, skewed, soft
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)';
    const a = 0.5 * (1 - g * 0.7);
    for (const [x, y] of [[880, 360], [1060, 380], [880, 760], [1060, 780]]) { ctx.fillStyle = `rgba(255,214,150,${a})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 150, y + 40); ctx.lineTo(x + 150, y + 400); ctx.lineTo(x, y + 360); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // a warm-to-dark falloff from the window side
    ctx.fillStyle = lgr(ctx, W, 0, 0, 0, [[0, 'rgba(255,190,120,0.18)'], [1, 'rgba(40,20,14,0.45)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
}
function vanityProps(ctx, t, o = {}) {
    const g = o.cold || 0;
    csVanity(ctx, 1400, t, { top: csMix('#f3e6d4', '#b8c2cc', g * 0.7) });
    csBottle(ctx, 880, 1420, 1.0, csGhostCol('#e8a0b0', g), 1); csBottle(ctx, 980, 1424, 0.8, csGhostCol('#c8a0e0', g), 0); csBottle(ctx, 800, 1426, 0.7, csGhostCol('#f0c070', g), 2);
    csFlowers(ctx, 1020, 1410, 0.9, t, { cols: g > 0.5 ? ['#c8ccd2', '#aab4be', '#e0e4e8'] : undefined });
    csBrush(ctx, 620, 1440, 0.8, 0.15);
}
// ---------------------------------------------------------------- S01: the mirror (warm), the lag
// (a named function: the last shot of the film draws it again at t - 62.5, so the end flows into frame 0)
function S01_FN(ctx, u, t) {
    const cam = { x: lerp(-10, 10, u / BAR), y: lerp(0, -20, u / BAR), z: lerp(1.0, 1.07, easeInOut(u / BAR, 2)) };
    const drift = smooth(span(t, 1.18, 1.79));   // the reflection starts to drain after its twitch
    layer(ctx, cam, 0.9, () => { bedroomWall(ctx, t); });
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: drift * 0.25 });
        // the real head's small moves on the knocks; the reflection copies them 0.22 s late
        const nod = lagPulse(t, 0, 0.18) * 0.04, nodR = lagPulse(t, 0.22, 0.18) * 0.04;
        const tw = smooth(span(t, 1.178, 1.30)) * (1 - 0.3 * smooth(span(t, 1.4, 1.79)));
        mirElise(ctx, t, { yaw: -0.2 + tw * 0.08, pitch: 0.02 + nodR, roll: -0.02 + tw * 0.1, lookX: -0.25 + tw * 0.3, smile: 0.15 * (1 - drift), ghost: drift * 0.3, pallor: drift * 0.3, blink: 0 }, { breath: 1 - drift });
        mirFrameAndGlass(ctx, t, { cold: drift * 0.2, frost: 0 });
        vanityProps(ctx, t);
    });
    layer(ctx, cam, 1.12, () => {
        // Elise herself, foreground left, turned toward the mirror; she notices the twitch; she blinks at the end
        const tw = smooth(span(t, 1.24, 1.45));
        const bl = smooth(span(t, 1.64, 1.79));
        const nod = lagPulse(t, 0, 0.18) * 0.04;
        csFig(ctx, 250, 1000, 1.55, ELISE, { yaw: 0.48, pitch: 0.03 + nod, lookX: 0.35, smile: 0.15 * (1 - tw), browIn: tw * 0.35, browUp: tw * 0.2, wide: tw * 0.2, blink: bl }, CS_LT.sun, t, { outfit: 'knit', twist: 0.45 });
    });
    // sun shafts across the frame from the right
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16, col: '#ffd9a0' }, { x0: 1250, y0: 520, x1: 300, y1: 1300, w0: 60, w1: 200, a: 0.12, col: '#ffe2b4', ph: 2 }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 70, a: 0.45, seed: 3 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 300, 0, 1400, [[0, 'rgba(255,190,110,0.55)'], [0.5, 'rgba(255,170,100,0.15)'], [1, 'rgba(30,20,60,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, W + 40, 260, 520, '#ffd8a0', 0.35, 'screen');
}
const S01_POST = { bloom: 0.32, grade: 'rgba(60,40,30,0.12)', vig: 0.7 };
shot(0, bt(1), S01_FN, { post: S01_POST });
// ---------------------------------------------------------------- S02: the ghost reflection (blink-cut), frost, the crack
const CRACK1 = csCrackGeom(77, 760, 560, 520);
shot(bt(1), bt(2), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 20, y: lerp(-40, -70, k), z: lerp(1.5, 1.68, easeOut(k, 2)) };
    const open = 1 - smooth(span(t, 1.80, 2.15)), stare = smooth(span(t, 3.0, 3.35));
    const cr = t < 2.969 ? 0 : t < 3.416 ? 0.12 * smooth(span(t, 2.969, 3.05)) : lerp(0.12, 1, easeOut(span(t, 3.416, 3.50), 2));
    layer(ctx, cam, 0.95, () => { bedroomWall(ctx, t, { cold: 1 }); });
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: 1 });
        mirElise(ctx, t, { yaw: lerp(-0.14, -0.04, stare), pitch: 0.03 - 0.02 * k, roll: 0.05 * Math.sin(k * 1.5), lookX: lerp(-0.1, 0, stare), lookY: 0.05, ghost: 1, hollow: 0.35, pallor: 1, blink: open * 0.97, browIn: 0.1, sad: 0.15 }, { breath: 0 });
        // the cold light inside the glass
        ctx.save(); csOval(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, MIR.cx - 160, MIR.cy - 260, 20, 600, [[0, 'rgba(120,170,220,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
        mirFrameAndGlass(ctx, t, { cold: 0.85, frost: 0.25 + 0.55 * k, crack: { segs: CRACK1, p: cr, w: 1.1 }, sheen: 0.1 });
        vanityProps(ctx, t, { cold: 1 });
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 40, a: 0.25, col: '#cfe4f4', seed: 8, vy: 0.2 });
    csDrain(ctx, 0.75);
}, { post: { bloom: 0.22, grade: 'rgba(30,60,100,0.22)', vig: 0.9 } });
CS_FLASH.push([bt(1), 0.25, '230,240,255', 0.06], [3.416, 0.45, '235,245,255', 0.05], [bt(2), 0.6, '255,236,206', 0.12]);
// ---------------------------------------------------------------- the window-seat room (S03, S05)
const WIN = { x: 560, y: 240, w: 440, h: 1000 };
function roomWindowWall(ctx, t, o = {}) {
    const g = o.cold || 0;
    csWallpaper(ctx, -400, -400, W + 800, H + 800, { wall: csMix(CS_ROOM.wall, '#8a96a2', g * 0.8), seed: 6 });
    ctx.fillStyle = lgr(ctx, WIN.x + WIN.w, 0, -200, 0, [[0, csA(csMix('#ffc890', '#a8c4dc', g), 0.25)], [1, 'rgba(30,18,14,0.5)']]); ctx.fillRect(-400, -400, W + 800, H + 800);
    csWindow(ctx, WIN.x, WIN.y, WIN.w, WIN.h, t, { wind: 0.6 + (o.beat || 0) * 0.5, open: 0.5, sky0: csMix('#fff1d6', '#d6e4ee', g), sky1: csMix('#ffd8a0', '#9fb6c8', g), sky2: csMix('#a9c8e0', '#6a8aa0', g), tree: csMix('#8aa070', '#7a8a8a', g) });
    // the window seat: a deep sill with cushions
    const sy = WIN.y + WIN.h + 60;
    ctx.fillStyle = csMix('#f2e6d6', '#c4ccd4', g * 0.6); ctx.fillRect(-400, sy, W + 800, 40); ctx.fillStyle = csMix('#d8c4ac', '#9aa4ae', g * 0.6); ctx.fillRect(-400, sy + 40, W + 800, H);
    ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-400, sy + 40); ctx.lineTo(W + 400, sy + 40); ctx.stroke();
    for (const [cx, c] of [[880, '#d9a48a'], [1010, '#c8b48c']]) { ctx.save(); ctx.translate(cx, sy - 20); ctx.rotate(-0.08); ctx.beginPath(); ctx.roundRect(-90, -120, 180, 150, 40); ctx.fillStyle = lgr(ctx, -90, 0, 90, 0, [[0, csMix(csGhostCol(c, g), '#000', 0.2)], [0.6, csGhostCol(c, g)], [1, csMix(csGhostCol(c, g), '#fff', 0.2)]]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.stroke(); ctx.restore(); }
}
// S03: the morning room; she sits absent on the window seat; the world moves, she does not
shot(bt(2), bt(3), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-30, 20, k), y: lerp(20, 0, k), z: lerp(1.06, 1.14, easeInOut(k, 2)) }, kb = pulse(bmTimes('kick'), t, 0.2);
    layer(ctx, cam, 0.85, () => roomWindowWall(ctx, t, { beat: kb }));
    layer(ctx, cam, 1.0, () => {
        csTeacup(ctx, 900, WIN.y + WIN.h + 64, 0.6, t);
        csPlant(ctx, 640, WIN.y + WIN.h + 50, 0.6, t, { n: 7, seed: 21 });
        csFig(ctx, 360, 900, 1.0, ELISE, { yaw: 0.32, pitch: 0.06, lookX: 0.1, lookY: 0.15, blink: smooth(span(t, 4.6, 4.7)) * (1 - smooth(span(t, 4.72, 4.86))) }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2 });
    });
    csShafts(ctx, t, [{ x0: 1000, y0: 300, x1: 0, y1: 1500, w0: 120, w1: 420, a: 0.26, col: '#ffd59a' }, { x0: 1000, y0: 700, x1: 100, y1: 1800, w0: 80, w1: 260, a: 0.18, col: '#ffe2b4', ph: 1.3 }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 110, a: 0.6, seed: 13, lit: (x, y) => clamp(1 - Math.abs((y - 300) - (1000 - x) * 1.2) / 500) });
    // foreground: the quilt's edge and a soft leaf
    layer(ctx, cam, 1.35, () => { csSoft(ctx, 'fg3', 14, c => { c.fillStyle = '#c87a5a'; c.beginPath(); c.moveTo(-100, 1720); c.bezierCurveTo(300, 1660, 700, 1700, 1200, 1640); c.lineTo(1200, 2100); c.lineTo(-100, 2100); c.fill(); csPlant(c, -40, 1400, 1.3, t, { n: 4, seed: 4, noPot: true }); }); });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 200, 0, 1500, [[0, 'rgba(255,200,120,0.5)'], [1, 'rgba(40,20,50,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.4, grade: 'rgba(60,40,30,0.1)', vig: 0.65 } });
// S04: her face in the sun, absent: "Something felt wrong."
shot(bt(3), bt(4), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(10, -10, k), y: 0, z: lerp(1.0, 1.08, easeInOut(k, 2)) };
    const shade = smooth(span(t, 6.55, 6.85)) * (1 - smooth(span(t, 6.85, 7.16)));   // a cold band passes over her face (a warning)
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#6a4a3a'], [0.6, '#c89a70'], [1, '#ffe4b8']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 400, y: 100, w: 800, h: 1400, n: 18, r: 70, cols: ['#fff0d0', '#ffd8a0', '#ffe8c0'], a: 0.35, seed: 4 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 500, 860, 2.15, ELISE, { yaw: 0.3, pitch: 0.04, lookX: 0.15, lookY: 0.12, squint: 0.1, blink: smooth(span(t, 6.1, 6.2)) * (1 - smooth(span(t, 6.22, 6.38))), pallor: shade * 0.4 }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2 });
    });
    csShafts(ctx, t, [{ x0: 1150, y0: 200, x1: 200, y1: 1200, w0: 140, w1: 380, a: 0.2, col: '#ffdcaa' }]);
    if (shade > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(150,175,205,${0.7 * shade})`; ctx.beginPath(); const x = lerp(1300, -300, span(t, 6.5, 7.16)); ctx.moveTo(x, 0); ctx.lineTo(x + 500, 0); ctx.lineTo(x + 200, H); ctx.lineTo(x - 300, H); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 0, 0, H, [[0, 'rgba(255,200,120,0.5)'], [1, 'rgba(40,20,60,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.42, grade: 'rgba(60,40,30,0.1)', vig: 0.7 } });
// S05: the drain: from the window the warmth goes; the steam stops; the plant greys
shot(bt(4), bt(5), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-20, 30, k), y: lerp(0, -20, k), z: lerp(1.02, 1.1, easeInOut(k, 2)) }, dr = easeInOut(span(t, bt(4, 2), bt(5) - 0.15), 2);
    const sill = WIN.y + WIN.h + 64;
    layer(ctx, { x: cam.x - 200, y: cam.y + 600, z: cam.z * 1.9 }, 0.8, () => roomWindowWall(ctx, t, {}));
    layer(ctx, cam, 1.0, () => {
        // Elise in the background, soft, by the window
        csSoft(ctx, 'bgElise', 10, c => csFig(c, 260, 560, 1.4, ELISE, { yaw: 0.35, pitch: 0.08, lookY: 0.1 }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2 }), 0.4);
        // the sill close: teacup, plant, a book
        ctx.fillStyle = lgr(ctx, 0, 1180, 0, 1920, [[0, '#f4e8d8'], [0.08, '#e0d0bc'], [1, '#a88c70']]); ctx.fillRect(-200, 1180, W + 400, 900);
        ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-200, 1182); ctx.lineTo(W + 200, 1182); ctx.stroke();
        csPlant(ctx, 250, 1260, 1.25, t, { n: 9, seed: 31, droop: dr * 0.6 });
        csTeacup(ctx, 720, 1320, 1.55, t, { steam: 1 - smooth(span(t, bt(4, 4), bt(4, 12))) });
    });
    csShafts(ctx, t, [{ x0: 1150, y0: 100, x1: 100, y1: 1400, w0: 150, w1: 420, a: 0.24 * (1 - dr), col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: 1700, n: 80, a: 0.55 * (1 - dr * 0.6), seed: 17 });
    // the drain travels from the window (right) across the frame
    const R = Math.max(2, lerp(-100, 2600, dr));
    csDrain(ctx, 0.95, { mask: m => { const g = m.createRadialGradient(W + 200, 300, Math.max(0, R - 600), W + 200, 300, R); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: t => 0.38 * (1 - smooth(span(t, 7.6, 8.9))) + 0.12, grade: 'rgba(50,50,60,0.12)', vig: 0.72 } });
// S06: her face, cold now; she lowers her eyes to her hands; the camera follows down
shot(bt(5), bt(6), (ctx, u, t) => {
    const k = u / BAR, down = easeInOut(span(t, bt(5, 2), bt(5, 13)), 2), cam = { x: 0, y: lerp(-20, 160, easeIn(span(t, bt(5, 8), bt(6)), 2)), z: lerp(1.04, 1.12, k) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#3a4450'], [0.7, '#8a9aa8'], [1, '#c8d6e2']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 400, y: 100, w: 800, h: 1400, n: 14, r: 70, cols: ['#d8e6f0', '#b8cadc'], a: 0.22, seed: 4 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 540, 820, 2.05, ELISE, { yaw: 0.12, pitch: lerp(0.02, 0.2, down), lookY: lerp(0.1, 0.75, down), blink: down * 0.45, pallor: 0.8, ghost: 0.55, hollow: 0.2, sad: 0.15 }, CS_LT.coldL, t, { outfit: 'knit', twist: 0.1 });
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 40, a: 0.25, col: '#d8e8f4', seed: 23, vy: 0.15 });
    csDrain(ctx, 0.7);
}, { post: { bloom: 0.16, grade: 'rgba(30,60,100,0.2)', vig: 0.85 } });
// ---------------------------------------------------------------- HOLLOW (bars 6-9; the bass rests in 6-7)
// a lap from above: the knit hem at the top, a dusty-rose wool blanket with a fine check
function lapPOV(ctx, t, g) {
    ctx.fillStyle = csMix('#b88a84', '#7c8892', g); ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = csA(csMix('#e8c4b8', '#b0bcc6', g), 0.35); ctx.lineWidth = 6; for (let x = -300; x < W + 300; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x + 40, H + 300); ctx.stroke(); }
    ctx.strokeStyle = csA(csMix('#7a4a48', '#4a5460', g), 0.3); ctx.lineWidth = 3; for (let y = -300; y < H + 300; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y - 30); ctx.stroke(); }
    // soft folds
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(40,20,30,0.18)'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(-200 + i * 260, -300); ctx.bezierCurveTo(-100 + i * 240, 600, i * 220, 1200, 100 + i * 240, H + 300); ctx.stroke(); }
    // the sweater hem across the top
    ctx.fillStyle = csMix('#e9dcc4', '#c4ccd4', g); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, 260); ctx.bezierCurveTo(700, 330, 300, 320, -300, 250); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = csA(csMix('#a8967a', '#8a949e', g), 0.5); ctx.lineWidth = 3; for (let x = -300; x < W + 300; x += 16) { ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x + 2, 300); ctx.stroke(); }
}
// S07: her hands, palms down; she turns them; they thin to glass
shot(bt(6), bt(7), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(40, 0, easeOut(k, 2)), z: lerp(1.08, 1.0, easeOut(k, 2)) }, fade = smooth(span(t, bt(6, 6), bt(7)));
    layer(ctx, cam, 1.0, () => {
        lapPOV(ctx, t, 0.85);
        const sp = 0.25 + 0.5 * smooth(span(t, bt(6, 2), bt(6, 9))), tilt = Math.sin(t * 1.2) * 0.04;
        ctx.save(); ctx.globalAlpha = 1 - fade * 0.45;
        csHandBack(ctx, { x: 730, y: 900, s: 2.45, rot: -0.22 + tilt, skin: ELISE.skin, cuff: '#e9dcc4', spread: sp, ghost: 0.75, veins: 0.6 * fade, armLen: 430 });
        csHandBack(ctx, { x: 350, y: 960, s: 2.4, rot: 0.24 - tilt, skin: ELISE.skin, cuff: '#e9dcc4', spread: sp * 0.8, ghost: 0.75, veins: 0.6 * fade, mirror: true, armLen: 430 });
        ctx.restore();
    });
    // a cold glare from above
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 700, 300, 20, 1200, [[0, 'rgba(170,200,230,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    csDrain(ctx, 0.55);
}, { post: { bloom: 0.15, grade: 'rgba(30,60,100,0.2)', vig: 0.9 } });
// S08: her hand on her chest; the engraving shows through: the organs, then not
const ORG_T = [bt(7, 4), bt(7, 7), bt(7, 10), bt(7, 13), bt(8, 0)];   // the organs leave one by one
shot(bt(7), bt(8), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(-40, 40, k), z: lerp(1.0, 1.1, easeInOut(k, 2)) }, xr = smooth(span(t, bt(7, 1), bt(7, 4)));
    const gone = ORG_T.map(tt => 1 - smooth(span(t, tt, tt + 0.35)));
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#1c2430'], [1, '#0c1018']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 540, 520, 1.5, ELISE, { yaw: 0.08, pitch: 0.18, lookY: 0.7, blink: 0.35, ghost: 0.85, pallor: 1, hollow: 0.25 }, CS_LT.coldL, t, { outfit: 'knit' });
        // the engraving over her chest (screen blend), organs dotted
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        csRibcage(ctx, 540, 836, 1.25, { a: xr * 0.95, col: '#bfe6ff', organs: { lungL: gone[1], lungR: gone[2], heart: gone[0], liver: gone[3], stomach: gone[4] }, beat: 0 });
        ctx.restore();
        // the organs leave as cold motes
        for (let i = 0; i < 5; i++) { const pts = []; const r = rngFrom(40 + i), c = [[575, 1080], [400, 1050], [690, 1050], [430, 1300], [680, 1310]][i]; for (let j = 0; j < 40; j++) pts.push([c[0] + (r() - 0.5) * 180, c[1] + (r() - 0.5) * 160]);
            csMotes(ctx, pts, span(t, ORG_T[i], ORG_T[i] + 1.2), { lift: 300, a: 0.9, seed: 9 + i, size: 3 }); }
        // her hand flat on the sternum (back of the hand to us)
        csHandBack(ctx, { x: 560, y: 1130, s: 1.25, rot: 0.75, skin: ELISE.skin, cuff: '#e9dcc4', ghost: 0.85, spread: 0.1, armLen: 430, lx: 0.5, grips: [0.15, 0.1, 0.1, 0.15] });
    });
}, { post: { bloom: 0.45, grade: 'rgba(30,60,110,0.22)', vig: 0.9 } });
// S09: the empty vessel: her silhouette, the ribcage alone, light leaving through the outline
shot(bt(8), bt(9), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(60, -20, k), z: lerp(1.25, 1.05, easeOut(k, 2)) };
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = rgr(ctx, 540, 900, 50, 1300, [[0, '#18263a'], [1, '#04060c']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        // the silhouette (head + bust) as dark glass with a thin cold rim
        const sil = pooled('sil', W, H), sx = sil.getContext('2d');
        csFig(sx, 540, 520, 1.5, ELISE, { yaw: 0.0, pitch: 0.05, blink: 1, ghost: 1 }, CS_LT.cold, t, { outfit: 'knit', breath: 0 });
        sx.globalCompositeOperation = 'source-in'; sx.fillStyle = lgr(sx, 0, 0, 0, H, [[0, '#2a3e56'], [0.5, '#162436'], [1, '#0a1220']]); sx.fillRect(0, 0, W, H);
        ctx.save(); ctx.filter = 'drop-shadow(0 0 10px rgba(150,200,255,0.6))'; ctx.drawImage(sil, 0, 0); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        csRibcage(ctx, 540, 836, 1.25, { a: 1, col: '#cfeeff', organs: { lungL: 0, lungR: 0, heart: 0, liver: 0, stomach: 0 }, glow: 1.6 });
        ctx.restore();
        // motes rising out through the shoulders and the head
        const pts = []; const r = rngFrom(55); for (let j = 0; j < 160; j++) pts.push([540 + (r() - 0.5) * 700, 700 + r() * 900]);
        csMotes(ctx, pts, (k * 1.3) % 1, { lift: 700, a: 0.7, seed: 5, size: 2.6 });
        // a single empty heartbeat line under it all: flat
        ctx.strokeStyle = 'rgba(160,210,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); const y0 = 1600; ctx.moveTo(0, y0); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, y0 + (Math.abs(x - lerp(-200, 1300, k)) < 60 ? Math.sin(x * 0.3) * 6 * (1 - k) : 0)); ctx.stroke();
    });
}, { post: { bloom: 0.55, grade: 'rgba(20,50,100,0.25)', vig: 0.95 } });
// S10: her face, close; dust hangs in the cold light; at the stop (17.015) the motes and her blink freeze in the air
shot(bt(9), bt(10), (ctx, u, t) => {
    const st = BM.stops[0].t0, frozen = t >= st, tt = frozen ? st : t, k = (t - bt(9)) / BAR;
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, easeInOut(k, 2)) + (frozen ? 0.05 * easeOut(span(t, st, st + 0.25), 3) : 0) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#2a323e'], [0.7, '#6c7c8c'], [1, '#a8bccc']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, tt, { x: 500, y: 100, w: 700, h: 1500, n: 12, r: 80, cols: ['#d8e6f0', '#b8cadc'], a: 0.2, seed: 8 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 560, 900, 3.0, ELISE, { yaw: 0.18, pitch: 0.03, lookX: 0.05, lookY: 0.05, ghost: 1, pallor: 1, hollow: 0.25, sad: 0.1, blink: smooth(span(tt, 16.6, 16.75)) * 0.6 }, CS_LT.coldL, tt, { outfit: 'knit', breath: 0 });
    });
    csDust(ctx, tt, { x: 0, y: 0, w: W, h: H, n: 90, a: 0.5, col: '#e4f0fa', seed: 31, vy: 0.4, size: 3 });
    if (frozen) { csDrain(ctx, 0.75); const f = easeOut(span(t, st, st + 0.12), 2); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(120,130,150,${0.45 * f})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    else csDrain(ctx, 0.5);
}, { post: { bloom: 0.25, grade: 'rgba(30,60,100,0.2)', vig: 0.95 } });
