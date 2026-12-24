"""V3 - THE OUTCAST. 132 BPM, C dorian, swung 16ths. 132 beats = 33 bars = exactly 60 s.

THE TUNE (a wooden pipe) is an outcast itself: it never touches the first beat of a bar, nor the third. Everybody else stands there; it comes in afterwards, turns round and is gone again.
      . . C D G - Eb D  . . Bb C . . G -   |  . . C D G - F Eb  . . D Bb - - . .   |  . . Eb F Bb - G F  . . D Eb . . C -   |  . . D C Bb - A Bb  . . C - - - . .
Two steps and a leap: the leap of a fourth is what one remembers. First ending as above; second ending  . . F Eb D - C B  . . D C - - - .
THE CLAPPER. Before the bell, the sick carried a wooden clapper. Its "clack-clack" sits in the hole in the middle of the bar, where the tune stays away.
THE CONTRAST. A village dance (hands, heels, frame drums, a darbuka, a strummed zither, a warm house bass); in bars 18-21 a vielle tells what it is about, and the dance does not stop."""
from lep import *
NAME, BPM, SW, LENGTH, NB, LUFS, CEIL = "LEPROSY_V3_THE_OUTCAST", 132, .575, 60., 33, -12.2, -2.8
KEY = "C dorian (minor with a natural A)"
OPEN = "2 .9 D5 1. | 3 .9 C5 .9 | 4 1.7 Bb4 1. | 6 .9 A4 .95 | 7 1.1 Bb4 .85 | 10 3.6 C5 1. r"; SHUT = "2 .9 F5 1. | 3 .9 Eb5 .9 | 4 1.7 D5 1. c | 6 .9 C5 .9 | 7 1.6 B4 .95 | 10 .9 D5 .95 | 11 3.4 C5 1. r"      # first ending, second ending
T_ = ["2 .9 C5 .95 | 3 .9 D5 .9 | 4 1.7 G5 1. c | 6 .9 Eb5 .9 | 7 1.1 D5 .85 | 10 .9 Bb4 .95 | 11 1.5 C5 .95 | 14 1.7 G4 1. u", "2 .9 C5 .95 | 3 .9 D5 .9 | 4 1.7 G5 1. c | 6 .9 F5 .9 | 7 1.1 Eb5 .85 | 10 .9 D5 1. | 11 2.6 Bb4 .95 f",
      "2 .9 Eb5 .95 | 3 .9 F5 .9 | 4 1.7 Bb5 1. c | 6 .9 G5 .9 | 7 1.1 F5 .85 | 10 .9 D5 .95 | 11 1.5 Eb5 .95 | 14 1.7 C5 1.", OPEN]
