"""V3A BOUNCY DARK CARNIVAL (the client's preferred direction): the same tune and music box, a new rubber bass that
pops octaves and runs short pickups into beats 1 and 3, a punchy floor kick, crisp claps, open hats on every off-beat,
shuffled sixteenths, and a barrel organ that winks from the corner of the fair."""
from gv_common import *

NAME = "POISONED_CANDY_V3A_BOUNCY_CARNIVAL"
LUFS = -10.3
CEILING = -2.8
MUSIC = -17.4             # under the narrator: a little lower than the approved cut, so the new pulse never hides him

# bass riffs: (step, length, code, velocity). Never on a kick step: the bass answers the floor.
A1 = ((2, 1.25, "R", 1.0), (3, .8, "O", .72), (6, 1.25, "R", .95), (7, .8, "5", .66),
      (10, 1.25, "R", 1.0), (11, .8, "O", .72), (14, 1.1, "7", .86), (15, .8, "A", .74))
A2 = ((2, 1.25, "R", 1.0), (3, .8, "O", .70), (5, .8, "5", .62), (6, 1.25, "R", .90), (9, .6, "R", .46),
      (10, 1.25, "O", .92), (11, .8, "R", .70), (13, .8, "3", .74), (14, 1.1, "5", .86), (15, .8, "A", .76))
A3 = ((1, .6, "R", .46), (2, 1.15, "R", 1.0), (3, .8, "O", .76), (6, 1.15, "R", .95), (7, .8, "O", .66),
      (9, .6, "R", .5), (10, 1.15, "R", 1.0), (11, .8, "5", .76), (13, .8, "7", .74), (14, 1.0, "O", .88), (15, .8, "A", .76))
A4 = ((2, 1.15, "R", 1.0), (3, .8, "O", .76), (5, .8, "7", .68), (6, 1.0, "O", .80), (7, .8, "R", .60),
      (10, 1.15, "R", 1.0), (11, .8, "O", .74), (12.5, .6, "5", .5), (13, .8, "7", .74), (14, 1.0, "5", .86), (15, .8, "A", .80))
RIFFS = (A1, A2, A1, A2, A3, A4, A3, A4, A1, A2, A3, A4, A3, A4)
# the carnival's sly answer: a lower-neighbour turn at the very end of the bar, on the chord it leads out of
SLY = {"Fm": ("C6", "B5", "C6"), "C7": ("Db6", "C6", "Bb5"), "Db": ("Ab5", "G5", "Ab5"), "Bbm": ("F5", "E5", "F5")}

LAYERS = (("bass", lambda m, d, v: sub808(m, d, v), 0, 1.0), ("bassmid", lambda m, d, v: bounce_bass(m, d, v), 12, .92))


def pulse(B):
    """under the narrator: a heartbeat from behind the wall (muffled kick) and a brush of shaker, very low"""
    k = kick(50, 70, 180, .022, .006, .04, .07, .28, 1.4, .0, .0, "gvA_i")
    for bar in (-2, -1):
        for s in (0, 8):
            B.add("i_pulse", k, C.t(bar, s))
        if bar == -1:
            for s in (4, 12):
                B.add("i_pulse", .7 * k, C.t(bar, s))
        for s in (2, 6, 10, 14):
            B.add("i_shk", st(shaker(.5, s + bar + 5), .5), C.t(bar, s))


def box_inst(B, e, i, b):
    gate = e["d"] * (.78 if e["l"] <= 2 else .7)
    B.add("mbox", musicbox(e["m"], e["v"], b * 7 + i, .46), e["t"])
    B.add("mbox", musicbox(e["m"] - 12, e["v"] * .5, b * 7 + i + 2, .4, 1.4, .0), e["t"] + .006)
    B.add("psalt", psaltery(e["m"] - 12, e["v"], i, min(e["d"], .35)), e["t"] + .003)
    B.add("pluck_q", pluck_lead(e["m"] - 12, gate, e["v"] * .9, i + b), e["t"])


def ans_inst(B, e, i, b):
    gate = e["d"] * (.78 if e["l"] <= 2 else .7)
    B.add("lead", clarinet(e["m"], gate, e["v"], b + i), e["t"] - .006)
    B.add("lead", pluck_lead(e["m"] - 12, gate, e["v"] * .7, b + i), e["t"])
    B.add("lead_box", musicbox(e["m"] + 12, e["v"] * .8, b * 7 + i, .26), e["t"] + .004)


