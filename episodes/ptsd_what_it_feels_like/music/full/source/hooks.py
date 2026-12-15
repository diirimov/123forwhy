"""PTSD: WHAT IT FEELS LIKE - three hook prototypes (scores).

Notes are tokens "NOTE:step:len[:vel]" on a 16-step grid per bar (len in 16ths). Events are tuples
(bar, step, midi, len, vel); bars are 0-based. Melody, kick and bass-register sound from sample 0.

  A  "Broken Memories"   132 BPM  F minor over a sinking bass  F - Eb - D - Db - Bb - C
     identity: the SKIP - a skipping-rope cell (8th, 16th, held dotted 8th: "da da-DAA") twice per bar on the
     music box. The tune is an innocent minor-pentatonic rhyme that comes back three times; the third time it is
     remembered WRONG (Db where Eb was, then E natural). Under it the piano keeps one frozen F-minor triad while
     the bass sinks, so the same tune turns from tender (Fm, Ab/Eb) to uneasy (D half-dim, Db Lydian, C7b9).
  B  "Panic Attack"      138 BPM  C# minor, A, G#7(b9)
     identity: the SURGE - a three-16th rocket up the triad into a held, syncopated top note ("ta-ka-ta-DAA"),
     launched identically every bar (the hypnosis) while the top note climbs a step each time (C# - D# - E ...).
     Dan Tranh (steel-string zither) in octaves. The kick is the heart's DUB, a muted frame drum the "lub" before
     it; in the second half the heart beats on every beat. A breathy pipe chord inhales into the bar lines.
  C  "Two Realities"     136 BPM  G major <-> E minor, one melody
     identity: ONE song-like tune (a leap of a sixth, a wave, a pushed high note) played in two worlds without a
     single pitch changed: REALITY 1 (G - D/F# - Cmaj7 - D, grand piano + glockenspiel, two-step bass, hand
     claps) and REALITY 2 (Em - B7/D# - Am - B7, the same piano an octave deeper and out of tune, rolling 16th
     bass, spiccato strings, worn-tape ghosts of the bells). Switches: 2 bars, 2 bars, 1 bar, 1 bar, then every
     beat, then both at once on the hit.
"""
import re

PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "E#": 5, "F": 5, "F#": 6, "Gb": 6,
      "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11, "Cb": 11, "B#": 12}


def m(name):
    mm = re.fullmatch(r"([A-G](?:#|b)?)(-?\d)", name)
    return 12 * (int(mm.group(2)) + 1) + PC[mm.group(1)]


def toks(bar, s, vel=0.8, step0=0.0):
    out = []
    for tk in s.split():
        p = tk.split(":")
        v = float(p[3]) if len(p) > 3 else vel
        out.append((bar, step0 + float(p[1]), m(p[0]), float(p[2]), v))
    return out


# =============================================================================================
# HOOK A - BROKEN MEMORIES (132 BPM)
# =============================================================================================
HA = dict(name="PTSD_HOOK_A_BROKEN_MEMORIES", hook="A", title="Broken Memories", style="Dark emotional dance",
          bpm=132.0, swing8=0.5, swing16=0.53, key="F minor (sinking bass F-Eb-D-Db-Bb-C)", tail=1.35, hit_bar=6)
