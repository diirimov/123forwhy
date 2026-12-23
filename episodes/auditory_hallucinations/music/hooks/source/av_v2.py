"""V2 SOMETHING IS WRONG. 132 BPM, A minor, 16th swing 0.58.

Everyone knows this shape: it is the playground taunt (sol sol mi LA sol mi). In bar 2 the tune stays and the floor
moves: the same notes a semitone bent (G Eb Ab G Eb) over F minor. Nursery, then nausea.
   step   0  2  3        6     8     10    | 12  13  14
   Am     G5 G5 E5~~     A5    G5    E5    | D5  C5  A4
   Fm     G5 G5 Eb5~~    Ab5   G5    Eb5   | Db5 C5  Ab4
Harp + harpsichord lute stop in two mistuned copies (left flat, right sharp), a toy glockenspiel 20 cents flat, a
clarinet creeping A - Ab - G - G# in the middle. Under it a deep, properly funky bass that has no idea.
FORM  1-2 voice pocket (tune, then its wrong twin) | 3-6 payoff | 7-8 full band, the machine sags | hit
"""
import numpy as np
import av_kit as A
import gw_inst as GW
import instruments as I
import kz_inst as K
import kz2_inst as Z
from parts import Human
from kz_song import Song

BPM, SW = 132, 0.58
PLAN = ["Am", "Fm", "Am", "Fm", "AmV", "E7", "Am", "End"]
CELL = {
    "Am": [(0, 2, 79), (2, 1, 79), (3, 3, 76), (6, 2, 81), (8, 2, 79), (10, 2, 76), (12, 1, 74), (13, 1, 72), (14, 2, 69)],
    "Fm": [(0, 2, 79), (2, 1, 79), (3, 3, 75), (6, 2, 80), (8, 2, 79), (10, 2, 75), (12, 1, 73), (13, 1, 72), (14, 2, 68)],
    "AmV": [(0, 2, 84), (2, 1, 84), (3, 3, 81), (6, 2, 86), (8, 2, 84), (10, 2, 81), (12, 1, 79), (13, 1, 76), (14, 2, 72)],
    "E7": [(0, 2, 83), (2, 1, 83), (3, 3, 80), (6, 2, 84), (8, 2, 83), (10, 2, 80), (12, 1, 77), (13, 1, 76), (14, 2, 74)],
    "End": [(0, 2, 79), (2, 1, 79), (3, 3, 75), (6, 2, 80), (8, 2, 83), (10, 4, 80)],
}
VEL = (.95, .72, 1.0, .95, .8, .88, .68, .74, .88)
ROOT = {"Am": 33, "Fm": 41, "AmV": 33, "E7": 40, "End": 41}
PIZZ = {"Am": (64, 69, 72), "Fm": (65, 68, 72), "AmV": (64, 69, 72), "E7": (62, 68, 71), "End": (65, 68, 72)}
CREEP = {"Am": 69, "Fm": 68, "AmV": 67, "E7": 68, "End": 68}
KICK = dict(tune=49.0, start=190.0, p_tau=0.026, hold=0.045, decay=0.21, click=0.14, knock=0.16, knock_hz=1150.0,
            drive=1.9, length=0.52)


