// ============================================================================
// THE STROKE V2 · shots, act 1 (0 - 11.25 s): breakfast -> the mug drops (0.9375) -> the half smile (1.875) -> her
// fear (2.8125) -> he cannot get the words out -> his right arm drifts -> she calls at once -> into his eye.
// Cuts on beats/bars from BM (absolute timestamps; a beat is 28.125 frames).
// ============================================================================
'use strict';
const B_ = i => BM.bars[i];
const BB = (bar, beat) => BM.bars[bar] + beat * BM.beat;   // bar index (0-based), beat 0..3 (fractions allowed)
const ST_GR = { warm: 'rgba(255,170,90,0.14)', cool: 'rgba(40,70,160,0.26)', hosp: 'rgba(110,160,220,0.16)', rehab: 'rgba(255,214,160,0.14)', dark: 'rgba(30,40,90,0.2)', night: 'rgba(30,60,120,0.24)' };
function stCam(keys, lt, t, k = 0.005) { const c = camAt(lt, keys); c.z *= 1 + kickZ(t, k); return c; }
function stSpeak(t, a, b, k = 0.24, rate = 13.5) { if (t < a || t > b) return 0; const u = t - a; return k * Math.abs(Math.sin(u * rate)) * (0.65 + 0.35 * Math.sin(u * 4.7 + 1)) * smooth(clamp(u / 0.08)) * smooth(clamp((b - t) / 0.08)); }
function exMix(a, b, u) { const o = Object.assign({}, a); for (const k in b) { const va = a[k] ?? TT_EX0[k] ?? 0, vb = b[k]; o[k] = typeof vb === 'number' ? lerp(typeof va === 'number' ? va : 0, vb, u) : (u > 0.5 ? vb : va); } for (const k in a) if (!(k in b) && typeof a[k] === 'number') o[k] = lerp(a[k], TT_EX0[k] ?? 0, u); return o; }
function exAdd(e, d) { const o = Object.assign({}, e); for (const k in d) o[k] = (o[k] || 0) + d[k]; return o; }
// the laugh, driven by the hook notes (each note opens the jaw, lifts the shoulders, tips the head back a little)
function stLaugh2(t, k = 1, delay = 0) { const p = pls(LEADS, t - delay, 0.12); return exAdd(ST2_EX.laughBig, { jaw: (0.18 * p - 0.1) * k, squint: 0.08 * p * k, pitch: -0.05 * p * k, roll: 0 }); }
function stShrug(t, k = 1, delay = 0) { return 0.22 * k * pls(LEADS, t - delay, 0.13); }
// soft background: the kitchen at a low resolution (depth of field)
function stK2Soft(ctx, cam, t, key, d, depth = 0.6, o = {}) { soft(ctx, key, d, x => layer(x, cam, depth, () => stKitchen2(x, t, o))); }
// the morning light on top of a kitchen shot: dim room, warm pool from the window, the table pool
function stK2Light(ctx, cam, k = 1, extra = []) {
    const [wx, wy] = bd2Scr(cam, 0.6, ST_K.winX, ST_K.winY - 100), z = bd2Zoom(cam, 0.6);
    bd2Light(ctx, '#6e5a50', [{ x: wx, y: wy, r: 1500 * z, c: '#ffe2b8', k: 0.85 * k, bloom: 0 }, { x: wx, y: wy + 700 * z, r: 900 * z, c: '#ffd8a8', k: 0.35 * k }].concat(extra));
}

