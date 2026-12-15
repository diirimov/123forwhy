"""HOOK A — BEAUTIFUL CHAOS · 136 BPM · F# minor over a major-third root cycle (F#m – D – B♭ – C#7).

Three short ideas keep cutting each other off and then finish each other's sentences:
  X  bright pluck   "the bounce"   F#–C#–F#–A–G#–F#…          (the tune you hum)
  Y  glass bell     "the sparkle"  a falling 3+3+2 cascade     (interrupts X mid-bar)
  Z  chip lead      "the wobble"   scooped / bent square notes (a third, unrelated thought)
"""
import numpy as np
import adhd_synth as Y_
from adhd_mix import Song, N, play, finish, delay_st, chorus, verb, duck, HALL, PLATE, ROOM

CH = {  # stab voicings
    "F#m": [54, 57, 61, 64], "D": [54, 57, 62, 64], "Bb": [53, 58, 60, 62], "C#7": [53, 56, 59, 61],
    "G": [55, 57, 59, 62], "F#m9": [54, 57, 61, 64, 68],
}
BARS = ["F#m", "D", "Bb", "C#7", "F#m", "D", ("Bb", "G"), "C#7"]
ROOT = {"F#m": 30, "D": 38, "Bb": 34, "C#7": 37, "G": 31}


