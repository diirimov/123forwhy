"""HOOK C - FAKE A SMILE.  134 BPM, G major (with borrowed chords), 16th swing 0.58 (a funk shuffle).

Identity: a carefree whistled tune over a tight funk band, and underneath it a low clarinet that keeps sliding
down in semitones whenever the whistler holds a note. Bright on top, worried underneath.
  * THE WHISTLE (from sample 0): one bar, the same rhythm almost every bar:
        steps   0     2   3     5     7 (held)        12   13   14
        bar 1   B5    D6  G6    F#6   D6 ~~~~~~~~      E6   D6   B5        (3 5 1' 7 5 . 6 5 3)
    D6-G6 is slurred, the held D6 gets a late vibrato, E-D-B is one breath. The tune then wears every chord:
        bar 2  Em7     G5 A5 B5 E6 D6 . B5 A5 G5      (an answer; it ends alone in the stop, over snaps)
        bar 3  Cmaj7   the bar-1 tune again: now its F# is a bright #11
        bar 4  Am7b5   A5 C6 Eb6 D6 C6 ... D6 C6 A5   THE MINOR TURN: the smile slips (E-flat, a tritone over A)
        bar 5  G       the bar-1 tune, glockenspiel doubles it from here
        bar 6  Ebmaj7  Bb5 D6 G6 F6 Eb6 ... F6 Eb6 D6 the minor mirror of bar 1 (B->Bb, F#->F, D->Eb)
        bar 7  Am7     C6 E6 G6 F#6 E6 ... G6 F#6 E6  the bar-1 shape a step higher
        bar 8  F9      F6 Eb6 D6 C6 A5 ... C6 D6 Eb6 F6 -> G6 on the final hit, which sags down 1.5 semitones
    Harmony: G Em7 Cmaj7 Am7b5 | G Ebmaj7 Am7 F9 | G. The two borrowed turns resolve to G from a whole step
    below (the 'backdoor' F9 -> G), not through a dominant: A and B both end on V7 -> i, C does not.
  * THE COUNTERMELODY (low clarinet, from bar 3): under every held whistle note (steps 8-11) a chromatic slide
    down three semitones, starting on the note that does not belong (Eb under C major, Bb under G major, Gb
    under E-flat major, Ab under F9...), the last note held under the whistle's next phrase. On the final G
    major hit it holds E-flat for 0.2 s and then sighs down to D.
  * FUNK BASS: elastic, with octave 'pops', muted dead notes and a bend; step 6 is the 6th under G (the whistle
    holds F#6 there), the 7th or 5th elsewhere; the last 16th approaches the next root chromatically.
  * BAND: four-on-the-floor kick with funk ghost kicks on the 'a' of 2 and the '&' of 4 (from bar 3); snare + clap
    on 2 and 4; ghost snares; shuffled 16th hats; finger snaps on the '&' of 2 and 4; a muted guitar chopping on
    the '&' of 1 and 3 with dead-string scratches between (the step-10 chop is a rootless dyad, under the
    clarinet); a cabasa 'chk' on the beats from bar 3; bars 7-8 open hats on every offbeat 8th and pickup claps.

bars (1-based)  1    whistle + kick, bass, guitar, snaps, clap (narration bed)
                2    Em7 answer; beat 4 STOP: the whistle alone over two snaps; a snare pickup
                3    title accent: crash + sub; the clarinet starts sliding underneath; Cmaj7
                4    Am7b5: the minor turn
                5    G: the tune again, glockenspiel doubling
                6    Ebmaj7: the minor mirror
                7    Am7: a step higher, open hats, fullest band
                8    F9: the descending phrase and the run up into the final hit
                9    FINAL HIT on G: whistle G6 sags, the clarinet holds E-flat, then sighs to D
"""
import numpy as np
import instruments as I
import ss_inst as SS
import cp_inst as CP
import sa_inst as SA
from parts import Human
from cp_song import Song

PLAN = ["G", "Em7", "Cmaj7", "Am7b5", "G", "Ebmaj7", "Am7", "F9"]
TUNE = ((0, 2, 0), (2, 1, 1), (3, 2, 2), (5, 2, 3), (7, 5, 4), (12, 1, 5), (13, 1, 6), (14, 2, 7))
PITCH = {0: (83, 86, 91, 90, 86, 88, 86, 83), 2: (83, 86, 91, 90, 86, 88, 86, 83), 4: (83, 86, 91, 90, 86, 88, 86, 83),
         3: (81, 84, 87, 86, 84, 86, 84, 81), 5: (82, 86, 91, 89, 87, 89, 87, 86), 6: (84, 88, 91, 90, 88, 91, 90, 88)}
