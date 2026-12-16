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
const PT_A2_MIA = [[0, { smile: 1, cheek: 0.35, shut: 1, browUp: 0.9, open: 1.36, lookX: 0.42, lookY: -0.36, yaw: 0.26, pitch: -0.08, roll: 0.08 }],
    [0.3, { smile: 1, browUp: 1, yaw: 0.24, pitch: -0.1 }, { shape: 'settle' }],
    [0.52, { smile: 0.95, lookX: 0.45, lookY: 0.2, yaw: 0.15, pitch: 0.08, roll: 0.05, blink: 0.9 }, { shape: 'snap' }],
    [0.6, { blink: 0 }], [0.87, { smile: 0.95, cheek: 0.4, browUp: 0.95 }],
    [0.93, { cheek: 0.05, smile: 0.05, browUp: 1, wide: 0.5, open: 1.38, lookX: -0.45, lookY: -0.5, yaw: 0, pitch: -0.05, blink: 0.9 }, { shape: 'snap' }],
    [1.02, { blink: 0, yaw: -0.1, lookX: -0.55 }], [1.2, { smile: 0.55, browUp: 0.95 }]];
const PT_A2_DAD = [[0, { smile: 0.76, cheek: 0.25, wide: 0.2, jaw: 0.08, squint: 0, open: 1.3, browUp: 0.5, lookX: -0.55, lookY: 0.42, yaw: -0.3, roll: -0.08, pitch: 0.1 }],
    [0.4, { smile: 0.84, jaw: 0.12, pitch: 0.12, squint: 0.04 }, { shape: 'settle' }], [0.87, { smile: 0.8 }],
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
    [0.7, { jaw: 0.2, browIn: 0.85, browUp: 0.8, open: 1.38, pupil: 0.75, pallor: 0.3, sweat: 0.25, nostril: 0.5, shoulders: 1 }],
    [1.41, { jaw: 0.24, browIn: 0.95, pupil: 0.9, pallor: 0.4, sweat: 0.5 }]];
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


