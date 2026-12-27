"""V3 THE FINAL ILLUSION: 136 BPM, A minor. The trick: the tune does not change, the world behind it does. One bar of melody (C, D sharp, a long E, and three steps back down: D C B) comes again and again while the chords under it slide A minor, F sharp half-diminished, F minor, E; the same notes mean something else every time.
The women sing the only voice that moves (A, A, A flat) and at the end not even that: A flat becomes G sharp without moving. Great organ, strings in threes, a bass that gallops backwards between the kicks, kettledrums."""
from laf import *
NAME, BPM = "LAFAYETTE_V3_FINAL_ILLUSION", 136
C = Clock(BPM, 9, 12, .5)
LUFS = -10.8
RIFF = "0 3 C5 1. | 3 3 D#5 1. | 6 4 E5 1. ~ | 10 2 D5 .9 | 12 3 C5 .94 | 15 1 B4 .8"
LEAD = {0: RIFF, 1: RIFF, 2: RIFF, 3: "0 3 C5 1. | 3 3 D5 1. | 6 4 E5 1. ~ | 10 2 F5 .92 | 12 2 G#5 .96 | 14 2 B5 1.",
        4: "0 3 A5 1. | 3 3 B5 1. | 6 4 C6 1. ~ | 10 2 B5 .9 | 12 2 A5 .94 | 14 2 F5 .9", 5: "0 3 G5 1. | 3 3 Bb5 1. | 6 4 C6 1. ~ | 10 2 G5 .9 | 12 3 Eb5 .94 | 15 1 D5 .8",
        6: "0 3 F5 1. | 3 3 G#5 1. | 6 4 B5 1. ~ | 10 2 G#5 .9 | 12 2 F5 .94 | 14 2 D5 .9", 7: "0 3 E5 1. | 3 3 G#5 1. | 6 4 B5 1. ~ | 10 2 D6 .95 | 12 2 C6 .94 | 14 2 B5 .9"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
ROOT = {0: "A1", 1: "F#2", 2: "F2", 3: "E2", 4: "F2", 5: "C2", 6: "B1", 7: "E2"}
CH = {0: "A3 C4 A4", 1: "A3 C4 F#4", 2: "Ab3 C4 Ab4", 3: "G#3 D4 G#4", 4: "A3 D4 F4", 5: "G3 C4 Eb4", 6: "F3 B3 D4", 7: "G#3 B3 E4"}
PED = {0: "A1", 1: "F#1", 2: "F1", 3: "E1", 4: "F1", 5: "C2", 6: "B1", 7: "E1"}
ALT = {0: "A4", 1: "A4", 2: "Ab4", 3: "G#4", 4: "A4", 5: "G4", 6: "F4", 7: "G#4"}
SOP = {0: "C5", 1: "C5", 2: "C5", 3: "D5", 4: "D5", 5: "C5", 6: "D5", 7: "D5"}
ARP = {0: "A4 C5 E5", 1: "F#4 A4 C5", 2: "C4 Ab4 C5", 3: "E4 G#4 B4", 4: "F4 A4 D5", 5: "G4 C5 Eb5", 6: "F4 B4 D5", 7: "G#4 B4 E5"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(50., 125, 420, .021, .0055, .066, .062, .34, 2.0, .42, .22, "l3")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = nn(ROOT[f]); nx = nn(ROOT[FORM[(b + 1) % C.bars]]); hi = f >= 4
        for s, l, m, to, v in ((2, .95, r, None, .85), (3, .9, r, None, 1.), (6, .95, r, None, .85), (7, .9, r + 12, None, .9), (10, .95, r, None, .85), (11, .9, r, None, 1.), (14, .95, r, None, .9), (15, .95, r if b % 2 == 0 else r + 12, nx if b % 2 == 0 else None, 1.)):
            B.add("bass", roller(m, C.d(b, s, l) * .95, to, None, v, fc=240, env=1700, dec=.042, res=.28, g=2.3, sub=1.35), C.t(b, s)); B.add("growl", st(growl(m, .085, v, s + b)), C.t(b, s) - .003)
            if m >= r + 12: B.add("bass", floor_(r, C.d(b, s, l) * .95, v), C.t(b, s), .5)
        for i, e in enumerate(line(C, b, LEAD[f])):
            y = pipes([e["m"] - 12, e["m"]], e["d"] * .92, e["v"], b * 3 + i, None, .06, .25); B.add("lead", y, e["t"] - .004); B.add("saw", saws(e["m"], e["d"] * .88, e["v"], None, 600, 3000, .12, .3, .12), e["t"])
            B.add("lead", spic(e["m"], e["v"], b + i, ("vn_sp",), 1.), e["t"] - .012, 1.5)
        q = line(C, b, LEAD[f]); B.add("fid", fiddles(q, b), q[0]["t"] - .010)
        a = ns(ARP[f]); seq = [a[0], a[1], a[2]] * 5 + [a[1]]
        for s in range(16):
            v = 1. if s % 3 == 0 and s < 15 else .6; B.add("ost", spic(seq[s], v, s + b, ("vn_sp",) if s % 2 else ("va_sp",), .35), C.t(b, s) - .012); B.add("ost", st(S.play("kc_st", seq[s] - 12, .2, 1., s + b, .1, tilt=False), .5), C.t(b, s) - .012, v * .7)
        B.add("organ", pipes(ns(CH[f]), C.d(b, 0, 15.2), 1., b, nn(PED[f])), C.t(b, 0) - .006)
        for s, v in grid("......7...7..8.." if b % 2 == 0 else "......7...7.8.8."): B.add("stab", pipes([x + 12 for x in ns(CH[f])], .10, v, s + b, None, .05), C.t(b, s) - .006)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.95, rim=.4), C.t(b, s))
        if b % 2: B.add("clap", clap(b + 5, .5, snare=.6), C.t(b, 15))
        for s in range(16):
            v = (.55, .35, 0., .45)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .2), C.t(b, s))
            B.add("tamb", st(tam((.5, .4, .9, .5)[s % 4], s + b), .5), C.t(b, s) - .004)
        for s, v in grid("...7..7...7..7.." if f % 4 != 3 else "...7..7...7.7888"): B.add("tom", st(big(v, s + b, (4, 2, 0)[s % 3], .30), (-.35, .35)[s % 2]), C.t(b, s))
        for s, v in ((0, .8), (3, .9)) if f % 4 != 3 else ((0, .8), (12, .7), (13, .75), (14, .85), (15, .95)): B.add("timp", timp(nn(PED[f]) + (12 if nn(PED[f]) < 38 else 0), v, s), C.t(b, s), 1., .1)
        if f % 4 == 3:
            for s, v in grid("........5.6.6789"): B.add("rope", st(rope(v, s, 0), .15), C.t(b, s))
        if b % 4 == 0: B.add("cym", cym(1., b), C.t(b, 0))
    N_ = lambda b, m: dict(m=nn(m), v=1., frm=None, to=None, fl="n" if b % 2 == 0 else "", bar=b, t=C.t(b, 0), d=C.d(b, 0, 16))
    add = lambda y, t, g: B.add("choir", y, t, g)
    women(add, [N_(b, SOP[FORM[b]]) for b in range(C.bars)], "S", ((1., -.40, 0.), (1., .40, .009))); women(add, [N_(b, ALT[FORM[b]]) for b in range(C.bars)], "A", ((.9, .65, .004), (.9, -.65, .012)))
    B.add("impact", boom(50, 1.), C.t(0)); B.add("impact", st(big(1., 0, -2, .9)), C.t(0))
    opening(B); return B


