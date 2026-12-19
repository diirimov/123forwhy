"""HOOK C - THE WORM DANCE.  136 BPM, A minor / A harmonic minor (E7b9, a Bb Neapolitan shock), 16th swing 0.53.

Identity: perpetual motion. A hard-mallet balafon never stops playing 16ths; inside them a melody is hidden ON THE
'e' OF EVERY BEAT (the 16th after the beat), so the tune limps a 16th behind the kick: a twisted, mischievous
gallop. Each beat is one cell  [pedal, MELODY, pedal, fifth]:
        bar 1  Am   melody A5  C6  B5  G#5         'na-NA-na-NA' ending on the leading note (a smirk)
        bar 2  Am   melody A5  E5  D#5 E5          the answer slides in from a chromatic neighbour below
        bar 3  Dm   melody A5  C6  B5  G5          bar 1's smirk over the iv chord: the B is Dorian, the G natural
        bar 4  E7   melody G#5 B5  D6  F6          the E7b9 arpeggio climbs (the worm rears up)
        bar 5  Bb   melody Bb5 D6  C6  A5          the SHOCK: the whole cell jumps a semitone (Neapolitan)
        bar 6  Am   the answer DISPLACED: the melody moves to the 'a' of each beat (the dance trips)
        bar 7  Dm   bar 3 with the xylophone an octave up
        bar 8  E7   the climb, the gang 'GO! GO! GO!', a snare roll into the final hit
  * Harmony i - i - iv - V7b9 | bII - i - iv - V7b9 (Am Am Dm E7 | Bb Am Dm E7): the iv-V cadence, never VI.
  * Bass: a rolling 'K-B-B-B' bass (the bass plays the three 16ths after every kick: root, root, octave; the
    middle one lighter, the last one leaning into the next kick): the festival roll; the octave 'boings' from
    bar 3.
  * Drums: a short hard kick (so the roll can breathe), clap + snare on 2 and 4, an agogo bell pattern (hi/lo),
    tambourine 8ths, djembe slaps and tones answering the bell, tom fill (bar 2) and snare roll (bar 8).
  * Voices (real CC0 recordings, tuned and stacked): a group 'WOO!' on the bar 3 title accent and the final hit,
    a gang 'GO!' in bars 4, 6 and 8, tuned to the chord (A2 C3 E3 E2 on Am; G#2 B2 E3 E2 on E7).

bars (1-based)  1    balafon + kick + rolling bass from sample 0 (narration bed: no bell yet)
                2    the answer; beat 4 the balafon stops for a TOM FILL (drums keep going)
                3    title accent: crash + group 'WOO!'; bell, tambourine, djembe; Dm
                4    E7b9 climb, gang 'GO! GO!' on beats 3 and 4
                5    Bb shock (crash), xylophone doubles the melody
                6    displaced answer, 'GO!' on the '&' of 4
                7    Dm, xylophone an octave up, the fullest bar
                8    E7 climb, 'GO! GO! GO!', snare roll
                9    FINAL HIT on Am: kick + bass + balafon/xylophone chord + crash + 'WOO!', ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import gw_inst as G
import gw_vox as V
from parts import Human
from cp_song import Song

PLAN = ["Am", "Am", "Dm", "E7", "Bb", "Am", "Dm", "E7"]
ROOT = {"Am": 33, "Dm": 38, "E7": 40, "Bb": 34}    # A1 D2 E2: the line climbs a 4th and a step, falls a 5th home
# pedal and 'fifth' of each cell, per chord
CELL = {"Am": (69, 76), "Dm": (69, 74), "E7": (68, 76), "Bb": (70, 77)}
MEL = [[81, 84, 83, 80], [81, 76, 75, 76], [81, 84, 83, 79], [80, 83, 86, 89],
       [82, 86, 84, 81], [81, 76, 75, 76], [81, 84, 83, 79], [80, 83, 86, 89]]
KW = dict(tune=55.0, start=230, p_tau=0.018, hold=0.035, decay=0.115, drive=2.1, click=0.26, knock=0.2,
          knock_hz=1700)


def build():
    s = Song("GUINEA_WORM_C_WORM_DANCE_15S", "THE WORM DANCE", 136, swing=0.53,
             key="A minor / A harmonic minor (E7b9, Bb Neapolitan)", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c + ("(b9)" if c == "E7" else ""))
    s.chord(8, 0, "Am")
    s.section(0, "roll", "balafon 16ths with the melody on the 'e', kick + rolling bass from sample 0")
    s.section(1, "answer", "the chromatic answer; beat 4 tom fill (the balafon stops, drums keep going)")
    s.section(2, "festival", "title accent: crash + group 'WOO!'; bell, tambourine, djembe; Dm")
    s.section(3, "climb", "E7b9 climb, gang 'GO! GO!'")
    s.section(4, "shock", "Bb Neapolitan shock (crash), xylophone doubles the melody")
    s.section(5, "trip", "the answer displaced onto the 'a' of each beat; 'GO!'")
    s.section(6, "peak", "Dm with the xylophone an octave up, the fullest bar")
    s.section(7, "climb_2", "E7 climb, 'GO! GO! GO!', snare roll into the final hit")
    s.section(8, "final_hit", "Am final hit + 'WOO!', ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        hum = Human(b * 41 + 3)
        for x in (0, 4, 8, 12):
            t = s.t(b, x)
            s.add("kick", I.kick(1.0 if x % 8 == 0 else 0.97, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            t = s.t(b, x) + hum.ms(1.5)
            s.add("clap", I.clap(hum.v(0.93, 1.02), idx=b * 2 + x, tail=0.09, tone=1400), t)
            s.add("snare", I.snare_layer(0.7 * hum.v(0.9, 1.02), idx=b * 2 + x), t)
        acc = [0.3, 0.45, 0.7, 0.5]
        for x in range(8 if b == 7 else 16):         # bar 8: beats 3-4 belong to the snare and djembe roll
            s.add("shaker", I.shaker(acc[x % 4] * hum.v(0.88, 1.05), idx=b * 16 + x), s.t(b, x) + hum.ms(1.5),
                  pan=-0.35)
        if b >= 2:
            # agogo: a festival bell, high on 0 3 6 10 13, low on 8 14 (3+3+4+3+3 over the bar)
            for x, kd, v in ((0, "agogo_hi", 0.8), (3, "agogo_hi", 0.6), (6, "agogo_hi", 0.75), (8, "agogo_lo", 0.7),
                             (10, "agogo_hi", 0.7), (13, "agogo_hi", 0.6), (14, "agogo_lo", 0.75)):
                s.add("bell", G.perc(kd, v * hum.v(0.9, 1.05), idx=b * 7 + x, length=0.35, hp=400),
                      s.t(b, x) + hum.ms(1.5), pan=0.35)
            for x in ((2, 6) if b == 7 else (2, 6, 10, 14)):
                s.add("tamb", I.tamb(0.85 * hum.v(0.9, 1.04), idx=b * 4 + x), s.t(b, x) + hum.ms(1.5), pan=-0.45)
            dj = [(7, "slap", 0.8), (9, "tone", 0.6), (11, "tone", 0.7), (15, "slap", 0.85)]
            if b == 7:
                dj = [(7, "slap", 0.8)]
            for k, (x, kd, v) in enumerate(dj):
                s.add("djembe", G.djembe(kd, v * hum.v(0.9, 1.04), idx=b * 9 + k), s.t(b, x) + hum.ms(2.5),
                      pan=0.2 if kd == "slap" else -0.2)
    # bar 2 beat 4: tom fill (the balafon stops, the drums keep going)
    for k, x in enumerate((12, 13, 14, 15, 15.5)):
        s.add("tom", I.tom(0.8 + 0.04 * k, f=210 - 30 * k, dec=0.15, seed=k), s.t(1, x), pan=0.4 - 0.2 * k)
    s.cue(s.t(1, 12), "fill", "the balafon stops: tom fill into the title accent", 3)
    # bar 8: snare roll, 16ths then 32nds, crescendo
    for k, x in enumerate([8, 9, 10, 11] + [12 + 0.5 * j for j in range(8)]):
        s.add("snare", I.snare_layer(0.35 + 0.05 * k, idx=50 + k), s.t(7, x), pan=0.1)
    s.cue(s.t(7, 8), "fill", "snare roll into the final hit", 2)

    # ------------------------------------------------------------ rolling bass: K-B-B-B
    for b, c in enumerate(PLAN):
        r = ROOT[c]
        hum = Human(b * 29 + 13)
        for beat in range(4):
            if b == 1 and beat == 3:
                continue                                                  # the tom fill plays alone
            cells = [(1, 0, 0.72), (2, 0, 0.76), (3, 12, 0.95)]
            if b >= 6:
                cells = [(1, 0, 0.75), (2, 12, 0.8), (3, 7, 0.9)]
            if b == 7 and beat == 3:
                cells = [(1, 12, 0.9), (2, 7, 0.8), (3, 4, 0.9)]         # E3 B2 G#2: into the A
            for st, iv, v in cells:
                x = beat * 4 + st
                m = r + iv
                t = s.t(b, x) + hum.ms(0.8)
                d = s.dur(b, x, 1) * 0.82
                v *= {2: 0.88, 3: 0.88, 6: 1.04, 7: 1.04}.get(b, 1.0)   # the climax (7-8) is the loudest pass
                s.add("bass", G.stomp(m, d, v, boing=2.0 if (iv == 12 and b >= 2) else 0.0, bright=0.9), t)
                s.note("bass", t, m, d, v)

    # ------------------------------------------------------------ the balafon (the perpetual hook) + xylophone
    for b, c in enumerate(PLAN):
        hum = Human(b * 19 + 7)
        p, q = CELL[c]
        for beat in range(4):
            mel = MEL[b][beat]
            cell = [(0, p, 0.5), (1, mel, 1.0), (2, p, 0.4), (3, q, 0.66)]
            if b == 5:   # the trip: the melody moves to the 'a'
                cell = [(0, p, 0.5), (1, q, 0.62), (2, p, 0.4), (3, mel, 1.0)]
            for st, m, v in cell:
                x = beat * 4 + st
                if b == 1 and x >= 12 and v < 0.9:
                    continue                                     # tom fill: only the answer's last E5 is left
                t = s.t(b, x) + hum.ms(1.2)
                d = s.dur(b, x, 1)
                vv = v * hum.v(0.93, 1.03)
                # the melody accents on hard mallets, the pedal and the fifth on soft ones: the tune pops out of
                # the ripple and the gourd buzz stays on the accents only
                s.add("balafon", G.balafon(m, d * 1.4, vv, mallet="hard" if v >= 0.9 else "soft"), t,
                      pan=-0.12 if st % 2 == 0 else 0.08)
                s.note("balafon" if v < 0.9 else "melody", t, m, d, vv)
                # bars 5-8: the melody also an octave below (body), louder in 7-8, except where that octave would
                # sit a semitone from the ringing pedal or fifth
                if v >= 0.9 and b >= 4 and min(abs(m - 12 - p), abs(m - 12 - q)) > 1:
                    vl = vv * (0.85 if b >= 6 else 0.6)
                    s.add("balafon_lo", G.balafon(m - 12, d * 1.3, vl, mallet="soft"), t + 0.004, pan=0.15)
                    s.note("balafon_lo", t, m - 12, d, vl)
                if v >= 0.9 and b >= 4:
                    up = 12 if b == 6 else 0
                    s.add("xylo", G.xylo(m + up, d * 1.2, 0.85 * vv), t + 0.003, pan=0.3)
                    s.note("xylo", t, m + up, d, 0.85 * vv)
    s.cue(s.t(0, 1), "HOOK", "the melody on the 'e' of the first beat", 3)
    s.cue(s.t(4, 0), "SHOCK", "Bb Neapolitan: the whole cell jumps a semitone", 3)
    s.cue(s.t(5, 3), "TRIP", "the melody displaced onto the 'a' of each beat", 2)

    # ------------------------------------------------------------ voices (real, tuned, stacked)
    go = V.polish(V.group([("go", 45, 1.0), ("go", 48, 0.75), ("go", 52, 0.6), ("go", 40, 0.6)], seed=31,
                          width=0.85), hp=110, presence=3.0)
    go_e = V.polish(V.group([("go", 44, 1.0), ("go", 47, 0.75), ("go", 52, 0.6), ("go", 40, 0.6)], seed=33,
                            width=0.85), hp=110, presence=3.0)      # over E7: G#2, B2, E3, E2
    # the 'WOO!' whoop rises into its loudest part; that part is tuned: F5 (the 3rd of Dm) on the title accent,
    # E5 (the 5th of Am) on the final hit
    woo = V.polish(V.group([("woo", 77, 1.0), ("woo", 77, 0.7)], seed=37, width=0.8, ref="loud"), hp=180)
    woo_end = V.polish(V.group([("woo", 76, 1.0), ("woo", 76, 0.7)], seed=39, width=0.8, ref="loud"), hp=180)
    V.put(s, "vox_woo", woo, s.t(2, 0), "woo", 0.9, "group 'WOO!' on the title accent", 3)
    V.put(s, "vox_go", go_e, s.t(3, 8), "go", 0.85, "gang 'GO!'", 2)
    V.put(s, "vox_go", go_e, s.t(3, 12), "go", 0.95, "gang 'GO!'", 2)
    V.put(s, "vox_go", go, s.t(5, 14), "go", 1.15, "gang 'GO!' on the '&' of 4", 2)
    for x, g in ((8, 0.8), (10, 0.88), (12, 0.97)):
        V.put(s, "vox_go", go_e, s.t(7, x), "go", g, "gang 'GO! GO! GO!'", 2)

    # ------------------------------------------------------------ impacts and the final hit
    for bar in (2, 4):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.75, f0=95, f1=46), t)
        s.add("crash", I.crash(0.75, idx=bar), t)
    s.add("rev", I.reverse_cymbal(s.t(4, 0) - s.t(3, 13), 0.6), s.t(3, 13))
    s.add("crash", I.crash(0.7, idx=6), s.t(6, 0))
    s.add("impact", I.sub_boom(0.6, f0=95, f1=46), s.t(6, 0))
    # bar 8: the djembe joins the snare roll (tones and slaps on every 16th of beats 3-4)
    for k, x in enumerate(range(8, 16)):
        s.add("djembe", G.djembe("slap" if k % 2 else "tone", 0.55 + 0.05 * k, idx=200 + k), s.t(7, x),
              pan=-0.2 + 0.05 * k)
    s.cue(s.t(2, 0), "HOOK", "title accent: crash + 'WOO!'", 3)
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(0.9, **KW), t8)
    s.kicks.append(t8)
    s.add("bass", G.stomp(45, 0.5, 0.95, boing=3.0, bright=1.0), t8 + 0.01)
    s.add("clap", I.clap(0.95, idx=99, tail=0.15, tone=1400), t8)
    for k, m in enumerate((69, 72, 76, 81)):
        s.add("balafon", G.balafon(m, 0.6, 0.75), t8 + 0.014 * k, pan=-0.12)
    s.add("xylo", G.xylo(93, 0.5, 0.7), t8 + 0.05, pan=0.3)
    s.add("crash", I.crash(0.85, idx=8), t8)
    s.add("impact", I.sub_boom(0.55, f0=95, f1=46), t8)
    V.put(s, "vox_woo", woo_end, t8 + 0.02, "woo", 1.0, "final group 'WOO!'", 3)
    s.cue(t8, "FINAL", "final hit: Am", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.0),
    "bass": dict(g=0.5, sc=3.0, rel=0.05, hp=36, eq=((150, 0.9, -1.0), (300, 1.0, -3.0), (1000, 1.0, 1.5)), lp=5000,
                 ld=2.0),
    "clap": dict(g=-3.0, plate=-14, room=-14),
    "snare": dict(g=-9.0, plate=-16, room=-14),
    "shaker": dict(g=-17.0),
    "bell": dict(g=-14.0, room=-12),
    "tamb": dict(g=-14.0),
    "djembe": dict(g=-9.0, room=-13, hp=80),
    "tom": dict(g=-8.0, plate=-14, hp=70),
    "balafon": dict(g=-1.0, degrit=14, sc=1.5, rel=0.08, room=-14, plate=-20, hp=150, ld=3.0, eq=((2800, 0.9, 1.5),)),
    "balafon_lo": dict(g=-6.0, degrit=12, sc=2.0, rel=0.08, room=-14, hp=120, ld=3.0),
    "xylo": dict(g=-9.0, room=-13, plate=-18, hp=300, ld=3.0),
    "vox_go": dict(g=2.0, plate=-13, hp=110),
    "vox_woo": dict(g=-3.0, plate=-12, hp=180),
    "impact": dict(g=-8.0),
    "crash": dict(g=-15.0, hall=-18, ld=4.0),
    "rev": dict(g=-13.0, hall=-14),
}
DELAY = 0.75 * 60 / 136
FADE_OUT = 0.25
