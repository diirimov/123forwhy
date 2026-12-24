"""C - HIGH NOON ON OCEAN DRIVE (spaghetti-western Latin disco). 138 BPM, D minor, straight 16ths.

THE IDEA. They were called cowboys, so they get their western: a man whistles, a Gretsch answers, a whip cracks. Then the saloon doors open and it is Little Havana:
trumpets in thirds, a Cuban piano, congas and timbales, over the one rhythm that horses and disco share, the gallop.
THE TUNE rides in the rhythm of the hooves and looks higher each time:   D . . A D . C . F - - - - - D C  |  D . . B D . E . G ...  |  D . . Bb D . F . A ...
THE FLOOR walks down underneath it by half steps, D B Bb A, first at a gallop, then with a Cuban push. After the four bars everybody stops: the stand-off, on the chord
a semitone above home. (The first draft of the tune turned out to be "Bella ciao"; the independent reviewer heard it.)"""
from vice import *
BPM, SW, UP, LUFS, CEIL, LOOP = 138, .5, 0, -12.5, -2.0, False
NAME = "THE_REAL_VICE_CITY_C"; LENGTH = 15.8; BARS = [16, 16, 8, 16, 16, 16, 16, 8, 16, 16]; DROP, END = 3, (9, 8)
R1 = "0 2.8 D5 1. | 3 .9 A4 .85 | 4 1.8 D5 .95 | 6 1.8 C5 .95 | 8 5.6 F5 1. | 14 .9 D5 .9 | 15 .9 C5 .9"
R2 = "0 2.8 D5 1. | 3 .9 B4 .85 | 4 1.8 D5 .95 | 6 1.8 E5 .95 | 8 5.6 G5 1. | 14 .9 F5 .9 | 15 .9 E5 .9"
R3 = "0 2.8 D5 1. | 3 .9 Bb4 .85 | 4 1.8 D5 .95 | 6 1.8 F5 .95 | 8 5.6 A5 1. | 14 .9 G5 .9 | 15 .9 F5 .9"
R4 = "0 2.8 E5 1. | 3 .9 C#5 .85 | 4 1.8 E5 .95 | 6 1.8 G5 .95 | 8 1.8 F5 1. | 10 1.8 E5 .95 | 12 3.4 A4 1."
R8 = "0 2.8 D5 1. | 3 .9 A4 .85 | 4 1.8 D5 .95 | 6 1.8 F5 .95 | 8 5.6 A5 1. | 14 .9 G5 .9 | 15 .9 E5 .9"
R9 = "0 2.8 F5 1. | 3 .9 D5 .85 | 4 1.8 G5 1. | 6 1.8 E5 .95 | 8 5 D5 1."
LEADT = {0: R1, 1: R2, 3: R1, 4: R2, 5: R3, 6: R4, 8: R8, 9: R9}
T1 = "0 2.8 A4 | 3 .9 F4 | 4 1.8 A4 | 6 1.8 A4 | 8 5.6 D5 | 14 .9 A4 | 15 .9 A4"; T2 = "0 2.8 B4 | 3 .9 G4 | 4 1.8 B4 | 6 1.8 B4 | 8 5.6 D5 | 14 .9 D5 | 15 .9 B4"
T3 = "0 2.8 Bb4 | 3 .9 F4 | 4 1.8 Bb4 | 6 1.8 D5 | 8 5.6 F5 | 14 .9 E5 | 15 .9 D5"; T4 = "0 2.8 C#5 | 3 .9 A4 | 4 1.8 C#5 | 6 1.8 E5 | 8 1.8 D5 | 10 1.8 C#5 | 12 3.4 E4"; T8 = "0 2.8 A4 | 3 .9 F4 | 4 1.8 A4 | 6 1.8 D5 | 8 5.6 F5 | 14 .9 E5 | 15 .9 C5"; T9 = "0 2.8 D5 | 3 .9 Bb4 | 4 1.8 E5 | 6 1.8 C#5 | 8 5 A4"
THIRD = {3: T1, 4: T2, 5: T3, 6: T4, 8: T8, 9: T9}
CH = {"Dm": "A3 D4 F4", "G7": "B3 D4 F4", "Bb": "Bb3 D4 F4", "A7": "A3 C#4 G4", "Eb": "Bb3 Eb4 G4", "C": "C4 E4 G4"}
PLAN = {0: [(0, "Dm")], 1: [(0, "G7")], 2: [(0, "A7")], 3: [(0, "Dm")], 4: [(0, "G7")], 5: [(0, "Bb")], 6: [(0, "A7"), (8, "Dm"), (10, "A7")], 7: [(0, "Eb")], 8: [(0, "Dm")], 9: [(0, "Bb"), (4, "C"), (6, "A7"), (8, "Dm")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]


def gallop(a, b, c, d):
    """one bar of hooves: long, short, short"""
    return " | ".join(f"{4*i} 1.6 {n[0]} 1. | {4*i+2} .75 {n[1]} .85 | {4*i+3} .8 {n[2]} .92" for i, n in enumerate((a, b, c, d)))


def tumbao(r, up, f, x="", y="", z=""):
    """after the doors open the hooves learn to dance: the Cuban push on step 7 and again on 11"""
    return f"0 1.6 {r} 1. | 2 .75 {r} .85 | 3 .8 {up} .92 | 4 1.6 {f} 1. | 6 .75 {f} .85 | 7 1.7 {x or r} 1. | 10 .75 {x or r} .85 | 11 1.6 {y or f} 1. | 14 .75 {r} .9 | 15 .8 {z or r} .92"


BASS = {0: gallop(("D2", "D2", "D2"), ("A1", "A1", "A1"), ("D2", "D2", "D2"), ("D2", "C2", "C2")), 1: gallop(("B1", "B1", "B1"), ("G1", "G1", "G1"), ("B1", "B1", "B1"), ("D2", "D2", "D2")), 2: "0 1.6 A1 1. | 2 .75 A1 .85 | 3 .8 A1 .92 | 4 .9 A1 .95 | 5 .9 B1 .95 | 6 .9 C2 1. | 7 .9 C#2 1.",
        3: tumbao("D2", "D3", "A1", z="C2"), 4: tumbao("B1", "B2", "G1", z="B1"), 5: tumbao("Bb1", "Bb2", "F1", z="Bb1"), 6: tumbao("A1", "A2", "E1", "D2", "A1", "G1").replace("10 .75 D2", "10 .75 A1"), 7: "0 1.2 Eb2 1. | 6 .9 A1 .95 | 7 .9 C#2 1.", 8: tumbao("D2", "D3", "A1", z="C2"),
        9: "0 1.6 Bb1 1. | 2 .75 Bb1 .85 | 3 .8 Bb2 .92 | 4 1.6 C2 1. | 6 .75 C#2 .95 | 7 .8 C#2 1. | 8 5 D2 1."}
FULL = (3, 4, 5, 6, 8)


def rhythm(D):
    KK = dict(f1=52, f0=235, tp=.019, hold=.048, dec=.08, length=.30, g=2., click=.45, real=.45)
    for b in range(10):
        full = b in FULL or b == 9; E = BARS[b]; stop = {7: 1, 9: 9}.get(b, E); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., **KK)
        if full: smack(D, b, [s for s in (4, 12) if s < stop], 1., .9, 1., rim_=1, crowd=.7, synth=.4)
        elif b < 2:
            for st, p in ((4, -.3), (12, .3)): D.add("whip", S.drum("slap", .99) * 10, D.t(b, st) - .002, 1. if st == 12 else .6, p); D.add("clap", S.drum("clap_g", .9) * 10, D.t(b, st) + .002, .7, -p); D.note("whip", b, st, 1, 38, 1.)
        # hooves: wood blocks and shaker gallop with the bass, tambourine as spurs
        hits(D, b, cut("7.45 7.45 7.45 7.45"), "wood", "hoof", 1., -.3, -5); hits(D, b, cut("6.78 6.78 6.78 6.78"), "maraca", "shak", 1., .45, hum=.002)
        hits(D, b, cut("..8. ..8. ..8. ..8."), "tamb", "tamb", 1., .3)
        if full:
            hats(D, b, cut("7465 7465 7465 7465"), "hh_c", "hat", -.2); [D.add("ohat", S.drum("hh_h", v, length=.14) * 10, D.t(b, i), 1., -.2) for i, v in steps(cut("..9. ..9. ..9. ..9."))]
            hits(D, b, cut("9..7 8.7. 9..7 8.77"), "cow", "cow", 1., .35, -1); hits(D, b, cut("7..6 ..78 7..6 .678"), "conga", "conga", 1., .45); hits(D, b, cut("..6. ..7. ..6. 7..."), "tumba", "conga", 1., -.4)
    # timbales open the doors
    for i, (st, n, v, q) in enumerate(((3, "timb_h", .8, 3), (4, "timb_h", .9, 3), (5, "timb_h", .85, 3), (6, "timb_l", .95, 2), (6.5, "timb_h", .8, 3), (7, "timb_l", 1., 0), (7.5, "timb_l", .95, 0))): D.add("timb", S.drum(n, v, pitch=q) * 10, D.t(2, st), 1., (-.3, .3)[i % 2])
    for i, (b, st, n, v, q) in enumerate(((4, 14, "timb_h", .8, 3), (4, 15, "timb_h", .9, 3), (6, 13, "timb_h", .9, 3), (6, 14, "timb_l", .95, 1), (6, 15, "timb_l", 1., 0), (7, 6, "timb_h", .9, 3), (7, 6.5, "timb_h", .85, 3), (7, 7, "timb_l", 1., 1), (7, 7.5, "timb_l", 1., 0), (9, 6, "timb_h", .9, 3), (9, 7, "timb_l", 1., 0))): D.add("timb", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., (-.3, .3)[i % 2])
    for b, st, v in ((3, 0, 1.), (5, 0, .6), (8, 0, 1.), (9, 8, 1.)): D.add("crash", S.drum("crash", .95) * 10, D.t(b, st), v, .12); D.add("timp", S.drum("timp", .95, pitch=(nn("D2") - 41) if False else 0) * 10, D.t(b, st), v)
    D.add("whip", S.drum("slap", .99) * 10, D.t(7, 0), 1.2); D.add("whip", S.drum("slap", .99) * 10, D.t(9, 12), 1.3, .2); D.note("whip", 7, 0, 1, 38, 1.); D.note("whip", 9, 12, 1, 38, 1.)
    for st, v in ((2.5, .6), (4, .8)): D.add("spur", S.drum("sleigh", .9) * 10, D.t(7, st), v, .4)                                    # spurs in the silence
    L = basslines(D, BASS, .9, .0008); subline(D, [(t, d, m if m < 45 else m - 12, to, v) for t, d, m, to, v in L], bal=.55, g=1.5, dec=1., punch_=7, harm=.15); synthbass(D, "c_moog", {**MOOG, "a_filter_1_cutoff": 200}, L, "synb")
    for t, d, m, to, v in L: D.add("bass", bass_note(dict(jbass=.7, finger=.5), m, d, v, D.k("pk"), sub=0., bright=1.2, pop=.2), t)
    return D


