// captions of V2 (drawCaption, stage.js) and the title. The narrator's words appear as he says them; no line is ever shown twice; none changes on a cut
'use strict';
{ const w = LAB_.words.map(q => q[1]), y = 1492, o = (q, x = {}) => Object.assign({ y, size: 74 }, q, x), R = { hlCol: '#ff5a46' }, c = (a, b, L, h, x) => cap(bt(a), bt(b), L, h, o(x || {}));
    cap(0.0, 1.44, ['In 1880,', 'a doctor discovered'], ['1880'], o({ wordTimes: [[w[0] - 0.06, w[1]], [w[2], w[3], w[4]]] }));
    cap(1.50, 2.19, ['something ALIVE'], ['ALIVE'], o({ wordTimes: [[w[5], w[6]]], hlCol: '#ff5a46' }));
    cap(2.27, 3.44, ['inside a', "soldier's BLOOD."], ['BLOOD'], o({ wordTimes: [[w[7], w[8]], [w[9], w[10]]], hlCol: '#ff5a46' }));
    c(0.6, 3.7, ['IT WAS A PARASITE.'], ['PARASITE'], { hlCol: '#ff5a46', size: 80 });
    c(8.4, 11.6, ['FOR CENTURIES...'], ['CENTURIES']);
    c(12.2, 19.2, ['PEOPLE BLAMED', 'THE SWAMP AIR.'], ['SWAMP', 'AIR']);
    c(22.4, 25.7, ['THEY WERE WRONG.'], ['WRONG'], R);
    c(27, 31.6, ['ONE INFECTED BITE.'], ['BITE'], R);
    c(34, 38.6, ['AT FIRST,', 'HE FELT FINE.'], ['FINE']);
    c(40.7, 42.9, ['INSIDE HIS LIVER...'], ['LIVER'], R);
    c(43.3, 46.4, ['THEY MULTIPLIED', 'BY THE THOUSANDS.'], ['THOUSANDS'], R);
    c(47.2, 50.4, ['DAYS LATER...'], ['LATER']);
    c(53.4, 57.3, ['THEY INVADED HIS', 'RED BLOOD CELLS.'], ['INVADED'], R);
    c(60, 63.7, ['THEN THE CELLS BURST.'], ['BURST'], Object.assign({ size: 78 }, R));
    c(70.5, 75.2, ['VIOLENT CHILLS.'], ['CHILLS'], { hlCol: '#9cc4cc', size: 82 });
    c(79, 84, ['THEN A', 'BURNING FEVER.'], ['BURNING', 'FEVER'], R);
    c(88.8, 93.4, ['HE THOUGHT', 'IT WAS OVER.'], ['OVER']);
    c(100, 103.4, ['THEN IT CAME BACK.'], ['BACK'], Object.assign({ size: 78 }, R));
    c(104.3, 111.2, ['THE FEVER COULD RETURN', 'AGAIN AND AGAIN.'], ['AGAIN', 'AND'], Object.assign({ size: 66 }, R));
    c(112.2, 114.9, ['IN 1897, RONALD ROSS'], ['1897'], { size: 68 });
    c(115.2, 118.7, ['FOUND THE PARASITE', 'IN MOSQUITOES.'], ['MOSQUITOES'], R);
    c(119.6, 123.2, ['IT WAS NEVER THE AIR.'], ['NEVER']);
    c(124, 127.4, ['IT WAS THE BITE.'], ['BITE'], R); }
