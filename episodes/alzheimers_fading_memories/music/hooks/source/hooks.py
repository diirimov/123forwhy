"""ALZHEIMER'S - THE FADING MEMORIES: three hook previews (scores).

Each hook is 7 bars plus a final downbeat hit on bar 8 (12.9-14.1 s with the ring-out), with the melody
sounding from sample 0. Notes are written as tokens "NOTE:step:len" on a 16-step grid per bar
(len in 16ths; vel optional as NOTE:step:len:vel).

  HOOK 1  "Paper Carousel"      130 BPM  A minor (aeolian, E7 cadence)     music box + upright piano
          identity: a skipping 2-1-2-2-1 figure (start, leap a 4th up, step, step, back, land),
          sequenced three times (rise, mirror, rise higher), straight 8th "oom-pah-pah" octave bass.
  HOOK 2  "The Spiral"          136 BPM  A minor + Phrygian Bb, E7(b9)     plucked dulcimer/pizz riff + strings
          identity: a continuous 16th riff grouped 3+3+3+3+2+2 (it never sits on the bar the same way),
          a long bowed line with an expressive leap, a rolling off-kick 16th bass ("da-DUM" pairs).
  HOOK 3  "Yesterday's Ballroom" 128 BPM A minor with Dorian F#, Bb7 tritone sub   musette accordion + chamber strings
          identity: a dotted "turn" (note, semitone below, note) opening each bar, a chromatic
          bass A-F#-F-E, swung 16ths, walking-approach bass notes and a 16th accordion flourish.
"""
import re

PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
      "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def m(name):
    mm = re.fullmatch(r"([A-G](?:#|b)?)(-?\d)", name)
    return 12 * (int(mm.group(2)) + 1) + PC[mm.group(1)]


def toks(bar, s, vel=0.8):
    """'E5:0:2 A5:2:1' -> list of (bar, step, midi, len, vel)"""
    out = []
    for tk in s.split():
        p = tk.split(":")
        v = float(p[3]) if len(p) > 3 else vel
        out.append((bar, float(p[1]), m(p[0]), float(p[2]), v))
    return out


# =============================================================================================
# HOOK 1 - PAPER CAROUSEL (130 BPM)
# =============================================================================================
H1 = dict(name="ALZHEIMERS_HOOK_01", title="Paper Carousel", bpm=130.0, bars=8, swing=0.5,
          key="A minor", tail=1.35)
H1["chords"] = ["Am", "F", "C", "E7", "Am", "F", "Dm6|E7", "Am"]
H1_MEL = {
    0: "E5:0:2 A5:2:1 B5:3:2 C6:5:2 B5:7:1 A5:8:4 E6:12:2 D6:14:2",
    1: "C6:0:2 A5:2:1 G5:3:2 F5:5:2 G5:7:1 A5:8:4 C6:12:2 B5:14:2",
    2: "C6:0:2 E6:2:1 F6:3:2 G6:5:2 F6:7:1 E6:8:4 C6:12:2 D6:14:2",
    3: "E6:0:3 D6:3:2 B5:5:2 G#5:7:3 E5:10:2",
    4: "E5:0:2 A5:2:1 B5:3:2 C6:5:2 B5:7:1 A5:8:4 E6:12:2 D6:14:2",
    5: "C6:0:2 A5:2:1 G5:3:2 F5:5:2 G5:7:1 A5:8:4 C6:12:2 B5:14:2",
    6: "F5:0:2 A5:2:1 B5:3:2 D6:5:2 C6:7:1 B5:8:2 A5:10:2 G#5:12:2 B5:14:2",
    7: "A5:0:8",
}
# the piano answers in the gap of bar 4 and doubles the tune an octave down in the second phrase
H1_PIANO_ANSWER = {3: "G#4:12:1 B4:13:1 D5:14:1 E5:15:1"}
# offbeat "pah" chords (vintage upright), voicings around middle C
H1_VOICE = {"Am": ["A3", "C4", "E4"], "F": ["A3", "C4", "F4"], "C": ["G3", "C4", "E4"],
            "E7": ["G#3", "D4", "E4"], "Dm6": ["A3", "B3", "D4", "F4"]}
H1_ROOT = {"Am": "A1", "F": "F1", "C": "C2", "E7": "E1", "Dm6": "D2"}
H1_STR = {4: ["A3", "E4", "C5"], 5: ["A3", "F4", "C5"], 6: ["A3", "F4", "D5"], 7: ["A3", "E4", "C5"]}


