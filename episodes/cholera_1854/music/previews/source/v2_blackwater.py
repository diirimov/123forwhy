"""V2 BLACK WATER: 136 BPM, F sharp minor. A figure of plucked strings in 3-3-3-2-3-2: root, fifth, and then three notes that circle the fifth a semitone above and below, like water around a drain.
The bass rolls in sixteenths but leans on 3, 6, 11 and 14, against the kick; every second bar the figure hangs on the tritone and only the next bar lets it go."""
from ch import *
NAME, BPM = "CHOLERA_V2_BLACK_WATER", 136
C = Clock(BPM, 9, 14, .515); GAP = .030
LUFS = -10.6
LEAD = {0: "0 3 F#4 .9 | 3 3 C#5 1. | 6 3 D5 1. | 9 2 C5 .9 | 11 4 C#5 1.",
        1: "0 3 F#4 .9 | 3 3 C#5 1. | 6 3 F#5 1. | 9 2 E5 .9 | 11 3 D5 .95 | 14 2 C5 1.",
        2: "0 3 F#4 .9 | 3 3 D5 1. | 6 3 E5 1. | 9 2 C#5 .9 | 11 4 D5 1.",
        3: "0 3 G4 .9 | 3 3 D5 1. | 6 3 G5 1. | 9 2 F5 .9 | 11 3 D5 .95 | 14 2 C#5 1.",
        # the variation: the same whirl from other roots, a sixteenth more in every turn
        4: "0 3 B4 .9 | 3 3 F#5 1. | 6 3 G5 1. | 9 2 F5 .9 | 11 2 F#5 1. | 13 1 A5 .8 | 14 2 F#5 .95",
        5: "0 3 A4 .9 | 3 3 E5 1. | 6 3 F#5 1. | 9 2 D#5 .9 | 11 2 E5 1. | 13 1 A5 .8 | 14 2 E5 .95",
        6: "0 3 G4 .9 | 3 3 D5 1. | 6 3 E5 1. | 9 2 C#5 .9 | 11 2 D5 1. | 13 1 G5 .8 | 14 2 A5 1.",
        7: "0 3 G#5 1. | 3 3 F5 .95 | 6 3 D5 1. | 9 2 C#5 .9 | 11 3 B4 .95 | 14 2 C#5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
HARM = {0: "F#1 F#1", 1: "F#1 C2", 2: "D2 D2", 3: "G1 C#2", 4: "B1 B1", 5: "A1 A1", 6: "G1 G1", 7: "C#2 C#2"}
CHORD = {"C2": "E3 G3 C4", "F#1": "F#3 A3 C#4", "D2": "F#3 A3 D4", "G1": "G3 B3 D4", "C#2": "F3 G#3 B3", "B1": "F#3 B3 D4", "A1": "E3 A3 C#4"}
AIR = {0: "0 16 C#6", 1: "0 11 A5 | 11 5 C6", 2: "0 16 D6", 3: "0 8 B5 | 8 8 G#5", 4: "0 16 D6", 5: "0 16 C#6", 6: "0 11 B5 | 11 5 D6", 7: "0 8 B5 | 8 8 F5"}
TUNE = ("lead", "lead_o")
KICKS = sorted([C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)] )


