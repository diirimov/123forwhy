"""THE KING'S LAST BALL, the full dance: 33 bars at 132 BPM = 60.000 s, twelve triplet slots to the bar.

Bars 1-8 are the approved hook, rendered by its own frozen score (../../hooks/source/v3_kings_last_ball.py) and not touched
here; its final hit is the downbeat of bar 9. This file writes bars 9-33. Notation: one token per note, a dash adds a slot.

  A2  9-16  the ball grows   B-strain (the hook's rhythm on a new A-G double-tonic tune, thirds and fourths in the shawms, a
                             tenor in the bombard), then the hook thrown between fiddles and shawms, then the hook in running triplets
  T  17-20  the torch        the same dance over a floor that climbs A - Bb - C - D - E, each phrase a step higher
  F  21-27  the fire         hook in full unison, curdled hook, B-strain with Bb, and one bar of twelve falling notes
  D  28-31  the four         the hook in minor on one low vielle, answered by one fiddle; real men's voices hold the chords
  E  32-33  the memory       the hook on a pipe, four falling notes for the four dead; tutti cadence that runs into bar 1
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.normpath(os.path.join(HERE, "../../hooks/source")))
import numpy as np
import gw_inst as GW, instruments as I, samples as S, kz2_inst as Z, bm_inst as B
from bm_kit import claps
from parts import Human
from kz_song import Song
from dsp import SR
import v3_kings_last_ball as V3
BPM = 132; BEAT = 60 / BPM; BARS = 33; KICK = V3.KICK
T = lambda b, p: (b * 4 + p / 3) * BEAT
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
MIXO, PHRY, MIN, FMAJ = (9, 11, 1, 2, 4, 6, 7), (9, 10, 1, 2, 4, 5, 7), (9, 11, 0, 2, 4, 5, 7), (9, 10, 0, 2, 4, 5, 7)


def nn(s): a = PC[s[0]] + (1 if "#" in s else -1 if "b" in s else 0); return a + 12 * (int(s[-1]) + 1)


def ph(txt, scale=MIXO, start=0, vel=1., orn=True, plain=False):
    """Phrase text -> performed notes, with the hook's own accents: strong on the four beats, light and slurred inside a beat."""
    out = []; p = start
    for tok in txt.split():
        l = 1 + tok.count("-"); s = tok.replace("-", "")
        if s != ".":
            m = nn(s); o = {}; q = p % 12; one = out and out[-1][1] == 1 and abs(out[-1][0] + 1 - p) < 1e-6
            if q % 3 == 0:
                o = dict(v={0: 1.12, 3: 1.05, 6: 1.08, 9: 1.12}[q], acc={0: .25, 3: .15, 6: .2, 9: .22}[q])
                if orn and not plain and q in (0, 9) and l >= 2: o["grace"] = next(m + k for k in (1, 2, 3) if (m + k) % 12 in scale)
            else:
                o = dict(v=.93)
                if one and out[-1][2] != m and abs(out[-1][2] - m) <= 3: o["slur"] = True
            o["v"] *= vel; out.append((p, l if l < 4 else l - .4, m, o))
        p += l
    return out


