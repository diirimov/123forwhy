"""
OPTION 1 -- MEDIEVAL BOUNCE.  132 BPM, A minor (Phrygian bII = Bb, harmonic-minor E), swing 0.58 on the 16ths.

The groove is a call and its mirror:
  recorder (call, beats 1-2)   TAA ta-ka TAA ta-ka  .  .  .  .       steps 0(2) 2 3 4(2) 6 7
  strumstick (answer, 3-4)       .  .  .  .  ta-ka TAA ta-ka TAA     steps 8 9 10(2) 12 13 14(2)
The same cell walks down the chords Am | G | Bb | E, so after one pass the ear already knows bar 2 and bar 3;
the Bb (bar 3) is the sinister note, the E major (G#) is the pull back home.

    Am  A5 A5 E5 C6  B5 Bb5 | strum A4 B4 C5  E5 D5 C5      (bounce on A, dip to E, leap to C6, then a chromatic
    G   G5 G5 D5 B5  A5 Ab5 | strum G4 A4 B4  D5 C5 B4       creep down: playful, then sinister)
    Bb  F5 F5 D5 Bb5 A5 Ab5 | strum F4 G4 Bb4 D5 C5 Bb4     (Ab5 turns into the G#5 of the E bar)
    E   G#5 A5 B5 . C6 B5 G#5 . E5 (held)         | strum climbs E4 G#4 B4 D5 into the next bar

Beat (swung 58 %):
  kick      X . . . X . . . X . . . X . . .        tuned to A1 (55 Hz), 45 ms flat "weight" stage
  bass      . . O . . o O . . . 5 o . 7 O .        fat plucked bass on the off-8ths, octave "skips" on the
                                                   late 16ths (o), the 5th and b7 as ghosts
  clap      . . . . X . . . . . . . X . . (g)      real + tight clap; ghost on the last 16th of bars 2/6
  tamb      . . X g . . X g . . X g . . X g        offbeat jingle, swung ghost after it = the skip
  darbuka   . . . k . . . D . . . k . . . D        darbuka "ka" ghosts on 3/11, low "doum" leaning into 3 & 1
  shaker    all 16ths, very soft
Bars 5-8: the fiddle joins the recorder in unison (the DP pipe+fiddle colour), psaltery doubles the strumstick an
octave up, the tambourine fills its 16ths. Bar 8: the band stops on beat 3 (one beat of silence, only the
recorder's B5-Bb5 sigh rings), slams back on beat 4, and the final hit lands on bar 9.
"""
import numpy as np
from song import Song, n
import lplay as P
from lplay import mel

BPM, SWING, DUR = 132.0, 0.58, 15.2
KEY_ROOT = {"Am": 45, "G": 43, "Bb": 46, "E": 40}
PROG = ["Am", "G", "Bb", "E", "Am", "G", "Bb", "E"]

CALL = {
    "Am": "0:2:A5:sc.4 2:1:A5:t 3:1:E5:t 4:2:C6:sc.5 6:1:B5:t 7:1:Bb5:sl:f.2",
    "G": "0:2:G5:sc.4 2:1:G5:t 3:1:D5:t 4:2:B5:sc.5 6:1:A5:t 7:1:Ab5:sl:f.2",
    "Bb": "0:2:F5:sc.4 2:1:F5:t 3:1:D5:t 4:2:Bb5:sc.6 6:1:A5:t 7:1:Ab5:sl:f.2",
    "E": "0:1:G#5:t 1:1:A5:sl 2:2:B5:t 4:1:C6:t 5:1:B5:sl 6:2:G#5:t 8:6:E5:sc.5:v24",
    "E8": "0:1:G#5:t 1:1:A5:sl 2:2:B5:t 4:2:C6:t 6:2:B5:sl 8:3:Bb5:sl:v18:f.4",
}
ANS = {
    "Am": "8:1:A4 9:1:B4 10:2:C5 12:1:E5 13:1:D5 14:2:C5",
    "G": "8:1:G4 9:1:A4 10:2:B4 12:1:D5 13:1:C5 14:2:B4",
    "Bb": "8:1:F4 9:1:G4 10:2:Bb4 12:1:D5 13:1:C5 14:2:Bb4",
    "E": "12:1:E4 13:1:G#4 14:1:B4 15:1:D5",
}


