"""SOCIAL ANXIETY - OVERTHINKING, the full song (approved hook B extended).  138 BPM, E-flat minor, swing 0.515.
35 bars = 60.870 s; bar 35 ends on the loop's stutter, which runs straight back into bar 1 (seamless loop).

Bars 1-8 are the approved hook, note for note (only its final hit is replaced by the next section).
Everything after is built from the hook's own material: THE LOOP (7 notes, the same pitches whatever the chord),
THE SECOND THOUGHT (the soft three-saw lead), the rolling 'K . b b' bass, the drum kit, and its interruptions
(the stop, the dropout, the gated stutter). One complementary colour is added: a glockenspiel, which plays a
'giggle' figure (laughter without voices: Bb Ab Bb Ab Gb F in 32nds) and doubles the warm lunch melody.

 bar  t(s)    chord   section        what happens
  1    0.000  Ebm     HOOK           the loop + kick, rolling bass, clap, hats (narration bed)
  2    1.739  Abm                    beat 4 STOP: the loop's last two notes stutter alone into an echo
  3    3.478  Db                     title accent: crash + sub; pad, snare, shaker; the second thought enters low
  4    5.217  Gb                     the second thought falls back; tom fill
  5    6.957  Ebm                    3-against-4 ticks; the second thought climbs
  6    8.696  Abm                    beat 3 DROPOUT, slam back on beat 4
  7   10.435  Cb                     the two lines interlock; the loop doubled an octave up
  8   12.174  Bb7                    the loop bends to D natural; beat 4 gated stutter
  9   13.913  Ebm     CORRIDOR       crash; full groove; the second thought rests (space for the glock)
 10   15.652  Abm                    glock GIGGLE on beat 4
 11   17.391  Db                     the second thought's first phrase, an octave higher (the thought got louder)
 12   19.130  Gb                     ... it falls back; GIGGLE; tom fill
 13   20.870  Bb7                    the doubt motif; snare roll + reverse cymbal into
 14   22.609  Ebm     CLASSROOM      HIT (the teacher calls his name): crash + sub, then a 2-beat FREEZE, restart on beat 4
 15   24.348  Abm                    stripped groove (no hats): kick, bass, loop, breathing shaker; the second
 16   26.087  Db                     thought's first phrase in its own octave: he knows the answer; 3:4 ticks
 17   27.826  Gb                     MUFFLE: the whole band low-passes to 'underwater'; the loop loses notes (7 -> 5)
 18   29.565  Ebm                    the loop 7 -> 3 notes; the second thought dissolves (the answer slips away)
 19   31.304  Cb                     the filter opens again; one loop note; he lowers his head
 20   33.043  Bb7                    full band, the doubt motif; beat 4 gated stutter
 21   34.783  Gb      LUNCH          DROP (warm): crash + sub; double claps, open hats, octave-popping bass;
 22   36.522  Db                     the second thought turns major, an octave up, doubled by the glock
 23   38.261  Cb                     (the same loop notes now sound warm: Gbmaj9, Db6/9, Cbmaj7#11)
 24   40.000  Db                     the melody reaches up; tom fill
 25   41.739  Abm                    the melody falters; beat 3 DROPOUT (he hesitates), slam back on beat 4
 26   43.478  Bb7                    the doubt motif; sweep
 27   45.217  Ebm     NIGHT          crash + sub; CLIMAX: loop + octave double, K b b b bass, double claps, 3:4 ticks
 28   46.957  Abm                    the second thought's climb, an octave up; glock GIGGLE (the hallway memory)
 29   48.696  Db                     the two lines interlock; a one-beat MUFFLE dip (the classroom memory)
 30   50.435  Gb                     interlock; glock plays the lunch climb (the cafeteria memory)
 31   52.174  Cb                     loudest: interlock at the top; open hats
 32   53.913  Bb7                    the doubt motif; beat 4 STOP: only the loop's stutter (as in bar 2)
 33   55.652  Ebm     REVEAL         the opening texture again, exactly (the same moment, seen objectively)
 34   57.391  Bb7                    pad, snare and the doubt motif return; beat 4 gated stutter
 35   59.130  Ebm9    FINAL HIT      final hit; beat 4: the loop's stutter -> bar 1 (loop)
"""
import numpy as np
import instruments as I
import cp_inst as CP
import sa_inst as SA
from parts import Human
from cp_song import Song
from sa_hook_b import (LOOP_STEPS, LOOP, LOOP_BB7, LOOP_VEL, LOOP_PAN, ROOT, PAD, LEAD, BASS, KW,
                       MIX as HOOK_MIX, DELAY)  # noqa: F401  (the hook's constants: identity guaranteed)

