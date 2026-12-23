"""B - STILL ASLEEP. Surreal night disco. 120 BPM, eight bars = exactly 16 s, loops without a seam.
THE STAIRCASE THAT ONLY GOES DOWN. Am9 - F#m9 - Ebm9 - Cm9 and back: each chord a minor third lower than the last, each sharing two notes with its neighbour, so
nothing ever jumps, and after four steps down you stand where you began. The tune does the same: every bar it falls and curls, and its last note is the first of the next bar:
    G - - F  D - - E  |  E - - D  B - - C#  |  Db - - Cb  Ab - - Bb  |  Bb - - Ab  F - - G  |  G ...          (it misses its note by a semitone, falls past it, curls back)
It is sung in three octaves at once; the top one fades in while the bottom one fades out (Shepard's staircase), so it falls for ever and never gets lower.
TWO CLOCKS. The floor counts four, the dream counts six: the tune rocks long-short like a cradle over a straight disco beat. In bar 6 the tape is grabbed: the jerk just
before sleep. You wake up, and it is the same room."""
from tiny import *
BPM, SW, UP, LUFS, CEIL, LOOP = 120, .5, 0, -12.5, -2.6, True
NAME = "THE_PEOPLE_WHO_SAW_TINY_HUMANS_B"; LENGTH = 16.
X = 16 / 6                                                                  # one tick of the dream's clock, in 16ths
CYC = ["Am", "F#m", "Ebm", "Cm"]; ROOT = dict(zip(CYC, (69, 66, 63, 60)))
CH = {"Am": "B3 C4 E4 G4", "F#m": "A3 C#4 E4 G#4", "Ebm": "Bb3 Db4 F4 Gb4", "Cm": "Bb3 D4 Eb4 G4"}
BASS = ["0 2.4 A1 1. | 3 .9 A1 .8 | 5.333 .6 A2 .95 | 6 1.8 G2 .95 | 10 1.8 E2 .95 | 13.333 .6 A2 .95 | 14 1.8 G1 .95",
        "0 2.4 F#1 1. | 3 .9 F#1 .8 | 5.333 .6 F#2 .95 | 6 1.8 E2 .95 | 10 1.8 C#2 .95 | 13.333 .6 F#2 .95 | 14 1.8 E2 .95",
        "0 2.4 Eb2 1. | 3 .9 Eb2 .8 | 5.333 .6 Bb1 .95 | 6 1.8 Db2 .95 | 10 1.8 Bb1 .95 | 13.333 .6 Bb1 .95 | 14 1.8 Db2 .95",
        "0 2.4 C2 1. | 3 .9 C2 .8 | 5.333 .6 C3 .95 | 6 1.8 Bb2 .95 | 10 1.8 G1 .95 | 13.333 .6 C3 .95 | 14 1.8 Bb1 .95"]          # it drives in 16ths, but its two pick-ups (5 1/3, 13 1/3) limp with the dream's clock, together with the tune
FALL = {(3, 0): 0}
RISE = {2: "0 7.6 F4 .8 | 8 7.8 Gb4 .85", 3: "0 5.2 G4 .85 | 8 7.8 Bb4 .9", 4: "0 7.6 B4 .9 | 8 7.8 C5 .95", 5: "0 5.2 C#5 .95 | 8 3.8 E5 1."}        # the strings climb while the tune falls
SHAPE = ((0, 2, 10), (2, 1, 8), (3, 2, 5), (5, 1, 7))                          # (tick, ticks long, semitones above the root)
name = lambda b: CYC[b % 4]
ms = lambda b: [nn(x) for x in CH[name(b)].split()]


def phrase(b, t0=0., k=1., root=None): r = ROOT[name(b)] if root is None else root; return [(t0 + a * X * k, l * X * k, r + s, 1. if l == 2 else .85, []) for a, l, s in SHAPE]