# ------------------------------------------------------------------------------------------------ the tune
LEAD = {
    8:  ph(". . C#6 B5- G5 A5 B5 G5 E5--"),
    9:  ph("G5- B5 A5- F#5 G5 A5 F#5 D5--"),
    10: ph("A5- C#6 B5- G5 A5 C#6 D6 E6--"),
    11: ph("D6 C#6 B5 A5 G5 B5 A5--- E5 G5"),
    12: ph("A5- F#5 E5- C#5"),                       # call
    13: ph("B4- C#5 D5- B4"),
    14: ph("A5 G5 F#5 E5 D5 C#5 D5 E5 F#5 E5--"),
    15: ph("G5 F#5 E5 D5 C#5 B4 A4- B4 C#5 D5 E5"),
    16: ph("F5- E5 D5- E5 F5 E5 D5 C#5--", PHRY),
    17: ph("G5- F5 E5- F5 G5 F5 E5 D5--", PHRY),
    18: ph("A5- G5 F5- G5 A5 G5 F5 E5--", FMAJ),
    19: ph("Bb5- A5 G5- A5 Bb5 C6 D6 E6--", FMAJ),
    20: ph("A5- F#5 E5- C#5 D5 E5 D5 C#5--"),
    21: ph("B4- C#5 D5- B4 D5 E5 F#5 G5--"),
    22: ph("A5- F5 E5- C5 D5 E5 F5 E5--", FMAJ),
    23: ph("G5 F5 E5 D5 C5 Bb4 A4--- E5 G5", FMAJ),
    24: ph("A5- C#6 Bb5- G5 A5 Bb5 G5 E5--", PHRY),
    25: ph("G5- Bb5 A5- F5 G5 A5 F5 E5--", PHRY),
    26: ph("D6 C#6 Bb5 A5 G5 F5 E5 D5 C#5 Bb4 A4-", PHRY),
    27: ph("A4- F4 E4- C4 D4 E4 D4 C4--", MIN),      # solo vielle
    28: ph("B3- C4 D4- B3 D4 E4 F4 E4--", MIN),
    29: ph("A5- G5 F5- E5 F5 G5 A5 C6--", FMAJ),     # solo fiddle
    30: ph("Bb5- A5 G5- F5 E5 D5 C#5 E5--", PHRY),
    31: ph("A5- F#5 E5- C#5 D5 E5 F#5 E5--"),        # pipe
    32: ph("G5 F#5 E5 D5 C#5 B4 A4--- E5 G5"),
}
i19 = LEAD[19]; i19[-1] = i19[-1][:3] + (dict(v=1.18, acc=.25, turn=1),)
# short notes that the wood of the fiddle swallows get a little more bow (measured on the lead stem)
BOW = {(10, 8): 1.32, (10, 9): 1.35, (11, 0): 1.35, (22, 8): 1.6, (25, 8): 1.4, (30, 3): 1.35, (32, 2): 1.4}
bow = lambda b, nt: [(p, l, m, dict(o, v=o["v"] * BOW.get((b, p), 1.))) for p, l, m, o in nt]
# second voice: thirds, fourths and fifths under the tune, never in parallel sixths with a wrong note
UNDER = {
    8: ph("E5- A5 F#5- E5 E5 F#5 E5 C#5--"), 9: ph("D5- G5 E5- D5 D5 F#5 D5 B4--"), 10: ph("E5- A5 F#5- E5 E5 A5 B5 C#6--"), 11: ph("A5 A5 G5 F#5 D5 G5 E5---"),
    14: ph("E5 E5 C#5 C#5 B4 A4 A4 C#5 D5 C#5--"), 15: ph("E5 D5 B4 B4 A4 G4 E4- G4 A4 B4 C#5"),
    20: ph("E5- C#5 A4- A4 A4 C#5 B4 A4--"), 21: ph("G4- A4 B4- G4 B4 C#5 D5 D5--"), 22: ph("C5- C5 A4- A4 A4 C5 C5 A4--", FMAJ), 23: ph("D5 D5 Bb4 Bb4 F4 F4 E4---", FMAJ),
    24: ph("E5- A5 G5- E5 E5 G5 E5 C#5--", PHRY), 25: ph("D5- G5 F5- D5 E5 F5 D5 C#5--", PHRY), 26: ph("Bb5 A5 G5 F5 E5 D5 C#5 Bb4 A4 G4 E4-", PHRY),
}
ANSWER = {12: (ph("D5 E5 D5 C#5--", start=6), ph("A4 B4 A4 A4--", start=6)), 13: (ph("D5 E5 F#5 G5--", start=6), ph("B4 C#5 D5 D5--", start=6))}
TENOR = {8: "A3-- C#4-- E4-- C#4--", 9: "D4-- B3-- G3-- B3--", 10: "C#4-- E4-- A3-- C#4--", 11: "F#3-- A3-- E4-----", 12: "A3-- C#4-- A3-- E4--", 13: "G3-- B3-- D4-- B3--", 14: "C#4-- E4-- A3-- C#4--", 15: "B3-- G3-- A3-- C#4--",
         16: "D4----- C#4-----", 17: "D4----- D4-----", 18: "F4----- E4-----", 19: "G4----- Bb4-----",
         20: "A3-- E4-- A3-- E4--", 21: "G3-- D4-- G3-- B3--", 22: "F3-- C4-- F3-- A3--", 23: "Bb3-- F3-- E4-----", 24: "A3-- E4-- A3-- E4--", 25: "Bb3-- G3-- E4-- A3--", 26: "D4-- A3-- E4-- A3--",
         29: "F4----- A4-----", 30: "D4----- E4-----", 31: "C#4----- C#4-----"}
