// ============================================================================
// COTARD SYNDROME · shots, part B (17.910 - 39.403): the plate, the street, the clinic and the name.
//   S11 bar 10  overhead: Mom's hands set down a warm plate (steam, sun on the table)
//   S12 bar 11  Elise looks at the plate, cold: "Why eat if you're already dead?"
//   S13 bar 12  overhead: her pale hand pushes the plate away on the sax stabs; the plate crosses into cold (match cut)
//   S14 bar 13  Mom: hopeful smile -> worry
//   S15 bar 14  the street: she walks slowly, the crowd streams past her (time-lapse)
//   S16 bar 15  the shop window: others are reflected, she is not
//   S17 bar 16  she stands still; backlit passers-by rush past and through her on the beats
//   S18 bar 17  close profile walking; her edges dissolve
//   S19 bar 18  the clinic; the doctor writes; the stop (33.134): the pen stops, he looks up
//   S20 bar 19  the title COTARD SYNDROME (one letter per knock note)
//   S21 bar 20  the doctor explains at the lightbox
//   S22 bar 21  Mom's warm hand covers Elise's cold hand
// ============================================================================
'use strict';
const SAX_T = bmTimes('sax'), KICK_T = bmTimes('kick');
// ---------------------------------------------------------------- S11: the warm plate arrives
// Mom slides it across the table to her (overhead): her arms come in from her side of the table (top), the plate lands
// on the kick, she gives it a last little turn, the fingers lift off the rim, and her hands draw back
const MOMARM = { outfit: 'cardigan', skin: MOM.skin, lx: 0.4, s: 1.7, Lu: 520, Lf: 380, flat: 0, rU: [56, 50], rF: [50, 42], bend: 'out' };
shot(bt(10), bt(11), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(30, -10, easeOut(k, 2)), z: lerp(1.1, 1.0, easeOut(k, 2)) };
    const land = easeOut(span(t, bt(10), bt(10, 4)), 3), nudge = Math.sin(clamp(span(t, bt(10, 4), bt(10, 7))) * Math.PI) * 0.06;
    const rel = easeInOut(span(t, bt(10, 8), bt(10, 10)), 2), back = easeIn(span(t, bt(10, 10), bt(11)), 2);
    const py = lerp(-160, 980, land) + 6 * Math.sin(clamp(span(t, bt(10, 4), bt(10, 5))) * Math.PI), prot = nudge;
    layer(ctx, cam, 1.0, () => {
        csTableTop(ctx, t);
        csNapkin(ctx, 170, 1250, 1.0, 0.2, '#c84a3a');
        csGlassTop(ctx, 880, 560, 1.3, '#ffb030');
        csFlowers(ctx, 220, 420, 0.9, t);
        ctx.save(); ctx.translate(560, py); ctx.rotate(prot); ctx.translate(-560, -py); csPlateTop(ctx, 560, py, 1.45, t, { steam: 0.4 + 0.6 * land }); ctx.restore();
        // the hands: fingertips curled over the far rim, then lifted off it and drawn back
        const lift = rel * 26, hy = py - 318 - back * 520 - lift, sp = 0.1 + 0.3 * rel, gr = lerp(0.42, 0.12, rel);
        for (const sd of [-1, 1]) {
            const hx = 560 + sd * (205 - 18 * rel) + Math.cos(prot) * 0, rot = Math.PI + sd * (0.42 - 0.1 * rel) + prot;
            csContact(ctx, hx - sd * 10, hy + 70 + lift * 2.2, 100 + lift, 34, 0.32 * (1 - rel * 0.6), 0, 10 + lift * 0.6);
            csArm(ctx, E({}, MOMARM, { sh: [560 + sd * 330, -820], t, hand: { x: hx, y: hy, rot, s: 1.7, skin: MOM.skin, grips: [gr, gr - 0.04, gr, gr + 0.06], spread: sp, press: 0.5 * (1 - rel), ring: sd < 0, mirror: sd > 0, lx: 0.4, warm: 0.3 } }));
        }
    });
    csShafts(ctx, t, [{ x0: -100, y0: -100, x1: 900, y1: 1500, w0: 140, w1: 420, a: 0.16, col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 60, a: 0.45, seed: 41 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,180,100,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.42, grade: 'rgba(70,40,20,0.1)', vig: 0.65 } });
