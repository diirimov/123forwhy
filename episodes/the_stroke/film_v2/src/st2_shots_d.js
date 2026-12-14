// ============================================================================
// THE STROKE V2 · shots, act 4 (45 - 63.75 s): MONTHS LATER. The same kitchen, the same table, the same light, the
// same mug. He reaches with his affected hand, closes his fingers round the mug and lifts it himself (the F major
// chord at 50.625); she is moved. Then B.E. FAST, one big row per beat, and the call to action on the final hit;
// the last half second dissolves back into the breakfast of frame 0 (the loop).
// ============================================================================
'use strict';
const ST2_LIFT_T = BB(26, 2);           // 49.6875: the lift shot starts
const ST2_CHORD = BB(27, 0);            // 50.625: the F major chord: the mug is up

// ---------------------------------------------------------------- 45.0 - 46.875 · F1 MONTHS LATER. the empty kitchen
shot(B_(24), B_(25), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [dur, { z: 1.06, x: 0, y: 30 }]], lt, t, 0);
    stK2Soft(ctx, cam, t, 'f1', 2.4, 0.6);
    layer(ctx, cam, 1, () => { stTable2(ctx, t, { spill: (c) => { const [x, y] = tPt(0.38, 0.91), k = tScale(0.91); stMug2(c, x, y, 0.95 * k * 0.8, 0, { handle: -1, t, steam: 1 }); const [x2, y2] = tPt(0.63, 0.9); stMug2(c, x2, y2, 0.9 * k * 0.8, 0, { handle: 1, c: '#d8e0e4', t, steam: 1 }); } }); stTableThings(ctx, t); });
    soft(ctx, 'fgf1', 2, x => layer(x, cam, 1.15, () => stTableFront(x, t, {})));
    stK2Light(ctx, cam, 1.05);
    // the title: MONTHS LATER. (fades up on the downbeat, holds, fades on the next bar)
    const a = smooth(span(t, 45.08, 45.4)) * (1 - smooth(span(t, 46.6, 46.85))), pop = 1 + 0.05 * (1 - easeOut(span(t, 45.08, 45.5), 3));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 720); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(20,12,6,0.35)'; ctx.fillRect(-W / 2, -110, W, 220);
        ctx.font = '800 118px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(20,10,4,0.85)'; ctx.strokeText('MONTHS LATER.', 0, 0); ctx.fillStyle = '#fff6e8'; ctx.fillText('MONTHS LATER.', 0, 0); ctx.restore(); }
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F1 months later' });

