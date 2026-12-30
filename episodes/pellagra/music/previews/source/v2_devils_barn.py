"""V2 THE DEVIL'S BARN DANCE: 136 BPM, straight, E minor with the devil's own note (B flat). Fiddle and banjo stamp twice on E, leap to B flat and tumble back down;
every few bars somebody else answers: banjo, a growling bass, a high fiddle. The fiddle plays low for four bars, then the same tune an octave up. Hard kick, a slapped bass that bounces between the beats."""
from pellagra import *

NAME, BPM, NAR = "PELLAGRA_V2_DEVILS_BARN_DANCE", 136, "v2"
C = Clock(BPM, 8, 12, .535)
LUFS = -10.6
H1 = "0 2 E5 1. | 2 1 E5 .75 | 3 3 Bb5 1.12 <G5 | 6 2 A5 .95 | 8 1 G5 .85 | 9 1 A5 .8 | 10 2 G5 .95 | 12 2 E5 1.05 | 14 2 D5 .85"
H2 = "0 2 E5 1. | 2 1 E5 .75 | 3 3 Bb5 1.12 <G5 | 6 2 A5 .95 | 8 1 G5 .85 | 9 1 A5 .85 | 10 2 B5 1.08"
H4 = "0 2 D6 1.08 <C6 | 2 1 C6 .8 | 3 3 B5 1. | 6 2 A5 .9 | 8 1 F#5 .85 | 9 1 G5 .85 | 10 2 A5 .95 | 12 2 F#5 .95 | 14 2 D#5 1."
FORM = [(H1, "Em"), (H2, "Em"), (H1, "C"), (H4, "B7")] * 3
# the answers (somebody different every time)
BJ = {1: "12 1 E4 .9 | 13 1 G4 .95 h | 14 1 Bb4 1. | 15 1 A4 .95", 5: "12 1 B4 1. | 13 1 D5 1. h | 14 1 B4 .95 | 15 1 Bb4 .95", 9: "12 1 E4 .9 | 13 1 G4 .95 h | 14 1 Bb4 1. | 15 1 A4 .95"}
HI = {5: "12 1 E6 .9 | 13.5 2.5 G6 1. <F#6 ~"}
GROWL = {1: "12 1.6 E2 1. >Bb1 | 14 1.6 Bb1 1. >E1", 9: "12 1.6 E2 1. >Bb1 | 14 1.6 Bb1 1. >E1"}
ROLL = dict(Em="E4 B4 G4 E4 B3 G4 E4 B4", C="C4 E4 G4 C4 E4 G4 B4 G4", B7="B3 D#4 F#4 A4 D#4 F#4 B4 F#4")
CH = dict(Em="E3 B3 E4 G4 B4", C="C3 G3 C4 E4 G4", B7="B3 D#4 A4 B4")
BASS = dict(Em="2 1.5 E1 1. | 5 .9 E1 .75 | 6 1.5 E1 1. | 9 .9 G1 .8 | 10 1.5 E1 1. | 13 .9 G1 .8 | 14 1.7 D1 1. >E1",
            C="2 1.5 C2 1. | 5 .9 C2 .75 | 6 1.5 C2 1. | 9 .9 G1 .8 | 10 1.5 C2 1. | 13 .9 A1 .8 | 14 1.7 Bb1 1. >B1",
            B7="2 1.5 B1 1. | 5 .9 B1 .75 | 6 1.5 B1 1. | 9 .9 A1 .8 | 10 1.5 F#1 1. | 13 .9 F#1 .8 | 14 1.7 D#1 1. >E1")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(lead=[], answer=[], bass=[], claps=[], stomps=[])


