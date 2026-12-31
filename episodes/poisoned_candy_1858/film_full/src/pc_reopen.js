// ============================================================================
// THE POISONED CANDY · full film · the seller himself, twice:
//   F4  bt37 – bt40    late on Saturday, the stall half dark, one candle: he looks round, treats himself to one of his own sweets and is pleased with it
//   E1  bt120 – bt123  he lights the lantern: the grey goes warm; a jar is set down (bt121), the bow and the waistcoat are put straight (bt122)
//   E2  bt123 – bt126  he bends to a customer as small as the camera, smiles and holds out a striped peppermint
//   E3  bt126 – bt128  one move into that sweet; a child's hand takes it, his own lets go, a sleeve passes: it is frame 0 of the film
// ============================================================================
'use strict';
const RP = { f4: bt(37), f4b: bt(40), e1: bt(120), e2: bt(123), e3: bt(126), end: 60.0 };
const RPC = { head: 'billy', torso: 'vest', extra: 'apron', sleeve: 'roll', K: 'm', get skin() { return SKD.billy; }, col: {} };
const rpF = f => Object.assign({}, f);
// ---------------------------------------------------------------- F4
let RPQ4 = null, RPQ1 = null, RPQ2 = null;
function rpQ4() {
    if (RPQ4) return RPQ4; const M = [20, -648];                                                        // his lips, man units
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1184, 6, 4, 0.006, 0.18, 0, 2], [1200, 0, 8, -0.020, 0.06, 4, 4], [1211, 2, 4, -0.010, 0.10, 2, 10], [1221, 6, -2, 0.010, 0.16, 0, 14], [1232, 4, 6, 0.004, 0.14, 0, 4], [1246, -4, 2, -0.016, 0.10, 3, 0], [1258, 2, 6, 0.010, 0.13, 0, 2], [1272, 3, 7, 0.012, 0.14, 0, 2]]);
    const head = mrTab(['x', 'y', 's'], [[1184, 4, 6, 1], [1198, -6, -2, 1], [1209, -4, 0, 1], [1220, 6, 10, 1.01], [1228, 6, 4, 1], [1240, -2, -8, 1], [1250, -4, 0, 1], [1258, 0, 6, 1], [1272, 2, 8, 1]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[1184, 0.20, 0.15, 0.05], [1190, 0.18, 0.13, 0.05], [1199, -0.30, 0.03, -0.02], [1207, -0.26, 0.04, -0.02], [1219, 0.14, 0.08, 0.02], [1230, 0.10, -0.03, 0.03], [1241, 0.02, -0.10, -0.05], [1252, 0.12, 0.02, 0.04], [1262, 0.18, 0.06, 0.055], [1272, 0.17, 0.07, 0.05]]);
    const eyes = mrTab(['lx', 'ly'], [[1184, 0.30, 0.60], [1190, 0.26, 0.56], [1194, -0.55, 0.06], [1205, -0.62, 0.08], [1209, 0.20, 0.10], [1213, 0.24, 0.52], [1222, 0.10, 0.62], [1231, 0.05, 0.10], [1242, -0.15, -0.20], [1254, 0.30, 0.12], [1272, 0.32, 0.16]]);
    const face = seFaces([[1184, { smile: 0.40, cheek: 0.34, lidU: 0.92, lidL: 0.22, browOut: 0.34, browIn: 0.20 }], [1198, { smile: 0.16, cheek: 0.10, lidU: 1.02, lidL: 0.14, browOut: 0.10, browIn: -0.10, browPinch: 0.24, press: 0.30, skew: 0.14 }],
        [1207, { smile: 0.46, cheek: 0.42, lidU: 0.90, lidL: 0.36, browOut: 0.62, browIn: 0.30, browOutL: 0.3, press: 0.12, mR: 0.25 }], [1215, { smile: 0.30, cheek: 0.20, lidU: 0.86, lidL: 0.16, browOut: 0.42, browIn: 0.32, open: 0.40, upper: 0.10 }], [1222, { smile: 0.12, cheek: 0.10, lidU: 0.74, lidL: 0.16, browOut: 0.36, browIn: 0.32, open: 0.42, upper: 0.10 }],
        [1228, { smile: 0.06, press: 0.62, cheek: 0.20, lidU: 0.62, lidL: 0.24, browOut: 0.30, browIn: 0.30 }], [1238, { smile: 0.34, press: 0.44, cheek: 0.60, lidU: 0.46, lidL: 0.42, browOut: 0.56, browIn: 0.44 }], [1248, { smile: 0.52, press: 0.34, cheek: 0.74, lidU: 0.70, lidL: 0.44, browOut: 0.56, browIn: 0.34 }],
        [1258, { smile: 0.60, press: 0.26, cheek: 0.72, lidU: 0.86, lidL: 0.42, browOut: 0.50, browIn: 0.26 }], [1272, { smile: 0.62, press: 0.24, cheek: 0.74, lidU: 0.84, lidL: 0.44, browOut: 0.48, browIn: 0.24 }]]);
    const L = seHand([[1180, 150, -470, 210, -2.24, -1.46, 0.14, 'under'], [1190, 146, -478, 210, -2.22, -1.40, 0.14, 'under'], [1200, 140, -462, 210, -2.18, -1.52, 0.14, 'under'], [1210, 118, -508, 212, -2.24, -1.48, 0.12, 'under'], [1220, M[0] + 15, M[1] + 16, 200, -2.52, -1.42, 0.06, 'under'], [1225, M[0] + 9, M[1] + 7, 192, -2.58, -1.40, 0.04, 'under'], [1229, M[0] + 24, M[1] + 16, 200, -2.52, -1.38, 0.06, 'under'], [1236, 112, -604, 206, -2.50, -1.40, 0.06, 'soft'], [1244, 112, -664, 200, -2.62, -1.57, 0.04, 'twirl'], [1250, 116, -668, 200, -2.62, -1.20, 0.04, 'twirl'], [1256, 112, -665, 200, -2.62, -1.85, 0.04, 'twirl'], [1262, 120, -670, 200, -2.60, -1.45, 0.04, 'twirl'], [1272, 132, -662, 202, -2.56, -1.40, 0.05, 'twirl']], -1, { what: 'pinch', live: 0.016, pole: [0.75, 1, -0.10], gr: pcCandyR(MRKS, true) * 0.95, grip: f => 1 - smooth(span(f, 1225, 1232)) });
    const R = seHand([[1184, -262, 46, 160, 0.14, 0.08, 0.42, 'rest'], [1200, -256, 42, 160, 0.10, 0.04, 0.40, 'rest'], [1230, -262, 46, 160, 0.14, 0.08, 0.42, 'rest'], [1246, -260, 41, 160, 0.10, 0.03, 0.38, 'rest'], [1272, -262, 46, 160, 0.14, 0.08, 0.42, 'rest']], 1);
    // the twirl: finger and thumb sit on the waxed tip itself, wherever his head goes, and roll it
    const L2 = (f, t, St) => { const H = L(f, t, St), k = smoother(span(f, 1234, 1243)); if (k <= 0 || !St) return H; const tip = mrTip(St.head, St.face), roll = -1.57 + 0.45 * Math.sin((f - 1243) * 0.42), a = -2.66, p = KH.mix(H.p, MRP.twirl, k), off = mrOff({ s: MRKS * (1 + H.z / 2600), a, roll, pitch: 0.04, h: -1, K: 'm', p: MRP.twirl }, 'pinch'); return Object.assign({}, H, { x: lerp(H.x, tip[0] + 3 - off[0], k), y: lerp(H.y, tip[1] - off[1], k), a: mrAng(H.a, a, k), roll: lerp(H.roll, roll, k), pitch: lerp(H.pitch, 0.04, k), p }); };
    return RPQ4 = { body, head, look, eyes, face, blinks: [1194, 1234], R, L: L2, seed: 3 };
}
const RP4 = { in: 1221, shut: 1228 };
// the sweet in his cheek: a round weight under the skin that wanders from one side to the other while the jaw works round it
function rpBulge(g, C, s, k) {
    if (k <= 0.01) return; const p = gzP(C, s * 92, 108), R = 36; g.save(); g.fillStyle = rg(g, p[0] + 6, p[1] - 9, 3, R * 1.15, [[0, `rgba(255,214,170,${0.60 * k})`], [0.5, `rgba(240,170,130,${0.16 * k})`], [1, 'rgba(240,170,130,0)']]); ellipse(g, p[0], p[1], R * 1.15, R * 1.1); g.fill();
    g.strokeStyle = `rgba(90,34,24,${0.62 * k})`; g.lineCap = 'round'; g.lineWidth = 3.2; g.beginPath(); g.arc(p[0], p[1], R * 0.92, s > 0 ? 2.0 : 0.1, s > 0 ? 3.9 : 1.2); g.stroke(); g.fillStyle = rg(g, p[0] - s * 4, p[1] + R * 0.86, 2, R * 0.9, [[0, `rgba(90,34,24,${0.30 * k})`], [1, 'rgba(90,34,24,0)']]); ellipse(g, p[0], p[1] + R * 0.8, R, R * 0.5); g.fill(); g.restore();
}
let RPB4 = null;
function rpBack4() {
    if (RPB4) return RPB4; const c = mkCanvas(1240, 2040), x = c.getContext('2d'); x.save(); x.translate(70, 60); mrBackground(x, 21, 60, -40, 1.34, 0.10); x.save(); x.translate(560, 1720); x.scale(1.62, 1.62); pcStallBack(x, 21, { lx: 4000, ly: 0, ls: 0.86 }); x.restore(); x.restore();
    x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 0, 1240, 0, [[0, '#2c3258'], [0.55, '#4c4260'], [1, '#8a6248']]); x.fillRect(0, 0, 1240, 2040); x.globalCompositeOperation = 'source-over';
    const d = mkCanvas(1240, 2040), y = d.getContext('2d'); y.filter = 'blur(6px)'; y.drawImage(c, 0, 0); return RPB4 = d;
}
function rpShot4(ctx, t) {
    const f = t * 60, u = span(t, RP.f4, RP.f4b), Q = rpQ4(), St = bkState(Q, t, f, RPC), C = { x: 452 - 8 * u, y: 1836 + 6 * u, k: 1.86 + 0.05 * smooth(u) }, fl = 0.90 + 0.10 * fbm(t * 7, 11) + 0.05 * Math.sin(t * 23);
    ctx.drawImage(rpBack4(), -80 - 10 * u, -60); glow(ctx, 1010, 900, 640, '#ffa54a', 0.34 * fl);
    // what happens in his mouth
    const chew = smooth(span(f, 1231, 1238)), jaw = chew * Math.sin((t - bt(38)) * TAU / PCD0RP), side = lerp(1, -1, smoother(span(f, 1240, 1250))), kb = smooth(span(f, 1228, 1236));
    St.face.jawX = (St.face.jawX || 0) + 0.34 * jaw; St.face.press = clamp((St.face.press || 0) + 0.16 * Math.max(0, jaw)); St.face.swallow = 0.7 * Math.sin(Math.PI * span(f, 1262, 1272)); St.face.tw = 0.75 * smooth(span(f, 1243, 1250)) * (0.6 + 0.4 * Math.sin((f - 1243) * 0.42));
    const rU = pcCandyR(1, true) * MRKS * 0.95, inn = span(f, RP4.in - 1, RP4.shut), A = St.arms[1], a = A.G.tip(0), b = A.G.tip(4), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    St.overFace = (g, CC, e) => { if (f >= RP4.in && f < RP4.shut + 1) { const o = e.open || 0, p = gzP(CC, 2, JF.billy.my + 10), r = rU / 0.66 * lerp(1, 0.86, inn); g.save(); g.beginPath(); g.ellipse(p[0], p[1] + 8 * o, JF.billy.mw * 0.80, 6 + 44 * o, 0, 0, TAU); g.clip(); pcCandy(g, p[0] + 5 * (1 - inn), p[1] + 13 * (1 - inn) + 4, r, { rot: 1.4, tx: -0.2, ty: 0.2, lit: 0.6, cold: 0 }); g.fillStyle = `rgba(30,6,10,${0.62 * inn})`; g.fillRect(p[0] - 90, p[1] - 90, 180, 180); g.restore(); } rpBulge(g, CC, side >= 0 ? 1 : -1, kb * Math.abs(side)); };
    ctx.save(); mrCam(ctx, C); bkMan(ctx, t, St); bkFore(ctx, St.arms[0], t, [], RPC);
    bkFore(ctx, A, t, f < RP4.in ? [{ z: (a[2] + b[2]) / 2 - 6, draw: g => pcCandy(g, c[0], c[1], rU, { rot: 0.9 + 0.5 * Math.sin(f * 0.10), tx: 0.12 * Math.sin(f * 0.14), ty: -0.1, lit: 0.6, refl: 0.4 * Math.sin(f * 0.1) }) }] : [], RPC); ctx.restore();
    // near the lens: the candle on the counter, the jars it makes shine, the dark of the awning
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(64,62,110,0.62)'], [0.42, 'rgba(120,100,120,0.24)'], [0.75, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    rpNear4(ctx, t, fl, u); mrAir(ctx, t, 980, 1200, 0.7);
}
const PCD0RP = 60 / 136;
let RPN4 = null;
function rpNear4(ctx, t, fl, u) {
    if (!RPN4) { const c = mkCanvas(1240, 900), x = c.getContext('2d'); x.filter = 'blur(9px)'; x.fillStyle = lg(x, 0, 520, 0, 900, [[0, '#4a2a18'], [1, '#180c0c']]); x.fillRect(-40, 560, 1320, 400); pcJar(x, 150, 640, 250, 470, { seed: 3, kind: 0, fill: 0.55 }); pcJar(x, 392, 660, 170, 300, { seed: 6, kind: 1, fill: 0.4 }); x.fillStyle = '#c9a24a'; ellipse(x, 985, 640, 104, 26); x.fill(); x.fillStyle = lg(x, 940, 0, 1030, 0, [[0, '#c8b896'], [0.6, '#fff2d2'], [1, '#d8b888']]); x.fillRect(944, 420, 82, 222); ellipse(x, 985, 420, 41, 12); x.fill(); x.filter = 'none'; x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, 0, 1240, 0, [[0, 'rgba(14,10,34,0.66)'], [0.6, 'rgba(30,14,24,0.34)'], [1, 'rgba(60,20,10,0.10)']]); x.fillRect(0, 0, 1240, 900); RPN4 = c; }
    const x0 = -70 - 26 * u, y0 = 1130; ctx.drawImage(RPN4, x0, y0); const fx = x0 + 985, fy = y0 + 408; ctx.save(); ctx.filter = 'blur(5px)'; ctx.translate(fx, fy); ctx.rotate(0.05 * fbm(t * 5, 3)); ctx.scale(1, 0.92 + 0.14 * fl);
    ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(0, -132); ctx.bezierCurveTo(16, -84, 40, -44, 26, -10); ctx.quadraticCurveTo(0, 14, -26, -10); ctx.bezierCurveTo(-40, -44, -14, -84, 0, -132); ctx.fill(); ctx.fillStyle = '#fff0bc'; ctx.beginPath(); ctx.moveTo(0, -92); ctx.bezierCurveTo(9, -60, 22, -34, 14, -10); ctx.quadraticCurveTo(0, 4, -14, -10); ctx.bezierCurveTo(-22, -34, -8, -60, 0, -92); ctx.fill(); ctx.restore(); glow(ctx, fx, fy - 40, 330, '#ffb050', 0.42 * fl);
}
// ---------------------------------------------------------------- E1
function rpQ1() {
    if (RPQ1) return RPQ1; const J = [-150, -62];                                                       // where the jar will stand
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[3382, -92, 2, 0.020, 0.10, 0, 14], [3391, -94, 3, 0.016, 0.06, 0, 14], [3402, -84, 9, -0.018, -0.12, 6, 2], [3414, -60, 15, -0.030, -0.20, 0, 0], [3420, -50, 11, -0.026, -0.18, 2, 0], [3432, 2, 0, 0.0, 0.0, 8, 8], [3441, 4, -7, 0.004, 0.02, 12, 13], [3448, 4, -1, 0.004, 0.02, 2, 3], [3468, 2, 2, 0.002, 0.02, 0, 0]]);
    const head = mrTab(['x', 'y', 's'], [[3382, 6, 0, 1], [3392, 4, 2, 1], [3404, -6, 8, 1], [3415, -8, 13, 1], [3430, 0, 2, 1], [3441, 2, -8, 1], [3450, 2, -2, 1], [3468, 0, 0, 1]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[3382, 0.36, -0.08, 0.03], [3390, 0.32, -0.06, 0.02], [3401, -0.20, 0.13, -0.03], [3415, -0.26, 0.18, -0.045], [3428, -0.04, 0.12, 0.0], [3440, 0.02, -0.05, 0.03], [3452, -0.02, 0.0, 0.02], [3468, -0.02, 0.03, -0.02]]);
    const eyes = mrTab(['lx', 'ly'], [[3382, 0.60, -0.45], [3391, 0.52, -0.35], [3395, -0.40, 0.45], [3417, -0.42, 0.62], [3424, -0.05, 0.55], [3436, 0.0, 0.40], [3441, 0.05, -0.05], [3468, 0.0, 0.03]]);
    const face = seFaces([[3382, { smile: 0.06, press: 0.22, lidU: 0.98, browOut: 0.10 }], [3396, { smile: 0.10, press: 0.20, lidU: 0.86, lidL: 0.12, browPinch: 0.12 }], [3416, { smile: 0.16, press: 0.26, lidU: 0.82, lidL: 0.14, browPinch: 0.10 }], [3430, { smile: 0.10, press: 0.40, lidU: 0.84, browOut: 0.10 }], [3441, { smile: 0.14, press: 0.42, lidU: 0.96, lidL: 0.12, browOut: 0.34, browIn: 0.24 }], [3450, { smile: 0.66, cheek: 0.60, lidU: 0.96, lidL: 0.30, browOut: 0.52, browIn: 0.20, open: 0.08, upper: 0.3 }], [3458, { ...PCB_.broad, smile: 0.92, open: 0.24, upper: 0.44, lidL: 0.44, lidU: 0.90 }], [3468, { ...PCB_.broad, smile: 0.82, open: 0.14, upper: 0.38, lidL: 0.40, lidU: 0.92 }]]);
    const R = seHand([[3380, -262, -430, 150, 0.86, 0.14, 0.40, 'grip'], [3388, -258, -430, 150, 0.86, 0.14, 0.40, 'grip'], [3414, J[0] - 150, J[1] - 150, 170, 0.40, 0.10, 0.10, 'soft'], [3420, J[0] - 172, J[1] - 158, 170, 0.36, 0.10, 0.10, 'soft'], [3426, J[0] - 178, J[1] - 236, 172, 0.10, 0.35, 0.10, 'soft'], [3434, -176, -450, 190, -0.70, 1.20, 0.10, 'hold'], [3440, -180, -446, 190, -0.66, 1.20, 0.10, 'hold'], [3444, -200, -438, 190, -0.62, 1.20, 0.10, 'hold'], [3449, -204, -416, 186, -0.50, 1.00, 0.12, 'soft'], [3460, -250, -120, 172, 0.10, 0.20, 0.36, 'soft'], [3468, -262, -84, 172, 0.16, 0.10, 0.40, 'rest']], 1, { live: 0.014 });
    const L = seHand([[3380, 214, -745, 110, -1.42, -0.50, 0.10, 'hold'], [3388, 216, -748, 110, -1.42, -0.62, 0.10, 'hold'], [3393, 220, -738, 112, -1.40, -0.50, 0.10, 'soft'], [3403, 318, -452, 140, -1.34, -0.60, 0.10, 'chalk'], [3407, 316, -436, 145, -1.40, -0.60, 0.10, 'soft'], [3415, 296, -430, 155, -1.72, -0.70, 0.10, 'soft'], [3425, 232, -436, 176, -2.16, -0.95, 0.12, 'soft'], [3433, 176, -450, 192, -2.44, -1.20, 0.10, 'hold'], [3440, 180, -446, 192, -2.48, -1.20, 0.10, 'hold'], [3444, 200, -438, 192, -2.52, -1.20, 0.10, 'hold'], [3450, 204, -416, 186, -2.62, -1.00, 0.12, 'soft'], [3461, 254, -120, 172, 3.02, -0.20, 0.36, 'soft'], [3468, 268, -84, 172, 2.96, -0.10, 0.40, 'rest']], -1, { live: 0.014, pole: [0.8, 1, -0.10] });
    // three things his hands do, placed by what they touch: the lid of the jar, the lantern with a burning taper, the two loops of the bow
    const R2 = (f, t, St) => { const H = R(f, t, St), jr = rpJar(f), kj = 1 - smoother(span(f, 3417, 3424)), kb = smoother(span(f, 3427, 3434)) * (1 - smoother(span(f, 3447, 3455))), g = 14 * smooth(span(f, 3440, 3443)) * (1 - smooth(span(f, 3445, 3449)));
        if (kj > 0) return rpPin(H, [jr.x - 40, jr.y - 112], { a: 0.42, roll: 0.06, pitch: 0.06, z: 150, pose: KH.mix({ f: [[-0.05, 0.16, 0.42, 0.34], [0, 0.20, 0.46, 0.36], [0.05, 0.26, 0.50, 0.38], [0.11, 0.32, 0.52, 0.38]], th: [0.95, 0.70, 0.60, 0.12, 0.16] }, MRP.open, smooth(span(f, 3415, 3419))), h: 1, how: 'lid' }, kj);
        return kb > 0 && St ? rpPin(H, [St.B.x - 58 - g, St.B.y - 552 + g * 0.35], { a: -0.62, roll: 1.10, pitch: 0.06, z: 190, pose: MRP.hold, h: 1, how: 'pinch' }, kb) : H; };
    const L2 = (f, t, St) => { const H = L(f, t, St), kl = 1 - smoother(span(f, 3393, 3403)), kb = smoother(span(f, 3427, 3435)) * (1 - smoother(span(f, 3447, 3456))), g = 14 * smooth(span(f, 3440, 3443)) * (1 - smooth(span(f, 3445, 3449)));
        if (kl > 0) { const q = rpPin(H, [250, -838 + 3 * Math.sin(f * 0.5)], { a: -1.48, roll: -0.95, pitch: 0.08, z: 70, pose: MRP.chalk, h: -1, how: 'pinch' }, kl); q.pole = [lerp(0.62, 0.81, kl), lerp(1, 0.55, kl), lerp(-0.05, 0.05, kl)]; q.fix = 1; return q; }
        if (f < 3428) { H.pole = [0.62, 1, -0.05]; H.fix = 1; }
        return kb > 0 && St ? rpPin(H, [St.B.x + 72 + g, St.B.y - 552 + g * 0.35], { a: -2.52, roll: -1.10, pitch: 0.06, z: 192, pose: MRP.hold, h: -1, how: 'pinch' }, kb) : H; };
    return RPQ1 = { body, head, look, eyes, face, blinks: [3396, 3437], R: R2, L: L2, seed: 5, J };
}
// where the jar is: carried in from the left, set down once on bt(121), a last tremble
function rpJar(f) { const J = [-150, -62], u = clamp((f - 3386) / (3414.2 - 3386)), v = f - 3414.2; return { x: lerp(J[0] - 70, J[0], smoother(u)), y: J[1] - 176 * Math.pow(1 - u, 1.5), tilt: v < 0 ? 0.05 * Math.sin(v * 0.15) * clamp(-v / 8) : 0.028 * Math.exp(-v / 3) * Math.sin(v * 1.2), up: clamp(-v / 28) }; }
// puts a named point of a hand on a point (man units) and mixes this with the hand's own road
function rpPin(H, T, o, k) {
    const s = MRKS * (1 + o.z / 2600), G = KH.hand({ x: 0, y: 0, s, a: o.a, roll: o.roll, pitch: o.pitch, h: o.h, K: 'm', p: o.pose }), a = G.tip(0), b = G.tip(4), off = o.how === 'pinch' ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : G.at([96, 0, -34]);
    return Object.assign({}, H, { x: lerp(H.x, T[0] - off[0], k), y: lerp(H.y, T[1] - off[1], k), z: lerp(H.z, o.z, k), a: mrAng(H.a, o.a, k), roll: lerp(H.roll, o.roll, k), pitch: lerp(H.pitch, o.pitch, k), p: KH.mix(H.p, o.pose, k) });
}
const RPDROP = 3404;
function rpTaper(g, A, f, c0) {
    const a = A.G.tip(0), b = A.G.tip(4), v = Math.max(0, f - RPDROP) / 60, c = c0 ? [c0[0] - 30 * v, c0[1] + 0.5 * 12200 * v * v] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = 5.5 * v, d = [-0.10 * Math.cos(q) + Math.sin(q), -Math.cos(q)], e = [c[0] + d[0] * 62, c[1] + d[1] * 62], on = 1 - smooth(span(f, 3394, 3396)); g.lineCap = 'round';
    line(g, [[c[0] - d[0] * 34, c[1] - d[1] * 34], e], 9, '#3a2618'); line(g, [[c[0] - d[0] * 34, c[1] - d[1] * 34], e], 5.4, '#e8d8b0'); line(g, [e, [e[0] - 1, e[1] - 9]], 2.6, '#2a1a12');
    if (on > 0) { g.save(); g.globalAlpha *= on; glow(g, e[0], e[1] - 22, 70, '#ffb050', 0.5); g.fillStyle = '#ff9c3c'; g.beginPath(); g.moveTo(e[0] - 1, e[1] - 48); g.bezierCurveTo(e[0] + 13, e[1] - 26, e[0] + 9, e[1] - 6, e[0] - 1, e[1] - 5); g.bezierCurveTo(e[0] - 11, e[1] - 6, e[0] - 14, e[1] - 26, e[0] - 1, e[1] - 48); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.ellipse(e[0] - 1, e[1] - 16, 4.6, 10, 0, 0, TAU); g.fill(); g.restore(); }
    else { const u = span(f, 3395, 3412); g.strokeStyle = `rgba(200,196,206,${0.4 * (1 - u)})`; g.lineWidth = 4 + 6 * u; g.beginPath(); g.moveTo(e[0], e[1] - 10); g.bezierCurveTo(e[0] + 10, e[1] - 40, e[0] - 14, e[1] - 70 - 30 * u, e[0] + 6, e[1] - 110 - 50 * u); g.stroke(); }
}
function rpThings(ctx) { pcJar(ctx, -430, -30, 150, 264, { seed: 3, kind: 1, fill: 0.8 }); pcBag(ctx, 4, -36, 0.56, { open: 0.25, a: -0.10, seed: 3 }); pcBag(ctx, 14, -38, 0.56, { open: 0.25, a: 0.05, seed: 4 }); }
function rpShot1(ctx, t) {
    const f = t * 60, u = span(t, RP.e1, RP.e2), Q = rpQ1(), St = bkState(Q, t, f, RPC), C = { x: 520 + 10 * u, y: 1372 + 8 * u, k: 1.10 + 0.03 * smooth(u) }, on = smooth(span(f, 3388, 3398)), fl = on * (0.94 + 0.06 * fbm(t * 6, 7) + 0.25 * Math.exp(-Math.max(0, f - 3390) / 5) * (f > 3390 ? 1 : 0));
    mrBackground(ctx, t, 26 - 14 * u, 0, 1.16, 0); mkMistSoft(ctx, t, 1020, 0.30); const [Ra, La] = St.arms, low = f < RPDROP, taper = low ? [{ z: La.G.tip(0)[2] - 6, draw: g => rpTaper(g, La, f) }] : [];
    ctx.save(); mrCam(ctx, C); pcStallBack(ctx, t, { lx: 262, ly: 0, ls: 0.92 }); bkMan(ctx, t, St); if (low) bkFore(ctx, La, t, taper, RPC); else if (f < 3426) { const S0 = bkState(Q, RPDROP / 60, RPDROP, RPC).arms[1].G, p = S0.tip(0), q = S0.tip(4); rpTaper(ctx, La, f, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); }      // let go, it drops behind the counter
    pcStallCounter(ctx, t, { board: false, scale: false, jars: false, bags: false }); rpThings(ctx);
    const jr = rpJar(f), grip = f < 3425, jar = g => { g.save(); g.translate(jr.x, jr.y); g.rotate(jr.tilt); pcJar(g, 0, 0, 124, 206, { seed: 9, kind: 0, fill: 0.78 }); g.restore(); };
    ctx.save(); ctx.fillStyle = `rgba(20,8,8,${0.42 - 0.24 * jr.up})`; ellipse(ctx, Q.J[0] + 6 - 20 * jr.up, Q.J[1] + 4, 66 + 18 * jr.up, 12); ctx.fill(); ctx.restore(); if (!grip) jar(ctx);
    for (const A of low ? [Ra] : [Ra, La]) { const p = A.G.palm(100, 0, 0), up = clamp((-58 - p[1]) / 120); mrShadow(ctx, p[0], -26, 104, 17, 0.5 * (1 - up)); }
    if (!low) bkFore(ctx, La, t, [], RPC); bkFore(ctx, Ra, t, grip ? [{ z: -300, draw: jar }] : [], RPC, grip ? { zb: { th: -600 } } : {}); ctx.restore();
    // before the lantern burns, the stall is as grey as the rain left it
    if (on < 0.995) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(90,96,110,${0.72 * (1 - on)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = cm('#ffffff', '#6e7a98', 1 - on); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const lp = [C.x + 262 * C.k, C.y - 760 * C.k]; glow(ctx, lp[0], lp[1], 560, '#ffb45a', 0.30 * fl); mrAir(ctx, t, 960, 420, on);
}
// ---------------------------------------------------------------- E2 and E3
function rpQ2() {
    if (RPQ2) return RPQ2;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[3460, -6, -6, -0.010, 0.02, 0, 0], [3468, -4, -4, -0.006, 0.04, 0, 4], [3484, 14, 26, 0.030, 0.22, 4, -10], [3496, 18, 32, 0.036, 0.25, 6, -12], [3510, 16, 29, 0.033, 0.23, 4, -10], [3560, 17, 30, 0.034, 0.24, 5, -11], [3601, 17, 30, 0.034, 0.24, 5, -11]]);
    const head = mrTab(['x', 'y', 's'], [[3460, 0, 0, 1], [3470, 0, -2, 1], [3486, 8, 16, 1.03], [3498, 9, 19, 1.04], [3516, 7, 15, 1.04], [3601, 8, 17, 1.04]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[3460, -0.04, 0.0, 0.0], [3468, 0.04, 0.04, -0.02], [3482, 0.14, 0.15, 0.06], [3496, 0.08, 0.13, 0.085], [3512, 0.05, 0.10, 0.07], [3601, 0.05, 0.10, 0.075]]);
    const eyes = mrTab(['lx', 'ly'], [[3460, 0.0, 0.0], [3470, 0.34, 0.56], [3480, 0.32, 0.60], [3486, 0.06, 0.24], [3601, 0.05, 0.22]]);
    const face = seFaces([[3460, { ...PCB_.broad, smile: 0.84, open: 0.14, upper: 0.40 }], [3474, { ...PCB_.pleased, open: 0.06, upper: 0.2 }], [3490, { ...PCB_.broad, smile: 1.0, cheek: 0.98, open: 0.20, upper: 0.46, lidL: 0.50, lidU: 0.90 }], [3512, { ...PCB_.broad, smile: 0.98, cheek: 0.95, open: 0.14, upper: 0.42, lidL: 0.48, lidU: 0.92 }], [3540, { smile: 0.80, cheek: 0.60, open: 0.08, upper: 0.34, lidL: 0.24, lidU: 1.0, browOut: 0.16, browIn: 0.06 }], [3601, { smile: 0.80, cheek: 0.60, open: 0.08, upper: 0.34, lidL: 0.24, lidU: 1.0, browOut: 0.16, browIn: 0.06 }]]);
    const L = seHand([[3456, 210, -230, 190, 2.55, -1.20, 0.25, 'hold'], [3468, 196, -262, 200, 2.52, -1.22, 0.25, 'hold'], [3484, 96, -322, 230, 2.46, -1.26, 0.28, 'hold'], [3494, 78, -300, 240, 2.42, -1.28, 0.28, 'hold'], [3506, 82, -306, 240, 2.44, -1.27, 0.28, 'hold'], [3601, 82, -306, 240, 2.44, -1.27, 0.28, 'hold']], -1, { what: 'pinch', live: 0.010, pole: [0.75, 1, -0.10], gr: pcCandyR(MRKS, true) * 1.09, grip: () => 1 });
    const R = seHand([[3456, -262, -84, 172, 0.16, 0.10, 0.40, 'rest'], [3484, -238, -64, 176, 0.10, 0.06, 0.42, 'rest'], [3601, -238, -64, 176, 0.10, 0.06, 0.42, 'rest']], 1);
    return RPQ2 = { body, head, look, eyes, face, blinks: [3476], R, L, seed: 5 };
}
const RPE = { x: 470, y: 1470, k: 1.42 };
// everything of the last move at one glance: T = t - 60 (the hook's own clock, below zero), the sweet's place and radius on the picture
function rpMove(t) {
    const f = t * 60, T = t - 60, St = bkState(rpQ2(), t, f, RPC), A = St.arms[1], a = A.G.tip(0), b = A.G.tip(4), cU = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = (a[2] + b[2]) / 2, rU = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 * 1.0, r1 = pcCandyR(1, true) * MRKS * 1.09, c0 = [RPE.x + cU[0] * RPE.k, RPE.y + cU[1] * RPE.k], r0 = r1 * RPE.k;
    const R = HK.r * hkCam(0).Z, u = smoother(span(t, bt(124.2), 60 - 0.27)), k = Math.log(R / r0) * (u * 0.62 + 0.38 * u * u), Z = Math.exp(k), p = [lerp(c0[0], 536, smooth(u * 1.15)), lerp(c0[1], 905, smooth(u * 1.15))]; void rU;
    return { f, T, St, A, cU, z, r1, c0, r: r0 * Z, Z, p, u, R };
}
const rpCandyO = (T, M, turn) => { const ln = hkLean(T); return { rot: hkRot(T), tx: ln[0], ty: ln[1], lit: lerp(0.6, -0.6, turn), refl: -0.80 + 1.95 * smoother(span(T, -0.12, 0.95)) + 0.5 * Math.sin(T * 1.4), cold: 0, glint: 1 }; };
function rpShot2(ctx, t) {
    const M = rpMove(t), { T, St, A, Z, p, c0, r } = M;
    const turn = smooth(span(T, -0.50, -0.12));                                                       // the reverse angle: from his side of the sweet to hers
    // ---- behind the sweet: him, softer the nearer we are
    if (turn < 1) {
        const zb = Z < 1.25 ? Z : 1.25 * Math.pow(Z / 1.25, 0.46), blur = clamp((Z - 1.15) * 5.2, 0, 22), D = blur > 0.4 ? 3 : 1, him = x => { x.save(); x.translate(p[0], p[1]); x.scale(zb, zb); x.translate(-c0[0], -c0[1]); mrBackground(x, t, 20, 40, 1.24, 0.04); x.save(); x.translate(520, 1470); x.scale(1.30, 1.30); pcStallBack(x, t, { lx: 270, ly: 0, ls: 0.86 }); x.restore(); mrCam(x, RPE); bkMan(x, t, St); pcStallCounter(x, t, { board: false, scale: false, jars: false, bags: false }); rpThings(x); pcJar(x, -150, -62, 124, 206, { seed: 9, kind: 0, fill: 0.78 }); bkFore(x, St.arms[0], t, [], RPC); x.restore(); };
        if (D === 1) him(ctx); else { const c = pooled('rpdof', W, H), x = c.getContext('2d'); x.save(); x.scale(1 / D, 1 / D); him(x); x.restore(); ctx.save(); ctx.filter = `blur(${blur.toFixed(1)}px)`; ctx.drawImage(c, 0, 0, W / D, H / D, -30, -30, W + 60, H + 60); ctx.restore(); }
    }
    // ---- then her: uncovered by his sleeve as it is drawn away, out of focus, from right to left
    if (turn > 0) {
        const X = lerp(1500, -1000, turn), c = pooled('rpher', W, H), x = c.getContext('2d'); hkScene(x, T, { noHand: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.save(); x.translate(X, 960); x.rotate(-0.16); x.fillStyle = lg(x, 300, 0, 620, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); x.fillRect(-3000, -3000, 6400, 6000); x.restore(); x.globalCompositeOperation = 'source-over'; ctx.drawImage(c, 0, 0);
        if (X > -900) rpSleeve(ctx, X);
    }
    // ---- in front, sharp: the sweet and the hands
    const co = rpCandyO(T, M, turn), s = HK.s * r / HK.r, give = smoother(span(T, -0.50, -0.25)), off = [(-1.9 + 1.9 * give) * r, (2.7 - 2.7 * give) * r], let_ = span(T, -0.235, -0.03), go = easeIn(let_, 1.5), hers = T > -0.52, his = let_ < 1;
    let mine = null, zHis = 0;
    if (his) {
        const H0 = A.H, sH = A.s * RPE.k * Z, base = { a: H0.a, roll: H0.roll, pitch: H0.pitch, h: H0.h, K: 'm' }, W1 = edPinch(p[0], p[1], r, sH, Object.assign({}, base, { armA: Math.atan2(A.u[1], A.u[0]) }), 0.55 * smooth(let_ * 2.4), t, Math.max(120, A.len / A.s * 0.62)), G0 = W1.G, d = [go * 3.3 * r, go * 0.9 * r], ln = 2.6 * RPE.k * Math.pow(Z, 0.42) * lerp(1, 0.55, smooth((sH - 2.6) / 3)) / lerp(1, sH / (A.s * RPE.k), 0.35);
        if (Z < 1.02) { ctx.save(); mrCam(ctx, RPE); bkFore(ctx, A, t, [{ z: M.z - 4, draw: g => pcCandy(g, M.cU[0], M.cU[1], M.r1, co) }], RPC); ctx.restore(); }
        else { const q = smooth((Z - 1.02) / 0.35), o = G0.o, w0 = [p[0] + (A.G.o.x - M.cU[0]) * RPE.k * Z, p[1] + (A.G.o.y - M.cU[1]) * RPE.k * Z]; zHis = W1.z;
            const G = KH.hand(Object.assign({}, o, { x: lerp(w0[0], o.x, q) + d[0], y: lerp(w0[1], o.y, q) + d[1], z: -zHis, p: KH.mix(A.G.o.p, o.p, q), arm: Object.assign({}, A.G.o.arm, { len: Math.max(200, A.G.o.arm.len) }) })); KH.ks(ctx); mine = { G, S: SKD.billy, ink: ln, cast: 0.04 };
            if (!hers) KH.draw(ctx, [mine, { z: 0, draw: g => pcCandy(g, p[0], p[1], r, co) }], { lt: MRLDIR });
            if (Z < 4) { ctx.save(); ctx.translate(p[0] + d[0], p[1] + d[1]); ctx.scale(RPE.k * Z, RPE.k * Z); ctx.translate(-M.cU[0], -M.cU[1]); seRoll(ctx, A); ctx.restore(); } }
    }
    // hers comes from below: her fingers go round the back of the sweet, her thumb closes on it, and only then do his let go
    if (hers) { const o = { a: -2.22 + 0.10 * Math.sin(T * 1.9 + 0.4), roll: -1.22 + 0.14 * Math.sin(T * 1.6), live: 1, open: 0.42 * (1 - smoother(span(T, -0.40, -0.23))), kiss: give > 0.98 }; if (mine) mine.G = KH.hand(Object.assign({}, mine.G.o, { z: -1e5, s: mine.G.o.s * (1 - 0.16 * go) }));      // his hand lies behind the sweet and behind hers
       
        hkHandDraw(ctx, T, p[0] + off[0], p[1] + off[1], r, s, co, Object.assign(o, { at: p, with: mine ? [mine] : [] })); }
    hkMacroLight(ctx, T, turn);
    void r;
}
let RPSL = null;
function rpSleeve(ctx, X) {
    if (!RPSL) { const c = mkCanvas(500, 760), x = c.getContext('2d'); x.filter = 'blur(26px)'; x.fillStyle = lg(x, 100, 0, 400, 0, [[0, '#8a7e74'], [0.35, '#d8ccb2'], [0.7, '#f4ead2'], [1, '#c8b89a']]); x.fillRect(110, -80, 280, 920); x.strokeStyle = 'rgba(110,96,92,0.5)'; x.lineWidth = 20; for (const [a, b] of [[150, 60], [250, 300], [180, 520]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 80, b + 60, a + 90, b + 190); x.stroke(); } RPSL = c; }
    ctx.save(); ctx.translate(X, 960); ctx.rotate(-0.16); ctx.drawImage(RPSL, -330, -1300, 1160, 2600); ctx.restore();
}
function reopenInit() {
    sh(RP.f4, RP.f4b, rpShot4, { grade: ['rgba(255,170,84,0.17)', 'rgba(120,70,80,0.10)', 'rgba(14,16,58,0.36)'], vig: 0.66 });
    sh(RP.e1, RP.e2, rpShot1, { grade: 'warm', vig: 0.6 }); sh(RP.e2, RP.end + 0.1, rpShot2, { grade: 'warm', vig: 0.55 });
}
