"""KONZO V2 - A  VILLAGE DANCE.  134 BPM, D major (with a B-flat shadow), 16th swing 0.55.

Identity: the marimba CALLS and the village ANSWERS. A bright wooden marimba plays a playground figure
(sol-mi-sol-DO-la-sol) in a 3+3+2+2 accent with a quick pickup, and in the last beat of every bar the people
answer: stamping feet, hand claps, a gang "HEY!" (real recorded voices).
        steps   0 . . 3 . . 6 . 8 . 10 11 | 12 13 14 15
        marimba A5    F#5   A5  D6  B5 A5 |    STOMP STOMP   (odd bars)    "da . . da . . da . DI . da-da"
                                          | HEY!             (even bars)
The figure keeps its shape on every chord (D: A F# A D B A; G: B G B E C# B with a lydian C# wink; Bm: F# D F#
B G F#, the G a flicker of danger; Bb-A: F D F | A F# E, the shadow falling into the dominant): maximum
repetition, new colour. The bass doubles the marimba's 3+3 accents (root, octave pop, fifth) and rests under
the stamps so the floor is heard. A marimba-only song: no balafon.

FORM (11 bars + final hit, the full band from sample 0)
  1-4   HOOK        D | G | D | Bb-A. Kick + frame drum, organic claps on 2 and 4, shakers, cabasa, djembe and
                    tumba, an offbeat marimba comp. Answers: stomps (bars 1, 3), HEY (2, 4).
  5-8   AROUND THE  Bm | G | Em | A. The same figure on the relative minor, a kalimba starts bubbling.
        FIRE        Bar 8: the marimba ROLLS on A5, runs up B5 C#6 and the band STOPS on beat 3: only the
                    village is left - STOMP . STOMP . CLAP . CLAP.
  9-11  EVERYBODY   the payoff on the downbeat: the band crashes back with a gang HEY; a second, softer marimba
                    doubles the figure an octave below and the whole village claps the hook's 3+3+2 along.
                    Bar 10 walks down chromatically into the Bb-A shadow of bar 11.
  12    FINAL HIT   D major: a rolled marimba chord, bass, kick, stamps, claps and the last HEY.
"""
import numpy as np
import instruments as I
import gw_inst as GW
import kz2_inst as Z
import kz2_vox as V
from parts import Human
from kz_song import Song

BPM = 134
NBARS = 11
PLAN = ["D", "G", "D", "Bb-A", "Bm", "G", "Em", "A", "D", "G", "Bb-A"]
STOP_BAR = 7                       # bar 8 (0-based 7): the band stops on beat 3
# the marimba hook on each chord: (step, len16, midi, vel)
HOOK = {
    "D": [(0, 3, 81, 1.0), (3, 3, 78, 0.88), (6, 2, 81, 0.94), (8, 2, 86, 0.98), (10, 1, 83, 0.82), (11, 1, 81, 0.86)],
    "G": [(0, 3, 83, 1.0), (3, 3, 79, 0.88), (6, 2, 83, 0.94), (8, 2, 88, 0.96), (10, 1, 85, 0.82), (11, 1, 83, 0.86)],
    "Bb-A": [(0, 3, 77, 1.0), (3, 3, 74, 0.9), (6, 2, 77, 0.92), (8, 2, 81, 0.98), (10, 1, 78, 0.84),
             (11, 1, 76, 0.88)],
    "Bm": [(0, 3, 78, 1.0), (3, 3, 74, 0.88), (6, 2, 78, 0.94), (8, 2, 83, 0.98), (10, 1, 79, 0.84), (11, 1, 78, 0.86)],
    "Em": [(0, 3, 79, 1.0), (3, 3, 76, 0.88), (6, 2, 79, 0.94), (8, 2, 84, 0.96), (10, 1, 81, 0.82), (11, 1, 79, 0.86)],
}
# bass: (step, midi, len16, vel, pop)
BASS = {
    "D": [(0, 38, 1.5, 1.0, 0), (3, 50, 0.8, 0.9, 1), (6, 45, 1.3, 0.86, 0), (10, 47, 0.8, 0.8, 0),
          (11, 45, 0.9, 0.84, 0)],
    "G": [(0, 43, 1.5, 1.0, 0), (3, 55, 0.8, 0.88, 1), (6, 50, 1.3, 0.86, 0), (10, 52, 0.8, 0.8, 0),
          (11, 50, 0.9, 0.84, 0), (13, 47, 0.8, 0.8, 0), (14, 45, 0.8, 0.82, 0), (15, 42, 0.8, 0.8, 0)],
    "Bb-A": [(0, 34, 1.5, 1.0, 0), (3, 46, 0.8, 0.9, 1), (6, 41, 1.3, 0.86, 0), (8, 33, 1.5, 0.96, 0),
             (11, 45, 0.8, 0.9, 1)],                    # nothing from step 12: the stamps on 14 and 15 are the floor
    "G>Bb": [(0, 43, 1.5, 1.0, 0), (3, 55, 0.8, 0.88, 1), (6, 50, 1.3, 0.86, 0), (10, 52, 0.8, 0.8, 0),
             (11, 50, 0.9, 0.84, 0), (13, 45, 0.8, 0.8, 0), (14, 43, 0.8, 0.82, 0), (15, 41, 0.8, 0.8, 0)],
    "Bm": [(0, 35, 1.5, 1.0, 0), (3, 47, 0.8, 0.9, 1), (6, 42, 1.3, 0.86, 0), (10, 45, 0.8, 0.8, 0),
           (11, 42, 0.9, 0.84, 0)],
    "Em": [(0, 40, 1.5, 1.0, 0), (3, 52, 0.8, 0.9, 1), (6, 47, 1.3, 0.86, 0), (10, 50, 0.8, 0.8, 0),
           (11, 47, 0.9, 0.84, 0)],
    "A": [(0, 33, 1.5, 1.0, 0), (3, 45, 0.8, 0.92, 1), (6, 40, 1.2, 0.88, 0)],
}
# offbeat marimba comp (the second player): dyads around D4-A4
COMP = {"D": (66, 69), "G": (67, 71), "Bb": (65, 70), "A": (64, 69), "Bm": (66, 71), "Em": (67, 71)}
# kalimba bubbling on the odd 16ths (bars 5-11): a chord-tone cycle
KAL = {"D": (66, 69, 74, 69), "G": (67, 71, 74, 71), "Bb": (65, 70, 74, 70), "A": (64, 69, 73, 69),
       "Bm": (66, 71, 74, 71), "Em": (67, 71, 76, 71)}