PLAN = (["Ebm", "Abm", "Db", "Gb", "Ebm", "Abm", "Cb", "Bb7"]          # 1-8   hook
        + ["Ebm", "Abm", "Db", "Gb", "Bb7"]                            # 9-13  corridor
        + ["Ebm", "Abm", "Db", "Gb", "Ebm", "Cb", "Bb7"]               # 14-20 classroom
        + ["Gb", "Db", "Cb", "Db", "Abm", "Bb7"]                       # 21-26 lunch
        + ["Ebm", "Abm", "Db", "Gb", "Cb", "Bb7"]                      # 27-32 night
        + ["Ebm", "Bb7", "Ebm"])                                       # 33-35 reveal + final hit
NB = len(PLAN)                    # 35
FIN = NB - 1                      # bar 35 (0-based 34): the final hit
NAMES = {"Ebm": "Ebm", "Abm": "Abm", "Db": "Db(add9)", "Gb": "Gbmaj7", "Cb": "Cbmaj7", "Bb7": "Bb7(b13)"}

HOOK = set(range(0, 8))
CORR = set(range(8, 13))
CLASS = set(range(13, 20))
LUNCH = set(range(20, 26))
NIGHT = set(range(26, 32))
REVEAL = {32}
HIT14 = 13                        # bar 14: the teacher's call
STRIP = {14, 15}                  # bars 15-16: stripped groove
MUFF = {16, 17}                   # bars 17-18: muffled
OPEN = 18                         # bar 19: the filter opens
CLIMAX = {6, 7} | NIGHT
LOUDEST = {30, 31}
BB7 = {i for i, c in enumerate(PLAN) if c == "Bb7"}

# bar -> step at which the band stops (beat 4 STOPs and the final bar)
STOP_AT = {1: 12, 31: 12, FIN: 4}
# bars whose beat 4 is the gated stutter (as hook bar 8)
GATED = {7, 19, 33}
# 1-beat DROPOUTs (silence on beat 3, slam back on beat 4)
DROP = {5, 24}

# the second thought: (bar, step, length in 16ths, midi, vel)
LEAD_HOOK = LEAD
DOUBT = [(1, 1, 77, 0.85), (4, 2, 80, 0.9), (7, 1, 82, 0.92), (9, 1, 86, 1.0)]      # hook bar 8 (F Ab Bb D)
INTERLOCK = {"Ebm": (78, 82, 85, 87, 85, 82), "Abm": (80, 83, 87, 90, 87, 83), "Db": (77, 80, 82, 85, 82, 80),
             "Gb": (78, 82, 85, 89, 85, 82), "Cb": (77, 80, 82, 83, 82, 80)}       # hook bar 7 rhythm
