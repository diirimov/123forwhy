"""V3 BLOOD IN THE SNOW. 132 BPM, hirajoshi on E (E F# G B C), 16th swing 0.57.

HOOK (shakuhachi, two bars that climb and two that fall):
   | B  E  F# G~~~~~~ F# | E F# C~~ B~~~~~~~ | B  E  F# B~~~~~~ C | B  G  F# F#~~~~~~~ |
    Em                    C                    G                    B(sus)
Under it one shamisen repeats a one-bar 3-3-2 figure whose top never moves while the bass walks away beneath it.
FORM  1-4 theme | 5-6 the lament at the top of the flute, men far away | 7-8 the climb down, stop | hit
"""
import numpy as np
import gw_inst as GW, instruments as I, kz2_inst as Z, ronin_inst as R
from kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM, SW = 132, .57
FL = [
    [(0, 3, 71, dict(bend=-2., burst=.9)), (3, 3, 76), (6, 2, 78), (8, 6, 79, dict(vib=36, v=1.05)), (14, 2, 78)],
    [(0, 2, 76), (2, 2, 78), (4, 4, 72, dict(tongue=True, bend=1.0, vib=18)), (8, 7, 71, dict(vib=42, fall=.8))],
    [(0, 3, 71, dict(bend=-2., burst=.7)), (3, 3, 76), (6, 2, 78), (8, 6, 83, dict(vib=36, v=1.1)), (14, 2, 84)],
    [(0, 3, 83), (3, 3, 79), (6, 2, 78), (8, 7, 78, dict(tongue=True, bend=1.0, bend_t=.14, vib=46, fall=1.0))],
    [(0, 4, 88, dict(bend=-1.0, burst=1., v=1.05, vib=20)), (4, 2, 84), (6, 2, 83), (8, 6, 79, dict(vib=36)), (14, 2, 78)],
    [(0, 3, 76), (3, 3, 84, dict(v=1.08)), (6, 2, 83), (8, 7, 83, dict(tongue=True, bend=1.0, bend_t=.12, vib=48, fall=.7))],
    [(0, 3, 83, dict(burst=.8)), (3, 3, 84), (6, 2, 83), (8, 3, 79), (11, 3, 78), (14, 2, 76)],
    [(0, 3, 72, dict(tongue=True, bend=1.)), (3, 3, 71), (6, 2, 72), (8, 4, 71, dict(vib=30, fall=1.))]]
CH = [(40, "Em"), (36, "C"), (43, "G"), (35, "B"), (36, "C"), (33, "Am"), (40, "Em"), (36, "C / B")]
#      bass: (step, len, semitones from root, vel, pop): a melody of its own per bar
BL = {0: [(2, 1.2, 0, 1, 0), (3, .8, 12, .7, 1), (6, 1.4, 0, 1, 0), (9, .8, 7, .75, 0), (10, 1.2, 0, 1, 0), (13, .8, 3, .75, 0), (14, 1.6, -2, .9, 0)],
      1: [(2, 1.2, 0, 1, 0), (3, .8, 12, .7, 1), (6, 1.4, 0, 1, 0), (9, .8, 7, .75, 0), (10, 1.2, 0, 1, 0), (13, .8, 4, .75, 0), (14, 1.6, 2, .9, 0)],
      2: [(2, 1.2, 0, 1, 0), (3, .8, -5, .7, 0), (6, 1.4, 0, 1, 0), (9, .8, -5, .75, 0), (10, 1.2, 0, 1, 0), (13, .8, -5, .8, 0), (14, 1.6, -7, .9, 0)],
      3: [(2, 1.2, 0, 1, 0), (3, .8, 12, .7, 1), (6, 1.4, 0, 1, 0), (9, .8, 7, .75, 0), (10, 1.2, 0, 1, 0), (13, .8, 12, .8, 1), (14, 1.6, 0, .9, 0)]}
BL[4], BL[5], BL[6], BL[7] = BL[1], [(a, b, {4: 3}.get(c, c), d, e) for a, b, c, d, e in BL[1]], BL[0], BL[1]
KICK = dict(tune=49.0, start=200.0, p_tau=.024, hold=.05, decay=.17, click=.16, knock=.14, knock_hz=1200., drive=1.8, length=.46)


