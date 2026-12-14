// ============================================================================
// THE STROKE V3 · the final breakfast (45 - 52.5 s). The same kitchen and the same mugs as frame 0 (full size now):
//   F1 45.0    MONTHS LATER. (the two mugs on the table, real size)
//   F2 46.875  the two-shot of frame 0: his hand lies by his mug; he looks at it; she watches, nervous
//   F3 48.75   ECU: his fingers find the handle and close round it, one by one
//   F4 49.6875 he lifts it himself (up on the F major chord, 50.625); she holds her own mug tight, then breathes
//   F5 51.094  close-up of her: nervous, then relief; a smile, wet eyes
// Loaded after st3_rehab.js: it replaces the V2 F1-F4.
// ============================================================================
'use strict';
for (let i = SHOTS.length - 1; i >= 0; i--) { const n = SHOTS[i].name || ''; if (/^F[1-4] /.test(n)) SHOTS.splice(i, 1); }
const ST3_F5 = BB(27, 1);   // 51.094

function st3TableMugs(c, t) { const [x, y] = tPt(0.38, 0.91); stMug2(c, x, y, 1.05, 0, { handle: -1, t, steam: 1 }); const [x2, y2] = tPt(0.63, 0.9); stMug2(c, x2, y2, 1.0, 0, { handle: 1, c: '#d8e0e4', t, steam: 1 }); }

// ---------------------------------------------------------------- 45.0 - 46.875 · F1 MONTHS LATER.
shot(B_(24), B_(25), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [dur, { z: 1.06, x: 0, y: 30 }]], lt, t, 0);
    stK2Soft(ctx, cam, t, 'f1', 2.4, 0.6);
    layer(ctx, cam, 1, () => { stTable2(ctx, t, { spill: c => st3TableMugs(c, t) }); stTableThings(ctx, t); });
    soft(ctx, 'fgf1', 2, x => layer(x, cam, 1.15, () => stTableFront(x, t, {})));
    stK2Light(ctx, cam, 1.05);
    const a = smooth(span(t, 45.08, 45.4)) * (1 - smooth(span(t, 46.6, 46.85))), pop = 1 + 0.05 * (1 - easeOut(span(t, 45.08, 45.5), 3));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 720); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(20,12,6,0.35)'; ctx.fillRect(-W / 2, -110, W, 220);
        ctx.font = '800 118px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(20,10,4,0.85)'; ctx.strokeText('MONTHS LATER.', 0, 0); ctx.fillStyle = '#fff6e8'; ctx.fillText('MONTHS LATER.', 0, 0); ctx.restore(); }
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F1 months later' });

// her nervous watch: brows up and in, lips pressed, eyes on his hand
function st3Nervous(lookY, k = 1) { return { smile: 0.05, browUp: 0.55 * k, browIn: 0.5 * k, press: 0.35 * k, yaw: -0.22, lookX: -0.6, lookY, roll: -0.05 }; }

// ---------------------------------------------------------------- 46.875 - 48.75 · F2 he looks at the mug; she watches
shot(B_(25), B_(26), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [dur, { z: 1.06, x: -20, y: 50 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 'f2', 2.4, 0.6);
    const look = easeInOut(span(t, 47.2, 47.7), 2), breath = smooth(span(t, 48.0, 48.5));
    const ed = exAdd(ST2_EX.proud, { smile: -0.35, cheek: -0.3, browIn: 0.3 * look, press: 0.25 * look, yaw: lerp(0.22, 0.08, look), lookX: lerp(0.55, -0.05, look), lookY: lerp(0, 0.55, look), roll: 0.03, flare: 0.2 * breath });
    const ew = exMix({ smile: 0.3, cheek: 0.25, browUp: 0.3, yaw: -0.22, lookX: -0.6, lookY: 0.05, roll: -0.05 }, st3Nervous(0.35), look);
    // his right hand (screen left) lies flat by the mug; the fingers twitch toward it on the beat
    const tw = hit(t, BB(25, 3), 0.05, 0.3);
    stCouple(ctx, cam, t, { lt, ed, ew, key: 'f2',
        dArmL: st3ArmFlat(DAVID2, [-200, 520], 1.25, [-330, 330], { s: 0.95, mir: 1, h: { curl: [0.25 + 0.15 * tw, 0.22 + 0.15 * tw, 0.28, 0.35], sq: 0.5 } }),
        dMug: { x: 40, y: 500, s: 1.3, handle: -1 } });
    stK2Light(ctx, cam);
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F2 the same breakfast' });

// ---------------------------------------------------------------- 48.75 - 49.6875 · F3 ECU: the fingers close round the handle
shot(B_(26), ST2_LIFT_T, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.06, x: 20, y: 20 }], [dur, { z: 1.12, x: 30, y: 30 }]], lt, t, 0);
    soft(ctx, 'f3bg', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-300, 260); x.scale(1.5, 1.5); stKitchen2(x, t); x.restore(); }));
    const reach = easeInOut(span(t, 48.75, 49.15), 2), close = easeInOut(span(t, 49.05, 49.6), 2), tr = 3 * Math.sin(t * 41) * (1 - 0.6 * close);
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(0, -400);
        stTableECU(ctx, t, 1180, { gx: 700 });
        const mx = 650, my = 1640, ms = 2.3;
        ctx.fillStyle = 'rgba(40,20,8,0.3)'; ellipse(ctx, mx + 10, my + 4, 190, 28); ctx.fill();
        stMug2(ctx, mx, my, ms, 0, { handle: -1, fill: 0.85, t, steam: 1 });
        ctx.save(); ctx.translate(-360 * (1 - reach) + tr, 60 * (1 - reach));
        const wr = st3HandleWrist(mx, my, ms, -1, { rot: 0.25 });
        stSleeveECU(ctx, -300, wr[1] + 60, wr[0] - 60, wr[1] + 6, 130, 90, DAVID2.knit);
        st3HandleGrip(ctx, mx, my, ms, -1, DAVID2.skin, { rot: 0.25, close });
        ctx.restore(); ctx.restore();
    });
    stK2Light(ctx, cam, 1, [{ x: 640, y: 1100, r: 700, c: '#ffd8a8', k: 0.3 }]);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'F3 the hand closes' });

