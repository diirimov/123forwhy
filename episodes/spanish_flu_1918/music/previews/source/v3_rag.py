"""V3 LAST DANCE OF 1918: 138 BPM. A cakewalk tune in C major (short, LONG, short, down, down), stepping down the stairs. With the narrator it stands on C major chords; at the drop the same cheerful notes stand on A minor and the bass walks down under them (A G F E). Every hole in the tune is answered by somebody else."""
from flu import *
NAME, BPM = "SPANISH_FLU_V3_LAST_DANCE_1918", 138
C = Clock(BPM, 9, 12, .52)
LUFS = -10.6
TUNE = "0 1 E5 .85 | 1 2 G5 1. g | 3 1 E5 .85 | 4 2 C5 .95 | 6 2 A4 .95 | 8 1 D5 .85 | 9 2 F5 1. g | 11 2 D5 .95 | 13 1 B4 .85 | 14 2 G4 .95"
HOME = "0 1 C5 .85 | 1 2 E5 1. g | 3 1 C5 .85 | 4 4 A4 1."
HIGH = "0 1 A5 .85 | 1 2 C6 1. g | 3 1 A5 .85 | 4 2 E5 .95 | 6 2 C5 .95 | 8 1 G5 .85 | 9 2 B5 1. g | 11 2 G5 .95 | 13 1 D5 .85 | 14 2 B4 .95"
LEAD = {0: TUNE, 1: HOME, 2: TUNE, 3: HOME, 4: TUNE, 5: HOME, 6: HIGH, 7: "0 1 F5 .85 | 1 2 A5 1. g | 3 1 F5 .85 | 4 2 C5 .95 | 6 2 E5 1. | 8 2 G#5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
CH = {"Am": "A3 C4 E4", "G": "G3 B3 F4", "F": "A3 C4 E4", "F0": "A3 C4 F4", "E7": "G#3 D4 E4", "C": "G3 C4 E4", "Dm": "A3 D4 F4"}
HARM = {f: "Am G" if f % 2 == 0 else "F E7" for f in range(8)}; ROOT = dict(Am="A1", G="G1", F="F1", F0="F1", E7="E1", C="C2", Dm="D2")
CLAR = {1: "8 1 E5 .85 | 9 1 G#5 .9 | 10 1 B5 .95 | 11 1 D6 1. | 12 2 C6 1. | 14 2 B5 .9", 7: "10 1 E6 .9 | 11 1 D6 .9 | 12 1 B5 .9 | 13 1 G#5 .9 | 14 2 E5 .9"}
BONE = {3: "8 3 G#3 1. <E3 | 11 1 A3 .85 | 12 2 B3 1. <G#3 | 14 2 D4 1. <B3"}
WRONG = {5: "8 1 G#5 .9 | 9 2 B5 1. g | 11 2 G#5 .9 | 13 1 F5 .9 | 14 2 D5 1."}                          # the tune's own step gone dark, on a diminished chord: the piano in the next room
THIRD = {4: "0 1 C5 .8 | 1 2 E5 1. | 3 1 C5 .8 | 4 2 A4 .9 | 6 2 E4 .9 | 8 1 B4 .8 | 9 2 D5 1. | 11 2 B4 .8 | 13 1 G4 .9 | 14 2 D4 .9", 6: "0 1 E5 .8 | 1 2 A5 1. | 3 1 E5 .8 | 4 2 C5 .9 | 6 2 A4 .9 | 8 1 D5 .8 | 9 2 G5 1. | 11 2 D5 .8 | 13 1 B4 .9 | 14 2 G4 .9"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def rag(add, e, i, octave=.25, soft=0., wide=.45, v=1., under=.6):
    """the right hand: octaves, a light crushed note a semitone below in front of the long one, the pedal half down (dry and with a strong crushed note it was heard as a ukulele)"""
    if "g" in e["fl"]: add(upright(e["m"] - 1, .05, e["v"] * .32 * v, i + 3, .055, octave, wide, under=under), e["t"] - .042)
    add(upright(e["m"], e["d"] * .9, e["v"] * v, i, .28, octave, wide, soft, under=under), e["t"])


def play():
    B = Bus(C.n); k = kick(52, 108, 360, .022, .0055, .054, .052, .31, 1.85, .38, .28, "f3")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; h = HARM[f].split(); r1, r2 = (nn(ROOT[x]) for x in h); nx = nn(ROOT[HARM[FORM[(b + 1) % C.bars]].split()[0]])
        P = [(1, .8, r1 + 12, .6), (2, 1.6, r1, 1.), (6, 1.4, r1 + 12, .9), (9, .8, r2 + 12, .6), (10, 1.6, r2, 1.), (14, .95, r2 + 12, .9), (15, .8, nx - 1 if b % 2 else r2 - 1, .8)]
        for s, l, m, v in P: d = C.d(b, s, l) * .92; B.add("bass", both((donk(m, d, v=v), .6), (pump(m, d, v=v), .5)), C.t(b, s))
        for s in (2, 10): B.add("tuba", tuba((r1, r2)[s // 8] + 12, C.d(b, s, 1.), .9, s + b), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), C.t(b, s))
        for s in range(16):
            v = (.5, .32, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.28), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.9, s + b, True), .1), C.t(b, s)); B.add("tamb", st(tamb(.9, s + b), .45), C.t(b, s))
        for s, v in grid(".6.7..5..6.7..5." if b % 4 != 3 else ".6.7..5..6.76788"): B.add("snare", st(rope(v, s + b), -.12), C.t(b, s))          # the trap drummer plays the cakewalk too
        for i, e in enumerate(line(C, b, LEAD[f])):
            rag(lambda y, t: B.add("lead", y, t), e, b + i); B.add("weight", pluck(e["m"] - 12, e["d"] * .8, e["v"], 3600, .07, 420, .09, .4, .45), e["t"])
            if b >= 4: B.add("horn", trumpet({**e, "frm": None}, i + b, side=.3, low=0.), e["t"])
        if f in THIRD: q = line(C, b, THIRD[f]); B.add("alto", clarinet(q, b), q[0]["t"], 1., -.45)
        if f in CLAR: q = line(C, b, CLAR[f]); B.add("answer", clarinet(q, b, .15), q[0]["t"], 1., -.2)
        for i, e in enumerate(line(C, b, BONE.get(f, ""))): B.add("answer", bones([e["m"]], e["d"] * .92, e["v"], i, False, e["frm"] and e["frm"] - e["m"], 0.), e["t"], 1.5)
        for i, e in enumerate(line(C, b, WRONG.get(f, ""))): rag(lambda y, t: B.add("answer", y, t, 1.2), e, i, .15, .2, .6, 1., .7)
        for s, v in ((2, 1.), (6, .9), (10, 1.), (14, .9)):
            for j, m in enumerate(ns(CH[h[s // 8]])): B.add("left", upright(m, C.d(b, s, 1.), v, s + j + b, .1, .35), C.t(b, s) + .003 * j)
        for s, v in grid("..95..85..95..86"):
            for j, m in enumerate(ns(CH[h[s // 8]])): B.add("banjo", st(S.play("strum", m, .10, v, s + j, .05, tilt=False), (.6, .35, .7)[j]), C.t(b, s) + .005 * (j if s % 2 == 0 else 2 - j))
        for s in (2, 6, 10, 14): B.add("stab", stab([m + 12 for m in ns(CH[h[s // 8]])], C.d(b, s, 1.2), .95, 3200, .075), C.t(b, s))
    B.add("impact", boom(55, .8), C.t(0)); B.add("impact", crash(.42), C.t(0)); B.add("impact", crash(.24, 2.), C.t(4)); B.add("impact", bones(ns("A1 E2 A2"), .30, .5, 0), C.t(0))
    opening(B); return B


def opening(B):
    """an upbeat and two bars of pure happiness: upright piano, clarinet, tuba and a trap drummer in C major"""
    for j, m in enumerate(ns("C4 E4 G4 C5")): B.add("i_rag", upright(m, .2, 1., j, .22, .5), .002 + .003 * j)
    for i, (s, x) in enumerate(((13, "F#4"), (14, "G4"), (15, "B4"))): B.add("i_rag", upright(nn(x), .1, .9, i, .14, .6), C.t(-3, s))
    maj = {-2: ("C", "G"), -1: ("F0", "G")}
    for b, tx in ((-2, TUNE), (-1, "0 1 C5 .85 | 1 2 E5 1. g | 3 1 C5 .85 | 4 2 A4 1. | 6 2 C5 .9 | 8 1 B4 .85 | 9 2 D5 1. g | 11 1 B4 .85 | 12 1 G4 .4 | 13 1 B4 .4 | 14 1 D5 .45 | 15 1 F5 .6")):
        for i, e in enumerate(line(C, b, tx)): rag(lambda y, t: B.add("i_rag", y, t), e, i, .25)
        for s in (0, 4, 8, 12): c = maj[b][s // 8]; m = nn(ROOT[c]) + (0 if s % 8 == 0 else 7 if c != "C" else -5); m = m + 12 if m < 36 else m; B.add("i_tuba", st(tuba(m, C.d(b, s, 1.2), .9, s), -.1), C.t(b, s)); B.add("i_left", upright(m, C.d(b, s, 1.5), .8, s, .16, .4), C.t(b, s))
        for s, v in ((2, .9), (6, .85), (10, .9), (14, .85)):
            for j, m in enumerate(ns(CH[maj[b][s // 8]])): B.add("i_left", upright(m, C.d(b, s, 1.), v, s + j, .11, .35), C.t(b, s) + .003 * j); B.add("i_left", st(S.play("strum", m, .10, v, s + j, .05, tilt=False), .6), C.t(b, s) + .005 * j, .5)
        for s, v in grid("7..6..7..6..7.6."): B.add("i_wood", st(block(v, s, (5, 0)[s % 2]), .5), C.t(b, s))
        for s in (4, 12): B.add("i_wood", st(tamb(1., s), -.45), C.t(b, s)); B.add("i_wood", st(rope(.7, s), -.2), C.t(b, s), .7)
        for s in (0, 8): B.add("i_drum", bdrum(1., s, 0, .35), C.t(b, s))
    for b, tx in ((-2, "0 1 C5 .8 | 1 2 E5 1. | 3 1 C5 .8 | 4 2 G4 .9 | 6 2 E4 .9 | 8 1 B4 .8 | 9 2 D5 1. | 11 1 B4 .8 | 12 2 G4 .9 | 14 2 D4 .9"), (-1, "0 1 A4 .8 | 1 2 C5 1. | 3 1 A4 .8 | 4 2 F4 .9 | 6 2 A4 .9 | 8 1 G4 .8 | 9 2 B4 1. | 11 1 G4 .7")): q = line(C, b, tx); B.add("i_clar", clarinet(q, b + 3), q[0]["t"], 1., -.45)          # the clarinet a third below, as in every dance hall
    press(lambda y, t, g: B.add("i_roll", y, t, g), C.t(-1, 12), C.t(0), .25, 1., 8)


SPEC = {"_": dict(t60=1.1),
    "kick": dict(l=-13.9), "bass": dict(l=-13.6, hp=39, mono=1, dip=(.90, .03, .055), eq=(("peak", 210, .8, .5),)), "impact": dict(l=-22, hp=32), "tuba": dict(l=-24, hp=80, dip=(.4, .03, .06)),
    "clap": dict(l=-21.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-34, hp=3000), "snare": dict(l=-25, hp=180, room=-13), "block": dict(l=-30.5, hp=500, room=-13),
    "lead": dict(l=-10.4, soft=10, hp=260, eq=(("peak", 480, .8, -3.), ("peak", 2300, .7, 2.5), ("highshelf", 6500, .7, -1.)), dip=(.10, .02, .05), hall=-20, room=-15, echo=-24), "weight": dict(l=-20.5, hp=180, dip=(.3, .02, .08)), "horn": dict(l=-18, hp=350, room=-13, hall=-17), "alto": dict(l=-19, hp=350, room=-13, hall=-16),
    "answer": dict(l=-15.5, hp=200, room=-13, hall=-15, echo=-20), "left": dict(l=-23.5, hp=200, room=-15, dip=(.25, .02, .07)), "banjo": dict(l=-27, hp=500, room=-14), "stab": dict(l=-27, hp=350, dip=(.4, .03, .1), hall=-15),
    "i_rag": dict(l=-18.5, hp=130, lp=12000, room=-10, hall=-17), "i_left": dict(l=-19.5, hp=110, room=-10), "i_tuba": dict(l=-19, hp=50, room=-12), "i_wood": dict(l=-28, hp=500, room=-9), "i_drum": dict(l=-23, hp=40, room=-12), "i_clar": dict(l=-24.5, hp=260, room=-10, hall=-13), "i_roll": dict(l=-31, hp=150, room=-10)}
