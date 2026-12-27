"""V2 UNCONTROLLABLE: 136 BPM, G minor with a tritone, dead straight.
The tune is a tic: two notes, B flat and G, that fall every THREE sixteenths over a beat that counts in fours, three times, and then one long note arrives where nobody expects it. The bass fills exactly the holes the tic leaves and answers the long note.
Bars 5 and 6 cut the tic short and let the bass answer."""
from nod import *
NAME, BPM = "NODDING_V2_UNCONTROLLABLE", 136
C = Clock(BPM, 8, 14, .5)
LUFS, NARR, UNDER = -10.6, "a", -16.4
tic = lambda a, b, n=3, v=1.: " | ".join(f"{3*i} 1 {a} {v} | {3*i+1} 1 {b} {v*.84:.2f}" for i in range(n))
LEAD = {0: tic("Bb5", "G5") + " | 9 3 Eb5 1.",
        1: tic("Bb5", "G5") + " | 9 1.9 C#5 1. | 11 2.6 D5 1.",
        2: tic("C6", "G5") + " | 9 3 Eb6 1.",
        3: tic("Db6", "G5", 2) + " | 6 2.8 D6 1. | 10 1 A5 .95 | 11 1 F#5 .95 | 12 2.8 D5 1.",
        4: tic("Bb5", "G5", 2) + " | 6 1.9 D6 1.",
        5: tic("Bb5", "G5", 2) + " | 6 1.9 Eb6 1.",
        6: tic("C6", "G5") + " | 9 3 Eb6 1.",
        7: "0 1 Bb5 | 1 1 G5 .84 | 3 1 A5 | 4 1 F#5 .84 | 6 1 G5 | 7 1 Eb5 .84 | 9 1 F#5 | 10 1 D5 .84 | 12 2.6 G5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
# bass: step length note [slide target] : the third sixteenth of every group of three belongs to it
BASS = {0: "2 1 G1 1. | 5 1 G1 .95 | 8 1 G1 1. | 10 1 G1 .85 | 12 1.7 Bb1 1. | 14 1 C2 .95 | 15 1 C#2 .95", 1: "2 1 G1 1. | 5 1 G1 .95 | 8 1 G1 1. | 10 1 G1 .85 | 12 1.7 G2 .9 | 14 1 F2 .9 | 15 1 D2 .95",
        2: "2 1 C2 1. | 5 1 C2 .95 | 8 1 C2 1. | 10 1 C2 .85 | 12 1.7 Eb2 1. | 14 1 D2 .95 | 15 1 C2 .95", 3: "2 1 Eb2 1. | 4 1 Eb2 .8 | 6 2.8 D2 1. >D1 | 10 1 A1 1. | 11 1 F#1 1. | 12 1.8 D2 1.",
        4: "2 1 G1 1. | 5 1 G1 .9 | 8 1 G1 1. | 9 1 G1 .7 | 10 1 Bb1 .95 | 11.99 1 C2 1. | 13 1 C#2 .95 | 14 1.8 D2 1. >G1", 5: "2 1 G1 1. | 5 1 G1 .9 | 8 1 G1 1. | 9 1 G2 .8 | 10 1 F2 .95 | 11.99 1 D2 1. | 13 1 C#2 .95 | 14 1.8 C2 1. >Bb1",
        6: "2 1 C2 1. | 5 1 C2 .95 | 8 1 C2 1. | 10 1 C2 .85 | 12 1.7 Eb2 1. | 14 1 D2 .95 | 15 1 C2 .95", 7: "2 1 G1 1. | 5 1 D2 1. | 8 1 Eb2 1. | 11 1 D2 1. | 12 3 G1 1."}
RIFF = {4: "8 1 G4 .9 | 9 1 G4 .7 | 10 1 Bb4 .9 | 12 1 C5 1. | 13 1 C#5 .95 | 14 1.7 D5 1.", 5: "8 1 G4 .9 | 9 1 G5 .8 | 10 1 F5 .9 | 12 1 D5 1. | 13 1 C#5 .95 | 14 1.7 C5 1."}
CH = {0: "G3 Bb3 D4", 1: "G3 Bb3 D4", 2: "G3 C4 Eb4", 3: "F#3 C4 D4", 4: "G3 Bb3 D4", 5: "G3 Bb3 D4", 6: "G3 C4 Eb4", 7: "F#3 A3 D4"}
K = {3: (0, 4, 6, 12), 7: (0, 3, 6, 9, 12), 4: (0, 4, 8, 12, 14), 5: (0, 4, 8, 11, 12)}       # elsewhere 0 4 8 12
KICKS = [C.t(b, s) for b in range(C.bars) for s in K.get(FORM[b], (0, 4, 8, 12))]


def play():
    B = Bus(C.n); k = kick(49, 120, 420, .020, .005, .052, .050, .30, 2.1, .42, .22, "v2"); H = Hands(B, C, "v2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]
        for e in line(C, b, BASS[f]): B.add("bass", grinder(e["m"], e["d"] * .90, e["to"], None, e["v"]), e["t"])
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, real=1., snare=.7, noise=.7), C.t(b, s))
        for s, v in ((7, .35), (15, .45)) if f not in (3, 7) else ((13, .6), (14, .75), (15, .95)): B.add("clap", clap(b + s, real=.2, snare=1.3, noise=.2), C.t(b, s), v)
        for s in range(16):
            B.add("hats", st(hat((.75, .35, .6, .45)[s % 4], s + b), -.2), C.t(b, s))
            if s % 4 == 2 and not (f == 3 and s > 6): B.add("hats", st(hat(.9, s + b, True, 1.05), .25), C.t(b, s))
        # fast hands: accents in threes, like the tic, then a run into the next bar
        H("skin", "darb", b, ("7.37.37.37.37.7." if f % 4 != 3 else "7.37.37...456789"), -.4, 2., 1., 0, .003)
        H("skin", "bongo_h", b, ("..6..6..6..6.5.6" if b % 2 == 0 else "..6..63.6..65.76"), .45, 0., .9, 0, .003)
        H("skin", "djembe", b, "..7..7..7..7..7." if f not in (3, 7) else "..7..7....78.789", .1, -1., 1., 0, .003)
        H("toms", "ftom", b, {0: "............8.7.", 1: "............8.7.", 2: "......6..7..8.7.", 3: "0.....9...89....", 4: "............8..7", 5: "..........7.8..7"}.get(f, "......6.....8.7."), -.15, 1.); H("toms", "tom_h", b, "..........5..6.." if b % 2 else "...6......5.....", .3, 0., .8)
        H("wood", "wood", b, "..6..6..6..6..6.", .55, -2, 1., 0, .002); H("wood", "cab", b, "5.4.5.4.5.4.5.4.", -.55)
        for i, e in enumerate(line(C, b, LEAD[f])): g = e["l"] >= 1.5; B.add("lead", pluck(e["m"] - 12, e["d"] * .85, e["v"], b + i, .85, sub=.35 if not g else .6, dec=.075 if not g else .22, thumbs=1.2), e["t"]); B.add("lead", pluck(e["m"], e["d"] * .8, e["v"] * .6, b + i + 3, 1., sub=0., dec=.065 if not g else .20, thumbs=1.2), e["t"])
        for i, e in enumerate(line(C, b, RIFF.get(f, ""))): B.add("riff", pluck(e["m"], e["d"] * .85, e["v"], b + i, .6, .8, .9, .10), e["t"])
        c = [nn(x) for x in CH[f].split()]
        for s in ((6, 14) if f not in (3, 7) else (3, 6)): B.add("stab", stab(c, .09, .9), C.t(b, s))
    B.add("impact", boom(49, .8), C.t(0)); B.add("impact", S.drum("ftom", .99, pitch=-4), C.t(0), 1., 0.); y = S.drum("bo_l", .9, pitch=1)
    B.add("impact", rms1(hp(y, 900), .1) * np.exp(-np.arange(len(y)) / SR / .45), C.t(0), .35, 0.)
    opening(B, H); return B


