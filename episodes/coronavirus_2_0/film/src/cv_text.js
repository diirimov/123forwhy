// CORONAVIRUS 2.0 · the satire label, the title, the narration's subtitle word by word, the captions, the last card
'use strict';
const TX = {};
function textInit() { TX.a = uiLogo('CORONAVIRUS', 146); TX.b = uiLogo('2.0', 330, { c: [[0, '#ffe9c0'], [0.4, '#ff9a4a'], [0.55, '#ff4d3a'], [1, '#a80c3c']], side: '#4c0424' }); TX.p = uiLogo('PLEASE', 120, { c: [[0, '#ffffff'], [0.5, '#e8def8'], [1, '#a490cc']], side: '#24104c' }); TX.u = uiLogo('UNINSTALL', 172, { c: [[0, '#ffe0d8'], [0.42, '#ff6a5c'], [0.55, '#ff3448'], [1, '#8c0c2c']], side: '#3c0418' }); TX.y = uiLogo('2020.', 330); }
const tShow = (ctx, k, y, u, o = {}) => { if (u <= 0.01) return; const s = (o.s ?? 1) * Math.min(1, (o.max ?? 1000) / k.w0) * lerp(1.7, 1, backOut(clamp(u), 1.2)); ctx.save(); ctx.globalAlpha = clamp(u * 3) * (o.a ?? 1); ctx.translate((o.x ?? W / 2) + (o.dx || 0), y + (o.dy || 0)); ctx.rotate(o.r || 0); ctx.scale(s, s); ctx.drawImage(k, -k.width / 2, -k.cy); ctx.restore(); };
// ---------------------------------------------------------------- the label: SATIRE from the very first frame, REAL INFO while the doctor speaks
const REAL = [st(25, 8), st(29, 0)];
POSTFN.push((ctx, t) => { const real = t >= REAL[0] && t < REAL[1], big = t < st(3, 0) ? 1 : 1 - smooth(span(t, st(3, 0), st(3, 2))), c = real ? UI.blue : UI.g, y = 214, h = lerp(56, 84, big), str = real ? 'REAL INFO' : big > 0.5 ? 'SATIRE: A MEME, NOT NEWS' : 'SATIRE', sz = h * 0.50; ctx.save(); ctx.font = `900 ${sz}px Inter`; ctx.letterSpacing = '2px'; const w = ctx.measureText(str).width + h * 1.5; const x = W / 2 - w / 2, flip = 1 - Math.min(1, Math.min(...[REAL[0], REAL[1]].map(q => Math.abs(t - q))) / 0.07); ctx.translate(W / 2, y); ctx.scale(1, 1 - 0.95 * clamp(flip)); ctx.translate(-W / 2, -y); uiCut(ctx, x, y - h / 2, w, h, h * 0.28); ctx.fillStyle = col(UI.ink, 0.82); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = c; ctx.stroke(); uiIcon(ctx, real ? 'cross' : 'pad', x + h * 0.62, y, h * 0.32, { c: '#1c7cc8' }); ctx.font = `900 ${sz}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = c; ctx.fillText(str, x + h * 1.12, y + 2); ctx.restore(); });
// the title on the big sneeze
const TTL = { a: st(3, 0) + 0.02, out: st(4, 0) - 0.06 };
POSTFN.push((ctx, t) => { if (t < TTL.a - 0.02 || t > TTL.out + 0.14) return; const N = sneeze(3).n, a = 1 - smooth(span(t, TTL.out, TTL.out + 0.12)), k = hitEnv(t, [N[1], N[2], N[3]], 0.09); tShow(ctx, TX.a, 400 - 8 * k, span(t, TTL.a, TTL.a + 0.13), { a, max: 960 }); tShow(ctx, TX.b, 610 + 10 * k, span(t, N[1] - 0.05, N[1] + 0.09), { a, s: 0.92 + 0.05 * k, r: -0.03 }); });
// ---------------------------------------------------------------- words
const RD = '#ff6a5c', GLD = '#ffcf4a', GRN = '#b8ff3c', BL = '#7cccff';
const CP = (b0, s0, b1, s1, l, h, o) => cap(st(b0, s0) + 0.08, st(b1, s1) - 0.13, l, h, o);
cap(NARR.words[0][1], NARR.end + 0.25, ['China just dropped', 'Coronavirus 2.0'], ['Coronavirus', '20'], { hlCol: GRN, size: 80, wordTimes: [NARR.words.slice(0, 3).map(w => w[1]), NARR.words.slice(3, 5).map(w => w[1])] });
CP(4, 9, 5, 0, ['Bless you.'], [], { size: 74 });
CP(5, 0, 6, 0, ['The internet treated it', 'like a game update.'], ['game', 'update'], { hlCol: GRN });
CP(6, 0, 7, 0, ['One headline.', 'Zero reading.'], ['Zero'], { hlCol: RD });
CP(7, 0, 8, 0, ['Everyone panicked', 'in perfect sync.'], ['sync'], { hlCol: GLD });
CP(8, 0, 9, 0, ['He just had dust', 'in his nose.'], ['dust'], { hlCol: GLD });
CP(9, 0, 11, 0, ['Toilet paper became', 'legendary loot.'], ['legendary', 'loot'], { hlCol: GLD });
CP(11, 0, 13, 0, ['Nobody knew why.', 'Again.'], ['Again'], { hlCol: RD });
CP(13, 0, 14, 0, ['Some people', 'missed 2020.'], ['2020'], { hlCol: GLD });
CP(14, 0, 15, 0, ['The balcony concerts.'], ['balcony'], { hlCol: GLD });
CP(15, 0, 16, 0, ['The home haircuts.'], ['haircuts'], { hlCol: GLD });
CP(16, 0, 17, 0, ['The pocket mask.'], ['pocket'], { hlCol: GLD });
CP(19, 0, 20, 8, ['Expansion pack', 'sold separately.'], ['Expansion', 'pack'], { hlCol: GRN });
CP(21, 0, 22, 0, ['Nobody asked for', 'a sequel.'], ['sequel'], { hlCol: RD });
CP(22, 0, 23, 0, ['His face said no.'], ['no'], { hlCol: RD, size: 74 });
CP(23, 0, 24, 0, ['His feet said yes.'], ['yes'], { hlCol: GRN, size: 74 });
CP(25, 1, 26, 0, ['Then a doctor read', 'the actual report.'], ['actual'], { hlCol: BL });
CP(26, 0, 27, 0, ['It is MERS-CoV,', 'known since 2012.'], ['MERS-CoV', '2012'], { hlCol: BL });
CP(27, 0, 28, 0, ['It is not', 'a new COVID-19.'], ['not'], { hlCol: BL });
CP(28, 0, 29, 0, ['No new pandemic', 'has been confirmed.'], ['No'], { hlCol: BL });
CP(29, 0, 31, 0, ['The internet', 'calmed down.'], ['calmed', 'down'], { hlCol: GRN });
CP(31, 0, 33, 0, ['For almost', 'four minutes.'], ['four', 'minutes'], { hlCol: RD });
CP(33, 0, 34, 0, ['Dennis tried', 'to uninstall it.'], ['uninstall'], { hlCol: RD });
// the last card
POSTFN.push((ctx, t) => { const N = sneeze(35).n, k = hitEnv(t, N.concat(tiny(36)), 0.09), out = 1 - smooth(span(t, 3976 / 60 - 0.10, 3976 / 60)); tShow(ctx, TX.p, 1330, span(t, N[0], N[0] + 0.12), { a: out, max: 520 }); tShow(ctx, TX.u, 1455 + 5 * k, span(t, N[1] - 0.02, N[1] + 0.10), { a: out, max: 900 }); tShow(ctx, TX.y, 1640 + 8 * k, span(t, N[2] - 0.02, N[2] + 0.11), { a: out, max: 520, s: 0.80 }); });
