// ============================================================================
// THE STROKE · shots, scenes 1-3 (0 - 16.875 s). Every cut sits on a bar line computed from BM.bars (never from
// rounded frame counts). Scene 1: breakfast, the cup slips at 4.6875 (bar 2 beat 3; the driver freezes there).
// Scene 2: FACE / ARM / SPEECH. Scene 3: into the eye, the artery tree, the clot lodges on the 15.000 downbeat.
// ============================================================================
'use strict';
const B_ = i => BM.bars[i];
const ST_GR = { warm: 'rgba(255,170,90,0.16)', cool: 'rgba(40,70,160,0.26)', hosp: 'rgba(110,160,220,0.16)', rehab: 'rgba(255,214,160,0.14)', dark: 'rgba(30,40,90,0.2)' };
const stShW = P => 330 * (P.female ? 0.95 : 1.1);
function stRoot(P, x, y, s, sd) { return [x + sd * stShW(P) * 0.76 * s, y + 378 * s]; }
function stCam(keys, lt, t, k = 0.006) { const c = camAt(lt, keys); c.z *= 1 + kickZ(t, k); return c; }
// speech: a jaw that opens on syllables between a and b
function stSpeak(t, a, b, k = 0.24, rate = 13.5) { if (t < a || t > b) return 0; const u = t - a; return k * Math.abs(Math.sin(u * rate)) * (0.65 + 0.35 * Math.sin(u * 4.7 + 1)) * smooth(clamp(u / 0.08)) * smooth(clamp((b - t) / 0.08)); }
function exMix(a, b, u) { const o = Object.assign({}, a); for (const k in b) { const va = a[k] ?? TT_EX0[k] ?? 0, vb = b[k]; o[k] = typeof vb === 'number' ? lerp(typeof va === 'number' ? va : 0, vb, u) : (u > 0.5 ? vb : va); } return o; }
function exAdd(e, d) { const o = Object.assign({}, e); for (const k in d) o[k] = (o[k] || 0) + d[k]; return o; }
// the laugh, driven by the hook notes (each lead note opens the jaw and lifts the shoulders)
function stLaugh(t, k = 1, delay = 0) { const p = pls(LEADS, t - delay, 0.11); return exAdd(ST_EX.laugh, { jaw: (0.22 * p - 0.08) * k, shoulders: 0.18 * p * k, squint: 0.1 * p * k, pitch: -0.03 * p * k }); }
function stKitchenSoft(ctx, cam, t, key, d, depth = 0.55, o = {}) { soft(ctx, key, d, x => layer(x, cam, depth, () => stKitchenBack(x, t, o))); }