// ---------------------------------------------------------------- 46.875 - 48.75 · F2 the same two-shot as frame 0; his
// mug stands in front of him; he looks at it; she watches him, hoping
shot(B_(25), B_(26), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [dur, { z: 1.05, x: -20, y: 40 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 'f2', 2.4, 0.6);
    const look = easeInOut(span(t, 47.2, 47.7), 2);
    const ed = exAdd(ST2_EX.proud, { smile: 0.15, cheek: 0.1, browIn: 0.25 * look, yaw: lerp(0.22, 0.05, look), lookX: lerp(0.55, -0.1, look), lookY: lerp(0, 0.5, look), roll: 0.03 });
    const ew = { smile: 0.35, cheek: 0.3, browUp: 0.4, browIn: 0.2, yaw: -0.22, lookX: -0.6, lookY: lerp(0.05, 0.35, look), roll: -0.05 };
    stCouple(ctx, cam, t, { lt, ed, ew, key: 'f2',
        spill: (c) => { const [x, y] = tPt(0.38, 0.91), k = tScale(0.91); stMug2(c, x, y, 0.95 * k * 0.8, 0, { handle: -1, t, steam: 1 }); },
        dArmL: { hand: [-120, 480], flex: 0.1, hs: 0.78, curl: [0.4, 0.45, 0.5, 0.55], tcurl: 0.3 } });
    stK2Light(ctx, cam);
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F2 the same breakfast' });

// ---------------------------------------------------------------- 48.75 - 49.6875 · F3 ECU: his right hand reaches and
// closes round the mug, finger by finger (the same framing as the drop at 0.47 s)
shot(B_(26), ST2_LIFT_T, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.06, x: 20, y: 20 }], [dur, { z: 1.12, x: 30, y: 30 }]], lt, t, 0);
    soft(ctx, 'f3bg', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-300, 260); x.scale(1.5, 1.5); stKitchen2(x, t); x.restore(); }));
    const reach = easeInOut(span(t, 48.75, 49.2), 2), close = easeInOut(span(t, 49.1, 49.6), 2), tr = 0.03 * Math.sin(t * 41) * (1 - close * 0.5);
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(0, -400);
        stTableECU(ctx, t, 1180, { gx: 700 });
        const mx = 650, my = 1452 + 188;   // the mug stands on the table
        ctx.fillStyle = 'rgba(40,20,8,0.3)'; ellipse(ctx, mx + 10, my + 4, 190, 28); ctx.fill();
        const wx = lerp(-60, 120, reach), wy = lerp(1330, 1420, reach) + 4 * tr * 30;
        // each finger closes a little after the one before (index first)
        const cf = k => lerp(0.25, 1.15, easeInOut(clamp((close - k * 0.12) / 0.64), 2)) + tr * (k % 2 ? 1 : -1);
        stMug2(ctx, mx, my, 2.3, 0, { handle: -1, fill: 0.85, t, steam: 1 });
        stSleeveECU(ctx, -260, wy - 160, wx - 40, wy - 4, 120, 82, DAVID2.knit);
        stHandECU(ctx, wx, wy, 0.16 + 0.05 * close, 2.25, DAVID2.skin, { curl: [cf(0), cf(1), cf(2), cf(3)], tcurl: lerp(0.1, 0.18, close), tang: lerp(0.5, 0.25, close), spread: lerp(0.12, 0.04, close), nails: true });
        if (close > 0.35) stMugHandleFront(ctx, mx, my, 2.3, 0, { handle: -1 });
        ctx.restore();
    });
    stK2Light(ctx, cam, 1, [{ x: 640, y: 1100, r: 700, c: '#ffd8a8', k: 0.3 }]);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'F3 the hand closes' });

