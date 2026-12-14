// ============================================================================
// THE STROKE · shots, scenes 7-9 (37.5 - 60 s). Scene 7: the ambulance, "When did it start?" / "7:42.", the CT scan
// (the 44.53 cut leaves only the scan glowing). Scene 8: rehab in soft morning light, the arm lifts a little.
// Scene 9: BE FAST, one icon per beat from 52.5 s; the last hit is 58.125.
// ============================================================================
'use strict';
// 7A: the ambulance pulls up outside the house (lights sweep, no strobe)
shot(B_(20), B_(21), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: -40 }], [dur, { z: 1.05, x: 30 }]], lt, t, 0.008);
    const arrive = easeOut(span(lt, 0, 1.15), 3), roll = (1 - arrive) * 900;
    soft(ctx, 's7a', 2, x => layer(x, cam, 0.5, () => stStreetBack(x, t, { hz: 1000, roll: 0 })));
    layer(ctx, cam, 1, () => {
        // the road plane (sharp) and the ambulance
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-400, 1100, W + 800, 900);
        stAmbulance(ctx, lerp(-900, 470, arrive), 1330, 1.02, t, { roll: lerp(-900, 470, arrive) });
        // the warm open front door of the house, Maya's silhouette waving them in
        const dx = 980, dy = 1000; ctx.fillStyle = '#ffd8a0'; ctx.fillRect(dx - 60, dy - 250, 120, 250); glow(ctx, dx, dy - 120, 260, '#ffc27a', 0.4);
    });
    // the beacon light washing over the street (a slow sweep)
    const sw = 0.5 + 0.5 * Math.sin(t * 7); grade(ctx, sw > 0.5 ? 'rgba(80,120,255,1)' : 'rgba(255,80,70,1)', 0.06 * Math.abs(sw - 0.5) * 2, 'screen');
}, { post: { grade: 'rgba(140,160,200,0.14)', vig: 0.85 }, name: '7A ambulance' });
// 7B: the emergency room. The doctor asks
shot(B_(21), B_(22), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0 }], [dur, { z: 1.05, x: -20 }]], lt, t);
    soft(ctx, 'h7b', 2.6, x => layer(x, cam, 0.5, () => stHospBack(x, t, { monX: 760, curtX: -120, clock: [180, 120, 60, 8, 21], hr: 104 })));
    layer(ctx, cam, 1, () => {
        const ed = Object.assign({}, ST_EX.ask, { yaw: 0.24, lookX: 0.55, jaw: 0.04 + stSpeak(lt, 0.1, 1.2, 0.26), browUp: 0.45 });
        ttFace(ctx, 320, 780, 0.8, ER_DOC, ed, ST_LT.hosp, t);
        const em = Object.assign({}, ST_EX.fear, { yaw: -0.24, lookX: -0.5, browUp: 0.7, wide: 0.3 });
        ttFace(ctx, 790, 880, 0.76, MAYA, em, ST_LT.hosp, t);
        // a clipboard in the doctor's hands (low, left)
        stRect(ctx, 120, 1250, 260, 340, '#d8c8a0', 10); stRect(ctx, 135, 1265, 230, 310, '#f6f4ee', 4); ctx.fillStyle = '#7a8690'; for (let k = 0; k < 6; k++) ctx.fillRect(160, 1310 + k * 40, 150 + (k % 3) * 20, 8);
        const [rx, ry] = stRoot(ER_DOC, 320, 780, 0.8, 1); stArm(ctx, rx, ry, 380, 1300, 0.8, 1, ER_DOC, ST_LT.hosp, { bend: -1, curl: 0.55, spread: 0.02 });
    });
}, { post: { grade: ST_GR.hosp, vig: 0.85 }, name: '7B the question' });
// 7C: Maya answers: 7:42
shot(B_(22), BT(22, 3), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.06, y: -14 }]], lt, t);
    soft(ctx, 'h7c', 3.4, x => layer(x, cam, 0.5, () => stHospBack(x, t, { monX: 300, curtX: 600, hr: 102 })));
    layer(ctx, cam, 1, () => {
        const em = Object.assign({}, ST_EX.ask, ST_EX.focus, { yaw: -0.16, lookX: -0.45, jaw: 0.04 + stSpeak(lt, 0.12, 0.8, 0.3, 11), browUp: 0.5, browIn: 0.5 });
        ttFace(ctx, 600, 780, 1.05, MAYA, em, ST_LT.hosp, t);
    });
    // the doctor's navy shoulder out of focus, foreground left
    soft(ctx, 'h7cs', 5, x => layer(x, cam, 1.4, () => { x.fillStyle = lg(x, -100, 0, 300, 0, [[0, '#18243e'], [1, '#2c3e66']]); ellipse(x, -40, 1500, 300, 640); x.fill(); x.fillStyle = '#140c0a'; ellipse(x, -60, 820, 200, 250); x.fill(); }));
}, { post: { grade: ST_GR.hosp, vig: 0.9 }, name: '7C 7:42' });
// 7D: the CT scanner, then the scan on the monitor; at the 44.53 cut only the scan glows
const ST_MON_T = BT(23, 2);
shot(BT(22, 3), B_(24), (ctx, lt, t, dur) => {
    const cut = span(t, BM.cuts[1].t0, BM.cuts[1].t0 + 0.08);
    if (t < ST_MON_T) {
        const cam = stCam([[0, { z: 1.0, y: 0 }], [ST_MON_T - BT(22, 3), { z: 1.1, y: -30 }]], lt, t);
        layer(ctx, cam, 0.6, () => stCTRoom(ctx, t, {}));
        layer(ctx, cam, 1, () => {
            stGantry(ctx, 540, 820, 0.95, t, { laser: true });
            // the patient table sliding into the ring, a blanket over him
            const slide = easeInOut(span(lt, 0, 1.2), 2), tz = lerp(1450, 1250, slide);
            ctx.fillStyle = '#d8dee2'; ctx.beginPath(); ctx.moveTo(380, tz); ctx.lineTo(700, tz); ctx.lineTo(820, 1900); ctx.lineTo(260, 1900); ctx.closePath(); ctx.fill(); stInk(ctx, 2.5);
            ctx.fillStyle = lg(ctx, 300, 0, 780, 0, [[0, '#6a88a8'], [0.5, '#9ab8d4'], [1, '#5a7898']]); ctx.beginPath(); ctx.moveTo(420, tz - 30); ctx.quadraticCurveTo(540, tz - 130, 660, tz - 30); ctx.lineTo(780, 1900); ctx.lineTo(300, 1900); ctx.closePath(); ctx.fill(); stInk(ctx, 2.5);
            ctx.strokeStyle = 'rgba(40,60,80,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(420 - k * 25, tz + 100 + k * 140); ctx.quadraticCurveTo(540, tz + 40 + k * 140, 660 + k * 25, tz + 100 + k * 140); ctx.stroke(); }
        });
    } else {
        const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.06 }]], t - ST_MON_T, t, 0.005);
        layer(ctx, cam, 0.6, () => { ctx.fillStyle = '#0c1218'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 540, 760, 800, '#3a7ab0', 0.2); });
        layer(ctx, cam, 1, () => {
            stRect(ctx, 80, 300, 920, 900, '#1a1e24', 20); stRect(ctx, 100, 320, 880, 860, '#030507', 8);
            stCTSlice(ctx, 540, 740, 330, t, { scan: span(t, ST_MON_T + 0.05, ST_MON_T + 0.7) });
            ctx.fillStyle = 'rgba(150,210,255,0.85)'; ctx.font = '700 26px Inter'; ctx.textAlign = 'left'; ctx.fillText('CT HEAD · AXIAL', 130, 370);
        });
        if (cut > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.85 * cut})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.ellipse(540, 740, 300 * cam.z, 350 * cam.z, 0, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); glow(ctx, 540, 740, 600, '#5ab4ff', 0.25 * cut); }
    }
}, { post: { grade: ST_GR.hosp, vig: 0.95 }, name: '7D the scan' });

