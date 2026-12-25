"""THE ROTTING FACTORY GIRLS, the whole song: demo A (STRIKE ANYWHERE) grown to 14 beats + 34 bars = 66.18 s. 136 BPM, E minor with F natural and D sharp.
Bars 1-8 are the demo itself (song_a.py, same performance, same faders). From bar 9 on (index 8) this file:
 9-16  THE ACHE: the same motif turned round - first the flame, then the two strikes. One violin sings over the panting squeezebox; from bar 13 a sequencer crawls through the bone
17-20  THE LAMP GOES OUT: no kick for two bars, a glass sings the tune in the dark; then the floor comes back under it
21-24  ONE BY ONE: the tune low down, one voice more in every bar, over a street drum
25-32  THE STREET: everybody; the second time the chords under the tune are darker and the glass is back: the poison stayed
33-34  the opening again: one violin, the clock, a match. The last beat runs into the first."""
from strike import *
import song_a as A
NAME, BPM, SW, UP, NB, LUFS, CEIL, KEY = "ROTTING_FACTORY_GIRLS_FULL", A.BPM, A.SW, A.UP, 34, A.LUFS, A.CEIL, A.KEY
T0, T1, T2, T3, T7, RUN = A.T0, A.T1, A.T2, A.T3, A.T7, A.RUN
# the ache: long first, then two short
ACHE = {8: "0 5.7 E5 1. u | 6 1.8 D5 .92 | 8 3.7 C5 .97 s | 12 3.7 A4 .95 s", 9: "0 5.7 B4 1. S | 6 1.8 C5 .92 | 8 3.7 B4 .97 s | 12 3.7 G4 .97 s",
        10: "0 5.7 A4 1. u | 6 1.8 B4 .92 | 8 3.7 D#5 1. S | 12 1.7 C5 .92 | 14 1.8 A4 .92", 11: "0 3.7 G4 1. s | 4 1.8 G4 .9 | 6 .95 F4 .94 | 7 6.6 E4 1. s",
        12: "0 5.7 E5 1. u | 6 1.8 F5 .94 | 8 3.7 E5 .97 s | 12 1.7 C5 .92 | 14 1.8 A4 .92", 13: "0 5.7 G5 1. S | 6 1.8 F#5 .92 | 8 3.7 E5 .97 s | 12 3.7 B4 .97 s",
        14: "0 5.7 F5 1. S | 6 1.8 E5 .92 | 8 3.7 C5 .97 s | 12 3.7 A4 .97 s", 15: "0 1.7 C5 .94 | 2 1.7 C5 .94 | 4 3.8 D#5 1. S | 8 1.7 D#5 .95 | 10 1.7 D#5 .95 | 12 1.8 F#5 1. S"}
DARK = {16: "0 1.7 B4 .8 | 2 1.7 B4 .8 | 4 3.9 C5 1. S | 8 1.7 A4 .8 | 10 1.8 A4 .8 | 12 3.9 G4 .95 S", 17: "0 1.7 A4 .8 | 2 1.7 A4 .8 | 4 3.9 B4 1. S | 8 1.7 G4 .8 | 10 .95 F4 .85 | 11 4.9 E4 1. S",
        18: "0 1.7 C5 .85 | 2 1.7 C5 .85 | 4 3.9 E5 1. S | 8 1.7 D5 .85 | 10 1.8 C5 .85 | 12 3.9 A4 .95 S", 19: "0 1.7 B4 .85 | 2 1.8 C5 .85 | 4 3.9 D#5 1. S | 8 1.7 C5 .85 | 10 1.8 D#5 .9 | 12 3.9 F#5 1. S"}
