"""
VERSION C -- THE INVISIBLE DEATH.  138 BPM, F minor, straight 16ths. 8 bars + final impact.

IDEA: hypnosis. A low wooden motif in dotted 8ths (3+3+3+3+2+2) jumps octaves against a four-on-the-floor
kick and a rolling 16th bass that fills every gap between the kicks. A haunting bamboo flute asks short
questions (C-Db-C: the Phrygian neighbour), an ocarina answers with a sigh. In bars 5-7 the flute plays the
GAS: a chromatic line sliding down from C6 to F5 in a limping 2-1-2-1-2-2-1-3 rhythm, like heavy air rolling
down the crater wall. Two short silences (an 8th at the end of bar 4, two beats at the end of bar 8) are
each paid off by an impact (timpani + sub + kick + the wooden motif's low F).

WOODEN MOTIF (marimba + log drum + modal wood, steps 0 3 6 9 12 14):
   Fm   F3  F4  C4  Ab3  F4  G4        "dum DUM da dum DUM di" (octave leaps 0->3 and 9->12)
   Db   Db3 Db4 Ab3 F3   Db4 Eb4
   Gb   Gb3 Gb4 Db4 Bb3  Gb4 F4        (Phrygian bII: the wrong world)
   C7b9 C3  C4  G3  E3   Bb3 Db4
"""
import numpy as np
from song import Song, n, SR
import players as P
from players import mel
import kinst as K
import lninst as L
import tet_inst as TI

BPM, SWING = 138.0, 0.5
CH = {"Fm": (41, [5, 8, 0]), "Db": (37, [1, 5, 8]), "Gb": (42, [6, 10, 1]), "C7b9": (36, [0, 4, 7, 10, 1]),
      "Bbm": (34, [10, 1, 5])}
PROG = ["Fm", "Fm", "Db", "C7b9", "Fm", "Gb", "Db", "C7b9", "Fm"]
MOTIF = {
    "Fm": ["F3", "F4", "C4", "Ab3", "F4", "G4"],
    "Db": ["Db3", "Db4", "Ab3", "F3", "Db4", "Eb4"],
    "Gb": ["Gb3", "Gb4", "Db4", "Bb3", "Gb4", "F4"],
    "C7b9": ["C3", "C4", "G3", "E3", "Bb3", "Db4"],
}
MSTEPS = [0, 3, 6, 9, 12, 14]
CANDS = {   # alternative wooden motifs tried (CANDIDATES.md)
    1: None,
    2: {"steps": [0, 2, 4, 7, 10, 12], "Fm": ["F3", "C4", "F4", "Eb4", "C4", "Ab3"]},          # straight-8th rocker
    3: {"steps": [0, 3, 6, 8, 11, 14], "Fm": ["F4", "F3", "Ab3", "C4", "F4", "Eb4"]},          # high-low inverted
}

# flute questions / ocarina answers / the gas line
FL = {
    0: "8:2:C5:sc.6 10:1:Db5 11:3:C5:v26 14:2:Ab4:f.3",
    1: "4:2:Ab5:sc.5 6:1:G5 7:4:F5:v24:f.4",                                      # ocarina answer
    2: "8:2:F5:sc.6 10:1:Gb5 11:3:F5:v26 14:2:Db5:f.3",
    3: "2:2:E5:sc.4 4:1:Db5 5:3:Db6:sc.8:v30 8:4:C6:v30 12:2:G5:f.6",            # octave jump, then the gap
    4: "0:2:C6:sc.6 2:1:B5 3:2:Bb5 5:1:A5 6:2:Ab5 8:2:G5 10:1:Gb5 11:4:F5:v28:f.3",   # THE GAS (descending)
    5: "4:1:F4 5:3:F5:sc.9 8:1:Eb5 9:1:Db5 10:4:C5:v28:f.5",                      # the cry: octave leap F4 -> F5
    6: "0:2:Bb5:sc.6 2:1:A5 3:2:Ab5 5:1:G5 6:2:Gb5 8:2:F5 10:1:E5 11:4:Eb5:v28:f.4",  # the gas again, a step lower
    7: "0:2:Db5:sc.5 2:1:C5 3:2:Db5 5:1:E5 6:6:C5:v34:f.2",                       # held into the silence
}
FL_INST = {1: "oca"}