// ---------------------------------------------------------------- SCENE 1 · breakfast (0 - 5.625)
// 1A: the two-shot, both laughing; the wall clock reads 7:42
shot(0, B_(1), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: -10, y: 0 }], [1.875, { z: 1.05, x: 10, y: -8 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k1a', 2.2, 0.55, { clock: [300, 300, 82], winX: 840, kettleX: 120 });
    layer(ctx, cam, 0.85, () => {
        const ed = stLaugh(t, 1, 0.03); ed.yaw = -0.22; ed.lookX = -0.45; ed.roll = -0.04;
        ttFace(ctx, 720, 690, 0.58, DAVID, ed, ST_LT.kitchen, t);
        stTable(ctx, 1110, t, { runX: 520 });
        stPlate(ctx, 760, 1190, 0.9, 1); stMug(ctx, 930, 1200, 0.62, 0);
        // his hands on the table: one round the mug (screen right), one flat (screen left)
        const [rx, ry] = stRoot(DAVID, 720, 690, 0.58, 1); stArm(ctx, rx, ry, 900, 1170, 0.58, 1, DAVID, ST_LT.kitchen, { bend: -1, curl: 0.55, l1: 300, l2: 290 });
    });
    layer(ctx, cam, 1.12, () => {
        const em = stLaugh(t, 1.1, 0.06); em.yaw = 0.26; em.lookX = 0.55; em.roll = 0.05;
        ttFace(ctx, 230, 930, 0.8, MAYA, em, ST_LT.kitchen, t);
        stTable(ctx, 1290, t, { runX: 40, x0: -200, x1: 520 });
        stPlate(ctx, 300, 1380, 1.1, 1);
        const [rx, ry] = stRoot(MAYA, 230, 930, 0.8, 1); stArm(ctx, rx, ry, 470, 1320, 0.8, 1, MAYA, ST_LT.kitchen, { bend: -1, curl: 0.4 });
    });
    glow(ctx, 900, 420, 520, '#ffd8a0', 0.22);
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: '1A breakfast two-shot' });
// 1B: David closer, laughing, lifts his coffee; the clock over his shoulder
shot(B_(1), B_(2), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.02, x: 0, y: 0 }], [1.875, { z: 1.09, x: -14, y: -10 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k1b', 2.6, 0.5, { clock: [250, 360, 90], winX: 900, kettleX: 520 });
    layer(ctx, cam, 1, () => {
        const lift = easeInOut(span(lt, 0.25, 1.15), 2), puzzled = smooth(span(lt, 1.45, 1.8));
        let e = stLaugh(t, 1 - 0.7 * lift, 0.02); e.yaw = 0.14; e.lookX = 0.3 - 0.2 * lift; e.lookY = 0.12 * lift;
        e = exMix(e, Object.assign({}, ST_EX.puzzled, { yaw: 0.08, lookX: -0.1, lookY: 0.2 }), puzzled);
        ttFace(ctx, 600, 700, 0.86, DAVID, e, ST_LT.kitchen, t);
        stTable(ctx, 1330, t, { runX: 300 });
        stPlate(ctx, 820, 1420, 1.1, 1);
        // the cup in his right hand (screen left) rises to chest height
        const hx = lerp(330, 380, lift), hy = lerp(1300, 1110, lift);
        stMug(ctx, hx + 30, hy + 64, 0.9, -0.05 * lift);
        const [rx, ry] = stRoot(DAVID, 600, 700, 0.86, -1); stArm(ctx, rx, ry, hx, hy, 0.86, -1, DAVID, ST_LT.kitchen, { bend: 1, curl: 0.62, spread: 0.02, l1: 300, l2: 290 });
        const [lx_, ly_] = stRoot(DAVID, 600, 700, 0.86, 1); stArm(ctx, lx_, ly_, 900, 1360, 0.86, 1, DAVID, ST_LT.kitchen, { bend: -1, curl: 0.3 });
    });
    // Maya's shoulder, out of focus in the foreground (over-the-shoulder)
    soft(ctx, 'k1bm', 5, x => layer(x, cam, 1.4, () => { x.fillStyle = lg(x, 900, 900, 1200, 900, [[0, '#8a6420'], [1, '#c8902e']]); ellipse(x, 1120, 1500, 260, 520); x.fill(); x.fillStyle = '#2a1a14'; ellipse(x, 1180, 760, 180, 260); x.fill(); }));
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: '1B the coffee' });
// 1C: closer, lit from the window side: the cup slips from his right hand and hits the table on 4.6875 (the driver
// freezes there); the clock over his shoulder reads 7:42
const ST_CUP_T = BT(2, 2);
shot(B_(2), B_(3), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.02, x: 10, y: 0 }], [ST_CUP_T - B_(2), { z: 1.1, x: -10, y: 30 }]], lt, t, 0.004);
    stKitchenSoft(ctx, cam, t, 'k1c', 3, 0.5, { clock: false, winX: 220, kettleX: 640 });
    layer(ctx, cam, 0.7, () => stClock(ctx, 840, 300, 110, t));
    layer(ctx, cam, 1, () => {
        const blank = smooth(span(t, ST_CUP_T - 0.7, ST_CUP_T - 0.3));
        const e = exMix(Object.assign({}, ST_EX.warm, { yaw: -0.12, lookX: -0.2 }), Object.assign({}, ST_EX.puzzled, { droop: 0.25, dSide: -1, yaw: -0.05, lookX: 0, lookY: 0.15 }), blank);
        ttFace(ctx, 580, 640, 0.82, DAVID, e, ST_LT.kitchenL, t);
        const ty = 1160; stTable(ctx, ty, t); stPlate(ctx, 820, 1240, 1.0, 1);
        const loosen = smooth(span(t, ST_CUP_T - 0.5, ST_CUP_T - 0.27)), fall = span(t, ST_CUP_T - 0.27, ST_CUP_T);
        const tremble = (t > ST_CUP_T - 0.9 ? 5 * Math.sin(t * 41) * (1 - fall) : 0);
        const hx = 360 + tremble, hy = 1020 + 40 * loosen;
        // the cup: held, slipping, falling (gravity), on its side at impact
        const g = fall * fall, cupX = lerp(hx + 30, hx + 120, fall), cupY = lerp(hy + 64 + 30 * loosen, ty + 30, g), rot = lerp(0.15 * loosen, 1.4, Math.pow(fall, 1.4));
        stMug(ctx, cupX, cupY, 0.9, rot);
        const ds = t - ST_CUP_T; if (ds > 0) { const r = rngFrom(5); for (let k = 0; k < 22; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), v = 240 + r() * 460, px = cupX + Math.cos(a) * v * ds, py = ty + 20 + Math.sin(a) * v * ds + 900 * ds * ds, rr = 4 + r() * 10;
                ctx.fillStyle = 'rgba(92,52,24,0.9)'; ellipse(ctx, px, py, rr, rr * 0.8); ctx.fill(); ctx.fillStyle = 'rgba(255,220,180,0.45)'; ellipse(ctx, px - rr * 0.3, py - rr * 0.3, rr * 0.3, rr * 0.25); ctx.fill(); }
            ctx.fillStyle = 'rgba(70,40,18,0.85)'; ellipse(ctx, cupX - 40, ty + 46, 140 * clamp(ds * 8), 22 * clamp(ds * 8)); ctx.fill(); }
        const [rx, ry] = stRoot(DAVID, 580, 640, 0.82, -1); stArm(ctx, rx, ry, hx, hy, 0.82, -1, DAVID, ST_LT.kitchenL, { bend: 1, curl: lerp(0.62, 0.35, loosen), spread: 0.03, l1: 300, l2: 290 });
        const [lx_, ly_] = stRoot(DAVID, 580, 640, 0.82, 1); stArm(ctx, lx_, ly_, 860, 1200, 0.82, 1, DAVID, ST_LT.kitchenL, { bend: -1, curl: 0.3 });
    });
}, { post: { grade: ST_GR.warm, vig: 0.9 }, name: '1C the cup slips' });

