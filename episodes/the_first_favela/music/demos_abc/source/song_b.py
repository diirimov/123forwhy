"""B - CLIMB THE HILL. 130 BPM, F sharp minor with D sharp: baile funk drums inside a house kick.
THE TUNE CLIMBS THE HILL one step at a time: four times the same little shout (da-da DAA da), each time a step higher, while THE BASS goes down to meet it and climbs back up beside it: F sharp, E sharp, D, D sharp, E, E sharp, F sharp.
At the top a long sliding shout, then three notes down and the hill laughs back (cuica, "hey!").
With the narrator the climb is heard once, step by step, over hand claps; after his last word it slides down and the whole street starts again from the bottom. Trombones (with their slides) and a tenor saxophone sing, a trumpet softly an octave above; at the top a crowd of men joins the shout.
The drums say what a baile says: tchu tcha tcha, tchu tchu tcha (3, 6 and 12), over four on the floor."""
from hill import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "THE_FIRST_FAVELA_B", 130., .5, 10, 10, -12.3, -2.0; KEY = "F# minor (sharp)"
cell = lambda s, a, c: f"{s} 1.6 {a} .92 | {s + 2} .8 {a} .85 | {s + 3} 2.7 {c} 1. u | {s + 6} 1.7 {a} .92"
M0 = cell(0, "F#3", "A3") + " | " + cell(8, "G#3", "B3"); M1 = cell(0, "A3", "C#4") + " | " + cell(8, "B3", "D#4")
M2 = "0 2.6 C#4 1. | 3 2.6 C#4 .95 n | 6 5.7 E4 1. S | 12 1.9 C#4 .92 | 14 1.9 B3 .92"
M3 = "0 1.6 A3 .92 | 2 .8 A3 .85 | 3 2.6 G#3 .95 | 6 2.6 F#3 1. f"
TUNE = {b: (M0, M1, M2, M3)[b % 4] for b in range(NB)}
INTRO_ = {-3: cell(8, "F#3", "A3"), -2: cell(0, "G#3", "B3") + " | " + cell(8, "A3", "C#4"), -1: cell(0, "B3", "D#4") + " | 8 2.6 C#4 1. | 11 4.6 E4 1. f"}
CH = {"F#m": ("F#2", "A3 C#4 F#4", "C#4 F#4 A4"), "C#7": ("F2", "G#3 B3 F4", "B3 F4 G#4"), "A/E": ("E2", "A3 C#4 E4", "C#4 E4 C#5"), "B/D#": ("D#2", "B3 D#4 F#4", "D#4 F#4 B4"), "Dmaj7": ("D2", "A3 C#4 F#4", "C#4 F#4 C#5"), "F#m7": ("F#2", "C#4 E4 F#4", "E4 F#4 C#5"), "E": ("E2", "G#3 B3 E4", "B3 E4 G#4")}
_P = ([(0, "F#m"), (8, "C#7")], [(0, "Dmaj7"), (8, "B/D#")], [(0, "A/E"), (8, "E"), (14, "C#7")], [(0, "F#m7")])
PLAN = {b: _P[b % 4] for b in range(NB + 1)}; PLAN.update({-3: [(0, "F#m")], -2: [(0, "C#7"), (8, "Dmaj7")], -1: [(0, "B/D#"), (8, "A/E")]})
at = lambda b, st: at_(PLAN, b, st); lowv = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; highv = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
hb = lambda s, r, o: f"{s} 1.3 {r} .95 | {s + 3} 2.2 {r} 1. | {s + 6} 1.2 {o} .85"
_B = {0: hb(0, "F#2", "F#2") + " | " + hb(8, "F2", "C#2"), 1: hb(0, "D2", "D2") + " | " + hb(8, "D#2", "D#2"), 2: hb(0, "E2", "E2") + " | " + hb(8, "E2", "F2"), 3: "0 1.3 F#2 .95 | 3 2.2 F#2 1. | 6 1.2 F#2 .85 | 8 1.3 F#1 .95 | 11 1.2 C#2 .9 | 12 1.3 F#2 .95 | 14 1.7 F#2 .9 >C#2"}
BASS = {b: _B[b % 4] for b in range(NB)}


def tcha(D, b, sts, v=1.):
    """the baile clap: a machine clap, a tight snare and a palm on a conga"""
    for st in sts: t = D.t(b, st); D.add("tcha", clap(1., b * 5 + int(st), tail=.055, tone=1350), t, .8 * v); D.add("tcha", S.drum("sn_tight", .95, length=.12) * 10, t, .8 * v); D.add("tcha", S.drum("conga", .97, pitch=3, length=.12) * 10, t, .7 * v); D.note("tcha", b, st, 1, 39, v)


