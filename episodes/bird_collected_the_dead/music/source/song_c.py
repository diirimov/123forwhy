"""C - THE FEAST OF FEATHERS. A saltarello in a cathedral. 37 bars = exactly 67 s (132.5 BPM), 12/8: every beat has three parts, like the leaping dances of the 14th century; the club calls it a shuffle. A minor, with one chord that should not be there (B flat major).

THE TUNE (church organ). Three even notes laid across two beats, then two heavy steps:   A  C  B | G# . . A . .     (2 + 2 + 2 + 3 + 3 triplet eighths).
The even notes pull against the drum, the heavy ones land on it: it swirls and stamps. Fourth bar: B flat, G, G sharp, A  -  it crawls home by the smallest steps there are.
THE CHOIR. Real singers: first they only answer the tune in the holes ('ah - ah'), and in the second half they take the tune itself.
THE FLOOR. Shuffle bass (long - short), stamps and claps, frame drums in three; no disco hat here. Where the tune goes in twos, the bass goes with it."""
from bird import *
NAME, SW, LENGTH, NB, LUFS, CEIL, GRID = "BIRD_C_THE_FEAST_OF_FEATHERS", .5, 25., 13, -12.2, -2.4, 12
BPM = bars(37)
KEY = "A minor (with B flat major and G sharp)"
A_ = ["0 1.9 A4 1. | 2 1.9 C5 .95 | 4 1.9 B4 .95 | 6 2.8 G#4 1. | 9 2.8 A4 1.", "0 1.8 A4 1. | 2 1.8 C5 .95 | 4 1.8 D5 .95 | 6 5. B4 1.",
      "0 1.8 C5 1. | 2 1.8 E5 .95 | 4 1.8 D5 .95 | 6 2.7 C5 1. | 9 2.7 A4 1.", "0 1.8 Bb4 1. | 2 1.8 G4 .95 | 4 1.8 G#4 .95 | 6 5. A4 1.",
      "0 1.9 A4 1. | 2 1.9 C5 .95 | 4 1.9 B4 .95 | 6 2.8 G#4 1. | 9 2.8 A4 1.", "0 1.9 B4 1. | 2 1.9 D5 .95 | 4 1.9 C5 .95 | 6 2.8 A4 .95 | 9 2.8 B4 1.",
      "0 1.8 C5 1. | 2 1.8 E5 .95 | 4 1.8 F5 1. | 6 2.7 E5 1. | 9 2.7 C5 1.", "0 1.8 Bb4 1. | 2 1.8 G4 .95 | 4 1.8 G#4 .95 | 6 5. A4 1."]