CS_FLASH.push([bt(10), 0.35, '255,232,196', 0.1]);
// ---------------------------------------------------------------- S12: Elise looks at the plate, cold: "Why eat if you're already dead?"
const S12_E = csActor([
    [19.70, { yaw: -0.15, pitch: 0.22, roll: 0.0, lookX: -0.05, lookY: 0.82, lidL: 0.25, lidR: 0.22, browIn: 0.12, pupil: -0.2 }],
    [20.15, { yaw: -0.19, browIn: 0.3, press: 0.25 }, 'io'],
    [20.38, { yaw: -0.11 }, 'io'], [20.6, { yaw: -0.17 }, 'io'], [20.85, { yaw: -0.14, browIn: 0.36, press: 0.35, tense: 0.2 }, 'io'],   // a small, slow no
    [21.49, { pitch: 0.26, lookY: 0.88, browIn: 0.3, press: 0.2 }, 'io'],
], { blinks: [[19.95, 0.2], [21.08, 0.5]], swallows: [20.95], breath: { rate: 9, amp: 0.4, seed: 21 }, seed: 22, drift: 0.005 });
shot(bt(11), bt(12), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-20, 10, k), y: 0, z: lerp(1.04, 1.12, easeInOut(k, 2)) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#8a96a2'], [1, '#3a4450']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        // the kitchen behind, soft: a window and hanging pans
        csSoft(ctx, 'kit12', 18, c => { c.fillStyle = '#d8e4ec'; c.fillRect(620, 100, 380, 560); c.fillStyle = '#6a7680'; for (const x of [120, 260, 400]) { c.beginPath(); c.arc(x, 300, 60, 0, TAU); c.fill(); c.fillRect(x - 4, 120, 8, 120); } });
    });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 520, 760, 1.9, ELISE, E(S12_E(t), { ghost: 0.9, pallor: 1, hollow: 0.2 }), CS_LT.coldL, t, { outfit: 'knit', twist: -0.1 });
        // the plate edge at the bottom of frame, steaming warm (the only warm thing)
        ctx.save(); ctx.translate(560, 1840); ctx.scale(1, 0.35); csPlateTop(ctx, 0, 0, 1.8, t, { steam: 0 }); ctx.restore();
    });
    csSteam(ctx, 560, 1760, 400, t, 0.9, { n: 6, h: 600, lw: 30, a: 0.22 });
    csDrain(ctx, 0.6, { mask: m => { m.fillStyle = lgr(m, 0, 1500, 0, 1300, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.22, grade: 'rgba(30,60,100,0.16)', vig: 0.82 } });
// ---------------------------------------------------------------- S13: she pushes the plate away; it slides into the cold
// her arm comes in from her side (bottom); the fingertips press on the near rim (the nails whiten), two pushes on the sax
// stabs, then the hand lifts off and stays, open, on the cold side
shot(bt(12), bt(13), (ctx, u, t) => {
    const s1 = SAX_T.find(x => x > bt(12)) || bt(12, 10), s2 = SAX_T.filter(x => x > bt(12))[1] || bt(12, 14);
    const k = u / BAR, p1 = easeOut(span(t, s1, s1 + 0.25), 3), p2 = easeOut(span(t, s2, s2 + 0.3), 3);
    const push = 0.3 * p1 + 0.7 * p2, py = lerp(1080, 420, push), split = 760;   // the warm/cold line: above it, cold
    const reach = easeOut(span(t, bt(12), bt(12) + 0.45), 2), off = easeInOut(span(t, s2 + 0.32, s2 + 0.7), 2);
    const cam = { x: 0, y: lerp(10, -30, k), z: 1.02 };
    const pr = clamp(reach * 1.6 - 0.6) * (1 - off) * (0.55 + 0.45 * Math.max(pulse([s1, s2], t, 0.25), 0));
    const draw = (c, cold) => { layer(c, cam, 1.0, () => {
        csTableTop(c, t, { cold });
        csGlassTop(c, 880, 300, 1.3, '#ffb030', cold);
        csPlateTop(c, 560, py, 1.45, t, { cold, steam: cold ? 0 : 1 });
        const hx = 590, hy = lerp(1960, py + 414, reach) - off * 30;
        csContact(c, hx, hy - 160 + off * 20, 120, 30, 0.3 * reach * (1 - off * 0.5), 0, 10 + off * 10);
        csArm(c, { sh: [760, 2750], s: 1.8, Lu: 520, Lf: 600, flat: 0, outfit: 'knit', skin: ELISE.skin, ghost: 0.8, lx: 0.4, t, rU: [56, 52], rF: [52, 44],
            hand: { x: hx, y: hy, rot: 0.08, s: 1.8, skin: ELISE.skin, ghost: 0.8, grips: [0.22 - 0.1 * off, 0.16 - 0.1 * off, 0.16, 0.26], spread: 0.08 + 0.12 * off, press: pr, t, trem: 0.15 } });
    }); };
    draw(ctx, 0);
    const cc = pooled('s13cold', W, H), cx = cc.getContext('2d'); draw(cx, 1);
    cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = lgr(cx, 0, split + 40, 0, split - 40, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); cx.fillRect(0, 0, W, H);
    ctx.drawImage(cc, 0, 0);
    // the seam: a thin frost line where warm turns cold
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, split - 30, 0, split + 30, [[0, 'rgba(180,220,255,0)'], [0.5, 'rgba(200,230,255,0.35)'], [1, 'rgba(180,220,255,0)']]); ctx.fillRect(0, split - 30, W, 60); ctx.restore();
    csDrain(ctx, 0.85, { mask: m => { m.fillStyle = lgr(m, 0, split + 40, 0, split - 40, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.3, grade: 'rgba(40,50,70,0.12)', vig: 0.75 } });
// ---------------------------------------------------------------- S14: Mom: hope, then the hurt she tries to hold in
// the smile holds a moment too long, then falters from the eyes down; the brows tilt, the eyes fill, the chin trembles,
// she swallows and presses her lips together, and a tear catches the light
const S14_E = csActor([
    [23.284, { yaw: -0.25, pitch: 0.14, roll: 0.0, lookX: -0.25, lookY: 0.45, smile: 0.5, cheek: 0.35, lidLow: 0.2, browUp: 0.1 }],
    [23.62, { smile: 0.42, cheek: 0.25 }, 'io'],
    [23.95, { smile: 0.18, cheek: 0.05, lidLow: 0.05, browIn: 0.45, browUp: 0.4, sadL: 0.1, pitch: 0.12 }, 'io'],          // it falters
    [24.3, { smile: 0.06, browIn: 0.65, browUp: 0.6, sad: 0.35, wet: 0.6, chin: 0.3, trem: 0.35, roll: 0.04, lookY: 0.5 }, 'io'],
    [24.6, { press: 0.45, tense: 0.3, chin: 0.45, trem: 0.5 }, 'io'],
    [25.075, { sad: 0.45, wet: 0.85, tear: 0.6, roll: 0.06, pitch: 0.16, lookY: 0.55, press: 0.35 }, 'io'],
], { blinks: [[23.5, 0.15], [24.72, 0.32]], swallows: [24.45], sighs: [24.0], breath: { rate: 16, seed: 31 }, seed: 33, gaze: { amp: 0.02, rate: 1.8, seed: 3 } });
shot(bt(13), bt(14), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.12, easeInOut(k, 2)) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#ffe2b0'], [0.5, '#c88a5a'], [1, '#5a3a2a']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 0, y: 100, w: 600, h: 1300, n: 16, r: 70, cols: ['#fff0d0', '#ffd8a0'], a: 0.35, seed: 14 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 560, 800, 2.0, MOM, S14_E(t), CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.25 });
    });
    // Elise's cold shoulder, soft, in the foreground right
    layer(ctx, cam, 1.3, () => csSoft(ctx, 'fg14', 16, c => csBackHead(c, 1060, 1500, 1.6, ELISE, t, { ghost: 0.8 })));
    csShafts(ctx, t, [{ x0: -100, y0: 100, x1: 900, y1: 1300, w0: 120, w1: 380, a: 0.2, col: '#ffdcaa' }]);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, 'rgba(255,190,110,0.5)'], [1, 'rgba(40,20,50,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.38, grade: 'rgba(70,40,20,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- GHOST: the street
// her walk, toward the camera (bust): two steps per stride; the body dips at each heel strike and rises over the stance
// foot, shifts its weight from side to side, the shoulders counter-rotate, the head steadies itself against all of it,
// and the hair trails the motion. o.rate = strides per second.
function eliseWalk(ctx, x, y, s, t, ex, o = {}) {
    const u = ((t * (o.rate || 0.55)) % 1 + 1) % 1, c2 = Math.cos(TAU * 2 * u);
    const bob = 11 * Math.pow(0.5 + 0.5 * c2, 1.6) - 4, sway = 9 * Math.sin(TAU * u), tw = 0.05 * Math.sin(TAU * u + Math.PI);
    const e = Object.assign({}, ex);
    e.roll = (e.roll || 0) - 0.012 * Math.sin(TAU * u); e.headDx = (e.headDx || 0) - sway * 0.45; e.headDy = (e.headDy || 0) - bob * 0.35;
    e.shrugL = (e.shrugL || 0) + 0.035 * Math.sin(TAU * u); e.shrugR = (e.shrugR || 0) - 0.035 * Math.sin(TAU * u);
    e.hairLag = (e.hairLag || 0) - 7 * Math.cos(TAU * u); e.hairLift = (e.hairLift || 0) + 3 * Math.max(0, -Math.sin(TAU * 2 * u));
    csFig(ctx, x + sway * s, y + bob * s, s, ELISE, e, o.Lt || CS_LT.coldL, t, { outfit: 'coat', twist: (ex.yaw || 0) * 0.5 + tw, breath: 0.5 });
}
// S15: the street at dusk, time-lapse: three lanes of people stream past at their own depths; she walks slowly
// through the middle of it, half there
const S15_E = csActor([
    [25.075, { yaw: 0.0, pitch: 0.06, lookX: 0.0, lookY: 0.15, lidL: 0.15, lidR: 0.12, browIn: 0.1 }],
    [25.9, { yaw: -0.08, lookX: -0.25, lookY: 0.08 }, 'io'],       // her eyes follow someone who does not see her
    [26.4, { yaw: 0.02, lookX: 0.05, lookY: 0.18, browIn: 0.2, sad: 0.1 }, 'io'],
], { blinks: [[25.5, 0.16], [26.55, 0.2]], breath: { rate: 12, amp: 0.6, seed: 41 }, seed: 42, lag: 0.6 });
shot(bt(14), bt(15), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(40, 0, k), z: lerp(1.0, 1.06, k) };
    layer(ctx, cam, 0.7, () => { csStreet(ctx, t, { cold: 0.08 });
        csSoft(ctx, 's15far', 6, c => csPedLane(c, t, { y: 1060, s: 0.3, n: 14, speed: 900, seed: 3, smear: 3 })); });
    // V3: the middle lane sits a little out of focus (she is the focus); the drain is lighter so the living street stays warm around her
    layer(ctx, cam, 0.85, () => csSoft(ctx, 's15mid', 3, c => csPedLane(c, t, { y: 1330, s: 0.46, n: 9, speed: 1250, seed: 6, smear: 4 }), 0.6));
    // Elise, slow, slightly transparent, in the middle of the stream
    layer(ctx, cam, 1.0, () => csAlphaGroup(ctx, 's15e', 0.84, c => eliseWalk(c, 540, 1010, 1.05, t, E(S15_E(t), { ghost: 0.75, pallor: 0.8 }), { rate: 0.5 })));   // one translucent layer
    // the near lane: big, soft, fast (foreground)
    layer(ctx, cam, 1.15, () => csSoft(ctx, 's15near', 12, c => csPedLane(c, t, { y: 2330, s: 1.45, n: 4, speed: 2300, seed: 11, smear: 3 }), 0.4));
    csDrain(ctx, 0.22);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,80,0.14)', vig: 0.8 } });
// ---------------------------------------------------------------- the bakery: shopfront + a lived-in interior
const BAK = { gx: 120, gy: 380, gw: 860, gh: 1060 };
function bkBoule(c, x, y, r, sc = 0) { c.fillStyle = rgr(c, x - r * 0.3, y - r * 0.4, 2, r * 1.1, [[0, '#f2c27a'], [0.6, '#c8803c'], [1, '#8a4a1e']]); ellipse(c, x, y, r, r * 0.78); c.fill(); c.strokeStyle = 'rgba(70,34,14,0.7)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,236,200,0.75)'; c.lineWidth = 2.5; c.beginPath(); if (sc) { c.moveTo(x - r * 0.5, y - r * 0.2); c.lineTo(x + r * 0.5, y + r * 0.1); c.moveTo(x - r * 0.3, y + r * 0.3); c.lineTo(x + r * 0.2, y - r * 0.4); } else { c.arc(x, y - r * 0.1, r * 0.45, Math.PI * 1.1, Math.PI * 1.9); } c.stroke(); }
function bkBaguette(c, x, y, L, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = lgr(c, 0, -12, 0, 12, [[0, '#f0c070'], [0.5, '#d08a40'], [1, '#8a4a1a']]); c.beginPath(); c.roundRect(-L / 2, -12, L, 24, 12); c.fill(); c.strokeStyle = 'rgba(70,34,14,0.7)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,236,200,0.8)'; c.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * L * 0.17 - 10, -6); c.lineTo(i * L * 0.17 + 10, 4); c.stroke(); } c.restore(); }
function bkCroissant(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.175), r = i === 2 ? 22 : i === 1 || i === 3 ? 18 : 12; const px = Math.cos(a) * 34, py = Math.sin(a) * 20 + 14;
        c.fillStyle = rgr(c, px - 4, py - 6, 2, r * 1.2, [[0, '#f4c878'], [0.7, '#cc7e34'], [1, '#8a461a']]); ellipse(c, px, py, r, r * 0.8, a + Math.PI / 2); c.fill(); c.strokeStyle = 'rgba(80,36,12,0.6)'; c.lineWidth = 1.6; c.stroke(); } c.restore(); }