def build():
    s = Song("47_RONIN_V3_BLOOD_IN_THE_SNOW", "BLOOD IN THE SNOW", BPM, 15.0, swing=SW, key="E hirajoshi (E F# G B C)")
    for b, (r, c) in enumerate(CH): s.chord(b, 0, c)
    for b, n, d in ((0, "theme", "shakuhachi hook over the hypnotic shamisen, full beat"), (2, "theme_up", "koto, bells, men far away"), (4, "lament", "top of the flute, second flute below"), (6, "fall", "the climb down, one beat of silence"), (8, "final_hit", "E")): s.section(b, n, d)
    h = Human(1703)
    for b in range(8):
        cut = lambda x: b == 7 and x >= 12
        up = b >= 2; r, _ = CH[b]
        for x in (0, 4, 8, 12):
            if cut(x): continue
            t = s.t(b, x); s.add("kick", Z.kick_l(1. if x % 8 == 0 else .95, idx=b * 4 + x, frame=.34, **KICK), t); s.kicks.append(t)
        for x in (4, 12):
            if not cut(x): claps(s, s.t(b, x) + h.ms(.8), .85 * h.v(.95, 1.03), b * 10 + x, tail=.07); s.add("ka", R.ka(.8, idx=x), s.t(b, x), pan=.1)
        for x in range(16):
            if cut(x): continue
            s.add("hat", I.hat((.42, .3, .85, .46)[x % 4] * h.v(.85, 1.08), idx=b * 16 + x), s.t(b, x) + h.ms(1.4), pan=.22)
            s.add("shaker", I.shaker((.3, .5, .4, .62)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x + 3), s.t(b, x) + h.ms(1.8), pan=-.35)
            if x % 4 == 2 and up: s.add("ohat", I.ohat(.6, idx=b + x, length=.13), s.t(b, x), pan=-.1)
        for x, v in ((3, .7), (7, .4), (10, .75), (15, .55)) + (((6, .4), (13, .5)) if b % 2 else ()):
            if not cut(x): s.add("ka2", R.mokugyo(v * h.v(.9, 1.05), idx=b + x, tune=(0, -3, 4)[x % 3]), s.t(b, x) + h.ms(1.6), pan=.45 if x % 2 else -.45)
        for x, m, v in ((5, 59, .7), (11, 64, .9)) + (((14, 59, .6),) if b % 2 else ()):
            if not cut(x): s.add("tsuzumi", R.tsuzumi(v * h.v(), m, idx=b + x), s.t(b, x) + h.ms(1.8), pan=-.3)
        for x, v in ([(0, .85)] if b % 2 == 0 else [(0, .6), (7, .5), (14, .65), (15, .8)]):
            if not cut(x): s.add("taiko", (R.odaiko if x == 0 else R.nagado)(v, idx=b + x), s.t(b, x), pan=0 if x == 0 else .25)
        for x, ln, iv, v, pop in BL[b]:
            if cut(x) or (b == 7 and x >= 8): continue
            m = r + iv; m = m - 12 if m > 52 else m; t, d = s.t(b, x) + h.ms(.8), s.dur(b, x, ln) * .95
            s.add("bass", GW.bounce(m, d, v, pop=bool(pop), drive0=2.8, drive1=1.35, dtau=.09, lp=1700, glide_from=m - 2 if x in (2, 10) else None), t); s.note("bass", t, m, d, v)
        if b == 7:
            for x in (9, 10): s.add("bass", GW.bounce(35, s.dur(b, x, 1) * .95, .95, lp=1700, glide_from=36 if x == 9 else None), s.t(b, x)); s.note("bass", s.t(b, x), 35, .1, .95)
        # shamisen ostinato: the top (B E B F#) is a pedal; only the low note follows the harmony
        lo = {40: 64, 36: 60, 43: 67, 35: 59, 33: 57}[r]; top = 79 if b in (0, 2, 4, 6) else 78
        os_ = [(0, 2, lo, dict(v=1.)), (2, 1, 71, dict(v=.6, art="sukui")), (3, 2, 76, dict(v=.95)), (5, 1, 71, dict(v=.55, art="hajiki")), (6, 2, 78, dict(v=.95)), (8, 2, lo, dict(v=.95)),
               (10, 1, 71, dict(v=.6, art="sukui")), (11, 2, 76, dict(v=.95)), (13, 1, 71, dict(v=.55, art="hajiki")), (14, 2, top, dict(v=1., bend=-1. if b % 2 else 0))]
        R.shami_phrase(s, "ost", [n for n in os_ if not cut(n[0])], b, .95, pan=-.28, seed=1, layer="ostinato")
        R.shami_phrase(s, "ost2", [n for n in os_ if not cut(n[0]) and n[0] in (3, 6, 11, 14)], b, .7, pan=.4, seed=2, late=.009, octave=0)
        # flute
        R.shaku_phrase(s, "flute", FL[b], b, 1., pan=.04, seed=1, layer="flute")
        if b in (4, 5, 6): R.shaku_phrase(s, "flute2", [n[:3] + (dict(n[3], burst=.3, vib=24) if len(n) > 3 else {},) for n in FL[b]], b, .8, pan=-.35, seed=9, octave=-12, breath=1.5)
        # koto falls into the flute's long notes, like snow
        if b in (1, 3, 5) or b == 6:
            fall = {1: (88, 84, 83, 79, 78), 3: (90, 88, 84, 83, 79), 5: (91, 90, 88, 84, 83), 6: (83, 88, 91, 95, 91)}[b]
            for k, m in enumerate(fall): s.add("koto", R.koto(m, .35, (.9 - .06 * k) * h.v(), bend=-.6 if k == 0 else 0, seed=k), s.t(b, 10 + k) + h.ms(2.5), pan=-.5 + .22 * k)
        for x, m, v in {0: [(0, 88, .9)], 1: [(8, 83, .6)], 2: [(0, 83, .9), (8, 95, .5)], 3: [(8, 90, .6)], 4: [(0, 88, 1.), (8, 91, .6)], 5: [(8, 95, .6)], 6: [(0, 95, .8)], 7: [(0, 84, .7), (8, 83, .7)]}[b]:
            s.add("rin", R.rin(m, v, seed=b + x), s.t(b, x), pan=.55 if x else -.55)
        for x, v in ((6, .5), (14, .7)):
            if not cut(x): s.add("suzu", R.suzu(v, idx=b + x), s.t(b, x), pan=.5)
        ch = {40: (52, 59, 55), 36: (52, 55, 60), 43: (50 + 5, 59, 50 + 12), 35: (54, 59, 47), 33: (52, 57, 60)}[r]
        s.add("monks", R.monks(ch, s.bar * (.62 if b == 7 else .92), .55 if b < 2 else .8 if b < 4 else 1., seed=b, men=9, att=.10 if b == 0 else .22), s.t(b, 0))
    s.add("wind", R.wind(15.4, 1., seed=3), 0.)
    for b, x, m, v in ((3, 12, 90, .8), (6, 0, 88, .6)): s.add("katana", R.katana(v, m, idx=b, ring=.5), s.t(b, x), pan=.3); s.cue(s.t(b, x), "KATANA", "distant blade", 1)
    s.add("katana", R.katana(.9, 95, idx=5, ring=.4, draw=True), s.t(7, 12), pan=0); s.stop_marks = [(s.t(7, 12), s.t(8, 0))]
    for b, x, k in ((1, 14, "oh"), (3, 14, "oh"), (5, 14, "oh")): R.shout(s, s.t(b, x), k, .8, seed=b, men=12, pitch=110, dur=.2, effort=.7, track="voxfar"); s.cue(s.t(b, x), "FAR SHOUT", "HO", 1)
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1., idx=99, frame=.36, **KICK), tf); s.kicks.append(tf); s.add("taiko", R.odaiko(1., idx=99), tf); s.add("bass", GW.bounce(40, .4, 1., lp=1700), tf); s.note("bass", tf, 40, .4, 1.)
    s.add("flute", R.shaku(76, .42, 1.05, bend=1., burst=.9, vib=20, fall=.6, seed=77), tf, pan=.04); s.note("flute", tf, 76, .42, 1.)
    for j, m in enumerate((64, 71, 76)): s.add("ost", R.shamisen(m, .4, 1., seed=880 + j), tf - R.LEAD + .012 * j, -.2)
    s.add("rin", R.rin(88, 1., seed=88), tf); s.add("crash", I.crash(.5, 1, length=.7), tf)
    for b in (0, 2, 4): s.add("crash", I.crash(.6, b, length=1.0), s.t(b, 0))
    phone_bass(s)
    level(s, crest=dict(kick=17, bass=12, clap=15, taiko=15, flute=11, monks=10, wind=14))
    return s


