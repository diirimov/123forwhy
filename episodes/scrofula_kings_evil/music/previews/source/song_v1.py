"""V1 - ROYAL TOUCH. 134 BPM, D minor, 16ths a hair late (.515). Written 16 bars long; the preview is its first 15 s: the cut falls inside bar 9, in the middle of the eight-bar drop.

THE TUNE bows, then skips.  D E F . A . F . | . Bb . A G . E .     three quick steps (the bow), a leap (the hand comes down), and on beat 3 NOBODY plays the tune: the kick stands alone,
                            D E F . A . F . | . G . E C# . A .     the answer jumps in a 16th later. The call is said twice, the answer changes.
CALL AND RESPONSE: the first half of a bar belongs to the king's hand (harpsichord), the second half to the crowd (violas and cellos, an octave below; violins join in the drop). From bar 9 they change places.
THE EVIL is one chord, E flat major (bar 7): the highest moment of the tune stands on a chord that does not belong to D minor.
THE FLOOR. The bass throws a long low note right behind the kick and then rolls into the next one with three quick ones, the first of them an octave up. Every other half bar it turns the figure round."""
from scrof import *
NAME, BPM, SW, NB, LUFS, CEIL = "SCROFULA_V1_ROYAL_TOUCH", 134, .515, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM
KEY = "D minor (harmonic, with the Neapolitan E flat)"
SH = (0, 1, 2, 4, 6, 9, 11, 12, 14); LN = (.95, .9, 1.7, 1.8, 2.2, 1.8, .9, 1.8, 1.8); VL = (.95, .8, .92, 1., .85, 1., .82, .95, .88)
def shape(ns, v=1.): return " | ".join(f"{s} {l} {n} {a * v:.2f}" for s, l, n, a in zip(SH, LN, ns.split(), VL))
RUN_ = "0 .95 A4 .95 | 1 .9 Bb4 .8 | 2 1.7 C#5 .92 | 4 1.8 E5 1. | 6 2.2 C#5 .85 | 9 .95 E5 .95 | 10 .9 F5 .85 | 11 .9 G5 .9 | 12 1.8 Bb5 1. | 14 1.8 C#6 1."
TUNE = {0: shape("D5 E5 F5 A5 F5 Bb5 A5 G5 E5"), 1: shape("D5 E5 F5 A5 F5 G5 E5 C#5 A4"), 2: shape("Bb4 C5 D5 F5 D5 G5 F5 E5 C5"), 3: RUN_,
        4: shape("D5 E5 F5 A5 F5 D6 C6 Bb5 G5"), 5: "2 1.7 E5 .92 | 4 1.8 G5 1. | 6 2.2 Bb5 .95 | 9 1.8 C6 1. | 11 .9 Bb5 .82 | 12 1.8 A5 .95 | 14 1.8 F5 .88", 6: shape("G5 A5 Bb5 Eb6 Bb5 Eb6 D6 C6 Bb5"), 7: shape("E5 F5 G5 Bb5 G5 A5 G5 E5 C#5"),
        8: shape("D5 E5 F5 A5 F5 Bb5 A5 G5 E5"), 9: shape("D5 E5 F5 A5 F5 G5 E5 C#5 A4"), 10: shape("Bb4 C5 D5 F5 D5 G5 F5 E5 G5"), 11: RUN_}
B_ = {12: "0 2.7 A5 1. | 3 2.7 A5 .9 | 6 1.8 C6 1. | 8 2.7 Bb5 .95 | 11 .9 A5 .85 | 12 1.8 G5 .95 | 14 1.8 E5 .9", 13: "0 2.7 F5 1. | 3 2.7 F5 .9 | 6 1.8 A5 1. | 8 2.7 G5 .95 | 11 .9 F5 .85 | 12 1.8 E5 .95 | 14 1.8 C#5 .9",
      14: "0 2.7 D5 1. | 3 2.7 F5 .9 | 6 1.8 Bb5 1. | 8 2.7 A5 .95 | 11 .9 G5 .85 | 12 1.8 F5 .95 | 14 1.8 D5 .9", 15: "0 2.7 G5 1. | 3 2.7 Bb5 .95 | 6 1.8 Eb6 1. | 8 1.8 D6 .95 | 10 .9 C#6 .9 | 11 .9 A5 .9 | 12 .9 E5 .9 | 13 .9 G5 .9 | 14 .9 A5 .95 | 15 .9 C#6 1."}
