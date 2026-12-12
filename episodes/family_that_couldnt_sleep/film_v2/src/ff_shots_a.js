// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · shots 1–13 (0 – 17.143): the hook, the first sleepless night, the body fails.
// shot(a, b, fn(ctx, lt, t, dur), {post: {post:{grade,...}, warp, dbl, breathe, fx}, name})
// ============================================================================
'use strict';
const EV = k => (BM.events[k] || []).map(e => e.t);
const KICKS = EV('kick'), HEADS = EV('head'), CLAPS = EV('clap'), STABS = EV('stab'), MEL = BM.events.mel || [];
// camera helpers: a keyed base plus the music (a kick punch, a head-note push, a hand-held drift)
function bc(t, base, o = {}) {
    const k = evPulse('kick', t, 0.08, 0.5) * (o.kick ?? 0.012), h = evPulse('head', t, 0.14, 0.6) * (o.head ?? 0.02), d = drift(t, o.drift ?? 6, o.seed ?? 1);
    return { x: (base.x || 0) + d.x, y: (base.y || 0) + d.y, z: (base.z ?? 1) * (1 + k + h), r: (base.r || 0) + fbm(t * 0.3, (o.seed ?? 1) + 5) * (o.roll ?? 0.004) };
}
function at(t, a, b) { return smooth(span(t, a, b)); }
// a falling sweat drop on a face: from the hairline down the temple (x,y = face position, s = face scale)
function sweatDrop(ctx, x, y, s, t, t0, side = 1, a = 1) {
    const d = t - t0; if (d < 0 || d > 1.6) return; const u = easeIn(clamp(d / 1.5), 1.6), px = x + side * (96 - 10 * u) * s, py = y + (-150 + 300 * u) * s;
    ctx.save(); ctx.globalAlpha = a * (1 - smooth(span(d, 1.3, 1.6)));
    ctx.strokeStyle = `rgba(255,250,240,0.25)`; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(px + 6 * side * s, py - 90 * s * u); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = 'rgba(255,248,236,0.75)'; ctx.beginPath(); ctx.moveTo(px, py - 12 * s); ctx.quadraticCurveTo(px + 7 * s, py + 3 * s, px, py + 8 * s); ctx.quadraticCurveTo(px - 7 * s, py + 3 * s, px, py - 12 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, px - 2 * s, py - 1 * s, 2 * s, 3 * s); ctx.fill(); ctx.restore();
}
// the night family photo that stands on the nightstand (him, her and the girl, 1970s colour print)
function familyPhoto(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, '#4a3016'], [0.4, '#c8a060'], [1, '#3a2410']]); ctx.fillRect(-150, -190, 300, 380);
    ctx.fillStyle = '#7a8aa0'; ctx.fillRect(-128, -168, 256, 336);
    ctx.save(); ctx.beginPath(); ctx.rect(-128, -168, 256, 336); ctx.clip(); ctx.filter = 'saturate(0.8) sepia(0.25)';
    ttFace(ctx, -62, -40, 0.28, MOTHER, TT_EX.content, LT_DAY, 3, { small: true }); ttFace(ctx, 62, -54, 0.3, FATHER_DAY, TT_EX.content, LT_DAY, 3, { small: true }); ttFace(ctx, 0, 40, 0.24, DAUGHTER, TT_EX.sweet, LT_DAY, 3, { small: true });
    ctx.filter = 'none'; ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(-128, -168); ctx.lineTo(20, -168); ctx.lineTo(-128, 40); ctx.fill();
    ctx.restore();
}