// ---------------------------------------------------------------- 0.000 - 0.469 · S01 two-shot: they laugh over breakfast
function stCouple(ctx, cam, t, o = {}) {
    const lt = o.lt || 0;
    // world placement: David left (turned right, toward her), his wife right (turned left)
    const dv = { x: 280, y: 905, s: 0.8, lean: 0.05 }, wf = { x: 805, y: 935, s: 0.74, lean: -0.05 };
    const ed = o.ed || Object.assign(stLaugh2(t, 1, 0.02), { yaw: 0.22, lookX: 0.55, roll: 0.06 }), ew = o.ew || Object.assign(stLaugh2(t, 1.1, 0.07), { yaw: -0.22, lookX: -0.55, roll: -0.05 });
    const D = Object.assign({ P: DAVID2, ex: ed, Lt: ST_LT.kitchen, t, twist: 0.35, shrugL: stShrug(t, 1, 0.02), shrugR: stShrug(t, 1, 0.02) }, dv, o.dv || {});
    const M = Object.assign({ P: WIFE, ex: ew, Lt: ST_LT.kitchenL, t, twist: -0.35, shrugL: stShrug(t, 1.1, 0.07), shrugR: stShrug(t, 1.1, 0.07) }, wf, o.wf || {});
    // V3 arms: elbows by the body, forearms toward the camera (foreshortened), hands that hold things (st3 hands).
    // his mug: held by the handle in his right hand (screen left: the side that will fail); his left hand flat on the wood
    const dm = o.dMug || { x: -10, y: 500, s: 1.3, handle: -1 }, wm = o.wMug || { x: 40, y: 490, s: 1.24, handle: 0 }, wl = -18 * (M.shrugL || 0);
    D.preArms = o.dPre || (c => stMug2(c, dm.x, dm.y, dm.s, 0, { handle: dm.handle, t, steam: 0.12 }));
    M.preArms = o.wPre || (c => stMug2(c, wm.x, wm.y + wl, wm.s, 0, { handle: wm.handle, c: '#d8e0e4', t, steam: 0.1 }));
    D.armL = o.dArmL || st3ArmHandle(DAVID2, -1, dm.x, dm.y, dm.s, [-330, 320], { rot: 0.55 });
    D.armR = o.dArmR || st3ArmFlat(DAVID2, [150, 500], 2.75, [300, 330], { s: 0.95, mir: 1, h: { curl: [0.12, 0.1, 0.14, 0.2], sq: 0.45 } });
    M.armL = o.wArmL || st3ArmCup(WIFE, -1, wm.x, wm.y + wl, wm.s, [-262, 350], { v: 0.46 });
    M.armR = o.wArmR || st3ArmCup(WIFE, 1, wm.x, wm.y + wl, wm.s, [238, 350], { v: 0.5, wrap: 0.85 });
    layer(ctx, cam, 1, () => {
        stFig(ctx, Object.assign({}, M, { pass: 'body' })); stFig(ctx, Object.assign({}, D, { pass: 'body' }));
        stTable2(ctx, t, { spill: o.spill }); stTableThings(ctx, t);
        stFig(ctx, Object.assign({}, M, { pass: 'arms' })); stFig(ctx, Object.assign({}, D, { pass: 'arms' }));
    });
    soft(ctx, 'fg' + (o.key || ''), 2, x => layer(x, cam, 1.15, () => stTableFront(x, t, o)));
}
shot(0, BB(0, 1), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [0.47, { z: 1.03, x: 0, y: 40 }]], lt, t);
    stK2Soft(ctx, cam, t, 's01', 2.4, 0.6);
    stCouple(ctx, cam, t, { lt });
    stK2Light(ctx, cam);
}, { post: { grade: ST_GR.warm, vig: 0.8 }, name: 'S01 breakfast two-shot' });

