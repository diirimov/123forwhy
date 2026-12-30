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
// from here on the film after the opening. One fact, one caption
cap(bt(26) + 0.05, bt(31.7), ['THEN CAME', 'DIARRHEA'], ['DIARRHEA'], { hlCol: PRED, size: 104, y: PY });
cap(bt(32.1), bt(37.4), ['AND CONFUSION'], ['CONFUSION'], { hlCol: PRED, size: 104, y: PY });
cap(bt(38.1), bt(47), ['SOME LOST', 'THEIR MINDS'], ['MINDS'], { hlCol: PRED, size: 104, y: PY });
cap(bt(52.2), bt(56), ['PEOPLE THOUGHT'], [], { hlCol: PGOLD, size: 100, y: PY });
cap(bt(56.25), bt(63.2), ['IT WAS', 'CONTAGIOUS'], ['CONTAGIOUS'], { hlCol: PRED, size: 104, y: PY });
cap(bt(64.3), bt(69.5), ['MISSISSIPPI, 1914'], ['1914'], { hlCol: PGOLD, size: 100, y: PY });
cap(bt(71.9), bt(75.75), ['THE CHILDREN', 'GOT SICK'], ['SICK'], { hlCol: PRED, size: 104, y: PY });
cap(bt(76.2), bt(79.8), ["THE STAFF DIDN'T"], ['DIDNT'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(80.2), bt(85.6), ['THE DIFFERENCE?'], ['DIFFERENCE'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(88.2), bt(95), ['WHAT THEY ATE'], ['ATE'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(96.3), bt(103.6), ['THEY CHANGED', 'THE DIET'], ['DIET'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(104) + 0.05, bt(107.4), ['ONE YEAR LATER'], ['ONE', 'YEAR'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(107.65), bt(111.9), ['ONLY 1 OF 172', 'RELAPSED'], ['1'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(112.2), bt(116.35), ['IT WAS PELLAGRA'], ['PELLAGRA'], { hlCol: PRED, size: 104, y: PY });
cap(bt(116.75), bt(121), ['A VITAMIN B3', 'DEFICIENCY'], ['VITAMIN', 'B3'], { hlCol: PGOLD, size: 104, y: PY });
cap(bt(121.2), 59.11, ['1906–1940 • USA'], ['1906–1940'], { hlCol: PGOLD, size: 100, y: PY });
cap(59.17, 60.41, ['3 MILLION', 'CASES'], ['3', 'MILLION'], { hlCol: PRED, size: 112, y: PY });
cap(60.48, 61.86, ['100,000', 'DEATHS'], ['100000'], { hlCol: PRED, size: 116, y: PY });
