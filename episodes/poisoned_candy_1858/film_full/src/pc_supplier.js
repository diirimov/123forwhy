// ============================================================================
// THE POISONED CANDY · V2 · the wholesale confectioner who brought the crate (the story does not name him), and the bargain.
//   JF.sup: sixty, bowler, a grey beard along the jaw with a clean lip, brown coat, mustard neckerchief. Body: the seller's bones (pc_seller.js), sleeves to the wrist.
//   C2a bt12–14  the two of them over the crate: "these look odd" - he looks, shrugs a little, nods a lower price
//   C2b bt14–16  pennies on the wood: the seller pays, two of them are slid back to him. No retail price changes anywhere.
// ============================================================================
'use strict';
Object.assign(SKD, { sup: { light: '#f0c4a4', base: '#d3957a', dark: '#6a2c24', blush: '#b8443a' } }); Object.assign(HRD, { sup: ['#4a4440', '#8c847a', '#d8d0c2'] });
JF.sup = jfP({ hairFn: 'pcsup', age: 61, hs: 1.0, skin: SKD.sup, hair: HRD.sup, iris: ['#1a140e', '#5a4630', '#a88a5a'], hw: 160, crown: -212, chin: 206, jaw: 1.16, ex: 60, ew: 30, eh: 0.82, ir: 14.4, by: -42, bw: 17, bl: 1.02, ny: 84, nw: 1.42, my: 138, mw: 50, lip: ['#a05448', '#6e3028'], lipT: 0.7, freckles: 0, lash: 0, ear: 1, neck: 96 }, { cut: 'sup', stub: 0.2 });
const SUC = { coat: ['#5e4432', '#8a6648', '#22140e'], vest: ['#33302c', '#57524a', '#141210'], tie: ['#b07c2a', '#e0b058', '#5a380e'], hat: ['#2c2422', '#6a5648', '#0e0a0a'] };
GZ_HAIR.pcsup = {
    back(ctx, P, C, e, Lt) { const lx = Lt.x ?? -0.5; jrDome(ctx, hatMap(C, P, e), Object.assign(HATS.bowler(lx, SUC.hat), { part: 'back' })); GZ_HAIR.pcbilly.back(ctx, P, C, e, Lt); },
    front(ctx, P, C, e, Lt, t, Hh) {
        const hc = P.hair, w = P.hw, lx = Lt.x ?? -0.5, dy = 26 * (e.open || 0);
        const O = [[0.98, -70, 30], [1.05, 0, 22], [1.05, 70, 40], [0.92, 136, 62], [0.62, 196, 84], [0.24, 228, 98]], I = [[0.10, 186, 128], [0.36, 172, 124], [0.60, 132, 112], [0.74, 84, 104], [0.82, 30, 92], [0.86, -44, 76]];
        const half = s => O.map(([k, y, z]) => gzP(C, s * w * k, y + (y > 90 ? dy : 0), z)), inn = s => I.map(([k, y, z]) => gzP(C, s * w * k, y + (y > 90 ? dy : 0), z)), Q = half(-1).concat([gzP(C, 0, 236 + dy, 100)], half(1).reverse(), inn(1).reverse(), [gzP(C, 0, 184 + dy, 130)], inn(-1)), path = () => gzPath(ctx, Q, true, 0.45);
        ctx.save(); gzPath(ctx, Hh, true, 0.5); ctx.clip(); ctx.filter = 'blur(6px)'; ctx.translate(0, -7); path(); ctx.fillStyle = 'rgba(70,24,20,0.30)'; ctx.fill(); ctx.restore();
        path(); ctx.fillStyle = lg(ctx, lx * 170, -40, -lx * 170, 120, [[0, cm(hc[1], hc[2], 0.6)], [0.5, hc[1]], [1, cm(hc[0], hc[1], 0.35)]]); ctx.fill(); ink(ctx, 2.6);
        ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round'; const r = rngFrom(82); for (let i = 0; i < 230; i++) { const s = r() < 0.5 ? -1 : 1, u = r(), k = lerp(0.1, 1.04, u), y = lerp(222, -60, u ** 1.35) + (r() - 0.5) * 46, a = gzP(C, s * w * k, y + dy, 92), l = 14 + r() * 18, d = [s * (-7 + 5 * r()), 1]; ctx.strokeStyle = r() < 0.45 ? col(hc[2], 0.8) : r() < 0.5 ? col(hc[0], 0.65) : col(hc[1], 0.8); ctx.lineWidth = 1.2 + 1.8 * r(); ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(a[0] + d[0] * 0.8, a[1] + l * 0.5, a[0] + d[0], a[1] + l); ctx.stroke(); } ctx.restore();
        for (const s of [-1, 1]) { ctx.fillStyle = col(P.skin.dark, 0.40); for (let i = 0; i < 3; i++) gzRib(ctx, [gzP(C, s * 100, -8 + i * 11), gzP(C, s * 113, -13 + i * 14), gzP(C, s * 124, -14 + i * 18)], 0.4, 1.9, 0.4); }
        if (Math.abs(C.sa) > 0.2) jfEar(ctx, P, C, C.sa > 0 ? -1 : 1);
        ctx.save(); gzPath(ctx, Hh, true, 0.5); ctx.clip(); ctx.filter = 'blur(9px)'; line(ctx, [gzP(C, -w, -78, 60), gzP(C, -w * 0.5, -98, 110), gzP(C, 0, -104, 130), gzP(C, w * 0.5, -98, 110), gzP(C, w, -78, 60)], 34, 'rgba(50,16,22,0.46)'); ctx.restore();
        jrDome(ctx, hatMap(C, P, e), HATS.bowler(lx, SUC.hat));
    }
};
function suCoat(ctx, B, F) {
    const c = SUC.coat, L = B.shL, R = B.shR, O = [F(-66, -604), F(-128, -584 - L * 0.5), F(-150, -568 - L * 0.9), F(-178, -512 - L * 0.8), F(-206, -400), F(-214, -250), F(-224, -110), F(-230, 30), F(230, 30), F(224, -110), F(214, -250), F(206, -400), F(178, -512 - R * 0.8), F(150, -568 - R * 0.9), F(128, -584 - R * 0.5), F(66, -604)], path = () => smoothPath(ctx, O, true, 0.3), v = SUC.vest;
    path(); ctx.fillStyle = lg(ctx, B.x - 220, -300, B.x + 220, -460, [[0, c[2]], [0.34, cm(c[0], c[2], 0.36)], [0.66, c[0]], [1, c[1]]]); ctx.fill(); ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    ctx.strokeStyle = col(c[2], 0.55); for (const [a, b, d, w] of [[[-150, -420], [-120, -330], [-150, -200], 7], [[150, -420], [122, -330], [156, -210], 7], [[-180, -230], [-110, -210], [-70, -190], 6], [[182, -230], [110, -212], [74, -190], 6]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...F(...a)); ctx.quadraticCurveTo(...F(...b), ...F(...d)); ctx.stroke(); }
    ctx.restore(); path(); ink(ctx, 3.4);
    // the front stands open: waistcoat, a row of buttons
    ctx.beginPath(); ctx.moveTo(...F(-46, -590)); ctx.bezierCurveTo(...F(-74, -450), ...F(-70, -300), ...F(-58, 20)); ctx.lineTo(...F(66, 20)); ctx.bezierCurveTo(...F(76, -300), ...F(80, -450), ...F(46, -590)); ctx.closePath(); ctx.fillStyle = lg(ctx, B.x - 70, 0, B.x + 80, 0, [[0, v[2]], [0.6, v[0]], [1, v[1]]]); ctx.fill(); ink(ctx, 3);
    for (let i = 0; i < 6; i++) { const p = F(2, -440 + i * 62); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, p[0] - 2, p[1] + 3, 9, 9); ctx.fill(); ctx.fillStyle = rg(ctx, p[0] + 3, p[1] - 3, 1, 10, [[0, '#c8b890'], [1, '#4a3c28']]); ellipse(ctx, p[0], p[1], 8.4, 8.4); ctx.fill(); ink(ctx, 1.8); }
    for (const s of [-1, 1]) { const q = (x, y) => F(s * x, y); ctx.beginPath(); ctx.moveTo(...q(50, -600)); ctx.bezierCurveTo(...q(110, -588), ...q(128, -540), ...q(118, -506)); ctx.lineTo(...q(92, -500)); ctx.lineTo(...q(136, -474)); ctx.bezierCurveTo(...q(128, -400), ...q(100, -330), ...q(66, -286)); ctx.bezierCurveTo(...q(74, -400), ...q(70, -500), ...q(50, -600)); ctx.closePath(); ctx.fillStyle = s > 0 ? cm(c[0], c[1], 0.62) : cm(c[0], c[2], 0.18); ctx.fill(); ink(ctx, 3); ctx.beginPath(); ctx.moveTo(...q(126, -470)); ctx.bezierCurveTo(...q(118, -400), ...q(96, -340), ...q(74, -306)); ink(ctx, 1.4, col(c[1], 1), 0.6); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(...F(s * 100, -196)); ctx.lineTo(...F(s * 188, -206)); ctx.lineTo(...F(s * 190, -176)); ctx.lineTo(...F(s * 101, -166)); ctx.closePath(); ctx.fillStyle = cm(c[0], c[2], s > 0 ? 0.1 : 0.4); ctx.fill(); ink(ctx, 2.6); }
}
function suTie(ctx, B, F) {
    const c = SUC.tie; ctx.beginPath(); ctx.moveTo(...F(-76, -604)); ctx.quadraticCurveTo(...F(0, -566), ...F(76, -604)); ctx.quadraticCurveTo(...F(86, -566), ...F(52, -540)); ctx.quadraticCurveTo(...F(0, -516), ...F(-52, -540)); ctx.quadraticCurveTo(...F(-86, -566), ...F(-76, -604)); ctx.closePath(); ctx.fillStyle = lg(ctx, B.x - 80, 0, B.x + 80, 0, [[0, c[2]], [0.5, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3);
    for (const [a, b] of [[[-50, -582], [-10, -546]], [[52, -584], [8, -546]], [[-30, -590], [30, -572]]]) { ctx.beginPath(); ctx.moveTo(...F(...a)); ctx.quadraticCurveTo(...F((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9), ...F(...b)); ink(ctx, 2.6, c[2], 0.7); }
    for (const [x, l] of [[-20, 78], [18, 92]]) { ctx.beginPath(); ctx.moveTo(...F(-8, -536)); ctx.quadraticCurveTo(...F(x - 16, -500), ...F(x - 20, -536 + l)); ctx.lineTo(...F(x + 16, -540 + l)); ctx.quadraticCurveTo(...F(x + 12, -500), ...F(10, -536)); ctx.closePath(); ctx.fillStyle = x > 0 ? c[0] : cm(c[0], c[2], 0.4); ctx.fill(); ink(ctx, 2.6); }
    const k = F(0, -536); ctx.beginPath(); ctx.roundRect(k[0] - 17, k[1] - 14, 34, 27, 11); ctx.fillStyle = c[1]; ctx.fill(); ink(ctx, 2.6);
}
const suR = side => u => pcKeys(u, [[0, 63], [0.07, 69], [0.18, 73], [0.40, 68], [0.62, 67], [0.80, 58], [1, 46]]) + 2.4 * Math.sin(u * 19 + side) * smooth((u - 0.1) / 0.2);
function suSleeve(ctx, A) { const L = seLine(A, 0.90, suR(A.side)); A.L = L; seTube(ctx, L.P, [SUC.coat[0], SUC.coat[1], SUC.coat[2]], { key: 'suT' + A.side, folds: seFolds(A, L, [SUC.coat[0], SUC.coat[1], SUC.coat[2]]) }); }
function suFore(ctx, A, t, things = []) {
    KH.ks(ctx); seFromRoll(ctx, A, 0, () => KH.draw(ctx, [{ G: A.G, S: SKD.sup, ink: 2.6 }].concat(things), { lt: MRLDIR })); const { L } = A, e = L.end, u = L.uf, n = [-u[1], u[0]], P = (d, k) => [e[0] + u[0] * d + n[0] * k, e[1] + u[1] * d + n[1] * k];
    const band = (d0, d1, r0, r1, b) => { ctx.beginPath(); ctx.moveTo(...P(d0, r0)); ctx.lineTo(...P(d1, r1)); ctx.bezierCurveTo(...P(d1 + b, r1 * 0.5), ...P(d1 + b, -r1 * 0.5), ...P(d1, -r1)); ctx.lineTo(...P(d0, -r0)); ctx.bezierCurveTo(...P(d0 + b, -r0 * 0.5), ...P(d0 + b, r0 * 0.5), ...P(d0, r0)); ctx.closePath(); };
    band(-10, 21, 39, 38, 10); ctx.fillStyle = MRSH[0]; ctx.fill(); ink(ctx, 2.6); band(-46, 6, 51, 50, 11); ctx.fillStyle = lg(ctx, ...P(0, 50 * Math.sign(n[0] * MRLDIR[0] + n[1] * MRLDIR[1])), ...P(0, -50 * Math.sign(n[0] * MRLDIR[0] + n[1] * MRLDIR[1])), [[0, SUC.coat[1]], [0.5, SUC.coat[0]], [1, SUC.coat[2]]]); ctx.fill(); ink(ctx, 3);
}
function suMan(ctx, t, St) {
    const { B, F, head, face, arms } = St, s = MRHS * (head.s || 1); ctx.save(); dsHead(ctx, 'sup', head.x, head.y, s, face, MRLT, t, { only: 'back' }); mrNeck(ctx, B, F, head.x, head.y, face.roll || 0);
    const put = seTrunk(ctx, B, F, t, arms, x => suCoat(x, B, F)); for (const A of arms) if (A) suSleeve(ctx, A); seOver(ctx, B, F, put, St.arms); if (typeof bkCap === 'function') for (const A of St.arms) if (A) bkCap(ctx, A, B, F, { torso: 'coat', col: { coat: SUC.coat } }); suTie(ctx, B, F); dsHead(ctx, 'sup', head.x, head.y, s, face, MRLT, t, { back: false }); ctx.restore();
}
// ---------------------------------------------------------------- C2a (529 – 582)
let SUQ = null;
function suQ() {
    if (SUQ) return SUQ; const P = (f, x, y, z, a, roll, pitch, pose) => [f, x, y, z, a, roll, pitch, pose];
    const seller = {
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[520, 0, 2, 0.004, 0.22, 0, 0], [529, 4, 2, 0.008, 0.24, 0, 0], [543, 14, 4, 0.018, 0.30, 0, 6], [556, 10, 3, 0.012, 0.28, 0, 2], [570, 2, 6, 0.0, 0.22, 2, 0], [586, 0, 6, 0.0, 0.22, 2, 0]]),
        head: mrTab(['x', 'y', 's'], [[520, 0, 0, 1], [540, 6, 2, 1], [556, 4, 0, 1], [564, 2, 9, 1], [572, 0, 1, 1], [586, 0, 2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[520, 0.36, 0.02, 0.0], [529, 0.38, 0.03, 0.02], [543, 0.40, 0.04, 0.05], [556, 0.40, 0.0, 0.03], [564, 0.38, 0.08, -0.01], [573, 0.40, 0.0, -0.03], [586, 0.40, 0.0, -0.03]]),
        eyes: mrTab(['lx', 'ly'], [[520, 0.36, 0.28], [533, 0.36, 0.30], [537, 0.44, -0.02], [586, 0.42, 0.0]]),
        face: mrFaces([[529, { smile: 0.0, lidU: 1.04, browIn: 0.50, browOut: 0.42, browPinch: 0.22, open: 0.14 }], [536, { smile: 0.06, lidU: 1.08, browIn: 0.56, browOut: 0.5, browPinch: 0.18, open: 0.04 }], [542, { smile: 0.06, lidU: 1.08, browIn: 0.54, browOut: 0.5, browPinch: 0.16, open: 0.16 }], [550, { smile: 0.04, lidU: 1.05, browIn: 0.42, browOut: 0.38, browPinch: 0.16, press: 0.2 }], [564, { smile: 0.30, cheek: 0.24, lidU: 1.0, lidL: 0.16, browIn: 0.2, browOut: 0.34, press: 0.2 }], [576, { smile: 0.46, cheek: 0.4, lidL: 0.24, browOut: 0.3 }], [586, { smile: 0.46, cheek: 0.4, lidL: 0.24, browOut: 0.3 }]]), blinks: [557],
        // the sweet between them, shown
        L: seHand([P(520, 214, -430, 120, -1.36, -1.30, 0.12, 'under'), P(529, 220, -436, 120, -1.34, -1.30, 0.12, 'under'), P(541, 246, -458, 130, -1.26, -1.44, 0.12, 'under'), P(556, 242, -452, 130, -1.28, -1.36, 0.12, 'under'), P(574, 224, -424, 125, -1.36, -1.30, 0.12, 'under'), P(586, 222, -420, 125, -1.36, -1.30, 0.12, 'under')], -1, { what: 'pinch', live: 0.012, gr: pcCandyR(MRKS, true), grip: () => 1, pole: [0.30, 1, -0.10] }),
        R: seHand([P(520, -236, -40, 150, 0.22, 0.10, 0.42, 'rest'), P(560, -232, -42, 150, 0.20, 0.08, 0.42, 'rest'), P(586, -236, -40, 150, 0.22, 0.10, 0.42, 'rest')], 1) };
    const sup = {
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[520, 0, 0, 0.006, -0.26, 0, 0], [529, 0, 0, 0.004, -0.26, 0, 0], [540, -8, 6, -0.012, -0.32, 0, 0], [552, 0, -3, 0.006, -0.24, 13, 14], [561, 0, 2, 0.004, -0.24, 4, 4], [586, 0, 3, 0.0, -0.26, 0, 0]]),
        head: mrTab(['x', 'y', 's'], [[520, 0, 0, 1], [540, -6, 10, 1], [552, 0, -2, 1], [560, 0, 0, 1], [567, 0, 12, 1], [574, 0, 1, 1], [586, 0, 2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[520, -0.36, 0.02, 0.0], [529, -0.36, 0.04, 0.0], [540, -0.40, 0.10, -0.04], [552, -0.34, -0.02, 0.07], [560, -0.36, 0.0, 0.05], [567, -0.36, 0.10, 0.02], [574, -0.36, 0.0, 0.0], [586, -0.36, 0.01, 0.0]]),
        eyes: mrTab(['lx', 'ly'], [[520, -0.44, 0.0], [532, -0.44, 0.02], [536, -0.40, 0.36], [546, -0.42, 0.34], [549, -0.46, 0.0], [586, -0.44, 0.0]]),
        face: mrFaces([[529, { smile: 0.10, lidU: 0.92, lidL: 0.16, browOut: 0.1 }], [541, { smile: 0.0, lidU: 0.94, lidL: 0.24, browPinch: 0.3, press: 0.2 }], [552, { smile: 0.06, press: 0.5, lidU: 0.86, browIn: 0.5, browOut: 0.62, sad: 0.12 }], [562, { smile: 0.18, press: 0.2, lidU: 0.92, browIn: 0.3, browOut: 0.4 }], [576, { smile: 0.34, cheek: 0.3, lidL: 0.24, lidU: 0.92, browOut: 0.24 }], [586, { smile: 0.34, cheek: 0.3, lidL: 0.24, browOut: 0.24 }]]), blinks: [546, 571],
        // his near hand on the crate; the other opens a little with the shrug
        R: seHand([P(520, -226, -118, 190, 0.50, 0.30, 0.45, 'rest'), P(552, -224, -122, 190, 0.48, 0.24, 0.42, 'soft'), P(564, -226, -118, 190, 0.50, 0.30, 0.45, 'rest'), P(586, -226, -118, 190, 0.50, 0.30, 0.45, 'rest')], 1),
        L: seHand([P(520, 214, -96, 150, 2.86, 0.10, 0.4, 'rest'), P(536, 214, -100, 155, 2.86, 0.0, 0.4, 'rest'), P(550, 238, -196, 190, 2.96, -1.80, 0.26, 'soft'), P(557, 238, -190, 190, 2.94, -1.78, 0.26, 'soft'), P(572, 216, -100, 155, 2.88, -0.1, 0.4, 'soft'), P(586, 214, -96, 150, 2.86, 0.10, 0.4, 'rest')], -1) };
    return SUQ = { seller, sup };
}
function suShotA(ctx, t) {
    const f = t * 60, Q = suQ(), A = seState(Q.seller, t, f), B = seState(Q.sup, t, f, 'o'), push = smooth(span(f, 529, 582)), k = 0.90 + 0.02 * push, y0 = 1336, ca = c => { c.translate(306, y0); c.scale(k, k); }, cb = c => { c.translate(796, y0 + 6); c.scale(k * 0.95, k * 0.95); };
    mrBackground(ctx, t, 26 - 12 * push, 0, 1.12 + 0.01 * push, 0.04); mkMistSoft(ctx, t, 1020, 0.30); ctx.save(); ctx.translate(540, y0); ctx.scale(1.0, 1.0); pcStallBack(ctx, t, { lx: 40, ly: 0, ls: 0.9 }); ctx.restore();
    ctx.save(); ca(ctx); seMan(ctx, t, A); ctx.restore(); ctx.save(); cb(ctx); suMan(ctx, t, B); ctx.restore();
    ctx.save(); ctx.translate(540, y0); pcStallCounter(ctx, t, { board: false, tray: false, scale: false, jars: false, bags: false }); ctx.restore();
    ctx.save(); ca(ctx); { const w = A.arms[0].G.palm(100, 0, 0); mrShadow(ctx, w[0], -26, 104, 17, 0.5); } seFore(ctx, A.arms[0], t); ctx.restore();
    seCrate(ctx, 556, 1262, 1.0, { r: pcCandyR(MRKS * k, true) * 0.93 });
    ctx.save(); ca(ctx); const L = A.arms[1], a = L.G.tip(0), b = L.G.tip(4); seFore(ctx, L, t, [{ z: (a[2] + b[2]) / 2 - 6, draw: g => pcCandy(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 5, pcCandyR(MRKS, true), { rot: 1.5 + 0.2 * Math.sin(t * 3), tx: 0.2, lit: 0.6, refl: t }) }]); ctx.restore();
    ctx.save(); cb(ctx); { const w = B.arms[1].G.palm(100, 0, 0); mrShadow(ctx, w[0], -26, 104, 17, 0.5 * (1 - clamp((-100 - w[1]) / 100))); } suFore(ctx, B.arms[0], t); suFore(ctx, B.arms[1], t); ctx.restore(); mrAir(ctx, t, 560, 420, 1);
    seLady(ctx, 128 + 5 * Math.sin(t * 1.6), 1690 + 3 * Math.sin(t * 2.2), 1.02, 0.03);
}
// ---------------------------------------------------------------- C2b (582 – 635): the money. Close on the wood
const SUCOIN = [[412, 1010], [486, 1048], [560, 1006], [598, 1074], [500, 1128], [438, 1096]];
function suCoinAt(i, f) { const back = i >= 3 && i <= 4 ? easeInOut(span(f, 607, 622), 2.2) : 0, d = [-196 - 14 * (i - 3), 152 + 10 * (i - 3)]; return [SUCOIN[i][0] + d[0] * back, SUCOIN[i][1] + d[1] * back, back]; }
let SUWOOD = null;
function suWood() { if (SUWOOD) return SUWOOD; const c = mkCanvas(1240, 2080), x = c.getContext('2d'), r = rngFrom(5); x.fillStyle = lg(x, 0, 0, 1240, 2080, [[0, '#4a2a18'], [0.5, '#7a4c2c'], [1, '#3a2012']]); x.fillRect(0, 0, 1240, 2080); for (let i = 0; i < 6; i++) { const y = i * 372 - 60; x.fillStyle = `rgba(${r() < 0.5 ? '20,8,4' : '255,190,120'},${0.05 + 0.07 * r()})`; x.fillRect(0, y, 1240, 372); x.save(); x.beginPath(); x.rect(0, y, 1240, 372); x.clip(); for (let k = 0; k < 34; k++) { const Y = y + r() * 372, h = 4 + r() * 26; x.strokeStyle = r() < 0.6 ? 'rgba(34,14,8,0.34)' : 'rgba(255,206,140,0.12)'; x.lineWidth = 1.5 + r() * 3; x.beginPath(); x.moveTo(-10, Y); x.bezierCurveTo(300, Y - h, 700, Y + h, 1250, Y + (r() - 0.5) * 20); x.stroke(); } x.restore(); line(x, [[0, y], [1240, y + 3]], 9, '#1a0c08'); line(x, [[0, y + 8], [1240, y + 11]], 3, 'rgba(255,200,130,0.28)'); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,246,226,${0.2 + 0.4 * r()})`; ellipse(x, r() * 1240, 700 + r() * 900, 1 + r() * 2.6, 1 + r() * 2); x.fill(); } return SUWOOD = c; }
function suShotB(ctx, t) {
    const f = t * 60, push = smooth(span(f, 582, 635)), z = 1.0 + 0.045 * push; ctx.save(); ctx.translate(500, 1060); ctx.scale(z, z); ctx.translate(-500, -1060); ctx.drawImage(suWood(), -80, -80); glow(ctx, 760, 620, 900, '#ffb866', 0.34 * (0.92 + 0.08 * fbm(t * 6, 3)));
    // the crate at the top of the picture, a few sweets from it lying on the wood
    seCrate(ctx, 560, 430, 2.35, { r: 21 }); const hs = 1.95, R = pcCandyR(hs, true); for (const [x, y, ro, tx] of [[872, 860, 0.6, 0.2], [190, 850, 2.1, -0.2]]) { mrShadow(ctx, x - 8, y + R * 0.55, R * 1.2, R * 0.6, 0.6); pcCandy(ctx, x, y, R, { rot: ro, tx, ty: -0.42, lit: 0.6, refl: 0.3 + 0.4 * push }); }
    const CR = R * 0.80;                                                                      // a penny of 1858 is 34 mm across, the sweet a little more
    for (let i = 0; i < 6; i++) { const land = 586 + i * 2.6, [x, y, bk] = suCoinAt(i, f); if (f < land - 5) continue; const h = f < land ? 60 * (1 - ((f - land + 5) / 5) ** 2) : Math.max(0, 9 * Math.sin(Math.PI * clamp((f - land) / 5))); mrShadow(ctx, x - 5 - h * 0.2, y + 10 + h * 0.3, CR * 1.1, CR * 0.84, 0.62 - h * 0.004); suPenny(ctx, x, y - h, CR, i, 0.4 * i + bk * 0.9, f < land ? 0.5 * Math.sin(f * 0.8 + i) : 0, t); }
    // the seller's hand leaves after setting them down (from below, on our side)
    const u = easeInOut(span(f, 597, 619), 2.0), Sx = lerp(470, 270, u), Sy = lerp(1140, 2060, u), G1 = KH.pinF({ s: hs, a: -1.36 - 0.06 * u, roll: 0.10 + 0.25 * smooth(span(f, 584, 600)), pitch: 0.42, h: 1, K: 'm', p: KH.live(KH.mix(MRP.reach, MRP.rest, smooth(span(f, 588, 602))), t, 0.02), arm: { a: -1.22, len: 330, w: SEARM } }, () => [200, 0, -10], [Sx, Sy]);
    if (f < 619) { ctx.save(); ctx.globalAlpha = 0.42; ctx.filter = 'blur(16px)'; ctx.translate(-22, 26); ctx.fillStyle = '#1a0808'; const p = G1.palm(80, 0, 0); ellipse(ctx, p[0], p[1], 130, 170, 0.2); ctx.fill(); ctx.restore(); KH.ks(ctx); KH.draw(ctx, [{ G: G1, S: SKD.billy, ink: 2.4 }], { lt: MRLDIR }); }
    // the supplier's fingers push two pennies back across the wood
    const q = suCoinAt(3, f), q2 = suCoinAt(4, f), inn = easeOut(span(f, 590, 606), 2.4), out = smooth(span(f, 621, 637)), M = [(q[0] + q2[0]) / 2 + 66, (q[1] + q2[1]) / 2 - 40], T = [lerp(980, M[0], inn) + 120 * out, lerp(690, M[1], inn) - 92 * out], G2 = KH.pinF({ s: hs, a: 2.44, roll: 0.14, pitch: 0.46 + 0.08 * Math.sin(Math.PI * span(f, 604, 622)), h: 1, K: 'o', p: KH.live(KH.mix(KH.P.tap, MRP.soft, 0.18 + 0.5 * out), t, 0.02), arm: { a: 2.52, len: 330, w: 1.36 } }, () => [222, -6, -16], T);
    ctx.save(); ctx.globalAlpha = 0.42 * inn; ctx.filter = 'blur(16px)'; ctx.translate(-20, 24); ctx.fillStyle = '#1a0808'; { const p = G2.palm(90, 0, 0); ellipse(ctx, p[0], p[1], 170, 110, -0.7); ctx.fill(); } ctx.restore(); KH.ks(ctx); KH.draw(ctx, [{ G: G2, S: SKD.sup, ink: 2.4 }], { lt: MRLDIR }); KH.sleeve(ctx, G2, [SUC.coat[0], SUC.coat[1], SUC.coat[2]], { at: 70, cw: 26, w: 1.30, cuff: [MRSH[0], MRSH[1], MRSH[2]], lt: MRLDIR });
    ctx.restore(); mrAir(ctx, t, 760, 500, 1);
}
// a copper penny: the young Queen's head suggested by a few strokes, a milled rim
function suPenny(ctx, x, y, r, i, rot, tip, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.80 + 0.12 * tip); for (let k = 5; k >= 0; k--) { ctx.fillStyle = k ? '#4a2410' : '#b86e38'; ellipse(ctx, 0, k * r * 0.022, r, r); ctx.fill(); } ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ellipse(ctx, 0, r * 0.05, r + 1, r + 2); ctx.stroke();
    ctx.fillStyle = lg(ctx, r * 0.7, -r * 0.7, -r * 0.7, r * 0.7, [[0, '#f0a868'], [0.4, '#c0743c'], [1, '#6e3618']]); ellipse(ctx, 0, 0, r, r); ctx.fill(); ctx.strokeStyle = 'rgba(60,24,10,0.7)'; ctx.lineWidth = r * 0.03; ellipse(ctx, 0, 0, r * 0.88, r * 0.88); ctx.stroke(); ctx.save(); ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(60,24,10,0.65)'; ctx.lineWidth = r * 0.022; for (let k = 0; k < 52; k++) { const a = k / 52 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.90, Math.sin(a) * r * 0.90); ctx.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97); ctx.stroke(); }
    const H = () => { ctx.beginPath(); ctx.moveTo(-0.10 * r, 0.62 * r); ctx.bezierCurveTo(-0.02 * r, 0.40 * r, -0.06 * r, 0.32 * r, -0.16 * r, 0.24 * r); ctx.bezierCurveTo(-0.30 * r, 0.26 * r, -0.34 * r, 0.18 * r, -0.30 * r, 0.06 * r); ctx.lineTo(-0.40 * r, -0.02 * r); ctx.bezierCurveTo(-0.32 * r, -0.14 * r, -0.34 * r, -0.36 * r, -0.14 * r, -0.50 * r); ctx.bezierCurveTo(0.14 * r, -0.62 * r, 0.40 * r, -0.44 * r, 0.40 * r, -0.16 * r); ctx.bezierCurveTo(0.56 * r, -0.12 * r, 0.52 * r, 0.10 * r, 0.34 * r, 0.10 * r); ctx.bezierCurveTo(0.24 * r, 0.30 * r, 0.32 * r, 0.44 * r, 0.44 * r, 0.62 * r); ctx.closePath(); };
    ctx.save(); ctx.translate(-r * 0.03, r * 0.035); H(); ctx.fillStyle = 'rgba(70,28,12,0.75)'; ctx.fill(); ctx.restore(); H(); ctx.fillStyle = '#d08a50'; ctx.fill(); ctx.strokeStyle = 'rgba(80,34,14,0.6)'; ctx.lineWidth = r * 0.03; for (const [a, b, c, d, e, g] of [[-0.10, -0.46, 0.16, -0.40, 0.36, -0.18], [-0.20, -0.34, 0.06, -0.26, 0.34, -0.06], [0.02, 0.14, 0.12, 0.06, 0.12, -0.06]]) { ctx.beginPath(); ctx.moveTo(a * r, b * r); ctx.quadraticCurveTo(c * r, d * r, e * r, g * r); ctx.stroke(); } ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,214,160,${0.5 + 0.2 * Math.sin(t * 5 + i)})`; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.93, -1.2, -0.3); ctx.stroke(); ctx.restore();
}
