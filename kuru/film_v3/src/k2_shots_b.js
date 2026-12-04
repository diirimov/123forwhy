// ============================================================================
// KURU V2 film · shots, part B (20.571 – 34.286 s): the laugh hook and the inside of the brain.
// Laugh hook (bars 13–16): the flute plays steps 0–11 of each bar (flowing camera through the hamlet), the giggle answers
// at 21.857 / 23.571 / 25.286 (punch-in close-ups, one per sufferer), the run at 26.571–27.33 (rapid cuts), then the
// face-to-brain transition on the bar-17 downbeat (27.429). Laugh drive (bars 17–20): the brain, the cerebellum, the
// prion chain reaction on the percussion, plaques, and the holes punched on the laugh-break hits.
// ============================================================================
'use strict';
const SUFF = { w: OPEN.P, g: Object.assign({ seed: 9 }, PERS.g1), e: Object.assign({ seed: 6 }, PERS.e1) };
// a sufferer's laugh with the full fear layer
const sufEx = (t, k = 1, o = {}) => laughEx(t, 'lf', Object.assign({ fear: 1, tear: 1, stream: 1, gain: 1.2 * k, sweat: 0.5 }, o));
// ---------------------------------------------------------------- 20.571 – 21.857: impact; her whole body laughs; the camera orbits on the flute
shot(20.571, 21.857, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, u = easeInOut(span(tl, 0, d), 2), hit = Math.exp(-tl / 0.2);
    const cam = { x: lerp(-40, 40, u) + 100, y: 230 - 30 * hit, z: 1.9 * (1 + 0.08 * hit), r: lerp(-0.02, 0.02, u) };
    const k = Es('lf', t, 0.15) + 0.4 * evPulse('kick', t, 0.1);
    villageSet(ctx, t, cam, { tod: 'day', sunX: 880, sunY: 460, dof: 4, mid: (c) => {
        figure(c, 470, 1640, 0.62, Object.assign({ seed: 6 }, PERS.e1), idlePose(t, { dir: 1, over: { lean: -0.12, turn: 0.4, handN: [120, 40], ex: { browIn: 1, browUp: 0.6, wide: 0.5, open: 1.2, lookX: 0.4, jaw: 0.1 } } }), Lt, t);
        contactShadow(c, 640, 1664, 160, 0.45);
        figure(c, 640, 1660, 0.66, OPEN.P, idlePose(t, { dir: -1, over: { kneel: 1, lean: 0.25 + 0.15 * k, tremor: 1.3, turn: 0.2, handN: [80, -120 - 40 * k], handF: [140, 40], tilt: 0.1 * Math.sin(t * 9) * k, ex: sufEx(t) } }), Lt, t);
        figure(c, 820, 1640, 0.64, Object.assign({ seed: 3 }, PERS.m1), idlePose(t + 2, { dir: -1, over: { lean: -0.08, turn: 0.4, handN: [-60, 120], ex: { browIn: 0.9, frown: 0.4, wide: 0.4, lookX: -0.5 } } }), Lt, t);
    } });
}, { post: { grade: 'rgba(80,50,30,0.12)' }, flash: 0.45 });
// punch-in close-ups on the giggle answers (one per sufferer); start = the answer's first syllable
function answerCU(ctx, tl, t, who, o = {}) {
    const P = SUFF[who], Lt = o.Lt || LIGHTS.sun, punch = Math.exp(-tl / 0.12);
    const ex = sufEx(t, 1.05, { yaw: o.yaw || 0, side: o.side ?? 1 }); ex.pitch += o.pitch || 0; ex.roll = (ex.roll || 0) + (o.roll || 0);
    cuFace(ctx, t, P, ex, Lt, { s: (o.s ?? 2.3) * (1 + 0.07 * punch + 0.04 * tl), x: o.x ?? 540, y: o.y ?? 880, voice: 'lf', tremor: 1.1, key: 'ans' + who, bgo: o.bgo || { tod: 'day', blur: 14, houseX: 860 },
        hands: o.hands ? (c, cx, cy, s) => mouthHands(c, cx, cy, s, t, P.skin, Lt, o.hands, { tremor: 1.4 }) : null });
    if (o.fg) o.fg(ctx);
    edgeDark(ctx, 0.3, 0.42);
}
shot(21.857, 22.25, (ctx, tl, t) => answerCU(ctx, tl, t, 'w', { hands: 0.5, yaw: -0.35, pitch: -0.3, x: 640, y: 980, s: 2.4, roll: -0.05, side: -1 }), { flash: 0.12 });
// 22.25 – 23.571: flowing through the banana leaves to find the girl, held by her mother, laughing and frightened
shot(22.25, 23.571, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sunL, u = easeInOut(span(tl, 0, d), 2);
    const cam = { x: lerp(-60, 40, u), y: 330, z: lerp(1.85, 1.75, u), r: lerp(0.03, 0, u) };
    villageSet(ctx, t, cam, { tod: 'day', sunX: 300, sunY: 460, dof: 4, noFg: true, near: (c) => {
        const y = 1800; contactShadow(c, 560, y + 4, 220, 0.45);
        figure(c, 450, y, 0.8, Object.assign({ seed: 5 }, PERS.w2), idlePose(t, { dir: 1, over: { kneel: 1, turn: 0.45, lean: 0.15, handN: [210, -110], handF: [190, 10], ex: { browIn: 1, browUp: 0.6, tear: 0.6, stream: 0.4, lookX: 0.5, lookY: -0.1, press: 0.4 } } }), Lt, t);
        figure(c, 650, y + 6, 0.76, SUFF.g, idlePose(t, { dir: -1, over: { lean: 0.18, tremor: 1.2, turn: 0.2, handN: [60, -40], handF: [-40, 80], ex: sufEx(t, 1, { side: -1 }) } }), Lt, t);
    } });
    // leaves sweep past the lens as we move
    soft(ctx, 'sweep', 5, x => { const r = rngFrom(31); for (let i = 0; i < 3; i++) { const px = lerp(1000, -500, u) + i * 520 + r() * 80; bananaLeaf3(x, px, 2200, -0.3 + r() * 0.6, 1300, 0.4, { leaf: '#0e2414', lite: '#1a3a1e', stem: '#08140a', rib: 'rgba(150,200,120,0.12)' }, r, t, i); } });
}, { post: { grade: 'rgba(80,50,30,0.12)' } });
shot(23.571, 23.97, (ctx, tl, t) => answerCU(ctx, tl, t, 'g', { s: 2.3, yaw: 0.33, pitch: 0.3, x: 440, y: 860, roll: 0.04, bgo: { tod: 'day', blur: 14, houseX: 200, sunX: 200 }, Lt: LIGHTS.sunL,
    fg: c => soft(c, 'momhand', 6, x => hand(x, 900, 1250, 3.2, -0.9, -1, SKIN.g1, LIGHTS.sunL, { curl: 0.35, back: true, armLen: 600 })) }), { flash: 0.12 });
