// THE FIRST FAVELA, the full episode · words after the opening: captions (same look as the opening: CP in ff_text.js), small labels, the years over the string. Every sentence is carried by ../HISTORY.md
'use strict';
CP(st(7, 0), st(8, 0), ['Others already lived', 'on that hill.'], ['already'], TXC.turq);
CP(st(8, 0), st(9, 0), ['They built with wood,', 'zinc and old tins.'], ['wood', 'zinc', 'tins']);
CP(st(9, 0), st(10, 0), ['But the war had', 'come with them.'], ['war'], TXC.brick);
CP(st(10, 0), st(11, 0), ['The army had burned', 'the town of Canudos.'], ['burned'], TXC.brick);
CP(st(11, 0), st(12, 0), ['A town of poor people,', 'just like them.'], ['just', 'like', 'them'], TXC.brick);
CP(st(12, 0), st(13, 0), ['They had camped', 'on a hill: Favela.'], ['Favela']);
CP(st(13, 0), st(14, 0), ['The name came home', 'with the soldiers.'], ['name']);
CP(st(14, 0), st(15, 0), ['Not one street lamp.', 'Never enough water.'], ['lamp', 'water'], TXC.turq);
CP(st(15, 0), st(16, 0), ['His pay never came.'], ['never'], TXC.brick);
CP(st(16, 0), st(17, 0), ['So he made it fly.'], ['fly']);
CP(st(17, 0), st(18, 0), ['1900: a police officer', 'wanted it torn down.'], ['torn', 'down'], TXC.brick);
CP(st(18, 0), st(19, 0), ['Downtown, old homes', 'fell for new avenues.'], ['fell'], TXC.brick);
CP(st(19, 0), st(20, 8) + 0.02, ['Where could', 'the people go?'], ['Where']);
CP(st(21, 0), st(22, 0), ['They built it with', 'their own hands.'], ['own', 'hands']);
CP(st(22, 0), st(23, 0), ['By day they worked', 'in the city below.'], ['city'], TXC.turq);
CP(st(23, 0), st(24, 0), ['By night they built', 'their own.'], ['own']);
CP(st(24, 0), st(25, 0), ['1920: the census', 'counted 839 homes.'], ['839']);
CP(st(25, 0), st(26, 0), ['Soon one hill’s name', 'became a word.'], ['word']);
CP(st(26, 0), st(27, 0), ['Today: 12,348 favelas', 'across Brazil.'], ['12,348', '12348', '12'], TXC.turq);
CP(st(27, 0), st(28, 0), ['Again and again,', 'told to leave.'], ['leave'], TXC.brick);
CP(st(28, 0), st(29, 0), ['They stayed.'], ['stayed'], TXC.turq);
CP(st(29, 0), st(31, 0), ['From hand to hand,', 'for 129 years.'], ['129', 'years']);
CP(st(31, 0), st(32, 0), ['Nobody gave them', 'a home.'], ['Nobody'], TXC.brick);
CP(st(32, 0), st(33, 10), ['So they built one.'], ['built']);
// ---------------------------------------------------------------- the held breath: one word, large, in the middle of the hill
POSTFN.push((ctx, t) => { const a = st(20, 8), z = st(21, 0); if (t < a - 0.001 || t > z + 0.10) return; const u = span(t, a, a + 0.10), o = 1 - smooth(span(t, z, z + 0.09)), e = backOut(clamp(u), 1.4), s = lerp(1.5, 1, e) * (1 + 0.03 * span(t, a, z)); ctx.save(); ctx.globalAlpha = clamp(u * 3) * o; ctx.translate(W / 2, 1384); ctx.scale(s, s); ctx.font = '800 132px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(20,6,10,0.6)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 6; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(20,8,10,0.95)'; ctx.strokeText('Up.', 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = TXC.mango; ctx.fillText('Up.', 0, 0); ctx.restore(); });
// ---------------------------------------------------------------- small labels: where and when; only for things that are on record (the look of RIO DE JANEIRO, 1897 in the title)
const FCL_ = [[st(10, 2), st(11, 0), 'BAHIA, OCTOBER 1897'], [st(17, 1), st(18, 0), 'POLICE LETTER, 1900'], [st(18, 8), st(19, 0), 'DOWNTOWN RIO, 1905']];
for (const [a, z, s] of FCL_) POSTFN.push((ctx, t) => { if (t < a || t > z) return; const u = span(t, a, a + 0.14), o = 1 - smooth(span(t, z - 0.12, z)); ctx.save(); ctx.globalAlpha = u * o; ctx.translate(W / 2, 262 + 12 * (1 - easeOut(u, 3))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 45px Inter'; ctx.letterSpacing = '6px'; ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(20,8,10,0.92)'; ctx.strokeText(s, 0, 0); ctx.fillStyle = '#fff0cc'; ctx.fillText(s, 0, 0); ctx.restore(); });
// ---------------------------------------------------------------- the years over the string: the counter of the opening runs forward again
const YRF = [[st(29, 0) + 0.02, 1898], [st(29, 8), 1925], [st(30, 0), 1965], [st(30, 8), 2026]];
POSTFN.push((ctx, t) => { const a = YRF[0][0], z = st(31, 0) - 0.16; if (t < st(29, 0) || t > z + 0.14) return; let v = YRF[0][1]; for (let i = 1; i < YRF.length; i++) v = lerp(v, YRF[i][1], easeOut(span(t, YRF[i][0] - 0.12, YRF[i][0] + 0.12), 2)); const al = smooth(span(t, a - 0.10, a + 0.06)) * (1 - smooth(span(t, z, z + 0.12))), k = 1 + 0.10 * hitEnv(t, YRF.slice(1).map(q => q[0]), 0.09), s = String(Math.round(v)); ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 252); ctx.scale(k, k); ctx.font = '104px "Alfa Slab One"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const cw = 74; [...s].forEach((c, i) => { const x = (i - 1.5) * cw; ctx.lineWidth = 17; ctx.strokeStyle = 'rgba(28,10,18,0.90)'; ctx.strokeText(c, x, 0); }); [...s].forEach((c, i) => { const x = (i - 1.5) * cw; ctx.fillStyle = lg(ctx, 0, -46, 0, 46, [[0, '#fff6dc'], [0.55, '#ffd888'], [1, '#f0a84a']]); ctx.fillText(c, x, 0); }); ctx.restore(); });
