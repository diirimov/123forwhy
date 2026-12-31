// ============================================================================
// THE LAST NEW YEAR ON EARTH · 3.556-7.556 s, the millennium party. The first kick opens the street.
//   3.556 wide   5.333 the cab, three dancers, low   6.667 over the heads of thousands to the display on the tower, and into its lamps (7.556)
// ============================================================================
'use strict';
const YP1 = bt(4), YP2 = bt(7), YP3 = bt(9);
const YPD = [ // the dancers: everybody the same step, nobody the same body
    { id: 'd1', x: -122, z: -34, seed: 3, ind: { up: 0.012, wob: 0.008, arm: 1.04, bounce: 1.10 }, look: 0.10 },
    { id: 'd2', x: -62, z: 12, seed: 5, ind: { up: 0.018, wob: 0.010, arm: 0.92, bounce: 0.95 }, look: 0.06 },
    { id: 'd3', x: 2, z: 34, seed: 7, ind: { up: 0.004, wob: 0.006, arm: 1.08, bounce: 1.12 }, look: 0 },
    { id: 'd4', x: 66, z: 8, seed: 11, ind: { up: 0.014, wob: 0.012, arm: 1.0, bounce: 1.04 }, look: -0.05 },
    { id: 'd6', x: 126, z: -36, seed: 13, ind: { up: 0.026, wob: 0.010, arm: 0.96, bounce: 0.9 }, look: -0.12 }, { id: 'd5', x: -4, z: -78, seed: 17, ind: { up: 0.020, wob: 0.012, arm: 0.94, bounce: 1.0 }, look: 0.05 }];
function ypDancer(t, D, o = {}) { const S = peStep(t, { id: D.id, x0: o.x ?? D.x, z0: o.z ?? D.z, yaw: o.yaw ?? -0.0006 * D.x, seed: D.seed, ind: D.ind, look: D.look, amp: o.amp ?? 1 }), b = (t - DROP) / JB, up = Math.max(0, Math.cos((b - 1.05) * Math.PI)) ** 3, f = mixP(Object.assign({}, IHF.joy), Object.assign({}, IHF.laugh), clamp(up + 0.35 * (hash(D.seed) > 0.5 ? 1 : 0)));
    // the raised hand is a fist thrown at the sky, the other one stays loose
    for (const i of [0, 1]) { const a = S.pose.arms[i], h = clamp((a.h[1] - 145) / 22); if (h > 0) a.pose = mixP(typeof a.pose === 'string' ? a.pose : a.pose, 'fist', h); }
    return { F: Object.assign({ id: D.id, k: undefined, pose: S.pose, x: S.x, z: S.z, yaw: S.yaw, sway: S.sway, face: jrAlive(Object.assign({}, f), t, D.seed), Lt: LT.street }, {}), S }; }