// ---------------------------------------------------------------- 1 · THE EYES THAT DON'T CLOSE (0 – 1.714)
// Overhead, moonlit pillow. In motion from frame 0: the eyes dart, the moon slats slide over his face. On the three
// repeated notes of the hook the eyes snap wider; he tries to close them (0.86–1.2) and they fly open on the C#.
function hookEx(t, u = 0.12) {
    const ex = ffIll(u, t, { blink: false, dart: 1.3 }), hp = headPulse(t, 0.18);
    const close = smooth(span(t, 0.86, 1.18)) * (1 - smooth(span(t, 1.26, 1.33))), snap = t > 1.29 ? Math.exp(-(t - 1.29) / 0.3) : 0;
    ex.blink = 0.86 * close; ex.wide = clamp(ex.wide + 0.55 * hp + 0.7 * snap); ex.browUp = clamp(ex.browUp + 0.3 * hp + 0.4 * snap); ex.flare = 0.4 * hp + 0.6 * snap; ex.squint = 0.35 * close;
    ex.lookX = t < 0.86 ? [-0.3, 0.28, -0.12][Math.min(2, Math.floor(t / 0.33))] : t < 1.3 ? 0 : 0.22 * Math.sin(t * 2); ex.lookY = -0.05;
    ex.pin = clamp(ex.pin + 0.5 * snap + 0.3 * hp); ex.sweat = 0.6;
    return ex;
}
shot(0, 1.7143, (ctx, lt, t) => {
    const z = 1.0 + 0.1 * easeInOut(lt / 1.71, 2), cam = bc(t, { x: 0, y: 30, z, r: -0.015 + 0.02 * lt / 1.71 }, { head: 0.025, kick: 0.008 });
    ffPillow(ctx, t, cam, { hx: 540, hy: 760, slide: 60 + t * 40, slatA: 0.26, duvetY: 1560, night: 0.55, bars: 0.36, glowC: '#7affa0', glowX: 1120, glowY: 1500,
        people: c => layer(c, cam, 1.0, () => {
            // her hair on the next pillow at the right edge (she sleeps)
            c.fillStyle = rg(c, 1180, 600, 20, 300, [[0, '#4a3020'], [1, '#1a100a']]); c.beginPath(); c.ellipse(1190, 640, 210, 260, 0.2, 0, TAU); c.fill();
            ttFace(c, 540, 760, 2.25, FATHER, hookEx(t), LT_MOON, t, {});
            sweatDrop(c, 540, 760, 2.25, t, 0.05, 1); sweatDrop(c, 540, 760, 2.25, t, 0.75, -1, 0.8);
        }) });
}, { post: { post: { grade: 'rgba(30,50,130,0.3)' }, breathe: 0.6 }, name: 'hook: eyes on the pillow' });

// ---------------------------------------------------------------- 2 · THE CLOCK RACES (1.714 – 2.571)
// Macro on the alarm clock: the hands spin, the bells jump on the hook's three notes; behind it, out of focus, the
// family photo (the "family" of the narration) and his pills; his wide eye reflected in the glass.
shot(1.7143, 2.5714, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1 + 0.05 * lt, r: 0.05 - 0.04 * lt }, { head: 0.03 });
    soft(ctx, 'clkbg', 5, c => { c.fillStyle = '#0c0e1a'; c.fillRect(0, 0, W, H); ffFill(c, ffDamask('#3a3a44', '#2a2a34'), 0, 0, W, 1300, 1.6);
        ffSlats(c, -200, 200, 1300, 1100, 1300, 8, '#a9bcff', 0.18, 0.3); familyPhoto(c, 300, 820, 1.25, t, { rot: -0.06 });
        c.fillStyle = '#c87a2a'; c.beginPath(); c.roundRect(820, 760, 110, 200, 10); c.fill(); c.fillStyle = '#f2ede2'; c.fillRect(814, 730, 122, 44); });
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#3a2414'], [1, '#120a06']]); ctx.fillRect(-200, 1330, 1500, 700); ctx.fillStyle = 'rgba(169,188,255,0.12)'; ctx.fillRect(-200, 1330, 1500, 10);
        const ck = ffNightClock(t), hp = headPulse(t, 0.12);
        ffAlarmClock(ctx, 540, 900, 2.6, ck.h + lt * 3, ck.m + lt * 140, t, { spin: 0.9, ring: hp, glow: true, sec: (t * 600) % 60, Lt: LT_MOON, rot: 0.04 * hp * Math.sin(t * 40) });
        // his eye reflected in the dome of the glass
        ctx.save(); ctx.beginPath(); ctx.arc(540, 900, 94 * 2.6, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.16 + 0.1 * hp; ctx.globalCompositeOperation = 'screen';
        ttFace(ctx, 540 - 64 * 5.5, 930, 5.5, FATHER, Object.assign(hookEx(t), { wide: 0.9 }), LT_MOON, t, { bust: false, backHair: false }); ctx.restore();
    });
}, { post: { post: { grade: 'rgba(30,50,130,0.28)' } }, name: 'clock races' });

