"""V3 THE FORBIDDEN BALL: 132 BPM, straight, F sharp minor. A turning tune in 3+3+2 3+3+2 that always pushes off from the same low step (F#) and only the step it jumps to changes: hypnosis. Organ, synth and bounced violins speak it together.
Under it the palace organ breathes on the off-beat with its pedal; in the second half G major, the forbidden room, opens (Neapolitan), the strings climb over the tune in long arcs.
Bass: a rolling engine of sixteenths, three strokes behind every kick. Drums: heavy club kit, open hats, toms, field drum."""
from harl import *
NAME, BPM = "HARLEQUIN_V3_FORBIDDEN_BALL", 132
C = Hall(BPM, 7 * 60 / BPM, 12, .5, 99); KICKS = C.kicks(); LUFS = -10.8
LD = {0: "0 3 F#5 1. | 3 3 C#6 1. | 6 2 B5 .85 | 8 3 A5 1. | 11 3 G#5 .9 | 14 2 A5 .9", 1: "0 3 F#5 1. | 3 3 D6 1. | 6 2 C#6 .85 | 8 3 B5 1. | 11 3 A5 .9 | 14 2 G#5 .9", 2: "0 3 F#5 1. | 3 3 D6 1. | 6 2 B5 .85 | 8 3 A5 1. | 11 3 B5 .9 | 14 2 C#6 .95", 3: "0 3 F5 1. | 3 3 C#6 1. | 6 2 B5 .85 | 8 3 G#5 1. | 11 3 A5 .9 | 14 2 G#5 .9",
      4: "0 3 F#5 1. | 3 3 C#6 1. | 6 2 F#6 .95 | 8 3 E6 1. | 11 3 C#6 .9 | 14 2 A5 .9", 5: "0 3 G5 1. | 3 3 D6 1. | 6 2 E6 .95 | 8 3 D6 1. | 11 3 B5 .9 | 14 2 G5 .9", 6: "0 3 F#5 1. | 3 3 D6 1. | 6 2 E6 .95 | 8 3 D6 1. | 11 3 C#6 .9 | 14 2 B5 .9", 7: "0 3 F5 1. | 3 3 B5 1. | 6 2 D6 .95 | 8 3 C#6 1. | 11 3 B5 .9 | 14 2 G#5 .95"}
