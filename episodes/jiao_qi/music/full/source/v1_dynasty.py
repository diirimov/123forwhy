"""V1 THE FORBIDDEN DYNASTY: 134 BPM, B yu (B D E F# A). A guzheng leaps a fifth out of two repeated strokes and bends its last note up; the harmony leans on the flat second (C lydian). Rubber bass, big drum of the temple."""
from jq import *
NAME, BPM = "JIAO_QI_V1_FORBIDDEN_DYNASTY", 134
C = Clock(BPM, 12, 12, .52)
LUFS = -10.8
LEAD = {0: "0 2 B4 | 2 1 B4 .8 | 3 3 F#5 | 6 2 A5 .9 | 8 3 E5 1. | 11 1 F#5 .8 | 12 2 A5 .95 | 14 2 F#5 .85",
        1: "0 2 D5 | 2 1 E5 .85 | 3 3 D5 .9 | 6 2 B4 .85 | 8 3 E5 1. <D5 ~",
        2: "0 2 B4 | 2 1 B4 .8 | 3 3 F#5 | 6 2 A5 .9 | 8 3 F#5 | 11 1 A5 .8 | 12 4 B5 1. <A5 ~",
        3: "0 3 A5 | 3 3 F#5 .9 | 6 2 E5 .85 | 8 6 F#5 1. <E5 ~",
        4: "0 3 B5 | 3 3 A5 .9 | 6 2 B5 .9 | 8 3 D6 1. | 11 1 B5 .8 | 12 2 A5 .95 | 14 2 F#5 .85",
        5: "0 3 E5 | 3 3 F#5 .9 | 6 2 A5 .9 | 8 6 F#5 1. ~",
        6: "0 3 B5 | 3 3 A5 .9 | 6 2 B5 .9 | 8 3 D6 1. | 11 1 E6 .85 | 12 2 D6 .95 | 14 2 B5 .85",
        7: "0 2 A5 | 2 1 F#5 .85 | 3 3 E5 .95 | 6 2 D5 .85 | 8 4 B4 1. ~"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]                            # twelve bars are played; the preview is cut in the sixth