CH = {"Dm": ("D2", "D3 A3 D4", "A4 D5 F5"), "Gm6": ("G1", "G2 D3 Bb3", "G4 Bb4 E5"), "A": ("A1", "A2 E3 A3", "G4 C#5 E5"), "Bb": ("Bb1", "Bb2 F3 Bb3", "F4 Bb4 D5"), "C": ("C2", "C3 G3 C4", "G4 C5 E5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "G4 Bb4 Eb5"), "Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "Cm": ("C2", "C3 G3 C4", "G4 C5 Eb5"), "F": ("F1", "F2 C3 F3", "A4 C5 F5")}
PLAN = {0: [(0, "Dm"), (8, "Gm6")], 1: [(0, "Dm"), (8, "A")], 2: [(0, "Bb"), (8, "C")], 3: [(0, "A")], 4: [(0, "Dm"), (8, "Gm")], 5: [(0, "A"), (8, "F")], 6: [(0, "Eb"), (8, "Cm")], 7: [(0, "A")],
        8: [(0, "Bb"), (8, "Gm6")], 9: [(0, "Dm"), (8, "A")], 10: [(0, "Bb"), (8, "C")], 11: [(0, "A")], 12: [(0, "F"), (8, "C")], 13: [(0, "Dm"), (8, "A")], 14: [(0, "Bb"), (8, "Dm")], 15: [(0, "Eb"), (8, "A")], 16: [(0, "Dm")]}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
UP8 = lambda q: q[:-1] + str(int(q[-1]) + 1)
def roll_(o, r, x): return f"{o + 2} 1.75 {r} 1. | {o + 5} .85 {UP8(r)} .8 | {o + 6} .95 {r} .95 | {o + 7} .95 {x} .9"             # low, high-low-low into the kick
def turn_(o, r, x): return f"{o + 2} .95 {r} 1. | {o + 3} .8 {UP8(r)} .8 | {o + 5} 1.85 {r} .95 | {o + 7} .95 {x} .92"               # the same turned round: low-high, low
def two(r, x, r2, y, f=roll_, g=roll_): return f(0, r, x) + " | " + g(8, r2, y)
FILL = roll_(0, "A1", "A1") + " | 9 .9 A1 .95 | 10 .9 A2 .8 | 11 .9 G2 .85 | 12 1.8 E2 1. | 14 1.8 C#2 1."
BASS = {0: two("D2", "D2", "G1", "C#2"), 1: two("D2", "D2", "A1", "A1", roll_, turn_), 2: two("Bb1", "B1", "C2", "Bb1"), 3: FILL, 4: two("D2", "D2", "G1", "Bb1"), 5: two("A1", "G1", "F1", "D2", roll_, turn_), 6: two("Eb2", "D2", "C2", "Bb1"), 7: two("A1", "A1", "A1", "A1", roll_, turn_),
        8: two("Bb1", "A1", "G1", "C#2"), 9: two("D2", "D2", "A1", "A1", roll_, turn_), 10: two("Bb1", "B1", "C2", "Bb1"), 11: FILL, 12: two("F1", "F1", "C2", "C#2"), 13: two("D2", "D2", "A1", "A1", roll_, turn_), 14: two("Bb1", "C2", "D2", "D2"), 15: roll_(0, "Eb2", "Eb2") + " | 9 .9 A1 .95 | 10 .9 A2 .8 | 11 .9 G2 .85 | 12 1.8 E2 1. | 14 1.8 C#2 1."}
ALL = range(NB); FULL = range(2, NB)


def rhythm(D):
    for b in ALL:
        f = b in FULL; thump(D, b, (0, 4, 8) if b in (3, 11) else (0, 4, 8, 12), 1., f1=55, f0=240, hold=.052, dec=.088, length=.33, g=2.0, click=.46, real=.38)
        smack(D, b, (4, 12), 1., .85 if f else .6, 1., crowd=.55, synth=.75)
        hits(D, b, ("..42 ..4. .52. ..43" if b % 2 == 0 else "..42 ..4. .52. 4.46") if f else "..3. ..3. .42. ..3.", "rope", "ghosts", 1., .12)          # the court drummer: he plays on the skip
        hats(D, b, "6474 6474 6474 6475" if f else "5353 5353 5353 5353", "hh_c", "hat", -.28)
        hats(D, b, "..9. ..9. ..9. ..9." if f else "..7. ..7. ..7. ..7.", "hh_o", "ohat", .2, .125)
        if f: hits(D, b, "4.74 4.74 4.74 4.74", "tamb2", "tamb", 1., .45)
        hits(D, b, "...7 .5.6 ...7 .5.." if b % 4 != 3 else "...7 .5.6 .7.6 7.77", "wood", "wood", 1., -.42, pitch=-2)                                       # syncopated heels on parquet, on the tune's holes
    for i in range(8): D.add("ghosts", S.drum("rope", .5 + .06 * i) * 10, D.t(3, 12 + i * .5) + D.hum(.0012), .7 + .12 * i, .1)
    for i in range(4): D.add("ghosts", S.drum("rope", .6 + .1 * i) * 10, D.t(1, 14 + i * .5) + D.hum(.0012), .6 + .15 * i, .1)
    for b, st, n, v, q, p in ((3, 12, "tom_h", .85, 2, .3), (3, 14, "tom_l", .95, 0, -.25), (7, 14, "tom_h", .7, 0, .3), (11, 12, "tom_h", .8, 2, .3), (11, 14, "tom_l", .95, 0, -.25), (15, 12, "tom_h", .85, 2, .3), (15, 13, "tom_h", .85, 0, .1), (15, 14, "tom_l", .95, 0, -.25)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, v, w in ((0, .5, .5), (2, .6, .5), (4, 1., 1.), (6, .5, .4), (8, .3, 0), (12, .9, .9)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15); w and D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), w)
    for b, q, v in ((2, -4, .6), (4, 0, 1.), (6, 1, .9), (12, 3, .9)): D.add("timp", S.drum("timp", .95, pitch=q, length=.5) * 10, D.t(b), v, .1)
    for b, d in ((4, 2.), (12, 2.)): D.add("rise", rise(D.beat * d, b), D.t(b) - D.beat * d, .8)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.7, dec=1.0, punch_=9, harm=.30); play_bass(D, L, lion, "synb"); play_bass(D, [(t, d, m + 12, None, v) for t, d, m, to, v in L if m < 45], lion, "synh", fc=500., env=3600., dec=.05, g=1.7, fm=.5)
    for i, (t, d, m, to, v) in enumerate(L):                                    # wood and horsehair on every bass note
        q = m + 12 if m < 40 else m; D.add("arco", key("kc_st", q, min(d, .16), v, i), t - .008, .8); D.add("arco", key("vc_sp", q, min(d, .16), v, i), t - .008, .5, .2)
    return D


