// ============================================================================
// PTSD V3 · the opening, 0 - 14.769 s (bars 1-8 of "The Haunted Dance", 130 BPM: bar 1.846 s, beat 0.4615 s).
// V2's approved story, sets and designs, re-timed to the V3 soundtrack and reworked where the user asked.
//   A1  0.000  OPENING    close on Dad: a soft smile, his eyes on his daughter; seven candle flames in his eyes
//   A2  0.923  bar 1 b3   the table: she looks up at him, leans in; the red balloon BURSTS on the bar-2 downbeat (1.846)
//   A3  2.308  bar 2 b2   his eyes: the smile is gone; the war in his pupils; the camera falls into the eye
//   W1  3.692  bar 3      five years earlier: the street; he walks, scans, flinches at a far boom (4.615), breathes out
//   W2  5.538  bar 4      close: grit trickles on him (6.000), he swallows (6.462), footsteps: his eyes go right (6.923)
//   W3  7.385  MEMORY     his friend steps in; the hand lands on his shoulder (7.846); eye contact, a nod, two pats
//                         (8.308, 8.538); his shoulders come down; they smile
//   W4  8.769  bar 5 b4   the friend's smile, close; he hears it first
//   W5  9.231  IMPACT     far down the street the flash; they turn; the layered shock front comes (9.577) and reaches them
//   W5B 9.923  hit 3      inside it: shoved forward, arms up (9.923), knees buckle (10.154), falling, a hand out
//   W6 10.500  hit 5      on the ground: he lands (match on action); dust settles; focus and exposure breathe;
//                         his eyes open on the hook's return (11.077)
//   W7 11.538  HANDS      the two hands in the dust: his reaches, the friend's lies still; the cut comes before they touch
//   C1 12.923  BALLOON    match cut: the same hand on the birthday tablecloth, the broken red balloon where the friend's was
//   C2 13.846  the suspended beat: Mia, still, looking at him
//   C3 14.308  the groove returns: his face, a beat (the body section takes over at 14.769)
// ============================================================================
'use strict';
const PT_T = { a2: PT_BB(0, 2), burst: PT_BAR(1), eyes: PT_BB(1, 1), mem: PT_BAR(2), w2: PT_BAR(3), friend: PT_BAR(4), land: PT_BB(4, 1), friendCU: PT_BB(4, 3),
    blast: PT_BAR(5), hit2: PT_BB(5, 0, 3), stagger: PT_BB(5, 1, 2), buckle: PT_BB(5, 2), down: PT_BB(5, 2, 3), roll: PT_BB(5, 3), hands: PT_BAR(6), reach: PT_BB(6, 1),
    table: PT_BAR(7), mia: PT_BB(7, 2), face: PT_BB(7, 3), end: PT_BAR(8),
    // names kept from V1/V2 (other files may read them)
    calm: PT_BAR(3), lights: PT_BAR(4), fear: PT_BAR(5), brake: PT_BB(5, 2), glare: PT_BB(5, 3), impact: PT_BAR(5), still: PT_BB(7, 2), hit: PT_BB(7, 2) };
// the party behind a close-up: the room out of focus (the fallback keeps the shots working while the set is built)
function ptPartyBg(ctx, cam, t, key, o = {}) {
    const warm = o.warm ?? 1, d = o.blur ?? 5;
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); pv4oRoomBack(x, t, Object.assign({ warm, popT: PT_T.burst }, o.room || {})); x.restore(); })); return; }
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, ttHex(mix('#1c2026', '#3a2218', warm))], [1, ttHex(mix('#0c0e12', '#140c0a', warm))]]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.5, () => azBokeh(ctx, t, 26, 5, [-200, 100, 1480, 900], warm > 0.5 ? ['#ffb060', '#ffd890', '#e0503a', '#60a8c0'] : ['#8aa0b8', '#a8b8c8'], { R: 46, a: 0.3 }));
}
// ---------------------------------------------------------------- A1: he is happy
const PT_A1_DAD = [[0, { smile: 0.62, cheek: 0.5, jaw: 0.05, squint: 0.1, browUp: 0.35, lookX: -0.42, lookY: 0.3, yaw: -0.16, roll: -0.07, pitch: 0.07 }],
    [0.34, { smile: 0.74, cheek: 0.6, jaw: 0.1, squint: 0.16, browUp: 0.45, yaw: -0.2, roll: -0.09, pitch: 0.09 }, { shape: 'settle' }],
    [0.6, { smile: 0.8, jaw: 0.14, lookY: 0.34 }, { shape: 'settle' }],
    [0.9, { smile: 0.76, cheek: 0.62, jaw: 0.08 }]];
shot(0, PT_T.a2, (ctx, lt, t) => {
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
// V4 (user: "make the balloon pop more impactful ... a convincing involuntary reaction from the father"): the pop is
// PT_A2_P into the shot. Mia: a child's quick blink two frames after it, then she twists round to see what is left of the
// balloon, mouth open, and starts to giggle. Dad: three frames after it his eyes snap wide and he drags a breath in; then
// the whole body flinches (shoulders to his ears, head ducked and pulled away from the noise, eyes squeezed shut, a fist
// jerked up to his collar) and, where everyone else laughs it off, he does not come back down: he stays up there, staring
const PT_A2_P = PT_T.burst - PT_T.a2;   // 0.923
const PT_A2_MIA = [[0, { smile: 1, cheek: 0.35, shut: 1, browUp: 0.9, open: 1.36, lookX: 0.42, lookY: -0.36, yaw: 0.26, pitch: -0.08, roll: 0.08 }],
    [0.3, { smile: 1, browUp: 1, yaw: 0.24, pitch: -0.1 }, { shape: 'settle' }],
    [0.52, { smile: 0.95, lookX: 0.45, lookY: 0.2, yaw: 0.15, pitch: 0.08, roll: 0.05, blink: 0.9 }, { shape: 'snap' }],
    [0.6, { blink: 0 }], [PT_A2_P + 0.02, { smile: 0.95, cheek: 0.4, browUp: 0.95 }],
    [PT_A2_P + 0.07, { blink: 1, smile: 0.5, cheek: 0.2, browUp: 0.6, pitch: 0.12, jaw: 0.1 }, { shape: 'snap' }],
    [PT_A2_P + 0.17, { blink: 0.2, smile: 0.15, cheek: 0.05, shut: 0, wide: 0.6, open: 1.42, browUp: 1, jaw: 0.34, lookX: -0.5, lookY: -0.55, yaw: -0.16, pitch: -0.08, roll: -0.04 }, { shape: 'snap' }],
    [PT_A2_P + 0.25, { blink: 0, yaw: -0.3, lookX: -0.62, pitch: -0.12 }, { shape: 'settle' }],
    [1.385, { smile: 0.72, cheek: 0.4, jaw: 0.3, wide: 0.3, yaw: -0.34, roll: -0.07 }]];
const PT_A2_DAD = [[0, { smile: 0.76, cheek: 0.25, wide: 0.2, jaw: 0.08, squint: 0, open: 1.3, browUp: 0.5, lookX: -0.55, lookY: 0.42, yaw: -0.3, roll: -0.08, pitch: 0.1 }],
    [0.4, { smile: 0.84, jaw: 0.12, pitch: 0.12, squint: 0.04 }, { shape: 'settle' }], [PT_A2_P + 0.04, { smile: 0.8 }],
    [PT_A2_P + 0.065, { smile: 0.2, cheek: 0.05, jaw: 0.24, wide: 1, open: 1.46, squint: 0, browUp: 1, browIn: 0.35, lookX: -0.3, lookY: 0.05, yaw: -0.24, pitch: 0.02, roll: -0.02 }, { shape: 'snap' }], [PT_A2_P + 0.115, { jaw: 0.26 }],
    [PT_A2_P + 0.17, { smile: 0, cheek: 0.35, jaw: 0.05, wide: 0, blink: 1, squint: 1, browUp: 0.05, browIn: 1, press: 0.5, nostril: 0.7, pitch: 0.17, yaw: -0.1, roll: 0.08, lookX: 0, lookY: 0 }, { shape: 'snap' }],
    [PT_A2_P + 0.31, { pitch: 0.15, roll: 0.07 }],
    [PT_A2_P + 0.39, { blink: 0, squint: 0.05, cheek: 0, wide: 0.6, open: 1.32, pupil: 0.3, browUp: 0.62, browIn: 0.85, press: 0.2, jaw: 0.1, lookX: 0.02, lookY: 0.02, yaw: -0.05, pitch: 0.11, roll: 0.05, pallor: 0.15 }, { shape: 'snap' }],
    [1.385, { pallor: 0.22, pupil: 0.4, jaw: 0.12 }]];
// his startle as numbers: tau = seconds after the pop. jerk: the involuntary spike; keep: what does not let go afterwards
function ptStartle(tau) { const a = tau - 0.055; if (a <= 0) return { jerk: 0, keep: 0, arm: 0, a }; return { jerk: hit(a, 0, 0.028, 0.3) / 0.72, keep: smooth(clamp(a / 0.09)), arm: clamp(backOut(clamp(a / 0.16))), a }; }
// the fist he has jerked up to his collar (his right hand: the screen-left arm), knuckles tight, not quite still
function ptStartleArm(S, t, dy = 0) { if (S.arm <= 0.001) return null; const u = S.arm, tr = S.keep * (1 - 0.6 * S.jerk);
    return pv4oFistArm(PT_DAD.skin, { hand: [lerp(-300, -70, u) + 1.6 * Math.sin(t * 43) * tr, lerp(640, 76 + dy, u) - 16 * S.jerk + 1.4 * Math.sin(t * 57 + 1) * tr], elbow: [lerp(-292, -306, u), lerp(392, 352 + dy * 0.6, u) - 20 * S.jerk] },
        { k: 1.0, grip: 0.4 + 0.5 * S.keep, flex: 0.22 * clamp(u), band: { t } }); }   // round 2: the 3D fist; his friend's faded band shows at the cuff (this is the wrist the ending uses)
shot(PT_T.a2, PT_T.eyes, (ctx, lt, t, dur) => {
    const tp = t - PT_T.burst, sh = tp >= 0 ? shake(t, 13 * Math.exp(-tp / 0.07), 2, 40) : { x: 0, y: 0 };
    const c0 = stCam([[0, { x: -20, y: -70, z: 1.3, r: 0.004 }], [dur, { x: -6, y: -60, z: 1.4, r: 0 }]], lt, t, 0.003), cam = { x: c0.x + sh.x, y: c0.y + sh.y, z: c0.z + (tp >= 0 ? 0.035 * Math.exp(-tp / 0.09) : 0), r: c0.r };
    const blow = smooth(clamp((lt - 0.4) / 0.45)) * (tp < 0 ? 1 : Math.exp(-tp / 0.05)), puff = tp >= 0.03 ? hit(tp, 0.03, 0.03, 0.16) : 0, room = { warm: 1, popT: PT_T.burst, lit: 7, blow: blow * 0.5 + 0.55 * puff, t };
    layer(ctx, cam, 0.6, () => pv4oRoomBack(ctx, t, room));
    layer(ctx, cam, 0.6, () => { ptBalloonPop(ctx, t, PT_T.burst, room); pv4oPopExtra(ctx, t, PT_T.burst); });
    const cf = bd2Flick(t, 3, 1), LtD = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.97 + 0.4 * (cf - 1)) }), LtM = Object.assign({}, PT_LT.partyR, { k: 0.98 });
    const S = ptStartle(tp), sdD = (PT_DAD.seed || 1) * 0.37, bpD = 3.4 + ((PT_DAD.seed || 1) % 5) * 0.2, br0 = 0.5 + 0.5 * Math.sin(TAU * t / bpD + sdD), still = S.keep * (1 - 0.5 * S.jerk);
    stCU(ctx, cam, { P: PT_DAD, ex: azEx(PT_A2_DAD, lt, []), Lt: LtD, t, cx: 826 + S.keep * (9 + 9 * S.jerk), cy: 815 - 9 * S.jerk + 4 * S.keep, s: 0.76, twist: -0.3 + 0.1 * S.keep, lean: -0.05 + S.keep * (0.06 + 0.035 * S.jerk),
        armL: ptStartleArm(S, t), armR: null, shrugL: S.keep * (0.75 + 0.7 * S.jerk), shrugR: S.keep * (0.6 + 0.6 * S.jerk), head: { dx: 1.1 * Math.sin(t * 46) * still, dy: S.keep * (13 + 20 * S.jerk) },
        breath: lerp(br0, 1.5, S.keep) + 0.1 * Math.sin(t * 39) * still });
    // Mia: leaning in to her candles; the bang makes her duck a little, then she swings round toward the balloon
    const ml = lerp(0.06, 0.2, smooth(clamp(lt / 0.7))) * (tp < 0 ? 1 : lerp(1, 0.55, smooth(clamp((tp - 0.1) / 0.24)))), mj = tp > 0.04 ? hit(tp, 0.045, 0.03, 0.14) : 0, mt = smooth(clamp((tp - 0.12) / 0.22));
    stCU(ctx, cam, { P: PT_MIA, ex: azEx(PT_A2_MIA, lt, []), Lt: LtM, t, cx: 236 + 26 * ml / 0.2 + 16 * mt, cy: 880 + 26 * ml / 0.2 + 9 * mj, s: 0.6, twist: 0.3 - 0.34 * mt, lean: ml - 0.05 * mt, armL: null, armR: null, breathK: 1,
        shrugL: 0.7 * mj, shrugR: 0.6 * mj });
    layer(ctx, cam, 1, () => ptTable(ctx, t, room));
    layer(ctx, cam, 1, () => pv4oPopNear(ctx, t, PT_T.burst, [268, 528], [470, 1330]));
    ptConfetti(ctx, t, Object.assign({ seed: 4251 }, room));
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
    // as the eye fills the frame it settles lower, so the mouth drops out of frame below the caption band
    const cam = { x: lerp(0, eyeX - 540, clamp(u * 1.2) * 0.4 + dive * 0.6), y: lerp(40, eyeY - 960, clamp(u * 1.2) * 0.5 + dive * 0.5) - 380 * smooth(clamp((lt - 0.75) / 0.35)) * (1 - dive) / z, z, r: 0 };
    const cold = ptA3Cold(t);
    ptPartyBg(ctx, cam, t, 'a3bg', { warm: 1 - cold, blur: 7, depth: 0.35 });
    ctx.fillStyle = `rgba(4,8,16,${0.55 * cold})`; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_A3_DAD, lt, []); ex.spasm = 0.12 * cold;
    const beams = smooth(clamp((lt - 0.3) / 0.95));
    const Lt = ptLt(PT_LT.party, PT_LT.beams, cold * 0.85);
    ptWithEyeFx((c, ix, iy, R, sd) => { ptEyeCandles(c, ix, iy, R, t, 1 - clamp(lt / 0.25)); if (typeof pwWarEye === 'function') pwWarEye(c, ix, iy, R, beams, t); }, () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.1 * (1 - cold), armL: ptStartleArm(ptStartle(t - PT_T.burst), t, 84), armR: null, shrugL: 0.75 + 0.08 * Math.sin(lt * 11), shrugR: 0.6 + 0.08 * Math.sin(lt * 11 + 0.4),
            head: { dx: 1.6 * Math.sin(t * 46), dy: 13 }, breath: 0.9 + 0.5 * Math.sin(lt * 11), breathK: 0.6 + 1.6 * cold }));
    // the light of the beams on his face, then everything is the light
    const [sx, sy] = bd2Scr(cam, 1, eyeX, eyeY);
    glow(ctx, 300, 900, 900, '#ff9a48', 0.1 * beams * (0.6 + 0.4 * Math.sin(t * 23))); if (dive > 0) { glow(ctx, sx, sy, 300 + 2400 * dive, '#e8c9a0', clamp(dive * 1.5)); flash(ctx, clamp((dive - 0.55) / 0.45), '222,200,170'); }
}, { post: { grade: t => { const c = ptA3Cold(t); return `rgba(${Math.round(lerp(255, 80, c))},${Math.round(lerp(160, 130, c))},${Math.round(lerp(70, 200, c))},0.3)`; }, vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'A3 the war in his pupils' });