// ---------------------------------------------------------------- 0.469 - 1.875 · S02 ECU: his fingers let go; the mug
// hits the table on 0.9375 (the music's accent) and coffee splashes across the wood
const ST_MUG_T = BB(0, 2);            // 0.9375: impact
function stMugDrop(t) {
    // the fingers open from 0.56 to 0.80; the mug swings off them (pivot on the handle) and falls; lands at ST_MUG_T
    const open = easeInOut(span(t, 0.56, 0.82), 2), fall0 = 0.705, g = 5200;
    const held = { x: 650, y: 1452 }, landY = 1640;
    let x = held.x, y = held.y, tilt = 0.06 * Math.sin(t * 9) * (1 - open) + 0.22 * open, tip = 0;
    if (t >= fall0) { const dt = Math.min(t, ST_MUG_T) - fall0, T_ = ST_MUG_T - fall0, gg = 2 * (landY - held.y) / (T_ * T_); y = held.y + 0.5 * gg * dt * dt; x = held.x + 70 * dt / T_; tilt = 0.22 + 0.25 * dt / T_; }
    if (t >= ST_MUG_T) { const d = t - ST_MUG_T; x = held.x + 70; y = landY - 18 * Math.exp(-d / 0.03) * Math.sin(Math.min(d, 0.1) / 0.1 * Math.PI);
        // it lands on its rim edge and topples over toward camera-right, then rocks
        tip = easeIn(clamp(d / 0.2), 2); tilt = lerp(0.47, 1.52, tip) + 0.06 * Math.exp(-Math.max(0, d - 0.2) / 0.15) * Math.sin(Math.max(0, d - 0.2) * 30); }
    return { x, y, tilt, open, tip };
}
shot(BB(0, 1), B_(1), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [0.45, { z: 1.04, x: 10, y: 10 }], [1.4, { z: 1.1, x: 30, y: 40 }]], lt, t, 0);
    const imp = hit(t, ST_MUG_T, 0.01, 0.12); cam.x += 10 * imp * Math.sin(t * 90); cam.y += 14 * imp;
    // soft kitchen behind (we are at table height: the window glows top right)
    soft(ctx, 's02bg', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-300, 260); x.scale(1.5, 1.5); stKitchen2(x, t); x.restore(); }));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(0, -400);   // the action sits above the caption band
        stTableECU(ctx, t, 1180, { gx: 700 });
        const M = stMugDrop(t), S = DAVID2.skin, ms = 2.3;
        // the puddle and the splash
        if (t >= ST_MUG_T) { const d = t - ST_MUG_T; stPuddle(ctx, M.x + 120, 1705, 400, easeOut(clamp(d / 0.9), 2.2), 0.3, 7, -1); }
        // the hand: from the left, the fingers hooked through the handle; they open and the handle slides off
        const op = M.open, tr = 1 - op;
        const wx = 120 + 10 * Math.sin(t * 2), wy = 1230 + 30 * op + (t > 1.0 ? 60 * easeInOut(span(t, 1.0, 1.7), 2) : 0);
        if (t > 1.0) { ctx.fillStyle = `rgba(40,20,8,${0.3 * easeInOut(span(t, 1.0, 1.7), 2)})`; ellipse(ctx, wx + 230, wy + 260, 220, 26); ctx.fill(); }
        stSleeveECU(ctx, -260, 1180, wx - 40, wy - 4, 120, 82, DAVID2.knit);
        const hang = 0.16 + 0.25 * op + (t > 1.0 ? 0.2 * easeInOut(span(t, 1.0, 1.7), 2) : 0);
        const curl = lerp(1.18, 0.22, op), H = { curl: [curl * 1.02, curl, curl * 1.05, curl * 1.1], tcurl: lerp(0.15, 0.05, op), tang: lerp(0.25, 0.5, op), spread: 0.04 + 0.12 * op, nails: true };
        stSplash(ctx, t, ST_MUG_T, M.x + 250, 1652, 1.3, 11, 52, 'landed');
        const mugBefore = t >= ST_MUG_T || M.y > 1500;
        if (mugBefore) stMug2(ctx, M.x, M.y, ms, M.tilt, { handle: -1, fill: 0.85 * (1 - M.tip), t });
        else stMug2(ctx, M.x, M.y, ms, M.tilt, { handle: -1, fill: 0.85, t, steam: 1 - op });
        stHandECU(ctx, wx, wy, hang, 2.25, S, H);
        if (!mugBefore && op < 0.75) stMugHandleFront(ctx, M.x, M.y, ms, M.tilt, { handle: -1 });
        stSplash(ctx, t, ST_MUG_T, M.x + 250, 1652, 1.3, 11, 52, 'air');
        // the stream pouring out of the toppled mug
        if (t > ST_MUG_T + 0.08 && t < ST_MUG_T + 0.7) { const u = span(t, ST_MUG_T + 0.08, ST_MUG_T + 0.7), rimX = M.x + Math.sin(M.tilt) * ST_MUG.h * ms, rimY = M.y - Math.cos(M.tilt) * ST_MUG.h * ms;
            ctx.save(); ctx.fillStyle = `rgba(60,28,10,${0.9 * (1 - u)})`; ctx.beginPath(); ctx.moveTo(rimX, rimY - 40); ctx.quadraticCurveTo(rimX + 90, rimY - 10, rimX + 150 + 60 * u, 1655); ctx.lineTo(rimX + 60, 1655); ctx.quadraticCurveTo(rimX + 30, rimY + 20, rimX, rimY + 40); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.restore();
    });
    soft(ctx, 's02fg', 5, x => layer(x, cam, 1.25, () => {
        x.save(); x.translate(250, 1700); x.scale(2.2, 2.2);
        x.fillStyle = 'rgba(30,16,6,0.35)'; ellipse(x, 6, 10, 170, 44); x.fill();
        x.fillStyle = '#f4efe6'; ellipse(x, 0, 0, 170, 44); x.fill(); x.strokeStyle = '#b8aa96'; x.lineWidth = 3; x.stroke();
        x.fillStyle = '#e2d8c8'; ellipse(x, 0, 0, 120, 30); x.fill();
        x.fillStyle = '#c88a40'; x.beginPath(); x.roundRect(-70, -34, 120, 40, 10); x.fill(); x.fillStyle = '#eab468'; x.beginPath(); x.roundRect(-62, -40, 104, 30, 8); x.fill();
        x.restore();
        x.save(); x.translate(960, 1760); x.scale(2.4, 2.4);
        x.fillStyle = lg(x, -46, 0, 46, 0, [[0, '#c86a10'], [0.4, '#ffb030'], [1, '#b05a0c']]); x.beginPath(); x.moveTo(-44, -140); x.lineTo(44, -140); x.lineTo(40, 0); x.lineTo(-40, 0); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(-32, -170, 8, 160); x.restore();
    }));
    stK2Light(ctx, cam, 1, [{ x: 640, y: 1100, r: 700, c: '#ffd8a8', k: 0.3 }]);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'S02 ECU the mug slips' });

