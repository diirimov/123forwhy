"""D2 DEMONIC DANCE. 140 BPM, B Phrygian dominant (B C D# E F# G A), straight and hard.

HOOK (one bar, climbing the scale each time): two shawms spin round one note like a dervish, then the men shout.
   step   0    2  3  4    6    8        | 12   14
   B      D#   E  D# C    D#   B------  | HA   HA
   Am     E    F# E  D#   E    C------  | HA   HA
   Em     G    A  G  F#   G    E------  | HA   HA
   C-B    A G  F# E  D# C  (running down) B | OH-HA-OH-HA
FORM  1-4 everything + hook | 5-6 chant leads, zither runs, drums talk | 7-8 hook climbs, three shouts alone | 9-11 peak: low men under it all | 12 four shouts
"""
import numpy as np
import av_kit as A
import dk_kit as D
import gw_inst as GW
import instruments as I
from kz_song import Song
from parts import Human

BPM = 140
PLAN = ["B", "Am", "Em", "CB", "B", "C", "B", "Am", "B", "Am", "CB"]
S7 = ((0, 2), (2, 1), (3, 1), (4, 2), (6, 2), (8, 3))
CELL = {"B": (75, 76, 75, 72, 75, 71), "Am": (76, 78, 76, 75, 76, 72), "Em": (79, 81, 79, 78, 79, 76)}
RUN = ((0, 2, 81), (2, 1, 79), (3, 1, 78), (4, 2, 79), (6, 1, 78), (7, 1, 76), (8, 1, 78), (9, 1, 76), (10, 1, 75), (11, 1, 72))
ROOT = {"B": (35, 35), "Am": (33, 33), "Em": (40, 40), "CB": (36, 35), "C": (36, 36)}
MEN = {"B": 47, "Am": 45, "Em": 52, "CB": 48, "C": 48}
# maqsum (dum tek . tek dum . tek .) opened out over sixteen steps
DARB = {0: "dum", 2: "tek", 3: "ka", 6: "tek", 7: "ka", 8: "dum", 10: "ka", 11: "ka", 12: "tek", 14: "ka", 15: "ka"}
ZTH = (59, 71, 66, 71, 72, 71, 66, 63, 59, 71, 66, 71, 75, 72, 71, 66)


