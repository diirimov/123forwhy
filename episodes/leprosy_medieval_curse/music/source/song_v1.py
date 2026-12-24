"""V1 - THE CURSED DANCE. 134 BPM, F sharp minor, straight 16ths. 134 beats = 33 1/2 bars = exactly 60 s.

THE TUNE (organ, fiddle, synth).  F# . . C# . . F# . G# . A . G# - - -   |  E . . B . . E . F# . G# . F# - - -     long, long, short short short, LONG.
Each bar falls a fourth, climbs back and stops on a long note. It is an estampie: first ending open (it stops on the fifth), second ending closed.
THE CURSE is one note, G natural: in the closed ending  A G# F# . G . B . E# . F#  the G sharp of the tune turns into G natural, the band stands on G major for two steps and is pulled back.
THE BELL. In the Middle Ages the sick had to ring a bell so that people could step aside. It rings here in rhythm with the drums: two strokes before every other downbeat, and in the answers it has a line of its own.
THE FLOOR. Four kicks; between them three long bass notes and then three steps up into the next bar; hits on 3 + 3 + 2."""
from lep import *
NAME, BPM, SW, LENGTH, NB, LUFS, CEIL = "LEPROSY_V1_THE_CURSED_DANCE", 134, .5, 60., 33, -12.2, -2.2
KEY = "F sharp minor (aeolian, with the flat second G and the leading note E sharp)"
A = ["0 2.6 F#5 1. | 3 2.4 C#5 .9 | 6 1.7 F#5 .95 | 8 1.7 G#5 .9 | 10 1.7 A5 1. | 12 3.0 G#5 1.",
     "0 2.6 E5 1. | 3 2.4 B4 .9 | 6 1.7 E5 .95 | 8 1.7 F#5 .9 | 10 1.7 G#5 1. | 12 3.0 F#5 1.",
     "0 2.6 F#5 1. | 3 2.4 C#5 .9 | 6 1.7 F#5 .95 | 8 1.7 G#5 .9 | 10 1.7 A5 1. | 12 3.0 C#6 1.",
     "0 2.6 B5 1. | 3 2.4 D6 .95 | 6 1.7 C#6 .95 | 8 1.7 B5 .9 | 10 1.7 E#5 .95 | 12 3.0 G#5 1.",
     "0 2.6 F#5 1. | 3 2.4 C#5 .9 | 6 1.7 F#5 .95 | 8 1.7 G#5 .9 | 10 1.7 A5 1. | 12 3.0 G#5 1.",
     "0 2.6 E5 1. | 3 2.4 B4 .9 | 6 1.7 E5 .95 | 8 1.7 F#5 .9 | 10 1.7 G#5 1. | 12 3.0 F#5 1.",
     "0 2.6 A5 1. | 3 2.4 F#5 .9 | 6 1.7 A5 .95 | 8 1.7 B5 .95 | 10 1.7 C#6 1. | 12 3.0 B5 1.",
     "0 1.7 A5 1. | 2 .9 G#5 .85 | 3 2.4 F#5 .95 | 6 1.7 G5 1. | 8 1.7 B5 1. | 10 1.7 E#5 .95 | 12 3.0 F#5 1."]
AC = [[(0, "F#m"), (12, "E")], [(0, "E"), (12, "F#m")], [(0, "F#m"), (12, "A")], [(0, "Bm"), (6, "C#")], [(0, "F#m"), (12, "E")], [(0, "E"), (12, "F#m")], [(0, "D"), (8, "E")], [(0, "F#m"), (6, "G"), (10, "C#"), (12, "F#m")]]
# the fiddler's turn: a bar of running notes, and the whole band answers
RUN = {11: "A5 G#5 A5 F#5 A5 B5 A5 F#5 G#5 F#5 G#5 E5 G#5 A5 G#5 E5", 13: "C#6 B5 C#6 A5 C#6 D6 C#6 A5 B5 A5 B5 G#5 B5 C#6 B5 G#5",
       27: "A5 G#5 A5 F#5 A5 B5 A5 F#5 D6 C#6 D6 A5 D6 E6 D6 A5", 28: "B5 A5 B5 G#5 B5 C#6 B5 G#5 E6 D6 E6 B5 E6 F#6 E6 B5", 29: "C#6 B5 C#6 A5 C#6 D6 C#6 A5 F#6 E6 F#6 C#6 F#6 G#6 F#6 C#6", 30: "D6 C#6 D6 B5 D6 E6 D6 B5 C#6 B5 C#6 G#5 C#6 D6 C#6 G#5"}
