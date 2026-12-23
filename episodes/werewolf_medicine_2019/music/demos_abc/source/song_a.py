"""A - EXTREME NIGHTMARE DISCO. 126 BPM, E minor, one upbeat + 7 bars + the last hit.
The tune: two notes climb, the third is held, SHUDDERS and sags a semitone. Every bar the peak is a semitone lower (E D# | Eb D | D C# | C B) while the
first note, G, refuses to move: Em - Cm - Gm - F#dim: chords that share a note but no key. The band answers with the same semitone: E . D# E."""
from band import *
BPM, SW, UP, LUFS, CEIL = 126, .515, 1, -12.5, -2.4
NAME = "THE_WEREWOLF_MEDICINE_A"
PEAK = lambda hi, up, lo, l=2.4: f"0 3.8 {hi} 1. | 4 .92 {up} .95 | 5 .92 {hi} .9 | 6 {l} {lo} .95 s"        # a held note, a shudder over it, and it sags
LEAD = {0: "-4 1.7 G4 .85 | -2 1.8 B4 .9 | " + PEAK("E5", "F5", "D#5") + " | 12 1.7 G4 .85 | 14 1.8 C5 .9", 1: PEAK("Eb5", "E5", "D5") + " | 12 1.7 F#4 .9 | 14 1.8 B4 .95",
        2: PEAK("E5", "F5", "D#5") + " | 12 1.7 G4 .85 | 14 1.8 C5 .9", 3: PEAK("Eb5", "E5", "D5") + " | 12 1.7 G4 .85 | 14 1.8 Bb4 .9", 4: PEAK("D5", "Eb5", "C#5") + " | 12 1.7 F#4 .85 | 14 1.8 A4 .9", 5: PEAK("C5", "Db5", "B4", 6.),
        6: "2 .95 E5 1. | 3 1.8 D#5 .95 | 6 .95 Eb5 1. | 7 1.8 D5 .95 | 10 .95 D5 1. | 11 .95 C#5 .95 | 14 .95 C5 1. | 15 .95 B4 .95", 7: "0 2.8 E5 1. | 3 7 D#5 .9 S"}
WHOLE = "G4 B4 E5 D#5 G4 C5 Eb5 D5 G4 Bb4 D5 C#5 F#4 A4 C5 B4".split()                                          # bar 6: the whole tune in one bar
OCT = lambda r, o, f, ans, low, pick: f"0 1.95 {r} 1. | 2 1.8 {o} .85 | 4 1.95 {r} .95 | 6 .95 {o} .9 | 7 .9 {f} .8 | 8 1.95 {ans} 1. | 10 .9 {low} .95 | 11 2.4 {ans} 1." + (f" | 14 .92 {pick} .9 | 15 .92 {pick} .9" if pick else "")
BASS = {0: "-4 1.6 B1 .9 | -2 .92 B1 .85 | -1 .92 B1 .85 | " + OCT("E1", "E2", "B1", "E2", "D#2", "G1"), 1: OCT("C2", "C3", "G2", "C2", "B1", None).replace("11 2.4", "11 .9"), 2: OCT("E1", "E2", "B1", "E2", "D#2", "G1"), 3: OCT("C2", "C3", "G2", "C2", "B1", "D2"),
        4: OCT("G1", "G2", "C#2", "G1", "F#1", "F#1"), 5: "0 1.95 B1 1. | 2 1.8 B2 .85 | 4 1.95 B1 .95 | 6 1.6 B2 .9",
        6: "0 1.9 E1 1. | 2 .92 E2 .9 | 3 .92 E2 .85 | 4 1.9 C2 1. | 6 .92 C3 .9 | 7 .92 C3 .85 | 8 1.9 G1 1. | 10 .92 G2 .9 | 11 .92 G2 .85 | 12 1.9 B1 1. | 14 .92 B1 .9 | 15 .92 D#2 .9", 7: "0 5 E1 1."}
