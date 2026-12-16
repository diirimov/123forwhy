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
        ctx.save(); ctx.translate(fx(-6) + 6, -40 + (P.peCrownDy || 0)); ctx.rotate(0.1 + (P.peCrownRot || 0)); ctx.scale(1.08, 1.08); ctx.translate(-8, 262 - 40);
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
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = rg(ctx, x, y, r * 0.2, r, [[0, `rgba(128,128,128,${0.75 * k})`], [1, 'rgba(128,128,128,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, x, y, r * 0.15, r, [[0, `rgba(150,176,222,${0.55 * k})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y - r * 0.55, 0, r * 0.9, [[0, `rgba(120,150,200,${0.22 * k})`], [1, 'rgba(120,150,200,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// Mia's horn arm: the hand at her mouth holding the mouthpiece (torso units)
function peMiaHornArm(res0, k) { return { hand: [lerp(150, 70, k), lerp(560, -150, k)], ang: lerp(Math.PI / 2 + 0.1, -0.2, k), curl: [0.55, 0.62, 0.7, 0.72], tcurl: 0.5, tang: 0.6, bend: -0.6 }; }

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
    const hk = peHornExt(t, o.toots || []), mex = azEx(o.miaEx, lt, []);
    soft(ctx, 'pe1mia', 2, x => { const r = peFig(x, cam, { P: PE_MIA, ex: mex, Lt: PT_LT.partyR, t, cx: o.mx ?? 236, cy: o.my ?? 880, s: 0.6, twist: 0.3, lean: 0.02 + 0.02 * hk, armL: null,
        armR: peMiaHornArm(null, 1), breathK: 1,
        over: (c, R) => { const mx = R.hx + (mex.yaw || 0) * 120 + 14, my = R.hy + 128; peHorn(c, mx, my, 0.62, 0.12 + 0.5 * (1 - hk), hk, t, { droop: 1 - hk }); } }); });
    // him: frozen at the end of the table (sharp: the only thing in focus)
    const ex = peEx(PE_E1_DAD, lt, [], { sac: 0.25 }); ex.spasm = 0.05;
    const br = 0.5 + 0.12 * Math.sin(lt * 13) * (1 - peSt(lt, 0.8, 1.1)) ;
    peFig(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.party, PT_LT.numb, 0.75), t, cx: o.dx ?? 826, cy: o.dy ?? 815, s: 0.76, twist: -0.3, lean: -0.03, armL: null, armR: null, breath: br, breathK: 1, shrugL: 0.22, shrugR: 0.2 });
    soft(ctx, 'pe1tab', 2, x => layer(x, cam, 1, () => ptTable(x, t, room)));
    ptConfetti(ctx, t, { warm: room.warm, n: 18, a: 0.8 });
    bd2Light(ctx, '#3a302c', ptRoomLights(cam, room));
    const P = bd2Scr(cam, 1, o.dx ?? 826, (o.dy ?? 815) + 60); peColdPool(ctx, P[0], P[1], 430 * cam.z, o.cold ?? 1);
    soft(ctx, 'pe1fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
}
shot(PE_T.a, PE_T.pov, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -30, y: -40, z: 1.16, r: 0 }], [dur, { x: 70, y: -50, z: 1.27, r: 0.004 }]], lt, t, 0.003);
    peE1Scene(ctx, t, lt, dur, { cam, miaEx: PE_E1_MIA, toots: PE_E1_TOOTS });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.075, bloom: 0.08 }, name: 'E1 wide: the party goes on, he is frozen' });

// ---------------------------------------------------------------- captions (this section owns 36.923-64.615)
{
    const prev = window.ptCaptions;
    window.ptCaptions = () => {
        prev && prev();
        for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (c.t0 >= PE_T.a - 0.05) CAPS.splice(i, 1); }
        cap(37.20, 39.90, ['To everyone else,', 'it\'s a birthday party.'], ['birthday', 'party.']);
    };
}
