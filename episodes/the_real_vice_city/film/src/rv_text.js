// THE REAL VICE CITY · the title in lit Art Deco letters, the names, the two sentences as numbers, the narration's subtitle (word by word), the captions
'use strict';
const TX = {}, VC = { sun: [[0, '#fffbe6'], [0.34, '#ffe08a'], [0.56, '#ff9a52'], [0.80, '#ff4f86'], [1, '#b0288c']], bone: [[0, '#ffffff'], [0.5, '#e4eaee'], [1, '#8fa0ac']], cream: [[0, '#fffdf2'], [0.6, '#ffeec2'], [1, '#ffc88a']] };
// one letter = { off: the letter as a sign that is not lit, on: lit, tube: the neon line round it }. ex: depth of the block behind it
function txGlyphs(word, px, sp, fill, o = {}) { const f = `${px}px Limelight`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = [], ex = o.ex ?? px * 0.075, tube = o.tube || '#48f0ff';
    for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = Math.ceil(px * 0.34), cw = Math.ceil(w) + 2 * pad, chh = Math.ceil(px * 1.15) + 2 * pad, by = pad + px * 0.90, mk = () => { const c = mkCanvas(cw, chh), g = c.getContext('2d'); g.font = f; g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; return [c, g]; };
        const body = (g, F, side) => { g.shadowColor = 'rgba(20,4,40,0.75)'; g.shadowBlur = px * 0.12; g.shadowOffsetY = px * 0.05; g.lineWidth = px * 0.085; g.strokeStyle = '#1c0a34'; g.strokeText(ch, pad + ex * 0.5, by + ex * 0.5); g.shadowColor = 'transparent'; for (let i = Math.ceil(ex); i >= 0; i--) { g.fillStyle = cm(side[0], side[1], i / Math.max(1, ex)); g.lineWidth = px * 0.030; g.strokeStyle = g.fillStyle; g.strokeText(ch, pad + i, by + i); g.fillText(ch, pad + i, by + i); } g.lineWidth = px * 0.034; g.strokeStyle = '#2a0f44'; g.strokeText(ch, pad, by); g.fillStyle = F; g.fillText(ch, pad, by); };
        const [on, a] = mk(); body(a, lg(a, 0, by - px * 0.74, 0, by, fill), ['#7a1f6e', '#2e0f4c']); a.save(); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(255,255,255,0.34)'; a.beginPath(); a.rect(0, by - px * 0.74, cw, px * 0.035); a.fill(); a.restore();
        const [off, b] = mk(); body(b, lg(b, 0, by - px * 0.74, 0, by, [[0, '#6a4a86'], [1, '#43265e']]), ['#33174e', '#1e0c34']);
        const [tu, c] = mk(); c.lineWidth = px * 0.030; c.shadowColor = tube; for (const [bl, lw, cl] of [[px * 0.20, 0.050, tube], [px * 0.09, 0.034, tube], [0, 0.016, '#f4ffff']]) { c.shadowBlur = bl; c.lineWidth = px * lw; c.strokeStyle = cl; c.strokeText(ch, pad, by); } c.globalCompositeOperation = 'destination-out'; c.shadowBlur = 0; c.lineWidth = 0.1; c.fillStyle = '#000'; c.globalCompositeOperation = 'source-over';
        G.push({ on, off, tu, x, w, pad, by }); } x += w + sp; }
    const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
