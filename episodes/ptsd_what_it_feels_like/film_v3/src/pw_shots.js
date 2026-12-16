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
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); ptRoomBack(x, t, Object.assign({ warm, popT: PT_T.burst }, o.room || {})); x.restore(); })); return; }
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
const PT_A2_MIA = [[0, { smile: 1, cheek: 0.35, shut: 1, browUp: 0.9, open: 1.36, lookX: 0.42, lookY: -0.36, yaw: 0.26, pitch: -0.08, roll: 0.08 }],
    [0.3, { smile: 1, browUp: 1, yaw: 0.24, pitch: -0.1 }, { shape: 'settle' }],
    [0.52, { smile: 0.95, lookX: 0.45, lookY: 0.2, yaw: 0.15, pitch: 0.08, roll: 0.05, blink: 0.9 }, { shape: 'snap' }],
    [0.6, { blink: 0 }], [0.92, { smile: 0.95, cheek: 0.4, browUp: 0.95 }],
    [0.975, { cheek: 0.05, smile: 0.05, browUp: 1, wide: 0.5, open: 1.38, lookX: -0.45, lookY: -0.5, yaw: 0, pitch: -0.05, blink: 0.9 }, { shape: 'snap' }],
    [1.07, { blink: 0, yaw: -0.1, lookX: -0.55 }], [1.25, { smile: 0.55, browUp: 0.95 }]];
const PT_A2_DAD = [[0, { smile: 0.76, cheek: 0.25, wide: 0.2, jaw: 0.08, squint: 0, open: 1.3, browUp: 0.5, lookX: -0.55, lookY: 0.42, yaw: -0.3, roll: -0.08, pitch: 0.1 }],
    [0.4, { smile: 0.84, jaw: 0.12, pitch: 0.12, squint: 0.04 }, { shape: 'settle' }], [0.92, { smile: 0.8 }],
    [0.975, { smile: 0.2, cheek: 0.1, jaw: 0, blink: 1, squint: 0.5, browIn: 0.7, browUp: 0.1, pitch: -0.05, yaw: -0.2, roll: 0.04, shoulders: 1 }, { shape: 'snap' }],
    [1.11, { blink: 0, squint: 0, open: 1.2, wide: 0.2, pupil: 0.2, browUp: 0.55, browIn: 0.5, smile: 0.06, lookX: -0.1, lookY: 0, yaw: -0.08, shoulders: 0.7 }, { shape: 'snap' }],
    [1.25, { smile: 0, yaw: -0.04, pallor: 0.15, shoulders: 0.5 }]];