def hook1():
    ev = dict(box=[], piano=[], pchord=[], bass=[], strings=[], kick=[], clap=[], hat=[], ohat=[],
              shaker=[], tamb=[], snare=[], cym=[], tom=[])
    for b, s in H1_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.85):
            acc = 1.0 if st in (0, 8) else (0.9 if st in (3, 5, 12) else 0.78)
            ev["box"].append((bar, st, mi, ln, v * acc))
            if bar >= 4:                                    # piano doubles an octave down (phrase 2)
                ev["piano"].append((bar, st, mi - 12, ln, 0.55 * acc))
    for b, s in H1_PIANO_ANSWER.items():
        ev["piano"] += toks(b, s, 0.6)
    ev["box"].append((7, 6, m("A6"), 4, 0.42))              # the last, lonely sparkle
    ev["box"].append((7, 10, m("E6"), 4, 0.28))
    for b in range(8):
        chs = H1["chords"][b].split("|")
        for half, ch in enumerate(chs):
            span = 16 // len(chs)
            s0 = half * span
            root = m(H1_ROOT[ch])
            if b == 7:                                       # final hit: one long A, bass + chord
                ev["bass"].append((b, 0, root, 6, 1.0))
                for nn in H1_VOICE[ch]:
                    ev["pchord"].append((b, 0, m(nn), 8, 0.7))
                break
            # bouncy octave bass: root . OCT root . . OCT . | root . OCT root . . 5th/approach .
            pat = [(0, 0, 1.5, 1.0), (2, 12, 1.0, 0.8), (3, 0, 0.7, 0.55), (6, 12, 1.0, 0.85),
                   (8, 0, 1.5, 1.0), (10, 12, 1.0, 0.8), (11, 0, 0.7, 0.55), (14, 7, 1.2, 0.8)]
            for (st, iv, ln, v) in pat:
                if s0 <= st < s0 + span:
                    ev["bass"].append((b, st, root + iv, ln, v))
            for st in (2, 6, 10, 14):                        # offbeat "pah" chords
                if s0 <= st < s0 + span:
                    for nn in H1_VOICE[ch]:
                        ev["pchord"].append((b, st, m(nn), 1.1, 0.42 if b < 2 else 0.5))
    for b, v in H1_STR.items():
        for k, nn in enumerate(v):
            ln = 16 if b < 7 else 10
            if b == 6 and k < 2:
                ln = 8                                     # A3/F4 hand over to G#3/E4 on the E7 half
            ev["strings"].append(dict(bar=b, step=0, midi=m(nn), len=ln, vel=0.55))
    ev["strings"].append(dict(bar=6, step=8, midi=m("E4"), len=8, vel=0.52, glide=m("F4")))
    ev["strings"].append(dict(bar=6, step=8, midi=m("G#3"), len=8, vel=0.5, glide=m("A3")))
    # drums
    for b in range(8):
        if b == 7:
            ev["kick"].append((b, 0, 1.0)); ev["cym"].append((b, 0, 0.7)); ev["clap"].append((b, 0, 0.6))
            break
        for st in (0, 4, 8, 12):
            ev["kick"].append((b, st, 1.0))
        if b >= 2:
            ev["clap"] += [(b, 4, 0.9), (b, 12, 0.95)]
        for st in (2, 6, 10, 14):
            ev["hat" if b < 4 else "ohat"].append((b, st, 0.55 if b < 2 else 0.7))
        if b >= 1:
            for st in range(16):
                ev["shaker"].append((b, st, 0.7 if st % 4 == 2 else 0.35))
        if b >= 4:
            for st in (4, 12):
                ev["tamb"].append((b, st, 0.7))
            for st in (3, 7, 11, 15):
                ev["tamb"].append((b, st, 0.3))
        if b == 3:                                            # fill into phrase 2
            for st, v in ((12, 0.45), (13, 0.55), (14, 0.7), (15, 0.85)):
                ev["snare"].append((b, st, v))
        if b == 4:
            ev["cym"].append((b, 0, 0.55))
    return ev


# =============================================================================================
# HOOK 2 - THE SPIRAL (136 BPM)
# =============================================================================================
H2 = dict(name="ALZHEIMERS_HOOK_02", title="The Spiral", bpm=136.0, bars=8, swing=0.5,
          key="A minor (Phrygian Bb, E7b9)", tail=1.3)
