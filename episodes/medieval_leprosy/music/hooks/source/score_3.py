"""
OPTION 3 -- CURSED FESTIVAL.  130 BPM, D major turning to D minor, HEAVY swing (0.64: the 16ths lean toward a
12/8 jig, so the straight-ahead dance pulse turns into a lilting, slightly drunk festival step).

Not four-on-the-floor. The beat is a stomp with pickups, and the bass punches WITH the kick instead of between:
    step     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
    kick     X  .  .  .  .  .  .  b  X  .  .  .  .  .  .  b     b = soft swung pickup: "ba-DUM"
    bass     D---------     .  .  5  D---------     .  .  5  8   locked to the stomp, long and deep
    claps    .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .     the crowd on 2 and 4 (real solo claps + tight synth)
    tabor    .  .  o  g  .  .  o  .  .  .  o  g  .  .  o  g     rope-tension snare (a medieval tabor), swung ghosts
    tamb     x  .  x  .  X  .  x  .  x  .  x  .  X  .  x  .     jingle on every 8th, accent with the claps

The tune (fiddle + soprano recorder in unison) is a jig cell said twice, then a run:
    D    A5 F#5 D5 . | A5 F#5 D5 . | E5 F#5 G5 A5  B5 . A5 .        (fun)
    A7   G5 E5 C#5 . | G5 E5 C#5 . |  -- STOP (beat 3: total silence) --  A4 slam, C#5 E5 pickup
    Dm   A5 F5  D5 . | A5 F5  D5 . | E5 F5  G5 A5  Bb5 . A5 .       (the same tune, cursed: minor)
    A7b9 Bb5 A5 G5 F5 E5 . C#5 . A4 ----   -- STOP (beat 4) --      silence before the downbeat
Bars 5-8 repeat it with more players (psaltery sparkle, strumstick on every off-8th, recorder a third above in
the minor bar); the stop in bar 6 comes back where the listener now expects it, and bar 8 stops for two beats
(beats 2-3, only the fiddle's trill), slams on beat 4 and lands the final hit on bar 9.
"""
import numpy as np
from song import Song, n
import lplay as P
from lplay import mel

BPM, SWING, DUR = 130.0, 0.64, 15.25
ROOT = {"D": 38, "A7": 33, "Dm": 38, "A7b9": 33}
PROG = ["D", "A7", "Dm", "A7b9", "D", "A7", "Dm", "A7b9"]
# silent windows: (bar, first step, end step)  -- everything stops, reverb tails ring
STOPS = {1: (8, 12), 3: (12, 16), 5: (8, 12), 7: (4, 12)}

TUNE = {
    "D": "0:1:A5:t 1:1:F#5:t 2:2:D5:t 4:1:A5:t 5:1:F#5:t 6:2:D5:t 8:1:E5:t 9:1:F#5:sl 10:1:G5:t 11:1:A5:sl 12:2:B5:t 14:2:A5:t",
    "A7": "0:1:G5:t 1:1:E5:t 2:2:C#5:t 4:1:G5:t 5:1:E5:t 6:2:C#5:t 12:2:A4:t 14:1:C#5:t 15:1:E5:t",
    "Dm": "0:1:A5:t 1:1:F5:t 2:2:D5:t 4:1:A5:t 5:1:F5:t 6:2:D5:t 8:1:E5:t 9:1:F5:sl 10:1:G5:t 11:1:A5:sl 12:2:Bb5:t:sc.4 14:2:A5:t",
    "A7b9": "0:1:Bb5:t 1:1:A5:sl 2:1:G5:t 3:1:F5:sl 4:2:E5:t 6:2:C#5:t 8:4:A4:t:v18",
    "A7b9_end": "0:1:Bb5:t 1:1:A5:sl 2:1:G5:t 3:1:F5:sl 12:2:C#5:t 14:1:D5:t 15:1:E5:t",
}
HARM3 = {  # recorder a third above in bars 5-8 (only the cells, not the runs)
    "D": "0:1:D6:t 1:1:A5:t 2:2:F#5:t 4:1:D6:t 5:1:A5:t 6:2:F#5:t",
    "Dm": "0:1:D6:t 1:1:A5:t 2:2:F5:t 4:1:D6:t 5:1:A5:t 6:2:F5:t",
}
TRI = {"D": [50, 54, 57, 62], "A7": [49, 52, 55, 57], "Dm": [50, 53, 57, 62], "A7b9": [49, 52, 55, 58]}


