"""V1 FELINE GROOVE. 134 BPM, C# minor (blues b5, harmonic B#), 16th swing 0.55.

The hook slinks down in three dotted steps, crouches, pounces, and never finishes its own sentence: the cat sings the last note.
   step  0       3      6     | 8    9    10     | 12
         G#5     G5     F#5   | C#5  C#5  B5~~   | E5 (a real cat, in tune: E5 is where this cat really meows)
         slink .............. | crouch    POUNCE | answer
The slink and the cat stay put over C#m and A; over F#m the whole animal climbs, over G#7 it tightens.
From bar 5 the cat has learned the crouch, in bar 6 the slink as well. Under it a purr runs at exactly three pulses per 16th
note (26.8 per second, the rate of a real cat).
FORM  1-2 full beat, hook, cat | 3-4 claps, chords, congas; turn | 5-7 harmony, arpeggio | 8 stop, the cat alone | final hit
"""
import numpy as np
import be_kit as B
import instruments as I
import kz2_inst as Z
from dsp import SR
from kz_song import Song
from parts import Human

BPM, SW = 134, .55
PLAN = ["C#m", "A", "F#m", "G#7", "C#m", "A", "F#m", "G#7"]
STEP = ((0, 2.5), (3, 2.5), (6, 1.5), (8, .8), (9, .8), (10, 1.9))
HOOK = {"C#m": (80, 79, 78, 73, 73, 83), "A": (80, 79, 78, 73, 73, 83), "F#m": (85, 84, 83, 73, 73, 85), "G#7": (81, 80, 78, 72, 72, 81)}
VEL = (.94, .86, .88, .90, .92, 1.0)
UNDER = {"C#m": (76, 76, 73, 68, 68, 80), "A": (76, 76, 73, 69, 69, 76), "F#m": (81, 81, 78, 69, 69, 81), "G#7": (78, 75, 72, 66, 66, 78)}
ROOT = {"C#m": 37, "A": 33, "F#m": 30, "G#7": 32}
CHORD = {"C#m": (59, 64, 68), "A": (61, 64, 69), "F#m": (57, 66, 69), "G#7": (60, 66, 69)}
ARP = {"C#m": (83, 85, 88), "A": (81, 85, 88), "F#m": (78, 81, 90)}
#         clip, note, scoop, fall, length in steps
CAT = [("five_3", 76, .8, 1.0, 2.7), ("tuba_b", 76, 0, 1.5, 3.2), ("five_2", 78, 1.0, .8, 2.7), ("phil", 75, 0, 3.0, 3.6),
       ("five_3", 76, .8, 1.0, 2.7), ("tuba_b", 76, 0, 1.5, 3.2), ("five_2", 78, 1.0, .8, 2.9), None]
LEARNED = ((), (), (), (), (3, 4), (1, 2, 3, 4), (3, 4), ())              # which notes of the hook the cat has taken over, per bar
KICK = dict(tune=51.9, start=235.0, p_tau=.024, hold=.05, decay=.16, click=.20, knock=.22, knock_hz=1500.0, drive=2.1, length=.44)


