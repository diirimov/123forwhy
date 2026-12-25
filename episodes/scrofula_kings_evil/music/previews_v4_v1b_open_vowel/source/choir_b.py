"""V1B - THE CROWD SINGS. The same singers, on their feet: a hook in threes over the drum in four, with a leap everybody can sing, the landing shouted with the tune, and an answer on the usher's staff.

    AAH - - aah - - aah - - AAAAH - - - - aah -  |  aah - a aah - - aah - AAAH - - - [AAH - . a AAH]
    A       C       D       G             E         F     E C#      E     D          D     E  E
THE HOOK: three steps up, then the leap of a fourth to a long G. It comes back in bar 3 with the same notes and falls home differently. The third time, over B flat, it climbs to the top.
THE ANSWER: when the tune has landed, choir and staff knock together, B flat - C - C, and throw the music back to D minor: the oldest cadence of the rock arena, sung in a cathedral.
Never chopped: every phrase is one breath with a beginning and an end."""
SUFFIX, TITLE = "V1B_CROWD_HOOK_CHOIR", "V1B"
S_ = {0: "0 3 A4 1. n a | 3 3 C5 .92 | 6 3 D5 .95 | 9 5 G5 1. a | 14 1.7 E5 .88", 1: "0 2 F5 1. | 2 1 E5 .85 | 3 3 C#5 .95 | 6 2 E5 .92 | 8 3.5 D5 1. | 12 1.6 D5 1. n a | 14 .8 E5 .88 n | 15 .9 E5 1. n a",
      2: "0 3 A4 1. n a | 3 3 C5 .92 | 6 3 D5 .95 | 9 5 G5 1. a | 14 1.7 D5 .88", 3: "0 2 F5 1. | 2 1 E5 .85 | 3 3 C#5 .95 | 6 2 A4 .9 | 8 3.5 D5 1. | 12 1.6 E5 1. n a | 14 .8 G5 .88 n | 15 .9 G5 1. n a",
      4: "0 3 D5 1. n a | 3 3 F5 .95 | 6 3 F5 .92 | 9 5 A5 1. a | 14 1.7 F5 .9", 5: "0 3 C#5 1. n a | 3 3 E5 .95 | 6 3 E5 .92 | 9 5 G5 1. a | 14 1.8 E5 .9"}
A_ = {0: "0 3 F4 1. n a | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.7 Bb4 .88", 1: "0 2 D5 1. | 2 1 C#5 .85 | 3 3 A4 .95 | 6 2 C#5 .92 | 8 3.5 A4 1. | 12 1.6 Bb4 1. n a | 14 .8 C5 .88 n | 15 .9 C5 1. n a",
      2: "0 3 F4 1. n a | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.7 Bb4 .88", 3: "0 2 D5 1. | 2 1 C#5 .85 | 3 3 A4 .95 | 6 2 G4 .9 | 8 3.5 A4 1. | 12 1.6 G4 1. n a | 14 .8 G4 .88 n | 15 .9 G4 1. n a",
      4: "0 3 Bb4 1. n a | 3 3 D5 .95 | 6 3 D5 .92 | 9 5 C5 1. a | 14 1.7 C5 .9", 5: "0 3 A4 1. n a | 3 3 C#5 .95 | 6 3 C#5 .92 | 9 5 E5 1. a | 14 1.8 C#5 .9"}
T_ = {0: "0 3 A3 1. n a | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.7 E4 .88", 1: "0 2 F4 1. | 2 1 E4 .85 | 3 3 C#4 .95 | 6 2 E4 .92 | 8 3.5 F4 1. | 12 1.6 F4 1. n a | 14 .8 G4 .88 n | 15 .9 G4 1. n a",
      2: "0 3 A3 1. n a | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.7 D4 .88", 3: "0 2 F4 1. | 2 1 E4 .85 | 3 3 E4 .95 | 6 2 C#4 .9 | 8 3.5 F4 1. | 12 1.6 E4 1. n a | 14 .8 E4 .88 n | 15 .9 E4 1. n a",
      4: "0 3 F4 1. n a | 3 3 F4 .95 | 6 3 F4 .92 | 9 5 F4 1. a | 14 1.7 F4 .9", 5: "0 3 E4 1. n a | 3 3 G4 .95 | 6 3 G4 .92 | 9 5 G4 1. a | 14 1.8 G4 .9"}
B_ = {0: "0 3 D3 1. n a | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. a", 1: "0 8 A3 1. | 8 3.5 D3 1. | 12 1.6 Bb2 1. n a | 14 .8 C3 .88 n | 15 .9 C3 1. n a", 2: "0 3 D3 1. n a | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. a", 3: "0 8 A3 1. | 8 3.5 D3 1. | 12 1.6 C3 1. n a | 14 .8 C3 .88 n | 15 .9 C3 1. n a",
      4: "0 9 Bb2 1. n a | 9 7 F3 1. a", 5: "0 9 A2 1. n a | 9 7 A3 1. a"}
ORDER = {**{b: b for b in range(6)}, 6: 2, 7: 3, 8: 0, 9: 1, 10: 4, 11: 5}
CHORDS = {0: "Dm - Dm7 (3) - Dm (6) - Gm (9) - Gm6 (14)", 1: "Dm/A - A - Dm (8) - Bb (12) - C (14, 15)", 2: "Dm - Dm7 (3) - Dm (6) - Gm (9)", 3: "Dm/A - A7 - Dm (8) - C (12, 14, 15)", 4: "Bb - F (9)", 5: "A - A7 (9)"}
MIX = dict(S=dict(g=1.05, dyn=("mf", "mf"), p=.10, swell=.12), A=dict(g=.52, dyn=("mf", "mf"), p=-.22, swell=.12), T=dict(g=1.0, dyn=("mf", "mf"), p=.05, swell=.10), B=dict(g=.45, dyn=("mf", "f"), p=0., swell=.08))
DESK = dict(lufs=-7.4, yield_=2.5, depth=.32, rel=.15, wide=2.5, wet=.28, t60=1.9, eq=[("peak", 300, .9, -1.), ("peak", 1050, .9, 2.5), ("peak", 3000, .9, 4.5), ("highshelf", 7000, .7, -2.)])
