"""HOOK B - DANCE ADDICTION.  138 BPM, F minor (harmonic minor on the dominant), straight 16ths.

Identity: a LADDER. The lead hook is one rhythmic cell played four times, and every time the leap gets wider:
        steps   0  1  2  3~~~~~  6~~  8~~~~~~~~            "da-da-da DAAA da- DAAAAA"
        bar 1   F5 F5 F5 C6      Bb5  Ab5        Fm      leap a 5th
        bar 2   F5 F5 F5 Db6     C6   Ab5        Db      leap a minor 6th
        bar 3   F5 F5 F5 F6      Eb6  Db6        Bbm     leap an octave
        bar 4   G5 G5 G5 E6      D6   E6         C       the anchor itself climbs, the leap lands on E-natural
                                                         (the harmonic-minor leading tone) and the line hangs
                                                         on it (E6 D6 E6): the question.
    Bar 5 restarts on F5: the answer to the question is the hook itself (the loop is the payoff).
    The SECONDARY melody (bright piano octaves + a soft FM bell) answers inside the lead's long held note:
        steps                    10 11 12~~
        bar 5 (Fm)               Eb6 F6 C6         steps up, leaps down: the hook's mirror image
        bar 6 (Db)               Eb6 F6 Db6
        bar 7 (Bbm)              Eb6 F6 Bb5
    Bass: the Eurodance offbeat pump (every 8th-note offbeat, sidechained to the kick). From bar 4 a 16th
    approach note on step 15 leads into the next root (Eb2->Db, C2->Bb, Db2->C, E2->F); in bars 5-8 octave
    ghosts on steps 7 and 11; in the drop the full gallop (an octave ghost after every offbeat).
    The supersaw only scoops into a leap in bars 4, 8 and 11 (the question bars); elsewhere it attacks clean.

bars (1-based)
  1-4   HOOK      lead + kick + offbeat bass + open hats + pumping pad, a light crash on sample 0.
  5-8   ANSWER    the piano/bell answer, claps doubled, shaker, ghost snares on steps 7 and 15. Bar 8: the leap
                  E6 is HELD (the anchor G5 G5 G5 then E6 for 3 beats), the kick drops out for beats 3-4, a snare
                  roll and a sweep rise, and the bass slides C2 -> F2 on the last 16th into the drop.
  9-11  DROP      crash, the lead doubled an octave BELOW (body, not shrillness), the bass gallops, tambourine.
                  Bar 11: the cell COMPRESSED - bars 3 and 4 squeezed into one bar (F5 F5 F5 F6 Eb6 Db6 |
                  G5 G5 G5 E6 . D6 E6) so the ladder runs twice as fast into the final hit.
  12    FINAL HIT F6 over Fm(add9): E6 -> F6 finally resolves the leading tone.
"""
import numpy as np
import instruments as I
import kz_inst as K
import cp_inst as CP
from parts import Human
from kz_song import Song
from dsp import SR

BPM = 138
NBARS = 11
PLAN = ["Fm", "Db", "Bbm", "C", "Fm", "Db", "Bbm", "C", "Fm", "Db", "Bbm-C"]
ROOT = {"Fm": 41, "Db": 37, "Bbm": 34, "C": 36}          # F2 Db2 Bb1 C2
PAD = {"Fm": (60, 65, 68, 72), "Db": (61, 65, 68, 73), "Bbm": (61, 65, 70, 73), "C": (60, 64, 67, 72)}
# the hook cell: (step, len16) and the notes of each bar (anchor x3, leap, passing, held)
CELL = ((0, 1), (1, 1), (2, 1), (3, 3), (6, 2), (8, 6))
CELL_VEL = (0.86, 0.72, 0.8, 1.0, 0.84, 0.92)
HOOK = {
    "Fm": (77, 77, 77, 84, 82, 80),        # F5 F5 F5 C6 Bb5 Ab5
    "Db": (77, 77, 77, 85, 84, 80),        # F5 F5 F5 Db6 C6 Ab5
    "Bbm": (77, 77, 77, 89, 87, 85),       # F5 F5 F5 F6 Eb6 Db6
    "C": (79, 79, 79, 88, 86, 88),         # G5 G5 G5 E6 D6 E6
}
ANSWER = {"Fm": (87, 89, 84), "Db": (87, 89, 85), "Bbm": (87, 89, 82)}     # steps 10, 11, 12 (len 1, 1, 3)
KW = dict(tune=51.9, start=230.0, p_tau=0.019, hold=0.03, decay=0.17, click=0.24, knock=0.22, knock_hz=1500.0,
          drive=2.1, length=0.5)


