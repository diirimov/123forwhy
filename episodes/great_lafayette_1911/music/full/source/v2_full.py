"""THE MAGICIAN'S DANCE, the complete song: 60.000 s = 132 beats at 132 BPM. Bars -3 to 5 (0 to 15 s) are the approved preview (v2_magician.py, not touched); the rest grows out of the same question and the same answers.
  bars  0-7    A, B      the approved tune: the piano asks, trumpet and saxophone answer; then the brass asks
  bars  8-11   A2        the question again, both horns answer in two voices, higher
  bars 12-15   VANISH    the piano is gone. Plucked strings over a pedal bass; their long note sinks in semitones (G, F#, F, E)
  bars 16-19   REVEAL    the brass sings over a bass that climbs in semitones (C, C#, D, Eb)
  bars 20-23   FIRE      stop-time hits, toms, the flat second (A flat)
  bars 24-29   A3, B3    everything, a semitone higher
  bar  30      one hit, a wink of the piano, a snap of the fingers: three beats, and the first beat of the song is the fourth: it loops"""
import v2_magician as A
from v2_magician import *
from laf import *
NAME, BARS = "LAFAYETTE_V2_FULL_60S", 31
C = Clock(BPM, 9, BARS, .61); END = 60.0
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 7, 30]
TR = [1 if 24 <= b <= 30 else 0 for b in range(BARS)]
CALL = {**A.CALL, 8: A.CALL[0], 9: A.CALL[1], 10: A.CALL[2], 11: "0 1 D5 1. | 1 2 Bb4 .85 | 3 3 G4 1. | 10 1 Bb4 .75 | 11 1 A4 .8 | 12 1 Bb4 .85 | 13 1 D5 .9 | 14 2 G5 1.",
        12: "", 13: "", 14: "", 15: "12 1 D4 .8 | 13 1 F#4 .85 | 14 1 A4 .9 | 15 1 C5 .95", 16: "8 1 Eb5 .8 | 9 1 G5 .85 | 10 1 A5 .9", 17: "8 1 E5 .8 | 9 1 G5 .85 | 10 1 Bb5 .9", 18: "8 1 D5 .8 | 9 1 G5 .85 | 10 1 Bb5 .9", 19: "",
        20: "0 1.2 G4 1. | 3 1.2 G4 1. | 6 1.4 Bb4 1. | 8 1 D5 .9 | 10 1 Db5 .9 | 11 2 C5 1. | 14 1.6 Bb4 .95", 21: "0 1.2 Ab4 1. | 3 1.2 Ab4 1. | 6 1.4 C5 1. | 8 1 Eb5 .9 | 10 1 D5 .9 | 11 2 C5 1. | 14 1.6 Ab4 .95",
        22: "0 1.2 G4 1. | 3 1.2 G4 1. | 6 1.4 Bb4 1.", 23: "0 1.2 Ab4 1. | 3 1.2 C5 1. | 6 1.4 Eb5 1. | 8 1 G5 .9 | 10 1 Bb5 .9 | 11 2 Db6 1. | 14 2 Bb5 1.", 30: "0 1.4 G4 1. | 5 1 D5 .8 | 6 2 E5 .9"}
