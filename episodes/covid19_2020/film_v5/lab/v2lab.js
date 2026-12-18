// COVID-19 V2 lab: model sheets for the rebuilt leads (faces, hands, arms, bodies). Open lab/v2.html#faces etc.
'use strict';
const V2M = () => Object.assign({}, CV.maya, { v2: true }), V2L = () => Object.assign({}, CV.lily, { v2: true });
SHEETS.faces = function (ctx, t) {
    const BG = ['#6a5048', '#2a1e1c'];
    cell(ctx, 0, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, CV.maya, CVX.smile, LT_KIT, t), 'Maya V1');
    cell(ctx, 540, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, V2M(), CVX.smile, LT_KIT, t), 'Maya V2');
    cell(ctx, 0, 960, 540, 960, BG, c => hvFace(c, 270, 440, 1.05, CV.lily, CVX.kid, LT_KIT, t), 'Lily V1');
    cell(ctx, 540, 960, 540, 960, BG, c => hvFace(c, 270, 440, 1.05, V2L(), CVX.kid, LT_KIT, t), 'Lily V2');
};
SHEETS.big = function (ctx, t, arg) {
    const P = arg === 'lily' ? V2L() : V2M(), ex = arg === 'lily' ? CVX.kid : CVX.smile;
    cell(ctx, 0, 0, 1080, 1920, ['#6a5048', '#2a1e1c'], c => hvFace(c, 540, 820, 2.1, P, Object.assign({ blink: 0 }, ex), LT_KIT, t), arg || 'maya');
};
SHEETS.mexpr = function (ctx, t, arg) {
    const P = arg === 'lily' ? V2L() : V2M(), BG = ['#5a4a50', '#201a20'], kid = arg === 'lily';
    const E = kid ? [['sweet', CVX.kid], ['giggle', CVX.kidJoy], ['hug, eyes closed', { smile: 0.55, cheek: 0.6, closed: 1, browUp: 0.2, flush: 0.3, squish: 0.6, roll: 0.12 }],
                     ['curious 3/4', { yaw: -0.3, lookX: -0.5, browUp: 0.4, smile: 0.1 }], ['worried', { sad: 0.7, browIn: 0.4, lookY: 0.1 }], ['looks up', { lookY: -0.7, smile: 0.4, cheek: 0.3, pitch: -0.3 }],
                     ['surprised', { browUp: 0.9, wide: 0.5, jaw: 0.25, smile: 0 }], ['sleepy', { open: 0.45, smile: 0.2 }], ['TV glance', { yaw: 0.35, lookX: 0.7, browUp: 0.2 }]]
                  : [['smile', CVX.smile], ['beam', CVX.beam], ['warm, looks down', { smile: 0.55, cheek: 0.4, lookY: 0.75, pitch: 0.25, browUp: 0.15, open: 0.8 }],
                     ['startled', { browUp: 0.9, wide: 0.45, jaw: 0.14 }], ['tender 3/4', { yaw: 0.3, lookX: 0.5, lookY: 0.4, smile: 0.4, cheek: 0.3, open: 0.85 }], ['worried', { sad: 0.6, browIn: 0.6, lookX: 0.3 }],
                     ['laugh', CVX.laugh], ['eyes closed', { closed: 1, smile: 0.6, cheek: 0.5 }], ['mask fear', CVX.maskFear]];
    E.forEach(([lab, ex], i) => cell(ctx, (i % 3) * 360, Math.floor(i / 3) * 640, 360, 640, BG, c => hvFace(c, 180, 300, kid ? 0.62 : 0.58, P, Object.assign({ blink: 0 }, ex), LT_KIT, t), lab));
};
SHEETS.hands = function (ctx, t, arg) {
    const S = CV.maya.skin, BG = ['#6a5a58', '#2a2224'], sc = 1.15;
    const C = [['V1 ttHand', c => ttHand(c, 180, 330, sc * 1.0, 0, 1, S, LT_KIT, { curl: 0.3, spread: 0.15, back: true, arm: false })],
        ['relaxed, back', c => cvHand2(c, 180, 470, sc, 0, 1, S, LT_KIT, { pose: 'relaxed' })],
        ['relaxed, 3/4 roll', c => cvHand2(c, 180, 470, sc, 0.1, 1, S, LT_KIT, { pose: 'relaxed', roll: 0.9 })],
        ['palm', c => cvHand2(c, 180, 470, sc, 0, 1, S, LT_KIT, { pose: 'relaxed', roll: Math.PI })],
        ['thumb edge', c => cvHand2(c, 180, 470, sc, 0.3, 1, S, LT_KIT, { pose: 'relaxed', roll: 1.57 })],
        ['open', c => cvHand2(c, 180, 470, sc, 0, 1, S, LT_KIT, { pose: 'open' })],
        ['stroke (on hair)', c => cvHand2(c, 60, 300, sc, 1.6, -1, S, LT_KIT, { pose: 'stroke', roll: 0.35, pitch: 0.35 })],
        ['cup grip, edge', c => cvHand2(c, 120, 440, sc, 0.5, 1, S, LT_KIT, { pose: 'cup', roll: 1.4 })],
        ['pinch (strap)', c => cvHand2(c, 160, 460, sc, 0.3, 1, S, LT_KIT, { pose: 'pinch', roll: 1.2 })],
        ['fist, back', c => cvHand2(c, 180, 470, sc, 0, 1, S, LT_KIT, { pose: 'fist' })],
        ['clasp, back, child', c => cvHand2(c, 180, 470, sc, 0, -1, CV.lily.skin, LT_KIT, { pose: 'clasp', size: 0.7, child: true })],
        ['hold (toy), child', c => cvHand2(c, 130, 450, sc, 0.5, 1, CV.lily.skin, LT_KIT, { pose: 'hold', size: 0.7, roll: 1.1, child: true })]];
    C.forEach(([lab, fn], i) => cell(ctx, (i % 3) * 360, Math.floor(i / 3) * 480, 360, 480, BG, fn, lab));
};
SHEETS.arms = function (ctx, t, arg) {
    const M = V2M(), L = V2L(), BG = ['#7a6a60', '#2a2220'];
    // Maya: one arm hanging relaxed, the other raising a mug toward her chin (elbow down by her side)
    const may = (c, v2) => { const s = 0.5, x = 270, y = 230, P = v2 ? M : CV.maya; hvFace(c, x, y, s, P, CVX.smile, LT_KIT, t);
        const sL = [x - 255 * s, y + 400 * s], sR = [x + 255 * s, y + 400 * s];
        if (v2) { cvArm2(c, sL[0], sL[1], sL[0] - 40 * s, sL[1] + 900 * s, s, -1, P, LT_KIT, { sleeve: 'knit', col: '#b8603e', bend: 1, hand: { pose: 'relaxed', roll: 1.3 } });
                  cvArm2(c, sR[0], sR[1], x + 60 * s, y + 520 * s, s, 1, P, LT_KIT, { sleeve: 'knit', col: '#b8603e', bend: -1, wrist: -0.5, hand: { pose: 'cup', roll: 1.5 } }); }
        else { cvArm(c, sL[0], sL[1], sL[0] - 40 * s, sL[1] + 900 * s, s, -1, CV.maya, LT_KIT, { sleeve: '#b8603e', hs: 1.0, bend: 1, curl: 0.3, cap: 1, knit: true });
               cvArm(c, sR[0], sR[1], x + 60 * s, y + 520 * s, s, 1, CV.maya, LT_KIT, { sleeve: '#b8603e', hs: 1.0, bend: -1, curl: 0.6, cap: -1, knit: true }); } };
    cell(ctx, 0, 0, 540, 960, BG, c => may(c, false), 'V1 arms');
    cell(ctx, 540, 0, 540, 960, BG, c => may(c, true), 'V2 arms');
    cell(ctx, 0, 960, 540, 960, BG, c => { const s = 0.56, x = 270, y = 260; hvFace(c, x, y, s, L, CVX.kid, LT_KIT, t);
        const sL = [x - 190 * s, y + 380 * s], sR = [x + 190 * s, y + 380 * s];
        cvArm2(c, sL[0], sL[1], sL[0] - 20 * s, sL[1] + 700 * s, s, -1, L, LT_KIT, { sleeve: 'pj', col: '#b9a2e0', bend: 1, hand: { pose: 'relaxed', roll: 1.2 } });
        cvArm2(c, sR[0], sR[1], x + 40 * s, y + 640 * s, s, 1, L, LT_KIT, { sleeve: 'pj', col: '#b9a2e0', bend: -1, wrist: 0.3, hand: { pose: 'hold', roll: 1.3 } }); }, 'Lily V2 arms');
    cell(ctx, 540, 960, 540, 960, BG, c => { const s = 0.5, x = 270, y = 230; const P = Object.assign({}, cvPerson(703, { female: false }), { v2: true, top: 'blazer', blazer: '#3e4a5e' });
        hvFace(c, x, y, s, P, hx('joy'), LT_KIT, t); const sL = [x - 290 * s, y + 410 * s], sR = [x + 290 * s, y + 410 * s];
        cvArm2(c, sL[0], sL[1], x - 40 * s, y + 560 * s, s, -1, P, LT_KIT, { sleeve: 'blazer', col: '#3e4a5e', bend: 1, wrist: 0.4, hand: { pose: 'cup', roll: 1.4 } });
        cvArm2(c, sR[0], sR[1], sR[0] + 30 * s, sR[1] + 960 * s, s, 1, P, LT_KIT, { sleeve: 'blazer', col: '#3e4a5e', bend: -1, hand: { pose: 'relaxed', roll: 1.3 } }); }, 'man: blazer');
};
SHEETS.body = function (ctx, t, arg) {
    const M = V2M(), L = V2L(), BG = ['#7a6a60', '#2a2220'], y0 = 260;
    cell(ctx, 0, 0, 540, 960, BG, c => hvFace(c, 270, 230, 0.46, CV.maya, CVX.smile, LT_KIT, t), 'Maya V1');
    cell(ctx, 540, 0, 540, 960, BG, c => hvFace(c, 270, 230, 0.46, M, CVX.smile, LT_KIT, t), 'Maya V2');
    cell(ctx, 0, 960, 360, 960, BG, c => hvFace(c, 180, 230, 0.46, M, Object.assign({}, CVX.smile, { yaw: 0.35 }), LT_KIT, t), 'Maya V2 turned');
    cell(ctx, 360, 960, 360, 960, BG, c => hvFace(c, 180, 300, 0.52, L, CVX.kid, LT_KIT, t), 'Lily V2');
    cell(ctx, 720, 960, 360, 960, BG, c => hvFace(c, 180, 300, 0.52, L, Object.assign({}, CVX.kid, { yaw: -0.35 }), LT_KIT, t), 'Lily V2 turned');
};
SHEETS.dbg = function (ctx, t, arg) {
    const M = V2M(), BG = ['#7a6a60', '#2a2220'];
    cell(ctx, 0, 0, 540, 960, BG, c => hvFace(c, 270, 230, 0.46, M, CVX.smile, LT_KIT, t, { arms: false }), 'no arms');
    cell(ctx, 540, 0, 540, 960, BG, c => hvFace(c, 270, 230, 0.46, M, CVX.smile, LT_KIT, t, { arms: { L: { noHand: true }, R: false } }), 'L arm');
};
// the hug, blocked as a still: Maya bending to Lily, her left hand on Lily's head; Lily's arm round her waist with the bunny
// the hug, blocked as a still: Maya bending to Lily, her left hand on Lily's head; Lily's arm round her waist, the bunny
SHEETS.hug = function (ctx, t, arg) {
    const M = V2M(), L = V2L(), Lt = LT_KIT, k = parseFloat(arg || '1');
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#8a7464'], [1, '#3a2a24']]); ctx.fillRect(0, 0, W, H);
    const mx = 390, my = 390, ms = 0.86, exM = Object.assign({}, CVX.beam, { smile: 0.8, cheek: 0.62, squint: 0.32, shut: 1, lookX: 0.55, lookY: 0.85, yaw: 0.24, pitch: 0.12, roll: 0.1, bodyYaw: 0.2, blink: 0 });
    const lx = 770, ly = 1090, ls = 0.8, exL = Object.assign({}, CVX.kidHug, { closed: 1, squint: 0, open: 0, squish: 0.7, squishSide: -1, yaw: -0.1, roll: -0.2, bodyYaw: -0.3, cheek: 0.75, smile: 0.8, blink: 0 });
    const BM_ = cv2Body(mx, my, ms, M, exM, { Lt });
    hvFace(ctx, mx, my, ms, M, exM, Lt, t, { arms: { R: false } });
    // Lily: her right arm round her mother's waist (the hand goes round behind her), the bunny held in her left
    const waist = BM_.front(-260, 700), out = {};
    ctx.save(); ctx.beginPath(); ctx.rect(BM_.waistL[0] + 6, 0, W, H); ctx.clip();
    hvFace(ctx, lx, ly, ls, L, exL, Lt, t, { arms: { L: { w: waist, L1: 380, L2: 360, bend: 1, noHand: true }, R: { w: [lx - 80, ly + 430], bend: -1, noHand: true, hand: { pose: 'hold', roll: 0.15 } } }, out });
    ctx.restore();
    cvBunny(ctx, lx - 90, ly + 330, 0.85, -0.35, t, { squeeze: 0.5, lx: Lt.x });
    if (out.R) { ctx.save(); ctx.setTransform(out.R.M); const a = out.R.handArgs.slice(); a[4] = -1.9; cvHand2(...a); ctx.restore(); }
    // Maya's left arm: from her shoulder over the top of Lily's head, the hand cupping the back of it
    const sk = BM_.R, crown = [lx + 10, ly - 240 * ls], wr = [lerp(sk[0] + 40, crown[0] - 20, k), lerp(sk[1] + 700, crown[1] + 6, k)];
    const MA = cvArm2(ctx, sk[0], sk[1], wr[0], wr[1], ms, 1, M, Lt, { sleeve: 'knit', col: M.knit, gshade: BM_.gshade, bend: -1, handRot: lerp(0.1, 2.0, k), hand: { pose: k > 0.5 ? 'stroke' : 'relaxed', roll: lerp(1.3, 0.15, k) } });
    cv2Caps(ctx, mx, my, ms, M, exM, Lt, t, {}, [1]);
};
SHEETS.msmile = function (ctx, t, arg) {
    const P = V2M(), BG = ['#5a4a50', '#201a20'];
    const E = [['beam', CVX.beam], ['warm open', { smile: 1, cheek: 0.85, squint: 0.45, jaw: 0.1, shut: 0.35, browUp: 0.2 }], ['warm down 3/4', { smile: 1, cheek: 0.85, squint: 0.45, jaw: 0.06, shut: 0.5, lookY: 0.8, lookX: 0.5, yaw: 0.24, pitch: 0.12, roll: 0.1 }],
        ['tender closed', { smile: 0.85, cheek: 0.7, squint: 0.3, shut: 1, lookY: 0.8, lookX: 0.5, yaw: 0.24, pitch: 0.12 }]];
    E.forEach(([lab, ex], i) => cell(ctx, (i % 2) * 540, Math.floor(i / 2) * 960, 540, 960, BG, c => hvFace(c, 270, 400, 1.0, P, Object.assign({ blink: 0 }, ex), LT_KIT, t, { arms: false }), lab));
};
// a hand resting on a head: roll x side variants (to pick the drape over the crown)
SHEETS.hhead = function (ctx, t, arg) {
    const M = V2M(), Lt = LT_KIT, rolls = [-1.3, -0.7, 0, 0.7, 1.3], fa = parseFloat(arg || '0.35');
    ctx.fillStyle = '#5a4a44'; ctx.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
        const cx = 108 + i * 216, cy = 300 + row * 460, R = 120, side = row % 2 ? -1 : 1, pose = row < 2 ? 'stroke' : 'cup';
        ctx.fillStyle = '#4a2a1a'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
        ctx.fillStyle = '#e8b898'; ctx.beginPath(); ctx.arc(cx - 20, cy + 40, R * 0.7, 0, TAU); ctx.fill();
        const phi = -1.45, wx = cx + Math.cos(phi) * R, wy = cy + Math.sin(phi) * R;
        cvHand2(ctx, wx, wy, 0.62, fa + Math.PI / 2, side, M.skin, Lt, { pose, roll: rolls[i] });
        ctx.fillStyle = '#fff'; ctx.font = '22px sans-serif'; ctx.fillText(`s${side} r${rolls[i]} ${pose}`, cx - 90, cy + R + 60);
    }
};
// a hand on top of a head, from behind (fingers toward us over the crown): roll x pitch
SHEETS.hhead2 = function (ctx, t, arg) {
    const M = V2M(), Lt = LT_KIT, rolls = [-0.5, -0.2, 0.1, 0.4], pitches = [-0.7, -0.35, 0, 0.35], pose = arg || 'drape';
    ctx.fillStyle = '#5a4a44'; ctx.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) {
        const cx = 135 + i * 270, cy = 330 + row * 440, R = 150;
        ctx.fillStyle = '#4a2a1a'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
        ctx.fillStyle = '#e8b898'; ctx.beginPath(); ctx.ellipse(cx, cy + 55, R * 0.78, R * 0.7, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#4a2a1a'; ctx.fillRect(cx - R * 0.8, cy - 30, R * 1.6, 40);
        const wx = cx + 10, wy = cy - R - 14;
        cvHand2(ctx, wx, wy, 0.7, Math.PI - 0.15, 1, M.skin, Lt, { pose, roll: rolls[i], pitch: pitches[row] });
        ctx.fillStyle = '#fff'; ctx.font = '22px sans-serif'; ctx.fillText(`r${rolls[i]} p${pitches[row]}`, cx - 70, cy + R + 40);
    }
};
// a takeaway cup held in a V2 hand: roll x side (behind parts, the cup, front parts)
SHEETS.cupgrip = function (ctx, t, arg) {
    const P = V2M(), Lt = LT_KIT, rolls = [2.6, 2.85, 3.14, 3.4, 3.7], zs = parseFloat(arg || '0');
    ctx.fillStyle = '#5a4a44'; ctx.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
        const cx = 108 + i * 216, cy = 260 + row * 460, side = row % 2 ? -1 : 1, rotH = side > 0 ? Math.PI / 2 : -Math.PI / 2, pose = row < 2 ? 'cup' : 'hold';
        const hx = cx - side * 70, hy = cy + 26, o = { pose, roll: side * rolls[i], zSplit: zs, size: 1.22 };
        cvHand2(ctx, hx, hy, 0.62, rotH, side, P.skin, Lt, Object.assign({ only: 'behind' }, o));
        cv2Cup(ctx, cx, cy, 1.25, 0, Lt);
        cvHand2(ctx, hx, hy, 0.62, rotH, side, P.skin, Lt, Object.assign({ only: 'front' }, o));
        ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.fillText(`s${side} r${(side * rolls[i]).toFixed(1)} ${pose}`, cx - 90, cy + 150);
    }
};
// the wrapped cup grip (cv2CupHold): side x elbow direction x tilt, at the café's scale
SHEETS.cuphold = function (ctx, t, arg) {
    const PA = Object.assign(cvPerson(701, { female: true, child: false }), { hair: 'curly', hairCol: '#2a1a12', top: 'hoodie', hoodCol: '#c8843a', age: 0.15, grey: 0, glasses: undefined, foreheadK: 0.12, stubble: 0, beard: 0 });
    const PB = Object.assign(cvPerson(703, { female: false, child: false }), { hair: 'side', top: 'blazer', blazer: '#3e4a5e', shirtCol: '#e8eef4', age: 0.25, grey: 0, glasses: 'wire', foreheadK: 0.2, beard: 0, stubble: 0 });
    const Lt = { x: -0.45, key: '#ffe2bc', amb: '#4a3428', rim: '#ffd8a0', rimK: 1.1, k: 1 };
    ctx.fillStyle = '#5a4a44'; ctx.fillRect(0, 0, W, H);
    const els = [[-160, 300], [-60, 320], [-200, 120]], rots = [0, -0.15];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) {
        const cx = 200 + i * 340, cy = 300 + row * 600, side = i === 2 ? 1 : -1, P = side > 0 ? PB : PA, E = els[row], el = [cx + side * -E[0] * (side > 0 ? -1 : 1), cy + E[1]];
        const rot = i === 1 ? -0.15 : 0, s = 1.7;
        const g = cv2CupHold(null, cx, cy, s, rot, side, P, Lt, { elbow: [cx + (side > 0 ? -E[0] : E[0]), cy + E[1]], geom: true });
        cvArm2(ctx, cx + (side > 0 ? 80 : -80), cy + 420, g.wrist[0], g.wrist[1], 0.5, side > 0 ? 1 : -1, P, Lt, { sleeve: side > 0 ? 'blazer' : 'hoodie', col: side > 0 ? P.blazer : P.hoodCol, elbow: [cx + (side > 0 ? -E[0] : E[0]), cy + E[1]],
            handFn: (c) => cv2CupHold(c, cx, cy, s, rot, side, P, Lt, { elbow: [cx + (side > 0 ? -E[0] : E[0]), cy + E[1]] }) });
        ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.fillText(`s${side} el${E} r${rot}`, cx - 110, cy + 250);
    }
};
