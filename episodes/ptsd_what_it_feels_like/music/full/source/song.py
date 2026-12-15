"""PTSD: WHAT IT FEELS LIKE - the full soundtrack (score), grown from the approved hook B "Panic Attack".

138 BPM, 4/4, 36 bars = 62.609 s. Bars are 0-based here (bar 0 = "bar 1" in the cue sheet).

  I    bars  0- 7   0.00-13.91  THE HOOK, exactly as approved (events of hooks.hookB, bars 0-7); a faint music box
                                doubles the top notes in bars 0-1 (the birthday). Bar 7 ends on the heart alone.
  II   bars  8-12  13.91-22.61  TENSION: the surge twice per bar, its top note climbing every half bar
                                (C#-D#-E-F#-F#-G#-A); spiccato 16ths; bar 12 = the dim7 rocket over two octaves.
  III  bars 13-20  22.61-36.52  THE DANCE: hook phrase with octave lead, music-box ghosts in the gaps, then the
                                lifted variation A - B - C#m (top notes E-F#-G#, the highest held note) under a
                                violin counter-line.
       bar  21     36.52-38.26  the hit; the box falls; only the heart is left.
  IV   bars 22-25  38.26-45.22  "DAD?": half-time heart, the zither only whispers the launch and the MUSIC BOX
                                answers with the tune (C#m - A - E - B: the harmony starts to turn major).
  V    bars 26-31  45.22-55.65  WARMTH RETURNS: the same surge in E major (E - B - C#m - A - E - B), groove
                                rebuilt layer by layer.
  VI   bars 32-35  55.65-62.61  RESOLUTION: E - A - B - E, the top note finally steps DOWN home; calm heart.
"""
from hooks import m, toks, hookB

BPM = 138.0
N_BARS = 36
SECTIONS = [("I_HOOK", 0, 8), ("II_TENSION", 8, 13), ("III_DANCE", 13, 21), ("HIT", 21, 22), ("IV_DAD", 22, 26),
            ("V_WARMTH", 26, 32), ("VI_RESOLUTION", 32, 36)]
CHORDS = (["C#m", "C#m", "A", "G#7b9"] * 2 + ["C#m", "C#m", "F#m", "G#7b9", "G#7b9"]
          + ["C#m", "C#m", "A", "G#7b9", "A", "B", "C#m", "G#7b9"] + ["C#m"]
          + ["C#m", "A", "E", "B"] + ["E", "B", "C#m", "A", "E", "B"] + ["E", "A", "B", "E"])
