// ============================================================================
// NODDING SYNDROME · words. House captions (stage.js: Inter 800, white, one accent, black edge, soft band at y 1390) and the title on the drop
// ============================================================================
'use strict';
const TXG = '#ffc24a', TXR = '#ff7a4e';
function textInit() { }
const NW_ = k => NARR.words[k][1] - 0.03;
cap(0.04, 1.70, ['UGANDA, 2009'], ['2009'], { hlCol: TXG, size: 92 });
cap(1.90, 3.40, ['CHILDREN COULDN’T', 'STOP NODDING'], ['STOP', 'NODDING'], { hlCol: TXR, size: 78, wordTimes: [[NW_(4), NW_(5)], [NW_(6), NW_(7)]] });
cap(7.10, 10.98, ['THOUSANDS OF CHILDREN', 'WERE AFFECTED'], ['THOUSANDS'], { hlCol: TXG, size: 71 });
cap(11.09, 15.4, ['EVEN THE SIGHT OF FOOD', 'COULD TRIGGER A SEIZURE'], ['FOOD', 'SEIZURE'], { hlCol: TXG, size: 71 });
// the title: two words, two beats; it holds while he comes back and falls again behind it
const TTL = { a: NDROP, b: NDROP + 2 * NB, z: NDROP + 6.25 * NB };
POSTFN.push((ctx, t) => { if (t < TTL.a - 0.001 || t > TTL.z + 0.14) return; const out = smooth(span(t, TTL.z, TTL.z + 0.13)), al = 1 - out; ctx.save(); ctx.globalAlpha = al * smooth(span(t, TTL.a, TTL.a + 0.08)); ctx.fillStyle = lg(ctx, 0, 1080, 0, 1720, [[0, 'rgba(14,4,10,0)'], [0.3, 'rgba(14,4,10,0.62)'], [0.72, 'rgba(14,4,10,0.70)'], [1, 'rgba(14,4,10,0.30)']]); ctx.fillRect(0, 1080, W, 840); ctx.restore();
    const word = (s, y, size, t0, c) => { const u = span(t, t0, t0 + 0.13); if (u <= 0) return; const e = backOut(u, 1.3), k = lerp(1.34, 1, e) * (1 + 0.010 * kickE(t, 0.10)); ctx.save(); ctx.globalAlpha = clamp(u * 3) * al; ctx.translate(W / 2, y - 26 * (1 - easeOut(u, 3)) + 10 * out); ctx.scale(k, k); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.lineWidth = 18; ctx.strokeStyle = '#14060a'; ctx.strokeText(s, 0, 0); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = lg(ctx, 0, -size * 0.38, 0, size * 0.38, c); ctx.fillText(s, 0, 0); ctx.restore(); };
    word('NODDING', 1304, 170, TTL.a, [[0, '#fffdf4'], [0.55, '#ffe9bc'], [1, '#ffc865']]); word('SYNDROME', 1452, 140, TTL.b, [[0, '#ffd070'], [0.5, '#ff9a4a'], [1, '#ee5a34']]); });
