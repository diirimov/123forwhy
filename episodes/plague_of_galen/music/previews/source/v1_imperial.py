"""V1 IMPERIAL GROOVE: 134 BPM, D dorian with a dark B flat, swung. A lyre gallops (long, short-long) up the chord to a peak off the beat, falls back a fifth, dips to the raised sixth and hangs; the figure then changes chord under the same rhythm. The cornu cuts in on the end of the phrase."""
from gal import *
NAME, BPM = "GALEN_V1_IMPERIAL_GROOVE", 134
C = Clock(BPM, 9, 13, .575)
LUFS, CARVE = -10.8, (9., 12., 12.)
LEAD = {0: "0 3 D5 | 3 1 D5 .8 | 4 2 F5 .95 | 6 2 A5 1. | 8 2 D5 .95 | 10 1 B4 .85 | 11 3 D5 1. | 14 2 A4 .9",
        1: "0 3 C5 | 3 1 C5 .8 | 4 2 E5 .95 | 6 2 G5 1. | 8 2 C5 .95 | 10 1 A4 .85 | 11 3 C5 1. | 14 2 G4 .9",
        2: "0 3 D5 | 3 1 D5 .8 | 4 2 F5 .95 | 6 2 A5 1. | 8 2 G5 .95 | 10 1 F5 .85 | 11 3 G5 1. | 14 2 B5 1. <A5",
        3: "0 3 A5 | 3 1 G5 .8 | 4 2 F5 .95 | 6 1 E5 .9 | 7 4 D5 1. ~",
        5: "0 3 D5 | 3 1 D5 .8 | 4 2 F5 .95 | 6 2 G5 1. | 8 2 D5 .95 | 10 1 A#4 .9 | 11 3 D5 1. | 14 2 F5 .95",
        6: "0 3 E5 | 3 1 E5 .8 | 4 2 G5 .95 | 6 2 A5 1. | 8 2 E5 .95 | 10 1 C5 .85 | 11 3 E5 1. | 14 2 G5 .95",
        7: "0 2 A5 | 2 1 A5 .8 | 3 1 A5 .9 | 4 2 G5 .95 | 6 1 F5 .85 | 7 1 E5 .9 | 8 3 C#5 1. | 11 1 E5 .85 | 12 2 G5 .95 | 14 2 C#5 .9",
        # the second eight bars: lyre and horns together in 3+3+2, a quick tail, rising through the chords
        8: "0 3 D5 1. | 3 3 F5 .95 | 6 2 A5 1. | 8 1 G5 .85 | 9 1 A5 .85 | 10 2 F5 .95 | 12 2 G5 .95 | 14 2 D5 .9",
        9: "0 3 E5 1. | 3 3 G5 .95 | 6 2 A5 1. | 8 1 G5 .85 | 9 1 A5 .85 | 10 2 E5 .95 | 12 2 G5 .95 | 14 2 F5 .9",
        10: "0 3 F5 1. | 3 3 A#5 .95 | 6 2 G5 1. | 8 1 F5 .85 | 9 1 G5 .85 | 10 2 D5 .95 | 12 2 G5 .95 | 14 2 B5 1.",
        11: "0 3 A5 1. | 3 3 E5 .95 | 6 2 C#5 .95 | 8 3 E5 1. ~"}
