// STOCKHOLM SYNDROME — 1973 · V3 model sheets: lab/v3.html#partner (the second criminal), #cast3 (the four hostages, the two men)
'use strict';
SHEETS.partner = function (ctx, t, arg) {
    const BG = ['#8a6a48', '#3a2618'], L = arg === 'night' ? LT_VAULT : LT_BANK;
    const E = [['partner: front', { browDown: 0.15, smile: 0.1, lookX: -0.1 }], ['3/4, wary', { yaw: 0.3, lookX: 0.5, browDown: 0.3 }], ['3/4 other side, a half smile', { yaw: -0.3, lookX: -0.4, smile: 0.35, cheek: 0.2 }],
               ['talking', { jaw: 0.25, browUp: 0.3, lookX: 0.2 }], ['tired (day 6)', { open: 0.6, sad: 0.3, browIn: 0.25, pitch: 0.1 }], ['the gunman, shirt', null]];
    E.forEach(([lab, ex], i) => cell(ctx, (i % 2) * 540, Math.floor(i / 2) * 640, 540, 640, BG, c => ex ? hvFace(c, 270, 300, 0.62, ssV3Cast('partner', 40), Object.assign({ blink: 0 }, ex), L, t)
        : hvFace(c, 270, 300, 0.62, ssV3Cast('gunmanShirt', 40), { blink: 0, browIn: 0.2, lookX: 0.2 }, L, t), lab));
};
