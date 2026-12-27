// ============================================================================
// CHOLERA (1854) · WORDS: the narrator's line word by word, the title on the drop, three captions
// ============================================================================
'use strict';
const TXG = '#f2c063', TXR = '#ff5a46';
cap(0.10, 1.52, ['In 1854,'], ['1854'], { hlCol: TXG, size: 84, y: 1404, wordTimes: [[0.08, 0.22]] });
cap(1.60, 3.02, ['drinking water', 'could kill you'], ['kill'], { hlCol: TXR, size: 80, y: 1404, wordTimes: [[1.60, 2.02], [2.35, 2.56, 2.82]] });
cap(3.134, 3.90, ['within hours.'], ['hours'], { hlCol: TXR, size: 88, y: 1404, wordTimes: [[3.13, 3.40]] });
cap(6.20, 8.86, ['THE WATER', 'LOOKED CLEAN'], ['CLEAN'], { hlCol: TXG, size: 82, y: 1500, wordTimes: [[6.22, 6.27], [6.69, 6.72]] });
cap(9.00, 11.62, ['BUT IT WAS', 'CONTAMINATED'], ['CONTAMINATED'], { hlCol: TXR, size: 82, y: 1420, wordTimes: [[9.00, 9.05, 9.10], [9.38]] });
cap(12.96, 14.72, ['VIBRIO CHOLERAE'], ['VIBRIO', 'CHOLERAE'], { hlCol: TXG, size: 86, y: 1420, wordTimes: [[12.96, 13.42]] });
cap(15.72, 18.22, ['THE BACTERIA', 'RELEASED A TOXIN'], ['TOXIN'], { hlCol: TXR, size: 80, y: 1410, wordTimes: [[15.72, 15.8], [16.12, 16.34, 16.57]] });
cap(18.42, 20.92, ['WATER FLOODED', 'THE INTESTINES'], ['FLOODED'], { hlCol: TXR, size: 80, y: 1410, wordTimes: [[18.42, 18.81], [19.25, 19.48]] });
cap(21.05, 22.74, ['SEVERE WATERY', 'DIARRHEA'], ['DIARRHEA'], { hlCol: TXR, size: 82, y: 1410, wordTimes: [[21.05, 21.27], [21.49]] });
cap(22.84, 24.52, ['VOMITING'], ['VOMITING'], { hlCol: TXR, size: 92, y: 1430, wordTimes: [[22.84]] });
cap(24.63, 26.76, ['MUSCLE CRAMPS'], ['CRAMPS'], { hlCol: TXR, size: 86, y: 1430, wordTimes: [[24.63, 24.85]] });
cap(26.87, 28.96, ['EXTREME', 'DEHYDRATION'], ['DEHYDRATION'], { hlCol: TXR, size: 84, y: 1410, wordTimes: [[26.87], [27.09]] });
cap(29.55, 31.50, ['BLOOD PRESSURE', 'DROPPED'], ['DROPPED'], { hlCol: TXR, size: 82, y: 1410, wordTimes: [[29.55, 29.77], [30.0]] });
cap(31.60, 33.12, ['ORGANS', 'COULD FAIL'], ['FAIL'], { hlCol: TXR, size: 84, y: 1410, wordTimes: [[31.6], [31.79, 32.01]] });
cap(33.22, 34.40, ['WITHOUT', 'TREATMENT'], ['WITHOUT'], { hlCol: TXG, size: 84, y: 1410, wordTimes: [[33.22], [33.4]] });
cap(34.48, 36.20, ['DEATH COULD COME', 'WITHIN HOURS'], ['DEATH', 'HOURS'], { hlCol: TXR, size: 78, y: 1490, wordTimes: [[34.48, 34.7, 34.93], [35.15, 35.37]] });
cap(36.32, 38.00, ['LONDON, 1854'], ['1854'], { hlCol: TXG, size: 88, y: 1430, wordTimes: [[36.32, 36.72]] });
cap(39.85, 41.56, ['616 PEOPLE DIED'], ['616'], { hlCol: TXR, size: 84, y: 1430, wordTimes: [[39.85, 40.07, 40.3]] });
cap(41.64, 43.34, ['IN SOHO'], ['SOHO'], { hlCol: TXG, size: 90, y: 1430, wordTimes: [[41.64, 41.86]] });
cap(43.48, 45.14, ['DR. JOHN SNOW', 'INVESTIGATED'], ['SNOW'], { hlCol: TXG, size: 82, y: 1410, wordTimes: [[43.48, 43.6, 43.72], [43.94]] });
cap(45.26, 47.80, ['THE DEATHS CLUSTERED', 'AROUND ONE PUMP'], ['ONE', 'PUMP'], { hlCol: TXR, size: 70, y: 1420, wordTimes: [[45.26, 45.34, 45.57], [46.12, 46.34, 46.56]] });
cap(47.95, 49.72, ['THE WELL WAS', 'CONTAMINATED'], ['CONTAMINATED'], { hlCol: TXR, size: 82, y: 1410, wordTimes: [[47.95, 48.04, 48.2], [48.4]] });
cap(49.80, 51.20, ['WITH SEWAGE'], ['SEWAGE'], { hlCol: TXR, size: 88, y: 1430, wordTimes: [[49.8, 49.98]] });
cap(51.98, 53.18, ['SHE LOVED', 'THE TASTE'], ['LOVED'], { hlCol: TXG, size: 84, y: 1410, wordTimes: [[51.98, 52.08], [52.25, 52.36]] });
cap(53.26, 54.78, ['SHE HAD THE', 'WATER DELIVERED'], ['DELIVERED'], { hlCol: TXG, size: 80, y: 1410, wordTimes: [[53.26, 53.34, 53.42], [53.55, 53.78]] });
cap(54.87, 56.36, ['HER NIECE', 'DRANK IT TOO'], ['NIECE'], { hlCol: TXG, size: 82, y: 1410, wordTimes: [[54.87, 54.97], [55.12, 55.26, 55.4]] });
cap(56.46, 58.82, ['BOTH WOMEN DIED'], ['DIED'], { hlCol: TXR, size: 84, y: 1430, wordTimes: [[56.46, 56.56, 56.68]] });
// the title: seven letters of old bone lying on his blanket, lit by the same candle. They are wet when they strike; then they dry and crack, like his lips
const TT = { a: jb(9), b: jb(13) - 0.018, G: null, tot: 0 };
function chTextInit() { const px = 236, sp = 4, f = `400 ${px}px 'Abril Fatface'`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; TT.G = [...'CHOLERA'].map((ch, n) => { const w = m.measureText(ch).width, pad = 80, by = pad + px, mk = d => { const k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.35) + 2 * pad), g = k.getContext('2d'); g.font = f; g.lineJoin = 'round'; d(g); return k; }, r = rngFrom(n + 21);
        const k = mk(g => { g.shadowColor = 'rgba(0,0,0,0.95)'; g.shadowBlur = 44; g.shadowOffsetY = 16; g.lineWidth = 20; g.strokeStyle = '#05070b'; g.strokeText(ch, pad, by); g.strokeText(ch, pad, by); g.shadowColor = 'transparent'; for (let i = 13; i > 0; i--) { g.fillStyle = i > 9 ? '#120c0c' : cm('#5c4026', '#2a1a12', i / 9); g.fillText(ch, pad - i * 0.5, by + i * 1.0); } g.fillStyle = '#fffbe8'; g.fillText(ch, pad + 2.4, by - 2.8); g.fillStyle = lg(g, 0, by - px * 0.72, 0, by, [[0, '#fbf2d8'], [0.4, '#e6d3aa'], [0.7, '#b99a6c'], [1, '#7a5a3c']]); g.fillText(ch, pad, by);
            const T = mk(q => { q.fillStyle = '#000'; q.fillText(ch, pad, by); q.globalCompositeOperation = 'source-in'; q.fillStyle = lg(q, pad, 0, pad + w, 0, [[0, `rgba(96,140,176,${0.44 - 0.05 * n})`], [0.7, 'rgba(120,120,120,0)'], [1, `rgba(255,150,60,${0.10 + 0.05 * n})`]]); q.fillRect(0, 0, k0(w, pad), 900); q.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 90; i++) { q.fillStyle = r() < 0.6 ? 'rgba(60,34,18,0.20)' : 'rgba(255,252,232,0.22)'; ellipse(q, pad + w * r(), by - px * 0.75 * r(), 1 + 9 * r() * r(), 1 + 4 * r() * r(), r() * 3); q.fill(); } }); g.drawImage(T, 0, 0); });
        // cracks and dried blood in them, only inside the letter
        const c = mk(q => { const go = (x0, y0, a, L, d) => { const P = [[x0, y0]]; let X = x0, Y = y0; for (let i = 0; i < 7; i++) { a += (r() - 0.5) * 1.1; X += Math.cos(a) * L / 7; Y += Math.sin(a) * L / 7; P.push([X, Y]); if (d && r() < 0.35) go(X, Y, a + (r() < 0.5 ? 1 : -1) * (0.6 + 0.5 * r()), L * 0.5, d - 1); } q.fillStyle = 'rgba(255,250,226,0.55)'; gzRib(q, P.map(p => [p[0] + 1.6, p[1] + 1.8]), 0.8, 3.0 + d, 0.5); q.fillStyle = '#3a0c0c'; gzRib(q, P, 0.9, 2.6 + 1.6 * d, 0.5); }; for (let i = 0; i < 9; i++) go(pad + w * (0.05 + 0.9 * r()), by - px * 0.72 * r(), r() * TAU, 90 + 80 * r(), 2); q.globalCompositeOperation = 'destination-in'; q.fillText(ch, pad, by); });
        const o = { k, c, w, pad, by, cx: x + w / 2, ch }; x += w + sp; return o; }); TT.tot = x - sp; }