// ---------------------------------------------------------------- 3 · ONE EYE, THE PUPIL SHRINKS (2.571 – 3.429)
// Extreme close-up on his right eye: red veins, the bruised lid, the pupil contracting to a pinpoint on each note,
// sweat sliding past; the room bends a little around him (the first warp).
shot(2.5714, 3.4286, (ctx, lt, t) => {
    const s = 8.0 + 2.2 * easeIn(lt / 0.86, 2), ex = ffIll(0.3, t, { blink: false, dart: 0 });
    const hp = headPulse(t, 0.12); ex.wide = 0.55 + 0.35 * hp; ex.pin = clamp(0.5 + 0.5 * easeIn(lt / 0.85, 2)); ex.lookX = 0.05 * Math.sin(t * 9); ex.ins = 0.55; ex.sweat = 0.9; ex.browIn = 0.6; ex.browUp = 0.5;
    const cam = bc(t, { z: 1 }, { head: 0.02, drift: 4 });
    layer(ctx, cam, 1, () => { ctx.fillStyle = '#0a0c18'; ctx.fillRect(-200, -200, 1500, 2400);
        ttFace(ctx, 540 - 64 * s, 860 + 2 * s, s, FATHER, ex, LT_MOON, t, {});
        sweatDrop(ctx, 540 - 64 * s, 860, s, t, 2.6, 1, 0.9);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 540, 860, 200, 1100, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(30,36,80,1)']]); ctx.fillRect(-200, -200, 1500, 2400); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (let i = 0; i < 6; i++) { const yy = -400 + i * 420 + lt * 120; ctx.fillStyle = 'rgba(50,56,100,0.5)'; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(1400, yy + 500); ctx.lineTo(1400, yy + 700); ctx.lineTo(-300, yy + 200); ctx.closePath(); ctx.fill(); } ctx.restore(); });
}, { post: { post: { grade: 'rgba(30,50,130,0.26)' }, warp: (lt) => 0.15 * lt, breathe: 1 }, name: 'eye ECU' });

// ---------------------------------------------------------------- 4 · DROP: HE SITS BOLT UPRIGHT (3.429 – 5.143)
// The wide room at night, place card. He jolts up from the pillow on the drop; she sleeps on, back turned. The moon
// slats, the clock glowing on the nightstand, every kick a small camera punch.
function bedPeople(ctx, t, o = {}) {
    if (o.wife !== false) { if (o.wifeUp != null && o.wifeUp > 0.02) { const k = o.wifeUp; ctx.save(); ctx.globalAlpha = 1; ttFace(ctx, 745, lerp(1180, 1020, k), 0.58, MOTHER, o.wifeEx || TT_EX.fear, o.Lt || LT_MOON, t, {}); ctx.restore(); }
        else ffSleeper(ctx, t, 745, 1175, 0.85); }
    const up = o.up ?? 1, y = lerp(1180, 1010, up) + (o.dy || 0), x = 350 + (o.dx || 0);
    ttFace(ctx, x, y, o.s ?? 0.6, FATHER, o.ex, o.Lt || LT_MOON, t, {});
}
shot(3.4286, 5.1429, (ctx, lt, t) => {
    const up = backOut(clamp(lt / 0.22), 2.2), cam = bc(t, { x: -40 + lt * 20, y: 60, z: 1.08 - 0.03 * lt }, { kick: 0.014 });
    const ex = ffIll(0.15, t); ex.wide = clamp(0.8 * Math.exp(-lt / 0.6) + 0.3); ex.lookX = lt < 0.7 ? 0.3 : -0.25; ex.browUp = 0.6;
    ffBedroomBack(ctx, t, cam, { light: 'moon' }); ffBedHead(ctx, t, cam, { light: 'moon' });
    layer(ctx, cam, 1, () => bedPeople(ctx, t, { up, ex, dy: Math.exp(-lt / 0.15) * -20 }));
    ffDuvet(ctx, t, cam, { light: 'moon', top: 1330 + 30 * (1 - up) });
}, { post: { post: { grade: 'rgba(30,50,130,0.28)' } }, name: 'drop: sits upright' });

// ---------------------------------------------------------------- 5 · HE TRIES (5.143 – 6.857)
// Overhead again, closer to the side: he forces his eyes shut, turns his head away, presses his palm on his eyes —
// on the F-note jump (6.0) his eyes snap open. A second time: shut, open on 6.64.
shot(5.1429, 6.8571, (ctx, lt, t) => {
    const cam = bc(t, { x: 30, y: 0, z: 1.05 + 0.04 * lt, r: 0.04 }, { head: 0.03 });
    const shut = (a, b) => smooth(span(t, a, a + 0.15)) * (1 - smooth(span(t, b, b + 0.05)));
    const sh = Math.max(shut(5.15, 5.99), shut(6.2, 6.64)), snap = Math.max(t > 6.0 ? Math.exp(-(t - 6.0) / 0.25) : 0, t > 6.64 ? Math.exp(-(t - 6.64) / 0.25) : 0);
    const ex = ffIll(0.18, t, { blink: false }); ex.blink = 0.95 * sh; ex.squint = 0.7 * sh; ex.browIn = clamp(ex.browIn + 0.5 * sh); ex.press = 0.6 * sh; ex.wide = clamp(ex.wide + snap * 0.9); ex.yaw = -0.18 * sh + 0.05; ex.roll = -0.12 * sh;
    ffPillow(ctx, t, cam, { hx: 560, hy: 800, slide: 160 + t * 40, slatA: 0.24, duvetY: 1580, night: 0.55, bars: 0.36, people: c => layer(c, cam, 1, () => {
        ttFace(c, 560, 800, 1.65, FATHER, ex, LT_MOON, t, {});
        sweatDrop(c, 560, 800, 1.65, t, 5.5, -1); }) });
}, { post: { post: { grade: 'rgba(30,50,130,0.3)' }, breathe: 0.8 }, name: 'tries to sleep' });

// ---------------------------------------------------------------- 6 · MOON TO MORNING (6.857 – 8.571)
// He sits on the edge of the bed in profile against the shutters; the slats of light turn from moon-blue to gold as
// the night passes in a breath; the clock in the foreground races through the hours.
shot(6.8571, 8.5714, (ctx, lt, t) => {
    const u = smooth(span(lt, 0.1, 1.5)), lc = col(mix('#a9bcff', '#ffd9a8', u)), cam = bc(t, { x: 40 - lt * 50, y: 0, z: 1.04 + 0.03 * lt });
    layer(ctx, cam, 0.8, () => {
        ctx.fillStyle = col(mix('#141a30', '#3a2e28', u)); ctx.fillRect(-300, -300, 1700, 2600); ffFill(ctx, ffDamask('#6a5e46', '#4c422e'), -300, -300, 1700, 1700, 1.2);
        ctx.fillStyle = `rgba(6,8,24,${lerp(0.5, 0.15, u)})`; ctx.fillRect(-300, -300, 1700, 2600);
        ffShutters(ctx, 120, 260, 520, 900, t, { light: mix('#a9bcff', '#ffd9a8', u), k: lerp(0.8, 1.2, u), open: 0.08 * u, wood: '#3e4a34' });
        ffSlats(ctx, 120, 300, 1300, 1600, 900, 10, mix('#a9bcff', '#ffd9a8', u), lerp(0.12, 0.24, u), 0.35);
        glow(ctx, 380, 700, 700, mix('#7a90e0', '#ffcf90', u), lerp(0.25, 0.45, u));
    });
    const Lt = { x: -0.8, key: lc, amb: '#1a1424', rim: lc, rimK: 1, k: 0.9 };
    layer(ctx, cam, 1, () => {
        const ex = ffIll(0.22, t); ex.lookX = -0.5; ex.yaw = -0.42; ex.lookY = 0.05; ex.blink = 0; ex.wide = 0.2;
        ttFace(ctx, 790, 1060, 0.9, FATHER, ex, Lt, t, {});
    });
    layer(ctx, cam, 1.25, () => { const ck = ffNightClock(t); ffAlarmClock(ctx, 170, 1640, 1.15, 23 + lt * 4.4, (lt * 4.4 * 60) % 60, t, { spin: 1, Lt: { x: 0.6 }, glow: u < 0.5 });
        ctx.fillStyle = '#1a100a'; ctx.fillRect(-300, 1780, 900, 300); });
}, { post: { post: { grade: 'rgba(60,60,110,0.2)' } }, name: 'moon to morning' });

// ---------------------------------------------------------------- 7 · MORNING. STILL AWAKE (8.571 – 10.286)
// Dawn through the shutters. The alarm rings on the answer phrase; she wakes and sits up, reaches for him — he has not
// moved, red-eyed, staring.
shot(8.5714, 10.2857, (ctx, lt, t) => {
    const cam = bc(t, { x: 60 - lt * 30, y: 40, z: 1.12 + 0.05 * lt }, { kick: 0.012 }), ring = lt < 0.9 ? headPulse(t, 0.2) * 0.8 + 0.3 : 0;
    const ex = ffIll(0.3, t); ex.lookX = 0.02; ex.wide = 0.35; ex.lookY = 0.1;
    const wup = smooth(span(lt, 0.45, 0.95)), wex = ttMix(TT_EX.unease, TT_EX.fear, smooth(span(lt, 0.9, 1.4))); wex.lookX = -0.45; wex.yaw = -0.2;
    ffBedroomBack(ctx, t, cam, { light: 'dawn', open: 0.1 }); ffBedHead(ctx, t, cam, { light: 'dawn', ring, clock: { h: 6.5, m: 30 + lt, spin: 0 } });
    layer(ctx, cam, 1, () => bedPeople(ctx, t, { up: 1, ex, wifeUp: wup, wifeEx: wex, Lt: LT_DAWN }));
    ffDuvet(ctx, t, cam, { light: 'dawn' });
}, { post: { post: { grade: 'rgba(110,80,50,0.16)' } }, name: 'morning, still awake' });

// ---------------------------------------------------------------- 8 · HANDS THAT SHAKE (10.286 – 11.143)
// Insert at the breakfast table: his hands round an espresso cup, trembling; the coffee shivers into rings; the cup
// rattles on its saucer on every kick.
shot(10.2857, 11.1429, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.05 + 0.05 * lt }, { kick: 0.02 }), kp = kickPulse(t, 0.07);
    soft(ctx, 'kitbg8', 6, c => { ffKitchenBack(c, t, { x: 0, y: 300, z: 1.8, r: 0 }, {}); });
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = '#ece6da'; ctx.fillRect(-200, 1050, 1500, 1000); ctx.fillStyle = 'rgba(190,40,40,0.55)'; for (let k = -2; k < 10; k++) ctx.fillRect(k * 160 + 40, 1050, 80, 1000); for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(190,40,40,0.35)'; ctx.fillRect(-200, 1080 + k * 160, 1500, 80); }
        const tr = tremor(t * 1.6, 2.4 + 3 * kp, 3), tr2 = tremor(t * 1.4, 2.0 + 2 * kp, 8);
        ctx.fillStyle = '#f2ede2'; ellipse(ctx, 600, 1120, 240, 64); ctx.fill(); ctx.strokeStyle = '#3a5a9a'; ctx.lineWidth = 5; ellipse(ctx, 600, 1120, 190, 48); ctx.stroke();
        // the left hand flat on the cloth beside the saucer, fingers twitching (cardigan cuff)
        sleeveHand(ctx, 250 + tr2.x * 2, 1080 + tr2.y * 2, 1.35, 0.55 + tr2.r * 3, -1, FATHER, LT_DAY, '#6e5640', 1100, { hand: { curl: 0.12, spread: 0.12, wiggle: [0.12 * Math.sin(t * 31), 0.1 * Math.sin(t * 37), 0.08 * Math.sin(t * 23), 0.1 * Math.sin(t * 29)] } });
        // the cup, lifted off the saucer by the right hand, rattling; coffee slopping over the rim
        const lift = smooth(span(lt, 0.05, 0.5)) * 60, cx = 640 + tr.x * 1.6, cy = 1100 - lift + tr.y * 1.6 - kp * 8;
        ffCup(ctx, cx, cy, 3.6, tr.r * 3 + 0.05 * Math.sin(t * 23));
        ctx.save(); ctx.translate(cx, cy - 180); ctx.strokeStyle = 'rgba(200,140,90,0.5)'; ctx.lineWidth = 2; for (let k = 1; k < 5; k++) { ellipse(ctx, 0, 0, 20 * k * (1 + 0.06 * Math.sin(t * 40 + k)), 4.5 * k); ctx.stroke(); } ctx.restore();
        sleeveHand(ctx, cx + 240, cy - 40, 1.35, -0.45 + tr.r * 3, 1, FATHER, LT_DAY, '#6e5640', 1100, { hand: { curl: 0.75, spread: 0.02, wiggle: [0.06 * Math.sin(t * 33), 0.05 * Math.sin(t * 27), 0, 0] } });
        { const sp = (BM.events.kick || []).filter(e => e.t > 10.28 && e.t <= t).length; for (let k = 0; k < sp; k++) { ctx.fillStyle = 'rgba(90,50,20,0.65)'; ellipse(ctx, 480 + hash(k) * 300, 1170 + hash(k + 9) * 90, 14 + hash(k + 3) * 10, 6); ctx.fill(); } }
    });
}, { post: { post: { grade: 'rgba(120,90,50,0.12)' } }, name: 'trembling hands' });

