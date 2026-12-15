"""COTARD SYNDROME: three hook previews (scores).

Each hook is 6 bars of full groove plus a final downbeat hit on bar 7 with a short ring-out (11.4-11.8 s).
The melody, kick and bass sound from sample 0: no intro, no breakdown. Notes are tokens "NOTE:step:len[:vel]"
on a 16-step grid per bar (len in 16ths). Events are tuples (bar, step, midi, len, vel); bars are 0-based.

  A  "Dead Man's Swing"   134 BPM  C minor, Ab7 / G7(b9), blue b5 (Gb)      Dark Electro Swing
     identity: the KNOCK - three repeated G's in a swung Charleston rhythm (1, &, push on the & of 2 held
     over beat 3), a semitone twitch up to Ab, then a fall through the blue Gb. Real tenor-sax section
     stabs answer in the gap of every second bar ("ba-DAP", the DAP pushed onto the & of 4).
  B  "Hollow Heart"       138 BPM  F# minor, Neapolitan G, C#7(b9), maj7 E#  Hypnotic Gothic Dance
     identity: every melodic gesture is a heartbeat - a 16th "lub" snapping onto a dotted-8th "DUB"
     (Scotch snap) - three heartbeats and one long haunting note per bar. The kick has a soft "lub"
     pre-kick before beats 1 and 3, so the groove itself beats like a heart. The heart stops for one beat
     before the final hit.
  C  "Wind-Up Doll"       136 BPM  B minor with the raised 4th E# (twitch)  Twisted Music Box
     identity: a 3-beat waltz cell on the music box ("FIVE-twitch-five, leap, fall") running over a 4/4
     dance beat, so its accents land on beats 1, 4, 3, 2 and only lock back onto the bar every 3 bars.
     Harmony and the waltz "pah-pah" plucks change every 3 beats too; the drums stay 4/4. The last cell
     winds down (the box sags 25 cents) and the final hit snaps back in tune.
"""
import re

PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "E#": 5, "F": 5, "F#": 6, "Gb": 6,
      "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11, "Cb": 11}


def m(name):
    mm = re.fullmatch(r"([A-G](?:#|b)?)(-?\d)", name)
    return 12 * (int(mm.group(2)) + 1) + PC[mm.group(1)]


def toks(bar, s, vel=0.8, step0=0.0):
    """'E5:0:2 A5:2:1' -> list of (bar, step, midi, len, vel)"""
    out = []
    for tk in s.split():
        p = tk.split(":")
        v = float(p[3]) if len(p) > 3 else vel
        out.append((bar, step0 + float(p[1]), m(p[0]), float(p[2]), v))
    return out


