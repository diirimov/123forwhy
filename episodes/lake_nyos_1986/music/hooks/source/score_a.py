"""
VERSION A -- THE CURSED LAKE.  134 BPM, D minor, light afro shuffle (swing 0.54). 8 bars + final hit.

IDEA: one sunny, playground-simple balafon riff that never changes its rhythm, while the harmony under it sinks
F -> Dm -> Eb -> A7(b9): the same tune turns from cheerful to wrong as the invisible gas settles. The bamboo
flute answers every call with a 3-note sigh whose last note lands lower each time (C6 -> F5 -> Eb5 -> C#5).
Rhythmic CO2 bubbles answer both of them on the last 16ths of each bar.

CALL (balafon, bars 1/3/5; 16ths):  D5 . A5 A5 . F5 A5 . C6 . A5 G5 . F5 . .     "dum-DA-da di-DA DEE-da-di DA"
     bar 7 (A7b9), the riff sinks:  C#5 . A5 A5 . F5 A5 . Bb5 . A5 G5 . E5 . .   (peak C6 -> Bb5, Hijaz colour)
ANSWER (flute, bars 2/4/6):         . . D6~ . C6 A5 <long note> ...           long note C6 / F5 / Eb5
BAR 8: the answer becomes a unison run (flute + balafon) down to C#5; one-beat stop (only bubbles), then the
       final hit on D minor (bar 9).
"""
import numpy as np
from song import Song, n, SR
import players as P
from players import mel
import kinst as K
import lninst as L
import hd_inst as HI

BPM, SWING = 134.0, 0.54
CH = {"F": (41, [5, 9, 0]), "C": (36, [0, 4, 7]), "Dm": (38, [2, 5, 9]), "Bb": (34, [10, 2, 5]),
      "Eb": (39, [3, 7, 10]), "A7": (33, [9, 1, 4, 7])}
PROG = ["F", "C", "Dm", "Bb", "Eb", "Eb", "A7", "A7", "Dm"]

# ---------------------------------------------------------------- melodies (candidates documented in CANDIDATES.md)
CALLS = {
    1: "0:2:D5 2:1:A5 3:2:A5 5:1:F5 6:2:A5 8:2:C6 10:1:A5 11:2:G5 13:2:F5",          # "lake ripple" (chosen)
    2: "0:1:A5 1:1:A5 2:2:C6 4:2:A5 6:1:G5 7:2:A5 9:1:F5 10:2:D5 12:1:F5 13:3:G5",   # "fisherman"
    3: "0:3:D6 3:3:A5 6:2:C6 8:1:A5 9:1:G5 10:2:F5 12:1:G5 13:3:A5",                 # "skipping stone"
}
CALL_SUNK = "0:2:C#5 2:1:A5 3:2:A5 5:1:F5 6:2:A5 8:2:Bb5 10:1:A5 11:2:G5 13:2:E5"

# flute answers: rhythm . . X(2) . Y Z <long>  -- the long note sinks each time
ANS = [
    "2:2:D6:sc.7 4:1:C6 5:1:A5:sl 6:6:C6:v24:sc.4",          # over C   (sunny question)
    "2:2:D6:sc.7 4:1:C6 5:1:A5:sl 6:6:F5:v26:f.3",           # over Bb  (settles)
    "2:2:D6:sc.7 4:1:C6 5:1:A5:sl 6:6:Eb5:v30:f.6",          # over Eb  (the wrong note, droops)
]
# bar 8: the answer turns into a unison run that falls to the leading tone, then the stop
RUN = "0:2:D6:sc.7 2:1:C6 3:1:A5 4:1:Bb5 5:1:A5 6:1:G5 7:1:F5 8:2:E5 10:2:C#5:x1.1"

# low marimba ostinato (step, chord-ladder index) -- interlocks with the call
OST = [(0, 0), (3, 2), (5, 1), (8, 3), (11, 2), (14, 4)]
# bounce bass (step, len, interval, vel, pop): offbeat bounce with an octave pop and a 5th pickup
RIFF = [(2, 1, 0, 0.95, False), (3, 1, 0, 0.5, False), (6, 1, 12, 0.82, True), (10, 1, 0, 0.95, False),
        (11, 1, 0, 0.5, False), (13, 1, 7, 0.72, False), (14, 1, 0, 0.9, False)]
CONGA = [(2, "open", 0.8), (3, "open", 0.55), (5, "mute", 0.4), (6, "tumba", 0.8), (7, "mute", 0.45),
         (10, "open", 0.82), (11, "open", 0.5), (13, "mute", 0.4), (14, "tumba", 0.9), (15, "q_mute", 0.5)]
