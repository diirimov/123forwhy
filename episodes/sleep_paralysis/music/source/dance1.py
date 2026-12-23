"""D1 NIGHTMARE GROOVE. 136 BPM, C# minor, 16th swing .54.

HOOK (one bar): a fixed plucked head that never changes, and a tail that turns somewhere else every time; two sung "ooh"s answer.
   step   0   2  3     5     7   8        11   | 12  14
   C#m    C#  E  D#    C#    G#  A------- G#   | ooh ooh        up a third, two steps down, drop a fourth, the semitone sigh
   A      C#  E  D#    C#    A   B------- A    | ooh ooh
   F#m    C#  E  D#    C#    F#^ G#^----- F#^  | ooh ooh        the tail jumps over the head
   G#7    B#  D# C#    B#    G#  F#------ D#   | ooh ooh        the whole head slips down a semitone
FORM  1-4 full groove + hook | 5-6 answer theme over A-B, darbuka, stabs | 7-8 hook returns, half-bar hole | 9-11 peak, double-time bass | hit
"""
import numpy as np
import av_kit as A
import dk_kit as D
import gw_inst as GW
import instruments as I
from kz_song import Song
from parts import Human

BPM = 136
PLAN = ["C#m", "A", "F#m", "G#7", "A", "B", "C#m", "G#7", "C#m", "A", "G#7"]
ST = ((0, 2), (2, 1), (3, 2), (5, 2), (7, 1), (8, 3), (11, 1))
CELL = {"C#m": (73, 76, 75, 73, 68, 69, 68), "A": (73, 76, 75, 73, 69, 71, 69), "F#m": (73, 76, 75, 73, 78, 80, 78), "G#7": (72, 75, 73, 72, 68, 66, 63)}
B_TH = {4: ((1, 1, 76), (2, 2, 80), (4, 2, 78), (6, 1, 76), (7, 2, 78), (9, 1, 75), (10, 2, 76), (12, 3, 73)),
        5: ((1, 1, 75), (2, 2, 78), (4, 2, 76), (6, 1, 75), (7, 2, 76), (9, 1, 73), (10, 2, 75), (12, 3, 71))}
VEL = (1, .84, .95, .9, .8, 1, .85)
ROOT = {"C#m": 37, "A": 33, "F#m": 42, "G#7": 32, "B": 35}
CHD = {"C#m": (61, 64, 68), "A": (61, 64, 69), "F#m": (61, 66, 69), "G#7": (60, 66, 68), "B": (59, 63, 66)}
OOH = {"C#m": (64, 63), "A": (64, 61), "F#m": (61, 64), "G#7": (63, 60), "B": (63, 59)}
# (step, length, interval, velocity, glide-from interval)
B1 = ((2, 1, 0, 1, None), (3, .8, 0, .8, None), (5, .8, 12, .82, None), (6, 1.4, 0, 1.06, None), (9, .8, 7, .78, None), (10, 1, 10, .9, 7), (11, .8, 12, .88, 10), (13, .8, 0, .8, None), (14, 1.3, 0, 1, None))
B2 = ((1, .7, 0, .72, None), (2, 1, 0, 1, None), (3, .7, 12, .86, None), (5, .7, 0, .72, None), (6, 1, 0, 1, None), (7, .7, 12, .86, 0), (9, .7, 0, .72, None), (10, 1, 7, .95, None),
      (11, .7, 10, .84, 7), (13, .7, 12, .8, 10), (14, 1, 0, 1, None), (15, .7, 0, .85, None))


