"""A - PINK NEON (Miami Vice disco). 134 BPM, E minor, straight 16ths.

THE TUNE is a skyline: a low window (E), one a fifth above (B), and the highest one, which stays lit:   E . . B . . F# - - - - E D . B .
Then the light sinks one floor at a time and starts to chatter:   E . E D E  |  D . D C D  |  C . C B C#   (bars 5, 6, 7: the falling chain is what one hums afterwards).
The last floor stands on F major, a semitone above home: the only wrong address in town. In every long note the brass of the polysynth says its two words, da-DAA. (That semitone and the bass jumping in octaves are the fragment kept from the supplied Miami / Heat Check track; nothing else is.)
THE BAND: gliding analogue lead with a TX81Z electric piano inside it, polysynth brass, sequencer, muted guitar, Moog-type bass, gated snare and electronic toms."""
from vice import *
BPM, SW, UP, LUFS, CEIL, LOOP = 134, .5, 0, -12.5, -2.0, False
NAME = "THE_REAL_VICE_CITY_A"; LENGTH = 15.8; BARS = [16, 16, 8, 16, 16, 16, 16, 16, 16]; DROP, END = 3, (8, 8)
H1 = "0 2.7 E4 .92 | 3 2.7 B4 .95 | 6 4.8 F#5 1. u | 11 .95 E5 .9 | 12 1.8 D5 .95 | 14 1.8 B4 .9"
H2 = "0 2.7 E4 .92 | 3 2.7 B4 .95 | 6 1.7 E5 1. u | 8 .85 E5 .95 | 9 .9 D5 .9 | 10 1.8 E5 1. | 12 1.8 B4 .95 | 14 1.8 G4 .9"
H3 = "0 1.8 A4 1. | 2 .9 C5 .9 | 3 2.7 E5 1. u | 6 1.7 D5 .95 | 8 .85 D5 .95 | 9 .9 C5 .9 | 10 1.8 D5 1. | 12 1.8 B4 .95 | 14 1.8 A4 .9"
H4 = "0 2.7 E4 .92 | 3 2.7 B4 .95 | 6 1.7 C5 1. u | 8 .85 C5 .95 | 9 .9 B4 .9 | 10 1.8 C#5 .95 | 12 1.8 D#5 .97 | 14 1.8 F#5 1."
H5 = "0 2.7 G5 1. | 3 2.7 D5 .95 | 6 4.8 A5 1. u | 11 .95 G5 .92 | 12 1.8 F#5 .95 | 14 1.8 D5 .92"
H6 = "0 2.7 A4 .95 | 3 2.7 C5 1. | 6 1.9 E5 1. | 8 9 F#5 1. u"
PICK = "4 .9 B4 .85 | 5 .9 C#5 .9 | 6 .9 D#5 .95 | 7 .9 F#5 1."
LEADT = {0: H1, 1: H2, 2: PICK, 3: H1, 4: H2, 5: H3, 6: H4, 7: H5, 8: H6}
CH = {"Em9": "G3 B3 D4 F#4", "C9": "G3 B3 D4 E4", "Am9": "G3 C4 D4 E4", "F7": "A3 C4 E4 G4", "B7": "A3 B3 D#4 F#4", "G9": "G3 B3 D4 A4"}
PLAN = {0: [(0, "Em9")], 1: [(0, "C9")], 2: [(0, "B7")], 3: [(0, "Em9")], 4: [(0, "C9")], 5: [(0, "Am9")], 6: [(0, "F7"), (10, "B7")], 7: [(0, "G9")], 8: [(0, "F7"), (8, "Em9")]}
ANSW = {1: [(6, 1., "G3 B3 D4 G4"), (13, .8, "A3 D4 F#4 A4"), (15, .8, "B3 D4 G4")], 4: [(2, .8, "G3 B3 D4 G4"), (13, .8, "A3 D4 F#4 A4"), (15, .8, "B3 D4 G4")], 5: [(13, .8, "A3 C4 E4 A4"), (15, .8, "G3 C4 E4 G4")], 6: [(2, .8, "A3 C4 E4"), (10, 1.6, "A3 D#4 F#4"), (14, 1.6, "A3 B3 D#4 F#4")], 7: [(8, .9, "B3 D4 G4 B4"), (9, 2.3, "A3 D4 F#4 A4")]}
chord = lambda b, st: [nn(x) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()]


