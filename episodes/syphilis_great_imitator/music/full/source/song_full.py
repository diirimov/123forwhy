"""SYPHILIS - THE GREAT IMITATOR, the full song: 134 BPM, 33 bars, 134 beats = exactly 60 s. Loops into its own pick-up.

Bars 1-8 are the approved preview V1, note for note (song_v1.py is untouched and is played as it is). What follows uses only its material:
the knocking pairs, the harpsichord and the glasses in their holes, the waltz over four kicks, and the infected note A flat.
    9-12  the sore heals          the tune in B flat major, sunny; in bar 12 the A flat is back
   13-17  rash, fever             the knocks multiply into an itch; the A flat rubs against G; chromatic climb; everyone stops on one note
   18-21  false recovery          the waltz returns in E flat major
   22-25  years pass              a clock; the harpsichord alone with the tune, one step lower every bar; the strings come back
   26-29  late disease            the infected note has won: the whole song now stands on A flat, a semitone too high
   30-32  the same mirror         G minor again: a solo violin sings over the old knocks
   33     curable                 G major"""
from syph import *
import song_v1 as V1
BPM, SW, UP, LENGTH = 134, .5, .5, 60.
NAME = "SYPHILIS_FULL_SOUNDTRACK_V1"
tr = lambda tx, k: " | ".join(" ".join([q.split()[0], q.split()[1], NM(nn(q.split()[2]) + k)] + q.split()[3:]) for q in tx.split("|"))
NM = lambda m: "C C# D D# E F F# G G# A A# B".split()[m % 12] + str(m // 12 - 1)
KN = lambda a, b, c, r: " | ".join([f"{s} .9 {n} {v}" for s, n, v in ((0, a, 1.), (1, a, .8), (3, b, 1.), (4, b, .8), (6, c, .95), (7, c, .8))] + [f"{s} {l} {n} {v}" for (s, l, v), n in zip(((8, 1.7, 1.), (10, 1.7, .92), (12, 1.7, 1.), (14, 1.8, 1.)), r.split())])
IT = lambda a, lo, hi, r: " | ".join([f"{s} .9 {n} {v}" for s, n, v in ((0, a, 1.), (1, a, .8), (2, lo, .85), (3, a, .85), (4, hi, 1.), (5, hi, .8), (6, a, .85), (7, hi, .85))] + [f"{s} {l} {n} {v}" for (s, l, v), n in zip(((8, 1.7, 1.), (10, 1.7, .92), (12, 1.7, 1.), (14, 1.8, 1.)), r.split())])
LEAD = {8: KN("D5", "Eb5", "D5", "C5 D5 F5 Bb5"), 9: KN("A5", "Bb5", "A5", "G5 A5 F5 D5"), 10: KN("G5", "Bb5", "G5", "F5 G5 Bb5 Eb6"), 11: KN("D6", "Eb6", "C6", "A5 G5 Ab5 F#5"),
        12: IT("G5", "F#5", "Ab5", "G5 F#5 Eb5 D5"), 13: IT("C6", "B5", "Db6", "C6 Bb5 Ab5 Eb5"), 14: IT("G5", "F#5", "Ab5", "Bb5 Ab5 F#5 A5"), 15: KN("A5", "Bb5", "B5", "C6 C#6 D6 F#6"), 16: "0 .9 G5 1. | 1 .9 G5 .85 | 3 .9 Ab5 1. | 4 .9 Ab5 .85 | 6 .9 G5 1. | 7 .9 G5 .9",
        21: V1.CALL, 22: tr(V1.CALL, -2), 23: KN("Bb4", "B4", "Bb4", "A4 Bb4 Eb5 G5"), 24: KN("A4", "Bb4", "A4", "G#4 A4 C5 G5"),
        25: tr(V1.CALL, 1), 26: tr(V1.SICK, 1), 27: tr(V1.CALL, 1), 28: tr(V1.LAST, 1), 29: V1.CALL, 30: V1.ANSW, 31: KN("G5", "Ab5", "G5", "Eb5 F#5 A5 C6"), 32: KN("D5", "E5", "G5", "F#5 A5 G5 B5")}
WALTZ = {17: "0 7.8 Bb5 1. | 8 3.8 G5 .9 | 12 7.8 C6 1.", 18: "4 3.8 Ab5 .95 | 8 1.8 F5 .9 | 10 1.8 G5 .92 | 12 1.8 Ab5 .96 | 14 1.8 D6 1.", 19: "0 7.8 Eb6 1. | 8 3.8 Bb5 .9 | 12 7.8 C6 1.", 20: "4 3.8 Ab5 .95 | 8 1.8 F#5 .9 | 10 1.8 A5 .92 | 12 1.8 C6 .96 | 14 1.8 Eb6 1."}
AGED = {29: "0 5.8 Bb5 1. | 6 1.8 A5 .9 | 8 5.8 G5 1. | 14 1.8 D5 .9", 30: "0 5.8 Eb5 1. | 6 1.8 D5 .9 | 8 3.8 C5 .95 | 12 3.8 Bb4 .95", 31: "0 5.8 C5 .95 | 6 1.8 D5 .9 | 8 1.8 Eb5 .95 | 10 1.8 F#5 .97 | 12 1.8 A5 1. | 14 1.8 C6 1."}
WARM = {8: "0 7.8 F4 .95 | 8 7.8 D4 .9", 9: "0 7.8 Eb4 .95 | 8 3.8 C4 .9 | 12 3.8 D4 .95", 10: "0 7.8 Eb4 .95 | 8 7.8 G4 1.", 11: "0 7.8 F4 1. | 8 3.8 D4 .95 | 12 3.8 C4 .95", 12: "0 3.8 Bb3 .95"}
PICK = {21: "0 2.8 D6 .9"}; CURE = {32: "0 2.8 B5 1."}
COUNT = {25: "0 5.6 Ab3 1. | 6 5.6 B3 1. | 12 3.6 Eb4 1.", 26: "0 5.6 Db4 1. | 6 5.6 Bb3 1. | 12 1.7 C#4 1. | 14 1.8 B3 1.", 27: "0 5.6 Ab3 1. | 6 5.6 B3 1. | 12 3.6 Eb4 1.", 28: "0 5.6 Db4 1. | 6 1.7 E4 1. | 8 3.6 Eb4 1. | 12 1.7 C#4 1. | 14 1.8 Bb3 1."}
CH = {**V1.CH, "Bb": (34, "Bb3 F4 Bb4", "Bb4 D5 F5"), "F7": (41, "A3 Eb4 F4", "A4 C5 F5"), "Eb": (39, "G3 Bb3 Eb4", "Bb4 Eb5 G5"), "Fm": (41, "Ab3 C4 F4", "Ab4 C5 F5"), "Bb7": (34, "Ab3 D4 F4", "Ab4 D5 F5"), "Abm": (44, "Ab3 Eb4 Ab4", "B4 Eb5 Ab5"), "Eb7": (39, "Bb3 Eb4 G4", "Bb4 Db5 G5"), "A": (45, "A3 E4 A4", "A4 C#5 E5"), "Dbm": (37, "Ab3 Db4 E4", "Ab4 Db5 E5"), "Gm/D": (38, "G3 D4 G4", "Bb4 D5 G5"), "D7b9": (38, "A3 C4 F#4", "A4 C5 F#5"), "G": (43, "G3 D4 G4", "B4 D5 G5"), "C": (36, "G3 C4 E4", "G4 C5 E5")}
PLAN = {8: [(0, "Bb")], 9: [(0, "F7"), (12, "Bb")], 10: [(0, "Eb")], 11: [(0, "Bb"), (8, "D7"), (12, "Ab"), (14, "D7")], 12: [(0, "Gm"), (10, "D7"), (12, "Cm")], 13: [(0, "Ab")], 14: [(0, "Gm"), (10, "Ab"), (12, "D7")], 15: [(0, "D7")], 16: [(0, "Gm"), (8, "Bb7")],
        17: [(0, "Eb"), (12, "Fm")], 18: [(0, "Fm"), (8, "Bb7")], 19: [(0, "Eb"), (12, "Ab")], 20: [(0, "Ab"), (8, "D7")], 21: [(0, "Gm")], 22: [(0, "Fm")], 23: [(0, "Eb")], 24: [(0, "D7"), (13, "Eb7")],
        25: [(0, "Abm")], 26: [(0, "Eb7"), (12, "A"), (14, "Abm")], 27: [(0, "Abm")], 28: [(0, "Eb7"), (6, "Dbm"), (8, "Eb7"), (12, "A"), (14, "Eb7")], 29: [(0, "Gm/D")], 30: [(0, "D7b9"), (12, "Gm")], 31: [(0, "Cm"), (8, "D7b9")], 32: [(0, "G"), (8, "D7"), (12, "G")], 33: [(0, "G")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]


def gal(r, end="", mid=None, first=1):
    """the gallop of the preview: low, low HIGH between the kicks. r root, mid = root of the second half, end = the last three 16ths"""
    m = nn(r); q = nn(mid) if mid else m; o = ([f"0 1.4 {r} .8"] if first else []) + [f"2 .9 {r} 1.", f"3 .9 {NM(m + 12)} .9", f"6 .9 {r} 1.", f"7 .9 {NM(m + 12)} .9", f"9 .9 {NM(q)} .75", f"10 .9 {NM(q)} 1.", f"11 .9 {NM(q + 12)} .9"]; return " | ".join(o + ([end] if end else [f"13 .9 {NM(q)} .8", f"14 .9 {NM(q)} 1.", f"15 .9 {NM(q + 12)} .9"]))


BASS = {8: gal("Bb1", "13 .9 D2 .85 | 14 1.8 F2 1. >E2"), 9: gal("F1", "12 1.7 Bb1 1. | 14 1.8 D2 1. >Eb2"), 10: gal("Eb2", "13 .9 D2 .85 | 14 1.8 C2 1. >Bb1"), 11: gal("Bb1", "12 1.7 Ab1 1. | 14 1.8 D2 1. >F#1", "D2"),
        12: gal("G1", "10 .9 F#1 1. | 11 .9 F#2 .9 | 13 .9 C2 .85 | 14 1.8 C2 1. >B1").replace("10 .9 G1 1. | 11 .9 G2 .9 | ", ""), 13: gal("Ab1", "13 .9 C2 .85 | 14 1.8 Bb1 1. >Ab1"), 14: gal("G1", "10 .9 Ab1 1. | 11 .9 Ab2 .9 | 12 1.7 D2 1. | 14 1.8 D2 1. >F#1").replace("10 .9 G1 1. | 11 .9 G2 .9 | ", ""), 15: gal("D2", "13 .9 D2 .85 | 14 1.8 D2 1. >F#1"), 16: "0 .9 G1 1. | 1 .9 G1 .8 | 3 .9 Ab1 1. | 4 .9 Ab1 .8 | 6 .9 G1 1. | 7 .9 G1 .9 | 10 1.8 F1 1. >Bb1 | 14 .9 Bb1 1. | 15 .9 D2 .9",
        17: gal("Eb2", "12 1.5 F1 1. | 14 .9 F1 1. | 15 .9 F2 .9"), 18: gal("F1", "13 .9 Bb1 .85 | 14 1.8 Bb1 1. >D2", "Bb1"), 19: gal("Eb2", "12 1.5 Ab1 1. | 14 .9 Ab1 1. | 15 .9 Ab2 .9"), 20: gal("Ab1", "13 .9 D2 .85 | 14 1.8 D2 1. >F#2", "D2"),
        21: gal("G1", "13 .9 Bb1 .85 | 14 1.8 G1 1. >F1"), 22: gal("F1", "13 .9 Ab1 .85 | 14 1.8 F1 1."), 23: gal("Eb2", "13 .9 G1 .85 | 14 1.8 Eb2 1. >D2"), 24: "0 1.4 D2 .8 | 2 .9 D2 1. | 3 .9 D3 .9 | 6 .9 D2 1. | 7 .9 D3 .9 | 9 .9 D2 .8 | 10 1.6 F#1 1. >G1",
        25: tr(V1.BASS[2].replace(">C#2", ""), 1) + " ", 26: "", 27: "", 28: "", 29: gal("D2", "13 .9 A1 .85 | 14 1.8 Bb1 1. >C2", "G1"), 30: gal("D2", "12 1.7 G1 1. | 14 1.8 G1 1. >Bb1"), 31: gal("C2", "13 .9 D2 .85 | 14 1.8 D2 1. >F#1", "D2"), 32: gal("G1", "12 1.4 G1 1. | 14 .9 B1 1. | 15 .9 D2 1.", "D2"), 33: "0 2.8 G1 1."}


def trb(tx, k):
    o = []
    for q in tx.split("|"): f = q.split(); o.append(" ".join([f[0], f[1], NM(nn(f[2]) + k)] + [(">" + NM(nn(x[1:]) + k)) if x[0] == ">" else x for x in f[3:]]))
    return " | ".join(o)


for a, b in ((25, 2), (26, 3), (27, 6), (28, 7)): BASS[a] = trb(V1.BASS[b], 1)
BASS[28] = BASS[28][: BASS[28].rindex(">")] + ">D2"          # E flat seven opens into G minor over D
KIND = {**{b: "sun" for b in (8, 9, 10, 11)}, **{b: "itch" for b in (12, 13, 14, 15)}, 16: "stop", **{b: "waltz" for b in (17, 18, 19, 20)}, 21: "clock", 22: "clock", 23: "clock", 24: "build", **{b: "late" for b in (25, 26, 27, 28)}, 29: "aged", 30: "aged", 31: "swell", 32: "cure"}


def rhythm(D):
    for b in range(8, 33):
        k = KIND[b]; big = k in ("itch", "late", "cure"); cut = lambda p, e={24: 13, 16: 16}.get(b, 16): "".join(c if i < e else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in ((0, 4, 8, 12) if b != 8 else (4, 8, 12))], 1., f1=52 if k == "late" else 49)
        smack(D, b, [4, 12] if b != 24 else [4], 1., .85 if big else (.0 if k in ("sun", "clock") else .5), 1. if k not in ("clock", "aged") else .8)
        G = {"sun": ("..42 .342 ..42 .345", "...6 ..56 ..6. .6.6"), "itch": ("..52 .4.6 .352 .465" if b % 2 == 0 else "..52 .4.6 .352 6.67", "...7 ..67 ..7. .6.7"), "late": ("..52 .4.6 .352 .465" if b % 2 else "..52 .4.6 .352 6.67", "...7 ..67 ..7. .6.7"), "cure": ("..52 .4.6 .352 .465", "...7 ..67 ..7. .6.7"), "waltz": ("..42 .4.5 .342 .455", "...6 ...6 ..6. .6.."), "clock": ("..3. .3.4 ..3. .3.4", "9.6. 9.6. 9.6. 9.6."), "build": ("4.5. 5.5. 6666 7788", "9.6. 9.6. 9.6. 9..."), "aged": ("..32 .3.4 ..32 .3.4", "...5 ...6 ..5. ...6"), "swell": ("..42 .4.5 .555 6667", "...6 ..56 ..6. .6.6"), "stop": ("..5. .5.. .... ....", "...7 ..7. ..7. 7.77")}[k]
        hits(D, b, cut(G[0]), "sn_g", "ghosts", 1.1, .06); hits(D, b, cut(G[1]), "wood", "heels", 1.2 if k in ("clock", "build") else 1., -.38 if k != "clock" else .1, pitch=-3 if k != "clock" else 1)
        if k in ("clock", "build"): hats(D, b, cut("..6. ..6. ..6. ..6."), "hh_c", "hat", -.25); hats(D, b, cut("..9. ..9. ..9. ..9."), "hh_o", "ohat", .18, .12, .8); hits(D, b, cut("..77 ..77 ..77 ..77"), "tamb2", "tamb", .9, .42)
        else: hats(D, b, cut("6.74 6.74 6.74 6.75"), "hh_c", "hat", -.25); hats(D, b, cut("..9. ..9. ..9. ..9."), "hh_o", "ohat", .18, .12, .75 if k in ("aged", "sun") else 1.); hits(D, b, cut("5377 5377 5377 5377"), "tamb2", "tamb", .8 if k in ("aged",) else 1., .42)
        if k == "waltz": [D.add("tri", S.drum("tri_m", .9) * 10, D.t(b, s), 1., .5) for s in ((4, 8, 16, 20, 28) if b in (17, 19) else ())]
    for b, v in ((10, .5), (12, 1.), (14, .5), (17, .8), (19, .5), (21, .6), (25, 1.), (27, .8), (29, .7), (32, 1.), (33, 1.)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v, 0.)
    toms = lambda b, L: [D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., .25 if n == "tom_h" else -.25) for st, n, v, q in L]
    toms(11, ((13, "tom_h", .8, 2), (14, "tom_l", .9, 0), (15, "tom_l", .8, 0))); toms(15, ((8, "tom_h", .7, 3), (10, "tom_h", .8, 2), (12, "tom_h", .85, 1), (13, "tom_h", .8, 1), (14, "tom_l", 1., 0), (15, "tom_l", 1., -2))); toms(20, ((13, "tom_h", .8, 2), (14, "tom_l", .9, 0), (15, "tom_l", .9, -1))); toms(28, ((12, "tom_h", .9, 2), (13, "tom_h", .8, 1), (14, "tom_l", 1., 0), (15, "tom_l", 1., -2))); toms(31, ((12, "tom_h", .8, 3), (13, "tom_h", .8, 2), (14, "tom_l", .95, 1), (15, "tom_l", 1., 0)))
    for i in range(8): D.add("ghosts", S.drum("sn", .45 + .07 * i) * 10, D.t(32, 12 + i * .5) + D.hum(.0015), .8 + .12 * i, .06); D.add("ghosts", S.drum("sn", .45 + .07 * i) * 10, D.t(28, 12 + i * .5) + D.hum(.0015), .7 + .12 * i, .06)
    # the fan again, where the floor opens: bar 17 (hands answer the last knock) and the last beat of bar 25
    D.add("fan", fan(13, .19, 1., 11), D.t(16, 8), 1., .3); D.add("fan", fan(16, .20, 1.1, 12), D.t(16, 14) - .015, 1., -.35); D.add("fan", fan(13, .19, 1., 13), D.t(24, 12), 1., .3); D.add("fan", fan(16, .20, 1.1, 14), D.t(24, 14) - .015, 1., -.35)
    for b, L in ((16, ((9, .7), (11, .8), (13, .75), (14, .9), (15, 1.))), (24, ((12, .9), (13, .75), (15, 1.)))):
        for st, v in L: [D.add("clap", S.drum("clap_g", .95) * 10, D.t(b, st) + abs(D.hum(.003)), v * .8, q) for q in (-.5, .5)]
    for b, d, v in ((12, .42, .9), (17, .40, .6), (25, .46, 1.), (32, .42, .9)): D.add("rise", swell(d, b), D.t(b) - d - .005, v)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.6, dec=1.1, punch_=10, harm=.25); synthbass(D, "full_growl", V1.GROWL, L, bend=bends(L), vel=lambda v: .55 + .45 * v)
    thump(D, 33, [4], .95, f1=49); thump(D, 33, [0], 1.05, f1=49, dec=.16, length=.5); smack(D, 33, [0], 1.)
    return D