def court(D):
    lay = []
    for t, d, m, v, fl in lines(D, TUNE, "lead"):
        b = int((t + .02) / (4 * D.beat)); st = (t - D.t(b)) / (D.beat / 4); k = D.k("hp"); ans = st > 7.5; swap = 8 <= b < 11; all_ = b in (3, 6, 11)
        king, crowd = (.5, 1.) if ans else (1., 0.)
        if swap: king, crowd = (1., .0) if ans else (.45, 1.)                   # from bar 9 the violins call and the harpsichord answers
        if all_: king, crowd = 1., 1.
        D.add("lead", royal(m, d * .95, v, k), t, king); lay.append((t, d * .8, m, None, v, b))
        if crowd:                                                               # the crowd answers from below: violas and cellos dig in; from the drop on, violins shine on top of them
            D.add("vas", vsec(m - 12, d * .74, v, k, "va", solo=0.), t - .008); D.add("vas", chug([m - 12, m - 24], d * .74, v, k), t - .008, .9); D.add("vas", vsec(m, d * .7, v, k, body=.3, solo=.9), t - .010, .28)
            if b >= 4: D.add("vns", vsec(m, d * .74, v, k, body=.6, solo=.6), t - .010); b >= 8 and D.add("top", vsec(m + 12, d * .7, v, k + 1, body=.4, solo=.5), t - .010)
    for b in B_:
        for t, d, m, v, fl in lines(D, {b: B_[b]}, "lead"):
            k = D.k("hp"); D.add("vns", vsec(m, d * .85, v, k, body=.8, solo=.6), t - .010); D.add("vas", vsec(m - 12, d * .85, v, k, "va", solo=0.), t - .008); lay.append((t, d * .9, m, None, v, b)); D.add("lead", royal(m, d, v * .9, k), t, .8)
    for t, d, m, to, v, b in lay:
        D.add("pluck", pluck(m, min(d, .2), None, v), t)
        if b >= 4: D.add("stack", saws7(m - 12, d, None, v), t)
        if b in (6, 7) or b >= 10: D.add("stack", saws7(m, d, None, v * .7), t)
    return D


