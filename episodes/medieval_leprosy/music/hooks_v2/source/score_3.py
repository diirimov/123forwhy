"""
V2 OPTION 3 -- CURSED FESTIVAL.  130 BPM, G major sinking into G minor, heavy swing (0.62).

A village oom-pah two-step -- the band of a fair -- with two things wrong with it:

1. The floor sinks. The bass walks the old lament line down by semitones under a cheerful tune:
       G  F#  F  E  Eb  D   (chords G  D/F#  F  C/E  Cm/Eb  D7)
   and the tune repeats one jolly cell over it ("DUM da-da DUM DUM"), so every repeat sounds a little more wrong.
2. A beat goes missing. Every fourth bar is a 3/4 bar: the band plays oom-pah-oom and the next downbeat arrives
   one beat early -- the dancers stumble, then the groove grabs them again. And in bars 2 and 6 the whole band
   stops for a beat; only one person in the crowd keeps clapping into the silence; then the band slams back.

  step     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  kick     X  .  .  .  .  .  .  .  X  .  .  .  .  .  .  .      "oom" on 1 and 3
  bass     G-----   .  .  .  .  f' F#----- .  .  .  .  .  f'    oom + a swung octave pickup into the next oom
  lute     .  .  .  .  P  .  .  .  .  .  .  .  P  .  .  .      "pah": short chord chops with the claps
  clap     .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .      + tabor
  riq      .  .  X  g  .  .  X  .  .  .  X  g  .  .  X  .      jingles on the off-beats, swung ghosts
  wood     .  .  .  .  .  .  .  h  .  .  .  .  .  .  .  l      clip-clop pickups with the bass

Tune (pipe; the hurdy-gurdy joins it in bars 5-8):
  G     D5 G5 G5 B5 G5        | D/F#  D5 F#5 F#5 A5 F#5
  F     C5 F5 F5 A5 F5        | C/E   -- band stops (one clap) --  G5 E5 slam
  Cm/Eb C5 Eb5 Eb5 G5 Eb5     | D7    D5 F#5 F#5 A5 C6
  G 3/4 B5 A5 G5 F#5 G5 (the missing beat)
Bar 8 (3/4) turns the last G toward minor (B A G F# Eb D) and the final hit is G MINOR.
"""
import v2
from v2 import Song, mel
import engine as E

BPM, SWING = 130.0, 0.62
BARS = [16, 16, 16, 12, 16, 16, 16, 12, 4]
HALF = {  # chord: (bass midi, lute chop voicing, tune cell pitches)
    "G": (43, [55, 59, 62, 67], "D5 G5 G5 B5 G5"),
    "D/F#": (42, [54, 57, 62, 66], "D5 F#5 F#5 A5 F#5"),
    "F": (41, [53, 57, 60, 65], "C5 F5 F5 A5 F5"),
    "C/E": (40, [52, 55, 60, 64], None),
    "Cm/Eb": (39, [51, 55, 60, 63], "C5 Eb5 Eb5 G5 Eb5"),
    "D7": (38, [54, 57, 60, 62], "D5 F#5 F#5 A5 C6"),
}
FORM = [("G", "D/F#"), ("F", "C/E"), ("Cm/Eb", "D7"), ("G3",)]
CELL = (0, 2, 3, 4, 6)
CELL_LEN = (2, 1, 1, 2, 2)
BAR4 = "0:2:B5 2:2:A5 4:2:G5 6:2:F#5 8:4:G5"
BAR8 = "0:2:B5 2:2:A5 4:2:G5 6:2:F#5 8:2:Eb5 10:2:D5"

SPEC = {"kick": (0, 0.0, 0), "clap": (0.05, 0.1, 0.18), "clap2": (-0.3, 0.14, 0.18), "tabor": (-0.1, 0.1, 0.08),
        "riq": (0.38, 0.08, 0.04), "wood": (0.4, 0.1, 0.05), "frame": (-0.2, 0.1, 0), "shaker": (-0.55, 0.06, 0),
        "bass": (0, 0, 0), "lute": (-0.3, 0.12, 0.05), "pipe": (0.0, 0.2, 0.12), "gurdy": (0.2, 0.18, 0.08),
        "drone": (0, 0.2, 0)}
MIX = {"_sc": 0.6,
       "kick": dict(lv=1.85), "clap": dict(lv=2.2), "clap2": dict(lv=1.4), "tabor": dict(lv=1.8),
       "riq": dict(lv=2.4), "wood": dict(lv=1.8), "frame": dict(lv=2.2, hp=55), "shaker": dict(lv=1.8),
       "bass": dict(lv=3.5, duck=0.35, eq=[(250, -2.0, 1.0)], sat=(4.0, 200, 1500, 0.0)),
       "lute": dict(lv=1.6, duck=0.1, eq=[(500, -2.0, 1.0), (2400, 1.5, 1.0)]),
       "pipe": dict(lv=4.6, eq=[(2600, 1.5, 1.0)]), "gurdy": dict(lv=4.0, eq=[(2400, 1.0, 1.0)]),
       "drone": dict(lv=1.4, duck=0.5, hp=55)}


def cell(pitches, h):
    return mel(" ".join(f"{h + s}:{l}:{p}" for s, l, p in zip(CELL, CELL_LEN, pitches.split())))


