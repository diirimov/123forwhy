// ============================================================================
// THE POISONED CANDY · V2 · THE HOOK (0 – 3.5294 s) and the two last shots.
// The narrator: "In 1858 (0.08), poisoned (1.21) candy (1.63) killed (2.06) twenty (2.40) people (2.71 – 3.17)." The drop: 3.5294.
//   0 – 0.8      macro: the sweet between her fingers, threads of sugar, the lantern sliding over the dome
//   0.72 – 1.75  the camera draws back along the same line: the girl; she smiles, lifts the sweet toward her mouth
//   1.72 – 2.9   the warmth drains; a blade of cold light passes over her and where it has passed the bone shows (whole on "twenty people")
//   2.96 – drop  the camera falls back into the sweet; its spiral opens on the market exactly on the drop
// One continuous shot: hkCam(t) is a zoom about the sweet. The sweet and the hand are drawn in screen space at their true size, the girl under the zoom.
// ============================================================================
'use strict';
const HK = { s: 2.35, x: 540, y: 705, r: 97 };
const HKT = { pull0: 0.70, pull1: 1.74, cold0: 1.70, cold1: 2.62, sweep0: 1.98, sweep1: 2.74, killed: 2.064, twenty: 2.404, people: 2.714, still: 2.80, dive: 2.93 };
const hkIn = (u, p) => Math.pow(clamp(u), p);
// ---------------------------------------------------------------- the sweet's road, in the picture of the pulled-back camera
const HKPATH = [[0.00, [712, 1236]], [0.70, [704, 1226]], [1.14, [690, 1196]], [1.62, [654, 1160]], [2.10, [628, 1156]], [2.62, [610, 1152]], [2.80, [608, 1152]]];
function hkCandyPos(t) {
    const p = pcKeys(t, HKPATH.map(([a, v]) => [a, v, smoother])), live = 1 - smooth(span(t, 2.3, HKT.still));
    return [p[0] + live * 3.4 * fbm(t * 1.9, 3), p[1] + live * 3.4 * fbm(t * 2.3, 7)];
}
// how the sweet turns between her fingers (radians) and leans with the wrist
const hkRot = t => { const u = Math.min(t, HKT.still); return 0.62 + 0.34 * Math.sin(u * 2.5 - 0.2) + 0.42 * u; };
const hkLean = t => { const u = Math.min(t, HKT.still); return [0.20 * Math.sin(u * 2.9 + 0.3) * (1 - 0.6 * smooth(span(t, 2.2, 2.8))), 0.10 * Math.cos(u * 2.3)]; };
// ---------------------------------------------------------------- the camera
function hkCam(t) {
    const e = easeInOut(span(t, HKT.pull0, HKT.pull1), 2.6), u = span(t, HKT.dive, PCD - 0.015), d = hkIn(u, 2.1), c = hkCandyPos(t);
    const Z0 = Math.log(5.55 - 0.42 * smooth(t / 0.75)), creep = 0.055 * smoother(span(t, 1.75, HKT.dive)), Z = Math.exp(Z0 * (1 - e) + creep + 3.12 * d);
    let F = [lerp(536, c[0], e), lerp(905, c[1], e)]; F = [lerp(F[0], 540, smooth(u * 1.25)), lerp(F[1], 960, smooth(u * 1.25))];
    return { Z, F, P: c, u, e };
}
// ---------------------------------------------------------------- her head
function hkHead(t) {
    const q = pcKeys(t, [[0.0, { yaw: 0.10, pitch: 0.20, roll: 0.05, x: 0, y: 10, br: 0 }], [0.86, { yaw: 0.11, pitch: 0.19, roll: 0.075, x: 4, y: 8, br: 0.2 }],
        [1.34, { yaw: 0.07, pitch: 0.10, roll: -0.03, x: -8, y: -12, br: 1.0 }, smoother], [1.80, { yaw: 0.05, pitch: 0.12, roll: -0.062, x: -6, y: -2, br: 0.6 }, smoother],
        [2.36, { yaw: 0.015, pitch: 0.05, roll: -0.018, x: -1, y: 2, br: 0.4 }, smoother], [2.74, { yaw: 0.0, pitch: 0.015, roll: 0.0, x: 0, y: -2, br: 0.55 }, smoother]]);
    const live = 1 - smooth(span(t, 1.9, HKT.still));
    return Object.assign({}, q, { x: q.x * 1.3 + live * 4 * Math.sin(t * 3.1 + 0.5), y: q.y * 1.2 + live * 5 * Math.sin(t * 5.7), roll: q.roll * 1.3 + live * 0.014 * Math.sin(t * 2.7), br: q.br + live * 0.3 * Math.sin(t * 3.4) });
}
const hkBlinkAt = (t, t0, d = 0.17) => { const u = t - t0; return u < 0 || u > d ? 0 : u < d * 0.3 ? smooth(u / (d * 0.3)) : u < d * 0.45 ? 1 : 1 - smooth((u - d * 0.45) / (d * 0.55)); };
const hkF = o => Object.assign({ smile: 0, cheek: 0, open: 0, lidU: 1, lidL: 0, browIn: 0, browOut: 0, browPinch: 0, pupil: 1.05, sad: 0, press: 0, wet: 0, tremble: 0, mL: 0, mR: 0 }, o);
// where her eyes must turn to see the point c (picture) when the middle of her eye line is at (ex, ey): the thing is held about a hand's breadth in front of her face
function hkGaze(c, ex, ey, s, h, dep = 235) {
    const dx = (c[0] - ex) / s, dy = (c[1] - ey) / s, cr = Math.cos(h.roll || 0), sr = Math.sin(h.roll || 0), gx = dx * cr + dy * sr, gy = -dx * sr + dy * cr;
    return [clamp(Math.atan2(gx, dep) * 1.15 - (h.yaw || 0) * 0.9, -0.95, 0.95), clamp(Math.atan2(gy, dep) * 1.55 - (h.pitch || 0) * 0.7, -0.5, 1.12)];
}
function hkFace(t) {
    const f = pcKeys(t, [
        [0.80, hkF({ smile: 0.10, lidU: 1.02, browOut: 0.12, browIn: 0.06, open: 0.01, mR: 0.10 })],
        [1.10, hkF({ smile: 0.32, cheek: 0.28, lidL: 0.12, lidU: 1.08, browOut: 0.32, browIn: 0.16, open: 0.02, mR: 0.16 }), smoother],      // one corner of the mouth first
        [1.44, hkF({ smile: 0.74, cheek: 0.70, lidL: 0.36, lidU: 1.04, browOut: 0.55, browIn: 0.28, pupil: 1.2, open: 0.04, mR: 0.05 }), smoother],
        [1.86, hkF({ smile: 0.62, cheek: 0.56, lidL: 0.32, lidU: 0.82, browOut: 0.42, browIn: 0.26, pupil: 1.2, open: 0.13 }), smoother],
        [2.30, hkF({ smile: 0.40, cheek: 0.30, lidL: 0.14, lidU: 0.98, browOut: 0.30, browIn: 0.24, pupil: 1.42, open: 0.24 }), smoother],           // she never learns what we see: the smile only goes out
        [2.70, hkF({ smile: 0.16, cheek: 0.08, lidU: 1.12, browOut: 0.18, browIn: 0.26, pupil: 1.78, open: 0.24 }), smoother]]);
    const c = hkCandyPos(t + 0.07), h = hkHead(t), ex = HK.x + h.x, ey = HK.y + h.y;
    const [lx, ly] = hkGaze(c, ex, ey, HK.s, h), sc = gzSacc(t, 31, t < 2.3 ? 0.045 : 0.012), low = smooth((ly - 0.35) / 0.6);
    return Object.assign({}, f, h, { lookX: lx + sc[0], lookY: ly + sc[1], conv: 0.16, lidU: f.lidU - 0.13 * low, blink: Math.max(hkBlinkAt(t, 1.17, 0.18), hkBlinkAt(t, 2.02, 0.16)), x: undefined, y: undefined });
}
function hkSway(t, fn = hkHead) {
    const a = fn(t - 0.13), b = fn(t), c = fn(t - 0.30), air = t < 2.4 || t > PCD ? 7 * Math.sin(t * 2.3) + 4 * fbm(t * 1.4, 21) : 2 * fbm(t * 5, 22);
    return [(a.x - b.x) * 3.2 + (a.roll - b.roll) * 440 + (a.yaw - b.yaw) * 130 - (c.roll - b.roll) * 130 + air, (a.y - b.y) * 2.8];
}
// ---------------------------------------------------------------- the hand that holds the sweet: thumb in front, forefinger behind; as wide open as the sweet is big
const HKPOSE = { wide: { f: [[-0.04, 0.30, 0.55, 0.38], [0.00, 0.80, 1.05, 0.55], [0.06, 1.00, 1.15, 0.60], [0.14, 1.10, 1.10, 0.55]], th: [0.62, 0.62, 0.42, 0.16, 0.30] },
    shut: { f: [[-0.04, 0.46, 0.68, 0.42], [0.00, 0.76, 0.98, 0.52], [0.06, 0.92, 1.06, 0.55], [0.14, 1.00, 1.02, 0.52]], th: [0.62, 0.70, 0.46, 0.18, 0.32] } };