// 23.97 – 25.286: the grandmother by the hearth inside the house; family around her; the camera drifts in
shot(23.97, 25.286, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), Lt = LIGHTS.fire, cam = { x: lerp(120, 60, u), y: 300, z: lerp(1.75, 1.95, u), r: 0 };
    hutInterior(ctx, t, cam, { fx: 330, fy: 1720, fs: 1.0 });
    L(ctx, cam, 1, () => {
        figure(ctx, 600, 1780, 0.95, SUFF.e, idlePose(t, { dir: -1, over: { sit: 1, hy: -40, lean: 0.15 + 0.12 * Es('lf', t, 0.15), tremor: 1.2, turn: 0.2, handN: [100, -10], handF: [40, 60], ex: sufEx(t, 0.9) } }), Lt, t);
        figure(ctx, 880, 1790, 0.9, Object.assign({ seed: 3 }, PERS.m1), idlePose(t, { dir: -1, over: { kneel: 1, turn: 0.5, handN: [-140, 0], ex: { browIn: 0.9, frown: 0.4, lookX: -0.6, tear: 0.3 } } }), Lt, t);
    });
    L(ctx, cam, 1.25, () => figure(ctx, 120, 2050, 1.1, Object.assign({ seed: 8 }, PERS.b1), idlePose(t, { dir: 1, over: { sit: 1, turn: 0.6, ex: { browIn: 0.7, wide: 0.4, lookX: 0.6 } } }), Lt, t));
    edgeDark(ctx, 0.45, 0.5);
}, { post: { grade: 'rgba(90,40,20,0.2)' } });
shot(25.286, 25.68, (ctx, tl, t) => answerCU(ctx, tl, t, 'e', { s: 2.25, yaw: 0.45, pitch: -0.1, x: 600, y: 900, Lt: LIGHTS.fire, bgo: { tod: 'night', blur: 14, house: false, fire: true, fireX: 820 },
    fg: c => { soft(c, 'efire', 8, x => firePit(x, 140, 1900, 2.2, t, 1, 2)); glow(c, 100, 1500, 700, '#ff7a2a', 0.25 * flick(t, 3), 'lighter'); } }), { flash: 0.12 });