// ---------------------------------------------------------------- helpers for the close-ups
// a figure framed as a close-up: eyes at (ex_, ey_) on screen, head scale s (body follows below)
function stCU(ctx, cam, o) { const f = Object.assign({}, o); f.y = o.cy + 300 * o.s; f.x = o.cx; layer(ctx, cam, 1, () => stFig(ctx, f)); return f; }
// a hand in close-up space with fingers together over the mouth / at the cheek etc: [screen x, y, angle, scale]
function stHandAt(ctx, x, y, ang, s, P, H, sleeve) {
    if (sleeve) stSleeveECU(ctx, sleeve[0], sleeve[1], x - Math.cos(ang) * 40 * s, y - Math.sin(ang) * 40 * s, sleeve[2], sleeve[3], sleeve[4], sleeve[5]);
    stHandECU(ctx, x, y, ang, s, P.skin, H);
}

// ---------------------------------------------------------------- 1.875 - 2.8125 · S04 ECU David: the laugh stays on one
// side of his face only. His eyes go down to the spilled mug, not understanding.
shot(B_(1), BB(1, 2), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [0.94, { z: 1.06, x: -10, y: -10 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 's04', 6, 0.4, {});
    const u = easeInOut(span(t, 1.88, 2.06), 2), v = easeInOut(span(t, 2.3, 2.6), 2);
    let e = exMix(stLaugh2(t, 0.6), ST2_EX.halfSmile, u);
    e = exMix(e, exAdd(ST2_EX.halfSmile, { smile: -0.25, jaw: -0.06, browUp: 0.25, browIn: 0.2 }), v);
    Object.assign(e, { yaw: 0.24, lookX: lerp(0.4, 0.1, u), lookY: lerp(0, 0.35, v), roll: 0.03 + 0.03 * u });
    stCU(ctx, cam, { P: DAVID2, ex: e, Lt: ST_LT.kitchen, t, cx: 470, cy: 700, s: 2.35, twist: 0.2, lean: 0.02, armL: null, armR: null });
    stK2Light(ctx, cam, 1, [{ x: 760, y: 520, r: 900, c: '#ffd8a8', k: 0.25 }]);
}, { post: { grade: ST_GR.warm, vig: 0.9 }, name: 'S04 ECU his half smile' });