def opening(B):
    """under the narrator: the organ plays the tune in an empty theatre, the women hold their first two chords, kettledrums walk. 'Twice' falls on two strokes"""
    T = {-3: "12 3 A4 .85 | 15 1 B4 .9", -2: RIFF, -1: "0 3 C5 1. | 3 3 D#5 1. | 6 3 E5 1. ~ | 9 1 F5 .9 | 10 2 G#5 .95 | 12 1.6 B5 1. | 14 1.6 B5 1."}
    for b, tx in T.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", pipes([e["m"] - 12, e["m"]], e["d"] * .95, e["v"], i + b + 4, None, .08, .25), max(e["t"] - .004, 0))
    for b, s, l, c, p in ((-3, 12, 3.8, CH[0], "A1"), (-2, 0, 8, CH[0], "A1"), (-2, 8, 8, CH[1], "F#1"), (-1, 0, 8, CH[2], "F1"), (-1, 8, 3.8, CH[3], "E1"), (-1, 12, 1.6, CH[3], "E1"), (-1, 14, 1.6, CH[3], "E1")):
        B.add("i_organ", pipes(ns(c), C.d(b, s, l) * .97, 1., s, nn(p)), max(C.t(b, s) - .006, 0)); B.add("i_bass", elastic(nn(p) + (12 if nn(p) < 32 else 0), C.d(b, s, l) * .9, v=.5, idx=1.2, tau=.5, floor=.7, g=1.6), C.t(b, s))
    for b in (-3, -2, -1):
        a = {-3: ARP[0], -2: ARP[0], -1: ARP[2]}[b].split()
        for s in range(16):
            if b == -3 and s < 12: continue
            if b == -2 and s == 8: a = ARP[1].split()
            if b == -1 and s == 8: a = ARP[3].split()
            t = C.t(b, s); B.add("i_ost", spic(nn(a[s % 3]), 1. if s % 3 == 0 else .6, s, ("vn_sp",) if s % 2 else ("va_sp",), .3), max(t - .012, 0))
            if s % 4 == 0: B.add("i_kick", st(far(kick(50., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 160)), t)
            if s in (0, 3, 6) or (b == -1 and s in (12, 14)): B.add("i_timp", timp({-3: 45, -2: 45 if s < 8 else 42, -1: 41 if s < 8 else 40}[b], .8, s), t, 1., .1)
    N_ = lambda b, s, l, m, v, f="n": dict(m=nn(m), v=v, frm=None, to=None, fl=f, t=C.t(b, s), d=C.d(b, s, l))
    add = lambda y, t, g: B.add("i_choir", y, max(t, 0), g)
    women(add, [N_(-3, 12, 12, "C5", .9), N_(-2, 8, 8, "C5", .95, ""), N_(-1, 0, 8, "C5", 1.05, "n"), N_(-1, 8, 7.6, "D5", 1.15, "")], "S", ((1., -.45, 0.), (1., .45, .009)), swell=.08); women(add, [N_(-3, 12, 12, "A4", .9), N_(-2, 8, 8, "A4", .95, ""), N_(-1, 0, 8, "Ab4", 1.05, ""), N_(-1, 8, 7.6, "G#4", 1.15, "")], "A", ((.9, .7, .004), (.9, -.7, .012)), swell=.08)
    for i in range(4): B.add("i_timp", timp(40, .5 + .12 * i, i), C.t(-1, 12 + i), .7, -.1)
    B.add("i_cym", cym(1., 3, 0, .9), .002)


SPEC = {"_": dict(t60=1.7),
    "kick": dict(l=-13.2), "bass": dict(l=-12.8, hp=32, mono=1, dip=(.92, .03, .05), eq=(("peak", 230, .8, 1.), ("highshelf", 1200, .7, -2.5))), "growl": dict(l=-22, hp=90, lp=3500, dip=(.8, .02, .05)), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-21.5, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-33, hp=3500), "tom": dict(l=-23, hp=70, room=-13), "timp": dict(l=-24.5, hp=60, hall=-14), "rope": dict(l=-30, hp=180, room=-12), "cym": dict(l=-30, hp=500, hall=-13),
    "lead": dict(l=-14.2, soft=10, hp=260, eq=(("peak", 480, .8, -1.5), ("peak", 1400, .8, 1.5), ("peak", 3600, .7, -2.5), ("highshelf", 6500, .7, -2.5)), dip=(.12, .02, .06), hall=-16, room=-15, echo=-22), "saw": dict(l=-16.2, hp=280, lp=5500, dip=(.25, .02, .08), wide=2., hall=-20), "fid": dict(l=-18.5, hp=500, hall=-13, eq=(("highshelf", 5500, .7, -2.),)),
    "ost": dict(l=-24, hp=200, hall=-15, dip=(.3, .02, .08), eq=(("highshelf", 5500, .7, -2.),)), "organ": dict(l=-24.5, hp=110, dip=(.75, .03, .16), hall=-12, eq=(("peak", 400, .8, -2.),)), "stab": dict(l=-23, hp=260, dip=(.4, .02, .06), hall=-13),
    "choir": dict(l=-18.6, hp=260, eq=(("peak", 420, .8, -2.), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.5)), wide=2., hall=-8, dip=(.35, .03, .16)),
    "i_lead": dict(l=-17.0, hp=170, eq=(("peak", 400, .8, -2.), ("highshelf", 5000, .7, 3.)), hall=-10), "i_organ": dict(l=-20.5, hp=45, hall=-10, eq=(("peak", 400, .8, -2.),)), "i_ost": dict(l=-23, hp=200, hall=-11), "i_bass": dict(l=-21, hp=32, mono=1), "i_kick": dict(l=-20, hp=30, mono=1), "i_timp": dict(l=-23, hp=50, hall=-13), "i_cym": dict(l=-31, hp=500, hall=-14),
    "i_choir": dict(l=-17.0, hp=220, eq=(("peak", 420, .8, -3.), ("peak", 1150, .9, 3.5), ("peak", 2900, .8, 4.5)), wide=2., hall=-5.5)}
