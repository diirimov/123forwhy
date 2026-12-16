// ============================================================================
// PTSD V3 · 36.923 - 64.615 s · THE PRESENT: SHE REACHES HIM (music bars 21-35 of "The Haunted Dance", 130 BPM).
// He is still at the party and still not there; his daughter notices, comes round the table and stays. She does not
// fix it: they breathe together, she names the room back to him one thing at a time, their eyes meet on the ACCENT_2
// hits and the grade turns from the cold present to candle gold. A tear, a first smile, her hand in his (the friend's
// faded red wristband on his wrist: he kept it), her paper crown on his head, his other hand still trembling. She ties
// the broken balloon's red ribbon round his wrist beside the band; she takes her crown back for the candles, and his
// face, smiling at her, is frame 0 again (the film loops).
//   E1  36.923 bar 21  DEVELOP call & response: wide, the party goes on; he sits frozen at the end of the table in a cold
//                      pool of light, out of reach of the focus; Mia toots her party horn on the claps
//   E2  38.769 bar 22  his POV: the room smears and doubles with his fast breath; the aunt leans in, concerned
//   E3  40.615 bar 23  Mia: the horn's toot dies, her smile fades, she lowers it, her eyes go down to his hands
//   E4  42.462 bar 24  she gets down and walks round behind the table to him, a step on every beat (past the candles);
//                      the aunt draws the cousin aside
//   E5  44.308 bar 25  DEVELOP hook B: her small hand lands on his fist (continues the 36.0 match cut); the knuckles loosen
//   E6  46.154 bar 26  she climbs onto the chair beside him, up to his eye level; he cannot meet her eyes yet
//   E7  48.000 bar 27  her hand on her own chest: one slow breath in, out; his shoulder (foreground) follows
//   E8  49.846 bar 28  grounding: she points, the candles, her crown, the cake; his eyes follow one thing at a time
//   E9  51.692 ACCENT_2 hits 51.692 52.038 52.385 52.615 52.962: his eyes (fire in the pupils, cold, soft) - 52.385 Mia,
//                      steady - 52.615 his eyes meet hers: the fire becomes the candles, focus snaps, cold flips to gold
//   E10 53.538 bar 30  WARM: he breathes out; a tear; a small, unsure smile; she smiles back
//   E11 55.385 bar 31  their hands: his opens and holds hers; the friend's faded red wristband on his wrist
//   E12 57.231 bar 32  her crown on his head; he laughs softly; his other hand still trembles on the cloth
//   E13 59.077 bar 33  wide: the party resumes around them; he keeps holding her hand
//   E14 60.923 TAG     she ties the broken balloon's red ribbon round his wrist, beside the band
//   E15 62.769 FINAL   close on his face, wet eyes, candlelight; she lifts her crown back for the candles; he smiles down
//                      at her: the last frame flows into frame 0 (A1)
// ============================================================================
'use strict';
const PE_T = { a: PT_BAR(20), pov: PT_BAR(21), mia: PT_BAR(22), walk: PT_BAR(23), hand: PT_BAR(24), climb: PT_BAR(25), breath: PT_BAR(26),
    point: PT_BAR(27), acc: PT_BAR(28), warm: PT_BAR(29), hold: PT_BAR(30), crown: PT_BAR(31), wide: PT_BAR(32), tag: PT_BAR(33), fin: PT_BAR(34), end: 64.615 };
const PE_HITS = [51.692, 52.038, 52.385, 52.615, 52.962];
const PE_EV = k => (BM.events[k] || []).map(e => typeof e === 'number' ? e : e.t).sort((a, b) => a - b);
const PE_CLAPS = PE_EV('clap'), PE_KICKS = PE_EV('kick');
const peSt = (t, a, b) => smooth(clamp((t - a) / (b - a)));
function peEnv(d, atk = 0.02, rel = 0.25) { return d < 0 ? 0 : (1 - Math.exp(-d / atk)) * Math.exp(-d / rel); }
function pePls(list, t, rel = 0.25, atk = 0.02) { const d = since(list, t); return d > 3 ? 0 : peEnv(d, atk, rel); }
// the music's warmth across the ending: cold teal while he is away (36.9) -> candle gold from the ACCENT_2 hits (53.5)
function peWarm(t) { if (t < PE_HITS[0]) return 0.12 + 0.2 * peSt(t, PE_T.a, PE_T.acc); return lerp(0.32, 1, peSt(t, PE_HITS[3] - 0.05, PE_HITS[4] + 0.15)); }
function peGrade(t, a = 0.26) { const w = peWarm(t); return `rgba(${Math.round(lerp(118, 255, w))},${Math.round(lerp(142, 166, w))},${Math.round(lerp(184, 82, w))},${a})`; }
// a figure under the camera (stCU, but returning the rig's result so props can be placed on it)
function peFig(ctx, cam, o, depth = 1) { const f = Object.assign({}, o); f.y = o.cy + 300 * o.s; f.x = o.cx; let res; layer(ctx, cam, depth, () => { res = stFig(ctx, f); }); res.f = f; return res; }
// a point in figure units (torso space: 0,0 = the sternal notch) -> world
function pePt(res, px, py) { return st2Pt(res.f, px, py); }
function peEx(keys, lt, blinks = [], o = {}) { const e = azWithBlink(azAct(keys, lt, o), lt, blinks); if (e.blink === undefined) e.blink = 0; return e; }
const PE_MIA = Object.assign({}, PT_MIA);                       // with her crown
const PE_MIA0 = Object.assign({}, PT_MIA, { crown: false });     // the crown is in her hands / on his head
const PE_DADC = Object.assign({}, PT_DAD, { peCrown: true });    // Dad wearing her paper crown
// her crown on HIS head: the hair is wrapped (only for figures with P.peCrown); a child's crown, perched a little
// crooked on top of the messy hair
{
    const prevHair = ttHair;
    ttHair = function (ctx, P, e, Lt, t, fx) {
        prevHair(ctx, P, e, Lt, t, fx);
        if (!P.peCrown) return;
        ctx.save(); ctx.translate(fx(-6) + 6 + (P.peCrownDx || 0), -175 + (P.peCrownDy || 0)); ctx.rotate(0.1 + (P.peCrownRot || 0)); ctx.scale(1.08, 1.08); ctx.translate(-8, 262 - 40);
        ptCrown(ctx, Object.assign({}, P, { hair: 'ptTails' }), Lt, t, () => 0); ctx.restore();
    };
}
// the paper crown alone, at a world point (x, y = the middle of its base band), for when it travels between heads
function peCrownAt(ctx, x, y, s, rot, Lt, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-8, 262 - 6); ptCrown(ctx, PT_MIA, Lt, t, () => 0); ctx.restore(); }

