"""V1 THE CURSED CHRISTMAS: 132 BPM, swung sixteenths, F major that turns into F minor. An old upright piano skips over the first beat, runs up a chord and lands on a long high note: 'a-c-FAH, e-c, DEE, dah'. The high note climbs a semitone every bar (F, F sharp, G) while the party gets warmer.
After the shout the tune keeps its rhythm, but its corner notes sink a semitone (A to A flat, C to B): the same dance with a crooked face."""
from hall_inst import *
NAME, BPM = "ITALIAN_HALL_V1_CURSED_CHRISTMAS", 132
C = Hall(BPM, 3.80, 15, .60)
FIRE = (6, 12)                                                         # bar, sixteenth of the shout
LUFS = -10.6
LEAD = {0: "2 1 A4 .85 | 3 1 C5 .9 | 4 3 F5 1. ~ | 7 2 E5 .95 | 9 1 C5 .85 | 10 2 Db5 1. | 12 3 C5 .95", 1: "2 1 A4 .85 | 3 1 C5 .9 | 4 3 F#5 1. ~ | 7 2 E5 .95 | 9 1 C5 .85 | 10 2 D5 1. | 12 3 A4 .95",
        2: "2 1 Bb4 .85 | 3 1 D5 .9 | 4 3 G5 1. ~ | 7 2 F5 .95 | 9 1 D5 .85 | 10 2 Eb5 1. | 12 3 D5 .95", 3: "0 1 Bb5 .95 | 1 1 G5 .8 | 3 1 E5 .9 | 4 2 G5 1. | 6 2 E5 .9 | 8 2 C5 .95 | 10 1 Bb4 .85 | 11 2 G4 .95 | 14 1 E4 .85 | 15 1 G4 .9",
        4: "2 1 A4 .85 | 3 1 C5 .9 | 4 3 F5 1. ~ | 7 2 E5 .95 | 9 1 C5 .85 | 10 2 Db5 1. | 12 2 C5 .95 | 14 1 F5 .9 | 15 1 G5 .9", 5: "0 1 A5 1. | 2 1 A4 .85 | 3 1 C5 .9 | 4 3 F#5 1. ~ | 7 2 E5 .95 | 9 1 C5 .85 | 10 2 D5 1. | 12 3 F#5 .95",
        6: "0 1 E5 .95 | 1 1 G5 .8 | 3 1 G5 .9 | 4 2 Bb5 1. | 6 2 G5 .9 | 8 1 E5 .9 | 9 1 F5 .9 | 10 1 G5 .95 | 11 1 Bb5 1.",
        7: "2 1 Ab4 .9 | 3 1 B4 .95 | 4 3 F5 1. ~ | 7 2 E5 1. | 9 1 Db5 .85 | 10 2 C5 1. | 12 3 B4 1. ~", 8: "2 1 Ab4 .9 | 3 1 B4 .95 | 4 3 F5 1. ~ | 7 2 Eb5 1. | 9 1 Db5 .85 | 10 2 B4 1. | 12 3 Ab4 1.",
        9: "2 1 Bb4 .9 | 3 1 Db5 .95 | 4 3 Gb5 1. ~ | 7 2 F5 1. | 9 1 Db5 .85 | 10 1 Eb5 1. | 11 1 Db5 .85 | 12 1 Bb4 .95 | 14 1 Db5 .9 | 15 1 F5 1.", 10: "0 1 Bb5 1. | 1 1 G5 .85 | 3 1 E5 .95 | 4 2 G5 1. | 6 2 E5 .95 | 8 2 Db5 1. | 10 1 Bb4 .9 | 11 2 G4 1. | 14 1 E4 .9 | 15 1 G4 .95",
        11: "0 1 Ab5 1. | 2 1 Ab4 .9 | 3 1 B4 .95 | 4 3 F5 1. ~ | 7 2 E5 1. | 9 1 Db5 .85 | 10 2 C5 1. | 12 2 B4 1. | 14 1 F5 .9 | 15 1 G5 .95"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 8, 9, 10]
