"""THE MISSISSIPPI FEVER, the whole song (62 s): 134 BPM, F sharp blues. Bars 0-7 are the approved preview, note for note; the song goes on from there with the same band.
bar  0-7   3.58  the approved piece: call and answer, one chord
bar  8-11 17.91  B, the call a fourth higher; then the tritone; a turn over C sharp and a stop of one beat
bar 12-15 25.07  fear: slide and harp trade half bars, claps double, a run of toms
bar 16-19 32.24  the investigation: thumb guitar and a low bottleneck in front, the feet lighter (kick and bass go on)
bar 20-23 39.40  two tables: the children's riff that never changes (F sharp), then the staff's (A, E) with a strummed guitar; run-up
bar 24-27 46.57  SECOND LIFT: the same call over A major, D, A, E: slide and harp together, strums, all the feet
bar 28-29 53.73  the reveal: a hit, back to F sharp, long notes over the full groove
bar 30-31 57.31  the call and the answer a last time, everybody
bar 32    60.90  last hit; the bottleneck falls, the low bows of the opening come in, three stamps lead back to 0"""
import v3_fever as V
from v3_fever import *
from v3_fever import C as C0

NAME, NAR, LUFS = "PELLAGRA_MISSISSIPPI_FEVER_FULL", "v3", V.LUFS
END = 62.0; NB = 32
C = Clock(134, 8, NB + 1, .54); assert abs(C.drop - C0.drop) < 1e-9
STOP = {(11, 12)}                                             # (bar, step): the drums hold their breath for one beat; the harp cries through it, feet and shaker go on
KICKS = [C.t(b, s) for b in range(NB) for s in (0, 4, 8, 12) if (b, s) not in STOP] + [C.t(NB, 0)]
LOG = dict(slide=[], harp=[], bass=[], claps=[], stomps=[], toms=[], strums=[], stops=[], hits=[])

CH = dict(F=("F#1", "A1", "E1"), B=("B1", "D2", "A1"), A=("A1", "C#2", "F#1"), D=("D2", "F#1", "A1"), E=("E1", "G#1", "B1"), C=("C#2", "E1", "B1"))
THUMB = dict(F=("F#2", "A2"), B=("B2", "D3"), A=("A2", "C#3"), D=("D3", "F#3"), E=("E2", "G#2"), C=("C#3", "E3"))
OPEN = dict(F=(42, 49), B=(47, 42), A=(45, 52), D=(50, 45), E=(40, 47), C=(49, 44))
STRUM = dict(F="F#3 A3 C#4 F#4", A="A3 C#4 E4 A4", D="A3 D4 F#4 A4", E="G#3 B3 E4 G#4", B="B3 D4 F#4 B4", C="G#3 C#4 F4 B4")
def rolls(c, turn=False):
    r, x, y = CH[c]; up = r[:-1] + str(int(r[-1]) + 1)
    return " | ".join(f"{s} .9 {n} {v}" for s, n, v in zip((1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15), (r, r, r, r, r, up, r, x if turn else r, x, r if not turn else x, y, y), (.6, 1., .75, .6, 1., .7, .6, 1., .8, .6, 1., .8)))
def pads(c): r, x, y = CH[c]; return f"2 1.7 {r} 1. | 6 1.7 {r} .95 | 10 1.7 {r} 1. | 13 .9 {x} .7 | 14 1.8 {y} .95"          # the thinner bars: long offbeats, the same roots

