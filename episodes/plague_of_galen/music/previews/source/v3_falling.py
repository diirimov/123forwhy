"""V3 ROME IS FALLING: 132 BPM, C minor, lightly swung. A Roman lute jumps from the same low G every bar, one step higher each time (sixth, seventh, octave, ninth), and tumbles down again in short-long pairs; horns, bass and bassoon answer from below. A real jazz bass, off-beat strums, hand clappers and wood."""
from gal import *
NAME, BPM = "GALEN_V3_ROME_IS_FALLING", 132
C = Clock(BPM, 9, 13, .54)
LUFS, MUSIC, CARVE = -10.8, -16.4, (10., 15., 15.)
LEAD = {0: "0 1 G4 .85 | 1 2 D#5 1. | 3 1 D5 .8 | 4 2 C5 .95 | 6 1 D5 .8 | 7 3 B4 1.",
        1: "0 1 G4 .85 | 1 2 F5 1. | 3 1 D#5 .8 | 4 2 D5 .95 | 6 1 D#5 .8 | 7 3 C5 1.",
        2: "0 1 G4 .85 | 1 2 G5 1. | 3 1 F5 .8 | 4 2 D#5 .95 | 6 1 F5 .8 | 7 2 D5 .95 | 9 1 D#5 .8 | 10 2 C5 .95 | 12 1 D5 .8 | 13 3 B4 1.",
        3: "0 1 G4 .85 | 1 2 G#5 1. | 3 1 G5 .8 | 4 2 F5 .95 | 6 1 G5 .8 | 7 2 C5 .95 | 9 1 D5 .8 | 10 2 B4 .95 | 12 2 C5 1.",
        6: "0 1 G4 .85 | 1 2 G5 1. | 3 1 F5 .8 | 4 2 D#5 .95 | 6 1 F5 .8 | 7 2 D5 .95 | 9 1 G4 .85 | 10 2 G#5 1. | 12 1 G5 .8 | 13 3 F5 .95",
        7: "0 1 G4 .85 | 1 2 A#5 1. | 3 1 G#5 .8 | 4 2 G5 .95 | 6 1 G#5 .8 | 7 2 F5 .95 | 9 1 G5 .8 | 10 2 D#5 .95 | 12 1 D5 .85 | 13 1 D#5 .85 | 14 1 F5 .9 | 15 1 F#5 .95",
        8: "0 2 G5 1. | 2 1 C5 .75 | 3 2 G5 .95 | 5 1 C5 .75 | 6 2 G#5 1. | 8 1 C5 .75 | 9 2 G5 .95 | 11 1 C5 .75 | 12 2 F5 .95 | 14 2 D5 .9",
        9: "0 2 G#5 1. | 2 1 C5 .75 | 3 2 G#5 .95 | 5 1 C5 .75 | 6 2 A#5 1. | 8 1 C5 .75 | 9 2 G#5 .95 | 11 1 C5 .75 | 12 2 G5 .95 | 14 2 F5 .9",
        10: "0 2 G5 1. | 2 1 D#5 .75 | 3 2 G5 .95 | 5 1 D#5 .75 | 6 2 A#5 1. | 8 1 F5 .75 | 9 2 G#5 .95 | 11 1 F5 .75 | 12 2 G#5 .95 | 14 2 F5 .9",
        11: "0 3 G5 1. | 3 3 D5 .95 | 6 3 B4 1."}