shot(PT_T.a2, PT_T.eyes, (ctx, lt, t, dur) => {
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
    // as the eye fills the frame it settles lower, so the mouth drops out of frame below the caption band
    const cam = { x: lerp(0, eyeX - 540, clamp(u * 1.2) * 0.4 + dive * 0.6), y: lerp(40, eyeY - 960, clamp(u * 1.2) * 0.5 + dive * 0.5) - 380 * smooth(clamp((lt - 0.75) / 0.35)) * (1 - dive) / z, z, r: 0 };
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
// (4.615, the long A of the hook) makes him flinch and duck; he breathes out, grips his pack strap, keeps watching that way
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
    const gs = pwSt(lt, B + 0.45, B + 0.85), sg = pwStrapGeo(G1, 1), armR = gs < 0.01 ? hang(1, -24 * side) : { hand: [lerp(G1.R.joint[0] + 8, sg.x0 + 26, gs), lerp(600, sg.y0 + 210, gs)], ang: lerp(Math.PI / 2, -Math.PI / 2 - 0.2, gs), curl: [lerp(0.3, 0.75, gs), lerp(0.35, 0.8, gs), lerp(0.4, 0.82, gs), lerp(0.42, 0.85, gs)], tcurl: lerp(0.25, 0.6, gs), tang: 0.4, bend: -0.6 };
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
    const h = w * 0.42; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(30,18,10,0.3)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    const bx = o.end > 0 ? w / 2 : -w / 2, dir = o.end > 0 ? -1 : 1;   // the broken end (no sleeve there)
    // the chocolate itself: two squares showing, a scored line, the broken edge jagged
    ctx.fillStyle = '#4a2814'; ctx.strokeStyle = '#1e0e06'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2);
    if (o.end) { for (let k = 0; k <= 4; k++) ctx.lineTo(bx + (k % 2 ? -dir * 4 : 0), -h / 2 + h * k / 4); } else ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,70,40,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w * 0.05, -h / 2 + 3); ctx.lineTo(-w * 0.05, h / 2 - 3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,190,0.25)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.18);
    // the sleeve over the other end, with the foil peeking out
    const sw = w * 0.55, sx = o.end > 0 ? -w / 2 - 2 : (o.end < 0 ? w / 2 - sw + 2 : -w / 2 - 2);
    ctx.fillStyle = '#c8c4bc'; ctx.beginPath(); ctx.moveTo(sx + (o.end > 0 ? sw : 0), -h / 2 - 2); for (let k = 0; k <= 5; k++) ctx.lineTo(sx + (o.end > 0 ? sw : 0) + (k % 2 ? 3 : -3) * (o.end > 0 ? 1 : -1) + (o.end > 0 ? 4 : -4), -h / 2 - 2 + (h + 4) * k / 5); ctx.lineTo(sx + (o.end > 0 ? sw : 0), h / 2 + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5e6a3a'; ctx.strokeStyle = '#26281a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(sx, -h / 2 - 2, sw, h + 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d8cfa8'; ctx.fillRect(sx + sw * 0.18, -h * 0.16, sw * 0.64, h * 0.32);
    ctx.restore();
}
const PW_W2_ES = [[0, { browIn: 0.7, browUp: 0.5, wide: 0.25, lookX: 0.35, lookY: -0.1, yaw: 0.14, jaw: 0.08, pupil: 0.35, sweat: 0.3, press: 0.3 }],
    [0.46, { lookX: 0.7, yaw: 0.22, wide: 0.4, browUp: 0.7, press: 0 }, { shape: 'snap' }],                       // the bump: who's that
    [0.62, { lookX: 0.6, browIn: 0.55, browUp: 0.55, wide: 0.1, roll: 0.03 }, { shape: 'settle' }],
    [0.95, { lookX: 0.45, lookY: 0.45, pitch: 0.08, yaw: 0.16, browUp: 0.5, browIn: 0.6 }, { shape: 'settle' }],   // looks down at the offered half
    [1.22, { lookX: 0.62, lookY: -0.1, pitch: 0, yaw: 0.22, browIn: 0.45, browUp: 0.62 }, { shape: 'settle' }],     // at him: really?
    [1.45, Object.assign({}, PW_EX.nervS, { smile: 0.3, lookX: 0.4, lookY: 0.3, yaw: 0.16, roll: 0.05, browIn: 0.4, pitch: 0.05 }), { shape: 'settle' }],
    [1.85, Object.assign({}, PW_EX.nervS, { smile: 0.5, cheek: 0.3, shut: 0.4, lookX: 0.6, lookY: -0.1, yaw: 0.22, roll: 0.06, browIn: 0.3, pitch: -0.02 })]];
const PW_W2_EF = [[0, Object.assign({}, PW_EX.nervF, { smile: 0.45, yaw: -0.22, lookX: -0.55, lookY: 0.1, roll: -0.03 })],
    [0.46, Object.assign({}, PW_EX.warmF, { smile: 0.7, yaw: -0.26, lookX: -0.6, roll: -0.06 }), { shape: 'settle' }],
    [0.78, Object.assign({}, PW_EX.nervF, { smile: 0.5, lookX: -0.15, lookY: 0.55, pitch: 0.1, yaw: -0.12 }), { shape: 'settle' }],   // looks down at the bar
    [0.98, Object.assign({}, PW_EX.warmF, { smile: 0.66, lookX: -0.62, lookY: 0.05, yaw: -0.24, pitch: 0, browUp: 0.45 }), { shape: 'settle' }],
    [1.4, Object.assign({}, PW_EX.warmF, { smile: 0.85, cheek: 0.62, squint: 0.35, yaw: -0.2, lookX: -0.55, roll: -0.08 }), { shape: 'settle' }],
    [1.85, Object.assign({}, PW_EX.warmF, { smile: 0.82, cheek: 0.6, squint: 0.3, yaw: -0.2, lookX: -0.55, roll: -0.06 })]];
