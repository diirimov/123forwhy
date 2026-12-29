// ============================================================================
// PROTOPORPHYRIA · title and captions, drawn after the grade. The letters are cut like those of SCROFULA (ttLetter, ttSheen: copied): gold above, and from below the ember that burns under the skin
// ============================================================================
'use strict';
const TT = { t: bt(11), out: 6.84, end: 7.05 };
const TTB = [[0, '#fff8d8'], [0.26, '#ffdf94'], [0.46, '#f0b04e'], [0.53, '#b85a22'], [0.62, '#f0803a'], [0.84, '#d4481e'], [1, '#6e1610']];
function ttLetter(ch, px, sy, seed, w0 = 900, G0 = TTB) { const P = 80, F = `${w0} ${px}px 'Cinzel'`, m = mkCanvas(8, 8).getContext('2d'); m.font = F; const w = m.measureText(ch).width, hh = px * 0.71 * sy, cw = Math.ceil(w + 2 * P), chh = Math.ceil(hh + 2 * P), base = P + hh, r = rngFrom(seed * 131 + 7), T = (x, f, dx = 0, dy = 0) => { x.save(); x.translate(P + dx, base + dy); x.scale(1, sy); x.font = F; x.lineJoin = 'round'; f(x); x.restore(); }, mk = () => { const c = mkCanvas(cw, chh); return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const [mask, k] = mk(); T(k, x => { x.fillStyle = '#000'; x.fillText(ch, 0, 0); });
    const [body, x] = mk(); for (let i = 13; i > 0; i -= 2) T(x, z => { z.lineWidth = 17; z.strokeStyle = '#0a070a'; z.strokeText(ch, 0, 0); }, i * 0.3, i); T(x, z => { z.lineWidth = 15; z.strokeStyle = '#100a0c'; z.strokeText(ch, 0, 0); }); T(x, z => { z.lineWidth = 6.5; z.strokeStyle = '#5e1024'; z.strokeText(ch, 0, 0); }); T(x, z => { z.lineWidth = 2.4; z.strokeStyle = '#d9a24a'; z.strokeText(ch, 0, 0); });
    const face = (G, gold) => { const [c, b] = mk(); b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = lg(b, 0, P, 0, base, G); b.fillRect(0, 0, cw, chh); b.globalCompositeOperation = 'source-atop'; const q = rngFrom(seed * 7 + (gold ? 1 : 2));
        for (let i = 0; i < 70; i++) { const X = P + w * q(), Y = P + hh * q(), R = 8 + 20 * q(); b.fillStyle = rg(b, X - R * 0.3, Y - R * 0.3, 1, R, gold ? [[0, 'rgba(255,248,206,0.34)'], [0.6, 'rgba(255,226,140,0.05)'], [1, 'rgba(110,60,16,0)']] : [[0, 'rgba(255,252,246,0.5)'], [0.7, 'rgba(180,130,120,0.12)'], [1, 'rgba(120,70,60,0)']]); b.fillRect(X - R, Y - R, R * 2, R * 2); }
        for (let i = 0; i < 16; i++) { const X = P + w * q(), Y = P + hh * q(), a = q() * 3, l = 10 + 30 * q(); line(b, [[X, Y], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], 0.8 + q(), gold ? 'rgba(96,50,14,0.35)' : 'rgba(120,70,66,0.35)'); }
        if (!gold) for (let i = 0; i < 9; i++) { let X = P + w * q(), Y = P + hh * q(), a = q() * TAU; const L = [[X, Y]]; for (let j = 0; j < 7; j++) { a += (q() - 0.5) * 1.5; X += Math.cos(a) * 10; Y += Math.sin(a) * 13; L.push([X, Y]); } line(b, L, 1.8, 'rgba(70,34,32,0.65)'); }
        for (const [dx, dy, cc] of [[5, 6, gold ? 'rgba(255,252,226,0.85)' : 'rgba(255,255,255,0.8)'], [-7, -8, gold ? 'rgba(84,36,10,0.60)' : 'rgba(80,56,60,0.55)']]) { const [E, e] = mk(); e.drawImage(mask, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, dx, dy); e.globalCompositeOperation = 'source-in'; e.fillStyle = cc; e.fillRect(0, 0, cw, chh); b.drawImage(E, 0, 0); } return c; };
    const gold = face(G0, 1);
    return { body, gold, mask, w, P, hh, ch }; }
function ttSheen(ctx, g, X, a) { if (a <= 0.01) return; const c = pooled('ttSh', 460, 760), b = c.getContext('2d'); b.drawImage(g.mask, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = lg(b, X - 90, 0, X + 90, 70, [[0, 'rgba(255,255,240,0)'], [0.5, `rgba(255,255,236,${0.85 * a})`], [1, 'rgba(255,255,240,0)']]); b.fillRect(0, 0, 460, 760); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(c, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.restore(); }
function textInit() { let x = 0; TT.G = [...'PROTOPORPHYRIA'].map((ch, i) => { const g = ttLetter(ch, 190, 1.95, 1 + i); g.x = x; x += g.w - 7; return g; }); TT.tot = x + 7; }
POSTFN.push((ctx, t) => { const T = TT.t; if (t < T - 0.003 || t >= TT.end) return; const u = t - T, k = 1010 / TT.tot, Y0 = 330, go = span(t, TT.out, TT.end), s0 = 1 + 0.012 * u + 0.34 * Math.exp(-u / 0.034), al = 1 - smooth(go), pb = Math.exp(-(((t - T) % JB) / 0.09));
    ctx.save(); ctx.globalAlpha = 0.86 * al * smooth(u / 0.04); ctx.translate(540, Y0); ctx.scale(1, 0.40); ctx.fillStyle = rg(ctx, 0, 0, 60, 760, [[0, 'rgba(14,4,18,0.94)'], [0.45, 'rgba(14,4,18,0.70)'], [0.75, 'rgba(14,4,18,0.25)'], [1, 'rgba(14,4,18,0)']]); ctx.fillRect(-760, -760, 1520, 1520); ctx.restore(); glow(ctx, 540, Y0, 820, '#ff9a4a', (0.42 * Math.exp(-u / 0.14) + 0.10 * pb) * al);
    TT.G.forEach((g, i) => { const X = 540 + (g.x + g.w / 2 - TT.tot / 2) * k * s0, Y = Y0 + 7 * Math.exp(-u / 0.10) * Math.sin(u * 70) - 40 * go * go, a = damp(t, T, (i % 2 ? 1 : -1) * 0.016, 7, 0.1); ctx.save(); ctx.globalAlpha = al; ctx.translate(X, Y); ctx.rotate(a); ctx.scale(k * s0, k * s0); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.drawImage(g.gold, -g.w / 2 - g.P, -g.hh / 2 - g.P); for (const b of [0.05, 2 * JB, 4 * JB - 0.2]) { const w = (u - b - 0.028 * i) / 0.30; if (w > 0 && w < 1) ttSheen(ctx, g, lerp(-60, g.w + 260, w), 0.9); } ctx.restore(); }); });
// ---- the narration, as it is spoken
const KC_R = '#ff5a46', KC_G = '#f2c063';
cap(0.06, 1.36, ['IN MEDIEVAL EUROPE,'], ['MEDIEVAL'], { hlCol: KC_G, size: 84 });
cap(1.48, 2.36, ['SOME PEOPLE FEARED'], ['FEARED'], { hlCol: KC_R, size: 84 });
cap(2.48, 3.07, ['THE SUN'], ['SUN'], { hlCol: KC_G, size: 112 });
cap(3.19, 4.38, ['MORE THAN', 'THE DARKNESS.'], ['DARKNESS'], { hlCol: KC_R, size: 92 });
// ---- what the picture alone cannot say
cap(8.86, 10.47, ['SUNLIGHT CAUSED', 'INTENSE PAIN'], ['INTENSE', 'PAIN'], { hlCol: KC_R, size: 92 });
cap(11.93, 13.80, ['BUT LEFT ALMOST', 'NO VISIBLE SIGNS'], ['NO', 'VISIBLE', 'SIGNS'], { hlCol: KC_G, size: 92 });