FORM = [0, 1, 2, 3, 0, 1, 6, 7, 8, 9, 10, 11, 0]
# bass roots per quarter note and the chord of the strums
HARM = {0: "C2 C2 G1 G1", 1: "G1 G1 C2 C2", 2: "D#2 D#2 F2 G1", 3: "F1 C2 G1 C2", 6: "D#2 D#2 F1 F1", 7: "D#2 F1 D#2 G1", 8: "C2 F1 G1 G1", 9: "G#1 G#1 F1 F1", 10: "D#2 D#2 F1 F1", 11: "G1 G1 G1 G1"}
CH = {"C2": "G4 C5 D#5", "G1": "F4 G4 B4", "D#2": "G4 A#4 D#5", "F2": "F4 G#4 C5", "F1": "F4 G#4 C5", "G#1": "D#4 G#4 C5"}
ANS = {0: ((10, 1.6, "G2", .95), (12, .8, "B2", .85), (13, 2.2, "D3", 1.)), 1: ((10, 1.6, "G2*", .95), (12, .8, "C3", .85), (13, 2.2, "D#3", 1.)), 3: ((14, .8, "G2*", .9), (15, .8, "G2*", 1.)), 7: ((14, .8, "G2", .85), (15, .8, "G2", .95)), 11: ((10, 1.6, "G2", .95), (12, .8, "B2", .85), (13, .8, "D3", .9), (14, 1.6, "F3", 1.))}
FIFTH = {"G2": "D3 G3", "G2*": "C3 G3", "B2": "F3 B3", "D3": "G3 D4", "C3": "G3 C4", "D#3": "G3 D#4", "F3": "B3 F4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(52., 88, 300, .023, .006, .070, .075, .34, 1.7, .30, .35, "g3")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = [nn(x) for x in HARM[f].split()]; an = ANS.get(f, ()); free = lambda s: not any(a[0] <= s < a[0] + 2. for a in an)
        # the bass walks behind the lute and joins the horns for the answer
        for s, l, o, v in ((2, 1.5, 0, 1.), (5, .8, 12, .8), (6, 1.4, 0, .95), (7, .8, 7, .75), (9, .8, 12, .75), (10, 1.5, 0, 1.), (13, .8, 12, .8), (14, 1.4, 0, .95), (15, .8, 7, .75)):
            if free(s) and not (b % 2 and s in (7, 9)): B.add("bass", finger(H[s // 4] + o, C.d(b, s, l) * .88, v=v, i=b + s), C.t(b, s))
        for s, l, x_, v in an: x = x_.strip("*"); m = nn(x) - 12; B.add("bass", finger(m if m >= 31 else m + 12, C.d(b, s, l) * .9, v=v, i=b + s), C.t(b, s)); B.add("horn", cornu([nn(x)] + ns(FIFTH[x_]), C.d(b, s, min(l + .3, 2.)), v, b + s), C.t(b, s)); B.add("reed", st(S.play("bsn_st", nn(x) + 12, .18, 1., b + s, .06, tilt=False), .35) * v, C.t(b, s)); b >= 4 and B.add("pizz", st(S.play("vn_pz", nn(x) + 24, .2, 1., s, .1, tilt=False), -.3) * v, C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.5), C.t(b, s))
        for s in range(16):
            v = (.45, .25, 0., .35)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), .25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.8, s + b, True), -.2), C.t(b, s))
            B.add("shaker", st(shaker((.5, .35, .8, .45)[s % 4], s + b), -.5), C.t(b, s) - .004)
        for s, v in grid("..5..6.7..5..67." if b % 2 == 0 else "..5..6.7..6.67.7"): B.add("cong", st(conga(v, s + b, "o" if s % 8 in (6, 7) else "m" if v < .6 else "l"), (.3, -.1)[s % 2]), C.t(b, s))
        for s, v in grid("7..6..7...6.6..." if b % 4 != 3 else "7..6..7...6.67.8"): B.add("wood", st(scabellum(v, s + b, 1), -.4), C.t(b, s))
        for s, v in grid(".5..6..5..5..6.5"): B.add("wood", st(log(v, s + b, (0, 5, 3)[s % 3]), .55), C.t(b, s))
        for s, v in grid("....6.45....6.45" if b % 2 == 0 else "....6.45..456.78"): B.add("krot", st(krotala(v, s + b), .5), C.t(b, s))
        if b >= 4:
            for s, v in grid("..7...7...7...7."): B.add("riq", st(riq(v, s + b), -.5), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", pandura(e["m"], e["d"], e["v"], b * 2 + i, e["frm"], e["to"], .25 if "~" in e["fl"] else 0.), e["t"])
            if b >= 4: B.add("pizz", mixin((st(S.play("vn_pz", e["m"], max(e["d"], .2), 1., i, .1, tilt=False), .5), 1., 0), (st(S.play("va_pz", e["m"] - 12, max(e["d"], .2), 1., i, .1, tilt=False), -.5), .9, 60)) * e["v"], e["t"])
        for s, v in grid("..7...7...7...7." if b % 2 == 0 else "..7..47...7..47."): B.add("chop", chop(ns(CH[HARM[f].split()[s // 4]]), v, s + b), C.t(b, s))
        for s, v in grid("..6...6...6...6."): B.add("stab", stab(ns(CH[HARM[f].split()[s // 4]]), .09, v, 2400., .06, 380.), C.t(b, s))
        if b % 8 == 0: B.add("cym", crash(.8), C.t(b, 0))
        if b % 4 == 0: B.add("cym", st(cymbala(.7, b, 2), -.3), C.t(b, 0))
    opening(B); return B


def opening(B):
    """the lute has the leap of the hook from the first frame; clappers and wood, a bass that steps under it, short strums"""
    T = {-3: "12 1 G4 .9 | 13 3 D#5 1. ~", -2: "0 1 D5 .8 | 1 3 C5 .95 | 4 1 D5 .8 | 5 5 B4 .95 ~ | 10 1 D5 .8 | 11 1 B4 .75 | 12 1 G4 .85 | 13 3 F5 1. ~", -1: "0 1 D#5 .8 | 1 3 D5 .95 | 4 1 D#5 .8 | 5 3 C5 .95 | 8 2 D#5 .75 | 10 2 F5 .75 | 12 3 G5 .75 | 15 1 G5 .6"}
    for j, x in enumerate("C3 G3 C4 D#4 G4".split()): B.add("i_lute", st(S.play("cg", nn(x), 1.4, 1., j, .3, tilt=False), -.4 + .2 * j), .002 + .012 * j, .5)
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lute", pandura(e["m"], e["d"], e["v"], i + b, vib=.25 if "~" in e["fl"] else 0., ring=.5), max(e["t"], .001))
        o = 12 if b == -3 else 0; q = {-3: "C2 C2 C2 C2", -2: "C2 C2 G1 G1", -1: "G1 C2 F1 G1"}[b].split()
        for s in range(o, 16, 2): B.add("i_bass", finger(nn(q[s // 4]), C.d(b, s, 1.85), v=.45 + .08 * (s % 4 == 2) + (.006 * s if b == -1 else 0), i=s), max(C.t(b, s), .001))
        for s in range(o + 2, 16, 4): B.add("i_chop", chop(ns(CH[q[s // 4]]), .8, s), C.t(b, s))
        for s, v in grid({-3: "............6.45", -2: "6..5..6...5.6.45", -1: "6..5..6...5.6.56"}[b]): B.add("i_wood", st(krotala(v, s), .5), max(C.t(b, s), .001)); B.add("i_wood", st(scabellum(v, s, 1), -.45), max(C.t(b, s), .001))
        for s in range(o, 16): B.add("i_wood", st(shaker((.5, .25, .7, .3)[s % 4], s), -.4), max(C.t(b, s) - .004, 0), .6)
        for s, v in grid({-3: "............8..5", -2: "8..5..7.8..5..7.", -1: "8..5..7.8..5.6.7"}[b]): B.add("i_drum", st(tympanum(v, s, 0, "d" if v > .7 else "k"), (-.2, .25)[s % 2]), max(C.t(b, s), .001))
        for s in (0, 4, 8, 12):
            if s >= o: B.add("i_kick", lp(kick(52., 60, 120, .02, .005, .05, .06, .25, 1.3, .05, .1, "ik"), 420), max(C.t(b, s), .001))


SPEC = {"_": dict(t60=1.1),
    "kick": dict(l=-13.5), "bass": dict(l=-13.0, hp=30, mono=1, dip=(.92, .035, .07), eq=(("peak", 220, .8, 1.), ("peak", 800, .8, 1.5))),
    "clap": dict(l=-20.0, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-29, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "riq": dict(l=-34, hp=2500), "cong": dict(l=-24.0, hp=90, room=-13), "wood": dict(l=-26.5, hp=250, room=-12), "krot": dict(l=-29.5, hp=700, room=-12), "cym": dict(l=-34, hp=700, hall=-14),
    "lead": dict(l=-10.6, soft=10, hp=240, eq=(("peak", 400, .8, -1.5), ("peak", 1300, .8, 1.), ("peak", 3600, .8, -2.), ("highshelf", 6500, .7, -3.)), dip=(.12, .02, .06), hall=-18, room=-15, echo=-21), "pizz": dict(l=-21.5, hp=200, room=-13, hall=-15), "reed": dict(l=-23, hp=120, room=-13),
    "chop": dict(l=-24.0, hp=300, wide=2., room=-13, dip=(.25, .02, .08)), "stab": dict(l=-28.0, hp=300, wide=2., room=-14, dip=(.45, .03, .10)), "horn": dict(l=-18.5, soft=9, hp=100, eq=(("peak", 420, .9, -1.5), ("peak", 1500, .8, 2.)), hall=-13, room=-13),
    "i_lute": dict(l=-15.5, hp=140, eq=(("peak", 400, .8, -2.), ("highshelf", 5000, .7, 2.)), hall=-14, echo=-18), "i_bass": dict(l=-19.5, hp=30, mono=1, eq=(("peak", 160, .8, 2.),)), "i_chop": dict(l=-25, hp=300, room=-12), "i_wood": dict(l=-26.5, hp=400, room=-12), "i_drum": dict(l=-21.5, hp=50, hall=-15), "i_kick": dict(l=-21, hp=30, mono=1)}
