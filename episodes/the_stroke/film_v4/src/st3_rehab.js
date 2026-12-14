// ============================================================================
// THE STROKE V3 · the rehabilitation (37.5 - 45 s), the emotional heart. The night ward is shortened to one bar; then
//   R1 39.375  two-shot at the rehab table: his affected hand closes round the mug, it rises a hand's width, trembling,
//              and drops back with a clack on the beat (40.78)
//   R2 41.25   close-up: he looks down at the hand, frustrated; a breath; his eyes close
//   R3 42.19   ECU: her hand slides in under his wrist and steadies it; the trembling eases
//   R4 43.125  two-shot: together they lift it; it stays up; they look at each other
// Loaded after st2_shots_d.js: it drops the V2 R1/R2 shots and trims H1.
// ============================================================================
'use strict';
for (let i = SHOTS.length - 1; i >= 0; i--) { const n = SHOTS[i].name || ''; if (n.startsWith('R1 rehab') || n.startsWith('R2 the trembling')) SHOTS.splice(i, 1); else if (n.startsWith('H1 ')) SHOTS[i].b = B_(21); }

const ST3_R_FAIL = BB(21, 3);         // 40.78: the mug drops back onto the table
const ST3_R_TBL = 1185;               // the table's back edge on screen
const ST3_DV = { x: 300, y: 905, s: 0.8, lean: 0.05 }, ST3_WF = { x: 800, y: 935, s: 0.74, lean: -0.1 };
const ST3_MUG0 = [-20, 480, 1.3];     // his mug at rest (his torso units)

