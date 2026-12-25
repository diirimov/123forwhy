// ============================================================================
// SCURVY · the title and the captions, drawn after the grade.
// The title is cut from old bone, tall and rooted like teeth, with the night's snow lying on it. It falls on beat 16. One letter is loose; it wobbles on the notes, and on beat 19 it is out
// ============================================================================
'use strict';
const TT = { G: [], t: bt(16), loose: bt(19), land: 8.60 };
const TTB = [[0, '#fffdf4'], [0.44, '#f8eed6'], [0.62, '#ecd7a8'], [0.78, '#cfa468'], [0.90, '#a8694a'], [1, '#7c3a3a']];
// one letter: ink, a dark side, bone, cracks, snow on every edge that looks up, small icicles under it. sy: how much taller than the type
// an N without the type's long tail: the same bones, a foot like its neighbours
const TTN = [[4, -197], [48, -190], [90, -191], [74, -168], [104, -112], [136, -38], [135, -110], [134, -168], [117, -191], [160, -189], [207, -197], [183, -168], [175, -132], [184, -96], [174, -56], [172, -14], [156, 22], [138, -4], [112, -34], [84, -72], [66, -104], [66, -48], [70, -10], [90, 10], [62, -4], [44, -12], [24, 8], [2, 24], [20, -12], [28, -52], [18, -98], [28, -140], [26, -168]];
function ttLetter(ch, px, sy, seed, o = {}) { const P = 90, m = mkCanvas(8, 8).getContext('2d'); m.font = `400 ${px}px 'New Rocker'`; const w = m.measureText(ch).width, hh = px * 0.74 * sy, cw = Math.ceil(w + 2 * P), chh = Math.ceil(hh + 2 * P), base = P + hh, r = rngFrom(seed * 131 + 7); const T = (x, f, dx = 0, dy = 0) => { x.save(); x.translate(P + dx, base + dy); x.scale(1, sy); x.font = `400 ${px}px 'New Rocker'`; x.lineJoin = 'round'; f(x); x.restore(); };
    const pt = x => { smoothPath(x, TTN, true, 0.22); }, SK = x => { if (o.path) { pt(x); x.stroke(); } else x.strokeText(ch, 0, 0); }, FL = x => { if (o.path) { pt(x); x.fill(); } else x.fillText(ch, 0, 0); };
    const mask = mkCanvas(cw, chh), k = mask.getContext('2d', { willReadFrequently: true }); T(k, x => { x.fillStyle = '#000'; FL(x); });
    const c = mkCanvas(cw, chh), x = c.getContext('2d'); for (let i = 16; i > 0; i -= 2) T(x, z => { z.lineWidth = 15; z.strokeStyle = '#0c0812'; SK(z); }, i * 0.55, i); for (let i = 14; i > 0; i -= 2) T(x, z => { z.fillStyle = z.strokeStyle = i > 8 ? '#24182c' : '#50283a'; z.lineWidth = 3; SK(z); FL(z); }, i * 0.55, i); T(x, z => { z.lineWidth = 13; z.strokeStyle = '#120b10'; SK(z); });
    const B = mkCanvas(cw, chh), b = B.getContext('2d'); b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = lg(b, 0, P, 0, base, o.pal || TTB); b.fillRect(0, 0, cw, chh); b.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 26; i++) { const X = P + w * r(), Y = P + hh * r(), R = 20 + 60 * r(); b.fillStyle = rg(b, X, Y, 1, R, [[0, r() < 0.4 ? 'rgba(150,96,60,0.14)' : 'rgba(255,253,244,0.30)'], [1, 'rgba(120,70,40,0)']]); b.fillRect(X - R, Y - R, R * 2, R * 2); }
    for (let i = 0; i < 12; i++) { const X = P + w * r(), Y = P + hh * (0.45 + 0.5 * r()), l = 20 + 50 * r(); line(b, [[X, Y], [X + 3 * (r() - 0.5), Y + l * 0.5], [X + 5 * (r() - 0.5), Y + l]], 0.8 + 1.4 * r(), `rgba(120,64,44,${0.12 + 0.16 * r()})`); }
    for (let i = 0; i < 5; i++) { let X = P + w * (0.1 + 0.8 * r()), Y = P + hh * (0.1 + 0.8 * r()), a = r() * TAU; const L = [[X, Y]]; for (let j = 0; j < 6; j++) { a += (r() - 0.5) * 1.2; X += Math.cos(a) * 13; Y += Math.sin(a) * 17; L.push([X, Y]); } line(b, L, 2.4, 'rgba(58,26,20,0.75)'); line(b, L.map(q => [q[0] + 1.6, q[1] + 1.6]), 1.4, 'rgba(255,250,230,0.5)'); }
    // the lit rim and the turned-away side
    { const E = mkCanvas(cw, chh), e = E.getContext('2d'); e.drawImage(mask, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, 5, 6); e.globalCompositeOperation = 'source-in'; e.fillStyle = 'rgba(255,255,248,0.75)'; e.fillRect(0, 0, cw, chh); b.drawImage(E, 0, 0); const D = mkCanvas(cw, chh), d = D.getContext('2d'); d.drawImage(mask, 0, 0); d.globalCompositeOperation = 'destination-out'; d.drawImage(mask, -8, -9); d.globalCompositeOperation = 'source-in'; d.fillStyle = 'rgba(74,34,40,0.55)'; d.fillRect(0, 0, cw, chh); b.drawImage(D, 0, 0); } x.drawImage(B, 0, 0);
    // where does snow lie? Every step down from air to bone that is not a wall
    if (o.bare) return { c, w, P, hh, ch };
    const D = k.getImageData(0, 0, cw, chh).data, op = (X, Y) => D[(Y * cw + X) * 4 + 3] > 128, top = [], bot = []; for (let X = 2; X < cw - 2; X += 3) { let y0 = -1; for (let Y = 1; Y < chh - 1; Y++) { if (op(X, Y) && !op(X, Y - 1)) { top.push([X, Y]); y0 = Y; } if (!op(X, Y) && op(X, Y - 1)) bot.push([X, Y, Y - y0]); } }
    const fl = L => L.filter(([X, Y]) => { const n = L.filter(q => Math.abs(q[0] - X) === 3 && Math.abs(q[1] - Y) < 5); return n.length > 1; }), S = fl(top), hgt = X => 7 + 6 * (0.5 + 0.5 * Math.sin(X * 0.055 + seed)) + 3 * Math.sin(X * 0.19 + seed * 2), blob = (c_, dy, g) => { x.fillStyle = c_; for (const [X, Y] of S) { const h = hgt(X) * g; ellipse(x, X, Y - h * 0.35 + dy, 7 * g, h); x.fill(); } }; blob('#1a1626', 1.5, 1.28); blob('#8fa6d6', 1, 1.02); blob('#dfe9fb', -2.5, 0.88); blob('#ffffff', -5, 0.62);
    for (const [X, Y, th] of fl(bot)) { if (r() > 0.10 || th < 14) continue; const l = 12 + 26 * r(); x.fillStyle = '#1a1626'; gzRib(x, [[X, Y + 6], [X + 0.6, Y + 6 + l * 0.6], [X, Y + 9 + l]], 9, 6, 1); x.fillStyle = '#cfdef8'; gzRib(x, [[X, Y + 6], [X + 0.6, Y + 6 + l * 0.6], [X, Y + 5 + l]], 5.6, 3.4, 0.4); }
    return { c, w, P, hh, ch }; }
