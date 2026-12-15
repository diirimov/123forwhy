"""COTARD SYNDROME - "Dead Man's Swing", full soundtrack score (62.5 s), built only from Hook A's material.

134 BPM, swung 8ths (0.63), C minor. 34 bars + a final hit on bar 35 (0-based bar 34, 60.896 s) ringing to 62.5 s.
Bars are 0-based here; the README numbers them from 1. Notes are tokens "NOTE:step:len[:vel]" on a 16-step grid.

Material (all from the approved Hook A preview):
  KNOCK   G5 G5 (push)G5, Ab twitch, G, Eb       - three repeated G's in a swung Charleston rhythm
  BLUE    Gb5 F5 Eb5                            - the blue b5 sinking
  CLIMB   the knock climbing Ab Bb C            - CLIMB -> PEAK (D6 Eb6 D6 B5, the b9 over G7)
  STAIR   C6 Bb Ab Gb F Eb D B                  - the chromatic staircase down into the hit
  ba-DAP  tenor-sax stabs on the & of 3 and the & of 4 (the DAP anticipates the next chord)
New in the full track, derived from that material: the knock transposed onto F minor (B section), the knock
re-harmonised in the relative major for the recovery (Abmaj7 - Bb - Eb - G7), and the Picardy C-major final hit.

The piano's tuning tracks her mind: an old theatre upright (3 c unison, +/-6 c per key) for most of the film, more
out of tune in the distorted-mind climax (+/-11 c), almost in tune in the recovery (+/-2 c), in tune on the final chord.

Sections (start bar -> story beat of the film brief):
   0  HOOK       0.000  "She was alive. But she believed she was dead."  (sax DAP under "dead"; no claps)
   2  WRONG      3.582  full groove: "Something felt wrong."
   6  HOLLOW    10.746  the bass drops out, the piano echoes (hollow chest); STOP on bar 9 beats 3-4 (17.015-17.910)
  10  EAT       17.910  the knock on F minor, sax answers every bar: "Why eat if you're already dead?"
  14  GHOST     25.075  full energy, tambourine: the street, "She felt like she no longer existed."
  18  NAME      32.239  two beats, then STOP (33.134-34.030); bar 19 = TITLE HIT (cymbal + tutti sax) "COTARD SYNDROME"
  22  DISTORT   39.403  climax: the piano drifts out of tune, toms, the staircase ... TAPE STOP on bar 25 beat 4
  26  RECOVER   46.567  relative major (Abmaj7 Bb Eb G7), vibraphone joins, piano almost in tune: "recovery is possible"
  30  RETURN    53.731  the final hook, full groove: "She began to believe she was alive." / "She was always alive."
  34  HIT       60.896  C MAJOR (Picardy third): the final chord rings out to 62.5 s
"""
import re

PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
      "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def m(name):
    mm = re.fullmatch(r"([A-G](?:#|b)?)(-?\d)", name)
    return 12 * (int(mm.group(2)) + 1) + PC[mm.group(1)]


def toks(bar, s, vel=0.8):
    out = []
    for tk in s.split():
        p = tk.split(":")
        v = float(p[3]) if len(p) > 3 else vel
        out.append((bar, float(p[1]), m(p[0]), float(p[2]), v))
    return out


CFG = dict(name="COTARD_SYNDROME_FINAL", title="Dead Man's Swing (full)", style="Dark Electro Swing", bpm=134.0,
           swing8=0.63, swing16=0.5, key="C minor (Ab7, G7b9, blue b5); recovery in Eb major; Picardy C major hit",
           n_bars=34, hit_bar=34, duration=62.5)

SECTIONS = [(0, "HOOK"), (2, "WRONG"), (6, "HOLLOW"), (10, "EAT"), (14, "GHOST"), (18, "NAME"), (22, "DISTORT"),
            (26, "RECOVER"), (30, "RETURN"), (34, "HIT")]