function bkBraid(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 6; i++) { const px = -50 + i * 20, py = (i % 2 ? -6 : 6); c.fillStyle = rgr(c, px - 3, py - 4, 2, 22, [[0, '#f6cc84'], [0.7, '#c47a32'], [1, '#86441a']]); ellipse(c, px, py, 17, 13, i % 2 ? 0.5 : -0.5); c.fill(); c.strokeStyle = 'rgba(80,36,12,0.6)'; c.lineWidth = 1.6; c.stroke(); }
    c.fillStyle = 'rgba(255,250,240,0.7)'; for (let i = 0; i < 9; i++) { ellipse(c, -50 + i * 12, (i % 3 - 1) * 5, 1.6, 1.2); c.fill(); } c.restore(); }
function bkCake(c, x, y, s, top) { c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#e8e0d8'; c.fillRect(-6, 0, 12, 26); ellipse(c, 0, 28, 44, 8); c.fill();                                                // the stand
    c.fillStyle = lgr(c, -50, 0, 50, 0, [[0, '#e0b0a0'], [0.5, '#fbe4d8'], [1, '#d8a090']]); c.beginPath(); c.roundRect(-50, -56, 100, 56, 6); c.fill(); c.strokeStyle = 'rgba(90,50,40,0.6)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff6ee'; ellipse(c, 0, -56, 50, 10); c.fill(); c.strokeStyle = '#c84a5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-50, -30); c.lineTo(50, -30); c.stroke();
    for (let i = -2; i <= 2; i++) { c.fillStyle = '#fff'; ellipse(c, i * 20, -60, 7, 6); c.fill(); }
    c.fillStyle = top || '#d82a3a'; ellipse(c, 0, -68, 9, 9); c.fill(); c.restore(); }
function bkTart(c, x, y, s, fr) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#c8904a'; ellipse(c, 0, 0, 40, 12); c.fill(); c.fillStyle = '#f2d080'; ellipse(c, 0, -3, 34, 9); c.fill();
    for (let i = 0; i < 7; i++) { c.fillStyle = fr[i % fr.length]; ellipse(c, Math.cos(i) * 20, -4 + Math.sin(i) * 5, 6, 4); c.fill(); } c.restore(); }
function bkCupcake(c, x, y, s, fc) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#a8643a'; c.beginPath(); c.moveTo(-16, -14); c.lineTo(16, -14); c.lineTo(12, 10); c.lineTo(-12, 10); c.closePath(); c.fill();
    c.fillStyle = fc; for (const [dx, dy, r] of [[0, -18, 16], [0, -30, 12], [0, -40, 7]]) { ellipse(c, dx, dy, r, r * 0.7); c.fill(); } c.restore(); }
