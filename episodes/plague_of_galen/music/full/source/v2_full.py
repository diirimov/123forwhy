"""V2 THE BLACK FEVER, the whole song: 136 BPM, 136 beats = 60.000 s, a closed loop. Bars 0 to 8 and the opening are the approved preview, note for note; from bar 9 on the song goes its own way with the same instruments:
  0-3 hook | 4-7 its mirror, up a fourth | 8-11 second theme | 12-15 the hook grows higher, a plucked figure in threes joins | 16-19 CALL AND ANSWER: half a bar pipe, half a bar hands, lute and horns, the bass gallops (B, C sharp)
  20-23 THE LIFT: long notes over F sharp and its dark neighbour G | 24-27 CLIMAX: both pipes at once, the hook against its mirror image: they start an octave apart, meet on C sharp and part again | 28-30 the mirror leads, G, a last run | 31 one hit, and a pick-up of the pipe back into the first note"""
import v2_fever as P
from v2_fever import *
NAME = "GALEN_THE_BLACK_FEVER_FULL"; C = Clock(BPM, 10, 32, .5); P.C = C
L_ = dict(P.LEAD)
L_.update({12: "0 3 F#5 1. m | 3 1 D#5 .85 | 4 2 D5 .95 | 6 3 C#5 1. | 9 1 C#5 .8 | 10 1 D5 .85 | 11 1 D#5 .9 | 12 2 F#5 1. | 14 1 G5 .9 | 15 1 G#5 .95",
    13: "0 2 B5 1. m | 2 1 G#5 .85 | 3 1 G5 .85 | 4 2 F#5 .95 | 6 1 D#5 .85 | 7 1 D5 .85 | 8 3 C#5 1. t | 11 1 B4 .8 | 12 2 C#5 .95 g | 14 2 D5 .95 g",
    14: "0 3 F#5 1. m | 3 1 D#5 .85 | 4 2 D5 .95 | 6 2 D#5 .95 | 8 1 F#5 .95 | 9 1 D#5 .85 | 10 1 D5 .85 | 11 1 D#5 .9 | 12 2 F#5 1. | 14 1 G#5 .95 | 15 1 B5 1.",
    15: "0 1 B5 1. | 1 1 G#5 .85 | 2 1 G5 .85 | 3 1 F#5 .9 | 4 1 D#5 .85 | 5 1 D5 .85 | 6 1 C#5 .85 | 7 1 B4 .85 | 8 3 F#4 1. m | 11 1 G4 .8 | 12 1 G#4 .85 | 13 1 B4 .9 | 14 1 C#5 .95 | 15 1 D#5 .95",
    16: "0 1 B5 1. | 1 1 G#5 .85 | 2 2 F#5 .95 | 4 1 D#5 .85 | 5 1 F#5 .9 | 6 2 B5 1. g", 17: "0 1 B5 1. | 1 1 C#6 .95 | 2 2 B5 .95 | 4 1 G#5 .85 | 5 1 G5 .85 | 6 2 F#5 1. g",
    18: "0 1 C#5 .9 | 1 1 D5 .85 | 2 2 D#5 .95 | 4 1 F#5 .9 | 5 1 D#5 .85 | 6 2 C#5 1. g", 19: "0 1 C#5 .9 | 1 1 D5 .85 | 2 1 D#5 .9 | 3 1 F#5 .9 | 4 1 G5 .95 | 5 1 G#5 .95 | 6 3 B5 1. t | 12 1 C#5 .85 | 13 1 D#5 .9 | 14 1 F#5 .95 | 15 1 G#5 1.",
    20: "0 6 F#5 1. m | 6 2 G5 .9 | 8 2 F#5 .95 | 10 2 D#5 .9 | 12 4 C#5 1. t", 21: "0 6 D5 1. m | 6 2 G5 .95 | 8 2 B5 1. | 10 2 G5 .9 | 12 4 D5 1. t", 22: "0 4 F#5 1. m | 4 2 G#5 .95 | 6 2 B5 1. | 8 4 C#6 1. t | 12 2 B5 .95 | 14 2 G#5 .9", 23: "0 3 B5 1. m | 3 3 F#5 .95 | 6 3 D5 .95 | 9 3 B4 .95 | 12 1 C#5 .9 | 13 1 D5 .95 | 14 1 D#5 .95 | 15 1 F#5 1.",
    24: P.LEAD[0].replace("12 3 F#5 1. t", "12 4 F#5 1. t"), 25: "0 2 B5 1. m | 2 1 C#6 .95 | 3 1 B5 .85 | 4 2 G#5 .95 | 6 1 G5 .9 | 7 4 F#5 1. | 12 1 D#5 .85 | 13 1 D5 .85 | 14 1 D#5 .9 | 15 1 F#5 .95", 26: P.LEAD[2], 27: P.LEAD[7],
    28: P.LEAD[4].replace("12 3 C#5 1. t", "12 4 C#5 1. t"), 29: "0 2 D5 1. m | 2 1 G5 .9 | 3 3 B5 1. | 6 2 G5 .95 | 8 1 D5 .85 | 9 1 G5 .9 | 10 1 B5 .95 | 11 1 C#6 .95 | 12 2 B5 1. g | 14 2 G5 .95", 30: "0 1 F#5 1. | 1 1 G5 .85 | 2 1 F#5 .9 | 3 1 D#5 .85 | 4 1 D5 .9 | 5 1 D#5 .85 | 6 1 D5 .85 | 7 1 C#5 .9 | 8 1 B4 .85 | 9 1 C#5 .85 | 10 1 D5 .9 | 11 1 D#5 .9 | 12 2 F#5 1. g | 14 2 G#5 1. g", 31: "0 3 F#5 1. m | 4 1 C#5 .75 | 5 1 D5 .8 | 6 1 D#5 .85 | 7 1 F#5 .9"})