// ============================================================================
// W · THE MEMORY (bars 2-6, 3.478-12.174 s). Five years earlier: a dusty street, his friend, the blast, the hand.
// No flags, no insignia, no weapons, no injuries: two frightened men, and then one.
// ============================================================================
// the street behind a shot (falls back to plain dust while the set is being built)
function pwBg(ctx, cam, t, key, o = {}) {
    const draw = x => layer(x, cam, o.depth ?? 0.6, () => { x.save(); x.translate(540 + (o.dx || 0), 1000 + (o.dy || 0)); x.scale(o.sc ?? 1, o.sc ?? 1); x.translate(-540, -1000);
        if (typeof pwWarBack === 'function') pwWarBack(x, t, o.war || {});
        else { x.fillStyle = lg(x, 0, -400, 0, 2300, [[0, '#b9a480'], [0.55, '#8f7a5c'], [1, '#4a3c2c']]); x.fillRect(-900, -900, 2900, 3700); }
        x.restore(); });
    if ((o.blur || 0) > 1) soft(ctx, key, o.blur, draw); else draw(ctx);
}
// the far fires: a slow orange breathing with a few irregular flares (never a strobe)
function pwFire(t, sd = 0) { return 0.55 + 0.45 * fbm(t * 1.7, 31 + sd) + 0.25 * Math.max(0, fbm(t * 4.3, 77 + sd) - 0.62) * 2.6; }
function pwAsh(ctx, t, o) { if (typeof pwWarAsh === 'function') pwWarAsh(ctx, t, o); }
function pwSmoke(ctx, t, o) { if (typeof pwWarSmoke === 'function') pwWarSmoke(ctx, t, o); }
// daylight through dust with the fire on one side
function pwDayLight(ctx, t, o = {}) {
    const f = pwFire(t, o.sd || 0) * (o.fire ?? 1), fx = o.fx ?? -60, fy = o.fy ?? 900;
    bd2Light(ctx, o.amb || '#7e848e', [{ x: o.sx ?? 620, y: o.sy ?? 100, r: 1500, c: '#e6ecf6', k: o.sun ?? 0.4 }, { x: fx, y: fy, r: o.fr ?? 1100, c: '#ff8a3c', k: 0.62 * f },
        { x: o.px ?? 500, y: o.py ?? 860, r: o.pr ?? 620, c: '#ffc890', k: (o.face ?? 0.42) * (0.7 + 0.3 * f) }].concat(o.more || []), { bloom: false });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, fx, fy, 0, (o.fr ?? 1100) * 0.7, [[0, `rgba(255,130,50,${0.12 * f})`], [1, 'rgba(255,130,50,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
const PW_GRADE = 'rgba(190,160,130,0.2)';
function pwStreetLight(ctx, cam, t, o = {}) { bd2Light(ctx, PW_WAR.AMB, pwWarLights(cam, Object.assign({ t, depthBack: 0.6 }, o)).concat(o.more || [])); }
function pwFgSoft(ctx, cam, t, o = {}) { soft(ctx, 'pwfg', 4, x => layer(x, cam, 1.4, () => pwWarFg(x, t, Object.assign({ ash: false }, o)))); }

// ---------------------------------------------------------------- W1: the street. He is there, in uniform, five years younger
const PW_W1_S = [[0, { browIn: 0.55, browUp: 0.3, lookX: -0.55, lookY: -0.12, yaw: -0.24, roll: -0.03, press: 0.4, open: 1.1, pupil: 0.2 }],
    [0.62, { yaw: -0.28, lookX: -0.62, lookY: -0.2, browUp: 0.4 }],
    [1.05, { yaw: 0.2, lookX: 0.5, lookY: -0.24, roll: 0.03, browUp: 0.55, wide: 0.22, press: 0.1, jaw: 0.05 }, { shape: 'settle' }],
    [1.74, { yaw: 0.25, lookX: 0.58, jaw: 0.08, browIn: 0.7, wide: 0.3 }]];
shot(PT_T.mem, PT_T.w2, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = stCam([[0, { x: -46, y: 30, z: 1.0, r: -0.006 }], [dur, { x: 34, y: 0, z: 1.1, r: 0 }]], lt, t, 0.003);
    pwBg(ctx, cam, t, 'w1bg', { war: { dust: 0.2 } });
    layer(ctx, cam, 1, () => pwSmoke(ctx, t, { y: 1500, h: 500, a: 0.22, seed: 5 }));
    const walk = Math.sin(lt * 5.2), sx = lerp(520, 590, smooth(u));
    const G1 = st2TorsoPts(PW_SOLDIER, {}), arm = sd => ({ hand: [(sd < 0 ? G1.L.joint[0] : G1.R.joint[0]) + sd * 8, 600], ang: Math.PI / 2 + sd * 0.03, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.2 });
    stCU(ctx, cam, { armL: arm(-1), armR: arm(1), P: PW_SOLDIER, ex: azEx(PW_W1_S, lt, [0.3, 1.4]), Lt: PW_LT.dustR, t, cx: sx, cy: 850 + 7 * Math.abs(walk) * (1 - smooth(clamp((lt - 0.8) / 0.4))), s: 1.16, twist: lerp(-0.1, 0.12, smooth(clamp((lt - 0.7) / 0.5))), lean: 0.015 * walk * (1 - u), breathK: 1.4 });
    pwFgSoft(ctx, cam, t);
    pwAsh(ctx, t, { pale: 1, avoid: [[sx, 850, 250, 300]] });
    pwStreetLight(ctx, cam, t, { more: [{ x: sx, y: 900, r: 620, c: '#ffc48c', k: 0.5 }] });
    flash(ctx, 0.75 * Math.exp(-lt / 0.11), '222,200,170');
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W1 five years earlier: the street' });

// ---------------------------------------------------------------- W2: his face. The fires are close; he is afraid and trying not to show it
const PW_W2_S = [[0, { browIn: 0.7, browUp: 0.5, wide: 0.3, lookX: 0.5, lookY: -0.2, yaw: 0.16, open: 1.15, jaw: 0.08, pupil: 0.3, nostril: 0.4, sweat: 0.3 }],
    [0.4, { lookX: -0.45, lookY: -0.05, yaw: -0.08, jaw: 0.02, press: 0.5 }, { shape: 'snap' }],
    [0.75, { lookX: -0.3, lookY: 0.3, pitch: 0.06, press: 0.8, neck: 0.6, browUp: 0.3 }, { shape: 'settle' }],
    [0.98, { lookX: 0.5, lookY: -0.1, yaw: 0.18, pitch: -0.03, press: 0, jaw: 0.12, wide: 0.5, browUp: 0.7, neck: 0.3, shoulders: 0.8 }, { shape: 'snap' }],
    [1.3, { lookX: 0.4, yaw: 0.14, jaw: 0.06, wide: 0.35, shoulders: 0.5 }, { shape: 'settle' }]];
shot(PT_T.w2, PT_T.friend, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 10, y: 0, z: 1.0, r: 0.004 }], [dur, { x: -8, y: 8, z: 1.07, r: 0 }]], lt, t, 0.004);
    pwBg(ctx, cam, t, 'w2bg', { blur: 2.5, sc: 1.7, dx: -350, dy: -200, depth: 0.45, war: { dust: 0.3 } });
    layer(ctx, cam, 0.7, () => pwSmoke(ctx, t, { y: 500, h: 700, a: 0.34, seed: 9 }));
    const ex = azEx(PW_W2_S, lt, [0.42]);
    stCU(ctx, cam, { P: PW_SOLDIER, ex, Lt: PW_LT.dustR, t, cx: 520, cy: 830, s: 1.85, twist: 0.08, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 7), breathK: 1.8 });
    pwDayLight(ctx, t, { fire: 1.25, px: 520, py: 830, pr: 700, face: 0.5 });
    pwAsh(ctx, t, { n: 44, pale: 1, avoid: [[520, 830, 360, 430]] });
}, { post: { grade: PW_GRADE, vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'W2 afraid' });

