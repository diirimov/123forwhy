"""
OPTION 2 -- DARK FOLK CLUB.  136 BPM, F# minor with the Phrygian G, straight 16ths (no swing: a machine pulse
under human players).

The hook is a fiddle riff, not a tune on top: a "reverse gallop" (two 16ths and a rest) whose accent falls on
the LAST 16th of each beat, pushing against the kick; it ends on the Phrygian G that falls back to F# on the next
downbeat. Played marcato by two fiddles (the second a fifth up on the accents), doubled by bowed-psaltery spiccato
an octave higher from bar 3:

    step   0   1   2   3   4   5   6   7   8   9  10  11  12  13  14  15
    F#m   F#4 F#4  .  C#5 F#4 F#4  .  D5  F#4 F#4  .  C#5 E5   .  C#5 G4
                       >               >               >   >           >     (> = accent)

Under it the bass ROLLS: a short fat 16th on every step the kick leaves free (1-2-3, 5-6-7, ...), pumping in
and out of the sidechain, so kick and bass together form one continuous engine. Above it, a mysterious recorder
line that always enters late (on the second 8th of the bar) and holds: C#6 --- D6 C#6 --- A5 | A5 --- G5 F#5 ---,
the b6-5 sigh D6-C#6, which over the G bar becomes a tritone.

Beat (straight):
  kick       X . . . X . . . X . . . X . . .      tuned to A1, longer "weight" stage than option 1
  bass       . r R r . r R r . r R r . r R r      rolling, root with an octave lift on the last step of the bar
  clap+rope  . . . . X . . . . . . . X . . .      clap layered with a real rope-tension snare (medieval) + room
  rope gh    . . . . . . . g . g . . . . . g      ghost strokes between the backbeats
  tamb shk   . . X . . . X . . . X . . . X .      tambourine shake on the off-8ths = the club "tss" without metal
  shaker     16ths
  tom        bars 2/4/6: low tom on 10 and 14 (tribal answer to the riff)
Bar 8: C#7 -- the drums drop out on beat 4 while the riff and bass climb, final hit on bar 9.
"""
import numpy as np
from song import Song, n
import lplay as P
from lplay import mel

BPM, SWING, DUR = 136.0, 0.5, 15.0
ROOT = {"F#m": 42, "G": 43, "C#7": 37}
PROG = ["F#m", "F#m", "G", "F#m", "F#m", "F#m", "G", "C#7"]

RIFF = {   # reverse gallop: two 16ths and a 16th rest, the accent on the last 16th of each beat (the "a")
    "F#m": "0:1:F#4:x.85 1:1:F#4:x.6 3:1:C#5:x1 4:1:F#4:x.85 5:1:F#4:x.6 7:1:D5:x1 8:1:F#4:x.85 9:1:F#4:x.6 11:1:C#5:x1 12:1:E5:x1 14:1:C#5:x.8 15:1:G4:x1",
    "F#m2": "0:1:F#4:x.85 1:1:F#4:x.6 3:1:C#5:x1 4:1:F#4:x.85 5:1:F#4:x.6 7:1:D5:x1 8:1:F#4:x.85 9:1:A4:x.6 11:1:C#5:x1 12:1:F#5:x1 14:1:E5:x.8 15:1:G4:x1",
    "G": "0:1:G4:x.85 1:1:G4:x.6 3:1:D5:x1 4:1:G4:x.85 5:1:G4:x.6 7:1:E5:x1 8:1:G4:x.85 9:1:G4:x.6 11:1:D5:x1 12:1:B4:x1 14:1:D5:x.8 15:1:C#5:x1",
    "C#7": "0:1:C#5:x.85 1:1:C#5:x.6 3:1:F5:x1 4:1:C#5:x.85 5:1:C#5:x.6 7:1:G#5:x1 8:1:B4:x1 9:1:C#5:x.8 10:1:D5:x.85 11:1:F5:x.9 12:1:F#5:x.95 13:1:G#5:x1 14:1:A5:x1 15:1:B5:x1",
}
FIFTH_UP = {"F#m": 7, "F#m2": 7, "G": 7, "C#7": 5}
ACCENTS = (3, 7, 11, 12, 15)

