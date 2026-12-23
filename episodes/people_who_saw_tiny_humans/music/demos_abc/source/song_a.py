"""A - ONE CLAP TOO MANY. Psychological horror disco. 124 BPM, F sharp minor, eight bars, loops without a seam.
The tune lives inside three neighbouring semitones, D C C#, and never plays them in the order the ear wants: D falls PAST C# to C, and only then creeps back.
    D . D C . . C# .   D . D C . . C# .   |   D . D F . . C# .   C - - -        (the C that sounds wrong over F# minor is home in D minor: the chord moves, not the tune)
Whenever the band stops, the tiny ones play the same four notes at twice the speed, from another place in the room. In bars 5-6 the bass claps a rhythm at them
and tiny hands clap it back, perfectly together. Then everybody freezes, and in the silence they clap once more, all of them, as one."""
from tiny import *
BPM, SW, UP, LUFS, CEIL, LOOP = 124, .53, 0, -12.5, -2.6, True
NAME = "THE_PEOPLE_WHO_SAW_TINY_HUMANS_A"; LENGTH = 32 * 60 / BPM
A1 = "0 1.7 D5 1. | 2 .8 D5 .85 | 3 2.5 C5 1. | 6 1.7 C#5 .9 | 8 1.7 D5 .95 | 10 .8 D5 .85 | 11 2.5 C5 1. | 14 1.7 C#5 .9"
UPTO = "0 1.7 D5 1. | 2 .8 D5 .85 | 3 2.5 F5 1. | 6 1.7 "
LEAD = {0: A1, 1: UPTO + "C#5 .95 | 8 3.6 C5 1. s", 2: A1, 3: UPTO + "G#5 .95 | 8 3.6 B5 1. s", 6: A1, 7: UPTO + "G#5 1. | 8 3. A5 1."}
CELL = [nn(x) for x in "D6 D6 C6 C#6".split()]
BASS = {0: "0 1.9 F#1 1. | 2 .9 F#2 1. | 3 .9 F#1 .95 | 4 1.7 F#1 .95 | 6 .9 F#2 1. | 7 .9 E2 .9 | 8 1.9 F#1 1. | 10 .9 F#2 1. | 11 .9 F#1 .95 | 12 1.7 C2 1. | 14 .9 C#2 .95 | 15 .9 E1 .95",
        1: "0 1.9 D2 1. | 2 .9 D3 1. | 3 .9 D2 .95 | 4 1.7 D2 .95 | 6 .9 A2 .9 | 7 .9 A1 .9 | 8 1.9 D2 1. | 10 .9 A1 .9 | 11 .8 D2 1.",
        3: "0 1.9 D2 1. | 2 .9 D3 1. | 3 .9 D2 .95 | 4 1.7 D2 .95 | 6 .9 C#2 .9 | 7 .9 B1 .9 | 8 1.9 C#2 1. | 10 .9 C#3 1. | 11 .9 G#1 .95 | 12 .9 C#2 .95 | 13 .9 B1 .95 | 14 .9 G#1 .95 | 15 .9 E#1 1.".replace("E#1", "F1"),
        4: "0 1.7 F#1 1. | 2 .8 F#2 1. | 3 2.5 E2 1. | 6 1.6 C2 1.", 5: "0 1.2 F#1 1. | 2 .8 A2 1. | 3 .8 C3 1. | 8 .9 F#1 1.",
        6: "0 1.9 F#1 1. | 2 .9 F#2 1. | 3 .9 F#1 .95 | 4 1.7 F#1 .95 | 6 .9 F#2 1. | 7 .9 E2 .9 | 8 1.9 D2 1. | 10 .9 D3 1. | 11 .9 D2 .95 | 12 1.7 C2 1. | 14 .9 A1 .95 | 15 .9 C#2 .95",
        7: "0 1.9 D2 1. | 2 .9 D3 1. | 3 .9 D2 .95 | 4 1.7 D2 .95 | 6 .9 C#2 .95 | 7 .9 F1 .95 | 8 3. F#1 1."}