// ============================================================================
// W · THE MEMORY (bars 3-7, 3.692-12.923 s). Five years earlier: a dusty street, his friend, the blast, the hand.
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

function pwDust(ctx, t, clear) { if (typeof pwWarDustScene === 'function') pwWarDustScene(ctx, t, { clear }); else { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#c4ad88'], [0.6, '#a58c66'], [1, '#6e5a40']]); ctx.fillRect(-400, -400, 1900, 2800); } }
function pwGround(ctx, y, a = 1) { ctx.fillStyle = lg(ctx, 0, y - 40, 0, y + 900, [[0, `rgba(126,106,78,0)`], [0.06, `rgba(126,106,78,${a})`], [1, `rgba(74,60,44,${a})`]]); ctx.fillRect(-400, y - 40, 1900, 1400);
    const r = rngFrom(515); for (let k = 0; k < 120; k++) { const x = -300 + r() * 1700, yy = y + r() * r() * 800, s = 2 + r() * 9 * (0.4 + (yy - y) / 700); ctx.fillStyle = col(r() < 0.5 ? '#5a4a36' : '#b8a482', (0.25 + 0.4 * r()) * a); ctx.beginPath(); ctx.ellipse(x, yy, s * 1.5, s * 0.7, r() * 3, 0, TAU); ctx.fill(); } }

// what is left of the red balloon lies where the wristband was
// V3 round 4 (user: "strengthen the visual connection between the red wristband and the red balloon fragment"): the burst
// balloon as the wristband's twin. Same frame as pwWristband (x along the forearm, the band across it, w = its size): the
// balloon's rolled red lip lies exactly where the band was, as a loop of the same width and bow; the knotted neck sits where
// the band's knot was; the torn skin flares toward where the hand was, and the ribbon curls back along the forearm's line
function ptBalloonLoop(ctx, x, y, w, rot, o = {}) {
    const t = o.t || 0, hw = 56, bow = 8, k = w / 100;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // soft contact shadow on the cloth
    { const dn0 = pwDown(ctx); ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(50,20,10,0.16)'; ctx.beginPath(); ctx.ellipse(34 + dn0[0] * 8, dn0[1] * 8, 58, hw + 4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // the ribbon: from the knot back along the forearm's line, in loose curls (the band's tails, grown long)
    const ky = -0.2 * 40, dn = pwDown(ctx), da = Math.atan2(dn[1], dn[0]) + 0.35, ca = Math.cos(da), sa = Math.sin(da), px = -sa, py = ca;
    // the ribbon: from the knot it falls the way the band's tails hang, in three loose curls
    const rib = (dx, dy) => { ctx.beginPath(); const P = (u, v) => [-4 + dx + ca * u + px * v, ky + dy + sa * u + py * v]; let q = P(0, 0); ctx.moveTo(q[0], q[1]);
        for (let i = 1; i <= 60; i++) { const u = i / 60, ph = u * 1.7 * TAU + 0.5, wv = Math.sin(ph) * 30 * (0.35 + u); q = P(170 * u + 14 * Math.sin(2 * ph), wv); ctx.lineTo(q[0], q[1]); } };
    ctx.strokeStyle = 'rgba(60,30,16,0.35)'; ctx.lineWidth = 8; rib(3, 5); ctx.stroke();
    ctx.strokeStyle = '#3a1410'; ctx.lineWidth = 7.5; rib(0, 0); ctx.stroke(); ctx.strokeStyle = '#e0453a'; ctx.lineWidth = 4.5; rib(0, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,180,0.6)'; ctx.lineWidth = 1.4; rib(0, -1.2); ctx.stroke();
    // the burst skin (round 5): three crumpled, shiny, irregular scraps of rubber hanging off the lip and the knot and sagging
    // onto the cloth toward where the hand was; thin translucent torn edges, darker folds, soft specular highlights
    const SCR = [{ c: [46, -10], r: [46, 40], a: 0.25, s: 11, fold: [[12, -36, 34, -22, 50, -40], [20, -4, 48, 2, 78, -12], [40, -30, 60, -18, 82, -30], [30, 14, 52, 20, 70, 10]] },
                 { c: [30, 40], r: [32, 22], a: -0.4, s: 23, fold: [[10, 32, 28, 44, 52, 40], [24, 52, 38, 56, 50, 58]] },
                 { c: [84, 20], r: [26, 20], a: 0.6, s: 37, fold: [[70, 10, 84, 22, 100, 18]] }];
    const scrap = (S, g) => { const n = 22, pts = []; for (let i = 0; i < n; i++) { const th = i / n * TAU, far = Math.max(0, Math.cos(th));
            const tear = far > 0.55 && (i + S.s) % 5 === 0 ? -0.2 : far > 0.55 && (i + S.s) % 5 === 2 ? 0.1 : 0;   // a couple of torn notches on the far side
            const rr = 1 + 0.26 * noise1(i * 0.9, S.s) + 0.08 * noise1(i * 2.3, S.s + 5) + tear, x0 = Math.cos(th) * S.r[0] * rr, y0 = Math.sin(th) * S.r[1] * rr, ca2 = Math.cos(S.a), sa2 = Math.sin(S.a);
            pts.push([S.c[0] + (x0 * ca2 - y0 * sa2) * (1 + g / 40), S.c[1] + (x0 * sa2 + y0 * ca2) * (1 + g / 40)]); }
        ctx.beginPath(); const mid = i => { const p0 = pts[i % n], p1 = pts[(i + 1) % n]; return [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; }; let m = mid(n - 1); ctx.moveTo(m[0], m[1]);
        for (let i = 0; i < n; i++) { const q = pts[i]; m = mid(i); ctx.quadraticCurveTo(q[0], q[1], m[0], m[1]); } ctx.closePath(); };
    { const dn1 = pwDown(ctx); ctx.save(); ctx.filter = 'blur(3px)'; ctx.translate(dn1[0] * 6 + 2, dn1[1] * 6); for (const S of SCR) { scrap(S, 2); ctx.fillStyle = 'rgba(60,14,8,0.35)'; ctx.fill(); } ctx.restore(); }
    SCR.forEach((S, i) => {
        scrap(S, 3); ctx.fillStyle = 'rgba(232,96,78,0.42)'; ctx.fill();                                          // the thin, see-through torn margin
        ctx.strokeStyle = 'rgba(90,14,10,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
        scrap(S, -4); ctx.fillStyle = lg(ctx, S.c[0] - S.r[0], S.c[1] - S.r[1], S.c[0] + S.r[0], S.c[1] + S.r[1], [[0, '#e34634'], [0.45, '#c8271d'], [1, '#86150f']]); ctx.fill();
        ctx.save(); scrap(S, -4); ctx.clip();
        for (const f of S.fold) { ctx.strokeStyle = 'rgba(96,10,8,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo(f[2], f[3], f[4], f[5]); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,150,130,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(f[0], f[1] - 5); ctx.quadraticCurveTo(f[2], f[3] - 5, f[4], f[5] - 5); ctx.stroke(); }
        ctx.filter = 'blur(2.5px)'; ctx.fillStyle = 'rgba(255,236,226,0.75)'; ctx.beginPath(); ctx.ellipse(S.c[0] - S.r[0] * 0.2, S.c[1] - S.r[1] * 0.35, S.r[0] * 0.32, S.r[1] * 0.12, S.a - 0.15, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,210,0.35)'; ctx.beginPath(); ctx.ellipse(S.c[0] + S.r[0] * 0.25, S.c[1] + S.r[1] * 0.2, S.r[0] * 0.4, S.r[1] * 0.25, S.a, 0, TAU); ctx.fill();
        ctx.filter = 'none'; ctx.fillStyle = 'rgba(255,250,245,0.9)'; ctx.beginPath(); ctx.ellipse(S.c[0] - S.r[0] * 0.28, S.c[1] - S.r[1] * 0.38, 3.2 + i, 1.6, S.a - 0.15, 0, TAU); ctx.fill();
        ctx.restore(); });
    // the rolled lip: a glossy red loop the width and bow of the band
    const lip = (g) => { ctx.beginPath(); ctx.moveTo(-9 - g, -hw - g); ctx.quadraticCurveTo(-9 + bow, 0, -9 - g, hw + g); ctx.quadraticCurveTo(0, hw + 6 + g, 9 + g, hw + g); ctx.quadraticCurveTo(9 + bow + g, 0, 9 + g, -hw - g); ctx.quadraticCurveTo(0, -hw - 6 - g, -9 - g, -hw - g); ctx.closePath(); };
    lip(2.5); ctx.fillStyle = '#3a0c0a'; ctx.fill();
    ctx.fillStyle = lg(ctx, -9, 0, 9, 0, [[0, '#8a1810'], [0.45, '#f05a48'], [0.6, '#e03a2c'], [1, '#7a140e']]); lip(0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,200,0.75)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-2, -hw + 6); ctx.quadraticCurveTo(-2 + bow, 0, -2, hw - 6); ctx.stroke();
    // the knotted neck where the band's knot was
    ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.ellipse(-2, ky, 15, 12, 0.4, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, -12, ky - 10, 8, ky + 10, [[0, '#f06a56'], [0.5, '#c8281e'], [1, '#7a140e']]); ctx.beginPath(); ctx.ellipse(-2, ky, 12.5, 9.5, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,200,0.7)'; ctx.beginPath(); ctx.ellipse(-6, ky - 4, 4, 2, 0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
// keep the reds, grey the rest: k 0..1 (Chromium's 'saturation' blend with a grey fill)
function pvDesat(ctx, k) { if (k <= 0.001) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${clamp(k)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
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
// small motion helpers: a smooth step between two local times, a damped spring kick after an event
const pwSt = (lt, a, b) => smooth(clamp((lt - a) / (b - a)));
function pwSpring(lt, t0, f = 3, damp = 0.25) { if (lt < t0) return 0; const d = lt - t0; return Math.sin(d * f * TAU) * Math.exp(-d / damp); }
// a few grains of grit and plaster falling from above (screen space): (x0, y0) where they break loose, yEnd where they land
function pwTrickle(ctx, lt, t0, x0, y0, yEnd, o = {}) {
    const a = lt - t0; if (a <= 0 || a > 1.4) return; const n = o.n ?? 26;
    ctx.save();
    for (let i = 0; i < n; i++) { const h1 = hash(i * 3.3 + (o.seed || 1)), h2 = hash(i * 5.7 + 2), d = a - h1 * 0.35; if (d <= 0) continue;
        const y = y0 + 0.5 * 2600 * d * d * (0.7 + 0.5 * h2), x = x0 + (h2 - 0.5) * (o.w ?? 60) + d * 40 * (h1 - 0.3); if (y > yEnd) {
            const g = d - Math.sqrt(2 * (yEnd - y0) / (2600 * (0.7 + 0.5 * h2))); if (g < 0.25 && i % 3 === 0) { pwWarEll(ctx, x, yEnd, 10 + 50 * g, 4 + 14 * g, '#e2d6bc', 0.4 * (1 - g / 0.25)); } continue; }
        const s = 1.6 + 3 * h2; ctx.fillStyle = i % 4 ? `rgba(226,214,186,${0.8})` : 'rgba(150,136,112,0.85)'; ctx.fillRect(x, y, s, s * (1.6 + 2 * d)); }
    // the thin veil of dust that follows the grains
    if (a < 1.2) pwWarEll(ctx, x0, y0 + 220 * a, 40 + 90 * a, 120 + 260 * a, '#d8ccb0', 0.18 * Math.sin(Math.PI * a / 1.2));
    ctx.restore();
}

// ---------------------------------------------------------------- W1 (3.692): the street. He walks, scans the ruins, a far boom
// (4.615, the long A of the hook) makes him flinch and duck; he breathes out, his hand closes into a fist, he keeps watching that way
const PW_W1_B = PT_BB(2, 2) - PT_T.mem;   // 0.923
const PW_W1_S = [[0, { browIn: 0.55, browUp: 0.3, lookX: -0.55, lookY: -0.1, yaw: -0.22, roll: -0.03, press: 0.4, open: 1.08, pupil: 0.2, jaw: 0.04 }],
    [0.42, { lookX: -0.3, lookY: -0.45, yaw: -0.12, pitch: -0.06, browUp: 0.45, press: 0.2 }, { shape: 'settle' }],
    [0.8, { lookX: 0.05, lookY: -0.3, yaw: -0.04, pitch: -0.04 }],
    [PW_W1_B + 0.02, { lookX: 0.1, squint: 0 }],
    [PW_W1_B + 0.09, { squint: 0.75, browIn: 0.95, browUp: 0.2, jaw: 0.14, press: 0, yaw: 0.14, pitch: 0.08, roll: 0.05, lookX: 0.45, wide: 0 }, { shape: 'snap' }],
    [PW_W1_B + 0.34, { squint: 0, wide: 0.45, open: 1.25, browUp: 0.75, browIn: 0.8, yaw: 0.3, lookX: 0.62, lookY: -0.15, pitch: 0, roll: 0.02, jaw: 0.12, pupil: 0.55 }, { shape: 'settle' }],
    [PW_W1_B + 0.6, { jaw: 0.2, wide: 0.32 }],
    [PW_W1_B + 0.8, { jaw: 0.03, press: 0.55, neck: 0.7, wide: 0.25, yaw: 0.26, lookX: 0.55 }, { shape: 'settle' }],
    [1.85, { press: 0.3, neck: 0.3, lookX: 0.5, yaw: 0.24, browIn: 0.72 }]];
shot(PT_T.mem, PT_T.w2, (ctx, lt, t, dur) => {
    const B = PW_W1_B, fl = hit(lt, B + 0.04, 0.05, 0.45), boom = hit(lt, B, 0.03, 0.4), rel = pwSt(lt, B + 0.55, B + 0.95), walkK = 1 - pwSt(lt, 0.8, 1.1);
    const jolt = shake(t, 3 * Math.exp(-Math.max(0, lt - B) / 0.12) * (lt > B ? 1 : 0), 4, 22);
    const c0 = stCam([[0, { x: -46, y: 30, z: 1.0, r: -0.006 }], [dur, { x: 30, y: 6, z: 1.1, r: 0 }]], lt, t, 0.003), cam = { x: c0.x + jolt.x, y: c0.y + jolt.y, z: c0.z, r: c0.r };
    pwBg(ctx, cam, t, 'w1bg', { war: { dust: 0.2, blast: 0.4 * boom, blastX: 980 } });
    layer(ctx, cam, 1, () => pwSmoke(ctx, t, { y: 1500, h: 500, a: 0.22, seed: 5 }));
    // the walk: a footfall on each kick (bars 3, beats 1-3), the shoulders rocking with the steps; he stops at the boom
    let dip = 0; for (let k = 0; k < 3; k++) dip += hit(lt, k * BM.beat + 0.02, 0.05, 0.16); dip *= walkK;
    const side = Math.sin(lt / BM.beat * Math.PI) * walkK, sx = lerp(500, 572, pwSt(lt, 0, 1.0)) + 6 * Math.sin(lt * 1.3) * (1 - walkK);
    const twist = lerp(-0.12, 0.02, pwSt(lt, 0.3, 0.9)) + 0.16 * pwSt(lt, B + 0.05, B + 0.4) + 0.02 * side;
    const G1 = st2TorsoPts(PW_SOLDIER, { twist }), hang = (sd, sw) => ({ hand: [(sd < 0 ? G1.L.joint[0] : G1.R.joint[0]) + sd * 8 + sw, 600], ang: Math.PI / 2 + sd * 0.03, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.2 });
    // after the boom his right hand comes up and grips the pack strap at his chest
    // V4: no reach for the strap (the hand crossed his own shoulder and hid under the caption): the hand at his side closes into a fist
    // after the boom and the forearm lifts a little, ready; the arm stays one clean chain
    const gs = pwSt(lt, B + 0.3, B + 0.62), hR = hang(1, -24 * side);
    const armR = gs < 0.01 ? hR : pv4oFistArm(PW_SOLDIER.skin, { hand: [hR.hand[0] + 10 * gs, 600 - 44 * gs + 2 * Math.sin(lt * 7.2)], bend: -0.2 - 0.3 * gs }, { k: 0.92, grip: 0.3 + 0.6 * gs, mirror: true, roll: -0.5, pitch: 0 });
    const breath = walkK > 0.5 ? undefined : 0.5 + 0.5 * Math.sin(lt * 7.2);
    stCU(ctx, cam, { armL: hang(-1, 24 * side - 30 * fl), armR, P: PW_SOLDIER, ex: azEx(PW_W1_S, lt, [0.3]), Lt: ptLt(PW_LT.dustR, PW_LT.fire, 0.35 * boom), t, cx: sx, cy: 850 + 10 * dip + 22 * fl - 8 * rel, s: 1.16, twist,
        lean: 0.016 * side - 0.03 * fl, shrugL: 0.1 * side + 0.6 * fl - 0.12 * rel, shrugR: -0.1 * side + 0.7 * fl - 0.1 * rel, head: { dx: 0, dy: 20 * fl }, breath, breathK: 1.6 });
    pwFgSoft(ctx, cam, t, { blast: 0.3 * boom });
    pwTrickle(ctx, lt, B + 0.12, 840, -20, 1500, { n: 22, w: 90, seed: 3 });
    pwAsh(ctx, t, { pale: 1, avoid: [[sx, 850, 250, 300]] });
    pwStreetLight(ctx, cam, t, { more: [{ x: sx, y: 900, r: 620, c: '#ffc48c', k: 0.5 }, { x: 1080, y: 700, r: 1300, c: '#ffa458', k: 0.7 * boom }] });
    flash(ctx, 0.75 * Math.exp(-lt / 0.11), '222,200,170');
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W1 five years earlier: the street; a far boom' });

// ---------------------------------------------------------------- W2 (5.538): close. Breathing through his mouth; grit falls on him from
// a ledge (6.000): he flinches and looks up; he swallows and breathes out (6.462); footsteps: his eyes go right (6.923)
const PW_W2_S = [[0, { browIn: 0.7, browUp: 0.5, wide: 0.3, lookX: 0.5, lookY: -0.15, yaw: 0.16, open: 1.15, jaw: 0.1, pupil: 0.35, nostril: 0.4, sweat: 0.3 }],
    [0.3, { lookX: 0.15, lookY: -0.05, yaw: 0.06, jaw: 0.15 }, { shape: 'settle' }],
    [0.47, { lookX: 0.12 }],
    [0.53, { squint: 0.65, browIn: 0.95, lookY: -0.5, lookX: -0.05, pitch: -0.06, yaw: 0.02, jaw: 0.08, wide: 0 }, { shape: 'snap' }],
    [0.76, { squint: 0, wide: 0.35, lookY: -0.7, lookX: -0.15, pitch: -0.12, browUp: 0.8, browIn: 0.75 }, { shape: 'settle' }],
    [0.98, { lookY: 0.25, lookX: -0.05, pitch: 0.07, press: 0.7, neck: 0.85, jaw: 0, browUp: 0.45, wide: 0.1 }, { shape: 'settle' }],
    [1.22, { press: 0.25, neck: 0.4, jaw: 0.13, lookY: 0.12, pitch: 0.04 }, { shape: 'settle' }],
    [1.39, { lookX: -0.05 }],
    [1.46, { lookX: 0.7, lookY: -0.1, yaw: 0.12, wide: 0.45, browUp: 0.72, jaw: 0.05, press: 0.15, pitch: 0 }, { shape: 'snap' }],
    [1.85, { lookX: 0.62, yaw: 0.26, roll: 0.03, wide: 0.32 }]];
// V3 (user: "shorten the solo soldier moment ... a small, genuine human interaction"): the friend comes in at 5.538.
// W2 is now a two-shot: he bumps the soldier's shoulder with his own (beat 2, 6.000), pulls a ration chocolate bar from his
// chest pocket and snaps it in two (beat 3, 6.461), holds out half; the soldier looks at it, at him, and takes it (beat 4,
// 6.923); a reluctant grin, the friend's wide one. The hand on the shoulder and the eye contact follow in W3.
// the chocolate: a dark bar in an olive paper sleeve with crumpled foil at the torn end. (x, y) its middle, a angle, w length px
function pwChoc(ctx, x, y, a, w, o = {}) {
    // a bar (or half a bar) of ration chocolate: centre (x, y), angle a, length w. o.broken = +1/-1: that end is snapped
    // (jagged, no wrapper); the other end keeps the olive paper sleeve and a lip of crumpled foil. o.whole: sleeve at -x only
    const h = w * (o.whole ? 0.24 : 0.44), br = o.broken || 0, se = br ? -br : -1, L = w / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
    const body = () => { ctx.beginPath(); ctx.moveTo(-L, -h / 2); if (br > 0) { ctx.lineTo(L - 4, -h / 2); for (let k = 1; k < 5; k++) ctx.lineTo(L + (k % 2 ? 5 : -3), -h / 2 + h * k / 5); ctx.lineTo(L - 2, h / 2); } else { ctx.lineTo(L, -h / 2); ctx.lineTo(L, h / 2); }
        if (br < 0) { ctx.lineTo(-L + 4, h / 2); for (let k = 4; k > 0; k--) ctx.lineTo(-L - (k % 2 ? 5 : -3), -h / 2 + h * k / 5); } else ctx.lineTo(-L, h / 2); ctx.closePath(); };
    ctx.fillStyle = '#20100a'; ctx.save(); ctx.translate(0, 0); ctx.lineWidth = 6; ctx.strokeStyle = '#20100a'; body(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#6e3e22'], [0.35, '#55301a'], [1, '#3a1e10']]); body(); ctx.fill();
    // scored squares and the light catching the top edge
    ctx.strokeStyle = 'rgba(28,12,6,0.55)'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { const xx = k * w * 0.2; if (Math.abs(xx) < L - 6) { ctx.beginPath(); ctx.moveTo(xx, -h / 2 + 4); ctx.lineTo(xx, h / 2 - 4); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(255,214,170,0.35)'; ctx.fillRect(-L + 4, -h / 2 + 3, w - 8, Math.max(2, h * 0.14));
    if (br) { ctx.fillStyle = '#7a4628'; ctx.beginPath(); ctx.arc(br * (L - 3), 0, h * 0.18, 0, TAU); ctx.fill(); }
    // the sleeve and the foil lip at the wrapped end
    const sw = w * (o.whole ? 0.42 : 0.5), sx = se < 0 ? -L - 3 : L - sw + 3, fx = se < 0 ? sx + sw : sx;
    ctx.fillStyle = '#cfcac0'; ctx.strokeStyle = '#4a463c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(fx, -h / 2 - 1);
    for (let k = 0; k <= 6; k++) ctx.lineTo(fx - se * (6 + (k % 2 ? 5 : 0)), -h / 2 - 1 + (h + 2) * k / 6); ctx.lineTo(fx, h / 2 + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c6638'; ctx.strokeStyle = '#1e2012'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.rect(sx, -h / 2 - 3, sw, h + 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(230,222,180,0.9)'; ctx.fillRect(sx + sw * 0.2, -h * 0.17, sw * 0.6, h * 0.34);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(sx, h / 2 - 2, sw, 5);
    ctx.restore();
}
// V4 (user: "rebuild the soldiers' hand interaction ... hands appear detached and intersect their clothing"). The business
// is re-staged so that every arm is a plain, readable chain from its shoulder: each man uses his OUTSIDE arm, reaching
// across his own chest, so the forearms lie level in front of the jackets and meet between them.
//   0.46 (6.000) the shoulder bump · 0.50-0.80 the friend digs the bar out of his chest pocket and holds it out level
//   0.68-0.90 the soldier's hand comes up and closes on the free end · 0.923 (6.461) they SNAP it between them: the cut
//   to the close two-shot lands on the snap (hands jerk apart, crumbs) · each looks at his half · 1.385 (6.923) the
//   friend knocks his half against the soldier's like a glass · the reluctant grin
const PW_W2_ES = [[0, { browIn: 0.7, browUp: 0.5, wide: 0.25, lookX: 0.35, lookY: -0.1, yaw: 0.14, jaw: 0.08, pupil: 0.35, sweat: 0.3, press: 0.3 }],
    [0.46, { lookX: 0.7, yaw: 0.22, wide: 0.4, browUp: 0.7, press: 0 }, { shape: 'snap' }],                       // the bump: who's that
    [0.6, { lookX: 0.6, browIn: 0.55, browUp: 0.55, wide: 0.1, roll: 0.03 }, { shape: 'settle' }],
    [0.74, { lookX: 0.4, lookY: 0.55, pitch: 0.1, yaw: 0.16, browUp: 0.6, browIn: 0.5 }, { shape: 'settle' }],     // down at the bar held out to him
    [0.9, { lookX: 0.3, lookY: 0.6, pitch: 0.11 }],
    [0.96, { wide: 0.45, browUp: 0.85, browIn: 0.3, jaw: 0.1, lookY: 0.5 }, { shape: 'snap' }],                    // the snap
    [1.16, Object.assign({}, PW_EX.nervS, { smile: 0.2, lookX: 0.2, lookY: 0.55, yaw: 0.1, roll: 0.03, browIn: 0.4, browUp: 0.6, pitch: 0.1, wide: 0.1 }), { shape: 'settle' }],   // his half, in his own hand
    [1.37, { lookX: 0.3, lookY: 0.5 }],
    [1.47, Object.assign({}, PW_EX.nervS, { smile: 0.36, lookX: 0.62, lookY: -0.12, yaw: 0.22, roll: 0.05, browIn: 0.34, browUp: 0.62, pitch: 0 }), { shape: 'settle' }],        // the knock: up at him
    [1.85, Object.assign({}, PW_EX.nervS, { smile: 0.56, cheek: 0.34, shut: 0.3, lookX: 0.6, lookY: -0.1, yaw: 0.22, roll: 0.07, browIn: 0.26, pitch: -0.02 })]];
const PW_W2_EF = [[0, Object.assign({}, PW_EX.nervF, { smile: 0.45, yaw: -0.22, lookX: -0.55, lookY: 0.1, roll: -0.03 })],
    [0.46, Object.assign({}, PW_EX.warmF, { smile: 0.7, yaw: -0.26, lookX: -0.6, roll: -0.06 }), { shape: 'settle' }],
    [0.58, Object.assign({}, PW_EX.nervF, { smile: 0.5, lookX: 0.2, lookY: 0.6, pitch: 0.12, yaw: -0.06 }), { shape: 'settle' }],     // down at his pocket
    [0.8, Object.assign({}, PW_EX.warmF, { smile: 0.62, lookX: -0.62, lookY: 0.05, yaw: -0.26, pitch: 0, browUp: 0.7, roll: -0.04 }), { shape: 'settle' }],   // "go on"
    [0.93, { browUp: 0.75 }],
    [1.02, Object.assign({}, PW_EX.warmF, { smile: 0.9, cheek: 0.7, squint: 0.5, jaw: 0.16, yaw: -0.2, lookX: -0.4, lookY: 0.4, roll: -0.08, pitch: 0.05 }), { shape: 'settle' }],   // the snap: a short laugh, eyes on the halves
    [1.28, Object.assign({}, PW_EX.warmF, { smile: 0.74, cheek: 0.55, squint: 0.25, yaw: -0.22, lookX: -0.5, lookY: 0.35, roll: -0.05 }), { shape: 'settle' }],
    [1.42, Object.assign({}, PW_EX.warmF, { smile: 0.86, cheek: 0.64, squint: 0.34, yaw: -0.24, lookX: -0.6, lookY: 0.0, roll: -0.09, browUp: 0.4 }), { shape: 'settle' }],
    [1.85, Object.assign({}, PW_EX.warmF, { smile: 0.8, cheek: 0.6, squint: 0.3, yaw: -0.22, lookX: -0.58, roll: -0.06 })]];
// the grip point of an st2 hand (torso units): a little past the palm along the fingers
function pwGripPt(H) { return [H.x + Math.cos(H.ang) * 118 * H.s, H.y + Math.sin(H.ang) * 118 * H.s]; }
function pwWristFor(G, ang, hs = 1) { return [G[0] - Math.cos(ang) * 118 * hs, G[1] - Math.sin(ang) * 118 * hs]; }
// round 2: half of the bar, held in a fist. (gx, gy) = the middle of the grip, a = the direction from there to the snapped end.
// PW_CH: E from the grip to the wrapped outer end, L to the snapped end, H the bar's height, OV the overlap of the two jagged
// ends while the bar is whole (friend's torso units; o.k scales). The paper sleeve and a torn collar of foil stay on the half
// inside the fist; beyond the foil the chocolate is bare: two rows of pillowed squares, a jagged paler break.
const PW_CH = { E: 62, L: 126, H: 52, OV: 8 };
function pwChocHalf(ctx, gx, gy, a, o = {}) {
    const k = o.k || 1, E = PW_CH.E, L = PW_CH.L, h = PW_CH.H, sd = o.seed || 1, fl = Math.cos(a) < 0 ? -1 : 1, FX = 54;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(a); ctx.scale(k, k * fl); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const jag = i => 5 * (hash(i * 3.7 + sd * 11) - 0.5) * 2 + (i % 2 ? 4 : -4);
    const body = () => { ctx.beginPath(); ctx.moveTo(-E, -h / 2); ctx.lineTo(L - 3, -h / 2); for (let i = 1; i < 7; i++) ctx.lineTo(L + jag(i), -h / 2 + h * i / 7); ctx.lineTo(L - 2, h / 2); ctx.lineTo(-E, h / 2); ctx.closePath(); };
    ctx.strokeStyle = '#1c0d07'; ctx.lineWidth = 6; body(); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#6a3a20'], [0.5, '#4e2a16'], [1, '#34190c']]); body(); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // the squares: grooves, and on each square a lit top-left bevel and a dark bottom-right one
    const sq = 27, x0 = FX - 4;
    for (let c = 0; x0 + c * sq < L + 8; c++) for (let r = 0; r < 2; r++) { const qx = x0 + c * sq, qy = -h / 2 + r * h / 2, w = sq, hh = h / 2;
        ctx.fillStyle = 'rgba(24,10,4,0.75)'; ctx.fillRect(qx - 1.6, qy, 3.2, hh); ctx.fillRect(qx, qy + hh - 1.6, w, 3.2);
        ctx.fillStyle = lg(ctx, qx, qy, qx + w, qy + hh, [[0, 'rgba(255,206,160,0.34)'], [0.45, 'rgba(255,206,160,0.05)'], [1, 'rgba(10,4,0,0.3)']]); ctx.beginPath(); ctx.roundRect(qx + 4, qy + 3.5, w - 8, hh - 7, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,180,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(qx + 5, qy + hh - 6); ctx.lineTo(qx + 5, qy + 5); ctx.lineTo(qx + w - 6, qy + 5); ctx.stroke(); }
    // the break: a paler, rough face
    ctx.fillStyle = '#8a5632'; ctx.beginPath(); ctx.moveTo(L - 9, -h / 2); for (let i = 0; i <= 7; i++) ctx.lineTo(L + 12, -h / 2 + h * i / 7); for (let i = 7; i >= 0; i--) ctx.lineTo(L - 7 + 3 * (hash(i * 5.1 + sd) - 0.5) + (i % 2 ? 3 : -2), -h / 2 + h * i / 7); ctx.closePath(); ctx.fill();
    ctx.restore();
    // the foil: a torn, crumpled collar
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#f2efe6'], [0.4, '#c9c5ba'], [0.7, '#e4e0d6'], [1, '#9c988c']]); ctx.strokeStyle = '#3e3a30'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(30, -h / 2 - 2.5); for (let i = 0; i <= 8; i++) ctx.lineTo(FX + 9 * hash(i * 2.9 + sd * 7) + (i % 2 ? 7 : 0), -h / 2 - 2.5 + (h + 5) * i / 8); ctx.lineTo(30, h / 2 + 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,66,56,0.55)'; ctx.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const y = -h / 2 + (i + 0.5) * h / 5; ctx.beginPath(); ctx.moveTo(40, y - 3); ctx.lineTo(FX + 2, y + 4 * (hash(i + sd) - 0.5)); ctx.stroke(); }
    // the paper sleeve (its printed panel is under the fingers), a darker folded end
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#6f7a44'], [0.5, '#596336'], [1, '#3e4626']]); ctx.strokeStyle = '#1a1c10'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.rect(-E - 3, -h / 2 - 3.5, E + 3 + 40, h + 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(232,224,184,0.9)'; ctx.fillRect(-E + 26, -h * 0.2, 56, h * 0.4);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-E - 3, -h / 2 - 3.5, 12, h + 7); ctx.strokeStyle = 'rgba(20,22,12,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-E + 9, -h / 2 - 3); ctx.lineTo(-E + 9, h / 2 + 3); ctx.stroke();
    ctx.restore();
}
const PW_W2_KH = 11.5;
// the soldier's hand comes out of his cuff (no bare wrist); the friend's meets his bare forearm where the two are equally wide
const pwW2Back = sd => sd > 0 ? 30 : 22, pwW2Cut = sd => sd > 0 ? 1.05 : 3.0;   // the 3D hands in W2: torso units per cm
// the grip (middle of the fist on the bar) of a hand whose 2D wrist is at w and that points along a (sd +1 right hand, -1 left), and back
function pwW2Grip(w, a, sd) { const o = pv4oGripWrist(0, 0, a, sd, PW_W2_KH); return [w[0] - o[0] - pwW2Back(sd) * Math.cos(a), w[1] - o[1] - pwW2Back(sd) * Math.sin(a)]; }
function pwW2Wrist(G, a, sd) { const o = pv4oGripWrist(0, 0, a, sd, PW_W2_KH); return [G[0] + o[0] + pwW2Back(sd) * Math.cos(a), G[1] + o[1] + pwW2Back(sd) * Math.sin(a)]; }
// in W2 the wristband is on his right wrist (the arm that goes round the soldier's shoulders in W3), which hangs out of sight here
const PW_FRIEND_W2 = Object.assign({}, PW_FRIEND, { pwBand: -1 });
shot(PT_T.w2, PT_T.friend, (ctx, lt, t, dur) => {
    const b = BM.beat, BUMP = b, SNAP = 2 * b, TAKE = 3 * b;   // 0.4615, 0.923, 1.385 (6.000, 6.461, 6.923)
    const cam = stCam([[0, { x: -10, y: 10, z: 1.0, r: 0.003 }], [0.7, { x: -4, y: 18, z: 1.01, r: 0.002 }], [SNAP - 0.001, { x: -2, y: 24, z: 1.015, r: 0.001 }],
        [SNAP, { x: 24, y: 520, z: 1.5, r: 0 }, () => 1], [TAKE, { x: 16, y: 524, z: 1.54, r: 0 }], [dur, { x: 12, y: 526, z: 1.57, r: 0 }]], lt, t, 0.003);
    pwBg(ctx, cam, t, 'w2bg', { blur: 2.5, sc: 1.3, dx: -60, dy: -280, depth: 0.5, war: { dust: 0.3 } });
    layer(ctx, cam, 0.75, () => pwSmoke(ctx, t, { y: 600, h: 600, a: 0.3, seed: 9 }));
    // the friend walks in from the right (footfalls on the beats), then bumps the soldier's shoulder with his own
    const walk = 1 - pwSt(lt, 0.12, BUMP), bump = hit(lt, BUMP, 0.05, 0.3), rock = pwSpring(lt, BUMP + 0.05, 2.0, 0.3), snapK = hit(lt, SNAP, 0.015, 0.16), knock = hit(lt, TAKE, 0.02, 0.2), knockS = hit(lt, TAKE + 0.035, 0.03, 0.24);
    const enter = easeOut(clamp(lt / (BUMP + 0.02))), bob = walk * Math.abs(Math.sin(lt / b * Math.PI)) * 12, br = 0.5 + 0.5 * Math.sin(lt * TAU * 1.3);
    const relax = pwSt(lt, TAKE + 0.05, TAKE + 0.45), turnF = pwSt(lt, 0.5, 0.82), turnS = pwSt(lt, 0.62, 0.92), sway = Math.sin(lt * 2.3 + 1);
    const oS = { x: 312 - 22 * bump + 8 * rock + 3 * sway, y: 1392 + 3 * relax, s: 0.84, lean: 0.02 - 0.05 * bump + 0.015 * rock + 0.012 * turnS, twist: 0.08 + 0.06 * pwSt(lt, BUMP, BUMP + 0.3) + 0.1 * turnS };
    const oF = { x: lerp(1060, 812, enter) - 26 * bump - 8 * turnF, y: 1342 - bob + 2 * Math.sin(lt * 1.9), s: 0.88, lean: -0.03 - 0.06 * bump - 0.02 * turnF - 0.012 * knock, twist: -0.14 - 0.12 * turnF };
    const CL = PW_CH.L - PW_CH.OV, M = (u, A, B) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], M3 = (u, v, A, B, C) => M(v, M(u, A, B), C);
    // ---- the friend's outside arm (screen right): hang -> chest pocket -> held out level across his chest -> after the snap
    // he tips his half up, and on beat 4 knocks it against the soldier's
    const toP = pwSt(lt, 0.3, 0.5), out = pwSt(lt, 0.54, 0.8), sp = pwSt(lt, SNAP, SNAP + 0.07), tip = pwSt(lt, SNAP + 0.1, SNAP + 0.34), drop = pwSt(lt, TAKE + 0.16, TAKE + 0.46);
    const wob = 4 * Math.sin(lt * 5.1) * out;
    // the gap between the two broken ends (friend's torso units): 0 while the bar is whole; they spring apart on the snap; he
    // draws his half back and knocks it against the soldier's on beat 4 (contact, a small rebound); then each takes his own away
    const ant = pwSt(lt, TAKE - 0.15, TAKE - 0.05), strike = pwSt(lt, TAKE - 0.05, TAKE), reb = lt < TAKE ? 0 : 1 - Math.exp(-(lt - TAKE) / 0.05) * Math.cos((lt - TAKE) * 30), away = pwSt(lt, TAKE + 0.14, TAKE + 0.5);
    const gap = lt < SNAP ? 0 : lt < TAKE ? (58 + 24 * hit(lt, SNAP, 0.02, 0.12) + 26 * ant) * sp * (1 - strike) : 30 * reb + 70 * away;
    const wF = M3(toP, out, [312, 600], [196, 300], [-22 + 0.62 * gap, 268 + wob * 0.6 - 10 * snapK - 40 * tip * (1 - 0.75 * strike) - 54 * away]);
    // the hand turns from pointing up into the pocket (-2.2) the short way round to level, pointing at the soldier (-PI)
    const aFu = out <= 0 ? lerp(Math.PI / 2 - 0.05, -2.2, toP) : lerp(-2.2, -Math.PI + 0.04, out) + (0.3 * snapK + 0.24 * tip * (1 - strike) + 0.1 * knock + 0.2 * away);
    const gripF = lerp(0.35, 1, pwSt(lt, 0.42, 0.56));
    // round 2: both hands are the articulated 3D hand in an overhand grip (knuckles to us, four fingers over the top of the bar and
    // down its near face, the thumb along it), drawn over the bar, which passes through the fist
    const gF = pwW2Grip(wF, aFu, -1);
    const armFR = { hand: wF, ang: aFu, bend: -1, noBand: true, custom: (c, g, jx, jy) => { const G = pwW2Grip([g.wx + jx, g.wy + jy], aFu, -1);
        pv4oGrip(c, G[0], G[1], PW_W2_KH, { fa: aFu, sd: -1, close: gripF, skin: PW_FRIEND.skin, cut: pwW2Cut(-1) });
        // a wrist crease where the hand meets the forearm
        const ux = Math.cos(aFu), uy = Math.sin(aFu), qx = g.wx + jx + ux * 13, qy = g.wy + jy + uy * 13; c.save(); c.strokeStyle = col(PW_FRIEND.skin.dark, 0.5); c.lineWidth = 2.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(qx - uy * 25, qy + ux * 25); c.quadraticCurveTo(qx + ux * 5, qy + uy * 5, qx + uy * 25, qy - ux * 25); c.stroke(); c.restore(); } };
    // where the far end of the friend's half is, on screen: the soldier's half starts there until the snap
    const mid = st2Pt(oF, gF[0] + Math.cos(aFu) * CL, gF[1] + Math.sin(aFu) * CL), aScr = aFu + oF.lean;
    const kS = oF.s / oS.s, CLS = CL * kS;   // the same bar in the soldier's units
    // ---- the soldier's outside arm (screen left): hang -> up across his chest onto the free end -> after the snap he
    // draws his half in toward himself and looks at it -> the knock nudges it
    const reach = pwSt(lt, 0.66, 0.9), took = lt >= SNAP, closeK = pwSt(lt, 0.84, 0.915), home = pwSt(lt, SNAP + 0.12, SNAP + 0.4);
    const aS0 = aScr + Math.PI - oS.lean;   // his hand points back along the bar toward the friend
    const endS = st2Inv(oS, mid[0] + Math.cos(aScr) * CLS * oS.s, mid[1] + Math.sin(aScr) * CLS * oS.s);   // his grip point while the bar is whole
    const wS0 = pwW2Wrist(endS, aS0, 1);
    const awayS = pwSt(lt, TAKE + 0.24, TAKE + 0.46);   // a beat after the friend, he lifts his own half to look at it
    // (the same wrist with the friend's hand at its level, pre-snap place: what the soldier's hand comes back to for the knock)
    const gF0 = pwW2Grip([-22, 268], -Math.PI + 0.04, -1), mid0 = st2Pt(oF, gF0[0] - CL, gF0[1]), aS0b = -oS.lean + oF.lean + 0.04, wS0b = pwW2Wrist(st2Inv(oS, mid0[0] - Math.cos(aS0b + oS.lean) * CLS * oS.s, mid0[1] - Math.sin(aS0b + oS.lean) * CLS * oS.s), aS0b, 1);
    const wHome = [wS0b[0] - 0.38 * gap * kS, wS0b[1] - 8 * snapK - 30 * home * (1 - strike) - 5 * knockS - 46 * awayS], aHome = aS0b - 0.28 * snapK - 0.22 * home * (1 - strike) - 0.12 * knockS - 0.3 * awayS;
    const wS = took ? wHome : M(reach, [-300, 600], [wS0[0] - 20 * (1 - closeK), wS0[1] + 30 * (1 - reach) - 60 * Math.sin(Math.PI * reach) * reach - 14 * (1 - closeK)]);   // up, over and down onto the bar
    const aS = took ? aHome : lerp(Math.PI / 2 + 0.1, aS0, pwSt(lt, 0.66, 0.84));
    const armSL = { hand: wS, ang: aS, bend: 1, bareWrist: false, custom: (c, g, jx, jy) => { const G = pwW2Grip([g.wx + jx, g.wy + jy], aS, 1);
        pv4oGrip(c, G[0], G[1], PW_W2_KH, { fa: aS, sd: 1, close: lerp(0.15, 1, closeK), skin: PW_SOLDIER.skin, cut: pwW2Cut(1) }); } };
    // the two halves are drawn after the bodies and before the arms: each passes through its fist and on behind the wrist
    const bars = () => { if (lt <= 0.47) return; const inF = c => { c.save(); c.translate(oF.x, oF.y); c.rotate(oF.lean || 0); c.scale(oF.s, oF.s); }, inS = c => { c.save(); c.translate(oS.x, oS.y); c.rotate(oS.lean || 0); c.scale(oS.s, oS.s); };
        if (out > 0) { const B = took ? pwW2Grip(wS, aS, 1) : endS; inS(ctx); pwChocHalf(ctx, B[0], B[1], took ? aS : aS0, { k: kS, seed: 5 }); ctx.restore(); }
        inF(ctx); pwChocHalf(ctx, gF[0], gF[1], aFu, { seed: 2 }); ctx.restore(); };
    const exS = azEx(PW_W2_ES, lt, [0.2, 1.72]), exF = azEx(PW_W2_EF, lt, [0.35, 1.2]);
    layer(ctx, cam, 1, () => {
        const F = Object.assign({ P: PW_FRIEND_W2, ex: exF, Lt: PW_LT.dustR, t, armR: armFR, armL: { hand: [-372 + 8 * Math.sin(lt * 2.1), 560], ang: Math.PI / 2 + 0.2, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: 0.25, behind: true }, shrugL: 0.14 * bump, shrugR: 0.12 * snapK + 0.1 * out * (1 - drop), head: { dx: -10 * bump + 5 * rock - 4 * turnF, dy: bob * 0.3 + 3 * knock }, breathK: 1.2 }, oF);
        stFig(ctx, Object.assign({}, F, { pass: 'body' }));
        const So = Object.assign({ P: PW_SOLDIER, ex: exS, Lt: PW_LT.dustR, t, armL: armSL, armR: { hand: [236 - 6 * Math.sin(lt * 1.7 + 1), 610], ang: Math.PI / 2 - 0.05, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -0.2, behind: true }, shrugL: 0.16 * br * (1 - relax) + 0.2 * bump + 0.1 * reach * (1 - relax), shrugR: 0.14 * br * (1 - relax) + 0.4 * bump - 0.1 * relax,
            head: { dx: 9 * rock - 6 * bump, dy: -4 * bump + 3 * snapK }, breath: br, breathK: 1.6 - 0.6 * relax }, oS);
        // his near arm hangs between them; the arm that reaches is drawn after it, so the hand and the bar are in front of everything
        stFig(ctx, Object.assign({}, So, { pass: 'body' })); bars(); stFig(ctx, Object.assign({}, So, { pass: 'arms' }));
        stFig(ctx, Object.assign({}, F, { pass: 'arms' }));
        // crumbs from the snap
        if (lt > SNAP && lt < SNAP + 0.5) { const a = lt - SNAP; for (let i = 0; i < 9; i++) { const h1 = hash(i * 3.1 + 2), h2 = hash(i * 5.3 + 1);
            ctx.fillStyle = i % 3 ? '#3a1e0e' : '#c8c2b4'; ctx.fillRect(mid[0] + (h1 - 0.5) * 30 + (h1 - 0.5) * 150 * a, mid[1] + 1500 * a * a * (0.6 + 0.6 * h2) - 80 * a * h2, 2.5 + 3 * h2, 2.5 + 2 * h1); } }
    });
    pwDayLight(ctx, t, { px: 560, py: 1100, pr: 820, face: 0.5 });
    pwAsh(ctx, t, { n: 40, pale: 1, avoid: [[312, 1130, 200, 230], [812, 1080, 200, 230]] });
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W2 the friend: a shoulder bump, a chocolate bar snapped in two' });

// ---------------------------------------------------------------- W3 (7.385): his friend. He steps in; the hand lands on the shoulder on
// beat 2 (7.846, the clap); a startle, then eye contact; the friend nods and squeezes twice (8.308, 8.538); the soldier's
// shoulders come down, his head tips toward him, a small smile back
const PW_LAND = PT_T.land - PT_T.friend;   // 0.4615
const PW_W3_S = [[0, { browIn: 0.55, browUp: 0.45, wide: 0.15, lookX: 0.3, lookY: 0.2, yaw: 0.05, smile: 0.22, jaw: 0.04, pitch: 0.08 }],   // V3: the half-grin from W2, eyes down at the chocolate
    [PW_LAND + 0.01, { lookX: 0.32, wide: 0.25 }],
    [PW_LAND + 0.07, { wide: 0.55, browUp: 0.78, lookX: 0.68, yaw: 0.16, pitch: -0.02, press: 0, jaw: 0.1 }, { shape: 'snap' }],
    [PW_LAND + 0.3, { wide: 0.18, lookX: 0.6, lookY: -0.25, yaw: 0.22, roll: 0.03, browUp: 0.6, browIn: 0.6, jaw: 0.04 }, { shape: 'settle' }],
    [PW_LAND + 0.58, Object.assign({}, PW_EX.nervS, { smile: 0.3, yaw: 0.22, lookX: 0.6, lookY: -0.25, roll: 0.05, browIn: 0.45, pitch: 0 }), { shape: 'settle' }],
    [PW_LAND + 0.72, { pitch: 0.07 }, { shape: 'settle' }], [PW_LAND + 0.84, { pitch: -0.01 }, { shape: 'settle' }],
    [1.385, Object.assign({}, PW_EX.nervS, { smile: 0.5, cheek: 0.32, yaw: 0.2, lookX: 0.58, lookY: -0.22, roll: 0.07, browIn: 0.3, pitch: 0.01 })]];
const PW_W3_F = [[0, Object.assign({}, PW_EX.warmF, { smile: 0.62, cheek: 0.4, browUp: 0.45, lookX: -0.5, lookY: 0.15, yaw: -0.2, roll: -0.04 })],   // V3: still grinning from the chocolate
    [PW_LAND, { browUp: 0.55 }],
    [PW_LAND + 0.2, Object.assign({}, PW_EX.nervF, { smile: 0.42, yaw: -0.16, roll: -0.05, lookX: -0.45, lookY: 0.15 }), { shape: 'settle' }],
    [PW_LAND + 0.4, { pitch: 0.1, browUp: 0.32 }, { shape: 'settle' }],
    [PW_LAND + 0.6, Object.assign({}, PW_EX.warmF, { pitch: -0.02, yaw: -0.16, roll: -0.07, lookX: -0.45, lookY: 0.15, smile: 0.7, browUp: 0.35 }), { shape: 'settle' }],
    [PW_LAND + 0.78, { pitch: 0.06 }, { shape: 'settle' }],
    [1.385, Object.assign({}, PW_EX.warmF, { smile: 0.8, cheek: 0.6, yaw: -0.14, roll: -0.06, lookX: -0.45, lookY: 0.15, pitch: 0.02 })]];
shot(PT_T.friend, PT_T.friendCU, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 10, y: 0, z: 1.0, r: 0 }], [dur, { x: -16, y: -30, z: 1.08, r: 0 }]], lt, t, 0.003);
    pwBg(ctx, cam, t, 'w3bg', { blur: 2, sc: 1.35, dx: 30, dy: -330, depth: 0.5, war: { dust: 0.3 } });
    layer(ctx, cam, 0.75, () => pwSmoke(ctx, t, { y: 620, h: 600, a: 0.3, seed: 5 }));
    const L = PW_LAND, a = clamp(lt / L), lift = (1 - a) * (1 - a), land = hit(lt, L, 0.04, 0.28), step = 1 - easeOut(clamp(lt / (L * 0.9)));
    const pat = t2 => hit(lt, t2, 0.03, 0.14), pre = t2 => smooth(clamp((lt - t2 + 0.12) / 0.1)) * (1 - smooth(clamp((lt - t2) / 0.03)));
    const P1 = PT_BB(4, 2) - PT_T.friend, P2 = P1 + BM.beat / 2;   // 0.923, 1.154: two squeezes
    const startle = hit(lt, L + 0.02, 0.04, 0.25), relax = pwSt(lt, L + 0.45, L + 0.85), tense = 0.32 * (1 - relax);
    const press = 0.25 + 0.5 * land + 0.35 * pat(P1) + 0.3 * pat(P2) + 0.15 * relax, liftP = 0.12 * pre(P1) + 0.1 * pre(P2);
    // V4: the pair sits 104 px higher and 34 px to the right, so the hand on the shoulder is whole, clear of the caption band and of the frame edge
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(34, -104); pwDuo(ctx, t, { Lt: PW_LT.dustR, lift: Math.max(lift, liftP), press,
        sol: { y: 1300 + 9 * land + 6 * relax, lean: 0.02 + 0.02 * land + 0.035 * relax + 0.01 * pat(P1), twist: 0.06 + 0.07 * pwSt(lt, L, L + 0.4), shrugL: tense + 0.3 * startle - 0.06 * relax, shrugR: tense + 0.25 * startle - 0.05 * relax,
            head: { dx: 10 * relax, dy: -8 * startle }, breath: 0.5 + 0.5 * Math.sin(lt * (relax > 0.5 ? 4.5 : 7)), breathK: 1.4 },
        fri: { x: 800 + 22 * step - 14 * relax, y: 1246 + 4 * step, lean: -0.025 - 0.03 * relax - 0.012 * pat(P1) - 0.01 * pat(P2), twist: -0.12 - 0.04 * relax, head: { dx: -6 * relax, dy: 0 } },
        es: azEx(PW_W3_S, lt, [L + 0.2, 1.25]), ef: azEx(PW_W3_F, lt, [0.2, 1.1]) }); ctx.restore(); });
    pwDayLight(ctx, t, { px: 594, py: 896, pr: 800, face: 0.5 });
    pwAsh(ctx, t, { n: 40, pale: 1, avoid: [[390, 906, 210, 250], [834, 846, 220, 260], [150, 1130, 200, 160]] });
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W3 the hand on his shoulder; eye contact' });

// ---------------------------------------------------------------- W4 (8.769): the friend's face, close. The warm smile; then he hears it
const PW_W4_F = [[0, Object.assign({}, PW_EX.warmF, { smile: 0.82, cheek: 0.62, squint: 0.35, yaw: -0.14, roll: -0.06, lookX: -0.45, lookY: 0.1, pitch: 0.03 })],
    [0.17, Object.assign({}, PW_EX.warmF, { smile: 0.72, yaw: -0.13, roll: -0.05, lookX: -0.45, lookY: 0.1 })],
    [0.23, { smile: 0.3, cheek: 0.15, squint: 0, lookX: 0.6, lookY: -0.15, yaw: -0.04, roll: 0, browUp: 0.65, browIn: 0.35, wide: 0.35 }, { shape: 'snap' }],
    [0.46, { smile: 0.05, cheek: 0, lookX: 0.66, yaw: 0.14, browUp: 0.85, browIn: 0.5, wide: 0.55, jaw: 0.1, open: 1.2 }]];
shot(PT_T.friendCU, PT_T.blast, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.02, r: -0.004 }], [dur, { x: 8, y: 4, z: 1.06, r: 0 }]], lt, t, 0.004), turn = pwSt(lt, 0.22, 0.46);
    pwBg(ctx, cam, t, 'w4bg', { blur: 2.5, sc: 1.8, dx: 400, dy: -290, depth: 0.45, war: { dust: 0.3 } });
    layer(ctx, cam, 0.7, () => pwSmoke(ctx, t, { y: 480, h: 700, a: 0.3, seed: 12 }));
    stCU(ctx, cam, { P: PW_FRIEND, ex: azEx(PW_W4_F, lt, []), Lt: PW_LT.dustR, t, cx: 560 + 8 * turn, cy: 850 - 6 * turn, s: 1.8, twist: -0.1 + 0.18 * turn, lean: -0.02 + 0.01 * turn, armL: null, armR: null,
        shrugL: 0.25 * turn, shrugR: 0.3 * turn, breathK: 1.6 });
    pwDayLight(ctx, t, { fire: 1.2, px: 560, py: 850, pr: 700, face: 0.52 });
    pwAsh(ctx, t, { n: 44, pale: 1, avoid: [[560, 850, 360, 430]] });
}, { post: { grade: PW_GRADE, vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'W4 the friend: the smile; he hears it' });

// ---------------------------------------------------------------- shared pieces of the blast (W5, W5B, W6)
const PW_SIL = { x: 0.45, key: '#5c4c3e', amb: '#1a140f', rim: '#ffe2b4', rimK: 1.7, k: 0.78 };
// a figure (stFig options o) turned about its hip (torso-local y = 640), for losing balance and falling with weight
function pwAtHip(ctx, o, ang, fn) { if (Math.abs(ang) < 1e-4) return fn(); const hp = st2Pt(o, 0, 640); ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(ang); ctx.translate(-hp[0], -hp[1]); fn(); ctx.restore(); }
// a falling angle: anticipation (a small counter tip), then gravity (the angle grows with the square of time)
function pwTopple(lt, t0, ang, T = 0.34) { const a = lt - t0; if (a <= 0) return 0; const u = clamp(a / T); return ang * u * u * (1 + 0.15 * (1 - u)); }
// grit, plaster chips, pebbles and scraps of paper flying across a close shot, from screen point vp toward the lens, under gravity
function pwDebrisNear(ctx, tau, o = {}) {
    const vp = o.vp || [300, 600], n = o.n ?? 60, dir = o.dir ?? 0.5; if (tau <= 0) return; ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const h1 = hash(i * 2.9 + (o.seed || 3)), h2 = hash(i * 5.3 + 1), h3 = hash(i * 7.7 + 4), t0 = 0.6 * h1, a = tau - t0; if (a <= 0 || a > 1.3) continue;
        const z = Math.max(0.35, 5 - a * (5 + 9 * h2)), sc = 1 / z, ang = dir + (h3 - 0.5) * 1.6, r = (160 + 500 * h2) * a * sc;
        const x = vp[0] + Math.cos(ang) * r * 1.4, y = vp[1] + Math.sin(ang) * r * 0.7 + 900 * a * a, kind = i % 5, sz = (kind === 4 ? 9 : 2.5 + 4 * h1) * sc * (o.size ?? 1);
        const al = clamp(a / 0.06) * clamp((1.3 - a) / 0.25) * (z < 0.6 ? clamp((z - 0.35) / 0.25) : 1) * (o.a ?? 1); if (al < 0.01 || x < -60 || x > W + 60 || y > H + 60) continue;
        const pa = a - 0.035, pz = Math.max(0.35, 5 - pa * (5 + 9 * h2)), pr = (160 + 500 * h2) * pa / pz, px = vp[0] + Math.cos(ang) * pr * 1.4, py = vp[1] + Math.sin(ang) * pr * 0.7 + 900 * pa * pa;
        if (kind < 3 && pa > 0) { ctx.strokeStyle = `rgba(214,198,166,${0.28 * al})`; ctx.lineWidth = sz * 0.9; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); }
        ctx.save(); ctx.translate(x, y); ctx.rotate(a * (6 + 12 * h3) + i); ctx.globalAlpha = al;
        if (kind === 4) { ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(a * 8 + i))); ctx.fillStyle = '#e8dfc8'; ctx.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4); }
        else if (kind === 3) { ctx.fillStyle = '#d6ccb6'; ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.4); ctx.lineTo(sz * 0.6, -sz * 0.7); ctx.lineTo(sz, sz * 0.3); ctx.lineTo(-sz * 0.4, sz * 0.6); ctx.closePath(); ctx.fill(); }
        else { ctx.fillStyle = ['#4e463c', '#6e604e', '#3e3832'][kind]; ctx.beginPath(); ctx.ellipse(0, 0, sz, sz * 0.75, 0, 0, TAU); ctx.fill(); }
        ctx.restore(); }
    ctx.restore();
}
// irregular light: the fires and the falling dust make the light stutter after the blast (never a strobe)
function pwStutter(t, k) { return 1 - k * (0.35 * Math.max(0, fbm(t * 9, 41) - 0.35) * 2.2 + 0.15 * Math.max(0, noise1(t * 23, 7) - 0.6) * 2.5); }

// ---------------------------------------------------------------- W5 (9.231): wide, down the street. The flash lands on the walls on
// the first hit; the dust front comes up the street in three layers (far dark, main ochre, a pale ground surge) with
// grit and plaster thrown ahead of it; cables and the sign swing. They turn, flinch on the second hit (9.577), the
// friend's arm goes up to his face, he pulls the soldier back a step; the front reaches them on the cut (9.923)
shot(PT_T.blast, PT_T.stagger, (ctx, lt, t, dur) => {
    const tb = PT_T.blast - 0.012, tau = t - tb, fl = pwWarBlastK(tau), h2 = PT_T.hit2 - PT_T.blast, ZC = 3.4;
    const j = shake(t, 3 * hit(lt, 0, 0.02, 0.12) + 4 * hit(lt, h2, 0.02, 0.14), 6, 20), cam0 = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 6, y: 10, z: 1.05, r: 0.004 }]], lt, t, 0);
    const cam = { x: cam0.x + j.x, y: cam0.y + j.y, z: cam0.z, r: cam0.r };
    const back = () => { pwWarBack(ctx, t, { dust: 0.3, tBlast: tb }); pwShock(ctx, t, tb, { zMin: ZC }); pwShockDebris(ctx, t, tb, { zMin: ZC, n: 80 }); };
    layer(ctx, cam, 0.6, back);
    // the light on them stutters and goes orange, then grey as the dust closes in
    // V3 (user: "both characters raise their arms almost identically"): two different reactions, offset in time.
    // The friend hears it first (lt 0.02, 9.25): he turns his whole body to the soldier, drops his weight, his hand on the
    // soldier's shoulder clamps and pulls him down toward himself, his free arm goes up HIGH over his head, palm out.
    // The soldier is 4 frames late (lt 0.07): his head snaps toward the flash, one forearm comes diagonally across his eyes,
    // the other hand goes out LOW for balance, his knees give, his weight goes back and is then dragged to his friend.
    // Heads lag on springs; the two bodies knock together (lt 0.26) and both rebound a little.
    const env = smooth(clamp((lt - 0.5) / 0.2)), fln = hit(lt, h2, 0.03, 0.3), dk = pwSt(lt, h2, h2 + 0.12), stp = pwSt(lt, h2 + 0.04, h2 + 0.3);
    const turnF = pwSt(lt, 0.02, 0.15), upF = pwSt(lt, 0.05, 0.19), crF = pwSt(lt, 0.06, 0.22) + 0.25 * pwSpring(lt, 0.22, 2.4, 0.16), grab = pwSt(lt, 0.03, 0.11);
    const turnS = pwSt(lt, 0.07, 0.15), upS = pwSt(lt, 0.09, 0.21), balS = pwSt(lt, 0.11, 0.3), kneeS = pwSt(lt, 0.14, 0.34), backS = hit(lt, 0.09, 0.05, 0.2), pulled = pwSt(lt, 0.18, 0.38);
    const bumpK = hit(lt, 0.26, 0.02, 0.16), turn = Math.max(turnF, turnS);
    const hdF = { dx: 16 * pwSpring(lt, 0.04, 2.6, 0.18) - 8 * crF, dy: 12 * crF + 6 * bumpK }, hdS = { dx: -18 * pwSpring(lt, 0.075, 3.0, 0.16) + 10 * pulled - 8 * bumpK, dy: -10 * backS + 14 * kneeS };
    const fear = k => ({ wide: (0.85 * k) * (1 - 0.8 * dk), open: 1.1 + 0.2 * k, browUp: 0.5 + 0.45 * k, browIn: 0.5 + 0.4 * k, jaw: 0.24 * k * (1 - dk) + 0.1 * dk, squint: 0.95 * dk, pupil: 0.5 * k, pitch: 0.16 * dk, press: 0.5 * dk });
    const sc = 1 + 0.06 * stp, ox = 540, oy = 1900, sil = pwSt(lt, 0.42, 0.6);
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.translate(-ox, -oy);
        const Gf = st2TorsoPts(PW_FRIEND, { twist: -0.12 + 0.26 * turnF }), Gs = st2TorsoPts(PW_SOLDIER, { twist: 0.1 - 0.16 * turnS });
        // the friend's free arm: from his side straight up over his head, forearm level above the brow, palm out
        const armF = upF < 0.01 ? undefined : { hand: [lerp(Gf.R.joint[0] + 20, 215, upF), lerp(600, -500, upF) + 10 * crF], elbow: [lerp(Gf.R.joint[0] + 10, 410, upF), lerp(388, -170, upF)], ang: lerp(Math.PI / 2, -2.0, upF), curl: [0.15, 0.18, 0.22, 0.26], tcurl: 0.2, tang: 0.55, spread: -0.2, noBand: true };   // V4: one wristband only, on the hand that holds the soldier's shoulder
        // the soldier: far forearm diagonally across his eyes (later, lower), near hand out low for balance, fingers apart
        const armS = upS < 0.01 ? undefined : { hand: [lerp(Gs.L.joint[0] - 20, 40, upS), lerp(600, -250, upS)], ang: lerp(Math.PI / 2, -0.5, upS), curl: [0.35, 0.4, 0.42, 0.45].map((c, i) => lerp(c, 0.1 + 0.03 * i, upS)), tcurl: lerp(0.35, 0.15, upS), tang: lerp(0.5, 0.25, upS), spread: -0.15,   // V4: a flat hand shielding the eyes, fingers together
            bend: lerp(1, 0.4, upS) };
        const armSR = { hand: [lerp(Gs.R.joint[0] + 14, Gs.R.joint[0] + 185, balS), lerp(600, 235, balS)], ang: lerp(Math.PI / 2 + 0.02, 0.3, balS), curl: [0.2, 0.24, 0.3, 0.34], tcurl: 0.25, tang: 0.5, spread: 0.12, bend: -1 };
        // as the front passes behind them they go to silhouettes against the back-lit dust
        pwDuo(ctx, t, { Lt: ptLt(ptLt(PW_LT.dustR, PW_LT.blast, clamp(fl * 1.3)), PW_SIL, sil), press: 0.4 + 0.6 * grab + 0.3 * pulled,
            sol: { x: 340 - 14 * backS + 26 * pulled - 10 * stp - 6 * bumpK, y: 1560 + 34 * kneeS + 30 * dk, s: 0.74, lean: -0.045 * backS + 0.06 * pulled - 0.03 * fln + 0.03 * dk, twist: 0.1 - 0.16 * turnS, armL: armS, armR: armSR,
                shrugL: 0.45 * upS + 0.4 * fln + 0.3 * dk, shrugR: 0.2 * balS + 0.5 * fln + 0.4 * dk, head: hdS },
            fri: { x: 720 - 30 * crF - 26 * stp + 8 * bumpK, y: 1520 + 44 * crF + 26 * dk, s: 0.777, lean: -0.07 * turnF - 0.04 * fln - 0.04 * dk + 0.015 * bumpK, twist: -0.12 + 0.26 * turnF, armR: armF,
                shrugL: 0.35 * grab + 0.4 * fln + 0.3 * dk, shrugR: 0.55 * upF + 0.3 * fln + 0.4 * dk, head: hdF },
            es: Object.assign({ yaw: 0.06 - 0.36 * turnS, lookX: -0.75 * turnS, lookY: -0.25 * turnS, roll: 0.03 - 0.07 * turnS + 0.05 * pulled }, fear(turnS)),
            ef: Object.assign({ yaw: -0.12 + 0.4 * turnF, lookX: 0.6 * turnF, lookY: -0.1 * turnF, roll: -0.05 + 0.1 * turnF - 0.04 * crF, pitch: 0.08 * crF }, fear(turnF)) });
        ctx.restore(); });
    // the near curtains are out of focus and do not quite swallow them before the cut
    soft(ctx, 'w5near', 2, x => layer(x, cam, 0.6, () => pwShock(x, t, tb, { zMax: ZC, a: 0.72 * (1 - 0.5 * sil) })));
    layer(ctx, cam, 0.6, () => pwShockDebris(ctx, t, tb, { zMax: ZC, n: 80 }));
    pwFgSoft(ctx, cam, t, { tBlast: tb });
    pwAsh(ctx, t, { seed: 5, pale: 1 });
    const stt = pwStutter(t, smooth(clamp(tau / 0.1)));
    pwStreetLight(ctx, cam, t, { tBlast: tb, more: [{ x: 520, y: 1300, r: 640, c: '#ffb070', k: (0.3 + 0.3 * fl) * stt }] });
    // the light on the walls first, then the dust darkens and greys everything
    ctx.fillStyle = `rgba(60,50,40,${0.12 * env * (2 - stt)})`; ctx.fillRect(0, 0, W, H);
    flash(ctx, 0.55 * clamp(tau / 0.025) * Math.exp(-Math.max(0, tau) / 0.09), '255,236,200');
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.08, bloom: 0.14 }, name: 'W5 the blast down the street; the dust front' });

