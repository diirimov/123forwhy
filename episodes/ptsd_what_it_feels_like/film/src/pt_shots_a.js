// ============================================================================
// PTSD · shots 0 - 15 s (the opening). The locked soundtrack is the clock: bar = 1.739 s, beat = 0.435 s.
//   A1  0.000  bar 1        close on Dad, laughing, his eyes on his daughter; seven candle flames in his eyes
//   A2  0.870  bar 1 beat 3 across the table: Mia leans in to the cake; the red balloon bursts on bar 2 (1.739)
//   A3  2.065  top note     his eyes: the smile is gone; headlights grow in his pupils; into the eye
//   B..        3.478  bar 3 five years earlier (the car) ... see below
// ============================================================================
'use strict';
const PT_T = { burst: PT_BAR(1), eyes: PT_BB(1, 0, 3), mem: PT_BAR(2), calm: PT_BAR(3), lights: PT_BAR(4), fear: PT_BAR(5), brake: PT_BB(5, 2), glare: PT_BB(5, 3), impact: PT_BAR(6),
    still: PT_BB(6, 2), table: PT_BAR(7), face: PT_BB(7, 2), hit: PT_BAR(8), end: 15.0 };
// the party behind a close-up: the room out of focus (the fallback keeps the shots working while the set is built)
function ptPartyBg(ctx, cam, t, key, o = {}) {
    const warm = o.warm ?? 1, d = o.blur ?? 5;
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); ptRoomBack(x, t, Object.assign({ warm, popT: PT_T.burst }, o.room || {})); x.restore(); })); return; }
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, ttHex(mix('#1c2026', '#3a2218', warm))], [1, ttHex(mix('#0c0e12', '#140c0a', warm))]]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.5, () => azBokeh(ctx, t, 26, 5, [-200, 100, 1480, 900], warm > 0.5 ? ['#ffb060', '#ffd890', '#e0503a', '#60a8c0'] : ['#8aa0b8', '#a8b8c8'], { R: 46, a: 0.3 }));
}
// ---------------------------------------------------------------- A1: he is happy
const PT_A1_DAD = [[0, { smile: 0.95, cheek: 0.8, jaw: 0.3, squint: 0.3, browUp: 0.45, lookX: -0.36, lookY: 0.22, yaw: -0.2, roll: -0.06, pitch: 0.04 }],
    [0.3, { jaw: 0.16, smile: 0.9, yaw: -0.24, roll: -0.08, bob: 0.3, squint: 0.4 }, { shape: 'settle' }],
    [0.62, { jaw: 0.28, smile: 1, browUp: 0.55, bob: 0, pitch: 0.08, squint: 0.3 }, { shape: 'settle' }],
    [0.9, { jaw: 0.12, smile: 0.9, cheek: 0.75 }]];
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
const PT_A2_MIA = [[0, { smile: 0.92, cheek: 0.3, shut: 1, browUp: 0.85, open: 1.34, lookX: 0.5, lookY: 0.1, yaw: 0.14, pitch: 0.05, roll: 0.06 }],
    [0.45, { smile: 1, cheek: 0.4, browUp: 1, pitch: 0.08, yaw: 0.16, lookY: 0.16 }, { shape: 'settle' }],
    [0.87, { smile: 0.95, cheek: 0.4, browUp: 0.95 }],
    [0.93, { cheek: 0.05, smile: 0.05, browUp: 1, wide: 0.5, open: 1.38, lookX: -0.45, lookY: -0.5, yaw: 0, pitch: -0.05, blink: 0.9 }, { shape: 'snap' }],
    [1.02, { blink: 0, yaw: -0.1, lookX: -0.55 }], [1.2, { smile: 0.55, browUp: 0.95 }]];