def play_tune(D, b, tx, low=True, top=False, hp=True, vn=1., stack=None):
    for st, l, m, v, fl in line(tx):
        d = D.d(b, st, l) * (.62 if l < 1 else .74); t = D.t(b, st) + D.hum(.0015) - .010; a = v if st in (0, 3, 6, 8, 12, 14) else v * .86; k = D.k("vs"); D.note("lead", b, st, l, m, v)
        if vn: D.add("vns", vsec(m, d, a, k, body=.7), t, vn)
        if vn and low: D.add("vas", vsec(m - 12, d, a, k, "va", solo=0.), t + .002, vn)
        if top: D.add("top", vsec(m + 12, d, a, k + 1, body=.5, solo=.7), t)
        if hp: D.add("hpl", hpsi(m, d, a, four=.5), t + .010, hp, .1)
    if stack is not None: stack.extend([(D.t(b, st), D.d(b, st, l) * .72, m, None, v) for st, l, m, v, fl in line(tx)])


def gaps(D, b, g=1., steps_=(2, 5)):
    for st in steps_:
        c = [nn(x) for x in CH[at(b, st)][2].split()]; [D.add("hpg", hpsi(m, D.d(b, st, 1.4), (1., .85)[st == 5], four=.5), D.t(b, st) + .006 * i, .8 * g, .35 if st == 2 else -.35) for i, m in enumerate(c)]; D.add("glass", crystal(c[1 if st == 2 else 2] + 12, 1., D.k("gl")), D.t(b, st), g, .55 if st == 2 else -.55); D.note("glass", b, st, 1, c[1] + 12, 1.)


