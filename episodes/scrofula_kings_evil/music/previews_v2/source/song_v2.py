"""V2 - THE KING'S EVIL, second round. 136 BPM, G minor. Bar 0 is the DROP (4.412 s, beat 11); before it two and a half bars under the narrator. 12 bars after the drop; 15 s falls between the sixth and the seventh, in the middle of a phrase.

UNDER THE VOICE  the party is already going on, behind a palace door: a muffled drum, a lyre that knocks on one string, low voices humming. After the word "king" the men lean on E flat. The door opens a crack: hand drums, faster and faster.
THE BREATH       silence for half a beat, then the men shout once, on the chord that wants to go home.
THE DROP         the door flies open.   G - - Bb - - A - - Eb' - - D' - D' -  |  C' - - Bb - - A F# G - - - [HOH - HOH -]
                 threes over a drum in four; a leap of a tritone, the same D' hammered twice, and home to a long G; where the tune hammered, the men in the hall now answer.
THE FLOOR        a heavy bass that is thrown down onto its note from an octave above, on every offbeat, and lets go before the drum."""
from scrof2 import *
NAME, BPM, SW, UP, NB, LUFS, CEIL, VOICE = "SCROFULA_V2_THE_KINGS_EVIL", 136, .5, 10, 12, -11.8, -2.6, .10; LENGTH = (UP + NB * 4) * 60 / BPM
KEY = "G minor (harmonic, with the flat second A flat)"
def threes(ns): return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip((0, 3, 6, 9, 12, 14), (2.7, 2.7, 2.7, 2.8, 1.9, 1.9), ns.split(), (1., .93, .93, 1., .95, .9)))
HOME = "0 2.7 C6 1. | 3 2.7 Bb5 .93 | 6 1 A5 .95 | 7 1 F#5 .9 | 8 3.8 G5 1."; FALL = "0 1.9 Eb6 1. | 2 1 D6 .88 | 3 1.9 C6 .95 | 5 1 Bb5 .88 | 6 1 A5 .93 | 7 1 F#5 .9 | 8 3.8 G5 1."
TUNE = {0: threes("G5 Bb5 A5 Eb6 D6 D6"), 1: HOME, 2: threes("G5 Bb5 A5 Eb6 F6 F6"), 3: FALL, 4: threes("Ab5 C6 Bb5 Eb6 D6 C6"), 5: threes("Bb5 D6 C6 A5 F#5 A5").replace("14 1.9 A5 0.9", "14 1 A5 .9 | 15 1 C6 .95"), 6: threes("G5 Bb5 A5 Eb6 D6 D6"), 7: HOME, 8: threes("G5 Bb5 A5 Eb6 F6 F6"), 9: FALL, 10: threes("Ab5 C6 Bb5 Eb6 D6 C6"), 11: threes("Bb5 D6 C6 A5 F#5 A5").replace("14 1.9 A5 0.9", "14 1 A5 .9 | 15 1 C6 .95")}
CH = {"Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "D": ("D2", "D3 A3 D4", "F#4 A4 D5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "G4 Bb4 Eb5"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "Ab4 C5 Eb5"), "Cm": ("C2", "C3 G3 C4", "G4 C5 Eb5"), "Bb": ("Bb1", "Bb2 F3 Bb3", "F4 Bb4 D5")}
Q = [[(0, "Gm"), (6, "D"), (9, "Eb"), (12, "Gm")], [(0, "Cm"), (6, "D"), (8, "Gm")], [(0, "Gm"), (6, "D"), (9, "Eb"), (12, "Bb")], [(0, "Cm"), (6, "D"), (8, "Gm")], [(0, "Ab"), (12, "Gm")], [(0, "Gm"), (9, "D")]]
PLAN = {-3: [(0, "Gm")], -2: [(0, "Gm")], -1: [(0, "Eb"), (8, "D")], **{b: Q[b % 6 if b < 6 else (0, 1, 2, 3, 4, 5)[b - 6]] for b in range(12)}, 12: [(0, "Gm")]}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: CH[at(b, st)][0]
HOH = (1, 3, 7, 9); ALL = range(NB)
def throw(b):
    o = [f"{st} {l} {root(b, st)} {v}" for st, l, v in ((2, 1.3, 1.), (6, 1.0 if b % 2 == 0 else 1.3, 1.), (10, 1.3, 1.))]
    if b % 2 == 0: o.append(f"7 .65 {root(b, 7)} .8")
    if b not in HOH: o.append(f"14 1.0 {root(b, 14)} 1."); o.append(f"15 .65 {root(b, 15)} .8")
    return " | ".join(sorted(o, key=lambda z: float(z.split()[0])))
BASS = {b: throw(b) for b in ALL}


def rhythm(D):
    for b in ALL:
        four(D, b, f1=49, f0=230, g=2.3, hold=.09, dec=.11, click=.45, real=.4); smack(D, b, (4, 12), 1., .7, 1.2, rim_=1., crowd=.8, synth=.9)
        hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .2, .11); hits(D, b, "6.4. 6.4. 6.4. 6.4." if b < 2 else "6344 6344 6344 6345", "shaker_s", "shk", 1., .35)
        hits(D, b, "...4 ..5. ...4 ..5." if b % 2 == 0 else "...4 ..5. .... ....", "frame_sm", "skin", 1., .3)
        if b >= 4: hits(D, b, "4.84 4.84 4.84 4.84", "tamb2", "tamb", 1., .45)
        if b in HOH: [doom(D, b, st, v, q) for st, v, q in ((12, 1., 0), (14, 1., 3))]
        elif b % 2 == 0: doom(D, b, 9, .8, 0)
    drop_hit(D, D.t(0), 1., 41.); [D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12) for b, v in ((4, .55), (8, .8))]
    L = basslines(D, BASS, gate=1.); subline(D, L, bal=.6, g=2.0, dec=1.2, punch_=26, harm=.34); play_bass(D, L, iron, "synb", snap=12., env=1900.); play_bass(D, [(t, d, m + 12, None, v) for t, d, m, to, v in L], iron, "synh", fc=420., env=3400., dec=.09, g=2.2, snap=12.)
    for i, (t, d, m, to, v) in enumerate(L): D.add("arco", tagel(m + 12, min(d, .3), v, i), t - .003, 1.)
    return D


