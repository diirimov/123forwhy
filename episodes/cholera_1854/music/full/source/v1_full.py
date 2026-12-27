"""THE POISONED WALTZ, the whole song: 134 BPM, G sharp minor, 60.000 s = 134 beats exactly (9 of opening, 31 bars, one last beat).
Bars 0-7 are the approved score, note for note (v1_waltz.py, imported, not copied). Then:
  8-11   the hook again, violas and cellos dig in on the off-beats           18.4 s
  12-15  a second tune: the couple climbs the stairs, darker chords          25.5 s
  16     one bar of run-up, everybody in unison, half a beat of air          32.7 s
  17-24  THE SECOND DROP: the hook in three registers, then a richer version 34.5 s
  25-30  the turning variation over the full band, the last run              48.8 s
  31     one last step on G sharp, so that the first beat can follow again   59.55 s"""
from ch import *
import v1_waltz as V
NAME, BPM = "CHOLERA_FULL_SOUNDTRACK_V1", 134
C = Clock(BPM, 9, 32, .53); GAP, LUFS = V.GAP, V.LUFS
END, LAST = 60., 31                                                      # seconds; the bar of the last step
TURN, DROP2 = 16, 17
LEAD = {**V.LEAD,
    8: "0 3 E5 1. | 4 1 C#5 .7 | 5 1 E5 .8 | 6 3 G#5 1. | 10 1 E5 .7 | 11 1 G#5 .8 | 12 3 C#6 1.",
    9: "0 3 E6 1. | 4 1 A5 .75 | 5 1 C#6 .8 | 6 3 D#6 1. | 10 1 A5 .75 | 11 1 C#6 .8 | 12 2 B5 1. | 14 2 A5 .9",
    10: "0 3 G#5 1. | 4 1 E5 .7 | 5 1 B5 .8 | 6 3 A#5 1. | 10 1 G5 .75 | 11 1 A#5 .8 | 12 3 D#6 1.",
    11: "0 3 C#6 1. | 4 1 G5 .75 | 5 1 A#5 .8 | 6 3 E6 1. | 10 1 D#6 .8 | 11 1 A#5 .8 | 12 2 C#6 1. | 14 2 G5 .9",
    12: "0 2 D#5 1. | 2 2 G5 .9 | 4 2 A#5 1. | 6 2 C#6 .9 | 8 1 E6 1. | 9 1 D#6 .85 | 10 1 C#6 .9 | 11 1 D#6 .9 | 12 2 G5 1.",
    13: "0 2 B5 1. | 2 1 C#6 .75 | 3 1 B5 .8 | 4 1 D#5 .75 | 5 1 G#5 .8 | 6 3 A#5 1. | 10 1 D#5 .75 | 11 1 G#5 .8 | 12 2 G5 1. | 14 2 A#5 .9",
    14: "0 2 G#5 1. | 2 1 B5 .75 | 3 1 G#5 .8 | 4 1 E5 .75 | 5 1 G#5 .8 | 6 3 A#5 1. | 10 1 G5 .8 | 11 1 A#5 .8 | 12 3 C#6 1.",
    15: "0 2 E6 1. | 2 1 D#6 .75 | 3 1 E6 .8 | 4 1 G#5 .75 | 5 1 C#6 .8 | 6 3 B5 1. | 10 1 E5 .75 | 11 1 G#5 .8 | 12 2 A5 1. | 14 2 C#6 .9",
    16: "0 2 A#5 1. | 2 1 G5 .75 | 3 1 A#5 .8 | 4 2 D#6 .95 | 6 3 C#6 1. | 10 1 A#5 .8 | 11 1 G5 .75 | 12 3 G#5 1.",
    17: "0 1 G5 1. | 1 1 A#5 .8 | 2 1 C#6 .85 | 3 1 E6 .9 | 4 2 D#6 1. | 6 1 A#5 .9 | 7 1 C#6 .8 | 8 1 D#6 .85 | 9 1 E6 .9 | 10 2 C#6 1. | 12 1 A#5 .9 | 13 1 C#6 .85 | 14 1 A#5 .9 | 15 1 G5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7,  0, 1, 2, 3, 8, 9, 10, 11,  12,  0, 1, 2, 3, 13, 14, 15, 16,  4, 5, 6, 7, 0, 17, 0]
HARM = {**V.HARM, 8: "C#2 C#2", 9: "A1 A1", 10: "E2 D#2", 11: "D#2 D#2", 12: "D#2 D#2", 13: "G#1 G#1", 14: "E2 D#2", 15: "C#2 C#2", 16: "D#2 G#1", 17: "D#2 D#2"}
AT = {**V.AT, 16: 12}
REPLY = {**V.REPLY, 9: "", 11: "", 14: "", 16: "13 1 B4 .7 | 14 1 D#5 .8 | 15 1 G5 .9"}
CELLO = {**V.CELLO, 8: "0 8 G#3 | 8 8 E4", 9: "0 8 A3 | 8 8 E4", 10: "0 6 E4 | 6 10 G4", 11: "0 8 A#3 | 8 8 C#4", 13: "0 8 D#4 | 8 8 E4", 14: "0 6 E4 | 6 10 D#4", 15: "0 8 G#4 | 8 8 E4", 16: "0 12 G4 | 12 4 G#4", 17: "0 8 G4 | 8 8 A#4"}
# a long line high above, only after the second drop: it moves where the hook stands still
SKY = {0: "0 8 D#6 | 8 8 E6", 1: "0 6 E6 | 6 10 C#6", 2: "0 8 E6 | 8 8 G#5", 3: "0 12 G5 | 12 4 B5", 13: "0 8 D#6 | 8 8 E6", 14: "0 6 B5 | 6 10 G5", 15: "0 8 G#5 | 8 8 E6", 16: "0 12 C#6 | 12 4 B5", 4: "0 8 B5 | 8 8 G#5", 5: "0 6 B5 | 6 10 G5", 6: "0 8 A5 | 8 8 E6", 7: "0 16 G5", 17: "0 16 G5"}
TUNE = V.TUNE
KICKS = [C.t(b, s) for b in range(LAST) for s in ((0, 4, 8, 12) if b != TURN else (0, 4, 8))] + [C.t(LAST, 0)]


def play():
    B = Bus(C.n); k = kick(49, 100, 320, .024, .006, .085, .080, .44, 1.8, .34, .25, "c1"); CH = V.CHORD
    for t in KICKS: B.add("kick", k, t)
    for b in range(LAST):
        f = FORM[b]; r = HARM[f].split(); a, c = nn(r[0]), nn(r[1]); nx = nn(HARM[FORM[b + 1]].split()[0]); two = b >= 2; three = 4 <= b < 8 or b >= DROP2; full = b >= DROP2; mid = 8 <= b < TURN; turn = b == TURN
        w = lambda s: int(s >= AT.get(f, 6)); R = lambda s: (a, c)[w(s)]
        P = ((2, 1.7, 0, 12, .95), (5, .8, 12, None, .7), (6, 1.7, 0, None, 1.), (10, 1.7, 0, None, .95), (13, .8, 12, None, .75), (14, 1.8, 0, 99, 1.)) if b % 2 == 0 else ((2, 1.7, 0, None, .95), (6, 1.7, 0, 12, 1.), (9, .8, 12, None, .75), (10, 1.7, 0, None, .95), (13, .8, 7, None, .8), (14, 1.8, 0, 99, 1.))
        if turn: P = ((2, 1.7, 0, None, .95), (6, 1.7, 0, None, 1.), (10, 1.7, 0, None, 1.), (12, 1.6, 0, None, 1.))
        P = [(s, l, R(s) + o, (nx if nx != R(s) else R(s) + 12) if to == 99 else R(s) + to if to else None, v) for s, l, o, to, v in P]
        for s, l, m, to, v in P:
            B.add("bass", elastic(m, C.d(b, s, l) * .88, to, None, v, 2.6, .06, .5, .9, 1.9), C.t(b, s))
            if full: B.add("bass_hi", elastic(m + 12, C.d(b, s, l) * .8, to and to + 12, None, v, 3.4, .05, .7, .0, 2.4), C.t(b, s))
        if not turn:
            for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.8), C.t(b, s))
            for s, v in grid("...3..2...4..3.5" if b % 4 != 3 else "...3..2...4..456"): B.add("ghost", st(kit("rope", v, s + b, 1, 140, .06), .2), C.t(b, s))
        else:                                                           # the run-up: claps on every beat, the rope drum rolls, then half a beat of nothing
            for s in (0, 4, 8, 10, 12): B.add("clap", clap(b * 2 + s, .7 + .025 * s, snare=.8), C.t(b, s))
            for s in range(13): B.add("roll", st(kit("rope", .35 + .05 * s, s, 1, 130, .09), (-.2, .2)[s % 2]), C.t(b, s))
        for s in range(16):
            if turn and s > 12: break
            v = (.55, .22, 0., .34)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.9, s + b, True), .2), C.t(b, s))
            if two: B.add("shaker", st(shaker((.45, .3, .8, .4)[s % 4], s + b), .5), C.t(b, s) - .005)
            if full and s % 2 == 0: B.add("tamb", st(kit("tamb2", (.5, 0, .9, 0)[s % 4], s + b, 0, 2500, .05), -.5), C.t(b, s))
        if not turn:
            for s, v in grid("6..4.36..4.36..4"): B.add("shoes", st(kit("heel", v, s + b, 2), (-.45, .45)[s % 2]), C.t(b, s))
        if two and not turn:
            for s, v in grid("......8.....8..." if b % 2 else "......8........."): B.add("tri", st(kit("tri", v, b, 0, 2000, .16), .55), C.t(b, s))
        for s in (2, 4, 8, 10, 14):
            if turn and s > 10: continue
            for j, x in enumerate(CH[r[w(s)]].split()): B.add("pno", upright(nn(x), .11, (.85 if s in (2, 8, 14) else .65), s + j, 11.), C.t(b, s) + .004 * j)
        for s in (0, 6, 12): m = R(s) + 12; B.add("pno", upright(m, .16, .75, s, 9.), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", violins(e["m"], e["d"] * .8, e["v"], b * 3 + i, long=.12 if e["l"] >= 3 else 0.), e["t"] - .006)
            B.add("lead_p", upright(e["m"] - 12, e["d"] * .7, e["v"], b + i, 8., oct=.55), e["t"])
            if three and e["l"] >= 2: B.add("lead2", violins(V.thirds(e["m"], r[w(e["s"])]), e["d"] * .8, e["v"], b + i, solo=.4), e["t"])
            if full or turn: B.add("lead_lo", low_strings([e["m"] - 12], e["v"], b + i, max(e["d"] * .8, .12)), e["t"] - .008)
        for i, e in enumerate(line(C, b, REPLY.get(f, ""))): B.add("reply", upright(e["m"] + 12, .14, e["v"], i, 14.), e["t"]); B.add("reply", upright(e["m"], .14, e["v"] * .8, i, 14.), e["t"])
        if two and not turn:
            for y, t in bowed("kc_su", [dict(e, d=e["d"] * .98) for e in line(C, b, CELLO[f])], b): B.add("cello", st(y, -.35), t)
            for s, v in grid("..6..6....6..6.5"):
                x = CH[r[w(s)]].split(); B.add("pizz", st(pizz(nn(x[(s + b) % 3]) + 12, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s))
        if mid or full:                                                 # violas and cellos knock on the third and the last quarter of the figure
            for s, v in ((3, .7), (9, .8), (13, .9)) if b % 2 == 0 else ((3, .7), (9, .8), (13, .7), (15, .9)): B.add("stab", low_strings([nn(x) for x in CH[r[w(s)]].split()], v, s + b), C.t(b, s) - .008)
        if full:
            for y, t in bowed("vn_su", line(C, b, SKY[f]), b, vib=.10): B.add("sky", st(y, -.55), t)
            for y, t in bowed("vn_su", line(C, b, SKY[f]), b + 1, vib=.12): B.add("sky", st(y, .55), t + .012)
        if b in (11, 15, 24): B.add("sw", swell(C.beat, 1., 2), C.t(b, 12))
    B.add("impact", boom(51.9, .8), C.t(0)); B.add("impact", crash(.45), C.t(0))
    B.add("impact2", boom(51.9, .9), C.t(DROP2)); B.add("impact2", crash(.55, 1), C.t(DROP2)); B.add("impact2", crash(.3, 2), C.t(25)); B.add("impact2", crash(.22, 3), C.t(8))
    # the last step: everybody on G sharp; it rings for one beat and the opening waltz may enter again
    t = C.t(LAST); B.add("bass", elastic(nn("G#1"), .40, v=1., idx=2.6), t); B.add("clap", clap(3, 1.), t); B.add("impact2", boom(51.9, .5), t); B.add("impact2", crash(.35, 1), t)
    for m, v in (("G#5", 1.), ("B5", .7), ("D#5", .7)): B.add("lead", violins(nn(m), .30, v, 5, long=.12), t - .006)
    for m in ("G#3", "B3", "D#4", "G#4"): B.add("lead_p", upright(nn(m), .42, .8, 1, 9.), t)
    B.add("lead_lo", low_strings([nn("G#4"), nn("D#4")], 1., 2, .30), t - .008)
    V.opening(B); return B


SPEC = {**V.SPEC, "bass_hi": dict(l=-25, hp=150, dip=(.92, .055, .06), eq=(("highshelf", 2500, .7, -4.),)), "tamb": dict(l=-34, hp=3000, room=-16), "roll": dict(l=-23, hp=120, room=-12),
    "lead_lo": dict(l=-18.5, soft=10, hp=200, room=-15, hall=-18, dip=(.15, .02, .06), eq=(("peak", 350, .8, -2.), ("highshelf", 5000, .7, -3.))), "stab": dict(l=-25, hp=200, room=-13, hall=-18, dip=(.2, .02, .06)), "sky": dict(l=-25, hp=500, hall=-9, dip=(.35, .03, .15), eq=(("highshelf", 6000, .7, -3.),)), "impact2": dict(l=-21, hp=32)}
