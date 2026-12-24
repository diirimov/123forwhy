// SYPHILIS, THE GREAT IMITATOR · the title, the narration's subtitle (word by word, as spoken), the captions
'use strict';
// ---------------------------------------------------------------- the title: letters of old gold and ivory; SYPHILIS in lacquer red with a gilt edge
const TT = {};
function ttGlyphs(word, px, sp, c, o = {}) { const f = `900 ${px}px Cinzel`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = 44, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.5) + 2 * pad), g = k.getContext('2d'), by = pad + px * 1.05; g.font = f; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.lineWidth = Math.max(9, px * 0.115); g.strokeStyle = '#0a0308'; g.strokeText(ch, pad, by); g.shadowColor = 'transparent'; if (o.edge) { g.lineWidth = Math.max(4, px * 0.052); g.strokeStyle = lg(g, 0, by - px * 0.78, 0, by + px * 0.06, o.edge); g.strokeText(ch, pad, by); g.lineWidth = Math.max(1.5, px * 0.014); g.strokeStyle = '#2a0608'; g.strokeText(ch, pad, by); } g.fillStyle = 'rgba(30,6,8,0.9)'; g.fillText(ch, pad + 2.4, by + 2.8); g.fillStyle = '#fff6e4'; g.fillText(ch, pad - 1.8, by - 2); g.fillStyle = lg(g, 0, by - px * 0.78, 0, by + px * 0.06, c); g.fillText(ch, pad, by); G.push({ k, x, w, pad, by }); } x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
const TC = { bone: [[0, '#fffaf0'], [0.45, '#f0dcb4'], [0.55, '#c89a5a'], [1, '#7a4a22']], blood: [[0, '#ffd8c4'], [0.32, '#f4604a'], [0.6, '#c81c20'], [1, '#5a0610']], gilt: [[0, '#fff2c0'], [0.5, '#e0a848'], [1, '#8a5418']] };
function textInit() { TT.a = ttGlyphs('SYPHILIS', 214, 2, TC.blood, { edge: TC.gilt }); TT.b = ttGlyphs('THE GREAT', 98, 12, TC.bone); TT.c = ttGlyphs('IMITATOR', 128, 14, TC.bone); }
function ttWord(ctx, G, y, o = {}) { const n = G.length, fit = Math.min(1, (o.max ?? 940) / G.tot); G.forEach((q, i) => { const a = o.in ? o.in(i, n) : 1, s = fit * (1 + (o.big ?? 0.25) * (1 - a)); if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.5) * (o.a ?? 1); ctx.translate(W / 2 + q.cx * fit, y + (o.dy ? o.dy(i) : 0)); ctx.scale(s, s); ctx.drawImage(q.k, -q.w / 2 - q.pad, -q.by); ctx.restore(); }); return { fit, top: y - G.px * fit * 0.72 }; }
const TTL = { a: st(3, 0), out: 6.50 };
POSTFN.push((ctx, t) => { if (t < TTL.a - 0.001 || t > TTL.out + 0.2) return; const u = t - TTL.a, out = 1 - smooth(span(t, TTL.out, TTL.out + 0.17)), pop = (q, d = 0.012) => i => easeOut(clamp((t - q + 0.014 - i * d) / 0.14), 3), k = 1 + 0.018 * Math.min(1, u / 2.7) + 0.012 * kickE(t, 0.10);
    ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k); ctx.translate(-W / 2, -560); { const g = ctx.createRadialGradient(540, 560, 60, 540, 560, 640); g.addColorStop(0, `rgba(10,2,12,${0.50 * out * smooth(u / 0.2)})`); g.addColorStop(1, 'rgba(10,2,12,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, 1400); }
    const fl = i => 3.0 * Math.sin(t * 1.9 + i * 0.55);
    // two of them drill past, under the letters and between the lines
    const g1 = span(t, 4.0, 6.7), g2 = span(t, 4.75, 6.75); if (out > 0.02 && g1 > 0 && g1 < 1) { ctx.save(); ctx.globalAlpha = out; tpGerm(ctx, lerp(-260, 1240, g1), lerp(948, 892, g1) + 8 * Math.sin(t * 3), -0.04, 430, { ph: t * 1.7, flex: 0.10, fl: t * 0.4, coils: 10 }); ctx.restore(); }
    ttWord(ctx, TT.a, 512, { a: out, in: pop(st(3, 0), 0.010), max: 968, big: 0.45, dy: fl }); ttWord(ctx, TT.b, 660, { a: out, in: pop(st(3, 6)), max: 620, dy: i => 2 * Math.sin(t * 1.7 + i) }); ttWord(ctx, TT.c, 806, { a: out, in: pop(st(3, 8)), max: 850, dy: i => 2 * Math.sin(t * 1.6 + i + 2) });
    if (out > 0.02 && g2 > 0 && g2 < 1) { ctx.save(); ctx.globalAlpha = out; tpGerm(ctx, lerp(1330, -240, g2), lerp(560, 556, g2) + 4 * Math.sin(t * 2.6), Math.PI, 260, { ph: t * 1.8, flex: 0.12, fl: t * 0.5, coils: 9 }); ctx.restore(); }
    ctx.restore(); });
// ---------------------------------------------------------------- the one spoken line
const NARR = { t0: 0.10, len: 3.51 }, RD = '#ff5a46', GD = '#f2c063';
{ const w = q => q.map(v => NARR.t0 + v - 0.03); cap(0.06, 1.42, ['In the 1800s,'], ['1800s'], { hlCol: GD, size: 74, wordTimes: [w([0.0, 0.12, 0.26])] }); cap(1.55, 3.62, ['syphilis was spreading', 'across Europe.'], ['syphilis'], { hlCol: RD, size: 70, wordTimes: [w([1.48, 1.98, 2.12]), w([2.62, 2.96])] }); }
cap(7.42, 10.40, ['Syphilis can spread', 'through intimate contact.'], ['Syphilis'], { hlCol: RD });
cap(10.70, 12.07, ['Weeks later...'], ['later'], { hlCol: GD });
cap(12.36, 14.06, ['A painless', 'sore appeared.'], ['painless'], { hlCol: RD, y: 1520 });
// ---------------------------------------------------------------- 15 to 62 seconds
cap(16.50, 18.95, ['The sore healed', 'on its own.'], ['healed'], { hlCol: GD });
cap(19.25, 21.60, ['He thought', 'he was fine.'], ['fine'], { hlCol: GD });
cap(23.60, 25.18, ['Then came', 'the rash.'], ['rash'], { hlCol: RD });
cap(26.28, 27.42, ['Fever.'], ['Fever'], { hlCol: RD, size: 92 });
cap(27.62, 28.76, ['Fatigue.'], ['Fatigue'], { hlCol: '#c9d6dc', size: 92 });
cap(29.00, 30.54, ['Patchy', 'hair loss.'], ['hair', 'loss'], { hlCol: RD, size: 84 });
cap(31.00, 33.90, ['Then the symptoms', 'disappeared.'], ['disappeared'], { hlCol: GD });
cap(36.12, 38.66, ['BUT THE INFECTION', 'REMAINED.'], ['REMAINED'], { hlCol: RD, size: 88 });
cap(38.92, 40.44, ['Years passed.'], ['Years'], { hlCol: GD, size: 78 });
cap(40.70, 43.00, ['He felt', 'completely healthy.'], ['healthy'], { hlCol: GD });
cap(43.28, 45.70, ['20 YEARS LATER'], ['20'], { hlCol: GD, size: 96 });
cap(46.05, 48.60, ['Without treatment,', 'syphilis can damage...'], ['damage'], { hlCol: RD });
cap(48.76, 49.82, ['The brain.'], ['brain'], { hlCol: RD, size: 92 });
cap(50.02, 51.38, ['The nervous', 'system.'], ['nervous', 'system'], { hlCol: RD, size: 88 });
cap(51.60, 52.94, ['The heart.'], ['heart'], { hlCol: RD, size: 92 });
cap(53.30, 55.50, ['He thought', 'he was cured.'], ['cured'], { hlCol: GD });
cap(55.76, 57.42, ['HE WAS WRONG.'], ['WRONG'], { hlCol: RD, size: 96 });
cap(57.72, 59.52, ['Today, syphilis', 'is curable.'], ['curable'], { hlCol: '#7fe0c0' });
cap(59.64, 61.50, ['Penicillin can cure', 'the infection.'], ['Penicillin'], { hlCol: '#7fe0c0' });