def play():
    B = Bus(C.n); k = kick(46.5, 105, 350, .023, .0055, .092, .082, .46, 2.0, .34, .25, "c2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = HARM[f].split(); a, c = nn(r[0]), nn(r[1]); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); two = b >= 2; three = b >= 4
        for s, l, o, v in ((1, .8, 0, .45), (2, .9, 0, .7), (3, 1., 0, 1.), (5, .8, 0, .5), (6, 1.8, 12, 1.), (9, .8, 0, .5), (10, .9, 0, .75), (11, .95, 12, .95), (13, .8, 0, .55), (14, 1.8, 0, 1.)):
            m = (a if s < 8 else c) + o; to = nx if s == 14 and nx != m else (m + 12 if s == 14 and b % 2 else None) if o == 0 else m - 12 if s == 6 else None; B.add("bass", roller(m, C.d(b, s, l) * .9, to, None, v, 210., 1500., .040, .34, 2.1, .85), C.t(b, s))
        g = np.full(int((C.t(b, 16) - C.t(b, 0) + .01) * SR), float(hz(a + 12))); h = int((C.t(b, 8) - C.t(b, 0)) * SR); g[h:] = hz(c + 12); q = sum(osc_saw(g * 2 ** (x / 1200), p) for x, p in ((-14, 0.), (13, .4))); B.add("growl", ends(ladder(q * .4, 330 + 260 * np.sin(np.pi * np.linspace(0, 4, len(q))) ** 2, .2, 1.5), .003, .008), C.t(b, 0))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.9), C.t(b, s))
        if b % 2: B.add("clap", clap(b, .55, snare=.4), C.t(b, 15))                                              # the clap that comes too early
        for s, v in grid("..3..52..3.4..5." if b % 2 == 0 else "..3..52..3.4.35."): B.add("rim", st(kit("cross", v, s + b, 2), .3), C.t(b, s))
        for s in range(16):
            v = (.6, .3, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, tone=.94), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.95, s + b, True, .94), .2), C.t(b, s))
            if two: B.add("shaker", st(shaker((.5, .35, .8, .5)[s % 4], s + b), -.5), C.t(b, s) - .005)
        for s, v in grid("...5..7..4.6..75"): B.add("conga", st(kit("conga" if v > .6 else "conga_m", v, s + b, -1 if s < 8 else 1), .35), C.t(b, s))
        for s, v in grid("..5....6..5...6." if b % 2 == 0 else "..5....6..5.67.8"): B.add("conga", st(kit("tumba", v, s + b, -2), -.3), C.t(b, s))
        if two:
            for s, v in grid("6..46..5.46..6.4"): B.add("dar", st(kit("dar_t" if s % 3 else "dar_k", v, s + b, 1), (-.65, .65)[s % 2]), C.t(b, s))
        for s, m, v in (((7, "C#6", .9), (13, "F#6", .55)) if b % 2 == 0 else ((5, "D6", .7),)): B.add("drops", st(drop(nn(m) + (0 if "F#1" in r[0] else 0), v, s + b), (.6, -.6)[(s + b) % 2]), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", darkpluck(e["m"], e["d"] * .85, e["v"], b * 2 + i), e["t"]); B.add("lead_o", harp(e["m"] + 12, e["v"], b + i, .3), e["t"] + .002)
            if three: B.add("lead_v", violins(e["m"] + 12 if e["m"] < 76 else e["m"], e["d"] * .8, e["v"], b + i, solo=.7), e["t"] - .006)
        x = [nn(z) for z in CHORD[r[0]].split()]; y = [nn(z) for z in CHORD[r[1]].split()]
        for s, v in ((3, .8), (6, .9)) if three else (): B.add("stab", low_strings(x, v, s + b), C.t(b, s) - .008)
        for s, v in ((11, 1.), (14, .8)) if (three or b % 2) else (): B.add("stab", low_strings(y, v, s + b), C.t(b, s) - .008)
        if two:
            for i, (y_, t) in enumerate(bowed("vn_su", line(C, b, AIR[f]), b, vib=.08)): B.add("air", st(y_, -.55), t)
            for i, (y_, t) in enumerate(bowed("vn_su", line(C, b, AIR[f]), b + 1, vib=.1)): B.add("air", st(y_, .55), t + .012)
    B.add("impact", boom(46.2, 1.0), C.t(0)); B.add("impact", crash(.45, 1), C.t(0)); opening(B); return B


def opening(B):
    """a well at night: the figure already turns, plucked in the dark; a slow bass heart, drops"""
    X = lambda beat: max(C.t(0, (beat - 9) * 4), .001); T = lambda b, s: max(C.t(b, s), .001)
    L = {-3: "12 2 C#5 .8 | 14 2 C5 .9", -2: "0 3 F#4 1. | 3 3 C#5 1. | 6 3 D5 1. | 9 2 C5 .9 | 11 3 C#5 1. | 14 2 A4 .8", -1: "0 3 F#4 1. | 3 3 C#5 1. | 6 3 F#5 1. | 9 2 E5 .9 | 11 1 D5 1. | 12 2 C5 1. | 14 1 D5 .9 | 15 1 F5 1."}
    for b, tx in L.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", darkpluck(e["m"], e["d"], e["v"], i, wide=.8), max(e["t"], .001)); B.add("i_harp", harp(e["m"] + 12, e["v"] * .8, i, .7), max(e["t"], .001) + .003); B.add("i_harp", harp(e["m"] - 12, e["v"] * .6, i, .7), max(e["t"], .001) + .003)
    for t0, d, m in ((0, 1., "C#2"), (1, 4., "F#1"), (5, 2.75, "D2"), (7.75, 1.2, "C#2")): B.add("i_bass", roller(nn(m), d * C.beat * .97, v=.5, fc=260, env=500, dec=.3, res=.2, g=1.6), X(t0))
    for t0 in range(9): B.add("i_pulse", kit("tang_t", .8 if t0 % 2 else .55, t0, -5, 0, .12), X(t0))
    for s, v in grid("3636" + "4.363.5.4.363.55" + "4.363.5.5.565677"): B.add("i_perc", st(kit("conga_m", v, s, 0), (-.4, .4)[s % 2]), max(C.t(-3, 12 + s), .001)); B.add("i_perc", st(shaker(v, s), .4), max(C.t(-3, 12 + s), .001))
    for t0, m, v in ((.5, "F#6", .8), (2.75, "C#6", 1.), (4.25, "D6", .7), (6.5, "C#6", .9)): B.add("i_drops", st(drop(nn(m), v, int(4 * t0)), (-.6, .6)[int(4 * t0) % 2]), X(t0))
    for x, m, p in (("vn_su", "C#5", -.5), ("va_su", "A4", .5), ("vc_su", "F#3", 0.)): e = dict(t=X(1), d=6.7 * C.beat, m=nn(m), v=1., fl=""); [B.add("i_pad", st(y[: int(2.9 * SR)] if False else y, p), t) for y, t in bowed(x, [dict(e, d=3.2 * C.beat), dict(e, t=X(4.2), d=3.2 * C.beat, m=nn({"C#5": "D5", "A4": "A4", "F#3": "F#3"}[m])), dict(e, t=X(7.4), d=1.5 * C.beat, m=nn({"C#5": "F5", "A4": "B4", "F#3": "C#4"}[m]))], 1, vib=.05)]
    for i in range(4): B.add("i_fill", st(kit("tumba", .5 + .16 * i, i, i - 1), -.2 + .15 * i), X(8 + i / 4)); B.add("i_fill", st(kit("sn", .3 + .16 * i, i, 0, 150, .08), .1), X(8 + i / 4), .7)


SPEC = {"_": dict(t60=1.4),
    "kick": dict(l=-13.8), "bass": dict(l=-12.9, hp=30, mono=1, dip=(.93, .055, .055), eq=(("peak", 180, .8, 1.5), ("peak", 420, .8, -4.), ("peak", 900, .8, 1.5))), "growl": dict(l=-28, hp=110, wide=3., dip=(.85, .04, .10)), "impact": dict(l=-23, hp=32),
    "clap": dict(l=-19.6, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "rim": dict(l=-28.5, hp=250, room=-13), "hats": dict(l=-28, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "conga": dict(l=-24.5, hp=110, room=-14), "dar": dict(l=-31, hp=300, room=-13), "drops": dict(l=-31, hp=600, hall=-9, echo=-9),
    "lead": dict(l=-11.2, soft=10, hp=240, eq=(("peak", 420, .8, -5.5), ("peak", 1500, .8, 2.), ("peak", 3200, .8, 1.), ("highshelf", 7000, .7, -3.)), dip=(.12, .02, .06), hall=-17, room=-16, echo=-19), "lead_o": dict(l=-17.0, hp=500, eq=(("highshelf", 4500, .7, -3.),), hall=-14, echo=-17), "lead_v": dict(l=-19.5, hp=500, hall=-13, eq=(("highshelf", 6000, .7, -3.),)),
    "stab": dict(l=-24, hp=260, room=-13, hall=-18), "air": dict(l=-28, hp=600, hall=-8, dip=(.35, .03, .15)),
    "i_lead": dict(l=-15.5, hp=200, hall=-12, echo=-15), "i_harp": dict(l=-20, hp=140, hall=-10), "i_bass": dict(l=-19.5, hp=32, mono=1), "i_pulse": dict(l=-23, hp=45, room=-12), "i_perc": dict(l=-27, hp=300, room=-12), "i_drops": dict(l=-28, hp=600, hall=-7, echo=-9), "i_pad": dict(l=-23, hp=150, hall=-8, wide=2.), "i_fill": dict(l=-26, hp=100, room=-12)}
