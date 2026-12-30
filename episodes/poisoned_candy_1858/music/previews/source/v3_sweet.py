"""V3 SWEET LITTLE DEATH: 136 BPM, G minor. A nursery rhyme on a dance floor.

One rhythm, never changing: "TA . . TA . . ta . ta . ta . TAA" (steps 0 3 6 8 10 12). The music box asks
(G G high-D C# D Bb: the C sharp is the thing that is wrong in the nursery), a dark plucked synth answers an
octave down, the box asks again, and the answer comes back with real sopranos on an open "Ah!". Bars 4-5 the
same rhyme over E flat and D: the question leaps higher, the answer runs up chromatically back into bar one.
Under the narrator: the box alone with a mantel clock, then harps, then a bell running backwards."""
from candy import *

NAME, BPM = "POISONED_CANDY_V3_SWEET_LITTLE_DEATH", 136
C = Clock(BPM, 14, 16, .52)
GAP = .040
LUFS = -10.5
MUSIC = -16.7

# the music box asks ...
BOX = {
    "a": "0 3 G5 | 3 3 G5 .85 | 6 2 D6 | 8 2 C#6 .9 | 10 2 D6 | 12 4 Bb5",
    "e": "0 3 G5 | 3 3 G5 .85 | 6 2 Eb6 | 8 2 D6 .9 | 10 2 Eb6 | 12 4 Bb5",
}
# ... and the lead answers
LEAD = {
    "b": "0 3 G4 | 3 3 G4 .85 | 6 2 Eb5 | 8 2 D5 .9 | 10 2 Eb5 | 12 4 C5 <D5",
    "d": "0 3 A4 | 3 3 A4 .85 | 6 2 F#5 | 8 2 G5 .9 | 10 2 A5 | 12 4 F#5 <A5",
    "f": "0 3 A4 | 3 3 A4 .85 | 6 2 C5 | 8 2 A4 .9 | 10 2 F#5 | 12 1 G5 .85 | 13 1 A5 .9 | 14 1 Bb5 .95 | 15 1 C#6",
}
FORM = "a b a d e f a b a d e f a b".split()
HARM = {"a": "Gm Gm Gm Gm", "b": "Cm Cm Cm Cm", "d": "D7 D7 D7 D7", "e": "Eb Eb Eb Eb", "f": "D7 D7 D7 D7"}
ROOT = {"Gm": 31, "Cm": 36, "D7": 38, "Eb": 39}
CHORD = {"Gm": "Bb3 D4 G4", "Cm": "C4 Eb4 G4", "D7": "A3 C4 F#4", "Eb": "Bb3 Eb4 G4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
# the sopranos: bar type -> (step, length in steps, notes)
CHOIR = {"d": ((6, 1.6, "D5 F#5"), (12, 3.2, "D5 F#5")), "f": ((0, 1.6, "D5 F#5"), (6, 1.6, "C5 F#5")),
         "e": ((6, 1.6, "Eb5 G5"),), "b": ((12, 2.2, "Eb5 G5"),)}


def play():
    B = Bus(C.n)
    k = kick(49, 105, 340, .019, .005, .040, .058, .30, 1.95, .40, .22, "sweet")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        full, ask = b >= 2, f in BOX
        rt = ROOT[h[0]]
        nxt = ROOT[HARM[FORM[(b + 1) % len(FORM)]].split()[0]]
        # ---- deep bouncing bass: the same figure in every bar
        for s, l, o, v in ((3, 1.7, 0, 1.), (6, .8, 12, .74), (7, .9, 0, .9), (11, 1.7, 0, .95), (14, .9, 7, .9), (15, .8, None, .8)):
            m = (nxt + 1 if nxt <= rt else nxt - 1) if o is None else rt + o
            B.add("bass", donk_bass(m, C.d(b, s, l) * .9, v), C.t(b, s))
            B.note("bass", C.t(b, s), m, C.d(b, s, l), v)
        # ---- tight electronic drums
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 40, real=.7, snare=.55), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.42, .22, 0., .34)[s % 4]
            if v:
                B.add("hats", st(hat(v, s + b, tone=1.08), -.35 if s % 2 else .15), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(.9, s + b, True, 1.05), .25), C.t(b, s))
        for s, v in grid("...6..5....6..4." if b % 2 == 0 else "...6..5....6.453"):      # syncopation: claves against the tune
            B.add("perc", st(kit("claves", v, s + b, 1), (-.5, .5)[s % 2]), C.t(b, s))
        if full:
            for s, v in grid(".......5.....4.." if b % 2 == 0 else ".4.....5.......5"):
                B.add("rim", st(kit("cross", v, s + b, 2), .2), C.t(b, s))
            for s in range(16):
                B.add("shaker", st(shaker((.4, .25, .7, .32)[s % 4], s + b), .6), C.t(b, s) - .004)
        for s in range(0, 16, 2):                                   # the clock never stops
            B.add("tick", st(tick(1. if s % 4 == 0 else .7, s % 4 == 0, s), -.55 if s % 4 == 0 else .55), C.t(b, s))
        # ---- the rhyme: box asks, lead answers
        for i, e in enumerate(line(C, b, BOX[f] if ask else LEAD[f])):
            e = dict(e, t=e["t"] + float(rng("hum", b, i).normal(0, .003)), v=e["v"] * float(rng("vel", b, i).uniform(.93, 1.05)))
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            if ask:
                B.add("mbox", musicbox(e["m"], e["v"], b * 7 + i, .50), e["t"])
                B.add("mbox", musicbox(e["m"] - 12, e["v"] * .55, b * 7 + i + 2, .45, 1.4, .0), e["t"] + .006)       # the comb's lower tine
                B.add("harp", harp_pluck(e["m"] - 12, e["v"], i, min(e["d"], .35)), e["t"] + .004)
                if b >= 6:                                          # second time round the synth shadows the box
                    B.add("lead_low", pluck_lead(e["m"] - 24, e["d"] * .7, e["v"], i), e["t"])
            else:
                B.add("lead", pluck_lead(e["m"], e["d"] * (.82 if e["l"] < 4 else .7), e["v"], b + i, e["frm"]), e["t"])
                B.add("lead_pz", pizz(e["m"], e["v"], i, .0, .8), e["t"] - .004)
                B.add("lead_box", musicbox(e["m"] + 12, e["v"] * .8, b * 7 + i, .30), e["t"] + .004)
        # ---- short open "Ah!" of the sopranos
        for s, l, ms in CHOIR.get(f, ()):
            B.add("choir", choir_ah([nn(x) for x in ms.split()], C.d(b, s, l), 1., b + s), C.t(b, s) - .020)
            B.hit("choir", C.t(b, s))
        # ---- plucked strings: chords that skip, and a small counter-figure
        for s in ((2, 10) if not full else (2, 6, 10, 14)):
            for j, x in enumerate(CHORD[h[0]].split()):
                B.add("pizz", st(pizz(nn(x), .7 if s in (2, 10) else .5, s + j).mean(1), (-.65, 0., .65)[j]), C.t(b, s) + .005 * j)
        if full and b % 2 == 1:
            x = [nn(y) for y in CHORD[h[0]].split()]
            for j, s in enumerate((12, 13, 14, 15)):
                B.add("harp_fill", harp_pluck((x + [x[0] + 12])[j] + 12, .75, j + b, .25), C.t(b, s))
    # ---- bells running backwards into the head of the phrase
    for bar, m in ((4, "Eb4"), (6, "G4"), (10, "Eb4"), (12, "G4")):
        L = C.beat * 1.5
        B.add("revbell", rev_bell(nn(m), L, 1., bar), C.t(bar, 0) - L)
    B.add("impact", boom(49., .65, 1.), C.t(0))
    B.add("impact", crash(.34, 2, .38, 1), C.t(0))
    B.add("choir", choir_ah([nn("D5"), nn("G5")], C.d(0, 0, 1.8), 1., 9), C.t(0) - .012)
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator"""
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, 2), m=nn(x), v=v) for s, x, v in ((12, "D5", .95), (14, "F#5", 1.))]
    for e in up:
        B.add("i_mbox", musicbox(e["m"], e["v"], e["m"], .55), max(e["t"], 0.))
        B.add("i_mbox", musicbox(e["m"] + 12, e["v"] * .5, e["m"] + 1, .4), max(e["t"], 0.) + .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for e in line(C, -2, BOX["a"]):
        i = int(e["s"])
        B.add("i_mbox", musicbox(e["m"], e["v"], i, .60), e["t"])
        B.add("i_mbox", musicbox(e["m"] - 12, e["v"] * .45, i + 2, .5, 1.4, 0.), e["t"] + .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for i, e in enumerate(line(C, -1, LEAD["b"])):
        B.add("i_harp", harp_pluck(e["m"], e["v"], i, min(e["d"], .5)), e["t"])
        B.add("i_mbox", musicbox(e["m"] + 12, e["v"] * .6, i + 20, .45), e["t"] + .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for bar in (-2, -1):
        for s in range(0, 16, 2):
            B.add("i_tick", st(tick(1. if s % 4 == 0 else .7, s % 4 == 0, s), -.45 if s % 4 == 0 else .45), C.t(bar, s))
        for s, x in ((0, "G2"), (8, "D3")) if bar == -2 else ((0, "C3"), (8, "G2")):
            B.add("i_pizz", pizz(nn(x), 1., s, .0, 0.), C.t(bar, s))
        for s in (4, 12):
            for j, x in enumerate(CHORD["Gm" if bar == -2 else "Cm"].split()):
                B.add("i_pizz", st(pizz(nn(x), .55, s + j).mean(1), (-.6, 0., .6)[j]), C.t(bar, s) + .006 * j)
    L = C.beat * 1.5
    B.add("i_rev", rev_bell(nn("D4"), L, 1., 7), C.t(0) - L - .012)
    B.add("i_rev", rev_bell(nn("G5"), L * .8, .7, 8), C.t(0) - L * .8 - .012)
    B.add("i_bell", church_bell(nn("G4"), .8, 11, 2.4), C.t(-2, 0))


SPEC = {
    "_": dict(t60=1.3),
    "kick": dict(l=-12.6, soft=11),
    "bass": dict(l=-12.8, hp=30, mono=1, soft=10, dip=(.90, .045, .06), eq=(("peak", 210, .8, 1.5), ("highshelf", 1400, .7, -2.))),
    "clap": dict(l=-19.0, soft=13, hp=180, eq=(("highshelf", 6500, .7, -2.5),), room=-14),
    "hats": dict(l=-27.5, hp=5500, eq=(("highshelf", 11000, .7, -3.),)),
    "ohat": dict(l=-28.0, hp=4800, eq=(("highshelf", 10500, .7, -3.),)),
    "shaker": dict(l=-33, hp=4000),
    "perc": dict(l=-27.5, hp=500, soft=10, room=-14, echo=-19),
    "rim": dict(l=-30, hp=300, room=-12, echo=-18),
    "tick": dict(l=-30.0, hp=900, eq=(("highshelf", 8000, .7, -3.),), room=-18),
    "mbox": dict(l=-12.6, hp=380, soft=10, eq=(("peak", 3200, .9, -2.), ("highshelf", 7500, .7, -3.)), dip=(.08, .02, .06), hall=-13, echo=-19, room=-17),
    "harp": dict(l=-20.0, hp=200, wide=3., soft=10, hall=-16, dip=(.15, .02, .06)),
    "lead": dict(l=-12.6, hp=190, wide=3., soft=10, eq=(("peak", 450, .8, -1.5), ("peak", 1500, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.28, .02, .08), hall=-16, echo=-18),
    "lead_pz": dict(l=-19.5, hp=220, hall=-15, room=-14),
    "lead_box": dict(l=-24.0, hp=700, eq=(("highshelf", 7000, .7, -3.),), hall=-12),
    "lead_low": dict(l=-20.0, hp=120, soft=10, dip=(.4, .02, .09)),
    "choir": dict(l=-17.0, hp=420, wide=2.5, soft=10, eq=(("peak", 2800, .9, 2.), ("highshelf", 8000, .7, -3.)), hall=-9, echo=-18),
    "pizz": dict(l=-23.0, hp=230, wide=2., hall=-15, room=-14, dip=(.25, .02, .08)),
    "harp_fill": dict(l=-23.0, hp=300, hall=-11, echo=-18),
    "revbell": dict(l=-23.0, hp=300, hall=-12),
    "impact": dict(l=-22, hp=30),
    # under the narrator
    "i_mbox": dict(l=-19.5, hp=360, soft=10, eq=(("peak", 1800, .8, -3.), ("highshelf", 7500, .7, -2.)), hall=-11, echo=-19, room=-16),
    "i_harp": dict(l=-20.5, hp=200, hall=-12),
    "i_pizz": dict(l=-21.0, hp=100, hall=-13, room=-15),
    "i_tick": dict(l=-27.0, hp=900, room=-16),
    "i_rev": dict(l=-22.0, hp=300, hall=-12),
    "i_bell": dict(l=-24.0, hp=200, lp=5000, hall=-8),
}