def lead_events(b):
    """(step, len16, midi, vel) of the lead in bar b (0-based)."""
    c = PLAN[b]
    if b == 7:                                          # bar 8: the held leading tone (the break)
        return [(0, 1, 79, 0.86), (1, 1, 79, 0.72), (2, 1, 79, 0.8), (3, 13, 88, 1.0)]
    if c == "Bbm-C":                                    # bar 11: the compressed ladder
        return [(0, 1, 77, 0.86), (1, 1, 77, 0.72), (2, 1, 77, 0.8), (3, 2, 89, 1.0), (5, 1, 87, 0.84),
                (6, 2, 85, 0.88), (8, 1, 79, 0.86), (9, 1, 79, 0.72), (10, 1, 79, 0.8), (11, 3, 88, 1.0),
                (14, 1, 86, 0.84), (15, 1, 88, 0.9)]
    return [(x, ln, m, v) for (x, ln), m, v in zip(CELL, HOOK[c], CELL_VEL)]


def build():
    s = Song("KONZO_B_DANCE_ADDICTION", "DANCE ADDICTION", BPM, length=NBARS * 4 * 60 / BPM + 0.85, swing=0.5,
             key="F minor (Fm Db Bbm C; harmonic minor on C)")
    for b, c in enumerate(PLAN):
        if c == "Bbm-C":
            s.chord(b, 0, "Bbm")
            s.chord(b, 8, "C")
        else:
            s.chord(b, 0, c)
    s.chord(NBARS, 0, "Fm(add9)")
    s.section(0, "hook", "the ladder hook on lead + offbeat bass + pumping pad; full groove from sample 0")
    s.section(4, "answer", "piano/bell answer inside the held notes; bar 8 holds the leading tone, kick out, roll")
    s.section(8, "drop", "crash, lead doubled an octave below, galloping bass; bar 11 the ladder compressed")
    s.section(NBARS, "final_hit", "F6 over Fm(add9)")
    hum = Human(3)

    def chord_at(b, x):
        c = PLAN[b]
        if c == "Bbm-C":
            return "Bbm" if x < 8 else "C"
        return c

    # ------------------------------------------------------------------ drums
    for b in range(NBARS):
        h = Human(b * 29 + 3)
        brk = (b == 7)
        for x in (0, 4, 8, 12):
            if brk and x >= 8:
                continue
            t = s.t(b, x)
            s.add("kick", I.kick(1.0 if x == 0 else 0.96, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            if brk and x == 12:
                continue
            t = s.t(b, x) + h.ms(0.5)
            v = (0.92 if b < 4 else 1.0) * h.v(0.95, 1.0)
            s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.1, tone=1500, synth=0.65, real=0.7), t)
            s.add("snare", I.snare_layer(0.55 * v, idx=b * 2 + x, length=0.2, hp=200), t + 0.001)
            if b >= 4:
                s.add("clap2", I.S.hit("clap_solo", b * 3 + x, 0.75 * v), t + 0.007, pan=-0.3)
                s.add("clap2", I.S.hit("clap_solo", b * 3 + x + 40, 0.65 * v), t + 0.011, pan=0.3)
        # open hat on every 8th offbeat (the Euro 'tss'), closed 16ths between
        for x in range(16):
            if brk and x >= 8:
                break
            t = s.t(b, x) + h.ms(0.8)
            if x in (2, 6, 10, 14):
                s.add("ohat", I.ohat(0.62 * h.v(0.93, 1.03), idx=b * 4 + x, length=0.17), t, pan=0.18)
            else:
                v = (0.42, 0.3, 0.0, 0.34)[x % 4]
                if v:
                    s.add("hat", I.hat(v * h.v(0.88, 1.05), idx=b * 16 + x, length=0.045, hp=6000), t, pan=0.3)
        if b >= 4:                                     # shaker 16ths from the answer on
            for x in range(16):
                if brk and x >= 8:
                    break
                v = (0.5, 0.28, 0.42, 0.3)[x % 4]
                s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.8), pan=-0.3)
        if b >= 8:                                     # the drop: tambourine 16ths and a ride on the offbeats
            for x in range(16):
                v = (0.3, 0.2, 0.55, 0.22)[x % 4]
                s.add("tamb", I.tamb(v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.12), s.t(b, x) + h.ms(1.5),
                      pan=0.4)
        if b >= 4:                                     # ghost snares on steps 7 and 15 (the push)
            for x in (7, 15):
                if brk and x >= 8:
                    continue
                s.add("snare", I.snare_layer(0.2 * h.v(0.9, 1.1), idx=500 + b * 2 + x, length=0.08, hp=300),
                      s.t(b, x) + h.ms(1.0), pan=0.1)
        if b in (3, 10):                               # little fill: two 16th claps before the next bar
            for x, v in ((14, 0.45), (15, 0.6)):
                s.add("clap2", I.S.hit("clap_solo", 80 + b * 2 + x, v), s.t(b, x) + h.ms(1.0), pan=0.15)
    # bar 8 beats 3-4: snare roll crescendo + sweep (the kick is out)
    for k, x in enumerate(range(8, 16)):
        v = 0.28 + 0.07 * k
        s.add("snare", I.snare_layer(v, idx=300 + k, length=0.14, hp=240), s.t(7, x))
        s.add("clap", I.clap(v * 0.7, idx=320 + k, tail=0.05, tone=1700, synth=0.6, real=0.6), s.t(7, x))
    for k, x in enumerate((14.0, 14.5, 15.0, 15.5)):
        s.add("snare", I.snare_layer(0.6 + 0.06 * k, idx=340 + k, length=0.1, hp=260), s.t(7, x))
    s.add("fx", I.noise_sweep(s.t(8, 0) - s.t(7, 8), 0.55, f0=500, f1=8000), s.t(7, 8))
    s.cue(s.t(7, 8), "BREAK", "bar 8 beats 3-4: kick out, the leading tone E6 held, snare roll + sweep", 3)

    # ------------------------------------------------------------------ the lead (supersaw + pluck; +8va in the drop)
    for b in range(NBARS):
        prev = None
        for x, ln, m, v in lead_events(b):
            t = s.t(b, x) + hum.ms(0.8)
            d = s.dur(b, x, ln) * (0.62 if ln == 1 else 0.9)
            glide = (prev if (b in (3, 7, 10) and prev is not None and m - prev >= 5 and ln >= 2)
                     else None)                     # scoop into the leaps of the question bars only
            vib = 0.13 if ln >= 3 else 0.0
            y = K.supersaw(m, d, 0.78 * v, glide_from=glide, glide_t=0.04, detune=0.8, bright=0.85, seed=b * 17 + x,
                           vib=vib, release=0.07, width=0.85)
            s.add("lead", y, t)
            s.add("lead_pluck", K.pluck(m, d, 0.8 * v, seed=b * 17 + x, bright=0.9, decay=0.11), t, pan=0.0)
            s.note("lead", t, m, d, 0.78 * v)
            if b >= 8:                                  # the drop: doubled an octave below
                y2 = K.supersaw(m - 12, d, 0.6 * v, glide_from=None if glide is None else glide - 12, glide_t=0.04,
                                detune=0.6, bright=0.8, seed=500 + b * 17 + x, vib=vib, release=0.07, width=1.0)
                s.add("lead_lo", y2, t)
                s.note("lead_lo", t, m - 12, d, 0.6 * v)
            prev = m
        if b == 7:                                      # the held E6 swells under the roll
            pass
    s.cue(0.0, "HOOK", "the ladder hook F5 F5 F5 C6 Bb5 Ab5 starts at sample 0", 3)
    s.cue(s.t(3, 3), "QUESTION", "bar 4: G5 G5 G5 E6 D6 E6 - the line hangs on the leading tone", 2)
    s.cue(s.t(7, 3), "HOLD", "bar 8: the leading tone E6 held into the break", 3)
    s.cue(s.t(10, 0), "COMPRESSED", "bar 11: two ladder steps in one bar", 2)

    # ------------------------------------------------------------------ the answer (piano octaves + bell)
    for b in list(range(4, 7)) + [8, 9]:
        c = PLAN[b]
        for (x, ln), m, v in zip(((10, 1), (11, 1), (12, 3)), ANSWER[c], (0.78, 0.86, 0.95)):
            t = s.t(b, x) + hum.ms(1.2)
            d = s.dur(b, x, ln) * 0.92
            s.add("piano", CP.piano(m, d, v, bright=3.0, release=0.12), t, pan=0.12)
            s.add("piano", CP.piano(m - 12, d, 0.75 * v, bright=2.0, release=0.12), t + 0.003, pan=-0.12)
            s.add("bell", K.bell(m, d, 0.5 * v, seed=b * 3 + x), t, pan=0.25)
            s.note("piano", t, m, d, v)
    s.cue(s.t(4, 10), "ANSWER", "bar 5: the piano/bell answer Eb6 F6 C6 inside the held Ab5", 2)

    # ------------------------------------------------------------------ the offbeat bass (gallop in the drop)
    def approach(b):
        """the 16th on step 15 that leads into the next bar's root"""
        nxt = PLAN[b + 1] if b + 1 < NBARS else "Fm"
        nxt = "Bbm" if nxt == "Bbm-C" else nxt
        return {"Db": 39, "Bbm": 36, "C": 37, "Fm": 40}[nxt]        # Eb2, C2, Db2, E2

    for b in range(NBARS):
        h = Human(b * 11 + 7)
        for x in (2, 6, 10, 14):
            if b == 7 and x >= 8:
                break
            c = chord_at(b, x)
            r = ROOT[c]
            appr = (b >= 3 and x == 14)
            t = s.t(b, x) + h.ms(0.6)
            d = s.dur(b, x, 0.9 if (appr or b >= 8 or (b >= 4 and x in (6, 10))) else 1.6)
            v = (0.95 if x in (2, 10) else 0.9) * h.v(0.96, 1.02)
            s.add("bass", K.ebass(r, d, v, seed=b * 16 + x, cut=0.9), t)
            s.note("bass", t, r, d, v)
            ghost = None
            if appr:
                ghost = (approach(b), 0.75)
            elif b >= 8 or (b >= 4 and x in (6, 10)):
                ghost = (r + 12, 0.55)                  # octave ghost (steps 7/11 in bars 5-8, all in the drop)
            if ghost:
                t2 = s.t(b, x + 1) + h.ms(0.6)
                d2 = s.dur(b, x + 1, 0.8)
                s.add("bass", K.ebass(ghost[0], d2, ghost[1] * v, seed=900 + b * 16 + x, cut=1.1), t2)
                s.note("bass", t2, ghost[0], d2, ghost[1] * v)
    # the bar-8 break: one long C2 that slides up to F2 on the last 16th, into the drop
    t = s.t(7, 8)
    d = s.dur(7, 8, 8.0)
    s.add("bass", K.ebass(36, d, 0.8, seed=771, cut=0.6, bend=(41, s.dur(7, 8, 7.0), s.dur(7, 15, 1.0))), t)
    s.note("bass", t, 36, d, 0.8)
    s.cue(s.t(7, 15), "SLIDE", "bar 8 step 15: the bass slides C2 -> F2 into the drop", 2)

    # ------------------------------------------------------------------ the pumping pad
    for b in range(NBARS):
        for half in (0, 8):
            c = chord_at(b, half)
            if half == 8 and PLAN[b] != "Bbm-C":
                continue
            ln = 16 if PLAN[b] != "Bbm-C" else 8
            t = s.t(b, half)
            d = s.dur(b, half, ln)
            vv = 0.5 if b < 4 else (0.62 if b < 8 else 0.75)
            s.add("pad", I.pad(PAD[c], d, vv, cutoff=2000 if b < 8 else 2800, attack=0.02, release=0.1, seed=b), t)

    # ------------------------------------------------------------------ crashes, the drop, the final hit
    s.add("crash", I.crash(0.4, idx=2), 0.0)
    s.add("crash", I.crash(0.45, idx=4), s.t(4, 0))
    s.add("crash", I.crash(0.8, idx=6), s.t(8, 0))
    s.add("impact", I.sub_boom(0.6, f0=100, f1=44), s.t(8, 0))
    s.cue(s.t(8, 0), "DROP", "bar 9: crash, lead doubled an octave below, galloping bass", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", I.kick(1.0, **KW), tf)
    s.kicks.append(tf)
    s.add("impact", I.sub_boom(0.65, f0=100, f1=44), tf)
    s.add("crash", I.crash(0.85, idx=8), tf)
    s.add("clap", I.clap(1.0, idx=990, tail=0.13, tone=1500), tf + 0.002)
    s.add("snare", I.snare_layer(0.65, idx=991, length=0.3, hp=200), tf)
    s.add("bass", K.ebass(29, 0.7, 1.0, seed=992, cut=0.8), tf)
    s.add("bass", K.ebass(41, 0.5, 0.6, seed=993, cut=1.0), tf + 0.002)
    s.note("bass", tf, 29, 0.7, 1.0)
    s.add("lead", K.supersaw(89, 0.68, 0.8, glide_from=88, glide_t=0.03, detune=0.8, bright=0.85, seed=994, vib=0.1,
                             release=0.12, width=0.85), tf)
    s.add("lead_pluck", K.pluck(89, 0.6, 0.8, seed=994, bright=0.9, decay=0.13), tf)
    s.add("lead_lo", K.supersaw(77, 0.68, 0.55, detune=0.6, bright=0.8, seed=995, release=0.12), tf)
    s.note("lead", tf, 89, 0.68, 0.8)
    s.add("piano", CP.chord_piano((53, 60, 65, 68, 72, 79), 0.8, 0.95, bright=3.0, release=0.25, seed=996), tf)
    s.add("piano", CP.piano(41, 0.8, 0.8, release=0.25), tf)
    s.add("pad", I.pad((53, 56, 60, 65), 0.7, 0.8, cutoff=2400, attack=0.01, release=0.3, seed=997), tf)
    s.cue(tf, "FINAL", "final hit: F6 over Fm(add9); the leading tone resolves", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.5, eq=((95, 1.0, 0.5), (360, 1.2, -2.5), (3500, 1.0, 1.0))),
    "bass": dict(g=-5.5, sc=5.0, rel=0.09, hp=34, eq=((140, 1.0, 1.0), (650, 1.0, 1.5), (1200, 1.0, 1.0))),
    "lead": dict(g=-9.0, plate=-13, dly=-17, hp=220, eq=((600, 1.0, 1.0), (3000, 0.9, 1.5))),
    "lead_pluck": dict(g=-15.0, hp=500, dly=-20, eq=((4000, 1.0, 1.5),)),
    "lead_lo": dict(g=-11.0, plate=-14, dly=-20, hp=250, eq=((500, 1.0, -1.5),)),
    "piano": dict(g=-9.0, plate=-14, room=-16, hp=160, eq=((3500, 1.0, 2.0),)),
    "bell": dict(g=-19.0, plate=-14, hp=800),
    "pad": dict(g=-7.0, sc=9.0, rel=0.2, chorus=0.35, hall=-16, hp=200, eq=((550, 1.0, 1.5),)),
    "clap": dict(g=-6.0, plate=-14, room=-17, eq=((2000, 1.0, 1.5),)),
    "clap2": dict(g=-12.0, room=-14, hp=500),
    "snare": dict(g=-11.0, room=-15, hp=200),
    "hat": dict(g=-10.0, lp=11500),
    "ohat": dict(g=-11.5, lp=11500, room=-19),
    "shaker": dict(g=-14.0, hp=3000, lp=11000),
    "tamb": dict(g=-16.0, lp=11000),
    "crash": dict(g=-16.0, hall=-18, lp=11000),
    "fx": dict(g=-17.0, hp=300, lp=9000),
    "impact": dict(g=-9.0),
}
DELAY = 0.75 * 60 / BPM            # dotted-8th ping-pong
FADE_OUT = 0.2
