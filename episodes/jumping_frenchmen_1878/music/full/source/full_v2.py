"""OBEY THE RHYTHM, the full 60 s. 136 BPM, D minor (flat second, raised fourth), 34 bars = 60.000 s, bar 34 loops into bar 1.

Bars 1-8 ARE the approved preview (jf_v2.py: same notes, same players, same random seed). Everything after them is made of
three things the listener already knows: the motif (D . . C# D . F C#), the two knocks that end the sentence, and the
commands with the band's jerk an eighth later.

 1- 8  0.00  HOOK        the approved preview. JUMP! on the first frame, CLAP! 3.09 and 4.63, JUMP! 6.62 -> land 7.06, HEY!, AGAIN!
 9-12 14.12  THE CAMP    the landing, the tune in octaves; bar 11 something metal falls -> one beat in the air -> land 19.41
13-16 21.18  ECHO        a man shouts HELLO!, another man repeats it; fiddle calls, marimba has to repeat
17-20 28.24  COPY        the peak: two beats of tune, two beats of forced copy, climbing D - F - G - A
21-25 35.29  CRUELTY     the three stuck notes; commands come closer and closer together, each one gets its jerk
26-29 44.12  DOCTOR      the same tune on plucked strings and wood; the pencil ticks; somebody knocks
30-31 51.18  NO ANSWER   one fiddle over the groove; one knock
32-34 52.94+ LAST        everybody, higher, JUMP! -> one beat in the air -> bar 1"""
from jf_play import *
import jf_v2 as P

BARS, LEN = 34, 60.0
DELAY, MIX = P.DELAY, dict(P.MIX)
MIX["clang"] = dict(g=0, hp=350, lp=7500, room=-13, dly=-19)
MIX["tick"] = dict(g=0, hp=500, lp=9000, room=-17, dly=-22)
MIX["tamb"] = dict(g=0, hp=3000, lp=11000, room=-19)
MIX["tom"] = dict(g=0, hp=62, room=-17, sc=3, ld=2)
MIX["counter"] = dict(g=0, hp=240, lp=8000, eq=((2900, .9, -2.),), plate=-15, room=-16, sc=2, degrit=(6, 1800), ld=3)
MIX["voxe"] = dict(g=0, hp=170, eq=((2400, .8, 2.), (300, 1., -1.5)), plate=-19, dly=-24)      # the man who has to repeat it: closer, drier
T = dict(P.T, clang=-11, tick=-20, tamb=-23, tom=-14, counter=-11.5, voxe=-3)
A = ":v=1.12"
S_ = dict(P.S_, Bb="Bb3 F4 Bb4 D5", Gm="Bb3 G4 Bb4 D5", F="A3 F4 A4 C5")


def cell(a, n, top, g=A, o=0):
    """the motif's two beats on any note: a, its lower neighbour, a, the third above, the neighbour again"""
    return f"{0 + o}:1.7:{a}{g} {3 + o}:.9:{n} {4 + o}:1.4:{a} {6 + o}:.9:{top}{g} {7 + o}:.9:{n}"