def saloon(D):
    # the whistler
    for b in (0, 1, 8, 9):
        for st, l, m, v, fl in line(LEADT[b]): D.note("whistle", b, st, l, m, v)
    for i, bs in enumerate(((0,), (1,), (8,), (9,))):
        for o, g in ((12, 1.),) if i < 2 else ((0, 1.), (12, .30)): sg = [(D.t(b, st), D.d(b, st, l), m + o, v, fl) for b in bs for st, l, m, v, fl in line(LEADT[b])]; y, t = whistle(sg, i); D.add("whis", y, max(t - .006, 0), g, 0.)         # high and lonely at first; under the trumpets he comes down an octave
    for b, tx in LEADT.items():
        for st, l, m, v, fl in line(tx): D.note("lead", b, st, l, m, v)
    # the Gretsch: doubles the tune two octaves down at first, then answers in the long notes
    tw = lambda b, st, l, n, v=1., **k: (D.add("gtr", twang(nn(n), D.d(b, st, l), v, D.k("tw"), trem=.35 if l > 2 else 0., rate=BPM / 60 * 4, **k), D.t(b, st) - .003, 1., -.15), D.note("gretsch", b, st, l, nn(n), v))
    for b in (0, 1):
        for st, l, m, v, fl in line(LEADT[b]):
            if st < 8: tw(b, st, l, NM(m - 24), .9)
    for b, tx in {0: "8 1. D3 | 9 1. F3 | 10 1.8 A3 | 12 1.9 G3", 1: "8 1. D3 | 9 1. F3 | 10 1.8 G3 | 12 1.9 F3", 2: "0 1. E3 | 1 1. G3 | 2 1.8 A3 | 4 3.6 A2", 3: "9 1. A2 | 10 1. D3 | 11 2.6 F3", 4: "9 1. B2 | 10 1. D3 | 11 2.6 G3", 5: "9 1. Bb2 | 10 1. D3 | 11 2.6 F3", 6: "8 1.8 F3 | 10 1.8 E3 | 12 3.4 A2", 8: "9 1. A2 | 10 1. D3 | 11 2.6 F3", 9: "8 7 D3"}.items():
        for q in tx.split("|"): st, l, n = q.split(); tw(b, float(st), float(l), n, 1., frm=nn(n) - 1 if float(l) > 2.5 else None)
    D.add("gtr", twang(nn("Eb3"), 1.1, 1., 2, bend=[(0, 0), (.25, 0), (.95, -6)], trem=.3, rate=9.2), D.t(7, 0), 1.2, -.1); D.note("gretsch", 7, 0, 6, nn("Eb3"), 1.)
    # trumpets of the mariachi, in thirds; trombone under them
    for b, tx in LEADT.items():
        if b in (0, 1): continue
        for (st, l, m, v, fl), q in zip(line(tx), THIRD[b].split("|")):
            lo = nn(q.split()[2]); blow(D, "tpt", b, st, l, [m], ["tpt"], v, .5, 0., 0., vibr=True); blow(D, "tpt2", b, st, l, [lo], ["tpt"], v, .5, 0., 0., vibr=True); D.note("thirds", b, st, l, lo, v)
            D.add("tpt", horn("tpt", m, min(D.d(b, st, l), .3), v, D.k("tpt") + 1, .7), D.t(b, st) + .006, .5, .3); D.add("bone", horn("tbn" if l < 3 else "tbn_s", m - 12, D.d(b, st, l), v, D.k("tb"), .5), D.t(b, st) + .002, 1., -.3)
    for st, n in ((4, "A4"), (5, "C#5"), (6, "E5"), (7, "G5")): blow(D, "tpt", 2, st, .85, [nn(n)], ["tpt"], .85 + .04 * (st - 4), .5); D.note("lead", 2, st, .85, nn(n), .9)
    for st, n in ((6, "A4"), (7, "C#5")): blow(D, "tpt", 7, st, .85, [nn(n)], ["tpt"], .95, .5); D.note("lead", 7, st, .85, nn(n), .95)
    # Little Havana: the piano montuno, hands an octave apart
    MON = [(0, 1, 0), (2, 0, 1), (3, 2, 0), (5, 1, 1), (6, 0, 0), (8, 2, 1), (9, 1, 0), (11, 0, 1), (12, 2, 0), (14, 1, 1)]
    for b in (3, 4, 5, 6, 8, 9):
        for st, i, up in MON:
            if b == 9 and st >= 8: continue
            m = chord(b, st)[i if (b, st) != (5, 11) else 1] + 12; d = D.d(b, st, 1.1); v = 1. if up else .85
            for q in (m, m + 12): D.add("piano", piano([q], d, v), D.t(b, st) + D.hum(.0015), .7, .1 if q == m else .3)
            D.note("montuno", b, st, 1, m, v)
    # strings gallop with the horse, and hold a high line over it
    for b in FULL:
        for st in range(16):
            if st % 4 == 1: continue
            c = chord(b, st); [D.add("spic", S.play("va_sp", m, .2, 1., D.k("sp"), .09, tilt=False) * 7, D.t(b, st) - .010 + D.hum(.002), .8 if st % 4 == 0 else .55, p) for m, p in ((c[0], -.4), (c[2], .4))]
    for b, l, n in ((3, 15.5, "A4 D5"), (4, 15.5, "B4 D5"), (5, 15.5, "Bb4 F5"), (6, 7.5, "C#5 E5"), (8, 15.5, "A4 D5")): fiddles(D, "strl", b, 0, l, [nn(x) for x in n.split()], .8, att=.08); D.note("strings", b, 0, l, nn(n.split()[1]), .7)
    for b in (8, 9):
        for st, l, m, v, fl in line(LEADT[b]): fiddles(D, "strl", b, st, l, [m], v, att=.02)
    # offbeat chords: the polysynth of 1984 keeps the disco honest
    B = [(D.t(b, st), D.d(b, st, 1.2), m, .85) for b in FULL for st in (2, 6, 10, 14) for m in chord(b, st)] + [(D.t(b, st), D.d(b, st, 1.2), m, .6) for b in (0, 1) for st in (2, 6, 10, 14) for m in chord(b, st)] + [(D.t(7, 0), .16, m, 1.) for m in chord(7, 0)] + [(D.t(9, st), D.d(9, st, l), m, 1.) for st, l in ((0, 2.), (4, 2.), (8, 6.)) for m in chord(9, st)]
    keys(D, "c_poly", POLY, "stab", B, ch=(.7, .0018, .006, .5)); [D.note("stab", 7, 0, 1.2, m, 1.) for m in chord(7, 0)]
    blow(D, "hit", 7, 0, 1.1, [nn(x) for x in "Eb3 Bb3 Eb4 G4 Bb4".split()], ["tbn", "tbn", "tpt", "tpt", "tpt"], 1., .4, 0., .5, key="hit"); fiddles(D, "strl", 7, 0, 1.2, [nn("G4"), nn("Eb5")], 1., False)
    blow(D, "hit", 9, 8, 4.5, [nn(x) for x in "D3 A3 F4 A4 D5".split()], ["tbn", "tbn", "tpt", "tpt", "tpt"], 1., .4, 0., .5, key="hit"); [D.add("piano", piano([nn(x)], 1., 1.), D.t(9, 8), .7, .1) for x in "D2 D3 A3 D4 F4 A4 D5".split()]
    for b, st, n in ((0, 0, "D4"), (7, 0, "D#4"), (9, 8, "D4")): D.add("bell", S.play("tube", nn(n), 2.4 if b != 7 else .62, 1., 0, .5 if b != 7 else .18, tilt=False) * 7, D.t(b, st), 1. if b else .7, .2)
    return D