// o: { x, a, max, lit(i) 0..1, inn(i) 0..1, tube(i) 0..1, dy(i) }
function txWord(ctx, G, y, o = {}) { const fit = Math.min(1, (o.max ?? 960) / G.tot) * (o.s ?? 1); G.forEach((q, i) => { const inn = o.inn ? o.inn(i, G.length) : 1, l = o.lit ? o.lit(i, G.length) : 1, tb = o.tube ? o.tube(i, G.length) : 0; if (inn <= 0.01) return; const s = fit * (1 + 0.22 * (1 - inn)); ctx.save(); ctx.translate((o.x ?? W / 2) + q.cx * fit, y + (o.dy ? o.dy(i) : 0)); ctx.scale(s, s); const A = clamp(inn * 1.5) * (o.a ?? 1); ctx.globalAlpha = A; ctx.drawImage(q.off, -q.w / 2 - q.pad, -q.by); if (l > 0) { ctx.globalAlpha = A * l; ctx.drawImage(q.on, -q.w / 2 - q.pad, -q.by); } if (tb > 0) { ctx.globalAlpha = A * tb; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(q.tu, -q.w / 2 - q.pad, -q.by); ctx.globalCompositeOperation = 'source-over'; } ctx.restore(); }); }
function textInit() { TX.real = txGlyphs('THE REAL', 128, 13, VC.cream, { tube: '#ff5fb4' }); TX.vice = txGlyphs('VICE', 372, 8, VC.sun, { tube: '#48f0ff' }); TX.city = txGlyphs('CITY', 372, 8, VC.sun, { tube: '#48f0ff' });
    TX.willy = txGlyphs('WILLY FALCON', 62, 4, VC.cream, { tube: '#48f0ff', ex: 3 }); TX.sal = txGlyphs('SAL MAGLUTA', 62, 4, VC.cream, { tube: '#ff5fb4', ex: 3 }); TX.mag = txGlyphs('MAGLUTA', 104, 10, VC.bone, { ex: 5 }); TX.fal = txGlyphs('FALCON', 104, 10, VC.bone, { ex: 5 }); TX.n205 = txGlyphs('205', 400, 10, VC.bone, { ex: 22 }); TX.n20 = txGlyphs('20', 400, 10, VC.bone, { ex: 22 }); TX.years = txGlyphs('YEARS', 150, 14, VC.bone, { ex: 9 }); }
// ---------------------------------------------------------------- the title: the letters strike on the notes of the trumpets, two by two; the neon line runs round them on the long note
const TTL = { a: st(3, 0), out: st(4, 0) - 0.13 };
function txTitle(ctx, t, k = {}) { const N = mel(3), on = k.still ? 1 : 0, L = i => on || smooth(span(t, N[Math.min(3, i)] - 0.01, N[Math.min(3, i)] + 0.05)), out = on ? 1 : 1 - smooth(span(t, TTL.out, TTL.out + 0.10)), inn = i => on || easeOut(clamp((t - TTL.a - 0.012 * i) / 0.10), 3), run = i => on ? 0.5 : 0.52 * smooth(span(t, N[4] + i * 0.035, N[4] + i * 0.035 + 0.08)) * (1 + 0.18 * kickE(t)); const y = k.y ?? 0;
    txWord(ctx, TX.real, 322 + y, { a: out, max: 700, inn, lit: () => 1, tube: () => on ? 0.5 : 0.5 * smooth(span(t, N[4], N[4] + 0.1)) }); txWord(ctx, TX.vice, 598 + y, { a: out, max: 900, inn: i => inn(i + 2), lit: i => L(Math.floor(i / 2)), tube: run }); txWord(ctx, TX.city, 872 + y, { a: out, max: 900, inn: i => inn(i + 4), lit: i => L(2 + Math.floor(i / 2)), tube: i => run(i + 4) }); }
