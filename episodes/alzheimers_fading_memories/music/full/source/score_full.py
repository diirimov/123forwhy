"""ALZHEIMER'S - THE MEMORY THAT FADED: the full 60 s song, grown from HOOK 1 "Paper Carousel" (130 BPM, A minor).

Only the preview's material is used (house rule: extend the approved hook): the carousel motif M1-M4, its answer
M7/M8, the octave-bounce bass, the offbeat upright "pah" chords, the music box, the warm strings. New in the full
song: a string counter-theme built from the hook's chord tones, a harp "neuron" sparkle, and the fading devices.

32 bars + the final hit (bar 33 downbeat, 59.077 s) + ring-out = 60.40 s. Bar = 1.84615 s, beat = 0.461538 s.

 bars (1-based)  time (s)        section        story beat (film brief)              music
  1-2            0.00 -  3.69    HOOK           table: mother / daughter, the flash   music box hook from 0 s, soft kick pulse,
                                                                                       room for the narration, snare pickup
  3-6            3.69 - 11.08    PAST           warm memories (dance, wedding, baby)  DROP on "daughter": full groove, M1-M4
  7-9           11.08 - 16.62    BRAIN          neural pathways glow, then weaken     piano doubles the hook, harp sparkle that
                                                                                       loses notes in bar 9
 10-12          16.62 - 22.15    SMALL THINGS   forgetting small things               the "repeated question": the hook's head
                                                                                       played twice; the piano answer drops a note
 13-16          22.15 - 29.54    STRANGE        familiar places become confusing      FADING: Fm and Ab replace F and C, the piano
                                                                                       double loses 0/30/55/80 % of its notes
 17-20          29.54 - 36.92    OLD MEMORIES   the photo album, her smile            the hook returns whole and warm (music box +
                                                                                       piano octave + strings); its last answer
                                                                                       never comes
 21-24          36.92 - 44.31    BREAKING       "Mom?" ... "Who are you?"             bar 21 groove without melody ("Mom?"),
                                                                                       bar 22 STOP-TIME (one fragile music-box
                                                                                       phrase that breaks off; "Who are you?"),
                                                                                       bar 23 SHATTER: drums back, dark reharm
 25-29          44.31 - 53.54    COLLAPSE       names, faces, lifetimes taken         CLIMAX: hook + high string counter-theme +
                                                                                       piano octaves + full drums
 30-32          53.54 - 59.08    FINAL MEMORY   her hand in her daughter's hand       the music box alone with the pulse, then the
                                                                                       hook's answer; final hit on A + one sparkle
"""
import numpy as np
from hooks import m, toks

BPM = 130.0
NBARS = 32
TAIL = 1.32

M1 = "E5:0:2 A5:2:1 B5:3:2 C6:5:2 B5:7:1 A5:8:4 E6:12:2 D6:14:2"
M2 = "C6:0:2 A5:2:1 G5:3:2 F5:5:2 G5:7:1 A5:8:4 C6:12:2 B5:14:2"
M3 = "C6:0:2 E6:2:1 F6:3:2 G6:5:2 F6:7:1 E6:8:4 C6:12:2 D6:14:2"
M4 = "E6:0:3 D6:3:2 B5:5:2 G#5:7:3 E5:10:2"
M4_ANS = "G#4:12:1 B4:13:1 D5:14:1 E5:15:1"
M7 = "F5:0:2 A5:2:1 B5:3:2 D6:5:2 C6:7:1 B5:8:2 A5:10:2 G#5:12:2 B5:14:2"
# variants
M1_REPEAT = "E5:0:2 A5:2:1 B5:3:2 C6:5:2 B5:7:1 E5:8:2 A5:10:1 B5:11:2 C6:13:2 B5:15:1"   # the repeated question
M2_FM = "C6:0:2 Ab5:2:1 G5:3:2 F5:5:2 G5:7:1 Ab5:8:4 C6:12:2 B5:14:2"                    # over F minor
M3_AB = "C6:0:2 Eb6:2:1 F6:3:2 G6:5:2 F6:7:1 Eb6:8:4 C6:12:2 D6:14:2"                    # over Ab (bVI)
M4_B9 = "E6:0:3 D6:3:2 B5:5:2 G#5:7:3 F5:10:2"                                            # ends on the b9
M1_BROKEN = "E5:0:2 A5:2:1 B5:3:2"                                                        # the phrase breaks off
M7_FINAL = "F5:0:2 A5:2:1 B5:3:2 D6:5:2 C6:7:1 B5:8:3 C6:11:1 B5:12:2 G#5:14:2"

