// PTSD · shared helpers. All new globals in this film are prefixed pt / PT (a const clash silently empties SHOTS).
'use strict';
const PT_LAB = {}; window.PT_LAB = PT_LAB;   // lab/pt_lab.html#name draws PT_LAB[name](ctx, t, arg)
const PT_BAR = i => BM.bars[i];              // start of bar i (0-based), seconds
const PT_BB = (bar, beat = 0, s16 = 0) => BM.bars[bar] + beat * BM.beat + s16 * BM.s16;
// ---------------------------------------------------------------- reflections in the pupils
// ttEye has no hook, so it is wrapped: after the rig has drawn an eye, PT_EYE_FX (set by a shot for the duration of
// one figure draw, then cleared) paints inside the iris. The iris position is the rig's own formula (tt_face.js ttEye).
const PT_TT_EYE = ttEye; let PT_EYE_FX = null;
ttEye = function (ctx, P, e, sd, fx, Lt, t, w) {
    PT_TT_EYE(ctx, P, e, sd, fx, Lt, t, w);
    if (!PT_EYE_FX) return;
    const sz = P.eyeS, cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek, blink = clamp(e.blink), sq = clamp(e.squint + e.cheek * 0.35 + e.smile * 0.15);
    const op = ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.5 * sq) + e.wide * 0.55) * (1 - blink);
    const ih = -16 * sz * op * (P.eyeH || 1), lo = (12 * op - sq * 13) * sz * (P.eyeH || 1);
    const ix = cx + e.lookX * 12 * w + fx(4), iy = cy + e.lookY * 6 + (ih + lo) * 0.12 + 3 * clamp(e.wide - 0.3), R = 14.5 * sz;
    if (op < 0.25) return;
    ctx.save(); ctx.beginPath(); ctx.ellipse(ix, iy, R * Math.min(1, w + 0.1), R, 0, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.rect(ix - R * 1.2, cy + ih * 1.02, R * 2.4, R * 3); ctx.clip();   // under the upper lid
    PT_EYE_FX(ctx, ix, iy, R, sd, (0.42 - 0.16 * clamp(e.wide - 0.2)) * (1 + 0.55 * clamp(e.pupil || 0)));
    ctx.restore();
};
// the seven birthday candles, small and warm, low in the iris (k = strength)
function ptEyeCandles(ctx, ix, iy, R, t, k) {
    if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, fl = 0.75 + 0.25 * Math.sin(t * 17 + i * 2.3) * Math.sin(t * 7.1 + i), x = ix + u * R * 0.52 - R * 0.06, y = iy + R * (0.46 - 0.1 * u * u);
        ctx.fillStyle = rg(ctx, x, y, 0, R * 0.15, [[0, `rgba(255,240,200,${1.0 * k * fl})`], [0.5, `rgba(255,170,80,${0.35 * k * fl})`], [1, 'rgba(255,140,40,0)']]); ctx.beginPath(); ctx.ellipse(x, y - R * 0.03, R * 0.062, R * 0.15, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = rg(ctx, ix, iy + R * 0.8, 0, R * 0.9, [[0, `rgba(255,170,90,${0.14 * k})`], [1, 'rgba(255,150,60,0)']]); ctx.fillRect(ix - R, iy - R, 2 * R, 2 * R);
    ctx.restore();
}
// two headlights in the pupil: far apart and tiny at k = 0, close and blinding at k = 1
function ptEyeBeams(ctx, ix, iy, R, k, sd) {
    if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sep = R * lerp(0.1, 0.34, k), rr = R * lerp(0.035, 0.26, k * k), y = iy - R * 0.02 + R * 0.1 * (1 - k), a = clamp(k * 3);
    for (const s of [-1, 1]) { const x = ix + s * sep + R * 0.04;
        ctx.fillStyle = rg(ctx, x, y, 0, rr * 3.2, [[0, `rgba(255,255,255,${a})`], [0.22, `rgba(226,240,255,${0.95 * a})`], [0.5, `rgba(120,180,255,${0.35 * a})`], [1, 'rgba(60,120,255,0)']]); ctx.fillRect(ix - R * 1.3, iy - R * 1.3, R * 2.6, R * 2.6);
        ctx.strokeStyle = `rgba(230,242,255,${0.7 * a})`; ctx.lineWidth = Math.max(0.5, rr * 0.22); ctx.beginPath(); ctx.moveTo(x - rr * 4.2, y); ctx.lineTo(x + rr * 4.2, y); ctx.moveTo(x, y - rr * 2.2); ctx.lineTo(x, y + rr * 2.2); ctx.stroke(); }
    // the wet road between them
    ctx.fillStyle = lg(ctx, 0, y, 0, y + R * 0.8, [[0, `rgba(200,225,255,${0.4 * a * k})`], [1, 'rgba(200,225,255,0)']]); ctx.fillRect(ix - sep * 1.2, y + rr, sep * 2.4, R * 0.8);
    ctx.restore();
}
// draw a figure with pupil reflections
function ptWithEyeFx(fx, draw) { PT_EYE_FX = fx; try { draw(); } finally { PT_EYE_FX = null; } }

// ---------------------------------------------------------------- titles drawn in a shot's "over" pass
function ptTitle(ctx, t, t0, t1, o = {}) {
    if (t < t0 || t > t1) return; const a = smooth(clamp((t - t0) / 0.22)) * smooth(clamp((t1 - t) / 0.25)), pop = 1 + 0.06 * (1 - easeOut(clamp((t - t0) / 0.3)));
    const y = o.y ?? 236; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = lg(ctx, 0, -230, 0, 190, [[0, 'rgba(0,0,0,0.62)'], [0.7, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-W, -260, 2 * W, 460);
    ctx.font = '700 178px Cinzel'; if ('letterSpacing' in ctx) ctx.letterSpacing = '14px';
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,6,10,0.92)'; ctx.lineWidth = 14; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5; ctx.strokeText('PTSD', 7, 0); ctx.shadowColor = 'transparent';
    ctx.fillStyle = lg(ctx, 0, -130, 0, 6, [[0, '#fff4cf'], [0.5, '#f2c063'], [1, '#c98a2c']]); ctx.fillText('PTSD', 7, 0);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '5px'; ctx.font = '800 39px Inter'; ctx.strokeStyle = 'rgba(8,6,10,0.92)'; ctx.lineWidth = 9; ctx.strokeText('POST-TRAUMATIC STRESS DISORDER', 2, 66); ctx.fillStyle = '#ffffff'; ctx.fillText('POST-TRAUMATIC STRESS DISORDER', 2, 66);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
}
// ---------------------------------------------------------------- his hands seen from his own eyes (backs of the hands)
// side -1 = his left hand (screen left). The same two hands grip the wheel and, five years later, the table edge.
function ptPovHand(ctx, side, x, y, s, rot, o = {}) {
    ctx.save(); if (o.clip) { o.clip(ctx); ctx.clip(); } ctx.translate(x, y); if (side < 0) ctx.scale(-1, 1); rot = -rot;   // the rig's hand is a right hand (thumb on its left = the inner side)
    const tr = o.tremor || 0, t = o.t || 0, jx = tr * (noise1(t * 23, 3 + side) - 0.5) * 7, jy = tr * (noise1(t * 27, 9 + side) - 0.5) * 5;
    azHandBack(ctx, Object.assign({ x: jx, y: jy, s, rot: rot + tr * (noise1(t * 19, 5 + side) - 0.5) * 0.03, skin: PT_SKIN, grip: o.grip ?? 0.7, spread: o.spread ?? 0.1, t, lx: o.lx ?? -0.5, armLen: o.armLen ?? 430, cuff: o.cuff, tang: o.tang, tcurl: o.tcurl, young: true }, o.h || {}));
    ctx.restore();
}
PT_LAB.hands = (ctx, t, a) => { ctx.fillStyle = '#20242c'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#111'; ctx.lineWidth = 70; ctx.beginPath(); ctx.ellipse(540, 1760, 500, 470, 0, Math.PI, TAU); ctx.stroke();
    for (const sd of [-1, 1]) ptPovHand(ctx, sd, 540 + sd * 300, 1420, a.s ?? 1.5, a.rot ?? 0.5, { grip: a.grip ?? 0.7, t, tremor: a.tremor || 0, cuff: a.cuff }); };
// ---------------------------------------------------------------- the table from his own eyes (C: the match cut from the wheel)
// A white cloth with a woven check in perspective, his dessert plate and fork, a glass, confetti, the far edge at
// y = o.far. The cloth bunches under his fingers: ptClothGrip draws the pulled folds round a hand.
function ptPovTable(ctx, t, o = {}) {
    const far = o.far ?? 700, warm = o.warm ?? 1, c0 = ttHex(mix('#b9c0c8', '#f3e6cf', warm)), c1 = ttHex(mix('#5c6672', '#b98e5e', warm));
    ctx.save();
    ctx.fillStyle = lg(ctx, 0, far, 0, H + 200, [[0, c1], [0.35, c0], [1, ttHex(mix(c0, '#000000', 0.3))]]); ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-120, far); ctx.quadraticCurveTo(540, far - 26, 1200, far); ctx.lineTo(1380, H + 300); ctx.closePath(); ctx.fill();
    ctx.clip();
    // woven check: lines converging to a vanishing point above the frame
    const vy = far - 900; ctx.lineWidth = 2;
    for (let k = -16; k <= 16; k++) { const xb = 540 + k * 150; ctx.strokeStyle = col(ttHex(mix('#7c8794', '#d9b98c', warm)), 0.4); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(xb, H + 300); ctx.lineTo(540 + (xb - 540) * (far - vy) / (H + 300 - vy), far); ctx.stroke(); }
    for (let k = 0; k < 16; k++) { const u = k / 16, y = far + (H + 300 - far) * u * u; ctx.strokeStyle = col(ttHex(mix('#7c8794', '#d9b98c', warm)), 0.36); ctx.lineWidth = 2 + 9 * u; ctx.beginPath(); ctx.moveTo(-300, y); ctx.quadraticCurveTo(540, y - 22 * (1 - u), 1380, y); ctx.stroke(); }
    // soft folds across the cloth
    const r = rngFrom(404); for (let k = 0; k < 7; k++) { const x0 = r() * 1080, y0 = far + 120 + r() * 900, L = 200 + r() * 300, a = -0.2 + r() * 0.4; ctx.strokeStyle = 'rgba(60,40,30,0.1)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + L * 0.5, y0 + L * a + 20, x0 + L, y0 + L * a); ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,240,0.16)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0 - 12); ctx.quadraticCurveTo(x0 + L * 0.5, y0 + L * a + 8, x0 + L, y0 + L * a - 12); ctx.stroke(); }
    // the candle light pools from the far side (the cake is there)
    ctx.fillStyle = rg(ctx, 540, far + 60, 40, 900, [[0, `rgba(255,190,110,${0.5 * warm})`], [1, 'rgba(255,170,90,0)']]); ctx.fillRect(-300, far - 50, 1680, 1400);
    ctx.fillStyle = lg(ctx, 0, far, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,8,0.5)']]); ctx.fillRect(-300, far, 1680, H);
    ctx.restore();
    // the far edge: a soft shadow line where the cloth turns down
    ctx.strokeStyle = 'rgba(30,16,10,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-120, far); ctx.quadraticCurveTo(540, far - 26, 1200, far); ctx.stroke();
    // the near edge (a shallow arc, like the top of a steering wheel) and the cloth hanging from it toward his lap
    const ed = ptTableEdge(o), hang = () => { ctx.beginPath(); ctx.moveTo(-300, ed(-300)); for (let x = -300; x <= 1380; x += 60) ctx.lineTo(x, ed(x)); ctx.lineTo(1380, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); };
    ctx.save(); hang(); ctx.fillStyle = lg(ctx, 0, ed(540), 0, H, [[0, ttHex(mix('#8a94a0', '#c9ab82', warm))], [0.25, ttHex(mix('#4a525e', '#7a5a40', warm))], [1, '#120a0a']]); ctx.fill(); ctx.clip();
    for (let k = 0; k < 15; k++) { const x = -40 + k * 84 + 30 * Math.sin(k * 2.1), w = 26 + 14 * Math.sin(k * 1.3); ctx.fillStyle = lg(ctx, x - w, 0, x + w, 0, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(20,10,8,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - w, ed(x), 2 * w, 800); ctx.fillStyle = lg(ctx, x + w * 0.6, 0, x + w * 2, 0, [[0, 'rgba(255,240,220,0)'], [0.5, `rgba(255,240,220,${0.13 * warm + 0.05})`], [1, 'rgba(255,240,220,0)']]); ctx.fillRect(x + w * 0.6, ed(x), w * 1.4, 800); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,248,232,0.75)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -300; x <= 1380; x += 60) x === -300 ? ctx.moveTo(x, ed(x) - 3) : ctx.lineTo(x, ed(x) - 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,22,14,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -300; x <= 1380; x += 60) x === -300 ? ctx.moveTo(x, ed(x) + 3) : ctx.lineTo(x, ed(x) + 3); ctx.stroke();
    if (o.grips) for (const g of o.grips) ptClothGrip(ctx, g[0], g[1], g[2], g[3], g[4]);
    // his plate: a slice of cake, a fork (untouched)
    const px = 540 + (o.plateDx || 0), py = o.plateY ?? 1010;
    ctx.save(); ctx.translate(px, py);
    ctx.fillStyle = 'rgba(30,14,8,0.35)'; ctx.beginPath(); ctx.ellipse(8, 22, 236, 128, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -230, 0, 230, 0, [[0, ttHex(mix('#c8d0d8', '#f6ead6', warm))], [0.6, '#fffaf0'], [1, ttHex(mix('#a8b0ba', '#d9c2a0', warm))]]); ctx.beginPath(); ctx.ellipse(0, 0, 230, 122, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,60,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 4, 168, 84, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col('#e6b04a', 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 216, 113, 0, 0, TAU); ctx.stroke();
    if (o.slice) {
    // the slice: sponge layers, cream, pink frosting, a strawberry
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2216'; ctx.lineWidth = 4;
    const sl = () => { ctx.beginPath(); ctx.moveTo(-96, 30); ctx.lineTo(70, -8); ctx.lineTo(70, -84); ctx.lineTo(-96, -50); ctx.closePath(); };
    sl(); ctx.stroke(); ctx.fillStyle = lg(ctx, 0, -84, 0, 30, [[0, '#f3d9a2'], [1, '#d9a85e']]); ctx.fill();
    ctx.save(); sl(); ctx.clip(); for (const [y, c] of [[-34, '#fff6e6'], [-8, '#fff6e6']]) { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-100, y + 30); ctx.lineTo(74, y - 8); ctx.stroke(); } ctx.fillStyle = 'rgba(120,70,30,0.18)'; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.arc(-96 + r() * 166, -84 + r() * 114, 2 + r() * 2, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(-96, -50); ctx.lineTo(70, -84); ctx.lineTo(128, -66); ctx.lineTo(-30, -24); ctx.closePath(); ctx.strokeStyle = '#3a2216'; ctx.stroke(); ctx.fillStyle = lg(ctx, -96, -84, 128, -24, [[0, '#ffc2cf'], [1, '#f08aa4']]); ctx.fill();
    ctx.beginPath(); ctx.moveTo(70, -84); ctx.lineTo(128, -66); ctx.lineTo(128, 10); ctx.lineTo(70, -8); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#c99650'; ctx.fill();
    ctx.fillStyle = '#d8343e'; ctx.beginPath(); ctx.ellipse(20, -66, 20, 16, -0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5a1018'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(14, -72, 5, 3, -0.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
    // fork, beside the plate
    ctx.save(); ctx.translate(px + 318, py + 6); ctx.rotate(0.12); ctx.strokeStyle = '#3a3028'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, -60); ctx.stroke(); ctx.strokeStyle = lg(ctx, -8, 0, 8, 0, [[0, '#8c8c94'], [0.5, '#f4f4f8'], [1, '#9a9aa2']]); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, -60); ctx.stroke();
    for (let k = -1.5; k <= 1.5; k++) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(k * 9, -60); ctx.lineTo(k * 9, -130); ctx.stroke(); } ctx.restore();
    // confetti lying on the cloth
    const cc = ['#e0445a', '#f0c040', '#4aa8e0', '#5ac878', '#f08a3c', '#b070e0'], r2 = rngFrom(88);
    for (let k = 0; k < 46; k++) { const x = r2() * 1180 - 50, u = r2(), y = far + 30 + (H - far) * u * u, s = 5 + 11 * u; if (Math.hypot((x - px) / 250, (y - py) / 140) < 1 || y > ed(x) - 14) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(r2() * 3); ctx.fillStyle = col(ttHex(mix('#8894a2', cc[k % 6], warm)), 0.9); ctx.fillRect(-s, -s * 0.4, 2 * s, s * 0.8); ctx.restore(); }
}
function ptTableEdge(o = {}) { const e = o.edge ?? 1368; return x => e + 0.00016 * (x - 540) * (x - 540); }
// the cloth pulled into folds by a clenched hand at (x, y): radial creases toward the knuckles
function ptClothGrip(ctx, x, y, s, k, seed) {
    if (k <= 0.01) return; const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, x, y - 20 * s, 10, 190 * s, [[0, `rgba(40,20,10,${0.4 * k})`], [1, 'rgba(40,20,10,0)']]); ctx.beginPath(); ctx.ellipse(x, y - 20 * s, 200 * s, 150 * s, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + 0.76 * (i + r() * 0.6) / 9), L = (50 + r() * 80) * s * (0.5 + 0.5 * k), r0 = 62 * s, x0 = x + Math.cos(a) * r0, y0 = y - 40 * s + Math.sin(a) * r0 * 0.7, x1 = x + Math.cos(a) * (r0 + L), y1 = y - 40 * s + Math.sin(a) * (r0 + L) * 0.6, bx = (x0 + x1) / 2 + (r() - 0.5) * 24 * s, by = (y0 + y1) / 2 + (r() - 0.5) * 16 * s;
        const g1 = lg(ctx, x0, y0, x1, y1, [[0, `rgba(70,44,28,${0.4 * k})`], [1, 'rgba(70,44,28,0)']]), g2 = lg(ctx, x0, y0, x1, y1, [[0, `rgba(255,250,238,${0.55 * k})`], [1, 'rgba(255,250,238,0)']]);
        ctx.strokeStyle = g1; ctx.lineWidth = (11 - 4 * r()) * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(bx, by, x1, y1); ctx.stroke();
        ctx.strokeStyle = g2; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x0 + 7 * s, y0 - 5 * s); ctx.quadraticCurveTo(bx + 8 * s, by - 7 * s, x1, y1 - 6 * s); ctx.stroke(); }
    ctx.restore();
}
const PT_POVH = { dx: 300, y: 1436, s: 1.5, rot: 0.42 };   // where his two hands sit, on the wheel and on the table edge
PT_LAB.table = (ctx, t, a) => { ctx.fillStyle = '#2a1a14'; ctx.fillRect(0, 0, W, H); const g = a.grip ?? 0.9;
    ptPovTable(ctx, t, Object.assign({ grips: [-1, 1].map(sd => [540 + sd * PT_POVH.dx, PT_POVH.y - 86, PT_POVH.s, g, 7 + sd]) }, a));
    for (const sd of [-1, 1]) ptPovHand(ctx, sd, 540 + sd * PT_POVH.dx, PT_POVH.y, PT_POVH.s, PT_POVH.rot, { grip: g, spread: -0.05, t, tremor: 1, cuff: '#1f5a5e' }); };
