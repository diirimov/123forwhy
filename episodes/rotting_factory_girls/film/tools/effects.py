# the quiet effects of the film, executed by mix.py: put(time, sound, level dBFS of the loudest 50 ms, pan). Only things one sees, all after 15 s (the approved first 15 s stay untouched), no voices, nothing that scrapes.
def ns(d, k): return S.rng("rf", k).standard_normal(int(d * SR))
def ping(f, d=.10, g=(1., .6, .38, .2), seed=0):
    """something small and hard on enamel or on wood: a few inharmonic partials, damped"""
    t = tt(d * 4); y = sum(a * np.sin(2 * np.pi * f * r * t + i) * np.exp(-t / (d / (1 + .7 * i))) for i, (r, a) in enumerate(zip((1., 1.47, 2.09, 2.83), g))); y += .5 * bp(ns(len(t) / SR + .001, seed)[: len(t)], 1500, 6000) * np.exp(-t / .003); y *= np.minimum(t / .0004, 1); return lp(y, 7500, 1)
def rustle(d=.18, lo=900, hi=5200, n=5, seed=0):
    """cloth or paper: soft noise in a few little gusts"""
    t = tt(d); r = S.rng("rst", seed); e = sum(np.exp(-((t - d * u) / (.02 + .03 * r.random())) ** 2) * (.4 + .6 * r.random()) for u in np.linspace(.12, .85, n)); return bp(ns(d + .01, seed)[: len(t)], lo, hi, 1) * e * np.minimum(np.minimum(t / .01, (d - t) / .02), 1).clip(0)
def crack(seed=0, n=5, d=.05, f=900):
    """dry wood or bone giving way: a handful of tiny snaps"""
    r = S.rng("crk", seed); y = np.zeros(int((d + .06) * SR))
    for i in range(n): t = tt(.045); q = f * float(r.uniform(.7, 1.9)); c = np.sin(2 * np.pi * q * t) * np.exp(-t / .005) + .6 * bp(ns(.046, seed * 9 + i)[: len(t)], 700, 5000) * np.exp(-t / .004); a = int(d * SR * float(r.random()) ** 1.4); y[a:a + len(c)] += c * float(r.uniform(.35, 1.))
    return lp(y, 7000, 1)
def pup(seed=0): t = tt(.22); return lp(np.sin(2 * np.pi * (95 + 70 * np.exp(-t / .02)) * t) * np.exp(-t / .045) + .35 * bp(ns(.23, seed)[: len(t)], 300, 2600) * np.exp(-t / .06), 3000, 1)     # a gas lamp goes out
def slide(d=.2, seed=0, lo=700, hi=3600): t = tt(d); return bp(ns(d + .01, seed)[: len(t)], lo, hi, 1) * np.sin(np.pi * t / d) ** .7 * (1 + .4 * np.sin(2 * np.pi * 31 * t))
T14 = 4 * 60 / 136                                                                                              # a bar
# the hall, the rack, the bread, the tooth
put(16.378, ping(420, .03, seed=1), -33, .3); put(17.206, crack(3, 7, .07, 700), -31, 0.); put(17.70, ping(900, .10, seed=2), -33, .5)
put(22.95, slide(.30, 5, 300, 1800), -34, -.3)
put(24.696, ping(2300, .07, seed=3), -25); put(24.81, ping(2360, .05, seed=4), -32); put(24.88, ping(2380, .04, seed=5), -37); put(25.137, ping(2050, .07, seed=6), -26, .2); put(25.25, ping(2100, .05, seed=7), -33, .2); put(25.31, ping(2130, .04, seed=8), -38, .2); put(25.36, ping(3100, .025, seed=9), -31, .4)
# inside the bone
put(31.10, crack(11, 4, .05, 1100), -31); put(31.32, crack(12, 5, .05, 1000), -30); put(31.54, crack(13, 5, .06, 950), -29); put(31.765, crack(14, 11, .10, 620), -25)
# lamps out, bandage, the lid
put(34.19, pup(1), -28, -.4); put(40.147, pup(2), -27, -.4); put(44.44, rustle(.30, seed=21), -33, .2)
put(60.441, K.hammer(40, dec=.30), -23)
# the box and the last match
put(61.985, ping(700, .02, seed=31), -32); put(62.206, slide(.16, 32), -30); put(62.25, K.rattle(1., 3), -31); put(63.97, slide(.40, 33, 500, 2400), -35, .2)
for q, g in ((65.294, -33), (65.404, -32), (65.515, -31), (65.625, -30)): put(q, slide(.07, int(q * 100), 1300, 4600), g)
put(65.735, slide(.21, 77, 1300, 4600), -27)
# the hall: the ledger is shut, the drawer slams on the beat, the pen is laid down
put(45.882, pup(41) + .5 * lp(crack(41, 3, .02, 420)[: int(.105 * SR)].tolist() + [0.] * (int(.22 * SR) - int(.105 * SR)), 2500, 1), -31, .2); put(45.94, slide(.21, 42, 300, 1500), -35, .2); put(46.324, K.hammer(45, dec=.05), -27, .2); put(47.316, ping(620, .03, seed=43), -33, -.2)
