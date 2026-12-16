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
function peWarm(t) { if (t < PE_HITS[0]) return 0.12 + 0.2 * peSt(t, PE_T.a, PE_T.acc); return 0.32 + 0.68 * (0.3 * peSt(t, PE_HITS[3], PE_HITS[4] + 0.2) + 0.7 * peSt(t, PE_HITS[0], PE_T.hold)); }   // V4: gradual 51.7 -> 55.4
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
    const P = o.P || PE_MIA, res = peMiaFig(ctx, cam, o), m = peMouth(res, P, o.ex);
    layer(ctx, cam, 1, () => { const F = res.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
        peHorn(ctx, m[0] - 4, m[1], o.hornS ?? 0.85, 0.12 + (o.hornAng || 0) + 0.6 * droop, ext, t, { droop }); ctx.restore(); });
    return res;
}

// V4: Mia's arms while she plays with the horn: she claps with the guests, a little late and uneven (a child), the
// hands meeting in front of her chest; between claps they hang open. Arms always attached and visible.
function peMiaClap(t, k = 1, y = 330) {
    const d = since(PE_CLAPS, t - 0.03), hit = d < 0 || d > 0.6 ? 0 : Math.exp(-d / 0.09) * (1 - Math.exp(-d / 0.015)), prep = (() => { const n = PE_CLAPS.find(c => c > t + 0.03); if (n === undefined) return 0; const u = n + 0.03 - t; return u < 0.16 ? 1 - u / 0.16 : 0; })();
    const open = clamp(1 - Math.max(hit * 1.1, prep * 0.9)) * k + (1 - k) * 0.6;
    const a = ptRoomClap(open, y, 0.8); a.armL.hs = 0.8; a.armR.hs = 0.8; return a;
}
// V4: a child's hand for the 2D rig hand (b5Hand): the fingers shorter and softer relative to the palm. Runs fn with
// the shared finger table temporarily changed (restored right after; deterministic, nothing carries between frames)
function peKidFingers(fn, k = 0.66, w = 1.12) {
    const keep = B5_FING.map(f => [f.L, f.w]);
    B5_FING.forEach(f => { f.L = f.L.map(v => v * k); f.w = f.w * w; });
    try { return fn(); } finally { B5_FING.forEach((f, i) => { f.L = keep[i][0]; f.w = keep[i][1]; }); }
}
// her sleeves a shade deeper than the dress so the arm separates from the body
const PE_MIA_SLEEVE = '#d39a1e';
function peMiaFig(ctx, cam, o, depth = 1) {
    const f = Object.assign({}, o); for (const k of ['armL', 'armR']) if (f[k]) f[k] = Object.assign({ sleeve: PE_MIA_SLEEVE }, f[k]);
    return peKidFingers(() => peFig(ctx, cam, f, depth));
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
// his left arm on the table in the wide shots (pass 'arms' after the table): the upper arm comes forward and down from
// the shoulder, the elbow rests on the cloth beside his body (far half of the table), the forearm lies on the cloth
// toward the cake and the fist (picks up the 36.0 handover fist) presses the cloth. (X, Y) = the fist on the cloth,
// world; the elbow is placed from the fist so the forearm keeps its length; k = tremor
function peDadTableArm(cx, cy, s, X, Y, t, k = 1) {
    const h = peToTorso(cx, cy, s, X, Y), br = 0.5 + 0.5 * Math.sin(t * 13);
    const e = [h[0] - 128, h[1] - 52 - 3 * br];
    return peFistArm({ hand: h, elbow: e, tremor: 1.0 * k }, PT_SKIN, { s: 0.92, ts: -1, grip: clamp(0.6 + 0.25 * k + 0.15 * Math.sin(t * 5.3)), da: k * (0.035 * Math.sin(t * 47 + 1) + 0.025 * Math.sin(t * 31)) });
}
// V4: a clenched adult fist resting on the cloth, seen from above and in front (knuckles up), drawn as one closed shape
// so it never reads as separate finger blobs: the back of the hand, four knuckle bumps, the curled middle phalanges as
// a row of rounded rolls facing the camera, the thumb lying across them. Local space: the wrist at (0,0), the hand
// along +x, the thumb on the -y side (ts = -1) or +y side (ts = 1). s = torso-unit scale, grip 0..1 (1 = white-knuckled)
function peFist2D(ctx, x, y, ang, s, S, o = {}) {
    const ts = o.ts ?? -1, gr = o.grip ?? 1, INK = '#2a1810';
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * (ts < 0 ? 1 : -1)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const back = c => { c.beginPath(); c.moveTo(-6, -30); c.bezierCurveTo(30, -38, 62, -46, 84, -44); c.quadraticCurveTo(100, -40, 104, -22); c.lineTo(108, 30);
        c.quadraticCurveTo(104, 46, 86, 48); c.bezierCurveTo(56, 46, 22, 40, -6, 30); c.closePath(); };
    const rolls = [[-30, 21], [-8, 23], [15, 22], [36, 19]];   // the curled fingers (index .. little): y centre, width
    const roll = (c, [yc, w], g = 0) => { c.beginPath(); c.ellipse(112 - Math.abs(yc) * 0.12, yc, 20 + g, w / 2 + g, 0, 0, TAU); };
    const thumb = (c, g = 0) => { c.beginPath(); c.moveTo(26, -40 - g); c.bezierCurveTo(60, -54 - g, 96, -44 - g, 116 + g, -30); c.quadraticCurveTo(122 + g, -16, 110, -12 + g);
        c.bezierCurveTo(88, -18 + g, 54, -20 + g, 22, -16 + g); c.closePath(); };
    // contact shadow on the cloth
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(70,40,30,0.38)'; ctx.beginPath(); ctx.ellipse(70, 18, 78, 50, 0, 0, TAU); ctx.filter = 'blur(6px)'; ctx.fill(); ctx.restore();
    // ink
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    back(ctx); ctx.fill(); ctx.stroke(); for (const r of rolls) { roll(ctx, r, 3); ctx.fill(); }
    // skin: the back of the hand (lit from above), the rolls a little darker underneath
    const sk = ctx.createLinearGradient(0, -46, 0, 48); sk.addColorStop(0, S.light); sk.addColorStop(0.5, S.base); sk.addColorStop(1, ttHex(mix(S.base, S.dark, 0.4)));
    ctx.fillStyle = sk; back(ctx); ctx.fill();
    rolls.forEach((r, i) => { ctx.fillStyle = INK; roll(ctx, r, 2.4); ctx.fill();
        const g = ctx.createLinearGradient(96, 0, 132, 0); g.addColorStop(0, ttHex(mix(S.base, S.light, 0.35))); g.addColorStop(1, ttHex(mix(S.base, S.dark, 0.25 + 0.06 * i)));
        ctx.fillStyle = g; roll(ctx, r); ctx.fill();
        // the middle knuckle crease on each roll
        ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(114 - Math.abs(r[0]) * 0.12, r[0], r[1] * 0.3, -0.9, 0.9); ctx.stroke(); });
    // knuckles: the white of the grip on the bumps, the tendons fanning back to the wrist
    for (const [yc] of rolls) { ctx.fillStyle = col('#fff2e6', 0.2 + 0.25 * gr); ctx.beginPath(); ctx.ellipse(92, yc * 0.92, 9, 7, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.16 + 0.12 * gr); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, yc * 0.3); ctx.quadraticCurveTo(50, yc * 0.6, 84, yc * 0.9); ctx.stroke(); }
    // the thumb across the front of the index and middle fingers
    ctx.fillStyle = INK; thumb(ctx, 3); ctx.fill();
    const tg = ctx.createLinearGradient(0, -52, 0, -12); tg.addColorStop(0, S.light); tg.addColorStop(1, ttHex(mix(S.base, S.dark, 0.2))); ctx.fillStyle = tg; thumb(ctx); ctx.fill();
    ctx.fillStyle = 'rgba(255,238,228,0.7)'; ctx.beginPath(); ctx.ellipse(104, -27, 9, 5.5, -0.25, 0, TAU); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 1.2; ctx.stroke();   // nail
    ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(70, -42); ctx.quadraticCurveTo(74, -30, 70, -20); ctx.stroke();   // thumb joint
    ctx.restore();
}
// the arm spec for a custom 2D fist at the end of a rig arm (bare wrist from the cuff, then peFist2D)
function peFistArm(base, S, o = {}) {
    return Object.assign(base, { bareWrist: false, custom: (ctx, g, jx, jy) => {
        const wx = g.wx + jx, wy = g.wy + jy, a = g.fa, c0 = [g.wx - Math.cos(a) * 26, g.wy - Math.sin(a) * 26];
        ctx.save(); ctx.fillStyle = '#2a1810'; b5Cap(ctx, c0[0], c0[1], 25, wx + Math.cos(a) * 8, wy + Math.sin(a) * 8, 26, 3); ctx.fill();
        ctx.fillStyle = lg(ctx, wx, wy - 28, wx, wy + 28, [[0, S.light], [0.6, S.base], [1, ttHex(mix(S.base, S.dark, 0.35))]]); b5Cap(ctx, c0[0], c0[1], 25, wx + Math.cos(a) * 8, wy + Math.sin(a) * 8, 26); ctx.fill(); ctx.restore();
        peFist2D(ctx, wx + Math.cos(a) * 4, wy + Math.sin(a) * 4, a + (o.da || 0), o.s ?? 1, S, { ts: o.ts ?? -1, grip: o.grip ?? 1 });
        if (o.after) o.after(ctx, g, wx, wy);
    } });
}
// V4: a child's small hand seen from the back (dorsal view), resting palm-down on something (his cheek): a soft round
// palm, four short plump fingers together (dimples instead of knuckles), a short thumb at the side. Local space: the
// wrist at (0,0), the fingers along +x; the thumb on the -y side (ts = -1) or the +y side (ts = 1). curl 0..1 shortens
// the fingers as their tips bend over the surface; st = thumb stroke offset (local units)
function peKidHandBack(ctx, x, y, ang, s, S, o = {}) {
    const ts = o.ts ?? -1, cu = o.curl ?? 0.15, st = o.st || 0, INK = '#3a2218';
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * (ts < 0 ? 1 : -1)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const F = [[-22, 50, 16.5, -0.07], [-7, 57, 17.5, -0.02], [8, 53, 16.5, 0.03], [22, 43, 14.5, 0.09]].map(([y0, L, w, a]) => ({ y0, L: L * (1 - 0.28 * cu), w, a }));
    const palm = c => { c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(26, -29, 56, -32, 72, -30); c.quadraticCurveTo(80, -2, 74, 30); c.bezierCurveTo(52, 32, 24, 29, 0, 22); c.quadraticCurveTo(-6, 0, 0, -22); c.closePath(); };
    const fing = (c, f, g = 0) => { const x0 = 66, y0 = f.y0, x1 = x0 + Math.cos(f.a) * f.L, y1 = y0 + Math.sin(f.a) * f.L; b5Cap(c, x0, y0, f.w / 2 + g, x1, y1, f.w * 0.43 + g); return [x1, y1]; };
    const thumb = (c, g = 0) => b5Cap(c, 18, -20, 13 + g, 58 + st, -38 - 0.3 * st, 9 + g);
    // ink: everything grown, then the fill on top (so the outline wraps the union; each finger re-inked at its edge)
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; thumb(ctx, 2.6); ctx.fill(); palm(ctx); ctx.fill(); ctx.stroke();
    for (const f of F) { fing(ctx, f, 2.6); ctx.fill(); }
    const sk = (k = 0) => { const g = ctx.createLinearGradient(0, -34, 0, 34); g.addColorStop(0, ttHex(mix(S.light, S.base, 0.2 + k))); g.addColorStop(0.55, ttHex(mix(S.base, S.dark, k))); g.addColorStop(1, ttHex(mix(S.base, S.dark, 0.3 + k))); return g; };
    ctx.fillStyle = sk(0.05); thumb(ctx); ctx.fill();
    ctx.fillStyle = sk(); palm(ctx); ctx.fill();
    F.forEach((f, i) => { ctx.fillStyle = INK; fing(ctx, f, 1.6); ctx.fill(); ctx.fillStyle = sk(0.04 * i); const tip = fing(ctx, f); ctx.fill();
        // a tiny nail and the knuckle crease of a child's finger
        ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(f.a); ctx.fillStyle = 'rgba(255,238,230,0.8)'; ctx.beginPath(); ctx.ellipse(-6, 0, 6.5, f.w * 0.28, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
        const mx = 66 + Math.cos(f.a) * f.L * 0.48, my = f.y0 + Math.sin(f.a) * f.L * 0.48; ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx - 1, my - f.w * 0.3); ctx.quadraticCurveTo(mx + 2, my, mx - 1, my + f.w * 0.3); ctx.stroke(); });
    // dimples where the knuckles will be, a soft light along the back of the hand
    for (const f of F) { ctx.fillStyle = col(S.dark, 0.22); ctx.beginPath(); ctx.ellipse(62, f.y0 * 0.95, 2.6, 2, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = col('#fff4ea', 0.22); ctx.beginPath(); ctx.ellipse(34, -6, 26, 12, -0.08, 0, TAU); ctx.fill();
    // the thumb's nail
    ctx.save(); ctx.translate(58 + st, -38 - 0.3 * st); ctx.rotate(-0.42); ctx.fillStyle = 'rgba(255,238,230,0.75)'; ctx.beginPath(); ctx.ellipse(-4, -1, 5, 3.5, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
}
// his other arm: hangs from the shoulder, the forearm forward under the table onto his thigh (drawn in the body pass,
// so the table covers the hand)
function peDadLapArm(br = 0.5) { return { hand: [250, 470 + 6 * br], elbow: [312, 330 + 4 * br], ang: 1.9, curl: [0.5, 0.55, 0.6, 0.6], tcurl: 0.4, tang: 0.5, behind: true }; }
// ============================================================================ E1: wide, the party goes on; he is frozen
const PE_E1_DAD = [[0, { smile: 0, cheek: 0, browIn: 0.72, browUp: 0.32, press: 0.5, jaw: 0.02, open: 1.06, wide: 0.12, pupil: 0.55, lookX: -0.08, lookY: 0.5, yaw: -0.12, pitch: 0.14, roll: 0.02, pallor: 0.36, sweat: 0.45, neck: 0.6, shoulders: 0.7, blink: 0 }],
    [1.2, { press: 0.65, pitch: 0.16, lookY: 0.52 }, { shape: 'slow' }]];
// V4 R2: Mia continues from the flashback's last image (36.0-36.92, her hand held out toward him across the cloth, her
// smile turning uncertain): she leans toward him, her hand out on the tablecloth toward his fist, the party horn put
// down on the table; she watches his face. The guests behind keep clapping and chatting.
const PE_E1_MIA = [[0, { smile: 0.18, cheek: 0.08, browUp: 0.75, browIn: 0.45, jaw: 0.05, press: 0.1, lookX: 0.55, lookY: 0.08, yaw: 0.3, pitch: 0.03, roll: 0.06 }],
    [0.7, { smile: 0.08, cheek: 0.02, browIn: 0.55, press: 0.25, jaw: 0.02, lookX: 0.6, lookY: 0.14, roll: 0.09 }, { shape: 'slow' }],
    [1.3, { lookX: 0.5, lookY: 0.24, pitch: 0.06 }, { shape: 'settle' }], [1.6, { lookX: 0.58, lookY: 0.1, pitch: 0.03 }, { shape: 'settle' }]];
const PE_HORN_TABLE = [404, 1244];   // where she put the horn down (E1, E4)
const PE_E1_FIST = [762, 1232];      // his fist on the cloth in the wide shots (clear of the caption band)
// R3: the near end of the party table, soft in the foreground (screen space, a little parallax): two paper plates
// with crumbs and forks, a cup with a straw, a folded napkin, the curl of a gift ribbon, confetti. Lit warm from the
// cake side (left), kept dark; nothing bright behind the caption text (y 1290-1490).
function peE1Near(ctx, t, cam) {
    const px = -(cam.x || 0) * 0.5, INK = '#2a1a12';
    soft(ctx, 'pe1near', 3.5, x => { x.save(); x.translate(px, 0); x.lineJoin = 'round'; x.lineCap = 'round';
        // the cloth: the same weave as the table, nearer and darker, rising from the bottom
        const cl = '#e6d3ae'; x.fillStyle = lg(x, 0, 1330, 0, 1920, [[0, 'rgba(40,26,18,0)'], [0.12, ttHex(mix(cl, '#1c120c', 0.74))], [0.5, ttHex(mix(cl, '#1c120c', 0.66))], [1, ttHex(mix(cl, '#120a06', 0.78))]]);
        x.fillRect(-200, 1330, 1480, 640);
        x.strokeStyle = 'rgba(150,80,40,0.12)'; x.lineWidth = 22; for (let k = -6; k <= 8; k++) { x.beginPath(); x.moveTo(540 + k * 120 * 0.7, 1400); x.lineTo(540 + k * 160, 1940); x.stroke(); }
        // warm pool from the cake side
        x.globalCompositeOperation = 'lighter'; x.fillStyle = rg(x, 120, 1620, 20, 620, [[0, 'rgba(255,170,90,0.16)'], [1, 'rgba(255,170,90,0)']]); x.fillRect(-200, 1330, 1480, 640); x.globalCompositeOperation = 'source-over';
        const plate = (cx, cy, rx, ry, seed, fork) => {
            x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(cx + 8, cy + 12, rx, ry, 0, 0, TAU); x.fill();
            x.fillStyle = '#968670'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
            x.fillStyle = '#ab9a80'; x.beginPath(); x.ellipse(cx, cy + 2, rx * 0.72, ry * 0.66, 0, 0, TAU); x.fill();
            x.strokeStyle = 'rgba(90,60,40,0.35)'; x.lineWidth = 2; for (let a = 0; a < TAU; a += 0.16) { x.beginPath(); x.moveTo(cx + Math.cos(a) * rx * 0.76, cy + Math.sin(a) * ry * 0.72); x.lineTo(cx + Math.cos(a) * rx * 0.96, cy + Math.sin(a) * ry * 0.95); x.stroke(); }
            const r = rngFrom(seed); for (let k = 0; k < 26; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.6; x.fillStyle = r() < 0.6 ? '#4a2a1a' : '#e8d8c4'; x.beginPath(); x.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, TAU); x.fill(); }
            x.fillStyle = '#4a2a1a'; x.beginPath(); x.ellipse(cx - rx * 0.2, cy, rx * 0.18, ry * 0.2, 0.2, 0, TAU); x.fill();   // a bit of cake left
            if (fork) { const [fx, fy, fa] = fork; x.save(); x.translate(fx, fy); x.rotate(fa); x.fillStyle = INK; x.fillRect(-3, -6, 190, 12); x.fillStyle = '#9aa0a8'; x.fillRect(0, -3.5, 186, 7);
                for (let k = -1.5; k <= 1.5; k++) { x.fillStyle = INK; x.fillRect(186, k * 7 - 3, 46, 6); x.fillStyle = '#9aa0a8'; x.fillRect(186, k * 7 - 1.8, 44, 3.6); } x.restore(); } };
        plate(230, 1715, 190, 62, 41, [150, 1760, -0.22]);
        plate(870, 1850, 170, 56, 77, [760, 1890, -0.05]);
        // a folded napkin
        x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.moveTo(470, 1830); x.lineTo(640, 1800); x.lineTo(690, 1870); x.lineTo(500, 1905); x.closePath(); x.fill();
        x.fillStyle = '#7d8fa0'; x.beginPath(); x.moveTo(460, 1818); x.lineTo(630, 1788); x.lineTo(680, 1858); x.lineTo(490, 1892); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
        x.strokeStyle = 'rgba(240,240,255,0.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(470, 1830); x.lineTo(660, 1825); x.stroke();
        // a paper cup with a straw (right), the lit side to the left
        { const cx = 960, by = 1700; x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(cx + 10, by + 6, 70, 18, 0, 0, TAU); x.fill();
          x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(cx + 18, 1560); x.lineTo(cx + 64, 1500); x.stroke(); x.strokeStyle = '#a24a4a'; x.lineWidth = 5; x.stroke();
          x.beginPath(); x.moveTo(cx - 62, 1560); x.lineTo(cx + 62, 1560); x.lineTo(cx + 50, by); x.lineTo(cx - 50, by); x.closePath();
          x.fillStyle = lg(x, cx - 62, 0, cx + 62, 0, [[0, '#9c8a76'], [0.5, '#6e6050'], [1, '#3e342c']]); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
          x.strokeStyle = 'rgba(120,60,70,0.55)'; x.lineWidth = 9; for (const yy of [1595, 1635, 1675]) { x.beginPath(); x.moveTo(cx - 58 + (yy - 1560) * 0.09, yy); x.lineTo(cx + 58 - (yy - 1560) * 0.09, yy); x.stroke(); }
          x.fillStyle = '#4a3020'; x.beginPath(); x.ellipse(cx, 1560, 62, 14, 0, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); }
        // the curl of a gift ribbon (bottom left)
        x.strokeStyle = INK; x.lineWidth = 16; const rib = () => { x.beginPath(); x.moveTo(-20, 1880); x.bezierCurveTo(60, 1820, 120, 1900, 70, 1930); x.moveTo(40, 1940); x.bezierCurveTo(120, 1860, 200, 1890, 180, 1960); }; rib(); x.stroke(); x.strokeStyle = '#8a3030'; x.lineWidth = 10; rib(); x.stroke();
        // confetti on the cloth
        const r = rngFrom(903); for (let k = 0; k < 40; k++) { const cx = r() * 1080, cy = 1500 + r() * 420; x.fillStyle = ['#8a6a2a', '#3a6a7a', '#7a4a6a', '#8a3a3a', '#6a7a3a'][k % 5]; x.save(); x.translate(cx, cy); x.rotate(r() * 3); x.fillRect(-6, -3, 12, 6); x.restore(); }
        x.restore(); });
}
function peE1Scene(ctx, t, lt, dur, o = {}) {
    const cam = o.cam, room = { warm: o.warm ?? 0.85, popT: 0, lit: 7, t, guests: o.guests ?? true, cakeX: 250 };
    soft(ctx, 'pe1bg', 3, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, room)));
    // him: frozen at the end of the table (sharp: the only thing in focus)
    const ex = peEx(PE_E1_DAD, lt, [], { sac: 0.25 }); ex.spasm = 0.05;
    const br = 0.5 + 0.12 * Math.sin(lt * 13) * (1 - peSt(lt, 0.8, 1.1)) ;
    const dadO = { P: PT_DAD, ex, Lt: ptLt(PT_LT.party, PT_LT.numb, 0.75), t, cx: o.dx ?? 826, cy: o.dy ?? 815, s: 0.76, twist: -0.3, lean: -0.03, armR: null, breath: br, breathK: 1, shrugL: 0.22, shrugR: 0.2 };
    dadO.armL = peDadTableArm(dadO.cx, dadO.cy, dadO.s, PE_E1_FIST[0], PE_E1_FIST[1], t, 1.6); dadO.armR = peDadLapArm(br);
    // Mia leaning toward him (slightly soft), her near hand flat on the cloth toward his fist, the other by the horn
    const mbr = 0.5 + 0.5 * Math.sin(lt * 3.6 + 0.4), miO = { P: PE_MIA0.crown === false ? PE_MIA : PE_MIA, ex: peEx(o.miaEx || PE_E1_MIA, lt, [1.05]), Lt: PT_LT.partyR, t, cx: o.mx ?? 520, cy: o.my ?? 880, s: 0.6, twist: 0.3, lean: 0.025 + 0.008 * mbr, breath: mbr, breathK: 1 };
    const rh = peToTorso(miO.cx, miO.cy, miO.s, 664 + 3 * Math.sin(lt * 1.3), 1252), lh = peToTorso(miO.cx, miO.cy, miO.s, 446, 1214);
    // both small hands lie flat on the cloth, seen from the back (the near one reaching toward his fist)
    const kh1 = (ts, da) => (c, g, jx, jy) => peKidHandBack(c, g.wx, g.wy, g.fa + da, 0.95, PT_SKIN_KID, { ts, curl: 0.12 });
    miO.armR = { sleeve: PT_MIA.sleeve, hand: rh, elbow: [rh[0] - 60, rh[1] - 60], bareWrist: false, custom: kh1(-1, -0.35) };
    miO.armL = { sleeve: PT_MIA.sleeve, hand: lh, elbow: [lh[0] - 50, lh[1] - 70], bareWrist: false, custom: kh1(-1, -0.6) };
    soft(ctx, 'pe1mia', 1.5, x => peMiaFig(x, cam, Object.assign({ pass: 'body' }, miO)));
    peFig(ctx, cam, Object.assign({ pass: 'body' }, dadO));
    soft(ctx, 'pe1tab', 2, x => layer(x, cam, 1, () => { ptTable(x, t, room); peHorn(x, PE_HORN_TABLE[0], PE_HORN_TABLE[1], 0.55, 0.3, 0, t, { droop: 1 }); }));
    soft(ctx, 'pe1miaA', 1.5, x => peMiaFig(x, cam, Object.assign({ pass: 'arms' }, miO)));
    peFig(ctx, cam, Object.assign({ pass: 'arms' }, dadO));
    ptConfetti(ctx, t, { warm: room.warm, n: 18, a: 0.8 });
    bd2Light(ctx, '#3a302c', ptRoomLights(cam, room));
    const P = bd2Scr(cam, 1, o.dx ?? 826, (o.dy ?? 815) + 60); peColdPool(ctx, P[0], P[1], 430 * cam.z, o.cold ?? 1);
    soft(ctx, 'pe1fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
    if (o.near !== false) peE1Near(ctx, t, cam);
}
shot(PE_T.a, PE_T.pov, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -10, y: 58, z: 1.24, r: 0 }], [dur, { x: 50, y: 54, z: 1.3, r: 0.004 }]], lt, t, 0.003);
    peE1Scene(ctx, t, lt, dur, { cam });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.075, bloom: 0.08 }, name: 'E1 wide: the party goes on, he is frozen' });

