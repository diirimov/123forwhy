"""V3 3:33 AM. 131 BPM, Bb minor (harmonic A natural), 16th swing 0.54.

Hook: a music box that counts in threes over a beat that counts in fours (3+3+3+3+2+2), so it never sits still.
   step    0     3     6     9     12   14
   Bbm     Db6   C6    A5    Bb5   F5   Gb5       the A natural is the sour tooth on the comb
   Gb/F7   Db6   C6    A5    | answer: flute + a real woman's "ooh", low and close
FORM  1-2 hook with the full beat | 3 rolling bass opens, answer enters | 4 beat 4 the tape runs BACKWARDS to the start
      | 5 the same bar again, bigger | 7-8 both melodies together | hit
"""
import numpy as np
import av_kit as A
import gw_inst as GW
import instruments as I
import kz2_inst as Z
import cp_inst as C
import sp_kit as P
from parts import Human
from kz_song import Song

BPM, SW = 131, 0.54
PLAN = ["i", "V", "VI", "Vr", "i", "V", "iv", "Vf"]
HOOK = {"i": ((0, 3, 85), (3, 3, 84), (6, 3, 81), (9, 3, 82), (12, 2, 77), (14, 2, 78)),
        "V": ((0, 3, 85), (3, 3, 84), (6, 3, 81), (9, 3, 84), (12, 2, 78), (14, 2, 77)),
        "VI": ((0, 3, 85), (3, 3, 84), (6, 3, 82), (9, 3, 87), (12, 2, 85), (14, 2, 82)),
        "Vr": ((0, 3, 84), (3, 3, 82), (6, 3, 81), (9, 3, 78)),
        "iv": ((0, 3, 87), (3, 3, 85), (6, 3, 82), (9, 3, 90), (12, 2, 89), (14, 2, 87)),
        "Vf": ((0, 3, 84), (3, 3, 82), (6, 3, 81), (9, 3, 84), (12, 2, 81), (14, 2, 84))}
PEDAL = {"i": 77, "V": 77, "VI": 78, "Vr": 77, "iv": 78, "Vf": 77}
ROOT = {"i": 34, "V": 41, "VI": 42, "Vr": 41, "iv": 39, "Vf": 41}
CH = {"i": (58, 61, 65), "V": (57, 60, 63), "VI": (58, 61, 66), "Vr": (57, 60, 63), "iv": (58, 63, 66), "Vf": (57, 60, 65)}
# the answer: (bar, step, length, midi)
ANS = ((2, 4, 3, 66), (2, 7, 1, 65), (2, 8, 6, 61), (3, 0, 3, 63), (3, 3, 1, 61), (3, 4, 6, 60),
       (4, 10, 2, 61), (4, 12, 4, 65), (5, 0, 4, 63), (5, 4, 2, 64), (5, 6, 8, 65),
       (6, 0, 3, 66), (6, 3, 1, 65), (6, 4, 4, 63), (6, 8, 4, 61), (6, 12, 4, 63), (7, 0, 4, 60), (7, 4, 2, 61), (7, 6, 6, 65))
KICK = dict(tune=50.0, start=210.0, p_tau=.023, hold=.05, decay=.20, click=.2, knock=.18, knock_hz=1300.0, drive=1.9, length=.5)
HOOK_LAYER = "lead"