assert len(CHORDS) == N_BARS
# chord -> (violin stab voicing, cello, bass root, the riff's 7th/6th, warm pad voicing)
CH = {
    "C#m":   (["G#4", "C#5", "E5"], "C#3", "C#2", 10, ["C#3", "G#3", "E4"]),
    "A":     (["A4", "C#5", "E5"], "A2", "A1", 11, ["A2", "E3", "C#4"]),
    "G#7b9": (["F#4", "B#4", "D#5"], "G#2", "G#1", 10, ["G#2", "F#3", "B#3"]),
    "F#m":   (["A4", "C#5", "F#5"], "F#2", "F#1", 10, ["F#2", "C#3", "A3"]),
    "B":     (["F#4", "B4", "D#5"], "B2", "B1", 9, ["B2", "F#3", "D#4"]),
    "E":     (["G#4", "B4", "E5"], "E3", "E2", 9, ["E3", "B3", "G#4"]),
}
LEAD = {
    8: "C#4:0:1 E4:1:1 G#4:2:1 C#5:3:4 C#4:8:1 E4:9:1 G#4:10:1 D#5:11:4",
    9: "C#4:0:1 E4:1:1 G#4:2:1 E5:3:4 C#4:8:1 E4:9:1 G#4:10:1 F#5:11:4",
    10: "C#4:0:1 F#4:1:1 A4:2:1 F#5:3:4 C#4:8:1 F#4:9:1 A4:10:1 G#5:11:4",
    11: "B#3:0:1 D#4:1:1 F#4:2:1 A5:3:3 G#5:6:2 F#5:8:2 D#5:10:2 B#4:12:4",
    12: "B#3:0:1 D#4:1:1 F#4:2:1 A4:3:1 B#4:4:1 D#5:5:1 F#5:6:1 A5:7:5",
    13: "C#4:0:1 E4:1:1 G#4:2:1 C#5:3:3 B4:6:2 G#4:8:3",
    14: "C#4:0:1 E4:1:1 G#4:2:1 D#5:3:3 C#5:6:2 G#4:8:3",
    15: "C#4:0:1 E4:1:1 A4:2:1 E5:3:3 D#5:6:2 C#5:8:2 B4:10:2 G#4:12:2 E4:14:2",
    16: "B#3:0:1 D#4:1:1 F#4:2:1 A4:3:3 G#4:6:2 F#4:8:2 D#4:10:2",
    17: "C#4:0:1 E4:1:1 A4:2:1 E5:3:3 F#5:6:2 E5:8:3",
    18: "D#4:0:1 F#4:1:1 B4:2:1 F#5:3:3 G#5:6:2 F#5:8:3",
    19: "E4:0:1 G#4:1:1 C#5:2:1 G#5:3:5 E5:8:2 C#5:10:2 G#4:12:2 E4:14:2",
    20: "B#3:0:1 D#4:1:1 F#4:2:1 A4:3:3 G#4:6:2 B#4:8:4 D#5:12:4",
    21: "C#5:0:7",
    22: "C#4:0:1 E4:1:1 G#4:2:1 C#5:3:5",
    23: "C#4:0:1 E4:1:1 A4:2:1 E5:3:5",
    24: "B3:0:1 E4:1:1 G#4:2:1 B4:3:5",
    25: "B3:0:1 D#4:1:1 F#4:2:1 B4:3:5 D#5:12:4",
    26: "E4:0:1 G#4:1:1 B4:2:1 E5:3:3 D#5:6:2 B4:8:3",
    27: "D#4:0:1 F#4:1:1 B4:2:1 F#5:3:3 E5:6:2 B4:8:3",
    28: "C#4:0:1 E4:1:1 G#4:2:1 G#5:3:3 F#5:6:2 E5:8:2 D#5:10:2 B4:12:2 G#4:14:2",
    29: "C#4:0:1 E4:1:1 A4:2:1 A5:3:3 G#5:6:2 E5:8:4",
    30: "E4:0:1 G#4:1:1 B4:2:1 E5:3:3 D#5:6:2 B4:8:3",
    31: "D#4:0:1 F#4:1:1 B4:2:1 F#5:3:3 G#5:6:2 A5:8:2 B5:10:4",
    32: "E4:0:1 G#4:1:1 B4:2:1 G#5:3:3 F#5:6:2 E5:8:3",
    33: "E4:0:1 A4:1:1 C#5:2:1 A5:3:3 G#5:6:2 E5:8:3",
    34: "D#4:0:1 F#4:1:1 B4:2:1 F#5:3:3 G#5:6:2 F#5:8:4 D#5:12:4",
    35: "E4:0:1 G#4:1:1 B4:2:1 E5:3:9",
}
BOX = {   # the music box (the birthday): a whisper over the hook, ghosts in the dance, the voice of section IV
    0: ("C#6:3:3 B5:6:2 G#5:8:3", 0.4), 1: ("D#6:3:3 C#6:6:2 G#5:8:3", 0.4),
    13: ("G#6:12:1 E6:13:1 C#6:14:2", 0.55), 14: ("G#6:12:1 E6:13:1 D#6:14:2", 0.55),
    17: ("A6:12:1 E6:13:1 C#6:14:2", 0.5), 18: ("B6:12:1 F#6:13:1 D#6:14:2", 0.5),
    21: ("G#6:2:2 E6:4:2 C#6:6:2 G#5:8:3 E5:11:5", 0.75),
    22: ("C#6:8:2 B5:10:2 G#5:12:4", 0.9), 23: ("E6:8:2 D#6:10:2 C#6:12:4", 0.9),
    24: ("B5:8:2 G#5:10:2 E5:12:4", 0.9), 25: ("F#6:6:2 E6:8:2 D#6:10:2", 0.9),
    26: ("E6:3:3 D#6:6:2 B5:8:3", 0.6), 27: ("F#6:3:3 E6:6:2 B5:8:3", 0.6),
    28: ("G#6:3:3", 0.55), 29: ("A6:3:3 G#6:6:2 E6:8:4", 0.6),
    30: ("E6:3:3 D#6:6:2 B5:8:3 G#5:12:1 B5:13:1 E6:14:2", 0.6), 31: ("F#6:3:3", 0.55),
    32: ("G#6:3:3 F#6:6:2 E6:8:3 B5:12:1 E6:13:1 G#6:14:2", 0.5),
    33: ("A6:3:3 G#6:6:2 E6:8:3 C#6:12:1 E6:13:1 A6:14:2", 0.5),
    34: ("F#6:3:3 G#6:6:2 F#6:8:4 D#6:12:4", 0.5),
    35: ("E6:3:3 G#6:6:2 B6:8:2 E7:10:6", 0.85),
}
COUNTER = {17: "C#6", 18: "D#6", 19: "E6", 20: "D#6", 32: "B5", 33: "C#6", 34: "B5"}   # violins, one note a bar