def rhythm(D):
    for b in range(NB):
        f = b % 4 == 3
        thump(D, b, (0, 4, 8, 12), 1., f1=46.5, f0=225, hold=.050, dec=.085, length=.31, g=2.1, click=.42, real=.45); thump(D, b, (10,) if not f else (10, 14), .72, f1=46.5, f0=225, hold=.030, dec=.06, length=.22, g=2.0, click=.4, real=.4)
        tcha(D, b, (3, 6, 12)); tcha(D, b, (15,) if not f else (14, 15), .45); smack(D, b, (12,), .9, .7, .9, crowd=1., synth=.4)
        hits(D, b, "9... .... 7.8. ....", "tumba", "toms", 1., -.2, -3); hits(D, b, "...8 ..8. .... 8..5", "quinto", "toms", 1., .25); hits(D, b, "9.......9.......", "surdo", "surdo", 1., 0.)
        hats(D, b, "..8. ..8. ..8. ..8.", "hh_o", "ohat", .25, .10); hats(D, b, "6464 6464 6464 6464", "hh_c", "hat", -.25); hits(D, b, "8.5. 8.5. 8.5. 8.5.", "shk_d", "shk", 1., .4)
    tamborim(D, range(NB), "7.77 ..7. 7.7. .77." if 0 else "..7. 77.7 ..7. 77.7", g=1., p=-.45)
    for b, v, w in ((0, 1., 1.), (4, 1., 1.), (8, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for b, p, k in ((-3, "........x...x...", "...........x..x."), (-2, "x...x...x...x...", "...x..x....x..x."), (-1, "x...x...x.......", "...x..x.........")):   # under the narrator: hands and a tamborim, the kick behind a wall
        far(D, b, [i for i, c in enumerate(p) if c == "x"], 1.)
        for i, c in enumerate(k):
            if c == "x": [D.add("hands", S.drum("clap_g", .9) * 10, D.t(b, i) + abs(D.hum(.004)), .8, q) for q in (-.4, .4)]
        hits(D, b, "........7.55 7.55" if b == -3 else "7.55 7.55 7.55 7.55" if b == -2 else "7.55 7.55 ........"[:18], "egg", "shki", 1., .3)
    L = basslines(D, BASS, gate=.96); subline(D, L, bal=.55, g=1.7, dec=1.6, punch_=5, harm=.34)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", rubber(m, d, to, v, fc=210., env=1900., dec=.075, res=.42, g=2.2), t); D.add("fing", funk(m, d, to, v, i, slap=.1), t)
    return D


def tune(D):
    op = part(D, INTRO_, "lead"); bones(D, "tbni", op, banks=(("tbn_s", "tbn", 0, 1., 0.),), bite=.8)
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = part(D, {b: TUNE[b] for b in range(a, z)}, "lead"); bones(D, "tbn", sg, idx=a); blow(D, "sax", sg, "sax_vb", "sax_st", p=.12, idx=a, glide=.06)
        men(D, "coro", [z for z in up8(sg, -12) if any(D.t(b) - .01 <= z[0] < D.t(b, 11) for b in range(2, NB, 4))], idx=a)
        hi_ = up8(sg, 12); blow(D, "tpt", hi_, "tpt_s", "tpt", p=-.25, bite=.9, idx=a, glide=.05); saws(D, "stack", sg, base=520, env=2300, dec=.12, sub=.35)
        if a >= 4: sx = part(D, {b: SIX[b] for b in range(a, z)}, "sixth"); blow(D, "sax2", sx, "sax_nv", "sax_st", p=.45, idx=a + 1)
    return D


SIX = {b: (cell(0, "C#4", "F#4") + " | " + cell(8, "D#4" if 0 else "F4", "G#4"), cell(0, "F#4", "A4") + " | " + cell(8, "F#4", "B4"), "0 2.6 E4 1. | 3 2.6 E4 .95 n | 6 5.7 G#4 1. S | 12 1.9 E4 .92 | 14 1.9 F4 .92", "0 1.6 C#4 .92 | 2 .8 C#4 .85 | 3 2.6 B3 .95 | 6 2.6 A3 1. f")[b % 4] for b in range(4, NB)}


def street(D):
    for b in range(NB):
        for st, v in ((2, .9), (5, .8), (10, .95), (13, .85)):
            if b % 4 == 3 and st > 8: continue
            [D.add("pno", key("piano", m, D.d(b, st, 1.1), 1., 0, rel=.05) * v, D.t(b, st) + .002 * i, .5, .4 * (2 * i / 3 - 1)) for i, m in enumerate(lowv(b, st) + [lowv(b, st)[0] + 12])]
        for st, l in ((2, .9), (6, .9), (10, .9), (14, .9)):
            if b >= 4: D.add("org", stab(highv(b, st), D.d(b, st, l), .9, 2600.), D.t(b, st))
    H = ((8, .8, 0, 5, 1.), (10, .8, 6, 11, 1.), (11.9, .7, 1, 6, .9), (13, .7, 7, 12, 1.), (14.2, 1.6, 11, 2, 1.))
    for b in (3, 7): D.add("cuica", cuica([(D.d(b, 8, a - 8) if a > 8 else 0., D.d(b, a, l), 57 + x, 57 + y, v) for a, l, x, y, v in H], 1., b, rub=1.2), D.t(b, 8), 1., -.3); D.mark(b, 8, "the hill laughs", 2)
    D.add("cuica", cuica([(0., D.d(-1, 13, .8), 64, 68, .9), (D.d(-1, 13, 1.2), D.d(-1, 14, 1.4), 69, 56, 1.)], 1., 9, rub=1.2), D.t(-1, 13), 1., -.3)
    for b in (3, 7): [D.add("men", men_hey(D, i), D.t(b, st) - .01, 1., p) for i, (st, p) in enumerate(((8, -.4), (12, .4)))]
    return D


def men_hey(D, i): y = play("voc", 57 + (0, 3)[i % 2], .20, 1., i, .08, [(0, -2.5), (.05, 0), (.14, 0), (.28, -4)], tilt=False) * 7; z = play("voc", 52 + (0, 3)[i % 2], .20, 1., i + 3, .08, [(0, -2.), (.06, 0), (.28, -4)], tilt=False) * 7; k = min(len(y), len(z)); return y[:k] + .8 * z[:k]


def post(P, D): return P


def song(only=None):
    D = Hill(NAME, BPM, SW, UP, NB); D.t60 = 1.1; D.echo = .75; rhythm(D)
    if only != "db": tune(D); street(D)
    for b, st, w, k in ((-3, 8, "first step up the hill", 3), (-2, 0, "second step", 2), (-2, 8, "third", 2), (-1, 0, "fourth", 2), (-1, 8, "the top", 2), (-1, 13, "it slides down", 2), (0, 0, "DROP: from the bottom, everybody", 3), (2, 0, "the top: a long shout", 3), (4, 0, "up again, with a second voice above", 3), (8, 0, "again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(1.0, 2.2, -1.0, -1.4, pres=1.4, wide=1.5)
PARTS = [("lead", "tbn"), ("sixth", "sax2"), ("bass", "sub")]; LEADS = ["coro", "tbn", "sax", "tpt", "stack"]; TUNES = ["lead"]
RIDES = None
T = dict(kick=-7.0, heart=-22., sub=-8.8, bass=-14.6, fing=-16.0, tcha=-19.0, snare=-24., clap=-25., toms=-24.0, surdo=-24., hat=-31., ohat=-24.5, shk=-29., tbr=-27., crash=-28., boom=-23., hands=-22.0, shki=-28.0,
         tbni=-12.0, tbn=-10.5, sax=-12.9, tpt=-21., stack=-17.5, sax2=-18.5, pno=-20.2, org=-24., cuica=-19.5, men=-23., coro=-13.0)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.55, hold=.02, rel=.06), bass=dict(hp=90, lp=3500, mono=1, pump=.5, hold=.02, rel=.07, soft=-3), fing=dict(hp=90, lp=3800, mono=1, pump=.4, hold=.02, rel=.07), tcha=dict(hp=250, soft=-4, room=.25, punch=2), snare=dict(soft=-3, room=.2), clap=dict(soft=-4, room=.3, hp=370), toms=dict(hp=80, room=.2, soft=-3, punch=2), surdo=dict(hp=50, lp=1800, mono=1), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=4000, lp=11000, soft=-6, pump=.4), shk=dict(hp=2500, lp=11000), tbr=dict(hp=500, lp=7500, room=.2, soft=-4), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), hands=dict(hp=350, room=.4, soft=-4), shki=dict(hp=1500, lp=10000),
          coro=dict(hp=100, room=.25, plate=.2, pump=.15, sat=1.3, eq=[("peak", 1800, .8, 2.5)]), tbni=dict(hp=110, room=.3, plate=.25, soft=-3, eq=[("peak", 1400, .8, 1.5)]), tbn=dict(hp=130, room=.16, plate=.12, pump=.15, soft=-3, eq=[("peak", 1500, .8, 2.), ("peak", 350, .9, -1.5)]), sax=dict(hp=150, room=.14, plate=.12, pump=.15), tpt=dict(hp=250, lp=8000, room=.2, plate=.2, pump=.15), stack=dict(ms=2, hp=140, lp=4800, pump=.5, plate=.05), sax2=dict(hp=200, room=.16, plate=.16), pno=dict(ms=1, hp=220, lp=6500, soft=-4, room=.12), org=dict(hp=250, lp=5000, pump=.3, room=.1), cuica=dict(hp=170, lp=5200, room=.25, plate=.1, soft=-4), men=dict(hp=150, room=.35, plate=.2, soft=-4))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 10, "third")]