HARM = {0: "F F", 1: "D7 D7", 2: "Gm Gm", 3: "C7 C7", 4: "F Fa", 5: "D7 D7", 6: "C7 C7", 7: "Fm FmB", 8: "Db7 Db7", 9: "Gb Gb", 10: "C7b C7b", 11: "Fm FmB"}
CH = dict(FmB="Ab3 B3 F4", F="A3 C4 F4", Fa="A3 C4 F4", D7="A3 C4 F#4", Gm="Bb3 D4 G4", C7="Bb3 E4 G4", Fm="Ab3 C4 F4", Db7="Ab3 B3 F4", Gb="Bb3 Db4 Gb4", C7b="Bb3 Db4 E4")
R5 = dict(FmB="F1 C2 Ab1", F="F1 C2 A1", Fa="F1 C2 A1", D7="D2 A1 F#1", Gm="G1 D2 Bb1", C7="C2 G1 E1", Fm="F1 C2 Ab1", Db7="Db2 Ab1 F1", Gb="Gb1 Db2 Bb1", C7b="C2 G1 E1")
NXT = dict(FmB="F1", F="F1", Fa="F1", D7="D2", Gm="G1", C7="C2", Fm="F1", Db7="Db2", Gb="Gb1", C7b="C2")
ANSWER = {0: "0 1 C5 .8 | 13 1 A5 .75 | 14 1 C6 .85 | 15 1 A5 1.", 1: "0 1 F#5 1. | 13 1 F#5 .75 | 14 1 A5 .85 | 15 1 C6 1.", 2: "0 1 Bb5 1. | 13 1 G5 .75 | 14 1 Bb5 .85 | 15 1 D6 1.", 3: "2 1 Bb5 .8 | 12 1 G5 .9 | 13 1 Bb5 .9", 4: "0 1 C6 1. | 13 1 A5 .8", 5: "13 1 A5 .75 | 14 1 C6 .85 | 15 1 A5 1.", 6: "0 1 G5 1. | 5 1 E5 .8 | 7 1 C6 .9",
          7: "0 1 C6 1. | 1 1 Ab5 .9 | 6 1 C6 .8 | 13 1 F5 .8 | 14 1 Ab5 .9 | 15 1 B5 1.", 8: "0 1 Db6 1. | 1 1 B5 .9 | 6 1 Ab5 .8 | 13 1 B5 .8 | 14 1 Ab5 .9 | 15 1 F5 1.", 9: "0 1 Bb5 1. | 1 1 Gb5 .9 | 6 1 Bb5 .8 | 13 1 Gb5 .9", 10: "2 1 G5 1. | 7 1 Bb5 .9 | 12 1 Db6 .9 | 13 1 C6 1.", 11: "1 1 Ab5 .9 | 6 1 C6 .8 | 13 1 Ab5 .9"}
KICKS = C.kicks()


def keys(B, bus, e, i, g=1., low=False):
    """the tune on the upright, an octave below the written note with the octave on top; the long note is slipped into from the key below"""
    y, o = piano(e["m"] - 12, e["d"] * .95, e["v"], i, 1., .16, e["m"] - 13 if "~" in e["fl"] else None); B.add(bus, y, max(e["t"] + o, 0), g)
    if low: y, o = piano(e["m"] - 24, e["d"] * .8, e["v"], i + 1, 0., .10); B.add(bus + "_low", y, max(e["t"] + o, 0), g)


