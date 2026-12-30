// AACHEN 1374 · captions and title: the house system (stage.js: Inter 800, white, one accent, 12 px outline, shadow, dark band; Cinzel gold for the title), inside the TikTok / Shorts safe zone
'use strict';
function textInit() {}
const ARED = '#ff5a46', AGOLD = '#f2c063';
cap(0.80, 1.98, ['IN 1374,'], ['1374'], { size: 80 });
cap(2.12, 2.98, ['A MYSTERIOUS', 'PLAGUE'], ['PLAGUE'], { size: 74, hlCol: ARED });
cap(3.12, 4.23, ['FORCED PEOPLE', 'TO DANCE'], ['DANCE'], { size: 74 });
cap(4.37, 5.30, ['UNTIL THEY', 'COLLAPSED'], ['COLLAPSED'], { size: 74, hlCol: ARED });
cap(7.30, 8.80, ["THEY COULDN'T", 'STOP'], ['STOP'], { size: 78, hlCol: ARED });
cap(9.02, 10.66, ['FOR HOURS'], ['HOURS'], { size: 84 });
cap(13.44, 15.2, ['UNTIL THEY', 'COLLAPSED'], ['COLLAPSED'], { size: 78, hlCol: ARED });
// the place and the year: gold Cinzel in the open sky, letter by letter on the sixteenths of the drop
POSTFN.push((ctx, t) => { const t0 = 5.62, t1 = 6.86; if (t < t0 || t > t1 + 0.22) return; const out = 1 - easeIn(clamp((t - t1) / 0.22), 2), row = (s, y, px, gap, T0, st) => { ctx.font = `700 ${px}px Cinzel`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const w = [...s].map(c => ctx.measureText(c).width + gap), tw = w.reduce((a, b) => a + b, -gap); let x = W / 2 - tw / 2; [...s].forEach((c, i) => { const u = clamp((t - T0 - i * st) / 0.20), e = easeOut(u, 3), a = clamp(u * 2.2) * out, k = 1 + 0.35 * (1 - e); if (a > 0.004) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x + (w[i] - gap) / 2, y - px * 0.35 - 26 * (1 - e)); ctx.scale(k, k); const X = -(w[i] - gap) / 2, Y = px * 0.35; ctx.shadowColor = 'rgba(30,8,24,0.75)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.085; ctx.strokeStyle = 'rgba(38,12,28,0.92)'; ctx.strokeText(c, X, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - px * 0.74, 0, Y); g.addColorStop(0, '#fff6d4'); g.addColorStop(0.48, '#f6cc6c'); g.addColorStop(0.52, '#e6ac44'); g.addColorStop(1, '#a86a22'); ctx.fillStyle = g; ctx.fillText(c, X, Y); ctx.restore(); } x += w[i]; }); return tw; };
    row('AACHEN', 372, 182, 6, t0, JB / 8); const tw = row('1374', 496, 96, 14, t0 + JB * 0.75, JB / 8), k = easeOut(clamp((t - t0 - JB) / 0.35), 3) * out; if (k > 0) { ctx.globalAlpha = k; for (const d of [-1, 1]) { const x0 = W / 2 + d * (tw / 2 + 34), x1 = x0 + d * 150 * k; line(ctx, [[x0, 462], [x1, 462]], 9, 'rgba(38,12,28,0.85)'); line(ctx, [[x0, 462], [x1, 462]], 3.5, '#f2c063'); ctx.save(); ctx.translate(x0, 462); ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(38,12,28,0.9)'; ctx.fillRect(-10, -10, 20, 20); ctx.fillStyle = '#f6cc6c'; ctx.fillRect(-6, -6, 12, 12); ctx.restore(); } } });