def under(D):
    for b, sts in ((-3, (8, 12)), (-2, (0, 4, 8, 12)), (-1, (0, 4, 8))): muffle(D, b, sts, .9 if b < -1 else 1., 49)
    # the lyre knocks on one string and hints at the tune
    for b, tx in {-3: "8 1.8 G4 1. | 11 1 D4 .6 | 12 1.8 G4 .8 | 14 1.8 D4 .6", -2: "0 1.8 G4 1. | 2 1 D4 .5 | 3 1.8 Bb4 .9 | 5 1 D4 .5 | 6 1.8 A4 .9 | 8 1 D4 .5 | 9 1.8 C5 .9 | 11 1 D4 .5 | 12 1.8 Bb4 .9 | 14 1.8 A4 .9", -1: "0 1.8 G4 1. | 2 1 Eb4 .5 | 3 1.8 Bb4 .9 | 5 1 Eb4 .5 | 6 1.8 G4 .9 | 8 1.8 F#4 1. | 10 1 D4 .6 | 11 1 A4 .9"}.items():
        for t, d, m, v, fl in lines(D, {b: tx}, "hint"): k = D.k("il"); D.add("i_ly", lyre(m, d, v, k, body=.5, shine=0.), t, 1., -.15); D.add("i_ly", cemb(m, d, v, k, four=0., low=0., bite=.8, body=.4), t, .25, .2)
    # the men hum, and lean on E flat after the word 'king'
    for st0, l, ms, v, vw in ((-2 * 16, 15.5, "G3 D4", .7, "oo"), (-16, 7.8, "G3 Bb3 Eb4", 1., "oh"), (-8, 3.8, "F#3 A3 D4", 1., "oh")): D.add("i_hum", choir([nn(x) for x in ms.split()], D.beat / 4 * l, v, vw, .12, start=.05, att=.09), D.t(0, st0) - .02); D.note("voices", -2 if st0 == -32 else -1, st0 % 16, l, nn(ms.split()[-1]), v)
    # hand drums, faster and faster
    for b, tx in ((-2, "...3 .... ...3 ..4."), (-1, "4..4 ..4. 5.56 ....")): hits(D, b, tx, "frame_sm", "i_sk", 1., .3); hits(D, b, tx.replace("3", "2").replace("4", "3"), "frame_s", "i_sk", .7, -.3)
    doom(D, -1, 0, .7, 0, bus="i_dm")
    # the breath: half a beat of nothing, one shout
    D.add("vox", vox([nn(x) for x in "F#3 D4 A4 C5".split()], .19, 1., "ah", 1., 2., .09), D.t(-1, 14) - .014, 1.15); D.note("voices", -1, 14, 1, nn("C5"), 1.); [D.add("i_br", S.drum("frame_s", v) * 10, D.t(-1, st), v, p) for st, v, p in ((14, .8, -.2), (15, .95, .2))]; D.add("suck", air(D.beat * .8), D.t(0) - D.beat * .8, 1.)
    return D


