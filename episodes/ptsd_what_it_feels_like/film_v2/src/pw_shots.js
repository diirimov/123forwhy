// ============================================================================
// PTSD V2 (WAR VETERAN) · shots 0 - 15 s. The locked soundtrack is the clock: bar = 1.739 s, beat = 0.435 s.
//   A1  0.000  bar 1         close on Dad: a soft smile, his eyes on his daughter; seven candle flames in his eyes
//   A2  0.870  bar 1 beat 3  the table: she looks up at him, then leans in to the cake; the red balloon bursts (1.739)
//   A3  2.065  top note      his eyes: the smile is gone; orange flashes and a ruined building in his pupils; into the eye
//   W1  3.478  bar 3         five years earlier: the street; he is there, in a dusty uniform
//   W2  5.217  bar 4         close on him, afraid, orange light on his face
//   W3  6.522  bar 4 beat 4  his friend: a hand on his shoulder (the red wristband), a nervous smile between them
//   W4  8.261  bar 5 beat 4  the friend's smile, close
//   W5  9.565  bar 6 beat 3  a distant explosion; the dust comes down the street
//   W6 10.435  bar 7         on the ground in the dust, disoriented
//   W7 11.304  bar 7 beat 3  the red wristband through the dust; he reaches; their fingertips almost touch
//   C1 12.174  bar 8         match cut: the same outstretched hand, trembling, on the birthday table
//   C2 13.043  bar 8 beat 3  Mia: confused, concerned
//   C3 13.913  bar 9         his face: head and shoulders lowered; he is not in the room
// ============================================================================
'use strict';
const PT_T = { burst: PT_BAR(1), eyes: PT_BB(1, 0, 3), mem: PT_BAR(2), calm: PT_BAR(3), lights: PT_BAR(4), fear: PT_BAR(5), brake: PT_BB(5, 2), glare: PT_BB(5, 3), impact: PT_BAR(6),
    still: PT_BB(6, 2), table: PT_BAR(7), face: PT_BAR(8), hit: PT_BAR(8), end: 15.0,
    w2: PT_BAR(3), friend: PT_BB(3, 3), friendCU: PT_BB(4, 3), blast: PT_BB(5, 2), down: PT_BAR(6), reach: PT_BB(6, 2), mia: PT_BB(7, 2) };
// the party behind a close-up: the room out of focus (the fallback keeps the shots working while the set is built)
function ptPartyBg(ctx, cam, t, key, o = {}) {
    const warm = o.warm ?? 1, d = o.blur ?? 5;
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); ptRoomBack(x, t, Object.assign({ warm, popT: PT_T.burst }, o.room || {})); x.restore(); })); return; }
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, ttHex(mix('#1c2026', '#3a2218', warm))], [1, ttHex(mix('#0c0e12', '#140c0a', warm))]]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.5, () => azBokeh(ctx, t, 26, 5, [-200, 100, 1480, 900], warm > 0.5 ? ['#ffb060', '#ffd890', '#e0503a', '#60a8c0'] : ['#8aa0b8', '#a8b8c8'], { R: 46, a: 0.3 }));
}
// ---------------------------------------------------------------- A1: he is happy
const PT_A1_DAD = [[0, { smile: 0.62, cheek: 0.5, jaw: 0.05, squint: 0.1, browUp: 0.35, lookX: -0.42, lookY: 0.3, yaw: -0.16, roll: -0.07, pitch: 0.07 }],
    [0.34, { smile: 0.74, cheek: 0.6, jaw: 0.1, squint: 0.16, browUp: 0.45, yaw: -0.2, roll: -0.09, pitch: 0.09 }, { shape: 'settle' }],
    [0.6, { smile: 0.8, jaw: 0.14, lookY: 0.34 }, { shape: 'settle' }],
    [0.9, { smile: 0.76, cheek: 0.62, jaw: 0.08 }]];