H2["chords"] = ["Am", "Am", "F", "E7b9", "Am", "Am", "Dm|E7b9", "Am"]
# riff cells: four 3-note groups then two 2-note groups (3+3+3+3+2+2 = 16)
H2_RIFF = {
    0: (["A4", "E5", "C5"], ["Bb4", "F5"], ["A4", "E5"]),
    1: (["A4", "E5", "C5"], ["G4", "E5"], ["G#4", "E5"]),
    2: (["A4", "F5", "C5"], ["Bb4", "F5"], ["A4", "F5"]),
    3: (["G#4", "E5", "B4"], ["F4", "D5"], ["G#4", "E5"]),
    4: (["A4", "E5", "C5"], ["Bb4", "F5"], ["A4", "E5"]),
    5: (["A4", "E5", "C5"], ["G4", "E5"], ["G#4", "E5"]),
    6: (["A4", "F5", "D5"], ["G#4", "E5"], ["B4", "E5"], ["G#4", "E5", "B4"]),  # bar 7: Dm | E7b9
}
H2_LEAD = {
    0: "E5:0:6 A5:6:2 G5:8:2 E5:10:2 C5:12:4",
    1: "D5:0:3 E5:3:3 C5:6:2 A4:8:8",
    2: "F5:0:6 C6:6:2 Bb5:8:2 A5:10:2 F5:12:4",
    3: "E5:0:3 F5:3:3 D5:6:2 G#4:8:4 B4:12:4",
    4: "E5:0:6 A5:6:2 G5:8:2 E5:10:2 C5:12:4",
    5: "D5:0:3 E5:3:3 C5:6:2 A4:8:6 C5:14:2",
    6: "F5:0:3 E5:3:3 D5:6:2 F5:8:2 E5:10:2 G#4:12:4",
    7: "A4:0:10",
}
H2_ROOT = {"Am": "A1", "F": "F1", "E7b9": "E1", "Dm": "D2"}
H2_PAD = {"Am": ["A2", "E3"], "F": ["F2", "C3"], "E7b9": ["E2", "B2"], "Dm": ["D2", "A2"]}


def hook2():
    ev = dict(riff=[], pizz=[], lead=[], cello=[], bass=[], pad=[], kick=[], clap=[], snare=[],
              hat=[], shaker=[], tom=[], rim=[], cym=[])
    for b, cells in H2_RIFF.items():
        g3, g2a, g2b = cells[:3]
        g3b = cells[3] if len(cells) > 3 else g3          # optional different 4th group (chord change)
        groups = [g3, g3, g3, g3b, g2a, g2b]
        st = 0
        for gi, g in enumerate(groups):
            for k, nn in enumerate(g):
                acc = k == 0
                v = 0.95 if acc else 0.5 + 0.06 * k
                if b < 2:
                    v *= 0.92
                ev["riff"].append((b, st, m(nn), 1.6 if acc else 1.1, v))
                if acc and b >= 2:
                    ev["pizz"].append((b, st, m(nn) - 12, 1, 0.75))
                    ev["rim"].append((b, st, 0.55 if gi < 4 else 0.7))
                st += 1
    for b, s in H2_LEAD.items():
        for (bar, st, mi, ln, v) in toks(b, s, 0.78 if b >= 2 else 0.66):
            art = "accent" if st in (0, 6) else "legato"
            ev["lead"].append(dict(bar=bar, step=st, midi=mi, len=ln, vel=v, art=art))
            if bar >= 2:
                ev["cello"].append(dict(bar=bar, step=st, midi=mi - 12, len=ln, vel=v * 0.7, art=art))
    # glides into the leaps (expressive bowing)
    for e in ev["lead"] + ev["cello"]:
        if e["step"] == 6 and e["len"] == 2 and e["bar"] in (0, 2, 4):
            e["glide"] = e["midi"] - 5
            e["art"] = "legato"
    for b in range(8):
        chs = H2["chords"][b].split("|")
        span = 16 // len(chs)
        for half, ch in enumerate(chs):
            s0 = half * span
            root = m(H2_ROOT[ch])
            if b == 7:
                ev["bass"].append((b, 0, root, 8, 1.0))
                break
            # rolling off-kick pairs: . . da DUM . . da DUM ...
            for st, iv, v in ((2, 0, 0.6), (3, 0, 0.95), (6, 0, 0.6), (7, 12, 0.85), (10, 0, 0.6), (11, 0, 0.95),
                              (14, 0, 0.6), (15, 12, 0.85)):
                if s0 <= st < s0 + span:
                    r = root
                    if b in (1, 5) and st >= 14:
                        r = m("Bb1")                   # Phrygian lean into the next bar
                    ev["bass"].append((b, st, r + iv, 0.9, v))
            for nn in H2_PAD[ch]:
                ev["pad"].append(dict(bar=b, step=s0, midi=m(nn), len=span, vel=0.42, art="tremolo"))
    for b in range(8):
        if b == 7:
            ev["kick"].append((b, 0, 1.0)); ev["clap"].append((b, 0, 0.7)); ev["cym"].append((b, 0, 0.65))
            break
        for st in (0, 4, 8, 12):
            ev["kick"].append((b, st, 1.0))
        if b >= 1:
            ev["clap"] += [(b, 4, 0.9), (b, 12, 0.95)]
        if b >= 2:
            ev["snare"] += [(b, 4, 0.35), (b, 12, 0.4)]
        # 16th hats, accented on the riff's group starts (the cross-rhythm in the cymbals)
        accents = {0, 3, 6, 9, 12, 14}
        for st in range(16):
            v = 0.62 if st in accents else 0.28
            if b < 1 and st % 2 == 0:
                continue
            ev["hat"].append((b, st, v))
        if b >= 2:
            for st in (2, 6, 10, 14):
                ev["shaker"].append((b, st, 0.6))
        if b == 3:                                        # 3-3-2 tom fill into phrase 2
            for st, f, v in ((10, 0, 0.6), (13, 1, 0.75), (15, 2, 0.9)):
                ev["tom"].append((b, st, f, v))
        if b == 4:
            ev["cym"].append((b, 0, 0.5))
        if b in (5, 6):
            ev["tom"] += [(b, 3, 2, 0.35), (b, 9, 1, 0.35)]
    return ev


