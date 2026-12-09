// ============================================================================
// THE DANCING CATS · V2 · the story captions (after the spoken hook). One idea each; they enter 0.1–0.25 s after a
// cut and never change on a cut frame. [t0, t1, lines, highlighted words, options]
// ============================================================================
'use strict';
const R_ = '#ff5a46';
const DC_STORY_CAPS = [
    [5.45, 7.0, ['In a fishing village,', 'the cats went first.'], ['cats'], { hlCol: R_ }],
    [7.2, 8.75, ['Minamata lived on', 'fish from the bay.'], ['fish'], { hlCol: R_ }],
    [8.97, 10.5, ['The fishermen shared', 'their catch with the cats.'], ['cats'], { hlCol: R_ }],
    [10.75, 12.27, ['Families ate fish', 'every single day.'], ['every'], { hlCol: R_ }],
    [12.5, 14.03, ['Soon, people showed', 'the same symptoms.'], ['same', 'symptoms'], { hlCol: R_ }],
    [14.27, 15.8, ['Their hands shook.', 'Their speech slurred.'], ['shook', 'slurred'], { hlCol: R_ }],
    [16.03, 17.57, ['Children stumbled', 'and could not speak.'], ['Children'], { hlCol: R_ }],
    [17.8, 19.33, ['On 1 May 1956, a doctor', 'reported an unknown disease.'], ['unknown'], { hlCol: R_ }],
    [19.57, 21.1, ['It attacked the', 'nervous system.'], ['nervous'], { hlCol: R_ }],
    [21.33, 22.87, ['And the cats', 'had shown it first.'], ['cats'], { hlCol: R_ }],
    [23.1, 24.63, ['Cats fed the bay’s fish', 'fell ill too.'], ['ill'], { hlCol: R_ }],
    [24.87, 26.4, ['For years, the Chisso factory', 'had dumped waste into the bay.'], ['Chisso'], { hlCol: R_ }],
    [26.63, 28.17, ['It contained methylmercury:', 'a poison, not a germ.'], ['methylmercury', 'poison'], { hlCol: R_ }],
    [28.4, 29.93, ['Plankton absorbed it.', 'Fish ate the plankton.'], ['absorbed'], { hlCol: R_ }],
    [30.17, 31.7, ['With every meal, it built up', 'in the body.'], ['built', 'up'], { hlCol: R_ }],
    [31.93, 33.47, ['It destroyed the nerves', 'and the brain.'], ['destroyed'], { hlCol: R_ }],
    [33.7, 35.23, ['Cats ate the most fish —', 'so they fell first.'], ['first'], { hlCol: R_ }],
    [35.47, 38.73, ['Cats spun in circles', 'and fell into the sea.'], ['spun', 'sea'], { hlCol: R_ }],
    [39.0, 40.53, ['Families who ate', 'the fish fell ill.'], ['ate', 'fish'], { hlCol: R_ }],
    [40.77, 42.3, ['Unborn children', 'were poisoned too.'], ['Unborn'], { hlCol: R_ }],
    [42.53, 44.07, ['The factory kept dumping', 'for 12 more years.'], ['12', 'more', 'years'], { hlCol: R_ }],
    [44.3, 45.83, ['Fishermen protested.', 'They were ignored.'], ['ignored'], { hlCol: R_ }],
    [46.07, 47.6, ['Thousands', 'were affected.'], ['Thousands'], { hlCol: R_ }],
    [49.6, 51.13, ['Their ‘dance’', 'was brain damage.'], ['brain', 'damage'], { hlCol: R_ }],
    [51.37, 52.9, ['In 1968, Japan finally', 'named the cause.'], ['1968'], { hlCol: R_ }],
    [53.13, 54.67, ['More than 2,000 people', 'were officially certified.'], ['2000'], { hlCol: R_ }],
    [54.9, 56.43, ['Many more were', 'never recognised.'], ['never'], { hlCol: R_ }],
    [56.67, 58.2, ['A global mercury treaty', 'now bears its name: Minamata.'], ['Minamata'], { hlCol: R_ }],
    [60.2, 62.2, ['They were never dancing.'], ['never', 'dancing'], { hlCol: R_, size: 78 }],
    [62.35, 64.45, ['They were being poisoned.'], ['poisoned'], { hlCol: R_, size: 78 }],
];