def hall(D):
    L = lines(D, TUNE, "lead"); bowed(D, "fid", L, 1., -.05)
    for t, d, m, v, fl in L:
        b = int(np.floor((t - D.t(0) + .02) / (4 * D.beat))); k = D.k("ly"); D.add("ly", courses(m, d, v, k, .7), t); D.add("sec", vsec(m - 12, d * .8, v, k, "va" if m - 12 < 76 else "vn", solo=0. if m - 12 < 76 else .4), t - .008); D.add("sec", chug([m - 24], d * .8, v, k), t - .008, .8)
        D.add("top", vsec(m, d * .75, v, k + 1, body=.5, solo=.6), t - .010, 1. if b >= 4 else .6)
    for o, c, g, s in ((-12, 2300, 1., 0), (0, 2600, .55, 1)):
        for y, t in leadsaw([(t, d * .95, m, v, fl) for t, d, m, v, fl in L], c, 1.4, oct_=o, seed=s): D.add("saw", y, t, g)
    D.add("vox", vox([nn(x) for x in "G3 D4 G4 Bb4".split()], .30, 1., "ah", 3., 0., .14), D.t(0) - .014, 1.1); D.note("voices", 0, 0, 2.5, nn("Bb4"), 1.)
    for b in ALL:
        for st in (2, 5, 8, 11) if b not in HOH else (2, 5): m = {"Eb": 75, "Ab": 75, "Cm": 72}.get(at(b, st), 74); D.add("knock", lyre(m - 12, D.beat / 4, .8, D.k("kn"), body=.3, shine=0.), D.t(b, st), 1., .35); D.note("knock", b, st, 1, m, .6)
        for st in (2, 6, 10, 14) if b not in HOH else (2, 6, 10): D.add("pah", strum([x + 12 for x in low(b, st)] + [high(b, st)[1]], .16, 1., st % 8 == 6, D.k("st"), .006, "lyre"), D.t(b, st), 1., -.25)
        for st, v in ((0, 1.), (3, .9), (6, .9), (9, .95)) + (((12, .95), (14, .9)) if b not in HOH else ()): D.add("chug", chug([x + (12 if x < 43 else 0) for x in low(b, st)[:2]], D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008)
        if b in HOH:
            for st, ms in ((12, "G3 D4 G4"), (14, "Bb3 D4 G4")): D.add("vox", vox([nn(x) for x in ms.split()], .20, 1., "oh", 1.5, 1., .10, idx=D.k("vx")), D.t(b, st) - .014); D.note("voices", b, st, 1.5, nn("G4"), 1.)
        elif b >= 4 or b == 0: D.add("choir", choir([low(b, 0)[1], low(b, 0)[2]] + high(b, 0), D.d(b, 0, 8.6 if b else 3.), 1., "oh" if b else "ah", rel=.2, idx=D.k("cho")), D.t(b, 0) - .012)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.2); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.5; D.echo = .75; rhythm(D); under(D); hall(D)
    for b, st, w, k in ((-3, 8, "a drum behind a palace door, a lyre; the narrator begins", 2), (-1, 0, "after 'king': the men lean on E flat, a deep drum", 2), (-1, 12, "THE BREATH: half a beat of nothing", 3), (-1, 14, "one shout", 3), (0, 0, "DROP: the door flies open", 3), (1, 12, "HOH - HOH", 3), (3, 0, "the tune tumbles down home", 2), (3, 12, "HOH - HOH", 3), (4, 0, "A flat: the evil; violins, choir", 3)): D.mark(b, st, w, k)
    return D


