// ============================================================================
// KURU V2 film · shots, part A (0 – 20.57 s): the opening close-up and pull-back, the title, village life, symptoms.
// Timing notes (V3): laugh syllables 6.03–6.54 (first giggle), impact 6.857 (title), giggle answers 9.857 / 11.571,
// distant hee-hee 13.286, B theme (3-3-2) 13.714, giggle run-in 19.71–20.47, impact 20.571.
// ============================================================================
'use strict';
const KICKS = a => EVT('kick').filter(k => k >= a);
// ---------------------------------------------------------------- close-up helper
// a face close-up: blurred backdrop, the face with bust, optional hands, handheld camera that rides the laugh
function cuFace(ctx, t, P, ex, Lt, o = {}) {
    const z = o.z ?? 1, cx = o.x ?? W / 2, cy = o.y ?? 860, s = (o.s ?? 1.9) * z;
    if (o.bg !== false) cuBackdrop(ctx, t, Object.assign({ tod: o.tod || 'morning', key: o.key || 'a' }, o.bgo || {}));
    const dr = drift(t, o.drift ?? 8, o.seed ?? 2), tr = o.tremor ? tremor(t, o.tremor, 5) : { x: 0, y: 0, r: 0 };
    const laughK = o.voice ? Es(o.voice, t, 0.06) : 0;
    ctx.save(); ctx.translate(dr.x + tr.x * 3, dr.y + tr.y * 3 - laughK * 10 * z);
    face(ctx, cx, cy, s, P, Object.assign({ blink: blinkAt(t, o.seed ?? 3) }, ex, { roll: (ex.roll || 0) + tr.r }), Lt, t, o.fo || {});
    if (o.hands) o.hands(ctx, cx, cy, s);
    ctx.restore();
}
// a pair of trembling hands rising to cover the mouth (k = 0 down .. 1 at the mouth)
function mouthHands(ctx, cx, cy, s, t, S, Lt, k, o = {}) {
    if (k <= 0.01) return;
    const tr = tremor(t, 1.6 * (o.tremor ?? 1), 11), tr2 = tremor(t + 3, 1.6 * (o.tremor ?? 1), 12), up = easeOut(k, 2);
    const y0 = cy + s * 720, y1 = cy + s * 170;
    hand(ctx, cx - s * 40 + tr.x * 2, lerp(y0, y1, up) + tr.y * 2, s * 1.05, -0.18 + tr.r * 3, -1, S, Lt, { curl: 0.35 + 0.2 * Math.sin(t * 9) * (o.tremor ?? 1) * 0.3, spread: 0.25, back: true });
    hand(ctx, cx + s * 70 + tr2.x * 2, lerp(y0 + s * 80, y1 + s * 50, up) + tr2.y * 2, s * 1.0, 0.22 + tr2.r * 3, 1, S, Lt, { curl: 0.45, spread: 0.2, back: true });
}
// world position of a figure's head (dry run on a scratch canvas)
const _SCR = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; return c.getContext('2d'); })();
function headOf(x, y, s, P, pose, t) { return figure(_SCR, x, y, s, P, pose, LIGHTS.sun, t).head; }
// ---------------------------------------------------------------- the opening (0 – 6.03)
const OPEN = { P: Object.assign({ seed: 2 }, PERS.w1), x: 600, y: 1640, s: 0.5 };
const OPEN_SEAT = 60;   // she sits on a log: the hips are this much above the ground line
function openPose(t) { return { dir: -1, sit: 0.8, hy: -OPEN_SEAT * 2, turn: 0.08, footN: [150, 0], footF: [80, 0], handN: [70, -40], handF: [20, -20], tremor: 0.6, ex: openEx(t) }; }
function openEx(t) {
    // before the music's first giggle her body already fights a laugh: silent spasms on the hook's kicks
    const sp = KICKS(0).filter(k => k < 6.0);
    const e = suppressedEx(t, sp, { fear: 1, tear: 0.9, stream: 0.7 });
    e.lookX = 0.15 * Math.sin(t * 0.8) + 0.25 * fbm(t * 1.3, 4); e.yaw = 0.04 * Math.sin(t * 0.6);
    return e;
}
shot(0, 6.03, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, ex = openEx(t);
    // camera: ECU (z≈13.5 on the seated figure) → wide (z=1), the pull-back starts at 2.57 (bar 2) and lands on bar 4
    const u = easeInOut(span(t, 2.57, 5.6), 3), zMax = 13.6, z = Math.exp(lerp(Math.log(zMax), Math.log(1.45), u)) * (1 + 0.012 * evPulse('kick', t, 0.1));
    const hp = headOf(OPEN.x, OPEN.y, OPEN.s, OPEN.P, openPose(t), t);
    const sx = lerp(540, 600, u), sy = lerp(860, 1060, u);
    const cam = { x: hp[0] - W / 2 - (sx - W / 2) / z + lerp(0, 0, u), y: hp[1] - H / 2 - (sy - H / 2) / z + lerp(0, -60, u), z, r: 0.01 * Math.sin(t * 0.5) * u };
    // the village (drawn whenever the face no longer fills the frame)
    const cuA = z > zMax * 0.5 ? 1 : 0;   // a cut (on the pull-back) from the close-up to the village     // 1 while close, fades as we pull back
    if (cuA < 1) {
        villageSet(ctx, t, cam, { tod: 'morning', sunX: 860, sunY: 520, dof: 3, mid: (c) => {
            // a log to sit on, in a pool of morning light
            lightPool(c, OPEN.x, OPEN.y, 520, '#fff0c0', 0.25);
            c.fillStyle = lg(c, 0, OPEN.y - 70, 0, OPEN.y, [[0, '#7a5a3a'], [1, '#3a2614']]); c.beginPath(); c.roundRect(OPEN.x - 190, OPEN.y - 70, 360, 70, 30); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(OPEN.x - 170 + k * 20, OPEN.y - 50 + k * 10); c.lineTo(OPEN.x + 140, OPEN.y - 52 + k * 11); c.stroke(); }
            // relatives: the elder kneels beside her with a hand on her shoulder, the husband stands, a boy peeks
            figure(c, OPEN.x - 130, OPEN.y - 10, 0.5, Object.assign({ seed: 6 }, PERS.e1), idlePose(t, { dir: 1, over: { kneel: 1, handN: [150, -10], turn: 0.4, ex: { browIn: 0.8, browUp: 0.4, lookX: 0.4, frown: 0.3 } } }), Lt, t);
            figure(c, OPEN.x + 190, OPEN.y - 40, 0.54, Object.assign({ seed: 3 }, PERS.m1), idlePose(t + 1, { dir: -1, over: { turn: 0.3, handN: [40, 120], ex: { browIn: 0.7, lookX: -0.3, frown: 0.4 } } }), Lt, t);
            figure(c, OPEN.x - 250, OPEN.y - 60, 0.44, Object.assign({ seed: 8 }, PERS.b1), idlePose(t + 2, { dir: 1, over: { turn: 0.5, ex: { browIn: 0.5, wide: 0.3, lookX: 0.4 } } }), Lt, t);
            figure(c, OPEN.x, OPEN.y, OPEN.s, OPEN.P, openPose(t), Lt, t);
            contactShadow(c, OPEN.x, OPEN.y + 4, 140, 0.4);
        } });
    }
    if (cuA > 0) {
        ctx.save(); ctx.globalAlpha = cuA;
        // close-up: the same head, drawn with her bust at the matching scale (seamless hand-over to the figure)
        const fs = 0.31 * OPEN.s * z, push = 1 + 0.04 * easeInOut(span(t, 0, 2.6));
        cuBackdrop(ctx, t, { tod: 'morning', key: 'open', blur: 12, houseX: 300, camX: (1 - cuA) * 60 });
        const tr = tremor(t, 0.8, 4), dr = drift(t, 6, 1);
        ctx.translate(sx + dr.x, sy + dr.y); ctx.scale(push, push); ctx.translate(-sx, -sy);
        face(ctx, sx + tr.x, sy + tr.y, fs, OPEN.P, Object.assign({ blink: blinkAt(t, 3) }, ex, { roll: (ex.roll || 0) + tr.r }), Lt, t, { strap: false });
        // her hands rise, trembling, to hide the laugh (1.0 – 2.4 s), then press there
        mouthHands(ctx, sx, sy, fs, t, OPEN.P.skin, Lt, easeInOut(span(t, 0.9, 2.3), 2) * (1 - easeIn(span(t, 4.0, 5.2))), { tremor: 1 });
        ctx.restore();
    }
    edgeDark(ctx, 0.25, 0.4);
}, { post: { grade: 'rgba(70,50,30,0.12)' } });
// 6.03 – 6.857: back to the extreme close-up on the first giggle: the laugh breaks through, she is terrified of it
shot(6.03, 6.857, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, P = OPEN.P;
    const ex = laughEx(t, 'lf', { fear: 1, tear: 1, stream: 1, gain: 1.25, sweat: 0.5 });
    const k = pulses(sylls('lf', 6.0, 6.86), t, 0.07);
    ex.yaw = -0.32 + ex.yaw; ex.pitch = (ex.pitch || 0) - 0.25;
    cuFace(ctx, t, P, ex, Lt, { s: 2.5 * (1 + 0.03 * k + 0.06 * tl), x: 610, y: 960, voice: 'lf', tremor: 0.9, key: 'open2', bgo: { blur: 14, houseX: 220, sunX: 200 },
        hands: (c, cx, cy, s) => mouthHands(c, cx, cy, s, t, P.skin, Lt, 0.55 + 0.1 * Math.sin(t * 20) * k, { tremor: 1.6 }) });
    edgeDark(ctx, 0.3, 0.4);
}, { post: { grade: 'rgba(70,40,30,0.16)' } });
// ---------------------------------------------------------------- 6.857 – 8.57: the title, on the move — we are back where the pull-back
// left us, and the camera keeps climbing: up past the roofs, over the casuarinas, into the sky above the highlands
shot(6.857, 8.571, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 1.7), hit = Math.exp(-tl / 0.25);
    const cam = { x: lerp(20, -10, u), y: lerp(120, -560, u), z: lerp(1.42, 1.02, u) * (1 + 0.025 * hit), r: lerp(0.0, -0.01, u) };
    villageSet(ctx, t, cam, { tod: 'morning', sunX: 860, sunY: 520, dof: lerp(2.5, 0.8, u), mistLow: 1, mid: (c) => {
        lightPool(c, OPEN.x, OPEN.y, 520, '#fff0c0', 0.25);
        c.fillStyle = lg(c, 0, OPEN.y - 70, 0, OPEN.y, [[0, '#7a5a3a'], [1, '#3a2614']]); c.beginPath(); c.roundRect(OPEN.x - 190, OPEN.y - 70, 360, 70, 30); c.fill();
        figure(c, OPEN.x - 130, OPEN.y - 10, 0.5, Object.assign({ seed: 6 }, PERS.e1), idlePose(t, { dir: 1, over: { kneel: 1, handN: [150, -10], turn: 0.4, ex: { browIn: 0.8, browUp: 0.4, lookX: 0.4, frown: 0.3 } } }), LIGHTS.sun, t);
        figure(c, OPEN.x + 190, OPEN.y - 40, 0.54, Object.assign({ seed: 3 }, PERS.m1), idlePose(t + 1, { dir: -1, over: { turn: 0.3, handN: [40, 120], ex: { browIn: 0.7, lookX: -0.3, frown: 0.4 } } }), LIGHTS.sun, t);
        figure(c, OPEN.x, OPEN.y, OPEN.s, OPEN.P, Object.assign(openPose(t), { ex: laughEx(t, 'lf', { fear: 1, tear: 1, stream: 1, gain: 1.1 }) }), LIGHTS.sun, t);
    } });
    // a bird of paradise crosses the frame on the flute, close to the lens
    const bx = lerp(-200, 1300, span(tl, 0.2, 1.7)), by = 760 - Math.sin(span(tl, 0.2, 1.7) * Math.PI) * 180;
    birdOfParadise(ctx, bx, by, 1.1, t);
}, { post: { grade: 'rgba(80,60,30,0.1)' } });
// ---------------------------------------------------------------- 8.57 – 9.857: village morning, women walking to the gardens (flute → flowing track)
shot(8.571, 9.857, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, u = span(tl, 0, d), cam = { x: lerp(-90, 60, easeInOut(u, 2)), y: lerp(40, 0, u), z: lerp(1.12, 1.06, u), r: 0 };
    const wk = (x0, y, s, P, seed, o = {}) => { const tt = t + seed, x = x0 + walkDist(tt, { cad: 0.95 }) * s * (o.dir ?? 1) * 0.8 - walkDist(8.571 + seed, { cad: 0.95 }) * s * (o.dir ?? 1) * 0.8;
        return (c) => { contactShadow(c, x, y + 4, 100 * s * 2, 0.35); figure(c, x, y, s, Object.assign({ seed }, P), walkPose(tt, Object.assign({ carry: 'bilum', dir: o.dir ?? 1, turn: 0.45 }, o)), Lt, t); }; };
    const w1 = wk(260, 1700, 0.72, PERS.w1, 2), w2 = wk(60, 1610, 0.6, PERS.w2, 5), g = wk(-30, 1660, 0.62, PERS.g1, 9, { carry: null });
    villageSet(ctx, t, cam, { tod: 'morning', sunX: 860, sunY: 520, dof: 2.5,
        farPeople: (c) => { pig(c, 760, 1290, 0.2, t, -1, 3); figure(c, 980 - walkDist(t, { cad: 0.9 }) * 0.12, 1290, 0.18, Object.assign({ seed: 12 }, PERS.m1), walkPose(t, { dir: -1, turn: 0.3 }), Lt, t); },
        mid: (c) => { earthOven(c, 760, 1520, 0.45, t, { a: 0.4 }); w2(c); g(c); w1(c); pig(c, 330, 1500, 0.32, t, 1, 2); } });
}, { post: { grade: 'rgba(80,60,30,0.1)' } });
// 9.857 – 11.571: children playing by the garden fence, laughing (healthy laughter: the contrast for what follows)
function kidsLaugh(ctx, tl, t, d, a) {
    const Lt = LIGHTS.sun, cam = { x: lerp(0, 30, span(tl, 0, d)), y: 0, z: 1.0 + 0.03 * span(tl, 0, d), r: 0 };
    const k = pulses(sylls('lf', a - 0.05, a + 0.6), t, 0.1);
    soft(ctx, 'kidsbg', 6, c => villageSet(c, t, { x: cam.x * 0.5, y: -160, z: 1.3, r: 0 }, { tod: 'morning', sunX: 880, sunY: 480, noFg: true }));
    // the two children at medium distance, big in frame
    const jump = Math.max(0, Math.sin((t - a) * 7)) * 30 * Math.exp(-(t - a) * 1.2);
    L(ctx, cam, 1, () => {
        groundPlane(ctx, 1560, '#5e5a30', '#3a2a18', { seed: 21, grass: 0.8, depth: 500 }); stakeFence(ctx, -100, 1200, 1570, 160, '#4a3420', t); lightPool(ctx, 540, 1800, 700, '#fff0c0', 0.2);
        figure(ctx, 330, 1800 - jump, 1.25, Object.assign({ seed: 9 }, PERS.g1), idlePose(t, { dir: 1, over: { turn: 0.35, handN: [140, -120 - 40 * k], handF: [-60, 140], ex: laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 1.1 }), tilt: -0.08 * k } }), Lt, t);
        figure(ctx, 760, 1820, 1.3, Object.assign({ seed: 8 }, PERS.b1), idlePose(t + 0.7, { dir: -1, over: { turn: 0.4, lean: 0.1 + 0.1 * k, handN: [90, 40], handF: [-20, 60], ex: laughEx(t - 0.04, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.9 }) } }), Lt, t);
        
        kunai(ctx, 80, 1960, 300, 6, fpal('morning', 0), t, 24); kunai(ctx, 1000, 1990, 330, 7, fpal('morning', 0), t, 24);
    });
    fgFrame(ctx, t, { vines: false, left: true, right: true, s: 0.9, blur: 6, dx: -40 });
    shafts(ctx, t, { x: 820, y: -200, ang: -0.33, n: 6, a: 0.18, w: 80 });
}
shot(9.857, 11.571, (ctx, tl, t, d) => kidsLaugh(ctx, tl, t, d, 9.857), { post: { grade: 'rgba(80,60,30,0.1)' } });
// 11.571 – 13.286: opening the earth oven; steam; a woman laughs with the girl at her side (joy)
shot(11.571, 13.286, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, u = span(tl, 0, d), cam = { x: lerp(40, -30, u), y: 0, z: lerp(1.3, 1.36, u), r: 0 };
    const k = Es('lf', t, 0.1);
    soft(ctx, 'ovenbg', 5, c => villageSet(c, t, { x: cam.x, y: -120, z: 1.3, r: 0 }, { tod: 'morning', sunX: 880, sunY: 480, noFg: true }));
    L(ctx, cam, 1, () => groundPlane(ctx, 1520, '#5e5030', '#3a2a18', { seed: 23, grass: 0.5, depth: 600 }));
    L(ctx, cam, 1, () => {
        earthOven(ctx, 560, 1700, 1.2, t, { a: 0.55 });
        // the leaves are lifted: hot stones glow, steaming sweet potatoes
        ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 6; i++) { ellipse(ctx, 450 + i * 44, 1680, 30, 18); ctx.fill(); } glow(ctx, 560, 1670, 260, '#ff7a2a', 0.3, 'lighter');
        figure(ctx, 300, 1780, 0.95, Object.assign({ seed: 2 }, PERS.w1), idlePose(t, { dir: 1, over: { kneel: 1, turn: 0.5, handN: [220, 60], handF: [160, 90], ex: laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 1 }), tilt: -0.06 * k } }), Lt, t);
        figure(ctx, 820, 1800, 1.05, Object.assign({ seed: 9 }, PERS.g1), idlePose(t + 1, { dir: -1, over: { turn: 0.5, handN: [60, 40], ex: laughEx(t - 0.05, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.8 }) } }), Lt, t);
    });
    fgFrame(ctx, t, { vines: true, vineX: [990], vineL: [520], left: false, s: 0.9, blur: 6 });
}, { post: { grade: 'rgba(80,60,30,0.1)' } });
// 13.286 – 13.714: a hint. Close on her hands holding a sweet potato: a small tremor on the distant hee-hee
shot(13.286, 13.714, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, S = SKIN.w1, k = pulses(sylls('lf', 13.2, 13.7), t, 0.12);
    cuBackdrop(ctx, t, { tod: 'morning', key: 'hint', blur: 14, house: false });
    const tr = tremor(t, 0.4 + 2.2 * k, 7);
    ctx.save(); ctx.translate(540 + tr.x * 2.5, 980 + tr.y * 2.5); ctx.rotate(tr.r * 4);
    // the sweet potato, then two hands cupped under it (palms up, fingers curling round), forearms from below
    ctx.fillStyle = rg(ctx, -40, -60, 10, 230, [[0, '#c27a52'], [0.6, '#8a4430'], [1, '#3a1a10']]); ctx.beginPath(); ctx.ellipse(0, -40, 230, 125, -0.12, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(40,10,5,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-120 + i * 40, -40, 110, -0.7, 0.7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,40,20,0.5)'; for (let i = 0; i < 9; i++) { ellipse(ctx, -150 + i * 36, -20 + Math.sin(i * 2) * 50, 6, 4); ctx.fill(); }
    hand(ctx, -150, 60, 1.6, 0.95, 1, S, Lt, { curl: 0.55, back: false, armLen: 700 });
    hand(ctx, 170, 70, 1.6, -0.95, -1, S, Lt, { curl: 0.55, back: false, armLen: 700 });
    ctx.restore();
    edgeDark(ctx, 0.3, 0.4);
}, { post: { grade: 'rgba(60,40,30,0.18)' } });
// ---------------------------------------------------------------- symptoms (13.714 – 20.571), the 3-3-2 theme drives the cuts
// 13.714 – 15.429 "It began with trembling.": by the hearth she knots the string of a net bag. Close on her hands —
// sharp — her face soft behind; the tremor grows on each percussion accent; on the bar (14.571) focus racks to her face
shot(13.714, 15.429, (ctx, tl, t, d) => {
    const Lt = LIGHTS.fire, P = OPEN.P, S = P.skin, u = span(tl, 0, d), rack = easeInOut(span(t, 14.5, 14.95), 2);
    const acc = evPulse('perc', t, 0.08), trk = 0.8 + 1.4 * acc + 0.8 * u, dr = drift(t, 6, 3);
    hutInterior(ctx, t, { x: 60, y: 120, z: 1.6, r: 0 }, { fx: 900, fy: 1700, fs: 1.0 });
    soft(ctx, 'tremb_bg', 8, x => { x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 0, W, H); }, 1);
    // her face: soft while we look at the hands, sharp after the rack
    const fexp = { browIn: 0.6 + 0.4 * rack, browUp: 0.3 * rack, lookY: lerp(0.7, 0.2, rack), lookX: lerp(0.3, -0.2, rack), frown: 0.3, press: 0.5, wide: 0.3 * rack, yaw: 0.3, pitch: lerp(0.35, 0.05, rack), tear: 0.3 * rack };
    const drawFace = x => face(x, 700 + dr.x, 520 + dr.y, 1.35, P, Object.assign({ blink: blinkAt(t, 3) }, fexp), Lt, t, {});
    const fb = Math.round(lerp(9, 1, rack)); if (fb > 1) soft(ctx, 'tremb_f', fb, drawFace); else drawFace(ctx);
    // the hands with the string: sharp first, then soft
    const drawHands = x => { const tr = tremor(t, trk, 7), tr2 = tremor(t + 2, trk, 9);
        x.strokeStyle = '#c8a066'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(250 + tr.x * 4, 1000 + tr.y * 4); x.bezierCurveTo(370, 1100 + tr.y * 6, 550, 960 + tr2.y * 6, 700 + tr2.x * 4, 1030 + tr2.y * 4); x.stroke();
        x.beginPath(); x.moveTo(700 + tr2.x * 4, 1030 + tr2.y * 4); x.quadraticCurveTo(820, 1200, 780, 1500); x.stroke();
        bilum(x, 780, 1480, 1.2, t, 1, { full: false });
        hand(x, 250 + tr.x * 4, 1030 + tr.y * 4, 1.75, 0.75 + tr.r * 4, 1, S, Lt, { curl: 0.55 + 0.1 * Math.sin(t * 23) * acc, back: true, armLen: 520 });
        hand(x, 700 + tr2.x * 4, 1060 + tr2.y * 4, 1.7, -0.65 + tr2.r * 4, -1, S, Lt, { curl: 0.6, back: true, armLen: 520 }); };
    const hb = Math.round(lerp(1, 6, rack)); if (hb > 1) soft(ctx, 'tremb_h', hb, drawHands); else drawHands(ctx);
    glow(ctx, 900, 1500, 600, '#ff8a3a', 0.2 * flick(t, 3), 'lighter');
    edgeDark(ctx, 0.4, 0.5);
}, { post: { grade: 'rgba(80,40,20,0.2)' } });
// 15.429 – 17.143 "Then they lost their balance.": the path to the gardens. The camera tracks beside her at hip height;
// her daughter holds her hand and tries to steady her; on each percussion accent the gait lurches
shot(15.429, 17.143, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, P = OPEN.P, u = span(tl, 0, d), G = Object.assign({ seed: 9 }, PERS.g1);
    const lurch = evPulse('perc', t, 0.18), xw = 380 + walkDist(tl, { cad: 0.62, ataxia: 1 }) * 0.6 * 0.5;
    const cam = { x: xw - 470 + 20 * fbm(t * 0.6, 3), y: 230, z: 1.22, r: 0.008 * Math.sin(t * 1.3) };
    villageSet(ctx, t, cam, { tod: 'day', sunX: 880, sunY: 460, dof: 3, mistLow: 0.6, mid: (c) => {
        figure(c, xw + 520, 1560, 0.42, Object.assign({ seed: 6 }, PERS.e1), idlePose(t, { dir: -1, over: { turn: 0.5 * span(tl, 0.6, 1.0), ex: { browIn: 0.8, browUp: 0.5, wide: 0.3, lookX: -0.4 } } }), Lt, t);
    }, near: (c) => {
        const y = 1820;
        contactShadow(c, xw, y + 4, 120, 0.4); contactShadow(c, xw + 230, y + 14, 90, 0.35);
        // her daughter walks a step ahead, reaching back: their hands meet (the girl steadies her on each lurch)
        const m = figure(c, xw, y, 0.9, P, walkPose(tl, { cad: 0.62, ataxia: 1, tremor: 0.9 + lurch, turn: 0.3, lean: 0.2 * lurch, ex: { browIn: 0.8, lookY: 0.45 - 0.3 * lurch, wide: 0.2 + 0.5 * lurch, press: 0.3, jaw: 0.1 * lurch }, over: { handN: [150, 260 - 30 * lurch], handF: [-60, 200] } }), Lt, t);
        figure(c, xw + 230, y + 10, 0.78, G, walkPose(tl + 0.3, { cad: 0.62, dir: 1, turn: 0.1, ex: { browIn: 0.8, browUp: 0.4 + 0.4 * lurch, lookX: -0.7, wide: 0.3 + 0.4 * lurch }, over: { handF: [-150, -100 - 50 * lurch], lean: -0.05 - 0.1 * lurch } }), Lt, t);
    }, fg: { s: 0.7 } });
}, { post: { grade: 'rgba(80,60,30,0.1)' } });
// 17.143 – 18.857 "Their bodies stopped obeying them.": her foot catches (17.57, a percussion accent); she pitches forward;
// her husband steps in and catches her under the arms; they sink to their knees together
shot(17.143, 18.857, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, P = OPEN.P, M = Object.assign({ seed: 3 }, PERS.m1);
    const trip = easeIn(span(t, 17.5, 17.75), 2), fall = easeInOut(span(t, 17.55, 18.0), 2), catchK = easeOut(span(t, 17.8, 18.05), 3), kneel = easeInOut(span(t, 18.1, 18.75), 2);
    const x = 400 + 70 * fall, mx = lerp(960, 720, easeOut(span(t, 17.45, 17.9), 2));
    const cam = { x: 60, y: 300 - 60 * kneel, z: 1.5 + 0.1 * catchK, r: -0.02 * fall * (1 - kneel) };
    villageSet(ctx, t, cam, { tod: 'day', sunX: 880, sunY: 460, dof: 3.5, mistLow: 0.5, near: (c) => {
        const y = 1820;
        contactShadow(c, x, y + 4, 140, 0.45); contactShadow(c, mx, y + 4, 140, 0.45);
        figure(c, mx, y, 0.9, M, idlePose(t, { dir: -1, over: { lean: 0.3 * catchK + 0.1 * kneel, turn: 0.35, kneel: kneel * 0.9, handN: [-150 + 20 * kneel, 40 + 40 * kneel], handF: [-110, 90 + 40 * kneel],
            ex: { browIn: 0.9, browUp: 0.5, wide: 0.5 * (1 - kneel), lookX: -0.5, lookY: 0.3 + 0.3 * kneel, jaw: 0.2 * catchK * (1 - kneel), frown: 0.3 } } }), Lt, t);
        figure(c, x, y, 0.9, P, walkPose(tl * 0.5, { cad: 0.6, ataxia: 1, tremor: 1.4, turn: 0.35, ex: { browIn: 1, browUp: 0.6, wide: 0.7 * fall, open: 1.2, jaw: 0.25 * fall, lookX: 0.4, lookY: -0.2 * trip } ,
            over: { lean: 0.15 + 0.5 * fall * (1 - kneel * 0.7), kneel, handN: [150, 20 - 80 * fall + 60 * kneel], handF: [120, -30 * fall + 80 * kneel], footN: [lerp(120, 60, fall), -30 * trip * (1 - fall)], tilt: -0.1 * fall } }), Lt, t);
    }, fg: { s: 0.65 } });
}, { post: { grade: 'rgba(80,60,30,0.1)' } });
// 18.857 – 19.714: over the husband's shoulder — she tries to speak; her jaw trembles, her eyes dart (the laugh is coming)
shot(18.857, 19.714, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, P = OPEN.P, acc = evPulse('perc', t, 0.07);
    const ex = { browIn: 1, browUp: 0.6, wide: 0.5 + 0.3 * acc, jaw: 0.08 + 0.12 * Math.abs(Math.sin(t * 31)), smile: 0.2, press: 0.2, lookX: -0.5 + 0.3 * Math.sign(Math.sin(t * 6)), tear: 0.5, stream: 0.3, sweat: 0.5, shoulders: 0.3 * acc, yaw: -0.3, pitch: 0.12, asym: 0.4 };
    cuFace(ctx, t, P, ex, Lt, { s: 2.0 * (1 + 0.04 * span(tl, 0, 0.86)), x: 650, y: 900, tremor: 1.2, key: 'try', bgo: { tod: 'day', blur: 14, houseX: 860 } });
    // the husband's head and shoulder, out of focus, filling the left of frame
    soft(ctx, 'ots', 10, x => face(x, 30, 1150, 2.6, Object.assign({ seed: 3 }, PERS.m1), { yaw: 0.5, lookX: 0.5, blink: 0 }, LIGHTS.shade, t, {}));
    edgeDark(ctx, 0.3, 0.4);
}, { post: { grade: 'rgba(70,50,30,0.14)' } });
// 19.714 – 20.571: the giggle run-in — rapid cuts between her laughing face and her relatives' reactions, on each syllable
const RUNIN = [19.714, 19.929, 20.043, 20.143, 20.258, 20.357, 20.472];
shot(19.714, 20.571, (ctx, tl, t) => {
    let i = 0; for (let k = 0; k < RUNIN.length; k++) if (t >= RUNIN[k] - 0.01) i = k;
    const who = [0, 1, 0, 2, 0, 3, 0][i], tc = t - RUNIN[i], Lt = LIGHTS.sun, punch = Math.exp(-tc / 0.08);
    if (who === 0) { const ex = laughEx(t, 'lf', { fear: 1, tear: 1, stream: 1, gain: 1.3, yaw: [-0.3, 0, 0.25, 0, -0.15, 0, 0.3][i] }); ex.pitch -= [0.2, 0, -0.1, 0, 0.3, 0, 0.1][i];
        cuFace(ctx, t, OPEN.P, ex, Lt, { s: (2.0 + 0.3 * (i / 6)) * (1 + 0.05 * punch), x: 540 + [80, 0, -70, 0, 40, 0, -50][i], y: 900 + [60, 0, -40, 0, 80, 0, 20][i], voice: 'lf', tremor: 1, key: 'run0', bgo: { tod: 'day', blur: 14, houseX: 860 }, fo: {} }); }
    else {
        const P = [null, PERS.e1, PERS.b1, PERS.m1][who], ex = { browIn: 0.9, browUp: 0.7, wide: 0.6, open: 1.2, jaw: 0.15, lookX: who === 2 ? 0.3 : -0.3, frown: 0.3, yaw: [0, 0.35, -0.4, 0.3][who], pitch: [0, 0.2, -0.15, 0.1][who] };
        cuFace(ctx, t, Object.assign({ seed: 6 + who }, P), ex, Lt, { s: 1.7 * (1 + 0.04 * punch), x: who === 2 ? 600 : 480, y: 900, key: 'run' + who, bgo: { tod: 'day', blur: 14, houseX: who === 1 ? 200 : 860 } });
    }
    edgeDark(ctx, 0.3, 0.4);
    if (tc < 0.05) flash(ctx, (1 - tc / 0.05) * 0.07, '255,240,220');
}, { post: { grade: 'rgba(70,50,30,0.14)' } });