ANS = {12: "0 2.2 F#5 1. | 3 2.2 F#5 .95 | 6 2.4 E5 1. | 9 2.6 F#5 1.", 14: "0 2.2 G#5 1. | 3 2.2 G#5 .95 | 6 2.4 A5 1. | 9 2.6 G#5 1."}
PEAK = {27: "0 2.6 F#5 1. | 3 2.4 D5 .9 | 6 1.7 F#5 .95 | 8 1.7 A5 .95 | 10 1.7 B5 1. | 12 3.0 A5 1.", 28: "0 2.6 G#5 1. | 3 2.4 E5 .9 | 6 1.7 G#5 .95 | 8 1.7 B5 .95 | 10 1.7 C#6 1. | 12 3.0 B5 1.",
        29: "0 2.6 A5 1. | 3 2.4 F#5 .9 | 6 1.7 A5 .95 | 8 1.7 C#6 .95 | 10 1.7 E6 1. | 12 3.0 C#6 1.", 30: "0 2.6 B5 1. | 3 2.4 G5 .95 | 6 1.7 D6 1. | 8 1.7 G#5 .95 | 10 1.7 C#6 1. | 12 3.0 E#6 1.",
        31: "0 2.6 F#6 1. | 3 2.4 D6 .95 | 6 1.7 A5 .95 | 8 1.7 B5 .95 | 10 1.7 C#6 1. | 12 3.0 B5 1."}
COUNT = {19: "0 5.6 A4 .9 | 6 5.6 C#5 .9 | 12 3.6 B4 1.", 20: "0 5.6 G#4 .9 | 6 5.6 B4 .9 | 12 3.6 A4 1.", 21: "0 5.6 A4 .9 | 6 5.6 C#5 .9 | 12 3.6 E5 1.", 22: "0 5.6 D5 1. | 6 5.6 E#4 .95 | 12 3.6 C#5 1.",
         23: "0 5.6 A4 .9 | 6 5.6 C#5 .9 | 12 3.6 B4 1.", 24: "0 5.6 G#4 .9 | 6 5.6 B4 .9 | 12 3.6 A4 1.", 25: "0 7.6 F#4 1. | 8 7.6 G#4 1.", 26: "0 5.6 A4 1. | 6 3.6 G4 1. | 10 1.7 G#4 1. | 12 3.6 A4 1."}
HIGH = {16: "0 5.4 B5 1. | 6 1.7 C#6 .9 | 8 1.7 D6 1. | 10 1.7 C#6 .9 | 12 3.4 A5 1.", 18: "0 5.4 D6 1. | 6 1.7 C#6 .9 | 8 1.7 B5 .95 | 10 1.7 G#5 .95 | 12 3.4 E#5 1."}                     # the violin answers the low strings
CH = {"F#m": ("F#1", "F#3 C#4 F#4", "A4 C#5 F#5"), "E": ("E1", "E3 B3 E4", "G#4 B4 E5"), "A": ("A1", "A3 E4 A4", "A4 C#5 E5"), "Bm": ("B1", "B2 F#3 B3", "B4 D5 F#5"), "C#": ("C#2", "C#3 G#3 C#4", "G#4 C#5 E#5"), "D": ("D2", "D3 A3 D4", "A4 D5 F#5"), "G": ("G1", "G3 D4 G4", "B4 D5 G5")}
PLAN = {0: AC[0], 1: AC[1], 2: [(0, "F#m"), (8, "G"), (14, "C#")], 11: [(0, "D"), (8, "E")], 12: [(0, "F#m"), (6, "E"), (9, "F#m")], 13: [(0, "A"), (8, "E")], 14: [(0, "C#"), (6, "D"), (9, "C#")],
        27: [(0, "D")], 28: [(0, "E")], 29: [(0, "F#m")], 30: [(0, "G"), (8, "C#")], 31: AC[6], 32: AC[7], 33: [(0, "F#m")]}
