"""V1 THE CORNFIELD DANCE: 132 BPM, swung, G minor of the mountains (B flat, F natural, a D flat that does not belong). The banjo says five notes, B flat - G - F - G - D, in the
rhythm 3+3+2+2, and the whole village answers with its boots. The phrase climbs a third, stumbles over the D flat and comes home. Sixteenths roll between all of it."""
from pellagra import *

NAME, BPM, NAR = "PELLAGRA_V1_CORNFIELDS", 132, "v1"
C = Clock(BPM, 8, 12, .565)
LUFS = -11.0
A1 = "0 3 Bb4 1.08 h | 3 3 G4 .95 | 6 2 F4 .9 | 8 2 G4 1. | 10 2 D4 .95"
A2 = "0 3 Bb4 1.08 h | 3 3 G4 .95 | 6 2 F4 .9 | 8 2 G4 1. | 10 2 Bb4 1. | 12 2 C5 1.05 | 14 2 Bb4 .9"
A3 = "0 3 D5 1.08 h | 3 3 Bb4 .95 | 6 2 G4 .9 | 8 2 Bb4 1. | 10 2 F4 .95"
A4 = "0 2 C5 1.05 | 2 1 Db5 1.05 <C5 | 3 2 C5 .95 | 5 1 Bb4 .9 | 6 2 G4 .95 | 8 2 F4 .9 | 10 4 G4 1.08"
FORM = [(A1, "Gm"), (A2, "GmF"), (A3, "Bb"), (A4, "FGm")] * 3
FID = {2: "10 1 F5 .75 | 11 1 G5 .85 | 12 1 Bb5 .95 g | 13 3 Db6 1. >C6 ~", 3: "11 1 D5 .8 | 12 1 F5 .9 | 13 1 G5 .95 | 14 1 Bb5 1. g | 15 1 A5 .85",
       4: "10 1 D5 .75 | 11 1 F5 .85 | 12 1.5 G5 1. g | 14 1 F5 .85 | 15 1 D5 .8", 6: "10 1 F5 .75 | 11 1 G5 .85 | 12 1 Bb5 .95 g | 13 3 Db6 1. >C6 ~", 7: "11 1 G5 .85 | 12 1 Bb5 .95 | 13 1 A5 .9 | 14 1 G5 1. g | 15 1 F5 .85",
       8: "10 1 D5 .75 | 11 1 F5 .85 | 12 1.5 G5 1. g | 14 1 F5 .85 | 15 1 D5 .8", 10: "10 1 F5 .75 | 11 1 G5 .85 | 12 1 Bb5 .95 g | 13 3 Db6 1. >C6 ~", 11: "11 1 D5 .8 | 12 1 F5 .9 | 13 1 G5 .95 | 14 1 Bb5 1. g | 15 1 A5 .85"}
SAW = dict(Gm=("G4 D5",) * 2, GmF=("G4 D5", "F4 C5"), Bb=("F4 D5",) * 2, FGm=("F4 C5", "G4 D5"))          # the shuffle of the fiddle: long, short-short, on two strings
ROLL = dict(Gm="G4 D4 Bb4 G4 D5 Bb4 G4", GmF="G4 D4 Bb4 D5 F4 C5 A4 C4", Bb="F4 D4 Bb4 F4 D5 Bb4 F4", FGm="F4 C4 A4 C5 G4 Bb4 D5 G4")
CH = dict(Gm=("G3 D4 G4 Bb4",) * 2, GmF=("G3 D4 G4 Bb4", "F3 C4 F4 A4"), Bb=("Bb3 D4 F4 Bb4",) * 2, FGm=("F3 C4 F4 A4", "G3 D4 G4 Bb4"))
BASS = dict(Gm="2 1.5 G1 1. | 5 .8 G1 .7 | 6 1.6 G1 .95 | 9 .8 D2 .7 | 10 1.5 G1 1. | 13 .8 D2 .8 | 14 1.7 F1 .95 >G1",
            GmF="2 1.5 G1 1. | 5 .8 G1 .7 | 6 1.6 G1 .95 | 9 .8 F1 .7 | 10 1.5 F1 1. | 13 .8 F2 .7 | 14 1.7 G1 .95 >Bb1",
            Bb="2 1.5 Bb1 1. | 5 .8 Bb1 .7 | 6 1.6 Bb1 .95 | 9 .8 F2 .7 | 10 1.5 Bb1 1. | 13 .8 Ab1 .8 | 14 1.7 G1 .95 >F1",
            FGm="2 1.5 F1 1. | 5 .8 C2 .7 | 6 1.6 F1 .95 | 9 .8 F#1 .8 | 10 1.5 G1 1. | 13 .8 D2 .8 | 14 1.7 F1 .95 >G1")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(lead=[], fiddle=[], bass=[], claps=[], stomps=[])