def build():
    s = Song("SLEEP_PARALYSIS_V3_333_AM", "3:33 AM", BPM, 15.0, swing=SW, key="Bb minor")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"i": "Bbm", "V": "F7", "VI": "Gb", "Vr": "F7", "iv": "Ebm", "Vf": "F7"}[c])
    s.chord(8, 0, "Bbm")
    for b, n, d in ((0, "hook", "music box, kick, rolling bass and the clock from sample 0"), (2, "answer", "second melody replies"),
                    (4, "loop", "the same bar again, bigger: you did not wake up"), (6, "peak", "both melodies together"), (8, "final_hit", "Bb minor")):
        s.section(b, n, d)
    h = Human(333)
    rew = lambda b, x: b == 3 and x >= 12
    for b, c in enumerate(PLAN):
        full, big = b >= 2, b >= 4
        fin = lambda x: b == 7 and x >= 14
        for x in (0, 4, 8, 12):
            if rew(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .95, idx=b * 4 + x, frame=.28, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if rew(b, x):
                continue
            A.claps(s, s.t(b, x) + h.ms(.6), (.95 if full else .8) * h.v(.96, 1.02), b * 9 + x, wide=.4)
        for x in range(16):
            if rew(b, x) or fin(x):
                continue
            t = s.t(b, x)
            s.add("hat", I.hat((.36, .26, .85, .5)[x % 4] * h.v(.92, 1.05), idx=b * 16 + x, length=.045 if x % 4 != 2 else .08), t + h.ms(1), pan=.2)
            if big and x % 4 == 2:
                s.add("ohat", I.ohat(.75 * h.v(), idx=b + x, length=.13), t, pan=-.14)
            if full and x in (3, 7, 10, 15):
                s.add("rim", I.rim((.6, .5, .75, .5)[(3, 7, 10, 15).index(x)] * h.v(), idx=b + x), t + h.ms(1.5), pan=-.35)
            if x % 4 == 0:
                s.add("clock", P.tick(.9 if x % 8 == 0 else .7, idx=b + x, hi=x % 8 == 0), t, pan=.45 if x % 8 == 0 else -.45)
            if x in (6, 11, 14) or (big and x == 3):
                s.add("conga", GW.perc("tumba" if x in (6, 14) else "conga", (.75 if x != 14 else .6) * h.v(), idx=b * 5 + x, length=.3), t + .004 + h.ms(1.5), pan=-.3 if x != 11 else .3)
        # ------------------------------------------------------------ rolling bass: a gallop with a tail that climbs
        r = ROOT[c]
        up = 12 if r < 38 else (0 if r > 40 else 12)
        lo = r - 12 if r > 40 else r
        roll = [(1, 0, .72), (2, 0, 1), (3, 0, .82), (6, 0, 1), (7, 12, .86), (9, 0, .74), (10, 0, 1), (11, 7, .84), (13, 0, .74), (14, 12, 1), (15, 10, .86)]
        for x, iv, v in roll:
            if rew(b, x) or (b == 7 and x >= 12):
                continue
            m = lo + iv
            if m < 33:
                m += 12
            if b < 2 and x in (1, 9, 13):
                continue
            t, d = s.t(b, x) + h.ms(.7), s.dur(b, x, .78)
            s.add("bass", GW.deep_roll(m, d, v * h.v(.97, 1.02), cut=1.35, glide_from=m - 2 if x == 14 else None), t)
            s.note("bass", t, m, d, v)
        # ------------------------------------------------------------ the music box
        for k, (x, ln, m) in enumerate(HOOK[c]):
            t, d, v = s.t(b, x) + h.ms(1.2), s.dur(b, x, ln), (1.0, .88, 1.0, .92, .84, .9)[k] * h.v(.97, 1.03)
            s.add("lead", P.mbox(m, d, v, seed=b * 16 + k), t, pan=-.08)
            s.note("lead", t, m, d, v)
            if big:                                             # the lead gets a body: marimba in unison, an octave down
                s.add("marimba", Z.marimba(m - 12, d, v, seed=b * 16 + k, bright=.5), t, pan=.12)
        for x in range(16):                                     # the comb's empty teeth: a soft pedal between the melody notes
            if x in [q[0] for q in HOOK[c]] or rew(b, x) or x % 3 == 1 or fin(x):
                continue
            s.add("pedal", P.mbox(PEDAL[c] - (12 if x % 2 else 0), .2, .6 * h.v(), seed=700 + b * 16 + x), s.t(b, x) + h.ms(1.5), pan=.4 if x % 2 else -.4)
        if full:
            for x in (2, 7, 10) if not rew(b, 10) else (2, 7):
                s.add("stab", I.stab(CH[c], .09, (.8, .9, .7)[(2, 7, 10).index(x)] * h.v(), bright=.5), s.t(b, x))
        # ------------------------------------------------------------ real breathing, backwards into beats 1 and 3
        for x, nm, p, L in ((8, "fout2", (-.9, .3), .42), (16, "flong1", (.9, -.3), .5)):
            if b == 7 and x == 16:
                L = .3
            y = P.travel(P.breath(nm, .9 if x == 16 else .6, L, rev=True, pitch=-1), *(p if b % 2 == 0 else (-p[0], -p[1])))
            s.add("rbreath", y, s.t(b, x) - L)
        # ------------------------------------------------------------ whispers wander across the head
        if b in (1, 3, 5, 7) or b == 6:
            take = {1: "F_dont_move", 3: "F_its_here", 5: "F_dont_move", 6: "F_behind_you", 7: "F_its_here"}[b]
            x = {1: 10, 3: 12, 5: 10, 6: 6, 7: 12}[b]
            y, on = P.whisper_slot(take, idx=b, vel=.95, gap=s.dur(b, x, 2))
            s.add("vox_whisper", P.travel(y, -.95 if b % 4 == 1 else .95, .5 if b % 4 == 1 else -.5), s.t(b, x) + .012 - on)
            s.cue(s.t(b, x), "WHISPER", take[2:].replace("_", " "), 2)
    # ---------------------------------------------------------------- the answer
    ph = {}
    prev = None
    for b, x, ln, m in ANS:
        ph.setdefault(b, []).append(dict(s=x, l=ln, m=m + 12, v=.9, scoop=.4 if ln >= 3 else .1, vib=18 if ln >= 4 else 0, tongue=x in (0, 4, 10)))
        t, d = s.t(b, x), s.dur(b, x, ln)
        s.add("vox_ooh", P.ooh(m, d * .95, .9 if ln > 1 else .75, glide_from=prev), t, pan=.3)
        s.note("answer", t, m + 12, d, .9)
        prev = m
    for b, q in ph.items():
        for t, y in Z.flute_phrase(q, lambda st, b=b: s.t(b, st), vel=.9, seed=b + 3):
            s.add("flute", y, t, pan=-.25)
    # ---------------------------------------------------------------- bar 4 beat 4: the tape runs back to the start
    a, z = int(s.t(0, 0) * 48000), int(s.t(0, 10) * 48000)
    n = int((s.t(4, 0) - s.t(3, 12)) * 48000)
    src = (s.tracks["lead"][a:z] + .5 * s.tracks["pedal"][a:z])[::-1]
    pos = np.linspace(0, len(src) - 1, n)                       # ten steps rewound in four: 2.5x speed
    y = np.stack([np.interp(pos, np.arange(len(src)), src[:, c]) for c in (0, 1)], 1)
    from dsp import butter
    y = butter(y, "low", 5200)
    f = np.minimum(np.arange(n) / 600, 1) * np.minimum((n - np.arange(n)) / 300, 1)
    s.add("rewind", y * f[:, None], s.t(3, 12))
    s.cue(s.t(3, 12), "REWIND", "the hook is dragged back to its first note", 3)
    for x in (12, 14, 15):
        s.add("clock", P.tick(1.0, idx=x, hi=x != 14), s.t(3, x))
    s.stop_marks = [(s.t(3, 12), s.t(4, 0))]
    for b in (0, 4):
        s.add("crash", I.crash(.7, b, length=1.0), s.t(b, 0))
        s.add("boom", I.sub_boom(.8, decay=.22, length=.6), s.t(b, 0))
    s.cue(s.t(4, 0), "DROP", "the loop restarts, bigger", 3)
    for x, m in ((12, 41), (13, 41), (14, 36), (15, 33)):
        s.add("bass", GW.deep_roll(m, .09, 1.0, cut=1.35), s.t(7, x)); s.note("bass", s.t(7, x), m, .09, 1.0)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.34, **KICK), tf); s.kicks.append(tf)
    s.add("bass", GW.deep_roll(34, .32, 1.0, cut=1.3), tf); s.note("bass", tf, 34, .32, 1.0)
    for j, m in enumerate((82, 85, 89)):
        s.add("lead", P.mbox(m, .4, .9, seed=990 + j), tf + .01 * j)
    A.claps(s, tf, .9, 97)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "lead": 14, "rbreath": 13, "vox_whisper": 13})
    return s