def play():
    B = Bus(C.n)
    k = kick(51, 92, 320, .022, .006, .052, .070, .32, 2.2, .44, .22, "gvA")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        play_bass(B, b, RIFFS[b], LAYERS)
        layer2 = b >= 2                      # 7.06 s: tambourine, organ, the sly turn
        layer3 = b >= 4                      # 10.59 s: sixteenth tambourine, harpsichord 3+3+2, harder hats
        fill = b in (3, 5, 9, 11)            # the last beat of the bar hands over
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 60, real=.7, snare=.55), C.t(b, s))
            B.add("snap", st(kit("snap", .9, b * 2 + s, 0, 700), .3), C.t(b, s) - .006)
            B.add("snare", st(kit("sn", .72, b * 2 + s // 4, 0, 200, .07), -.1), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.46, .28, 0., .40)[s % 4]
            if v:
                B.add("hats", st(hat(v, s + b + 5, tone=1.08), -.35 if s % 2 else .25), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(1.0 if s in (6, 14) else .9, s + b, True, 1.06), .24), C.t(b, s))
            # shuffled sixteenths: the second and fourth of each beat lean late
            late = .010 if s % 2 else 0.
            B.add("shaker", st(shaker((.40, .62, .34, .80)[s % 4], s + b + 3), .6), C.t(b, s) + late - .004)
        for s, v in grid("...6..5....6...." if b % 2 == 0 else "...6..5....6..45"):
            B.add("wood", st(kit("wood", v, s + b, 4), (-.5, .5)[s % 2]), C.t(b, s))
        if layer2:
            for s in (2, 6, 10, 14):
                B.add("tamb", st(kit("tamb", .72, b + s), .45), C.t(b, s))
            for s in (7, 15):
                B.add("tamb", st(kit("tamb", .4, b + s + 1), .45), C.t(b, s))
            for s in (6, 14):                 # the barrel organ's "pah", dry and low
                ch = chord(b, s)
                for j, x in enumerate(CHORD[ch].split()):
                    B.add("organ", carousel(nn(x), C.d(b, s, 1.1), .9, j + b, .08, .28), C.t(b, s))
            ch = chord(b, 14)
            for j, x in enumerate(SLY[ch]):
                B.add("sly", carousel(nn(x), C.d(b, 13 + j, .9), .9, j + b * 3, .45, .30), C.t(b, 13 + j))
        if layer3:
            for s in (1, 5, 9, 13):
                B.add("tamb", st(kit("tamb", .42, b + s + 2), .45), C.t(b, s))
            for s in (0, 3, 6, 8, 11, 14):
                ch = chord(b, s)
                notes = CHORD[ch].split()
                for j, x in enumerate(notes[1:]):
                    B.add("harpsi", harpsi(nn(x) + 12, C.d(b, s, .9), .8 if s in (0, 8) else 1.0, b + s + j, .2), C.t(b, s) + .004 * j)
        if fill:
            for s, v, p in ((13, .60, 5), (14, .72, 2), (15, .9, -1)):
                B.add("fill", st(kit("tom_l", v, s + b, p), (-.3, .3)[s % 2]), C.t(b, s))
                B.add("fill", st(kit("sn", v * .7, s + b + 4, 0, 220, .08), .2), C.t(b, s + .5))
        melody(B, b, box_inst, ans_inst)
        choir(B, b)
    for s, v, p in ((14, .8, 1), (15, .95, -3)):          # two-hit pickup into the drop, after the last word
        B.add("fill", st(kit("tom_l", v, s, p), -.2 if s == 14 else .2), C.t(-1, s))
        B.add("fill", st(kit("sn", v * .6, s, 0, 200, .07), 0.), C.t(-1, s))
    bells_and_drop(B)
    opening(B, pulse)
    return B


SPEC = dict(BASE)
SPEC.update({
    "kick": dict(l=-10.6, soft=10),
    "bass": dict(l=-13.4, hp=30, mono=1, soft=10, dip=(.92, .030, .075), eq=(("peak", 160, .8, 1.0), ("highshelf", 1400, .7, -2.))),
    "bassmid": dict(l=-18.0, hp=130, lp=3200, mono=1, soft=10, dip=(.85, .025, .070), eq=(("peak", 700, .9, 1.5),)),
    "clap": dict(l=-19.0, soft=13, hp=180, eq=(("highshelf", 6500, .7, -2.5),), room=-14),
    "snap": dict(l=-27, soft=10, hp=700, room=-14, echo=-21),
    "snare": dict(l=-23, soft=10, hp=190, room=-16),
    "hats": dict(l=-28.5, soft=9, hp=5500, eq=(("highshelf", 11000, .7, -3.),)),
    "ohat": dict(l=-25.0, soft=10, hp=4800, eq=(("highshelf", 10500, .7, -3.),)),
    "shaker": dict(l=-32, hp=4000, eq=(("highshelf", 11000, .7, -3.),)),
    "wood": dict(l=-27.0, soft=10, hp=400, room=-14, echo=-19),
    "tamb": dict(l=-30, soft=10, hp=2500, eq=(("highshelf", 10500, .7, -3.),), room=-18),
    "fill": dict(l=-22, soft=10, hp=90, room=-13),
    "organ": dict(l=-27.5, hp=220, lp=3600, wide=2., hall=-16, dip=(.3, .02, .1)),
    "sly": dict(l=-25.0, hp=500, lp=5200, hall=-13, echo=-16),
    "harpsi": dict(l=-26.0, hp=320, soft=10, wide=2., room=-14, hall=-17, eq=(("highshelf", 7000, .7, -2.),)),
    "mbox": dict(l=-15.5, hp=350, soft=10, wide=2., eq=(("peak", 3200, .9, -2.), ("highshelf", 7500, .7, -3.)), dip=(.08, .02, .06), hall=-15, echo=-21, room=-18),
    "psalt": dict(l=-21.0, hp=300, soft=10, hall=-16),
    "pluck_q": dict(l=-14.0, hp=180, soft=10, eq=(("peak", 500, .8, -2.), ("peak", 1800, .9, 1.0), ("highshelf", 5500, .7, -4.)), dip=(.3, .02, .09), hall=-17, echo=-20, wide=3.),
    "lead": dict(l=-12.3, hp=200, soft=10, eq=(("peak", 450, .8, -1.5), ("peak", 1500, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.24, .02, .08), hall=-17, echo=-20, wide=2.),
    "lead_box": dict(l=-25.5, hp=700, eq=(("highshelf", 7000, .7, -3.),), hall=-12),
    "i_pulse": dict(l=-27.0, hp=45, lp=170, soft=10),
    "i_shk": dict(l=-36, hp=4500, lp=9000),
})
