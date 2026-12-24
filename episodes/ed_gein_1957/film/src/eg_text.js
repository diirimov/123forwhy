// ED GEIN · the title, the narration's subtitle (word by word, as spoken), the captions
'use strict';
// ---------------------------------------------------------------- the title: seven letters of old red barn paint on dark wood, a few of them loose
const TT = {};
function ttGlyphs(word, px, sp, c) { const f = `900 ${px}px Cinzel`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = 60, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.5) + 2 * pad), g = k.getContext('2d'), by = pad + px * 1.05; g.font = f; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 34; g.shadowOffsetY = 10; g.lineWidth = Math.max(9, px * 0.085); g.strokeStyle = '#080306'; g.strokeText(ch, pad, by); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(30,4,8,0.9)'; g.fillText(ch, pad + 3.4, by + 4); g.fillStyle = c[0][1]; g.fillText(ch, pad - 2.4, by - 2.6); g.fillStyle = lg(g, 0, by - px * 0.78, 0, by + px * 0.06, c); g.fillText(ch, pad, by);
        // wear: scratches and flakes inside the letter
        const z = mkCanvas(k.width, k.height), y = z.getContext('2d'), r = rngFrom(ch.charCodeAt(0) + px); for (let i = 0; i < px * 0.5; i++) { const X = pad + w * r(), Y = by - px * 0.8 * r(), l = px * 0.05 * (0.4 + 1.6 * r()); line(y, [[X, Y], [X + (r() - 0.5) * l, Y + l]], 0.8 + 1.6 * r(), r() < 0.55 ? 'rgba(20,2,6,0.34)' : 'rgba(255,220,190,0.20)'); } y.globalCompositeOperation = 'destination-in'; y.font = f; y.fillStyle = '#000'; y.fillText(ch, pad, by); g.drawImage(z, 0, 0); G.push({ k, x, w, pad, by }); } x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
const TC = { bone: [[0, '#fffaf0'], [0.45, '#f0dcb4'], [0.55, '#c89a5a'], [1, '#7a4a22']], blood: [[0, '#ffd9c6'], [0.30, '#ff6a48'], [0.58, '#cf1f1a'], [1, '#560610']] };
function textInit() { TT.g = ttGlyphs('ED GEIN', 250, 8, TC.blood); TT.s = ttGlyphs('A TRUE STORY', 62, 12, TC.bone); }
// o: in(i, n) 0..1 per letter, jolt(i) [dx, dy, rot], a, max width
function ttWord(ctx, G, y, o = {}) { const n = G.length, fit = Math.min(1, (o.max ?? 940) / G.tot); G.forEach((q, i) => { const a = o.in ? o.in(i, n) : 1, s = fit * (1 + 0.35 * (1 - a)), j = o.jolt ? o.jolt(i) : [0, 0, 0]; if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.4) * (o.a ?? 1); ctx.translate((o.x ?? W / 2) + q.cx * fit + j[0], y + j[1]); ctx.rotate(j[2]); ctx.scale(s, s); ctx.drawImage(q.k, -q.w / 2 - q.pad, -q.by); ctx.restore(); }); return fit; }
const TTL = { a: st(4, 0) + 0.05, out: st(5, 0) - 0.10 };
POSTFN.push((ctx, t) => { if (t < TTL.a - 0.02 || t > TTL.out + 0.12) return; const h = riff(4), out = 1 - smooth(span(t, TTL.out, TTL.out + 0.10)), settle = [[0, 0, 0.004], [0, 5, -0.010], [0, -3, 0.012], [0, 3, -0.008], [0, 9, 0.034], [0, -2, 0.006]];
    ttWord(ctx, TT.g, 470, { a: out, max: 940, in: i => easeOut(clamp((t - TTL.a - i * 0.020) / 0.12), 3), jolt: i => { const k = hitEnv(t, [h[1 + (i % 3)]], 0.10, 0.01), q = settle[i], l = i === 4 ? smooth(span(t, h[2], h[2] + 0.12)) : 1; return [6 * k * (i % 2 ? 1 : -1), q[1] * l + 9 * k, q[2] * l + 0.03 * k * (i % 2 ? 1 : -1)]; } });
    ttWord(ctx, TT.s, 572, { a: out, max: 600, in: i => easeOut(clamp((t - h[1] - i * 0.010) / 0.12), 2) }); });
