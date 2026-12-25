"""V3 - GOLDEN CURSE, second round. 132 BPM, A minor, 16ths swung (.57). Bar 0 is the DROP (4.545 s, beat 11); before it two and a half bars under the narrator. 12 bars after the drop; the preview is cut inside the sixth.

UNDER THE VOICE  on tiptoe: plucked strings sneak down the crooked stair, two people snap their fingers on 2 and 4. After the word "king" a coin rings and the harpsichord opens in F major.
THE BREATH       everybody holds still. One coin clinks, and the violin creeps up in semitones: c sharp, d, d sharp ...
THE DROP         ... E.   E . D# D . C . A  . . F . E . C .   |   D . C# C . G# . A - - - - [coin] c# d d#
                 the stair twice, the second a step lower, both times home on A, too early, before beat 3; the harpsichord creeps back up to E in semitones and it starts again.
THE FLOOR        a finger-played bass that jumps an octave behind every offbeat, hats, snaps, congas."""
from scrof2 import *
NAME, BPM, SW, UP, NB, LUFS, CEIL, VOICE = "SCROFULA_V3_GOLDEN_CURSE", 132, .57, 10, 12, -11.8, -2.4, .10; LENGTH = (UP + NB * 4) * 60 / BPM
KEY = "A minor (with D sharp, C sharp and G sharp in passing)"
def stair(ns): return " | ".join(f"{s} {l} {n} {v}{f}" for s, l, n, v, f in zip((0, 2, 3, 5, 7, 10, 12, 14), (1.8, 1, 1.9, 1.9, 2.4, 1.6, 1.8, 1.8), ns.split(), (1., .86, .95, .9, 1., .95, .95, .9), ("", "", "", "", "", " u", "", "")))
def land(ns, last=4.4): return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip((0, 2, 3, 5, 7), (1.8, 1, 1.9, 1.9, last), ns.split(), (1., .86, .95, .9, 1.)))
TUNE = {0: stair("E6 D#6 D6 C6 A5 F6 E6 C6"), 1: land("D6 C#6 C6 G#5 A5"), 2: stair("E6 D#6 D6 C6 A5 C6 D6 E6"), 3: land("F6 E6 D6 B5 A5"), 4: stair("A5 A#5 B5 C6 F6 E6 D6 C6"), 5: stair("E6 D6 C6 B5 G#5 B5 D6 F6")}
TUNE |= {6: TUNE[0], 7: TUNE[1], 8: TUNE[2], 9: TUNE[3], 10: TUNE[4], 11: TUNE[5]}
CREEP = "13 .95 C#6 .85 | 14 .95 D6 .92 | 15 .95 D#6 1."; CREEP2 = "13 .95 F#5 .85 | 14 .95 G5 .92 | 15 .95 G#5 1."
CH = {"Am": ("A1", "A3 C4 E4 G4", "C5 E5 A5"), "F": ("F1", "F3 A3 C4", "C5 F5 A5"), "E": ("E1", "G#3 B3 D4 E4", "B4 D5 G#5"), "Dm": ("D2", "A3 D4 F4", "D5 F5 A5")}
Q = [[(0, "Am"), (10, "F"), (14, "Am")], [(0, "Dm"), (4, "E"), (7, "Am")], [(0, "Am"), (10, "F")], [(0, "Dm"), (4, "E"), (7, "Am")], [(0, "F")], [(0, "E")]]
PLAN = {-3: [(0, "Am")], -2: [(0, "Am")], -1: [(0, "F"), (8, "E")], **{b: Q[b % 6] for b in range(12)}, 12: [(0, "Am")]}
at = lambda b, st: at_(PLAN, b, st); mid = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
COIN = (1, 3, 7, 9); ALL = range(NB)
BQ = ["2 1.1 A1 1. | 3 .75 A2 .85 | 6 1.1 A1 1. | 7 .75 A2 .85 | 10 1.1 F1 1. | 11 .75 F2 .85 | 14 1.1 E1 1. | 15 .75 E2 .85", "2 1.1 D2 1. | 3 .75 D3 .85 | 6 .95 E1 1. | 7 1.1 A2 1. | 10 1.1 A1 1. | 11 .75 A2 .85 | 14 .95 G1 .95 | 15 .75 G#1 .9",
      "2 1.1 A1 1. | 3 .75 A2 .85 | 6 1.1 A1 1. | 7 .75 A2 .85 | 10 1.1 F1 1. | 11 .75 F2 .85 | 14 1.1 C2 1. | 15 .75 C#2 .85", "2 1.1 D2 1. | 3 .75 D3 .85 | 6 .95 E1 1. | 7 1.1 A2 1. | 10 1.1 A1 1. | 11 .75 A2 .85 | 13 .7 G1 .85 | 14 .95 G1 .95 | 15 .75 F#1 .95",
      "2 1.1 F1 1. | 3 .75 F2 .85 | 6 1.1 F1 1. | 7 .75 F2 .85 | 10 1.1 C2 1. | 11 .75 C3 .85 | 14 1.1 F1 1. | 15 .75 F#1 .85", "2 1.1 E1 1. | 3 .75 E2 .85 | 6 1.1 E1 1. | 7 .75 E2 .85 | 10 1.1 B1 1. | 11 .75 B2 .85 | 14 .95 E1 .95 | 15 .75 G#1 .9"]
