"""V2 THE SHADOW. 136 BPM, A minor with its tritone (Eb), 16th swing 0.53.

Hook (one bar): it tiptoes, then jumps to the wrong place, and the door answers.
   step   0  1  2     4     6     8  9  10    | 12 13 14
   Am     A  A  Eb~   D     A     C  B  G#    | knock knock KNOCK       tritone leap
   Bb     Bb Bb F~    E     Bb    D  C  B     | knock knock KNOCK       the same joke a semitone up: a fifth, then the tritone
FORM  1-2 hook with everything | 3 + snare, saw bass | 4 beat 4 only knuckles | 5 PEAK, octave up, rolling bass | 8 unison run | hit
"""
import numpy as np
import av_kit as A
import gw_inst as GW
import instruments as I
import kz_inst as K
import kz2_inst as Z
import ss_inst as SS
import sp_kit as P
from parts import Human
from kz_song import Song

BPM, SW = 136, 0.53
PLAN = ["Am", "Bb", "Am", "E7", "Am", "Bb", "Am2", "Run"]
ST = ((0, 1), (1, 1), (2, 2), (4, 2), (6, 2), (8, 1), (9, 1), (10, 2))
CELL = {"Am": (69, 69, 75, 74, 69, 72, 71, 68), "Bb": (70, 70, 77, 76, 70, 74, 72, 71), "E7": (71, 71, 80, 77, 74, 72, 71, 68),
        "Am2": (72, 72, 78, 77, 72, 76, 75, 74), "Run": (69, 69, 75, 74, 69)}
VEL = (.92, .78, 1.0, .9, .88, .84, .78, .97)
ROOT = {"Am": (33, 33), "Bb": (34, 40), "E7": (40, 40), "Am2": (33, 38), "Run": (33, 40)}
KICK = dict(tune=52.0, start=235.0, p_tau=.021, hold=.05, decay=.20, click=.26, knock=.26, knock_hz=1500.0, drive=2.2, length=.48)
HOOK_LAYER = "lead"