H = dict(enumerate(P.H)); B = dict(enumerate(P.B)); CH = dict(enumerate(P.CH))
# ---- the camp
H[8] = cell("D5", "C#5", "F5") + " 8:2.2:D5:v=1.08"; H[9] = cell("F5", "E5", "Bb5") + " 8:1.4:F5 10:.9:E5 11:1.6:F5:v=1.1 14:.9:G5 15:.9:G#5"
H[10] = cell("Eb5", "D5", "G5") + " 8:2.2:Eb5:v=1.08"; H[11] = cell("E5", "Eb5", "G5") + " 8:1.4:A5:v=1.15 10:.9:G5 11:.9:E5 12:1.5:C#5:v=1.1 14:.9:E5 15:.9:C#5"
CH.update({8: "Dm", 9: "Bb", 10: "Eb", 11: "A7"})
B[8] = P.B[4]; B[9] = "2:1.6:Bb1 5:.8:Bb1:v=.65 6:1.5:Bb2 9:.9:Bb1:v=.8 10:.9:D2:v=.9 11:.9:Bb1:v=.8 13:.8:A1:v=.8 14:1.6:Bb1:gl=A1"
B[10] = "2:1.6:Eb2 5:.8:Eb2:v=.65 6:1.5:Eb3 9:.9:Eb2:v=.8 10:1.4:G2"; B[11] = "2:1.6:A1 5:.8:A1:v=.65 6:1.5:A2 9:.9:A1:v=.8 10:.9:Bb1:v=.9 11:.8:C#2 13:.8:A1:v=.8 14:1.6:C#2:gl=A1"
# ---- echo: the fiddle says it (steps 0-3), the marimba has to say it again; the two shouted syllables have their own two notes
H[12] = "0:.9:D5:v=1.1 1:.9:C#5 2:1.5:D5 8:.9:D5:v=1.1 9:.9:C#5 10:1.5:D5"; H[13] = "0:.9:F5:v=1.1 1:.9:C#5 2:1.5:D5 4:.9:G#5:v=1.15 5:1.8:A5:v=1.2 8:.9:F5 9:.9:C#5 10:1.5:D5 12:.9:G#5:v=1.15 13:1.8:A5:v=1.2"
H[14] = "0:.9:Eb5:v=1.1 1:.9:D5 2:1.5:Eb5 8:.9:Eb5:v=1.1 9:.9:D5 10:1.5:Eb5"; H[15] = "0:.9:G5:v=1.15 1:.9:Eb5 2:1.4:E5 4:.9:G5:v=1.15 5:.9:Eb5 6:1.4:E5 8:.9:Bb5:v=1.2 9:.9:G#5 10:.9:A5 11:.9:Bb5:v=1.2 12:.9:G#5 13:.9:A5 14:.9:Bb5:v=1.25 15:.9:G#5"
CH.update({12: "Dm", 13: "Dm", 14: "Eb", 15: "A7"}); B[12] = P.B[0]; B[13] = P.B[1]; B[14] = P.B[2]; B[15] = "2:1.6:A1 5:.8:A1:v=.65 6:1.5:A2 9:.9:A1:v=.8 10:.9:Bb1:v=.9 11:.8:C#2 13:.8:E2 14:1.6:A1:gl=E2"
# ---- copy: a leader and a follower, climbing
for b, (a, n, top) in {16: ("D5", "C#5", "F5"), 17: ("F5", "E5", "Bb5"), 18: ("G5", "F#5", "Bb5"), 19: ("A5", "G#5", "C#6")}.items(): H[b] = cell(a, n, top) + " " + cell(a, n, top, ":v=1.04", 8)
CH.update({16: "Dm", 17: "Bb", 18: "Gm", 19: "A7"})
B[16] = "2:1.6:D2 5:.8:D2:v=.65 6:1.5:D3 9:.8:D2:v=.65 10:1.6:D2 13:.8:D2:v=.7 14:1.6:D3"; B[17] = "2:1.6:Bb1 5:.8:Bb1:v=.65 6:1.5:Bb2 9:.8:Bb1:v=.65 10:1.6:Bb1 13:.8:Bb1:v=.7 14:1.6:Bb2"
B[18] = "2:1.6:G2 5:.8:G2:v=.65 6:1.5:G2:gl=D3 9:.8:G2:v=.65 10:1.6:Bb1 13:.8:Bb1:v=.7 14:1.6:G2"; B[19] = "2:1.6:A1 5:.8:A1:v=.65 6:1.5:A2 9:.8:A1:v=.65 10:1.6:A1 13:.8:C#2 14:.9:E2 15:.8:C#2"
# ---- cruelty: the three stuck notes under a tune that has lost its ending
H[20] = "0:.9:F5:v=1.2 1:.9:C#5 2:1.5:D5:v=1.15 6:.9:F5 7:.9:C#5 8:1.5:D5:v=1.1 10:.9:F5:v=1.15 11:.9:C#5 12:1.5:D5"; H[21] = "0:.9:F5:v=1.2 1:.9:C#5 2:1.5:D5:v=1.15 6:.9:G5 7:.9:D5 8:1.4:Eb5:v=1.15"
H[22] = "0:.9:G5:v=1.2 1:.9:D5 2:1.5:Eb5:v=1.15 6:.9:G5 7:.9:D5 8:1.5:Eb5:v=1.1 10:.9:Bb5:v=1.2 11:.9:F#5 12:1.5:G5"; H[23] = "0:.9:Bb5:v=1.2 1:.9:G#5 2:1.5:A5:v=1.15 4:.9:Bb5:v=1.2 5:.9:G#5 6:1.5:A5 8:.9:Bb5:v=1.2 9:.9:G#5 10:1.5:A5 12:.9:Bb5:v=1.2 13:.9:G#5 14:1.5:A5"
H[24] = "0:.9:Bb5:v=1.25 1:.9:G#5 2:.9:A5 3:.9:Bb5:v=1.2 4:.9:G#5 5:.9:A5 6:.9:Bb5:v=1.25 7:.9:G#5 8:.9:A5 9:.9:Bb5:v=1.25 10:.9:G#5 11:.9:A5"
CH.update({20: "Dm", 21: "Dm", 22: "Eb", 23: "A7", 24: "A7"})
B[20] = P.B[6]; B[21] = "2:1.4:D2 5:.8:D2:v=.7 6:1.5:D3 10:1.4:Eb2 13:.8:Eb2:v=.7 14:1.5:Eb2:gl=D2"; B[22] = "2:1.4:Eb2 5:.8:Eb2:v=.7 6:1.5:Eb3 10:1.4:Eb2 13:.8:D2:v=.8 14:1.5:Eb2:gl=D2"
B[23] = "2:1.4:A1 5:.8:A1:v=.7 6:1.5:A2 9:.8:Bb1:v=.8 10:1.4:A1 13:.8:Bb1:v=.8 14:1.5:A1"; B[24] = "2:1.4:A1 5:.8:Bb1:v=.8 6:1.4:C2 9:.8:C#2:v=.8 10:1.4:E2"
# ---- doctor
H[25] = P.H[0]; H[26] = cell("G5", "F#5", "Bb5") + " 8:2.2:G5:v=1.08 12:.9:F5 13:.9:G5 14:.9:F5 15:.9:D5"; H[27] = cell("F5", "E5", "Bb5") + " 8:2.2:F5:v=1.08"; H[28] = P.H[3] + " 12:1.5:C#5 14:.9:D5 15:.9:E5"
CH.update({25: "Dm", 26: "Gm", 27: "Bb", 28: "A7"}); B[25] = P.B[0]; B[26] = "2:1.6:G2 5:.8:G2:v=.65 6:1.5:G2:gl=D3 9:.9:G2:v=.8 10:1.4:D2 13:.8:F2:v=.8 14:1.6:G2:gl=F2"; B[27] = B[9]; B[28] = B[11]
# ---- no answer, last
H[29] = cell("D5", "C#5", "F5") + " 8:3.4:D5:v=1.1"; H[30] = cell("D5", "C#5", "F5") + " 8:1.4:G#5 10:3.4:A5:v=1.1"
H[31] = cell("E5", "Eb5", "G5") + " 8:.9:Bb5:v=1.2 9:.9:G#5 10:1.4:A5 12:.9:Bb5:v=1.2 13:.9:G#5 14:.9:A5 15:.9:C#6:v=1.2"; H[32] = "0:1.7:D6" + A + " 3:.9:C#6 4:1.4:D6 6:.9:F5" + A + " 7:.9:C#5 8:1.4:D5 10:.9:A5:v=1.2 11:.9:G#5 12:1.5:A5:v=1.1 14:.9:Bb5:v=1.2 15:.9:G#5"; H[33] = P.H[7]
CH.update({29: "Dm", 30: "Gm7", 31: "A7", 32: "Dm", 33: "A7"}); B[29] = P.B[0]; B[30] = "2:1.6:G2 5:.8:G2:v=.65 6:1.5:G2:gl=D3 9:.9:G2:v=.8 10:.9:F2:v=.9 11:.9:D2:v=.8 13:.8:Bb1:v=.8 14:1.6:D2:gl=Bb1"
B[31] = "2:1.6:A1 5:.8:A1:v=.65 6:1.5:A2 9:.8:Bb1:v=.8 10:1.4:A1 13:.8:C#2 14:.9:E2 15:.8:C#2"; B[32] = B[16]; B[33] = P.B[7]

