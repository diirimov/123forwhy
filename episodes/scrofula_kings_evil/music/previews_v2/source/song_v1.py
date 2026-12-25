"""V1 - ROYAL TOUCH, second round. 134 BPM, D minor. Bar 0 is the DROP (4.478 s, beat 11); before it two and a half bars under the narrator. 12 bars after the drop; the preview is cut at 15 s, inside the sixth.

UNDER THE VOICE  no kick, no bass. A harpsichord in its low octave hints at the tune; strings off the string count eighths, then sixteenths; after the word "king" the light changes to B flat major for a moment, then the dominant.
THE BREATH       the beat after the last word belongs to one hand running up the keyboard. Nothing below 200 Hz.
THE DROP         the same tune, now with everybody.  D C# D - A - F - . Bb - A G - E - | F - E C# - - E - D - - - [the usher's staff: DUM . da DUM]
                 Two bars that run away and come HOME to a long D; the hole after it belongs to the staff that knocks on the palace floor before the king comes in.
THE FLOOR        oom-pah: drum, bass, drum, bass. The bass lets go before every kick.
BAR 5            the major light of the word "king" comes back for one bar, then the dominant climbs."""
from scrof2 import *
NAME, BPM, SW, UP, NB, LUFS, CEIL, VOICE = "SCROFULA_V1_ROYAL_TOUCH", 134, .51, 10, 12, -11.8, -2.1, .10; LENGTH = (UP + NB * 4) * 60 / BPM
KEY = "D minor (harmonic)"
SH = (0, 1, 2, 4, 6, 9, 11, 12, 14); LN = (1, 1, 1.9, 1.9, 2.4, 1.9, 1, 1.9, 1.8); VL = (.95, .85, .95, 1., .88, 1., .85, .95, .9)
def bow(ns): return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip(SH, LN, ns.split(), VL))
def home(ns, last=3.7): a = ns.split(); return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip((0, 2, 3, 6, 8), (1.9, 1, 2.7, 1.9, last), a, (1., .85, .95, .9, 1.)))
T4 = [bow("D5 C#5 D5 A5 F5 Bb5 A5 G5 E5"), home("F5 E5 C#5 E5 D5"), bow("D5 C#5 D5 A5 F5 D6 C6 Bb5 G5"), home("A5 G5 E5 C#5 D5")]
E2 = [bow("F5 E5 F5 D6 Bb5 C6 Bb5 A5 F5"), bow("E5 D5 E5 G5 Bb5 C#6 Bb5 A5 G5")]
TUNE = {0: T4[0], 1: T4[1], 2: T4[2], 3: T4[3], 4: E2[0], 5: E2[1], 6: T4[2], 7: T4[3], 8: T4[0], 9: T4[1], 10: E2[0], 11: E2[1]}
CH = {"Dm": ("D2", "D3 A3 D4", "A4 D5 F5"), "Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "A": ("A1", "A2 E3 A3", "G4 C#5 E5"), "Bb": ("Bb1", "Bb2 F3 Bb3", "F4 Bb4 D5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "G4 Bb4 Eb5"), "C": ("C2", "C3 G3 C4", "G4 C5 E5"), "F": ("F1", "F2 C3 F3", "F4 A4 C5")}
P4 = [[(0, "Dm"), (8, "Gm")], [(0, "A"), (8, "Dm")], [(0, "Dm"), (8, "Gm")], [(0, "A"), (8, "Dm")]]; PE = [[(0, "Bb"), (8, "F")], [(0, "A")]]
PLAN = {-3: [(0, "Dm")], -2: [(0, "Dm"), (8, "Gm")], -1: [(0, "Bb"), (8, "A")], 0: P4[0], 1: P4[1], 2: P4[2], 3: P4[3], 4: PE[0], 5: PE[1], 6: P4[2], 7: P4[3], 8: P4[0], 9: P4[1], 10: PE[0], 11: PE[1], 12: [(0, "Dm")]}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: CH[at(b, st)][0]
UP8 = lambda q: q[:-1] + str(int(q[-1]) + 1)
STAFF = (1, 3, 7, 9)                                                          # bars that end at home: the staff knocks on 12, 14, 15
def oom(b):
    r, q = root(b, 0), root(b, 8); a = f"2 1.25 {r} 1. | 6 1.25 {r} 1."
    if b in STAFF: return a + f" | 10 1.25 {q} 1."
    return (a + f" | 10 1.25 {q} 1. | 14 1.25 {q} 1.") if b < 2 else (f"2 1.25 {r} 1. | 5 .6 {UP8(r)} .75 | 6 1.25 {r} 1. | 10 1.25 {q} 1. | 13 .6 {UP8(q)} .75 | 14 1.25 {q} 1.")
BASS = {b: oom(b) for b in range(NB)}
ALL = range(NB)


def rhythm(D):
    for b in ALL:
        four(D, b, f1=52); smack(D, b, (4, 12), 1., .8, 1.1, crowd=.7, synth=.8)
        hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .15, .12); hats(D, b, "5.4. 5.4. 5.4. 5.4." if b < 2 else "5343 5343 5343 5344", "hh_c", "hat", -.25)
        hits(D, b, "...3 ...4 ...3 ..34" if b % 2 == 0 else "...3 ...4 ...3 ....", "rope", "ghosts", 1., .1)
        if b >= 4: hits(D, b, "4.84 4.84 4.84 4.84", "tamb2", "tamb", 1., .4)
        if b in STAFF: [(D.add("staff", staff(v, 0, i), D.t(b, st), 1., 0.), D.note("staff", b, st, 1, 40, v)) for i, (st, v) in enumerate(((12, 1.), (14, .8), (15, 1.)))]
    drop_hit(D, D.t(0), 1.); D.add("timp", S.drum("timp", .98, length=.6) * 10, D.t(0), 1.); [D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15) for b, v in ((4, .55), (8, .8))]; D.add("timp", S.drum("timp", .95, pitch=-4, length=.6) * 10, D.t(4), .8)
    for i in range(3): D.add("tom", S.drum(("tom_h", "tom_h", "tom_l")[i], .85, pitch=(3, 0, 0)[i]) * 10, D.t(3, 12 + i) if False else D.t(7, 12 + i), .8, (.3, .1, -.2)[i])
    L = basslines(D, BASS, gate=1.); subline(D, L, bal=.55, g=1.7, dec=1.0, punch_=9, harm=.30); play_bass(D, L, lion, "synb", fc=260., env=2400.); play_bass(D, [(t, d, m + 12, None, v) for t, d, m, to, v in L if m < 45], lion, "synh", fc=520., env=3600., dec=.05, g=1.7, fm=.5)
    for i, (t, d, m, to, v) in enumerate(L): q = m + 12 if m < 40 else m; D.add("arco", key("kc_st", q, min(d, .16), v, i), t - .008, .9)
    return D


