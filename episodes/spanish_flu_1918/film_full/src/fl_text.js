// THE SPANISH FLU · title (the channel's bevelled capitals: bone and blood), the narrator's subtitle word by word, the captions of the brief
'use strict';
const TT = {}, TTC = { bone: [[0, '#fffdf4'], [0.36, '#f6ead0'], [0.52, '#e2c892'], [0.60, '#a67c46'], [0.84, '#e6cb94'], [1, '#6e4a26']], blood: [[0, '#ffb09a'], [0.24, '#f2553c'], [0.50, '#c81e1c'], [0.58, '#8a0f14'], [0.82, '#d43a2a'], [1, '#4c060c']] };
function ttGlyphs(word, px, sp, c, edge) { const f = `900 ${px}px Cinzel`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width, pad = 60, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.35) + 2 * pad), g = k.getContext('2d'), by = pad + px; g.font = f; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.95)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.lineWidth = Math.max(12, px * 0.11); g.strokeStyle = '#0a0408'; g.strokeText(ch, pad, by); g.strokeText(ch, pad, by); g.shadowColor = 'transparent';
        g.lineWidth = Math.max(6, px * 0.058); g.strokeStyle = lg(g, 0, by - px * 0.74, 0, by + px * 0.04, edge); g.strokeText(ch, pad, by); for (let i = 6; i > 0; i--) { g.fillStyle = '#1a0608'; g.fillText(ch, pad + i * 0.7, by + i); } g.lineWidth = px * 0.030; g.strokeStyle = lg(g, 0, by - px * 0.74, 0, by, c); g.strokeText(ch, pad, by); g.fillStyle = '#fffef8'; g.fillText(ch, pad - 1.8, by - 2.4); g.fillStyle = lg(g, 0, by - px * 0.72, 0, by + px * 0.01, c); g.fillText(ch, pad, by);
        G.push({ k, x, w, pad, by }); x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
function textInit() { const e1 = [[0, '#8c2a26'], [0.5, '#5a1016'], [1, '#2c0408']], e2 = [[0, '#fff2d6'], [0.5, '#d8b070'], [1, '#6c4422']]; TT.a = ttGlyphs('SPANISH', 176, 2, TTC.bone, e1); TT.b = ttGlyphs('FLU', 330, 6, TTC.blood, e2); }
const TTL = { a: bt(9), b: bt(9) + 0.10, out: bt(12.02) };
// letters fall onto the picture: big, then exactly in place, with one short tremor. When the camera dives into her eye it flies through the word
POSTFN.push((ctx, t) => { if (t < TTL.a || t > TTL.out + 0.36) return; const o = clamp((t - TTL.out) / 0.34), S = 1 + 0.012 * (t - TTL.a) + 1.9 * o * o * o + 0.55 * o * o, al = 1 - smooth(clamp((o - 0.25) / 0.75)), row = (G, q, y, w, d) => { const fit = w / G.tot; G.forEach((g, i) => { const u = t - q - i * d; if (u < 0) return; const a = clamp(u / 0.085), z = 1 + 0.9 * (1 - a) ** 2 + 0.05 * Math.exp(-u / 0.07) * Math.sin(u * 60), k = Math.exp(-u / 0.16), jx = 5 * k * Math.sin(u * 95 + i * 2), jy = 6 * k * Math.sin(u * 80 + i); ctx.save(); ctx.globalAlpha = clamp(a * 1.6) * al; ctx.translate(W / 2 + g.cx * fit + jx, y + jy); ctx.scale(fit * z, fit * z); ctx.drawImage(g.k, -g.w / 2 - g.pad, -g.by + G.px * 0.36); ctx.restore(); }); };
    ctx.save(); ctx.translate(W / 2, 640); ctx.scale(S, S); ctx.translate(-W / 2, -640); { const a = 0.55 * al * smooth(clamp((t - TTL.a) / 0.12)); ctx.fillStyle = lg(ctx, 0, 120, 0, 700, [[0, 'rgba(6,4,14,0)'], [0.3, `rgba(6,4,14,${a})`], [0.7, `rgba(6,4,14,${a})`], [1, 'rgba(6,4,14,0)']]); ctx.fillRect(-600, 120, 2300, 580); }
    row(TT.a, TTL.a, 268, 850, 0.012); row(TT.b, TTL.b, 478, 640, 0.045); ctx.restore(); });
const RD = '#ff5a46', GD = '#f2c063', BL = '#93a9e6';
cap(0.21, 1.33, ['In 1918,'], ['1918'], { hlCol: GD, size: 84, wordTimes: [[0.21, 0.28]] });
cap(1.38, 2.72, ['a deadly flu', 'started'], ['deadly', 'flu'], { hlCol: RD, size: 78, wordTimes: [[1.36, 1.42, 1.82], [2.34]] });
cap(2.79, 3.85, ['turning people', 'BLUE.'], ['BLUE'], { hlCol: BL, size: 84, wordTimes: [[2.79, 3.15], [3.515]] });
cap(5.86, 7.39, ['PHILADELPHIA', 'SEPTEMBER 28, 1918'], ['PHILADELPHIA'], { hlCol: GD, size: 80 });
cap(7.62, 9.16, ['200,000 PEOPLE', 'GATHERED HERE'], ['200000'], { hlCol: GD, size: 84 });
cap(10.28, 11.80, ['THE VIRUS WAS', 'ALREADY HERE'], ['VIRUS'], { hlCol: RD, size: 88 });
cap(12.02, 14.05, ['DAYS LATER...'], [], { size: 88 });
// ---------------------------------------------------------------- 15 to 60 s
cap(15.35, 18.60, ['HOSPITALS WERE', 'OVERWHELMED'], ['OVERWHELMED'], { hlCol: RD, size: 86 });
cap(19.30, 22.80, ['EVEN HEALTHY', 'YOUNG ADULTS'], ['HEALTHY'], { hlCol: GD, size: 88 });
cap(24.30, 26.72, ['SEVERE PNEUMONIA'], ['PNEUMONIA'], { hlCol: RD, size: 86 });
cap(28.75, 31.62, ['FLUID FILLED', 'THE AIR SACS'], ['FLUID'], { hlCol: RD, size: 88 });
cap(32.45, 35.52, ['NOT ENOUGH OXYGEN'], ['OXYGEN'], { hlCol: BL, size: 86 });
cap(36.00, 39.08, ['THEIR LIPS', 'TURNED BLUE'], ['BLUE'], { hlCol: BL, size: 90 });
cap(39.95, 43.90, ['EVERY BREATH', 'WAS A STRUGGLE'], ['STRUGGLE'], { hlCol: RD, size: 86 });
cap(44.95, 47.90, ['PUBLIC GATHERINGS', 'WERE BANNED'], ['BANNED'], { hlCol: RD, size: 84 });
cap(48.85, 51.90, ['AROUND 500 MILLION', 'INFECTED'], ['500', 'MILLION'], { hlCol: GD, size: 84 });
cap(52.65, 55.80, ['AT LEAST 50 MILLION', 'DIED WORLDWIDE'], ['50', 'MILLION'], { hlCol: RD, size: 82 });