def build():
    S = Song("LEPROSY V2 3 -- CURSED FESTIVAL", BPM, SWING, BARS, tail=0.75, seed=2303)
    S.spec = SPEC
    S.section(0, "oom-pah two-step, the tune over a sinking lament bass, from the first kick")
    S.section(4, "repeat: the hurdy-gurdy joins the pipe, the crowd claps, the drone buzzes on the 'pah'")
    for b in range(8):
        ph = b % 4
        lift = b >= 4
        halves = FORM[ph]
        pause = ph == 1                                    # bars 2 and 6: band stops on beat 3
        short = ph == 3                                    # bars 4 and 8: 3/4
        L = BARS[b]
        # ------------------------------------------------ drums
        v2.kick(S, b, [0, 8])
        pahs = [4] if short else [4, 12]
        v2.clap(S, b, pahs, 0.95)
        if lift:
            for s in pahs:
                S.add("clap2", E.clap(0.7 * E.rng.uniform(0.9, 1.05)), S.t(b, s) + 0.009)
        rq = [(2, 1.0), (6, 0.85), (10, 1.0), (3, 0.3), (11, 0.3)] + ([] if short else [(14, 0.85)])
        if pause:
            rq = [x for x in rq if not 8 <= x[0] < 12]
        v2.perc(S, b, "riq", E.riq, rq)
        wd = [(7, 0.65, True)] + ([] if short else [(15, 0.6, False)])
        for s, v, hi in wd:
            v2.perc(S, b, "wood", E.woodblock, [(s, v)], hi=hi)
        if not short:
            v2.perc(S, b, "frame", E.frame, [(15, 0.45)], pitch=96, open_=True)
        v2.shaker(S, b, [s for s in range(L) if not (pause and 8 <= s < 12)], 0.7)
        if pause:
            v2.perc(S, b, "clap2", E.clap, [(10, 0.75)])       # one person keeps clapping into the silence
            S.cue(S.t(b, 8), f"bar {b + 1}: the band stops (one lone clap)", 3)
            S.cue(S.t(b, 12), f"bar {b + 1}: slam back", 3)
        # ------------------------------------------------ bass + lute pah + tune
        if short:
            root = 43
            bs = [(0, 3, 0, 1.0, 0), (7, 1, 12, 0.6, 1), (8, 3, -5, 0.95, 0)]
            v2.bass(S, b, bs, root, lag=0.011)
            v2.strum(S, b, 4, HALF["G"][1], trk="lute", vel=0.75, dur16=1.2, down=False)
            v2.lead(S, b, mel(BAR8 if b == 7 else BAR4), "pipe", vel=1.0, legato=0.88)
            if lift:
                v2.lead(S, b, mel(BAR8 if b == 7 else BAR4), "gurdy", vel=0.9, legato=0.88, det=-3, delay=0.006,
                        log=False)
            S.cue(S.t(b), f"bar {b + 1}: 3/4 bar -- the missing beat", 3)
        else:
            for hi, ch in enumerate(halves):
                h = 8 * hi
                root, vo, tune = HALF[ch]
                nxt = HALF[halves[1]][0] if hi == 0 else (HALF[FORM[(ph + 1) % 4][0]][0] if ph < 2 else 43)
                if pause and hi == 1:                          # the stop: slam on step 12
                    v2.kick(S, b, [12], 1.0)
                    v2.bass(S, b, [(12, 2, 0, 1.0, 0), (15, 1, nxt - root + 12, 0.6, 1)], root, lag=0.011)
                    v2.strum(S, b, 12, vo, trk="lute", vel=0.7, dur16=1.5, down=True)
                    v2.lead(S, b, mel("12:2:G5 14:2:E5"), "pipe", vel=1.0, legato=0.85)
                    if lift:
                        v2.lead(S, b, mel("12:2:G5 14:2:E5"), "gurdy", vel=0.9, legato=0.85, det=-3, delay=0.006,
                                log=False)
                    continue
                v2.bass(S, b, [(h, 3, 0, 1.0, 0), (h + 7, 1, nxt - root + 12, 0.6, 1)], root, lag=0.011)
                v2.strum(S, b, h + 4, vo, trk="lute", vel=0.75, dur16=1.2, down=False)
                c = cell(tune, h)
                v2.lead(S, b, c, "pipe", vel=1.0, legato=0.88)
                if lift:
                    v2.lead(S, b, c, "gurdy", vel=0.9, legato=0.88, det=-3, delay=0.006, log=False)
            S.cue(S.t(b), f"bar {b + 1} ({' | '.join(halves)})", 2 if b in (0, 4) else 1)
    # drone in the lift, buzzing on the pahs (not in the stop)
    t0 = S.t(4)
    buzz = [(S.t(b, s) - t0, 1.0) for b in range(4, 8) for s in ((4,) if BARS[b] == 12 else (4, 12))]
    S.add("drone", E.drone(S.t(8) - t0, [43, 50], [1.0, 0.6], buzz, fade=0.03), t0)
    # ------------------------------------------------ final hit: G MINOR
    v2.kick(S, 8, [0], 1.05, long=True)
    v2.clap(S, 8, [0], 0.9)
    v2.bass(S, 8, [(0, 4, 0, 0.85, 1)], 43, gate=1.0, lag=0.011)
    v2.strum(S, 8, 0, [50, 55, 58, 62, 67], trk="lute", vel=0.7, dur16=6)
    v2.lead(S, 8, mel("0:4:G5"), "pipe", vel=1.0)
    v2.lead(S, 8, mel("0:4:Bb4"), "gurdy", vel=0.9, log=False)
    v2.perc(S, 8, "riq", E.riq, [(0, 1.0)], long=True)
    S.cue(S.t(8), "FINAL HIT (bar 9): G minor -- the festival turned", 3)
    return S
