"""V2 ARSENIC WALTZ: 132 BPM, B minor. Gothic Victorian ballroom over four on the floor.

The waltz lives inside the beat: every beat is divided in three (ONE-two-three), so one bar of club time holds four
tiny waltz bars. The harpsichord plays oom-pah-pah inside each beat, the bass rolls on the "two" and "three"
between the kicks, and the violins sweep long-short across it.

The hook, "DAA da-da DAA daa-da": a held F#, the turn G-F#, the swoon up to D and the step home through C# to B
(the sigh of the ballroom), landing on every beat. Its twin swoons a whole octave. Bar 4 slips through C major (the Neapolitan) onto the leading tone, so it never comes to rest.
Bars 4-5 the floor gives way: the bass walks down (B A G F#) under a diminished violin line."""
from candy import *

NAME, BPM = "POISONED_CANDY_V2_ARSENIC_WALTZ", 132
C = Clock(BPM, 14, 12)
GAP = .040
LUFS = -10.6

LEAD = {
    "A": "0 3 F#5 | 3 2 G5 .85 | 5 1 F#5 .8 | 6 3 D6 | 9 2 C#6 .9 | 11 1 B5 .85",
    "B": "0 3 C#6 | 3 2 D6 .85 | 5 1 C#6 .8 | 6 3 A#5 | 9 2 C#6 .9 | 11 1 E6 .9",
    "C": "0 3 F#5 | 3 2 G5 .85 | 5 1 F#5 .8 | 6 3 F#6 .9 <F#5 | 9 2 E6 .9 | 11 1 D6 .85",
    "D": "0 3 E6 | 3 2 D6 .85 | 5 1 C6 .8 | 6 3 C#6 | 9 2 B5 .9 | 11 1 A#5 .9",
    "E": "0 3 D6 | 3 2 C#6 .85 | 5 1 B5 .8 | 6 3 D6 | 9 2 E6 .9 | 11 1 D6 .85",
    "F": "0 3 D6 | 3 2 C#6 .85 | 5 1 B5 .8 | 6 3 F6 | 9 1 B5 .8 | 10 1 C#6 .9 | 11 1 D6",
}
FORM = "A B C D E F A B C D E F A B".split()
HARM = {"A": "Bm Bm Bm Bm", "B": "F#7 F#7 F#7 F#7", "C": "Bm Bm Bm Bm", "D": "C C F#7 F#7",
        "E": "Bm Bm Bm/A Bm/A", "F": "G G G7 F#7"}
