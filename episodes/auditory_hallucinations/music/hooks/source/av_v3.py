"""V3 INSIDE YOUR HEAD. 136 BPM, B minor (harmonic, with a Phrygian C), straight 16ths.

Two voices argue in one bar, the second mocking the first in its own register:
   step       0  1     3  4     6  7   | 8  9     11 12    14 15
   voice 1    F# F#    F# G     F# D   |                             xylophone + violins spiccato, LEFT
   voice 2                             | B  B     B  C     B  A#     dark analog pluck + cello, RIGHT
   voice 3          .        .                  .        .           bassoon and woodblock in the holes (2 5 10 13)
Bar 2 jumps (F# F# B C# B G) and the whole room answers in unison, G F# E C# A#: the line that gets stuck.
Bass rolls on every 16th the kick leaves free (Tetanus's clench groove), with its own octave figure.
FORM  1-2 voice pocket | 3-6 payoff, last beat wood only | 7-8 all voices at once, unison run | hit. No breakdown.
"""
import numpy as np
import av_kit as A
import cp_inst as C
import gw_inst as GW
import instruments as I
import kz2_inst as Z
import ss_inst as SS
from parts import Human
from kz_song import Song

BPM = 136
PLAN = ["A", "B", "A", "B", "A2", "B2", "A", "B3"]
R1 = (0, 1, 3, 4, 6, 7)
R2 = (8, 9, 11, 12, 14, 15)
CALL = {"A": (78, 78, 78, 79, 78, 74), "B": (78, 78, 83, 85, 83, 79), "A2": (79, 79, 79, 81, 79, 76),
        "B2": (82, 82, 85, 88, 85, 82), "B3": (78, 78, 83, 85, 83, 79)}
RESP = {"A": [(8, 71), (9, 71), (11, 71), (12, 72), (14, 71), (15, 70)],
        "B": [(8, 79), (10, 78), (11, 76), (12, 73), (14, 70)],
        "A2": [(8, 71), (9, 71), (11, 71), (12, 72), (14, 71), (15, 67)],
        "B2": [(8, 79), (10, 78), (11, 76)],
        "B3": [(8, 79), (9, 78), (10, 76), (11, 73), (12, 70), (13, 73), (14, 70)]}
ACC = {0: 1.0, 1: .78, 3: 1.0, 4: .92, 6: .95, 7: .8, 8: 1.0, 9: .78, 10: .85, 11: 1.0, 12: .95, 13: .8, 14: .95, 15: .8}
ROOT = {"A": (35, 35), "B": (43, 42), "A2": (40, 40), "B2": (42, 42), "B3": (43, 42)}
LOWV = {"A": (47, 54, 47, 54), "B": (50, 55, 49, 54), "A2": (47, 52, 47, 52), "B2": (49, 52, 49, 52)}
STAB = {"A": (59, 62, 66), "B": (59, 62, 67), "A2": (59, 64, 67), "B2": (58, 61, 64), "B3": (59, 62, 67)}
KICK = dict(tune=50.0, start=230.0, p_tau=0.021, hold=0.045, decay=0.19, click=0.24, knock=0.22, knock_hz=1500.0,
            drive=2.1, length=0.46)