def build():
    s = Song("VOICES_MUSIC_V2_SOMETHING_IS_WRONG", "SOMETHING IS WRONG", BPM, 15.0, swing=SW, key="A minor / F minor")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"AmV": "Am", "End": "Fm"}.get(c, c))
    s.chord(7, 8, "E7")
    s.chord(8, 0, "Am")
    s.section(0, "voice_pocket", "the taunt, then its wrong twin; room for the spoken opening")
    s.section(2, "payoff", "full drums, glockenspiel, pizzicato, creeping clarinet")
    s.section(6, "peak", "everything; the last held note sags")
    s.section(8, "final_hit", "A minor, out of tune with itself")
    cut = lambda b, x: b == 7 and x > 10
    h = Human(11)
    for b, c in enumerate(PLAN):
        full = b >= 2
        for x in (0, 4, 8, 12):
            if cut(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .94, idx=b * 4 + x, frame=.25, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if cut(b, x):
                continue
            A.claps(s, s.t(b, x) + h.ms(.6), (.95 if full else .65) * h.v(.96, 1.02), b * 9 + x, wide=.45)
            if full:
                s.add("snare", I.snare_layer(.8 * h.v(), idx=b + x, length=.2), s.t(b, x))
        for x in range(16):
            if cut(b, x):
                continue
            v = (.5, .2, .85, .34)[x % 4]
            s.add("hat", I.hat(v * h.v(.92, 1.05), idx=b * 16 + x, length=.05 if x % 4 != 2 else .09), s.t(b, x) + h.ms(1.2), pan=.18)
            if full and x in (3, 7, 10, 15):
                s.add("rim", I.rim(.6 * h.v(), idx=b + x), s.t(b, x) + h.ms(1.5), pan=-.32)
            if x in (7, 14) or (full and x == 9):
                s.add("wood", A.woodblock((.7 if x == 7 else .9) * h.v(), idx=2, pitch=-3 if x == 7 else (2 if b % 2 == 0 else -1)), s.t(b, x), pan=.42)
            if full and x % 4 == 2:
                s.add("tamb", I.tamb(.6 * h.v(), idx=b + x, length=.12), s.t(b, x) + h.ms(1.5), pan=-.4)
        if b in (3, 5):                                       # a small tom answer into the next phrase
            for x, f, v in ((13, 150, .6), (14, 120, .75), (15, 95, .9)):
                s.add("tom", I.tom(v, f=f, dec=.1), s.t(b, x), pan=(-.3, 0, .3)[x - 13])
        # deep funk bass: the one, a dead ghost, octave pop, a walk into the next bar
        r = ROOT[c]
        nxt = ROOT[PLAN[b + 1]] if b < 7 else 33
        low5 = r + 7 if r < 38 else r - 5
        line = [(0, 1.6, r, 1, 0, 0), (3, 1.0, r + 12, .8, 1, 0), (5, .5, r, .7, 0, 1), (6, 1.5, r, .95, 0, 0), (9, .5, r, .6, 0, 1),
                (10, 1.4, low5, .9, 0, 0), (12, .6, r, .7, 0, 1), (13, .8, r + 12, .75, 1, 0), (14, .9, r, .85, 0, 0), (15, .9, nxt + (1 if nxt < r else -1), .85, 0, 0)]
        for x, ln, m, v, pop, dead in line:
            if cut(b, x) or (b == 7 and x >= 8):
                continue
            t, d = s.t(b, x) + .004 + h.ms(.8), s.dur(b, x, ln) * .9
            s.add("bass", K.fbass(m, d, v, pop=bool(pop), dead=bool(dead), glide_from=m - 3 if x == 6 else None, bright=.62, sub_from=52), t)
            if not dead:
                s.note("bass", t, m, d, v)
        # the tune, mistuned
        for k, (x, ln, m) in enumerate(CELL[c]):
            t, d, v = s.t(b, x) + h.ms(1.5), s.dur(b, x, ln), VEL[k] * h.v(.96, 1.03)
            last = b == 7 and x == 10
            sag = (.55 if c == "Fm" and x in (3, 14) else 0) + (1.3 if last else 0)
            s.add("pluck", A.detuned(m, d * (1.25 if not last else 1.4), v, cents=9 if b % 2 == 0 else 15, sag=sag, seed=b * 16 + k), t)
            s.note("pluck", t, m, d, v)
            if full and x in (0, 3, 6, 10, 14):
                s.add("glock", A.glock(m + 12, .3, v * .8), t + .004, pan=.35)
            if b >= 6:
                s.add("pizzlead", A.pizz(m, d, v, idx=k), t, pan=-.1)
        if full:
            for x in (2, 6, 10, 14):
                if cut(b, x):
                    continue
                for j, m in enumerate(PIZZ[c]):
                    s.add("pizz", A.pizz(m, .2, .6 * h.v(), idx=b + x + j), s.t(b, x) + j * .003, pan=(-.55, -.3, -.45)[j])
        m = CREEP[c]                                          # the voice in the middle of the chord that keeps moving
        if full:
            for x, ln in ((4, 3), (8, 1), (9, 3)) if b < 7 else ((4, 4),):
                y = K.clarinet_s(m if x != 8 else m + 1, s.dur(b, x, ln) * .92, .5, idx=b + x)
                s.add("clarinet", y, s.t(b, x), pan=-.2)
                s.note("clarinet", s.t(b, x), m if x != 8 else m + 1, s.dur(b, x, ln), .5)
        for x, kd, p in ((11, "hu", -.95), (15, "ts", .95)) if b % 2 else ((7, "ka", .95),):
            if b < 7:
                s.add("whisper", A.near(A.whisper(kd, .8, seed=b * 16 + x), p), s.t(b, x))
    # E7 hit under the held, sagging G#
    th = s.t(7, 8)
    s.add("bass", K.fbass(40, .3, 1.0, bright=.62, sub_from=52), th)
    s.note("bass", th, 40, .3, 1.0)
    for j, m in enumerate((62, 68, 71)):
        s.add("pizz", A.pizz(m, .3, .9, idx=j), th + .004 * j, pan=-.4)
    s.stop_marks = [(s.t(7, 10) + .1, s.t(8, 0))]
    for x, v in ((13, .7), (14, .8), (15, .95)):
        s.add("snare", I.snare_layer(v, idx=x, length=.14), s.t(7, x))
    s.add("whisper", A.near(A.whisper("ha", 1.0, seed=77), -1), s.t(7, 12))
    s.add("crash", I.crash(.8, 0, length=1.0), s.t(2, 0))
    s.add("boom", I.sub_boom(.8, decay=.22, length=.6), s.t(2, 0))
    s.cue(s.t(2, 0), "PAYOFF", "full band", 3)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.3, **KICK), tf)
    s.kicks.append(tf)
    s.add("bass", K.fbass(33, .4, 1.0, bright=.62, sub_from=52), tf)
    s.note("bass", tf, 33, .4, 1.0)
    for j, m in enumerate((69, 72, 76, 81)):
        s.add("pluck", A.detuned(m, .5, .85, cents=17, sag=.35, seed=990 + j), tf + .009 * j)
    s.add("glock", A.glock(93, .5, .8), tf + .03, pan=.35)
    A.claps(s, tf, .95, 98)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "snare": 14, "wood": 14},
            pocket=dict(pluck=-2.5, bass=-1, clap=-3, hat=-2, wood=-3, whisper=2), until=s.t(2, 0))
    return s


