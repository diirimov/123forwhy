// THE FIRE THAT NEVER EXISTED · the captions: the narrator's line in three blocks, the captions of the brief, the slam of the shout, the last sentence. House caption system (stage.js: Inter 800, outline, shadow, band)
'use strict';
function textInit() {}
const IRED = '#f0242c';
cap(0.15, 1.26, ['IN 1913'], [], { size: 104 });
cap(1.48, 1.92, ['ONE WORD'], ['ONE', 'WORD'], { hlCol: IRED, size: 112, wordTimes: [[1.48, 1.63]] });
cap(2.03, 3.62, ['KILLED', '73 PEOPLE'], ['73', 'PEOPLE'], { hlCol: IRED, size: 108, wordTimes: [[2.03], [2.33, 3.03]] });
cap(3.98, 5.06, ['CHRISTMAS EVE', '1913'], [], { size: 92 });
cap(5.20, 6.34, ['CALUMET, MICHIGAN'], [], { size: 88 });
cap(7.02, 8.98, ['HUNDREDS GATHERED', 'FOR CHRISTMAS'], [], { size: 88 });
cap(18.24, 20.42, ['EVERYONE RUSHED', 'FOR THE EXIT'], ['EXIT'], { hlCol: IRED, size: 90 });
cap(bt(50.7), bt(56.6), ['THEY LOST', 'EACH OTHER'], ['LOST'], { hlCol: IRED, size: 100 });
cap(bt(62.7), bt(68.7), ["THE CROWD", "COULDN'T STOP"], ["COULDNT", "STOP"], { hlCol: IRED, size: 96 });
cap(bt(91.7), bt(98.7), ['73 PEOPLE', 'DIED'], ['73'], { hlCol: IRED, size: 108 });
cap(bt(103.6), bt(109.7), ['59 WERE', 'CHILDREN'], ['59'], { hlCol: IRED, size: 108 });
// the last sentence: spoken in pictures, three breaths on three beats, then it stands for more than three seconds
cap(bt(118.5), bt(127), ['THERE WAS', 'NEVER', 'A FIRE.'], ['NEVER'], { hlCol: IRED, size: 118, y: 1330, wordTimes: [[bt(118.5), bt(118.9)], [bt(119.5)], [bt(120.5), bt(120.9)]] });
// FIRE! : falls into the picture on the shout, stands still with a short tremor, is gone before the dark drop
POSTFN.push((ctx, t) => { const u = t - FIRE; if (u < -0.017 || u > 0.86) return; const a = clamp((u + 0.017) / 0.05), o = clamp((u - 0.72) / 0.13), z = 1 + 0.55 * (1 - a) ** 2 + 0.035 * Math.exp(-u / 0.07) * Math.cos(u * 70), k = Math.exp(-u / 0.10), S = 300; ctx.save(); ctx.globalAlpha = clamp(a * 1.4) * (1 - o); const g = lg(ctx, 0, 1130, 0, 1620, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.50)'], [1, 'rgba(0,0,0,0)']]); ctx.fillStyle = g; ctx.fillRect(0, 1130, W, 490); ctx.translate(W / 2 + 9 * k * Math.sin(u * 95), 1380 + 7 * k * Math.sin(u * 80)); ctx.scale(z, z); ctx.font = `900 ${S}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText('FIRE!').width, q = Math.min(1, (W - 210) / w); ctx.scale(q, q); ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10; ctx.lineWidth = 34; ctx.strokeStyle = '#08040a'; ctx.strokeText('FIRE!', 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = lg(ctx, 0, -S * 0.36, 0, S * 0.36, [[0, '#ff5a4c'], [0.5, '#e01c28'], [1, '#a00c1c']]); ctx.fillText('FIRE!', 0, 0); ctx.restore(); });
