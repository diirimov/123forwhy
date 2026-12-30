"""V3C INFECTIOUS GROOVE: the KURU / TETANUS principles on candy-shop instruments. The bass is a call (beats 1-2) and
an answer (beats 3-4) of short wooden bounces with octave pops; a frame drum walks with the kick; woodblock and low tom
talk in threes against it; the tune asks and a harpsichord or psaltery answers in the gaps. Victorian tavern and fair
percussion only (frame drum, woodblock, low tom, tambourine, shaker, snaps): nothing from the jungle."""
from gv_common import *

NAME = "POISONED_CANDY_V3C_INFECTIOUS_GROOVE"
LUFS = -10.3
CEILING = -2.8
MUSIC = -17.4             # under the narrator: a little lower than the approved cut, so the new pulse never hides him

C1 = ((2, 1.0, "R", 1.0), (3, .7, "R", .6), (5, .9, "O", .84), (7, .8, "7", .7),
      (10, 1.0, "R", .98), (11, .7, "R", .55), (13, .9, "5", .84), (14, .7, "O", .7), (15, .7, "A", .8))
C2 = ((2, 1.0, "R", 1.0), (3, .7, "R", .6), (5, .9, "O", .84), (6, .7, "R", .55),
      (9, .9, "5", .8), (11, .8, "3", .74), (13, .9, "O", .86), (15, .7, "A", .82))
C3 = ((2, 1.0, "R", 1.0), (3, .7, "O", .74), (5, .9, "7", .76), (6, .9, "O", .72), (7, .7, "R", .5),
      (10, 1.0, "R", 1.0), (11, .7, "O", .72), (13, .9, "7", .8), (14, .9, "5", .84), (15, .7, "A", .86))
C4 = ((2, 1.0, "R", 1.0), (3, .7, "R", .6), (5, .9, "O", .84), (7, .8, "5", .7),
      (9, .9, "7", .72), (10, .9, "O", .8), (11, .7, "7", .6), (13, .9, "5", .8), (14, .9, "3", .78), (15, .7, "A", .9))
RIFFS = (C1, C2, C1, C2, C3, C4, C3, C4, C1, C2, C3, C4, C3, C4)
# short answers, on the chord they sit on, a skip taken from the tune (up a third, down a fifth) turned around
ECHO = {"Fm": ("C6", "Eb6", "Ab5"), "C7": ("Bb5", "C6", "E5"), "Db": ("Ab5", "C6", "F5"), "Bbm": ("F5", "Db6", "Bb5")}

LAYERS = (("bass", lambda m, d, v: sub808(m, d, v), 0, .82), ("bassmid", lambda m, d, v: donk_bass(m, d, v), 12, 1.0),
          ("basswood", lambda m, d, v: pizz(m, v, int(m), 0., 0., d + .1), 0, .9))


def pulse(B):
    """under the narrator: a muted frame drum on the beat, a soft woodblock on the off-beats"""
    for bar in (-2, -1):
        for s in (0, 8):
            B.add("i_pulse", st(kit("frame_m", .55, s + bar + 3), 0.), C.t(bar, s))
        if bar == -1:
            for s in (4, 12):
                B.add("i_pulse", st(kit("frame_m", .4, s), 0.), C.t(bar, s))
        for s in (6, 14):
            B.add("i_wood", st(kit("wood", .35, s + bar, -3), .4), C.t(bar, s))


def box_inst(B, e, i, b):
    gate = e["d"] * (.72 if e["l"] <= 2 else .64)
    B.add("mbox", musicbox(e["m"], e["v"], b * 7 + i, .42), e["t"])
    B.add("psalt", psaltery(e["m"] - 12, e["v"], i, min(e["d"], .32)), e["t"] + .003)
    B.add("pluck_q", pluck_lead(e["m"] - 12, gate, e["v"] * .75, i + b), e["t"])


def ans_inst(B, e, i, b):
    gate = e["d"] * (.72 if e["l"] <= 2 else .66)
    B.add("lead", clarinet(e["m"], gate, e["v"], b + i), e["t"] - .006)
    B.add("harpsi_lead", harpsi(e["m"] - 12, gate, e["v"] * .85, i + b, .25), e["t"] + .002)


