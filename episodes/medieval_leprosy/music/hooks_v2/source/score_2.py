"""
V2 OPTION 2 -- DARK FOLK CLUB.  136 BPM, D minor (harmonic: C#), near-straight 16ths (swing 0.52).

Hypnosis comes from a 3-against-4 cycle, the way club records loop a dotted-8th riff: two fiddles hammer short
spiccato notes every THIRD 16th (0, 3, 6, ... 30), so the riff only re-aligns with the kick every two bars, while
its four pitches (D5 A4 F5 E5) rotate against that -- the ear keeps hearing a new accent pattern in the same notes.

  step      0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 | 16 ...
  fiddles   D  .  .  A  .  .  F  .  .  E  .  .  D  .  .  A  |  .  .  F ...     every 3rd 16th, 4-note pitch cycle
  kick      X  .  .  .  X  .  .  .  X  .  .  .  X  .  .  .      long club kick (DP)
  growl     ~~~~~~~ D2 sustained, sidechained 85 % = it PUMPS on every beat; glides D-F, Bb-A, octave lifts
  pops      .  .  .  o  .  .  .  .  .  .  .  o  .  .  .  .      plucked octave pops answer the riff
  clap      .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .      clap + tabor
  ticks     x  .  x  .  x  .  x  .  x  .  x  .  x  .  x  .      16th ticks, accents on the 8ths
  shaker    .  .  X  x  .  .  X  x  .  .  X  x  .  .  X  x      doubled off-beat "tss-ts" (no metal cymbal)
  gurdy     drone D3+A3, the wheel buzz chops on the off-8ths

Lead (hurdy-gurdy, doubled by a soft flute an octave up) -- a chant of repeated notes and a semitone sigh:
  Dm   A4 . A4 . Bb4 A4 F4 ---   |  Bb A   G4 . G4 . A4 G4 E4 ---
  Dm   A4 . A4 . Bb4 A4 D5 ---   |  Bb A7  C#5 . C#5 . D5 E5 A4 ---
Bar 4 ends in a tom fill; bar 5 opens with a boom; bar 8 kills the kick on beat 4 under a tabor roll; final
D-minor hit on bar 9.
"""
import v2
from v2 import Song, mel
import engine as E

BPM, SWING = 136.0, 0.52
CYCLE = [74, 69, 77, 76]                       # D5 A4 F5 E5
LEAD = ["0:3:A4 4:3:A4 8:2:Bb4 10:2:A4 12:4:F4",
        "0:3:G4 4:3:G4 8:2:A4 10:2:G4 12:4:E4",
        "0:3:A4 4:3:A4 8:2:Bb4 10:2:A4 12:4:D5",
        "0:3:C#5 4:3:C#5 8:2:D5 10:2:E5 12:4:A4"]
GROWL = [[(0, 38), (10, 41), (14, 38)],          # Dm
         [(0, 34), (6, 46), (8, 33), (14, 45)],  # Bb | A  (octave lifts on the off-beats)
         [(0, 38), (10, 41), (14, 43)],          # Dm
         [(0, 34), (6, 46), (8, 33), (12, 45), (14, 37)]]   # Bb | A7 -> C# leading back to D
CHORD = ["Dm", "Bb/A", "Dm", "Bb/A7"]

SPEC = {"kick": (0, 0.0, 0), "clap": (0.05, 0.08, 0.18), "tabor": (-0.1, 0.1, 0.08), "tom": (0, 0.14, 0),
        "tick": (0.25, 0.04, 0), "shaker": (-0.55, 0.06, 0), "riq": (0.38, 0.08, 0.04), "boom": (0, 0.1, 0),
        "sub": (0, 0, 0), "bass": (0, 0, 0), "fiddle": (0.3, 0.16, 0.08), "fiddle2": (-0.4, 0.16, 0.08),
        "gurdy": (-0.1, 0.18, 0.08), "flute": (0.25, 0.22, 0.14), "drone": (0, 0.2, 0)}
MIX = {"_sc": 0.6,
       "kick": dict(lv=1.85), "clap": dict(lv=2.0), "tabor": dict(lv=1.8), "tom": dict(lv=1.6), "tick": dict(lv=2.0),
       "shaker": dict(lv=2.4), "riq": dict(lv=2.0), "boom": dict(lv=1.2),
       "sub": dict(lv=2.7, duck=0.85, sat=(3.0, 200, 1500, 0.0)), "bass": dict(lv=2.6, duck=0.6),
       "fiddle": dict(lv=6.0), "fiddle2": dict(lv=4.0), "gurdy": dict(lv=8.0, eq=[(2400, 1.5, 1.0)]),
       "flute": dict(lv=2.8), "drone": dict(lv=1.6, duck=0.55, hp=55)}


