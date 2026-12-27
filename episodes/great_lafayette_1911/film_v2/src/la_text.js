// THE GREAT LAFAYETTE · the title (letters turned over like cards), the narration's subtitle (word by word, as spoken), the captions of the brief
'use strict';
const TT = {};
function ttGlyphs(word, px, sp, c, o = {}) { const f = `400 ${px}px ${o.font || "'Abril Fatface'"}`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = 50, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.5) + 2 * pad), g = k.getContext('2d'), by = pad + px * 1.05; g.font = f; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.92)'; g.shadowBlur = 30; g.shadowOffsetY = 9; g.lineWidth = Math.max(8, px * 0.10); g.strokeStyle = '#12040a'; g.strokeText(ch, pad, by); g.shadowColor = 'transparent';
    g.lineWidth = Math.max(4, px * 0.052); g.strokeStyle = lg(g, 0, by - px * 0.74, 0, by + px * 0.05, [[0, '#c23a4a'], [0.5, '#7a1226'], [1, '#3a0612']]); g.strokeText(ch, pad, by); g.fillStyle = '#2a0610'; g.fillText(ch, pad + 2.6, by + 3.2); g.fillStyle = '#fffbe8'; g.fillText(ch, pad - 1.6, by - 2.2); g.fillStyle = lg(g, 0, by - px * 0.74, 0, by + px * 0.05, c); g.fillText(ch, pad, by);
    // engraved lines in the fat strokes, as on a playbill
    if (o.engrave) { g.save(); g.globalCompositeOperation = 'source-atop'; const e = mkCanvas(k.width, k.height), z = e.getContext('2d'); z.font = f; z.fillStyle = '#000'; z.fillText(ch, pad, by); z.globalCompositeOperation = 'source-in'; z.fillStyle = 'rgba(0,0,0,0)'; z.fillRect(0, 0, e.width, e.height); z.globalCompositeOperation = 'source-over'; z.font = f; z.fillStyle = '#000'; z.fillText(ch, pad, by); z.globalCompositeOperation = 'source-in'; z.strokeStyle = 'rgba(96,44,8,0.30)'; z.fillStyle = 'rgba(0,0,0,0)'; const q = mkCanvas(e.width, e.height), y = q.getContext('2d'); y.strokeStyle = 'rgba(96,44,8,0.34)'; y.lineWidth = 1.5; for (let v = by - px * 0.34; v < by + 6; v += 5.2) { y.beginPath(); y.moveTo(0, v); y.lineTo(e.width, v); y.stroke(); } y.globalCompositeOperation = 'destination-in'; y.font = f; y.fillStyle = '#000'; y.fillText(ch, pad, by); g.drawImage(q, 0, 0); g.restore(); }
    G.push({ k, x, w, pad, by }); } x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
