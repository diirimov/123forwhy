"""CLIMB THE HILL, the whole song. 130 BPM, F sharp minor.
Bars 0 to 7 (up to 19.385 s) are song_b.py, run unchanged: the approved 15 seconds lie inside them. Everything from bar 8 on is new and written here.
 0- 7  the approved piece: the tune climbs the hill twice
 8-11  THE WAR. The same shout walks DOWN the hill, step by step, over boots and a field drum; a Neapolitan chord (G) at the bottom
12-15  LIFE ON THE HILL. A major. A second tune in the rhythm of the long shout (3+3+6+2+2), sung by the saxophone and the men, a cavaquinho strums
16-19  THE CITY COMES. Three blows and a silence, twice; then the climb in double time, a snare, a held breath
20-23  the climb again, everybody
24-27  the same one tone higher: G sharp minor, the top of the hill
28-31  the second tune with the whole band: A major is home
32     the last phrase of the climb, which always fell back to F sharp, now ends on A. 33: the last hit. 33 1/2 bars after the drop = 66.4615 s, and the first upbeat fits on behind it"""
import song_b as B
from song_b import *
from hill import *
NAME, NB, END = "THE_FIRST_FAVELA_FULL", 34, 33.5; N0 = 8; KEY = "F# minor, A major, G# minor"
CH.update({"Bm": ("B1", "B3 D4 F#4", "D4 F#4 B4"), "G": ("G2", "B3 D4 G4", "D4 G4 B4"), "A": ("A1", "A3 C#4 E4", "C#4 E4 A4"), "E/G#": ("G#2", "G#3 B3 E4", "B3 E4 G#4"), "D": ("D2", "A3 F#4 A4", "F#4 A4 D5"), "E7": ("E2", "G#3 B3 D4", "D4 E4 G#4"),
           "G#m": ("G#2", "B3 D#4 G#4", "D#4 G#4 B4"), "D#7": ("G2", "A#3 C#4 G4", "C#4 G4 A#4"), "C#/F": ("F2", "C#4 F4 G#4", "F4 G#4 C#5"), "Emaj7": ("E2", "B3 D#4 G#4", "D#4 G#4 D#5"), "B/F#": ("F#2", "B3 D#4 F#4", "D#4 F#4 D#5"), "F#": ("F#2", "A#3 C#4 F#4", "C#4 F#4 A#4"), "G#m7": ("G#2", "D#4 F#4 G#4", "F#4 G#4 D#5")})