def stomp_bass(ch):
    if ch in ("D", "Dm"):
        return [(0, 5, 0, 1.0, False), (7, 1, 7, 0.75, False), (8, 5, 0, 0.95, False), (14, 1, 7, 0.7, False),
                (15, 1, 12, 0.8, True)]
    return [(0, 5, 0, 1.0, False), (7, 1, 7, 0.75, False), (8, 4, 0, 0.95, False), (12, 2, 4, 0.85, False),
            (14, 1, 7, 0.75, False), (15, 1, 10, 0.8, True)]


def silent(b, s):
    w = STOPS.get(b)
    return w is not None and w[0] <= s < w[1]


def keep(b, pat, key=lambda x: x[0]):
    return [x for x in pat if not silent(b, key(x))]


MIX = {
    "_hall_t60": 1.4, "_duck_bass": 3.0, "_dly_t": None,
    "_bus_eq": [("peak", 300, 0.9, -1.2), ("peak", 2700, 0.8, 1.2), ("highshelf", 9500, 0.7, -1.0)],
    "kick": dict(g=0.0, hp=36, clip=0.62),
    "bass": dict(g=-1.0, hp=38, duck="bass", par_sat=(3.5, 200, 1500, 0.0)),
    "clap": dict(g=0.5, hp=200, room=-8, hall=-18),
    "tabor": dict(g=-6.0, hp=150, room=-11),
    "tamb": dict(g=-9.0, hp=500, lp=11000, room=-16),
    "frame": dict(g=-13.0, hp=60, room=-14),
    "fiddle": dict(g=-19.0, hp=200, room=-12, hall=-16, eq=[("peak", 3300, 1.0, -1.5)]),
    "flute": dict(g=5.0, hp=350, hall=-14, eq=[("peak", 2000, 0.9, 1.0)]),
    "flute2": dict(g=-2.0, hp=350, hall=-14),
    "chop": dict(g=-1.0, hp=150, room=-12, duck="inst"),
    "psal": dict(g=-6.0, hp=500, hall=-14, dly=-22),
}