shot(PT_T.w2, PT_T.friend, (ctx, lt, t, dur) => {
    const b = BM.beat, BUMP = b, SNAP = 2 * b, TAKE = 3 * b;   // 0.4615, 0.923, 1.385 (6.000, 6.461, 6.923)
    const cam = stCam([[0, { x: -10, y: 10, z: 1.0, r: 0.003 }], [dur, { x: 8, y: -6, z: 1.06, r: 0 }]], lt, t, 0.003);
    pwBg(ctx, cam, t, 'w2bg', { blur: 2.5, sc: 1.3, dx: -60, dy: -280, depth: 0.5, war: { dust: 0.3 } });
    layer(ctx, cam, 0.75, () => pwSmoke(ctx, t, { y: 600, h: 600, a: 0.3, seed: 9 }));
    // the friend walks in from the right (footfalls on the kicks), then the shoulder bump; the soldier rocks with it
    const walk = 1 - pwSt(lt, 0.1, BUMP), bump = hit(lt, BUMP, 0.06, 0.3), rock = pwSpring(lt, BUMP + 0.03, 2.2, 0.28), snap = hit(lt, SNAP, 0.02, 0.12);
    const enter = easeOut(clamp(lt / BUMP)), bob = walk * Math.abs(Math.sin(lt / b * Math.PI)) * 10, br = 0.5 + 0.5 * Math.sin(lt * TAU * 1.3);
    const relax = pwSt(lt, TAKE + 0.05, TAKE + 0.45);
    const oS = { x: 372 - 14 * bump + 6 * rock, y: 1390, s: 0.84, lean: 0.02 - 0.035 * bump + 0.012 * rock, twist: 0.08 + 0.06 * pwSt(lt, BUMP, BUMP + 0.3) };
    const oF = { x: lerp(1020, 744, enter) - 18 * bump, y: 1346 - bob, s: 0.88, lean: -0.03 - 0.05 * bump, twist: -0.14 };
    const Gs = st2TorsoPts(PW_SOLDIER, { twist: oS.twist }), Gf = st2TorsoPts(PW_FRIEND, { twist: oF.twist });
    // the bar's path: pocket (left chest, screen right) -> both hands -> snapped -> half held out to him
    const out = pwSt(lt, 0.3, 0.62), meet = pwSt(lt, 0.55, 0.78), spl = pwSt(lt, SNAP, SNAP + 0.1), offer = pwSt(lt, SNAP + 0.18, SNAP + 0.42), take = pwSt(lt, TAKE - 0.1, TAKE + 0.02), back = pwSt(lt, TAKE + 0.1, TAKE + 0.45);
    const fx = st2Inv(oF, 560, 1610), sxT = st2Inv(oS, 560, 1610);   // where the half changes hands (screen 560, 1610)
    const fR = [lerp(lerp(Gf.R.joint[0] - 70, Gf.R.joint[0] - 40, out), lerp(28, 120, spl), meet), lerp(lerp(150, 330, out), lerp(300, 330, spl), meet)];
    const fL = [lerp(lerp(Gf.L.joint[0] - 20, -36, meet), lerp(-150, fx[0], offer), spl), lerp(lerp(600, 300, meet), lerp(310, fx[1], offer), spl) - 20 * take];
    const fLb = [lerp(fL[0], Gf.L.joint[0] - 10, back), lerp(fL[1], 600, back)];
    const armFR = { hand: fR, ang: lerp(Math.PI * 0.9, Math.PI + 0.1 - 0.35 * spl, meet), curl: [0.6, 0.62, 0.62, 0.66], tcurl: 0.5, tang: 0.5, bend: 0.6 };
    const armFL = { hand: fLb, ang: lerp(lerp(Math.PI / 2, 0.05, meet), lerp(0.4 * spl, -0.1, offer), spl), curl: [0.55, 0.6, 0.62, 0.66].map(c => lerp(c, 0.32, back)), tcurl: 0.45, tang: 0.5, bend: lerp(-0.8, 0.9, meet) };
    // the soldier: his near hand comes up from his side and takes the half
    const sR = [lerp(Gs.R.joint[0] + 10, sxT[0] + 18, take), lerp(600, sxT[1] + 6, take) - 30 * back];
    const armSR = { hand: sR, ang: lerp(Math.PI / 2, Math.PI * 0.95, take), curl: [0.3, 0.35, 0.4, 0.42].map(c => lerp(c, 0.62, pwSt(lt, TAKE - 0.03, TAKE + 0.08))), tcurl: lerp(0.25, 0.5, take), tang: 0.45, bend: -0.7 };
    const exS = azEx(PW_W2_ES, lt, [0.2, 1.7]), exF = azEx(PW_W2_EF, lt, [0.35, 1.25]);
    layer(ctx, cam, 1, () => {
        stFig(ctx, Object.assign({ P: PW_FRIEND, ex: exF, Lt: PW_LT.dustR, t, armL: armFL, armR: armFR, shrugL: 0.1 * bump, shrugR: 0.12 * snap, head: { dx: -10 * bump + 4 * rock, dy: bob * 0.3 }, breathK: 1.2 }, oF));
        // the bar: whole in one hand, then in both, then the two halves; his half leaves with his hand
        const P = (o, h, dx = 0, dy = 0) => st2Pt(o, h[0] + dx, h[1] + dy), w = 58;
        if (lt > 0.3 && spl < 0.02) { const q = P(oF, fR, 0, -30); pwChoc(ctx, q[0] - 18 * meet, q[1] + 8, -0.1, w * 1.7, {}); }
        else if (spl >= 0.02) { const qR = P(oF, fR, -6, -26); pwChoc(ctx, qR[0], qR[1] + 6, -0.2 * spl, w * 0.9, { end: -1 });
            if (take < 0.95) { const qL = P(oF, fL, 6, -26); pwChoc(ctx, qL[0], qL[1] + 6, 0.25 * spl - 0.1 * offer, w * 0.9, { end: 1 }); } }
        stFig(ctx, Object.assign({ P: PW_SOLDIER, ex: exS, Lt: PW_LT.dustR, t, armL: undefined, armR: armSR, shrugL: 0.16 * br * (1 - relax) + 0.3 * bump, shrugR: 0.14 * br * (1 - relax) + 0.35 * bump - 0.1 * relax,
            head: { dx: 8 * rock, dy: -4 * bump }, breath: br, breathK: 1.6 - 0.6 * relax }, oS));
        if (take >= 0.95) { const q = P(oS, sR, -10, -22); pwChoc(ctx, q[0], q[1] + 6, -0.15 - 0.2 * back, w * 0.9, { end: 1 }); }
        // crumbs from the snap
        if (lt > SNAP && lt < SNAP + 0.5) { const a = lt - SNAP, c = P(oF, [28, 300]); ctx.fillStyle = '#3a1e0e'; for (let i = 0; i < 7; i++) { const h1 = hash(i * 3.1 + 2), h2 = hash(i * 5.3 + 1); ctx.fillRect(c[0] + (h1 - 0.5) * 50 + (h1 - 0.5) * 120 * a, c[1] + 1600 * a * a * (0.6 + 0.6 * h2) - 60 * a * h2, 3 + 3 * h2, 3 + 2 * h1); } }
    });
    pwDayLight(ctx, t, { px: 560, py: 1100, pr: 820, face: 0.5 });
    pwAsh(ctx, t, { n: 40, pale: 1, avoid: [[372, 1130, 200, 230], [744, 1080, 200, 230]] });
}, { post: { grade: PW_GRADE, vig: 0.85, grain: 0.075, bloom: 0.1 }, name: 'W2 the friend: a shoulder bump, a chocolate bar snapped in two' });