U_ = ["2 .9 G5 .95 | 3 .9 F5 .9 | 4 1.7 Bb5 1. c | 6 .9 A5 .95 | 7 1.1 G5 .85 | 10 .9 F5 .95 | 11 1.5 G5 .95 | 14 1.7 Eb5 1.", "2 .9 F5 .95 | 3 .9 G5 .9 | 4 1.7 A5 1. c | 6 .9 G5 .95 | 7 1.1 F5 .85 | 10 .9 Eb5 .95 | 11 1.5 F5 .95 | 14 1.7 D5 1.", T_[2], SHUT]
LASTUP = "2 .9 F5 .95 | 3 .9 G5 .95 | 4 1.7 C6 1. c | 6 .9 Bb5 .95 | 7 1.1 G5 .9 | 10 .9 F5 .95 | 11 1.5 G5 .95 | 14 1.7 Eb5 1."
LAST = "2 .9 F5 1. | 3 .9 Eb5 .9 | 4 .9 D5 1. | 5 .9 C5 .9 | 6 .9 B4 .95 | 7 .9 D5 .95 | 8 4.5 C5 1."                  # the very last bar: for the first time the tune comes home on a beat
CALL = ["2 .9 C5 .95 | 3 .9 D5 .9 | 4 1.7 G5 1. c | 6 .9 Eb5 .9 | 7 1.1 D5 .85", "2 .9 Eb5 .95 | 3 .9 F5 .9 | 4 1.7 Bb5 1. c | 6 .9 G5 .9 | 7 1.1 F5 .85"]
WEEP = ["0 5.7 Eb5 1. | 6 1.7 F5 .9 | 8 3.7 Eb5 .95 | 12 3.6 C5 .9", "0 5.7 Bb4 .95 | 6 1.7 C5 .9 | 8 7.4 G4 1. S", "0 5.7 D5 1. S | 6 1.7 Eb5 .9 | 8 3.7 D5 .95 | 12 3.6 Bb4 .9", "0 5.7 C5 1. | 6 1.7 D5 .9 | 8 3.7 B4 .95 | 12 3.6 D5 1."]
UNDER = ["0 7.7 Eb4 .95 | 8 7.6 G4 1.", "0 7.7 A4 1. | 8 7.6 F4 1.", "0 7.7 G4 1. | 8 3.7 Bb4 1. | 12 3.6 G4 .95", "0 5.7 F4 1. | 6 3.7 G4 .95 | 10 5.6 Eb4 1."]
CH = {"Cm": ("C2", "C3 G3 C4", "C4 Eb4 G4"), "Bb": ("Bb1", "Bb2 F3 Bb3", "D4 F4 Bb4"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "Eb4 G4 Bb4"), "F": ("F1", "F3 C4 F4", "C4 F4 A4"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "C4 Eb4 Ab4"), "G": ("G1", "G2 D3 G3", "D4 G4 B4"), "Gm": ("G1", "G2 D3 G3", "D4 G4 Bb4")}
TC = [[(0, "Cm")], [(0, "Cm"), (8, "Bb")], [(0, "Eb"), (12, "Cm")], [(0, "Bb"), (6, "F"), (8, "Cm")]]; UC = [[(0, "Cm")], [(0, "F"), (8, "Bb")], [(0, "Eb"), (12, "Cm")], [(0, "Bb"), (6, "G"), (10, "Cm")]]; WC = [[(0, "Ab")], [(0, "Eb")], [(0, "Bb")], [(0, "Cm"), (8, "G")]]
BED, ONE, UP1, TALK, ORG, TEARS, CLIMB, TWO, TOP, HOME = range(0, 3), range(3, 7), range(7, 11), range(11, 13), range(13, 17), range(17, 21), range(21, 23), range(23, 27), range(27, 31), range(31, 33)
SONG = {0: T_[0], 1: T_[1]} | {3 + i: T_[i] for i in range(4)} | {7 + i: U_[i] for i in range(4)} | {11: CALL[0], 12: CALL[1]} | {13 + i: T_[i] for i in range(4)} | {21: CALL[0], 22: CALL[1]} | {23 + i: T_[i] for i in range(4)} | {27 + i: U_[i] for i in range(4)} | {31: LASTUP, 32: LAST}
PLAN = {0: TC[0], 1: TC[1], 2: [(0, "Cm"), (8, "G")], 11: [(0, "Cm")], 12: [(0, "Eb"), (8, "F")], 21: [(0, "Cm")], 22: [(0, "Eb"), (8, "F"), (12, "G")], 31: TC[2], 32: [(0, "Bb"), (6, "G"), (8, "Cm")]}
for i in range(4): PLAN[3 + i] = PLAN[13 + i] = PLAN[23 + i] = TC[i]; PLAN[7 + i] = PLAN[27 + i] = UC[i]; PLAN[17 + i] = WC[i]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: nn(CH[at(b, st)][0])
ORGANUM = {72: 67, 74: 69, 75: 70, 77: 72, 79: 74, 70: 65, 69: 65, 67: 60, 81: 77, 82: 77, 71: 67}                  # the second pipe: a fourth below, as in the 13th century (a third where the fourth would be a tritone)


