"""THE COLLECTOR, complete: 38 bars = exactly 67.000 s. Bars 1-13 are the approved demo (song_a.py, played unchanged); bars 14-38 are written here with the same players, the same call and the same floor.

What happens to THE CALL (hoo . . . hu-hu-HOO . . . hoo . . . hoo):
  14-15  the roles are swapped: low strings have it, the flute answers in the holes (the village blames thieves, wolves, each other)
  16-19  THE BOOK: an old organ tune in parallel fourths; the call only knocks at the ends of the lines
  20-23  THE WALK: the flute calls, half a bar later a second, lower voice copies it step by step (he copies its walk). The fourth time the copy is caught: silence, one clack
  24-25  DROP 2, THE RINGS: everybody, horns under it
  26-27  THE SHELL: the call an octave down, almost alone; something taps from inside, faster and faster (kick, bass and hats keep dancing)
  28     the shadow falls
  29-32  THE NEST: the same call in F MAJOR. The "wrong" note B stays and is suddenly beautiful: that is the horror of it. On the last line the major turns back into minor
  33-34  THE CENTURIES: one blow per beat, a step higher each time; then the band stops and the beak speaks alone, as it did before the first drop
  35-36  DROP 3, THE PHOTOGRAPH. In the middle of bar 36 everything falls away but the drum: the low voice of the man answers alone, and in the middle of the call it breaks upward into the bird's
  37-38  both call together, in octaves; the last line climbs home, and straight on into bar 1"""
import song_a as SA
from song_a import *
NAME, LENGTH, NB, NOLD = "BIRD_THE_COLLECTOR_67S", 67., 38, 13
CH.update({"F": ("F1", "F3 C4 F4", "A4 C5 F5"), "C": ("C2", "C3 G3 C4", "G4 C5 E5")})
PLAN.update({13: [(0, "Fm")], 14: [(0, "G"), (10, "Fm")], 15: [(0, "Fm"), (12, "G")], 16: [(0, "Fm"), (8, "Cm")], 17: [(0, "Ab"), (6, "G"), (8, "Cm"), (12, "G")], 18: [(0, "Ab"), (6, "G"), (8, "Fm"), (12, "G")],
             19: [(0, "Fm")], 20: [(0, "G")], 21: [(0, "Ab")], 22: [(0, "Bd")], 23: [(0, "Fm")], 24: [(0, "G"), (10, "Fm")], 25: [(0, "Fm")], 26: [(0, "G"), (10, "Fm")], 27: [(0, "Ab"), (6, "Bd")],
             28: [(0, "F"), (14, "C")], 29: [(0, "G")], 30: [(0, "F"), (14, "C")], 31: [(0, "F"), (6, "G"), (8, "Fm")], 32: [(0, "Fm"), (4, "G"), (8, "Ab"), (12, "Bd")], 33: [(0, "Cm"), (4, "Bd")],
             34: [(0, "Fm")], 35: [(0, "G"), (8, "Fm")], 36: [(0, "Ab"), (10, "Cm")], 37: [(0, "Bd"), (8, "Fm")], 38: [(0, "Fm")]})