// 25.68 – 26.571: a rush through the forest (flute): leaves whip past the lens, light flickers through the canopy
shot(25.68, 26.571, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), cam = { x: lerp(-200, 300, easeInOut(u, 2)), y: 0, z: 1.3, r: 0.02 * Math.sin(t * 2) };
    const p = fpal('day', 0.3), p0 = fpal('day', 0.05);
    highlands(ctx, t, cam, { tod: 'day', sunX: 700, sunY: 500, mist: 1.2 });
    L(ctx, cam, 0.6, () => { for (let i = 0; i < 10; i++) bigTree(ctx, -500 + i * 230, 1500 + (i % 2) * 40, 900 + (i % 3) * 120, 90 + i, p, t, { lx: 0.4 }); fogLayer(ctx, t, 1400, 300, '#eef4ee', 0.4, 20, 5, 1.4); });
    L(ctx, cam, 1, () => { for (let i = 0; i < 6; i++) treeFern(ctx, -300 + i * 320, 1900, 900, 120 + i, p0, t, { wind: 0.4 }); });
    L(ctx, cam, 1.05, () => { // a mother runs for help along the forest path
        const x = lerp(0, 1500, u), y = 1700;
        contactShadow(ctx, x, y + 4, 140, 0.4);
        figure(ctx, x, y, 0.78, Object.assign({ seed: 5 }, PERS.w2), walkPose(t * 1.9, { dir: 1, cad: 1.4, turn: 0.3, ex: { browIn: 1, browUp: 0.6, jaw: 0.3, lookX: 0.3, tear: 0.5 }, over: { lean: 0.22 } }), LIGHTS.sun, t);
    });
    shafts(ctx, t, { x: 600, y: -200, ang: -0.25, n: 9, a: 0.26, w: 90 });
    soft(ctx, 'rush', 6, x => { const r = rngFrom(41); for (let i = 0; i < 6; i++) { const px = lerp(1500, -900, u) + i * 420 + r() * 100; bananaLeaf3(x, px, 2200, -0.4 + r() * 0.8, 1700, 0.4, { leaf: '#0a1c10', lite: '#14301a', stem: '#06100a', rib: 'rgba(150,200,120,0.1)' }, r, t, i); } });
}, { post: { grade: 'rgba(60,70,40,0.14)' } });
// 26.571 – 27.429: the run — cut on every syllable between the three sufferers; the last cut pushes into her eye
const RUN2 = [26.571, 26.686, 26.786, 26.900, 27.0, 27.115, 27.214, 27.329];
shot(26.571, 27.429, (ctx, tl, t) => {
    let i = 0; for (let k = 0; k < RUN2.length; k++) if (t >= RUN2[k] - 0.01) i = k;
    const who = ['w', 'g', 'e', 'w', 'g', 'e', 'w', 'w'][i], tc = t - RUN2[i];
    const bg = who === 'e' ? { tod: 'night', blur: 14, house: false, fire: true, fireX: 200 } : who === 'g' ? { tod: 'day', blur: 14, houseX: 200, sunX: 200 } : { tod: 'day', blur: 14, houseX: 860 };
    const Lt = who === 'e' ? LIGHTS.fire : LIGHTS.sun;
    const into = i === 7 ? easeIn(span(t, 27.329, 27.43), 2) : 0;   // the push into her eye
    ctx.save(); if (into > 0) { const ex = 540 - 64 * 2.4, ey = 880; ctx.translate(ex, ey); ctx.scale(1 + into * 6, 1 + into * 6); ctx.translate(-ex, -ey); }
    // framings: 0 angled CU, 1 ECU mouth, 2 profile-ish, 3 ECU eyes, 4 high angle, 5 low angle, 6 CU, 7 eye (push)
    const F = [[2.3, -0.3, -0.2, 620, 900], [4.2, 0.1, 0, 540, 420], [2.4, 0.45, 0, 600, 900], [4.4, -0.1, 0.1, 560, 1150], [2.3, 0.25, 0.35, 460, 860], [2.4, -0.35, -0.35, 600, 1000], [2.3, 0.15, 0, 520, 880], [2.4, 0, 0, 540, 880]][i];
    const ex = sufEx(t, 1.1, { yaw: F[1], side: i % 2 ? 1 : -1 }); ex.pitch += F[2];
    cuFace(ctx, t, SUFF[who], ex, Lt, { s: F[0] * (1 + 0.06 * Math.exp(-tc / 0.08)), x: F[3], y: F[4], voice: 'lf', tremor: 1.2, key: 'r2' + who, bgo: bg });
    ctx.restore();
    if (into > 0) flash(ctx, into * 0.9, '10,20,40');
    edgeDark(ctx, 0.3, 0.42);
    if (tc < 0.04) flash(ctx, (1 - tc / 0.04) * 0.08, '255,240,220');
}, { post: { grade: 'rgba(70,50,30,0.14)' } });
// ---------------------------------------------------------------- the brain (27.429 – 34.286)
// 27.429 – 28.714: x-ray: her profile turns translucent, the brain glows inside, her jaw still moving with the laugh
shot(27.429, 28.714, (ctx, tl, t, d) => {
    const X = easeOut(span(tl, 0, 0.5), 2), u = easeInOut(span(tl, 0.2, d), 2), jaw = clamp(E('lf', t) * 1.2);
    ctx.fillStyle = rg(ctx, 540, 900, 50, 1300, [[0, '#0c1830'], [1, '#020308']]); ctx.fillRect(0, 0, W, H);
    tissueBg(ctx, t, { k: 0.4 });
    const z = lerp(1.0, 1.5, u), cx = lerp(560, 420, u), cy = lerp(950, 860, u);
    xrayHead(ctx, cx, cy, 1.15 * z, t, { xray: X, jaw, focus: easeOut(span(tl, 0.5, 1.0)), decay: 0 });
    // neural light on each laugh syllable
    const k = pulses(sylls('lf', t - 1, t + 0.05), t, 0.1) + 0.6 * evPulse('kick', t, 0.1);
    glow(ctx, cx + (230 - 20) * 1.15 * z * 0.96, cy + (150 - 70) * 1.15 * z * 0.96, 300, '#ff5a3a', 0.25 * k, 'lighter');
    if (tl < 0.12) flash(ctx, (1 - tl / 0.12) * 0.8, '180,220,255');
}, { post: { grade: 'rgba(20,40,90,0.2)', grain: 0.07 } });
// 28.714 – 30.429: dive into the cerebellum — the Purkinje neurons, firing on the laughs; one misfolded prion drifts in
const PK_ROW = [[150, 1.0, 1], [400, 1.15, 2], [660, 1.05, 3], [920, 0.95, 4]];
function purkinjeRow(ctx, t, cam, o = {}) {
    L(ctx, cam, 0.85, () => {
        // the granular layer below, the molecular layer above: a faint band structure of the cerebellar cortex
        ctx.fillStyle = 'rgba(90,40,110,0.18)'; ctx.fillRect(-1000, 1350, 3200, 700);
        ctx.fillStyle = 'rgba(40,60,120,0.12)'; ctx.fillRect(-1000, 500, 3200, 820);
        const r = rngFrom(19); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(150,110,200,${0.15 + r() * 0.2})`; ellipse(ctx, -600 + r() * 2300, 1420 + r() * 500, 6 + r() * 6, 5 + r() * 5); ctx.fill(); }
        PK_ROW.forEach(([x, s, seed], i) => { const fire = Math.max(pulses(sylls('any', t - 1, t + 0.05), t - i * 0.03, 0.18), evPulse('kick', t - i * 0.04, 0.16) * 0.6);
            purkinje(ctx, x, 1330 + (i % 2) * 20, s, t, { seed, fire: fire * (1 - (o.decay || 0)), decay: (o.decay || 0) * (0.6 + 0.4 * hash(i * 3.1)) }); });
    });
}
shot(28.714, 30.429, (ctx, tl, t, d) => {
    const dive = easeOut(span(tl, 0, 0.45), 3), u = span(tl, 0, d);
    const cam = { x: 0, y: lerp(-100, 40, u), z: lerp(2.6, 1.0, dive) * (1 + 0.02 * evPulse('kick', t, 0.1)), r: 0 };
    tissueBg(ctx, t, { cam, red: 0.05 * u });
    purkinjeRow(ctx, t, cam);
    // the intruder: one misfolded PrP drifting down between the dendrites (bright red, beta-sheet)
    L(ctx, cam, 1, () => { const px = lerp(1150, 640, easeOut(span(tl, 0.4, d), 2)), py = lerp(400, 820, easeOut(span(tl, 0.4, d), 2)); prp(ctx, px, py, 0.55, t * 0.3, 1, t, 9, { fresh: 0.3 + 0.5 * evPulse('kick', t, 0.12) }); });
    // the zoom-in from the x-ray: a ring of light closing in
    if (dive < 1) { ctx.save(); ctx.globalAlpha = 1 - dive; ctx.strokeStyle = '#ffb090'; ctx.lineWidth = 14 * (1 - dive); ctx.beginPath(); ctx.ellipse(540, 900, 300 + dive * 900, 200 + dive * 700, -0.25, 0, TAU); ctx.stroke(); ctx.restore(); flash(ctx, (1 - dive) * 0.5, '255,120,90'); }
}, { post: { grade: 'rgba(40,20,80,0.2)', grain: 0.07 } });
// 30.429 – 32.571: the chain reaction. A row of healthy proteins; the prion touches the first; each one refolds into the
// sheet form on the next 16th note (perc hits), joins the growing fibril; the male laugh (30.43) and the bar-19 answer
// (32.14) set off bursts
const CHAIN_T0 = 30.429;
const CHAIN = (() => {   // flip times on the perc / kick grid after the trigger, accelerating
    const grid = [...new Set([...EVT('perc'), ...EVT('kick'), ...EVT('laugh')].filter(x => x > CHAIN_T0 + 0.05 && x < 32.55).map(x => +x.toFixed(3)))].sort((a, b) => a - b);
    return grid;
})();
shot(30.429, 32.571, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), cam = { x: lerp(-40, 80, u), y: 0, z: lerp(1.05, 0.92, u) * (1 + 0.025 * evPulse('kick', t, 0.1)), r: 0 };
    tissueBg(ctx, t, { cam, red: 0.15 + 0.35 * u });
    // background: the Purkinje layer, out of focus
    soft(ctx, 'pkbg', 4, x => purkinjeRow(x, t, { x: cam.x * 0.6, y: 520, z: 0.8, r: 0 }, { decay: 0.2 * u }), 0.4);
    L(ctx, cam, 1, () => {
        // healthy proteins along a gentle curve; converted ones lift off and stack onto the fibril
        const N = 9, path = i => [150 + i * 105, 1020 + Math.sin(i * 0.9) * 90];
        const fibX0 = 150, fibY0 = 700;
        let nDone = 0;
        for (let i = 0; i < N; i++) {
            const tf = CHAIN[i] ?? 1e9, m = easeOut(clamp((t - tf) / 0.1), 2), fresh = t > tf ? Math.exp(-(t - tf) / 0.15) : 0;
            const go = easeInOut(clamp((t - tf - 0.12) / 0.45), 2);   // then it drifts up to the fibril
            if (t > tf + 0.57) nDone++;
            const [px, py] = path(i), fx = fibX0 + i * 88, fy = fibY0 - Math.sin(i * 0.5) * 16;
            const x = lerp(px, fx, go), y = lerp(py, fy, go);
            if (go < 1) prp(ctx, x + Math.sin(t + i) * 6, y + Math.cos(t * 0.8 + i) * 6, lerp(0.5, 0.34, go), (i % 2 ? 0.3 : -0.3) * (1 - m) + go * Math.PI / 2, m, t, i + 1, { fresh });
            if (fresh > 0.02) { glow(ctx, px, py, 240, '#ff4a1a', 0.5 * fresh, 'lighter'); ctx.strokeStyle = `rgba(255,140,90,${0.6 * fresh})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, 80 + 120 * (1 - fresh), 0, TAU); ctx.stroke(); }
        }
        // the prion that started it, at the head of the row
        prp(ctx, 40, 880, 0.5, 0.4, 1, t, 9, { fresh: 0.3 });
        // the fibril: stacked misfolded units
        if (nDone > 0) fibril(ctx, fibX0 - 40, fibY0, fibX0 + nDone * 88, fibY0 - 10, t, { w: 44, pitch: 15, glowK: 1.2 });
        // more of the tissue converting deeper in the field (smaller, behind)
        for (let j = 0; j < 14; j++) { const r = rngFrom(j + 40), px = r() * 1100, py = 1300 + r() * 500, tf = CHAIN_T0 + 0.3 + r() * 2.0; prp(ctx, px, py, 0.22, r() * 6, easeOut(clamp((t - tf) / 0.1)), t, j + 20, { glowK: 0.5 }); }
    });
}, { post: { grade: 'rgba(60,20,50,0.2)', grain: 0.07 } });
// 32.571 – 34.286: the laugh break. Plaques have formed; on every hit a hole tears open in the tissue; the neurons die back
const HOLES = [[32.786, 300, 760, 120], [32.900, 760, 600, 90], [33.0, 560, 1080, 150], [33.115, 180, 1240, 80], [33.214, 880, 1020, 110], [33.329, 420, 420, 85], [33.429, 820, 1380, 140], [33.758, 540, 820, 230]];
shot(32.571, 34.286, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), last = HOLES.filter(h => t >= h[0]).pop(), hit = last ? Math.exp(-(t - last[0]) / 0.1) : 0, big = t >= 33.758 ? Math.exp(-(t - 33.758) / 0.25) : 0;
    const cam = { x: 0, y: 0, z: (0.95 + 0.06 * hit + 0.12 * big) * lerp(1, 0.9, u), r: 0.01 * hit * (last && last[1] > 540 ? 1 : -1) };
    tissueBg(ctx, t, { cam, red: 0.5 + 0.3 * u, k: 0.8 });
    soft(ctx, 'pkbg2', 3, x => purkinjeRow(x, t, { x: 0, y: 300, z: 0.8, r: 0 }, { decay: 0.35 + 0.6 * u }), 0.6);
    L(ctx, cam, 1, () => {
        plaque(ctx, 260, 560, 0.8, t, easeOut(span(tl, 0, 0.4)), 1); plaque(ctx, 840, 1180, 1.0, t, easeOut(span(tl, 0.1, 0.5)), 2); plaque(ctx, 660, 360, 0.6, t, easeOut(span(tl, 0.2, 0.6)), 3);
        HOLES.forEach(([th, x, y, r], i) => { const k = clamp((t - th) / 0.08); if (k > 0) vacuole(ctx, x, y, r, k, t, i + 3, Math.exp(-(t - th) / 0.12)); });
    });
    if (hit > 0.02) flash(ctx, hit * 0.12, '255,90,110');
    if (big > 0.02) flash(ctx, big * 0.35, '255,200,190');
}, { post: { grade: 'rgba(80,10,30,0.22)', grain: 0.08 } });
