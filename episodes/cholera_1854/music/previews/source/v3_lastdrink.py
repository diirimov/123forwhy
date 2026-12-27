"""V3 THE LAST DRINK: 132 BPM, swung, C minor that keeps smiling in major. A street tune in questions and answers of five notes each: a music box and plucked strings ask, an accordion answers, always with one wrong note on its way.
The fourth bar ends on a bright E natural: a toast at a funeral. In the variation the accordion asks and the music box answers."""
from ch import *
NAME, BPM = "CHOLERA_V3_THE_LAST_DRINK", 132
C = Clock(BPM, 9, 14, .605); GAP = .085
LUFS = -10.6; VOICE = -14.6                                       # accordion and comb live where his consonants are: a little more of him
CALL = {0: "0 2 Eb5 1. | 2 1 C5 .75 | 3 1 D5 .85 | 4 2 Eb5 .95 | 6 2 G5 1.",
        1: "0 2 F5 1. | 2 1 D5 .75 | 3 1 Eb5 .85 | 4 2 F5 .95 | 6 2 Ab5 1.",
        2: "0 2 Eb5 1. | 2 1 C5 .75 | 3 1 D5 .85 | 4 2 Eb5 .95 | 6 2 C6 1.",
        3: "0 2 D5 1. | 2 1 B4 .75 | 3 1 C5 .85 | 4 2 D5 .95 | 6 2 F5 1.",
        4: "0 2 C6 1. | 2 1 Ab5 .75 | 3 1 Bb5 .85 | 4 2 C6 .95 | 6 2 Eb6 1.",
        5: "0 2 Db6 1. | 2 1 Ab5 .75 | 3 1 C6 .85 | 4 2 Db6 .95 | 6 2 F5 1.",
        6: "0 2 Eb6 1. | 2 1 C6 .75 | 3 1 D6 .85 | 4 2 Eb6 .95 | 6 2 G5 1.",
        7: "0 1 D6 1. | 1 1 B5 .8 | 2 1 D6 .9 | 3 1 B5 .85 | 4 2 Ab5 .95 | 6 2 F5 1."}