def build():
    s = Song("BORROWED_EYES_V1_FELINE_GROOVE", "FELINE GROOVE", BPM, 15.0, swing=SW, key="C# minor")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"G#7": "G#7b9", "F#m": "F#m(add#11)"}.get(c, c))
    s.chord(8, 0, "C#m")
    for b, n, d in ((0, "hook", "full beat, hook, cat answers"), (2, "lift", "claps, chords, congas"), (4, "peak", "harmony, arpeggio, open hats"),
                    (7, "stop", "unison stop, the cat alone, purr"), (8, "final_hit", "C# minor")):
        s.section(b, n, d)
    h = Human(11)
    out = lambda b, x: (b == 7 and x > 8) or (b == 3 and x >= 12)          # where the band stops
    for b, c in enumerate(PLAN):
        lift, peak = b >= 2, b >= 4
        # ------------------------------------------------ drums
        for x in (0, 4, 8, 12):
            if not out(b, x):
                t = s.t(b, x)
                s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .96, idx=b * 4 + x, frame=.30, **KICK), t)
                s.kicks.append(t)
        for x in (4, 12):
            if not out(b, x):
                t, v = s.t(b, x) + h.ms(.8), (1.0 if lift else .8) * h.v(.95, 1.02)
                s.add("clap", I.clap(v, idx=b * 10 + x, synth=.45, real=.95, tail=.10, tone=1300), t)
                s.add("clap", B.drum("clap_solo", .6 * v, b * 5 + x + 1, pitch=-.8), t + .007, pan=-.4)
                s.add("clap", B.drum("clap_solo", .55 * v, b * 5 + x + 2, pitch=.7), t + .012, pan=.4)
        for x in range(16):
            if out(b, x):
                continue
            s.add("shaker", I.shaker((.50, .26, .72, .44)[x % 4] * h.v(.88, 1.08), idx=b * 16 + x), s.t(b, x) + h.ms(1.6), pan=-.35)
            if x % 4 == 2:
                s.add("ohat", B.drum("ohat", (.8 if lift else .55) * h.v(), idx=b * 4 + x // 4, length=.17, decay=.06, hp=5000), s.t(b, x), pan=.12)
            if x % 2 == 1 and lift:
                s.add("hat", I.hat((.5 if x % 4 == 3 else .3) * h.v(.85, 1.1), idx=b * 16 + x, length=.045), s.t(b, x) + h.ms(1.2), pan=.28)
        cg = [(1, "conga_m", .30), (3, "conga", .78), (5, "conga_m", .28), (6, "tumba", .72), (9, "conga_m", .32), (11, "conga", .72),
              (13, "quinto", .42), (14, "tumba", .62), (15, "conga_m", .40)]
        for x, nm, v in cg if lift else [g for g in cg if g[2] > .5]:
            if not out(b, x):
                s.add("conga", B.drum(nm, v * h.v(.88, 1.06), idx=b * 7 + x, length=.32), s.t(b, x) + .004 + h.ms(1.8), pan={"tumba": -.45, "quinto": .3}.get(nm, -.25))
        for x, nm, v, p in ((2, "log_hi", .55, 0), (5, "log_hi", .40, 2), (10, "log_hi", .6, 0), (13, "log_lo", .6, 0)):
            if not out(b, x):
                s.add("log", B.drum(nm, v * h.v(), idx=b + x, pitch=p, length=.26, decay=.09), s.t(b, x) + h.ms(1.8), pan=.42)
        if b % 2 == 1 and not out(b, 15):
            s.add("bell", B.finger(.6, idx=b, pitch=-2), s.t(b, 15), pan=.55)
        # ------------------------------------------------ bass: pairs of paws between the kicks
        r = ROOT[c]
        up = 12
        for x, ln, iv, v, pop in ((2, .92, 0, .95, 0), (3, .62, up, .74, 1), (6, 1.25, 0, .98, 0), (7.5, .4, 7, .5, 0), (10, .92, 0, .95, 0), (11, .62, up, .74, 1),
                                  (13, .7, 7, .72, 0), (14, .9, up, .86, 1), (15, .8, 10 if c != "G#7" else 5, .8, 0)):
            if out(b, x) or (b == 7 and x >= 7):
                continue
            t, d = s.t(b, x) + h.ms(.7), s.dur(b, x, ln)
            sub, mid = B.bass_paw(r + iv, d, v, glide=r + iv - 2 if x in (6,) else None, pop=bool(pop))
            s.add("sub", sub, t)
            s.add("bass", mid, t)
            s.note("bass", t, r + iv, d, v)
        # ------------------------------------------------ the hook
        for k, ((x, ln), m) in enumerate(zip(STEP, HOOK[c])):
            if b == 7 and k > 3:
                continue
            t, d, v = s.t(b, x) + h.ms(.9), s.dur(b, x, ln), VEL[k] * h.v(.97, 1.03)
            q = .5 if k in LEARNED[b] else 1.0                             # the instrument steps back where the cat sings
            mew = .85 if k == 5 else 0
            s.add("claw", B.claw(m, d, v * q, mew=mew, scoop=1.4 if k == 5 else 0, seed=k), t)
            s.add("zither", B.zither(m, d, v * q, bend=-1.4 if k == 5 else -.25, seed=k), t, pan=-.16)
            s.add("pizz", B.pizz(m, d, v * q, idx=b * 6 + k), t, pan=.18)
            s.note("hook", t, m, d, v)
            if peak:
                u = UNDER[c][k]
                s.add("claw2", B.claw(u, d, v * .9, mew=.5 if k == 5 else 0, seed=k + 9, bright=.8), t + .004, pan=.35)
                s.add("zither2", B.zither(m + 12 if m < 80 else m, d * .8, v * .7, seed=k), t + .006, pan=-.4)
                s.note("harmony", t, u, d, v * .8)
            if k in LEARNED[b]:
                nm, st = {1: ("tuba_b", .10), 2: ("five_1", .16), 3: ("five_4", .14), 4: ("tuba_b", .16)}[k]
                if b == 6:
                    nm, st = {3: ("phil", .12), 4: ("five_3", .16)}[k]
                y, ld = B.sing(nm, m, s.dur(b, x, ln) * (.92 if ln < 1 else .8), .95, keep=.12, start=st, scoop=.5, scoop_t=.03, att=.003, rel=.03)
                s.add("cat", y, s.t(b, x) - min(ld, .012), pan=(-.12, .12)[k % 2])
                s.note("cat", s.t(b, x), m, d, .95)
        # ------------------------------------------------ chords, pad, arpeggio
        ch = CHORD[c]
        if lift:
            for x, ln, v in ((2, .9, .9), (6, .9, .75), (9, .6, .6), (10, .9, .9), (14, .9, .75)):
                if not out(b, x) and not (b == 7 and x >= 7):
                    s.add("stab", B.stab(ch, s.dur(b, x, ln), v * h.v(), bright=.75 if not peak else 1.0), s.t(b, x))
            s.note("chords", s.t(b, 0), ch[0], s.bar, .5)
        if not (b == 7):
            s.add("gaze", B.gaze(tuple(m - 0 for m in ch), s.bar * (.72 if b == 3 else .98), 1.0, cutoff=700 if not peak else 1000, att=.05, rel=.12), s.t(b, 0))
        if peak and b < 7:
            a = ARP[c]
            for k, x in enumerate((4, 5, 7, 11, 13, 14, 15)):              # only in the holes of the hook
                s.add("arp", I.pluck_arp(a[(k * 2 + b) % 3], .06, (.7, .9, .6, 1.0, .7, .9, .8)[k] * h.v(.92, 1.05)), s.t(b, x), pan=.55 if k % 2 else -.55)
        # ------------------------------------------------ the cat finishes the sentence
        if CAT[b]:
            nm, m, sc, fl, ln = CAT[b]
            d = s.dur(b, 12, ln)
            y, ld = B.sing(nm, m, d, 1.0, keep=.22, start=.13 if nm == "tuba_b" else 0.0, scoop=sc, fall=fl, fall_t=.14, rel=.05)
            t = s.t(b, 12)
            s.add("cat", y, t - ld)
            s.add("catsyn", B.claw(m, d * .8, .8, mew=1.0, scoop=.8, seed=40 + b), t)
            s.note("cat", t, m, d, 1.0)
            s.cue(t, "CAT", f"cat answers on {m}", 2)
    # ---------------------------------------------------- the purr: on the grid, breathing with the bars
    end = s.t(8, 0)

    def gate(t):
        u = (t / s.beat) % 1.0
        w = .25 + .75 * np.clip((u - .12) / .45, 0, 1) ** 1.2                # opens between the kicks
        return w * (1.0 if t % s.bar > 3 * s.beat or t > s.t(7, 9) else .42)

    s.add("purr", B.purr(0, end, s.beat, root=49, gate=gate, breath=4), 0.0)
    s.add("purr", B.purr(end, end + .55, s.beat, root=49, vel=.8, gate=lambda t: np.clip(1 - (t - end) / .5, 0, 1), breath=4, seed=3), end)
    # ---------------------------------------------------- turn (bar 4 beat 4) and the stop (bar 8)
    for x, nm, v, p in ((12, "bongo_l", .8, 0), (13, "bongo_h", .55, 0), (14, "bongo_h", .85, 0), (14.5, "bongo_l", .6, 0), (15, "tumba", .95, 0), (15.5, "conga", .7, 0)):
        s.add("conga", B.drum(nm, v, idx=int(x * 2), pitch=p, length=.3), s.t(3, x), pan=-.2 + .1 * (x - 12))
    z = B.suck(B.zither(85, 1.0, 1.0), s.dur(3, 12, 4))
    s.add("fx", z * .8, s.t(4, 0) - len(z) / SR)
    s.add("crash", I.crash(.8, 0, length=1.2), s.t(4, 0))
    s.add("crash", I.crash(.6, 1, length=.9), s.t(2, 0))
    s.add("boom", I.sub_boom(.8, f0=90, f1=69.3, decay=.16, length=.5), s.t(4, 0))
    s.cue(s.t(4, 0), "PEAK", "harmony and arpeggio enter", 3)
    t8 = s.t(7, 8)
    sub, mid = B.bass_paw(32, .20, 1.0)
    s.add("sub", sub, t8); s.add("bass", mid, t8)
    s.note("bass", t8, 32, .2, 1.0)
    s.add("stab", B.stab((60, 66, 69, 72), .16, 1.0), t8)
    s.cue(t8, "STOP", "the band stops, the cat answers alone", 3)
    y, ld = B.sing("tuba_b", 75, .54, 1.0, keep=.35, start=.13, rel=.03, glide=[(0, 75), (.20, 75), (.30, 76), (.40, 75), (.50, 72.5)])
    s.add("cat", y * 1.1, s.t(7, 11) - ld)
    s.note("cat", s.t(7, 11), 75, .54, 1.0)
    # ---------------------------------------------------- final hit
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.32, **KICK), end)
    s.kicks.append(end)
    sub, mid = B.bass_paw(37, .42, 1.0)
    s.add("sub", sub, end); s.add("bass", mid, end)
    s.note("bass", end, 37, .42, 1.0)
    for k, m in enumerate((73, 76, 80)):
        s.add("claw", B.claw(m, .30, .8, seed=k), end + .004 * k)
        s.add("zither", B.zither(m, .5, .85, seed=k), end + .008 * k, pan=-.16)
        s.note("hook", end, m, .3, .9)
    s.add("stab", B.stab((61, 64, 68), .22, 1.0), end)
    s.add("clap", I.clap(1.0, idx=99, synth=.45, real=.95, tail=.10), end)
    s.add("crash", I.crash(.6, 0, length=.6), end)
    B.level(s, crest={"kick": 15, "clap": 15, "sub": 9, "bass": 12, "cat": 11, "conga": 17})
    return s