// ---------------------------------------------------------------- 2.8125 - 3.75 · S05 ECU his wife: still laughing; she
// looks down at the mug, up at his face, and her face falls into fear; her hand comes up to her mouth (fingers together)
shot(BB(1, 2), BB(1, 4), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [0.94, { z: 1.07, x: 10, y: -20 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 's05', 6, 0.4, {});
    const a = easeInOut(span(t, 2.85, 3.05), 2), b = easeInOut(span(t, 3.12, 3.42), 2);
    let e = exMix(stLaugh2(t, 0.7, 0.05), ST2_EX.confused, a); e = exMix(e, ST2_EX.fearW, b);
    const look = t < 3.0 ? { x: -0.3, y: 0.35 * a } : { x: lerp(-0.3, -0.62, easeInOut(span(t, 3.0, 3.12), 2)), y: lerp(0.35, -0.02, easeInOut(span(t, 3.0, 3.12), 2)) };
    Object.assign(e, { yaw: -0.24, lookX: look.x, lookY: look.y, roll: -0.03 - 0.02 * b, pitch: 0.02 * a });
    const F = stCU(ctx, cam, { P: WIFE, ex: e, Lt: ST_LT.kitchenL, t, cx: 590, cy: 700, s: 2.3, twist: -0.15, lean: -0.02, armL: null, armR: null, breathK: 1 + 1.5 * b });
    // her hand rises to her mouth, fingers together (her right hand: screen left)
    const h = easeOut(span(t, 3.28, 3.62), 2.5);
    if (h > 0) layer(ctx, cam, 1, () => stHandAt(ctx, lerp(380, 470, h), lerp(1900, 1250, h), -Math.PI / 2 + 0.75 - 0.1 * h, 1.5, WIFE,
        { curl: [0.25, 0.22, 0.28, 0.35], tcurl: 0.35, tang: 0.55, spread: 0.0, nails: true, flip: true }, [260, 2300, 130, 80, '#c08a2c', ST_LT.kitchenL]));
    stK2Light(ctx, cam, 1, [{ x: 400, y: 520, r: 900, c: '#ffd8a8', k: 0.2 }]);
}, { post: { grade: ST_GR.warm, vig: 0.9 }, name: 'S05 ECU her fear' });

// ---------------------------------------------------------------- 3.75 - 5.625 · S06 over her shoulder: he tries to say
// something and the words do not come; her hand goes to his cheek
shot(BB(1, 4), B_(3), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [1.875, { z: 1.05, x: -20, y: -10 }]], lt, t, 0.004);
    stK2Soft(ctx, cam, t, 's06', 4.5, 0.45, {});
    // he speaks in bursts (each burst = a failed word): jaw works, the weak side lags; brows strain
    const sp = stSpeak(t, 3.95, 4.55, 0.2, 11) + stSpeak(t, 4.75, 5.15, 0.22, 10) + stSpeak(t, 5.3, 5.6, 0.16, 9);
    const e = exAdd(ST2_EX.struggle, { jaw: sp, browIn: 0.15 * Math.sin(t * 3), yaw: 0.2, lookX: 0.45 + 0.05 * Math.sin(t * 2.3), lookY: -0.05, roll: 0.06 });
    const D = stCU(ctx, cam, { P: DAVID2, ex: e, Lt: ST_LT.kitchen, t, cx: 420, cy: 780, s: 1.6, twist: 0.3, lean: 0.03, armL: null, armR: null, shrugL: -0.1 });
    // her hand to his cheek (from the right; the back of the hand to us, fingers together along his jaw)
    const h = easeOut(span(t, 4.3, 4.85), 2.2), hold = 0.012 * Math.sin(t * 5);
    if (h > 0) layer(ctx, cam, 1, () => stHandAt(ctx, lerp(980, 730, h), lerp(1500, 1160, h), -2.05 + hold, 1.3, WIFE,
        { curl: [0.2, 0.18, 0.22, 0.28], tcurl: 0.2, tang: 0.35, spread: 0.02, nails: true }, [1250, 1750, 150, 80, '#c08a2c', ST_LT.kitchenL]));
    // her shoulder and the back of her curls, out of focus in the foreground right
    soft(ctx, 's06fg', 6, x => layer(x, cam, 1.3, () => stBackHead(x, 980, 1180, 1.9, WIFE, '#c08a2c', t)));
    stK2Light(ctx, cam, 1, [{ x: 600, y: 700, r: 900, c: '#ffd8a8', k: 0.2 }]);
}, { post: { grade: ST_GR.warm, vig: 0.9 }, name: 'S06 OTS he cannot speak' });