// ---------------------------------------------------------------- 49.6875 - 52.5 · F4 the lift: he raises the mug himself
// (it clears the table at 49.85, it is up on the F major chord); she covers her mouth, eyes wet, and smiles
shot(ST2_LIFT_T, B_(28), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.18, x: -90, y: 90 }], [0.95, { z: 1.22, x: -70, y: 70 }], [dur, { z: 1.27, x: 80, y: 60 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 'f4', 2.6, 0.6);
    const lift = easeInOut(span(t, 49.8, ST2_CHORD + 0.1), 2.2), tr = 0.02 * Math.sin(t * 37) * (1 - lift * 0.6);
    const ed = exAdd(ST2_EX.proud, { smile: 0.25 + 0.35 * smooth(span(t, 50.7, 51.4)), cheek: 0.3 * smooth(span(t, 50.7, 51.4)), browIn: 0.35 * (1 - lift), yaw: lerp(0.05, 0.2, smooth(span(t, 50.9, 51.4))), lookX: lerp(-0.1, 0.55, smooth(span(t, 50.9, 51.3))), lookY: lerp(0.45, 0.05, lift), roll: 0.03 });
    const moved = smooth(span(t, 50.5, 51.2));
    const ew = exMix({ smile: 0.35, cheek: 0.3, browUp: 0.4, browIn: 0.2 }, ST2_EX.moved, moved); Object.assign(ew, { yaw: -0.22, lookX: lerp(-0.62, -0.55, moved), lookY: lerp(0.35, 0.05, lift), roll: -0.06 });
    // his right hand holds the mug by the handle and brings it up to chest height
    const H0 = [-40, 470], H1 = [-10, 230];
    const dArmL = { hand: [lerp(H0[0], H1[0], lift), lerp(H0[1], H1[1], lift)], ang: -0.15 + tr - 0.1 * lift, hs: 0.78, curl: [0.95 + tr, 1.0 - tr, 1.05, 1.0], tcurl: 0.55, tang: 0.25,
        grip: (c, H) => stMug2(c, H.x + 92, H.y + 80, 0.95, tr * 0.5, { handle: -1, t, steam: 1 }) };
    // her right hand rises to her mouth (fingers together), her other hand rests on the table toward him
    const hm = easeOut(span(t, 50.55, 51.1), 2.4);
    const wArmR = { hand: [lerp(40, 10, hm), lerp(470, -30, hm)], ang: lerp(Math.PI + 0.15, -Math.PI / 2 - 0.45, hm), bend: -1, hs: 0.78, curl: [0.3, 0.3, 0.35, 0.4], tcurl: 0.35, tang: 0.5 };
    stCouple(ctx, cam, t, { lt, ed, ew, key: 'f4', dArmL, wArmR, wArmL: { hand: [-250, 480], ang: Math.PI + 0.1, hs: 0.78, curl: [0.35, 0.4, 0.45, 0.5], tcurl: 0.3 } });
    stK2Light(ctx, cam, 1.05);
    // a soft warm bloom when the mug is up (the chord)
    glow(ctx, W * 0.4, H * 0.4, 900, '#ffd8a0', 0.12 * hit(t, ST2_CHORD, 0.2, 1.2));
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F4 he lifts it' });

// ---------------------------------------------------------------- 52.5 - 59.06 · B.E. FAST: big readable rows, one per beat
const ST2_FAST = [['B', 'BALANCE', 'sudden loss of balance'], ['E', 'EYES', 'sudden trouble seeing'], ['F', 'FACE', 'one side droops'], ['A', 'ARMS', 'one arm is weak'], ['S', 'SPEECH', 'slurred or strange'], ['T', 'TIME', 'call for help now']];
const ST2_FAST_T = [52.97, 53.91, 54.84, 55.78, 56.72, 57.66].map(x => BM.beat * Math.round((x - B_(28)) / BM.beat) + B_(28));
function st2FastBg(ctx, t, cam) {
    soft(ctx, 'fastbg', 5, x => layer(x, cam, 0.6, () => { stKitchen2(x, t); }));
    ctx.fillStyle = 'rgba(8,10,24,0.82)'; ctx.fillRect(0, 0, W, H);
    glow(ctx, W / 2, 300, 700, '#f2c063', 0.12);
}
shot(B_(28), BB(31, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.05 }]], lt, t, 0.004);
    st2FastBg(ctx, t, cam);
    // header slam on 52.5
    const hA = smooth(span(t, 52.5, 52.62)), hP = 1 + 0.25 * (1 - easeOut(span(t, 52.5, 52.75), 3));
    ctx.save(); ctx.globalAlpha = hA; ctx.translate(W / 2, 250); ctx.scale(hP, hP); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 150px Inter'; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('B.E. FAST', 0, 0); ctx.fillStyle = lg(ctx, 0, -70, 0, 70, [[0, '#ffe39a'], [1, '#e8a23a']]); ctx.fillText('B.E. FAST', 0, 0);
    ctx.font = '700 44px Inter'; ctx.lineWidth = 10; ctx.strokeText('SIGNS OF A STROKE', 0, 100); ctx.fillStyle = '#ffffff'; ctx.fillText('SIGNS OF A STROKE', 0, 100);
    ctx.restore();
    // the rows
    for (let k = 0; k < 6; k++) { const t0 = ST2_FAST_T[k], u = easeOut(span(t, t0, t0 + 0.28), 3), a = smooth(span(t, t0, t0 + 0.12)); if (a <= 0) continue;
        const y = 470 + k * 190, x0 = 90 - (1 - u) * 160, act = hit(t, t0, 0.02, 0.5), cur = (k === 5 ? 1 : (t < ST2_FAST_T[k + 1] ? 1 : 0)), dim = cur ? 1 : 0.7;
        ctx.save(); ctx.globalAlpha = a * dim; ctx.translate(x0, y);
        // the letter disc
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, 70, 6, 76, 76); ctx.fill();
        ctx.fillStyle = k === 5 ? '#ff5a46' : '#f2c063'; ellipse(ctx, 70, 0, 72 * (1 + 0.12 * act), 72 * (1 + 0.12 * act)); ctx.fill();
        ctx.fillStyle = '#10121e'; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ST2_FAST[k][0], 70, 6);
        // the word and its meaning
        ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.font = '800 74px Inter'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(ST2_FAST[k][1], 175, -22); ctx.fillStyle = '#ffffff'; ctx.fillText(ST2_FAST[k][1], 175, -22);
        ctx.font = '700 44px Inter'; ctx.lineWidth = 9; ctx.strokeText(ST2_FAST[k][2], 177, 44); ctx.fillStyle = k === 5 ? '#ffb0a0' : '#ffe2a8'; ctx.fillText(ST2_FAST[k][2], 177, 44);
        if (act > 0.05) glow(ctx, 70, 0, 200, k === 5 ? '#ff5a46' : '#f2c063', 0.5 * act);
        ctx.restore(); }
}, { post: { grade: ST_GR.dark, vig: 0.75 }, name: 'B1 BE FAST' });

