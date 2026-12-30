"""SET 2, V3 SWEET LITTLE DEATH: 136 BPM, F minor. A skipping-rope rhyme on a dance floor.

One skipping rhythm, never changing: "DUM-da DUUUM, DUM-da DUUUM" (steps 0 3 4, 8 11 12). The music box skips up a
third and drops a fifth, twice (Ab C F, G Bb E); a real clarinet over a hollow synth answers with the same skip on
D flat and C. Bars 0-5 are pure call and answer (box, clarinet, box, clarinet, box, clarinet) with short soprano
"Ah!" accents; bells run backwards into bars 2 and 5.
Under the narrator: the box with the psaltery echoing it a beat behind, then the clarinet alone while the clock
starts to run too fast."""
from candy import *

NAME, BPM = "POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2", 136
C = Clock(BPM, 14, 16, .55)
GAP = .040
LUFS = -10.5
CEILING = -2.8                # sharp transients here: leave the phone codec more headroom
MUSIC = -16.7

# the music box asks ...
BOX = {
    "a": "0 3 Ab5 | 3 1 C6 .85 | 4 4 F5 | 8 3 G5 | 11 1 Bb5 .9 | 12 4 E5 .95",
    "e": "0 3 Db6 | 3 1 F6 .85 | 4 4 Ab5 | 8 3 Bb5 | 11 1 Db6 .9 | 12 4 G5 .95",
}
# ... and the clarinet answers
ANSWER = {
    "b": "0 3 F5 | 3 1 Ab5 .85 | 4 4 Db5 | 8 3 E5 | 11 1 G5 .9 | 12 4 C5",
    "d": "0 3 Db5 | 3 1 F5 .85 | 4 4 Bb4 | 8 3 C5 | 11 1 E5 .9 | 12 4 F5",
    "f": "0 3 F6 | 3 1 Db6 .85 | 4 4 Bb5 | 8 1 E5 | 9 1 G5 .85 | 10 1 Bb5 .9 | 11 1 Db6 | 12 1 C6 .85 | 13 1 Bb5 .9 | 14 1 G5 .95 | 15 1 E5",
}
FORM = "a b a d a b e f a b a d e f".split()
HARM = {"a": "Fm Fm C7 C7", "b": "Db Db C7 C7", "d": "Bbm Bbm C7 Fm", "e": "Db Db Bbm C7", "f": "Bbm Bbm C7 C7"}
ROOT = {"Fm": 29, "C7": 36, "Cm": 36, "G7": 31, "Db": 37, "Bbm": 34}
CHORD = {"Fm": "Ab3 C4 F4", "C7": "G3 Bb3 E4", "Cm": "G3 C4 Eb4", "G7": "G3 B3 F4", "Db": "Ab3 Db4 F4", "Bbm": "Bb3 Db4 F4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
# the sopranos: bar type -> (step, length in steps, notes)
CHOIR = {"a": ((14, 1.5, "E5 G5"),), "b": ((4, 2.2, "F5 Ab5"),), "d": ((12, 3.0, "C5 F5"),), "f": ((8, 1.6, "C5 E5"),)}


def play():
    B = Bus(C.n)
    k = kick(50, 100, 345, .019, .0045, .042, .058, .31, 2.0, .42, .20, "sweet2")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        full, ask = b >= 2, f in BOX
        ch = lambda s: h[min(s // 4, 3)]
        nxt = ROOT[HARM[FORM[(b + 1) % len(FORM)]].split()[0]]
        # ---- deep bass that bounces: a double tap, a long note that slides down into place
        for s, l, o, v, slide in ((2, .9, 0, .80, False), (3, 2.6, 0, 1., True), (7, .9, 12, .74, False),
                                  (10, .9, 0, .80, False), (11, 2.6, 0, .98, True), (15, .9, None, .78, False)):
            r = ROOT[ch(s)] + (12 if ROOT[ch(s)] < 34 else 0)
            q = nxt + (12 if nxt < 34 else 0)
            m = (q + 1 if q <= r else q - 1) if o is None else r + o
            B.add("bass", sub808(m, C.d(b, s, l) * .9, v, None, m + 7 if slide else None), C.t(b, s))
            B.note("bass", C.t(b, s), m, C.d(b, s, l), v)
        # ---- tight electronic drums
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 60, real=.6, snare=.6), C.t(b, s))
            B.add("snap", st(kit("snap", .9, b * 2 + s, 0, 700), .3), C.t(b, s) - .006)
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.40, .28, 0., .36)[s % 4]
            if v:
                B.add("hats", st(hat(v, s + b + 5, tone=1.10), -.35 if s % 2 else .2), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(.95, s + b, True, 1.08), .28), C.t(b, s))
        for s, v in grid("...7..5....6...." if b % 2 == 0 else "...7..5....6..45"):       # wood blocks skip against the floor
            B.add("wood", st(kit("wood", v, s + b, 4), (-.5, .5)[s % 2]), C.t(b, s))
        if full:
            for s, v in grid(".......5......4." if b % 2 == 0 else ".4.....5.....6.."):
                B.add("rim", st(kit("cross", v, s + b, 3), -.2), C.t(b, s))
            for s in range(16):
                B.add("shaker", st(shaker((.34, .26, .70, .30)[s % 4], s + b + 3), .6), C.t(b, s) - .004)
        for s in range(0, 16, 2):                                   # the clock
            B.add("tick", st(tick(1. if s % 4 == 0 else .7, s % 4 == 0, s + 1), -.55 if s % 4 == 0 else .55), C.t(b, s))
        # ---- the rhyme: the box asks, the clarinet answers
        for i, e in enumerate(line(C, b, BOX[f] if ask else ANSWER[f])):
            e = dict(e, t=e["t"] + float(rng("hum3", b, i).normal(0, .003)), v=e["v"] * float(rng("vel3", b, i).uniform(.93, 1.05)))
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            gate = e["d"] * (.80 if e["l"] <= 2 else .72)
            if ask:
                B.add("mbox", musicbox(e["m"], e["v"], b * 7 + i, .48), e["t"])
                B.add("mbox", musicbox(e["m"] - 12, e["v"] * .55, b * 7 + i + 2, .42, 1.4, .0), e["t"] + .006)
                B.add("psalt", psaltery(e["m"] - 12, e["v"], i, min(e["d"], .35)), e["t"] + .003)
                B.add("pluck_q", pluck_lead(e["m"] - 12, gate, e["v"], i + b), e["t"])     # the club body of the tune
            else:
                B.add("lead", clarinet(e["m"], gate, e["v"], b + i), e["t"] - .006)
                B.add("lead", pluck_lead(e["m"] - 12, gate, e["v"] * .8, b + i), e["t"])
                B.add("lead_box", musicbox(e["m"] + 12, e["v"] * .8, b * 7 + i, .28), e["t"] + .004)
        # ---- short open "Ah!" of the sopranos
        for s, l, ms in CHOIR.get(f, ()):
            B.add("choir", choir_ah([nn(x) for x in ms.split()], C.d(b, s, l), 1., b + s + 7), C.t(b, s) - .020)
            B.hit("choir", C.t(b, s))
        # ---- plucked strings: harp chords that skip
        for s in ((6, 14) if not full else (2, 6, 10, 14)):
            for j, x in enumerate(CHORD[ch(s)].split()):
                B.add("harp", st(harp_pluck(nn(x), .8 if s in (6, 14) else .55, s + j, .3).mean(1), (-.65, 0., .65)[j]), C.t(b, s) + .005 * j)
        if full and b % 2 == 1:
            x = [nn(y) for y in CHORD[ch(12)].split()]
            for j, s in enumerate((13, 14, 15)):
                B.add("harp_fill", psaltery((x + [x[0] + 12])[j + 1] + 12, .75, j + b, .25), C.t(b, s))
    # ---- bells running backwards into the head of the phrase
    for bar, m in ((2, "G4"), (5, "G4"), (8, "G4"), (11, "G4")):
        L = C.beat * 1.5
        B.add("revbell", rev_bell(nn(m), L, 1., bar + 2), C.t(bar, 0) - L)
    B.add("impact", boom(44., .65, 1.), C.t(0))
    B.add("impact", crash(.32, 5, .36, 2), C.t(0))
    for j, x in enumerate(("F5", "Ab5", "C6")):
        B.add("psalt", psaltery(nn(x), 1., j, .5), C.t(0) + .012 * j)
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator: the box, with the psaltery echoing it a beat behind, then the
    clarinet answers alone while the clock starts to run too fast"""
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, 2), m=nn(x), v=v) for s, x, v in ((12, "C6", .95), (14, "G5", 1.))]
    for e in up:
        B.add("i_mbox", musicbox(e["m"], e["v"], e["m"], .55), max(e["t"], 0.))
        B.add("i_mbox", musicbox(e["m"] + 12, e["v"] * .4, e["m"] + 1, .4), max(e["t"], 0.) + .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for e in line(C, -2, BOX["a"]):
        i = int(e["s"])
        B.add("i_mbox", musicbox(e["m"], e["v"], i + 4, .60), e["t"])
        B.add("i_mbox", musicbox(e["m"] - 12, e["v"] * .45, i + 6, .5, 1.4, 0.), e["t"] + .006)
        if i < 12:                                                   # the echo stops before it would spill into the next chord
            B.add("i_psalt", psaltery(e["m"] - 12, e["v"] * .7, i, .35), e["t"] + C.beat)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for i, e in enumerate(line(C, -1, ANSWER["b"])):
        B.add("i_clar", clarinet(e["m"], e["d"] * .8, e["v"], i), e["t"] - .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for bar, name, low in ((-2, "Fm", ("F2", "C3")), (-1, "Db", ("C#3", "C3"))):
        steps = range(0, 16, 2) if bar == -2 else (0, 2, 4, 6, 8, 10, 12, 13, 14, 15)     # the clock runs away
        for s in steps:
            B.add("i_tick", st(tick(1. if s % 4 == 0 else .7 + .03 * s, s % 4 == 0, s + 2), -.45 if s % 2 == 0 else .45), C.t(bar, s))
        for s, x in zip((0, 8), low):
            B.add("i_pizz", pizz(nn(x), 1., s, .0, 0.), C.t(bar, s))
        for s in (4, 12):
            for j, x in enumerate(CHORD[name if s == 4 else "C7"].split()):
                B.add("i_pizz", st(harp_pluck(nn(x), .6, s + j, .4).mean(1), (-.6, 0., .6)[j]), C.t(bar, s) + .006 * j)


SPEC = {
    "_": dict(t60=1.2),
    "kick": dict(l=-11.9, soft=10),
    "bass": dict(l=-12.2, hp=30, mono=1, soft=10, dip=(.90, .045, .06), eq=(("peak", 180, .8, 1.5), ("highshelf", 1400, .7, -2.))),
    "clap": dict(l=-19.5, soft=13, hp=180, eq=(("highshelf", 6500, .7, -2.5),), room=-14),
    "snap": dict(l=-27, soft=10, hp=700, room=-14, echo=-20),
    "hats": dict(l=-28.0, soft=9, hp=5500, eq=(("highshelf", 11000, .7, -3.),)),
    "ohat": dict(l=-28.0, soft=10, hp=4800, eq=(("highshelf", 10500, .7, -3.),)),
    "shaker": dict(l=-34, hp=4000),
    "wood": dict(l=-27.5, soft=10, hp=400, room=-14, echo=-19),
    "rim": dict(l=-31, soft=10, hp=300, room=-12, echo=-18),
    "tick": dict(l=-31.0, hp=900, eq=(("highshelf", 8000, .7, -3.),), room=-18),
    "mbox": dict(l=-15.5, hp=350, soft=10, wide=2., eq=(("peak", 3200, .9, -2.), ("highshelf", 7500, .7, -3.)), dip=(.08, .02, .06), hall=-15, echo=-21, room=-18),
    "psalt": dict(l=-21.0, hp=300, soft=10, hall=-16),
    "pluck_q": dict(l=-13.0, hp=180, soft=10, eq=(("peak", 500, .8, -1.5), ("peak", 1800, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.3, .02, .09), hall=-17, echo=-20, wide=3.),
    "lead": dict(l=-12.0, hp=200, soft=10, eq=(("peak", 450, .8, -1.5), ("peak", 1500, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.24, .02, .08), hall=-17, echo=-20, wide=2.),
    "lead_box": dict(l=-25.0, hp=700, eq=(("highshelf", 7000, .7, -3.),), hall=-12),
    "choir": dict(l=-17.0, hp=420, soft=10, wide=2.5, eq=(("peak", 2800, .9, 2.), ("highshelf", 8000, .7, -3.)), hall=-9, echo=-18),
    "harp": dict(l=-23.0, hp=230, wide=2., hall=-15, room=-14, dip=(.25, .02, .08)),
    "harp_fill": dict(l=-24.0, hp=350, hall=-11, echo=-18),
    "revbell": dict(l=-23.0, hp=300, hall=-12),
    "impact": dict(l=-23, soft=8, hp=30),
    # under the narrator
    "i_mbox": dict(l=-19.5, hp=360, soft=10, eq=(("peak", 1800, .8, -3.), ("highshelf", 7500, .7, -2.)), hall=-11, echo=-19, room=-16),
    "i_psalt": dict(l=-23.0, hp=250, hall=-12),
    "i_clar": dict(l=-20.0, hp=220, soft=10, hall=-14, echo=-20),
    "i_pizz": dict(l=-21.0, hp=110, hall=-13, room=-15),
    "i_tick": dict(l=-27.0, hp=900, room=-16),
}