// ============================================================================ E2: his POV. The room will not hold still; the aunt leans in
// V4 R2: Mia (soft, behind the aunt) no longer celebrates: she watches him, worried, the horn lowered in her hands.
const PE_E2_MIA = [[0, { smile: 0.06, browUp: 0.8, browIn: 0.5, press: 0.2, lookX: 0.05, lookY: 0.12, yaw: 0.08, roll: 0.05, pitch: 0.04 }], [1.1, { browIn: 0.62, roll: 0.08, lookX: 0.1 }, { shape: 'slow' }]];
// V4: the aunt is already there at his right, half turned away, chatting and laughing with someone off right. She
// notices: the eyes first, the head a beat late, then the shoulders turn; she takes a half step in and leans down to
// him with her weight (the hips stay back, the chest comes forward), her near hand goes to his shoulder (out of frame
// below); the hair swings with the turn and settles. Her face changes as she reads his: the laugh drains, the brows
// lift and knit, she says his name.
const PE_E2_AUNT = [[0, { smile: 0.62, cheek: 0.5, squint: 0.3, jaw: 0.14, browUp: 0.25, lookX: 0.5, lookY: 0.05, yaw: 0.38, pitch: -0.02, roll: 0.05 }],
    [0.16, { jaw: 0.03, smile: 0.7 }], [0.27, { jaw: 0.12 }],
    [0.42, { lookX: -0.55, lookY: 0.3, smile: 0.5, cheek: 0.35, jaw: 0.02 }, { shape: 'snap', groups: ['eyes'] }],
    [0.62, { yaw: -0.18, roll: -0.02, pitch: 0.04, smile: 0.25, cheek: 0.15, squint: 0.1 }, { shape: 'ease' }],
    [0.95, { smile: 0.02, cheek: 0, squint: 0, browUp: 0.85, browIn: 0.62, jaw: 0.06, lookX: -0.48, lookY: 0.34, yaw: -0.34, roll: -0.1, pitch: 0.1 }, { shape: 'settle' }],
    [1.3, { jaw: 0.2, browIn: 0.72 }], [1.42, { jaw: 0.04 }], [1.56, { jaw: 0.15 }], [1.68, { jaw: 0.03, press: 0.2 }]];
