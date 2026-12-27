"""V1 THE CURSED CIRCUS: 134 BPM, C minor. The tune is the crank of a mechanical organ: a low voice climbs in semitones (C, C sharp, D, E flat) while the same low G answers every turn, in threes against the four of the kick; it stops on the wrong note (F sharp).
Then it winds up again on F, then it runs backwards. Bass and tuba bounce between the kicks, the accordion squeezes the 'pah', violins scamper into every hole."""
from laf import *
NAME, BPM = "LAFAYETTE_V1_CURSED_CIRCUS", 134
C = Clock(BPM, 9, 12, .51)
LUFS = -10.7
LEAD = {0: "0 2 C5 | 2 1 G4 .8 | 3 2 C#5 | 5 1 G4 .8 | 6 2 D5 | 8 1 G4 .8 | 9 2 Eb5 | 11 1 G4 .85 | 12 4 F#5 1. ~",
        1: "0 3 G5 | 3 3 Eb5 .92 | 6 2 C5 .92 | 8 2 D5 .95 | 10 2 Eb5 .92 | 12 3 B4 1. ~",
        2: "0 2 C5 | 2 1 G4 .8 | 3 2 C#5 | 5 1 G4 .8 | 6 2 D5 | 8 1 G4 .8 | 9 2 Eb5 | 11 1 G4 .85 | 12 4 Ab5 1. <G5 ~",
        3: "0 3 G5 | 3 3 Eb5 .92 | 6 2 C5 .92 | 8 2 D5 .95 | 10 2 B4 .92 | 12 3 C5 1. ~",
        4: "0 2 F5 | 2 1 C5 .8 | 3 2 F#5 | 5 1 C5 .8 | 6 2 G5 | 8 1 C5 .8 | 9 2 Ab5 | 11 1 C5 .85 | 12 4 B5 1. ~",
        5: "0 3 C6 | 3 3 Ab5 .92 | 6 2 F5 .92 | 8 2 G5 .95 | 10 2 Ab5 .92 | 12 3 Eb5 1. ~",
        6: "0 2 Eb5 | 2 1 G4 .8 | 3 2 D5 | 5 1 G4 .8 | 6 2 C#5 | 8 1 G4 .8 | 9 2 C5 | 11 1 G4 .85 | 12 4 B4 1. ~",
        7: "0 2 G5 | 2 1 Ab5 .85 | 3 2 G5 | 5 1 F5 .8 | 6 2 D5 | 8 3 F5 | 11 1 Eb5 .85 | 12 4 D5 1. ~"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
BASS = {0: "2 1.7 C2 1. | 6 .9 C2 .95 | 7 .8 G1 .8 | 10 1.7 C2 1. | 13 .8 C3 .7 | 14 1.8 F#1 1. >G1", 1: "2 1.7 G1 1. | 6 .9 G1 .95 | 7 .8 D2 .8 | 10 1.7 G1 1. | 13 .8 G2 .7 | 14 1.8 B1 1. >C2",
        2: "2 1.7 C2 1. | 6 .9 C2 .95 | 7 .8 G1 .8 | 10 1.7 C2 1. | 13 .8 Db2 .8 | 14 1.8 Db2 1. >G1", 3: "2 1.7 G1 1. | 6 .9 G1 .95 | 7 .8 D2 .8 | 10 .9 G1 1. | 11 .8 B1 .75 | 13 .8 C3 .85 | 14 1.8 C2 1. >F2",
        4: "2 1.7 F2 1. | 6 .9 F2 .95 | 7 .8 C2 .8 | 10 1.7 F2 1. | 13 .8 F1 .9 | 14 1.8 G1 1. >Ab1", 5: "2 1.7 Ab1 1. | 6 .9 Ab1 .95 | 7 .8 C2 .8 | 10 1.7 C2 1. | 13 .8 C3 .7 | 14 1.8 C2 1.",
        6: "2 1.7 C2 1. | 6 .9 Bb1 .95 | 7 .8 Bb1 .8 | 10 1.7 A1 1. | 13 .8 G1 .85 | 14 1.8 G1 1.", 7: "2 1.7 G1 1. | 5 .8 G2 .7 | 6 1.7 F1 .95 | 10 .9 G1 1. | 11 .8 G2 .75 | 13 .8 A1 .85 | 14 1.8 B1 1. >C2"}
CH = dict(Cm="Eb4 G4 C5", Fsd="Eb4 A4 C5", CmG="Eb4 G4 C5", G7="F4 B4 D5", Db="F4 Ab4 Db5", Fm="F4 Ab4 C5", Am5="Eb4 G4 C5", Gd="Db4 G4 Bb4", GmC="D4 G4 Bb4")
HARM = {0: "Cm GmC Cm Fsd", 1: "CmG CmG CmG G7", 2: "Cm GmC Cm Db", 3: "CmG CmG G7 Cm", 4: "Fm CmG Fm G7", 5: "Fm Fm Fm Cm", 6: "Cm Gd Am5 G7", 7: "G7 G7 G7 G7"}
RUN = {0: "12 1 A5 .75 | 13 1 C6 .8 | 14 1 Eb6 .9 | 15 1 F#6 1.", 1: "0 1 G6 1. | 12 1 F6 .9 | 13 1 D6 .85 | 14 1 B5 .8 | 15 1 G5 .75", 2: "12 1 F5 .75 | 13 1 Ab5 .8 | 14 1 Db6 .9 | 15 1 F6 1.",
       3: "0 1 G6 1. | 12 1 C6 .85 | 13 1 D6 .9 | 14 1 Eb6 .95 | 15 1 E6 1.", 4: "0 1 F6 1. | 12 1 D6 .75 | 13 1 F6 .8 | 14 1 G6 .9 | 15 1 B6 1.", 5: "0 1 C7 .9 | 12 1 G6 .9 | 13 1 Eb6 .85 | 14 1 C6 .8 | 15 1 G5 .75",
       6: "12 1 D6 .8 | 13 1 F6 .85 | 14 1 D6 .9 | 15 1 B5 .9", 7: "12 1 G5 .8 | 13 1 B5 .85 | 14 1 D6 .9 | 15 1 F6 1."}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def sing(B, bus, e, i, fid=1.):
    """the tune: organ, accordion and bouncing violins an octave below the written note (in the high octave a listener network called it a video game); the answering note of the crank is short and light"""
    hi = e["l"] == 1 and e["m"] in (67, 72); d = e["d"] * (.62 if hi else 1.); v = e["v"] * (.8 if hi else 1.)
    B.add(bus, fair(e["m"] - 12, d, v, i, e["frm"] and e["frm"] - 12, .11 if "~" in e["fl"] else 0.), max(e["t"] - .004, 0)); B.add(bus, spic(max(e["m"] - 12, 55), v, i, ("vn_sp",), 1.), max(e["t"] - .012, 0), fid)


def play():
    B = Bus(C.n); k = kick(49., 105, 340, .023, .006, .076, .074, .39, 1.85, .34, .28, "l1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = [ns(CH[x]) for x in HARM[f].split()]; late = f >= 4
        for i, e in enumerate(line(C, b, BASS[f])):
            B.add("bass", bounce(e["m"], e["d"] * .92, e["to"], None, e["v"]), e["t"])
            if e["s"] in (2, 6, 10, 14): B.add("tuba", st(tubaoom(e["m"], min(e["d"], .17), e["v"], i + b)), e["t"] - .008)
        for i, e in enumerate(line(C, b, LEAD[f])):
            sing(B, "lead", e, b * 3 + i); B.add("saw", saws(e["m"] - 12, e["d"] * .85, e["v"], e["frm"] and e["frm"] - 12, 480, 2300, .10, .25), e["t"])
            if late: B.add("fid", spic(e["m"], e["v"] * .9, b + i, ("vn_sp",), 1.), e["t"] - .012)
        for i, e in enumerate(line(C, b, RUN[f])): B.add("run", spic(e["m"] - 12, e["v"], b + i, ("vn_sp",), 1.), e["t"] - .012)
        for s, v in grid("..8...8...8..58." if b % 2 == 0 else "..8...8...8..58."):
            h = H[s // 4]; B.add("acc", accord(h, .105 if s % 4 == 2 else .06, v, s + b, .1), C.t(b, s) - .006)
        for s, v in grid("6.446.446.446.44"):                          # the horse that runs round the ring: violas and cellos in gallop
            h = H[s // 4]; x = h[(s // 2) % 3] ; B.add("gal", st(S.play("va_sp", x, .2, 1., s + b, .1, tilt=False), -.45), C.t(b, s) - .010, v); B.add("gal", st(S.play("kc_st", x - 12, .2, 1., s + b, .1, tilt=False), .45), C.t(b, s) - .010, v * .9)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.85), C.t(b, s))
        for s in range(16):
            v = (.55, .28, 0., .36)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.9, s + b, True), .2), C.t(b, s))
            B.add("tamb", st(tam((.45, .3, .9, .4)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid({3: "3.53.5333.536789", 7: "3.53.5336.678889"}.get(f, "3.53.5333.53.735")): B.add("rope", st(rope(v, s + b, 1), (-.25, .25)[s % 2]), C.t(b, s))
        for s, v in grid(".......6.......4" if b % 2 == 0 else "...5...6...5...."): B.add("tick", st(tick(v, s, 4), -.5), C.t(b, s))
        if f in (0, 2, 4, 6): B.add("choke", st(choke(1., b), .3), C.t(b, 12))
        if b % 4 == 0: B.add("cym", cym(1., b), C.t(b, 0))
    B.add("impact", boom(49, .9), C.t(0)); B.add("impact", st(big(1., 0, 0, .8)), C.t(0))
    opening(B); return B


def opening(B):
    """under the narrator: the organ already turns its crank, the band plays oom-pah behind the curtain, the audience still claps. 'Twice' falls on two knocks"""
    B.add("i_hands", applause(1.7, .45, 150, 1), .0)
    T = {-3: "12 1 G4 .8 | 13 1 B4 .85 | 14 1 D5 .9 | 15 1 F5 .95", -2: LEAD[0], -1: "0 3 G5 | 3 3 Eb5 .92 | 6 2 C5 .92 | 8 2 D5 .95 | 10 2 Eb5 .92 | 12 1.6 B4 1. | 14 1.6 B4 1."}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): sing(B, "i_lead", e, i + b + 5, .5)
    H = {-3: ["G7"] * 4, -2: HARM[0].split(), -1: HARM[1].split()}
    for b in (-3, -2, -1):
        for s in range(16):
            if b == -3 and s < 12: continue
            h = ns(CH[H[b][s // 4]]); t = C.t(b, s)
            if s % 4 == 2 and not (b == -1 and s == 14): B.add("i_acc", accord(h, .12, .9, s, .1), t - .004)
            if s % 4 == 0: r = {-3: "G1", -2: ("C2", "G1", "C2", "F#1")[s // 4], -1: ("G1", "D2", "G1", "G1")[s // 4]}[b]; B.add("i_tuba", st(tubaoom(nn(r), .24, 1., s)), max(t - .008, 0)); B.add("i_bass", bounce(nn(r), .20, None, None, .6), t); B.add("i_kick", st(far(kick(49., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 160)), t)
            if s % 2 == 0: B.add("i_drum", st(rope((.75, .4, .6, .45)[s // 2 % 4], s, 1), .15), t)
    for i in range(8): B.add("i_drum", st(rope(.35 + .07 * i, i, 1), (-.2, .2)[i % 2]), C.t(-1, 12 + i * .5))
    for s in (12, 14): B.add("i_choke", st(choke(1., s, 0, .13), .2), C.t(-1, s)); B.add("i_choke", st(big(.8, s, 2, .3)), C.t(-1, s))
    B.add("i_cym", cym(1., 3, 0, .7), .002)


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.4), "bass": dict(l=-14.4, hp=30, mono=1, dip=(.90, .03, .05), eq=(("peak", 220, .8, 1.), ("highshelf", 1200, .7, -2.))), "tuba": dict(l=-21, hp=45, lp=2500, dip=(.7, .02, .04)), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-21.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-29, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-34, hp=3500), "rope": dict(l=-25.5, hp=180, room=-13), "tick": dict(l=-33, hp=600, room=-12), "choke": dict(l=-31, hp=700, room=-14), "cym": dict(l=-31, hp=500, hall=-14),
    "lead": dict(l=-12.8, soft=10, hp=190, eq=(("peak", 480, .8, -1.5), ("peak", 1400, .8, 1.5), ("peak", 3600, .7, -2.5), ("highshelf", 6500, .7, -2.5)), dip=(.12, .02, .06), hall=-17, room=-14), "saw": dict(l=-19.5, hp=300, lp=6000, dip=(.3, .02, .08), wide=2.), "fid": dict(l=-20, hp=500, hall=-14, eq=(("highshelf", 5500, .7, -2.),)), "run": dict(l=-20.5, hp=450, hall=-13, eq=(("highshelf", 5500, .7, -2.),)),
    "acc": dict(l=-22, hp=260, dip=(.4, .02, .06), room=-14, eq=(("peak", 2800, .8, -2.),)), "gal": dict(l=-28, hp=170, room=-13, dip=(.5, .02, .08)),
    "i_lead": dict(l=-16.0, hp=170, eq=(("peak", 400, .8, -2.), ("highshelf", 5000, .7, 3.)), hall=-12), "i_acc": dict(l=-22, hp=260, hall=-14), "i_tuba": dict(l=-21, hp=45, hall=-16), "i_bass": dict(l=-21, hp=32, mono=1), "i_kick": dict(l=-20, hp=30, mono=1), "i_drum": dict(l=-26, hp=160, hall=-13), "i_hands": dict(l=-27, hp=500, lp=7000, hall=-10), "i_choke": dict(l=-28, hp=60, hall=-14), "i_cym": dict(l=-31, hp=500, hall=-14)}