BASS = {b: BQ[b % 6] for b in ALL}


def snaps(D, bus, b, sts, v=1.): [D.add(bus, S.drum("snap", .95) * 10, D.t(b, st) + abs(D.hum(.003)), v, p) for st in sts for p in (-.45, .5)]


def rhythm(D):
    for b in ALL:
        four(D, b, f1=55, f0=250, hold=.07, dec=.085, length=.36, click=.55, real=.25); smack(D, b, (4, 12), 1., .6, 1.2, crowd=.6, synth=1.); snaps(D, "snap", b, (4, 12))
        for i, v in steps("..9. ..9. ..9. ..9."): D.add("ohat", hat(v, .060, b + i, hold=.05, lo=6000, grit=.6), D.t(b, i), 1., .15)
        for i, v in steps("5.36 5.36 5.36 5.36" if b < 4 else "5436 5436 5436 5436"): D.add("hat", hat(v, .022, b * 16 + i), D.t(b, i) + D.hum(.001), 1., -.25)
        for i, v in steps(".3.6 .3.6 .3.6 .3.6"): D.add("shk", shake(v, i), D.t(b, i) - .006, 1., .42)
        hits(D, b, "...5 ..4. ...5 .5.6" if b % 2 == 0 else "...5 ..4. ...5 ....", "conga", "conga", 1., .3); hits(D, b, ".... ...6 .... ....", "tumba", "conga", 1., .15)
        if b >= 4: hits(D, b, "4.75 4.75 4.75 4.75", "tamb2", "tamb", 1., .5)
    drop_hit(D, D.t(0), .9, 46.); [D.add("crash", S.drum("crash", .95) * 10, D.t(b), v, -.15) for b, v in ((4, .5), (8, .8))]
    L = basslines(D, BASS, gate=1.); subline(D, [z for z in L], bal=.5, g=1.6, dec=.9, punch_=6, harm=.25)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", funk(m, d, to, v, i, .7 if v < .88 else .25), t - .002)
    play_bass(D, L, oak, "synb", g=2.0, dec=.22, knock=.7); return D