def build():
    s = Song("SLEEP_PARALYSIS_V2_THE_SHADOW", "THE SHADOW", BPM, 15.0, swing=SW, key="A minor (tritone Eb)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"Am2": "Am", "Run": "Am"}.get(c, c))
        if c in ("Bb", "Run"):
            s.chord(b, 8, "E7")
    s.chord(8, 0, "Am")
    for b, n, d in ((0, "hook", "full groove, hook and knocks from sample 0"), (2, "push", "snare and the shadow's voice"),
                    (4, "peak", "octave lead, rolling bass, open hats"), (7, "run", "unison run"), (8, "final_hit", "A minor")):
        s.section(b, n, d)
    h = Human(66)
    brk = lambda b, x: b == 3 and x >= 12
    for b, c in enumerate(PLAN):
        push, peak = b >= 2, b >= 4
        end = lambda x: b == 7 and x >= 15
        for x in (0, 4, 8, 12):
            if brk(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .97, idx=b * 4 + x, frame=.3, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if brk(b, x):
                continue
            A.claps(s, s.t(b, x), .97 * h.v(.96, 1.02), b * 8 + x, wide=.35)
            if push:
                s.add("snare", I.snare_layer(.9 * h.v(), idx=b + x, length=.18), s.t(b, x))
        for x in range(16):
            if brk(b, x) or end(x):
                continue
            t = s.t(b, x)
            s.add("hat", I.hat((.42, .24, .9, .4)[x % 4] * h.v(.92, 1.05), idx=b * 16 + x, length=.045), t + h.ms(.8), pan=.16)
            if peak and x % 4 == 2:
                s.add("ohat", I.ohat(.8 * h.v(), idx=b + x, length=.13), t, pan=-.12)
            if push:
                s.add("shaker", I.shaker((.36, .46, .36, .7)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.2), pan=-.4)
            # wooden machine: slit drums, woodblock joints, cajon ghosts
            if x in (3, 7, 11):
                s.add("log", GW.perc("log_hi" if x != 7 else "log_lo", (.8, .95, .7)[(3, 7, 11).index(x)] * h.v(), idx=b + x, length=.25, decay=.08), t + h.ms(1.2), pan=(.4, -.4, .4)[(3, 7, 11).index(x)])
            if x in (5, 15) or (push and x == 9):
                s.add("wood", A.woodblock(.85 * h.v(), idx=2, pitch={5: 3, 15: -2, 9: 0}[x]), t, pan=-.45 if x == 5 else .45)
            if push and x in (6, 10, 14):
                s.add("frame", GW.perc("frame_lo", (.7, .85, .6)[(6, 10, 14).index(x)] * h.v(), idx=b + x, length=.3, decay=.1), t + h.ms(1.2), pan=-.15)
        # ------------------------------------------------------------ bass: off the kick, with an octave kick-back
        r1, r2 = ROOT[c]
        if peak:
            line = [(1, .7, 0, .72, 0), (2, .9, 0, 1, 1), (3, .7, 12, .84, 0), (5, .7, 0, .72, 0), (6, .9, 0, 1, 0), (7, .7, 12, .84, 0),
                    (9, .7, 0, .72, 0), (10, .9, 0, 1, 1), (11, .7, 12, .84, 0), (13, .7, 0, .74, 0), (14, .9, 0, 1, 0), (15, .7, 12, .86, 0)]
        else:
            line = [(2, 1.1, 0, 1, 1), (3, .8, 12, .84, 0), (6, 1.1, 0, .97, 0), (7, .7, 0, .7, 0), (10, 1.1, 0, 1, 1), (11, .8, 12, .84, 0), (14, 1.0, 0, .95, 0), (15, .7, 12, .8, 0)]
        for x, ln, iv, v, bo in line:
            if brk(b, x) or (b == 7 and x >= 8):
                continue
            m = (r1 if x < 8 else r2) + iv
            t, d = s.t(b, x) + h.ms(.7), s.dur(b, x, ln) * .88
            s.add("bass", GW.stomp(m, d, v, boing=5.0 if bo else 0, bright=.6, glide_from=m - 1 if x == 6 else None), t)
            s.note("bass", t, m, d, v)
        # ------------------------------------------------------------ the hook
        for k, ((x, ln), m) in enumerate(zip(ST, CELL[c])):
            t, d, v = s.t(b, x) + h.ms(.9), s.dur(b, x, ln), VEL[k] * h.v(.96, 1.03)
            up = 12 if peak else 0
            s.add("lead", Z.balafon(m + up, d, v, seed=b * 16 + k), t, pan=-.1)
            s.note("lead", t, m + up, d, v)
            s.add("clar", K.clarinet_s(m, d * (.9 if ln == 2 else .8), v, idx=b * 8 + k), t, pan=.18)
            s.add("bsn", A.bsn(m - 12 if m - 12 >= 55 else m, d * .6, v, idx=b * 8 + k), t, pan=-.28)
            if push:                                            # the leap slides up like a head tilting too far
                s.add("saw", SS.moog_lead(m, d * .85, v, glide=CELL[c][1] if k == 2 else None, glide_t=.05, bright=.9, res=.4, seed=k), t, pan=.05)
            if peak:
                s.add("pizz", A.pizz(m, d, v, idx=k), t, pan=.35)
        # ------------------------------------------------------------ the door answers
        if b < 7:
            for x, v, tn in ((12, .8, 0), (13, .72, 0), (14, 1.0, -2 if b % 2 else 1)):
                s.add("knock", P.knock(v * h.v(.97, 1.02), idx=b * 3 + x, tune=tn), s.t(b, x), pan=(-.35, .35)[b % 2])
                s.cue(s.t(b, x), "KNOCK", "door", 2 if x == 14 else 1)
        # ------------------------------------------------------------ the shadow's voice: a real laugh, slowed to A2
        if push and b < 7:
            root = {"Am": 45, "Bb": 46, "E7": 40, "Am2": 45}[c]
            seq = ((7, 1, .8, root), (15, 3, 1.0, root)) if b % 2 == 0 else ((5, 4, .7, root), (7, 1, .85, root), (15, 3, 1.0, root - 2 if root > 42 else root))
            for x, k, v, m in seq:
                if not brk(b, x):
                    s.add("vox_ha", P.near(P.ha(k, m, v), (-.3, .3)[x > 8]), s.t(b, x) - .008)
                    s.cue(s.t(b, x), "SHADOW", "huh", 2)
        if b in (1, 3, 5):                                      # one short real inhale behind you
            s.add("breath", P.near(P.breath("min1" if b != 5 else "min2", .9, .22), (-.95, .95)[b == 3]), s.t(b, 11))
    # bar 4 beat 4: nothing but knuckles (louder), and a breath
    for x, v in ((12, 1), (13, .85), (14, 1), (15, .9)):
        s.add("knock", P.knock(v, idx=x, tune=-3), s.t(3, x), pan=0)
    s.add("vox_ha", P.ha(2, 40, 1.0, length=.24), s.t(3, 15) - .008)
    # bar 8: everybody runs down the same crooked stairs
    for k, (x, m) in enumerate(((8, 76), (9, 75), (10, 74), (11, 70), (12, 69), (13, 68), (14, 65))):
        t = s.t(7, x)
        v = .74 + .1 * (k % 2 == 0)
        s.add("lead", Z.balafon(m + 12, .12, v, seed=500 + k), t, pan=-.1); s.note("lead", t, m + 12, .1, v)
        s.add("clar", K.clarinet_s(m, .09, v, idx=k), t, pan=.18)
        s.add("saw", SS.moog_lead(m, .09, v, bright=.9, res=.4), t, pan=.05)
        s.add("pizz", A.pizz(m, .1, v, idx=k), t, pan=.35)
        bm = m - 36 if m - 36 >= 33 else m - 24
        s.add("bass", GW.stomp(bm, .09, 1.0, bright=.7), t); s.note("bass", t, bm, .09, 1.0)
    for x, v in ((12, .6), (13, .75), (14, .95)):
        s.add("snare", I.snare_layer(v, idx=x, length=.1), s.t(7, x))
    s.add("knock", P.knock(1.0, idx=1, tune=-3), s.t(7, 15), pan=0)
    for b in (0, 4):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0))
        s.add("boom", I.sub_boom(.8, decay=.2, length=.55), s.t(b, 0))
    s.stop_marks = [(s.t(3, 12), s.t(4, 0))]
    s.cue(s.t(4, 0), "DROP", "peak: octave lead, rolling bass", 3)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.34, **KICK), tf); s.kicks.append(tf)
    s.add("bass", GW.stomp(33, .42, 1.0, boing=6, bright=.7), tf); s.note("bass", tf, 33, .42, 1.0)
    for m in (69, 75, 81):
        s.add("lead", Z.balafon(m, .4, .95, seed=m), tf, pan=-.1)
    s.add("saw", SS.moog_lead(69, .3, 1.0, res=.4), tf)
    A.claps(s, tf, 1.0, 97)
    s.add("vox_ha", P.ha(2, 33, 1.0, length=.34), tf - .008)
    s.add("crash", I.crash(.7, 1, length=.7), tf)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "snare": 14, "wood": 14, "knock": 16, "log": 15, "frame": 15, "breath": 13})
    return s


