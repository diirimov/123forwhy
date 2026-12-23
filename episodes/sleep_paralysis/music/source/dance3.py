"""D3 3:33 AM. 132 BPM, F# minor with a stubborn E# (the raised seventh), garage swing .58.

HOOK (one bar): a music box counts down its own chord, trips, lands on a wrong note, and the bedside clock strikes three.
   step   0   2   3     5   6   8      | 10   12   14
   F#m    C#  A   F#    G#  A   E#     | ding ding ding     (C#, every bar: three strikes)
   D      D   A   F#    G#  A   B      | ding ding ding
   Bm     D   B   F#    A   B   C#     | ding ding ding
   C#7    E#  C#  B     G#  B   E#     | the box jams: triplets, then 32nds
FORM  1-4 full groove + hook | 5 the drums turn 2-step, 6 four-floor again | 7 hook high | 8 everybody in dotted threes, silence, ding ding DING | 9-10 peak | 11 last joke
"""
import numpy as np
import av_kit as A
import dk_kit as D
import gw_inst as GW
import instruments as I
import sp_kit as P
from kz_song import Song
from parts import Human

BPM = 132
PLAN = ["F#m", "D", "Bm", "C#7", "F#m", "D", "Bm", "C#7", "F#m", "D", "C#7"]
ST = ((0, 2), (2, 1), (3, 2), (5, 1), (6, 2), (8, 2))
CELL = {"F#m": (85, 81, 78, 80, 81, 77), "D": (86, 81, 78, 80, 81, 83), "Bm": (86, 83, 78, 81, 83, 85), "C#7": (89, 85, 83, 80, 83, 77)}
ROOT = {"F#m": 42, "D": 38, "Bm": 35, "C#7": 37}
CHD = {"F#m": (61, 66, 69), "D": (62, 66, 69), "Bm": (62, 66, 71), "C#7": (59, 65, 68)}
THIRD = {"F#m": 3, "D": 4, "Bm": 3, "C#7": 4}