def build():
    hk = hookB()
    ev = {k: [e for e in v if (e["bar"] if isinstance(e, dict) else e[0]) < 8] for k, v in hk.items()}
    ev["lead_hi"] = [(b, s, mi + 12, ln, v) for (b, s, mi, ln, v) in ev["lead"]]
    for k in ("box", "pad", "counter", "snare_fill", "kick_soft"):
        ev[k] = []
    for bar in range(8, N_BARS):
        ch = CHORDS[bar]
        stab, cello, root, sev, padv = CH[ch]
        stab_m, cello_m, r = [m(x) for x in stab], m(cello), m(root)
        sec = [s for s in SECTIONS if s[1] <= bar < s[2]][0][0]
        quiet = sec == "IV_DAD"
        warm1 = bar in (26, 27)
        # ---- lead ------------------------------------------------------------------------------------
        lv = 0.55 if quiet else (0.8 if warm1 else 1.0)
        for (_, st, mi, ln, v) in toks(bar, LEAD[bar]):
            top = ln >= 3
            rocket = ln == 1
            vel = (1.0 if top else (0.62 + 0.08 * (st % 8) if rocket else 0.84)) * lv
            ev["lead"].append((bar, st, mi, ln, vel))
            if not quiet and not (bar == 12 and st < 4):
                ev["lead_hi"].append((bar, st, mi + 12, ln, vel * (0.7 if warm1 else 1.0)))
        # ---- strings ---------------------------------------------------------------------------------
        hits = []
        if sec == "II_TENSION" and bar < 12:
            g = 0.36 + 0.06 * (bar - 8)
            hits = [(s, g + (0.12 if s in (6, 14) else 0.0)) for s in (2, 4, 6, 10, 12, 14)]
            if bar == 11:
                hits = [(s, 0.4) for s in (2, 6, 10)] + [(12, 0.5), (13, 0.6), (14, 0.72), (15, 0.86)]
        elif bar == 12:
            hits = [(s, 0.34 + 0.04 * s) for s in range(16)]
        elif sec == "III_DANCE":
            if bar in (13, 14, 17, 18):
                hits = [(12, 0.92), (14, 0.74), (6, 0.42), (10, 0.42)]
            elif bar in (15, 19):
                hits = [(6, 0.4), (10, 0.4)]
            elif bar == 16:
                hits = [(6, 0.42), (10, 0.42), (12, 0.5), (13, 0.62), (14, 0.76), (15, 0.9)]
            elif bar == 20:
                hits = [(6, 0.45), (12, 0.6), (13, 0.7), (14, 0.8), (15, 0.92)]
        elif sec in ("V_WARMTH", "VI_RESOLUTION") and bar >= 28 and bar != 35:
            hits = [(6, 0.36), (10, 0.36)]
            if bar in (30, 32, 33):
                hits += [(12, 0.7), (14, 0.58)]
        for st, v in hits:
            ev["stab"].append(dict(bar=bar, step=st, notes=stab_m, cello=cello_m, len=0.9, vel=v))
        if bar == 21:
            ev["stab"].append(dict(bar=bar, step=0, notes=[m(x) for x in ("G#4", "C#5", "E5", "G#5")], cello=cello_m,
                                   len=6, vel=1.0))
        if bar == 35:
            ev["stab"].append(dict(bar=bar, step=0, notes=[m(x) for x in ("G#4", "B4", "E5", "G#5")], cello=m("E3"),
                                   len=9, vel=0.9))
        if quiet or sec in ("V_WARMTH", "VI_RESOLUTION") or bar == 21:
            pv = 0.6 if quiet else (0.5 if bar < 28 else (0.42 if bar < 32 else 0.3))
            for nm in padv:
                ev["pad"].append(dict(bar=bar, step=0 if bar != 21 else 8, midi=m(nm),
                                      len=15.6 if bar != 21 else 7.6, vel=pv, art="legato"))
        if bar in COUNTER:
            ev["counter"].append(dict(bar=bar, step=0, midi=m(COUNTER[bar]), len=15.5, vel=0.6 if bar < 32 else 0.36,
                                      art="legato"))
        # ---- music box -------------------------------------------------------------------------------
        if bar in BOX:
            s, bv = BOX[bar]
            for (_, st, mi, ln, v) in toks(bar, s):
                ev["box"].append(dict(bar=bar, step=st, midi=mi, len=ln, vel=bv * (1.0 if ln >= 2 else 0.85)))
        # ---- bass ------------------------------------------------------------------------------------
        riff = [(0, 0, 2.4, 1.0), (3, 0, 1.6, 0.9), (6, 0, 2.0, 0.95), (10, 12, 0.9, 0.7), (11, sev, 0.9, 0.62),
                (14, 7, 1.5, 0.8)]
        if bar == 12:
            riff = [(s, 0, 1.6, 0.9) for s in (0, 2, 4, 6, 8, 10)] + [(12, 0, 0.9, 0.8), (13, 0, 0.9, 0.85),
                                                                       (14, 12, 0.9, 0.9), (15, 12, 0.9, 0.95)]
        elif bar == 21:
            riff = [(0, -12 + 12, 7.5, 1.0)]
        elif quiet:
            riff = [(0, 0, 9.0, 0.8), (10, 0, 5.5, 0.62)]
        elif warm1:
            riff = [(0, 0, 2.4, 0.85), (3, 0, 1.6, 0.7), (6, 0, 2.0, 0.8), (10, 0, 1.6, 0.7), (14, 7, 1.5, 0.7)]
        elif bar == 35:
            riff = [(0, 0, 10.0, 1.0)]
        elif sec == "III_DANCE" and bar % 2 == 0:
            riff = riff + [(8, 0, 0.9, 0.55)]
        for st, off, ln, v in riff:
            ev["bass"].append((bar, st, r + off, ln, v))
        # ---- drums -----------------------------------------------------------------------------------
        if bar == 21:
            ev["kick"].append((bar, 0, 1.0)); ev["dub"] += [(bar, 0, 1.0), (bar, 8, 0.8)]
            ev["lub"] += [(bar, 7, 0.7), (bar, 15, 0.7)]
            ev["kick_soft"].append((bar, 8, 0.8))
            ev["cym"].append((bar, 0, 0.9))
            continue
        if bar == 35:
            ev["kick"].append((bar, 0, 1.0)); ev["dub"] += [(bar, 0, 0.9), (bar, 8, 0.7)]
            ev["lub"] += [(bar, 7, 0.6), (bar, 15, 0.55)]
            ev["kick_soft"].append((bar, 8, 0.7))
            ev["cym"].append((bar, 0, 0.7))
            continue
        if quiet:                                                   # half-time: a calm heart, a soft backbeat
            for st in (0, 8):
                ev["kick_soft"].append((bar, st, 0.85)); ev["dub"].append((bar, st, 0.75))
            ev["lub"] += [(bar, 7, 0.62), (bar, 15, 0.62)]
            for st in (4, 12):
                ev["rim"].append((bar, st, 0.5))
            for st in range(0, 16, 2):
                ev["shaker"].append((bar, st, 0.36 if st % 4 == 2 else 0.22))
            ev["breath"].append(dict(bar=bar, step=0.5, len=11, kind="out", vel=0.55, notes=stab_m))
            continue
        for st in (0, 4, 8, 12):
            ev["kick"].append((bar, st, (1.0 if st in (0, 8) else 0.92) * (0.9 if warm1 else 1.0)))
        race = sec in ("II_TENSION", "III_DANCE")
        for st in ((3, 7, 11, 15) if race else (7, 15)):
            ev["lub"].append((bar, st, 0.8 if st in (7, 15) else 0.62))
        for st in (0, 8):
            ev["dub"].append((bar, st, 0.7))
        if not warm1:
            for st in (4, 12):
                if bar == 12 and st == 12:
                    continue
                ev["clap"].append((bar, st, 0.9)); ev["snare"].append((bar, st, 0.5))
        else:
            for st in (4, 12):
                ev["rim"].append((bar, st, 0.55))
        for st in range(16):
            if bar == 12 and st >= 12:
                continue
            ev["shaker"].append((bar, st, (0.5, 0.28, 0.42, 0.34)[st % 4] * (0.8 if warm1 else 1.0)))
            if not warm1 and (race or bar >= 28):
                ev["tamb"].append((bar, st, (0.2, 0.16, 0.5, 0.22)[st % 4]))
        for st in (2, 6, 10, 14):
            if not (bar == 12 and st >= 12):
                ev["ohat"].append((bar, st, 0.62 if not warm1 else 0.45))
        if not warm1:
            ev["rim"] += [(bar, 6, 0.6), (bar, 11, 0.5)]
        if bar == 12:                                               # the build: snare 16ths, breath in
            for i, st in enumerate(range(8, 16)):
                ev["snare_fill"].append((bar, st, 0.3 + 0.08 * i))
            ev["breath"].append(dict(bar=bar, step=4, len=12, kind="in", vel=1.0, notes=stab_m))
        if bar in (16, 20, 31):
            for i, st in enumerate((13, 14, 15)):
                ev["snare_fill"].append((bar, st, 0.4 + 0.12 * i))
        if bar in (13, 17, 32):
            ev["cym"].append((bar, 0, 0.8 if bar != 32 else 0.6))
        if sec == "II_TENSION" and bar in (9, 11):
            ev["breath"].append(dict(bar=bar, step=8, len=8, kind="in", vel=0.8, notes=stab_m))
        if sec == "II_TENSION" and bar in (10,):
            ev["breath"].append(dict(bar=bar, step=0.5, len=6, kind="out", vel=0.6, notes=stab_m))
        if sec == "III_DANCE" and bar in (14, 16, 18, 20):
            ev["breath"].append(dict(bar=bar, step=8, len=8, kind="in", vel=0.7, notes=stab_m))
        if sec in ("V_WARMTH", "VI_RESOLUTION") and bar % 2 == 0:
            ev["breath"].append(dict(bar=bar, step=0.5, len=12, kind="out", vel=0.45, notes=stab_m))
    # the birthday whisper over the approved hook (bars 0-1)
    for bar in (0, 1):
        s, bv = BOX[bar]
        for (_, st, mi, ln, v) in toks(bar, s):
            ev["box"].append(dict(bar=bar, step=st, midi=mi, len=ln, vel=bv))
    return ev


CUES = [  # (bar, step, name) - picture cues the film can key on
    (0, 0, "hook: surge 1"), (0, 3, "top note C#"), (1, 3, "top note D#"), (2, 0, "groove bar 3 (cut to memory)"),
    (2, 3, "top note E"), (4, 0, "hook restated, heart races"), (6, 0, "climb E-F#-G# (impact bar)"),
    (6, 8, "peak G#"), (7, 10, "heart alone"), (8, 0, "TENSION"), (12, 0, "build: dim7 rocket"),
    (12, 7, "held A (b9)"), (13, 0, "DROP: the dance"), (17, 0, "lifted variation A-B-C#m"), (19, 3, "highest held note G#"),
    (21, 0, "THE HIT"), (21, 8, "heart only"), (22, 0, "DAD? half-time"), (24, 0, "first major chord (E)"),
    (26, 0, "WARMTH: surge in E major"), (28, 0, "claps return"), (32, 0, "RESOLUTION"), (35, 0, "FINAL CHORD"),
    (35, 3, "home note E"),
]