# =============================================================================================
# HOOK 3 - YESTERDAY'S BALLROOM (128 BPM)
# =============================================================================================
H3 = dict(name="ALZHEIMERS_HOOK_03", title="Yesterday's Ballroom", bpm=128.0, bars=8, swing=0.57,
          key="A minor (Dorian F#, Bb7 tritone sub)", tail=1.4)
H3["chords"] = ["Am", "D/F#", "Fmaj7", "E7", "Am", "D/F#", "Bb7|E7", "Am"]
H3_MEL = {
    0: "E5:0:3 D#5:3:1 E5:4:2 C5:6:2 A4:8:2 C5:10:2 E5:12:2 A5:14:2",
    1: "F#5:0:3 E#5:3:1 F#5:4:2 D5:6:2 A4:8:2 D5:10:2 F#5:12:2 A5:14:2",
    2: "A5:0:3 G#5:3:1 A5:4:2 F5:6:2 C5:8:2 F5:10:2 A5:12:2 C6:14:2",
    3: "B5:0:4 A5:4:1 G#5:5:1 F5:6:2 E5:8:4 D5:12:1 C5:13:1 B4:14:1 G#4:15:1",
    4: "E5:0:3 D#5:3:1 E5:4:2 C5:6:2 A4:8:2 C5:10:2 E5:12:2 A5:14:2",
    5: "F#5:0:3 E#5:3:1 F#5:4:2 D5:6:2 A4:8:2 D5:10:2 F#5:12:2 A5:14:2",
    6: "Ab5:0:3 G5:3:1 Ab5:4:2 F5:6:2 G#5:8:2 B5:10:2 D6:12:2 C6:14:1 B5:15:1",
    7: "A5:0:10",
}
H3_ROOT = {"Am": "A1", "D/F#": "F#1", "Fmaj7": "F1", "E7": "E1", "Bb7": "Bb1"}
H3_FIFTH = {"Am": 7, "D/F#": 3, "Fmaj7": 7, "E7": 7, "Bb7": 7}   # D/F#: the "fifth" is A (a minor 3rd up)
H3_UP = {"Am": 7, "D/F#": 8, "Fmaj7": 7, "E7": 7, "Bb7": 7}      # D/F#: D above the F#
H3_STR = {"Am": ["E4", "A4", "C5"], "D/F#": ["D4", "A4", "C5"], "Fmaj7": ["E4", "A4", "C5"],
          "E7": ["D4", "G#4", "B4"], "Bb7": ["D4", "Ab4", "C5"]}
H3_PAH = {"Am": ["C4", "E4", "A4"], "D/F#": ["C4", "D4", "F#4"], "Fmaj7": ["C4", "E4", "A4"],
          "E7": ["B3", "D4", "G#4"], "Bb7": ["Ab3", "D4", "F4"]}