// ---------------------------------------------------------------- W5B (9.923): medium, inside the front. Shoved forward, arms to their
// faces; the light dies to a flicker; knees buckle on the hit (10.154); both go down toward screen right with their weight,
// the soldier's hand flung out toward his friend; the camera tilts down after them. Cut on the hit (10.500)
shot(PT_T.stagger, PT_T.down, (ctx, lt, t, dur) => {
    const bk = PT_T.buckle - PT_T.stagger, tau = lt + 0.69;
    const j = shake(t, 4 * hit(lt, 0, 0.02, 0.14) + 2.5 * hit(lt, bk, 0.02, 0.12), 8, 18), tilt = pwSt(lt, bk + 0.05, dur) * 120;
    const cam = { x: j.x, y: j.y + tilt, z: 1.04 + 0.03 * lt, r: 0.01 * pwSt(lt, bk, dur) };
    pwBg(ctx, cam, t, 'w5bbg', { blur: 6, sc: 1.6, dx: -120, dy: -240, depth: 0.45, war: { dust: 1, blast: 0.25 * Math.exp(-lt / 0.2) } });
    const dark = lerp(0.1, 0.24, pwSt(lt, 0, 0.3)), stt = pwStutter(t, 1);
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = `rgba(150,132,104,${0.55 + 0.2 * pwSt(lt, 0, 0.3)})`; ctx.fillRect(-400, -400, 1900, 2800); });
    layer(ctx, cam, 0.7, () => pwDustStorm(ctx, t, tau, { vp: [200, 560], k: 1, zMin: 2.2 }));
    // shoved toward the lens on the front (lt 0), arms up; the hit on 10.154 takes the knees: the hip drops, the body tips
    // V3: the two keep the different reactions of W5 and go down at different times and in different directions. The friend,
    // already crouched, folds first (bk - 0.09) mostly straight down and a little to the right; the soldier, pulled off
    // balance, topples later (bk + 0.04) sideways to screen right about the hip (W6's match on action)
    const shove = hit(lt, 0, 0.03, 0.25), shoveS = hit(lt, 0.04, 0.03, 0.3), arm = 0.88 + 0.12 * pwSt(lt, 0, 0.1),   // arms already up across the cut (match on action)
    drop = pwSt(lt, bk - 0.02, bk + 0.12);
    const tF = bk - 0.09, tS = bk + 0.04, gF = Math.max(0, lt - tF), gS = Math.max(0, lt - tS), dropF = pwSt(lt, tF - 0.04, tF + 0.1);
    const fallS = pwTopple(lt, tS, 0.85, 0.32), fallF = pwTopple(lt, tF, 0.32, 0.4);
    const oS = { x: 360 + 60 * shoveS + 260 * gS * gS * 4, y: 1120 + 40 * shoveS + 80 * drop + 2300 * gS * gS, s: 1.12, lean: 0.08 * shoveS - 0.03 * pwSpring(lt, 0.05, 2.2, 0.2) };
    const oF = { x: 790 + 40 * shove + 90 * gF * gF * 4, y: 1080 + 30 * shove + 110 * dropF + 2600 * gF * gF, s: 1.18, lean: 0.05 * shove };
    const Gs = st2TorsoPts(PW_SOLDIER, { twist: 0.15 }), Gf = st2TorsoPts(PW_FRIEND, { twist: -0.2 }), out = pwSt(lt, bk + 0.02, bk + 0.13), outF = pwSt(lt, tF + 0.02, tF + 0.14);
    // the friend: the free arm still up high beside his head, then thrown out as he folds; the near hand clutching at the
    // soldier's back (half hidden behind him), then reaching after him
    const armFR = { hand: [lerp(lerp(Gf.R.joint[0] + 20, 250, arm), 400, outF), lerp(lerp(600, -400, arm), -60, outF)], elbow: [lerp(lerp(Gf.R.joint[0] + 10, 420, arm), 420, outF), lerp(lerp(388, -110, arm), 260, outF)],
        ang: lerp(lerp(Math.PI / 2, -2.0, arm), -0.2, outF), curl: [0.15, 0.18, 0.22, 0.26], tcurl: 0.2, tang: 0.55, spread: -0.2 };
    const armFL = { hand: [lerp(lerp(Gf.L.joint[0] - 20, -330, arm), -360, outF), lerp(lerp(600, 160, arm), 330, outF)], ang: lerp(Math.PI * 0.9, Math.PI * 0.82, outF), curl: [0.45, 0.5, 0.55, 0.6].map(c => lerp(c, 0.2, outF)), tcurl: 0.35, tang: 0.5, spread: -0.15, bend: 0.8 };
    // the soldier: forearm across his eyes, then out as he goes; the other hand out low for balance, then flung toward his friend
    const armSL = { hand: [lerp(lerp(Gs.L.joint[0] - 20, 40, arm), -300, out), lerp(lerp(600, -250, arm), 330, out)], ang: lerp(lerp(Math.PI / 2, -0.5, arm), Math.PI * 0.85, out), curl: [0.35, 0.4, 0.42, 0.45].map((c, i) => lerp(0.1 + 0.03 * i, c, out)), tcurl: lerp(0.15, 0.35, out), tang: lerp(0.25, 0.5, out), spread: -0.15, bend: lerp(0.4, 0.8, out) };
    const outX = pwSt(lt, tS - 0.02, tS + 0.07), armSR = { hand: [lerp(Gs.R.joint[0] + 230, 470, outX), lerp(420, 260, outX)], elbow: [lerp(Gs.R.joint[0] + 90, Gs.R.joint[0] + 120, outX), lerp(330, 240, outX)],
        ang: lerp(0.45, 0.2, outX), curl: [0.2, 0.24, 0.3, 0.34].map(c => lerp(c, 0.12, out)), tcurl: 0.25, tang: 0.6, spread: lerp(0.12, 0.05, out) };   // low for balance, then reaching down after his friend
    const exS = { squint: 0.95 * arm * (1 - 0.6 * out), wide: 0.7 * out, browIn: 0.95, browUp: 0.5 + 0.4 * out, jaw: 0.1 + 0.25 * out, press: 0.5 * (1 - out), yaw: 0.12 + 0.2 * out, lookX: 0.6 * out, pitch: 0.1 - 0.1 * out, roll: 0.08 + 0.1 * out, pallor: 0.2 };
    const exF = { squint: 0.95 * arm * (1 - 0.5 * outF), wide: 0.5 * outF, browIn: 0.9, browUp: 0.6, jaw: 0.12 + 0.2 * outF, press: 0.4 * (1 - outF), yaw: -0.06 + 0.1 * outF, pitch: 0.12, roll: -0.1 * outF };
    const Lt = ptLt(PW_LT.dustR, PW_LT.dust, 0.5); Lt.k = 0.8 * stt;
    layer(ctx, cam, 1, () => {
        pwAtHip(ctx, oF, fallF, () => stFig(ctx, Object.assign({ P: PW_FRIEND_W2, ex: exF, Lt, t, twist: -0.2, armL: armFL, armR: armFR, shrugL: 0.4 + 0.2 * outF, shrugR: 0.7 - 0.3 * outF, breathK: 0, head: { dx: 14 * pwSpring(lt, tF, 2.4, 0.18), dy: 16 * dropF } }, oF)));
        pwAtHip(ctx, oS, fallS, () => stFig(ctx, Object.assign({ P: PW_SOLDIER, ex: exS, Lt, t, twist: 0.15, armL: armSL, armR: armSR, shrugL: 0.6, shrugR: 0.5 * (1 - out), breathK: 0, head: { dx: -16 * pwSpring(lt, tS, 2.2, 0.2), dy: -10 * hit(lt, tS, 0.03, 0.15) } }, oS))); });
    layer(ctx, cam, 1.1, () => { pwDustStorm(ctx, t, tau, { vp: [200, 560], k: 0.9, zMax: 2.2 }); pwDebrisNear(ctx, lt + 0.15, { vp: [120, 520], n: 70, dir: 0.45 }); });
    bd2Light(ctx, '#6a6050', [{ x: -100, y: 300, r: 1500, c: '#ff9a50', k: 0.5 * stt * (1 - 0.5 * pwSt(lt, 0, 0.4)) }, { x: 700, y: 900, r: 900, c: '#e8dcc0', k: 0.25 * stt }], { bloom: false });
    ctx.fillStyle = `rgba(40,32,24,${dark * (1.6 - stt)})`; ctx.fillRect(0, 0, W, H);
    flash(ctx, 0.4 * Math.exp(-lt / 0.07), '240,220,180');
}, { post: { grade: 'rgba(170,150,120,0.26)', vig: 0.95, grain: 0.085, bloom: 0.1 }, name: 'W5B inside the dust: thrown, knees buckle, down' });

