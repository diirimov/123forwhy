'use strict';
// ============================================================================
// WHAT ADHD FEELS LIKE - full film, section s5_mom (41.029-47.206 the climax, 49.412-54.265 understanding).
// Staging (kept in every shot): the camera sits on the desk (what the laptop sees). Theo is in the foreground, screen
// LEFT; the bedroom door is behind him on screen RIGHT, so the mother and the warm hallway light always come from the
// right, the laptop's violet from below/left. She looks screen-left at him; he looks screen-right (and up) at her.
// Shots: mmWide (door opens) -> mmDesk (what she sees) -> mmMomCU (the question) -> mmBoyCU (he sinks) |
//        mmTearCU -> mmMomSoft -> mmTwo (she sits, hand on shoulder) -> mmPage (one step) -> mmTwo close (the look).
// ============================================================================
const MM = { a: 41.0294, b: 42.3529, c: 43.2353, d: 45.0, e: 47.2059, f: 49.4118, g: 49.8529, h: 51.1765, i: 52.0588, j: 52.9412, k: 54.2647, beat: 0.441176 };
const MM_LT = {
    boy:  { x: 0.5, y: -0.1, key: '#ffdcb8', amb: '#2c2a52', rim: '#ffcf96', rimK: 1.15, k: 0.92, warm: 0.7, cool: '#8a6cff' },
    mom:  { x: 0.62, y: -0.25, key: '#ffd9a8', amb: '#3a2c48', rim: '#ffd29a', rimK: 1.3, k: 0.88, warm: 1, cool: '#7a64c8' },
    momF: { x: -0.35, y: -0.15, key: '#ffe2c4', amb: '#40304a', rim: '#ffd29a', rimK: 1.2, k: 0.98, warm: 0.9, cool: '#8a6cff' },
};
const MM_M = Object.assign({}, CS_PERS.mother, { skin: Object.assign({}, CS_PERS.mother.skin, { brow: '#38220f' }), browT: 1.2 });
const mmSkinM = () => MM_M.skin;
// a figure with body mechanics, drawn as ONE layer, then lit only where it has pixels. o: { fig, mid(c), light(c), key }
function mmFig(ctx, P, x, y, s, ex, Lt, t, o = {}) {
    const B = adBody(x, y, s, ex), fig = Object.assign({ outfit: P === CS_PERS.theo ? 'hoodie' : 'cardigan', t }, o.fig || {});
    csAlphaGroup(ctx, o.key || 'mmF', o.alpha ?? 1, c => {
        c.save(); B.apply(c);
        if (o.pre) o.pre(c);
        const F = csFig(c, x, y, s, P, ex, Lt, t, fig);
        if (o.hold) o.hold.push(...(fig.deferred || [])); else for (const A of fig.deferred || []) csArm(c, A); fig.deferred = [];
        if (o.mid) o.mid(c, F);
        c.restore();
        if (o.light) { c.save(); c.globalCompositeOperation = 'source-atop'; o.light(c); c.restore(); }
    }, 'blur(0px)');
    return B;
}
// screen position of a point of the head (head units) for a figure drawn by csFig at (x, y, s)
function mmHeadPt(x, y, s, P, ex, px, py, dz = 0) {
    const e = Object.assign({}, CS_EX0, ex), rot = csRot(e), hx = x + (e.headDx || 0) * s, hy = y + ((e.headDy || 0) - (e.breathK != null ? e.breathK : 0.5) * 3) * s;
    const p = rot(px, py, csSurfZ(px, py, P) + dz); return [hx + p[0] * s, hy + p[1] * s];
}
// a tear: k 0..1 gathers on the lower lid; run 0..1 lets it go down the cheek (a wet track + a bead)
function mmTear(c, x, y, s, P, ex, sd, k, run = 0) {
    if (k <= 0.01) return;
    const x0 = sd * 52 * P.eyeX, LY = 9, pt = (dx, yy) => mmHeadPt(x, y, s, P, ex, x0 + dx + sd * Math.max(0, yy - LY) * 0.06, yy, 1.5);
    c.save(); c.lineCap = 'round';
    // the pool on the lid
    c.strokeStyle = `rgba(255,255,255,${0.6 * k})`; c.lineWidth = (1.4 + 1.6 * k) * s; c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, p = pt(lerp(-17, 19, u), LY + 2.2 - 3.4 * Math.pow(u * 2 - 1, 2)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
    const bx = sd * 5, y1 = LY + 4 + run * 108;
    // the wet trail: it follows the cheek in a shallow curve, soft-edged and faint, with one small glint where the light catches it
    const wob = u => sd * (5 * Math.sin(u * 2.6) * run + 2.5 * Math.sin(u * 7 + 1) * u * run), trail = u => pt(bx + wob(u), lerp(LY + 4, y1, u));
    if (run > 0.01) { const a0 = trail(0), a1 = trail(1);
        for (const [w, al, o, cc] of [[4.6, 0.07, 0, '255,255,255'], [2.2, 0.15, 0, '236,244,255'], [1.0, 0.13, 1.3, '96,124,186']]) {
            c.strokeStyle = lgr(c, 0, a0[1], 0, a1[1], [[0, `rgba(${cc},${al * 0.5})`], [0.5, `rgba(${cc},${al})`], [1, `rgba(${cc},${al * 1.5})`]]); c.lineWidth = w * s; c.beginPath();
            for (let i = 0; i <= 16; i++) { const p = trail(i / 16); i ? c.lineTo(p[0] + o * s, p[1]) : c.moveTo(p[0] + o * s, p[1]); } c.stroke(); }
        if (run > 0.5) { const g = trail(0.56), g2 = trail(0.62); c.strokeStyle = `rgba(255,255,255,${0.5 * clamp((run - 0.5) * 4)})`; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(g[0] - 0.6 * s, g[1]); c.lineTo(g2[0] - 0.6 * s, g2[1]); c.stroke(); } }
    const kk = clamp((k - 0.35) / 0.65); if (kk > 0.01) { const p = pt(bx + (run > 0.01 ? wob(1) : 0), y1), r = (1.6 + 3.4 * kk) * s, ry = r * (run > 0.02 && run < 0.97 ? 1.5 : 1.08);
        c.fillStyle = rgr(c, p[0] - r * 0.2, p[1] - ry * 0.2, r * 0.1, r * 1.15, [[0, 'rgba(255,255,255,0.95)'], [0.45, 'rgba(214,232,255,0.72)'], [1, 'rgba(150,180,230,0.3)']]); c.beginPath(); c.ellipse(p[0], p[1], r, ry, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(70,90,140,0.42)'; c.lineWidth = 0.8 * s; c.beginPath(); c.ellipse(p[0], p[1], r, ry, 0, 0.3, 2.6); c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p[0] - r * 0.3, p[1] - ry * 0.36, r * 0.26, 0, TAU); c.fill(); }
    c.restore();
}
// the frown between the brows (two short creases), for a face whose brows alone read too gently
function mmFrown(c, x, y, s, P, ex, k) {
    if (k <= 0.02) return; c.save(); c.lineCap = 'round'; c.strokeStyle = csA(P.skin.dark, 0.6 * k); c.lineWidth = 2.2 * s;
    for (const sd of [-1, 1]) { const a = mmHeadPt(x, y, s, P, ex, sd * 7, -40), b = mmHeadPt(x, y, s, P, ex, sd * (10 - 2 * k), -18), m = mmHeadPt(x, y, s, P, ex, sd * 11, -30); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke(); }
    c.restore();
}
// the reddened, wet look of held-back tears (lids and nose tip), on top of the skin
function mmFlush(c, x, y, s, P, ex, k) {
    if (k <= 0.01) return; c.save(); c.globalCompositeOperation = 'multiply';
    for (const sd of [-1, 1]) { const p = mmHeadPt(x, y, s, P, ex, sd * 52 * P.eyeX, 20); c.fillStyle = rgr(c, p[0], p[1], 2, 44 * s, [[0, `rgba(226,120,112,${0.34 * k})`], [1, 'rgba(226,120,112,0)']]); c.beginPath(); c.ellipse(p[0], p[1], 46 * s, 26 * s, 0, 0, TAU); c.fill(); }
    const n = mmHeadPt(x, y, s, P, ex, 0, 84, 8); c.fillStyle = rgr(c, n[0], n[1], 1, 24 * s, [[0, `rgba(226,120,112,${0.3 * k})`], [1, 'rgba(226,120,112,0)']]); c.beginPath(); c.arc(n[0], n[1], 24 * s, 0, TAU); c.fill();
    c.restore();
}

// ---------------------------------------------------------------- the room behind him, door on the right
// room coords = adBedroomBack's own (door 960..1260 x 620..1720). open 0..1.4 rad swings the door into the room.
function mmDoor(c, open, t, mom) {
    const xf = 1260 - 300 * Math.cos(open), pk = 300 * Math.sin(open) * 0.16;
    c.save(); c.lineJoin = 'round';
    // the hallway seen through the opening
    c.save(); c.beginPath(); c.rect(960, 620, Math.max(0, xf - 960), 1100); c.clip();
    c.fillStyle = lgr(c, 0, 620, 0, 1720, [[0, '#ffe0aa'], [0.55, '#f2b673'], [1, '#c9803f']]); c.fillRect(940, 600, 340, 1140);
    c.fillStyle = rgr(c, 1090, 640, 10, 360, [[0, 'rgba(255,246,214,0.95)'], [1, 'rgba(255,246,214,0)']]); c.fillRect(940, 600, 340, 600);
    c.fillStyle = '#8a5230'; c.fillRect(1010, 800, 120, 150); c.fillStyle = '#f6e6c4'; c.fillRect(1022, 812, 96, 126); c.fillStyle = '#d9925a'; c.beginPath(); c.arc(1070, 880, 26, 0, TAU); c.fill();
    c.fillStyle = 'rgba(150,84,40,0.5)'; c.fillRect(940, 1300, 340, 8); c.fillStyle = lgr(c, 0, 1560, 0, 1720, [[0, '#9a6236'], [1, '#6c4022']]); c.fillRect(940, 1560, 340, 180);
    if (mom) mom(c);
    c.restore();
    // frame, lit on its inner edges
    c.strokeStyle = '#141e3a'; c.lineWidth = 16; c.strokeRect(952, 612, 316, 1116); c.strokeStyle = `rgba(255,206,140,${0.75 * clamp(open * 2)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(962, 1720); c.lineTo(962, 622); c.lineTo(xf, 622); c.stroke();
    // the door leaf, swinging toward us on its right-hand hinges
    c.beginPath(); c.moveTo(xf, 620 - pk); c.lineTo(1262, 620); c.lineTo(1262, 1720); c.lineTo(xf, 1720 + pk * 1.6); c.closePath();
    c.fillStyle = lgr(c, xf, 0, 1262, 0, [[0, csMix('#2b4670', '#16223c', clamp(open))], [1, csMix('#31507e', '#101a30', clamp(open))]]); c.fill(); c.strokeStyle = 'rgba(12,16,34,0.9)'; c.lineWidth = 5; c.stroke();
    if (open < 1.2) { const pw = (1262 - xf); c.strokeStyle = 'rgba(12,16,34,0.5)'; c.lineWidth = 3; c.strokeRect(xf + pw * 0.14, 690, pw * 0.7, 380); c.strokeRect(xf + pw * 0.14, 1130, pw * 0.7, 480); }
    c.strokeStyle = `rgba(255,214,150,${0.9 * clamp(open * 3)})`; c.lineWidth = 5; c.beginPath(); c.moveTo(xf, 620 - pk); c.lineTo(xf, 1720 + pk * 1.6); c.stroke();
    c.fillStyle = '#e8c07a'; c.beginPath(); c.arc(xf + 26 * Math.cos(open), 1160, 11, 0, TAU); c.fill();
    c.restore();
}
// warm spill from the open door over the room (screen), in room coords
function mmSpill(c, open, k = 1) {
    const a = clamp(open / 1.1) * k; if (a <= 0.01) return; const xf = 1260 - 300 * Math.cos(open);
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = rgr(c, 1060, 1100, 60, 900, [[0, `rgba(255,186,110,${0.42 * a})`], [0.5, `rgba(255,170,96,${0.16 * a})`], [1, 'rgba(255,170,96,0)']]); c.fillRect(-200, -200, 1700, 2400);
    c.fillStyle = lgr(c, 1000, 1700, 300, 2050, [[0, `rgba(255,200,130,${0.62 * a})`], [1, 'rgba(255,200,130,0)']]);
    c.beginPath(); c.moveTo(962, 1722); c.lineTo(xf, 1722); c.lineTo(xf - 260, 2200); c.lineTo(-420, 2200); c.lineTo(-300, 1860); c.closePath(); c.fill();
    c.restore();
}
// the room as the laptop sees it: (ox, oy, k) place room coords on screen. o: { open, t, mom(c), spill, soft }
function mmRoom(ctx, t, ox, oy, k, o = {}) {
    ctx.fillStyle = '#121a30'; ctx.fillRect(0, 0, W, H);
    const tf = c => { c.translate(ox, oy); c.scale(k, k); };
    ctx.save(); tf(ctx); ctx.drawImage(adBedroomBack(), -160, -160); adBedroomLive(ctx, t, 540, 800, 1); ctx.restore();
    const open = o.open ?? 1.25;
    if (o.soft) csSoft(ctx, 'mmDoor', o.soft, c => { tf(c); mmDoor(c, open, t, o.mom); }, 0.5);
    else { ctx.save(); tf(ctx); mmDoor(ctx, open, t, o.mom); ctx.restore(); }
    ctx.save(); tf(ctx); mmSpill(ctx, open, o.spill ?? 1); ctx.restore();
}
// the lid of the laptop at the bottom of frame, out of focus (we are the laptop)
function mmLid(ctx, y, k = 1) { csSoft(ctx, 'mmLid', 14, c => { c.fillStyle = '#0c1018'; c.beginPath(); c.roundRect(60, y, 960, 700, 40); c.fill(); c.fillStyle = col('#9a7cff', 0.6 * k); c.fillRect(90, y - 6, 900, 10); }); }
// light that lands on Theo: the laptop from below, the hallway on his screen-right side, (shade) her shadow
function mmBoyLight(c, x, y, s, t, warm = 1, shade = 0) {
    const fl = 0.8 + 0.2 * Math.sin(t * 2.2), sc = '#9a7cff';
    c.fillStyle = lgr(c, 0, y + 560 * s, 0, y - 240 * s, [[0, col(sc, 0.4 * fl)], [0.55, col(sc, 0.12 * fl)], [1, col(sc, 0)]]); c.fillRect(0, 0, W, H);
    c.fillStyle = lgr(c, x - 330 * s, 0, x - 100 * s, 0, [[0, 'rgba(10,14,46,0.34)'], [1, 'rgba(10,14,46,0)']]); c.fillRect(0, 0, W, H);
    c.fillStyle = rgr(c, x + 380 * s, y - 60 * s, 20 * s, 470 * s, [[0, `rgba(255,186,116,${0.5 * warm})`], [0.6, `rgba(255,176,104,${0.16 * warm})`], [1, 'rgba(255,176,104,0)']]); c.fillRect(0, 0, W, H);
    if (shade > 0.01) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = lgr(c, x + 420 * s, y, x - 260 * s, y + 200 * s, [[0, `rgba(14,12,40,${0.5 * shade})`], [0.55, `rgba(14,12,40,${0.3 * shade})`], [1, 'rgba(14,12,40,0)']]); c.fillRect(0, 0, W, H); }
}
// light that lands on the mother: the hallway behind her (rim from the right), the laptop's violet from below-left
function mmMomLight(c, x, y, s, t, o = {}) {
    const fl = 0.85 + 0.15 * Math.sin(t * 2.2 + 1), back = o.back ?? 0.3, cool = o.cool ?? 1;
    c.fillStyle = `rgba(30,22,60,${back})`; c.fillRect(0, 0, W, H);
    c.fillStyle = rgr(c, x - 300 * s, y + 620 * s, 30 * s, 760 * s, [[0, col('#9a7cff', 0.34 * fl * cool)], [0.6, col('#7fb8ff', 0.1 * fl * cool)], [1, col('#7fb8ff', 0)]]); c.fillRect(0, 0, W, H);
    c.fillStyle = rgr(c, x + 400 * s, y - 120 * s, 30 * s, 460 * s, [[0, `rgba(255,196,124,${o.rim ?? 0.5})`], [1, 'rgba(255,196,124,0)']]); c.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- SHOT 1 · 41.03-42.35 the door opens (last bar of THE TUNE)
const mmBoyA = csActor(csKeys([
    [41.0, { yaw: 0.07, pitch: 0.2, roll: -0.03, lookX: 0.46, lookY: 0.66, browIn: 0.7, sad: 0.7, browUp: 0.34, press: 0.55, wide: 0.06, chin: 0.3, smile: 0, jaw: 0, twist: 0 }],
    [41.36, { pitch: 0.2, lookY: 0.66, lookX: 0.46 }],
    [41.47, { wide: 0.65, browUp: 0.7, browIn: 0.4, lookX: 0.78, lookY: 0.0, pitch: 0.06, press: 0, sad: 0.3, jaw: 0.18, chin: 0 }, 's'],
    [41.78, { yaw: 0.19, roll: 0.11, pitch: -0.05, lookX: 0.8, lookY: -0.22, wide: 0.4, browUp: 0.6, twist: 0.42, headDx: 10 }, 'b'],
    [42.06, { smile: 0.28, smileL: 0.1, cheek: 0.1, jaw: 0.1, wide: 0.2, browUp: 0.7, browIn: 0.35, sad: 0.25, yaw: 0.2, lookY: -0.25 }, 'o'],
    [42.36, { smile: 0.32, jaw: 0.12, yaw: 0.2, roll: 0.13 }],
]), { blinks: [[41.6, 0.1, 1]], breath: { rate: 18, amp: 0.9 }, drift: 0.004, lag: 1.4, seed: 51 });
const mmMomA = csActor(csKeys([
    [41.3, { yaw: -0.2, lookX: -0.45, lookY: 0.25, pitch: 0.06, smile: 0.32, cheek: 0.2, browUp: 0.3, squint: 0.12, roll: 0.05, lidL: 0.12, lidR: 0.12 }],
    [42.0, { yaw: -0.24, lookX: -0.5, lookY: 0.3, smile: 0.36, browUp: 0.34 }],
    [42.2, { lookY: 0.7, lookX: -0.4, pitch: 0.14, smile: 0.22, browUp: 0.2 }, 'o'],
    [42.36, { lookY: 0.75, smile: 0.12, browIn: 0.2 }],
]), { blinks: [[41.86, 0.11, 1]], breath: { rate: 14, amp: 0.8 }, drift: 0.004, seed: 62 });
function mmDoorOpen(t) { return 1.22 * backOut(span(t, MM.a + 0.03, MM.a + 0.5), 1.15); }
shot(MM.a, MM.b, (ctx, u, t) => {
    const open = mmDoorOpen(t), z = 1 + 0.05 * easeOut(u / 1.33, 2), ex = mmBoyA(t);
    // she comes down the hall and stops in the doorway: two steps, a hand on the frame
    const walk = smoother(span(t, MM.a + 0.3, MM.a + 1.05)), step = Math.sin(clamp((t - MM.a - 0.3) / 0.75) * Math.PI * 2);
    const mx = lerp(1150, 1062, walk), ms = lerp(0.44, 0.52, walk), my = lerp(872, 880, walk) - Math.abs(step) * 9 * (1 - walk * 0.3), mex = mmMomA(t);
    mex.lean = -0.015 * step; mex.bodyDx = step * 5;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540 - 16 * easeOut(u / 1.33, 2), -900);
    const ox = -250, oy = -70;
    mmRoom(ctx, t, ox, oy, 1, { open, soft: 0, mom: c => {
        if (walk <= 0.001 && open < 0.2) return;
        // legs and slippers under the cardigan; her long shadow reaches into the room
        const hy = my + 700 * ms, hw = 205 * ms; c.fillStyle = lgr(c, mx - hw, 0, mx + hw, 0, [[0, '#2e2640'], [0.6, '#4a3c5c'], [1, '#5a4664']]); c.strokeStyle = CS_INK; c.lineWidth = 3;
        c.beginPath(); c.moveTo(mx - hw, hy); c.lineTo(mx - hw * 0.86 - step * 5, 1716); c.lineTo(mx - 8 - step * 5, 1716); c.lineTo(mx, hy + 190 * ms); c.lineTo(mx + 8 + step * 5, 1716); c.lineTo(mx + hw * 0.86 + step * 5, 1716); c.lineTo(mx + hw, hy); c.closePath(); c.fill(); c.stroke();
        mmFig(c, MM_M, mx, my, ms, mex, MM_LT.mom, t, { key: 'mmW1', fig: { head: {} }, pre: g => { g.beginPath(); g.rect(mx - 600, my - 600, 1200, 600 + 760 * ms); g.clip(); },
            light: g => { g.fillStyle = 'rgba(40,24,50,0.3)'; g.fillRect(mx - 900, my - 900, 1800, 2600); g.fillStyle = rgr(g, mx + 170, my - 60, 10, 300, [[0, 'rgba(255,206,140,0.42)'], [1, 'rgba(255,206,140,0)']]); g.fillRect(mx - 900, my - 900, 1800, 2600); } });
    } });
    // her shadow thrown across the floor toward him, and over the wall edge
    ctx.save(); ctx.translate(ox, oy); adShadow(ctx, lerp(1010, 800, walk), 1800, 420 * clamp(open), 86, 0.62 * clamp(open * 1.4) * (0.4 + 0.6 * walk), -0.32, '20,14,40'); ctx.restore();
    // Theo in the foreground, caught proud of his drawing
    const x = 322, y = 1010, s = 1.04;
    ex.bodyDy = -12 * adWobble(t, 41.4, 5, 7) * 1.2 - 8 * pulseAt([41.44], t, 0.09); ex.shrugL = (ex.shrugL || 0) + 0.3 * pulseAt([41.45], t, 0.16); ex.shrugR = (ex.shrugR || 0) + 0.3 * pulseAt([41.45], t, 0.16);
    ex.lean = 0.06 * smoother(span(t, 41.5, 41.9)); ex.bodyDx = 16 * smoother(span(t, 41.5, 41.9)); ex.shrugR = (ex.shrugR || 0) - 0.2 * smoother(span(t, 41.5, 41.9)); ex.shrugL = (ex.shrugL || 0) + 0.14 * smoother(span(t, 41.5, 41.9));
    adShadow(ctx, x + 40, y + 420, 520, 420, 0.3, 0, '8,10,30');
    mmFig(ctx, CS_PERS.theo, x, y, s, ex, MM_LT.boy, t, { key: 'mmW2', light: c => mmBoyLight(c, x, y, s, t, clamp(open) * 0.9, 0) });
    ctx.restore();
    mmLid(ctx, 1800);
    csDust(ctx, t, { x: 500, y: 500, w: 580, h: 1100, n: 30, seed: 31, a: 0.45 * clamp(open), size: 2.4, col: '#ffd9a0' });
}, { post: { bloom: t => 0.3 + 0.16 * clamp(mmDoorOpen(t)), grade: 'rgba(120,110,200,0.1)', vig: 0.72, grain: 0.05 } });

// ---------------------------------------------------------------- SHOT 2 · 42.35-43.24 what she sees (WARM begins)
// The same desk as TIME's top-down (tmTop, its end state), so the drawing, the clock and the pencilled "x² = 9  x" match.
const MM_NB = TM_D.nb1;
function mmSilhouette(c) {   // head, neck and shoulders lying across the desk; origin = base of the neck, head toward -x
    c.beginPath(); c.moveTo(-10, -70); c.bezierCurveTo(-60, -74, -84, -84, -110, -112); c.bezierCurveTo(-150, -146, -250, -156, -330, -134); c.bezierCurveTo(-420, -108, -452, -46, -452, 0);
    c.bezierCurveTo(-452, 54, -420, 110, -330, 134); c.bezierCurveTo(-250, 154, -150, 144, -110, 112); c.bezierCurveTo(-84, 84, -60, 74, -10, 70);
    c.bezierCurveTo(60, 84, 150, 190, 230, 330); c.bezierCurveTo(280, 420, 330, 470, 420, 500); c.lineTo(1700, 560); c.lineTo(1700, -560); c.lineTo(420, -500);
    c.bezierCurveTo(330, -470, 280, -420, 230, -330); c.bezierCurveTo(150, -190, 60, -84, -10, -70); c.closePath(); c.fill();
}
shot(MM.b, MM.c, (ctx, u, t) => {
    const d = MM.c - MM.b, p = easeInOut(u / d, 2), cam = { x: lerp(-150, -140, p), y: lerp(-60, 40, p), z: lerp(0.96, 1.0, p), r: -0.008 - 0.015 * p };
    tmTop(ctx, t, { cam, mins: 1427, vid: 1, nb: MM_NB, wt: 99, sheet: TM_D.sheet, p: 1, glow: 0.16 + 0.05 * Math.sin(t * 3), pencils: 1, lamp: 1, lampAt: [720, 960], clockGlow: 0.7, pen: null, left: null });
    // the pencil he dropped when the door opened, on the sheet where his hand was
    layer(ctx, cam, 1, () => { const tp = tmShPt([150, 96]); tmPencil(ctx, tp[0], tp[1], 300, 0.5, '#4a5ae0', { w: 18, lead: '#4a5ae0' }); });
    // the hallway's warm light arrives from the right; then her shadow slides over the homework
    const warm = easeOut(u / 0.3, 2); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 1200, 1300, 100, 900, [[0, `rgba(255,186,116,${0.4 * warm})`], [1, 'rgba(255,186,116,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const sh = easeOut(span(u, 0.06, 0.74), 2.2), sx = lerp(1700, 470, sh), sy = lerp(1900, 1290, sh) + 10 * Math.sin(t * 1.7);
    csSoft(ctx, 'mmShadow', 22, c => { layer(c, cam, 1, () => { c.fillStyle = 'rgba(12,10,36,0.62)'; c.translate(sx, sy); c.rotate(0.5); c.scale(0.86, 0.86); mmSilhouette(c); }); }, 0.25);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 22, seed: 44, a: 0.3, size: 2.2, col: '#ffd9a0' });
}, { post: { bloom: 0.4, grade: 'rgba(140,125,220,0.1)', vig: 0.74, grain: 0.05 } });

// ---------------------------------------------------------------- SHOT 3 · 43.24-45.0 the question (her close-up, from his chair)
let _mmUp = null;
function mmUpBg() {   // looking up at her from the desk: ceiling line, fairy lights, glow stars, the bright doorway behind her right shoulder
    if (_mmUp) return _mmUp; const a = mkCanvas(1400, 2300), g = a.getContext('2d'); g.translate(160, 190);
    g.fillStyle = lgr(g, 0, -190, 0, 2100, [[0, '#141d38'], [0.45, '#22365e'], [1, '#182644']]); g.fillRect(-160, -190, 1400, 2300);
    g.fillStyle = '#101830'; g.beginPath(); g.moveTo(-160, -190); g.lineTo(1240, -190); g.lineTo(1240, 60); g.lineTo(-160, 230); g.fill();           // the ceiling, seen from below
    g.strokeStyle = 'rgba(12,20,44,0.4)'; g.lineWidth = 4; for (let x = -100; x < 1300; x += 200) { g.beginPath(); g.moveTo(x, 200 - x * 0.12); g.lineTo(x - 40, 2100); g.stroke(); }
    const r = rngFrom(88); for (let i = 0; i < 22; i++) { const x = -120 + r() * 800, y = 240 + r() * 700, q = 7 + r() * 9; g.fillStyle = `rgba(190,255,200,${0.35 + 0.4 * r()})`; g.beginPath(); for (let k = 0; k < 10; k++) { const an = k * Math.PI / 5 - 1.57, rr = k % 2 ? q * 0.45 : q; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); }
    // the doorway (right), towering: hallway light, the frame, the door leaf edge
    g.fillStyle = lgr(g, 0, 300, 0, 2100, [[0, '#ffe4b4'], [0.6, '#f2b673'], [1, '#c9803f']]); g.beginPath(); g.moveTo(700, 330); g.lineTo(1100, 250); g.lineTo(1140, 2100); g.lineTo(660, 2100); g.closePath(); g.fill();
    g.fillStyle = rgr(g, 900, 420, 20, 520, [[0, 'rgba(255,250,224,0.95)'], [1, 'rgba(255,250,224,0)']]); g.fillRect(600, 200, 640, 900);
    g.strokeStyle = '#0e1630'; g.lineWidth = 30; g.beginPath(); g.moveTo(660, 2100); g.lineTo(700, 330); g.lineTo(1100, 250); g.stroke();
    g.fillStyle = '#16223e'; g.beginPath(); g.moveTo(1100, 236); g.lineTo(1240, 180); g.lineTo(1240, 2100); g.lineTo(1140, 2100); g.closePath(); g.fill();
    g.fillStyle = rgr(g, 880, 900, 100, 1100, [[0, 'rgba(255,186,110,0.34)'], [1, 'rgba(255,186,110,0)']]); g.fillRect(-160, -190, 1400, 2300);
    _mmUp = mkCanvas(1400, 2300); const b = _mmUp.getContext('2d'); b.filter = 'blur(9px)'; b.drawImage(a, 0, 0); return _mmUp;
}
function mmUpLive(ctx, t) {   // fairy lights as soft discs along the ceiling line
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cs = ['#ffd27a', '#7fe8ff', '#c9a0ff', '#ff9a7a'];
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = -60 + u * 760, y = 250 - u * 70 + Math.sin(u * Math.PI * 2.5) * 40, tw = 0.6 + 0.4 * Math.sin(t * 2.6 + i * 1.9), c = cs[i % 4];
        ctx.fillStyle = rgr(ctx, x, y, 4, 60, [[0, col(c, 0.5 * tw)], [0.6, col(c, 0.28 * tw)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(x, y, 60, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// "Why didn't you even try?" as mouth shapes [t, jaw, oh, smile, press]
const MM_SAY = [[43.5, 0, 0, 0, 0], [43.58, 0.16, 0.75, 0, 0], [43.68, 0.5, 0.1, 0, 0], [43.78, 0.2, 0, 0.2, 0], [43.87, 0.26, 0, 0.1, 0], [43.96, 0.07, 0, 0, 0.15], [44.07, 0.16, 0.7, 0, 0], [44.2, 0.06, 0.1, 0, 0],
    [44.3, 0.17, 0, 0.3, 0], [44.4, 0.08, 0, 0.05, 0.3], [44.48, 0.2, 0, 0.12, 0], [44.57, 0.1, 0.3, 0, 0.1], [44.67, 0.56, 0, 0.05, 0], [44.8, 0.3, 0, 0.22, 0], [44.93, 0, 0, 0, 0.2]];
function mmSay(ex, t) {
    let i = 0; while (i < MM_SAY.length - 2 && MM_SAY[i + 1][0] <= t) i++; const A = MM_SAY[i], B = MM_SAY[i + 1], u = smooth(clamp((t - A[0]) / (B[0] - A[0])));
    ex.jaw = (ex.jaw || 0) + lerp(A[1], B[1], u); ex.oh = (ex.oh || 0) + lerp(A[2], B[2], u); ex.smile = (ex.smile || 0) + lerp(A[3], B[3], u) * 0.5; ex.press = (ex.press || 0) + lerp(A[4], B[4], u); return ex;
}
const mmMomB = csActor(csKeys([
    // reading the desk -> up to him, confused -> the question turns to frustration -> she shuts her eyes on a breath
    [43.2, { yaw: -0.2, pitch: 0.24, roll: 0.02, lookX: -0.4, lookY: 0.75, browIn: 0.3, browUp: 0.1, smile: 0.06, lidL: 0.2, lidR: 0.2 }],
    [43.34, { lookX: -0.42, lookY: 0.78, browIn: 0.4 }],
    [43.5, { lookX: -0.3, lookY: 0.42, pitch: 0.16, yaw: -0.24, roll: 0.1, browUp: 0.7, browIn: 0.55, wide: 0.2, lidL: 0, lidR: 0, sad: 0.15, smile: 0 }, 'o'],
    [43.95, { roll: 0.12, browUp: 0.75, browIn: 0.6, pitch: 0.14 }],
    [44.3, { browUp: 0.2, browIn: 1.0, browDown: 0.6, roll: 0.03, squint: 0.25, pitch: 0.2, wide: 0, sad: 0 }, 'io'],
    [44.68, { browUp: 0, browDown: 1.0, browIn: 1.1, squint: 0.4, pitch: 0.25, yaw: -0.28, sad: 0.15, tense: 0.3 }, 'o'],
    [44.86, { pitch: 0.17, press: 0.6, tense: 0.6, flare: 0.5, browDown: 0.9, lidL: 0.5, lidR: 0.5, lookY: 0.6 }, 'io'],
    [45.0, { pitch: 0.2, lidL: 0.75, lidR: 0.75, press: 0.6, roll: -0.03 }],
]), { blinks: [[43.4, 0.12, 1], [44.22, 0.1, 1]], breath: { rate: 16, amp: 1 }, sighs: [44.74], drift: 0.004, lag: 0.6, seed: 71 });
// her screen-right arm: k 0 (out of frame, right) .. 1 (fingers pressed to her brow/temple); chest 0..1 lets it fall to her breastbone
function mmMomArm(x, y, s, ex, k, chest = 0, press = 0, chY = 596) {
    const M = MM_M, hs = s * 0.84, T = mmHeadPt(x, y, s, M, ex, 100, -84), hr0 = -0.42, d = [Math.sin(hr0), -Math.cos(hr0)];
    const brow = [T[0] - d[0] * 150 * hs + 4 * s * press, T[1] - d[1] * 150 * hs], off = [x + 500 * s, y + 500 * s], ch = [x + 96 * s, y + chY * s];
    const a = k < 1 ? [lerp(off[0], brow[0], k) + 60 * s * Math.sin(k * Math.PI), lerp(off[1], brow[1], k)] : brow;
    const wx = lerp(a[0], ch[0], chest) + 50 * s * Math.sin(chest * Math.PI), wy = lerp(a[1], ch[1], chest), hr = lerp(lerp(0.25, hr0, k), -0.95, chest);
    const elbow = [lerp(lerp(x + 520 * s, x + 272 * s, k), x + 318 * s, chest), lerp(lerp(y + 980 * s, y + 600 * s, k), y + (chY + 204) * s, chest)];
    return { arms: k > 0.02 ? [{ sd: 1, hand: adOpenArmH(wx, wy, hs, hr), defer: true, noHand: true, elbow }] : [],
        draw: c => { if (k <= 0.02) return; adShadow(c, wx - 30 * s, wy - 70 * s, 110 * s, 90 * s, 0.26 * Math.max(k >= 1 ? 1 - chest : 0, chest), 0, '40,20,30');
            adHandOpen(c, wx, wy, hs, hr, { skin: M.skin, curl: [0.5, 0.56, 0.62, 0.7].map(v => v - 0.12 * press + 0.1 * chest), spread: 0.16, thumb: 0.34, thumbCurl: 0.4, press: [press, press, press * 0.6, 0], lx: 0.6 }); } };
}
function mmMomShot(ctx, t, ex, fr, o = {}) {   // fr: { x, y, s, bgx, bgy, bgk }
    const { x, y, s } = fr;
    ctx.fillStyle = '#141d38'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540 + fr.bgx, 960 + fr.bgy); ctx.scale(fr.bgk, fr.bgk); ctx.translate(-540, -960); ctx.drawImage(mmUpBg(), -160, -190); mmUpLive(ctx, t); ctx.restore();
    // the hallway light wraps round her: a soft halo behind the head and shoulders
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, x + 250 * s, y + 40 * s, 40 * s, 620 * s, [[0, 'rgba(255,200,130,0.34)'], [1, 'rgba(255,200,130,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    mmFig(ctx, MM_M, x, y, s, ex, MM_LT.mom, t, { key: 'mmM', fig: o.fig, mid: o.mid, light: c => mmMomLight(c, x, y, s, t, { back: 0.2, rim: 0.55 }) });
    csDust(ctx, t, { x: 300, y: 100, w: 780, h: 1300, n: 26, seed: 71, a: 0.4, size: 2.6, col: '#ffd9a0' });
}
shot(MM.c, MM.d, (ctx, u, t) => {
    const d = MM.d - MM.c, p = u / d, ex = mmSay(mmMomB(t), t), s = 1.5 + 0.13 * easeInOut(p, 1.6), x = 560 - 14 * p, y = 640 + 10 * p;
    // weight: a lean in on "even TRY", then back onto her heels with the breath
    const inK = smoother(span(t, 44.2, 44.66)) * (1 - smoother(span(t, 44.74, 45.0)));
    ex.lean = -0.03 * inK + 0.01 * smoother(span(t, 44.8, 45.0)); ex.bodyDy = 10 * inK; ex.bodyDx = -12 * inK; ex.headDx = (ex.headDx || 0) - 6 * inK;
    ex.pitch += 0.03 * pulseAt([43.68, 44.3, 44.67], t, 0.1);
    ex.yaw += 0.05 * Math.sin((t - 44.28) * TAU * 2.6) * smoother(span(t, 44.26, 44.4)) * (1 - smoother(span(t, 44.7, 44.9)));   // a small shake of the head on "even try"
    const fk = smoother(span(t, 44.1, 44.6));
    // the body: shoulders up on the breath before the question, a shrug of disbelief on "even", weight onto the near hip
    const inh = pulseAt([43.46], t, 0.22), shr = smoother(span(t, 44.22, 44.4)) * (1 - smoother(span(t, 44.6, 44.85)));
    ex.shoulders = (ex.shoulders || 0) + 0.16 * inh + 0.2 * shr - 0.14 * smoother(span(t, 44.8, 45.0)); ex.shrugL = 0.12 * shr; ex.twist = -0.12 * smoother(span(t, 43.4, 43.8)) + 0.1 * inK;
    ex.bodyDx += 10 * smoother(span(t, 43.3, 43.7)); ex.lean += 0.022 * smoother(span(t, 43.3, 43.7)); ex.squash = 0.012 * smoother(span(t, 44.82, 45.0));
    ex.hairLag = (ex.hairLag || 0) - 5 * Math.cos((t - 44.28) * TAU * 2.6) * smoother(span(t, 44.3, 44.45)) * (1 - smoother(span(t, 44.75, 44.95)));
    // her hand comes up to her brow: fingertips pressed at the temple as her eyes close
    const hk = easeInOut(span(t, 44.34, 44.76), 2), pr = smoother(span(t, 44.74, 44.92)); ex.roll += 0.07 * pr; ex.headDx = (ex.headDx || 0) + 5 * pr; ex.browDownR = 0.3 * pr;
    const A = mmMomArm(x, y, s, ex, hk, 0, pr);
    mmMomShot(ctx, t, ex, { x, y, s, bgx: -30 * p, bgy: 20 * p, bgk: 1.04 + 0.05 * p }, { fig: { arms: A.arms }, mid: c => { mmFrown(c, x, y, s, MM_M, ex, fk); A.draw(c); } });
}, { post: { bloom: 0.34, grade: 'rgba(170,120,150,0.08)', vig: 0.74, grain: 0.05 } });

// ---------------------------------------------------------------- SHOT 4 · 45.0-47.21 he sinks (one unbroken push to his eyes)
const mmBoyC = csActor(csKeys([
    // the smile dies -> he starts to explain -> nothing comes -> eyes drop -> the head follows -> holding it in
    [45.0, { yaw: 0.18, roll: 0.1, pitch: -0.1, lookX: 0.78, lookY: -0.42, smile: 0.26, cheek: 0.1, browUp: 0.65, browIn: 0.3, jaw: 0.1, twist: 0.2, wide: 0.15 }],
    [45.22, { smile: 0.0, cheek: 0, browUp: 0.55, browIn: 0.3, sad: 0.2, jaw: 0.04, wide: 0.22 }, 'o'],
    [45.42, { jaw: 0.3, oh: 0.15, browUp: 0.7, browIn: 0.45, lookY: -0.38, pitch: -0.12, yaw: 0.2 }, 'o'],
    [45.62, { jaw: 0.24, lookX: 0.3, lookY: 0.1, sad: 0.35 }, 'io'],
    [45.82, { jaw: 0.02, oh: 0, press: 0.3, lookX: 0.5, lookY: -0.3, browUp: 0.6, browIn: 0.5, sad: 0.5, wide: 0 }, 'io'],
    [46.1, { lookX: 0.2, lookY: 0.62, pitch: 0.0, yaw: 0.14, roll: 0.02, lidL: 0.15, lidR: 0.15, twist: 0.1 }, 'io'],
    [46.7, { pitch: 0.3, yaw: 0.1, roll: -0.04, lookX: 0.05, lookY: 0.7, browUp: 0.55, browIn: 0.5, sad: 0.8, press: 0.55, tense: 0.5, chin: 0.8, trem: 0.7, wet: 0.7, lidL: 0.26, lidR: 0.26, lidLow: 0.4, twist: 0, pout: 0.15 }, 'io'],
    [47.21, { pitch: 0.34, yaw: 0.06, sad: 0.9, press: 0.6, chin: 1, trem: 1, wet: 1, lidLow: 0.5, browIn: 0.55, lookY: 0.74 }, 'io'],
]), { blinks: [[45.3, 0.1, 1], [46.0, 0.13, 1], [46.52, 0.11, 0.8], [46.84, 0.16, 0.9]], swallows: [46.3], breath: { rate: 26, amp: 0.55 }, drift: 0.003, lag: 1.2, seed: 83 });
function mmBoyCU(ctx, t, ex, x, y, s, o = {}) {
    const zb = Math.pow(Math.max(s, 1.5) / 1.5, 0.42), ox = x - 60 * zb - 540 * zb - 40, oy = y - 150 * Math.min(s, 6) - 545 * zb;
    mmRoom(ctx, t, ox, oy, zb, { open: 1.22, soft: 3 + s, spill: 0.9 });
    adShadow(ctx, x + 10 * s, y + 520 * s, 560 * s, 520 * s, 0.34, 0, '8,10,30');
    mmFig(ctx, CS_PERS.theo, x, y, s, ex, MM_LT.boy, t, { key: 'mmB', fig: o.fig, mid: (c, F) => { mmFlush(c, x, y, s, CS_PERS.theo, ex, o.flush || 0); mmTear(c, x, y, s, CS_PERS.theo, ex, 1, o.tear || 0, o.run || 0); if (o.tear2) mmTear(c, x, y, s, CS_PERS.theo, ex, -1, o.tear2, 0); if (o.mid) o.mid(c, F); },
        light: c => mmBoyLight(c, x, y, s, t, 0.95, o.shade ?? 0.6) });
}
shot(MM.d, MM.e, (ctx, u, t) => {
    const d = MM.e - MM.d, ex = mmBoyC(t), p = easeInOut(span(t, 45.75, MM.e), 1.7), s = lerp(1.52, 3.15, p) + 0.04 * u, x = lerp(520, 548, p), y = lerp(770, 742, p);
    const sink = smoother(span(t, 45.9, 46.9)), hold = smoother(span(t, 46.4, 47.1));
    // the body: a small eager turn toward her dies; the shoulders come up round the ears, then everything sinks
    ex.shoulders = (ex.shoulders || 0) + 0.12 * hold - 0.1 * sink; ex.bodyDy = 16 * sink + 3 * hold * Math.sin(t * 43) * 0.5; ex.lean = 0.03 * (1 - sink) - 0.012 * sink; ex.squash = 0.012 * sink;
    ex.headDx = (ex.headDx || 0) + hold * 0.7 * Math.sin(t * 57) + hold * 0.4 * Math.sin(t * 91 + 1); ex.headDy = (ex.headDy || 0) + 4 * sink;
    // a caught breath at 46.6: two short pulls
    const hitch = pulseAt([46.58, 46.76], t, 0.07); ex.shoulders += 0.1 * hitch; ex.flare = (ex.flare || 0) + 0.6 * hitch; ex.headDy -= 2.5 * hitch;
    // he starts to explain: a breath in, the shoulders lift with it, then nothing comes
    const tryK = pulseAt([45.36], t, 0.2); ex.shoulders += 0.12 * tryK; ex.bodyDy -= 8 * tryK;
    mmBoyCU(ctx, t, ex, x, y, s, { flush: smoother(span(t, 46.0, 47.0)), tear: 0.8 * smoother(span(t, 46.4, 47.2)), tear2: 0.4 * smoother(span(t, 46.7, 47.2)), shade: 0.55 + 0.2 * sink });
    if (y + 700 * s < H + 80) mmLid(ctx, y + 700 * s);
    csDust(ctx, t, { x: 0, y: 300, w: W, h: 1400, n: 30, seed: 12, a: 0.36, size: 2.6, col: '#ffd9a0' });
}, { post: { bloom: 0.3, grade: 'rgba(120,110,200,0.1)', vig: t => 0.72 + 0.12 * smoother(span(t, 46, 47.2)), grain: 0.05 } });

// ================================================================ UNDERSTANDING · 49.41-54.26 (TOGETHER)
// ---------------------------------------------------------------- SHOT 5a · 49.41-49.85 the tear goes
shot(MM.f, MM.g, (ctx, u, t) => {
    const ex = mmBoyC(MM.e); const sq = smoother(span(t, MM.f + 0.03, MM.f + 0.13)) * (1 - smoother(span(t, MM.f + 0.2, MM.f + 0.36)));
    ex.breathK = 0.5 + 0.3 * Math.sin(t * 3); ex.blink = Math.max(ex.blink || 0, sq); ex.squint = 0.5 * sq; ex.chin = 1; ex.trem = 0.8; ex.headDx = 0.5 * Math.sin(t * 57); ex.headDy = 0;
    const s = 4.3 + 0.25 * u, run = easeIn(span(t, MM.f + 0.1, MM.g + 0.02), 1.9), P = CS_PERS.theo;
    const e0 = mmHeadPt(0, 0, s, P, ex, 52 * P.eyeX, 12), x = 560 - e0[0], y = lerp(640, 560, easeInOut(u / 0.44, 2)) - e0[1];
    mmBoyCU(ctx, t, ex, x, y, s, { flush: 1, tear: 1, run, tear2: 0.5, shade: 0.5 });
}, { post: { bloom: 0.3, grade: 'rgba(140,110,190,0.1)', vig: 0.86, grain: 0.05 } });

// ---------------------------------------------------------------- SHOT 5b · 49.85-51.18 her face lets go, and she comes down to him
const mmMomC = csActor(csKeys([
    // still braced -> she SEES the tear: her eyes go over his face -> one brow lets go, then the other -> a breath catches, the lips part
    // -> the shoulders come down, the head tilts, the eyes fill -> the smallest sorry smile -> and only then she goes to him
    [49.8, { yaw: -0.26, pitch: 0.2, roll: 0.02, lookX: -0.3, lookY: 0.46, browDown: 0.7, browIn: 0.9, squint: 0.3, press: 0.5, tense: 0.4 }],
    [49.98, { browDown: 0.7, browIn: 0.9, press: 0.5, squint: 0.3 }],
    [50.06, { lookX: -0.36, lookY: 0.4, squint: 0.12, wide: 0.12, browDown: 0.55 }, 'o'],
    [50.2, { lookX: -0.24, lookY: 0.52, browDown: 0.3, browUpL: 0.3, press: 0.3, tense: 0.2, wide: 0.16 }, 'io'],
    [50.36, { lookX: -0.33, lookY: 0.44, browDown: 0, browIn: 0.6, browUpL: 0.4, browUp: 0.3, squint: 0, press: 0, tense: 0, jaw: 0.14, pitch: 0.14, wide: 0.2 }, 'io'],
    [50.56, { browUp: 0.55, browUpL: 0.1, browIn: 0.55, sad: 0.4, wide: 0.08, jaw: 0.1, roll: -0.03, lookX: -0.28, lookY: 0.5 }, 'io'],
    [50.8, { sad: 0.62, jaw: 0.05, roll: -0.08, pitch: 0.18, lidLow: 0.3, wet: 0.45, browUpL: 0, trem: 0.25, wide: 0, lookX: -0.32, lookY: 0.46 }, 'io'],
    [51.0, { sad: 0.5, smile: 0.12, cheek: 0.1, jaw: 0.02, trem: 0.1, roll: -0.1, pitch: 0.2, yaw: -0.3, browUp: 0.6 }, 'io'],
    [51.18, { sad: 0.45, smile: 0.16, cheek: 0.12, trem: 0, roll: -0.11, pitch: 0.22, yaw: -0.34, lookY: 0.4 }, 'io'],
]), { blinks: [[50.13, 0.09, 1], [50.7, 0.16, 1]], breath: { rate: 15, amp: 1 }, sighs: [50.34], swallows: [50.86], drift: 0.004, lag: 0.7, seed: 72 });
shot(MM.g, MM.h, (ctx, u, t) => {
    const ex = mmMomC(t), dn = easeInOut(span(t, 50.9, MM.h + 0.3), 2), s = 1.82, x = 590 - 50 * dn, y = 590 + 120 * dn, inh = pulseAt([50.36], t, 0.2);
    // the caught breath lifts her; then her weight comes off the door frame and toward him
    ex.lean = -0.012 * inh - 0.02 * smoother(span(t, 50.7, 50.95)) - 0.04 * dn; ex.bodyDy = -9 * inh + 6 * smoother(span(t, 50.5, 50.8)); ex.bodyDx = -8 * smoother(span(t, 50.7, 51.0)); ex.headDx = (ex.headDx || 0) - 5 * dn;
    // the hand leaves her brow and comes to rest on her chest; the shoulders let go with the breath out
    const drop = easeInOut(span(t, 50.3, 50.82), 2), rel = smoother(span(t, 50.44, 50.9)); ex.shoulders = (ex.shoulders || 0) + 0.12 * (1 - rel) + 0.06 * inh - 0.12 * rel; ex.roll += 0.06 * (1 - drop); ex.twist = -0.1 * rel;
    const A = mmMomArm(x, y, s, ex, 1, drop, (1 - drop) * 0.8 + 0.5 * pulseAt([50.84], t, 0.2), 410);
    mmMomShot(ctx, t, ex, { x, y, s, bgx: -20, bgy: -70 * dn, bgk: 1.22 }, { fig: { arms: A.arms }, mid: c => { mmFrown(c, x, y, s, MM_M, ex, 1 - smoother(span(t, 50.08, 50.5))); A.draw(c); } });
}, { post: { bloom: 0.36, grade: 'rgba(190,130,130,0.09)', vig: 0.74, grain: 0.05 } });

// ---------------------------------------------------------------- SHOTS 6 + 8 · the two of them at the desk
const MM_T = { land: 51.6176, squeeze: 53.824 };
const mmBoyD = csActor(csKeys([
    [51.1, { pitch: 0.32, yaw: 0.04, roll: -0.03, lookX: 0.0, lookY: 0.72, sad: 0.8, press: 0.5, chin: 0.8, trem: 0.6, wet: 0.9, browUp: 0.5, browIn: 0.5, lidL: 0.25, lidR: 0.25, lidLow: 0.4 }],
    [51.62, { pitch: 0.32, lookX: 0.0 }],
    [51.74, { lookX: 0.46, lookY: 0.5, browUp: 0.66 }, 'o'],
    [52.06, { pitch: 0.25, yaw: 0.1, roll: 0.04, lookX: 0.36, lookY: 0.52, sad: 0.62, press: 0.36, trem: 0.3, chin: 0.5, lidL: 0.14, lidR: 0.14 }, 'io'],
    // (the page insert) ... the sleeve comes off his eye; a shaky breath out; he looks up at her; the smile comes last and stays small
    [52.94, { pitch: 0.2, yaw: 0.07, roll: 0.0, lookX: 0.06, lookY: 0.62, sad: 0.42, press: 0.26, trem: 0.14, chin: 0.25, wet: 0.75, browUp: 0.45, browIn: 0.36, lidL: 0.2, lidR: 0.2, lidLow: 0.36, smile: 0 }, 'h'],
    [53.3, { pitch: 0.2, lookY: 0.66, press: 0.2 }],
    [53.46, { pitch: 0.15, sad: 0.32, press: 0, trem: 0.1, jaw: 0.13, oh: 0.12, browIn: 0.26, chin: 0.1 }, 'io'],
    [53.62, { jaw: 0.03, oh: 0, trem: 0, chin: 0, lookX: 0.5, lookY: 0.1, pitch: 0.08, yaw: 0.12 }, 'io'],
    [53.8, { lookX: 0.76, lookY: -0.3, pitch: 0.02, yaw: 0.16, roll: 0.07, browUp: 0.52, browIn: 0.16, sad: 0.22 }, 'o'],
    [54.02, { roll: 0.1, pitch: -0.02, sad: 0.16, smileL: 0.1, smile: 0.06, lidL: 0.16, lidR: 0.16 }, 'io'],
    [54.27, { smile: 0.15, smileL: 0.22, cheek: 0.14, sad: 0.12, lidLow: 0.42, lidL: 0.18, lidR: 0.18, yaw: 0.18 }, 'io'],
]), { blinks: [[51.3, 0.14, 1], [51.68, 0.1, 1], [53.56, 0.13, 1], [54.08, 0.13, 1]], swallows: [51.9], breath: { rate: t => (t < 52 ? 24 : 15), amp: t => (t < 52 ? 0.6 : 1.1) }, sighs: [53.44], drift: 0.004, lag: 1.2, seed: 91 });
const mmMomD = csActor(csKeys([
    [51.1, { yaw: -0.36, pitch: 0.12, roll: -0.1, lookX: -0.55, lookY: 0.16, sad: 0.45, smile: 0.14, cheek: 0.1, browUp: 0.6, browIn: 0.3, squint: 0, lidLow: 0.1, wide: 0.1, wet: 0.4 }],
    [51.36, { lookX: -0.5, lookY: 0.4, pitch: 0.16 }, 'io'],
    [51.66, { lookX: -0.5, lookY: 0.4, roll: -0.12 }],
    [51.84, { lookX: -0.6, lookY: 0.14, pitch: 0.11, smile: 0.2, cheek: 0.14, sad: 0.38, roll: -0.15 }, 'io'],
    [52.06, { smile: 0.22, yaw: -0.4 }],
    [52.94, { yaw: -0.3, pitch: 0.2, roll: -0.08, lookX: -0.4, lookY: 0.46, smile: 0.2, cheek: 0.14, sad: 0.28, browUp: 0.5, browIn: 0.2, squint: 0, lidLow: 0.1, wide: 0.08, wet: 0.3 }, 'h'],
    [53.5, { lookX: -0.42, lookY: 0.44, roll: -0.09 }],
    [53.76, { yaw: -0.4, pitch: 0.1, roll: -0.13, lookX: -0.6, lookY: 0.12, sad: 0.2 }, 'io'],
    [54.06, { smile: 0.36, cheek: 0.26, sad: 0.1, squint: 0.06, lidLow: 0.2, roll: -0.16, browIn: 0.05 }, 'io'],
    [54.27, { smile: 0.44, cheek: 0.32 }],
]), { blinks: [[51.44, 0.12, 1], [51.98, 0.11, 1], [53.28, 0.12, 1], [53.9, 0.11, 1]], breath: { rate: 14, amp: 0.9 }, drift: 0.004, lag: 0.7, seed: 73 });
const MM_CAP = [252, 282];   // the top of Theo's near shoulder, bust units from the figure's origin
function mmTwo(ctx, t, cam) {
    const P = CS_PERS.theo, M = MM_M, x = 352, y = 820, s = 0.98, ms = 1.17;
    const ex = mmBoyD(t), mex = mmMomD(t), late = t > 52.5, TL = MM_T.land;
    // she comes down beside him: drops, sinks a touch too far into the mattress, settles
    const sit = late ? 1 : easeInOut(span(t, MM.h - 0.5, MM.h + 0.36), 2), bounce = late ? 0 : adWobble(t, MM.h + 0.33, 2.6, 6);
    // her NEAR arm goes round behind his back: the shoulder leads and drops, the hand travels hidden behind him, comes up over his
    // far shoulder, settles onto the cap, and the fingers fold over it one after another
    const lead = late ? 1 : easeInOut(span(t, TL - 0.6, TL - 0.22), 2), reach = late ? 1 : easeInOut(span(t, TL - 0.5, TL - 0.12), 2), touch = late ? 1 : easeInOut(span(t, TL - 0.16, TL), 2);
    const wrap = i => late ? 1 : easeOut(span(t, TL - 0.03 + 0.04 * i, TL + 0.22 + 0.05 * i), 2), wrapA = wrap(1.5);
    const sqz = pulseAt([MM_T.squeeze], t, 0.22) + 0.5 * pulseAt([MM_T.squeeze + 0.22], t, 0.18), give = late ? 0 : adWobble(t, TL, 3.2, 7), lean2 = smoother(span(t, TL + 0.25, TL + 0.8));
    const lateLean = smoother(span(t, 53.5, 53.9)), mx = lerp(1010, 902, sit) - 8 * lead, my = lerp(250, 606, sit) + 20 * bounce;
    mex.lean = lerp(-0.07, -0.035, sit) - 0.03 * lead - 0.016 * lateLean; mex.squash = 0.02 * Math.max(0, bounce); mex.bodyDx = -10 * lead - 8 * lateLean; mex.bodyDy = 6 * touch * (1 - 0.4 * lean2);
    mex.twist = (mex.twist || 0) - 0.12 * lead; mex.shrugL = (mex.shrugL || 0) - 0.3 * lead - 0.06 * lean2; mex.shrugR = (mex.shrugR || 0) + 0.1 * lead;
    // him: the far shoulder gives under her hand, then he is drawn in a little toward her
    ex.shrugL = (ex.shrugL || 0) - 0.14 * wrapA - 0.14 * give - 0.07 * sqz; ex.bodyDy = 4 * wrapA + 5 * give + 3 * sqz; ex.lean = 0.03 * lean2 + 0.012 * smoother(span(t, 53.5, 54.0)) + 0.006 * sqz; ex.bodyDx = 9 * lean2 + 3 * sqz; ex.headDx = (ex.headDx || 0) + 5 * lean2;
    const tr = 1 - smoother(span(t, TL + 0.03, TL + 0.5)); ex.headDx += tr * 0.6 * Math.sin(t * 57); ex.shoulders = (ex.shoulders || 0) + 0.08 * tr;
    // his sleeve across his eye (screen-left arm), in from the left edge and out again
    const wu = late ? 1 - easeInOut(span(t, 53.14, 53.42), 2) : 0, rub = late ? Math.sin(clamp((t - 52.9) / 0.26) * TAU) * (1 - smoother(span(t, 53.1, 53.2))) : 0;
    const E = mmHeadPt(x, y, s, P, ex, -50, 16), whx = lerp(x - 560 * s, E[0] - 30 * s + rub * 13 * s, wu), why = lerp(y + 520 * s, E[1] + 78 * s - Math.abs(rub) * 5 * s, wu), whr = lerp(0.9, 0.32, wu) + rub * 0.06, whs = s * 0.9;
    ex.squintL = 0.7 * wu; ex.lidL = Math.max(ex.lidL || 0, 0.85 * smoother(span(wu, 0.6, 1))); ex.roll += -0.05 * wu; ex.headDx += rub * 2.4;
    const figB = { arms: wu > 0.02 ? [{ sd: -1, hand: adOpenArmH(whx, why, whs, whr + Math.PI), defer: true, noHand: true, elbow: [lerp(x - 520 * s, x - 236 * s, wu), lerp(y + 900 * s, y + 560 * s, wu)] }] : [] };
    // a point of a figure's frame -> the world (adBody's transform), and back
    const fwd = (bx, by, bs, e, p) => { const px = bx, py = by + 620 * bs, c = Math.cos(e.lean || 0), sn = Math.sin(e.lean || 0), sq = e.squash || 0, dx = (p[0] - px) * (1 + sq * 0.5), dy = (p[1] - py) * (1 - sq); return [px + (e.bodyDx || 0) * bs + dx * c - dy * sn, py + (e.bodyDy || 0) * bs + dx * sn + dy * c]; };
    const inv = (bx, by, bs, e, p) => { const px = bx, py = by + 620 * bs, c = Math.cos(e.lean || 0), sn = Math.sin(e.lean || 0), sq = e.squash || 0, dx = p[0] - px - (e.bodyDx || 0) * bs, dy = p[1] - py - (e.bodyDy || 0) * bs; return [px + (dx * c + dy * sn) / (1 + sq * 0.5), py + (-dx * sn + dy * c) / (1 - sq)]; };
    // the top of his FAR shoulder (the hoodie's shoulder seam), in the world
    const cap = fwd(x, y, s, ex, [x - MM_CAP[0] * s, y + MM_CAP[1] * s + ex.shrugL * -36 * s]);
    // her right hand over it from behind. K = the knuckle line: the back of the hand lies foreshortened behind the shoulder's top
    // edge, the fingers hang over the front of the cap. Hand frame: fingers toward -y, K at the origin.
    const Sl = csShoulderPt(mx, my, ms, M, { twist: mex.twist, shrugL: (mex.shoulders || 0) + mex.shrugL, shrugR: (mex.shoulders || 0) + mex.shrugR }, -1);
    const hs = 0.95, KY = 64, rot1 = -2.86 + MM_HAND.rot, rotH = -1.95;
    const K1 = [cap[0] + MM_HAND.dx * s + 2 * sqz, cap[1] + MM_HAND.dy * s + 3 * sqz], Kh = [K1[0] + 54, K1[1] - 62];
    const K0 = fwd(mx, my, ms, mex, [Sl[0] - 330 * ms - 60, Sl[1] + 375 * ms - 40]), rk = easeIn(reach, 1.3);
    const Kr = [lerp(K0[0], Kh[0], reach), lerp(K0[1], Kh[1], rk) + 40 * Math.sin(reach * Math.PI)];
    const Kg = [lerp(Kr[0], K1[0], touch), lerp(Kr[1], K1[1], touch)], hr = lerp(rotH, rot1, touch) + 0.025 * sqz, fs = lerp(0.62, 0.3, touch);
    const hc = Math.cos(hr), hn = Math.sin(hr), hpt = (u, v) => [Kg[0] + hc * u * hs - hn * v * hs, Kg[1] + hn * u * hs + hc * v * hs];
    const curl = [0, 1, 2, 3].map(i => 0.16 + 0.02 * i + (0.22 + 0.035 * i) * wrap(i) + 0.1 * sqz), spread = 0.16 + 0.2 * (1 - wrapA) * reach;
    const handO = { skin: M.skin, curl, spread, thumb: 0.12, thumbCurl: 0.9, lx: 0.6 };
    const hand = (c, front) => { c.save(); c.translate(Kg[0], Kg[1]); c.rotate(hr); c.beginPath(); if (front) c.rect(-45 * hs, -400, 400, 400); else c.rect(-300, 0, 600, 400); c.clip();
        if (!front) c.scale(1, fs); adHandOpen(c, 0, KY * hs, hs, 0, handO);
        if (front) { c.strokeStyle = CS_INK; c.lineWidth = 4 * hs; c.lineCap = 'round'; c.beginPath(); c.moveTo(-42 * hs, -3); c.quadraticCurveTo(0, 6 * hs, 37 * hs, -3); c.stroke(); }   // the fold of the hand over the shoulder's edge
        c.restore(); };
    // each finger in the hand frame: [mid point, tip, angle, projected length] (AD_FING, as adHandOpen folds them)
    const fing = AD_FING.map(([bx, by, L1, L2, L3, w, fan], i) => { const c = curl[i], a1 = c * 1.05, a2 = a1 + c * 1.25, a3 = a2 + c * 0.85, L = L1 * Math.cos(a1) + L2 * Math.cos(a2) + L3 * Math.cos(a3), fa = fan * (0.45 + spread * 1.5), b = [bx, by + 16 + KY];
        return { mid: hpt(b[0] + Math.sin(fa) * L * 0.6, b[1] - Math.cos(fa) * L * 0.6), tip: hpt(b[0] + Math.sin(fa) * L, b[1] - Math.cos(fa) * L), a: hr + fa, L: L * hs, w: w * hs }; });
    // the sleeve ends at her wrist, just behind the top of his shoulder; the arm in HER frame: constant lengths, the elbow hangs
    const Wg = hpt(4, (KY + 52) * fs), Wl = inv(mx, my, ms, mex, Wg), Lu = 276 * ms, Lf = 240 * ms;   // (declared above the shoulder)
    const eA = ik(Sl[0], Sl[1], Wl[0], Wl[1], Lu, Lf, 1), eB = ik(Sl[0], Sl[1], Wl[0], Wl[1], Lu, Lf, -1), El = eA[1] > eB[1] ? eA : eB, hold = [];
    const over = touch > 0.001;   // until it starts down onto the shoulder the whole hand is still behind him
    const tearK = late ? 0.26 : 0.8, tearOn = !(wu > 0.5);
    ctx.save(); ctx.translate(540, 960); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    mmRoom(ctx, t, -330, -250, 1.12, { open: 1.22, soft: 5, spill: 0.9 });
    // her, behind his shoulder line, in the door's light
    adShadow(ctx, mx - 60, my + 560, 420, 460, 0.3 * sit, 0, '8,10,30');
    const handLight = c => { c.fillStyle = 'rgba(46,34,96,0.2)'; c.fillRect(-400, 0, 1600, 1920); c.fillStyle = rgr(c, Kg[0] + 240, Kg[1] - 120, 20, 420, [[0, 'rgba(255,196,124,0.2)'], [1, 'rgba(255,196,124,0)']]); c.fillRect(-400, 0, 1600, 1920); };
    const momLight = c => mmMomLight(c, mx, my, ms, t, { back: 0.16, rim: 0.6, cool: 1.2 });
    mmFig(ctx, M, mx, my, ms, mex, MM_LT.mom, t, { key: 'mmT1', hold,
        fig: { arms: [{ sd: -1, hand: adOpenArmH(Wl[0], Wl[1], hs, -1.75), defer: true, split: false, noHand: true, elbow: El, rU: [58, 48], rF: [44, 30] }] }, light: momLight });
    // her arm, going round behind him, and the back of her hand above his shoulder
    csAlphaGroup(ctx, 'mmT3', 1, c => {
        c.save(); adBody(mx, my, ms, mex).apply(c); for (const A of hold) csArm(c, A); c.restore();
        c.save(); c.globalCompositeOperation = 'source-atop'; momLight(c); c.restore();
    }, 'blur(0px)');
    csAlphaGroup(ctx, 'mmT3b', 1, c => { hand(c, false); if (!over) hand(c, true); c.save(); c.globalCompositeOperation = 'source-atop'; handLight(c); c.restore(); }, 'blur(0px)');
    // him
    const B2 = adBody(x, y, s, ex);
    adShadow(ctx, x + 30, y + 470, 520, 440, 0.3, 0, '8,10,30');
    mmFig(ctx, P, x, y, s, ex, MM_LT.boy, t, { key: 'mmT2', fig: figB, mid: c => {
        mmFlush(c, x, y, s, P, ex, 0.8 * (late ? 0.6 : 1)); if (tearOn) mmTear(c, x, y, s, P, ex, 1, tearK, 1);
        if (wu > 0.02) { adShadow(c, whx + 10 * s, why - 60 * s, 110 * s, 90 * s, 0.25 * wu, 0, '30,16,40'); adHandOpen(c, whx, why, whs, whr, { curl: [0.95, 1.0, 1.05, 1.1], spread: 0.1, thumb: 0.25, thumbCurl: 0.7, lx: -0.6 }); }
        // her hand on his hoodie: a soft shadow while it comes down, a tight one under each finger once it rests; the fabric dents and gathers
        if (touch > 0.02) { c.restore(); c.save(); c.globalCompositeOperation = 'source-atop';
            const pc = hpt(0, -62), off = (1 - touch) * 34;
            adShadow(c, pc[0] + 8 + off * 0.3, pc[1] + 12 + off, 92 * hs, 70 * hs, 0.4 * touch, hr, '6,26,40');
            fing.forEach((f, i) => { const w = wrap(i); if (w < 0.02) return;
                adShadow(c, f.mid[0] + 8, f.mid[1] + 13, f.w * 1.0, f.L * 0.62, 0.8 * w, f.a, '2,16,28');
                adShadow(c, f.tip[0] + 4, f.tip[1] + 10, f.w * 0.8, f.w * 0.62, 0.6 * w, f.a, '2,14,24'); });
            if (wrapA > 0.05) { c.lineCap = 'round';
                // the dent: a dark crescent below the fingertips, a lit ridge of pushed-up fabric under it, and creases pulling away
                const d = [Math.sin(hr), -Math.cos(hr)], n = [hc, hn], tA = fing[0].tip, tD = fing[3].tip, mid = [(tA[0] + tD[0]) / 2 + d[0] * 22 * hs, (tA[1] + tD[1]) / 2 + d[1] * 22 * hs];
                c.strokeStyle = `rgba(8,40,52,${0.6 * wrapA})`; c.lineWidth = 3.4 * s; c.beginPath(); c.moveTo(tA[0] + d[0] * 7 - n[0] * 12, tA[1] + d[1] * 7 - n[1] * 12); c.quadraticCurveTo(mid[0], mid[1], tD[0] + d[0] * 6 + n[0] * 12, tD[1] + d[1] * 6 + n[1] * 12); c.stroke();
                c.strokeStyle = `rgba(170,232,226,${0.2 * wrapA})`; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(tA[0] + d[0] * 15 - n[0] * 6, tA[1] + d[1] * 15 - n[1] * 6); c.quadraticCurveTo(mid[0] + d[0] * 8, mid[1] + d[1] * 8, tD[0] + d[0] * 14 + n[0] * 6, tD[1] + d[1] * 14 + n[1] * 6); c.stroke();
                c.strokeStyle = `rgba(10,46,58,${0.55 * wrapA})`; c.lineWidth = 2.6 * s;
                fing.forEach((f, i) => { const sp2 = (i - 1.5) * 0.22, a = f.a + sp2, L = (30 + 8 * sqz + 5 * (i % 2)) * (0.6 + 0.4 * wrap(i)), p0 = [f.tip[0] + d[0] * 20, f.tip[1] + d[1] * 20];
                    c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p0[0] + Math.sin(a) * L * 0.5 + n[0] * sp2 * 16, p0[1] - Math.cos(a) * L * 0.5 + n[1] * sp2 * 16, p0[0] + Math.sin(a + sp2) * L, p0[1] - Math.cos(a + sp2) * L); c.stroke(); }); }
            c.restore(); c.save(); B2.apply(c); }
    }, light: c => mmBoyLight(c, x, y, s, t, 0.95, 0.35) });
    // her fingers, over the front of his shoulder
    if (over) csAlphaGroup(ctx, 'mmT4', 1, c => {
        hand(c, true);
        c.save(); c.globalCompositeOperation = 'source-atop'; handLight(c); c.restore();
    }, 'blur(0px)');
    ctx.restore();
    mmLid(ctx, 1790 + (cam.z - 1) * 600);
    csDust(ctx, t, { x: 200, y: 300, w: 880, h: 1300, n: 30, seed: 19, a: 0.4, size: 2.5, col: '#ffd9a0' });
}
const MM_HAND = { dx: 70, dy: -22, rot: 0 };
shot(MM.h, MM.i, (ctx, u, t) => { const p = u / (MM.i - MM.h); mmTwo(ctx, t, { x: 556 + 8 * p, y: 900 - 12 * easeOut(p, 2), z: 1.03 + 0.03 * p }); },
    { post: { bloom: 0.32, grade: 'rgba(200,140,120,0.08)', vig: 0.72, grain: 0.05 } });
shot(MM.j, MM.k, (ctx, u, t) => { const p = u / (MM.k - MM.j); mmTwo(ctx, t, { x: 548 - 8 * p, y: 830, z: 1.16 - 0.03 * easeOut(p, 2) }); },
    { post: { bloom: t => 0.34 + 0.1 * pulseAt([MM_T.squeeze], t, 0.3), grade: 'rgba(220,150,110,0.1)', vig: 0.7, grain: 0.05 } });

// ---------------------------------------------------------------- SHOT 7 · 52.06-52.94 one step at a time (the page)
// TIME's desk again (tmTop). He had pencilled "x² = 9   x"; now he finishes it: "= ±3", and ticks it.
const MM_WR = [[[134, 2], [118, 26]], [[142, 9], [155, 9]], [[142, 18], [155, 18]], [[163, 9], [176, 9]], [[169.5, 2], [169.5, 16]], [[163, 24], [176, 24]], [[184, 4], [190, 1], [196, 6], [189, 13], [197, 18], [191, 27], [183, 23]], [[204, 15], [210, 26], [224, -6]]];
const MM_WT = [[52.46, 52.52], [52.56, 52.62], [52.65, 52.71], [52.78, 52.84], [52.87, 52.93], [52.96, 53.02], [53.06, 53.2], [53.25, 53.35]].map(w => w.map(v => +(52.2 + (v - 52.46) * 0.76).toFixed(3)));
const mmWMap = q => tmNbPt(MM_NB, [TM_WO[0] + q[0] * TM_WO[2], TM_WO[1] + q[1] * TM_WO[2]]);
function mmWTip(t) {   // -> [world x, world y, lift]
    let prev = [230, 70], pt = 52.08;
    for (let j = 0; j < MM_WR.length; j++) { const [a, b] = MM_WT[j], P = MM_WR[j];
        if (t < a) { const k = smoother(span(t, pt, a)), q = mmWMap([lerp(prev[0], P[0][0], k), lerp(prev[1], P[0][1], k)]); return [q[0], q[1], Math.sin(k * Math.PI) * (j === 0 ? 0.5 : 0.45) + (j === 0 ? (1 - k) * 0.9 : 0)]; }
        if (t <= b) { const q = mmWMap(tmPolyAt(P, span(t, a, b))); return [q[0], q[1], 0]; }
        prev = P[P.length - 1]; pt = b; }
    const k = smoother(span(t, pt, pt + 0.2)), q = mmWMap([prev[0] + 14 * k, prev[1] + 20 * k]); return [q[0], q[1], 0.7 * k];
}
shot(MM.i, MM.j, (ctx, u, t) => {
    const d = MM.j - MM.i, p = u / d, e = easeOut(p, 2), M = MM_M, CD = CS_OUTFIT.cardigan, nb = MM_NB;
    const cc = tmNbPt(nb, [lerp(120, 170, e), lerp(60, 30, e)]), cam = { x: cc[0] - 540, y: cc[1] - 960 + 60, z: lerp(1.08, 1.2, e), r: 0.1 + 0.02 * e };
    tmTop(ctx, t, { cam, mins: 1427, vid: 1, nb, wt: 99, sheet: { x: 930, y: 700, r: 0.3 }, p: 1, glow: 0.14, pencils: 1, lamp: 1, lampAt: [620, 1000], clockGlow: 0.7, pen: null, left: null });
    const sl = backOut(span(t, MM.i + 0.02, MM.i + 0.34), 0.9), tap = pulseAt([52.36], t, 0.09) + 0.7 * pulseAt([52.58], t, 0.09), lift = Math.max(pulseAt([52.28], t, 0.06) - tap, 0);
    const tip = mmWTip(t), sq = (tip[2] < 0.05 ? 0.6 : 0.1);
    layer(ctx, cam, 1, () => {
        // his line, appearing under the pencil
        ctx.save(); ctx.translate(nb.x, nb.y); ctx.rotate(nb.r); ctx.scale(0.98, 0.98); ctx.translate(TM_WO[0], TM_WO[1]); ctx.scale(TM_WO[2], TM_WO[2]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        MM_WR.forEach((P, j) => { const k = span(t, MM_WT[j][0], MM_WT[j][1]); if (k <= 0) return; const tick = j === MM_WR.length - 1; ctx.strokeStyle = tick ? '#1f9a56' : 'rgba(52,56,78,0.92)'; ctx.lineWidth = tick ? 3.4 : 2.6;
            ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); const n = 14; for (let i = 1; i <= n * k; i++) { const q = tmPolyAt(P, i / n); ctx.lineTo(q[0], q[1]); } const q = tmPolyAt(P, k); ctx.lineTo(q[0], q[1]); ctx.stroke(); });
        ctx.restore();
        csAlphaGroup(ctx, 'mmPgH', 1, c => {
            // her sheet over questions 4, 5, 6 (the left page below question 3), her hand resting on it
            c.save(); c.translate(nb.x, nb.y); c.rotate(nb.r); c.scale(0.98, 0.98);
            const sy = lerp(440, 36, sl), sr = lerp(0.2, 0.025, sl);
            c.save(); c.translate(-236, sy); c.rotate(sr);
            c.fillStyle = 'rgba(30,20,40,0.34)'; c.fillRect(-244, 10, 520, 470);
            // a yellow legal-pad page, folded once: ruled lines, a red margin, the perforated top edge, the crease
            c.fillStyle = lgr(c, 0, 0, 0, 470, [[0, '#f8e9a0'], [0.48, '#f3df8c'], [0.5, '#e6cf78'], [0.53, '#f6e698'], [1, '#eedb88']]); c.fillRect(-254, 0, 520, 470); c.strokeStyle = 'rgba(70,56,30,0.7)'; c.lineWidth = 3; c.strokeRect(-254, 0, 520, 470);
            c.fillStyle = '#c9a84a'; c.fillRect(-254, 0, 520, 22); c.fillStyle = 'rgba(70,56,30,0.5)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-244 + i * 20, 11, 3, 0, TAU); c.fill(); }
            c.strokeStyle = 'rgba(70,120,200,0.4)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-254, 58 + i * 36); c.lineTo(266, 58 + i * 36); c.stroke(); }
            c.strokeStyle = 'rgba(220,80,80,0.5)'; c.beginPath(); c.moveTo(-190, 22); c.lineTo(-190, 470); c.stroke();
            c.strokeStyle = 'rgba(120,96,40,0.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-254, 236); c.lineTo(266, 232); c.stroke();
            const hx = 40, hy = 262, hs = 1.05, hr = 0.42;
            { const x0 = hx - 330, y0 = hy + 300, x1 = hx - 6, y1 = hy + 34, w0 = 150, w1 = 96, L = Math.hypot(x1 - x0, y1 - y0), cw = 50;   // her cardigan sleeve, its ribbed cuff
                c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineJoin = 'round';
                const sp = () => { c.beginPath(); c.moveTo(0, -w0 / 2); c.bezierCurveTo(L * 0.4, -w0 * 0.56, L * 0.7, -w1 * 0.6, L - cw, -w1 * 0.56); c.lineTo(L, -w1 * 0.5); c.lineTo(L, w1 * 0.5); c.lineTo(L - cw, w1 * 0.58); c.bezierCurveTo(L * 0.7, w1 * 0.66, L * 0.4, w0 * 0.6, 0, w0 / 2); c.closePath(); };
                sp(); c.strokeStyle = CS_INK; c.lineWidth = 5; c.stroke(); c.fillStyle = lgr(c, 0, -w0 / 2, 0, w0 / 2, [[0, CD.hi], [0.45, CD.c], [1, CD.d]]); c.fill();
                c.save(); sp(); c.clip(); c.strokeStyle = csA(CD.d, 0.2); c.lineWidth = 2; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(0, k * w0 * 0.11); c.lineTo(L - cw, k * w1 * 0.115); c.stroke(); }
                c.strokeStyle = csA(CD.d, 0.5); c.lineWidth = 3; for (let i = 0; i < 2; i++) { const u = 0.38 + i * 0.2; c.beginPath(); c.moveTo(L * u, -w0 * 0.3); c.quadraticCurveTo(L * (u + 0.05), 0, L * (u - 0.02), w0 * 0.42); c.stroke(); }
                c.fillStyle = csA(CD.d, 0.32); c.fillRect(L - cw, -w1, cw, 2 * w1); c.strokeStyle = csA(CD.d, 0.6); c.lineWidth = 3.5; c.beginPath(); c.moveTo(L - cw, -w1 * 0.6); c.quadraticCurveTo(L - cw + 7, 0, L - cw, w1 * 0.6); c.stroke();
                c.strokeStyle = csA(CD.d, 0.5); c.lineWidth = 2.6; for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(L - cw + 3, k * w1 * 0.095); c.lineTo(L, k * w1 * 0.09); c.stroke(); }
                c.strokeStyle = csA(csMix(CD.d, '#000000', 0.4), 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(L, -w1 * 0.5); c.lineTo(L, w1 * 0.5); c.stroke();
                c.restore(); c.restore(); }
            adShadow(c, hx + 44, hy - 70, 120, 100, 0.3, 0.5, '40,26,40');
            adHandOpen(c, hx, hy, hs, hr, { skin: M.skin, curl: [0.34 + 0.34 * lift - 0.1 * tap, 0.46, 0.54, 0.62], spread: 0.22, thumb: 0.5, thumbCurl: 0.3, press: [tap, 0.3, 0.3, 0.3], lx: 0.6 });
            c.restore(); c.restore();
            // his writing hand: the wrist rocks with each stroke
            const ang = 0.6 + 0.07 * Math.sin(t * 31) * (tip[2] < 0.05 ? 1 : 0.2) + 0.1 * tip[2], hs2 = 0.74, ly = tip[1] - 22 * tip[2], wr = tmPenWrist(tip[0], ly, hs2, ang);
            dkSleeve(c, wr[0] + 330, wr[1] + 470, wr[0] - 3, wr[1] - 5, 200, 98, { bend: 22 });
            tmPenHand(c, tip[0], ly, hs2, ang, { lift: tip[2], squeeze: sq, col: '#4a5ae0' });
            // night on them, the lamp's warm pool, the hallway from the right
            c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(22,24,70,0.3)'; c.fillRect(-900, -900, 3000, 4000);
            c.fillStyle = rgr(c, 620, 1000, 60, 760, [[0, 'rgba(255,196,124,0.3)'], [1, 'rgba(255,196,124,0)']]); c.fillRect(-900, -900, 3000, 4000); c.restore();
        }, 'blur(0px)');
    });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 1200, 1200, 200, 900, [[0, 'rgba(255,186,116,0.2)'], [1, 'rgba(255,186,116,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 18, seed: 47, a: 0.3, size: 2.2, col: '#ffd9a0' });
}, { post: { bloom: 0.36, grade: 'rgba(170,140,190,0.09)', vig: 0.74, grain: 0.05 } });