# (start bar, start step, end bar, end step): total stops (drums, bass, piano and sax silent; only tails ring)
STOPS = [(9, 8, 10, 0), (18, 8, 19, 0)]
TAPE_STOP = (25, 12, 26, 0)          # the whole band slows to a halt over beat 4 of bar 25
TITLE_HIT = (19, 0)

# ---------------------------------------------------------------- melody (right hand, doubled an octave below)
KNOCK = "G5:0:2 G5:2:2 G5:6:3.5 Ab5:10:2 G5:12:2 Eb5:14:2"
BLUE = "Gb5:0:4 F5:4:2 Eb5:6:3"
CLIMB = "G5:0:2 G5:2:2 G5:6:3.5 Ab5:10:2 Bb5:12:2 C6:14:2"
PEAK = "D6:0:2 Eb6:2:2 D6:4:2 B5:6:3"
STAIR = "C6:0:2 Bb5:2:2 Ab5:4:2 Gb5:6:2 F5:8:2 Eb5:10:2 D5:12:2 B4:14:2"

MEL = {
    0: KNOCK, 1: BLUE,                                            # HOOK (under the narration)
    2: CLIMB, 3: PEAK, 4: KNOCK, 5: STAIR,                        # WRONG
    6: KNOCK, 7: BLUE, 8: CLIMB, 9: "D6:0:2 Eb6:2:2 D6:4:2 B5:6:2",   # HOLLOW (peak cut by the stop)
    10: "C6:0:2 C6:2:2 C6:6:3.5 Db6:10:2 C6:12:2 Ab5:14:2",      # EAT: the knock on F minor
    11: KNOCK,
    12: "Gb5:0:4 F5:4:2 Eb5:6:2 C5:10:2 Eb5:12:2 Gb5:14:2",      # blue b5 sinks, climbs back up the Ab7
    13: "F5:0:2 Ab5:2:2 B5:4:2 D6:6:3.5 C6:10:2 B5:12:2 G5:14:2",   # up the G7b9, falls to G
    14: KNOCK, 15: BLUE, 16: CLIMB, 17: PEAK,                     # GHOST
    18: "G5:0:2 G5:2:2 G5:6:2",                                   # NAME: the knock breaks off ... STOP
    19: KNOCK, 20: BLUE, 21: CLIMB,                               # TITLE HIT on the first G of bar 19
    22: PEAK, 23: KNOCK, 24: "Gb5:0:4 F5:4:2 Eb5:6:2 Gb5:10:2 F5:12:2 Eb5:14:2", 25: STAIR,   # DISTORT
    26: KNOCK,                                                    # RECOVER: same knock, now over Abmaj7
    27: "F5:0:2 F5:2:2 F5:6:3.5 G5:10:2 F5:12:2 D5:14:2",         # a step down, the twitch opens to a tone
    28: "G5:0:2 G5:2:2 G5:6:3.5 Bb5:10:2 C6:12:2 D6:14:2",        # climbs higher, in major
    29: "Eb6:0:2 D6:2:2 C6:4:2 B5:6:3 D6:10:2 F6:12:2 G6:14:2",   # G7: the leading tone, then up to the return
    30: KNOCK, 31: BLUE, 32: CLIMB, 33: STAIR,                    # RETURN
}
HIT_NOTES = ["C5", "E5", "G5", "C6"]                               # Picardy third

CHORDS = {0: "Cm", 1: "Ab7", 2: "Cm", 3: "G7b9", 4: "Cm", 5: "Ab7|G7b9",
          6: "Cm", 7: "Ab7", 8: "Cm", 9: "G7b9",
          10: "Fm", 11: "Cm", 12: "Ab7", 13: "G7b9",
          14: "Cm", 15: "Ab7", 16: "Cm", 17: "G7b9",
          18: "Cm", 19: "Cm", 20: "Ab7", 21: "Cm",
          22: "G7b9", 23: "Cm", 24: "Ab7", 25: "Ab7|G7b9",
          26: "Abmaj7", 27: "Bb", 28: "Eb", 29: "G7",
          30: "Cm", 31: "Ab7", 32: "Cm", 33: "Ab7|G7b9", 34: "C"}