// ---------------------------------------------------------------- W3 (7.385): his friend. He steps in; the hand lands on the shoulder on
// beat 2 (7.846, the clap); a startle, then eye contact; the friend nods and squeezes twice (8.308, 8.538); the soldier's
// shoulders come down, his head tips toward him, a small smile back
const PW_LAND = PT_T.land - PT_T.friend;   // 0.4615
const PW_W3_S = [[0, { browIn: 0.75, browUp: 0.45, wide: 0.25, lookX: 0.3, lookY: 0.15, yaw: 0.05, press: 0.45, jaw: 0.04, pitch: 0.06 }],
    [PW_LAND + 0.01, { lookX: 0.32, wide: 0.25 }],
    [PW_LAND + 0.07, { wide: 0.55, browUp: 0.78, lookX: 0.68, yaw: 0.16, pitch: -0.02, press: 0, jaw: 0.1 }, { shape: 'snap' }],
    [PW_LAND + 0.3, { wide: 0.18, lookX: 0.6, lookY: -0.25, yaw: 0.22, roll: 0.03, browUp: 0.6, browIn: 0.6, jaw: 0.04 }, { shape: 'settle' }],
    [PW_LAND + 0.58, Object.assign({}, PW_EX.nervS, { smile: 0.3, yaw: 0.22, lookX: 0.6, lookY: -0.25, roll: 0.05, browIn: 0.45, pitch: 0 }), { shape: 'settle' }],
    [PW_LAND + 0.72, { pitch: 0.07 }, { shape: 'settle' }], [PW_LAND + 0.84, { pitch: -0.01 }, { shape: 'settle' }],
    [1.385, Object.assign({}, PW_EX.nervS, { smile: 0.5, cheek: 0.32, yaw: 0.2, lookX: 0.58, lookY: -0.22, roll: 0.07, browIn: 0.3, pitch: 0.01 })]];