TOP = {4: "0 8 A5 | 8 8 C#6", 5: "0 8 B5 | 8 8 D6", 6: "0 8 F#6 | 8 8 D6", 7: "0 8 B5 | 8 8 F6"}
HARM = {0: "F#m", 1: "D", 2: "Bm", 3: "C#7", 4: "F#m", 5: "G", 6: "Bm", 7: "C#7"}; FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 5, 6, 7]
CH = {"F#m": "F#3 A3 C#4", "D": "F#3 A3 D4", "Bm": "F#3 B3 D4", "C#7": "F3 B3 C#4", "G": "G3 B3 D4"}; RT = {"F#m": "F#1", "D": "D2", "Bm": "B1", "C#7": "C#2", "G": "G1"}
tune = lambda: [dict(bar=b, step=e["s"], t=round(float(e["t"]), 4), dur=round(float(e["d"]), 4), midi=e["m"]) for b in range(C.bars) for e in line(C, b, LD[FORM[b]])]
def play():
    B = Bus(C.n); k = kick(46., 108, 360, .024, .006, .074, .062, .36, 2.2, .38, .30, "q3"); T = []
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; h = HARM[f]; r = nn(RT[h]); c = ns(CH[h]); full = b >= 4
        for q in range(4):
            for s, v in ((1, .62), (2, 1.), (3, .84)): m = r + (12 if s == 3 and q in (1, 3) else 7 if s == 3 and q == 2 else 0); B.add("bass", roller(m, C.d(b, q * 4 + s, 1) * .86, None, None, v, 240, 1700 if not full else 2100, .038, .30, 2.2, .95), C.t(b, q * 4 + s)); B.add("pick", st(growl(m if m >= 28 else m + 12, .10, v, s + q + b)), C.t(b, q * 4 + s) - .003)
        L = line(C, b, LD[f])
        for i, e in enumerate(L):
            pr = L[i - 1]["m"] if i else None; B.add("lead", reed(e["m"], e["d"] * .84, e["v"], pr if i in (1, 4) and pr is not None else None, 800, 3300), e["t"]); B.add("pipe", nave([e["m"] - 12], e["d"] * .80, e["v"], i, None, .06, .7), e["t"] - .004); B.add("bow", spic(e["m"], e["v"], b * 5 + i, ("vn_sp", "vn_sp"), .8), e["t"] - .010)
            if full: B.add("bow", spic(e["m"] - 12, e["v"] * .7, b * 5 + i, ("va_sp", "vn_sp") if e["m"] - 12 >= 55 else ("va_sp",), 0.), e["t"] - .010)
        for s, v in grid("..9...7...9...7." if not full else "..9..67...9..67."): B.add("organ", nave(c, C.d(b, s, 1.3), v, s, None, .05, .45), C.t(b, s) - .004)
        B.add("pedal", st(S.play("ped", r + 12, C.d(b, 0, 15), 1., 0, .08, start=.02, att=.02, tilt=False)), C.t(b))
        a = [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[2] + 12]
        for s, v in grid("7.677.677.677.67" if not full else "8677867786778677"): x = a[s % 8]; B.add("fig", st(S.play("va_sp" if x < 64 else "vn_sp", x, .15, 1., s + b, .07, tilt=False), (-.55, .55)[s % 2]), C.t(b, s) - .008, v); B.add("fig", low([x - 24], v, s + b, .14, .06), C.t(b, s) - .006, .7)
        if f in TOP: T += [dict(e, v=1.) for e in line(C, b, TOP[f])]
        for s in (0, 3, 6, 8, 11, 14) if b % 4 == 3 else (0,) if b % 2 == 0 else (0, 14): B.add("hits", tutti(r, c, 1. if s == 0 else .7, b + s, .14, s == 0), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, 1., .7, 1., .35), C.t(b, s))
        for s in range(16):
            v = (.55, .35, 0., .5)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, tone=1.05), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1.1, s + b, True, 1.05), .1), C.t(b, s))
            B.add("tamb", st(tam((.4, .4, 1., .5)[s % 4], s + b), .5), C.t(b, s) - .003)
        put(B, "tom", C, b, "...7..8....7..88" if b % 2 else "...7..8....7....", lambda v, i: st(S.drum("tom_l" if i % 2 else "tom_h", .95, pitch=-2, idx=i, length=.24) * v, (-.4, .4)[i % 2])); put(B, "snare", C, b, "......4..4....45" if b % 4 != 3 else "......4..4..6789", lambda v, i: st(rope(v, i), .1))
        if b % 4 == 0: B.add("cym", cym(1., b), C.t(b))
        if b % 4 == 0: B.add("bell", st(S.play("tube", nn("F#4") , 1.6, 1., 0, .4, tilt=False), .25), C.t(b))
    for i in range(0, len(T), 8): B.add("top", fiddles(T[i:i + 8], i, .22), T[i]["t"] - .02)
    B.add("impact", boom(46, .8), C.t(0)); opening(B); return B