def band_(D):
    # the harpsichordist's left hand: chords on the offbeats, broken from the bottom; beat 3 stays empty until the drop, then everybody stamps there
    for b in ALL:
        for st, v, up in (((3, .7, True), (10, .65, False), (13, .7, True)) if b < 3 else ((3, .7, True), (8, 1., True)) if b in (3, 11, 15) else ((3, .7, True), (8, 1., True), (10, .65, False), (13, .7, True))):
            c = high(b, st); D.add("cont", roll_chord([q - 12 for q in c] if b % 2 else [c[0] - 12] + c[:2], D.d(b, st, 1.4), v, .006, up, four=.35, bite=.6), D.t(b, st), 1., .25 if st in (3, 10) else -.25)
    # low strings: 3 + 2 + 3, twice
    for b in ALL:
        for st, v in ((0, 1.), (3, .85), (5, .7), (8, 1. if b >= 3 else .6), (11, .85), (13, .7)): ms = low(b, st)[:2]; D.add("chug", chug(ms, D.d(b, st, .8) * .8, v * (1. if b >= 2 else .8), D.k("ch")), D.t(b, st) - .008)
    # the drop: violas and violins whisper in 16ths, off the string; from bar 9 the harpsichord takes the running notes over
    for b in range(4, 15):
        if b == 11: continue
        for st in range(16):
            c = high(b, st); q = [c[0], c[1], c[2], c[1]] if b < 8 or b >= 12 else [c[0], c[1], c[2], c[0] + 12]; v = (.95, .6, .8, .62)[st % 4]; m = q[(0, 2, 1, 3, 2, 1)[st % 6] % 4]
            if b < 8: D.add("run", key("va_sp" if m < 74 else "vn_sp", m, .11, v, D.k("rs"), rel=.05), D.t(b, st) + D.hum(.0015) - .010, 1., .55 * (-1) ** st)
            else: D.add("run", cemb(m, D.d(b, st, .95), v, D.k("rn"), four=.3, body=.1), D.t(b, st) + D.hum(.0015), .8, .45 * (-1) ** st)
    # the royal chapel: real singers. Short, on the crowd's first note; long only on the evil chord
    for b, st, l, v, vow in ((1, 9, 1.6, .8, "ah"), (3, 0, 1.6, .8, "ah"), (3, 12, 1.5, .9, "ah"), (3, 14, 1.5, 1., "ah"), (4, 0, 2.4, 1., "ah"), (4, 9, 1.6, .9, "ah"), (5, 9, 1.6, .9, "ah"), (6, 0, 7.4, 1., "oh"), (6, 8, 7.2, 1., "oh"), (7, 9, 1.6, .9, "ah"), (8, 9, 1.6, .85, "ah"), (9, 9, 1.6, .85, "ah"), (10, 9, 1.6, .9, "ah"), (11, 0, 1.6, .9, "ah"), (11, 12, 1.5, .9, "ah"), (11, 14, 1.5, 1., "ah"), (12, 0, 7.4, .8, "oh"), (13, 0, 7.4, .8, "oh"), (14, 0, 7.4, .8, "oh"), (15, 0, 7.4, .9, "oh")):
        c = high(b, st); D.add("choir", choir([low(b, st)[1], low(b, st)[2]] + c, D.d(b, st, l) * .9, v, vow, rel=.10 if l < 3 else .2, idx=D.k("cho")), D.t(b, st) - .012); D.note("choir", b, st, l, c[-1], v)
    # low brass leans on the big chords
    for b, st, l, v in ((4, 0, 1.6, 1.), (4, 8, 1.6, .8), (5, 0, 1.6, .8), (6, 0, 3., 1.), (6, 8, 1.6, .9), (7, 8, 1.6, .8), (12, 0, 1.6, .9), (14, 0, 1.6, .9)): c = low(b, st); r = c[0] + (12 if c[0] < 45 else 0); tromb(D, "brass", b, st, l, [r, r + 7, r + 12], v)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.6); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.25; D.echo = .75; rhythm(D)
    if only != "db": court(D); band_(D)
    for b, st, w, k in ((0, 0, "the bow (harpsichord) and the answer (violas and cellos); bass, full drums", 3), (2, 0, "lift: open hats, tambourine", 2), (3, 9, "the run; the kick holds its breath for one beat", 2), (4, 0, "DROP: saws, choir, brass, strings in 16ths", 3), (6, 0, "THE EVIL: E flat major, the highest note", 3), (8, 0, "roles change on a chord nobody expects: the strings call, the harpsichord answers and runs", 2), (11, 9, "the run", 2), (12, 0, "second theme", 3)): D.mark(b, st, w, k)
    return D


