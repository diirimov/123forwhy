"""
V2 OPTION 1 -- MEDIEVAL BOUNCE.  132 BPM, E minor (Phrygian F, harmonic-minor D#), swing 0.57.

A riff-driven dance hook (the way a house track hangs on one piano riff): a plucked LUTE riff in 16ths whose
accents split the bar 3+3+4+3+3, so it never lines up with the four-on-the-floor kick -- it bounces against it.
The bass and the pipe both lock onto those same five accents, so riff, bass and melody hit together and the
kick fills the holes:

  step      0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  accents   A  .  .  A  .  .  A  .  .  .  A  .  .  A  .  .        3 + 3 + 4 + 3 + 3
  lute      E4 .  e5 B4 .  e5 D5 .  e5 .  B4 .  g4 A4 b4 .        (lower case = ghost)
  pipe      B5 . (.) C6 . (.) B5 . . (.) G5 . (.) A5 . .           "DUM . . DUM . . DUM . . . DUM . . DUM"
  bass      .  .  .  E  .  .  e' .  .  .  E  .  .  B  .  e'       fat deep bass ONLY between the kicks
  kick      X  .  .  .  X  .  .  .  X  .  .  .  X  .  .  .
  clap      .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .        + tabor
  riq       .  .  X  .  .  .  X  g  .  .  X  .  .  .  X  g        offbeat jingles, swung ghost after 6 and 14
  frame     .  .  .  D  .  .  .  .  .  .  D  .  .  g  .  .        low frame drum doubles the riff's accents
  shaker    16ths

Topline (pipe), one 4-bar phrase said twice:
  Em  B5 C6 B5 G5 A5   |  Em  B5 C6 B5 F5 E5   (the F = Phrygian sting)
  C   B5 C6 B5 G5 A5   |  B7  B5 C6 B5 A5 F#5  (C over B7 = a b9 rub, then home)
Bars 5-8: the fiddle doubles the pipe (the DP colour), a hurdy-gurdy drone buzzes on the off-beats, a woodblock
joins the riff accents. Bar 8: everything stops on beat 3 (one beat of total silence), slams back on beat 4 with
a B7 "ba-da-DUM" pickup, and the final E-minor hit lands on bar 9.
"""
import v2
from v2 import Song, mel
import engine as E

BPM, SWING = 132.0, 0.57
PROG = ["Em", "Em", "C", "B7", "Em", "Em", "C", "B7"]
ROOT = {"Em": 40, "C": 36, "B7": 35}
RIFF_STEPS = [0, 2, 3, 5, 6, 8, 10, 12, 13, 14]
ACC = (0, 3, 6, 10, 13)
RIFF = {"Em": "E4 E5 B4 E5 D5 E5 B4 G4 A4 B4",
        "C": "C4 C5 G4 C5 B4 C5 G4 E4 F#4 G4",
        "B7": "B3 B4 F#4 B4 A4 B4 F#4 D#4 E4 F#4"}
TOP = {0: "B5 C6 B5 G5 A5", 1: "B5 C6 B5 F5 E5", 2: "B5 C6 B5 G5 A5", 3: "B5 C6 B5 A5 F#5"}
TOP_LEN = (2, 2, 3, 2, 3)


def top(i):
    return mel(" ".join(f"{s}:{l}:{p}" for s, l, p in zip(ACC, TOP_LEN, TOP[i].split())))


def riff_notes(ch):
    return [(s, 1, v2.n(p), 1.0 if s in ACC else 0.55) for s, p in zip(RIFF_STEPS, RIFF[ch].split())]


def bass_riff(ch):
    fifth = {"Em": 7, "C": 7, "B7": 10}[ch]
    return [(3, 2, 0, 1.0, 0), (6, 1, 12, 0.8, 1), (10, 2, 0, 0.95, 0), (13, 2, fifth, 0.85, 0), (15, 1, 12, 0.6, 1)]


SPEC = {"kick": (0, 0.0, 0), "clap": (0.05, 0.08, 0.18), "tabor": (-0.1, 0.1, 0.08), "riq": (0.38, 0.08, 0.04),
        "shaker": (-0.55, 0.06, 0), "frame": (-0.2, 0.1, 0), "wood": (0.4, 0.1, 0.05), "bass": (0, 0, 0),
        "lute": (-0.25, 0.12, 0.05), "pipe": (0.0, 0.2, 0.12), "fiddle": (0.3, 0.18, 0.1), "drone": (0, 0.2, 0)}
MIX = {"_sc": 0.6,
       "kick": dict(lv=1.85), "clap": dict(lv=1.9), "tabor": dict(lv=1.8), "riq": dict(lv=2.3),
       "shaker": dict(lv=2.2), "frame": dict(lv=2.4, hp=55), "wood": dict(lv=1.7),
       "bass": dict(lv=4.4, duck=0.8, sat=(4.0, 200, 1500, 0.0)),
       "lute": dict(lv=1.1, duck=0.2, eq=[(500, -2.5, 1.0), (2400, 1.0, 1.0)]),
       "pipe": dict(lv=4.6, eq=[(2600, 1.5, 1.0)]), "fiddle": dict(lv=4.0), "drone": dict(lv=1.5, duck=0.55, hp=55)}