POSTFN.push((ctx, t) => { if (t >= TTL.a - 0.02 && t < TTL.out + 0.12) txTitle(ctx, t); });
// ---------------------------------------------------------------- the names under the match cut
const TXN = { w: [300, 470], s: [780, 540] };
POSTFN.push((ctx, t) => { const a = st(5, 2), b = st(6, 0) - 0.12; if (t < a - 0.02 || t > b + 0.12) return; const o = 1 - smooth(span(t, b, b + 0.10)), N = mel(5); txWord(ctx, TX.willy, TXN.w[1], { x: TXN.w[0], max: 470, a: o, inn: i => easeOut(clamp((t - N[2] + 0.05 - i * 0.012) / 0.10), 3), tube: () => 0.35 }); txWord(ctx, TX.sal, TXN.s[1], { x: TXN.s[0], max: 470, a: o, inn: i => easeOut(clamp((t - N[3] + 0.02 - i * 0.012) / 0.10), 3), tube: () => 0.35 }); });
// ---------------------------------------------------------------- the two blows
[[36, 'mag', 'n205'], [37, 'fal', 'n20']].forEach(([b, n, q]) => POSTFN.push((ctx, t) => { const a = st(b, 0), e = st(b + 1, 0) - 0.12; if (t < a - 0.02 || t > e + 0.12) return; const N = mel(b), o = 1 - smooth(span(t, e, e + 0.10)), hit = z => easeOut(clamp((t - z + 0.01) / 0.09), 3), D = GB.doors[b - 36], j = t > D ? 10 * Math.exp(-(t - D) / 0.09) * Math.cos((t - D) * 62) : 0; ctx.translate(0, j); txWord(ctx, TX[n], 424, { a: o, max: 560, inn: () => hit(N[0]) }); txWord(ctx, TX[q], 756, { a: o, max: 860, inn: () => hit(N[1]) }); txWord(ctx, TX.years, 926, { a: o, max: 620, inn: () => hit(N[2]) }); if (b === 36) { const k = o * smooth(span(t, N[2] + 0.12, N[2] + 0.24)); ctx.globalAlpha = k; ctx.font = '700 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('later cut to 195', 540, 990); ctx.fillStyle = '#d4dde4'; ctx.fillText('later cut to 195', 540, 990); } }));
// ---------------------------------------------------------------- the one spoken line (tools/narrator.py)
const PK = '#ff6fb0', CY = '#5fe4f0', GD = '#ffd06a', RD = '#ff6a58', BL = '#9cc8ff', CP = (b0, s0, b1, s1, l, h, c = GD, o = {}) => cap(st(b0, s0) + 0.08, st(b1, s1) - 0.12, l, h, Object.assign({ hlCol: c }, o));
cap(0.16, 2.12, ['Before', 'GTA Vice City,'], ['GTA', 'Vice', 'City'], { hlCol: PK, size: 82, wordTimes: [[0.20], [0.46, 1.08, 1.36]] });
cap(2.26, 4.30, ['Miami had the', 'Cocaine Cowboys.'], ['Cocaine', 'Cowboys'], { hlCol: GD, size: 82, wordTimes: [[2.30, 2.76, 2.93], [3.08, 3.40]] });
// ---------------------------------------------------------------- captions
CP(4, 0, 5, 0, ['Miami,', 'the 1980s.'], ['1980s'], CY);
CP(5, 0, 6, 0, ['Friends since', 'high school.'], ['Friends'], GD);
CP(6, 0, 7, 0, ['They loved', 'going fast.'], ['fast'], PK);
CP(8, 0, 9, 14, ['They raced', 'offshore powerboats.'], ['raced'], CY);
CP(10, 0, 11, 0, ['And they were', 'champions.'], ['champions'], GD);
CP(11, 0, 12, 0, ['That was', 'the daytime.'], ['daytime'], GD);
CP(12, 0, 13, 0, ['At night', 'it was cocaine.'], ['cocaine'], PK);
CP(13, 0, 14, 0, ['75 tons of it,', 'prosecutors said.'], ['75', 'tons'], BL);
CP(14, 0, 15, 0, ['About', 'two billion dollars.'], ['two', 'billion'], GD);
CP(15, 0, 16, 0, ['The party', 'looked endless.'], ['endless'], PK);
CP(16, 0, 17, 0, ['But the cocaine trade', 'had a price.'], ['price'], RD);
CP(17, 0, 18, 0, ['1981: 621 killings', 'in one county.'], ['621'], GD);
CP(18, 0, 19, 0, ['The morgue had to rent', 'a refrigerated truck.'], ['refrigerated'], BL);
CP(19, 0, 20, 0, ['Behind the party,', 'an empty chair.'], ['empty'], GD);
CP(20, 0, 22, 0, ['Federal agents', 'followed the money.'], ['money'], GD);
CP(22, 0, 23, 0, ['For years.'], ['years'], BL, { size: 80 });
CP(23, 0, 24, 0, ['October 1991.'], ['October', '1991'], BL, { size: 80 });
CP(25, 0, 26, 0, ['The trial took', 'about four months.'], ['four', 'months'], GD);
CP(26, 0, 27, 0, ['They hired', 'the best.'], ['best'], GD);
CP(27, 0, 28, 0, ['Twelve jurors', 'would decide.'], ['Twelve'], GD);
CP(28, 0, 28, 14, ['February 1996.'], ['February', '1996'], BL, { size: 80 });
CP(29, 0, 30, 13, ['NOT GUILTY.'], ['NOT', 'GUILTY'], GD, { size: 104 });
CP(32, 0, 33, 0, ['Three jurors', 'had been bribed.'], ['Three', 'bribed'], RD);
CP(33, 0, 34, 0, ['The foreman took nearly', 'half a million dollars.'], ['half', 'million'], GD, { size: 68 });
CP(34, 0, 35, 0, ['2002: Magluta', 'is found guilty.'], ['guilty'], RD);
CP(35, 0, 36, 0, ['2003: Falcon', 'pleads guilty.'], ['guilty'], RD);
CP(38, 0, 39, 0, ['In a game,', 'you start again.'], ['again'], CY);
cap(st(39, 0) + 0.10, 67.92, ['NO RESPAWNS', 'IN REAL LIFE.'], ['REAL', 'LIFE'], { hlCol: RD, size: 92 });