def build():
    s = Song("SLEEP_PARALYSIS_D1_NIGHTMARE_GROOVE", "NIGHTMARE GROOVE", BPM, 20.0, swing=.54, key="C# minor")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    for b, n, d in ((0, "hook", "everything from sample 0"), (4, "answer", "second theme over A-B, darbuka, stabs"), (6, "hook_2", "hook with octave, hole at the end"),
                    (8, "peak", "double-time bass, layered hook"), (11, "final_hit", "C# minor")):
        s.section(b, n, d)
    h = Human(11)
    hole = lambda b, x: (b == 7 and x >= 8) or (b == 10 and x >= 14)
    for b, c in enumerate(PLAN):
        B, pk = b in (4, 5), b >= 8
        for x in (0, 4, 8, 12):
            if hole(b, x):
                continue
            s.add("kick", D.kick(1.0 if x % 8 == 0 else .96), s.t(b, x)); s.kicks.append(s.t(b, x))
        if b in (3, 6):                                                     # a skipping extra kick into the next bar
            s.add("kick", D.kick(.8, decay=.1), s.t(b, 15)); s.kicks.append(s.t(b, 15))
        for x in (4, 12):
            if not hole(b, x):
                A.claps(s, s.t(b, x), h.v(.96, 1.02), b * 8 + x)
                s.add("snare", I.snare_layer(.8 * h.v(), idx=b + x, length=.14), s.t(b, x))
        ghosts = {0: (7, 15), 1: (7, 9), 2: (7, 15), 3: (9, 14, 15)}[b % 4]
        for x in ghosts:
            if not hole(b, x):
                s.add("ghost", I.snare_layer((.5 if x != 15 else .7) * h.v(), idx=b * 3 + x, length=.08), s.t(b, x) + h.ms(1.5), pan=.1)
        for x in range(16):
            if hole(b, x):
                continue
            t = s.t(b, x)
            if x % 4 == 2:
                s.add("ohat", I.ohat(h.v(.92, 1.02), idx=b + x, length=.15 if not pk else .19), t, pan=-.08)
                s.add("offbeat", I.tamb(h.v(.88, 1), idx=b + x, length=.13), t, pan=.35)
                s.add("offbeat", GW.djembe("slap", h.v(.9, 1), idx=b * 4 + x, tune=2 if x in (6, 14) else 0), t, pan=-.3)
                s.add("offbeat", I.hat(.9, idx=x, length=.05), t)
            else:
                s.add("hat", I.hat((.5, .3, 0, .62)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x, length=.04), t + h.ms(.8), pan=.18)
            s.add("shaker", I.shaker((.3, .45, 1, .55)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.5), pan=-.42)
            if x in ((3, 6, 11, 14) if b % 2 == 0 else (3, 6, 9, 10, 14)):
                k = ("conga_m", "conga", "quinto", "tumba")[(x + b) % 4]
                s.add("conga", GW.perc(k, (.75, .95)[x % 4 == 2] * h.v(), idx=b + x, pitch=1, length=.3, decay=.11), t + h.ms(1.8), pan=(-.35, .35)[x % 4 == 3])
            if b >= 4 and x in (0, 3, 6, 7, 10, 11, 13, 15):
                k = "dum" if x in (0, 6) else ("tek" if x in (3, 10, 13) else "ka")
                s.add("darb", D.dk(k, {"dum": .8, "tek": .95, "ka": .5}[k] * h.v(), idx=b * 5 + x), t + h.ms(1.5), pan=(.4, .1)[k == "dum"])
        # ------------------------------------------------------------------ bass
        r = ROOT[c]
        for x, ln, iv, v, g in (B2 if pk else B1):
            if hole(b, x):
                continue
            iv = {10: 10, 7: 7}.get(iv, iv) if c != "A" else {10: 9, 7: 7}.get(iv, iv)
            m, t, d = r + iv, s.t(b, x) + h.ms(.6), s.dur(b, x, ln) * .9
            s.add("bass", D.rubber(m, d, v, r + g if g is not None else None, growl=(.5, .65, .85)[(b >= 4) + pk]), t); s.note("bass", t, m, d, v)
        # ------------------------------------------------------------------ hook
        ph = B_TH[b] if B else [(x, l, m) for (x, l), m in zip(ST, CELL[c])]
        for k, (x, l, m) in enumerate(ph):
            if hole(b, x):
                continue
            t, d, v = s.t(b, x) + h.ms(.8), s.dur(b, x, l), VEL[k % 7] * h.v(.97, 1.02)
            s.add("lead", D.hypno(m, d, v, seed=b * 9 + k, bright=(.75, .9, 1.1)[(b >= 4) + pk]), t); s.note("lead", t, m, d, v)
            if b >= 6:
                s.add("oct", D.psaltery(m + 12, d, v), t, pan=(-.5, .5)[k % 2])
            if pk:
                s.add("saw", D.stab((m, m - 12), min(d, .2), v, 1.2, seed=k), t)
        if B:                                                               # the plucks keep the pulse under the answer
            for x in (0, 3, 6, 8, 11, 14):
                s.add("under", GW.marimba((CHD[c] + (CHD[c][0] + 12,))[(x // 3) % 4], .15, .8), s.t(b, x), pan=-.3)
        # ------------------------------------------------------------------ the voice answers: ooh ooh
        if not (b == 7 or b == 10):
            o1, o2 = OOH[c]
            for x, l, m, g in ((12, 1.5, o1, None), (14, 1.8, o2, o1)):
                s.add("vox_ooh", D.oohs(m, s.dur(b, x, l) * .9, 1.0, g), s.t(b, x) - .012); s.cue(s.t(b, x), "OOH", "voice", 1)
            if B:
                s.add("vox_ooh", D.oohs(o1, s.dur(b, 4, 2), .75), s.t(b, 4) - .012)
        # ------------------------------------------------------------------ stabs
        if True:
            for x in ((2, 6, 10, 14) if not pk else (3, 6, 10, 11, 14)):
                if not hole(b, x):
                    s.add("stab", D.stab(CHD[c], .11, h.v(.9, 1) * (.75 if b < 4 else 1), .8 + .1 * (b >= 4) + .3 * pk, seed=b + x), s.t(b, x))
    # half a bar of nothing but the hook's tail and hands, then the drop
    for x, m in ((8, 68), (10, 69), (11, 68), (12, 72), (14, 75), (15, 72)):
        s.add("lead", D.hypno(m, .12, .95, seed=x), s.t(7, x)); s.note("lead", s.t(7, x), m, .12, .95)
    for x, v in ((10, .7), (12, .8), (13, .6), (14, .9), (15, 1)):
        A.claps(s, s.t(7, x), v, x)
    s.add("vox_ooh", D.oohs(63, .2, 1.0), s.t(7, 8) - .012)
    s.add("rise", D.rise(s.dur(7, 8, 8), 1.0, 4), s.t(7, 8))
    for x, k, v in ((14, "tek", 1), (15, "dum", 1)):
        s.add("darb", D.dk(k, v, idx=x), s.t(10, x))
    for b in (0, 4, 8):
        s.add("crash", I.crash(.8, b, length=1.1), s.t(b, 0)); s.add("boom", I.sub_boom(.8, decay=.2, length=.5), s.t(b, 0))
    s.stop_marks = [(s.t(7, 8), s.t(8, 0))]
    s.cue(s.t(8, 0), "DROP", "peak", 3)
    tf = s.final_t = s.t(11, 0)
    s.add("kick", D.kick(1.0, decay=.22), tf); s.kicks.append(tf)
    s.add("bass", D.rubber(37, .3, 1.0, growl=.8), tf); s.note("bass", tf, 37, .3, 1)
    for m in (68, 73, 76):
        s.add("lead", D.hypno(m, .35, .9, seed=m), tf)
    s.add("stab", D.stab(CHD["C#m"], .25, 1.0, 1.2), tf); A.claps(s, tf, 1.0, 5); s.add("crash", I.crash(.7, 1, length=.6), tf)
    A.level(s, crest={"offbeat": 15, "kick": 16, "bass": 11, "clap": 14, "snare": 13, "ghost": 13, "conga": 14, "darb": 14, "lead": 13, "stab": 12})
    return s


MIX = {
    "kick": dict(g=1.8, hp=32, eq=((56, 1, 1.0), (320, 1.2, -3))),
    "bass": dict(g=.3, sc=8.0, rel=.08, eq=((46, .9, -3.0), (95, .9, 1.5), (230, 1, -1.0), (900, .9, 3.5)), lp=5500),
    "lead": dict(g=-.5, room=-17, plate=-17, dly=-19, hp=230, eq=((2600, .9, 2.0),)),
    "oct": dict(g=-10, plate=-14, dly=-18, hp=500), "saw": dict(g=-9, plate=-16, hp=250, sc=3), "under": dict(g=-9, room=-15, hp=180),
    "vox_ooh": dict(g=-4.5, plate=-9, dly=-14, hp=200, eq=((1100, .8, 2.0), (330, 1, -2))),
    "stab": dict(g=-1.8, plate=-15, hp=240, sc=5),
    "clap": dict(g=-3.5, room=-15, plate=-18, hp=230, lp=10500), "snare": dict(g=-6, room=-15, hp=170, lp=9500), "ghost": dict(g=-12, room=-16, hp=300),
    "ohat": dict(g=-3.5, hp=5500, lp=11000), "hat": dict(g=-11, hp=6500, lp=11000), "shaker": dict(g=-7.5, hp=3200, lp=13000),
    "offbeat": dict(g=-3.0, room=-16, hp=250, lp=11000),
    "conga": dict(g=-4, room=-15, hp=120, eq=((330, 1, -2),)), "darb": dict(g=-6.5, room=-14, hp=90),
    "rise": dict(g=-12, plate=-14, hp=500), "crash": dict(g=-13, hall=-19, lp=11000), "boom": dict(g=-8),
}
DELAY = .75 * 60 / BPM