def play():
    B = Bus(C.n)
    k = kick(50, 92, 310, .022, .006, .048, .062, .28, 2.0, .40, .34, "gvC")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        play_bass(B, b, RIFFS[b], LAYERS, gate=.84)
        layer2 = b >= 2
        layer3 = b >= 4
        fill = b in (3, 5, 9, 11)
        for s in (0, 4, 8, 12):                              # the frame drum walks with the kick
            B.add("frame", st(kit("frame", .82 if s % 8 == 0 else .68, b + s), 0.), C.t(b, s) + .002)
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 40, real=.95, snare=.4), C.t(b, s))
            B.add("snap", st(kit("snap", .9, b * 2 + s, 0, 700), -.3), C.t(b, s) - .005)
            B.hit("clap", C.t(b, s))
        for s in range(16):
            late = .009 if s % 2 else 0.
            B.add("shaker", st(shaker((1.0, .45, .8, .55)[s % 4] * .7, s + b + 3), .55), C.t(b, s) + late - .004)
            if s % 4 == 2:
                B.add("ohat", st(hat(.75, s + b, True, 1.02), .3), C.t(b, s))
        # woodblock: three against the four (3+3+2+3+3+2 laid across one bar as 0 3 6 . 10 13)
        for s, v in grid("9..6..7...8..5.." if b % 2 == 0 else "9..6..7...8..567"):
            B.add("wood", st(kit("wood", v, s + b, 2 if s % 2 == 0 else -3), (-.55, .55)[s % 2]), C.t(b, s))
        for s, v, p in ((7, .7, 3), (15, .55, -2)) if b % 2 == 0 else ((7, .6, 3), (14, .7, 0), (15, .78, -3)):
            B.add("tom", st(kit("tom_l", v, s + b, p), -.35), C.t(b, s))
        for s in (2, 6, 10, 14):                             # pizzicato "pah" on every off-beat
            ch = chord(b, s)
            for j, x in enumerate(CHORD[ch].split()):
                B.add("pizzpah", st(harp_pluck(nn(x), .75, s + j, .28).mean(1), (-.55, 0., .55)[j]), C.t(b, s) + .004 * j)
        if layer2:
            for s in (2, 6, 10, 14):
                B.add("tamb", st(kit("tamb", .7, b + s), .45), C.t(b, s))
            for s in (5, 13):
                B.add("tamb", st(kit("tamb", .42, b + s + 1), .45), C.t(b, s))
            ch = chord(b, 14)                                # call and response: a three-note reply closes the bar
            for j, x in enumerate(ECHO[ch]):
                B.add("echo_v", harpsi(nn(x), C.d(b, 13 + j, .9), 1., b + j, .2), C.t(b, 13 + j))
                B.add("echo_v", psaltery(nn(x) - 12, .7, j + b, .25), C.t(b, 13 + j) + .004)
        if layer3:
            for s in (3, 7, 11, 15):
                B.add("stomp", st(kit("cross", .55, s + b, -2), .35), C.t(b, s))
            for s in (0, 3, 6, 8, 11, 14):
                ch = chord(b, s)
                B.add("organ", carousel(nn(CHORD[ch].split()[2]), C.d(b, s, .9), .85, s + b, .12, .24), C.t(b, s))
        if fill:
            for s, v, p in ((12, .55, 4), (13, .65, 2), (14, .8, 0), (15, .94, -3)):
                B.add("fill", st(kit("tom_l", v, s + b + 2, p), (-.3, .3)[s % 2]), C.t(b, s))
                B.add("fill", st(kit("wood", v * .7, s + b, -1), .4), C.t(b, s + .5))
        melody(B, b, box_inst, ans_inst)
        choir(B, b)
    for s, v, p in ((13, .55, 3), (14, .75, 0), (15, .95, -3)):    # tom and woodblock pickup into the drop
        B.add("fill", st(kit("tom_l", v, s, p), (-.3, .3)[s % 2]), C.t(-1, s))
        B.add("fill", st(kit("wood", v * .7, s, -1), .35), C.t(-1, s))
    bells_and_drop(B)
    opening(B, pulse)
    return B


SPEC = dict(BASE)
SPEC.update({
    "kick": dict(l=-11.2, soft=10),
    "frame": dict(l=-20.5, soft=10, hp=55, lp=5000, room=-16),
    "bass": dict(l=-13.6, hp=30, mono=1, soft=10, dip=(.92, .030, .080)),
    "bassmid": dict(l=-15.5, hp=110, lp=3200, mono=1, soft=10, dip=(.85, .025, .070), eq=(("peak", 600, .8, 1.5),)),
    "basswood": dict(l=-22.0, hp=90, lp=3000, mono=1, soft=10, dip=(.5, .02, .07)),
    "clap": dict(l=-18.5, soft=13, hp=180, eq=(("highshelf", 6500, .7, -2.5),), room=-12),
    "snap": dict(l=-26, soft=10, hp=700, room=-13, echo=-21),
    "shaker": dict(l=-30.5, hp=3800, eq=(("highshelf", 11000, .7, -3.),)),
    "ohat": dict(l=-27.5, soft=10, hp=4800, eq=(("highshelf", 10000, .7, -3.),)),
    "wood": dict(l=-22.5, soft=10, hp=350, room=-13, echo=-21),
    "tom": dict(l=-23.0, soft=10, hp=70, room=-14),
    "tamb": dict(l=-29, soft=10, hp=2500, eq=(("highshelf", 10500, .7, -3.),), room=-17),
    "stomp": dict(l=-29, soft=10, hp=250, room=-13),
    "fill": dict(l=-20.5, soft=10, hp=80, room=-12),
    "pizzpah": dict(l=-24.5, hp=250, wide=2., room=-15, hall=-18, dip=(.2, .02, .06)),
    "organ": dict(l=-28.0, hp=300, lp=3800, hall=-15),
    "echo_v": dict(l=-21.0, hp=350, soft=10, wide=2., room=-14, echo=-17, hall=-16, eq=(("highshelf", 7500, .7, -3.),)),
    "mbox": dict(l=-14.8, hp=350, soft=10, wide=2., eq=(("peak", 3200, .9, -2.), ("highshelf", 7500, .7, -3.)), hall=-15, echo=-21, room=-18),
    "psalt": dict(l=-21.0, hp=300, soft=10, hall=-16),
    "pluck_q": dict(l=-15.5, hp=200, soft=10, eq=(("peak", 500, .8, -2.), ("highshelf", 5500, .7, -4.)), dip=(.3, .02, .09), hall=-18, echo=-21, wide=2.),
    "lead": dict(l=-11.6, hp=200, soft=10, eq=(("peak", 450, .8, -1.5), ("peak", 1500, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.2, .02, .07), hall=-17, echo=-20, wide=2.),
    "harpsi_lead": dict(l=-20.0, hp=300, soft=10, room=-15, eq=(("highshelf", 7000, .7, -3.),)),
    "i_pulse": dict(l=-27.5, hp=50, lp=300, soft=10),
    "i_wood": dict(l=-33, hp=400, room=-14),
})