// ---------------------------------------------------------------- W3: his friend. The hand lands on his shoulder on the downbeat (6.957 s)
const PW_LAND = PT_BAR(4) - PT_T.friend;
const PW_W3_S = [[0, { browIn: 0.7, browUp: 0.55, wide: 0.3, lookX: -0.2, lookY: 0.1, yaw: -0.05, press: 0.4, jaw: 0.05 }],
    [PW_LAND, { lookX: -0.1, wide: 0.4 }],
    [PW_LAND + 0.26, { yaw: 0.2, lookX: 0.55, lookY: -0.2, roll: 0.03, browUp: 0.6, browIn: 0.5, wide: 0.15, press: 0 }, { shape: 'settle' }],
    [PW_LAND + 0.75, Object.assign({}, PW_EX.nervS, { yaw: 0.22, lookX: 0.55, lookY: -0.2, roll: 0.04, wide: 0 }), { shape: 'settle' }],
    [1.74, Object.assign({}, PW_EX.nervS, { smile: 0.5, cheek: 0.3, yaw: 0.2, lookX: 0.5, lookY: -0.18, roll: 0.05, browIn: 0.35 })]];
const PW_W3_F = [[0, { browIn: 0.4, browUp: 0.3, lookX: -0.45, lookY: 0.12, yaw: -0.18, roll: -0.02, press: 0.2 }],
    [PW_LAND + 0.1, { browUp: 0.45, yaw: -0.16, lookX: -0.4 }],
    [PW_LAND + 0.5, Object.assign({}, PW_EX.nervF, { yaw: -0.14, roll: -0.06, lookX: -0.4, lookY: 0.12 }), { shape: 'settle' }],
    [PW_LAND + 0.95, Object.assign({}, PW_EX.nervF, { smile: 0.7, yaw: -0.14, roll: -0.07, lookX: -0.4, lookY: 0.12, pitch: 0.07 }), { shape: 'settle' }],
    [1.74, Object.assign({}, PW_EX.warmF, { yaw: -0.12, roll: -0.05, lookX: -0.4, lookY: 0.12, pitch: 0.02 })]];