function st3RehabTable(ctx, t) {
    ctx.fillStyle = ST3_INK; ctx.fillRect(-300, ST3_R_TBL - 7, W + 600, 14);
    ctx.fillStyle = lg(ctx, 0, ST3_R_TBL, 0, H, [[0, '#ece4d4'], [1, '#bcae98']]); ctx.fillRect(-300, ST3_R_TBL + 7, W + 600, H);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-300, ST3_R_TBL + 7, W + 600, 26);
    // therapy putty, a peg board, a towel
    ctx.fillStyle = '#f0a050'; ellipse(ctx, 990, 1290, 64, 28); ctx.fill(); ctx.strokeStyle = ST3_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#c8b090'; ctx.beginPath(); ctx.roundRect(-60, 1215, 150, 90, 10); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = ['#d84a3a', '#3a8ad8', '#e8c83a', '#3aa86a'][(i + j) % 4]; ellipse(ctx, -30 + i * 44, 1240 + j * 36, 11, 11); ctx.fill(); }
}
// the mug's path in R1: a slow effortful rise, a growing tremor, then it gives way and drops on the beat
function st3R1Mug(t) {
    const rise = easeInOut(span(t, 39.86, 40.5), 1.8), give = easeIn(span(t, 40.55, ST3_R_FAIL), 2), lift = 64 * rise * (1 - give);
    const amp = (t < ST3_R_FAIL ? 1.5 + 7 * rise : 0), sh = amp * (Math.sin(t * 44) * 0.6 + Math.sin(t * 71 + 1) * 0.4);
    const d = t - ST3_R_FAIL, bounce = d > 0 ? 9 * Math.exp(-d / 0.05) * Math.abs(Math.sin(d * 60)) : 0;
    return { x: ST3_MUG0[0] + sh, y: ST3_MUG0[1] - lift - bounce, tilt: (t < ST3_R_FAIL ? 0.012 * sh - 0.06 * give : 0.05 * Math.exp(-Math.max(0, d) / 0.12) * Math.sin(d * 40)), rise, give };
}
function st3RehabPair(ctx, cam, t, o) {
    const D = Object.assign({ P: DAVID2, ex: o.ed, Lt: ST_LT.rehab, t, twist: 0.32 }, ST3_DV, o.dv || {});
    const M = Object.assign({ P: WIFE, ex: o.ew, Lt: ST_LT.rehabL, t, twist: -0.4 }, ST3_WF, o.wv || {});
    const m = o.mug, ms = ST3_MUG0[2];
    D.preArms = c => { c.fillStyle = 'rgba(60,40,20,0.28)'; ellipse(c, ST3_MUG0[0] + 4, ST3_MUG0[1] + 4, 82 * (1 - 0.003 * (ST3_MUG0[1] - m.y)), 20); c.fill(); stMug2(c, m.x, m.y, ms, m.tilt, { handle: o.handle ?? 1, t, fill: 0.7 }); if (o.slosh) o.slosh(c, m); };
    D.armL = st3ArmCup(DAVID2, -1, m.x, m.y, ms, [-300 + (o.elbowDx || 0), 350 - (o.elbowUp || 0)], { v: o.v ?? 0.44, wrap: o.wrap ?? 0.9, tilt: m.tilt });
    D.armR = st3ArmFlat(DAVID2, [170, 505], 2.75, [300, 330], { s: 0.95, mir: 1, h: { curl: [0.25, 0.22, 0.26, 0.3], sq: 0.45 } });
    // her near arm: on the table toward him, or reaching for his wrist (o.reach: screen point of his wrist)
    const w0 = st3MugWrist(m.x, m.y, ms, -1, { v: 0.44, tilt: m.tilt }), wristScr = st2Pt(D, w0[0], w0[1]);
    if (o.cup) { const mS = st2Pt(D, m.x, m.y), mM = st2Inv(M, mS[0], mS[1]); M.armL = st3ArmCup(WIFE, 1, mM[0], mM[1], ms * D.s / M.s, o.cupElbow || [-150, 380], { v: 0.22, wrap: 0.7, tilt: m.tilt + (D.lean || 0) - (M.lean || 0) }); }
    else M.armL = st3ArmFlat(WIFE, o.wHandL || [-170, 500], 0.32, [-300, 330], { s: 0.92, mir: -1, h: { curl: [0.3, 0.32, 0.36, 0.42], sq: 0.45 } });
    M.armR = st3ArmFlat(WIFE, [120, 520], 2.6, [260, 340], { s: 0.9, mir: 1, h: { curl: [0.35, 0.36, 0.4, 0.45], sq: 0.45 } });
    layer(ctx, cam, 1, () => {
        stFig(ctx, Object.assign({}, M, { pass: 'body' })); stFig(ctx, Object.assign({}, D, { pass: 'body' }));
        st3RehabTable(ctx, t);
        if (o.cup) { stFig(ctx, Object.assign({}, D, { pass: 'arms' })); stFig(ctx, Object.assign({}, M, { pass: 'arms' })); }
        else { stFig(ctx, Object.assign({}, M, { pass: 'arms' })); stFig(ctx, Object.assign({}, D, { pass: 'arms' })); }
    });
    return { D, M, wristScr };
}