const k0 = (w, pad) => Math.ceil(w) + 2 * pad;
// the letters are things that can be hit: they jump when his hand strikes, the falling glass drives a hole through them, the splash throws what is left
const ttKnock = (t, i, X) => { let x = 0, y = 0, r = 0; const j = t - 4.76 - 0.012 * i; if (j > 0) { y -= 34 * Math.exp(-j / 0.09) * Math.abs(Math.sin(j * 26)); r += 0.07 * (i % 2 ? 1 : -1) * Math.exp(-j / 0.12) * Math.sin(j * 40); } const f = t - 5.24; if (f > 0) { y += 20 * Math.exp(-f / 0.08) * Math.sin(f * 46); } const gx = 610, d = X - gx, h = t - 5.40 - Math.abs(d) / 2600; if (h > 0) { const k = 1 / (1 + Math.abs(d) / 260), s = d < 0 ? -1 : 1; x += s * (380 + 900 * k) * h; y += -(520 + 700 * k) * h + 2600 * h * h; r += s * (2.2 + 5 * k) * h; } return [x, y, r]; };
POSTFN.push((ctx, t) => { if (t < TT.a - 0.001 || t > TT.b) return; const fit = Math.min(1.1, 905 / TT.tot), u = t - TT.a, out = 0, x0 = 540 - TT.tot * fit / 2, base = 1472, fl = flick(t, 7, 0.09), dry = smooth(span(t, 4.25, 5.2)), beat = [10, 11, 12].reduce((v, n) => Math.max(v, bl_(t, jb(n), 0.20)), 0);
    { const a = 0.62 * clamp(u / 0.03) * (1 - out); ctx.fillStyle = lg(ctx, 0, 1160, 0, 1640, [[0, 'rgba(2,5,10,0)'], [0.4, `rgba(2,5,10,${a})`], [0.7, `rgba(2,5,10,${a})`], [1, 'rgba(2,5,10,0)']]); ctx.fillRect(0, 1160, W, 480); }
    TT.G.forEach((q, i) => { const v = clamp((u + 0.024 - 0.005 * Math.abs(i - 3)) / 0.12), a = easeOut(v, 3); const s = fit * (1.55 - 0.55 * a) * (1 + 0.018 * beat + 0.025 * u / 1.6), jx = 7 * Math.exp(-u / 0.10) * Math.sin(u * 95 + i * 2), jy = 9 * Math.exp(-u / 0.12) * Math.cos(u * 80 + i * 1.3) + 3 * Math.sin(t * 8.4 - i * 0.35), rot = [-0.02, 0.012, -0.008, 0.015, -0.014, 0.01, -0.016][i] + 0.006 * Math.sin(t * 2.6 + i), X = 540 + (x0 + q.cx * fit - 540) * (1 + 0.025 * u / 1.6), Y = base + jy + 40 * out;
        const K2 = ttKnock(t, i, X); ctx.save(); ctx.globalAlpha = clamp(0.45 + a) * (1 - out); ctx.translate(X + jx + K2[0], Y + K2[1]); ctx.rotate(rot + K2[2]); ctx.scale(s, s); ctx.translate(-q.w / 2 - q.pad, -q.by); ctx.drawImage(q.k, 0, 0); ctx.globalAlpha = dry * (1 - out); ctx.drawImage(q.c, 0, 0); ctx.restore();
        // water that ran off with the blow, and the last drops
        for (let j = 0; j < 4; j++) { const st = 0.05 + 0.22 * j + 0.2 * hash(i * 5 + j), w = u - st; if (w < 0 || w > 0.62) continue; const dx = (hash(i * 9 + j * 3) - 0.5) * q.w * fit * 0.8, hang = Math.min(1, w / 0.2), y = Y + 4 + 9 * hang + (w > 0.2 ? 900 * (w - 0.2) ** 2 : 0); chDrop(ctx, X + dx, y, (3.5 + 3.5 * hash(i + j * 7)) * hang, 1.4, (1 - w / 0.62) * (1 - out)); } });
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 1010, 1250, 20, 520, [[0, `rgba(255,150,60,${0.17 * fl * (1 - out)})`], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(400, 900, 680, 800); ctx.restore(); } });
POSTFN.push((ctx, t) => wfFront(ctx, t));