// ---------------------------------------------------------------- 5.625 - 7.5 · S07 one arm went weak: at table level,
// his right hand (screen left) will not lift; his left hand takes the wrist and raises it; let go, it drops (on the
// kick at 6.5625); her hand comes in and covers his.
shot(B_(3), B_(4), (ctx, lt, t) => {
    // V3: seen from above the table (the hands in dorsal view, as they really lie), so the fingers read as fingers.
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [1.875, { z: 1.06, x: -10, y: 16 }]], lt, t, 0);
    const dropT = BB(3, 2), imp = hit(t, dropT, 0.01, 0.1); cam.y += 6 * imp;
    layer(ctx, cam, 1, () => {
        st3TableTop(ctx, t);
        // continuity: the spill and his mug on its side, top right
        stPuddle(ctx, 820, 330, 330, 1, 0.8, 7, -1); stMug2(ctx, 900, 300, 1.6, 2.2, { handle: 1, fill: 0, t });
        const sh = (f, dx = -16, dy = 22, a = 0.3) => { ctx.save(); ctx.translate(dx, dy); ctx.globalAlpha = a; ctx.filter = 'blur(10px) brightness(0)'; f(); ctx.restore(); };
        // his right hand (the weak one) lies on the wood; his left hand lifts it by the wrist; let go, it drops on the kick
        const tw = t < 6.0 ? 0.12 * Math.sin(t * 23) * span(t, 5.7, 5.85) * (1 - span(t, 5.95, 6.0)) : 0;
        const lift = t < dropT ? easeInOut(span(t, 6.0, 6.4), 2) * (1 - (t >= 6.42 ? easeIn(span(t, 6.42, dropT), 2) : 0)) : 0;
        const bounce = t >= dropT ? 10 * Math.exp(-(t - dropT) / 0.06) * Math.abs(Math.sin((t - dropT) * 40)) : 0;
        const k = 1 + 0.12 * lift, W0 = [330, 900], fa = -0.7;
        const wr = [W0[0] - 20 * lift, W0[1] - 70 * lift - bounce];
        const hand = (sc) => { stSleeveECU(ctx, -260, 1420, wr[0] - Math.cos(fa) * 70, wr[1] - Math.sin(fa) * 70, 125 * sc, 88 * sc, DAVID2.knit);
            st3HandTop(ctx, { x: wr[0], y: wr[1], ang: fa + 0.15 + 0.2 * lift, s: 2.5 * sc, S: DAVID2.skin, curl: [0.2 + tw + 0.25 * lift, 0.22 - tw + 0.3 * lift, 0.26 + tw + 0.32 * lift, 0.32 + 0.3 * lift], tcurl: 0.2 + 0.2 * lift, spread: 0.15, mir: 1, wrist: 70 }); };
        // the shadow stays on the wood and softens while the hand is in the air
        sh(() => hand(1), -16 - 40 * lift, 22 + 60 * lift, 0.32 * (1 - 0.5 * lift));
        ctx.save(); ctx.translate(wr[0], wr[1]); ctx.scale(k, k); ctx.translate(-wr[0], -wr[1]); hand(1); ctx.restore();
        // his left hand: in from the right, closes over the wrist, lifts, opens and withdraws
        const g = easeInOut(span(t, 5.85, 6.02), 2) * (1 - easeInOut(span(t, 6.42, 6.75), 2));
        if (g > 0.001) { const gp = [wr[0] - Math.cos(fa) * 120 * k, wr[1] - Math.sin(fa) * 120 * k], dir = fa + Math.PI / 2 + Math.PI;   // across the forearm, from the lower right
            const hw = [lerp(1400, gp[0] - Math.cos(dir) * 250, g), lerp(1300, gp[1] - Math.sin(dir) * 250, g) + (t > 6.42 ? 80 * easeOut(span(t, 6.42, 6.75)) : 0)];
            const lf = (dx, dy, a) => { stSleeveECU(ctx, 1450 + dx, 1500 + dy, hw[0] + 70 + dx, hw[1] + 50 + dy, 125, 88, DAVID2.knit); st3HandTop(ctx, { x: hw[0] + dx, y: hw[1] + dy, ang: dir, s: 2.5 * k, S: DAVID2.skin, curl: [lerp(0.2, 0.72, g), lerp(0.2, 0.75, g), lerp(0.22, 0.78, g), lerp(0.25, 0.8, g)], tcurl: 0.5, spread: 0.05, mir: -1, wrist: 70 }); };
            sh(() => lf(0, 0), -16 - 30 * lift, 26 + 50 * lift, 0.3); lf(0, 0); }
        // her hand comes in from the top right and settles over his (6.85 ->): her palm on the back of his hand
        const w = easeOut(span(t, 6.85, 7.3), 2.2);
        if (w > 0) { const hp = [lerp(1350, 590, w), lerp(560, 770, w)], ha = lerp(3.1, 2.95, w);
            const hf = () => { stSleeveECU(ctx, 1500, 520, hp[0] - Math.cos(ha) * 70, hp[1] - Math.sin(ha) * 70, 115, 80, '#c08a2c', ST_LT.kitchenL);
                st3HandTop(ctx, { x: hp[0], y: hp[1], ang: ha, s: 2.25, S: WIFE.skin, curl: [0.3, 0.28, 0.34, 0.4], tcurl: 0.3, spread: 0.05, mir: -1, wrist: 70 }); };
            sh(hf, -14, 20, 0.3 * w); hf(); }
    });
    stK2Light(ctx, cam, 1, [{ x: 760, y: 300, r: 900, c: '#ffd8a8', k: 0.3 }]);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'S07 the weak hand' });