// ---------------------------------------------------------------- W6 (10.500): at ground level. Match on action: his upper body comes down
// out of the upper left about the hip and lands (10.650), dust bursts from the ground, pebbles hop; a small rebound. Then
// the disorientation: focus breathing in and out, the exposure ringing, the dust slowed almost to a stop; his eyes open on
// the violin (11.077) and find his friend; his hand starts to move toward him
const PW_W6_C = 0.15, PW_W6_O = PT_BB(6, 0) - PT_T.down;   // contact 10.650, eyes 11.077 (lt 0.577)
const PW_W6_S = [[0, { blink: 1, browIn: 0.9, browUp: 0.2, squint: 0.8, press: 0.6, pallor: 0.3 }],
    [PW_W6_C + 0.02, { blink: 1, squint: 1, press: 0.9, jaw: 0, browIn: 1 }, { shape: 'snap' }],
    [PW_W6_O - 0.08, { blink: 1, squint: 0.3, press: 0.4, browIn: 0.8, jaw: 0.08 }],
    [PW_W6_O + 0.04, { blink: 0.45, squint: 0, lookX: 0.1, lookY: 0.3, open: 1.0, jaw: 0.12, press: 0, browUp: 0.5 }, { shape: 'snap' }],
    [PW_W6_O + 0.13, { blink: 1 }, { shape: 'snap' }],
    [PW_W6_O + 0.24, { blink: 0.15, lookX: -0.2, lookY: -0.2, wide: 0.3, jaw: 0.2, browUp: 0.7, pupil: 0.5 }],
    [PW_W6_O + 0.46, { blink: 0, lookX: 0, lookY: -0.75, wide: 0.7, jaw: 0.24, browUp: 0.9, browIn: 0.9, open: 1.3, pupil: 0.7 }, { shape: 'settle' }]];
