"""V3 THE EMPEROR'S NIGHTMARE: 138 BPM, F sharp shang (F# G# B C# E: neither major nor minor), swung. Call and answer: the strings call for two beats, the bass jumps in for two; the women shout the rhythm of the lion drums, 'dong dong QIANG', and the gong falls on the QIANG."""
from jq import *
NAME, BPM = "JIAO_QI_V3_EMPERORS_NIGHTMARE", 138
C = Clock(BPM, 12, 12, .57)
LEAD = {0: "0 2 F#5 | 2 1 B5 .85 | 3 1 G#5 .85 | 4 2 C#6 1. | 6 2 B5 1.", 1: "0 2 E6 1. | 2 1 C#6 .85 | 3 1 B5 .85 | 4 4 C#6 1. ~",
        2: "0 2 F#5 | 2 1 B5 .85 | 3 1 G#5 .85 | 4 2 C#6 1. | 6 2 B5 1. | 8 2 E6 1. | 10 3 F#6 1. <E6 | 13 1 E6 .8 | 14 2 C#6 .9", 3: "0 2 B5 1. | 2 1 C#6 .85 | 3 1 B5 .85 | 4 2 G#5 .95 | 6 2 E5 .9 | 8 4 F#5 1. ~",
        4: "0 2 C#6 1. | 2 2 C#6 .85 | 4 4 E6 1. ~ | 8 2 B5 .95 | 10 2 B5 .8 | 12 4 C#6 1. ~", 5: "0 2 G#5 1. | 2 1 B5 .85 | 3 1 C#6 .85 | 4 2 B5 1. | 6 2 G#5 .9 | 8 2 F#5 .95 | 10 1 G#5 .8 | 11 1 B5 .85 | 12 4 G#5 1. ~",
        6: "0 2 C#6 1. | 2 2 C#6 .85 | 4 4 F#6 1. <E6 ~ | 8 2 E6 .95 | 10 2 C#6 .85 | 12 4 B5 1. ~", 7: "0 3 G#5 1. | 3 3 B5 .9 | 6 2 C#6 .95 | 8 5 F#5 1. ~"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
HARM = {0: "F#1 F#1", 1: "F#1 E1", 2: "D2 D2", 3: "E1 F#1", 4: "D2 D2", 5: "C#2 C#2", 6: "F#1 F#1", 7: "C#2 F#1"}
# the bass: short answers on the offbeats while the strings call, then its own phrase; (step, length, interval above the root, strength)
CALL = ((2, 1.3, 0, .9), (6, 1.3, 0, .9))
ANSWER = {0: ((9, .8, 12, .85), (10, 1.2, 0, 1.), (11.0, .8, 12, .9), (13, .8, 7, .85), (14, 1.2, 10, 1.), (15, .8, 12, .9)), 1: ((9, .8, 0, .9), (10, 1.5, 12, 1.), (13, .8, 0, .9), (14, 1.7, 12, 1.)),
          2: ((10, 1.3, 0, .95), (13, .8, 12, .8), (14, 1.3, 0, .95)), 3: ((9, .8, 0, .85), (10, .9, 12, 1.), (11, .8, 10, .9), (13, .8, 7, .9), (14, .9, 5, 1.), (15, .8, 7, .95))}
SHOUT = {1: "8 10 12", 3: "12 14", 5: "", 7: "10 12 14"}
CHO = {"F#1": ("F#4", "C#5"), "E1": ("G#4", "B4"), "D2": ("F#4", "B4"), "C#2": ("G#4", "C#5")}
UNDER = {"F#1": "C#4", "E1": "B3", "D2": "D4", "C#2": "C#4"}
STAB = {"F#1": "F#4 B4 C#5", "E1": "E4 G#4 B4", "D2": "F#4 G#4 C#5", "C#2": "F#4 G#4 C#5"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(46.5, 120, 460, .021, .0055, .048, .046, .28, 1.9, .42, .18, "v3")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); r = [nn(x) for x in H]; full = f in (2, 4, 5, 6)
        for s, l, iv, v in CALL + ANSWER[2 if full else f % 4]:
            m = r[int(s) // 8]; B.add("bass", donk(m + iv, C.d(b, s, l) * .95, None, None, v), C.t(b, s), 1.22 if s > 8 and not full else 1.)
            if s > 8 and not full: B.add("answer", st(pipa(m + iv + 24, C.d(b, s, l), v, int(s) + b).mean(1), .0), C.t(b, s))                  # the answer must also be heard on a phone
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, real=.9, snare=.8, bang=.25), C.t(b, s))
        for s in range(16):
            v = (.5, .25, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.95, s + b, True), .2), C.t(b, s))
            B.add("shaker", st(shaker((.5, .35, .85, .55)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid("..6..4.6..6..4.6" if b % 4 != 3 else "..6..4.6....7889"): B.add("tanggu", st(tanggu(v, s + b, (0, 3, -2)[s % 3], .28), (-.35, .35)[s % 2]), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            y = zheng(e["m"], e["d"], e["v"], b * 2 + i, e["frm"], e["to"], .30 if "~" in e["fl"] else 0., ring=.34, bite=.9, shine=.35); B.add("lead", y, e["t"]); B.add("lead", pipa(e["m"], min(e["d"], .2), e["v"], i + b, e["frm"]), e["t"], .55)
        for s in (2, 6, 10, 14): B.add("stab", stab(ns(STAB[H[s // 8]]), .10, .9 if s % 8 == 2 else .75), C.t(b, s))
        for j, s in enumerate(float(x) for x in SHOUT.get(f, "").split()):
            last = f == 1 and s == 12 or f in (3, 7) and s == 14; d = C.d(b, s, 3.6) if f == 1 and s == 12 else .215; a_, s_ = CHO[H[1]]
            for part, q, p, dy in (("S", s_, -.35, "f"), ("S", a_, .35, "mf"), ("A", a_, .6, "f"), ("A", UNDER[H[1]], -.6, "mf")): y, h = aah(part, nn(q), d, 1., 0, None, rel=.14, att=.010, enter=.45, dyn=dy); B.add("shout", st(y, p), C.t(b, s) - .004 + .006 * (p > 0))
            if f == 1: B.add("tanggu", st(tanggu(1., j, -4 if s < 12 else -7, .45), 0.), C.t(b, s), 1.1)
            if f == 1 and s == 12: B.add("gong", st(xiaoluo(1., b, 6), .15), C.t(b, s))
        if f in (2, 4, 5, 6):
            for h in ((0, 8), (8, 8)) if H[0] != H[1] else ((0, 16),):
                for part, q, w in (("S", CHO[H[h[0] // 8]][1], ((1., -.4, 0.), (1., .4, .009))), ("A", CHO[H[h[0] // 8]][0], ((.9, .65, .004), (.9, -.65, .012)))): women(lambda y, t, g: B.add("choir", y, t, g), [dict(m=nn(q), v=1., frm=None, to=None, fl="n", t=C.t(b, h[0]), d=C.d(b, h[0], h[1] - .6))], part, w)
        if f == 5: q = line(C, b, "8 2 C#6 .8 g | 10 1 E6 .9 | 11 1 F#6 .9 | 12 4 E6 1. g"); B.add("dizi", dizi(q, b), q[0]["t"], 1., -.25)
        if b % 4 == 0: B.add("gong", st(xiaoluo(.9, b, 8), -.15), C.t(b, 0))
    B.add("impact", boom(46.2, .9), C.t(0)); B.add("impact", st(daluo(.35, 1)), C.t(0)); B.add("impact", crash(.55, 3.), C.t(0))
    opening(B); return B


def opening(B):
    """under the narrator: a night procession that comes nearer. Strings try the call, wood and the lion drum answer, the women stand far away"""
    for j, x in enumerate("F#2 C#3 F#3 B3 C#4 F#4".split()): B.add("i_zheng", st(S.play("gz", nn(x), 1.5, 1., j, .3, tilt=False), -.4 + .16 * j), .002 + .013 * j, .42)
    T = {-3: "0 2 F#5 | 2 1 B5 .8 | 3 1 G#5 .85 | 4 2 C#6 1. | 6 5 B5 1. ~ | 11 1 G#5 .7 | 12 2 F#5 .85 | 14 2 G#5 .85", -2: "0 2 E5 | 2 1 G#5 .8 | 3 1 F#5 .85 | 4 2 B5 1. | 6 5 G#5 1. ~ | 11 1 F#5 .7 | 12 2 C#5 .85 | 14 2 E5 .85", -1: "0 2 F#5 | 2 1 B5 .8 | 3 1 G#5 .85 | 4 2 C#6 1. | 6 2 B5 1. | 8 2 C#6 1. | 10 2 E6 1."}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_zheng", zheng(e["m"], e["d"], e["v"], i + b, e["frm"], None, .35 if "~" in e["fl"] else 0., ring=.6, low=.30), max(e["t"], .002))
        for s, v in grid("..6..5.6..6..5.6"): x = {-3: "F#4 C#5", -2: "E4 G#4", -1: "D4 B4" if s < 8 else "E4 G#4"}[b].split()[s % 2]; B.add("i_pipa", st(pipa(nn(x), .14, v, s).mean(1), (-.7, .7)[s % 2]), C.t(b, s))
        for s, v in grid({-3: "9...5...6.6.9...", -2: "9...5...6.6.9...", -1: "9...6...7.7.8.88"}[b]): B.add("i_drum", st(tanggu(v, s, -4 if v > .9 else 0, .42), (-.15, .2)[(s // 2) % 2]), max(C.t(b, s), .002))
        for s, v in grid("6.6.7.6.6.6.7.66" if b > -3 else "..6...6...6...66"): B.add("i_wood", st(bangzi(v * .7, s, 2 + 3 * (s % 4 == 0)), .45), C.t(b, s)); B.add("i_wood", st(shaker(v, s), -.5), C.t(b, s), 1.2)
        for s, l, iv in ((0, 5.5, 0), (6, 1.4, 12), (8, 5.5, 0), (14, 1.4, 7)): x = {-3: "F#1", -2: "C#2", -1: "D2" if s < 8 else "E1"}[b]; B.add("i_bass", elastic(nn(x) + iv, C.d(b, s, l), None, None, .6, idx=1.7, tau=.25, floor=.8, g=1.6), max(C.t(b, s), .002))
    N_ = lambda b, m, l=16, s=0, v=1., f="n": dict(m=nn(m), v=v, frm=None, to=None, fl=f, t=C.t(b, s), d=C.d(b, s, l))
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), [N_(-3, "C#5", v=.9), N_(-2, "B4", v=.95), N_(-1, "B4", 8, v=1.05), N_(-1, "C#5", 7.6, 8, 1.2, "")], "S", ((1., -.45, 0.), (1., .45, .009)), swell=.08)
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), [N_(-3, "F#4", v=.9), N_(-2, "G#4", v=.95), N_(-1, "F#4", 8, v=1.05), N_(-1, "G#4", 7.6, 8, 1.2, "")], "A", ((.9, .7, .004), (.9, -.7, .012)), swell=.08)
    [B.add("i_zheng", zheng(nn(x), .1, .65 + .1 * i, i, ring=.2), C.t(-1, 12 + i)) for i, x in enumerate("B5 E6 C#6 F#6".split())]; B.add("i_gong", st(daluo(.8, 1, 3.2)), .002)


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.6), "bass": dict(l=-14.0, hp=32, mono=1, dip=(.92, .03, .05), eq=(("peak", 230, .8, 1.), ("peak", 600, .7, -4.), ("highshelf", 900, .7, -3.))), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-20.0, hp=180, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-29, hp=5200, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "tanggu": dict(l=-23.0, hp=85, room=-13), "gong": dict(l=-26, hp=220, hall=-14),
    "answer": dict(l=-16.8, hp=150, eq=(("peak", 1300, .8, -2.),), dip=(.5, .03, .05), room=-18),
    "lead": dict(l=-10.8, soft=10, hp=320, eq=(("peak", 500, .8, -1.), ("peak", 1100, .8, 1.), ("peak", 2300, .8, -1.5), ("peak", 3600, .7, -4.5), ("highshelf", 6000, .7, -5.)), dip=(.10, .02, .06), hall=-18, room=-16, echo=-20), "stab": dict(l=-26, hp=300, wide=2., dip=(.5, .03, .1), room=-16), "dizi": dict(l=-20, hp=500, hall=-10, echo=-13),
    "choir": dict(l=-21.0, hp=240, eq=(("peak", 420, .8, -2.), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.5)), wide=2., hall=-8, dip=(.35, .03, .16)), "shout": dict(l=-16.8, hp=250, eq=(("peak", 420, .8, -1.5), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.)), hall=-10, room=-12),
    "i_zheng": dict(l=-17.5, hp=170, eq=(("peak", 400, .8, -3.), ("highshelf", 5200, .7, 5.)), hall=-11, echo=-17), "i_pipa": dict(l=-23, hp=300, eq=(("highshelf", 5200, .7, 5.),), hall=-12), "i_drum": dict(l=-20.5, hp=50, hall=-13), "i_wood": dict(l=-28, hp=500, room=-12), "i_bass": dict(l=-19, hp=30, mono=1),
    "i_choir": dict(l=-15.5, hp=220, eq=(("peak", 420, .8, -3.), ("peak", 1150, .9, 3.5), ("peak", 2900, .8, 4.5)), wide=2., hall=-5.5), "i_gong": dict(l=-27, hp=70, hall=-14)}