MIX = {
    "kick": dict(g=0.0, hp=34, eq=((56, 1.0, 1.0), (360, 1.2, -2.5))),
    "bass": dict(g=-.5, sc=5.5, rel=.075, eq=((800, 1.0, 2.0), (240, 1.0, -1.5)), lp=5500),
    "lead": dict(g=2.5, plate=-15, room=-17, dly=-22, hp=350, lp=6500, ld=1.5, degrit=5, eq=((3900, .7, -7.0), (1100, .8, 1.5))),
    "pedal": dict(g=-10.5, plate=-13, hp=400, lp=4500),
    "marimba": dict(g=-3.5, room=-15, hp=200),
    "flute": dict(g=-5.0, plate=-13, dly=-20, hp=300, eq=((3200, 1.0, 1.0),)),
    "vox_ooh": dict(g=-4.0, plate=-12, dly=-20, hp=220, eq=((1200, .8, 4.0), (2800, .9, 3.0), (300, 1.0, -3.0))),
    "vox_whisper": dict(g=-4.0, plate=-17, dly=-24, hp=250, eq=((3400, .9, .5),)),
    "rbreath": dict(g=-6.0, plate=-20, hp=400, eq=((4600, .8, -3.5),)),
    "rewind": dict(g=-3.0, plate=-16, hp=350),
    "stab": dict(g=-9.5, plate=-15, hp=250, chorus=.4, sc=3.0, rel=.1),
    "clap": dict(g=-3.5, room=-15, plate=-17, hp=220),
    "hat": dict(g=-12.0, hp=6500, lp=12500),
    "ohat": dict(g=-12.5, hp=5500, lp=12000),
    "rim": dict(g=-10.0, room=-14, hp=500),
    "clock": dict(g=-10.5, room=-16, hp=900, lp=9000),
    "conga": dict(g=-8.5, room=-16, hp=90),
    "crash": dict(g=-15.0, hall=-18, lp=10000),
    "boom": dict(g=-7.0),
}
DELAY = .75 * 60 / BPM