// slowed time for the dust: the rate drops to a quarter after the landing and comes back as he opens his eyes
function pwW6Time(lt) { let s = 0; const N = 48, d = lt / N; for (let i = 0; i < N; i++) { const x = (i + 0.5) * d; s += d * (1 - 0.78 * smooth(clamp((x - PW_W6_C) / 0.1)) * (1 - smooth(clamp((x - PW_W6_O) / 0.35)))); } return s; }
shot(PT_T.down, PT_T.reach, (ctx, lt, t, dur) => {
    const tw = PT_T.down + pwW6Time(lt), a = lt - PW_W6_C, hitK = a >= 0 ? Math.exp(-a / 0.12) : 0;
    const j = shake(t, 4 * hit(lt, PW_W6_C, 0.015, 0.1), 3, 22), cam0 = stCam([[0, { x: 0, y: -20, z: 1.05, r: 0.012 }], [PW_W6_C, { x: 0, y: 0, z: 1.05, r: 0.01 }], [dur, { x: 14, y: 0, z: 1.0, r: 0 }]], lt, t, 0);
    const cam = { x: cam0.x + j.x, y: cam0.y + j.y, z: cam0.z, r: cam0.r }, u = lt / dur;
    layer(ctx, cam, 1, () => pwWarDustScene(ctx, tw, { clear: 0.08 + 0.35 * smooth(u), part: 'back' }));
    // the swing: the whole lying pose turned about his hip (off screen left), falling like a toppling plank; then a rebound
    const sw = a < 0 ? -0.55 * (1 - Math.pow(lt / PW_W6_C, 2)) : 0.04 * Math.sin(a * TAU * 2.6) * Math.exp(-a / 0.12), hip = [-876, 1484];
    const ex = azEx(PW_W6_S, lt, []), focus = lt < PW_W6_C ? 3.5 : 1.2 + 5 * hitK + 3.2 * (0.5 - 0.5 * Math.cos(TAU * Math.max(0, a) / 0.42)) * (1 - pwSt(lt, PW_W6_O, PW_W6_O + 0.3));
    const reach = pwSt(lt, PW_W6_O + 0.2, dur), br = 0.5 + 0.5 * Math.sin(lt * 9);
    soft(ctx, 'w6s', focus, x => layer(x, cam, 1, () => { pwGround(x, 1262, 0.9);
        x.save(); x.translate(hip[0], hip[1]); x.rotate(sw); x.translate(-hip[0], -hip[1]); x.translate(640, 1030 - 4 * br * pwSt(lt, PW_W6_O, dur)); x.rotate(1.28);
        const armR = { hand: [lerp(400, 430, reach), lerp(160, 40, reach)], ang: lerp(0.9, -0.2, reach), curl: [0.3, 0.35, 0.4, 0.42].map(c => c * (1 - 0.6 * reach)), tcurl: 0.25, tang: 0.4, bend: -0.6, behind: false };
        stFig(x, { P: PW_SOLDIER, ex, Lt: PW_LT.dust, t, x: 0, y: 300 * 1.72, s: 1.72, twist: 0.1, armL: null, armR, breath: br, breathK: 1.4 + 1.2 * pwSt(lt, PW_W6_O, dur), shrugL: 0.3 * hitK, shrugR: 0.3 * hitK });
        x.restore();
        // dust bursting from the ground where his shoulder and head land, and pebbles hopping away
        if (a > 0) { for (let i = 0; i < 9; i++) { const h1 = hash(i * 3.1 + 7), e = 1 - Math.exp(-a / (0.12 + 0.1 * h1)), px = 300 + 520 * (i / 8) + (h1 - 0.5) * 60, w = (90 + 160 * h1) * (0.5 + 1.2 * e);
                x.globalAlpha = 0.75 * Math.exp(-a / 0.7) * (0.6 + 0.4 * h1); x.drawImage(pwWarPuff(i % 4, 0, '#d8c8a6', '#b09c7a', '#86765c'), px - w / 2 + (i < 4 ? -1 : 1) * 120 * e, 1240 - w * 0.45 - 90 * e * h1, w, w * 0.6); }
            x.globalAlpha = 1; for (let i = 0; i < 12; i++) { const h1 = hash(i * 4.7 + 1), h2 = hash(i * 9.1 + 3), vy = 380 + 420 * h1, gg = 2600, tt = a - 0.02 * h2; if (tt <= 0) continue; const yy = vy * tt - 0.5 * gg * tt * tt; if (yy < 0) continue;
                const px = 420 + 380 * h2 + (h2 - 0.5) * 360 * tt, py = 1258 + 20 * h1 - yy, sz = 3 + 5 * h1; x.fillStyle = ['#5a4e40', '#7c6c58', '#463e34'][i % 3]; x.beginPath(); x.ellipse(px, py, sz, sz * 0.75, i, 0, TAU); x.fill(); } } }));
    layer(ctx, cam, 1, () => pwWarDustScene(ctx, tw, { clear: 0.36 + 0.3 * smooth(u), part: 'front' }));
    bd2Light(ctx, '#a89c88', [{ x: 1000, y: 500, r: 1300, c: '#ffb070', k: 0.36 * pwFire(tw) }, { x: 400, y: 700, r: 1100, c: '#fff0d8', k: 0.4 }], { bloom: false });
    // dust still hanging between us and him, thinning
    ctx.fillStyle = `rgba(200,184,156,${lerp(0.18, 0.05, smooth(clamp(lt / 0.6)))})`; ctx.fillRect(0, 0, W, H);
    // the exposure rings after the landing: over-bright, then too dark, smaller each time (decays by the time his eyes open)
    if (a > 0) { const e = 0.3 * Math.exp(-a / 0.26) * Math.cos(TAU * 2.4 * a); if (e > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(236,222,196,${e})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
        else { ctx.fillStyle = `rgba(30,24,18,${-e * 1.1})`; ctx.fillRect(0, 0, W, H); } }
    flash(ctx, 0.3 * Math.exp(-lt / 0.06), '206,190,160');
}, { post: { grade: 'rgba(190,170,140,0.26)', vig: 0.95, grain: 0.085, bloom: 0.08 }, name: 'W6 down: the landing, the ringing, his eyes open' });

// ---------------------------------------------------------------- W7 (11.538): the two hands on the ground, in perspective. The friend's
// hand lies palm up, still, the red wristband at the wrist; his index finger twitches once (12.461). The soldier's hand
// crawls toward it, trembling, the fingers lifting one after another; the cut comes before they touch (12.923)
const PW_R3_LOOK = [2, 2, -6];
function pwR3Cam() { const T = PW_R3_TUNE; return azbAim(Object.assign({}, PW_R3_CAM, T.cam || {}), T.look || PW_R3_LOOK, T.tx ?? 440, T.ty ?? 1060); }
function pwR3Horizon(V) { return V.P([0, 0, -1e6])[1]; }
// the ground in perspective: earth, grit and pebbles that keep their size with depth, a few cracks
function pwR3Ground(ctx, V, t, o = {}) {
    const hy = pwR3Horizon(V);
    ctx.save(); ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, 'rgba(160,142,112,0.6)'], [0.05, '#9a8566'], [0.35, '#86704f'], [1, '#5a4a38']]); ctx.fillRect(-300, hy, 1700, H - hy + 400);
    // far rubble, soft: brick and concrete chunks lying in perspective
    soft(ctx, 'r3far', 3, x => { const r = rngFrom(919); for (let i = 0; i < 40; i++) { const xw = -160 + 320 * r(), z = -60 - 500 * Math.pow(r(), 0.8), P = V.P([xw, 0, z]); if (P[1] < hy + 2) continue; const k = P[3], w = (2 + 6 * r()) * k, h = w * (0.35 + 0.3 * r());
        x.fillStyle = 'rgba(40,30,20,0.3)'; x.beginPath(); x.ellipse(P[0], P[1] + h * 0.2, w * 0.7, h * 0.35, 0, 0, TAU); x.fill(); x.fillStyle = ['#8a5a44', '#7a7468', '#6a5c4a', '#9a8e78'][i % 4]; x.fillRect(P[0] - w / 2, P[1] - h, w, h); x.fillStyle = 'rgba(230,214,184,0.3)'; x.fillRect(P[0] - w / 2, P[1] - h, w, h * 0.25); }
        x.fillStyle = 'rgba(190,172,140,0.35)'; x.fillRect(-300, hy - 10, 1700, 60); });
    const r = rngFrom(o.seed || 707);
    for (let i = 0; i < 260; i++) { const x = -120 + 240 * r(), z = 40 - 420 * Math.pow(r(), 1.6), P = V.P([x, 0, z]), k = P[3] / V.s, s0 = (0.25 + 1.2 * r() * r()) * V.s * k; if (s0 < 0.7 || P[1] < hy) continue;
        const c = r(); ctx.fillStyle = c < 0.4 ? 'rgba(70,58,44,0.55)' : c < 0.75 ? 'rgba(180,164,134,0.5)' : 'rgba(110,96,76,0.6)';
        ctx.beginPath(); ctx.ellipse(P[0], P[1], s0, s0 * 0.5, r() * 0.6 - 0.3, 0, TAU); ctx.fill();
        if (s0 > 6) { ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.beginPath(); ctx.ellipse(P[0] + s0 * 0.2, P[1] + s0 * 0.35, s0 * 1.05, s0 * 0.35, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = c < 0.5 ? '#6a5a46' : '#8c7a60'; ctx.beginPath(); ctx.ellipse(P[0], P[1] - s0 * 0.15, s0, s0 * 0.55, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(230,214,180,0.35)'; ctx.beginPath(); ctx.ellipse(P[0] - s0 * 0.3, P[1] - s0 * 0.35, s0 * 0.45, s0 * 0.2, 0, 0, TAU); ctx.fill(); } }
    ctx.strokeStyle = 'rgba(50,40,30,0.35)'; ctx.lineWidth = 2; for (let c = 0; c < 5; c++) { let x = -80 + 160 * r(), z = 20 - 200 * r(); ctx.beginPath(); let P = V.P([x, 0, z]); ctx.moveTo(P[0], P[1]); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 18; z -= 6 + 10 * r(); P = V.P([x, 0, z]); ctx.lineTo(P[0], P[1]); } ctx.stroke(); }
    ctx.restore();
}
// the street beyond, above the horizon only and out of focus (shallow depth of field at ground level)
function pwR3Back(ctx, V, t, clear, key = 'r3bk') { const hy = pwR3Horizon(V);
    soft(ctx, key, 4, x => { x.save(); x.beginPath(); x.rect(-200, -400, 1500, hy + 400 + 30); x.clip(); x.translate(0, hy - PW_WAR_DUST_HOR + 40); pwWarDustScene(x, t, { clear, part: 'back' }); x.restore(); }); }
function pwR3Scene(ctx, t, lt, dur, o = {}) {
    const V = azbView(pwR3Cam()), u = clamp(lt / dur), twitch = Math.exp(-Math.pow((lt - 0.92) / 0.06, 2)) * 0.9;
    pwR3Back(ctx, V, t, 0.5 + 0.2 * u); pwR3Ground(ctx, V, t);
    const F = pwR3Friend(V, t, { twitch }), us = 0.15 + 0.85 * easeOut(clamp(lt / (dur * 1.02)));
    const Sd = pwR3Soldier(V, t, { goal: F.tip, u: us, tremor: 0.7 + 1.4 * pv3hTrem(t), gap0: 15, gap: 2.6 });
    // the organic hands (pv3_hands.js): one silhouette each, shaded like the faces; the shiver jumps on the darbuka and tambourine
    pv3R3Friend(ctx, V, F, t);
    pv3R3Soldier(ctx, V, Sd, t);
    return { V, F, Sd };
}
shot(PT_T.reach, PT_T.table, (ctx, lt, t, dur) => {
    // V3 round 4: in the last 0.45 s the camera slides to the wristband (the frame drains to grey around it) and C1 opens on the
    // same framing, then drifts back to the hand
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur - 0.45, { x: 10, y: 4, z: 1.05, r: 0 }], [dur, { x: 120, y: 14, z: 1.07, r: 0 }]], lt, t, 0), u = lt / dur;
    layer(ctx, cam, 1, () => pwR3Scene(ctx, t, lt, dur));
    bd2Light(ctx, '#a89c88', [{ x: 1050, y: 800, r: 1200, c: '#ffb070', k: 0.36 * pwFire(t) }, { x: 380, y: 800, r: 1100, c: '#fff0d8', k: 0.42 }], { bloom: false });
    ctx.fillStyle = `rgba(200,184,156,${lerp(0.14, 0.06, smooth(u))})`; ctx.fillRect(0, 0, W, H);
    pwAsh(ctx, t, { n: 50, calm: 0.5, pale: 1 });
    // V3 round 4: in the last 0.4 s everything but the red wristband drains to grey; the band glows for the last 3 frames
    const dz = smooth(clamp((lt - (dur - 0.4)) / 0.34)), gk = clamp((lt - (dur - 0.055)) / 0.05);
    if (dz > 0) { pvDesat(ctx, 0.88 * dz); layer(ctx, cam, 1, () => { const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, { twitch: 0 }), B = pv3BandRedraw(ctx, V, F, t);
        if (gk > 0) { glow(ctx, B.x, B.y, 2.2 * B.w, '#ff3a26', 0.42 * gk); glow(ctx, B.x, B.y, 0.9 * B.w, '#ff6a4a', 0.3 * gk); } }); }
}, { post: { grade: 'rgba(190,170,140,0.26)', vig: 0.95, grain: 0.085, bloom: 0.08 }, name: 'W7 the hands in the dust; fingertips almost touch' });
PT_LAB.reach3 = (ctx, t, a) => { for (const k in PW_R3_TUNE) delete PW_R3_TUNE[k]; Object.assign(PW_R3_TUNE, a.tune || {}); pwLabBack(ctx, { bg0: '#c9a468', bg1: '#8a6a3c' }); pwR3Scene(ctx, a.t ?? t, a.lt ?? 1.3, 1.385); };

