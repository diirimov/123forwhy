// ============================================================================
// THE MAD HATTERS · opening (0 – 7.273 s). Narration (bm_george, 0.10 – 3.43 s):
//   "In the 1800s, hat makers were slowly going mad."  ("mad" ~2.74 s = bar 2 beat 3)
//  A1 0 – 1.818      ECU, night workshop. The poisoned hatter (stage 3) stares down at the teacup he can barely
//                    hold; lamp key from below left, moonlight rim from the window. His left lid twitches on the
//                    claps (0.45, 1.36), the moustache trembles, his breath is short. The cup's rim and steam blur in
//                    the foreground at the bottom of frame, rattling.
//  A2 1.818 – 3.636  ECU hands. The left hand holds the saucer, the right pinches the cup's handle; the fingers
//                    tremble each on its own, the cup clinks on the saucer on the watch ticks. On "mad" (2.727) a
//                    spasm jerks both hands and the tea slops over; he presses the hands together (2.9 - 3.15); on the
//                    clap (3.18) a second spasm: the handle slips from his fingers, the cup tips off the saucer and
//                    falls; the camera whips down after it (motion streaks).
//  A3 3.636 – 4.545  FLOOR, low angle. The cup hits the boards on the bar-3 downbeat and shatters; tea splashes,
//                    shards skitter and settle in the lamplight; his trembling hand hangs out of focus above; his
//                    boots. THE MAD HATTERS slams in.
//  A4 4.545 – 6.364  MEMORY (warm dissolve). Main Street, Danbury, golden afternoon: the crane descends from the
//                    smoking chimneys of the hat works to street level; townspeople cross, a carriage passes; the
//                    young, healthy hatter (top hat, a hatbox) walks to his shop and turns at the door.
// ============================================================================
'use strict';
const MH_LT_NIGHT = { x: -0.62, key: '#ffb870', amb: '#141026', rim: '#a9bcff', rimK: 0.9, k: 1 };
const MH_LT_DAY = { x: -0.7, key: '#ffe0b0', amb: '#3a2a24', rim: '#fff0d0', rimK: 0.75, k: 1 };
const MH_H3 = mhHatter(3), MH_H1 = mhHatter(1);
const MH_TICKS = MH_EV('watch');
// the hatter's poisoned state at night: tired, strained, short breath; lid twitches; lips tremble
function mhSickEx(t, o = {}) {
    const br = 0.5 + 0.5 * Math.sin(TAU * 1.6 * t);
    const ex = Object.assign({}, TT_EX.tired); ex.pallor = 0.35; ex.sweat = 0.5; ex.browIn = 0.55; ex.browUp = 0.3; ex.frown = 0.3; ex.press = 0.25;
    ex.breath = 0.25 * br; ex.shoulders = 0.06 * br; ex.flare = 0.15 * br; ex.lookY = 0.55; ex.lookX = -0.05;
    const tw = mhLidTwitch(t, 0.6, o.tw || [0.45, 1.36, 2.27], 1);
    ex.openL = clamp(0.62 - 0.55 * tw); ex.openR = 0.7; ex.browAsym = 0.25 + 0.3 * tw; ex.asym = 0.2 + 0.2 * tw;
    ex.lipTrem = 0.6 + 0.4 * Math.sin(t * 37) * Math.sin(t * 5.3); ex.spasm = 0.05 + 0.12 * tw;
    ex.jaw = 0.04 + 0.02 * br; ex.roll = 0.03 * Math.sin(t * 0.9); ex.yaw = 0.12; ex.pitch = 0.12;
    return ex;
}
// ---------------------------------------------------------------- A1 · ECU face (0 – 1.818)
shot(0, MH_B(2), (ctx, lt, t) => {
    const z = 1.0 + 0.05 * easeInOut(clamp(t / 1.8), 2), dr = { x: Math.sin(t * 0.8) * 6, y: Math.cos(t * 0.6) * 5 };
    const cam = { x: dr.x, y: dr.y, z, r: 0.01 * Math.sin(t * 0.5) };
    // the room behind, far out of focus: the window and the moon (right), the shelves of hats (left)
    soft(ctx, 'a1bg', 7, c => mhNightShop(c, t, { x: 140, y: -40, z: 1.25, r: 0 }, { lamp: false, bench: 2400 }));
    ctx.save(); ctx.fillStyle = 'rgba(8,6,16,0.25)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the face (stage 3), slightly to the left of centre, looking down at the cup
    layer(ctx, cam, 1, () => { ttFace(ctx, 520, 700, 2.25, MH_H3, mhSickEx(t), MH_LT_NIGHT, t); });
    // foreground: the cup's rim and the hands round it at the bottom edge, out of focus, rattling on the ticks
    const rat = MH_TICKS.reduce((a, tk) => a + (t >= tk && t < tk + 0.12 ? Math.exp(-(t - tk) / 0.03) : 0), 0);
    soft(ctx, 'a1fg', 4, c => layer(c, cam, 1.25, () => {
        const tr = mhTremor(t, 0.7, 0.4, 3);
        const LH = { x: 90 + tr.wristY * 2, y: 1990 + tr.wristY * 1.5, ang: -0.32 + tr.wrist, s: 2.4, flip: true, skin: MH_SKIN.hatterSick, curl: [0.12 + tr.fingers[0], 0.1 + tr.fingers[1], 0.08 + tr.fingers[2], 0.1 + tr.fingers[3]], tcurl: 0.1, tang: 0.9, spread: 0.1 };
        b5Hand(c, Object.assign({}, LH, { only: 'body' }));
        c.save(); c.translate(560 + tr.wristY * 2, 1740 + tr.wristY * 1.5); c.rotate(tr.wrist * 0.6 + rat * 0.02);
        mhSaucer(c, 0, 90, { s: 2.6 }); mhCup(c, 0 + rat * 4, 60 - rat * 3, { s: 2.6, tea: 0.8, slosh: tr.wrist * 3 + rat * 0.2, t, lx: -0.6 });
        c.restore();
        b5Hand(c, Object.assign({}, LH, { only: 'thumb' }));
    }));
    mhSteam(ctx, 560, 1530, t, 0.25, 4, 90, 380);
    bd2Light(ctx, '#3a3656', [{ x: 260, y: 1150, r: 1700, c: '#ffc070', k: 1.0, bloom: 0 }, { x: 980, y: 300, r: 900, c: '#a9bcff', k: 0.4 }, { x: 560, y: 1650, r: 500, c: '#ffd090', k: 0.35 }]);
    bd2Haze(ctx, 1300, 1920, '#ffb060', 0.06);
}, { post: { grade: 'rgba(40,40,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- A2 · ECU hands, the cup (1.818 – 3.636)
const A2 = { t0: MH_B(2), sp1: 2.727, sp2: 3.18, drop: 3.20, hit: MH_B(3) };
function mhSpasm(t, t0, k = 1) { const d = t - t0; return d < 0 ? 0 : k * (1 - Math.exp(-d / 0.02)) * Math.exp(-d / 0.16) * Math.cos(d * 38); }
shot(MH_B(2), MH_B(3), (ctx, lt, t) => {
    const s1 = mhSpasm(t, A2.sp1, 1), s2 = mhSpasm(t, A2.sp2, 0.8), press = smooth(span(t, 2.88, 3.0)) * (1 - smooth(span(t, 3.12, 3.2)));
    const trR = mhTremor(t, 1.0, 0.9 - 0.6 * press, 11), trL = mhTremor(t, 0.9, 0.6 - 0.4 * press, 23);
    // the fall: from 3.20 the cup leaves the saucer (tips left, falls); the camera follows down from 3.30 (whip)
    const fq = Math.max(0, t - A2.drop), fall = 0.5 * 3800 * fq * fq, whip = easeIn(span(t, 3.28, A2.hit), 2.2);
    const cam = { x: Math.sin(t * 0.9) * 5 - 40, y: whip * 1500 + Math.cos(t * 0.7) * 4 - 20, z: 1.16 + 0.03 * clamp((t - A2.t0) / 1.4), r: 0 };
    // background: the bench edge, his apron and knees, then the floor (all far out of focus), streaked by the whip
    soft(ctx, 'a2bg', 6, c => layer(c, cam, 0.9, () => {
        c.fillStyle = lg(c, 0, -400, 0, 3600, [[0, '#2a1a14'], [0.25, '#3a2416'], [0.45, '#1a100c'], [0.7, '#2a1a10'], [1, '#3a2414']]); c.fillRect(-600, -600, 2300, 4400);
        mhNightShop(c, t, { x: 0, y: -200, z: 1, r: 0 }, { lamp: false, bench: 600 });
        c.fillStyle = '#4e1820'; c.beginPath(); c.moveTo(-100, -100); c.lineTo(1200, -100); c.lineTo(1300, 1400); c.lineTo(-200, 1400); c.closePath(); c.fill();   // his waistcoat
        for (let k = 0; k < 4; k++) { c.fillStyle = '#c8a050'; ellipse(c, 560, 0 + k * 160, 14, 14); c.fill(); }
        c.fillStyle = '#d8d0c0'; c.fillRect(-600, -100, 420, 900); c.fillRect(1180, -100, 600, 900);   // shirt sleeves
        c.fillStyle = '#5a3820'; c.fillRect(-100, 700, 1300, 900); c.fillStyle = '#4a2c18'; c.fillRect(-600, 1300, 2300, 900);   // his apron
        mhFloorboards(c, -600, 2500, 2300, 1400, '#3a2414', 540);
    }));
    if (whip > 0.02) { ctx.save(); ctx.globalAlpha = 0.5 * whip; ctx.filter = `blur(${2 + whip * 6}px)`; ctx.drawImage(ctx.canvas, 0, -60 * whip); ctx.restore(); }
    layer(ctx, cam, 1, () => {
        // saucer in the left hand (palm up beneath it, the thumb over the rim)
        const sx = 460 + trL.wristY * 1.2 + s1 * 18 + s2 * 10, sy = 1080 + trL.wristY * 2 - s1 * 46 - s2 * 30, sr = trL.wrist * 0.8 - s1 * 0.06;
        b5Sleeve(ctx, -420, 1500, sx - 330, sy + 120, 120, 92, '#e8e0d0', '#f2ece0', 1);
        const LH = { x: sx - 310, y: sy + 96, ang: -0.18 + sr, s: 2.25, flip: true, skin: MH_SKIN.hatterSick, curl: trL.fingers.slice(0, 4).map((f, i) => 0.05 + i * 0.02 + f * 1.5), tcurl: 0.15 + trL.fingers[4], tang: 0.85, spread: 0.1, nails: true };
        b5Hand(ctx, Object.assign({}, LH, { only: 'body' }));
        // the cup: sits on the saucer, clinks on the ticks; jumps on the spasms; slips and falls
        const tk = MH_TICKS.reduce((a, q) => a + (t >= q && t < q + 0.1 ? Math.exp(-(t - q) / 0.025) : 0), 0);
        let cx = sx + 10 + trR.wristY * 0.8 + tk * 3, cy = sy - 18 - tk * 4 - Math.max(0, s1) * 20, cr = sr + tk * 0.03 + s1 * 0.18 + trR.wrist * 0.5;
        const tip = smooth(span(t, A2.drop - 0.04, A2.drop + 0.16));
        if (t > A2.drop - 0.04) { cx -= tip * 150 + fq * 260; cy += whip * 1500 * 0.92 + fall * 0.25 + tip * 40; cr -= tip * 0.9 + fq * 7; }
        mhSaucer(ctx, sx, sy, { s: 2.5, rot: sr, lx: -0.6 });
        b5Hand(ctx, Object.assign({}, LH, { only: 'thumb' }));
        // tea slopping out on the first spasm (drops on ballistic arcs)
        const d1 = t - A2.sp1; if (d1 > 0.02 && d1 < 0.6) { for (let k = 0; k < 12; k++) { const r = rngFrom(k + 90), vx = (r() - 0.3) * 500, vy = -300 - r() * 400, px = cx - 40 + vx * d1, py = cy - 220 + vy * d1 + 0.5 * 3000 * d1 * d1; ctx.fillStyle = 'rgba(90,40,14,0.9)'; ellipse(ctx, px, py, 7 + r() * 6, 9 + r() * 8); ctx.fill(); ctx.fillStyle = 'rgba(255,200,150,0.5)'; ellipse(ctx, px - 2, py - 3, 3, 3); ctx.fill(); }
            ctx.fillStyle = 'rgba(70,30,10,0.75)'; ellipse(ctx, sx + 120, sy - 4, 60 * clamp(d1 / 0.2), 10 * clamp(d1 / 0.2)); ctx.fill(); }
        mhCup(ctx, cx, cy, { s: 2.5, rot: cr, tea: 0.62 - 0.12 * smooth(span(t, A2.sp1, A2.sp1 + 0.2)), slosh: clamp(trR.wrist * 4 + s1 * 0.9 - tip * 0.6, -1, 1), t, lx: -0.6, steam: t < A2.drop ? 0.35 : 0 });
        // the right hand pinches the handle (thumb over, index under); it opens on the slip
        const open = smooth(span(t, A2.drop - 0.06, A2.drop + 0.12));
        const hcx = sx + 10 + 250, hcy = sy - 18 - 205;   // the top of the handle while the cup sits on the saucer
        const hx = hcx + 300 + trR.wristY * 1.5 + s1 * 24 + open * 70, hy = hcy + 120 + trR.wristY * 2.2 - s1 * 54 - s2 * 40 - open * 30;
        b5Sleeve(ctx, 1600, 900, hx + 250, hy + 10, 120, 92, '#e8e0d0', '#f2ece0', 1);
        b5Hand(ctx, { x: hx, y: hy, ang: Math.PI + trR.wrist * 1.2 - s1 * 0.2 - open * 0.3, s: 2.2, flip: false, skin: MH_SKIN.hatterSick,
            curl: [0.62, 0.58, 0.52, 0.45].map((c, i) => lerp(c, 0.08, open) + trR.fingers[i] * 1.8), tcurl: lerp(0.3, -0.05, open) + trR.fingers[4], tang: lerp(0.1, 0.55, open), spread: 0.04 + open * 0.3 });
    });
    bd2Light(ctx, '#3a3656', [{ x: 200, y: 1150 - whip * 1300, r: 1700, c: '#ffc070', k: 1.0 }, { x: 980, y: 200 - whip * 800, r: 900, c: '#a9bcff', k: 0.35 }]);
}, { post: { grade: 'rgba(40,40,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- A3 · the floor: the shatter (3.636 – 4.545)
shot(MH_B(3), 4.545, (ctx, lt, t) => {
    const cam = { x: Math.sin(t * 0.7) * 4, y: -10 * easeOut(clamp(lt / 0.9), 2), z: 1.0 + 0.03 * lt + 0.02 * Math.exp(-lt / 0.1), r: -0.02 };
    const imp = A2.hit, sk = shake(t, 10 * Math.exp(-(t - imp) / 0.08), 3);
    cam.x += sk.x; cam.y += sk.y;
    // back: the wall's wainscot and the bench legs, his chair and boots out of focus, the lamp's glow above
    soft(ctx, 'a3bg', 6, c => layer(c, cam, 0.6, () => {
        c.fillStyle = '#140c08'; c.fillRect(-600, -600, 2300, 2400); mhPanel(c, -600, 300, 2300, 600, '#2a1810');
        c.fillStyle = '#1a0e08'; c.fillRect(120, 200, 60, 760); c.fillRect(880, 200, 60, 760); c.fillStyle = '#2a1a10'; c.fillRect(-200, 120, 1500, 90);
        // his boots and trouser legs (planted, a heel tapping with the tremor)
        const tap = Math.max(0, Math.sin(t * 9)) * 8;
        for (const [bx, k] of [[640, 0], [800, 1]]) { c.fillStyle = '#2a201c'; c.fillRect(bx - 50, -400, 100, 1150 - (k ? tap : 0)); c.fillStyle = '#120a06'; c.beginPath(); c.roundRect(bx - 60, 720 - (k ? tap : 0), 170, 80, 26); c.fill(); }
        glow(c, 200, 40, 500, '#ffb060', 0.35);
    }));
    // the floorboards in perspective (sharp near the impact)
    layer(ctx, cam, 1, () => {
        const y0 = 1060; ctx.fillStyle = lg(ctx, 0, y0, 0, 1920, [[0, '#2a1a10'], [1, '#5a3a22']]); ctx.fillRect(-400, y0, 1900, 1100);
        ctx.strokeStyle = 'rgba(10,5,2,0.6)'; ctx.lineWidth = 3; for (let k = -16; k <= 16; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, y0); ctx.lineTo(540 + k * 260, 1960); ctx.stroke(); }
        ttGrime(ctx, -400, y0, 1900, 900, 0.5, 6);
        ttPool(ctx, 420, 1160, 800, 200, '#ffb060', 0.45);
        mhShatter(ctx, 520, 1180, t, imp, { s: 2.0, seed: 1941 });
    });
    // his hand hanging above, trembling, out of focus (foreground, top right)
    soft(ctx, 'a3fg', 5, c => layer(c, cam, 1.3, () => { const tr = mhTremor(t, 1.1, 0.5, 41);
        b5Sleeve(c, 1300, -300, 880, 160, 120, 96, '#e8e0d0', '#f2ece0', 1);
        b5Hand(c, { x: 860, y: 190, ang: 1.9 + tr.wrist * 1.4, s: 2.3, skin: MH_SKIN.hatterSick, curl: [0.4, 0.35, 0.3, 0.25].map((q, i) => q + tr.fingers[i] * 2), tcurl: 0.2, tang: 0.5, spread: 0.2 }); }));
    bd2Light(ctx, '#262238', [{ x: 200, y: 900, r: 1500, c: '#ffb060', k: 0.95 }, { x: 1000, y: 600, r: 800, c: '#a9bcff', k: 0.2 }]);
    bd2Haze(ctx, 900, 1400, '#ffb060', 0.06);
}, { post: { grade: 'rgba(60,30,40,0.2)', vig: 1.0 } });
// ---------------------------------------------------------------- A4 · MEMORY: Main Street (4.545 – 6.364)
// the townspeople: [seed, row y, scale, x at shot start, dir, speed, phase]
const A4_PEOPLE = [[31, 1560, 0.6, 120, 1, 0.9, 0.1], [32, 1560, 0.58, 980, -1, 0.85, 0.4], [33, 1575, 0.6, 520, 1, 0.8, 0.7], [34, 1560, 0.57, 760, -1, 1.0, 0.2],
    [36, 1900, 0.92, 1260, -1, 0.95, 0.15], [37, 1570, 0.55, -60, 1, 0.9, 0.85]];
shot(4.545, MH_B(4) + MH_BAR, (ctx, lt, t, dur) => {
    const u = easeInOut(clamp(lt / 1.6), 2.2);
    const cam = { x: lerp(60, -10, u), y: lerp(-1200, 40, u), z: lerp(1.0, 1.08, u), r: 0 };
    mhStreet(ctx, t, cam, {});
    const Lt = MH_LT_DAY;
    layer(ctx, cam, 1, () => {
        const row = (y0, y1) => A4_PEOPLE.filter(p => p[1] >= y0 && p[1] < y1).forEach(([sd, y, s, x0, dir, sp, ph]) => {
            const P = mhTownsperson(sd, { adult: true }), tt = lt + ph * 2, x = x0 + dir * ttWalkDist(tt, { cad: sp }) * s;
            ttFigure(ctx, x, y, s, P, ttWalkPose(tt, { dir, cad: sp, turn: 0.35 }), Lt, t + sd);
            contactShadow(ctx, x + 20, y + 2, 120 * s, 0.35); });
        row(0, 1700);
        // the hatter himself (young, healthy; top hat; a round hatbox under his arm) walks to his door and turns
        { const s = 0.62, x0 = 1150, stopT = 1.45, wl = Math.min(lt, stopT), x = x0 - ttWalkDist(wl, { cad: 0.95 }) * s, turn = smooth(span(lt, stopT, stopT + 0.3));
          const pose = lt < stopT ? ttWalkPose(lt, { dir: -1, turn: 0.35, ex: TT_EX.proud, handN: [60, 260] }) : ttIdlePose(lt, { dir: -1, turn: lerp(0.35, 0.6, turn), ex: Object.assign({}, TT_EX.proud, { yaw: -0.3 * turn, lookX: -0.3 * turn }), handN: [60, 260] });
          pose.hold = (c, hN) => { c.save(); c.translate(hN[0] + 10, hN[1] - 30); c.fillStyle = lg(c, -70, 0, 70, 0, [[0, '#6a1a22'], [0.5, '#b83a3a'], [1, '#5a1a1a']]); c.beginPath(); c.roundRect(-80, -70, 160, 110, 14); c.fill(); c.fillStyle = '#e8d8b0'; c.fillRect(-80, -50, 160, 12); c.strokeStyle = '#2a0a0a'; c.lineWidth = 3; c.strokeRect(-80, -70, 160, 110); c.restore(); };
          ttFigure(ctx, x, 1575, s, Object.assign({}, MH_H1, { topHat: true, outfit: 'hatter', colors: Object.assign({}, MH_HATTER_COL, { apron: null, noApron: true }) }), pose, Lt, t);
          contactShadow(ctx, x + 20, 1577, 120 * s, 0.4); }
        // the carriage crossing in front of the shop (mid street)
        { const d = (lt + 0.3) * 520, cx = -700 + d; mhCarriage(ctx, cx, 1820, 1.1, d, t); mhHorse(ctx, cx + 460, 1820, 1.1, lt * 1.6, t); contactShadow(ctx, cx + 100, 1822, 600, 0.35); }
        row(1700, 3000);
    });
    // the low sun: warm light, long haze, dust in the air
    bd2Light(ctx, '#c8a090', [{ x: -100, y: 500, r: 1900, c: '#ffe8c0', k: 0.62 }, { x: 900, y: 1500, r: 900, c: '#ffd0a0', k: 0.2 }]);
    bd2Haze(ctx, 1100, 1700, '#ffd8a0', 0.06); ttMotes(ctx, t, 0, 600, 1080, 1200, 50, '#ffe8c0', 0.5, 9);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, 300, 700, '#ffcf90', 0.18); ctx.restore();
}, { post: { grade: 'rgba(120,70,30,0.22)', vig: 0.75 } });
