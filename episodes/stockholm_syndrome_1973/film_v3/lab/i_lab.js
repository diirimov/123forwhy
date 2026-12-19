// STOCKHOLM SYNDROME — 1973 · section I lab: lab/i_lab.html#ihand:[rot, roll, pose, wx, wy, size] (Karin's hand over her
// nose and mouth in the gas), #police (a 1973 Swedish officer: cap, gas mask), #press (photographers)
'use strict';
SHEETS.ihand = function (ctx, t, arg) {
    const V = Array.isArray(arg) ? arg : [];
    const variants = V.length ? V : [[-0.62, 0.75, 'cup', 95, 300], [-0.5, 1.2, 'drape', 40, 230], [-0.7, 0.9, 'flat', 50, 220], [-0.4, 1.6, 'drape', 30, 220], [-0.9, 1.3, 'clasp', 60, 230], [-0.3, 2.0, 'flat', 20, 215]];
    variants.forEach((v, i) => cell(ctx, (i % 2) * 540, Math.floor(i / 2) * 640, 540, 640, ['#5a6280', '#20263a'], c => {
        const s = 0.6, fx = 270, fy = 260, P = SS.karin, Lt = { x: -0.45, key: '#f0f4ff', amb: '#1a2038', rim: '#ffd0a0', rimK: 0.8, k: 0.92 };
        const ex = { closed: 0.85, squint: 0.8, browIn: 0.85, fearBrow: 0.5, tear: 0.8, jaw: 0.2, pitch: 0.06, yaw: 0.1, shoulders: 0.3, blink: 0 }, late = {};
        hvFace(c, fx, fy, s, P, ex, Lt, t, { arms: { R: { w: [fx + v[3] * s, fy + v[4] * s], elbow: [fx + (v[6] ?? 300) * s, fy + (v[7] ?? 620) * s], hand: { pose: v[2] }, handFn: (cc, q) => { late.q = q; late.M = cc.getTransform(); return null; }, topLit: true },
            L: { w: [fx - 170 * s, fy + 860 * s], elbow: [fx - 270 * s, fy + 560 * s], hand: { pose: 'relaxed' } } } });
        if (late.q) { c.save(); c.setTransform(late.M); const q = late.q; cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, v[0], 1, P.skin, Lt, { pose: v[2], roll: v[1], size: v[5] ?? 1 }); c.restore(); }
    }, JSON.stringify(v)));
};
// #police: a 1973 officer's head with the cap, the helmet and gas mask, and the helmet as a silhouette; three yaws
SHEETS.police = function (ctx, t) {
    const P = sIPoliceP(911), Lt = { x: -0.4, key: '#fff4e4', amb: '#3a3040', rim: '#ffe0b0', rimK: 0.8, k: 0.92 };
    [['cap', 0], ['cap', 0.4], ['helmet', 0], ['helmet', -0.35], ['sil', 0], ['sil', 0.3]].forEach(([k, yaw], i) => cell(ctx, (i % 2) * 540, Math.floor(i / 2) * 640, 540, 640, ['#c8b8a0', '#8a7a68'], c => {
        const s = 0.85, fx = 270, fy = 300, ex = { yaw, lookX: yaw, blink: 0 };
        const draw = cc => { hvFace(cc, fx, fy, s, P, ex, Lt, t, { arms: { L: { w: [fx - 150 * s, fy + 900 * s], elbow: [fx - 250 * s, fy + 600 * s], hand: { pose: 'relaxed' } }, R: { w: [fx + 150 * s, fy + 900 * s], elbow: [fx + 250 * s, fy + 600 * s], hand: { pose: 'relaxed' } } } });
            sIHeadgear(cc, fx, fy, s, k === 'cap' ? 'cap' : 'helmet', { yaw, sil: k === 'sil' }); };
        if (k === 'sil') sISil(c, 'lab', draw, '#1c2232', 1); else draw(c);
    }, k + ' ' + yaw));
};