def play():
    B = Bus(C.n); k = kick(49., 100, 330, .025, .006, .078, .075, .39, 1.85, .32, .27, "h1"); kd = kick(48., 118, 380, .026, .006, .082, .078, .41, 2.2, .40, .30, "h1d")
    for t in KICKS: B.add("kick", k if t < C.t(7) - .01 else kd, t, 1. if t < C.t(7) - .01 else 1.05)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); dark = b >= 7; nx = NXT[HARM[FORM[min(b + 1, C.bars - 1)]].split()[0]]; stop = 12 if b == 6 else 99
        r, q, w = R5[H[0]].split(); r2 = R5[H[1]].split()[0]; up = lambda n: ("%s%d" % (n[:-1], int(n[-1]) + 1))
        bl = f"2 1.6 {r} 1. | 5 .9 {up(r)} .75 | 6 1.7 {q} .95 | 9 .8 {r2} .75 | 10 1.7 {r2} 1. | 13 .8 {w} .85 | 14 1.8 {q} 1. >{nx}" if not dark else f"2 .9 {r} 1. | 3 .8 {r} .8 | 5 .9 {up(r)} .85 | 6 1.7 {q} 1. | 9 .8 {r2} .85 | 10 .9 {r2} 1. | 11 .8 {up(r2)} .8 | 13 .8 {w} .9 | 14 1.8 {q} 1. >{nx}"
        for i, e in enumerate(line(C, b, bl)):
            if e["s"] >= stop: continue
            B.add("bass", bounce(e["m"], e["d"] * .90, e["to"], None, e["v"], 1.9 if not dark else 2.5), e["t"]); B.add("wood", st(stand(e["m"], e["d"] * .9, e["v"], i + b)), e["t"] - .004)
            if dark: B.add("growl", st(growl(e["m"], e["d"] * .8, e["v"], i + b)), e["t"] - .003)
        for i, e in enumerate(line(C, b, LEAD[f])):
            keys(B, "lead", e, b * 3 + i, 1.15 if dark else 1., dark); B.add("saw", saws(e["m"] - (0 if not dark else 12), e["d"] * .8, e["v"], None, 460, 2300 if not dark else 3300, .09, .25), e["t"])
            if dark: B.add("fid", spic(e["m"], e["v"], b + i, ("vn_sp",), 1.), e["t"] - .012)
            if e["l"] == 3 and e["s"] == 4 and not dark: B.add("bell", st(bell(e["m"] + 12, 1., i), .3), e["t"])
        for i, e in enumerate(line(C, b, ANSWER[f])):
            if e["s"] < stop: B.add("str", spic(e["m"] - 12, e["v"], b + i, ("vn_sp",), 1., .34), e["t"] - .012); B.add("str", spic(e["m"], e["v"] * .7, b + i + 2, ("vn_sp",), .6), e["t"] - .012)
        if dark:                                                       # the panic: violas and cellos run in sixteenths under the band
            h = ns(CH[H[0]]); P_ = [h[2], h[1] - 1 if f == 7 else h[1], h[2], h[1], h[0], h[1], h[2], h[1]]
            for s, v in grid("8.678.678.678.67"): x = P_[s // 2 % 8] if s % 2 == 0 else h[(s + b) % 3]; B.add("run", st(S.play("va_sp", x + 0, .2, 1., s + b, .1, tilt=False), -.5), C.t(b, s) - .010, v); B.add("run", st(S.play("kc_st", x - 12, .2, 1., s + b, .1, tilt=False), .5), C.t(b, s) - .010, v)
        for s, v in grid("..8...8...8...7." if not dark else "..8...8...8..68."):
            if s < stop:
                for j, x in enumerate(ns(CH[H[s // 8]])[:: 2 if s == 10 and f in (0, 2, 4) else 1]): y, o = piano(x, .085, v, s + j, 0., .07); B.add("comp", y, C.t(b, s) + o + .004 * j)
        for s in (4, 12):
            if s < stop: B.add("clap", clap(b * 2 + s // 12, 1. if dark else .95, .9, .75 if not dark else .9, .2 if dark else 0., .35 if not dark else 0.), C.t(b, s))
        for s in range(min(16, stop)):
            v = (.62, .2, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True, 1. if not dark else .93), .2), C.t(b, s))
        for s, v in grid("5.8.6.9.5.8.6.97" if b % 2 == 0 else "5.8.6.9.5.876.9."):
            if s < stop: B.add("sleigh", st(sleigh(v, s // 2 + b), (.45, -.35)[s % 4 // 2]), C.t(b, s) - .004)
        for s, v in grid({3: "..34..4.3..35678", 6: "3..4..3..4567890", 10: "3..5..4.5.567899"}.get(f, "..3..4.5..3..4.5" if not dark else "..5..6.5..6..5.7")):
            if s < stop: B.add("ghost", st(hp(S.drum("sn_g" if v < .62 else "sn", v, idx=s + b), 180) * v, (-.2, .2)[s % 2]), C.t(b, s))
        if dark:
            for s, v in grid("8.....7..8....78"): B.add("tom", st(S.drum("tom_l" if s < 9 else "tom_h", .95, pitch=(0, -2, 1)[s % 3], idx=s, length=.26) * v, (-.3, .3)[s % 2]), C.t(b, s))
        if b in (0, 4, 7, 11): B.add("cym", cym(1., b), C.t(b, 0))
    for b in (0, 7): B.add("impact", boom(49, .9), C.t(b)); B.add("impact", st(big(1., 0, 0, .8)), C.t(b))
    for i, s in enumerate((14, 14.67, 15.33)): B.add("ghost", st(hp(S.drum("sn", .75 + .1 * i, idx=i), 170), 0), C.t(6, s), .9 + .1 * i)
    for i, m in enumerate(("C6", "Bb5")): B.add("str", spic(nn(m) - 12, 1., i, ("vn_sp", "va_sp"), .8), C.t(6, 14 + i) - .012)
    opening(B); return B


def opening(B):
    """under the narrator: the piano already plays the hook, the double bass walks, sleigh bells trot"""
    for b, tx in {-3: "14 1 C5 .9 | 15 1 E5 .9", -2: LEAD[0], -1: "0 1 Bb5 .95 | 1 1 G5 .8 | 3 1 E5 .9 | 4 2 G5 1. | 6 2 E5 .9 | 8 2 C5 .95 | 10 1 Bb4 .85 | 11 1 G4 .95 | 12 1 E5 .9 | 13 1 E5 .8 | 14 2 E5 1."}.items():
        for i, e in enumerate(line(C, b, tx)):
            if e["t"] >= 0: keys(B, "i_lead", e, i + 40)
    for b, tx in {-2: "0 3.2 F1 | 4 3.2 A1 | 8 3.2 C2 | 12 1.7 A1 | 14 1.7 C2", -1: "0 3.2 G1 | 4 3.2 Bb1 | 8 3.2 C2 | 12 1.7 E1 | 14 1.7 E1"}.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_wood", st(stand(e["m"], e["d"], 1., i)), max(e["t"], 0)); B.add("i_bass", bounce(e["m"], min(e["d"], .28), None, None, .6), max(e["t"], 0))
        for s in range(16):
            t = C.t(b, s); ch = "F" if b == -2 else "C7"
            if s % 4 == 2 and not (b == -1 and s > 12):
                for j, x in enumerate(ns(CH[ch])): y, o = piano(x, .08, .8, s + j, 0., .07); B.add("i_comp", y, max(t + o + .004 * j, 0))
            if s % 2 == 0: B.add("i_sleigh", st(sleigh((.6, .9, .65, 1.)[s % 8 // 2], s // 2), .3), t - .004)
            if s % 4 in (0, 3): B.add("i_hat", st(hat((.6, 0, 0, .5)[s % 4], s), -.3), t)
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .25, .2, 0., 1.), t)
            if s % 4 == 0: B.add("i_kick", st(far(kick(49., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 170)), t)
    for i, e in enumerate(line(C, -1, "13 1 G5 .8 | 14 1 Bb5 .9 | 15 1 C6 1.")): B.add("i_str", spic(e["m"] - 12, e["v"], i, ("vn_sp", "va_sp"), .8), e["t"] - .012)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_hat", st(hp(S.drum("sn", .5 + .12 * i, idx=i), 180), .1), C.t(-1, s), .5 + .12 * i)


SPEC = {"_": dict(t60=1.1),
    "kick": dict(l=-11.7), "bass": dict(l=-12.7, hp=30, mono=1, dip=(.90, .03, .05), eq=(("peak", 210, .8, 1.), ("highshelf", 1100, .7, -1.5))), "wood": dict(l=-22, hp=70, dip=(.8, .02, .05), eq=(("peak", 900, .8, 3.),)), "growl": dict(l=-21, hp=80, mono=1, dip=(.85, .02, .05), eq=(("peak", 1200, .8, 3.),)), "impact": dict(l=-23, hp=32),
    "clap": dict(l=-22.3, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "sleigh": dict(l=-29.5, hp=2600, eq=(("highshelf", 9000, .7, -3.),), room=-16), "ghost": dict(l=-28, hp=180, room=-13), "tom": dict(l=-24.5, hp=70, room=-12), "cym": dict(l=-32, hp=500, hall=-14),
    "lead": dict(l=-14.0, soft=10, hp=230, eq=(("peak", 380, .8, -2.), ("peak", 1500, .8, 2.5), ("peak", 3400, .8, -1.), ("highshelf", 7000, .7, -2.)), dip=(.12, .02, .06), hall=-20, room=-13, echo=-24), "lead_low": dict(l=-19.5, hp=130, room=-14, dip=(.3, .02, .06)), "saw": dict(l=-21.5, hp=300, lp=6000, wide=2., dip=(.3, .02, .08)), "fid": dict(l=-19, hp=350, hall=-15, eq=(("highshelf", 5500, .7, -2.),)),
    "str": dict(l=-20.5, hp=260, hall=-14, room=-14, eq=(("highshelf", 5500, .7, -2.),)), "run": dict(l=-22.5, hp=170, room=-13, dip=(.5, .02, .08)), "comp": dict(l=-21.5, hp=200, dip=(.4, .02, .06), room=-14), "bell": dict(l=-31, hp=900, hall=-12),
    "i_lead": dict(l=-15.0, hp=170, eq=(("peak", 400, .8, -2.), ("peak", 1800, .8, 2.), ("highshelf", 5000, .7, 3.)), hall=-15), "i_str": dict(l=-26, hp=260, hall=-13), "i_wood": dict(l=-19.5, hp=50, hall=-18), "i_bass": dict(l=-20.5, hp=32, mono=1), "i_comp": dict(l=-23, hp=200, hall=-14), "i_snap": dict(l=-26, hp=400, hall=-13), "i_sleigh": dict(l=-27, hp=2600, hall=-16), "i_hat": dict(l=-31, hp=2500), "i_kick": dict(l=-19.5, hp=30, mono=1)}