def runs(D, b, hi=0):
    for st in range(16): c = [nn(x) + hi for x in CH[at(b, st)][2].split()]; q = c + [c[0] + 12]; D.add("hpr", hpsi(q[(0, 2, 1, 3)[st % 4]], D.d(b, st, .9), (.95, .7, .8, .7)[st % 4], four=.3), D.t(b, st) + D.hum(.002), 1., -.3)


def chugs(D, b, tail=True, g=1.):
    for st, v in ((0, 1.), (1, .7), (3, 1.), (4, .7), (6, .95), (7, .7)) + (((8, .9), (10, .8), (12, 1.), (14, .9)) if tail else ((8, .9), (9, .7), (11, .95), (12, .7), (14, .95), (15, .7))): D.add("chug", chug([nn(x) for x in CH[at(b, st)][1].split()[:2]], D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008, g)


def lift(D, b, st0, ms, step=.5): [D.add("hpr", hpsi(nn(m), D.beat / 8 * 1.3, .7 + .04 * i, four=0. if nn(m) > 84 else .3), D.t(b, st0 + i * step), 1., -.3 + .08 * i) for i, m in enumerate(ms.split())]


def waltz(D, b0, W):
    sg = [(t, d * .99, m, v, f) for t, d, m, v, f in lines(D, W)]
    for y, t in sing(sg, "violin", glide=.10): D.add("sing", y, t - .014, 1., -.15)
    for y, t in sing(sg, "violin", glide=.13, idx=1, zone=3.): D.add("sing", y, t - .006, .75, .45)
    for y, t in sing(sg, "vn_su", glide=.12, idx=2): D.add("sing", y, t, .30, -.6)
    for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.12, vib=.15): D.add("sing", y, t - .01, .32, .1)
    for st0 in (0, 12, 24): c = CH[at(b0 + st0 // 16, st0 % 16)]; r = c[0] if c[0] > 40 else c[0] + 12; D.add("oom", chug([r], .30, 1., st0), D.t(b0, st0) - .008); D.add("oom", 1.3 * pan(play("cb_pz", r - 12, .5, 1., 0, .1) * 7, 0.), D.t(b0, st0))
    for st in (4, 8, 16, 20, 28):
        c = [nn(x) for x in CH[at(b0 + st // 16, st % 16)][2].split()]
        for i, m in enumerate(c): D.add("pah", pizz(m, .22, 1., st + i), D.t(b0, st) + .003 * i, .7); D.add("hpg", hpsi(m, D.d(b0, st, 2.4), 1., four=.5), D.t(b0, st) + .008 * i, .8, .3)
        D.add("glass", crystal(c[2] + 12, .9, D.k("gl")), D.t(b0, st), .8, (-1) ** (st // 4) * .55)
    for b in (b0, b0 + 1):
        gaps(D, b)
        for st, v in ((0, 1.), (1, .75), (3, 1.), (4, .75), (6, .95), (7, .75), (8, .95), (9, .75), (11, 1.), (12, .75), (14, .95), (15, .75)): c = [nn(x) for x in CH[at(b, st)][2].split()]; D.add("knock", vsec(c[1], D.d(b, st, .8) * .7, v, D.k("kn"), body=0., solo=.3), D.t(b, st) - .008)


def band_(D):
    stack = []
    for b in (8, 9, 10, 11): play_tune(D, b, LEAD[b], low=b > 9, hp=1.3, vn=.92, stack=stack if b > 9 else None); gaps(D, b); chugs(D, b, g=.8)
    sg = lines(D, WARM, "cello")
    for y, t in sing(sg, "kc_su", glide=.12, vib=.18, bite="kc_st"): D.add("cel", y, t - .012, 1., .15)
    for y, t in sing(sg, "vc_su", glide=.14, idx=1): D.add("cel", y, t - .004, .7, -.25)
    ans = lambda b: [D.add("hpg", hpsi(nn(m), D.d(b, st, .9), .75, four=.4), D.t(b, st), .8, .2) for st, m in ((9, "Bb4"), (11, "G5"), (13, "Bb4"), (15, "D5"))]; ans(21); ans(29)
    for y, t in sing(lines(D, PICK) + lines(D, CURE), "violin", glide=.1): D.add("sing", y, t - .012, .9, -.1)
    for b in (12, 13, 14, 15): play_tune(D, b, LEAD[b], top=b > 13, stack=stack); chugs(D, b); [gaps(D, b, .9, (11, 13)) if b != 15 else gaps(D, b)]
    for b, m in ((12, "D6"), (13, "Eb6"), (14, "D6"), (15, "D6")): d = D.d(b, 0, 16); D.add("trem", ST(play("vn_tr", nn(m), d, 1., b, .1, None, .1, .06, tilt=False) * 7 * (.6 + .4 * np.linspace(0, 1, int((d + .1) * SR)))), D.t(b), 1., -.4); D.add("trem", ST(play("vsolo_tr", nn(m), d, 1., b, .1, None, .2, .06, tilt=False) * 5), D.t(b), 1., .4); D.note("trem", b, 0, 16, nn(m), .6)
    play_tune(D, 16, LEAD[16], top=True, stack=stack); [D.add("chug", chug([nn("G3") + (st in (3, 4)), nn("D4") + (st in (3, 4))], .1, 1., st), D.t(16, st) - .008) for st in (0, 1, 3, 4, 6, 7)]; lift(D, 16, 12, "Bb4 D5 F5 Ab5 Bb5 D6 F6 Bb6"); gaps(D, 16, 1., (10,))
    waltz(D, 17, {b: WALTZ[b] for b in (17, 18)}); waltz(D, 19, {b: WALTZ[b] for b in (19, 20)})
    for b in (21, 22, 23, 24): play_tune(D, b, LEAD[b], low=False, top=b == 24, hp=1.9 if b < 23 else 1.4, vn=0 if b < 23 else (.7 if b == 23 else .95), stack=stack if b == 24 else None); gaps(D, b, .9); [D.add("pah", pizz(m - 12 if st > 7 or b < 23 else m, .25, v, D.k("pz")), D.t(b, st), .75) for st, l, m, v, fl in line(LEAD[b])]; chugs(D, b, g=.55 if b < 23 else .8)
    lift(D, 24, 12, "D5 F#5 A5 C6 Db6 Eb6 G6 Bb6")
    for b in (25, 26, 27, 28): play_tune(D, b, LEAD[b], top=True, stack=stack); chugs(D, b); gaps(D, b); runs(D, b)
    for b, m in ((25, "Eb6"), (26, "Eb6"), (27, "Eb6"), (28, "Eb6")): d = D.d(b, 0, 12 if b in (26, 28) else 16); D.add("trem", ST(play("vn_tr", nn(m), d, 1., b, .1, None, .1, .06, tilt=False) * 7), D.t(b), .8, -.4)
    # the one thing the small ball did not have: a second tune under the first, in three and three and two. Trombone, horn and cello, violins an octave above
    ct = lines(D, COUNT, "counter")
    for bk, o, g, p, i in (("tbn_s", 0, 1., -.3, 0), ("horn_mu", 0, .8, .35, 1), ("kc_su", 0, .8, .1, 2), ("vc_su", 0, .6, -.5, 3), ("violin", 12, .55, .45, 4)):
        for y, t in sing([(a, d, m + o, v, f) for a, d, m, v, f in ct], bk, glide=.07, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("count", y, t - .008, g, p)
    for b in (29, 30, 31): play_tune(D, b, LEAD[b], low=False, hp=1.5, vn=0 if b < 31 else .55, stack=None); [D.add("pah", pizz(m - 12, .25, v, D.k("pz")), D.t(b, st), .7) for st, l, m, v, fl in line(LEAD[b])]; gaps(D, b); chugs(D, b, g=.6)
    sg = [(t, d * .99, m, v, f) for t, d, m, v, f in lines(D, AGED, "aged")]
    for y, t in sing(sg, "violin", glide=.12): D.add("sing", y, t - .014, 1.05, -.05)
    for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.13, vib=.18): D.add("sing", y, t - .01, .45, .2)
    play_tune(D, 32, LEAD[32], top=True, stack=stack); chugs(D, 32); gaps(D, 32); runs(D, 32)
    synthbass(D, "full_stack", V1.STACK, sorted(stack), "stack", br=2)
    for b, st, l, a in ((12, 0, 2.6, "G3 D4"), (13, 0, 2.6, "Ab3 Eb4"), (14, 0, 2.6, "G3 D4"), (15, 8, 1.7, "A3 D4 F#4"), (15, 12, 3.4, "A3 D4 F#4"), (16, 0, 1.4, "G3 D4 G4"), (16, 6, 1.6, "G3 D4 G4"), (25, 0, 2.6, "Ab3 Eb4"), (26, 0, 2.6, "Bb3 Eb4"), (26, 12, 1.7, "A3 E4"), (26, 14, 1.8, "Ab3 Eb4"), (27, 0, 2.6, "Ab3 Eb4 Ab4"), (28, 0, 2.6, "Bb3 Eb4 G4"), (28, 8, 1.7, "Bb3 Eb4 G4"), (28, 12, 1.7, "A3 E4 A4"), (28, 14, 1.8, "Bb3 Eb4 G4"), (32, 0, 2.6, "G3 D4 B4"), (32, 8, 1.7, "A3 D4 F#4"), (32, 12, 2.6, "G3 D4 B4"), (33, 0, 2.6, "G3 D4 B4")): section(D, "brass", ["tbn", "horn_st", "tbn"] if l < 2 else ["tbn_s", "tbn", "tbn_s"], b, st, l, [nn(x) for x in a.split()], 1., .5, 0, "brass", .5)
    # last chord: G major
    for q, bk, bus in (("B4", "va", "vas"), ("D5", "vn", "vns"), ("G5", "vn", "vns"), ("B5", "vn", "vns"), ("G6", "vn", "top")): D.add(bus, vsec(nn(q), .30, 1., 3, bk, body=.8), D.t(33) - .010, .85)
    D.add("chug", chug([43, 50], .22, 1., 3), D.t(33) - .008); D.note("lead", 33, 0, 2, nn("B5"), 1.); [D.add("hpg", hpsi(nn(m), .45, 1., four=.5), D.t(33) + .007 * i, .8) for i, m in enumerate(("G3", "D4", "G4", "B4", "D5", "G5"))]
    D.add("glass", crystal(nn("G6"), 1.2, 2, .5), D.t(33, 1.5), 1.2, .3); D.add("glass", crystal(nn("B6"), .9, 3, .5), D.t(33, 2.5), 1., -.4)
    return D


def song():
    """-> (the full desk, the desk of the approved preview)"""
    D0 = V1.song(); D = Band(NAME, BPM, SW, LENGTH, UP); D.t60, D.echo = D0.t60, D0.echo
    for b, x in D0.bus.items(): y = np.zeros((D.n, 2)); y[: len(x)] = x; D.bus[b] = y
    cut = int((D.t(8) - .001) * SR); [D.bus[b].__setitem__(slice(cut, None), 0.) for b in ("sub", "synb")]                     # the preview ends on a G: here the bass goes on to B flat
    D.kicks = list(D0.kicks); D.log = {k: list(v) for k, v in D0.log.items()}; D.marks = [m for m in D0.marks if m["t"] < 14.5]; D.marks.append(dict(t=round(D.t(8), 4), bar=9, step=0, what="the sore heals: the tune in B flat major", strength=3))
    rhythm(D); band_(D)
    for b, st, w, k in ((11, 12, "the infected note is back", 2), (12, 0, "rash: the knocks become an itch", 3), (13, 0, "a semitone higher: A flat", 2), (15, 0, "chromatic climb", 2), (16, 0, "everyone on one note", 3), (16, 8, "stop: fan, hands", 2), (17, 0, "FALSE RECOVERY: the waltz in E flat major", 3), (20, 8, "the floor tilts back", 2), (21, 0, "YEARS PASS: a clock, the harpsichord alone", 3), (23, 0, "the violins are back", 2), (24, 12, "stop: fan, hands", 3), (25, 0, "LATE DISEASE: the whole song stands on the infected note", 3), (26, 12, "the next semitone", 2), (28, 12, "the next semitone", 2), (29, 0, "THE SAME MIRROR: a solo violin", 3), (31, 8, "it rises", 2), (32, 0, "CURABLE: G major", 3), (33, 0, "final hit; two glasses; loops", 3)): D.mark(b, st, w, k)
    return D, D0


T = {**V1.T, "cel": -20.5, "trem": -25.5, "count": -18.0}
FX = {**V1.FX, "cel": dict(hp=100, plate=.22, room=.2, eq=[("peak", 1300, .8, 2.)]), "trem": dict(hp=600, lp=9000, plate=.25, pump=.4), "count": dict(hp=130, plate=.16, room=.22, pump=.3, eq=[("peak", 1500, .9, 2.5)])}
LEADS = V1.LEADS