LEAD_A = "2:6:C#6:sc.6:v22 8:2:D6:sc.3 10:4:C#6:v20 14:2:A5"
LEAD_B = "2:6:A5:sc.5:v22 8:2:G5 10:6:F#5:v24"
LEAD_G = "2:6:C#6:sc.6:v22 8:2:D6:sc.3 10:4:B5:v20 14:2:G5"
LEAD_END = "0:4:F5:sc.4 4:4:G#5 8:4:B5 12:2:C#6 14:2:D6:sl"
LEAD = {0: LEAD_A, 1: LEAD_B, 2: LEAD_G, 3: LEAD_B, 4: LEAD_A, 5: LEAD_B, 6: LEAD_G, 7: LEAD_END}


def roll(ch, b):
    """rolling bass: (step, len, interval, v, pop)"""
    r = []
    for q in range(4):
        for k, v in ((1, 0.72), (2, 1.0), (3, 0.82)):
            r.append((q * 4 + k, 1, 0, v, False))
    if ch != "C#7":
        r[-1] = (15, 1, 12, 0.9, True)                    # octave lift into the next bar
        if b % 2 == 1:
            r[-2] = (14, 1, 7, 0.9, False)                # fifth, then octave: the bar-pair turnaround
    else:
        r = [(1, 1, 0, 0.72, False), (2, 1, 0, 1.0, False), (3, 1, 0, 0.8, False), (5, 1, 0, 0.72, False),
             (6, 1, 0, 1.0, False), (7, 1, 0, 0.8, False), (9, 1, 0, 0.8, False), (10, 1, 4, 0.9, False),
             (11, 1, 7, 0.9, False), (12, 2, 10, 1.0, False), (14, 2, (10, 12), 1.0, True)]
    return r


MIX = {
    "_hall_t60": 1.6, "_duck_bass": 9.0, "_dly_t": None,
    "_bus_eq": [("peak", 330, 0.9, -1.0), ("peak", 2800, 0.8, 1.0), ("highshelf", 9500, 0.7, -1.2)],
    "kick": dict(g=0.5, hp=36),
    "bass": dict(g=-1.0, hp=40, duck="bass", par_sat=(3.0, 200, 1600, -3.0)),
    "clap": dict(g=0.0, hp=200, room=-8, hall=-16),
    "rope": dict(g=-4.0, hp=150, room=-10),
    "tamb": dict(g=-9.0, hp=600, lp=11000, room=-16),
    "shaker": dict(g=-10.0, hp=2500, lp=10500),
    "tom": dict(g=-5.0, hp=60, room=-10),
    "fiddle": dict(g=-16.0, hp=180, room=-12, hall=-18, duck="inst", eq=[("peak", 1300, 1.0, 1.5), ("peak", 3500, 1.0, -1.5)]),
    "fiddle2": dict(g=-21.0, hp=250, room=-12, hall=-18, duck="inst"),
    "psal": dict(g=-6.0, hp=500, hall=-14, duck="inst"),
    "flute": dict(g=6.0, hp=250, hall=-11, dly=-20, eq=[("peak", 1700, 0.9, 1.5)]),
    "bow": dict(g=-14.0, hp=500, hall=-10),
}


