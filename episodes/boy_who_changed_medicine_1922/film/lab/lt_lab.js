'use strict';
const LT_L = { x: 0.55, key: '#ffe6c4', amb: '#2a2630', rim: '#fff0d8', rimK: 0.7, k: 1 };
const LAB = {};
LAB.faces = (ctx, t, A) => {
    ctx.fillStyle = '#3a3a44'; ctx.fillRect(0, 0, W, H);
    const items = [[LEO, LT_EX.happy, {}], [LEO, LT_EX.weary, { waste: 0.6, pallor: 0.3, wear: 'pj' }], [LEO, LT_EX.dying, { waste: 1, pallor: 0.6, wear: 'pj' }],
        [MOM, LT_EX.worry, {}], [DAD, LT_EX.grave, {}], [MOM, LT_EX.joyTears, {}],
        [BANT, LT_EX.focus, {}], [BEST, LT_EX.kind, {}], [DOCW, LT_EX.grave, {}], [NURSE, LT_EX.kind, {}], [LEO, LT_EX.laugh, {}], [LEO, LT_EX.hope, { waste: 0.8, pallor: 0.2, wear: 'pj' }]];
    items.forEach(([P, ex, o], i) => {
        const cx = 180 + (i % 3) * 360, cy = 230 + Math.floor(i / 3) * 470;
        ctx.save(); ctx.beginPath(); ctx.rect(cx - 178, cy - 228, 356, 466); ctx.clip();
        ctx.fillStyle = '#4a4650'; ctx.fillRect(cx - 178, cy - 228, 356, 466);
        const e = Object.assign({}, ex, { waste: o.waste || 0, pallor: o.pallor || 0, yaw: (i % 2 ? -0.15 : 0.15), blink: 0 });
        ttFace(ctx, cx, cy - 20, 0.62, P, e, LT_L, t, { wear: o.wear });
        ctx.restore();
        ctx.fillStyle = '#fff'; ctx.font = '700 22px Inter'; ctx.fillText(P.name + (o.waste ? ' w' + o.waste : ''), cx - 170, cy + 228);
    });
};
// sets: #set:{"n":"ward","mood":"winter","z":1}
LAB.set = (ctx, t, A) => {
    const cam = { x: A.x || 0, y: A.y || 0, z: A.z || 1, r: 0 }, o = Object.assign({}, A);
    const fn = { ward: ltWard, kitchen: ltKitchen, street: ltStreet, lab: ltLab, corridor: ltCorridor }[A.n || 'ward'];
    fn(ctx, t, cam, o);
    const m = ltMood(o);
    if (A.n === 'ward' && A.bed !== false) layer(ctx, cam, 1, () => {
        ltIronBed(ctx, t, 540, 1330, 1, m);
        ltPillows(ctx, 540, 1060, 1, m);
        ttFace(ctx, 540, 1000, 0.95, LEO, Object.assign({}, LT_EX.dying, { waste: 1, pallor: 0.6, blink: 0 }), ltLight(m), t, { wear: 'pj' });
        ltBedFront(ctx, t, 540, 1280, 1, m, { footRail: true });
        ltCabinet(ctx, t, 940, 1400, 0.9, m);
    });
    if (A.n === 'kitchen') layer(ctx, cam, 1, () => { ltTable(ctx, t, 540, 1420, 900, m); ltSupper(ctx, t, 540, 1380, 1, m); });
    if (A.n === 'street') layer(ctx, cam, 1, () => { contactShadow(ctx, 400, 1560, 90, 0.4); ttFigure(ctx, 400, 1560, 0.8, LEO, ttIdlePose(t, { seed: 2, ex: LT_EX.happy }), ltLight(m), t); });
    ctx.setTransform(1, 0, 0, 1, 0, 0); post(ctx, t, { grade: A.grade || null });
};
LAB.props = (ctx, t, A) => {
    const m = ltMood(A); ctx.fillStyle = '#303038'; ctx.fillRect(0, 0, W, H);
    ltSyringe(ctx, 540, 260, 1, -0.1, 0.7, t);
    ltVial(ctx, 220, 760, 1, t); ltTestTube(ctx, 470, 760, 1, A.k ?? 1, t); ltTestTube(ctx, 560, 760, 1, 0, t);
    ltScale(ctx, t, 850, 1250, 0.7, m, { weight: 0.3 });
    ltTray(ctx, t, 400, 1500, 0.8, m, { show: 1 });
    ltGlass(ctx, 160, 1100, 1.4, 0.5, m, t);
};
LAB.bodies = (ctx, t, A) => {
    ctx.fillStyle = '#4a4650'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#3a3640'; ctx.fillRect(0, 1500, W, 420);
    const L = LT_L;
    [[LEO, 130, {}], [MOM, 330, {}], [DAD, 530, {}], [BANT, 730, {}], [NURSE, 930, {}]].forEach(([P, x], i) => { contactShadow(ctx, x, 1600, 80, 0.4); ttFigure(ctx, x, 1600, 0.75, P, ttIdlePose(t, { seed: i + 1, ex: LT_EX.calm }), L, t); });
    [[BEST, 250], [DOCW, 600], [LEO, 900]].forEach(([P, x], i) => { ttFigure(ctx, x, 900, 0.62, P, ttWalkPose ? ttIdlePose(t + i, { seed: 9 + i, turn: -0.3, ex: LT_EX.kind }) : {}, L, t); });
};
// medical: #med:{"n":"body","o":{...}}
LAB.med = (ctx, t, A) => {
    const cam = { x: A.x || 0, y: A.y || 0, z: A.z || 1, r: 0 };
    const fn = { body: ltBodyM, blood: ltBloodM, cell: ltCellM, tissue: ltTissueM, waste: ltWasteM }[A.n];
    fn(ctx, t, cam, A.o || {});
    ctx.setTransform(1, 0, 0, 1, 0, 0); post(ctx, t, {});
};
