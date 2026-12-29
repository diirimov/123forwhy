"""V1 - VAMPIRE'S DANCE. 134 BPM, G minor. A ballroom on a dance floor.
HOOK  D . D C# D . Bb . | G . A Bb A . F# .   the bow (a tapped note and its mordent), the fall through the chord, the turn that will not close
      G . G F# G . Bb . | Eb - - D [harpsichord runs up]          the same bow a fifth lower, then a leap to the sixth
FLOOR kick and bass take turns; the bass skips (long, short) and jumps an octave behind the beat.  Fingerprint: A flat (the Neapolitan) in bar 6."""
from studio import *
def song():
    D = Song("PROTOPORPHYRIA_V1_VAMPIRES_DANCE", 134, 2, 12, .53)
    A = {0: "0 1.6 D6 1 | 2 1 D6 .8 | 3 1 C#6 .85 | 4 1.6 D6 1 | 6 1.6 Bb5 .9 | 8 1.6 G5 1 | 10 1 A5 .85 | 11 1 Bb5 .9 | 12 1.6 A5 .95 | 14 1.6 F#5 .95",
         1: "0 1.6 G5 1 | 2 1 G5 .8 | 3 1 F#5 .85 | 4 1.6 G5 1 | 6 1.6 Bb5 .95 | 8 2.8 Eb6 1.05 | 11 1.4 D6 .95",
         2: "0 1.6 C6 1 | 2 1 C6 .8 | 3 1 B5 .85 | 4 1.6 C6 1 | 6 1.6 G5 .9 | 8 1.6 Eb5 1 | 10 1 F5 .85 | 11 1 G5 .9 | 12 1.6 F#5 .95 | 14 1.6 A5 .95",
         3: "0 1.6 Bb5 1 | 2 1 Bb5 .8 | 3 1 A5 .85 | 4 1.6 Bb5 1 | 6 1.6 F#5 .95 | 8 2.9 G5 1.05",
         4: "0 1.6 D6 1 | 2 1 D6 .8 | 3 1 C#6 .85 | 4 1.6 D6 1 | 6 1 Eb6 .9 | 7 1 D6 .85 | 8 1.6 Bb5 1 | 10 1 C6 .85 | 11 1 D6 .9 | 12 1.6 C6 .95 | 14 1.6 A5 .95",
         5: "0 1.6 Bb5 1 | 2 1 Bb5 .8 | 3 1 A5 .85 | 4 1.6 Bb5 1 | 6 1.6 D6 .95 | 8 2.8 G6 1.05 | 11 1 F6 .9 | 12 1 Eb6 .9 | 13 1 D6 .85 | 14 1.6 C6 .95",
         6: "0 1.6 Eb6 1 | 2 1 Eb6 .8 | 3 1 D6 .85 | 4 1.6 Eb6 1 | 6 1.6 C6 .9 | 8 1.6 Ab5 1.05 | 10 1 Bb5 .85 | 11 1 C6 .9 | 12 1.6 Bb5 .95 | 14 1.6 Ab5 .95",
         7: "0 1.6 F#5 1 | 2 1 A5 .85 | 3 1 C6 .85 | 4 1.6 Eb6 1 | 6 1.6 D6 .95 | 8 2.9 D6 1.05",
         8: "0 1.6 G6 1 | 2 1 F6 .85 | 3 1 Eb6 .85 | 4 1.6 D6 1 | 6 1.6 Eb6 .9 | 8 1 C6 .95 | 9 1 D6 .85 | 10 1.6 Eb6 .95 | 12 1 C6 .9 | 13 1 Bb5 .85 | 14 1.6 A5 .95",
         9: "0 1.6 F6 1 | 2 1 Eb6 .85 | 3 1 D6 .85 | 4 1.6 C6 1 | 6 1.6 D6 .9 | 8 1 Bb5 .95 | 9 1 C6 .85 | 10 1.6 D6 .95 | 12 1 Bb5 .9 | 13 1 A5 .85 | 14 1.6 G5 .95",
         10: "0 1.6 Eb6 1 | 2 1 D6 .85 | 3 1 C6 .85 | 4 1.6 Bb5 1 | 6 1.6 C6 .9 | 8 1 A5 .95 | 9 1 Bb5 .85 | 10 1.6 C6 .95 | 12 1 A5 .9 | 13 1 G5 .85 | 14 1.6 F#5 .95",
         11: "0 1.6 G5 1 | 2 1 A5 .85 | 3 1 Bb5 .85 | 4 1.6 C#6 1 | 6 1.6 D6 .95 | 8 2.9 F#6 1.05"}
    RUN = {1: "13 1 G5 .75 | 14 1 A5 .85 | 15 1 Bb5 .95", 3: "11 1 D5 .7 | 12 1 F#5 .8 | 13 1 A5 .85 | 14 1 C6 .92 | 15 1 Eb6 1", 7: "11 1 C6 .75 | 12 1 A5 .85 | 13 1 F#5 .85 | 14 1 A5 .92 | 15 1 C6 1", 11: "11 1 A5 .75 | 12 1 C6 .85 | 13 1 Eb6 .9 | 14 1 F#6 .95 | 15 1 A6 .95"}
    CH = dict(Gm=("G1", "G3 Bb3 D4", "G4 Bb4 D5"), D=("D2", "F#3 A3 D4", "F#4 A4 D5"), Eb=("Eb2", "G3 Bb3 Eb4", "G4 Bb4 Eb5"), Cm=("C2", "G3 C4 Eb4", "G4 C5 Eb5"), Ab=("Ab1", "Ab3 C4 Eb4", "Ab4 C5 Eb5"), Bb=("Bb1", "F3 Bb3 D4", "F4 Bb4 D5"), F=("F1", "A3 C4 F4", "F4 A4 C5"), A7=("A1", "G3 A3 C#4", "G4 A4 C#5"))
    PL = {-2: [(0, "Gm"), (12, "D")], -1: [(0, "Gm"), (8, "Eb"), (12, "D")], 0: [(0, "Gm"), (12, "D")], 1: [(0, "Gm"), (8, "Eb")], 2: [(0, "Cm"), (12, "D")], 3: [(0, "D"), (8, "Gm")], 4: [(0, "Gm"), (8, "Eb"), (12, "D")], 5: [(0, "Bb"), (8, "Eb")], 6: [(0, "Cm"), (8, "Ab")], 7: [(0, "D")], 8: [(0, "Cm"), (8, "F")], 9: [(0, "Bb"), (8, "Eb")], 10: [(0, "Cm"), (8, "D")], 11: [(0, "A7"), (8, "D")]}
    at = lambda b, s: CH[[c for q, c in PL[b] if q <= s][-1]]; notes = lambda x: [nn(q) for q in x.split()]
    # under the narrator: the whole hook, already recognisable, on harpsichord; plucked strings tiptoe; the organ opens the hall
    INTRO = {-2: A[0], -1: A[1].split(" | 11 ")[0]}
    for b, tx in INTRO.items():
        for t, d, m, v, q, i in D.line(b, tx, "hook (harpsichord)"): D.add("i_harpsi", harpsi(m - 12, d, v, i, ring=.42, four=.65), t); D.add("i_pizz", short([m], v, i, "pz"), t, .55)
    for b in (-2, -1):
        for s in (2, 6, 10) + ((14,) if b == -2 else ()): D.add("i_pah", short(notes(at(b, s)[1]), .9, b + s, "sp"), D.t(b, s))
        for s in (0, 4, 8, 12) if b == -2 else (0, 4, 8): D.add("i_low", gallop([nn(at(b, s)[0]) + 12, nn(at(b, s)[0]) + 19], 1., s), D.t(b, s) - .005); D.add("i_drum", st(S.drum("frame", .8, pitch=-2)), D.t(b, s), .8 if s % 8 else 1.)
        for s in range(0, 16 if b == -2 else 12, 2): D.add("i_tamb", st(S.drum("tamb2", .6), .4), D.t(b, s), .9 if s % 4 else .5)
    D.add("i_organ", organ(notes("G2 D3 G3"), D.d(-2, 0, 11.5), 1.), D.t(-2)); D.add("i_organ", organ(notes("Eb3 G3 Bb3"), D.d(-1, 8, 3.5), 1.), D.t(-1, 8), 1.1)
    for i, x in enumerate("D5 F#5 A5 C6 Eb6".split()): D.add("i_run", harpsi(nn(x) - 12, .1, .6 + .1 * i, i, ring=.22, four=.65), D.t(-1, 12 + .7 * i))
    for s, v in ((13, .5), (14, .7), (14.7, .9)): D.add("i_drum", st(hp(S.drum("rope", v), 160)), D.t(-1, s), v)
    D.mark(-2, 0, "the hook on the harpsichord, under the narrator"); D.mark(-1, 12, "harpsichord runs up"); D.mark(0, 0, "DROP: violins, kick, bass")
    # the floor
    BP = {0: "2 1.7 0 1 | 5 .8 12 .8 | 6 1.5 0 1 | 10 1.7 0 1 | 11 .8 12 .8 | 14 .9 7 .9 | 15 .8 12 .85", 1: "2 1.7 0 1 | 3 .8 12 .8 | 6 1.5 0 1 | 7 .8 12 .8 | 10 1.7 0 1 | 13 .8 12 .8 | 14 .9 0 .9 | 15 .8 7 .85"}
    for b in range(D.nb):
        for s in (0, 4, 8, 12):
            D.kicks.append(D.t(b, s)); D.add("kick", kick(49.), D.t(b, s))
        for i, z in enumerate(BP[b % 2].split(" | ")):
            q, l, iv, v = map(float, z.split()); r = nn(at(b, q)[0]); m = r + int(iv); m = m - 12 if m > 51 else m
            if b % 4 == 3 and q >= 14: m = nn("D2") if q == 14 else nn("F#2")
            t, d = D.t(b, q), D.d(b, q, l); D.add("bass", bass_round(m, d * .96, v), t); D.add("finger", finger(m if m >= 40 else m + 12, d, v, i), t - .003); D.notes.append(dict(part="bass", bar=b, step=q, t=round(t, 4), dur=round(d, 4), midi=m, vel=v))
        for s in (4, 12): D.add("clap", clap(b * 2 + s // 12), D.t(b, s))
        if b % 2: D.add("clap", clap(7), D.t(b, 15), .35)
        for s in range(16):
            D.add("hats", st(hp(S.drum("hh_c", (.8, .4, .6, .5)[s % 4]), 5000), -.3), D.t(b, s), (.5, .28, .0, .36)[s % 4])
            if s % 4 == 2: D.add("hats", st(hp(S.drum("hh_o", .8, length=.16), 3500), .2), D.t(b, s))
            D.add("tamb", st(S.drum("tamb2", .7), .5), D.t(b, s), (.35, .3, .9, .4)[s % 4])
        for s, g in ((3, .8), (6, .55), (11, .9)) + (((14, .6), (15, .8)) if b % 2 else ()): D.add("cajon", st(S.drum("caj_h", .7, pitch=1), .25), D.t(b, s), g)
        for s, g in ((7, .6), (10, .4)): D.add("cajon", st(hp(S.drum("rope", .45), 300), -.2), D.t(b, s), g)
        if b % 4 == 3:
            for s, g in ((13, .5), (14, .7), (15, .9)): D.add("cajon", st(hp(S.drum("rope", .5 + .4 * g), 180), .1), D.t(b, s), g)
    for b, g in ((0, 1.), (4, .6)): D.add("hit", st(S.drum("gran", .95, idx=5)), D.t(b), g); D.add("hit", st(S.drum("timp", .98, length=.45, pitch=-2)), D.t(b), g); D.add("hit", st(hp(S.drum("piatti", .99), 500), -.1), D.t(b), .45 * g)
    # the ballroom
    for b in range(D.nb):
        for t, d, m, v, q, i in D.line(b, A[b], "hook (violins)"):
            D.add("violins", violins(m, d, v, b * 3 + i, leg=.74 if d < .25 else .88, bite=.30, sec=0), t - .010); D.add("harpsi", harpsi(m - 12, d * .8, v, i, ring=.34, four=.65), t)
            if b >= 4 and m <= 79: D.add("violins", violins(m + 12, d * .6, v * .16, i + 1, solo=.6, bite=.3, sec=0), t - .010)
        for t, d, m, v, q, i in D.line(b, RUN.get(b, ""), "answer (harpsichord)"): D.add("answer", harpsi(m - 12, d, v, i, ring=.34, four=.65), t); D.add("answer", gallop([m - 12, m - 24], v, i), t - .006, .7)
        for s in (2, 6, 10, 14):
            if not (b in RUN and s == 14): D.add("pah", short(notes(at(b, s)[2]), 1. if s % 8 == 2 else .85, b + s, "pz"), D.t(b, s))
        for s in (0, 3, 6, 8, 11, 14): D.add("gallop", gallop([nn(at(b, s)[1].split()[0]), nn(at(b, s)[1].split()[2])], 1. if s in (0, 8) else .8, b + s), D.t(b, s) - .006)
        if b % 2 or b >= 4:                                                                            # the organ breathes in chords, short, on the last off-beats
            for s, l in ((10, 1.2), (13, 1.2)) if b % 2 else ((6, 1.2),): D.add("organ", organ(notes(at(b, s)[2]), D.d(b, s, l), 1., True, rel=.05), D.t(b, s))
    LV = dict(kick=-14., bass=-14.6, finger=-24.5, clap=-20.5, hats=-27., tamb=-32., cajon=-27.5, hit=-24, violins=-13., harpsi=-18., answer=-19., pah=-24., gallop=-24.5, organ=-25.5,
              i_harpsi=-18.6, i_pizz=-23.5, i_pah=-25., i_low=-25., i_drum=-25., i_tamb=-33., i_organ=-25.5, i_run=-24.)
    FX = dict(kick=dict(mono=1), bass=dict(mono=1, dip=(.85, .02, .06)), finger=dict(mono=1, hp=90, lp=1100, dip=(.85, .02, .06)), clap=dict(room=.9), hats=dict(hp=4500, lp=13000), tamb=dict(hp=3500, lp=12500), cajon=dict(hp=250, room=.8), hit=dict(hp=40, room=.4),
              violins=dict(hp=250, degrit=8, eq=[("peak", 3000, .9, -2.), ("highshelf", 7000, .7, -4.)], room=.4, hall=.9), harpsi=dict(hp=170, eq=[("peak", 3200, .9, -2.), ("highshelf", 7500, .7, -3.)], hall=.6), answer=dict(hp=170, eq=[("highshelf", 7500, .7, -3.)], hall=1., room=.4), pah=dict(hp=400, hall=.6), gallop=dict(hp=130, room=.5), organ=dict(hp=220, lp=5000, hall=1.2, dip=(.4, .03, .1)),
              i_harpsi=dict(hp=130, eq=[("highshelf", 7000, .7, -2.)], hall=1.1), i_pizz=dict(hp=150, hall=1.), i_pah=dict(hp=250, hall=.8), i_low=dict(hp=110, room=.6), i_drum=dict(hp=70, room=.7), i_tamb=dict(hp=3000, lp=12000), i_organ=dict(hp=110, lp=4500, hall=1.), i_run=dict(hp=350, hall=1.))
    STEMS = dict(kick="kick", bass="bass finger", percussion="clap hats tamb cajon hit fx_room", violins="violins", harpsichord="harpsi answer", organ="organ", strings="pah gallop", hall="fx_hall", opening="i_harpsi i_pizz i_pah i_low i_drum i_tamb i_organ i_run")
    return D, LV, FX, STEMS, {}