TUNE = {**ACHE, 20: T0, 21: T1, 22: "0 1.7 C5 .94 | 2 1.7 C5 .94 | 4 3.8 E5 1. S | 8 1.7 C5 .94 | 10 1.7 C5 .94 | 12 3.7 E5 1. S", 23: "0 .95 B4 .9 | 1 .95 C5 .92 | 2 1.8 D#5 .95 | 4 .95 B4 .9 | 5 .95 C5 .92 | 6 1.8 D#5 .95 | 8 .95 B4 .92 | 9 .95 C5 .94 | 10 .95 D#5 .96 | 11 2.6 F#5 1. S", **{b: (T0, T1, T2, T7)[b % 4] for b in range(24, 28)}, **{b: (T0, T1, T2, T3)[b % 4] for b in range(28, 32)}, 32: T2, 33: "0 1.7 B4 .94 | 2 1.8 C5 .92 | 4 3.8 D#5 1. S | 8 .95 B4 .9 | 9 .95 C5 .92 | 10 .95 D#5 .95 | 11 1.1 F#5 1."}
LONG = {24: "0 7.8 G4 .95 | 8 7.6 E5 1. S", 25: "0 9.8 D5 .95 s | 11 4.6 B4 1. s", 26: "0 7.8 E5 .95 | 8 3.8 F5 .95 s | 12 3.6 E5 .95 s", 27: "0 7.8 D#5 1. S | 8 3.8 A4 .95 s | 12 3.6 G4 .95 s",
        28: "0 7.8 E5 1. | 8 3.8 C5 .95 s | 12 3.6 B4 1. s", 29: "0 3.8 C5 .95 S | 4 5.8 D5 .95 s | 11 4.6 B4 .95 s", 30: "0 7.8 A4 .95 S | 8 7.6 F4 .95 S", 31: "0 7.8 F#4 1. S | 8 5.6 A4 1. S"}
