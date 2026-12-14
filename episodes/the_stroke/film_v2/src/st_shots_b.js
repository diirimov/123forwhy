// ============================================================================
// THE STROKE · shots, scenes 4-6 (16.875 - 37.5 s). Scene 4: neurons beyond the clot flicker on the 3-against-4
// pulse and go dark one at a time; healthy tissue stays lit. Scene 5: split screen, clot (cool) vs bleed (red).
// Scene 6: the 30.000 impact; she calls, keeps him safe, and fixes the time: 7:42.
// ============================================================================
'use strict';
const ST_DIE0 = B_(9) + 0.15, ST_DIE1 = B_(12) - 0.25;
// 4A: the neuron field, wide; the starved region (right) begins to fail
shot(B_(9), B_(11), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.12, x: 60, y: -40 }]], lt, t, 0.007);
    stTissue(ctx, t, 'b', { c0: '#070b1c', c1: '#141c40', tone: '#2a3a8a', seed: 21 });
    // the blocked artery stays in view, soft and far (continuity with the clot)
    soft(ctx, 'n4t', 3, x => layer(x, { x: cam.x * 0.5 + 150, y: cam.y * 0.5 - 380, z: 0.8 + (cam.z - 1) * 0.5 }, 1, () => { x.globalAlpha = 0.4; stArteries(x, t, { tClot: ST_CLOT_T }); x.globalAlpha = 1; }));
    layer(ctx, cam, 1, () => stNeuronField(ctx, t, ST_DIE0, ST_DIE1));
    ttMedSpecks(ctx, t, 30, '#9ad0ff', 0.2, 11);
}, { post: { grade: ST_GR.cool, vig: 0.9 }, name: '4A neurons' });
// 4B: closer on the border: a dying cell flickers beside a healthy one that stays bright
shot(B_(11), B_(12), (ctx, lt, t, dur) => {
    const bx = W * 0.66 - 400, by = H * 0.42;
    const cam = stCam([[0, { z: 1.75, x: bx - W / 2, y: by - H / 2 + 120 }], [dur, { z: 1.95, x: bx - W / 2 + 30, y: by - H / 2 + 110 }]], lt, t, 0.007);
    stTissue(ctx, t, 'c', { c0: '#070b1c', c1: '#18204a', tone: '#2a3a8a', seed: 22 });
    layer(ctx, cam, 1, () => stNeuronField(ctx, t, ST_DIE0, ST_DIE1));
    ttMedSpecks(ctx, t, 26, '#9ad0ff', 0.22, 13);
}, { post: { grade: ST_GR.cool, vig: 1 }, name: '4B the border' });

// ---------------------------------------------------------------- SCENE 5 · two kinds (22.5 - 30)
const ST_PANEL_TOP = [0, 110, W, 560], ST_PANEL_BOT = [0, 690, W, 560];
function stPanelLabel(ctx, x, y, txt, sub, c, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '800 40px Inter'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(txt, x, y); ctx.fillStyle = c; ctx.fillText(txt, x, y);
    ctx.font = '700 28px Inter'; ctx.lineWidth = 7; ctx.strokeText(sub, x, y + 44); ctx.fillStyle = '#ffffff'; ctx.fillText(sub, x, y + 44);
    ctx.restore();
}
function stSplit(ctx, lt, t, phase) {
    ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H);
    const inT = easeOut(span(t, B_(12), B_(12) + 0.4), 3), inB = easeOut(span(t, B_(12) + BM.beat, B_(12) + BM.beat + 0.4), 3);
    const uC = span(t, B_(12) + 0.2, B_(14) - 0.3), uB = span(t, B_(14) + 0.05, B_(16) - 0.4);
    const focusB = smooth(span(t, B_(14) - 0.1, B_(14) + 0.3)), dimT = 1 - 0.45 * focusB, dimB = lerp(0.5, 1, focusB);
    const [tx, ty, tw, th] = ST_PANEL_TOP, [bx, by, bw, bh] = ST_PANEL_BOT;
    ctx.save(); ctx.translate(-W * (1 - inT), 0); ctx.globalAlpha = dimT; stVesselPanel(ctx, t, tx, ty, tw, th, 'clot', uC); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - inB), 0); ctx.globalAlpha = dimB; stVesselPanel(ctx, t, bx, by, bw, bh, 'bleed', uB); ctx.restore();
    // the panel frames + labels
    ctx.strokeStyle = 'rgba(120,200,255,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(tx - W * (1 - inT) + 4, ty, tw - 8, th);
    ctx.strokeStyle = 'rgba(255,120,110,0.6)'; ctx.strokeRect(bx + W * (1 - inB) + 4, by, bw - 8, bh);
    stPanelLabel(ctx, 40 - W * (1 - inT), ty + 50, 'ISCHEMIC STROKE', 'a clot blocks an artery', '#7ac8ff', inT * dimT);
    stPanelLabel(ctx, 40 + W * (1 - inB), by + 50, 'HEMORRHAGIC STROKE', 'a vessel bursts and bleeds', '#ff7a6a', inB * dimB);
    ctx.save(); ctx.globalAlpha = 0.5 * inT; stBrain(ctx, 540, 1700, 0.62, t, { glow: 0.6, tint: '#9a8090', rim: '#5a7aa0' }); ctx.restore();
    glow(ctx, 540 - 60, 1700 - 110, 60, '#5ab4ff', 0.8 * inT * (0.7 + 0.3 * heartP(t))); glow(ctx, 540 + 90, 1700 - 30, 60, '#ff4a3a', 0.8 * inB * (0.7 + 0.3 * heartP(t)));
    ttMedSpecks(ctx, t, 20, '#ffffff', 0.12, 4);
}
shot(B_(12), B_(14), (ctx, lt, t) => stSplit(ctx, lt, t, 0), { post: { grade: ST_GR.dark, vig: 0.7, grain: 0.06 }, name: '5A clots' });
shot(B_(14), B_(16), (ctx, lt, t) => stSplit(ctx, lt, t, 1), { post: { grade: ST_GR.dark, vig: 0.7, grain: 0.06 }, name: '5B bleeds' });