def rhythm(D):                                                                # the kick is tuned to G, the fifth of the key
    for b in range(NB):
        bed = b in BED; full = not bed and b not in TALK and b not in CLIMB; last = b == 32
        ks = (0, 4, 8, 12) if not last else (0, 4, 8)
        thump(D, b, ks, 1., f1=49, f0=205, tp=.024, hold=.055, dec=.100, length=.36, g=1.7, click=.30, real=.55)
        for st in (0, 8): D.add("stomp", S.drum("stomp2", .95) * 10, D.t(b, st) + abs(D.hum(.002)), .9, -.15); D.add("stomp", S.drum("stomp2", .9) * 10, D.t(b, st) + .006 + abs(D.hum(.003)), .6, .3)
        for st in (4, 12):                                                    # hands: a small crowd, never a machine
            if last and st == 12: continue
            for q, g in ((-.75, .7), (-.35, .9), (.05, 1.), (.4, .85), (.8, .7)): D.add("hands", S.drum("clap_g" if abs(q) > .2 else "clap_1", .95) * 10, D.t(b, st) + abs(D.hum(.005)), g, q)
            D.add("clap", clap(1., b * 3 + st), D.t(b, st), 1.); D.note("clap", b, st, 1, 38, 1.)
            if full: D.add("snare", S.drum("rope_l", .85) * 10, D.t(b, st), 1.)
        # live skins
        hits(D, b, ("8... ..5. ..7. ..4." if b % 2 == 0 else "8... ..5. ..7. .54.") if not last else "8... ..5. ....", "frame", "frame", 1., -.22)
        hits(D, b, (".3.6 .34. 53.6 .464" if b % 2 == 0 else ".3.6 .34. 53.6 .677") if not last else ".3.6 .34. ....", "dar_t", "dar", 1., .32)
        hits(D, b, ("..3. 4..3 ..3. 4.35") if not last else "..3. 4..3 ....", "dar_k", "dar", .8, .5)
        if not bed: hits(D, b, "5.73 5.73 5.73 5.73" if not last else "5.73 5.73 5...", "tamb2", "tamb", 1., -.45)
        hats(D, b, "..9. ..9. ..9. ..9." if not last else "..9. ..9. ....", "hh_o", "ohat", .12, .11 if not bed else .07)
        hits(D, b, "4364 4364 4364 4364" if not last else "4364 4364 4...", "shaker_s", "shk", 1., .5)
        # the clapper: three boards of wood on a strap
        for st, v in (((8, .85), (9, 1.)) if not last else ((12, .85), (13, 1.))):
            if b in TEARS and b % 2: continue
            D.add("clapper", S.drum("wood", v, pitch=-5) * 10, D.t(b, st), v, .25); D.add("clapper", S.drum("claves", v, pitch=-7) * 10, D.t(b, st) + .004, v * .7, .4); D.add("clapper", S.drum("slap", v, pitch=3) * 10, D.t(b, st) + .008, v * .35, .1); D.note("clapper", b, st, 1, 76, v)
        if b in TWO or b in TOP: hits(D, b, "...6 ...5 ...6 .5.7", "heel", "heel", 1., -.5)
    # the players talk to each other
    for b in (11, 12, 21, 22):
        for pat, bk, p, q in (("8.85 8.5. ...8 5.88", "dar_d", .1, 0), ("..7. .77. 8.77 .8.9" if b != 22 else "..7. .77. 8787 8888", "dar_t", .45, 0), ("7... 7..5 ..7. 7.7.", "frame_s", -.45, 0), ("...5 ..5. 7.5. 5757", "bongo_h", .7, -2)): hits(D, b, pat, bk, "solo", 1., p, pitch=q)
        for st in (8, 10, 11, 13): [D.add("hands", S.drum("clap_g", .95) * 10, D.t(b, st) + abs(D.hum(.004)), .75, q) for q in (-.6, -.1, .5)]
    for st in (8, 10, 11, 13, 14): [D.add('hands', S.drum('clap_g', .95) * 10, D.t(2, st) + abs(D.hum(.004)), .7, q) for q in (-.55, .1, .6)]; D.add('solo', S.drum('dar_d' if st in (8, 11, 14) else 'dar_t', .95) * 10, D.t(2, st), 1., .1)
    for b, n, k in ((6, 4, .5), (10, 6, .7), (16, 4, .6), (20, 6, .7), (22, 8, .9), (26, 4, .6), (30, 6, .7)): roll(D, "roll", "rope", b, 16 - n, n, n, .3, .95, .1, 0., k)
    for b, st, n, v, q, p in ((6, 12, "tumba", .9, 0, -.3), (6, 14, "conga", .9, 0, .3), (10, 10, "conga", .85, 2, .3), (10, 12, "conga", .85, 0, .1), (10, 14, "tumba", 1., 0, -.3), (16, 13, "conga", .9, 0, .3), (16, 14, "tumba", 1., 0, -.3), (20, 11, "conga", .85, 0, .2), (20, 14, "tumba", 1., 0, -.3), (26, 12, "conga", .9, 2, .3), (26, 14, "tumba", 1., 0, -.3), (30, 11, "conga", .9, 2, .3), (30, 13, "conga", .9, 0, 0.), (30, 14, "tumba", 1., -2, -.3)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, v in ((3, 1.), (7, .6), (13, .8), (17, .5), (23, 1.), (27, .9), (31, .6)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for b, d, g in ((3, 1.7, .9), (13, .9, .5), (23, 1.7, .9)): D.add("rise", rise(d, b, 600, 9000), D.t(b) - d, g)
    for b in (3, 23): D.add("boom", impact(b, 49.) * .45, D.t(b), .8)
    # the bass answers the tune: it lands where the tune breathes
    X = {}
    PA = "0 1.5 r .85 | 3 1.5 r 1. | 6 1.4 r .95 | 9 .8 l .85 | 10 1.6 r 1. | 13 .8 o .75 | 14 1.7 n .95"
    PB = "0 1.5 r .9 | 3 1.5 r 1. | 6 .8 l .85 | 7 1.7 r 1. | 10 1.5 o .8 | 12 1.5 r .95 | 14 1.7 n .95"
    PT = "0 1.6 r 1. | 3 .8 r .9 | 6 1.4 r .95 | 8 .9 r 1. | 10 .9 r .95 | 11 .9 o .85 | 13 .9 l .95 | 14 .9 r 1. | 15 .9 o .8"
    PW = "0 2.4 r .9 | 3 2.4 r 1. | 6 1.5 r .95 | 10 1.6 r 1. | 13 .8 o .7 | 14 1.7 n .9"
    lowof = lambda m: m - 5 if m >= 34 else m + 7                              # the fifth, on the side where it stays low
    STEP = dict(Cm="Bb1", Bb="A1", Eb="Bb1", F="G1", Ab="Bb1", G="F1"); L = []                 # the note that leads into the next bar's chord: its lower neighbour in the scale
    for b in range(NB):
        P = PT if b in TALK or b in CLIMB else PW if b in TEARS else PB if b in TWO or b in TOP or b == 31 else PA
        if b == 32: P = "0 1.5 r .9 | 3 1.5 r 1. | 6 .9 r .95 | 7 .8 o .8 | 8 4.5 r 1."
        for q in P.split("|"):
            f = q.split(); st, l, v = float(f[0]), float(f[1]), float(f[3]); r = root(b, st); nx = root(b + 1, 0) if b + 1 in PLAN else r
            if f[2] == "n": m = nn({17: "F2", 18: "C2", 19: "Bb1", 20: "G1", 32: "C2"}.get(b) or ("G1" if at(b, st) == "G" else STEP[at(b + 1, 0)] if b + 1 in PLAN and at(b + 1, 0) != at(b, st) else "Bb1"))
            else: m = dict(r=r, l=lowof(r), o=r + 12)[f[2]]
            L.append((D.t(b, st) + (D.hum(.0015) if st % 4 else 0), D.d(b, st, l) * .92, m, None, v)); D.note("bass", b, st, l, m, v)
    subline(D, L, bal=.6, g=1.6, dec=1.1, punch_=8, harm=.28); play_bass(D, L, oak, "synb"); play_bass(D, [(t, d, m + 12, to, v) for t, d, m, to, v in L], rubber, "synh", fc=380., env=1500., dec=.06, res=.35, g=1.4, snap=4.)
    for t, d, m, to, v in L: D.add("tagel", tagel(m + 12, min(d, .3), v, D.k("tg"), nail=.7), t - .004, 1.)
    return D


def tune(D):
    A = lines(D, {b: t for b, t in SONG.items() if b not in BED}, "lead"); inb = lambda t, R: D.t(R[0]) - .01 <= t < D.t(R[-1] + 1) - .01
    for y, t, p in pipe(A): D.add("pipe", y, t, 1., p * .6)
    for y, t, p in pipe(A, (("rec_a", 0, .5, 0.),), idx=3, breath=0.): D.add("pipe", y, t + .004, 1., -.35)
    for t, d, m, v, fl in A:                                                  # a zither and a lute pluck every note with the pipe
        k = D.k("z"); D.add("pluck", play("zith", m, max(d, .24), v, k, .1, tilt=False) * 7, t, 1., .45); D.add("pluck", play("strum", m, max(d, .24), v, k, .1, tilt=False) * 7, t + .003, .8, -.45); D.add("pluck", tagel(m - 12, max(d, .2), v, k) if m - 12 <= 65 else np.zeros(9), t, .35)
        if inb(t, TWO) or inb(t, TOP) or inb(t, HOME): D.add("fid", vsec(m, d * .85, v, k, body=.6, solo=1.), t - .010, .6);
        if inb(t, TOP): D.add("fid", vsec(m + 12, d * .85, v, k + 1, body=.2, solo=.7), t - .010, .5)
        if inb(t, UP1) or inb(t, TOP): D.add("harm", org(m, d * .8, v, k, (("ren8", 0, .8, -.4), ("ren4", 0, .5, .4))), t - .006, .7)
    for R in (TWO, TOP, HOME):                                                # and one fiddler plays it with ornaments
        sg = [(t, d * .92, m, v, ['m'] if i % 7 == 2 else ['g1'] if i % 7 == 5 else []) for i, (t, d, m, v, fl) in enumerate([z for z in A if inb(z[0], R)])]
        for y, t in fiddle(sg): D.add('fid', y, t - .012, 1.2, -.2)
    chd = lambda t: at(int(t / (4 * D.beat) + 1e-3), (t / (4 * D.beat) + 1e-3) % 1 * 16)
    B_ = [(t + .003, d, 70 if m == 74 and chd(t) in ('Eb', 'Bb') else 75 if m == 79 and chd(t) == 'Eb' else ORGANUM[m], v * .9, [f for f in fl if f != "u"]) for t, d, m, v, fl in A if inb(t, ORG)]
    for t, d, m, v, fl in B_: D.log.setdefault("organum", []).append(dict(t=round(t, 4), bar=int(t / (4 * D.beat) + 1e-6) + 1, step=-1, dur=round(d, 4), midi=m, vel=round(v, 2)))
    for y, t, p in pipe(B_, (("rec_t", 0, .9, 0.), ("flute_v", 0, .5, 0.)), idx=5): D.add("harm", y, t, 1., .5)
    for t, d, m, v, fl in lines(D, {23: "0 1.7 Eb4 1. | 8 1.7 G4 .95 | 12 1.7 Eb4 .9", 24: "0 1.7 Eb4 1. | 8 1.7 F4 .95 | 12 1.7 D4 .9", 25: "0 1.7 G4 1. | 8 1.7 Bb4 .95 | 12 1.7 G4 .9", 26: "0 1.7 F4 1. | 8 1.7 Eb4 .95 | 12 1.7 G4 .9"}, "holes"):
        k = D.k("hol"); D.add("harm", vsec(m, d, v, k, "va", solo=0.), t - .010, 1.1, -.2); D.add("harm", chug([m, m - 12], d * .8, v, k), t - .008, .9, .2); D.add("harm", horn("tbn", m, d * .8, v, k, .3), t, .5, .35)      # drop 2: low fiddles and a trombone stand on the beats the tune leaves empty
    # the opening: zither, lute and harp alone have the tune, the pipe waits for its entrance
    for t, d, m, v, fl in lines(D, {0: T_[0], 1: T_[1], 2: "2 .9 C5 .95 | 3 .9 D5 .9 | 4 1.7 G5 1. | 6 .9 Eb5 .9 | 7 1.1 D5 .85 | 10 .9 B4 .9 | 11 .9 D5 .9 | 13 .9 F5 .95 | 14 1.8 G5 1."}, "lead"):
        k = D.k("z"); D.add("open", play("zith", m, max(d, .26), v, k, .1, tilt=False) * 7, t, 1., .5); D.add("open", play("strum", m, max(d, .26), v, k, .1, tilt=False) * 7, t + .003, .9, -.5); D.add("open", play("fharp", m - 12, max(d, .26), v, k, .1, tilt=False) * 7, t, .7, 0.)
    # the vielle
    sg = lines(D, {17 + i: WEEP[i] for i in range(4)}, "vielle")
    for y, t in sing([(t, d, m, v, ["n"]) for t, d, m, v, f in sg], "violin", glide=.05, bite="vsolo_sp"): D.add("vielle", y, t - .012, 1., -.05)               # a new bow for every note
    for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.12, idx=1, vib=.16): D.add("vielle", y, t - .012, .10, .25)
    sg = lines(D, {27 + i: UNDER[i] for i in range(4)}, "under")
    for bk, o, g, p, i in (("kc_su", 0, 1., .1, 0), ("va_su", 0, .5, -.5, 1), ("tbn_s", -12, .5, .4, 2)):
        for y, t in sing([(a, d, m + o, v, f) for a, d, m, v, f in sg], bk, glide=.09, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("under", y, t - .010, g, p)
    # while the vielle sings, the outcast is heard from far away
    far = lines(D, {18: "10 .9 Bb4 .95 | 11 1.5 C5 .95 | 14 1.7 G4 1.", 20: "2 .9 C5 1. | 3 .9 D5 .9 | 4 1.9 G5 1."}, "far")
    for y, t, p in pipe(far, idx=2): D.add("far", y, t, 1., .4)


def strums(D):
    for b in range(NB):
        if b == 32: S_ = ((2, 1.), (6, .9), (8, 1.))
        elif b in TALK or b in CLIMB: S_ = ((0, 1.), (3, .8), (8, .9), (10, .8), (11, .7), (14, .9))
        elif b in TEARS: S_ = ((2, .8), (6, .8), (9, .55), (10, .8), (14, .8))
        else: S_ = ((2, .95), (6, .9), (7, .5), (10, .95), (14, .9), (15, .5)) if b not in (3, 7, 13, 23, 27) else ((0, 1.), (2, .8), (6, .9), (7, .5), (10, .95), (14, .9), (15, .5))
        for i, (st, v) in enumerate(S_):                                      # the "pah" of the dance: lute left, harp right
            t_ = D.t(b, st); on = [q['midi'] for q in D.log['lead'] if q['t'] - .02 <= t_ < q['t'] + q['dur']]; c = [m for m in high(b, st) if not any((m - q) % 12 in (1, 11) for q in on)]; d = D.d(b, st, 1.3) if (b, st) != (32, 8) else .6; D.add("strum", strum(c, d, v, bool(i % 2), D.k("s"), .008, "strum"), D.t(b, st) + D.hum(.002), 1., -.5); D.add("strum", strum([m + 12 for m in c], d, v, not i % 2, D.k("s2"), .006, "zith"), D.t(b, st) + .004 + D.hum(.002), .75, .55)
            if b not in BED: [D.add("chop", org(m, d * .7, v, i, (("ren8", 0, .8, (-.3, .3, 0.)[j]),)), D.t(b, st), .8) for j, m in enumerate(c)]
        if b in TWO or b in TOP or b in UP1 or b == 31:                         # low strings dance on the beat and after it
            for st, v in ((0, 1.), (3, .8), (6, .9), (8, 1.), (11, .8), (14, .9)): D.add("chug", chug(low(b, st)[:2], D.beat / 4 * .75, v, D.k("ch")), D.t(b, st) - .008)
        if b in TWO or b in TOP:
            for st in range(0, 16): c = [m + 12 for m in high(b, st)]; q = (c + [c[0] + 12])[(0, 2, 1, 3, 2, 0, 3, 1)[st % 8]]; D.add("arp", play("fharp", q, .2, (.9, .55, .75, .6)[st % 4], D.k("fh"), .1, tilt=False) * 7, D.t(b, st) + D.hum(.002), 1., .6 * (-1) ** st)
    for i, m in enumerate((48, 55, 60, 67, 72)): D.add("harm" if i > 2 else "chop", org(m, .45, 1., i, (("ren8", 0, 1., (-.4, .4)[i % 2]),), rel=.2), D.t(32, 8) - .005, .8)


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D); strums(D)
    for b, st, w, k in ((0, 0, "zither, lute and harp have the tune; hands, skins, clapper and bass from the first sample (room for the narrator until 5.4 s)", 3), (2, 8, "hands and darbuka clap the way in", 2), (3, 0, "DROP (after 'your home')", 3), (3, 2, "the pipe comes in, late, as always", 3), (7, 2, "second half of the tune, a small organ joins", 2),
                        (11, 0, "drums, hands and bass talk to the pipe", 3), (13, 0, "organum: a second pipe a fourth below", 3), (17, 0, "a vielle weeps; the dance does not stop", 3), (18, 10, "the pipe, far away", 2), (20, 2, "the pipe, far away", 2), (21, 0, "drums and hands again, growing", 2), (23, 0, "DROP 2: fiddles join the pipe; low fiddles stand on the beats it leaves empty", 3), (27, 0, "PEAK: second half of the tune in three octaves, a low melody under it", 3), (31, 0, "home stretch", 2), (32, 8, "last chord: for the first time the tune lands on a beat", 3), (32, 12, "clack-clack; bar 1 follows on the beat", 2)): D.mark(b, st, w, k)
    return D


TONE = house(-1.2, 1.4, -1.5)
PARTS = [("lead", "pipe"), ("vielle", "vielle"), ("bass", "sub")]
LEADS, TUNES = ["pipe", "pluck", "fid", "open", "vielle"], ["lead", "vielle"]
INTRO, IBARS = dict(kick=-.8, sub=-.6, synb=-1.5, synh=-3., clap=-1.5, hands=-1.5, strum=-1.5), 3
CHECK = [(0, 3, "voice bed"), (3, 11, "drop 1"), (11, 13, "talk"), (13, 17, "organum"), (17, 21, "vielle"), (21, 23, "climb"), (23, 27, "drop 2"), (27, 31, "peak"), (31, 33, "home")]
T = dict(kick=-11.3, sub=-10.9, synb=-13.3, synh=-25, tagel=-24, stomp=-22.8, hands=-19.5, clap=-24, snare=-25, frame=-21.8, dar=-23.5, tamb=-27, ohat=-24, shk=-28, clapper=-24.8, heel=-27, solo=-19.5, roll=-24, tom=-22, crash=-26.5, boom=-23, rise=-26,
         pipe=-17.6, pluck=-20.5, open=-18.5, fid=-20., harm=-21., vielle=-16.2, under=-21, far=-24.5, strum=-21.5, chop=-25, chug=-24.5, arp=-26)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.75, hold=.03, rel=.07), synb=dict(hp=85, mono=1, pump=.5, hold=.02, rel=.07), synh=dict(hp=350, lp=6000, wide=.5, pump=.4), tagel=dict(hp=130, mono=1, pump=.2), stomp=dict(hp=45, soft=-3, room=.2), hands=dict(ms=1.5, soft=-4, room=.3, hp=350), clap=dict(soft=-4, room=.2, hp=450), snare=dict(soft=-3, room=.2), frame=dict(hp=60, soft=-3, room=.18, pump=.25, punch=2), dar=dict(hp=180, soft=-3, room=.16), tamb=dict(hp=3500, lp=12500), ohat=dict(hp=4000, lp=12500, soft=-6, pump=.35), shk=dict(hp=3500, lp=12500), clapper=dict(hp=500, lp=9000, soft=-4, room=.3, plate=.08), heel=dict(hp=120, room=.2), solo=dict(hp=90, soft=-3, room=.2, punch=2), roll=dict(hp=200, room=.25), tom=dict(soft=-2, room=.25, punch=2), crash=dict(hp=400, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=400, lp=11000),
          pipe=dict(hp=280, room=.14, plate=.20, echo=.06, eq=[("peak", 2600, 1., -1.)]), pluck=dict(ms=1.5, hp=200, room=.12, plate=.08, soft=-3), open=dict(ms=1.5, hp=170, room=.14, plate=.10, soft=-3), fid=dict(ms=2, hp=200, room=.2, plate=.12, soft=-3), harm=dict(ms=2, hp=220, room=.14, plate=.18), vielle=dict(hp=130, room=.2, plate=.28, eq=[("peak", 2900, 1., -1.5)]), under=dict(hp=130, room=.2, plate=.16, pump=.3, eq=[("peak", 1500, .9, 2.)]), far=dict(hp=500, lp=5000, room=.2, plate=.7, echo=.3), strum=dict(ms=2, hp=220, room=.12, plate=.06, soft=-3, pump=.2), chop=dict(hp=200, pump=.4, room=.1), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), arp=dict(ms=1.5, hp=400, plate=.12, pump=.3))