def build():
    S = Song("LEPROSY V2 2 -- DARK FOLK CLUB", BPM, SWING, [16] * 8 + [4], tail=0.7, seed=2202)
    S.spec = SPEC
    S.section(0, "fiddles' 3-against-4 cycle, pumping growl bass, gurdy chant, club drums from the first kick")
    S.section(4, "after the tom fill and boom: second fiddle a fifth below, flute doubling the chant, riq")
    for b in range(8):
        ph = b % 4
        lift, last = b >= 4, b == 7
        # ------------------------------------------------ drums
        ks = [0, 4, 8] if last else [0, 4, 8, 12]
        v2.kick(S, b, ks, long=False)
        v2.clap(S, b, [4] if last else [4, 12], 0.95)
        v2.perc(S, b, "tick", E.tick, [(s, 1.0 if s % 2 == 0 else 0.55) for s in range(16)])
        for s in (2, 6, 10, 14):
            if not (last and s == 14):
                v2.perc(S, b, "shaker", E.shaker, [(s, 1.2)])
                v2.perc(S, b, "shaker", E.shaker, [(s + 0.5, 0.7)])
        if lift:
            v2.perc(S, b, "riq", E.riq, [(s, 0.8) for s in (2, 6, 10, 14)])
        if b == 3:
            for s, p in ((13, 140), (14, 115), (15, 92)):
                v2.perc(S, b, "tom", E.tom, [(s, 0.9)], pitch=p)
        if last:
            v2.perc(S, b, "tabor", E.tabor, [(12 + i * 0.5, 0.35 + 0.08 * i) for i in range(8)])
        # ------------------------------------------------ bass: pumping growl + plucked pops
        pts = GROWL[ph]
        v2.growl(S, b, pts, 16, vel=1.0)
        v2.bass(S, b, [(3, 1, 12, 0.75, 1), (11, 1, 12, 0.75, 1)], pts[0][1])
        # ------------------------------------------------ fiddles: every third 16th, 4-pitch cycle
        g0 = (b % 2) * 16
        hits = [(g - g0, CYCLE[(g // 3) % 4]) for g in range(0, 32, 3) if g0 <= g < g0 + 16]
        fn = [(s, 1, m, 1.0 if (s + g0) % 6 == 0 else 0.8) for s, m in hits]
        if last:
            fn = [x for x in fn if x[0] < 12]
        v2.lead(S, b, fn, "fiddle", vel=1.0, art="spic", legato=0.8)
        if lift:
            v2.lead(S, b, [(s, l, m - 5, v) for s, l, m, v in fn], "fiddle", trk="fiddle2", vel=0.85, art="spic",
                    legato=0.8, det=-4, delay=0.009, log=False)
        # ------------------------------------------------ chant lead
        ld = mel(LEAD[ph])
        v2.lead(S, b, ld, "gurdy", vel=1.0, legato=0.9)
        if lift:
            v2.lead(S, b, [(s, l, m + 12, v) for s, l, m, v in ld], "flute", vel=0.75, legato=0.9, log=False)
        S.cue(S.t(b), f"bar {b + 1} ({CHORD[ph]})", 2 if b in (0, 4) else 1)
    S.add("drone", E.drone(S.t(8) - 0.02, [50, 57], [1.0, 0.7],
                           [(S.t(b, s), 1.0 if s % 8 == 6 else 0.6) for b in range(8) for s in (2, 6, 10, 14)],
                           fade=0.02), 0.0)
    S.add("boom", E.boom(1.0), S.t(4))
    S.cue(S.t(3, 13), "tom fill", 2)
    S.cue(S.t(4), "boom: the second fiddle and the flute join", 3)
    S.cue(S.t(7, 12), "kick drops out, tabor roll", 3)
    # ------------------------------------------------ final hit
    v2.kick(S, 8, [0], 1.05, long=True)
    v2.clap(S, 8, [0], 0.9)
    S.add("boom", E.boom(0.9), S.t(8))
    v2.bass(S, 8, [(0, 4, 0, 1.0, 1)], 38, gate=1.0)
    v2.lead(S, 8, mel("0:4:D5"), "fiddle", vel=1.0, art="legato")
    v2.lead(S, 8, mel("0:4:A4"), "fiddle", trk="fiddle2", vel=0.8, art="legato", log=False)
    v2.lead(S, 8, mel("0:4:D4"), "gurdy", vel=1.0)
    S.cue(S.t(8), "FINAL HIT (bar 9): D minor", 3)
    return S