// ---------------------------------------------------------------- SCENE 6 · the call (30 - 37.5)
// 6A: the 30.000 impact. She is at his side, a hand on his shoulder, the phone in the other
shot(B_(16), B_(17), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.08, x: 0 }], [0.35, { z: 1.0, x: 0 }, t => easeOut(t, 3)], [dur, { z: 1.04, x: -16 }]], lt, t, 0.01);
    stKitchenSoft(ctx, cam, t, 'k6a', 3.2, 0.5, { clock: [900, 300, 80], winX: 180 });
    layer(ctx, cam, 1, () => {
        const ed = Object.assign({}, ST_EX.droop, ST_EX.fear, { droop: 1, dSide: -1, roll: 0.07, yaw: -0.1, lookX: -0.4, pitch: 0.06 });
        ttFace(ctx, 660, 700, 0.7, DAVID, ed, ST_LT.kitchenL, t);
        const em = Object.assign({}, ST_EX.focus, { yaw: 0.24, lookX: 0.5, lookY: -0.05, jaw: stSpeak(lt, 0.5, 1.8, 0.2), browUp: 0.4 });
        ttFace(ctx, 300, 900, 0.8, MAYA, em, ST_LT.kitchenL, t);
        stTable(ctx, 1350, t, { runX: 600 });
        // her hand on his shoulder (steadying him in the chair)
        const [r1x, r1y] = stRoot(MAYA, 300, 900, 0.8, 1); stArm(ctx, r1x, r1y, 480, 1000, 0.8, 1, MAYA, ST_LT.kitchenL, { bend: -1, curl: 0.25, spread: 0.06, back: true, wrist: -0.3 });
        // the phone in her other hand, screen lighting her face
        const [r2x, r2y] = stRoot(MAYA, 300, 900, 0.8, -1); const ph = [150, 1180];
        stPhone(ctx, ph[0] + 20, ph[1] - 50, 0.55, -0.15, t, { call: true, status: 'calling…', glow: 1 });
        stArm(ctx, r2x, r2y, ph[0], ph[1], 0.8, -1, MAYA, ST_LT.kitchenL, { bend: 1, curl: 0.7, spread: 0.02 });
    });
}, { post: { grade: 'rgba(120,130,170,0.18)', vig: 1 }, name: '6A at his side' });
// 6B: the phone, close: an emergency call connects
shot(B_(17), B_(18), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.08, y: -20 }]], lt, t, 0.008);
    soft(ctx, 'k6b', 5, x => layer(x, cam, 0.5, () => { stKitchenBack(x, t, { clock: false, winX: 700 }); ttFace(x, 420, 700, 0.9, DAVID, Object.assign({}, ST_EX.droop, { roll: 0.07 }), ST_LT.kitchen, t); }));
    layer(ctx, cam, 1, () => {
        const st = lt < 0.9 ? 'calling…' : 'connected  0:0' + Math.min(9, Math.floor((lt - 0.9) * 1.2 + 1));
        // her hand from below holds the phone (fingers behind it, the thumb at the side)
        stArm(ctx, 980, 2250, 600, 1180, 1.35, 1, MAYA, ST_LT.kitchen, { bend: -1, curl: 0.72, spread: 0.02, back: false, l1: 300, l2: 290 });
        stPhone(ctx, 560, 860, 1.5, 0.06, t, { call: true, status: st, glow: 0.8 });
    });
}, { post: { grade: 'rgba(100,140,200,0.18)', vig: 1 }, name: '6B the call' });
// 6C: on the phone, she looks up at the clock: it reads 7:44 now
shot(B_(18), B_(19), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0 }], [dur, { z: 1.06, x: 40, y: -30 }]], lt, t);
    stKitchenSoft(ctx, cam, t, 'k6c', 2.6, 0.5, { clock: false, winX: 200 });
    layer(ctx, cam, 0.7, () => stClock(ctx, 860, 340, 120, t, { h: 7, m: 44 }));
    layer(ctx, cam, 1, () => {
        const look = easeInOut(span(lt, 0.35, 0.8), 2);
        const em = Object.assign({}, ST_EX.focus, { yaw: lerp(0, 0.2, look), lookX: lerp(0, 0.7, look), lookY: lerp(0.05, -0.55, look), jaw: stSpeak(lt, 0, 0.35, 0.2) + stSpeak(lt, 1.0, 1.8, 0.22), browUp: 0.3 + 0.3 * look });
        ttFace(ctx, 480, 820, 0.98, MAYA, em, ST_LT.kitchen, t);
        // phone at her ear (screen left)
        const [r2x, r2y] = stRoot(MAYA, 480, 820, 0.98, -1);
        stArm(ctx, r2x, r2y, 250, 900, 0.98, -1, MAYA, ST_LT.kitchen, { bend: 1, curl: 0.65, spread: 0.02, l1: 260, l2: 250, wrist: -0.3 });
        stPhone(ctx, 268, 780, 0.6, -0.35, t, { call: true, status: 'connected' });
    });
}, { post: { grade: ST_GR.warm, vig: 1 }, name: '6C the clock' });
// 6D: the clock, close; the hands run back to 7:42 (her memory); at the 37.03 cut the room falls dark around it
shot(B_(19), B_(20), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.12 }]], lt, t, 0.006);
    const cut = span(t, BM.cuts[0].t0, BM.cuts[0].t0 + 0.08), rew = easeInOut(span(lt, 0.25, 0.95), 2);
    stKitchenSoft(ctx, cam, t, 'k6d', 5, 0.5, { clock: false, winX: 500 });
    layer(ctx, cam, 1, () => {
        // ghost of the breakfast moment around the clock (memory), warm
        if (rew > 0.05 && cut < 1) { ctx.save(); ctx.globalAlpha = 0.22 * rew * (1 - cut); ttFace(ctx, 260, 1100, 0.7, DAVID, stLaugh(t), ST_LT.kitchen, t); ttFace(ctx, 840, 1180, 0.7, MAYA, stLaugh(t, 1, 0.05), ST_LT.kitchen, t); ctx.restore(); }
        const m = lerp(44, 42, rew), h = 7;
        if (rew > 0 && rew < 1) { ctx.save(); ctx.globalAlpha = 0.25; stClock(ctx, 540, 720, 330, t, { h, m: m + 0.6, second: false }); ctx.restore(); }
        stClock(ctx, 540, 720, 330, t, { h, m, glow: 0.4 * rew + 0.6 * cut, second: rew < 0.99 });
    });
    if (cut > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.86 * cut})`; ctx.beginPath(); ctx.rect(0, 0, W, H); const z = cam.z; ctx.arc(W / 2 + (540 - W / 2) * z, H / 2 + (720 - H / 2) * z, 360 * z, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); glow(ctx, W / 2, H / 2 + (720 - H / 2) * cam.z, 520, '#ffd8a0', 0.35 * cut); }
}, { post: { grade: ST_GR.warm, vig: 1 }, name: '6D 7:42' });
