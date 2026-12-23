"""V1 SAMURAI GROOVE. 134 BPM, miyako-bushi on A (A Bb D E F), 16th swing 0.54.

HOOK: the same crooked head every bar, two different tails; the men (or steel) answer in the hole on beat 4-and.
   step  0  .  2  3  .  5  6  .  8  .  .  11 12 .  14
   call  E  .  E  F  .  E  D  .  A~~~~~~  F  E  .  HA!      (leaps UP a fifth, bent into)
   resp  E  .  E  F  .  E  D  .  Bb~~~~~  Bb A  .  *steel*  (falls to the dark Bb-A sigh)
FORM  1-2 hook, full beat | 3-4 + low shamisen octave, koto, taiko; flourish | 5-6 call-and-response, two players L/R |
      7-8 hook at full height, run, stops | hit
"""
import numpy as np
import gw_inst as GW, instruments as I, kz2_inst as Z, ronin_inst as R
from kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM, SW = 134, .54
HEAD = [(0, 2, 76, dict(v=1.0)), (2, 1, 76, dict(v=.72, art="sukui")), (3, 2, 77, dict(v=1.0, bend=-.6)), (5, 1, 76, dict(v=.7, art="hajiki")), (6, 2, 74, dict(v=.9))]
UP = [(8, 3, 81, dict(v=1.08, bend=-2.0, bend_t=.06, vib=28)), (11, 1, 77, dict(v=.75, art="sukui")), (12, 2, 76, dict(v=.95, grace=77))]
DOWN = [(8, 3, 70, dict(v=1.08, bend=1.0, bend_t=.09, vib=30)), (11, 1, 70, dict(v=.75, art="sukui")), (12, 2, 69, dict(v=1.0))]
RUN = [(0, 1, 82), (1, 1, 81), (2, 1, 77), (3, 2, 76), (5, 1, 74), (6, 2, 76, dict(bend=1)), (8, 1, 74), (9, 1, 70), (10, 2, 69), (12, 1, 69, dict(v=.7, art="sukui")), (13, 1, 70, dict(v=.8))]
CALL5 = [(0, 1, 81, dict(v=1)), (1, 1, 82, dict(v=.75, art="sukui")), (2, 2, 81, dict(v=1)), (4, 1, 77, dict(v=.9)), (5, 1, 81, dict(v=.75, art="sukui")), (6, 2, 77, dict(v=.95, vib=20))]
RESP5 = [(8, 1, 69), (9, 1, 70, dict(v=.75, art="sukui")), (10, 2, 69), (12, 1, 65), (13, 1, 69, dict(v=.75, art="sukui")), (14, 2, 65)]
CALL6 = [(0, 1, 77, dict(v=1)), (1, 1, 81, dict(v=.75, art="sukui")), (2, 2, 77, dict(v=1)), (4, 1, 76, dict(v=.9)), (5, 1, 77, dict(v=.75, art="sukui")), (6, 2, 76, dict(v=1, vib=20))]
RESP6 = [(8, 1, 64), (9, 1, 65, dict(v=.75, art="sukui")), (10, 1, 69), (11, 1, 70), (12, 1, 74), (13, 1, 76, dict(v=.8, art="sukui")), (14, 1, 77), (15, 1, 81)]
LAST = [(0, 1, 69), (1, 1, 70, dict(v=.8, art="sukui")), (2, 1, 74), (3, 1, 76, dict(v=.8, art="sukui")), (4, 1, 77), (5, 1, 81, dict(v=.85, art="sukui")), (6, 2, 82, dict(v=1.1, bend=-1))]
LEAD_BARS = [HEAD + UP, HEAD + DOWN, HEAD + UP, RUN, CALL5, CALL6, HEAD + UP, LAST]
#            per half-bar bass roots
ROOTS = [(33, 33), (33, 34), (41, 41), (38, 40), (38, 38), (34, 40), (33, 41), (34, 40)]
KICK = dict(tune=55.0, start=225.0, p_tau=.022, hold=.040, decay=.15, click=.22, knock=.2, knock_hz=1500., drive=2.0, length=.42)