def under(D):
    """on tiptoe"""
    for b, tx in {-3: "8 1 A4 .9 | 10 1 E4 .7 | 12 1 A4 .8", -2: "0 1 E4 1. | 2 1 D#4 .8 | 3 1 D4 .9 | 5 1 C4 .85 | 7 1 A3 1. | 10 1 F4 .9 | 12 1 E4 .9 | 14 1 C4 .85", -1: "2 1 A4 .95 | 3 1 G4 .8 | 5 1 F4 .85 | 7 1 C4 .9 | 8 1 E4 .95 | 10 1 G#4 1. | 11 1 B4 .95"}.items():
        for t, d, m, v, fl in lines(D, {b: tx}, "hint"): k = D.k("iz"); D.add("i_pz", pizz(m, .42, v, k, low=.8, solo=.5), t); D.add("i_pz", cemb(m, .2, v, k, four=.1, low=0., bite=.7, body=0., ring=.2), t, .12, .3)
    for b, sts in ((-3, (12,)), (-2, (4, 12)), (-1, (4,))): snaps(D, "i_sn", b, sts, .9)
    for b, st, v in ((-1, 6, .5), (-1, 8, .6), (-1, 9, .5), (-1, 10, .7), (-1, 11, .8)): D.add("i_sh", shake(v, st), D.t(b, st) - .006, 1., .4)
    D.add("i_king", roll_chord([53, 57, 60, 65, 69], .8, 1., .013, four=.3, bite=.5, low=0.), D.t(-1)); [D.add("i_coin", chink(1., 96 - i, i, .045), D.t(-1, i), 1. - .3 * i, .25) for i in (0, 1)]; D.note("king", -1, 0, 6, 69, 1.)
    [D.add("i_king", play("vn_tr", m, D.beat * .95, 1., i, .06, start=.1, att=.3, tilt=False) * 7, D.t(-1, 8), .5, p) for i, (m, p) in enumerate(((68, -.4), (74, .4)))]          # a held tremolo that leans towards the breath
    n = 0                                                                     # low strings on tiptoe: eighths, then sixteenths, then the leading note
    for b, a, z, step in ((-2, 8, 16, 2), (-1, 0, 4, 2), (-1, 4, 12, 1)):
        for st in range(a, z, step): u = ((b + 2) * 16 + st - 8) / 20; D.add("i_st", pizz(57 if (b, st) < (-1, 8) else 56, .16, .5 + .5 * u, n, low=.5, solo=.2), D.t(b, st), .35 + .75 * u ** 1.3, .3 * (-1) ** n); D.add("i_st", chug([57 if (b, st) < (-1, 8) else 56], .10, .5 + .5 * u, n), D.t(b, st) - .008, .25 + .6 * u ** 1.5); n += 1
    D.add("flick", chink(1., 98, 1, .05), D.t(-1, 12), 1., .3); D.note("coin", -1, 12, 1, 98, 1.); D.add("suck", air(D.beat * .7), D.t(0) - D.beat * .7, 1.)
    sg = lines(D, {-1: CREEP}, "creep"); bowed(D, "creep", sg, 1., -.06, vib=0.); [D.add("creep", pizz(m - 12, .25, v, i, low=.5), t, .8) for i, (t, d, m, v, fl) in enumerate(sg)]
    return D


def duel(D):
    L = lines(D, TUNE, "lead"); bowed(D, "fid", L, 1., -.06, vib=.25)
    for t, d, m, v, fl in L:
        b = int(np.floor((t - D.t(0) + .02) / (4 * D.beat))); k = D.k("vs"); D.add("sec", vsec(m - 12, d * .8, v, k, body=.6, solo=.5), t - .010); D.add("hp", royal(m, d, v, k), t); D.add("top", vsec(m, d * .72, v, k + 1, body=.5, solo=.6), t - .010)
    for o, c, g, s in ((-12, 2500, 1., 0), (-24, 1700, .6, 1)):
        for y, t in leadsaw([(t, d * .95, m, v, fl) for t, d, m, v, fl in L], c, 1.3, oct_=o, seed=s): D.add("saw", y, t, g)
    for t, d, m, v, fl in lines(D, {b: CREEP if b % 6 == 1 else CREEP2 for b in COIN}, "answer"): k = D.k("ha"); D.add("ans", royal(m, d, v, k), t); D.add("ans", pizz(m - 12, .25, v, k, low=.4), t, .7)
    for b in ALL:
        for st, l, v in ((2, 1.3, 1.), (6, 1.3, 1.), (10, 1.3, 1.)) + (((14, 1.3, 1.),) if b not in COIN else ()):
            for i, m in enumerate(mid(b, st)): D.add("chop", cemb(m, D.d(b, st, l), v, 0, four=.3, bite=.9, body=0., ring=.17, rel=.05), D.t(b, st) + .004 * i, .5, .35 * (-1) ** i)
        if b in COIN: [D.add("coin", chink(1., 98 - 2 * i, i + b, .05), D.t(b, 12 + .5 * i), 1. - .25 * i, .3 - .5 * i) for i in (0, 1)]; D.note("coin", b, 12, 1, 105, 1.)
        for st, i in ((6, 1), (14, 2)) if b not in COIN else ((6, 1),): m = high(b, st)[i] + 24; D.add("coin2", coin(m if m <= 105 else m - 12, .7, D.k("cn"), .06), D.t(b, st), 1., (-1) ** D.k("cp") * .6)
    ST_ = {4: "0 7.6 F5 .9 | 8 7.6 A5 .9", 5: "0 7.6 G#5 .95 | 8 7.6 B5 1.", 10: "0 7.6 F5 .9 | 8 7.6 A5 .9", 11: "0 7.6 G#5 .95 | 8 7.6 B5 1."}; sg = lines(D, ST_, "strings"); soloist(D, "disco", [(t, d * .98, m, v, f) for t, d, m, v, f in sg], 1., -.4, .8, 1)
    for b, n in ((0, "A5"), (4, "F5"), (6, "A5"), (8, "A5")): D.add("bell", bell(nn(n), 1., D.k("be"), .5), D.t(b), 1., -.35)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.1; D.echo = .75; rhythm(D); under(D); duel(D)
    for b, st, w, k in ((-3, 8, "on tiptoe: plucked strings, finger snaps; the narrator begins", 2), (-1, 0, "after 'king': a coin rings, the harpsichord opens in F major", 2), (-1, 12, "THE BREATH: one coin; the violin creeps up in semitones", 3), (0, 0, "DROP: it arrives", 3), (1, 12, "a coin falls; the harpsichord creeps back up", 2), (3, 12, "coin, harpsichord", 2), (4, 0, "the stair turned upside down: it climbs, over F", 3)): D.mark(b, st, w, k)
    return D


