// ============================================================================
// AACHEN 1374 · scene 1, THE HOOK (beats 0-7) and the last beat of the film (133-134), which runs into it
//   LIESBETH from the breast up; her body does the dance, her face begs for help. The camera goes back: behind her everybody does the same
// ============================================================================
'use strict';
function s1Init() {}
const S1N = q => { const s = dtGet('lies', dcA(q)); return V.add(skAt(s).N, s.H[1], 10); }, S1CAST = [['bruno', -52, -96, { who: 'bruno', mood: 'worn' }], ['till', 56, -104, { who: 'till', mood: ['fright', 'pain', 0.35] }], ['agnes', -104, -190, { who: 'agnes', mood: 'plead' }], ['ilse', 102, -196, { who: 'ilse', mood: 'trance' }]];
const S1EY = [[-2, 0.1, 0.0], [0.10, 0.0, -0.08], [0.46, 0.45, 0.10], [0.80, -0.35, 0.15], [1.18, 0.0, -0.10], [1.62, -0.6, 0.0], [1.98, 0.55, 0.05], [2.34, 0.0, -0.15], [2.80, 0.2, 0.1]];
// her head stays with us while the dance turns the rest of her
const s1Over = (s, c) => { const y = Math.atan2(s.H[2][0], s.H[2][2]), p = -Math.asin(clamp(s.H[2][1], -1, 1)); skLook(s, 0.42 * y + 0.05 * Math.sin(c * 2.1), 0.55 * p - 0.05, 0.5 * Math.atan2(s.C[1][0], s.C[1][1]) + 0.04 * Math.sin(c * 1.7), 0.85); return s; };
function s1Shot(ctx, t0) { const t = t0 > 30 ? t0 - DUR : t0, b = t / JB, k = AF.lies.k, F = dnMake('lies', 'lies', { x: 0, z: 0, yaw: 0 }, t, { over: s1Over, c: t / JB - 7 }); F.face = fcAct(['panic', 'weep', 0.25 + 0.4 * smooth(clamp((t - 0.6) / 1.2))], t, 3, { eyes: S1EY, blinks: [[0.52, 0.14], [1.50, 0.13], [2.62, 0.14]] });
    F.faceOver = hrTears(t, [[-1, -1.3, 0.9, 0.05, 2.7], [1, -0.8, 1.3, 0.1, 2.7], [-1, 0.35, 1.9, 0.1, 2.5], [1, 0.9, 2.6, 0.1, 2.5], [-1, 1.5, 3.3, 0.1, 2.5], [1, 2.1, 3.9, 0.1, 2.5]]);
    const h = [0, 0, 0]; for (let i = 0; i < 13; i++) { const q = S1N(t + (i / 12 - 0.5) * 1.1); for (let e = 0; e < 3; e++) h[e] += q[e] / 13; } const u = smooth(clamp((b - 2.2) / 4.6)), v = u * u * 0.35 + 0.65 * u, z = lerp(176, 455, v), cam = { x: h[0] * k * lerp(0.95, 0.4, v), y: lerp(h[1] * k - 2, 168, v), z: h[2] * k + z, f: 2750, hy: lerp(640, 520, v) }; mvSee(F, cam, { max: 1.1 });
    // behind her: the others, out of focus at first, sharper as the camera leaves
    const bl = lerp(6, 1.6, v), L = dnCrowd(S1CAST.concat(S2ROWS.map(q => [q[0], q[1] * 1.15, q[2] - 60, q[2] > -305 ? {} : { join: 99, mood: 'fright' }]).filter(q => q[2] > -720)), t, cam), sc = 0.5, bg = pooled('s1bg', W * sc, H * sc), x = bg.getContext('2d'); x.save(); x.scale(sc, sc); tnBack(x, cam, t, { cloud: 60, cath: { x: 0, k: 0.95 } }); aaScene(x, cam, t, L, { near: false, skip: ['nearL', 'nearR'], haze: -520, hazeA: 0.20, shade: 0.44, air: 0.6, lit: false }); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(240,206,190,0.55)'; x.fillRect(0, 0, W, H); x.restore();
    ctx.save(); ctx.filter = `blur(${bl.toFixed(2)}px)`; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bg, -12, -12, W + 24, H + 24); ctx.restore(); aaMotes(ctx, t + 3, 22, 0.5, 2);
    if (v > 0.5) aaCast(ctx, cam, F, { a: 0.42 }); kpLit(ctx, c => dtFig(c, cam, F, t), { mul: '#b0888f', warm: [[930, 500, 1350, '#fff2d2', 1.0], [400, 1250, 1250, '#f0b890', 0.66]], rims: [[-5.0, 3, '#ffe6ac', 0.62, 1.2], [5, 1, '#8fa0e0', 0.18, 1.6]] }); aaMotes(ctx, t + 9, 9, 0.6, 5); }
sh(0, bt(7), s1Shot, { grade: 'close', vig: 0.42, grain: 0.055 });
sh(bt(133), DUR + 0.02, s1Shot, { grade: 'close', vig: 0.42, grain: 0.055 });
