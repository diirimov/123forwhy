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
    bkRoomDraw(ctx, L, { x: 60 - 90 * u, y: -190 + 30 * u, z: 1.25 }); const A = bkSkinDraw(ctx, S, cam); TT_.push(performance.now()); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(A, 0, 0, W, H); bkHairs(ctx, S, cam, t, L, { goose: go, lit: 1 - 0.5 * L.dusk }); TT_.push(performance.now());
    const q = Math.round(W * BK_SS), ed = x => { const a = BK.top; let m = 0; for (let i = 0; i < 40; i++) m += a[clamp(Math.round(x * BK_SS) + i * 3, 0, q - 1)]; return m / 40 / BK_SS; }, l = ed(10), r = ed(990); bkFocus(ctx, [l - 30, r - 30, 210], [1420, 1880]); TT_.push(performance.now());
    if (window.BKLOG) console.error('relief light draw hair focus', TT_.slice(1).map((q, i) => (q - TT_[i]) | 0).join(' '));
}, { vig: 0.40, grade: 'close', grain: 0.06 });