shot(0, PT_BB(0, 2), (ctx, lt, t) => {
    const cam = stCam([[0, { x: 10, y: 0, z: 1.06, r: -0.006 }], [0.9, { x: -6, y: 6, z: 1.13, r: 0 }]], lt, t, 0.004);
    ptPartyBg(ctx, cam, t, 'a1bg');
    const ex = azEx(PT_A1_DAD, lt, []); const cf = bd2Flick(t, 3, 1);
    const Lt = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.96 + 0.06 * (cf - 1) * 6) });
    ptWithEyeFx((c, ix, iy, R) => ptEyeCandles(c, ix, iy, R, t, 1), () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.22, lean: -0.02 + 0.012 * Math.sin(lt * 5), armL: null, armR: null, breathK: 1.2 }));
    // warm glow from the cake below, out of frame left
    glow(ctx, 200, 1700, 900, '#ffb060', 0.2 * cf); glow(ctx, 585, 835, 520, '#ffd9a0', 0.06);
}, { post: { grade: 'rgba(255,160,70,0.3)', vig: 0.9, grain: 0.07, bloom: 0.14 }, name: 'A1 Dad laughs, candles in his eyes' });

// ---------------------------------------------------------------- A2: the room. Mia leans in to the candles; the red balloon bursts on bar 2
const PT_A2_MIA = [[0, { smile: 1, cheek: 0.35, shut: 1, browUp: 0.9, open: 1.36, lookX: 0.62, lookY: -0.42, yaw: 0.22, pitch: -0.08, roll: 0.08 }],
    [0.3, { smile: 1, browUp: 1, yaw: 0.24, pitch: -0.1 }, { shape: 'settle' }],
    [0.52, { smile: 0.95, lookX: 0.45, lookY: 0.2, yaw: 0.15, pitch: 0.08, roll: 0.05, blink: 0.9 }, { shape: 'snap' }],
    [0.6, { blink: 0 }], [0.87, { smile: 0.95, cheek: 0.4, browUp: 0.95 }],
    [0.93, { cheek: 0.05, smile: 0.05, browUp: 1, wide: 0.5, open: 1.38, lookX: -0.45, lookY: -0.5, yaw: 0, pitch: -0.05, blink: 0.9 }, { shape: 'snap' }],
    [1.02, { blink: 0, yaw: -0.1, lookX: -0.55 }], [1.2, { smile: 0.55, browUp: 0.95 }]];
const PT_A2_DAD = [[0, { smile: 0.76, cheek: 0.6, jaw: 0.08, squint: 0.24, browUp: 0.4, lookX: -0.62, lookY: 0.4, yaw: -0.3, roll: -0.08, pitch: 0.1 }],
    [0.4, { smile: 0.84, jaw: 0.12, pitch: 0.12, squint: 0.3 }, { shape: 'settle' }], [0.87, { smile: 0.8 }],
    [0.93, { smile: 0.2, cheek: 0.1, jaw: 0, blink: 1, squint: 0.5, browIn: 0.7, browUp: 0.1, pitch: -0.05, yaw: -0.2, roll: 0.04, shoulders: 1 }, { shape: 'snap' }],
    [1.06, { blink: 0, squint: 0, open: 1.2, wide: 0.2, pupil: 0.2, browUp: 0.55, browIn: 0.5, smile: 0.06, lookX: -0.1, lookY: 0, yaw: -0.08, shoulders: 0.7 }, { shape: 'snap' }],
    [1.2, { smile: 0, yaw: -0.04, pallor: 0.15, shoulders: 0.5 }]];