REPLY = {8: (85, 88, 85), 9: (83, 86, 83), 10: (81, 85, 81), 14: (81, 85, 88), 16: (85, 86, 84), 17: (86, 87, 85), 18: (88, 89, 87), 20: (88, 85, 81), 21: (86, 83, 82), 22: (88, 84, 81), 24: (85, 88, 82), 25: (85, 88, 85), 27: (76, 72, 69), 28: (79, 77, 76)}
# ------------------------------------------------------------------------------------------------ the floor: (first half, second half)
BASS = {8: (33, 33), 9: (31, 31), 10: (33, 33), 11: (38, 33), 12: (33, 33), 13: (31, 31), 14: (33, 33), 15: (40, 33), 16: (33, 33), 17: (34, 34), 18: (36, 36), 19: (38, 40),
        20: (33, 33), 21: (31, 31), 22: (41, 41), 23: (34, 33), 24: (33, 33), 25: (34, 40), 26: (38, 33), 27: (33, 33), 28: (31, 40), 29: (41, 41), 30: (34, 33), 31: (33, 33), 32: (40, 33)}
FIFTH = {19: (7, 6), 25: (7, 5)}                                                                       # the bass's fifth where 7 semitones would clash
OUT11 = {8: 12, 9: 12, 10: 5, 11: 12, 12: -1, 13: 2, 14: 12, 15: 12, 16: 1, 17: 2, 18: 1, 19: 12, 20: -1, 21: -1, 22: -7, 23: 12, 24: 1, 25: -1, 26: 12, 27: -2, 28: 1, 29: 5, 30: 12, 31: 7, 32: 12}   # last slot leans into the next root
A_, G_, Em, D_, Dm, Gm, FC, C_, Edim, F_, Bb, A5, A7, Am = (57, 64, 69, 73), (55, 62, 67, 71), (52, 59, 64, 67), (54, 62, 66, 69), (57, 62, 65, 69), (58, 62, 67, 70), (60, 65, 69, 72), (60, 64, 67, 72), (58, 64, 67, 70), (53, 60, 65, 69), (58, 62, 65, 70), (57, 64, 69, 76), (57, 64, 67, 73), (57, 64, 69, 72)
CH = {8: (A_, A_, "A"), 9: (G_, G_, "G"), 10: (A_, A_, "A"), 11: (D_, A_, "D A"), 12: (A_, A_, "A"), 13: (G_, G_, "G"), 14: (A_, A_, "A"), 15: (Em, A_, "Em A"), 16: (Dm, A_, "Dm/A A"), 17: (Gm, Gm, "Gm/Bb"), 18: (FC, C_, "F/C C"), 19: (Gm, Edim, "Gm/D Edim"),
      20: (A_, A_, "A"), 21: (G_, G_, "G"), 22: (F_, F_, "F"), 23: (Bb, A5, "Bb A5"), 24: (A_, A_, "A(b9)"), 25: (Gm, A7, "Gm/Bb A7/E"), 26: (Dm, A_, "Dm A"), 27: (Am, Am, "Am"), 28: (G_, Em, "G Em"), 29: (F_, F_, "F"), 30: (Bb, A_, "Bb A"), 31: (A_, A_, "A"), 32: (Em, A_, "Em A")}
DRONE = {8: ((57, 64),) * 2, 9: ((55, 62),) * 2, 10: ((57, 64),) * 2, 11: ((57, 62), (57, 64)), 12: ((57, 64),) * 2, 13: ((55, 62),) * 2, 14: ((57, 64),) * 2, 15: ((52, 59), (57, 64)), 16: ((57, 62), (57, 64)), 17: ((58, 62),) * 2, 18: ((60, 65), (60, 67)), 19: ((62, 67), (58, 64)),
         20: ((57, 64),) * 2, 21: ((55, 62),) * 2, 22: ((53, 60),) * 2, 23: ((58, 65), (57, 64)), 24: ((57, 64),) * 2, 25: ((58, 62), (57, 64)), 26: ((57, 62), (57, 64)), 27: ((57, 64),) * 2, 28: ((55, 62), (52, 59)), 29: ((53, 60),) * 2, 30: ((58, 65), (57, 64)), 31: ((57, 64),) * 2, 32: ((52, 59), (57, 64))}
CHOIR = {10: ((57, 64, 69), 1.6, 0, .55), 14: ((57, 61, 64), 1.6, 0, .55), 16: ((57, 62, 65), .82, 0, .8), 17: ((58, 62, 67), 1.6, 0, .9), 18: ((60, 65, 69), .82, 0, 1.), 19: ((62, 67, 70), .82, 0, 1.05), 22: ((53, 57, 60), 1.7, 0, 1.), 24: ((57, 61, 64), 1.6, 0, .9),
         25: ((58, 62, 67), 1.0, -1., 1.), 27: ((57, 60, 64), 1.75, 0, 1.), 28: ((55, 59, 62), .85, 0, 1.), 29: ((53, 57, 60), 1.75, 0, 1.05), 30: ((58, 62, 65), .85, 0, 1.05), 31: ((57, 61, 64), 1.6, 0, .7)}