// ---------------------------------------------------------------- SCENE 2 · the signs (5.625 - 11.25)
// 2A FACE: close-up, the right side of his face droops on the downbeat
shot(B_(3), B_(4), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0 }], [1.875, { z: 1.08, y: -20 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k2a', 4, 0.5, { clock: [880, 260, 80], winX: 260 });
    layer(ctx, cam, 1, () => {
        const d = easeOut(span(lt, 0.02, 0.6), 2);
        const e = exMix(Object.assign({}, ST_EX.puzzled), ST_EX.droop, d); e.yaw = 0.06; e.lookX = 0.15 * Math.sin(lt * 2.3); e.jaw = (e.jaw || 0) + stSpeak(lt, 0.9, 1.7, 0.12, 9);
        ttFace(ctx, 540, 760, 1.42, DAVID, e, ST_LT.kitchen, t);
    });
    grade(ctx, 'rgba(60,90,170,1)', 0.12 * smooth(span(lt, 0.2, 1.6)), 'soft-light');
}, { post: { grade: ST_GR.warm, vig: 1 }, name: '2A FACE' });
// 2B ARM: he tries to lift both arms; his right one drifts down
shot(B_(4), B_(5), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, y: 0 }], [1.875, { z: 1.05, y: 10 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k2b', 3.5, 0.5, { clock: [200, 300, 80], winX: 820 });
    layer(ctx, cam, 1, () => {
        const up = easeInOut(span(lt, 0.1, 0.75), 2), drop = easeInOut(span(lt, 0.85, 1.8), 2);
        const e = Object.assign({}, ST_EX.droop, ST_EX.fear, { droop: 1, dSide: -1, lookX: -0.35 * drop, lookY: 0.25 * drop, yaw: -0.08 * drop });
        const x = 540, y = 600, s = 0.8;
        ttFace(ctx, x, y, s, DAVID, e, ST_LT.kitchen, t);
        const tr = Math.sin(t * 37) * 7 * up;
        // healthy left arm (screen right) held out in front at chest height
        const [r1x, r1y] = stRoot(DAVID, x, y, s, 1); stArm(ctx, r1x, r1y, lerp(800, 700, up), lerp(1550, 1080, up), s, 1, DAVID, ST_LT.kitchen, { bend: -1, curl: 0.3, spread: 0.04, back: false, wrist: -0.1 });
        // weak right arm (screen left) rises less, trembles, sinks and turns inward
        const hx = lerp(280, 380, up) - 30 * drop + tr * 0.5, hy = lerp(1550, 1100, up) + 280 * drop + tr;
        const [r2x, r2y] = stRoot(DAVID, x, y, s, -1); stArm(ctx, r2x, r2y, hx, hy, s, -1, DAVID, ST_LT.kitchen, { bend: 1, curl: 0.3 + 0.25 * drop, spread: 0.04, back: drop > 0.5, wrist: 0.1 + 0.5 * drop });
    });
}, { post: { grade: ST_GR.warm, vig: 1 }, name: '2B ARM' });
// 2C SPEECH: he tries to speak; her smile stops
shot(B_(5), B_(6), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0 }], [1.875, { z: 1.06, x: 20 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k2c', 3, 0.5, { clock: [540, 250, 76], winX: 900 });
    layer(ctx, cam, 1, () => {
        const ed = Object.assign({}, ST_EX.droop, { yaw: 0.2, lookX: 0.4, jaw: 0.08 + stSpeak(lt, 0.15, 1.75, 0.3, 11), browUp: 0.6, browIn: 0.7 });
        ttFace(ctx, 320, 760, 0.74, DAVID, ed, ST_LT.kitchen, t);
        const fade = smooth(span(lt, 0.35, 1.1));
        const em = exMix(Object.assign({}, ST_EX.warm), ST_EX.alarm, fade); em.yaw = -0.24; em.lookX = -0.45; em.roll = -0.03 * fade;
        ttFace(ctx, 800, 840, 0.76, MAYA, em, ST_LT.kitchen, t);
        stTable(ctx, 1330, t, { runX: 420 });
        // she reaches towards him as the smile goes
        const reach = easeInOut(span(lt, 0.9, 1.6), 2), [rx, ry] = stRoot(MAYA, 800, 840, 0.76, -1);
        stArm(ctx, rx, ry, lerp(640, 470, reach), lerp(1360, 1150, reach), 0.76, -1, MAYA, ST_LT.kitchen, { bend: 1, curl: 0.35, spread: 0.05 });
        // his slurred words: soft broken sound-rings from his mouth (no text)
        for (let k = 0; k < 3; k++) { const u = ((lt * 1.6 + k / 3) % 1); if (lt < 0.15 || lt > 1.8) continue; ctx.strokeStyle = `rgba(255,240,220,${0.35 * (1 - u)})`; ctx.lineWidth = 4; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.arc(330, 940, 40 + 120 * u, -0.6, 0.6); ctx.stroke(); ctx.setLineDash([]); }
    });
}, { post: { grade: ST_GR.warm, vig: 1 }, name: '2C SPEECH' });