shot(PT_BB(0, 2), PT_T.eyes, (ctx, lt, t, dur) => {
    const tp = t - PT_T.burst, sh = tp >= 0 ? shake(t, 9 * Math.exp(-tp / 0.1), 2, 34) : { x: 0, y: 0 };
    const c0 = stCam([[0, { x: -20, y: -70, z: 1.3, r: 0.004 }], [dur, { x: -6, y: -60, z: 1.4, r: 0 }]], lt, t, 0.003), cam = { x: c0.x + sh.x, y: c0.y + sh.y, z: c0.z + (tp >= 0 ? 0.03 * Math.exp(-tp / 0.12) : 0), r: c0.r };
    const blow = smooth(clamp((lt - 0.4) / 0.45)) * (tp < 0 ? 1 : Math.exp(-tp / 0.05)), room = { warm: 1, popT: PT_T.burst, lit: 7, blow: blow * 0.5, t };
    layer(ctx, cam, 0.6, () => ptRoomBack(ctx, t, room));
    layer(ctx, cam, 0.6, () => ptBalloonPop(ctx, t, PT_T.burst, room));
    const cf = bd2Flick(t, 3, 1), LtD = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.97 + 0.4 * (cf - 1)) }), LtM = Object.assign({}, PT_LT.partyR, { k: 0.98 });
    const fl = tp >= 0 ? -0.05 * Math.exp(-tp / 0.25) : 0;
    stCU(ctx, cam, { P: PT_DAD, ex: azEx(PT_A2_DAD, lt, []), Lt: LtD, t, cx: 826, cy: 815, s: 0.76, twist: -0.3, lean: -0.05 + fl, armL: null, armR: null, breathK: 1 });
    const ml = lerp(0.06, 0.2, smooth(clamp(lt / 0.7))) * (tp < 0 ? 1 : lerp(1, 0.2, smooth(clamp(tp / 0.18))));
    stCU(ctx, cam, { P: PT_MIA, ex: azEx(PT_A2_MIA, lt, []), Lt: LtM, t, cx: 236 + 26 * ml / 0.2, cy: 880 + 26 * ml / 0.2, s: 0.6, twist: 0.3, lean: ml, armL: null, armR: null, breathK: 1 });
    layer(ctx, cam, 1, () => ptTable(ctx, t, room));
    ptConfetti(ctx, t, room);
    bd2Light(ctx, col(mix('#262a36', '#3a2a26', 1)), ptRoomLights(cam, room).map(L => L.name === 'candles' ? Object.assign({}, L, { k: L.k * 0.55, bloom: L.bloom * 0.7 }) : L));
    soft(ctx, 'a2fg', 3, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
    ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, 'rgba(20,8,4,0)'], [1, 'rgba(20,8,4,0.45)']]); ctx.fillRect(0, 1500, W, 420);
}, { post: { grade: 'rgba(255,160,70,0.22)', vig: 0.85, grain: 0.07, bloom: 0.12 }, name: 'A2 Mia leans in; the red balloon bursts' });

// ---------------------------------------------------------------- A3: the smile is gone; headlights in his pupils
const PT_A3_DAD = [[0, { smile: 0.1, cheek: 0.1, jaw: 0.1, browUp: 0.5, browIn: 0.3, open: 1.18, wide: 0.2, pupil: 0.2, lookX: 0, lookY: 0, yaw: -0.05, roll: 0.0, pitch: -0.02, shoulders: 0.5 }],
    [0.22, { smile: 0, cheek: 0, jaw: 0.16, browUp: 0.72, browIn: 0.62, open: 1.3, pupil: 0.45, yaw: 0, pallor: 0.2, shoulders: 0.8 }, { shape: 'settle' }],
    [0.7, { jaw: 0.2, browIn: 0.85, browUp: 0.8, open: 1.38, pupil: 0.75, pallor: 0.5, sweat: 0.25, nostril: 0.5, shoulders: 1 }],
    [1.41, { jaw: 0.24, browIn: 0.95, pupil: 0.9, pallor: 0.7, sweat: 0.5 }]];