HOLES = ((1, 1), (4, 2), (7, 1), (9, 1), (12, 1), (14, 2))
LEAD_MORE = (
    # corridor: the first phrase (hook bars 3-4) an octave higher, over the same chords (Db, Gb)
    [(10, 0, 4, 80, 0.85), (10, 4, 4, 82, 0.85), (10, 8, 8, 85, 0.95),
     (11, 0, 6, 82, 0.9), (11, 6, 2, 80, 0.8), (11, 8, 7, 78, 0.9)]
    # classroom: the same phrase in its own octave (he knows the answer) ...
    + [(14, 0, 4, 68, 0.85), (14, 4, 4, 70, 0.85), (14, 8, 8, 73, 0.95),
       (15, 0, 6, 70, 0.9), (15, 6, 2, 68, 0.8), (15, 8, 7, 66, 0.9),
       # ... the climb starts and dissolves in the muffle (the answer slips away)
       (16, 0, 4, 68, 0.8), (16, 4, 4, 70, 0.7), (16, 8, 6, 73, 0.6),
       (17, 0, 10, 70, 0.45)]
    # lunch: the second thought in major, an octave up, doubled by the glock
    + [(20, 0, 4, 80, 0.9), (20, 4, 4, 82, 0.9), (20, 8, 4, 85, 0.95), (20, 12, 4, 87, 1.0),
       (21, 0, 3, 90, 1.0), (21, 3, 3, 89, 0.9), (21, 6, 2, 87, 0.9), (21, 12, 2, 83, 0.95), (21, 14, 2, 85, 0.95),
       (22, 0, 4, 87, 0.95), (22, 4, 4, 85, 0.9), (22, 8, 8, 82, 0.95),
       (23, 0, 4, 80, 0.9), (23, 4, 2, 82, 0.9), (23, 6, 2, 85, 0.95), (23, 8, 6, 89, 1.0),
       (24, 0, 2, 87, 0.95), (24, 2, 2, 85, 0.85), (24, 4, 3, 83, 0.8)]          # ... and falters
    # night: the climb an octave up, then the interlock (below)
    + [(26, 0, 4, 80, 0.95), (26, 4, 4, 82, 0.95), (26, 8, 4, 85, 1.0), (26, 12, 4, 87, 1.0),
       (27, 0, 3, 90, 1.0), (27, 3, 3, 89, 0.9), (27, 6, 2, 87, 0.9), (27, 12, 2, 83, 0.95), (27, 14, 2, 85, 0.95)]
)
for _b in (28, 29, 30):
    for (_x, _ln), _m in zip(HOLES, INTERLOCK[PLAN[_b]]):
        LEAD_MORE.append((_b, _x, _ln, _m, 0.9 + (0.06 if _b == 30 else 0)))
for _b in sorted(BB7 - {7}):
    for _x, _ln, _m, _v in DOUBT:
        LEAD_MORE.append((_b, _x, _ln, _m, _v))
LEAD_ALL = sorted(LEAD_HOOK + LEAD_MORE, key=lambda z: z[0] * 16 + z[1])

GIGGLE = ((12, 94, 0.9), (12.5, 92, 0.7), (13, 94, 0.85), (13.5, 92, 0.65), (14, 90, 0.8), (15, 89, 0.7))
GIGGLE_BARS = {9, 11, 27}
STUTTER = [(12, 78, 0.95), (13, 77, 0.85), (14, 78, 0.8), (14.5, 77, 0.72), (15, 78, 0.66), (15.5, 77, 0.6)]

# the muffle: (time keyframes in (bar, step)) -> low-pass cutoff in Hz (log-interpolated); applied to the music bus
MUFFLE_KEYS = [((16, 0), 18000), ((16, 8), 2200), ((16, 15), 750), ((17, 0), 650), ((17, 15), 520),
               ((18, 0), 560), ((18, 10), 2600), ((18, 15.5), 18000),
               ((28, 7.6), 18000), ((28, 8), 900), ((28, 11), 900), ((28, 12), 18000)]


def loop_steps(b):
    """which of the loop's seven notes play in bar b (the answer slips away in the muffle)."""
    if b == 16:
        return (0, 3, 6, 8, 10)
    if b == 17:
        return (0, 3, 6)
    if b == OPEN:
        return (0, 8)
    if b == HIT14:
        return (0, 13)
    return LOOP_STEPS


