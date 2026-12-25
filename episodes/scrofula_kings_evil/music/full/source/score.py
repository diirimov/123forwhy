"""THE SCORE: SCROFULA, ROYAL TOUCH. 134 BPM, D minor. Bar 0 begins on the DROP (4.478 s); two and a half bars under the narrator before it. The notes are those of the approved V1B: tune, chords, bass line, choir hook, the usher's staff.
A line is written 'step length note strength flags' (16 steps in a bar); flags of the choir: n = a new, clear 'Aah'; a = accent"""
import re
BPM, SWING, UP = 134, .51, 10; BEAT = 60 / BPM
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
CHORD = {"Dm": ("D2", "A4 D5 F5", "D3 A3"), "Gm": ("G1", "G4 Bb4 D5", "G2 D3"), "A": ("A1", "A4 C#5 E5", "A2 E3"), "Bb": ("Bb1", "F4 Bb4 D5", "Bb2 F3"), "F": ("F1", "F4 A4 C5", "F3 C4"), "C": ("C2", "G4 C5 E5", "C3 G3"), "Eb": ("Eb2", "G4 Bb4 Eb5", "Eb3 Bb3"),
         "D": ("D2", "A4 D5 F#5", "D3 A3"), "G": ("G1", "G4 B4 D5", "G2 D3"), "A/C#": ("C#2", "A4 C#5 E5", "C#3 A3"), "Dm/C": ("C2", "A4 D5 F5", "C3 A3"), "G/B": ("B1", "G4 B4 D5", "B2 G3"), "F/A": ("A1", "F4 A4 C5", "A2 F3")}
# THE FORM (bar: seconds, picture). Bars 0 to 5 are the approved preview, note for note
#  0  4.48 title       2  8.06 first symptoms     6 15.22 it grows        10 22.39 complications    14 29.55 to the palace   16 33.13 the doors open
# 19 38.51 the royal touch   23 45.67 the real cause   27 52.84 the ending   30 58.21 the last chord: major, then minor       31 60.00 end
_ = lambda *q: [(8 * i, c) for i, c in enumerate(q)]
PLAN = [_("Dm", "Gm"), _("A", "Dm"), _("Dm", "Gm"), _("A", "Dm"), _("Bb", "F"), _("A", "A"),
        _("Dm", "Gm"), _("C", "F"), _("Bb", "Eb"), _("A", "A"),                                        # it grows: down the circle of fifths, the baroque way
        _("Dm", "A/C#"), _("Dm/C", "G/B"), _("Bb", "F/A"), _("Gm", "A"),                               # complications: the lament, a bass that sinks by semitones
        _("Bb", "C"), _("Dm", "C"), _("F", "C"), _("Dm", "Bb"), _("Gm", "A"),                          # the miracle: up into F major
        _("D", "G"), _("A", "D"), _("D", "G"), _("Bb", "A"),                                           # the royal touch: the tune itself, in D major; then the spell breaks
        _("Dm", "Dm"), _("Eb", "Bb"), _("Gm", "Dm"), _("A", "A"),                                      # the real cause: something crawls
        _("Dm", "Gm"), _("Bb", "F"), _("Gm", "A"), _("D", "Dm")]                                       # the ending; hope (major) turns into doubt (minor)