function bkLamp(c, x, y, t) { c.strokeStyle = '#2a1c12'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 300); c.lineTo(x, y); c.stroke(); c.fillStyle = '#2e4a3c'; c.beginPath(); c.moveTo(x - 46, y + 40); c.lineTo(x + 46, y + 40); c.lineTo(x + 14, y); c.lineTo(x - 14, y); c.closePath(); c.fill();
    c.fillStyle = '#fff2c8'; ellipse(c, x, y + 42, 30, 7); c.fill(); glow(c, x, y + 80, 260, '#ffd890', 0.55, 'screen');
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = lgr(c, 0, y + 40, 0, y + 420, [[0, 'rgba(255,220,150,0.28)'], [1, 'rgba(255,220,150,0)']]); c.beginPath(); c.moveTo(x - 40, y + 40); c.lineTo(x + 40, y + 40); c.lineTo(x + 180, y + 420); c.lineTo(x - 180, y + 420); c.closePath(); c.fill(); c.restore(); }
// the room behind the glass (drawn soft: the glass is in focus, the interior is not)
function bakeryInterior(c, t, o = {}) {
    const { gx, gy, gw, gh } = BAK;
    c.fillStyle = lgr(c, 0, gy, 0, gy + gh, [[0, '#f6dcae'], [0.55, '#e8b878'], [1, '#a86a3a']]); c.fillRect(gx, gy, gw, gh);
    // tiled back wall (subway tiles) above wainscot
    c.strokeStyle = 'rgba(150,100,60,0.18)'; c.lineWidth = 2; for (let y = gy; y < gy + 640; y += 34) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx + gw, y); c.stroke(); for (let x = gx + ((y / 34) % 2) * 35; x < gx + gw; x += 70) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 34); c.stroke(); } }
    // shelves with breads
    for (const [sy, kind] of [[gy + 210, 0], [gy + 380, 1], [gy + 540, 2]]) {
        c.fillStyle = '#6a3e22'; c.fillRect(gx + 330, sy, gw - 340, 16); c.fillStyle = 'rgba(40,20,10,0.25)'; c.fillRect(gx + 330, sy + 16, gw - 340, 10);
        for (let i = 0; i < 6; i++) { const x = gx + 380 + i * 82; if (kind === 0) bkBoule(c, x, sy - 26, 36, i % 2); else if (kind === 1) bkBraid(c, x + 6, sy - 16, 0.62); else bkCroissant(c, x, sy - 22, 0.9 + (i % 2) * 0.1); }
    }
    // baguettes standing in a wicker basket (left)
    for (let i = 0; i < 7; i++) bkBaguette(c, gx + 120 + i * 18, gy + 400 - (i % 3) * 20, 300, -Math.PI / 2 + (i - 3) * 0.07);
    c.fillStyle = '#9a6a3a'; c.beginPath(); c.moveTo(gx + 70, gy + 470); c.lineTo(gx + 270, gy + 470); c.lineTo(gx + 250, gy + 640); c.lineTo(gx + 90, gy + 640); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,34,14,0.6)'; c.lineWidth = 3; for (let y = gy + 490; y < gy + 640; y += 22) { c.beginPath(); c.moveTo(gx + 80, y); c.lineTo(gx + 262, y); c.stroke(); }
    // a chalkboard menu
    c.save(); c.translate(gx + 60, gy + 80); c.fillStyle = '#2a2e2a'; c.fillRect(0, 0, 230, 160); c.strokeStyle = '#8a6a3a'; c.lineWidth = 8; c.strokeRect(0, 0, 230, 160);
    c.strokeStyle = 'rgba(240,236,220,0.7)'; c.lineWidth = 3; c.font = '700 26px Cinzel'; c.fillStyle = 'rgba(240,236,220,0.85)'; c.textAlign = 'center'; c.fillText('PAIN', 115, 38);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(24, 66 + i * 24); c.lineTo(150 - (i % 2) * 30, 66 + i * 24); c.stroke(); c.beginPath(); c.moveTo(180, 66 + i * 24); c.lineTo(206, 66 + i * 24); c.stroke(); } c.restore();
    // the baker behind the counter: white jacket, apron, a cap; he works along the counter
    const bx = gx + 470 + Math.sin(t * 0.9) * 120, bob = Math.abs(Math.sin(t * 1.8)) * 4;
    c.save(); c.translate(bx, gy + 640 - bob); c.fillStyle = '#f4efe6'; c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-80, -120, -40, -150); c.lineTo(40, -150); c.quadraticCurveTo(80, -120, 70, 0); c.closePath(); c.fill();
    c.fillStyle = '#c8b090'; c.fillRect(-46, -110, 92, 110); c.fillStyle = '#d9ad90'; c.fillRect(-12, -176, 24, 30); ellipse(c, 0, -196, 32, 38); c.fill();
    c.fillStyle = '#f8f4ee'; c.beginPath(); c.roundRect(-34, -244, 68, 34, 10); c.fill(); c.fillStyle = '#3a2a20'; c.fillRect(-30, -214, 60, 8); c.restore();
    // the counter and the glass display case: cakes, tarts, cupcakes, macarons
    const cy = gy + 640;
    c.fillStyle = lgr(c, 0, cy, 0, gy + gh, [[0, '#7a4a2a'], [1, '#4a2a16']]); c.fillRect(gx, cy + 170, gw, gh - 810);
    c.strokeStyle = 'rgba(30,14,6,0.5)'; c.lineWidth = 3; for (let x = gx + 40; x < gx + gw; x += 120) c.strokeRect(x, cy + 200, 100, gh - 870);
    c.fillStyle = 'rgba(255,250,240,0.16)'; c.fillRect(gx + 20, cy, gw - 40, 170); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.strokeRect(gx + 20, cy, gw - 40, 170);
    c.fillStyle = '#e8dccb'; c.fillRect(gx + 20, cy + 84, gw - 40, 6); c.fillRect(gx + 20, cy + 164, gw - 40, 6);
    bkCake(c, gx + 120, cy + 74, 0.9, '#d82a3a'); bkCake(c, gx + 300, cy + 74, 0.8, '#5a2a6a'); bkCake(c, gx + 640, cy + 74, 0.85, '#e0a020');
    for (let i = 0; i < 4; i++) bkTart(c, gx + 420 + i * 60, cy + 70, 0.7, i % 2 ? ['#d82a3a', '#3a3a8a'] : ['#f0a020', '#6aa03a']);
    for (let i = 0; i < 6; i++) bkCupcake(c, gx + 90 + i * 62, cy + 156, 0.8, ['#f4b8c8', '#c8e0f0', '#fff0c0', '#d0f0c8'][i % 4]);
    for (let i = 0; i < 9; i++) { const mx = gx + 500 + i * 34; c.fillStyle = ['#f4b8c8', '#c8e8d0', '#f8e0a0', '#d8c0f0'][i % 4]; ellipse(c, mx, cy + 150, 14, 9); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(mx - 13, cy + 148, 26, 3); }
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(gx + 60, cy); c.lineTo(gx + 160, cy); c.lineTo(gx + 100, cy + 170); c.lineTo(gx, cy + 170); c.fill(); c.restore();
    // pendant lamps
    for (const lx of [gx + 230, gx + 520, gx + 780]) bkLamp(c, lx, gy + 60, t);
}
function bakeryFront(ctx, t, o = {}) {
    const { gx, gy, gw, gh } = BAK;
    // the facade: dark green painted wood, a striped awning with a scalloped edge
    ctx.fillStyle = '#1e3a30'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let x = -300; x < W + 300; x += 60) { ctx.beginPath(); ctx.moveTo(x, gy + gh + 40); ctx.lineTo(x, H + 300); ctx.stroke(); }
    // the interior, soft
    const iw = Math.ceil(W / 2), ih = Math.ceil(H / 2), ic = pooled('bakin', iw, ih), ix = ic.getContext('2d'); ix.save(); ix.scale(0.5, 0.5); bakeryInterior(ix, t, o); ix.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.filter = 'blur(1.6px)'; ctx.drawImage(ic, 0, 0, iw, ih, 0, 0, W, H); ctx.filter = 'none';
    // reflections in the glass: the street behind the camera (lamps, the far facades) and the people walking by, mirrored
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(60,70,110,0.22)'; ctx.fillRect(gx, gy, gw, gh);
    for (const [lx, ly] of [[260, 520], [860, 600]]) glow(ctx, lx, ly, 160, '#ffd8a0', 0.35, 'screen');
    ctx.globalAlpha = 0.3; ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); csPedLane(ctx, t, { y: gy + gh - 40, s: 0.95, n: 5, speed: 260, seed: 17, smear: 1, sil: '#8a96b0' }); ctx.restore(); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.save(); ctx.translate(gx + gw * 0.3, 0); ctx.rotate(0.3); ctx.fillRect(0, -200, 90, 2400); ctx.fillRect(160, -200, 30, 2400); ctx.restore();
    if (o.refl) o.refl(ctx);
    ctx.restore();
    // the frame, the sill, the awning and the gold lettering
    ctx.strokeStyle = '#12261e'; ctx.lineWidth = 40; ctx.strokeRect(gx, gy, gw, gh); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 4; ctx.strokeRect(gx - 16, gy - 16, gw + 32, gh + 32);
    ctx.fillStyle = '#163028'; ctx.fillRect(gx - 40, gy + gh + 20, gw + 80, 34); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(gx - 40, gy + gh + 20, gw + 80, 5);
    { const ay = 120, ah = 130; for (let i = 0; i < 12; i++) { const x0 = -40 + i * 100; ctx.fillStyle = i % 2 ? '#f2ead8' : '#b83a32'; ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x0 + 100, ay); ctx.lineTo(x0 + 100, ay + ah); ctx.arc(x0 + 50, ay + ah, 50, 0, Math.PI); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-40, ay, W + 80, 14); ctx.strokeStyle = 'rgba(40,10,10,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, ay); ctx.lineTo(W + 40, ay); ctx.stroke();
      ctx.fillStyle = lgr(ctx, 0, ay + ah, 0, ay + ah + 60, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-40, ay + ah + 40, W + 80, 60); }
    ctx.font = '700 92px Cinzel'; ctx.textAlign = 'center'; ctx.fillStyle = lgr(ctx, 0, 300, 0, 360, [[0, '#fff0b8'], [0.5, '#e0b050'], [1, '#9a6a20']]); ctx.fillText('BAKERY', 540, 350);
    if (o.inGlass) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); o.inGlass(ctx); ctx.restore(); }
}
// ---------------------------------------------------------------- S16: the shop window: everyone is reflected but her
// her hand comes up to the glass (from her shoulder); her fingers press on it; nothing meets them from the other side
const S16_E = csActor([
    [26.866, { yaw: 0.42, pitch: 0.02, roll: 0.0, lookX: 0.25, lookY: 0.05, browIn: 0.2, browUp: 0.15, sad: 0.15 }],
    [27.5, { lookX: 0.3, lookY: 0.1, browIn: 0.35, browUp: 0.3 }, 'io'],                   // looking for herself in the glass
    [28.1, { pitch: 0.05, lookX: 0.22, lookY: 0.16, browIn: 0.65, browUp: 0.6, sad: 0.42, wet: 0.45, lidLow: 0.15 }, 'io'],
    [28.657, { roll: 0.05, sad: 0.48, wet: 0.55, chin: 0.25 }, 'io'],
], { blinks: [[27.2, 0.16], [28.3, 0.3]], swallows: [28.0], breath: { rate: 10, amp: 0.6, seed: 51 }, seed: 52 });
shot(bt(15), bt(16), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(30, -10, k), y: 0, z: lerp(1.0, 1.06, easeInOut(k, 2)) }, raise = easeInOut(span(t, bt(15, 4), bt(15, 11)), 2), pr = smooth(span(t, bt(15, 11), bt(15, 13)));
    layer(ctx, cam, 1.0, () => {
        bakeryFront(ctx, t);
        // the glass where her hand touches: no reflection, no fog
        const hx = lerp(640, 690, raise), hy = lerp(1600, 1110, raise);
        if (pr > 0) csContact(ctx, hx + 10, hy - 40, 70, 90, 0.12 * pr, 0, 16);
    });
    // Elise herself, foreground left, turned to the glass (3/4); her right arm reaches to it
    layer(ctx, cam, 1.2, () => {
        const hx = lerp(640, 690, raise), hy = lerp(1600, 1110, raise);
        csFig(ctx, 200, 1040, 1.45, ELISE, E(S16_E(t), { ghost: 0.7, pallor: 0.8 }), CS_LT.sun, t, { outfit: 'coat', twist: 0.4,
            arms: [{ sd: 1, split: false, layer: 'front', bend: 'down', elbow: [hx - 60 + 40 * (1 - raise), hy + 500 - 60 * (1 - raise)], ghost: 0.7, hand: { x: hx, y: hy, rot: lerp(0.45, 0.1, raise), s: 1.4, spread: 0.12 + 0.12 * pr, grips: [0.1, 0.08, 0.1, 0.16].map(v => v + 0.15 * (1 - raise)), press: pr * 0.7, ghost: 0.7 } }] });
    });
    // a passer-by crosses close to the camera (soft)
    layer(ctx, cam, 1.4, () => { const x = lerp(-600, 1750, span(t, 26.95, 27.75)); if (x > -500 && x < 1650) { ctx.save(); ctx.globalAlpha = 0.78; ctx.filter = 'blur(14px)'; csPed(ctx, x, 2600, 4.1, t * 5, 1, csPedLook(77), { sil: '#141016' }); ctx.restore(); } });
    csDrain(ctx, 0.3);
}, { post: { bloom: 0.45, grade: 'rgba(50,40,60,0.1)', vig: 0.75 } });
// ---------------------------------------------------------------- S17: she stands still; the crowd rushes past and through her
const S17_E = csActor([
    [28.657, { yaw: 0.02, pitch: 0.05, lookY: 0.08, lidL: 0.18, lidR: 0.15, sad: 0.1 }],
    [29.4, { yaw: -0.03, lookX: -0.08 }, 'io'], [30.0, { yaw: 0.03, lookX: 0.02, lookY: 0.12, sad: 0.18 }, 'io'],
], { blinks: [[29.05, 0.18], [29.95, 0.22]], breath: { rate: 8, amp: 0.35, seed: 61 }, seed: 62 });
shot(bt(16), bt(17), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.12, easeInOut(k, 2)) };
    layer(ctx, cam, 0.55, () => csSoft(ctx, 's17bg', 14, c => { c.save(); c.translate(0, 200); csStreet(c, t, { cold: 0.2 }); c.restore(); }));
    layer(ctx, cam, 0.75, () => csPedLane(ctx, t, { y: 1250, s: 0.6, n: 12, speed: 1100, seed: 5, a: 0.95, smear: 4 }));
    const elise = c => csFig(c, 540, 800, 1.42, ELISE, E(S17_E(t), { ghost: 0.75, pallor: 0.9, hollow: 0.12 }), CS_LT.coldL, t, { outfit: 'coat', breath: 0.25 });
    layer(ctx, cam, 1.0, () => elise(ctx));
    // the near lane: big, backlit people cross her on the beats (one each way per beat pair)
    layer(ctx, cam, 1.25, () => csSoft(ctx, 's17fg', 10, c => {
        for (let b = -1; b < 6; b++) { const tb = bt(16) + b * BEAT + 0.12, dir = b % 2 ? -1 : 1, sp = 2600, x = 540 + dir * (t - tb) * sp;
            if (Math.abs(x - 540) > 1500) continue;
            for (let kk = 4; kk >= 0; kk--) { c.globalAlpha = kk === 0 ? 0.95 : 0.3 / kk; csPed(c, x - dir * kk * 46, 2120, 2.8, (t - tb) * 16 + b, dir, csPedLook(90 + b), { sil: '#120e14' }); }
            c.globalAlpha = 1; }
    }, 0.5));
    // she stays faintly visible on top: they pass through her
    layer(ctx, cam, 1.0, () => csAlphaGroup(ctx, 's17e', 0.32, elise));   // one translucent layer: no part overlaps
    csDrain(ctx, 0.35);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,80,0.14)', vig: 0.82 } });