def riff(ch, last=False):
    """fat bass: off-8th roots, octave skips on the late 16ths, chord-colour ghosts"""
    ghost = {"Am": 10, "G": 10, "Bb": 7, "E": 4}[ch]
    r = [(2, 2, 0, 1.0, False), (5, 1, 12, 0.72, True), (6, 2, 0, 0.95, False), (10, 1, 7, 0.85, False),
         (11, 1, 12, 0.7, True), (13, 1, ghost, 0.6, False), (14, 2, 0, 0.95, False)]
    if ch == "E":
        r = r[:5] + [(13, 1, 4, 0.7, False), (14, 1, 7, 0.8, False), (15, 1, 10, 0.75, True)]
    return r


MIX = {
    "_hall_t60": 1.3, "_duck_bass": 7.0, "_dly_t": None,
    "_bus_eq": [("peak", 320, 0.9, -1.2), ("peak", 2600, 0.8, 1.2), ("highshelf", 9000, 0.7, -1.0)],
    "kick": dict(g=0.0, hp=36),
    "bass": dict(g=-1.0, hp=34, duck="bass", par_sat=(3.0, 180, 1400, -2.0)),
    "clap": dict(g=1.0, hp=180, room=-10, hall=-20),
    "tamb": dict(g=-6.0, hp=400, lp=11000, room=-16),
    "perc": dict(g=-6.0, hp=90, room=-14),
    "shaker": dict(g=-10.0, hp=2500, lp=10500),
    "strum": dict(g=6.0, hp=120, room=-12, hall=-18, duck="inst", eq=[("peak", 2400, 1.0, 2.0)]),
    "psal": dict(g=-3.0, hp=400, hall=-14, dly=-22),
    "flute": dict(g=8.0, hp=250, hall=-14, dly=-24, eq=[("peak", 1800, 0.9, 1.5)]),
    "fiddle": dict(g=-12.0, hp=200, hall=-15, eq=[("peak", 3200, 1.0, -1.5)]),
    "chop": dict(g=-4.0, hp=200, room=-14, duck="inst"),
}


