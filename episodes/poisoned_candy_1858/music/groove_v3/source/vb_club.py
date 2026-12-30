"""V3B DARK VICTORIAN CLUB: a deep rolling sixteenth bass under a heavy club kick, staccato strings on a 3+3+2
figure, harpsichord stabs off the beat, held violas and cellos in the dark behind them. The rubbery synth and most of
the sweetness are gone; the box still asks, short violins and a low clarinet answer."""
from gv_common import *

NAME = "POISONED_CANDY_V3B_VICTORIAN_CLUB"
LUFS = -10.3
CEILING = -2.8
MUSIC = -17.4             # under the narrator: a little lower than the approved cut, so the new pulse never hides him

# rolling bass: the three sixteenths after each kick, the second one accented; every other bar walks into the next
def _roll(tail):
    out = []
    for beat in range(3):
        base = beat * 4
        out += [(base + 1, .9, "R", .58), (base + 2, .9, "R", 1.0), (base + 3, .9, "R", .70)]
    return tuple(out) + tail


ROLL = _roll(((13, .9, "R", .60), (14, .9, "R", 1.0), (15, .9, "R", .72)))
WALK = _roll(((13, .9, "O", .62), (14, .9, "7", .95), (15, .9, "A", .85)))
CLIMB = _roll(((13, .9, "5", .66), (14, .9, "O", .95), (15, .9, "7", .84)))
RIFFS = (ROLL, WALK, ROLL, WALK, ROLL, CLIMB, ROLL, WALK, ROLL, WALK, ROLL, CLIMB, ROLL, WALK)

# the club's variation of the tune: in bar 4 (10.59 s) the box falls to a Gb over the C chord
VARIATION = {4: "0 3 Ab5 | 3 1 C6 .85 | 4 4 F5 | 8 3 Gb5 | 11 1 Bb5 .9 | 12 4 E5 .95"}

LAYERS = (("bass", lambda m, d, v: roll_bass(m, d, v), 0, 1.0), ("bassmid", lambda m, d, v: donk_bass(m, d, v), 12, .8))


def pulse(B):
    """under the narrator: a slow club kick heard through the floor, one low cello breath per bar"""
    k = kick(46, 80, 200, .024, .006, .05, .09, .32, 1.6, .0, .0, "gvB_i")
    for bar in (-2, -1):
        for s in (0, 4, 8, 12):
            B.add("i_pulse", k if s % 8 == 0 else .6 * k, C.t(bar, s))
    for bar, x in ((-2, "F2"), (-1, "Db2")):
        B.add("i_drone", strings_long(nn(x), C.d(bar, 0, 15), 1., bar + 3, att=.4, rel=.3), C.t(bar, 0))


def box_inst(B, e, i, b):
    gate = e["d"] * (.72 if e["l"] <= 2 else .62)
    B.add("mbox", musicbox(e["m"], e["v"], b * 7 + i, .34), e["t"])
    B.add("harpsi_lead", harpsi(e["m"] - 12, gate, e["v"], i + b, .3), e["t"] + .002)
    B.add("psalt", psaltery(e["m"] - 12, e["v"], i, min(e["d"], .3)), e["t"] + .005)


def ans_inst(B, e, i, b):
    d = max(min(e["d"] * .8, .4), .12)
    B.add("vln", violins_short(e["m"], d, e["v"], b + i), e["t"] - .008)
    B.add("lead", clarinet(e["m"] - 12, e["d"] * .72, e["v"] * .85, b + i), e["t"] - .006)


