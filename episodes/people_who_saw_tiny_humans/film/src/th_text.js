// THE PEOPLE WHO SAW TINY HUMANS · the title, the narration's subtitle (word by word, as spoken), the captions
'use strict';
// ---------------------------------------------------------------- the title: each letter is its own piece of old brass; TINY HUMANS in oxblood
const TT = {};
function ttGlyphs(word, px, sp, c) { const f = `900 ${px}px Cinzel`, m = mkCanvas(8, 8).getContext('2d'); m.font = f; let x = 0; const G = []; for (const ch of word) { const w = m.measureText(ch).width; if (ch !== ' ') { const pad = 40, k = mkCanvas(Math.ceil(w) + 2 * pad, Math.ceil(px * 1.5) + 2 * pad), g = k.getContext('2d'), by = pad + px * 1.05; g.font = f; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.lineWidth = Math.max(9, px * 0.11); g.strokeStyle = '#080406'; g.strokeText(ch, pad, by); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(30,6,8,0.9)'; g.fillText(ch, pad + 2.4, by + 2.8); g.fillStyle = '#fff6e4'; g.fillText(ch, pad - 1.8, by - 2); g.fillStyle = lg(g, 0, by - px * 0.78, 0, by + px * 0.06, c); g.fillText(ch, pad, by); G.push({ k, x, w, pad, by }); } x += w + sp; } const tot = x - sp; G.forEach(q => { q.cx = q.x + q.w / 2 - tot / 2; }); G.tot = tot; G.px = px; return G; }
const TC = { bone: [[0, '#fffaf0'], [0.45, '#f0dcb4'], [0.55, '#c89a5a'], [1, '#7a4a22']], blood: [[0, '#ffe2d0'], [0.35, '#ff7a54'], [0.6, '#d8281a'], [1, '#5c0806']] };
function textInit() { TT.a = ttGlyphs('THE PEOPLE', 128, 6, TC.bone); TT.b = ttGlyphs('WHO SAW', 92, 16, TC.bone); TT.c = ttGlyphs('TINY', 196, 12, TC.blood); TT.d = ttGlyphs('HUMANS', 196, 4, TC.blood); }
function ttWord(ctx, G, y, o = {}) { const n = G.length, fit = Math.min(1, (o.max ?? 940) / G.tot); G.forEach((q, i) => { const a = o.in ? o.in(i, n) : 1, s = fit * (1 + 0.25 * (1 - a)); if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.4) * (o.a ?? 1); ctx.translate(W / 2 + q.cx * fit, y); ctx.scale(s, s); ctx.drawImage(q.k, -q.w / 2 - q.pad, -q.by); ctx.restore(); }); return { fit, top: y - G.px * fit * 0.72 }; }
// o: y offset, a alpha, in1..in4 letter pops, folk: 0..1 how much of the little audience stands on the letters, turn
function drawTitleTH(ctx, o = {}, t = 0) { const y = o.y ?? 0, k = o.k ?? 1; ctx.save(); ctx.translate(W / 2, 480 + y); ctx.scale(k, k); ctx.translate(-W / 2, -480); ttWord(ctx, TT.a, 300, { a: o.a, in: o.in1, max: 860 }); ttWord(ctx, TT.b, 412, { a: o.a, in: o.in2, max: 620 }); const c = ttWord(ctx, TT.c, 612, { a: o.a, in: o.in3, max: 640 }), d = ttWord(ctx, TT.d, 806, { a: o.a, in: o.in4, max: 930 });
    if (o.folk) o.folk(ctx, c, d); ctx.restore(); }
const TTL = { a: st(3, 0), out: st(4, 0) - 0.16 };
POSTFN.push((ctx, t) => { if (t < TTL.a || t > TTL.out + 0.16) return; const out = 1 - smooth(span(t, TTL.out, TTL.out + 0.14)), pop = s => (i, n) => easeOut(clamp((t - st(3, s) + 0.012 - i * 0.012) / 0.13), 3);
    drawTitleTH(ctx, { a: out, y: -10 + 4 * Math.sin((t - TTL.a) * 1.6), in1: pop(0), in2: pop(3), in3: pop(6), in4: pop(8), folk: c => { // three of them were behind the letters: they are simply there on the note, and they look down at her
        const q = [[st(3, 10), 196, 'tWoman', false], [st(3, 11), 884, 'tGent', true]]; q.forEach(([q0, x, who, fl], i) => { const k = snap(t, q0, 0.06); if (k <= 0) return; thTiny(c, x, 668 + 90 * (1 - k), 196, { who, pose: TP.clasp(), turn: snap(t, st(3, 14) + 0.24, 0.07) * (fl ? 0 : 0.0), nod: 0.10, look: [0, 0.35], flip: fl, shadow: 0, a: out * k, L: TL.lamp }, t); }); } }, t); });
// ---------------------------------------------------------------- the one spoken line
const NARR = { t0: 0.10, len: 3.56 };
{ const w = q => q.map(v => NARR.t0 + v - 0.03); cap(0.06, 3.74, ['Some people see tiny humans', "that don't actually exist."], ['tiny', 'humans'], { hlCol: '#ff5a46', size: 66, y: 1400, wordTimes: [w([0.0, 0.25, 0.92, 1.10, 1.42]), w([2.18, 2.32, 2.56, 3.02])] }); }
const RD = '#ff5a46', GD = '#f2c063', BL = '#7cc4ff';
cap(st(4, 0) + 0.12, st(5, 0) - 0.10, ['Clara was', 'wide awake.'], ['awake'], { hlCol: GD });
cap(st(5, 8) - 0.10, st(6, 8) - 0.06, ['They answered her.'], ['answered'], { hlCol: RD });
cap(st(7, 0) + 0.10, st(8, 0) - 0.02, ['Then there', 'were more.'], ['more'], { hlCol: RD });
cap(st(8, 2), st(9, 0) - 0.14, ['Her hand went', 'right through.'], ['through'], { hlCol: GD });
cap(st(9, 1), st(10, 0) - 0.06, ['They moved as one.'], ['one'], { hlCol: RD });
cap(st(10, 1), st(11, 0) - 0.06, ['Everywhere', 'she looked.'], ['Everywhere'], { hlCol: GD });
cap(st(12, 0) + 0.10, st(13, 0) + 0.02, ['They never blinked.'], ['never'], { hlCol: RD });
cap(st(14, 0) - 0.06, st(15, 0) - 0.10, ['Closing her eyes', "didn't help."], ['eyes'], { hlCol: GD });
cap(st(15, 0) + 0.12, st(16, 6), ['So she ran.'], ['ran'], { hlCol: GD });
cap(st(17, 0) + 0.16, st(18, 6), ['They were', 'already there.'], ['already'], { hlCol: RD });
cap(st(19, 0) + 0.14, st(20, 0) - 0.08, ['In the corners.'], ['corners'], { hlCol: RD });
cap(st(20, 0) + 0.12, st(21, 0) - 0.10, ['In her water.'], ['water'], { hlCol: RD });
cap(st(21, 0) + 0.18, st(22, 8) - 0.12, ['In the mirror,', 'they were on her.'], ['on'], { hlCol: RD });
cap(st(24, 0) + 0.10, st(25, 5) - 0.10, ['Doctors call them', 'Lilliputian hallucinations.'], ['Lilliputian', 'hallucinations'], { hlCol: GD });
cap(st(25, 5) + 0.02, st(26, 2) - 0.04, ['Her eyes see', 'an empty room.'], ['empty'], { hlCol: BL });
cap(st(26, 2) + 0.08, st(27, 0) - 0.14, ['Her brain adds', 'the people.'], ['brain'], { hlCol: GD });
cap(st(28, 0) + 0.16, st(29, 10), ['Knowing the name', "didn't make them leave."], ['name'], { hlCol: RD });
cap(st(33, 2) - 0.10, st(34, 8) + 0.06, ['Sometimes the mind creates', 'its own nightmares.'], ['mind', 'nightmares'], { hlCol: RD, size: 72 });
