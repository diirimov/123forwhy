// SHOT 1 · 0.00-3.43 · She walks down the aisle toward us; the camera draws back before her, she gains on it. The rose window stands over her like a halo.
'use strict';
const S1L = { x: 0.62, sh: 1.0, rim: '#ffe2b4', rimK: 1.0, refl: 'window', glint: '#ffe0a8', gl: 1 };
const KSTEP = KBAR / 2;                                                          // one step on every half bar
function s1Petals(ctx, t, n, near, seed) { if (near) { sheet(ctx, 'pt', x => petalsRun(x, t, n, 1, seed), { blur: 7 }); return; } petalsRun(ctx, t, n, 0, seed); }
function petalsRun(ctx, t, n, near, seed) { const r = rngFrom(seed); for (let i = 0; i < n; i++) { const z = near ? 1 : 0.35 + 0.65 * r(), sp0 = (near ? 210 : 120) * (0.7 + 0.6 * r()) * z, x0 = r() * 1300 - 110, y0 = r() * 2200, ph = r() * 9, y = (y0 + t * sp0) % 2200 - 140, x = x0 + 60 * z * Math.sin(t * 1.1 + ph) + 24 * Math.sin(t * 2.3 + ph * 2) + (t - 1.7) * (near ? 40 : -10), s = (near ? 40 + 26 * r() : 7 + 13 * r()) * z; petal(ctx, x, y, s, ph + t * (1.3 + r()), r() < 0.7 ? '#a81f36' : '#f0ddd0', 0); } }
function shot1(ctx, t, u) {
    const v = u / 3.4333, d = lerp(338, 134, smooth(0.08 + 0.84 * v) * 1.0), ph = t / (2 * KSTEP) + 0.06, zc = -648 + 104 * t + 3.2 * Math.sin(2 * ph * TAU - 0.5), cam = { x: 5 * Math.sin(t * 0.8), y: lerp(134, 143, v), z: zc - 3.2 * Math.sin(2 * ph * TAU - 0.5) + d, f: 1500, hy: lerp(930, 905, v) }, blur = lerp(0.8, 3.4, smooth(v));
    sheet(ctx, 'nv', x => { drawNave(x, cam, t); }, { blur });
    // the light of the place: dusk under the vault, a bright west end, warm pools of candles
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 540, 720, 120, 1250, [[0, '#ffffff'], [0.22, '#d9d2dc'], [0.5, '#85819f'], [1, '#45426a']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 640, 10, 700, [[0, 'rgba(255,238,206,0.36)'], [0.35, 'rgba(226,214,226,0.16)'], [1, 'rgba(120,140,200,0)']]); ctx.fillRect(0, 0, W, H); for (const [x, y, r, a] of [[150, 960, 430, 0.40], [930, 960, 430, 0.40]]) { ctx.globalAlpha = a * flick0(t, x); ctx.drawImage(glowSprite('#ff9c40', 256, 2), x - r, y - r, 2 * r, 2 * r); } ctx.restore();
    naveBeams(ctx, cam, t);
    naveGlow(ctx, cam, t, blur);
    s1Petals(ctx, t, 14, 0, 5);
    // she
    const pr = camPr(cam), fl = pr(0, 0, zc), s = fl[2] / 17.5;
    contactShadow(ctx, fl[0], fl[1] - 6, 420 * fl[2] / 5, 0.80); { const q = fl[2], x = fl[0], y = fl[1]; sheet(ctx, 'ds', c => { c.fillStyle = 'rgba(8,3,14,0.62)'; c.beginPath(); c.ellipse(x + 26 * q, y + 5 * q, 46 * q, 9 * q, 0.10, 0, TAU); c.fill(); }, { blur: Math.min(30, 3.2 * q) }); sheet(ctx, 'ds2', c => { for (const k of [-1, 1]) { const f = prShoe(ph * TAU, k); if (f.q < 0.05) continue; c.fillStyle = `rgba(5,1,8,${(0.85 * f.q * (1 - 0.35 * f.toe)).toFixed(3)})`; ellipse(c, x + f.X * s, y + (f.Y - 2690 + 38 + 14 * f.toe) * s, (72 + 14 * f.toe) * s, 17 * s); c.fill(); } }, { blur: Math.max(1.5, 9 * s) }); }
    const look = track(t, [[0, [0.05, 0.62]], [1.45, [0.03, 0.55]], [1.72, [-0.10, 0.02]], [2.55, [-0.06, 0.06]], [2.80, [0.16, 0.38]], [3.5, [0.15, 0.42]]]), lid = track(t, [[0, 0.74], [1.45, 0.76], [1.75, 0.92], [2.5, 0.88], [2.85, 0.74], [3.5, 0.72]]), pit = track(t, [[0, 0.17], [1.35, 0.15], [1.9, -0.01], [2.55, 0.01], [3.1, 0.10], [3.5, 0.11]], 0);
    const e = { yaw: 0.05 * Math.sin(ph * TAU * 0.5) + track(t, [[0, -0.05], [1.5, -0.04], [2.0, 0.03], [2.7, 0.0], [3.4, 0.07]]), pitch: pit, roll: 0.012 * Math.sin(ph * TAU) + track(t, [[0, 0.02], [2.4, 0.0], [3.4, -0.035]]), lookX: look[0], lookY: look[1], lidU: lid, blink: blinkAt(t, [[0.62, 0.26], [1.50, 0.24], [2.62, 0.30]]), browIn: track(t, [[0, 0.24], [1.5, 0.22], [2.2, 0.34], [3.2, 0.64]]), browPinch: track(t, [[0, 0.05], [2.2, 0.12], [3.2, 0.30]]), sad: track(t, [[0, 0.0], [1.7, 0.02], [2.5, 0.18], [3.1, 0.40]]), smile: track(t, [[0, 0.10], [1.5, 0.12], [2.3, 0.0]]), press: track(t, [[0, 0.05], [2.3, 0.05], [2.8, 0.30], [3.4, 0.18]]), open: 0.05 * smooth(span(t, 1.75, 2.05)) * (1 - smooth(span(t, 2.3, 2.7))), wet: 0.30, red: 0.18, grief: track(t, [[0, 0.05], [1.7, 0.1], [3.0, 0.45]]) };
    const L = { mul: '#8c82a4', warm: [[800, 760, 1150, '#fff2dc', 1.0], [560, 820, 520, '#fff6ea', 0.6], [200, 560, 900, '#c9d3ff', 0.45], [560, 1700, 760, '#ffc98a', 0.5]], rims: [[-5, 4, '#ffdca4', 0.62, 2.4], [4, 3, '#b9c9ff', 0.34, 2.0]] };
    kpLit(ctx, c => { c.translate(fl[0], fl[1] - 2690 * s); c.scale(s, s); ks(c); princessWalk(c, t, S1L, { ph, k: 1, e, br: 0.5 + 0.5 * Math.sin(t * 2.2), nerv: smooth((t - 1.6) / 0.6) }); }, Object.assign({}, L, { after: a => { a.save(); a.globalCompositeOperation = 'source-atop'; glassOnDress(a, t, { x: fl[0] + PRW.lat(ph * TAU) * s, y: fl[1] - 2690 * s, s: fl[2] }); a.restore(); } }));
    // the light falls over her too, softly; petals and dust in front
    softShafts(ctx, t, [[-60, 40, 820, 1660, 60, 190, '#eef0ff', 0.10, 0], [120, -60, 1060, 1500, 36, 130, '#ffe9c4', 0.11, 1.7]]);
    { const r = rngFrom(31); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 46; i++) { const x = (r() * 1200 + 20 * Math.sin(t * 0.6 + i) + t * 14 * (r() - 0.3)) % 1100, y = (r() * 1500 - t * 12 * r() + 40 * Math.sin(t * 0.4 + i * 2)), a = (0.10 + 0.30 * r()) * (0.6 + 0.4 * Math.sin(t * 1.4 + i)); ctx.fillStyle = `rgba(255,240,214,${a})`; ellipse(ctx, x, y, 1 + 1.6 * r(), 1 + 1.6 * r()); ctx.fill(); } ctx.restore(); }

}
const flick0 = (t, s) => 0.93 + 0.10 * fbm(t * 5, s);
sh(CUT[0], CUT[1], shot1, { grade: 'wed', vig: 0.50, grain: 0.05 });
