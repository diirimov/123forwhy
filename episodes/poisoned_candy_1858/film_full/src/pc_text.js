// ============================================================================
// THE POISONED CANDY · captions. The house system: Inter 800, white with gold / red keywords, black stroke, drop shadow, dark band.
// Narration subtitles appear word by word with the voice. One caption at a time; every one holds long enough to read.
// ============================================================================
'use strict';
function textInit() {
    CAPS.length = 0;
    const w = n => pcWord(n)[1], GOLD = PC.gold, DEEP = '#d9141f';
    // the narrator: "In 1858, poisoned candy killed 20 people."
    cap(0.08, 1.96, ['In 1858,', 'poisoned candy'], ['1858', 'candy'], { y: 1475, size: 80, wordTimes: [[w('in'), w('eighteen')], [w('poisoned'), w('candy')]] });
    cap(2.05, 3.30, ['killed', '20 PEOPLE'], ['20', 'PEOPLE'], { y: 1470, size: 80, sizes: [1, 1.62], hlCol: DEEP, wordTimes: [[w('killed')], [w('twenty'), w('people')]] });
    // the story
    cap(4.06, 6.72, ['BRADFORD, ENGLAND', 'OCTOBER 30, 1858'], ['OCTOBER', '30', '1858'], { y: 1400, size: 66, hlCol: GOLD });
    cap(7.08, 8.82, ['THE CANDY', 'LOOKED UNUSUAL'], ['UNUSUAL'], { y: 1505, size: 70 });
    cap(8.92, 10.60, ['HE BOUGHT IT', 'AT A DISCOUNT'], ['DISCOUNT'], { y: 1505, size: 70 });
    cap(10.70, 13.12, ['ABOUT 1,000 SWEETS', 'WERE SOLD'], ['1000'], { y: 1510, size: 66 });
    // 15 – 60 s: one table, one line at a time; every caption belongs to the picture it stands on
    const RED = '#ee2e34', Y = 1480, Z = 70, c = (a, b, l, h, col, o = {}) => cap(a, b, l, h, Object.assign({ y: Y, size: Z, hlCol: col }, o));
    c(15.14, 17.36, ['FAMILIES TOOK', 'THEM HOME'], ['HOME'], GOLD);
    c(17.50, 19.76, ['CHILDREN', 'SHARED THEM'], ['SHARED'], GOLD);
    c(21.34, 23.40, ['THE NEXT', 'MORNING...'], ['MORNING'], GOLD);
    c(23.66, 26.36, ['TWO CHILDREN', 'WERE DEAD'], ['DEAD'], RED);
    c(26.60, 30.04, ['HUNDREDS', 'FELL SICK'], ['SICK'], RED);
    c(30.18, 31.74, ['EVEN THE', 'CANDY SELLER'], ['CANDY', 'SELLER'], GOLD);
    c(31.92, 33.34, ['DAYS', 'EARLIER...'], ['EARLIER'], GOLD);
    c(33.50, 35.10, ['A PHARMACY', 'ASSISTANT'], ['ASSISTANT'], GOLD);
    c(35.24, 36.98, ['HAD CHOSEN', 'THE WRONG BARREL'], ['WRONG'], RED, { size: 68 });
    c(37.06, 38.76, ['IT WAS', 'ARSENIC'], ['ARSENIC'], DEEP, { sizes: [1, 1.62], y: 1470 });
    c(39.00, 40.62, ['ARSENIC', 'DISRUPTED'], ['DISRUPTED'], RED);
    c(40.76, 43.10, ['THE BODY\'S', 'ENERGY PRODUCTION'], ['ENERGY'], GOLD, { size: 66 });
    c(43.24, 44.50, ['SEVERE POISONING', 'COULD'], ['SEVERE', 'POISONING'], RED, { size: 68 });
    c(44.64, 45.78, ['LEAD TO', 'ORGAN FAILURE'], ['ORGAN', 'FAILURE'], RED);
    c(46.00, 47.26, ['THAT NIGHT...'], ['NIGHT'], GOLD);
    c(47.36, 49.44, ['POLICE RUSHED', 'THROUGH THE STREETS'], ['POLICE'], GOLD, { size: 64 });
    c(49.54, 52.00, ['DO NOT EAT', 'THE SWEETS!'], ['DO', 'NOT', 'EAT'], RED, { size: 78 });
    c(52.98, 54.10, ['OVER 200', 'FELL ILL'], ['200'], GOLD);
    c(54.23, 55.26, ['20 PEOPLE', 'DIED'], ['20', 'DIED'], RED);
    c(55.39, 56.36, ['13 WERE', 'CHILDREN'], ['13', 'CHILDREN'], RED);
    c(56.60, 57.90, ['THE SELLER', 'SURVIVED'], ['SURVIVED'], GOLD);
    c(58.06, 59.84, ['AND WENT BACK', 'TO SELLING CANDY'], ['SELLING', 'CANDY'], GOLD, { size: 66 });
    // a caption is gone before the next one comes (its fade takes 0.1 s)
    CAPS.sort((a, b) => a.t0 - b.t0); for (let i = 0; i < CAPS.length - 1; i++) if (CAPS[i].t0 > 4) CAPS[i].t1 = Math.min(CAPS[i].t1, CAPS[i + 1].t0 - 0.13);
}