def chord_at(chords, bar, step):
    chs = chords[bar].split("|")
    return chs[min(int(step // (16 // len(chs))), len(chs) - 1)]


# =============================================================================================
# HOOK A - DEAD MAN'S SWING (134 BPM, swung 8ths)
# =============================================================================================
HA = dict(name="COTARD_HOOK_A", title="Dead Man's Swing", style="Dark Electro Swing", bpm=134.0,
          swing8=0.63, swing16=0.5, key="C minor (Ab7, G7b9, blue b5)", tail=1.05, hit_bar=6)
HA["chords"] = ["Cm", "Ab7", "Cm", "G7b9", "Cm", "Ab7|G7b9", "Cm"]
KNOCK = "G5:0:2 G5:2:2 G5:6:3.5 Ab5:10:2 G5:12:2 Eb5:14:2"
HA_MEL = {
    0: KNOCK,                                                      # the knock ... twitch, fall
    1: "Gb5:0:4 F5:4:2 Eb5:6:3",                                   # the blue b5 sinking; sax answers
    2: "G5:0:2 G5:2:2 G5:6:3.5 Ab5:10:2 Bb5:12:2 C6:14:2",         # same knock, climbs this time
    3: "D6:0:2 Eb6:2:2 D6:4:2 B5:6:3",                             # b9 peak, hangs on the leading tone
    4: KNOCK,
    5: "C6:0:2 Bb5:2:2 Ab5:4:2 Gb5:6:2 F5:8:2 Eb5:10:2 D5:12:2 B4:14:2",   # the staircase down
    6: "C5:0:7",
}
# tenor-sax section (rootless, dark), piano left hand
HA_SAX = {"Cm": ["G3", "C4", "Eb4", "G4"], "Ab7": ["Gb3", "C4", "Eb4", "Ab4"], "G7b9": ["F3", "B3", "D4", "Ab4"]}
HA_LH = {"Cm": ["G3", "C4", "Eb4"], "Ab7": ["Gb3", "C4", "Eb4"], "G7b9": ["F3", "Ab3", "B3", "D4"]}
HA_STABS = [(1, 10, "Ab7", 1.4, 0.72), (1, 14, "Cm", 2.6, 0.95), (3, 10, "G7b9", 1.4, 0.72),
            (3, 14, "Cm", 2.6, 0.95), (5, 0, "Ab7", 1.4, 0.7), (5, 8, "G7b9", 1.4, 0.75), (6, 0, "Cm", 5.0, 1.0)]
HA_BASS = {0: ["C2", "G1", "C2", "G1"], 1: ["Ab1", "Eb2", "Ab1", "G1"], 2: ["C2", "G1", "C2", "Ab1"],
           3: ["G1", "D2", "G1", "B1"], 4: ["C2", "G1", "C2", "G1"], 5: ["Ab1", "Eb2", "G1", "B1"]}


def hookA():
    ev = {k: [] for k in ("lead", "lead_lo", "lh", "sax", "bass", "kick", "clap", "snare", "hat", "ohat",
                          "cym", "shaker")}
    for b, s in HA_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.8):
            acc = 1.0 if st in (0, 6, 10) else (0.9 if st == 12 else 0.82)     # the Ab twitch is accented
            if bar == 5:
                acc = 0.84 + 0.02 * (st / 2)                       # the run grows into the hit
            if bar == 6:
                acc = 1.0
            ev["lead"].append((bar, st, mi, ln, v * acc))
            ev["lead_lo"].append((bar, st, mi - 12, ln, 0.62 * v * acc))   # right-hand octaves
    ev["lead"].append((6, 0, m("C6"), 6, 0.62))
    for bar in range(6):                                           # stride "pah" on 2 and 4
        for st in (4, 12):
            ch = chord_at(HA["chords"], bar, st)
            for nm in HA_LH[ch]:
                ev["lh"].append((bar, st, m(nm), 1.6, 0.5 if st == 4 else 0.56))
    for nm in ["C3", "G3", "C4", "Eb4"]:
        ev["lh"].append((6, 0, m(nm), 6, 0.75))
    for (bar, st, ch, ln, v) in HA_STABS:
        ev["sax"].append(dict(bar=bar, step=st, notes=[m(x) for x in HA_SAX[ch]], len=ln, vel=v))
    for bar, roots in HA_BASS.items():                             # bouncy: root on the beat, octave pop on the swung &
        for bt, r in enumerate(roots):
            ev["bass"].append((bar, bt * 4, m(r), 1.7, 1.0 if bt in (0, 2) else 0.92))
            ev["bass"].append((bar, bt * 4 + 2, m(r) + 12, 1.1, 0.68))
    ev["bass"].append((6, 0, m("C2"), 7, 1.0))
    for bar in range(6):
        for st in (0, 4, 8, 12):
            ev["kick"].append((bar, st, 1.0 if st == 0 else 0.93))
        for st in (4, 12):
            ev["clap"].append((bar, st, 0.9))
            ev["snare"].append((bar, st, 0.62))
        for st in range(0, 16, 2):
            ev["hat"].append((bar, st, 0.85 if st % 4 == 2 else 0.5))
    ev["kick"].append((6, 0, 1.0))
    for bar in (1, 3):
        ev["ohat"].append((bar, 14, 0.8))
        ev["snare"].append((bar, 14, 0.3))                         # ghost under the sax push
    for st, v in ((12, 0.45), (13, 0.55), (14, 0.7), (15, 0.85)):  # swung pickup fill into the hit
        ev["snare"].append((5, st, v))
    ev["cym"] += [(0, 0, 0.55), (4, 0, 0.8), (6, 0, 1.0)]
    return ev


# =============================================================================================
# HOOK B - HOLLOW HEART (138 BPM, straight 16ths)
# =============================================================================================
HB = dict(name="COTARD_HOOK_B", title="Hollow Heart", style="Hypnotic Gothic Dance", bpm=138.0,
          swing8=0.5, swing16=0.52, key="F# minor (Neapolitan G, C#7, maj7 E#)", tail=1.1, hit_bar=6)
HB["chords"] = ["F#m", "D", "Bm", "C#7", "F#m", "G|C#7", "F#m"]
BEAT1 = "A5:0:1 C#6:1:3 A5:4:1 C#6:5:3 G#5:8:1 B5:9:3 E#5:12:4"
HB_MEL = {
    0: BEAT1,                                                      # three heartbeats, the maj7 E# hangs
    1: "F#5:0:1 A5:1:3 F#5:4:1 A5:5:3 E5:8:1 G5:9:3 C#5:12:4",     # a third lower, Phrygian G
    2: "D6:0:1 F#6:1:3 D6:4:1 F#6:5:3 C#6:8:1 E6:9:3 B5:12:4",     # the answer climbs
    3: "E#5:0:1 G#5:1:3 B5:4:1 D6:5:3 C#6:8:4",                    # b9 over C#7; beat 4: the bass fills
    4: BEAT1,
    5: "B5:0:1 D6:1:3 B5:4:1 G5:5:3 E#5:8:1 G#5:9:3 C#6:12:4",     # Neapolitan G, C#7 ... the heart stops
    6: "F#5:0:8",
}
HB_ROOT = {0: ["F#1"] * 4, 1: ["D2"] * 4, 2: ["B1"] * 4, 3: ["C#2"] * 3, 4: ["F#1"] * 4, 5: ["G1", "G1", "C#2"]}
HB_PAD = {0: ["F#2", "C#3", "A3"], 1: ["D2", "A2", "F#3"], 2: ["B1", "F#2", "D3"], 3: ["C#2", "G#2", "E#3"],
          4: ["F#2", "C#3", "A3"], 5: ["G2", "D3", "B3"]}


def hookB():
    ev = {k: [] for k in ("lead", "pizz", "pad", "bass", "kick", "lub", "clap", "snare", "hat", "tamb",
                          "tom", "cym")}
    for b, s in HB_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.8):
            lub = ln == 1                                          # the short pickup of a heartbeat pair
            vel = 0.66 if lub else (0.98 if ln == 3 else 0.9)
            if bar == 6:
                vel = 1.0
            ev["lead"].append((bar, st, mi, ln, vel))
            if not lub:
                ev["pizz"].append((bar, st, mi - 12, ln, 0.75 if bar < 6 else 1.0))
            if bar >= 4 and bar < 6:                               # second phrase: harp octave below
                ev["lead"].append((bar, st, mi - 12, ln, vel * 0.55))
    ev["lead"] += [(6, 0, m("F#4"), 8, 0.7), (6, 0, m("C#5"), 8, 0.5), (6, 0, m("A4"), 8, 0.45)]
    for bar, ch in HB_PAD.items():
        for nm in ch:
            ev["pad"].append(dict(bar=bar, step=0, midi=m(nm), len=16 if bar != 5 else 12, vel=0.55))
    for nm in ("F#2", "C#3", "A3"):
        ev["pad"].append(dict(bar=6, step=0, midi=m(nm), len=10, vel=0.6))
    for bar, roots in HB_ROOT.items():                             # "boom-BAH-ba": offbeat 8th + octave pop
        for bt, r in enumerate(roots):
            ev["bass"].append((bar, bt * 4 + 2, m(r), 1.45, 1.0))
            ev["bass"].append((bar, bt * 4 + 3, m(r) + 12, 0.75, 0.72))
    for st, nm in ((12, "C#2"), (13, "B1"), (14, "G#1"), (15, "E#1")):   # the bass fills the silent beat
        ev["bass"].append((3, st, m(nm), 0.85, 0.95))
    ev["bass"].append((6, 0, m("F#1"), 8, 1.0))
    for bar in range(6):
        stop = bar == 5                                            # beat 4 of bar 6: the heart stops
        for st in (0, 4, 8, 12):
            if stop and st == 12:
                continue
            ev["kick"].append((bar, st, 1.0 if st in (0, 8) else 0.9))
        for st in (7, 15):
            ev["lub"].append((bar, st, 0.85 if (stop and st == 15) else 0.6))
        for st in (4, 12):
            if stop and st == 12:
                continue
            ev["clap"].append((bar, st, 0.92))
            ev["snare"].append((bar, st, 0.55))
        for st in range(16):
            if stop and st >= 12:
                continue
            ev["hat"].append((bar, st, (0.42, 0.22, 0.62, 0.28)[st % 4]))
        for st in (2, 6, 10, 14):
            if stop and st >= 12:
                continue
            ev["tamb"].append((bar, st, 0.72))
    ev["kick"].append((6, 0, 1.0))
    ev["tom"] += [(3, 12, 2, 0.8), (3, 13, 1, 0.75), (3, 14, 1, 0.85), (3, 15, 0, 0.95)]
    ev["cym"] += [(0, 0, 0.5), (4, 0, 0.8), (6, 0, 1.0)]
    return ev


# =============================================================================================
# HOOK C - WIND-UP DOLL (136 BPM, 3-beat waltz cells over 4/4)
# =============================================================================================
HC = dict(name="COTARD_HOOK_C", title="Wind-Up Doll", style="Twisted Music Box", bpm=136.0,
          swing8=0.5, swing16=0.5, key="B minor (raised 4th E#, F#7)", tail=1.1, hit_bar=6)
HC["cell_chords"] = ["Bm", "Bm", "G", "F#7", "Bm", "Bm", "Em", "F#7"]
HC["chords"] = ["Bm (3 beats) | Bm", "Bm | G", "G | F#7", "Bm (3) | Bm", "Bm | Em", "Em | F#7", "Bm"]
X1 = "F#5:0:3 E#5:3:1 F#5:4:2 B5:6:2 F#5:8:2 D5:10:2"
X2 = "F#5:0:3 E#5:3:1 F#5:4:2 C#6:6:2 B5:8:2 F#5:10:2"
HC_CELLS = [
    X1,
    X2,
    "G5:0:3 F#5:3:1 G5:4:2 B5:6:2 G5:8:2 E5:10:2",
    "F#5:0:2 A#5:2:2 C#6:4:2 E6:6:1 E6:7:1 D6:8:2 C#6:10:2",       # the wind-up (with a catch on E6)
    X1,
    X2,
    "G5:0:3 F#5:3:1 G5:4:2 E6:6:2 B5:8:2 G5:10:2",
    "E6:0:2 C#6:2:2 A#5:4:2 F#5:6:2 E5:8:1 E5:9:1 C#5:10:2",       # wind-down: the spring sags
]
HC_PAH = {"Bm": ["D4", "F#4", "B4"], "G": ["D4", "G4", "B4"], "F#7": ["C#4", "E4", "A#4"], "Em": ["E4", "G4", "B4"]}
HC_OOM = {"Bm": "B2", "G": "G2", "F#7": "F#2", "Em": "E2"}
HC_ROOT = {"Bm": "B1", "G": "G1", "F#7": "F#1", "Em": "E2"}


def cell_pos(k, st):
    a = 12 * k + st
    return int(a // 16), a % 16


def hookC():
    ev = {k: [] for k in ("box", "vibes", "glock", "pah", "oom", "bass", "kick", "clap", "snare", "hat",
                          "ohat", "click", "cym")}
    for k, s in enumerate(HC_CELLS):
        for (_, st, mi, ln, v) in toks(0, s, 0.8):
            bar, step = cell_pos(k, st)
            acc = 1.0 if st in (0, 6) else (0.8 if st in (3, 7, 9) else 0.84)   # downbeat + leap accented; twitch audible
            sag = -25.0 * (st + 1) / 12.0 if k == 7 else 0.0      # cents: the spring runs down
            ev["box"].append(dict(bar=bar, step=step, midi=mi + sag / 100.0, len=ln, vel=0.85 * acc))
            if k >= 4:
                ev["vibes"].append((bar, step, mi - 12, ln, 0.5 * acc))
        ch = HC["cell_chords"][k]
        b0, s0 = cell_pos(k, 0)
        ev["oom"].append((b0, s0, m(HC_OOM[ch]), 3, 0.95))
        ev["click"].append((b0, s0, 1.0 if k % 4 == 0 else 0.75))    # the accent drifts: beats 1, 4, 3, 2
        for st, v in ((4, 0.62), (8, 0.52)):
            b, s2 = cell_pos(k, st)
            for nm in HC_PAH[ch]:
                ev["pah"].append((b, s2, m(nm), 1.5, v))
    for nm, v in (("B5", 0.95), ("D6", 0.7), ("F#6", 0.75), ("B4", 0.6)):
        ev["box"].append(dict(bar=6, step=0, midi=m(nm), len=8, vel=v))
    ev["glock"] += [(6, 0, m("B5"), 8, 0.5), (6, 0, m("F#6"), 8, 0.35)]
    ev["oom"].append((6, 0, m("B2"), 6, 1.0))
    for nm in HC_PAH["Bm"]:
        ev["pah"].append((6, 0, m(nm), 6, 0.75))
    # bass: 4/4 offbeat 8ths on the root of the waltz chord sounding at that moment
    for bar in range(6):
        for st in (2, 6, 10, 14):
            k = (bar * 16 + st) // 12
            r = m(HC_ROOT[HC["cell_chords"][k]])
            ev["bass"].append((bar, st, r + 12, 1.5, 1.0))
            ev["bass"].append((bar, st + 1, r + 24, 0.6, 0.55))
    ev["bass"].append((6, 0, m("B1"), 7, 1.0))
    for bar in range(6):
        for st in (0, 4, 8, 12):
            ev["kick"].append((bar, st, 1.0 if st == 0 else 0.92))
        for st in (4, 12):
            ev["clap"].append((bar, st, 0.9))
            ev["snare"].append((bar, st, 0.45))
        for st in range(16):
            ev["hat"].append((bar, st, (0.38, 0.2, 0.3, 0.22)[st % 4]))
        for st in (2, 6, 10, 14):
            ev["ohat"].append((bar, st, 0.62))
    ev["kick"].append((6, 0, 1.0))
    ev["snare"] += [(1, 15, 0.55), (4, 11, 0.5)]                    # the skipped claps (the mechanism catches)
    for i, st in enumerate(range(8, 16)):                          # 16th build into the hit
        ev["snare"].append((5, st, 0.35 + 0.07 * i))
    ev["cym"] += [(0, 0, 0.55), (3, 0, 0.75), (6, 0, 1.0)]
    return ev