TONE = tone_(-5.0, 2.0, -1.0, -1.5, pres=0.)
PARTS = [("bass", "sub")]; LEADS = ["fid", "sec", "top", "ly", "saw"]; TUNES = ["lead"]
T = dict(kick=-10.2, sub=-12.0, synb=-14.8, synh=-22, arco=-25, snare=-21, clap=-18.5, ohat=-22.5, shk=-28.5, skin=-27, tamb=-29, doom=-19, crash=-25, boom=-20,
         door=-18.5, i_ly=-18.5, i_hum=-21.5, i_sk=-21.5, i_dm=-21.5, i_br=-20, suck=-28, fid=-12.8, sec=-14.6, top=-19, ly=-12.2, saw=-17, knock=-24.5, pah=-23.5, chug=-25, vox=-15.5, choir=-25, brass=-25)
FX = dict(kick=dict(mono=1), sub=dict(mono=1, lp=400, pump=.6, hold=.02, rel=.05), synb=dict(hp=88, mono=1, pump=.4, hold=.02, rel=.05), synh=dict(hp=240, lp=7000, wide=.7), arco=dict(hp=120, room=.1), snare=dict(room=.2, punch=2), clap=dict(room=.3, hp=350), ohat=dict(hp=3800, lp=12000, soft=-6), shk=dict(hp=3000, lp=12000), skin=dict(hp=160, room=.2), tamb=dict(hp=3500, lp=12000), doom=dict(hp=62, lp=5000, room=.30, punch=2), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1),
          door=dict(hp=42, lp=170, mono=1, room=.0), i_ly=dict(hp=150, lp=3600, room=.2, plate=.25), i_hum=dict(hp=130, lp=2600, room=.25, plate=.4), i_sk=dict(hp=180, lp=6000, room=.25), i_dm=dict(hp=62, lp=2500, room=.4), i_br=dict(hp=180, room=.2), suck=dict(hp=250),
          fid=dict(hp=230, soft=-3, room=.13, plate=.12, echo=.05, eq=[("peak", 2900, 1., -2.), ("peak", 900, .8, 1.)]), sec=dict(ms=1.5, hp=130, soft=-3, punch=2, room=.2, plate=.12, eq=[("peak", 1600, .8, 1.5)]), top=dict(hp=350, lp=10500, room=.2, plate=.16, soft=-3), ly=dict(ms=1.5, hp=170, soft=-3, punch=2, room=.12, plate=.14, echo=.07, eq=[("peak", 1000, .8, -1.)]), saw=dict(ms=1.5, hp=190, lp=8000, room=.08, plate=.10, echo=.05),
          knock=dict(hp=250, plate=.1, duck=("fid", 1.5)), pah=dict(hp=250, lp=8000, punch=2, room=.12, duck=("fid", 2.)), chug=dict(hp=110, soft=-3, punch=2, room=.12, duck=("fid", 2.)), vox=dict(ms=1.5, hp=130, room=.25, plate=.28, echo=.14, eq=[("highshelf", 6000, .7, -2.), ("peak", 900, .8, 2.)]), choir=dict(hp=200, room=.2, plate=.34, eq=[("highshelf", 6000, .7, -2.)], duck=("fid", 2.)), brass=dict(hp=90, lp=4500, room=.2, plate=.1))
CHECK = [(-3, 0, "narrator"), (0, 4, "drop"), (4, 6, "the evil"), (6, 12, "goes on")]
