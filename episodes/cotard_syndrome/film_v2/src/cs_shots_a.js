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
// ---------------------------------------------------------------- the reflection of a pose (V2)
// A mirror turns her toward herself: yaw and gaze flip about the line between her and the glass, roll flips, the
// screen-left/right channels swap (her left brow is the reflection's right).
function mirrorEx(ex, o = {}) {
    const r = Object.assign({}, ex);
    r.yaw = (o.y0 ?? -0.2) - ((ex.yaw || 0) - (o.yr ?? 0.48)) * 0.8;
    r.roll = -(ex.roll || 0); r.lookX = (o.l0 ?? -0.25) - ((ex.lookX || 0) - (o.lr ?? 0.35));
    r.headDx = -(ex.headDx || 0) * 0.5; r.twist = -(ex.twist || 0);
    for (const c of ['browUp', 'browIn', 'browDown', 'lid', 'squint', 'wide', 'smile', 'sad']) { const a = ex[c + 'L'], b = ex[c + 'R']; r[c + 'L'] = b; r[c + 'R'] = a; }
    r.hairLag = -(ex.hairLag || 0);
    return r;
}
// ---------------------------------------------------------------- S01: the mirror (warm); the reflection is late
// (a named function: the last shot draws it again at t - 62.5, so the end flows into frame 0. Before 0 the reflection
// is in step with her and she smiles at it; from 0 it falls a quarter second behind, skips her blink, keeps smiling
// after she stops, and on the knock at 1.178 tilts its head on its own and looks at us.)
const HOOK_E = csActor([
    [-1.70, { yaw: 0.50, pitch: 0.02, roll: 0.04, lookX: 0.35, lookY: 0.02, smile: 0.52, cheek: 0.35, lidLow: 0.3, browUp: 0.06 }],
    [-0.85, { roll: 0.07, yaw: 0.53, smile: 0.5 }, 'io'],
    [0.00, { yaw: 0.48, pitch: 0.03, roll: 0.0, smile: 0.22, cheek: 0.05, lidLow: 0.05, browUp: 0 }, 'io'],
    [0.28, { roll: 0.0, yaw: 0.48 }],
    [0.62, { roll: 0.075, yaw: 0.55, pitch: 0.0 }, 'io'],                   // a small tilt: looking herself over
    [0.73, { pitch: 0.0, smile: 0.22 }],
    [1.02, { pitch: -0.045, smile: 0.32, cheek: 0.15, roll: 0.05 }, 'io'],   // chin up, a little pleased
    [1.20, { smile: 0.3, browIn: 0, browUp: 0, wide: 0, headDx: 0, cheek: 0.1 }],
    [1.40, { smile: 0.0, cheek: 0, browIn: 0.5, browUp: 0.32, wide: 0.4, headDx: 12, pitch: 0.02, yaw: 0.52, roll: 0.0, press: 0.2 }, 's'],
    [1.79, { browIn: 0.58, browUp: 0.36, wide: 0.3, headDx: 16 }],
], { blinks: [[-0.95, 0.17], [0.90, 0.15], [1.64, 0.40]], breath: { rate: 15, seed: 3 }, seed: 11, drift: 0.008 });
function hookRefl(t) {
    const lag = 0.25 * smooth(span(t, 0, 0.35)), ex = mirrorEx(HOOK_E(t - lag));
    if (t > 0.3) ex.blink = 0;                                   // it does not blink with her
    const tw = smooth(span(t, 1.178, 1.27)), dr = smooth(span(t, 1.18, 1.79));
    ex.roll += -0.11 * tw; ex.yaw += 0.07 * tw; ex.lookX = lerp(ex.lookX, 0.05, tw); ex.lookY = lerp(ex.lookY || 0, -0.02, tw);   // ...and looks at us
    if (t > 1.2) { ex.smile = lerp(0.3, 0.12, dr); ex.browIn = 0; ex.browUp = 0; ex.wide = 0; ex.press = 0; ex.cheek = 0.1 * (1 - dr); }   // still smiling after she stops
    ex.ghost = dr * 0.3; ex.pallor = dr * 0.35; ex.wet = 0;
    return ex;
}
function S01_FN(ctx, u, t) {
    const cam = { x: lerp(-10, 10, u / BAR), y: lerp(0, -20, u / BAR), z: lerp(1.0, 1.07, easeInOut(u / BAR, 2)) };
    const drift = smooth(span(t, 1.18, 1.79));   // the reflection starts to drain after its twitch
    layer(ctx, cam, 0.9, () => { bedroomWall(ctx, t); });
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: drift * 0.25 });
        const rx = hookRefl(t);
        mirElise(ctx, t, rx, { breath: 1 - drift });
        mirFrameAndGlass(ctx, t, { cold: drift * 0.2, frost: 0 });
        vanityProps(ctx, t);
    });
    layer(ctx, cam, 1.12, () => {
        // Elise herself, foreground left, turned toward the mirror
        const ex = HOOK_E(t);
        csFig(ctx, 250, 1000, 1.55, ELISE, ex, CS_LT.sun, t, { outfit: 'knit', twist: 0.45 });
    });
    // sun shafts across the frame from the right
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16, col: '#ffd9a0' }, { x0: 1250, y0: 520, x1: 300, y1: 1300, w0: 60, w1: 200, a: 0.12, col: '#ffe2b4', ph: 2 }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 70, a: 0.45, seed: 3 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 300, 0, 1400, [[0, 'rgba(255,190,110,0.55)'], [0.5, 'rgba(255,170,100,0.15)'], [1, 'rgba(30,20,60,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, W + 40, 260, 520, '#ffd8a0', 0.35, 'screen');
}
const S01_POST = { bloom: 0.32, grade: 'rgba(60,40,30,0.12)', vig: 0.7 };
shot(0, bt(1), S01_FN, { post: S01_POST });
// ---------------------------------------------------------------- S02a: blink-cut: the reflection opens its eyes as the ghost
const HOOK_CUT = 2.521;                       // the lead note under "believed": cut to the two-shot
const GHOST = csActor([
    [1.79, { yaw: -0.12, pitch: 0.03, roll: 0.0, lookX: -0.08, lookY: 0.04, hollow: 0.35, sad: 0.12, browIn: 0.1, jaw: 0 }],
    [2.239, { roll: 0.0 }],
    [2.70, { roll: 0.07, yaw: -0.07, lookX: 0.0, lookY: 0.0, jaw: 0.06 }, 'io'],   // the head tips, the eyes settle on us
    [3.60, { roll: 0.10, yaw: -0.05 }, 'io'],
], { lag: 0.4, drift: 0.004, breath: { rate: 6, amp: 0.15 }, seed: 21 });
const ghostEx = t => E(GHOST(t), { ghost: 1, pallor: 1, blink: 0.97 * (1 - easeInOut(span(t, 1.80, 2.22), 2)), pupil: -0.35, wet: 0.3 });
shot(bt(1), HOOK_CUT, (ctx, u, t) => {
    const k = u / BAR, cam = { x: 20, y: lerp(-40, -70, k), z: lerp(1.5, 1.66, easeOut(k, 2)) };
    layer(ctx, cam, 0.95, () => { bedroomWall(ctx, t, { cold: 1 }); });
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: 1 });
        mirElise(ctx, t, ghostEx(t), { breath: 0 });
        ctx.save(); csOval(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, MIR.cx - 160, MIR.cy - 260, 20, 600, [[0, 'rgba(120,170,220,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
        mirFrameAndGlass(ctx, t, { cold: 0.85, frost: 0.25 + 0.4 * k, sheen: 0.1 });
        vanityProps(ctx, t, { cold: 1 });
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 40, a: 0.25, col: '#cfe4f4', seed: 8, vy: 0.2 });
    csDrain(ctx, 0.75);
}, { post: { bloom: 0.22, grade: 'rgba(30,60,100,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- S02b: the two-shot: the glass breaks on "dead"; she startles, it does not
const DEAD_T = 3.10;                          // the onset of "dead" (measured from the narration), with the snare at 3.134
const IMP2 = [742, 600], CRACK2 = csCrackGeom(77, IMP2[0], IMP2[1], 560), SHARD2 = csShardsBox(91, 22, IMP2, [MIR.cx - MIR.rx - 20, MIR.cy - MIR.ry - 20, MIR.cx + MIR.rx + 20, MIR.cy + MIR.ry + 20]);
const STARTLE = csActor([
    [2.52, { yaw: 0.5, pitch: 0.04, roll: 0.0, lookX: 0.36, lookY: 0.02, browIn: 0.55, browUp: 0.3, squint: 0.18, wide: 0.0, headDx: 14, jaw: 0.05, press: 0.0, shoulders: 0 }],
    [2.92, { headDx: 24, yaw: 0.53, squint: 0.24, browIn: 0.65, jaw: 0.08 }, 'io'],            // she leans in to look closer
    [2.969, { shoulders: 0 }],
    [3.05, { shoulders: 0.12, squint: 0.05 }, 'o'],                                               // the first tick: a flinch
    [DEAD_T, { headDx: 24, pitch: 0.04, roll: 0.0, wide: 0.15, browUp: 0.3, oh: 0, jaw: 0.08, shoulders: 0.12, pupil: 0, flare: 0 }],
    [DEAD_T + 0.11, { headDx: -44, pitch: -0.11, roll: -0.07, yaw: 0.40, wide: 1, browUp: 1, browIn: 0.35, squint: 0, oh: 0.65, jaw: 0.42, shoulders: 0.55, pupil: 0.35, flare: 0.7, lidL: -0.1, lidR: -0.1 }, 's'],
    [DEAD_T + 0.30, { headDx: -36, pitch: -0.06, roll: -0.04 }, 'io'],                           // settles a little back
    [3.416, { headDx: -37 }],
    [3.47, { headDx: -48, pitch: -0.08, shoulders: 0.62 }, 'o'],                                    // the spread: a second recoil
    [3.60, { headDx: -45, pitch: -0.07, jaw: 0.34, oh: 0.5, trem: 0.6 }, 'io'],
], { blinks: [[2.97, 0.12, 0.5], [3.42, 0.1, 0.45]], breath: { rate: t => (t < DEAD_T ? 6 : 38), amp: t => (t < DEAD_T ? 0.2 : 0.9), seed: 9 }, seed: 31, drift: 0.006, lag: 1.3 });
shot(HOOK_CUT, bt(2), (ctx, u, t) => {
    const hit = pulse([DEAD_T, 3.416], t, 0.09), shake = hit * 12;
    const cam = { x: 40 + noise1(t * 40, 3) * shake, y: -30 + noise1(t * 40, 7) * shake, z: lerp(1.12, 1.18, span(t, HOOK_CUT, bt(2))) + 0.025 * hit };
    // the glass: a tick on the sax (2.969), the break on "dead", the spread on the second sax stab
    const cr = t < 2.969 ? 0 : t < DEAD_T ? 0.1 * smooth(span(t, 2.969, 3.03)) : t < 3.416 ? lerp(0.1, 0.78, easeOut(span(t, DEAD_T, DEAD_T + 0.09), 2)) : lerp(0.78, 1, easeOut(span(t, 3.416, 3.5), 2));
    const brk = t < DEAD_T ? 0 : 0.55 * easeOut(span(t, DEAD_T, DEAD_T + 0.08), 2) + 0.45 * easeOut(span(t, 3.416, 3.5), 2);
    layer(ctx, cam, 0.95, () => { bedroomWall(ctx, t, { cold: 1 }); });
    // the reflection world, drawn flat, then broken into shards
    const img = pooled('hook2', W, H), ix = img.getContext('2d');
    mirWorld(ix, t, { cold: 1 }); mirElise(ix, t, ghostEx(t), { breath: 0, dx: 70 });
    ix.save(); csOval(ix, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ix.clip(); ix.globalCompositeOperation = 'screen'; ix.fillStyle = rgr(ix, MIR.cx - 160, MIR.cy - 260, 20, 600, [[0, 'rgba(120,170,220,0.22)'], [1, 'rgba(0,0,0,0)']]); ix.fillRect(0, 0, W, H); ix.restore();
    layer(ctx, cam, 1.0, () => {
        ctx.save(); csOval(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ctx.clip();
        csShardDraw(ctx, img, SHARD2, IMP2, brk, { push: 16, rot: 0.035 });
        ctx.restore();
        mirFrameAndGlass(ctx, t, { cold: 0.85, frost: 0.55, crack: { segs: CRACK2, p: cr, w: 1.15 }, sheen: 0.1 });
        if (t >= DEAD_T) glow(ctx, IMP2[0], IMP2[1], 240 + 260 * hit, '#e8f4ff', 0.5 * hit, 'screen');
        vanityProps(ctx, t, { cold: 1 });
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 40, a: 0.25, col: '#cfe4f4', seed: 8, vy: 0.2 });
    csDrain(ctx, 0.75);
    // she is drawn after the drain: alive (warm), in a cold world
    layer(ctx, cam, 1.1, () => {
        const ex = STARTLE(t);
        csFig(ctx, 372, 990, 1.42, ELISE, E(ex, { pallor: 0.25 }), CS_LT.sun, t, { outfit: 'knit', twist: 0.42 });
    });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(90,130,180,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.24, grade: 'rgba(30,60,100,0.18)', vig: 0.88 } });
CS_FLASH.push([bt(1), 0.25, '230,240,255', 0.06], [DEAD_T + 0.005, 0.62, '235,245,255', 0.07], [3.416, 0.3, '235,245,255', 0.05], [bt(2), 0.6, '255,236,206', 0.12]);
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
// S03: the morning room. Still shaken from the mirror, she breathes out, looks to the window, then turns to her tea and
// reaches for it (the reach carries over the cut into S04)
const S03_E = csActor([
    [3.58, { yaw: 0.28, pitch: 0.09, roll: -0.02, lookX: 0.05, lookY: 0.25, browIn: 0.4, browUp: 0.18, press: 0.3, sad: 0.12 }],
    [4.12, { yaw: 0.36, pitch: 0.03, roll: 0.0, lookX: 0.4, lookY: -0.05, browIn: 0.2, browUp: 0.04, press: 0.12, sad: 0.05 }, 'io'],   // out of the window
    [4.50, { yaw: 0.36, lookX: 0.4 }],
    [4.90, { yaw: 0.5, pitch: 0.1, lookX: 0.6, lookY: 0.32, browIn: 0.08, smile: 0.1, press: 0 }, 'io'],                                  // to the cup
    [5.373, { yaw: 0.52, pitch: 0.11, lookY: 0.36, smile: 0.12 }],
], { blinks: [[3.66, 0.22], [4.52, 0.15]], sighs: [3.70], swallows: [4.28], breath: { rate: 13, seed: 4 }, seed: 13 });
const CUP3 = [1015, WIN.y + WIN.h + 64];
const REACH3 = [[3.58, { x: 760, y: 1880, g: 0.25, r: 2.7 }], [4.62, { x: 760, y: 1880, r: 2.7 }], [5.373, { x: 905, y: 1262, g: 0.14, r: 1.55 }, 'o']];
shot(bt(2), bt(3), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-30, 30, k), y: lerp(20, 10, k), z: lerp(1.06, 1.16, easeInOut(k, 2)) }, kb = pulse(bmTimes('kick'), t, 0.2);
    layer(ctx, cam, 0.85, () => roomWindowWall(ctx, t, { beat: kb }));
    layer(ctx, cam, 1.0, () => {
        csTeacup(ctx, CUP3[0], CUP3[1], 0.6, t, { flip: true });
        csPlant(ctx, 690, WIN.y + WIN.h + 50, 0.6, t, { n: 7, seed: 21 });
        const h = csTrack(REACH3, t);
        csFig(ctx, 360, 900, 1.0, ELISE, S03_E(t), CS_LT.sun, t, { outfit: 'knit', twist: 0.2, arms: [{ sd: 1, hand: { x: h.x, y: h.y, rot: h.r, grip: h.g, spread: 0.1 }, bend: 'down', Lu: 330, Lf: 250, flat: 0.35, split: false, layer: 'mid' }] });
    });
    csShafts(ctx, t, [{ x0: 1000, y0: 300, x1: 0, y1: 1500, w0: 120, w1: 420, a: 0.26, col: '#ffd59a' }, { x0: 1000, y0: 700, x1: 100, y1: 1800, w0: 80, w1: 260, a: 0.18, col: '#ffe2b4', ph: 1.3 }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 110, a: 0.6, seed: 13, lit: (x, y) => clamp(1 - Math.abs((y - 300) - (1000 - x) * 1.2) / 500) });
    // foreground: the quilt's edge and a soft leaf
    layer(ctx, cam, 1.35, () => { csSoft(ctx, 'fg3', 14, c => { c.fillStyle = '#c87a5a'; c.beginPath(); c.moveTo(-100, 1720); c.bezierCurveTo(300, 1660, 700, 1700, 1200, 1640); c.lineTo(1200, 2100); c.lineTo(-100, 2100); c.fill(); csPlant(c, -40, 1400, 1.3, t, { n: 4, seed: 4, noPot: true }); }); });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 200, 0, 1500, [[0, 'rgba(255,200,120,0.5)'], [1, 'rgba(40,20,50,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.4, grade: 'rgba(60,40,30,0.1)', vig: 0.65 } });
// ---------------------------------------------------------------- S04 + S05: the cup. One world, two cameras: the medium
// (her face and the reach) and the close-up on the hand above the cup (S05) are the same set, so the punch-in on the
// downbeat keeps every position.
const CUPW = { x: 968, y: 1428, s: 1.18 }, SILL4 = 1440;
// her hand: it slows as it nears the handle, hovers, creeps a centimetre, stops dead on the sax stab, then curls back,
// and (S05) drains, trembles and withdraws toward her face, turning palm-up
const HAND4 = csKeys([
    [5.373, { x: 650, y: 1428, g: 0.18, sp: 0.12, tr: 0, wr: 1.6 }],
    [5.92, { x: 748, y: 1334, g: 0.16, sp: 0.18, wr: 1.85 }, 'o'],
    [6.30, { x: 762, y: 1336, g: 0.14, sp: 0.22, tr: 0.15 }, 'io'],
    [6.551, { x: 762, y: 1336, tr: 0.15 }],
    [6.62, { x: 758, y: 1339, tr: 0.0, g: 0.16 }, 'o'],
    [7.164, { x: 748, y: 1346, g: 0.3, sp: 0.1, tr: 0.1, wr: 1.82 }, 'io'],
    [7.9, { x: 744, y: 1348, g: 0.36, tr: 0.35 }, 'io'],
    [8.30, { x: 740, y: 1352, g: 0.42, tr: 0.45, wr: 1.75 }, 'io'],
    [8.955, { x: 640, y: 1060, g: 0.28, tr: 0.3, wr: 0.4 }, 'i'],
]);
function cupWorld(ctx, t, o = {}) {
    const g = o.cold || 0;
    // the wall and the window behind the sill (right), the light from it
    csWallpaper(ctx, -400, -400, W + 800, H + 800, { wall: csMix(CS_ROOM.wall, '#8a96a2', g * 0.8), seed: 6 });
    csWindow(ctx, 640, -120, 520, 1300, t, { wind: 0.5, open: 0.5, sky0: csMix('#fff1d6', '#d6e4ee', g), sky1: csMix('#ffd8a0', '#9fb6c8', g), sky2: csMix('#a9c8e0', '#6a8aa0', g), tree: csMix('#8aa070', '#7a8a8a', g) });
    ctx.fillStyle = lgr(ctx, W, 0, 0, 0, [[0, csA(csMix('#ffc890', '#a8c4dc', g), 0.22)], [1, 'rgba(30,18,14,0.45)']]); ctx.fillRect(-400, -400, W + 800, H + 800);
    // the sill: a deep painted ledge (top face + front edge) from mid-frame to the right
    const x0 = 560;
    ctx.fillStyle = lgr(ctx, 0, SILL4 - 70, 0, SILL4 + 10, [[0, csMix('#efe2d0', '#b8c2cc', g * 0.7)], [1, csMix('#fbf2e6', '#c8d0d8', g * 0.7)]]);
    ctx.beginPath(); ctx.moveTo(x0 + 40, SILL4 - 70); ctx.lineTo(W + 400, SILL4 - 70); ctx.lineTo(W + 400, SILL4 + 10); ctx.lineTo(x0, SILL4 + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lgr(ctx, 0, SILL4 + 10, 0, SILL4 + 90, [[0, csMix('#d8c6ae', '#9aa4ae', g * 0.7)], [1, csMix('#b49c80', '#7c8690', g * 0.7)]]); ctx.fillRect(x0, SILL4 + 10, W + 400, 80);
    ctx.fillStyle = lgr(ctx, 0, SILL4 + 90, 0, H + 200, [[0, csMix('#7a5a46', '#4a525c', g * 0.7)], [1, '#2a1c16']]); ctx.fillRect(x0, SILL4 + 90, W + 400, H);
    ctx.strokeStyle = csA(CS_INK, 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 40, SILL4 - 70); ctx.lineTo(W + 400, SILL4 - 70); ctx.moveTo(x0, SILL4 + 10); ctx.lineTo(W + 400, SILL4 + 10); ctx.moveTo(x0, SILL4 + 90); ctx.lineTo(W + 400, SILL4 + 90); ctx.moveTo(x0, SILL4 + 10); ctx.lineTo(x0 + 40, SILL4 - 70); ctx.moveTo(x0, SILL4 + 10); ctx.lineTo(x0, H + 200); ctx.stroke();
    // the window's light on the ledge
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; ctx.fillStyle = `rgba(255,214,150,${0.35 * (1 - g)})`; ctx.beginPath(); ctx.moveTo(760, SILL4 - 66); ctx.lineTo(1100, SILL4 - 66); ctx.lineTo(1100, SILL4 + 6); ctx.lineTo(700, SILL4 + 6); ctx.fill(); ctx.restore();
    csPlant(ctx, 1080, SILL4 - 30, 0.95, t, { n: 8, seed: 31, droop: o.droop || 0, cold: g });
    // a folded book under the cup's saucer
    ctx.save(); ctx.translate(CUPW.x - 20, CUPW.y + 8); ctx.rotate(-0.04); ctx.fillStyle = csMix('#8a4a3a', '#5a6470', g * 0.7); ctx.beginPath(); ctx.roundRect(-170, -14, 330, 26, 4); ctx.fill(); ctx.fillStyle = csMix('#f4ead8', '#c8ccd2', g * 0.7); ctx.fillRect(-164, -12, 318, 8); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 2.5; ctx.strokeRect(-170, -14, 330, 26); ctx.restore();
    csTeacup(ctx, CUPW.x, CUPW.y - 8, CUPW.s, t, { flip: true, steam: o.steam ?? 1, bend: o.bend || 0, cold: g * 0.8 });
}
// the warmth of the cup on her skin: a soft glow that leaves as the drain passes
const S04_E = csActor([
    [5.373, { yaw: 0.55, pitch: 0.14, roll: 0.02, lookX: 0.55, lookY: 0.55, smile: 0.12, browIn: 0.05 }],
    [5.92, { smile: 0.04, browIn: 0.28, browUp: 0.08, pitch: 0.15 }, 'io'],              // something is off
    [6.30, { browIn: 0.34, browUp: 0.16, wide: 0.15, squint: 0, jaw: 0.04 }, 'io'],     // she freezes
    [6.551, { wide: 0.15, lidLow: 0 }],
    [6.75, { wide: 0.35, browUp: 0.3, jaw: 0.07, pupil: 0.25 }, 's'],                    // the cold passes over her
    [7.164, { lookX: 0.42, lookY: 0.48, browIn: 0.45, sad: 0.1, wide: 0.22, pupil: 0.2, yaw: 0.52 }, 'io'],
], { blinks: [[5.55, 0.15], [6.95, 0.2, 0.6]], swallows: [6.36], breath: { rate: t => (t < 6.3 ? 13 : 6), amp: t => (t < 6.3 ? 1 : 0.25), seed: 5 }, seed: 14 });
function cupFigure(ctx, t, ghost, hex) {
    const h = csTrack(HAND4, t), g = ghost;
    return csFig(ctx, 232, 760, 1.0, ELISE, E(S04_E(t), { ghost: g * 0.7, pallor: g * 0.8 }), g > 0.5 ? CS_LT.coldL : CS_LT.sunL, t, { outfit: 'knit', twist: 0.42,
        arms: [{ sd: 1, hand: E({ x: h.x, y: h.y, rot: h.wr, grip: h.g, spread: h.sp, trem: h.tr, t, ghost: g, warm: 0.5 * (1 - g) }, hex || {}), bend: 'down', Lu: 380, Lf: 290, flat: 0.3, ghost: g, split: false, layer: 'mid' }] });
}
shot(bt(3), bt(4), (ctx, u, t) => {
    const k = u / BAR, push = easeInOut(span(t, bt(3, 2), bt(4)), 2), cam = { x: lerp(0, 90, push), y: lerp(10, 120, push), z: lerp(1.0, 1.16, push) };
    const shade = smooth(span(t, 6.55, 6.8)) * (1 - smooth(span(t, 6.9, 7.16)) * 0.6);   // a cold band passes over the sill on the sax stab
    layer(ctx, cam, 1.0, () => {
        cupWorld(ctx, t, { cold: shade * 0.25, steam: 1 - 0.3 * shade, bend: 40 * shade });
        csContact(ctx, CUPW.x + 10, CUPW.y + 20, 180, 22, 0.25);
        cupFigure(ctx, t, shade * 0.2);
    });
    if (shade > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(150,175,205,${0.55 * shade})`; ctx.beginPath(); const x = lerp(1300, -300, span(t, 6.5, 7.16)); ctx.moveTo(x, 0); ctx.lineTo(x + 500, 0); ctx.lineTo(x + 200, H); ctx.lineTo(x - 300, H); ctx.fill(); ctx.restore(); }
    csShafts(ctx, t, [{ x0: 1150, y0: 100, x1: 200, y1: 1300, w0: 140, w1: 380, a: 0.2 * (1 - shade * 0.5), col: '#ffdcaa' }]);
    csDust(ctx, t, { x: 0, y: 100, w: W, h: 1600, n: 70, a: 0.5, seed: 17, lit: (x, y) => clamp(1 - Math.abs((y - 100) - (1150 - x) * 1.2) / 500) });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 0, 0, H, [[0, 'rgba(255,200,120,0.45)'], [1, 'rgba(40,20,60,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.4, grade: 'rgba(60,40,30,0.1)', vig: 0.7 } });
// S05: the drain. Close on the hand above the cup: the cold comes in from the window; the steam leans away from her hand
// and stops; her skin greys; the fingers tremble and curl; she draws the hand back toward her face, turning it palm-up
shot(bt(4), bt(5), (ctx, u, t) => {
    const k = u / BAR, dr = easeInOut(span(t, bt(4, 2), bt(5) - 0.4), 2), wd = easeInOut(span(t, 8.3, bt(5)), 2);
    const cam = { x: lerp(290, 272, k) - 120 * wd, y: lerp(372, 360, k) - 160 * wd, z: lerp(2.3, 2.42, k) };
    layer(ctx, cam, 1.0, () => {
        cupWorld(ctx, t, { cold: dr * 0.6, steam: 1 - smooth(span(t, 7.7, 8.4)), bend: 70 + 50 * dr, droop: dr * 0.6 });
        csContact(ctx, CUPW.x + 10, CUPW.y + 20, 180, 22, 0.25);
        // the hand's shadow on the ledge (it hovers: soft, offset away from the window)
        const h = csTrack(HAND4, t); csContact(ctx, h.x + 30, SILL4 - 40, 90, 16, 0.22 * (1 - wd), 0, 14);
        cupFigure(ctx, t, dr * 0.75, { turn: 0.0 });
    });
    csShafts(ctx, t, [{ x0: 1150, y0: 100, x1: 100, y1: 1400, w0: 150, w1: 420, a: 0.24 * (1 - dr), col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: 1700, n: 80, a: 0.55 * (1 - dr * 0.6), seed: 17 });
    // the drain travels from the window (right) across the frame
    const R = Math.max(2, lerp(-100, 2600, dr));
    csDrain(ctx, 0.95, { mask: m => { const g = m.createRadialGradient(W + 200, 300, Math.max(0, R - 600), W + 200, 300, R); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: t => 0.38 * (1 - smooth(span(t, 7.6, 8.9))) + 0.12, grade: 'rgba(50,50,60,0.12)', vig: 0.78 } });
// S06: she holds the hand up in front of her and examines it: the fingers flex one at a time, she rolls it over to the
// palm; it does not feel like hers
const EXAM = csKeys([
    [8.955, { x: 820, y: 1640, rot: -0.35, g: 0.3, tn: 0, tr: 0.25, gi: 0, gm: 0, gr: 0, gl: 0 }],
    [9.42, { x: 760, y: 1320, rot: -0.22, g: 0.12 }, 'o'],
    [9.55, { gi: 0.55 }, 'io'], [9.68, { gm: 0.55, gi: 0.1 }, 'io'], [9.81, { gr: 0.6, gm: 0.1 }, 'io'], [9.94, { gl: 0.62, gr: 0.12 }, 'io'], [10.06, { gl: 0.12 }, 'io'],
    [10.0, { tn: 0, rot: -0.22, x: 760 }], [10.42, { tn: 1, rot: -0.12, x: 772, y: 1308 }, 'io'],
    [10.746, { g: 0.3, tr: 0.45, y: 1310 }, 'io'],
]);
const S06_E = csActor([
    [8.955, { yaw: 0.14, pitch: 0.06, roll: 0.0, lookX: 0.25, lookY: 0.75, browIn: 0.3, browUp: 0.1 }],
    [9.42, { pitch: 0.1, lookX: 0.4, lookY: 0.62, browIn: 0.42, browUp: 0.26, squint: 0.12, jaw: 0.04 }, 'io'],
    [9.94, { roll: 0.05, browIn: 0.5, browUp: 0.36, squint: 0.05, jaw: 0.07 }, 'io'],
    [10.42, { roll: 0.08, yaw: 0.18, lookX: 0.44, lookY: 0.6, browIn: 0.55, browUp: 0.45, sad: 0.2, wet: 0.5, press: 0.15 }, 'io'],
    [10.746, { sad: 0.28, wet: 0.6 }],
], { blinks: [[9.2, 0.18], [10.5, 0.26]], swallows: [10.1], breath: { rate: 8, amp: 0.5, seed: 6 }, seed: 16, gaze: { amp: 0.025, rate: 2.2, seed: 6 } });
shot(bt(5), bt(6), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 10, y: lerp(-10, 50, easeInOut(k, 2)), z: lerp(1.04, 1.12, k) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#3a4450'], [0.7, '#8a9aa8'], [1, '#c8d6e2']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 400, y: 100, w: 800, h: 1400, n: 14, r: 70, cols: ['#d8e6f0', '#b8cadc'], a: 0.22, seed: 4 }); });
    layer(ctx, cam, 1.0, () => {
        const h = csTrack(EXAM, t), gh = lerp(0.55, 0.85, k);
        csFig(ctx, 470, 760, 2.0, ELISE, E(S06_E(t), { pallor: 0.8, ghost: 0.55, hollow: 0.2 }), CS_LT.coldL, t, { outfit: 'knit', twist: 0.1,
            arms: [{ sd: 1, hand: { x: h.x, y: h.y, rot: h.rot, grips: [h.g + h.gi, h.g + h.gm, h.g + h.gr, h.g + h.gl], spread: 0.18, trem: h.tr, t, turn: h.tn, ghost: gh, veins: 0.4 }, bend: 'out', ghost: 0.55 }] });
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 40, a: 0.25, col: '#d8e8f4', seed: 23, vy: 0.15 });
    csDrain(ctx, 0.6);
}, { post: { bloom: 0.16, grade: 'rgba(30,60,100,0.2)', vig: 0.85 } });
// ---------------------------------------------------------------- HOLLOW (bars 6-9; the bass rests in 6-7)
// her lap from her own eyes: the sweater's ribbed hem across the bottom (near her), the dusty-rose wool blanket over her
// knees running away from her to the top of the frame
function lapPOV(ctx, t, g) {
    ctx.fillStyle = csMix('#b88a84', '#7c8892', g); ctx.fillRect(-300, -300, W + 600, H + 600);
    // the check, converging slightly toward the far edge (the knees)
    ctx.strokeStyle = csA(csMix('#e8c4b8', '#b0bcc6', g), 0.35); ctx.lineWidth = 6; for (let x = -600; x < W + 600; x += 110) { ctx.beginPath(); ctx.moveTo(540 + (x - 540) * 0.72, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
    ctx.strokeStyle = csA(csMix('#7a4a48', '#4a5460', g), 0.3); ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = -300 + Math.pow(i / 25, 1.15) * (H + 600); ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y + 20); ctx.stroke(); }
    // the knees: two soft rises under the wool at the top; folds between them
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; for (const kx of [300, 790]) { ctx.fillStyle = rgr(ctx, kx, 120, 40, 420, [[0, 'rgba(255,240,230,0.5)'], [1, 'rgba(255,240,230,0)']]); ctx.fillRect(-300, -300, W + 600, 900); } ctx.restore();
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(40,20,30,0.16)'; ctx.lineWidth = 46 - i * 5; ctx.beginPath(); ctx.moveTo(545 + (i - 2) * 30, -300); ctx.bezierCurveTo(520 + (i - 2) * 60, 500, 560 + (i - 2) * 110, 1100, 540 + (i - 2) * 190, H + 300); ctx.stroke(); }
    // the sweater hem across the bottom (closest to her eyes)
    ctx.fillStyle = csMix('#e9dcc4', '#c4ccd4', g); ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1730); ctx.bezierCurveTo(300, 1680, 760, 1690, W + 300, 1740); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = csA(csMix('#a8967a', '#8a949e', g), 0.5); ctx.lineWidth = 3; for (let x = -300; x < W + 300; x += 18) { ctx.beginPath(); ctx.moveTo(x, 1700); ctx.lineTo(x + 2, 1820); ctx.stroke(); }
}
// S07: her hands in her lap, seen from her own eyes. The fingers curl one at a time and tremble, each hand on its own
// clock; then they fade from the fingertips back toward the wrists
const S07_F = (t, t0) => [0, 1, 2, 3].map(i => { const a = t0 + i * 0.13; return 0.78 * easeInOut(span(t, a, a + 0.22), 2) * (1 - easeInOut(span(t, a + 0.55, a + 0.95), 2)); });
shot(bt(6), bt(7), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(40, 0, easeOut(k, 2)), z: lerp(1.08, 1.0, easeOut(k, 2)) }, fade = easeInOut(span(t, 11.75, bt(7) - 0.05), 2);
    layer(ctx, cam, 1.0, () => lapPOV(ctx, t, 0.85));
    // both arms into an offscreen layer (so they can fade as one thing); the forearms run in from the bottom edge
    const off = pooled('s07', W, H), ox = off.getContext('2d');
    layer(ox, cam, 1.0, () => {
        const fR = S07_F(t, 11.08).reverse(), fL = S07_F(t, 11.3), tilt = 0.03 * Math.sin(t * 1.3);
        const base = { outfit: 'knit', skin: ELISE.skin, ghost: 0.7, lx: 0.3, t, s: 2.35, Lu: 260, Lf: 420, flat: 0, rU: [52, 50], rF: [50, 42] };
        // shadows of the hands on the wool
        csContact(ox, 740, 820, 150, 70, 0.3, -0.2, 22); csContact(ox, 360, 880, 150, 70, 0.3, 0.2, 22);
        csArm(ox, E({}, base, { sh: [1060, 2700], hand: { x: 735, y: 800, rot: -0.2 + tilt, s: 2.35, grips: fR.map(v => v + 0.06), spread: 0.25, trem: 0.55, t, ghost: 0.7, veins: 0.4 } }));
        csArm(ox, E({}, base, { sh: [40, 2700], hand: { x: 350, y: 860, rot: 0.22 - tilt, s: 2.3, grips: fL.map(v => v + 0.06), spread: 0.2, trem: 0.45, t: t + 3, mirror: true, ghost: 0.7, veins: 0.4 } }));
    });
    // the fade: an eraser front moving from the fingertips (top) back toward the wrists
    if (fade > 0) { const y0 = lerp(380, 1500, fade); ox.globalCompositeOperation = 'destination-out'; ox.fillStyle = lgr(ox, 0, y0 - 260, 0, y0 + 160, [[0, 'rgba(0,0,0,0.82)'], [1, 'rgba(0,0,0,0)']]); ox.fillRect(0, 0, W, H); ox.globalCompositeOperation = 'source-over'; }
    ctx.drawImage(off, 0, 0);
    if (fade > 0) { const y0 = lerp(380, 1500, fade), pts = [], r = rngFrom(707); for (let j = 0; j < 90; j++) pts.push([200 + r() * 700, y0 - 120 + r() * 160]);
        csMotes(ctx, pts, (t * 0.9) % 1, { lift: 220, a: 0.7 * Math.min(1, fade * 4), seed: 71, size: 2.6 }); }
    // a cold glare from above
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 700, 300, 20, 1200, [[0, 'rgba(170,200,230,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    csDrain(ctx, 0.55);
}, { post: { bloom: 0.15, grade: 'rgba(30,60,100,0.2)', vig: 0.9 } });
// S08: her hand on her chest, feeling for a heartbeat; the engraving shows through: the organs, then not
const ORG_T = [bt(7, 4), bt(7, 7), bt(7, 10), bt(7, 13), bt(8, 0)];   // the organs leave one by one
const S08_E = csActor([
    [12.537, { yaw: 0.06, pitch: 0.14, roll: 0.0, lookX: 0.05, lookY: 0.72, browIn: 0.45, browUp: 0.4, press: 0.2, tense: 0.2 }],
    [13.05, { pitch: 0.18, browIn: 0.6, browUp: 0.55, tense: 0.4, press: 0.35, wide: 0.15 }, 'io'],      // nothing there
    [13.55, { roll: -0.04, lookY: 0.8, sad: 0.2, chin: 0.25, browIn: 0.7, browUp: 0.62 }, 'io'],
    [14.0, { pitch: 0.22, roll: -0.05, lookY: 0.86, sad: 0.32, chin: 0.35, tense: 0.5, wet: 0.45 }, 'io'],
    [14.328, { pitch: 0.24 }],
], { blinks: [[12.8, 0.16], [13.62, 0.42]], swallows: [13.3], breath: { rate: 32, amp: 0.8, seed: 8 }, seed: 18, gaze: { amp: 0.03, rate: 2.5, seed: 9 } });
shot(bt(7), bt(8), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(-40, 40, k), z: lerp(1.0, 1.1, easeInOut(k, 2)) }, xr = smooth(span(t, bt(7, 1), bt(7, 4)));
    const gone = ORG_T.map(tt => 1 - smooth(span(t, tt, tt + 0.35)));
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#1c2430'], [1, '#0c1018']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        // the hand rises to the sternum, settles, presses (the fingertips whiten), spreads a little, presses again
        const ex = S08_E(t), lift = easeOut(span(t, bt(7), bt(7) + 0.42), 2.5), pr = 0.25 + 0.5 * smooth(span(t, 12.95, 13.2)) - 0.2 * smooth(span(t, 13.7, 13.9)) + 0.3 * smooth(span(t, 13.95, 14.2));
        const by = (ex.breathK || 0) * 7, hx = lerp(560, 600, lift), hy = lerp(1560, 1082, lift) + by;
        const o = { outfit: 'knit', arms: [{ sd: -1, defer: true, split: false, ghost: 0.85, hand: { x: hx, y: hy, rot: lerp(0.5, 0.95, lift), s: 1.42, grips: [0.12 + 0.08 * pr, 0.1 + 0.06 * pr, 0.12 + 0.06 * pr, 0.18], spread: 0.05 + 0.08 * smooth(span(t, 13.3, 13.7)), press: pr, ghost: 0.85, t, trem: 0.2 } }] };
        csFig(ctx, 540, 520, 1.5, ELISE, E(ex, { ghost: 0.85, pallor: 1, hollow: 0.25 }), CS_LT.coldL, t, o);
        // the engraving over her chest (screen blend), organs dotted
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        csRibcage(ctx, 540, 836, 1.25, { a: xr * 0.95, col: '#bfe6ff', organs: { lungL: gone[1], lungR: gone[2], heart: gone[0], liver: gone[3], stomach: gone[4] }, beat: 0 });
        ctx.restore();
        // the organs leave as cold motes
        for (let i = 0; i < 5; i++) { const pts = []; const r = rngFrom(40 + i), c = [[575, 1080], [400, 1050], [690, 1050], [430, 1300], [680, 1310]][i]; for (let j = 0; j < 40; j++) pts.push([c[0] + (r() - 0.5) * 180, c[1] + (r() - 0.5) * 160]);
            csMotes(ctx, pts, span(t, ORG_T[i], ORG_T[i] + 1.2), { lift: 300, a: 0.9, seed: 9 + i, size: 3 }); }
        // the hand on top: its shadow on the knit first (contact), then the forearm and hand
        csContact(ctx, hx + 30, hy + 40, 120, 90, 0.35 * lift, 0.9, 14);
        for (const a of o.deferred || []) csArm(ctx, a);
    });
}, { post: { bloom: 0.45, grade: 'rgba(30,60,110,0.22)', vig: 0.9 } });
// S09: the empty vessel: her silhouette, the ribcage alone, light leaving through the outline
shot(bt(8), bt(9), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(60, -20, k), z: lerp(1.25, 1.05, easeOut(k, 2)) };
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = rgr(ctx, 540, 900, 50, 1300, [[0, '#18263a'], [1, '#04060c']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        // the silhouette (head + bust) as dark glass with a thin cold rim; it barely breathes
        const sil = pooled('sil', W, H), sx = sil.getContext('2d'), bk = 0.5 + 0.5 * Math.sin(t * 1.1);
        csFig(sx, 540, 520, 1.5, ELISE, { yaw: 0.0, pitch: 0.05 + 0.02 * smooth(span(t, 15, 16)), blink: 1, ghost: 1, breathK: bk * 0.3 }, CS_LT.cold, t, { outfit: 'knit' });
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
// S10: her face, close: numb. Heavy lids, a gaze that does not land, one slow blink, a swallow; at the stop (17.015) the
// motes and her half-closed eyes freeze in the air
const S10_E = csActor([
    [16.119, { yaw: 0.16, pitch: 0.04, roll: 0.01, lookX: 0.02, lookY: 0.06, lidL: 0.22, lidR: 0.18, lidLow: 0.15, sad: 0.08, pupil: -0.25 }],
    [16.6, { yaw: 0.12, lookX: -0.03, roll: 0.025 }, 'io'],
    [17.015, { yaw: 0.11, lidL: 0.28, lidR: 0.25 }, 'io'],
], { blinks: [[16.42, 0.5, 1], [16.92, 0.3, 0.6]], swallows: [16.75], breath: { rate: 7, amp: 0.3, seed: 12 }, seed: 19, drift: 0.004 });
shot(bt(9), bt(10), (ctx, u, t) => {
    const st = BM.stops[0].t0, frozen = t >= st, tt = frozen ? st : t, k = (t - bt(9)) / BAR;
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, easeInOut(k, 2)) + (frozen ? 0.05 * easeOut(span(t, st, st + 0.25), 3) : 0) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#2a323e'], [0.7, '#6c7c8c'], [1, '#a8bccc']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, tt, { x: 500, y: 100, w: 700, h: 1500, n: 12, r: 80, cols: ['#d8e6f0', '#b8cadc'], a: 0.2, seed: 8 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 560, 900, 3.0, ELISE, E(S10_E(tt), { ghost: 1, pallor: 1, hollow: 0.25 }), CS_LT.coldL, tt, { outfit: 'knit' });
    });
    csDust(ctx, tt, { x: 0, y: 0, w: W, h: H, n: 90, a: 0.5, col: '#e4f0fa', seed: 31, vy: 0.4, size: 3 });
    if (frozen) { csDrain(ctx, 0.75); const f = easeOut(span(t, st, st + 0.12), 2); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(120,130,150,${0.45 * f})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    else csDrain(ctx, 0.5);
}, { post: { bloom: 0.25, grade: 'rgba(30,60,100,0.2)', vig: 0.95 } });