shot(PT_T.friend, PT_T.friendCU, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 10, y: 0, z: 1.0, r: 0 }], [dur, { x: -22, y: -6, z: 1.04, r: 0 }]], lt, t, 0.003);
    pwBg(ctx, cam, t, 'w3bg', { blur: 2, sc: 1.35, dx: 30, dy: -330, depth: 0.5, war: { dust: 0.3 } });
    layer(ctx, cam, 0.75, () => pwSmoke(ctx, t, { y: 620, h: 600, a: 0.3, seed: 5 }));
    const a = clamp(lt / PW_LAND), lift = (1 - a) * (1 - a), land = hit(lt, PW_LAND, 0.04, 0.28), step = 1 - easeOut(clamp(lt / (PW_LAND * 0.9)));
    layer(ctx, cam, 1, () => pwDuo(ctx, t, { Lt: PW_LT.dustR, lift, press: 0.25 + 0.5 * land + 0.25 * smooth(clamp((lt - PW_LAND - 0.5) / 0.3)) * (0.5 + 0.5 * Math.sin((lt - PW_LAND) * 5)),
        sol: { y: 1300 + 9 * land, lean: 0.02 + 0.02 * land, twist: 0.06 + 0.07 * smooth(clamp((lt - PW_LAND) / 0.4)) }, fri: { x: 800 + 130 * step, y: 1246 + 10 * step },
        es: azEx(PW_W3_S, lt, [PW_LAND + 0.2, 1.5]), ef: azEx(PW_W3_F, lt, [0.2, 1.3]) }));
    pwDayLight(ctx, t, { px: 560, py: 1000, pr: 800, face: 0.5 });
    pwAsh(ctx, t, { n: 40, pale: 1, avoid: [[356, 1010, 210, 250], [800, 950, 220, 260]] });
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W3 the hand on his shoulder' });

// ---------------------------------------------------------------- W4: the friend's face. "We go home together." Then he hears it first
const PW_W4_F = [[0, Object.assign({}, PW_EX.warmF, { yaw: -0.14, roll: -0.05, lookX: -0.45, lookY: 0.1 })],
    [0.3, Object.assign({}, PW_EX.warmF, { smile: 0.85, cheek: 0.65, yaw: -0.2, roll: -0.09, lookX: -0.42, lookY: 0.12, pitch: 0.1 }), { shape: 'settle' }],
    [0.56, Object.assign({}, PW_EX.warmF, { smile: 0.9, cheek: 0.7, squint: 0.4, yaw: -0.1, roll: -0.02, lookX: -0.45, lookY: 0.05, pitch: -0.03 }), { shape: 'settle' }],
    [0.8, Object.assign({}, PW_EX.warmF, { smile: 0.7, yaw: -0.14, roll: -0.05, lookX: -0.45, lookY: 0.1, pitch: 0.03 })],
    [0.94, { smile: 0.3, cheek: 0.15, lookX: 0.55, lookY: -0.2, yaw: 0.1, roll: 0, browUp: 0.6, browIn: 0.3, wide: 0.3, squint: 0 }, { shape: 'snap' }],
    [1.24, { smile: 0.05, cheek: 0, lookX: 0.62, yaw: 0.22, browUp: 0.8, browIn: 0.5, wide: 0.6, jaw: 0.1, open: 1.2 }]];
shot(PT_T.friendCU, PT_T.blast, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: -0.004 }], [dur, { x: 10, y: 4, z: 1.06, r: 0 }]], lt, t, 0.004);
    pwBg(ctx, cam, t, 'w4bg', { blur: 2.5, sc: 1.8, dx: 400, dy: -290, depth: 0.45, war: { dust: 0.3 } });
    layer(ctx, cam, 0.7, () => pwSmoke(ctx, t, { y: 480, h: 700, a: 0.3, seed: 12 }));
    const ex = azEx(PW_W4_F, lt, [0.3]); ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.06, 0.74, 0.2, 11);
    stCU(ctx, cam, { P: PW_FRIEND, ex, Lt: PW_LT.dustR, t, cx: 560 + 10 * Math.sin(lt * 2.4), cy: 850 + 8 * hit(lt, 0.3, 0.06, 0.2), s: 1.8, twist: -0.1 + 0.16 * smooth(clamp((lt - 0.94) / 0.2)), lean: -0.02 + 0.02 * Math.sin(lt * 2.4), armL: null, armR: null, breathK: 1.6 });
    pwDayLight(ctx, t, { fire: 1.2, px: 560, py: 850, pr: 700, face: 0.52 });
    pwAsh(ctx, t, { n: 44, pale: 1, avoid: [[560, 850, 360, 430]] });
}, { post: { grade: PW_GRADE, vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'W4 the friend: the promise' });