SAX = {"Cm": ["G3", "C4", "Eb4", "G4"], "Ab7": ["Gb3", "C4", "Eb4", "Ab4"], "G7b9": ["F3", "B3", "D4", "Ab4"],
       "Fm": ["F3", "Ab3", "C4", "F4"], "Abmaj7": ["G3", "C4", "Eb4", "G4"], "Bb": ["F3", "Bb3", "D4", "F4"],
       "Eb": ["G3", "Bb3", "Eb4", "G4"], "G7": ["F3", "B3", "D4", "G4"], "C": ["G3", "C4", "E4", "G4"]}
LH = {"Cm": ["G3", "C4", "Eb4"], "Ab7": ["Gb3", "C4", "Eb4"], "G7b9": ["F3", "Ab3", "B3", "D4"],
      "Fm": ["F3", "Ab3", "C4"], "Abmaj7": ["G3", "C4", "Eb4"], "Bb": ["F3", "Bb3", "D4"],
      "Eb": ["G3", "Bb3", "Eb4"], "G7": ["F3", "B3", "D4"], "C": ["G3", "C4", "E4"]}

# (bar, step, chord, len16, vel): "ba" on the & of 3, "DAP" on the & of 4 (anticipating the next bar)
STABS = [(1, 10, "Ab7", 1.4, 0.72), (1, 14, "Cm", 2.6, 0.95),
         (3, 10, "G7b9", 1.4, 0.72), (3, 14, "Cm", 2.6, 0.95),
         (5, 0, "Ab7", 1.4, 0.7), (5, 8, "G7b9", 1.4, 0.75),
         (7, 10, "Ab7", 1.4, 0.7), (7, 14, "Cm", 2.6, 0.9),
         (9, 0, "G7b9", 1.2, 0.7),
         (10, 10, "Fm", 1.4, 0.72), (10, 14, "Cm", 2.6, 0.92),
         (11, 10, "Cm", 1.4, 0.7), (11, 14, "Ab7", 2.6, 0.9),
         (12, 10, "Ab7", 1.4, 0.72), (12, 14, "G7b9", 2.6, 0.92),
         (13, 10, "G7b9", 1.4, 0.74), (13, 14, "Cm", 2.6, 0.97),
         (15, 10, "Ab7", 1.4, 0.74), (15, 14, "Cm", 2.6, 0.97),
         (17, 10, "G7b9", 1.4, 0.74), (17, 14, "Cm", 2.6, 0.97),
         (18, 0, "Cm", 1.4, 0.8),
         (19, 0, "Cm", 3.0, 1.0),                                  # TITLE HIT
         (20, 10, "Ab7", 1.4, 0.74), (20, 14, "Cm", 2.6, 0.97),
         (21, 10, "Cm", 1.4, 0.72), (21, 14, "G7b9", 2.6, 0.97),
         (22, 10, "G7b9", 1.4, 0.76), (22, 14, "Cm", 2.6, 1.0),
         (24, 10, "Ab7", 1.4, 0.76), (24, 14, "Ab7", 2.6, 1.0),
         (25, 0, "Ab7", 1.4, 0.74), (25, 8, "G7b9", 1.4, 0.8),
         (27, 10, "Bb", 1.4, 0.55), (27, 14, "Eb", 2.6, 0.7),
         (29, 10, "G7", 1.4, 0.68), (29, 14, "Cm", 2.6, 0.9),
         (31, 10, "Ab7", 1.4, 0.74), (31, 14, "Cm", 2.6, 0.97),
         (33, 0, "Ab7", 1.4, 0.72), (33, 8, "G7b9", 1.4, 0.78),
         (34, 0, "C", 5.0, 1.0)]