// ============================================================================
// C · THE PRESENT (from bar 7, 12.923 s). Match cut: the same hand, the same camera, now on the birthday tablecloth.
// ============================================================================
shot(PT_T.table, PT_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = lerp(0.3, 0.62, smooth(u)), cam = stCam([[0, { x: 120, y: 14, z: 1.07, r: 0 }], [0.55, { x: 58, y: 6, z: 0.995, r: 0 }], [dur, { x: 55, y: 4, z: 1.0, r: 0 }, u => u]], lt, t, 0.003);   // round 5: settles wide enough for the fist AND the whole balloon
    ptPartyBg(ctx, cam, t, 'c1bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 });   // the table fills the frame: no hanging cloth under the hand
        const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, {});
        // the broken balloon lies where the friend's hand and wristband were (palm to wrist), flattened by the same perspective
        // V3 round 4: the burst balloon lies exactly where the wristband was, at its angle and size (ptBalloonLoop)
        const B = pv3BandAt(V, F); ptBalloonLoop(ctx, B.x, B.y, B.w, B.a, { t });
        // the same hand: the fingers that reached now claw into the cloth
        const curl = smooth(clamp((lt - 0.08) / 0.45)), Sd = pwR3Soldier(V, t, { goal: F.tip, u: 1, tremor: (0.8 + 0.6 * curl) * (0.6 + 1.5 * pv3hTrem(t)), claw: curl, gap0: 3.2, gap: 3.2 + 2 * curl });
        // the fist closes on the cloth: fingers together, the cloth bunched up between and over the fingertips
        pv3R3Soldier(ctx, V, Sd, t, { skin: PT_SKIN, sleeve: PT_DAD.sleeve, dust: 0, tendons: curl, shadowK: lerp(0.8, 0.45, curl), vein: 0.8 });
        pv3ClothBunch(ctx, V, Sd, { k: curl, warm }); });
    bd2Light(ctx, ttHex(mix('#8a96b0', '#c8a888', warm)), [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.6 * warm * bd2Flick(t, 5, 0.7) }], { bloom: false });
    // V3 round 4: the first 0.4 s are grey but for the red balloon (the twin of W7's last 0.4 s); it glows for 3 frames
    const dz = 1 - smooth(clamp((lt - 0.06) / 0.34)), gk = 1 - clamp((lt - 0.0) / 0.05);
    if (dz > 0) { pvDesat(ctx, 0.88 * dz); layer(ctx, cam, 1, () => { const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, {}), B = pv3BandAt(V, F); ptBalloonLoop(ctx, B.x, B.y, B.w, B.a, { t });
        if (gk > 0) { glow(ctx, B.x, B.y, 2.2 * B.w, '#ff3a26', 0.42 * gk); glow(ctx, B.x, B.y, 0.9 * B.w, '#ff6a4a', 0.3 * gk); } }); }
}, { post: { grade: t => { const w = smooth(clamp((t - PT_T.table) / 0.8)); return `rgba(${Math.round(lerp(120, 220, w))},${Math.round(lerp(140, 150, w))},${Math.round(lerp(170, 110, w))},0.26)`; }, vig: 0.95, grain: 0.075, bloom: 0.08 }, name: 'C1 match cut: his hand on the tablecloth' });
// C2 (13.846, the suspended beat): Mia, still. She has seen his face change
const PT_C2_MIA = [[0, { smile: 0.3, browUp: 0.75, browIn: 0.2, open: 1.3, lookX: 0.38, lookY: -0.35, yaw: 0.12, roll: -0.06 }],
    [0.12, { smile: 0.18, browUp: 0.95, browIn: 0.45, open: 1.42, lookX: 0.42, lookY: -0.38, yaw: 0.16, roll: -0.09, asym: 0.3, jaw: 0.04 }, { shape: 'settle' }]];
