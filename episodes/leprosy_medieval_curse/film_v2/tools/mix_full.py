# run by mix.py when more than 15 s are asked for: the quiet effects of 0:15-1:00. No voices, no bells, no scraping; everything well under the song
drip2 = lambda f=560, k=1.: add(.5, (0, 1, drip(f)), (.02, .35 * k, slosh(.45, int(f))), (.10, .25, drip(f * 1.4, .15)))
hiss = lambda d=.6, lo=2400, hi=7000: (lambda n: bp(nz(n), lo, hi) * np.minimum(1, np.arange(n) / (.012 * SR)) * e(n, d * .35))(int(d * SR))
def rain(d, seed=4): n = int(d * SR); q = np.random.default_rng(seed); y = .5 * bp(q.standard_normal(n), 700, 5200); y[(q.random(int(130 * d)) * (n - 400)).astype(int)] += 6 * q.random(int(130 * d)); return bp(y, 500, 6000) * np.minimum(1, np.minimum(np.arange(n) / (.08 * SR), (n - np.arange(n)) / (.12 * SR)))
def steps(t0, n, d, l, pan=0., w=.5, name="steps"): [put(t0 + i * d, add(.16, (0, 1, pat()), (.004, w, wood(.6 + .06 * (i % 3)))), l, pan + .2 * (i % 2) - .1, name) for i in range(n)]
# 13b-14 the wax, the skin, the nerve
put(14.98, fire(.70, 5, 22), -21, -.4, "the candle"); put(15.66, whoosh(.5, 120, 1300, .35), -12, 0, "under the skin"); put(16.10, hiss(.7, 900, 3200), -20, 0, "the heat goes down")
for q, l in ((16.42, -20), (16.76, -20), (16.99, -21)): put(q, whoosh(.30, 800, 3200, .3), l, .2, "pain runs along the nerve")
for q, l in ((17.24, -13), (17.46, -15)): put(q, add(.4, (0, 1, boom(56, .35, .25))), l, 0, "and stops")
# 15-17 the workshop
put(17.91, fire(3.5, 8, 31), -20, .4, "the brazier"); put(18.12, cloth(.35), -17, 0, "he leans over"); put(18.582 - .004, add(.7, (0, .6, pat()), (.01, 1, hiss(.65))), -12, .3, "his hand on the hot iron"); put(19.254, hiss(.9, 3000, 7600), -20, .1, "a thread of smoke")
for q in (19.70, 19.81, 19.93, 20.04): put(q, add(.1, (0, 1, pat()), (0, .3, tick(.9))), -18, 0, "his fingers tap the tune")
put(20.03, add(.2, (0, 1, cloth(.18)), (.02, .4, wood(1.3))), -17, .4, "the broom slips"); put(20.37, add(.2, (0, 1, pat()), (0, .7, cloth(.16))), -12, .3, "her hands close round his arm"); put(20.45, cloth(.40), -12, .2, "and pull it off the iron")
# 18-20 the seasons, the bow, the bowl
for q, w, l in ((21.493, 1.5, -13), (21.829, 1.9, -13), (22.165, 1.1, -13), (22.500, .8, -10)): put(q - .10, whoosh(.16, 400, 2600, .7), -15, 0, "another season"); put(q, add(.2, (0, 1, wood(w)), (0, .5, pat())), l, .1, "the hands at work")
put(23.284, fire(1.80, 10, 33), -20, -.4, "the hearth"); put(24.28, cloth(.22, 700, 3600), -15, 0, "the bow slips"); put(24.6269 - .003, add(.7, (0, 1, wood(.9)), (0, .7, knock(1.5)), (.175, .30, wood(1.3)), (.224, .60, wood(1.1)), (.349, .30, wood(1.2)), (.419, .16, wood(1.3))), -5, .1, "it falls")
put(25.16, slosh(.7, 41), -14, 0, "the bowl"); [put(q, drip(700 + 90 * i, .16), -15, .1, "water") for i, q in enumerate((25.60, 25.92, 26.20))]; put(25.10, cloth(.34), -17, 0, "linen"); put(25.41, cloth(.20, 900, 4200), -16, .1, "she pulls it tight"); put(26.12, add(.2, (0, 1, pat()), (0, .4, cloth(.16))), -16, 0, "her other hand on his")
# 21-23 the pond, the face, the eye, the hood
put(26.87, wind(1.85, 51, .2, .3), -19, 0, "air over the pond"); put(28.6567 - .002, drip2(470, .5), -13, 0, "a leaf")
for (t0, f) in ((29.5522, 600), (30.4478, 560), (31.3433, 520)): put(t0 - .002, drip2(f), -7, 0, "a drop, and his face is another")
put(31.791 - .003, add(1.1, (0, 1, boom(58, .6, .9)), (0, 1, hiss(.35, 500, 5200)), (.02, .9, slosh(.9, 8))), -3, 0, "he strikes the water", .32)
put(32.239 - .003, add(.7, (0, 1, boom(44, .6, .2)), (.24, .6, boom(42, .4, .15))), -9, 0, "his heart"); put(32.88, drip(420, .2), -16, .1, "a tear"); put(33.358 - .02, cloth(.42, 400, 2600), -11, 0, "the hood"); put(33.72, whoosh(.36, 180, 2200, .75), -7, .3, "the cloak")
# 24-26 the street
put(34.0299 - .004, add(1., (0, 1, boom(45, .9, .5))), -7, 0, "the drop"); steps(34.03, 4, B, -12, 0, .6, "his steps"); [put(q, add(.14, (0, 1, pat()), (0, .4, cloth(.12))), -17, p, "people step back") for q, p in ((34.20, -.5), (34.34, .4), (34.61, -.3), (34.80, .6), (35.05, -.6), (35.24, .3), (35.50, .5))]
put(35.52, rumble(.30), -13, 0, "the shutter comes down"); put(35.8209 - .004, slam(), -3, 0, "shut", .30); put(36.10, add(.14, (0, 1, pat())), -14, .3, "a loaf left outside"); put(36.24, cloth(.26, 400, 2600), -12, -.2, "she hides the child"); put(36.84, cloth(.3, 400, 2400), -14, .2, "he turns away"); put(37.1642 - .004, add(.4, (0, 1, wood(.55)), (.03, .4, pat())), -7, .2, "his door shuts"); put(37.388 - .004, add(.3, (0, 1, knock(1.1)), (.02, .5, tick(.8))), -8, .3, "the bolt")
put(37.55, wind(1.9, 61, .2, .3), -15, 0, "an empty street"); put(38.02, peas(9, .7, 5), -18, .2, "an apple rolls"); put(39.36, add(.3, (0, 1, wood(.7)), (.03, .6, knock(1.2))), -8, .4, "her shutter")
# 27-29 the cathedral
put(39.4030 - .004, add(1.4, (0, 1, boom(40, 1.3, .3))), -8, 0, "stone"); put(39.55, wind(1.6, 71, .3, .4), -19, 0, "evening air"); put(40.10, flutter(.8, 9, 12), -17, .5, "wings under the tower"); put(41.19, fire(3.5, 4, 35), -23, 0, "candles"); put(41.10, whoosh(.9, 160, 1200, .3), -15, 0, "a great space"); put(44.10, add(.2, (0, 1, pat()), (0, .6, cloth(.16))), -10, -.3, "a hand on his shoulder")
# 30-32 the hospital
put(44.70, rain(1.95), -16, 0, "rain"); put(44.84, add(.4, (0, .8, knock(.8)), (.03, .5, wood(.6))), -12, .4, "a door opens"); put(45.2239 - .003, add(.3, (0, 1, pat()), (0, .8, cloth(.24))), -8, 0, "hands round his hand")
[put(q, add(.2, (0, 1, wood(.8)), (.05, .6, wood(1.0))), -15, -.4, "the loom") for q in (46.79, 47.24, 47.69, 48.13)]; steps(46.57, 4, B, -15, .1, .4, "they walk"); put(47.40, flutter(.35, 13, 15), -18, .5, "hens")
put(48.36, fire(1.6, 9, 37), -20, .4, "the fire"); steps(48.358, 3, B, -10, 0, .8, "they dance"); steps(48.58, 3, B, -15, .3, .5, "they dance"); put(49.66, whoosh(.55, 200, 1800, .7), -13, 0, "up to the window")
# 33-35 the window, the bacteria, the light (V2: ends on 53.731, the turn to G major)
[put(50.60 + .055 * i, tick(1.2 + .09 * i), -20 + i % 3, (-.5, .1, .5, -.2)[i % 4], "glass comes alive") for i in range(9)]; put(51.10, whoosh(.85, 120, 1700, .72), -8, 0, "through the glass"); put(51.9403 - .004, add(1., (0, 1, boom(42, .9, .3))), -9, 0, "it was a bacterial infection"); put(52.10, slosh(.7, 77), -18, .3, "they drift"); put(52.8358 - .004, add(.8, (0, 1, boom(46, .7, .3))), -11, 0, "one of them"); put(53.20, whoosh(.53, 500, 5200, .80), -11, 0, "light from above"); [put(53.40 + .045 * i, tick(1.5 + .1 * (i % 5)), -20, (-.4, .3, 0)[i % 3], "the coat bursts") for i in range(6)]
# 36-37 today (V2: the match cut on 54.627, the embrace on 57.313, her hand on his cheek on the last chord)
put(53.731, fire(.88, 6, 39), -21, -.4, "one candle"); put(53.90, cloth(.45), -15, .1, "linen round his hand"); put(54.30, whoosh(.34, 300, 4200, .92), -11, 0, "a new light"); put(55.05, pat(), -16, 0, "he feels it"); put(55.522, wind(4.4, 81, .4, .01), -21, 0, "leaves"); put(55.60, cloth(.5, 400, 2600), -16, -.2, "he goes down on one knee"); put(56.10, add(.2, (0, 1, pat()), (0, .4, snowstep(5, .16))), -14, -.2, "his knee in the sand")
steps(55.70, 5, .294, -13, .25, .25, "she runs"); put(57.3134 - .004, add(.5, (0, 1, pat()), (0, 1, cloth(.34, 300, 2600)), (0, .5, boom(60, .3, .2))), -6, 0, "the embrace"); put(58.20, cloth(.5, 400, 2200), -19, 0, "they hold each other"); put(59.1045 - .004, add(.3, (0, .7, pat()), (.01, 1, cloth(.22, 700, 3000))), -13, .1, "her hand on his cheek")
