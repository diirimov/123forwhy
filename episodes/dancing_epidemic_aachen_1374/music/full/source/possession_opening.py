"""AACHEN 1374, OPENING V2: the approved V2 DANCE OF POSSESSION with an opening of 7 beats (3.13 s) in place of 12 (5.37 s). 134 BPM, E phrygian, straight; nothing is sped up.
make() from the drop on is the approved score, note for note. New is only intro(): the women sing the hook of the drop exactly twice as slowly (6 + 6 + 8 + 4 + 4 sixteenths = 7 beats),
so that the last note of the slow figure is the first note of the drop. The file begins on beat 2 of bar -2."""
from aachen import *

NAME, BPM = "AACHEN_OPENING_V2_15S", 134
OLD = Clock(BPM, 12, 12, .5)                                            # the approved piece
SHIFT = 107463                                                          # five beats in whole samples (107462.69): every stroke after the drop falls on the same sample as in the approved file
SPAN = 15 - OLD.drop                                                    # the stretch after the drop on which the approved mix was levelled and mastered: the same music here
C = Clock(BPM, 7, 12, .5); C.drop = OLD.drop - SHIFT / SR; C.end = C.drop + 48 * C.beat; C.n = int((C.end + 1.5) * SR)
LUFS = -11.0
HOOK = "0 3 E5 1. | 3 3 F5 1. | 6 2 E5 .9 | 10 2 B4 .85 | 12 2 D5 .9 | 14 2 E5 1."
HOO2 = "0 3 G5 1. | 3 3 F5 1. | 6 2 E5 .9 | 10 2 C5 .85 | 12 2 D5 .9 | 14 2 B4 .95"
HOO3 = "0 3 A5 1. | 3 3 G5 1. | 6 2 F5 .9 | 10 2 D5 .85 | 12 2 F5 .9 | 14 2 E5 1."
FORM = [(HOOK, "Em"), (HOO2, "F"), (HOOK, "Em"), (HOO3, "Dm"),
        (HOOK, "Em"), (HOO2, "F"), (HOOK, "Em"), (HOO3, "Dm"),
        (HOOK, "Em"), (HOO2, "F"), (HOOK, "Em"), (HOO3, "Dm")]
LOW = dict(Em="7 1 E3 .8 | 8 1 F3 .9 | 9 1 E3 .85 | 11 1 D3 .75", F="7 1 F3 .8 | 8 1 G3 .9 | 9 1 F3 .85 | 11 1 E3 .75", Dm="7 1 D3 .8 | 8 1 F3 .9 | 9 1 E3 .85 | 11 1 D3 .8")
BASS = dict(Em="1 .9 E2 .6 | 2 .9 E2 1. | 3 .9 E2 .75 | 5 .9 E2 .6 | 6 .9 E2 1. | 7 .9 G2 .8 | 9 .9 E2 .6 | 10 .9 E2 1. | 11 .9 E2 .75 | 13 .9 B1 .7 | 14 .9 D2 1. | 15 .9 E2 .8",
            F="1 .9 F2 .6 | 2 .9 F2 1. | 3 .9 F2 .75 | 5 .9 F2 .6 | 6 .9 F2 1. | 7 .9 A2 .8 | 9 .9 F2 .6 | 10 .9 F2 1. | 11 .9 F2 .75 | 13 .9 C2 .7 | 14 .9 E2 1. | 15 .9 F2 .8",
            Dm="1 .9 D2 .6 | 2 .9 D2 1. | 3 .9 D2 .75 | 5 .9 D2 .6 | 6 .9 D2 1. | 7 .9 F2 .8 | 9 .9 D2 .6 | 10 .9 D2 1. | 11 .9 D2 .75 | 13 .9 A1 .7 | 14 .9 C2 1. | 15 .9 D2 .9")
STR = dict(Em="E3 B3 E4", F="F3 C4 F4", Dm="D3 A3 F4")
BELL = dict(Em="E4", F="F4", Dm="D4")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(voice=[], strings=[], bass=[], claps=[], bells=[], breaths=[])