// ---------------------------------------------------------------- S18: close profile walking; she dissolves at the edges
shot(bt(17), bt(18), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.08, k) };
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#1c1a2c'], [1, '#3a2830']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        // light streaks of the street sliding past (she walks right)
        ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(71); for (let i = 0; i < 26; i++) { const y = 200 + r() * 1400, x = ((r() * 2400 - t * (600 + r() * 600)) % 2400 + 2400) % 2400 - 600, L = 200 + r() * 300, c = ['255,200,120', '255,170,90', '255,230,180'][i % 3];
            ctx.fillStyle = lgr(ctx, x, 0, x + L, 0, [[0, `rgba(${c},0)`], [0.5, `rgba(${c},0.55)`], [1, `rgba(${c},0)`]]); ctx.fillRect(x, y, L, 10 + r() * 30); } ctx.restore(); });
    layer(ctx, cam, 1.0, () => {
        const off = pooled('s18', W, H), ox = off.getContext('2d');
        eliseWalk(ox, 560, 860, 1.8, t, { yaw: 0.5, pitch: 0.04, lookX: 0.3, lookY: 0.05, ghost: 0.85, pallor: 1, hollow: 0.15, lidL: 0.2, lidR: 0.2, blink: csBlinkAt(t, [[31.0, 0.2], [31.9, 0.18]]) }, { rate: 0.6, Lt: CS_LT.cold });
        // dissolve the silhouette's trailing edge (left) into the air
        ox.globalCompositeOperation = 'destination-out'; const e = 0.4 + 0.6 * k; ox.fillStyle = lgr(ox, 0, 0, 560, 0, [[0, `rgba(0,0,0,${e})`], [1, 'rgba(0,0,0,0)']]); ox.fillRect(0, 0, W, H);
        ctx.drawImage(off, 0, 0);
        const pts = []; const r = rngFrom(81); for (let i = 0; i < 140; i++) pts.push([180 + r() * 300, 500 + r() * 1100]);
        csMotes(ctx, pts, (k * 1.2 + 0.1) % 1, { lift: 200, vx: -400, a: 0.7, seed: 6, size: 3 });
    });
    csDrain(ctx, 0.4);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,90,0.16)', vig: 0.85 } });