HA["chords"] = ["Fm", "Ab/Eb", "Dm7b5", "Dbmaj7(#11)", "Bbm9", "C7b9", "Fm"]
A_X = "C6:0:2 Eb6:2:1 C6:3:3 Ab5:6:2 C6:8:1 F6:9:3 Eb6:12:2 C6:14:2"          # the rhyme
HA_MEL = {
    0: A_X,
    1: "Bb5:0:2 C6:2:1 Eb6:3:3 C6:6:2 Bb5:8:1 Ab5:9:3",                      # settles; the piano answers
    2: A_X,
    3: "Bb5:0:2 C6:2:1 Eb6:3:3 F6:6:2 G6:8:1 Ab6:9:5",                       # the answer climbs (Lydian G)
    4: A_X,
    5: "Bb5:0:2 C6:2:1 Db6:3:3 C6:6:2 Bb5:8:1 G5:9:3 E5:12:2 G5:14:2",       # remembered wrong: Db, E natural
    6: "F5:0:8",
}
HA_ROOT = ["F2", "Eb2", "D2", "Db2", "Bb1", "C2"]
HA_COMP = [["Ab3", "C4", "F4"], ["Ab3", "C4", "Eb4"], ["Ab3", "C4", "F4"], ["Ab3", "C4", "F4"],
           ["Ab3", "Db4", "F4"], ["G3", "Bb3", "Db4", "E4"]]
HA_DYAD = [["Ab4", "C5"], ["Ab4", "C5"], ["Ab4", "C5"], ["Ab4", "C5"], ["Ab4", "Db5"], ["G4", "Db5"]]
HA_LINE = ["F3", "Eb3", "D3", "Db3", "Bb2", "C3"]
HA_ANS = {1: "Eb5:12:2:0.72 C5:14:2:0.6", 3: "C5:12:1:0.55 Eb5:13:1:0.62 F5:14:2:0.72"}


def hookA():
    ev = {k: [] for k in ("box", "pno_mel", "pno_ans", "comp", "pulse", "line", "bass", "kick", "clap", "snare",
                          "hat", "ohat", "shaker", "cym")}
    for b, s in HA_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.8):
            acc = 1.0 if st in (3, 9) else (0.9 if st in (0, 6) else 0.8)       # the held "DAA" of each skip leads
            if bar == 6:
                acc = 1.0
            ev["box"].append(dict(bar=bar, step=st, midi=mi, len=ln, vel=0.85 * acc))
            if bar in (4, 5):                                                  # third time: the old piano joins
                ev["pno_mel"].append((bar, st, mi - 12, ln, 0.5 * acc))
    for nm, v in (("F6", 0.9), ("C6", 0.6), ("Ab6", 0.55)):
        ev["box"].append(dict(bar=6, step=0, midi=m(nm), len=8, vel=v))
    for b, s in HA_ANS.items():
        ev["pno_ans"] += toks(b, s)
    for bar in range(6):
        for st, v in ((2, 0.5), (6, 0.4), (10, 0.5), (14, 0.44)):              # delicate offbeat triads
            for j, nm in enumerate(HA_COMP[bar]):
                ev["comp"].append((bar, st + 0.1 * j, m(nm), 1.6, v))
        for i, st in enumerate(range(0, 16, 2)):                               # string pulse: 8ths, swelling
            for nm in HA_DYAD[bar]:
                ev["pulse"].append(dict(bar=bar, step=st, midi=m(nm), len=1.5, art="detache",
                                        vel=0.34 + 0.05 * i + (0.1 if st % 4 == 2 else 0.0)))
        ev["line"].append(dict(bar=bar, step=0, midi=m(HA_LINE[bar]), len=15.5, vel=0.6, art="legato"))
        r = m(HA_ROOT[bar])
        for st, off, ln, v in ((2, 0, 1.6, 1.0), (6, 0, 1.0, 0.95), (7, 12, 0.8, 0.62), (10, 0, 1.6, 1.0),
                               (14, 0, 1.0, 0.95), (15, 12, 0.8, 0.6)):
            ev["bass"].append((bar, st, r + off, ln, v))
    for nm in ("F2", "C3", "F3", "Ab3", "C4"):
        ev["comp"].append((6, 0, m(nm), 8, 0.75))
    for nm in ("F3", "C4", "Ab4", "C5"):
        ev["pulse"].append(dict(bar=6, step=0, midi=m(nm), len=7, art="legato", vel=0.6))
    ev["bass"].append((6, 0, m("F1"), 7, 1.0))
    for bar in range(6):
        for st in (0, 4, 8, 12):
            ev["kick"].append((bar, st, 1.0 if st == 0 else 0.93))
        for st in (4, 12):
            ev["clap"].append((bar, st, 0.9))
            ev["snare"].append((bar, st, 0.5))
        for st in range(16):
            ev["shaker"].append((bar, st, (0.5, 0.25, 0.4, 0.3)[st % 4]))
        for st in (2, 6, 10, 14):
            ev["ohat"].append((bar, st, 0.6))
    ev["kick"].append((6, 0, 1.0))
    ev["snare"] += [(1, 15, 0.35), (3, 14, 0.4), (3, 15, 0.5)]
    for st, v in ((12, 0.3), (13, 0.38), (14, 0.48), (15, 0.6)):
        ev["snare"].append((5, st, v))
    ev["cym"] += [(0, 0, 0.45), (4, 0, 0.6), (6, 0, 0.9)]
    return ev


