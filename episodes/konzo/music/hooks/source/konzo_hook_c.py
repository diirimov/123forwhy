"""HOOK C - THE UNEXPECTED HIT.  130 BPM, D minor (harmonic minor / Hijaz colour), straight-ish 16ths (0.52).

Identity: a BALKAN BRASS BAND playing over a BRAZILIAN BAILE-FUNK groove. No four-on-the-floor: the kick and
an 808 sub play the tamborzao-style 3-3-4-3-3 figure (steps 0 3 6 10 13), real claps on 2 and 4, congas, bongos,
darbuka and agogo in between. Every horn is a real recording (VSCO-2 CE, CC0): two trumpets in thirds, two
trombones, tuba, clarinet.

The hook is a CALL and an ECHO:
        steps    0~~   3~~   6~~   8   9   10~~  12  13  14~~
  call  tpt 1    A4    Bb4   A4    C#5 D5  E5    D5  C#5 D5      (Dm)   the neighbour Bb on the tresillo, then
        tpt 2    F4    G4    F4    A4  Bb4 C#5   Bb4 A4  Bb4            a quick turn around D with the C#
  echo  trombones the same figure a fifth lower in G harmonic minor:  D Eb D F# G A G F# G   (Gm)
  call' tpt 1/2  bar 3 climbs: A Bb A C# D E F G~ F E  over A7 (the b9 and b13 of the dominant: Hijaz)
  bar 4          the band HITS Dm, a trombone FALLS (the 'wah' gag), the tuba walks up A Bb B C# into bar 5.

bars (1-based)
  1-4   HOOK      call / echo / call' / hit + fall; kick-808 tamborzao, claps, congas, shaker from sample 0.
  5-8   ANSWER    the clarinet doubles the call an octave up and the echo two octaves up, agogo enters.
                  Bar 8: hit, tresillo stabs, then a TWO-BEAT STOP: only the clarinet runs up A Bb C# D E F G G#.
  9-10  TUTTI     the whole band in octaves (clarinet / trumpets / trombones), bar 10 climbs on A7.
  11    FINAL HIT D MAJOR (the Picardy third F# on top: a surprise sunrise), then the trombone falls off it.
"""
import numpy as np
import instruments as I
import gw_inst as GW
import kz_inst as K
from parts import Human
from kz_song import Song

BPM = 130
NBARS = 10
PLAN = ["Dm", "Gm", "A7", "Dm", "Dm", "Gm", "A7", "Dm", "Dm", "A7"]
ROOT_T = {"Dm": 50, "Gm": 43, "A7": 45}               # tuba roots: D3 G2 A2
FIFTH_T = {"Dm": 45, "Gm": 50, "A7": 52}              # A2 D3 E3
SCALE = (2, 4, 5, 7, 9, 10, 13)                        # D harmonic minor pitch classes (13 = C#)
HMIN_D = [p % 12 for p in SCALE]
# the call (step, len16, midi) - trumpet 1
CALL = [(0, 2, 69), (3, 2, 70), (6, 2, 69), (8, 1, 73), (9, 1, 74), (10, 2, 76), (12, 1, 74), (13, 1, 73),
        (14, 2, 74)]
CALL3 = [(0, 2, 69), (3, 2, 70), (6, 2, 69), (8, 1, 73), (9, 1, 74), (10, 1, 76), (11, 1, 77), (12, 2, 79),
         (14, 1, 77), (15, 1, 76)]
ECHO = [(x, ln, m - 7) for x, ln, m in CALL]           # a fifth lower (G harmonic minor: D Eb D F# G A G F# G)
CALL_VEL = (0.95, 0.85, 0.9, 0.8, 0.82, 0.95, 0.8, 0.78, 0.9, 0.86)
KW = dict(tune=55.0, start=260.0, p_tau=0.012, hold=0.012, decay=0.07, click=0.3, knock=0.32, knock_hz=1800.0,
          drive=2.2, length=0.3)
KICK_STEPS = (0, 3, 6, 10, 13)
KICK_VEL = (1.0, 0.86, 0.92, 0.96, 0.86)


