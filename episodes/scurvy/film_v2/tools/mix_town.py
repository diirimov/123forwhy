# effects for shots 8-13 (8.82-15.0), run by mix.py. Quiet, natural, no voices; nothing marks the end of the excerpt
put(8.82, wind(2.6, 21, .1, .4), -19, 0, "the open street"); put(9.10, flutter(.55, 9, 7), -15, -.2, "crows leave the snow")
for i, q in enumerate((8.95, 9.36, 9.62, 10.0)): put(q, snowstep(30 + i), -14, (-.4, .2, -.3, .4)[i], "steps in the snow")
put(9.706, add(.5, (0, .8, wood(.9)), (.05, 1, snowstep(41, .3))), -9, .25, "the basket is turned over"); put(9.9265, wood(1.1), -11, .25, "she knocks on it"); put(10.037, wood(1.05), -13, .25, "and once more")
put(10.147, scrape(.30, 1), -9, -.2, "the scoop on the bottom of the barrel"); put(10.588, scrape(.24, 2), -10, -.2, "again"); put(10.70, peas(10, .30, 4), -8, .1, "a last handful")
put(10.2, wind(1.5, 24, .3, .3), -20, 0, "wind"); put(11.0294, cloth(.24, 400, 2600), -14, .3, "he coughs into his sleeve"); put(11.25, snowstep(47), -15, -.2, "the boy shifts his feet")
put(11.4706, add(.6, (0, 1, knock(1.0)), (.03, .5, creak(.42, 150, 230, 9))), -8, 0, "the door gives way"); put(11.50, wind(.6, 27, .05, .3), -13, 0, "snow blows in")
# the room
n_ = fire(15. - 11.75 + .3, 15, 31); put(11.75, n_, -18, -.5, "the hearth"); put(12.05, cloth(.4, 300, 2200), -15, 0, "he moves round the bench")
for q in (12.10, 12.36, 12.62): put(q, scrape(.16, int(q * 50)), -17, .0, "the knife in the hard loaf")
put(12.8971, add(.5, (0, 1, knock(.8)), (.02, .5, creak(.25, 130, 170, 3))), -10, .2, "his weight on the bench"); put(13.40, scrape(.14, 71), -16, .2, "a slice across the board")
for q, a in ((13.50, -15), (13.68, -14), (13.84, -15)): put(q, add(.14, (0, 1, wood(1.35)), (0, .4, cloth(.12, 700, 3000))), a, 0, "her fingers in the empty bowl")
put(14.28, add(.26, (0, 1, bp(nz(int(.22 * SR)), 700, 4200) * e(int(.22 * SR), .035)), (.05, .7, wood(1.9)), (.09, .5, wood(2.2))), -11, 0, "he bites on the crust"); put(14.50, cloth(.22, 500, 3000), -15, 0, "he takes it away")