SWAP, BOOK, WALK, RINGS, SHELL, SHADOW, NEST, YEARS, PHOTO, HOME_ = range(13, 15), range(15, 19), range(19, 23), range(23, 25), range(25, 27), range(27, 28), range(28, 32), range(32, 34), range(34, 36), range(36, 38)
call_ = lambda a, b, c, d, v=1.: f"0 1.8 {a} {v} h | 4 .8 {a} {.85 * v:.2f} | 5 .8 {a} {.9 * v:.2f} | 6 2.7 {b} {v} | 10 2.5 {c} {v} h | 14 1.6 {d} {.95 * v:.2f} h"
hoot = lambda a, b, s=0, v=1.: f"{s} 1.8 {a} {v} h | {s + 4} .8 {a} {.85 * v:.2f} | {s + 5} .8 {a} {.9 * v:.2f} | {s + 6} 1.7 {b} {v}"
LEAD = {13: "2 .9 Ab5 .9 c | 3 .9 G5 .85 | 8 .9 F5 .95 | 9 .9 Eb5 .85 | 12 2.2 F5 1. h", 14: "2 .9 G5 .9 c | 3 .9 F5 .85 | 8 .9 D5 .95 | 9 .9 B4 .85 | 12 2.2 C5 1. h",
        16: "10 .8 G4 .85 | 11 .8 G4 .9 | 12 3. C5 1. h", 18: "10 .8 C5 .85 | 11 .8 C5 .9 | 12 1.8 F5 1. | 14 1.8 G5 1.",
        19: hoot("C5", "F5"), 20: hoot("B4", "D5"), 21: hoot("Eb5", "Ab5"), 22: hoot("F5", "B5"),
        23: H, 24: SA.A[1], 27: "0 5.4 Eb5 .95 h | 6 1.7 D5 .9 | 8 3.6 B4 .95 h | 12 3.6 D5 1.",
        28: call_("C5", "F5", "E5", "C5"), 29: call_("B4", "D5", "F5", "D5"), 30: call_("C5", "F5", "A5", "G5"), 31: "0 2.5 F5 1. | 3 .9 E5 .9 | 4 1.7 C5 .95 | 6 1.7 B4 1. | 8 1.7 C5 .95 | 10 1.7 Ab4 1. | 12 3. F4 1. f",
        32: "0 1.5 C5 1. | 2 .8 C5 .8 | 3 .8 C5 .9 | 4 1.5 D5 1. | 6 .8 D5 .8 | 7 .8 D5 .9 | 8 1.5 Eb5 1. | 10 .8 Eb5 .8 | 11 .8 Eb5 .9 | 12 1.5 F5 1. | 14 .8 F5 .85 | 15 .8 F5 .95", 33: "0 1.5 G5 1. | 2 .8 G5 .85 | 3 .8 G5 .95 | 4 2.6 B5 1.",
        34: H, 35: "0 1.8 B4 1. h | 4 .8 B4 .85 | 5 .8 B4 .9 | 6 1.8 D5 1.", 36: call_("Eb5", "Ab5", "G5", "Eb5"), 37: "0 2.5 F5 1. | 3 .9 D5 .9 | 4 1.7 B4 1. | 6 1.7 D5 .95 | 8 1.7 C5 .95 | 10 .9 D5 .9 | 11 .9 Eb5 .95 | 12 2.7 F5 1. h"}
ECHO = {19: hoot("C4", "F4", 8), 20: hoot("B3", "D4", 8), 21: hoot("Eb4", "Ab4", 8), 22: "8 1.8 F4 1. h | 11.99 .01 F4 .01"}        # the man; in the fourth bar he is caught
LOW = {13: call_("C4", "F4", "Eb4", "C4"), 14: call_("B3", "D4", "C4", "Ab3")}                                                        # the call in the low strings
SHELLS = {25: call_("C4", "F4", "Eb4", "C4"), 26: call_("B3", "D4", "C4", "Ab3")}
MAN = {35: "8 1.8 C4 1. h | 12 .9 C4 1. | 13 .95 C5 .72 - | 14 1.95 F5 .58 -"}                                                          # the answer: his own low voice, and then it breaks upward into the bird's
OLD = {15: "0 5.7 F4 1. | 6 1.8 G4 .95 | 8 3.7 Ab4 1. | 12 3.6 G4 .95", 16: "0 5.7 F4 1. | 6 1.8 Eb4 .9 | 8 7.4 C4 1.", 17: "0 5.7 Ab4 1. | 6 1.8 B4 1. | 8 3.7 C5 1. | 12 3.6 B4 .95", 18: "0 5.7 Ab4 1. | 6 1.8 G4 .95 | 8 3.7 F4 1. | 12 3.6 G4 1."}
UNDER = {65: 60, 67: 62, 68: 63, 63: 60, 60: 55, 71: 67, 72: 67}                                                                      # the lower voice of the organum
COUNT = {23: "0 9.6 Ab3 .95 | 10 5.6 C4 1.", 24: "0 9.6 D4 1. | 10 5.6 C4 .95", 34: "0 5.7 F3 1. | 6 1.8 G3 .95 | 8 3.7 Ab3 1. | 12 3.6 C4 1.", 35: "0 7.6 D4 1.", 36: "0 9.6 C4 1. | 10 5.6 Eb4 1.", 37: "0 7.6 D4 1. | 8 3.6 C4 .95 | 12 3. F4 1."}
ANSWER = {15: "14 .9 B4 .85 | 15 .9 D5 .95", 20: "", 24: "12 .9 F4 .9 | 13 .9 G4 .9 | 14 .9 Ab4 .95 | 15 .9 B4 1.", 29: "12 .9 F4 .85 | 13 .9 G4 .85 | 14 .9 A4 .9 | 15 .9 B4 .95"}
new = range(NOLD, NB)