const PW_W3_F = [[0, { browIn: 0.35, browUp: 0.45, lookX: -0.5, lookY: 0.15, yaw: -0.2, roll: -0.02, press: 0.2 }],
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
    layer(ctx, cam, 1, () => pwDuo(ctx, t, { Lt: PW_LT.dustR, lift: Math.max(lift, liftP), press,
        sol: { y: 1300 + 9 * land + 6 * relax, lean: 0.02 + 0.02 * land + 0.035 * relax + 0.01 * pat(P1), twist: 0.06 + 0.07 * pwSt(lt, L, L + 0.4), shrugL: tense + 0.3 * startle - 0.06 * relax, shrugR: tense + 0.25 * startle - 0.05 * relax,
            head: { dx: 10 * relax, dy: -8 * startle }, breath: 0.5 + 0.5 * Math.sin(lt * (relax > 0.5 ? 4.5 : 7)), breathK: 1.4 },
        fri: { x: 800 + 130 * step - 14 * relax, y: 1246 + 10 * step, lean: -0.025 - 0.03 * relax - 0.012 * pat(P1) - 0.01 * pat(P2), twist: -0.12 - 0.04 * relax, head: { dx: -6 * relax, dy: 0 } },
        es: azEx(PW_W3_S, lt, [L + 0.2, 1.25]), ef: azEx(PW_W3_F, lt, [0.2, 1.1]) }));
    pwDayLight(ctx, t, { px: 560, py: 1000, pr: 800, face: 0.5 });
    pwAsh(ctx, t, { n: 40, pale: 1, avoid: [[356, 1010, 210, 250], [800, 950, 220, 260]] });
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
    const env = smooth(clamp((lt - 0.5) / 0.2)), turn = pwSt(lt, 0.07, 0.3), fln = hit(lt, h2, 0.03, 0.3), dk = pwSt(lt, h2, h2 + 0.12), stp = pwSt(lt, h2 + 0.04, h2 + 0.3);
    const fear = (a, b) => ({ wide: (0.85 * turn) * (1 - 0.8 * dk), open: 1.1 + 0.2 * turn, browUp: 0.5 + 0.45 * turn, browIn: 0.5 + 0.4 * turn, jaw: 0.24 * turn * (1 - dk) + 0.1 * dk, squint: 0.95 * dk, pupil: 0.5 * turn, pitch: 0.16 * dk, press: 0.5 * dk });
    const sc = 1 + 0.06 * stp, ox = 540, oy = 1900, sil = pwSt(lt, 0.42, 0.6);
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.translate(-ox, -oy);
        // the friend's free arm comes up across his face; the soldier's near arm comes up to shield his eyes
        const Gf = st2TorsoPts(PW_FRIEND, { twist: -0.12 + 0.2 * turn }), Gs = st2TorsoPts(PW_SOLDIER, { twist: 0.1 - 0.12 * turn }), up = pwSt(lt, h2 - 0.04, h2 + 0.14);
        const armF = up < 0.01 ? undefined : { hand: [lerp(Gf.R.joint[0] + 20, 30, up), lerp(600, -250, up)], ang: lerp(Math.PI / 2, Math.PI + 0.25, up), curl: [0.25, 0.3, 0.3, 0.35], tcurl: 0.3, tang: 0.5, bend: lerp(-1, -0.4, up) };
        const armS = up < 0.01 ? undefined : { hand: [lerp(Gs.L.joint[0] - 20, -10, up), lerp(600, -270, up)], ang: lerp(Math.PI / 2, -0.25, up), curl: [0.3, 0.35, 0.35, 0.4], tcurl: 0.3, tang: 0.5, bend: lerp(1, 0.4, up) };
        // as the front passes behind them they go to silhouettes against the back-lit dust
        pwDuo(ctx, t, { Lt: ptLt(ptLt(PW_LT.dustR, PW_LT.blast, clamp(fl * 1.3)), PW_SIL, sil), press: 0.4 + 0.6 * turn,
            sol: { x: 340 - 10 * stp, y: 1560 + 30 * dk, s: 0.74, lean: -0.03 * fln + 0.05 * dk, twist: 0.1 - 0.12 * turn, armL: armS, shrugL: 0.5 * fln + 0.4 * dk, shrugR: 0.6 * fln + 0.4 * dk, head: { dx: 0, dy: 10 * dk } },
            fri: { x: 720 - 26 * stp, y: 1520 + 26 * dk, s: 0.777, lean: -0.04 * fln - 0.06 * dk, twist: -0.12 + 0.2 * turn, armR: armF, shrugL: 0.4 * fln + 0.3 * dk, shrugR: 0.5 * fln + 0.4 * dk },
            es: Object.assign({ yaw: 0.06 - 0.3 * turn, lookX: -0.7 * turn, lookY: -0.2 * turn, roll: 0.03 - 0.05 * turn }, fear()),
            ef: Object.assign({ yaw: -0.12 + 0.36 * turn, lookX: 0.8 * turn, lookY: -0.2 * turn, roll: -0.05 + 0.06 * turn }, fear()) });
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
    const shove = hit(lt, 0, 0.03, 0.25), arm = pwSt(lt, 0, 0.1), drop = pwSt(lt, bk - 0.02, bk + 0.12), g = Math.max(0, lt - bk);
    const fallS = pwTopple(lt, bk + 0.02, 0.85, 0.34), fallF = pwTopple(lt, bk - 0.03, 0.7, 0.36);
    const oS = { x: 360 + 60 * shove + 260 * g * g * 4, y: 1120 + 40 * shove + 80 * drop + 2200 * g * g, s: 1.12, lean: 0.08 * shove };
    const oF = { x: 790 + 50 * shove + 200 * g * g * 4, y: 1080 + 30 * shove + 70 * drop + 2000 * g * g, s: 1.18, lean: 0.06 * shove };
    const Gs = st2TorsoPts(PW_SOLDIER, { twist: 0.15 }), Gf = st2TorsoPts(PW_FRIEND, { twist: -0.2 }), out = pwSt(lt, bk + 0.02, bk + 0.13);
    // the friend: forearm across his eyes, then thrown out sideways for balance
    const armFR = { hand: [lerp(lerp(Gf.R.joint[0] + 20, 20, arm), 330, out), lerp(lerp(600, -260, arm), -120, out)], ang: lerp(lerp(Math.PI / 2, Math.PI + 0.2, arm), -0.3, out), curl: [0.2, 0.25, 0.3, 0.3], tcurl: 0.3, tang: 0.5, bend: -0.5 };
    const armFL = { hand: [lerp(Gf.L.joint[0] - 20, -200, out), lerp(600, 260, out)], ang: lerp(Math.PI / 2, Math.PI * 0.8, out), curl: [0.15, 0.2, 0.25, 0.3], tcurl: 0.2, tang: 0.5, bend: 0.8 };
    // the soldier: both forearms up, then his right hand flung out toward his friend
    const armSL = { hand: [lerp(Gs.L.joint[0] - 20, -300, out), lerp(600, 330, out)], ang: lerp(Math.PI / 2, Math.PI * 0.85, out), curl: [0.25, 0.3, 0.35, 0.4], tcurl: 0.3, tang: 0.5, bend: 0.8 };
    const outX = pwSt(lt, bk, bk + 0.07), armSR = { hand: [lerp(lerp(Gs.R.joint[0] + 20, 40, arm), 420, outX), lerp(lerp(600, -230, arm), -40, out)], ang: lerp(lerp(Math.PI / 2, Math.PI + 0.3, arm), -0.15, out), curl: [0.1, 0.15, 0.2, 0.25].map(c => c + 0.4 * (1 - out)), tcurl: 0.25, tang: 0.6, bend: -0.5 };
    const exS = { squint: 0.95 * arm * (1 - 0.6 * out), wide: 0.7 * out, browIn: 0.95, browUp: 0.5 + 0.4 * out, jaw: 0.1 + 0.25 * out, press: 0.5 * (1 - out), yaw: 0.12 + 0.2 * out, lookX: 0.6 * out, pitch: 0.1 - 0.1 * out, roll: 0.08 + 0.1 * out, pallor: 0.2 };
    const exF = { squint: 0.95 * arm * (1 - 0.5 * out), wide: 0.5 * out, browIn: 0.9, browUp: 0.6, jaw: 0.12 + 0.2 * out, press: 0.4 * (1 - out), yaw: -0.06, pitch: 0.12, roll: 0.14 * out };
    const Lt = ptLt(PW_LT.dustR, PW_LT.dust, 0.5); Lt.k = 0.8 * stt;
    layer(ctx, cam, 1, () => {
        pwAtHip(ctx, oF, fallF, () => stFig(ctx, Object.assign({ P: PW_FRIEND, ex: exF, Lt, t, twist: -0.2, armL: armFL, armR: armFR, shrugL: 0.5, shrugR: 0.6, breathK: 0 }, oF)));
        pwAtHip(ctx, oS, fallS, () => stFig(ctx, Object.assign({ P: PW_SOLDIER, ex: exS, Lt, t, twist: 0.15, armL: armSL, armR: armSR, shrugL: 0.6, shrugR: 0.5 * (1 - out), breathK: 0 }, oS))); });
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
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 10, y: 4, z: 1.06, r: 0 }]], lt, t, 0), u = lt / dur;
    layer(ctx, cam, 1, () => pwR3Scene(ctx, t, lt, dur));
    bd2Light(ctx, '#a89c88', [{ x: 1050, y: 800, r: 1200, c: '#ffb070', k: 0.36 * pwFire(t) }, { x: 380, y: 800, r: 1100, c: '#fff0d8', k: 0.42 }], { bloom: false });
    ctx.fillStyle = `rgba(200,184,156,${lerp(0.14, 0.06, smooth(u))})`; ctx.fillRect(0, 0, W, H);
    pwAsh(ctx, t, { n: 50, calm: 0.5, pale: 1 });
}, { post: { grade: 'rgba(190,170,140,0.26)', vig: 0.95, grain: 0.085, bloom: 0.08 }, name: 'W7 the hands in the dust; fingertips almost touch' });
PT_LAB.reach3 = (ctx, t, a) => { for (const k in PW_R3_TUNE) delete PW_R3_TUNE[k]; Object.assign(PW_R3_TUNE, a.tune || {}); pwLabBack(ctx, { bg0: '#c9a468', bg1: '#8a6a3c' }); pwR3Scene(ctx, a.t ?? t, a.lt ?? 1.3, 1.385); };