// ---------------------------------------------------------------- the party horn (a paper blower: mouthpiece, a coiled tube that
// unrolls when she blows, a little feather tuft at its tip). ext 0..1 = how far it is unrolled; (x, y) the mouthpiece
// tip, ang the direction it unrolls, s scale
function peHorn(ctx, x, y, s, ang, ext, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const c1 = o.c1 || '#2f9a94', c2 = o.c2 || '#f2c53c', L = 230 * ext, w = 20, droop = (o.droop || 0);
    // mouthpiece
    ctx.fillStyle = '#e8dcc6'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-6, -9, 40, 18, 6); ctx.fill(); ctx.stroke();
    // the straight unrolled part (it sags when she stops blowing) then the coil of what is still rolled up
    const pts = []; const N = 16; for (let i = 0; i <= N; i++) { const u = i / N; pts.push([34 + u * L, droop * 60 * u * u + 3 * Math.sin(u * 9 + t * 30) * ext * (1 - droop)]); }
    const coilR = lerp(34, 8, ext) , end = pts[N];
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = w + 6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = c1; ctx.lineWidth = w; ctx.stroke();
    // diagonal stripes on the tube
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineWidth = w; ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.stroke();
    for (let i = 1; i < N; i += 2) { const p = pts[i]; ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p[0] - 5, p[1] - w * 0.42); ctx.lineTo(p[0] + 5, p[1] + w * 0.42); ctx.stroke(); }
    ctx.restore();
    // the coil at the end
    ctx.save(); ctx.translate(end[0], end[1] - coilR * 0.2); const turns = 1.6 * (1 - ext) + 0.25;
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = w * 0.9 + 5; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * turns * TAU, r = coilR * (1 - 0.5 * k / 40); const px = Math.sin(a) * r, py = -(1 - Math.cos(a)) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.strokeStyle = c1; ctx.lineWidth = w * 0.9; ctx.stroke(); ctx.strokeStyle = col(c2, 0.9); ctx.lineWidth = 4; ctx.setLineDash([6, 9]); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // the tuft
    if (ext > 0.5) { ctx.save(); ctx.translate(end[0] + 6, end[1]); for (let k = -2; k <= 2; k++) { ctx.strokeStyle = k % 2 ? c2 : '#f08a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, k * 6, 22 + Math.sin(t * 40 + k) * 3, k * 11); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
}
// the horn's unroll: a quick puff on her toots, then the paper coils back
function peHornExt(t, toots, len = 0.34) { let e = 0; for (const t0 of toots) { const d = t - t0; if (d < 0 || d > len + 0.5) continue; e = Math.max(e, d < 0.07 ? easeOut(d / 0.07, 2) : d < len ? 1 - 0.08 * Math.sin((d - 0.07) * 30) * Math.exp(-(d - 0.07) / 0.1) : Math.exp(-(d - len) / 0.07)); } return clamp(e); }
// a cold pool of light on him: the colour drains out of one circle of the frame and a pale blue top light falls on it
function peColdPool(ctx, x, y, r, k) {
    if (k <= 0.01) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = rg(ctx, x, y, r * 0.2, r, [[0, `rgba(128,128,128,${0.42 * k})`], [1, 'rgba(128,128,128,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, x, y, r * 0.15, r, [[0, `rgba(168,190,226,${0.4 * k})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y - r * 0.55, 0, r * 0.9, [[0, `rgba(120,150,200,${0.22 * k})`], [1, 'rgba(120,150,200,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// a point of the face (face units: the mouth is (fx(46), 122), the eyes (+-64 + fx(38), -2)) -> torso units of the figure
function peFacePt(res, P, ex, x, y) {
    const yaw = clamp(ex.yaw || 0, -0.5, 0.5); let X = x, Y = y - (ex.pitch || 0) * 6 + (ex.bob || 0) * 14;
    if (P.headSY) { Y = 190 + (P.headDY || 0) + (Y - 190) * P.headSY; X *= P.headSX || 1; }
    const r = ex.roll || 0, c = Math.cos(r), s_ = Math.sin(r); return [res.hx + X * c - Y * s_, res.hy + X * s_ + Y * c];
}
function peMouth(res, P, ex) { const yaw = clamp(ex.yaw || 0, -0.5, 0.5); return peFacePt(res, P, ex, yaw * 138, 128); }
// Mia with her party horn in her lips (hands free: she claps with the guests); the horn unrolls toward screen right
function peMiaHorn(ctx, cam, o, ext, t, droop = 0) {
    const P = o.P || PE_MIA, res = peFig(ctx, cam, o), m = peMouth(res, P, o.ex);
    layer(ctx, cam, 1, () => { const F = res.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
        peHorn(ctx, m[0] - 4, m[1], o.hornS ?? 0.85, 0.12 + (o.hornAng || 0) + 0.6 * droop, ext, t, { droop }); ctx.restore(); });
    return res;
}

// ---------------------------------------------------------------- R2 helpers
// a world point -> torso units of a figure placed with (cx, cy, s) (lean ignored: these figures barely lean)
function peToTorso(cx, cy, s, X, Y) { return [(X - cx) / s, (Y - (cy + 300 * s)) / s]; }
// Mia just out of frame left (standing on her chair): only her arm reaches in; hand at the world point (X, Y)
function peMiaReach(ctx, cam, t, o) {
    const cx = o.cx, cy = o.cy, s = o.s, h = peToTorso(cx, cy, s, o.X, o.Y), sh = [110, 80];
    const el = o.elbow || [lerp(sh[0], h[0], 0.5) - 20, Math.max(sh[1], h[1]) + 70 + 40 * (o.droop || 0)];
    const arm = Object.assign({ hand: h, elbow: el, curl: [0.12, 0.12, 0.15, 0.18], tcurl: 0.2, tang: 0.3, spread: -0.3 }, o.arm || {});
    return peFig(ctx, cam, { P: o.P || PE_MIA, ex: o.ex || {}, Lt: o.Lt || PT_LT.partyR, t, cx, cy, s, twist: 0.4, lean: 0.02, breathK: 1, armL: null, armR: arm });
}
// two-bone arm: the elbow for shoulder S and hand Hd (torso units), bent outward (toward -x, away from the face)
function peIk(S, Hd, l1, l2) {
    let dx = Hd[0] - S[0], dy = Hd[1] - S[1], d = Math.hypot(dx, dy); const m = l1 + l2 - 1; if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx), e1 = [S[0] + l1 * Math.cos(b + a), S[1] + l1 * Math.sin(b + a)], e2 = [S[0] + l1 * Math.cos(b - a), S[1] + l1 * Math.sin(b - a)];
    return e1[0] < e2[0] ? e1 : e2;
}
// his left hand clenched on the tablecloth in the wide shots (pass 'arms' after the table): picks up the 36.9 handover fist
function peDadTableArm(cx, cy, s, X, Y, t, k = 1) {
    const h = peToTorso(cx, cy, s, X, Y), e = peToTorso(cx, cy, s, X + 118, Y + 14);
    return { hand: h, elbow: e, ang: Math.PI * 0.97, curl: [1.45, 1.5, 1.5, 1.45], tcurl: 1.15, tang: 0.75, spread: -0.35, tremor: 0.8 * k };
}
// ============================================================================ E1: wide, the party goes on; he is frozen
const PE_E1_DAD = [[0, { smile: 0, cheek: 0, browIn: 0.72, browUp: 0.32, press: 0.5, jaw: 0.02, open: 1.06, wide: 0.12, pupil: 0.55, lookX: -0.08, lookY: 0.5, yaw: -0.12, pitch: 0.14, roll: 0.02, pallor: 0.36, sweat: 0.45, neck: 0.6, shoulders: 0.7, blink: 0 }],
    [1.2, { press: 0.65, pitch: 0.16, lookY: 0.52 }, { shape: 'slow' }]];
const PE_E1_MIA = [[0, { smile: 0.85, cheek: 0.7, squint: 0.45, browUp: 0.6, jaw: 0, press: 0.25, lookX: 0.15, lookY: -0.1, yaw: 0.22, roll: 0.06, pitch: -0.04 }],
    [0.9, { smile: 0.9, cheek: 0.8, squint: 0.6, roll: 0.1, yaw: 0.18 }, { shape: 'settle' }], [1.6, { lookX: 0.4, yaw: 0.26 }]];
const PE_E1_TOOTS = [PE_CLAPS.find(c => c > PE_T.a + 0.2), PE_CLAPS.find(c => c > PE_T.a + 1.2)].filter(Boolean);
function peE1Scene(ctx, t, lt, dur, o = {}) {
    const cam = o.cam, room = { warm: o.warm ?? 0.85, popT: 0, lit: 7, t, guests: o.guests ?? true };
    soft(ctx, 'pe1bg', 3, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, room)));
    // Mia, a little soft: the horn on the claps
    const hk = peHornExt(t, o.toots || []), mex = peEx(o.miaEx, lt, []);
    soft(ctx, 'pe1mia', 2, x => peMiaHorn(x, cam, { P: PE_MIA, ex: mex, Lt: PT_LT.partyR, t, cx: o.mx ?? 236, cy: o.my ?? 880, s: 0.6, twist: 0.3, lean: 0.02 + 0.02 * hk, breathK: 1, armL: null, armR: null }, hk, t, 1 - hk));
    // him: frozen at the end of the table (sharp: the only thing in focus)
    const ex = peEx(PE_E1_DAD, lt, [], { sac: 0.25 }); ex.spasm = 0.05;
    const br = 0.5 + 0.12 * Math.sin(lt * 13) * (1 - peSt(lt, 0.8, 1.1)) ;
    const dadO = { P: PT_DAD, ex, Lt: ptLt(PT_LT.party, PT_LT.numb, 0.75), t, cx: o.dx ?? 826, cy: o.dy ?? 815, s: 0.76, twist: -0.3, lean: -0.03, armR: null, breath: br, breathK: 1, shrugL: 0.22, shrugR: 0.2 };
    dadO.armL = peDadTableArm(dadO.cx, dadO.cy, dadO.s, 672, 1196, t);
    peFig(ctx, cam, Object.assign({ pass: 'body' }, dadO));
    soft(ctx, 'pe1tab', 2, x => layer(x, cam, 1, () => ptTable(x, t, room)));
    peFig(ctx, cam, Object.assign({ pass: 'arms' }, dadO));
    ptConfetti(ctx, t, { warm: room.warm, n: 18, a: 0.8 });
    bd2Light(ctx, '#3a302c', ptRoomLights(cam, room));
    const P = bd2Scr(cam, 1, o.dx ?? 826, (o.dy ?? 815) + 60); peColdPool(ctx, P[0], P[1], 430 * cam.z, o.cold ?? 1);
    soft(ctx, 'pe1fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
}
shot(PE_T.a, PE_T.pov, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -10, y: -80, z: 1.28, r: 0 }], [dur, { x: 60, y: -84, z: 1.36, r: 0.004 }]], lt, t, 0.003);
    peE1Scene(ctx, t, lt, dur, { cam, miaEx: PE_E1_MIA, toots: PE_E1_TOOTS });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.075, bloom: 0.08 }, name: 'E1 wide: the party goes on, he is frozen' });

// ============================================================================ E2: his POV. The room will not hold still; the aunt leans in
const PE_E2_MIA = [[0, { smile: 0.9, cheek: 0.75, squint: 0.5, browUp: 0.55, press: 0.25, lookX: 0.0, lookY: 0.05, yaw: 0.05, roll: 0.06 }], [1.1, { roll: -0.04, yaw: -0.05, squint: 0.4 }, { shape: 'settle' }]];
const PE_E2_AUNT = [[0, { smile: 0.3, cheek: 0.2, browUp: 0.4, lookX: -0.45, lookY: 0.25, yaw: -0.3, pitch: 0.05, roll: -0.06 }],
    [0.55, { smile: 0.05, cheek: 0, browUp: 0.85, browIn: 0.6, jaw: 0.1, lookX: -0.5, lookY: 0.32, yaw: -0.34, roll: -0.1, pitch: 0.08 }, { shape: 'settle' }],
    [1.25, { jaw: 0.2, browIn: 0.7 }], [1.45, { jaw: 0.05 }], [1.6, { jaw: 0.16 }]];
