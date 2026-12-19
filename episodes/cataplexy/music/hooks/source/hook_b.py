"""HOOK B - DON'T LAUGH.  138 BPM, B minor with a Phrygian C natural (the bII chord) and an F#7 that is a
tritone away from it; straight 16ths (no swing): hard, hypnotic, a little unsettling.

Identity: the music is trying NOT to laugh, and it fails.
  * The grand-piano riff IS the hook: three stabs that climb (steps 0, 3, 6: the 3+3 of a 3+3+2), a held
    breath (steps 8-11: the piano stops, the groove keeps rolling), then a descending 16th BURST (12-15) - the
    laugh escaping: F#-E-D-C# over Bm, G-F#-E-D over C (the F# rubs: Lydian, uneasy), E-D-C#-A# over F#7.
  * Rolling bass 'K b b b': the kick on the beat and three dark 16ths after it, every beat, so the low end
    never stops moving (C natural falls a half step into B; A# leads into B out of F#7).
  * Hats: straight 16ths accented on the 'e' and 'a' (the ticking of a held breath), open hat only with the
    stabs.
  * LAUGH_03_SUPPRESSED (bar 2): her nasal 'mmm' and a breath creep in over the riff, and her burst (0.908 s
    into the file) lands on bar 2 beat 3 - exactly inside the piano's held breath. Then the piano bursts.
  * LAUGH_04_INTERRUPTED (bar 4): she starts laughing on step 7 over the riff; on step 13 the ENTIRE band
    cuts out (dry and reverbs) for 3 sixteenths = 326 ms, while two of her syllables sound alone; her laugh
    breaks off by itself; bar 5 slams back harder (crash, sub, brass, octave bass, tambourine, floor toms).
  * Brass: sharp accents doubling the top stab (step 6) and the downbeats from bar 3; in the payoff the brass
    doubles the piano's burst.

bars (1-based)  1    full groove from sample 0: kick, rolling bass, the piano riff (Bm), hats, clap
                2    riff (G|C); LAUGH_03 'mmm'... breath... BURST inside the piano's held breath
                     beat 3-4: a white-noise riser + reversed cymbal into
                3    HOOK DOWNBEAT: the brass enters (+ sub); shaker, rim ticks
                4    riff (C|F#7), the third stab left out for her; LAUGH_04 from step 7;
                     steps 13-16: THE INTERRUPTION (326 ms, music muted)
                5    SLAM BACK: crash + sub + brass blast; octave bass, tambourine 16ths, floor toms
                6-7  riff with the brass doubling the bursts
                8    C|F#7, 32nd snare roll, brass + piano burst E-D-C#-A# into
                9    FINAL HIT on Bm: piano + brass + crash + sub, ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import cp_inst as C
import laughs
from parts import hits, kick4, Human
from cp_song import Song

B1, G1, C2, FS1 = 35, 31, 36, 30

# chord -> bass root
ROOT = {"Bm": B1, "G": G1, "C": C2, "F#7": FS1}
# the riff per bar: three climbing stab voicings (steps 0, 3, 6) and the 4-note burst (steps 12-15, top notes)
RIFF = {"Bm": ([[59, 62, 66, 71], [62, 66, 71, 74], [66, 71, 74, 78]], [78, 76, 74, 73]),
        "G|C": ([[55, 59, 62, 67], [59, 62, 67, 71], [62, 67, 71, 74]], [79, 78, 76, 74]),
        "C|F#7": ([[60, 64, 67, 72], [64, 67, 72, 76], [67, 72, 76, 79]], [76, 74, 73, 70])}
# brass voicing of the third stab (step 6) and of the downbeats
BRASS6 = {"Bm": [66, 71, 74], "G|C": [62, 67, 71], "C|F#7": [67, 72, 76]}
BRASS1 = {"Bm": [59, 62, 66], "G|C": [55, 59, 62], "C|F#7": [60, 64, 67]}
PAD = {"Bm": [59, 62, 66], "G": [59, 62, 67], "C": [60, 64, 67], "F#7": [58, 61, 64]}


def halves(c):
    h = c.split("|")
    return h if len(h) == 2 else [c, c]


def build():
    s = Song("CATAPLEXY_B_DONT_LAUGH", "DON'T LAUGH", 138, swing=0.5,
             key="B minor, Phrygian bII (C major), tritone F#7", t0=0.0)
    KW = dict(tune=46.2, start=215, p_tau=0.02, hold=0.03, decay=0.1, drive=2.1, click=0.24, knock=0.2,
              knock_hz=1700)
    plan = ["Bm", "G|C", "Bm", "C|F#7", "Bm", "G|C", "Bm", "C|F#7"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(8, 0, "Bm")
    s.section(0, "riff", "full groove from sample 0: kick, rolling bass, piano riff, hats, clap")
    s.section(1, "suppressed", "LAUGH_03: 'mmm', breath, burst inside the piano's held breath; riser")
    s.section(2, "hook", "brass accents enter (+ sub), shaker, rim ticks")
    s.section(3, "interrupted", "LAUGH_04 from step 7; steps 13-16 the whole band cuts out (326 ms)")
    s.section(4, "slam_back", "crash + sub + brass blast; octave bass, tambourine, floor toms")
    s.section(6, "payoff", "brass doubles the bursts; 32nd snare roll")
    s.section(8, "final_hit", "Bm: piano + brass + crash + sub, ring-out")

    # ------------------------------------------------------------ the laughs (whole, untouched)
    l3 = laughs.place(s, 3, s.t(1, 8), anchor=2, gain_db=6.5)
    s.cue(l3[0], "LAUGH", "LAUGH_03: her suppressed 'mmm'", 2)
    s.cue(l3[2], "LAUGH_HIT", "her burst, inside the piano's held breath (bar 2 beat 3)", 3)
    l4 = laughs.place(s, 4, s.t(3, 7), anchor=0, gain_db=0.5)
    s.cue(l4[0], "LAUGH_HIT", "LAUGH_04 starts over the riff", 3)
    s.mute(s.t(3, 13), s.t(4, 0), "THE INTERRUPTION: the whole band cuts out for 3 sixteenths; she laughs alone")
    s.cue(s.t(4, 0), "SLAM", "the beat slams back harder", 3)

    # ------------------------------------------------------------ drums
    for b in range(8):
        big = b >= 4
        kick4(s, b, (0, 4, 8, 12), vel=1.0, **KW)
        hits(s, "clap", I.clap, b, [(4, 1.0), (12, 1.0)], seed=1, tail=0.09, tone=1150)
        hits(s, "snare", I.snare_layer, b, [4, 12], vel=0.75, seed=2)
        hits(s, "ohat", I.ohat, b, [(x, 0.75) for x in (6, 14)], seed=3, length=0.14)
        hits(s, "hat", I.hat, b, [(x, 0.62 if x % 2 else (0.4 if x % 4 == 2 else 0.22)) for x in range(16)
                                  if x not in (6, 14)], seed=4)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.75 if x % 2 else 0.45) for x in range(16)], seed=5)
            hits(s, "rim", I.rim, b, [(x, 0.8) for x in (3, 6, 10, 13)], seed=6)
        if big:
            hits(s, "tamb", I.tamb, b, [(x, 0.8 if x % 4 == 2 else 0.42) for x in range(16)], seed=7)
            for x in (7, 15):
                s.add("tom", I.tom(0.7, f=82, dec=0.2, seed=b + x), s.t(b, x), pan=-0.2)
    # bar 2 beat 4: riser into the hook downbeat (it starts after her burst, never over it)
    s.add("riser", I.noise_sweep(s.t(2, 0) - s.t(1, 11), 0.8, f0=700, f1=6500, seed=3), s.t(1, 11))
    s.add("rev", I.reverse_cymbal(s.t(2, 0) - s.t(1, 12), 0.75), s.t(1, 12))
    s.cue(s.t(1, 11), "riser", "riser + reversed cymbal into the hook downbeat", 2)
    # bar 8 beat 4: a snare roll in 32nds, crescendo, under the brass/piano burst
    for k in range(8):
        x = 12 + 0.5 * k
        s.add("snare", I.snare_layer(0.35 + 0.08 * k, idx=60 + k), s.t(7, x))
    s.cue(s.t(7, 12), "fill", "32nd snare roll + brass/piano burst into the final hit", 2)

    # ------------------------------------------------------------ rolling bass: K b b b
    for b, c in enumerate(plan):
        hs = halves(c)
        nxt = halves(plan[b + 1])[0] if b < 7 else "Bm"
        hum = Human(b * 29 + 5)
        for x in range(16):
            if x % 4 == 0:
                continue                                  # the kick owns the beat
            nm = hs[0] if x < 8 else hs[1]
            root = ROOT[nm]
            iv, v = 0, (1.0 if x % 4 == 2 else 0.78)
            if x == 14:
                iv = 12
            if x == 15:
                # into Bm: from C the root itself is the Phrygian half-step pull (C -> B); out of F#7 the
                # leading tone A# (-> B); anywhere else the fifth
                iv = 0 if nm == "C" else (4 if nm == "F#7" else 7)
            m = root + iv
            t = s.t(b, x) + hum.ms(0.8)
            d = s.dur(b, x, 1) * 0.84
            s.add("bass", C.bass_rolling(m, d, v, cut=1.5 if x % 4 == 2 else 1.2, growl=0.6, seed=b * 16 + x), t)
            s.note("bass", t, m, d, v)
            if b >= 4 and x % 4 == 2:                     # the slam-back: an octave layer on the '&'
                s.add("bass_oct", C.bass_rolling(m + 12, d, 0.7, cut=1.2, seed=99 + x), t)

    # ------------------------------------------------------------ the piano riff (the hook)
    for b, c in enumerate(plan):
        stabs, burst = RIFF[c]
        hum = Human(b * 13 + 2)
        for k, x in enumerate((0, 3, 6)):
            if b == 3 and x == 6:
                continue                                  # bar 4: her laugh takes the third stab's place
            v = (0.82, 0.88, 0.98)[k]
            t = s.t(b, x) + hum.ms(1.2)
            d = s.dur(b, x, 1.6)
            s.add("piano", C.chord_piano(stabs[k], d, v, kind="grand", spread_ms=4, release=0.06, bright=2.0,
                                         seed=b * 3 + k), t)
            s.note("piano", t, stabs[k][-1], d, v)
        for k, m in enumerate(burst):
            x = 12 + k
            v = 0.95 - 0.06 * k
            t = s.t(b, x) + hum.ms(1.0)
            d = s.dur(b, x, 0.9)
            s.add("piano", C.chord_piano([m - 12, m], d, v, kind="grand", spread_ms=2, release=0.05, bright=2.0,
                                         seed=b * 7 + k), t)
            s.note("piano", t, m, d, v)
        s.cue(s.t(b, 12), "burst", f"piano burst bar {b + 1}", 1)

    # ------------------------------------------------------------ brass accents
    for b in range(2, 8):
        c = plan[b]
        if b in (2, 6):
            s.add("brass", C.brass(BRASS1[c], s.dur(b, 0, 1.5), 1.0 if b == 4 else 0.85, seed=b, fall=0.0,
                                   scoop=0.8), s.t(b, 0))
            s.note("brass", s.t(b, 0), BRASS1[c][-1], s.dur(b, 0, 1.5), 0.9)
        if b != 3:                                         # bar 4: the brass leaves room for her laugh
            s.add("brass", C.brass(BRASS6[c], s.dur(b, 6, 1.6), 0.9, seed=b * 5, scoop=0.6), s.t(b, 6))
            s.note("brass", s.t(b, 6), BRASS6[c][-1], s.dur(b, 6, 1.6), 0.9)
        if b >= 5:                                         # the brass laughs too: doubles the burst
            for k, m in enumerate(RIFF[c][1]):
                x = 12 + k
                s.add("brass", C.brass([m], s.dur(b, x, 0.85), 0.8 - 0.04 * k, seed=b * 9 + k, scoop=0.3,
                                       players=3), s.t(b, x))
                s.note("brass", s.t(b, x), m, s.dur(b, x, 0.85), 0.8)
    s.add("brass", C.brass([59, 62, 66, 71], s.dur(4, 0, 3), 1.0, seed=77, scoop=1.0, fall=1.5), s.t(4, 0))

    # ------------------------------------------------------------ a dark bed (very soft) from the hook on
    for b in range(2, 8):
        hs = halves(plan[b])
        segs = [(0, 16, hs[0])] if hs[0] == hs[1] else [(0, 8, hs[0]), (8, 5 if b == 3 else 8, hs[1])]
        for st, ln, nm in segs:
            s.add("pad", I.pad(PAD[nm], s.dur(b, st, ln) * 0.95, 0.45, cutoff=1100, attack=0.1,
                               release=0.06 if b == 3 and st == 8 else 0.25,
                               seed=b * 3 + st), s.t(b, st))

    # ------------------------------------------------------------ impacts
    for bar in (2, 4, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.9 if bar != 2 else 0.7, f0=95, f1=42), t)
        if bar != 2:                                      # the first crash is the slam-back (bar 5)
            s.add("crash", I.crash(0.85, idx=bar), t)
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("bass", C.bass_rolling(B1, 0.6, 1.0, cut=1.0), t8)
    s.add("bass_oct", C.bass_rolling(B1 + 12, 0.5, 0.7, cut=1.2), t8)
    s.add("clap", I.clap(1.0, idx=50, tail=0.14, tone=1150), t8)
    s.add("piano", C.chord_piano([47, 54, 59, 62, 66, 71], 0.9, 1.0, kind="grand", spread_ms=8, release=0.3,
                                 bright=1.5, seed=88), t8)
    s.add("brass", C.brass([59, 62, 66, 71], 0.55, 1.0, seed=99, scoop=0.9, fall=2.0), t8)
    s.cue(s.t(2, 0), "HOOK", "hook downbeat: brass enters + sub", 3)
    s.cue(t8, "FINAL", "final hit: Bm", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "laugh3": dict(g=0.0, plate=-15),
    "laugh4": dict(g=0.0, plate=-15),
    "kick": dict(g=-1.0),
    "bass": dict(g=0.5, sc=4.0, rel=0.06, eq=((130, 0.9, -1.5), (250, 1.0, -3.0), (700, 1.0, 2.5)), ld=1.5),
    "bass_oct": dict(g=-12.0, sc=4.0, rel=0.06, hp=120),
    "clap": dict(g=-2.0, plate=-13, room=-14),
    "snare": dict(g=-7.0, plate=-16, room=-14),
    "hat": dict(g=-11.5),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-18.0),
    "tamb": dict(g=-17.0),
    "rim": dict(g=-17.0, room=-12, ld=3.0),
    "tom": dict(g=-8.0, plate=-15, hp=60),
    "riser": dict(g=-17.0, hall=-14),
    "rev": dict(g=-13.0, hall=-14),
    "piano": dict(g=-4.5, sc=2.0, rel=0.09, room=-14, plate=-17, hp=120,
                  eq=((250, 1.0, -3.5), (500, 1.2, -1.5), (3000, 1.0, 1.5)), ld=5.0),
    "brass": dict(g=-8.0, sc=2.0, rel=0.1, plate=-15, hall=-19, hp=150, ld=5.0),
    "pad": dict(g=-17.0, sc=6.0, rel=0.16, chorus=0.4, hall=-12, hp=250, ld=4.0),
    "impact": dict(g=-6.5),
    "crash": dict(g=-14.0, hall=-18),
}
DELAY = 0.75 * 60 / 138
FADE_OUT = 0.3