def strut(r, up, a, b, c, d="", e=""):
    """the bass: the ceiling between the kicks is kept from the octave engine, but it leans into step 7 and walks out in three steps"""
    return f"0 1.5 {r} 1. | 2 1.7 {up} .95 | 4 1.5 {r} 1. | 6 .9 {up} .95 | 7 2.2 {a} .95 | 10 .9 {r} .95 | 11 .9 {up} .95 | 13 .85 {d or r} .9 | 14 .9 {b} .92 | 15 .85 {c} .95"


BASS = {0: strut("E1", "E2", "D2", "A1", "B1", "G1"), 1: strut("C2", "C3", "G1", "B1", "D2"), 2: "0 1.6 B1 1. | 2 .9 B2 .9 | 4 .9 B1 .95 | 5 .9 A1 .95 | 6 .9 F#1 1. | 7 .9 F#2 1.",
        3: strut("E1", "E2", "D2", "A1", "B1", "G1"), 4: strut("C2", "C3", "G1", "B1", "G1"), 5: strut("A1", "A2", "E2", "G1", "E1"),
        6: "0 1.5 F1 1. | 2 .9 F2 .95 | 4 1.5 F1 1. | 6 .9 F2 .95 | 7 2.2 C2 .95 | 10 1.6 B1 1. | 12 .9 B1 1. | 13 .85 B2 .9 | 14 .9 A1 .95 | 15 .85 F#1 1.",
        7: strut("G1", "G2", "D2", "F#1", "E1"), 8: "0 1.5 F1 1. | 2 .9 F2 .95 | 4 1.5 F1 1. | 6 .9 F2 .95 | 7 .9 F#1 1. | 8 8 E1 1."}
FULL = (3, 4, 5, 6, 7)


def rhythm(D):
    KK = dict(f1=50, f0=240, tp=.019, hold=.05, dec=.085, length=.32, g=2., click=.5, real=.25)
    for b in range(9):
        full = b in FULL
        thump(D, b, {2: [0, 4], 8: [0, 4, 8]}.get(b, [0, 4, 8, 12]), 1., **KK)
        bb = {2: [], 8: [4]}.get(b, [4, 12])
        if full or b == 8:
            for st in bb: D.add("snare", bigsnare(1., b * 3 + st), D.t(b, st), 1.); D.note("snare", b, st, 1, 38, 1.)
        smack(D, b, bb, 1., 0. if full else .45, 1., crowd=.5, synth=.6)
        stop = 8 if b in (2, 8) else 16; cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        if full or b == 8:
            for i, v in steps(cut("7384 7385 7384 7386")): D.add("hat", hat(v, .022, i % 3, 1., 7200), D.t(b, i), .6, -.22); D.add("hat", S.drum("hh_c", v) * 10, D.t(b, i) + D.hum(.0015), .5, -.22)
            for i, v in steps(cut("..9. ..9. ..9. ..9.")): D.add("ohat", hat(v, .06, i, 1., 6500, .05), D.t(b, i), .7, .15); D.add("ohat", S.drum("hh_h", v, length=.15) * 10, D.t(b, i), .7, .15)
            hits(D, b, cut("5..6 ..75 5..6 .667"), "conga", "conga", 1., .4); hits(D, b, cut("..5. .... ..5. 5..."), "tumba", "conga", 1., -.35)
        else:
            for i, v in steps(cut("..8. ..8. ..8. ..85")): D.add("hat", hat(v, .03, i % 3, 1., 7000), D.t(b, i), .7, -.15)
        hits(D, b, cut("3254 3254 3254 3264"), "egg", "egg", 1., .5, hum=.002)
    # the toms: the drum fill that everybody waits for
    for b, tx in {2: "0 A2 .8 | 2 A2 .75 | 3 F#2 .85 | 5 F#2 .85 | 6 D#2 .95 | 7 B1 1.", 6: "13 F#2 .75 | 14 D#2 .85 | 15 B1 .95", 8: "5 A2 .8 | 6 F2 .85 | 7 B1 .95"}.items():
        for i, q in enumerate(tx.split("|")): st, n, v = q.split(); D.add("tom", etom(nn(n), float(v)), D.t(b, float(st)), 1., (-.55, .1, .5)[i % 3] if b == 2 else .5 - .5 * i); D.note("toms", b, float(st), 1, nn(n), float(v))
    for b, st, v in ((3, 0, 1.), (7, 0, .8), (8, 8, 1.)): D.add("crash", S.drum("crash", .9) * 10, D.t(b, st), v, .15)
    D.add("rise", swell(D.beat * 1.9, 3, 700, 8000, 2.4), D.t(3) - D.beat * 1.9 - .004); D.add("rise", swell(D.beat, 4, 700, 8000, 2.4), D.t(7) - D.beat - .004, .7)
    L = basslines(D, BASS, .9, 0.); subline(D, [(t, d, m if m >= 28 else m + 12, to, v) for t, d, m, to, v in L], bal=.55, g=1.5, dec=1.1, punch_=8, harm=.2); synthbass(D, "a_moog", MOOG, L, "synb"); synthbass(D, "a_moog8", {**MOOG, "a_filter_1_cutoff": 480, "a_filter_1_feg_mod_amount": 36}, [(t, d, m + 12, to, v) for t, d, m, to, v in L], "synb8")
    for t, d, m, to, v in L:
        if m >= 40 and d < .11: D.add("pop", punch(ST(S.play("jbass", m, d, v, D.k("pop"), .03, tilt=False) * 7), 5), t, 1.)          # a real bass player pulls the high notes
    return D