def opening(B):
    """behind a closed door the ball is already running: organ with pedal, the turning tune on the organ and a soft synth, cellos in sixteenths; the filter of the door opens with the last beat"""
    A = line(C, -2, "4 2 C#6 1. | 6 2 B5 .85 | 8 3 A5 1. | 11 3 G#5 .9 | 14 2 A5 .9") + line(C, -1, "0 3 F5 1. | 3 3 C#6 1. | 6 2 B5 .85 | 8 3 G#5 1. | 11 1 A5 .9 | 12 1 G#5 .85 | 13 1 B5 .9 | 14 1 C#6 .95 | 15 1 F6 1.")
    for i, e in enumerate(A): B.add("i_pipe", nave([e["m"] - 12], e["d"] * .85, e["v"], i, None, .08, .8), max(e["t"] - .004, 0)); B.add("i_lead", reed(e["m"], e["d"] * .8, e["v"], None, 500, 1500), e["t"]); B.add("i_bow", spic(e["m"], e["v"], i, ("vn_sp",), .5), max(e["t"] - .010, 0))
    for b, s0, h in ((-2, 4, "F#m"), (-1, 0, "C#7")):
        r = nn(RT[h]); c = ns(CH[h]); a = [c[0], c[2], c[1], c[2]]; B.add("i_organ", nave(c, C.d(b, s0, 15.4 - s0), 1., 0, r + 12, .08, .3), C.t(b, s0))
        for s in range(s0, 16):
            t = C.t(b, s)
            if s % 4 == 0: B.add("i_kick", st(far(kick(46., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., 0., "f"), 190)), t)
            else: B.add("i_bass", roller(r, C.d(b, s, 1) * .84, None, None, (.6, 1., .8)[s % 4 - 1], 190, 650, .04, .2, 1.7, .95), t)
            B.add("i_fig", low([a[s % 4]], (1., .7, .85, .7)[s % 4], s, .14, .07), t - .006)
            if s % 4 == 2: B.add("i_tamb", st(tam(1., s), .4), t)
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .8, .4), t)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_drum", st(rope(.5 + .15 * i, i)), C.t(-1, s)); B.add("i_drum", st(S.drum("tom_l", .9, pitch=i, idx=i, length=.2), .2 * (i - 1.5)), C.t(-1, s))
    B.add("i_bell", st(S.play("tube", nn("F#4"), 1.6, 1., 0, .4, tilt=False), .2), 0.)
SPEC = {"_": dict(t60=1.7), "kick": dict(l=-11.0), "bass": dict(l=-9.8, hp=32, mono=1, dip=(.92, .035, .025)), "pick": dict(l=-21, hp=80, lp=2200, mono=1, dip=(.7, .03, .04)), "pedal": dict(l=-23.5, hp=45, lp=900, mono=1, dip=(.85, .06, .16)), "impact": dict(l=-25, hp=32), "clap": dict(l=-23., soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-12), "hats": dict(l=-26.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-32.5, hp=3500), "tom": dict(l=-24.5, hp=60, room=-12), "snare": dict(l=-29, hp=180, room=-13), "cym": dict(l=-32, hp=500, hall=-14), "bell": dict(l=-32, hp=250, hall=-10), "hits": dict(l=-22.5, hp=60, hall=-12, room=-14),
    "lead": dict(l=-14.0, hp=260, lp=8000, eq=(("peak", 3000, .8, -1.5),), dip=(.15, .02, .06), hall=-17, echo=-19), "pipe": dict(l=-19, hp=180, eq=(("highshelf", 5500, .7, -3.),), dip=(.15, .02, .06), hall=-14), "bow": dict(l=-17, soft=10, hp=250, eq=(("peak", 3000, .8, -2.), ("highshelf", 6500, .7, -3.)), hall=-14, room=-14), "organ": dict(l=-17.8, hp=150, lp=5500, dip=(.35, .02, .06), hall=-13), "fig": dict(l=-23, hp=130, eq=(("highshelf", 6500, .7, -3.),), dip=(.4, .02, .06), room=-13), "top": dict(l=-21, hp=350, eq=(("peak", 3000, .8, -2.), ("highshelf", 6500, .7, -3.)), dip=(.3, .03, .1), hall=-11),
    "i_pipe": dict(l=-16.5, hp=150, hall=-12), "i_lead": dict(l=-20, hp=250, lp=5000, hall=-14, echo=-20), "i_bow": dict(l=-22, hp=250, hall=-13), "i_organ": dict(l=-22, hp=50, lp=3500, hall=-13), "i_kick": dict(l=-18.5, hp=30, mono=1), "i_bass": dict(l=-19, hp=32, mono=1), "i_fig": dict(l=-21.5, hp=110, room=-13), "i_tamb": dict(l=-31, hp=2500), "i_snap": dict(l=-25, hp=300, hall=-12), "i_drum": dict(l=-23.5, hp=90, hall=-14), "i_bell": dict(l=-26, hp=250, hall=-11)}