// ---------------------------------------------------------------- 39.375 - 41.25 · R1 the failed lift
shot(B_(21), B_(22), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.02, x: 0, y: 30 }], [1.3, { z: 1.08, x: -30, y: 60 }], [dur, { z: 1.1, x: -40, y: 70 }]], lt, t, 0.002);
    const imp = hit(t, ST3_R_FAIL, 0.01, 0.12); cam.y += 6 * imp;
    soft(ctx, 'r1bg3', 2.4, x => layer(x, cam, 0.55, () => stRehabBack(x, t, { barsX: 880, ballX: 40 })));
    const m = st3R1Mug(t), after = smooth(span(t, ST3_R_FAIL + 0.05, ST3_R_FAIL + 0.45));
    // him: effort in the brows and jaw while it rises; after the drop the head goes down, the jaw sets
    const eff = m.rise * (1 - m.give);
    const ed = exAdd(ST2_EX.struggle, { droop: -0.5, browIn: 0.15 * eff - 0.1 + 0.25 * after, browUp: -0.2 * after, wide: -0.2 + 0.1 * eff, jaw: -0.06 + 0.04 * eff, press: 0.35 + 0.3 * after, flare: 0.1 * eff,
        yaw: 0.12, lookX: 0.2 - 0.1 * after, lookY: 0.5 + 0.35 * after, roll: 0.04 + 0.05 * after, blink: 0.35 * after });
    // her: watching the mug, hoping; on the drop her brows go up and in, she leans in
    const ew = { smile: 0.15 * eff, cheek: 0.1 * eff, browUp: 0.45 + 0.35 * after, browIn: 0.25 + 0.4 * after, yaw: -0.25, lookX: -0.62, lookY: 0.42 + 0.1 * after, roll: -0.06, press: 0.2 * after, jaw: 0.04 * hit(t, ST3_R_FAIL, 0.02, 0.4) };
    st3RehabPair(ctx, cam, t, { ed, ew, mug: m, elbowUp: 40 * eff, wrap: 0.9 - 0.25 * after, dv: { lean: 0.05 + 0.05 * after, twist: 0.32 }, wv: { lean: -0.1 - 0.06 * after },
        slosh: (c, mm) => { const d = t - ST3_R_FAIL; if (d > 0 && d < 0.5) { const k = 1 - d / 0.5; c.fillStyle = `rgba(70,34,12,${0.9 * k})`; for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.32, v = 420 + i * 60, x = mm.x + Math.cos(a) * v * d * 0.6, y = mm.y - ST_MUG.h * 1.3 + Math.sin(a) * v * d * 0.6 + 900 * d * d; ellipse(c, x, y, 7 * k + 2, 9 * k + 2); c.fill(); } } } });
    bd2Light(ctx, '#8a8070', [{ x: 300, y: 200, r: 1600, c: '#fff2dc', k: 0.8 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.75 }, name: 'R1 the failed lift' });

// ---------------------------------------------------------------- 41.25 - 42.1875 · R2 he looks down, frustrated
shot(B_(22), BB(22, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.05, x: 0, y: 14 }]], lt, t, 0);
    soft(ctx, 'r2bg3', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-260, -200); x.scale(1.5, 1.5); stRehabBack(x, t, { barsX: 760 }); x.restore(); }));
    const exhale = smooth(span(t, 41.35, 41.75)), shut = hit(t, BB(22, 1), 0.12, 0.35);
    const e = exAdd(ST2_EX.struggle, { droop: -0.45, browIn: 0.3, browUp: -0.25, wide: -0.25, jaw: -0.07 + 0.03 * exhale * (1 - exhale) * 4, press: 0.55, flare: 0.25 * exhale,
        yaw: 0.15, lookX: 0.1, lookY: 0.85, roll: 0.06 + 0.03 * exhale, blink: 0.45 + 0.5 * shut });
    stCU(ctx, cam, { P: DAVID2, ex: e, Lt: ST_LT.rehab, t, cx: 520, cy: 700 + 14 * exhale, s: 2.05, twist: 0.2, lean: 0.03 + 0.03 * exhale, armL: null, armR: null, breathK: 1.8 });
    bd2Light(ctx, '#7a7064', [{ x: 900, y: 300, r: 1500, c: '#fff2dc', k: 0.75 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.9 }, name: 'R2 frustration' });