// ---------------------------------------------------------------- W5: far down the street. Light, then the dust comes
shot(PT_T.blast, PT_T.down, (ctx, lt, t, dur) => {
    const tb = PT_T.blast + 0.07, tau = Math.max(0, t - tb), on = t >= tb, fl = on ? pwWarBlastK(tau) : 0;
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 0, y: 14, z: 1.06 }]], lt, t, 0);
    layer(ctx, cam, 0.6, () => pwWarBack(ctx, t, { dust: 0.3, tBlast: on ? tb : undefined }));
    if (on) layer(ctx, cam, 0.6, () => pwWarBlast(ctx, t, tb, {}));
    // it is behind them: the light arrives first, then they flinch and duck, the friend pulling him down
    const st = smooth(clamp((tau - 0.05) / 0.12)) * (on ? 1 : 0), duck = on ? smooth(clamp((tau - 0.14) / 0.3)) : 0;
    const fear = { wide: 0.9 * st * (1 - 0.8 * duck), open: 1.1 + 0.2 * st, browUp: 0.5 + 0.4 * st, browIn: 0.5 + 0.4 * st, jaw: 0.24 * st, squint: 0.9 * duck, pitch: 0.2 * duck, pupil: 0.5 * st };
    layer(ctx, cam, 1, () => pwDuo(ctx, t, { Lt: PW_LT.dustR, press: 0.4 + 0.6 * st,
        sol: { x: 330 + 14 * duck, y: 1640 + 190 * duck, s: 0.78, lean: 0.07 * duck, twist: 0.1 }, fri: { x: 704 - 30 * duck, y: 1600 + 150 * duck, s: 0.819, lean: -0.12 * duck },
        es: Object.assign({ smile: 0.3 * (1 - st), yaw: 0.2 - 0.1 * st, lookX: 0.4 * (1 - st), roll: 0.03 + 0.05 * duck }, fear), ef: Object.assign({ smile: 0.45 * (1 - st), yaw: -0.12 + 0.3 * st, lookX: -0.35 + 0.9 * st, lookY: -0.2 * st, roll: -0.05 - 0.06 * duck }, fear) }));
    pwFgSoft(ctx, cam, t, { tBlast: on ? tb : undefined });
    pwAsh(ctx, t, { seed: 5, pale: 1 });
    pwStreetLight(ctx, cam, t, { tBlast: on ? tb : undefined, more: [{ x: 520, y: 1250, r: 620, c: '#ffb070', k: 0.3 + 0.25 * fl }] });
    const ov = smooth(clamp((tau - 0.47) / 0.2)); if (on && ov > 0.01) { ctx.save(); ctx.globalAlpha = ov; layer(ctx, cam, 0.6, () => pwWarBlast(ctx, t, tb, {})); ctx.restore(); }
}, { post: { grade: PW_GRADE, vig: 0.8, grain: 0.08, bloom: 0.12 }, name: 'W5 the blast, far off; the dust' });