def build():
    S = Song("LEPROSY V2 1 -- MEDIEVAL BOUNCE", BPM, SWING, [16] * 8 + [4], tail=0.6, seed=2101)
    S.spec = SPEC
    S.section(0, "the lute riff, the bass and the pipe all on the 3+3+4+3+3 accents, from the first kick")
    S.section(4, "repeat: fiddle doubles the pipe, gurdy drone buzzes on the off-beats, woodblock on the accents")
    for b, ch in enumerate(PROG):
        root = ROOT[ch]
        lift, stop = b >= 4, b == 7
        hole = (lambda s: 8 <= s < 12) if stop else (lambda s: False)
        # ------------------------------------------------ drums
        v2.kick(S, b, [s for s in (0, 4, 8, 12) if not hole(s)])
        v2.clap(S, b, [4, 12], 0.95 if lift else 0.88)
        rq = [(2, 1.0), (6, 0.9), (10, 1.0), (14, 0.9), (7, 0.3), (15, 0.34)]
        if lift:
            rq += [(3, 0.2), (11, 0.22)]
        v2.perc(S, b, "riq", E.riq, [x for x in rq if not hole(x[0])])
        fr = [(3, 0.6), (10, 0.55), (13, 0.25)]
        for s, v in fr:
            if not hole(s):
                v2.perc(S, b, "frame", E.frame, [(s, v)], pitch=90 if v > 0.4 else 116, open_=v > 0.4)
        if lift:
            v2.perc(S, b, "wood", E.woodblock, [(s, 0.6) for s in (3, 13) if not hole(s)], hi=True)
        v2.shaker(S, b, range(16), 0.9, skip=range(8, 12) if stop else ())
        # ------------------------------------------------ bass
        br = bass_riff(ch)
        if stop:
            br = [x for x in br if x[0] < 8] + [(12, 1, 0, 1.0, 0), (14, 1, 12, 0.8, 1), (15, 1, 4, 0.85, 0)]
        v2.bass(S, b, br, root)
        # ------------------------------------------------ lute riff
        rn = riff_notes(ch)
        if stop:
            rn = [x for x in rn if x[0] < 8]
            v2.strum(S, b, 12, [47, 51, 54, 57, 59], trk="lute", vel=1.0, dur16=2)
            v2.lead(S, b, mel("14:1:D#5 15:1:F#5"), "lute", vel=1.0)
        v2.lead(S, b, rn, "lute", vel=1.0, legato=0.95)
        # ------------------------------------------------ topline
        tp = top(b % 4)
        if stop:
            tp = [x for x in tp if x[0] < 8] + mel("12:1:D#5 13:1:E5 14:2:F#5")
        v2.lead(S, b, tp, "pipe", vel=1.0, legato=0.95)
        if lift:
            v2.lead(S, b, tp, "fiddle", vel=0.75, legato=0.9, det=-4, delay=0.008)
        S.cue(S.t(b), f"bar {b + 1} ({ch})", 2 if b in (0, 4) else 1)
    # gurdy drone over the lift, buzzing on the off-beats (silent in the stop)
    t0 = S.t(4)
    buzz = [(S.t(b, s) - t0, 1.0 if s % 8 == 6 else 0.6) for b in range(4, 8) for s in (2, 6, 10, 14)
            if not (b == 7 and 8 <= s < 12)]
    S.add("drone", E.drone(S.t(7, 8) - t0 + 0.02, [52, 59], [1.0, 0.7], buzz, fade=0.03), t0)
    S.cue(S.t(7, 8), "STOP: one beat of total silence (bar 8 beat 3)", 3)
    S.cue(S.t(7, 12), "slam back: B7 'ba-da-DUM' pickup", 3)
    # ------------------------------------------------ final hit (bar 9)
    v2.kick(S, 8, [0], 1.05, long=True)
    v2.clap(S, 8, [0], 0.9)
    v2.bass(S, 8, [(0, 4, 0, 1.0, 1)], 40, gate=1.0)
    v2.strum(S, 8, 0, [52, 59, 64, 67, 71], trk="lute", vel=1.1, dur16=6)
    v2.lead(S, 8, mel("0:4:E5"), "pipe", vel=1.0)
    v2.lead(S, 8, mel("0:4:E5"), "fiddle", vel=0.8, det=-4, delay=0.008)
    v2.perc(S, 8, "riq", E.riq, [(0, 1.0)], long=True)
    S.cue(S.t(8), "FINAL HIT (bar 9): E minor", 3)
    return S
