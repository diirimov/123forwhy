"""V1 WHISPER BOUNCE. 134 BPM, C minor (harmonic, with the sly F#), 16th swing 0.55.

Hook (one bar, the same shape walks through the chords), then the whispers answer in the gap:
   step  0  1     3        6  7  8     10    | 12 13 14
         C5 Eb5   G5~~     F# G  Eb5   C5    | ts ts HA        rhythm 1+2+3+1+1+2+2
   G7    B4 D5    Ab5~~    G  Ab F5    D5    (the leap grows to a diminished seventh)
Marimba + kalimba carry it; from the payoff a breathy flute sings it in unison and a bassoon tiptoes underneath.
Bass: rubber bounce that never touches the kick (2, 5 ghost, 6, 7 pop, 10, 13, 14, 15 pop).
FORM  1-2 voice pocket (full beat, hook, room in the middle) | 3-6 payoff | 7-8 peak, unison stop, whisper | hit
"""
import numpy as np
import av_kit as A
import gw_inst as GW
import instruments as I
import kz2_inst as Z
from parts import Human
from kz_song import Song

BPM, SW = 134, 0.55
PLAN = ["Cm", "G7", "Cm", "G7", "Ab", "G7e", "Cm", "End"]
CELL = {
    "Cm": [(0, 1, 72), (1, 2, 75), (3, 3, 79), (6, 1, 78), (7, 1, 79), (8, 2, 75), (10, 2, 72)],
    "G7": [(0, 1, 71), (1, 2, 74), (3, 3, 80), (6, 1, 79), (7, 1, 80), (8, 2, 77), (10, 2, 74)],
    "Ab": [(0, 1, 72), (1, 2, 75), (3, 3, 84), (6, 1, 83), (7, 1, 84), (8, 2, 80), (10, 2, 75)],
    "G7e": [(0, 1, 83), (1, 2, 80), (3, 3, 79), (6, 1, 77), (7, 1, 74), (8, 2, 71), (10, 2, 74)],
    "End": [(0, 1, 72), (1, 2, 75), (3, 3, 84), (6, 1, 83), (7, 1, 80), (8, 2, 79)],
}
VEL = (0.8, 0.88, 1.0, 0.74, 0.8, 0.9, 0.84)
HARM = {72: 67, 75: 72, 79: 75, 78: 74}                      # a third/fourth under the hook in bar 7
ROOT = {"Cm": 36, "G7": 43, "Ab": 44, "G7e": 43, "End": 44}
FIFTH = {"Cm": 7, "G7": -5, "Ab": -5, "G7e": -5, "End": -5}
BSN = {"Cm": (55, 56, 55), "G7": (53, 55, 53), "Ab": (51, 53, 51), "G7e": (55, 53, 50)}
KICK = dict(tune=51.0, start=215.0, p_tau=0.023, hold=0.045, decay=0.20, click=0.18, knock=0.2, knock_hz=1300.0,
            drive=1.9, length=0.5)


