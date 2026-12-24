# 27.35-32.65 the symptoms (sy), 32.65-38.82 the village (vl); the other scenes are added below as their painters report exact times
put(27.38, cloth(.24, 300, 1800), -18, -.2, "the candle comes up"); put(27.40, fire(1.7, 5, 61), -23, 0, "the candle"); put(28.57, add(.14, (0, 1, cloth(.11, 900, 3600)), (0, .4, pat())), -14, .1, "linen on the gum")
for q, l in ((29.118, -8), (29.338, -9)): put(q - .003, add(.2, (0, 1, wood(1.15)), (0, .5, knock(1.5))), l, -.1, "the hammer on the peg")
put(29.559, tick(.62), -9, .1, "something gives")
for q, l, s in ((30.000, -10, 1.75), (30.221, -10, 1.95)): put(q, add(.16, (0, 1, wood(s)), (0, .6, pat())), l, 0, "a peg in his palm")
put(30.441, add(.16, (0, .8, pat()), (0, 1, tick(.8))), -8, 0, "a tooth"); put(30.95, cloth(.42, 400, 3000), -13, 0, "the shirt goes up"); put(32.24, cloth(.40, 220, 1700), -12, 0, "the blanket"); put(30.9, fire(1.75, 11, 62), -21, .5, "the hearth")
# the village
put(32.60, wind(6.1, 71, .3, .5), -20, 0, "late winter wind"); put(32.65, drops(4.6, 6, 72), -21, .2, "meltwater")
put(32.647, add(.36, (0, 1, slush(81)), (0, .5, thump(1.1))), -8, -.2, "a step in the slush"); put(32.80, slush(82, .28), -15, .1, "the other foot drags"); put(33.088, add(.32, (0, 1, slush(83)), (0, .4, thump(1.2))), -9, .1, "and slaps down"); put(33.529, add(.32, (0, 1, slush(84)), (0, .4, thump(1.3))), -10, -.2, "on its outer edge"); put(33.971, add(.3, (0, 1, slush(85)), (0, .5, thump(1.1))), -9, .1, "a short stiff step")
for q, l in ((32.98, -15), (33.31, -15), (33.75, -9)): put(q, add(.2, (0, 1, wood(.72)), (0, .5, snowstep(int(q * 9)))), l, .3, "the staff")
put(34.63, cloth(.16, 400, 2600), -15, 0, "hands on the knee"); put(34.85, cloth(.14, 400, 2600), -16, 0, "the other hand"); put(35.27, boom(41, .55, .1), -13, 0, "inside the joint"); put(35.735, boom(41, .4, .1), -14, 0, "again")
put(36.55, snowstep(91), -17, -.3, "people stop"); put(37.02, wind(.9, 73, .1, .3), -13, 0, "the street swims"); put(37.39, cloth(.13, 1400, 6000), -12, .2, "his hand slips off the ice")
put(38.075, add(.4, (0, 1, thump(.9)), (0, .7, snowstep(92, .3))), -8, 0, "his knees"); put(38.20, snowstep(93), -11, -.1, "his hand"); put(38.345, add(.4, (0, 1, thump(.8)), (0, .8, snowstep(94, .3))), -9, 0, "in the snow"); put(38.382, add(.3, (0, 1, wood(.62)), (.09, .4, wood(.7))), -8, .1, "the staff falls")