REPLY = {**A.REPLY, 8: "9 1 D5 .8 | 10 1 E5 .85 | 11 2.6 Bb5 1. <A5 ~ | 14 1.6 G5 .95", 9: "9 1 Db5 .8 | 10 1 Eb5 .85 | 11 2.6 Bb5 1. <A5 ~ | 14 1.6 G5 .95", 10: A.REPLY[2], 11: "5 1 D5 .8 | 6 1 E5 .85 | 7 3 G5 1. <F#5 ~",
         12: "11 1 D5 .8 | 12 1 Bb4 .85 | 14 1.6 G4 .95", 13: "11 1 D5 .8 | 12 1 Bb4 .85 | 14 1.6 F#4 .95", 14: "11 1 D5 .8 | 12 1 Bb4 .85 | 14 1.6 F4 .95", 15: "11 1 D5 .8 | 12 2 E5 .9 | 14 2 F#5 1. <F5",
         16: "0 2 Eb5 1. | 2 1 Eb5 .8 | 3 3 G5 1. <F#5 ~ | 6 1 A5 .85 | 7 3.6 G5 1. ~ | 11 1 Eb5 .8 | 12 2 C5 .9 | 14 2 Eb5 .9", 17: "0 2 E5 1. | 2 1 E5 .8 | 3 3 G5 1. <F#5 ~ | 6 1 Bb5 .9 | 7 3.6 G5 1. ~ | 11 1 E5 .8 | 12 2 C#5 .9 | 14 2 E5 .9",
         18: "0 2 G5 1. | 2 1 G5 .8 | 3 3 Bb5 1. <A5 ~ | 6 1 A5 .85 | 7 3.6 G5 1. ~ | 11 1 D5 .8 | 12 2 Bb4 .9 | 14 2 D5 .9", 19: "0 2 G5 1. | 2 1 G5 .8 | 3 4 Bb5 1. <A5 ~ | 8 2 A5 1. | 10 1 F#5 .85 | 11 2 D5 1. | 14 1.6 C5 .95 f",
         20: "0 1.2 D5 1. | 3 1.2 D5 1. | 6 1.4 D5 1. | 11 2 G5 1. <F#5 ~ | 14 1.6 E5 .95", 21: "0 1.2 Eb5 1. | 3 1.2 Eb5 1. | 6 1.4 Eb5 1. | 11 2 Gb5 1. <F5 ~ | 14 1.6 Eb5 .95",
         22: "0 1.2 D5 1. | 3 1.2 D5 1. | 6 1 G5 .9 | 7 5 Bb5 1. <A5 ~ | 13 1 G5 .85 | 14 1.6 D5 .95", 23: "0 1.2 Eb5 1. | 3 1.2 Gb5 1. | 6 1.4 Ab5 1. | 8 1 G5 .9 | 10 1 G5 .9 | 11 4.5 Bb5 1. <A5 ~", 30: "0 1.6 E5 1. f"}
WHO = {**A.WHO, 8: ("tpt", "sax6"), 9: ("tpt", "sax6"), 10: ("tpt", "sax"), 11: ("tpt",), 12: ("sax",), 13: ("sax",), 14: ("sax",), 15: ("sax", "tpt"), **{k: ("tpt", "sax") for k in (16, 17, 18, 19, 20, 21, 22, 23, 30)}}
SIXTH = {8: "9 1 Bb4 .8 | 10 1 Bb4 .85 | 11 2.6 D5 1. <C#5 ~ | 14 1.6 Bb4 .95", 9: "9 1 Bb4 .8 | 10 1 Bb4 .85 | 11 2.6 Db5 1. <C5 ~ | 14 1.6 Bb4 .95"}                                       # the saxophone under the trumpet
PLUCK = {12: "2 1 Bb4 .9 | 3 2 D5 1. | 6 1 Bb4 .85 | 7 4 G5 1.", 13: "2 1 Bb4 .9 | 3 2 D5 1. | 6 1 Bb4 .85 | 7 4 F#5 1.", 14: "2 1 Bb4 .9 | 3 2 D5 1. | 6 1 Bb4 .85 | 7 4 F5 1.", 15: "2 1 Bb4 .9 | 3 2 D5 1. | 6 1 Bb4 .85 | 7 3 E5 1."}
SHELL = {**A.SHELL, "C#o": "G3 C#4 E4", "GmD": "G3 Bb3 D4", "Ab7": "Ab3 C4 Gb4", "Gp": "G3 Bb3 D4"}
CH = {**A.CH, "C#o": "G3 Bb3 E4", "GmD": "Bb3 D4 G4", "Ab7": "Ab3 C4 Gb4", "Gp": "Bb3 D4 G4"}
HARM = {**A.HARM, 8: "Gm Gm", 9: "Eb7 Eb7", 10: "D7 D7", 11: "Gm Gm", 12: "Gp Gp", 13: "Gp Gp", 14: "Gp Gp", 15: "Gm D7", 16: "Cm Cm", 17: "C#o C#o", 18: "GmD GmD", 19: "Eb7 D7", 20: "Gm Gm", 21: "Ab7 Ab7", 22: "Gm Gm", 23: "Ab7 Eb7", 30: "Gm Gm"}
_G = "2 .9 G1 1. | 3 .9 G2 .8 | 6 1.7 G1 1. | 9 .9 F1 .8 | 10 1.7 G1 .95 | 13 .9 {a} .85 | 14 1.9 {b} 1."
BASS = {**A.BASS, 8: A.BASS[0], 9: A.BASS[1], 10: A.BASS[2], 11: "2 1.7 G1 1. | 5 .9 Bb1 .8 | 6 1.7 D2 .95 | 10 .9 G2 .95 | 11 .9 F2 .85 | 13 2.7 D2 1. >G1",
        12: _G.format(a="Bb1", b="D2"), 13: _G.format(a="Bb1", b="D2"), 14: _G.format(a="Bb1", b="D2"), 15: "2 .9 G1 1. | 3 .9 G2 .8 | 6 1.7 G1 1. | 10 1.7 D2 .95 | 13 .9 A1 .85 | 14 1.9 B1 1. >C2",
        16: "2 1.7 C2 1. | 5 .9 G1 .8 | 6 1.7 C2 .95 | 10 1.7 Eb2 .9 | 13 .9 C2 .85 | 14 1.9 C2 1. >C#2", 17: "2 1.7 C#2 1. | 5 .9 G1 .8 | 6 1.7 C#2 .95 | 10 1.7 E2 .9 | 13 .9 C#2 .85 | 14 1.9 C#2 1. >D2",
        18: "2 1.7 D2 1. | 5 .9 G1 .8 | 6 1.7 D2 .95 | 10 1.7 G2 .9 | 13 .9 D2 .85 | 14 1.9 D2 1. >Eb2", 19: "2 1.7 Eb2 1. | 5 .9 Bb1 .8 | 6 1.7 Eb2 .95 | 10 .9 D2 .95 | 11 .9 D2 .8 | 13 2.7 F#1 1. >G1",
        20: "2 .9 G1 .9 | 3 1.8 G1 1. | 6 1.7 Bb1 1. | 10 .9 G1 .9 | 11 1.6 G2 1. | 13 2.7 G1 1. >Ab1", 21: "2 .9 Ab1 .9 | 3 1.8 Ab1 1. | 6 1.7 C2 1. | 10 .9 Ab1 .9 | 11 1.6 Ab2 1. | 13 2.7 Ab1 1. >G1",
        22: "2 .9 G1 .9 | 3 1.8 G1 1. | 6 1.7 Bb1 1. | 10 .9 G1 .9 | 11 1.6 G2 1. | 13 2.7 G1 1. >Ab1", 23: "2 .9 Ab1 .9 | 3 1.8 Ab1 1. | 6 1.4 C2 1. | 10 .9 Eb2 .9 | 11 1.6 Eb2 1. | 13 2.7 Bb1 1. >Ab1", 30: "2 3 G1 1."}