// ---------------------------------------------------------------- 42.1875 - 43.125 · R3 ECU her hand steadies his
shot(BB(22, 2), BB(22, 4), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.06, x: 10, y: 10 }]], lt, t, 0);
    soft(ctx, 'r3bg3', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-200, 100); x.scale(1.4, 1.4); stRehabBack(x, t, { barsX: 860 }); x.restore(); }));
    const w = easeOut(span(t, 42.25, 42.75), 2.4), steady = smooth(span(t, 42.6, 43.05));
    const tr = (1 - 0.8 * steady) * (6 * Math.sin(t * 44) + 4 * Math.sin(t * 69 + 1));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(0, -380);
        ctx.fillStyle = lg(ctx, 0, 1180, 0, H + 400, [[0, '#ece4d4'], [1, '#a89a84']]); ctx.fillRect(-300, 1180, W + 600, H + 800);
        const ms = 2.3, mx = 660 + tr, my = 1650;
        ctx.fillStyle = 'rgba(60,40,20,0.3)'; ellipse(ctx, 670, my + 6, 200, 30); ctx.fill();
        stMug2(ctx, mx, my, ms, tr * 0.002, { handle: -1, t, fill: 0.7 });
        const wr = st3MugWrist(mx, my, ms, -1, { v: 0.6 });
        if (w > 0) { ctx.save(); ctx.translate((1 - w) * 520, (1 - w) * 160);
            const wr2 = st3MugWrist(mx, my, ms, 1, { v: 0.22 });
            stSleeveECU(ctx, 1400, wr2[1] + 260, wr2[0] + 70, wr2[1] + 14, 130, 88, '#c08a2c', ST_LT.rehabL);
            st3MugWrap(ctx, mx, my, ms, 1, WIFE.skin, { v: 0.22, wrap: 0.7 }); ctx.restore(); }
        stSleeveECU(ctx, -300, wr[1] + 120, wr[0] - 70, wr[1] + 12, 130, 90, DAVID2.knit, ST_LT.rehab);
        st3MugWrap(ctx, mx, my, ms, -1, DAVID2.skin, { v: 0.6, wrap: 0.75 });
        ctx.restore();
    });
    bd2Light(ctx, '#8a8070', [{ x: 600, y: 500, r: 1500, c: '#fff2dc', k: 0.8 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.85 }, name: 'R3 her hand steadies his' });

// ---------------------------------------------------------------- 43.125 - 45.0 · R4 together it rises and stays up
shot(BB(22, 4), B_(24), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.1, x: -40, y: 70 }], [dur, { z: 1.16, x: -10, y: 60 }]], lt, t, 0.002);
    soft(ctx, 'r4bg3', 2.4, x => layer(x, cam, 0.55, () => stRehabBack(x, t, { barsX: 880, ballX: 40 })));
    const rise = easeInOut(span(t, 43.35, 44.25), 2.2), look = smooth(span(t, 44.2, 44.6)), tr = (1 - 0.7 * rise) * (2.5 * Math.sin(t * 44) + 1.5 * Math.sin(t * 69));
    const m = { x: 110 + tr, y: ST3_MUG0[1] - 80 * rise, tilt: 0.004 * tr };
    const ed = exAdd(ST2_EX.struggle, { droop: -0.55, browIn: 0.25 * (1 - look), browUp: -0.1, wide: -0.15, press: 0.35 * (1 - look), jaw: -0.06, smile: 0.25 * look, cheek: 0.2 * look,
        yaw: lerp(0.12, 0.22, look), lookX: lerp(0.15, 0.6, look), lookY: lerp(0.5, 0.05, look), roll: 0.04 });
    const ew = exMix({ browUp: 0.6, browIn: 0.45, yaw: -0.25, lookX: -0.62, lookY: 0.45, roll: -0.06 }, { smile: 0.5, cheek: 0.45, browUp: 0.5, browIn: 0.3, yaw: -0.25, lookX: -0.6, lookY: 0.05, roll: -0.06, tear: 0.4 }, look);
    st3RehabPair(ctx, cam, t, { ed, ew, mug: m, elbowUp: 70 * rise, elbowDx: 60, v: 0.6, wrap: 0.75, handle: -1, dv: { x: 270 }, wv: { x: 680, lean: -0.16 }, cup: true, cupElbow: [-200, 380 - 60 * rise] });
    bd2Light(ctx, '#8a8070', [{ x: 300, y: 200, r: 1600, c: '#fff2dc', k: 0.8 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.75 }, name: 'R4 together' });