def build():
    s = Song("SLEEP_PARALYSIS_D2_DEMONIC_DANCE", "DEMONIC DANCE", BPM, 20.0, swing=.5, key="B Phrygian dominant")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    for b, n, d in ((0, "hook", "everything from sample 0"), (4, "ritual", "the chant leads, zither and drums answer"), (6, "hook_2", "hook climbs, three shouts alone"),
                    (8, "peak", "octave shawms, rolling bass, low chant"), (11, "final_shouts", "four shouts")):
        s.section(b, n, d)
    h = Human(22)
    hole = lambda b, x: b == 7 and x >= 8
    ha = lambda b, x, m, v=1.0, L=.24, k="ha", men=7: (s.add("vox_men", D.chant(k, m, v, men, seed=(x * 7 + b * 3) % 5, length=L), s.t(b, x) - (.03 if k == "ha" else .004)), s.cue(s.t(b, x), "CHANT", k.upper(), 2))
    for b, c in enumerate(PLAN):
        rit, pk = b in (4, 5), b >= 8
        for x in (0, 4, 8, 12):
            if hole(b, x):
                continue
            s.add("kick", D.kick(1.0 if x % 8 == 0 else .97, decay=.15, tune=49, drive=2.8), s.t(b, x)); s.kicks.append(s.t(b, x))
            s.add("bd", D.dk("bd", .9, idx=x), s.t(b, x) + .001)
        for x in (4, 12):
            if not hole(b, x):
                A.claps(s, s.t(b, x), h.v(.95, 1.02), b * 7 + x)
                s.add("cajon", GW.perc("cajon_slap", h.v(), idx=b + x, length=.2, decay=.07), s.t(b, x))
        for x in range(16):
            if hole(b, x):
                continue
            t = s.t(b, x)
            if x % 4 == 2:
                s.add("ohat", I.ohat(h.v(.9, 1), idx=b + x, length=.11), t, pan=-.1)
                s.add("tamb", I.tamb(h.v(.85, 1), idx=b + x, length=.14), t, pan=.4)
            s.add("shaker", I.shaker((.5, .55, 1, .7)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.2), pan=-.45)
            if x in DARB or (b % 2 and x in (13,)):
                k = DARB.get(x, "tek")
                s.add("darb", D.dk(k, {"dum": 1, "tek": .95, "ka": .55}[k] * h.v(), idx=b * 5 + x), t + h.ms(1.2), pan=(.3, 0)[k == "dum"])
            # low toms and tumbas: 3+3+4+3+3 against the four
            if x in (3, 6, 10, 13):
                s.add("tom", D.dk("tom", (.8, 1, .85, 1)[(3, 6, 10, 13).index(x)] * h.v(), idx=x, tune=(0, -3, 2, -5)[(3, 6, 10, 13).index(x)]), t + h.ms(1.2), pan=(-.4, .4, -.2, .2)[(3, 6, 10, 13).index(x)])
            if x in ((1, 5, 7, 9, 11, 15) if not rit else (1, 2, 5, 7, 9, 10, 11, 15)):
                s.add("djembe", GW.djembe(("ghost", "slap", "tone")[(x + b) % 3], (.6, .9, .85)[(x + b) % 3] * h.v(), idx=b * 4 + x), t + h.ms(1.6), pan=-.25)
            if x in ((0, 3, 6, 10, 12) if b >= 4 else (0, 6, 10)):
                s.add("agogo", GW.perc("agogo_hi" if x in (0, 6, 12) else "agogo_lo", .8 * h.v(), idx=x, pitch=2, length=.2, decay=.06), t, pan=.5)
        if b in (3, 5, 10):                                                 # fills: the drums run into the next line
            for i, x in enumerate((12, 13, 14, 14.5, 15, 15.5)):
                s.add("darb", D.dk("tek" if i % 2 else "dum", .7 + .06 * i, idx=i), s.t(b, x), pan=.3 - .1 * i)
        # ------------------------------------------------------------------ rolling bass: the three 16ths after every kick
        for x in range(16):
            if x % 4 == 0 or hole(b, x):
                continue
            r = ROOT[c][x >= 8]
            iv = 12 if x in (7, 15) and not c == "Em" else (1 if x == 11 and c == "B" else 0)
            v, l = ((.8, .75), (1, .95), (.86, .75))[x % 4 - 1]
            t, d = s.t(b, x) + h.ms(.5), s.dur(b, x, l) * .92
            s.add("bass", GW.deep_roll(r + iv, d, v, glide_from=r + iv - 2 if x in (2, 10) else None, cut=1.5 + .7 * pk), t); s.note("bass", t, r + iv, d, v)
            if pk or b in (6, 7):
                s.add("grind", D.rubber(r + iv, d, v, growl=.9), t)
        # ------------------------------------------------------------------ hook: shawms, doubled by the zither
        ph = RUN if c == "CB" else ([] if rit else [(x, l, m) for (x, l), m in zip(S7, CELL[c])])
        prev = None
        for k, (x, l, m) in enumerate(ph):
            if hole(b, x):
                continue
            t, d, v = s.t(b, x) + h.ms(.7), s.dur(b, x, l) * (.93 if l > 1 else .96), (1, .85, .85, .92, .95, 1)[k % 6] * h.v(.97, 1.02)
            s.add("lead", D.zurna(m, d, v, prev if l == 1 else None, orn=1 if (l == 2 and x in (0, 6)) else None, seed=k), t); s.note("lead", t, m, d, v)
            s.add("zith", D.tranh(m - 12, d, v), t, pan=-.3)
            if pk:
                s.add("lead_hi", D.zurna(m + 12, d, v, prev + 12 if l == 1 and prev else None, seed=k + 9, bright=1.1), t)
            prev = m
        # ------------------------------------------------------------------ the men
        M = MEN[c]
        if rit:                                                             # OH-ha OH-ha . OH / ha-HA: the chant is the tune
            for x, k, m, v in ((0, "oh", M, 1), (2, "ha", M + 7, .85), (3, "ha", M + 7, .7), (6, "oh", M, 1), (8, "ha", M + 8 if c == "B" else M + 7, .95), (11, "oh", M, .8), (12, "ha", M + 7, 1), (14, "ha", M + (12 if b == 5 else 4), 1)):
                ha(b, x, m, v, .2, k)
            for x in range(16):
                s.add("zith", D.tranh(ZTH[x] + (1 if c == "C" and ZTH[x] in (59, 71) else 0), .14, (1, .6, .8, .7)[x % 4] * h.v()), s.t(b, x) + h.ms(1), pan=-.35 + .7 * (x % 2))
            for x, l, m in (((10, 1, 83), (11, 1, 84), (12, 1, 83), (13, 3, 82 if c == "C" else 81)) if b == 4 else ((8, 1, 84), (9, 1, 83), (10, 1, 81), (11, 1, 79), (12, 1, 78), (13, 1, 76), (14, 1, 75), (15, 1, 72))):
                m = {82: 79}.get(m, m)
                s.add("lead", D.zurna(m, s.dur(b, x, l) * .9, .8, seed=x), s.t(b, x)); s.note("lead", s.t(b, x), m, s.dur(b, x, l), .8)
        elif c == "CB":
            for x, k, m in ((12, "oh", 47), (13, "ha", 54), (14, "oh", 47), (15, "ha", 54)):
                ha(b, x, m, 1, .13, k)
        elif not hole(b, 12):
            ha(b, 12, M, .95); ha(b, 14, M + (7 if b % 2 == 0 else 5) if M + 7 < 58 else M, 1)
        if pk:
            for x in (2, 6, 10):
                s.add("vox_low", D.chant("oh", M - 5 if M > 47 else M, .9, 5, seed=x % 3, length=.15), s.t(b, x) - .004)
    # three shouts and the big drum, alone, then the drop
    for i, (x, m) in enumerate(((8, 47), (11, 47), (14, 54))):
        ha(7, x, m, 1, .26, "ha", 9)
        s.add("tom", D.dk("tom", 1, idx=i, tune=-5), s.t(7, x)); s.add("bd", D.dk("bd", 1, idx=i), s.t(7, x))
    for i, x in enumerate((9, 10, 12, 13, 15, 15.5)):
        s.add("darb", D.dk("ka" if i < 4 else "tek", .55 + .09 * i, idx=i), s.t(7, x), pan=.3)
    s.add("rise", D.rise(s.dur(7, 8, 8), 1.0, 8), s.t(7, 8))
    for b in (0, 4, 8):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0)); s.add("boom", I.sub_boom(.8, decay=.22, length=.55), s.t(b, 0))
    s.stop_marks = [(s.t(7, 8), s.t(8, 0))]
    s.cue(s.t(8, 0), "DROP", "peak", 3)
    for i, (x, m) in enumerate(((0, 47), (3, 47), (6, 54))):                # last word: the drums and the men in unison
        t = s.t(11, x)
        ha(11, x, m, 1, .3, "ha", 9)
        s.add("kick", D.kick(1.0, decay=.15 + .06 * (i == 2), tune=49, drive=2.8), t); s.kicks.append(t); s.add("tom", D.dk("tom", 1, idx=i, tune=-5), t)
        s.add("bass", GW.deep_roll(35, .16 + .14 * (i == 2), 1.0, cut=2), t); s.note("bass", t, 35, .2, 1)
        s.add("lead", D.zurna((75, 76, 71)[i], .16 + .12 * (i == 2), 1, seed=i), t); A.claps(s, t, .9, i)
    s.final_t = s.t(11, 6)
    s.add("crash", I.crash(.7, 1, length=.55), s.final_t)
    A.level(s, crest={"kick": 16, "bd": 14, "bass": 11, "grind": 11, "clap": 14, "cajon": 14, "darb": 15, "tom": 15, "djembe": 14, "agogo": 14, "tamb": 14, "lead": 11, "vox_men": 12, "vox_low": 11})
    return s