const ptA3Cold = t => smooth(clamp((t - PT_T.eyes - 0.1) / 0.8));
shot(PT_T.eyes, PT_T.mem, (ctx, lt, t, dur) => {
    const u = clamp(lt / dur), dive = easeIn(clamp((lt - (dur - 0.42)) / 0.42), 3);
    // the camera closes on his eyes, then falls into the left pupil (screen right)
    const eyeX = 585 + 64 * 1.92 * 1.02, eyeY = 842;
    const z = lerp(1.0, 1.5, smooth(clamp(lt / (dur - 0.3)))) + dive * 16;
    const cam = { x: lerp(0, eyeX - 540, clamp(u * 1.2) * 0.4 + dive * 0.6), y: lerp(40, eyeY - 960, clamp(u * 1.2) * 0.5 + dive * 0.5), z, r: 0 };
    const cold = ptA3Cold(t);
    ptPartyBg(ctx, cam, t, 'a3bg', { warm: 1 - cold, blur: 7, depth: 0.35 });
    ctx.fillStyle = `rgba(4,8,16,${0.55 * cold})`; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_A3_DAD, lt, []); ex.spasm = 0.12 * cold;
    const beams = smooth(clamp((lt - 0.3) / 0.95));
    const Lt = ptLt(PT_LT.party, PT_LT.beams, cold * 0.85);
    ptWithEyeFx((c, ix, iy, R, sd) => { ptEyeCandles(c, ix, iy, R, t, 1 - clamp(lt / 0.25)); if (typeof pwWarEye === 'function') pwWarEye(c, ix, iy, R, beams, t); }, () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.1 * (1 - cold), armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 11), breathK: 0.6 + 1.6 * cold }));
    // the light of the beams on his face, then everything is the light
    const [sx, sy] = bd2Scr(cam, 1, eyeX, eyeY);
    glow(ctx, 300, 900, 900, '#ff9a48', 0.1 * beams * (0.6 + 0.4 * Math.sin(t * 23))); if (dive > 0) { glow(ctx, sx, sy, 300 + 2400 * dive, '#e8c9a0', clamp(dive * 1.5)); flash(ctx, clamp((dive - 0.55) / 0.45), '222,200,170'); }
}, { post: { grade: t => { const c = ptA3Cold(t); return `rgba(${Math.round(lerp(255, 80, c))},${Math.round(lerp(160, 130, c))},${Math.round(lerp(70, 200, c))},0.3)`; }, vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'A3 the war in his pupils' });


/*WAR*/