def night(D):
    L = lines(D, LEADT); keys(D, "a_lead", LEAD, "lead", [(t, d, m, v) for t, d, m, v, fl in L], bend=swoop(L, 2., .10, .20), bend_range=12, ch=(.5, .0016, .006, .35))
    for t, d, m, v, fl in L:
        D.add("bell", chorus(S.play("fmp_h", m, max(d, .22), v, 0, .12, tilt=False) * 7, .8, .0012), t, 1., 0.)
        if t >= D.t(7) - .01: D.add("bell", chorus(S.play("fmp", m - 12, max(d, .22), v, 0, .12, tilt=False) * 7, .8, .0012), t, .6, 0.)
    P, B, A = [], [], []
    for b in range(9):
        E = BARS[b]
        for i, (st, c) in enumerate(PLAN[b]):
            e = PLAN[b][i + 1][0] if i + 1 < len(PLAN[b]) else E; ms = [nn(x) for x in CH[c].split()]
            for m in ms: P.append((D.t(b, st), D.d(b, st, e - st) - .02 if b != 8 or st < 8 else 1.3, m, .8)); D.note("pad", b, st, e - st, m, .8)
        # brass of the polysynth: two hits inside the long note, where the tune looks at the sky
        if b in FULL or b in (0, 1):
            for st, l, c in ANSW.get(b, [(8, .9, "G3 B3 D4 G4"), (9, 2.3, "A3 D4 F#4 A4")]):
                for m in c.split(): m = nn(m); B.append((D.t(b, st), D.d(b, st, l), m, .95 if b in FULL else .7)); D.note("stab", b, st, l, m, .9)
            if b in FULL and b != 6:
                for m in chord(b, 2): B.append((D.t(b, 2), D.d(b, 2, .7), m, .7))
        if b == 2: B += [(D.t(b, 0), .30, m, 1.) for m in chord(b, 0)]
        if b == 8: B += [(D.t(b, st), D.d(b, st, l), m, 1.) for st, l in ((0, .8), (3, .8), (6, 1.4), (8, 6.)) for m in chord(b, st)]
        # the sequencer
        if b != 2:
            for st in range(0, 16 if b != 8 else 8): c = chord(b, st); o = [c[0], c[2], c[3], c[1], c[2], c[0] + 12, c[3], c[1]][st % 8]; A.append((D.t(b, st), D.d(b, st, .7), o + 12 if st % 8 in (3,) else o, (.95, .6, .8, .55)[st % 4]))
        else: A += [(D.t(b, st), D.d(b, st, .7), m, .6 + .05 * st) for st, m in enumerate([nn(x) for x in "B3 D#4 F#4 A4 B4 A4 B4 D#5".split()])]
        # muted guitar
        if b in FULL or b == 8:
            for st, v in steps("7.58 .67. 7.58 .675" if b != 8 else "7.58.67........."):
                ms = [m + 12 for m in chord(b, st)[1:]]; ac = st in (3, 6, 11, 14); D.add("gtr", chop(ms, .10 if ac else .035, v * (1. if ac else .7), st, st % 2 == 1, "hof_st"), D.t(b, st) + D.hum(.0015), 1., -.5)
    keys(D, "a_juno", JUNO, "pad", P, ch=(.45, .0026, .008, .7)); keys(D, "a_poly", POLY, "stab", B, ch=(.7, .0018, .006, .5)); keys(D, "a_arp", ARP, "arp", A, ch=(.3, .001, .005, .3))
    # strings: one slow line above everything, then they join the tune
    for b, st, l, n in ((3, 0, 15.5, "D4 B4"), (4, 0, 15.5, "G4 B4"), (5, 0, 15.5, "A4 E5"), (6, 0, 9.5, "A4 E5")): fiddles(D, "strs", b, st, l, [nn(x) for x in n.split()], .8, att=.12); D.note("strings", b, st, l, nn(n.split()[-1]), .8)
    run(D, "strs", 6, 12, [nn(x) for x in "B4 D#5 F#5 A5".split()], 1., 1.)
    for b in (7, 8):
        for st, l, m, v, fl in line(LEADT[b]): fiddles(D, "strs", b, st, min(l, 9), [m - 12, m] if m > 71 else [m], v, att=.02)
    return D


