// COVID-19 lab: model sheets for the cast, expressions, masks, full bodies and the street generator.
// open lab/cast.html#cast (or #expr, #mask, #body, #crowd, #set:NAME) ; renderFrame(t) draws the sheet at time t
'use strict';
let OUT, octx;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT_KIT = { x: 0.55, key: '#ffe6c4', amb: '#3a2a28', rim: '#ffd9a0', rimK: 0.9, k: 1 };
const LT_NITE = { x: -0.5, key: '#a8c0ff', amb: '#0a0c18', rim: '#ff5a5a', rimK: 1.2, k: 0.8 };
function cell(ctx, x, y, w, h, bg, fn, label) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.translate(x, y); fn(ctx, w, h); ctx.restore();
    if (label) { ctx.save(); ctx.font = '700 26px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(label, x + 14, y + h - 16); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
const SHEETS = {
    cast(ctx, t) {
        const M = CV.maya, L = CV.lily, BG = ['#6a5048', '#2a1e1c'];
        cell(ctx, 0, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, M, CVX.smile, LT_KIT, t), 'Maya — front, smile');
        cell(ctx, 540, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, M, Object.assign({}, CVX.beam, { yaw: 0.22, lookX: 0.45 }), LT_KIT, t), 'Maya — 3/4, joy');
        cell(ctx, 0, 960, 540, 960, BG, c => { hvFace(c, 270, 440, 1.05, L, Object.assign({}, CVX.kid, { lookX: 0.1 }), LT_KIT, t); }, 'Lily — front, sweet');
        cell(ctx, 540, 960, 540, 960, BG, c => { hvFace(c, 270, 440, 1.05, L, Object.assign({}, CVX.kidJoy, { yaw: -0.22, lookX: -0.4 }), LT_KIT, t); cvBunny(c, 380, 820, 0.9, 0.2, t, {}); }, 'Lily — 3/4, giggle + bunny');
    },
    expr(ctx, t) {
        const M = CV.maya, L = CV.lily, BG = ['#5a4a50', '#201a20'];
        const E = [['Maya', M, hx('laughing'), 'laughing'], ['Maya', M, hx('worry'), 'worry'], ['Maya', M, Object.assign({}, hx('panic'), { fearBrow: 0.8 }), 'fear'],
                   ['Maya', M, hx('sorrow'), 'sorrow'], ['Maya', M, Object.assign({}, hx('focus'), { yaw: -0.3 }), 'focus 3/4'], ['Maya', M, hx('fever'), 'fever'],
                   ['Lily', L, Object.assign({}, TT_EX.giggle, { jaw: 0.3 }), 'laugh'], ['Lily', L, hx('worry'), 'worry'], ['Lily', L, Object.assign({}, TT_EX.grief, { yaw: 0.25 }), 'crying']];
        E.forEach(([n, P, ex, lab], i) => cell(ctx, (i % 3) * 360, Math.floor(i / 3) * 640, 360, 640, BG, c => hvFace(c, 180, 290, P.child ? 0.66 : 0.6, P, ex, LT_KIT, t), n + ' — ' + lab));
    },
    mask(ctx, t) {
        const M = Object.assign({}, CV.maya, { facemask: 'surgical', top: 'parka' });
        const D = Object.assign({}, cvPerson(5, { female: false }), { hair: 'hood', facemask: 'n95', goggles: true, top: 'ppe', name: 'docA' });
        cell(ctx, 0, 0, 1080, 1100, ['#141a30', '#05060c'], c => hvFace(c, 540, 520, 1.6, M, Object.assign({}, CVX.maskFear, { lookX: 0.35, lookY: -0.1 }), LT_NITE, t), 'Maya — surgical mask, night, red/blue');
        cell(ctx, 0, 1100, 540, 820, ['#3a5a68', '#0c1a20'], c => hvFace(c, 270, 360, 0.85, D, hx('focus'), { x: 0.4, key: '#e8f6ff', amb: '#1a2a34', rim: '#9ae0ff', rimK: 1, k: 1 }, t), 'Doctor — N95, goggles, hood');
        cell(ctx, 540, 1100, 540, 820, ['#3a3a48', '#101018'], c => { const P = Object.assign({}, cvPerson(12, { female: false }), { facemask: 'surgical', top: 'hoodie' }); hvFace(c, 270, 360, 0.85, P, Object.assign({}, hx('concern'), { maskOn: 0.55 + 0.45 * Math.sin(t * 2) }), LT_KIT, t); }, 'putting a mask on (maskOn)');
    },
    body(ctx, t) {
        cell(ctx, 0, 0, 1080, 1920, ['#7a6a60', '#2a2220'], c => {
            c.fillStyle = '#3a302c'; c.fillRect(0, 1500, 1080, 420);
            const LT = LT_KIT;
            hbFig(c, 200, 1500, 0.62, Object.assign({}, CV.maya, { outfit: 'cardi', colors: { top: '#b8603e', under: '#efe6d6', legs: '#2e3e5a' } }), hbPose({ ex: hx('joy'), turn: 0.3 }), LT, t);
            const R = hbFig(c, 420, 1500, 0.62 * 0.72, Object.assign({}, CV.lily, { outfit: 'pj', headS: 1.3 }), hbPose({ ex: TT_EX.sweet, turn: 0.3, aN: { to: [120, -560], bend: -1, curl: 0.7 } }), LT, t);
            if (R.hN) cvBunny(c, R.hN[0] + 10, R.hN[1] + 30, 0.42, 0.3, t);
            hbFig(c, 650, 1500, 0.62, Object.assign({}, cvPerson(5, { female: false }), { outfit: 'ppe', hair: 'hood', facemask: 'n95', goggles: true }), hbPose({ ex: hx('focus'), turn: 0.2 }), LT, t);
            hbFig(c, 900, 1500, 0.62, Object.assign({}, cvPerson(8, { female: true }), { outfit: 'scrubs', facemask: 'surgical', hair: 'bun' }), hbPose({ ex: hx('concern'), turn: -0.3, dir: -1 }), LT, t);
            for (let i = 0; i < 6; i++) { const P = cvPerson(30 + i * 7); hbFig(c, 120 + i * 170, 1900, 0.5 * (P.child ? 0.72 : 1), P, hbWalk(t + i * 0.3, { turn: 0.3 }), LT, t); }
        }, 'full bodies + street');
    },
    crowd(ctx, t) {
        for (let i = 0; i < 20; i++) { const P = cvPerson(100 + i * 13, { mask: i % 4 === 3 }), x = (i % 4) * 270, y = Math.floor(i / 4) * 384;
            P.top = P.top || 'modern'; P.modern = true; P.collar = P.colors.top;
            cell(ctx, x, y, 270, 384, ['#6a6a70', '#2a2a30'], c => hvFace(c, 135, 170, 0.36 * (P.child ? 1.15 : 1), P, hx(['joy', 'tender', 'concern', 'focus', 'listening'][i % 5]), LT_KIT, t), P.hair + (P.child ? ' (child)' : ''));
        }
    },
};
window.renderFrame = function (t) {
    const h = decodeURIComponent(location.hash.slice(1) || 'cast'), ci = h.indexOf(':'), name = ci < 0 ? h : h.slice(0, ci); let arg = ci < 0 ? undefined : h.slice(ci + 1); if (arg && /^[\[{]/.test(arg)) { try { arg = JSON.parse(arg); } catch (e) { } }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
    if (SHEETS[name]) SHEETS[name](octx, t, arg); else if (window.LAB_SETS && LAB_SETS[name]) LAB_SETS[name](octx, t, arg);
};
SHEETS.ref = function (ctx, t) {
    const BG = ['#6a5048', '#2a1e1c'];
    cell(ctx, 0, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, TT_PERS.lena, TT_EX.sweet, LT_KIT, t), 'TT Lena sweet');
    cell(ctx, 540, 0, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, TT_PERS.lena, Object.assign({}, TT_EX.giggle, { yaw: -0.4 }), LT_KIT, t), 'TT Lena 3/4');
    cell(ctx, 0, 960, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, HV.fian, hx('tender'), LT_KIT, t), 'HV fian');
    cell(ctx, 540, 960, 540, 960, BG, c => hvFace(c, 270, 420, 0.95, Object.assign({}, CV.maya, { hair: 'bun', top: undefined, modern: true, collar: '#b8603e' }), hx('tender'), LT_KIT, t), 'Maya face, bun');
};
// full-frame set tests: #set:street?mood
window.LAB_SETS = {
    street(ctx, t, arg) {
        const [mood, cx_, cy_, hy_] = (arg || 'day').split(','), C = cvCam({ X: +(cx_ || 0), Y: +(cy_ || 1.6), hy: +(hy_ || 820) }), o = { mood, light: 2, extra: [] };
        o.extra.push({ z: 13, f: () => cvCar(ctx, C, CV_MOOD[mood], { X: -3.4, Z: 26, dir: -1, col: '#2a5a8a', t, dist: t * 8 }) }, { z: 40, f: () => cvCar(ctx, C, CV_MOOD[mood], { X: 3.3, Z: 40, dir: 1, col: '#e8e4dc', kind: 'hatch', t, dist: t * 8 }) }, { z: 14, f: () => cvCar(ctx, C, CV_MOOD[mood], { X: 0, Z: 14, ax: 'x', dir: -1, col: '#c8a84a', kind: 'bus', t, dist: t * 8, seed: 3 }) }, { z: 60, f: () => cvCar(ctx, C, CV_MOOD[mood], { X: -3.4, Z: 60, dir: -1, col: '#c84a3a', kind: 'amb', t, dist: t * 8 }) });
        const Lt = mood === 'night' ? LT_NITE : LT_KIT, W_ = cvWalkersList(7, mood === 'empty' ? 0 : 26, { z0: 14, z1: 90 });
        for (const w of W_) { const span = 76, Z = 14 + ((((w.Z0 - 14) + w.v * t) % span) + span) % span; o.extra.push({ z: Z, f: () => cvWalker(ctx, C, w, t, CV_MOOD[mood], Lt) }); }
        cvStreet(ctx, t, C, o);
    },
};
LAB_SETS.kitchen = function (ctx, t, arg) {
    const C = cvCam({ X: 0.5, Y: 1.25, hy: 880 }); cvKitchen(ctx, t, C, { tv: arg === 'tv' ? 1 : 0 });
    const LT = { x: -0.45, key: '#ffe6c4', amb: '#4a3a30', rim: '#ffe0b0', rimK: 1.1, k: 1 };
    const zM = 2.7, pM = cvP(C, -1.35, 0, zM), sM = 1.68 * C.f / zM / 1030;
    const zL = 2.9, pL = cvP(C, -0.7, 0, zL), sL = 1.68 * C.f / zL / 1030;
    contactShadow(ctx, pL[0], pL[1], sL * 300, 0.35); hbFig(ctx, pL[0], pL[1], sL * 0.74, Object.assign({}, CV.lily, { outfit: 'pj', headS: 1.3 }), hbPose({ ex: CVX.kidHug, turn: 0.3, dir: -1, aN: { to: [-300, -620], bend: 1 }, aF: { to: [-280, -600] } }), LT, t);
    contactShadow(ctx, pM[0], pM[1], sM * 300, 0.4); hbFig(ctx, pM[0], pM[1], sM, Object.assign({}, CV.maya, { outfit: 'cardi', colors: { top: '#b8603e', under: '#efe6d6', legs: '#3a4a66' } }), hbPose({ ex: CVX.beam, turn: 0.3, dir: -1, headTurn: 0.6 }), LT, t);
    cvTableFG(ctx, C, t, 0.9, 1.25);
};