# =============================================================================================
# HOOK B - PANIC ATTACK (138 BPM)
# =============================================================================================
HB = dict(name="PTSD_HOOK_B_PANIC_ATTACK", hook="B", title="Panic Attack", style="Dark psychological dance groove",
          bpm=138.0, swing8=0.5, swing16=0.5, key="C# minor (A, G#7b9)", tail=1.0, hit_bar=8)
HB["chords"] = ["C#m", "C#m", "A", "G#7b9", "C#m", "C#m", "A", "G#7b9", "C#m"]
HB_MEL = {   # written at the Dan Tranh's own octave; the upper octave doubles it
    0: "C#4:0:1 E4:1:1 G#4:2:1 C#5:3:3 B4:6:2 G#4:8:3",
    1: "C#4:0:1 E4:1:1 G#4:2:1 D#5:3:3 C#5:6:2 G#4:8:3",
    2: "C#4:0:1 E4:1:1 A4:2:1 E5:3:3 D#5:6:2 C#5:8:2 B4:10:2 G#4:12:2 E4:14:2",
    3: "B#3:0:1 D#4:1:1 F#4:2:1 A4:3:3 G#4:6:2 F#4:8:2 D#4:10:2",
    4: "C#4:0:1 E4:1:1 G#4:2:1 C#5:3:3 B4:6:2 G#4:8:3",
    5: "C#4:0:1 E4:1:1 G#4:2:1 D#5:3:3 C#5:6:2 G#4:8:3",
    6: "C#4:0:1 E4:1:1 A4:2:1 E5:3:3 F#5:6:2 G#5:8:4 E5:12:2 C#5:14:2",
    7: "B#3:0:1 D#4:1:1 F#4:2:1 A4:3:3 G#4:6:2 B#4:8:4",
    8: "C#5:0:8",
}
HB_STAB = {"C#m": ["G#4", "C#5", "E5"], "A": ["A4", "C#5", "E5"], "G#7b9": ["F#4", "B#4", "D#5"]}
HB_CELLO = {"C#m": "C#3", "A": "A2", "G#7b9": "G#2"}
HB_ROOT = {"C#m": ("C#2", 10), "A": ("A1", 11), "G#7b9": ("G#1", 10)}        # root, the riff's 7th