def song(only=None):
    D = Stage(NAME, BPM, SW, LENGTH, BARS); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": night(D)
    song_marks(D, ((0, 0, "hook: the skyline", 3), (0, 6, "top light: F sharp", 2), (1, 6, "one floor lower", 2), (2, 0, "electronic toms, the lead climbs", 3), (3, 0, "DROP: full disco", 3), (4, 0, "second floor", 2), (5, 6, "third floor", 2), (6, 0, "the wrong address (F major)", 3), (6, 12, "strings run up", 2), (7, 0, "climax: the tune a third higher, strings join", 3), (8, 0, "last address", 2), (8, 8, "last light stays on", 3))); return D


TONE = house(-3.2, 1., -.8)
PARTS = [("lead", "lead"), ("bass", "synb")]
LEADS = ["lead", "bell"]
INTRO = dict(kick=-1., sub=-1.5, synb=-1.5, synb8=-2., lead=-1.5, bell=-1.5, clap=-1.5, pad=-1., stab=-2.5, arp=-2.5, egg=-1.)
IGAIN = -1.3
RIDES = dict(strs=[(0, 0), (7, 2.)])
T = dict(kick=-12.6, sub=-13., synb=-15.4, synb8=-22, pop=-25, snare=-18.4, clap=-20.5, hat=-27, ohat=-25.5, egg=-31, conga=-25, tom=-17, crash=-26, rise=-27, lead=-15.4, bell=-24, pad=-21.8, stab=-18.8, arp=-25, gtr=-23.3, strs=-21.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.35, hold=.015, rel=.05), synb=dict(hp=90, mono=1, pump=.25, hold=.015, rel=.05, eq=[("peak", 850, .9, 2.)]), synb8=dict(hp=180, wide=.4, pump=.35, lp=5500), pop=dict(hp=300, room=.1), snare=dict(soft=-3, hp=120), clap=dict(soft=-4, hp=450, room=.3), hat=dict(hp=5500, lp=12000, soft=-5), ohat=dict(hp=4500, lp=11500, soft=-6), egg=dict(hp=3500), conga=dict(hp=120, room=.18), tom=dict(soft=-3, hp=45), crash=dict(hp=400, lp=10000, pump=.3), rise=dict(hp=500, lp=9000),
          lead=dict(hp=200, lp=7500, plate=.16, echo=.20, eq=[("peak", 2900, .8, -2.)]), bell=dict(hp=250, lp=8000, plate=.18, echo=.12), pad=dict(hp=220, lp=6500, pump=.55, rel=.2, wide=.5, plate=.12), stab=dict(hp=160, lp=7000, pump=.3, wide=.35, plate=.12, soft=-5), arp=dict(hp=250, lp=5500, pump=.4, echo=.35, wide=.4, plate=.1), gtr=dict(hp=250, lp=7500, room=.1, eq=[("peak", 2300, .9, 3.)]), strs=dict(hp=280, lp=9000, plate=.3, pump=.3, eq=[("peak", 3200, .8, -2.)]))