_W = ([(0, "F#m"), (8, "Bm")], [(0, "D"), (8, "E")], [(0, "Bm"), (6, "G"), (12, "C#7")], [(0, "F#m")])
_L = ([(0, "A")], [(0, "E/G#")], [(0, "F#m")], [(0, "D"), (8, "E7")])
_U = ([(0, "G#m"), (8, "D#7")], [(0, "Emaj7"), (8, "C#/F")], [(0, "B/F#"), (8, "F#"), (14, "D#7")], [(0, "G#m7"), (8, "E7")])
for i in range(4): PLAN[8 + i] = _W[i]; PLAN[12 + i] = _L[i]; PLAN[20 + i] = B._P[i]; PLAN[24 + i] = _U[i]; PLAN[28 + i] = _L[i]
PLAN.update({16: [(0, "F#m")], 17: [(0, "G"), (6, "C#7")], 18: [(0, "F#m"), (8, "Dmaj7")], 19: [(0, "E"), (4, "C#7")], 32: [(0, "A"), (3, "E7"), (6, "A")], 33: [(0, "A")], 34: [(0, "A")], 23: [(0, "F#m7"), (12, "D#7")]})
dn = lambda s, a, c: f"{s} 1.6 {a} .95 | {s + 2} .8 {a} .85 | {s + 3} 2.7 {c} 1. | {s + 6} 1.7 {a} .9"
WAR = {8: dn(0, "F#3", "E3") + " | " + dn(8, "E3", "D3"), 9: dn(0, "D3", "C#3") + " | " + dn(8, "C#3", "B2"), 10: "0 2.6 B2 1. | 3 2.6 B2 .95 n | 6 5.7 G3 1. S | 12 1.9 F#3 .95 | 14 1.9 F3 .95", 11: "0 5.6 F#3 1. f"}
LIFE_ = ("0 2.7 E4 1. | 3 2.6 C#4 .92 | 6 5.6 E4 1. | 12 1.8 F#4 .9 | 14 1.8 E4 .9", "0 2.7 D4 1. | 3 2.6 B3 .92 | 6 5.6 D4 1. | 12 1.8 E4 .9 | 14 1.8 D4 .9", "0 2.7 C#4 1. | 3 2.6 A3 .92 | 6 5.6 C#4 1. | 12 1.8 D4 .9 | 14 1.8 C#4 .9", "0 2.7 B3 .95 | 3 2.7 C#4 .95 | 6 2.7 D4 1. | 9 6. E4 1. S")
LIFE2 = ("0 2.7 C#4 1. | 3 2.6 A3 .92 | 6 5.6 C#4 1. | 12 1.8 D4 .9 | 14 1.8 C#4 .9", "0 2.7 B3 1. | 3 2.6 G#3 .92 | 6 5.6 B3 1. | 12 1.8 C#4 .9 | 14 1.8 B3 .9", "0 2.7 A3 1. | 3 2.6 F#3 .92 | 6 5.6 A3 1. | 12 1.8 B3 .9 | 14 1.8 A3 .9", "0 2.7 F#3 .95 | 3 2.7 A3 .95 | 6 2.7 A3 1. | 9 6. B3 1. S")   # a third below
LIFE = {b: LIFE_[b % 4] for b in (12, 13, 14, 15, 28, 29, 30, 31)}; LOWER = {b: LIFE2[b % 4] for b in (28, 29, 30, 31)}
BLOW = {16: "0 1.4 F#3 1. | 3 1.4 F#3 .95 | 6 2.4 E3 1. f", 17: "0 1.4 G3 1. | 3 1.4 G3 .95 | 6 2.4 F3 1. f"}
half = lambda s, a, c: f"{s} .8 {a} .9 | {s + 1} .8 {a} .85 | {s + 2} 1.8 {c} 1."
RUN = {18: " | ".join((half(0, "F#3", "A3"), half(4, "G#3", "B3"), half(8, "A3", "C#4"), half(12, "B3", "D4"))), 19: half(0, "B3", "E4") + " | " + half(4, "C#4", "F4") + " | 8 4.4 G#4 1. u"}
MM = (M0, M1, M2, M3); TOP = {20 + i: MM[i] for i in range(4)}


