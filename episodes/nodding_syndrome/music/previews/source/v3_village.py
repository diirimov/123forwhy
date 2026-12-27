"""V3 THE SILENT VILLAGE: 130 BPM, C sharp minor, lightly swung.
The tune: a marimba takes one small step and then a wide leap to a long rolled note (D# E G#), three times, each time from another place; the fourth time it steps down and falls a tritone onto D natural, a note that does not belong to the village.
Round rolling bass, congas and djembe, a harp-lute that answers inside the long notes, glass far behind."""
from nod import *
NAME, BPM = "NODDING_V3_SILENT_VILLAGE", 130
C = Clock(BPM, 8, 14, .535)
LUFS, NARR = -10.9, "b"
LEAD = {0: "0 3 D#5 .9 | 3 3 E5 .95 | 6 6 G#5 1. ~ | 12 2 F#5 .85 | 14 2 E5 .85",
        1: "0 3 G#4 .9 | 3 3 A4 .95 | 6 6 E5 1. ~ | 12 2 D#5 .85 | 14 2 C#5 .85",
        2: "0 3 E5 .9 | 3 3 F#5 .95 | 6 6 C#6 1. ~ | 12 2 B5 .85 | 14 2 A5 .85",
        3: "0 3 A5 .95 | 3 3 G#5 .95 | 6 6 D5 1. ~ | 12 2 C#5 .85 | 14 2 B#4 .9",
        4: "0 3 D#5 .9 | 3 3 E5 .95 | 6 6 B5 1. ~ | 12 2 A5 .85 | 14 2 G#5 .85",
        5: "0 3 F#5 .9 | 3 3 G#5 .95 | 6 6 E5 1. ~ | 12 2 D#5 .85 | 14 2 C#5 .85",
        6: "0 3 E5 .9 | 3 3 F#5 .95 | 6 6 C#6 1. ~ | 12 2 B5 .85 | 14 2 A5 .85",
        7: "0 3 G#5 .95 | 3 3 A5 .95 | 6 6 D5 1. ~ | 12 4 C#5 .9"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
HARM = {0: "C#2 C#2", 1: "A1 A1", 2: "F#1 F#1", 3: "D2 G#1", 4: "C#2 E2", 5: "A1 A1", 6: "F#1 F#1", 7: "D2 G#1"}
REPLY = {0: "8 1 E5 .7 | 9 1 G#5 .85 | 10 1 C#6 1. | 11 1 B5 .8", 1: "8 1 C#5 .7 | 9 1 E5 .85 | 10 1 A5 1. | 11 1 G#5 .8", 2: "8 1 F#5 .7 | 9 1 A5 .85 | 10 1 E6 1. | 11 1 C#6 .8", 3: "8 1 F#5 .8 | 9 1 A5 .85 | 10 1 G#5 .9 | 11 1 F#5 .8",
         4: "8 1 E5 .7 | 9 1 G#5 .85 | 10 1 E6 1. | 11 1 D#6 .8", 5: "8 1 C#5 .7 | 9 1 E5 .85 | 10 1 A5 1. | 11 1 B5 .9", 6: "8 1 F#5 .7 | 9 1 A5 .85 | 10 1 E6 1. | 11 1 C#6 .8", 7: "8 1 F#5 .8 | 9 1 A5 .85 | 10 1 G#5 .9 | 11 1 F#5 .8"}
CH = {"C#2": "G#3 C#4 D#4 E4", "A1": "G#3 C#4 E4", "F#1": "A3 C#4 E4", "D2": "A3 D4 F#4", "G#1": "G#3 B#3 F#4", "E2": "G#3 B3 E4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(46, 80, 230, .030, .007, .080, .080, .40, 1.55, .20, .22, "v3"); H = Hands(B, C, "v3")
    for t in KICKS: B.add("kick", k, t)
    glass_line(B, "glass", range(C.bars))
    for b in range(C.bars):
        f = FORM[b]; r1, r2 = HARM[f].split(); a, c = nn(r1), nn(r2); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); q = nx + (1 if b % 2 else -1)
        fif = lambda m: m + 7 if m < 38 else m - 5
        for s, l, m, v in ((1, .9, a, .60), (2, .9, a, .95), (3, 1.7, a, .85), (5, .9, fif(a), .75), (6, 1.8, a, 1.), (9, .9, c, .60), (10, .9, c, .95), (11, 1.7, c + 12 if c < 40 else c, .80), (13, .9, fif(c), .75), (14, .9, c, 1.), (15, .9, q, .85)): B.add("bass", roll(m, C.d(b, s, l) * .97, None, None, v), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, real=1.1, snare=.25, noise=.45), C.t(b, s), .9)
        # two conga players, a djembe, a dry stick, a soft shaker that never stops
        H("conga", "conga_m", b, "5.4.7.4.5.4.7.4.", .30, -1., .7); H("conga", "conga", b, ("......78......78" if b % 2 == 0 else "......78..6...87"), .30); H("conga", "tumba", b, ("...7......5....." if b % 2 == 0 else "...7......57...."), .10)
        H("djembe", "djembe", b, ("4..6.4..7..5.6.." if b % 2 == 0 else "4..6.4..7.56.678"), -.45, 1.); H("stick", "cross", b, "...6..6....6..5.", -.30, 3.); H("stick", "wood", b, ".5....5..5....5.", .6, -5, .6)
        H("shaker", "egg", b, "5384538453845384", .5, 0., 1., -.0, .003); H("shaker", "shaker_s", b, "..7...7...7...7.", -.5)
        for s in (2, 6, 10, 14): B.add("hats", st(hat(.8, s + b, True, .92), -.15), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            y = rolled(e["m"], e["d"], e["v"], b * 3 + i) if "~" in e["fl"] else st(marimba(e["m"], e["d"], e["v"], b * 3 + i)); B.add("lead", y, e["t"])
            if b >= 4 and e["m"] - 12 >= 52: B.add("lead", st(marimba(e["m"] - 12, e["d"], e["v"] * .5, b + i), .0), e["t"] + .003, .7)
        for i, e in enumerate(line(C, b, REPLY[f])): B.add("reply", st(kora(e["m"], .16, e["v"], i + b), .45), e["t"]); B.add("reply", st(kora(e["m"] - 12, .16, e["v"] * .6, i + b + 1), -.45), e["t"] + .006)
        for s, x in ((3, r1), (6, r1), (11, r2), (14, r2)): B.add("stab", stab([nn(m) for m in CH[x].split()], .13, .8 if s in (3, 11) else .6, 1500, .12, 320, .09), C.t(b, s))
    B.add("impact", boom(52, 1.1), C.t(0)); B.add("impact", S.drum("ftom", .9, pitch=-5), C.t(0), .8, 0.)
    opening(B, H); return B


def glass_line(B, bus, bars):
    """glass and bowed metal hold the long note of every bar and slide to the next one"""
    pv = None
    for b in bars: e = next(q for q in line(C, b, LEAD[FORM[b]]) if q["fl"]); B.add(bus, glass(e["m"], C.d(b, 6, 10), .9, b), e["t"], 1., (-.4, .4)[b % 2])


def opening(B, H):
    """two bars under the narrator: the first step and leap, then the fall onto the wrong note before anybody has learned the right one"""
    for b, tx in {-2: "0 3 D#5 .9 | 3 3 E5 .95 | 6 6 G#5 1. ~ | 12 2 F#5 .85 | 14 2 E5 .85", -1: "0 3 A5 .95 | 3 3 G#5 .95 | 6 6 D5 1. ~ | 12 2 C#5 .9 | 14 2 B#4 1."}.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", rolled(e["m"], e["d"], e["v"], i) if "~" in e["fl"] else st(marimba(e["m"], e["d"], e["v"], i, ring=.7)), max(e["t"], .003))
        for i, x in enumerate(("C#5 E5 G#5 C#6" if b == -2 else "A4 D5 F#5 A5").split()): B.add("i_kora", st(kora(nn(x), .4, .6 + .1 * i, i), -.5 + .3 * i), C.t(b, 8 + i))
        B.add("i_glass", glass(nn("G#5" if b == -2 else "D5"), C.d(b, 4, 12), .9, b), C.t(b, 4)); B.add("i_glass", glass(nn("C#5" if b == -2 else "F#5"), C.d(b, 0, 16), .6, b + 1), max(C.t(b, 0), .002), 1., .5)
        H("i_low", "tumba", b, "8.....5...6....." if b == -2 else "8..6..6...7.6.7.", 0., -5); H("i_hands", "conga", b, "......34......45" if b == -2 else "...4..45..5.5678", .35); H("i_hands", "djembe", b, "...3....4......." if b == -2 else "...4....5.4.5678", -.4, 1.); H("i_shk", "egg", b, "4263426342634263" if b == -2 else "5364536453646678", .4); H("i_shk", "cross", b, "...4..4....4..4.", -.3, 3.)
        for s, l, x in ((0, 15.6, "C#2"),) if b == -2 else ((0, 7.7, "D2"), (8, 7.3, "G#1")): B.add("i_bass", roll(nn(x), C.d(b, s, l), v=.8, warm=1.3), max(C.t(b, s), .002))
    B.add("i_rise", riser(C.d(-1, 8, 8) - .012, 300, 2600), C.t(-1, 8))


SPEC = {"_": dict(t60=1.9),
    "kick": dict(l=-13.0), "bass": dict(l=-13.6, hp=32, mono=1, dip=(.88, .035, .08), eq=(("peak", 240, .8, 2.),)), "impact": dict(l=-24, hp=34),
    "clap": dict(l=-22.5, soft=13, hp=250, eq=(("highshelf", 6000, .7, -4.),), room=-12, hall=-16), "conga": dict(l=-23.0, hp=110, room=-14), "djembe": dict(l=-24.5, hp=120, room=-14), "stick": dict(l=-28.5, hp=350, room=-12), "shaker": dict(l=-30, hp=2500, lp=11000), "hats": dict(l=-32, hp=5500, lp=11500), "stab": dict(l=-23.5, hp=220, lp=4200, hall=-13, dip=(.45, .03, .12)),
    "lead": dict(l=-11.4, soft=10, hp=190, eq=(("peak", 400, .8, -1.), ("peak", 1600, .8, 2.), ("highshelf", 6000, .7, 1.)), dip=(.12, .02, .06), hall=-13, room=-18), "reply": dict(l=-20.0, hp=230, hall=-13, echo=-15), "glass": dict(l=-27.5, hp=350, lp=5000, wide=2., hall=-7, dip=(.4, .03, .16)),
    "i_lead": dict(l=-15.5, hp=170, eq=(("peak", 1600, .8, 1.5), ("highshelf", 5000, .7, 2.)), hall=-9), "i_kora": dict(l=-23, hp=200, hall=-9, echo=-12), "i_glass": dict(l=-23, hp=300, wide=2., hall=-7), "i_low": dict(l=-21, hp=50, hall=-14), "i_hands": dict(l=-23.5, hp=110, hall=-13), "i_shk": dict(l=-29, hp=1500, lp=11000), "i_bass": dict(l=-18.5, hp=32, mono=1), "i_rise": dict(l=-30, hp=250)}
