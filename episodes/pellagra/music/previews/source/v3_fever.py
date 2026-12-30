"""V3 THE MISSISSIPPI FEVER: 134 BPM, F sharp blues on one chord. The bottleneck swoops up to the fifth and staggers down (one bar), the harp cries back (one bar); the second call hangs on the
flattened fifth. Under them a bass that rolls on every sixteenth, feet and drums in 3+3+2, no chord changes: heat that does not break."""
from pellagra import *

NAME, BPM, NAR = "PELLAGRA_V3_MISSISSIPPI_FEVER", 134, "v3"
C = Clock(BPM, 8, 12, .54)
LUFS = -11.0
S1 = "0 3 C#5 1.08 <F#4 | 3 1 B4 .85 | 4 2 A4 .95 | 6 4 F#4 1.05 ~ | 10 1 E4 .85 | 11 1 A4 .9 | 12 3 F#4 1. ~"
S2 = "0 3 C#5 1.08 <F#4 | 3 1 B4 .85 | 4 2 A4 .95 | 6 4 F#4 1.05 ~ | 10 1 A4 .85 | 11 1 B4 .9 | 12 3.6 C5 1.08 <B4 ~"
R1 = "0 2.6 E5 1. <C#5 | 3 1 C#5 .85 | 4 1.5 E5 .9 | 6 2.6 F#5 1.08 <E5 | 9 1 E5 .85 | 10 2 C5 .95 >B4 | 12 1 A4 .9 | 13 2.6 F#4 1. ~"
R2 = "0 2.6 F#5 1. <E5 | 3 1 E5 .85 | 4 1.5 F#5 .9 | 6 3 A5 1.1 <F#5 ~ | 9 1 F#5 .85 | 10 2 E5 .95 >C#5 | 13 1 C#5 .85 | 14 1.8 E5 1. >F#5"
FORM = [(S1, 0), (R1, 1), (S2, 0), (R2, 1)] * 3
BASS = ["1 .9 F#1 .6 | 2 .9 F#1 1. | 3 .9 F#1 .75 | 5 .9 F#1 .6 | 6 .9 F#1 1. | 7 .9 F#2 .7 | 9 .9 F#1 .6 | 10 .9 F#1 1. | 11 .9 A1 .8 | 13 .9 F#1 .6 | 14 .9 E1 1. | 15 .9 E1 .8",
        "1 .9 F#1 .6 | 2 .9 F#1 1. | 3 .9 F#1 .75 | 5 .9 F#1 .6 | 6 .9 F#1 1. | 7 .9 F#2 .7 | 9 .9 F#1 .6 | 10 .9 C2 1. | 11 .9 B1 .85 | 13 .9 A1 .8 | 14 .9 E1 1. | 15 .9 E1 .8"]
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(slide=[], harp=[], bass=[], claps=[], stomps=[])


