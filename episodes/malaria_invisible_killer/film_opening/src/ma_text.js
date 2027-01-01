// captions of the house (drawCaption, stage.js). The narrator's words appear as he says them; no line is ever shown twice; none changes on a cut
'use strict';
{ const w = LAB_.words.map(q => q[1]), y = 1492, o = (q, x = {}) => Object.assign({ y, size: 74 }, q, x);
    cap(0.0, 1.44, ['In 1880,', 'a doctor discovered'], ['1880'], o({ wordTimes: [[w[0] - 0.06, w[1]], [w[2], w[3], w[4]]] }));
    cap(1.50, 2.19, ['something ALIVE'], ['ALIVE'], o({ wordTimes: [[w[5], w[6]]], hlCol: '#ff5a46' }));
    cap(2.27, 3.44, ['inside a', "soldier's BLOOD."], ['BLOOD'], o({ wordTimes: [[w[7], w[8]], [w[9], w[10]]], hlCol: '#ff5a46' }));
    cap(bt(1) + 0.02, bt(6.6), ['IT WAS A PARASITE.'], ['PARASITE'], o({ hlCol: '#ff5a46', size: 80 }));
    cap(bt(8.6), bt(17.5), ['FOR CENTURIES,', 'PEOPLE BLAMED...'], ['BLAMED'], o({}));
    cap(bt(18.6), bt(25), ['POISONOUS', 'SWAMP AIR.'], ['POISONOUS'], o({})); }