# chord symbols -> (bass root, pah voicing, string pad)
CH = {
    "Am":  ("A1", ["A3", "C4", "E4"], ["A3", "E4", "C5"]),
    "F":   ("F1", ["A3", "C4", "F4"], ["A3", "F4", "C5"]),
    "Fm":  ("F1", ["Ab3", "C4", "F4"], ["Ab3", "F4", "C5"]),
    "C":   ("C2", ["G3", "C4", "E4"], ["G3", "E4", "C5"]),
    "Ab":  ("Ab1", ["Ab3", "C4", "Eb4"], ["Ab3", "Eb4", "C5"]),
    "E7":  ("E1", ["G#3", "D4", "E4"], ["G#3", "D4", "B4"]),
    "E7b9": ("E1", ["G#3", "D4", "F4"], ["G#3", "D4", "F4"]),
    "Dm6": ("D2", ["A3", "B3", "D4", "F4"], ["A3", "F4", "D5"]),
    "Dm":  ("D2", ["A3", "D4", "F4"], ["A3", "F4", "D5"]),
}
# the string counter-theme (one line per chord; long-short-long-long, falling then lifting)
CT = {"Am": "C5:0:6 B4:6:2 A4:8:4 E5:12:4", "F": "A4:0:6 G4:6:2 F4:8:4 C5:12:4",
      "C": "G4:0:6 A4:6:2 C5:8:4 E5:12:4", "E7": "D5:0:6 C5:6:2 B4:8:4 G#4:12:4",
      "Fm": "Ab4:0:6 G4:6:2 F4:8:4 C5:12:4", "Ab": "Eb5:0:6 C5:6:2 Ab4:8:4 C5:12:4",
      "E7b9": "D5:0:6 C5:6:2 B4:8:4 G#4:12:4"}

# ------------------------------------------------------------------------------------ the bar plan
# (section, chords, lead tokens, piano-double fraction kept (None = no double), flags)
PLAN = [
    ("hook", ["Am"], M1, None, dict(drums="pulse")),
    ("hook", ["F"], M2, None, dict(drums="pulse", fill=True)),
    ("past", ["Am"], M1, None, dict(drums="full", crash=True)),
    ("past", ["F"], M2, None, dict(drums="full")),
    ("past", ["C"], M3, None, dict(drums="full", ct=True)),
    ("past", ["E7"], M4, None, dict(drums="full", ct=True, answer=M4_ANS, fill=True)),
    ("brain", ["Am"], M1, 1.0, dict(drums="tight", crash=True, spark=1.0)),
    ("brain", ["F"], M2, 1.0, dict(drums="tight", spark=1.0)),
    ("brain", ["Dm6", "E7"], M7, 1.0, dict(drums="tight", spark=0.45, tomfill=True)),
    ("small", ["Am"], M1_REPEAT, None, dict(drums="tight", crash=True)),
    ("small", ["F"], M2, None, dict(drums="tight")),
    ("small", ["E7"], M4, None, dict(drums="tight", answer="G#4:12:1 B4:13:1 E5:15:1", fill=True)),
    ("strange", ["Am"], M1, 1.0, dict(drums="full", crash=True, ct=True)),
    ("strange", ["Fm"], M2_FM, 0.7, dict(drums="full", ct=True)),
    ("strange", ["Ab"], M3_AB, 0.45, dict(drums="full", ct=True)),
    ("strange", ["E7b9"], M4_B9, 0.2, dict(drums="full", ct=True, fill=True)),
    ("old", ["Am"], M1, 1.0, dict(drums="warm", crash=True, pad=True)),
    ("old", ["F"], M2, 1.0, dict(drums="warm", pad=True)),
    ("old", ["C"], M3, 1.0, dict(drums="warm", pad=True)),
    ("old", ["E7"], M4, 1.0, dict(drums="warm", pad=True)),                       # the answer never comes
    ("break", ["Am"], "E6:0:12", None, dict(drums="tight", pad=True)),             # "Mom?"
    ("break", ["Fm"], M1_BROKEN, None, dict(drums="stop", pad=True, roll=True)),   # stop-time: "Who are you?"
    ("break", ["Am"], "E5:0:2 A5:2:1 C6:5:2 A5:8:4 D6:14:2", None, dict(drums="full", crash=True, shatter=True, ct=True)),
    ("break", ["Dm", "E7b9"], "F5:0:2 B5:3:2 C6:7:1 A5:10:2 G#5:12:4", None, dict(drums="full", ct=True, fill=True)),
    ("climax", ["Am"], M1, 1.0, dict(drums="max", crash=True, ct=True, high=True)),
    ("climax", ["F"], M2, 1.0, dict(drums="max", ct=True, high=True)),
    ("climax", ["C"], M3, 1.0, dict(drums="max", ct=True, high=True)),
    ("climax", ["E7"], M4, 1.0, dict(drums="max", ct=True, high=True, answer=M4_ANS)),
    ("climax", ["Dm6", "E7"], M7, 1.0, dict(drums="max", ct=True, high=True, fill=True)),
    ("final", ["Am"], M1, None, dict(drums="pulse", crash=True, pad=True)),
    ("final", ["F"], M2, 0.6, dict(drums="soft", pad=True)),
    ("final", ["Dm6", "E7"], M7_FINAL, 1.0, dict(drums="soft", pad=True, ct=True, fill=True)),
]
assert len(PLAN) == NBARS
SECTIONS = []
for i, p in enumerate(PLAN):
    if not SECTIONS or SECTIONS[-1][0] != p[0]:
        SECTIONS.append([p[0], i, i + 1])
    else:
        SECTIONS[-1][2] = i + 1