LATE = 0.007                       # the hand drums sit a little behind the kick (a laid-back feel)
KW = dict(tune=55.0, start=230.0, p_tau=0.022, hold=0.03, decay=0.16, click=0.18, knock=0.2, knock_hz=1400.0,
          drive=1.9, length=0.5)
HEYS = {   # each take is moved at most ~3.5 semitones from its measured pitch (hey_hi 67.6, hey_lo 50.7)
    "G": [("hey_hi", 67, 1.0), ("hey_lo", 50, 0.8), ("hey_hi", 71, 0.55)],
    "A": [("hey_hi", 69, 1.0), ("hey_lo", 52, 0.8), ("hey_lo", 49, 0.6)],
    "D": [("hey_hi", 69, 1.0), ("hey_lo", 50, 0.85), ("hey_hi", 66, 0.7), ("hey_lo", 54, 0.55)],
}


def half(c, x):
    """The chord sounding at step x of a bar on plan entry c."""
    if c == "Bb-A":
        return "Bb" if x < 8 else "A"
    return c


def claps(s, t, v, idx, gain=1.0):
    """Organic claps: a real solo clap with a little snap in the middle and two more hands either side."""
    s.add("clap", I.clap(v, idx=idx, synth=0.28, real=0.95, tail=0.08, tone=1300), t, gain=gain)
    s.add("clap", I.S.hit("clap_solo", idx + 1, 0.72 * v, pitch=0.6), t + 0.008, pan=-0.38, gain=gain)
    s.add("clap", I.S.hit("clap_solo", idx + 2, 0.66 * v, pitch=-0.7), t + 0.014, pan=0.38, gain=gain)


def clap_along(s, t, v, idx):
    """The whole village clapping along: four real solo claps from different hands, 0-18 ms apart, spread wide."""
    for j, (dt, pan, pv) in enumerate(((0.0, -0.62, 1.0), (0.006, 0.55, 0.9), (0.012, -0.25, 0.85),
                                       (0.018, 0.3, 0.8))):
        s.add("clapalong", I.S.hit("clap_solo", idx * 4 + j, pv * v, pitch=(-0.9, 0.7, -0.3, 1.1)[j]), t + dt, pan=pan)