// ---------------------------------------------------------------- 9 · THE FAMILY TABLE (11.143 – 12.857)
// Wide at the breakfast table: the calendar flips months on the beat (the weeks without sleep), his wife watches him,
// the daughter stops eating. He is soaked in sweat; his head nods and jerks awake but never sleeps.
shot(11.1429, 12.8571, (ctx, lt, t) => {
    const cam = bc(t, { x: 20 - lt * 30, y: 80, z: 1.0 + 0.04 * lt }, { kick: 0.01 }), page = clamp(Math.floor(lt / 0.43) + smooth(((lt / 0.43) % 1) * 3) , 0, 5);
    ffKitchenBack(ctx, t, cam, { calPage: page });
    layer(ctx, cam, 1, () => {
        const mex = ttMix(TT_EX.unease, TT_EX.fear, 0.4); mex.lookX = 0.4; mex.yaw = 0.25;
        const dex = TT_EX.unease; ttFace(ctx, 170, 1110, 0.58, MOTHER, mex, LT_DAY, t, {});
        const dd = Object.assign({}, dex, { lookX: -0.35, yaw: -0.25, browUp: 0.5 }); ttFace(ctx, 900, 1130, 0.55, DAUGHTER, dd, LT_DAY, t, {});
        const ex = ffIll(0.4, t); ex.lookY = 0.25; const nod = Math.max(0, Math.sin(lt * 3.6)) * 0.3 * (1 - headPulse(t, 0.1)); ex.pitch = nod * 0.6; ex.droop = clamp(ex.droop + nod); ex.yaw = 0.05;
        const tr = tremor(t, 0.8, 5); ttFace(ctx, 540 + tr.x, 1000 + nod * 30 + tr.y, 0.68, FATHER_DAY, ex, LT_DAY, t, {});
    });
    ffTable(ctx, t, cam, {});
}, { post: { post: { grade: 'rgba(120,90,50,0.12)' } }, name: 'family table' });