def render(outdir):
    S = Song("ADHD_HOOK_A_BEAUTIFUL_CHAOS", "Beautiful Chaos", 136,
             "F# minor; roots fall by major thirds F#m - D - Bb, then C#7 (bar 7: Bb -> G Neapolitan)",
             swing=0.54, seed=136)
    r = S.rng
    sc = dict(scoop=(-2.0, 0.07))
    vb = dict(vib=(6.2, 0.22, 0.12))

    # ------------------------------------------------------------------ X : pluck
    X = [
        (0, 0, "F#5", 2, 1.0), (0, 2, "C#5", 1, .8), (0, 3, "F#5", 2, .95), (0, 5, "A5", 1, .9), (0, 6, "G#5", 2, 1.0),
        (0, 8, "F#5", 2, .95), (0, 10, "E5", 1, .8), (0, 11, "C#5", 1, .8), (0, 12, "E5", 2, .9), (0, 14, "F#5", 2, .95),
        (1, 0, "F#5", 2, 1.0), (1, 2, "D5", 1, .8), (1, 3, "F#5", 2, .95), (1, 5, "A5", 1, .9), (1, 6, "B5", 2, 1.0),
        (3, 0, "G#5", 2, 1.0), (3, 2, "C#5", 1, .8), (3, 3, "G#5", 2, .95), (3, 5, "B5", 1, .9), (3, 6, "G#5", 2, 1.0),
        (3, 12, "C#5", 1, .7), (3, 13, "F5", 1, .8), (3, 14, "G#5", 1, .9), (3, 15, "B5", 1, 1.0),
        (4, 0, "F#5", 2, 1.0), (4, 2, "C#5", 1, .8), (4, 3, "F#5", 2, .95), (4, 5, "A5", 1, .9), (4, 6, "G#5", 2, 1.0),
        (5, 0, "F#5", 2, 1.0), (5, 2, "D5", 1, .8), (5, 3, "F#5", 2, .95), (5, 5, "A5", 1, .9), (5, 6, "B5", 2, 1.0),
        (6, 0, "F5", 2, 1.0), (6, 2, "D5", 1, .8), (6, 3, "F5", 2, .95), (6, 5, "Bb5", 1, .9), (6, 6, "A5", 2, 1.0),
        (6, 8, "G5", 2, 1.0), (6, 10, "D5", 1, .8), (6, 11, "G5", 2, .95), (6, 13, "B5", 1, .9), (6, 14, "D6", 2, 1.0),
        (7, 0, "G#5", 2, 1.0), (7, 2, "C#5", 1, .8), (7, 3, "G#5", 1, .95), (7, 11, "F5", 1, .85),
        (7, 12, "C#6", 1, .8), (7, 13, "D6", 1, .87), (7, 14, "F6", 1, .94), (7, 15, "G#6", 1, 1.0),
        (8, 0, "F#5", 5, 1.0), (8, 0, "F#6", 5, .8),
    ]
    play(S, "pluck", Y_.pluck, X, log="pluck_X")
    # low octave body under the X heads so the tune has weight on small speakers
    play(S, "pluck", Y_.pluck, [e for e in X if e[0] in (0, 4, 6) or (e[0] in (1, 3, 5) and e[1] < 8)],
         g=0.45, transpose=-12, bright=0.6)

    # ------------------------------------------------------------------ Y : glass bell
    cascade = lambda b, notes, v=0.9: [(b, 8 + i, nt, 1.6, v * (1.0 if i in (0, 3, 6) else 0.72))
                                       for i, nt in enumerate(notes)]
    Yv = (cascade(1, ["D6", "A5", "F#5", "C#6", "A5", "E5", "B5", "F#5"])            # interrupts X
          + [(4, 8, "F#6", 2, .95), (4, 10, "E6", 1, .8), (4, 11, "C#6", 1, .8), (4, 12, "E6", 2, .9),
             (4, 14, "F#6", 2, .95)]                                                  # finishes X's sentence, 8va
          + [(5, 8, "D7", 2, .45), (5, 10, "C#7", 1, .4), (5, 11, "A6", 1, .4), (5, 12, "B6", 2, .42),
             (5, 14, "A6", 2, .42)]                                                   # shadows Z
          + [(6, 6, "A6", 2, .6), (6, 14, "D6", 2, .7)]
          + [(7, 4, "C#6", 1, .95), (7, 5, "G#5", 1, .8), (7, 6, "F5", 1, .8), (7, 7, "B5", 1, .9)]
          + [(7, 12, "C#6", 1, .6), (7, 13, "D6", 1, .66), (7, 14, "F6", 1, .72), (7, 15, "G#6", 1, .8)]
          + [(8, 0, "F#6", 4, .9), (8, 2, "C#6", 2, .45), (8, 3, "F#6", 3, .4)])
    play(S, "bell", Y_.bell, Yv, log="bell_Y", legato=1.0)

    # ------------------------------------------------------------------ Z : chip lead
    Z = [
        (2, 0, "D5", 3, .95, sc), (2, 3, "F5", 3, .9, dict(glide_from="D5")), (2, 6, "Bb5", 4, 1.0, dict(scoop=(-3, .08), **vb)),
        (2, 10, "A5", 2, .9), (2, 12, "F5", 1, .85), (2, 13, "D5", 1, .8), (2, 14, "F5", 2, .95, dict(fall=(3.0, 0.16))),
        (3, 8, "C#5", 3, .9, dict(glide=(85, 0.22))),                                # the 'zip' into the stop
        (4, 0, "C#6", 6, .55, vb), (4, 8, "A5", 4, .5), (4, 12, "B5", 2, .5), (4, 14, "C#6", 2, .55),
        (5, 8, "D6", 2, 1.0, sc), (5, 10, "C#6", 1, .9), (5, 11, "A5", 1, .85), (5, 12, "B5", 2, .95),
        (5, 14, "A5", 2, .9, dict(fall=(-2.0, 0.12))),
        (6, 0, "F5", 2, .8), (6, 2, "D5", 1, .7), (6, 3, "F5", 2, .8), (6, 5, "Bb5", 1, .75), (6, 6, "A5", 2, .8),
        (6, 8, "G5", 2, .8), (6, 10, "D5", 1, .7), (6, 11, "G5", 2, .8), (6, 13, "B5", 1, .75), (6, 14, "D6", 2, .85, sc),
        (7, 8, "B5", 2, 1.0, sc), (7, 10, "C#6", 1, .9),
        (7, 12, "C#6", 1, .7), (7, 13, "D6", 1, .76), (7, 14, "F6", 1, .82), (7, 15, "G#6", 1, .9),
        (8, 0, "F#5", 3, .8),
    ]
    play(S, "chip", Y_.chip, Z, log="chip_Z")

    # ------------------------------------------------------------------ chord stabs
    def chord_at(b, step):
        c = BARS[b]
        return c if isinstance(c, str) else c[0 if step < 8 else 1]
    for b in range(8):
        steps = [(3, .8), (6, .92), (11, .8), (14, .88)]
        if b == 3: steps = [(3, .8), (6, .92)]
        if b == 7: steps = [(3, .8), (6, .92), (10, .85)]
        for st, v in steps:
            S.add("stab", Y_.stab(CH[chord_at(b, st)], S.d(1.4), v, r, cutoff=4600 + 250 * b), b, st)
    S.add("stab", Y_.stab(CH["F#m9"], S.d(6), 1.0, r, cutoff=6000, decay=0.5, sustain=0.35), 8, 0)

    # ------------------------------------------------------------------ bouncing bass
    def bass(b, step, m, ln=0.8, v=0.85, gl=None):
        S.add("bass", Y_.bass_bounce(m, S.d(ln), v, r, glide=gl), b, step)
        S.note("bass", b, step, m)
    for b in range(8):
        for beat in range(4):
            st = beat * 4
            if b == 3 and beat >= 2: continue
            if b == 7 and beat == 3: continue
            rt = ROOT[chord_at(b, st)]
            nx = ROOT[chord_at(b + 1, 0)] if b < 7 else 30
            bass(b, st + 1, rt, 0.8, 0.8)
            bass(b, st + 2, rt + 12, 0.9, 1.0)
            if beat == 3:                                       # turnaround: fifth, then a sliding approach note
                ap = nx - 1 if nx - 1 >= 28 else nx + 11
                bass(b, 15, ap + 12, 0.9, .9, gl=(rt + 12, 0.03))
            else:
                bass(b, st + 3, rt, 0.8, 0.75)
    for i, m in enumerate([37, 41, 44, 47]): bass(3, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    for i, m in enumerate([37, 38, 41, 44]): bass(7, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    bass(8, 0, 30, 7, 1.0)

    # ------------------------------------------------------------------ drums
    for b in range(8):
        ks = [0, 4, 8, 12]
        if b == 3: ks = [0, 4]
        if b == 7: ks = [0, 4, 8]
        if b in (1, 5): ks += [14]                               # pushed extra kick (surprise, pulse intact)
        for st in ks:
            S.kicks.append(S.t(b, st))
            S.add("kick", Y_.kick(1.0 if st % 4 == 0 else .8, r, tail=47, punch=1.0), b, st)
        for st in ([4] if b == 3 else [4, 12] if b != 7 else [4]):
            S.add("clap", Y_.clap(1.0, r), b, st)
            S.add("clap", Y_.snare(.55, r, tone=210), b, st)
        if b in (1, 5): S.add("clap", Y_.clap(.45, r), b, 15)
        for st in range(16):
            if (b == 3 and st >= 8) or (b == 7 and st >= 12): continue
            if st % 4 == 2:
                S.add("hats", Y_.hat(.85, r, open_=True, dec=0.07), b, st, p=0.25)
            elif st % 2 == 1:
                S.add("hats", Y_.hat(.5 if st % 4 == 1 else .62, r), b, st, p=0.3)
            S.add("hats", Y_.shaker(.5 if st % 2 else .3, r), b, st, p=-0.35, dt=r.uniform(0, 0.003))
        if b not in (3, 7):
            for st, f, sl in ((3, 240, False), (7, 330, True), (10, 330, False), (14, 240, False)):
                S.add("perc", Y_.conga(.8, r, f, sl), b, st, p=-0.3 if f < 300 else 0.35)
            for st in ((7, 10, 15) if b % 2 == 0 else (1, 10)):
                S.add("perc", Y_.rim(.7, r), b, st, p=0.4)
    # popcorn blips answer the tune from the gaps (tuned to the chord)
    for b, st, nt in ((0, 9, "C#6"), (0, 13, "F#6"), (1, 4, "A6"), (2, 5, "F6"), (2, 11, "D6"), (4, 7, "C#7"),
                      (5, 4, "A6"), (5, 7, "F#6"), (6, 7, "F6"), (6, 15, "G6")):
        S.add("perc", Y_.blip(N(nt), .7, r), b, st, p=r.uniform(-.5, .5))
    # the one-beat hole in bar 4, and its fill
    S.add("fx", Y_.zap(1.0, r, 2600, 240, 0.16), 3, 8)
    for i in range(4):
        S.add("clap", Y_.snare(.45 + .15 * i, r, tone=200 + 12 * i, tail=0.045), 3, 12 + i, p=-.1 + .07 * i)
    S.add("perc", Y_.tom(.9, r, 139), 3, 14, p=-.3); S.add("perc", Y_.tom(.9, r, 104), 3, 15, p=.3)
    S.add("fx", Y_.swell(S.d(3.5), 1.0, r), 3, 12.5)
    # bar 8: fragments + rising run
    for i in range(4):
        S.add("clap", Y_.snare(.5 + .15 * i, r, tone=205 + 14 * i, tail=0.045), 7, 12 + i, p=.1 - .07 * i)
        S.add("perc", Y_.tom(.8, r, [104, 117, 139, 156][i]), 7, 12 + i, p=-.4 + .27 * i)
    S.kicks += [S.t(7, 12), S.t(7, 14)]
    S.add("kick", Y_.kick(.85, r, tail=47), 7, 12); S.add("kick", Y_.kick(.9, r, tail=47), 7, 14)
    S.add("fx", Y_.swell(S.d(4), 1.0, r), 7, 12)
    S.add("fx", Y_.zap(.8, r, 3000, 300, 0.1), 1, 7.5)           # tiny zip as the bell barges in
    for b in (0, 4, 8):
        S.add("fx", Y_.splash(1.0 if b else .8, r), b, 0)
    S.kicks.append(S.t(8, 0))
    S.add("kick", Y_.kick(1.0, r, tail=46, length=0.5, decay=0.22), 8, 0)
    S.add("clap", Y_.clap(.8, r, tail=0.12), 8, 0)

    # ------------------------------------------------------------------ mix
    st = S.stems
    d3, d2 = S.d(3), S.d(2)
    st["pluck"] = st["pluck"] + delay_st(st["pluck"], d3, d3, fb=.32, mix=.22) + verb(st["pluck"], PLATE, .10)
    st["bell"] = st["bell"] + delay_st(st["bell"], d2, d3, fb=.4, mix=.3, lp=6000) + verb(st["bell"], HALL, .22)
    st["chip"] = chorus(st["chip"], mix=.35)
    st["chip"] = st["chip"] + delay_st(st["chip"], d3, d2, fb=.3, mix=.16) + verb(st["chip"], PLATE, .14)
    st["stab"] = duck(chorus(st["stab"], mix=.3) + verb(st["stab"], PLATE, .16), S.kicks, 5)
    st["bass"] = duck(st["bass"], S.kicks, 7, release=0.12)
    st["clap"] = st["clap"] + verb(st["clap"], PLATE, .16, hp=600)
    st["perc"] = st["perc"] + verb(st["perc"], ROOM, .2)
    st["fx"] = st["fx"] + verb(st["fx"], HALL, .25)

    S.cue(0, 0, "X pluck tune starts on the first sample, kick + bounce bass under it")
    S.cue(1, 8, "INTERRUPT: bell cascade (3+3+2) cuts X off mid-phrase")
    S.cue(2, 0, "new thought: chip lead Z over the 'wrong' Bb chord")
    S.cue(3, 0, "X barges back in over C#7")
    S.cue(3, 8, "one-beat hole: zip down, then snare/tom/pluck fill")
    S.cue(4, 0, "RECONNECT: X asks on pluck, bell finishes the same tune an octave up")
    S.cue(5, 8, "Z answers X (bell shadows it)")
    S.cue(6, 0, "X and Z in unison, Bb -> G lift")
    S.cue(7, 0, "rapid fragments: X (beat 1), bell (beat 2), Z (beat 3), all three run up (beat 4)")
    S.cue(8, 0, "final hit F#m9 + bell tag of the X head")
    T = dict(kick=-15.0, bass=-17.0, pluck=-15.5, bell=-19.5, chip=-17.0, stab=-22.0, clap=-20.0, hats=-27.0,
             perc=-25.0, fx=-28.0)
    meta = dict(chords_per_bar=["F#m", "D", "Bb", "C#7", "F#m", "D", "Bb | G", "C#7", "F#m9 (hit)"])
    return finish(S, outdir, T, meta)


if __name__ == "__main__":
    import sys
    render(sys.argv[1] if len(sys.argv) > 1 else "..")