def make():
    B = Bus(C.n); S.reset(); LAST.clear()
    for k in LOG: LOG[k] = []
    k = kick(46.5, 95, 280, .025, .006, .075, .070, .37, 1.8, .28, .34, "p3")
    for t in KICKS: B.add("kick", k, t)
    for b, (tx, who) in enumerate(FORM):
        hot = b >= 4; L = line(C, b, tx)
        if who == 0:
            slide(B, "slide", L, b * 3); LOG["slide"] += [(e["t"], e["m"], e["d"]) for e in L]
            if hot: harp(B, "shadow", line(C, b, "6 1 F#5 .8 | 7 1 F#5 .6 | 9 1 E5 .7 | 10 1 F#5 .9 | 14 1 F#5 .8 | 15 1 E5 .7"), b)          # the harp chugs behind the call
        else:
            harp(B, "harp", L, b * 3); LOG["harp"] += [(e["t"], e["m"], e["d"]) for e in L]
            if hot: slide(B, "low_s", line(C, b, "0 2 F#3 1. | 3 1 A3 .85 | 6 2 F#3 .95 | 10 1.6 C4 .9 >B3 | 12 1 A3 .85 | 14 2 F#3 1. <E3"), b)
        for e in line(C, b, BASS[who]): B.add("bass", roller(e["m"], e["d"] * .92, None, None, e["v"], fc=210, env=1250, res=.28, g=1.9, sub=1.0), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        # the thumb of a Delta guitarist: a dead low string that never stops
        for s, v in grid("9.6.8.679.6.8.67"): B.add("thumb", st(lp(play("ag", nn("F#2") if s % 8 != 6 else nn("A2"), .10, s + b, .04), 1900), .25), C.t(b, s) + late("th", 16 * b + s, 2.), v)
        for s, v in ((0, 1.), (3, .7), (6, .85), (8, .95), (11, .7), (14, .9)): boots(B, "stomp", C.t(b, s), v, b * 6 + s, 5, .009); LOG["stomps"].append(C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 8, 1., 6), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        drums(B, "toms", C, b, "8..7..7.6..7..78" if hot else "8..7..7.6..7..7.", "tumba", -.4, -3, 1, .45, 60); drums(B, "toms", C, b, ".45..46..45..465", "conga", .4, -1, 3, .3, 90)
        drums(B, "log", C, b, "..7..6.5..7..6.5", "log_l", .55, -1, 2, .3, 90); drums(B, "log", C, b, "...5..6....5..64", "log_h", -.55, 0, 6, .2, 140)
        for s in range(16):
            B.add("shaker", st(shaker((.55, .45, 1., .65)[s % 4], s + b), .5), C.t(b, s) - .003 + late("sh", b * 16 + s, 1.6))
            if s % 4 == 2: B.add("tamb", st(tamb(1., s + b, "tamb"), -.5), C.t(b, s) - .003); B.add("hats", st(hat(.8, s + b, True, .85), .15), C.t(b, s))
        if b % 4 == 3:
            for s, v in ((12, .6), (13, .7), (14, .85), (15, 1.)): B.add("toms", st(hit("tom_l", v, s, 1, .35, 55), .1), C.t(b, s))
    B.add("impact", boom(46, .9), C.t(0)); boots(B, "impact", C.t(0), 1.3, 97, 9, .010)
    intro(B); return B


def intro(B):
    """under the narrator: the call of the bottleneck, once; the harp answers low and far away; feet, a shaker, the dead low string; tom-toms roll into the drop"""
    slide(B, "i_slide", line(C, -2, S1), 40, 1., -.2); harp(B, "i_harp", line(C, -1, "0 2.6 E5 .9 <C#5 | 3 1 C#5 .8 | 4 1.5 E5 .85 | 6 4 C5 1. >B4"), 40, 1., .3); slide(B, "i_slide", line(C, -1, "10 6 F#4 1. >A4 ~"), 47)
    for b in (-2, -1):
        for s, v in ((0, 1.), (4, .7), (6, .6), (8, 1.), (12, .7), (14, .7)): boots(B, "i_stomp", max(C.t(b, s), 0), v, 60 + s - b, 5)
        for s in (0, 4, 8, 12): B.add("i_kick", st(lp(kick(46.5, 70, 120, .024, .006, .05, .06, .3, 1.4, 0., 0., "i3"), 200)), max(C.t(b, s), 0))
        for s, v in grid("9.6.8.679.6.8.67"): B.add("i_thumb", st(lp(play("ag", nn("F#2") if s % 8 != 6 else nn("A2"), .10, s - b, .04), 1900), .25), max(C.t(b, s), 0), v)
        for s in range(16): B.add("i_shaker", st(shaker((.45, .35, .95, .55)[s % 4], s), .5), max(C.t(b, s) - .003, 0))
        drums(B, "i_log", C, b, "...7..6....7..6.", "log_l", .5, -1, 3, .3, 90)
    low(B, "i_drone", "F#2 C#3", 0., C.drop - .02)
    for s, v in ((10, .5), (11, .6), (12, .7), (13, .8), (14, .9), (15, 1.)): B.add("i_toms", st(hit("tom_l" if s % 2 else "tumba", v, s, 1, .35, 55), -.2 + .1 * (s - 10)), C.t(-1, s))
    for s, v in ((12, .8), (14, .8), (15, 1.)): B.add("i_clap", clap(s + 30, v, 6), C.t(-1, s))


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-12.0), "bass": dict(l=-13.2, hp=30, mono=1, dip=(.88, .03, .05), eq=(("peak", 170, .8, 1.5), ("highshelf", 1500, .7, -2.))), "impact": dict(l=-20, hp=34),
    "stomp": dict(l=-20.5, hp=50, room=-12, eq=(("peak", 170, .9, 2.),)), "clap": dict(l=-23.0, soft=13, hp=230, eq=(("highshelf", 6500, .7, -3.),), room=-10),
    "slide": dict(l=-13.0, soft=9, hp=190, eq=(("highshelf", 6000, .7, -3.),), dip=(.18, .02, .06), hall=-17, room=-13, echo=-20, at=(0, 1)), "harp": dict(l=-13.2, soft=9, hp=240, eq=(("highshelf", 7000, .7, -2.),), dip=(.18, .02, .06), hall=-16, room=-12, echo=-20, at=(1, 2)),
    "shadow": dict(l=-21, hp=300, eq=(("highshelf", 4000, .7, -4.),), dip=(.3, .02, .06), hall=-14, at=(4, 5)), "low_s": dict(l=-19, soft=9, hp=120, eq=(("highshelf", 4000, .7, -3.),), dip=(.4, .02, .06), room=-13, at=(5, 6)),
    "thumb": dict(l=-23, soft=9, hp=90, dip=(.5, .02, .06), room=-15), "toms": dict(l=-20.5, hp=60, dip=(.4, .02, .06), room=-12), "log": dict(l=-24, hp=100, dip=(.25, .02, .06), room=-12),
    "shaker": dict(l=-31.5, hp=3500), "hats": dict(l=-30, hp=5000, eq=(("highshelf", 10000, .7, -4.),)), "tamb": dict(l=-30, hp=3000),
    "i_slide": dict(l=-15.5, hp=190, hall=-13, room=-12, echo=-20), "i_harp": dict(l=-20, hp=260, eq=(("highshelf", 4000, .7, -3.),), hall=-11, at=(-1, 0)), "i_thumb": dict(l=-23, hp=80, room=-14), "i_drone": dict(l=-23, hp=70, hall=-16),
    "i_stomp": dict(l=-20.5, hp=50, room=-12), "i_kick": dict(l=-20, hp=30, mono=1), "i_log": dict(l=-25, hp=100, room=-12), "i_shaker": dict(l=-33, hp=3500), "i_toms": dict(l=-21, hp=55, room=-12), "i_clap": dict(l=-25, hp=300, room=-10)}
