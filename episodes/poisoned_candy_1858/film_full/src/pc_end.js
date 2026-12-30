// ============================================================================
// THE POISONED CANDY · V2 · the two last shots: the story goes on where the hook only warned.
//   G1  bt22 – bt24   a woman's hand lays a striped sweet in the girl's palm (contact on the clap, bt23); her face opens
//   G2  bt24 – bt26   from the side, three-quarter: the sweet nears her lips; behind her the lamps go out one by one. No skull, no ending: the cut comes first
// ============================================================================
'use strict';
const ED = { g1: bt(22), put: bt(23), g2: bt(24), end: 15.0 };
const edF = o => hkF(o);
const EDSL = [['#4f6e47', '#7d9a68', '#223820'], { cuff: ['#e8dcc4', '#fff6e4', '#a08e78'], w: 0.90 }];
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
// the customer's red knitted mitten in any view of the hand: the hand painted once more in wool, kept from the wrist to the knuckles, thumb and fingers bare
function edMitt(ctx, G) {
    const c = pooled('edmitt', W, H), x = c.getContext('2d'), m = ctx.getTransform(), k = G.at([92, 0, 0]), a = G.o.a, s = G.s, P = (d, n) => [k[0] + Math.cos(a) * d * s - Math.sin(a) * n * s, k[1] + Math.sin(a) * d * s + Math.cos(a) * n * s];
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(m); KH.ks(x); KH.draw(x, [{ G, S: { light: '#a34a56', base: '#7c2836', dark: '#34091a', blush: '#7c2836' }, ink: 2.7, cast: 0 }]);
    { const q = [G.jt(0, 0), G.jt(0, 1), G.jt(4, 2), G.jt(4, 1), G.jt(4, 0), G.palm(36, 0, 0)]; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = '#6e2230'; x.fill(); }      // the wool is stretched between thumb and palm: no hole in it
    x.globalCompositeOperation = 'source-atop'; x.lineCap = 'round'; for (let i = -9; i <= 9; i++) for (let j = 0; j < 26; j++) { const d = -4 - j * 7.4, n = i * 9.5, p = P(d, n - 3.6), q = P(d + 5, n), r = P(d, n + 3.6); x.strokeStyle = 'rgba(226,130,138,0.34)'; x.lineWidth = 1.5 * s; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.lineTo(...r); x.stroke(); }
    const edge = (o, g) => { g.beginPath(); g.moveTo(...P(o - 12, -150)); g.bezierCurveTo(...P(o + 9, -40), ...P(o + 9, 40), ...P(o - 12, 150)); }; edge(-4, x); x.strokeStyle = '#a8545e'; x.lineWidth = 9 * s; x.stroke(); edge(0, x); x.strokeStyle = 'rgba(30,4,12,0.9)'; x.lineWidth = 2.6; x.stroke();
    x.globalCompositeOperation = 'destination-in'; edge(1, x); x.lineTo(...P(-700, 150)); x.lineTo(...P(-700, -150)); x.closePath(); x.fillStyle = '#000'; x.fill(); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
}
function edLaceSleeve(ctx, q, a, s) {
    const c = EDSL[0], C = []; for (let i = 0; i <= 46; i++) { const d = lerp(24 * s, 960, i / 46); C.push([...q(d), lerp(33 * s, 122, smooth(i / 30)) + 3 * Math.sin(i * 1.3) * smooth(i / 8)]); }
    seTube(ctx, C, c, { key: 'edSl', lt: [-0.6, -0.72], folds: x => { x.lineCap = 'round'; const n = [-Math.sin(a), Math.cos(a)], P = (d, k) => { const p = q(d); return [p[0] + n[0] * k, p[1] + n[1] * k]; }; for (const [d0, k0, d1, k1, w] of [[120, -62, 210, 26, 7], [180, 70, 300, -10, 6], [300, -88, 420, 30, 8], [420, 96, 560, -6, 7], [90, 50, 150, 6, 5]]) { x.strokeStyle = col(c[2], 0.40); x.lineWidth = w; x.beginPath(); x.moveTo(...P(d0, k0)); x.quadraticCurveTo(...P((d0 + d1) / 2 - 18, (k0 + k1) / 2), ...P(d1, k1)); x.stroke(); } } });
    const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], b = q(0), rw = 31 * s, at = (k, d) => [b[0] + n[0] * k + u[0] * d, b[1] + n[1] * k + u[1] * d], N = 7; ctx.beginPath(); ctx.moveTo(...at(rw, -34 * s)); ctx.lineTo(...at(rw + 4 * s, -4 * s)); for (let i = 1; i <= N; i++) { const k0 = lerp(rw + 4 * s, -rw - 4 * s, (i - 0.5) / N), k1 = lerp(rw + 4 * s, -rw - 4 * s, i / N); ctx.quadraticCurveTo(...at(k0, 9 * s), ...at(k1, -4 * s)); } ctx.lineTo(...at(-rw, -34 * s)); ctx.quadraticCurveTo(...at(0, -24 * s), ...at(rw, -34 * s)); ctx.closePath(); ctx.fillStyle = lg(ctx, ...at(rw, 0), ...at(-rw, 0), [[0, '#fbf3e2'], [1, '#c4b49c']]); ctx.fill(); ink(ctx, 3);
    ctx.fillStyle = 'rgba(120,92,84,0.55)'; for (let i = 0; i < 9; i++) { const p = at(lerp(rw, -rw, i / 8), -9 * s); ellipse(ctx, p[0], p[1], 1.9 * s, 1.9 * s); ctx.fill(); }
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
    const mouth = { x: 684 + h.x, y: 712 + h.y }, up = smoother(span(v, 0.16, 0.30));
    const f = Object.assign({}, edFace1(t), h, { sway: sw, wind: 0.3, blink: hkBlinkAt(t, ED.put + 0.10, 0.15), x: undefined, y: undefined }); const L0 = hkGaze(at, mouth.x, mouth.y, s, h); f.lidU -= 0.12 * smooth((L0[1] - 0.35) / 0.6) * (1 - up); f.lookX = lerp(L0[0], -0.42, up); f.lookY = lerp(L0[1], -0.34, up);     // from the sweet up to whoever gave it
    hkLit(ctx, x => pcGirlPortrait(x, mouth.x, mouth.y, s, f, PCLT.warm, t, { bx: 684 + h.x * 0.45, by: 712 + h.y * 0.35 + 6, yaw: h.yaw * 0.7, br: h.br, lean: h.roll * 40 }), 0, 0, 0);
    // her palm, open, then closing round it
    const cl = smoother(span(t, ED.put + 0.05, ED.g2 - 0.06)), pose = KH.live(KH.mix(KH.P.cup, { f: [[-0.06, 0.52, 0.72, 0.40], [0, 0.60, 0.80, 0.44], [0.05, 0.66, 0.84, 0.46], [0.12, 0.70, 0.84, 0.46]], th: [0.86, 0.42, 0.80, 0.30, 0.30] }, 0.10 + 0.72 * cl), t, 0.03);
    const Gk = KH.pinF({ s, a: -2.28 - 0.05 * cl, roll: -2.42 + 0.10 * cl, pitch: 0.30, h: -1, K: 'k', p: pose, arm: { len: 760, a: -2.12 } }, () => [101, 3, -30], palm);
    const wz = 1e4, sweet = { z: v < 0 ? wz : Gk.at([101, 3, -34])[2] + 6, draw: q => pcCandy(q, at[0], at[1] - 4, r, { rot, tx: 0.10, ty: lerp(0.12, -0.34, smooth(span(t, ED.put - 0.06, ED.put + 0.1))), lit: -0.6, refl: -0.3 + 0.8 * dn }) };
    KH.ks(ctx); KH.draw(ctx, [{ G: Gk, S: SKD.eliza, ink: 2.7 }, ...(v < 0 ? [] : [sweet])]); KH.sleeve(ctx, Gk, ...HKSL);
    if (v >= 0) { ctx.fillStyle = 'rgba(0,0,0,0)'; } else { const near = smooth(1 - (palm[1] - at[1]) / 220); ctx.save(); ctx.globalAlpha = 0.34 * near; ctx.filter = 'blur(9px)'; ctx.fillStyle = '#3a1018'; ellipse(ctx, palm[0] + 6, palm[1] + 8, r * 0.86, r * 0.5, -0.4); ctx.fill(); ctx.restore(); }
    // the woman's hand from above
    const go = easeInOut(span(t, ED.put + 0.03, ED.g2 + 0.10), 2.0), wx = v < 0 ? at : [palm[0] - 210 * go, palm[1] - 420 * go - 10 * smooth(v / 0.05)], open = 0.55 * smooth(span(v, -0.015, 0.10)), base = { a: 1.16 - 0.08 * dn + 0.06 * go, roll: -1.36, pitch: -0.10, h: -1, K: 'f' }, sA = r / pcCandyR(1, true);
    const W1 = edPinch(wx[0], wx[1], r, sA, base, open, t, 620); KH.draw(ctx, [{ G: W1.G, S: SKD.mtcust || SKD.eliza, ink: 2.7}, ...(v < 0 ? [{ z: W1.z, draw: sweet.draw }] : [])]); { const w = W1.G.wrist, a = W1.G.o.arm.a, q = d => [w[0] - Math.cos(a) * d, w[1] - Math.sin(a) * d]; void w; edMitt(ctx, W1.G); edLaceSleeve(ctx, q, a, sA); }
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
    const goE = easeInOut(span(t + 0.05, ED.g2 - 0.30, ED.end + 0.10), 1.5), gz = hkGaze([lerp(lip[0] + 300, lip[0] + r * 0.50, goE), lerp(lip[1] + 420, lip[1] + r * 1.26, goE)], hx + 40, hy, s, h);
    const draw = x => { cam(x); const M0 = x.getTransform().inverse(); pcGirlPortrait(x, hx, hy, s, Object.assign({}, f, h, { sway: sw, wind: 0.3, blink: hkBlinkAt(t, ED.g2 + 0.30, 0.16), lookX: gz[0] + gzSacc(t, 44, 0.04)[0], lookY: gz[1] + gzSacc(t, 44, 0.04)[1], x: undefined, y: undefined }), Lt, t, { bx: 430 + h.x * 0.45, by: 700 + h.y * 0.35 + 6, yaw: h.yaw * 0.7, br: h.br, lean: h.roll * 40,
        over: (g, C) => { const p = gzP(C, 0, 112), m = g.getTransform(), P = M0.transformPoint(m.transformPoint(new DOMPoint(p[0], p[1]))); lip = [P.x, P.y]; } }); };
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