// ---------------------------------------------------------------- the one spoken line (tools/narrator.py: This 0.50, inspired 1.45, horror 2.27, movies 2.74, for 3.68, reason 4.08, ends 4.66)
const RD = '#ff5a46', GLD = '#f2c063', BL = '#9cc8ff';
cap(0.44, 4.92, ['This man inspired', 'horror movies', 'for a reason.'], ['horror', 'reason'], { hlCol: RD, size: 74, y: 1420, wordTimes: [[0.46, 0.78, 1.42], [2.24, 2.74], [3.66, 3.88, 4.05]] });
const CP = (b0, s0, b1, s1, l, h, o) => cap(st(b0, s0) + 0.10, st(b1, s1) - 0.14, l, h, o);
CP(5, 0, 6, 0, ['A quiet town', 'in Wisconsin.'], ['quiet'], { hlCol: GLD });
CP(6, 0, 7, 0, ['Everybody', 'knew Eddie.'], ['Eddie'], { hlCol: GLD });
CP(7, 0, 8, 0, ['He even', 'babysat.'], ['babysat'], { hlCol: RD });
CP(8, 0, 9, 12, ['When his mother died,', 'he sealed her rooms.'], ['sealed'], { hlCol: RD, size: 68 });
CP(10, 0, 11, 0, ['Then he read', 'the obituaries.'], ['obituaries'], { hlCol: GLD });
CP(11, 0, 12, 0, ['And went out', 'at night.'], ['night'], { hlCol: BL });
CP(12, 1, 13, 13, ['He robbed as many', 'as nine graves.'], ['nine', 'graves'], { hlCol: RD });
CP(14, 0, 15, 0, ['Nobody knew.'], ['Nobody'], { hlCol: GLD, size: 80 });
CP(15, 0, 16, 0, ['1954. Mary Hogan', 'disappeared.'], ['disappeared'], { hlCol: RD });
CP(16, 0, 17, 0, ['He joked she was', 'at his house.'], ['joked'], { hlCol: RD });
CP(17, 0, 18, 0, ['They laughed.'], ['laughed'], { hlCol: GLD, size: 80 });
CP(18, 0, 19, 0, ['November 16,', '1957.'], ['1957'], { hlCol: BL });
CP(19, 0, 20, 0, ['Bernice Worden', 'was gone.'], ['gone'], { hlCol: RD });
CP(20, 0, 21, 0, ['Her last receipt', 'led to him.'], ['him'], { hlCol: RD });
CP(21, 0, 22, 0, ['That night, police', 'searched his farm.'], ['searched'], { hlCol: BL });
CP(22, 0, 23, 0, ['There was', 'no electricity.'], ['no'], { hlCol: GLD });
CP(24, 1, 25, 0, ['He had made things', 'from the dead.'], ['dead'], { hlCol: RD });
CP(25, 0, 26, 0, ['The graves', 'were empty.'], ['empty'], { hlCol: RD });
CP(26, 0, 27, 0, ['He confessed to', 'killing two women.'], ['two'], { hlCol: RD });
CP(27, 0, 28, 0, ['Thousands came', 'to stare.'], ['stare'], { hlCol: GLD });
CP(28, 0, 29, 0, ['Then his house', 'burned down.'], ['burned', 'down'], { hlCol: RD });
CP(29, 0, 30, 0, ['It inspired', 'Psycho.'], ['Psycho'], { hlCol: RD });
CP(30, 0, 31, 0, ['The Texas', 'Chain Saw Massacre.'], ['Chain', 'Saw', 'Massacre'], { hlCol: RD });
CP(31, 0, 32, 0, ['The Silence', 'of the Lambs.'], ['Lambs'], { hlCol: RD });
CP(32, 0, 33, 0, ['The movies', 'were fiction.'], ['fiction'], { hlCol: GLD });
cap(st(33, 0) + 0.10, 59.80, ['THE HORROR', 'WAS REAL.'], ['REAL'], { hlCol: RD, size: 92, weight: 900 });