# who plays what in bars 8..31: slide, harp, low slide (all may be None), chord, colour of the bar
SB = "0 3 F#5 1.08 <B4 | 3 1 E5 .85 | 4 2 D5 .95 | 6 4 B4 1.05 ~ | 10 1 A4 .85 | 11 1 D5 .9 | 12 3 B4 1. ~"
RB = "0 2.6 F#5 1. <D5 | 3 1 D5 .85 | 4 1.5 F#5 .9 | 6 2.6 A5 1.08 <F#5 | 9 1 F#5 .85 | 10 2 E5 .95 >D5 | 12 1 B4 .9 | 13 2.6 D5 1. ~"
RT = "0 2.6 E5 1. <C#5 | 3 1 F5 .85 | 4 1.5 G#5 1. | 6 2 F5 .95 | 8 1 E5 .9 | 9 1 C#5 .85 | 10 5.4 B4 1.1 >C#5 ~"
T1S, T1H = "0 3 C#5 1.08 <F#4 | 3 1 B4 .85 | 4 2 A4 .95 | 6 1.7 F#4 1.", "8 1.5 F#5 1. <E5 | 10 1 E5 .85 | 11 1.5 F#5 .95 <E5 | 13 1 E5 .85 | 14 1.8 C#5 1."
T2S, T2H = "0 1.6 C5 1.05 <B4 | 2 1 B4 .85 | 3 1.6 C5 1. <B4 | 5 1 B4 .85 | 6 1.7 A4 1.", "8 1.5 A5 1.05 <F#5 | 10 1 F#5 .85 | 11 1.5 A5 1. <F#5 | 13 1 F#5 .85 | 14 1.8 E5 1."
T3S, T3H = "0 3 D5 1.08 <A4 | 3 1 C#5 .85 | 4 2 A4 .95 | 6 1.7 F#4 1.", "8 1.5 F#5 1. <D5 | 10 1 D5 .85 | 11 1.5 F#5 .95 <D5 | 13 1 D5 .85 | 14 1.8 A5 1.05"
T4S, T4H = "0 1.6 C#5 1.05 <B4 | 2 1 B4 .85 | 3 1.6 C#5 1. <B4 | 5 1 B4 .85 | 6 1.7 G#4 1.", "8 1.5 G#5 1.05 <F5 | 10 1.7 F5 1. | 12 1 G#5 .95 | 13 1 F5 .9 | 14 1.8 G#5 1.05 <F5"
Q1 = "0 2 F#3 1. | 3 1 A3 .85 | 6 2 B3 .95 | 10 1.6 C4 .95 >B3 | 12 1 A3 .85 | 14 2 F#3 1. <E3"; Q2 = "0 2 A3 1. | 3 1 C#4 .85 | 6 2 E4 .95 <C#4 | 10 1.6 C#4 .95 >B3 | 12 1 A3 .85 | 14 2 F#3 1."
Q3 = "0 2 B3 1. | 3 1 D4 .85 | 6 2 E4 .95 | 10 1.6 F4 .95 >E4 | 12 1 D4 .85 | 14 2 B3 1. <A3"; Q4 = "0 2 C#4 1. | 3 1 B3 .85 | 6 2 C#4 .95 | 10 1.6 E4 1. >F4 | 13 2.8 G#4 1.05 <E4 ~"
HQ = "8 1 F#5 .7 | 10 3.6 E5 .8 <D5 ~"; HQ2 = "7 1 C#5 .7 | 8 1.6 E5 .8 | 10 4.6 C#5 .8 ~"; HQ3 = "8 1 F#5 .75 | 10 3.8 A5 .85 <F#5 ~"; HQ4 = "0 1.6 G#5 .8 | 3 1 F5 .75 | 4 3 E5 .85 | 8 6 C#5 .9 <B4 ~"
MO = "0 1.6 F#4 1. | 2 1 F#4 .8 | 3 1.6 A4 .95 | 6 1.6 F#4 1. | 8 1.6 F#4 .95 | 10 1 F#4 .8 | 11 1.6 A4 .95 | 14 1.6 E4 1."          # the same mush every day
MA = "0 2.6 E5 1. <C#5 | 3 1 F#5 .85 | 4 1.5 E5 .9 | 6 2.6 C#5 1.05 | 9 1 B4 .85 | 10 1.6 C#5 .95 | 12 3.4 A4 1. ~"; ME = "0 1.6 B4 1. | 2 1 C#5 .8 | 3 1.6 E5 1. | 5 1 F#5 .85 | 6 1.7 G#5 1. | 8 1.7 B5 1.05 <G#5 | 10 1.7 B5 1. | 12 1 B5 .95 | 13 1 B5 1. | 14 1 B5 1.05 | 15 1 B5 1.1"
L1 = "0 3 C#5 1.1 <A4 | 3 1 B4 .85 | 4 2 A4 .95 | 6 4 F#4 1.05 ~ | 10 1 E4 .85 | 11 1 A4 .95 | 12 3.6 C#5 1.05 <A4 ~"; L1H = "0 3 E5 1. <C#5 | 3 1 D5 .8 | 4 2 C#5 .9 | 6 4 A5 1. <F#5 ~ | 10 1 E5 .85 | 11 1 F#5 .9 | 12 3.6 E5 1. ~"
L2 = "0 3 A4 1. <F#4 | 3 1 F#4 .85 | 4 2 A4 .95 | 6 4 D5 1.05 <A4 ~ | 10 1 C#5 .85 | 11 1 B4 .9 | 12 3.4 A4 1. ~"; L2H = "0 2.6 F#5 1.05 <D5 | 3 1 D5 .85 | 4 1.5 F#5 .9 | 6 2.6 A5 1.1 <F#5 | 9 1 F#5 .85 | 10 1 E5 .95 | 11 1 D5 .9 | 12 3.4 F#5 1. ~"
L3 = "0 1.6 E5 1.1 <C#5 | 2 1 C#5 .85 | 3 1.6 E5 1. | 5 1 C#5 .85 | 6 3.6 E5 1.08 <C#5 ~ | 10 1 C#5 .85 | 11 1 B4 .9 | 12 3.4 A4 1.05 ~"; L3H = "0 1.6 A5 1.05 <F#5 | 2 1 F#5 .8 | 3 1.6 A5 1. | 5 1 F#5 .8 | 6 3.6 A5 1.05 <F#5 ~ | 10 1 F#5 .85 | 11 1 E5 .9 | 12 3.4 C#5 1. ~"
L4 = "0 3 B4 1.05 <E4 | 3 1 C#5 .85 | 4 2 E5 1. | 6 3 B4 1. ~ | 10 1 C#5 .9 | 11 1 E5 .95 | 12 3.6 F#5 1.08 >E5 ~"; L4H = "0 2.6 G#5 1.05 <E5 | 3 1 E5 .85 | 4 1.5 G#5 .95 | 6 3 E5 1. ~ | 10 1 E5 .9 | 11 1 G#5 .95 | 12 3.6 B5 1.08 <G#5"
V1 = "0 7 C#5 1.1 <F#4 ~ | 8 3 B4 .95 | 11 1 A4 .85 | 12 3.6 F#4 1. ~"; V1H = "4 1 F#5 .85 | 5 1 E5 .8 | 6 1.6 F#5 .95 | 12 1 E5 .85 | 13 1 F#5 .9 | 14 1.8 A5 1. <F#5"
V2 = "0 7 C5 1.1 <A4 ~ | 8 3 B4 .95 | 11 1 A4 .85 | 12 3.6 E4 1. >F#4 ~"; V2H = "4 1 A5 .9 | 5 1 F#5 .8 | 6 1.6 A5 1. | 12 1 F#5 .85 | 13 1 A5 .95 | 14 1.8 F#5 1."
F1H = "0 3 F#5 1.05 <C#5 | 3 1 E5 .85 | 4 2 F#5 .95 | 6 4 A5 1.05 <F#5 ~ | 10 1 F#5 .85 | 11 1 E5 .9 | 12 3 F#5 1. ~"; F2S = "0 2.6 F#4 1. <E4 | 3 1 A4 .85 | 4 1.5 B4 .95 | 6 3 C#5 1.1 <A4 ~ | 9 1 B4 .85 | 10 2 A4 .95 | 13 1 E4 .85 | 14 1.8 F#4 1.05"
SONG = {8: (SB, None, None, "B", "full"), 9: (None, RB, "0 2 B3 1. | 3 1 D4 .85 | 6 2 B3 .95 | 10 1.6 F4 .9 >E4 | 12 1 D4 .85 | 14 2 B3 1.", "B", "full"), 10: (S2, "6 1 F#5 .8 | 7 1 F#5 .6 | 9 1 E5 .7 | 10 1 F#5 .9 | 14 1 F#5 .8 | 15 1 E5 .7", None, "F", "full"), 11: (None, RT, "0 2 C#4 1. | 3 1 E4 .85 | 6 2 C#4 .95 | 9 2 B3 .9", "C", "full"),
        12: (T1S, T1H, None, "F", "fear"), 13: (T2S, T2H, None, "F", "fear"), 14: (T3S, T3H, None, "D", "fear2"), 15: (T4S, T4H, None, "C", "fear2"),
        16: (None, HQ, Q1, "F", "light"), 17: (None, HQ2, Q2, "A", "light"), 18: (None, HQ3, Q3, "B", "light"), 19: (None, HQ4, Q4, "C", "light2"),
        20: (MO, None, None, "F", "plate"), 21: (MO, "8 1 E5 .6 | 10 4 C#5 .7 >B4 ~", None, "F", "plate"), 22: (None, MA, "0 2 A3 .9 | 6 2 C#4 .9 | 12 2 E4 .9", "A", "rich"), 23: ("8 8 E4 1. >E5", ME, None, "E", "run"),
        24: (L1, L1H, None, "A", "lift"), 25: (L2, L2H, None, "D", "lift"), 26: (L3, L3H, None, "A", "lift"), 27: (L4, L4H, None, "E", "lift"),
        28: (V1, V1H, None, "F", "full"), 29: (V2, V2H, None, "F", "full"), 30: (S1, F1H, None, "F", "lift"), 31: (F2S, R2, None, "F", "lift")}