// ---------------------------------------------------------------- the street opens
sh(DROP, YP1, (ctx, t, u) => { const D = YP1 - DROP, z = track(u, [[0, 0], [0.42, 0.42, easeOut], [D, 1, lin]]), kick = kickE ? clamp(kickE(t)) : 0, cam = { x: lerp(26, -14, u / D), y: lerp(262, 206, z), z: lerp(520, 432, z), f: 1500, hy: lerp(600, 566, z) + 4 * kick, r: lerp(-0.012, 0.004, z) };
    ysStreet(ctx, cam, t, { disp: '2000' }); ysCrowd(ctx, cam, t); const pr = camPr(cam); { const s = glowSprite('#ffb87a', 256, 1.5); ctx.globalAlpha = 0.10; ctx.drawImage(s, -200, 300, 1480, 900); ctx.globalAlpha = 1; }
    for (const [x, y, z_, r, c, a] of [[-170, 262, -210, 17, '#e8323c', 0.1], [-146, 286, -230, 16, '#f0b83c', -0.1], [176, 270, -200, 17, '#3c78d8', 0.12], [205, 244, -230, 16, '#e85aa0', 0.2], [148, 300, -260, 15, '#40b070', -0.08]]) { const p = pr(x + 3 * Math.sin(t * 1.7 + x), y + 3 * Math.sin(t * 2.3 + x), z_); yeBalloon(ctx, p[0], p[1], r * p[2], c, a + 0.06 * Math.sin(t * 2 + x), 4, t); }
    yeFlakes(ctx, t, { n: 90, r0: 1.2, r1: 3.4, a: 0.7, seed: 3 }); yeConfetti(ctx, t, { n: 90, seed: 14, s0: 5, s1: 11, t0: DROP - 0.35 });
    const L = YPD.map(d => ypDancer(t, d)).sort((a, b) => a.F.z - b.F.z); for (const { F, S } of L) jfFeet(ctx, cam, F, { k: 0.8, c: '#04040e' }), void S; litLayer(ctx, x => { for (const { F } of L) yeFig(x, cam, F, t); }, LIGHT.street(t));
    yeFlakes(ctx, t, { n: 26, r0: 4, r1: 12, a: 0.75, seed: 8, v: 1.5 }); yeConfetti(ctx, t, { n: 34, seed: 31, s0: 14, s1: 30, t0: DROP - 0.1 }); for (const [x, y, r, c, a] of [[70, 1690, 130, '#e8323c', 0.2], [1010, 1610, 120, '#3c78d8', -0.2]]) void x, void y, void r, void c, void a;
    if (u < 0.10) { ctx.fillStyle = `rgba(255,226,186,${0.20 * (1 - u / 0.10)})`; ctx.fillRect(0, 0, W, H); }
}, { grade: 'street', vig: 0.42 });
// ---------------------------------------------------------------- low, close, the cab behind them
sh(YP1, YP2, (ctx, t, u) => { const D = YP2 - YP1, z = u / D, cam = { x: lerp(-34, 22, smooth(z)), y: 82, z: 330, f: lerp(1620, 1760, z), hy: 1010, r: 0.008 * Math.sin(u * 2) }; const back = { x: cam.x, y: 150, z: 330, f: 1620, hy: 800 }; ysStreet(ctx, Object.assign({}, cam, { hy: 1010 }), t, { disp: '2000' }); void back; ysCrowd(ctx, cam, t, { z0: -330 }); const pr = camPr(cam);
    ysTaxi(ctx, pr, 60, -175); { const r = pr(0, 122, -190); glow(ctx, r[0] + 30, r[1] - 30, 160, '#ffe0a0', 0.35); } for (const [x, y, r, c] of [[-128, 236, 17, '#e85aa0'], [-104, 256, 16, '#3c78d8'], [158, 248, 17, '#f0b83c']]) { const p = pr(x + 3 * Math.sin(t * 1.7 + x), y + 2 * Math.sin(t * 2.3 + x), -120); yeBalloon(ctx, p[0], p[1], r * p[2], c, 0.08 * Math.sin(t * 2 + x), 4, t); } yeFlakes(ctx, t, { n: 70, r0: 1.4, r1: 4, a: 0.7, seed: 13 }); yeConfetti(ctx, t, { n: 50, seed: 44, s0: 7, s1: 14 });
    const L = [[YPD[4], -76, -50], [YPD[1], -36, 22], [YPD[3], 38, 8], [YPD[0], 84, -46]].map(([d, x, z_]) => ypDancer(t, d, { x, z: z_, yaw: -0.0011 * x })).sort((a, b) => a.F.z - b.F.z); for (const { F } of L) jfFeet(ctx, cam, F, { k: 0.8, c: '#04040e' }); litLayer(ctx, x => { for (const { F } of L) yeFig(x, cam, F, t); }, LIGHT.street(t));
    yeFlakes(ctx, t, { n: 24, r0: 4, r1: 13, a: 0.75, seed: 28, v: 1.6 }); yeConfetti(ctx, t, { n: 30, seed: 71, s0: 16, s1: 34 });
}, { grade: 'street', vig: 0.42 });
// ---------------------------------------------------------------- over them all, to the display
sh(YP2, YP3, (ctx, t, u) => { const D = YP3 - YP2, v = u / D, k = v < 0.30 ? 0.035 * v / 0.30 : lerp(0.035, 1, ((v - 0.30) / 0.70) ** 1.7), zd = YS.tz + lerp(6420, 300, k) , cy = lerp(lerp(150, 350, smooth(clamp(v / 0.30))), 1280, smooth(clamp((k - 0.02) / 0.6))), cam = { x: lerp(-30, 20, k), y: cy, z: zd, f: lerp(1450, 1500, k), hy: lerp(760, 960, smooth(clamp((k - 0.1) / 0.7))), r: 0.02 * Math.sin(v * 3) * (1 - k) }, late = t > bt(8.25);
    ysStreet(ctx, cam, t, { refl: lerp(0.5, 0.14, smooth(clamp(k * 5))), disp: late ? '00' : '2000', dispC: late ? '#ff6a3c' : '#ffbe4a', dispK: late && Math.sin(t * 90) > 0.55 ? 0.35 : 1 }); ysCrowd(ctx, cam, t, { back: 1 });
    yeFlakes(ctx, t, { n: 80, r0: 1.4, r1: 5, a: 0.7 * (1 - k * 0.8), seed: 23, v: 1 + 3 * k }); if (k < 0.5) { const L = [[YPD[0], -82, 60], [YPD[3], -12, 92], [YPD[4], 70, 66]].map(([d, x, z_]) => ypDancer(t, d, { x, z: z_, yaw: Math.PI - 0.001 * x })); L.splice(0, 9, ...L.filter(q => cam.z - q.F.z > 95)); if (L.length) { for (const { F } of L) jfFeet(ctx, cam, F, { k: 0.8, c: '#04040e' }); litLayer(ctx, x => { for (const { F } of L) yeFig(x, cam, F, t); }, LIGHT.street(t, { mul: '#4a4674' })); } } yeConfetti(ctx, t, { n: 46, seed: 91, s0: 8, s1: 26, k: 1 - smooth(clamp((k - 0.4) / 0.4)) });
}, { grade: 'street', vig: 0.45 });