// ---- MALARIA. Red cells stream in from both sides, each one finds its place in a letter; where they press together the word is there, and then it is carved and gold
const TT = { A: bt(4), full: bt(5), E: bt(8), y: 395 };
const ttSet = () => mdOnce('ttSet', () => { const c = mkCanvas(W, 420), x = c.getContext('2d'); let s = 210; x.font = `800 ${s}px Cinzel`; s *= 965 / x.measureText('MALARIA').width; x.font = `800 ${s}px Cinzel`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('MALARIA', 540, 210); const D = x.getImageData(0, 0, W, 420).data, r = rngFrom(8), P = []; for (let n = 0; n < 60000 && P.length < 560; n++) { const a = W * r(), b = 420 * r(); if (D[(Math.floor(b) * W + Math.floor(a)) * 4 + 3] < 200) continue; if (P.some(q => Math.hypot(q[0] - a, q[1] - b) < 10.5)) continue; P.push([a, b, r(), r(), r()]); } return { c, s, P }; });
POSTFN.push((ctx, t) => { if (t < TT.A - 0.35 || t > TT.E) return; const S = ttSet(), k = smooth(clamp((t - TT.full + 0.10) / 0.16)), out = 1 - smooth(clamp((t - TT.E + 0.28) / 0.26)), hit = t > TT.full ? Math.exp(-(t - TT.full) / 0.11) : 0, z = 1 + 0.075 * hit + 0.030 * clamp((t - TT.full) / (TT.E - TT.full)); ctx.save(); ctx.globalAlpha = out; ctx.save(); const sh_ = smooth(clamp((t - TT.A + 0.3) / 0.5)); ctx.fillStyle = lg(ctx, 0, 0, 0, 780, [[0, `rgba(10,3,4,${0.66 * sh_})`], [0.6, `rgba(10,3,4,${0.52 * sh_})`], [1, 'rgba(10,3,4,0)']]); ctx.fillRect(0, 0, W, 780); ctx.restore(); ctx.translate(540, TT.y); ctx.scale(z, z); ctx.translate(-540, -210);
    // the cells on their way
    if (k < 1 || t < TT.full + 0.5) for (const [a, b, q, r1, r2] of S.P) { const t0 = TT.A - 0.34 + 0.34 * q, u = clamp((t - t0) / 0.44), e = easeOut(u, 2.6), sd = a < 540 ? -1 : 1, X = lerp(a + sd * (560 + 500 * r1), a, e), Y = lerp(b + 520 * (r2 - 0.5), b, e) + 46 * Math.sin(Math.PI * e) * (r1 - 0.5) * 3, R = lerp(17, 8.6, e), ro = (1 - e) * 7 * (r1 - 0.5) + r2 * 3; if (u <= 0) continue; ctx.save(); ctx.globalAlpha *= 1 - k; ctx.translate(X, Y); ctx.rotate(ro); ellipse(ctx, 0, 0, R, R * (0.62 + 0.38 * Math.abs(Math.cos(ro * 2)))); ctx.fillStyle = '#b02620'; ctx.fill(); ink(ctx, 2); ellipse(ctx, 0, R * 0.04, R * 0.5, R * 0.32); ctx.fillStyle = '#6c1014'; ctx.fill(); ellipse(ctx, -R * 0.3, -R * 0.4, R * 0.35, R * 0.13, -0.5); ctx.fillStyle = 'rgba(255,170,140,0.5)'; ctx.fill(); ctx.restore(); }
    // the word: a dark cut edge, blood that stands in the letters and sinks, above it worn gold
    if (k > 0) { ctx.globalAlpha = out * k; ctx.font = `800 ${S.s}px Cinzel`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.strokeStyle = '#1a0708'; ctx.lineWidth = 17; ctx.strokeText('MALARIA', 540, 210); ctx.restore(); ctx.strokeStyle = '#5a2414'; ctx.lineWidth = 5; ctx.strokeText('MALARIA', 540, 210); ctx.fillStyle = lg(ctx, 0, 130, 0, 285, [[0, '#f6dfa0'], [0.38, '#d9a850'], [0.55, '#a06a2a'], [0.72, '#dcae5c'], [1, '#7c4a20']]); ctx.fillText('MALARIA', 540, 210);
        const C = pooled('ttB', W, 420), x = C.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(S.c, 0, 0); x.globalCompositeOperation = 'source-in'; const lv = lerp(120, 232, smoother(clamp((t - TT.full) / (2.2 * JB)))); const P = [[0, 430]]; for (let i = 0; i <= 54; i++) P.push([i * 20, lv + 5 * Math.sin(i * 0.9 + t * 6) + 4 * Math.sin(i * 0.37 - t * 4)]); P.push([W, 430]); const G = pooled('ttG', W, 420), g = G.getContext('2d'); g.clearRect(0, 0, W, 420); poly(g, P); g.fillStyle = lg(g, 0, lv, 0, 300, [[0, '#d0382a'], [0.25, '#a01c1c'], [1, '#560a10']]); g.fill(); line(g, P.slice(1, -1), 5, 'rgba(255,150,120,0.85)'); x.drawImage(G, 0, 0); ctx.drawImage(C, 0, 0); ctx.restore(); ctx.save(); ctx.globalAlpha = out * k;
        // over it, small
        const a = smooth(clamp((t - TT.A) / 0.2)); ctx.globalAlpha = out * a; }
    ctx.restore(); { const a = smooth(clamp((t - TT.A + 0.02) / 0.16)) * out; if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = '800 62px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 12; ctx.strokeText('THE CAUSE OF', 540, TT.y - 150 + 14 * (1 - a)); ctx.fillStyle = '#fff'; ctx.fillText('THE CAUSE OF', 540, TT.y - 150 + 14 * (1 - a)); ctx.restore(); } } });