def up_(txt, k):
    N = "C C# D D# E F F# G G# A A# B".split(); o = []
    for q in txt.split("|"): f = q.split(); m = nn(f[2]) + k; f[2] = N[m % 12] + str(m // 12 - 1); o.append(" ".join(f))
    return " | ".join(o)


TOP.update({24 + i: up_(MM[i], 2) for i in range(4)}); HOME = {32: "0 1.6 A3 1. | 2 .8 A3 .9 | 3 2.6 G#3 1. | 6 5. A3 1."}
SX = {20 + i: SIX[4 + i] for i in range(4)}; SX.update({24 + i: up_(SIX[4 + i], 2) for i in range(4)}); SX[32] = "0 1.6 C#4 1. | 2 .8 C#4 .9 | 3 2.6 B3 1. | 6 5. C#4 1."
_BW = {8: "0 1.6 F#2 1. | 4 1.6 F#2 .9 | 8 1.6 B1 1. | 12 1.6 B1 .9 | 14 1.4 C#2 .8", 9: "0 1.6 D2 1. | 4 1.6 D2 .9 | 8 1.6 E2 1. | 12 1.6 E2 .9 | 14 1.4 C#2 .8", 10: "0 2.2 B1 1. | 4 1.4 B1 .9 | 6 2. G2 1. | 9 1.8 G2 .9 | 12 1.8 C#2 1. | 14 1.6 C#2 .95", 11: "0 2.4 F#1 1. | 4 1.6 F#2 .9 | 8 1.6 F#1 1. | 11 1.2 C#2 .9 | 12 1.3 E2 .95 | 14 1.7 G#1 .95 >A1"}
_BL = {0: hb(0, "A1", "A2") + " | " + hb(8, "A1", "E2"), 1: hb(0, "G#1", "G#2") + " | " + hb(8, "G#1", "E2"), 2: hb(0, "F#1", "F#2") + " | " + hb(8, "F#1", "C#2"), 3: hb(0, "D2", "D2") + " | " + hb(8, "E2", "E2")}
_BR = {16: "0 2.2 F#1 1. | 3 2.2 F#1 1. | 6 2.4 E2 1.", 17: "0 2.2 G1 1. | 3 2.2 G1 1. | 6 2.4 C#2 1.", 18: " | ".join(f"{s} 1.6 {n} .95" for s, n in zip(range(0, 16, 2), "F#1 F#1 F#1 F#1 D2 D2 D2 D2".split())), 19: "0 1.6 E2 .95 | 2 1.6 E2 .95 | 4 1.6 F2 .95 | 6 1.6 F2 1. | 8 3.6 C#2 1."}
BASS2 = dict(_BW); BASS2.update(_BR); BASS2.update({b: _BL[b % 4] for b in (12, 13, 14, 15, 28, 29, 30, 31)}); BASS2.update({20 + i: B._B[i] for i in range(4)})
def bup(txt, k): return " | ".join(" ".join([q.split()[0], q.split()[1], up_("0 1 " + q.split()[2], k).split()[2]] + [(">" + up_("0 1 " + x[1:], k).split()[2]) if x[0] == ">" else x for x in q.split()[3:]]) for q in txt.split("|"))
BASS2.update({24 + i: bup(B._B[i], 2) for i in range(4)}); BASS2[27] = "0 1.3 G#2 .95 | 3 2.2 G#2 1. | 6 1.2 G#2 .85 | 8 1.3 E2 .95 | 11 1.2 B1 .9 | 12 1.3 E2 .95 | 14 1.7 E2 .9"; BASS2[32] = "0 1.3 A1 1. | 3 2.2 E2 1. | 6 1.6 A1 1. | 8 1.3 A2 .95 | 11 1.2 E2 .9 | 12 1.3 A2 .95 | 14 1.7 E2 .9"; BASS2[23] = "0 1.3 F#2 .95 | 3 2.2 F#2 1. | 6 1.2 F#2 .85 | 8 1.3 F#1 .95 | 11 1.2 C#2 .9 | 12 1.3 D#2 .95 | 14 1.7 G2 .9 >G#2"; BASS2[33] = "0 6. A1 1."


class Long(Hill):
    """the desk (its hands are seeded with the name of the approved song) with two crews: while the approved score plays (old=True) nothing that begins at bar 8 or later is taken; afterwards nothing before it"""
    old = True
    def add(s, bus, x, t, g=1., p=0.):
        if s.old != (t < s.t(N0) - .021): return
        return super().add(bus, x, t, g, p)
    def note(s, log, b, *a, **k):
        if s.old and b >= N0: return
        return super().note(log, b, *a, **k)
    def mark(s, b, *a, **k):
        if s.old and b >= N0: return
        return super().mark(b, *a, **k)


FULL_ = [12, 13, 14, 15] + list(range(20, 33))


def drums2(D):
    TH = dict(f1=46.5, f0=225, g=2.1, real=.45)
    for b in range(N0, 33):
        f = b % 4 == 3
        if b in (16, 17): thump(D, b, (0, 3, 6), 1., hold=.05, dec=.085, length=.31, click=.42, **TH); D.kicks += []
        elif b == 19: thump(D, b, (0, 4), 1., hold=.05, dec=.085, length=.31, click=.42, **TH); thump(D, b, (2, 6, 8), .8, hold=.03, dec=.06, length=.24, click=.42, **TH)
        elif b == 18: thump(D, b, range(0, 16, 2), .92, hold=.035, dec=.065, length=.24, click=.42, **TH)
        else:
            thump(D, b, (0, 4, 8, 12), 1., hold=.05, dec=.085, length=.31, click=.42, **TH)
            if b >= 12: thump(D, b, (10,) if not f else (10, 14), .72, f1=46.5, f0=225, hold=.030, dec=.06, length=.22, g=2.0, click=.4, real=.4)
        if b < 12:                                                              # boots and the field drum
            boots(D, b, (0, 4, 8, 12) if b != 11 else (0, 4, 8, 10, 12, 14), 1., n=4)
            hits(D, b, ("8..5 7.55 8..5 7.75", "8..5 7.55 8.55 7777", "8..5 7.55 8..5 7.75", "9... 8... 8.7. 8899")[b - 8], "rope", "field", 1., .15); tcha(D, b, (12,) if b != 11 else (4, 12), .8)
            hits(D, b, "9......." + ("9......." if b != 10 else "9...9..."), "surdo", "surdo", 1., 0.); continue
        if b in (16, 17):
            for st in (0, 3, 6): D.add("axe", S.drum("sn_tight", .99, pitch=-4, length=.20) * 10, D.t(b, st), 1., .1); D.add("axe", S.drum("gran", .95, idx=st) * 10, D.t(b, st), .8); D.add("axe", S.drum("stomp2", .99, pitch=-3) * 10, D.t(b, st) + .004, .9, -.2); D.note("axe", b, st, 1, 40, 1.)
            hits(D, b, "........ 7.557.77" if b == 16 else "........ 77.777.7", "conga", "toms", 1., .2); hits(D, b, "........ 6.6.6.6.", "egg", "shki", 1., .3); tamborim(D, (b,), "........ .7.7.7.7", g=1., p=-.45); continue
        if b == 18: roll(D, 18); hats(D, b, "6464 6464 6464 6464", "hh_c", "hat", -.25); tcha(D, b, (4, 12), .9); continue
        if b == 19: tcha(D, b, (0, 2, 4, 5, 6, 7), .9); smack(D, b, (8,), .9, .7, .9, crowd=1., synth=.4); continue
        tcha(D, b, (3, 6, 12)); tcha(D, b, (15,) if not f else (14, 15), .45); smack(D, b, (12,), .9, .7, .9, crowd=1., synth=.4)
        hits(D, b, "9... .... 7.8. ....", "tumba", "toms", 1., -.2, -3); hits(D, b, "...8 ..8. .... 8..5", "quinto", "toms", 1., .25); hits(D, b, "9.......9.......", "surdo", "surdo", 1., 0.)
        hats(D, b, "..8. ..8. ..8. ..8.", "hh_o", "ohat", .25, .10); hats(D, b, "6464 6464 6464 6464", "hh_c", "hat", -.25); hits(D, b, "8.5. 8.5. 8.5. 8.5.", "shk_d", "shk", 1., .4)
    tamborim(D, FULL_, "..7. 77.7 ..7. 77.7", g=1., p=-.45)
    for b in range(20, 28):                                                     # an agogo from the second drop on: two bells, one answers the other
        for i, c in enumerate("H.H..L.L.H..L.L." if b % 2 == 0 else "H.H..L.L.HH.L..."):
            if c != ".": D.add("ago", S.drum("ago_h" if c == "H" else "ago_l", .9, pitch=(0 if c == "H" else 1) + (2 if b >= 24 else 0)) * 10, D.t(b, i) + D.hum(.0015), .95 if i % 4 == 0 else .75, .35); D.note("ago", b, i, 1, 76 if c == "H" else 69, .8)
    for b, v, w in ((8, .7, 1.), (12, .8, .7), (16, .7, 1.), (20, 1., 1.), (24, 1., 1.), (28, 1., 1.), (32, .6, .7), (33, 1., 1.)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    thump(D, 33, (0,), 1., hold=.05, dec=.085, length=.31, click=.42, **TH); smack(D, 33, (0,), .9, .7, .9, crowd=1., synth=.4)
    for i, c in enumerate("...x..x."):                                       # the hands of the beginning are back before the loop
        if c == "x": [D.add("hands", S.drum("clap_g", .9) * 10, D.t(33, i) + abs(D.hum(.004)), .8, q) for q in (-.4, .4)]
    L = basslines(D, BASS2, gate=.96); subline(D, L, bal=.55, g=1.7, dec=1.6, punch_=5, harm=.34)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", rubber(m, d, to, v, fc=210., env=1900., dec=.075, res=.42, g=2.2), t); D.add("fing", funk(m, d, to, v, i, slap=.1), t)


def roll(D, b):
    """the field drum rolls up into the held breath"""
    for i in range(32): u = i / 31; D.add("field", S.drum("rope", .55 + .4 * u) * 10, D.t(b, i * .5) + D.hum(.001), .45 + .75 * u, .15)
    for i in range(12): D.add("field", S.drum("rope", .95) * 10, D.t(b + 1, i * .5) + D.hum(.001), 1.1, .15)


def choir(D, sg, idx=0, g=1.): men(D, "coro", sg, idx=idx, g=g)


def tunes2(D):
    sg = part(D, WAR, "lead"); bones(D, "tbn", sg, idx=3); blow(D, "sax", up8(sg), "sax_vb", "sax_st", p=.12, idx=3, glide=.06); men(D, "coro", sg, idx=2, g=.8); saws(D, "stack", sg, base=420, env=1700, dec=.14, sub=.35)
    for a, z in ((12, 16), (28, 32)):
        sg = part(D, {b: LIFE[b] for b in range(a, z)}, "lead"); blow(D, "sax", sg, "sax_vb", "sax_st", p=.08, idx=a, glide=.05); men(D, "coro", up8(sg, -12), idx=a, g=.9)
        if a == 28: bones(D, "tbn", sg, idx=a); lo = part(D, LOWER, "sixth"); blow(D, "sax2", lo, "sax_nv", "sax_st", p=.45, idx=5); blow(D, "tpt", up8(sg, 12), "tpt_s", "tpt", p=-.25, bite=.9, idx=a, glide=.05); saws(D, "stack", sg, base=520, env=2300, dec=.12, sub=.35)
        else: bones(D, "tbn", up8(sg, -12), idx=a, g=.55, bite=.3)
    sg = part(D, BLOW, "lead"); bones(D, "tbn", sg, idx=5, g=1.1, bite=1.); blow(D, "sax", up8(sg), "sax_vb", "sax_st", p=.12, idx=7); men(D, "coro", sg, idx=4); saws(D, "stack", sg, base=620, env=2800, dec=.12, sub=.35)
    sg = part(D, RUN, "lead"); bones(D, "tbn", sg, idx=2); blow(D, "sax", sg, "sax_vb", "sax_st", p=.12, idx=9); saws(D, "stack", sg, base=620, env=2800, dec=.1, sub=.35); blow(D, "tpt", up8(sg, 12), "tpt_s", "tpt", p=-.25, bite=.9, idx=3)
    for a, z in ((20, 24), (24, 28), (32, 33)):
        TT = HOME if a == 32 else {b: TOP[b] for b in range(a, z)}; sg = part(D, TT, "lead"); bones(D, "tbn", sg, idx=a); blow(D, "sax", sg, "sax_vb", "sax_st", p=.12, idx=a, glide=.06); men(D, "coro", up8(sg, -12), idx=a)
        blow(D, "tpt", up8(sg, 12), "tpt_s", "tpt", p=-.25, bite=.9, idx=a, glide=.05); saws(D, "stack", sg, base=520, env=2300, dec=.12, sub=.35); sx = part(D, {b: SX[b] for b in range(a, z)}, "sixth"); blow(D, "sax2", sx, "sax_nv", "sax_st", p=.45, idx=a + 1)
    return D


def band2(D):
    for b in FULL_ + [8, 9, 10]:
        war = b < 12
        for st, v in ((2, .9), (5, .8), (10, .95), (13, .85)):
            if (b % 4 == 3 and st > 8 and b not in (15, 31)) or war: continue
            [D.add("pno", key("piano", m, D.d(b, st, 1.1), 1., 0, rel=.05) * v, D.t(b, st) + .002 * i, .5, .4 * (2 * i / 3 - 1)) for i, m in enumerate(lowv(b, st) + [lowv(b, st)[0] + 12])]
        for st, l in ((2, .9), (6, .9), (10, .9), (14, .9)):
            if b >= 20: D.add("org", stab(highv(b, st), D.d(b, st, l), .9, 2600.), D.t(b, st))
        if b in range(12, 16) or b in range(28, 32):                            # the cavaquinho
            for i, (st, v, l) in enumerate(((0, .9, 1.6), (2, .75, .8), (3, .95, 1.8), (6, .95, 1.6), (8, .7, .8), (9, .9, .9), (11, .95, 1.6), (14, .9, 1.6))): D.add("cavq", cavaco([m + 12 if m < 57 else m for m in lowv(b, st)] + [lowv(b, st)[0] + 12], D.d(b, st, l), v, up=i % 2 == 1, idx=i), D.t(b, st), 1., .30); D.note("cavq", b, st, l, lowv(b, st)[0], v)
            for st in (2, 6, 10, 14): D.add("shki", S.drum("pand_f" if st % 4 else "pand_d", .9) * 10, D.t(b, st), .8, -.3)
    for b, st, l in ((8, 0, 8), (8, 8, 8), (9, 0, 8), (9, 8, 8), (10, 0, 6), (10, 6, 6), (10, 12, 4), (11, 0, 8)):  # violas and violins, low and close, under the war
        for i, m in enumerate(lowv(b, st)): D.add("str", vsec(m, D.d(b, st, l * .96), .9, i, "va_su" if m < 62 else "vn_su", solo=.4), D.t(b, st) - .02, 1., .5 * (i - 1))
    for b in (24, 25, 26, 27):                                                 # violins sing over the top of the hill
        for st, l, m in {24: ((0, 8, "D#5"), (8, 8, "C#5")), 25: ((0, 8, "B4"), (8, 8, "C#5")), 26: ((0, 12, "D#5"), (12, 4, "C#5")), 27: ((0, 8, "D#5"), (8, 4, "G#4"))}[b]: D.add("str", vsec(nn(m), D.d(b, st, l * .97), .95, b, "vn_su", solo=.5), D.t(b, st) - .02, 1.2, -.2); D.note("viol", b, st, l, nn(m), .9)
    runup(D, "str", 23, 12, "D#4 F4 F#4 G4 G#4 A#4 C5 D5".split(), v0=.5, g=1.2); runup(D, "str", 27, 12, "E4 F#4 G#4 A4 B4 C#5 D5 D#5".split(), v0=.5, g=1.2); runup(D, "str", 11, 12, "E4 F#4 G#4 A4 B4 C#5 D5 D#5".split(), v0=.5, g=1.)
    H = ((8, .8, 0, 5, 1.), (10, .8, 6, 11, 1.), (11.9, .7, 1, 6, .9), (13, .7, 7, 12, 1.), (14.2, 1.6, 11, 2, 1.))
    for b, k in ((23, 0), (32, 0)): D.add("cuica", cuica([(D.d(b, 8, a - 8) if a > 8 else 0., D.d(b, a, l), 57 + k + x, 57 + k + y, v) for a, l, x, y, v in H], 1., b, rub=1.2), D.t(b, 8), 1., -.3); D.mark(b, 8, "the hill laughs", 2)
    for b in (16, 17): D.add("cuica", cuica([(0., D.d(b, 10, 1.4), 64, 61, .9), (D.d(b, 10, 2.), D.d(b, 12, 2.4), 63, 57, 1.)], 1., b, rub=1.2), D.t(b, 10), .8, -.3)          # the hill does not laugh
    for b in (23, 32): [D.add("men", men_hey(D, 0 if b == 32 else i), D.t(b, st) - .01, 1., p) for i, (st, p) in enumerate(((8, -.4), (12, .4)))]
    D.add("men", men_hey(D, 1), D.t(33) - .01, 1.2, 0.)
    a = D.t(19, 8); D.add("air", rise(D.t(20) - a, 3) * .8, a, 1.); D.add("air", rise(D.t(12) - D.t(11, 8), 4) * .6, D.t(11, 8), .8); D.add("air", rise(D.t(24) - D.t(23, 8), 5) * .6, D.t(23, 8), .8)
    for m in (45, 52, 57, 61, 64, 69): D.add("pno", key("piano", m, 1.2, 1., 0, rel=.3), D.t(33), .5, (m - 57) / 30)                                                                     # the home chord, let ring
    sg = part(D, {33: "0 6.5 A3 1."}, "lead"); bones(D, "tbn", sg, idx=1); blow(D, "sax", up8(sg, 4), "sax_vb", "sax_st", p=.12, idx=2); men(D, "coro", up8(sg, -12), idx=6)


def song(only=None):
    D = Long(B.NAME, BPM, SW, UP, NB); D.t60 = 1.1; D.echo = .75
    B.rhythm(D); B.tune(D); B.street(D)
    for b, st, w, k in ((-3, 8, "first step up the hill", 3), (-2, 0, "second step", 2), (-2, 8, "third", 2), (-1, 0, "fourth", 2), (-1, 8, "the top", 2), (-1, 13, "it slides down", 2), (0, 0, "DROP: from the bottom, everybody", 3), (2, 0, "the top: a long shout", 3), (4, 0, "up again, with a second voice above", 3)): D.mark(b, st, w, k)
    D.old = False; drums2(D); tunes2(D); band2(D)
    for b, st, w, k in ((8, 0, "THE WAR: the tune walks down", 3), (10, 6, "the bottom: a long low shout", 2), (12, 0, "LIFE: A major, the second tune", 3), (16, 0, "THE CITY COMES: three blows", 3), (17, 0, "three blows more", 3), (18, 0, "the climb in double time", 2), (19, 8, "held breath", 3), (20, 0, "DROP 2: everybody climbs", 3), (22, 0, "the long shout", 2), (24, 0, "ONE TONE HIGHER", 3), (26, 0, "the longest shout", 2), (28, 0, "HOME: the second tune, whole band", 3), (32, 0, "the last phrase ends on the home note", 3), (33, 0, "last hit", 3)): D.mark(b, st, w, k)
    return D


T = dict(B.T); FX = dict(B.FX); T.update(field=-20.5, boots=-24., axe=-15., cavq=-20.5, str=-20.5, air=-30., ago=-28.5)
FX.update(field=dict(hp=170, lp=8500, room=.3, soft=-3), boots=dict(hp=90, lp=6000, room=.35, soft=-4), axe=dict(hp=60, lp=8000, room=.45, plate=.12, soft=-2), cavq=dict(hp=300, lp=9000, room=.16, plate=.08, soft=-4), str=dict(hp=180, lp=9000, room=.2, plate=.25, pump=.3), air=dict(hp=400, lp=9000, pump=.2), ago=dict(hp=400, lp=8000, room=.2, soft=-5))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 12, "war"), (12, 16, "life"), (16, 20, "the city comes"), (20, 24, "drop 2"), (24, 28, "one tone higher"), (28, 33, "home")]
