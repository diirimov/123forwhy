// PELLAGRA · captions, one system (stage.js: Inter 800, outline, shadow, soft band). Under the voice: the words as they are spoken. After the drop: one short fact per phrase. Never two at once
'use strict';
const PRED = '#ff4a34', PGOLD = '#ffc93c', PY = 1470;
{ const w = LAB_.words, a = i => w[i][1], z = i => w[i][2];
    cap(0.0, a(2) - 0.02, ['IN AMERICA'], ['AMERICA'], { hlCol: PGOLD, size: 104, y: PY, wordTimes: [[0, a(1)]] });
    cap(a(2) + 0.10, a(5) - 0.10, ['A MYSTERIOUS', 'DISEASE'], ['DISEASE'], { hlCol: PRED, size: 104, y: PY, wordTimes: [[a(2), a(3)], [a(4)]] });
    cap(a(5), DROP - 0.10, ['KILLED A HUNDRED', 'THOUSAND PEOPLE'], ['HUNDRED', 'THOUSAND'], { hlCol: PRED, size: 96, y: PY, wordTimes: [[a(5), a(6), a(7)], [a(8), a(9)]] }); }
cap(bt(0) + 0.12, bt(4) - 0.18, ['THE AMERICAN SOUTH'], ['SOUTH'], { hlCol: PGOLD, size: 92, y: PY });
cap(bt(4) + 0.10, bt(8) - 0.24, ['EARLY 1900s'], ['1900s'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(9) + 0.05, bt(16) - 0.35, ['THOUSANDS', 'FELL SICK'], ['THOUSANDS'], { hlCol: PRED, size: 100, y: PY });
cap(bt(16) + 0.10, bt(20) - 0.12, ['IT ATTACKED', 'THE SKIN'], ['SKIN'], { hlCol: PRED, size: 104, y: PY });
cap(bt(20) + 0.10, 14.98, ['SUNLIGHT MADE', 'IT WORSE'], ['SUNLIGHT'], { hlCol: PGOLD, size: 100, y: PY });
