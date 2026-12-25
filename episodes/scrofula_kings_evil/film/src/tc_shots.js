// ============================================================================
// SCROFULA, THE KING'S EVIL · tc_shots.js: H3 (the royal hand), R2 (the king takes his face in both hands), R3 (coin and ribbon), R4 (the swinging coin, then into the skin)
// ============================================================================
'use strict';
const TCT = { h3: bt(5), touch: bt(6), h3e: bt(7.25), r2: kb(20), c2: 40.50, r3: kb(21), r4: kb(22), dark: kb(22, 8), end: kb(23) };
const tcEO = p => u => easeOut(u, p), tcEIO = p => u => easeInOut(u, p);
// hand state: where the wrist has to be so that joint 3 of finger f lies on the point P. H: hand options
const tcPut = (P, size, H_, f = 1, j = 3) => { const q = tcTip(size, H_, f, j); return [P[0] - q[0], P[1] - q[1]]; };
// a point of a face on the picture: G = kcGeoOf(F, cam, t) or R.kcG; x, y in head units (x > 0: his left), k: a little in front of the skin
const tcFaceP = (G, x, y, k = 1) => { const q = gzP(G.C, x * k, y, gzZ(x, y) * k); return G.HT(q); };

// ---------------------------------------------------------------- H3: a sick woman looks up; out of the gold comes the hand of the king
function tcH3w(t) { const T = TCT.touch, a = TCT.h3, br = Math.sin((t - a) * 3.1 - 0.6), on = span(t, T, T + 0.16), sh = smooth(span(t, T - 0.02, T + 0.20)), in_ = smooth(span(t, T + 0.10, T + 0.50));
    const f = mixP(Object.assign({}, PF.kcTears, { open: 0.10, tearL: 0, tearR: 0, lidU: 1.10, lidL: 0.16, lookX: 0.52, lookY: -0.42 }), Object.assign({}, PF.kcTears, { blink: 1, open: 0.05 + 0.07 * in_, smile: 0.16, sad: 0.20, lidL: 0.30, browIn: 0.92, browOut: 0.10, lookX: 0.2, lookY: -0.1 }), sh);
    const F = { id: 'vRe', x: 0, z: 0, yaw: 0.10, face: Object.assign(f, { scrof: 0.6, wet: 1, tearR: clamp(0.10 + 0.70 * easeOut(span(t, T + 0.06, T + 0.60), 1.6)), tearL: clamp(0.55 * easeOut(span(t, T + 0.16, T + 0.70), 1.7)), tremble: 0.35 * (1 - in_), nose: 0.12 * in_, flush: 0.2 }), Lt: LT.gold, lod: 1, sway: [10 * Math.sin(t * 2.3) + damp(t, T, 26, 2.1, 0.30), 6 * Math.sin(t * 1.9)] };
    const yl = damp(t, T, 1, 1.5, 0.26) + 0.55 * smooth(span(t, T, T + 0.30));                                              // the head gives way a little and leans into the hand
    F.pose = PZ({ pel: [0, 60, 0], bend: -0.06, lean: [-0.03, -0.012 * yl], hyaw: 0.10 - 0.055 * yl + 0.02 * Math.sin(t * 1.7), hpit: -0.30 - 0.05 * smooth(span(t, a, T)) + 0.05 * sh, hrol: 0.085 - 0.055 * yl + 0.012 * Math.sin(t * 2.1), br, shr: [1.0 + 2.2 * in_ + 0.6 * br, 1.0 + 2.6 * in_ + 0.6 * br], R: { h: [-7, 74 - 1.5 * in_, 20], el: [-0.75, -0.6, -0.3], pose: 'relax', ang: 0.6 }, L: { h: [8, 73 - 1.5 * in_, 21], el: [0.75, -0.6, -0.3], pose: 'relax', ang: 2.5 } }); return F; }