CHOIR2 = {16: ((57, 61, 64), .8, 0, .8), 18: ((60, 64, 67), .8, 0, 1.), 19: ((64, 67, 70), .85, .5, 1.15), 28: ((52, 55, 59), .8, 0, .95), 30: ((57, 61, 64), .8, 0, 1.)}                                 # second half of the bar
SHOUT = [(8, 0, "hey", 1.), (8, 9, "hey", .8), (9, 9, "hey", 1.), (11, 9, "hey", 1.), (12, 5, "ho", .8), (12, 9, "hey", 1.), (13, 5, "ho", .85), (13, 9, "hey", 1.), (14, 0, "ho", .7), (14, 3, "ho", .7), (14, 6, "ho", .75), (15, 9, "hey", 1.),
         (16, 0, "ho", 1.), (16, 3, "ho", .8), (16, 9, "ho", .8), (17, 3, "ho", .85), (17, 9, "ho", .85), (18, 3, "ho", .9), (18, 6, "ho", .8), (18, 9, "ho", .95), (19, 0, "ho", .9), (19, 3, "ho", .95), (19, 6, "ho", 1.), (19, 9, "hey", 1.),
         (20, 0, "hey", 1.), (20, 9, "hey", .9), (21, 9, "hey", 1.), (22, 3, "ho", .9), (22, 9, "hey", 1.), (23, 9, "hey", 1.), (24, 0, "hey", 1.), (24, 9, "hey", .9), (25, 9, "hey", 1.), (26, 0, "ho", .9), (26, 3, "ho", .9), (26, 6, "ho", .95), (26, 10, "hey", 1.), (32, 9, "hey", 1.)]
CRASH = {8: 0, 10: .35, 12: .5, 14: .35, 16: 1.05, 18: .45, 20: 1.15, 22: .6, 24: .85, 26: .5, 27: .65, 29: .4, 31: .45}
CHUNKS = ((8, 16), (20, 27), (16, 20), (27, 33))
ZONE = lambda b: "A2" if b < 16 else "T" if b < 20 else "F" if b < 27 else "D" if b < 31 else "E"