def build():
    s = Song("VOICES_MUSIC_V3_INSIDE_YOUR_HEAD", "INSIDE YOUR HEAD", BPM, 15.0, swing=.5, key="B minor (Phrygian C)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"A": "Bm", "B": "G", "A2": "Em", "B2": "F#7", "B3": "G"}[c])
        if c in ("B", "B3"):
            s.chord(b, 8, "F#7")
    s.chord(8, 0, "Bm")
    s.section(0, "voice_pocket", "two voices + rolling bass; centre open for the spoken opening")
    s.section(2, "payoff", "third voice, stabs, snare, open hats")
    s.section(6, "peak", "all voices at once, octave up, unison run")
    s.section(8, "final_hit", "B minor")
    h = Human(17)
    brk = lambda b, x: b == 5 and x >= 12                     # bar 6 beat 4: only wood
    for b, c in enumerate(PLAN):
        full = b >= 2
        end = lambda x: b == 7 and x > 14
        for x in (0, 4, 8, 12):
            if brk(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .97, idx=b * 4 + x, frame=.22, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if brk(b, x):
                continue
            A.claps(s, s.t(b, x), (1.0 if full else .65) * h.v(.96, 1.02), b * 8 + x, wide=.3)
            if full:
                s.add("snare", I.snare_layer(.9 * h.v(), idx=b + x, length=.18), s.t(b, x))
        for x in range(16):
            if end(x):
                continue
            t = s.t(b, x)
            if not brk(b, x):
                s.add("hat", I.hat((.45, .3, .9, .42)[x % 4] * h.v(.93, 1.04), idx=b * 16 + x, length=.045), t + h.ms(.8), pan=.15)
                if full and x % 4 == 2:
                    s.add("ohat", I.ohat(.8 * h.v(), idx=b + x, length=.13), t, pan=-.12)
                if b >= 4:
                    s.add("shaker", I.shaker((.4, .5, .4, .7)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.2), pan=-.4)
            # wood: the third voice, always in the holes of the other two
            if x in (2, 5, 10, 13):
                s.add("wood", A.woodblock((.8, 1.0)[x in (5, 13)] * h.v(), idx=2, pitch={2: 3, 5: -2, 10: 0, 13: -5}[x]), t, pan=(-.5, .5)[x > 7])
            if x in (3, 7, 11, 14) and not brk(b, x):
                s.add("log", GW.perc("log_hi" if x in (3, 11) else "log_lo", .8 * h.v(), idx=b + x, length=.25, decay=.08), t + h.ms(1.2), pan=(.35, -.35)[x > 7])
            if full and x in (6, 9, 15) and not brk(b, x):
                s.add("cajon", GW.perc("cajon_slap", (.6, .4, .7)[(6, 9, 15).index(x)] * h.v(), idx=b + x, length=.16, decay=.05), t + h.ms(1.5), pan=-.2)
        # rolling bass
        for x in range(16):
            if x % 4 == 0 or brk(b, x) or (b == 7 and x >= 8):
                continue
            r = ROOT[c][x >= 8]
            iv = 12 if x in (7, 11) and r < 41 else 0
            m = r + iv
            v = (.0, .74, 1.0, .82)[x % 4]
            t, d = s.t(b, x), s.dur(b, x, .74)
            s.add("bass", C.bass_rolling(m, d, v * h.v(.97, 1.02), cut=1.25), t)
            s.note("bass", t, m, d, v)
        # voice 1 and voice 2
        def v1(t, m, v, k, d=.1):
            s.add("xylo", GW.xylo(m, d, v), t, pan=-.3)
            s.add("violins", A.spic(m, d, v, idx=k), t, pan=-.42)
            if b >= 6:
                s.add("xylo8", GW.xylo(m + 12, .08, v * .8), t + .002, pan=-.15)
        def v2(t, m, v, k, d=.1):
            s.add("synth", SS.moog_lead(m - 12, d, v, bright=1.0, res=.4), t, pan=.28)
            s.add("synth", SS.moog_lead(m, d, v * .55, bright=1.0, res=.3), t, pan=.36)
            s.add("cellos", A.spic(m - 12, d, v, idx=k), t, pan=.42)
        for k, (x, m) in enumerate(zip(R1, CALL[c])):
            t, v = s.t(b, x) + h.ms(.9), ACC[x] * h.v(.97, 1.03)
            v1(t, m, v, k)
            s.note("xylo", t, m, .1, v)
            if b == 6 and x in (0, 3, 6):                      # the second voice now talks over the first
                v2(t, m, v * .7, k)
        for k, (x, m) in enumerate(RESP[c]):
            t, v = s.t(b, x) + h.ms(.9), ACC[x] * h.v(.97, 1.03)
            d = .11 if c != "B" else (.2 if x in (8, 12, 14) else .1)
            v2(t, m, v, k, d)
            s.note("synth", t, m, d, v)
            if c in ("B", "B2", "B3") or b == 6:                # unison answers
                v1(t, m, v, k)
        if full and b < 7:
            for x, m in zip((2, 5, 10, 13), LOWV[c]):
                if not brk(b, x):
                    s.add("bassoon", A.bsn(m, .1, .9, idx=b + x), s.t(b, x) + h.ms(1.2), pan=0)
                    s.note("bassoon", s.t(b, x), m, .1, .9)
            for x in (3, 6, 14):
                if brk(b, x):
                    continue
                v_ = STAB[c] if x < 8 or c != "B" else (58, 61, 66)
                s.add("stab", I.stab(v_, .09, .9 if x != 14 else .7, bright=.7), s.t(b, x), pan=0)
        for x, kd, p in ((2, "ts", -1), (10, "ts", 1), (13, "ka", -1 if b % 2 else 1)):
            if not end(x):
                s.add("whisper", A.near(A.whisper(kd, .8, seed=b * 16 + x), p * .95), s.t(b, x))
    # bar 6 beat 4: wood alone, bar 8: unison run into the hit
    for x, p, v in ((12, 5, 1), (13, 5, .7), (14, 0, .95), (15, -4, 1)):
        s.add("wood", A.woodblock(v, idx=2, pitch=p), s.t(5, x), pan=(-.4, .4)[x % 2])
        s.add("log", GW.perc("log_lo", v, idx=x, pitch=p * .5, length=.25, decay=.1), s.t(5, x))
    s.add("whisper", A.near(A.whisper("ha", 1, seed=71), -1), s.t(5, 13))
    s.add("whisper", A.near(A.whisper("ha", 1, seed=72), 1), s.t(5, 15))
    for x, m in ((8, 43), (9, 42), (10, 40), (11, 37), (12, 42), (13, 37), (14, 42)):
        s.add("bass", C.bass_rolling(m, .09, 1.0, cut=1.3), s.t(7, x))
        s.note("bass", s.t(7, x), m, .09, 1.0)
    for x in (12, 13, 14):
        s.add("snare", I.snare_layer(.6 + .15 * (x - 12), idx=x, length=.1), s.t(7, x))
    for b in (2, 6):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0))
        s.add("boom", I.sub_boom(.8, decay=.2, length=.55), s.t(b, 0))
    s.cue(s.t(2, 0), "PAYOFF", "third voice, stabs, snare", 3)
    s.stop_marks = [(s.t(5, 12), s.t(6, 0))]
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.25, **KICK), tf)
    s.kicks.append(tf)
    s.add("bass", C.bass_rolling(35, .42, 1.0, cut=1.2), tf)
    s.note("bass", tf, 35, .42, 1.0)
    for m in (71, 78, 83):
        s.add("xylo", GW.xylo(m, .3, 1.0), tf, pan=-.25)
        s.add("violins", A.spic(m, .16, 1.0), tf, pan=-.4)
    s.add("synth", SS.moog_lead(59, .28, 1.0, res=.4), tf, pan=.28)
    s.add("stab", I.stab((59, 62, 66), .3, 1.0, bright=.8), tf)
    s.add("snare", I.snare_layer(1.0, idx=3, length=.25), tf)
    A.claps(s, tf, 1.0, 97)
    s.add("crash", I.crash(.7, 1, length=.8), tf)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "snare": 14, "wood": 14},
            pocket=dict(xylo=-3, violins=-6, synth=-2.5, cellos=-4, wood=-4, log=-6, hat=-3, clap=-3, bass=-1, whisper=2), until=s.t(2, 0))
    return s


