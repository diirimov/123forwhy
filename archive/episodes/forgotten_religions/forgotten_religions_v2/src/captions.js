// ============================================================================
// CAPTIONS — the whole subtitle timeline in one place (V3 readability pass).
// Rules: one idea per caption, 5-9 simple words, max two lines, ~3-3.5 s on screen, 10-15 characters per second,
// short fades, no sentence split across captions. Timings follow the shots, not every beat.
// ============================================================================
'use strict';
const CAPTIONS = [
    // opening — the only narration; words appear as they are spoken
    [NARR_T0 + 0.04, 3.60, ['Three ancient religions,', 'almost lost to history.'], ['lost', 'history'], { wordTimes: NARR_WORDS, size: 74 }],
    // CYBELE
    [7.65, 11.05, ['Cybele’s priests danced', 'through the streets.'], ['priests']],
    [11.20, 14.65, ['The Great Mother came', 'to Rome from the East.'], ['Great', 'Mother']],
    [14.80, 18.45, ['Drums and cymbals', 'drove the crowd wild.'], ['Drums', 'cymbals', 'wild']],
    [18.80, 22.35, ['On the Day of Blood,', 'they mourned wildly.'], ['Day', 'of', 'Blood']],
    // MITHRAS
    [25.00, 28.00, ['Members shared', 'a secret handshake.'], ['secret', 'handshake']],
    [28.10, 31.15, ['They met in', 'hidden cave temples.'], ['hidden', 'cave']],
    [31.25, 34.40, ['They rose through', 'seven secret ranks.'], ['seven']],
    [34.50, 37.45, ['Their god Mithras', 'killed a sacred bull.'], ['Mithras', 'bull']],
    // MANICHAEISM
    [39.45, 42.55, ['Mani taught that Light', 'fought Darkness.'], ['Light', 'Darkness']],
    [42.65, 45.60, ['Light became trapped', 'in the world.'], ['Light', 'trapped']],
    [45.70, 48.85, ['Holy followers ate fruit', 'to free the Light.'], ['fruit', 'Light']],
    [48.95, 52.40, ['Their faith spread', 'from Africa to China.'], ['Africa', 'China']],
    // ENDING
    [52.65, 55.75, ['Today, only', 'fragments remain.'], ['fragments']],
    [55.85, 58.95, ['But once, they danced,', 'feasted and prayed.'], ['danced', 'feasted', 'prayed']],
];
CAPTIONS.forEach(([a, b, lines, hl, o]) => cap(a, b, lines, hl, o || {}));
