// ============================================================================
// THE POISONED CANDY · THE HOOK (0 – 3.9706 s), the spiral into the market, and the return to her (14.1176 – 15 s).
// The narrator: "In 1858 (0.22), eating (1.57) just one of these candies (2.66) could (3.18) kill (3.38) you (3.70)."
// Silence 3.93 – 3.97, the drop 3.9706. She is acted by functions of time: the candy leads, the eyes lead the head,
// the head leads the shoulders, the ringlets come last.
// ============================================================================
'use strict';
const HK = { s: 2.35, x: 540, y: 705, r: 108 };
const HKT = { could: 3.175, kill: 3.375, you: 3.695, hush: 3.93 };
// ---------------------------------------------------------------- the candy's road (screen px). She plays with it, lifts it, and stops it a finger from her lips
const HKPATH = [[0.00, [724, 1118]], [0.44, [702, 1078]], [0.90, [762, 1052]], [1.34, [812, 1004]], [1.64, [806, 1012]], [2.08, [704, 1076]], [2.44, [680, 1142]], [3.09, [614, 1150]], [3.20, [610, 1152]]];
function hkCandyPos(t) {
    const p = pcKeys(t, HKPATH.map(([a, v]) => [a, v, smoother]));
    const live = t < HKT.could ? 1 : 0;                                  // the fingers never hold anything perfectly still, until she is frozen
    return [p[0] + live * 4 * fbm(t * 1.9, 3), p[1] + live * 4 * fbm(t * 2.3, 7)];
}
// ---------------------------------------------------------------- her head: follows the candy a little late; a tilt, an inhale, a dip toward the sweet
function hkHead(t) {
    const q = pcKeys(t, [[0.0, { yaw: 0.08, pitch: 0.13, roll: 0.045, x: 0, y: 6, br: 0 }],
        [0.44, { yaw: 0.07, pitch: 0.10, roll: 0.03, x: 0, y: -4, br: 0.3 }, smoother],
        [1.06, { yaw: 0.12, pitch: 0.05, roll: 0.05, x: 5, y: 0, br: 0.1 }, smoother],
        [1.54, { yaw: 0.20, pitch: 0.04, roll: 0.085, x: 12, y: 2, br: 0.1 }, smoother],
        [2.22, { yaw: 0.01, pitch: 0.01, roll: -0.055, x: -8, y: -12, br: 1.0 }, smoother],
        [2.70, { yaw: 0.04, pitch: 0.09, roll: -0.05, x: -4, y: -2, br: 0.6 }, smoother],
        [3.10, { yaw: 0.03, pitch: 0.12, roll: -0.025, x: 0, y: 6, br: 0.4 }, smoother],
        [3.40, { yaw: 0.0, pitch: 0.02, roll: 0.0, x: 0, y: -8, br: 0.9 }, easeOut]]);
    const tr = t > HKT.could && t < HKT.hush ? span(t, HKT.could, HKT.kill) : 0, live = 1 - smooth(span(t, HKT.could, HKT.kill));      // breathing and the little bob of a pleased child, until she freezes
    return Object.assign({}, q, { x: q.x * 1.5 + live * 4 * Math.sin(t * 3.1 + 0.5) + tr * 1.6 * fbm(t * 23, 11), y: q.y * 1.3 + live * 7 * Math.sin(t * 6.4) * (0.5 + 0.5 * smooth(span(t, 0.44, 0.8))) + tr * 1.2 * fbm(t * 27, 5), roll: q.roll * 1.55 + live * 0.018 * Math.sin(t * 2.7), yaw: q.yaw * 1.15, br: q.br + live * 0.35 * Math.sin(t * 3.4) });
}
const hkBlinkAt = (t, t0, d = 0.17) => { const u = t - t0; return u < 0 || u > d ? 0 : u < d * 0.3 ? smooth(u / (d * 0.3)) : u < d * 0.45 ? 1 : 1 - smooth((u - d * 0.45) / (d * 0.55)); };
// ---------------------------------------------------------------- her face
function hkFace(t) {
    const F = (o) => Object.assign({ smile: 0, cheek: 0, open: 0, lidU: 1, lidL: 0, browIn: 0, browOut: 0, browPinch: 0, pupil: 1.05, sad: 0, press: 0, wet: 0, tremble: 0 }, o);
    const f = pcKeys(t, [
        [0.00, F({ smile: 0.20, lidU: 1.10, browOut: 0.25, browIn: 0.12, open: 0.02 })],
        [0.40, F({ smile: 0.22, lidU: 1.10, browOut: 0.28, browIn: 0.14, open: 0.02 })],
        [0.66, F({ smile: 0.62, cheek: 0.55, lidL: 0.28, lidU: 1.02, browOut: 0.45, browIn: 0.2, pupil: 1.18, open: 0.03 }), easeOut],
        [1.45, F({ smile: 0.56, cheek: 0.45, lidL: 0.18, lidU: 1.12, browOut: 0.35, browIn: 0.22, pupil: 1.2, open: 0.05 })],
        [2.24, F({ smile: 0.74, cheek: 0.65, lidL: 0.34, lidU: 1.06, browOut: 0.62, browIn: 0.34, pupil: 1.24, open: 0.05 }), easeOut],
        [2.75, F({ smile: 0.48, cheek: 0.42, lidL: 0.36, lidU: 0.74, browOut: 0.42, browIn: 0.3, open: 0.12, pupil: 1.2 }), smoother],
        [3.14, F({ smile: 0.36, cheek: 0.34, lidL: 0.34, lidU: 0.62, browOut: 0.40, browIn: 0.3, open: 0.30, pupil: 1.2 }), smoother],
        [3.19, F({ smile: 0.34, cheek: 0.32, lidL: 0.3, lidU: 0.66, browOut: 0.4, browIn: 0.3, open: 0.30, pupil: 1.2 })],
        [3.36, F({ smile: -0.14, cheek: 0.0, lidL: 0.0, lidU: 1.26, browIn: 0.55, browPinch: 0.25, open: 0.30, pupil: 1.55, sad: 0.15 }), easeOut],
        [3.56, F({ smile: -0.26, lidU: 1.38, browIn: 0.92, browPinch: 0.6, open: 0.26, pupil: 1.92, sad: 0.35, wet: 0.5, tremble: 0.7 }), easeOut],
        [3.93, F({ smile: -0.28, lidU: 1.40, browIn: 0.95, browPinch: 0.62, open: 0.25, pupil: 1.96, sad: 0.38, wet: 0.8, tremble: 0.5 })]]);
    // eyes on the candy (they lead it by a moment); at "could" they leave it and find the camera
    const c = hkCandyPos(t + 0.07), h = hkHead(t), ex = HK.x + h.x, ey = HK.y + h.y;
    const toCam = smoother(span(t, 3.17, 3.34));
    const lx = lerp(clamp((c[0] - ex) / 380, -0.75, 0.75), 0, toCam) - h.yaw * 0.6, ly = lerp(clamp((c[1] - ey) / 500, -0.2, 0.9), 0.04, toCam);
    const sc = gzSacc(t, 31, t < 3.3 ? 0.035 : 0.015);
    const blink = Math.max(hkBlinkAt(t, 0.50), hkBlinkAt(t, 1.93, 0.19));
    return Object.assign({}, f, h, { lookX: lx + sc[0], lookY: ly + sc[1], blink, x: undefined, y: undefined });
}
// secondary motion of the ringlets and ribbon: how far the head has come from where it was a moment ago
function hkSway(t, fn = hkHead) {
    const a = fn(t - 0.13), b = fn(t), c = fn(t - 0.30);
    const air = t < HKT.could || t > PCD ? 7 * Math.sin(t * 2.3) + 4 * fbm(t * 1.4, 21) : 1.5 * fbm(t * 5, 22);      // an evening breeze in the curls; the air stops with her
    return [(a.x - b.x) * 3.2 + (a.roll - b.roll) * 420 + (a.yaw - b.yaw) * 130 - (c.roll - b.roll) * 120 + air, (a.y - b.y) * 2.6];
}
// ---------------------------------------------------------------- her right hand holding the sweet: thumb in front, forefinger behind
const HKPOSE = { a: { f: [[-0.04, 0.30, 0.55, 0.38], [0.00, 0.80, 1.05, 0.55], [0.06, 1.00, 1.15, 0.60], [0.14, 1.10, 1.10, 0.55]], th: [0.62, 0.62, 0.42, 0.16, 0.30] },
    b: { f: [[-0.02, 0.38, 0.62, 0.44], [0.02, 0.68, 0.92, 0.46], [0.08, 0.86, 1.02, 0.50], [0.20, 0.92, 0.98, 0.44]], th: [0.64, 0.66, 0.38, 0.20, 0.34] } };