const PT_A2_DAD = [[0, { smile: 0.8, cheek: 0.55, jaw: 0.12, squint: 0.12, browUp: 0.3, lookX: -0.6, lookY: 0.35, yaw: -0.3, roll: -0.06, pitch: 0.08 }],
    [0.5, { smile: 0.86, jaw: 0.08, pitch: 0.1 }], [0.87, { smile: 0.84 }],
    [0.93, { smile: 0.2, cheek: 0.1, jaw: 0, blink: 1, squint: 0.5, browIn: 0.7, browUp: 0.1, pitch: -0.05, yaw: -0.2, roll: 0.04, shoulders: 1 }, { shape: 'snap' }],
    [1.06, { blink: 0, squint: 0, open: 1.2, wide: 0.4, browUp: 0.55, browIn: 0.5, smile: 0.06, lookX: -0.1, lookY: 0, yaw: -0.08, shoulders: 0.7 }, { shape: 'snap' }],
    [1.2, { wide: 0.6, smile: 0, yaw: -0.04, pallor: 0.15, shoulders: 0.5 }]];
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
const PT_A3_DAD = [[0, { smile: 0.1, cheek: 0.1, jaw: 0.1, browUp: 0.5, browIn: 0.3, open: 1.18, wide: 0.25, lookX: 0, lookY: 0, yaw: -0.05, roll: 0.0, pitch: -0.02 }],
    [0.22, { smile: 0, cheek: 0, jaw: 0.16, browUp: 0.72, browIn: 0.62, open: 1.3, wide: 0.6, yaw: 0, pallor: 0.2 }, { shape: 'settle' }],
    [0.7, { jaw: 0.2, browIn: 0.85, browUp: 0.8, wide: 0.85, open: 1.34, pallor: 0.5, sweat: 0.25, nostril: 0.5 }],
    [1.41, { jaw: 0.24, wide: 1, browIn: 0.95, pallor: 0.7, sweat: 0.5 }]];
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
    ptWithEyeFx((c, ix, iy, R, sd) => { ptEyeCandles(c, ix, iy, R, t, 1 - clamp(lt / 0.25)); ptEyeBeams(c, ix, iy, R, beams, sd); }, () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 585, cy: 835, s: 1.92, twist: -0.1 * (1 - cold), armL: null, armR: null, breathK: 0.3 }));
    // the light of the beams on his face, then everything is the light
    const [sx, sy] = bd2Scr(cam, 1, eyeX, eyeY);
    glow(ctx, 540, 900, 900, '#cfe4ff', 0.1 * beams); if (dive > 0) { glow(ctx, sx, sy, 300 + 2400 * dive, '#eaf4ff', clamp(dive * 1.5)); flash(ctx, clamp((dive - 0.55) / 0.45), '236,246,255'); }
}, { post: { grade: t => { const c = ptA3Cold(t); return `rgba(${Math.round(lerp(255, 80, c))},${Math.round(lerp(160, 130, c))},${Math.round(lerp(70, 200, c))},0.3)`; }, vig: 0.9, grain: 0.07, bloom: 0.1 }, name: 'A3 headlights in his pupils' });