def build():
    s = Song("47_RONIN_V1_SAMURAI_GROOVE", "SAMURAI GROOVE", BPM, 15.0, swing=SW, key="A miyako-bushi (A Bb D E F)")
    for b, c in enumerate(["Am", "A5 / Bb", "Fmaj7", "Dm / E", "Dm", "Bb / E", "Am / F", "Bb / E"]): s.chord(b, 0, c)
    s.chord(8, 0, "A5")
    for b, n, d in ((0, "hook", "full beat and shamisen hook from sample 0"), (2, "lift", "low shamisen octave, koto, taiko"), (4, "duel", "two shamisens trade phrases left/right"), (6, "peak", "hook at full height, run, unison stops"), (8, "final_hit", "A")): s.section(b, n, d)
    h = Human(47)
    for b in range(8):
        cut = lambda x: b == 7 and x >= 8
        lift, duel, peak = b in (2, 3), b in (4, 5), b >= 6
        # ------------------------------------------------ drums
        for x in (0, 4, 8, 12):
            if cut(x): continue
            t = s.t(b, x); s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .96, idx=b * 4 + x, frame=.3, **KICK), t); s.kicks.append(t)
        for x in (4, 12):
            if not cut(x): claps(s, s.t(b, x) + h.ms(.8), .95 * h.v(.95, 1.03), b * 10 + x)
        for x in range(16):
            if cut(x): continue
            s.add("shaker", I.shaker((.44, .26, .62, .5)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.6), pan=-.3)
            if x % 4 == 2: s.add("ohat", I.ohat(.7 * h.v(), idx=b + x, length=.15), s.t(b, x), pan=.12)
        sh = [(3, .85), (6, .55), (7, .42), (10, .9), (11, .4), (14, .75)] + ([(15, .6), (2, .35)] if b % 2 else []) + ([(12, .5), (13, .7)] if b == 3 else [])
        for x, v in sh:                                                    # shime-daiko: 'ten-teke' cross rhythm
            if not cut(x): s.add("shime", R.shime(v * h.v(.9, 1.05), idx=b * 5 + x), s.t(b, x) + h.ms(1.8), pan=.32)
        for x, m, v in ((5, 62, .9), (13, 65, .75)) + (((9, 57, .6),) if b % 2 else ()):
            if not cut(x): s.add("tsuzumi", R.tsuzumi(v * h.v(), m, idx=b + x), s.t(b, x) + h.ms(1.5), pan=-.4)
        for x, v, o in ((0, .7, 1), (2, .5, 0), (3, .42, 0), (6, .62, 0), (8, .6, 1), (10, .5, 0), (11, .42, 0), (14, .62, 0)):   # 'chan-chiki'
            if b >= 2 and not cut(x): s.add("kane", R.kane(v * h.v(.9, 1.05), b + x, open_=bool(o)), s.t(b, x) + h.ms(1.5), pan=.5)
        for x, v in {0: [(0, 1.0), (11, .6)], 1: [(0, .8), (7, .6), (14, .8)], 2: [(0, 1.), (3, .6), (11, .7)], 3: [(0, .9), (6, .6), (11, .7), (14, .9), (15, .9)],
                     4: [(0, 1.), (7, .7), (11, .6)], 5: [(0, .9), (7, .7), (12, .6), (13, .7), (14, .85), (15, 1.)], 6: [(0, 1.), (3, .6), (7, .7), (11, .7)], 7: [(0, .9), (4, .8), (6, .9), (7, .8)]}[b]:
            f = R.nagado if v < .75 else R.odaiko
            s.add("taiko", f(v * h.v(), idx=b * 3 + x), s.t(b, x) + h.ms(1.2), pan=-.1 if v >= .75 else .18)
        # ------------------------------------------------ bass: rolling, never on the kick
        r0, r1 = ROOTS[b]
        line = [(2, 1.1, 0, 1., 0), (3, .8, 12, .72, 1), (6, 1.0, 0, 1., 0), (7, .8, 7, .7, 0), (10, 1.1, 0, 1., 0), (11, .8, 12, .72, 1), (13, .7, 7, .65, 0), (14, .9, 0, .95, 0), (15, .8, 12, .8, 1)]
        if duel: line = [(1, .7, 0, .6, 0)] + line[:6] + [(9, .7, 0, .6, 0)] + line[6:]
        for x, ln, iv, v, pop in sorted(line):
            if cut(x): continue
            r = r0 if x < 8 else r1; m = r + iv
            if m > 48 : m -= 12 if iv == 12 and r > 36 else 0
            t, d = s.t(b, x) + h.ms(.8), s.dur(b, x, ln) * .9
            s.add("bass", GW.bounce(m, d, v, pop=bool(pop), lp=2000, glide_from=m - 2 if x in (2, 10) else None), t); s.note("bass", t, m, d, v)
        # ------------------------------------------------ shamisen
        L = LEAD_BARS[b]
        R.shami_phrase(s, "lead", L, b, 1.0, pan=-.06 if not duel else -.32, seed=1, layer="lead")
        R.shami_phrase(s, "lead2", L, b, .85, pan=.30 if not duel else -.12, seed=2, late=.007, hum=2.5)       # second player, a breath behind
        if duel: R.shami_phrase(s, "resp", RESP5 if b == 4 else RESP6, b, 1.0, pan=.34, seed=3, layer="resp")
        if lift or b == 6: R.shami_phrase(s, "low", L, b, .9, pan=.08, seed=4, octave=-12)
        if peak:  R.shami_phrase(s, "high", [n for n in L if n[1] >= 1], b, .8, pan=.18, seed=5, octave=12, real=.6)
        # ------------------------------------------------ koto: answers and sparkle on the off-steps
        if b >= 2 and not duel and b != 7:
            ch = {2: (77, 81, 84 - 3, 89), 3: (74, 77, 81, 86), 6: (76, 81, 88, 93)}[b]
            for k, x in enumerate((1, 4, 7, 9, 10, 13, 15)):
                m = ch[(k * 3) % 4]; s.add("koto", R.koto(m, s.dur(b, x, 2), .8 * h.v(.85, 1.05), seed=k), s.t(b, x) + h.ms(2.5), pan=.5 if k % 2 else -.5)
    # ---------------------------------------------------- voices and steel, always inside the holes of the hook
    H = lambda b, x, k, v, **kw: (R.shout(s, s.t(b, x), k, v, seed=b * 16 + x, **kw), s.cue(s.t(b, x), "SHOUT", {"ha": "HA!", "oh": "HO!"}[k], 2))
    H(0, 14, "ha", .95); H(1, 14, "oh", .85, dur=.15); H(2, 14, "ha", .95); H(3, 14, "oh", .85, dur=.12); H(3, 15, "ha", .8, dur=.12)
    H(4, 7, "oh", .8, dur=.13); H(4, 15, "ha", .85, dur=.13); H(5, 7, "ha", .9, dur=.13); H(6, 14, "ha", 1.0)
    C = lambda b, x, m, v, **kw: (s.add("katana", R.katana(v, m, idx=b * 16 + x, **kw), s.t(b, x), pan=.25 if x % 4 else -.25), s.cue(s.t(b, x), "KATANA", "blade", 2))
    for b, x, m, v in ((1, 14, 88, .9), (1, 15, 93, .6), (3, 0, 89, .7), (5, 0, 88, .7), (6, 14, 93, .8)): C(b, x, m, v)
    s.add("katana", R.katana(.7, 93, idx=70, draw=True), s.t(7, 13), pan=0)
    # ---------------------------------------------------- stops (bar 8) and the hit
    def tutti(t, root, tops, v, d, k):
        s.add("bass", GW.bounce(root, d, v, lp=2100), t); s.note("bass", t, root, d, v)
        for j, m in enumerate(tops):
            for tr, sd, pn in (("lead", 1, -.1), ("lead2", 2, .3)): s.add(tr, R.shamisen(m, d * 1.1, v, seed=900 + k * 10 + j + sd * 50), t - R.LEAD + .006 * j, pn)
        s.add("taiko", R.odaiko(v, idx=k), t); R.shout(s, t, "ha", v, seed=300 + k, men=14)
    for x, r, tp in ((8, 34, (70, 77, 82)), (11, 40, (69, 76, 81))):
        t = s.t(7, x); tutti(t, r, tp, 1.0, .16, x); s.add("kick", Z.kick_l(1., idx=x, frame=.3, **KICK), t); s.kicks.append(t); claps(s, t, .8, x)
    s.stop_marks = [(s.t(7, 11) + .2, s.t(8, 0))]
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1., idx=99, frame=.35, **KICK), tf); s.kicks.append(tf); tutti(tf, 33, (69, 76, 81), 1.0, .42, 99)
    s.add("katana", R.katana(1., 88, idx=99, ring=.42), tf); s.add("crash", I.crash(.6, 1, length=.7), tf)
    s.add("crash", I.crash(.7, 0, length=1.0), 0.0); s.add("crash", I.crash(.7, 0, length=1.0), s.t(2, 0)); s.add("crash", I.crash(.7, 1, length=1.0), s.t(6, 0))
    phone_bass(s)
    level(s, crest=dict(kick=17, bass=12, clap=15, taiko=15, lead=14, vox=14))
    return s


