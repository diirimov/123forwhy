"""V1 THE CURSED CANDY SHOP: 134 BPM, C minor. A Victorian carnival dance.

Under the narrator a music box plays the shop's little tune in C MAJOR, as sweet as a jar of peppermints; on the
last beat one note turns minor. At the drop the very same tune comes back in C MINOR on a fairground organ and
short violins over a bouncing bass: the notes did not change, something in them did.

The hook, one bar: "G-G . Eb  C'  B C' D'  G  Ab" (accents 3+3+2). Its twist bar leaps to D flat (the poison
note), its answer falls down the dominant. Bars 4-5 the carousel spins (arpeggios, music box in front)."""
from candy import *

NAME, BPM = "POISONED_CANDY_V1_CURSED_SHOP", 134
C = Clock(BPM, 14, 16, .53)
GAP = .040
LUFS = -10.5
MUSIC = -16.7

LEAD = {
    "A": "0 2 G5 | 2 1 G5 .8 | 3 3 Eb5 | 6 2 C6 | 8 1 B5 .8 | 9 1 C6 .85 | 10 2 D6 | 12 2 G5 .9 | 14 2 Ab5 .9",
    "B": "0 2 F5 | 2 1 F5 .8 | 3 3 D5 | 6 2 B5 | 8 1 Ab5 .85 | 9 1 G5 .8 | 10 2 F5 | 12 2 Eb5 .9 | 14 2 D5 .9",
    "D": "0 2 G5 | 2 1 G5 .8 | 3 3 Eb5 | 6 2 Db6 | 8 1 C6 .85 | 9 1 Db6 .9 | 10 2 C6 | 12 2 B5 | 14 2 G5 .9",
    "E": "0 2 C6 | 2 2 Eb6 .9 | 4 2 C6 .85 | 6 3 Ab5 | 9 1 B5 .8 | 10 2 C6 | 12 2 F6 .9 | 14 2 Eb6 .9",
    "F": "0 2 D6 | 2 2 F6 .9 | 4 2 D6 .85 | 6 3 B5 | 9 1 C6 .8 | 10 2 Ab5 | 12 1 F6 .9 | 13 1 D6 .8 | 14 1 Eb6 .85 | 15 1 B5 .9",
}
FORM = "A B A D E F A B A D E F A B".split()
HARM = {"A": "Cm Cm G7 Ab", "B": "G7 G7 G7 G7", "D": "Cm Db Db G7", "E": "Cm Ab Cm Fm", "F": "G7 G7 G7 G7"}
ROOT = {"Cm": 36, "G7": 31, "Ab": 32, "Db": 37, "Fm": 41, "C": 36}
CHORD = {"Cm": "C4 Eb4 G4", "G7": "B3 D4 F4", "Ab": "C4 Eb4 Ab4", "Db": "Db4 F4 Ab4", "Fm": "C4 F4 Ab4", "C": "C4 E4 G4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def below(m, chord):
    """second violin: the next chord note a third or more under the tune"""
    pcs = {nn(x) % 12 for x in CHORD[chord].split()}
    q = m - 3
    while q % 12 not in pcs:
        q -= 1
    return q


def play():
    B = Bus(C.n)
    k = kick(50, 100, 330, .022, .006, .048, .070, .34, 1.85, .38, .26, "shop")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        nxt = ROOT[HARM[FORM[(b + 1) % len(FORM)]].split()[0]]
        var, full = f in "EF", b >= 2
        ch = lambda s: h[s // 4]
        rt = lambda s: ROOT[ch(s)]
        # ---- bouncing bass: between the kicks, hopping an octave on the "e" and the "a"
        P = ((2, 1.7, 0, 1.), (5, .8, 12, .72), (7, .9, 12, .8), (10, 1.7, 7, .9), (13, .8, 0, .7), (14, 1.0, 12, .95), (15, .85, None, .7)) if b % 2 == 0 else \
            ((2, 1.7, 0, 1.), (3, .8, 12, .7), (6, 1.7, 0, .95), (10, 1.7, 0, .9), (11, .8, 12, .75), (14, 1.8, 7, .9))
        for s, l, o, v in P:
            m = nxt + (1 if nxt < 33 else -1) if o is None else rt(s) + o
            B.add("bass", bounce_bass(m, C.d(b, s, l) * .9, v), C.t(b, s))
            B.note("bass", C.t(b, s), m, C.d(b, s, l), v)
        # ---- drums
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12, snare=.85), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.34, .24, 0., .40)[s % 4]
            if v:
                B.add("hats", st(hat(v, s + b), -.3), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(.85, s + b, True), .25), C.t(b, s))
            if full:
                B.add("shaker", st(shaker((.45, .28, .75, .36)[s % 4], s + b), .55), C.t(b, s) - .004)
        for s, v in grid("...6.......5...." if b % 2 == 0 else "...6......5....4"):      # the clack of the carousel
            B.add("wood", st(kit("wood", v, s + b, 2), (-.45, .45)[s % 2]), C.t(b, s))
        if full:
            for s, v in grid("..5...5...5...5."):
                B.add("tri", st(kit("tri_m", v, s, 0, 2500), .6), C.t(b, s))
        for s, v in grid("......6...4..3.." if b % 2 == 0 else "...4..6.....5..4"):   # a muted frame drum talks against the bass
            B.add("perc", st(kit("frame_m", v, s + b, 2, 120), (-.25, .25)[s % 2]), C.t(b, s))
        for s in (4, 12):
            B.add("perc", st(kit("tamb", .8, b * 2 + s, 0, 2000), .5), C.t(b, s) + .004)
        if b in (3, 9):                                              # a short fill into the carousel
            for s, v in ((13, .45), (14, .6), (15, .8)):
                B.add("fill", st(kit("sn_o", v, s, 1), (-.3, .3)[s % 2]), C.t(b, s))
        # ---- the fairground organ and the violins carry the tune
        lead = line(C, b, LEAD[f])
        for i, e in enumerate(lead):
            e = dict(e, t=e["t"] + float(rng("hum", b, i).normal(0, .004)), v=e["v"] * float(rng("vel", b, i).uniform(.90, 1.06)))   # played by hand, not by a grid
            gate = e["d"] * (.86 if e["l"] >= 2 else .80)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            if not var:
                B.add("organ", carousel(e["m"], gate, e["v"], b * 7 + i), e["t"] - .004)
                B.add("violins", violins_short(e["m"], gate, e["v"], b * 5 + i), e["t"] - .012)
                B.add("pno_mel", upright(e["m"] - 12, gate, e["v"], b + i, 11.), e["t"])
                B.add("mbox_top", musicbox(e["m"] + 12, e["v"], b + i, .28), e["t"], .8)
            elif f == "E":                                          # the carousel: the box leads, plucked strings under it
                B.add("mbox_lead", musicbox(e["m"], e["v"], b + i, .45), e["t"])
                B.add("mbox_lead", musicbox(e["m"] + 12, e["v"] * .5, b + i + 1, .25), e["t"] + .008)
                B.add("pizz", pizz(e["m"] - 12, e["v"] * .9, i), e["t"])
            else:                                                   # and the organ with the violins answers
                B.add("organ", carousel(e["m"], gate, e["v"], b * 7 + i), e["t"] - .004)
                B.add("violins", violins_short(e["m"], gate, e["v"], b * 5 + i), e["t"] - .012)
                B.add("mbox_top", musicbox(e["m"] + 12, e["v"], b + i, .25), e["t"], .7)
            if full and not var and e["l"] >= 2:
                B.add("violins2", violins_short(below(e["m"], ch(int(e["s"]))), gate, e["v"] * .9, b + i + 40), e["t"] - .008)
        # ---- the old piano: oom on the beat, pah between; organ "pah" above it
        for s in (0, 8):
            B.add("pno_low", upright(rt(s) + 12, .22, .9, s + b, 7.), C.t(b, s))
            B.add("pno_low", upright(rt(s), .22, .6, s + b + 1, 7.), C.t(b, s))
        for s in (2, 6, 10, 14):
            for j, x in enumerate(CHORD[ch(s)].split()):
                B.add("pno_ch", upright(nn(x), .09, .75, s + j, 12.), C.t(b, s) + .003 * j)
                B.add("organ_ch", carousel(nn(x) + 12, .085, .8, s + j, .35, .12), C.t(b, s) + .002 * j)
        # ---- plucked strings in the holes of the tune
        if full and not var:
            for j, s in enumerate((1, 9) if b % 2 == 0 else (1, 7, 9, 15)):
                x = [nn(y) + 12 for y in CHORD[ch(s)].split()]                # the chord that sounds at that moment
                B.add("pizz", st(pizz(x[(j + b) % 3], .8, j + b).mean(1), (-.6, .6)[j % 2]), C.t(b, s))
        # ---- small metal bells where the tune leaps
        if f in "AD":
            B.add("bells", tingle(nn("Db7") if f == "D" else nn("C7"), 1. if f == "D" else .7, b), C.t(b, 6))
        if var:
            B.add("bells", tingle(rt(0) + 60, .7, b), C.t(b, 0))
    B.add("impact", boom(49., .7, 1.), C.t(0))
    B.add("impact", crash(.34, 0, .40), C.t(0))
    B.add("bells", tingle(nn("C7"), 1., 5), C.t(0))
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator: the music box in C major; on the last beat it turns minor"""
    box = ("0 2 G5 | 2 1 G5 .85 | 3 3 E5 | 6 2 C6 | 8 1 B5 .85 | 9 1 C6 .9 | 10 2 D6 | 12 2 G5 | 14 2 A5 .9",
           "0 2 F5 | 2 1 F5 .85 | 3 3 D5 | 6 2 B5 | 8 1 A5 .85 | 9 1 G5 .85 | 10 2 F5 | 12 2 Eb5 | 14 2 D5")
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, 1), m=nn(x), v=v) for s, x, v in ((12, "G5", .95), (13, "B5", .95), (14, "D6", 1.), (15, "F6", 1.))]
    for e in up:
        B.add("i_mbox", musicbox(e["m"], e["v"], e["m"]), max(e["t"], 0.))
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for k, bar in enumerate((-2, -1)):
        for i, e in enumerate(line(C, bar, box[k])):
            B.add("i_mbox", musicbox(e["m"], e["v"], k * 16 + i, .60), e["t"])
            B.add("i_mbox", musicbox(e["m"] + 12, e["v"] * .22, k * 16 + i + 3, .30), e["t"] + .007)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
    # under the box: the organ holding its breath, low plucked strings on the beats, the shop's clock
    harm = ((-2, 0, 16, "C", "C3 G3"), (-1, 0, 12, "G7", "G2 D3"), (-1, 12, 4, "Cm", "C3 G2"))
    for bar, s, length, name, low in harm:
        for j, x in enumerate(CHORD[name].split()):
            B.add("i_organ", carousel(nn(x), C.d(bar, s, length) * .96, .8, s + j, .20, .14), C.t(bar, s))
        r, f = (nn(x) for x in low.split())
        B.add("i_pizz", pizz(r, 1., bar + s, .0, 0.), C.t(bar, s))
        if length >= 12:
            B.add("i_pizz", pizz(f, .8, bar + s + 1, .0, 0.), C.t(bar, s + 8))
    B.add("i_bells", tingle(nn("C7"), .9, 1), C.t(-2, 0))
    B.add("i_bells", tingle(nn("G6"), .7, 2), C.t(-1, 0))
    B.add("i_bells", tingle(nn("Db7"), .8, 3), C.t(-1, 12))                        # the wrong bell, as he says "kill"
    for j, x in enumerate(("G4", "Ab4", "B4", "C5", "D5", "Eb5", "F5", "Ab5")):   # short violins climb into the drop
        B.add("i_run", violins_short(nn(x), .09, .40 + .07 * j, j), C.t(-1, 12 + j / 2) - .010)
    B.add("i_run", st(kit("rope", .5, 1, 1, 130, .08), .15), C.t(-1, 14))
    B.add("i_run", st(kit("rope", .75, 2, 1, 130, .08), .15), C.t(-1, 15))
    B.add("i_sw", swell(C.beat, 1., 3), C.t(-1, 12))


SPEC = {
    "_": dict(t60=1.4),
    "kick": dict(l=-13.0, soft=11),
    "bass": dict(l=-13.2, soft=10, hp=30, mono=1, dip=(.90, .050, .06), eq=(("peak", 220, .8, 1.5), ("highshelf", 1200, .7, -2.))),
    "clap": dict(l=-19.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14),
    "hats": dict(l=-27.5, hp=5000, eq=(("highshelf", 10500, .7, -3.),)),
    "ohat": dict(l=-28.5, hp=4500, eq=(("highshelf", 10500, .7, -3.),), room=-18),
    "shaker": dict(l=-33, hp=3800),
    "wood": dict(l=-28.5, hp=300, room=-12, echo=-20),
    "tri": dict(l=-35, hp=2800, hall=-16),
    "fill": dict(l=-24, hp=150, room=-10),
    "perc": dict(l=-27, hp=110, room=-12),
    "organ": dict(l=-13.6, hp=280, soft=10, eq=(("peak", 500, .8, -1.5), ("peak", 1600, .9, 1.5), ("peak", 3500, .9, -2.5), ("highshelf", 6000, .7, -3.)), dip=(.14, .02, .07), hall=-15, room=-16),
    "violins": dict(l=-14.2, hp=320, soft=10, eq=(("peak", 1200, .8, 1.), ("peak", 3200, .9, -2.5), ("highshelf", 6500, .7, -3.)), dip=(.10, .02, .06), hall=-13, room=-15),
    "violins2": dict(l=-20.5, hp=320, eq=(("highshelf", 6000, .7, -3.),), hall=-13),
    "pno_mel": dict(l=-19.5, hp=220, soft=10, hall=-18, room=-15, dip=(.15, .02, .06)),
    "mbox_top": dict(l=-23, hp=700, eq=(("highshelf", 7000, .7, -3.),), hall=-12, echo=-20),
    "mbox_lead": dict(l=-13.0, hp=500, soft=10, eq=(("peak", 3200, .9, -2.), ("highshelf", 8000, .7, -3.)), hall=-12, echo=-18, room=-15),
    "pno_low": dict(l=-21.5, hp=70, dip=(.55, .03, .10), room=-16, eq=(("peak", 300, .8, -2.),)),
    "pno_ch": dict(l=-23.5, hp=200, room=-14, dip=(.3, .02, .08), eq=(("peak", 1800, .8, 1.5),)),
    "organ_ch": dict(l=-23.5, hp=350, room=-14, hall=-18, dip=(.3, .02, .08), eq=(("highshelf", 6000, .7, -3.),)),
    "pizz": dict(l=-21.5, hp=260, hall=-14, room=-14, dip=(.2, .02, .08)),
    "bells": dict(l=-27, hp=1500, eq=(("highshelf", 9000, .7, -4.),), hall=-10),
    "impact": dict(l=-22, hp=30),
    # under the narrator
    "i_mbox": dict(l=-20.0, hp=330, soft=10, eq=(("peak", 1800, .8, -3.), ("highshelf", 7500, .7, -2.)), hall=-12, echo=-19, room=-16),
    "i_organ": dict(l=-22.5, hp=240, hall=-10, eq=(("peak", 1500, .8, -2.), ("highshelf", 4500, .7, -3.))),
    "i_pizz": dict(l=-21.0, hp=150, hall=-12, room=-15),
    "i_bells": dict(l=-27, hp=1500, hall=-9),
    "i_run": dict(l=-24, soft=9, hp=250, hall=-12),
    "i_sw": dict(l=-31, hp=600),
}
