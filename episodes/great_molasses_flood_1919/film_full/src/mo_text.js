// THE GREAT MOLASSES FLOOD · the title (heavy slab letters, MOLASSES poured from the thing itself), the subtitle of the one spoken line (word by word, as spoken), the captions
'use strict';
const TT = {}, TTA = { t: st(4, 0), out: st(5, 0) - 0.13 };
const TPAL = { cream: [[0, '#fffaf0'], [0.45, '#f4e6c8'], [0.62, '#d9bd8c'], [1, '#8a6238']], iron: [[0, '#f0a878'], [0.4, '#c8683c'], [0.7, '#8c3a20'], [1, '#48180e']] };
// one line of cast letters: dark bed, a bevel, worn paint; each letter its own picture
function ttCast(word, px, sp, c, font) { const f = `400 ${px}px '${font}'`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = 60, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.3) + 2 * pad), g = k.getContext('2d'), by = pad + px; g.font = f; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.lineWidth = Math.max(9, px * 0.085); g.strokeStyle = '#120706'; g.strokeText(ch, pad, by); g.strokeText(ch, pad, by); g.shadowColor = 'transparent'; for (let i = 7; i > 0; i--) { g.fillStyle = i > 5 ? '#180806' : '#3a160c'; g.fillText(ch, pad + i * 0.8, by + i * 1.1); } g.fillStyle = c[0][1]; g.fillText(ch, pad - 2, by - 2.4); g.fillStyle = lg(g, 0, by - px * 0.74, 0, by + 2, c); g.fillText(ch, pad, by); const z = mkCanvas(k.width, k.height), y = z.getContext('2d'), r = rngFrom(ch.charCodeAt(0) * 7 + px + G.length); for (let i = 0; i < px * 0.35; i++) { const Y = by - px * 0.76 * r(), X = pad + w * r(), l = px * (0.04 + 0.16 * r()); line(y, [[X, Y], [X + l, Y + 2 * (r() - 0.5)]], 0.7 + 1.2 * r(), r() < 0.6 ? 'rgba(40,14,8,0.26)' : 'rgba(255,246,226,0.26)'); } y.globalCompositeOperation = 'destination-in'; y.font = f; y.fillStyle = '#000'; y.fillText(ch, pad, by); g.drawImage(z, 0, 0); G.push({ k, x, w, pad, by }); } x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; return G; }
function ttRow(ctx, G, x0, y, o = {}) { const n = G.length, fit = o.w ? o.w / G.tot : 1; G.forEach((q, i) => { const a = o.in ? o.in(i, n) : 1; if (a <= 0.01) return; const s = fit * (1 + (o.grow ?? 0.5) * (1 - a)), j = o.jolt ? o.jolt(i) : [0, 0, 0]; ctx.save(); ctx.globalAlpha = clamp(a * 1.6) * (o.a ?? 1); ctx.translate(x0 + q.cx * fit + j[0], y + j[1]); ctx.rotate(j[2]); ctx.scale(s, s); ctx.drawImage(q.k, -q.w / 2 - q.pad, -q.by); ctx.restore(); }); return fit; }
const TM = { word: 'MOLASSES', font: 'Alfa Slab One', px: 176 };
function textInit() { TT.a = ttCast('THE GREAT', 112, 8, TPAL.cream, 'Alfa Slab One'); TT.f = ttCast('FLOOD', 230, 6, TPAL.cream, 'Alfa Slab One'); const m = mkCanvas(8, 8).getContext('2d'); m.font = `400 ${TM.px}px '${TM.font}'`; let x = 0; TM.g = [...TM.word].map(ch => { const w = m.measureText(ch).width, q = { ch, x, w }; x += w + 5; return q; }); TM.tot = x - 5; TM.k = 930 / TM.tot; }
// where a letter lets syrup run: [letter, place in it 0..1, length, half width, start]
const TDR = [[0, 0.13, 210, 15, 0.02], [0, 0.86, 120, 13, 0.30], [1, 0.52, 150, 16, 0.10], [2, 0.22, 100, 13, 0.36], [2, 0.80, 270, 15, 0.05], [3, 0.10, 170, 14, 0.20], [3, 0.88, 110, 13, 0.02], [4, 0.45, 230, 16, 0.12], [5, 0.55, 130, 15, 0.28], [6, 0.16, 190, 14, 0.06], [6, 0.82, 120, 13, 0.34], [7, 0.48, 160, 15, 0.16]];
POSTFN.push((cx0, t) => { const T = TTA; if (t < T.t - 0.002 || t > T.out + 0.14) return; const ctx = pooled('ttSheet', W, H).getContext('2d'); const out = 1 - smooth(span(t, T.out, T.out + 0.12)), Y = 590, u = t - T.t, hit = (i, d = 0) => easeOut(clamp((u + 0.035 - d - i * 0.012) / 0.11), 3), jk = hitEnv(t, [T.t + 0.09, st(4, 4), st(4, 8), st(4, 12)], 0.09, 0.01) * (u < 0.3 ? 1 : 0.35), sg = i => i % 2 ? 1 : -1;
    { const g = ctx.createLinearGradient(0, Y - 240, 0, Y + 640); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(20,8,6,${0.50 * Math.sin(Math.PI * i / 10) ** 1.1 * smooth((u + 0.02) / 0.1)})`); ctx.fillStyle = g; ctx.fillRect(0, Y - 240, W, 880); }
    ctx.save(); const br = 1 + 0.018 * smooth(u / 1.7); ctx.translate(W / 2, Y + 150); ctx.scale(br, br); ctx.translate(-W / 2, -Y - 150);
    ttRow(ctx, TT.a, W / 2, Y - 58, { w: 640, in: i => hit(i * 0.5), jolt: i => [0, 5 * jk * sg(i), 0.010 * jk * sg(i)] });
    ttRow(ctx, TT.f, W / 2, Y + 400, { w: 800, in: i => hit(6 + i), jolt: i => [3 * jk * sg(i), 6 * jk, 0.008 * jk * sg(i)] });
    // MOLASSES: poured. It stretches while the lead climbs and sags while it falls
    const pull = clamp((leadP(t) - 55) / 7), a0 = clamp((u + 0.035) / 0.12), sq = 1 + 0.30 * (1 - easeOut(a0, 3)) - 0.05 * damp(t, T.t + 0.10, 1, 5, 0.12), base = Y + 148, X = q => W / 2 + (q - TM.tot / 2) * TM.k;
    // a cream edge under the poured letters, so that the word stands off the rust of the tank
    ctx.save(); ctx.font = `400 ${TM.px}px '${TM.font}'`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; for (const [lw, c, sh] of [[46, '#120706', 1], [31, '#f0deb8', 0]]) TM.g.forEach((g, i) => { const b = 3.4 * Math.sin(t * 5.2 + i * 1.1) + 8 * jk * sg(i); ctx.save(); ctx.globalAlpha = clamp(a0 * 1.8); ctx.translate(X(g.x), base + b); ctx.scale(TM.k, TM.k * sq); if (sh) { ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; } ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.strokeText(g.ch, 0, 0); ctx.restore(); }); ctx.restore();
    syrup(ctx, m => { m.save(); m.font = `400 ${TM.px}px '${TM.font}'`; m.textAlign = 'left'; m.textBaseline = 'alphabetic'; TM.g.forEach((g, i) => { const b = 3.4 * Math.sin(t * 5.2 + i * 1.1) + 8 * jk * sg(i); m.save(); m.translate(X(g.x), base + b); m.scale(TM.k, TM.k * sq); m.lineWidth = 9; m.lineJoin = 'round'; m.strokeText(g.ch, 0, 0); m.fillText(g.ch, 0, 0); m.restore(); }); m.restore();
        for (const [i, v, L, r, d] of TDR) { const g = TM.g[i], w = clamp((u - d) / 1.5), l = L * easeOut(w, 1.5) * (0.80 + 0.42 * pull); if (l > 4) moDrip(m, X(g.x + g.w * v), base - 12, l + 12, r * (1.05 - 0.35 * w), r * 1.25, clamp(0.08 + 0.40 * w * (0.7 + 0.5 * pull), 0, 0.52), 5 * Math.sin(t * 3.1 + i)); }
        // the leap of the melody tears one thread
        { const w = t - 6.24; if (w > 0) { const g = TM.g[4], x = X(g.x + g.w * 0.45), y = base + 210 + 900 * w * w; moDrop(m, x, y, 20, 1.6 * (1 - clamp(w * 2))); } } },
        { t, box: [30, base - 230, W - 30, base + 470], goo: 3.2, bev: 17, ink: 5, fold: { a: 3.5, f: 0.8, w: 1.1, m: 0.8, n: 1, big: 9, bs: 1.4, p: 0.3, s: 6 }, uv: (x, y) => [x / 120, (y - u * 46) / 40], amb: 1, gl: 1, dark: 0, q: 0.8 });
    ctx.restore(); cx0.save(); cx0.globalAlpha = out; cx0.drawImage(ctx.canvas, 0, 0, W, H, 0, 0, W, H); cx0.restore(); });
// ---------------------------------------------------------------- the one spoken line (measured in the approved track) and the captions
const RD = '#ff5a46', GLD = '#f2b45c';
const CY = 1440;
cap(0.03, 2.27, ['In 1919, a wave', 'of molasses'], ['1919', 'molasses'], { hlCol: GLD, size: 78, y: 1545, wordTimes: [[0.03, 0.12, 1.12, 1.27], [1.49, 1.64]] });
cap(2.40, 3.25, ['hit Boston,'], [], { hlCol: GLD, size: 84, y: 1575, wordTimes: [[2.40, 2.45]] });
cap(3.37, 5.16, ['21 people died.'], ['21'], { hlCol: RD, size: 84, y: CY, wordTimes: [[3.37, 3.92, 4.31]] });
cap(7.16, 8.74, ['January 15, 1919'], ['January', '15', '1919'], { hlCol: GLD, size: 80, y: CY });
cap(8.92, 11.30, ['It had leaked', 'for years.'], ['leaked'], { hlCol: GLD, size: 80, y: CY });
cap(12.38, 13.56, ['2.3 million gallons'], ['23', 'million', 'gallons'], { hlCol: GLD, size: 84, y: 1590 });
cap(13.75, 15.32, ['35 miles per hour'], ['35'], { hlCol: RD, size: 84, y: 1590 });
cap(17.80, 19.32, ['It pushed a firehouse', 'off its foundation.'], ['firehouse'], { hlCol: GLD, size: 78, y: 1610 });
cap(19.46, 21.00, ['The elevated railway', 'buckled.'], ['buckled'], { hlCol: GLD, size: 78, y: 1500 });
cap(23.05, 25.45, ['It came through doors', 'and windows.'], ['doors', 'windows'], { hlCol: GLD, size: 78, y: 1500 });
cap(28.36, 30.75, ['Then the cold', 'made it thicker.'], ['cold', 'thicker'], { hlCol: GLD, size: 78, y: 1590 });
cap(35.42, 38.20, ['Sailors, police and firemen', 'waded in.'], ['Sailors', 'police', 'firemen'], { hlCol: GLD, size: 74, y: 1600 });
cap(39.80, 41.60, ['150 people', 'were hurt.'], ['150'], { hlCol: RD, size: 82, y: 1540 });
cap(42.45, 43.99, ['80,000 hours', 'of cleaning.'], ['80000'], { hlCol: GLD, size: 82, y: 1540 });
cap(44.22, 45.76, ['Salt water', 'cut it loose.'], ['Salt', 'water'], { hlCol: GLD, size: 82, y: 1600 });
cap(45.94, 47.98, ['The harbor stayed brown', 'until summer.'], ['brown', 'summer'], { hlCol: GLD, size: 76, y: 1540 });
cap(48.10, 49.30, ['Everything was sticky.'], ['sticky'], { hlCol: GLD, size: 80, y: 1560 });
cap(49.55, 51.05, ['They had painted it brown', 'to hide the leaks.'], ['brown', 'hide'], { hlCol: GLD, size: 74, y: 1540 });
cap(51.28, 52.80, ['The steel was', 'far too thin.'], ['far', 'too', 'thin'], { hlCol: RD, size: 82, y: 1540 });
cap(53.05, 54.58, ['The company', 'blamed a bomb.'], ['bomb'], { hlCol: RD, size: 82, y: 1560 });
cap(54.80, 56.38, ['3,000 witnesses'], ['3000'], { hlCol: GLD, size: 88, y: 1600 });
cap(56.95, 58.10, ['The company', 'was to blame.'], ['blame'], { hlCol: RD, size: 82, y: 1560 });
cap(58.40, 59.87, ['Since then, engineers', 'must sign their plans.'], ['sign'], { hlCol: GLD, size: 76, y: 1650 });
cap(60.12, 61.90, ['Today it is', 'a ball field.'], ['ball', 'field'], { hlCol: GLD, size: 82, y: 1600 });
cap(63.62, 65.90, ['On hot days, people said,', 'you could still smell it.'], ['smell'], { hlCol: GLD, size: 74, y: 1600 });