def build():
    s = Song("SLEEP_PARALYSIS_D3_333_AM", "3:33 AM", BPM, 20.0, swing=.58, key="F# minor (E#)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    for b, n, d in ((0, "hook", "everything from sample 0"), (4, "twostep", "the kick skips, organ answers"), (6, "hook_high", "octave up"), (7, "threes", "all in dotted threes, silence, three strikes"),
                    (8, "peak", "full groove, box and organ together"), (10, "tag", "run and final hit")):
        s.section(b, n, d)
    h = Human(33)
    three = lambda b: b == 7
    cut = lambda b, x: b == 10 and x >= 8
    for b, c in enumerate(PLAN):
        two, pk = b == 4, b >= 8
        # ------------------------------------------------------------------ drums
        ks = {4: (0, 6, 10), 7: (0, 3, 6)}.get(b, (0, 4, 8, 12))
        if b in (1, 5, 9):
            ks = ks + (15,)
        for x in ks:
            if cut(b, x):
                continue
            s.add("kick", D.kick((1.0, .8)[x == 15], decay=.15, tune=48), s.t(b, x)); s.kicks.append(s.t(b, x))
        for x in ((4, 12) if not three(b) else (0, 3, 6)):
            if not cut(b, x):
                A.claps(s, s.t(b, x), h.v(.96, 1.02), b * 5 + x)
                s.add("rim", I.rim(h.v(), idx=b + x), s.t(b, x), pan=.15)
        for x in range(16):
            if cut(b, x) or (three(b) and x >= 8):
                continue
            t = s.t(b, x)
            if x % 4 == 2 and not three(b):
                s.add("ohat", I.ohat(h.v(.92, 1.02), idx=b + x, length=.17 if not two else .09), t, pan=-.1)
            else:
                s.add("hat", I.hat((.5, .42, .5, .7)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x, length=.035), t + h.ms(.7), pan=.2)
            if x in ((7, 9, 15) if b % 2 == 0 else (6, 9, 11)) and not three(b):
                s.add("ghost", I.snare_layer((.6, .5, .75)[x % 3] * h.v(), idx=b + x, length=.07), t + h.ms(1.2), pan=-.12)
            # the clockwork: ticking tick-tock 8ths, woodblock joints between them
            if x % 2 == 0:
                s.add("tick", P.tick((1, .75)[x % 4 == 2] * h.v(), idx=x, hi=x % 4 == 0), t, pan=(-.55, .55)[x % 4 == 2])
            if x in ((3, 7, 11, 13) if b % 2 == 0 else (3, 5, 11, 15)):
                s.add("wood", A.woodblock(h.v(.8, 1), idx=2, pitch=(3, -2, 5, 0)[(x // 2 + b) % 4]), t + h.ms(1), pan=(.45, -.45)[x % 4 == 3])
            if b >= 5 and x in (2, 5, 7, 10, 13, 15):
                s.add("bongo", GW.perc("bongo_h" if x % 2 else "bongo_l", (.75, .95)[x % 4 == 2] * h.v(), idx=b + x, length=.18, decay=.07), t + h.ms(1.5), pan=.35)
            if x % 4 == 2 or pk:
                s.add("shaker", I.shaker((.45, .5, 1, .6)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.3), pan=-.4)
        # ------------------------------------------------------------------ bass: it walks and answers instead of only pumping
        r, q = ROOT[c], THIRD[c]
        nx = ROOT[PLAN[min(b + 1, 10)]]
        ap = nx + 1 if nx < r else nx - 1
        if two:
            ln = ((0, 1.6, 0, 1, None), (3, .8, 12, .85, None), (5, .8, 10, .8, None), (6, 1.4, 7, 1, 10), (9, .8, 0, .85, None), (10, 1.4, 0, 1, None), (13, .8, 7, .85, None), (14, 1, 12, .95, 7), (15, .8, 10, .85, None))
        elif three(b):
            ln = ((0, 2, 0, 1, None), (3, 2, 12, 1, None), (6, 1.6, 7, 1, None))
        else:
            ln = ((1.98, 1.1, 0, 1, None), (3, .8, 12, .85, None), (6, 1.2, 0, 1, None), (7, .8, q, .82, None), (9, .8, 7, .85, None), (10, 1.2, 12, 1, 7), (11, .8, 7, .82, None), (14, 1.1, 0, 1, None), (15, .8, ap - r, .9, None))
            if pk or b % 2:
                ln = ((0, .7, 0, .7, None),) + ln + ((13, .7, 12, .8, None),)
        for x, l, iv, v, g in ln:
            if cut(b, x):
                continue
            t, d = s.t(b, x) + h.ms(.6), s.dur(b, x, l) * .9
            s.add("bass", D.garage(r + iv, d, v, r + g if g is not None else None), t); s.note("bass", t, r + iv, d, v)
            if b >= 4:
                s.add("bite", D.rubber(r + iv, d, v, growl=.7), t)
        # ------------------------------------------------------------------ the music box and the clock
        up = 0
        if not three(b) and b != 10:
            for k, ((x, l), m) in enumerate(zip(ST, CELL[c])):
                if two and k > 2:
                    continue
                t, d, v = s.t(b, x) + h.ms(.9), s.dur(b, x, l), (1, .85, .9, .8, .92, 1)[k] * h.v(.97, 1.02)
                s.add("lead", D.box(m + up, d, v, seed=b * 7 + k), t); s.note("lead", t, m + up, d, v)
                if b >= 6:
                    s.add("dbl", D.hypno(m - 12, d, v, seed=k, bright=.7 + .3 * pk), t)
                if pk:
                    s.add("sparkle", D.box(m + 12 if m < 86 else m, d * .5, v, seed=k + 50), s.t(b, x + 1), pan=(-.6, .6)[k % 2])
            if b != 3:
                for i, x in enumerate((10, 12, 14)):
                    s.add("clock", D.chime(85, (.9, .85, 1)[i]), s.t(b, x), pan=(-.4, 0, .4)[i]); s.note("lead", s.t(b, x), 85, .1, .9); s.cue(s.t(b, x), "STRIKE", str(i + 1), 2)
        if b == 3:                                                          # the box jams: 8th triplets, then 32nds
            for i, x in enumerate((10, 11 + 1 / 3, 12 + 2 / 3, 14, 14.5, 15, 15.5)):
                m = (85, 83, 80, 77, 77, 77, 77)[i]
                s.add("lead", D.box(m, .1, .8 + .03 * i, seed=i), s.t(b, x)); s.note("lead", s.t(b, x), m, .1, .9)
        if two:                                                             # question from the box, answer from the organ
            for x, l, ms in ((5, 1, (66, 69, 73)), (8, 2, (66, 69, 74)), (11, 1, (65, 68, 73)), (12, 1.5, (66, 69, 73))):
                s.add("org", D.org(ms, s.dur(b, x, l) * .8, .95, seed=x), s.t(b, x))
        elif not three(b):
            for x in ((2, 6, 7, 10, 14) if b % 2 == 0 else (2, 6, 10, 11, 14)):
                if not cut(b, x):
                    s.add("org", D.org(CHD[c], .09, (.8, 1)[x % 4 == 2] * h.v(), seed=x), s.t(b, x))
        if pk and b < 10:
            for x in (2, 6, 10, 14):
                s.add("stab", D.stab(tuple(m + 12 for m in CHD[c]), .1, .9, 1.0, seed=x), s.t(b, x))
    # bar 8: everybody in threes, a hole, three strikes
    for x, ms in ((0, (77, 85)), (3, (80, 87)), (6, (83, 89))):
        for m in ms:
            s.add("lead", D.box(m, .25, .95, seed=m), s.t(7, x))
        s.note("lead", s.t(7, x), ms[1], .25, 1); s.add("dbl", D.hypno(ms[0], .2, 1, seed=x), s.t(7, x)); s.add("org", D.org(CHD["C#7"], .16, 1), s.t(7, x))
        s.add("crash", I.crash(.35, x, length=.4), s.t(7, x))
    for i, x in enumerate((10, 12, 14)):
        s.add("clock", D.chime(85, .95 + .03 * i), s.t(7, x), pan=(-.4, 0, .4)[i]); s.note("lead", s.t(7, x), 85, .1, 1); s.cue(s.t(7, x), "STRIKE", str(i + 1), 3)
        s.add("tick", P.tick(1, idx=i), s.t(7, x))
    s.add("ghost", I.snare_layer(1, idx=4, length=.12), s.t(7, 15)); s.add("kick", D.kick(.8, decay=.1, tune=48), s.t(7, 15)); s.kicks.append(s.t(7, 15))
    # bar 11: the box runs down its stairs, the last three strikes are the ending
    for i, (x, m) in enumerate(((0, 89), (1, 85), (2, 83), (3, 80), (4, 83), (5, 80), (6, 77), (7, 73))):
        s.add("lead", D.box(m, .12, .95, seed=i), s.t(10, x)); s.note("lead", s.t(10, x), m, .1, .95); s.add("dbl", D.hypno(m - 12, .1, .9, seed=i), s.t(10, x))
    tf = s.final_t = s.t(10, 8)
    s.add("kick", D.kick(1.0, decay=.2, tune=48), tf); s.kicks.append(tf); s.add("bass", D.garage(42, .28, 1), tf); s.note("bass", tf, 42, .3, 1)
    for m in (78, 81, 85):
        s.add("lead", D.box(m, .4, .9, seed=m), tf)
    s.add("org", D.org(CHD["F#m"], .16, 1), tf); A.claps(s, tf, 1, 3); s.add("crash", I.crash(.6, 1, length=.7), tf)
    for i, x in enumerate((10, 12, 14)):
        s.add("clock", D.chime(85, (.8, .7, .85)[i]), s.t(10, x), pan=(-.4, 0, .4)[i]); s.cue(s.t(10, x), "STRIKE", str(i + 1), 2)
    for b in (0, 5, 8):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0)); s.add("boom", I.sub_boom(.8, decay=.2, length=.5), s.t(b, 0))
    s.stop_marks = [(s.t(7, 8), s.t(8, 0))]
    s.cue(s.t(8, 0), "DROP", "peak", 3)
    A.level(s, crest={"kick": 16, "bass": 11, "bite": 11, "clap": 14, "rim": 14, "ghost": 13, "tick": 14, "wood": 14, "bongo": 14, "lead": 13, "clock": 13, "org": 12})
    return s


MIX = {
    "kick": dict(g=1.8, hp=32, eq=((55, 1, 1.0), (320, 1.2, -3))),
    "bass": dict(g=.6, sc=6.5, rel=.08, eq=((44, .9, -2.0), (230, 1, -1.0), (750, .9, 3.5)), lp=4500), "bite": dict(g=-5, sc=6, rel=.08, hp=180, lp=5000),
    "lead": dict(g=1.2, room=-17, plate=-15, dly=-20, hp=350, lp=12000), "dbl": dict(g=-7, room=-16, plate=-19, hp=250), "sparkle": dict(g=-14, plate=-12, hp=800),
    "clock": dict(g=-3.5, plate=-16, room=-18, hp=500, lp=11000),
    "org": dict(g=-1.8, room=-15, plate=-18, hp=220, lp=6500, chorus=.25, sc=3), "stab": dict(g=-11, plate=-15, hp=350, sc=4),
    "clap": dict(g=-2.5, room=-15, plate=-18, hp=230, lp=10500), "rim": dict(g=-8, room=-14, hp=350), "ghost": dict(g=-10, room=-16, hp=300),
    "ohat": dict(g=-4.0, hp=5500, lp=11000), "hat": dict(g=-9.5, hp=6500, lp=11000), "shaker": dict(g=-8.5, hp=3200, lp=13000),
    "tick": dict(g=-9, room=-15, hp=900), "wood": dict(g=-6, room=-14, hp=350, lp=8000), "bongo": dict(g=-7.5, room=-15, hp=150),
    "crash": dict(g=-13, hall=-19, lp=11000), "boom": dict(g=-8),
}
DELAY = .75 * 60 / BPM
