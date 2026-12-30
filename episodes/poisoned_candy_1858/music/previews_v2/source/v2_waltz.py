"""SET 2, V2 ARSENIC WALTZ: 132 BPM, E minor. A ballroom whose waltz counts against the floor.

Straight sixteenths over four on the floor. The waltz is in the accents: every bar falls into 3+3+3+3+2+2, four tiny
waltz bars and a turn, so the dancers' feet stay in four while the tune sways in three. The bass rolls three
sixteenths between the kicks, violas and cellos saw the same 3+3+3+3+2+2, the harpsichord breaks each chord in threes.

The hook: three slow steps down (G F# E), then the swoon up a minor sixth to C and the sigh B A. Its answer
zig-zags up the dominant to D sharp. Bars 4-5 the ballroom tips over: the line falls from high E, then cascades
through A minor to the leading tone."""
from candy import *

NAME, BPM = "POISONED_CANDY_V2_ARSENIC_WALTZ_SET2", 132
C = Clock(BPM, 14, 16, .50)
GAP = .040
LUFS = -10.6

LEAD = {
    "A": "0 3 G5 | 3 3 F#5 .9 | 6 3 E5 .9 | 9 3 C6 | 12 2 B5 .9 | 14 2 F#5 .85",
    "B": "0 3 A5 | 3 3 F#5 .9 | 6 3 B5 .9 | 9 3 D#6 | 12 2 B5 .9 | 14 2 F#5 .85",
    "C": "0 3 G5 | 3 3 F#5 .9 | 6 3 E5 .9 | 9 3 E6 | 12 2 D#6 .9 | 14 2 B5 .85",
    "D": "0 3 A5 | 3 3 C6 .9 | 6 3 E6 .9 | 9 3 D#6 | 12 2 C6 .9 | 14 2 B5 .85",
    "E": "0 3 E6 | 3 3 D6 .9 | 6 3 B5 .9 | 9 3 G5 | 12 2 A5 .9 | 14 2 C6 .9",
    "F": "0 3 C6 | 3 3 E6 .9 | 6 3 A5 .9 | 9 3 F#5 | 12 2 B5 .9 | 14 2 D#6 .95",
}
FORM = "A C B D E F A C B D E F A C".split()
HARM = {"A": "Em Em C B7", "B": "B7 B7 B7 B7", "C": "Em Em C B7", "D": "Am Am B7 B7", "E": "Em Em C C",
        "F": "Am Am B7 B7"}