for i in range(8): PLAN[3 + i] = AC[i]; PLAN[19 + i] = AC[i]
for i in range(4): PLAN[15 + i] = AC[i]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: nn(CH[at(b, st)][0])
DROP1, TURN, DARK, DROP2, TOP, TAG = range(3, 11), range(11, 15), range(15, 19), range(19, 27), range(27, 31), range(31, 33)
A += ["0 2.6 F#5 1. | 3 2.4 C#5 .9 | 6 1.7 F#5 .95 | 8 1.7 A5 .9 | 10 1.7 B5 1. | 12 3.0 G#5 1.", "0 2.6 E5 1. | 3 2.4 B4 .9 | 6 1.7 E5 .95 | 8 1.7 G#5 .9 | 10 1.7 A5 1. | 12 3.0 F#5 1."]     # the same two bars, reaching higher
TUNE = {**{3 + i: i for i in range(8)}, **{19 + i: i for i in range(8)}, 23: 8, 24: 9, 32: 7}


def rhythm(D):
    for b in range(NB):
        big = b in DROP1 or b in DROP2 or b in TOP or b in TAG; bed = b < 3
        thump(D, b, (0, 4, 8, 12), 1., f1=46.25, f0=235, hold=.060, dec=.10, length=.36, g=2.0, click=.42, real=.35)
        smack(D, b, (4, 12), 1., .75, .8 if bed else 1., crowd=.5, synth=.7)
        hits(D, b, ("..42 .342 ..42 .345" if bed else "..52 .4.6 .352 .465" if b % 2 else "..52 .4.6 .352 6.67"), "rope", "ghosts", 1., .10)
        hats(D, b, "6.74 6.74 6.74 6.75" if not bed else "5.53 5.53 5.53 5.53", "hh_c", "hat", -.28)
        if not bed: hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .2, .13)
        if b in DROP1 or b in DROP2 or b in TAG: hits(D, b, "5377 5377 5377 5377", "tamb2", "tamb", 1., .45)
        if b in TOP: hits(D, b, "7577 7577 7577 7577", "tamb2", "tamb", 1.1, .45); hits(D, b, "7.7. 7.7. 7.7. 7.7.", "ride", "ride", 1., -.4)
        if b in DARK or b in TURN or b in TOP: hits(D, b, "9..5 ..8. .5.8 ..6." if b in DARK else "9..7 ..8. .... ....", "frame", "frame", 1., -.12); hits(D, b, "...4 .5.. 6..5 .5.7", "frame_sm", "frame", .8, .35)
        if b in DARK: hits(D, b, ".3.5 .3.5 .3.5 .3.5", "shaker_s", "shk", 1., .4)
    for b, n, k in ((2, 12, 1.), (6, 4, .7), (10, 6, .8), (14, 8, 1.), (18, 12, 1.), (22, 4, .7), (26, 6, .85), (30, 8, 1.)): roll(D, "roll", "rope", b, 16 - n, n, n if n < 12 else 16, .35, .98, .1, 0., k)
    for b, st, n, v, q, p in ((6, 10, "tom_h", .8, 2, .3), (6, 13, "tom_l", .9, 0, -.2), (10, 10, "tom_h", .8, 3, .3), (10, 11, "tom_h", .75, 1, .2), (10, 13, "tom_l", .9, 0, -.2), (10, 14, "tom_l", 1., -2, -.3), (22, 10, "tom_h", .8, 2, .3), (22, 13, "tom_l", .95, 0, -.2), (26, 10, "tom_h", .8, 3, .3), (26, 11, "tom_h", .75, 1, .2), (26, 13, "tom_l", .9, 0, -.2), (26, 14, "tom_l", 1., -2, -.3),
                              (12, 11, "tom_h", .8, 2, .3), (12, 13, "tom_h", .85, 0, .1), (12, 14, "tom_l", .95, 0, -.2), (14, 9, "tom_l", 1., -1, -.2)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, v in ((3, 1.), (7, .55), (11, .7), (15, .6), (19, 1.), (23, .55), (27, 1.), (31, .7), (33, 1.)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for b, d in ((3, 1.7), (15, 1.2), (19, 1.7), (27, 1.7)): D.add("rise", rise(D.beat * 4 * d / 1.79, b), D.t(b) - D.beat * 4 * d / 1.79, 1. if d > 1.5 else .7)
    for b in (3, 19, 27): D.add("boom", impact(b, 46.2) * .5, D.t(b), .8)
    # the bass: between the kicks
    LICK = {"F#m": "C#2 E2 F#2", "E": "B1 D2 E2", "A": "E2 F#2 A2", "C#": "G#1 B1 C#2", "D": "A1 B1 D2", "G": "D2 E2 G2", "Bm": "F#1 A1 B1"}
    P1 = "2 1.7 r 1. | 6 1.7 r 1. | 10 1.7 r 1. | 13 .8 0 .8 | 14 .8 1 .9 | 15 .9 2 1."; P2 = "2 1.7 r 1. | 5 .7 o .6 | 6 1.7 r 1. | 9 .7 o .6 | 10 1.7 r 1. | 13 .8 0 .85 | 14 .8 1 .9 | 15 .9 2 1."
    P3 = "0 2.6 r .9 | 3 2.6 r 1. | 6 2.2 r .95 | 10 1.7 r 1. | 13 .8 0 .8 | 14 .8 1 .9 | 15 .9 2 1."; P4 = "0 2.2 r 1. | 3 2.2 r 1. | 6 1.8 r 1. | 9 2.4 r 1. | 13 .8 0 .85 | 14 .8 1 .9 | 15 .9 2 1."; PC = "2 1.7 r 1. | 6 1.7 r 1. | 8 .8 o .7 | 10 1.4 r 1. | 12 1.6 r 1. | 14 .8 o .8 | 15 .9 r .95"
    L = []
    for b in range(NB):
        P = P4 if b in (12, 14) else P3 if b in DARK else PC if b in (10, 26, 32) else P2 if b in DROP2 or b in TOP or b in TAG else P1
        if b in (1, 4, 8, 20, 24, 28): P = " | ".join(P.split(" | ")[:-3]) + " | 14 1.7 r 1."                      # bars with a bell: bell and bass take turns
        for q in P.split("|"):
            f = q.split(); st, l, v = float(f[0]), float(f[1]), float(f[3]); r = root(b, st); m = r if f[2] == "r" else r + 12 if f[2] == "o" else nn(LICK[at(b, st)].split()[int(f[2])])
            L.append((D.t(b, st) + (D.hum(.001) if st % 4 else 0), D.d(b, st, l) * .94, m, None, v)); D.note("bass", b, st, l, m, v)
    L.append((D.t(33), D.beat * 1.1, nn("F#1"), None, 1.)); thump(D, 33, [0], 1.05, f1=46.25, dec=.18, length=.55); smack(D, 33, [0], 1.); D.note("bass", 33, 0, 4, nn("F#1"), 1.)
    subline(D, L, bal=.6, g=1.7, dec=1.0, punch_=9, harm=.30); play_bass(D, L, pumpbass, "synb"); play_bass(D, [(t, d, m + 12, to, v) for t, d, m, to, v in L if m < 52], pumpbass, "synh", fc=500., env=3200., dec=.09, g=1.6)
    for t, d, m, to, v in L:
        if m + 12 <= 65: D.add("tagel", tagel(m + 12, min(d, .3), v, D.k("tg")), t - .004, 1.)
    return D


def tune(D):
    stack = []; L = lines(D, {b: A[i] for b, i in TUNE.items()} | ANS | PEAK, "lead"); inb = lambda t, R: D.t(R[0]) - .01 <= t < D.t(R[-1] + 1) - .01
    for t, d, m, v, fl in L:                                                  # organ: the tune and its octave
        k = D.k("or"); late = inb(t, DROP2) or inb(t, TOP); D.add("organ", org(m, d * .86, v, k, (("renf", 0, 1., -.3), ("organ", 0, .55, .35), ("ren8", -12, .55, .1), ("organ", 12, .16, -.1)), chiff=.6), t - .006)
        stack.append((t, d * .84, m - 12, None, v))
        if late: stack.append((t, d * .84, m, None, v * .8))
        if inb(t, range(7, 11)) or late or inb(t, TAG): D.add("vns", vsec(m, d * .8, v, k, body=.4, solo=.4), t - .010, .8)      # the violins join
        if inb(t, range(23, 27)) or inb(t, TAG): D.add("vns", vsec(m + 12 if m + 12 <= 90 else m, d * .8, v, k + 1, body=.3, solo=.4), t - .010, .5)
    play_bass(D, stack, supersaw, "stack")
    FL = "m . . . m .".split()                                                # the fiddler: the same tune with ornaments
    for R in (DROP1, DROP2, TAG):
        sg = [z for z in L if inb(z[0], R)]; q = [(t, d * .92, m, v, (["m"] if d > .3 and i % 6 == 5 else ["g1"] if i % 6 == 4 else [])) for i, (t, d, m, v, fl) in enumerate(sg)]
        for y, t in fiddle(q): D.add("fiddle", y, t - .012, 1., .08)
    six = D.beat / 4
    for b, tx in RUN.items():                                                 # the running bars
        for i, n in enumerate(tx.split()):
            m = nn(n); t = D.t(b, i); v = (1., .68, .85, .72)[i % 4] * (1. if i % 8 else 1.05); k = D.k("vr")
            D.add("run", vsec(m, six * .8, v, k, body=.55, solo=1.), t - .010); D.add("runp", lyre(m if m <= 86 else m - 12, six, v, k, body=.0, shine=.6), t, .8); D.note("run", b, i, 1, m, v)
            if b in (11, 13): D.add("run", vsec(m - 12, six * .8, v, k, "va", solo=0.), t - .008, .5)
    # the opening: the same tune, plucked, so that a voice can stand in front of it
    for t, d, m, v, fl in lines(D, {0: A[0], 1: A[1], 2: "0 2.6 F#5 1. | 3 2.4 F#5 .85 | 8 2.6 G5 1. | 11 2.4 G5 .85 | 14 .9 E#5 .9 | 15 .9 G#5 1."}, "lead"):
        k = D.k("ly"); D.add("pluck", lyre(m, d, v, k, body=.6, shine=.5), t); D.add("pluck", hpsi(m - 12, d * .8, v, four=.4), t + .002, .55, .1)
    # the dark bars: the tune an octave down, in the hands of the low strings
    for t, d, m, v, fl in lines(D, {15 + i: tr(A[i], -12) for i in (0, 2)}, "low tune"):
        k = D.k("lo"); D.add("lowt", chug([m, m - 12] if m - 12 >= 38 else [m], d * .8, v, k), t - .008, 1.); D.add("lowt", lyre(m, d, v, k, body=1.1, shine=.0), t, .9); D.add("lowt", org(m, d * .85, v, k, (("ren8", 0, 1., -.2), ("ren8", -12, .8, .2))), t - .006, .8)
        stack.append((t, d, m, None, v)); D.add("stack", supersaw(m, d * .84, None, v * .8), t)
    sg = lines(D, HIGH, "high")
    for y, t in fiddle([(t, d * .97, m, v, ["g1"] if i % 3 == 0 else []) for i, (t, d, m, v, fl) in enumerate(sg)]): D.add("sing", y, t - .012, 1., -.1)
    for t, d, m, v, fl in sg: D.add("runp", lyre(m, max(d, .3), v, D.k("hl"), body=0., shine=.7), t, 1., .3)
    for b in (16, 18):                                                        # under the answer the low strings keep the floor
        for st, l, v in ((0, 1.6, 1.), (3, 1.6, .9), (6, 1.2, .95), (8, 1.2, .85), (10, 1.2, .9), (12, 1.6, 1.), (14, .9, .8), (15, .9, .7)): ms = low(b, st)[:2]; D.add("chug", chug(ms, D.d(b, st, l) * .8, v, D.k("ch")), D.t(b, st) - .008, 1.6)
    ct = lines(D, COUNT, "counter")
    for bk, o, g, p, i in (("kc_su", 0, 1., .15, 0), ("vc_su", 0, .7, -.5, 1), ("horn_mu", 0, .6, .5, 2), ("tbn_s", -12, .5, -.2, 3)):
        for y, t in sing([(a, d, m + o, v, f) for a, d, m, v, f in ct], bk, glide=.08, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("count", y, t - .010, g, p)


def supersaw(m, d, to=None, v=1.):
    """seven saws, bright at the front, for the festival under the organ. stereo"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(700 + 5200 * v * np.exp(-t / .11) + 900 * np.exp(-t / .5), 60, 9000)
    for i, c in enumerate((-.19, -.11, -.05, 0., .06, .12, .2)):
        y = osc_saw(np.full(n, float(hz(m + c))), (.137 * i) % 1); p = (-1, .7, -.4, 0, .4, -.7, 1)[i] * .8; o += pan(y, p) * (1. if i == 3 else .75)
    o = np.stack([ladder(o[:, c] * .16, e, .16, 1.2) for c in range(2)], 1); e2 = np.minimum(t / .002, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .045, 0, 1) * np.pi / 2) ** 2) * (.72 + .28 * np.exp(-t / .12)); return o * e2[:, None] * v


def band_(D):
    # organ hits with the tune: 3 + 3 + 2, open fifths
    for b in list(range(3, NB)):
        if b in RUN and b < 20: S_ = ((0, 1.6, 1.), (8, 1.6, .9))
        elif b in ANS: S_ = ((0, 2.2, 1.), (3, 2.2, .95), (6, 2.4, 1.), (9, 2.6, 1.))
        elif b in DARK: S_ = ((0, 1.2, .8), (6, 1.2, .7), (12, 2.4, .8))
        else: S_ = ((0, 1.8, 1.), (3, 1.8, .85), (6, 1.4, .95), (10, 1.4, .85), (12, 1.8, .9))
        for st, l, v in S_:
            for i, m in enumerate(low(b, st)): D.add("stab", org(m, D.d(b, st, l) * .85, v, D.k("st") + i, (("organ", 0, 1., (-.5, .5, 0)[i % 3]), ("renf", 0, .7, (.4, -.4, 0)[i % 3]))), D.t(b, st) - .005, .6)
            if b in DROP2 or b in TOP or b in ANS or b in TAG: section(D, "brass", ["tbn", "horn_st", "tbn"], b, st, l, low(b, st), v, .4, 0, None, .5)
    # the low strings never stop
    for b in range(3, NB):
        if b in DARK: continue
        for st, v in ((0, 1.), (2, .6), (3, .95), (5, .6), (6, .95), (8, .9), (10, .8), (11, .6), (12, .95), (14, .8), (15, .6)): ms = low(b, st)[:2]; D.add("chug", chug(ms, D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008)
    # wire strings in 16ths: the shimmer of the second half
    for b in list(DROP2) + list(TAG):
        for st in range(16): c = high(b, st); q = [c[0], c[1], c[2], c[1]]; D.add("arp", lyre(q[(st * 3) % 4 if b >= 23 else st % 4], D.beat / 4, (.95, .6, .8, .65)[st % 4], D.k("ar"), body=0., shine=.5), D.t(b, st) + D.hum(.0015), 1., .45 * (-1) ** st)
    # THE BELL: rung in rhythm, never as a carpet: before every other downbeat, a line of its own in the answers, a slow 3 + 4 + 3 in the dark bars
    BL = {**{b: ((13, 1, .85), (15, 2, 1.)) for b in (1, 4, 6, 8, 20, 22, 24, 28, 31)}, **{b: ((8, 2, .8), (11, 1, .8), (13, 1, .75), (14, 2, 1.)) for b in ANS}, **{b: ((6, 1, .8), (10, 2, 1.), (13, 1, .8)) for b in DARK}, 30: ((12, 1, .85), (14, 1, .9), (15, 2, 1.))}
    for b, Q in BL.items():
        for st, i, v in Q: m = min((q + 12 * k for q in (high(b, st)[1], high(b, st)[2]) for k in (1, 2)), key=lambda x: abs(x - (85 if i == 1 else 90))); D.add("bell", bell(m, v, D.k("be"), .42), D.t(b, st), 1., .5 if D.k("bp") % 2 else -.5); D.note("bell", b, st, 1, m, v)
    # last chord, and the bell walks away
    for i, m in enumerate((42, 54, 61, 66, 73, 78)): D.add("organ" if i > 2 else "stab", org(m, .42, 1., i, (("renf", 0, 1., (-.4, .4)[i % 2]), ("organ", 0, .6, 0.)), rel=.2), D.t(33) - .006, .7)
    D.add("vns", vsec(78, .3, 1., 1), D.t(33) - .01); D.add("chug", chug([54, 61], .3, 1., 1), D.t(33) - .008); D.add("pluck", lyre(78, .5, 1., 1), D.t(33)); D.note("lead", 33, 0, 4, 78, 1.)
    for st, n, v in ((4, "C#6", .9), (5, "F#6", 1.)): D.add("bell", bell(nn(n), v, D.k("be"), .5), D.t(33, st), 1., .3); D.note("bell", 33, st, 1, nn(n), v)


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "the tune, plucked; kick, bass, claps from the first sample (room for the narrator until 5.3 s)", 3), (2, 0, "first of three hits: F sharp (after 'your face')", 2), (2, 8, "second hit: G, the cursed note (after 'your family')", 2), (3, 0, "DROP (after 'your home'): organ, fiddle, full band", 3), (7, 0, "violins join; the second half of the tune", 2), (10, 6, "the curse: G major for two steps", 2),
                        (11, 0, "THE FIDDLER'S TURN: a running bar, the band answers in 3 + 3 + 3", 3), (12, 0, "answer; the bell gets its own line", 2), (13, 0, "running bar, higher", 2), (14, 0, "answer", 2), (15, 0, "DARK: low strings call, an octave down", 3), (16, 0, "a high violin answers", 2), (17, 0, "low call", 2), (18, 0, "high answer", 2), (18, 4, "drum roll", 2), (19, 0, "DROP 2: countermelody, brass, wire strings in 16ths", 3), (23, 0, "violins an octave up, busier bass", 2), (26, 6, "the curse", 2),
                        (27, 0, "PEAK: tune and running notes at the same time, a step higher every bar", 3), (30, 0, "G major: the curse at the top", 3), (31, 0, "the highest note of the song, and down again", 3), (32, 6, "the curse, for the last time", 2), (33, 0, "last chord", 3), (33, 4, "the bell alone, twice; bar 1 follows on the beat", 2)): D.mark(b, st, w, k)
    return D


TONE = house(-2.0, 1.4, -1.5)
PARTS = [("lead", "organ"), ("run", "run"), ("bass", "sub")]
LEADS = ["organ", "fiddle", "vns", "stack", "run", "runp", "pluck", "lowt"]
INTRO, IBARS = dict(kick=-.4, sub=-.4, synb=-1., synh=-2., clap=-.5, snare=-.5), 3
T = dict(kick=-11.3, sub=-11.4, synb=-14.6, synh=-22.5, tagel=-25, snare=-19., clap=-20.8, ghosts=-26, hat=-27.5, ohat=-23.5, tamb=-27, ride=-29, shk=-29, frame=-22, roll=-23, tom=-21.5, crash=-25.5, boom=-22, rise=-25,
         organ=-20.2, fiddle=-17.5, vns=-19., stack=-18.6, run=-16.2, runp=-20.5, pluck=-19.5, lowt=-15.8, sing=-17.2, count=-20.5, stab=-21.5, brass=-23.5, chug=-24, arp=-25.5, bell=-24.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=400, pump=.8, hold=.03, rel=.08), synb=dict(hp=90, mono=1, pump=.6, hold=.02, rel=.08), synh=dict(hp=250, pump=.5, wide=.6, lp=7000), tagel=dict(hp=120, mono=1, pump=.3), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=350), ghosts=dict(hp=250, room=.14), hat=dict(hp=5000, lp=13000, soft=-5), ohat=dict(hp=4000, lp=12500, soft=-6, pump=.4), tamb=dict(hp=3500, lp=12500), ride=dict(hp=3000, lp=12000), shk=dict(hp=3000, lp=12500), frame=dict(hp=60, soft=-3, room=.2, pump=.35), roll=dict(hp=200, room=.25), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=350, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=400, lp=11000),
          organ=dict(ms=2, hp=200, room=.12, plate=.16, pump=.22, eq=[("peak", 2800, 1., -1.)]), fiddle=dict(hp=250, room=.2, plate=.14, soft=-3, eq=[("peak", 2900, 1., -1.5)]), vns=dict(ms=2, hp=260, room=.22, plate=.14, soft=-3), stack=dict(ms=2.5, hp=160, lp=9000, pump=.45, room=.06, plate=.06), run=dict(ms=1.5, hp=250, room=.2, plate=.12, soft=-3, punch=2), runp=dict(ms=2, hp=300, plate=.1), pluck=dict(hp=180, room=.12, plate=.10, soft=-3), lowt=dict(hp=90, room=.14, plate=.08, soft=-3, pump=.2), sing=dict(hp=250, room=.2, plate=.3, echo=.08), count=dict(hp=130, room=.2, plate=.16, pump=.3, eq=[("peak", 1500, .9, 2.)]),
          stab=dict(ms=2, hp=110, room=.14, plate=.14, pump=.4), brass=dict(hp=100, room=.2, pump=.25), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), arp=dict(ms=1.5, hp=400, plate=.14, pump=.35), bell=dict(hp=700, lp=12000, plate=.24, echo=.14))
CHECK = [(0, 3, "voice bed"), (3, 11, "drop 1"), (11, 15, "turn"), (15, 19, "dark"), (19, 27, "drop 2"), (27, 31, "peak"), (31, 33, "tag")]
TUNES = ["lead", "low tune", "run"]
RIDES = dict(run=[(0, 0.), (27, -3.), (31, 0.)], runp=[(0, 0.), (27, -2.), (31, 0.)], organ=[(0, 0.), (27, 3.), (31, .5)], stack=[(0, 0.), (27, 3.), (31, .5)], vns=[(0, 0.), (27, 2.), (31, 0.)])      # in the peak the tune stays in front of the running notes