def hookB():
    ev = {k: [] for k in ("lead", "stab", "bass", "kick", "lub", "dub", "clap", "snare", "ohat", "shaker",
                          "tamb", "rim", "breath", "cym")}
    for b, s in HB_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.8):
            vel = 1.0 if st == 3 else (0.62 + 0.08 * st if st < 3 else 0.84)   # the rocket crescendos into the top
            if bar == 8:
                vel = 1.0
            ev["lead"].append((bar, st, mi, ln, vel))
    ev["lead"] += [(8, 0, m("G#4"), 8, 0.7), (8, 0, m("C#4"), 8, 0.8)]
    for bar in range(8):
        ch = HB["chords"][bar]
        if bar in (0, 1, 4, 5):
            hits = [(12, 0.92), (14, 0.74)]                                    # the two-stab answer in the gap
        elif bar == 3:
            hits = [(12, 0.5), (13, 0.62), (14, 0.76), (15, 0.9)]              # four 16ths back into the riff
        else:
            hits = []
        if bar >= 4 and bar != 7:
            hits += [(6, 0.42), (10, 0.42)]
        if bar == 2:
            hits += [(6, 0.36), (10, 0.36)]
        for st, v in hits:
            ev["stab"].append(dict(bar=bar, step=st, notes=[m(x) for x in HB_STAB[ch]], cello=m(HB_CELLO[ch]),
                                   len=0.9, vel=v))
        rn, sev = HB_ROOT[ch]
        r = m(rn)
        riff = [(0, 0, 2.4, 1.0), (3, 0, 1.6, 0.9), (6, 0, 2.0, 0.95), (10, 12, 0.9, 0.7), (11, sev, 0.9, 0.62),
                (14, 7, 1.5, 0.8)]
        if bar == 7:
            riff = riff[:3]
        for st, off, ln, v in riff:
            ev["bass"].append((bar, st, r + off, ln, v))
        late = bar >= 4
        for st in (0, 4, 8, 12):
            ev["kick"].append((bar, st, 1.0 if st in (0, 8) else 0.92))
        for st in ((3, 7, 11, 15) if late else (7, 15)):                       # the heart races in the second half
            ev["lub"].append((bar, st, 0.8 if st in (7, 15) else 0.62))
        for st in (0, 8):
            ev["dub"].append((bar, st, 0.7))
        if bar == 7:
            ev["dub"].append((7, 12, 0.9))
        for st in (4, 12):
            if bar == 7 and st == 12:
                continue
            ev["clap"].append((bar, st, 0.9))
            ev["snare"].append((bar, st, 0.5))
        for st in range(16):
            if bar == 7 and st >= 10:
                continue
            ev["shaker"].append((bar, st, (0.5, 0.28, 0.42, 0.34)[st % 4]))
            if late:
                ev["tamb"].append((bar, st, (0.2, 0.16, 0.5, 0.22)[st % 4]))
        for st in (2, 6, 10, 14):
            if bar == 7 and st >= 10:
                continue
            ev["ohat"].append((bar, st, 0.62))
        for st in (6, 11):
            if not (bar == 7 and st == 11):
                ev["rim"].append((bar, st, 0.6 if st == 6 else 0.5))
    ev["kick"].append((8, 0, 1.0))
    ev["dub"].append((8, 0, 1.0))
    tones = {c: [m(x) for x in v] for c, v in HB_STAB.items()}
    for bar in (1, 3, 5, 6, 7):                                                # inhale into the bar line ...
        ev["breath"].append(dict(bar=bar, step=8, len=8, kind="in", vel=0.9 if bar == 7 else 0.7,
                                 notes=tones[HB["chords"][bar]]))
    for bar in (2, 4, 6, 7):                                                   # ... and out after it
        ev["breath"].append(dict(bar=bar, step=0.5, len=6, kind="out", vel=0.6, notes=tones[HB["chords"][bar]]))
    ev["stab"].append(dict(bar=8, step=0, notes=[m(x) for x in ("G#4", "C#5", "E5", "G#5")], cello=m("C#3"), len=5,
                           vel=1.0))
    ev["bass"].append((8, 0, m("C#1") + 12, 7, 1.0))
    ev["cym"] += [(0, 0, 0.4), (4, 0, 0.6), (8, 0, 0.9)]
    return ev


# =============================================================================================
# HOOK C - TWO REALITIES (136 BPM)
# =============================================================================================
HC = dict(name="PTSD_HOOK_C_TWO_REALITIES", hook="C", title="Two Realities", style="Emotional psychological dance",
          bpm=136.0, swing8=0.5, swing16=0.5, key="G major (reality 1) / E minor (reality 2)", tail=1.3, hit_bar=7)