def rhythm(D):
    for b in range(8):
        full = b >= 2; stop = 14 if b == 5 else 16; cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        kick4(D, b, [0, 4, 8, 12], 1., 50, .05, .085, .3, .28)
        if full and b % 2: kick4(D, b, [15.] if b != 5 else [], .5, 50)
        [D.add("snap", drum("snap", .9) * 10, D.t(b, s) + abs(D.hum(.003)), 1., p) for s in (4, 12) for p in (-.5, .5)]
        if full: [D.add("clap", clap(1., b * 3 + s, tail=.11), D.t(b, s), .6) for s in (4, 12)]; [D.add("clap", drum("clap_g", .9) * 10, D.t(b, s) + .003, .6, p) for s in (4, 12) for p in (-.5, .45)]; [D.add("snare", drum("cross", .8) * 10, D.t(b, s), .8, .1) for s in (4, 7, 12)]
        hats(D, b, cut("..9...9...9...9."), "hh_o", "ohat", .2, .13, 1. if full else .5)
        if full: hats(D, b, cut("5253525352535253"), "hh_c", "hat", -.3); hits(D, b, cut("4263426342634263"), "egg", "egg", 1., .5, hum=.003); hits(D, b, cut("..6....7..6....." if b % 2 else "..6...7...6..5.7"), "conga", "conga", 1., -.4); hits(D, b, cut("7..5..7...75..6."), "tumba", "conga", .8, -.25); hits(D, b, cut("....5..5....5..5"), "conga_m", "conga", .7, -.4)
    for b, v in ((2, .9), (6, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .15)
    for b in range(8):
        L = line(BASS[b % 4]); pr = None
        for i, (st, l, m, v, fl) in enumerate(L):
            if b == 5 and st >= 14: continue
            D.add("bass", bass_note(dict(finger=.95, upright=.35), m, D.d(b, st, l), v, D.k("fb"), frm=m - (1.4 if st in (6, 10) else .5), glide=.055, sub=1.4, bright=1.), D.t(b, st) + (D.hum(.002) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    # the sequencer: straight 16ths, the floor's clock
    P = (0, 2, 1, 3, 0, 2, 3, 1)
    for b in range(1, 8):
        for st in range(16):
            if (b == 1 and st < 8) or st % 8 in (3, 5): continue                 # it leaves room for the other clock
            m = ms(b)[P[st % 8]] + (12 if st % 8 in (2, 6) else 0); w = .5 + .5 * np.sin(TAU * (b * 16 + st) / 64 - 1.2); D.add("seq", seq(m, D.d(b, st, .7), 380 + 900 * w, 900 + 900 * w, .06, .42, 1. if st % 4 == 2 else .7), D.t(b, st), 1., .75 * np.sin(TAU * (b * 16 + st) / 24))
    return D


def shepard(D, ev, bus="fall"):
    """ev: [(t, dur, midi, vel, flags)] of the written octave. Every octave of it is played by whoever lives there; loudness depends on the height alone"""
    for o in (-12, 0, 12):
        sg = [(t, d, m + o, v * float(np.exp(-.5 * ((m + o - 74) / 7.5) ** 2)), fl) for t, d, m, v, fl in ev]; sg = [z for z in sg if z[3] > .10]
        if not sg: continue
        for br in breaths(sg):
            if o == -12: q, bk, p = "deep", "clar", -.2
            elif o == 0: q, bk, p = "mid", "flute_v", .1
            else: q, bk, p = "top", "vn_su", .3
            for i, (y, t) in enumerate(legato(bk, br, rel=.09, glide=.09, idx=0, start=.06 if bk != "vn_su" else .12, att=.03)): D.add(bus + "_" + q, y, t - (.02 if bk != "clar" else .01), 1., p)
            for y, t in mono([br], "glass", .10, .2, seed=o): D.add(bus + "_syn", y, t, 1., 0.)
            for y, t in mono([br], "glass", .13, .25, 3.9, seed=o + 50, detune=.09): D.add(bus + "_syn", y, t + .013, .5, .6)
            for y, t in mono([br], "glass", .13, .25, 4.3, seed=o + 90, detune=-.09): D.add(bus + "_syn", y, t + .019, .5, -.6)


def tune(D):
    ev = []
    for b in range(6):
        for st, l, m, v, fl in phrase(b): ev.append((D.t(b, st), D.d(b, st, l), m, v, fl)); D.note("lead", b, st, l, m, v)
    for b, half in ((6, (0, 1)), (7, (0,))):                                   # big and small at once: over the slow tune they play the same tune at twice the speed
        for h in half:
            r = name(b)
            for st, l, m, v, fl in phrase(0, h * 8., .5, ROOT[r]): tiny(D, b, st, [m + 12], l, 1. if l > 2 else .8, (.75, -.75, .5)[(b - 6) * 2 + h], ("vibe", "kpno"), (1., .9), log="tiny", gate=.95); D.note("lead", b, st, l, m + 12, v)
    for st, l, m, v, fl in phrase(6): ev.append((D.t(6, st), D.d(6, st, l), m, v, fl))
    for st, l, m, v, fl in phrase(7): ev.append((D.t(7, st), D.d(7, st, l), m, v, fl)); D.note("lead", 7, st, l, m, v)
    shepard(D, sorted(ev, key=lambda z: z[0]))
    # the dream's clock: six glass drops a bar
    for b in range(8):
        c = ms(b); q = [c[0], c[2], c[3], c[1] + 12, c[3], c[2]] if b % 2 else [c[3], c[2], c[0] + 12, c[3], c[1] + 12, c[2]]
        for i, m in enumerate(q): D.add("glass", key("vibe", m + 12, D.d(b, i * X, X * 1.5), .9 if i % 2 == 0 else .7, 0), D.t(b, i * X), 1., .8 * np.sin(1.7 * (b * 6 + i))); D.note("glass", b, i * X, X, m + 12, .8)
    return D


def answers(D):
    for b in range(8):
        for st, l, v in ((0, 5.6, .9), (6, 4.5, .75), (11, 4.8, .85)) if b >= 2 else ((0, 15.5, .8),):
            d = D.d(b, st, l)
            for i, m in enumerate([ROOT[name(b)] - 12] + ms(b)): D.add("keys", key("fmp", m, d, v, 0, rel=.12), D.t(b, st) + .004 * i, .5, (-.4, .4, -.2, .2, 0)[i])
        cur, nx = ms(b), ms(b + 1)                                             # the string machine melts from chord to chord
        if b >= 2 and b != 5:
            for i, m in enumerate(cur): d = D.d(b, 0, 16); D.add("pad", play(("va_su", "vn_su")[m >= 62], m, d, .9, 0, .12, [(0, 0), (d - .30, 0), (d, nx[i] - m)], .15, .10, tilt=False) * 7, D.t(b), .5, (-.7, .7, -.35, .35)[i])
    for br in breaths(lines(D, RISE, "rise"), .06):
        for y, t in legato("vn_su", br, rel=.12, glide=.14, start=.12, att=.05): D.add("rise", y, t - .02, 1., -.35)
        for y, t in legato("vc_su", [(a, d, m - 12, v, f) for a, d, m, v, f in br], rel=.12, glide=.14, start=.1, att=.05): D.add("rise", y, t - .02, .8, .4)
    # tiny ladders at the ends of the bars: they climb, always
    for b, st, l, p in ((3, 13, "C5 G5 C6", .85), (7, 12, "C5 G5 C6 G6", -.6)): tiny(D, b, st, [nn(x) for x in l.split()], 1., .9, p, ("kpno",), (1.,), log="ladder")          # C and G: in this chord and in the next
    x = sum(key("vibe", m + 12, 2.2, 1.) for m in ms(2)); y = verb(x, 2.2, 0, .9, 9)
    D.add("rev", rev(y, 1.4, .6), D.t(2) - 1.41); D.add("rev", rev(y, .5, .2), D.t(6) - .5, 1.3)
    for b, m in ((0, 81), (4, 81)): D.add("bowed", key("vibe_b", m, D.d(b, 0, 14), 1., 0, start=.15, rel=.3), D.t(b), 1., -.5)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 2.0; D.echo = 2 / 3; rhythm(D)
    if only != "db": tune(D); answers(D)
    for b, st, w, k in ((0, 0, "the tune falls and curls: A minor", 2), (1, 0, "one step down: F sharp minor", 2), (2, 0, "FULL GROOVE, one step down: E flat minor", 3), (3, 0, "one step down: C minor", 2), (4, 0, "one step down, and it is the first room again", 3), (5, 12, "THE JERK: everything sinks", 3), (6, 0, "awake? the tiny ones have the tune, twice as fast", 3), (7, 0, "everybody", 2)): D.mark(b, st, w, k)
    return D


def post(P, D): t = D.t(5, 11.5); return {k: slowdown(v, t, D.t(6) - t - .012) for k, v in P.items()}


TONE = house(-2.8, 2.6)
PARTS = [("lead", "fall_syn"), ("bass", "bass")]
INTRO = dict(kick=-1.5, bass=-1.5, keys=-1.5, glass=0, snap=0, ohat=-2)
LEADS = ["fall_syn", "fall_mid", "fall_top", "fall_deep", "tiny"]
T = dict(kick=-15.2, bass=-13.2, snap=-22, clap=-19, snare=-22.5, hat=-25, ohat=-23, egg=-27, conga=-24.5, crash=-26.5, seq=-20.8, fall_syn=-20.4, fall_mid=-20.4, fall_top=-22.8, fall_deep=-24.5, tiny=-19.5, glass=-24.5, keys=-22, pad=-22, rise=-20.8, rev=-24, bowed=-29)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .5, 5), pump=.3, hold=.015, rel=.07, eq=[("peak", 800, .9, 2.), ("peak", 2200, 1., .5)]), snap=dict(soft=-4, room=.3, plate=.3, hp=500), clap=dict(soft=-4, room=.25, plate=.25, hp=350), snare=dict(hp=300, room=.3), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3500, lp=10500, soft=-6, pump=.4), egg=dict(hp=3500), conga=dict(hp=100, room=.18, plate=.06), crash=dict(hp=500, pump=.4), seq=dict(hp=200, pump=.55, echo=.12, plate=.08),
          fall_syn=dict(hp=170, plate=.26, echo=.22, pump=.15), fall_mid=dict(hp=250, plate=.24, echo=.15, pump=.12), fall_top=dict(hp=400, plate=.32, pump=.2, lp=9000), fall_deep=dict(hp=130, plate=.22, pump=.15), tiny=dict(hp=450, plate=.10, echo=.12, soft=-6, lp=9500), glass=dict(hp=400, plate=.4, echo=.2, pump=.2), keys=dict(hp=170, plate=.2, pump=.35), pad=dict(hp=260, plate=.25, pump=.5, lp=9000), rise=dict(hp=170, plate=.28, pump=.3), rev=dict(hp=250), bowed=dict(hp=400, plate=.4, pump=.3))
