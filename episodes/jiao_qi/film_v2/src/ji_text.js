// ============================================================================
// JIAO QI · title and captions, drawn after the grade.
// The title is written with a wide brush: warm ivory that drowns in dark red toward the foot of the letters, dry bristle marks in the strokes, a torn stroke of black ink behind it. Under it the two characters of the time,
// jiao qi, "foot qi", brushed one after the other on the beat. It goes the way ink goes in water. Behind it the scene never stops.
// ============================================================================
'use strict';
const TT = { G: [], H: [], B: null, t: bt(12), h: [bt(12) + JB / 2, bt(12) + JB * 0.75], out: 7.46, end: 7.80 };
const TTB = [[0, '#fffaf0'], [0.34, '#f8ead0'], [0.56, '#f0d4a8'], [0.68, '#e0946a'], [0.80, '#b4342c'], [1, '#6a0f1a']], TTH = [[0, '#ff7a5c'], [0.30, '#e23c30'], [0.68, '#b01c24'], [1, '#780e1a']];
// bristle marks: thin gaps along the writing direction, more toward the end of a stroke
function ttBrush(b, w, h, P, q, n, dir, c) { for (let i = 0; i < n; i++) { const x = P + w * q(), y = P + h * q(), l = (40 + 120 * q()) * (dir ? 1 : 0.7), a = (dir ? Math.PI / 2 : 0) + (q() - 0.5) * 0.24, L = []; for (let k = 0; k <= 4; k++) L.push([x + Math.cos(a) * l * k / 4 + (q() - 0.5) * 3, y + Math.sin(a) * l * k / 4 + (q() - 0.5) * 3]); b.fillStyle = c; gzRib(b, L, 0.3, 0.9 + 2.2 * q(), 0.3); } }
function ttLetter(ch, px, sy, seed, font, G, o = {}) { const P = 90, F = font(px), m = mkCanvas(8, 8).getContext('2d'); m.font = F; const w = m.measureText(ch).width, hh = px * (o.cap ?? 0.71) * sy, cw = Math.ceil(w + 2 * P + (o.right || 0)), chh = Math.ceil(hh + 2 * P + (o.desc || 0)), base = P + hh, T = (x, f, dx = 0, dy = 0) => { x.save(); x.translate(P + dx, base + dy); x.scale(1, sy); x.font = F; x.lineJoin = 'round'; f(x); x.restore(); }, mk = () => { const c = mkCanvas(cw, chh); return [c, c.getContext('2d', { willReadFrequently: true })]; }, q = rngFrom(seed * 131 + 7);
    const [mask, k] = mk(); T(k, x => { x.fillStyle = '#000'; x.fillText(ch, 0, 0); });
    const [body, x] = mk(); for (let i = 11; i > 0; i -= 2) T(x, z => { z.lineWidth = 17; z.strokeStyle = '#080507'; z.strokeText(ch, 0, 0); }, i * 0.3, i); T(x, z => { z.lineWidth = 16; z.strokeStyle = '#0d0709'; z.strokeText(ch, 0, 0); }); T(x, z => { z.lineWidth = 6.5; z.strokeStyle = o.rim || '#7c1620'; z.strokeText(ch, 0, 0); });
    const [face, b] = mk(); b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = lg(b, 0, P, 0, base, G); b.fillRect(0, 0, cw, chh); b.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 46; i++) { const X = P + w * q(), Y = P + hh * q(), R = 14 + 34 * q(); b.fillStyle = rg(b, X, Y, 1, R, [[0, i % 2 ? 'rgba(120,20,26,0.16)' : 'rgba(255,255,250,0.20)'], [1, 'rgba(0,0,0,0)']]); b.fillRect(X - R, Y - R, R * 2, R * 2); }
    ttBrush(b, w, hh, P, q, o.n ?? 70, 1, 'rgba(74,12,20,0.42)'); ttBrush(b, w, hh, P, q, (o.n ?? 70) * 0.5, 0, 'rgba(255,250,236,0.36)');
    for (const [dx, dy, cc] of [[5, 6, 'rgba(255,255,248,0.60)'], [-6, -8, 'rgba(60,6,14,0.60)']]) { const [E, e] = mk(); e.drawImage(mask, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, dx, dy); e.globalCompositeOperation = 'source-in'; e.fillStyle = cc; e.fillRect(0, 0, cw, chh); b.drawImage(E, 0, 0); }
    // dry ends: bristles have left the paper here and there, the dark ground shows through
    b.globalCompositeOperation = 'destination-out'; ttBrush(b, w, hh, P, q, o.dry ?? 26, 1, 'rgba(0,0,0,0.62)');
    return { body, face, w, P, hh, ch, cw, chh }; }