TONE = tone_(-7.0, 2.0, -1.0, -1.5, pres=-1., wide=1.)
PARTS = [("bass", "sub")]; LEADS = ["fid", "sec", "top", "hp", "saw", "ans"]; TUNES = ["lead", "answer"]
T = dict(kick=-10.2, sub=-11.2, synb=-16.8, bass=-14.2, snare=-21, clap=-17.8, snap=-24, hat=-29, ohat=-24, shk=-29, conga=-26, tamb=-29, crash=-25, boom=-21,
         i_pz=-17.5, i_st=-21, i_sn=-19.5, i_sh=-28, i_king=-21.5, i_coin=-27, flick=-25, creep=-15.5, suck=-29, fid=-11.8, sec=-14.8, top=-22.5, hp=-16, saw=-17.5, ans=-15.5, chop=-22, coin=-22, coin2=-31, bell=-26, disco=-24, brass=-26)
FX = dict(kick=dict(mono=1), sub=dict(mono=1, lp=380, pump=.55, hold=.02, rel=.05), synb=dict(hp=85, mono=1, pump=.4, hold=.02, rel=.05), bass=dict(mono=1, hp=80, soft=-3, pump=.35, hold=.018, rel=.05, eq=[("peak", 800, .9, 2.5)]), snare=dict(room=.18, punch=2), clap=dict(room=.26, hp=350), snap=dict(hp=700, room=.2), hat=dict(hp=6000, lp=13000, soft=-5), ohat=dict(hp=5000, lp=12500, soft=-6), shk=dict(hp=4000, lp=12000), conga=dict(hp=130, room=.14), tamb=dict(hp=3500, lp=12000), crash=dict(hp=400, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1),
          i_pz=dict(hp=130, lp=5500, room=.22, plate=.18), i_st=dict(hp=150, lp=5000, room=.2, plate=.12), i_sn=dict(hp=500, room=.3, plate=.1), i_sh=dict(hp=3500, lp=11000), i_king=dict(hp=160, lp=7000, room=.2, plate=.3), i_coin=dict(hp=1500, lp=10000, plate=.3), flick=dict(hp=900, lp=9000, plate=.2), creep=dict(hp=220, room=.14, plate=.16, echo=.06, eq=[("peak", 2900, 1., -1.5)]), suck=dict(hp=250),
          fid=dict(hp=200, lp=8500, soft=-3, room=.13, plate=.10, echo=.05, eq=[("peak", 2900, .9, -3.), ("peak", 520, 1., -2.)]), sec=dict(ms=1.5, hp=200, lp=9000, soft=-3, punch=2, room=.2, plate=.12, eq=[("peak", 2900, 1., -2.5)]), top=dict(hp=450, lp=10500, room=.2, plate=.18, soft=-4), hp=dict(hp=190, soft=-3, punch=2, room=.12, plate=.12, echo=.06, eq=[("peak", 3200, 1., -1.5)]), saw=dict(ms=1.5, hp=200, lp=6500, eq=[("peak", 520, 1., -2.)], room=.08, plate=.10, echo=.05), ans=dict(hp=190, punch=2, room=.12, plate=.16, echo=.12),
          chop=dict(hp=240, lp=9000, soft=-4, punch=3, room=.10, plate=.05, duck=("fid", 2.)), coin=dict(hp=1300, lp=10500, plate=.2, echo=.12), coin2=dict(hp=1500, lp=10500, plate=.16), bell=dict(hp=500, lp=10500, plate=.24), disco=dict(ms=2, hp=350, room=.12, plate=.26, eq=[("highshelf", 6000, .7, -2.)], duck=("fid", 2.)), brass=dict(hp=110, lp=4500, room=.18, plate=.08))
CHECK = [(-3, 0, "narrator"), (0, 4, "drop"), (4, 6, "over F"), (6, 12, "goes on")]