// ---------------------------------------------------------------- W6: on the ground. Dust everywhere; he opens his eyes
function pwDust(ctx, t, clear) { if (typeof pwWarDustScene === 'function') pwWarDustScene(ctx, t, { clear }); else { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#c4ad88'], [0.6, '#a58c66'], [1, '#6e5a40']]); ctx.fillRect(-400, -400, 1900, 2800); } }
function pwGround(ctx, y, a = 1) { ctx.fillStyle = lg(ctx, 0, y - 40, 0, y + 900, [[0, `rgba(126,106,78,0)`], [0.06, `rgba(126,106,78,${a})`], [1, `rgba(74,60,44,${a})`]]); ctx.fillRect(-400, y - 40, 1900, 1400);
    const r = rngFrom(515); for (let k = 0; k < 120; k++) { const x = -300 + r() * 1700, yy = y + r() * r() * 800, s = 2 + r() * 9 * (0.4 + (yy - y) / 700); ctx.fillStyle = col(r() < 0.5 ? '#5a4a36' : '#b8a482', (0.25 + 0.4 * r()) * a); ctx.beginPath(); ctx.ellipse(x, yy, s * 1.5, s * 0.7, r() * 3, 0, TAU); ctx.fill(); } }
const PW_W6_S = [[0, { blink: 1, browIn: 0.8, browUp: 0.2, press: 0.6, pallor: 0.4 }],
    [0.16, { blink: 0.55, lookX: 0.1, lookY: 0.3, open: 1.0, jaw: 0.12, press: 0, browUp: 0.5 }],
    [0.27, { blink: 1 }, { shape: 'snap' }],
    [0.4, { blink: 0.2, lookX: -0.2, lookY: -0.2, wide: 0.3, jaw: 0.2, browUp: 0.7, pupil: 0.5 }],
    [0.72, { blink: 0, lookX: 0, lookY: -0.75, wide: 0.7, jaw: 0.24, browUp: 0.9, browIn: 0.9, open: 1.3, pupil: 0.7 }, { shape: 'settle' }]];
shot(PT_T.down, PT_T.reach, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = stCam([[0, { x: 0, y: 0, z: 1.04, r: 0.01 }], [dur, { x: 14, y: 0, z: 1.0, r: 0 }]], lt, t, 0);
    layer(ctx, cam, 1, () => pwWarDustScene(ctx, t, { clear: 0.1 + 0.4 * u, part: 'back' }));
    const ex = azEx(PW_W6_S, lt, []), k = lerp(6, 1, smooth(clamp(lt / 0.32)));
    // his head lies on its side, crown to the right; the focus finds him slowly
    soft(ctx, 'w6s', k, x => layer(x, cam, 1, () => { x.save(); x.translate(640, 1030 - 6 * Math.sin(lt * 7)); x.rotate(1.28 - 0.05 * smooth(u)); stFig(x, { P: PW_SOLDIER, ex, Lt: PW_LT.dust, t, x: 0, y: 300 * 1.72, s: 1.72, twist: 0.1, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 8), breathK: 2 }); x.restore();
        pwGround(x, 1262, 0.9); }));
    layer(ctx, cam, 1, () => pwWarDustScene(ctx, t, { clear: 0.1 + 0.4 * u, part: 'front' }));
    bd2Light(ctx, '#a89c88', [{ x: 1000, y: 500, r: 1300, c: '#ffb070', k: 0.36 * pwFire(t) }, { x: 400, y: 700, r: 1100, c: '#fff0d8', k: 0.4 }], { bloom: false });
    // dust still hanging between us and him
    ctx.fillStyle = `rgba(200,184,156,${lerp(0.42, 0.06, smooth(clamp(lt / 0.4)))})`; ctx.fillRect(0, 0, W, H);
    flash(ctx, 0.95 * Math.exp(-lt / 0.09), '206,190,160');
}, { post: { grade: 'rgba(190,170,140,0.26)', vig: 0.95, grain: 0.085, bloom: 0.08 }, name: 'W6 on the ground: he opens his eyes' });

// ---------------------------------------------------------------- W7: the red wristband in the dust. He reaches. The cut comes before they touch
const PW_REACH = { y: 1096, s: 1.12, rotS: 0.07, rotF: 0.1, drop: 74 };
function pwReachGap(lt, dur) { return lerp(250, 26, easeOut(clamp(lt / dur))); }
shot(PT_T.reach, PT_T.table, (ctx, lt, t, dur) => {
    const u = lt / dur, R = PW_REACH, gap = pwReachGap(lt, dur), cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 10, y: 4, z: 1.07, r: 0 }]], lt, t, 0);
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(0, -80); pwWarDustScene(ctx, t, { clear: 0.5 + 0.2 * u, part: 'back' }); ctx.restore(); });
    layer(ctx, cam, 1, () => {
        pwGround(ctx, 985, 0.92);
        ctx.save(); ctx.translate(0, -80); pwWarDustScene(ctx, t, { clear: 0.5 + 0.2 * u, part: 'ground' }); ctx.restore();
        const tf0 = pwReachTip(0, 0, R.s, R.rotF, { who: 'friend', flip: true, reach: 0 }), ts0 = pwReachTip(0, 0, R.s, R.rotS, { who: 'soldier', reach: 0.85 });
        const fx = 540 + 13 - tf0[0], fy = R.y + R.drop - tf0[1], sx = 540 - 13 - gap - ts0[0], sy = R.y - ts0[1] + 10 * (1 - u);
        // contact shadows: both arms lie on the ground
        ctx.fillStyle = 'rgba(40,28,18,0.3)'; ctx.beginPath(); ctx.ellipse(fx + 260, fy + 62, 560, 30, -0.1, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx - 240, sy + 78, 520, 30, 0.07, 0, TAU); ctx.fill();
        pwReachHand(ctx, fx, fy, R.s, R.rotF, { who: 'friend', flip: true, reach: 0, dust: 0.6, t: PT_T.reach });
        pwReachHand(ctx, sx, sy, R.s, R.rotS, { who: 'soldier', reach: lerp(0.45, 0.95, smooth(u)), tremor: 1.1, t, dust: 0.3 }); });
    bd2Light(ctx, '#a89c88', [{ x: 1050, y: 800, r: 1200, c: '#ffb070', k: 0.36 * pwFire(t) }, { x: 380, y: 800, r: 1100, c: '#fff0d8', k: 0.42 }], { bloom: false });
    ctx.fillStyle = `rgba(200,184,156,${lerp(0.14, 0.06, smooth(u))})`; ctx.fillRect(0, 0, W, H);
    pwAsh(ctx, t, { n: 50, calm: 0.5, pale: 1 });
}, { post: { grade: 'rgba(190,170,140,0.26)', vig: 0.95, grain: 0.085, bloom: 0.08 }, name: 'W7 the wristband; fingertips almost touch' });

