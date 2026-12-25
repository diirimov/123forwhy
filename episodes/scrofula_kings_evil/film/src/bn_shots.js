// ============================================================================
// SCROFULA · C1 to C4 (bar 10 .. bar 13, 22.388 .. 29.552): the bandage comes off, the others, the proclamation
// ============================================================================
'use strict';
// ---------------------------------------------------------------- C1. The strip is unwound against the clock: th = where the leading hand stands round the neck (degrees: 90 his left = screen right, 0 in front, -90 his right, -180 behind)
const BNTH = [[22.20, 78], [22.40, 58], [22.78, -34, eIO], [22.98, -100, smooth], [23.18, -180, lin], [23.46, -262, smooth], [23.70, -286, smooth], [23.80, -292], [24.16, -388, eIO], [24.30, -400]];
const bnTh = t => track(t, BNTH);
const bnR1 = th => { const a = th * Math.PI / 180, f = Math.cos(a), sd = Math.sin(a), r = f > 0 ? lerp(30, 25, f) : lerp(30, 12.5, -f); return [sd * r, f > 0 ? 5 * (1 - f) - 1.5 : 5 - 5 * f * f * 0.9, f * r + (f > 0 ? 1 : 0)]; };         // hand relative to the middle of the neck (cm)
function bnNeck(p) { return jfAt(jfSpine(p), 56, 0, 1.5, p.cyaw); }
function bnFig1(t) { const bob = bnBeat(t, 0.02, 1.5), wt = Math.sin((t - kb(10)) / JB * Math.PI), th = bnTh(t), bow = bnBump(t, 22.90, 23.12, 23.30, 23.52) + 0.7 * bnBump(t, 24.10, 24.22, 24.4, 24.5), look = bnBump(t, 23.44, 23.56, 23.84, 23.98);
    const F = { id: 'tomS', x: -2, z: 0, yaw: -0.10, Lt: LT.candle, noLegs: 1 }, p = PZ({ pel: [1.2 * wt, 50 - 0.9 * bob, 0], lean: [0.05 + 0.04 * bow, 0.025 * wt], bend: 0.16 + 0.08 * bow, cyaw: track(t, [[22.3, 0.06], [22.8, -0.10, smooth], [23.2, 0.0], [23.5, 0.10, smooth], [24.2, -0.10, smooth]]), hyaw: track(t, [[22.3, -0.16], [22.8, -0.26], [23.15, -0.24], [23.5, -0.12, smooth], [23.85, -0.16], [24.2, -0.28]]), hpit: 0.10 + 0.20 * bow - 0.05 * look + 0.035 * bob, hrol: track(t, [[22.3, -0.02], [22.8, 0.05], [23.15, -0.05], [23.5, -0.09, smooth], [23.9, -0.05], [24.2, 0.05]]), shr: [1.6 + 3.2 * bnBump(t, 22.8, 23.02, 23.2, 23.4), 1.2 + 3.4 * bnBump(t, 22.95, 23.15, 23.4, 23.6)], br: Math.sin(t * 2.7) });
    F.pose = p; const N = bnNeck(p), at = d => V.add(N, bnR1(d)), RD = track(t, [[22.2, 1], [23.17, 1], [23.40, 0, smooth], [23.58, 0], [23.72, 1, smooth]]), LD = track(t, [[22.2, 0], [22.92, 0], [23.10, 1, smooth], [23.72, 1], [23.92, 0, smooth]]);
    const holdL = V.add(N, [11.5, -5.5, 13]), holdR = V.add(N, [-9, -9, 15]), hr = V.mix(holdR, at(RD > 0.98 || t > 23.5 ? th : Math.max(th, -188)), RD), hl = V.mix(holdL, at(LD > 0.98 ? th : t < 23.3 ? Math.min(th, -172) : th), LD), bR = Math.cos(th * Math.PI / 180) < -0.30 && t < 23.30 || (t > 24.1 && Math.cos(th * Math.PI / 180) < -0.3), bL = t > 22.99 && t < 23.33;
    const sideR = clamp((-hr[0] - 6) / 20), upR = clamp((12 - hr[2]) / 24);
    p.arms[0] = Object.assign(p.arms[0], { h: hr, el: V.nrm([-0.85, lerp(-0.55, 0.45, upR), lerp(0.15, -0.35, upR)]), pose: 'pinch', ang: lerp(-0.35, -1.15, clamp((hr[0] + 24) / 40)) * 1 + 0, roll: -0.35, pitch: 0, size: 19.4, top: bR ? 0 : 1, behind: bR, free: 1, toward: false });
    p.arms[1] = Object.assign(p.arms[1], { h: hl, el: V.nrm([0.9, lerp(-0.6, 0.40, clamp((12 - hl[2]) / 24)), lerp(0.1, -0.3, clamp((12 - hl[2]) / 24))]), pose: LD > 0.5 ? 'pinch' : 'feel', ang: -Math.PI / 2 - lerp(0.75, 1.15, LD), roll: 0.45, pitch: 0, size: 19.4, top: bL ? 0 : 1, behind: bL, free: 1, toward: false });
    let f = mixP(PF.tiredJ, PF.kcDoubt, 0.45); f = mixP(f, { press: 0.3, sad: 0.22, lidU: 0.72, lidL: 0.25, browIn: 0.45, browPinch: 0.35 }, bow); f = mixP(f, { sad: 0.28, open: 0.04, lidU: 0.98, lidL: 0.18, browIn: 0.80, browPinch: 0.30, wet: 0.6 }, look); F.face = Object.assign(jrAlive(f, t, 9, { sacc: 0.07 }), { lookX: track(t, [[22.3, 0.35], [22.75, -0.45, smooth], [22.98, -0.55], [23.2, 0.35], [23.44, 0.55, smooth], [23.54, 0.26, eO], [23.86, 0.26], [23.98, 0.30], [24.18, -0.4]]), lookY: track(t, [[22.3, 0.5], [22.9, 0.35], [23.2, 0.7], [23.44, 0.55], [23.54, 0.02, eO], [23.86, 0.02], [24.0, 0.6]]), scrof: 0 }); const sw = swayOf(q => [3 * Math.sin((q - kb(10)) / JB * Math.PI) + 26 * bnBump(q, 22.90, 23.12, 23.30, 23.52), 50, 0], t, 1); F.sway = [sw[0] * 0.8 + 3 * Math.sin(t * 2.3), sw[1] * 0.3]; F.th = th; F.at = at; F.N = N; F.lead = RD >= LD ? 0 : 1; return F; }