// ---------------------------------------------------------------- 7.5 - 9.375 · S08 she calls at once: the phone held
// upright along her jaw, its top at her ear; her other hand stays on his arm; the clock says 7:42
shot(B_(4), BB(4, 4), (ctx, lt, t) => {
    const cam = stCam([[0, { z: 1.45, x: 215, y: -60 }], [1.875, { z: 1.52, x: 225, y: -70 }]], lt, t, 0.004);
    stK2Soft(ctx, cam, t, 's08', 2.2, 0.6, {});
    const call = easeInOut(span(t, 7.5, 7.85), 2), sp = stSpeak(t, 8.35, 9.3, 0.18, 12.5);
    const ew = exAdd(ST2_EX.urgent, { jaw: sp, yaw: -0.18, lookX: lerp(-0.6, -0.35, span(t, 8.2, 8.5)), lookY: 0.05, roll: 0.07 });
    const ed = exAdd(ST2_EX.struggle, { yaw: 0.2, lookX: 0.5, lookY: 0.05, roll: 0.06 });
    // V3: the phone in her right hand (screen left), pressed to the ear that faces us; the elbow tucked in front of her
    // chest, the forearm up along her jaw. Her left hand goes to her collar. His mug lies spilled; his hands lie still.
    const ear = [-146, -292], low = [-60, 420];
    const ep = [lerp(low[0], ear[0], call), lerp(low[1], ear[1], call)], PG = st3PhoneGeom(ep[0], ep[1], 1.0, -1, { ang: 0.3 * call - 0.2 * (1 - call) });
    const wArmL = { elbow: [lerp(-250, -205, call), lerp(380, 200, call)], hand: PG.wrist, custom: (c) => st3PhoneHand(c, ep[0], ep[1], 1.0, -1, WIFE.skin, { ang: 0.3 * call - 0.2 * (1 - call) }) };
    const wArmR = st3ArmCup(WIFE, 1, 60, 500, 1.24, [250, 340], { v: 0.5, wrap: 0.95 });
    stCouple(ctx, cam, t, { lt, ed, ew, spill: stTableSpill, key: '8', wArmL, wArmR, phone: false,
        dPre: () => {}, wPre: c => stMug2(c, 60, 500, 1.24, 0, { handle: 1, c: '#d8e0e4', t }),
        dArmL: st3ArmFlat(DAVID2, [-200, 520], 1.25, [-330, 330], { s: 0.95, mir: 1, h: { curl: [0.25, 0.22, 0.28, 0.35], sq: 0.5 } }),
        dArmR: st3ArmFlat(DAVID2, [150, 500], 2.75, [300, 330], { s: 0.95, mir: 1, h: { curl: [0.12, 0.1, 0.14, 0.2], sq: 0.45 } }) });
    stK2Light(ctx, cam);
}, { post: { grade: ST_GR.warm, vig: 0.85 }, name: 'S08 she calls' });
// her phone, upright: long axis along the hand (from the wrist toward the fingertips), the top at her ear
function stPhoneAtEar(ctx, H, t) {
    ctx.save(); ctx.translate(H.x, H.y); ctx.rotate(H.ang + Math.PI / 2); const k = H.s;
    ctx.fillStyle = ST2_INK; ctx.beginPath(); ctx.roundRect(-34 * k, -230 * k, 68 * k, 150 * k, 12 * k); ctx.fill();
    ctx.fillStyle = '#2a3440'; ctx.beginPath(); ctx.roundRect(-30 * k, -226 * k, 60 * k, 142 * k, 10 * k); ctx.fill();
    ctx.fillStyle = 'rgba(160,200,255,0.25)'; ctx.fillRect(-24 * k, -220 * k, 8 * k, 130 * k);
    ctx.restore();
}

