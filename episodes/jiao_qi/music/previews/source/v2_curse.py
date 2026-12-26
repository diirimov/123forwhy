"""V2 THE CRAWLING CURSE: 136 BPM, G yu (G Bb C D F). Something climbs from the feet to the heart: the tune rises a step in every bar and drags each of its long notes up out of the semitone below; the bass climbs with it (G, Bb, C, E flat); a string pattern in threes walks up through every bar, from left to right.
The fingers roll on the string (lunzhi), a rolling bass runs on every sixteenth between the kicks, the women slide."""
from jq import *
NAME, BPM = "JIAO_QI_V2_CRAWLING_CURSE", 136
C = Clock(BPM, 12, 12, .5)
LEAD = {0: "0 3 G4 | 3 3 Bb4 .9 | 6 2 C5 .95 | 8 7 D5 1. <C#5", 1: "0 3 Bb4 | 3 3 C5 .9 | 6 2 D5 .95 | 8 7 F5 1. <E5", 2: "0 3 C5 | 3 3 D5 .9 | 6 2 F5 .95 | 8 3 G5 1. <F#5 | 11 3 F5 .9 | 14 2 G5 1. <F#5",
        3: "0 2 Bb5 1. | 2 1 G5 .85 | 3 3 F5 .95 | 6 2 G5 .9 | 8 3 F5 1. | 11 1 D5 .85 | 12 2 C5 .95 | 14 2 Ab4 1.",
        4: "0 3 G4 | 3 3 Bb4 .9 | 6 2 D5 1. <C#5 | 8 3 Bb4 .95 | 11 3 C5 .9 | 14 2 F5 1. <E5", 5: "0 3 C5 | 3 3 D5 .9 | 6 2 G5 1. <F#5 | 8 3 D5 .95 | 11 3 F5 .9 | 14 2 Bb5 1. <A5",
        6: "0 5 C6 1. <B5 | 6 2 Bb5 .9 | 8 3 G5 1. | 11 3 F5 .9 | 14 2 D5 .9", 7: "0 3 Eb5 | 3 3 D5 .9 | 6 2 C5 .95 | 8 7 Ab4 1. >G4"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
HARM = {0: "G1 G1", 1: "Bb1 Bb1", 2: "C2 C2", 3: "Eb2 Ab1", 4: "G1 Bb1", 5: "C2 Eb2", 6: "C2 Bb1", 7: "Eb2 Ab1"}
LADDER = ns("G3 Bb3 C4 D4 F4 G4 Bb4 C5 D5 F5 G5 Bb5 C6 D6 F6")
START = {0: 5, 1: 6, 2: 7, 3: 9, 4: 5, 5: 7, 6: 8, 7: 6}
LOW = {0: "G4 >Ab4", 1: "Bb4 >C5", 2: "C5 >D5", 3: "Bb4 >Ab4", 4: "G4 >Bb4", 5: "C5 >Eb5", 6: "C5 >Bb4", 7: "Bb4 >C5"}               # what the sopranos do in a bar: creep
MID = {0: "D4", 1: "F4", 2: "G4", 3: "Eb4", 4: "D4", 5: "G4", 6: "G4", 7: "Eb4"}
HITS = {1: "10 13", 3: "3 6 9 14", 5: "3 6", 7: "9 11 14"}             # accents where nobody expects them
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def crawl(add, b, i0, v=1., steps=range(16), oct_=0, m0=0):
    """threes and twos over the four beats: low, low, and a top that climbs; every group stands a little further to the right"""
    G = ((0, 3), (3, 3), (6, 3), (9, 3), (12, 2), (14, 2))
    for g, (s, l) in enumerate(G):
        for k in range(l):
            if s + k not in steps: continue
            top = k == l - 1; m = LADDER[min(i0 + (g + 1 if top else 0), len(LADDER) - 1)] + oct_; y = pipa(m, .11, v * (1. if top else .62 if k == 0 else .5), g * 3 + k + b).mean(1); add(st(y, (-.75 + .30 * g) * (1 if b % 2 == 0 else -1)), C.t(b, s + k))


def play():
    B = Bus(C.n); k = kick(49, 85, 380, .020, .005, .050, .050, .28, 1.8, .36, .22, "v2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = [nn(x) for x in HARM[f].split()]; hits = [float(x) for x in HITS.get(f, "").split()]
        for s in range(16):                                            # the rolling bass: three strokes after every kick
            if s % 4 == 0: continue
            m = r[s // 8]; v = (0, .72, 1., .82)[s % 4]; up = {7: 12, 11: 0, 14: 12}.get(s, 0) if b % 2 == 0 else {6: 12, 11: 12, 15: 7}.get(s, 0)
            if m >= 50 and up == 12: up = 7
            B.add("bass", roller(m + up, C.beat / 4 * (.92 if s % 4 != 3 else .85), None, None, v), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, real=.45, snare=.9), C.t(b, s))
        for s in range(16):
            v = {0: .62, 3: .75, 6: .75, 9: .75, 12: .75, 14: .75}.get(s, .30); B.add("hats", st(hat(v, s + b), .35 * np.sin(TAU * (b * 16 + s) / 32)), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.75, s + b, True), -.2), C.t(b, s))
            if s in (0, 3, 6, 9, 12, 14): B.add("muyu", st(muyu(.9 if s in (3, 9) else .65, s, (4, 0, 7, 2, 9, 5)[(0, 3, 6, 9, 12, 14).index(s)]), (.4, -.4)[s % 2]), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", st(lunzhi(e["m"], e["d"], e["v"], i + b, e["frm"], e["to"]), -.05), e["t"] - .004); B.add("lead", zheng(e["m"], min(e["d"], .5), e["v"], b * 2 + i, e["frm"], e["to"], 0., ring=.30, shine=.5), e["t"], .85)
            if b < 2: B.add("lead", zheng(e["m"] + 12, min(e["d"], .5), e["v"], b * 2 + i, e["frm"] and e["frm"] + 12, None, 0., ring=.30, shine=0.), e["t"], .42)          # the drop must not feel smaller than the opening
        crawl(lambda y, t: B.add("crawl", y, t), b, START[f], .8 if f == 3 else 1.)
        for j, s in enumerate(hits): B.add("hits", st(tanggu(1., j + b, (3, 0, -2, 5)[j % 4], .30), (-.35, .35)[j % 2]), C.t(b, s)); B.add("hits", st(bo(.55, j + b, 4., .22), .2), C.t(b, s))
        if b % 4 == 0: B.add("gong", st(xiaoluo(1., b, 5), -.15), C.t(b, 0))
        w = LOW[f].split(); hi = [dict(m=nn(w[0]), v=1., frm=None, to=nn(w[1][1:]), fl="n", t=C.t(b, 0), d=C.d(b, 0, 15.2))]; women(lambda y, t, g: B.add("choir", y, t, g), hi, "S", ((1., -.45, 0.), (1., .45, .009)), swell=.30)
        women(lambda y, t, g: B.add("choir", y, t, g), [dict(m=nn(MID[f]), v=1., frm=None, to=None, fl="n", t=C.t(b, 0), d=C.d(b, 0, 15.2))], "A", ((.75, .7, .004), (.75, -.7, .012)), swell=.30)
        for j, s in enumerate(hits[:2] if f != 3 else hits):
            for part, q, p, dy in zip("SSAA", ("C5 Ab4 Ab4 Eb4" if HARM[f].split()[int(s) // 8] == "Ab1" else "D5 G4 G4 D4").split(), (-.3, .3, .6, -.6), ("f", "mf", "f", "mf")): y, h = aah(part, nn(q), .25, 1., 0, None, rel=.14, att=.010, enter=.45, dyn=dy); B.add("shout", st(y, p), C.t(b, s) - .004)
    B.add("impact", boom(49., 1.0), C.t(0)); B.add("impact", st(daluo(.35, -1)), C.t(0)); B.add("impact", crash(.45, 3.), C.t(0))
    opening(B); return B


def opening(B):
    """under the narrator: the crawling pattern from the lowest strings upward, a pulse from below, women who slide"""
    for b, i0, steps, v in ((-3, 1, (0, 2, 3, 5, 6, 8, 9, 11, 12, 13, 14, 15), .85), (-2, 3, range(16), .95), (-1, 6, range(16), 1.05)): crawl(lambda y, t: B.add("i_crawl", y, max(t, .002)), b, i0, v, steps, 12 if b < -1 else 0)
    T = {-3: "0 6 G4 1. | 6 4 Bb4 .9 | 10 6 C#5 1. <C5 >D5", -2: "0 6 Bb4 1. | 6 4 C5 .9 | 10 6 E5 1. <D5 >F5", -1: "0 3 C5 1. | 3 3 D5 .9 | 6 2 F5 .95 | 8 4 G5 1. <F#5"}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", st(lunzhi(e["m"], e["d"], e["v"], i + b, e["frm"], e["to"]), .1), max(e["t"], .002)); B.add("i_lead", zheng(e["m"], e["d"], e["v"], i, e["frm"], e["to"], 0., ring=.5, low=.25), max(e["t"], .002), .8)
        for s in range(16):
            if s % 4 == 2 or (b == -1 and s % 4 == 3): B.add("i_bass", roller(nn({-3: "G1", -2: "Bb1", -1: "C2" if s < 8 else "D2"}[b]), C.beat / 4 * 1.5, None, None, .8 if s % 4 == 2 else .6, fc=170, env=700, dec=.05), C.t(b, s))
            if s in (0, 3, 6, 9, 12, 14): B.add("i_wood", st(muyu(.95 if s in (0, 6, 12) else .7, s, (4, 0, 7, 2, 9, 5)[(0, 3, 6, 9, 12, 14).index(s)]), (.5, -.5)[s % 2]), max(C.t(b, s), .002))
            if b > -3: B.add("i_wood", st(hat({0: .5, 2: .8}.get(s % 4, .3), s), -.35), C.t(b, s), .25 + .25 * (b == -1))
        for s, l, x in ((0, 15.5, {-3: "G1", -2: "Bb1", -1: "C2"}[b]),): B.add("i_deep", elastic(nn(x), C.d(b, s, l), nn("D2") if b == -1 else None, None, .5, idx=1.3, tau=.6, floor=.7, g=1.5), max(C.t(b, s), .002))
        for s, v in grid("9.....6.....6..." if b < -1 else "9.....6...6.6.77"): B.add("i_drum", st(tanggu(v, s, -3 if s == 0 else 0, .45), (-.2, .2)[(s // 6) % 2]), max(C.t(b, s), .002))
    N_ = lambda b, m, to, l=16, s=0, v=1.: dict(m=nn(m), v=v, frm=None, to=to and nn(to), fl="n", t=C.t(b, s), d=C.d(b, s, l))
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), [N_(-3, "G4", "Ab4", v=.95), N_(-2, "Bb4", "C5"), N_(-1, "C5", "D5", 15.6, v=1.2)], "S", ((1., -.45, 0.), (1., .45, .009)), swell=.10)
    women(lambda y, t, g: B.add("i_choir", y, max(t, 0), g), [N_(-3, "D4", None, v=.95), N_(-2, "F4", None), N_(-1, "G4", None, 15.6, v=1.15)], "A", ((.8, .7, .004), (.8, -.7, .012)), swell=.10)
    B.add("i_lead", st(lunzhi(nn("Bb5"), C.d(-1, 12, 3.7), 1.1, 3, nn("A5"), nn("C6")), 0.), C.t(-1, 12)); B.add("i_gong", st(daluo(.8, -1, 3.2)), .002)


SPEC = {"_": dict(t60=1.5),
    "kick": dict(l=-14.2), "bass": dict(l=-14.4, hp=32, mono=1, dip=(.95, .035, .035), eq=(("peak", 190, .8, 1.), ("peak", 420, .8, -4.))), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-21.0, hp=190, eq=(("highshelf", 6000, .7, -3.),), room=-16), "hats": dict(l=-29.5, hp=5500, eq=(("highshelf", 11000, .7, -3.),)), "muyu": dict(l=-27, hp=250, room=-12), "hits": dict(l=-22.5, hp=80, room=-11), "gong": dict(l=-28, hp=200, hall=-14),
    "lead": dict(l=-11.2, soft=10, hp=300, eq=(("peak", 480, .8, -1.), ("peak", 1100, .8, 1.5), ("peak", 3600, .7, -4.), ("highshelf", 6000, .7, -5.)), dip=(.10, .02, .06), hall=-16, room=-18, echo=-21), "crawl": dict(l=-21.0, hp=350, eq=(("highshelf", 6000, .7, -3.),), dip=(.25, .02, .08), hall=-18, echo=-16),
    "choir": dict(l=-20.0, hp=230, eq=(("peak", 420, .8, -2.), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.5)), wide=2., hall=-8, dip=(.35, .03, .16)), "shout": dict(l=-23, hp=260, eq=(("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.)), hall=-7, room=-12),
    "i_crawl": dict(l=-20.5, hp=250, eq=(("peak", 700, .8, -2.), ("highshelf", 5200, .7, 5.)), hall=-13, echo=-15), "i_lead": dict(l=-18.5, hp=220, eq=(("peak", 450, .8, -3.), ("highshelf", 5200, .7, 5.)), hall=-10, echo=-16), "i_bass": dict(l=-20.5, hp=32, mono=1), "i_deep": dict(l=-22.5, hp=30, mono=1), "i_drum": dict(l=-23, hp=50, hall=-13), "i_wood": dict(l=-26, hp=300, room=-11),
    "i_choir": dict(l=-15.5, hp=220, eq=(("peak", 420, .8, -3.), ("peak", 1150, .9, 3.5), ("peak", 2900, .8, 4.5)), wide=2., hall=-5.5), "i_gong": dict(l=-27, hp=70, hall=-14)}