def _fix_e_sharp(s):
    return s.replace("E#", "F")


def hook3():
    ev = dict(acc=[], acc_lh=[], strings=[], cello=[], pizz=[], bass=[], kick=[], clap=[], snare=[],
              hat=[], shaker=[], cast=[], cym=[])
    for b, s in H3_MEL.items():
        for (bar, st, mi, ln, v) in toks(b, _fix_e_sharp(s), 0.82):
            acc = 1.0 if st in (0, 4, 8) else 0.85
            ev["acc"].append(dict(bar=bar, step=st, midi=mi, len=ln * 0.92, vel=v * acc, legato=ln <= 1))
    chords = H3["chords"]
    for b in range(8):
        chs = chords[b].split("|")
        span = 16 // len(chs)
        nxt = chords[b + 1].split("|")[0] if b < 7 else "Am"
        for half, ch in enumerate(chs):
            s0 = half * span
            root = m(H3_ROOT[ch])
            if b == 7:
                ev["bass"].append((b, 0, root, 8, 1.0))
                for nn in H3_STR[ch]:
                    ev["strings"].append(dict(bar=b, step=0, midi=m(nn), len=10, vel=0.6, art="accent"))
                break
            nroot = m(H3_ROOT[chs[half + 1]]) if half + 1 < len(chs) else m(H3_ROOT[nxt])
            appr = nroot + 1 if nroot < root + 7 else nroot - 1
            if appr == root:
                appr = nroot - 1 if nroot + 1 == root else nroot + 1
            if span == 16:
                # walking ballroom bass: ROOT . . . . . 5th . root' . . . 3rd/oct . approach .
                pat = [(0, root, 2.6, 1.0), (6, root + H3_FIFTH[ch], 1.6, 0.8), (8, root + 12, 1.8, 0.9),
                       (12, root + H3_UP[ch], 1.6, 0.75), (14, appr, 1.6, 0.8)]
            else:
                pat = [(s0, root, 2.6, 1.0), (s0 + 4, root + 12, 1.6, 0.85),
                       (s0 + 6, appr, 1.6, 0.8)]
            for (st, mi, ln, v) in pat:
                ev["bass"].append((b, st, mi, ln, v))
            # strings: long warm chord per chord (from bar 2), cello an octave under the bass line
            if b >= 2:
                for nn in H3_STR[ch]:
                    ev["strings"].append(dict(bar=b, step=s0, midi=m(nn), len=span, vel=0.5, art="legato"))
            # foxtrot "pah": accordion left hand on beats 2 and 4 with a swung 16th pickup
            for st, v in ((4, 0.55), (12, 0.6), (11, 0.32)):
                if s0 <= st < s0 + span:
                    for nn in H3_PAH[ch]:
                        ev["acc_lh"].append(dict(bar=b, step=st, midi=m(nn), len=1.4 if v > 0.4 else 0.8, vel=v))
            if b >= 4:
                for st in (2, 10):
                    if s0 <= st < s0 + span:
                        ev["pizz"].append((b, st, m(H3_STR[ch][2]) , 1, 0.5))
    for b in range(8):
        if b == 7:
            ev["kick"].append((b, 0, 1.0)); ev["clap"].append((b, 0, 0.7)); ev["cym"].append((b, 0, 0.6))
            ev["cast"] += [(b, 0, 0.6)]
            break
        for st in (0, 4, 8, 12):
            ev["kick"].append((b, st, 1.0))
        ev["clap"] += [(b, 4, 0.85), (b, 12, 0.9)]
        for st in (3, 7, 10, 15):                         # swung ghost snares (brush-like)
            ev["snare"].append((b, st, 0.16 if st != 15 else 0.24))
        for st in range(16):
            if b < 1 and st % 2:
                continue
            ev["shaker"].append((b, st, 0.55 if st % 2 == 0 else 0.3))
        for st in (2, 6, 10, 14):
            ev["hat"].append((b, st, 0.6))
        if b >= 2:                                          # castanet rolls on the turns of the melody
            ev["cast"] += [(b, 3, 0.45), (b, 4, 0.6)]
        if b == 3:
            for st in (12, 13, 14, 15):
                ev["cast"].append((b, st, 0.35 + 0.08 * (st - 12)))
            ev["snare"] += [(b, 14, 0.5), (b, 15, 0.65)]
        if b == 4:
            ev["cym"].append((b, 0, 0.5))
    return ev