TUNE = [
    "0 1 D5 0.95 | 1 1 C#5 0.85 | 2 2 D5 0.95 | 4 2 A5 1.0 | 6 2 F5 0.88 | 9 2 Bb5 0.8 | 11 1 A5 0.85 | 12 2 G5 0.95 | 14 2 E5 0.9",
    "0 2 F5 1.0 | 2 1 E5 0.85 | 3 3 C#5 0.95 | 6 2 E5 0.9 | 8 4 D5 1.0",
    "0 1 D5 0.95 | 1 1 C#5 0.85 | 2 2 D5 0.95 | 4 2 A5 1.0 | 6 2 F5 0.88 | 9 2 D6 0.8 | 11 1 C6 0.85 | 12 2 Bb5 0.95 | 14 2 G5 0.9",
    "0 2 A5 1.0 | 2 1 G5 0.85 | 3 3 E5 0.95 | 6 2 C#5 0.9 | 8 4 D5 1.0",
    "0 1 F5 0.95 | 1 1 E5 0.85 | 2 2 F5 0.95 | 4 2 D6 1.0 | 6 2 Bb5 0.88 | 9 2 C6 0.8 | 11 1 Bb5 0.85 | 12 2 A5 0.95 | 14 2 F5 0.9",
    "0 1 E5 0.95 | 1 1 D5 0.85 | 2 2 E5 0.95 | 4 2 G5 1.0 | 6 2 Bb5 0.88 | 9 2 C#6 0.8 | 11 1 Bb5 0.85 | 12 2 A5 0.95 | 14 2 G5 0.9",
    "0 1 D5 0.95 | 1 1 C#5 0.85 | 2 2 D5 0.95 | 4 2 F5 1.0 | 6 2 A5 0.88 | 9 2 G5 0.8 | 11 1 F5 0.85 | 12 2 G5 0.95 | 14 2 Bb5 0.9",
    "0 1 E5 0.95 | 1 1 D5 0.85 | 2 2 E5 0.95 | 4 2 G5 1.0 | 6 2 C6 0.88 | 9 2 F5 0.8 | 11 1 E5 0.85 | 12 2 F5 0.95 | 14 2 A5 0.9",
    "0 1 D5 0.95 | 1 1 C5 0.85 | 2 2 D5 0.95 | 4 2 F5 1.0 | 6 2 Bb5 0.88 | 9 2 Eb5 0.8 | 11 1 D5 0.85 | 12 2 Eb5 0.95 | 14 2 G5 0.9",
    "0 2 E5 1.0 | 2 1 D5 0.85 | 3 3 C#5 0.95 | 6 2 E5 0.9 | 8 4 A5 1.0",
    "0 3 A5 1. | 3 3 F5 .9 | 6 2 D5 .95 | 8 3 G5 1. | 11 3 E5 .9 | 14 2 C#5 .95",
    "0 3 F5 1. | 3 3 A5 .9 | 6 2 D6 1. | 8 3 D6 1. | 11 3 B5 .9 | 14 2 G5 .95",
    "0 3 D5 1. | 3 3 F5 .9 | 6 2 Bb5 .95 | 8 3 A5 1. | 11 3 F5 .9 | 14 2 C5 .95",
    "0 2 D5 .9 | 2 2 G5 .9 | 4 2 Bb5 .95 | 6 2 D6 1. | 8 2 C#6 1. | 10 2 A5 .9 | 12 1 E5 .85 | 13 1 F5 .9 | 14 1 G5 .95 | 15 1 A5 1.",
    "0 2 F5 1. | 2 1 D5 .85 | 3 3 F5 .95 | 6 2 Bb5 1. | 8 2 G5 1. | 10 1 E5 .85 | 11 3 G5 .95 | 14 2 C6 1.",
    "0 2 A5 1. | 2 1 F5 .85 | 3 3 A5 .95 | 6 2 D6 1. | 8 3 C6 1. | 11 1 G5 .85 | 12 1 E5 .85 | 13 1 F5 .9 | 14 1 G5 .95 | 15 1 Bb5 1.",
    "0 1 F5 0.95 | 1 1 E5 0.85 | 2 2 F5 0.95 | 4 2 C6 1.0 | 6 2 A5 0.88 | 9 2 D6 0.8 | 11 1 C6 0.85 | 12 2 Bb5 0.95 | 14 2 G5 0.9",
    "0 1 A5 0.95 | 1 1 G#5 0.85 | 2 2 A5 0.95 | 4 2 D6 1.0 | 6 2 A5 0.88 | 9 2 Bb5 0.8 | 11 1 A5 0.85 | 12 2 F5 0.95 | 14 2 D5 0.9",
    "0 2 G5 1. | 2 1 A5 .85 | 3 3 Bb5 .95 | 6 2 D6 1. | 8 4 C#6 1. | 12 1 E5 .85 | 13 1 F#5 .9 | 14 1 G5 .95 | 15 1 A5 1.",
    "0 1 D5 0.95 | 1 1 C#5 0.85 | 2 2 D5 0.95 | 4 2 A5 1.0 | 6 2 F#5 0.88 | 9 2 B5 0.8 | 11 1 A5 0.85 | 12 2 G5 0.95 | 14 2 E5 0.9",
    "0 2 F#5 1.0 | 2 1 E5 0.85 | 3 3 C#5 0.95 | 6 2 E5 0.9 | 8 4 D5 1.0",
    "0 1 D5 .95 | 1 1 C#5 .85 | 2 2 D5 .95 | 4 2 A5 1. | 6 2 F#5 .88 | 9 2 E6 .95 | 11 1 D6 .85 | 12 2 B5 .95 | 14 2 G5 .9",
    "0 2 F5 1. | 2 1 G5 .85 | 3 3 Bb5 .95 | 6 2 D6 1. | 8 2 C#6 1. | 10 2 A5 .95 | 12 1 G5 .9 | 13 1 E5 .85 | 14 1 C#5 .9 | 15 1 E5 .9",
    "0 1 D5 1. | 1 1 Eb5 .8 | 2 2 D5 .95 | 4 1 C#5 .9 | 5 1 D5 .8 | 6 2 A4 .95 | 8 1 D5 1. | 9 1 Eb5 .8 | 10 2 D5 .95 | 12 1 F5 .95 | 13 1 E5 .85 | 14 2 D5 .95",
    "0 1 G5 1. | 1 1 Ab5 .8 | 2 2 G5 .95 | 4 1 F#5 .9 | 5 1 G5 .8 | 6 2 Eb5 .95 | 8 1 F5 1. | 9 1 G5 .8 | 10 2 F5 .95 | 12 1 E5 .9 | 13 1 F5 .85 | 14 2 D5 .95",
    "0 1 Bb5 1. | 1 1 C6 .8 | 2 2 Bb5 .95 | 4 1 A5 .9 | 5 1 Bb5 .8 | 6 2 G5 .95 | 8 1 A5 1. | 9 1 Bb5 .8 | 10 1 A5 .95 | 11 1 Ab5 .85 | 12 1 G5 .95 | 13 1 F#5 .85 | 14 1 F5 .95 | 15 1 Eb5 .9",
    "0 1 E5 0.95 | 1 1 F5 0.85 | 2 2 E5 0.95 | 4 2 G5 1.0 | 6 2 Bb5 0.88 | 9 2 C#6 0.8 | 11 1 Bb5 0.85 | 12 2 A5 0.95 | 14 2 G5 0.9",
    "0 1 D5 0.95 | 1 1 C#5 0.85 | 2 2 D5 0.95 | 4 2 A5 1.0 | 6 2 F5 0.88 | 9 2 D6 0.8 | 11 1 C6 0.85 | 12 2 Bb5 0.95 | 14 2 G5 0.9",
    "0 1 F5 0.95 | 1 1 E5 0.85 | 2 2 F5 0.95 | 4 2 D6 1.0 | 6 2 Bb5 0.88 | 9 2 C6 0.8 | 11 1 Bb5 0.85 | 12 2 A5 0.95 | 14 2 F5 0.9",
    "0 2 G5 1. | 2 1 A5 .85 | 3 3 Bb5 .95 | 6 2 D6 1. | 8 3 C#6 1. | 11 1 Bb5 .85 | 12 2 A5 .95 | 14 2 C#6 1.",
    "0 6 D6 1. | 6 2 A5 .8 | 8 5 F5 .75"]
