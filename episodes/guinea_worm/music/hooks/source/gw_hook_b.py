"""HOOK B - CURSED WATER.  132 BPM, F minor with the Neapolitan (Gb), 16th swing 0.60 (a strong, lazy shuffle).

Identity: the WATER plays the hook. Tuned water drops (a bubble model whose pitch closes up onto the note, the
'plink' everyone hears as water) fall in dotted 8ths, 3+3+3+3+4, against a four-on-the-floor kick: a drip that
keeps crossing the beat and lands every bar on a deep 'BLOOP'. A thumb piano doubles the drops an octave below,
so the tune has a body on any speaker.
        bar 1  Fm   C6 . . Ab5 . . Bb5 . . G5 . . F5 (BLOOP F3) . . .     falling thirds: C-Ab, Bb-G, F
        bar 2  Db   C6 . . Ab5 . . Bb5 . . Gb5 . . F5 (BLOOP Db3)         the G turns Gb: the curse creeps in
        bar 3  Bbm  Db6 . . Bb5 . . C6 . . Ab5 . . F5 (BLOOP Bb2)
        bar 4  Gb   Db6 . . Bb5 . . C6 . . Ab5 . . Gb5 (BLOOP Db3)        C over Gb: the tritone, unsettling
  * Harmony i - VI - iv - bII (Fm Db Bbm Gb): the roots SINK by thirds and a semitone, the bass rolls down with
    them; the Neapolitan Gb is the 'wrong' chord that makes it uneasy.
  * Groove: tropical. Over the four-on-the-floor kick a rim + soft clap plays the dembow cells (3, 6, 11, 14), the
    deep rolling bass rides the same cells (so drips, bass and rim share one 3+3+2 grid), a strongly swung
    shaker, a conga tumbao, cajon ghosts, tiny high drops as a 'rain' hi-hat.
  * Voices (real CC0 recordings): a sung 'ah' cut into fragments, tuned low (C4, Ab3, Db4, Bb3) and thrown into
    a ping-pong echo after the bloops: mysterious fragments, never a lyric. A crowd 'ooh' reversed into a swell
    pulls into bars 3 and 5 and into the final push.

bars (1-based)  1    the drip hook from sample 0, kick, rolling bass, rim/clap cells, shaker (narration bed)
                2    beat 4 STOP: only the bloop and an echoing 'ah' fragment (water alone)
                3    title accent: crash + sub, congas + rain enter; Bbm drip line
                4    Gb (the Neapolitan), 'ah' fragments answer; reversed 'ooh' into bar 5
                5    the drips doubled by a plucked string (glassy), bongos; the kalimba answers the bloop
                6    a ripple before the bloop (Gb . Gb Ab | F); the 'ah' answer in two voices
                7    Bbm: the drops in two-part harmony, the kalimba in octaves and answering: the fullest bar
                8    Gb, a 32nd-note drip run, and the final PUSH on the '&' of 4 (14.318 s): F minor, bloop, crash,
                     ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import gw_inst as G
import gw_vox as V
import ss_inst as X
from parts import Human
from cp_song import Song

F2, DB2, BB1, GB1 = 41, 37, 34, 30
PLAN = ["Fm", "Db", "Bbm", "Gb", "Fm", "Db", "Bbm", "Gb"]
ROOT = {"Fm": F2, "Db": DB2, "Bbm": BB1, "Gb": GB1}
# the drip line: (step, midi) on 0, 3, 6, 9 and the long drop on 12 (with the bloop on the chord root)
DRIP = {"Fm": [84, 80, 82, 79, 77], "Db": [84, 80, 82, 78, 77], "Bbm": [85, 82, 84, 80, 77],
        "Gb": [85, 82, 84, 80, 78]}
# the bloop on the root, except on Gb: the bass already plays its leading note F2 on the '&' of 4 there, so the
# bloop sits on the fifth (Db3) and no semitone rubs in the bass register
BLOOP = {"Fm": 53, "Db": 49, "Bbm": 46, "Gb": 49}
PAD = {"Fm": [53, 56, 60, 65], "Db": [49, 53, 56, 60], "Bbm": [53, 58, 61, 65], "Gb": [54, 58, 61, 66]}
# the 'rain' hi-hat drops: chord tones only, around C7
RAIN = {"Fm": [92, 96, 101, 104], "Db": [92, 97, 101, 104], "Bbm": [94, 97, 101, 106], "Gb": [94, 97, 102, 106]}
# bars 5 and 7: the kalimba answers the bloop on the swung 16ths 13-15 (an echo of the falling thirds)
KAL_ANSWER = {4: [72, 68, 67], 6: [73, 70, 68]}
# bar 7: a second drop voice under the drip line (chord tones of Bbm)
HARM7 = [82, 77, 80, 77, 73]
KW = dict(tune=51.9, start=190, p_tau=0.026, hold=0.055, decay=0.19, drive=1.7, click=0.16, knock=0.12,
          knock_hz=1400)


def build():
    s = Song("GUINEA_WORM_B_CURSED_WATER_15S", "CURSED WATER", 132, swing=0.60,
             key="F minor (i - VI - iv - bII: Fm Db Bbm Gb)", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    s.chord(7, 14, "Fm")
    s.section(0, "drip_hook", "tuned water drops 3+3+3+3+4 from sample 0, kalimba an octave below")
    s.section(1, "stop", "beat 4 STOP: the bloop and an echoing 'ah' alone")
    s.section(2, "groove", "title accent: crash + sub; congas, rain; Bbm")
    s.section(3, "neapolitan", "Gb (bII), 'ah' fragments; reversed 'ooh' into bar 5")
    s.section(4, "glass", "drips doubled by a plucked string; bongos; 'ah' in two voices")
    s.section(6, "octaves", "Bbm drip line in octaves, the fullest bar")
    s.section(7, "push", "Gb, drip run, final PUSH on the '&' of 4 onto Fm")
    t_end = s.t(7, 14)
    s.final_t = t_end

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else (14 if b == 7 else 16)
        hum = Human(b * 37 + 2)
        for x in (0, 4, 8, 12):
            if x < stop:
                t = s.t(b, x)
                s.add("kick", I.kick(1.0 if x % 8 == 0 else 0.95, **KW), t)
                s.kicks.append(t)
        # dembow cells: rim on 3, 6, 11, 14, a soft clap on the 6 and the 14
        for x, v in ((3, 0.75), (6, 1.0), (11, 0.75), (14, 1.0)):
            if x < stop:
                t = s.t(b, x) + hum.ms(1.5)
                s.add("rim", I.rim(v * hum.v(0.9, 1.03), idx=b * 4 + x), t, pan=0.15)
                if x in (6, 14):
                    s.add("clap", I.clap(0.8 * hum.v(0.92, 1.02), idx=b * 2 + x, tail=0.14, tone=1150), t)
        acc = [0.36, 0.5, 0.9, 0.55]
        for x in range(stop):
            s.add("shaker", I.shaker(acc[x % 4] * hum.v(0.88, 1.05), idx=b * 16 + x), s.t(b, x) + hum.ms(2.0),
                  pan=-0.35)
        for x, v in ((7, 0.5), (15, 0.6)):
            if x < stop:
                s.add("cajon", G.perc("cajon_ghost", v, idx=b * 2 + x, length=0.25, hp=150), s.t(b, x) + hum.ms(2),
                      pan=0.2)
        if b >= 2:
            # tumbao: heel/toe ghosts, slap on 2, two open tones on 4 and its '&'
            tb = [(0, "conga_m", 0.35), (2, "conga_m", 0.3), (4, "quinto_m", 0.7), (6, "conga_m", 0.3),
                  (8, "conga_m", 0.35), (10, "conga_m", 0.3), (12, "conga", 0.75), (14, "tumba", 0.85)]
            for k, (x, kd, v) in enumerate(tb):
                if x < stop:
                    s.add("conga", G.perc(kd, v * hum.v(0.9, 1.05), idx=b * 8 + k, length=0.4, hp=70),
                          s.t(b, x) + hum.ms(2.5), pan=0.4 if kd != "tumba" else -0.1)
            # rain: tiny high drops on the swung 16ths (a water hi-hat)
            rr = np.random.default_rng(500 + b)
            line = DRIP[PLAN[b]]
            for x in (2, 5, 7, 10, 13, 15):
                if x < stop and not (b == 7 and x > 10):     # bar 8: the drip run takes over the high register
                    cur = line[min(x // 3, 4)]                # the drip note sounding at this 16th
                    ok = [m for m in RAIN[PLAN[b]] if min((m - cur) % 12, (cur - m) % 12) > 1]
                    m = float(rr.choice(ok))
                    vr = 0.5 * rr.uniform(0.6, 1.0)
                    s.add("rain", G.drop(m, vr, size=0.45, rise=3, seed=900 + b * 16 + x,
                                         tick=0.15, second=0.1), s.t(b, x) + hum.ms(3),
                          pan=float(rr.uniform(-0.7, 0.7)))
                    s.note("rain", s.t(b, x), m, 0.05, vr)
        if b >= 4:
            for x, kd, v in ((1, "bongo_hm", 0.45), (2, "bongo_h", 0.7), (9, "bongo_hm", 0.45), (10, "bongo_l", 0.75),
                             (13, "bongo_h", 0.6)):
                if x < stop:
                    s.add("bongo", G.perc(kd, v * hum.v(0.9, 1.05), idx=b * 5 + x, length=0.3, hp=150),
                          s.t(b, x) + hum.ms(2), pan=0.5)
    s.cue(s.t(1, 12), "STOP", "the band stops: the bloop and an echoing 'ah' alone", 3)

    # ------------------------------------------------------------ deep rolling bass on the dembow cells
    for b, c in enumerate(PLAN):
        r = ROOT[c]
        hum = Human(b * 29 + 9)
        riff = [(3, 2, 0, 0.95), (6, 2, 0, 0.85), (9, 1, 12, 0.5), (10, 1, 0, 0.7), (11, 2, 7, 0.9),
                (14, 2, 12, 0.85)]
        if c == "Gb":
            riff = [(3, 2, 0, 0.95), (6, 2, 0, 0.85), (9, 1, 12, 0.5), (10, 1, 0, 0.7), (11, 2, 7, 0.9),
                    (14, 2, 11, 0.85)]            # F, the leading note back to the tonic
        if b == 1:
            riff = [x for x in riff if x[0] < 12]
        if b == 7:
            riff = [x for x in riff if x[0] < 12] + [(12, 1, 7, 0.75), (13, 1, 11, 0.8)]
        for st, ln, iv, v in riff:
            m = r + iv
            t = s.t(b, st) + hum.ms(1.0)
            d = s.dur(b, st, ln) * 0.9
            s.add("bass", G.deep_roll(m, d, v), t)
            s.note("bass", t, m, d, v)

    # ------------------------------------------------------------ the water hook
    for b, c in enumerate(PLAN):
        hum = Human(b * 13 + 5)
        notes = DRIP[c]
        steps = [0, 3, 6, 9, 12]
        if b == 7:
            steps = [0, 3, 6, 9]
        for k, st in enumerate(steps):
            m = notes[k]
            t = s.t(b, st) + hum.ms(1.5)
            last = st == 12
            v = (1.0 if k in (0, 4) else 0.82) * hum.v(0.94, 1.02)
            s.add("drip", G.drop(m, v, size=1.25 if last else 1.0, rise=4.5, seed=b * 16 + st), t,
                  pan=[-0.25, 0.25, -0.1, 0.2, 0.0][k])
            s.note("drip", t, m, s.dur(b, st, 4 if last else 3), v)
            # the thumb piano an octave below: the tune's body
            km = m - 12
            s.add("kalimba", G.kalimba(km, s.dur(b, st, 4 if last else 3), v * 0.85, kind="tz"), t + 0.003,
                  pan=-0.15)
            s.note("kalimba", t, km, s.dur(b, st, 3), v * 0.85)
            if b >= 4:      # bars 5-8: a glassy plucked string an octave ABOVE the kalimba (= the drops' octave)
                s.add("pluck", X.ks_string(m, s.dur(b, st, 2), 0.6 * v, t60=0.7, bright=0.82, pick_pos=0.12,
                                           pick_tone=5000, seed=b * 16 + st), t + 0.006, pan=0.35)
                s.note("pluck", t, m, s.dur(b, st, 2), 0.6 * v)
            if b == 6:      # bar 7: the drops in two-part harmony (a second, smaller drop under each one)
                hm = HARM7[k]
                s.add("drip", G.drop(hm, 0.62 * v, size=0.9 if not last else 1.1, rise=4.0, seed=600 + st),
                      t + 0.009, pan=-[-0.25, 0.25, -0.1, 0.2, 0.0][k])
                s.note("drip", t, hm, s.dur(b, st, 3), 0.62 * v)
            if b == 6:      # bar 7: octaves
                s.add("kalimba", G.kalimba(km - 12, s.dur(b, st, 3), v * 0.6, kind="tz"), t + 0.005, pan=0.15)
            if last:
                s.add("bloop", G.drop(BLOOP[c], 1.0, size=2.6, rise=5.0, seed=300 + b, tick=0.1, second=0.12), t)
                s.note("bloop", t, BLOOP[c], 0.45, 1.0)
    # bar 6: a ripple before the bloop (Gb . Gb Ab | F): an echo drop and a grace drop
    for st, m, v in ((10, 78, 0.5), (11, 80, 0.62)):
        s.add("drip", G.drop(m, v, size=0.85, seed=650 + st), s.t(5, st), pan=0.3)
        s.note("drip", s.t(5, st), m, s.s16, v)
    # bars 5 and 7: the kalimba answers the bloop
    for b, ms in KAL_ANSWER.items():
        hum = Human(b * 5 + 300)
        for k, m in enumerate(ms):
            t = s.t(b, 13 + k) + hum.ms(2.0)
            v = (0.62, 0.55, 0.6)[k] * hum.v(0.94, 1.03)
            s.add("kalimba", G.kalimba(m, s.dur(b, 13 + k, 1) * 1.4, v, kind="tz"), t, pan=0.2)
            s.note("kalimba", t, m, s.dur(b, 13 + k, 1), v)
    s.cue(s.t(4, 13), "ANSWER", "the kalimba answers the bloop (bars 5 and 7)", 1)
    # bar 8: a 32nd drip run falling into the push
    run = [89, 87, 84, 82, 80, 77]
    for k, m in enumerate(run):
        st = 10.5 + k * 0.5
        s.add("drip", G.drop(m, 0.55 + 0.06 * k, size=0.8, seed=700 + k), s.t(7, st), pan=0.5 - 0.2 * k)
        s.note("drip", s.t(7, st), m, s.s16 / 2, 0.55 + 0.06 * k)
    s.cue(0.0, "HOOK", "the drip hook starts at sample 0", 3)
    s.cue(s.t(0, 12), "BLOOP", "the deep bloop on beat 4 of every bar", 2)
    s.cue(s.t(7, 10.5), "fill", "32nd-note drip run into the final push", 2)

    # ------------------------------------------------------------ dark pad (from bar 3, low)
    for b in range(2, 8):
        c = PLAN[b]
        ln = 10 if b == 7 else 16           # bar 8: the pad clears before the drip run falls onto F
        s.add("pad", I.pad(PAD[c], s.dur(b, 0, ln) * 0.97, 0.5, cutoff=900, attack=0.15, release=0.4,
                           seed=b * 3), s.t(b, 0))
        for m in PAD[c]:
            s.note("pad", s.t(b, 0), m, s.dur(b, 0, ln) * 0.97, 0.5)

    # ------------------------------------------------------------ voices: sung 'ah' fragments, a reversed crowd 'ooh'
    def frag(bar, step, key, midi, gain, label=None):
        y = V.polish(V.voice(key, midi=midi), hp=150, presence=1.5, air=1.0)
        V.put(s, "vox_frag", y, s.t(bar, step), key, gain, label, 2 if label else 1)

    frag(1, 13, "chop_c", 60, 1.0, "the 'ah' fragment echoes alone in the stop")
    frag(1, 14.5, "chop_a", 56, 0.8)
    frag(3, 13, "chop_c", 61, 0.9, "'ah' fragment over the Neapolitan")
    frag(3, 14.5, "chop_a", 58, 0.75)
    # bars 6 and 8: the fragment doubled by a second 'ah' on F4 (the 3rd of Db, the major 7th of Gb)
    for bar, a, b_ in ((5, 60, 56), (7, 61, 56)):     # bar 8's last fragment falls on the Fm push: Ab3
        frag(bar, 13, "chop_c", a, 0.85, "'ah' fragments in two voices")
        frag(bar, 13, "chop_d", 65, 0.55)
        frag(bar, 14.5, "chop_a", b_, 0.7 if bar == 5 else 0.5)
    frag(7, 14, "chop_e", 65, 0.68, "the last 'ah' on the push")

    ooh = V.voice("ooh", shift=0.0)[::-1].copy()
    ooh = V.polish(ooh, hp=200, presence=1.0, air=1.5)
    for t_hit, gain in ((s.t(2, 0), 0.7), (s.t(4, 0), 0.85), (t_end, 0.9)):
        s.add("vox_swell", ooh * gain, t_hit - len(ooh) / 48000.0 + 0.01)
        s.cue(t_hit, "VOX", "reversed crowd 'ooh' swells into the downbeat", 1)

    # ------------------------------------------------------------ impacts and the final push
    t3 = s.t(2, 0)
    s.add("impact", I.sub_boom(0.75, f0=85, f1=42), t3)
    s.add("crash", I.crash(0.7, idx=3), t3)
    s.cue(t3, "HOOK", "title accent: crash + sub, full groove", 3)
    s.add("kick", I.kick(0.9, **KW), t_end)
    s.kicks.append(t_end)
    s.add("bass", G.deep_roll(F2, 0.6, 1.0, glide_from=F2 - 1), t_end)
    s.add("bloop", G.drop(41, 1.0, size=3.2, rise=6.0, seed=399, tick=0.1, second=0.12), t_end)
    s.add("drip", G.drop(84, 0.9, size=1.4, seed=398), t_end + 0.01, pan=-0.2)
    s.add("drip", G.drop(77, 0.8, size=1.4, seed=397), t_end + 0.02, pan=0.2)
    for k, m in enumerate((53, 56, 60, 65)):
        s.add("kalimba", G.kalimba(m, 0.65, 0.6, kind="tz"), t_end + 0.012 * k, pan=-0.15 + 0.1 * k)
    s.add("clap", I.clap(0.9, idx=77, tail=0.16, tone=1150), t_end)
    s.add("crash", I.crash(0.8, idx=8), t_end)
    s.add("impact", I.sub_boom(0.5, f0=85, f1=42), t_end)
    s.cue(t_end, "FINAL", "final push on the '&' of 4: F minor", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-3.0),
    "bass": dict(g=3.5, sc=4.0, rel=0.08, eq=((140, 0.9, -1.0), (280, 1.0, -3.0), (800, 1.0, 1.5))),
    "rim": dict(g=-6.0, room=-12, plate=-18),
    "clap": dict(g=-3.0, plate=-13, room=-14),
    "shaker": dict(g=-12.0, ld=2.0),
    "cajon": dict(g=-12.0, room=-14),
    "conga": dict(g=-12.0, room=-12, hp=70),
    "bongo": dict(g=-14.0, room=-12),
    "rain": dict(g=-12.0, plate=-14, hp=2000, ld=3.0),
    "drip": dict(g=-3.0, sc=1.5, rel=0.1, plate=-14, dly=-20, hp=250, eq=((1200, 0.9, 1.0),), tape=1.15, ld=3.0),
    "kalimba": dict(g=-4.0, sc=1.5, rel=0.1, room=-14, plate=-20, hp=140, ld=3.0),
    "pluck": dict(g=-7.0, plate=-16, hp=400, ld=3.0),
    "bloop": dict(g=-6.0, sc=2.0, rel=0.1, plate=-16, hp=90, ld=2.0),
    "pad": dict(g=-17.0, sc=5.0, rel=0.18, chorus=0.4, hall=-14, hp=250, ld=3.0),
    "vox_frag": dict(g=5.0, plate=-12, dly=-12, hp=150),
    "vox_swell": dict(g=0.0, plate=-13, hp=200),
    "impact": dict(g=-8.0),
    "crash": dict(g=-15.0, hall=-18),
}
DELAY = 0.75 * 60 / 132
FADE_OUT = 0.15