def make():
    B = Bus(C.n); S.reset()
    for k in LOG: LOG[k] = []
    k = kick(49., 100, 300, .028, .006, .085, .085, .42, 2.0, .30, .22, "v2")
    for t in KICKS: B.add("kick", k, t)
    add = lambda y, t, g: B.add("voice", y, t, g)
    for b, (tx, ch) in enumerate(FORM):
        q = line(C, b, tx); qq = [dict(e, d=e["d"] * .90) for e in q]
        singers(add, qq, (("S", 1., -.30, 0.), ("S", .85, .32, .010), ("A", .45, 0., .004)) if b < 8 else (("S", 1., -.35, 0.), ("S", .9, .35, .010), ("A", .6, 0., .004)), att=.018, rel=.07, enter=.34)
        for j, e in enumerate(q):
            LOG["voice"].append((e["t"], e["m"], e["d"]))
            # the bows bite with every syllable, an octave under the women: this is what makes the voices dance
            B.add("bite", st(play("va_sp", e["m"] - 12, .22, j + b, .10), -.45), e["t"] - .004, e["v"])
            B.add("bite", st(play("vsolo_sp", e["m"], .14, j + b, .06), .45), e["t"] - .004, .55 * e["v"])
        for j, e in enumerate(line(C, b, LOW[ch])):
            for bank, g, p in (("vc_sp", 1., -.2), ("va_sp", .8, .25), ("cb_sp", .7, 0.)):
                B.add("low", st(play(bank, e["m"] - (12 if bank == "cb_sp" else 0), .24, j + b, .10), p), e["t"] - .004, g * e["v"])
            LOG["strings"].append((e["t"], e["m"], e["d"]))
        for j, m in enumerate(ns(STR[ch])):
            x = play("va_tr" if m >= 55 else "vc_su", m, C.beat * 4, j + b % 3, .25, att=.25, start=.3); B.add("pad", st(x, (-.6, .6, 0.)[j]), C.t(b, 0))
        for e in line(C, b, BASS[ch]):
            B.add("bass", roller(e["m"], e["d"] * .80, None, None, e["v"], fc=210., env=1250., dec=.042, res=.28, g=2.0, sub=.95), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        tube(B, "bell", C.t(b, 0), nn(BELL[ch]), 1. if b % 2 == 0 else .7, b, -.3); LOG["bells"].append(C.t(b, 0))
        if b % 2 == 1: tube(B, "bell", C.t(b, 14), nn("B4"), .5, b + 3, .4)
        B.add("clap", clap(b, 1., 6, .014), C.t(b, 12)); LOG["claps"].append(C.t(b, 12))
        B.add("clap", clap(b + 40, .75, 5), C.t(b, 4)); LOG["claps"].append(C.t(b, 4))
        for s, v in grid("9.5...8..6..7.5." if b % 4 != 3 else "9.5...8..6778899"):
            low = s in (0, 8)
            B.add("drum", st(frame(v, s + b, "frame" if low else "frame_s" if s % 2 == 0 else "frame_sm", -2 if low else 0, .4), -.25 if low else .3), C.t(b, s) - .004)
        for s, v in grid("...7..8....7..86"): B.add("toms", st(hp(S.drum("tom_l" if s < 8 else "tom_h", .9, pitch=-2 if s % 2 else 0, idx=s + b, length=.3), 75) * v, -.45 if s < 8 else .45), C.t(b, s))
        for s in (0, 8): stomp(B, "stomp", C.t(b, s), .9, b * 2 + s // 8, 4)
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .25), C.t(b, s))
            B.add("shaker", st(shaker((.5, .2, .7, .45)[s % 4], s + b), -.5), C.t(b, s) - .004)
        for s, out, d in ((2, True, 1.7), (6, True, 1.7), (10, True, 1.3), (12, False, 3.6)):
            B.add("breath", st(breath(C.d(b, s, d), out, 1. if s != 10 else .7, b * 7 + s), (-.55, .55)[(s // 4) % 2]), C.t(b, s)); LOG["breaths"].append(C.t(b, s))
    B.add("impact", boom(41.2, 1.0), C.t(0)); stomp(B, "impact", C.t(0), 1.3, 98, 8, .01); tube(B, "bell", C.t(0), nn("E4"), 1.2, 50, 0.)
    intro(B)
    return B


INTRO = dict(voice=[], bells=[], drums=[], kicks=[], breaths=[], run=[])
SLOW = [(-2, "4 6 E5 1. | 10 6 F5 .9"), (-1, "0 8 E5 .95 | 8 4 B4 .95 | 12 3.2 D5 1.")]          # the last sixteenth before the drop is their breath


def intro(B):
    """under the narrator: the women sing the hook at half speed over a low drone; two bells, a heartbeat of drums that thickens, breathing, the pick-up run of the bows"""
    for k in INTRO: INTRO[k] = []
    add = lambda y, t, g: B.add("i_voice", y, max(t, 0), g); q = [e for b, tx in SLOW for e in line(C, b, tx)]
    for j, e in enumerate(q):
        first, last = j == 0, j == len(q) - 1
        singers(add, [e], (("S", 1., -.25, 0.), ("A", .55, .3, .004 if first else .015)), dyn="f", att=.010 if first else .05, rel=.05 if last else .18, enter=.30, swell=.18)
        INTRO["voice"].append((e["t"], e["m"], e["d"]))
    for t0, t1, v in ((0., C.t(-1, 0), 1.), (C.t(-1, 0) - .05, C.t(-1, 12), 1.2)):             # the bows change on the bar, and leave the last beat to the run (as in the approved opening)
        for j, m in enumerate(ns("E2 B2 E3")): B.add("i_drone", st(play("vc_su", m, t1 - t0, j + (t0 > 0), .2, att=.02 if t0 == 0 else .10, start=.2), (-.4, .4, 0.)[j]), t0, v)
    for t, tx, v, i, p in ((C.t(-2, 4), "E4", 1.5, 13, .3), (C.t(-2, 4), "B4", .7, 12, -.35), (C.t(-1, 0) + .002, "E4", 1., 11, .3)):
        tube(B, "i_bell", max(t, 0), nn(tx), v, i, p); INTRO["bells"].append(max(t, 0))
    for b, tx in ((-2, "....9..78..7.68."), (-1, "9..7..6.8.677889")):
        for s, v in grid(tx):
            low = s in (0, 8) or (b, s) == (-2, 4); v = 1.15 if (b, s) == (-2, 4) else v          # the first stroke opens the film
            B.add("i_drum", st(frame(v, s - b, "frame" if low else "frame_sm", -2 if low else 0, .4), -.25 if low else .3), max(C.t(b, s) - .004, 0)); INTRO["drums"].append(max(C.t(b, s), 0))
        for s in range(4 if b == -2 else 0, 16, 4): B.add("i_kick", st(lp(kick(49., 70, 120, .024, .006, .05, .07, .3, 1.4, 0., 0., "i2"), 200)), max(C.t(b, s), 0)); INTRO["kicks"].append(max(C.t(b, s), 0))
        for s, out, d in ((6, True, 1.8), (10, True, 1.8), (13, False, 2.8)) if b == -2 else ((2, True, 1.8), (6, True, 1.8), (12, False, 3.6)):
            B.add("i_breath", st(breath(C.d(b, s, d), out, 1., s - b), (-.6, .6)[(s // 4) % 2]), C.t(b, s)); INTRO["breaths"].append(C.t(b, s))
    for s, m in ((12, "E3"), (13, "F3"), (14, "G3"), (15, "B3")):
        for bank, p in (("va_sp", .3), ("vc_sp", -.3)): B.add("i_run", st(play(bank, nn(m), .2, s, .08), p), C.t(-1, s), .55 + .1 * (s - 12))
        INTRO["run"].append((C.t(-1, s), nn(m), C.beat / 4))


SPEC = {"_": dict(t60=1.6),
    "kick": dict(l=-11.8), "bass": dict(l=-14.0, hp=32, mono=1, dip=(.92, .03, .05), eq=(("peak", 220, .8, 1.), ("highshelf", 1200, .7, -2.))), "impact": dict(l=-20, hp=32),
    "voice": dict(l=-10.2, soft=12, hp=280, eq=(("peak", 420, .9, -2.), ("peak", 2800, .8, 2.), ("highshelf", 8000, .7, -1.5)), dip=(.10, .02, .06), hall=-15, room=-15, echo=-21, at=(0, 2)),
    "bite": dict(l=-18.0, soft=10, hp=220, dip=(.2, .02, .06), room=-13), "low": dict(l=-19.0, hp=70, eq=(("peak", 700, .8, 2.),), room=-13, dip=(.4, .02, .07)),
    "pad": dict(l=-25, hp=180, lp=6500, wide=2.5, dip=(.55, .02, .14), hall=-14), "bell": dict(l=-25, hp=250, hall=-13),
    "clap": dict(l=-22.5, soft=13, hp=230, eq=(("highshelf", 7000, .7, -2.),), room=-12, hall=-20), "drum": dict(l=-22.0, hp=70, room=-13, dip=(.35, .02, .06)), "toms": dict(l=-25.0, hp=75, room=-12),
    "stomp": dict(l=-25.0, hp=50, room=-13), "hats": dict(l=-27, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "breath": dict(l=-27, hp=350, lp=7000, room=-12, dip=(.25, .02, .06)),
    # the opening band: "fix" = the very fader (dB) each part ended up on in the approved mix; only the women (+1.5) and the drone (+1.5) stand a little further in front, because the figure is shorter
    # the sends are 1.6 dB lower because the band is 1.6 dB lower after them: the same amount of church around it as in the approved mix
    "i_voice": dict(fix=1.46, hp=240, eq=(("peak", 2800, .8, 1.5),), hall=-12.6), "i_drone": dict(fix=-4.0, hp=60, mono=0, hall=-17.6), "i_bell": dict(fix=-2.66, hp=250, hall=-13.6),
    "i_drum": dict(fix=3.25, hp=70, room=-13.6, hall=-19.6), "i_kick": dict(fix=-8.68, hp=30, mono=1), "i_breath": dict(fix=-2.64, hp=350, lp=7000, room=-12.6), "i_run": dict(fix=.86, hp=90, room=-13.6)}
