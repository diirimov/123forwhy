// lab: the bodies. t selects a page: 0 standing cast · 1 turned · 2 run cycle of the children (t 2..3) · ...
'use strict';
const LL = { x: -0.55, sh: 0.8, rim: '#ffe6ac', rimK: 1, refl: 'sky', glint: '#fff0c0' };
function one(ctx, who, P, x, y, s, t, o) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); drawFig(ctx, t, fig(who, P), LL, o); ctx.restore(); }
window.renderFrame = t => { const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; _litN = 0; ctx.fillStyle = '#8f9f7a'; ctx.fillRect(0, 0, 1080, 1920); const pg = Math.floor(t), f = t - pg;
    if (pg === 0) ['boy', 'girl', 'lad', 'maid'].forEach((w, i) => one(ctx, w, { yaw: [0.3, -0.3, 0.3, -0.3][i], D: 9000 }, 150 + i * 262, 330 + (i > 1 ? 0 : 250), 0.45 , t));
    if (pg === 0) ['lady', 'ladyBlue'].forEach((w, i) => one(ctx, w, { yaw: [0.3, -0.4][i], D: 9000 }, 300 + i * 420, 1230, 0.23, t));
    if (pg === 1) ['boy', 'girl', 'lad', 'maid'].forEach((w, i) => one(ctx, w, { yaw: 0.95 * (i % 2 ? 1 : -1) + f * 4, D: 9000 }, 150 + i * 262, 330 + (i > 1 ? 0 : 250), 0.45, t));
    if (pg === 2) ['girl', 'boy'].forEach((w, i) => { const ph = f + i * 0.37, q = gait(w, ph, { yaw: 0.85 }), P = Object.assign({ D: 9000, head: { yaw: i ? 0.5 : -0.2, smile: 1, open: 0.4, cheek: 0.8 } }, q); P.arms = { L: Object.assign(swingArm(null, w, P, 'L', q.sw, 1), { hand: { cu: 0.8 } }), R: Object.assign(swingArm(null, w, P, 'R', q.sw, 1), { hand: { cu: 0.8 } }) }; one(ctx, w, P, 300 + (1 - i) * 420, 500, 0.62, t); });
    if (pg === 3) one(ctx, 'lad', { yaw: 0.3, D: 9000, head: { smile: 0.8, cheek: 0.4 } }, 300, 500, 1.1, t, { head: { near: 1 } });
    if (pg === 3) one(ctx, 'maid', { yaw: -0.3, D: 9000, head: { smile: 0.8, cheek: 0.4 } }, 800, 520, 1.1, t, { head: { near: 1 } });
    if (pg === 5) { const b = 0.5 + 0.5 * Math.sin(t * 2), sc = 0.42; ctx.fillStyle = '#6a6458'; ctx.fillRect(120, 1120, 800, 60); const floor = 40;
        one(ctx, 'lady', { x: 0, y: 800, yaw: -0.38, tw: 0.05, lean: -0.05 + -0.0, D: 9000, hy: 1200, seat: { w: 160 }, br: b, legs: { L: { at: [-150, 2650, 600] }, R: { at: [20, 2650, 640] } }, arms: { L: { at: [-120, 1700, 420] }, R: { at: [60, 1740, 420] } }, head: { yaw: -0.42, roll: -0.04, smile: 0.8, cheek: 0.5, lookX: -0.4 } }, 740, 260, sc, t);
        one(ctx, 'hero', { x: 0, y: 730, yaw: 0.34, D: 9000, hy: 1200, seat: {}, br: b, capeY: 2100, capeW: 120, legs: { L: { at: [40, 2650, 560] }, R: { at: [380, 2650, 540] } }, arms: { L: { at: [140, 1720, 420] }, R: { at: [420, 1800, 300] } }, head: { yaw: 0.45, smile: 0.8, cheek: 0.5, lookX: 0.4 } }, 360, 260, sc, t); }
    if (pg === 6) { one(ctx, 'hero', { yaw: 0.3, D: 9000 }, 300, 300, 0.5, t); one(ctx, 'lady', { yaw: -0.6 + f * 6, D: 9000 }, 800, 300, 0.5, t); }
    if (pg === 4) { ctx.save(); ctx.translate(540, 700); ctx.scale(2, 2); const e = Object.assign({}, KPE, { yaw: (f - 0.5) * 1.4, smile: 0.5, cheek: 0.3 }), C = gzCam(e); ks(ctx); FHEAD.hero.back(ctx, C, e, LL, t, {}); FHEAD.hero.front(ctx, C, e, LL, t, { near: 1 }); ctx.restore(); } };
window.ready = (async () => { initPost(); })();