// ---------------------------------------------------------------- 10 · HIS DAUGHTER SEES IT (12.857 – 13.714)
shot(12.8571, 13.7143, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.06 * lt }, { head: 0.02 });
    soft(ctx, 'kitbg10', 6, c => ffKitchenBack(c, t, { x: 350, y: 150, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => { const ex = ttMix(TT_EX.unease, TT_EX.fear, smooth(span(lt, 0.1, 0.5))); ex.lookX = -0.5; ex.yaw = -0.3; ex.tear = 0.3 * lt;
        ttFace(ctx, 600, 860, 1.55, DAUGHTER, ex, LT_DAY, t, {}); });
}, { post: { post: { grade: 'rgba(120,90,50,0.1)' } }, name: 'daughter sees it' });

// ---------------------------------------------------------------- 11 · THE STARE (13.714 – 14.571)
shot(13.7143, 14.5714, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.08 * lt }, { head: 0.03 });
    soft(ctx, 'kitbg11', 6, c => ffKitchenBack(c, t, { x: -250, y: 150, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => { const ex = ffIll(0.45, t, { dart: 1.6 }); ex.wide = 0.5; ex.yaw = 0.15; const tr = tremor(t, 1.4, 9);
        ttFace(ctx, 520 + tr.x, 860 + tr.y, 1.6, FATHER_DAY, ex, LT_DAY, t, {}); sweatDrop(ctx, 520, 860, 1.6, t, 13.8, 1); sweatDrop(ctx, 520, 860, 1.6, t, 14.1, -1, 0.7); });
}, { post: { post: { grade: 'rgba(120,90,50,0.1)' }, dbl: (lt) => 0.15 * Math.max(0, Math.sin(lt * 7)) }, name: 'the stare' });