const TC = { gilt: [[0, '#fffbe6'], [0.30, '#ffe9a4'], [0.50, '#f0bf58'], [0.56, '#c8842a'], [0.80, '#eab450'], [1, '#8e5a1a']], ivory: [[0, '#fffdf4'], [0.5, '#f4e4c2'], [1, '#c49a62']] };
function textInit() { TT.a = ttGlyphs('THE GREAT', 104, 13, TC.ivory); TT.b = ttGlyphs('LAFAYETTE', 214, 3, TC.gilt, { engrave: 1 }); }
// inA(i) 0..1: the letter turns over like a card
function ttWord(ctx, G, y, o = {}) { const n = G.length, fit = Math.min(1, (o.max ?? 940) / G.tot); G.forEach((q, i) => { const a = o.in ? o.in(i, n) : 1; if (a <= 0.01) return; const w = Math.sin(clamp(a) * Math.PI / 2), over = a > 1 ? a - 1 : 0; ctx.save(); ctx.globalAlpha = clamp(a * 2.2) * (o.a ?? 1); ctx.translate(W / 2 + q.cx * fit, y + (o.dy ? o.dy(i) : 0) - 26 * (1 - w)); ctx.transform(Math.max(0.02, w), 0.10 * (1 - w), 0, 1, 0, 0); ctx.scale(fit * (1 + 0.05 * over), fit * (1 + 0.05 * over)); ctx.drawImage(q.k, -q.w / 2 - q.pad, -q.by); ctx.restore(); }); return fit; }
const TTL = { a: 4.42, out: 6.62 };
const ttFlour = (ctx, x, y, d, k, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.globalAlpha = a; for (const [w, c] of [[7, '#12040a'], [3.4, '#e6b456']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26 + 250 * k, 0); ctx.stroke(); if (k > 0.6) { const q = (k - 0.6) / 0.4; ctx.beginPath(); ctx.moveTo(276, 0); ctx.bezierCurveTo(276 + 40 * q, 0, 276 + 46 * q, -26 * q, 276 + 22 * q, -22 * q); ctx.stroke(); ctx.beginPath(); ctx.moveTo(250, 0); ctx.bezierCurveTo(250 + 34 * q, 2, 250 + 40 * q, 24 * q, 250 + 16 * q, 20 * q); ctx.stroke(); } } ctx.restore(); };
POSTFN.push((ctx, t) => { if (t < TTL.a - 0.001 || t > TTL.out + 0.2) return; const u = t - TTL.a, out = 1 - smooth(span(t, TTL.out, TTL.out + 0.16)), turn = (q, d) => i => { const v = clamp((t - q - i * d) / 0.20); return v <= 0 ? 0 : v < 1 ? easeOut(v, 2.2) : 1 + 0.6 * Math.exp(-(t - q - i * d - 0.20) / 0.07) * (v >= 1 ? 1 : 0) * 0; }, k = 1 + 0.016 * Math.min(1, u / 2.2) + 0.010 * kickE(t, 0.10), y1 = 366, y2 = 566;
    ctx.save(); ctx.translate(W / 2, 480); ctx.scale(k, k); ctx.translate(-W / 2, -480); { const g = ctx.createRadialGradient(540, 480, 60, 540, 480, 640); g.addColorStop(0, `rgba(16,2,10,${0.62 * out * smooth(clamp(u / 0.22))})`); g.addColorStop(0.55, `rgba(16,2,10,${0.40 * out * smooth(clamp(u / 0.22))})`); g.addColorStop(1, 'rgba(16,2,10,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(0, 480 * 0.42); ctx.scale(1, 0.58); ctx.fillRect(-100, -300, W + 200, 1700); ctx.restore(); }
    ttWord(ctx, TT.a, y1, { a: out, in: turn(TTL.a, 0.018), max: 640 }); ttWord(ctx, TT.b, y2, { a: out, in: turn(TTL.a + 0.13, 0.034), max: 950, dy: i => 2.2 * Math.sin(t * 2.0 + i * 0.7) });
    const f = smooth(clamp((t - TTL.a - 0.36) / 0.34)); if (f > 0) { for (const d of [-1, 1]) ttFlour(ctx, W / 2, y2 + 66, d, f, out); ctx.save(); ctx.globalAlpha = out; laStone(ctx, W / 2, y2 + 66, 13 * f, 0.2, t); ctx.restore(); laStar(ctx, W / 2, y2 + 66, 56, out * f * (0.35 + 0.65 * clapE(t, 0.16)), 0.3 + t * 0.3); }
    // a light runs over the gold once
    const s = clamp((t - 5.30) / 0.62); if (s > 0 && s < 1) { const c = pooled('ttSh', 1080, 330), x = c.getContext('2d'); x.save(); x.translate(0, -y2 + 230); ttWord(x, TT.b, y2, { max: 950, dy: i => 2.2 * Math.sin(t * 2.0 + i * 0.7) }); x.restore(); x.globalCompositeOperation = 'source-in'; const X = lerp(-250, 1330, s); x.fillStyle = lg(x, X - 130, 0, X + 130, 70, [[0, 'rgba(255,250,225,0)'], [0.5, 'rgba(255,252,236,0.75)'], [1, 'rgba(255,250,225,0)']]); x.fillRect(0, 0, 1080, 330); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.65 * out; ctx.drawImage(c, 0, y2 - 230); ctx.restore(); }
    ctx.restore(); });
// ---------------------------------------------------------------- captions. The place and the last word are the brief's; between them the spoken line, as in every episode
const RD = '#ff5a46', GD = '#f2c063';
cap(0.08, 1.24, ['1911 \u2014 SCOTLAND'], ['1911'], { hlCol: GD, size: 78, y: 1512 });
cap(1.38, 2.66, ['a magician died', 'in a theater fire.'], ['fire'], { hlCol: RD, size: 72, wordTimes: [[1.36, 1.36, 1.46], [1.80, 1.90, 1.95, 2.29]] });
cap(2.76, 3.50, ['They found', 'his body'], [], { size: 72, wordTimes: [[2.72, 2.83], [3.09, 3.24]] });
cap(3.60, 3.965, ['TWICE.'], ['TWICE'], { hlCol: RD, size: 124 });
cap(8.66, 10.30, ['A MASTER', 'OF ILLUSION'], ['ILLUSION'], { hlCol: GD, size: 84 });
cap(13.22, 14.92, ['REMEMBER', 'HIS RINGS.'], ['RINGS'], { hlCol: GD, size: 88 });
// ---------------------------------------------------------------- the full film, V2 (PLAN_V2.md): one thought at a time, in after the cut, out before the next thought
cap(15.42, 18.10, ["THE LION'S", 'BRIDE'], ['BRIDE'], { hlCol: GD, size: 92 });
cap(21.50, 23.95, ['SOMETHING', 'WENT WRONG'], ['WRONG'], { hlCol: RD, size: 84 });
cap(24.70, 27.30, ['THE FIRE', 'WAS REAL'], ['REAL'], { hlCol: RD, size: 92 });
cap(29.50, 31.90, ['TRAPPED', 'BACKSTAGE'], ['TRAPPED'], { hlCol: RD, size: 88 });
cap(36.95, 39.00, ['THEY', 'FOUND HIM'], [], { size: 88 });
cap(39.25, 42.10, ['HIS FRIENDS', 'IDENTIFIED HIM'], ['IDENTIFIED'], { hlCol: GD, size: 78 });
cap(42.90, 45.20, ['BUT SOMETHING', 'WAS MISSING'], ['MISSING'], { hlCol: GD, size: 80 });
cap(46.62, 48.95, ['NO RINGS.'], ['NO'], { hlCol: RD, size: 118 });
cap(51.08, 53.08, ['THEY FOUND HIM', 'AGAIN'], ['AGAIN'], { hlCol: RD, size: 86 });
cap(53.75, 56.60, ['THE FIRST', 'WAS HIS DOUBLE'], ['DOUBLE'], { hlCol: GD, size: 80 });
cap(57.00, 59.86, ['HIS FINAL', 'ILLUSION'], ['ILLUSION'], { hlCol: GD, size: 96 });