// ---------------------------------------------------------------- 9.375 - 11.25 · S09 into his eye: the camera pushes into
// his right eye (screen left) while her voice continues off-screen; heartbeats; the pupil opens into the dark of act 2
const ST_HB = [9.45, 9.72, 10.28, 10.55, 11.1];  // heartbeat thumps (the SFX stem uses the same times)
function stHeart(t, k = 1) { let v = 0; for (const h of ST_HB) v = Math.max(v, hit(t, h, 0.01, 0.16)); return v * k; }
shot(BB(4, 4), B_(6), (ctx, lt, t) => {
    const u = easeIn(span(t, 9.45, 11.2), 2.6);
    const E = [436, 688];                               // his right eye on screen (measured on the still)
    const z = lerp(1.0, 9.5, u) * (1 + 0.012 * stHeart(t));
    const f = smooth(clamp(u * 1.3)), S = [lerp(E[0], W / 2, f), lerp(E[1], H * 0.45, f)];   // where the eye sits on screen
    const cam = { x: E[0] - W / 2 - (S[0] - W / 2) / z, y: E[1] - H / 2 - (S[1] - H / 2) / z, z, r: 0 };
    stK2Soft(ctx, cam, t, 's09', 6, 0.4, {});
    const e = exAdd(ST2_EX.struggle, { yaw: 0.22, lookX: 0.35, lookY: -0.05, roll: 0.03, jaw: 0.05, blink: 0, wide: 0.25 });
    stCU(ctx, cam, { P: DAVID2, ex: e, Lt: ST_LT.kitchen, t, cx: 470, cy: 700, s: 2.35, twist: 0.2, lean: 0.02, armL: null, armR: null });
    stK2Light(ctx, cam, 1, [{ x: 760, y: 520, r: 900, c: '#ffd8a8', k: 0.25 }]);
    // the pupil opens and swallows the frame (a black disc growing from the eye centre), blood-red rim light inside
    const p = easeIn(span(t, 10.7, 11.25), 2);
    if (p > 0) { const sx = S[0] + 7 * z, sy = S[1] + 2 * z, R = lerp(14 * z, 1500, p);
        ctx.fillStyle = rg(ctx, sx, sy, R * 0.2, R, [[0, '#050102'], [0.8, '#120306'], [0.95, 'rgba(90,10,20,0.6)'], [1, 'rgba(90,10,20,0)']]); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill(); }
}, { post: { grade: ST_GR.warm, vig: 1.0 }, name: 'S09 into his eye' });