NB = len(TUNE); END = (UP + NB * 4) * BEAT
HOME = (1, 3, 9, 20)                                                  # bars that come home: the staff knocks on 12, 14, 15
# the choir: melody (tenors and altos in the octave where a voice says 'Aaah' best; sopranos an octave above), a middle part, the basses
MEL = [
    "0 3 A3 1. na | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.8 E4 .9",
    "0 2 F4 1. | 2 1 E4 .88 | 3 3 C#4 .95 | 6 2 E4 .92 | 8 3.6 D4 1. | 12 1.7 D4 1. na | 14 .85 E4 .9 n | 15 .95 E4 1. na",
    "0 3 A3 1. na | 3 3 C4 .92 | 6 3 D4 .95 | 9 5 G4 1. a | 14 1.8 D4 .9",
    "0 2 F4 1. | 2 1 E4 .88 | 3 3 C#4 .95 | 6 2 A3 .92 | 8 3.6 D4 1. | 12 1.7 E4 1. na | 14 .85 G4 .9 n | 15 .95 G4 1. na",
    "0 3 D4 1. na | 3 3 F4 .95 | 6 3 F4 .92 | 9 5 A4 1. a | 14 1.8 F4 .9",
    "0 3 C#4 1. na | 3 3 E4 .95 | 6 3 E4 .92 | 9 5 G4 1. a | 14 1.9 E4 .9",
    "0 3 F4 .95 na | 3 3 E4 .9 | 6 3 D4 .92 | 9 5 G4 1. a | 14 1.8 F4 .9",
    "0 3 E4 .95 na | 3 3 D4 .9 | 6 3 C4 .92 | 9 5 F4 1. a | 14 1.8 C4 .9",
    "0 3 D4 .95 na | 3 3 C4 .9 | 6 3 Bb3 .92 | 9 5 Eb4 1. a | 14 1.8 Bb3 .9",
    "0 2 E4 1. n | 2 1 D4 .88 | 3 3 C#4 .95 | 6 2 D4 .92 | 8 3.6 E4 1. | 12 1.7 A4 1. na | 14 .85 A4 .9 n | 15 .95 A4 1. na",
    "0 7 F4 .74 n | 8 7.6 E4 .76 n",
    "0 7 F4 .78 n | 8 7.6 D4 .78 n",
    "0 7 D4 .82 n | 8 7.6 C4 .84 n",
    "0 7 Bb3 .86 n | 8 4 C#4 .92 n | 12 3.8 E4 1.",
    "0 3 D4 1. na | 3 3 F4 .95 | 6 2 D4 .92 | 8 5.5 E4 1. a | 14 1.8 G4 .95",
    "0 3 F4 1. na | 3 3 A4 .95 | 6 2 F4 .92 | 8 5.5 G4 1. a | 14 1.8 E4 .95",
    "0 3 F4 1. na | 3 3 G4 .95 | 6 2 A4 1. | 8 5.5 G4 1. a | 14 1.8 E4 .95",
    "0 3 F4 1. na | 3 3 E4 .95 | 6 2 D4 .95 | 8 5.5 F4 1. a | 14 1.8 D4 .95",
    "0 3 D4 1. na | 3 3 G4 .95 | 6 2 F4 .95 | 8 5.5 E4 1. a | 14 1.8 A4 1.",
    "0 3 F#4 1. na | 3 3 E4 .95 | 6 3 F#4 1. | 9 5 G4 1. a | 14 1.8 G4 .95",
    "0 2 A4 1. | 2 1 G4 .9 | 3 3 E4 .95 | 6 2 G4 .95 | 8 3.6 F#4 1. | 12 1.7 D4 1. na | 14 .85 E4 .92 n | 15 .95 F#4 1. na",
    "0 3 F#4 1. na | 3 3 G4 .95 | 6 3 A4 1. | 9 5 G4 1. a | 14 1.8 E4 .95",
    "0 7.6 F4 1. na | 8 4 E4 1. a | 12 3.6 C#4 .95",
    "0 7 D4 .78 n | 8 7.6 F4 .8 n",
    "0 7 Eb4 .82 n | 8 7.6 D4 .82 n",
    "0 7 D4 .86 n | 8 7.6 F4 .88 n",
    "0 3 C#4 1. na | 3 3 E4 .95 | 6 3 E4 .95 | 9 5 G4 1. a | 14 1.9 E4 .95",
    "0 3 F4 1. na | 3 3 E4 .95 | 6 3 F4 1. | 9 5 G4 1. a | 14 1.8 F4 .95",
    "0 3 F4 1. na | 3 3 F4 .95 | 6 3 G4 1. | 9 5 A4 1. a | 14 1.8 A4 .95",
    "0 3 G4 1. na | 3 3 F4 .95 | 6 2 D4 .95 | 8 5.5 E4 1. a | 14 1.8 G4 1.",
    "0 7.6 F#4 1. na | 8 6.4 F4 .8"]
