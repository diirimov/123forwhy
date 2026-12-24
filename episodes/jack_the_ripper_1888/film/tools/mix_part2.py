# the effects of 15.2-60 s (run inside mix.py). Everything stays under the song: footsteps, wood, locks, paper, rain, a horse far off
def whistle(d=.55, f=2350): n = int(d * SR); k = np.arange(n) / SR; tr = .5 + .5 * np.sin(2 * np.pi * 31 * k); y = sum(a * np.sin(2 * np.pi * np.cumsum(f * m * (1 + .012 * tr)) / SR) for m, a in ((1, 1), (1.247, .8))) * (.55 + .45 * tr); return bp(y + .25 * nz(n), 1500, 9000) * np.minimum(1, np.minimum(k / .02, (d - k) / .09))
def tickw(s=1.): return modal([(4200 * s, 1, .004), (6900 * s, .6, .003), (2300 * s, .5, .005)], .05, .3, 1200, 14000)
def murmur(d, seed=2): n = int(d * SR); q = np.random.default_rng(seed); y = sum(bp(q.standard_normal(n), f, f * 1.5) * (.4 + .6 * np.interp(np.arange(n) / n, np.linspace(0, 1, int(d * 7) + 3), q.random(int(d * 7) + 3))) for f in (190, 310, 520, 900)); return y * np.minimum(1, np.minimum(np.arange(n) / (.15 * SR), (n - np.arange(n)) / (.2 * SR)))
def scratch(d=.2, seed=0): n = int(d * SR); q = np.random.default_rng(seed); return bp(q.standard_normal(n), 2600, 9500) * (.3 + .7 * np.abs(np.sin(np.pi * np.arange(n) / n * 3))) * np.sin(np.pi * np.arange(n) / n)
def puff(d=.30): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), 180, 1900) * np.exp(-6 * u) * np.minimum(1, u / .03)
def back(y): return np.asarray(y)[::-1]
B = 60 / 134
# 16-20 the city closes
for q, y, l, w in ((15.224, knock(.8), -9, "a shutter"), (15.336, knock(.92), -10, "a shutter"), (15.448, wood(.55), -9, "the bar"), (15.672, metal(1.4, .3), -10, "the bolt")): put(q, y, l, -.2, w)
for i, q in enumerate((16.567, 17.015, 17.463)): put(q, add(.4, (0, 1, knock(.85 + .1 * i)), (.03, .5, metal(1.9, .16))), -12, (-1) ** i * .4, "a door shuts")
for i, q in enumerate((17.910, 18.358, 18.806, 19.253)): put(q, add(.4, (0, 1, heel(.70, .4, 70 + i)), (.018, .7, heel(.78, .4, 80 + i)), (.034, .5, heel(.64, .4, 90 + i))), -9, 0, "the patrol in step")
put(19.30, cloth(.28, 900, 5200), -15, -.1, "the lace curtain"); put(20.62, whoosh(.75, 100, 700, .5), -13, .2, "a shadow on a wall")
for i, q in enumerate((20.149, 20.597)): put(q, heel(.74, .35, 100 + i), -13, -.2, "one constable")
# 21-29 the watch and the square
put(21.488, add(.3, (0, 1, metal(3.2, .14)), (.02, .6, click(420))), -8, 0, "the watch springs open"); put(23.29, click(380), -10, 0, "and shuts")
for i, q in enumerate((23.732, 24.180, 24.627, 25.075, 25.523, 25.970, 26.418)): put(q, heel(.76, .45, 110 + i), -12 - .5 * i, .1, "his steps in the square")
[put(26.88 + i * .042, tickw(1 + .01 * (i % 3)), -17, (-1) ** i * .3, "the hands run") for i in range(20)]; put(27.75, wind(.95, 12), -14, 0, "wind through the square")
for i, q in enumerate((28.657, 29.105, 29.552)): put(q, heel(.76, .5, 120 + i), -9, .1, "he comes back")
put(30.45, breath_(.34, 21), -13, 0, "he breathes in"); put(31.80, whistle(.42), -12, .1, "his whistle", .16)
put(32.232, puff(), -9, -.5, "the left lamp dies"); put(33.127, puff(), -9, .5, "the right lamp dies"); put(33.58, back(whoosh(.46, 300, 4200, .12)), -12, 0, "backwards")
# 30-32 the three friends
put(34.478, creak(.30, 180, 240, 60), -14, -.3, "the club door"); put(35.37, add(.4, (0, 1, cloth(.18, 700, 5000)), (.10, .7, click(330))), -13, .2, "an umbrella shuts")
for i in range(9): put(34.926 + i * B, heel(.72 + .05 * (i % 3), .5, 130 + i), -13, (-1) ** i * .25, "three men walking")
put(37.60, rain(1.8, 31), -21, 0, "drops from the gutter")
# 33-36 the inquest
put(39.40, murmur(1.5), -17, 0, "the public"); put(40.32, paper(.22, 40), -14, .2, "his papers"); put(41.20, breath_(.40, 25), -15, 0, "he starts to answer")
for i, q in enumerate((42.985, 43.209, 43.433)): put(q, scratch(.17, i), -12, .1, "a steel pen")
# 37-40 Miller's Court
for i, q in enumerate((43.881, 44.329, 44.776, 45.224)): put(q, heel(.70, .5, 150 + i), -12, -.1, "the rent man")
for q in (45.672, 46.008, 46.679): put(q, add(.3, (0, 1, knock(1.15)), (.004, .4, boom(80, .2, .1))), -6, .1, "he knocks", .28)
put(47.20, cloth(.26, 500, 3600), -13, .2, "the curtain"); put(48.62, add(.4, (0, 1, knock(1.5)), (.02, .6, paper(.2, 44))), -10, 0, "the book falls")
put(49.30, murmur(1.7, 9), -19, 0, "a crowd that whispers")
# 41-44 the street and the end
put(51.05, murmur(3.4, 5), -18, 0, "the street")
for i in range(12): put(51.05 + i * B / 2 + (.055 if i % 2 else 0), hoof(1 + .05 * (i % 3)), -18, .45 - .07 * i, "a horse passes")
for i, q in enumerate((52.836, 53.284, 53.731, 54.179)): put(q, heel(.70 + .06 * (i % 2), .3, 170 + i), -11, (-1) ** i * .4, "a man goes by")
put(54.63, whoosh(1.0, 90, 600, .4), -14, 0, "night falls")
put(56.414, add(1.1, (0, 1, boom(44, 1., .6)), (0, .5, knock(.6))), -8, 0, "the question", .30)
for i, q in enumerate((57.313, 58.209, 59.105)): put(q, heel(.62, .4, 180 + i), -12 - 3 * i, .1, "he walks away")
put(59.10, breath_(.42, 33), -14, .2, "the woman"); put(56.42, rain(3.55, 40), -21, 0, "light rain")