def third_below(m, scale=HMIN_D):
    """the diatonic third below m in the given harmonic-minor scale (two scale steps down)."""
    pcs = sorted(set(scale))
    k = 0
    q = m
    while k < 2:
        q -= 1
        if q % 12 in pcs:
            k += 1
    return q


HMIN_G = [(p + 5) % 12 for p in SCALE]                 # G harmonic minor (for the echo)


def build():
    s = Song("KONZO_C_THE_UNEXPECTED_HIT", "THE UNEXPECTED HIT", BPM, length=NBARS * 4 * 60 / BPM + 0.95,
             swing=0.52, key="D minor (Dm Gm A7; harmonic minor, Hijaz on A7; Picardy D major final)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    s.chord(NBARS, 0, "D")
    s.section(0, "hook", "trumpet call / trombone echo / call' / band hit + trombone fall; baile groove from 0")
    s.section(4, "answer", "clarinet doubles call and echo, agogo; bar 8: two-beat stop with a clarinet run")
    s.section(8, "tutti", "the whole band in octaves; bar 10 climbs on A7")
    s.section(NBARS, "final_hit", "D major (Picardy) final hit, trombone fall")
    hum = Human(11)
    stop = lambda b, x: b == 7 and x >= 8                 # bar 8 beats 3-4: the stop

    # ------------------------------------------------------------------ groove: kick + 808 + claps + percussion
    for b, c in enumerate(PLAN):
        h = Human(b * 37 + 1)
        nxt = PLAN[b + 1] if b + 1 < NBARS else "Dm"
        for x, v in zip(KICK_STEPS, KICK_VEL):
            if stop(b, x) or (b in (3,) and x == 13):
                continue
            t = s.t(b, x)
            s.add("kick", I.kick(v, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            if stop(b, x):
                continue
            t = s.t(b, x) + h.ms(0.6)
            v = (0.9 if b < 4 else 1.0) * h.v(0.94, 1.0)
            s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.08, tone=1300, synth=0.35, real=1.0), t)
            for k, (off, pan) in enumerate(((0.006, -0.35), (0.013, 0.35), (0.019, 0.0))):
                s.add("palmas", I.S.hit("clap_solo", b * 7 + x + k * 13, 0.7 * v * h.v(0.9, 1.05)), t + off, pan=pan)
        if b >= 4 and not b == 7:                       # a 16th clap pickup into the next bar
            s.add("palmas", I.S.hit("clap_solo", 200 + b, 0.45), s.t(b, 15) + h.ms(1.0), pan=0.2)
        # congas / bongos / darbuka between the kicks
        pat = [(2, "conga_m", 0.5), (7, "conga", 0.62), (9, "quinto", 0.45), (11, "conga", 0.66),
               (14, "tumba", 0.7), (15, "tumba", 0.48)]
        for x, nm, v in pat:
            if stop(b, x):
                continue
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.4), s.t(b, x) + h.ms(2.0),
                  pan={"conga": -0.2, "conga_m": -0.2, "quinto": 0.3, "tumba": -0.4}[nm])
        for x in (1, 5, 8, 9, 13):
            if stop(b, x):
                continue
            nm, v = ("bongo_h", 0.5) if x == 8 else ("bongo_hm", 0.34)
            s.add("bongo", GW.perc(nm, v * h.v(0.88, 1.06), idx=b * 5 + x, length=0.25), s.t(b, x) + h.ms(2.0),
                  pan=0.35)
        for x, nm, v in ((0, "darbuka_doum", 0.5), (6, "darbuka", 0.4), (11, "darbuka", 0.35), (14, "darbuka", 0.3)):
            if stop(b, x):
                continue
            s.add("darbuka", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 4 + x, length=0.3), s.t(b, x) + h.ms(1.5),
                  pan=0.15)
        for x in range(16):                           # shaker 16ths
            if stop(b, x):
                break
            v = (0.5, 0.25, 0.4, 0.3)[x % 4]
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(2.0), pan=-0.3)
        if b >= 4:                                     # agogo (two-tone bell): the Brazilian answer to the horns
            for x, nm, v in ((0, "agogo_lo", 0.5), (2, "agogo_hi", 0.42), (5, "agogo_hi", 0.4), (8, "agogo_lo", 0.45),
                             (11, "agogo_hi", 0.4), (14, "agogo_hi", 0.46)):
                if stop(b, x):
                    continue
                s.add("agogo", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 6 + x, length=0.35), s.t(b, x) + h.ms(1.5),
                      pan=0.3)
        # ---- tuba + 808 on the 3-3-4-3-3 figure
        r, f5 = ROOT_T[c], FIFTH_T[c]
        nr = ROOT_T[nxt]
        appr = nr - 1 if nr - 1 >= 40 else nr + 1
        line = [(0, 3, r, 1.0), (3, 3, r, 0.86), (6, 4, f5, 0.92), (10, 3, r, 0.95), (13, 3, appr, 0.86)]
        if b == 3:                                     # bar 4: hit, then the tuba walk-up A Bb B C# into bar 5
            line = [(0, 3, 50, 1.0), (12, 1, 45, 0.86), (13, 1, 46, 0.88), (14, 1, 47, 0.9), (15, 1, 49, 0.94)]
        if b == 7:                                     # bar 8: hit + tresillo stabs, then the stop
            line = [(0, 3, 50, 1.0), (3, 3, 50, 0.86), (6, 2, 45, 0.92)]
        for x, ln, m, v in line:
            t = s.t(b, x) + h.ms(3.0)                  # the tuba player sits a hair behind the 808
            d = s.dur(b, x, ln) * 0.82
            s.add("tuba", K.tuba(m, d, v, idx=b * 16 + x), t)
            s.note("tuba", t, m, d, v)
            t8 = s.t(b, x)
            s.add("808", K.sub808(m - 12, s.dur(b, x, ln) * 0.9, 0.9 * v, drop=5.0, drive=1.5), t8)
            s.note("808", t8, m - 12, s.dur(b, x, ln) * 0.9, 0.9 * v)

    # ------------------------------------------------------------------ brass: call / echo / hits / falls
    def horn_line(b, events, inst, voices, vel_scale=1.0, lay=0.004, pan=0.0, track=None, scale=HMIN_D):
        """events (step, len16, midi); voices: offsets in octaves (0 = as written) or 'third' (the 3rd below)."""
        for k, (x, ln, m) in enumerate(events):
            t0 = s.t(b, x) + lay + hum.ms(2.5)
            d = s.dur(b, x, ln) * (0.62 if ln == 1 else 0.82)
            v = CALL_VEL[k % len(CALL_VEL)] * vel_scale
            for vo in voices:
                mm = third_below(m, scale) if vo == "third" else m + 12 * vo
                tt = t0 + (0.007 if vo == "third" else 0.0) + hum.ms(1.5)
                if inst == "tpt":
                    y = K.trumpet(mm, d, v, idx=b * 31 + x + (7 if vo == "third" else 0))
                elif inst == "tbn":
                    y = K.trombone(mm, d, v, idx=b * 31 + x + (3 if vo else 0))
                else:
                    y = K.clarinet_s(mm, d, v, idx=b * 31 + x)
                p = pan + (0.18 if vo == "third" else (-0.12 if vo else 0.0))
                s.add(track or inst, y, tt, pan=p)
                s.note(track or inst, tt, mm, d, v)

    for b, c in enumerate(PLAN):
        if b in (0, 4):                                # the call
            horn_line(b, CALL, "tpt", (0, "third"), pan=-0.1)
            if b == 4:
                horn_line(b, CALL, "clar", (1,), vel_scale=0.85, pan=0.25)
        elif b in (1, 5):                              # the echo on the trombones (octaves), clarinet 2 oct up
            horn_line(b, ECHO, "tbn", (-1, 0), vel_scale=0.95, lay=0.006, pan=0.12, scale=HMIN_G)
            if b == 5:
                horn_line(b, ECHO, "clar", (1,), vel_scale=0.8, pan=0.25, scale=HMIN_G)
        elif b in (2, 6):                              # call' climbing on A7
            horn_line(b, CALL3, "tpt", (0, "third"), pan=-0.1)
            if b == 6:
                horn_line(b, CALL3, "clar", (1,), vel_scale=0.85, pan=0.25)
        elif b == 8:                                   # tutti call
            horn_line(b, CALL, "tpt", (0, "third"), vel_scale=1.05, pan=-0.1)
            horn_line(b, CALL, "clar", (1,), vel_scale=0.9, pan=0.25)
            horn_line(b, CALL, "tbn", (-1,), vel_scale=0.95, pan=0.12)
        elif b == 9:                                   # tutti call' on A7
            horn_line(b, CALL3, "tpt", (0, "third"), vel_scale=1.05, pan=-0.1)
            horn_line(b, CALL3, "clar", (1,), vel_scale=0.9, pan=0.25)
            horn_line(b, CALL3, "tbn", (-1,), vel_scale=0.95, pan=0.12)
    # bar 4 and bar 8: the band HIT on Dm
    for b in (3, 7):
        t = s.t(b, 0) + 0.004
        d = s.dur(b, 0, 2) * 0.8
        for m, inst, p in ((74, "tpt", -0.1), (69, "tpt", 0.1), (62, "tbn", 0.15), (53, "tbn", -0.15)):
            y = K.trumpet(m, d, 1.0, idx=900 + b + m) if inst == "tpt" else K.trombone(m, d, 1.0, idx=900 + b + m)
            s.add(inst, y, t + hum.ms(2.0), pan=p)
            s.note(inst, t, m, d, 1.0)
        if b == 7:
            s.add("clar", K.clarinet_s(81, d, 0.9, idx=907), t, pan=0.25)
    # bar 4: the trombone FALL (the 'wah'), then trumpet stabs on 8 and 10
    t = s.t(3, 4) + 0.01
    s.add("tbn_fall", K.trombone(62, 0.75, 0.95, idx=1, fall=True), t, pan=0.1)
    s.note("tbn_fall", t, 62, 0.75, 0.95)
    s.cue(t, "FALL", "bar 4: the trombone falls off the band hit", 3)
    for x in (8, 10):
        tt = s.t(3, x) + 0.004
        for m, p in ((74, -0.1), (69, 0.1)):
            s.add("tpt", K.trumpet(m, s.dur(3, x, 1) * 0.6, 0.85, idx=950 + x + m), tt + hum.ms(2.0), pan=p)
            s.note("tpt", tt, m, s.dur(3, x, 1) * 0.6, 0.85)
    # bar 8: tresillo stabs on 3 and 6, then the clarinet runs into the tutti through the stop
    for x in (3, 6):
        tt = s.t(7, x) + 0.004
        for m, inst, p in ((74, "tpt", -0.1), (69, "tpt", 0.1), (57, "tbn", 0.15)):
            d = s.dur(7, x, 2) * 0.6
            y = K.trumpet(m, d, 0.9, idx=960 + x + m) if inst == "tpt" else K.trombone(m, d, 0.9, idx=960 + x)
            s.add(inst, y, tt + hum.ms(2.0), pan=p)
            s.note(inst, tt, m, d, 0.9)
    for k, m in enumerate((69, 70, 73, 74, 76, 77, 79, 80)):     # A4 Bb4 C#5 D5 E5 F5 G5 G#5 -> A5 on bar 9
        tt = s.t(7, 8 + k) + hum.ms(1.0)
        d = s.dur(7, 8 + k, 1) * 0.8
        v = 0.7 + 0.035 * k
        s.add("clar", K.clarinet_s(m, d, v, idx=980 + k), tt, pan=0.0)
        s.note("clar", tt, m, d, v)
    s.cue(s.t(7, 8), "STOP", "bar 8 beats 3-4: two-beat stop, only the clarinet runs up into the tutti", 3)
    s.cue(0.0, "HOOK", "trumpet call A4 Bb4 A4 C#5 D5 E5 D5 C#5 D5 on the tresillo, from sample 0", 3)
    s.cue(s.t(1, 0), "ECHO", "bar 2: the trombones echo the call a fifth lower", 2)
    s.cue(s.t(2, 10), "CLIMB", "bar 3: the call climbs to G5 over A7 (Hijaz)", 2)
    s.cue(s.t(4, 0), "CLARINET", "bar 5: the clarinet doubles the call an octave up; agogo enters", 2)

    # ------------------------------------------------------------------ crashes, the tutti, the final hit
    s.add("crash", I.crash(0.4, idx=2), 0.0)
    s.add("crash", I.crash(0.5, idx=4), s.t(4, 0))
    s.add("crash", I.crash(0.8, idx=6), s.t(8, 0))
    s.add("impact", I.sub_boom(0.5, f0=95, f1=47), s.t(8, 0))
    s.cue(s.t(8, 0), "TUTTI", "bar 9: the whole band in octaves", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", I.kick(1.0, **KW), tf)
    s.kicks.append(tf)
    s.add("impact", I.sub_boom(0.6, f0=95, f1=47), tf)
    s.add("crash", I.crash(0.85, idx=8), tf)
    s.add("clap", I.clap(1.0, idx=990, tail=0.12, tone=1300, synth=0.35, real=1.0), tf + 0.002)
    for k, (off, pan) in enumerate(((0.006, -0.35), (0.013, 0.35), (0.019, 0.0))):
        s.add("palmas", I.S.hit("clap_solo", 300 + k, 0.8), tf + off, pan=pan)
    d = 0.85
    for m, inst, p in ((78, "tpt", -0.1), (74, "tpt", 0.1), (81, "clar", 0.25), (57, "tbn", 0.15),
                       (50, "tbn", -0.15)):
        if inst == "tpt":
            y = K.trumpet(m, d, 1.0, idx=990 + m, long=True)
        elif inst == "clar":
            y = K.clarinet_s(m, d, 0.95, idx=990, long=True)
        else:
            y = K.trombone(m, d, 1.0, idx=990 + m)
        s.add(inst, y, tf + 0.004 + hum.ms(2.0), pan=p)
        s.note(inst, tf, m, d, 1.0)
    s.add("tuba", K.tuba(38, 0.8, 1.0, idx=991), tf + 0.003)
    s.note("tuba", tf, 38, 0.8, 1.0)
    s.add("808", K.sub808(38, 0.75, 0.9, drop=5.0, drive=1.5), tf)
    s.add("tbn_fall", K.trombone(62, 0.6, 0.7, idx=2, fall=True), tf + s.dur(NBARS, 0, 3), pan=0.1)
    s.add("conga", GW.perc("tumba", 0.8, idx=5, length=0.6), tf + 0.004, pan=-0.4)
    s.cue(tf, "FINAL", "final hit: D MAJOR (Picardy F# on top), the trombone falls off it", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-0.5, hp=45, eq=((120, 1.0, 1.0), (2500, 1.0, 2.0))),
    "808": dict(g=-5.0, hp=32, eq=((300, 1.0, -2.0),)),
    "tuba": dict(g=-8.5, room=-16, hp=55, eq=((180, 1.0, 1.0), (900, 1.0, 1.5))),
    "tpt": dict(g=-15.0, room=-13, plate=-18, hp=180, lp=10000, eq=((1400, 1.0, 1.0), (4500, 1.0, -1.5))),
    "tbn": dict(g=-15.0, room=-13, plate=-19, hp=90, lp=9000, eq=((300, 1.0, -1.0), (1200, 1.0, 1.5), (3800, 1.0, -2.0))),
    "tbn_fall": dict(g=-15.0, room=-13, plate=-18, hp=90),
    "clar": dict(g=-17.5, room=-13, plate=-17, hp=200, eq=((2500, 1.0, 1.0),)),
    "clap": dict(g=-8.0, room=-15, plate=-18, eq=((2200, 1.0, 1.5),)),
    "palmas": dict(g=-11.0, room=-14, hp=450),
    "conga": dict(g=-10.0, room=-15, hp=100, eq=((230, 1.0, -2.0), (2500, 1.0, 1.0))),
    "bongo": dict(g=-14.0, room=-15, hp=250),
    "darbuka": dict(g=-14.0, room=-16, hp=150),
    "agogo": dict(g=-17.0, room=-16, hp=500, lp=10000),
    "shaker": dict(g=-14.0, hp=3000, lp=11000),
    "crash": dict(g=-17.0, hall=-18, lp=11000),
    "impact": dict(g=-10.0),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.2