// ---------------------------------------------------------------- 12 · THE CORRIDOR (14.571 – 15.429)
// V2 (user: "his body looks strange"): the full-body walk toward camera broke the rig (shoulder balls, splayed legs).
// Now a medium tracking shot, waist up, the camera backing away down the corridor in front of him: he lurches from
// side to side on every beat (one step per beat, the weight falls on the bad side), his head dips and recovers, the
// shoulders roll against the step; on the kick at 15.0 he stumbles into the right wall and the frame jolts.
shot(14.5714, 15.4286, (ctx, lt, t) => {
    const beat = 0.42857, ph = (t - 14.5714) / beat, stepU = ph % 1, side = Math.floor(ph) % 2 ? 1 : -1;
    const land = Math.exp(-stepU / 0.18), lurch = smooth(span(t, 14.95, 15.08)) * (1 - 0.6 * smooth(span(t, 15.15, 15.42)));
    const cam = bc(t, { x: 0, y: -30, z: 0.92 - 0.05 * lt, r: 0.02 * lurch }, { kick: 0.02 });
    ffHall(ctx, t, cam, { vy: 820 });
    layer(ctx, cam, 1, () => {
        const sway = side * (36 + 22 * land) * smooth(clamp(stepU / 0.35)) + 150 * lurch, bob = 26 * land - 10;
        const x = 540 + sway, y = 1010 + bob, r = side * 0.045 * (1 - stepU * 0.4) + 0.11 * lurch;
        const ex = Object.assign(ffIll(0.5, t, { dart: 0.6 }), { wide: 0.25 + 0.4 * lurch, lookX: -0.12 * side - 0.3 * lurch, browUp: 0.4 + 0.4 * lurch, jaw: 0.08 + 0.12 * lurch, shoulders: 0.2 * land, roll: -r * 0.6 });
        ctx.save(); ctx.translate(x, 1950); ctx.rotate(r); ctx.translate(-x, -1950);
        glow(ctx, x, y + 400, 520, '#000000', 0.35);
        ttFace(ctx, x, y, 1.12, FATHER_DAY, ex, { x: 0.35 - 0.3 * lurch, key: '#ffd9a8', amb: '#1a1410', rim: '#ffe0b0', rimK: 1, k: 1 }, t, {});
        ctx.restore();
        sweatDrop(ctx, x, y, 1.12, t, 14.75, -1, 0.8);
    });
    if (lurch > 0.01) { ctx.save(); ctx.fillStyle = `rgba(255,230,190,${0.06 * Math.exp(-Math.max(0, t - 15.0) / 0.1)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { post: { grade: 'rgba(110,80,50,0.16)' }, warp: (lt) => 0.05 + 0.06 * lt, dbl: (lt) => 0.15 * smooth(span(lt, 0.4, 0.6)) }, name: 'corridor walk' });

// ---------------------------------------------------------------- 13 · THE MIRROR (15.429 – 17.143)
// He stops at the mirror and looks at himself: sunken, sweating, the pupils pinpoints. Then the reflection stops
// following: he blinks — the reflection does not.
shot(15.4286, 17.1429, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 40, z: 1.0 + 0.06 * lt }, { head: 0.02 });
    layer(ctx, cam, 0.9, () => { ctx.fillStyle = '#2a2418'; ctx.fillRect(-300, -300, 1700, 2600); ffFill(ctx, ffDamask('#5a5040', '#3e3626'), -300, -300, 1700, 2600, 1.1); glow(ctx, 540, 400, 900, '#ffc27a', 0.25); });
    layer(ctx, cam, 1, () => ffMirror(ctx, 540, 880, 720, 1000, t, c => {
        const ex = ffIll(0.55, t); const lag = smooth(span(lt, 0.9, 1.1)); const myBlink = t > 16.4 && t < 16.7 ? Math.sin((t - 16.4) / 0.3 * Math.PI) : 0;
        ex.blink = myBlink * (1 - lag); ex.lookX = 0; ex.wide = 0.35 + 0.4 * lag; ex.pin = 0.9; ex.yaw = 0.02;
        c.fillStyle = '#3a3428'; c.fillRect(0, 0, W, H); glow(c, 540, 500, 700, '#ffc27a', 0.3);
        const tr = tremor(t, 0.8, 4); ttFace(c, 540 + tr.x, 860 + tr.y, 1.25, FATHER_DAY, ex, { x: 0.4, key: '#ffc27a', amb: '#1a1410', rim: '#ffe0b0', rimK: 0.7, k: 1 }, t, {});
        if (lag > 0.01) { c.save(); c.globalAlpha = 0.35 * lag; c.globalCompositeOperation = 'screen'; ttFace(c, 540 + 24 * lag, 860, 1.25, FATHER_DAY, Object.assign({}, ex, { blink: 0, wide: 0.9 }), LT_GHOST, t, {}); c.restore(); }
    }));

}, { post: { post: { grade: 'rgba(80,70,60,0.18)' }, dbl: (lt) => 0.4 * smooth(span(lt, 1.0, 1.7)) }, name: 'the mirror' });
