'use strict';
const GR1 = Object.assign({}, cvPerson(907, { female: true, child: false, age: 0.9 }), { name: 'gran1', hair: 'bun', hairCol: '#d4d0cc', grey: 1, facemask: 'cloth', maskCol: '#7a9ab8', top: 'cardigan', knit: '#6a7a5a', tee: '#e8e2d6', age: 0.9, v2: true, glasses: 'wire' });
const GR2 = Object.assign({}, GR1, { name: 'gran2', v2: false });
shot(100, 101, (ctx, lt, t) => {
    ctx.fillStyle = '#4a5468'; ctx.fillRect(0, 0, W, H);
    const Lt = { x: 0.4, key: '#ffe6c4', amb: '#3a3040', rim: '#ffd8a0', rimK: 0.8, k: 1 };
    hvFace(ctx, 300, 500, 0.7, GR1, { smile: 0.2, blink: 0 }, Lt, t);
    hvFace(ctx, 800, 500, 0.7, GR2, { smile: 0.2, blink: 0 }, Lt, t);
    const GL = { base: '#7a9ae0', dark: '#2a3a8a', light: '#b8ccf4', lip: '#7a9ae0' };
    cvHand2(ctx, 300, 1500, 1.4, 0.3, 1, GL, Lt, { pose: 'clasp', roll: 0.4 });
    hvFace(ctx, 800, 1300, 0.7, CV_DOC2, { blink: 0 }, LT_ICU, t);
});
shot(101, 102, (ctx, lt, t) => {
    const C = cvCam({ X: 0, Y: 1.0, hy: 1000, f: 900 }), st = cvStrobe(t);
    cvStreet(ctx, t, C, { mood: 'night', light: 0, extra: [{ z: 9, f: () => cvAmb2(ctx, C, { X: -1.5, Z: 9, yaw: Math.PI / 2, t, dist: 0, st }) }, { z: 16, f: () => cvAmb2(ctx, C, { X: 1.8, Z: 16, yaw: -Math.PI / 2, t, dist: 0, st }) }] });
});