def build():
    s = Song("SOCIAL_ANXIETY_B_FINAL", "OVERTHINKING (full song)", 138, swing=0.515, key="E-flat minor", t0=0.0)
    s.muffle_keys = [(s.t(b, x), f) for (b, x), f in MUFFLE_KEYS]
    for b, c in enumerate(PLAN[:FIN]):
        s.chord(b, 0, NAMES[c])
    s.chord(FIN, 0, "Ebm9")
    for b, name, desc in [
        (0, "hook", "the approved hook B: the loop from sample 0, the bar-2 stop, the title accent at bar 3"),
        (8, "corridor", "full groove; glock giggles on beat 4 of bars 10 and 12; the first phrase an octave up"),
        (13, "classroom", "bar 14 hit + freeze; stripped groove; bars 17-18 muffled, the loop loses notes"),
        (20, "lunch", "warm drop: the second thought in major, doubled by the glock; bar 25 dropout"),
        (26, "night", "climax: octave-doubled loop, interlocking lines, memory recalls; bar 32 stop"),
        (32, "reveal", "the opening texture again (bar 33), the doubt (bar 34), the final hit (bar 35)"),
            (FIN, "final_hit", "E-flat minor 9; beat 4 the loop's stutter runs back into bar 1")]:
        s.section(b, name, desc)

    # ================================================================ drums
    for b in range(FIN):           # (the final bar's hit is built below)
        stop = STOP_AT.get(b, 16)
        hum = Human(b * 37 + 3)
        thin = b in (0, 1) or b in REVEAL
        freeze = b == HIT14
        # ---------------- kick
        for x in (0, 4, 8, 12):
            if x >= stop or (freeze and x in (4, 8)):
                continue
            t = s.t(b, x)
            kv = (1.0 if x == 0 else 0.95) * (1.0 if b in CLIMAX or b in LUNCH else 0.92)
            s.add("kick", I.kick(kv, **KW), t)
            s.kicks.append(t)
        # ---------------- clap + snare (2 and 4)
        for x in (4, 12):
            if x >= stop or freeze:
                continue
            t = s.t(b, x) + hum.ms(1.0)
            v = (0.8 if thin else 1.0) * hum.v(0.92, 1.0)
            s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.09, tone=1450, synth=0.8, real=0.5), t)
            if not thin and b not in STRIP:
                s.add("snare", I.snare_layer(hum.v(0.85, 1.0), idx=b * 3 + x, length=0.25), t + 0.0015)
            if b in CLIMAX or b in LUNCH:   # a second, darker clap layer, a hair late: a bigger crowd
                s.add("clap", I.clap(0.75, idx=200 + b * 2 + x, tail=0.12, tone=1100, synth=0.5, real=0.8),
                      t + 0.004, pan=0.15)
        # ---------------- 16th hats (none in the freeze and the stripped bars)
        if not freeze and b not in STRIP:
            for x in range(stop):
                if x % 4 == 0:
                    v = 0.32
                elif x % 4 == 2:
                    v = 0.85
                else:
                    v = 0.5 if x % 4 == 1 else 0.6
                if not thin and x in (7, 15):
                    v = 0.78
                if thin:
                    v *= 0.8
                pan = 0.25 + 0.08 * ((x % 3) - 1)
                s.add("hat", I.hat(v * hum.v(0.88, 1.05), idx=b * 16 + x, length=0.05 if x % 2 else 0.07),
                      s.t(b, x) + hum.ms(1.6), pan=pan)
        # 32nd ratchets at phrase ends
        rat = {0: (15,), 2: (11,), 3: (14, 15), 4: (15,), 5: (7,), 6: (11, 15),
               8: (15,), 9: (11,), 10: (15,), 11: (14, 15), 16: (15,), 20: (15,), 21: (11,), 22: (15,), 23: (14, 15),
               26: (15,), 27: (11,), 28: (15,), 29: (7, 15), 30: (11, 15), 32: (15,)}
        for x in rat.get(b, ()):
            if x >= stop:
                continue
            for k in range(2):
                tt = s.t(b, x) + (k + 1) * s.s16 / 2 * 0.98
                s.add("hat", I.hat(0.45 + 0.1 * k, idx=700 + b * 9 + x + k, length=0.04), tt, pan=0.32)
        # rim clicks in the loop's holes (steps 5 and 15; step 9 after the intro)
        if not freeze:
            for x, v in ((5, 0.7), (9, 0.55), (15, 0.8)):
                if x < stop and not (x == 9 and thin):
                    s.add("rim", I.rim(v * hum.v(0.9, 1.05), idx=b * 3 + x, length=0.08), s.t(b, x) + hum.ms(1.5),
                          pan=-0.3)
        # auto-panned shaker 16ths (one sweep every 2 bars); in the stripped bars it is his shallow breathing
        if b >= 2 and not thin and not freeze:
            acc = (0.55, 0.7, 1.0, 0.45) if b in STRIP else (0.4, 0.55, 0.9, 0.55)
            for x in range(16):
                if x >= stop or (b in GATED and x >= 12):
                    break
                k = b * 16 + x
                pan = 0.55 * np.sin(2 * np.pi * k / 32.0)
                s.add("shaker", I.shaker(acc[x % 4] * hum.v(0.88, 1.05), idx=k), s.t(b, x) + hum.ms(2.0), pan=pan)
        # open hats on the offbeats: climaxes and lunch
        if b in CLIMAX or b in LUNCH:
            for x in (2, 6, 10, 14):
                if x >= stop or (b in GATED and x >= 12):
                    continue
                s.add("ohat", I.ohat(0.4, idx=b * 4 + x, length=0.16), s.t(b, x) + hum.ms(1.2), pan=0.18)

    # 3 against 4: a dry tick every three 16ths (thoughts out of phase with the beat)
    for b0, b1 in ((4, 8), (14, 16), (26, 32)):
        k = 0
        end = b1 * 16 - 4          # until beat 4 of the run's last bar (its stutter or stop)
        for g in range(b0 * 16, end, 3):
            b, x = divmod(g, 16)
            s.add("tick", SA.tick(0.75 if k % 4 == 0 else 0.55, idx=g, f0=5200 if k % 2 else 6400),
                  s.t(b, x), pan=0.45 if k % 2 else -0.45)
            k += 1
        s.cue(s.t(b0, 0), "POLY", "a dry tick every three 16ths: 3 against 4", 2)
    # tom fills into the next phrase
    for b in (3, 23, 29):
        for x, f, v in ((12, 190, 0.7), (13, 150, 0.78), (14, 118, 0.86), (15, 92, 0.95)):
            s.add("tom", I.tom(v, f=f, dec=0.14, seed=x if b == 3 else x + b), s.t(b, x), pan=0.25 - 0.15 * (x - 12))
        s.cue(s.t(b, 12), "fill", f"tom fill into bar {b + 2}", 2)

    # ================================================================ bass: deep rolling 'K . b b'
    for b, c in enumerate(PLAN):
        if b == FIN:
            break
        hum = Human(b * 23 + 9)
        r = ROOT[c]
        stop = STOP_AT.get(b, 16)
        for x, iv, v in BASS:
            if x >= stop or (b in GATED and x >= 12):
                continue
            if b == HIT14 and 2 <= x < 12:
                continue
            m = r + iv
            t = s.t(b, x) + hum.ms(0.8)
            d = s.s16 * 0.92
            vb = v * hum.v(0.95, 1.02) * (1.06 if b in CLIMAX or b in LUNCH else 1.0)
            cut = 0.9 if b in (0, 1) or b in REVEAL else (1.1 if b in CLIMAX or b in LUNCH else 1.0)
            s.add("bass", CP.bass_rolling(m, d, vb, cut=cut, seed=b * 16 + x), t)
            s.note("bass", t, m, d, v)
        if b in CLIMAX:            # 'K b b b': the roll fills the 2nd 16th of every beat too
            for x in (1, 5, 9, 13):
                if x >= stop or (b in GATED and x >= 12):
                    continue
                t = s.t(b, x) + hum.ms(0.8)
                d = s.s16 * 0.9
                s.add("bass", CP.bass_rolling(r, d, 0.55 * hum.v(0.95, 1.02), cut=0.8, seed=300 + b * 16 + x), t)
                s.note("bass", t, r, d, 0.55)
        if b in LUNCH:             # lunch: the 'a' of beats 1-3 pops up the octave
            for x in (3, 7, 11):
                if b in DROP and 8 <= x < 12:
                    continue
                t = s.t(b, x) + hum.ms(0.8)
                d = s.s16 * 0.7
                s.add("bass", CP.bass_rolling(r + 12, d, 0.5 * hum.v(0.95, 1.02), cut=1.2, seed=500 + b * 16 + x), t)
                s.note("bass", t, r + 12, d, 0.5)
        if b == HIT14:             # the restart on beat 4: a pickup
            t = s.t(b, 12)
            s.add("bass", CP.bass_rolling(r, s.s16 * 1.8, 0.85, cut=1.0, seed=777), t)
            s.note("bass", t, r, s.s16 * 1.8, 0.85)

    # ================================================================ pad
    for b in range(2, FIN):
        if b in REVEAL:
            continue
        c = PLAN[b]
        if b in GATED or b in STOP_AT:
            d = s.t(b, 12) - s.t(b, 0)
        else:
            d = s.t(b + 1, 0) - s.t(b, 0) - 0.02
        if b in CLASS:
            vel, cut = 0.75, 1200
        elif b in LUNCH:
            vel, cut = 0.95, 2300
        elif b in CLIMAX:
            vel, cut = 1.0, 1900
        else:
            vel, cut = 0.8, 1500
        s.add("pad", SA.gloss_pad(PAD[c], d, vel, cutoff=cut, seed=b), s.t(b, 0))
        for m in PAD[c]:
            s.note("pad", s.t(b, 0), m, d, vel)

    # ================================================================ THE LOOP
    for b, c in enumerate(PLAN):
        if b == FIN:
            break
        hum = Human(b * 19 + 1)
        notes = LOOP_BB7 if c == "Bb7" else LOOP
        stop = STOP_AT.get(b, 16)
        keep = loop_steps(b)
        for k, (x, m, v, p) in enumerate(zip(LOOP_STEPS, notes, LOOP_VEL, LOOP_PAN)):
            if x >= stop or (b in GATED and x >= 12) or x not in keep:
                continue
            t = s.t(b, x) + hum.ms(1.2)
            vv = v * hum.v(0.96, 1.02) * (0.92 if b in (0, 1) or b in REVEAL else 1.0)
            if b == OPEN:
                vv *= 0.8
            dur = s.s16 * (1.6 if x != 13 else 2.4)
            if b in MUFF and x == keep[-1]:
                dur = s.s16 * 4.0            # the last note left rings on
            bright = 1.12 if b in CLIMAX else (1.06 if b in LUNCH else 1.0)
            s.add("pluck", SA.gloss_pluck(m, dur, vv, seed=b * 7 + k, bright=bright), t, pan=p)
            s.note("pluck", t, m, dur, vv)
            if b in CLIMAX:   # the loop doubled an octave up, quieter, wider
                s.add("pluck_hi", SA.gloss_pluck(m + 12, dur, vv * 0.8, seed=b * 7 + k + 50, width=1.0), t + 0.003,
                      pan=-p)
                s.note("pluck_hi", t, m + 12, dur, vv * 0.8)
    s.cue(0.0, "HOOK", "the pluck loop starts at sample 0", 3)
    # the beat-4 STOPs (bars 2, 32) and the final bar's tail: the loop's last two notes stutter alone into the echo
    for b in (1, 31, FIN):
        for k, (x, m, v) in enumerate(STUTTER):
            t = s.t(b, x)
            s.add("pluck_echo", SA.gloss_pluck(m, s.s16 * 0.8, v * (0.9 if b == FIN else 1.0),
                                                       seed=400 + k + (0 if b == 1 else b * 10)),
                  t, pan=(-0.3 if k % 2 else 0.3))
            s.note("pluck_echo", t, m, s.s16 * 0.8, v)
        s.cue(s.t(b, 12), "STOP", f"bar {b + 1} beat 4: the band stops; only the loop's last two notes stutter", 3)

    # ================================================================ the second thought
    prev_end = {}
    for i, (b, x, ln, m, v) in enumerate(LEAD_ALL):
        t = s.t(b, x)
        d = s.dur(b, x, ln) * (0.94 if ln >= 2 else 0.8)
        prev = LEAD_ALL[i - 1] if i else None
        legato = prev and prev[0] * 16 + prev[1] + prev[2] == b * 16 + x and ln >= 2
        glide = prev[3] if legato and not (b in CLIMAX and ln < 3) else None
        if b in HOOK:
            gmul = {2: 0.8, 3: 0.8, 6: 1.3, 7: 1.3}.get(b, 1.0)
            bright = 0.85 if b < 4 else (1.0 if b < 6 else 1.15)
            glide = glide if b < 6 else None
        elif b in CLASS:
            gmul, bright = 0.85, 0.85
        elif b in LUNCH:
            gmul, bright = 1.0, 1.05
        elif b in CORR:
            gmul, bright = 0.95, 1.0
        else:
            gmul, bright = 1.3, 1.15
        if b in BB7 and b not in HOOK:
            gmul, bright, glide = 1.3, 1.15, None
        if b == 17:                      # the last held note of the answer sags as it dissolves
            s.add("lead", SA.gloss_lead(m, d, v * gmul, glide=None, vib=0.2, seed=900 + i, bright=0.8), t)
            s.add("lead", SA.gloss_lead(m - 2, d * 0.5, v * gmul * 0.45, glide=m, vib=0.0, seed=950 + i, bright=0.75),
                  t + d * 0.5)
        else:
            s.add("lead", SA.gloss_lead(m, d, v * gmul, glide=glide, vib=0.12 if ln >= 6 else 0.0, seed=i,
                                        bright=bright), t)
        s.note("lead", t, m, d, v)
        if b in LUNCH and b < 24 or (b == 24 and x < 8):        # the glock doubles the warm melody
            s.add("glock", SA.glock(m, dur=max(d, 0.3), vel=0.8 * v, release=0.3), t, pan=0.2)
            s.note("glock", t, m, d, 0.8 * v)
    s.cue(s.t(2, 0), "LEAD", "the second thought enters, low and slow", 2)
    s.cue(s.t(6, 1), "TANGLE", "the second thought interlocks with the loop in one register", 2)
    s.cue(s.t(28, 1), "TANGLE", "night: the interlock returns, climbing to the climax", 2)

    # ================================================================ glock: the giggle and the memories
    for b in sorted(GIGGLE_BARS):
        for x, m, v in GIGGLE:
            t = s.t(b, x)
            s.add("glock", SA.glock(m, dur=0.22, vel=v * 0.8, release=0.18), t, pan=-0.25 if x % 1 else 0.25)
            s.note("glock_giggle", t, m, 0.22, v * 0.8)
        s.cue(s.t(b, 12), "GIGGLE", f"bar {b + 1}: the glock giggle (laughter without voices)", 2)
    for x, m in ((0, 92), (4, 94), (8, 97), (12, 99)):         # bar 30: the lunch climb, two octaves up (memory)
        t = s.t(29, x)
        s.add("glock", SA.glock(m, dur=0.5, vel=0.6, release=0.35), t, pan=0.3)
        s.note("glock_memory", t, m, 0.5, 0.6)
    s.cue(s.t(29, 0), "MEMORY", "bar 30: the glock recalls the lunch melody", 2)
    s.cue(s.t(28, 8), "MEMORY", "bar 29 beat 3: a one-beat muffle dip (the classroom memory)", 2)

    # ================================================================ interruptions
    for b in sorted(DROP):
        s.mute(s.t(b, 8), s.t(b, 12) - 0.004, f"bar {b + 1}: the whole track drops out for beat 3, slams back on beat 4")
        s.add("impact", I.sub_boom(0.55, f0=110, f1=55, decay=0.25), s.t(b, 12))
        o = 0 if b == 5 else b                         # (bar 6 keeps the hook's exact samples)
        s.add("crash", I.crash(0.45, idx=11 + o, length=1.2), s.t(b, 12))
        s.add("clap", I.clap(1.0, idx=77 + o, tail=0.12, tone=1300, synth=0.6, real=0.8), s.t(b, 12) + 0.004, pan=-0.15)
    for b in sorted(GATED):
        bb7 = LOOP_BB7[1]
        o = 0 if b == 7 else b * 10                    # (bar 8 keeps the hook's exact samples)
        for k in range(8):
            a = s.t(b, 12) + k * s.s16 / 2
            if k in (1, 3, 5):
                s.mutes.append((a, a + s.s16 / 2 * 0.98))
            s.add("snare", I.snare_layer(0.4 + 0.07 * k, idx=600 + k + o, length=0.12), a)
            s.add("pluck", SA.gloss_pluck(bb7 if k % 2 == 0 else 77, s.s16 * 0.45, 0.6 + 0.04 * k, seed=500 + k + o),
                  a, pan=0.25 if k % 2 else -0.25)
            s.note("stutter", a, bb7 if k % 2 == 0 else 77, s.s16 * 0.45, 0.6 + 0.04 * k)
        s.cue(s.t(b, 12), "INTERRUPT", f"bar {b + 1} beat 4: gated 32nd stutter of the whole band", 3)
    # bar 13 beat 4: a 16th snare roll + reverse cymbal into the teacher's call (no gate: the call itself is the cut)
    for k in range(4):
        s.add("snare", I.snare_layer(0.45 + 0.12 * k, idx=650 + k, length=0.14), s.t(12, 12 + k))
    # bar 14: the teacher's call. HIT, then a 2-beat freeze (only the ring), restart on beat 4
    t14 = s.t(HIT14, 0)
    s.add("impact", I.sub_boom(0.7, f0=96, f1=48), t14)
    s.add("crash", I.crash(0.75, idx=14), t14)
    s.add("clap", I.clap(1.0, idx=140, tail=0.13, tone=1300, synth=0.6, real=0.8), t14 + 0.003)
    s.add("snare", I.snare_layer(0.9, idx=141, length=0.35), t14 + 0.002)
    s.add("pad", SA.gloss_pad((63, 66, 70, 73), s.t(HIT14, 12) - t14, 0.85, cutoff=1100, attack=0.01, release=0.4, seed=14),
          t14)
    s.cue(t14, "HIT", "bar 14: the teacher's call: hit, then a 2-beat freeze, restart on beat 4", 3)
    s.cue(s.t(HIT14, 4), "FREEZE", "freeze: only the ring of the hit (beats 2-3 of bar 14)", 3)
    s.cue(s.t(HIT14, 12), "RESTART", "the groove restarts on beat 4 of bar 14", 2)
    s.cue(s.t(16, 0), "MUFFLE", "bars 17-18: the whole band low-passes; the loop loses notes", 3)
    s.cue(s.t(OPEN, 0), "OPEN", "bar 19: the filter opens again", 2)

    # ================================================================ accents: crashes, subs, risers
    for b, v in ((2, 0.7), (4, 0.45), (6, 0.6), (8, 0.6), (20, 0.75), (26, 0.75), (30, 0.6), (33, 0.45)):
        s.add("crash", I.crash(v, idx=b), s.t(b, 0))
    for b, v in ((2, 0.5), (20, 0.65), (26, 0.65)):
        s.add("impact", I.sub_boom(v, f0=96, f1=48), s.t(b, 0))
    for b in (2, 13, 20, 26):     # reverse cymbals into the title, the call, the lunch drop and the night
        s.add("rev", I.reverse_cymbal(s.t(b, 0) - s.t(b - 1, 13), 0.5), s.t(b - 1, 13))
    for b in (6, 30):
        s.add("sweep", I.noise_sweep(s.t(b, 0) - s.t(b - 1, 12), 0.45, f0=800, f1=7000), s.t(b - 1, 12))
    s.add("sweep", I.noise_sweep(s.t(26, 0) - s.t(25, 8), 0.4, f0=600, f1=6500), s.t(25, 8))
    s.cue(s.t(2, 0), "HOOK", "title accent: crash + sub, pad + snare + shaker join", 3)
    s.cue(s.t(8, 0), "SECTION", "bar 9: the corridor groove", 2)
    s.cue(s.t(20, 0), "DROP", "bar 21: the warm lunch drop", 3)
    s.cue(s.t(26, 0), "DROP", "bar 27: night, the climax", 3)
    s.cue(s.t(32, 0), "SECTION", "bar 33: the opening texture again (the reveal)", 3)
    for b in sorted(BB7 - {7}):
        s.cue(s.t(b, 0), "DOUBT", f"bar {b + 1}: the loop bends to D natural over B-flat 7", 2)

    # ================================================================ the final hit (bar 35)
    t8 = s.t(FIN, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("impact", I.sub_boom(0.7, f0=96, f1=48), t8)
    s.add("crash", I.crash(0.8, idx=8), t8)
    s.add("clap", I.clap(1.0, idx=98, tail=0.13, tone=1450), t8)
    s.add("snare", I.snare_layer(0.9, idx=99, length=0.35), t8)
    s.add("bass", CP.bass_rolling(39, 0.55, 1.0, cut=1.0, seed=99), t8)
    s.note("bass", t8, 39, 0.55, 1.0)
    s.add("pad", SA.gloss_pad((66, 70, 73, 77), 1.25, 0.9, cutoff=2000, attack=0.008, release=0.45, seed=9), t8)
    s.add("pluck", SA.gloss_pluck(75, 0.6, 1.0, seed=990, decay=0.3), t8)
    s.add("pluck", SA.gloss_pluck(87, 0.6, 0.7, seed=991, decay=0.3), t8 + 0.006)
    s.add("lead", SA.gloss_lead(75, 1.0, 0.85, vib=0.1, seed=992, bright=1.1), t8)
    s.add("glock", SA.glock(94, dur=0.6, vel=0.45, release=0.5), t8, pan=0.2)
    s.note("pluck", t8, 75, 0.6, 1.0)
    s.note("lead", t8, 75, 1.0, 0.85)
    s.cue(t8, "FINAL", "final hit: E-flat minor 9", 3)
    s.cue(s.t(FIN, 12), "LOOP", "the loop's stutter runs back into bar 1 (seamless loop)", 3)
    for b in range(NB):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = dict(HOOK_MIX)
MIX.update({
    "glock": dict(g=-10.0, hp=600, plate=-14, dly=-18, lp=10000),
})
FADE_OUT = 0.012
