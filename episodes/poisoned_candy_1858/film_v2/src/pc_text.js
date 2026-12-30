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
}