LEG = {1: False, 2: True, 3: False, 4: False, 5: False, 6: True, 7: True}      # by note index
VEL = (0.95, 0.82, 1.0, 0.9, 0.95, 0.88, 0.82, 0.86)
BAR2 = [(0, 2, 79, 0.92, False), (2, 1, 81, 0.82, False), (3, 2, 83, 0.9, True), (5, 2, 88, 0.95, False),
        (7, 3, 86, 0.9, True), (10, 2, 83, 0.85, False), (12, 2, 81, 0.9, False), (14, 2, 79, 0.88, True)]
BAR8 = [(0, 2, 89, 0.95, False), (2, 1, 87, 0.82, True), (3, 2, 86, 0.9, True), (5, 2, 84, 0.88, False),
        (7, 5, 81, 0.92, False), (12, 1, 84, 0.82, False), (13, 1, 86, 0.86, True), (14, 1, 87, 0.9, True),
        (15, 1, 89, 0.95, True)]
CLAR = {2: (63, 62, 61, 60), 3: (67, 66, 65, 63), 4: (70, 69, 68, 67), 5: (66, 65, 64, 63), 6: (72, 71, 70, 69),
        7: (68, 67, 66, 65)}
ROOT = {"G": 43, "Em7": 40, "Cmaj7": 36, "Am7b5": 45, "Ebmaj7": 39, "Am7": 45, "F9": 41}
# step 6 of the bass: the 6th under G (the whistle holds F#6 there), the 7th or 5th elsewhere
SEVENTH = {"G": 9, "Em7": 10, "Cmaj7": 7, "Am7b5": 10, "Ebmaj7": 7, "Am7": 10, "F9": 10}
FIFTH = {"Am7b5": 6}
GTR = {"G": (55, 59, 62, 67), "Em7": (52, 59, 62, 67), "Cmaj7": (48, 55, 59, 64), "Am7b5": (57, 60, 63, 67),
       "Ebmaj7": (51, 58, 62, 67), "Am7": (57, 60, 64, 67), "F9": (53, 57, 63, 67)}
KW = dict(tune=53.0, start=200, p_tau=0.018, hold=0.05, decay=0.2, drive=1.8, click=0.24, knock=0.2,
          knock_hz=1800)


def whistle_notes(s):
    """Every whistled note as (t, d, m, v, leg[, fall])."""
    out = []
    for b in range(8):
        if b == 1:
            seq = [(x, ln, m, v, lg) for x, ln, m, v, lg in BAR2]
        elif b == 7:
            seq = [(x, ln, m, v, lg) for x, ln, m, v, lg in BAR8]
        else:
            p = PITCH[b]
            seq = [(x, ln, p[i], VEL[i], LEG.get(i, False)) for x, ln, i in TUNE]
        for j, (x, ln, m, v, lg) in enumerate(seq):
            t = s.t(b, x)
            d = s.t(b, x + ln) - t
            nxt_leg = j + 1 < len(seq) and seq[j + 1][4] and seq[j + 1][0] == x + ln
            if not nxt_leg:                   # slurred notes run into the next one; others breathe a little
                d *= 0.97 if ln >= 2 else 0.9
            out.append(dict(t=t, d=d, m=m, v=v * (0.9 if b < 2 else (1.1 if b >= 6 else 1.0)), leg=lg))
    # the final hit: G6, held, with a small sag (the smile drops)
    t8 = s.t(8, 0)
    out.append(dict(t=t8, d=0.55, m=91, v=0.95, leg=True, fall=1.5))
    return out