// one wide stroke of black ink, torn at the ends
function ttStroke(w, h, seed) { const c = mkCanvas(w, h), b = c.getContext('2d'), r = rngFrom(seed), Y = (u, v) => h * (0.09 + 0.82 * v) + 20 * Math.sin(u * 2.7 + 0.5) - 14 * u, rib = (v, x0, x1, th, dry) => { const L = []; for (let k = 0; k <= 10; k++) { const u = lerp(x0, x1, k / 10); L.push([w * u, Y(u, v) + (r() - 0.5) * 3]); } const n = L.length; smoothPath(b, L, false, 0.5); b.beginPath(); for (let k = 0; k < n; k++) { const q = k / (n - 1), t = th * Math.min(1, 0.35 + q * 5) * (1 - smooth((q - dry) / (1 - dry)) * 0.97); b[k ? 'lineTo' : 'moveTo'](L[k][0], L[k][1] - t / 2); } for (let k = n - 1; k >= 0; k--) { const q = k / (n - 1), t = th * Math.min(1, 0.35 + q * 5) * (1 - smooth((q - dry) / (1 - dry)) * 0.97); b.lineTo(L[k][0], L[k][1] + t / 2); } b.closePath(); b.fill(); };
    b.fillStyle = '#0b0609'; for (let i = 0; i < 30; i++) { const v = (i + 0.5) / 30, e = Math.sin(Math.PI * v) ** 0.5; rib(v, 0.075 - 0.055 * e * r(), 0.86 + 0.08 * e + 0.05 * r(), h / 30 * 2.1, 0.86); }
    for (let i = 0; i < 90; i++) { const v = r(), e = Math.sin(Math.PI * v) ** 0.5; rib(v, 0.055 - 0.05 * e * r(), 0.90 + 0.10 * e * r(), 3 + 6 * r(), 0.72 + 0.16 * r()); }
    b.globalCompositeOperation = 'destination-out'; b.fillStyle = 'rgba(0,0,0,0.55)'; for (let i = 0; i < 44; i++) { const v = 0.04 + 0.92 * r(), x = 0.66 + 0.26 * r(); rib(v, x, x + 0.10 + 0.24 * r(), 1.5 + 4 * r(), 0.6); } return c; }