def under(D):
    """two and a half bars under the narrator"""
    # one low harpsichord. It leaves the octave of the voice's consonants alone
    for b, tx in {-3: "9 2.8 D4 .7 | 12 1.8 A3 .7 | 14 1.8 D4 .75", -2: "0 1 D4 .8 | 1 1 C#4 .7 | 2 1.8 D4 .8 | 4 1.8 A4 .9 | 6 2.4 F4 .75 | 9 1.8 Bb4 .9 | 11 1 A4 .75 | 12 1.8 G4 .85 | 14 1.8 E4 .8", -1: "2 1.8 F4 .85 | 4 1.8 D4 .75 | 6 1.8 F4 .85 | 8 1.8 G4 .9 | 10 1.8 E4 .95"}.items():
        for t, d, m, v, fl in lines(D, {b: tx}, "hint"): D.add("i_hp", cemb(m, d, v, D.k("ih"), four=.12, low=.5, body=.5, bite=.35, ring=.3), t)
    D.add("i_hp", roll_chord([38, 45, 50], 1.2, 1., .014, four=0., bite=.2, low=0.), D.t(-3, 8), .8)
    # the light changes after the word 'king'
    D.add("i_king", roll_chord([46, 53, 58, 62, 65], .9, 1., .012, four=.2, bite=.5, low=0.), D.t(-1)); D.add("i_king", choir([46, 53, 58, 62, 65], D.beat * 1.7, .8, "ah", .25, start=.05, att=.05), D.t(-1) - .02, .8); D.note("king", -1, 0, 7, 65, 1.)
    # strings: eighths, then sixteenths, growing
    n = 0
    for b, st0, st1, step in ((-2, 0, 16, 2), (-1, 0, 8, 2), (-1, 8, 12, 1)):
        for st in range(st0, st1, step):
            u = ((b + 2) * 16 + st) / 28; c = low(b, st); q = c[1] if (st // step) % 2 == 0 else c[2]; D.add("i_st", chug([q], .10, .5 + .5 * u, D.k("is")), D.t(b, st) - .010, .35 + .85 * u ** 1.5, .35 * (-1) ** n); n += 1
    for st, v in ((8, .8),): D.add("i_tp", S.drum("timp", .6, length=.5) * 10, D.t(-3, st), v)
    for b, st, v in ((-2, 0, .55), (-2, 8, .6), (-1, 0, .9), (-1, 8, .8)): D.add("i_tp", S.drum("timp", .6, pitch={-1: -4 if st == 0 else -5}.get(b, 0), length=.45) * 10, D.t(b, st), v)
    # the breath: one hand runs up, the room is drawn in
    answer_run(D, "run", -1, 12, "C#4 D4 E4 F4 G4 A4 Bb4 C#5", .5, .55, 1., 1.2); D.add("suck", air(D.beat * .9), D.t(0) - D.beat * .9, 1.)
    for i, st in enumerate((14, 15, 15.5)): D.add("i_sn", S.drum("rope", .5 + .15 * i) * 10, D.t(-1, st), .6 + .2 * i, .1)
    return D


def court(D):
    L = lines(D, TUNE, "lead"); bowed(D, "fid", L, 1., -.05)
    for t, d, m, v, fl in L:
        b = int(np.floor((t - D.t(0) + .02) / (4 * D.beat))); k = D.k("hp"); D.add("hp", royal(m, d, v, k), t); D.add("sec", vsec(m, d * .8, v, k, body=.7, solo=.5), t - .010)
        if b >= 2: D.add("sec", vsec(m - 12, d * .75, v, k, "va", solo=0.), t - .008, .55)
        if b >= 4 and m <= 81: D.add("top", vsec(m + 12, d * .7, v, k + 1, body=.4, solo=.5), t - .010)
    for y, t in leadsaw([(t, d * .96, m, v, fl) for t, d, m, v, fl in L], 2300, 1.2): D.add("saw", y, t)
    for y, t in leadsaw([(t, d * .96, m, v, fl) for t, d, m, v, fl in L], 1700, 1.0, oct_=-12, seed=1): D.add("saw", y, t, .8)
    for b in ALL:
        c = high(b, 0); q = high(b, 8); f = lambda c: [c[0] - 12, c[1] - 12, c[2] - 12]
        pahs(D, "pah", b, (2, 6), f(c)); pahs(D, "pah", b, (10,) if b in STAFF else (10, 14), f(q))
        if b not in STAFF: pahs(D, "pah", b, (8,), low(b, 8)[1:] + f(q)[:2], 1.5, 1.15); D.add("chug", chug([x + 12 for x in low(b, 8)[:2]], .14, 1., D.k("ch")), D.t(b, 8) - .008, 1.6)          # the tune leaves beat 3 empty: the band stamps there
        if b in STAFF and b % 4 == 3: answer_run(D, "ans", b, 12, "Bb4 C5 D5 E5", 1., .85, 1.)
        for st, v in ((0, 1.), (3, .8), (6, .9), (8, 1.), (11, .8)) + (((14, .9),) if b not in STAFF else ()): D.add("chug", chug(low(b, st)[:2], D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008)
        if b >= 4 and b not in STAFF or b == 0:
            for st in ((0, 8) if b else (0,)): e = high(b, st); D.add("choir", choir([low(b, st)[1], low(b, st)[2]] + e, D.d(b, st, 7.2 if b else 3.), 1., "ah" if b == 0 else "oh", rel=.2, idx=D.k("cho")), D.t(b, st) - .012); D.note("choir", b, st, 7, e[-1], 1.)
    for b, st, l, v in ((0, 0, 2.4, 1.), (4, 0, 2.4, 1.), (4, 8, 1.6, .8), (8, 0, 2.4, 1.)): c = low(b, st); r = c[0] + (12 if c[0] < 45 else 0); tromb(D, "brass", b, st, l, [r, r + 7, r + 12], v)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.5); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.2; D.echo = .75; rhythm(D); under(D); court(D)
    for b, st, w, k in ((-3, 8, "low harpsichord, timpani; the narrator begins", 2), (-1, 0, "after 'king': B flat major, choir", 2), (-1, 12, "THE BREATH: one hand runs up the keyboard", 3), (0, 0, "DROP: everybody", 3), (1, 12, "the usher's staff", 2), (3, 12, "staff and harpsichord", 2), (4, 0, "the light of the word king comes back: B flat major, choir, violins an octave up", 3), (5, 0, "and darkens: the dominant, climbing", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-5.0, 2.0, -1.0, -1.5, pres=0.)
PARTS = [("lead", "fid"), ("bass", "sub")]; LEADS = ["fid", "sec", "top", "hp", "saw"]; TUNES = ["lead"]
T = dict(kick=-10.0, sub=-12.4, synb=-15.6, synh=-23, arco=-24, snare=-20.5, clap=-18.5, ghosts=-30, hat=-30, ohat=-23, tamb=-28, tom=-24, staff=-16.5, crash=-24, boom=-20, timp=-21,
         i_hp=-19, i_king=-18, i_st=-21, i_tp=-22, i_sn=-23, run=-15, suck=-27, fid=-11.6, sec=-14.5, top=-21, hp=-12.8, saw=-16.5, ans=-16.5, pah=-21.5, chug=-23.5, choir=-24, brass=-25)
FX = dict(kick=dict(mono=1), sub=dict(mono=1, lp=420, pump=.6, hold=.02, rel=.05), synb=dict(hp=92, mono=1, pump=.4, hold=.02, rel=.05), synh=dict(hp=260, lp=7500, wide=.6), arco=dict(hp=130, room=.12), snare=dict(room=.2, punch=2), clap=dict(room=.28, hp=350), ghosts=dict(hp=250, room=.14), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=3800, lp=12000, soft=-6), tamb=dict(hp=3500, lp=12000), tom=dict(room=.28, punch=3), staff=dict(hp=45, room=.30, plate=.10), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1), timp=dict(hp=45, room=.25),
          i_hp=dict(hp=120, lp=5200, room=.14, plate=.18), i_king=dict(hp=120, lp=6000, room=.2, plate=.35), i_st=dict(hp=180, lp=6000, room=.2, plate=.12), i_tp=dict(hp=70, room=.3, plate=.2), i_sn=dict(hp=250, room=.25), run=dict(hp=250, room=.12, plate=.22), suck=dict(hp=250),
          fid=dict(hp=230, soft=-3, room=.13, plate=.12, echo=.05, eq=[("peak", 2900, 1., -1.5), ("peak", 800, .8, 1.5)]), sec=dict(ms=1.5, hp=220, soft=-3, punch=2, room=.22, plate=.14, eq=[("peak", 2900, 1., -1.5)]), top=dict(hp=500, lp=10500, room=.2, plate=.18, soft=-4), hp=dict(hp=180, soft=-3, punch=2, room=.12, plate=.12, echo=.06, eq=[("peak", 3200, 1., -1.5), ("peak", 900, .8, 1.5)]), saw=dict(ms=1.5, hp=200, lp=8000, room=.08, plate=.10, echo=.05),
          ans=dict(hp=200, room=.12, plate=.2, echo=.12), pah=dict(hp=220, lp=9500, soft=-4, punch=2, room=.12, plate=.06, duck=("fid", 2.5)), chug=dict(hp=110, soft=-3, punch=2, room=.12, duck=("fid", 2.)), choir=dict(hp=200, room=.2, plate=.34, eq=[("highshelf", 6000, .7, -2.)], duck=("fid", 2.)), brass=dict(hp=90, lp=4500, room=.2, plate=.1))
CHECK = [(-3, 0, "narrator"), (0, 4, "drop"), (4, 6, "king light"), (6, 12, "goes on")]