// ---------------------------------------------------------------- SCENE 8 · rehab (45 - 52.5)
// 8A: the physiotherapist helps him stand at the parallel bars
shot(B_(24), B_(25), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0 }], [dur, { z: 1.05, x: 20 }]], lt, t, 0.004);
    soft(ctx, 'r8a', 2.4, x => layer(x, cam, 0.5, () => stRehabBack(x, t, { barsX: 860, ballX: 60 })));
    layer(ctx, cam, 1, () => {
        const rise = easeInOut(span(lt, 0.2, 1.4), 2), dy = lerp(170, 0, rise);
        const ep = Object.assign({}, ST_EX.warm, { yaw: -0.24, lookX: -0.5, lookY: 0.1, jaw: stSpeak(lt, 0.1, 0.9, 0.15) });
        ttFace(ctx, 790, 700, 0.66, PHYSIO, ep, ST_LT.rehab, t);
        const ed = Object.assign({}, ST_EX.effort, { yaw: 0.18, lookX: 0.25, lookY: 0.2 - 0.25 * rise, sweat: 0.2 });
        ttFace(ctx, 400, 720 + dy, 0.72, DAVID, ed, ST_LT.rehab, t);
        stParallelBars(ctx, -100, 1180, 1560, 260, t);
        // his healthy hand grips the rail; her hands steady his weak arm at the elbow
        const [l1x, l1y] = stRoot(DAVID, 400, 720 + dy, 0.72, 1); stArm(ctx, l1x, l1y, 610, 1290, 0.72, 1, DAVID, ST_LT.rehab, { bend: -1, curl: 0.8, spread: 0.0 });
        const [l2x, l2y] = stRoot(DAVID, 400, 720 + dy, 0.72, -1); const wk = stArm(ctx, l2x, l2y, 200, 1300, 0.72, -1, DAVID, ST_LT.rehab, { bend: 1, curl: 0.3, spread: 0.06, sleeve: '#8a96a0' });
    });
}, { post: { grade: ST_GR.rehab, vig: 0.75 }, name: '8A standing' });
// 8B: his weak hand on the padded rail tries to lift; it trembles; then a little
shot(B_(25), B_(26), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.08, y: -20 }]], lt, t, 0.004);
    soft(ctx, 'r8b', 4, x => layer(x, cam, 0.5, () => { stRehabBack(x, t, { barsX: 200, winOff: 200 }); ttFace(x, 760, 560, 0.8, PHYSIO, Object.assign({}, ST_EX.warm, { lookY: 0.5 }), ST_LT.rehab, t); }));
    layer(ctx, cam, 1, () => {
        stRect(ctx, -100, 960, W + 200, 260, '#3a6a8a', 40); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-100, 972, W + 200, 30); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-100, 1180, W + 200, 40);
        const lift = easeOut(span(lt, 1.05, 1.6), 2) * 80, tr = Math.sin(t * 33) * 5 * (lt > 0.3 ? 1 : 0.3);
        stArm(ctx, -260, 980, 640 + tr * 0.5, 960 - lift + tr, 1.45, -1, DAVID, ST_LT.rehab, { bend: 1, curl: lerp(0.45, 0.25, lift / 80), spread: 0.03 + 0.03 * lift / 80, sleeve: '#8a96a0', wrist: -0.1 - 0.25 * lift / 80, back: true });
    });
}, { post: { grade: ST_GR.rehab, vig: 0.85 }, name: '8B the hand' });
// 8C: his face: the effort, the arm rises a little, a small breath of relief
shot(B_(26), B_(27), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.05, y: 10 }]], lt, t, 0.004);
    soft(ctx, 'r8c', 2.8, x => layer(x, cam, 0.5, () => stRehabBack(x, t, { barsX: 860, winOff: -120, ballX: -400 })));
    layer(ctx, cam, 1, () => {
        const up = easeInOut(span(lt, 0.25, 1.3), 2), rel = smooth(span(lt, 1.3, 1.7));
        const e = exMix(Object.assign({}, ST_EX.effort, { lookX: -0.4, lookY: 0.35 }), Object.assign({}, ST_EX.relief, { lookX: -0.3, lookY: 0.2 }), rel);
        ttFace(ctx, 560, 700, 0.84, DAVID, e, ST_LT.rehabL, t);
        const tr = Math.sin(t * 31) * 6 * (1 - rel);
        const [r2x, r2y] = stRoot(DAVID, 560, 700, 0.84, -1); stArm(ctx, r2x, r2y, 360 + tr, lerp(1560, 1120, up) + tr, 0.84, -1, DAVID, ST_LT.rehabL, { bend: 1, curl: 0.35, spread: 0.06, back: false, sleeve: '#8a96a0', wrist: 0.25 });
        const [r1x, r1y] = stRoot(DAVID, 560, 700, 0.84, 1); stArm(ctx, r1x, r1y, 900, 1560, 0.84, 1, DAVID, ST_LT.rehabL, { bend: -1, curl: 0.6, sleeve: '#8a96a0' });
    });
}, { post: { grade: ST_GR.rehab, vig: 0.85 }, name: '8C a little' });
// 8D: Maya watches from the window
shot(B_(27), B_(28), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0 }], [dur, { z: 1.06, x: 24 }]], lt, t, 0.004);
    soft(ctx, 'r8d', 3, x => layer(x, cam, 0.5, () => stRehabBack(x, t, { barsX: 1300, winOff: 60 })));
    layer(ctx, cam, 1, () => {
        const sm = smooth(span(lt, 0.5, 1.4));
        const em = Object.assign({}, ST_EX.hope, { yaw: 0.2, lookX: 0.5, lookY: 0.15, smile: 0.2 + 0.3 * sm, cheek: 0.2 * sm });
        ttFace(ctx, 560, 780, 0.92, MAYA, em, ST_LT.rehab, t);
    });
    soft(ctx, 'r8ds', 5, x => layer(x, cam, 1.4, () => { x.fillStyle = '#7a8690'; ellipse(x, 1180, 1500, 260, 600); x.fill(); x.fillStyle = '#2e2622'; ellipse(x, 1220, 820, 170, 220); x.fill(); }));
}, { post: { grade: ST_GR.rehab, vig: 0.8 }, name: '8D she watches' });