function textInit() { const cz = px => `900 ${px}px 'Cinzel'`; let x = 0; TT.G = [...'JIAO QI'].map((ch, i) => { if (ch === ' ') { x += 74; return null; } const g = ttLetter(ch, 250, 1.52, i + 1, cz, TTB, { desc: 120, right: ch === 'Q' ? 160 : 0 }); g.x = x; x += g.w + 4; return g; }).filter(Boolean); TT.tot = x - 4; TT.H = [...'\u8173\u6c23'].map((ch, i) => { const g = ttLetter(ch, 250, 1, 20 + i, px => `700 ${px}px 'WenKai TC'`, TTH, { cap: 0.86, desc: 60, rim: '#f4dfba', n: 90, dry: 40 }); return g; }); TT.B = ttStroke(1180, 660, 5); }
POSTFN.push((ctx, t) => { const T = TT.t; if (t < T - 0.003 || t >= TT.end) return; const u = t - T, go = span(t, TT.out, TT.end), k = 950 / TT.tot, kk = kickE(t, 0.10), s0 = 1 + 0.012 * u + 0.34 * Math.exp(-u / 0.030) + damp(t, T + 0.06, -0.022, 6, 0.09) + 0.008 * kk * smooth(u * 3), Y0 = 468, off = easeIn(go, 2);
    // the ink stroke is pulled across in a tenth of a second
    { const q = easeOut(clamp((u + 0.02) / 0.15), 2.2), c = pooled('ttB', 1180, 660), b = c.getContext('2d'); b.drawImage(TT.B, 0, 0); b.globalCompositeOperation = 'destination-in'; const e = q * 1500 - 160; b.fillStyle = lg(b, e - 150, 0, e, 0, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); b.fillRect(0, 0, 1180, 660); ctx.save(); ctx.globalAlpha = 0.68 * (1 - smooth(go * 1.2)); ctx.translate(540, 566); ctx.rotate(-0.024); ctx.scale(1 + 0.05 * off, 1 + 0.10 * off); ctx.drawImage(c, -590, -330); ctx.restore(); glow(ctx, 540, Y0, 820, '#ff6a48', 0.42 * Math.exp(-u / 0.13)); }
    TT.G.forEach((g, i) => { const f = easeIn(clamp(go * 1.5 - 0.06 * i), 1.8), al = 1 - smooth(f * 1.2); if (al <= 0) return; const X = 540 + (g.x + g.w / 2 - TT.tot / 2) * k * s0 + 16 * f * Math.sin(i * 2.1), Y = Y0 + (i % 2 ? 4 : -4) * Math.exp(-u / 0.2) - 34 * f, a = damp(t, T, (i % 2 ? 1 : -1) * 0.018, 7, 0.1); ctx.save(); ctx.globalAlpha = al; if (f > 0.02) ctx.filter = `blur(${(9 * f).toFixed(1)}px)`; ctx.translate(X, Y); ctx.rotate(a); ctx.scale(k * s0, k * s0 * (1 + 0.10 * f)); ctx.drawImage(g.body, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.drawImage(g.face, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.restore(); });
    // the two characters: brushed from above, one on the beat, one on the eighth after it
    TT.H.forEach((g, i) => { const v = t - TT.h[i]; if (v < -0.02) return; const q = easeOut(clamp((v + 0.02) / 0.20), 1.8), f = easeIn(clamp(go * 1.5 - 0.3 + 0.1 * i), 1.8), al = 1 - smooth(f * 1.2); if (al <= 0) return; const sc = 0.92 * (1 + 0.16 * Math.exp(-Math.max(0, v) / 0.05) + 0.010 * (t - T)), c = pooled('ttH' + i, g.cw, g.chh), b = c.getContext('2d'); b.drawImage(g.body, 0, 0); b.drawImage(g.face, 0, 0); if (q < 1) { b.globalCompositeOperation = 'destination-in'; const e = q * (g.chh + 120); b.fillStyle = lg(b, -40, e - 120, 40, e, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); b.fillRect(0, 0, g.cw, g.chh); } ctx.save(); ctx.globalAlpha = al; if (f > 0.02) ctx.filter = `blur(${(9 * f).toFixed(1)}px)`; ctx.translate(540 + (i ? 1 : -1) * 138, 762 - 20 * f); ctx.scale(sc, sc); ctx.drawImage(c, -g.w / 2 - g.P, -g.hh / 2 - g.P); ctx.restore(); }); });
// ---------------------------------------------------------------- captions: the words of the narrator, then the brief's three lines, in the channel's approved style
const KC_R = '#ff5a46', KC_G = '#f2c063';
cap(0.28, 1.46, ['In 610 AD,'], ['610', 'AD'], { hlCol: KC_G, size: 104 });
cap(1.57, 2.40, ['Chinese doctors'], ['doctors'], { hlCol: KC_G, size: 92 });
cap(2.47, 3.44, ['described', 'a disease'], ['disease'], { hlCol: KC_R, size: 92 });
cap(3.63, 4.57, ['that crawled', 'from your feet'], ['crawled', 'feet'], { hlCol: KC_R, size: 92 });
cap(4.68, 5.26, ['to your heart.'], ['heart'], { hlCol: KC_R, size: 104 });
cap(8.22, 9.72, ['It started', 'with tingling.'], ['tingling'], { hlCol: KC_G, size: 92 });
cap(9.92, 11.50, ['Then came', 'the numbness.'], ['numbness'], { hlCol: KC_R, size: 92 });
cap(12.16, 15.2, ['It felt like insects', 'crawling under the skin.'], ['insects', 'crawling'], { hlCol: KC_R, size: 80 });
// ---------------------------------------------------------------- the full film: 15 to 60 seconds. One idea at a time, off the cuts, long enough to read twice
cap(15.42, 17.10, ['Then his legs'], ['legs'], { hlCol: KC_R, size: 96 });
cap(17.22, 19.52, ['stopped', 'obeying him.'], ['stopped'], { hlCol: KC_R, size: 96 });
cap(19.90, 21.90, ['Some patients'], ['patients'], { hlCol: KC_G, size: 96 });
cap(22.06, 25.80, ['could no', 'longer walk.'], ['walk'], { hlCol: KC_R, size: 96 });
cap(26.16, 30.28, ['Some legs', 'swelled.'], ['swelled'], { hlCol: KC_G, size: 96 });
cap(30.54, 32.12, ['Others', 'grew weak.'], ['weak'], { hlCol: KC_R, size: 96 });
cap(32.44, 35.78, ['Some felt', 'invisible fingers'], ['invisible', 'fingers'], { hlCol: KC_R, size: 92 });
cap(35.96, 39.26, ['climbing toward', 'their heart.'], ['heart'], { hlCol: KC_R, size: 92 });
cap(39.58, 43.24, ['Their hearts', 'raced.'], ['raced'], { hlCol: KC_R, size: 96 });
cap(43.60, 46.42, ['Breathing', 'became difficult.'], ['Breathing'], { hlCol: KC_G, size: 92 });
cap(46.80, 49.04, ['Severe cases'], ['Severe'], { hlCol: KC_G, size: 96 });
cap(49.18, 51.78, ['could be fatal.'], ['fatal'], { hlCol: KC_R, size: 96 });
cap(52.12, 55.34, ['Some cases', 'may have been'], ['Some'], { hlCol: KC_G, size: 92 });
cap(55.52, 57.20, ['BERIBERI'], ['BERIBERI'], { hlCol: KC_R, size: 168 });
cap(57.36, 60.2, ['Caused by', 'vitamin B1 deficiency.'], ['vitamin', 'B1'], { hlCol: KC_G, size: 88 });