def roll(S, bar, root, steps, vel=1.0, oct_steps=(7, 15)):
    """rolling 16th bass on the three 16ths between the kicks; an octave pop on the 'a' of beats 2 and 4"""
    for s in steps:
        m = root + (12 if s in oct_steps else 0)
        v = vel * (0.95 if s % 4 == 2 else 0.78) * S.vr(0.05)
        t = S.t(bar, s) + S.hum(0.8)
        S.add("bass", L.roll_bass(m, S.s16 * 0.82, v, S.rng, open_=0.65 if s % 4 == 2 else 0.35), t)
        S.note(t, "bass", m, S.s16 * 0.82, v)


def wood(S, bar, names, steps, vel=0.9):
    for i, (s, nm) in enumerate(zip(steps, names)):
        m = n(nm)
        t = S.t(bar, s) + S.hum(1.5)
        acc = 1.0 if i in (0, 1, 4) else 0.8
        d = S.s16 * 2.6
        S.add("marimba", K.sampled("mar", m, d, min(1.0, vel * acc * S.vr(0.06)), ring=0.22), t, pan=-0.12)
        S.add("wood", K.wood(m, d, vel * acc * 0.6, hard=0.75), t, pan=0.12)
        if m >= 53:
            S.add("balafon", K.sampled("baltr", m + 12, d * 0.6, 0.45 * acc, ring=0.1), t + 0.002, pan=0.3)
        S.note(t, "wood", m, d, vel * acc)
    # log drum doubles the rhythm (lo on the low notes, hi on the jumps)
    for i, s in enumerate(steps):
        S.add("slit", K.play_kit("slit", "lo" if i in (0, 3) else "hi", 0.7 * vel * S.vr(0.08)), S.t(bar, s) + S.hum(2),
              pan=-0.3)


def build(cand=1):
    S = Song("LAKE NYOS C - THE INVISIBLE DEATH", BPM, SWING, dur=15.0, seed=138)
    K.reseed(138)
    steps = MSTEPS
    motif = dict(MOTIF)
    if CANDS.get(cand):
        steps = CANDS[cand]["steps"]
        motif["Fm"] = CANDS[cand]["Fm"]
    for bar in range(8):
        ch = PROG[bar]
        root = CH[ch][0]
        gap = range(14) if bar == 3 else range(8) if bar == 7 else range(16)
        # ------------------------------------------- drums: electronic kick + organic skin
        ks = [s for s in (0, 4, 8, 12) if s in gap]
        P.kick_t(S, bar, steps=ks, vel=1.0, tail=51.9)
        for s in ks:
            S.add("skin", L.vhit("tapan", 0.55, S.rng, maxlen=0.35), S.t(bar, s) + 0.001)
            S.add("frame", K.play_kit("frame", "lo", 0.6), S.t(bar, s) + 0.002)
        P.clap(S, bar, steps=[s for s in (4, 12) if s in gap], vel=0.95, cajon=False)
        P.kit(S, bar, "tak", "frame", [(s, "hi", 0.75) for s in (4, 12) if s in gap], hum=1.0, pan=0.2)
        # offbeat accents: open hat + tambourine on every "&"
        for s in (2, 6, 10, 14):
            if s in gap:
                S.add("hat", L.vhit("hh_o" if s in (6, 14) else "hh_loose", 0.5 * S.vr(0.1), S.rng, lp=10000, maxlen=0.22),
                      S.t(bar, s) + S.hum(1.2), pan=0.3)
                S.add("tamb", K.play_kit("tamb", "hit", 0.45 * S.vr(0.1)), S.t(bar, s) + S.hum(2), pan=-0.35)
        P.shaker(S, bar, vel=0.5, acc=(0.4, 0.7, 0.55, 0.8), steps=[s for s in range(16) if s in gap], pan=-0.45)
        if bar in (2, 6):          # darbuka doum-tek runs, the organic engine of the groove
            P.kit(S, bar, "darbuka", "darbuka", [(s, "d3", 0.5 + 0.03 * s) for s in (9, 11, 13, 15)], pan=0.25)
        if bar == 3:               # toms falling into the gap (the motif's descent in drums)
            P.kit(S, bar, "tom", "tom", [(10, "hit", 0.6), (11, "hit", 0.65), (12, "hit", 0.75), (13, "hit", 0.85)],
                  pan=0.0, pitch=0.0)
        # ------------------------------------------- rolling bass
        rs = [s for s in range(16) if s % 4 != 0 and s in gap]
        roll(S, bar, root, rs, vel=1.0)
        # ------------------------------------------- the wooden motif
        names = motif.get(ch, MOTIF[ch])
        wood(S, bar, [nm for nm, s in zip(names, steps) if s in gap], [s for s in steps if s in gap], vel=0.9)
        # ------------------------------------------- flute / ocarina
        notes = mel(FL[bar])
        inst = FL_INST.get(bar, "flute")
        P.flute(S, bar, notes, trk="oca" if inst == "oca" else "flute", vel=0.95 if bar != 4 else 1.0, inst=inst,
                seed=bar * 13 + 5)
        if bar in (4, 6):          # the gas line is doubled an octave below, quietly: weight
            P.flute(S, bar, P.shift(notes, -12), trk="flute_lo", vel=0.5, seed=bar * 13 + 9)
            S.cue(S.t(bar), "THE GAS: chromatic descent", 3)
        if bar == 5:
            S.cue(S.t(bar, 5), "octave cry F4 -> F5", 3)
        if bar == 3:
            S.cue(S.t(bar, 5), "octave jump Db5 -> Db6", 2)
            S.cue(S.t(bar, 14), "GAP (1/8)", 3)
        if bar == 7:
            S.cue(S.t(bar, 8), "SILENCE (2 beats)", 3)
        S.section(bar, f"bar {bar + 1} {ch}")
    # ------------------------------------------- impacts after the gaps
    for bar, label in ((4, "IMPACT after the gap"), (8, "FINAL IMPACT (F minor)")):
        t = S.t(bar)
        big = bar == 8
        S.add("impact", L.impact(1.0 if big else 0.8, S.rng, f0=87.3, f1=43.65), t)
        S.add("timp", L.vhit("timp", 0.9 if big else 0.75, S.rng, midi=41, maxlen=1.6 if big else 0.9), t)
        S.add("clap", K.clap(1.0), t)
        S.add("hat", L.vhit("hh_o", 0.6, S.rng, lp=10000, maxlen=0.5), t, pan=0.3)
        if big:
            S.add("kick", TI.kick(1.0, S.rng, tail_hz=51.9), t)
            S.kicks.append(t)
            S.add("bass", L.roll_bass(29, 0.9, 1.0, S.rng, open_=0.4), t)
            for k, m in enumerate((41, 53, 60, 65)):
                S.add("marimba", K.sampled("mar", m, 1.0, 0.85, ring=0.5), t + 0.01 * k)
            P.flute(S, 8, mel("0:4:F5:sc.8:v30:f.5"), vel=0.85, seed=99)
        S.cue(t, label, 3)
    # the silence of bar 8 is not empty: a falling breath of air (soft swell) pulls into the impact
    sw = K.reverse_swell(P.stack([K.sampled("mar", m, 0.6, 0.7, ring=0.5) for m in (41, 48, 53)]), S.beat * 1.5)
    S.add("swell", sw, S.t(8) - S.beat * 1.5)
    S.section(8, "final impact Fm")
    return S