// ============================================================================
// B · FIVE YEARS EARLIER (bars 3-7, 3.478 - 12.174 s). The wipers beat time: one sweep per beat, up on the kick,
// back on the clap. His hands (PT_DAD5: the grey jacket) ride the wheel; the index finger taps the offbeat.
// ============================================================================
function ptWipe(t) { const u = (t - PT_T.mem) / BM.beat, f = u - Math.floor(u), up = Math.floor(u) % 2 === 0, e = smooth(clamp(f / 0.86)); return { wipe: up ? e : 1 - e, wipeDir: up ? 1 : -1, wipeT: BM.beat * 0.86, wipePause: BM.beat * 0.14 }; }
// his hands on the rim at +-ang from the top; g = grip 0..1, tap = index finger lift
function ptWheelHands(ctx, geo, t, o = {}) {
    const wg = geo.wheel, P5 = o.P || PT_DAD5;
    for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * (o.ang ?? 0.66) + (wg.rot || 0), x = wg.cx + Math.cos(a) * (wg.rx - wg.rim * 0.2), y = wg.cy + Math.sin(a) * (wg.ry - wg.rim * 0.2);
        const g = 0.86 + 0.14 * clamp(((o.grip ?? 0.8) - 0.8) / 0.2), tap = sd > 0 ? (o.tap || 0) : 0, grips = [g - tap * 0.45, g, g, g];
        const clip = c => { c.beginPath(); c.rect(-400, -400, 1880, 2720); c.ellipse(wg.cx, wg.cy, wg.rx + wg.rim * 0.5 - 2, wg.ry + wg.rim * 0.5 - 2, 0, 0, TAU, true); c.rect(-400, wg.cy, 1880, 900); };
        const wrap = c => { c.beginPath(); c.ellipse(wg.cx, wg.cy, wg.rx + wg.rim * 0.5 - 2, wg.ry + wg.rim * 0.5 - 2, 0, 0, TAU); c.rect(-400, wg.cy, 1880, 900); };
        ptPovHand(ctx, sd, x, y + 14, o.s ?? PT_POVH.s, PT_POVH.rot * 0.75 + (wg.rot || 0) * sd * 0.6, { clip: wrap, h: { grips }, grip: g, spread: -0.5, t, tremor: o.tremor || 0, cuff: P5.sleeve, lx: o.lx ?? 0.3, tang: 0.12, tcurl: 0.7 });
        // the shadow where the fingers turn over the far side of the rim
        ctx.save(); const ca = -Math.PI / 2 + sd * (o.ang ?? 0.66) + (wg.rot || 0); ctx.strokeStyle = 'rgba(8,10,16,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(wg.cx, wg.cy, wg.rx + wg.rim * 0.5 - 3, wg.ry + wg.rim * 0.5 - 3, 0, ca - 0.115, ca + 0.115); ctx.stroke(); ctx.restore(); }
}
function ptPov(ctx, cam, t, o) { let geo; layer(ctx, cam, 1, () => { geo = ptCarPOV(ctx, t, Object.assign({}, ptWipe(t), o, { afterWheel: (c, g) => ptWheelHands(c, g, t, o.hands || {}) })); }); return geo; }
const PT_GR_NIGHT = 'rgba(60,130,200,0.26)';
// B1: the road, the rain, the wipers; calm
shot(PT_T.mem, PT_T.calm, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: -40, z: 1.16, r: 0.004 }], [dur, { x: 0, y: 0, z: 1.05, r: 0 }]], lt, t, 0.003);
    ptPov(ctx, cam, t, { head: 0, speedo: 0.42, wheelRot: 0.03 * Math.sin(lt * 2.1), hands: { grip: 0.82, tap: pls(BM.events.ohat.map(e => e.t), t, 0.09) } });
    flash(ctx, Math.exp(-lt / 0.16), '236,246,255');
}, { post: { grade: PT_GR_NIGHT, vig: 0.9, grain: 0.075, bloom: 0.12 }, name: 'B1 five years earlier: the road in the rain' });
// B2: the man he was, through the wet glass: no beard, the grey jacket, at ease. Street lamps slide over him.
const PT_B2_DAD = [[0, { smile: 0.22, cheek: 0.12, lookX: 0.0, lookY: 0.05, yaw: 0.05, browUp: 0.1, squint: 0.08 }],
    [0.55, { lookX: 0.5, lookY: -0.3, yaw: 0.12 }, { shape: 'snap' }], [0.95, { lookX: 0, lookY: 0.05, yaw: 0.03, smile: 0.3 }, { shape: 'settle' }],
    [1.74, { smile: 0.16, roll: 0.03, pitch: 0.03 }]];
