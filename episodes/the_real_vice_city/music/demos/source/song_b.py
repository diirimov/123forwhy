"""B - NOBODY SAW NOTHING (criminal funk). 130 BPM, C minor with the bright sixth, 16ths swung.

THE TUNE asks and answers itself.   C . . Eb . D C A - -   (cool: it lands on the bright A)      C . . Eb . F Gb F Eb . C   (trouble: it touches G flat, and walks away)
Every line gets a different reply: brass, bass, flute, wah guitar. The last time, instead of sinking to the A below, it leaps to the one above. Then the A sinks to A flat, and the whole street goes quiet for a moment.
THE BAND: tenor sax, trombones, trumpets, slapped bass, wah and muted guitars, clavinet, Rhodes, strings, a real kit, congas, cowbell."""
from vice import *
from vice import _put
BPM, SW, UP, LUFS, CEIL, LOOP = 130, .575, 0, -12.5, -2.6, False
NAME = "THE_REAL_VICE_CITY_B"; LENGTH = 15.8; BARS = [8, 16, 16, 16, 16, 16, 16, 16, 16]; DROP, END = 3, (8, 8)
UPB = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 F5 .95 | 6 1.7 Gb5 1. f"
ASK = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 D5 .9 | 6 .8 C5 .9 | 7 2.6 A4 1. f"
TELL = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 F5 .92 | 6 .8 Gb5 1. | 7 .9 F5 .95 | 8 1.5 Eb5 .95 | 10 1.7 C5 1. f"
SINK = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 D5 .9 | 6 .8 C5 .9 | 7 2.6 Ab4 1. f"
EDGE = "0 1.6 B4 1. | 3 1.5 D5 1. | 5 .8 F5 .92 | 6 .8 Ab5 1. | 7 2.4 G5 1. f"
LEAP = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 D5 .9 | 6 .8 C5 .9 | 7 2.6 A5 1. f"
LAST = "0 1.6 C5 1. | 3 1.5 Eb5 1. | 5 .8 F5 .95 | 6 .8 Gb5 1. | 7 .9 G5 1. | 8 3. C5 1. f"
LEADT = {0: UPB, 1: ASK, 2: TELL, 3: ASK, 4: TELL, 5: SINK, 6: EDGE, 7: LEAP, 8: LAST}
CH = {"Cm7": "Bb3 Eb4 G4", "F9": "A3 Eb4 G4", "Ab9": "C4 Gb4 Bb4", "G7": "B3 F4 Ab4"}
PLAN = {0: [(0, "Cm7")], 1: [(0, "Cm7"), (7, "F9")], 2: [(0, "Cm7"), (7, "F9"), (10, "Cm7")], 3: [(0, "Cm7"), (7, "F9"), (14, "G7")], 4: [(0, "Cm7"), (7, "F9"), (10, "Cm7")], 5: [(0, "Ab9")], 6: [(0, "G7")], 7: [(0, "Cm7"), (7, "F9"), (14, "G7")], 8: [(0, "Cm7")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
B1 = "0 2.7 C2 1. | 3 .8 C3 .95 p | 4 1.6 C2 .85 | 6 .8 Bb1 .9 | 7 2.4 F2 1. | 10 .8 F2 .85 | 11 .8 F3 .95 p | 12 1.6 F2 .95 | 14 .8 A1 .9 | 15 .8 B1 .95"
B2 = "0 2.7 C2 1. | 3 .8 C3 .95 p | 4 1.6 C2 .85 | 6 .8 Eb2 .9 | 7 2.4 F2 1. | 10 1.5 C2 1. | 12 .8 G1 .95 | 13 .8 Bb1 .9 | 14 .8 C2 .95 | 15 .8 C3 1. p"
G_ = lambda q: q.replace("14 .8 A1 .9 | 15 .8 B1 .95", "14 .8 G1 .95 | 15 .8 B1 .95")
BASS = {0: "0 2.7 C2 1. | 3 1.8 Eb2 1. | 5 .8 F2 .95 | 6 1.6 F#2 1.", 1: B1, 2: B2, 3: G_(B1), 4: B2.replace("12 .8 G1 .95 | 13 .8 Bb1 .9 | 14 .8 C2 .95 | 15 .8 C3 1. p", "12 .8 C2 .95 | 13 .8 C3 .95 p | 14 .8 Bb1 .95 | 15 .8 A1 .95"),
        5: "0 2.7 Ab1 1. | 3 .8 Ab2 .95 p | 4 1.6 Ab1 .85 | 6 .8 Gb1 .9 | 7 2.4 Ab1 1. | 10 .8 Ab1 .85 | 11 .8 Eb2 .95 | 12 .8 Gb2 .95 p | 13 .8 Eb2 .9 | 14 1.6 Ab1 .95", 6: "0 2.7 G1 1. | 3 .8 G2 .95 p | 4 1.6 G1 .85 | 6 .8 F1 .9 | 7 2.2 G1 1. | 12 .8 G1 .95 | 13 .8 B1 .95 | 14 .8 D2 .95 | 15 .8 F2 1. p",
        7: G_(B1), 8: "0 1.7 C2 1. | 3 1.5 C2 1. | 5 .8 F1 .95 | 6 .8 F#1 1. | 7 .9 G1 1. | 8 6 C2 1."}
FULL = (3, 4, 5, 6, 7)


at_gb = lambda b, st: b in (2, 4) and st in (5, 6)                       # nobody plays G while the tune says G flat


def rhythm(D):
    KK = dict(f1=51, f0=225, tp=.021, hold=.05, dec=.085, length=.32, g=1.9, click=.42, real=.55)
    for b in range(9):
        full = b in FULL; E = BARS[b]; hole = {6: range(10, 12), 8: range(9, 16)}.get(b, range(0)); cut = lambda p: "".join(c if i < E and i not in hole else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in ((0, 3, 5, 6, 7, 8) if b == 8 else (0, 4, 8, 12)) if s < E and s not in hole], 1., **KK)
        bb = [s for s in ((4,) if b in (0, 8) else (4, 12)) if s < E]; smack(D, b, bb, 1., .9 if full else .55, 1., rim_=full, crowd=.8, synth=.35)
        if not full: [D.add("snap", S.drum("snap", .9) * 10, D.t(b, s) + D.hum(.003), 1., p) for s in bb for p in (-.45, .45)]
        hits(D, b, cut("...3 .4.. .3.5 ..46" if b % 2 else "...3 .4.5 .3.4 ...."), "sn_g", "ghosts", 1., .06)
        hats(D, b, cut("8365 8365 8365 8356" if full else "7.5. 7.5. 7.5. 7.55"), "hh_c", "hat", -.25, hum=.002)
        if full:
            for i, v in steps(cut("..9. ..9. ..9. ..9.")): D.add("ohat", S.drum("hh_h", v, length=.16) * 10, D.t(b, i), 1., -.25)
            hits(D, b, cut("8... 7..6 8... 7.6."), "cow", "cow", 1., .3, 1); hits(D, b, cut("6.47 .57. 6.47 .576"), "conga", "conga", 1., .45); hits(D, b, cut(".... 6... ..6. 7..."), "tumba", "conga", 1., .2); hits(D, b, cut("..7. ..7. ..7. ..75"), "tamb", "tamb", 1., -.45)
        hits(D, b, cut("5387 5387 5387 5387"), "egg", "egg", 1., .55, hum=.003)
    for i, (s, v) in enumerate(((12, .6), (13, .7), (14, .85), (15, 1.))): D.add("snare", S.drum("sn", v) * 10, D.t(6, s), .5 + .12 * i); D.add("clap", S.drum("clap_g", .95) * 10, D.t(6, s) + .002, .5 + .12 * i, (-.4, .4)[i % 2])
    for b, s, n, v, q in ((2, 14, "tom_h", .85, 2), (2, 15, "tom_l", .95, 0), (6, 9, "tom_l", 1., -2)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, s), 1., .3 if n == "tom_h" else -.3)
    for b, s, v in ((3, 0, 1.), (7, 0, .8), (8, 8, 1.)): D.add("crash", S.drum("crash", .95) * 10, D.t(b, s), v, .12)
    BL = []
    for b, tx in BASS.items():
        for st, l, m, v, fl in line(tx):
            t, d = D.t(b, st) + (D.hum(.0015) if st % 4 else 0), D.d(b, st, l) * .94; BL.append((t, d, m, None, v)); D.note("bass", b, st, l, m, v)
            D.add("bass", bass_note(dict(jbass=.85, pick=.4), m, d, v, D.k("jb"), sub=0., bright=1.25, pop=.9 if "p" in fl else .25, fall=5. if b == 8 and st == 8 else 0.), t)
        for st in ((2, 5, 9, 13) if b not in (0, 5, 6, 8) else (2, 5)):
            if st < BARS[b]: D.add("bass", S.play("bass_gh", nn("G2"), .05, .8, D.k("gh"), .02, tilt=False) * 7, D.t(b, st) + D.hum(.002), .5)                    # the thumb between the notes
    subline(D, sorted(BL), bal=.55, g=1.5, dec=1., punch_=7, harm=.15); return D