shot(PT_T.mia, PT_T.face, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -8, y: 0, z: 1.06, r: -0.002 }], [dur, { x: -4, y: 2, z: 1.09, r: 0 }]], lt, t, 0.002);
    ptPartyBg(ctx, cam, t, 'c2mbg', { warm: 0.85, blur: 7, depth: 0.4, dx: 220, sc: 1.5, room: { guests: [0] } });
    const cf = bd2Flick(t, 3, 1), Gm = st2TorsoPts(PT_MIA, { twist: 0.12 }), mArm = sd => ({ hand: [(sd < 0 ? Gm.L.joint[0] : Gm.R.joint[0]) + sd * 6, 600], ang: Math.PI / 2 + sd * 0.03, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.15 });
    stCU(ctx, cam, { P: PT_MIA, ex: azEx(PT_C2_MIA, lt, []), Lt: Object.assign({}, PT_LT.partyR, { k: 1.0 + 0.3 * (cf - 1) }), t, cx: 520, cy: 800, s: 1.5, twist: 0.12, lean: 0.02, breath: 0.3, breathK: 0.4, armL: mArm(-1), armR: mArm(1) });
    glow(ctx, 900, 1700, 800, '#ffb060', 0.16 * cf);
}, { post: { grade: 'rgba(255,170,90,0.2)', vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'C2 Mia, still: she sees it' });
// C3 (14.308): his face in the present, a beat before the body section: not here; short high breath, sweat, the heart on the kicks
const PT_C3_DAD = [[0, { browIn: 0.9, browUp: 0.35, wide: 0.2, pupil: 0.6, open: 1.14, jaw: 0.05, press: 0.5, pallor: 0.36, sweat: 0.55, lookX: -0.3, lookY: 0.4, yaw: 0.12, pitch: 0.1, roll: 0.04, nostril: 0.7, neck: 0.7 }],
    [0.2, { jaw: 0.16, press: 0, lookX: -0.42, sweat: 0.7, pitch: 0.16 }, { shape: 'settle' }],
    [0.46, { jaw: 0.06, press: 0.4, lookY: 0.55, browIn: 1, neck: 0.9, pitch: 0.2 }]];
shot(PT_T.face, PT_T.end, (ctx, lt, t, dur) => {
    const hb = pls(BM.events.kick.map(e => typeof e === 'number' ? e : e.t), t, 0.11), cam = stCam([[0, { x: 0, y: 0, z: 1.02, r: 0 }], [dur, { x: 4, y: 8, z: 1.1, r: 0.003 }]], lt, t, 0.006);
    ptPartyBg(ctx, cam, t, 'c2bg', { warm: 0.4, blur: 8, depth: 0.4 });
    ctx.fillStyle = 'rgba(6,10,18,0.4)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_C3_DAD, lt, []); ex.spasm = 0.16; ex.shoulders = 0.3 + 0.2 * Math.sin(lt * 9.5);
    stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.35), t, cx: 550, cy: 850, s: 1.95, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 9.5), breathK: 2.2 });
    vignette(ctx, 0.25 + 0.35 * hb, '60,0,0');
}, { post: { grade: 'rgba(120,140,180,0.22)', vig: 0.95, grain: 0.08, bloom: 0.06 }, name: 'C3 he is not here: breath, sweat, the heart' });