// both fists seen from the front, wrapped over the top of the rim
function ptFistFront(ctx, x, y, s, rot, P, k = 1, tr = 0) {
    const sk = { base: (P.skin && P.skin.base) || '#d9a07a' }, ink = '#0c0f14';
    ctx.save(); ctx.translate(x + tr, y); ctx.rotate(rot); ctx.scale(s, s);
    // sleeve coming up from below
    ctx.fillStyle = P.sleeve; ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, 70); ctx.lineTo(-62, 330); ctx.lineTo(70, 330); ctx.lineTo(52, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-56, 70, 112, 16);
    // one mass of four knuckles curled over the rim toward us, the thumb wrapped underneath
    ctx.fillStyle = lg(ctx, 0, -46, 0, 80, [[0, '#f0c9a8'], [0.3, sk.base], [1, '#a8785c']]); ctx.beginPath(); ctx.moveTo(-52, 60); ctx.bezierCurveTo(-60, 10, -56, -34, -30, -40); ctx.bezierCurveTo(-8, -50, 22, -50, 40, -38); ctx.bezierCurveTo(58, -28, 56, 12, 50, 60); ctx.quadraticCurveTo(0, 84, -52, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(70,28,14,0.6)'; for (let i = 1; i < 4; i++) { const fx = -52 + i * 26; ctx.beginPath(); ctx.moveTo(fx, -38 - (i === 2 ? 6 : 3)); ctx.quadraticCurveTo(fx + 2, 0, fx - 1, 30); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,230,210,0.35)'; ctx.beginPath(); ctx.moveTo(-40, -22); ctx.quadraticCurveTo(-5, -38, 36, -24); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,28,14,0.35)'; ctx.beginPath(); ctx.moveTo(-44, 22); ctx.quadraticCurveTo(0, 12, 44, 22); ctx.stroke();
    // knuckle bumps along the top, a cool rim from the dash, the shadow the fist throws on the sleeve
    ctx.fillStyle = 'rgba(255,236,214,0.5)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-39 + i * 26, -30 - (i === 1 || i === 2 ? 5 : 1), 8, 5, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(150,215,235,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k > 0 ? 50 : -52, 54); ctx.quadraticCurveTo(k > 0 ? 58 : -60, 6, k > 0 ? 44 : -40, -30); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 70, 50, 12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.fillStyle = lg(ctx, 0, 30, 0, 80, [[0, sk.base], [1, '#a8785c']]); ctx.beginPath(); ctx.roundRect(k > 0 ? -66 : 40, 30, 28, 50, 13); ctx.fill(); ctx.stroke();
    ctx.restore();
}
function ptFrontDriver(ctx, t, ex, o = {}) {
    return (c, L) => { const hk = L.head || 0, Lt = Object.assign({}, PT_LT.car, { k: PT_LT.car.k * (0.9 + 0.35 * L.lamp + 0.5 * hk) }, hk > 0.05 ? { x: -0.75, key: ttHex(mix(PT_LT.car.key || '#9fc4e8', '#e6f2ff', hk)) } : {});
        stFig(c, { P: PT_DAD5, ex, Lt, t, x: 540 + (o.dx || 0), y: 800 + (o.dy || 0) + 375, cx: 540, cy: 800, s: 1.25, twist: 0, lean: o.lean || 0, armL: null, armR: null, breathK: o.breathK ?? 1 });
        // the lamp's sodium band crossing his face and chest
        if (L.lamp > 0.02) { c.save(); c.globalCompositeOperation = 'soft-light'; glow(c, 540, 860, 520, '#ffb060', 0.22 * L.lamp); c.restore(); } };
}
function ptFront(ctx, cam, t, o, ex, d) { let geo; layer(ctx, cam, 1, () => { geo = ptCarFront(ctx, t, Object.assign({ drops: 0.55 }, ptWipe(t), o, { afterWheel: (c, g) => { const w = g.wheel, tr = (o.tremor || 0) * 3 * Math.sin(t * 61);
        for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * 0.5 + (w.rot || 0); ptFistFront(c, w.cx + Math.cos(a) * (w.rx - 20), w.cy + Math.sin(a) * (w.ry - 20) + 8, 1.2, sd * 0.42, PT_DAD5, sd, tr * sd); } } }), ptFrontDriver(ctx, t, ex, d)); }); return geo; }