KICKS = [C.t(b, s) for b in range(BARS) for s in ((0, 4, 8, 12) if b < 30 else (0,))]
FIRE, VAN, REV = (20, 21, 22, 23), (12, 13, 14, 15), (16, 17, 18, 19)


def play():
    B = Bus(C.n); k = kick(49., 95, 320, .026, .006, .080, .076, .40, 1.8, .30, .25, "l2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(BARS):
        f = FORM[b]; tr = TR[b]; H = HARM[f].split(); swap = f in (4, 5, 6) or f in REV; end = f == 30
        def L(tx): return [dict(e, m=e["m"] + tr, frm=None if e["frm"] is None else e["frm"] + tr, to=None if e["to"] is None else e["to"] + tr) for e in line(C, b, tx)]
        nx = TR[b + 1] - tr if b + 1 < BARS else 0
        for i, e in enumerate(L(BASS[f])):
            to = e["to"] + nx if e["to"] is not None and nx else e["to"]; B.add("bass", elastic(e["m"], e["d"] * .92, to, None, e["v"], idx=2.1, tau=.085, floor=.45, sub=1.15), e["t"]); B.add("wood", st(stand(e["m"], e["d"] * .9, e["v"], i + b)), e["t"] - .004)
        q = L(CALL[f])
        for i, e in enumerate(q): ask(B, "lead" if not swap else "answer", e, i + b * 2)
        q = L(REPLY[f])
        for w in WHO[f]:
            z = q if w != "sax6" else L(SIXTH[f]); B.add("horn", st(horn(z, w[:3], b), -.28 if w == "tpt" else .28), z[0]["t"] - .008, 1. if w == "tpt" else .95)
        if b >= 24 and b < 28 and f != 2: z = [dict(e, m=e["m"] - 12 if f != 3 else e["m"] - 5) for e in q]; B.add("saw", st(np.zeros(8)), 0)                                                 # (kept silent: the last chorus is thick enough)
        if swap: [B.add("saw", saws(e["m"], e["d"] * .8, e["v"], e["frm"], 480, 2600, .10, .25), e["t"]) for e in q]
        elif f in FIRE: [B.add("saw", saws(e["m"] - 12, e["d"] * .8, e["v"], None, 480, 2600, .08, .25), e["t"]) for e in L(CALL[f])]
        elif f != 7: [B.add("saw", saws(e["m"], e["d"] * .8, e["v"], None, 480, 2400, .08, .25), e["t"]) for e in L(CALL[f]) if e["s"] < 9]
        if f in PLUCK:
            for i, e in enumerate(L(PLUCK[f])):
                for o, g in ((0, 1.), (-12, .8)): B.add("pluck", pizz(e["m"] + o, e["v"], i + b), e["t"] - .006, g)
                B.add("pluck", saws(e["m"], e["d"] * .8, e["v"], None, 420, 1900, .10, .2), e["t"], .55)
        G = {0: "......7.......8.", 1: "......7.......8.", 2: "......7...8...8.", 3: "..8...7.......8.", 7: "8..8..8...8..8..", 8: "......7.......8.", 9: "......7.......8.", 10: "......7...8...8.", 11: "..8...7...7...8.", 12: "..............6.", 13: "..............6.", 14: "..............6.", 15: "..........7...8.",
             19: "..7....8..7...8.", 20: "8..8..8....8..7.", 21: "8..8..8....8..7.", 22: "8..8..8....8..7.", 23: "8..8..8...8.8.8.", 30: "9..............."}
        for s, v in grid(G.get(f, "..7....8..7...8.")): B.add("shell", shells([x + tr for x in ns(SHELL[H[s // 8]])], .09, v, s + b), C.t(b, s) - .008)
        for s, v in grid("................" if f in (7, 12, 13, 14, 30, *FIRE) else "..8...7...8...7."):
            for j, x in enumerate(ns(CH[H[s // 8]])): y, o = piano(x + tr, .08, v, s + j, 0., .07); B.add("comp", y, C.t(b, s) + o + .004 * j)
        A_ = [x + tr for x in ns(CH[H[0]])]; L_ = [A_[0] + 12, A_[1] + 12, A_[2] + 12, A_[1] + 12]
        for s, v in grid("................" if f in VAN[:3] or end else "7..5.56...5.7.5." if not swap else "7.57.57.7.57.576"): x = L_[(s * 3 // 2 + b) % 4]; B.add("pizz", st(pizz(x, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s) - .006)
        if end: B.add("snap", clap(9, 1., .0, .0, 0., 1.), C.t(b, 8), 1.6); B.add("cym", cym(1., b, 0, .8), C.t(b, 0)); B.add("impact", st(big(1., 0, 0, .8)), C.t(b, 0)); continue
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, .95, .9, .6, .5, .9), C.t(b, s))
        if f in (3, 11): B.add("snap", clap(9, 1., .0, .0, 0., 1.), C.t(b, 14), .8)
        if f in VAN: B.add("snap", clap(9 + b, 1., .0, .0, 0., 1.), C.t(b, 14), .8); B.add("snap", clap(8 + b, 1., .0, .0, 0., 1.), C.t(b, 7), .5)
        for s in range(16):
            v = (.6, .22, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1. if s % 8 == 6 else .8, s + b, s % 8 == 6 or b >= 24), .2), C.t(b, s))
            B.add("shaker", st(shaker((.45, .3, .85, .55)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid("8...7..58...7..5"): B.add("ride", st(rms1(hp(S.drum("ride", .8, idx=s, length=.22), 3000), .04) * v, .45), C.t(b, s))
        for s, v in grid({3: "..3..4.3..3.5678", 7: "3..5..3..5..6789", 11: "..3..4.3..3.5678", 15: "..3..4.3..356789", 19: "..3..4.3..3.5678", 23: "3..5..3..5667789"}.get(f, "..3..4.5..3..4.6")): B.add("ghost", st(hp(S.drum("sn_g" if v < .62 else "sn", v, idx=s + b), 180) * v, (-.2, .2)[s % 2]), C.t(b, s))
        if f >= 4 and f not in (8, 9, 10, 11, *VAN) or b >= 24:
            for s, v in grid("7..5..7.7..5..79" if f not in FIRE else "8.68.68.8.68.689"): B.add("tom", st(S.drum("tom_l" if s % 8 == 0 else "tom_h", .9, pitch=(0, 2, -1)[s % 3], idx=s, length=.24) * v, (-.3, .3)[s % 2]), C.t(b, s))
        if b % 4 == 0: B.add("cym", cym(1., b), C.t(b, 0))
    B.add("impact", boom(49, .9), C.t(0)); B.add("impact", st(big(1., 0, 0, .8)), C.t(0))
    for b in (16, 24): B.add("impact", boom(49, .7), C.t(b), .8)
    A.opening(B); return B


SPEC = {**A.SPEC, "pluck": dict(l=-13.6, soft=10, hp=240, at=(12, 16), eq=(("peak", 1500, .8, 2.),), hall=-15, room=-13, echo=-20), "snap": dict(A.SPEC["snap"])}
