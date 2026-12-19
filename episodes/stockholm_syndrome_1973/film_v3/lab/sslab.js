// STOCKHOLM SYNDROME — 1973 · model sheets. Open lab/ss.html#cast (or #karin, #kexpr, #gunman, #others)
'use strict';
const LT_BANK = { x: 0.5, key: '#fff0d8', amb: '#4a3020', rim: '#ffd9a0', rimK: 0.8, k: 1 };      // warm morning daylight
const LT_VAULT = { x: -0.55, key: '#b8c8ff', amb: '#0a0e1c', rim: '#5a86ff', rimK: 1.3, k: 0.85 };  // the vault at night, the blue beacon
SHEETS.cast = function (ctx, t) {
    const BG = ['#8a6a48', '#3a2618'];
    cell(ctx, 0, 0, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.karin, { smile: 0.5, cheek: 0.35, lookX: 0.15 }, LT_BANK, t), 'Karin, 23 (lead)');
    cell(ctx, 540, 0, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.gunman, { browDown: 0.35, smile: 0.12, lookX: -0.1 }, LT_BANK, t), 'the gunman (aviators)');
    cell(ctx, 0, 640, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.gunmanBare, { browIn: 0.2, sad: 0.15, lookX: 0.2 }, LT_BANK, t), 'the gunman (night, no glasses)');
    cell(ctx, 540, 640, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.elin, { smile: 0.3, cheek: 0.2 }, LT_BANK, t), 'Elin, 21 (the jacket)');
    cell(ctx, 0, 1280, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.maj, { smile: 0.25 }, LT_BANK, t), 'Maj, 34');
    cell(ctx, 540, 1280, 540, 640, BG, c => hvFace(c, 270, 300, 0.62, SS.sven, { smile: 0.2, lookX: -0.2 }, LT_BANK, t), 'Sven, 26');
};
SHEETS.karin = function (ctx, t, arg) {
    const P = SS.karin, L = arg === 'night' ? LT_VAULT : LT_BANK;
    cell(ctx, 0, 0, 1080, 1920, arg === 'night' ? ['#1a2034', '#05060c'] : ['#8a6a48', '#3a2618'], c => hvFace(c, 540, 760, 1.55, P, { blink: 0, smile: arg === 'night' ? 0 : 0.45, cheek: 0.3, fearBrow: arg === 'night' ? 0.6 : 0, wide: arg === 'night' ? 0.4 : 0 }, L, t), 'Karin');
};
SHEETS.gunman = function (ctx, t, arg) {
    const P = arg === 'bare' ? SS.gunmanBare : SS.gunman;
    cell(ctx, 0, 0, 1080, 1920, ['#6a5440', '#2a1c12'], c => hvFace(c, 540, 760, 1.5, P, { blink: 0, browDown: 0.3, smile: 0.08 }, LT_BANK, t), 'the gunman');
};
SHEETS.kexpr = function (ctx, t) {
    const P = SS.karin, BG = ['#7a6048', '#2a1e16'];
    const E = [['normality: a smile', { smile: 0.6, cheek: 0.45, lookX: 0.2 }], ['shock', { browUp: 1, wide: 0.6, jaw: 0.3, smile: 0 }], ['terror', { fearBrow: 0.9, browUp: 0.5, wide: 0.55, jaw: 0.18, lookX: 0.5 }],
               ['exhaustion', { open: 0.55, sad: 0.4, browIn: 0.3, pitch: 0.12, lookY: 0.4 }], ['relief', { closed: 0.85, smile: 0.25, browUp: 0.3 }], ['trust (3/4)', { yaw: 0.28, lookX: 0.55, smile: 0.25, cheek: 0.15, browUp: 0.15 }],
               ['fear of the police', { yaw: -0.3, lookX: -0.7, fearBrow: 0.7, browIn: 0.5, sad: 0.3 }], ['listening, night', { yaw: 0.2, lookX: 0.6, browIn: 0.35, open: 0.8 }], ['the call (pleading)', { browUp: 0.6, fearBrow: 0.5, jaw: 0.2, sad: 0.4, lookY: -0.2 }]];
    E.forEach(([lab, ex], i) => cell(ctx, (i % 3) * 360, Math.floor(i / 3) * 640, 360, 640, BG, c => hvFace(c, 180, 290, 0.48, P, Object.assign({ blink: 0 }, ex), LT_BANK, t), lab));
};
SHEETS.crowd = function (ctx, t, arg) {
    const BG = ['#a88a68', '#4a3424'], base = +(arg || 7301);
    for (let i = 0; i < 8; i++) { const P = ssPerson70(base + i), x = (i % 4) * 270, y = Math.floor(i / 4) * 960;
        cell(ctx, x, y, 270, 960, BG, c => { const sF = 0.2; cvFig2(c, 135, 900, sF, P, { bodyYaw: 0.15 * ((i % 3) - 1), weight: 0.4, ex: { smile: 0.2, blink: 0 } }, LT_BANK, t); }, P.hair + ' ' + P.top); }
};
SHEETS.faces70 = function (ctx, t, arg) {
    const BG = ['#a88a68', '#4a3424'], base = +(arg || 7301);
    for (let i = 0; i < 12; i++) { const P = ssPerson70(base + i), x = (i % 3) * 360, y = Math.floor(i / 3) * 480;
        cell(ctx, x, y, 360, 480, BG, c => hvFace(c, 180, 220, 0.42, P, { smile: 0.25, blink: 0 }, LT_BANK, t), P.hair + ' ' + P.top); }
};
// hands seen from above (the counting insert): poses x rolls
SHEETS.hands = function (ctx, t, arg) {
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(0, 0, W, H); const poses = ['hold', 'pinch', 'flat', 'relaxed', 'cup', 'clasp'], rolls = [-1.2, -0.6, 0, 0.6, 1.2, 2.4];
    ctx.font = '700 22px Inter'; ctx.fillStyle = '#fff';
    poses.forEach((p, i) => rolls.forEach((r, j) => { const x = 100 + j * 175, y = 150 + i * 300; ctx.fillText(p + ' ' + r, x - 70, y - 110);
        cvHand2(ctx, x, y, 0.62, 0, (arg && arg.side) || 1, SS.karin.skin, LT_BANK, { pose: p, roll: r }); }));
};
// the gunman's gun handling: aim x gunRot
SHEETS.gunpose = function (ctx, t, arg) {
    ctx.fillStyle = '#d8c8a8'; ctx.fillRect(0, 0, W, H); const aims = [0, 0.6, 1.0], rots = [0, -0.6, -1.1];
    ctx.font = '700 24px Inter'; ctx.fillStyle = '#000';
    aims.forEach((a, i) => rots.forEach((r, j) => { const C = { f: 700, cx: 180 + j * 360, hy: 120 + i * 640, X: 0, Y: 1.8 }; ctx.fillText(`aim ${a} rot ${r}`, 40 + j * 360, 60 + i * 640);
        ssGunmanFig(ctx, C, 0, 2.2, LT_BANK, t, { P: SS.gunman, yaw: 0.22, aim: a, gunRot: r, flash: (arg && arg.flash) || 0 }); }));
};
SHEETS.gunup = function (ctx, t, arg) {
    ctx.fillStyle = '#d8c8a8'; ctx.fillRect(0, 0, W, H); const at = (arg && arg.at) || [[-40, 380], [-80, 300], [0, 450]], rots = (arg && arg.rots) || [-1.7, -1.9, -2.1];
    ctx.font = '700 24px Inter'; ctx.fillStyle = '#000';
    at.forEach((a, i) => rots.forEach((r, j) => { const C = { f: 700, cx: 180 + j * 360, hy: 120 + i * 640, X: 0, Y: 1.8 }; ctx.fillText(`at ${a} rot ${r}`, 40 + j * 360, 60 + i * 640);
        const F = ssAt(C, 0, 0, 2.2), sF = F.s;
        ssGunmanFig(ctx, C, 0, 2.2, LT_BANK, t, Object.assign({ P: SS.gunman, yaw: 0.22, gunAt: a, gunRotAbs: r, flash: 0.9, elbowL: null, ex: { lookY: -0.6, pitch: -0.2 } }, (arg && arg.o) || {})); }));
};