def build():
    s = Song("VOICES_MUSIC_V1_WHISPER_BOUNCE", "WHISPER BOUNCE", BPM, 15.0, swing=SW, key="C minor (F# neighbour)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"G7e": "G7b9", "G7": "G7b9", "End": "Ab"}.get(c, c))
    s.chord(7, 8, "G7b9")
    s.chord(8, 0, "Cm")
    s.section(0, "voice_pocket", "full beat + hook; centre left open for the spoken opening")
    s.section(2, "payoff", "flute joins the hook, claps, open hats, congas, bassoon")
    s.section(6, "peak", "harmony + xylophone sparkle, unison stop, whisper pickup")
    s.section(8, "final_hit", "C minor")
    cut = lambda b, x: (b == 7 and x > 8) or (b == 1 and x >= 14)
    h = Human(5)
    for b, c in enumerate(PLAN):
        full = b >= 2
        # ---------------------------------------------------------------- drums
        for x in (0, 4, 8, 12):
            if cut(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else 0.95, idx=b * 4 + x, frame=0.34, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if not cut(b, x):
                A.claps(s, s.t(b, x) + h.ms(0.8), (0.95 if full else 0.6) * h.v(0.95, 1.02), b * 10 + x)
        for x in range(16):
            if cut(b, x):
                continue
            v = (0.42, 0.24, 0.62, 0.5)[x % 4]
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.6), pan=-0.3)
            if x % 4 == 2:
                s.add("cabasa", A.S.hit("cabasa", b + x, 0.6 * h.v(), length=0.1), s.t(b, x) + h.ms(1.5), pan=0.34)
                if full:
                    s.add("ohat", I.ohat(0.7 * h.v(), idx=b + x, length=0.16), s.t(b, x), pan=0.1)
        cg = [(3, "conga", .7), (5, "conga_m", .3), (6, "tumba", .62), (9, "conga_m", .34), (11, "conga", .72),
              (13, "conga_m", .34), (14, "tumba", .55), (15, "quinto", .5)]
        for x, nm, v in cg if full else cg[::2]:
            if not cut(b, x):
                s.add("conga", GW.perc(nm, v * h.v(0.9, 1.06), idx=b * 7 + x, length=0.34), s.t(b, x) + 0.006 + h.ms(2),
                      pan={"conga": -0.35, "conga_m": -0.35, "tumba": -0.5, "quinto": 0.25}[nm])
        for x, nm, v in ((2, "log_hi", .5), (7, "log_lo", .7), (10, "log_hi", .6), (13, "log_lo", .55)):
            if not cut(b, x):
                s.add("log", GW.perc(nm, v * h.v(), idx=b + x, length=0.3, decay=0.1), s.t(b, x) + h.ms(2), pan=0.4)
        # ---------------------------------------------------------------- bass
        r, f5 = ROOT[c], FIFTH[c]
        line = [(2, 1.1, 0, .95, 0), (5, .7, f5, .6, 0), (6, 1.0, 0, .95, 0), (7, .8, 12, .85, 1),
                (10, 1.1, 0, .97, 0), (13, .7, f5, .7, 0), (14, .9, 0, .9, 0), (15, .8, 12, .8, 1)]
        for x, ln, iv, v, pop in line:
            if cut(b, x) or (b == 7 and x >= 7):
                continue
            t, d = s.t(b, x) + h.ms(0.8), s.dur(b, x, ln) * 0.9
            iv = 0 if pop and r + iv > 54 else iv
            s.add("bass", GW.bounce(r + iv, d, v, pop=bool(pop), lp=1900, glide_from=(r + iv - 2) if x in (2, 10) else None), t)
            s.note("bass", t, r + iv, d, v)
        # ---------------------------------------------------------------- the hook
        for k, (x, ln, m) in enumerate(CELL[c]):
            t, d, v = s.t(b, x) + h.ms(1.2), s.dur(b, x, ln), VEL[k] * h.v(0.96, 1.03)
            s.add("marimba", Z.marimba(m, d, v, seed=b * 16 + k, bright=0.6), t, pan=-0.12)
            s.note("marimba", t, m, d, v)
            s.add("kalimba", GW.kalimba(m, d * 0.9, v * 0.9), t + 0.002, pan=0.2)
            if b >= 6:
                s.add("xylo", GW.xylo(m + 12, 0.12, v * 0.8), t + 0.002, pan=0.3)
                if m in HARM:
                    s.add("marimba2", Z.marimba(HARM[m], d, v * 0.8, seed=600 + b * 16 + k), t + 0.003, pan=0.35)
        if full:
            ph = [dict(s=x, l=ln, m=m, v=VEL[k], scoop=0.7 if x == 3 else 0.15, vib=16 if ln == 3 else 0,
                       tongue=x in (0, 1, 3, 8)) for k, (x, ln, m) in enumerate(CELL[c])]
            for t, y in Z.flute_phrase(ph, lambda st, b=b: s.t(b, st), vel=0.95, seed=b + 1):
                s.add("flute", y, t, pan=0.05)
            for x, ln, m in CELL[c]:
                s.note("flute", s.t(b, x), m, s.dur(b, x, ln), 0.9)
            if c in BSN:
                for x, m in zip((12, 13, 14), BSN[c]):
                    s.add("bassoon", A.bsn(m, s.dur(b, x, 1) * 0.8, (0.85, 0.7, 0.95)[x - 12], idx=b + x), s.t(b, x) + h.ms(1.5), pan=-0.25)
                    s.note("bassoon", s.t(b, x), m, 0.09, 0.8)
        # ---------------------------------------------------------------- whispers: left, right, behind
        side = -1 if b % 2 == 0 else 1
        wh = [(12, "ts", .5, -.9), (13, "ts", .42, .9), (14, "ha", .95, side * .95)]
        if full:
            wh += [(5, "ka", .5, -side * .9), (2, "hu", .3, side * .7)]
        for x, kd, v, p in wh:
            if b == 7:
                continue
            if x == 14:                                      # the answer breathes in before it lands
                q = A.whisper("hu", .3, seed=b * 5, inhale=True)
                s.add("whisper", A.near(q, p), s.t(b, 14) - len(q) / 48000)
            s.add("whisper", A.near(A.whisper(kd, v, seed=b * 16 + x), p), s.t(b, x))
    for x, kd, v, p in ((10, "ts", .6, -1), (11, "ts", .6, 1), (12, "ha", 1, -1), (13, "ka", .7, 1), (14, "ha", 1, 1), (15, "ts", .7, -1)):
        s.add("whisper", A.near(A.whisper(kd, v, seed=900 + x), p), s.t(7, x))
    # unison stop on G (bar 8 beat 3), payoff marks and the final hit
    def tutti(t, root, top, v, d):
        s.add("bass", GW.bounce(root, d, v, lp=1900), t)
        s.note("bass", t, root, d, v)
        for j, m in enumerate(top):
            s.add("marimba", Z.marimba(m, d, v * (1 - .07 * j), seed=950 + m, bright=0.6), t + .006 * j, pan=-.12)
            s.add("kalimba", GW.kalimba(m, d, v * .8), t + .006 * j, pan=.2)
    tutti(s.t(7, 8), 43, (71,), 1.0, .22)
    s.stop_marks = [(s.t(7, 8) + .2, s.t(8, 0))]
    s.add("crash", I.crash(.8, 0, length=1.1), s.t(2, 0))
    s.add("boom", I.sub_boom(.8, decay=.22, length=.6), s.t(2, 0))
    s.cue(s.t(2, 0), "PAYOFF", "flute + claps + whispers", 3)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.36, **KICK), tf)
    s.kicks.append(tf)
    tutti(tf, 36, (72, 75, 79), 1.0, .5)
    A.claps(s, tf, .95, 99)
    s.add("flute", Z.flute(84, .42, .9, scoop=.8, vib=18, fall=1.2, fall_t=.2, seed=9), tf, pan=.05)
    s.add("crash", I.crash(.6, 1, length=.7), tf)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "snare": 14, "wood": 14},
            pocket=dict(marimba=-2.5, kalimba=-3, log=-3, conga=-3, clap=-2, whisper=1.5, shaker=-1), until=s.t(2, 0))
    return s


