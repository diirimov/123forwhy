// ============================================================================
// PROTOPORPHYRIA · title and captions, drawn after the grade. The letters are cut like those of SCROFULA (ttLetter, ttSheen: copied): gold above, and from below the ember that burns under the skin
// ============================================================================
'use strict';
const TT = { t: bt(11), out: 6.88, end: 7.05 };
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
// V2: the title of our medical films (KURU, TETANUS): narrow capitals, wide set, between two thin rules. 860 px of 1080, above the face
const TTG = [[0, '#fffaf0'], [0.42, '#f6e2ba'], [0.62, '#e8b878'], [0.84, '#c8703c'], [1, '#8a3420']];
const T2 = { t: bt(129.5), out: 59.30, end: 59.52 };
function textInit() { const A = ttWord('PROTOPORPHYRIA'), B = ttWord('ERYTHROPOIETIC'); TT.G = A.G; TT.tot = A.tot; T2.L = [B, A]; }
function ttWord(word) { const px = 150; let x = 0; const G = [...word].map((ch, i) => { const F = `700 ${px}px 'Cinzel'`, m = mkCanvas(8, 8).getContext('2d'); m.font = F; const w = m.measureText(ch).width, P = 50, hh = px * 0.71 * 1.36, c = mkCanvas(Math.ceil(w + 2 * P), Math.ceil(hh + 2 * P)), q = c.getContext('2d'), T = f => { q.save(); q.translate(P, P + hh); q.scale(1, 1.36); q.font = F; q.lineJoin = 'round'; f(); q.restore(); }; q.shadowColor = 'rgba(10,2,10,0.95)'; q.shadowBlur = 22; T(() => { q.lineWidth = 11; q.strokeStyle = '#120812'; q.strokeText(ch, 0, 0); }); q.shadowBlur = 0; T(() => { q.fillStyle = lg(q, 0, -px * 0.71, 0, 0, TTG); q.fillText(ch, 0, 0); q.lineWidth = 1.6; q.strokeStyle = 'rgba(255,244,214,0.75)'; q.strokeText(ch, 0, 0); }); const g = { body: c, w, P, hh, x }; x += w + 5; return g; }); return { G, tot: x - 5 }; }
POSTFN.push((ctx, t) => { const T = TT.t; if (t < T - 0.003 || t >= TT.end) return; const u = t - T, k = 852 / TT.tot, Y0 = 246, al = smooth(u / 0.10) * (1 - smooth(span(t, TT.out, TT.end))), gr = easeOut(clamp(u / 0.55), 2.4), sp = lerp(0.955, 1, gr) + 0.006 * u;
    ctx.save(); ctx.globalAlpha = 0.80 * al; ctx.translate(540, Y0); ctx.scale(1, 0.34); ctx.fillStyle = rg(ctx, 0, 0, 40, 700, [[0, 'rgba(12,4,18,0.88)'], [0.5, 'rgba(12,4,18,0.6)'], [1, 'rgba(12,4,18,0)']]); ctx.fillRect(-700, -700, 1400, 1400); ctx.restore(); glow(ctx, 540, Y0, 620, '#ff8a4a', 0.20 * Math.exp(-u / 0.25) * al);
    TT.G.forEach((g, i) => { const a = al * smooth((u - 0.016 * Math.abs(i - 6.5)) / 0.12); ctx.save(); ctx.globalAlpha = a; ctx.translate(540 + (g.x + g.w / 2 - TT.tot / 2) * k * sp, Y0); ctx.scale(k, k); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); const w = (u - 0.35 - 0.05 * i) / 0.3; if (w > 0 && w < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a * Math.sin(w * Math.PI); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); } ctx.restore(); });
    for (const sd of [-1, 1]) { const y = Y0 + sd * 78, l = 426 * easeOut(clamp((u - 0.05) / 0.5), 3); ctx.save(); ctx.globalAlpha = 0.9 * al; ctx.fillStyle = lg(ctx, 540 - l, 0, 540 + l, 0, [[0, 'rgba(240,190,120,0)'], [0.2, '#f0c88c'], [0.5, '#fff0d0'], [0.8, '#f0c88c'], [1, 'rgba(240,190,120,0)']]); ctx.fillRect(540 - l, y - 1.2, 2 * l, 2.4); ctx.translate(540, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#ffe6b8'; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); } });
// the full name at the end: two lines of one width between the same two rules
POSTFN.push((ctx, t) => { const T = T2.t; if (t < T - 0.003 || t >= T2.end) return; const u = t - T, al = smooth(u / 0.12) * (1 - smooth(span(t, T2.out, T2.end))), gr = easeOut(clamp(u / 0.7), 2.4), sp = lerp(0.955, 1, gr) + 0.004 * u, Y = [252, 398], C = 325;
    ctx.save(); ctx.globalAlpha = 0.80 * al; ctx.translate(540, C); ctx.scale(1, 0.46); ctx.fillStyle = rg(ctx, 0, 0, 40, 720, [[0, 'rgba(8,6,24,0.88)'], [0.5, 'rgba(8,6,24,0.6)'], [1, 'rgba(8,6,24,0)']]); ctx.fillRect(-720, -720, 1440, 1440); ctx.restore(); glow(ctx, 540, C, 680, '#ff9a5a', 0.18 * Math.exp(-u / 0.3) * al);
    T2.L.forEach((L, n) => { const k = 852 / L.tot; L.G.forEach((g, i) => { const a = al * smooth((u - 0.02 * Math.abs(i - 6.5) - 0.12 * n) / 0.14); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540 + (g.x + g.w / 2 - L.tot / 2) * k * sp, Y[n]); ctx.scale(k, k); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); const w = (u - 0.55 - 0.05 * i) / 0.3; if (w > 0 && w < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a * Math.sin(w * Math.PI); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); } ctx.restore(); }); });
    for (const sd of [-1, 1]) { const y = C + sd * 150, l = 426 * easeOut(clamp((u - 0.05) / 0.5), 3); ctx.save(); ctx.globalAlpha = 0.9 * al; ctx.fillStyle = lg(ctx, 540 - l, 0, 540 + l, 0, [[0, 'rgba(240,190,120,0)'], [0.2, '#f0c88c'], [0.5, '#fff0d0'], [0.8, '#f0c88c'], [1, 'rgba(240,190,120,0)']]); ctx.fillRect(540 - l, y - 1.2, 2 * l, 2.4); ctx.translate(540, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#ffe6b8'; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); } });
// ---- the narration, as it is spoken
const KC_R = '#ff5a46', KC_G = '#f2c063';
cap(0.06, 1.36, ['IN MEDIEVAL EUROPE,'], ['MEDIEVAL'], { hlCol: KC_G, size: 84 });
cap(1.48, 2.36, ['SOME PEOPLE FEARED'], ['FEARED'], { hlCol: KC_R, size: 84 });
cap(2.48, 3.07, ['THE SUN'], ['SUN'], { hlCol: KC_G, size: 112 });
cap(3.19, 4.38, ['MORE THAN', 'THE DARKNESS.'], ['DARKNESS'], { hlCol: KC_R, size: 92 });
// ---- what the picture alone cannot say
cap(8.86, 10.47, ['SUNLIGHT CAUSED', 'INTENSE PAIN'], ['INTENSE', 'PAIN'], { hlCol: KC_R, size: 92 });
cap(11.93, 13.80, ['BUT LEFT ALMOST', 'NO VISIBLE SIGNS'], ['NO', 'VISIBLE', 'SIGNS'], { hlCol: KC_G, size: 92 });
// ---- the rest of the story; every line comes in on a beat of its scene
cap(bt(34.4), bt(40.4), ['A SUBSTANCE BUILT UP', 'IN HIS BLOOD'], ['BLOOD'], { hlCol: KC_R, size: 84 });
cap(bt(42.2), bt(47.7), ['SUNLIGHT TRIGGERED', 'A PAINFUL REACTION'], ['PAINFUL', 'REACTION'], { hlCol: KC_R, size: 84 });
cap(bt(52.2), bt(56), ['IT FELT', 'LIKE BURNING'], ['BURNING'], { hlCol: KC_R, size: 96 });
cap(bt(56.6), bt(62), ['YET HIS SKIN', 'LOOKED NORMAL'], ['NORMAL'], { hlCol: KC_G, size: 92, y: 1470 });
cap(bt(64.4), bt(71.4), ['EVEN', 'IN DARKNESS...'], ['DARKNESS'], { hlCol: KC_G, size: 96, y: 300 });
cap(bt(72.4), bt(79.6), ['THE PAIN COULD', 'LAST FOR DAYS'], ['DAYS', 'PAIN'], { hlCol: KC_R, size: 92 });
cap(bt(81), bt(87.6), ['FOR MANY, IT BEGINS', 'IN CHILDHOOD'], ['CHILDHOOD'], { hlCol: KC_G, size: 84 });
cap(bt(90), bt(95.6), ['A RARE INHERITED', 'CONDITION'], ['INHERITED'], { hlCol: KC_R, size: 92 });
cap(bt(97), bt(103.6), ['HE LEARNED', 'TO AVOID THE LIGHT'], ['LIGHT'], { hlCol: KC_G, size: 84 });
cap(bt(105), bt(111.6), ['WHILE EVERYONE ELSE', 'ENJOYED IT'], ['EVERYONE', 'ELSE'], { hlCol: KC_G, size: 80 });
cap(bt(112.5), bt(118.6), ['ONLY', 'AFTER SUNSET...'], ['SUNSET'], { hlCol: KC_G, size: 96 });
cap(bt(120.4), bt(124.7), ['COULD HE WALK', 'WITHOUT FEAR'], ['WITHOUT', 'FEAR'], { hlCol: KC_G, size: 92 });