def street(D):
    for b, tx in LEADT.items():
        big = b in FULL or b == 8
        for i, (st, l, m, v, fl) in enumerate(line(tx)):
            t, d = D.t(b, st), D.d(b, st, l); D.note("lead", b, st, l, m, v); fall = 3. if "f" in fl else 0.; sc = .9 if l > 1 else .4
            tenor(D, "sax", b, st, l, m - 12, v, 1., 0., fall, sc)
            if big: D.add("bone", horn("tbn", m - 12, d, v, D.k("tb"), .5, fall, 0), t + abs(D.hum(.003)), 1., -.35); blow(D, "tptl", b, st, l, [m], ["tpt"], v, .5, fall, 0.)
            D.add("clav", S.play("clavi", m - 12, max(d * .9, .08), 1., 0, .04, tilt=False) * 7 * v, t, 1., .25); D.add("clav", S.play("clavi", m, max(d * .9, .08), 1., 0, .04, tilt=False) * 7 * v, t, .6, .25)
            D.add("gtr", S.play("hof", m - 12, max(d * .85, .08), 1., D.k("ho"), .04, tilt=False) * 7 * v, t, 1., -.3)
    hi = ["tpt", "tpt", "tbn", "tbn"]
    # five people answer
    for b in (1, 3, 7): [blow(D, "stab", b, st, l, [nn(x) for x in (c if b != 1 else "A3 Eb4 G4").split()], ["tbn", "tbn", "tpt", "tpt"], v, .6, f, .5, key="answer") for st, l, c, v, f in ((11, .8, "A3 Eb4 G4 C5", .95, 0.), (12, .9, "A3 Eb4 G4 C5", 1., 0.)) + (((14, 1.6, "B3 F4 Ab4 D5", 1., 2.),) if b != 1 else ())]
    for st, l, n in ((11, .9, "G5"), (12, .9, "Bb5"), (13, .9, "C6"), (14, 1.7, "Bb5")):                                             # the flute of every 70s police car
        for o, g, p in ((0, 1., -.15), (-12, .7, .25)): D.add("flt", horn("flute" if l < 1 else "flute_s", nn(n) + o, D.d(4, st, l), 1., D.k("fl"), .4, 0, 0, .0), D.t(4, st) - .008, g, p)
        fiddles(D, "strl", 4, st, l, [nn(n) - 12], .9, att=.01); D.note("answer", 4, st, l, nn(n), .9)
    lk = np.zeros(int(1.1 * SR))                                                                                                   # a wah guitar, low and close (a muted trumpet here was heard as a telephone)
    for st, l, n, fr in ((10, .9, "Eb4", None), (11, .9, "Gb4", "F4"), (12, 1.6, "F4", None), (14, 1.8, "Eb4", "F4")):
        for o, g in ((0, 1.), (-12, .5)): _put(lk, S.play("hof", nn(n) + o, max(D.d(5, st, l), .16), 1., D.k("lk"), .08, frm=nn(fr) + o if fr else None, glide=.05, tilt=False) * 7, int((D.t(5, st) - D.t(5, 10)) * SR), g)
        D.note("answer", 5, st, l, nn(n), 1.)
    D.add("lick", .5 * wah(lk, D.t(5, 10), BPM, 500, 2400, 1.6, 1., .0) + .6 * lk, D.t(5, 10), 1., .1)
    for b, st, l, n, sw in ((3, 0, 6.5, "G5 Bb5", 0), (3, 7, 6.8, "G5 A5", 0), (4, 0, 4.8, "G5 Bb5", 0), (4, 7, 3, "F5 A5", 0), (5, 0, 9.5, "Gb5 Bb5", 0), (6, 0, 9, "F5 B5", 0), (7, 0, 6.5, "G5 Bb5", 0), (7, 7, 6.8, "G5 A5", 0)): fiddles(D, "strl", b, st, l, [nn(x) - 12 for x in n.split()] + [nn(n.split()[0])], .8, att=.05); D.note("strings", b, st, l, nn(n.split()[1]) - 12, .7)
    # the engine room: muted guitar left, wah guitar right, Rhodes underneath
    for b in range(9):
        E = BARS[b]
        for st, v in steps("" if b == 8 else "..7. .67. 5.7. .676"[: E + E // 4]):
            if b == 6 and st >= 10 or b == 0 and st > 4 or at_gb(b, st): continue
            D.add("chop", chop([m + 12 for m in chord(b, st)], .06 if st % 4 == 2 else .035, v, st, st % 2 == 1), D.t(b, st) + D.hum(.0015), 1., -.55)
        if b not in FULL: continue
        w = np.zeros(int(D.d(b, 0, 16) * SR) + 9600)
        for st in range(16):
            if b == 6 and st >= 10: continue
            x = gtr_chord(chord(b, st), D.d(b, st, .85), 1., st % 2 == 1, st, "hof", strum=.006) if st in (2, 5, 9, 10, 13) else S.drum("chuck", .8) * 7 * (.7 if st % 4 in (0, 3) else .45); _put(w, x, int((D.t(b, st) - D.t(b, 0)) * SR))
        D.add("wah", wah(w, D.t(b, 0), BPM, 450, 2200, 2.6, 1., .1), D.t(b, 0), 1., .5)
    for b in range(9):
        for i, (st, c) in enumerate(PLAN[b]):
            l = {0: 2.4, 7: 2.4, 10: 1.6, 14: 1.6}.get(st, 2.4) if b != 8 else 1.6
            for m in chord(b, st): D.add("rhodes", chorus(S.play("rhodes", m, D.d(b, st, l), .9, 0, .08, tilt=False) * 7, .9, .0012), D.t(b, st) + .002, .6)
    for st, l, c in ((8, 3.2, "Bb3 E4 G4 Eb5"),): blow(D, "stab", 8, st, l, [nn(x) for x in c.split()], ["tbn", "tbn", "tpt", "tpt"], 1., .5, 3., .5, 1.2, key="answer"); [D.add("rhodes", S.play("rhodes_h", nn(x), 1., 1., 0, .2, tilt=False) * 7, D.t(8, 8), .8) for x in c.split()]
    fiddles(D, "strl", 8, 8, 5, [nn("G4"), nn("Eb5")], 1., att=.01); return D


def song(only=None):
    D = Stage(NAME, BPM, SW, LENGTH, BARS); D.t60 = 1.0; D.echo = .75; rhythm(D)
    if only != "db": street(D)
    song_marks(D, ((0, 0, "hook: the question", 3), (1, 0, "hook: the cool answer", 3), (2, 6, "G flat: trouble", 2), (3, 0, "DROP: full funk", 3), (3, 11, "brass answers", 2), (4, 11, "flute answers", 2), (5, 7, "A flat: the street darkens", 3), (5, 10, "wah guitar answers", 2), (6, 10, "everybody freezes for half a beat", 3), (7, 0, "climax", 3), (7, 7, "the leap to high A", 3), (8, 0, "last line, up by half steps", 2), (8, 8, "final hit", 3))); return D


TONE = house(-5.2, .8, -.8)
PARTS = [("lead", "sax"), ("bass", "bass")]
LEADS = ["sax", "bone", "clav", "tptl"]
INTRO = dict(kick=-1., sub=-1.5, bass=-1., sax=-1.5,  clav=-1.5, gtr=-1., clap=-1.5, stab=-2., chop=-1.)
IGAIN = -.8
RIDES = {}
T = dict(kick=-12.6, sub=-12.8, bass=-14.4, snare=-18., clap=-20.5, snap=-23, ghosts=-29, hat=-27, ohat=-26, egg=-31, cow=-27.5, conga=-24.5, tamb=-28, tom=-21, crash=-27, sax=-16.2, bone=-24, tptl=-20.5, clav=-24, gtr=-24, stab=-18.6, lick=-19.5, flt=-20.5, strl=-24.5, chop=-25.5, wah=-24.5, rhodes=-23)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.35, hold=.015, rel=.05), bass=dict(hp=85, lp=6000, mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.3, hold=.015, rel=.06, eq=[("peak", 160, .8, 2.), ("peak", 900, .9, 2.)]), snare=dict(soft=-3, room=.18, punch=1.5), clap=dict(soft=-4, room=.28, hp=380), snap=dict(soft=-4, room=.35, hp=500), ghosts=dict(room=.12), hat=dict(hp=5000, lp=12000), ohat=dict(hp=3800, lp=11500, soft=-6), egg=dict(hp=3500), cow=dict(hp=350, lp=7000, room=.18), conga=dict(hp=110, room=.15, punch=1.5), tamb=dict(hp=3000, lp=11500), tom=dict(soft=-2, room=.25, punch=3), crash=dict(hp=400, lp=10000, pump=.35),
          sax=dict(hp=190, room=.16, plate=.08, echo=.04, eq=[("peak", 1000, .8, 1.5), ("peak", 3200, .9, -2.), ("highshelf", 5000, .7, -3.)]), bone=dict(hp=110, lp=6000, room=.16, plate=.04), tptl=dict(hp=250, lp=8500, room=.18, plate=.08, eq=[("peak", 3000, .8, -2.)]), clav=dict(hp=160, lp=6500, room=.06, eq=[("peak", 1400, .9, 2.)]), gtr=dict(hp=130, room=.06, eq=[("peak", 2200, .8, 2.5)]), stab=dict(hp=130, room=.2, plate=.1, soft=-5, eq=[("highshelf", 5000, .7, -2.)]), lick=dict(hp=160, lp=7500, plate=.1, echo=.12), flt=dict(hp=300, lp=8000, plate=.2, echo=.12), strl=dict(hp=250, lp=8000, plate=.25, pump=.35), chop=dict(hp=250, lp=8000, room=.08, eq=[("peak", 2400, .9, 3.)]), wah=dict(hp=220, room=.06, pump=.15), rhodes=dict(hp=150, lp=4000, pump=.2, plate=.08))