// ============================================================================
// C · THE BODY REACTS (from bar 7, 12.174 s). Match cut: the same reaching hand, now on the birthday tablecloth.
// ============================================================================
// what is left of the red balloon lies where the wristband was
function ptBalloonScrap(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(40,20,10,0.26)'; ctx.beginPath(); ctx.ellipse(-10, 24, 150, 22, 0, 0, TAU); ctx.fill();
    // the ribbon, still tied to the neck, curls away across the cloth
    ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(96, 12); ctx.bezierCurveTo(170, -26, 210, 46, 290, 6); ctx.bezierCurveTo(336, -18, 362, 34, 430, 20); ctx.stroke();
    ctx.strokeStyle = '#efe4c8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(96, 6); ctx.bezierCurveTo(170, -32, 210, 40, 290, 0); ctx.bezierCurveTo(336, -24, 362, 28, 430, 14); ctx.stroke();
    // a limp, torn skin of rubber: ragged on the far side, three pointed tatters, the knotted neck on the right
    const p = () => { ctx.beginPath(); ctx.moveTo(84, 4); ctx.lineTo(52, -14); ctx.bezierCurveTo(20, -30, -10, -22, -24, -34); ctx.lineTo(-40, -12); ctx.lineTo(-66, -40); ctx.lineTo(-84, -14); ctx.lineTo(-128, -30);
        ctx.bezierCurveTo(-150, -10, -160, 12, -140, 22); ctx.lineTo(-108, 12); ctx.lineTo(-92, 30); ctx.bezierCurveTo(-50, 22, -20, 34, 20, 26); ctx.bezierCurveTo(44, 22, 60, 18, 84, 4); ctx.closePath(); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 6; p(); ctx.stroke(); ctx.fillStyle = lg(ctx, 0, -40, 0, 34, [[0, '#e8483a'], [0.55, '#c0261e'], [1, '#7c1412']]); p(); ctx.fill();
    // folds and a dull highlight: it is flat now
    ctx.strokeStyle = 'rgba(90,12,12,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-70, -8, -30, 6); ctx.moveTo(-50, -14); ctx.quadraticCurveTo(-10, -4, 40, -2); ctx.moveTo(-20, 16); ctx.quadraticCurveTo(20, 10, 56, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,196,176,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-112, -16); ctx.quadraticCurveTo(-96, -20, -84, -10); ctx.moveTo(0, -18); ctx.quadraticCurveTo(24, -16, 44, -8); ctx.stroke();
    // the knot
    ctx.fillStyle = '#9c1c18'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(92, 6, 12, 9, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(116, -6); ctx.lineTo(114, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
}
shot(PT_T.table, PT_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, R = PW_REACH, warm = lerp(0.3, 0.62, smooth(u)), cam = stCam([[0, { x: 10, y: 4, z: 1.07, r: 0 }], [dur, { x: 0, y: 0, z: 1.1, r: 0 }]], lt, t, 0.003);
    ptPartyBg(ctx, cam, t, 'c1bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000 });
        ptBalloonScrap(ctx, 720, R.y + R.drop + 6, 1.05);
        // the same hand, the same place in the frame: the fingers that reached now claw into the cloth
        const curl = smooth(clamp((lt - 0.1) / 0.45)), re = lerp(0.95, 0.7, curl), ts0 = pwReachTip(0, 0, R.s, R.rotS, { who: 'soldier', reach: 0.95 });
        const sx = 540 - 13 - 26 - ts0[0] - 10 * curl, sy = R.y - ts0[1];
        ctx.fillStyle = 'rgba(40,24,14,0.3)'; ctx.beginPath(); ctx.ellipse(sx - 200, sy + 80, 520, 30, 0.07, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx + 160, sy + 60, 150, 34, 0, 0, TAU); ctx.fill();
        pwReachHand(ctx, sx, sy, R.s, R.rotS, { who: 'soldier', reach: re, claw: curl, tremor: 1.3 + 0.7 * curl, t, dust: 0, sleeve: PT_DAD.sleeve, skin: PT_SKIN }); });
    bd2Light(ctx, ttHex(mix('#8a96b0', '#c8a888', warm)), [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.6 * warm * bd2Flick(t, 5, 0.7) }], { bloom: false });
}, { post: { grade: t => { const w = smooth(clamp((t - PT_T.table) / 0.8)); return `rgba(${Math.round(lerp(120, 220, w))},${Math.round(lerp(140, 150, w))},${Math.round(lerp(170, 110, w))},0.26)`; }, vig: 0.95, grain: 0.075, bloom: 0.08 }, name: 'C1 match cut: his hand on the tablecloth' });
// C2: Mia. She has seen his face change: confused, then worried
const PT_C2_MIA = [[0, { smile: 0.35, shut: 1, browUp: 0.7, open: 1.3, lookX: -0.3, lookY: -0.3, yaw: -0.16, roll: 0.03 }],
    [0.26, { smile: 0.25, browUp: 0.9, browIn: 0.35, open: 1.4, lookX: 0.42, lookY: -0.38, yaw: 0.16, roll: -0.1, asym: 0.3 }, { shape: 'snap' }], [0.75, { smile: 0.18, browIn: 0.5, browUp: 1, open: 1.42, roll: -0.09, pitch: 0.03, jaw: 0.05 }, { shape: 'settle' }]];