def build():
    s = Song("SOCIAL_ANXIETY_C_FAKE_A_SMILE", "FAKE A SMILE", 134, swing=0.58,
             key="G major (borrowed Am7b5, Ebmaj7, F9)", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    s.chord(8, 0, "G")
    s.section(0, "whistle", "the whistled tune 'B D G F# D~ . E D B' from sample 0 over a tight funk band")
    s.section(1, "stop", "Em7 answer; beat 4 STOP: the whistle alone over two snaps")
    s.section(2, "groove", "title accent: crash + sub; the clarinet slides underneath; Cmaj7")
    s.section(3, "minor_turn", "A half-diminished 7: the whistle's E-flat, the smile slips")
    s.section(4, "glock", "G: the tune again, doubled by glockenspiel")
    s.section(5, "mirror", "E-flat major 7: the minor mirror of bar 1")
    s.section(6, "lift", "A minor 7: a step higher, open hats, fullest band")
    s.section(7, "run", "F9 (backdoor): the descending phrase and the run up into the final hit")
    s.section(8, "final_hit", "G final hit; the clarinet holds E-flat, then sighs to D")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else 16
        hum = Human(b * 41 + 5)
        for x in (0, 4, 8, 12):
            if x < stop:
                t = s.t(b, x)
                s.add("kick", I.kick(1.0 if x == 0 else 0.94, **KW), t)
                s.kicks.append(t)
        for x in (4, 12):
            if x < stop:
                t = s.t(b, x) + hum.ms(0.8)
                v = (0.85 if b < 2 else 1.0) * hum.v(0.93, 1.0)
                s.add("snare", I.snare_layer(v, idx=b * 2 + x, length=0.22, hp=200), t)
                s.add("clap", I.clap(v * 0.9, idx=b * 2 + x, tail=0.08, tone=1500, synth=0.55, real=0.75), t + 0.003)
        if b >= 2:       # ghost snares
            for x, v in ((7, 0.22), (9, 0.18), (15, 0.25)):
                s.add("snare", I.snare_layer(v * hum.v(0.85, 1.1), idx=100 + b * 3 + x, length=0.1, hp=250),
                      s.t(b, x) + hum.ms(2.5))
        for x in range(stop):
            v = (0.75, 0.38, 0.62, 0.42)[x % 4] * (0.8 if b < 2 else 1.0)
            if b >= 6 and x in (2, 6, 10, 14):           # disco open hats on every offbeat 8th
                s.add("ohat", I.ohat(0.42, idx=b * 2 + x, length=0.14), s.t(b, x) + hum.ms(1.2), pan=0.22)
                continue
            s.add("hat", I.hat(v * hum.v(0.88, 1.05), idx=b * 16 + x, length=0.045), s.t(b, x) + hum.ms(1.8),
                  pan=0.28)
        if b >= 2:       # cabasa 16ths from the title accent (the dry top of the band)
            for x in range(16):
                if b == 7 and x >= 12:
                    break
                v = (0.75, 0.3, 0.5, 0.35)[x % 4]        # a 'chk' on the beat, between the hats
                s.add("cabasa", I.S.hit("cabasa", b * 16 + x, v * hum.v(0.88, 1.05), length=0.09),
                      s.t(b, x) + hum.ms(2.2), pan=-0.22)
        if b >= 6:       # the climax: pickup claps a 16th before 2 and 4 ('ta-CLAP')
            for x in (3, 11):
                s.add("clap", I.clap(0.5, idx=500 + b * 2 + x, tail=0.06, tone=1700, synth=0.5, real=0.8),
                      s.t(b, x) + hum.ms(1.5), pan=0.18)
        if b >= 2:       # funk kick ghosts on the 'a' of 2 and the '&' of 4 (the four-on-the-floor stays)
            for x in (7, 14):
                s.add("kick", I.kick(0.5, **KW), s.t(b, x) + hum.ms(1.0))
        # snaps on the '&' of 2 and 4 (in the bar-2 stop: on beat 4 and its '&', alone with the whistle)
        sn = (6, 14) if b != 1 else (6, 12, 14)
        for k, x in enumerate(sn):
            s.add("snap", SA.snap(hum.v(0.9, 1.0), idx=b * 3 + k), s.t(b, x) + hum.ms(3.0),
                  pan=-0.35 if k % 2 == 0 else 0.35)
    s.cue(s.t(1, 12), "STOP", "the band stops on beat 4: the whistle alone over two snaps", 3)

    # ------------------------------------------------------------ funk bass
    for b, c in enumerate(PLAN):
        hum = Human(b * 13 + 2)
        r = ROOT[c]
        nxt = ROOT[PLAN[b + 1]] if b < 7 else 43
        pat = [(0, 0, 2, "n", 1.0), (2, 0, 1, "dead", 0.7), (3, 12, 1, "pop", 0.85), (5, 0, 1, "bend", 0.82),
               (6, SEVENTH[c], 1, "n", 0.62), (7, 0, 1, "dead", 0.55), (10, FIFTH.get(c, 7), 1, "n", 0.66),
               (11, 12, 1, "pop", 0.8), (12, 0, 1, "dead", 0.55), (13, 0, 1, "n", 0.8), (14, FIFTH.get(c, 7), 1, "n", 0.64),
               (15, nxt - 1 - r, 1, "n", 0.72)]
        for x, iv, ln, kind, v in pat:
            if b == 1 and x >= 12:
                continue
            if b == 7 and x == 15:
                iv = 42 - r                     # F#2 into the final G
            m = r + iv
            t = s.t(b, x) + hum.ms(1.0)
            d = s.dur(b, x, ln) * 0.82
            vv = v * hum.v(0.94, 1.03)
            if kind == "dead":
                y = SA.funk_bass(r, d, vv, dead=True, seed=b * 16 + x)
            else:
                y = SA.funk_bass(m, d, vv, pop=(kind == "pop"), bend=2.0 if kind == "bend" else 0.0,
                                 seed=b * 16 + x)
                s.note("bass", t, m, d, vv)
            s.add("bass", y, t)

    # ------------------------------------------------------------ muted guitar
    for b, c in enumerate(PLAN):
        hum = Human(b * 7 + 11)
        ch = GTR[c]
        for x in range(16):
            if b == 1 and x >= 12:
                break
            if x in (2, 10) or (b >= 6 and x in (6, 14)):
                # the chop under the clarinet's slide (step 10) is a light dyad, no root: no b9 rubs with it
                y = SS.guitar_chord(ch if x != 10 else ch[1:3], s.s16 * 1.1, 0.85 * hum.v(0.92, 1.02), mode="chop", seed=b * 16 + x)
                s.add("guitar", y, s.t(b, x) + hum.ms(1.5), pan=-0.3)
            elif x == 15 and not (b == 7):
                y = SS.guitar_chord(ch, s.s16 * 0.8, 0.6 * hum.v(0.92, 1.02), mode="chop", up=True, seed=b * 16 + x)
                s.add("guitar", y, s.t(b, x) + hum.ms(1.5), pan=-0.3)
            elif x in (1, 5, 9, 13):
                y = SS.guitar_chord(ch, 0.04, 0.45 * hum.v(0.85, 1.05), mode="dead", up=(x % 2 == 1), seed=b * 16 + x)
                s.add("guitar", y, s.t(b, x) + hum.ms(2.0), pan=-0.3)

    # ------------------------------------------------------------ THE WHISTLE (one continuous breath buffer)
    notes = whistle_notes(s)
    total = notes[-1]["t"] + notes[-1]["d"] + 0.4
    y = SA.whistle_phrase([dict(t=n["t"], d=n["d"], m=n["m"], v=n["v"], leg=n["leg"], fall=n.get("fall", 0.0))
                           for n in notes], total, seed=3, vib=0.17, scoop=0.5)
    s.add("whistle", y, 0.0)
    for n in notes:
        s.note("whistle", n["t"], n["m"], n["d"], n["v"])
    s.cue(0.0, "HOOK", "the whistled tune starts at sample 0", 3)
    s.cue(s.t(3, 3), "MINOR", "the whistle's E-flat over A half-diminished: the smile slips", 2)
    s.cue(s.t(5, 0), "MIRROR", "E-flat major 7: the minor mirror of the tune", 2)

    # glockenspiel doubles the whistle from bar 5 (short, a little behind, quiet)
    for n in notes:
        if s.t(4, 0) - 0.01 <= n["t"] < s.t(8, 0) - 0.01:
            s.add("glock", SA.glock(n["m"], min(n["d"], 0.3), 0.7 * n["v"]), n["t"] + 0.004, pan=0.3)
            s.note("glock", n["t"], n["m"], n["d"], 0.7 * n["v"])
    s.cue(s.t(4, 0), "GLOCK", "glockenspiel doubles the whistle", 2)

    # ------------------------------------------------------------ the countermelody (low clarinet)
    for b, seq in CLAR.items():
        hum = Human(b * 53 + 7)
        prev = None
        for k, m in enumerate(seq):
            x = 8 + k
            ln = 1 if k < 3 else 3
            t = s.t(b, x) + hum.ms(2.0)
            d = s.dur(b, x, ln) * (1.0 if k < 3 else 0.85)
            v = (0.92, 0.8, 0.8, 0.82)[k] * hum.v(0.97, 1.02)   # above the reed's threshold; the first (wrong)
            #                                                  note is blown harder: it starts from silence
            y = CP.clarinet(m, d, v, glide=prev, vib=0.08 if k == 3 else 0.0, fall=0.4 if k == 3 else 0.0,
                            seed=b * 4 + k, bright=0.8, glide_t=0.04, attack=0.012 if prev is None else 0.006)
            s.add("clarinet", y, t, pan=-0.15)
            s.note("clarinet", t, m, d, v)
            prev = m
    s.cue(s.t(2, 8), "UNDER", "the clarinet slides down in semitones under the held note (every bar from 3)", 2)

    # ------------------------------------------------------------ title accent and final hit
    t3 = s.t(2, 0)
    s.add("impact", I.sub_boom(0.6, f0=98, f1=49), t3)
    s.add("crash", I.crash(0.7, idx=2), t3)
    s.add("snare", I.snare_layer(0.75, idx=397, length=0.15), s.t(1, 15))     # a funk pickup out of the stop
    s.cue(t3, "HOOK", "title accent: crash + sub", 3)
    s.add("crash", I.crash(0.45, idx=4), s.t(4, 0))
    s.add("crash", I.crash(0.55, idx=6), s.t(6, 0))
    for k, x in enumerate((12, 13, 14, 15)):          # bar 8: snare 16ths under the run
        s.add("snare", I.snare_layer(0.45 + 0.12 * k, idx=300 + k, length=0.15), s.t(7, x))
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("impact", I.sub_boom(0.6, f0=98, f1=49), t8)
    s.add("crash", I.crash(0.8, idx=8), t8)
    s.add("snare", I.snare_layer(1.0, idx=399, length=0.3, hp=200), t8)
    s.add("clap", I.clap(1.0, idx=398, tail=0.12, tone=1500), t8 + 0.003)
    s.add("bass", SA.funk_bass(31, 0.6, 1.0, seed=999), t8)
    s.add("bass", SA.funk_bass(43, 0.4, 0.6, pop=True, seed=998), t8 + 0.004)
    s.note("bass", t8, 31, 0.6, 1.0)
    s.add("guitar", SS.guitar_chord((43, 47, 55, 59, 67), 0.9, 0.9, mode="ring", seed=997, spread_ms=9), t8,
          pan=-0.3)
    s.add("glock", SA.glock(91, 0.8, 0.75), t8 + 0.004, pan=0.3)
    y1 = CP.clarinet(63, 0.2, 0.85, seed=990, bright=0.8, attack=0.012)
    y2 = CP.clarinet(62, 0.4, 0.82, glide=63, vib=0.06, seed=991, bright=0.8, glide_t=0.05, attack=0.006)
    s.add("clarinet", y1, t8, pan=-0.15)
    s.add("clarinet", y2, t8 + 0.2, pan=-0.15)
    s.note("clarinet", t8, 63, 0.2, 0.85)
    s.note("clarinet", t8 + 0.2, 62, 0.4, 0.82)
    s.cue(t8, "FINAL", "final hit on G; the clarinet holds E-flat, then sighs to D", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.0, eq=((110, 1.0, 1.5),)),
    "bass": dict(g=-1.5, sc=4.0, rel=0.07, eq=((800, 1.2, 2.0),)),
    "snare": dict(g=-8.5, room=-13, hp=180, eq=((4500, 1.0, 3.0),)),
    "clap": dict(g=-7.5, plate=-16, room=-16, eq=((4000, 1.0, 2.0),)),
    "hat": dict(g=-9.0, lp=11000),
    "cabasa": dict(g=-11.0, lp=11000, hp=2000),
    "ohat": dict(g=-14.0, room=-16, lp=11000),
    "snap": dict(g=-7.5, room=-12, plate=-18),
    "guitar": dict(g=-9.0, sc=1.5, rel=0.06, room=-15, hp=150, eq=((3500, 1.0, 3.0),)),
    "whistle": dict(g=-9.5, room=-12, plate=-15, dly=-20, eq=((2600, 1.0, 1.0),)),
    "glock": dict(g=-19.0, plate=-16, hp=500),
    "clarinet": dict(g=-10.5, room=-12, plate=-18, hp=140),
    "impact": dict(g=-8.0),
    "crash": dict(g=-16.0, hall=-18, lp=11000),
}
DELAY = 0.75 * 60 / 134
FADE_OUT = 0.15