# the second pipe
L2 = {24: "0 3 F#4 1. | 3 1 G#4 .85 | 4 2 B4 .95 | 6 3 C#5 1. | 9 1 C#5 .8 | 10 1 B4 .85 | 11 1 G#4 .9 | 12 4 F#4 1.", 25: "0 2 D5 .95 | 2 1 D#5 .85 | 3 1 D5 .85 | 4 2 B4 .95 | 6 1 B4 .85 | 7 4 C#5 1. | 12 1 G#4 .85 | 13 1 B4 .85 | 14 1 G#4 .85 | 15 1 F#4 .9", 26: "0 3 F#4 1. | 3 1 G#4 .85 | 4 2 B4 .95 | 6 3 C#5 1. | 9 1 B4 .8 | 10 1 G#4 .85 | 11 1 F#4 .9 | 12 1 D#4 .9 | 13 1 F#4 .85 | 14 2 G#4 .95", 27: "0 3 F#4 1. | 3 3 B4 1. | 6 3 D5 1. | 9 3 F#4 1. | 12 4 B4 1. t",
      28: "0 3 C#5 1. | 3 1 B4 .85 | 4 2 G#4 .95 | 6 3 F#4 1. | 9 1 F#4 .8 | 10 1 G#4 .85 | 11 1 B4 .9 | 12 4 C#5 1.", 30: "0 4 F#4 1. | 4 4 B4 .95 | 8 4 F#4 1. | 12 2 C#5 .95 | 14 2 D#5 1."}