MIX = {
    "kick": dict(g=0., hp=34, eq=((60, 1., 1.), (360, 1.2, -2.5))),
    "bassmid": dict(g=-10., sc=5., rel=.08), "bass": dict(g=0., sc=4., rel=.08, eq=((750, 1.1, 2.5), (230, 1., -1.5))),
    "lead": dict(degrit=8, g=-.4, room=-16, plate=-20, hp=200, eq=((1300, .8, 1.5), (3600, .8, -3.))),
    "lead2": dict(degrit=7, g=-7.5, room=-14, plate=-18, hp=260),
    "resp": dict(degrit=7, g=-4., room=-15, plate=-19, hp=180),
    "low": dict(degrit=6, g=-7., room=-16, hp=150),
    "high": dict(degrit=6, g=-9., plate=-14, hp=500),
    "koto": dict(g=-11., plate=-13, dly=-18, hp=400),
    "taiko": dict(g=-4., room=-14, hp=48, sc=2.5, rel=.07),
    "clap": dict(g=-4.8, room=-15, plate=-19, hp=220),
    "shime": dict(g=-10., room=-15, hp=250), "tsuzumi": dict(g=-10., room=-13, plate=-18, hp=130),
    "kane": dict(g=-17., plate=-18, hp=1500, lp=11000), "shaker": dict(g=-14., hp=3200, lp=11500), "ohat": dict(g=-14.5, hp=5500, lp=12000),
    "katana": dict(g=-9.5, plate=-15, dly=-20, hp=1100), "vox": dict(g=-5., plate=-16, hp=140, eq=((3200, .8, -3.), (240, 1., 1.5))), "crash": dict(g=-16., hall=-18, lp=10000),
}
DELAY = .75 * 60 / BPM