// where the strip leaves the neck: the hand runs ahead of it by a quarter turn
const bnTan = th => th - 62;
function bnC1Strip(F, cam, t) { const pr = camPr(cam), scr = q => pr(...toWorld(F, q)), G = kcGeoOf(Object.assign({}, F, { face: Object.assign({}, F.face, { scrof: 0.8 }) }), cam, t), th = F.th, tan = bnTan(th), turnsOff = (62 + 58 - 62 - tan) / 360;
    // the outermost turn: 5 .. ; x on the neck where the strip leaves (1 right edge, -1 left edge)
    const a = ((tan % 360) + 360) % 360, vis = a < 100 || a > 260, xl = vis ? Math.sin((a > 180 ? a - 360 : a) * Math.PI / 180) : (a < 180 ? 1 : -1), top = tan > -100 ? 5 : tan > -460 ? (tan < -258 ? 4 : 4) : 3; return { G, th, tan, xl, top, vis, scr, pr }; }
sh(kb(10), kb(11), (ctx, t, u) => { const cam = bnCam1(t), pr = camPr(cam), F = bnFig1(t), S = bnC1Strip(F, cam, t), c0 = bnCam1(23.2), cd = pr(...BNCAN1), s0 = pr(0, 74, 30)[2];
    bnRoomPut(ctx, bnRoomPic('c1', c0, 3.2), (c0.x - cam.x) * 6.1, (cam.y - c0.y) * 6.1 + (cam.hy - c0.hy), 1 + 0.03 * smooth(u / BAR));
    bnLamp(ctx, cd[0], cd[1], 900, '#ff9a48', 0.20 * flick(t, 3, 0.06), 1);
    const at = d => F.at(d), hs = pr(0, 120, 0)[2];
    // the hanging end: it follows the hand, each piece a little later, and falls to the table
    const len = lerp(52, 108, clamp((120 - S.tan) / 520)), ny = 13, ex = [], front = [], back = []; for (let j = 0; j <= ny; j++) { const q = j / ny, d = q * len, lag = 0.30 * q ** 1.2, h = F.lead === 0 || t > 23.5 ? at(bnTh(t - lag)) : at(bnTh(t - lag)), drop = Math.min(d * 0.93, h[1] - 75.2), over = d * 0.93 - drop, g = [h[0] + 1.2 * Math.sin(t * 5 - q * 5) * q + (over > 0 ? 5 * Math.sin(over * 0.45) : 0), h[1] - drop, h[2] + (over > 0 ? 3 + 2.5 * Math.cos(over * 0.45) + over * 0.06 : 0)]; ex.push(g); }
    const grip = ex[0], dep = ex.map(q => q[2] < 1 ? 1 : 0), w = 4.6 * hs, tw = q => 0.75 * Math.sin(q * 5.2 + t * 1.4) , P = ex.map(q => S.scr(q)); let cut = dep.findIndex((d, i) => i && d !== dep[i - 1]); if (cut < 0) cut = P.length;
    const parts = [[P.slice(0, Math.min(P.length, cut + 1)), dep[0]], [P.slice(Math.max(0, cut)), dep[Math.min(P.length - 1, cut)]]].filter(q => q[0].length > 1);
    const tail = (c, bk) => parts.forEach(([Q, d], i) => { if (d === bk) bnRibbon(c, Q, w * 0.94, { tw: q => tw((i ? cut / P.length : 0) + q * Q.length / P.length), lw: 0.30 * hs, seed: i, end: i === parts.length - 1 ? 1 : 0, stain: q => 0.2 }); });
    // from the neck to the hand
    const pull = (c) => { const T = BNTURN[S.top], A = bnTurnAt(S.G, T, S.xl, 0.5), B = S.scr(grip), m = v2(A, B, 0.5), sg = 0.035 * Math.hypot(B[0] - A[0], B[1] - A[1]); bnRibbon(c, [A, [lerp(A[0], B[0], 0.33), lerp(A[1], B[1], 0.33) + sg], [lerp(A[0], B[0], 0.7), lerp(A[1], B[1], 0.7) + sg], B], w, { tw: q => 0.9 * Math.sin(q * Math.PI) * (S.vis ? 1 : 0.6), lw: 0.30 * hs, end: 0, stain: q => S.top < 5 ? 0.5 : 0.12 }); };
    F.behind = c => { tail(c, 1); if (!S.vis) pull(c); };
    F.preHead = c => { bnBandage(c, S.G, S.top, S.xl); };
    F.preTop = c => { bnBandOver(c, S.G, S.top, S.xl); if (S.vis) pull(c); tail(c, 0); };
    const cm1 = bnGet('table', bnDeskArt); litLayer(ctx, c => { scFig(c, cam, F, t); }, LIGHT.candle(t, { x: cd[0] - 60, y: cd[1] - 40, r: 1050, mul: '#3c2e3a', x2: 160, y2: 520, r2: 700, c2: '#5a78b8', warm: [[540, 620, 520, '#ffcf90', 0.35]] }));
    // the table and what stands on it
    { const y0 = pr(0, BNT.y, BNT.z0), y1 = pr(0, BNT.y, BNT.z1); bnPlane(ctx, cm1, BNT.x0, BNT.x1, BNT.z0, BNT.z1, BNT.y, cam); bnL(ctx, [pr(BNT.x0, BNT.y, BNT.z0), pr(BNT.x1, BNT.y, BNT.z0)], 4, INK); bnFace(ctx, bnGet('apron', bnApronArt), BNT.x0, BNT.x1, BNT.y, 0, BNT.z1, cam); }
    const put = (k, x, z, sc = 1) => bnPut(ctx, bnGet(k), pr(x, 74, z), sc); put('jug1', -38, 24); put('loaf', -27, 44, 0.9); put('fold', 33, 50, 1.0);
    { const p = pr(BNBOWL[0], BNBOWL[1] + 6.5, BNBOWL[2]); bnE(ctx, p[0] - 1.5 * p[2], p[1] + 14.5 * p[2], 15 * p[2], 3 * p[2]); bnF(ctx, 'rgba(6,2,8,0.45)'); bnPut(ctx, bnGet('bowl'), p); bnWater(ctx, p, p[2], t); bnPut(ctx, bnGet('rag'), [p[0] - 13.6 * p[2], p[1] + 1 * p[2], p[2], 99], 0.8); }
    { const p = pr(...BNCAN1); bnPut(ctx, bnGet('stick'), p); bnFlame(ctx, p[0], p[1] + 0.4 * p[2], p[2], t, { k: 1.25, lean: draught(t) + 0.55 * Math.exp(-u / 0.18) + 0.2 * bnBump(t, 23.2, 23.4, 23.5, 23.7) }); }
    bnLens(ctx, eI(span(u, 0.03, 0.42)) * 0.6 + 0.4 * smooth(span(u, 0.03, 0.42)), t);
}, { grade: 'candle', vig: 0.5 });