MIX = {
    "kick": dict(g=0.5, hp=34, eq=((60, 1.0, 1.0), (360, 1.2, -2.5))),
    "bass": dict(g=-1.0, sc=6.0, rel=.07, eq=((800, 1.0, 1.5), (240, 1.0, -1.5)), lp=6000),
    "xylo": dict(g=-2.0, room=-15, plate=-20, hp=350, lp=7000, eq=((4200, .8, -3.0),)),
    "xylo8": dict(g=-10.0, room=-14, hp=900, lp=9500),
    "violins": dict(g=-6.0, room=-13, plate=-18, hp=280, lp=5000, degrit=(8, 2000)),
    "synth": dict(g=0.0, plate=-17, dly=-22, hp=150, lp=7500, chorus=.25),
    "cellos": dict(g=-6.0, room=-13, hp=150, lp=4500, degrit=(8, 1800)),
    "bassoon": dict(g=-7.0, room=-14, hp=130),
    "stab": dict(g=-7.5, plate=-15, hp=250, chorus=.4, sc=3.0, rel=.1),
    "clap": dict(g=-6.0, room=-16, plate=-18, hp=220, lp=8500),
    "snare": dict(g=-9.5, room=-15, hp=180, lp=8000),
    "hat": dict(g=-14.0, hp=6500, lp=12500),
    "ohat": dict(g=-14.5, hp=5500, lp=12000),
    "shaker": dict(g=-17.0, hp=3500, lp=11500),
    "wood": dict(g=-11.0, room=-14, hp=350, lp=5500),
    "log": dict(g=-9.5, room=-15, hp=130),
    "cajon": dict(g=-10.0, room=-15, hp=180),
    "whisper": dict(g=-9.0, plate=-16, hp=400),
    "crash": dict(g=-14.5, hall=-19, lp=10000),
    "boom": dict(g=-7.0),
}
DELAY = 0.75 * 60 / BPM