function textInit() { const px = 262, sy = 1.50, sp = 2; let x = 0; [...'SCURVY'].forEach((ch, i) => { const g = ttLetter(ch, px, sy, i + 1); g.x = x; x += g.w + sp; TT.G.push(g); }); TT.tot = x - sp; ttEndInit(); }
function ttDraw(ctx, g, cx, cy, s, a, al = 1) { ctx.save(); ctx.globalAlpha *= al; ctx.translate(cx, cy); ctx.rotate(a); ctx.scale(s, s); ctx.drawImage(g.c, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.restore(); }
POSTFN.push((ctx, t) => { const T = TT.t; if (t < T - 0.16 || t >= bt(20)) return; const u = t - T, k = 960 / TT.tot, Y0 = 632, inn = clamp((u + 0.16) / 0.16), s0 = u < 0 ? lerp(2.5, 1, easeIn(inn, 1.6)) : 1 + damp(t, T, 0.05, 6, 0.09) + 0.030 * u, al = u < 0 ? smooth(inn * 1.5) : 1, sag = u < 0 ? 0 : 9 * Math.exp(-u / 0.09), n = opNoteT(t);
    if (u >= 0) glow(ctx, 540, Y0, 760, '#cfe0ff', 0.10 + 0.42 * Math.exp(-u / 0.12));
    const pos = i => { const g = TT.G[i]; return [540 + (g.x + g.w / 2 - TT.tot / 2) * k * s0, Y0 + sag + (i % 2 ? 3 : -3) * Math.exp(-Math.max(0, u) / 0.2)]; };
    TT.G.forEach((g, i) => { const [X, Y] = pos(i), V_ = g.ch === 'V', gustA = u < 0 ? (i - 2.5) * 0.05 * (1 - inn) : 0.006 * Math.sin(t * 2.2 + i * 1.7) + damp(t, T, (i % 2 ? 1 : -1) * 0.035, 7, 0.10); if (!V_) { ttDraw(ctx, g, X, Y, k * s0, gustA, al); return; }
        // the loose one hangs by its top edge: every note moves it a little further
        const L = TT.loose; if (t < L) { const W = [[7.50, 0.035], [7.941, 0.060], [8.05, 0.05], [8.16, 0.095], [8.27, 0.13]], a = W.reduce((q, [w, A], j) => q + damp(t, w, A * (j % 2 ? -1 : 1), 7.5, 0.10), 0), dr = 10 * smooth(span(t, 7.5, 7.6)) + 12 * smooth(span(t, 8.16, 8.26)) + 14 * smooth(span(t, 8.27, 8.37)), h = g.hh * k * 0.42; ctx.save(); ttDraw(ctx, g, X - Math.sin(a) * -h, Y + dr - h * (1 - Math.cos(a)), k * s0, gustA + a, al); ctx.restore(); return; }
        const R = window.rfLand || typeof rfLand === 'function' ? rfLand(t) : { x: 640, y: 1160, a: 0.2 }, v = clamp((t - L) / (TT.land - L)), e = 0.12 * v + 0.88 * v * v, sc = k * s0 * lerp(1, 0.62, smooth(v)), a0 = 0.13, a1 = R.a + 0.34, st_ = t > TT.land ? damp(t, TT.land, 0.07, 8, 0.07) : 0, Yl = R.y - g.hh * sc * 0.5 * 0.86 + 26; ttDraw(ctx, g, lerp(X, R.x + 10, e), lerp(Y + 36, Yl, e), sc, lerp(a0, a1 - 0.9 * Math.sin(Math.PI * v) * 0.8, v) + st_, 1); });
    if (t >= TT.land && typeof rfRoofFront === 'function') rfRoofFront(ctx, t);
    // snow shaken off by the blow and by the letter that goes
    const r = rngFrom(77), puff = (x, y, n, t0, w, h, up) => { const q = t - t0; if (q < 0 || q > 0.9) return; for (let i = 0; i < n; i++) { const a = r() * TAU, v = 60 + 260 * r(), px = x + (r() - 0.5) * w + Math.cos(a) * v * q, py = y + (r() - 0.5) * h - up * r() * q + 620 * q * q, R = (2 + 6 * r()) * (1 - q * 0.8); if (R <= 0) continue; ctx.fillStyle = `rgba(244,249,255,${0.95 * (1 - q / 0.9)})`; ellipse(ctx, px, py, R * 1.2, R); ctx.fill(); } }; ctx.save(); puff(540, Y0 - 150, 90, T, 940, 60, 220); { const [X, Y] = pos(4); puff(X, Y - 130, 26, TT.loose, 150, 40, 40); puff(X, Y - 130, 8, 7.941, 150, 20, 20); puff(X, Y - 130, 12, 8.27, 150, 20, 20); } ctx.restore();
    if (u >= 0) snowFall(ctx, t, { n: 46, wind: -170, fall: 300, a: 0.9, seed: 91, k: [0.14, 0.5, 0.36] }); });
const opNoteT = t => hitEnv(t, LEAD, 0.12, 0.015);
// ---------------------------------------------------------------- V2: the captions of the client's second brief, word for word; the first four stand on the narrator's words (audio/narration.json)
const RD = '#ff5a46', GLD = '#f2c063';
cap(0.03, 1.20, ['IN THE 1400s'], ['1400s'], { hlCol: GLD, size: 100, y: 1392 });
cap(1.27, 2.48, ['A MYSTERIOUS', 'DISEASE'], ['DISEASE'], { hlCol: GLD, size: 92, y: 1392 });
cap(2.60, 3.96, ['TEETH FELL OUT'], ['FELL', 'OUT'], { hlCol: RD, size: 96, y: 1392 });
cap(4.09, 5.95, ['OLD WOUNDS', 'REOPENED'], ['REOPENED'], { hlCol: RD, size: 92, y: 1392, wordTimes: [[4.09, 4.30], [4.80]] });
cap(9.00, 10.78, ['MEDIEVAL EUROPE'], ['EUROPE'], { hlCol: GLD, size: 92, y: 1392 });
cap(11.05, 12.98, ['WINTER SETS IN'], ['WINTER'], { hlCol: '#9ccaff', size: 96, y: 1392 });
cap(13.32, 15.62, ['FRESH FOOD', 'RUNS OUT'], ['RUNS', 'OUT'], { hlCol: RD, size: 92, y: 1392 });
cap(15.95, 18.18, ['WEEKS PASS'], ['WEEKS'], { hlCol: GLD, size: 100, y: 1392 });
cap(18.55, 21.02, ['THE BODY BEGINS', 'TO WEAKEN'], ['WEAKEN'], { hlCol: RD, size: 88, y: 1392 });
cap(22.20, 24.66, ['COLLAGEN PRODUCTION', 'IS DISRUPTED'], ['DISRUPTED'], { hlCol: RD, size: 80, y: 1392 });
cap(24.92, 27.20, ['CONNECTIVE TISSUE', 'WEAKENS'], ['WEAKENS'], { hlCol: RD, size: 86, y: 1392 });
cap(27.42, 29.01, ['BLEEDING GUMS'], ['BLEEDING'], { hlCol: RD, size: 96, y: 1392 });
cap(29.18, 30.77, ['TEETH BECOME', 'LOOSE'], ['LOOSE'], { hlCol: RD, size: 92, y: 1392 });
cap(30.95, 32.54, ['BRUISES APPEAR'], ['BRUISES'], { hlCol: RD, size: 96, y: 1392 });
cap(32.80, 35.92, ['SEVERE', 'JOINT PAIN'], ['PAIN'], { hlCol: RD, size: 92, y: 1392 });
cap(36.25, 38.66, ['EXTREME', 'WEAKNESS'], ['WEAKNESS'], { hlCol: RD, size: 92, y: 1392 });
cap(41.60, 44.80, ['THE CAUSE REMAINED', 'A MYSTERY'], ['MYSTERY'], { hlCol: GLD, size: 86, y: 1392 });
cap(45.95, 48.34, ['LATER, IT', 'DEVASTATED SAILORS'], ['SAILORS'], { hlCol: RD, size: 86, y: 1392 });
cap(48.60, 51.02, ['MONTHS WITHOUT', 'FRESH PRODUCE'], ['MONTHS'], { hlCol: GLD, size: 88, y: 1392 });
cap(51.28, 53.30, ['WHAT WERE THEY', 'MISSING?'], ['MISSING'], { hlCol: '#ffb02e', size: 92, y: 1392 });
cap(53.45, 55.72, ['ONE ESSENTIAL', 'NUTRIENT'], ['NUTRIENT'], { hlCol: '#ffb02e', size: 92, y: 1392 });
// ---------------------------------------------------------------- the last lockup. VITAMIN C in warm gold; below it the old title, its V still missing since 8.4 s. The V it needs comes out of the word VITAMIN
const TTG = [[0, '#fffdee'], [0.30, '#fff0b4'], [0.55, '#ffd264'], [0.78, '#f29c34'], [0.92, '#c0662a'], [1, '#8a3c22']], TE = { V: [], S: [], t: bt(127), s: bt(131), fly: bt(132), v: 58.68 };
function ttEndInit() { let x = 0; [...'VITAMIN C'].forEach((ch, i) => { if (ch === ' ') { x += 74; return; } const g = ttLetter(ch, 262, 1.36, i + 21, { pal: TTG, bare: 1, path: ch === 'N' }); g.x = x; x += g.w + 3; TE.V.push(g); }); TE.vt = x - 3; x = 0; [...'SCURVY'].forEach((ch, i) => { const g = ttLetter(ch, 262, 1.44, i + 1, { bare: 1, pal: ch === 'V' ? TTG : undefined }); g.x = x; x += g.w + 2; TE.S.push(g); }); TE.st = x - 2; }
const ttBand = (ctx, y0, y1, a) => { ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, 'rgba(14,4,16,0)'], [0.22, `rgba(14,4,16,${a})`], [0.78, `rgba(14,4,16,${a})`], [1, 'rgba(14,4,16,0)']]); ctx.fillRect(0, y0, W, y1 - y0); };
POSTFN.push((ctx, t) => { if (t < TE.t - 0.16) return; const u = t - TE.t, k = 950 / TE.vt, Y = 462, inn = clamp((u + 0.16) / 0.16), al = u < 0 ? smooth(inn * 1.4) : 1, s0 = u < 0 ? lerp(2.2, 1, easeIn(inn, 1.6)) : 1 + damp(t, TE.t, 0.045, 6, 0.09) + 0.004 * u, pul = Math.max(hitEnv(t, [56.471, 57.021, 57.243, 57.353, 58.235], 0.16, 0.03) * 0.5, hitEnv(t, [TE.v, 58.90, 59.12], 0.22, 0.03)); ttBand(ctx, 190, 740, 0.44 * al);
    glow(ctx, 540, Y, 720, '#ffb63c', (0.12 + 0.14 * pul) * al + (u >= 0 ? 0.34 * Math.exp(-u / 0.14) : 0)); const pV = i => { const g = TE.V[i]; return [540 + (g.x + g.w / 2 - TE.vt / 2) * k * s0, Y]; };
    TE.V.forEach((g, i) => { const [X, y] = pV(i); ttDraw(ctx, g, X, y + (i % 2 ? 2 : -2) * Math.exp(-Math.max(0, u) / 0.2), k * s0, 0.004 * Math.sin(t * 2 + i), al); });
    // SCURVY
    const v = t - TE.s; if (v < -0.13) return; const ks = 950 / TE.st, YS = 1372, i2 = clamp((v + 0.13) / 0.13), a2 = v < 0 ? smooth(i2 * 1.4) : 1, s2 = v < 0 ? lerp(1.9, 1, easeIn(i2, 1.6)) : 1 + damp(t, TE.s, 0.04, 6, 0.09) + damp(t, TE.v, 0.05, 6, 0.10), pS = i => { const g = TE.S[i]; return [540 + (g.x + g.w / 2 - TE.st / 2) * ks * s2, YS]; }; ttBand(ctx, 1090, 1660, 0.46 * a2);
    TE.S.forEach((g, i) => { if (g.ch === 'V') return; const [X, y] = pS(i), push = t > TE.v ? damp(t, TE.v, i > 4 ? 9 : -9, 7, 0.10) : 0; ttDraw(ctx, g, X + push, y, ks * s2, 0.004 * Math.sin(t * 2.2 + i), a2); });
    if (t > TE.s && t < TE.v) { const [X, y] = pS(4), n = 0.5 + 0.5 * Math.sin((t - TE.s) * 9); glow(ctx, X, y, 190, '#ffb63c', 0.16 + 0.14 * n); }
    // the V: a golden twin rises out of VITAMIN's own V, arcs down and closes the gap
    if (t >= TE.fly) { const g = TE.S[4], A = pV(0), B = pS(4), q = clamp((t - TE.fly) / (TE.v - TE.fly)), e = q < 1 ? easeInOut(q, 2.2) : 1, X = lerp(A[0], B[0], e) - 150 * Math.sin(Math.PI * e) * (1 - e * 0.3), y = lerp(A[1], B[1], e * e * 0.55 + e * 0.45), sc = lerp(k, ks, e) * (1 + 0.16 * Math.sin(Math.PI * q)) * (q >= 1 ? s2 : 1); for (let i = 5; i > 0; i--) { const qq = clamp(q - 0.028 * i), ee = easeInOut(qq, 2.2); if (q < 1 && qq > 0) glow(ctx, lerp(A[0], B[0], ee) - 150 * Math.sin(Math.PI * ee) * (1 - ee * 0.3), lerp(A[1], B[1], ee * ee * 0.55 + ee * 0.45), 130 - 14 * i, '#ffc04c', 0.30 - 0.05 * i); } glow(ctx, X, y, 260 + 60 * pul, '#ffc04c', 0.34 + 0.35 * (q >= 1 ? Math.exp(-(t - TE.v) / 0.25) : 0) + 0.12 * pul); ttDraw(ctx, g, X, y, sc, (q < 1 ? 0.35 * Math.sin(Math.PI * q) : damp(t, TE.v, 0.05, 7, 0.09)), 1);
        const w = t - TE.v; if (w >= 0 && w < 0.9) { const r = rngFrom(91); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = (90 + 330 * r()) * easeOut(clamp(w / 0.8), 2.4), R = (2.5 + 5 * r()) * (1 - w / 0.9); ctx.fillStyle = `rgba(255,206,110,${0.9 * (1 - w / 0.9)})`; ellipse(ctx, B[0] + Math.cos(a) * d, B[1] + Math.sin(a) * d * 1.1 + 120 * w * w, R, R); ctx.fill(); } ctx.restore(); } } });