TONE = tone_(-1.3, 2.4, -1.5, -1.2, pres=1.3)
PARTS = [("lead", "lead"), ("bass", "sub")]
LEADS = ["lead", "pluck", "vns", "vas", "top", "stack"]; TUNES = ["lead"]
INTRO, IBARS = None, 2
RIDES = dict(lead=[(0, 0.), (4, 1.4)], vas=[(0, 0.), (4, 1.)], stack=[(0, 0.), (4, 2.)], pluck=[(0, 0.), (4, 1.)], sub=[(0, -.6), (4, .3)], synb=[(0, -1.), (2, -.4), (4, .8)], synh=[(0, -1.), (4, 1.)], clap=[(0, -.6), (4, .8)], snare=[(0, -.6), (4, .8)], chug=[(0, -2.), (2, -.5), (4, 1.)], choir=[(0, -1.), (4, 1.)], tamb=[(0, 0.), (4, 1.)])
T = dict(kick=-9.6, sub=-12.6, synb=-15.2, synh=-23, arco=-23.5, snare=-19., clap=-21.5, ghosts=-25.5, hat=-28, ohat=-25, tamb=-28.5, wood=-27, tom=-21.5, crash=-26, boom=-22, timp=-23, rise=-26,
         lead=-16.4, pluck=-21, vns=-21.5, vas=-16.8, top=-25, stack=-20.5, cont=-23.5, chug=-22.5, run=-23.5, choir=-22.5, brass=-26)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.75, hold=.03, rel=.07), synb=dict(hp=92, mono=1, pump=.55, hold=.02, rel=.07), synh=dict(hp=260, lp=7500, pump=.45, wide=.6), arco=dict(hp=130, room=.12, pump=.2, punch=2), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=370), ghosts=dict(hp=250, room=.14), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=4000, lp=12000, soft=-6, pump=.4), tamb=dict(hp=3500, lp=12000), wood=dict(hp=350, room=.16), tom=dict(soft=-2, room=.28, punch=3), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), timp=dict(hp=45, soft=-3, room=.25, pump=.4), rise=dict(hp=500, lp=10000),
          lead=dict(hp=190, soft=-3, punch=2, room=.12, plate=.12, echo=.07, eq=[("peak", 3200, 1., -1.5), ("peak", 900, .8, 1.5)]), pluck=dict(hp=200, lp=8000, plate=.10, echo=.08, pump=.15), vns=dict(ms=1.5, hp=240, soft=-3, punch=2, room=.24, plate=.16, eq=[("peak", 2900, 1., -1.5)]), vas=dict(ms=2, hp=120, room=.2, plate=.10, soft=-3, punch=2.5, eq=[("peak", 1600, .8, 2.), ("peak", 2900, 1., -1.)]), top=dict(hp=500, lp=10500, room=.2, plate=.18, soft=-4), stack=dict(ms=2, hp=170, lp=8500, pump=.45, room=.06, plate=.06), cont=dict(hp=260, lp=10500, room=.12, plate=.12, soft=-5, pump=.15), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.3), run=dict(hp=350, lp=10500, plate=.14, pump=.3), choir=dict(hp=180, room=.2, plate=.34, echo=.08, pump=.2, eq=[("highshelf", 6000, .7, -2.)]), brass=dict(hp=100, lp=4500, room=.2, plate=.1, pump=.25))
CHECK = [(0, 2, "hook"), (2, 4, "lift"), (4, 6, "drop"), (6, 8, "the evil"), (8, 12, "roles change"), (12, 16, "second theme")]