ROOT = {"Em": 40, "B7": 35, "Am": 33, "C": 36}
OST = {"Em": "B3 E4 G4", "B7": "B3 D#4 A4", "Am": "C4 E4 A4", "C": "C4 E4 G4"}
PAH = {"Em": "E4 G4 B4", "B7": "D#4 F#4 A4", "Am": "E4 A4 C5", "C": "E4 G4 C5"}
WALTZ = (0, 3, 6, 9, 12, 14)                                       # the sway: 3+3+3+3+2+2
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n)
    k = kick(49, 98, 300, .022, .006, .052, .072, .36, 1.95, .34, .24, "waltz2")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        dark, full = f in "EF", b >= 2
        ch = lambda s: h[min(s // 4, 3)]
        # ---- the rolling bass: three sixteenths after every kick, the middle one an octave up on beats 2 and 4
        for beat in range(4):
            r = ROOT[h[beat]]
            for j, v in enumerate((.62, .95, .78)):
                s = beat * 4 + 1 + j
                m = r + 7 if (j == 1 and beat == 1) else r + 12 if (j == 2 and beat == 3) else r
                B.add("bass", roll_bass(m, C.d(b, s, .90), v), C.t(b, s))
                B.note("bass", C.t(b, s), m, C.d(b, s, .9), v)
        # ---- drums
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 21, snare=.95), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for beat in range(4):
            s = beat * 4
            B.add("ohat", st(hat(1., b * 4 + beat, True, .96), .28), C.t(b, s + 2))
            B.add("hats", st(hat(.42, b * 4 + beat), -.3), C.t(b, s + 1))
            B.add("hats", st(hat(.55, b * 4 + beat + 2), -.3), C.t(b, s + 3))
        for s in range(16):
            B.add("shaker", st(shaker((.30, .22, .66, .34)[s % 4] * (1. if full else .7), s + b), .55), C.t(b, s) - .004)
        for s, v in grid("..5..5..5..5...." if b % 2 == 0 else "..5..5..5..5.3.4"):       # a tambourine counts the waltz
            B.add("tamb", st(kit("tamb", v, s + b, 0, 2000), -.5), C.t(b, s))
        if full:
            for s, v in grid(".......6.....4.." if b % 2 == 0 else ".......6...3.5.."):
                B.add("rim", st(kit("cross", v, s + b, 0), .35), C.t(b, s))
        if b % 2 == 1:
            B.add("timp", st(kit("timp", .55, b, .3), -.2), C.t(b, 8))               # the recording is a slightly flat B
            B.add("timp", st(kit("timp", .8, b + 1, .3), -.2), C.t(b, 12))
        if b in (3, 9):
            for j, s in enumerate((10, 12, 13, 14, 15)):
                B.add("snare", st(kit("tom_l", .45 + .12 * j, j + 9, 2), (-.3, .3)[j % 2]), C.t(b, s))
        # ---- violas and cellos saw the sway; the accent is the "one" of each little waltz bar
        tones = lambda s: [nn(x) for x in OST[ch(s)].split()]
        for s in range(16):
            start = max(w for w in WALTZ if w <= s)
            j = s - start
            v = (1.0, .55, .70)[j] * (1.05 if start in (0, 12) else .95)
            B.add("ost", strings_short(tones(start)[j], v, b * 16 + s, .09), C.t(b, s) - .010)
        # ---- harpsichord: each chord broken upwards over the three steps of the waltz bar
        for start, length in ((0, 3), (3, 3), (6, 3), (9, 3), (12, 2), (14, 2)):
            x = [nn(y) for y in PAH[ch(start)].split()]
            for j in range(length):
                B.add("harpsi", harpsi(x[j] + 12, C.d(b, start + j, .8), (.85, .6, .7)[j], b + start + j, .25), C.t(b, start + j))
        # ---- dark piano: low octaves on the first, third and fifth "one"
        for s in (0, 6, 12):
            r = ROOT[ch(s)]
            r += 12 if r < 36 else 0
            B.add("piano", grand(r, C.d(b, s, 2.5), 1., b + s), C.t(b, s))
            B.add("piano", grand(r + 12, C.d(b, s, 2.5), .8, b + s + 1), C.t(b, s) + .006)
        if full:
            for s, v in ((3, .7), (9, .8)):
                for q, x in enumerate(PAH[ch(s)].split()):
                    B.add("piano_hi", grand(nn(x), C.d(b, s, .9), v, b + q), C.t(b, s) + .005 * q)
        # ---- the violins carry the hook
        for i, e in enumerate(line(C, b, LEAD[f])):
            e = dict(e, t=e["t"] + float(rng("hum2", b, i).normal(0, .004)), v=e["v"] * float(rng("vel2", b, i).uniform(.93, 1.05)))
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            long = e["l"] >= 3
            B.add("vln", violin_sing(e["m"], e["d"] * (.90 if long else .80), e["v"], b * 5 + i, None, 1., .55, .10 if long else 0.), e["t"] - .028)
            B.add("vln", violins_short(e["m"], e["d"] * .5, e["v"] * .6, b * 3 + i), e["t"] - .012)          # the bite of every step
            B.add("vln_low", violin_sing(e["m"] - 12, e["d"] * .85, e["v"], b * 5 + i + 7, None, .8, .6, 0.), e["t"] - .026)
            if b >= 6:
                B.add("pno_mel", grand(e["m"] - 12, e["d"] * .8, e["v"] * .8, i), e["t"])
        # ---- the church bell, far off, at the head of each phrase
        if f == "A":
            B.add("bell", church_bell(nn("E4"), .9, b, 1.3), C.t(b, 0))
    B.add("impact", boom(49., .75, 1.), C.t(0))
    B.add("impact", crash(.36, 4, .45), C.t(0))
    B.add("timp", st(kit("timp", 1., 3, .3), 0.), C.t(0))
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator: first the violins alone over tolling low piano and one distant bell,
    then the harpsichord begins to count threes and runs down into the drop"""
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, l), m=nn(x), v=v) for s, l, x, v in ((12, 2, "B4", .9), (14, 1, "D#5", .95), (15, 1, "F#5", 1.))]
    for i, e in enumerate(up):
        B.add("i_vln", violin_sing(e["m"], e["d"] * .95, e["v"], i + 3, None, 1., .6, 0.), max(e["t"] - .02, 0.))
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for k, bar in enumerate((-2, -1)):
        f = "AB"[k]
        for i, e in enumerate(line(C, bar, LEAD[f])):
            long = e["l"] >= 3
            B.add("i_vln", violin_sing(e["m"], e["d"] * (.96 if long else .85), e["v"], k * 9 + i, None, 1., .7, .14 if long else 0.), e["t"] - .030)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
        chords = HARM[f].split()
        for beat in (0, 2):
            r = ROOT[chords[beat]]
            r += 12 if r < 36 else 0
            B.add("i_low", grand(r, C.d(bar, beat * 4, 7), .9, beat + k), C.t(bar, beat * 4))
            B.add("i_low", grand(r + 12, C.d(bar, beat * 4, 7), .7, beat + k + 1), C.t(bar, beat * 4) + .006)
    x = [nn(y) for y in PAH["B7"].split()]
    for start in (0, 3, 6, 9):
        for j in range(3):
            B.add("i_harpsi", harpsi(x[j], C.d(-1, start + j, 1.2), (.8, .55, .65)[j], start + j, .2), C.t(-1, start + j))
    B.add("i_bell", church_bell(nn("E4"), 1., 12, 2.2), 0.)
    for j, x_ in enumerate(("B5", "A5", "F#5", "D#5", "B4", "A4", "F#4", "D#4")):     # the harpsichord tumbles into the drop
        B.add("i_run", harpsi(nn(x_), .09, .55 + .05 * j, j, .3), C.t(-1, 12 + j / 2))
    for j, s in enumerate((12, 13, 14, 15)):
        B.add("i_run", st(kit("timp", .3 + .2 * j, j, .3), 0.), C.t(-1, s))
    B.add("i_sw", swell(C.beat, 1., 15), C.t(-1, 12))


SPEC = {
    "_": dict(t60=1.5),
    "kick": dict(l=-11.6, soft=10),
    "bass": dict(l=-11.6, hp=30, mono=1, soft=10, dip=(.88, .045, .07), eq=(("peak", 190, .8, 1.5), ("highshelf", 1500, .7, -2.))),
    "clap": dict(l=-19.0, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13, hall=-20),
    "hats": dict(l=-29.0, soft=9, hp=5000, eq=(("highshelf", 10500, .7, -3.),)),
    "ohat": dict(l=-27.5, soft=10, hp=4500, eq=(("highshelf", 10500, .7, -3.),), room=-18),
    "shaker": dict(l=-33, hp=3800),
    "tamb": dict(l=-31, hp=2500, room=-14),
    "rim": dict(l=-30, soft=10, hp=300, room=-12, echo=-19),
    "timp": dict(l=-26, hp=40, hall=-12),
    "snare": dict(l=-24, soft=10, hp=150, room=-10, hall=-16),
    "ost": dict(l=-18.0, hp=190, soft=10, degrit=8, wide=3., eq=(("peak", 350, .8, -2.), ("peak", 2400, .9, 1.), ("highshelf", 6500, .7, -3.)), dip=(.35, .02, .08), room=-15, hall=-19),
    "harpsi": dict(l=-23.0, hp=250, soft=10, wide=3., eq=(("peak", 3200, .9, -2.5), ("highshelf", 6500, .7, -4.)), dip=(.2, .02, .07), room=-15, hall=-18),
    "piano": dict(l=-21.5, hp=40, soft=10, eq=(("peak", 280, .8, -2.), ("peak", 1600, .8, 1.5)), dip=(.55, .03, .11), room=-14, hall=-18),
    "piano_hi": dict(l=-27.0, hp=220, hall=-13, room=-14),
    "pno_mel": dict(l=-21.0, hp=200, soft=10, hall=-15),
    "vln": dict(l=-12.0, hp=330, soft=10, degrit=10, eq=(("peak", 500, .8, -1.), ("peak", 1500, .9, 1.), ("peak", 3300, .8, -3.), ("highshelf", 5200, .7, -3.5)), dip=(.14, .02, .06), hall=-13, room=-16, echo=-23),
    "vln_low": dict(l=-19.0, hp=220, soft=10, degrit=9, wide=2.5, eq=(("highshelf", 5000, .7, -3.),), dip=(.18, .02, .07), hall=-14),
    "bell": dict(l=-25.0, hp=200, lp=4200, hall=-7),
    "impact": dict(l=-24, soft=8, hp=30),
    # under the narrator
    "i_vln": dict(l=-18.0, hp=300, soft=10, degrit=9, eq=(("highshelf", 5600, .7, 1.),), hall=-8, echo=-20),
    "i_harpsi": dict(l=-22.5, hp=190, eq=(("highshelf", 6000, .7, -2.),), hall=-12, room=-15),
    "i_low": dict(l=-21.5, hp=60, hall=-10),
    "i_bell": dict(l=-21.0, hp=150, lp=4200, hall=-7),
    "i_run": dict(l=-23.0, hp=140, soft=10, hall=-13),
    "i_sw": dict(l=-31, hp=600),
}