# bass: root on the beat, octave pop on the swung & (None = rest)
BASS = {0: "C2 G1 C2 G1", 1: "Ab1 Eb2 Ab1 G1", 2: "C2 G1 C2 Ab1", 3: "G1 D2 G1 B1", 4: "C2 G1 C2 G1",
        5: "Ab1 Eb2 G1 B1",
        6: "- - - -", 7: "- - - -",                               # HOLLOW: no bass
        8: "C2 G1 C2 Ab1", 9: "G1 D2 - -",
        10: "F1 C2 F1 Ab1", 11: "C2 G1 C2 G1", 12: "Ab1 Eb2 Ab1 Gb1", 13: "G1 D2 G1 B1",
        14: "C2 G1 C2 G1", 15: "Ab1 Eb2 Ab1 G1", 16: "C2 G1 C2 Ab1", 17: "G1 D2 G1 B1",
        18: "C2 G1 - -", 19: "C2 G1 C2 G1", 20: "Ab1 Eb2 Ab1 G1", 21: "C2 G1 C2 Ab1",
        22: "G1 D2 G1 B1", 23: "C2 G1 C2 G1", 24: "Ab1 Eb2 Ab1 G1", 25: "Ab1 Eb2 G1 B1",
        26: "Ab1 Eb2 Ab1 Eb2", 27: "Bb1 F1 Bb1 F1", 28: "Eb2 Bb1 Eb2 Bb1", 29: "G1 D2 G1 B1",
        30: "C2 G1 C2 G1", 31: "Ab1 Eb2 Ab1 G1", 32: "C2 G1 C2 Ab1", 33: "Ab1 Eb2 G1 B1"}

# piano detune zones: (first bar, last bar, unison cents, per-key cents, echo mix)
TUNING = [(0, 5, 3.0, 6.0, 0.07), (6, 9, 3.0, 6.0, 0.24), (10, 21, 3.0, 6.0, 0.07), (22, 25, 6.0, 11.0, 0.12),
          (26, 29, 1.5, 2.0, 0.09), (30, 34, 2.5, 4.5, 0.07)]


def in_stop(bar, step):
    for (b0, s0, b1, s1) in STOPS + [TAPE_STOP]:
        if (bar, step) >= (b0, s0) and (bar, step) < (b1, s1):
            return True
    return False