CH = {**A.CH, "G": ("G1", "G3 B3 D4", "D4 G4 B4"), "D": ("D2", "F#3 A3 D4", "D4 F#4 A4")}
PLAN = {b: A.PLAN[b] for b in A.PLAN if b < 8}
PLAN.update({8: [(0, "Am")], 9: [(0, "Em")], 10: [(0, "B7")], 11: [(0, "Em"), (6, "F"), (7, "Em")], 12: [(0, "Am")], 13: [(0, "Em")], 14: [(0, "F")], 15: [(0, "B7")]})
for b in (16, 20, 24): PLAN[b] = [(0, "Em"), (4, "C"), (8, "Em")]
for b in (17, 21, 25): PLAN[b] = [(0, "Em"), (9, "F"), (11, "Em")]
for b in (18, 22, 26, 32): PLAN[b] = [(0, "Am")]
for b in (19, 23, 27, 31, 33): PLAN[b] = [(0, "B7")]
PLAN[27] = [(0, "B7"), (12, "Em")]; PLAN[28] = [(0, "Em"), (4, "Am"), (8, "F"), (12, "Em")]; PLAN[29] = [(0, "F"), (4, "Em"), (9, "F"), (11, "Em")]; PLAN[30] = [(0, "Am"), (8, "F")]; PLAN[26] = [(0, "Am"), (8, "F"), (12, "Am")]; PLAN[34] = [(0, "Em")]
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
def bb(r, last, hi=None, mid=None): R = nn(r); N = "C C# D D# E F F# G G# A A# B".split(); up = N[(R + 12) % 12] + str((R + 12) // 12 - 1); return f"2 1.8 {r} 1. | 6 .95 {r} .95 | 7 .95 {hi or up} .8 | 10 1.8 {mid or r} 1. | 14 1.8 {last} .95"
BASS = {8: bb("A1", "G1"), 9: bb("E2", "D2"), 10: bb("B1", "D#2"), 11: "2 1.8 E2 1. | 6 .95 F2 .95 | 7 .95 E2 .9 | 10 1.8 E2 1. | 13 .9 E3 .8 | 14 1.8 G2 .95", 12: bb("A1", "G1"), 13: bb("E2", "E2"), 14: bb("F2", "C2"), 15: "2 1.8 B1 1. | 6 1.8 B1 .95 | 10 1.6 B1 1. | 12 1.6 D#2 1.",
        18: bb("A1", "C2"), 19: "2 1.8 B1 1. | 6 1.8 B1 .95 | 10 1.8 B1 1. | 14 1.6 D#2 1.", **{b: A._B[b % 4] for b in (20, 21, 22, 24, 25, 26)}, 23: "2 1.8 B1 1. | 6 1.8 F#2 .95 | 10 1.8 B1 1. | 13 .9 B1 .9 | 14 1.8 D#2 1.", 27: A.BASS[7],
        28: "2 1.8 E2 1. | 6 .95 A1 .95 | 7 .95 A2 .8 | 10 1.8 F2 1. | 14 1.8 E2 .95", 29: "2 1.8 F2 1. | 6 .95 E2 .95 | 7 .95 E3 .8 | 10 .95 F2 1. | 11 .95 E2 .9 | 14 1.8 E2 .95", 30: bb("A1", "C2", mid="F2"), 31: "2 1.8 B1 1. | 6 1.8 F#2 .95 | 10 1.8 B1 1. | 13 .9 B1 .9 | 14 1.6 B2 1."}
FULL_ = [b for b in range(8, 32) if b not in (16, 17)]


def rhythm(D):
    for b in FULL_:
        S1, S2, S3, S4 = b < 16, 16 <= b < 20, 20 <= b < 24, b >= 24; cut = b == 15; Z = lambda p, n=14: p.replace(" ", "")[:n] + "." * (16 - n) if cut else p
        thump(D, b, (0, 4, 8, 12), 1., f1=49, f0=225, hold=.055, dec=.092, length=.33, g=2.3, click=.48, real=.44)
        if b != 18: smack(D, b, (4, 12), .85 if S2 else 1., .7, 1., crowd=.8, synth=.7)
        hats(D, b, Z("4252 4252 4252 4253"), "hh_c", "hat", -.3); (b > 18 or S1) and hats(D, b, Z("..9. ..9. ..9. ..9."), "hh_o", "ohat", .22, .12)
        if not S2: hits(D, b, Z("..6. ..6. ..6. ..65") if not S4 else "5.7. 5.7. 5.7. 5.75", "tamb2", "tamb", 1., .46); hits(D, b, Z("...4 .... ...5 ..4."), "conga", "hands", 1., -.34)
        for i in range(0, 14 if cut else 16, 2): D.add("clock", tock(88 if i % 4 == 0 else 83, .9, i), D.t(b, i), 1., -.25 if i % 4 == 0 else .25)
        for i, v in ((3, .7), (7, .55), (11, .75), (15, .9)): not (cut and i > 13) and D.add("box", rattle(v, D.k("box")), D.t(b, i) - .012, 1., .3)
        if S3 or S4: hits(D, b, "7.35 7.35 7.35 7535" if b % 4 == 3 else "7.35 7.35 7.35 7.35", "sn_g", "street", 1.6, .1); hits(D, b, "9... .... 8... ....", "tom_l", "stomp", 1., 0., pitch=-3); hits(D, b, "9... .... 8... ....", "gran", "stomp", .6, 0., pitch=2)
        if b in (11, 19, 27, 31): [D.add("skin", S.drum("tom_h" if i < 14 else "tom_l", v) * 10, D.t(b, i), v, -.25 + .12 * (i - 12)) for i, v in ((13, .7), (14, .85), (15, 1.))]
        if b in (15, 23): [D.add("skin", S.drum("tom_h" if i < 11 else "tom_l", v) * 10, D.t(b, i), v, -.3 + .1 * (i - 8)) for i, v in ((8, .5), (9, .55), (10, .65), (11, .75), (12, .9), (13, .9)) + (((14, .95), (15, 1.)) if b == 23 else ())]
    for b, v, w in ((8, .9, .9), (12, .8, .8), (18, .7, .8), (20, .8, 1.), (24, 1., 1.), (28, .9, .9), (32, .6, .9)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    # the lamp goes out: clock, a heart, a match
    for b in (16, 17):
        for i in range(0, 16, 2): D.add("clock", tock(88 if i % 4 == 0 else 83, .9, i), D.t(b, i), 1.25, -.25 if i % 4 == 0 else .25)
        heart(D, b, (0, 3, 8, 11), 1.); D.add("box", rattle(.9, D.k("box")), D.t(b, 6) - .012, 1.1, .3); D.add("box", rattle(.9, D.k("box")), D.t(b, 14) - .012, 1.1, .3)
    D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(16), 1.1); D.add("rise", rise(D.beat * 2, 4, 400, 5000), D.t(18) - D.beat * 2, .8); D.add("rise", rise(D.beat * 2, 5, 500, 7000), D.t(24) - D.beat * 2, .9)
    # the end is the beginning
    for i in range(0, 28, 2): D.add("clock", tock(88 if i % 4 == 0 else 83, .9, i), D.t(32 + i // 16, i % 16), 1.25, -.25 if i % 4 == 0 else .25)
    for i in range(0, 28, 4): heart(D, 32 + i // 16, [i % 16], .85 if i % 8 else 1.)
    for i in range(6, 28, 8): D.add("box", rattle(.9, D.k("box")), D.t(32 + i // 16, i % 16) - .012, 1.1, .3); D.add("snap", S.drum("snap", .9) * 10, D.t(32 + (i - 2) // 16, (i - 2) % 16), .9, -.2)
    D.add("match", ignite(1., 4, .20, .30), D.t(15, 14), 1.6, .05); D.add("match", ignite(.9, 5, .40, .06), D.t(33, 12), 1.1, .1)
    L = basslines(D, BASS, gate=.95); subline(D, L, bal=.6, g=1.8, dec=1.2, punch_=5, harm=.34)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", upbass(m, d, v, i), t); D.add("synb", oak(m, d, to, v, g=1.9, knock=.6), t)


def street(D, a, z, sq=1., hi=0.):
    """the demo's tutti"""
    sg = part(D, {b: TUNE[b] for b in range(a, z)}, "lead"); lg = [(t, d * 1.02, m, v, f) for t, d, m, v, f in sg]
    soloist(D, "solo", lg, 1., -.05, .5, a); squeeze(D, "reed", [(t, d * .96, m, v, f) for t, d, m, v, f in sg], sq); saws(D, "stack", sg, base=700, env=3200, dec=.13); saws(D, "stack", up8(sg, -12), .8, base=600, env=2600, sub=0.)
    for i, (t, d, m, v, f) in enumerate(sg):
        D.add("lead", vsec(m, d * .9, v, i, "va" if m < 66 else "vn", solo=.4), t - .010, 1.); D.add("lead", chug([m - 12], .2, v, i), t - .008, .8)
        if hi and m + 12 <= 90: D.add("lead", vsec(m + 12, d * .85, v, i, "vn", solo=.2), t - .010, hi)


def tune(D):
    # the ache: a violin over the band, a cello under it the second time
    for a, z in ((8, 12), (12, 16)):
        sg = part(D, {b: ACHE[b] for b in range(a, z)}, "lead"); lg = [(t, d * 1.02, m, v, f) for t, d, m, v, f in sg]
        soloist(D, "solo", lg, 1.15, -.05, .7, a); saws(D, "stack", up8(sg, -12), .8, base=560, env=2200, dec=.16, sub=.3, vib=.08); squeeze(D, "reed", [(t, d * .94, m, v, f) for t, d, m, v, f in sg], .62, low=True, vib=True)
        for i, (t, d, m, v, f) in enumerate(sg): D.add("lead", vsec(m, d * .9, v, i, "va" if m < 66 else "vn", solo=.5), t - .010, .9)
        if a == 12:
            for y, t in sing(up8(lg, -12), "vc_sus", glide=.09, idx=2, bite="kc_st"): D.add("celli", y, t - .012, 1.1, .25)
    # in the dark
    gl = part(D, DARK, "lead"); glass(D, "glow", gl, 1., .15); glass(D, "glow", up8([(t, d, m, v, f) for t, d, m, v, f in gl if d > .3], 12), .30, -.3)
    for i, (t, d, m, v, f) in enumerate(gl): D.add("pend", pizz(m, .3, v, i, solo=.3) * .7, t, .9, -.2)
    saws(D, "stack", up8([q for q in gl if q[0] >= D.t(18) - .01], -12), .7, base=420, env=1600, dec=.16, sub=.3)
    for k, b in enumerate((16, 17)): [D.add("drone", play("vc_sus", m, 4 * D.beat + .15, 1., k, .12, None, .2, .08, tilt=False) * 7 * (.9 if m < 45 else .7), D.t(b), 1.1, p) for m, p in ((40, -.3), (47, .3), (52, .1))]
    # one by one
    for n, b in enumerate((20, 21, 22, 23)):
        sg = part(D, {b: TUNE[b]}, "lead"); lo_ = up8(sg, -12)
        for i, (t, d, m, v, f) in enumerate(lo_): D.add("lead", chug([m, m - 12] if m - 12 >= 40 else [m], .24, v, i), t - .008, 1.); D.add("low", play("tbn", m, d * .85, 1., i, .06, [(0, -.6), (.03, 0)], tilt=False) * 6 * v, t - .004, 1., -.2)
        saws(D, "stack", lo_, 1.05, base=520, env=2600, dec=.13, sub=.4)
        for y, t in sing([(t, d * 1.02, m, v, f) for t, d, m, v, f in lo_], "vc_sus", glide=.08, idx=n, bite="kc_st"): D.add("celli", y, t - .012, 1.2, .2)
        if n >= 1: [D.add("lead", vsec(m, d * .9, v, i, "va", solo=0.), t - .010, .9) for i, (t, d, m, v, f) in enumerate(sg)]
        if n >= 2: soloist(D, "solo", [(t, d * 1.02, m, v, f) for t, d, m, v, f in sg], .8, -.05, .4, b)
        if n >= 3: squeeze(D, "reed", [(t, d * .96, m, v, f) for t, d, m, v, f in sg], .9)
    street(D, 24, 28, 1., .5); street(D, 28, 32, 1., .55)
    an = part(D, LONG, "answer")
    for bk, g, p in (("vc_sus", 1.1, .25), ("va_sus", 1., -.35), ("vn_sus", .5, .5)):
        for y, t in sing(an, bk, glide=.10, idx=1, bite="kc_st" if bk == "vc_sus" else None): D.add("celli", y, t - .012, g, p)
    for i, (t, d, m, v, f) in enumerate(an): D.add("low", play("tbn", m - 12, min(d, 1.1), 1., i, .10, [(0, -.5), (.05, 0)], tilt=False) * 5 * v, t, .8, -.3)
    gb = part(D, {30: "4 11.8 C6 .8 S", 31: "0 13.6 D#6 .85 S"}, "glow"); glass(D, "glow", gb, .42, -.2)
    # the end is the beginning
    op = part(D, {32: TUNE[32], 33: TUNE[33]}, "lead"); soloist(D, "solo", [(t, d * 1.02, m, v, f) for t, d, m, v, f in op], 1., -.05, .3, 1)
    [D.add("drone", play("vc_sus", m, 4 * D.beat + .1, 1., k, .12, None, .2, .08, tilt=False) * 7 * (.9 if m < 45 else .7), D.t(32 + k), 1. if k == 0 else .9, p) for k in (0,) for m, p in ((40, -.3), (47, .3), (52, .1))]; [D.add("drone", play("vc_sus", m, 3 * D.beat, 1., 1, .12, None, .2, .08, tilt=False) * 7 * .75, D.t(33), .9, p) for m, p in ((47, -.3), (54, .3), (57, .1))]


def yard(D):
    for b in FULL_:
        for st in (2, 6, 10, 14):
            if b == 15 and st > 13: continue
            q = low(b, st); g = .85 if b < 16 else .6 if b >= 20 else .5; [D.add("chank", key("harm", m, .13, 1., 0, rel=.03, start=.015), D.t(b, st), .6 * g / .6, (-.45, .45, .1)[i]) for i, m in enumerate(q)]; D.add("chank", pizz(q[0], .18, .9, D.k("pz"), solo=0.) + pizz(q[2], .18, .9, D.k("pz"), solo=0.), D.t(b, st) - .004, .8)
        P_ = [low(b, i)[2 if i % 4 == 0 else 1] for i in range(0, 16, 2)]
        if b < 12 or b >= 20: [D.add("pend", pluck(P_[i // 2], .10, None, .9, fc=420., env=1700., dec=.05), D.t(b, i), 1., .35 * (-1) ** (i // 2)) for i in range(0, 16, 2)]
        else:                                                                     # something crawls: sixteenths through the chord
            c = low(b, 0); F_ = [c[0], c[2], c[1] + 12, c[2]]
            for i in range(14 if b == 15 else 16): c = low(b, i); i % 4 and D.add("pend", seq([c[0], c[2], c[1] + 12, c[2]][(i * 3) % 4] , D.beat / 4 * .75, (.7, .8, 1., .75)[i % 4], 420. + 130. * (b % 4) + 22 * i), D.t(b, i), 1.4, .35 * (-1) ** i)


def new():
    D = Shop(NAME, BPM, SW, UP, NB); D.t60 = 1.5; D.echo = .75; rhythm(D); tune(D); yard(D)
    for b, st, w, k in ((8, 0, "THE ACHE: one violin sings over the band", 3), (10, 0, "the seventh: it hurts", 2), (12, 0, "higher; a cello below; something crawls through the bone", 3), (14, 0, "F major: the floor sinks", 2), (15, 8, "drums fall", 2), (15, 14, "THE LAMP GOES OUT: a match", 3), (16, 0, "dark: a heart, the clock, a glass sings", 3), (18, 0, "the floor comes back", 3), (20, 0, "ONE BY ONE: low strings, a street drum", 3), (21, 0, "one voice more", 2), (22, 0, "one voice more", 2), (23, 0, "one voice more; drums run", 2), (24, 0, "THE STREET: everybody", 3), (28, 0, "darker chords", 3), (30, 4, "the glass is back", 2), (32, 0, "alone again: one violin, the clock", 3), (33, 8, "four quick steps up", 2), (33, 12, "only a match", 3)): D.mark(b, st, w, k)
    return D


RIDES = dict(A.RIDES, heart=[(-4, 0.), (16, 4.), (32, 1.)], solo=[(-4, -2.), (0, 0.), (8, .8), (16, 0.), (32, -2.)], clock=[(-4, .5), (0, -2.), (16, .5), (18, -2.), (32, .5)], match=[(-4, -2.), (-1, 0.)], drone=[(-4, -1.), (16, 3.), (32, 1.)], chank=[(0, 0.), (8, 2.), (16, 0.)], kick=[(24, .3)])
T = dict(A.T, glow=-17.0, street=-27.5, stomp=-24., low=-23.0, rise=-29.)
FX = dict(A.FX, glow=dict(hp=250, lp=6500, plate=.38, echo=.12, pump=.2), street=dict(hp=180, lp=9000, room=.25, soft=-3), stomp=dict(hp=45, lp=2500, room=.3, pump=.2, soft=-3), low=dict(hp=90, lp=5000, room=.2, plate=.14, pump=.3), rise=dict(hp=400, lp=8000))
TONE = A.TONE
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 12, "ache"), (12, 16, "ache 2"), (16, 18, "dark"), (18, 20, "dark 2"), (20, 24, "one by one"), (24, 28, "street"), (28, 32, "street dark")]
PARTS, LEADS, TUNES = [("lead", "solo"), ("bass", "sub")], ["solo", "reed", "stack", "lead", "glow", "low"], ["lead"]