def make():
    B = Bus(C.n); S.reset(); LAST.clear()
    for k in LOG: LOG[k] = []
    k = kick(51., 110, 380, .020, .005, .070, .062, .34, 2.1, .40, .30, "p2")
    for t in KICKS: B.add("kick", k, t)
    for b, (tx, ch) in enumerate(FORM):
        hot = b >= 4; L = line(C, b, tx); taken = {int(e["s"]) for e in L}
        for j, e in enumerate(L):
            fiddle(B, "fiddle", e, j + b * 2, 1. if hot else 1.25, 0 if hot else -12, -.12); bjo(B, "banjo", e, j + b * 9, 1., -12, .18, .30); LOG["lead"].append((e["t"], e["m"], e["d"]))
        roll(B, "roll", C, b, taken | ({12, 13, 14, 15} if b % 4 == 1 else set()), ROLL[ch], 7, 1., -.35, (.60, .52, .95, .62))
        for D, bus in ((BJ, "answer"), (HI, "high")):
            if b in D:
                for j, e in enumerate(line(C, b, D[b])):
                    if D is BJ: bjo(B, bus, e, j + b * 3 + 70, 1., 0, .3, .2); B.add("low_a", hp(play("eg", e["m"] - 12, e["d"] * .9, j, .04), 90), e["t"], e["v"], -.1)
                    else: fiddle(B, bus, e, j, 1., 0, .4, -5)
                    LOG["answer"].append((e["t"], e["m"], e["d"]))
        cut = 12 if b in GROWL else 16
        for e in line(C, b, BASS[ch]):
            if e["s"] < cut: B.add("bass", barnbass(e["m"], e["d"] * .90, e["to"], e["v"], int(e["s"]) + b, "elastic", .35), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        if b in GROWL:
            for e in line(C, b, GROWL[b]): B.add("bass", donk(e["m"], e["d"] * .95, e["to"], None, 1.15, g=2.4, sub=.9, bark=4.6), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        for s, v in grid("..9..8.9..9..8.9" if not hot else "..9.68.9..9.68.9"): strum(B, "guitar", C.t(b, s), CH[ch], v, s + 16 * b, up=s % 2 == 1, ring=.085)
        for s in (0, 4, 8, 12): boots(B, "stomp", C.t(b, s), 1. if s % 8 == 0 else .7, b * 5 + s, 6)
        for s in (7, 10) if b % 2 == 0 else (7, 14): boots(B, "stomp", C.t(b, s), .75, 30 + b * 5 + s, 4); LOG["stomps"].append(C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 8, 1., 8), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        for s, v in (((15, .55),) if not hot else ((7, .55), (15, .6))): B.add("clap", clap(b + s, v, 4), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        drums(B, "perc", C, b, "5..7..6.5..7.46.", "caj_h", -.45, 1, 1, None, 160); drums(B, "perc", C, b, "..4..7....4..76.", "wood", .5, -1, 4, None, 300); drums(B, "toms", C, b, "...6..7....6..78" if hot else "...6..7....6..7.", "conga", .3, -2, 2, .25, 90)
        for s in range(16):
            B.add("shaker", st(shaker((.55, .4, .9, .6)[s % 4], s + b), .55), C.t(b, s) - .003 + late("sh", b * 16 + s, 1.2))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .2), C.t(b, s)); B.add("tamb", st(tamb(1., s + b, "tamb"), -.45), C.t(b, s) - .003)
            elif hot: B.add("hats", st(hat(.45, s + b), .25), C.t(b, s))
        if b % 4 == 0: y = S.drum("piatti", .95, idx=b + 1); B.add("cym", st(rms1(hp(y, 700), .1) * np.exp(-np.arange(len(y)) / SR / .45), -.1), C.t(b, 0))
        if b % 4 == 3:
            for s, v in ((13, .6), (14, .75), (15, .95)): B.add("toms", st(hit("tom_h", v, s, 2, .3, 70), -.2), C.t(b, s))
    B.add("impact", boom(51, .8), C.t(0)); boots(B, "impact", C.t(0), 1.4, 97, 10, .010)
    intro(B); return B


def intro(B):
    """under the narrator: the banjo rolls and lets the falling tune shine through; a low bowed fifth; boots; in the last beat fiddle and banjo run up to the drop"""
    for b, tx, ch in ((-2, H1, "Em"), (-1, H4, "B7")):
        L = [e for e in line(C, b, tx) if b == -2 or e["s"] < 12]; taken = {int(e["s"]) for e in L}
        for j, e in enumerate(L): bjo(B, "i_banjo", e, j + 50 - b, 1., -12, 0., .30)
        roll(B, "i_roll", C, b, taken | ({12, 13, 14, 15} if b == -1 else set()), ROLL[ch], 9, 1., -.3)
        for s in (0, 4, 8, 12): boots(B, "i_stomp", max(C.t(b, s), 0), .95 if s % 8 == 0 else .65, 60 + s - b, 5); B.add("i_kick", st(lp(kick(51., 70, 120, .024, .006, .05, .06, .3, 1.4, 0., 0., "i2"), 220)), max(C.t(b, s), 0))
        for s, v in grid("..7..5.7..7..5.7"): strum(B, "i_guitar", C.t(b, s), CH[ch], v, s + 80, up=s % 2 == 1, ring=.08)
        for s in range(16): B.add("i_shaker", st(shaker((.4, .3, .9, .5)[s % 4], s), .5), max(C.t(b, s) - .003, 0))
    low(B, "i_drone", "E2 B2", 0., C.drop - .02)
    for s in (4, 12): B.add("i_clap", clap(s, .9, 5), C.t(-1, s))
    for j, e in enumerate(line(C, -1, "12 1 D#5 .85 | 13 1 F#5 .95 | 14 1 A5 1. | 15 1 Bb5 1.1")): fiddle(B, "i_fiddle", e, j); bjo(B, "i_banjo", e, j + 90, 1., -12)
    for s, v in ((13, .7), (14, .85), (15, 1.)): B.add("i_clap", clap(s + 30, v, 7), C.t(-1, s)); boots(B, "i_stomp", C.t(-1, s), v, s + 11, 7)


SPEC = {"_": dict(t60=1.0),
    "kick": dict(l=-8.2), "bass": dict(l=-12.2, hp=30, mono=1, dip=(.92, .03, .05), eq=(("peak", 180, .8, 1.5), ("highshelf", 1800, .7, -2.))), "impact": dict(l=-20, hp=34),
    "stomp": dict(l=-22.8, hp=55, room=-12, eq=(("peak", 170, .9, 2.),)), "clap": dict(l=-20.8, soft=13, hp=230, eq=(("highshelf", 7000, .7, -2.),), room=-12),
    "fiddle": dict(l=-14.8, hp=280, eq=(("peak", 1100, .8, -5.), ("peak", 3200, .9, -3.5), ("highshelf", 6500, .7, -2.)), dip=(.28, .02, .08), hall=-18, room=-13), "high": dict(l=-19, hp=300, eq=(("peak", 3000, .8, -4.), ("highshelf", 5500, .7, -4.)), hall=-14, echo=-18, at=(5, 6)),
    "banjo": dict(l=-13.4, soft=9, hp=190, eq=(("peak", 420, 1., -2.), ("peak", 1900, .8, 2.), ("highshelf", 7000, .7, -2.)), dip=(.15, .02, .05), room=-13), "answer": dict(l=-15.0, soft=9, hp=180, eq=(("peak", 1900, .8, 2.),), room=-12, echo=-20, at=(1, 2)), "low_a": dict(l=-20, soft=9, hp=90, room=-14, at=(1, 2)),
    "roll": dict(l=-19.8, soft=9, hp=240, eq=(("highshelf", 6000, .7, -2.),), dip=(.3, .02, .06), room=-13, wide=2.),
    "guitar": dict(l=-18.8, soft=10, hp=220, wide=3., dip=(.35, .02, .06), room=-14), "perc": dict(l=-25, hp=150, room=-12, wide=2.), "toms": dict(l=-25, hp=80, dip=(.4, .02, .06), room=-13),
    "shaker": dict(l=-34, hp=4000), "hats": dict(l=-25.2, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-30.5, hp=3000), "cym": dict(l=-31, hp=600, hall=-14),
    "i_banjo": dict(l=-15.5, hp=190, room=-12, hall=-17), "i_roll": dict(l=-21, hp=220, room=-12), "i_fiddle": dict(l=-18, hp=260, eq=(("peak", 1100, .8, -4.),), hall=-14), "i_drone": dict(l=-22.5, hp=60, hall=-16),
    "i_stomp": dict(l=-21, hp=50, room=-12), "i_kick": dict(l=-19.5, hp=30, mono=1), "i_guitar": dict(l=-25, hp=200, room=-13), "i_shaker": dict(l=-34, hp=4000), "i_clap": dict(l=-25, hp=300, room=-10)}
