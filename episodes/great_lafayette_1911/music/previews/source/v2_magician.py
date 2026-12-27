"""V2 THE MAGICIAN'S DANCE: 132 BPM, G minor, swung sixteenths (electro-swing). Call and answer: an old upright piano asks (a quick step up the chord, a wink a tone above, a long look), a trumpet replies, then a saxophone ('ba-da-DAH, dap').
The question is asked three times and each time its top note has slipped down a semitone (D, D flat, C) while the band behind it changes: nobody saw the hand move. Then the brass asks and the piano answers. An elastic bass with a real double bass inside walks between the kicks."""
from laf import *
NAME, BPM = "LAFAYETTE_V2_MAGICIANS_DANCE", 132
C = Clock(BPM, 9, 12, .61)
LUFS = -10.8
CALL = {0: "0 1 G4 | 1 2 Bb4 .85 | 3 2 D5 1. | 5 1 E5 .8 | 6 3 D5 1. ~", 1: "0 1 G4 | 1 2 Bb4 .85 | 3 2 Db5 1. | 5 1 Eb5 .8 | 6 3 Db5 1. ~", 2: "0 1 F#4 | 1 2 A4 .85 | 3 2 C5 1. | 5 1 D5 .8 | 6 3 C5 1. ~ | 10 1 Eb5 .9 | 11 2 D5 1. | 13 1 C5 .8 | 14 2 A4 .9",
        3: "0 1 D5 1. | 1 2 Bb4 .85 | 3 3 G4 1. | 13 1 D4 .8 | 14 1 G4 .85 | 15 1 Bb4 .9",
        4: "9 1 G5 .8 | 10 1 Eb5 .8 | 11 2 A5 1. | 13 1 G5 .8 | 14 2 Eb5 .9", 5: "9 1 G5 .8 | 10 1 D5 .8 | 11 2 Bb5 1. | 13 1 A5 .8 | 14 2 G5 .9", 6: "9 1 G5 .8 | 10 1 Eb5 .8 | 11 2 Bb5 1. | 13 1 Ab5 .8 | 14 2 G5 .9", 7: "0 1.4 F#5 1. | 3 1.4 F#5 1. | 6 1.4 A5 1. | 8 1 C6 .9 | 10 1 Bb5 .85 | 11 2 A5 1. | 13 1 F#5 .8 | 14 2 D5 .9"}
REPLY = {0: "9 1 D5 .8 | 10 1 E5 .85 | 11 2.6 G5 1. <F#5 ~ | 14 1.6 E5 .95", 1: "9 1 Db5 .8 | 10 1 Eb5 .85 | 11 2.6 G5 1. <F#5 ~ | 14 1.6 Eb5 .95", 2: "10 1 Eb5 .9 | 11 2 D5 1. | 13 1 C5 .8 | 14 2 A4 .9", 3: "5 1 D5 .8 | 6 1 E5 .85 | 7 3.6 G5 1. <F#5 ~ | 11 1.4 Bb5 1. f | 13 1 G5 .85",
         4: "0 1 C5 | 1 2 Eb5 .85 | 3 2 G5 1. <F#5 | 5 1 A5 .8 | 6 3 G5 1. ~", 5: "0 1 Bb4 | 1 2 D5 .85 | 3 2 G5 1. <F#5 | 5 1 A5 .8 | 6 3 G5 1. ~", 6: "0 1 Bb4 | 1 2 Db5 .85 | 3 2 G5 1. <F#5 | 5 1 Ab5 .8 | 6 3 G5 1. ~", 7: "0 1.4 C5 1. | 3 1.4 C5 1. | 6 1.4 Eb5 1. | 8 1 F#5 .9 | 10 1 G5 .85 | 11 2 F#5 1. <F5 | 14 1.6 D5 1. f"}