// ---------------------------------------------------------------- 59.06 - 63.75 · B2 the call to action; the final hit at
// 61.875 thumps it; the last 0.45 s dissolve into the breakfast of frame 0 (loop)
shot(BB(31, 2), BM.duration, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.06 }]], lt, t, 0.004);
    st2FastBg(ctx, t, cam);
    const fin = hit(t, 61.875, 0.015, 0.35);
    const a1 = smooth(span(t, 59.1, 59.3)), a2 = smooth(span(t, 59.55, 59.8)), p2 = 1 + 0.18 * (1 - easeOut(span(t, 59.55, 59.9), 3)) + 0.07 * fin;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = a1; ctx.font = '800 96px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('SEE A SIGN?', W / 2, 640); ctx.fillStyle = '#ffffff'; ctx.fillText('SEE A SIGN?', W / 2, 640);
    ctx.globalAlpha = a2; ctx.translate(W / 2, 900); ctx.scale(p2, p2);
    ctx.font = '900 104px Inter'; ctx.lineWidth = 18; for (const [txt, y] of [['CALL EMERGENCY', -64], ['SERVICES NOW.', 64]]) { ctx.strokeText(txt, 0, y); ctx.fillStyle = lg(ctx, 0, y - 50, 0, y + 50, [[0, '#ff8a70'], [1, '#ff4a36']]); ctx.fillText(txt, 0, y); }
    ctx.restore();
    // a handset icon that rings (pulses on the beats)
    const ring = pls(KICKS, t, 0.12), ia = smooth(span(t, 59.8, 60.0));
    if (ia > 0) { ctx.save(); ctx.globalAlpha = ia; ctx.translate(W / 2, 1180); ctx.rotate(0.12 * Math.sin(t * 30) * ring); ctx.scale(1 + 0.08 * ring + 0.1 * fin, 1 + 0.08 * ring + 0.1 * fin);
        ctx.fillStyle = '#2eb85a'; ellipse(ctx, 0, 0, 92, 92); ctx.fill();
        // a handset (the 'call' symbol): earpiece top left, mouthpiece bottom right, joined by a curved grip
        ctx.save(); ctx.rotate(-Math.PI / 4); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -30, 46, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-62, -20, 34, 30, 9); ctx.fill(); ctx.beginPath(); ctx.roundRect(28, -20, 34, 30, 9); ctx.fill(); ctx.restore();
        for (const sd of [-1, 1]) for (let k = 1; k <= 2; k++) { ctx.strokeStyle = `rgba(255,255,255,${0.6 * ring})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 100 + k * 26, sd > 0 ? -0.5 : Math.PI - 0.5 + 0, sd > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke(); }
        ctx.restore(); if (ring > 0.1) glow(ctx, W / 2, 1180, 300, '#2eb85a', 0.3 * ring); }
    flash(ctx, 0.35 * fin, '255,240,220');
    // the loop: dissolve into frame 0's breakfast
    const lp = smooth(span(t, BM.duration - 0.45, BM.duration));
    if (lp > 0) { ctx.save(); ctx.globalAlpha = lp; const c0 = { x: 0, y: 40, z: 1.0 }; stK2Soft(ctx, c0, 0, 's01', 2.4, 0.6); stCouple(ctx, c0, 0, { lt: 0 }); stK2Light(ctx, c0); ctx.restore(); }
}, { post: { grade: ST_GR.dark, vig: 0.75 }, name: 'B2 call now' });