def build(cand=None):
    S = Song("LEPROSY 1 -- MEDIEVAL BOUNCE", BPM, SWING, DUR, seed=1101)
    MIX["_dly_t"] = 3 * S.s16
    fid = P.Fiddle(S, "fiddle", seed=11, bright=0.9, vib=0.8, pan=0.18)
    S.section(0, "hook A: call and mirror, full groove from the first kick")
    S.section(4, "hook A': fiddle doubles the recorder, psaltery sparkle, tambourine 16ths")
    for b, ch in enumerate(PROG):
        root = KEY_ROOT[ch]
        lift = b >= 4
        stop = b == 7
        # ---------------------------------------------------------------- drums
        ks = [0, 4, 12] if stop else [0, 4, 8, 12]
        P.kick(S, b, ks, 1.0, tune=55.0)
        if b == 3:
            P.kick(S, b, [15], 0.55, tune=55.0, side=False, label="kick pickup")
        P.clap(S, b, [4, 12], 0.95 if lift else 0.9)
        if b in (1, 5):
            P.clap(S, b, [15], 0.32, real=0.5)
        tam = [(2, 0.95), (6, 0.85), (10, 0.95), (14, 0.85), (3, 0.28), (7, 0.24), (11, 0.28), (15, 0.32)]
        if lift:
            tam += [(1, 0.16), (5, 0.14), (9, 0.16), (13, 0.18)]
        if stop:
            tam = [x for x in tam if not 8 <= x[0] < 12]
        P.hits(S, b, "tamb", "tamb_hit", tam, 0.9, pan=0.32, maxlen=0.28)
        perc = [(3, "ka", 0.32), (11, "ka", 0.34), (7, "doum", 0.5), (15, "doum", 0.55)]
        for s, nm, v in perc:
            if stop and 8 <= s < 12:
                continue
            P.hits(S, b, "perc", nm, [(s, v)], 1.0, pan=-0.22 if nm == "ka" else 0.08, maxlen=0.5)
        sh = [(s, 0.5 if s % 4 == 2 else 0.3 if s % 2 == 0 else 0.22) for s in range(16)
              if not (stop and 8 <= s < 12)]
        P.shk(S, b, sh, 1.0)
        # ---------------------------------------------------------------- bass
        rf = riff(ch)
        if stop:
            rf = [x for x in rf if x[0] < 8] + [(12, 1, 0, 1.0, False), (14, 1, 7, 0.8, False), (15, 1, 10, 0.8, True)]
        P.bass(S, b, rf, root, 1.0, suboct=0.55)
        # ---------------------------------------------------------------- melody
        key = "E8" if stop else ch
        call = mel(CALL[key])
        P.flute(S, b, call, "flute", vel=0.95 if lift else 0.9, pan=-0.05)
        if lift:
            fid.play(b, call, vel=0.62, art="detache", gate=0.9)
        ans = mel(ANS[ch])
        if not stop:
            P.plucks(S, b, ans, "strum", "strum", vel=0.95, gate=0.9, ring=0.16, pan=0.12, accents=(10, 14))
            if lift:
                P.plucks(S, b, P.shift(ans, 12), "psal", "psal", vel=0.6, gate=0.9, ring=0.2, pan=-0.3, log=False)
        else:
            P.chord(S, b, 12, [52, 56, 59, 64], "strum", "strum", vel=0.9, dur16=1.5)
            P.plucks(S, b, mel("14:1:B4 15:1:D5"), "strum", "strum", vel=0.9, gate=0.9, ring=0.14, pan=0.12)
        # offbeat chord chops under the call in the lift (strumstick, short)
        if lift and not stop:
            tri = {"Am": [57, 60, 64], "G": [55, 59, 62], "Bb": [58, 62, 65], "E": [56, 59, 64]}[ch]
            for s in (2, 6):
                P.chord(S, b, s, tri, "strum", "chop", vel=0.55, dur16=0.8, spread=0.008)
        S.cue(S.t(b, 0), f"bar {b + 1} ({ch}) recorder call", 2 if b in (0, 4) else 1)
        if not stop:
            S.cue(S.t(b, 8), f"bar {b + 1} strumstick answer", 1)
    # bar 8 stop-time
    S.cue(S.t(7, 8), "STOP: one beat of silence (bar 8 beat 3)", 3)
    S.cue(S.t(7, 12), "slam back on beat 4 (E chord)", 3)
    # ---------------------------------------------------------------- final hit (bar 9)
    t9 = S.t(8, 0)
    P.kick(S, 8, [0], 1.05, tune=55.0)
    P.clap(S, 8, [0], 0.8)
    P.bass(S, 8, [(0, 4, 0, 1.0, True)], 33, 1.0, gate=1.0)
    P.flute(S, 8, mel("0:4:A5:sc.5:v20"), "flute", vel=0.95)
    fid.play(8, mel("0:4:A5"), vel=0.6, art="accent")
    P.chord(S, 8, 0, [45, 52, 57, 60, 64], "strum", "strum", vel=1.0, dur16=4)
    P.plucks(S, 8, mel("0:4:A5"), "psal", "psal", vel=0.6, ring=0.4, log=False)
    P.hits(S, 8, "tamb", "tamb_hit", [(0, 0.9)], 0.9, pan=0.32, maxlen=0.6)
    S.cue(t9, "FINAL HIT (bar 9): A minor", 3)
    fid.render()
    return S
