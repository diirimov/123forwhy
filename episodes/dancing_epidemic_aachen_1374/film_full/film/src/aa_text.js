// AACHEN 1374 · captions, the house system (stage.js: Inter 800, white, one accent, 12 px outline, shadow, dark band; Cinzel gold for the place name), inside the TikTok / Shorts safe zone
'use strict';
function textInit() {}
const ARED = '#ff5a46', AGOLD = '#f2c063';
const CY = 1452;                                                         // under the feet, above the phone's own texts
const capB = (a, b, lines, hl, o = {}) => cap(bt(a), bt(b), lines, hl, Object.assign({ size: 70, y: CY }, o));
cap(0.06, 1.42, ['IN 1374,'], ['1374'], { size: 92, y: CY });
cap(1.53, 3.02, ["PEOPLE COULDN'T", 'STOP DANCING.'], ["COULDNT", "COULDN'T", 'STOP'], { size: 74, y: CY, hlCol: ARED });
capB(18.4, 26.4, ['SOME DANCED', 'FOR HALF A DAY'], ['HALF', 'A', 'DAY']);
capB(30.2, 34.7, ['MUSCLES WORKED', 'CONTINUOUSLY'], ['CONTINUOUSLY']);
capB(35.2, 39.7, ['HEART RATE', 'INCREASED'], ['INCREASED'], { hlCol: ARED });
capB(40.2, 44.6, ['BREATHING', 'BECAME FASTER'], ['FASTER']);
capB(47.0, 55.5, ['SOME COLLAPSED', 'FROM EXHAUSTION'], ['COLLAPSED'], { hlCol: ARED });
capB(56.3, 60.6, ['SOME REPORTED SEVERE', 'ABDOMINAL PAIN'], ['ABDOMINAL', 'PAIN'], { hlCol: ARED });
capB(61.3, 66.7, ['PEOPLE WRAPPED CLOTH', 'AROUND THEIR WAISTS'], ['CLOTH']);
capB(67.3, 71.9, ['SOME DESCRIBED', 'TERRIFYING VISIONS'], ['VISIONS'], { hlCol: ARED });
capB(73.0, 78.4, ['A SEA OF BLOOD'], ['BLOOD'], { size: 84, hlCol: ARED });
capB(86.3, 92.6, ['SOME BELIEVED', 'THEY WERE POSSESSED'], ['POSSESSED'], { hlCol: ARED });
capB(98.3, 103.7, ['THE DANCING SPREAD', 'TO OTHER CITIES'], ['OTHER', 'CITIES']);
capB(104.2, 106.85, ['ONE CHRONICLER REPORTED'], ['CHRONICLER'], { size: 62 });
capB(107.2, 111.6, ['OVER 500 DANCERS', 'IN COLOGNE ALONE'], ['500'], { size: 74 });
capB(112.3, 115.1, ['WHAT CAUSED IT?'], ['CAUSED'], { size: 84 });
capB(115.4, 120.3, ['ONE THEORY BLAMES', 'EXTREME STRESS'], ['EXTREME', 'STRESS']);
capB(120.6, 124.65, ['MASS PSYCHOGENIC', 'ILLNESS?'], ['ILLNESS'], { hlCol: ARED });
capB(125.6, 132.2, ['THE EXACT CAUSE', 'REMAINS UNKNOWN'], ['UNKNOWN']);
// the place: gold Cinzel in the open sky, a letter on every sixteenth of the drop; under it a rule that opens from a lozenge
POSTFN.push((ctx, t) => { const t0 = bt(7.35), t1 = bt(11.45); if (t < t0 || t > t1 + 0.22) return; const out = 1 - easeIn(clamp((t - t1) / 0.22), 2), row = (s, y, px, gap, T0, st) => { ctx.font = `700 ${px}px Cinzel`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const w = [...s].map(c => ctx.measureText(c).width + gap), tw = w.reduce((a, b) => a + b, -gap); let x = W / 2 - tw / 2; [...s].forEach((c, i) => { const u = clamp((t - T0 - i * st) / 0.20), e = easeOut(u, 3), a = clamp(u * 2.2) * out, k = 1 + 0.35 * (1 - e); if (a > 0.004) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x + (w[i] - gap) / 2, y - px * 0.35 - 26 * (1 - e)); ctx.scale(k, k); const X = -(w[i] - gap) / 2, Y = px * 0.35; ctx.shadowColor = 'rgba(30,8,24,0.75)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.085; ctx.strokeStyle = 'rgba(38,12,28,0.92)'; ctx.strokeText(c, X, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - px * 0.74, 0, Y); g.addColorStop(0, '#fff6d4'); g.addColorStop(0.48, '#f6cc6c'); g.addColorStop(0.52, '#e6ac44'); g.addColorStop(1, '#a86a22'); ctx.fillStyle = g; ctx.fillText(c, X, Y); ctx.restore(); } x += w[i]; }); return tw; };
    const tw = row('AACHEN', 286, 186, 8, t0, JB / 4), k = easeOut(clamp((t - t0 - JB * 0.75) / 0.5), 3) * out, y = 338; row('SUMMER OF 1374', 432, 80, 4, t0 + JB * 1.65, JB / 16); if (k > 0) { ctx.globalAlpha = k; const L = tw * 0.47 * k; for (const [w, c] of [[11, 'rgba(38,12,28,0.80)'], [4, '#f2c063']]) for (const d of [-1, 1]) { ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(W / 2 + d * 38, y); ctx.lineTo(W / 2 + d * L, y); ctx.stroke(); } for (const d of [-1, 0, 1]) { const r = d ? 6 : 13, x0 = W / 2 + d * (d ? L + 16 : 0); ctx.save(); ctx.translate(x0, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(38,12,28,0.9)'; ctx.fillRect(-r - 4, -r - 4, 2 * r + 8, 2 * r + 8); ctx.fillStyle = '#f6cc6c'; ctx.fillRect(-r, -r, 2 * r, 2 * r); if (!d) { ctx.fillStyle = '#8c2434'; ctx.fillRect(-6, -6, 12, 12); } ctx.restore(); } } });