MIX = {
    "kick": dict(g=1.6, hp=32, eq=((56, 1, 1.0), (320, 1.2, -3))), "bd": dict(g=-8, hp=60, lp=2500),
    "bass": dict(g=.5, sc=6.5, rel=.07, eq=((240, 1, -2.0), (800, .9, 3.0)), lp=4500), "grind": dict(g=-5, sc=6, rel=.07, hp=140, lp=5000),
    "lead": dict(g=.8, room=-15, plate=-17, dly=-22, hp=350, lp=9500, eq=((3300, 1, -1.5),)), "lead_hi": dict(g=-10, plate=-14, hp=700, lp=9000),
    "zith": dict(g=-5.5, room=-15, plate=-20, hp=170),
    "vox_men": dict(g=-3.0, plate=-14, dly=-22, hp=100, eq=((1800, .8, 2.0), (300, 1, -1.5))), "vox_low": dict(g=-7, plate=-16, hp=80),
    "clap": dict(g=-4.5, room=-15, plate=-19, hp=230, lp=10000), "cajon": dict(g=-7, room=-15, hp=150),
    "darb": dict(g=-2.5, room=-14, hp=70, eq=((4200, .9, 1.5),)), "tom": dict(g=-4.5, room=-14, hp=60), "djembe": dict(g=-5, room=-15, hp=110),
    "agogo": dict(g=-12, room=-13, hp=500, lp=8000), "tamb": dict(g=-8.5, hp=4000, lp=13000), "ohat": dict(g=-5.5, hp=5500, lp=11000), "shaker": dict(g=-8.5, hp=3200, lp=13000),
    "rise": dict(g=-13, plate=-14, hp=500), "crash": dict(g=-13, hall=-19, lp=11000), "boom": dict(g=-8),
}
DELAY = .75 * 60 / BPM
