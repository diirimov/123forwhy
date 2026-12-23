// THE WEREWOLF MEDICINE · the driver: shot table on the score, grade per scene, captions, title, loop.
'use strict';
// [in, out, lines, accent words, options]
const WRED = '#ff6a50';
const WCAPS = [
    [wt(3, 9), wt(4, 13), ['The syrup was meant', 'for acid reflux.'], ['acid', 'reflux'], { y: 1450 }],
    [wt(5, 1), wt(6, 7), ['About three weeks later,', 'something changed.'], ['three', 'weeks'], { y: 1500 }],
    [wt(7, 1), wt(8, 5), ['It often began', 'on the face.'], ['face']],
    [wt(8, 7), wt(9, 7), ['Then the arms', 'and the legs.'], ['arms', 'legs'], { y: 1500 }],
    [wt(10, 1), wt(11, 0), ['No one could', 'explain it.'], ['explain'], { y: 1480 }],
    [wt(11, 2), wt(12, 12), ['Doctors suspected', 'a rare disorder.'], ['rare', 'disorder'], { y: 1480 }],
    [wt(13, 1), wt(14, 1), ['Then more children', 'arrived.'], ['more', 'children'], { y: 1470 }],
    [wt(15, 1), wt(16, 5), ['Something was waking', 'their hair follicles.'], ['waking'], { y: 1480 }],
    [wt(17, 1), wt(18, 5), ['Resting hairs', 'began to grow.'], ['grow'], { y: 1500 }],
    [wt(19, 2), wt(20, 0), ['The cases crossed', 'three regions of Spain.'], ['three', 'regions'], { y: 1500 }],
    [wt(20, 2), wt(21, 0) - 0.12, ['Every child had taken', 'the same syrup.'], ['same', 'syrup'], { y: 1560 }],
    [wt(21, 7), wt(22, 6), ['But inside was', 'minoxidil.'], ['minoxidil'], { y: 1550, hlCol: WRED }],
    [wt(22, 8), wt(23, 5), ['A drug for', 'hair loss.'], ['hair', 'loss'], { y: 1540 }],
    [wt(23, 7), wt(24, 5), ['A supplier had put', 'the wrong label on it.'], ['wrong', 'label'], { y: 1550, hlCol: WRED }],
    [wt(24, 6.5), wt(25, 1), ['Pharmacies mixed it', 'into babies’ syrup.'], ['babies’', 'syrup'], { y: 1550 }],
    [wt(25, 3), wt(26, 1), ['July 2019: Spain', 'recalled the batches.'], ['recalled'], { y: 1570 }],
    [wt(26, 3), wt(27, 3), ['At least 23 children', 'grew excess hair.'], ['23', 'children'], { y: 1560 }],
    [wt(27, 5), wt(28, 6), ['Without the drug,', 'the hair began to go.'], ['began', 'to', 'go'], { y: 1520 }],
    [wt(28, 8), wt(29, 13), ['No lasting harm', 'was expected.'], ['No', 'lasting', 'harm'], { y: 1540 }],
    [wt(30, 0.5), wt(30, 8.4), ['No curse.', 'No monster.'], ['curse', 'monster'], { y: 1540, size: 80 }],
    [wt(30, 9.2), wt(31, 9), ['Just the', 'wrong label.'], ['wrong', 'label'], { y: 1540, size: 86, hlCol: WRED }],
];
const WS = [];                                                   // [bar, step, fn, grade]
const ws = (b, s, fn, G = {}) => WS.push([wt(b, s), fn, G]);
const G_NIGHT = { grade: 'rgba(40,56,120,0.20)', vig: 0.62, grain: 0.075 }, G_HOME = { grade: 'rgba(120,74,44,0.13)', vig: 0.46, grain: 0.07 }, G_CLIN = { grade: 'rgba(60,100,120,0.12)', vig: 0.48, grain: 0.07 }, G_DARK = { grade: 'rgba(70,44,90,0.18)', vig: 0.66, grain: 0.078 }, G_SKIN = { grade: 'rgba(130,40,50,0.14)', vig: 0.6, grain: 0.06 }, G_SUN = { grade: 'rgba(140,96,50,0.12)', vig: 0.36, grain: 0.066 };
async function wmReady(only) { for (const [n, u] of [['Cinzel', 'Cinzel-VF.ttf'], ['Inter', 'Inter-VF.ttf']]) { const f = new FontFace(n, `url(${window.WM_ROOT || ''}assets/fonts/${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); } initPost(); txInit(); wmCaptions(); if (typeof wmTable === 'function') wmTable(); WS.sort((a, b) => a[0] - b[0]); WS.forEach(([a, fn, G], i) => shot(a, i + 1 < WS.length ? WS[i + 1][0] : WEND, fn, { G })); }
const wmShotAt = t => SHOTS.find(q => t >= q.a - 1e-6 && t < q.b - 1e-6) || SHOTS[SHOTS.length - 1];
const WOVER = [];                                                // [t0, t1, fn]: drawn over everything but the captions
window.renderFrame = t => { _litN = 0; const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const s = wmShotAt(t); if (s) { ctx.save(); s.fn(ctx, t); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; for (const [a, b, fn] of WOVER) if (t >= a && t < b) { ctx.save(); fn(ctx, t); ctx.restore(); } post(ctx, t, typeof s.G === 'function' ? s.G(t) : s.G); } wmTitle(ctx, t, WTIT); if (!window.NOCAP) for (const c of CAPS) drawCaption(ctx, t, c); };