def play():
    B = Bus(C.n)
    k = kick(47, 108, 340, .027, .006, .060, .088, .36, 2.4, .36, .17, "gvB")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        play_bass(B, b, RIFFS[b], LAYERS, gate=.92)
        layer2 = b >= 2
        layer3 = b >= 4
        fill = b in (3, 5, 9, 11)
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 20, real=.45, snare=1.0), C.t(b, s))
            B.add("snare", st(kit("sn", .95, b * 2 + s // 4, 0, 170, .09), 0.), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.34, .20, .58, .24)[s % 4]
            B.add("hats", st(hat(v, s + b + 9, tone=.98), -.3 if s % 2 else .3), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(.62, s + b, True, .96), .2), C.t(b, s))
        for s, v in grid(".......6......4." if b % 2 == 0 else ".4.....6.....6.5"):
            B.add("rim", st(kit("cross", v, s + b, 2), -.25), C.t(b, s))
        # strings: short bows close to the bridge on 3+3+2, the chord's root and fifth
        for s in (0, 3, 6, 8, 11, 14):
            r = root(chord(b, s))
            a = .95 if s in (0, 8) else .8
            B.add("strings", strings_short(r + 12, a, b + s, .11), C.t(b, s) - .006)
            B.add("strings", strings_short(r + 19, a * .75, b + s + 1, .11), C.t(b, s) - .006)
        if layer2:                                          # a second bow figure above, and an organ-dark held line
            for s in (2, 6, 10, 14):
                ch = chord(b, s)
                notes = [nn(x) for x in CHORD[ch].split()]
                B.add("vstab", violins_short(notes[2] + 12, .13, .8, b + s), C.t(b, s) - .006)
                B.add("vstab", violins_short(notes[1] + 12, .13, .6, b + s + 3), C.t(b, s) - .004)
        for s in (0, 8):                                     # held violas / cellos in the dark, breathing with the kick
            ch = chord(b, s)
            for j, x in enumerate(CHORD[ch].split()[:2]):
                B.add("dark", strings_long(nn(x) - 12, C.d(b, s, 7.6), .8, b + j + s, att=.03, rel=.12), C.t(b, s))
        for s in (3, 6, 11, 14):                             # harpsichord stabs, off the beat
            ch = chord(b, s)
            for j, x in enumerate(CHORD[ch].split()):
                B.add("harpsi", harpsi(nn(x), C.d(b, s, .8), .9 if s in (6, 14) else .7, b + s + j, .25), C.t(b, s) + .004 * j)
        if layer3:
            for s in (7, 15):
                for j, x in enumerate(CHORD[chord(b, s)].split()[1:]):
                    B.add("harpsi", harpsi(nn(x) + 12, C.d(b, s, .7), .6, b + s + j, .15), C.t(b, s))
            for s in (1, 5, 9, 13):
                B.add("tamb", st(kit("tamb", .5, b + s), .4), C.t(b, s))
        if fill:
            for s, v, p in ((12, .55, -4), (13, .66, -4), (14, .78, -6), (15, .92, -8)):
                B.add("fill", st(kit("timp", v, s + b, p, 0, None, .22), (-.25, .25)[s % 2]), C.t(b, s))
                B.add("fill", st(kit("sn", v * .75, s + b + 3, 0, 200, .07), .15), C.t(b, s + .5))
        melody(B, b, box_inst, ans_inst, VARIATION)
        choir(B, b)
    for s, v, p in ((13, .6, -4), (14, .78, -6), (15, .95, -8)):   # timpani pickup into the drop, after the last word
        B.add("fill", st(kit("timp", v, s, p, 0, None, .2), (-.2, .2)[s % 2]), C.t(-1, s))
    bells_and_drop(B)
    opening(B, pulse)
    return B


SPEC = dict(BASE)
SPEC.update({
    "kick": dict(l=-10.4, soft=10, eq=(("peak", 55, 1.0, 1.0),)),
    "bass": dict(l=-14.2, hp=30, mono=1, soft=10, dip=(.95, .045, .12), eq=(("peak", 100, .9, 1.0), ("highshelf", 1500, .7, -3.))),
    "bassmid": dict(l=-20.5, hp=150, lp=2200, mono=1, soft=10, dip=(.9, .03, .10)),
    "clap": dict(l=-18.5, soft=13, hp=170, eq=(("highshelf", 6500, .7, -2.5),), room=-12),
    "snare": dict(l=-21.0, soft=10, hp=160, room=-13),
    "hats": dict(l=-29.0, soft=9, hp=5800, eq=(("highshelf", 11000, .7, -4.),)),
    "ohat": dict(l=-27.0, soft=10, hp=5000, eq=(("highshelf", 10000, .7, -3.),)),
    "rim": dict(l=-29, soft=10, hp=300, room=-10, echo=-18),
    "tamb": dict(l=-31, soft=10, hp=2500, eq=(("highshelf", 10000, .7, -3.),)),
    "fill": dict(l=-20, soft=10, hp=60, room=-11, hall=-16),
    "strings": dict(l=-21.5, hp=170, soft=10, wide=2., degrit=10, eq=(("peak", 350, .8, -1.5), ("highshelf", 6000, .7, -3.)), room=-14, dip=(.35, .02, .09)),
    "vstab": dict(l=-25.0, hp=350, soft=10, wide=2., degrit=14, eq=(("highshelf", 6500, .7, -3.),), room=-14, echo=-18),
    "dark": dict(l=-26.0, hp=140, lp=2600, wide=2., degrit=10, hall=-12, dip=(.55, .02, .14)),
    "harpsi": dict(l=-25.0, hp=280, soft=10, wide=2., room=-14, hall=-17, eq=(("highshelf", 7000, .7, -3.),), dip=(.2, .02, .07)),
    "harpsi_lead": dict(l=-16.8, hp=260, soft=10, wide=1.5, eq=(("peak", 2500, .9, -1.5), ("highshelf", 7000, .7, -3.)), dip=(.2, .02, .07), hall=-17, echo=-21),
    "mbox": dict(l=-17.2, hp=380, soft=10, wide=2., eq=(("peak", 3200, .9, -3.), ("highshelf", 7000, .7, -4.)), hall=-13, echo=-21),
    "psalt": dict(l=-21.5, hp=300, soft=10, hall=-15),
    "vln": dict(l=-13.6, hp=280, soft=10, wide=2., degrit=14, eq=(("peak", 450, .8, -1.), ("peak", 3000, .9, -2.), ("highshelf", 7000, .7, -3.)), hall=-14, echo=-19, dip=(.18, .02, .08)),
    "lead": dict(l=-14.2, hp=180, soft=10, eq=(("peak", 1500, .9, 1.0), ("highshelf", 5500, .7, -3.)), hall=-15),
    "i_pulse": dict(l=-27.0, hp=42, lp=150, soft=10),
    "i_drone": dict(l=-36, hp=80, lp=600, hall=-12),
})