WHO = {0: ("tpt",), 1: ("sax",), 2: ("tpt", "sax"), 3: ("tpt",), 4: ("tpt", "sax"), 5: ("tpt", "sax"), 6: ("tpt", "sax"), 7: ("tpt", "sax")}                                       # who answers
SHELL = {"Gm": "G3 Bb3 E4", "Eb7": "G3 Db4 F4", "D7": "F#3 C4 Eb4", "Cm": "A3 Eb4 G4", "GmB": "Bb3 D4 G4", "D79": "F#3 C4 F4"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
CH = dict(Gm="Bb3 D4 E4", Eb7="G3 Bb3 Db4", D7="F#3 C4 Eb4", Cm="G3 A3 Eb4", GmB="Bb3 D4 G4", D79="F#3 C4 F4")
HARM = {0: "Gm Gm", 1: "Eb7 Eb7", 2: "D7 D7", 3: "Gm Gm", 4: "Cm Cm", 5: "GmB GmB", 6: "Eb7 Eb7", 7: "D79 D79"}
BASS = {0: "2 1.7 G1 1. | 5 .9 G2 .75 | 6 1.7 D2 .95 | 10 .8 D2 .7 | 11 .9 F2 .85 | 13 2.7 E2 1. >Eb2", 1: "2 1.7 Eb2 1. | 5 .9 Bb1 .8 | 6 1.7 Eb2 .95 | 10 .8 Bb1 .7 | 11 .9 Db2 .85 | 13 2.7 Eb2 1. >D2",
        2: "2 1.7 D2 1. | 5 .9 A1 .8 | 6 1.7 D2 .95 | 10 .8 D2 .7 | 11 .9 A1 .85 | 13 2.7 F#1 1. >G1", 3: "2 1.7 G1 1. | 5 .9 Bb1 .8 | 6 1.7 D2 .95 | 10 .9 G2 .95 | 11 .9 F2 .85 | 13 2.7 Bb1 1. >C2",
        4: "2 1.7 C2 1. | 5 .9 G1 .8 | 6 1.7 C2 .95 | 10 .8 C2 .7 | 11 .9 Eb2 .85 | 13 2.7 C2 1. >Bb1", 5: "2 1.7 Bb1 1. | 5 .9 D2 .8 | 6 1.7 Bb1 .95 | 10 .8 Bb1 .7 | 11 .9 G1 .9 | 13 2.7 D2 1. >Eb2",
        6: "2 1.7 Eb2 1. | 5 .9 Bb1 .8 | 6 1.7 Eb2 .95 | 10 .8 Bb1 .7 | 11 .9 Db2 .85 | 13 2.7 Eb2 1. >D2", 7: "2 .9 D2 .85 | 3 1.8 D2 1. | 6 1.7 D2 1. | 10 .9 C2 .9 | 11 1.6 A1 1. | 13 2.7 F#1 1. >G1"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def ask(B, bus, e, i, g=1.):
    y, o = piano(e["m"] - 12, e["d"] * .95, e["v"], i, 1., .18, e["m"] - 13 if "~" in e["fl"] else None); B.add(bus, y, e["t"] + o, g)


def play():
    B = Bus(C.n); k = kick(49., 95, 320, .026, .006, .080, .076, .40, 1.8, .30, .25, "l2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); swap = f in (4, 5, 6)
        for i, e in enumerate(line(C, b, BASS[f])): B.add("bass", elastic(e["m"], e["d"] * .92, e["to"], None, e["v"], idx=2.1, tau=.085, floor=.45, sub=1.15), e["t"]); B.add("wood", st(stand(e["m"], e["d"] * .9, e["v"], i + b)), e["t"] - .004)
        q = line(C, b, CALL[f])
        for i, e in enumerate(q): ask(B, "lead" if not swap else "answer", e, i + b * 2)
        q = line(C, b, REPLY[f])
        for w in WHO[f]: B.add("horn", st(horn(q, w, b), -.28 if w == "tpt" else .28), q[0]["t"] - .008, 1. if w == "tpt" else .95)
        if swap: [B.add("saw", saws(e["m"], e["d"] * .8, e["v"], e["frm"], 480, 2600, .10, .25), e["t"]) for e in q]
        elif f != 7: [B.add("saw", saws(e["m"], e["d"] * .8, e["v"], None, 480, 2400, .08, .25), e["t"]) for e in line(C, b, CALL[f]) if e["s"] < 9]
        for s, v in grid({0: "......7.......8.", 1: "......7.......8.", 2: "......7...8...8.", 3: "..8...7.......8.", 7: "8..8..8...8..8.."}.get(f, "..7....8..7...8.")): B.add("shell", shells(ns(SHELL[H[s // 8]]), .09, v, s + b), C.t(b, s) - .008)
        for s, v in grid("..8...7...8...7." if f != 7 else "................"):
            for j, x in enumerate(ns(CH[H[s // 8]])): y, o = piano(x, .08, v, s + j, 0., .07); B.add("comp", y, C.t(b, s) + o + .004 * j)
        A = ns(CH[H[0]]); L_ = [A[0] + 12, A[1] + 12, A[2] + 12, A[1] + 12]
        for s, v in grid("7..5.56...5.7.5." if not swap else "7.57.57.7.57.576"): x = L_[(s * 3 // 2 + b) % 4]; B.add("pizz", st(pizz(x, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s) - .006)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, .95, .9, .6, .5, .9), C.t(b, s))
        if f == 3: B.add("snap", clap(9, 1., .0, .0, 0., 1.), C.t(b, 14), .8)
        for s in range(16):
            v = (.6, .22, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1. if s % 8 == 6 else .8, s + b, s % 8 == 6), .2), C.t(b, s))
            B.add("shaker", st(shaker((.45, .3, .85, .55)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid("8...7..58...7..5"): B.add("ride", st(rms1(hp(S.drum("ride", .8, idx=s, length=.22), 3000), .04) * v, .45), C.t(b, s))
        for s, v in grid({3: "..3..4.3..3.5678", 7: "3..5..3..5..6789"}.get(f, "..3..4.5..3..4.6")): B.add("ghost", st(hp(S.drum("sn_g" if v < .62 else "sn", v, idx=s + b), 180) * v, (-.2, .2)[s % 2]), C.t(b, s))
        if f >= 4:
            for s, v in grid("7..5..7.7..5..79"): B.add("tom", st(S.drum("tom_l" if s % 8 == 0 else "tom_h", .9, pitch=(0, 2, -1)[s % 3], idx=s, length=.24) * v, (-.3, .3)[s % 2]), C.t(b, s))
        if b % 4 == 0: B.add("cym", cym(1., b), C.t(b, 0))
    B.add("impact", boom(49, .9), C.t(0)); B.add("impact", st(big(1., 0, 0, .8)), C.t(0))
    opening(B); return B


def opening(B):
    """under the narrator: the piano has already asked, a saxophone answers, fingers snap, the double bass walks. 'Twice' falls on a hit of the band, and he snaps his fingers"""
    T = {-3: "12 1 D4 .8 | 13 1 F#4 .85 | 14 1 A4 .9 | 15 1 C5 .95", -2: CALL[0], -1: CALL[2].split(" | 10 ")[0] + " | 12 1.3 D5 1."}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): ask(B, "i_lead", e, i)
    q = line(C, -2, REPLY[0]); B.add("i_horn", st(horn(q, "sax", 1), .2), q[0]["t"] - .008)
    for s in (12,): B.add("i_brass", shells(ns("F#3 C4 F4"), .10, 1., s), C.t(-1, s) - .008); B.add("i_brass", st(big(.6, s, 2, .3)), C.t(-1, s))
    W = {-3: "12 3 D2", -2: "0 3.4 G1 | 4 3.4 Bb1 | 8 3.4 D2 | 12 1.8 F2 | 14 1.8 E2", -1: "0 3.4 D2 | 4 3.4 C2 | 8 3.4 A1 | 12 1.6 F#1"}
    for b, tx in W.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_wood", st(stand(e["m"], e["d"], 1., i)), max(e["t"], 0)); B.add("i_bass", elastic(e["m"], min(e["d"], .30), v=.55, idx=1.4, tau=.3, floor=.7, g=1.6), e["t"])
        for s in range(16):
            if b == -3 and s < 12: continue
            t = C.t(b, s); ch = {-3: "D7", -2: "Gm", -1: "D7"}[b]
            if s % 4 == 2 and not (b == -1 and s > 11):
                for j, x in enumerate(ns(CH[ch])): y, o = piano(x, .08, .8, s + j, 0., .07); B.add("i_comp", y, max(t + o + .004 * j, 0))
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .25, .15, 0., 1.), t)
            if s % 4 in (0, 2, 3): B.add("i_hat", st(hat((.6, 0, .85, .5)[s % 4], s), .3), t)
            if s % 4 == 0: B.add("i_kick", st(far(kick(49., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 160)), t)
    B.add("i_snap", clap(9, 1., .0, .0, 0., 1.), C.t(-1, 14), 1.6)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_hat", st(hp(S.drum("sn", .5 + .12 * i, idx=i), 180), .1), C.t(-1, s), .5 + .1 * i)
    B.add("i_cym", cym(1., 3, 0, .7), .002)


SPEC = {"_": dict(t60=1.1),
    "kick": dict(l=-13.2), "bass": dict(l=-13.6, hp=30, mono=1, dip=(.90, .03, .05), eq=(("peak", 210, .8, 1.), ("highshelf", 1000, .7, -2.))), "wood": dict(l=-21.5, hp=70, dip=(.8, .02, .05), eq=(("peak", 900, .8, 3.),)), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-21.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "snap": dict(l=-30, hp=500, room=-12), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "ride": dict(l=-34, hp=3000), "ghost": dict(l=-28, hp=180, room=-13), "tom": dict(l=-25, hp=70, room=-12), "cym": dict(l=-31, hp=500, hall=-14),
    "lead": dict(l=-13.0, soft=10, hp=240, eq=(("peak", 380, .8, -2.), ("peak", 1500, .8, 2.5), ("peak", 3400, .8, -1.5), ("highshelf", 7000, .7, -2.)), dip=(.12, .02, .06), hall=-20, room=-13, echo=-22), "answer": dict(l=-15.0, soft=10, hp=260, eq=(("peak", 380, .8, -2.), ("peak", 1500, .8, 2.)), hall=-18, room=-13, echo=-20),
    "horn": dict(l=-14.2, soft=10, hp=170, eq=(("peak", 700, .8, -1.), ("peak", 3000, .8, -2.)), hall=-16, room=-14, echo=-24), "shell": dict(l=-23, hp=130, room=-13, dip=(.3, .02, .06)), "saw": dict(l=-22, hp=300, lp=6000, wide=2., dip=(.3, .02, .08)),
    "comp": dict(l=-23, hp=200, dip=(.4, .02, .06), room=-14), "pizz": dict(l=-24, hp=260, hall=-14, room=-14),
    "i_lead": dict(l=-15.8, hp=170, eq=(("peak", 400, .8, -2.), ("peak", 1800, .8, 2.), ("highshelf", 5000, .7, 3.)), hall=-14), "i_horn": dict(l=-19, hp=170, hall=-13), "i_brass": dict(l=-26, hp=60, hall=-13), "i_wood": dict(l=-19.5, hp=50, hall=-18), "i_bass": dict(l=-21, hp=32, mono=1), "i_comp": dict(l=-24, hp=200, hall=-14), "i_snap": dict(l=-26, hp=400, hall=-13), "i_hat": dict(l=-31, hp=2500), "i_kick": dict(l=-20, hp=30, mono=1), "i_cym": dict(l=-31, hp=500, hall=-14)}