// ---------------------------------------------------------------- NAME: the clinic
function clinicDesk(ctx, t, y, d = 190) {
    ctx.fillStyle = lgr(ctx, 0, y, 0, y + d, [[0, '#7a573e'], [1, '#a07656']]); ctx.fillRect(-300, y, W + 600, d);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, y, W, y + d, [[0, 'rgba(255,240,210,0)'], [0.6, 'rgba(255,240,210,0.16)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(-300, y, W + 600, d); ctx.restore();
    ctx.fillStyle = '#4e3626'; ctx.fillRect(-300, y + d, W + 600, 20);
    ctx.fillStyle = lgr(ctx, 0, y + d + 20, 0, H + 300, [[0, '#3e2a1e'], [1, '#1c120c']]); ctx.fillRect(-300, y + d + 20, W + 600, H);
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; for (const yy of [y, y + d]) { ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); }
}
function deskLamp(ctx, x, y, s, on = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#2a3a34'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -200); ctx.lineTo(60, -300); ctx.stroke(); ellipse(ctx, 0, 4, 70, 14); ctx.fillStyle = '#2a3a34'; ctx.fill();
    ctx.save(); ctx.translate(60, -300); ctx.rotate(0.5); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(80, 80); ctx.lineTo(-80, 80); ctx.closePath(); ctx.fillStyle = '#3a5a4a'; ctx.fill(); ctx.strokeStyle = '#1a2a24'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff2c8'; ellipse(ctx, 0, 80, 70, 12); ctx.fill(); ctx.restore(); ctx.restore();
    glow(ctx, x + 100 * s, y - 180 * s, 340 * s, '#ffd890', 0.5 * on, 'screen');
}
// S19: the doctor writes; at the stop in the music the pen stops, his eyes come up first, then his head: he meets hers
const S19_ST = BM.stops[1].t0;
const S19_E = csActor([
    [32.239, { yaw: -0.06, pitch: 0.3, lookX: 0.06, lookY: 0.75, lidL: 0.22, lidR: 0.22, browIn: 0.12, press: 0.18 }],
    [32.7, { pitch: 0.28, lookX: 0.16, lookY: 0.72 }, 'io'],                                   // his eyes follow the line he writes
    [S19_ST, { pitch: 0.27, lookX: 0.12, lookY: 0.68 }, 'io'],
    [S19_ST + 0.2, { pitch: 0.2, lookX: -0.06, lookY: 0.12, lidL: 0.04, lidR: 0.04, browUp: 0.15 }, 'o'],   // eyes up first
    [S19_ST + 0.55, { pitch: 0.02, yaw: -0.13, lookX: -0.2, lookY: 0.02, browUp: 0.32, browIn: 0.38, press: 0, sad: 0.14, smile: 0.05 }, 'io'],
    [34.03, { pitch: 0.0, roll: -0.04, headDy: 5, smile: 0.08 }, 'io'],                       // a small lean in: he is with her
], { blinks: [[32.58, 0.13], [S19_ST + 0.36, 0.16]], breath: { rate: 11, amp: 0.5, seed: 91 }, seed: 92 });
// the writing hand's knuckles over time (a line of handwriting: small loops drifting right), lifted at the stop
function s19Hand(t) {
    const w = Math.min(t, S19_ST) - bt(18), lift = easeOut(span(t, S19_ST, S19_ST + 0.22), 2);
    return { x: 498 + 58 * w + 5 * Math.sin(TAU * 4.6 * w) + 2 * Math.sin(TAU * 9.7 * w), y: 1362 + 3.5 * Math.cos(TAU * 6.1 * w) + 2 * Math.sin(TAU * 1.3 * w) - 16 * lift,
        rot: Math.PI - 0.72 + 0.04 * Math.sin(TAU * 4.6 * w + 1) + 0.1 * lift, lift };
}
const S19_HS = 0.95;
shot(bt(18), bt(19), (ctx, u, t) => {
    const stopped = t >= S19_ST, k = u / BAR;
    const cam = { x: 0, y: lerp(0, -30, k), z: lerp(1.0, 1.06, k) + (stopped ? 0.08 * easeInOut(span(t, S19_ST, bt(19)), 2) : 0) };
    layer(ctx, cam, 0.8, () => csClinic(ctx, t, { lightbox: true }));
    layer(ctx, cam, 1.0, () => {
        const h = s19Hand(t), ex = S19_E(t);
        const HW = { x: h.x, y: h.y, rot: h.rot, s: S19_HS, skin: DOC.skin, lx: -0.4, armLen: 205 };
        const fo = { outfit: 'labcoat', twist: -0.05, shrugL: 0.04, arms: [
            { sd: -1, defer: true, split: false, noHand: true, cuffY: 140, elbow: [272, 1282], hand: HW, rU: [56, 48], rF: [46, 35] },
            { sd: 1, defer: true, split: false, cuffY: 140, elbow: [930, 1290], rU: [56, 48], rF: [46, 35],
              hand: { x: 742, y: 1352, rot: Math.PI + 0.72, mirror: true, s: S19_HS, grips: [0.12, 0.16, 0.2, 0.26], spread: 0.04, skin: DOC.skin, lx: -0.4 } }] };
        csFig(ctx, 600, 800, 1.25, DOC, ex, CS_LT.clinic, t, fo);
        clinicDesk(ctx, t, 1250);
        // the file: a printed form, with what he has written so far
        ctx.save(); ctx.translate(600, 1360); ctx.fillStyle = 'rgba(40,24,14,0.25)'; ctx.beginPath(); ctx.moveTo(-196, -56); ctx.lineTo(196, -56); ctx.lineTo(214, 76); ctx.lineTo(-214, 76); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.moveTo(-180, -66); ctx.lineTo(180, -66); ctx.lineTo(196, 66); ctx.lineTo(-196, 66); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(60,60,70,0.3)'; for (let i = 0; i < 3; i++) ctx.fillRect(-150 - i * 3, -44 + i * 22, 230 + (i % 2) * 60, 4); ctx.restore();
        // the ink: the pen tip's path since he started this line
        const tipAt = tt => { const q = s19Hand(tt); return csHandPt({ x: q.x, y: q.y, rot: q.rot, s: S19_HS }, -50, -92); };
        ctx.strokeStyle = 'rgba(30,40,70,0.85)'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
        for (let tt = bt(18), i = 0; tt <= Math.min(t, S19_ST); tt += 1 / 240, i++) { const p = tipAt(tt); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        // the hands rest on the desk: contact shadows under the heels of the hands
        csContact(ctx, h.x - 40, h.y + 30, 70, 26, 0.3 * (1 - h.lift * 0.6), -0.5, 12);
        csContact(ctx, 700, 1330, 70, 24, 0.28, 0.5, 12);
        for (const A of fo.deferred || []) { if (A.noHand) csPenHand(ctx, A.hand); csArm(ctx, A); }
        deskLamp(ctx, 140, 1300, 1.0);
    });
    // Mom and Elise from behind, soft, in the foreground
    layer(ctx, cam, 1.35, () => csSoft(ctx, 'fg19', 12, c => { csBackHead(c, 190, 1500, 1.25, ELISE, t, { outfit: 'coat', ghost: 0.5 }); csBackHead(c, 930, 1460, 1.2, MOM, t, { outfit: 'cardigan' }); }));
    if (stopped) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(180,196,206,${0.35 * easeOut(span(t, S19_ST, S19_ST + 0.15), 2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: 0.3, grade: 'rgba(40,60,70,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S20: the title on the six knock notes of bar 19
const TITLE_T = BM.events.lead.filter(e => e.bar === 19).map(e => e.t);
shot(bt(19), bt(20, 8), (ctx, u, t) => {
    const k = u / (BAR * 1.5), cam = { x: 0, y: 0, z: lerp(1.08, 1.0, easeOut(k, 2)) };
    layer(ctx, cam, 0.7, () => { csClinic(ctx, t, { lightbox: false }); });
    ctx.fillStyle = 'rgba(8,16,20,0.72)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.9, () => { ctx.save(); ctx.globalAlpha = 0.55; csBrainScan(ctx, 540, 960, 2.1, t, 0.25 + 0.5 * smooth(span(t, 35.3, 35.8))); ctx.restore(); });
    ctx.fillStyle = rgr(ctx, 540, 960, 100, 900, [[0, 'rgba(6,12,16,0.2)'], [1, 'rgba(6,12,16,0.85)']]); ctx.fillRect(0, 0, W, H);
    // COTARD: one letter per knock
    const word = 'COTARD'; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 172px Cinzel';
    const ws = [...word].map(c => ctx.measureText(c).width), sp = 14, tot = ws.reduce((a, b) => a + b, 0) + sp * 5; let x = 540 - tot / 2;
    [...word].forEach((c, i) => { const t0 = TITLE_T[i] ?? bt(19, i * 2), a = easeOut(span(t, t0, t0 + 0.12), 2), dy = (1 - easeOut(span(t, t0, t0 + 0.22), 3)) * -60, cx = x + ws[i] / 2;
        if (a > 0) { ctx.globalAlpha = a; ctx.save(); ctx.shadowColor = 'rgba(160,220,255,0.8)'; ctx.shadowBlur = 30 * (1 - span(t, t0, t0 + 0.5)) + 10;
            ctx.fillStyle = lgr(ctx, 0, 820, 0, 960, [[0, '#ffffff'], [0.5, '#e8f2f8'], [1, '#9fb8c8']]); ctx.fillText(c, cx, 880 + dy); ctx.restore();
            glow(ctx, cx, 880, 160, '#bfe4ff', 0.35 * a * Math.exp(-(t - t0) / 0.15), 'screen'); }
        x += ws[i] + sp; });
    // SYNDROME, spaced, under a thin rule
    const sa = easeOut(span(t, TITLE_T[4] ?? 35.37, (TITLE_T[4] ?? 35.37) + 0.4), 2);
    ctx.globalAlpha = sa; ctx.font = '600 78px Cinzel'; ctx.fillStyle = '#c8e2f0'; spacedText(ctx, 'SYNDROME', 540, 1030, 26);
    ctx.strokeStyle = `rgba(200,226,240,${sa * 0.8})`; ctx.lineWidth = 2; const rw = 330 * easeOut(span(t, 35.0, 35.8), 3); ctx.beginPath(); ctx.moveTo(540 - rw, 970); ctx.lineTo(540 + rw, 970); ctx.stroke();
    ctx.restore();
}, { post: { bloom: 0.5, grade: 'rgba(20,50,70,0.15)', vig: 0.9 } });
for (const tt of TITLE_T) CS_FLASH.push([tt, 0.12, '200,230,255', 0.05]);
CS_FLASH.push([bt(19), 0.55, '220,240,255', 0.12]);
// ---------------------------------------------------------------- S21: the doctor explains at the lightbox (set mirrored: he stands left, points right)
// he points at the lit region, then turns from the scan to her (eye contact) and opens his other hand toward her
const S21_E = csActor([
    [36.716, { yaw: 0.3, pitch: 0.02, lookX: 0.6, lookY: -0.12, browUp: 0.2, browIn: 0.05 }],
    [37.12, { yaw: 0.32, lookX: 0.62, lookY: -0.1, browUp: 0.3 }, 'io'],
    [37.42, { yaw: 0.04, pitch: 0.03, lookX: -0.14, lookY: 0.02, browUp: 0.36, browIn: 0.34, sad: 0.1, smile: 0.06 }, 'io'],  // to her: eye contact
    [37.78, { roll: -0.05, pitch: 0.06, headDy: 5 }, 'io'],                                // a small nod: "it is real; it has a name"
    [38.06, { roll: -0.02, pitch: 0.02, headDy: 2, smile: 0.1 }, 'io'],
], { blinks: [[37.34, 0.14]], breath: { rate: 14, amp: 0.5, seed: 93 }, seed: 94 });
// his speech: syllables (open, jaw), not a sine
const S21_SYL = [36.78, 36.9, 37.0, 37.16, 37.27, 37.5, 37.6, 37.71, 37.88, 37.98];
function s21Talk(t) { let v = 0; S21_SYL.forEach((s0, i) => { const d = t - s0; if (d > -0.03 && d < 0.14) v = Math.max(v, Math.sin(Math.PI * (d + 0.03) / 0.17) * (0.55 + 0.45 * ((i * 7) % 3) / 2)); }); return v; }
shot(bt(20, 8), bt(21, 4), (ctx, u, t) => {
    const k = u / (bt(21, 4) - bt(20, 8)), cam = { x: lerp(20, 0, k), y: 0, z: lerp(1.12, 1.18, k) }, hl = smooth(span(t, bt(20, 9), bt(20, 14)));
    layer(ctx, cam, 0.9, () => { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); csClinic(ctx, t, { lightbox: true, hl }); ctx.restore(); });
    layer(ctx, cam, 1.0, () => {
        const tk = s21Talk(t), ex = Object.assign(S21_E(t)), turn = easeInOut(span(t, 37.25, 37.6), 2), drop = easeInOut(span(t, 37.55, 38.0), 2);
        ex.open = (ex.open || 1) + tk * 0.5; ex.jaw = (ex.jaw || 0) + tk * 0.35; ex.oh = (ex.oh || 0) + tk * 0.15;
        // the pointing hand (his left, screen right): index out, the others folded; it taps the region on the kick, then lowers as he turns to her
        const tap = pulse(KICK_T, t, 0.12) * (1 - turn), px = 676 + 8 * tap - 40 * drop, py = 905 - 10 * tap + 150 * drop;
        // the open hand (his right, screen left): rises and turns its palm up toward her as he speaks to her
        const ox = lerp(178, 214, turn), oy = lerp(1560, 1330, turn);
        const fo = { outfit: 'labcoat', twist: 0.2, arms: [
            { sd: 1, split: false, layer: 'front', elbow: [650 - 10 * drop, 1400 + 30 * drop], cuffY: 180,
              hand: { x: px, y: py, rot: lerp(0.55, 0.3, drop), s: 1.12, grips: [lerp(0.02, 0.3, drop), 0.86, 0.9, 0.92], spread: -0.05, tcurl: 1, tang: 0.5, skin: DOC.skin, lx: 0.5 } },
            { sd: -1, split: false, layer: 'front', elbow: [96, 1830 - 60 * turn], cuffY: 180,
              hand: { x: ox, y: oy, rot: lerp(0.3, 0.12, turn), s: 1.12, turn: 0.15 + 0.85 * turn, grips: [0.18, 0.22, 0.28, 0.34].map(v => v * (1 - 0.6 * turn)), spread: 0.1 + 0.15 * turn, skin: DOC.skin, lx: 0.5 } }] };
        csFig(ctx, 300, 820, 1.2, DOC, ex, CS_LT.clinic, t, fo);
        // the region he talks about pulses on the beat
        const pb = pulse(KICK_T, t, 0.2); glow(ctx, 740, 740, 150 + 40 * pb, '#ffc890', (0.22 + 0.3 * pb) * hl, 'screen');
    });
}, { post: { bloom: 0.3, grade: 'rgba(40,60,70,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S22: Mom's warm hand covers Elise's cold hand; she squeezes; Elise's fingers answer
shot(bt(21, 4), bt(22), (ctx, u, t) => {
    const k = u / (bt(22) - bt(21, 4)), cam = { x: 0, y: 0, z: lerp(1.0, 1.08, easeInOut(k, 2)) + 0.08 * easeIn(span(t, bt(21, 13), bt(22)), 3) };
    const cover = easeInOut(span(t, bt(21, 4), bt(21, 9)), 2);
    const sq = easeOut(span(t, bt(21, 10), bt(21, 11.5)), 2) * (1 - 0.45 * easeInOut(span(t, bt(21, 13), bt(21, 15)), 2));   // the squeeze, then it eases (but stays)
    const rsp = i => easeInOut(span(t, 38.98 + i * 0.055, 39.3 + i * 0.055), 2);                                             // her fingers answer, one by one
    const warm = smooth(span(t, bt(21, 9), bt(22)));
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#6a4a36'], [1, '#2e1e14']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.strokeStyle = 'rgba(30,18,10,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo(-300, i * 70); ctx.bezierCurveTo(300, i * 70 + 30, 700, i * 70 - 20, W + 300, i * 70 + 10); ctx.stroke(); }
        // her hand on the table (from her arm, off the bottom of the frame): the fingers lie flat, then curl to hold
        const eg = lerp(0.85, 0.45, warm), es = 1 - 0.012 * sq;
        csContact(ctx, 520, 960, 200, 70, 0.3, -0.15, 20);
        csHandBack(ctx, { x: 500, y: 1020 + 4 * sq, s: 2.3 * es, rot: -0.15 - 0.03 * rsp(1), skin: ELISE.skin, cuff: '#6c869c', ghost: eg, armLen: 430, t,
            grips: [0.06 + 0.34 * rsp(0), 0.05 + 0.38 * rsp(1), 0.07 + 0.36 * rsp(2), 0.1 + 0.32 * rsp(3)], spread: 0.1 - 0.08 * rsp(1), tang: 0.12 * rsp(0), tcurl: 0.4 + 0.4 * rsp(0), trem: 0.25 * (1 - warm) });
        // Mom's hand slides in from the right and settles over the back of hers; on the squeeze her fingers close around it
        const hx = lerp(1120, 385, cover) - 6 * sq, hy = lerp(1260, 1100, cover) + 8 * sq;
        // her hand's shadow: on the table while it travels, on Elise's skin once it lands (a tight, dark rim)
        ctx.save(); ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.filter = 'blur(18px)'; ellipse(ctx, hx + 40 + 30 * (1 - cover), hy + 120, 300, 120, -0.25); ctx.fill(); ctx.restore();
        csContact(ctx, hx + 60, hy + 40, 170, 80, 0.35 * cover + 0.15 * sq, -1.3, 8);
        csHandBack(ctx, { x: hx, y: hy, s: 2.35, rot: -1.3 + 0.04 * sq, skin: MOM.skin, cuff: '#b4643e', ring: true, armLen: 430, warm: 0.6, t,
            grips: [0.22 + 0.3 * sq, 0.25 + 0.32 * sq, 0.28 + 0.32 * sq, 0.3 + 0.3 * sq], spread: 0.04 - 0.06 * sq, press: 0.5 * sq, veins: 0.4 * sq, tcurl: 0.4 + 0.3 * sq });
        glow(ctx, 520, 1140, 420, '#ffb070', 0.32 * cover + 0.18 * sq, 'screen');
    });
    // the warmth spreads from her hand
    csDrain(ctx, 0.7, { mask: m => { const R = lerp(10, 760, cover) + 160 * sq; const g = m.createRadialGradient(520, 1140, R * 0.5, 520, 1140, R + 200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.35, grade: 'rgba(60,40,30,0.1)', vig: 0.85 } });