// ============================================================================
// C · THE PRESENT (from bar 7, 12.923 s). Match cut: the same hand, the same camera, now on the birthday tablecloth.
// ============================================================================
shot(PT_T.table, PT_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = lerp(0.3, 0.62, smooth(u)), cam = stCam([[0, { x: 10, y: 4, z: 1.06, r: 0 }], [dur, { x: 0, y: 0, z: 1.1, r: 0 }]], lt, t, 0.003);
    ptPartyBg(ctx, cam, t, 'c1bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 });   // the table fills the frame: no hanging cloth under the hand
        const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, {});
        // the broken balloon lies where the friend's hand and wristband were (palm to wrist), flattened by the same perspective
        const pc = V.P(F.PL.m([1, 0, 0])); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.45 * pc[3] / V.s); ctx.restore();
        // the same hand: the fingers that reached now claw into the cloth
        const curl = smooth(clamp((lt - 0.08) / 0.45)), Sd = pwR3Soldier(V, t, { goal: F.tip, u: 1, tremor: (0.8 + 0.6 * curl) * (0.6 + 1.5 * pv3hTrem(t)), claw: curl, gap0: 3.2, gap: 3.2 + 2 * curl });
        // the fist closes on the cloth: fingers together, the cloth bunched up between and over the fingertips
        pv3R3Soldier(ctx, V, Sd, t, { skin: PT_SKIN, sleeve: PT_DAD.sleeve, dust: 0, tendons: curl, shadowK: lerp(0.8, 0.45, curl), vein: 0.8 });
        pv3ClothBunch(ctx, V, Sd, { k: curl, warm }); });
    bd2Light(ctx, ttHex(mix('#8a96b0', '#c8a888', warm)), [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.6 * warm * bd2Flick(t, 5, 0.7) }], { bloom: false });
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