MIX = {
    "kick": dict(g=0., hp=32, eq=((56, 1., 1.), (360, 1.2, -2.5))),
    "bassmid": dict(g=-10., sc=4.5, rel=.085), "bass": dict(g=.7, sc=4., rel=.085, eq=((650, 1.1, 2.), (230, 1., -1.5))),
    "flute": dict(degrit=4, g=.5, plate=-14.5, hall=-18.5, dly=-20, hp=280, eq=((2900, .9, 1.),)), "flute2": dict(g=-7., hall=-15, hp=250),
    "ost": dict(degrit=7, g=-2.2, room=-15, plate=-18, hp=200, eq=((2400, .9, 1.5),)), "ost2": dict(degrit=6, g=-10.5, plate=-14, dly=-18, hp=350),
    "koto": dict(g=-8., plate=-12, dly=-16, hp=400), "rin": dict(g=-12., hall=-10, hp=700, lp=9000), "suzu": dict(g=-19., plate=-14, hp=3000, lp=11000),
    "monks": dict(g=-10., hall=-9, hp=180, lp=2600), "wind": dict(g=-22., hp=250, lp=2500),
    "taiko": dict(g=-7.5, room=-13, hp=45, sc=2.5, rel=.07), "tsuzumi": dict(g=-10., room=-12, plate=-16, hp=130), "ka": dict(g=-13., plate=-15, hp=500), "ka2": dict(g=-9.5, room=-13, plate=-18, hp=200),
    "clap": dict(g=-5.5, room=-15, plate=-16, hp=250), "hat": dict(g=-13.5, hp=5500, lp=12500), "shaker": dict(g=-16., hp=3500, lp=11500), "ohat": dict(g=-15.5, hp=5500, lp=12000),
    "katana": dict(g=-13., hall=-10, dly=-15, hp=1200), "voxfar": dict(g=-10., plate=-7, dly=-12, hp=200, eq=((3000, .9, -4.),)), "crash": dict(g=-17., hall=-15, lp=10000),
}
DELAY = .75 * 60 / BPM