FEET = dict(full=((0, 1.), (3, .7), (6, .85), (8, .95), (11, .7), (14, .9)), fear=((0, 1.), (3, .7), (6, .85), (8, .95), (11, .7), (14, .9)), fear2=((0, 1.), (3, .7), (4, .7), (6, .85), (8, 1.), (11, .7), (12, .8), (14, .9)), light=((0, .9), (6, .7), (8, .85), (14, .75)), light2=((0, .9), (3, .6), (6, .75), (8, .9), (11, .7), (14, .85)),
            plate=((0, 1.), (3, .65), (6, .8), (8, .95), (11, .65), (14, .85)), rich=((0, 1.), (3, .7), (6, .85), (8, .95), (11, .7), (14, .9)), run=((0, 1.), (4, .8), (8, .9), (10, .75), (12, .95), (13, .8), (14, 1.), (15, 1.05)), lift=((0, 1.1), (3, .75), (4, .8), (6, .9), (8, 1.05), (11, .75), (12, .85), (14, .95)))


def bar(B, b):
    sl, ha, lo, ch, col_ = SONG[b]; cut = next((s for q, s in STOP if q == b), 16); lift = col_ == "lift"; thin = col_[:5] == "light"
    if sl: L = line(C, b, sl); slide(B, "slide", L, b * 3, open_=OPEN[ch]); LOG["slide"] += [(e["t"], e["m"], e["d"]) for e in L]
    if lo: L = line(C, b, lo); slide(B, "slide" if thin else "low_s", L, b * 3 + 1, .92 if thin else 1., open_=OPEN[ch], oct_=0 if thin else -12); LOG["slide"] += [(e["t"], e["m"] + 12, e["d"]) for e in L]
    if ha: L = line(C, b, ha); harp(B, "shadow" if b == 10 else "harp", L, b * 3, .82 if (sl and lift) or thin else .9 if col_ == "full" and sl else 1.); LOG["harp"] += [(e["t"], e["m"], e["d"]) for e in L]
    tx = pads(ch) if thin and b != 19 else rolls(ch, b % 4 in (1, 3))
    for e in line(C, b, tx):
        if e["s"] >= cut: continue
        B.add("bass", roller(e["m"], e["d"] * .92, None, None, e["v"], fc=210 + 40 * lift, env=1250 + 250 * lift, res=.28, g=1.9, sub=1.0), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
    for s, v in grid("9.6.8.679.6.8.67"):
        if s < cut: B.add("thumb", st(lp(play("ag", nn(THUMB[ch][0]) if s % 8 != 6 else nn(THUMB[ch][1]), .10 + .06 * thin, s + b, .04), 1900 + 1400 * thin), .25), C.t(b, s) + late("th", 16 * b + s, 2.), v * (1.5 if thin else 1.))
    for s, v in FEET[col_]:
        if s < cut: boots(B, "stomp", C.t(b, s), v, b * 6 + s, 5 + 3 * lift, .009); LOG["stomps"].append(C.t(b, s))
    cl = {"fear2": ((4, 1.), (7, .55), (12, 1.), (15, .6)), "run": ((4, 1.), (8, .8), (10, .8), (12, .95), (13, .85), (14, 1.), (15, 1.05)), "lift": ((4, 1.08), (7, .5), (12, 1.08), (15, .55)), "light": ((4, .85), (12, .85))}.get(col_, ((4, 1.), (12, 1.)))
    for s, v in cl:
        if s < cut: B.add("clap", clap(b * 2 + s // 8 if s % 8 == 4 else b * 5 + s, v, 6), C.t(b, s)); LOG["claps"].append(C.t(b, s))
    T = dict(light=("8.....7.....7...", None, "..7..6.5..7..6.5"), light2=("8.....7.7...7.7.", ".45..46..45..465", "..7..6.5..7..6.5")).get(col_, ("8..7..7.6..7..78", ".45..46..45..465", "..7..6.5..7..6.5"))
    k_ = lambda q: q and q[:cut] + "." * (16 - cut)
    if col_ != "run": drums(B, "toms", C, b, k_(T[0]), "tumba", -.4, -3, 1, .45, 60)
    if T[1]: drums(B, "toms", C, b, k_(T[1]), "conga", .4, -1, 3, .3, 90)
    drums(B, "log", C, b, k_(T[2]), "log_l", .55, -1, 2, .3, 90); drums(B, "log", C, b, k_("...5..6....5..64"), "log_h", -.55, 0, 6, .2, 140)
    for s in range(cut):
        B.add("shaker", st(shaker((.55, .45, 1., .65)[s % 4], s + b), .5), C.t(b, s) - .003 + late("sh", b * 16 + s, 1.6))
        if s % 4 == 2:
            B.add("tamb", st(tamb(1., s + b, "tamb"), -.5), C.t(b, s) - .003)
            if not thin or b == 19: B.add("hats", st(hat(.8 + .15 * lift, s + b, True, .85), .15), C.t(b, s))
        if lift and s % 2 == 0: B.add("tamb", st(tamb(.7, s + b + 3, "tamb"), .5), C.t(b, s) - .003)
    if cut < 16:          # the held beat: the floor and the shaker keep the time
        for s, v in ((12, .9), (14, .8), (15, .9)): boots(B, "stomp", C.t(b, s), v, b * 6 + s, 5, .009); LOG["stomps"].append(C.t(b, s))
        for s in range(12, 16): B.add("shaker", st(shaker((.55, .45, 1., .65)[s % 4], s + b), .5), C.t(b, s) - .003)
        slide(B, "slide", line(C, b, "12 3.8 C#4 1. <G#3 ~"), 77, 1., open_=OPEN["C"], oct_=0)
    if col_ in ("lift", "rich", "run"):
        for s, v, up in ((2, 1., 0), (3, .6, 1), (6, .95, 0), (10, 1., 0), (11, .6, 1), (14, .95, 0)): strum(B, "guitar", C.t(b, s), STRUM[ch], v, b * 16 + s, bool(up), .13); LOG["strums"].append(C.t(b, s))
    fill = {11: (8, 9, 10, 11), 15: (8, 10, 12, 13, 14, 15), 19: (12, 13, 14, 15), 23: tuple(range(4, 16)), 27: (12, 13, 14, 15), 29: (12, 13, 14, 15), 31: (12, 13, 14, 15), 21: (14, 15)}.get(b, ())
    for i, s in enumerate(fill): v = .55 + .5 * i / max(1, len(fill) - 1); B.add("toms", st(hit("tom_l", v, s, 1 + (2 if b == 23 and s % 4 > 1 else 0), .35, 55), .1 - .3 * (s % 3 - 1)), C.t(b, s)); LOG["toms"].append(C.t(b, s))


def make():
    # bars 0-7: the approved score itself, played by its own module on a longer reel
    keep = V.C, V.FORM; V.KICKS = V.KICKS[:32]; V.C = C; bars, C.bars = C.bars, 8; V.FORM = keep[1][:8]; B = V.make(); C.bars = bars; V.C, V.FORM = keep
    for k in LOG: LOG[k] = list(V.LOG.get(k, []))
    k = kick(46.5, 95, 280, .025, .006, .075, .070, .37, 1.8, .28, .34, "p3")
    for t in KICKS[32:]: B.add("kick", k, t)
    for b in range(8, NB): bar(B, b)
    for b, g in ((8, .5), (16, .45), (24, 1.05), (28, .95)): B.add("impact", boom(46, .9), C.t(b), g); boots(B, "impact", C.t(b), 1.25 * g, 90 + b, 9, .010); LOG["hits"].append(C.t(b))
    for b, s in sorted(STOP): LOG["stops"].append(C.t(b, s))
    # the end: one hit, the bottleneck lets go, the bows of the opening, three stamps into the first frame
    t = C.t(NB); LOG["hits"].append(t); LOG["stomps"].append(t); LOG["claps"].append(t)
    B.add("impact", boom(46, .9), t, 1.1); boots(B, "impact", t, 1.3, 197, 9, .010); B.add("clap", clap(77, 1.05, 8), t); strum(B, "guitar", t, "F#3 A3 C#4 F#4 A4", 1.1, 900, False, .9); B.add("bass", roller(nn("F#1"), .42, None, None, 1., fc=230, env=1250, res=.28, g=1.9, sub=1.0), t)
    L = line(C, NB, "0 9.5 F#4 1.1 <C#5 ~"); L[0]["to"] = nn("C#4"); slide(B, "slide", L, 300); harp(B, "harp", line(C, NB, "0 5 F#5 .8 <E5 ~"), 300, .8)
    low(B, "tail_drone", "F#2 C#3", t + .25, END + .5)
    for i, (k_, v) in enumerate(((6, .7), (5, .5), (4, .8), (3, .75), (2, .95), (1, 1.1))): q = END - k_ * C.beat / 4; B.add("toms", st(hit("tom_l" if i % 2 else "tumba", v, i, 1, .30, 55), -.2 + .15 * i), q); boots(B, "stomp", q, 1.0 * v, 500 + i, 6, .006); LOG["toms"].append(q)
    return B


SPEC = dict(V.SPEC); SPEC["guitar"] = dict(l=-22.5, soft=9, hp=190, eq=(("highshelf", 6000, .7, -3.),), dip=(.25, .02, .06), hall=-18, room=-12, at=(24, 25)); SPEC["tail_drone"] = dict(l=-20.5, hp=70, hall=-15, at=(NB + .2, NB + .6))