// ---------------------------------------------------------------- SCENE 3 · into the brain (11.25 - 16.875)
// 3A: into his eye; the pupil opens into the dark; the retina's vessels become the brain's arteries
shot(B_(6), B_(7), (ctx, lt, t, dur) => {
    const u = easeIn(span(lt, 0, dur), 2.2), s = lerp(3.2, 15, u), e = Object.assign({}, ST_EX.fear, { droop: 1, dSide: -1, lookX: 0, lookY: 0, yaw: 0, blink: 0 });
    const ey = 860, ex_ = 540;
    ctx.fillStyle = '#120a08'; ctx.fillRect(0, 0, W, H);
    ttFace(ctx, ex_ - 64 * s, ey + 2 * s, s, DAVID, e, ST_LT.kitchen, t, { still: true });
    // the pupil dilates and swallows the frame
    const pr = 12 * DAVID.eyeS * s * lerp(1, 1.6, u) * (1 + 0.05 * heartP(t));
    const pup = clamp((pr - 200) / 900);
    ctx.fillStyle = rg(ctx, ex_, ey, pr * 0.2, pr * 1.15, [[0, '#020206'], [0.85, '#04040a'], [1, 'rgba(4,4,10,0)']]); ellipse(ctx, ex_, ey, pr * 1.15, pr * 1.15); ctx.fill();
    // red vessels branching in the dark (a promise of the next shot)
    if (pup > 0) { ctx.save(); ctx.translate(ex_, ey); ctx.globalAlpha = pup; ctx.lineCap = 'round'; const r = rngFrom(66);
        for (let k = 0; k < 7; k++) { let a = r() * TAU, x = 0, y = 0, w = 10 + 8 * pup; ctx.strokeStyle = 'rgba(200,40,50,0.8)'; for (let j = 0; j < 8; j++) { const nx = x + Math.cos(a) * 70 * (1 + pup), ny = y + Math.sin(a) * 70 * (1 + pup); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke(); x = nx; y = ny; a += (r() - 0.5) * 0.9; w *= 0.82; } }
        ctx.restore(); glow(ctx, ex_, ey, 600, '#ff3a3a', 0.2 * pup); }
}, { post: { grade: ST_GR.dark, vig: 1 }, name: '3A into the eye' });
// 3B: the artery tree; the clot slides in and lodges on the 15.000 downbeat; flow stops beyond it
const ST_CLOT_T = B_(8);
shot(B_(7), B_(9), (ctx, lt, t, dur) => {
    const cp = ST_CLOT_SEG.pts[0], fy = c => c;   // aim the camera at the clot, keep it above the caption
    const aim = (z, sy) => ({ x: cp[0] - W / 2 - (W / 2 - W / 2) / z, y: cp[1] - H / 2 - (sy - H / 2) / z, z });
    const k0 = { x: 0, y: 200, z: 1.0 }, k1 = aim(1.35, 760), k2 = aim(1.55, 760);
    const cam = stCam([[0, k0], [ST_CLOT_T - B_(7) - 0.2, k1], [dur, k2]], lt, t, 0.008);
    stTissue(ctx, t, 'a', {});
    let clot = null; layer(ctx, cam, 1, () => { clot = stArteries(ctx, t, { tClot: ST_CLOT_T }); });
    ttMedSpecks(ctx, t, 40, '#8ab4ff', 0.25, 7);
    // come out of the pupil: the dark iris opens from the centre over the first 0.3 s
    const o = 1 - smooth(span(lt, 0, 0.32)); if (o > 0) { ctx.save(); ctx.fillStyle = `rgba(2,2,6,${o})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 860, 1400 * (1 - o), 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); }
    // on the clot: a short cold flash and the downstream region darkening
    flash(ctx, 0.25 * hit(t, ST_CLOT_T, 0.02, 0.12), '255,80,80');
}, { post: { grade: ST_GR.cool, vig: 0.9, grain: 0.07 }, name: '3B the clot' });
