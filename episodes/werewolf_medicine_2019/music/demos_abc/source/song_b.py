"""B - WEREWOLF FUNK. 112 BPM, B flat blues, 16ths swung .59, seven bars = exactly 15.000 s, so it loops without a seam.
One wolf calls (a real alto sax bent like a howl), the pack answers. The question leaps an octave, like the howl, while the bass climbs to meet it on F;
the reply slides home through a flat second (B, Bb). In the last bar question and answer follow each other without a breath."""
from band import *
BPM, SW, UP, LUFS, CEIL, LOOP = 112, .59, 0, -12.5, -2.8, True
NAME = "THE_WEREWOLF_MEDICINE_B"
HOWL = [(0, 0, 6.6, "Bb4", 5, 5), (1, 0, 6.6, "Db5", 5, 5), (2, 0, 6.6, "Bb4", 5, 5), (3, 0, 6.6, "Db5", 5, 5), (4, 0, 3.6, "Db5", 4, 3), (4, 6, 3.6, "Eb5", 4, 3), (4, 12, 3.9, "E5", 4, 0), (5, 0, 7.4, "F5", 1, 7)]
COMPANY = {(2, 0): "Db4 F4", (3, 0): "G4 Bb4", (4, 0): "Bb4", (4, 6): "C5", (4, 12): "Bb4", (5, 0): "C5 Eb5"}       # the others join in, a little late
ASK = "8 1.2 Bb3 1. | 10 .8 Bb4 1. | 11 1.1 Ab4 1. | 13 .7 E4 .9 | 14 1.5 F4 1."; REPLY = "8 1.2 F4 1. | 10 .8 Eb4 .9 | 11 1.1 Db4 1. | 13 .7 B3 .9 | 14 .9 Bb3 1."; REPLY2 = "9 .9 F4 1. | 10 1.6 Ab4 1. | 12 .9 F4 1. | 13 .8 B3 .9 | 14 1.4 Bb3 1."
RIFF = {0: ASK, 1: REPLY, 2: ASK, 3: REPLY2, 6: "|".join(" ".join([str(float(q.split()[0]) - 8)] + q.split()[1:]) for q in ASK.split("|")) + "|" + REPLY2}
STABS = {4: [(4, .7, "Gb3 Bb3 Db4 Gb4"), (5, .8, "G3 B3 D4 G4"), (10, .7, "Ab3 C4 Eb4 Ab4"), (11, .8, "Ab3 C4 Eb4 Ab4")], 5: [(0, 1.6, "A3 Eb4 Ab4 C5")]}
GTR = [("F3 Ab3 Db4", "2 5"), ("G3 Db4 F4", "2 5"), ("F3 Ab3 Db4", "2 5"), ("G3 Db4 F4", "2 5"), ("Gb3 Bb3 Db4", "2"), ("A3 Eb4 Ab4", "3 6"), (None, "")]
BASS = {0: "0 1.9 Bb1 1. | 2 .95 Bb1 .75 | 3 .9 Bb2 .95 p | 4 .95 Bb1 .85 | 5 .95 Bb1 .75 | 6 .95 Ab1 .95 | 7 .95 B1 .9 | 8 1.95 Bb1 1. | 10 .95 Db2 .95 | 11 1.95 Eb2 1. | 13 .95 E2 .9 | 14 1.8 F2 1.",
        1: "0 1.9 Eb2 1. | 2 .95 Eb2 .75 | 3 .9 Db3 .95 p | 4 .95 Eb2 .85 | 5 .95 Eb2 .75 | 6 .95 F2 .95 | 7 .95 E2 .9 | 8 1.95 F2 1. | 10 .95 Eb2 .95 | 11 1.95 Db2 1. | 13 .95 B1 .9 | 14 .95 Bb1 1. | 15 .95 A1 .95",
        4: "0 1.6 Eb2 1. | 2 .8 Eb2 .8 | 3 .8 Eb3 .95 p | 4 .7 Eb2 .9 | 5 .8 E2 .9 | 6 1.6 F2 1. | 8 .8 F2 .8 | 9 .8 F3 .95 p | 10 .7 F2 .9 | 11 .8 F2 .9 | 12 .8 Gb2 1.",
        5: "0 1.9 F2 1. | 2 .8 F2 .7 | 3 .8 F1 .95 | 5 .8 F1 .8 | 6 .9 F2 .95 p | 7 .8 F1 .9 | 8 .8 F1 1. | 9 .7 F2 .95 p | 10 .8 Eb2 .95 | 11 .7 F2 .9 p | 12 .8 Ab2 1. p | 13 .7 F2 .9 | 14 .8 Eb2 .95 | 15 .9 A1 .95",
        6: "0 1.95 Bb1 1. | 2 .95 Db2 .95 | 3 1.95 Eb2 1. | 5 .95 E2 .9 | 6 1.95 F2 1. | 8 1.95 F2 1. | 10 .95 Eb2 .95 | 11 1.95 Db2 1. | 13 .95 B1 .9 | 14 1.8 Bb1 1."}
