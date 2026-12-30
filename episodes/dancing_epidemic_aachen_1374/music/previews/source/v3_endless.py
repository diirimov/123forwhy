"""V3 THE ENDLESS DANCE: 138 BPM, A minor with a raised fourth (D sharp). The tune is asked on A and answered a step higher, and never comes to rest; from bar 5 it leaps to the
upper octave and a reed pipe sings a long line across it. Galloping frame drums (long-short-short), stamping town, claps that double up, a syncopated bass that jumps the octave."""
from aachen import *

NAME, BPM = "AACHEN_V3_THE_ENDLESS_DANCE", 138
C = Clock(BPM, 12, 12, .52)
LUFS = -10.6
A1 = "0 2 A4 1. | 2 1 C5 .85 | 3 2 E5 1. g | 5 1 D#5 .8 | 6 2 E5 .9 | 8 1 A5 1. | 11 2 F5 1. | 13 1 E5 .8 | 14 1 D5 .85 | 15 1 C5 .85"
A2 = "0 2 B4 1. | 2 1 D5 .85 | 3 2 F5 1. g | 5 1 E5 .8 | 6 2 F5 .9 | 8 1 B5 1. | 11 2 G#5 1. | 13 1 F5 .8 | 14 2 E5 .9"
R1 = "0 2 A5 1. | 2 1 A5 .7 | 3 3 E5 1. g | 6 2 C6 1. | 8 3 B5 .9 | 11 2 F5 1. | 14 2 E5 .9"
R2 = "0 2 B5 1. | 2 1 B5 .7 | 3 3 F5 1. g | 6 2 D6 1. | 8 3 C6 .9 | 11 2 G#5 1. | 14 2 E5 .9"
FORM = [(A1, "Am"), (A2, "E7"), (A1, "Am"), (A2, "E7"),
        (R1, "Am"), (R2, "E7"), (R1, "Am"), (R2, "E7"),
        (R1, "Am"), (R2, "E7"), (R1, "Am"), (R2, "E7")]
PIPE = dict(Am="0 7 E5 1. | 8 3 D5 .9 | 11 5 C5 .9", E7="0 7 B4 1. | 8 3 D5 .9 | 11 5 B4 .9")
CH = dict(Am="A3 E4 A4 C5", E7="G#3 E4 B4 D5")
BASS = dict(Am="2 .9 A1 1. | 3 .9 A2 .8 | 6 1.6 A1 1. | 9 .9 E2 .65 | 10 .9 A1 .95 | 11 .9 A2 .8 | 13 .9 G1 .8 | 14 1.6 G#1 1.",
            E7="2 .9 E2 1. | 3 .9 E3 .75 | 6 1.6 E2 1. | 9 .9 B1 .65 | 10 .9 E2 .95 | 11 .9 E3 .75 | 13 .9 D2 .8 | 14 .9 B1 .9 | 15 .9 G#1 .9")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(lead=[], pipe=[], bass=[], claps=[], stomps=[])


def make():
    B = Bus(C.n); S.reset()
    for k in LOG: LOG[k] = []
    k = kick(55., 100, 340, .022, .0055, .065, .068, .36, 1.9, .36, .30, "v3")
    for t in KICKS: B.add("kick", k, t)
    for b, (tx, ch) in enumerate(FORM):
        hot = b >= 4
        for j, e in enumerate(line(C, b, tx)):
            fiddle(B, "fiddle", e, j + b * 2); LOG["lead"].append((e["t"], e["m"], e["d"]))
            if b % 4 >= 2 or hot or e["s"] in (0, 3, 8, 11): psaltery(B, "pluck", e, j + b, 1. if e["s"] in (0, 3, 8, 11) else .6)
        if b >= 2:
            for j, e in enumerate(line(C, b, PIPE[ch])):
                if hot or b % 2 == 1: shawm(B, "pipe", e, j + b); LOG["pipe"].append((e["t"], e["m"], e["d"]))
        for e in line(C, b, BASS[ch]):
            B.add("bass", donk(e["m"], e["d"] * .92, None, None, e["v"], g=1.8, sub=1.0, bark=2.6), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        for s, v in grid("..9..7..8.9..7.." if not hot else "..9..7.78.9..787"): lute(B, "lute", C.t(b, s), CH[ch], v, s + b, up=s % 2 == 1, ring=.18)
        # the gallop
        for s, v in grid("9.679.569.679.56"):
            beat = s % 4 == 0
            B.add("gallop", st(frame(v, s + b, "frame" if beat else "frame_sm", -1 if beat else (1 if s % 4 == 2 else 4), .3), -.35 if beat else .35), C.t(b, s) - .004)
        for s, v in grid("..4...4...4...45"): B.add("rope", st(hp(S.drum("rope", v, idx=s + b), 180) * v, .2), C.t(b, s) - .004)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 8, 1., 7), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        if b % 2 == 1 or hot:
            for s in (14,) if not hot else (7, 14): B.add("clap", clap(b + s, .6, 4), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        for s in (0, 4, 8, 12): stomp(B, "stomp", C.t(b, s), 1. if s % 8 == 0 else .6, b * 4 + s // 4, 6); LOG["stomps"].append(C.t(b, s))
        if hot:
            for s in (6, 15): stomp(B, "stomp", C.t(b, s), .55, b * 5 + s, 4); LOG["stomps"].append(C.t(b, s))
        for s in range(16):
            B.add("shaker", st(shaker((.55, .35, .9, .5)[s % 4], s + b), .55), C.t(b, s) - .004)
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .2), C.t(b, s))
            if s % 4 == 2: B.add("tamb", st(tamb(1., s + b, "tamb"), -.45), C.t(b, s) - .004)
            if hot and s % 2 == 0 and s % 4 != 2: B.add("tamb", st(tamb(.45, s + b), -.45), C.t(b, s) - .004)
        if b % 4 == 0: y = S.drum("piatti", .95, idx=b + 1); B.add("cym", st(rms1(hp(y, 700), .1) * np.exp(-np.arange(len(y)) / SR / .5), -.1), C.t(b, 0))
        if b % 4 == 3:
            for s in (13, 14, 15): B.add("rope", st(hp(S.drum("rope", .6 + .1 * (s - 13), idx=s), 160) * .9, -.2), C.t(b, s))
    B.add("impact", boom(55, .8), C.t(0)); stomp(B, "impact", C.t(0), 1.4, 97, 9, .012)
    intro(B)
    return B