MID = [
    "0 3 F4 1. na | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.8 Bb4 .9",
    "0 2 A4 1. | 2 1 A4 .85 | 3 3 A4 .95 | 6 2 G4 .92 | 8 3.6 F4 1. | 12 1.7 F4 1. na | 14 .85 G4 .9 n | 15 .95 G4 1. na",
    "0 3 F4 1. na | 3 3 A4 .92 | 6 3 A4 .95 | 9 5 D5 1. a | 14 1.8 Bb4 .9",
    "0 2 A4 1. | 2 1 A4 .85 | 3 3 A4 .95 | 6 2 E4 .92 | 8 3.6 F4 1. | 12 1.7 G4 1. na | 14 .85 C5 .9 n | 15 .95 C5 1. na",
    "0 3 Bb4 1. na | 3 3 D5 .95 | 6 3 D5 .92 | 9 5 C5 1. a | 14 1.8 C5 .9",
    "0 3 A4 1. na | 3 3 C#5 .95 | 6 3 C#5 .92 | 9 5 C#5 1. a | 14 1.9 C#5 .9",
    "0 3 A4 .95 na | 3 3 A4 .9 | 6 3 F4 .92 | 9 5 Bb4 1. a | 14 1.8 Bb4 .9",
    "0 3 G4 .95 na | 3 3 G4 .9 | 6 3 E4 .92 | 9 5 A4 1. a | 14 1.8 A4 .9",
    "0 3 F4 .95 na | 3 3 F4 .9 | 6 3 D4 .92 | 9 5 G4 1. a | 14 1.8 G4 .9",
    "0 2 A4 1. n | 2 1 A4 .85 | 3 3 A4 .95 | 6 2 A4 .92 | 8 3.6 C#5 1. | 12 1.7 C#5 1. na | 14 .85 C#5 .9 n | 15 .95 C#5 1. na",
    "0 7 A4 .74 n | 8 7.6 G4 .76 n",
    "0 7 A4 .78 n | 8 7.6 G4 .78 n",
    "0 7 F4 .82 n | 8 7.6 F4 .84 n",
    "0 7 G4 .86 n | 8 4 A4 .92 n | 12 3.8 C#5 1.",
    "0 7.6 Bb4 1. na | 8 7.6 C5 1. a",
    "0 7.6 A4 1. na | 8 7.6 C5 1. a",
    "0 7.6 C5 1. na | 8 5.5 E5 1. a | 14 1.8 C5 .95",
    "0 7.6 A4 1. na | 8 7.6 Bb4 1. a",
    "0 7.6 Bb4 1. na | 8 7.6 C#5 1. a",
    "0 3 D5 1. na | 3 3 A4 .95 | 6 3 D5 1. | 9 5 D5 1. a | 14 1.8 B4 .95",
    "0 2 C#5 1. | 2 1 C#5 .9 | 3 3 C#5 .95 | 6 2 C#5 .95 | 8 3.6 D5 1. | 12 1.7 F#4 1. na | 14 .85 A4 .92 n | 15 .95 A4 1. na",
    "0 3 A4 1. na | 3 3 A4 .95 | 6 3 D5 1. | 9 5 D5 1. a | 14 1.8 B4 .95",
    "0 7.6 D5 1. na | 8 4 C#5 1. a | 12 3.6 A4 .95",
    "0 7 F4 .78 n | 8 7.6 A4 .8 n",
    "0 7 G4 .82 n | 8 7.6 F4 .82 n",
    "0 7 G4 .86 n | 8 7.6 A4 .88 n",
    "0 3 A4 1. na | 3 3 C#5 .95 | 6 3 C#5 .95 | 9 5 C#5 1. a | 14 1.9 C#5 .95",
    "0 3 A4 1. na | 3 3 A4 .95 | 6 3 D5 1. | 9 5 D5 1. a | 14 1.8 Bb4 .95",
    "0 3 Bb4 1. na | 3 3 D5 .95 | 6 3 D5 .95 | 9 5 C5 1. a | 14 1.8 C5 .95",
    "0 7.6 Bb4 1. na | 8 5.5 A4 1. a | 14 1.8 C#5 1.",
    "0 7.6 A4 1. na | 8 6.4 A4 .8"]