# the bass note of every chord, and three chord tones for the ostinato and the harpsichord
ROOT = {"Bm": 35, "F#7": 30, "C": 36, "Bm/A": 33, "G": 31, "G7": 31}
OST = {"Bm": "B3 F#4 D4", "F#7": "A#3 F#4 C#4", "C": "C4 G4 E4", "Bm/A": "A3 F#4 D4", "G": "G3 D4 B3", "G7": "G3 F4 B3"}
PAH = {"Bm": "D4 F#4 B4", "F#7": "C#4 E4 A#4", "C": "E4 G4 C5", "Bm/A": "D4 F#4 B4", "G": "D4 G4 B4", "G7": "D4 F4 B4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 3, 6, 9)]


def play():
    B = Bus(C.n)
    k = kick(46, 92, 290, .026, .006, .056, .084, .38, 1.9, .30, .24, "waltz")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        dark, full = f in "EF", b >= 2
        ch = lambda s: h[s // 3]
        # ---- the rolling bass: the "two" and "three" of every beat, under the kick's "one"
        for beat in range(4):
            r = ROOT[h[beat]] + (12 if ROOT[h[beat]] < 32 else 0)
            for j, s in enumerate((beat * 3 + 1, beat * 3 + 2)):
                m = r + 12 if (j == 1 and beat in (1, 3)) else r
                v = (.95, .82)[j]
                B.add("bass", roll_bass(m, C.d(b, s, .92), v), C.t(b, s))
                B.note("bass", C.t(b, s), m, C.d(b, s, .92), v)
        # ---- drums and the orchestra's percussion
        for s in (3, 9):
            B.add("clap", clap(b * 2 + s // 6, snare=.9), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for beat in range(4):
            s = beat * 3
            B.add("ohat", st(hat(.9, b * 4 + beat, True, .94), .28), C.t(b, s + 2))
            B.add("hats", st(hat(.45, b * 4 + beat), -.3), C.t(b, s + 1))
            B.add("hats", st(hat(.30, b * 4 + beat + 2), -.3), C.t(b, s))
            if full:
                for j in range(3):
                    B.add("shaker", st(shaker((.5, .3, .7)[j], s + j + b), .55), C.t(b, s + j) - .004)
        if full:
            for s, v in grid("..3..5..3..6" if b % 2 == 0 else "..3..5..3.46"):
                B.add("perc", st(kit("frame_m", v, s + b, 1, 120), (-.3, .3)[s % 2]), C.t(b, s))
        if b % 2 == 1:
            B.add("timp", st(kit("timp", .6, b, 0), -.2), C.t(b, 10))
            B.add("timp", st(kit("timp", .85, b + 1, 0), -.2), C.t(b, 11))
        if b in (3, 9):                                              # rope drum into the nightmare bars
            for j, s in enumerate((6, 7, 8, 9, 10, 11)):
                B.add("snare", st(kit("rope", .3 + .11 * j, j, 1, 130, .08), .15), C.t(b, s))
        # ---- aggressive string ostinato: violas and cellos saw every triplet
        for beat in range(4):
            tones = [nn(x) for x in OST[h[beat]].split()]
            for j in range(3):
                s = beat * 3 + j
                v = (1.0, .62, .74)[j] * (1.06 if beat % 2 == 0 else .96)
                B.add("ost", strings_short(tones[j], v, b * 12 + s), C.t(b, s) - .010)
        # ---- harpsichord: oom-pah-pah inside every beat
        for beat in range(4):
            s = beat * 3
            B.add("harpsi", harpsi(ROOT[h[beat]] + 24, C.d(b, s, 1), .9, b + beat), C.t(b, s))
            for j in (1, 2):
                for q, x in enumerate(PAH[h[beat]].split()):
                    B.add("harpsi", harpsi(nn(x), C.d(b, s + j, .7), (.66, .55)[j - 1], b + q + j, .28), C.t(b, s + j) + .004 * q)
        # ---- dark piano: the low octave on each half of the bar
        for s in (0, 6):
            r = ROOT[ch(s)]
            r += 12 if r < 32 else 0
            B.add("piano", grand(r, C.d(b, s, 4), 1., b + s), C.t(b, s))
            B.add("piano", grand(r + 12, C.d(b, s, 4), .8, b + s + 1), C.t(b, s) + .006)
        if full:
            for s, v in ((5, .7), (11, .8)):                         # a dry chord of the piano answers in the holes
                for q, x in enumerate(PAH[ch(s)].split()):
                    B.add("piano_hi", grand(nn(x), C.d(b, s, .8), v, b + q), C.t(b, s) + .005 * q)
        # ---- the violins carry the waltz
        lead = line(C, b, LEAD[f])
        for i, e in enumerate(lead):
            e = dict(e, t=e["t"] + float(rng("hum", b, i).normal(0, .004)), v=e["v"] * float(rng("vel", b, i).uniform(.92, 1.05)))
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            long = e["l"] >= 2
            B.add("vln", violin_sing(e["m"], e["d"] * (.96 if long else .88), e["v"], b * 5 + i, e["frm"], 1., .42, .14 if long else 0.), e["t"] - .028)
            B.add("vln", violins_short(e["m"], e["d"] * .7, e["v"] * .42, b * 3 + i), e["t"] - .012)       # the bite at the front of each note
            B.add("vln_low", violin_sing(e["m"] - 12, e["d"] * .92, e["v"], b * 5 + i + 7, None, .8, .6, .08 if long else 0.), e["t"] - .026)
            if b >= 8 and long:                                      # second time round the piano doubles the tune
                B.add("pno_mel", grand(e["m"] - 12, e["d"], e["v"] * .8, i), e["t"])
        # ---- the church bell, far away, at the head of each phrase
        if f in "AE":
            B.add("bell", church_bell(nn("B3"), 1. if f == "A" else .85, b, 3.0), C.t(b, 0))
    B.add("impact", boom(46., .8, 1.), C.t(0))
    B.add("impact", crash(.38, 1, .45), C.t(0))
    B.add("timp", st(kit("timp", 1., 3, 0), 0.), C.t(0))
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator: one violin in an empty ballroom, the harpsichord, one distant bell"""
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, 1), m=nn(x), v=v) for s, x, v in ((9, "B4", .8), (10, "C#5", .9), (11, "D5", 1.))]
    for i, e in enumerate(up):
        B.add("i_vln", violin_sing(e["m"], e["d"] * .95, e["v"], i, None, 1., .25, 0.), max(e["t"] - .02, 0.))
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for k, bar in enumerate((-2, -1)):
        f = "AB"[k]
        for i, e in enumerate(line(C, bar, LEAD[f])):
            long = e["l"] >= 2
            B.add("i_vln", violin_sing(e["m"], e["d"] * (.98 if long else .9), e["v"], k * 9 + i, e["frm"], 1., .35, .16 if long else 0.), e["t"] - .030)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
        h = HARM[f].split()
        for beat in range(4):
            tones = [nn(x) for x in PAH[h[beat]].split()]
            B.add("i_harpsi", harpsi(ROOT[h[beat]] + 24, C.d(bar, beat * 3, 1.5), .85, beat), C.t(bar, beat * 3))
            for j in (1, 2):
                B.add("i_harpsi", harpsi(tones[j], C.d(bar, beat * 3 + j, .9), (.6, .5)[j - 1], beat + j, .2), C.t(bar, beat * 3 + j))
        for q, x in enumerate(("B2 F#3 D4", "A#2 F#3 E4")[k].split()):
            B.add("i_low", strings_long(nn(x), C.bar * .97, .8, q + k, .25, .2), C.t(bar, 0))
    B.add("i_bell", church_bell(nn("B3"), 1., 9, 3.4), 0.)
    for s in range(6, 12):                                           # the strings start to saw: the ballroom wakes up
        v = .35 + .12 * (s - 6)
        B.add("i_run", strings_short(nn(("F#3", "A#3", "C#4", "E4", "F#4", "A#4")[s - 6]), v, s), C.t(-1, s) - .010)
    B.add("i_run", st(kit("timp", .5, 1, 0), 0.), C.t(-1, 10))
    B.add("i_run", st(kit("timp", .75, 2, 0), 0.), C.t(-1, 11))
    B.add("i_sw", swell(C.beat, 1., 5), C.t(-1, 9))


SPEC = {
    "_": dict(t60=1.6),
    "kick": dict(l=-11.2, soft=11),
    "bass": dict(l=-11.2, hp=30, mono=1, soft=10, dip=(.88, .045, .07), eq=(("peak", 190, .8, 1.5), ("highshelf", 1500, .7, -2.))),
    "clap": dict(l=-19.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13, hall=-20),
    "hats": dict(l=-29.5, hp=5000, eq=(("highshelf", 10500, .7, -3.),)),
    "ohat": dict(l=-28.0, hp=4500, eq=(("highshelf", 10500, .7, -3.),), room=-18),
    "shaker": dict(l=-34, hp=3800),
    "perc": dict(l=-27.5, hp=110, room=-12),
    "timp": dict(l=-25, hp=40, hall=-12),
    "snare": dict(l=-24, hp=150, room=-10, hall=-16),
    "ost": dict(l=-18.5, hp=170, wide=3., degrit=8, soft=10, eq=(("peak", 350, .8, -2.), ("peak", 2400, .9, 1.), ("highshelf", 6500, .7, -3.)), dip=(.35, .02, .08), room=-15, hall=-18),
    "harpsi": dict(l=-23.0, hp=190, wide=3., soft=10, eq=(("peak", 3200, .9, -2.5), ("highshelf", 6500, .7, -4.)), dip=(.2, .02, .07), room=-15, hall=-18),
    "piano": dict(l=-21.0, hp=40, soft=10, eq=(("peak", 280, .8, -2.), ("peak", 1600, .8, 1.5)), dip=(.55, .03, .11), room=-14, hall=-17),
    "piano_hi": dict(l=-27.0, hp=220, hall=-13, room=-14),
    "pno_mel": dict(l=-21.0, hp=200, soft=10, hall=-15),
    "vln": dict(l=-12.0, hp=330, degrit=12, soft=10, eq=(("peak", 500, .8, -1.), ("peak", 1500, .9, 1.), ("peak", 3300, .8, -3.5), ("highshelf", 5200, .7, -4.)), dip=(.10, .02, .06), hall=-11, room=-15, echo=-23),
    "vln_low": dict(l=-19.0, hp=220, wide=2.5, degrit=10, soft=10, eq=(("highshelf", 5000, .7, -3.),), dip=(.15, .02, .07), hall=-12),
    "bell": dict(l=-23.5, hp=110, lp=4200, hall=-6),
    "impact": dict(l=-22, hp=30),
    # under the narrator
    "i_vln": dict(l=-18.0, hp=300, degrit=9, soft=10, eq=(("highshelf", 5600, .7, 1.),), hall=-8, echo=-20),
    "i_harpsi": dict(l=-22.5, hp=190, eq=(("highshelf", 6000, .7, -2.),), hall=-12, room=-15),
    "i_low": dict(l=-21.5, hp=60, hall=-10),
    "i_bell": dict(l=-21.0, hp=110, lp=4200, hall=-7),
    "i_run": dict(l=-23.0, hp=140, soft=10, hall=-13),
    "i_sw": dict(l=-31, hp=600),
}