FORM = [0, 1, 2, 3, 0, 5, 6, 7, 8, 9, 10, 11, 0]                       # thirteen bars are played; the preview is cut in the ninth
HARM = {0: "D2 D2", 1: "C2 C2", 2: "D2 G1", 3: "F1 D2", 5: "A#1 A#1", 6: "C2 C2", 7: "A1 A1", 8: "D2 D2", 9: "C2 C2", 10: "A#1 G1", 11: "A1 A1"}
CH = {"D2": "D4 F4 A4", "C2": "C4 E4 G4", "G1": "D4 G4 B4", "F1": "C4 F4 A4", "A#1": "D4 F4 A#4", "A1": "C#4 E4 A4"}
HORN = {1: ((12, 1., "C3 G3 C4"), (14, .9, "C3 G3 C4")), 3: ((11, .95, "A2 E3 A3"), (12, .8, "A2 E3 A3"), (14, 1., "C3 G3 C4")), 5: ((12, 1., "A#2 F3 A#3"), (14, .9, "A#2 F3 A#3")), 6: ((13, .8, "C3 G3 C4"), (14, 1., "C3 G3 C4")), 7: ((8, .9, "A2 E3 A3"), (11, .9, "A2 E3 A3"), (14, 1., "A2 E3 A3")),
        8: ((0, 1., "D3 A3 D4"), (3, .8, "D3 A3 D4"), (6, .9, "F3 C4 F4")), 9: ((0, 1., "C3 G3 C4"), (3, .8, "C3 G3 C4"), (6, .9, "E3 G3 E4")), 10: ((0, 1., "A#2 F3 A#3"), (3, .8, "A#2 F3 A#3"), (6, .9, "G2 D3 G3")), 11: ((11, .95, "A2 E3 A3"), (12, .8, "A2 E3 A3"), (14, 1., "A2 E3 A3"))}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(49., 92, 320, .022, .0055, .072, .080, .36, 1.8, .34, .25, "g1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r1, r2 = HARM[f].split(); a, c = nn(r1), nn(r2); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); up = b >= 4
        # the bass: every gap between the kicks, an octave that jumps out on the swung sixteenth
        P = [(2, 1.0, a, 1.), (3, .8, a + 12, .8), (6, 1.8, a, 1.), (10, 1.0, c, 1.), (11, .9, c + 12, .85), (14, 1.0, c, 1.), (15, .8, nx + (12 if nx < c else 0) if nx != c else c + 7, .8)] if b % 2 == 0 else [(2, 1.8, a, 1.), (5, .8, a + 12, .8), (6, 1.4, a, .95), (7, .8, a + 7, .75), (10, 1.8, c, 1.), (13, .8, c + 12, .85), (14, 1., c + 7, .9), (15, .8, nx + (12 if nx < 33 else 0), .85)]
        for s, l, m, v in P: B.add("bass", elastic(m, C.d(b, s, l) * .88, v=v, idx=2.7, tau=.075), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), C.t(b, s))
        for s in range(16):
            v = (.50, .30, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.85, s + b, True), .2), C.t(b, s))
            B.add("shaker", st(shaker((.45, .35, .8, .5)[s % 4], s + b), .5), C.t(b, s) - .004)
            if up: B.add("riq", st(riq((.35, .25, .95, .45)[s % 4], s + b), -.45), C.t(b, s))
        for s, v in grid("7..4..7..47...5." if b % 4 != 3 else "7..4..7..4.67.89"): B.add("drum", st(tympanum(v, s + b, -1 if s % 8 == 0 else 0, "d" if v > .5 else "k"), (-.2, .25)[s % 2]), C.t(b, s))
        for s, v in grid(".4..64.5.4..64.5"): B.add("drum", st(tympanum(v, s + b, 0, "k"), .4), C.t(b, s))
        for s, v in grid("......5.....5.67" if b % 2 else ".....5......5..5"): B.add("krot", st(krotala(v, s + b, (0, 2)[s % 2]), .5), C.t(b, s))
        for s, v in grid("...6..5....6..5."): B.add("wood", st(scabellum(v, s + b), -.55), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", lyre(e["m"], e["d"], e["v"], b * 2 + i, e["frm"], e["to"], .28 if "~" in e["fl"] else 0.), e["t"])
            if 4 <= b: B.add("low", st(S.play("cg", e["m"] - 12, max(e["d"], .2), 1., i, .1, tilt=False), .2) * e["v"], e["t"])
        for s, v in grid("..5..5....5..6.."):                                                        # muted lyre strings between the notes of the tune
            for j, x in enumerate(CH[(r1, r2)[s // 8]].split()[1:]): B.add("mute", st(lyre_mute(nn(x) + (12 if nn(x) < 64 else 0), v, s + j + b), (-.65, .65)[(s + j) % 2]), C.t(b, s) + .005 * j)
        for s, v in grid("..7...7...7...7." if b % 2 == 0 else "..7...7...7..56."): B.add("stab", stab(ns(CH[(r1, r2)[s // 8]]), .10, v, 2600., .07, 420.), C.t(b, s))
        for s, v, x in HORN.get(f, ()): B.add("horn", cornu(ns(x), C.d(b, s, 1.8), v, b + s), C.t(b, s))
        if b % 4 == 0: B.add("cym", st(cymbala(.8, b), .3), C.t(b, 0))
        if b % 8 == 0: B.add("cym", crash(.8), C.t(b, 0))
    B.add("horn", cornu(ns("D3 A3 D4"), C.d(0, 0, 2.2), 1., 3), C.t(0)); opening(B); return B


def opening(B):
    """a beat of lyre alone, then two bars under the narrator: the gallop of the hook already there, frame drum with the fingers, the bass pulsing on one note, then climbing"""
    T = {-3: "12 2 D5 1. | 14 1 A4 .8 | 15 1 C5 .85", -2: "0 3 D5 1. | 3 1 D5 .8 | 4 4 F5 1. ~ | 8 2 E5 .85 | 10 1 D5 .8 | 11 5 A4 .95 ~", -1: "0 3 C5 1. | 3 1 C5 .8 | 4 4 E5 1. ~ | 8 2 D5 .9 | 10 1 E5 .85 | 11 1 F5 .9 | 12 2 G5 .95 | 14 2 A5 1."}
    for j, x in enumerate("D3 A3 D4 F4 A4".split()): B.add("i_lyre", st(S.play("cg" if nn(x) < 64 else "lyre", nn(x), 1.5, 1., j, .3, tilt=False), -.4 + .2 * j), .002 + .013 * j, .5)
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lyre", lyre(e["m"], e["d"], e["v"], i + b, e["frm"], None, .3 if "~" in e["fl"] else 0., ring=.55, body=.6), max(e["t"], .001))
    for b in (-3, -2, -1):
        for s in range(12 if b == -3 else 0, 16):
            if s % 2 == 0 or b == -1: B.add("i_perc", st(shaker((.6, .3, .8, .4)[s % 4], s), .45), max(C.t(b, s) - .004, 0))
        for s, v in grid({-3: "............8..5", -2: "8..5..7..5.67..5", -1: "8..5..7..5.6.556"}[b]): B.add("i_drum", st(tympanum(v, s, -1 if s % 8 == 0 else 1, "d" if v > .7 else "k"), (-.2, .25)[s % 2]), max(C.t(b, s), .001))
        for s, v in grid({-3: "............6.5.", -2: "....6.5.....6.56", -1: "....6.5...5.6.5."}[b]): B.add("i_perc", st(krotala(v, s, 1), -.5), C.t(b, s), .7)
        for s in range(12 if b == -3 else 0, 16, 2):
            m = nn("D2") if b < -1 else nn(("C2", "C2", "C2", "C2", "G1", "A1", "B1", "C#2")[s // 2]); B.add("i_bass", elastic(m, C.d(b, s, 1.5), v=.45 + .05 * (s % 4 == 2) + .012 * (s if b == -1 else 0), idx=1.7, tau=.12, floor=.8, g=1.6), max(C.t(b, s), .001))
        for s in (0, 4, 8, 12):
            if b > -3 or s == 12: B.add("i_kick", lp(kick(49., 60, 120, .02, .005, .05, .06, .25, 1.3, .05, .1, "ik"), 420), max(C.t(b, s), .001))
        if b == -1:
            for s, v, x in ((8, .7, "A2 E3 A3"),): B.add("i_horn", cornu(ns(x), C.d(b, s, 1.2), v, s, 3000.), C.t(b, s))
    rake(lambda y, t, g: B.add("i_lyre", y, t, g * .45), ns("A4 C5 D5 E5 G5 A5 B5"), C.t(-1, 14.6), C.t(0) - .012)


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.5), "bass": dict(l=-12.6, hp=30, mono=1, dip=(.92, .035, .07), eq=(("peak", 200, .8, 1.5), ("highshelf", 1000, .7, -2.))),
    "clap": dict(l=-20.0, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "riq": dict(l=-33, hp=2500), "drum": dict(l=-22.5, hp=80, room=-13), "krot": dict(l=-31, hp=700, room=-12), "wood": dict(l=-31, hp=350, room=-13), "cym": dict(l=-33, hp=700, hall=-14),
    "lead": dict(l=-10.6, soft=10, hp=260, eq=(("peak", 450, .8, -1.5), ("peak", 1200, .8, 1.5), ("peak", 3400, .8, -2.), ("highshelf", 6500, .7, -3.)), dip=(.12, .02, .06), hall=-17, room=-17, echo=-21), "low": dict(l=-22.0, hp=180, eq=(("highshelf", 3000, .7, -3.),), dip=(.3, .03, .08)),
    "mute": dict(l=-26.5, hp=350, room=-13, dip=(.2, .02, .08)), "stab": dict(l=-26.0, hp=280, wide=2., room=-14, dip=(.45, .03, .10)), "horn": dict(l=-19.0, soft=9, hp=110, eq=(("peak", 420, .9, -1.5), ("peak", 1500, .8, 2.)), hall=-12, room=-14),
    "i_lyre": dict(l=-15.5, hp=150, eq=(("peak", 420, .8, -2.), ("highshelf", 5000, .7, 3.)), hall=-13, echo=-18), "i_drum": dict(l=-20.5, hp=50, hall=-14), "i_perc": dict(l=-28, hp=600, room=-12), "i_bass": dict(l=-19.5, hp=30, mono=1, eq=(("peak", 160, .8, 2.),)), "i_kick": dict(l=-21, hp=30, mono=1), "i_horn": dict(l=-27, hp=110, hall=-10)}