def intro(B):
    """under the narrator: lyre and psaltery pick the tune, the gallop is already running, the fiddle takes it over and runs up into the drop"""
    for b, tx in ((-3, A1), (-2, A2)):
        for j, e in enumerate(line(C, b, tx)):
            psaltery(B, "i_pluck", e, j - b)
            if b == -2: fiddle(B, "i_fiddle", e, j, .9)
    run = "0 2 A4 1. | 2 1 C5 .85 | 3 2 E5 1. g | 5 1 D#5 .8 | 6 2 E5 .9 | 8 1 F5 .8 | 9 1 G#5 .85 | 10 1 A5 .85 | 11 1 B5 .9 | 12 1 C6 .9 | 13 1 B5 .9 | 14 1 C6 .95 | 15 1 D6 1."
    for j, e in enumerate(line(C, -1, run)): fiddle(B, "i_fiddle", e, j + 7); psaltery(B, "i_pluck", e, j)
    for j, m in enumerate(ns("A2 E3")):
        B.add("i_drone", st(play("vc_su", m, C.drop, j, .2, att=.04, start=.3), (-.4, .4)[j]), 0.0)
    for b in (-3, -2, -1):
        for s, v in grid("9.679.569.679.56" if b != -1 else "9.679.569.678899"):
            beat = s % 4 == 0
            B.add("i_gallop", st(frame(v, s - b, "frame" if beat else "frame_sm", -1 if beat else 3, .3), -.35 if beat else .35), max(C.t(b, s) - .004, 0))
        for s in (0, 4, 8, 12): B.add("i_kick", st(lp(kick(55., 70, 120, .024, .006, .05, .06, .3, 1.4, 0., 0., "i3"), 220)), C.t(b, s))
        for s in (0, 8): stomp(B, "i_stomp", C.t(b, s), .7 if b < -1 else .9, 70 + s - b, 4)
        for s in (4, 12) if b > -3 else (): B.add("i_clap", clap(s - b, .9, 4), C.t(b, s))
    for s in (13, 14, 15): B.add("i_clap", clap(s + 30, .7 + .1 * (s - 13), 6), C.t(-1, s))


SPEC = {"_": dict(t60=1.0),
    "kick": dict(l=-11.8), "bass": dict(l=-13.8, hp=32, mono=1, dip=(.90, .03, .05), eq=(("peak", 200, .8, 1.), ("highshelf", 1500, .7, -3.))), "impact": dict(l=-20, hp=34),
    "stomp": dict(l=-23.0, hp=55, room=-13, eq=(("peak", 160, .9, 2.),)), "clap": dict(l=-22.5, soft=13, hp=230, eq=(("highshelf", 7000, .7, -2.),), room=-12),
    "gallop": dict(l=-24.0, hp=80, room=-13, dip=(.3, .02, .06)), "rope": dict(l=-28.5, hp=200, room=-12), "shaker": dict(l=-35, hp=4000), "hats": dict(l=-27, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-31, hp=3000), "cym": dict(l=-31, hp=600, hall=-14),
    "fiddle": dict(l=-10.0, hp=250, eq=(("peak", 1100, .8, -5.), ("peak", 3200, .9, -3.5), ("highshelf", 6500, .7, -2.)), dip=(.28, .02, .08), hall=-19, room=-13, at=(0, 2)),
    "pluck": dict(l=-18.5, soft=10, hp=300, eq=(("highshelf", 8000, .7, -3.),), dip=(.12, .02, .05), room=-14, echo=-24, at=(0, 2)),
    "pipe": dict(l=-18.0, soft=10, hp=300, eq=(("highshelf", 6500, .7, -3.),), hall=-17, room=-14, echo=-22, at=(4, 6)),
    "lute": dict(l=-24.5, soft=10, hp=200, wide=2., dip=(.35, .02, .06), room=-14),
    "i_pluck": dict(l=-17.0, hp=250, hall=-13, at=(-3, -2)), "i_fiddle": dict(l=-17.0, hp=220, eq=(("peak", 1100, .8, -5.), ("highshelf", 3500, .7, 2.)), hall=-13, at=(-2, -1)), "i_drone": dict(l=-23, hp=70, hall=-16),
    "i_gallop": dict(l=-22, hp=80, room=-12, hall=-18), "i_kick": dict(l=-19, hp=30, mono=1), "i_clap": dict(l=-26, hp=350, room=-10), "i_stomp": dict(l=-23, hp=55, room=-12)}
