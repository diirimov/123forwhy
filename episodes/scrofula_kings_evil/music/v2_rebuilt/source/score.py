"""THE SCORE: SCROFULA, ROYAL TOUCH. 134 BPM, D minor. Bar 0 begins on the DROP (4.478 s); two and a half bars under the narrator before it. The notes are those of the approved V1B: tune, chords, bass line, choir hook, the usher's staff.
A line is written 'step length note strength flags' (16 steps in a bar); flags of the choir: n = a new, clear 'Aah'; a = accent"""
import re
BPM, SWING, UP, NB = 134, .51, 10, 12; BEAT = 60 / BPM; END = (UP + NB * 4) * BEAT
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nn(s): g = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s); return 12 * (int(g[3]) + 1) + PC[g[1]] + {"#": 1, "b": -1, "": 0}[g[2]]
def T(bar, st=0.):
    """seconds of a step; the second sixteenth of every pair comes a hair late"""
    i = int(st // 1); f = st - i; pos = (i // 2) * 2 + (0 if i % 2 == 0 else 2 * SWING); nx = ((i + 1) // 2) * 2 + (0 if (i + 1) % 2 == 0 else 2 * SWING); return UP * BEAT + bar * 4 * BEAT + (pos + f * (nx - pos)) * BEAT / 4
def L(b, st, l): return T(b, st + l) - T(b, st)
def line(b, tx):
    o = []
    for q in tx.split("|"):
        w = q.split()
        if w: o.append((T(b, float(w[0])), L(b, float(w[0]), float(w[1])), nn(w[2]), float(w[3]) if len(w) > 3 else 1., "".join(w[4:]), float(w[0])))
    return o
SH = (0, 1, 2, 4, 6, 9, 11, 12, 14); LN = (1, 1, 2, 2, 2, 2, 1, 2, 2); VL = (.95, .85, .95, 1., .88, .8, .85, .95, .9)                  # step 9 is the choir's leap: the tune's top note (B flat 932 Hz, D 1175 Hz) lies on the formants of 'Aaah', so it steps back 2 dB
def run_(ns): return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip(SH, LN, ns.split(), VL))
def home(ns): return " | ".join(f"{s} {l} {n} {v}" for s, l, n, v in zip((0, 2, 3, 6, 8), (2, 1, 3, 2, 4), ns.split(), (1., .85, .95, .9, 1.)))
TUNE = [run_("D5 C#5 D5 A5 F5 Bb5 A5 G5 E5"), home("F5 E5 C#5 E5 D5"), run_("D5 C#5 D5 A5 F5 D6 C6 Bb5 G5"), home("A5 G5 E5 C#5 D5"), run_("F5 E5 F5 D6 Bb5 C6 Bb5 A5 F5"), run_("E5 D5 E5 G5 Bb5 C#6 Bb5 A5 G5")]
ORDER = {**{b: b for b in range(6)}, 6: 2, 7: 3, 8: 0, 9: 1, 10: 4, 11: 5}                       # the music simply goes on after 15 s
CHORD = {"Dm": ("D2", "A4 D5 F5"), "Gm": ("G1", "G4 Bb4 D5"), "A": ("A1", "A4 C#5 E5"), "Bb": ("Bb1", "F4 Bb4 D5"), "F": ("F1", "F4 A4 C5"), "C": ("C2", "G4 C5 E5")}
PLAN = [("Dm", "Gm"), ("A", "Dm"), ("Dm", "Gm"), ("A", "Dm"), ("Bb", "F"), ("A", "A")]
HOME = (1, 3)                                                         # bars that come home: the staff knocks on 12, 14, 15
# the choir: melody (tenors and altos in the octave where a voice says 'Aaah' best; sopranos an octave above), a middle part, the basses
MEL = {0: "0 3 A3 1. na | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.8 E4 .9", 1: "0 2 F4 1. | 2 1 E4 .88 | 3 3 C#4 .95 | 6 2 E4 .92 | 8 3.6 D4 1. | 12 1.7 D4 1. na | 14 .85 E4 .9 n | 15 .95 E4 1. na",
       2: "0 3 A3 1. na | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.8 D4 .9", 3: "0 2 F4 1. | 2 1 E4 .88 | 3 3 C#4 .95 | 6 2 A3 .92 | 8 3.6 D4 1. | 12 1.7 E4 1. na | 14 .85 G4 .9 n | 15 .95 G4 1. na",
       4: "0 3 D4 1. na | 3 3 F4 .95 | 6 3 F4 .92 | 9 5 A4 1. a | 14 1.8 F4 .9", 5: "0 3 C#4 1. na | 3 3 E4 .95 | 6 3 E4 .92 | 9 5 G4 1. a | 14 1.9 E4 .9"}
MID = {0: "0 3 F4 1. na | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.8 Bb4 .9", 1: "0 2 A4 1. | 2 1 A4 .85 | 3 3 A4 .95 | 6 2 G4 .92 | 8 3.6 F4 1. | 12 1.7 F4 1. na | 14 .85 G4 .9 n | 15 .95 G4 1. na",
       2: "0 3 F4 1. na | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.8 Bb4 .9", 3: "0 2 A4 1. | 2 1 A4 .85 | 3 3 A4 .95 | 6 2 E4 .92 | 8 3.6 F4 1. | 12 1.7 G4 1. na | 14 .85 C5 .9 n | 15 .95 C5 1. na",
       4: "0 3 Bb4 1. na | 3 3 D5 .95 | 6 3 D5 .92 | 9 5 C5 1. a | 14 1.8 C5 .9", 5: "0 3 A4 1. na | 3 3 C#5 .95 | 6 3 C#5 .92 | 9 5 C#5 1. a | 14 1.9 C#5 .9"}
LOW = {0: "0 3 D3 1. na | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. na", 1: "0 8 A3 1. n | 8 3.6 D3 1. n | 12 1.7 Bb2 1. na | 14 .85 C3 .9 n | 15 .95 C3 1. na", 2: "0 3 D3 1. na | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. na", 3: "0 8 A3 1. n | 8 3.6 D3 1. n | 12 1.7 C3 1. na | 14 .85 C3 .9 n | 15 .95 C3 1. na",
       4: "0 9 Bb2 1. na | 9 7 F3 1. na", 5: "0 9 A2 1. na | 9 7 A3 1. na"}
def bass(b):
    r, q = (CHORD[c][0] for c in PLAN[ORDER[b]]); up = lambda n: n[:-1] + str(int(n[-1]) + 1)
    if ORDER[b] in HOME: return f"2 1.3 {r} 1. | 6 1.3 {r} 1. | 10 1.3 {q} 1."
    x = "" if b < 2 else f" | 5 .6 {up(r)} .8 | 13 .6 {up(q)} .8"; return f"2 1.3 {r} 1. | 6 1.3 {r} 1. | 10 1.3 {q} 1. | 14 1.3 {q} 1." + x
HINT = {-3: "9 2.8 D4 .7 | 12 1.8 A3 .7 | 14 1.8 D4 .75", -2: "0 1 D4 .8 | 1 1 C#4 .7 | 2 1.8 D4 .8 | 4 1.8 A4 .9 | 6 2.4 F4 .75 | 9 1.8 Bb4 .9 | 11 1 A4 .75 | 12 1.8 G4 .85 | 14 1.8 E4 .8", -1: "2 1.8 F4 .85 | 4 1.8 D4 .75 | 6 1.8 F4 .85 | 8 1.8 G4 .9 | 10 1.8 E4 .95"}
RUN = "C#4 D4 E4 F4 G4 A4 Bb4 C#5"                                    # the breath before the drop: one hand runs up the keyboard