def chord_at(bar, step):
    chs = CHORDS[bar].split("|")
    return chs[min(int(step // (16 // len(chs))), len(chs) - 1)]


def score():
    ev = {k: [] for k in ("lead", "lead_lo", "lh", "sax", "bass", "vibes", "kick", "clap", "snare", "hat", "ohat",
                          "tamb", "tom", "cym")}
    sec = {}
    for b0, nm in SECTIONS:
        for b in range(b0, 35):
            sec[b] = nm
    # ---------------------------------------------------------------- piano melody
    for b, s in MEL.items():
        for (bar, stp, mi, ln, v) in toks(b, s, 0.8):
            acc = 1.0 if stp in (0, 6, 10) else (0.9 if stp == 12 else 0.82)
            if MEL[b] == STAIR:
                acc = 0.84 + 0.02 * (stp / 2)                       # the staircase grows into what follows
            if sec[b] == "HOOK":
                acc *= 0.9
            if sec[b] == "RECOVER":
                acc *= 0.86
            if b == 19 and stp == 0:
                acc = 1.12                                          # the title hit
            ev["lead"].append((bar, stp, mi, ln, v * acc))
            lo = 0.45 if sec[b] == "HOLLOW" and b < 8 else 0.62     # hollow: a thinner, single-line knock
            ev["lead_lo"].append((bar, stp, mi - 12, ln, lo * v * acc))
            if sec[b] == "RECOVER":
                ev["vibes"].append((bar, stp, mi, ln, 0.55 * acc))
            if sec[b] == "RETURN":
                ev["vibes"].append((bar, stp, mi, ln, 0.3 * acc))
    for nm in HIT_NOTES:
        ev["lead"].append((34, 0, m(nm), 7, 0.92))
        ev["lead_lo"].append((34, 0, m(nm) - 12, 7, 0.6))
        ev["vibes"].append((34, 0, m(nm), 7, 0.5))
    # ---------------------------------------------------------------- piano left hand: stride "pah" on 2 and 4
    for bar in range(34):
        for stp in (4, 12):
            if in_stop(bar, stp):
                continue
            ch = chord_at(bar, stp)
            v = 0.5 if stp == 4 else 0.56
            if sec[bar] in ("HOOK", "RECOVER"):
                v *= 0.85
            for nm in LH[ch]:
                ev["lh"].append((bar, stp, m(nm), 1.6, v))
    for nm in ["C3", "G3", "C4", "E4"]:
        ev["lh"].append((34, 0, m(nm), 7, 0.75))
    for (bar, stp, ch, ln, v) in STABS:
        ev["sax"].append(dict(bar=bar, step=stp, chord=ch, notes=[m(x) for x in SAX[ch]], len=ln, vel=v))
    # ---------------------------------------------------------------- bass
    for bar, roots in BASS.items():
        for bt, r in enumerate(roots.split()):
            if r == "-" or in_stop(bar, bt * 4):
                continue
            ev["bass"].append((bar, bt * 4, m(r), 1.7, 1.0 if bt in (0, 2) else 0.92))
            if not in_stop(bar, bt * 4 + 2):
                ev["bass"].append((bar, bt * 4 + 2, m(r) + 12, 1.1, 0.68))
    ev["bass"].append((34, 0, m("C2"), 9, 1.0))
    # ---------------------------------------------------------------- drums
    for bar in range(34):
        s = sec[bar]
        for stp in (0, 4, 8, 12):
            if not in_stop(bar, stp):
                ev["kick"].append((bar, stp, 1.0 if stp == 0 else 0.93))
        clap_on = s not in ("HOOK",) and not (s == "RECOVER" and bar < 28)
        for stp in (4, 12):
            if in_stop(bar, stp):
                continue
            if clap_on:
                ev["clap"].append((bar, stp, 0.9))
                ev["snare"].append((bar, stp, 0.62))
            else:
                ev["snare"].append((bar, stp, 0.34 if s == "HOOK" else 0.3))   # soft backbeat only
        for stp in range(0, 16, 2):
            if in_stop(bar, stp):
                continue
            v = 0.85 if stp % 4 == 2 else 0.5
            if s in ("HOOK", "RECOVER"):
                v *= 0.7
            if s == "HOLLOW" and bar < 8:
                v *= 0.8
            ev["hat"].append((bar, stp, v))
        if s in ("GHOST", "DISTORT", "RETURN") or (s == "NAME" and bar > 18):
            for stp in (2, 6, 10, 14):
                if not in_stop(bar, stp):
                    ev["tamb"].append((bar, stp, 0.55 if stp in (6, 14) else 0.4))
    ev["kick"].append((34, 0, 1.0))
    for (bar, stp, ch, ln, v) in STABS:                            # open hat + ghost snare under each "DAP"
        if stp == 14:
            ev["ohat"].append((bar, 14, 0.8 * v))
            ev["snare"].append((bar, 14, 0.3))
    fills = {5: (12, 13, 14, 15), 13: (12, 13, 14, 15), 17: (12, 13, 14, 15), 33: (12, 13, 14, 15)}
    for bar, steps in fills.items():                               # swung pickup fills into the next section
        for i, stp in enumerate(steps):
            ev["snare"].append((bar, stp, 0.45 + 0.13 * i))
    for i, stp in enumerate(range(0, 16)):                         # bar 29: a 16th snare build into the RETURN
        if stp >= 4:
            ev["snare"].append((29, stp, 0.18 + 0.045 * i))
    for i, (stp, f) in enumerate(((12, 0), (13, 1), (14, 1), (15, 2))):   # tom fill into the DISTORT climax
        ev["tom"].append((21, stp, f, 0.6 + 0.1 * i))
    for i, (stp, f) in enumerate(((8, 0), (10, 1), (12, 2), (14, 2))):
        ev["tom"].append((23, stp, f, 0.5 + 0.08 * i))
    ev["cym"] += [(0, 0, 0.45), (2, 0, 0.75), (10, 0, 0.7), (14, 0, 0.85), (19, 0, 1.0), (22, 0, 0.9),
                  (26, 0, 0.45), (30, 0, 0.9), (34, 0, 1.0)]
    return ev, sec