def song(only=None):
    D = Stage(NAME, BPM, SW, LENGTH, BARS); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": saloon(D)
    song_marks(D, ((0, 0, "hook: whistle and gallop", 3), (0, 8, "the Gretsch answers", 2), (0, 12, "whip", 2), (1, 12, "whip", 2), (2, 3, "timbales, trumpets climb", 2), (3, 0, "DROP: Little Havana", 3), (4, 0, "higher", 2), (5, 0, "highest", 3), (6, 8, "trumpets come down", 2), (7, 0, "STAND-OFF: whip, silence, spurs", 3), (8, 0, "everybody, whistle on top", 3), (9, 8, "last chord", 3), (9, 12, "whip", 3))); return D


TONE = house(-3.4, .5, -.5)
PARTS = [("whistle", "whis"), ("bass", "bass"), ("gretsch", "gtr")]
LEADS = ["whis", "tpt", "tpt2", "bone"]
INTRO = dict(kick=-1., sub=-1.5, synb=-1.5, bass=-1., gtr=0., hoof=1.5, stab=-2., tamb=-1.)
IGAIN = -1.4
RIDES = dict(gtr=[(0, 0), (3, -3.)])
T = dict(kick=-12.4, sub=-12.8, synb=-16.8, bass=-18.2, snare=-18.4, clap=-21, whip=-21, hoof=-26, shak=-30, tamb=-28, hat=-28, ohat=-26.5, cow=-26, conga=-24.3, timb=-22.5, crash=-26, timp=-22, spur=-29, whis=-15.6, gtr=-18.4, tpt=-15.2, tpt2=-21, bone=-22, hit=-18, piano=-19.2, spic=-27, strl=-23.5, stab=-23.5, bell=-25)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.35, hold=.015, rel=.05), synb=dict(hp=90, mono=1, pump=.25, hold=.015, rel=.05), bass=dict(hp=85, lp=6000, mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.35, hold=.015, rel=.06, eq=[("peak", 170, .7, 4.), ("peak", 1000, .9, 1.)]), snare=dict(soft=-3, room=.2, punch=1.5), clap=dict(soft=-4, room=.28, hp=380), whip=dict(hp=400, lp=9500, room=.35, plate=.15, soft=-3), hoof=dict(hp=250, lp=6000, room=.15), shak=dict(hp=3500, lp=11500), tamb=dict(hp=3000, lp=11000), hat=dict(hp=5000, lp=11500), ohat=dict(hp=3800, lp=11000, soft=-6), cow=dict(hp=350, lp=6500, room=.2), conga=dict(hp=110, room=.15, punch=1.5), guiro=dict(hp=900, lp=8500), timb=dict(hp=150, room=.25, punch=2, soft=-4), crash=dict(hp=400, lp=9500, pump=.3), timp=dict(hp=45, lp=1500, room=.15, pump=.4), spur=dict(hp=2500, lp=10000, plate=.2),
          whis=dict(hp=350, lp=8000, plate=.22, echo=.16), gtr=dict(hp=90, lp=7000, room=.12, plate=.2, echo=.12), tpt=dict(hp=250, lp=8500, room=.28, plate=.2, soft=-6, eq=[("peak", 3000, .8, -2.5)]), tpt2=dict(hp=230, lp=8000, room=.2, plate=.14, soft=-6, eq=[("peak", 3000, .8, -2.5)]), bone=dict(hp=110, lp=6000, room=.2, plate=.06), hit=dict(hp=80, room=.3, plate=.2, soft=-5), piano=dict(hp=200, lp=9000, room=.14, plate=.05, punch=1.5, pump=.15, eq=[("peak", 1800, .8, 1.5)]), spic=dict(hp=180, room=.18, pump=.2), strl=dict(hp=260, lp=8500, plate=.28, pump=.3), stab=dict(hp=200, lp=6000, pump=.3, wide=.4, plate=.08), bell=dict(hp=250, lp=7000, plate=.2))