BASS[2] = BASS[0]; BASS[3] = BASS[1].replace("10 .95 Eb2 .95 | 11 1.95 Db2", "10 .95 Ab1 .95 | 11 1.95 F1").replace("14 .95 Bb1 1. | 15 .95 A1 .95", "14 .95 Bb1 1. | 15 .95 D2 .95")


def rhythm(D):
    for b in range(7):
        full = b >= 2; brk = lambda s: b == 4 and s >= 13
        kick4(D, b, [s for s in (0, 4, 8, 12) if not brk(s)], 1., 53, .05, .085)
        if b in (2, 3, 4): kick4(D, b, [10.] if b != 4 else [7.], .55, 53)
        if full: backbeat(D, b, [s for s in (4, 12) if not brk(s)], "sn_rim")
        else: [D.add("snap", drum("snap", .9) * 10, D.t(b, s) + D.hum(.003), 1., p) for s in (4, 12) if not brk(s) for p in (-.4, .4)]; backbeat(D, b, [s for s in (4, 12) if not brk(s)], "sn", True, .45, .4)
        hits(D, b, "".join("." if brk(i) else c for i, c in enumerate(".......4.5....35" if b % 2 else ".......4.4.....4")), "sn_g", "ghosts", 1., .05)
        hats(D, b, "".join("." if brk(i) else c for i, c in enumerate("8364836483648.64" if full else "7.5.7.5.7.5.7.5.")), "hh_c", "hat", -.28, hum=.0025)
        for i, v in steps("..8...8...8...8." if b in (4, 5, 6) else "..............9."):
            if not brk(i) and full: D.add("ohat", drum("hh_h", v, length=.16) * 10, D.t(b, i), 1., -.28)
        hits(D, b, "".join("." if brk(i) else c for i, c in enumerate("5387538753875387")), "egg", "egg", 1., .5, hum=.003)
        if full: hits(D, b, "".join("." if brk(i) else c for i, c in enumerate("8...7...8..67...")), "cow", "cow", 1., .3, 2)
    for i, s in enumerate((12, 13, 14, 14.5, 15, 15.5)): D.add("snare", drum("sn" if s != 14.5 else "sn_g", .6 + .07 * i) * 10, D.t(1, s), .55 + .07 * i, 0)
    pass
    for i, (s, t_) in enumerate(((14, "tom_h"), (15, "tom_l"))): D.add("tom", drum(t_, .9, pitch=2 - 3 * i) * 10, D.t(5, s), 1., -.3 + .6 * i)
    for b, v in ((2, .9), (6, .8)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .15)
    for b, tx in BASS.items():
        for i, (st, l, m, v, fl) in enumerate(line(tx)): D.add("bass", bass_note(dict(jbass=.9, pick=.35), m, D.d(b, st, l), v, D.k("jb"), sub=1.35, bright=1.15, pop=.5 if "p" in fl else 0.), D.t(b, st) + (D.hum(.002) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    return D


def tune(D):
    for i, (b, st, l, n, up, fall) in enumerate(HOWL):
        m = nn(n); d = D.d(b, st, l); D.add("howl", howl(m, d, up, .17 if d > .6 else .11, fall, .26 if d > .6 else .12, 1., i, vib=.55 if b == 5 else .28), D.t(b, st) - .02, 1., 0.); D.note("lead", b, st, l, m, 1.); D.note("howl", b, st, l, m, 1.)
        for j, h in enumerate(COMPANY.get((b, st), "").split()): D.add("pack", howl(nn(h), d - .06, up, .20 if d > .6 else .12, fall, .24 if d > .6 else .12, 1., i + 3 + j, seed=j), D.t(b, st) + .035 * (j + 1), 1., (-.6, .6)[j])
    for b, tx in RIFF.items():
        for st, l, m, v, fl in line(tx):
            d = D.d(b, st, l); t = D.t(b, st); D.note("lead", b, st, l, m, v); D.note("riff", b, st, l, m, v)
            for bk, o, p, g in (("sax_g", 0, -.15, .8), ("tbn", 0, .3, .9 if b >= 2 else .5)) + ((("tpt", 12, -.35, 1.),) if b >= 2 else ()): D.add("riff", horn(bk, m + o, d, v, D.k(bk), .5 if bk != "sax_g" else .8, 1.5 if l > 1.4 else 0, 0, .004 if bk != "sax_g" else .03), t + abs(D.hum(.003)), g, p)
            if b == 6: D.add("riff", horn("sax", m + 12, d, v, D.k("sax"), .8, 0, 0, .03), t, .8, .1)
            D.add("gtr", play("gtr", m, d, 1., D.k("gt"), .03, tilt=False) * 7, t, .9, .45); D.add("gtr", play("gtr", m + 12, d, 1., D.k("gt"), .03, tilt=False) * 7, t + .004, .5, .45)
    for b, l_ in STABS.items():
        for st, l, c in l_: section(D, "stabs", ["tbn", "tbn", "sax_g", "tpt"], b, st, l, [nn(x) for x in c.split()], 1., .6, 2. if l > 1 else 0, "answer")
    for b, (c, sts) in enumerate(GTR):
        w = np.zeros(int(D.d(b, 0, 16) * SR) + 9600)
        for st in range(8 if b < 4 else 16):
            if (b == 4 and st >= 12) or b == 6: continue
            if c and str(st) in sts.split(): x = gtr_chord([nn(q) for q in c.split()], D.d(b, st, .9), 1., False, st, strum=.007)
            else: x = drum("chuck", .8) * 7 * (.75 if st % 4 in (0, 3) else .5)
            i = int((D.t(b, st) - D.t(b, 0) + max(D.hum(.002), 0)) * SR); w[i:i + len(x)] += x[: len(w) - i]
        D.add("wah", wah(w, D.t(b, 0), BPM, 480, 2300, 2.6, 1., .1), D.t(b, 0), 1., -.45)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, 15., UP); D.t60 = 1.0; D.echo = .75; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((0, 0, "first howl", 3), (0, 8, "the pack asks", 2), (1, 0, "second howl, higher", 3), (1, 8, "the pack replies", 2), (1, 12, "snare fill, the groove runs on", 2), (2, 0, "FULL GROOVE, the howl gets company", 3), (3, 0, "second howl", 2), (4, 0, "short howl 1", 2), (4, 6, "short howl 2, higher", 2), (4, 12, "BREAK: one hit, then the wolf alone", 3), (5, 0, "longest, highest howl", 3), (5, 8, "bass solo over the drums", 2), (6, 0, "everybody in unison, question and answer back to back", 3)): D.mark(b, st, w, k)
    return D


PARTS = [("howl", "howl"), ("riff", "riff"), ("bass", "bass")]
INTRO = dict(kick=-1., bass=-1., howl=-1., riff=-2.5, wah=-4, gtr=-3, clap=-2, hat=-1, egg=-2)
LEADS = ["howl", "riff"]
T = dict(kick=-17.8, bass=-13.6, snare=-19.8, clap=-20.4, snap=-22.5, ghosts=-29, hat=-26.5, ohat=-27, egg=-30, cow=-28, tom=-21, crash=-28, howl=-16.8, pack=-22.5, riff=-17.4, stabs=-21.4, gtr=-25.5, wah=-26)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.28, hold=.015, rel=.07, eq=[("peak", 150, .7, 5.), ("peak", 800, .9, 2.), ("peak", 2600, 1., .5)]), snare=dict(soft=-3, room=.18, punch=1), clap=dict(soft=-4, room=.3, hp=350), snap=dict(soft=-4, room=.4, hp=500), ghosts=dict(room=.15), hat=dict(hp=5000), ohat=dict(hp=3500), egg=dict(hp=3500), cow=dict(hp=350, room=.2, lp=7000), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=500, pump=.4),
          howl=dict(hp=170, plate=.18, echo=.22, eq=[("peak", 900, .8, 1.5), ("peak", 3200, 1., -2.), ("highshelf", 4500, .7, -3.)]), pack=dict(hp=250, plate=.35, pump=.2, lp=7500), riff=dict(hp=100, room=.16, plate=.05, eq=[("peak", 1500, .8, 1.5), ("highshelf", 4500, .7, -3.)]), stabs=dict(hp=110, room=.18, plate=.08), gtr=dict(hp=130, room=.06, eq=[("peak", 2600, .8, 3.)]), wah=dict(hp=200, room=.08, pump=.15))
