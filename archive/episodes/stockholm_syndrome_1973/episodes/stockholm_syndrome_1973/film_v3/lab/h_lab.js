// STOCKHOLM SYNDROME — 1973 · section H model sheets: lab/h_lab.html#cops (officers: cap, gas mask), #dial (the
// rotary dial ECU at rest / pulled / returning), #rifle (officers holding rifles), #phone (handset, cord)
'use strict';
SHEETS.cops = function (ctx, t, arg) {
    const BG = ['#8a7a7a', '#3a2a30'], L = SH_LT_EV;
    const E = [[0, { browDown: 0.3, browIn: 0.2 }, 'front, cap'], [1, { yaw: 0.35, lookX: 0.6, browDown: 0.4 }, '3/4 right, cap'], [2, { yaw: -0.35, lookX: -0.5, browDown: 0.2, jaw: 0.2 }, '3/4 left, cap'],
               [3, { yaw: 0.2, lookX: 0.3 }, 'mask k=0.5', 0.5], [4, { yaw: 0.25, lookX: 0.3 }, 'mask on', 1], [5, { yaw: -0.3, lookX: -0.4 }, 'mask on, 3/4 left', 1]];
    E.forEach(([i, ex, lab, mk], j) => cell(ctx, (j % 2) * 540, Math.floor(j / 2) * 640, 540, 640, BG, c => {
        const P = sH_COPS[i], e = Object.assign({ blink: 0 }, ex); hvFace(c, 270, 330, 0.62, P, e, L, t);
        if (mk !== undefined) sHMask(c, 270, 330, 0.62, e, L, { k: mk }); sHCap(c, 270, 330, 0.62, e, L); }, lab));
};
SHEETS.rifle = function (ctx, t, arg) {
    ctx.fillStyle = '#6a6070'; ctx.fillRect(0, 0, W, H); const C = cvCam({ f: 900, cx: 540, hy: 1100, X: 0, Y: 1.0 }); C.near = 0.6;
    ctx.fillStyle = '#4a4440'; ctx.fillRect(0, 1100, W, 820);
    const L = SH_LT_EV;
    sHStand(ctx, C, -1.3, 4.2, sH_COPS[0], L, t, { yaw: 0.5, rifle: { aim: 1, dir: -0.05 }, ex: { yaw: 0.5, lookX: 0.8 } });
    sHStand(ctx, C, 0.2, 4.2, sH_COPS[1], L, t, { yaw: 0.3, rifle: { aim: 0, dir: -0.05 } });
    sHStand(ctx, C, 1.6, 4.2, sH_COPS[2], L, t, { yaw: -0.4, rifle: { aim: 0.5, dir: 3.1 }, mask: { k: 1 } });
};