def opening(B, H):
    """two bars under the narrator: the tic is already there, darker, and the space around it closes"""
    for b, tx in {-2: tic("Bb4", "G4") + " | 9 4 Eb5 1.", -1: tic("Bb4", "G4") + " | 9 1.9 C#5 1. | 11 2 D5 1. | 13 1 F#5 .9 | 14 1 G5 .95 | 15 1 A5 1."}.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", pluck(e["m"], e["d"] * .9, e["v"], i, (.40 if b == -2 else .55) + .02 * i, .6, .5, .10 if e["l"] < 1.5 else .22), max(e["t"], .003)); B.add("i_top", pluck(e["m"] + 12, e["d"] * .8, e["v"], i + 1, .5, .9, .0, .06, .4), max(e["t"], .003))
        H("i_low", "ftom", b, "9.....6...7....." if b == -2 else "9..7..8..7..8.8.", 0., -1); H("i_skin", "darb", b, "5..5..5..5..5.5." if b == -2 else "5.35.35.35.36789", -.35, 2.); H("i_skin", "bongo_h", b, "..3..3..3..3...." if b == -2 else "..4..4..4..45678", .4)
        for s in range(0, 16, 2 if b == -2 else 1): B.add("i_hats", st(hat(.4 + .02 * s + .15 * (b + 2), s), (-.3, .3)[s // 2 % 2]), C.t(b, s))
        for s, l, x in ((0, 8.6, "G1"), (9, 6.6, "Eb2")) if b == -2 else ((0, 8.6, "G1"), (9, 6.4, "D2")): B.add("i_bass", grinder(nn(x), C.d(b, s, l), v=.55, open_=.35, g=1.5), max(C.t(b, s), .002))
    B.add("i_rise", riser(C.d(-1, 6, 10) - .008, 450, 6500), C.t(-1, 6))


SPEC = {"_": dict(t60=.9),
    "kick": dict(l=-12.6), "bass": dict(l=-13.6, hp=32, mono=1, dip=(.90, .025, .055), eq=(("peak", 180, .8, 1.), ("peak", 900, .8, 1.5), ("highshelf", 3000, .7, -4.))), "impact": dict(l=-22, hp=34),
    "clap": dict(l=-19.8, soft=13, hp=170, eq=(("highshelf", 6500, .7, -2.5),), room=-15), "hats": dict(l=-27.5, hp=5500, lp=12500), "skin": dict(l=-24.5, hp=170, room=-17, eq=(("highshelf", 6000, .7, -2.),)), "toms": dict(l=-23, hp=70, room=-15), "wood": dict(l=-32, hp=600, room=-14), "stab": dict(l=-25.5, hp=230, room=-13, hall=-17, dip=(.4, .02, .08)),
    "lead": dict(l=-10.4, soft=10, hp=210, eq=(("peak", 500, .8, -1.), ("peak", 3300, .8, -2.), ("highshelf", 6500, .7, -3.5)), dip=(.14, .02, .05), room=-15, hall=-22, echo=-20), "riff": dict(l=-17., hp=200, eq=(("highshelf", 5500, .7, -3.),), room=-14),
    "i_lead": dict(l=-15.5, hp=140, hall=-15, room=-12, echo=-13), "i_top": dict(l=-23, hp=500, hall=-11, echo=-12), "i_low": dict(l=-20, hp=45, hall=-15), "i_skin": dict(l=-22.5, hp=150, room=-10), "i_hats": dict(l=-34, hp=5500, lp=12000), "i_bass": dict(l=-18., hp=32, mono=1), "i_rise": dict(l=-25, hp=300)}
