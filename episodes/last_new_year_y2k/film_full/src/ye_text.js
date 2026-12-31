// THE LAST NEW YEAR ON EARTH · captions, one system (stage.js: Inter 800, outline, shadow, soft band). Under the voice: the words as they are spoken. After the drop: one short fact per phrase. Never two at once
'use strict';
const YRED = '#ff4a34', YGOLD = '#ffc93c', YY = 1525;
{ const w = LAB_.words, a = i => w[i][1];
    cap(0.0, a(4) - 0.06, ['IN 1999'], ['1999'], { hlCol: YGOLD, size: 112, y: YY, wordTimes: [[0, a(1)]] });
    cap(a(4) + 0.06, a(10) - 0.01, ['SOME PEOPLE', 'THOUGHT THIS WOULD BE'], [], { hlCol: YGOLD, size: 76, y: YY, wordTimes: [[a(4), a(5)], [a(6), a(7), a(8) - 0.04, a(9) - 0.10]] });
    cap(a(10) + 0.02, DROP - 0.10, ['THEIR LAST', 'NEW YEAR'], ['LAST'], { hlCol: YRED, size: 108, y: YY, wordTimes: [[a(10), a(11)], [a(12), a(13)]] }); }
cap(bt(0) + 0.25, bt(7) - 0.20, ['IT WAS CALLED Y2K'], ['Y2K'], { hlCol: YGOLD, size: 100, y: YY });
cap(bt(9) + 0.28, bt(15) + 0.05, ['THE MILLENNIUM BUG'], ['BUG'], { hlCol: YRED, size: 100, y: YY });
cap(bt(16) + 0.14, bt(20) - 0.22, ['TO SAVE MEMORY...'], ['MEMORY'], { hlCol: YGOLD, size: 100, y: YY });
cap(bt(20) + 0.10, 15.2, ['MANY COMPUTERS STORED', 'YEARS AS TWO DIGITS'], ['TWO', 'DIGITS'], { hlCol: YRED, size: 72, y: YY });
// ---------------------------------------------------------------- 16-54 s: feared things are said to be feared ("could", "feared"); what happened is in the past tense
{ const C = (a, b, L, h, size, c) => cap(a, b, L, h, { hlCol: c || YGOLD, size, y: YY });
    C(16.2, 19.35, ['SOME COMPUTERS COULD', 'MISTAKE 2000 FOR 1900.'], ['2000', '1900'], 74);
    C(19.95, 22.75, ['PEOPLE FEARED', 'MASSIVE BLACKOUTS.'], ['FEARED', 'BLACKOUTS'], 84, YRED);
    C(23.2, 25.25, ['BANKS COULD', 'STOP WORKING.'], ['BANKS'], 92, YRED);
    C(25.5, 28.25, ['TRANSPORTATION COULD', 'GRIND TO A HALT.'], ['HALT'], 74, YRED);
    C(28.55, 30.54, ['SOME PEOPLE STOCKPILED', 'FOOD AND WATER.'], ['FOOD', 'WATER'], 72);
    C(30.74, 32.32, ['OTHERS WITHDREW', 'THEIR SAVINGS.'], ['SAVINGS'], 84);
    C(32.6, 34.95, ['ENGINEERS SPENT YEARS', 'FIXING THE PROBLEM.'], ['YEARS', 'FIXING'], 76);
    C(35.15, 37.2, ['BILLIONS OF DOLLARS', 'WERE SPENT.'], ['BILLIONS'], 82);
    C(44.70, 46.09, ['THE LIGHTS', 'STAYED ON.'], ['LIGHTS'], 100);
    C(46.35, 47.88, ['THE WORLD', 'KEPT TURNING.'], ['WORLD'], 96);
    C(48.04, 49.65, ['YEARS OF PREPARATION', 'HAD PAID OFF.'], ['PAID', 'OFF'], 76);
    C(49.82, 51.57, ['ONE VIDEO STORE CHARGED', 'A MAN $91,250...'], ['$91,250'], 70, YRED);
    C(51.70, 53.20, ['FOR RETURNING A TAPE', '100 YEARS LATE.'], ['100', 'YEARS'], 78, YRED); }