MIX = {
    "kick": dict(g=1.6, hp=34, eq=((58, 1.0, 1.0), (360, 1.2, -2.5))),
    "bass": dict(g=-1.8, sc=8.0, rel=.085, eq=((800, 1.0, 1.0), (240, 1.0, -2.0)), lp=5000),
    "lead": dict(g=-1.0, room=-15, plate=-19, hp=250, lp=9000, degrit=6),
    "clar": dict(g=-4.5, plate=-17, hp=220, lp=5500),
    "bsn": dict(g=-6.0, room=-14, hp=130),
    "saw": dict(g=-3.0, plate=-18, dly=-24, hp=200, lp=6500, chorus=.2),
    "pizz": dict(g=-8.0, room=-14, hp=250),
    "knock": dict(g=-2.0, room=-13, plate=-22, hp=80),
    "log": dict(g=-6.0, room=-15, hp=110),
    "wood": dict(g=-8.0, room=-14, hp=350, lp=6000),
    "frame": dict(g=-8.5, room=-17, hp=75),
    "clap": dict(g=-3.0, room=-16, plate=-19, hp=220, lp=9000),
    "snare": dict(g=-6.5, room=-15, hp=180, lp=8000),
    "hat": dict(g=-11.0, hp=6500, lp=12500),
    "ohat": dict(g=-11.5, hp=5500, lp=12000),
    "shaker": dict(g=-14.5, hp=3500, lp=11500),
    "vox_ha": dict(g=-2.5, plate=-17, dly=-26, hp=75, eq=((900, .9, 2.0), (240, 1.0, -1.0))),
    "breath": dict(g=-7.0, plate=-20, hp=400),
    "crash": dict(g=-14.5, hall=-19, lp=10000),
    "boom": dict(g=-7.0),
}
DELAY = .75 * 60 / BPM