# the answers of lute and horns in 16-18
REP = {16: "9 1 B3 .9 | 10 1 D4 .85 | 11 2 F#4 1. | 13 1 G4 .85 | 14 2 F#4 .95", 17: "9 1 B3 .9 | 10 1 D4 .85 | 11 2 F#4 1. | 13 1 G#4 .85 | 14 2 B4 1.", 18: "9 1 C#4 .9 | 10 1 D4 .85 | 11 2 F#4 1. | 13 1 G4 .85 | 14 2 F#4 .95"}
FORM = list(range(12)) + list(range(12, 32)); FORM[:12] = P.FORM[:12]
ROOT = dict(P.ROOT); ROOT.update({16: "B1", 17: "B1", 18: "C#2", 19: "C#2", 21: "G1", 23: "B1", 27: "B1", 29: "G1"})
KP = dict(P.KP); KP.update({15: (0, 4, 8, 11, 14), 23: (0, 3, 6, 9, 12), 27: (0, 3, 6, 9, 12), 29: (0, 4, 8, 14), 31: (0, 4)})
KICKS = [C.t(b, s) for b in range(32) for s in KP.get(FORM[b], (0, 4, 8, 12))]
HORN = {1: ((11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 3: ((8, .9, "F#2 C#3 F#3"), (11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 7: tuple((s, .9, "B2 F#3 B3") for s in (0, 3, 6, 9)) + ((12, 1., "C#3 G#3 C#4"),), 9: ((13, .9, "B2 F#3 B3"), (14, 1., "B2 F#3 B3")),
        11: ((8, .9, "F#2 C#3 F#3"), (11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 13: ((11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 15: ((8, .9, "F#2 C#3 F#3"), (11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 16: ((11, .9, "B2 F#3 B3"),), 17: ((11, .9, "B2 F#3 B3"), (14, 1., "B2 F#3 B3")), 18: ((11, .9, "C#3 G#3 C#4"),), 19: ((9, .9, "C#3 G#3 C#4"), (10, .8, "C#3 G#3 C#4"), (12, 1., "C#3 G#3 C#4")),
        21: ((0, 1., "G2 D3 G3"), (6, .8, "G2 D3 G3")), 23: tuple((s, .95, "B2 F#3 B3") for s in (0, 3, 6, 9)) + ((12, 1., "C#3 G#3 C#4"),), 24: ((0, 1., "F#2 C#3 F#3"),), 25: ((11, .9, "F#2 C#3 F#3"), (14, 1., "G2 D3 G3")), 27: tuple((s, 1., "B2 F#3 B3") for s in (0, 3, 6, 9)) + ((12, 1., "C#3 G#3 C#4"),), 29: ((0, 1., "G2 D3 G3"), (3, .8, "G2 D3 G3"), (6, .9, "G2 D3 G3")), 31: ((0, 1., "F#2 C#3 F#3"),)}
def pipes(B, bus, b, tx, idx, g=1.):
    q = ornament(line(C, b, tx), nb); cut = [j for j in range(1, len(q)) if q[j]["t"] - q[j - 1]["t"] - q[j - 1]["d"] > .05]
    for a, z in zip([0] + cut, cut + [len(q)]): y = aulos(q[a:z], idx); B.add(bus, y if b < 11 else .66 * y + .34 * bw(y, "low", 3000, 2, True), q[a]["t"], g)       # from bar 11 on the reed is a little softer on top: many more notes, two pipes


def play():
    B = Bus(C.n); k = kick(51., 105, 380, .018, .005, .050, .055, .28, 2.1, .40, .22, "g2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(32):
        f = FORM[b]; r = nn(ROOT.get(f, "F#1")); kk = KP.get(f, (0, 4, 8, 12)); last = b == 31; N16 = range(8 if last else 16)
        for s in N16:
            if s in kk or last: continue
            m = r; g = s % 4; v = (.8, .78, 1., .88)[g]
            if 16 <= b <= 18:                                                                           # the gallop: two sixteenths and a breath
                if g == 1: continue
                if s in (7, 11): m = r + 12
                if s == 15: m = r + 7
                B.add("bass", roller(m, C.d(b, s, 1.3 if g == 2 else .84), v=v, fc=250., env=2000. + 400 * (g == 2), dec=.050), C.t(b, s)); continue
            if s in (7, 11): m = r + 12
            if b % 2 and s in (13, 14) and b not in (21, 29): m = r + 1
            if b % 4 == 2 and s == 10: m = r + 9 - 12 * (r > 32)
            if b >= 20 and s == 15 and b % 2 == 0: m = r + 12
            up = 1.25 if 24 <= b < 31 else 1.
            B.add("bass", roller(m, C.d(b, s, .84), v=v, fc=(210. + 20 * (b % 4)) * up, env=(1500. + 500 * (s % 8 == 6)) * up, dec=.034 + .012 * (s % 8 == 6)), C.t(b, s))
        if last: B.add("bass", roller(r, C.d(b, 0, 5), v=1., fc=300., env=2200., dec=.10), C.t(b, 0))
        for s in (4,) if last else (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=1.), C.t(b, s))
        if b % 4 == 3 and not last: [B.add("clap", clap(b + s, v), C.t(b, s)) for s, v in ((14, .5), (15, .7))]
        if b in (19, 23): [B.add("clap", clap(b + s, .35 + .045 * (s - 8)), C.t(b, s)) for s in range(8, 16) if s not in (12, 14, 15)]
        for s in N16:
            v = (.42, .55, 0., .62)[s % 4]
            if last and s > 3: v = 0.
            if v: B.add("hats", st(hat(v, s + b, tone=1.12), -.3 + .5 * (s % 4 == 3)), C.t(b, s))
            if s % 4 == 2 and not (last and s > 3): B.add("hats", st(hat(.9, s + b, True, 1.12), .15), C.t(b, s))
        dg = ("...7..5.7..5..7.", "..67..5.7..5.677", "...7..5.7..5..7.", ".6.7.67.7..7..7.")[b % 4] if b < 12 or 24 <= b < 31 else ("..57..7.7.57..7.", ".67..57.7..57.77", "..57..7.7.57..7.", ".67.7.677.7.7777")[b % 4] if not last else "7..67.78"
        for s, v in grid(dg): B.add("darb", st(darbuka(v, s + b, "d" if s in (0, 3, 8, 11) else "t", 1), (-.35, .3)[s % 2]), C.t(b, s))
        if not last:
            for s, v in grid((".5..45.5.4..4.54", ".5..45.5.4.545..")[b % 2]): B.add("darb", st(darbuka(v, s + b + 3, "k", 2), .5), C.t(b, s))
            for s, v in grid("..6...6...6...6." if b < 20 else "4.6.4.6.4.6.4.67"): B.add("riq", st(riq(v, s + b), -.5), C.t(b, s))
        if f == 1 or b == 9:
            if f == 1:
                for s, v, q in ((11, .9, "d"), (12, .6, "k"), (13, .95, "t"), (14, .7, "k"), (15, .9, "t")): B.add("solo", st(darbuka(v, s, q, 0), (-.5, .5)[s % 2]), C.t(b, s))
        if 16 <= b <= 19:                                                                               # the hands answer the pipe
            for s, v, q in {0: ((8, .95, "d"), (9, .6, "k"), (10, .8, "t"), (12, .9, "d"), (13, .7, "t"), (15, .8, "t")), 1: ((8, .95, "d"), (10, .9, "d"), (11, .7, "t"), (12, .6, "k"), (13, .9, "t"), (14, .6, "k"), (15, .95, "t")), 2: ((8, .95, "d"), (9, .7, "t"), (11, .9, "d"), (12, .7, "t"), (14, .9, "d"), (15, .7, "t")), 3: ((9, .95, "d"), (10, .8, "t"), (11, .7, "k"), (12, .95, "d"), (13, .8, "t"), (14, .9, "t"), (15, 1., "t"))}[b % 4]: B.add("solo", st(darbuka(v, s + b, q, 0), (-.5, .5)[s % 2]), C.t(b, s))
        pipes(B, "lead", b, L_[f], b)
        if 4 <= b < 16 or 24 <= b < 31:
            for i, e in enumerate(line(C, b, L_[f])): B.add("edge", pandura(e["m"], min(e["d"], .2), e["v"], i + b, ring=.14), e["t"])
        if f in L2 and b >= 24: pipes(B, "lead2", b, L2[f], b + 5)
        for i, e in enumerate(line(C, b, REP.get(f, ""))): B.add("reply", pandura(e["m"], e["d"], e["v"], i + b, ring=.3), e["t"]); B.add("reply", pandura(e["m"] + 12, e["d"], e["v"] * .5, i + b + 2, ring=.24), e["t"])
        if 12 <= b < 16 or 20 <= b < 31:                                                                # a plucked figure of three notes that walks across the four beats
            fig = {"F#1": "F#4 C#5 D5", "G1": "G4 D5 B4", "B1": "F#4 B4 D5", "C#2": "G#4 C#5 F#5"}[ROOT.get(f, "F#1")].split()
            for s in range(16):
                if (s + 16 * (b % 3)) % 3 == 2 and (b < 24 or s % 4 == 2): continue
                j = (s + 16 * b) % 3; B.add("ost", st(lyre_mute(nn(fig[j]) + (12 if b >= 24 and s % 6 == 0 and nn(fig[j]) < 72 else 0), (.95, .6, .75)[j], s + b), (-.6, .1, .6)[j]), C.t(b, s))
        for s, v in grid("" if last else "..7..7....7..7.." if b % 2 == 0 else "..7..7...7..7.7."): B.add("stab", stab([r + 24, r + 31, r + 36] if s % 8 != 5 else [r + 25, r + 32, r + 37], .07, v, 3200., .05, 380.), C.t(b, s))
        for s, v, x in HORN.get(f, ()): B.add("horn", cornu(ns(x), C.d(b, s, 1.6 if not last else 4), v, b + s, 2600., 1.8), C.t(b, s))
        if b % 8 == 0 or b in (12, 20, 28, 31): B.add("cym", crash(.9 if b % 8 == 0 or b == 31 else .6), C.t(b, 0))
    for b in range(32): B.add("drone", drone(nn(ROOT.get(FORM[b], "F#1")) + 24, C.d(b, 0, 16 if b < 31 else 8), b), C.t(b))
    P.opening(B); return B


SPEC = dict(P.SPEC); SPEC.update({"lead2": dict(l=-15.2, soft=10, hp=260, eq=(("peak", 650, .8, 1.), ("peak", 1900, .8, -4.), ("highshelf", 4200, .7, -6.)), dip=(.2, .02, .06), hall=-14, echo=-19, win=(24, 29)), "reply": dict(l=-14.0, soft=10, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14, hall=-17, dip=(.2, .02, .06), win=(16, 19)), "ost": dict(l=-24.0, hp=330, eq=(("highshelf", 5000, .7, -4.),), room=-13, dip=(.25, .02, .08), win=(12, 16))})