AIR = {3: 12, 7: 11.9, 10: 12, 24: 12, 33: 11.9}                                      # one beat without the band
KNOCK = {8: "12 14", 13: "3:.7", 25: "12 14", 27: "12 14", 30: "12:1.1"}
FULL = set(range(8, 25)) | {31, 32, 33}
LITE = {25, 26, 27, 28, 29, 30}
JERK = "A3 E4 Bb4 C#5"
STAB = {8: [(0, 1., None, 1.05), (10, .9, None, .85), (11, 1., None, 1.)], 9: [(3, .8, None, .8), (5, .8, None, .8), (13, .8, None, .8)], 10: [(3, .8, None, .8), (10, .9, None, .95)], 11: [(0, 1.2, None, 1.1), (3, .8, None, .8), (5, .8, None, .8)],
        12: [(6, 1.4, None, 1.), (14, 1.4, None, 1.05)], 13: [(3, .8, None, .8), (11, .8, None, .85)], 14: [(6, 1.4, None, 1.), (14, 1.4, None, 1.05)], 15: [(2, .9, None, .9), (6, .9, None, .95), (10, .8, None, 1.), (13, .8, None, 1.05)],
        16: [(0, 1.2, None, 1.1), (3, .8, None, .8), (6, .9, None, .9), (11, .8, None, .85), (14, .9, None, 1.)], 17: [(3, .8, None, .8), (6, .9, None, .9), (11, .8, None, .85), (14, .9, None, 1.)], 18: [(3, .8, None, .85), (6, .9, None, .95), (11, .8, None, .9), (14, .9, None, 1.05)], 19: [(3, .8, None, .9), (6, .9, None, 1.), (11, .8, None, .95), (14, .8, None, 1.05), (15, .8, None, 1.05)],
        20: [(2, 1.2, None, 1.), (15, .9, JERK, 1.15)], 21: [(2, 1.2, None, 1.), (13.9, 1.4, JERK, 1.2)], 22: [(2, 1.2, None, 1.), (8, 1.1, JERK, 1.15), (15, .9, JERK, 1.15)], 23: [(5, .9, JERK, 1.15), (10, 1., JERK, 1.15), (15, .9, JERK, 1.2)], 24: [(2, .8, None, 1.), (5, .8, None, 1.05), (8, .8, None, 1.1), (11, .9, None, 1.15)],
        25: [], 26: [(10, .9, None, .7), (11, 1., None, .8)], 27: [], 28: [(3, .8, None, .7), (5, .8, None, .7), (9, .8, None, .8)], 29: [], 30: [(14, 1.2, JERK, 1.1)], 31: [(3, .8, None, .9), (6, .9, None, .95), (10, .9, None, 1.), (14, .8, None, 1.05), (15, .8, None, 1.1)],
        32: [(0, 1.2, None, 1.1), (3, .8, None, .85), (6, .9, None, .9), (11, .8, None, .9), (14, .9, None, 1.)], 33: [(2, 1., "A3 D4 G4 D5", 1.), (6, 1., "Bb3 E4 G4 D5", 1.), (10, 1.2, "A3 E4 G4 C#5", 1.15)]}