A = [tri(x) for x in A_]
CH = {"Am": ("A1", "A2 E3 A3", "A4 C5 E5"), "E": ("E1", "E3 B3 E4", "G#4 B4 E5"), "F": ("F1", "F3 C4 F4", "A4 C5 F5"), "C": ("C2", "C3 G3 C4", "G4 C5 E5"), "Bb": ("Bb1", "Bb2 F3 Bb3", "F4 Bb4 D5"), "G": ("G1", "G2 D3 G3", "G4 B4 D5"), "Dm": ("D2", "D3 A3 D4", "A4 D5 F5")}
AC = [[(0, "Am"), (8, "E"), (12, "Am")], [(0, "Am"), (8, "E")], [(0, "C"), (8, "F")], [(0, "Bb"), (4, "E"), (8, "Am")], [(0, "Am"), (8, "E"), (12, "Am")], [(0, "G")], [(0, "F"), (8, "C")], [(0, "Bb"), (4, "E"), (8, "Am")]]
PLAN = {0: AC[0], 1: AC[1], 2: [(0, "C"), (8, "Bb"), (12, "E")], 11: AC[0], 12: [(0, "Bb"), (8, "E")], 13: AC[0]}
for i in range(8): PLAN[3 + i] = AC[i]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st + 1e-6][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: nn(CH[at(b, st)][0])
BED, ONE, TWO, TALK = range(0, 3), range(3, 7), range(7, 11), range(11, 13)
q3 = lambda D, b, t: D.t(b, T3(t))


def rhythm(D):
    for b in range(NB):
        bed = b in BED; cut = lambda p: p if b != 2 else "".join(p.split())[:6]      # third bar: from the third beat on there is no drum at all
        thump(D, b, (0, 4, 8, 12) if b != 2 else (0, 4), 1., f1=55, f0=240, hold=.052, dec=.092, length=.34, g=2.0, click=.42, real=.35)
        smack(D, b, (4, 12) if b != 2 else (4,), 1., .85, .8 if bed else 1., crowd=.6, synth=.7)
        for t, v in ((3, 1.), (9, 1.)) if b != 2 else ((3, 1.),): [D.add("hands", S.drum("clap_g", .95) * 10, q3(D, b, t) + abs(D.hum(.004)), .8 * v, q) for q in (-.7, -.2, .3, .75)]; D.add("stomp", S.drum("stomp2", .95) * 10, q3(D, b, t - 3), 1., -.1)
        trip(D, b, cut("7.5 7.5 7.5 7.5" if bed else "746 746 746 746"), "hh_c", "hat", 1., -.25, length=.05)
        trip(D, b, cut("9.. ..6 7.5 ..." if b % 2 == 0 else "9.. ..6 7.5 .57"), "frame", "frame", 1., -.2)                                        # the drum of the leaping dance
        trip(D, b, cut("..5 .5. ..5 .55"), "frame_sm", "frame", .8, .35)
        if not bed: trip(D, b, "..8 ..8 ..8 ..8", "tamb2", "tamb", 1., .45); trip(D, b, "7.4 ..6 7.5 ..6" if b % 2 else "7.4 ..6 7.5 .64", "dar_t", "dar", 1., .3); trip(D, b, "8.. ..5 8.. ...", "dar_d", "dar", 1., .15)
        trip(D, b, cut("..5 ..4 ..5 .45"), "rope", "ghosts", 1., .12)
        if b in TALK: trip(D, b, "8.6 .7. 8.6 7.8", "tom_l", "tom", 1., -.2); trip(D, b, ".5. 6.6 .5. .7.", "tom_h", "tom", .9, .3)
    for b, l, n, k in ((10, 4, 6, .8),): roll(D, "roll", "rope", b, 16 - l, l, n, .3, .98, .1, 0., k)
    for b, t, n, v, q, p in ((2, 11, "tom_l", 1., -2, -.3), (6, 9, "tom_h", .85, 0, .2), (6, 11, "tom_l", 1., 0, -.2), (10, 8, "tom_h", .85, 2, .2), (10, 9, "tom_h", .9, 0, .1), (10, 11, "tom_l", 1., -1, -.2)): D.add("tom", S.drum(n, v, pitch=q) * 10, q3(D, b, t), 1., p)
    for b, v in ((3, 1.), (7, .8), (11, .7)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    D.add("boom", impact(3, 55.) * .45, D.t(3), .8)
    # the shuffle: long - short, long - short; the short note is the one that lifts the foot
    P1 = "0 1.5 r .85 | 2 .85 r 1. | 3 1.5 r .9 | 5 .85 f .95 | 6 1.5 r .85 | 8 .85 r 1. | 9 1.5 f .9 | 11 .85 l 1."
    P2 = "0 1.6 r 1. | 2 1.6 r .9 | 4 1.6 r .95 | 6 1.5 r 1. | 8 .85 r .95 | 9 1.5 r 1. | 11 .85 l 1."                          # with the tune: two, two, two, three, three
    P0 = "0 1.5 r .85 | 2 .85 r 1. | 3 1.5 r .9 | 5 .85 f .95 | 6 2.7 r 1. | 9 2.4 r 1."
    PT = "0 2.6 r 1. | 3 1.5 r .9 | 5 .85 f 1. | 6 2.6 r 1. | 9 .85 f .95 | 10 .85 r .95 | 11 .85 l 1."
    L = []
    for b in range(NB):
        for q in (P0 if b == 2 else PT if b in TALK else P2 if b in (3, 5, 7, 8, 9) else P1).split("|"):
            f = q.split(); t, l, v = float(f[0]), float(f[1]), float(f[3]); st = T3(t); r = root(b, st); nx = root(b + 1, 0) if b + 1 in PLAN else r
            m = dict(r=r if (b, t) != (2, 9) else nn("E1"), f=r + 7 if r < 36 else r - 5, l=nx + (2 if nx <= r else -1) if nx != r else r - 2)[f[2]]
            if f[2] == "l": m = {("Am", "Am"): nn("G1"), ("E", "C"): nn("B1"), ("F", "Bb"): nn("A1"), ("Am", "Bb"): nn("C2"), ("G", "F"): nn("G1"), ("C", "Bb"): nn("C2"), ("E", "Am"): nn("G#1")}.get((at(b, 15.9), at(b + 1, 0) if b + 1 in PLAN else "Am"), m)
            L.append((D.t(b, st) + (D.hum(.0012) if t % 3 else 0), D.d(b, st, T3(l)) * .93, m, None, v)); D.note("bass", b, st, T3(l), m, v)
    subline(D, L, bal=.6, g=1.7, dec=.9, punch_=8, harm=.30); play_bass(D, L, pumpbass, "synb", fc=280., env=1700., dec=.11, res=.25, g=2.0); play_bass(D, [(t, d, m + 12, to, v) for t, d, m, to, v in L], pumpbass, "synh", fc=450., env=2600., dec=.08, g=1.6)
    for t, d, m, to, v in L: D.add("tagel", tagel(m + 12, min(d, .25), v, D.k("tg"), nail=.7), t - .003, 1.)
    return D


REG = (("renf", 0, .8, -.3), ("organ", 0, 1., .35), ("organ", -12, .5, 0.), ("ren8", -12, .6, .1))


def tune(D):
    L = lines(D, {3 + i: A[i] for i in range(8)} | {11: A[0], 12: tri("0 1.8 Bb4 1. | 2 1.8 D5 .95 | 4 1.8 F5 1. | 6 2.7 E5 1. | 9 2.7 G#4 1.")}, "lead"); two = inbars(D, TWO)
    for t, d, m, v, fl in L:
        k = D.k("o"); D.add("organ", org(m, d * .95, v, k, REG + ((("organ", 12, .18, -.1),) if two(t) else ()), chiff=.6), t - .006); D.add("stab", hpsi(m - 12, d * .8, v, four=.6), t, 1.); D.add("low", chug([m - 12, m - 24] if m - 24 >= 38 else [m - 12], d * .8, v, k), t - .008, 1.)
        D.add("stack", scu.rave(m, d * .8, v, fc=700., env=3600., dec=.11, det=.11, res=.14), t, 1.); D.add("stack", scu.rave(m - 12, d * .8, v, fc=500., env=2600., dec=.10, det=.09, res=.12, oct_=.2), t, .8)       # the same tune on detuned saws: the organ of the club under the organ of the church
        if two(t): D.add("vns", vsec(m, d * .85, v, k, body=.5, solo=.5), t - .010, 1.)
    I = lines(D, {0: A[0], 1: A[1], 2: tri("0 1.8 C5 1. | 2 1.8 E5 .95 | 4 1.8 D5 .95 | 6 2.7 D5 1. | 9 2.7 E5 1.")}, "lead")
    for t, d, m, v, fl in I: k = D.k("o"); D.add("open", hpsi(m - 12, d * .85, v, four=.5), t, .8); D.add("open", pizz(m, max(d, .3), v, k, low=.7, solo=.4), t - .002, 1.)
    for t, d, m, v, fl in I[-2:]: D.add("organ", org(m, d * .9, v, D.k("o"), REG, chiff=.6), t - .006, .9)
    # the choir: it answers in the holes
    ANS = {4: (("E", (8, 10)),), 6: (("Am", (8, 10)),), 10: (("Am", (8, 10)),)}
    VO = {"Am": (45, 52, 57, 60, 64), "E": (52, 56, 59, 64, 68), "F": (53, 57, 60, 65, 69), "C": (48, 55, 60, 64, 67), "Bb": (46, 53, 58, 62, 65), "G": (43 + 12, 59, 62, 67), "Dm": (50, 57, 62, 65, 69)}
    VH = {"Am": (57, 60, 64, 69), "E": (56, 59, 64, 68)}
    for b, Q in ANS.items():
        for c, ts in Q:
            for i, t in enumerate(ts): d = D.d(b, T3(t), T3(1.8)); D.add("choir", choir(VH[c], d, 1., "ah", rel=.10, start=.0, att=.006, idx=D.k("ch")), q3(D, b, t) - .045, 1.); D.note("choir", b, T3(t), T3(1.8), VH[c][-1], 1.)
    for t, d, m, v, fl in L:                                                  # and then it sings the tune: men below, women above
        if two(t): D.add("wallch", choir([m - 12, m], d * .98, v, "ah", rel=.10, start=.0, att=.006, idx=D.k("wc")), t - .045, 1.)


def band_(D):
    for b in range(3, NB):                                                    # a wall of saws that breathes with the kick
        P = PLAN[b]
        for i, (st, c) in enumerate(P): e = P[i + 1][0] if i + 1 < len(P) else 16; D.add("wall", wall([m + 12 for m in low(b, st)[:2]] + [low(b, st)[0]], D.d(b, st, e - st) * .97, 1., fc=1500., env=1600.), D.t(b, st), 1.)
    for b in range(3, NB):
        for t, v in ((2, .95), (5, .85), (8, .95), (11, .9)):                 # organ and low strings lift the off-beat
            st = T3(t); t_ = D.t(b, st); on = [q["midi"] for q in D.log["lead"] if q["t"] - .02 <= t_ < q["t"] + q["dur"]]; c = [m for m in high(b, st) if not any((m - q) % 12 in (1, 11) for q in on)] or high(b, st)[:1]
            for j, m in enumerate(c): D.add("chop", org(m - 12 if m > 72 else m, D.d(b, st, 1.1), v, j, (("ren8", 0, 1., (-.5, .5, 0.)[j % 3]), ("ren4", 0, .4, (.4, -.4, 0.)[j % 3]))), t_ - .004, .8)
        for t, v in ((0, 1.), (2, .75), (3, .9), (5, .75), (6, 1.), (8, .75), (9, .9), (11, .8)): D.add("chug", chug(low(b, T3(t))[:2], D.beat / 3 * .7, v, D.k("cg")), q3(D, b, t) - .008)
    for b in (0, 3, 7, 11): D.add("bell", toll(nn("A4") if b else nn("A4"), 1., 1.4, b), D.t(b), 1.); D.note("bell", b, 0, 4, nn("A4"), 1.)


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.7; D.echo = 2 / 3; rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "kick, shuffle bass, the tune on harpsichord and plucked strings, one bell (the narrator speaks)", 3), (2, 8, "no drum: two bare organ chords", 3), (3, 0, "DROP: church organ, saltarello; the bass goes in twos with the tune", 3), (4, 32 / 3, "the choir answers", 3), (6, 32 / 3, "the choir answers", 3), (7, 0, "the choir takes the tune", 3), (11, 0, "drums, organ and choir trade blows", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-.8, 1.4, -1.8)
PARTS = [("lead", "organ"), ("bass", "sub")]
LEADS, TUNES = ["organ", "stack", "stab", "open", "vns", "low", "wallch"], ["lead"]
INTRO, IBARS = dict(kick=-.4, sub=-.4, synb=-1., synh=-3., clap=-1.), 3
CHECK = [(0, 3, "voice bed"), (3, 7, "drop"), (7, 11, "choir sings"), (11, 13, "talk")]
T = dict(kick=-9.6, sub=-8.6, synb=-15.6, synh=-19.5, tagel=-25, stomp=-22.5, hands=-21.5, snare=-20.5, clap=-20.8, hat=-26.5, frame=-22., dar=-24., ghosts=-26.5, tamb=-26.5, tom=-20.5, roll=-23, crash=-26, boom=-22.5, 
         organ=-18.6, stack=-17.5, wall=-21.0, stab=-22.5, low=-21.5, vns=-20., open=-17.6, choir=-18.5, wallch=-18.5, chop=-24, chug=-24.5, bell=-24)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.78, hold=.03, rel=.07), synb=dict(hp=90, mono=1, pump=.55, hold=.02, rel=.07), synh=dict(hp=250, lp=6500, wide=.6, pump=.45), tagel=dict(hp=130, mono=1, pump=.2), stomp=dict(hp=45, soft=-3, room=.2), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=350), hands=dict(ms=1.5, soft=-4, room=.3, hp=350), dar=dict(hp=90, soft=-3, room=.16), hat=dict(hp=5000, lp=13000, soft=-5), frame=dict(hp=60, soft=-3, room=.2, pump=.3, punch=2), ghosts=dict(hp=250, room=.14), tamb=dict(hp=3500, lp=12500), tom=dict(soft=-2, room=.28, punch=3), roll=dict(hp=200, room=.25), crash=dict(hp=350, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5),
          stack=dict(ms=2, hp=140, lp=9000, pump=.35, plate=.08), wall=dict(ms=2, hp=150, lp=5500, pump=.8, hold=.04, rel=.2), organ=dict(ms=2, hp=150, room=.14, plate=.18, pump=.2, eq=[("peak", 2800, 1., -1.5)]), stab=dict(hp=180, room=.12, plate=.08, soft=-3), low=dict(hp=110, soft=-3, punch=2, room=.12, pump=.2), vns=dict(ms=2, hp=260, room=.22, plate=.14, soft=-3), open=dict(ms=1.5, hp=150, room=.14, plate=.12, soft=-3), choir=dict(ms=1.5, hp=160, lp=8000, room=.22, plate=.22, echo=.05, soft=-3), wallch=dict(ms=2, hp=140, lp=8500, pump=.2, room=.15, plate=.25, soft=-3), chop=dict(ms=2, hp=220, lp=7000, pump=.4, room=.1), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), bell=dict(hp=150, lp=6500, plate=.24))