function hkHandAt(cx, cy, r, t, o = {}) {
    const k = 0.5 + 0.5 * Math.sin(t * 5.4 + 1) * (t < HKT.could ? 1 : 0) + (t >= HKT.could ? -0.5 + 0.5 : 0);
    const pose = KH.live(KH.mix(HKPOSE.a, HKPOSE.b, clamp(o.mix ?? k)), t, t < HKT.could ? 0.035 : 0.006);
    const base = { a: o.a ?? -2.22, roll: o.roll ?? -1.22, h: -1, K: 'k', p: pose }, G1 = KH.hand(Object.assign({ x: 0, y: 0, s: 1 }, base, { p: HKPOSE.a }));
    const g1 = Math.hypot(G1.tip(0)[0] - G1.tip(4)[0], G1.tip(0)[1] - G1.tip(4)[1]), s = (2 * r * 1.0) / g1, G2 = KH.hand(Object.assign({ x: 0, y: 0, s }, base));
    const m = [(G2.tip(0)[0] + G2.tip(4)[0]) / 2, (G2.tip(0)[1] + G2.tip(4)[1]) / 2, (G2.tip(0)[2] + G2.tip(4)[2]) / 2];
    return { G: KH.hand(Object.assign({ x: cx - m[0], y: cy - m[1], s, arm: { len: 340, a: base.a } }, base)), z: m[2] };
}
function hkHandDraw(ctx, t, cx, cy, r, candyO, o = {}) {
    const { G, z } = hkHandAt(cx, cy, r, t, o);
    KH.ks(ctx);
    // the forearm in its sleeve first, the hand over it
    KH.draw(ctx, [{ G, S: SKD.eliza, ink: 3.0 }, { z, draw: c => pcCandy(c, cx, cy, r, candyO) }]);
    KH.sleeve(ctx, G, ['#6e1c2a', '#a8404c', '#26070f'], { cuff: ['#efe6d2', '#fffaee', '#a89a8a'], w: 1.02 });
}
// ---------------------------------------------------------------- the skull that shows through her for a moment: on the same axes as her own face
function hkSkullDraw(x, C, e) {
    const P = (px, py, z) => gzP(C, px, py, z).slice(0, 2), L = a => a.map(q => P(q[0], q[1])), path = (a, k = 0.5) => gzPath(x, L(a), true, k), mir = a => a.concat(a.slice().reverse().map(([u, v]) => [-u, v]));
    const bone = ['#e2e0d2', '#a9abb4', '#565a72'];
    // the cranium and the upper face
    const cr = mir([[0, -226], [62, -218], [108, -188], [134, -132], [138, -74], [126, -30], [122, -6], [134, 16], [134, 40], [112, 54], [86, 56], [72, 76], [62, 104], [50, 116], [26, 122]]);
    path(cr, 0.45); x.fillStyle = lg(x, -130, -200, 120, 130, [[0, bone[0]], [0.45, bone[1]], [1, bone[2]]]); x.fill(); x.strokeStyle = 'rgba(10,12,30,0.85)'; x.lineWidth = 3; x.stroke();
    x.save(); path(cr, 0.45); x.clip();
    for (const s of [-1, 1]) { x.fillStyle = rg(x, ...P(s * 128, -58), 4, 62, [[0, 'rgba(16,18,44,0.75)'], [1, 'rgba(16,18,44,0)']]); x.fillRect(-260, -200, 520, 260); x.fillStyle = rg(x, ...P(s * 96, 84), 4, 46, [[0, 'rgba(12,12,34,0.8)'], [1, 'rgba(12,12,34,0)']]); x.fillRect(-260, 30, 520, 120); }
    // sutures
    x.strokeStyle = 'rgba(40,40,70,0.55)'; x.lineWidth = 1.7; x.beginPath(); const Z = []; for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; Z.push(P(u * 122, -158 - 34 * (1 - u * u) + (i % 2 ? 4.5 : -3) * (0.6 + 0.4 * hash(i)))); } Z.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
    x.beginPath(); for (let i = 0; i <= 8; i++) { const p = P((i % 2 ? 3 : -3), -226 + i * 7.5); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
    // the round of the forehead, the cheekbones, the turning side planes
    x.fillStyle = rg(x, ...P(-30, -150), 6, 120, [[0, 'rgba(255,252,240,0.55)'], [1, 'rgba(255,252,240,0)']]); x.fillRect(-300, -300, 600, 400);
    for (const s of [-1, 1]) { x.fillStyle = rg(x, ...P(s * 92, 40), 3, 40, [[0, 'rgba(255,250,236,0.55)'], [1, 'rgba(255,250,236,0)']]); x.fillRect(-300, -20, 600, 140);
        x.fillStyle = lg(x, P(s * 80, 0)[0], 0, P(s * 144, 0)[0], 0, [[0, 'rgba(14,16,40,0)'], [1, 'rgba(14,16,40,0.6)']]); x.fillRect(Math.min(P(s * 80, 0)[0], P(s * 150, 0)[0]), -240, Math.abs(P(s * 150, 0)[0] - P(s * 80, 0)[0]), 380); }
    x.fillStyle = 'rgba(40,40,66,0.30)'; const rb = rngFrom(12); for (let i = 0; i < 90; i++) { const p = P((rb() - 0.5) * 240, -215 + rb() * 300); ellipse(x, p[0], p[1], 0.8 + rb() * 1.8, 0.8 + rb() * 1.4); x.fill(); }
    // the brow ridges catch the light
    x.fillStyle = 'rgba(246,244,232,0.55)'; for (const s of [-1, 1]) gzRib(x, L([[s * 16, -34], [s * 64, -48], [s * 116, -30]]), 1, 9, 1);
    x.restore();
    // the orbits: deep, not flat
    for (const s of [-1, 1]) {
        const orb = [[s * 25, -14], [s * 45, -29], [s * 80, -30], [s * 108, -17], [s * 113, 8], [s * 99, 33], [s * 69, 41], [s * 40, 30], [s * 26, 10]];
        path(orb, 0.55); x.fillStyle = rg(x, ...P(s * 60, -4), 6, 60, [[0, '#02030a'], [0.7, '#0a0c1e'], [1, '#262a46']]); x.fill(); x.strokeStyle = 'rgba(6,6,20,0.95)'; x.lineWidth = 3.4; x.stroke();
        x.fillStyle = 'rgba(238,236,224,0.75)'; gzRib(x, L([[s * 34, 30], [s * 68, 45], [s * 101, 36], [s * 115, 12]]), 1, 6, 1);
        x.fillStyle = 'rgba(8,8,24,0.8)'; gzRib(x, L([[s * 44, -10], [s * 58, 2], [s * 62, 22]]), 1, 4.5, 1);
    }
    // the nose bones and the pear-shaped opening
    x.fillStyle = 'rgba(244,242,230,0.36)'; gzRib(x, L([[-3, -14], [-4, 10], [-9, 28]]), 1, 6, 1); x.fillStyle = 'rgba(14,16,40,0.45)'; gzRib(x, L([[7, -16], [9, 8], [15, 30]]), 1, 7, 1);
    path([[0, 30], [10, 40], [23, 66], [18, 79], [6, 74], [0, 80], [-6, 74], [-18, 79], [-23, 66], [-10, 40]], 0.5); x.fillStyle = '#070818'; x.fill(); x.strokeStyle = 'rgba(10,10,30,0.9)'; x.lineWidth = 2.4; x.stroke();
    x.strokeStyle = 'rgba(150,150,172,0.6)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(...P(0, 40)); x.lineTo(...P(1, 74)); x.stroke();
    x.fillStyle = 'rgba(20,20,46,0.8)'; for (const s of [-1, 1]) { const p = P(s * 56, 56); ellipse(x, p[0], p[1], 4.5, 3.5); x.fill(); }
    // the lower jaw, open as hers is
    const d = 24 * clamp(e.open || 0, 0, 1);
    path([[-122, 34], [-96, 52], [-70, 84], [-58, 112], [-54, 150 + d], [0, 160 + d], [54, 150 + d], [58, 112], [70, 84], [96, 52], [122, 34], [112, 116 + d], [58, 168 + d], [0, 186 + d], [-58, 168 + d], [-112, 116 + d]], 0.4); x.fillStyle = 'rgba(14,14,36,0.88)'; x.fill();
    const md = mir([[0, 184 + d], [30, 180 + d], [58, 166 + d], [86, 142 + d * 0.8], [108, 116 + d * 0.6], [122, 70], [126, 38], [110, 38], [100, 68], [86, 96 + d * 0.6], [62, 112 + d], [54, 134 + d], [30, 141 + d]]);
    path(md, 0.4); x.fillStyle = lg(x, -110, 80, 110, 190, [[0, bone[0]], [0.5, bone[1]], [1, bone[2]]]); x.fill(); x.strokeStyle = 'rgba(10,12,30,0.85)'; x.lineWidth = 3; x.stroke();
    for (const s of [-1, 1]) { x.fillStyle = 'rgba(20,20,46,0.8)'; const p = P(s * 38, 162 + d); ellipse(x, p[0], p[1], 3.6, 3); x.fill(); }
    x.strokeStyle = 'rgba(60,60,90,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0, 148 + d)); x.quadraticCurveTo(...P(3, 166 + d), ...P(0, 180 + d)); x.stroke();
    // the mouth's dark and the two rows of teeth, each tooth its own
    path([[-44, 112], [0, 108], [44, 112], [40, 134 + d * 0.5], [0, 139 + d * 0.5], [-40, 134 + d * 0.5]], 0.4); x.fillStyle = 'rgba(8,8,22,0.82)'; x.fill();
    for (const [y0, h, dir, n] of [[108, 13, 1, 6], [137 + d * 0.5, 10, -1, 6]]) for (const s of [-1, 1]) { let px = 0; const W_ = dir > 0 ? [11.5, 9.5, 9, 8.6, 8, 7.4] : [8, 8.4, 8.6, 8.4, 8, 7.2]; for (let i = 0; i < n; i++) { const w = W_[i], x0 = s * (px + 0.8), x1 = s * (px + w - 0.6), yy = y0 + dir * (0.0026 * (px + w / 2) ** 2) * (dir > 0 ? 1 : -1.4), hh = h * (1 - i * 0.055) * dir; px += w;
        path([[x0, yy], [x1, yy], [x1 - s * 0.6, yy + hh * 0.85], [(x0 + x1) / 2, yy + hh], [x0 + s * 0.6, yy + hh * 0.85]], 0.25); x.fillStyle = i % 2 ? '#d9d6c6' : '#e8e5d4'; x.fill(); x.strokeStyle = 'rgba(30,26,46,0.85)'; x.lineWidth = 1.4; x.stroke(); } }
    x.fillStyle = 'rgba(30,30,60,0.35)'; for (let i = -5; i <= 5; i++) gzRib(x, L([[i * 8.8, 107], [i * 9.4, 93]]), 3, 2, 0.6);
}
function hkSkull(ctx, C, e, Hh, a, t) {
    if (a <= 0.004) return;
    const c = pooled('hkskull', W, H), x = c.getContext('2d'), m = ctx.getTransform(); x.setTransform(m); hkSkullDraw(x, C, e);
    x.globalCompositeOperation = 'destination-in'; x.save(); x.translate(0, -6); x.scale(0.82, 1.12); x.fillStyle = rg(x, 0, 0, 70, 196, [[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,0.94)'], [0.82, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0.08)']]); x.fillRect(-600, -600, 1200, 1200); x.restore(); x.globalCompositeOperation = 'source-over';
    ctx.save(); gzPath(ctx, Hh, true, 0.5); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore();
    // her own pupils stay alight deep in the sockets
    for (const s of [-1, 1]) { const p = gzP(C, s * JF.eliza.ex, 0); glow(ctx, p[0], p[1], 30, '#bcd4ff', 0.55 * a); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e8f0ff'; ellipse(ctx, p[0] - 3, p[1] - 2, 4.2, 4.2); ctx.fill(); ctx.restore(); }
}
function hkEyeShade(ctx, C, k) {
    if (k <= 0.004) return;
    for (const s of [-1, 1]) { const p = gzP(C, s * JF.eliza.ex, 6); ctx.fillStyle = rg(ctx, p[0], p[1], 16, 86, [[0, `rgba(30,10,44,${0.05 * k})`], [0.45, `rgba(30,10,44,${0.55 * k})`], [1, 'rgba(30,10,44,0)']]); ctx.fillRect(p[0] - 100, p[1] - 100, 200, 200);
        const q = gzP(C, s * JF.eliza.ex, 40); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.4); ctx.fillStyle = rg(ctx, 0, 0, 4, 50, [[0, `rgba(40,14,50,${0.6 * k})`], [1, 'rgba(40,14,50,0)']]); ctx.fillRect(-50, -50, 100, 100); ctx.restore(); }
    for (const s of [-1, 1]) { const q = gzP(C, s * 104, 86); ctx.fillStyle = rg(ctx, q[0], q[1], 4, 52, [[0, `rgba(20,10,40,${0.42 * k})`], [1, 'rgba(20,10,40,0)']]); ctx.fillRect(q[0] - 60, q[1] - 60, 120, 120); }
}
// ---------------------------------------------------------------- behind her: the market at dusk, out of focus
let HKBACK = null;
function hkBackPaint() {
    const src = typeof pcMarketPlate === 'function' ? pcMarketPlate() : null, c = mkCanvas(1240, 2040), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 0, 2040, [[0, '#2a2440'], [0.45, '#8a5640'], [1, '#2a140e']]); x.fillRect(0, 0, 1240, 2040);
    if (src) { x.filter = 'blur(13px)'; x.drawImage(src, -30, -40, 1300, 2311); x.filter = 'none'; }
    const r = rngFrom(19); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const px = r() * 1240, py = 260 + r() * 1100, rr = 10 + r() * 34, warm = r() < 0.8; x.fillStyle = rg(x, px, py, rr * 0.2, rr, [[0, warm ? `rgba(255,190,100,${0.16 + 0.22 * r()})` : `rgba(150,180,255,0.16)`], [0.78, warm ? `rgba(255,170,80,${0.10 + 0.1 * r()})` : 'rgba(150,180,255,0.08)'], [1, 'rgba(255,170,80,0)']]); ellipse(x, px, py, rr, rr); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = rg(x, 620, 760, 260, 1200, [[0, 'rgba(20,8,10,0)'], [1, 'rgba(12,4,10,0.72)']]); x.fillRect(0, 0, 1240, 2040);
    return c;
}
function hkBackdrop(ctx, t, k, dx, dy) {
    if (!HKBACK) HKBACK = hkBackPaint();
    ctx.drawImage(HKBACK, -80 + dx, -60 + dy);
    // a lantern just outside her shoulder, breathing
    const fl = 0.85 + 0.15 * fbm(t * 7, 5); glow(ctx, 30, 470, 520, '#ffb056', 0.40 * fl * (1 - 0.85 * k)); glow(ctx, 1070, 1150, 420, '#d87a40', 0.22 * fl * (1 - k));
    if (k > 0.004) { ctx.fillStyle = `rgba(6,10,36,${0.74 * k})`; ctx.fillRect(0, 0, W, H); glow(ctx, 540, 380, 760, '#6a86d8', 0.24 * k); }
    for (let i = 0; i < 34; i++) { const u = (t * (0.035 + 0.05 * hash(i)) + hash(i + 7)) % 1, x = hash(i + 3) * W + 30 * Math.sin(t * 0.8 + i), y = H * (1 - u); ctx.fillStyle = k > 0.5 ? 'rgba(180,200,255,0.20)' : 'rgba(255,214,150,0.30)'; ellipse(ctx, x, y, 1.5 + 2.5 * hash(i + 9), 1.5 + 2.5 * hash(i + 9)); ctx.fill(); }
}
// ---------------------------------------------------------------- the whole portrait with her hand and the sweet
function hkScene(ctx, t, o = {}) {
    const head = hkHead(t), face = hkFace(t), c = hkCandyPos(t), k = smoother(span(t, HKT.could + 0.02, HKT.kill + 0.10));
    const skull = t < HKT.kill ? 0 : 0.84 * smoother(span(t, HKT.kill, 3.53)) * (1 - smoother(span(t, 3.76, 3.90)));
    const Lt = mixP(PCLT.warm, PCLT.cold, k), s = HK.s, hx = HK.x + head.x, hy = HK.y + head.y;
    const z = 1 + 0.055 * smoother(span(t, HKT.could, HKT.hush));      // the smallest lean in, only as the warmth leaves her
    const push = x => { x.translate(540, 780); x.scale(z, z); x.translate(-540, -780); };
    ctx.save(); push(ctx); hkBackdrop(ctx, t, k, -head.x * 0.5, -head.y * 0.4); ctx.restore();
    const sway = hkSway(t);
    const draw = x => {
        x.save(); push(x);
        pcGirlPortrait(x, hx, hy, s, Object.assign({}, face, { sway, wind: 0.4 }), Lt, t, { bx: HK.x + head.x * 0.45, by: HK.y + head.y * 0.35 + 6, yaw: head.yaw * 0.7, br: head.br, lean: head.roll * 40,
            over: (g, C, e2, Hh) => { hkEyeShade(g, C, k); hkSkull(g, C, e2, Hh, skull, t); } });
        const roll = 0.9 * Math.sin(Math.min(t, HKT.could) * 2.1) + Math.min(t, HKT.could) * 0.55;
        hkHandDraw(x, t, c[0], c[1], HK.r, { rot: roll, tx: 0.22 * Math.sin(Math.min(t, HKT.could) * 3.3), ty: 0.12 * Math.cos(Math.min(t, HKT.could) * 2.7), lit: -0.6 });
        x.restore();
    };
    if (k <= 0.004 || o.flat) draw(ctx);
    else litLayer(ctx, draw, { mul: cm('#ffffff', '#6674a8', k), warm: [[hx - 40, hy - 80, 620, '#dce6ff', 0.55 * k], [hx + 80, hy + 520, 520, '#8aa0e0', 0.30 * k]], rims: [[6, 3, '#a8c4ff', 0.5 * k, 1.0], [-6, 3, '#6a78c0', 0.3 * k, 1.2]] });
    if (k > 0.004) { ctx.fillStyle = rg(ctx, hx, hy - 30, 300, 1100, [[0, 'rgba(4,4,18,0)'], [1, `rgba(4,4,18,${0.72 * k})`]]); ctx.fillRect(0, 0, W, H); }
}
// ---------------------------------------------------------------- the dive into the sweet
let HKSNAP = null;
const HKZ = { t0: PCD, d: 0.235 };
function hkSpinRot(t) { const u = t - PCD; const r0 = 0.9 * Math.sin(HKT.could * 2.1) + HKT.could * 0.55; return r0 + 7.5 * u - 4.2 * u * u; }
const hkPush = t => 1 + 0.055 * smoother(span(t, HKT.could, HKT.hush));
function hkDive(ctx, t) {
    if (!HKSNAP) { HKSNAP = mkCanvas(W, H); const x = HKSNAP.getContext('2d'); x.save(); hkScene(x, HKT.hush); x.restore(); pcFinish(x, HKT.hush, { grade: 'cold', vig: 0.55 }); }
    const u = clamp((t - HKZ.t0) / HKZ.d), e = u * u * (1.6 - 0.6 * u), S = Math.exp(2.55 * e), q = hkCandyPos(HKT.hush), z = hkPush(HKT.hush);
    const c = [540 + (q[0] - 540) * z, 780 + (q[1] - 780) * z], r = HK.r * z, cx = lerp(c[0], 540, smooth(u)), cy = lerp(c[1], 960, smooth(u));
    ctx.save(); ctx.drawImage(HKSNAP, 0, 0);
    for (let i = 3; i >= 0; i--) { const Si = S * (1 - 0.06 * i * u); ctx.globalAlpha = i ? 0.26 : 1; ctx.save(); ctx.translate(cx, cy); ctx.scale(Si, Si); ctx.translate(-c[0], -c[1]); ctx.drawImage(HKSNAP, 0, 0); ctx.restore(); }
    ctx.restore();
    pcCandy(ctx, cx, cy, r * S, { rot: hkSpinRot(t), lit: -0.6, glint: 1 - u, tx: 0.22 * Math.sin(HKT.could * 3.3) * (1 - smooth(u * 2)), ty: 0.12 * Math.cos(HKT.could * 2.7) * (1 - smooth(u * 2)) });
}
// the spiral opens on the market: the cream arms become windows first, then the dark ones let go
function hkIris(ctx, t) {
    const a = PCD + HKZ.d - 0.02, b = PCD + 0.43; if (t < a || t >= b) return;
    const u = (t - a) / (b - a), c = pooled('hkiris', W, H), x = c.getContext('2d'), rot = hkSpinRot(t), n = 6, R = HK.r * hkPush(HKT.hush) * Math.exp(2.55 * Math.min(1.08, clamp((t - PCD) / HKZ.d) ** 2 * 1.0 + 0.5 * u * u));
    x.save(); x.translate(540, 960); pcSwirl(x, R, rot, pcCandyCols(0), n);
    x.fillStyle = rg(x, -R * 0.2, -R * 0.2, 80, R, [[0, 'rgba(255,230,190,0.16)'], [0.6, 'rgba(40,10,26,0.10)'], [1, 'rgba(20,4,20,0.5)']]); ellipse(x, 0, 0, R, R); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
    const w1 = smooth(span(u, 0.0, 0.55)) * 0.60, w2 = smooth(span(u, 0.30, 0.96)) * 0.66;
    for (let i = 0; i < n; i++) { if (w1 > 0.01) { pcSwirlPath(x, R, rot + TAU / n * 0.5, i, n, w1); x.fill(); } if (w2 > 0.01) { pcSwirlPath(x, R, rot, i, n, w2); x.fill(); } }
    const hole = easeIn(span(u, 0.30, 1.0), 2) * 1350; if (hole > 1) { ellipse(x, 0, 0, hole, hole); x.fill(); }
    x.restore();
    ctx.save(); ctx.globalAlpha = 1 - smooth(span(u, 0.86, 1.0)); ctx.drawImage(c, 0, 0, W, H, 0, 0, W, H); ctx.restore();
}
// ---------------------------------------------------------------- the return: the same girl, the same sweet, going to her lips
const HKB = bt(23);                                                       // 14.1176
function hkEndHead(t) {
    return pcKeys(t, [[HKB, { yaw: -0.10, pitch: 0.10, roll: -0.055, x: -6, y: 6, br: 0.2 }], [bt(24), { yaw: 0.0, pitch: 0.03, roll: 0.02, x: 0, y: -8, br: 0.9 }, smoother], [15.05, { yaw: 0.02, pitch: 0.08, roll: 0.05, x: 2, y: 0, br: 0.6 }, smoother]]);
}
function hkEnd(ctx, t) {
    const u = t - HKB, head = hkEndHead(t), s = HK.s * 1.05, hx = 540 + head.x, hy = 715 + head.y, bar = bt(24);
    const c = pcKeys(t, [[HKB, [748, 1106]], [bar - 0.02, [682, 1056], smoother], [15.05, [604, 1128], smoother]]);
    const cold = 0.30 * smoother(span(t, bar, 15.0));
    hkBackdrop(ctx, t, cold * 0.8, -head.x * 0.5, -head.y * 0.4);
    const toCam = smoother(span(t, bar - 0.06, bar + 0.08));
    const f = pcKeys(t, [[HKB, { smile: 0.45, cheek: 0.42, lidL: 0.22, lidU: 1.12, browOut: 0.35, browIn: 0.2, open: 0.04, pupil: 1.15 }], [bar, { smile: 0.82, cheek: 0.7, lidL: 0.4, lidU: 1.02, browOut: 0.6, browIn: 0.3, open: 0.12, pupil: 1.25 }, easeOut], [15.05, { smile: 0.55, cheek: 0.5, lidL: 0.34, lidU: 0.86, browOut: 0.45, browIn: 0.28, open: 0.30, pupil: 1.45 }, smoother]]);
    const face = Object.assign({}, f, head, { x: undefined, y: undefined, lookX: lerp(clamp((c[0] - hx) / 380, -0.7, 0.7), 0.0, toCam), lookY: lerp(clamp((c[1] - hy) / 500, 0, 0.85), 0.02, toCam), blink: hkBlinkAt(t, HKB + 0.20, 0.16), sway: hkSway(Math.max(t, HKB + 0.31), hkEndHead), wind: 0.4 });
    const Lt = mixP(PCLT.warm, PCLT.cold, cold);
    pcGirlPortrait(ctx, hx, hy, s, face, Lt, t, { bx: 540 + head.x * 0.45, by: 715 + head.y * 0.35 + 6, yaw: head.yaw * 0.7, br: head.br, over: (g, C) => hkEyeShade(g, C, cold * 1.3) });
    hkHandDraw(ctx, t, c[0], c[1], HK.r * 1.04, { rot: 1.2 + u * 1.3, tx: 0.2 * Math.sin(u * 4), lit: -0.6 }, { mix: 0.5 + 0.4 * Math.sin(u * 6) });
    if (cold > 0.004) { ctx.fillStyle = rg(ctx, hx, hy, 320, 1100, [[0, 'rgba(10,14,44,0)'], [1, `rgba(10,14,44,${1.6 * cold})`]]); ctx.fillRect(0, 0, W, H); }
}
function hookInit() {
    sh(0, PCD, (ctx, t) => hkScene(ctx, Math.min(t, HKT.hush)), { grade: t => t < 3.25 ? 'warm' : 'cold', vig: 0.55 });
    POSTFN.push((ctx, t) => { if (t >= PCD - 1e-4 && t < PCD + HKZ.d) hkDive(ctx, t); else hkIris(ctx, t); });
    sh(HKB, DUR, (ctx, t) => hkEnd(ctx, t), { grade: 'warm', vig: 0.55 });
}