def make():
    B = Bus(C.n); S.reset(); LAST.clear()
    for k in LOG: LOG[k] = []
    k = kick(49., 105, 330, .023, .0055, .070, .068, .36, 1.8, .34, .30, "p1")
    for t in KICKS: B.add("kick", k, t)
    for b, (tx, ch) in enumerate(FORM):
        hot = b >= 4; L = line(C, b, tx); taken = {int(e["s"]) for e in L}
        for j, e in enumerate(L):
            bjo(B, "banjo", e, j + b * 9); LOG["lead"].append((e["t"], e["m"], e["d"]))
            B.add("body", hp(play("ag", e["m"] - 12, min(e["d"], .30), j + b, .08), 120), e["t"], e["v"], .1)                       # the archtop walks an octave below the tune
            if hot: fiddle(B, "fiddle", e, j + b, .62, 12, -.35)
        roll(B, "roll", C, b, taken, ROLL[ch], 3)
        if b in FID:
            for j, e in enumerate(line(C, b, FID[b])): fiddle(B, "answer", e, j + b * 3, 1., 0, .30); bjo(B, "answer", e, j + b * 3 + 40, .7, -12, -.05, .2); LOG["fiddle"].append((e["t"], e["m"], e["d"]))
        for s, v in grid("9.679.679.679.67"):
            for j, m in enumerate(ns(SAW[ch][s >= 8])): B.add("saw", play("vsolo_sp", m, .20 if s % 4 == 0 else .10, s + b + j, .05, att=.004, start=0.), C.t(b, s) - .004 + late("saw", 16 * b + s, 2.), v * .7, .35 + .1 * j)
        for e in line(C, b, BASS[ch]): B.add("bass", elastic(e["m"], e["d"] * .93, e["to"], None, e["v"], idx=2.6, g=1.8, sub=1.0), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        for s, v in grid("..9..579..9..579" if hot else "..9...8...9...87"): strum(B, "guitar", C.t(b, s), CH[ch][s >= 8], v, s + 16 * b, up=s % 4 == 3)
        # boots: the heavy step on every beat, and the village's own answer in the hole the tune leaves
        for s in (0, 8): boots(B, "stomp", C.t(b, s), .85, b * 5 + s, 5)
        ans = {0: ((12, 1.15), (13, .8), (14, 1.25)), 2: ((12, 1.15), (14, 1.25)), 3: ((15, .8),), 1: ((15, .7),)}[b % 4]
        for s, v in ans: boots(B, "answer_s", C.t(b, s), v, 40 + b * 7 + s, 9, .011, 1.2); LOG["stomps"].append(C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 8, 1. if s == 4 or b % 4 != 0 else .8, 7), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        if b % 4 in (0, 2): B.add("clap", clap(b + 14, .9, 6), C.t(b, 14)); LOG["claps"].append(C.t(b, 14))
        if hot: B.add("clap", clap(b + 7, .5, 4), C.t(b, 7)); LOG["claps"].append(C.t(b, 7))
        # wood
        drums(B, "wood", C, b, "..5..7.4..5..7.6", "wood", -.5, -2, 1, None, 300); drums(B, "wood", C, b, "4..64.6.4..64.65" if hot else "4..6..6.4..6..6.", "log_h", .5, 2, 5, .16, 140)
        drums(B, "box", C, b, "7..5.4.67..5.46." if hot else "7..5..5.7..5..5.", "gbox", .15, -3, 2, .2, 70)
        for s in range(16):
            B.add("shaker", st(shaker((.5, .4, .95, .55)[s % 4], s + b), .5), C.t(b, s) - .003 + late("sh", b * 16 + s, 1.5))
            if s % 4 == 2: B.add("tamb", st(tamb(1., s + b, "tamb"), -.45), C.t(b, s) - .003); B.add("hats", st(hat(1., s + b, True, .9), .2), C.t(b, s))
        if b % 4 == 3:
            for s, v in ((13, .5), (14, .7), (15, .85)): B.add("wood", st(hit("caj_h", v, s, 0, None, 120), .2), C.t(b, s))
    B.add("impact", boom(49, .8), C.t(0)); boots(B, "impact", C.t(0), 1.3, 97, 10, .010)
    intro(B); return B


def intro(B):
    """under the narrator: the banjo already plays the five notes over a low fiddle drone; boots keep the beat; the village claps itself into the drop"""
    for b, tx, ch in ((-2, A1, "Gm"), (-1, A4, "FGm")):
        L = line(C, b, tx); taken = {int(e["s"]) for e in L}
        for j, e in enumerate(L): bjo(B, "i_banjo", e, j + 60 - b); B.add("i_body", hp(play("ag", e["m"] - 12, min(e["d"], .30), j - b, .08), 120), e["t"], e["v"], .1)
        roll(B, "i_roll", C, b, taken | ({12, 13, 14, 15} if b == -1 else set()), ROLL[ch], 5)
        for s in (0, 4, 8, 12): boots(B, "i_stomp", max(C.t(b, s), 0), .9 if s % 8 == 0 else .6, 60 + s - b, 5); B.add("i_kick", st(lp(kick(49., 70, 120, .024, .006, .05, .06, .3, 1.4, 0., 0., "i1"), 220)), max(C.t(b, s), 0))
        for s, v in grid("..6...6...6...6."): strum(B, "i_guitar", C.t(b, s), CH[ch][s >= 8], v, s + 80)
        for s in range(16): B.add("i_shaker", st(shaker((.4, .3, .9, .5)[s % 4], s), .5), max(C.t(b, s) - .003, 0))
    low(B, "i_drone", "G2 D3", 0., C.drop - .02)
    for s in (4, 12): B.add("i_clap", clap(s, .9, 5), C.t(-1, s))
    for j, e in enumerate(line(C, -1, "12 1 D5 .8 | 13 1 F5 .9 | 14 1 G5 1. | 15 1 A5 1.05")): fiddle(B, "i_fiddle", e, j); bjo(B, "i_banjo", e, j + 90, .9, -12)
    for s, v in ((13, .7), (14, .85), (15, 1.)): B.add("i_clap", clap(s + 30, v, 7), C.t(-1, s)); boots(B, "i_stomp", C.t(-1, s), v, s + 11, 7)


SPEC = {"_": dict(t60=.9),
    "kick": dict(l=-12.0), "bass": dict(l=-13.6, hp=32, mono=1, dip=(.90, .03, .05), eq=(("peak", 190, .8, 1.5), ("highshelf", 1600, .7, -2.))), "impact": dict(l=-20, hp=34),
    "stomp": dict(l=-22.5, hp=50, room=-13, eq=(("peak", 170, .9, 2.),)), "answer_s": dict(l=-19.5, hp=50, soft=12, room=-11, eq=(("peak", 170, .9, 2.), ("peak", 2200, .8, 2.))), "clap": dict(l=-21.5, soft=13, hp=230, eq=(("highshelf", 7000, .7, -2.),), room=-12),
    "banjo": dict(l=-12.2, soft=9, hp=190, eq=(("peak", 420, 1., -2.), ("peak", 1700, .8, 2.), ("highshelf", 7000, .7, -2.)), dip=(.15, .02, .05), room=-13, hall=-22),
    "roll": dict(l=-19.5, soft=9, hp=220, eq=(("highshelf", 6000, .7, -2.),), dip=(.25, .02, .06), room=-13, wide=2.), "body": dict(l=-22, soft=9, hp=130, dip=(.35, .02, .06), room=-15),
    "fiddle": dict(l=-18.5, hp=280, eq=(("peak", 1100, .8, -4.), ("peak", 3200, .9, -3.), ("highshelf", 6500, .7, -2.)), dip=(.25, .02, .08), hall=-17, room=-13, at=(4, 6)),
    "answer": dict(l=-15.0, hp=260, eq=(("peak", 1100, .8, -4.), ("peak", 3200, .9, -3.), ("highshelf", 6500, .7, -2.)), hall=-16, room=-13, echo=-22),
    "saw": dict(l=-21.0, hp=300, eq=(("peak", 1100, .8, -4.), ("peak", 3200, .9, -3.), ("highshelf", 6000, .7, -2.)), dip=(.3, .02, .07), room=-13, hall=-20),
    "guitar": dict(l=-22.5, soft=10, hp=200, wide=2., dip=(.3, .02, .06), room=-14), "wood": dict(l=-26, hp=150, room=-12, wide=2.), "box": dict(l=-26, hp=70, dip=(.4, .02, .06), room=-14),
    "shaker": dict(l=-34, hp=4000), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-30, hp=3000),
    "i_banjo": dict(l=-15.5, hp=190, room=-12, hall=-17), "i_roll": dict(l=-21.5, hp=220, room=-12), "i_body": dict(l=-24, hp=130), "i_fiddle": dict(l=-19, hp=260, eq=(("peak", 1100, .8, -4.),), hall=-14), "i_drone": dict(l=-23, hp=70, hall=-16),
    "i_stomp": dict(l=-21, hp=50, room=-12), "i_kick": dict(l=-20, hp=30, mono=1), "i_guitar": dict(l=-26, hp=200, room=-13), "i_shaker": dict(l=-34, hp=4000), "i_clap": dict(l=-25, hp=300, room=-10)}