def build(cand=None):
    S = Song("LEPROSY 3 -- CURSED FESTIVAL", BPM, SWING, DUR, seed=3303)
    MIX["_dly_t"] = 3 * S.s16
    fid = P.Fiddle(S, "fiddle", seed=31, bright=1.0, vib=0.9, pan=0.12)
    S.section(0, "the festival stomp + the jig tune in D major from the first kick")
    S.section(1, "first stop: beat 3 of bar 2 is silent, the band slams back on beat 4")
    S.section(2, "the same tune turns minor")
    S.section(4, "repeat with the whole festival: recorder harmony, strumstick off-8ths, psaltery")
    for b, ch in enumerate(PROG):
        root = ROOT[ch]
        lift = b >= 4
        # ---------------------------------------------------------------- drums
        ks = keep(b, [(0, 1.0), (7, 0.62), (8, 0.95), (15, 0.6)])
        if b in (1, 5):
            ks.append((12, 1.0))                            # slam after the stop
        if b == 7:
            ks = [(0, 1.0), (12, 1.0), (15, 0.7)]
        P.kick(S, b, [s for s, _ in ks], 1.0, tune=55.0, vels=[v for _, v in ks], weight=1.05, punch=1.15)
        P.hits(S, b, "frame", "doum", [(s, 0.55 * v) for s, v in ks], 1.0, pan=-0.1, maxlen=0.4)
        cl = keep(b, [4, 12], key=lambda x: x)
        if b in (1, 5, 7) and 12 not in cl:
            cl.append(12)
        P.clap(S, b, cl, 1.0, real=1.0)
        tab = keep(b, [(2, 0.55), (3, 0.26), (6, 0.6), (10, 0.55), (11, 0.28), (14, 0.62), (15, 0.32)])
        if b == 3:
            tab = [(2, 0.55), (3, 0.26), (6, 0.6), (8, 0.5), (9, 0.55), (10, 0.6), (11, 0.7)]   # roll into the stop
        P.vk(S, b, "tabor", "rope", [x for x in tab if x[1] >= 0.5], 1.0, pan=0.18)
        P.vk(S, b, "tabor", "rope", [x for x in tab if x[1] < 0.5], 1.0, pan=0.18, lp=4500)
        tm = keep(b, [(s, 0.95 if s in (4, 12) else 0.5) for s in range(0, 16, 2)])
        if lift:
            tm += keep(b, [(s, 0.2) for s in (3, 7, 11, 15)])
        P.hits(S, b, "tamb", "tamb_hit", tm, 0.9, pan=-0.3, maxlen=0.26)
        # ---------------------------------------------------------------- bass
        bs = keep(b, stomp_bass(ch))
        if b in (1, 5):
            bs = [x for x in bs if x[0] < 8] + [(12, 2, 0, 1.0, False), (14, 1, 4, 0.75, False), (15, 1, 7, 0.8, True)]
        if b == 3:
            bs = [(0, 5, 0, 1.0, False), (7, 1, 7, 0.75, False), (8, 4, 0, 0.95, False)]
        if b == 7:
            bs = [(0, 4, 0, 1.0, False), (12, 2, 0, 1.0, False), (14, 1, 4, 0.8, False), (15, 1, 7, 0.85, True)]
        P.bass(S, b, bs, root, 1.0, gate=0.88, tone=0.95, reso=1.3, env_t=0.09, behind=[k for k, _ in ks], lag=0.011)
        # ---------------------------------------------------------------- the tune
        key = "A7b9_end" if b == 7 else ch
        tune = mel(TUNE[key])
        P.flute(S, b, tune, "flute", inst="sop", vel=0.9, pan=-0.1)
        fid.play(b, tune, vel=0.85 if lift else 0.8, art="detache", gate=0.85, hum=2.5)
        if b == 7:      # the fiddle trills alone through the two silent beats
            tr = [dict(s=4 + 0.5 * k, l=0.5, m=n("D5") if k % 2 == 0 else n("C#5"), v=0.55 + 0.03 * k) for k in range(16)]
            fid.play(b, tr, vel=0.7, art="spiccato", gate=0.9, hum=0.0, log=False)
        if lift and ch in HARM3:
            P.flute(S, b, mel(HARM3[ch]), "flute2", inst="sop", vel=0.7, pan=0.25)
        # ---------------------------------------------------------------- strings
        offs = keep(b, [2, 6, 10, 14] if lift else [6, 14], key=lambda x: x)
        for s in offs:
            P.chord(S, b, s, TRI[ch], "strum", "chop", vel=0.75 if s in (6, 14) else 0.6, dur16=1.0, spread=0.009)
        if lift:
            arp = [dict(s=float(s), l=1.0, m=TRI[ch][k % 4] + 12) for k, s in enumerate((1, 5, 9, 13))]
            P.plucks(S, b, keep(b, arp, key=lambda x: x["s"]), "psal", "psal", vel=0.55, ring=0.2, pan=0.4, log=False)
        S.cue(S.t(b, 0), f"bar {b + 1} ({ch})", 2 if b in (0, 4) else 1)
        if b in STOPS:
            a, e = STOPS[b]
            S.cue(S.t(b, a), f"STOP bar {b + 1} steps {a}-{e - 1} (total silence)", 3)
            S.cue(S.t(b, e) if e < 16 else S.t(b + 1, 0), f"slam after the stop", 3)
    # ---------------------------------------------------------------- final hit (bar 9)
    P.kick(S, 8, [0], 1.1, tune=55.0, weight=1.2, punch=1.2)
    P.hits(S, 8, "frame", "doum", [(0, 0.7)], 1.0, maxlen=0.6)
    P.clap(S, 8, [0], 1.0, real=1.0)
    P.bass(S, 8, [(0, 4, 0, 1.0, True)], 38, 1.0, gate=1.0, decay=0.45, behind=[0], lag=0.011)
    P.chord(S, 8, 0, [38, 45, 50, 57, 62], "strum", "chop", vel=0.95, dur16=4, spread=0.012)
    P.flute(S, 8, mel("0:4:D6:sc.5:v20"), "flute", inst="sop", vel=0.9)
    fid.play(8, mel("0:4:D5"), vel=0.85, art="accent")
    P.hits(S, 8, "tamb", "tamb_hit", [(0, 1.0)], 0.9, pan=-0.3, maxlen=0.6)
    S.cue(S.t(8, 0), "FINAL HIT (bar 9): open D (no third -- neither major nor minor)", 3)
    fid.render()
    return S
