// captions: the house style (Inter 800, white, one gold phrase, dark band). The brief's own wording and capitals.
'use strict';
{ const W_ = NARR.words.map(([w, t]) => [w.toUpperCase(), t]), nc = (i, j, br, hl, t1, o = {}) => { const w = W_.slice(i, j), L = [], T = []; let k = 0; for (const n of br) { L.push(w.slice(k, k + n).map(q => q[0]).join(' ')); T.push(w.slice(k, k + n).map(q => q[1])); k += n; } cap(w[0][1] - 0.02, t1 ?? W_[j][1] - 0.13, L, hl, Object.assign({ wordTimes: T, y: 1480 }, o)); };
    nc(0, 2, [2], ['1878'], null, { size: 84 }); nc(2, 6, [2, 2], ['RESIST'], null, { size: 72 }); nc(6, 8, [2], ['SUDDEN', 'COMMANDS'], NARR.end + 0.08, { size: 78 }); }
cap(st(2, 14) + 0.34, jb(14) + 0.24, ['THEIR BODIES REACTED', 'BEFORE THEY COULD THINK.'], ['BEFORE'], { size: 66, y: 1480 });
cap(jb(20) + 0.16, jb(25) - 0.12, ['AND HE WASN’T', 'THE ONLY ONE.'], ['ONLY', 'ONE'], { size: 74, y: 1560 });