const HKGAP = {};
// the mixture of the two poses whose finger and thumb are exactly `gap` apart (hand units), for a given view of the hand
function hkGrip(base, gap) {
    const key = [base.a, base.roll, base.h, base.pitch || 0, gap].map(v => (+v).toFixed(2)).join(); if (HKGAP[key] !== undefined) return HKGAP[key];
    const g = k => { const G = KH.hand(Object.assign({ x: 0, y: 0, s: 1 }, base, { p: KH.mix(HKPOSE.wide, HKPOSE.shut, k) })), a = G.tip(0), b = G.tip(4); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    let lo = -0.2, hi = 1.2; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; g(m) > gap ? lo = m : hi = m; } return HKGAP[key] = (lo + hi) / 2;
}
function hkHandAt(cx, cy, r, s, t, o = {}) {
    const q = v => Math.round(v * 50) / 50, base = { a: o.a ?? -2.22, roll: o.roll ?? -1.22, pitch: o.pitch || 0, h: o.h ?? -1, K: o.K || 'k' }, k = hkGrip({ a: q(base.a), roll: q(base.roll), h: base.h, pitch: q(base.pitch), K: base.K }, 2 * r * 0.985 / s) - (o.open || 0);
    const p0 = KH.mix(HKPOSE.wide, HKPOSE.shut, k), am = o.live ?? 1, w = (i, a, f) => a * am * Math.sin(t * f + i * 1.9);
    // forefinger and thumb roll the sweet; the three idle fingers breathe, one after another
    const p = { f: p0.f.map((v, i) => i ? [v[0] + w(i, 0.02, 2.1), v[1] + w(i, 0.055, 3.1), v[2] + w(i + 1, 0.06, 2.6), v[3] + w(i, 0.04, 3.4)] : [v[0], v[1] + w(0, 0.020, 2.5), v[2] - w(0, 0.026, 2.5), v[3]]), th: p0.th.map((v, i) => v + (i === 3 ? w(4, 0.05, 2.5) : i === 4 ? -w(4, 0.05, 2.5) : 0)) };
    base.p = p; const G2 = KH.hand(Object.assign({ x: 0, y: 0, s }, base)), m = [(G2.tip(0)[0] + G2.tip(4)[0]) / 2, (G2.tip(0)[1] + G2.tip(4)[1]) / 2, (G2.tip(0)[2] + G2.tip(4)[2]) / 2];
    return { G: KH.hand(Object.assign({ x: cx - m[0], y: cy - m[1], s, arm: { len: o.armLen || 340, a: o.armA ?? base.a } }, base)), z: m[2] };
}
const HKSL = [['#6e1c2a', '#a8404c', '#26070f'], { cuff: ['#efe6d2', '#fffaee', '#a89a8a'], w: 1.02 }];
// what the macro shows of the skin: the ridges of the fingertip, sugar on it, the light through its edge
function hkSkinMacro(ctx, G, s, k) {
    if (k <= 0.01) return; const S = SKD.eliza; ctx.save(); ctx.globalAlpha *= k;
    for (const i of [4, 0]) { const a = G.tip(i), b = G.jt(i, i === 4 ? 1 : 2), an = Math.atan2(a[1] - b[1], a[0] - b[0]), R = 11.5 * s; ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an);
        const r = rngFrom(60 + i); for (let j = 0; j < 40; j++) { const x = -R * (0.2 + 2.4 * r()), y = (r() - 0.5) * R * 1.7, q = R * (0.010 + 0.022 * r()); ctx.fillStyle = r() < 0.6 ? 'rgba(255,250,236,0.80)' : 'rgba(210,180,140,0.55)'; ctx.fillRect(x, y, q * 1.5, q * 1.2); }
        for (let j = 0; j < 90; j++) { const x = -R * 3.2 * r(), y = (r() - 0.5) * R * 1.9; ctx.fillStyle = r() < 0.6 ? col(S.dark, 0.09) : 'rgba(255,240,220,0.13)'; ellipse(ctx, x, y, R * 0.02 * (0.5 + r()), R * 0.013); ctx.fill(); }
        ctx.restore(); }
    // the curled little finger is a finger too: folds over its last joints, the edge of its nail
    { const F = G.F[3], r = F.r, dir = v => { const d = G.dir(v), l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l, d[2]]; }, A = G.jt(3, 1), B = G.jt(3, 2), T = G.jt(3, 3), ink2 = cm(S.dark, '#4a1c1c', 0.35);
        const seg = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, u1 = seg(A, B), u2 = seg(B, T), n = dir(F.N[2]), side = Math.sign(-u2[1] * n[0] + u2[0] * n[1]) || 1, N2 = [-u2[1] * side, u2[0] * side], um = [(u1[0] + u2[0]) / 2, (u1[1] + u2[1]) / 2], Nm = [-um[1] * side, um[0] * side], R2 = r[1] * s, R3 = r[2] * s; ctx.lineCap = 'round';
        for (const [d, a, w] of [[-0.42, 0.42, 0.9], [0.02, 0.62, 1.3], [0.44, 0.36, 0.8]]) { const c = [B[0] + um[0] * R2 * d, B[1] + um[1] * R2 * d]; ctx.strokeStyle = col(ink2, a); ctx.lineWidth = w * s * 0.42; ctx.beginPath(); ctx.moveTo(c[0] + Nm[0] * R2 * 0.92, c[1] + Nm[1] * R2 * 0.92); ctx.quadraticCurveTo(c[0] + Nm[0] * R2 * 0.55 + um[0] * R2 * 0.22, c[1] + Nm[1] * R2 * 0.55 + um[1] * R2 * 0.22, c[0] + Nm[0] * R2 * 0.10, c[1] + Nm[1] * R2 * 0.10); ctx.stroke(); }
        for (const [d, a] of [[-0.10, 0.5], [0.22, 0.34]]) { const c = [B[0] + um[0] * R2 * d, B[1] + um[1] * R2 * d]; ctx.strokeStyle = col(ink2, a); ctx.lineWidth = s * 0.40; ctx.beginPath(); ctx.moveTo(c[0] - Nm[0] * R2 * 0.94, c[1] - Nm[1] * R2 * 0.94); ctx.quadraticCurveTo(c[0] - Nm[0] * R2 * 0.6 - um[0] * R2 * 0.12, c[1] - Nm[1] * R2 * 0.6 - um[1] * R2 * 0.12, c[0] - Nm[0] * R2 * 0.30, c[1] - Nm[1] * R2 * 0.30); ctx.stroke(); }
        const P = (d, k) => [T[0] + u2[0] * R3 * d + N2[0] * R3 * k, T[1] + u2[1] * R3 * d + N2[1] * R3 * k]; ctx.beginPath(); ctx.moveTo(...P(-1.55, 0.98)); ctx.bezierCurveTo(...P(-1.72, 0.52), ...P(-0.9, 0.34), ...P(-0.1, 0.44)); ctx.bezierCurveTo(...P(0.42, 0.52), ...P(0.62, 0.62), ...P(0.56, 0.84)); ctx.quadraticCurveTo(...P(-0.4, 1.08), ...P(-1.55, 0.98)); ctx.closePath();
        ctx.fillStyle = cm(cm(S.base, S.light, 0.4), '#eaa598', 0.45); ctx.fill(); ctx.strokeStyle = col(ink2, 0.75); ctx.lineWidth = s * 0.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,230,0.55)'; ctx.lineWidth = s * 0.7; ctx.beginPath(); ctx.moveTo(...P(-1.1, 0.74)); ctx.quadraticCurveTo(...P(-0.5, 0.62), ...P(0.1, 0.70)); ctx.stroke(); }
    ctx.restore();
}
function hkHandDraw(ctx, t, cx, cy, r, s, candyO, o = {}) {
    const { G, z } = hkHandAt(cx, cy, r, s, t, o); KH.ks(ctx);
    const T = G.tip(4), I = G.tip(0), px = 4.4 * Math.pow(s / 2.35, 0.42), near = smooth((s - 2.6) / 3), kI = lerp(1, 0.55, near) / lerp(1, s, 0.35), hd = cast => ({ G, S: SKD.eliza, ink: px * kI, cast });
    // near to, the contour is one unbroken line round the whole hand
    if (near > 0.01) { const c = pooled('hkhs', W, H), x = c.getContext('2d'); x.setTransform(ctx.getTransform()); KH.draw(x, [hd(0)]); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1a0b10'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= near; for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, w = px * 0.62; ctx.drawImage(c, Math.cos(q) * w, Math.sin(q) * w); } ctx.restore(); }
    KH.draw(ctx, [hd(lerp(0.07, 0.03, near)), ...(o.with || []), { z, draw: c => { if (o.at) { pcCandy(c, o.at[0], o.at[1], r, candyO); if (!o.kiss) return; } else pcCandy(c, cx, cy, r, candyO);
        // where skin meets sugar: a soft dark kiss of shadow
        c.save(); ellipse(c, cx, cy, r, r); c.clip(); for (const q of [T, I]) { const d = [q[0] - cx, q[1] - cy], l = Math.hypot(...d) || 1, w = 17 * s; c.fillStyle = rg(c, q[0], q[1], w * 0.5, w * 1.75, [[0, 'rgba(34,8,14,0.62)'], [0.5, 'rgba(34,8,14,0.24)'], [1, 'rgba(34,8,14,0)']]); c.fillRect(q[0] - w * 2, q[1] - w * 2, w * 4, w * 4); } c.restore(); } }]);
    hkSkinMacro(ctx, G, s, smooth((s - 4) / 4));
    if (o.xr && o.xr.k > 0.01) hkHandXr(ctx, G, hd(0), z, c => pcCandy(c, cx, cy, r, candyO), o.xr, s, [cx, cy, r]);
    if (o.sleeve !== false) KH.sleeve(ctx, G, ...HKSL); return G;
}
// the light passes over the hand as well: skin becomes a dark film with a bright rim, the bones close round the sweet, and the sweet lets nothing through
function hkHandXr(ctx, G, hand, z, candy, xr, s, C) {
    const m = ctx.getTransform(), c1 = pooled('hkx1', W, H), a = c1.getContext('2d'), c2 = pooled('hkx2', W, H), b = c2.getContext('2d'), px = Math.hypot(m.a, m.b);
    a.setTransform(m); KH.draw(a, [hand]); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#000'; a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'source-over';      // the shape of the hand
    b.drawImage(c1, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = 'rgba(9,15,46,0.93)'; b.fillRect(0, 0, W, H);
    { b.globalCompositeOperation = 'source-atop'; const w = Math.min(26, 5.5 * s * px); b.filter = `blur(${(w * 0.55).toFixed(1)}px)`; b.shadowColor = 'transparent'; const e = pooled('hkx3', W, H), g = e.getContext('2d'); g.fillStyle = 'rgba(150,190,255,0.85)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.filter = `blur(${(w * 0.5).toFixed(1)}px)`; g.drawImage(c1, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; b.drawImage(e, 0, 0); b.filter = 'none'; }
    b.setTransform(m); b.globalCompositeOperation = 'lighter'; b.save(); xrHandBones(b, G); b.restore(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'destination-in'; xr.mask(b); b.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = xr.k; ctx.drawImage(c2, 0, 0); ctx.restore();
    // the sweet again, over the film: what lies in front of it is only a shadow with a bone in it
    ctx.save(); const q = pooled('hkx4', W, H), g = q.getContext('2d'); g.setTransform(m); candy(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; xr.mask(g); g.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = xr.k; ctx.drawImage(q, 0, 0); ctx.restore();
    { const e = pooled('hkx5', W, H), y = e.getContext('2d'); y.drawImage(c2, 0, 0); y.globalCompositeOperation = 'destination-in'; y.setTransform(m); ellipse(y, C[0], C[1], C[2], C[2]); y.fill(); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over';
      // only the thumb and the ball of the forefinger are in front of it
      y.globalCompositeOperation = 'destination-in'; y.setTransform(m); y.lineCap = 'round'; y.strokeStyle = '#000'; y.lineWidth = G.TH.r[2] * 2.25 * s; y.beginPath(); y.moveTo(...G.jt(4, 0).slice(0, 2)); y.lineTo(...G.jt(4, 1).slice(0, 2)); y.lineTo(...G.jt(4, 2).slice(0, 2)); y.moveTo(...G.jt(0, 2).slice(0, 2)); y.lineTo(...G.jt(0, 3).slice(0, 2)); y.stroke(); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.80 * xr.k; ctx.drawImage(e, 0, 0); ctx.restore(); }
}
// ---------------------------------------------------------------- behind her: the market at dusk, out of focus
let HKBACK = null;
function hkBackPaint() {
    const src = typeof pcMarketPlate === 'function' ? pcMarketPlate() : null, c = mkCanvas(1240, 2040), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 0, 2040, [[0, '#2a2440'], [0.45, '#8a5640'], [1, '#2a140e']]); x.fillRect(0, 0, 1240, 2040);
    if (src) { x.filter = 'blur(11px)'; x.drawImage(src, -30, -40, 1300, 2311); x.filter = 'none'; }
    const r = rngFrom(19); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const px = r() * 1240, py = 260 + r() * 1100, rr = 10 + r() * 34, warm = r() < 0.8; x.fillStyle = rg(x, px, py, rr * 0.2, rr, [[0, warm ? `rgba(255,190,100,${0.16 + 0.22 * r()})` : `rgba(150,180,255,0.16)`], [0.78, warm ? `rgba(255,170,80,${0.10 + 0.1 * r()})` : 'rgba(150,180,255,0.08)'], [1, 'rgba(255,170,80,0)']]); ellipse(x, px, py, rr, rr); x.fill(); }
    x.globalCompositeOperation = 'source-over'; x.fillStyle = rg(x, 620, 760, 260, 1200, [[0, 'rgba(20,8,10,0)'], [1, 'rgba(12,4,10,0.72)']]); x.fillRect(0, 0, 1240, 2040);
    return c;
}
function hkBackdrop(ctx, t, k, dx, dy) {
    if (!HKBACK) HKBACK = hkBackPaint(); ctx.drawImage(HKBACK, -80 + dx, -60 + dy);
    const fl = 0.85 + 0.15 * fbm(t * 7, 5); glow(ctx, 30, 470, 520, '#ffb056', 0.40 * fl * (1 - 0.9 * k)); glow(ctx, 1070, 1150, 420, '#d87a40', 0.22 * fl * (1 - k));
    if (k > 0.004) { ctx.fillStyle = `rgba(6,10,36,${0.70 * k})`; ctx.fillRect(-400, -400, W + 800, H + 800); glow(ctx, 540, 380, 760, '#6a86d8', 0.22 * k); }
    for (let i = 0; i < 34; i++) { const u = (t * (0.035 + 0.05 * hash(i)) + hash(i + 7)) % 1, x = hash(i + 3) * W + 30 * Math.sin(t * 0.8 + i), y = H * (1 - u); ctx.fillStyle = k > 0.5 ? 'rgba(180,200,255,0.20)' : 'rgba(255,214,150,0.30)'; ellipse(ctx, x, y, 1.5 + 2.5 * hash(i + 9), 1.5 + 2.5 * hash(i + 9)); ctx.fill(); }
}
// ---------------------------------------------------------------- the blade of light: from her right to her left, leaning; everything behind it stays in the X-ray
const HKSW = { a: -0.20 };                                               // its lean
const hkFront = t => lerp(150, 980, easeInOut(span(t, HKT.sweep0, HKT.sweep1), 1.7));
function hkMask(t) { const X = hkFront(t), flick = 1 - 0.10 * Math.max(0, fbm(t * 13, 8)) * smooth(span(t, 2.0, 2.3)); return x => { x.save(); x.translate(X, 700); x.rotate(HKSW.a); x.globalAlpha = flick; x.fillStyle = lg(x, -150, 0, 70, 0, [[0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,0.80)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(-3000, -3000, 6000, 6000); x.restore(); }; }
function hkBlade(ctx, t) {
    const u = span(t, HKT.sweep0 - 0.16, HKT.sweep1 + 0.14), a = Math.sin(Math.PI * clamp(u)) ** 0.6; if (a <= 0.01 || u >= 1) return; const X = lerp(-60, 1190, easeInOut(span(t, HKT.sweep0 - 0.16, HKT.sweep1 + 0.14), 1.5));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(X, 700); ctx.rotate(HKSW.a);
    ctx.fillStyle = lg(ctx, -190, 0, 120, 0, [[0, 'rgba(120,160,255,0)'], [0.55, `rgba(150,184,255,${0.13 * a})`], [0.80, `rgba(214,230,255,${0.34 * a})`], [0.87, `rgba(240,247,255,${0.44 * a})`], [1, 'rgba(200,220,255,0)']]); ctx.fillRect(-190, -1600, 310, 3400);
    for (let i = 0; i < 26; i++) { const y = -1000 + 2200 * hash(i * 3.3) + 40 * Math.sin(t * 2 + i), x = -90 + 130 * hash(i * 7.1); ctx.fillStyle = `rgba(230,240,255,${0.5 * a * hash(i)})`; ellipse(ctx, x, y, 1.5 + 2 * hash(i + 4), 1.5 + 2 * hash(i + 4)); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the scene
// o.noHand: only what is behind the sweet (the last shot of the film lays the hands in front itself)
function hkScene(ctx, t, o = {}) {
    const cam = hkCam(t), { Z, F, P } = cam, tt = Math.min(t, HKT.dive + 0.12), head = hkHead(tt), face = hkFace(tt), k = smoother(span(t, HKT.cold0, HKT.cold1)), Lt = mixP(PCLT.warm, PCLT.cold, k * 0.92), sway = hkSway(tt);
    const hx = HK.x + head.x, hy = HK.y + head.y, mask = hkMask(t), xk = 0.96 * smooth(span(t, HKT.sweep0, HKT.sweep0 + 0.12)), rS = HK.r * Z, hidden = rS > 1180;
    // the plate itself glows: a surge on "twenty", a stronger one on "people"; only on her skin, under the hair and the bow
    const fl = 0.42 * smooth(span(t, HKT.sweep0, HKT.sweep1)) + 0.34 * Math.exp(-Math.max(0, t - HKT.twenty) / 0.16) * (t >= HKT.twenty) + 0.50 * Math.exp(-Math.max(0, t - HKT.people) / 0.40) * (t >= HKT.people);
    const blur = clamp((Z - 1.16) * 6.4, 0, 21), D = blur > 0.4 ? 3 : 1;                 // depth of field: the nearer we are to the sweet, the softer she is
    if (!hidden) {
        const girl = x => { x.translate(F[0], F[1]); x.scale(Z, Z); x.translate(-P[0], -P[1]);
            pcGirlPortrait(x, hx, hy, HK.s, Object.assign({}, face, { sway, wind: 0.4 }), Lt, tt, { bx: HK.x + head.x * 0.45, by: HK.y + head.y * 0.35 + 6, yaw: head.yaw * 0.7, br: head.br, lean: head.roll * 40,
                neck: g => xrNeck(g, mask, xk), over: (g, C, e2, Hh) => { hkEyeShade(g, C, 0.55 * k * (1 - 0.0 * xk)); xrFace(g, C, e2, Hh, mask, xk, 0.10 * fl); } }); };
        const world = x => { x.save(); x.translate(540, 900); const zb = 1 + 0.16 * Math.log(Z); x.scale(zb, zb); x.translate(-540, -900); hkBackdrop(x, t, k, -head.x * 0.5 - (P[0] - F[0]) * 0.10, -head.y * 0.4 - (P[1] - F[1]) * 0.06); x.restore(); };
        if (D === 1) { world(ctx); hkLit(ctx, girl, k, hx, hy, fl * Math.max(0, 1 - cam.u * 1.4)); }
        else { // softly: painted at a third of the size, blurred there
            const c = pooled('hkdof', W, H), x = c.getContext('2d'), w3 = W / D, h3 = H / D; x.save(); x.scale(1 / D, 1 / D); world(x); x.save(); girl(x); x.restore(); if (k > 0.004) { x.globalCompositeOperation = 'multiply'; x.fillStyle = cm('#ffffff', '#6674a8', k); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } x.restore();
            ctx.save(); ctx.filter = `blur(${blur.toFixed(1)}px)`; ctx.drawImage(c, 0, 0, w3, h3, -24, -24, W + 48, H + 48); ctx.restore(); }
        if (k > 0.004) { ctx.fillStyle = rg(ctx, F[0] + (hx - P[0]) * Z, F[1] + (hy - 30 - P[1]) * Z, 300 * Z, 1150 * Z, [[0, 'rgba(4,4,18,0)'], [1, `rgba(4,4,18,${0.66 * k})`]]); ctx.fillRect(0, 0, W, H); }
        hkBlade(ctx, t);
    }
    // the hand and the sweet, sharp, in front
    const ln = hkLean(t), spin = t > HKT.dive ? 4.6 * hkIn(cam.u, 2.0) : 0, wr = 0.10 * Math.sin(Math.min(t, HKT.still) * 1.9 + 0.4) * (1 - 0.7 * smooth(span(t, 2.2, 2.8)));
    const co = { rot: hkRot(t) + spin, tx: ln[0] * (1 - smooth(cam.u * 1.6)), ty: ln[1] * (1 - smooth(cam.u * 1.6)), lit: -0.6, refl: -0.80 + 1.95 * smoother(span(t, -0.12, 0.95)) + 0.5 * Math.sin(t * 1.4), cold: k, glint: 1 - 0.55 * smooth(cam.u * 1.4) };
    const hand = x => { if (hidden || Z > 9) pcCandy(x, F[0], F[1], rS, co); else hkHandDraw(x, t, F[0], F[1], rS, HK.s * Z, co, { a: -2.22 + wr, roll: -1.22 + 0.14 * Math.sin(Math.min(t, HKT.still) * 1.6), live: 1 - 0.85 * smooth(span(t, 2.2, 2.7)), xr: { mask, k: xk } }); };
    // the macro has its own near light: a warm pool from the lantern's side, dark toward the far corner
    if (o.noHand) { } else if (k > 0.004 && !hidden && Z < 9) hkLit(ctx, hand, k * (1 - 0.8 * smooth(cam.u * 1.5)), F[0], F[1]); else hand(ctx);
    if (!o.noHand) hkMacroLight(ctx, t, 1);
}
function hkMacroLight(ctx, t, q) {
    const mk = q * (1 - smooth(span(t, 0.75, 1.35))); if (mk > 0.01) { const f = 0.9 + 0.1 * fbm(t * 6, 2); ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, 180 + 260 * smooth(t / 0.9), 420, 60, 1500, [[0, `rgba(255,206,130,${0.62 * mk * f})`], [0.45, `rgba(255,170,90,${0.12 * mk})`], [1, `rgba(30,6,30,${0.60 * mk})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function hkLit(ctx, draw, k, hx, hy, surge = 0) {
    if (k <= 0.004) { ctx.save(); draw(ctx); ctx.restore(); return; }
    litLayer(ctx, x => { x.save(); draw(x); x.restore(); }, { mul: cm('#ffffff', '#6a79b0', k), warm: [...(surge > 0.01 ? [[hx, hy + 40, 430, '#e8efff', Math.min(1, 0.95 * surge)]] : []), [hx - 40, hy - 80, 640, '#dce6ff', 0.62 * k], [hx + 80, hy + 520, 520, '#8aa0e0', 0.30 * k]], rims: [[6, 3, '#a8c4ff', 0.45 * k, 1.0], [-6, 3, '#6a78c0', 0.28 * k, 1.2]] });
}
function hkEyeShade(ctx, C, k) {
    if (k <= 0.004) return;
    for (const s of [-1, 1]) { const p = gzP(C, s * JF.eliza.ex, 6); ctx.fillStyle = rg(ctx, p[0], p[1], 16, 86, [[0, `rgba(30,10,44,${0.05 * k})`], [0.45, `rgba(30,10,44,${0.55 * k})`], [1, 'rgba(30,10,44,0)']]); ctx.fillRect(p[0] - 100, p[1] - 100, 200, 200); }
}
// ---------------------------------------------------------------- the spiral opens on the market: the cream arms become windows just before the drop, on the drop the dark ones let go
const HKI = { a: PCD - 0.075, b: PCD + 0.17 };                        // at a the sweet already covers the whole picture (r > 1180)
function hkIris(ctx, t) {
    if (t < HKI.a || t >= HKI.b) return; const cam = hkCam(Math.min(t, PCD - 0.015)), n = 6, v = t - PCD, R = HK.r * cam.Z * (1 + 2.2 * Math.max(0, v)), u0 = 1, rot = hkRot(t) + 4.6 * u0 * (t < PCD - 0.015 ? hkIn(cam.u, 2.0) : 1) + (v > -0.015 ? 7.5 * (v + 0.015) : 0);
    const c = pooled('hkiris', W, H), x = c.getContext('2d'); x.save(); x.translate(cam.F[0], cam.F[1]); pcSwirl(x, R, rot, pcCandyCols(PCBATCH), n, 0.10); { const k = 1 - smooth(span(t, PCD - 0.03, PCD + 0.06)); if (k > 0.01) pcCandyMacro(x, R, rot, pcCandyCols(PCBATCH), k, { refl: 1.2, cold: k }); }
    x.fillStyle = rg(x, -R * 0.2, -R * 0.2, 80, R, [[0, 'rgba(255,230,190,0.12)'], [0.6, 'rgba(40,10,26,0.12)'], [1, 'rgba(20,4,20,0.5)']]); ellipse(x, 0, 0, R, R); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
    const w1 = smooth(span(t, HKI.a + 0.01, PCD + 0.02)) * 0.62, w2 = smooth(span(t, PCD - 0.03, HKI.b)) * 0.70;
    for (let i = 0; i < n; i++) { if (w1 > 0.01) { pcSwirlPath(x, R, rot + TAU / n * 0.5, i, n, w1); x.fill(); } if (w2 > 0.01) { pcSwirlPath(x, R, rot, i, n, w2); x.fill(); } }
    const hole = easeIn(span(t, PCD - 0.02, HKI.b), 1.8) * 1350; if (hole > 1) { ellipse(x, 0, 0, hole, hole); x.fill(); }
    x.restore(); ctx.save(); ctx.globalAlpha = 1 - smooth(span(t, HKI.b - 0.05, HKI.b)); ctx.drawImage(c, 0, 0, W, H, 0, 0, W, H); ctx.restore();
}
function hookInit() {
    sh(0, HKI.a, (ctx, t) => hkScene(ctx, t), { grade: t => { const k = smoother(span(t, HKT.cold0, HKT.cold1)) * (1 - 0.6 * smooth(span(t, HKT.dive + 0.2, PCD))), m = (a, b) => { const p = a.match(/[\d.]+/g).map(Number), q = b.match(/[\d.]+/g).map(Number), v = p.map((z, i) => lerp(z, q[i], k)); return `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${v[3].toFixed(3)})`; }; return PCGRADE.warm.map((g, i) => m(g, PCGRADE.cold[i])); }, vig: 0.55 });
    // from there on the market is behind it, a few frames before the drop, seen through the opening arms
    if (typeof mkShot === 'function') sh(HKI.a, PCD, mkShot, { grade: ['rgba(255,188,96,0.18)', 'rgba(150,90,90,0.07)', 'rgba(18,22,70,0.32)'], vig: 0.55 });
    POSTFN.push((ctx, t) => hkIris(ctx, t));
}