MIX = {
    "kick": dict(g=0.0, hp=34, eq=((56, 1.0, 1.0), (340, 1.2, -2.5))),
    "bass": dict(g=-1.0, sc=5.0, rel=.1, eq=((240, 1.0, -2.0), (900, 1.0, 1.0)), lp=5000),
    "pluck": dict(g=0.5, plate=-16, room=-16, dly=-23, hp=230, lp=10500, eq=((2400, .9, 1.0),)),
    "pizzlead": dict(g=-5.0, room=-14, hp=250),
    "glock": dict(g=-11.0, plate=-13, hp=700),
    "pizz": dict(g=-7.0, room=-13, hp=220),
    "clarinet": dict(g=-7.5, plate=-14, hp=200, lp=5000),
    "clap": dict(g=-5.0, room=-15, plate=-17, hp=220),
    "snare": dict(g=-9.0, room=-15, hp=200),
    "hat": dict(g=-14.5, hp=6500, lp=12500),
    "rim": dict(g=-12.0, room=-14, hp=500),
    "wood": dict(g=-10.0, room=-14, hp=350),
    "tamb": dict(g=-17.0, hp=3000, lp=11500),
    "tom": dict(g=-6.0, room=-14, hp=70),
    "whisper": dict(g=-7.0, plate=-15, hp=400),
    "crash": dict(g=-15.0, hall=-18, lp=10000),
    "boom": dict(g=-7.0),
}
DELAY = 0.75 * 60 / BPM
