"""V1 WAKE UP. 134 BPM, G minor (harmonic F#, Phrygian-leaning Eb), 16th swing 0.55.

Hook (one bar; the last beat is left empty and the whisper fills it):
   step   0        3   4     6     8  9   10     | 12    14
   Gm     D5~~     Eb  D     G5    F# G   Bb5    | wake  UP
   D7     D5~~     Eb  D     C6    Bb A   F#5    | wake  UP      same steps, but it climbs further and falls wrong
FORM  1 hook + kick, beat 4 stops for "wake up" | 2 THE DROP (1.791 s) | 5 lift: octave, counter-voice | 8 stutter | hit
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

BPM, SW = 134, 0.55
PLAN = ["Gm", "D7", "Gm", "D7", "Cm", "D7x", "Gm", "End"]
ST = ((0, 3), (3, 1), (4, 2), (6, 2), (8, 1), (9, 1), (10, 2))
CELL = {"Gm": (74, 75, 74, 79, 78, 79, 82), "D7": (74, 75, 74, 84, 82, 81, 78), "Cm": (75, 77, 75, 84, 83, 84, 87),
        "D7x": (86, 87, 86, 82, 81, 79, 78), "End": (74, 75, 74, 84, 82, 81, 78)}
VEL = (1.0, .74, .86, 1.0, .74, .82, .97)
ROOT = {"Gm": 43, "D7": 38, "Cm": 36, "D7x": 38, "End": 39}
VOX = {"Gm": (55, 58, 62), "D7": (54, 57, 60), "Cm": (55, 60, 63), "D7x": (54, 57, 63), "End": (55, 58, 63)}
CTR = {"Cm": ((2, 67), (6, 68), (10, 67)), "D7x": ((2, 66), (6, 67), (10, 69)), "Gm": ((2, 70), (6, 69), (10, 67)), "End": ((2, 67), (6, 66))}
KICK = dict(tune=49.0, start=215.0, p_tau=.023, hold=.05, decay=.20, click=.2, knock=.2, knock_hz=1300.0, drive=1.9, length=.5)
HOOK_LAYER = "lead"


def build():
    s = Song("SLEEP_PARALYSIS_V1_WAKE_UP", "WAKE UP", BPM, 15.0, swing=SW, key="G minor")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, {"D7": "D7b9", "D7x": "D7b9", "End": "Eb"}.get(c, c))
    s.chord(7, 8, "D7b9"); s.chord(8, 0, "Gm")
    for b, n, d in ((0, "hook", "the melody and the kick from sample 0; beat 4 stops for the whisper"),
                    (1, "drop", "bounce bass, claps, breath percussion"), (4, "lift", "octave lead, counter-voice, open hats"),
                    (7, "stutter", "the hook jams on two notes"), (8, "final_hit", "G minor")):
        s.section(b, n, d)
    h = Human(33)
    cut = lambda b, x: (b == 0 and x >= 12) or (b == 7 and x >= 12)
    for b, c in enumerate(PLAN):
        full, lift = b >= 1, b >= 4
        # ------------------------------------------------------------ drums
        for x in (0, 4, 8, 12) + ((11,) if b in (3, 5) else ()):
            if cut(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l({0: 1, 8: 1, 11: .7}.get(x, .95), idx=b * 4 + x, frame=.3, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if full and not cut(b, x):
                A.claps(s, s.t(b, x) + h.ms(.8), .95 * h.v(.95, 1.02), b * 10 + x)
                s.add("cajon", GW.perc("cajon_slap", .8, idx=b + x, length=.2, decay=.06), s.t(b, x))
        for x in range(16):
            if cut(b, x):
                continue
            v = (.36, .24, .66, .5)[x % 4]
            s.add("shaker", I.shaker(v * h.v(.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.6), pan=-.3)
            if full and x % 4 == 2:
                s.add("ohat", I.ohat((.8 if lift else .55) * h.v(), idx=b + x, length=.13), s.t(b, x), pan=.12)
        if full:
            for x, nm, v in ((3, "conga", .7), (5, "conga_m", .34), (7, "tumba", .62), (9, "conga_m", .34), (10, "conga", .7), (13, "tumba", .55), (15, "conga_m", .5)):
                if not cut(b, x) and not (b % 2 and x == 5):
                    s.add("conga", GW.perc(nm, v * h.v(.9, 1.06), idx=b * 7 + x, length=.3), s.t(b, x) + .004 + h.ms(2), pan=-.42 if "conga" in nm else -.55)
        if b in (3, 5):
            for x, nm, v in ((13, "bongo_h", .7), (14, "bongo_h", .8), (15, "bongo_l", .95)):
                s.add("conga", GW.perc(nm, v, idx=x, length=.25), s.t(b, x), pan=.35)
        # ------------------------------------------------------------ real breathing as percussion
        if full and b < 7:
            for x, nm, v, p in ((2, "puff1", .55, -.9), (6, "puff4", .7, .9), (7, "puff5", .45, .9), (10, "puff3", .6, -.9)):
                s.add("breath", P.near(P.breath(nm, v * h.v(), .16, tight=.055), p), s.t(b, x))
        # ------------------------------------------------------------ bass
        r = ROOT[c]
        f5 = 7 if r < 41 else -5
        line = [(2, 1.2, 0, .97, 0), (5, .7, 0, .66, 0), (6, .9, 12, .84, 1), (7, .8, 0, .74, 0), (10, 1.1, 0, .97, 0),
                (11, .7, f5, .66, 0), (13, .8, 12, .84, 1), (14, 1.0, 0, .93, 0), (15, .7, f5, .7, 0)]
        if b == 0:
            line = [(2, 1.2, 0, .9, 0), (6, .9, 12, .75, 1), (10, 1.1, 0, .9, 0)]
        for x, ln, iv, v, pop in line:
            if cut(b, x) or (b == 7 and x >= 8):
                continue
            t, d = s.t(b, x) + h.ms(.8), s.dur(b, x, ln) * .9
            if r + iv > 51:
                iv = 0
            s.add("bass", GW.bounce(r + iv, d, v, pop=bool(pop), lp=1900, glide_from=r + iv - 2 if x in (2, 10) else None), t)
            s.note("bass", t, r + iv, d, v)
        # ------------------------------------------------------------ the hook
        for k, ((x, ln), m) in enumerate(zip(ST, CELL[c])):
            if b == 7 and x >= 6:
                continue
            t, d, v = s.t(b, x) + h.ms(1.0), s.dur(b, x, ln), VEL[k] * h.v(.96, 1.03)
            s.add("lead", P.bedpluck(m, d, v, cents=9 if b % 2 == 0 else 13, seed=b * 16 + k), t)
            s.note("lead", t, m, d, v)
            if full:
                s.add("dark", SS.moog_lead(m - 12, d * .85, v * .9, glide=None if k else m - 13, bright=.8, res=.35, seed=k), t, pan=.06)
            if lift:
                s.add("spark", GW.xylo(m + 12 if m < 82 else m, .1, v * .8), t + .002, pan=.32)
        # chord chops on the off-beats keep the hips moving
        if full and b < 7:
            for x in ((3, 6, 11) if not lift else (3, 6, 11, 14)):
                s.add("stab", I.stab(VOX[c], .085, (.9 if x != 11 else .7) * h.v(), bright=.6), s.t(b, x))
        if lift and c in CTR:                                   # a clarinet that answers underneath
            for x, m in CTR[c]:
                s.add("clar", K.clarinet_s(m, s.dur(b, x, 2.4), .6, idx=b + x), s.t(b, x), pan=-.3)
                s.note("clar", s.t(b, x), m, s.dur(b, x, 2.4), .6)
        # ------------------------------------------------------------ "wake up": beat 4, never the same ear twice
        if b < 7:
            side = (0, -.85, .85, -.5, .6, -.85, .85)[b]
            y, on = P.whisper_slot("F_wake_up", idx=b, vel=1.0 if b in (0, 3) else .85, gap=s.dur(b, 12, 2))
            t = s.t(b, 12) + .012 - on
            s.add("vox_whisper", P.near(y, side) if side else y, t)
            s.cue(s.t(b, 12), "WHISPER", "wake up", 2)
            for x, m in ((12, VOX[c][0]), (14, VOX[c][2])):     # low pizzicato says the same two syllables
                if full:
                    s.add("pizz", A.cpizz(m, .18, .7 if x == 12 else .95, idx=b + x), s.t(b, x), pan=.25)
    # bar 1 beat 4: a real gasp pulled backwards into the drop
    s.add("breath", P.near(P.breath("fout1", .8, .4, rev=True), -.3), s.t(1, 0) - .4)
    # bar 8: the melody jams on "wake-up, wake-up", faster and faster, then one last whisper in the hole
    for k, (x, m) in enumerate(((6, 84), (7, 78), (8, 84), (9, 78), (10, 84), (10.67, 78), (11.33, 84))):
        t = s.t(7, x)
        s.add("lead", P.bedpluck(m, .1, .9 + .015 * k, cents=10 + 2 * k, seed=300 + k), t)
        s.add("dark", SS.moog_lead(m - 12, .07, .9, bright=.8, res=.35), t, pan=.06)
        s.note("lead", t, m, .1, .9)
    for x in (8, 10):
        s.add("bass", GW.bounce(38, .16, 1.0, lp=1900), s.t(7, x)); s.note("bass", s.t(7, x), 38, .16, 1.0)
    y, on = P.whisper_slot("F_wake_up", idx=2, vel=1.0, gap=s.dur(7, 12, 2))
    s.add("vox_whisper", y, s.t(7, 12) + .012 - on)
    s.cue(s.t(7, 12), "WHISPER", "wake up", 3)
    s.stop_marks = [(s.t(0, 12), s.t(1, 0)), (s.t(7, 12), s.t(8, 0))]
    for b in (1, 4):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0))
    s.add("boom", I.sub_boom(.9, decay=.24, length=.65), s.t(1, 0))
    s.cue(s.t(1, 0), "DROP", "bass, claps, breath percussion", 3)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.36, **KICK), tf); s.kicks.append(tf)
    s.add("bass", GW.bounce(43, .45, 1.0, lp=1900), tf); s.note("bass", tf, 43, .45, 1.0)
    for j, m in enumerate((67, 74, 79)):
        s.add("lead", P.bedpluck(m, .5, .85, seed=900 + j), tf + .006 * j)
    A.claps(s, tf, .95, 99)
    s.add("crash", I.crash(.6, 1, length=.6), tf)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "cajon": 16, "breath": 15, "vox_whisper": 13})
    return s


MIX = {
    "kick": dict(g=0.0, hp=34, eq=((56, 1.0, 1.0), (360, 1.2, -2.5))),
    "bass": dict(g=-1.0, sc=5.0, rel=.08, eq=((700, 1.1, 2.0), (230, 1.0, -1.5))),
    "lead": dict(g=.3, plate=-17, room=-17, dly=-22, hp=220, lp=11000, ld=2.0, eq=((2600, .9, 1.5),)),
    "dark": dict(g=-6.0, plate=-19, hp=230, lp=5500, chorus=.25),
    "spark": dict(g=-11.0, plate=-15, hp=600, lp=9000),
    "stab": dict(g=-9.0, plate=-16, hp=250, chorus=.4, sc=3.0, rel=.1),
    "clar": dict(g=-7.5, plate=-14, hp=200, lp=5000, ld=3.0),
    "pizz": dict(g=-7.0, room=-13, hp=110),
    "clap": dict(g=-3.5, room=-15, plate=-18, hp=220),
    "cajon": dict(g=-9.0, room=-15, hp=150),
    "shaker": dict(g=-12.5, hp=3200, lp=11500),
    "ohat": dict(g=-12.5, hp=5500, lp=12000),
    "conga": dict(g=-7.5, room=-16, hp=90),
    "breath": dict(g=-5.0, room=-20, hp=350, eq=((4600, .8, -3.0),)),
    "vox_whisper": dict(g=-3.0, plate=-19, dly=-25, hp=220, eq=((3400, .9, .5),)),
    "crash": dict(g=-15.0, hall=-18, lp=10000),
    "boom": dict(g=-6.5),
}
DELAY = .75 * 60 / BPM
