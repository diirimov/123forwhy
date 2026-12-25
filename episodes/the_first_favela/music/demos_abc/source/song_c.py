"""C - THE MARCH THAT LEARNED TO DANCE. 122 BPM in 12/8 (every beat is three): A minor with F sharp.
Soldiers come home whistling. Two short words of four notes: G e d EEE, C d e AAA. The long note always comes a third of a beat too early, and that push is the swagger; the second time the last word ends one step short, on a question.
Their boots are the kick drum. After each word the platoon stamps twice.
With the narrator one man whistles, a few boots, a field drum behind the hill. Drop: the platoon whistles and sings the tune three octaves below, tuba and rubber bass, field snare, claps, and the 12/8 bell of Bahia on an agogo: the march has reached the party. Second round: fifes in thirds and trombones.
The chords rise inside: A minor, F, D major, E (a, a, f sharp, g sharp, and back to a)."""
from hill import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "THE_FIRST_FAVELA_C", 122., .5, 9, 11, -12.3, -2.0; KEY = "A minor (sharp)"
PK = "12 1.9 D6 .85 | 14 1.9 E6 .9"
M0 = "0 1.95 G6 1. | 2 1.95 E6 .9 | 4 1.95 D6 .92 | 6 5.6 E6 1."; M1 = "0 1.95 C6 .98 | 2 1.95 D6 .9 | 4 1.95 E6 .92 | 6 5.6 A5 1. f"; M3 = "0 1.95 C6 .98 | 2 1.95 D6 .9 | 4 1.95 E6 .92 | 6 5.6 B5 1."
UPB = " | 12 1.9 D6 .8 | 14 1.9 E6 .85"
TUNE = {b: (M0, M1 + UPB, M0, M3 + UPB)[b % 4] for b in range(NB)}
F0 = "0 1.95 E6 1. | 2 1.95 C6 .9 | 4 1.95 B5 .92 | 6 5.6 C6 1."; F1 = "0 1.95 A5 .98 | 2 1.95 B5 .9 | 4 1.95 C6 .92 | 6 5.6 F5 1."; F2 = "0 1.95 D6 1. | 2 1.95 C6 .9 | 4 1.95 A5 .92 | 6 5.6 C6 1."; F3 = "0 1.95 A5 .98 | 2 1.95 B5 .9 | 4 1.95 C6 .92 | 6 5.6 G#5 1."
FIFE = {b: (F0, F1, F2, F3)[b % 4] for b in range(4, NB)}
SONG = {4: "0 15.6 C4 .95", 5: "0 15.6 A3 .95", 6: "0 1.9 A3 .9 | 2 13.6 F#3 1.", 7: "0 5.9 A3 .95 | 6 9.6 G#3 1.", 8: "0 15.6 C4 .95", 9: "0 15.6 A3 .95", 10: "0 1.9 A3 .9 | 2 13.6 F#3 1."}
CH = {"Am": ("A1", "A3 C4 E4", "C4 E4 A4"), "F": ("F1", "A3 C4 F4", "C4 F4 A4"), "D9": ("D2", "F#3 C4 E4", "C4 E4 F#4"), "E7": ("E2", "G#3 B3 D4", "B3 D4 G#4"), "Es": ("E2", "A3 D4 E4", "D4 E4 A4")}
PLAN = {b: [(0, ("Am", "F", "D9", "E7")[b % 4])] for b in range(-3, NB + 1)}; PLAN.update({b: [(0, "Es"), (6, "E7")] for b in range(3, NB, 4)}); PLAN.update({-3: [(0, "Am")], -2: [(0, "Am")], -1: [(0, "F")]})
at = lambda b, st: at_(PLAN, b, st); lowv = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; highv = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
bl = lambda r, f, o, n: f"0 1.5 {r} .95 | 2 1.7 {r} 1. | 6 1.7 {f} .9 | 8 1.5 {r} .92 | 10 1.7 {o} .95 | 13 .9 {f} .8 | 14 1.7 {n} .95"
_B = {0: bl("A1", "E2", "A2", "G1"), 1: bl("F1", "C2", "F2", "E2"), 2: bl("D2", "A1", "D2", "D#2"), 3: bl("E2", "B1", "E2", "G#1")}
BASS = {b: _B[b % 4] for b in range(NB)}; BASS[3] = "0 1.5 E2 .95 | 2 1.7 E2 1. | 6 1.7 B1 .9"