shot(PT_T.mia, PT_T.face, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -14, y: 0, z: 1.04, r: -0.004 }], [dur, { x: 0, y: 6, z: 1.12, r: 0 }]], lt, t, 0.004);
    ptPartyBg(ctx, cam, t, 'c2mbg', { warm: 0.85, blur: 7, depth: 0.4, dx: 220, sc: 1.5, room: { guests: [0] } });
    const cf = bd2Flick(t, 3, 1), Gm = st2TorsoPts(PT_MIA, { twist: 0.12 }), mArm = sd => ({ hand: [(sd < 0 ? Gm.L.joint[0] : Gm.R.joint[0]) + sd * 6, 600], ang: Math.PI / 2 + sd * 0.03, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.15 });
    stCU(ctx, cam, { P: PT_MIA, ex: azEx(PT_C2_MIA, lt, []), Lt: Object.assign({}, PT_LT.partyR, { k: 1.0 + 0.3 * (cf - 1) }), t, cx: 520, cy: 800, s: 1.5, twist: 0.12, lean: 0.02, breathK: 1, armL: mArm(-1), armR: mArm(1) });
    glow(ctx, 900, 1700, 800, '#ffb060', 0.16 * cf);
}, { post: { grade: 'rgba(255,170,90,0.2)', vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'C2 Mia: confused, concerned' });
// C3: his face in the present: head and shoulders lowered, he is not here. Breath short and high, sweat at the temple
const PT_C2_DAD = [[0, { browIn: 0.9, browUp: 0.35, wide: 0.2, pupil: 0.6, open: 1.14, jaw: 0.05, press: 0.5, pallor: 0.36, sweat: 0.55, lookX: -0.3, lookY: 0.4, yaw: 0.12, pitch: 0.1, roll: 0.04, nostril: 0.7, neck: 0.7, shoulders: 0.5 }],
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