SLIT = [(0, "lo", 0.85), (3, "hi", 0.7), (6, "hi", 0.75), (10, "lo", 0.8), (13, "hi", 0.65)]
BONGO = [(1, "hi_m", 0.35), (3, "hi", 0.5), (5, "hi_m", 0.3), (7, "lo", 0.45), (9, "hi_m", 0.35), (11, "hi", 0.5),
         (13, "hi_m", 0.3), (15, "lo", 0.5)]


def ladder(ch, base):
    pcs = CH[ch][1]
    return [m for m in range(base, base + 30) if m % 12 in pcs]


def build(cand=1):
    S = Song("LAKE NYOS A - THE CURSED LAKE", BPM, SWING, dur=15.2, seed=134)
    K.reseed(134)
    call = mel(CALLS[cand])
    for bar in range(8):
        ch = PROG[bar]
        root = CH[ch][0]
        stop = bar == 7                       # one-beat stop at the end of bar 8
        cut = range(12) if stop else range(16)
        # ------------------------------------------------ drums
        P.kick_t(S, bar, steps=[s for s in (0, 4, 8) if s in cut] + ([] if stop else [12]), vel=1.0, tail=55.0)
        P.kit(S, bar, "frame", "frame", [(s, "lo", 0.7) for s in (0, 4, 8, 12) if s in cut], hum=0.5)
        P.clap(S, bar, steps=(4,) if stop else (4, 12), vel=0.95)
        P.kit(S, bar, "cajon", "cajon", [(7, "slap_mp", 0.35), (15, "slap_mp", 0.4)][: 1 if stop else 2], pan=-0.3)
        P.shaker(S, bar, vel=0.6, steps=cut)
        for s in (2, 6, 10, 14):
            if s in cut:
                S.add("hat", K.soft_hat(0.5 * S.vr(), open_=(s == 14 and bar % 2 == 1)), S.t(bar, s) + S.hum(1.5), pan=0.2)
        P.kit(S, bar, "conga", "conga", [c for c in CONGA if c[0] in cut], vel=0.95, pan=0.3)
        if bar >= 2:
            P.kit(S, bar, "slit", "slit", [c for c in SLIT if c[0] in cut], vel=0.85, pan=-0.15)
            P.kit(S, bar, "cabasa", "cabasa", [(s, "hit", 0.45) for s in (2, 6, 10, 14) if s in cut], pan=0.5)
            P.kit(S, bar, "bongo", "bongo", [c for c in BONGO if c[0] in cut], vel=1.0, pan=0.45)
        if bar >= 4:                          # the forest of hands thickens as it darkens
            P.kit(S, bar, "hand", "frame", [(2, "hi", 0.55), (10, "hi", 0.6)] + ([] if stop else [(13, "hi", 0.4)]), pan=0.4)
        if bar in (3, 5):                     # bongo run into the next call
            P.kit(S, bar, "bongo", "bongo", [(s, "hi" if s % 2 == 0 else "lo", 0.4 + 0.05 * (s - 12)) for s in range(12, 16)],
                  pan=0.45)
        # ------------------------------------------------ bass
        P.bounce(S, bar, root if root >= 33 else root + 12, [r for r in RIFF if r[0] in cut], vel=1.0)
        # ------------------------------------------------ low marimba ostinato
        lad = ladder(ch, 50)
        for s, k in OST:
            if s in cut:
                t = S.t(bar, s) + S.hum(2.5)
                S.add("marimba", K.sampled("mar", lad[k], S.s16 * 2.4, 0.5 * S.vr(), ring=0.18), t,
                      pan=-0.25)
        # ------------------------------------------------ call / answer
        if bar in (0, 2, 4):
            P.mallet(S, bar, call, "balafon", inst="bal", vel=0.92, accents=(0, 3, 8, 11))
            if bar == 4:                      # the flute shadows the call an octave down: the colour darkens
                P.flute(S, bar, P.shift(call, -12), trk="flute_lo", vel=0.5, seed=41)
            S.cue(S.t(bar), "balafon call", 3)
        elif bar == 6:
            sunk = mel(CALL_SUNK)
            P.mallet(S, bar, sunk, "balafon", inst="bal", vel=0.95, accents=(0, 3, 8, 11))
            P.flute(S, bar, sunk, trk="flute", vel=0.62, seed=61)
            S.cue(S.t(bar), "sunken call (A7b9): flute joins in unison", 3)
        elif bar in (1, 3, 5):
            a = mel(ANS[(bar - 1) // 2])
            P.flute(S, bar, a, vel=0.95)
            S.cue(S.t(bar, 2), "flute answer", 2)
            # the balafon keeps a quiet echo under the long note
            P.mallet(S, bar, mel("9:1:A5 10:1:G5 11:2:A5"), "balafon", inst="baltr", vel=0.45, log=False)
        else:   # bar 7: unison run, then the stop
            r = mel(RUN)
            P.flute(S, bar, r, vel=1.0, seed=77)
            P.mallet(S, bar, r, "balafon", inst="bal", vel=0.9, accents=(0, 4, 10))
            S.cue(S.t(bar, 10), "C#5 accent before the stop", 3)
            S.cue(S.t(bar, 12), "STOP (bubbles only)", 3)
        # ------------------------------------------------ bubbles (rhythmic CO2)
        hi = ladder(ch, 81)
        if bar % 2 == 0 and bar != 6:
            P.bubbles(S, bar, [(14, hi[1], 0.6), (15, hi[2], 0.5)], vel=0.45 + 0.05 * bar)
        elif bar in (1, 3, 5):
            P.bubbles(S, bar, [(12, hi[0], 0.7), (13, hi[1], 0.6), (14.5, hi[2], 0.5)], vel=0.4 + 0.05 * bar)
        elif bar == 6:
            P.bubbles(S, bar, [(7, hi[0], 0.8), (14, hi[1], 0.6), (15, hi[3], 0.5)], vel=0.6)
        else:
            P.bubbles(S, bar, [(12, 81, 1.0), (13, 84, 0.8), (14, 86, 0.7), (14.5, 88, 0.6), (15, 89, 0.5),
                               (15.5, 93, 0.4)], vel=0.7)
        S.section(bar, f"bar {bar + 1} {ch}")
    # ------------------------------------------------ swell into the stop's downbeat and the final hit (bar 9)
    tf = S.t(8)
    sw = K.reverse_swell(P.stack([K.sampled("baltr", m, 0.6, 0.7, ring=0.5) for m in (62, 65, 69)]), S.beat)
    S.add("swell", sw, tf - S.beat)
    S.add("kick", P.TI.kick(1.0, S.rng, tail_hz=55.0), tf)
    S.kicks.append(tf)
    S.add("impact", L.impact(0.8, S.rng, f0=74, f1=36.7), tf)
    S.add("clap", K.clap(0.9), tf)
    S.add("frame", K.play_kit("frame", "lo", 0.9), tf + 0.002)
    P.kit(S, 8, "conga", "conga", [(0, "tumba", 0.9)], pan=0.3)
    for k, m in enumerate((50, 57, 62, 65, 69, 74)):
        S.add("balafon", K.sampled("bal" if m > 61 else "mar", m, 0.9, 0.75, ring=0.5), tf + 0.012 * k)
        S.note(tf + 0.012 * k, "balafon", m, 0.9, 0.75)
    P.flute(S, 8, mel("0:4:D5:v30:sc.5:f.2"), vel=0.9, seed=88)
    S.add("bass", K.bounce_bass([(0, 38)], 0.7, 1.0, decay=0.5), tf)
    S.note(tf, "bass", 38, 0.7, 1.0)
    P.bubbles(S, 8, [(2, 86, 0.6), (3.5, 90, 0.4)], vel=0.4)
    S.cue(tf, "FINAL HIT (D minor)", 3)
    S.section(8, "final hit Dm")
    return S


MIX = {
    "kick": dict(g=-2.5, hp=38), "frame": dict(g=-9.0, hp=70),
    "clap": dict(g=-2.5, room=-14, hall=-20), "cajon": dict(g=-6.0, room=-16),
    "shaker": dict(g=3.0, lp=11000, room=-18), "cabasa": dict(g=-1.0, lp=10500), "hat": dict(g=-4.0, room=-20),
    "conga": dict(g=-2.0, room=-15), "slit": dict(g=-6.5, room=-15), "bongo": dict(g=-5.0, room=-16),
    "hand": dict(g=-10.0, room=-16),
    "bass": dict(g=-1.0, duck="bass", hp=36, par_sat=(3.5, 200, 1200, 1.0)),
    "marimba": dict(g=-4.0, duck="inst", hp=110, hall=-18),
    "balafon": dict(g=3.0, duck="inst", hall=-16, room=-14, eq=[("peak", 2100, 0.8, 3.5)]),
    "flute": dict(g=2.5, duck="inst", hall=-12, dly=-20, eq=[("peak", 1400, 0.8, 1.5), ("peak", 2400, 1.0, 2.0)]),
    "flute_lo": dict(g=-3.5, duck="inst", hall=-12),
    "bubble": dict(g=-6.0, hall=-12, dly=-16, lp=4000),
    "swell": dict(g=-8.0), "impact": dict(g=-7.0, hp=32),
    "_bus_eq": [("peak", 300, 0.9, -1.5), ("peak", 2200, 0.8, 2.0), ("highshelf", 5000, 0.7, 1.0)],
    "_hall_t60": 1.4,
}