def rhythm(D):
    for b in range(NB):
        thump(D, b, (0, 4) if b == 3 else (0, 4, 8, 12), 1., f1=52, f0=195, hold=.044, dec=.072, length=.28, g=1.9, click=.36, real=.6); boots(D, b, (0, 4, 8, 12), 1.); boots(D, b, (14,), 1.1)
        smack(D, b, (4,) if b == 3 else (4, 12), 1., .8, 1., crowd=1.1, synth=.25)
        hits(D, b, "7.55 9.5. 7.55 9.5.", "rope", "field", 1., -.12, 0, .12); hits(D, b, "7.6. 8.6. 7.6. 8.6.", "pand_f", "pand", 1., -.42); hits(D, b, "75.. 75.. 75.. 75.."[:19] if 0 else "754. 754. 754. 754.", "shk_d", "shk", 1., .4)
        hits(D, b, "8... .7.. .8.. ....", "ago_l", "ago", 1., .5); hits(D, b, "..7. ..8. .... 8.7.", "ago_h", "ago", 1., .5); hits(D, b, ".... ..8. .... ..9."[: 9 if b == 3 else 19], "surdo", "surdo", 1., 0.); hats(D, b, "..8. ..8. ..8. ..8."[: 9 if b == 3 else 19], "hh_o", "ohat", .2, .09)
    for b, v, w in ((0, 1., 1.), (4, 1., 1.), (8, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    boots(D, -3, (12, 14), .8, "bootsi")
    for b in (-2, -1): boots(D, b, (0, 4, 8, 12, 14) if b == -2 else (0, 4, 8), .9, "bootsi"); far(D, b, (0, 4, 8, 12) if b == -2 else (0, 4, 8), .9); hits(D, b, "4.33 5.3. 4.33 5.3." if b == -2 else "4.33 5.3. 4.33 ....", "rope", "fieldi", 1., -.2, 0, .10)
    roll(D, "fieldi", "rope", -1, 12, 4, 12, .3, .98, -.1)
    L = basslines(D, BASS, gate=.93); subline(D, L, bal=.55, g=1.7, dec=1.4, punch_=5, harm=.32)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", oak(m, d, to, v), t); D.add("tuba", play("tuba", m, d, 1., i, .05, [(0, -.6), (.03, 0)], tilt=False) * 7 * v, t - .008)
    return D


def tune(D):
    op = part(D, {-3: PK, -2: M0, -1: "0 1.95 C6 .98 | 2 1.95 D6 .9 | 4 1.95 E6 .92 | 6 4. A5 1. f"}, "lead"); whistle(D, "solo", op)
    pk = part(D, {-1: PK}, "lead"); four = ((0., 0., 1., 0.), (.09, .013, .60, -.55), (-.08, .021, .60, .55), (.03, .030, .4, .2))
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = (pk if a == 0 else []) + part(D, {b: TUNE[b] for b in range(a, z)}, "lead"); whistle(D, "wh", sg, men=four, seed=a); men(D, "men", up8(sg, -36), idx=a)
        md = up8(sg, -12); blow(D, "clar", md, "cl_sus", "cl_st", p=-.1, idx=a, glide=.05); saws(D, "stack", up8(sg, -24), base=480, env=1700, dec=.13, sub=.3)
    ff = part(D, FIFE, "fife"); lo_ = up8(ff, -12); blow(D, "fife", lo_, "flute_v", "flute", p=.35, bite=.35); blow(D, "fife", lo_, "flute_v", None, p=-.35, idx=1, g=.7)
    bones(D, "tbn", part(D, SONG, "song"), bite=.4)
    return D


def street(D):
    for b in range(NB):
        for st, v, u in ((2, .9, 0), (6, .8, 1), (10, .95, 0), (14, .8, 1))[: 2 if b == 3 else 4]: D.add("gtr", gtr_chord(highv(b, st), .09, v, bool(u), D.k("g"), strum=.006, rel=.03), D.t(b, st) + D.hum(.0015), 1., .45); [D.add("accc", play("acc", m, .11, 1., 0, .04, tilt=False) * 7 * v, D.t(b, st), .6, -.4) for m in lowv(b, st)]
    return D


def post(P, D): return P


def song(only=None):
    D = Hill(NAME, BPM, SW, UP, NB, triple=True); D.t60 = 1.2; D.echo = 2 / 3; rhythm(D)
    if only != "db": tune(D); street(D)
    for b, st, w, k in ((-3, 12, "one man whistles", 3), (-2, 12, "the platoon stamps twice", 2), (-1, 12, "drum roll, the whistle calls again", 2), (0, 0, "DROP: everybody whistles, men sing below", 3), (0, 12, "stamp stamp", 2), (2, 0, "again; F sharp opens the chord", 2), (3, 6, "it ends on a question", 2), (3, 8, "half a bar of boots and field drum alone", 2), (4, 0, "second round: fifes, trombones", 3), (8, 0, "again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(.8, 2.2, -.8, -1.3, pres=1.0, wide=1.5)
PARTS = [("lead", "wh"), ("fife", "fife"), ("song", "tbn"), ("bass", "sub")]; LEADS = ["wh", "men", "clar", "stack"]; TUNES = ["lead"]
RIDES = None
T = dict(kick=-7.8, heart=-22.5, sub=-7.8, bass=-15.6, tuba=-15.5, boots=-21., snare=-22., clap=-22.5, field=-22.5, pand=-27., shk=-29., ago=-24., surdo=-21.5, ohat=-25., crash=-28., boom=-23., bootsi=-20.5, fieldi=-25.0,
         solo=-14.6, wh=-14.6, men=-10.8, clar=-15.8, stack=-17.0, fife=-20.5, tbn=-18.5, gtr=-22.5, accc=-23.)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.4, hold=.015, rel=.05), bass=dict(hp=85, lp=3500, mono=1, pump=.45, hold=.02, rel=.07, soft=-3), tuba=dict(hp=70, lp=2500, mono=1, pump=.4, hold=.02, rel=.07, room=.1), boots=dict(hp=70, room=.25, soft=-3), snare=dict(soft=-3, room=.25, punch=2), clap=dict(soft=-4, room=.3, hp=370), field=dict(hp=180, room=.3, soft=-4), pand=dict(hp=1500, lp=10000), shk=dict(hp=2500, lp=11000), ago=dict(hp=450, lp=6500, room=.25), surdo=dict(hp=50, lp=2000, mono=1, room=.1), ohat=dict(hp=4000, lp=11000, soft=-6, pump=.35), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), bootsi=dict(hp=70, lp=5000, room=.5), fieldi=dict(hp=180, lp=6000, room=.6),
          solo=dict(hp=350, room=.25, plate=.35, echo=.12), wh=dict(hp=350, room=.18, plate=.25, echo=.08), men=dict(hp=100, room=.25, plate=.2, pump=.15, sat=1.3, eq=[("peak", 1800, .8, 2.5), ("peak", 260, .9, -1.5)]), clar=dict(hp=200, room=.14, plate=.15, pump=.15, sat=1.2), stack=dict(ms=2, hp=150, lp=4500, pump=.5, plate=.05), fife=dict(hp=350, lp=8500, room=.2, plate=.2), tbn=dict(hp=110, room=.2, plate=.2, pump=.25), gtr=dict(ms=1, hp=280, lp=7000, soft=-4, room=.12), accc=dict(hp=250, lp=5500, soft=-4, room=.12))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 11, "third")]