MIX = {
    "kick": dict(g=-2.0, hp=40), "skin": dict(g=-12.0, hp=60), "frame": dict(g=-11.0, hp=70),
    "clap": dict(g=-2.0, room=-13, hall=-19), "tak": dict(g=-10.0, room=-15),
    "hat": dict(g=-5.0, lp=10500, room=-20), "tamb": dict(g=-7.0, lp=10000), "shaker": dict(g=1.0, lp=11000),
    "darbuka": dict(g=-6.0, room=-15), "tom": dict(g=-6.0, room=-14, hall=-18),
    "bass": dict(g=-2.5, duck="bass", hp=38, par_sat=(2.5, 220, 1400, -14)),
    "marimba": dict(g=3.0, duck="inst", room=-15, hall=-18, eq=[("peak", 900, 0.9, 1.5)]),
    "wood": dict(g=-2.0, duck="inst", room=-16), "balafon": dict(g=-7.0, duck="inst", hall=-16),
    "slit": dict(g=-8.0, room=-15),
    "flute": dict(g=3.0, duck="inst", hall=-11, dly=-17, eq=[("peak", 1400, 0.8, 1.5)]),
    "oca": dict(g=3.0, duck="inst", hall=-10, dly=-16),
    "flute_lo": dict(g=-5.0, duck="inst", hall=-12),
    "impact": dict(g=-9.5, hp=40), "timp": dict(g=-5.0, hall=-14, hp=50), "swell": dict(g=-9.0),
    "_bus_eq": [("peak", 300, 0.9, -1.5), ("peak", 2400, 0.8, 2.5), ("highshelf", 5000, 0.7, 1.5)],
    "_hall_t60": 1.6, "_duck_bass": 12.0,
}