# ------------------------------------------------------------------------------------------------ rhythm section, one bar
def rhythm(s, h, b, T):
    z = ZONE(b); last = b in (11, 15, 19, 23, 26); u = {"A2": (b - 8) / 8, "T": (b - 16) / 4, "F": (b - 20) / 7, "D": 0, "E": 0}[z]
    for p in (0, 3, 6, 9):
        if (b, p) == (8, 0): continue                                                                  # the hook's own final hit
        s.add("kick", Z.kick_l(1., idx=b * 4 + p, frame=.3, **KICK), T(b, p)); s.kicks.append(T(b, p))
    dv = dict(A2=1., T=1., F=1.06, D=.8, E=.9)[z]
    for p in (3, 9): claps(s, T(b, p) + h.ms(.7), dv, b * 10 + p, tail=.09); s.note("clap", T(b, p), 0, .1, dv)
    if z == "F":
        for p in (3, 9): s.add("stomp", Z.stomps(.9, idx=b * 2 + p, n=6), T(b, p) - .004); s.note("stomp", T(b, p), 0, .1, .9)
    if z != "D" and not (z == "T" and b == 19):
        for p in (10, 11): claps(s, T(b, p) + h.ms(1.), (.8 if p == 10 else .95) * (1 if b % 2 or z == "F" else .6), b * 10 + p, tail=.05, track="clap2"); s.note("clap2", T(b, p), 0, .1, 1.)
    # more hands: palmas between the beats, one player left, one right, growing through each part
    pal = dict(A2=((2, .5), (5, .7), (8, .5)), T=((1, .3 + .5 * u), (2, .6), (4, .3 + .5 * u), (5, .8), (7, .3 + .6 * u), (8, .7)), F=((1, .6), (2, .75), (4, .6), (5, .9), (7, .6), (8, .8)), D=(), E=((2, .5), (5, .7), (8, .5)))[z]
    for p, v in pal: s.add("palma", S.hit("clap_solo", b * 3 + p, v * h.v(), pitch=.8 if p % 2 else -.4), T(b, p) + h.ms(1.8), pan=-.6 if p % 2 else .6)
    hk = dict(A2=1., T=1. + .1 * u, F=1.08, D=.62, E=.8)[z]
    for p in range(12):
        v = ((.45, .28, .95) if z not in "TF" else (.55, .55, .95))[p % 3]; s.add("hat", I.hat(v * hk * h.v(.9, 1.05), idx=b * 12 + p, length=.085 if p % 3 == 2 else .05), T(b, p) + h.ms(.9), pan=-.2)
    tb = dict(A2=((2, 1.), (5, .8), (8, 1.), (9, .4), (11, .85)), T=((2, 1.), (4, .5), (5, .85), (8, 1.), (10, .5), (11, .9)), F=((0, .5), (2, 1.), (3, .6), (5, .95), (6, .5), (8, 1.), (9, .7), (11, 1.)), D=((5, .5), (11, .55)), E=((2, .8), (5, .7), (8, .8), (11, .8)))[z]
    for p, v in tb: s.add("tamb", B.tambourine(v * h.v(), idx=b * 7 + p, length=.13), T(b, p) + h.ms(1.2), pan=.3); s.note("tamb", T(b, p), 0, .1, v)
    dr = dict(A2=((0, .9, 88), (2, .6, 132), (3, .55, 110), (5, .8, 132), (6, .75, 88), (8, .65, 132), (10, .5, 150), (11, .85, 132)) if b % 2 == 0 else ((0, .9, 88), (1, .4, 150), (2, .65, 132), (5, .85, 110), (6, .8, 88), (7, .45, 150), (8, .7, 132), (11, .9, 110)),
              T=((0, .95, 88), (2, .7, 132), (3, .6, 100), (4, .5, 150), (5, .85, 132), (6, .85, 88), (8, .75, 132), (9, .6, 100), (10, .6, 150), (11, .95, 132)),
              F=((0, 1., 82), (1, .55, 150), (2, .8, 132), (3, .7, 100), (4, .55, 150), (5, .95, 120), (6, .95, 82), (7, .55, 150), (8, .85, 132), (9, .7, 100), (10, .65, 150), (11, 1., 120)),
              D=((0, .7, 82), (5, .5, 120), (6, .55, 82), (11, .55, 120)), E=((0, .9, 88), (2, .6, 132), (3, .55, 110), (5, .8, 132), (6, .75, 88), (8, .65, 132), (10, .5, 150), (11, .85, 132)))[z]
    if last and z != "D": dr = tuple(q for q in dr if q[0] < 6) + tuple((6 + k * .5, .55 + .045 * k, (100, 150, 120)[k % 3]) for k in range(12))          # a fill: the hands double up, the kick never stops
    for p, v, f in dr:
        s.note("drum", T(b, p), f, .1, v)
        if (b, p) != (8, 0): s.add("drum", B.drum(v * h.v(), f0=f, idx=int(b * 7 + p), decay=.085 if p < 6 or not last else .06), T(b, p) + h.ms(1.2), pan=.28 if f > 120 else -.15)
    tbv = dict(A2=1.25, T=1.15 + .2 * u, F=1.3, D=.7, E=1.1)[z]
    for p, v in ((0, .5 if z in ("A2", "F") else 0), (1, .35), (2, .6), (4, .35), (5, .5), (7, .4), (8, .6), (10, .5), (11, .65)):
        if v: s.add("tabor", B.tabor(min(v * tbv * h.v(.9, 1.05), 1), idx=b * 5 + p, tune=3, decay=.045), T(b, p) + h.ms(1.4), pan=-.3)
    if z == "F":
        for p, v in ((2, .7), (5, 1.), (8, .7), (11, .9)): s.add("chain", B.chain(v * h.v(), idx=b * 12 + p, links=5, heavy=.35), T(b, p) + h.ms(1.5), pan=.45 if p % 2 else -.45)
        for p, v in ((0, 1.), (6, .7), (11, .8)): s.add("bigdrum", B.drum(v, f0=66, idx=b + p, length=.5, decay=.13), T(b, p) + h.ms(1.))
    if z == "T":
        for p, v in ((0, .6 + .3 * u), (6, .5 + .3 * u)): s.add("bigdrum", B.drum(v, f0=66, idx=b + p, length=.5, decay=.13), T(b, p) + h.ms(1.))
        s.add("chain", B.drag(.42, .7 + .3 * u, idx=b), T(b, 9) - .10, pan=.4 if b % 2 else -.4)       # iron dragged under the dance: they are chained together
    hit = {8: 1., 10: .55, 12: .7, 14: .55, 27: .6, 29: .5, 31: .6}.get(b)
    if hit: s.add("bigdrum", B.drum(hit, f0=66, idx=b, length=.5, decay=.13), T(b, 0))
    if b in (8, 12, 13, 16): [s.add("stomp", Z.stomps(.9 if p == 0 else .7, idx=b * 2 + p, n=6), T(b, p)) for p in ((0,) if b in (8, 16) else (0, 6))]
    # ---------------------------------------------------------------- bass: always off the kick
    r0, r1 = BASS[b]; f0, f1 = FIFTH.get(b, (7, 7)); o11 = OUT11[b]
    std = ((1, 1.7, 0, 1.), (4, .85, 0, .8), (5, .9, 12, .95), (7, 1.7, 0, 1.), (10, .85, 7, .85), (11, .9, o11, .95)); roll = ((1, .9, 0, 1.), (2, .9, 0, .72), (4, .9, 0, .92), (5, .9, 12, 1.), (7, .9, 0, 1.), (8, .9, 0, .72), (10, .85, 7, .9), (11, .9, o11, 1.))
    pat = {8: ((2, 1.6, 0, 1.), (4, .85, 0, .8), (5, .9, 12, .95), (7, 1.7, 0, 1.), (10, .85, 7, .85), (11, .9, o11, .95))}.get(b) or (roll if z == "F" or b in (17, 18, 19) else ((1, .9, 0, 1.), (2, .9, 12, .8), (4, .85, 7, .8), (5, .9, 12, .95), (7, 1.7, 0, 1.), (10, .85, 7, .85), (11, .9, o11, .95)) if b in (10, 13) else ((1, 1.7, 0, .95), (4, .85, 0, .6), (5, .9, 12, .72), (7, 1.7, 0, .95), (10, .85, 7, .7), (11, .9, o11, .8)) if z == "D" else std)
    if b in (16, 20): pat = ((0, 1.7, 0, 1.), (2, .9, 12, .8)) + tuple(q for q in pat if q[0] > 2)                # the torch and the fire: the bass lands with the kick
    for p, l, iv, v in pat:
        root = r1 if p >= 6 else r0; m = root + (iv if iv != 7 else (f1 if p >= 6 else f0)); m = m - 12 if m > 53 else m; m = m + 12 if m < 29 else m; t, d = T(b, p) + h.ms(.6), (T(b, p + l) - T(b, p)) * .92
        s.add("bass", GW.bounce(m, d, v, pop=iv == 12, drive0=5., drive1=2., dtau=.07, lp=2400, glide_from=m - 4 if p in (1, 7) else None), t); s.note("bass", t, m, d, v)
    # ---------------------------------------------------------------- lute, harp, buzz
    cx = lambda p: CH[b][1 if p >= 6 else 0]; lv = dict(A2=1., T=.95, F=1.05, D=.8, E=1.)[z]
    for p in ((2, 5, 8, 11) if z != "F" else (1, 2, 5, 7, 8, 11)): B.strum(s, "lute", T(b, p) + h.ms(1.4) - .004, cx(p)[1:], .10, lv * (.9 if p in (5, 11) else .8), up=p in (5, 11), pan=.4, seed=b * 12 + p)
    for p, k in (((0, 0), (1, 2), (3, 1), (4, 3), (6, 0), (7, 2), (9, 1), (10, 3)) if z != "D" else ((0, 0), (2, 1), (3, 2), (5, 3), (6, 0), (8, 1), (9, 2), (11, 3))): s.add("harp", B.lute(cx(p)[k] + 12, .16 if z != "D" else .3, .8 if z != "D" else 1., seed=b * 12 + p, ring=.09 if z != "D" else .16), T(b, p) + h.ms(1.6), pan=-.42)
    if z != "D":
        for p, v in ((0, .8), (2, .7), (3, 1.), (5, .7), (6, .8), (8, .7), (9, 1.), (11, .8)): s.add("buzz", B.trompette(DRONE[b][1 if p >= 6 else 0][0], v * h.v(.92, 1.05), .11 if p % 3 == 0 else .07, seed=b * 12 + p), T(b, p) + h.ms(1.), pan=.12)
    for mm, d, bd, v, at in [(*c, 0) for c in [CHOIR.get(b)] if c] + [(*c, 6) for c in [CHOIR2.get(b)] if c]:
        s.add("voxt", B.choir(mm, d, v, men=14 if z == "D" else 12, seed=b + at, att=.3 if z != "D" else .16, rel=.3, bend=bd, detune=.12), T(b, at)); s.cue(T(b, at), "CHOIR", "oh", 1); [s.note("choir", T(b, at), m, d, v) for m in mm]
    if CRASH.get(b): s.add("crash", I.crash(CRASH[b], b, length=.9 if b != 20 else 1.4), T(b, 0)); s.note("crash", T(b, 0), 0, .9, CRASH[b])


