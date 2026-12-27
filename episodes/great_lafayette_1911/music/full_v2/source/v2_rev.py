"""THE MAGICIAN'S DANCE, revision of the second half. 132 BPM, G minor from the first note to the last, 60.000 s.
Bars 0-11 (to 25.909 s) are the approved song (../../full/source/v2_full.py); render_rev.py lays its samples over them. From bar 12 on everything grows out of the hook of the first 15 seconds and never leaves it for longer than four bars:
  bars 12-15  25.91  THE FIRE          the hook; the brass answers short and together, the bass gets accents between the kicks
  bars 16-19  33.18  SECOND DROP       the hook in unison of piano, trumpet and saxophone
  bars 20-23  40.45                    A: the brass asks (the approved second phrase: the same rhythm, a fourth higher).  B: the hook again with changed roles, the brass sings the question, the piano answers
                                       45.91 46.28 46.59 the three blows of the approved bar 7
  bars 24-27  47.73  PAYOFF            the hook with everything; blow at 49.09, cymbal at 51.36, two small lights at 52.27 and 52.50, at 53.18 the saxophone repeats the trumpet's words: his double
  bars 28-30  55.00  the hook once more, its last bar three beats long: the fourth beat is the first beat of the song. It loops
A = ORIGINAL GROOVE EXTENDED: the approved arrangement, layer by layer.   B = STRONGER SECOND DROP: a fill into 33.18, then a harder kick, a louder bass with a real electric bass on top of it, brass stabs, tambourine and open hats; bars 20-22 stay on the hook."""
import os, sys
sys.path.insert(0, os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/../../full/source"))
import v2_full as F
from v2_full import *
from v2_full import _G
from laf import *
C = F.C; END = 60.0; BARS = 31
NAMES = dict(a="LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED", b="LAFAYETTE_V2B_STRONGER_SECOND_DROP")
FORM = {12: 0, 13: 1, 14: 2, 15: 3, 16: 0, 17: 1, 18: 2, 19: 3, 20: 4, 21: 5, 22: 6, 23: 7, 24: 0, 25: 1, 26: 2, 27: 3, 28: 0, 29: 2, 30: 3}
FORM_B = {**FORM, 20: 0, 21: 1, 22: 2}                                     # B does not leave the hook at all: the roles change instead
KICKS = [C.t(b, s) for b in range(BARS) for s in (0, 4, 8, 12) if b < 30 or s < 12]
FIRE, DROP2, ASK2, PAY, TAG = range(12, 16), range(16, 20), range(20, 24), range(24, 28), range(28, 31)
Q = {f: A.CALL[f] for f in range(8)}                                      # the question exactly as approved
SHORT = {0: "10 .9 D5 .85 | 11 .9 E5 .9 | 12 1.6 G5 1. <F#5", 1: "10 .9 Db5 .85 | 11 .9 Eb5 .9 | 12 1.6 G5 1. <F#5", 2: A.REPLY[2], 3: "5 1 D5 .8 | 6 1 E5 .85 | 7 1.8 G5 1. <F#5 | 11 1.4 Bb5 1. f"}          # the approved answers, clipped
LONG = {0: A.REPLY[0], 1: A.REPLY[1], 2: A.REPLY[2], 3: A.REPLY[3]}
LOW6 = {0: "9 1 Bb4 .8 | 10 1 Bb4 .85 | 11 2.6 D5 1. <C#5 ~ | 14 1.6 Bb4 .95", 1: "9 1 Bb4 .8 | 10 1 Bb4 .85 | 11 2.6 Db5 1. <C5 ~ | 14 1.6 Bb4 .95"}                                                                                  # the second voice of the approved bars 8 and 9
TWIN = ("5 1 D5 .85 | 6 1 E5 .9 | 7 1.7 G5 1. <F#5", "9 1 D5 .85 | 10 1 E5 .9 | 11 1.7 G5 1. <F#5"); TWIN_END = ("5 1 D5 .85 | 6 1 E5 .9 | 7 1.7 G5 1. <F#5", "9 1 D5 .85 | 10 1 E5 .9 | 11 .8 G5 1.")       # he and his double
BASS_A = {0: "2 .9 G1 1. | 3 .9 G2 .85 | 5 .9 G2 .8 | 6 1.7 D2 1. | 9 .8 G1 .8 | 10 .9 D2 .85 | 11 .9 F2 .95 | 13 2.7 E2 1. >Eb2", 1: "2 .9 Eb2 1. | 3 .9 Bb2 .8 | 5 .9 Bb1 .8 | 6 1.7 Eb2 1. | 9 .8 Eb2 .8 | 10 .9 Bb1 .85 | 11 .9 Db2 .95 | 13 2.7 Eb2 1. >D2",
          2: "2 .9 D2 1. | 3 .9 A2 .8 | 5 .9 A1 .8 | 6 1.7 D2 1. | 9 .8 D2 .8 | 10 .9 C2 .85 | 11 .9 A1 .95 | 13 2.7 F#1 1. >G1", 3: "2 .9 G1 1. | 3 .9 G2 .85 | 5 .9 Bb1 .8 | 6 1.7 D2 1. | 9 .8 G1 .8 | 10 .9 G2 .95 | 11 .9 F2 .9 | 13 2.7 {n}",
          4: "2 .9 C2 1. | 3 .9 G2 .8 | 5 .9 G1 .8 | 6 1.7 C2 1. | 9 .8 C2 .8 | 10 .9 G1 .85 | 11 .9 Eb2 .95 | 13 2.7 C2 1. >Bb1", 5: "2 .9 Bb1 1. | 3 .9 Bb2 .8 | 5 .9 D2 .8 | 6 1.7 Bb1 1. | 9 .8 Bb1 .8 | 10 .9 D2 .85 | 11 .9 G1 .95 | 13 2.7 D2 1. >Eb2",
          6: "2 .9 Eb2 1. | 3 .9 Bb2 .8 | 5 .9 Bb1 .8 | 6 1.7 Eb2 1. | 9 .8 Eb2 .8 | 10 .9 Bb1 .85 | 11 .9 Db2 .95 | 13 2.7 Eb2 1. >D2", 7: A.BASS[7], "end": "2 .9 G1 1. | 3 .9 G2 .85 | 5 .9 Bb1 .8 | 6 1.7 D2 1. | 9 .8 G2 .85 | 10 .9 E2 .9 | 11 .9 Eb2 .95"}
BASS_B = {0: "2 .9 G1 1. | 3 .85 G2 1. | 6 .9 G1 .95 | 7 .85 G2 .9 | 10 .9 D2 1. | 11 .85 F2 1. | 14 .9 E2 1. | 15 .85 Eb2 .95", 1: "2 .9 Eb2 1. | 3 .85 Bb2 1. | 6 .9 Eb2 .95 | 7 .85 Bb2 .9 | 10 .9 Bb1 1. | 11 .85 Db2 1. | 14 .9 Eb2 1. | 15 .85 C#2 .95",
          2: "2 .9 D2 1. | 3 .85 A2 1. | 6 .9 D2 .95 | 7 .85 A2 .9 | 10 .9 C2 1. | 11 .85 A1 1. | 14 .9 F#1 1. | 15 .85 A1 .95", 3: "2 .9 G1 1. | 3 .85 G2 1. | 6 .9 Bb1 .95 | 7 .85 G2 .9 | 10 .9 D2 1. | 11 .85 G2 1. | 14 .9 D2 1. | 15 .85 {w} .95",
          4: "2 .9 C2 1. | 3 .85 G2 1. | 6 .9 C2 .95 | 7 .85 G2 .9 | 10 .9 G1 1. | 11 .85 Eb2 1. | 14 .9 C2 1. | 15 .85 B1 .95", 5: "2 .9 Bb1 1. | 3 .85 Bb2 1. | 6 .9 Bb1 .95 | 7 .85 Bb2 .9 | 10 .9 D2 1. | 11 .85 G1 1. | 14 .9 D2 1. | 15 .85 D2 .95",
          6: "2 .9 Eb2 1. | 3 .85 Bb2 1. | 6 .9 Eb2 .95 | 7 .85 Bb2 .9 | 10 .9 Bb1 1. | 11 .85 Db2 1. | 14 .9 Eb2 1. | 15 .85 C#2 .95", 7: A.BASS[7], "end": BASS_A["end"]}
BASS_C = {0: "2 .9 G1 1. | 3 1.6 G2 .9 | 5 .9 G1 .85 | 6 1.7 D2 1. | 9 .8 D2 .85 | 10 .9 E2 .95 | 11 1.6 F2 1. | 13 .9 D2 .9 | 14 1.8 E2 1. >Eb2", 1: "2 .9 Eb2 1. | 3 1.6 Bb2 .9 | 5 .9 Eb2 .85 | 6 1.7 Bb1 1. | 9 .8 Bb1 .85 | 10 .9 Bb1 .95 | 11 1.6 Db2 1. | 13 .9 Bb1 .9 | 14 1.8 Eb2 1. >D2",
          2: "2 .9 D2 1. | 3 1.6 A2 .9 | 5 .9 D2 .85 | 6 1.7 A1 1. | 9 .8 A1 .85 | 10 .9 C2 .95 | 11 1.6 D2 1. | 13 .9 A1 .9 | 14 1.8 F#1 1. >G1", 3: "2 .9 G1 1. | 3 1.6 G2 .9 | 5 .9 G1 .85 | 6 1.7 Bb1 1. | 9 .8 Bb1 .85 | 10 .9 C2 .95 | 11 1.6 D2 1. | 13 .9 G2 .9 | 14 1.8 D2 1. >G1",
          **{k: BASS_B[k] for k in (4, 5, 6, 7, "end")}}                                                      # the same drive between the kicks, but a line one can hum: it climbs into the third beat
STAB = {0: "..........789...", 1: "..........789...", 2: "..........78.78.", 3: ".......8...8....", 4: "..7...8..8..8.7.", 5: "..7...8..8..8.7.", 6: "..7...8..8..8.7.", 7: "8..8..8...8..8.."}

APPROVED = {2: "......7...8...8.", 3: "..8...7.......8."}


KICK = kick(49., 95, 320, .026, .006, .080, .076, .40, 1.8, .30, .25, "l2")
EV = dict(piano={}, horns={}, bass={})
OPT = dict(sing=1, bass="plain", low="growl", hands=0, flip=1, toms=0)                              # what version B is made of (try.py compares other choices)

BASE = None


def play(ver):
    F.BARS, F.KICKS = 12, KICKS; B = BASE() if BASE else F.play(); F.BARS = 31; big_ = ver == "b"; FORM = FORM_B if big_ else globals()["FORM"]                            # the approved bars, all the kicks, the booms at bars 16 and 24
    for b in range(12, BARS):
        flip = big_ and OPT["flip"] and b in (20, 21, 22); f = FORM[b]; H = F.HARM[f].split(); note = lambda k, e: EV[k].setdefault(str(b), []).append([e["s"], e["m"], round(e["t"], 4), round(e["d"], 3), e["v"]]); end = b == 30; into = big_ and b == 15;  cut = 12 if end else 16; swap = f in (4, 5, 6); full = b in PAY or b in TAG; hot = big_ and b >= 16; nxt0 = FORM.get(b + 1, 0) == 0
        L = lambda tx: [e for e in line(C, b, tx) if e["s"] < cut]
        # ---- the question
        q = [e for e in L(Q[f]) if not (into and e["s"] > 11)]
        if flip:                                                                                        # the brass sings the question, the piano has the last word, an octave up
            for w, p in (("tpt", -.28), ("sax", .28)): B.add("horn", st(horn(q, w, b + 5), p), q[0]["t"] - .008, 1. if w == "tpt" else .95)
            for e in q: B.add("saw", saws(e["m"], e["d"] * .8, e["v"], None, 480, 2600, .10, .25), e["t"], 1.2); note("horns", e)
            z = L(LONG[f]) if f != 2 else [dict(e, m=e["m"] + 12) for e in L("5 1 D5 .8 | 6 2 F#5 .9")]
            for i, e in enumerate(z): ask(B, "answer", e, i + b, 1.45); B.add("pizz", st(pizz(e["m"], e["v"], i + b).mean(1), .2), e["t"] - .006, 1.2); note("piano", e)
        else:
            for i, e in enumerate(q): ask(B, "lead" if not swap else "answer", e, i + b * 2, 1. if b < 16 else 1.14 if hot else 1.08); note("piano", e)
        ask_ = [e for e in q if e["s"] < 9]
        if not swap and f != 7 and not flip:
            for e in ask_: B.add("saw", saws(e["m"], e["d"] * .8, e["v"], None, 480, 2400, .08, .25), e["t"], 1.2 if hot or full else 1.)
            if b >= 16 or ver == "b":                                                                    # piano, trumpet and saxophone in unison: a drop everybody can sing
                for w, p in (("tpt", -.28), ("sax", .28)): B.add("qhorn", st(horn([dict(e, d=e["d"] * .85, fl="") for e in ask_], w, b + 3), p), ask_[0]["t"] - .006, (.7 if b < 16 else 1.) * (1. if w == "sax" else .9))
        # ---- the answer
        if flip: parts = []
        elif f in (0, 1): parts = [("tpt", SHORT[f]), ("sax", SHORT[f])] if b in FIRE or b == 24 else [("tpt", LONG[f]), ("sax", LOW6[f])] if OPT["sing"] or not (hot and b in DROP2) else [("tpt", SHORT[f]), ("sax", SHORT[f])]
        elif f == 3: parts = [("tpt", (TWIN_END if end else TWIN)[0]), ("sax", (TWIN_END if end else TWIN)[1])] if full else [("tpt", SHORT[3]), ("sax", SHORT[3])] if b in FIRE or hot and not OPT["sing"] else [("tpt", LONG[3]), ("sax", LONG[3])]
        else: parts = [("tpt", A.REPLY[f]), ("sax", A.REPLY[f])]
        for w, tx in parts: z = L(tx); B.add("horn", st(horn(z, w, b), -.28 if w == "tpt" else .28), z[0]["t"] - .008, 1. if w == "tpt" else .95); [note("horns", e) for e in z]
        if swap: [B.add("saw", saws(e["m"], e["d"] * .8, e["v"], e["frm"], 480, 2600, .10, .25), e["t"], 1.15) for e in L(A.REPLY[f])]
        # ---- the row behind: short and low, on the words of the answer
        for s, v in grid(STAB[f] if (b in FIRE or hot or full or swap or f == 7) else APPROVED.get(f, "......7.......8.")):
            if s < cut: B.add("shell", shells(ns(SHELL["D7" if into and s > 11 else H[s // 8]]), .09, v, s + b), C.t(b, s) - .008, 1.46 if hot else .92 if b >= 16 else 1.)
        for s, v in grid("................" if f == 7 else "..8...7...8...7."):
            if s < cut:
                for j, x in enumerate(ns(CH["D7" if into and s > 11 else H[s // 8]])): y, o = piano(x, .08, v, s + j, 0., .07); B.add("comp", y, C.t(b, s) + o + .004 * j)
        a_ = ns(CH[H[0]]); L_ = [a_[0] + 12, a_[1] + 12, a_[2] + 12, a_[1] + 12]
        for s, v in grid("7..5.56...5.7.5." if not (swap or full) else "7.57.57.7.57.576"):
            if s < cut: x = L_[(s * 3 // 2 + b) % 4]; B.add("pizz", st(pizz(x, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s) - .006)
        # ---- bass
        T = dict(octave=BASS_B, accent=BASS_C, plain=BASS_A)[OPT["bass"]] if hot and f != 7 and not end else BASS_A; tx = T["end"] if end else T[f].replace("{n}", "D2 1. >G1" if nxt0 else "Bb1 1. >C2").replace("{w}", "F#1" if nxt0 else "Bb1"); tx = tx.replace("11 .9 F2 .95", "11 .9 G2 .95").replace("11 .85 F2 1.", "11 .85 G2 1.") if f == 0 and (b in FIRE or hot and b in DROP2) else tx
        for i, e in enumerate([e for e in L(tx) if not (into and e["s"] > 11)]):                             # B: the bass leaves the last beat before the drop to the kick and the tune
            note("bass", e); B.add("bass", elastic(e["m"], e["d"] * .92, e["to"], None, e["v"], idx=2.1 if not hot else 2.7, tau=.085, floor=.45, sub=1.15), e["t"], 1.29 if hot else 1.06 if b >= 16 else 1.); B.add("wood", st(stand(e["m"], e["d"] * .9, e["v"], i + b)), e["t"] - .004, 1.3 if hot else 1.)
            if hot and OPT["low"] == "donk": B.add("donk", donk(e["m"], min(e["d"] * .85, .16), None, None, e["v"], bark=2.6, sub=.3), e["t"])
            if hot and OPT["low"] == "growl": B.add("donk", st(growl(e["m"], min(e["d"] * .9, .30), e["v"], i + b)), e["t"] - .004)
        # ---- drums: the approved kit, then more of it
        if hot: [B.add("kick", KICK, C.t(b, s), .19) for s in (0, 4, 8, 12) if s < cut]                    # the same drum, 1.5 dB more
        for s in (4, 12):
            if s < cut: B.add("clap", clap(b * 2 + s // 12, .95, .9, .6, .5, .9), C.t(b, s), .85 if hot else 1.)
        if full and not big_ or hot and OPT["hands"]:
            for s, v in grid(".......4......35" if big_ else ".......3.......4"):
                if s < cut: B.add("clap", clap(b * 3 + s, 1., 1., .15, 0., .6), C.t(b, s), v)
        if f == 3 and not end: B.add("snap", clap(9, 1., .0, .0, 0., 1.), C.t(b, 14), .8)
        for s in range(cut):
            v = (.6, .22, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s), 1.26 if hot else 1.)
            if s % 4 == 2: B.add("hats", st(hat(1. if s % 8 == 6 else .8, s + b, s % 8 == 6 or full or hot or b in DROP2), .2), C.t(b, s), 1.26 if hot else 1.)
            B.add("shaker", st(shaker((.45, .3, .85, .55)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid("8...7..58...7..5"):
            if s < cut: B.add("ride", st(rms1(hp(S.drum("ride", .8, idx=s, length=.22), 3000), .04) * v, .45), C.t(b, s), 1.3 if full or hot else 1.)
        fill = {15: "..3..4.3.4.5678" + "9" if big_ else "..3..4.3..3.5678", 19: "..3..4.3..3.5678", 23: "3..5..3..5..6789", 27: "..3..4.3..3.5678", 30: "..3..4.5.56....."}
        for s, v in grid(fill.get(b, "..3..4.5..3..4.6")):
            if s < cut: B.add("ghost", st(hp(S.drum("sn_g" if v < .62 else "sn", v, idx=s + b), 180) * v, (-.2, .2)[s % 2]), C.t(b, s))
        for s, v in grid("7..5..7.7..5..79" if not hot or not OPT["toms"] else "8..6.68.8..6.68."):
            if s < cut: B.add("tom", st(S.drum("tom_l" if s % 8 == 0 else "tom_h", .9, pitch=(0, 2, -1)[s % 3], idx=s, length=.24) * v, (-.3, .3)[s % 2]), C.t(b, s), .8 if b in FIRE else 1.)
        if b >= 16:
            for s, v in grid("5.7.8.7.5.7.8.76" if hot or full else "..7...7...7...7."):
                if s < cut: B.add("tamb", st(tam(v, s + b), .55), C.t(b, s) - .002)
        if b % 4 == 0 or b == 26: B.add("cym", cym(1., b), C.t(b, 0), 1.15 if b in (16, 24) else 1.)
    # ---- blows the pictures wait for; the beat goes on under them
    B.add("impact", st(big(1., 0, 0, .8)), C.t(16)); B.add("impact", st(big(1., 0, 0, .8)), C.t(24)); B.add("impact", st(big(1., 1, 0, .6)), C.t(24, 12), 1.3); B.add("cym", cym(1., 1, 0, .4), C.t(24, 12), 1.5); B.add("shell", shells(ns(SHELL["Gm"]), .14, 1., 5), C.t(24, 12) - .008, 2.); B.add("horn", brass(ns("G3 D4 Bb4 D5"), .15, .9, 3), C.t(24, 12) - .006, 1.3); B.add("tom", st(S.drum("tom_l", .97, idx=2, length=.3), 0.), C.t(24, 12), 1.2)
    for b, s, m, v in ((23, 0, 90, 1.), (23, 3, 90, .9), (26, 8, 86, 1.), (26, 10, 90, 1.)): B.add("bell", st(bell(m, v, s), .25 if s % 2 else -.1), C.t(b, s))                # two stones that catch the light: at 45.91 and 46.28, and again at 52.27 and 52.50
    if big_:                                                                                                                                                                             # into the drop: the four notes the whole song begins with, by everybody
        q = line(C, 15, "12 1 D4 .85 | 13 1 F#4 .9 | 14 1 A4 .95 | 15 1 C5 1.")
        for i, e in enumerate(q): ask(B, "lead", e, i, .8); B.add("saw", saws(e["m"], e["d"] * .8, e["v"], None, 480, 2800, .08, .25), e["t"], 1.2)
        for w, p in (("tpt", -.28), ("sax", .28)): B.add("qhorn", st(horn(q, w, 7), p), q[0]["t"] - .006)
        for i, s in enumerate((8, 10, 11, 12, 13, 14, 15)): B.add("tom", st(S.drum("tom_h" if i < 4 else "tom_l", .95, pitch=3 - i, idx=i, length=.24) * (.6 + .06 * i), (-.4, .4)[i % 2]), C.t(15, s))
    return B


SPEC = {**F.SPEC, "qhorn": dict(l=-16.2, soft=10, hp=200, at=(16, 20), eq=(("peak", 700, .8, -1.5), ("peak", 3000, .8, -2.)), hall=-18, room=-14), "donk": dict(l=-19.0, hp=70, lp=2600, mono=1, at=(16, 20), dip=(.9, .03, .05)), "tamb": dict(l=-33, hp=3500, at=(24, 28), room=-14), "bell": dict(l=-30, hp=800, at=(23, 24), hall=-10)}
LEVELS_B = dict(qhorn=-19.2, tamb=-29.)                                                               # these two are levelled on the second drop itself
def spec(ver): return SPEC if ver == "a" else {k: {**v, "l": LEVELS_B[k]} if k in LEVELS_B else v for k, v in SPEC.items()}