def pats(b):
    """kick, clap, open hat, closed hat, frame, tambourine for every new bar"""
    k, c, o, h, f, t = "9... 9... 9... 9...", (4, 12), "..9. ..9. ..9. ..9.", "6335 6335 6335 6335", ("7..4 ..6. .4.. ..5." if b % 2 else "7..4 ..6. .4.5 ..57"), "..7. ..7. ..7. ..7."
    if b in WALK: o = "" if b < 21 else o; f = "8..5 7... 8..5 7..5"; c = (4, 12) if b < 21 else (4, 8, 12)
    if b == 22: k, c, o, h, f, t = "9... 9... 9...", (4, 8), "..9. ..9. ..9.", "6335 6335 6335", "8..5 7..5 8...", "..7. ..7. ..7."
    if b in SHELL: k, c, o, h, t = "9... 7... 9... 7...", (4, 12), "", "5.4. 5.4. 5.4. 5.4.", ""
    if b == 33: k, c, o, h, f, t = "9... 9...", (4,), "..9. ..9.", "6335 6335", "7..4 ..6.", "..7. ..7."
    if b == 35: k, c, o, h, f, t = "9... 9... 7... 7...", (4,), "..9. ..9.", "6335 6335", "7..4 ..6.", "..7. ..7."
    return k, c, o, h, f, t