HARM = {0: "B1 B1", 1: "G1 A1", 2: "B1 E1", 3: "C2 F#1", 4: "G1 G1", 5: "A1 A1", 6: "E1 E1", 7: "F#1 B1"}
REPLY = {1: "11 1 F#5 .7 | 12 1 A5 .8 | 13 1 B5 .9 | 14 1 A5 .8 | 15 1 F#5 .7", 5: "11 1 A5 .7 | 12 1 B5 .8 | 13 1 D6 .9 | 14 1 E6 .9 | 15 1 D6 .8", 7: "12 1 D5 .7 | 13 1 E5 .75 | 14 1 F#5 .8 | 15 1 A5 .85"}
FLUTE = {1: "9 2 A5 .7 g", 3: "9 1 A5 .8 | 10 2 B5 1. g | 12 1 D6 .95 | 13 3 B5 1. >A5", 5: "10 2 D6 .8 g", 7: "8 1 E6 .9 | 9 3 F#6 1. g | 12 1 E6 .9 | 13 3 D6 .9 >B5"}
PIPA = {0: "...6..5....6..7.", 1: "...6..5.........", 2: "...6..5....6..7.", 3: "...6..5....5..6."}
DYAD = {"B1": "B4 E5", "G1": "B4 D5", "A1": "A4 D5", "E1": "B4 E5", "C2": "G4 E5", "F#1": "A4 E5"}
VOX = {0: ("F#4", "F#4", "B4", "B4"), 1: ("G4", "F#4", "B4", "A4"), 2: ("F#4", "G4", "B4", "B4"), 3: ("G4", "F#4", "C5", "C#5"), 4: ("G4", "G4", "B4", "B4"), 5: ("E4", "E4", "A4", "B4"), 6: ("G4", "G4", "B4", "B4"), 7: ("F#4", "F#4", "A4", "B4")}      # altos, sopranos per half bar
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(47, 100, 330, .024, .006, .062, .060, .34, 1.8, .32, .25, "v1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r1, r2 = HARM[f].split(); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); a, c = nn(r1), nn(r2)
        # the rubber bass: never on the kick, always stretching
        P = [(2, 1, a, None, None, .95), (3, .9, a + 12, None, None, .75), (6, 1.9, a, None, a + 12, 1.), (10, 1, c, None, None, .95), (11, .9, c, None, None, .8), (14, 1.9, c, nx if nx != c else c + 12, None, 1.)] if b % 2 == 0 else [(2, 1.8, a, None, a + 12, 1.), (5, .8, a + 7, None, None, .75), (6, 1.6, a, None, None, .95), (9, .8, c + 12, None, None, .75), (10, 1.6, c, None, None, 1.), (13, .8, c + 12, None, None, .8), (14, 1.8, c, nx if nx != c else None, None, 1.)]
        for s, l, m, to, frm, v in P: B.add("bass", elastic(m, C.d(b, s, l) * .86, to, frm, v), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, bang=.22), C.t(b, s))
        for s in range(16):
            v = (.55, .28, 0., .36)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.85, s + b, True), .2), C.t(b, s))
            B.add("shaker", st(shaker((.5, .3, .8, .4)[s % 4], s + b), .5), C.t(b, s) - .006)
        for s, v in grid("...4..6....5..7." if b % 4 != 3 else "...4..6...5.6789"): B.add("tanggu", st(tanggu(v, s + b, (0, 0, 2, -2)[s % 4], .32), (-.3, .3)[s % 2]), C.t(b, s))
        for s, v in grid(".......5..5....6"): B.add("bangzi", st(bangzi(v, s + b), .45), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", zheng(e["m"], e["d"], e["v"], b * 2 + i, e["frm"], e["to"], .32 if "~" in e["fl"] else 0., low=.0), e["t"])
        for i, e in enumerate(line(C, b, REPLY.get(f, ""))): B.add("reply", st(pipa(e["m"], e["d"], e["v"], i).mean(1), .35), e["t"]); B.add("reply", st(pipa(e["m"] + 12, e["d"], e["v"] * .4, i + 1).mean(1), -.5), e["t"]) if e["m"] <= 80 else None
        for s, v in grid(PIPA[f % 4]):
            for j, x in enumerate(DYAD[(r1, r2)[s // 8]].split()): B.add("pipa", st(pipa(nn(x), .12, v, s + j).mean(1), (-.65, .65)[(s + j) % 2]), C.t(b, s) + .006 * j)
        q = line(C, b, FLUTE.get(f, ""))
        if q: B.add("dizi", dizi(q, b), q[0]["t"], 1., .25)
        if b % 4 == 0: B.add("gong", st(xiaoluo(1., b), .15), C.t(b, 0))
        if f in (1, 3): B.add("gong", st(xiaoluo(.45, b + 1, 9, .5), -.4), C.t(b, 10))
    H = lambda i: [dict(s=0, l=8, m=nn(VOX[FORM[b]][i * 2 + h]), v=1., frm=None, to=None, fl="n" if (b % 2 == 0 and h == 0) else "", bar=b, t=C.t(b, 8 * h), d=C.d(b, 8 * h, 8)) for b in range(C.bars) for h in (0, 1)]
    women(lambda y, t, g: B.add("choir", y, t, g), H(0), "A", ((.9, .6, .004), (.9, -.6, .012))); women(lambda y, t, g: B.add("choir", y, t, g), H(1), "S", ((1., -.35, 0.), (1., .35, .009)))
    B.add("impact", boom(46.2, 1.0), C.t(0)); B.add("impact", st(daluo(.35)), C.t(0)); B.add("impact", crash(.38), C.t(0))
    opening(B); return B


def opening(B):
    """three bars under the narrator: a guzheng that already knows the tune, the big drum, a bass from below, women far away"""
    for j, x in enumerate("B2 F#3 B3 E4 F#4 B4".split()): B.add("i_zheng", st(S.play("gz", nn(x), 1.6, 1., j, .3, tilt=False), -.4 + .16 * j), .004 + .016 * j, .34)
    T = {-3: "0 4 F#5 1. ~ | 4 2 E5 .8 | 6 2 F#5 .85 | 8 4 B5 1. <A5 ~ | 12 2 A5 .85 | 14 2 F#5 .8", -2: "0 4 E5 1. ~ | 4 2 F#5 .8 | 6 2 E5 .85 | 8 4 D5 .95 ~ | 12 2 B4 .8 | 14 2 D5 .85", -1: "0 3 E5 1. | 3 3 F#5 .9 | 6 2 A5 .9 | 8 2 B5 1. | 10 2 E6 .95"}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_zheng", zheng(e["m"], e["d"], e["v"], i + b, e["frm"], None, .4 if "~" in e["fl"] else 0., ring=.7, low=.30), e["t"])
        r = {-3: "B3 F#4 B4 F#4 E4 F#4 B4 F#4", -2: "G3 D4 B4 D4 A3 E4 A4 E4", -1: "E3 B3 E4 B3 F#3 C#4 A4 C#4"}[b].split()
        for i, x in enumerate(r): B.add("i_pipa", st(pipa(nn(x) + 12, .2, .6 + .25 * (i % 4 == 0), i).mean(1), (-.7, .7)[i % 2]), C.t(b, 2 * i))
        for s, v in grid({-3: "6.....4.7..4..5.", -2: "9.....4.7..4..5.", -1: "9..5..5.7..57.56"}[b]): B.add("i_drum", st(tanggu(v, s, -2 if s % 8 == 0 else 2, .45), (-.2, .25)[s % 2]), C.t(b, s))
        for s, v in grid("..5...5...5.4.5." if b < -1 else "..5.4.5.4.5.5555"): B.add("i_wood", st(muyu(v, s, 5 + 2 * (s % 4 == 0)), .45), C.t(b, s)); B.add("i_wood", st(shaker(v * .9, s), -.5), C.t(b, s))
        for s, l, x in {-3: ((0, 14, "B1"),), -2: ((0, 7.5, "G1"), (8, 7.5, "A1")), -1: ((0, 7.5, "E1"), (8, 7.4, "F#1"))}[b]: B.add("i_bass", elastic(nn(x), C.d(b, s, l), v=.55, idx=1.6, tau=.5, floor=.9, g=1.6), C.t(b, s) if b > -3 else .002)
    mk = lambda L: [dict(m=nn(x), v=v, frm=None, to=None, fl=f, t=max(C.t(b, s), .0), d=C.d(b, s, l)) for b, s, l, x, v, f in L]
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), mk([(-3, 0, 16, "B4", .9, "n"), (-2, 0, 8, "B4", .95, "n"), (-2, 8, 8, "A4", .95, ""), (-1, 0, 8, "B4", 1.05, "n"), (-1, 8, 7.6, "C#5", 1.2, "")]), "S", ((1., -.45, 0.), (1., .45, .009)), swell=.08)
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), mk([(-3, 0, 16, "F#4", .9, "n"), (-2, 0, 8, "G4", .95, "n"), (-2, 8, 8, "E4", .95, ""), (-1, 0, 8, "G4", 1.05, "n"), (-1, 8, 7.6, "F#4", 1.2, "")]), "A", ((.9, .7, .004), (.9, -.7, .012)), swell=.08)
    sweep(lambda y, t, g: B.add("i_sweep", y, t, g), ns("B3 C#4 E4 F#4 A4 B4 C#5 E5 F#5 A5 B5 C#6 E6 F#6"), C.t(-1, 11.5), C.t(0) - .02)
    B.add("i_gong", st(daluo(.8, 0, 3.2)), .002)


