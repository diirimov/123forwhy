# the effects of 15.2-60 s (run inside mix.py). Everything stays under the song: footsteps, wood, locks, paper, rain, a horse far off
def whistle(d=.55, f=2350): n = int(d * SR); k = np.arange(n) / SR; tr = .5 + .5 * np.sin(2 * np.pi * 31 * k); y = sum(a * np.sin(2 * np.pi * np.cumsum(f * m * (1 + .012 * tr)) / SR) for m, a in ((1, 1), (1.247, .8))) * (.55 + .45 * tr); return bp(y + .25 * nz(n), 1500, 9000) * np.minimum(1, np.minimum(k / .02, (d - k) / .09))
def tickw(s=1.): return modal([(4200 * s, 1, .004), (6900 * s, .6, .003), (2300 * s, .5, .005)], .05, .3, 1200, 14000)
def murmur(d, seed=2): n = int(d * SR); q = np.random.default_rng(seed); y = sum(bp(q.standard_normal(n), f, f * 1.5) * (.4 + .6 * np.interp(np.arange(n) / n, np.linspace(0, 1, int(d * 7) + 3), q.random(int(d * 7) + 3))) for f in (190, 310, 520, 900)); return y * np.minimum(1, np.minimum(np.arange(n) / (.15 * SR), (n - np.arange(n)) / (.2 * SR)))
def scratch(d=.2, seed=0): n = int(d * SR); q = np.random.default_rng(seed); return bp(q.standard_normal(n), 2600, 9500) * (.3 + .7 * np.abs(np.sin(np.pi * np.arange(n) / n * 3))) * np.sin(np.pi * np.arange(n) / n)
def puff(d=.30): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), 180, 1900) * np.exp(-6 * u) * np.minimum(1, u / .03)
def back(y): return np.asarray(y)[::-1]
B = 60 / 134
# 16-20 the city closes
for q, y, l, w in ((15.250, knock(.8), -9, "a shutter"), (15.672, knock(.92), -9, "the other shutter"), (16.119, add(.4, (0, 1, wood(.55)), (.03, .5, metal(1.2, .3))), -9, "the bar"), (16.343, knock(1.3), -13, "a palm on the wood")): put(q, y, l, -.2, w)
for i, q in enumerate((17.014, 17.462, 17.690)): put(q, add(.4, (0, 1, knock(.85 + .1 * i)), (.03, .5, metal(1.9, .16))), -11, (-1) ** i * .4, "a door shuts")
for i in range(4): put(16.62 + .22 * i, heel(.84, .4, 200 + i), -15, .3 - .15 * i, "somebody runs home")
for i, q in enumerate((17.910, 18.358, 18.806, 19.253)): put(q, add(.4, (0, 1, heel(.70, .4, 70 + i)), (.018, .7, heel(.78, .4, 80 + i)), (.034, .5, heel(.64, .4, 90 + i))), -9, 0, "the patrol in step")
put(19.32, cloth(.22, 900, 5200), -15, -.1, "the lace curtain"); put(20.75, whoosh(.65, 100, 700, .5), -13, -.2, "a shadow on a wall")
for i, (q, l) in enumerate(((20.71, -15), (20.85, -15), (21.044, -12))): put(q, heel(.74, .35, 100 + i), l, .2, "one constable")
# 21-29 the watch and the square
put(21.488, add(.4, (0, .8, click(420)), (.17, 1, metal(3.2, .14))), -9, 0, "the watch springs open"); put(22.39, tickw(.4), -14, .2, "a raindrop on the glass"); put(22.73, tickw(.8), -13, 0, "the minute hand moves"); put(23.29, click(380), -10, 0, "and shuts")
put(24.05, creak(.20, 420, 520, 72), -17, -.2, "the lantern"); [put(q, heel(.76, .45, 110 + i), l, .1, "his steps in the square") for i, (q, l) in enumerate(((24.180, -11), (24.627, -11), (25.075, -13), (25.523, -14), (25.970, -15), (26.418, -16)))]
[put(26.91 + i * .036, tickw(1 + .01 * (i % 3)), -17, (-1) ** i * .3, "the hands run") for i in range(20)]; put(27.75, wind(.95, 12), -14, 0, "wind through the square")
for i, q in enumerate((28.657, 29.105, 29.552, 30.000)): put(q, add(.4, (0, 1, heel(.76, .5, 120 + i)), (.01, .6 if i > 1 else 0, splash(.3, 40 + i))), -9, .1, "he comes back")
put(30.45, breath_(.34, 21), -14, 0, "he breathes in"); put(31.56, heel(.7, .4, 128), -13, 0, "half a step back"); put(31.79, whistle(.19), -12, .1, "his whistle", .15); put(32.03, whistle(.22), -12, .1, "his whistle", .15)
put(32.232, puff(), -9, -.5, "the left lamp dies"); put(33.110, puff(), -9, .5, "the right lamp dies"); put(32.44, creak(.24, 140, 180, 71), -16, -.5, "the cart"); put(32.20, wind(1.3, 14), -15, 0, "a gust"); [put(q, back(heel(.76, .5, 126 + i)), -12, .1, "steps backwards") for i, q in enumerate((33.90, 34.24))]; put(33.58, back(whoosh(.46, 300, 4200, .12)), -12, 0, "backwards")
# 30-32 the three friends
put(34.478, creak(.30, 180, 240, 60), -14, -.3, "the club door"); put(35.92, add(.4, (0, 1, cloth(.18, 700, 5000)), (.06, .7, click(330))), -12, .3, "an umbrella shuts")
for i, q in enumerate((34.46, 34.76, 34.98, 35.24, 35.52, 35.80, 36.02, 36.24)): put(q, heel(.70 + .06 * (i % 3), .5, 130 + i), -14, (-1) ** i * .25, "three men on the steps")
for i, (q, l) in enumerate(((36.27, -11), (36.40, -14), (36.58, -14), (36.72, -11), (36.85, -15), (36.98, -15), (37.16, -11), (37.29, -17), (37.50, -15))): put(q, heel(.70 + .05 * (i % 3), .5, 140 + i), l, (-1) ** i * .2, "they walk on, one slows")
for i, q in enumerate((37.61, 38.06, 38.51, 38.96)): put(q, heel(.74, .5, 146 + i), -13, 0, "the witness walks past")
put(37.60, rain(1.7, 31), -21, 0, "drops from the gutter")
# 33-36 the inquest
put(39.40, murmur(1.5), -17, 0, "the public"); put(40.40, click(520), -16, .1, "his glasses"); put(40.84, paper(.20, 40), -14, .2, "a hand laid on the papers"); put(41.94, breath_(.36, 25), -14, 0, "the witness breathes in")
put(42.95, scratch(.165, 1), -11, .1, "a steel pen"); put(43.135, scratch(.21, 2), -11, .1, "a steel pen"); put(43.58, tickw(.25), -12, .1, "a drop of ink falls")
# 37-40 Miller's Court
for i, q in enumerate((43.881, 44.329, 44.776, 45.224, 45.575)): put(q, heel(.70, .5, 150 + i), -11, -.1, "the rent man")
put(44.93, add(.3, (0, 1, cloth(.07, 900, 4000)), (.08, .8, cloth(.07, 900, 4000)), (.16, .6, cloth(.07, 900, 4000))), -13, .3, "pigeons")
for q in (45.672, 46.010): put(q, add(.3, (0, 1, knock(1.15)), (.004, .4, boom(80, .2, .1))), -5, .1, "he knocks", .30)
put(46.69, knock(1.6), -10, .2, "a hand on the window frame"); put(47.18, cloth(.24, 500, 3600), -12, .2, "the curtain")
put(47.93, breath_(.30, 26), -14, 0, "his breath on the glass"); put(48.885, breath_(.24, 27), -12, 0, "a gasp"); put(48.95, cloth(.20, 400, 3000), -12, 0, "the curtain falls"); put(49.27, add(.4, (0, 1, knock(1.5)), (.02, .6, paper(.2, 44))), -13, 0, "the book on the stones")
for i, q in enumerate((49.254, 49.702, 50.15)): put(q, heel(.66, .4, 160 + i), -13, 0, "the inspector")
put(49.35, murmur(1.6, 9), -20, 0, "a silent crowd"); [put(q, cloth(.14, 500, 2600), -16, (-1) ** i * .4, "a hat comes off") for i, q in enumerate((50.21, 50.46, 50.70, 50.90))]
# 41-44 the street and the end
put(51.05, murmur(3.4, 5), -18, 0, "the street")
for i in range(12): put(51.05 + i * B / 2 + (.055 if i % 2 else 0), hoof(1 + .05 * (i % 3)), -18, .45 - .07 * i, "a horse passes")
for i, q in enumerate((52.836, 53.284, 53.731, 54.179)): put(q, heel(.70 + .06 * (i % 2), .3, 170 + i), -11, (-1) ** i * .4, "a man goes by")
put(51.80, add(.4, (0, 1, cloth(.08, 900, 4000)), (.09, .9, cloth(.08, 900, 4000)), (.18, .7, cloth(.08, 900, 4000)), (.27, .5, cloth(.08, 900, 4000))), -13, .2, "pigeons fly up"); put(53.55, add(.4, (0, .8, scratch(.12, 5)), (.08, .7, puff(.25))), -12, -.2, "a match"); put(53.56, click(400), -14, .2, "a watch shuts")
put(54.63, whoosh(1.0, 90, 600, .4), -14, 0, "night falls"); [put(q, boom(52, .5, .2), -12, (-1) ** i * .3, "a shadow") for i, q in enumerate((54.73, 55.07, 55.52, 55.97))]
put(56.414, add(1.1, (0, 1, boom(44, 1., .6)), (0, .5, knock(.6))), -8, 0, "the question", .30)
for i, q in enumerate((57.313, 58.209, 59.105)): put(q, heel(.62, .4, 180 + i), -12 - 3 * i, .1, "he walks away")
put(59.10, breath_(.42, 33), -14, .2, "the woman"); put(56.42, rain(3.55, 40), -21, 0, "light rain")