// ---------------------------------------------------------------- 49.6875 - 51.094 · F4 he lifts it himself
shot(ST2_LIFT_T, ST3_F5, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.14, x: -70, y: 80 }], [dur, { z: 1.22, x: -40, y: 70 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 'f4', 2.6, 0.6);
    const lift = easeInOut(span(t, 49.8, ST2_CHORD + 0.05), 2.2), tr = 2.5 * Math.sin(t * 37) * (1 - lift * 0.7), up = smooth(span(t, 50.7, 51.0));
    const ed = exAdd(ST2_EX.proud, { smile: -0.3 + 0.45 * up, cheek: -0.25 + 0.35 * up, browIn: 0.35 * (1 - up), press: 0.3 * (1 - up), yaw: 0.08, lookX: -0.05, lookY: lerp(0.55, 0.15, lift), roll: 0.03 });
    const ew = st3Nervous(lerp(0.35, 0.1, lift), 1 + 0.15 * lift);
    const dm = { x: -10 + tr + 30 * lift, y: 500 - 230 * lift, s: 1.3, handle: -1 };
    stCouple(ctx, cam, t, { lt, ed, ew, key: 'f4', dMug: dm,
        dArmL: st3ArmHandle(DAVID2, -1, dm.x, dm.y, dm.s, [-330, 320 - 60 * lift], { rot: 0.25 }),
        wArmR: undefined });
    stK2Light(ctx, cam, 1.05);
    glow(ctx, W * 0.4, H * 0.4, 900, '#ffd8a0', 0.12 * hit(t, ST2_CHORD, 0.2, 1.2));
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'F4 he lifts it' });

// ---------------------------------------------------------------- 51.094 - 52.5 · F5 her close-up: relief
shot(ST3_F5, B_(28), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.07, x: 0, y: 10 }]], lt, t, 0);
    stK2Soft(ctx, cam, t, 'f5', 5, 0.7);
    const rel = smooth(span(t, 51.3, 51.9)), sw = hit(t, 51.25, 0.08, 0.25);
    const e = exMix(st3Nervous(0.25, 1.1), Object.assign({}, ST2_EX.moved, { smile: 0.75, cheek: 0.7, tear: 0.9, yaw: -0.2, lookX: -0.55, lookY: 0.05, roll: -0.07 }), rel);
    e.jaw = (e.jaw || 0) + 0.04 * sw; e.blink = 0.55 * hit(t, 51.95, 0.06, 0.18);
    stCU(ctx, cam, { P: WIFE, ex: e, Lt: ST_LT.kitchenL, t, cx: 560, cy: 720 - 10 * rel, s: 2.05, twist: -0.25, lean: -0.03 + 0.03 * rel, armL: null, armR: null, breathK: 1.6 });
    stK2Light(ctx, cam, 1.0, [{ x: 760, y: 500, r: 700, c: '#ffe2b8', k: 0.25 * rel }]);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'F5 her relief' });