HC["chords"] = ["R1: G | D/F#", "R1: Cmaj7", "R2: Em | B7/D#", "R2: Am | B7", "R1: Cmaj9 | D", "R2: Am9 | B7",
                "R1 D | R2 B7 | R1 D | R2 B7", "Em(add9) + G: both"]
C_A = "D5:0:2 B5:2:4 A5:6:2 G5:8:2 A5:10:2 B5:12:2 D6:14:1 E6:15:7 D6:22:2 B5:24:4"   # 2 bars
C_B = "G6:0:3 E6:3:3 D6:6:2 B5:8:2 D6:10:2 E6:12:4"
C_C = "F#6:0:2 D6:2:2 D#6:4:2 B5:6:2 A5:8:2 D6:10:2 B5:12:2 D#6:14:2"
HC_MEL = [(0, C_A), (2, C_A), (4, C_B), (5, C_B), (6, C_C)]
# reality windows as (bar, step) -> 1 | 2
HC_SWITCH = [(0, 0, 1), (2, 0, 2), (4, 0, 1), (5, 0, 2), (6, 0, 1), (6, 4, 2), (6, 8, 1), (6, 12, 2)]
# harmony per half bar: (bar, step) -> (bass root, chord tones)
HC_H1 = {(0, 0): ("G2", ["B3", "D4", "G4"]), (0, 8): ("F#2", ["A3", "D4", "F#4"]),
         (1, 0): ("C3", ["G3", "B3", "E4"]), (1, 8): ("C3", ["G3", "C4", "E4"]),
         (4, 0): ("C3", ["G3", "B3", "E4"]), (4, 8): ("D3", ["A3", "D4", "F#4"]),
         (6, 0): ("D3", ["A3", "D4", "F#4"]), (6, 8): ("D3", ["A3", "D4", "F#4"])}
HC_H2 = {(2, 0): ("E2", ["E3", "B3", "G4"]), (2, 8): ("D#2", ["D#3", "A3", "F#4"]),
         (3, 0): ("A1", ["A2", "E3", "C4"]), (3, 8): ("B1", ["B2", "A3", "D#4"]),
         (5, 0): ("A1", ["A2", "G3", "C4"]), (5, 8): ("B1", ["B2", "A3", "D#4"]),
         (6, 4): ("B1", ["B2", "A3", "D#4"]), (6, 12): ("B1", ["B2", "A3", "D#4"])}


def reality(bar, step):
    r = 1
    for b, s, k in HC_SWITCH:
        if (bar, step) >= (b, s):
            r = k
    return r


def switch_points():
    return [(b, s, k) for (b, s, k) in HC_SWITCH]


