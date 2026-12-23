'use strict';
const NW = NARR.words;                                             // narration: word start times, measured on the final mix
const nc = (i, j, br, hl, t1) => { const w = NW.slice(i, j), L = [], T = []; let k = 0; for (const n of br) { L.push(w.slice(k, k + n).map(q => q[0]).join(' ')); T.push(w.slice(k, k + n).map(q => q[1])); k += n; } cap(w[0][1] - 0.02, t1 ?? NW[j][1] - 0.12, L, hl, { wordTimes: T }); };
nc(0, 2, [2], ['1701']); nc(2, 4, [1, 1], ['forty-seven']); nc(4, 6, [2], ['revenge']); nc(6, 12, [3, 3], ['death'], NARR.end + 0.06);
cap(rb(19) + 0.04, rb(22) + 0.02, 'JAPAN, 1701', ['1701'], { size: 92 });
cap(rb(24) + 0.2, rb(30) - 0.1, ['Lord Asano attacked', 'a court official.'], ['attacked']);
cap(rb(30) + 0.2, 15.2, ['His punishment', 'was death.'], ['death'], { hlCol: '#ff5a46', size: 80 });