BASS[2] = BASS[0]
CH = {"F#m": "F#3 A3 E4 F#4", "D7": "A3 C4 D4 F#4", "Dm9": "A3 C4 E4 F4", "C#7": "B3 C#4 E#4 G#4".replace("E#4", "F4")}
PLAN = {0: [(0, "F#m")], 1: [(0, "Dm9")], 2: [(0, "F#m")], 3: [(0, "Dm9"), (6, "C#7")], 6: [(0, "F#m"), (8, "D7")], 7: [(0, "Dm9"), (6, "C#7"), (8, "F#m")]}
chord = lambda b, st: [nn(x) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()]
FULL = (2, 3, 6, 7)


def rhythm(D):
    for b in range(8):
        full = b in FULL; stop = {1: 12, 5: 8, 7: 9}.get(b, 16); on = lambda s: s < stop; cut = lambda p: "".join(c if on(i) else "." for i, c in enumerate(p.replace(" ", "")))
        kick4(D, b, [s for s in (0, 4, 8, 12) if on(s)], 1., 48, .05, .075)
        if b == 6: kick4(D, b, [14.], .7, 48)
        if full: backbeat(D, b, [s for s in (4, 12) if on(s)], "sn_rim" if b > 5 else "sn"); hits(D, b, cut("..3..2.3.32..2.4"), "sn_g", "ghosts", 1., .05)
        elif b < 2: [D.add("snap", drum("snap", .9) * 10, D.t(b, s) + abs(D.hum(.003)), 1., p) for s in (4, 12) if on(s) for p in (-.4, .4)]
        hats(D, b, cut("..9...9...9...9."), "hh_o", "ohat", .15, .15, 1. if b > 1 else .55)
        hats(D, b, cut("7364736473647364" if b > 1 else "6...6...6...6..."), "hh_c", "hat", -.25)
        if b > 1: hits(D, b, cut("4.7.4.7.4.7.4.75"), "tamb", "tamb", 1., .4)
        if full: hits(D, b, cut("..6..5.7..6..5.."), "conga_m", "conga", .8, -.35); hits(D, b, cut("......6......67."), "conga", "conga", 1., -.35)
        # strange little accents: something knocks inside the wall, always twice, never where you would put it
        for st, p in {2: ((5, .9), (13, -.9)), 3: ((9, -.8),), 6: ((5, -.9), (13, .9)), 7: ((5, .8),), 0: ((13, .9),), 1: ((5, -.9),)}.get(b, ()): [D.add("knock", drum("wood", .55 + .3 * i, pitch=3 - 2 * i) * 10, D.t(b, st + 2 * i), 1., p) for i in (0, 1)]
    for i, (st, n, q) in enumerate(((12, "tom_h", 3), (13, "tom_h", 1), (14, "tom_l", 0), (15, "tom_l", -3))): D.add("tom", drum(n, .75 + .06 * i, pitch=q) * 10, D.t(3, st), 1., (-.4, -.15, .15, .4)[i])
    for b, v in ((2, 1.), (6, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.1)
    backbeat(D, 7, (8,), "sn_rim"); D.add("crash", drum("crash", .8) * 10, D.t(5, 8), .7, .1)
    for b, tx in BASS.items():
        for i, (st, l, m, v, fl) in enumerate(line(tx)): D.add("bass", bass_note(dict(jbass=.8, pick=.5), m, D.d(b, st, l), v, D.k("jb"), sub=1.4 if m < 41 else 1.75, bright=1.15, pop=.35 if m >= nn("E2") else 0), D.t(b, st) + (D.hum(.0015) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    # the motor: a small sequencer on one note, 16ths, only while the band dances
    for b in FULL + (4, 5):
        for st in range(16):
            if b in (5, 7) and st >= 8: break
            r = (chord(b, st)[0] - 12 if b in PLAN else 42) + (12 if st % 4 == 2 else 0); D.add("seq", seq(r, D.d(b, st, .6), 420, 1500 if st % 4 == 2 else 700, .05, .3, 1. if st % 4 == 2 else .75), D.t(b, st), 1., (-.5, .5)[st % 2])
    return D


def clapping(D):
    """bars 5-6: call by the bass (and big hands), answer by tiny hands"""
    for st in (0, 2, 3, 6): [D.add("clap", drum("clap_g", .9) * 10, D.t(4, st) + abs(D.hum(.003)), .7, p) for p in (-.35, .35)]
    for st in (0, 2, 3): [D.add("clap", drum("clap_g", .9) * 10, D.t(5, st) + abs(D.hum(.003)), .7, p) for p in (-.35, .35)]
    for st in (8, 10, 11, 14): tclap(D, 4, st, 1., .75)
    for st in (4, 6, 7): tclap(D, 5, st, 1., -.8)
    backbeat(D, 5, (8,), "sn_rim")
    tclap(D, 5, 12, 1.7, 0., 5, 5, .001); D.mark(5, 12, "ONE CLAP TOO MANY: all of them, as one, in the silence", 3)


def tune(D):
    sg = lines(D, LEAD)
    for b, tx in LEAD.items():
        big = b in FULL
        for st, l, m, v, fl in line(tx):
            pub(D, "pub", b, st, l, m, v); pub(D, "pub", b, st, l, m - 12, v, .8, .2)
            D.add("clavi", key("clavi", m - 12, D.d(b, st, min(l, 1.6)), v), D.t(b, st), 1., .3)
            if big: spic(D, "vns", b, st, m, v, "vn_sp", .17, 12 if b == 6 else None); spic(D, "vns", b, st, m - 12, v, "va_sp", .17); spic(D, "low", b, st, m - 24, v, "vc_sp", .2)
            if not big: tiny(D, b, st, [m], l, .8 * v, .0, ("chime",), (1.,), "glint", None)
            if "s" in fl:                                                        # the stare: the last note does not blink, it only bends
                for bk, o, p, g in (("vn_tr", 0, -.5, .8), ("violin", 0, .2, 1.)) if big else (("violin", 0, .2, .7),): d = D.d(b, st, l); D.add("stare", play(bk, m + o, d, v, 0, .05, [(0, 0), (d * .3, 0), (d, -.45)], .08, .03, tilt=False) * 7, D.t(b, st), g, p)
    for b, st in ((1, 12), (3, 12), (7, 12)): tiny(D, b, st, CELL, 1.)
    # bar 7: now they play it together with you, an octave up, exactly in time
    for st, l, m, v, fl in line(A1): tiny(D, 6, st, [m + 12], min(l, 1.5), .75 * v, (-.7, .7)[int(st >= 8)], log=None)
    return D


def answers(D):
    for b in FULL:                                                              # the chords knock in the holes of the tune
        for st, l, v in ((4, 1.2, .95), (7, .8, .8), (12, 1.2, .95), (15, .7, .85))[:4 if b == 2 else 3] if b in (2, 6) else ((1, .7, .7), (4, 1.6, 1.), (7, .8, .9)):
            ms = chord(b, st); D.add("comp", gtr_chord(ms[:3], D.d(b, st, l), v, False, st, strum=.006), D.t(b, st) + D.hum(.002), 1., .5)
            for m in ms: D.add("comp", key("clavi", m, D.d(b, st, l), v) * .45, D.t(b, st), 1., -.45)
        for st in range(16):
            if st % 4 in (1, 2, 3) and not (b == 7 and st >= 8): D.add("comp", drum("chuck", .8) * 7, D.t(b, st) + D.hum(.002), .5, .5)
    for b, st, l, ms in ((2, 8, 3.4, "F#2 E3"), (3, 8, 3.6, "C#3 G#3"), (6, 0, 7.4, "F#2 E3"), (6, 8, 5.4, "D3 A3"), (7, 0, 5.4, "D3 F3"), (7, 6, 1.8, "C#3 F3"), (7, 8, 3., "F#2 C#3 F#3")): section(D, "bones", ["tbn_s" if l > 2 else "tbn"], b, st, l, [nn(x) for x in ms.split()], .95, .5, 2. if b == 7 and st == 8 else 0, "bones", .5)
    # bars 5-6: a semitone at a time something climbs the curtain; the next step up is the first note of the tune
    for b, st, l, m in ((4, 0, 7.8, "B4"), (4, 8, 7.8, "C5"), (5, 0, 7.6, "C#5")): strings(D, "creep", b, st, l, [nn(m), nn(m) + 12], .8, ("vn_tr",), .04, .08, .06); D.note("creep", b, st, l, nn(m), .8)
    for b, st, l, m in ((4, 0, 7, "F#1"), (5, 0, 7, "F#1"), (5, 8, 1.2, "F#1")): pub(D, "giant", b, st, l, nn(m), 1., 1., .2, 5); pub(D, "giant", b, st, l, nn(m) + 18, .8, .6, .2, 5)          # a giant piano: root and the tritone above it; the last one is cut dead
    x = sum(key("kpno", nn(q), 1.6, 1.) for q in "F#3 C4 D4 F4 C5".split()); y = verb(x[:int(1.6 * SR)], 1.4, .0, .9, 9)
    D.add("rev", rev(y, .85, .3), D.t(2) - .86); D.add("rev", rev(y, .30, .12), D.t(6) - .305, 1.15)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": clapping(D); tune(D); answers(D)
    for b, st, w, k in ((0, 0, "the tune: three neighbouring semitones", 2), (1, 8, "the wrong note is held: it stares", 2), (1, 12, "STOP: the tiny ones play it, twice as fast", 3), (2, 0, "FULL GROOVE", 3), (3, 8, "stare, higher", 2), (3, 12, "the tiny ones again, somewhere else", 2), (4, 0, "clapping game: the bass claps", 3), (4, 8, "tiny hands answer, perfectly together", 3), (5, 0, "call, shorter", 2), (5, 4, "answer, shorter", 2), (5, 8, "EVERYBODY FREEZES", 3), (6, 0, "all together, they play it with you now", 3), (7, 8, "FINAL HIT", 3), (7, 12, "the tiny ones have the last word; loops", 2)): D.mark(b, st, w, k)
    return D


TONE = house(-4.2, 2.2)
PARTS = [("lead", "pub"), ("bass", "bass")]
INTRO = dict(kick=-1., bass=-1., pub=-.5, clavi=-2, ohat=-1, hat=-1, stare=-2)
LEADS = ["pub", "clavi", "vns", "stare", "tiny"]
T = dict(kick=-15.4, bass=-11.9, snare=-17.4, clap=-17.4, snap=-20.5, ghosts=-26, hat=-24.5, ohat=-20.8, tamb=-26, conga=-24, knock=-24, tom=-19, crash=-25, seq=-23, pub=-17.7, clavi=-22, vns=-20.2, low=-22.4, stare=-22.4, glint=-27, tiny=-18.6, tclap=-18.6, comp=-20.8, bones=-22, creep=-24, giant=-20, rev=-24)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.2, hold=.015, rel=.06, eq=[("peak", 900, .9, 2.5), ("peak", 2200, 1., 1.5)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.35, hp=350), snap=dict(soft=-4, room=.4, hp=500), ghosts=dict(room=.15), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3500, lp=10500, soft=-6, pump=.35), tamb=dict(hp=3500), conga=dict(hp=120, room=.15), knock=dict(hp=350, room=.35), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=500, pump=.4), seq=dict(hp=140, pump=.5, room=.06),
          pub=dict(hp=170, room=.14, plate=.12, echo=.08, soft=-5, eq=[("peak", 2600, .8, 2.), ("highshelf", 6000, .7, -2.)]), clavi=dict(hp=180, room=.08, eq=[("peak", 1800, .9, 1.5), ("highshelf", 5000, .7, -4.)]), vns=dict(hp=260, room=.12, plate=.14, pump=.12, eq=[("peak", 2800, 1., -1.5)]), low=dict(hp=100, room=.1), stare=dict(hp=250, plate=.25, eq=[("peak", 3000, 1., -3.)]), glint=dict(hp=400, plate=.3), tiny=dict(hp=450, soft=-6, room=.05, lp=9000), tclap=dict(hp=700, soft=-5, room=.06, lp=9500), comp=dict(hp=230, room=.1, pump=.2, eq=[("peak", 2400, .8, 2.5)]), bones=dict(hp=80, room=.15, pump=.2, eq=[("peak", 1500, .9, 2.)]), creep=dict(hp=400, plate=.3, lp=8000), giant=dict(hp=45, room=.2, plate=.2), rev=dict(hp=250))