// ============================================================================
// C · THE BODY REACTS (from bar 8, 12.174 s). Match cut: the same two hands, the same grip - on the table edge.
// ============================================================================
shot(PT_T.table, PT_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 0, y: -26, z: 1.05, r: 0 }]], lt, t, 0.004), warm = lerp(0.25, 0.6, smooth(u));
    ptPartyBg(ctx, cam, t, 'c1bg', { warm, blur: 6, depth: 0.5, dy: -120, room: { guests: [0, 1, 2] } });
    // Mia beside the cake, turned to the burst balloon: she has not noticed him yet
    soft(ctx, 'c1mia', 2.5, x => stCU(x, cam, { P: PT_MIA, ex: { smile: 0.6, shut: 1, browUp: 0.9, open: 1.3, lookX: -0.6, lookY: -0.4, yaw: -0.2, blink: 0 }, Lt: Object.assign({}, PT_LT.partyR, { k: lerp(0.7, 0.95, warm) }), t, cx: 150, cy: 520, s: 0.62, twist: -0.2, armL: null, armR: null }));
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, plateDx: 40, grips: [-1, 1].map(sd => [540 + sd * (PT_POVH.dx - 10), PT_POVH.y + 40, PT_POVH.s * 0.7, 1, 7 + sd]) });
        ptCake(ctx, 330, 742, 0.9, t, { lit: 7, warm });
        for (const sd of [-1, 1]) ptPovHand(ctx, sd, 540 + sd * PT_POVH.dx, PT_POVH.y - 44, PT_POVH.s, PT_POVH.rot * 0.75, { grip: 0.96, h: { grips: [0.94, 0.98, 1, 0.96] }, spread: -0.5, t, tremor: 1.3, cuff: PT_DAD.sleeve, lx: -0.3, tang: 0.12, tcurl: 0.7 }); });
    // the red of the hazard light is still on his hands for a moment
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 900, 1400, 0, 1100, [[0, `rgba(255,40,24,${0.16 * Math.exp(-lt / 0.3)})`], [1, 'rgba(255,40,24,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: t => { const w = smooth(clamp((t - PT_T.table) / 0.8)); return `rgba(${Math.round(lerp(70, 220, w))},${Math.round(lerp(120, 150, w))},${Math.round(lerp(190, 110, w))},0.26)`; }, vig: 0.95, grain: 0.075, bloom: 0.08 }, name: 'C1 match cut: hands on the table edge' });
// C2: Mia. She has seen his face change: confused, then worried
const PT_C2_MIA = [[0, { smile: 0.35, shut: 1, browUp: 0.7, open: 1.3, lookX: -0.3, lookY: -0.3, yaw: -0.16, roll: 0.03 }],
    [0.3, { smile: 0.3, browUp: 0.9, browIn: 0.3, open: 1.4, lookX: 0.42, lookY: -0.38, yaw: 0.16, roll: -0.05, blink: 0.9 }, { shape: 'snap' }],
    [0.4, { blink: 0 }], [0.75, { smile: 0.18, browIn: 0.5, browUp: 1, open: 1.42, roll: -0.09, pitch: 0.03, jaw: 0.05 }, { shape: 'settle' }]];
shot(PT_T.mia, PT_T.face, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -14, y: 0, z: 1.04, r: -0.004 }], [dur, { x: 0, y: 6, z: 1.12, r: 0 }]], lt, t, 0.004);
    ptPartyBg(ctx, cam, t, 'c2mbg', { warm: 0.85, blur: 7, depth: 0.4, dx: 220, sc: 1.5, room: { guests: [0] } });
    const cf = bd2Flick(t, 3, 1);
    stCU(ctx, cam, { P: PT_MIA, ex: azEx(PT_C2_MIA, lt, []), Lt: Object.assign({}, PT_LT.partyR, { k: 1.0 + 0.3 * (cf - 1) }), t, cx: 520, cy: 800, s: 1.5, twist: 0.12, lean: 0.02, armL: null, armR: null, breathK: 1 });
    glow(ctx, 900, 1700, 800, '#ffb060', 0.16 * cf);
}, { post: { grade: 'rgba(255,170,90,0.2)', vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'C2 Mia: confused, concerned' });
// C3: his face in the present: head and shoulders lowered, he is not here. Breath short and high, sweat at the temple
const PT_C2_DAD = [[0, { browIn: 0.9, browUp: 0.35, wide: 0.2, pupil: 0.6, open: 1.14, jaw: 0.05, press: 0.5, pallor: 0.75, sweat: 0.55, lookX: -0.3, lookY: 0.4, yaw: 0.12, pitch: 0.1, roll: 0.04, nostril: 0.7, neck: 0.7, shoulders: 0.5 }],
    [0.35, { jaw: 0.16, press: 0, lookX: -0.42, sweat: 0.7, pitch: 0.16, shoulders: 0.9 }, { shape: 'settle' }],
    [0.7, { jaw: 0.04, press: 0.6, lookX: -0.2, lookY: 0.55, browIn: 1, neck: 0.9, pitch: 0.22, shoulders: 1 }, { shape: 'settle' }],
    [1.09, { jaw: 0.14, press: 0.2, sweat: 1, pitch: 0.25, roll: 0.06 }]];
shot(PT_T.face, PT_T.end, (ctx, lt, t, dur) => {
    const hb = pls(BM.events.dub.map(e => e.t), t, 0.11), cam = stCam([[0, { x: 0, y: 0, z: 1.02, r: 0 }], [dur, { x: 8, y: 14, z: 1.2, r: 0.004 }]], lt, t, 0.008);
    ptPartyBg(ctx, cam, t, 'c2bg', { warm: 0.4, blur: 8, depth: 0.4 });
    ctx.fillStyle = 'rgba(6,10,18,0.4)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_C2_DAD, lt, [0.7]); ex.spasm = 0.16; ex.shoulders = 0.25 + 0.2 * Math.sin(lt * 9.5);
    stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.35), t, cx: 550, cy: 850, s: 1.95, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 9.5), breathK: 2.2 });
    // each heartbeat presses in on the edges of the frame
    vignette(ctx, 0.25 + 0.35 * hb, '60,0,0');
}, { post: { grade: 'rgba(120,140,180,0.22)', vig: 0.95, grain: 0.08, bloom: 0.06 }, name: 'C3 he is not here: head down, breath, sweat, the heart' });
