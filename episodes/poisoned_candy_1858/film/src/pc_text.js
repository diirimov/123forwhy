// ============================================================================
// THE POISONED CANDY · captions. The house system: Inter 800, white with gold / red keywords, black stroke, drop shadow, dark band.
// Narration subtitles appear word by word with the voice. One caption at a time; every one holds long enough to read.
// ============================================================================
'use strict';
function textInit() {
    CAPS.length = 0;
    const W_ = n => pcWord(n)[1], GOLD = PC.gold, RED = PC.red;
    // the narrator: "In 1858, / eating just one of these candies / could kill you."
    cap(0.20, 1.44, ['In 1858,'], ['1858'], { y: 1475, size: 84, wordTimes: [[W_('in'), W_('eighteen')]] });
    cap(1.56, 3.06, ['eating just one', 'of these candies'], ['candies'], { y: 1475, size: 74, wordTimes: [[W_('eating'), W_('just'), W_('one')], [W_('of'), W_('these'), W_('candies')]] });
    cap(3.17, 3.98, ['could kill you.'], ['could', 'kill', 'you'], { y: 1475, size: 88, hlCol: RED, wordTimes: [[W_('could'), W_('kill'), W_('you')]] });
    // the story
    cap(4.80, 7.10, ['BRADFORD, ENGLAND', 'OCTOBER 30, 1858'], ['OCTOBER', '30', '1858'], { y: 1400, size: 66, hlCol: GOLD });
    cap(7.62, 9.18, ['THE CANDIES', 'LOOKED DIFFERENT.'], ['DIFFERENT'], { y: 1505, size: 70 });
    cap(9.36, 10.92, ['SO HE SOLD THEM', 'CHEAPER.'], ['CHEAPER'], { y: 1505, size: 70 });
    cap(11.12, 13.95, ['NEARLY 1,000 CANDIES', 'WERE SOLD.'], ['1000'], { y: 1510, size: 66 });
}
