// agent K: hand pose sheets (lab/k_lab.html#deskhands:{...})
'use strict';
SHEETS.deskhands = function (ctx, t, arg) {
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(0, 0, W, H);
    const A = arg || {}, pitches = A.pitches || [-0.5, -0.75, -0.95, -1.15], rolls = A.rolls || [-0.2, 0.15, 0.45], pose = A.pose || 'flat';
    ctx.font = '700 22px Inter'; ctx.fillStyle = '#fff';
    pitches.forEach((p, i) => rolls.forEach((r, j) => { const x = (A.x0 ?? 180) + j * (A.dx ?? 340), y = (A.y0 ?? 220) + i * (A.dy ?? 430); ctx.fillText(`p ${p} r ${r}`, x - 120, y - 150);
        const o = Object.assign({ pose, roll: r, pitch: p, size: 1, fan: A.fan ?? -0.1 }, A.o || {});
        if (typeof pose === 'object') o.pose = pose;
        cvHand2(ctx, x, y, 0.75, Math.PI + (A.rot || 0), A.side || 1, SS.karin.skin, { x: -0.55, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.9, k: 1 }, o);
        ctx.fillStyle = '#f00'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#fff'; }));
};