LOW = ["0 3 D3 1. na | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. na", "0 8 A3 1. n | 8 3.6 D3 1. n | 12 1.7 Bb2 1. na | 14 .85 C3 .9 n | 15 .95 C3 1. na", "0 3 D3 1. na | 3 3 F3 .92 | 6 3 D3 .95 | 9 7 G3 1. na", "0 8 A3 1. n | 8 3.6 D3 1. n | 12 1.7 C3 1. na | 14 .85 C3 .9 n | 15 .95 C3 1. na", "0 9 Bb2 1. na | 9 7 F3 1. na", "0 9 A2 1. na | 9 7 A3 1. na",
       "0 9 D3 1. na | 9 7 G3 1. na", "0 9 C3 1. na | 9 7 F3 1. na", "0 9 Bb2 1. na | 9 7 Eb3 1. na", "0 8 A2 1. n | 8 3.6 A3 1. n | 12 1.7 A3 1. na | 14 .85 A3 .9 n | 15 .95 A3 1. na",
       "0 7.6 D3 .74 n | 8 7.6 C#3 .76 n", "0 7.6 C3 .78 n | 8 7.6 B2 .78 n", "0 7.6 Bb2 .82 n | 8 7.6 A2 .84 n", "0 7.6 G3 .86 n | 8 7.6 A3 .95 n",
       "0 7.6 Bb2 1. na | 8 7.6 C3 1. na", "0 7.6 D3 1. na | 8 7.6 C3 1. na", "0 7.6 F3 1. na | 8 7.6 C3 1. na", "0 7.6 D3 1. na | 8 7.6 Bb2 1. na", "0 7.6 G3 1. na | 8 7.6 A3 1. na",
       "0 9 D3 1. na | 9 7 G3 1. na", "0 8 A3 1. n | 8 3.6 D3 1. n | 12 1.7 D3 1. na | 14 .85 A3 .9 n | 15 .95 D3 1. na", "0 9 D3 1. na | 9 7 G3 1. na", "0 7.6 Bb2 1. na | 8 7.6 A2 1. na",
       "0 7.6 D3 .78 n | 8 7.6 D3 .8 n", "0 7.6 Eb3 .82 n | 8 7.6 Bb2 .82 n", "0 7.6 G3 .86 n | 8 7.6 D3 .88 n", "0 9 A2 1. na | 9 7 A3 1. na",
       "0 3 D3 1. na | 3 3 F3 .95 | 6 3 D3 1. | 9 7 G3 1. na", "0 9 Bb2 1. na | 9 7 F3 1. na", "0 7.6 G3 1. na | 8 7.6 A3 1. na", "0 15 D3 1. na"]
