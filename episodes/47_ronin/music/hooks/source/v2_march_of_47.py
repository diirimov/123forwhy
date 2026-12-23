"""V2 THE MARCH OF 47. 138 BPM, miyako-bushi on D (D Eb G A Bb), straight 16ths: nobody in this column swings.

HOOK: a marching anthem on the gallop DUM da-da, one note of the tune per step:
   | D  D-D  Eb Eb-Eb  G  G-G  Eb Eb-Eb | D  D-D  Bb Bb-Bb  A~~~   HA! HO! |
   | D  D-D  Eb Eb-Eb  G  G-G  A  A-A   | G  G-G  Eb Eb-Eb  D~~~   HA! HA! |
The bass and the low shamisens march in unison with it. A boot, a kick and a drum on every beat.
FORM  1-4 anthem | 5-6 the column passes: chant on every step, 16th-note bachi runs over the tune in the bass |
      7-8 anthem in three octaves, last bar all together | hit
"""
import numpy as np
import gw_inst as GW, instruments as I, kz2_inst as Z, ronin_inst as R
from kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM, SW = 138, .5
TUNE = [(74, 75, 79, 75), (74, 70, 69, None), (74, 75, 79, 81), (79, 75, 74, None), (74, 75, 79, 75), (74, 70, 69, 69), (86 - 12, 75, 79, 81), None]
BASS = [(38, 39, 43, 39), (38, 34, 33, None), (38, 39, 43, 45), (43, 39, 38, None), (38, 39, 43, 39), (38, 34, 33, 33), (38, 39, 43, 45), None]
KICK = dict(tune=52.0, start=240.0, p_tau=.024, hold=.050, decay=.16, click=.26, knock=.25, knock_hz=1700., drive=2.4, length=.40)


def gallop(tune):
    o = []
    for q, m in enumerate(tune):
        if m is None: continue
        if q == 2 and tune[3] is None: o.append((8, 3, m, dict(v=1.1, bend=1.0, bend_t=.08, vib=26))); o.append((11, 1, m, dict(v=.7, art="sukui"))); continue
        o += [(q * 4, 2, m, dict(v=1.05, bend=-.4)), (q * 4 + 2, 1, m, dict(v=.78, art="sukui")), (q * 4 + 3, 1, m, dict(v=.88))]
    return o


RUNS = [[74, 75, 79, 81, 79, 75, 74, 75, 79, 81, 82, 81, 79, 75, 79, 81], [82, 81, 79, 75, 74, 75, 74, 70, 69, 70, 74, 75, 79, 81, 82, 86]]
ACC = [1.1, .62, .7, 1.05, .62, .7, 1.05, .62, 1.0, .62, .7, 1.05, .62, .7, 1.0, .8]