def rhythm2(D):
    full = lambda b: b in RINGS or b in PHOTO or b in HOME_
    for b in new:
        k, c, o, h, f, t = pats(b)
        for st, v in steps(k): thump(D, b, (st,), .82 + .18 * v, f1=43.65, f0=225, hold=.058, dec=.10, length=.36, g=1.9, click=.42, real=.4)
        for st in c: smack(D, b, (st,), .42 if b in SHELL else 1. if st != 8 else .7, .75, .9, crowd=.35 if not full(b) else .6, synth=.8)
        hats(D, b, o, "hh_o", "ohat", .15, .13); hats(D, b, h, "hh_c", "hat", -.25); hits(D, b, f, "frame_s", "frame", 1., -.3); hits(D, b, t, "tamb2", "tamb", 1., .5)
        if full(b) or b in NEST or b in (17, 18): z = 8 if b == 35 else 16; hits(D, b, "...6 ...4 ...6 ..54".replace(" ", "")[:z], "conga", "conga", 1., .3); hits(D, b, "..5. .... ..5. ....".replace(" ", "")[:z], "tumba", "conga", 1., -.3)
        if full(b) or b in (30, 31): hits(D, b, "7.5. 7.5. 7.5. 7.5." if b != 35 else "7.5. 7.5.", "ride", "ride", 1., -.4)
        if b in WALK:                                                         # his boots under its feet: one, and one behind it
            for st in range(0, 16 if b != 22 else 12, 4): D.add("steps", S.drum("stomp2", .95) * 10, D.t(b, st) + abs(D.hum(.002)), 1., -.35); D.add("steps", S.drum("heel", .9, pitch=-2) * 10, D.t(b, st + 2) + abs(D.hum(.003)), .75, .4)
    # the bill
    for b in SWAP: bill(D, b, 14.3, 5, 1.6, .9)
    for b in (16, 18): bill(D, b, 6, 5, 1.8, .85)
    for b in (15, 17): bill(D, b, 6.2, 3, 1., .6)
    clack(D, 22, 14, 1.1); clack(D, 22, 15, .8)                               # it has turned round
    for b in (23, 24, 34, 36): bill(D, b, 2, 5, 1.7, 1.)
    for b in NEST: bill(D, b, 8.6, 3, 1.2, .5)                                # quiet, almost tender
    bill(D, 33, 8, 13, 6.8, 1., accel=.8)                                     # the approved way into a drop, for the last one
    clack(D, 35, 10, .8); clack(D, 35, 11, .9)
    bill(D, 37, 13.6, 7, 2.1, 1.)
    # tapping from inside the shell
    for b, q in ((25, "...4 ..5. .5.. 5.5."), (26, "5.55 .565 5656 6777")):
        for i, (st, v) in enumerate(steps(q)): D.add("taps", S.drum("claves", .9, pitch=2 + (i * 5) % 4, idx=i) * 10, D.t(b, st) + D.hum(.002), v * 1.3, .3 * (-1) ** i); D.add("taps", S.drum("wood", .9, pitch=4, idx=i) * 10, D.t(b, st), v, .3 * (-1) ** i); D.note("taps", b, st, 1, 90, v)
    D.add("taps", S.drum("slap", .95, pitch=-5) * 10, D.t(27), 1.6, 0.)
    # fills
    for b, n, k in ((14, 4, .6), (18, 4, .8), (21, 8, .5), (22, 12, .9), (27, 8, 1.), (31, 4, .6), (32, 8, .8), (34, 2, .6), (37, 4, .8)):
        a = 16 - n if b != 22 else 0; roll(D, "roll", "rope", b, a, n, n if n < 8 else 12, .35, .98, .1, 0., k)
    for b, st, n, v, q, p in ((14, 12, "conga", .9, 0, .3), (14, 14, "tumba", 1., 0, -.3), (18, 10, "tom_h", .85, 2, .3), (18, 12, "tom_h", .9, 0, .1), (18, 14, "tom_l", 1., -1, -.2), (24, 14, "tom_l", 1., -1, -.2), (27, 10, "tom_h", .85, 2, .3), (27, 12, "tom_h", .9, 0, .1), (27, 13, "tom_h", .9, -2, 0.), (27, 14, "tom_l", 1., 0, -.2), (27, 15, "tom_l", 1., -2, -.3),
                              (31, 13, "conga", .9, 0, .3), (31, 14, "tumba", 1., 0, -.3), (32, 13, "tom_h", .9, 2, .2), (32, 15, "tom_l", 1., 0, -.2), (36, 14, "tom_h", .9, 0, .2), (36, 15, "tom_l", 1., 0, -.2)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, st, v in ((13, 0, .6), (15, 0, .7), (19, 0, .6), (23, 0, 1.), (27, 0, .5), (28, 0, .9), (32, 0, .8), (34, 0, 1.), (36, 0, 1.), (37, 12, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b, st), v, -.15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b, st), v)
    for b, st in ((32, 4), (32, 8), (32, 12), (33, 0), (33, 4)): D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b, st), 1.); D.add("crash", S.drum("piatti", .9) * 10, D.t(b, st), .35, .3 * (-1) ** (st // 4))       # one blow, one century
    for b in (23, 34, 36): D.add("boom", impact(b, 43.65) * .5, D.t(b), .8)
    for b, st, d in ((22, 12, 1.3), (28, 0, 1.4)): D.add("rise", rise(d, b, 500, 8000), D.t(b, st) - d, .8)
    # the bass
    P1 = "0 .8 r .8 | 2 .9 o .95 | 3 1.5 r 1. | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 1.5 r 1. | 14 .9 o .95 | 15 .8 l .85"
    P2 = "0 .8 r .8 | 2 .9 o .95 | 3 .9 r 1. | 5 .8 r .8 | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 .9 r 1. | 13 .8 r .85 | 14 .9 o .95 | 15 .8 l .9"
    PW = "0 .9 r 1. | 2 .9 o .85 | 4 .9 f .95 | 6 .9 o .85 | 8 .9 r 1. | 10 .9 o .85 | 12 .9 f .95 | 14 .9 o .9 | 15 .8 l .8"                                # it walks
    PS = "0 2.6 r 1. | 3 .9 r .85 | 6 .9 o .9 | 8 2.6 r .95 | 11 .9 r .85 | 14 .9 o .9"
    PY = "0 1.4 r 1. | 2 .8 o .9 | 3 .8 r .9 | 4 1.4 r 1. | 6 .8 o .9 | 7 .8 r .9 | 8 1.4 r 1. | 10 .8 o .9 | 11 .8 r .9 | 12 1.4 r 1. | 14 .8 o .9 | 15 .8 r .9"
    OWN = {22: "0 .9 r 1. | 2 .9 o .85 | 4 .9 r .95 | 6 .9 o .85 | 8 .9 r 1. | 10 .9 o .85", 27: "0 2.6 r 1. | 3 .9 r .9 | 6 .9 r .95 | 8 .9 r 1. | 9 .9 r .9 | 10 .9 r .95 | 11 .9 r .95 | 12 .9 r 1. | 13 .9 r 1. | 14 .8 C2 1. | 15 .8 E2 1.",
           33: "0 1.4 r 1. | 2 .8 o .9 | 3 .8 r .9 | 4 1.6 r 1. | 6 .8 o .95 | 7 .8 r 1.", 35: "0 .8 r .9 | 2 .9 o .95 | 3 .9 r 1. | 5 .8 r .9 | 6 1.6 o 1. | 8 1.4 r .85 | 12 1.4 r .85", 31: "0 .8 r .8 | 2 .9 o .95 | 3 1.5 r 1. | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 .9 r 1. | 12 .9 r 1. | 13 .8 Eb2 .9 | 14 .8 D2 .9 | 15 .8 C2 .95",
           37: "0 .8 r .9 | 2 .9 o .95 | 3 .9 r 1. | 5 .8 r .9 | 6 1.3 o .95 | 8 .8 r .9 | 9 .8 r .9 | 10 .8 C2 .95 | 11 .8 Eb2 .95 | 12 1.4 r 1. | 14 .8 o .95 | 15 .8 C2 .9"}
    L = []
    for b in new:
        P = OWN.get(b) or (PS if b in SHELL else PW if b in WALK else PY if b == 32 else P2 if full(b) or b in NEST else P1)
        for q in P.split("|"):
            f = q.split(); st, l, v = float(f[0]), float(f[1]), float(f[3]); r = root(b, st); m = dict(r=r, o=r + 12, f=r + 7, l=nn("C2") if r < nn("Ab1") + 1 else nn("G1")).get(f[2]) or nn(f[2])
            L.append((D.t(b, st) + (D.hum(.0012) if st % 4 else 0), D.d(b, st, l) * .93, m, None, v)); D.note("bass", b, st, l, m, v)
    subline(D, L, bal=.6, g=1.6, dec=.9, punch_=9, harm=.30); play_bass(D, L, oak, "synb", g=2.1, knock=.8, dec=.22)
    for t, d, m, to, v in L: D.add("upr", play("upright", m if m <= 56 else m - 12, d, v, D.k("up"), .04, tilt=False) * 7, t - .003, 1.); D.add("tagel", tagel(m + 12, min(d, .25), v, D.k("tg"), nail=.8), t - .003, 1.)


def tune2(D):
    L = lines(D, LEAD, "lead"); within = lambda t, *R: any(inbars(D, R_)(t) for R_ in R)
    for y, t, p in call(L, idx=11): D.add("call", y, t, 1., p)
    for t, d, m, v, fl in L:
        k = D.k("pl"); big = within(t, RINGS, PHOTO, HOME_, YEARS)
        D.add("pluck", pizz(m, max(d, .3), v, k, low=.5, solo=.5), t - .002, 1.)
        if big or within(t, NEST): D.add("fid", vsec(m - 12, d * .9, v, k, "va", solo=0.), t - .010, .9, -.25)
        if big: D.add("stack", scu.rave(m, d * .8, v, fc=700., env=3400., dec=.11, det=.10, res=.14), t, 1.); D.add("stack", scu.rave(m - 12, d * .8, v, fc=500., env=2400., dec=.10, det=.09, res=.12, oct_=.2), t, .7)
        if t > D.t(30) - .01 and within(t, NEST): D.add("stack", scu.rave(m - 12, d * .85, v, fc=450., env=1700., dec=.14, det=.09, res=.08, oct_=.2), t, .8)
        if within(t, NEST): D.add("harp", play("fharp", m, max(d, .5), v, k, .3, tilt=False) * 7, t, 1., .3); D.add("harp", play("fharp", m - 12, max(d, .5), v, k + 1, .3, tilt=False) * 7, t + .012, .7, -.3)
    for R in (RINGS, NEST, PHOTO, HOME_):                                     # the cello hums it an octave below, as in the approved part
        for y, t in sing([(t, d, m - 12, v, []) for t, d, m, v, f in L if within(t, R)], "kc_su", glide=.05, idx=R[0], bite="kc_st"): D.add("gurdy", y, t - .012, 1. if R != NEST else 1.7, .15)
    # the low strings have the call
    for t, d, m, v, fl in lines(D, LOW, "low"): k = D.k("lw"); D.add("riff", chug([m, m - 12], d * .8, v, k), t - .008, 1.); D.add("riff", tagel(m, max(d, .2), v, k, nail=.9), t - .003, .6); D.add("stack", scu.rave(m, d * .8, v, fc=500., env=2600., dec=.10, det=.09, res=.12, oct_=.3), t, .9)
    # the second voice: a tenor recorder in the man's register, with a little cello in the throat
    def man(L_, idx, g=1., bus="man"):
        for y, t, p in call(L_, idx=idx, puff=.12): D.add(bus, y, t, g, .3)
        for y, t in sing([(t, d, m, v, []) for t, d, m, v, f in L_ if d > .02], "kc_su", glide=.04, idx=idx, bite="kc_st"): D.add(bus, y, t - .012, .45 * g, .3)
    man([z for z in lines(D, ECHO, "echo") if z[1] > .02], 21)
    man(lines(D, SHELLS, "shell"), 31, 1., "shell"); man(lines(D, MAN, "man"), 41, 1.3)
    man([(t, d, m - 12, v, f) for t, d, m, v, f in L if within(t, HOME_) and m - 12 >= 53], 51, .8)          # at the end both call together
    # the old book: a small organ, two voices a fourth apart
    for t, d, m, v, fl in lines(D, OLD, "book"):
        k = D.k("bk"); D.add("book", org(m, d * .95, v, k, (("renf", 0, .7, -.2), ("ren8", 0, 1., .1), ("ren8", -12, .7, .0), ("organ", 0, .35, .3)), chiff=.6, rel=.10), t - .006); u = UNDER[m]; D.add("book", org(u, d * .95, v * .8, k + 1, (("ren8", 0, 1., .4), ("ren8", -12, .4, .3)), rel=.10), t - .004)
        D.add("book", play("kc_su", m - 12, d, v, k, .10, None, .1, .02, tilt=False) * 7, t - .012, .35, -.1)
    # horns, trombone and cellos under the big drops
    ct = lines(D, COUNT, "count")
    for bk, o, g, p, i in (("horn_mu", 0, 1., .35, 0), ("kc_su", 0, .8, -.1, 1), ("tbn_s", -12, .6, -.35, 2)):
        for y, t in sing([(a, d, m + o, v, f) for a, d, m, v, f in ct], bk, glide=.08, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("count", y, t - .010, g, p)
    # warm strings of the nest
    for b in NEST:
        P = PLAN[b]
        for i, (st, c) in enumerate(P):
            e = P[i + 1][0] if i + 1 < len(P) else 16
            for m, p in zip([nn(x) for x in CH[c][1].split()] + [nn(x) for x in CH[c][2].split()][:2], (-.5, .5, .1, -.7, .7)):
                bk = "kc_su" if m < 56 else "va_su" if m < 67 else "vn_su"; D.add("warm", play(bk, m, D.d(b, st, e - st) * .97, 1., D.k("wm"), .12, None, .15, .06, tilt=False) * 7, D.t(b, st) - .015, .55, p)
    for b, st, l, tx in ((14, 13, 3, "F4 Ab4 C5 D5 Eb5 F5 G5 Ab5 B5"), (18, 13, 3, "G4 Ab4 B4 C5 D5 Eb5 F5 G5 B5"), (24, 12, 4, "F4 G4 Ab4 B4 C5 D5 Eb5 F5 G5 Ab5 B5 C6"), (27, 12, 4, "G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6"), (32, 14, 2, "F5 G5 Ab5 B5 C6 D6"), (37, 13, 3, "F4 Ab4 C5 D5 Eb5 F5 G5 Ab5 B5")): flock(D, "flock", b, st, tx, float(l), .95)


def band2(D):
    for b in new:
        end = 12 if b == 22 else 8 if b in (33, 35) else 16
        S_ = () if b in SHELL else ((0, 1.), (4, 1.), (8, 1.), (12, 1.)) if b == 32 else ((0, 1.), (4, 1.)) if b == 33 else ((2, .8), (6, .9), (10, .9), (14, .9)) if b in WALK else ((6, .9), (10, .95), (14, .9))
        for i, (st, v) in enumerate(S_):
            if st >= end: continue
            t_ = D.t(b, st); on = [q["midi"] for k in ("lead", "book", "echo", "low") for q in D.log.get(k, []) if q["t"] - .02 <= t_ < q["t"] + q["dur"]]; c = [m for m in high(b, st) if not any((m - q) % 12 in (1, 11) for q in on)] or high(b, st)[:1]; ln = .9 if b not in YEARS else 2.2
            for j, m in enumerate(c): D.add("chop", org(m - 12 if m > 74 else m, D.d(b, st, ln), v, i, (("ren8", 0, 1., (-.5, .5, 0.)[j % 3]), ("renf", 0, .4 if b not in YEARS else 1., (.4, -.4, 0.)[j % 3]))), D.t(b, st) - .004, .8)
            if b in YEARS: section(D, "brass", ["tbn", "horn_st", "tbn"], b, st, 2.2, low(b, st), 1., .4, 0, None, .5)
        for st, v in ((0, 1.), (3, .8), (6, .95), (8, .7), (11, .85), (14, .9)):
            if st < end and b not in SHELL: D.add("chug", chug(low(b, st)[:2], D.beat / 4 * .75, v, D.k("ch")), D.t(b, st) - .008)
        if b in RINGS or b in PHOTO or b in HOME_ or b in BOOK:
            P = PLAN[b]
            for i, (st, c) in enumerate(P):
                e = min(P[i + 1][0] if i + 1 < len(P) else 16, end)
                if e <= st: continue
                for m, p in zip([nn(x) for x in CH[c][1].split()], (-.5, .5, .1)): D.add("pad", play("kc_su", m, D.d(b, st, e - st) * .95, 1., D.k("pad"), .10, None, .1, .06, tilt=False) * 7, D.t(b, st) - .01, .6, p)
    for t, d, m, v, fl in lines(D, {b: x for b, x in ANSWER.items() if x}, "answer"):
        k = D.k("ds"); D.add("disco", chug([m, m - 12], d * .8, v, k), t - .008, 1.); D.add("disco", play("vn_sp", m + 12 if m + 12 <= 86 else m, .2, v, k, .1, tilt=False) * 7, t - .010, .8, .3); D.add("disco", play("vsolo_sp", m, .2, v, k, .1, tilt=False) * 7, t - .010, .5, -.3)
    for b, st, n, v in ((15, 0, "F3", 1.), (19, 0, "F3", .8), (23, 0, "F3", 1.), (25, 0, "F3", 1.3), (26, 0, "G3", 1.2), (28, 0, "F3", .9), (32, 0, "F3", 1.), (32, 4, "G3", 1.), (32, 8, "Ab3", 1.), (32, 12, "B3", 1.), (33, 0, "C4", 1.), (33, 4, "D4", 1.1), (34, 0, "F3", 1.), (36, 0, "F3", 1.)): D.add("bell", toll(nn(n) + 12, v, 1.3 if b not in YEARS else .8, b), D.t(b, st), 1.)


CUES = ((13, 0, "low strings take the call, the flute answers in the holes", 2), (14, 13, "violins fly up", 2), (15, 0, "THE BOOK: old organ, two voices", 3), (16, 10, "the call knocks", 2), (17, 0, "the organ tune climbs", 2), (18, 10, "the call knocks, drums run", 2), (19, 0, "THE WALK: the flute calls", 3), (19, 8, "the low voice copies it", 3), (20, 0, "call", 2), (20, 8, "copy", 2), (21, 0, "call, higher", 2), (21, 8, "copy, higher", 2), (22, 0, "call, highest", 2), (22, 8, "the copy begins", 2), (22, 12, "SILENCE, one beat", 3), (22, 14, "clack: it has turned round", 3),
        (23, 0, "DROP 2, THE RINGS: everybody, horns", 3), (25, 0, "THE SHELL: low call, bell, tapping", 3), (26, 8, "the tapping runs", 2), (27, 0, "the shell cracks; the shadow falls", 3), (27, 12, "drums and violins run", 2), (28, 0, "THE NEST: the call in F major", 3), (30, 6, "the highest tender note", 2), (31, 10, "major turns into minor", 3), (32, 0, "THE CENTURIES: blow 1", 3), (32, 4, "blow 2", 3), (32, 8, "blow 3", 3), (32, 12, "blow 4", 3), (33, 0, "blow 5", 3), (33, 4, "blow 6", 3), (33, 8, "the band stops, the beak alone, faster and faster", 3),
        (34, 0, "DROP 3, THE PHOTOGRAPH", 3), (35, 8, "only the heartbeat of the drum: the man's voice answers the call", 3), (35, 13, "his voice breaks upward into the bird's", 3), (36, 0, "EVERYBODY: both call together", 3), (37, 12, "last chord", 3), (37, 13.6, "the beak rattles; bar 1 follows on the beat", 2))


def song(only=None):
    D = Band(SA.NAME, BPM, SW, LENGTH, 0); D.t60 = 1.3; D.echo = .75; rhythm(D); tune(D); band_(D)              # the approved 13 bars, played exactly as they were
    for b, st, w, k in OLDCUES: D.mark(b, st, w, k)
    rhythm2(D); tune2(D); band2(D)
    for b, st, w, k in CUES: D.mark(b, st, w, k)
    return D


OLDCUES = ((0, 0, "kick, octave bass; the call, plucked (the narrator speaks)", 3), (2, 8, "the band stops, the beak speaks alone, faster and faster", 3), (3, 0, "DROP 1: the flute hoots the call", 3), (3, 2, "the beak rattles", 2), (4, 0, "the call a semitone lower", 2), (4, 12, "low strings reply", 2), (5, 0, "the call", 2), (5, 6, "the call climbs", 2), (6, 0, "the dance answer", 2), (6, 13, "violins fly up", 2), (7, 0, "a cello hums under the flute, low strings breathe", 3), (8, 0, "the call a semitone lower", 2), (9, 0, "the call climbs", 2), (10, 12, "violins fly up, drums run", 2), (11, 0, "call, beak and bass talk to each other", 3), (12, 0, "again, lower", 2), (12, 10, "the call climbs out of it", 2))
CHECK = [(0, 3, "voice bed"), (3, 7, "drop 1"), (7, 11, "cello"), (11, 13, "talk"), (13, 15, "swap"), (15, 19, "book"), (19, 23, "walk"), (23, 25, "rings"), (25, 27, "shell"), (27, 28, "shadow"), (28, 32, "nest"), (32, 34, "centuries"), (34, 36, "photograph"), (36, 38, "home")]
RIDES = dict(man=[(35, 4.5), (36, 0.)], shell=[(25, 2.5)], call=[(32, 1.5), (34, .5), (36, 1.)], bill=[(25, 0.)])      # the last voice alone in front; the low call over the tapping; the tune over the blows and in the finale
TUNES = ["lead", "low", "book", "echo", "shell", "man"]
T = dict(T, riff=-17., stack=-21., man=-16.5, shell=-17., book=-18., count=-20., warm=-21., harp=-21., brass=-21., taps=-21.5, steps=-22., ride=-28.5)
FX = dict(FX, riff=dict(hp=100, soft=-3, punch=2, room=.12, pump=.2), stack=dict(ms=2, hp=150, lp=8500, pump=.4, plate=.06), man=dict(hp=110, room=.14, plate=.24, echo=.08, eq=[("peak", 900, .9, 2.)]), shell=dict(hp=90, room=.2, plate=.34, echo=.12), book=dict(ms=2, hp=130, room=.16, plate=.22, pump=.2, eq=[("peak", 2800, 1., -1.5)]), count=dict(hp=120, room=.2, plate=.16, pump=.25, eq=[("peak", 1400, .9, 2.)]),
          warm=dict(ms=2, hp=130, lp=8000, room=.2, plate=.24, pump=.45), harp=dict(ms=1.5, hp=200, plate=.22), brass=dict(hp=100, room=.2, pump=.2), taps=dict(hp=700, lp=11000, room=.3, plate=.2), steps=dict(hp=50, soft=-3, room=.2), ride=dict(hp=3000, lp=12000))