shot(PT_T.calm, PT_T.lights, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 30, z: 1.3, r: -0.004 }], [dur, { x: 0, y: 14, z: 1.42, r: 0 }]], lt, t, 0.003);
    ptFront(ctx, cam, t, { head: 0 }, azEx(PT_B2_DAD, lt, [0.8]), { lean: 0.01 * Math.sin(lt * 3.6) });
}, { post: { grade: PT_GR_NIGHT, vig: 0.9, grain: 0.075, bloom: 0.12 }, name: 'B2 five years younger, at the wheel' });
// B3: headlights far ahead
shot(PT_T.lights, PT_T.fear, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = stCam([[0, { x: 0, y: -10, z: 1.06, r: 0 }], [dur, { x: -14, y: -50, z: 1.22, r: -0.004 }]], lt, t, 0.003);
    ptPov(ctx, cam, t, { head: lerp(0.1, 0.42, u * u), headX: lerp(0, 26, smooth(clamp((u - 0.55) / 0.45))), speedo: 0.42, wheelRot: 0.02 * Math.sin(lt * 2.1), hands: { grip: lerp(0.82, 1, smooth(clamp((u - 0.5) / 0.4))) } });
}, { post: { grade: PT_GR_NIGHT, vig: 0.9, grain: 0.075, bloom: 0.14 }, name: 'B3 headlights ahead' });
// B4: his face as he understands. The light crosses it from the side; calm is gone in three beats
const PT_B4_DAD = [[0, { smile: 0.05, browUp: 0.3, open: 1.1, lookX: 0.1, lookY: 0, squint: 0.2 }],
    [0.22, { smile: 0, browUp: 0.6, browIn: 0.4, open: 1.25, wide: 0.5, squint: 0, jaw: 0.1, lookX: -0.25 }, { shape: 'snap' }],
    [0.66, { browUp: 0.85, browIn: 0.8, wide: 0.95, open: 1.34, jaw: 0.24, pallor: 0.4, pitch: -0.05, lookX: -0.35, nostril: 0.6 }, { shape: 'settle' }],
    [1.3, { jaw: 0.3, wide: 1, browIn: 0.95, pitch: -0.09, squint: 0.15, pallor: 0.6 }]];