def build(cand=None):
    S = Song("LEPROSY 2 -- DARK FOLK CLUB", BPM, SWING, DUR, seed=2202)
    MIX["_dly_t"] = 3 * S.s16
    fid = P.Fiddle(S, "fiddle", seed=21, bright=1.05, vib=0.6, pan=-0.15)
    fid2 = P.Fiddle(S, "fiddle2", seed=22, bright=0.95, vib=0.6, pan=0.3)
    S.section(0, "riff + rolling bass + recorder from the first kick")
    S.section(2, "psaltery spiccato doubles the riff an octave up")
    S.section(4, "second fiddle a fifth up on the accents; toms answer every bar")
    for b, ch in enumerate(PROG):
        root = ROOT[ch]
        last = b == 7
        lift = b >= 4
        # ---------------------------------------------------------------- drums
        P.kick(S, b, [0, 4, 8] if last else [0, 4, 8, 12], 1.0, tune=55.0, weight=1.15, hold=0.06, punch=1.1)
        P.clap(S, b, [4] if last else [4, 12], 1.0)
        P.vk(S, b, "rope", "rope", [(4, 0.85)] + ([] if last else [(12, 0.9)]), 1.0, pan=0.05)
        gh = [(7, 0.3), (9, 0.22), (15, 0.34)] if not last else [(7, 0.3), (9, 0.25), (10, 0.3), (11, 0.35)]
        P.vk(S, b, "rope", "rope", gh, 1.0, pan=0.12, lp=4500)
        if last:
            P.vk(S, b, "rope", "rope", [(12, 0.4), (13, 0.5), (14, 0.65), (15, 0.8)], 1.0, lp=6000)
        P.hits(S, b, "tamb", "tshake", [(s, 0.8) for s in (2, 6, 10, 14) if not (last and s > 11)], 1.0, pan=0.35,
               maxlen=0.2, dt=-0.07)
        sh = [(s, 0.5 if s % 4 == 2 else 0.32) for s in range(16) if not (last and s >= 12)]
        P.shk(S, b, sh, 1.0)
        if b % 2 == 1 or lift:
            toms = [(10, 0.7), (14, 0.85)] if not last else [(8, 0.8), (10, 0.85)]
            P.vk(S, b, "tom", "tom_m", toms, 1.0, pan=-0.2)
        # ---------------------------------------------------------------- bass
        P.bass(S, b, roll(ch, b), root, 1.0, gate=0.62, tone=0.9, suboct=0.25, env_t=0.05)
        # ---------------------------------------------------------------- the riff
        key = "F#m2" if (ch == "F#m" and b % 2 == 1) else ch
        rf = mel(RIFF[key])
        fid.play(b, rf, vel=0.9, art="marcato", gate=0.75, hum=2.0)
        if b >= 2:
            P.plucks(S, b, P.shift(rf, 12), "psal_spic", "psal", vel=0.55, gate=0.6, ring=0.06, pan=0.35,
                     accents=ACCENTS, log=False)
        if lift:
            acc = [dict(x, m=x["m"] + FIFTH_UP[key]) for x in rf if int(x["s"]) in ACCENTS]
            fid2.play(b, acc, vel=0.75, art="marcato", gate=0.7, log=False)
        # ---------------------------------------------------------------- lead
        ld = mel(LEAD[b])
        P.flute(S, b, ld, "flute", vel=0.95, pan=0.0)
        if lift:
            P.plucks(S, b, P.shift(ld, 12)[:2], "psal_bow", "bow", vel=0.6, gate=1.0, ring=0.4, pan=-0.25,
                     log=False)
        S.cue(S.t(b, 0), f"bar {b + 1} ({ch}) riff + lead", 2 if b in (0, 4) else 1)
    S.cue(S.t(7, 12), "drums drop out, riff climbs C#-D-E#-F#-G#-A-B", 3)
    # ---------------------------------------------------------------- final hit (bar 9)
    P.kick(S, 8, [0], 1.1, tune=55.0, weight=1.3, hold=0.06, punch=1.2)
    P.clap(S, 8, [0], 0.9)
    P.vk(S, 8, "rope", "rope", [(0, 0.9)], 1.0)
    P.vk(S, 8, "tom", "tom_m", [(0, 0.9)], 1.0, pan=-0.2)
    P.bass(S, 8, [(0, 6, 0, 1.0, True)], 30, 1.0, gate=1.0, suboct=0.0, decay=0.5)
    fid.play(8, mel("0:4:F#4"), vel=1.0, art="accent")
    fid2.play(8, mel("0:4:C#5"), vel=0.85, art="accent", log=False)
    P.plucks(S, 8, mel("0:4:F#5"), "psal_spic", "psal", vel=0.7, ring=0.3, log=False)
    P.flute(S, 8, mel("0:5:F#5:sc.5:v20"), "flute", vel=0.95)
    S.cue(S.t(8, 0), "FINAL HIT (bar 9): F# minor", 3)
    fid.render()
    fid2.render()
    return S