shot(PE_T.pov, PE_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, br = Math.sin(TAU * 2.4 * lt + 2 * fbm(t * 0.8, 61)), heave = 0.5 + 0.5 * br;   // fast shallow breaths: the view rises and falls
    const cam = { x: -20 + 26 * noise1(t * 1.4, 41), y: -50 - 16 * heave, z: 1.16 + 0.02 * heave + 0.04 * u, r: 0.012 * noise1(t * 1.1, 47) };
    const SB = pooled('pe2pov', W, H), sx = SB.getContext('2d'), room = { warm: 0.6, popT: 0, lit: 7, t, cakeX: 640, guests: [0, 1, 3] };
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H);
    layer(sx, cam, 0.6, () => ptRoomBack(sx, t, room));
    const hk = peHornExt(t, PE_CLAPS.filter(c => c > PE_T.pov && c < PE_T.mia - 0.3));
    peMiaHorn(sx, cam, { P: PE_MIA, ex: peEx(PE_E2_MIA, lt, []), Lt: PT_LT.party, t, cx: 440, cy: 800, s: 0.7, twist: 0.05, lean: 0.01, armL: null, armR: null, breathK: 1, hornAng: -0.25 }, hk, t, 1 - hk);
    layer(sx, cam, 1, () => ptTable(sx, t, room));
    bd2Light(sx, col(mix('#262a36', '#3a2a26', 0.6)), ptRoomLights(cam, room));
    // the eyes cannot hold it: each breath smears the frame sideways and splits it in two; the lights flare
    const swim = 0.5 + 0.5 * Math.sin(lt * 6.3 - 0.8), blurPx = 1 + 3.5 * swim, split = 10 + 26 * swim;
    ctx.save(); ctx.filter = `blur(${blurPx.toFixed(1)}px)`; ctx.drawImage(SB, -split * 0.4, 0);
    ctx.globalAlpha = 0.22; for (const k of [1, 2]) ctx.drawImage(SB, k * split * 0.5, -k * 2);   // the smear
    ctx.globalAlpha = 0.38; ctx.drawImage(SB, split * 0.7, -split * 0.12); ctx.restore();
    for (const dx of [-0.4, 0.7]) for (let k = 0; k < 7; k++) { const p = bd2Scr(cam, 1, 640 + (k - 3) * 34, 1000 - 6 * Math.abs(k - 3)); glow(ctx, p[0] + dx * split, p[1], (70 + 50 * swim) * (1 + 0.3 * heave), '#ffc070', dx < 0 ? 0.12 : 0.08); }
    { const p = bd2Scr(cam, 0.6, PT_ROOM_LAMP.x, PT_ROOM_LAMP.y); glow(ctx, p[0], p[1], 260 + 120 * swim, '#ffb468', 0.18); glow(ctx, p[0] + split, p[1], 200, '#ffb468', 0.1); }
    // the aunt leans in from the right, close and out of focus: concerned, a hand toward him (fingers together)
    const lean = easeOut(peSt(lt, 0.25, 1.15), 2), aex = peEx(PE_E2_AUNT, lt, [1.05]);
    soft(ctx, 'pe2aunt', 4, x => peFig(x, { x: 0, y: 0, z: 1, r: 0 }, { P: ptRoomCast().woman, ex: aex, Lt: PT_LT.partyR, t, cx: lerp(1290, 930, lean), cy: lerp(820, 760, lean), s: 1.05, twist: -0.42, lean: -0.1 * lean, breathK: 1,
        armL: null, armR: null }));
    vignette(ctx, 0.3 + 0.2 * heave, '8,6,16');
    ctx.fillStyle = `rgba(10,14,26,${0.03 + 0.05 * heave})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: t => peGrade(t, 0.28), vig: 0.95, grain: 0.085, bloom: 0.16 }, name: 'E2 his POV: the room smears with his breath; the aunt leans in' });

// ============================================================================ E3: Mia notices
const PE_E3_MIA = [[0, { smile: 0.88, cheek: 0.72, squint: 0.42, browUp: 0.55, press: 0.25, lookX: 0.1, lookY: 0.0, yaw: 0.12, roll: 0.05, pitch: -0.02 }],
    [0.32, { lookX: 0.55, lookY: 0.08, yaw: 0.22, squint: 0.15, smile: 0.72, cheek: 0.5 }, { shape: 'snap' }],
    [0.62, { smile: 0.22, cheek: 0.08, squint: 0, browUp: 0.85, browIn: 0.35, wide: 0.15, roll: 0.02 }],
    [0.95, { smile: 0, cheek: 0, lookX: 0.48, lookY: 0.55, yaw: 0.26, pitch: 0.12, roll: -0.02, browUp: 0.95, browIn: 0.6, wide: 0.05, press: 0.15, jaw: 0.04 }, { shape: 'settle' }],
    [1.5, { press: 0.42, jaw: 0, browIn: 0.7, pitch: 0.14 }, { shape: 'slow' }]];
shot(PE_T.mia, PE_T.walk, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.04, r: 0.004 }], [dur, { x: 14, y: 20, z: 1.1, r: 0 }]], lt, t, 0.003);
    pv3PartyBg(ctx, cam, t, 'pe3bg', { warm: 0.72, blur: 7, depth: 0.4, dx: -160, dy: 40, sc: 1.45, room: { guests: [0, 2] } });
    const ex = peEx(PE_E3_MIA, lt, [1.32]);
    // the toot on the downbeat, then no second toot: the paper sags in her lips and she takes it out and lowers it
    const ext = peHornExt(t, [PE_T.mia + 0.02], 0.3), take = peSt(lt, 0.78, 1.18), down = peSt(lt, 1.05, 1.6);
    const res = peFig(ctx, cam, { P: PE_MIA, ex, Lt: ptLt(PT_LT.partyR, PT_LT.numb, 0.2), t, cx: 500, cy: 770, s: 1.3, twist: 0.2, lean: 0.01 - 0.02 * down, breathK: 1, armL: null, armR: null });
    const m = peMouth(res, PE_MIA, ex);
    layer(ctx, cam, 1, () => { const F = res.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
        // the horn: in her lips, then in her hand going down out of frame
        // she lets it go: it slips from her lips and drops to the table (out of frame)
        const fall = clamp((lt - 1.12) / 0.32), hx = m[0] - 4 + 40 * fall, hy = m[1] + 900 * fall * fall, dr = clamp(1 - ext + 0.2);
        if (fall < 1) peHorn(ctx, hx, hy, 0.85, 0.15 + 0.6 * dr + 0.9 * fall, ext, t, { droop: dr });
        const arm = { hand: [lerp(lerp(190, hx + 34, take), 250, down), lerp(lerp(700, hy + 40, take), 790, down)], elbow: [lerp(205, 190, take), lerp(430, 260, take)], ang: lerp(-0.6, -1.25, take) + 1.2 * down, curl: [0.75, 0.8, 0.85, 0.85], tcurl: 0.55, tang: 0.65, bend: -0.6 };
        if (false) { st2Arm(ctx, PE_MIA, res.G, 1, arm, ptLt(PT_LT.partyR, PT_LT.numb, 0.2), t); st2Delt(ctx, PE_MIA, res.G, 1, arm, PT_LT.partyR); }
        ctx.restore(); });
    // candle light from the cake below right, flickering on her
    glow(ctx, 900, 1500, 700, '#ffb060', 0.18 * bd2Flick(t, 3, 1));
    soft(ctx, 'pe3fg', 5, x => layer(x, cam, 1.5, () => ptCake(x, 860, 1820, 1.4, t, { lit: 7, warm: 0.8 })));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E3 Mia notices: the toot dies, she looks at his hands' });

// ============================================================================ E4: she walks round behind the table to him, a step on every beat
const PE_E4_MIA = [[0, { smile: 0, browUp: 0.85, browIn: 0.55, press: 0.3, lookX: 0.5, lookY: 0.2, yaw: 0.3, pitch: 0.06, roll: 0.02 }],
    [0.9, { press: 0.45, browIn: 0.65, lookY: 0.25, yaw: 0.32 }], [1.5, { lookX: 0.4, lookY: 0.35, pitch: 0.1, press: 0.35 }, { shape: 'settle' }]];
const PE_E4_STEPS = [0, 1, 2, 3].map(k => PE_T.walk + k * BM.beat);
function peWalkX(lt, dur) { const n = 4, b = BM.beat; let x = 0; for (let k = 0; k < n; k++) x += smooth(clamp((lt - k * b + 0.08) / (b * 0.9))); return x / n; }
shot(PE_T.walk, PE_T.hand, (ctx, lt, t, dur) => {
    const wx = peWalkX(lt, dur), mx = lerp(240, 570, wx), stepPh = ((lt + 0.08) / BM.beat) % 1, bob = lt < BM.beat * 4 - 0.1 ? Math.abs(Math.sin(Math.PI * stepPh)) : 0;
    const cam = { x: lerp(-60, 120, smooth(clamp(lt / dur))), y: -40, z: 1.42, r: 0 };
    const room = { warm: 0.66, popT: 0, lit: 7, t, guests: [0, 1] };
    soft(ctx, 'pe4bg', 3, x => { layer(x, cam, 0.6, () => { ptRoomBack(x, t, room);
        // the aunt steps back and draws the cousin aside to let her pass
        const part = peSt(lt, 0.4, 1.4); x.save(); x.translate(60 * part, -6 * part); ptRoomGuests(x, t, [2]); x.restore(); x.save(); x.translate(90 * part, 4 * part); ptRoomGuests(x, t, [3]); x.restore(); }); });
    // her horn, left on the table where she sat
    const ex = peEx(PE_E4_MIA, lt, [0.62]);
    const sw = Math.sin(TAU * ((lt + 0.08) / (2 * BM.beat))), arm = sd => ({ hand: [sd * 170 + 50 * sw * sd, 560], ang: Math.PI / 2 - sd * 0.1 + 0.2 * sw, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.5 });
    const Lk = 0.9 + 0.08 * Math.exp(-Math.pow((mx - 540) / 90, 2));
    peFig(ctx, cam, { P: PE_MIA, ex, Lt: Object.assign({}, PT_LT.partyR, { k: Lk }), t, cx: mx, cy: 790 + 14 * bob, s: 0.6, twist: 0.42, lean: 0.06 - 0.02 * bob, breathK: 1, armL: arm(-1), armR: arm(1), head: { dy: 4 * bob } });
    // him, at the end of the table, still not here
    const dadO = { P: PT_DAD, ex: peEx(PE_E1_DAD, 1.6 + lt, [], { sac: 0.2 }), Lt: ptLt(PT_LT.party, PT_LT.numb, 0.7), t, cx: 826, cy: 815, s: 0.76, twist: -0.3, lean: -0.03, armR: null, breath: 0.5 + 0.1 * Math.sin(lt * 12), breathK: 1, shrugL: 0.22, shrugR: 0.2 };
    dadO.armL = peDadTableArm(826, 815, 0.76, 672, 1196, t);
    peFig(ctx, cam, Object.assign({ pass: 'body' }, dadO));
    layer(ctx, cam, 1, () => { ptTable(ctx, t, room); peHorn(ctx, 196, 1240, 0.55, 0.3, 0, t, { droop: 1 }); });
    peFig(ctx, cam, Object.assign({ pass: 'arms' }, dadO));
    bd2Light(ctx, '#3a302c', ptRoomLights(cam, room).map(L => L.name === 'candles' ? Object.assign({}, L, { k: L.k * 0.5, bloom: (L.bloom || 0) * 0.6 }) : L));
    const P = bd2Scr(cam, 1, 826, 875); peColdPool(ctx, P[0], P[1], 380 * cam.z, 0.8);
    soft(ctx, 'pe4fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.075, bloom: 0.1 }, name: 'E4 she walks round to him' });

// ============================================================================ THE HANDS (3D, pv3_hands.js): his fist, her small hand, his wrist
// a child's hand: the same posed 3D hand, the whole of it (positions and every radius) scaled about its wrist
function peKidView(V, W0, sc) { return Object.assign({}, V, { P: q => { const r = V.P([W0[0] + (q[0] - W0[0]) * sc, W0[1] + (q[1] - W0[1]) * sc, W0[2] + (q[2] - W0[2]) * sc]); r[3] *= sc; return r; } }); }
// Mia's hand: palm down, fingers toward -x (toward his fist), wrist at W0; flex = how much the fingers curl over what
// they rest on; o.elbow world point for the forearm; her yellow sleeve at the wrist
const PE_KID_SC = 0.64;
function peMiaHand(ctx, V, W0, o = {}) {
    const SC = o.sc ?? PE_KID_SC, KV = peKidView(V, W0, SC), f = o.flex ?? 0.3, sp = o.spread ?? -0.15;
    const H = pwH3Pose({ flex: [[0.18 + f * 0.5, 0.25 + f * 0.6, 0.15 + f * 0.3], [0.2 + f * 0.5, 0.28 + f * 0.6, 0.16 + f * 0.3], [0.22 + f * 0.5, 0.3 + f * 0.6, 0.18 + f * 0.3], [0.26 + f * 0.5, 0.34 + f * 0.6, 0.2 + f * 0.3]], spread: sp, th: { abd: 0.4, flex: [0.12, 0.22, 0.18], palm: 0.35 } });
    const PL = pwH3Place(KV, { at: W0, base: PW_H3_DOWN, yaw: Math.PI + (o.yaw || 0), ext: o.ext ?? -0.15, roll: o.roll || 0, dev: o.dev || 0, mirror: o.mirror });
    const E = o.elbow || h3.add(W0, [26, 4, -2]);
    // the forearm runs out of the hand's own (scaled) space: give pv3HandDraw an elbow inside the scaled frame
    const Ek = h3.add(W0, h3.sub(E, W0), 1 / SC);
    if (o.shadow !== false) pwH3Shadow(ctx, V, pwH3Caps({ m: p => { const q = PL.m(p); return [W0[0] + (q[0] - W0[0]) * SC, W0[1] + (q[1] - W0[1]) * SC, W0[2] + (q[2] - W0[2]) * SC]; } }, H), { k: o.shadowK ?? 0.6, lx: 0.5, lz: -0.6, gy: o.gy || 0 });
    pv3HandDraw(ctx, KV, { H, PL }, { skin: o.skin || PT_SKIN_KID, forearm: { elbow: Ek, len: 0.4, r0: o.fr0 ?? 2.6, r1: o.fr1 ?? 3.0 }, rim: o.rim || '#ffd6a8' });
    // the yellow sleeve over the forearm
    const w0 = PL.m([-0.4, 0, -0.1]), Wr = KV.P(w0), Ep = KV.P(h3.lerp(w0, Ek, 1.0)), Cs = KV.P(h3.lerp(w0, Ek, o.cuffAt ?? 0.22));
    pwSleeve(ctx, o.sleeve || PT_MIA.sleeve, Cs[0], Cs[1], (o.sr0 ?? 3.3) * Cs[3], Ep[0], Ep[1], (o.sr1 ?? 3.9) * Ep[3], -1, { cuff: true, seed: 41, dust: 0 });
    return { H, PL, V: KV };
}
// the faded red wristband on HIS wrist (he kept it): just out of the cuff, above the heel of the hand
function peDadBand(ctx, V, Sd, t, o = {}) {
    const E = o.elbow || PW_R3_TUNE.eS || [-44, 6, 14], w0 = Sd.PL.m([-0.2, 0, 0.1]), Wr = V.P(w0), Ep = V.P(E), a = Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]);
    const bx = lerp(Wr[0], Ep[0], o.at ?? 0.06), by = lerp(Wr[1], Ep[1], o.at ?? 0.06);
    pwWristband(ctx, bx, by, (o.w ?? 5.8) * Wr[3], a, { t, dust: 0.35, knot: o.knot ?? 0.5, len: 0.45 });
    return [bx, by, a, Wr[3]];
}
// his hand on the cloth (C1's hand): claw 1 = the fist in the cloth, 0 = flat and open
function peDadFist(V, t, claw, tremor) { const F = pwR3Friend(V, t, {}); return { F, Sd: pwR3Soldier(V, t, { goal: F.tip, u: 1, tremor, claw, gap0: 3.2, gap: 3.2 + 2 * claw }) }; }
function peDadHand(ctx, V, Sd, t, k, sk) {
    pv3R3Soldier(ctx, V, Sd, t, { skin: PT_SKIN, sleeve: PT_DAD.sleeve, dust: 0, tendons: k, shadowK: sk ?? lerp(0.8, 0.45, k), vein: 0.6 });
    return peDadBand(ctx, V, Sd, t);
}

// ============================================================================ E5: her small hand lands on his fist (continues 36.0)
shot(PE_T.hand, PE_T.climb, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = lerp(0.38, 0.5, u), cam = stCam([[0, { x: -330, y: -60, z: 1.22, r: 0 }], [dur, { x: -340, y: -70, z: 1.32, r: 0 }]], lt, t, 0.003);
    pv3PartyBg(ctx, cam, t, 'pe5bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const land = easeOut(peSt(lt, 0.0, 0.42), 2), settle = peSt(lt, 0.4, 0.7);
    // his knuckles loosen slowly after she lands (one finger at a time is the rig's own lag); the tremor quietens a little
    const loose = peSt(lt, 0.55, dur - 0.1), claw = lerp(1, 0.42, loose), trem = (0.9 - 0.35 * loose) * (0.5 + 1.2 * pv3hTrem(t));
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam()), { Sd } = peDadFist(V, t, claw, trem);
        // the broken balloon lies a little way off now
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        peDadHand(ctx, V, Sd, t, lerp(1, 0.3, loose));
        pv3ClothBunch(ctx, V, Sd, { k: lerp(1, 0.25, loose), warm });
        // her hand: from where the friend's hand lay, down onto the back of his fist
        const K = Sd.PL.m([6.2, 0, 2.4]), top = h3.add(K, [6.2, 1.2 + 2.2 * (1 - land), 0.6]), from = [24, 7.5, -8];
        const W0 = h3.lerp(from, top, land);
        // a soft shadow of her hand on his
        if (land > 0.3) { const q = V.P(h3.add(K, [1, 0.3, 0.6])); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, q[0] + 10, q[1] + 6, 0, 3.4 * q[3], [[0, `rgba(90,50,40,${0.45 * land})`], [1, 'rgba(90,50,40,0)']]); ctx.fillRect(q[0] - 5 * q[3], q[1] - 5 * q[3], 10 * q[3], 10 * q[3]); ctx.restore(); }
        peMiaHand(ctx, V, W0, { flex: lerp(0.05, 0.42, settle) + 0.04 * Math.sin(lt * 3), ext: lerp(0.1, -0.35, settle), yaw: -0.1, roll: 0.05, elbow: h3.add(W0, [44, 16, -12]), shadow: false });
    });
    bd2Light(ctx, ttHex(mix('#8a96b0', '#c8a888', warm)), [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.6 * warm * bd2Flick(t, 5, 0.7) }, { x: 760, y: 980, r: 700, c: '#ffd8b0', k: 0.25 * land }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.95, grain: 0.075, bloom: 0.08 }, name: 'E5 her small hand lands on his fist' });

// ============================================================================ E6: she climbs onto the chair beside him; he cannot meet her eyes
const PE_E6_DAD = [[0, { browIn: 0.75, browUp: 0.35, press: 0.5, lookX: 0.25, lookY: 0.5, yaw: -0.15, pitch: 0.14, pallor: 0.3, sweat: 0.4, neck: 0.5, open: 1.04 }],
    [0.95, { lookX: -0.35, lookY: 0.12, yaw: -0.22, browUp: 0.55 }, { shape: 'snap' }], [1.25, { lookX: 0.3, lookY: 0.55, yaw: -0.08, pitch: 0.18, press: 0.7, browIn: 0.9 }, { shape: 'settle' }],
    [1.55, { jaw: 0.06, press: 0.4 }], [1.7, { jaw: 0, press: 0.65 }]];
const PE_E6_MIA = [[0, { browUp: 0.8, browIn: 0.5, press: 0.35, lookX: 0.45, lookY: -0.45, yaw: 0.28, pitch: -0.12 }],
    [0.5, { press: 0.6, browIn: 0.7, lookY: -0.3, roll: -0.08 }, { shape: 'snap' }], [0.95, { roll: 0.05, lookY: -0.1, pitch: -0.04 }, { shape: 'snap' }],
    [1.3, { lookX: 0.5, lookY: 0.0, yaw: 0.3, roll: 0.08, browUp: 0.9, browIn: 0.55, press: 0.3, pitch: 0.02 }, { shape: 'settle' }]];
function peChairBack(ctx, x, y, s) {   // a wooden dining chair seen from the front: two posts, a curved top rail, three spindles
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const wood = (x0, y0, w, h, r = 8) => { ctx.fillStyle = '#2a170c'; ctx.beginPath(); ctx.roundRect(x0 - 3, y0 - 3, w + 6, h + 6, r); ctx.fill(); ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, [[0, '#5a3418'], [0.4, '#9a6234'], [1, '#4a2a12']]); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, r); ctx.fill(); };
    for (const sx of [-130, 112]) wood(sx, -40, 22, 560);
    for (const sx of [-60, -6, 48]) wood(sx, 30, 14, 400, 6);
    ctx.fillStyle = '#2a170c'; ctx.beginPath(); ctx.moveTo(-150, -50); ctx.quadraticCurveTo(0, -96, 150, -50); ctx.lineTo(150, 30); ctx.quadraticCurveTo(0, -10, -150, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -90, 0, 30, [[0, '#b8784a'], [0.5, '#8a5228'], [1, '#4a2812']]); ctx.beginPath(); ctx.moveTo(-145, -44); ctx.quadraticCurveTo(0, -88, 145, -44); ctx.lineTo(145, 24); ctx.quadraticCurveTo(0, -16, -145, 24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,160,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-140, -42); ctx.quadraticCurveTo(0, -84, 140, -42); ctx.stroke();
    ctx.restore();
}
shot(PE_T.climb, PE_T.breath, (ctx, lt, t, dur) => {
    const b = BM.beat, cam = stCam([[0, { x: -20, y: 30, z: 1.0, r: 0 }], [dur, { x: -40, y: -10, z: 1.06, r: 0 }]], lt, t, 0.003), warm = 0.55;
    pv3PartyBg(ctx, cam, t, 'pe6bg', { warm, blur: 7, depth: 0.4, dx: 100, dy: 60, sc: 1.4, room: { guests: [0, 1, 2, 3] } });
    // up in two pushes, on beats 2 and 3, each with a wobble; then kneeling on the seat at his eye level
    const r1 = backOut(peSt(lt, b * 0.95, b * 1.55)), r2 = backOut(peSt(lt, b * 1.95, b * 2.6)), rise = 0.45 * r1 + 0.55 * r2;
    const wob = Math.sin((lt - b) * 11) * Math.exp(-Math.max(0, lt - b) * 3) * peSt(lt, b, b * 1.2) * 0.04;
    const my = lerp(1110, 790, rise), dad = { P: PT_DAD, ex: peEx(PE_E6_DAD, lt, [0.7]), Lt: ptLt(PT_LT.party, PT_LT.numb, 0.5), t, cx: 720, cy: 760, s: 1.0, twist: -0.36, lean: -0.02, breath: 0.5 + 0.12 * Math.sin(lt * 9), breathK: 1, armL: null, armR: null, shrugL: 0.16, shrugR: 0.14 };
    layer(ctx, cam, 0.9, () => peChairBack(ctx, 250, lerp(1000, 940, rise), 1.05));
    const D = peFig(ctx, cam, dad);
    // her near hand holds his sleeve for balance
    const grip = pePt(D, -235, 250), mf = { P: PE_MIA, ex: peEx(PE_E6_MIA, lt, [1.55]), Lt: Object.assign({}, PT_LT.partyR, { k: 0.98 }), t, cx: 330, cy: my, s: 0.95, twist: 0.32, lean: 0.03 + wob, breathK: 1.2, armL: null };
    const fy = mf.cy + 300 * mf.s, g = st2Inv({ x: mf.cx, y: fy, s: mf.s, lean: mf.lean }, grip[0], grip[1]);
    mf.armR = null; if (false) mf.armR = { hand: [clamp(g[0], 120, 330), clamp(g[1], 80, 420)], elbow: [clamp(g[0], 120, 330) * 0.55 + 40, Math.max(clamp(g[1], 80, 420), 180) + 90], ang: 0.1, curl: [0.7, 0.75, 0.8, 0.82], tcurl: 0.55, tang: 0.5 };
    peFig(ctx, cam, mf);
    // the table edge in the foreground (soft): the cake and the plates, the candle glow on both of them
    soft(ctx, 'pe6fg', 4, x => layer(x, cam, 1.2, () => { x.save(); x.translate(0, 330); ptTable(x, t, { warm: 0.7, lit: 7, cakeX: 160 }); x.restore(); }));
    glow(ctx, 200, 1500, 800, '#ffb060', 0.2 * bd2Flick(t, 3, 1));
    peColdPool(ctx, 760, 760, 420, 0.45);
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.075, bloom: 0.1 }, name: 'E6 she climbs up beside him' });

// ============================================================================ E7: her hand on her chest, one slow breath; his shoulder follows
const PE_E7_MIA = [[0, { browUp: 0.7, browIn: 0.35, press: 0.2, lookX: 0.32, lookY: 0.05, yaw: 0.26, pitch: 0, roll: 0.04 }],
    [0.92, { browUp: 0.85, browIn: 0.25, press: 0.45, lookY: -0.05, pitch: -0.06, nostril: 0.4, squint: 0.1 }, { shape: 'slow' }],
    [1.05, { press: 0, jaw: 0.1, smile: 0.08 }, { shape: 'ease' }], [1.75, { jaw: 0.03, press: 0.15, smile: 0.12, browUp: 0.6, pitch: 0.03 }, { shape: 'slow' }]];
const PE_E7_DAD = [[0, { browIn: 0.7, browUp: 0.4, press: 0.5, lookX: -0.3, lookY: 0.4, yaw: -0.5, pitch: 0.1 }]];
function peBreathIn(lt) { return lt < 0.92 ? easeInOut(clamp(lt / 0.92), 2) : 1 - easeInOut(clamp((lt - 0.92) / 0.9), 2); }
shot(PE_T.breath, PE_T.point, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.03, r: 0 }], [dur, { x: 10, y: 10, z: 1.08, r: 0 }]], lt, t, 0.002), bi = peBreathIn(lt), bd = peBreathIn(Math.max(0, lt - 0.32));
    pv3PartyBg(ctx, cam, t, 'pe7bg', { warm: 0.62, blur: 8, depth: 0.35, dx: -240, dy: 80, sc: 1.6, room: { guests: [0, 2] } });
    // her right hand flat on her chest, fingers together
    const hand = { hand: [-40, 200 - 14 * bi], elbow: [-175, 360], ang: -0.22, curl: [0.06, 0.06, 0.08, 0.1], tcurl: 0.08, tang: 0.2, spread: -0.4, bend: 0.8 };
    peFig(ctx, cam, { P: PE_MIA, ex: peEx(PE_E7_MIA, lt, []), Lt: ptLt(PT_LT.partyR, PT_LT.numb, 0.12), t, cx: 430, cy: 790 - 14 * bi, s: 1.42, twist: 0.26, lean: -0.01 * bi, breath: bi, breathK: 1.6, shrugL: 0.28 * bi, shrugR: 0.26 * bi, armL: hand, armR: null });
    glow(ctx, 260, 1600, 700, '#ffb060', 0.16 * bd2Flick(t, 3, 1));
    // his shoulder and cheek in the foreground right, out of focus: it rises a beat behind hers and comes down with her
    soft(ctx, 'pe7dad', 5, x => peFig(x, cam, { P: PT_DAD, ex: peEx(PE_E7_DAD, lt, [], { sac: 0 }), Lt: ptLt(PT_LT.party, PT_LT.numb, 0.4), t, cx: 1130, cy: 760 - 22 * bd, s: 2.0, twist: -0.7, lean: 0.05, breath: bd, breathK: 1.4, shrugL: 0.3 * bd + 0.15, shrugR: 0.3 * bd + 0.15, armL: null, armR: null }, 1.15));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E7 she breathes slowly, her hand on her chest; his shoulder follows' });

// ============================================================================ E8: grounding: she names the room, one thing at a time
const PE_E8_TG = [[0.0, -0.4, 0.6, -0.1], [0.62, -0.5, -0.45, -0.22], [1.25, -0.62, -0.02, -0.32]];   // [lt, lookX, lookY, yaw]: the candles, the balloons, then her (just out of frame left)
const PE_E8_DAD = [[0, { browIn: 0.6, browUp: 0.4, press: 0.35, lookX: -0.1, lookY: 0.5, yaw: -0.1, pitch: 0.1, pallor: 0.22, sweat: 0.3, open: 1.06 }],
    ...PE_E8_TG.map(([tt, lx, ly, yw], i) => [tt + 0.16, { lookX: lx, lookY: ly, yaw: yw, pitch: ly * 0.12, browIn: 0.6 - 0.1 * i, browUp: 0.4 + 0.08 * i, press: 0.35 - 0.06 * i }, { shape: 'settle' }])];
const PE_E8_MIA_UNUSED = [[0, { browUp: 0.7, browIn: 0.3, lookX: -0.1, lookY: 0.5, yaw: 0.35, pitch: 0.08, jaw: 0.06 }], [0.25, { jaw: 0.0 }], [0.62, { lookX: 0.2, lookY: -0.5, pitch: -0.08, jaw: 0.08 }, { shape: 'settle' }],
    [0.85, { jaw: 0 }], [1.2, { lookX: 0.5, lookY: 0.0, pitch: 0, smile: 0.25, jaw: 0.06 }, { shape: 'settle' }], [1.45, { jaw: 0, smile: 0.3 }]];
// her pointing hand, from the left edge (she is just out of frame): the candles, the balloons, then it withdraws
function pePointHand(ctx, tgt, rot, s, t, back = 0) {
    const H0 = azPointHand({ x: 0, y: 0, s: 1, rot: 0, t, skin: PT_SKIN_KID, cuff: PT_MIA.sleeve }), tip = azhTip(H0, 0), ux = -Math.sin(rot), uy = Math.cos(rot);
    const ox = tgt[0] - (Math.cos(rot) * tip[0] - Math.sin(rot) * tip[1]) * s + ux * back, oy = tgt[1] - (Math.sin(rot) * tip[0] + Math.cos(rot) * tip[1]) * s + uy * back;
    const ho = azPointHand({ x: ox, y: oy, s, rot, t, skin: PT_SKIN_KID, cuff: PT_MIA.sleeve, lx: 0.6 });
    azHandShadow(ctx, ho, -30, 40, 18, 0.22); azHandBack(ctx, ho);
}
function peE8Point(lt) {   // [tip x, y, rot, back]
    const K = [[0, [360, 1560], 2.1, 700], [0.22, [360, 1560], 2.1, 0], [0.55, [370, 1570], 2.05, 0], [0.78, [250, 560], 0.5, 0], [1.12, [250, 570], 0.5, 0], [1.45, [200, 700], 0.8, 900], [2, [200, 700], 0.8, 900]];
    let i = 0; while (i < K.length - 2 && lt > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], u = easeInOut(clamp((lt - A[0]) / (B[0] - A[0])), 2);
    const tap = 0.12 * Math.exp(-Math.pow((lt - 0.3) / 0.06, 2)) + 0.12 * Math.exp(-Math.pow((lt - 0.95) / 0.06, 2));
    return [lerp(A[1][0], B[1][0], u), lerp(A[1][1], B[1][1], u) + 30 * tap, lerp(A[2], B[2], u), lerp(A[3], B[3], u)];
}
shot(PE_T.point, PE_T.acc, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.02, r: 0 }], [dur, { x: -16, y: 0, z: 1.1, r: 0 }]], lt, t, 0.002), u = lt / dur;
    pv3PartyBg(ctx, cam, t, 'pe8bg', { warm: 0.66, blur: 7, depth: 0.4, dx: 260, dy: 0, sc: 1.4, room: { guests: [1, 2] } });
    // the balloons she names, high on the left (soft)
    soft(ctx, 'pe8bal', 4, x => layer(x, cam, 0.5, () => { for (const [bx, by, r, c] of [[120, 260, 110, '#e9b33c'], [300, 170, 96, '#3b7dbd'], [210, 420, 90, '#b99ad8']]) { const sw = ptRoomSway(t, bx); ptRoomBalloon(x, bx + sw[0], by + sw[1], r, c, { lx: 1 }); } }));
    const breath = 0.5 + 0.5 * Math.sin(TAU * lt / 1.846 - 1.2);   // his breath, slower now, with hers
    const dex = peEx(PE_E8_DAD, lt, [0.58]);
    const D = peFig(ctx, cam, { P: PT_DAD, ex: dex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.35 + 0.25 * u), t, cx: 660, cy: 820, s: 1.42, twist: -0.3, lean: 0, breath, breathK: 1.3, armL: null, armR: null, shrugL: 0.1 * breath, shrugR: 0.1 * breath });
    // her small hand comes in from her side and rests on his jaw, fingers together; a slow stroke of the thumb side
    const ck = pePt(D, ...peFacePt(D, PT_DAD, dex, -330, 330)), rin = easeOut(peSt(lt, 0.05, 0.5), 2), strk = 6 * Math.sin(lt * 3.2) * peSt(lt, 0.6, 1.0);
    soft(ctx, 'pe8fg', 5, x => layer(x, cam, 1.4, () => ptCake(x, 330, 2040, 1.5, t, { lit: 7, warm: 0.85 })));
    {   // Mia over the shoulder: her head and shoulder out of focus in the lower-left corner; her forearm bends up to his jaw
        const mo = { P: PE_MIA, ex: { lookX: 0.5, lookY: -0.3, yaw: 0.45, pitch: -0.1, browUp: 0.6, smile: 0.12 }, Lt: PT_LT.partyR, t, cx: 10, cy: 1930, s: 1.9, twist: 0.5, lean: 0.12, breathK: 0.6, armL: null };
        const X = lerp(330, ck[0], rin) + strk, Y = lerp(2000, ck[1], rin) - strk * 0.5, hd = peToTorso(mo.cx, mo.cy, mo.s, X, Y), el = peToTorso(mo.cx, mo.cy, mo.s, lerp(260, 300, rin), lerp(2050, 1660, rin));
        mo.armR = { hand: hd, elbow: el, ang: lerp(-0.8, -0.95, rin), curl: [0.1, 0.1, 0.12, 0.16], tcurl: 0.2, tang: 0.35, spread: -0.35, hs: 0.62, noCap: true };
        soft(ctx, 'pe8mia', 7, x => peFig(x, cam, Object.assign({}, mo, { pass: 'body' }), 1.15));
        peFig(ctx, cam, Object.assign({}, mo, { pass: 'arms' }), 1.15);
    }
    // the candles she names first, in the bottom left foreground
    glow(ctx, 330, 1720, 600, '#ffb060', (0.18 + 0.12 * Math.exp(-Math.pow((lt - 0.3) / 0.3, 2))) * bd2Flick(t, 3, 1));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E8 grounding: candles, balloons, her crown' });


// ============================================================================ E9: ACCENT_2. Five hits: his eyes, hers, the eyes meet
// his face very close; the eyes are the subject (fire still in the pupils, cold light); they rise on the second hit
const PE_E9_DAD = [[0, { browIn: 0.62, browUp: 0.42, press: 0.4, lookX: -0.12, lookY: 0.52, yaw: -0.1, pitch: 0.12, pallor: 0.22, sweat: 0.25, open: 1.06, pupil: 0.5 }],
    [0.30, { lookX: -0.3, lookY: 0.06, open: 1.14, browUp: 0.55, pitch: 0.06 }, { shape: 'snap' }], [0.62, { browIn: 0.5, press: 0.3 }, { shape: 'slow' }]];
function peEyeFx(t, fire, cand) { return (c, ix, iy, R) => { if (fire > 0.01) pwWarEye(c, ix, iy, R, fire, t); if (cand > 0.01) ptEyeCandles(c, ix, iy, R, t, cand); }; }
shot(PE_HITS[0], PE_HITS[2], (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: -6, y: 4, z: 1.035, r: 0 }]], lt, t, 0.008);
    pv3PartyBg(ctx, cam, t, 'pe9bg', { warm: 0.4, blur: 12, depth: 0.3, dx: 200, dy: 300, sc: 2.2, room: { guests: [1, 2] } });
    const ex = peEx(PE_E9_DAD, lt, [], { sac: 0.15 }), u = peSt(lt, 0.3, 0.6);
    ptWithEyeFx(peEyeFx(t, lerp(0.75, 0.55, u), 0.12), () => stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.3), t, cx: 470, cy: 900, s: 3.5, twist: -0.18, lean: 0, armL: null, armR: null, breathK: 0.6 }));
    glow(ctx, 120, 1900, 900, '#ffb060', 0.12 * bd2Flick(t, 3, 1));
}, { post: { grade: t => peGrade(t, 0.26), vig: 1.0, grain: 0.08, bloom: 0.08 }, name: 'E9a ACCENT_2: his eyes, the fire still in them; they rise' });
// her face, steady: she is there, she waits (one hit long)
shot(PE_HITS[2], PE_HITS[3], (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + 0.02 * lt, r: 0 };
    pv3PartyBg(ctx, cam, t, 'pe9mbg', { warm: 0.6, blur: 12, depth: 0.3, dx: -260, dy: 200, sc: 2.0, room: { guests: [0, 3] } });
    const ex = { browUp: 0.55, browIn: 0.2, smile: 0.16, cheek: 0.1, press: 0.1, lookX: 0.36, lookY: 0.02, yaw: 0.22, pitch: 0.0, roll: 0.03, blink: 0 };
    ptWithEyeFx(peEyeFx(t, 0, 0.75), () => stCU(ctx, cam, { P: PE_MIA, ex, Lt: PT_LT.partyR, t, cx: 560, cy: 860, s: 2.3, twist: 0.24, lean: 0, armL: null, armR: null, breathK: 0.8 }));
    glow(ctx, 240, 1800, 800, '#ffb060', 0.18 * bd2Flick(t, 3, 1));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.95, grain: 0.08, bloom: 0.1 }, name: 'E9b ACCENT_2: Mia, steady' });
// his eyes meet hers: the fire in the pupils becomes the seven candles, the focus snaps, the grade flips to gold
const PE_E9C_DAD = [[0, { browIn: 0.55, browUp: 0.55, press: 0.28, lookX: -0.36, lookY: 0.04, yaw: -0.14, pitch: 0.05, pallor: 0.18, sweat: 0.2, open: 1.14, pupil: 0.4 }],
    [0.36, { browIn: 0.22, browUp: 0.6, press: 0.12, open: 1.08, squint: 0.1, pallor: 0.05, sweat: 0.1, pupil: 0.15 }, { shape: 'slow' }],
    [0.8, { tear: 0.55, squint: 0.16, browIn: 0.32, press: 0.2 }, { shape: 'slow' }]];
shot(PE_HITS[3], PE_T.warm, (ctx, lt, t, dur) => {
    const snap = t >= PE_HITS[4] ? 1 : 0, ds = t - PE_HITS[4], pulse = snap ? 0.025 * Math.exp(-ds / 0.12) : 0;
    const cam = stCam([[0, { x: -10, y: 0, z: 1.0, r: 0 }], [dur, { x: -16, y: 6, z: 1.05, r: 0 }]], lt, t, 0.004); cam.z += pulse;
    const blur = snap ? lerp(4, 11, Math.exp(-ds / 0.06)) * 0 + 4 : 13;
    pv3PartyBg(ctx, cam, t, snap ? 'pe9cbgS' : 'pe9cbgB', { warm: lerp(0.45, 1, peSt(t, PE_HITS[3], PE_HITS[4] + 0.2)), blur, depth: 0.3, dx: 200, dy: 260, sc: 1.9, room: { guests: [1, 2] } });
    const ex = peEx(PE_E9C_DAD, lt, [], { sac: 0.1 }), x = peSt(t, PE_HITS[3] + 0.04, PE_HITS[4]);
    const Lt = ptLt(PT_LT.numb, PT_LT.party, lerp(0.35, 1, peSt(t, PE_HITS[3], PE_HITS[4] + 0.1)));
    const draw = c => ptWithEyeFx(peEyeFx(t, 0.55 * (1 - x), x), () => stCU(c, cam, { P: PT_DAD, ex, Lt, t, cx: 500, cy: 880, s: 2.9, twist: -0.2, lean: 0, armL: null, armR: null, breathK: 0.8 }));
    if (snap) draw(ctx); else soft(ctx, 'pe9cdad', lerp(1.5, 3, x), draw);
    glow(ctx, 160, 1900, 1000, '#ffb060', (0.12 + 0.16 * x) * bd2Flick(t, 3, 1));
    if (snap) flash(ctx, 0.12 * Math.exp(-ds / 0.08), '255,220,170');
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.95, grain: 0.08, bloom: 0.12 }, name: 'E9c ACCENT_2: the eyes meet; fire becomes candles; focus snaps' });

// ============================================================================ E10: WARM two-shot. He breathes out; a tear; an unsure smile; she smiles back
const PE_E10_DAD = [[0, { browIn: 0.35, browUp: 0.55, press: 0.25, lookX: -0.5, lookY: 0.12, yaw: -0.28, pitch: 0.06, tear: 0.55, open: 1.06, squint: 0.14 }],
    [0.55, { browIn: 0.2, press: 0, jaw: 0.08, pitch: 0.1, squint: 0.22, stream: 0.3 }, { shape: 'slow' }],
    [1.0, { smile: 0.28, cheek: 0.22, jaw: 0.02, browUp: 0.62, stream: 0.55, asym: 0.25 }, { shape: 'slow' }],
    [1.55, { smile: 0.36, cheek: 0.3, squint: 0.26, roll: -0.05 }, { shape: 'settle' }]];
const PE_E10_MIA = [[0, { browUp: 0.55, browIn: 0.15, smile: 0.18, cheek: 0.1, lookX: 0.48, lookY: -0.12, yaw: 0.3, pitch: -0.04, roll: 0.03 }],
    [1.15, { smile: 0.62, cheek: 0.5, squint: 0.3, browUp: 0.7, roll: 0.08 }, { shape: 'settle' }], [1.6, { smile: 0.72, cheek: 0.6 }]];
function peTwoShot(ctx, cam, t, lt, o) {
    pv3PartyBg(ctx, cam, t, o.key, { warm: 1, blur: o.blur ?? 5, depth: 0.45, dx: 40, dy: 120, sc: 1.35, room: { guests: [0, 1, 2, 3] } });
    layer(ctx, cam, 0.9, () => peChairBack(ctx, o.mx - 60, 1020, 1.05));
    const D = peFig(ctx, cam, Object.assign({ Lt: PT_LT.party, t, cx: 760, cy: 780, s: 1.05, twist: -0.36, lean: -0.03, breathK: 1, armL: null, armR: null }, o.dad));
    const M = peFig(ctx, cam, Object.assign({ P: PE_MIA, Lt: PT_LT.partyR, t, cx: o.mx, cy: 820, s: 0.95, twist: 0.36, lean: 0.06, breathK: 1.1, armL: null, armR: null }, o.mia));
    soft(ctx, o.key + 'fg', 4, x => layer(x, cam, 1.2, () => { x.save(); x.translate(0, 360); ptTable(x, t, { warm: 1, lit: 7, cakeX: 140 }); x.restore(); }));
    bd2Light(ctx, '#e0c8b0', [{ x: 200, y: 1500, r: 1300, c: '#ffb060', k: 0.55 * bd2Flick(t, 3, 1) }, { x: 620, y: 560, r: 700, c: '#ffd8b0', k: 0.1 }], { bloom: false });
    glow(ctx, 160, 1560, 700, '#ffb060', 0.22 * bd2Flick(t, 3, 1));
    return { D, M };
}
shot(PE_T.warm, PE_T.hold, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 20, y: -40, z: 1.12, r: 0 }], [dur, { x: 30, y: -60, z: 1.2, r: 0 }]], lt, t, 0.002);
    // the long exhale: the chest drops, the shoulders come down, then breath again, slow
    const ex = lt < 0.9 ? 1 - easeInOut(clamp(lt / 0.9), 2) : 0.35 * (0.5 - 0.5 * Math.cos(TAU * (lt - 0.9) / 1.85));
    peTwoShot(ctx, cam, t, lt, { key: 'pe10', mx: 330,
        dad: { P: PT_DAD, ex: peEx(PE_E10_DAD, lt, [0.4]), breath: ex, breathK: 1.6, shrugL: 0.22 * ex, shrugR: 0.2 * ex, lean: -0.03 + 0.03 * (1 - ex) },
        mia: { ex: peEx(PE_E10_MIA, lt, [1.4]), breath: 0.5 + 0.2 * Math.sin(lt * 3.4) } });
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.88, grain: 0.07, bloom: 0.14 }, name: 'E10 warm: he breathes out; a tear; a first smile' });

// ============================================================================ E11: their hands. His opens and takes hers; the band; the other hand still shakes
shot(PE_T.hold, PE_T.crown, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = 1, cam = stCam([[0, { x: -470, y: 150, z: 1.28, r: 0 }], [dur, { x: -450, y: 140, z: 1.36, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe11bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const open = peSt(lt, 0.0, 0.9), grip = peSt(lt, 0.8, 1.5);
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam());
        const { Sd } = peDadFist(V, t, lerp(0.42, 0.08, open), (0.55 - 0.35 * u) * (0.5 + 1.2 * pv3hTrem(t)));
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        peDadHand(ctx, V, Sd, t, 0.25, 0);
        // her hand slides from the back of his hand down between his fingers; his fingers close a little round it
        const K = Sd.PL.m([6.2, 0, 2.4]), a = h3.add(K, [6.2, 1.2, 0.6]), b = h3.add(K, [9.5, 0.8, 1.6]), W0 = h3.lerp(a, b, open);
        peMiaHand(ctx, V, W0, { flex: lerp(0.42, 0.62, grip), ext: lerp(-0.35, -0.2, open), yaw: lerp(-0.1, 0.1, open), roll: 0.05, elbow: h3.add(W0, [44, 16, -12]), shadow: false });
    });
    bd2Light(ctx, '#c8a888', [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.7 * bd2Flick(t, 5, 0.7) }, { x: 700, y: 1000, r: 800, c: '#ffd8b0', k: 0.3 }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.07, bloom: 0.12 }, name: 'E11 their hands; the wristband; his other hand still trembles' });

// ============================================================================ E12: her crown on his head; he laughs, softly
const PE_E12_DAD = [[0, { browUp: 0.55, browIn: 0.15, smile: 0.32, cheek: 0.28, lookX: -0.45, lookY: -0.2, yaw: -0.26, pitch: -0.04, tear: 0.45, stream: 0.5, squint: 0.2, asym: 0.2 }],
    [0.55, { lookY: -0.5, pitch: -0.1, browUp: 0.8, smile: 0.4 }, { shape: 'settle' }],
    [0.95, { smile: 0.7, cheek: 0.6, squint: 0.42, jaw: 0.14, lookY: 0.05, lookX: -0.5, pitch: 0.06, roll: -0.07, asym: 0.1 }, { shape: 'snap' }],
    [1.25, { jaw: 0.05 }], [1.42, { jaw: 0.12 }], [1.65, { jaw: 0.04, smile: 0.66 }]];
const PE_E12_MIA = [[0, { browUp: 0.8, smile: 0.55, cheek: 0.4, lookX: 0.4, lookY: -0.45, yaw: 0.3, pitch: -0.1, press: 0.3 }],
    [0.6, { lookY: -0.2, press: 0 }], [0.95, { smile: 0.95, cheek: 0.8, squint: 0.55, jaw: 0.1, lookY: -0.05, roll: 0.1 }, { shape: 'snap' }], [1.5, { jaw: 0.02 }]];
shot(PE_T.crown, PE_T.wide, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 30, y: -150, z: 1.2, r: 0 }], [dur, { x: 40, y: -160, z: 1.26, r: 0.003 }]], lt, t, 0.003);
    const place = backOut(peSt(lt, 0.0, 0.32)), laugh = lt > 0.95 ? Math.max(0, Math.sin((lt - 0.95) * 15)) * Math.exp(-(lt - 0.95) * 1.6) : 0;
    const dadP = Object.assign({}, PE_DADC, { peCrownDy: -70 * (1 - place), peCrownRot: -0.12 * (1 - place) });
    // her hands up at the crown while she places it, then down to his arm
    const reach = peSt(lt, 0, 0.12) * (1 - peSt(lt, 0.7, 1.05));
    const r = peTwoShot(ctx, cam, t, lt, { key: 'pe12', mx: 292, blur: 5,
        dad: { P: dadP, ex: Object.assign(peEx(PE_E12_DAD, lt, []), { bob: 0.12 * laugh }), breath: 0.5 + 0.25 * laugh, breathK: 1.4, shrugL: 0.2 * laugh, shrugR: 0.2 * laugh, lean: -0.05 - 0.02 * laugh },
        mia: { P: PE_MIA0, ex: Object.assign(peEx(PE_E12_MIA, lt, []), { bob: 0.08 * laugh }), Lt: PT_LT.party, lean: 0.02 + 0.03 * (1 - peSt(lt, 0, 0.5)) } });
    return r;
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.88, grain: 0.07, bloom: 0.14 }, name: 'E12 her crown on his head; he laughs softly' });

// ============================================================================ E13: wide again (mirrors E1): the party goes on, and he is in it
const PE_E13_DAD = [[0, { smile: 0.5, cheek: 0.45, squint: 0.3, browUp: 0.5, lookX: -0.5, lookY: 0.2, yaw: -0.3, roll: -0.05, pitch: 0.05, tear: 0.3 }],
    [0.92, { lookX: -0.2, lookY: -0.05, yaw: -0.1, smile: 0.6, jaw: 0.08 }, { shape: 'settle' }], [1.5, { lookX: -0.5, lookY: 0.25, yaw: -0.32, jaw: 0.02 }, { shape: 'settle' }]];
const PE_E13_MIA = [[0, { smile: 0.8, cheek: 0.65, squint: 0.45, browUp: 0.6, lookX: -0.3, lookY: -0.1, yaw: -0.2, roll: 0.05 }], [0.8, { lookX: 0.45, yaw: 0.26, roll: 0.1, jaw: 0.08 }, { shape: 'settle' }]];
shot(PE_T.wide, PE_T.tag, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 40, y: -80, z: 1.36, r: 0.004 }], [dur, { x: 0, y: -84, z: 1.28, r: 0 }]], lt, t, 0.003);
    const room = { warm: 1, popT: 0, lit: 7, t, guests: true };
    soft(ctx, 'pe13bg', 2, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, room)));
    // Mia beside him on the chair, leaning on his arm; their joined hands are under the table's edge
    const sway = Math.sin(TAU * (t - PE_T.wide) / (BM.beat * 2));
    peFig(ctx, cam, { P: PE_DADC, ex: peEx(PE_E13_DAD, lt, []), Lt: PT_LT.party, t, cx: 826, cy: 815, s: 0.76, twist: -0.3, lean: -0.05 + 0.01 * sway, armL: null, armR: null, breath: 0.5 + 0.2 * Math.sin(lt * 3), breathK: 1 });
    peFig(ctx, cam, { P: PE_MIA0, ex: peEx(PE_E13_MIA, lt, []), Lt: PT_LT.partyR, t, cx: 785, cy: 925, s: 0.6, twist: 0.3, lean: 0.1 + 0.02 * sway, armL: null, armR: null, breathK: 1 });
    layer(ctx, cam, 1, () => ptTable(ctx, t, room));
    ptConfetti(ctx, t, { warm: 1, n: 24, a: 0.9 });
    bd2Light(ctx, '#3a2c26', ptRoomLights(cam, room));
    soft(ctx, 'pe13fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.88, grain: 0.07, bloom: 0.12 }, name: 'E13 wide: the party goes on, and he is in it' });

// ============================================================================ E14: TAG. She ties the balloon's ribbon round his wrist, beside the band
function peRibbon(ctx, pts, w, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = w + 3; path(); ctx.stroke();
    ctx.strokeStyle = '#c0261e'; ctx.lineWidth = w; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,130,0.55)'; ctx.lineWidth = w * 0.3; path(); ctx.stroke();
    ctx.restore();
}
function peRubberKnot(ctx, x, y, s) {   // the balloon's red knotted neck, still on the ribbon
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -6, -6, 6, 6, [[0, '#f06050'], [0.6, '#c0261e'], [1, '#7c1412']]); ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.2, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c0261e'; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(16, -8); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-2, -2.4, 2, 1.2, 0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
shot(PE_T.tag, PE_T.fin, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -690, y: 90, z: 1.5, r: 0 }], [dur, { x: -700, y: 96, z: 1.58, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe14bg', { warm: 1, blur: 8, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const b = BM.beat, wrap = easeInOut(peSt(lt, 0.05, b * 1.9), 2), tug = easeOut(peSt(lt, b * 2.0, b * 2.3), 2), tug2 = easeOut(peSt(lt, b * 3.0, b * 3.25), 2);
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm: 1, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam()), { Sd } = peDadFist(V, t, 0.06, 0.18 * (0.5 + pv3hTrem(t)));
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        peDadHand(ctx, V, Sd, t, 0.2);
        // the ribbon goes round his wrist between the hand and the band: slack and wide while she wraps it, then pulled tight
        // in two tugs; its knot on top, the balloon's red knotted neck still on it
        const E = PW_R3_TUNE.eS || [-44, 6, 14], w0 = Sd.PL.m([-0.2, 0, 0.1]), Wr = V.P(w0), Ep = V.P(E), a = Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]);
        const at = 0.028, bx = lerp(Wr[0], Ep[0], at), by = lerp(Wr[1], Ep[1], at), loose = 1 - 0.75 * tug - 0.25 * tug2, bw = (5.0 + 1.4 * loose) * Wr[3];
        ctx.save(); ctx.globalAlpha = clamp(wrap * 1.5); pwWristband(ctx, bx, by, bw, a + 0.12 * loose, { t, col: '#c8302a', knot: 0, len: 0.2 }); ctx.restore();
        const ua = a + 0.12 * loose, e1 = [bx + Math.sin(ua) * 0.5 * bw, by - Math.cos(ua) * 0.5 * bw], e2 = [bx - Math.sin(ua) * 0.5 * bw, by + Math.cos(ua) * 0.5 * bw];
        const kn = e1[1] < e2[1] ? e1 : e2, w = 0.8 * Wr[3];
        const d = h3.nm(h3.sub(E, w0)), kw = h3.add(h3.add(w0, d, 0.6), [0, 2.6, 0]);
        const pull = 1 + 0.5 * tug + 0.25 * tug2;
        const A = h3.add(kw, [4.2 * pull, 1.4, -3.4 - 0.6 * pull]), Bq = h3.add(kw, [4.6 * pull, 0.8, 2.6 + 0.6 * pull]), pa = V.P(A), pb = V.P(Bq);
        const sag = 0.5 * Wr[3] * loose;
        peRibbon(ctx, [[kn[0], kn[1]], [lerp(kn[0], pa[0], 0.5), lerp(kn[1], pa[1], 0.5) + sag], [pa[0], pa[1]]], w);
        peRibbon(ctx, [[kn[0], kn[1]], [lerp(kn[0], pb[0], 0.5), lerp(kn[1], pb[1], 0.5) + sag], [pb[0], pb[1]]], w);
        if (tug > 0.4) { const L = Wr[3]; peRibbon(ctx, [[kn[0], kn[1]], [kn[0] - 0.9 * L, kn[1] - 1.0 * L], [kn[0] - 0.1 * L, kn[1] - 1.7 * L], [kn[0] + 0.5 * L, kn[1] - 0.3 * L]], w, clamp((tug - 0.4) * 3)); }
        peRubberKnot(ctx, kn[0] + 0.2 * Wr[3], kn[1] + 0.1 * Wr[3], 0.075 * Wr[3]);
        // her hands pinch the ends (fingers toward the knot)
        peMiaHand(ctx, V, h3.add(A, [2.6, 0.9, -0.3]), { flex: 0.6, spread: -0.25, yaw: 0.2, ext: -0.1, roll: 0.1, elbow: h3.add(A, [40, 16, -16]), shadow: false });
        peMiaHand(ctx, V, h3.add(Bq, [2.6, 0.7, 0.3]), { flex: 0.6, spread: -0.25, yaw: -0.15, ext: -0.1, roll: -0.1, elbow: h3.add(Bq, [40, 12, 2]), shadow: false });
    });
    bd2Light(ctx, '#c8a888', [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.7 * bd2Flick(t, 5, 0.7) }, { x: 600, y: 900, r: 800, c: '#ffd8b0', k: 0.3 }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.07, bloom: 0.12 }, name: 'E14 TAG: the ribbon round his wrist, beside the band' });

// ============================================================================ E15: FINAL. His face; she takes her crown back for the candles;
// he smiles down at her. Everything converges on A1 (frame 0): the shot is drawn at tau = t - PT_END, so every
// time-driven thing (flicker, guests, kick zoom, the life layer) continues into frame 0, and the pose, the camera and the
// expression blend into A1's own at tau = 0
const PE_E15_DAD = [[0, { smile: 0.3, cheek: 0.25, squint: 0.2, browUp: 0.5, browIn: 0.18, lookX: -0.4, lookY: 0.2, yaw: -0.2, roll: -0.05, pitch: 0.05, tear: 0.4, stream: 0.3, jaw: 0.02 }],
    [0.5, { lookY: -0.1, lookX: -0.5, pitch: 0.0, browUp: 0.55, smile: 0.32 }, { shape: 'settle' }],
    [1.0, { lookY: 0.42, lookX: -0.5, pitch: 0.1, browUp: 0.42, browIn: 0.15, smile: 0.36, cheek: 0.3, jaw: 0.03, squint: 0.16, roll: -0.07, yaw: -0.18, tear: 0.15, stream: 0.0 }, { shape: 'slow' }]];
// main-session review: the arm gesture read as a long detached sleeve; the crown is taken off during the E14 insert
// (an ellipsis on the cutaway), so E15 opens with him bare-headed and nothing crosses the frame
const PE_E15_NOCROWN = true;
shot(PE_T.fin, PE_T.end + 0.5, (ctx, lt, t, dur) => {
    const tau = t - PE_T.end, D = PE_T.end - PE_T.fin, w = smooth(peSt(lt, D - 0.66, D));
    const c1 = stCam([[0, { x: -10, y: 160, z: 0.9, r: 0.004 }], [D, { x: 4, y: 130, z: 0.95, r: -0.004 }]], lt, tau, 0.004), c0 = stCam([[0, { x: 10, y: 0, z: 1.06, r: -0.006 }], [0.9, { x: -6, y: 6, z: 1.13, r: 0 }]], tau, tau, 0.004);
    const cam = { x: lerp(c1.x, c0.x, w), y: lerp(c1.y, c0.y, w), z: lerp(c1.z, c0.z, w), r: lerp(c1.r, c0.r, w) };
    ptPartyBg(ctx, cam, tau, 'a1bg');
    const e1 = peEx(PE_E15_DAD, lt, []), e0 = azEx(PT_A1_DAD, tau, []), ex = {};
    for (const k of new Set([...Object.keys(e1), ...Object.keys(e0)])) { const a = e1[k] ?? TT_EX0[k] ?? 0, b = e0[k] ?? TT_EX0[k] ?? 0; ex[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, w) : (w > 0.5 ? b : a); }
    const cf = bd2Flick(tau, 3, 1), Lt = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.96 + 0.06 * (cf - 1) * 6) });
    // the crown: on his head; her hand (out of frame, top left) lifts it away on the beat after the hit and takes it down to her
    // his own left hand comes up (0.05-0.45), takes the crown by its side (0.45-0.55), lifts it off (0.55-0.8) and lowers it
    // down and out of frame bottom left, to her (0.8-1.13); the arm follows it down and out
    const reachA = easeInOut(peSt(lt, 0.05, 0.3), 2), reachB = easeInOut(peSt(lt, 0.3, 0.47), 2), reach = reachA, u1 = easeInOut(peSt(lt, 0.55, 0.8), 2), u2 = Math.pow(peSt(lt, 0.8, 1.13), 1.6), gone = PE_E15_NOCROWN || lt > 1.13;
    const Dx = -150 * u1 - 380 * u2, Dy = -60 * u1 + 1060 * u2, P = gone ? PT_DAD : Object.assign({}, PE_DADC, { peCrownDy: Dy, peCrownDx: Dx, peCrownRot: -0.25 * u1 - 0.5 * u2 });
    const fo = { P, ex, Lt, t: tau, cx: 585, cy: 835, s: 1.92, twist: -0.22, lean: -0.02 + 0.012 * Math.sin(tau * 5) * w + 0.01 * (1 - w) * Math.sin(lt * 2), armR: null, breathK: 1.2, shrugL: PE_E15_NOCROWN ? 0 : 0.25 * reach * (1 - u2) };
    let R; fo.armL = null;
    ptWithEyeFx((c, ix, iy, Rr) => ptEyeCandles(c, ix, iy, Rr, tau, 1), () => { R = peFig(ctx, cam, Object.assign({ pass: 'body' }, fo)); });
    if (!PE_E15_NOCROWN && lt < 1.4) {
        const grip = peFacePt(R, PT_DAD, ex, 6 + Dx - 100, -214 + Dy), side = peFacePt(R, PT_DAD, ex, -470, -300), rest = [-170, 560], out = peSt(lt, 1.1, 1.4);
        // up beside his head first (never across the face), then in to the crown's side
        const p1 = [lerp(rest[0], side[0], reachA), lerp(rest[1], side[1], reachA)], hd = [lerp(p1[0], grip[0], reachB) - 200 * out, lerp(p1[1], grip[1], reachB) + 500 * out], S = R.G.L.joint, el = peIk(S, hd, 300, 300);
        fo.armL = { hand: hd, elbow: el, curl: [0.62, 0.66, 0.7, 0.72].map(c => c * lerp(0.35, 1, peSt(lt, 0.4, 0.55))), tcurl: 0.6, tang: 0.6, spread: -0.25 };
        const g = peFig(ctx, cam, Object.assign({ pass: 'arms' }, fo))['arm-1'];
        // the wristband and her red ribbon on his wrist
        if (g) layer(ctx, cam, 1, () => { const F = R.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
            const at = k => [lerp(g.wx, g.ex, k), lerp(g.wy, g.ey, k)], b1 = at(0.0), b2 = at(0.1);
            pwWristband(ctx, b2[0], b2[1], 66, g.fa, { t, dust: 0.35, knot: 0.5, len: 0.45 }); pwWristband(ctx, b1[0], b1[1], 62, g.fa, { t, col: '#c8302a', knot: 0, len: 0.2 }); ctx.restore(); });
    }
    glow(ctx, 200, 1700, 900, '#ffb060', 0.2 * cf); glow(ctx, 585, 835, 520, '#ffd9a0', 0.06);
}, { post: { grade: 'rgba(255,160,70,0.3)', vig: 0.9, grain: 0.07, bloom: 0.14 }, name: 'E15 FINAL: she takes her crown back; he smiles down at her (loops into A1)' });

// ---------------------------------------------------------------- captions (this section owns 36.923-64.615)
{
    const prev = window.ptCaptions;
    window.ptCaptions = () => {
        prev && prev();
        for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (c.t0 >= PE_T.a - 0.05) CAPS.splice(i, 1); }
        cap(37.20, 39.90, ['To everyone else,', 'it\'s a birthday party.'], ['birthday', 'party']);
        cap(44.60, 47.30, ['She doesn\'t fix it.', 'She stays.'], ['stays']);
        cap(48.20, 50.90, ['Some days,', 'the past is louder.'], ['louder']);
        cap(53.90, 56.60, ['Slowly, the room', 'comes back.'], ['comes', 'back']);
        cap(57.40, 60.40, ['Healing takes time.', 'And people who stay.'], ['time', 'stay']);
        cap(61.20, 63.90, ['Some wounds', 'can\'t be seen.'], ['cant', 'be', 'seen'], { size: 84 });
    };
}