function peAunt(lt, t) {
    const turn = easeInOut(peSt(lt, 0.52, 1.02), 2), step = peSt(lt, 0.7, 1.15), lean = easeOut(peSt(lt, 0.78, 1.4), 2), settle = Math.sin(Math.PI * peSt(lt, 1.1, 1.6)) * 0.25;
    const reach = easeInOut(peSt(lt, 0.9, 1.5), 2), br = 0.5 + 0.5 * Math.sin(lt * 4.1 + 1);
    const hand = [lerp(-300, -205, reach), lerp(560, 760, reach) + 6 * br], el = [lerp(-318, -340, reach), lerp(300, 380, reach)];
    return { cx: 905 - 60 * step - 30 * turn, cy: 800 + 30 * lean + 10 * Math.sin(Math.PI * step) - 4 * settle, twist: lerp(0.22, -0.4, turn), lean: -0.11 * lean + 0.02 * settle, breath: br,
        armL: { hand, elbow: el, ang: lerp(1.75, 1.95, reach), curl: [0.2, 0.22, 0.26, 0.3], tcurl: 0.2, tang: 0.45, spread: -0.3 },
        armR: { hand: [300 + 20 * turn, 600], elbow: [330, 320], ang: 1.5, curl: [0.3, 0.35, 0.4, 0.4], tcurl: 0.3 } };
}
shot(PE_T.pov, PE_T.mia, (ctx, lt, t, dur) => {
    const u = lt / dur, br = Math.sin(TAU * 2.4 * lt + 2 * fbm(t * 0.8, 61)), heave = 0.5 + 0.5 * br;   // fast shallow breaths: the view rises and falls
    const cam = { x: -20 + 26 * noise1(t * 1.4, 41), y: -50 - 16 * heave, z: 1.16 + 0.02 * heave + 0.04 * u, r: 0.012 * noise1(t * 1.1, 47) };
    const SB = pooled('pe2pov', W, H), sx = SB.getContext('2d'), room = { warm: 0.6, popT: 0, lit: 7, t, cakeX: 640, guests: [0, 1, 3] };
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H);
    layer(sx, cam, 0.6, () => ptRoomBack(sx, t, room));
    { const mbr = 0.5 + 0.5 * Math.sin(lt * 3.6);
      peMiaFig(sx, cam, { P: PE_MIA, ex: peEx(PE_E2_MIA, lt, [0.7]), Lt: PT_LT.party, t, cx: 440, cy: 800, s: 0.7, twist: 0.05, lean: 0.03, breath: mbr, breathK: 1,
          armR: { hand: [40, 400 + 4 * mbr], elbow: [205, 320], ang: -2.7, curl: [0.7, 0.75, 0.8, 0.85], tcurl: 0.5, tang: 0.6, spread: -0.4, hs: 0.8 },
          armL: { hand: [-50, 415 + 4 * mbr], elbow: [-205, 330], ang: -0.45, curl: [0.75, 0.8, 0.85, 0.9], tcurl: 0.5, tang: 0.6, spread: -0.4, hs: 0.8 } }); }
    layer(sx, cam, 1, () => ptTable(sx, t, room));
    bd2Light(sx, col(mix('#262a36', '#3a2a26', 0.6)), ptRoomLights(cam, room));
    // the eyes cannot hold it: each breath smears the frame sideways and splits it in two; the lights flare
    const swim = 0.5 + 0.5 * Math.sin(lt * 6.3 - 0.8), blurPx = 1 + 3.5 * swim, split = 10 + 26 * swim;
    ctx.save(); ctx.filter = `blur(${blurPx.toFixed(1)}px)`; ctx.drawImage(SB, -split * 0.4, 0);
    ctx.globalAlpha = 0.22; for (const k of [1, 2]) ctx.drawImage(SB, k * split * 0.5, -k * 2);   // the smear
    ctx.globalAlpha = 0.38; ctx.drawImage(SB, split * 0.7, -split * 0.12); ctx.restore();
    for (const dx of [-0.4, 0.7]) for (let k = 0; k < 7; k++) { const p = bd2Scr(cam, 1, 640 + (k - 3) * 34, 1000 - 6 * Math.abs(k - 3)); glow(ctx, p[0] + dx * split, p[1], (70 + 50 * swim) * (1 + 0.3 * heave), '#ffc070', dx < 0 ? 0.12 : 0.08); }
    { const p = bd2Scr(cam, 0.6, PT_ROOM_LAMP.x, PT_ROOM_LAMP.y); glow(ctx, p[0], p[1], 260 + 120 * swim, '#ffb468', 0.18); glow(ctx, p[0] + split, p[1], 200, '#ffb468', 0.1); }
    // the aunt, close at his right and out of focus (a nearer layer than the room: she shifts more with his breathing)
    const aex = peEx(PE_E2_AUNT, lt, [0.08, 1.12]), AU = peAunt(lt, t);
    soft(ctx, 'pe2aunt', 4, x => peFig(x, cam, Object.assign({ P: ptRoomCast().woman, ex: aex, Lt: PT_LT.partyR, t, s: 1.05, breathK: 1 }, AU), 1.3));
    vignette(ctx, 0.3 + 0.2 * heave, '8,6,16');
    ctx.fillStyle = `rgba(10,14,26,${0.03 + 0.05 * heave})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: t => peGrade(t, 0.28), vig: 0.95, grain: 0.085, bloom: 0.16 }, name: 'E2 his POV: the room smears with his breath; the aunt leans in' });

// ============================================================================ E3: Mia notices. "Dad?"
// V4 R2: continues from the end of the flashback (her reach across the table, the smile turning uncertain). No horn
// beat: the shot opens on her uncertain face, her hands pulled in together at her chest (the horn stays on the table).
// She quietly mouths "Dad?" early, every mouth shape held 5+ frames (lips together - D: lips parted, tongue-tip
// position - a: jaw open - d: closing - lips parted, waiting), with nothing else moving for that half second (no
// blink, no saccade, no hand motion); then the concern deepens: the brows knit, the eyes search his face.
const PE_E3_DAD = [0.5, 0.62, 0.78, 0.9];   // D - a - d - waiting (lips parted)
const PE_E3_MIA = [[0, { smile: 0.1, cheek: 0.05, squint: 0, browUp: 0.78, browIn: 0.38, press: 0.12, lookX: 0.55, lookY: 0.1, yaw: 0.22, roll: 0.03, pitch: 0.02 }],
    [0.3, { press: 0.32, jaw: 0, smile: 0.04, browUp: 0.85, browIn: 0.45 }, { shape: 'ease' }],
    [PE_E3_DAD[0] - 0.06, { jaw: 0.1, press: 0 }, { shape: 'snap' }], [PE_E3_DAD[1] - 0.06, { jaw: 0.38, smile: 0, browUp: 0.95 }, { shape: 'snap' }],
    [PE_E3_DAD[2] - 0.06, { jaw: 0.09 }, { shape: 'snap' }], [PE_E3_DAD[3] - 0.06, { jaw: 0.05, browUp: 1.0, browIn: 0.55, roll: 0.07, yaw: 0.25 }, { shape: 'ease' }],
    [1.25, { jaw: 0.02, press: 0.3, browIn: 0.78, browUp: 0.9, roll: 0.05, pitch: 0.1, lookY: 0.28, lookX: 0.48 }, { shape: 'slow' }]];
shot(PE_T.mia, PE_T.walk, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.04, r: 0.004 }], [dur, { x: 14, y: 20, z: 1.1, r: 0 }]], lt, t, 0.003);
    pv3PartyBg(ctx, cam, t, 'pe3bg', { warm: 0.72, blur: 7, depth: 0.4, dx: -160, dy: 40, sc: 1.45, room: { guests: [0, 2] } });
    const ex = peEx(PE_E3_MIA, lt, [0.18, 1.6], { sac: lt < 1.1 ? 0 : 1.4 });
    // breathing is held during the word; after it, a small catch and slightly faster breaths
    const br = lt < 0.36 ? 0.5 + 0.5 * Math.sin(lt * 4.6) : lt < 1.1 ? 0.5 + 0.5 * Math.sin(0.36 * 4.6) : 0.5 + 0.5 * Math.sin(0.36 * 4.6 + (lt - 1.1) * 5.4);
    const pull = easeInOut(peSt(lt, 1.12, 1.5), 2);   // after the word: the hands squeeze in a little tighter
    const mo = { P: PE_MIA, ex, Lt: ptLt(PT_LT.partyR, PT_LT.numb, 0.2), t, cx: 500, cy: 770, s: 1.3, twist: 0.2, lean: 0.01 + 0.01 * pull, breath: br, breathK: 1 };
    // she leans on the table edge: both forearms resting on the cloth (bent elbows, child length), the small hands lying
    // flat near each other, seen from the back; after the word the fingers draw in a little
    const kh = (ts, sq) => (c, g, jx, jy) => peKidHandBack(c, g.wx + jx, g.wy + jy, g.fa, 0.95, PT_SKIN_KID, { ts, curl: 0.2 + 0.35 * sq });
    const armR = { hand: [62 - 6 * pull, 372 + 3 * br], elbow: [205, 300], bareWrist: false, custom: kh(-1, pull) };
    const armL = { hand: [-66 + 6 * pull, 380 + 3 * br], elbow: [-208, 306], bareWrist: false, custom: kh(1, pull) };
    const body = peMiaFig(ctx, cam, Object.assign({ pass: 'body', armL, armR }, mo));
    // the table top in front of her (the same cloth as the wide shots), soft: the dress below the ribs goes behind it
    layer(ctx, cam, 1, () => { const F = body.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s); ctx.filter = 'blur(1.5px)';
        const cl = '#e6d3ae'; ctx.fillStyle = lg(ctx, 0, 290, 0, 900, [[0, ttHex(mix(cl, '#2a1a10', 0.42))], [0.08, ttHex(mix(cl, '#3a2414', 0.3))], [1, ttHex(mix(cl, '#1a100a', 0.55))]]);
        ctx.fillRect(-1400, 296, 2800, 1200); ctx.fillStyle = 'rgba(184,104,58,0.18)'; for (const yy of [330, 400, 500]) ctx.fillRect(-1400, yy, 2800, 8 + yy / 60);
        ctx.fillStyle = 'rgba(14,6,0,0.35)'; ctx.fillRect(-1400, 296, 2800, 14); ctx.restore(); });
    peMiaFig(ctx, cam, Object.assign({ pass: 'arms', armL, armR }, mo));
    // candle light from the cake below right, flickering on her
    glow(ctx, 900, 1500, 700, '#ffb060', 0.18 * bd2Flick(t, 3, 1));
    soft(ctx, 'pe3fg', 5, x => layer(x, cam, 1.5, () => ptCake(x, 860, 1820, 1.4, t, { lit: 7, warm: 0.8 })));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E3 Mia notices: the toot dies, she mouths "Dad?"' });

// ============================================================================ E4: she walks round behind the table to him, a step on every beat
const PE_E4_MIA = [[0, { smile: 0, browUp: 0.85, browIn: 0.55, press: 0.3, lookX: 0.5, lookY: 0.2, yaw: 0.3, pitch: 0.06, roll: 0.02 }],
    [0.9, { press: 0.45, browIn: 0.65, lookY: 0.25, yaw: 0.32 }], [1.5, { lookX: 0.4, lookY: 0.35, pitch: 0.1, press: 0.35 }, { shape: 'settle' }]];
const PE_E4_STEPS = [0, 1, 2, 3].map(k => PE_T.walk + k * BM.beat);
function peWalkX(lt, dur) { const n = 4, b = BM.beat; let x = 0; for (let k = 0; k < n; k++) x += smooth(clamp((lt - k * b + 0.08) / (b * 0.9))); return x / n; }
shot(PE_T.walk, PE_T.hand, (ctx, lt, t, dur) => {
    const wx = peWalkX(lt, dur), mx = lerp(500, 652, wx), stepPh = ((lt + 0.08) / BM.beat) % 1, bob = lt < BM.beat * 4 - 0.1 ? Math.abs(Math.sin(Math.PI * stepPh)) : 0;
    const cam = { x: lerp(-60, 120, smooth(clamp(lt / dur))), y: -40, z: 1.42, r: 0 };
    const room = { warm: 0.66, popT: 0, lit: 7, t, guests: [0, 1], cakeX: 250 };
    soft(ctx, 'pe4bg', 3, x => { layer(x, cam, 0.6, () => { ptRoomBack(x, t, room);
        ptRoomGuests(x, t, [2, 3]); }); });
    // her horn, left on the table where she sat
    const ex = peEx(PE_E4_MIA, lt, [0.62]);
    const sw = Math.sin(TAU * ((lt + 0.08) / (2 * BM.beat))), arm = sd => ({ hand: [sd * 170 + 50 * sw * sd, 560], ang: Math.PI / 2 - sd * 0.1 + 0.2 * sw, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.5 });
    const Lk = 0.9 + 0.08 * Math.exp(-Math.pow((mx - 540) / 90, 2));
    peFig(ctx, cam, { P: PE_MIA, ex, Lt: Object.assign({}, PT_LT.partyR, { k: Lk }), t, cx: mx, cy: 790 + 14 * bob, s: 0.6, twist: 0.42, lean: 0.06 - 0.02 * bob, breathK: 1, armL: arm(-1), armR: arm(1), head: { dy: 4 * bob } });
    // him, at the end of the table, still not here
    const dadO = { P: PT_DAD, ex: peEx(PE_E1_DAD, 1.6 + lt, [], { sac: 0.2 }), Lt: ptLt(PT_LT.party, PT_LT.numb, 0.7), t, cx: 826, cy: 815, s: 0.76, twist: -0.3, lean: -0.03, armR: null, breath: 0.5 + 0.1 * Math.sin(lt * 12), breathK: 1, shrugL: 0.22, shrugR: 0.2 };
    dadO.armL = peDadTableArm(826, 815, 0.76, PE_E1_FIST[0], PE_E1_FIST[1], t, 1.4); dadO.armR = peDadLapArm(dadO.breath);
    peFig(ctx, cam, Object.assign({ pass: 'body' }, dadO));
    layer(ctx, cam, 1, () => { ptTable(ctx, t, room); peHorn(ctx, PE_HORN_TABLE[0], PE_HORN_TABLE[1], 0.55, 0.3, 0, t, { droop: 1 }); });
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
const PE_E6_DAD = [[0, { browIn: 0.75, browUp: 0.35, press: 0.5, lookX: 0.25, lookY: 0.5, yaw: -0.15, pitch: 0.14, pallor: 0.3, sweat: 0.4, neck: 0.5, open: 1.04, pupil: 0.65 }],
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
    // his arms: the near one hangs by his side (she holds its sleeve), the far one rests forward on his thigh (both
    // finish below the table edge in the foreground)
    const dbr = dad.breath;
    dad.armL = { hand: [-236, 520 + 4 * dbr], elbow: [-312, 300], ang: 1.55, curl: [0.45, 0.5, 0.55, 0.55], tcurl: 0.35, tremor: 0.6 };
    dad.armR = { hand: [228, 520 + 5 * dbr], elbow: [318, 310], ang: 1.75, curl: [0.5, 0.55, 0.6, 0.6], tcurl: 0.4 };
    const chairY = lerp(1000, 940, rise);
    layer(ctx, cam, 0.9, () => peChairBack(ctx, 250, chairY, 1.05));
    let D; ptWithEyeFx(peEyeFx(t, peFire(t), 0), () => { D = peFig(ctx, cam, dad); });
    // her near hand holds his sleeve for balance (the hand stays on the sleeve while her body rises: the arm takes it);
    // her far hand pushes down on the chair's top rail
    const mf = { P: PE_MIA, ex: peEx(PE_E6_MIA, lt, [1.55]), Lt: Object.assign({}, PT_LT.partyR, { k: 0.98 }), t, cx: 330, cy: my, s: 0.95, twist: 0.32, lean: 0.03 + wob, breathK: 1.2 };
    const onArm = easeInOut(peSt(lt, b * 2.5, b * 3.3), 2), sh = [612, 1352 + 4 * dbr], seat = [452, 1430];
    const gW = [lerp(seat[0], sh[0], onArm), lerp(seat[1], sh[1], onArm)], g = peToTorso(mf.cx, mf.cy, mf.s, gW[0], gW[1]);
    const railW = [205, 1425], rl = peToTorso(mf.cx, mf.cy, mf.s, railW[0], railW[1]), lift = easeInOut(peSt(lt, b * 2.6, b * 3.4), 2);
    const rlH = [lerp(rl[0], -160, lift), lerp(rl[1], 470, lift)];
    mf.armR = { hand: g, elbow: [lerp(250, 200, onArm), lerp(300, 335, onArm)], ang: lerp(1.2, 0.25, onArm), curl: [lerp(0.4, 0.16, onArm), lerp(0.45, 0.16, onArm), lerp(0.6, 0.2, onArm), lerp(0.62, 0.24, onArm)], tcurl: 0.2, tang: 0.35, spread: -0.45, hs: 0.8 };
    { const e = peIk([-176, 60], rlH, 230, 215); mf.armL = { hand: rlH, elbow: e, ang: lerp(-0.2, 1.4, lift), curl: [lerp(1.1, 0.4, lift), lerp(1.15, 0.45, lift), lerp(1.2, 0.5, lift), lerp(1.2, 0.5, lift)], tcurl: 0.6, tang: 0.7, hs: 0.8 }; }
    peMiaFig(ctx, cam, mf);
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
    peMiaFig(ctx, cam, { P: PE_MIA, ex: peEx(PE_E7_MIA, lt, []), Lt: ptLt(PT_LT.partyR, PT_LT.numb, 0.12), t, cx: 430, cy: 790 - 14 * bi, s: 1.42, twist: 0.26, lean: -0.01 * bi, breath: bi, breathK: 1.6, shrugL: 0.28 * bi, shrugR: 0.26 * bi, armL: hand, armR: { hand: [175, 560 - 10 * bi], elbow: [232, 300 - 8 * bi], ang: 1.5, curl: [0.3, 0.34, 0.38, 0.4], tcurl: 0.3, hs: 0.8 } });
    glow(ctx, 260, 1600, 700, '#ffb060', 0.16 * bd2Flick(t, 3, 1));
    // his shoulder and cheek in the foreground right, out of focus: it rises a beat behind hers and comes down with her
    soft(ctx, 'pe7dad', 5, x => peFig(x, cam, { P: PT_DAD, ex: peEx(PE_E7_DAD, lt, [], { sac: 0 }), Lt: ptLt(PT_LT.party, PT_LT.numb, 0.4), t, cx: 1130, cy: 760 - 22 * bd, s: 2.0, twist: -0.7, lean: 0.05, breath: bd, breathK: 1.4, shrugL: 0.3 * bd + 0.15, shrugR: 0.3 * bd + 0.15, armL: null, armR: null }, 1.15));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E7 she breathes slowly, her hand on her chest; his shoulder follows' });

// ============================================================================ E8: grounding: she names the room, one thing at a time
const PE_E8_TG = [[0.0, -0.4, 0.6, -0.1], [0.62, -0.5, -0.45, -0.22], [1.25, -0.62, -0.02, -0.22]];   // [lt, lookX, lookY, yaw]: the candles, the balloons, then her (just out of frame left)
const PE_E8_DAD = [[0, { browIn: 0.6, browUp: 0.4, press: 0.35, lookX: -0.1, lookY: 0.5, yaw: -0.1, pitch: 0.1, pallor: 0.22, sweat: 0.3, open: 1.06, pupil: 0.6 }],
    ...PE_E8_TG.map(([tt, lx, ly, yw], i) => [tt + 0.16, { lookX: lx, lookY: ly, yaw: yw, pitch: ly * 0.12, browIn: 0.6 - 0.1 * i, browUp: 0.4 + 0.08 * i, press: 0.35 - 0.06 * i }, { shape: 'settle' }]), [1.7, { pupil: 0.5 }]];
const PE_E8_MIA_UNUSED = [[0, { browUp: 0.7, browIn: 0.3, lookX: -0.1, lookY: 0.5, yaw: 0.35, pitch: 0.08, jaw: 0.06 }], [0.25, { jaw: 0.0 }], [0.62, { lookX: 0.2, lookY: -0.5, pitch: -0.08, jaw: 0.08 }, { shape: 'settle' }],
    [0.85, { jaw: 0 }], [1.2, { lookX: 0.5, lookY: 0.0, pitch: 0, smile: 0.25, jaw: 0.06 }, { shape: 'settle' }], [1.45, { jaw: 0, smile: 0.3 }]];
// her pointing hand, from the left edge (she is just out of frame): the candles, the balloons, then it withdraws
function pePointHand(ctx, tgt, rot, s, t, back = 0) {
    const H0 = azPointHand({ x: 0, y: 0, s: 1, rot: 0, t, skin: PT_SKIN_KID, cuff: PT_MIA.sleeve }), tip = azhTip(H0, 0), ux = -Math.sin(rot), uy = Math.cos(rot);
    const ox = tgt[0] - (Math.cos(rot) * tip[0] - Math.sin(rot) * tip[1]) * s + ux * back, oy = tgt[1] - (Math.sin(rot) * tip[0] + Math.cos(rot) * tip[1]) * s + uy * back;
    const ho = azPointHand({ x: ox, y: oy, s, rot, t, skin: PT_SKIN_KID, cuff: PT_MIA.sleeve, lx: 0.6 });
    azHandShadow(ctx, ho, -30, 40, 18, 0.22); azHandBack(ctx, ho);
}
const PE_E8_TS = 1;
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
    // her hand arrives (0.05-0.5), settles and presses (0.45-0.8); his head gives a few degrees into it a beat later
    const rin = easeOut(peSt(lt, 0.05, 0.5), 2), press = easeInOut(peSt(lt, 0.42, 0.8), 2), give = easeInOut(peSt(lt, 0.7, 1.35), 2);
    const dex = peEx(PE_E8_DAD, lt, [0.58]); dex.roll = (dex.roll || 0) - 0.06 * give;  dex.pitch = (dex.pitch || 0) + 0.02 * give;
    let Dres; ptWithEyeFx(peEyeFx(t, peFire(t), peCand(t)), () => { Dres = peFig(ctx, cam, { P: PT_DAD, ex: dex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.35 + 0.25 * u), t, cx: 660, cy: 820, s: 1.42, twist: -0.3, lean: 0, breath, breathK: 1.3,
        armL: null, armR: null, shrugL: 0.1 * breath + 0.12 * (1 - give), shrugR: 0.1 * breath + 0.1 * (1 - give) }); });
    soft(ctx, 'pe8fg', 5, x => layer(x, cam, 1.4, () => ptCake(x, 960, 2060, 1.5, t, { lit: 7, warm: 0.85 })));
    // V4 R2 staging: Mia kneels on the chair beside him, frame left. She is IN the shot as a soft foreground: the back and
    // side of her head (pigtail, crown, the edge of her cheek and ear) and her shoulder at the lower-left edge. Her arm
    // goes from that shoulder up and across to his face with a bent elbow (under his chin); the small hand, seen from
    // the back, lies along his cheek and jaw: the heel on the jaw near the chin, the short fingers together pointing
    // toward his ear (diagonal, following the jawline), the thumb toward his cheekbone. He leans into it; her thumb strokes.
    // R3: everything for her arm and hand is drawn in SCREEN space at her (nearer) scale: a 7-year-old's hand is about
    // half his chin-to-brow height (~160 px long, ~80 px wide here); the sleeve ~95 px at the upper arm, ~80 px at the
    // forearm, a ~62 px cuff. She stands on her chair beside him, so her shoulder is high (about (330, 1190)) and the arm
    // is short: shoulder -> a gently bent elbow low by his collar -> the forearm up to his cheek.
    const F = Dres.f, mb = 0.5 + 0.5 * Math.sin(lt * 3.3 + 0.6);
    const toScr = (x, y) => { let r; layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
        const q = ctx.getTransform().transformPoint(new DOMPoint(...peFacePt(Dres, PT_DAD, dex, x, y))); r = [q.x, q.y]; ctx.restore(); }); return r; };
    if (window.PE_DBG8) { const o = {}; for (const [x, y] of [[0, 0], [-64, 0], [0, 122], [0, 250], [-170, 0], [-72, 163], [-120, 59]]) o[x + ',' + y] = toScr(x, y).map(Math.round); window.PE_DBG8 = o; }
    // the palm on his screen-left cheek, below the cheekbone, over the edge of the beard; the fingers up and back toward
    // his ear; the heel low on the cheek (clear of the mouth corner)
    const heel = toScr(-88 + 2 * press, 168 - 3 * press), tipD = toScr(-158, 72), angC = Math.atan2(tipD[1] - heel[1], tipD[0] - heel[0]);
    const off = 1 - rin, HS = 1.34;
    const W0 = [heel[0] - 120 * off, heel[1] + 190 * off], a0 = lerp(angC - 0.35, angC, rin);
    const Sh = [306 + 8 * rin, 1296 - 12 * rin + 4 * mb], El = [436 - 40 * off, 1300 - 14 * rin + 3 * mb];
    const cuffE = [W0[0] - Math.cos(a0) * 36, W0[1] - Math.sin(a0) * 36];   // the cuff ends just short of the heel of the hand
    // her head and shoulder (soft: nearer than his face), at the left; she breathes and rises a little as she reaches
    const hx = 120 + 8 * rin, hy = 955 - 16 * rin + 4 * mb;
    soft(ctx, 'pe8mia', 6, x => { const Lt = PT_LT.partyR, hair = PT_MIA.hairCol, sl = PT_MIA.sleeve;
        x.fillStyle = lg(x, 0, 1120, 0, 1920, [[0, ttHex(mix(sl, '#ffe6a0', 0.15))], [1, ttHex(mix(sl, '#3a2410', 0.4))]]);
        x.beginPath(); x.moveTo(-80, 1150); x.bezierCurveTo(60, 1110, 240, 1120, Sh[0] + 40, Sh[1] - 20); x.bezierCurveTo(Sh[0] + 90, Sh[1] + 60, Sh[0] + 70, 1700, Sh[0] + 30, 1960); x.lineTo(-80, 1960); x.closePath(); x.fill();
        x.strokeStyle = '#3a2218'; x.lineWidth = 6; x.stroke();
        x.fillStyle = PT_MIA.collar; x.beginPath(); x.ellipse(hx + 30, hy + 215, 130, 36, -0.1, Math.PI, TAU); x.fill();
        x.fillStyle = PT_SKIN_KID.base; x.beginPath(); x.ellipse(hx + 120, hy + 110, 80, 115, -0.5, 0, TAU); x.fill();   // neck and jaw edge
        x.fillStyle = PT_SKIN_KID.light; x.beginPath(); x.ellipse(hx + 192, hy + 25, 40, 56, -0.3, 0, TAU); x.fill();     // her ear
        x.fillStyle = PT_SKIN_KID.dark; x.beginPath(); x.ellipse(hx + 197, hy + 29, 19, 30, -0.3, 0, TAU); x.fill();
        x.fillStyle = rg(x, hx + 60, hy - 120, 20, 300, [[0, ttHex(mix(hair, '#e0a070', 0.3))], [0.6, hair], [1, ttHex(mix(hair, '#1a0e08', 0.45))]]);
        x.beginPath(); x.ellipse(hx, hy, 200, 225, 0.2, 0, TAU); x.fill(); x.strokeStyle = '#2a170c'; x.lineWidth = 6; x.stroke();
        x.strokeStyle = 'rgba(40,20,10,0.35)'; x.lineWidth = 4; for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(hx + 30 + k * 14, hy - 210); x.quadraticCurveTo(hx + 80 + k * 40, hy - 40, hx + 40 + k * 50, hy + 200); x.stroke(); }
        const pt = [hx + 165, hy - 105 + 6 * Math.sin(lt * 2.1)];
        x.fillStyle = rg(x, pt[0], pt[1], 10, 120, [[0, ttHex(mix(hair, '#e0a070', 0.25))], [1, ttHex(mix(hair, '#1a0e08', 0.3))]]);
        x.beginPath(); x.ellipse(pt[0] + 50, pt[1] - 10, 88, 58, -0.5, 0, TAU); x.fill(); x.strokeStyle = '#2a170c'; x.lineWidth = 5; x.stroke();
        x.fillStyle = PT_MIA.tie; x.beginPath(); x.ellipse(pt[0] - 16, pt[1] + 8, 19, 25, -0.5, 0, TAU); x.fill();
        peCrownAt(x, hx + 28, hy - 195, 1.2, 0.22, Lt, t);
    });
    // contact: a soft shadow on his cheek under and below the hand, and the beard pressed a little at the palm's edge
    if (rin > 0.5) { const k = clamp((rin - 0.5) * 2) * (0.5 + 0.5 * press), cx_ = heel[0] + Math.cos(angC) * 70 + 10, cy_ = heel[1] + Math.sin(angC) * 70 + 16;
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, cx_, cy_, 6, 120, [[0, `rgba(96,52,38,${0.45 * k})`], [1, 'rgba(110,60,44,0)']]);
        ctx.beginPath(); ctx.ellipse(cx_, cy_, 120, 70, angC, 0, TAU); ctx.fill();
        ctx.strokeStyle = `rgba(40,22,14,${0.35 * k})`; ctx.lineWidth = 7; ctx.beginPath();
        const nx = -Math.sin(angC), ny = Math.cos(angC); ctx.moveTo(heel[0] + nx * 50, heel[1] + ny * 50); ctx.quadraticCurveTo(heel[0] + Math.cos(angC) * 80 + nx * 56, heel[1] + Math.sin(angC) * 80 + ny * 56, heel[0] + Math.cos(angC) * 150 + nx * 44, heel[1] + Math.sin(angC) * 150 + ny * 44); ctx.stroke(); ctx.restore(); }
    // the sleeve: one inked silhouette (upper arm + forearm), each part shaded across its own axis (lit on the upper side,
    // a form shade on the lower), folds at the inside of the elbow, a ribbed cuff
    { const base = ttHex(mix(PT_MIA.sleeve, '#b07a18', 0.28)), INK = '#2e1c10';
      const caps = [[Sh[0], Sh[1], 48, El[0], El[1], 42], [El[0], El[1], 41, cuffE[0], cuffE[1], 33]];
      ctx.save(); ctx.fillStyle = INK; for (const q of caps) { b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5], 5); ctx.fill(); }
      for (const q of caps) { const an = Math.atan2(q[4] - q[1], q[3] - q[0]), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)], sg = n[1] < 0 ? 1 : -1, r = Math.max(q[2], q[5]), mx = (q[0] + q[3]) / 2, my = (q[1] + q[4]) / 2;
          ctx.fillStyle = lg(ctx, mx + n[0] * sg * r, my + n[1] * sg * r, mx - n[0] * sg * r, my - n[1] * sg * r, [[0, ttHex(mix(base, '#ffe8a8', 0.32))], [0.45, base], [0.8, ttHex(mix(base, '#4a2a08', 0.32))], [1, ttHex(mix(base, '#3a2006', 0.45))]]);
          b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5]); ctx.fill(); }
      // elbow folds radiating from the inner side of the bend
      const u1 = Math.atan2(Sh[1] - El[1], Sh[0] - El[0]), u2 = Math.atan2(cuffE[1] - El[1], cuffE[0] - El[0]), mid = Math.atan2(Math.sin(u1) + Math.sin(u2), Math.cos(u1) + Math.cos(u2));
      const inn = [El[0] + Math.cos(mid) * 22, El[1] + Math.sin(mid) * 22]; ctx.strokeStyle = 'rgba(70,40,8,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const dA of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] + Math.cos(mid + dA) * 20, inn[1] + Math.sin(mid + dA) * 20, inn[0] + Math.cos(mid + dA * 1.3) * 42, inn[1] + Math.sin(mid + dA * 1.3) * 42); ctx.stroke(); }
      // the ribbed cuff
      const fa = Math.atan2(cuffE[1] - El[1], cuffE[0] - El[0]), c0 = [cuffE[0] - Math.cos(fa) * 34, cuffE[1] - Math.sin(fa) * 34];
      ctx.fillStyle = INK; b5Cap(ctx, c0[0], c0[1], 35, cuffE[0], cuffE[1], 32, 4.5); ctx.fill(); ctx.fillStyle = ttHex(mix(base, '#000000', 0.16)); b5Cap(ctx, c0[0], c0[1], 35, cuffE[0], cuffE[1], 32); ctx.fill();
      ctx.strokeStyle = 'rgba(60,36,8,0.5)'; ctx.lineWidth = 2.2; const n = [-Math.sin(fa), Math.cos(fa)]; for (let k = -3; k <= 3; k++) { const px = (c0[0] + cuffE[0]) / 2 + n[0] * k * 9, py = (c0[1] + cuffE[1]) / 2 + n[1] * k * 9; ctx.beginPath(); ctx.moveTo(px - Math.cos(fa) * 14, py - Math.sin(fa) * 14); ctx.lineTo(px + Math.cos(fa) * 13, py + Math.sin(fa) * 13); ctx.stroke(); }
      // a short bare wrist from the cuff into the heel of the hand
      ctx.fillStyle = INK; b5Cap(ctx, cuffE[0], cuffE[1], 27, W0[0] + Math.cos(a0) * 10, W0[1] + Math.sin(a0) * 10, 28, 4); ctx.fill();
      ctx.fillStyle = lg(ctx, cuffE[0] - 28, 0, cuffE[0] + 28, 0, [[0, PT_SKIN_KID.light], [0.6, PT_SKIN_KID.base], [1, ttHex(mix(PT_SKIN_KID.base, PT_SKIN_KID.dark, 0.3))]]);
      b5Cap(ctx, cuffE[0], cuffE[1], 27, W0[0] + Math.cos(a0) * 10, W0[1] + Math.sin(a0) * 10, 28); ctx.fill(); ctx.restore(); }
    // her puffed shoulder sleeve over the top of the arm (soft, like her head: it is nearer still)
    soft(ctx, 'pe8puff', 4, x => { const sl = PT_MIA.sleeve; x.fillStyle = '#3a2218'; x.beginPath(); x.ellipse(Sh[0] - 22, Sh[1] - 8, 84, 74, -0.2, 0, TAU); x.fill();
        x.fillStyle = rg(x, Sh[0] - 40, Sh[1] - 40, 10, 100, [[0, ttHex(mix(sl, '#fff0b0', 0.25))], [0.7, sl], [1, ttHex(mix(sl, '#4a2a08', 0.3))]]); x.beginPath(); x.ellipse(Sh[0] - 22, Sh[1] - 8, 79, 69, -0.2, 0, TAU); x.fill(); });
    // the hand: back to camera, fingers together and gently curled over his cheek; the thumb forward toward his cheekbone
    { const stroke = Math.sin(lt * 2.6 - 0.8) * peSt(lt, 0.95, 1.3);
      peKidHandBack(ctx, W0[0], W0[1], a0, HS, PT_SKIN_KID, { ts: PE_E8_TS, curl: 0.34 + 0.12 * press, st: 7 * stroke });
      if (press > 0.05) { const m = [heel[0] + Math.cos(angC) * 150 + 30, heel[1] + Math.sin(angC) * 150 - 10]; ctx.save(); ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = rg(ctx, m[0], m[1], 2, 50, [[0, `rgba(255,220,190,${0.12 * press})`], [1, 'rgba(255,220,190,0)']]); ctx.fillRect(m[0] - 60, m[1] - 60, 120, 120); ctx.restore(); } }
    // the candles she names first, in the bottom left foreground
    glow(ctx, 900, 1760, 600, '#ffb060', (0.18 + 0.12 * Math.exp(-Math.pow((lt - 0.3) / 0.3, 2))) * bd2Flick(t, 3, 1));
}, { post: { grade: t => peGrade(t, 0.22), vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'E8 grounding: candles, balloons, her crown' });


// ============================================================================ E9: ACCENT_2. Five hits: his eyes, hers, the eyes meet
// his face very close; the eyes are the subject (fire still in the pupils, cold light); they rise on the second hit
const PE_E9_DAD = [[0, { browIn: 0.62, browUp: 0.42, press: 0.4, lookX: -0.12, lookY: 0.52, yaw: -0.1, pitch: 0.12, pallor: 0.22, sweat: 0.25, open: 1.06, pupil: 0.55 }],
    [0.12, { lookX: 0.1, lookY: 0.4 }, { shape: 'snap' }], [0.24, { lookX: -0.18, lookY: 0.46 }, { shape: 'snap' }],
    [0.36, { lookX: -0.3, lookY: 0.08, open: 1.14, browUp: 0.55, pitch: 0.06, pupil: 0.45 }, { shape: 'snap' }], [0.5, { lookX: -0.2, lookY: 0.14 }, { shape: 'snap' }],
    [0.6, { lookX: -0.32, lookY: 0.06, browIn: 0.5, press: 0.3, pupil: 0.38 }, { shape: 'slow' }]];
function peFire(t) { return t < PE_T.climb ? 0.85 : t < PE_HITS[0] ? lerp(0.85, 0.55, peSt(t, PE_T.climb, PE_HITS[0])) : t < PE_HITS[3] ? lerp(0.55, 0.38, peSt(t, PE_HITS[0], PE_HITS[3])) : lerp(0.38, 0, peSt(t, PE_HITS[3] + 0.04, PE_HITS[4])); }
function peCand(t) { let c = 0; [0.14, 0.26, 0.26, 0.55, 1].forEach((k, i) => { c = Math.max(c, k * easeOut(peSt(t, PE_HITS[i] - 0.01, PE_HITS[i] + 0.12), 2)); }); return t < PE_HITS[0] - 0.01 ? 0 : c; }
function peEyeFx(t, fire, cand) { return (c, ix, iy, R) => { if (fire > 0.01) pwWarEye(c, ix, iy, R, fire, t); if (cand > 0.01) ptEyeCandles(c, ix, iy, R, t, cand); }; }
shot(PE_HITS[0], PE_HITS[2], (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: -6, y: 4, z: 1.035, r: 0 }]], lt, t, 0.008);
    pv3PartyBg(ctx, cam, t, 'pe9bg', { warm: 0.4, blur: 12, depth: 0.3, dx: 200, dy: 300, sc: 2.2, room: { guests: [1, 2] } });
    const ex = peEx(PE_E9_DAD, lt, [], { sac: 0.5 }), u = peSt(lt, 0.3, 0.6);
    ptWithEyeFx(peEyeFx(t, peFire(t), peCand(t)), () => stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.3), t, cx: 470, cy: 900, s: 3.5, twist: -0.18, lean: 0, armL: null, armR: null, breathK: 0.6 }));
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
const PE_E9C_DAD = [[0, { browIn: 0.55, browUp: 0.55, press: 0.28, lookX: -0.36, lookY: 0.04, yaw: -0.14, pitch: 0.05, pallor: 0.18, sweat: 0.2, open: 1.14, pupil: 0.36 }], [0.12, { lookX: -0.28, lookY: 0.08 }, { shape: 'snap' }], [0.22, { lookX: -0.37, lookY: 0.03 }, { shape: 'snap' }],
    [0.36, { browIn: 0.22, browUp: 0.6, press: 0.12, open: 1.08, squint: 0.1, pallor: 0.05, sweat: 0.1, pupil: 0.15 }, { shape: 'slow' }],
    [0.8, { tear: 0.55, squint: 0.16, browIn: 0.32, press: 0.2 }, { shape: 'slow' }]];
shot(PE_HITS[3], PE_T.warm, (ctx, lt, t, dur) => {
    const snap = t >= PE_HITS[4] ? 1 : 0, ds = t - PE_HITS[4], pulse = snap ? 0.025 * Math.exp(-ds / 0.12) : 0;
    const cam = stCam([[0, { x: -10, y: 0, z: 1.0, r: 0 }], [dur, { x: -16, y: 6, z: 1.05, r: 0 }]], lt, t, 0.004); cam.z += pulse;
    const blur = snap ? lerp(4, 11, Math.exp(-ds / 0.06)) * 0 + 4 : 13;
    pv3PartyBg(ctx, cam, t, snap ? 'pe9cbgS' : 'pe9cbgB', { warm: lerp(0.45, 1, peSt(t, PE_HITS[3], PE_HITS[4] + 0.2)), blur, depth: 0.3, dx: 200, dy: 260, sc: 1.9, room: { guests: [1, 2] } });
    const ex = peEx(PE_E9C_DAD, lt, [], { sac: 0.1 }), x = peSt(t, PE_HITS[3] + 0.04, PE_HITS[4]);
    const Lt = ptLt(PT_LT.numb, PT_LT.party, lerp(0.35, 1, peSt(t, PE_HITS[3], PE_HITS[4] + 0.1)));
    const draw = c => ptWithEyeFx(peEyeFx(t, peFire(t), peCand(t)), () => stCU(c, cam, { P: PT_DAD, ex, Lt, t, cx: 500, cy: 880, s: 2.9, twist: -0.2, lean: 0, armL: null, armR: null, breathK: 0.8 }));
    if (snap) draw(ctx); else soft(ctx, 'pe9cdad', lerp(1.5, 3, x), draw);
    glow(ctx, 160, 1900, 1000, '#ffb060', (0.12 + 0.16 * x) * bd2Flick(t, 3, 1));
    if (snap) flash(ctx, 0.12 * Math.exp(-ds / 0.08), '255,220,170');
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.95, grain: 0.08, bloom: 0.12 }, name: 'E9c ACCENT_2: the eyes meet; fire becomes candles; focus snaps' });

// ============================================================================ E10: WARM two-shot. He breathes out; a tear; an unsure smile; she smiles back
const PE_E10_DAD = [[0, { browIn: 0.35, browUp: 0.55, press: 0.25, lookX: -0.5, lookY: 0.12, yaw: -0.28, pitch: 0.06, tear: 0.55, open: 1.06, squint: 0.14, pupil: 0.2 }],
    [0.55, { browIn: 0.2, press: 0, jaw: 0.08, pitch: 0.1, squint: 0.22, stream: 0.3 }, { shape: 'slow' }],
    [0.92, { jaw: 0, press: 0.35, pitch: 0.14, neck: 0.5 }, { shape: 'ease' }], [1.08, { press: 0.1, pitch: 0.09, neck: 0.2 }, { shape: 'ease' }],   // a small swallow
    [1.35, { smile: 0.2, cheek: 0.14, jaw: 0.02, browUp: 0.5, browIn: 0.28, stream: 0.55, asym: 0.3 }, { shape: 'slow' }],
    [1.7, { smile: 0.26, cheek: 0.2, squint: 0.24, roll: -0.05 }, { shape: 'settle' }]];
const PE_E10_MIA = [[0, { browUp: 0.55, browIn: 0.15, smile: 0.18, cheek: 0.1, lookX: 0.48, lookY: -0.12, yaw: 0.3, pitch: -0.04, roll: 0.03 }],
    [1.15, { smile: 0.62, cheek: 0.5, squint: 0.3, browUp: 0.7, roll: 0.08 }, { shape: 'settle' }], [1.6, { smile: 0.72, cheek: 0.6 }]];
function peTwoShot(ctx, cam, t, lt, o) {
    pv3PartyBg(ctx, cam, t, o.key, { warm: 1, blur: o.blur ?? 5, depth: 0.45, dx: 40, dy: 120, sc: 1.35, room: { guests: [0, 1, 2, 3] } });
    layer(ctx, cam, 0.9, () => peChairBack(ctx, o.mx - 60, 1020, 1.05));
    const D = peFig(ctx, cam, Object.assign({ Lt: PT_LT.party, t, cx: 760, cy: 780, s: 1.05, twist: -0.36, lean: -0.03, breathK: 1,
        armL: { hand: [-214, 470], elbow: [-306, 300], ang: 1.45, curl: [0.5, 0.55, 0.6, 0.6], tcurl: 0.4, tremor: o.dadTremor ?? 0.4 }, armR: { hand: [236, 480], elbow: [318, 300], ang: 1.7, curl: [0.5, 0.55, 0.6, 0.6], tcurl: 0.4 } }, o.dad));
    const M = peMiaFig(ctx, cam, Object.assign({ P: PE_MIA, Lt: PT_LT.partyR, t, cx: o.mx, cy: 820, s: 0.95, twist: 0.36, lean: 0.06, breathK: 1.1,
        armL: { hand: [-150, 450], elbow: [-232, 300], ang: 1.3, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3, hs: 0.8 }, armR: { hand: [160, 440], elbow: [240, 290], ang: 1.85, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3, hs: 0.8 } }, o.mia));
    soft(ctx, o.key + 'fg', 4, x => layer(x, cam, 1.2, () => { x.save(); x.translate(0, 360); ptTable(x, t, { warm: 1, lit: 7, cakeX: 140 }); x.restore(); }));
    bd2Light(ctx, '#e0c8b0', [{ x: 200, y: 1500, r: 1300, c: '#ffb060', k: 0.55 * bd2Flick(t, 3, 1) }, { x: 620, y: 560, r: 700, c: '#ffd8b0', k: 0.1 }], { bloom: false });
    glow(ctx, 160, 1560, 700, '#ffb060', 0.22 * bd2Flick(t, 3, 1));
    return { D, M };
}
shot(PE_T.warm, PE_T.hold, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 20, y: -40, z: 1.12, r: 0 }], [dur, { x: 30, y: -60, z: 1.2, r: 0 }]], lt, t, 0.002);
    // the long exhale: the chest drops, the shoulders come down, then breath again, slow
    const ex = (lt < 0.9 ? 1 - easeInOut(clamp(lt / 0.9), 2) : 0.35 * (0.5 - 0.5 * Math.cos(TAU * (lt - 0.9) / 1.85))) + (lt < 0.9 ? 0.05 * Math.sin(lt * 37) * Math.sin(Math.PI * lt / 0.9) : 0);   // the exhale shakes
    peTwoShot(ctx, cam, t, lt, { key: 'pe10', mx: 330,
        dad: { P: PT_DAD, ex: peEx(PE_E10_DAD, lt, [0.4]), breath: ex, breathK: 1.6, shrugL: 0.22 * ex, shrugR: 0.2 * ex, lean: -0.03 + 0.03 * (1 - ex) },
        mia: { ex: peEx(PE_E10_MIA, lt, [1.4]), breath: 0.5 + 0.2 * Math.sin(lt * 3.4) } });
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.88, grain: 0.07, bloom: 0.14 }, name: 'E10 warm: he breathes out; a tear; a first smile' });

