'use strict';
const NW = NARR.words;                                             // narration: word start times, measured on the final mix
const nc = (i, j, br, hl, t1) => { const w = NW.slice(i, j), L = [], T = []; let k = 0; for (const n of br) { L.push(w.slice(k, k + n).map(q => q[0]).join(' ')); T.push(w.slice(k, k + n).map(q => q[1])); k += n; } cap(w[0][1] - 0.02, t1 ?? NW[j][1] - 0.12, L, hl, { wordTimes: T }); };
nc(0, 2, [2], ['1701']); nc(2, 4, [1, 1], ['forty-seven']); nc(4, 6, [2], ['revenge']); nc(6, 12, [3, 3], ['death'], NARR.end + 0.06);
cap(rb(19) + 0.04, rb(20.5) - 0.05, 'JAPAN, 1701', ['1701'], { size: 92 });
cap(rb(20.5) + 0.02, rb(22.5) - 0.03, ['Lord Kira,', 'a court official.'], ['Kira'], { size: 78 });
cap(rb(22.5) + 0.08, rb(30) - 0.1, ['Lord Asano', 'attacked him.'], ['attacked'], { size: 78 });
cap(rb(30) + 0.2, 15.5, ['His punishment', 'was death.'], ['death'], { hlCol: '#ff5a46', size: 80 });
// ---- 0:15 - 1:00: no narrator, so every line stays up long enough to be read twice
cap(rb(36) + 0.12, rb(40) - 0.12, ['He was ordered', 'to commit seppuku.'], ['seppuku'], { hlCol: '#ff5a46', size: 78 });
cap(rb(40) + 0.06, rb(43) - 0.12, ['Kira went', 'unpunished.'], ['unpunished'], { size: 80 });
cap(rb(43) + 0.10, rb(48) - 0.12, ['His samurai', 'lost everything.'], ['everything'], { size: 78 });
cap(rb(48) + 0.10, rb(53) - 0.12, ['Their castle', 'was surrendered.'], ['castle'], { size: 78 });
cap(rb(53) + 0.08, rb(56) - 0.14, ['They became', 'masterless samurai.'], ['masterless'], { size: 78 });
cap(rb(59) + 0.12, rb(63.6), ['They swore', 'revenge.'], ['revenge'], { hlCol: '#ff5a46', size: 84 });
cap(rb(65), rb(71), ['And waited', 'almost two years.'], ['two', 'years'], { size: 80 });
cap(rb(76) + 0.20, rb(80) - 0.12, 'JANUARY 1703', ['1703'], { size: 92 });
cap(rb(80) + 0.10, rb(85) - 0.10, ['They attacked', 'Kira’s mansion.'], ['mansion'], { size: 80 });
cap(rb(104.5) + 0.12, rb(106) - 0.10, ['They found Kira.'], ['Kira'], { size: 84 });
cap(rb(106) + 0.10, rb(111) - 0.12, ['Their master', 'was avenged.'], ['avenged'], { size: 82 });
cap(rb(111) + 0.10, rb(115.6), ['They brought the', 'news to his grave.'], ['grave'], { size: 78 });
cap(rb(116) + 0.06, rb(119) - 0.10, ['Then they', 'surrendered.'], ['surrendered'], { size: 82 });
cap(rb(119) + 0.12, rb(124.7), ['46 were sentenced', 'to seppuku.'], ['46', 'seppuku'], { hlCol: '#ff5a46', size: 78 });
cap(rb(125), rb(128) - 0.08, ['The 47th', 'was spared.'], ['47th'], { size: 82 });