STAB = {"Em": "E3 B3 E4 G4", "Cm": "Eb3 C4 Eb4 G4", "Gm": "D3 Bb3 D4 G4", "B7": "D#3 A3 C4 F#4"}; ROOT = {"Em": "E2", "Cm": "C2", "Gm": "G2", "B7": "B2"}
GTR = {"Em": "G3 B3 E4", "Cm": "G3 C4 Eb4", "Gm": "G3 Bb3 D4", "B7": "A3 C4 F#4"}
NEXT = ["Cm", "Em", "Cm", "Gm", "B7", "Em"]
CH = ["Em", "Cm", "Em", "Cm", "Gm", "B7"]
HIGH = [None, None, "B5", "C6", "Bb5", "A5"]                              # the disco strings hold the top of each climb


def rhythm(D):
    for b in range(-1, 7):
        up = b < 0; q = range(16) if not up else range(12, 16); on = lambda s: s in q
        ks = [s for s in (0, 4, 8, 12) if on(s) and not (b == 1 and s == 12) and not (b == 5 and s >= 8)]; kick4(D, b, ks, 1., 49, .055, .095)
        if b == 6: kick4(D, b, [14], .8, 49)
        bb = [s for s in (4, 12) if on(s) and not (b == 1 and s == 12) and not (b == 5 and s >= 8)]
        if b == 6: bb = [4, 8, 12, 14]
        full = b >= 2
        if full: backbeat(D, b, bb, "sn_rim" if b == 6 else "sn")
        else: [D.add("clap", clap(1., b * 3 + s), D.t(b, s), .5) for s in bb]; [D.add("clap", drum("clap_g", .9) * 10, D.t(b, s) + .003, .6, p) for s in bb for p in (-.5, .45)]
        cut = lambda p: "".join(c if on(i) and not (b == 1 and i >= 12) and not (b == 5 and i >= 8) else "." for i, c in enumerate(p.replace(" ", "")))
        hats(D, b, cut("..9...9...8...9."), "hh_o", "ohat", .15, .17, 1. if full else .6); hats(D, b, cut("7.467.467.467.46" if full else "6...6...6...6..."), "hh_c", "hat", -.25)
        hits(D, b, cut("3657365736573657" if full else "..5...5...5...5."), "tamb", "tamb", 1., .4)
    for i, (s, v) in enumerate(((12, .75), (13, .7), (14, .85), (15, .95))): D.add("tom", drum(("tom_h", "tom_h", "tom_l", "tom_l")[i], v, pitch=(3, 1, 0, -3)[i]) * 10, D.t(1, s), 1., (-.4, -.15, .15, .4)[i])
    for i, (s, v) in enumerate(((14, .8), (15, .95))): D.add("tom", drum(("tom_h", "tom_l")[i], v, pitch=(2, -2)[i]) * 10, D.t(5, s), 1., (-.3, .3)[i])
    [D.add("clap", drum("clap_g", .9) * 10, D.t(5, s) + .002, .7, p) for s in (8, 12) for p in (-.5, .45)]
    for b, v in ((2, 1.), (6, .7), (7, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.1)
    kick4(D, 7, [0], 1., 49, .07, .14); backbeat(D, 7, (0,), "sn_rim")
    for b, tx in BASS.items():
        L = line(tx)
        for i, (st, l, m, v, fl) in enumerate(L): D.add("bass", bass_note(dict(pick=.75, finger=.55), m, D.d(b, st, l), v, D.k("jb"), sub=1.4, bright=1.1, fall=5 if b == 7 else 0), D.t(b, st) + (D.hum(.0015) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    return D


def tune(D):
    seg = []
    for b, tx in LEAD.items():
        for st, l, m, v, fl in line(tx): seg.append((D.t(b, st), D.d(b, st, l), m, v, fl)); D.note("lead", b, st, l, m, v)
    seg.sort(key=lambda z: z[0]); br = [[seg[0]]]
    for z in seg[1:]:
        p = br[-1][-1]; (br[-1].append(z) if z[0] - (p[0] + p[1]) < .06 else br.append([z]))
    drop = D.t(2) - .3
    for i, s in enumerate(br):
        y, t = ghost(s, i, port=.055); D.add("lead", y, t, 1., -.12)
        y, t = ghost(s, 100 + i, late=.030, flat=-.13, rate=4.7, dark=.86, port=.07); D.add("shadow", y, t, 1., .5)                     # something sings along, a little late and a little flat
        for y, t in legato("violin", s, idx=i): D.add("vln", y, t - .012, 1. if s[0][0] > drop else .75, .18)
        if s[0][0] > D.t(3, 8) and s[0][0] < D.t(6) - .1:
            for y, t in legato("vn_su", [(a, d, m + 12, v, f) for a, d, m, v, f in s], idx=i, start=.10): D.add("vln8", y, t - .02, 1., -.3)
    return D


def answers(D):
    for b, c in enumerate(CH):
        ms = [nn(x) for x in STAB[c].split()]; rt = nn(ROOT[c])
        if b == 5: continue
        for st, l, sh, v in ((8, 1.5, 0, 1.), (10, .7, -1, .9), (11, 1.1, 0, 1.)):
            D.add("organ", organ([m + sh for m in ms], D.d(b, st, l), v, b), D.t(b, st), 1., -.25); section(D, "bones", ["tbn"], b, st, l, [rt + sh, rt + 7 + sh], v, .4, width=.5); D.note("answer", b, st, l, ms[-1] + sh, v)
        for i, st in enumerate((8, 10, 11)): spic(D, "low", b, st, rt + (12 if rt < 43 else 0) + (0, -1, 0)[i], 1., "vc_sp", .2)
    # the pulse: violas and cellos gallop on the one note that never moves
    for b in range(2, 5):
        for st in (0, 2, 3, 4, 6, 7): spic(D, "gallop", b, st, 55, .95 if st % 4 == 0 else .7, "va_sp", .11, 12)
    # the disco guitar: muted strokes and a short chord on every off-beat
    for b in range(0, 7):
        c = CH[b] if b < 6 else None
        for st in range(16):
            if (b == 1 and st >= 12) or (b == 5 and st >= 8): continue
            ch = c if c and st < 14 else (NEXT[b] if b < 6 else ("Em", "Cm", "Gm", "B7")[st // 4]); tp = [nn(x) for x in GTR[ch].split()]
            if st % 4 == 2 and not (b < 6 and st == 10): D.add("gtr", gtr_chord(tp, D.d(b, st, .8), 1., False, st, strum=.006), D.t(b, st) + D.hum(.002), 1., .45)
            elif st % 4 != 0: D.add("gtr", drum("chuck", .8) * 7, D.t(b, st) + D.hum(.002), .8 if st % 4 == 3 else .5, .45)
    # high strings: hold, then creep to the next bar's note
    for b in range(2, 6):
        m = nn(HIGH[b]); nx = nn(HIGH[b + 1]) if b < 5 else m + 1; d = D.d(b, 0, 15.6); strings(D, "high", b, 0, 15.6 if b < 5 else 7.6, [m], .8, ("vn_su",), .10, bend=[(0, 0), (d * .72, 0), (d, (nx - m) * .9)] if b < 5 else None, swell=.45)
    # runs: hair
    for i, m in enumerate((59, 60, 62, 63, 65, 66, 68, 69, 71, 72, 74, 75)): spic(D, "run", 1, 12 + i / 3, m + 12, .55 + .04 * i, "vn_sp", .10)
    for i, m in enumerate((54, 57, 60, 63, 66, 69, 72, 75)): spic(D, "run", 5, 8 + i, m + 12, .6 + .05 * i, "vn_sp", .13); spic(D, "run", 5, 8 + i, m, .6 + .05 * i, "va_sp", .13); D.note("run", 5, 8 + i, 1, m)
    for i, (c, r) in enumerate((("Em", "E2"), ("Cm", "C3"), ("Gm", "G2"), ("B7", "B2"))):
        ms = [nn(x) for x in STAB[c].split()]
        for st, l in ((0, 1.2), (2, 1.4)): D.add("organ", organ(ms, D.d(6, i * 4 + st, l), .95, i), D.t(6, i * 4 + st), 1., -.25); section(D, "bones", ["tbn"], 6, i * 4 + st, l, [nn(r), nn(r) + 12], .95, .4, width=.5)
    for m in (76, 88): spic(D, "run", 6, 0, m, 1., "vn_sp", .3)                       # where the crawl was heading
    for i, x in enumerate(WHOLE): v = 1. if i % 4 == 2 else .8; spic(D, "whole", 6, i, nn(x), v, "vn_sp", .13, 12); spic(D, "whole", 6, i, nn(x), v, "va_sp", .13); D.note("whole", 6, i, 1, nn(x), v)
    rv = ghost([(0, .9, 76, 1., []), (.9, .7, 75, 1., [])], 77)[0]; rv = verb(rv, 1.6, .01, .8, 9)[int(.2 * SR):int(1.5 * SR)][::-1]; D.add("rev", fade(rv, .3, .004), D.t(2) - len(rv) / SR - .01)          # breathed in backwards
    D.add("organ", organ([nn(x) for x in "E3 B3 E4 G4 D#5".split()], D.d(7, 0, 5), 1.), D.t(7), 1., -.25); section(D, "bones", ["tbn_s"], 7, 0, 5, [40, 47, 52], 1., .6, 3.); strings(D, "high", 7, 0, 6, [76, 83], .9, ("vn_su",), .02, .12, bend=[(0, 0), (.35, 0), (1., -1)])
    for b in (2, 4): t = tt(.34); D.add("pew", fade(np.sin(TAU * np.cumsum(120 + 480 * np.exp(-t / .07)) / SR) * np.exp(-t / .12)) * .8, D.t(b, 14), 1., .35)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, 15., UP); D.t60 = 1.7; rhythm(D)
    if only != "db": tune(D); answers(D)
    for b, st, w, k in ((0, 0, "first peak of the tune (E), then it sags", 2), (0, 8, "the band answers", 2), (1, 0, "peak a semitone lower", 2), (1, 12, "STOP: string run, toms", 3), (2, 0, "FULL GROOVE", 3), (3, 0, "peak lower", 2), (4, 0, "peak lower: the tritone chord", 2), (5, 0, "last peak", 2), (5, 8, "BREAK: claps, long sagging note, strings crawl up", 3), (6, 0, "the whole tune squeezed into one bar", 3), (7, 0, "FINAL HIT, the ghost falls away", 3)): D.mark(b, st, w, k)
    return D


PARTS = [("lead", "lead"), ("lead", "vln"), ("bass", "bass")]
INTRO = dict(kick=-1., bass=-1., lead=-.5, shadow=-3, vln=-1.5, organ=-4, bones=-4, low=-3, gtr=-5, clap=-2, ohat=-2, tamb=-3)
LEADS = ["vln", "lead", "whole", "vln8", "shadow"]
T = dict(kick=-16.8, bass=-13.6, snare=-20, clap=-19, hat=-28.5, ohat=-23, tamb=-29.5, tom=-20.5, crash=-26, lead=-19.8, shadow=-27, vln=-18.2, vln8=-26, organ=-24, gtr=-21.5, bones=-20.5, low=-24, gallop=-26, high=-27, run=-22.5, whole=-20, rev=-27, pew=-31)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.32, hold=.015, rel=.07, eq=[("peak", 900, .9, 2.5), ("peak", 2200, 1., 2.)]), snare=dict(soft=-3, room=.22, punch=3), clap=dict(soft=-4, room=.35, hp=350), hat=dict(hp=5000), ohat=dict(hp=3500, pump=.35), tamb=dict(hp=3500), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=500, pump=.4),
          lead=dict(hp=180, plate=.20, echo=.16, pump=.18), shadow=dict(hp=250, plate=.45, pump=.3), vln=dict(hp=260, plate=.16, pump=.18, eq=[("peak", 2800, 1., -2.5)]), vln8=dict(hp=500, plate=.3, pump=.3, lp=9000), gtr=dict(hp=260, room=.10, pump=.2, eq=[("peak", 2400, .8, 4.)]), organ=dict(hp=140, room=.12, plate=.12, pump=.2), bones=dict(hp=90, room=.15, eq=[("peak", 1600, .9, 2.5)]), low=dict(hp=110, room=.1), gallop=dict(hp=170, room=.12, pump=.45, eq=[("peak", 2500, 1., 2.)]), high=dict(hp=500, plate=.3, pump=.45, lp=10000), run=dict(hp=250, plate=.22), whole=dict(hp=250, plate=.12, room=.1), rev=dict(hp=300), pew=dict(plate=.3, hp=150))
