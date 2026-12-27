// ============================================================================
// THE PLAGUE OF GALEN · B1 the skin, days run over it · B2 the cut through it · B3 the bronze mirror · B4 the finger on the crust, the first cough
// ============================================================================
'use strict';
const bkAge = t => n => { const L = BK_L[n], u = t - L.t0; return clamp(0.12 * smooth((u + 0.32) / 0.32) + 0.88 * Math.max(0, u) / L.d); };
// the light of the running days: warm, the blue of evening, warm again; it wanders from the right over the far side to the right
function bkSun(t) { const d = smooth((t - 27.72) / 0.42) * (1 - smooth((t - 28.30) / 0.46)), w = (t - 27.353) / 1.765, x = lerp(1.05, 0.55, smooth(w * 1.1)) , y = lerp(0.62, 0.95, smooth(w)), z = lerp(0.80, 0.62, smooth(w)) + 0.10 * d; const m = (a, b) => a.map((q, i) => lerp(q, b[i], d)); return { x, y, z, bar: [0.42, lerp(560, -700, smooth(w)) ], c: m([1.10, 1.02, 0.90], [0.66, 0.70, 0.94]), a: m([0.56, 0.36, 0.36], [0.30, 0.28, 0.44]), dusk: d, d: m([0.30, 0.15, 0.18], [0.15, 0.12, 0.23]) }; }
const bkM = [6, 20];                                                          // the heart of the lesion that is cut open
function bkCam1(t) { const w = (t - bt(62)) / (bt(66) - bt(62)), e = smooth(w), g = easeIn(clamp((t - 28.60) / 0.518), 2.2); return { ch: lerp(1720, 1450, e) - 160 * g, cu: lerp(-200, 60, e) * (1 - g), z: lerp(1.0, 1.12, e) + 0.34 * g, x: 540 + lerp(26, -10, e) + 3 * Math.sin(t * 2.3), y: lerp(930, 850, e) + 40 * g + 4 * Math.sin(t * 3.1) }; }
sh(bt(62), bt(66), (ctx, t, u) => { const S = BK.S1, L = bkSun(t), cam = bkCam1(t), gs = 0.35 + 0.65 * hitEnv(t, [28.235], 0.22, 0.10), go = 0.4 + 0.6 * smooth((t - 28.0) / 0.25) * (1 - smooth((t - 28.6) / 0.4)), TT_ = [performance.now()]; bkSkinRelief(S, bkAge(t), { goose: go, pulse: kickE(t, 0.14) }); TT_.push(performance.now()); bkSkinLight(S, L); TT_.push(performance.now());
    bkRoomDraw(ctx, L, { x: 30 - 60 * u, y: -62 + 34 * u - 60 * smooth((u - 1.2) / 0.56), z: 1.06 + 0.03 * u }); const A = bkSkinDraw(ctx, S, cam); TT_.push(performance.now()); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(A, 0, 0, W, H); bkEdge(ctx, 10, 0.80); bkHairs(ctx, S, cam, t, L, { goose: go, lit: 1 - 0.5 * L.dusk }); TT_.push(performance.now());
    const q = Math.round(W * BK_SS), ed = x => { const a = BK.top; let m = 0; for (let i = 0; i < 40; i++) m += a[clamp(Math.round(x * BK_SS) + i * 3, 0, q - 1)]; return m / 40 / BK_SS; }, l = ed(10), r = ed(990); bkFocus(ctx, [l - 30, r - 30, 210], [1420, 1880]); TT_.push(performance.now());
    if (window.BKLOG) console.error('relief light draw hair focus', TT_.slice(1).map((q, i) => (q - TT_[i]) | 0).join(' '));
}, { vig: 0.40, grade: 'close', grain: 0.06 });

// ---------------------------------------------------------------- B2: a line runs through the crust, the near half sinks away, and we look into the skin
const BK_DRY = [29.559, 29.779, 30.000, 30.110, 30.221, 30.331];
const bkAge2 = t => { let a = 0.60; BK_DRY.forEach((q, i) => a += [0.05, 0.07, 0.08, 0.08, 0.07, 0.05][i] * easeOut(clamp((t - q + 0.02) / 0.16), 2)); return Math.min(1, a + 0.02 * clamp((t - 29.118) / 0.4)); };
function bkCam2(t) { const a = bkCam1(bt(66) - 1e-4), T0 = 29.118, e = smooth((t - T0) / 0.62), g = smooth((t - 29.55) / 0.95), z = lerp(lerp(a.z, 1.72, e), 2.12, g); return { ch: lerp(a.ch, 400, smooth((t - T0 - 0.02) / 0.85)), cu: 0, z, x: lerp(a.x, 536, e) + 8 * Math.sin((t - T0) * 1.9), y: lerp(lerp(a.y, 470, e), 372, g) + 3 * Math.sin(t * 2.9) }; }
sh(bt(66), bt(69), (ctx, t, u) => { const S = BK.S2, cam = bkCam2(t), L = Object.assign(bkSun(t), {}), c2 = Object.assign({}, cam, { z: cam.z / BK_Z2 }), age = n => n === 0 ? bkAge2(t) : bkAge(t)(n), jc = Math.round(S.jOf(BK_VC)), kick = kickE(t, 0.14), T_ = [performance.now()], tick = () => T_.push(performance.now());
    S.ja = jc; S.jb = S.nz - 1; bkSkinRelief(S, age, { goose: 0.3, pulse: kick }); tick(); bkSkinLight(S, L); tick();
    bkRoomDraw(ctx, L, { x: 0, y: -90 - 60 * u, z: 1.09 + 0.05 * u });
    const A = 0.10 + 0.90 * smooth((t - 29.12) / 1.05), l = bkLife(age(0)), G = bkGeo(S, c2, A), q = { A, cr: l.cr, dead: clamp(l.dk * 0.55 + l.cr * 0.55), kick, goose: 0.4 };
    // the plate, only below the edge of the cut
    { const P = pooled('bkPlate', W, H), p = P.getContext('2d'); bkPlateDraw(p, G, t, q); p.globalCompositeOperation = 'destination-in'; const E = []; for (let x = -20; x <= 1100; x += 6) E.push([x, G.top(G.U(x))[1] - 3]); p.beginPath(); E.forEach((z, i) => i ? p.lineTo(z[0], z[1]) : p.moveTo(z[0], z[1])); p.lineTo(1100, 2000); p.lineTo(-20, 2000); p.closePath(); p.fillStyle = '#000'; p.fill(); p.globalCompositeOperation = 'source-over'; tick();
        const I = bkSkinDraw(ctx, S, c2); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(I, 0, 0, W, H); bkEdge(ctx, 9, 0.8); bkHairs(ctx, S, c2, t, L, { goose: 0.4 }); ctx.drawImage(P, 0, 0);
        ctx.fillStyle = 'rgba(28,9,13,0.95)'; for (let i = 0; i < E.length - 12; i += 9) { const w = 1.6 + 2.6 * bkN(i / 13, 5, 5); gzRib(ctx, E.slice(i, i + 12), w * 0.7, w, w * 0.7); } ctx.fillStyle = 'rgba(255,226,180,0.8)'; for (let i = 0; i < E.length - 12; i += 14) gzRib(ctx, E.slice(i, i + 10).map(z => [z[0], z[1] + 4]), 0.4, 2.4, 0.4); }
    tick();
    if (window.BKLOG) console.error('relief light plate draw', T_.slice(1).map((q, i) => (q - T_[i]) | 0).join(' '));
}, { vig: 0.42, grade: 'close', grain: 0.06 });