const tcH3cam = t => { const k = smooth(span(t, TCT.h3 - 0.3, TCT.h3e + 0.2)); return headCam({ id: 'vRe', x: 0, z: 0, yaw: 0.10, pose: PZ({ pel: [0, 60, 0], bend: -0.06, hpit: -0.32 }) }, lerp(1.56, 1.70, k), lerp(384, 404, k), lerp(806, 768, k), { d: 240, r: lerp(0.030, 0.0, k) }); };
function tcH3hand(t, G) { const T = TCT.touch, go = track(t, [[TCT.h3 - 0.25, 0], [T, 1, u => 1 - (1 - u) ** 2.1]]), on = smooth(span(t, T - 0.05, T + 0.12)), sz = 570, P = tcFaceP(G, 92, 96), st = smooth(span(t, T + 0.16, T + 0.56));       // st: the fingers glide a little down the cheek, a caress
    const pose = mixP(mixP({ c: [[0.30, 0.50], [0.42, 0.62], [0.54, 0.72], [0.66, 0.84]], sp: 0.05, th: [0.54, 0.62, 0.18, 0.24] }, TCP.touch, smooth(go * 1.05)), { c: [[0.16, 0.20], [0.20, 0.24], [0.33, 0.40], [0.46, 0.52]], sp: 0.075, th: [0.62, 0.60, 0.14, 0.20] }, on);
    const H_ = { ang: 2.60 + 0.20 * (1 - go) - 0.05 * on - 0.05 * st, roll: 0.62 - 0.22 * (1 - go), pitch: 0.10 * (1 - go), side: 1, pose }; const off = [(1 - go) * 330, -(1 - go) * 250 + 46 * Math.sin(Math.PI * go) * (1 - go)], W0 = tcPut([P[0] + off[0] + 3 - 8 * st, P[1] + off[1] + 4 + 20 * st], sz, H_, 1); return { x: W0[0], y: W0[1], sz, H: H_, P, on, go }; }
sh(TCT.h3, TCT.h3e, (ctx, t, u) => { const T = TCT.touch, cam = tcH3cam(t), F = tcH3w(t), G = kcGeoOf(F, cam, t), h = tcH3hand(t, G), h1 = tcH3hand(t - 0.05, kcGeoOf(tcH3w(t - 0.05), tcH3cam(t - 0.05), t - 0.05)), vx = h.x - h1.x, sw = clamp(vx * 0.012, -0.5, 0.5) + damp(t, T, -0.34, 1.9, 0.30), hitG = Math.exp(-Math.max(0, t - T) / 0.30) * (t >= T ? 1 : smooth(span(t, T - 0.05, T)));
    tcSoft(ctx, t, { view: 0, zoom: 1.0, dx: lerp(40, -20, smooth(u)), dy: -20, k: 1.05 });
    glow(ctx, 980, 330, 900, '#ffb85c', 0.50, 'screen'); tcBeams(ctx, t, 1180, -120, 0.42, { an: 0.72 });
    const A = { dir: -0.44 + 0.05 * (1 - h.go), bend: 0.24, len: 2.3, sw, t, lx: 0.55, wide: 0.50 };
    litLayer(ctx, c => { scFig(c, cam, F, t); const hd = tcHand(null, h.x, h.y, h.sz, Object.assign({ lx: 0.55, rings: TC_RINGS, tense: 0.35 }, h.H)); c.save(); c.globalCompositeOperation = 'source-atop'; const far = 1 - h.on; tcHandShadow(c, hd, -14 - 70 * far, 34 + 90 * far, 12 + 30 * far, 0.55 - 0.25 * far); c.restore();
        tcArm(c, h.x, h.y, h.sz, Object.assign({}, A, { part: 'back' })); c.drawImage(hd.cv, 0, 0, hd.box[2], hd.box[3], hd.box[0], hd.box[1], hd.box[2], hd.box[3]); tcArm(c, h.x, h.y, h.sz, A); }, LIGHT.gold(t, { x: 700, y: 640, r: 1250, c: '#ffe8c6', mul: '#a0736a', x2: 300, y2: 1300, r2: 900, rk: 1.0 }));
    // where they meet the gold flares up once
    glow(ctx, h.P[0], h.P[1], 420, '#ffd88a', 0.42 * hitG, 'screen'); tcDust(ctx, t, { n: 70, a: 1, wx: -40, seed: 4 }); glow(ctx, 1080, 180, 620, '#ffd48a', 0.30, 'screen'); }, { vig: 0.45, grade: 'gold', grain: 0.055 });
