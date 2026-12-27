"""V2 THE BLACK FEVER: 136 BPM, straight, on F sharp, in the chromatic scale of ancient Greece (F# G G# B, C# D D# F#: two semitones, then a leap). The double pipe creeps down through it and springs back; under it a bass that never stops rolling."""
from gal import *
NAME, BPM = "GALEN_V2_THE_BLACK_FEVER", 136
C = Clock(BPM, 10, 13, .5)
LUFS, CEIL, MUSIC, CARVE = -10.8, -3.0, -16.4, (10., 15., 15.)
SC = sorted({12 * o + p for o in range(3, 9) for p in (6, 7, 8, 11, 1, 2, 3)})
def nb(m, n): i = min(range(len(SC)), key=lambda q: abs(SC[q] - m)); return SC[i + n]
LEAD = {0: "0 3 F#5 1. m | 3 1 D#5 .85 | 4 2 D5 .95 | 6 3 C#5 1. | 9 1 C#5 .8 | 10 1 D5 .85 | 11 1 D#5 .9 | 12 3 F#5 1. t",
        1: "0 2 B4 .95 m | 2 1 C#5 .85 | 3 1 B4 .85 | 4 2 G#4 .95 | 6 1 G4 .9 | 7 4 F#4 1. | 14 1 B4 .85 | 15 1 C#5 .9",
        2: "0 3 F#5 1. m | 3 1 D#5 .85 | 4 2 D5 .95 | 6 3 C#5 1. | 9 1 D5 .8 | 10 1 D#5 .85 | 11 1 F#5 .95 | 12 1 G5 1. | 13 1 F#5 .85 | 14 2 D#5 .95",
        3: "0 2 D5 .95 m | 2 1 C#5 .85 | 3 3 B4 1. | 6 2 G#4 .95 | 8 2 F#4 .85 | 10 2 G#4 .9 | 12 1 C#5 .9 | 13 1 D5 .95 | 14 1 D#5 .95 | 15 1 F#5 1.",
        # the hook in the mirror: up instead of down
        4: "0 3 C#5 1. m | 3 1 D5 .85 | 4 2 D#5 .95 | 6 3 F#5 1. | 9 1 F#5 .8 | 10 1 D#5 .85 | 11 1 D5 .9 | 12 3 C#5 1. t",
        5: "0 1 F#5 1. | 1 1 G5 .85 | 2 1 F#5 .9 | 3 1 D#5 .85 | 4 2 D5 .95 | 6 1 D#5 .85 | 7 1 D5 .85 | 8 3 C#5 1. t | 11 1 B4 .85 | 12 2 C#5 .95 g | 14 2 D5 .95 g",
        6: "0 3 B5 1. m | 3 1 G#5 .85 | 4 2 G5 .95 | 6 3 F#5 1. | 9 1 F#5 .8 | 10 1 G5 .85 | 11 1 G#5 .9 | 12 3 B5 1. t",
        7: "0 1 B5 1. | 1 1 G#5 .85 | 2 1 G5 .9 | 3 3 F#5 1. m | 6 1 F#5 .85 | 7 1 D#5 .85 | 8 1 D5 .9 | 9 3 C#5 1. m | 12 1 D5 .9 | 13 1 D#5 .9 | 14 1 F#5 .95 | 15 1 G5 .95",
        8: "0 2 F#5 1. g | 2 1 F#5 .8 | 3 2 G5 1. | 5 1 F#5 .85 | 6 2 D#5 .95 | 8 2 F#5 1. g | 10 1 F#5 .8 | 11 2 D#5 .95 | 13 1 D5 .85 | 14 2 C#5 .95",
        9: "0 2 B5 1. g | 2 1 B5 .8 | 3 2 C#6 1. | 5 1 B5 .85 | 6 2 G#5 .95 | 8 2 B5 1. g | 10 1 B5 .8 | 11 2 G#5 .95 | 13 1 G5 .85 | 14 2 F#5 .95",
        10: "0 2 F#5 1. g | 2 1 F#5 .8 | 3 2 G5 1. | 5 1 F#5 .85 | 6 2 D#5 .95 | 8 2 F#5 1. g | 10 1 G5 .85 | 11 2 G#5 .95 | 13 1 B5 .95 | 14 2 G#5 .95",
        11: "0 1 G5 .95 | 1 1 F#5 .85 | 2 1 D#5 .85 | 3 3 D5 1. m | 6 1 D#5 .85 | 7 1 D5 .85 | 8 1 C#5 .9 | 9 3 B4 1. | 12 1 C#5 .9 | 13 1 D5 .9 | 14 1 D#5 .95 | 15 1 F#5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]
ROOT = {6: "B1", 7: "B1", 9: "B1"}
# where the kick leaves the straight line: it stumbles in threes at the end of every fourth bar and drops one beat in the sixth
KP = {3: (0, 4, 8, 11, 14), 5: (0, 4, 8, 14), 7: (0, 3, 6, 9, 12), 11: (0, 4, 8, 11, 14)}
KICKS = [C.t(b, s) for b in range(C.bars) for s in KP.get(FORM[b], (0, 4, 8, 12))]


def play():
    B = Bus(C.n); k = kick(51., 105, 380, .018, .005, .050, .055, .28, 2.1, .40, .22, "g2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = nn(ROOT.get(f, "F#1")); kk = KP.get(f, (0, 4, 8, 12))
        # the rolling bass: sixteenths in every place the kick leaves free, the semitone above as a thorn
        for s in range(16):
            if s in kk: continue
            m = r; g = s % 4; v = (.8, .78, 1., .88)[g]
            if s in (7, 11): m = r + 12
            if b % 2 and s in (13, 14): m = r + 1
            if b % 4 == 2 and s == 10: m = r + 9 - 12 * (r > 32)
            B.add("bass", roller(m, C.d(b, s, .84), v=v, fc=210. + 20 * (b % 4), env=1500. + 500 * (s % 8 == 6), dec=.034 + .012 * (s % 8 == 6)), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=1.), C.t(b, s))
        if b % 4 == 3: [B.add("clap", clap(b + s, v), C.t(b, s)) for s, v in ((14, .5), (15, .7))]
        for s in range(16):
            v = (.42, .55, 0., .62)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, tone=1.12), -.3 + .5 * (s % 4 == 3)), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.9, s + b, True, 1.12), .15), C.t(b, s))
        for s, v in grid(("...7..5.7..5..7.", "..67..5.7..5.677", "...7..5.7..5..7.", ".6.7.67.7..7..7.")[b % 4]): B.add("darb", st(darbuka(v, s + b, "d" if s in (0, 3, 8, 11) else "t", 1), (-.35, .3)[s % 2]), C.t(b, s))
        for s, v in grid((".5..45.5.4..4.54", ".5..45.5.4.545..")[b % 2]): B.add("darb", st(darbuka(v, s + b + 3, "k", 2), .5), C.t(b, s))
        for s, v in grid("..6...6...6...6."): B.add("riq", st(riq(v, s + b), -.5), C.t(b, s))
        if f == 1:                                                                                 # the pipe breathes, the hands answer
            for s, v, q in ((11, .9, "d"), (12, .6, "k"), (13, .95, "t"), (14, .7, "k"), (15, .9, "t")): B.add("solo", st(darbuka(v, s, q, 0), (-.5, .5)[s % 2]), C.t(b, s))
        q = ornament(line(C, b, LEAD[f]), nb); cut = [j for j in range(1, len(q)) if q[j]["t"] - q[j - 1]["t"] - q[j - 1]["d"] > .05]
        for a, z in zip([0] + cut, cut + [len(q)]): B.add("lead", aulos(q[a:z], b), q[a]["t"])
        if b >= 4:                                                                                      # second time: a plucked shadow makes the edges of the notes hard
            for i, e in enumerate(line(C, b, LEAD[f])): B.add("edge", pandura(e["m"], min(e["d"], .2), e["v"], i + b, ring=.14), e["t"])
        for s, v in grid("..7..7....7..7.." if b % 2 == 0 else "..7..7...7..7.7."): B.add("stab", stab([r + 24, r + 31, r + 36] if s % 8 != 5 else [r + 25, r + 32, r + 37], .07, v, 3200., .05, 380.), C.t(b, s))
        for s, v, x in {1: ((11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 3: ((8, .9, "F#2 C#3 F#3"), (11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 7: tuple((s, .9, "B2 F#3 B3") for s in (0, 3, 6, 9)) + ((12, 1., "C#3 G#3 C#4"),), 9: ((13, .9, "B2 F#3 B3"), (14, 1., "B2 F#3 B3"))}.get(f, ()): B.add("horn", cornu(ns(x), C.d(b, s, 1.6), v, b + s, 2600., 1.8), C.t(b, s))
        if b % 8 == 0: B.add("cym", crash(.9), C.t(b, 0))
    for b in range(C.bars): B.add("drone", drone(nn(ROOT.get(FORM[b], "F#1")) + 24, C.d(b, 0, 16), b), C.t(b))
    opening(B); return B


def drone(m, d, i=0): y = S.play("bsn", m - 12, d + .02, 1., i, .06, [(0, 0), (d, 0)], start=.25, att=.05, tilt=False); z = S.play("ob_s", m, d + .02, 1., i, .06, start=.25, att=.05, tilt=False); return mixin((st(drive(unit(y), 1.8, .2), -.55), .7, 0), (st(z / (np.abs(z).max() + 1e-9) * .5, .55), .6, 0))


def opening(B):
    """the pipe calls before the narrator begins, then creeps from semitone to semitone behind him; hand drum, clock of the hats, bass on one note that starts to roll"""
    T = {-3: "8 3 F#5 1. m | 11 1 D#5 .85 | 12 2 D5 .95 | 14 2 C#5 .95", -2: "0 6 C#5 1. t | 6 1 B4 .8 | 7 1 G#4 .8 | 8 6 F#4 .95 | 14 1 G4 .8 | 15 1 G#4 .85", -1: "0 3 B4 1. m | 3 1 G#4 .85 | 4 2 G4 .9 | 6 3 F#4 .95 | 9 1 G4 .8 | 10 1 G#4 .85 | 11 1 B4 .9 | 12 1 C#5 .95 | 13 1 D5 1. | 14 1 D#5 1. | 15 1 F#5 1."}
    for b, tx in T.items():
        q = ornament(line(C, b, tx), nb); cut = [j for j in range(1, len(q)) if q[j]["t"] - q[j - 1]["t"] - q[j - 1]["d"] > .05]
        for a, z in zip([0] + cut, cut + [len(q)]): B.add("i_call" if b == -3 else "i_pipe", aulos(q[a:z], b + 9, bite=.6), max(q[a]["t"], .001))
        for i, e in enumerate(line(C, b, tx)): B.add("i_edge", pandura(e["m"], min(e["d"], .25), e["v"], i, ring=.2), max(e["t"], .001))
        for s in range(8 if b == -3 else 0, 16):
            B.add("i_hats", st(hat((.5, .2, .8, .35)[s % 4], s, tone=1.12), -.3 + .5 * (s % 4 == 3)), max(C.t(b, s), .001))
            v = .40 + (.02 * s if b == -1 else 0)
            if s % 2 == 0 or b == -1: B.add("i_bass", roller(nn("F#1") + (1 if b == -1 and s >= 12 and s % 2 else 0), C.d(b, s, 1.5 if b < -1 else .8), v=v, fc=150. + (12 * s if b == -1 else 0), env=350. + (50 * s if b == -1 else 0), dec=.06), max(C.t(b, s), .001))
        for s, v in grid({-3: "........8..6..7.", -2: "8..6..7..6.6..7.", -1: "8..6..7.66.6.7.7"}[b]): B.add("i_drum", st(darbuka(v, s, "d" if s in (0, 3, 8) else "t"), (-.3, .3)[s % 2]), max(C.t(b, s), .001))
        for s in (0, 4, 8, 12):
            if b > -3 or s >= 8: B.add("i_kick", lp(kick(51., 60, 120, .02, .005, .045, .05, .22, 1.3, .05, .1, "ik"), 420), max(C.t(b, s), .001))
    B.add("i_drone", drone(nn("F#3"), C.drop - .02, 0), .001)


SPEC = {"_": dict(t60=1.5),
    "kick": dict(l=-13.5), "bass": dict(l=-12.8, hp=32, mono=1, dip=(.95, .035, .05), eq=(("peak", 200, .8, 1.5), ("peak", 1100, .7, -3.), ("highshelf", 3000, .7, -4.))),
    "clap": dict(l=-20.0, soft=12, hp=180, eq=(("highshelf", 6500, .7, -2.),), room=-15), "hats": dict(l=-27.5, hp=5500, eq=(("highshelf", 11000, .7, -3.),)), "riq": dict(l=-33, hp=2500), "darb": dict(l=-24.0, hp=110, room=-13), "solo": dict(l=-25.0, hp=140, room=-11, hall=-14), "cym": dict(l=-33, hp=700, hall=-14),
    "lead": dict(l=-11.2, soft=10, hp=300, eq=(("peak", 650, .8, 1.5), ("peak", 1900, .8, -4.), ("peak", 3400, .8, -2.), ("highshelf", 6000, .7, -3.)), dip=(.15, .02, .06), hall=-15, echo=-18), "edge": dict(l=-19.5, hp=350, room=-15, eq=(("highshelf", 6000, .7, -3.),)),
    "stab": dict(l=-27.0, hp=250, wide=2.5, room=-14, dip=(.5, .03, .08)), "horn": dict(l=-20.5, soft=9, hp=80, hall=-13, room=-14), "drone": dict(l=-30, hp=150, lp=2600, hall=-12, dip=(.5, .03, .14)),
    "i_call": dict(l=-21.5, hp=250, eq=(("peak", 650, .8, 1.5), ("peak", 2000, .8, -3.)), hall=-11, echo=-17), "i_pipe": dict(l=-20.0, hp=250, eq=(("peak", 650, .8, 1.5), ("peak", 2000, .8, -4.)), hall=-10, echo=-17), "i_edge": dict(l=-24.5, hp=300, hall=-12), "i_drum": dict(l=-21.0, hp=80, hall=-14), "i_hats": dict(l=-31, hp=5500), "i_bass": dict(l=-19.5, hp=32, mono=1), "i_kick": dict(l=-21, hp=30, mono=1), "i_drone": dict(l=-28, hp=150, lp=2600, hall=-10)}