// ---------------------------------------------------------------- SCENE 9 · BE FAST (52.5 - 60)
// brain regions each icon lights (brain-local coordinates): cerebellum, occipital, motor strip (face, arm), language, whole
const ST_FAST_Z = [[200, 150, 120], [270, -60, 110], [-40, -40, 90], [10, -180, 100], [-190, 30, 100], null];
shot(B_(28), BM.duration, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, y: 0 }], [dur, { z: 1.05, y: -20 }]], lt, t, 0.006);
    stTissue(ctx, t, 'z', { c0: '#03050c', c1: '#0c1430', tone: '#1a2a6a', seed: 31 });
    const fin = hit(t, B_(31), 0.02, 0.5), times = [0, 1, 2, 3, 4, 5].map(k => B_(28) + k * BM.beat);
    let on = -1; times.forEach((x, k) => { if (t >= x) on = k; });
    layer(ctx, cam, 1, () => {
        const z = on >= 0 && on < 5 ? ST_FAST_Z[on] : null, zk = on >= 0 ? Math.exp(-(t - times[on]) / 0.6) : 0;
        stBrain(ctx, 540, 600, 1.12, t, { glow: 1 + 2 * fin + (on === 5 ? 1.2 * zk : 0), rim: '#7ac8ff', tint: '#d8a8b0', zone: z ? { x: z[0], y: z[1], r: z[2], k: 0.6 + 0.4 * zk, c: '#f2c063' } : null });
        for (let k = 0; k < 6; k++) { const a = easeOut(span(t, times[k], times[k] + 0.18), 3), pop = Math.exp(-Math.max(0, t - times[k]) / 0.18) * (t >= times[k] ? 1 : 0) + fin;
            stIcon(ctx, k, 95 + k * 178, 1075 + 30 * (1 - a), 0.92, a, t, { pop }); }
    });
    flash(ctx, 0.3 * fin, '255,230,180');
}, { post: { grade: ST_GR.cool, vig: 0.8, grain: 0.06 }, name: '9 BE FAST' });