BOOT = {8: "0:1.15", 10: "", 11: "0:1.1", 16: "0:1.1 8:.9 11:.8 14:.95", 17: "8:.9 11:.8 14:.95", 18: "8:.9 11:.8 14:.95", 19: "8:.95 11:.85 14:1 15:.9", 20: "15:1", 21: "14:1", 22: "8:1 15:1", 23: "5:1 10:1 15:1", 24: "2:.8 5:.85 8:.9 11:1", 25: "0:1.1", 30: "14:1", 31: "14:.9 15:.95", 32: "0:1.1 8:.9 14:.95", 33: "2:.8 6:.85 10:1"}


def sectionf(m, d, v, idx=0, **k): return F.section([m], max(d, .12), v, idx, rel=.06)


def bar(s, b):
    full, lite, end = b in FULL, b in LITE, AIR.get(b, 16); cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p)); s.chord(b, 0, CH[b]); q = b % 2
    echo = 12 <= b <= 15; copy = 16 <= b <= 19; mean = 20 <= b <= 24; c = S_[CH[b]]
    half = lambda lo, hi: " ".join(x for x in H[b].split() if lo <= float(x.split(":")[0]) < hi)
    # ------------------------------------------------ the tune
    lead = H[b]
    if echo:                                                                          # first half: fiddles; second half: wood and plucks, the same notes
        a, z = (half(0, 8), half(8, 16)) if b != 15 else (half(0, 4) + " " + half(8, 16), half(4, 8) + " " + half(11, 16))
        mel(s, b, a, sectionf, "vls", 1.05, log="lead", pan=-.22, gate=.85, hum=4); mel(s, b, a, lambda m, d, v, idx=0, **k: F.fiddle(m, min(d, .24), v, idx, bite=1.1), "solo", 1., pan=-.1, gate=.8, hum=3); mel(s, b, a, F.low_strings, "low", 1., tr=-12, pan=-.1, gate=.8, hum=5)
        for tr, vv in ((0, 1.25), (12, .8)): mel(s, b, z, lambda m, d, v, idx=0, **k: F.play("marimba", m, max(d, .18), v, idx, rel=.08), "marimba", vv, tr=tr, pan=.38, hum=3, log="copy" if not tr else None)
        mel(s, b, z, lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", 1.7, pan=.45, hum=4); mel(s, b, z, lambda m, d, v, idx=0, **k: F.fiddle(m, min(d, .2), v, idx, bite=.9), "solo", .55, pan=.3, gate=.7, hum=4)
    elif lite:
        pz = 2.7 if b < 29 else 1.5
        mel(s, b, lead, lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", pz, pan=-.3, hum=4, log="lead" if b < 29 else None); mel(s, b, lead, lambda m, d, v, idx=0, **k: F.play("marimba", m, max(d, .18), v, idx, rel=.08), "marimba", 1.6 if b < 29 else 1., tr=0, pan=.3, hum=3)
        if b < 29: mel(s, b, lead, lambda m, d, v, idx=0, **k: F.fiddle(m, min(d, .2), v, idx, bite=.9), "solo", .8, tr=0, pan=.05, gate=.75, hum=3); mel(s, b, lead, lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", 1., tr=-12, pan=.2, hum=5)
        else: mel(s, b, lead, lambda m, d, v, idx=0, **k: F.fiddle(m, d, v, idx, bite=1.0, scoop=.2), "solo", 1.35, pan=0., gate=.93, hum=3, log="lead"); mel(s, b, lead, F.low_strings, "low", .8, tr=-12, pan=.12, gate=.8, hum=5)
    else:
        mel(s, b, lead, sectionf, "vls", 1., log="lead", pan=-.22, gate=.85, hum=4); mel(s, b, lead, lambda m, d, v, idx=0, **k: F.fiddle(m, min(d, .24), v, idx, bite=1.1), "solo", .9, pan=.05, gate=.8, hum=3); mel(s, b, lead, F.low_strings, "low", 1., tr=-12, pan=.12, gate=.8, hum=5)
        mel(s, b, lead, lambda m, d, v, idx=0, **k: F.play("marimba", m, max(d, .18), v, idx, rel=.08), "marimba", 1., tr=0 if b == 32 else 12, pan=.38, hum=3); mel(s, b, lead, lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", 1., pan=-.55, hum=4)
        if copy: mel(s, b, half(8, 16), lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", 1.6, pan=.5, hum=6); mel(s, b, half(8, 16), lambda m, d, v, idx=0, **k: F.play("marimba", m, max(d, .18), v, idx, rel=.08), "marimba", 1.2, tr=0, pan=.5, hum=4)
    # a slower line above the peak and the last bars: long notes on the off-beats
    if b in CTR: mel(s, b, CTR[b], lambda m, d, v, idx=0, **k: F.section([m], d, v, idx, rel=.1), "counter", 1., pan=.42, gate=.95, hum=8, late=6, log="counter")
    # ------------------------------------------------ low end
    bass(s, b, B[b], cut=1.15 if not lite else 1.0, growl=1.1 if not lite else .9); kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55, bloom=.26, click=.22)
    # ------------------------------------------------ wood, skin, hands
    for st, v in grid(KNOCK.get(b, "")): s.add("knock", F.knock(v, s.idx("knock"), pitch=0 if st == 12 else -2.5), s.t(b, st)); s.midi("knock", s.t(b, st), 76, .08, v); s.move(b, st, "KNOCK", strength=2)
    kn = "12" in KNOCK.get(b, ""); claps(s, b, "4" if kn else cut("....9.......9..5" if not copy else "....9..5....9.77"), 1. if not lite else .8, n=5)
    hits(s, b, "snare", "snare", "....9..........." if kn else cut("....9.......9..." if b != 31 else "....9..5.6789999"), .8 if not lite else .55, pan=.04, length=.16)
    hits(s, b, "rim", lambda v, i, **k: F._w("light", i, 4, .09) * v, cut("...7..8....6..7." if not q else "..6...8..7...8.6"), .9, pan=-.35)
    hits(s, b, "log", lambda v, i, **k: F._w("log", 0 if i % 3 else 1, 0, .2) * v, cut("9..7..8...8..7.." if not copy else "9..7..8.9..7..8."), .9, pan=.3)
    hits(s, b, "conga", "tumba", cut("..7....8..7....8"), .9 if not lite else .7, pan=-.2, late=4); hits(s, b, "conga", "quinto_m", cut("5..5.5..5..5.5.."), .8 if not lite else .6, pan=-.3, late=3)
    hits(s, b, "shaker", "shaker", cut("8496849684968496" if not lite else "7395739573957395"), .8, pan=.36); hits(s, b, "ohat", "hato", cut("..8...8...8...8."), .8 if not lite else .55, pan=-.08, length=.09)
    if full: hits(s, b, "djembe", "djembe", cut("9..6..8..6.8..7." if not copy else "9..6.78.9..6.788"), .9, pan=-.34, late=4); hits(s, b, "darb", "darbuka", cut("..6.7..76..67.67"), .85, pan=.42, late=3)
    if copy or b in (31, 32, 33): hits(s, b, "tamb", "tamb", cut("..8..5..8.5..58."), .8, pan=-.4, length=.12)
    if copy or mean or b in (31, 32): hits(s, b, "tom", "tomf", cut("..7..7....7..7.." if copy else "..8.....7.8....." if mean else "..7..7....7.7.89"), .9, pan=-.12, late=3)
    if 25 <= b <= 28: hits(s, b, "tick", lambda v, i, **k: F._w("light", i, 9 if i % 2 else 7, .05) * v, cut("9.7.8.7.9.7.8.7."), .8, pan=.45, hum=1.5)            # the pencil
    for st, k, v in ((2, "puff%d", .9), (5, "puff%d", .55), (7, "min%d", .7), (10, "puff%d", .9), (13, "puff%d", .55), (15, "min%d", .7)):
        if st < end and not (echo and st >= 12): i = s.idx("br" + k[0]); s.add("breath", F.breath(k % (i % (6 if k[0] == "p" else 2) + 1), v * (1.35 if mean else 1.), .13 if k[0] == "p" else .10), max(s.t(b, st) - .012, 0), pan=-.25 if i % 2 else .25)
    # ------------------------------------------------ the band's jerk
    stab(s, b, [(st, l, n or c, v) for st, l, n, v in STAB.get(b, [])], F.section, "stab", 1., pan=0., log="stab")
    if BOOT.get(b):
        hits(s, b, "boots", F.boots, BOOT[b], 1., hum=2, n=7)
        for st, v in grid(BOOT[b]): s.move(b, st, "LAND" if st == 0 else "COPY" if copy else "JERK" if mean or b == 30 else "HIT", strength=3 if v >= 1 else 2)


CTR = {16: "2:5.6:A4 10:5.6:A4", 17: "2:5.6:Bb4 10:5.6:D5", 18: "2:5.6:D5 10:5.6:D5", 19: "2:5.6:E5 10:5.6:E5", 32: "2:5.6:A4 10:5.6:A4"}
TIMES = [  # bar, step, word, vel, kwargs: the commands. ECHO = the man who has to repeat it
    (1, 12, "clap", 1.05, dict(n=6, dur=.34)), (2, 10, "clap", 1., dict(n=3, dur=.30)), (3, 12, "jump", 1.1, dict(n=9, dur=.40)), (5, 12, "hey", 1.05, dict(n=9)), (6, 6, "again", 1., dict(n=7, dur=.34)), (6, 14, "again", 1.1, dict(n=9, dur=.34)), (7, 12, "jump", 1.2, dict(n=10, dur=.42)),
    (12, 4, "hello", 1.1, dict(n=3, dur=.40)), (12, 12, "helloe", 1., dict(n=1, dur=.40, echo=1)), (14, 4, "hello", 1.15, dict(n=5, dur=.36)), (14, 12, "helloe", 1.05, dict(n=1, dur=.40, echo=1)),
    (20, 13, "hey", 1., dict(n=5)), (21, 12, "jump", 1.1, dict(n=8, dur=.34)), (22, 6, "clap", 1.05, dict(n=6, dur=.30)), (22, 13, "hey", 1.1, dict(n=8)), (23, 3, "jump", 1.1, dict(n=8, dur=.3)), (23, 8, "clap", 1.1, dict(n=8, dur=.3)), (23, 13, "hey", 1.15, dict(n=9)), (24, 12, "jump", 1.2, dict(n=10, dur=.42)),
    (33, 12, "jump", 1.15, dict(n=2, dur=.42))]


def cry(s, b, st, word, vel, n=3, dur=.4, echo=0, at=None):
    """one shout; the stressed vowel is on the grid (or at second `at`)"""
    if not F._takes(word): print("no takes of", word); return
    t = s.t(b, st) if at is None else at; y, a = F.men(word, vel, idx=s.idx("men" + word), n=n, dur=dur); t0 = t - a - .012;
    if t0 < 0: y = y[int(-t0 * SR):]; t0 = 0.; k = 96; y[:k] *= np.linspace(0, 1, k)[:, None]
    s.add("voxe" if echo else "vox", y, t0); s.commands.append(dict(t=round(t, 4), bar=b + 1, step=st, word=word.replace("helloe", "hello").upper() + "!", start=round(t0, 4), who="echo" if echo else "shouter", men=n)); s.cue(t, "ECHO" if echo else "COMMAND", word.replace("helloe", "hello").upper() + "!", 3)


def build():
    s = P.build(shouts=False); s.name = "JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK"; s.title = "OBEY THE RHYTHM"; s.length = LEN; N0 = s.n; s.N = int(round(LEN * SR)); s.n = s.N + 2 * SR
    for k, x in list(s.tracks.items()): y = np.zeros((s.n, 2)); y[:len(x)] = x; s.tracks[k] = y
    s.sections = []
    for b in range(8, BARS): bar(s, b)
    for x in TIMES: cry(s, *x[:4], **x[4])
    cry(s, 0, 1, "jump", 1.2, n=2, dur=.40, at=.105)                                   # the first frame
    # what the preview did not have in bar 1 and 3: his body answers the first JUMP! (beat 2 up, beat 3 down) and the second CLAP!
    hits(s, 0, "boots", F.boots, "4:.7 8:1.05", 1., hum=2, n=6); stab(s, 0, [(4, .9, "D4 G#4 D5 F5", 1.)], F.section, "stab", 1.); s.add("boom", F.boom(.7, 55), s.t(0, 8)); s.move(0, 4, "JUMP_UP", strength=3); s.move(0, 8, "LAND", strength=3); s.move(1, 14, "CLAP", strength=3); s.move(2, 12, "CLAP", strength=3); s.move(2, 14, "CLAP", strength=3)
    # something metal hits the floor behind him (bar 11, beat 4)
    for d, v, p in ((0, 1., 0), (.105, .55, 2), (.175, .35, 1), (.225, .22, 3)): s.add("clang", F.clang(v, p), s.t(10, 12) + d, pan=.25)
    s.cue(s.t(10, 12), "CLANG", "metal falls behind him", 3); s.move(10, 12, "JUMP_IN_THE_AIR", strength=3)
    for b, v in ((8, 1.), (11, .9), (16, 1.), (20, .7), (25, .9), (32, .95)): s.add("crash", J.drum("crash", .9 * v), s.t(b)); s.add("boom", F.boom(1.05 * v, 55), s.t(b))
    s.slots = [dict(t=c["t"], word=c["word"], who=c["who"], file=f"{i + 1:02d}_{c['word'].strip('!').lower()}_{c['who']}.wav", direction="one man out front, shouting across a clearing, no reverb; the stressed vowel lands on t" if c["who"] != "echo" else "one frightened man, close, the same word in the same rhythm, against his will") for i, c in enumerate(sorted(s.commands, key=lambda z: z["t"]))]
    for a, z, n in SECTIONS: s.section(a, n, "")
    s.commands.sort(key=lambda z: z["t"]); s.final_t = LEN; return s


RIDE = [(0, 0), (15.9, 0), (16, .8), (20, .8), (20.1, .5), (25, .4), (25.1, .3), (31, .3), (32, .8), (33.9, .8), (34, 0)]      # bar, dB
SECTIONS = [(0, 2, "HOOK"), (2, 4, "CLAP"), (4, 6, "LAND"), (6, 8, "AGAIN"), (8, 12, "CAMP"), (12, 16, "ECHO"), (16, 20, "COPY"), (20, 25, "CRUELTY"), (25, 29, "DOCTOR"), (29, 31, "NO_ANSWER"), (31, 34, "LAST")]
PERC = {"clap", "boots", "shaker", "tamb", "log", "conga", "ohat", "knock", "snare", "rim", "djembe", "darb", "tom", "tick"}
