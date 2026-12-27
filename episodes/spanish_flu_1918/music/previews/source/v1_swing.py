"""V1 DEADLY SWING: 136 BPM, C minor, every sixteenth swung (.60). Call and answer: the call climbs the chord by pushes that land a sixteenth BEFORE the beat (Eb, F#-G, B-C) up to a shaken high C, the answer knocks twice on the beat and swings back down over A flat and G. Trumpet, low brass, stride piano, a bass that jumps with the tune."""
from flu import *
NAME, BPM = "SPANISH_FLU_V1_DEADLY_SWING", 136
C = Clock(BPM, 9, 12, .60)
LUFS = -10.8
UP = "0 1 C5 .9 | 2 1 C5 .8 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 2 G5 1. | 10 1 B5 .85 | 11 3 C6 1. s"
DOWN = "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 3 F5 1. ~ | 11 1 D5 .85 | 12 2 F5 .95 | 14 1 D5 .85 | 15 1 B4 .9"
LEAD = {0: UP, 1: DOWN, 2: UP, 3: "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 2 F5 1. | 10 1 D5 .85 | 11 2 F5 1. | 14 1 Ab5 .9 | 15 1 G5 1.", 4: UP, 5: DOWN,
        6: "0 1 F5 .9 | 2 1 F5 .8 | 3 2 Ab5 1. | 6 1 B5 .8 | 7 2 C6 1. | 10 1 Ab5 .85 | 11 2 F5 1. | 14 1 D5 .8 | 15 1 Eb5 .9", 7: "2 1 F5 .85 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 3 G5 1. s | 11 1 F5 .9 | 12 1 D5 .85 | 14 1 Ab5 .9 | 15 1 G5 1."}
