"""A - THE CENSUS. 134.33 BPM (37.5 bars = 67.000 s), D dorian that keeps losing its B natural, swung 16ths.
THE TUNE IS A TALLY MARK. Four quick strokes of the hammer on one string, then the stroke that crosses them:   | | | |  /
Four 16ths and a landing, then two 16ths of air: seven steps. The kick counts in four, so every crossing stroke lands somewhere else (steps 5, 12, 3, 10): that is the hypnosis.
The strokes stay on one note; the crossings walk down by one each time: D  C  B  A   |   D  C  B flat  D.   B or B flat: somebody was born, somebody died.
BEFORE THE DROP the band stops and the tally sticks strike four times alone. The crossing stroke is the drop.
THE FLOOR is small-room house: kick on every beat, a round bass that only speaks between the kicks, organ stabs, skins and hands."""
from flock import *
from flock import _s
NAME, BPM, SW, NB, LUFS, CEIL = "A_THE_CENSUS", tempo(37.5), .56, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM; KEY = "D minor (dorian, B natural against B flat)"
P1 = ([(0, "A4", "D5"), (7, "A4", "C5"), (14, "A4", "B4"), (21, "G4", "A4")], ((28, 1.8, "F4", .8), (30, 1.8, "E4", .85)))
P2 = ([(0, "A4", "D5"), (7, "A4", "C5"), (14, "G4", "Bb4"), (21, "E4", "D4")], ())
P3 = ([(0, "A4", "D5"), (7, "A4", "C5"), (14, "G4", "Bb4"), (21, "E4", "D4")], ((28, .9, "D4", .7), (29, .9, "F4", .75), (30, .9, "G4", .8), (31, .9, "A4", .85)))
Q1 = ([(0, "D5", "F5"), (7, "D5", "E5"), (14, "C5", "D5"), (21, "Bb4", "C5")], ((28, 1.8, "Bb4", .8), (30, 1.8, "G4", .85)))
Q2 = ([(0, "D5", "F5"), (7, "D5", "E5"), (14, "C5", "D5"), (21, "A4", "C#5")], ((28, 1.8, "E5", .85), (30, 1.8, "C#5", .8)))
BLOCK = {0: P1, 2: P2, 4: P1, 6: P3, 8: Q1, 10: Q2, 12: P1, 14: P2}
CH = {"Dm": ("D2", "D3 A3 D4", "F4 A4 D5"), "G": ("G1", "G2 D3 G3", "G4 B4 D5"), "F": ("F1", "F2 C3 F3", "F4 A4 C5"), "A": ("A1", "A2 E3 A3", "E4 A4 C#5"), "Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "Bb": ("Bb1", "Bb2 F3 Bb3", "F4 Bb4 D5"), "C": ("C2", "C3 G3 C4", "E4 G4 C5")}
_a, _b, _c, _d = [(0, "Dm"), (14, "G")], [(0, "G"), (5, "F"), (12, "A")], [(0, "Dm"), (14, "Gm")], [(0, "Gm"), (5, "A"), (9, "Dm")]
PLAN = {0: _a, 1: _b, 2: _c, 3: _d, 4: _a, 5: _b, 6: _c, 7: _d, 8: [(0, "Bb"), (11, "C"), (14, "F")], 9: [(0, "F"), (5, "Gm"), (12, "C")], 10: [(0, "Bb"), (11, "C"), (14, "F")], 11: [(0, "F"), (5, "A")], 12: _a, 13: _b, 14: _c, 15: _d, 16: [(0, "Dm")]}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
_D = "2 1.5 D2 1. | 5 .8 D3 .72 | 6 1.6 D2 1. | 9 .8 A2 .8 | 10 1.6 C3 .95 >D3 | 13 .8 D2 .8 | "
BASS = {0: _D + "14 1.9 G1 1.", 1: "2 1.5 G1 1. >A1 | 5 .8 F2 .85 | 6 1.6 F2 1. | 9 .8 C3 .8 | 10 1.6 F2 .95 | 13 .8 A1 .85 | 14 1.9 A1 1. >C#2", 2: _D + "14 1.9 Bb1 1.", 3: "2 1.5 G1 1. | 5 .8 A1 .9 | 6 1.6 A1 1. | 9 2.4 D2 1.",
        4: _D + "14 1.9 G1 1. >A1", 5: "2 1.5 G1 1. | 5 .8 F2 .85 | 6 1.6 F2 1. >G2 | 9 .8 C3 .85 | 10 1.6 F2 .95 | 13 .8 A1 .85 | 14 .9 A1 1. | 15 .9 C#2 .95", 6: _D + "14 1.9 Bb1 1. >A1", 7: "2 1.5 G1 1. | 5 .8 A1 .9 | 6 1.6 A1 1. >C#2 | 9 1.6 D2 1. | 12.5 .5 D3 .7 | 13 .8 C3 .85 | 14 .9 A2 .9 | 15 .9 C2 .95",
        8: "2 1.5 Bb1 1. | 5 .8 Bb2 .75 | 6 1.6 Bb1 1. | 9 .8 F2 .8 | 10 .9 Bb1 .9 | 11 1.6 C2 1. | 14 1.9 F2 1.", 9: "2 1.5 F2 1. | 5 .8 G1 .9 | 6 1.6 G1 1. | 9 .8 D2 .8 | 10 1.6 G2 .95 | 13 .8 C2 .85 | 14 1.9 C2 1. >A1", 11: "2 1.5 F2 1. | 5 .8 A1 .9 | 6 1.6 A1 1. | 9 .8 E2 .8 | 10 1.6 A2 .95 >G2 | 13 .8 A1 .85 | 14 1.9 C#2 1."}
BASS |= {10: BASS[8], 12: BASS[4], 13: BASS[5], 14: BASS[6], 15: BASS[3]}
ALL = range(NB); STOP = (3, 15)


def tallies(b0):
    """one block of two bars -> strokes [(bar, step, midi, vel)], crossings [(bar, step, length, midi, next crossing's distance)], fill"""
    T, F = BLOCK[b0]; S_, X = [], []
    for g, a, x in T: S_ += [(b0 + (g + i) // 16, (g + i) % 16, nn(a), v) for i, v in enumerate((.62, .50, .60, .72))]; X.append((b0 + (g + 4) // 16, (g + 4) % 16, 2.8, nn(x)))
    return S_, X, [(b0 + g // 16, g % 16, l, nn(n), v) for g, l, n, v in F]


def rhythm(D):
    for b in ALL:
        s = b in STOP; full = b >= 4
        thump(D, b, (0, 4, 8) if s else (0, 4, 8, 12), 1., f1=51, f0=215, hold=.052, dec=.092, length=.34, g=2.1, click=.40, real=.42)
        smack(D, b, (4,) if s else (4, 12), 1., .55, 1.1, crowd=.95, synth=.75)
        k = lambda p: p if not s else p.replace(" ", "")[:10] + "......"
        hats(D, b, k("3.63 3.63 3.63 3.64"), "hh_c", "hat", -.3); hats(D, b, k("..9. ..9. ..9. ..9."), "hh_o", "ohat", .22, .11)
        hits(D, b, k("6354 6354 6354 6365"), "shaker_s", "shk", 1., .38)
        hits(D, b, k("...6 ..4. .6.4 ..65"), "conga", "hands", 1., -.32); hits(D, b, k("..5. ...7 ..5. .6.."), "tumba", "hands", 1., -.18)
        hits(D, b, k("7... ..5. ...6 ..5."), "frame", "skin", 1., .2); hits(D, b, k("..4. 5..4 ..45 ..4."), "frame_sm", "skin", 1., .35)
        if full and not s: hits(D, b, "5.65 5.65 5.65 5.65", "tamb2", "tamb", 1., .48); hits(D, b, "...4 .... ...4 ..5.", "rope_l", "ghosts", 1., -.1)
        if s:                                                                      # the tally sticks alone: four strokes. The fifth is the drop
            for i, v in enumerate((.72, .80, .90, 1.)): t = D.t(b, 12 + i); D.add("sticks", tick(v, -5, i), t, 1.5 * v, -.12); D.add("sticks", tick(v, -1, i + 2), t + .003, 1.1 * v, .15); D.add("skin", S.drum("frame", .6 + .1 * i) * 10, t, 1.2 * v); D.add("clap", S.drum("clap_g", .9) * 10, t, .55 * v, (-.4, .4)[i % 2]); D.note("sticks", b, 12 + i, 1, 60, v)
    for b in range(0, NB, 2):                                                      # every tally is cut into wood; the crossing is a rim and a snap
        S_, X, F = tallies(b)
        for i, (c, st, m, v) in enumerate(S_): D.add("sticks", tick(v, (0, 1, 0, 2)[i % 4], i), D.t(c, st), .55 * v, -.25)
        for c, st, l, m in X: D.add("sticks", S.drum("snap", .95) * 10, D.t(c, st), .9, .25); D.add("sticks", tick(1., -6), D.t(c, st), .7, -.05)
    for b, v, w in ((0, .5, .5), (4, 1., 1.), (8, .5, .4), (12, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for b in (3, 7): D.add("skin", S.drum("tom_l", .95) * 10, D.t(b, 9), 1.2)
    D.add("rise", rise(D.beat * 1.5, 4), D.t(4) - D.beat * 1.5, .8)
    L = basslines(D, BASS, gate=.90); subline(D, L, bal=.6, g=1.8, dec=1.0, punch_=6, harm=.30); play_bass(D, L, round_bass, "synb")
    for i, (t, d, m, to, v) in enumerate(L): q = m + 12 if m < 45 else m; D.add("arco", tagel(q, min(d, .28), v, i), t - .003, 1.)
    return D


def tune(D):
    for b0 in BLOCK:
        S_, X, F = tallies(b0); big = b0 >= 4
        for i, (b, st, m, v) in enumerate(S_):
            t = D.t(b, st); d = D.d(b, st, 1); k = D.k("du"); D.note("strokes", b, st, .9, m, v)
            D.add("dulc", dulcimer(m, d * .9, v, k, hi=.0, body=.25), t, 1., -.10); D.add("pluck", pluck(m, d * .6, None, v, fc=480., env=2600., dec=.045), t)
        for i, (b, st, l, m) in enumerate(X):
            t = D.t(b, st); d = D.d(b, st, l); k = D.k("du"); c = [x for x in high(b, st) if x < m - 1][-2:]; D.note("lead", b, st, l, m, 1.)
            D.add("dulc", slash(c + [m], d, 1., k, hi=.42, body=.55), t - .010 * len(c), 1.25, .08); D.add("pluck", pluck(m, d * .55, None, 1., fc=700., env=4600., dec=.085), t); D.add("wire", frost(m, d * .7, .8), t, 1., .2)
            D.add("bows", vsec(m - 12, d * .75, 1., k, "va", solo=0.), t - .008, 1.); D.add("bows", chug(low(b, st)[:2], min(d, .2), 1., k), t - .008, .8)
            if big: D.add("stack", saws7(m, d * .9, None, 1., 3600.), t); D.add("stack", saws7(m - 12, d * .9, None, 1., 3600.), t, .8)
        for b, st, l, m, v in F:
            t = D.t(b, st); d = D.d(b, st, l); D.note("lead", b, st, l, m, v); D.add("dulc", dulcimer(m, d, v, D.k("du"), hi=.35), t, 1.1); D.add("pluck", pluck(m, d * .5, None, v), t); D.add("bows", vsec(m - 12, d * .7, v, D.k("du"), "va", solo=0.), t - .008, .8)
    return D


def village(D):
    # after the drop the crossings are sung: each one is held until the next one comes. Two wooden pipes in the old parallel fourths and thirds, a fiddle an octave below
    for b0 in (4, 6, 8, 10, 12, 14):
        S_, X, F = tallies(b0); g = [16 * b + st for b, st, l, m in X] + ([16 * F[0][0] + F[0][1]] if F else [16 * b0 + 31]); sg = []
        for i, (b, st, l, m) in enumerate(X): e = min(g[i + 1], g[i] + 7) if i + 1 < len(g) else g[i] + 5; e = min(e, 16 * 15 + 11) if b == 15 else e; sg.append((D.t(b, st), (D.t(0, e) - D.t(b, st)) * .97, m, 1., ["c"] if i in (0, 2) else []))
        for b, st, l, m, v in F: sg.append((D.t(b, st), D.d(b, st, l) * .95, m, v, []))
        for y, t, p in pipe(sg, idx=b0, vib=.10): D.add("pipes", y, t, 1., p - .1)
        lo = {74: 69, 72: 67, 71: 67, 70: 67, 69: 65, 77: 74, 76: 72, 73: 69, 62: 57, 65: 62, 64: 61, 67: 64}
        if b0 >= 6: [D.add("pipes", y, t, .55, p + .3) for y, t, p in pipe([(t, d, lo.get(m, m - 5), v, []) for t, d, m, v, f in sg], idx=b0 + 3, vib=.08)]
        for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.07, idx=b0, bite="kc_st"): D.add("celli", y, t - .010, 1., .22)
    # organ stabs between the kicks
    for b in ALL:
        for st, l, v in ((3, .9, .8), (6, 1.3, 1.), (11, .9, .85), (14, 1.2, .95)) if b % 2 == 0 else ((3, .9, .8), (6, 1.3, 1.), (10, 1.2, .9), (13, .9, .8)):
            if b in STOP and st > 8: continue
            D.add("stab", stab(high(b, st), D.d(b, st, l) * .85, v, 2400. if b < 4 else 3400.), D.t(b, st) + D.hum(.0015)); D.note("stab", b, st, l, high(b, st)[-1], v)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.0); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.3; D.echo = .75; rhythm(D)
    if only != "db": tune(D); village(D)
    for b, st, w, k in ((0, 0, "four strokes and a crossing: the tally", 3), (3, 9, "home on D, the band stops", 2), (3, 12, "the tally sticks alone: one, two, three, four", 3), (4, 0, "DROP: the crossing stroke; pipes sing the count", 3), (6, 0, "a second pipe below", 1), (8, 0, "second tune: the strokes a fourth higher", 2), (12, 0, "first tune again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-1.6, 2.2, -1.2, -1.2, pres=1.5, wide=1.)
PARTS = [("lead", "dulc"), ("bass", "sub")]; LEADS = ["dulc", "pluck", "wire", "bows", "stack", "pipes"]; TUNES = ["lead"]; ALSO = ["strokes"]
INTRO, IBARS = None, 2
RIDES = dict(dulc=[(0, 0.), (4, .6)], sub=[(0, -.4), (4, .4)], synb=[(0, -.4), (4, .6)], clap=[(0, -.5), (4, .7)], stab=[(0, -2.), (4, 0.)], hands=[(0, -.5), (4, .4)], sticks=[(0, 0.), (4, -1.)])
T = dict(kick=-9.4, sub=-11.4, synb=-14.0, arco=-23, snare=-22, clap=-19.8, ghosts=-29, hat=-29, ohat=-24.5, shk=-27, tamb=-28.5, hands=-23.5, skin=-24, sticks=-25, crash=-27, boom=-23, rise=-28,
         dulc=-15.6, pluck=-20.5, wire=-25, bows=-23.5, stack=-23, pipes=-20.5, celli=-25.5, stab=-22.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=400, pump=.7, hold=.02, rel=.06), synb=dict(hp=85, mono=1, pump=.45, hold=.02, rel=.06), arco=dict(hp=120, room=.12, pump=.2), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=370), ghosts=dict(hp=200, room=.14), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=4000, lp=12000, soft=-6, pump=.4), shk=dict(hp=3000, lp=12000), tamb=dict(hp=3500, lp=12000), hands=dict(hp=90, room=.2, soft=-3, punch=2), skin=dict(hp=70, room=.2, pump=.3), sticks=dict(hp=350, lp=9000, room=.25, plate=.06), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=500, lp=10000),
          dulc=dict(ms=1.5, hp=180, soft=-3, punch=2, room=.12, plate=.12, echo=.05, eq=[("peak", 900, .8, 1.5), ("peak", 3300, 1., -1.5)]), pluck=dict(hp=200, lp=7000, plate=.10, pump=.2), wire=dict(hp=300, lp=8000, plate=.2, echo=.1), bows=dict(ms=2, hp=130, soft=-3, punch=2, room=.2, plate=.08, pump=.2, eq=[("peak", 2900, 1., -1.5)]), stack=dict(ms=2, hp=180, lp=7500, pump=.5, plate=.06), pipes=dict(hp=220, room=.2, plate=.26, echo=.07, eq=[("peak", 2800, 1., -2.)]), celli=dict(hp=120, room=.2, plate=.16, pump=.2), stab=dict(ms=2, hp=220, lp=7000, pump=.35, room=.12, plate=.10))
CHECK = [(0, 2, "tally"), (2, 4, "to the stop"), (4, 6, "drop"), (6, 8, "two pipes"), (8, 12, "second tune"), (12, 16, "return")]