def score(seed=7):
    rng = np.random.default_rng(seed)
    ev = dict(box=[], piano=[], pchord=[], bass=[], strings=[], ct=[], spark=[], kick=[], clap=[], hat=[], ohat=[],
              shaker=[], tamb=[], snare=[], cym=[], tom=[], cues=[])
    for b, (sec, chords, lead, keep, f) in enumerate(PLAN):
        # ---------------------------------------------------------------- lead (music box) + piano double
        mel = toks(b, lead, 0.85)
        for (bar, st, mi, ln, v) in mel:
            acc = 1.0 if st in (0, 8) else (0.9 if st in (3, 5, 12) else 0.78)
            if sec == "hook":
                acc *= 0.92
            if sec == "final":
                acc *= 0.95
            ev["box"].append((bar, st, mi, ln, v * acc))
            if keep is not None and rng.random() < keep:
                ev["piano"].append((bar, st, mi - 12, ln, (0.62 if sec == "climax" else 0.52) * acc))
                if sec == "climax":
                    ev["piano"].append((bar, st, mi - 24, ln, 0.4 * acc))
        if f.get("answer"):
            ev["piano"] += toks(b, f["answer"], 0.6)
        # ---------------------------------------------------------------- harmony
        span = 16 // len(chords)
        for h, ch in enumerate(chords):
            s0 = h * span
            root, pah, pad = CH[ch]
            root = m(root)
            stop = f["drums"] == "stop"
            if not stop:
                if f["drums"] == "pulse":
                    pat = [(0, 0, 1.6, 0.9), (4, 0, 0.8, 0.55), (8, 0, 1.6, 0.85), (12, 0, 0.8, 0.55), (14, 7, 1.0, 0.6)]
                    if sec == "final":
                        pat = [(0, 0, 1.5, 1.0), (2, 12, 1.0, 0.75), (6, 12, 1.0, 0.8), (8, 0, 1.5, 0.95), (10, 12, 1.0, 0.75),
                               (14, 7, 1.0, 0.7)]
                else:
                    pat = [(0, 0, 1.5, 1.0), (2, 12, 1.0, 0.8), (3, 0, 0.7, 0.55), (6, 12, 1.0, 0.85), (8, 0, 1.5, 1.0),
                           (10, 12, 1.0, 0.8), (11, 0, 0.7, 0.55), (14, 7, 1.2, 0.8)]
                for (st, iv, ln, v) in pat:
                    if s0 <= st < s0 + span:
                        ev["bass"].append((b, st, root + iv, ln, v))
                pv = {"hook": 0.4, "final": 0.42}.get(sec, 0.5)
                for st in (2, 6, 10, 14):
                    if s0 <= st < s0 + span:
                        for nn in pah:
                            ev["pchord"].append((b, st, m(nn), 1.1, pv))
            # string pad (sustained chord) and counter-theme
            if f.get("pad") or sec in ("strange", "climax") or (sec == "past" and b >= 4):
                for nn in pad:
                    ev["strings"].append(dict(bar=b, step=s0, midi=m(nn), len=span, vel=0.5 if sec != "climax" else 0.6,
                                              art="legato"))
            if f.get("ct") and ch in CT:
                line = toks(b, CT[ch], 0.62)
                for (bar, st, mi, ln, v) in line:
                    if s0 <= st < s0 + span or len(chords) == 1:
                        sh = 12 if f.get("high") else 0
                        ev["ct"].append(dict(bar=bar, step=st, midi=mi + sh, len=ln, vel=0.7 if f.get("high") else 0.6,
                                             art="legato" if ln > 2 else "detache"))
            # harp neuron sparkle (bars 7-9): 16th arpeggio of the chord in the high register, thinning out
            if f.get("spark"):
                tones = sorted(set(m(n) + 24 for n in pah))
                for st in range(s0, s0 + span):
                    if rng.random() < f["spark"] * (1.0 - 0.6 * (st / 16.0) * (f["spark"] < 1)):
                        mi = tones[(st * 2 + b) % len(tones)] + (12 if st % 4 == 3 else 0)
                        ev["spark"].append((b, st, mi, 1, 0.5 + 0.25 * (st % 4 == 0)))
        # ---------------------------------------------------------------- drums
        d = f["drums"]
        if d == "stop":
            ev["cues"].append((b, 0, "stop"))
            if f.get("roll"):
                for st in range(8, 16):
                    ev["snare"].append((b, st, 0.12 + 0.06 * (st - 8)))
        else:
            kv = {"pulse": 0.78, "soft": 0.9}.get(d, 1.0)
            for st in (0, 4, 8, 12):
                ev["kick"].append((b, st, kv))
            if d in ("full", "tight", "warm", "max", "soft"):
                cv = {"warm": 0.82, "soft": 0.75}.get(d, 0.92)
                ev["clap"] += [(b, 4, cv), (b, 12, cv + 0.04)]
            if d == "pulse":
                for st in range(0, 16, 2):
                    ev["shaker"].append((b, st, 0.45 if st % 4 == 2 else 0.25))
                if sec == "hook" and b == 1:
                    for st in (2, 6, 10, 14):
                        ev["hat"].append((b, st, 0.45))
            else:
                for st in (2, 6, 10, 14):
                    ev["ohat" if d in ("full", "max") else "hat"].append((b, st, 0.62 if d != "soft" else 0.45))
                for st in range(16):
                    ev["shaker"].append((b, st, 0.62 if st % 4 == 2 else 0.32))
            if d in ("full", "max") or (d == "warm"):
                for st in (4, 12):
                    ev["tamb"].append((b, st, 0.62 if d != "max" else 0.75))
                if d == "max":
                    for st in (3, 7, 11, 15):
                        ev["tamb"].append((b, st, 0.32))
        if f.get("crash"):
            ev["cym"].append((b, 0, 0.62 if sec not in ("final", "old") else 0.45))
        if f.get("shatter"):
            ev["cues"].append((b, 0, "shatter"))
            ev["tom"] += [(b, 0, 0, 0.8)]
        if f.get("fill"):
            for st, v in ((12, 0.42), (13, 0.52), (14, 0.66), (15, 0.8)):
                ev["snare"].append((b, st, v))
        if f.get("tomfill"):
            for st, fi, v in ((10, 2, 0.55), (12, 1, 0.65), (14, 0, 0.75), (15, 0, 0.85)):
                ev["tom"].append((b, st, fi, v))
    # final hit (bar 33 downbeat): A minor, music box A5 then the lonely sparkle
    b = NBARS
    ev["box"].append((b, 0, m("A5"), 8, 0.9))
    ev["box"].append((b - 1 + 1, 6, m("A6"), 4, 0.4))
    ev["piano"] += [(b, 0, m("A4"), 8, 0.55), (b, 0, m("A3"), 8, 0.45)]
    for nn in ("A3", "C4", "E4"):
        ev["pchord"].append((b, 0, m(nn), 8, 0.55))
    ev["bass"].append((b, 0, m("A1"), 6, 1.0))
    for nn in CH["Am"][2]:
        ev["strings"].append(dict(bar=b, step=0, midi=m(nn), len=10, vel=0.55, art="legato"))
    ev["kick"].append((b, 0, 1.0)); ev["cym"].append((b, 0, 0.62)); ev["clap"].append((b, 0, 0.6))
    ev["cues"].append((b, 0, "final_hit"))
    return ev