def strip(nt): return [(p, l, m, {k: v for k, v in o.items() if k != "grace"}) for p, l, m, o in nt]


def chunk(k):
    """Bars [a, b) in a Song of their own (1.5 s of lead-in for swells and early hands). Returns (sample offset, tracks, logs)."""
    a, e = CHUNKS[k]; i0 = int(T(a, 0) * SR) - int(1.5 * SR); off = i0 / SR; Tl = lambda b, p: T(b, p) - off
    s = Song("full", "THE KING'S LAST BALL", BPM, (e - a) * 4 * BEAT + 1.5 + 1.2, swing=.5); h = Human(60 + k); R = range(a, e)
    sec = lambda tr, inst, fx, n, seed, **kw: B.section(s, tr, inst, fx, n, seed=seed + 100 * k, tmap=Tl, **kw)
    solo = lambda tr, inst, fx, seed, **kw: B.Player(s, tr, inst, fx, seed=seed + 100 * k, tmap=Tl, **kw)
    for b in R: rhythm(s, h, b, Tl)
    fid = sec("lead", "violin", B.rosin, 3, 2, width=.5, cents=7, spread=.006, layer="lead"); low = sec("vielle", "violin", B.rosin, 2, 12, width=.4); al = solo("alto", "alto", B.wood, 35, pan=-.25, hum=2.); fl = solo("flute", "soprano", B.wood, 33, pan=.22, hum=2.)
    echo = solo("echo", "soprano", B.wood, 44, pan=-.55, hum=3., detune=-28, layer="echo"); shw = sec("shawm", "oboe", B.reed(1.5, .2, .8), 2, 52, width=.55, cents=6, layer="shawm"); sh2 = sec("shawm2", "oboe", B.reed(1.4, .2, .7), 2, 58, width=.7, cents=6); bom = solo("bombard", "bassoon", B.reed(1.4, .22, .6, hp=120, lp=5000), 62, pan=.1, layer="tenor")
    one = solo("solo", "violin", B.rosin, 71, pan=0., hum=2., layer="lead"); pipe = solo("pipe", "alto", B.wood, 77, pan=0., hum=1.5, layer="lead"); pipe8 = solo("flute", "soprano", B.wood, 79, pan=.1, hum=2.); bari = sec("bari", "violin", B.rosin, 2, 91, width=.8)
    g2 = []
    for b in R:
        z = ZONE(b); nt = LEAD[b]; ng = strip(nt)
        if b in (27, 28): one.play(b, [(p, l, m, {**o, "gate": .97, **({"vib": 22} if l >= 2 else {})}) for p, l, m, o in bow(b, nt)])
        elif b in (29, 30): one.play(b, [(p, l, m, {**o, "gate": .97, **({"vib": 26} if l >= 2 else {})}) for p, l, m, o in bow(b, nt)])
        elif b == 31: pipe.play(b, nt); pipe8.play(b, ng, octave=12, vel=.8)
        else:
            B.play(fid, b, bow(b, nt))
            if b not in range(8, 12): B.play(low, b, [n for n in nt if n[1] >= 1], octave=-12)
            al.play(b, ng, octave=0)
            if z == "F" and max(m for _, _, m, _ in nt) < 84 or b in (14, 15, 18, 32): fl.play(b, ng, octave=12)
        if b in ANSWER:
            B.play(shw, b, ANSWER[b][0], vel=1.6); B.play(sh2, b, ANSWER[b][1], vel=1.6); fl.play(b, strip(ANSWER[b][0]), octave=12, vel=1.25); al.play(b, strip(ANSWER[b][0])); B.play(low, b, ANSWER[b][0], octave=-12); g2 += [(b, p, l * .96, m, o["v"] * .9) for p, l, m, o in ANSWER[b][0]]
        if b in UNDER:
            u = UNDER[b]
            if b < 16: B.play(shw, b, u); g2 += [(b, p, l * .96, m, o["v"] * .8) for p, l, m, o in u]
            else: B.play(shw, b, nt); B.play(sh2, b, u); g2 += [(b, p, l * .96, m, o["v"] * .9) for p, l, m, o in nt]
        if z == "T": g2 += [(b, p, l * .96, m, o["v"] * .85) for p, l, m, o in nt]; B.play(shw, b, [(p, l, m, {**o, "v": o["v"] * (.5 + .16 * (b - 16))}) for p, l, m, o in nt])
        if b == 32: g2 += [(b, p, l * .96, m, o["v"] * .8) for p, l, m, o in nt]
        if b in TENOR:
            tn = ph(TENOR[b], plain=True)
            if z in ("A2", "T", "F"): bom.play(b, tn)
            if b < 12: B.play(low, b, tn, octave=0 if min(m for _, _, m, _ in tn) >= 55 else 12)
            if z == "D": B.play(low, b, tn, vel=.8)
        if z == "F":                                                                                   # bariolage: a second desk of fiddles that never stops
            c = CH[b]; B.play(bari, b, [(p, 1, (c[p // 6][2] if p % 3 else c[p // 6][1]) + (12 if p % 3 == 1 else 0), dict(v=.9 if p % 3 == 0 else .7)) for p in range(12)])
        if b in REPLY: echo.play(b, [(9 + q, 1, m, dict(v=(1., .85, .7)[q], slur=q > 0, bend=(-.25 if z in ("A2", "D") else -.6) if q == 2 else 0)) for q, m in enumerate(REPLY[b])])
        if b == 31: echo.play(b, [(p, 2, m, dict(v=v, bend=-.3)) for p, m, v in ((1, 88, 1.), (4, 85, .8), (7, 81, .62), (10, 76, .46))])          # four falling notes, one a beat, each further away
    # the cadence of bar 33, one accent for everybody
    if e == 33:
        s.add("crash", I.crash(.6, 5, length=.9), Tl(32, 6)); s.note("crash", Tl(32, 6), 0, .9, .6); s.add("bigdrum", B.drum(1., f0=66, idx=3, length=.5, decay=.13), Tl(32, 6))
    for x in (fid, low, al, fl, echo, shw, sh2, bom, one, pipe, pipe8, bari): B.done(x)
    dr = [q for b in R for hf in (0, 1) for q in [(b, hf * 6, 6, DRONE[b][hf][0], .8)]]; B.gurdy(s, "gurdy", dr, Tl, seed=7, pan=-.2); B.gurdy(s, "gurdy", [(b, hf * 6, 6, DRONE[b][hf][1], .68) for b in R for hf in (0, 1)], Tl, seed=8, pan=.2)
    if g2: B.gurdy(s, "gurdy2", g2, Tl, seed=9 + k, pan=.35)
    for b, p, kd, v in SHOUT:
        if a <= b < e: B.shout(s, Tl(b, p), kd, v, men=16 if ZONE(b) == "F" else 12, seed=b * 12 + p, pitch=158, dur=.22 if kd == "hey" else .2); s.note("shout_" + kd, Tl(b, p), 0, .2, v)
    ooh = B._rs(B.cc0("ooh1"), 2.5)[::-1]; ooh = ooh[-int(1.1 * SR):]
    for b in (16, 20, 27): 
        if a <= b < e: s.add("voxt", ooh * np.linspace(0, 1, len(ooh)) ** 1.5 * .8, Tl(b, 0) - len(ooh) / SR, pan=.3 if b % 2 else -.3)
    up = lambda L, key: [dict(q, **{key: q[key] + off}) for q in L]
    return i0, s.tracks, dict(kicks=[t + off for t in s.kicks], notes={n: up(v, "t") for n, v in s.notes.items()}, cues=up(s.cues, "t"))


# ------------------------------------------------------------------------------------------------ balance of the added players and per-part rides
MIX = dict(V3.MIX, **{
    "shawm": dict(degrit=6, g=-7.5, room=-15, plate=-20, hp=280, eq=((3400, .8, -3.),)), "shawm2": dict(degrit=6, g=-11., room=-15, plate=-20, hp=240, eq=((3400, .8, -3.),)), "bombard": dict(g=-12.5, room=-16, hp=130, sc=2., rel=.07),
    "solo": dict(degrit=5, g=1.2, room=-14, plate=-15, hp=175, eq=((800, .9, 1.5), (3400, .8, -3.))), "pipe": dict(g=-.5, room=-15, plate=-13, hp=350), "bari": dict(degrit=7, g=-14.5, room=-15, hp=260, eq=((3400, .8, -4.),)),
    "palma": dict(g=-12., room=-14, hp=350), "stomp": dict(g=-10.5, room=-16, hp=70, sc=1.5, rel=.05), "bigdrum": dict(g=-10., room=-15, hp=55, sc=2., rel=.06), "chain": dict(g=-16.5, room=-16, hp=450, lp=7500),
})
CREST = dict(kick=17, bass=12, clap=15, clap2=16, drum=14, lead=13, vielle=13, flute=12, alto=12, vox=13, voxt=11, lute=15, harp=15, solo=13, pipe=12, palma=16, stomp=14, bigdrum=14, chain=16)
# dB per part on a track (ramped over the bar line)
RIDE = {"A2": dict(lead=.7), "T": dict(shawm=-1.5, lead=.8), "F": dict(lead=1.7, vielle=1., drum=1., voxt=-1.), "D": dict(hat=-2., harp=4., gurdy=-1.5, voxt=5., vielle=0., lute=-1., echo=-1., drum=-2., clap=-1.), "E": dict(alto=0.)}
