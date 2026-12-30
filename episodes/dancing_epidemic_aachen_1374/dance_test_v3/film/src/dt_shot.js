// AACHEN 1374 · DANCE TEST V3: one take, one frame that does not move, five people, one dance
'use strict';
const DTC = { x: 0, y: 238, z: 900, f: 3680, hy: 640 };
// a wedge: LIESBETH in front, the two men behind her shoulders, the two women behind theirs
const DT5 = [
    { who: 'lies', id: 'lies', x: 18, z: 50, mood: 'panic', eyes: [[-1, -0.5, 0.1], [0.42, 0.55, 0.1], [0.95, 0.0, 0.75], [1.42, 0.0, -0.05], [2.05, -0.75, 0.05], [2.62, 0.05, 0.6], [3.05, 0.65, -0.35], [3.55, 0.0, 0.0], [4.15, 0.6, 0.15], [4.75, 0.05, -0.1], [5.45, -0.6, 0.2]], blinks: [[0.40, 0.14], [2.03, 0.15], [3.52, 0.14], [5.42, 0.15]] },
    { who: 'bruno', id: 'bruno', x: -31, z: -62, mood: 'worn', blinks: [[0.62, 0.30], [1.62, 0.34], [2.75, 0.26], [3.95, 0.36], [5.15, 0.32]] },
    { who: 'till', id: 'till', x: 67, z: -62, mood: ['fright', 'pain', 0.35], eyes: [[-1, 0.2, 0.6], [0.7, -0.6, 0.1], [1.25, 0.7, 0.3], [1.9, 0, 0.8], [2.7, 0.65, -0.5], [3.4, 0, 0.1], [4.1, -0.6, 0.5], [5.0, 0.4, 0.4]], blinks: [[0.68, 0.13], [1.88, 0.14], [3.38, 0.13], [4.98, 0.14]] },
    { who: 'agnes', id: 'agnes', x: -76, z: -165, mood: 'plead', eyes: [[-1, 0.7, 0.1], [0.55, -0.6, 0.55], [1.1, -0.1, -0.2], [1.75, 0.75, 0.15], [2.45, 0.1, 0.7], [3.15, 0.6, -0.5], [3.8, -0.7, 0.1], [4.6, 0.7, 0.5], [5.3, 0, -0.1]], blinks: [[1.08, 0.14], [2.42, 0.14], [3.77, 0.14], [5.28, 0.14]] },
    { who: 'ilse', id: 'ilse', x: 109, z: -165, mood: 'trance', blinks: [[1.95, 0.30], [4.55, 0.34]] }];
function dtInit() { }
function dtShot(ctx, t) { const cam = DTC; tnBack(ctx, cam, t, { cloud: 60, cath: { x: 0, k: 0.95 } }); const L = DT5.map((q, i) => { const F = dtMake(q.who, q.id, { x: q.x, z: q.z, yaw: 0 }, t, q); F.face = fcAct(q.mood, t, 3 + i, { eyes: q.eyes, blinks: q.blinks }); mvSee(F, cam, { max: 1.1 }); if (q.id === 'lies') F.faceOver = hrTears(t, [[-1, -1.2, 1.4, 0.05, 2.9], [1, -0.6, 2.3, 0.1, 2.8], [-1, 1.0, 3.2, 0.1, 2.8], [1, 2.0, 4.4, 0.1, 2.9], [-1, 2.9, 5.2, 0.1, 2.8], [1, 4.0, 6.6, 0.1, 2.8], [-1, 4.9, 7.4, 0.1, 2.9]]); return F; }); aaScene(ctx, cam, t, L, { near: false, skip: ['nearL', 'nearR'], haze: -900, hazeA: 0.18, shade: 0.44, air: 0.5, lit: { mul: '#b88e98', warm: [[940, 560, 1800, '#fff4d8', 1.0], [360, 1300, 1400, '#f2c296', 0.66]], rims: [[-2.6, 1.6, '#ffe6ac', 0.66, 0.5]] } }); }
sh(0, 6.2, dtShot, { grade: 'sun', vig: 0.40, grain: 0.05 });
