// captions of the house (drawCaption, stage.js). The narrator's words appear as he says them; no line is ever shown twice; none changes on a cut
'use strict';
{ const w = LAB_.words.map(q => q[1]), y = 1492, o = (q, x = {}) => Object.assign({ y, size: 74 }, q, x), R = { hlCol: '#ff5a46' }, c = (a, b, L, h, x) => cap(a, b, L, h, o(x || {}));
    cap(0.0, 1.44, ['In 1880,', 'a doctor discovered'], ['1880'], o({ wordTimes: [[w[0] - 0.06, w[1]], [w[2], w[3], w[4]]] }));
    cap(1.50, 2.19, ['something ALIVE'], ['ALIVE'], o({ wordTimes: [[w[5], w[6]]], hlCol: '#ff5a46' }));
    cap(2.27, 3.44, ['inside a', "soldier's BLOOD."], ['BLOOD'], o({ wordTimes: [[w[7], w[8]], [w[9], w[10]]], hlCol: '#ff5a46' }));
    c(bt(1) + 0.02, bt(6.6), ['IT WAS A PARASITE.'], ['PARASITE'], { hlCol: '#ff5a46', size: 80 });
    c(bt(8.4), bt(12.0), ['FOR CENTURIES...'], ['CENTURIES']);
    c(bt(12.5), bt(17.0), ['PEOPLE BELIEVED...'], ['BELIEVED']);
    c(bt(17.5), bt(21.5), ['SWAMP AIR', 'CAUSED THE DISEASE.'], ['SWAMP', 'AIR']);
    c(bt(22.5), bt(25.6), ['THEY WERE WRONG.'], ['WRONG'], R);
    c(bt(26.5), bt(30.5), ['ONE INFECTED', 'MOSQUITO.'], ['INFECTED'], R);
    c(bt(31), bt(35), ['ONE BITE.'], ['BITE'], R);
    c(bt(37.5), bt(42.5), ['THE PARASITES', 'REACHED HIS LIVER.'], ['LIVER'], R);
    c(bt(43.5), bt(47), ['THERE,', 'THEY MULTIPLIED.'], ['MULTIPLIED']);
    c(bt(47.5), bt(52), ['BY THE THOUSANDS.'], ['THOUSANDS'], R);
    c(bt(53.5), bt(58), ['THEY INVADED HIS', 'RED BLOOD CELLS.'], ['INVADED'], R);
    c(bt(59), bt(63), ['AND MULTIPLIED AGAIN.'], ['AGAIN']);
    c(bt(63.6), bt(68.6), ['UNTIL THE CELLS BURST.'], ['BURST'], R);
    c(bt(69.5), bt(74), ['FIRST CAME', 'VIOLENT CHILLS.'], ['CHILLS'], { hlCol: '#9cc4cc' });
    c(bt(75.5), bt(80), ['THEN A', 'BURNING FEVER.'], ['BURNING', 'FEVER'], R);
    c(bt(81.5), bt(86), ['THEN THE SWEATING.'], ['SWEATING']);
    c(bt(88.5), bt(93.4), ['HE THOUGHT', 'IT WAS OVER.'], ['OVER']);
    c(bt(100.4), bt(103.6), ['UNTIL THE FEVER', 'RETURNED.'], ['RETURNED'], R);
    c(bt(104.5), bt(108), ['IN 1897...'], ['1897']);
    c(bt(108.5), bt(113.5), ['RONALD ROSS', 'FOUND THE PARASITE'], ['PARASITE']);
    c(bt(114.0), bt(118.5), ['INSIDE A MOSQUITO.'], ['MOSQUITO'], R);
    c(bt(119.6), bt(123.2), ['IT WAS NEVER THE AIR.'], ['NEVER']);
    c(bt(124), bt(127.4), ['IT WAS THE BITE.'], ['BITE'], R); }