ALTO = {4: "0 1 Eb5 .9 | 2 1 Eb5 .8 | 3 2 G5 1. | 6 1 B5 .8 | 7 2 C6 1. | 10 1 D6 .85 | 11 3 Eb6 1. ~", 5: "0 2 C6 .9 | 3 1 C6 .8 | 4 2 Bb5 .9 | 7 3 B5 .95 | 11 1 G5 .8 | 12 2 B5 .9 | 14 1 G5 .8 | 15 1 D5 .85", 6: "0 1 Ab5 .9 | 2 1 Ab5 .8 | 3 2 C6 1. | 6 1 D6 .8 | 7 2 Eb6 1. | 10 1 C6 .8 | 11 2 Ab5 .9"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]                            # twelve bars are played; the preview is cut in the seventh
CH = {"Cm": "G3 C4 Eb4", "Ab7": "Gb3 C4 Eb4", "G7": "F3 B3 D4", "Fm": "Ab3 C4 F4"}
HARM = {0: "Cm Cm", 1: "Ab7 G7", 2: "Cm Cm", 3: "Ab7 G7", 4: "Cm Cm", 5: "Ab7 G7", 6: "Fm Fm", 7: "Ab7 G7"}
BASS = {"Cm Cm": "2 .9 C2 | 3 .8 C3 .8 | 6 1.7 G1 | 10 .9 C2 | 11 .8 C3 .8 | 14 .9 Eb2 | 15 .85 Bb1 .85", "Ab7 G7": "2 .9 Ab1 | 3 .8 Ab2 .8 | 6 .9 Eb2 | 7 .8 D2 .85 | 10 .9 G1 | 11 .8 G2 .8 | 14 .9 B1 | 15 .85 B1 .8", "Fm Fm": "2 .9 F2 | 3 .8 F3 .7 | 6 1.7 C2 | 10 .9 F2 | 11 .8 F3 .7 | 14 .9 Ab1 | 15 .85 Bb1 .8"}
HITS = {1: [(0, 1.6, "Ab2 Eb3", 1., -1, False)], 3: [(0, 1.6, "Ab2 Eb3", 1., -1, False), (8, 1., "G2 D3", .9, None, False), (9, 1., "G2 D3", .7, None, False)], 2: [(15, .9, "Eb2 Bb2", .6, None, False)], 5: [(0, 1.6, "Ab2 Eb3", 1., -1, False), (8, 1., "G2 D3", .8, None, False)], 0: [(15, .9, "Eb2 Bb2", .6, None, False)], 4: [(8, 1.2, "C3 G3", .7, None, False)], 7: [(0, 1.6, "Ab2 Eb3", 1., -1, False)]}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(49, 104, 340, .023, .006, .058, .056, .33, 1.8, .34, .25, "f1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; h = HARM[f].split()
        for i, e in enumerate(line(C, b, BASS[HARM[f]])): d = e["d"] * .92; B.add("bass", both((bounce(e["m"], d, v=e["v"], i=b + i), .5), (pump(e["m"], d, v=e["v"]), .55)), e["t"])
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), C.t(b, s))
        for s in range(16):
            v = (.5, 0, .95, .62)[s % 4]                                 # the ride of a swing drummer in double time: ding, ding-a, ding, ding-a
            if v: B.add("ride", st(ride(v, s + b), .3), C.t(b, s))
            v = (.30, .28, .75, .5)[s % 4]; B.add("hats", st(hat(v, s + b), -.3), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.8, s + b, True), -.1), C.t(b, s))
        for s, v in grid("...4.3.5...4.3.6" if b % 4 != 3 else "...4.3.5..45.678"): B.add("snare", st(ghost(v, s + b), .12), C.t(b, s))
        for s, v in grid("7..5..7...6.5..." if b % 2 == 0 else "..6..7..5..6..7."): B.add("block", st(block(v, s + b, (0, 4, -3)[s % 3]), (.55, -.5)[s % 2]), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", trumpet(e, b * 3 + i, low=.28), e["t"]); B.add("weight", pluck(e["m"] - 12, e["d"] * .8, e["v"], 3200, .07), e["t"])
        if f in ALTO: q = line(C, b, ALTO[f]); B.add("alto", clarinet(q, b), q[0]["t"], 1., -.45)
        for s, l, ms, v, frm, fall in HITS.get(f, ()): B.add("brass", bones(ns(ms), C.d(b, s, l), v, b + s, fall, frm), C.t(b, s))
        for s, v in ((2, .95), (6, .85), (7, .45), (10, .95), (14, .85), (15, .5)):
            for j, m in enumerate(ns(CH[h[s >= 7]])): B.add("piano", upright(m, C.d(b, s, .8), v, s + j + b, .09, .5), C.t(b, s) + .004 * j)
        for s in (3, 7, 11): B.add("stab", stab([m + 12 for m in ns(CH[h[s >= 7]])], C.d(b, s, 1.2), (1., .85, .9)[s // 4], 3000, .075), C.t(b, s))
        if f in (3, 7): press(lambda y, t, g: B.add("rope", y, t, g), C.t(b, 12), C.t(b + 1, 0), .35, .9, 6)
    B.add("impact", boom(49, .8), C.t(0)); B.add("impact", crash(.42), C.t(0)); B.add("impact", crash(.24, 2.), C.t(4)); B.add("brass", bones(ns("C2 G2 C3"), .30, 1., 0, False, -1), C.t(0))
    opening(B); return B


def opening(B):
    """an upbeat and two bars: the dance hall next door. Stride piano, plucked bass, fingers, a trumpet behind a wall that already knows the tune"""
    B.add("i_brass", tuba(nn("C2"), .16, 1.), .002); B.add("i_bass", slap(nn("C2"), .3, 1., 1), .002); B.add("i_ride", crash(.35), .002)
    for s, x in ((12, "C4 Eb4 G4"), (14, "C4 Eb4 F#4"), (15, "B3 D4 F4")):
        for j, m in enumerate(ns(x)): B.add("i_piano", upright(m, .16, .95, s + j, .14, .5), max(C.t(-3, s), .002) + .003 * j)
    for b, tx in ((-2, UP.replace(" s", " ~")), (-1, LEAD[1])):
        for i, e in enumerate(line(C, b, tx)): e = {**e, "m": e["m"] - (12 if b == -2 else 0)}; B.add("i_trumpet", trumpet(e, i + b, side=.25), e["t"])          # low first; the second bar answers at full height (a mute was tried: heard as a mouth organ)
        h = HARM[b + 2].split()
        for s, m in zip((0, 4, 8, 12), ns({-2: "C3 G2 C3 Eb3", -1: "Ab2 Eb2 G2 B2"}[b])): B.add("i_bass", slap(m - 12, C.d(b, s, 3), 1., s), C.t(b, s)); B.add("i_piano", upright(m, C.d(b, s, 1.6), .9, s, .2, .2), C.t(b, s))
        for s, v in ((2, .9), (6, .85), (7, .4), (10, .9), (14, .85), (15, .5)):
            for j, m in enumerate(ns(CH[h[s >= 7]])): B.add("i_piano", upright(m + 12, C.d(b, s, .9), v * .8, s + j, .11, .35), C.t(b, s) + .004 * j)
        for s in (4, 12): B.add("i_snap", st(snap(1., s), .3), C.t(b, s)); B.add("i_snap", st(S.drum("clap_1", .9, idx=s), -.35), C.t(b, s) + .006, .6)
        for s in range(16):
            v = (.5, 0, .9, .55)[s % 4]
            if v: B.add("i_ride", st(ride(v, s), .4), C.t(b, s)); B.add("i_ride", st(ghost(v * .5, s), -.4), C.t(b, s))
        for s in (0, 8): B.add("i_drum", bdrum(1., s, 0, .4), C.t(b, s))
    for i, e in enumerate(line(C, -1, "12 1 G4 .7 | 13 1 B4 .75 | 14 1 D5 .8 | 15 1 F5 .9")): B.add("i_run", upright(e["m"], e["d"], e["v"], i, .12, .4), e["t"])
    press(lambda y, t, g: B.add("i_roll", y, t, g), C.t(-1, 12), C.t(0), .25, 1., 8)


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-14.2), "bass": dict(l=-13.8, hp=30, mono=1, dip=(.90, .03, .06), eq=(("peak", 210, .8, 1.),)), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-21.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-29, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "ride": dict(l=-31, hp=2500, eq=(("highshelf", 9000, .7, -3.),)), "snare": dict(l=-27, hp=200, room=-12), "block": dict(l=-32, hp=500, room=-12), "rope": dict(l=-26, hp=180, room=-12),
    "lead": dict(l=-11.2, soft=10, hp=240, eq=(("peak", 480, .8, -1.5), ("peak", 1500, .8, 1.5), ("peak", 3200, .7, -2.), ("highshelf", 6500, .7, -3.)), dip=(.10, .02, .06), hall=-18, room=-14, echo=-22), "weight": dict(l=-21, hp=180, dip=(.3, .02, .08)), "alto": dict(l=-18.5, hp=400, room=-13, hall=-16),
    "brass": dict(l=-18.5, hp=70, room=-12, hall=-18, dip=(.3, .02, .08)), "piano": dict(l=-21.5, hp=220, eq=(("peak", 700, .8, -1.5),), room=-14, dip=(.25, .02, .08)), "stab": dict(l=-25, hp=350, dip=(.4, .03, .1), hall=-14),
    "i_piano": dict(l=-18, hp=140, lp=7500, room=-10, hall=-16), "i_trumpet": dict(l=-19.5, hp=260, lp=3800, room=-10, hall=-13), "i_bass": dict(l=-18.5, hp=45, room=-16), "i_brass": dict(l=-26, hp=80, room=-10), "i_snap": dict(l=-27, hp=400, room=-8), "i_ride": dict(l=-30, hp=1500, room=-14), "i_drum": dict(l=-26, hp=40, room=-12), "i_run": dict(l=-26, hp=250, room=-10), "i_roll": dict(l=-28, hp=150, room=-10)}
