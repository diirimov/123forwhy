// ============================================================================
// JACK THE RIPPER · shot 44 (56.418-60.000), the last question. The shape of the opening under his lamp; he turns his back and goes; the camera leaves him, faster and faster, back down the street,
// until the woman of the first picture hurries into it. The last frame runs into the first one: camera, face, light and street are those of shot 1 at t = 0
// ============================================================================
'use strict';
const EN = { a: 56.418, b: 60.0, L: [168, -2200], K: [57.313, 58.209, 59.105, 60.0, 60.9] };
function endCam(t) { const q = t - 60, e = op1Cam(q), v = smoother(span(t, EN.a, 59.35)), m = track(t, [[EN.a, 0], [57.30, 0.012, smooth], [60, 1, u => u * u * (1.9 - 0.9 * u) * 1.0]]), z0 = -1668, z = lerp(z0 - 10 * span(t, EN.a, 57.5), -250, m) , zz = lerp(z, -250 + 156 * q, smooth(span(t, 59.2, 60))); return { x: lerp(62, e.x, v), y: lerp(56, e.y, v), z: zz, f: lerp(1500, e.f, v), hy: lerp(872, e.hy, v), r: lerp(-0.016, e.r, v), zm: lerp(1.04, e.zm, v) }; }
sh(EN.a, EN.b, (ctx, t, u) => { const q = t - 60, cam = endCam(t), fl = lampFlare(t) * (1 - 0.35 * hitEnv(t, [57.76], 0.12, 0.02)), gone = smooth(span(t, 58.1, 59.5)), turn = smoother(span(t, 57.05, 57.95)), B = pooled('opB', W, H), g = B.getContext('2d');
    // he stands, breathes, looks at us; the head goes first, then the shoulders, then the feet; then he walks into the fog
    const yaw = lerp(-0.18, -Math.PI + 0.06, turn), head = smoother(span(t, 56.88, 57.55)), W_ = t < 57.30 ? null : opStalker(t, { K: EN.K, S: 64, x: 74, z: -2110, yaw }, { hpit: 0.06, hyaw: 0 }), b = Math.sin(t * 1.9), sd = Math.sin(Math.PI * turn);
    const P0 = PZ({ pel: [2.5 * Math.sin(Math.PI * span(t, 56.95, 57.9)), 93 + 0.4 * b - 1.2 * sd, 0], cyaw: -0.45 * (smoother(span(t, 56.98, 57.7)) - turn), hyaw: -0.75 * (head - smoother(span(t, 57.0, 57.8))), hpit: 0.12 - 0.05 * head, lean: [0.03, 0.02 * sd], bend: 0.08, shr: [1.5 + 0.5 * b, 1.5 + 0.5 * b], br: b, fr: [-10, 4 * Math.max(0, Math.sin(Math.PI * span(t, 57.2, 57.6))), -4], fl: [11, 4 * Math.max(0, Math.sin(Math.PI * span(t, 57.5, 57.9))), 4], R: { h: [-28, 85, 5], el: [-0.5, -0.2, -0.85] }, L: { h: [28, 85, 5], el: [0.5, -0.2, -0.85] } });
    const F = { x: 74, z: -2110, yaw, Lt: Object.assign({}, LT.gas, { x: 0.55 }), sway: [60 * (smoother(span(t, 57.0, 57.8)) - smoother(span(t, 57.25, 58.15))) + 5 * wind(t), 0], pose: P0 }, w = smooth(span(t, 57.30, 57.95)); if (W_ && w > 0) { const pw = W_.F.pose; F.pose = w >= 1 ? pw : mixP(P0, pw, w); F.x = lerp(74, W_.F.x, w); F.z = lerp(-2110, W_.F.z, w); if (w >= 1) F.sway = W_.F.sway; }
    const S = opShape('enK', cam, { F, q: {} }, t, { lamp: EN.L, haze: 0.92 * gone, a: 1 - smooth(span(t, 58.9, 59.7)), breath: [56.5], noBreath: t > 57.3 });
    streetDraw(g, cam, t, { fog: 1.12 + 0.25 * gone * (1 - smooth(span(t, 59.3, 60))) - 0.12 * smooth(span(t, 59.3, 60)), lampK: fl, mirrorA: 1, figs: [S] });
    const f = stPr(cam)(F.x, 0, F.z); if (f[3] > 30) { fogBank(g, t, f[1] - 40 * f[2] / 2.4, 0.42 * (1 - smooth(span(t, 59.2, 59.9))), { n: 7, w: 760, h: 200, speed: 40, seed: 23, er: 0.3, c: '#b0bede' }); glow(g, f[0], f[1] - 110 * f[2], 420 * f[2] * 0.6, '#a8bce8', 0.30 * gone * (1 - smooth(span(t, 59.0, 59.8)))); }
    // focus leaves the street as she comes into it
    const bl = 9 * smooth(span(t, 59.0, 59.75)); if (bl > 0.4) { ctx.save(); ctx.filter = `blur(${bl.toFixed(2)}px)`; ctx.drawImage(B, -14, -14, W + 28, H + 28); ctx.restore(); } else { const k = bl / 0.4 * 14; ctx.drawImage(B, -k, -k, W + 2 * k, H + 2 * k); } rainFall(ctx, t < 59.6 ? t : q + 60, { n: 70 + Math.round(60 * (1 - smooth(span(t, 59, 60)))), a: 0.05 + 0.03 * (1 - smooth(span(t, 59, 60))), lights: [[200, 500, 700, 0.25]] });
    // Rose: in from the right, looking back over her shoulder at the fog, then ahead
    const e = 1 - easeOut(span(t, 58.86, 60), 2.4); if (t > 58.86) op1Rose(ctx, q, { dx: 1180 * e, dy: 26 * e, ks: lerp(1, 0.86, e), cy: -0.35 * e, hy: lerp(0, 0.62, smooth(clamp(e * 1.6))), lx: 0.9 * smooth(clamp(e * 2.2)) });
}, { grade: 'gas', vig: 0.44 });
function endInit() {}