def hookC():
    ev = {k: [] for k in ("mel1", "bell1", "lh1", "bass1", "mel2", "ghost2", "str2", "bass2", "kick1", "kick2",
                          "clap1", "tamb1", "sleigh1", "clap2", "snare2", "hat2", "tom", "cym", "tri")}
    for b0, s in HC_MEL:
        for (_, st, mi, ln, v) in toks(0, s, 0.8):
            bar, step = b0 + int(st // 16), st % 16
            long_ = ln >= 3
            acc = 1.0 if long_ else 0.84
            if reality(bar, step) == 1:
                ev["mel1"].append((bar, step, mi, ln, 0.78 * acc))
                ev["bell1"].append((bar, step, mi + 12, ln, 0.62 if long_ else 0.45))
            else:
                ev["mel2"].append((bar, step, mi, ln, 0.95 * acc))
                ev["mel2"].append((bar, step, mi - 12, ln, 0.8 * acc))
                ev["ghost2"].append((bar, step + 3, mi + 12, ln, 0.6))         # the bell, late and worn
    # answers in the gap of the 2-bar phrase: a sparkle in reality 1, its augmented shadow in reality 2
    ev["bell1"] += toks(1, "G6:12:1:0.5 B6:13:1:0.55 D7:14:2:0.65")
    ev["ghost2"] += toks(3, "G5:12:1:0.7 B5:13:1:0.75 D#6:14:2:0.85")
    ev["bell1"] += toks(3, "D6:14:0.5:0.4 G6:14.5:0.5:0.45 B6:15:0.5:0.5 D7:15.5:0.5:0.55")   # gliss back to the party
    for (bar, s0), (root, tones) in HC_H1.items():
        r = m(root)
        span = 4 if bar == 6 else 8
        for st in range(s0, s0 + span, 4):                                     # two-step: root, fifth
            ev["bass1"].append((bar, st, r if (st // 4) % 2 == 0 else r + 7, 2.6, 0.95))
            for j, nm in enumerate(tones):                                     # the "pah" on the offbeat 8th
                ev["lh1"].append((bar, st + 2 + 0.08 * j, m(nm), 1.4, 0.5))
        for st in range(s0, s0 + span, 4):
            ev["kick1"].append((bar, st, 0.96))
            if (st // 4) % 2 == 1:
                ev["clap1"].append((bar, st, 1.0))
            ev["tamb1"].append((bar, st + 2, 0.6))
            ev["sleigh1"].append((bar, st, 0.4))
    for (bar, s0), (root, tones) in HC_H2.items():
        r = m(root)
        span = 4 if bar == 6 else 8
        for st in range(s0, s0 + span):                                        # rolling 16ths with an octave lift
            p = st % 4
            ev["bass2"].append((bar, st, r + (12 if p == 2 else 0), 0.9, (1.0, 0.7, 0.85, 0.75)[p]))
            ev["hat2"].append((bar, st, (0.3, 0.25, 0.6, 0.3)[p]))
        for st in range(s0, s0 + span, 2):                                     # spiccato 8ths, accents 3+3+2
            ev["str2"].append(dict(bar=bar, step=st, notes=[m(x) for x in tones],
                                   len=0.95, vel=0.92 if st % 16 in (0, 6, 12) else 0.55))
        for st in range(s0, s0 + span, 4):
            ev["kick2"].append((bar, st, 1.0))
            if (st // 4) % 2 == 1:
                ev["clap2"].append((bar, st, 0.9))
                ev["snare2"].append((bar, st, 0.7))
    ev["tom"] += [(1, 12, 2, 0.5), (1, 13, 2, 0.6), (1, 14, 1, 0.72), (1, 15, 0, 0.9),       # into reality 2
                  (4, 14, 1, 0.7), (4, 15, 0, 0.85), (6, 14, 1, 0.75), (6, 15, 0, 0.95)]
    ev["snare2"] += [(3, 14, 0.45), (3, 15, 0.6), (5, 14, 0.5), (5, 15, 0.65)]
    ev["tri"] += [(0, 0, 0.6), (4, 0, 0.7)]
    ev["cym"] += [(2, 0, 0.6), (5, 0, 0.5), (7, 0, 0.9)]
    # the hit: both realities at once
    ev["mel1"] += [(7, 0, m("E6"), 9, 0.9)]
    ev["bell1"] += [(7, 0, m(x), 9, v) for x, v in (("G6", 0.6), ("B6", 0.6), ("D7", 0.55), ("E7", 0.5))]
    ev["mel2"] += [(7, 0, m(x), 9, 0.95) for x in ("E2", "E3", "B3", "E4")]
    ev["str2"].append(dict(bar=7, step=0, notes=[m(x) for x in ("E3", "B3", "G4", "B4")], len=7, vel=1.0))
    ev["bass2"].append((7, 0, m("E2") - 12, 8, 1.0))
    ev["kick2"].append((7, 0, 1.0))
    return ev