def build():
    s = Song("47_RONIN_V2_THE_MARCH_OF_47", "THE MARCH OF 47", BPM, 15.0, swing=SW, key="D miyako-bushi (D Eb G A Bb)")
    for b in range(8): s.chord(b, 0, "D5 unison riff")
    for b, n, d in ((0, "anthem", "gallop hook, boots, taiko and chant from sample 0"), (4, "column", "HA/HO on every step, 16th bachi runs, tune in the bass"), (6, "all_47", "anthem in three octaves, unison ending"), (8, "final_hit", "D")): s.section(b, n, d)
    h = Human(138)
    H = lambda b, x, k, v, **kw: (R.shout(s, s.t(b, x), k, v, **{**dict(seed=b * 16 + x, men=16, pitch=112, dur=.17), **kw}), s.cue(s.t(b, x), "CHANT", {"ha": "HA!", "oh": "HO!"}[k], 2))
    for b in range(8):
        cut = lambda x: b == 7 and x >= 8
        col = b in (4, 5); full = b >= 2
        for x in (0, 4, 8, 12):                                            # the step: kick + boots + drum
            if cut(x): continue
            t = s.t(b, x); s.add("kick", Z.kick_l(1.0, idx=b * 4 + x, frame=.35, **KICK), t); s.kicks.append(t)
            s.add("boots", Z.stomps(1.0 if x % 8 == 0 else .85, idx=b * 4 + x, n=7, spread_ms=16, width=.9), t - .004)
        for x in (4, 12):
            if not cut(x): claps(s, s.t(b, x) + h.ms(.7), 1.0, b * 10 + x, tail=.10)
        for x in range(16):
            if cut(x): continue
            if x % 2 == 0: s.add("hat", I.hat((.5, .8)[x % 4 == 2] * h.v(.9, 1.05), idx=b * 8 + x), s.t(b, x) + h.ms(1), pan=-.25)
            if x % 4 in (2, 3): s.add("ka", R.ka((.85, .7)[x % 4 - 2] * h.v(.9, 1.05), idx=x, tune=(0, 2)[x % 4 - 2]), s.t(b, x) + h.ms(1.2), pan=.42 if x % 8 < 4 else -.42)
        # taiko: odaiko carries the step, nagado drums the cross-accents (3-3-2 against the march)
        pat = [(0, 1., 1), (3, .7, 0), (6, .75, 0), (8, .95, 1), (11, .72, 0), (14, .8, 0)]
        if b % 2: pat = [(0, 1., 1), (3, .7, 0), (6, .75, 0), (8, .95, 1), (12, .8, 0), (13, .65, 0), (14, .9, 0), (15, .8, 0)]
        if col: pat = [(0, 1., 1), (2, .6, 0), (3, .75, 0), (4, .8, 1), (6, .7, 0), (7, .8, 0), (8, 1., 1), (10, .65, 0), (11, .8, 0), (12, .8, 1), (14, .8, 0), (15, .85, 0)]
        for x, v, big in pat:
            if cut(x): continue
            f = R.odaiko if big else R.nagado
            s.add("odaiko" if big else "taiko", f(v * h.v(), idx=b * 7 + x, **(dict(f0=61, decay=.13) if big else dict(f0=(128, 108)[x % 2]))), s.t(b, x) + h.ms(1.), pan=0 if big else (.3 if x % 2 else -.3))
        for x in (range(16) if col else (1, 5, 9, 13) if full else ()):
            if not cut(x): s.add("shime", R.shime((.8 if x % 3 == 0 else .4) * h.v(.9, 1.05), idx=b * 3 + x, f0=390), s.t(b, x) + h.ms(1.2), pan=.2)
        # ---------------------------------------- bass
        if BASS[b]:
            for q, m in enumerate(BASS[b]):
                if m is None: continue
                held = q == 2 and BASS[b][3] is None
                for x, ln, v, up in ((.6, .9, .55, 0), (2, .95, 1., 0), (3, .85, .9, 12 if q % 2 else 0)):      # the first note speaks after the kick, never on it
                    if held and x == 2: ln = 1.0
                    mm = m + up if m + up <= 51 else m; t, d = s.t(b, q * 4 + x) + h.ms(.6), s.dur(b, q * 4 + x, ln) * .88
                    y = GW.bounce(mm, d, v, pop=bool(up), drive0=5.5, drive1=2.3, dtau=.06, lp=2600, glide_from=mm - 3 if x == 2 else None)
                    s.add("bass", y, t); s.note("bass", t, mm, d, v)
        # ---------------------------------------- shamisen
        if col:
            R.shami_phrase(s, "runs", [(k, 1, m, dict(v=ACC[k], art="bachi" if ACC[k] > .9 or k % 2 == 0 else "sukui")) for k, m in enumerate(RUNS[b - 4])], b, 1., pan=-.2, seed=6, layer="runs", hum=1.2)
            R.shami_phrase(s, "runs2", [(k, 1, m, dict(v=ACC[k], art="bachi" if k % 2 == 0 else "sukui")) for k, m in enumerate(RUNS[b - 4])], b, .8, pan=.35, seed=7, octave=-12, hum=2.2, late=.005)
        if TUNE[b]:
            g = gallop(TUNE[b])
            if not col:                                               # in the column the tune sinks to the low shamisen and bass
                R.shami_phrase(s, "lead", g, b, 1.0, pan=-.1, seed=1, layer="lead", hum=1.2)
                R.shami_phrase(s, "lead2", g, b, .9, pan=.32, seed=2, late=.006, hum=2.2)
            R.shami_phrase(s, "low", g, b, 1.0, pan=0., seed=3, octave=-12, hum=1.6, bright=.85)
            if b == 6 : R.shami_phrase(s, "high", g, b, .9, pan=.15, seed=4, octave=12, real=.6)
    # -------------------------------------------- the chant (a second hook)
    for b, x, k, v in ((0, 4, "ha", .8), (0, 12, "oh", .8), (1, 4, "ha", .8), (1, 12, "ha", 1.), (1, 14, "oh", 1.), (2, 4, "ha", .8), (2, 12, "oh", .8), (3, 4, "ha", .8), (3, 12, "ha", 1.), (3, 14, "ha", 1.),
                       (4, 0, "ha", 1.), (4, 4, "oh", .9), (4, 8, "ha", 1.), (4, 12, "oh", .9), (5, 0, "ha", 1.), (5, 4, "oh", .9), (5, 8, "ha", 1.), (5, 11, "oh", .8), (5, 14, "ha", 1.),
                       (6, 0, "ha", 1.), (6, 4, "oh", .85), (6, 8, "ha", .9), (6, 12, "oh", .9)): H(b, x, k, v, pitch=118 if k == "ha" else 104)
    for b, x, m, v in ((0, 0, 86, .8), (1, 12, 91, 1.), (1, 14, 86, .8), (3, 12, 93, 1.), (3, 14, 91, .85), (4, 0, 86, .9), (5, 14, 93, .8), (5, 15, 94, .8), (6, 0, 86, .9), (6, 12, 93, .8)):
        s.add("katana", R.katana(v, m, idx=b * 16 + x, ring=.26), s.t(b, x), pan=-.35 if x % 8 else .3); s.cue(s.t(b, x), "KATANA", "clash", 2)
    # -------------------------------------------- bar 8: all together, on the gallop
    def tutti(t, root, tops, v, d, k, voice="ha"):
        s.add("bass", GW.bounce(root, d, v, drive0=5.5, drive1=2.4, lp=2600), t); s.note("bass", t, root, d, v)
        for j, m in enumerate(tops):
            for tr, sd, pn in (("lead", 1, -.1), ("lead2", 2, .3), ("low", 3, 0.)): s.add(tr, R.shamisen(m - 12 * (tr == "low"), d * 1.1, v, seed=700 + k * 10 + j + sd * 50), t - R.LEAD + .005 * j, pn)
        s.add("odaiko", R.odaiko(v, f0=61, idx=k), t)
        R.shout(s, t, voice, v, seed=400 + k, men=20, pitch=116, dur=min(d, .2))
    for x, r, tp, k in ((0, 43, (79,), "ha"), (2, 43, (79,), None), (3, 43, (79,), None), (4, 39, (75,), "oh"), (6, 39, (75,), None), (7, 39, (75,), None)):
        t = s.t(7, x)
        if k: tutti(t, r, tp + (tp[0] + 12,), 1., s.dur(7, x, 1.8), x, k)
        else:
            s.add("bass", GW.bounce(r, s.dur(7, x, .85), .95, drive0=5.5, drive1=2.3, lp=2600), t); R.shami_phrase(s, "lead", [(x, 1, tp[0], dict(v=.85))], 7, 1., pan=-.1, seed=9); R.shami_phrase(s, "low", [(x, 1, tp[0], dict(v=.85))], 7, 1., seed=10, octave=-12)
    for x, r, tp in ((8, 33, (69, 81)), (11, 34, (70, 82))):
        t = s.t(7, x); tutti(t, r, tp, 1., .17, 50 + x); s.add("kick", Z.kick_l(1., idx=x, frame=.35, **KICK), t); s.kicks.append(t); claps(s, t, .9, x)
    for x, v in ((12, .5), (13, .65), (14, .8), (15, 1.)): s.add("taiko", R.nagado(v, f0=(108, 115, 122, 130)[x - 12], idx=x), s.t(7, x))
    s.stop_marks = []
    tf = s.final_t = s.t(8, 0)
    s.add("kick", Z.kick_l(1., idx=99, frame=.4, **KICK), tf); s.kicks.append(tf); tutti(tf, 38, (74, 81, 86), 1., .5, 99); s.add("boots", Z.stomps(1., idx=99, n=9, spread_ms=14, width=1.), tf)
    s.add("katana", R.katana(1., 86, idx=99, ring=.45), tf); s.add("crash", I.crash(.6, 1, length=.9), tf)
    for b in (0, 4, 6): s.add("crash", I.crash(.7, b, length=1.0), s.t(b, 0))
    phone_bass(s)
    level(s, crest=dict(kick=17, bass=12, clap=15, taiko=15, odaiko=14, boots=15, lead=13, vox=13))
    return s