MIX = {
    "kick": dict(g=0.0, hp=34, eq=((58, 1.0, 1.0), (360, 1.2, -2.5))),
    "bass": dict(g=-0.5, sc=4.0, rel=0.08, eq=((700, 1.1, 2.0), (230, 1.0, -1.5))),
    "marimba": dict(g=-2.0, room=-15, plate=-20, hp=170, eq=((2600, .9, 1.5),)),
    "marimba2": dict(g=-6.0, room=-14, hp=170),
    "kalimba": dict(g=-8.5, plate=-16, dly=-22, hp=260),
    "xylo": dict(g=-10.0, plate=-16, hp=500, lp=9000),
    "flute": dict(g=-1.5, plate=-14, dly=-20, hp=320, eq=((3200, 1.0, 1.0),)),
    "bassoon": dict(g=-5.5, room=-13, hp=110),
    "clap": dict(g=-5.0, room=-15, plate=-18, hp=220),
    "shaker": dict(g=-13.0, hp=3200, lp=11500),
    "cabasa": dict(g=-16.0, hp=3000, lp=11500),
    "ohat": dict(g=-14.5, hp=5500, lp=12000),
    "conga": dict(g=-7.5, room=-16, hp=90),
    "log": dict(g=-10.0, room=-15, hp=120),
    "whisper": dict(g=-8.0, plate=-17, dly=-24, hp=400),
    "crash": dict(g=-15.0, hall=-18, lp=10000),
    "boom": dict(g=-7.0),
}
DELAY = 0.75 * 60 / BPM