SPEC = {"_": dict(t60=1.5),
    "kick": dict(l=-14.4), "bass": dict(l=-14.2, hp=30, mono=1, dip=(.92, .03, .06), eq=(("peak", 210, .8, 1.5), ("highshelf", 900, .7, -2.))), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-20.4, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-29, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-36, hp=4000), "tanggu": dict(l=-23.5, hp=85, room=-13), "bangzi": dict(l=-31, hp=600, room=-12), "gong": dict(l=-27, hp=220, hall=-14),
    "lead": dict(l=-11.0, soft=10, hp=300, eq=(("peak", 480, .8, -1.), ("peak", 1100, .8, 1.), ("peak", 2300, .8, -1.5), ("peak", 3600, .7, -4.5), ("highshelf", 6000, .7, -5.)), dip=(.12, .02, .06), hall=-17, room=-18, echo=-20), "reply": dict(l=-18.5, hp=350, hall=-15, echo=-14), "pipa": dict(l=-24.5, hp=380, room=-14, dip=(.2, .02, .08)), "dizi": dict(l=-19.5, hp=450, hall=-10, echo=-13),
    "choir": dict(l=-21.0, hp=260, eq=(("peak", 420, .8, -2.), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.5)), wide=2., hall=-8, dip=(.35, .03, .16)),
    "i_zheng": dict(l=-17.5, hp=170, eq=(("peak", 400, .8, -3.), ("highshelf", 5200, .7, 5.)), hall=-11, echo=-17), "i_pipa": dict(l=-23.5, hp=350, eq=(("highshelf", 5200, .7, 5.),), hall=-12), "i_drum": dict(l=-21.5, hp=50, hall=-13), "i_wood": dict(l=-29, hp=500, room=-12), "i_bass": dict(l=-19.5, hp=30, mono=1),
    "i_choir": dict(l=-15.5, hp=220, eq=(("peak", 420, .8, -3.), ("peak", 1150, .9, 3.5), ("peak", 2900, .8, 4.5)), wide=2., hall=-5.5), "i_sweep": dict(l=-24, hp=220, hall=-12), "i_gong": dict(l=-27, hp=70, hall=-14)}
