// AACHEN 1374 · scene 2, THE DANCING EPIDEMIC (beats 7-18)
'use strict';
function s2Init() {}
const S2CAST = [['lies', 0, 58, { who: 'lies', mood: 'panic' }], ['bruno', -34, -42, { who: 'bruno', mood: 'worn' }], ['till', 36, -42, { who: 'till', mood: ['fright', 'pain', 0.35] }], ['agnes', -73, -140, { who: 'agnes', mood: 'plead' }], ['ilse', 72, -140, { who: 'ilse', mood: 'trance' }]];
const CROWD_IDS = ['heyn', 'metta', 'jost', 'fia', 'gela', 'wolf', 'ida', 'cath', 'gerd', 'bela', 'peter', 'elsa', 'conrad', 'adel', 'dora', 'lamb', 'jutta', 'jost1', 'metta1', 'heyn1', 'fia1', 'wolf1', 'ida1', 'peter1', 'gela1', 'gerd1', 'cath1', 'conrad1', 'elsa1', 'bela1', 'till1', 'adel1', 'jost2', 'metta2', 'wolf2', 'fia2', 'peter2', 'ida2', 'gerd2', 'cath2'];
const S2ROWS = dnRows(CROWD_IDS, { rows: 6, z0: -250, dz: 110, w0: 130, dw: 62, gap: 84 });
function s2Shot(ctx, t, u) { const b = t / JB, k = smooth(clamp((b - 9) / 8)), cam = { x: 0, y: lerp(240, 400, k), z: lerp(700, 900, k), f: lerp(3290, 2350, k), hy: lerp(236, 330, k) }; tnBack(ctx, cam, t, { cloud: 60, cath: { x: 0, k: 0.95 } }); const L = dnCrowd(S2CAST.concat(S2ROWS), t, cam); window.NFIG = L.length; aaScene(ctx, cam, t, L, { near: false, skip: ['nearL', 'nearR'], haze: -900, hazeA: 0.18, shade: 0.44, air: 0.5, lit: dayLit(0) }); }
sh(bt(7), bt(18), s2Shot, { grade: 'sun', vig: 0.40, grain: 0.05 });