def build():
    s = Song("KONZO_V2_A_VILLAGE_DANCE", "VILLAGE DANCE", BPM, length=NBARS * 4 * 60 / BPM + 0.8, swing=0.55,
             key="D major (D G D Bb-A | Bm G Em A); the B-flat shadow")
    for b, c in enumerate(PLAN):
        if c == "Bb-A":
            s.chord(b, 0, "Bb")
            s.chord(b, 8, "A")
        else:
            s.chord(b, 0, c)
    s.chord(NBARS, 0, "D")
    s.section(0, "hook", "marimba call (sol-mi-sol-DO-la-sol, 3+3+2+2) answered by stomps / HEY; full band at 0")
    s.section(4, "around_the_fire", "the figure on Bm G Em, kalimba; bar 8 roll, run and STOP: only the village")
    s.section(8, "everybody", "payoff downbeat with HEY; a second marimba 8vb, the village claps the hook along")
    s.section(NBARS, "final_hit", "D major final hit")
    hum = Human(11)

    # ------------------------------------------------------------------ drums and body percussion
    for b in range(NBARS):
        h = Human(b * 37 + 3)
        stop = b == STOP_BAR
        for x in (0, 4, 8, 12):
            if stop and x >= 8:
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x == 0 else 0.94, idx=b * 4 + x, frame=0.3, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            if not (stop and x >= 8):
                claps(s, s.t(b, x) + h.ms(0.8), (0.86 if b < 8 else 0.95) * h.v(0.94, 1.02), b * 10 + x)
        for x in range(16):                  # shaker 16ths: the motor
            if stop and x >= 8:
                break
            v = (0.5, 0.24, 0.72, 0.34)[x % 4]
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(2.0), pan=-0.3)
        for x in (2, 6, 10, 14):             # cabasa on the offbeat 8ths
            if stop and x >= 8:
                break
            s.add("cabasa", I.S.hit("cabasa", b * 4 + x, 0.5 * h.v(0.9, 1.05), length=0.12),
                  s.t(b, x) + h.ms(1.8), pan=0.36)
        # djembe (tone-tone . slap-ghost) and a tumba walking into the next beat
        dj = [(2, "tone", 0.55), (3, "tone", 0.48), (6, "slap", 0.72), (7, "ghost", 0.34), (10, "tone", 0.55),
              (11, "tone", 0.48), (14, "slap", 0.74), (15, "ghost", 0.34)]
        if b % 2 == 1:                       # every second bar the djembe answers itself
            dj += [(13, "tone", 0.4)]
        if b >= 8:
            dj += [(9, "ghost", 0.3)]
        for x, k, v in dj:
            if stop and x >= 8:
                continue
            s.add("djembe", GW.djembe(k, v * h.v(0.9, 1.05), idx=b * 16 + x), s.t(b, x) + LATE + h.ms(2.2),
                  pan=0.24)
        for x, nm, v in ((5, "conga_m", 0.32), (7, "tumba", 0.52), (13, "conga_m", 0.32), (15, "tumba", 0.5)):
            if stop and x >= 8:
                continue
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.4),
                  s.t(b, x) + LATE + h.ms(2.4), pan=-0.34)
        if b >= 8:                           # the last section: the village claps the hook's 3+3+2 along
            for x, v in ((0, 0.8), (3, 0.62), (6, 0.7)):
                clap_along(s, s.t(b, x) + h.ms(3.0), v * h.v(0.92, 1.04), b * 16 + x)

    # the village answers in the last beat (and the stop in bar 8)
    def stomp_at(b, x, v=1.0, n=5, gain=1.0):
        s.add("stomp", Z.stomps(v, idx=b * 16 + x, n=n, spread_ms=20), s.t(b, x) + hum.ms(1.5), gain=gain)

    for b in (0, 2, 4, 6, 8):                     # 'da-DA' on the e and & of beat 4, between kick and downbeat
        stomp_at(b, 13, 0.9)
        stomp_at(b, 14, 1.0)
    for b in (3, 10):
        stomp_at(b, 14, 0.85, 4)
        stomp_at(b, 15, 0.95, 4)
    for x, v in ((13, 0.62), (14, 0.7)):         # bar 6: a 'ta-ta' clap answer instead of the voices
        claps(s, s.t(5, x) + hum.ms(1.0), v, 500 + x)
    # bar 8 stop: STOMP . STOMP . CLAP . CLAP (alone)
    stomp_at(STOP_BAR, 8, 1.0, 6, gain=1.8)            # +5 dB: alone in the stop they are the whole band
    stomp_at(STOP_BAR, 10, 1.0, 6, gain=1.8)
    claps(s, s.t(STOP_BAR, 12) + hum.ms(0.8), 1.0, 700, gain=1.8)
    claps(s, s.t(STOP_BAR, 14) + hum.ms(0.8), 1.0, 710, gain=1.9)
    s.cue(s.t(STOP_BAR, 8), "STOP", "bar 8 beat 3: the band stops; stomp . stomp . clap . clap", 3)
    s.stop_marks = [(s.t(STOP_BAR, 8), s.t(STOP_BAR + 1, 0))]

    # gang voices (real recordings, tuned to the chord)
    def hey_at(b, x, chord, gain, label, strength, seed):
        y = V.tame(V.polish(V.group(HEYS[chord], seed=seed, width=0.75)))
        V.put(s, "vox_hey", y, s.t(b, x), "hey_hi", gain, label, strength)

    hey_at(1, 12, "G", 0.8, "gang 'HEY!' answers the marimba", 2, 21)
    hey_at(3, 12, "A", 0.85, "gang 'HEY!' on the dominant", 2, 23)
    hey_at(8, 0, "D", 1.0, "gang 'HEY!' on the payoff downbeat", 3, 29)
    hey_at(9, 12, "G", 0.85, "gang 'HEY!'", 2, 31)
    hey_at(10, 12, "A", 0.9, "gang 'HEY!'", 2, 37)

    # ------------------------------------------------------------------ marimba hook
    for b, c in enumerate(PLAN):
        if b == STOP_BAR:
            continue
        for k, (x, ln, m, v) in enumerate(HOOK[c]):
            t = s.t(b, x) + hum.ms(1.6)
            d = s.dur(b, x, ln)
            vv = v * hum.v(0.95, 1.03) * (0.94 if b < 8 else 1.0)
            s.add("marimba", Z.marimba(m, d, vv, seed=b * 16 + k, bright=0.7), t, pan=0.08)
            s.note("marimba", t, m, d, vv)
            if b >= 8:                               # a second, softer marimba an octave below in the last section
                s.add("mar_lo", Z.marimba(m - 12, d, 0.8 * v, seed=300 + b * 16 + k, bright=-0.2), t + 0.006,
                      pan=-0.3)
                s.note("mar_lo", t, m - 12, d, 0.8 * v)
    # bar 8: roll on A5 (swelling), run up B5 C#6, then the stop
    t = s.t(STOP_BAR, 0)
    d = s.dur(STOP_BAR, 0, 6)
    s.add("marimba", Z.marimba_roll(81, d, 0.7, rate=15.5, seed=88, bright=0.35, swell=0.35), t, pan=0.08)
    s.add("marimba", Z.marimba_roll(73, d, 0.5, rate=14.5, seed=89, bright=0.2, swell=0.35), t + 0.02, pan=-0.1)
    s.note("marimba", t, 81, d, 0.8)
    for k, (x, m, v) in enumerate(((6, 83, 0.9), (7, 85, 1.0))):
        tt = s.t(STOP_BAR, x) + hum.ms(1.0)
        s.add("marimba", Z.marimba(m, s.dur(STOP_BAR, x, 1), v, seed=880 + k, bright=0.4), tt, pan=0.08)
        s.note("marimba", tt, m, s.dur(STOP_BAR, x, 1), v)
    s.cue(0.0, "HOOK", "marimba A5 F#5 A5 D6 B5 A5 from sample 0", 3)
    s.cue(s.t(0, 13), "ANSWER", "the village answers: STOMP STOMP (odd bars), HEY (even bars)", 2)
    s.cue(s.t(4, 0), "MINOR", "bar 5: the figure on B minor (F# D F# B G F#)", 2)
    s.cue(s.t(STOP_BAR, 0), "ROLL", "bar 8: marimba roll on A5 + C#5, run up to C#6", 2)

    # marimba comp (offbeat dyads, short) and kalimba bubbling
    for b, c in enumerate(PLAN):
        h = Human(b * 19 + 5)
        for x in (2, 6, 10, 14):
            if b == STOP_BAR and x >= 8:
                continue
            ch = COMP[half(c, x)]
            for j, m in enumerate(ch):
                s.add("comp", Z.marimba(m, 0.12, 0.42 * h.v(0.9, 1.05), seed=b * 64 + x * 4 + j, dead=True, bright=-0.3),
                      s.t(b, x) + h.ms(2.0) + 0.003 * j, pan=-0.25)
        if b >= 4:
            for x in range(1, 16, 2):
                if b == STOP_BAR and x >= 8:
                    continue
                nx = (PLAN[b + 1] if b + 1 < NBARS else "D") if x == 15 else c   # bar 11 leads into the final D
                cyc = KAL[half(nx, 0)] if x == 15 else KAL[half(c, x + 1)]   # the 16th before a change anticipates it
                m = cyc[(x // 2) % 4]
                v = (0.5 if x % 4 == 3 else 0.38) * h.v(0.9, 1.05)
                s.add("kalimba", GW.kalimba(m, 0.16, v, kind="ke", release=0.1), s.t(b, x) + h.ms(2.5), pan=0.42)
                s.note("kalimba", s.t(b, x), m, 0.16, v)

    # ------------------------------------------------------------------ bass (Kuru's rubber bounce bass)
    for b, c in enumerate(PLAN):
        h = Human(b * 13 + 2)
        for x, m, ln, v, pop in BASS["G>Bb" if (c == "G" and b + 1 < NBARS and PLAN[b + 1] == "Bb-A") else c]:
            t = s.t(b, x) + h.ms(1.0)
            d = s.dur(b, x, ln) * 0.88
            vv = v * h.v(0.95, 1.03)
            s.add("bass", GW.bounce(m, d, vv, pop=bool(pop)), t)
            s.note("bass", t, m, d, vv)

    # ------------------------------------------------------------------ payoff and final hit
    s.add("crash", I.S.hit("crash_short", 1, 0.55), s.t(8, 0))
    s.cue(s.t(8, 0), "PAYOFF", "bar 9: the band crashes back in with the gang HEY", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", Z.kick_l(1.0, idx=999, frame=0.35, **KW), tf)
    s.kicks.append(tf)
    s.add("bass", GW.bounce(38, 0.62, 1.0), tf)
    s.add("bass", GW.bounce(50, 0.3, 0.5, pop=True), tf + 0.004)
    s.note("bass", tf, 38, 0.62, 1.0)
    for j, m in enumerate((74, 78, 81, 86)):          # rolled D major: D5 F#5 A5 D6 (bottom to top)
        s.add("marimba", Z.marimba(m, 0.7, 0.72 - 0.05 * j, seed=990 + j, bright=0.35),
              tf + 0.014 * j, pan=(-0.2 + 0.13 * j))
    s.note("marimba", tf, 86, 0.7, 0.9)
    s.add("mar_lo", Z.marimba(62, 0.7, 0.75, seed=995, bright=-0.2), tf + 0.006, pan=-0.3)
    stomp_at(NBARS, 0, 1.0, 7, gain=0.7)
    claps(s, tf + 0.003, 1.0, 990)
    s.add("crash", I.S.hit("crash_short", 2, 0.6), tf)
    s.add("conga", GW.perc("tumba", 0.75, idx=3, length=0.6), tf + 0.004, pan=-0.34)
    hey_at(NBARS, 0, "D", 0.85, "final gang 'HEY!'", 3, 41)
    s.cue(tf, "FINAL", "final hit on D major", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.0, hp=38, eq=((62, 1.0, 1.0), (380, 1.2, -2.5))),
    "bass": dict(g=-2.8, sc=3.0, rel=0.07, eq=((700, 1.2, 1.5), (230, 1.0, -1.0))),
    "marimba": dict(g=-7.0, ld=2.0, room=-16, plate=-21, hp=160, eq=((2800, 1.0, 1.5),)),
    "mar_lo": dict(g=-9.5, room=-16, hp=140),
    "comp": dict(g=-9.0, sc=2.0, rel=0.1, room=-17, hp=220),
    "kalimba": dict(g=-12.5, room=-15, dly=-23, hp=260),
    "clap": dict(g=-6.0, room=-15, plate=-18, hp=200, eq=((3500, 1.0, 3.0),)),
    "stomp": dict(g=-6.5, room=-14, hp=40, eq=((140, 1.0, 1.5),)),
    "shaker": dict(g=-8.0, hp=3200, lp=11000),
    "cabasa": dict(g=-10.0, hp=2600, lp=11000),
    "djembe": dict(g=-11.0, room=-16, hp=80),
    "conga": dict(g=-12.0, room=-16, hp=80),
    "clapalong": dict(g=-4.5, room=-13, plate=-18, hp=250, eq=((2500, 1.0, 1.5),)),
    "crash": dict(g=-20.0, hall=-18, lp=10500),
    "vox_hey": dict(g=-0.5, plate=-13, hp=140),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.2