MIX = {
    "kick": dict(g=0., hp=34, eq=((62, 1., 1.), (360, 1.2, -2.5))),
    "bassmid": dict(g=-9.5, sc=5., rel=.075), "bass": dict(g=.3, sc=4.5, rel=.075, eq=((800, 1.1, 2.5), (230, 1., -1.5))),
    "odaiko": dict(g=-2.0, room=-13, hp=92, sc=1.5, rel=.05, eq=((300, 1., -1.5),)), "taiko": dict(g=-3., room=-13, hp=75),
    "boots": dict(g=-7., room=-13, hp=90, lp=6500),
    "lead": dict(degrit=8, g=0., room=-16, plate=-21, hp=200, eq=((1300, .8, 1.5), (3600, .8, -3.))), "lead2": dict(degrit=7, g=-7., room=-14, hp=260), "low": dict(degrit=7, g=-3.5, room=-16, hp=140, eq=((900, .9, 1.5),)),
    "high": dict(degrit=6, g=-9., plate=-15, hp=500), "runs": dict(degrit=7, g=1.2, room=-15, plate=-19, hp=250, eq=((1500, .8, 1.),)), "runs2": dict(degrit=6, g=-6., room=-15, hp=200),
    "clap": dict(g=-5.5, room=-14, plate=-19, hp=220), "hat": dict(g=-15., hp=5000, lp=12500), "ka": dict(g=-12., room=-14, plate=-19, hp=400), "shime": dict(g=-12., room=-15, hp=250),
    "katana": dict(g=-9., plate=-16, dly=-22, hp=1100), "vox": dict(g=-2.3, plate=-15, hp=120, eq=((3200, .8, -3.), (220, 1., 1.5))), "crash": dict(g=-16., hall=-18, lp=10000),
}
DELAY = .75 * 60 / BPM