ANSWER = {0: "8 2 Ab5 1. | 10 1 G5 .8 | 11 1 F#5 .9 | 12 3 G5 1.",
          1: "8 2 B5 1. | 10 1 Ab5 .8 | 11 1 G5 .9 | 12 3 D5 1.",
          2: "8 2 B5 1. | 10 1 Bb5 .8 | 11 1 A5 .9 | 12 3 Ab5 1.",
          3: "8 2 G5 1. | 10 1 F#5 .8 | 11 1 F5 .9 | 12 3 E5 1.",
          4: "8 2 D6 1. | 10 1 C6 .8 | 11 1 B5 .9 | 12 3 C6 1.",
          5: "8 2 G5 1. | 10 1 Ab5 .8 | 11 1 B5 .9 | 12 3 D6 1.",
          6: "8 2 A5 1. | 10 1 C6 .8 | 11 1 D6 .9 | 12 3 Eb6 1.",
          7: "8 2 D5 1. | 10 1 F5 .8 | 11 1 Ab5 .9 | 12 3 B5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
HARM = {0: "C2 C2", 1: "F1 G1", 2: "C2 Ab1", 3: "G1 C2", 4: "Ab1 Ab1", 5: "Db2 G1", 6: "C2 F#1", 7: "G1 G1"}
CHORD = {"C2": "G3 C4 Eb4", "F1": "Ab3 C4 F4", "G1": "G3 B3 F4", "Ab1": "Ab3 C4 Eb4", "Db2": "Ab3 Db4 F4", "F#1": "A3 C4 Eb4", "C2+": "G3 C4 E4"}
FIFTH = {"C2": "G1", "F1": "C2", "G1": "D2", "Ab1": "Eb2", "Db2": "Ab1", "F#1": "C2"}
TUNE = ("lead", "answer")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(51, 95, 300, .025, .006, .080, .078, .42, 1.7, .32, .3, "c3")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = HARM[f].split(); a, c = nn(r[0]), nn(r[1]); fa, fc = nn(FIFTH[r[0]]), nn(FIFTH[r[1]]); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); two = b >= 2; swap = f >= 4
        # a drunk man's bass: root, fifth, a hiccup an octave up before the beat
        for s, l, m, to, v in ((2, 1.7, a, None, 1.), (6, .95, fa, None, .9), (7, .8, a + 12, None, .8), (10, 1.7, c, c + 12 if b % 2 else None, 1.), (14, .95, fc, None, .9), (15, .85, c + 12 if nx == c else nx + 12 if nx < 32 else nx, None, .85)): B.add("bass", donk(m, C.d(b, s, l) * .84, to, None, v, 1.9, .85, 3.0), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.6), C.t(b, s)); B.add("stomp", st(kit("stomp2", .9, b * 2 + s // 12), 0.), C.t(b, s)); B.add("stomp", st(kit("clap_g", .8, b + s, -2), -.6), C.t(b, s) + .012, .5)
        for s, v in grid("..5..3.6..5..376" if b % 2 == 0 else "..5..3.6..5.6786"): B.add("spoons", st(kit("claves", v, s + b, 3 if s % 4 == 2 else 0, 700, .03), .45), C.t(b, s)); B.add("spoons", st(kit("wood", v, s + b, 5), .5), C.t(b, s) + .004, .6)
        for s in range(16):
            v = (.5, .0, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.3), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.85, s + b, True), -.1), C.t(b, s))
            if s % 2 == 0 or s % 4 == 3: B.add("tamb", st(kit("tamb2", (.4, 0, .8, .45)[s % 4], s + b, 0, 2500, .05), .5), C.t(b, s))
        for s, v in grid("...4..5....4.5.5"): B.add("cajon", st(kit("caj_h", v, s + b), -.35), C.t(b, s))
        ch = [[nn(x) for x in CHORD["C2+" if (f == 3 and i) else r[i]].split()] for i in (0, 1)]
        for s in (2, 6, 10, 14):                                       # the PAH of the oom-pah: piano and squeeze-box
            for j, m in enumerate(ch[s >= 8]): B.add("pah", upright(m, .10, .8, s + j, 13.), C.t(b, s) + .004 * j)
            if two: B.add("pah2", accordion(ch[s >= 8], .085, .8, s), C.t(b, s))
        if two:
            for s, m in ((0, a), (4, fa), (8, c), (12, fc)): m += 12 if m < 33 else 0; B.add("tuba", st(tuba(m, .2, .9, b + s), -.15), C.t(b, s) - .012); B.add("tuba", st(bassoon(m + 12, .2, .6, b + s), .2), C.t(b, s) - .012)
        def box(e, i): B.add("lead", musicbox(e["m"] + 12, e["v"] * .62, i, .30), e["t"]); B.add("lead", pizz(e["m"], e["v"], i, .35), e["t"] - .004); B.add("lead", violins(e["m"], .10, e["v"] * .42, b + i, solo=.8), e["t"] - .006)
        def squeeze(e, i): B.add("answer", accordion(e["m"], e["d"] * .86, e["v"], 0, low=.35), e["t"] - .004)
        for i, e in enumerate(line(C, b, CALL[f])): (squeeze if swap else box)(e, i)
        for i, e in enumerate(line(C, b, ANSWER[f])): (box if swap else squeeze)(e, i)
        if swap:                                                       # in the variation the plucked strings run underneath, a third below
            for s, v in grid("5.565.565.565.56"): x = ch[s >= 8]; B.add("pizz", st(pizz(x[(s // 2 + b) % 3] + 12, v, s).mean(1), (-.6, .6)[s % 2]), C.t(b, s))
        elif two:
            for s, v in grid("........6.666..."): x = ch[1]; B.add("pizz", st(pizz(x[s % 3] + 12, v, s).mean(1), (-.6, .6)[s % 2]), C.t(b, s))
    B.add("impact", boom(51, .7), C.t(0)); B.add("impact", crash(.40, 2), C.t(0)); opening(B); return B


def opening(B):
    """somebody winds the music box on the bar of an empty pub; the accordion breathes a chord, fingers snap"""
    X = lambda beat: max(C.t(0, (beat - 9) * 4), .001); T = lambda b, s: max(C.t(b, s), .001)
    L = {-3: "12 2 G5 .8 | 14 2 D5 .7", -2: CALL[0] + " | " + ANSWER[0], -1: CALL[1] + " | 8 2 B5 1. | 10 1 Ab5 .8 | 11 1 G5 .9 | 12 1 D5 .9 | 13 1 F5 .9 | 14 1 Ab5 .95 | 15 1 B5 1."}
    for b, tx in L.items():
        for i, e in enumerate(line(C, b, tx)): t = max(e["t"], .001); B.add("i_box", musicbox(e["m"] + 12, e["v"], i, .5, real=.7), t); B.add("i_pizz", pizz(e["m"], e["v"], i, .4), t)
    for t0, d, ms in ((0, .95, "G3 B3 D4"), (1, 3.9, "G3 C4 Eb4"), (5, 1.95, "Ab3 C4 F4"), (7, 1.9, "G3 B3 F4")): B.add("i_acc", accordion([nn(x) for x in ms.split()], d * C.beat, .9, 1, att=.05, bell=.05), X(t0))
    for t0 in range(9):
        B.add("i_snap", st(kit("snap", .9, t0), .35), X(t0)) if t0 % 2 == 0 else B.add("i_foot", st(kit("stomp2", .8, t0), 0.), X(t0))
        B.add("i_snap", st(kit("wood", .6, t0, 5), -.45), C.t(0, (t0 - 9) * 4 + 3))
        B.add("i_bass", donk(nn(("G1", "C2", "G1", "C2", "G1", "F2", "C2", "G1", "D2")[t0]), .30, None, None, .6, 1.6, .9, 1.4), X(t0))
        if t0: x = [nn(q) for q in ("G3 C4 Eb4" if t0 < 5 else "Ab3 C4 F4" if t0 < 7 else "G3 B3 F4").split()]; [B.add("i_pno", upright(m, .10, .7, t0 + j, 14.), X(t0) + C.beat / 2 + .004 * j) for j, m in enumerate(x)]
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_foot", st(kit("cajon" if False else "caj_l", .4 + .18 * i, i), (-.3, .3)[i % 2]), T(-1, s))


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.8), "bass": dict(l=-13.4, hp=32, mono=1, dip=(.92, .055, .06), eq=(("peak", 200, .8, 1.5), ("highshelf", 1200, .7, -1.5))), "impact": dict(l=-24, hp=32),
    "clap": dict(l=-20.4, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "stomp": dict(l=-25, hp=60, room=-12), "spoons": dict(l=-29.5, hp=500, room=-12), "hats": dict(l=-29, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-33, hp=3000, room=-16), "cajon": dict(l=-29, hp=180, room=-14),
    "lead": dict(l=-11.6, soft=10, hp=300, eq=(("peak", 480, .8, -1.), ("peak", 1500, .8, 1.), ("highshelf", 6500, .7, -2.)), dip=(.10, .02, .06), hall=-15, room=-15, echo=-22), "answer": dict(l=-12.6, soft=10, hp=260, eq=(("peak", 2800, .8, -2.5), ("highshelf", 6000, .7, -4.)), dip=(.10, .02, .06), hall=-17, room=-15),
    "pah": dict(l=-23, hp=170, room=-14, dip=(.2, .02, .08)), "pah2": dict(l=-25, hp=200, room=-14, eq=(("highshelf", 4000, .7, -3.),)), "tuba": dict(l=-25, hp=60, room=-16, dip=(.4, .03, .05)), "pizz": dict(l=-23.5, hp=300, hall=-15, room=-14),
    "i_box": dict(l=-16.5, hp=400, hall=-11, echo=-17, eq=(("highshelf", 7000, .7, -2.),)), "i_pizz": dict(l=-18.5, hp=130, hall=-13), "i_acc": dict(l=-20.5, hp=150, hall=-13, wide=2., eq=(("highshelf", 4000, .7, -3.),)), "i_snap": dict(l=-26, hp=400, hall=-14), "i_foot": dict(l=-25, hp=50, room=-12), "i_bass": dict(l=-21, hp=35, mono=1), "i_pno": dict(l=-23, hp=170, hall=-14)}