shot(PT_T.fear, PT_T.glare, (ctx, lt, t, dur) => {
    const u = lt / dur, hk = lerp(0.3, 0.78, u * u), cam = stCam([[0, { x: 0, y: 10, z: 1.5, r: 0 }], [dur, { x: -10, y: -16, z: 1.8, r: 0.008 }]], lt, t, 0.004 + 0.01 * u);
    if (t < PT_T.brake || typeof ptCarPedal !== 'function') { ptFront(ctx, cam, t, { head: hk, headSide: -0.7, wheelRot: -0.12 * smooth(clamp((u - 0.7) / 0.3)), tremor: u }, azEx(PT_B4_DAD, lt, []), { lean: -0.03 * smooth(clamp((lt - 0.2) / 0.5)), breathK: 0.4 }); return; }
    // B5: the brake. One beat: the shoe comes down on the kick
    const bl = t - PT_T.brake, sh = shake(t, 8 * Math.exp(-bl / 0.12), 3, 34);
    layer(ctx, { x: sh.x, y: sh.y, z: 1.04 + 0.05 * Math.exp(-bl / 0.1), r: 0 }, 1, () => ptCarPedal(ctx, t, { press: backOut(clamp(bl / 0.11)), head: hk, lt: bl }));
}, { post: { grade: PT_GR_NIGHT, vig: 0.9, grain: 0.075, bloom: 0.2 }, name: 'B4 he sees it / B5 the brake' });
// B6: they are in his lane
shot(PT_T.glare, PT_T.impact, (ctx, lt, t, dur) => {
    const u = lt / dur, e = easeIn(u, 2), sh = shake(t, 10 * u, 5, 30), cam = { x: sh.x, y: -40 + sh.y, z: 1.16 + 0.2 * e, r: 0.02 * e };
    ptPov(ctx, cam, t, { head: lerp(0.5, 1, e), headX: lerp(40, 150, e), speedo: lerp(0.42, 0.2, u), wheelRot: 0.3 * easeOut(clamp(u / 0.7)), hands: { grip: 1, tremor: 0.6 } });
}, { post: { grade: PT_GR_NIGHT, vig: 0.85, grain: 0.075, bloom: 0.25 }, name: 'B6 in his lane' });
// B7: the impact. The glass takes it: cracks run out from one point on the three notes of the climb, then the frame
// is fragments (ptCarShatter) and there is no picture of the crash at all
shot(PT_T.impact, PT_T.still, (ctx, lt, t, dur) => {
    const ck = 0.18;
    if (lt < ck || typeof ptCarShatter !== 'function') { const u = clamp(lt / ck), sh = shake(t, 26 * (1 - u * 0.5), 7, 40);
        ptPov(ctx, { x: sh.x, y: -40 + sh.y, z: 1.36, r: 0.02 }, t, { head: 1, headX: 150, crack: Math.min(1, lt / ck), impact: { x: 600, y: 700 }, speedo: 0.1, wheelRot: 0.3, hands: { grip: 1, tremor: 1 } });
        flash(ctx, 0.9 * (1 - u * 0.6), '240,248,255'); return; }
    const k = clamp((lt - ck) / (dur - ck)); ptCarShatter(ctx, t, { k: 1 - Math.pow(1 - k, 2.2) });
    flash(ctx, 0.75 * Math.exp(-(lt - ck) / 0.1), '240,248,255');
}, { post: { grade: PT_GR_NIGHT, vig: 0.8, grain: 0.075, bloom: 0.3 }, name: 'B7 impact: glass' });
// B8: after. The car is still. The hazard light counts the beats; his hands will not let go of the wheel
const ptHazard = t => { const u = (t - PT_T.still) / BM.beat, f = u - Math.floor(u); return f < 0.5 ? smooth(clamp(f / 0.06)) * (1 - 0.25 * f) : Math.exp(-(f - 0.5) / 0.05); };
shot(PT_T.still, PT_T.table, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: lerp(120, 0, easeOut(u, 2)) * 0 + 0, z: lerp(1.1, 1.0, easeOut(u, 2)), r: lerp(0.012, 0, u) };
    ptPov(ctx, cam, t, { head: 0, beams: 0.25, speed: 0, speedo: 0, rpm: 0, crack: 1, impact: { x: 600, y: 700 }, hazard: ptHazard(t), wipe: 0.38, wipeDir: 1, wipeT: 99, wheelRot: 0, hands: { ang: Math.asin(PT_POVH.dx / 500), grip: 1, tremor: 1 } });
    ctx.fillStyle = `rgba(0,0,0,${0.5 * Math.exp(-lt / 0.25)})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,110,190,0.3)', vig: 0.95, grain: 0.08, bloom: 0.12 }, name: 'B8 after: hands on the wheel' });

// ============================================================================
// C · THE BODY REACTS (from bar 8, 12.174 s). Match cut: the same two hands, the same grip - on the table edge.
// ============================================================================
shot(PT_T.table, PT_T.face, (ctx, lt, t, dur) => {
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
// C2: his face in the present: he is not here. Breath short and high, sweat at the temple, the heart alone in the music
const PT_C2_DAD = [[0, { browIn: 0.9, browUp: 0.35, wide: 0.3, open: 1.12, jaw: 0.05, press: 0.5, pallor: 0.75, sweat: 0.55, lookX: -0.3, lookY: 0.45, yaw: 0.14, pitch: 0.14, roll: 0.04, nostril: 0.7, neck: 0.7 }],
    [0.5, { jaw: 0.16, press: 0, lookX: -0.42, sweat: 0.7 }], [0.87, { jaw: 0.04, press: 0.6, lookX: -0.2, lookY: 0.55, browIn: 1, neck: 0.9, pitch: 0.17 }, { shape: 'snap' }],
    [1.4, { jaw: 0.18, press: 0, sweat: 0.9, lookX: -0.36, yaw: 0.17, roll: 0.06 }], [1.96, { jaw: 0.06, press: 0.4, sweat: 1, pitch: 0.2 }]];
shot(PT_T.face, PT_T.end, (ctx, lt, t, dur) => {
    const hb = pls(BM.events.dub.map(e => e.t), t, 0.11), cam = stCam([[0, { x: 0, y: 0, z: 1.02, r: 0 }], [dur, { x: 8, y: 14, z: 1.2, r: 0.004 }]], lt, t, 0.008);
    ptPartyBg(ctx, cam, t, 'c2bg', { warm: 0.4, blur: 8, depth: 0.4 });
    ctx.fillStyle = 'rgba(6,10,18,0.4)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PT_C2_DAD, lt, [0.7]); ex.spasm = 0.16; ex.shoulders = 0.25 + 0.2 * Math.sin(lt * 9.5);
    stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.35), t, cx: 550, cy: 850, s: 1.95, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 9.5), breathK: 2.2 });
    // each heartbeat presses in on the edges of the frame
    vignette(ctx, 0.25 + 0.35 * hb, '60,0,0');
}, { post: { grade: 'rgba(120,140,180,0.22)', vig: 0.95, grain: 0.08, bloom: 0.06 }, name: 'C2 he is not here: breath, sweat, the heart' });