MIX = {
    "kick": dict(g=2.2, hp=30, eq=((58, 1.0, 1.0), (330, 1.1, -3.0), (3800, 1.0, 1.5))),
    "sub": dict(g=1.8, sc=7.0, rel=.06, hp=30, lp=170),
    "bass": dict(g=-1.8, sc=3.0, rel=.07, hp=90, eq=((850, 1.0, 2.0), (260, 1.0, -2.0)), chorus=.12),
    "claw": dict(g=-2.5, plate=-17, dly=-24, hp=230, lp=7500, chorus=.12, eq=((2700, .9, .5), (420, 1.0, -1.5))),
    "zither": dict(g=-7.0, plate=-16, room=-18, hp=260, lp=9500),
    "pizz": dict(g=-7.0, room=-14, hp=240),
    "claw2": dict(g=-9.0, plate=-16, hp=260, lp=7500, chorus=.35),
    "zither2": dict(g=-12.0, plate=-14, dly=-18, hp=600, lp=9000),
    "cat": dict(g=-3.4, plate=-13, dly=-19, hp=380, lp=7500, degrit=-7.0, eq=((1500, 1.0, -1.0), (3400, .9, -2.5)), tape=1.6),
    "catsyn": dict(g=-10.0, plate=-13, hp=300, lp=6000, chorus=.4),
    "purr": dict(g=-10.0, hp=110, lp=5200, sc=5.0, rel=.10, eq=((400, .8, 2.0),)),
    "stab": dict(g=-8.5, plate=-17, hp=220, lp=6500, sc=4.0, rel=.10),
    "gaze": dict(g=-14.0, hp=200, lp=3000, sc=9.0, rel=.20),
    "arp": dict(g=-16.0, dly=-14, plate=-16, hp=700, lp=8500, sc=5.0, rel=.12),
    "clap": dict(g=-5.5, room=-15, plate=-17, hp=230),
    "shaker": dict(g=-13.0, hp=3000, lp=11500),
    "hat": dict(g=-16.0, hp=6500, lp=12000),
    "ohat": dict(g=-13.5, hp=5000, lp=12000),
    "conga": dict(g=-7.5, room=-16, hp=95),
    "log": dict(g=-9.5, room=-15, hp=130),
    "bell": dict(g=-17.0, plate=-12, hp=1500, lp=9500),
    "crash": dict(g=-15.0, hall=-18, lp=10500),
    "boom": dict(g=-8.0),
    "fx": dict(g=-13.0, plate=-14, hp=300),
}
DELAY = .75 * 60 / BPM
