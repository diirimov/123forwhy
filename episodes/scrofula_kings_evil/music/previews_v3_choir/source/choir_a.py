"""V1A - THE MAJESTIC CHOIR. One long breath per bar; one melody that leaps up a sixth, sinks back and comes home together with the tune.

    Aaaa - - - - - aa - - aa - - aa - - -  |  aa - aaaa - - - a - aaaaaah - - - - - - -
    A              F      D      E            F    E          C#  D
THE MELODY lies in the tenors, where the chord on 'king' sounded so warm; the sopranos sing it an octave higher, softer. It moves where the tune is off the beat (steps 6 and 9) and sings the landing with the tune.
THE HARMONY is church harmony over the same bass: a six-four chord that resolves into the dominant, a fourth that resolves into the third while the usher's staff knocks, C major as the way into the B flat of bar 5.
Lines: 'step length note strength [n = new breath, d = dies away]'."""
SUFFIX, TITLE = "V1A_MAJESTIC_CHOIR", "V1A"
S_ = {0: "0 6 A4 1. n | 6 3 F5 .95 | 9 3 D5 1. | 12 3.6 E5 .95", 1: "0 2 F5 1. | 2 4 E5 .95 | 6 2 C#5 .92 | 8 7.4 D5 1. d", 2: "0 6 A4 1. n | 6 3 D5 .95 | 9 3 F5 1. | 12 3.6 G5 1.", 3: "0 3 G5 1. | 3 3 E5 .95 | 6 2 C#5 .92 | 8 4 D5 1. | 12 3.6 E5 .95",
      4: "0 6 F5 1. n | 6 3 D5 .92 | 9 7 F5 1.", 5: "0 6 E5 1. n | 6 3 G5 .95 | 9 3 G5 1. | 12 3.8 E5 .95"}
A_ = {0: "0 6 F4 1. n | 6 3 A4 .92 | 9 7 Bb4 1.", 1: "0 2 A4 1. | 2 4 A4 .92 | 6 2 G4 .92 | 8 4 G4 .95 | 12 3.4 F4 .9 d", 2: "0 6 F4 1. n | 6 3 A4 .92 | 9 3 Bb4 1. | 12 3.6 D5 1.", 3: "0 3 C#5 1. | 3 3 C#5 .92 | 6 2 A4 .92 | 8 4 A4 .95 | 12 3.6 G4 .95",
      4: "0 9 Bb4 1. n | 9 3 A4 1. | 12 3.6 C5 1.", 5: "0 6 C#5 1. n | 6 3 C#5 .92 | 9 3 E5 1. | 12 3.8 C#5 1."}
T_ = {0: "0 6 A3 1. n | 6 3 F4 .95 | 9 3 D4 1. | 12 3.6 E4 .95", 1: "0 2 F4 1. | 2 4 E4 .95 | 6 2 C#4 .92 | 8 7.4 D4 1. d", 2: "0 6 A3 1. n | 6 3 D4 .95 | 9 3 F4 1. | 12 3.6 G4 1.", 3: "0 3 G4 1. | 3 3 E4 .95 | 6 2 C#4 .92 | 8 4 D4 1. | 12 3.6 E4 .95",
      4: "0 6 F4 1. n | 6 3 D4 .92 | 9 7 F4 1.", 5: "0 6 E4 1. n | 6 3 G4 .95 | 9 7 G4 1."}
B_ = {0: "0 9 D3 1. n | 9 7 G3 1.", 1: "0 8 A3 1. | 8 7.4 D3 1. d", 2: "0 9 D3 1. n | 9 7 G3 1.", 3: "0 8 A3 1. | 8 4 D3 1. | 12 3.6 C3 1.", 4: "0 9 Bb2 1. n | 9 7 F3 1.", 5: "0 9 A2 1. n | 9 7 A3 1."}
ORDER = {**{b: b for b in range(6)}, 6: 2, 7: 3, 8: 0, 9: 1, 10: 4, 11: 5}
CHORDS = {0: "Dm - Gm (9) - Gm6 (12)", 1: "Dm/A - A (2) - A7 (6) - D sus 4 (8) - Dm (12)", 2: "Dm - Gm7 (9) - Gm (12)", 3: "A7 - Dm (8) - C (12)", 4: "Bb - F (9)", 5: "A - A7 (6)"}
MIX = dict(S=dict(g=.85, dyn=("mf", "mf"), p=.10, swell=.20), A=dict(g=.50, dyn=("mf", "mf"), p=-.20, swell=.22), T=dict(g=1.0, dyn=("mf", "mf"), p=.05, swell=.18), B=dict(g=.40, dyn=("mf", "mf"), p=0., swell=.15))
DESK = dict(lufs=-8.7, yield_=2.5, depth=.32, rel=.17, wide=2.5, wet=.32, t60=2.1, eq=[("peak", 520, .9, 1.), ("peak", 1050, .9, 1.5), ("peak", 3000, .9, 4.), ("highshelf", 7000, .7, -2.)])
