// captions: the house style (Inter 800, white, one gold phrase, dark band). The brief's own wording and capitals.
'use strict';
{ const W_ = NARR.words.map(([w, t]) => [w.toUpperCase(), t]), nc = (i, j, br, hl, t1, o = {}) => { const w = W_.slice(i, j), L = [], T = []; let k = 0; for (const n of br) { L.push(w.slice(k, k + n).map(q => q[0]).join(' ')); T.push(w.slice(k, k + n).map(q => q[1])); k += n; } cap(w[0][1] - 0.02, t1 ?? W_[j][1] - 0.13, L, hl, Object.assign({ wordTimes: T, y: 1480 }, o)); };
    nc(0, 2, [2], ['1878'], null, { size: 84 }); nc(2, 6, [2, 2], ['RESIST'], null, { size: 72 }); nc(6, 8, [2], ['SUDDEN', 'COMMANDS'], NARR.end + 0.08, { size: 78 }); }
cap(st(2, 14) + 0.34, jb(14) + 0.24, ['THEIR BODIES REACTED', 'BEFORE THEY COULD THINK.'], ['BEFORE'], { size: 66, y: 1545 });
cap(jb(20) + 0.16, jb(25) - 0.12, ['AND HE WASN’T', 'THE ONLY ONE.'], ['ONLY', 'ONE'], { size: 74, y: 1560 });

// 0:15 - 1:00, the brief's own words, one phrase at a time
cap(15.20, 17.52, ['IN THE LOGGING CAMPS,', 'EVERYONE KNEW'], ['EVERYONE', 'KNEW'], { size: 72, y: 1560 });
cap(17.78, 19.28, ['WHO WOULD JUMP.'], ['WHO', 'WOULD', 'JUMP'], { size: 84, y: 1590 });
cap(22.72, 25.32, ['SOME MEN REPEATED WORDS', 'AGAINST THEIR WILL.'], ['AGAINST', 'THEIR', 'WILL'], { size: 64, y: 1560 });
cap(28.62, 32.35, ['OTHER WORKERS DISCOVERED', 'THEY COULD PROVOKE IT.'], ['PROVOKE'], { size: 62, y: 1530 });
cap(37.18, 40.05, ['ONE MAN THREW A KNIFE', 'THE INSTANT', 'HE WAS ORDERED TO.'], ['THE', 'INSTANT'], { size: 66, y: 1470 });
cap(43.86, 46.24, ['DOCTORS BEGAN STUDYING', 'THE STRANGE REACTIONS.'], ['STUDYING'], { size: 66, y: 1540 });
cap(49.95, 51.92, ['THE EXACT CAUSE', 'REMAINS UNCERTAIN.'], ['UNCERTAIN'], { size: 74, y: 1500 });
cap(52.70, 55.70, ['IMAGINE BEING AFRAID...'], ['AFRAID'], { size: 78, y: 1560 });
cap(56.05, 59.50, ['OF WHAT YOUR OWN BODY', 'MIGHT DO NEXT.'], ['YOUR', 'OWN', 'BODY'], { size: 72, y: 1530 });
