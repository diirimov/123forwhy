// ============================================================================
// THE POISONED CANDY · V2 · the two last shots: the story goes on where the hook only warned.
//   G1  bt22 – bt24   a woman's hand lays a striped sweet in the girl's palm (contact on the clap, bt23); her face opens
//   G2  bt24 – bt26   from the side, three-quarter: the sweet nears her lips; behind her the lamps go out one by one. No skull, no ending: the cut comes first
// ============================================================================
'use strict';
const ED = { g1: bt(22), put: bt(23), g2: bt(24), end: 15.0 };
const edF = o => hkF(o);
const EDSL = [['#2c4a40', '#4f7a68', '#0c1c18'], { cuff: ['#e8dcc4', '#fff6e4', '#a08e78'], w: 0.90 }];
let EDB = {};
function edBack(key, sx, sy, k, tone) {
    if (EDB[key]) return EDB[key]; const src = pcMarketPlate(), c = mkCanvas(1320, 2160), x = c.getContext('2d'); x.fillStyle = '#1c1220'; x.fillRect(0, 0, 1320, 2160);
    x.filter = 'blur(13px)'; x.drawImage(src, sx, sy, src.width / k, src.height * 0.62 / k * 1.0, -30, -30, 1380, 2220); x.filter = 'none'; x.fillStyle = tone; x.fillRect(0, 0, 1320, 2160); return EDB[key] = c;
}
const edBokeh = (ctx, x, y, r, a, c = '#ffb45a') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, x, y, r * 0.1, r, [[0, col(c, 0.46 * a)], [0.74, col(c, 0.34 * a)], [0.86, col(c, 0.46 * a)], [1, col(c, 0)]]); ellipse(ctx, x, y, r, r); ctx.fill(); ctx.fillStyle = rg(ctx, x, y, r, r * 4.5, [[0, col(c, 0.20 * a)], [1, col(c, 0)]]); ellipse(ctx, x, y, r * 4.5, r * 4.5); ctx.fill(); ctx.restore(); };
// a hand that holds a sweet of radius r at (cx, cy) between finger and thumb; open > 0: it has let go
function edPinch(cx, cy, r, s, base, open, t, armLen) {
    const k = hkGrip(base, 2 * r * 0.985 / s) - open, p = KH.mix(HKPOSE.wide, HKPOSE.shut, k), B = Object.assign({}, base, { p: KH.live(p, t, 0.02) }), g = KH.hand(Object.assign({ x: 0, y: 0, s }, B)), m = [(g.tip(0)[0] + g.tip(4)[0]) / 2, (g.tip(0)[1] + g.tip(4)[1]) / 2, (g.tip(0)[2] + g.tip(4)[2]) / 2];
    return { G: KH.hand(Object.assign({ x: cx - m[0], y: cy - m[1], s, arm: { len: armLen || 300, a: base.armA ?? base.a } }, B)), z: m[2] };
}
// ---------------------------------------------------------------- G1
function edHead1(t) {
    const q = pcKeys(t, [[ED.g1, { yaw: -0.20, pitch: 0.10, roll: 0.03, x: 0, y: 8, br: 0.4 }], [ED.put - 0.02, { yaw: -0.25, pitch: 0.17, roll: 0.055, x: -8, y: 14, br: 0.9 }, smoother],
        [ED.put + 0.24, { yaw: -0.15, pitch: 0.02, roll: -0.05, x: 6, y: -20, br: 1.5 }, smoother], [ED.g2 + 0.02, { yaw: -0.13, pitch: 0.05, roll: -0.075, x: 8, y: -12, br: 0.7 }, smoother]]);
    return Object.assign({}, q, { y: q.y + 2.5 * Math.sin(t * 6), roll: q.roll + 0.008 * Math.sin(t * 3.2) });
}
function edFace1(t) {
    return pcKeys(t, [[ED.g1, edF({ smile: 0.28, cheek: 0.2, lidU: 1.12, browOut: 0.55, browIn: 0.42, open: 0.10, pupil: 1.2 })], [ED.put - 0.05, edF({ smile: 0.26, cheek: 0.16, lidU: 1.20, browOut: 0.72, browIn: 0.58, open: 0.24, pupil: 1.3 }), smoother],
        [ED.put + 0.22, edF({ smile: 0.96, cheek: 0.95, lidU: 0.98, lidL: 0.46, browOut: 0.66, browIn: 0.44, open: 0.30, pupil: 1.35 }), smoother], [ED.g2, edF({ smile: 0.90, cheek: 0.90, lidU: 0.94, lidL: 0.46, browOut: 0.52, browIn: 0.34, open: 0.20, pupil: 1.35 }), smoother]]);
}
function edG1(ctx, t) {
    const v = t - ED.put, u = span(t, ED.g1, ED.g2), h = edHead1(t), sw = hkSway(t, edHead1), s = 1.72, r = pcCandyR(s, false) * 1.03, R = 0.62;
    const B = edBack('g1', 120, 620, 1.55, 'rgba(26,10,20,0.30)'); ctx.save(); ctx.translate(540, 900); const z = 1 + 0.035 * smooth(u); ctx.scale(z, z); ctx.translate(-540, -900);
    ctx.drawImage(B, -120 - 16 * u - h.x * 0.4, -110); for (const [x, y, q, a, f] of [[150, 330, 34, 0.9, 1], [930, 250, 26, 0.8, 2], [1010, 560, 40, 0.8, 3], [60, 640, 22, 0.6, 4], [800, 130, 18, 0.5, 5]]) edBokeh(ctx, x - 20 * u, y, q, a * (0.86 + 0.14 * fbm(t * 6, f)));
    // the sweet: down to the palm, a small settling roll there; the palm gives under it and rises again
    const give = v >= 0 ? 15 * Math.exp(-v / 0.10) * Math.sin(v * 24) : 0, lift = -46 * smoother(span(t, ED.put + 0.10, ED.g2)), palm = [352 + 14 * smooth(span(t, ED.put, ED.g2)), 1236 + give + lift + 5 * Math.sin(t * 4)], c0 = [262, 1000], dn = easeInOut(span(t, ED.g1 - 0.10, ED.put), 1.9);
    const at = v < 0 ? [lerp(c0[0], palm[0], dn), lerp(c0[1], palm[1], dn)] : palm, rot = 0.5 + 0.5 * dn + (v > 0 ? 0.35 * (1 - Math.exp(-v / 0.09)) : 0);
    const mouth = { x: 684 + h.x, y: 712 + h.y }, look = v < 0.20 ? [clamp((at[0] - mouth.x) / 420, -1, 1) - h.yaw * 0.6, clamp((at[1] - mouth.y) / 620, 0, 0.95)] : null, up = smoother(span(v, 0.12, 0.26));
    const f = Object.assign({}, edFace1(t), h, { sway: sw, wind: 0.3, blink: hkBlinkAt(t, ED.put + 0.10, 0.15), x: undefined, y: undefined }); const L0 = look || [clamp((at[0] - mouth.x) / 420, -1, 1) - h.yaw * 0.6, clamp((at[1] - mouth.y) / 620, 0, 0.95)]; f.lookX = lerp(L0[0], -0.42, up); f.lookY = lerp(L0[1], -0.34, up);     // from the sweet up to whoever gave it
    hkLit(ctx, x => pcGirlPortrait(x, mouth.x, mouth.y, s, f, PCLT.warm, t, { bx: 684 + h.x * 0.45, by: 712 + h.y * 0.35 + 6, yaw: h.yaw * 0.7, br: h.br, lean: h.roll * 40 }), 0, 0, 0);
    // her palm, open, then closing round it
    const cl = smoother(span(t, ED.put + 0.05, ED.g2 - 0.06)), pose = KH.live(KH.mix(KH.P.cup, { f: [[-0.06, 0.52, 0.72, 0.40], [0, 0.60, 0.80, 0.44], [0.05, 0.66, 0.84, 0.46], [0.12, 0.70, 0.84, 0.46]], th: [0.86, 0.42, 0.80, 0.30, 0.30] }, 0.10 + 0.72 * cl), t, 0.03);
    const Gk = KH.pinF({ s, a: -2.28 - 0.05 * cl, roll: -2.42 + 0.10 * cl, pitch: 0.30, h: -1, K: 'k', p: pose, arm: { len: 760, a: -2.12 } }, () => [76, 2, -30], palm);
    const wz = 1e4, sweet = { z: v < 0 ? wz : Gk.at([76, 2, -34])[2] + 6, draw: q => pcCandy(q, at[0], at[1] - 4, r, { rot, tx: 0.10, ty: lerp(0.12, -0.34, smooth(span(t, ED.put - 0.06, ED.put + 0.1))), lit: -0.6, refl: -0.3 + 0.8 * dn }) };
    KH.ks(ctx); KH.draw(ctx, [{ G: Gk, S: SKD.eliza, ink: 2.7 }, ...(v < 0 ? [] : [sweet])]); KH.sleeve(ctx, Gk, ...HKSL);
    if (v >= 0) { ctx.fillStyle = 'rgba(0,0,0,0)'; } else { const near = smooth(1 - (palm[1] - at[1]) / 220); ctx.save(); ctx.globalAlpha = 0.34 * near; ctx.filter = 'blur(9px)'; ctx.fillStyle = '#3a1018'; ellipse(ctx, palm[0] + 6, palm[1] + 8, r * 0.86, r * 0.5, -0.4); ctx.fill(); ctx.restore(); }
    // the woman's hand from above
    const go = easeInOut(span(t, ED.put + 0.03, ED.g2 + 0.10), 2.0), wx = v < 0 ? at : [palm[0] - 210 * go, palm[1] - 420 * go - 10 * smooth(v / 0.05)], open = 0.55 * smooth(span(v, -0.015, 0.10)), base = { a: 1.16 - 0.08 * dn + 0.06 * go, roll: -1.36, pitch: -0.10, h: -1, K: 'f' }, sA = r / pcCandyR(1, true);
    const W1 = edPinch(wx[0], wx[1], r, sA, base, open, t, 620); KH.draw(ctx, [{ G: W1.G, S: SKD.mtcust || SKD.eliza, ink: 2.7 }, ...(v < 0 ? [{ z: W1.z, draw: sweet.draw }] : [])]); KH.sleeve(ctx, W1.G, ...EDSL);
    ctx.restore(); void R;
}
// ---------------------------------------------------------------- G2
function edHead2(t) {
    const q = pcKeys(t, [[ED.g2 - 0.05, { yaw: 0.40, pitch: 0.03, roll: -0.02, x: -14, y: 6, br: 0.3 }], [ED.end + 0.05, { yaw: 0.45, pitch: 0.11, roll: 0.045, x: 16, y: 16, br: 1.0 }, smoother]]); return Object.assign({}, q, { y: q.y + 2 * Math.sin(t * 5.2) });
}
function edG2(ctx, t) {
    const u = span(t, ED.g2, ED.end), k = 0.62 * smoother(span(t, ED.g2 + 0.22, ED.end)), h = edHead2(t), s = 2.55, z = 1 + 0.075 * smooth(u), sw = hkSway(t, edHead2), hx = 430 + h.x, hy = 700 + h.y, r = pcCandyR(s, false) * 1.03;
    const cam = x => { x.translate(620, 980); x.scale(z, z); x.translate(-620, -980); }; ctx.save(); cam(ctx);
    const B = edBack('g2', 420, 560, 1.9, 'rgba(18,8,24,0.34)'); ctx.drawImage(B, -130 + 34 * u, -120);
    // the lamps behind her go out, the nearest last
    const lamps = [[980, 300, 44, 0.42, 1], [820, 210, 28, 0.20, 2], [1030, 620, 34, 0.62, 3], [90, 260, 30, 0.30, 4], [905, 470, 20, 0.10, 5]]; for (const [x, y, q, off, f] of lamps) { const d = clamp((t - ED.g2 - off) / 0.10), a = (1 - smooth(d)) * (0.85 + 0.15 * fbm(t * 8, f)) * (d > 0 && d < 1 ? 0.6 + 0.5 * Math.sin(t * 90) ** 2 : 1); edBokeh(ctx, x + 40 * u, y, q, a); if (d > 0.4) { ctx.save(); ctx.globalAlpha = 0.16 * (1 - smooth((t - ED.g2 - off - 0.1) / 0.6)); ctx.fillStyle = '#b8c4e8'; ellipse(ctx, x + 40 * u + 6 * Math.sin(t * 5), y - 40 - 90 * (t - ED.g2 - off), 10 + 26 * (t - ED.g2 - off), 34); ctx.filter = 'blur(12px)'; ctx.fill(); ctx.restore(); } }
    ctx.fillStyle = `rgba(6,10,36,${0.62 * k})`; ctx.fillRect(-200, -200, W + 400, H + 400);
    const f = pcKeys(t, [[ED.g2, edF({ smile: 0.62, cheek: 0.55, lidL: 0.26, lidU: 0.96, browOut: 0.42, browIn: 0.30, open: 0.10, pupil: 1.25 })], [ED.g2 + 0.46, edF({ smile: 0.34, cheek: 0.34, lidL: 0.20, lidU: 0.84, browOut: 0.40, browIn: 0.34, open: 0.18, pupil: 1.35 }), smoother], [ED.end, edF({ smile: 0.10, cheek: 0.18, lidL: 0.12, lidU: 0.74, browOut: 0.34, browIn: 0.34, open: 0.34, pupil: 1.5 }), smoother]]);
    ctx.restore(); let lip = [hx + 150, hy + 300], Lt = mixP(PCLT.warm, PCLT.cold, k * 0.9);
    const draw = x => { cam(x); const M0 = x.getTransform().inverse(); pcGirlPortrait(x, hx, hy, s, Object.assign({}, f, h, { sway: sw, wind: 0.3, blink: hkBlinkAt(t, ED.g2 + 0.30, 0.16), lookX: lerp(0.26, 0.02, smooth(u * 1.6)), lookY: lerp(0.55, 0.78, smooth(u * 1.4)), x: undefined, y: undefined }), Lt, t, { bx: 430 + h.x * 0.45, by: 700 + h.y * 0.35 + 6, yaw: h.yaw * 0.7, br: h.br, lean: h.roll * 40,
        over: (g, C) => { const p = gzP(C, 0, 112), m = g.getTransform(), P = M0.transformPoint(m.transformPoint(new DOMPoint(p[0], p[1]))); lip = [P.x, P.y]; const q = gzP(C, -140, 58); g.fillStyle = rg(g, q[0], q[1], 6, 46, [[0, 'rgba(52,20,14,0.92)'], [0.6, 'rgba(60,24,18,0.55)'], [1, 'rgba(60,24,18,0)']]); g.fillRect(q[0] - 60, q[1] - 60, 120, 120); } }); };
    hkLit(ctx, draw, k, hx + 120, hy + 40);
    // the sweet travels to her lips and is not there yet when the picture cuts
    const go = easeInOut(span(t, ED.g2 - 0.30, ED.end + 0.10), 1.5), far = [lip[0] + 300, lip[1] + 420], near = [lip[0] + r * 0.50, lip[1] + r * 1.26], c = [lerp(far[0], near[0], go) + 3 * fbm(t * 2, 3), lerp(far[1], near[1], go) + 10 * Math.sin(Math.PI * go) + 3 * fbm(t * 2.2, 5)];
    const base = { a: -2.50 + 0.36 * go, roll: -1.30 + 0.14 * go, pitch: 0, h: -1, K: 'k' }, P = edPinch(c[0], c[1], r, s, base, 0, t, 420), co = { rot: 1.0 + 0.7 * go, tx: 0.36 - 0.10 * go, ty: 0.06, lit: -0.6, refl: 0.6 - 1.2 * go, cold: k };
    hkLit(ctx, x => { cam(x); KH.ks(x); KH.draw(x, [{ G: P.G, S: SKD.eliza, ink: 2.9 }, { z: P.z, draw: q => { pcCandy(q, c[0], c[1], r, co); q.save(); ellipse(q, c[0], c[1], r, r); q.clip(); for (const i of [0, 4]) { const e = P.G.tip(i), w = 17 * s; q.fillStyle = rg(q, e[0], e[1], w * 0.5, w * 1.75, [[0, 'rgba(34,8,14,0.6)'], [0.5, 'rgba(34,8,14,0.22)'], [1, 'rgba(34,8,14,0)']]); q.fillRect(e[0] - w * 2, e[1] - w * 2, w * 4, w * 4); } q.restore(); } }]); KH.sleeve(x, P.G, ...HKSL); }, k, c[0], c[1]);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, `rgba(4,4,20,${0.72 * k})`], [0.55, `rgba(4,4,20,${0.10 * k})`], [1, 'rgba(4,4,20,0)']]); ctx.fillRect(0, 0, W, H);
}
function endInit() {
    sh(ED.g1, ED.g2, (ctx, t) => edG1(ctx, t), { grade: 'warm', vig: 0.55 }); sh(ED.g2, ED.end + 0.1, (ctx, t) => edG2(ctx, t), { grade: 'warm', vig: 0.62 });
}