def bass(b):
    """drum and bass take turns; the figure grows with the story"""
    if b == NB - 1: return "0 3 D2 1."
    r, q = (CHORD[c][0] for _s, c in PLAN[b]); up = lambda n: n[:-1] + str(int(n[-1]) + 1)
    if b in HOME: return f"2 1.3 {r} 1. | 6 1.3 {r} 1. | 10 1.3 {q} 1."
    if 10 <= b <= 13: return f"2 1.3 {r} 1. | 5 .7 {r} .85 | 6 1.3 {r} .95 | 10 1.3 {q} 1. | 13 .7 {q} .85 | 14 1.3 {q} .95"
    if 16 <= b <= 21: return " | ".join(f"{s} .9 {n} 1. | {s + 1} .8 {up(n)} .78" for s, n in ((2, r), (6, r), (10, q), (14, q)))
    if 23 <= b <= 25: return f"2 1.3 {r} 1. | 5 .7 {up(r)} .8 | 7 .7 {r} .9 | 10 1.3 {q} 1. | 13 .7 {up(q)} .8 | 15 .7 {q} .9"
    x = "" if b < 2 else f" | 5 .6 {up(r)} .8 | 13 .6 {up(q)} .8"; return f"2 1.3 {r} 1. | 6 1.3 {r} 1. | 10 1.3 {q} 1. | 14 1.3 {q} 1." + x
HINT = {-3: "9 2.8 D4 .7 | 12 1.8 A3 .7 | 14 1.8 D4 .75", -2: "0 1 D4 .8 | 1 1 C#4 .7 | 2 1.8 D4 .8 | 4 1.8 A4 .9 | 6 2.4 F4 .75 | 9 1.8 Bb4 .9 | 11 1 A4 .75 | 12 1.8 G4 .85 | 14 1.8 E4 .8", -1: "2 1.8 F4 .85 | 4 1.8 D4 .75 | 6 1.8 F4 .85 | 8 1.8 G4 .9 | 10 1.8 E4 .95"}
RUN = "C#4 D4 E4 F4 G4 A4 Bb4 C#5"                                    # the breath before the drop: one hand runs up the keyboard
