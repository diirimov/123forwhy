"""HOOK B - OVERTHINKING.  138 BPM, E-flat minor, straight 16ths (swing 0.515: barely there).

Identity: one thought that will not stop looping, then a second one that creeps up until the two tangle.
  * THE LOOP (glossy detuned pluck, from sample 0): seven notes over the 16 steps of every bar, the SAME pitches
    whatever the chord does (that is the obsession), rhythm 3+3+2+2+1+2+3:
        steps   0     3     6     8    10    11    13
                Eb5   Bb5   Gb5   F5   Gb5   F5    Db5          (1 5 3 2 3 2 b7 of E-flat minor)
    Over the changing chords the same notes keep changing colour (9th, 6th, maj7, #11 over C-flat). In bar 8
    over B-flat 7 the Eb and the Db both bend to D natural (the leading tone): the loop itself starts to doubt.
  * THE SECOND THOUGHT (soft three-saw lead) enters at the title accent, low and slow, and climbs every two
    bars until it lives in the loop's register:
        bars 3-4  Ab4 Bb4 Db5 | Bb4 Ab4 Gb4         long notes (4 4 8 | 6 2 8), under the loop
        bars 5-6  Ab4 Bb4 Db5 Eb5 | Gb5 F5 Eb5 [silence] Cb5 Db5    the same climb, tighter, then over the top
        bars 7-8  sixteenths in the loop's HOLES (steps 1 4 7 9 12 14): the two lines interlock in one register
  * BASS: deep rolling 'K . b b' on every beat (steps 2-3 of each beat), the 4th beat rolls up the octave and
    the fifth into the next bar.
  * DRUMS: kick on every beat with a long sub bloom; clap on 2 and 4; 16th hats with moving accents and 32nd
    ratchets at phrase ends; rim clicks in the loop's holes; an auto-panned shaker; from bar 5 a dry tick every
    THREE 16ths (3 against 4: thoughts out of phase with the beat).
  * INTERRUPTIONS: bar 2 beat 4 everything stops except the loop's last two notes stuttering in 32nds into a
    dotted-8th echo; bar 6 beat 3 the whole track drops out for a beat and slams back on beat 4; bar 8 beat 4 a gated
    32nd stutter of the whole band, then the final hit.

bars (1-based)  1    the loop + kick, rolling bass, clap, hats (narration bed)
                2    Ab minor; beat 4 STOP: the loop stutters alone into an echo
                3    title accent: crash + sub; pad, snare, shaker; the second thought enters low (Db)
                4    Gb; the second thought falls back; tom fill
                5    Eb minor; 3-against-4 ticks; the second thought climbs again
                6    Ab minor; beat 3 DROPOUT (a beat of silence), slam back on beat 4
                7    C-flat (the loop's F becomes a #11): the two lines interlock, open hats
                8    B-flat 7: the loop bends to D natural; beat 4 gated stutter
                9    FINAL HIT on E-flat minor 9, ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import cp_inst as CP
import sa_inst as SA
from parts import Human
from cp_song import Song

PLAN = ["Ebm", "Abm", "Db", "Gb", "Ebm", "Abm", "Cb", "Bb7"]
NAMES = {"Ebm": "Ebm", "Abm": "Abm", "Db": "Db(add9)", "Gb": "Gbmaj7", "Cb": "Cbmaj7", "Bb7": "Bb7(b13)"}
LOOP_STEPS = (0, 3, 6, 8, 10, 11, 13)
LOOP = (75, 82, 78, 77, 78, 77, 73)
LOOP_BB7 = (74, 82, 78, 77, 78, 77, 74)          # bar 8: Eb and Db bend to D natural
LOOP_VEL = (1.0, 0.86, 0.9, 0.8, 0.88, 0.72, 0.86)
LOOP_PAN = (-0.18, 0.22, -0.1, 0.16, -0.22, 0.12, 0.2)
ROOT = {"Ebm": 39, "Abm": 44, "Db": 37, "Gb": 42, "Cb": 35, "Bb7": 34}
# the pad sits BELOW the second thought (B-flat 3 - G-flat 4) and avoids semitones against it and the loop
PAD = {"Ebm": (58, 61, 66), "Abm": (59, 63, 66), "Db": (53, 56, 63), "Gb": (58, 61, 66), "Cb": (58, 63, 66),
       "Bb7": (53, 56, 62)}
# the second thought: (bar, step, length in 16ths, midi, vel)
LEAD = [(2, 0, 4, 68, 0.85), (2, 4, 4, 70, 0.85), (2, 8, 8, 73, 0.95),
        (3, 0, 6, 70, 0.9), (3, 6, 2, 68, 0.8), (3, 8, 7, 66, 0.9),
        (4, 0, 4, 68, 0.9), (4, 4, 4, 70, 0.9), (4, 8, 4, 73, 0.95), (4, 12, 4, 75, 1.0),
        (5, 0, 3, 78, 1.0), (5, 3, 3, 77, 0.9), (5, 6, 2, 75, 0.9), (5, 12, 2, 71, 0.95), (5, 14, 2, 73, 0.95),
        # bars 7-8: in the loop's holes, one register (Cbmaj7 then Bb7)
        (6, 1, 1, 77, 0.85), (6, 4, 2, 80, 0.9), (6, 7, 1, 82, 0.9), (6, 9, 1, 83, 0.95), (6, 12, 1, 82, 0.9),
        (6, 14, 2, 80, 0.9),
        (7, 1, 1, 77, 0.85), (7, 4, 2, 80, 0.9), (7, 7, 1, 82, 0.92), (7, 9, 1, 86, 1.0)]
BASS = ((2, 0, 0.78), (3, 0, 0.62), (6, 0, 0.82), (7, 0, 0.64), (10, 0, 0.8), (11, 0, 0.62), (14, 12, 0.8),
        (15, 7, 0.66))

KW = dict(tune=52.0, start=230, p_tau=0.02, hold=0.055, decay=0.19, drive=2.0, click=0.2, knock=0.14,
          knock_hz=1700)


def build():
    s = Song("SOCIAL_ANXIETY_B_OVERTHINKING", "OVERTHINKING", 138, swing=0.515, key="E-flat minor", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, NAMES[c])
    s.chord(8, 0, "Ebm9")
    s.section(0, "loop", "the glossy pluck loop 'Eb . . Bb . . Gb . F . Gb F . Db' from sample 0")
    s.section(1, "stop", "Ab minor; beat 4 STOP: the loop's last two notes stutter alone into an echo")
    s.section(2, "groove", "title accent: crash + sub; pad, snare, shaker; the second thought enters low")
    s.section(3, "fall", "Gb major 7; the second thought falls back; tom fill")
    s.section(4, "climb", "Eb minor; 3-against-4 ticks; the second thought climbs again")
    s.section(5, "dropout", "Ab minor; beat 3: the whole track drops out for a beat and slams back on beat 4")
    s.section(6, "tangle", "C-flat major 7: the two lines interlock in one register")
    s.section(7, "doubt", "B-flat 7: the loop bends to D natural; beat 4 gated stutter of the whole band")
    s.section(8, "final_hit", "E-flat minor 9 final hit, ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else 16
        hum = Human(b * 37 + 3)
        for x in (0, 4, 8, 12):
            if x < stop:
                t = s.t(b, x)
                kv = (1.0 if x == 0 else 0.95) * (1.0 if b >= 6 else 0.92)    # the climax hits harder
                s.add("kick", I.kick(kv, **KW), t)
                s.kicks.append(t)
        for x in (4, 12):
            if x < stop:
                t = s.t(b, x) + hum.ms(1.0)
                v = (0.8 if b < 2 else 1.0) * hum.v(0.92, 1.0)
                s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.09, tone=1450, synth=0.8, real=0.5), t)
                if b >= 2:
                    s.add("snare", I.snare_layer(hum.v(0.85, 1.0), idx=b * 3 + x, length=0.25), t + 0.0015)
                if b >= 6:   # the climax: a second, darker clap layer, a hair late (a bigger crowd)
                    s.add("clap", I.clap(0.75, idx=200 + b * 2 + x, tail=0.12, tone=1100, synth=0.5, real=0.8),
                          t + 0.004, pan=0.15)
        # 16th hats; the accent moves: offbeat 8ths strong, the 'a' of 2 and 4 pushed in bars 3+
        for x in range(stop):
            if x % 4 == 0:
                v = 0.32
            elif x % 4 == 2:
                v = 0.85
            else:
                v = 0.5 if x % 4 == 1 else 0.6
            if b >= 2 and x in (7, 15):
                v = 0.78
            if b < 2:
                v *= 0.8
            pan = 0.25 + 0.08 * ((x % 3) - 1)
            s.add("hat", I.hat(v * hum.v(0.88, 1.05), idx=b * 16 + x, length=0.05 if x % 2 else 0.07),
                  s.t(b, x) + hum.ms(1.6), pan=pan)
        # 32nd ratchets at phrase ends
        rat = {0: (15,), 2: (11,), 3: (14, 15), 4: (15,), 5: (7,), 6: (11, 15)}
        for x in rat.get(b, ()):
            for k in range(2):
                tt = s.t(b, x) + (k + 1) * s.s16 / 2 * 0.98
                s.add("hat", I.hat(0.45 + 0.1 * k, idx=700 + b * 9 + x + k, length=0.04), tt, pan=0.32)
        # rim clicks in the loop's holes (steps 5 and 15; step 9 from bar 3)
        for x, v in ((5, 0.7), (9, 0.55), (15, 0.8)):
            if x < stop and not (x == 9 and b < 2):
                s.add("rim", I.rim(v * hum.v(0.9, 1.05), idx=b * 3 + x, length=0.08), s.t(b, x) + hum.ms(1.5),
                      pan=-0.3)
        # auto-panned shaker 16ths from bar 3 (one sweep every 2 bars)
        if b >= 2:
            acc = (0.4, 0.55, 0.9, 0.55)
            for x in range(16):
                if b == 7 and x >= 12:
                    break
                k = b * 16 + x
                pan = 0.55 * np.sin(2 * np.pi * k / 32.0)
                s.add("shaker", I.shaker(acc[x % 4] * hum.v(0.88, 1.05), idx=k), s.t(b, x) + hum.ms(2.0), pan=pan)
        if b in (6, 7):
            for x in (2, 6, 10, 14):
                if b == 7 and x >= 12:
                    continue
                s.add("ohat", I.ohat(0.4, idx=b * 4 + x, length=0.16), s.t(b, x) + hum.ms(1.2), pan=0.18)
    # 3 against 4: a dry tick every three 16ths through bars 5-8 (until the stutter)
    k = 0
    for g in range(4 * 16, 7 * 16 + 12, 3):
        b, x = divmod(g, 16)
        s.add("tick", SA.tick(0.75 if k % 4 == 0 else 0.55, idx=g, f0=5200 if k % 2 else 6400),
              s.t(b, x), pan=0.45 if k % 2 else -0.45)
        k += 1
    s.cue(s.t(4, 0), "POLY", "a dry tick every three 16ths: 3 against 4", 2)
    # tom fill at the end of bar 4
    for x, f, v in ((12, 190, 0.7), (13, 150, 0.78), (14, 118, 0.86), (15, 92, 0.95)):
        s.add("tom", I.tom(v, f=f, dec=0.14, seed=x), s.t(3, x), pan=0.25 - 0.15 * (x - 12))
    s.cue(s.t(3, 12), "fill", "tom fill into bar 5", 2)

    # ------------------------------------------------------------ bass: deep rolling 'K . b b'
    for b, c in enumerate(PLAN):
        hum = Human(b * 23 + 9)
        r = ROOT[c]
        for x, iv, v in BASS:
            if b == 1 and x >= 12:
                continue
            if b == 7 and x >= 12:
                continue
            m = r + iv
            if c == "Bb7" and iv == 7:
                m = r + 7
            t = s.t(b, x) + hum.ms(0.8)
            d = s.s16 * 0.92
            vb = v * hum.v(0.95, 1.02) * (1.06 if b >= 6 else 1.0)
            s.add("bass", CP.bass_rolling(m, d, vb, cut=0.9 if b < 2 else (1.1 if b >= 6 else 1.0), seed=b * 16 + x),
                  t)
            s.note("bass", t, m, d, v)
        if b in (6, 7):       # the climax: the roll fills the 2nd 16th of every beat too ('K b b b')
            for x in (1, 5, 9, 13):
                if b == 7 and x >= 12:
                    continue
                t = s.t(b, x) + hum.ms(0.8)
                d = s.s16 * 0.9
                s.add("bass", CP.bass_rolling(r, d, 0.55 * hum.v(0.95, 1.02), cut=0.8, seed=300 + b * 16 + x), t)
                s.note("bass", t, r, d, 0.55)

    # ------------------------------------------------------------ pad (from bar 3)
    for b in range(2, 8):
        c = PLAN[b]
        d = s.t(b, 12) - s.t(b, 0) if b == 7 else s.t(b + 1, 0) - s.t(b, 0) - 0.02
        s.add("pad", SA.gloss_pad(PAD[c], d, 0.8 if b < 6 else 1.0, cutoff=1500 if b < 6 else 1900, seed=b),
              s.t(b, 0))
        for m in PAD[c]:
            s.note("pad", s.t(b, 0), m, d, 0.8)

    # ------------------------------------------------------------ THE LOOP
    for b, c in enumerate(PLAN):
        hum = Human(b * 19 + 1)
        notes = LOOP_BB7 if c == "Bb7" else LOOP
        for k, (x, m, v, p) in enumerate(zip(LOOP_STEPS, notes, LOOP_VEL, LOOP_PAN)):
            if b == 1 and x >= 12:
                continue
            if b == 7 and x >= 12:
                continue
            t = s.t(b, x) + hum.ms(1.2)
            vv = v * hum.v(0.96, 1.02) * (0.92 if b < 2 else 1.0)
            dur = s.s16 * (1.6 if x != 13 else 2.4)
            s.add("pluck", SA.gloss_pluck(m, dur, vv, seed=b * 7 + k, bright=1.0 if b < 6 else 1.12), t, pan=p)
            s.note("pluck", t, m, dur, vv)
            if b >= 6:    # the climax: the loop doubled an octave up, quieter, wider
                s.add("pluck_hi", SA.gloss_pluck(m + 12, dur, vv * 0.8, seed=b * 7 + k + 50, width=1.0), t + 0.003,
                      pan=-p)
                s.note("pluck_hi", t, m + 12, dur, vv * 0.8)
    s.cue(0.0, "HOOK", "the pluck loop starts at sample 0", 3)
    s.cue(s.t(7, 0), "DOUBT", "the loop bends: Eb and Db become D natural over B-flat 7", 2)
    # bar 2, beat 4: the stop. The last two notes stutter alone (16ths, then 32nds) into the echo
    st = [(12, 78, 0.95), (13, 77, 0.85), (14, 78, 0.8), (14.5, 77, 0.72), (15, 78, 0.66), (15.5, 77, 0.6)]
    for k, (x, m, v) in enumerate(st):
        t = s.t(1, x)
        s.add("pluck_echo", SA.gloss_pluck(m, s.s16 * 0.8, v, seed=400 + k), t, pan=(-0.3 if k % 2 else 0.3))
        s.note("pluck_echo", t, m, s.s16 * 0.8, v)
    s.cue(s.t(1, 12), "STOP", "the band stops on beat 4: only the loop's last two notes, stuttering", 3)

    # ------------------------------------------------------------ the second thought
    for i, (b, x, ln, m, v) in enumerate(LEAD):
        t = s.t(b, x)
        d = s.dur(b, x, ln) * (0.94 if ln >= 2 else 0.8)
        prev = LEAD[i - 1] if i else None
        glide = prev[3] if prev and prev[0] * 16 + prev[1] + prev[2] == b * 16 + x and ln >= 2 and b < 6 else None
        s.add("lead", SA.gloss_lead(m, d, v * {2: 0.8, 3: 0.8, 6: 1.3, 7: 1.3}.get(b, 1.0), glide=glide, vib=0.12 if ln >= 6 else 0.0, seed=i,
                                    bright=0.85 if b < 4 else (1.0 if b < 6 else 1.15)), t)
        s.note("lead", t, m, d, v)
    s.cue(s.t(2, 0), "LEAD", "the second thought enters, low and slow", 2)
    s.cue(s.t(6, 1), "TANGLE", "the second thought interlocks with the loop in one register", 2)

    # ------------------------------------------------------------ interruptions
    # a whole beat of silence; it slams back ON beat 4 with the kick, the clap, a sub hit and a crash
    s.mute(s.t(5, 8), s.t(5, 12) - 0.004, "the whole track drops out for beat 3 (bar 6) and slams back on beat 4")
    s.add("impact", I.sub_boom(0.55, f0=110, f1=55, decay=0.25), s.t(5, 12))
    s.add("crash", I.crash(0.45, idx=11, length=1.2), s.t(5, 12))
    s.add("clap", I.clap(1.0, idx=77, tail=0.12, tone=1300, synth=0.6, real=0.8), s.t(5, 12) + 0.004, pan=-0.15)
    # bar 8 beat 4: a gated 32nd stutter of the whole band; a 32nd snare roll and the loop's Bb drives it
    for k in range(8):
        a = s.t(7, 12) + k * s.s16 / 2
        if k in (1, 3, 5):
            s.mutes.append((a, a + s.s16 / 2 * 0.98))
        s.add("snare", I.snare_layer(0.4 + 0.07 * k, idx=600 + k, length=0.12), a)
        s.add("pluck", SA.gloss_pluck(82 if k % 2 == 0 else 77, s.s16 * 0.45, 0.6 + 0.04 * k, seed=500 + k), a,
              pan=0.25 if k % 2 else -0.25)
        s.note("stutter", a, 82 if k % 2 == 0 else 77, s.s16 * 0.45, 0.6 + 0.04 * k)
    s.cue(s.t(7, 12), "INTERRUPT", "gated 32nd stutter of the whole band into the final hit", 3)

    # ------------------------------------------------------------ title accent and final hit
    t3 = s.t(2, 0)
    s.add("impact", I.sub_boom(0.5, f0=96, f1=48), t3)
    s.add("crash", I.crash(0.7, idx=2), t3)
    s.add("rev", I.reverse_cymbal(t3 - s.t(1, 13), 0.5), s.t(1, 13))
    s.cue(t3, "HOOK", "title accent: crash + sub, pad + snare + shaker join", 3)
    s.add("crash", I.crash(0.45, idx=4), s.t(4, 0))
    s.add("sweep", I.noise_sweep(s.t(6, 0) - s.t(5, 12), 0.45, f0=800, f1=7000), s.t(5, 12))
    s.add("crash", I.crash(0.6, idx=6), s.t(6, 0))
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("impact", I.sub_boom(0.7, f0=96, f1=48), t8)
    s.add("crash", I.crash(0.8, idx=8), t8)
    s.add("clap", I.clap(1.0, idx=98, tail=0.13, tone=1450), t8)
    s.add("snare", I.snare_layer(0.9, idx=99, length=0.35), t8)
    s.add("bass", CP.bass_rolling(39, 0.55, 1.0, cut=1.0, seed=99), t8)
    s.note("bass", t8, 39, 0.55, 1.0)
    s.add("pad", SA.gloss_pad((66, 70, 73, 77), 0.9, 0.9, cutoff=2000, attack=0.008, release=0.6, seed=9), t8)
    s.add("pluck", SA.gloss_pluck(75, 0.6, 1.0, seed=990, decay=0.3), t8)
    s.add("pluck", SA.gloss_pluck(87, 0.6, 0.7, seed=991, decay=0.3), t8 + 0.006)
    s.add("lead", SA.gloss_lead(75, 0.9, 0.85, vib=0.1, seed=992, bright=1.1), t8)
    s.note("pluck", t8, 75, 0.6, 1.0)
    s.note("lead", t8, 75, 0.9, 0.85)
    s.cue(t8, "FINAL", "final hit: E-flat minor 9", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.5, eq=((105, 1.0, 1.5),)),
    "bass": dict(g=-1.0, sc=6.0, rel=0.07, eq=((900, 1.2, 2.0),)),
    "clap": dict(g=-7.0, plate=-15, room=-16),
    "snare": dict(g=-12.0, room=-14, hp=170),
    "hat": dict(g=-14.0, lp=11000),
    "rim": dict(g=-12.0, room=-15, hp=300),
    "shaker": dict(g=-18.0, lp=11000),
    "ohat": dict(g=-15.0, room=-16, lp=11000),
    "tick": dict(g=-14.0, lp=10500),
    "tom": dict(g=-15.0, room=-12),
    "pad": dict(g=-9.5, sc=7.0, rel=0.16, hp=180, chorus=0.35, plate=-18),
    "pluck": dict(g=-6.0, sc=1.5, rel=0.06, hp=150, dly=-13, plate=-19, eq=((3200, 0.9, 1.0),)),
    "pluck_hi": dict(g=-14.0, sc=1.5, rel=0.06, hp=400, plate=-17, lp=9000),
    "pluck_echo": dict(g=-6.0, hp=150, dly=-5, plate=-16),
    "lead": dict(g=-9.0, sc=2.0, rel=0.08, hp=160, plate=-15, dly=-20),
    "impact": dict(g=-8.0),
    "crash": dict(g=-16.0, hall=-18, lp=11000),
    "rev": dict(g=-15.0, hall=-14),
    "sweep": dict(g=-20.0, hall=-16),
}
DELAY = 0.75 * 60 / 138
FADE_OUT = 0.15
