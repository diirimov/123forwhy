"""
THE FAMILY THAT COULDN'T SLEEP -- original soundtrack.  Score and arrangement.

136 BPM, 4/4 with TRIPLET (12/8 tarantella) phrasing over a four-on-the-floor kick.  D harmonic minor
(D E F G A Bb C#): the augmented second Bb -> C# is the fingerprint, with a Neapolitan E-flat that creeps in
while the patient's perception slips.  36 bars of music (63.529 s), then one isolated clock tick on the
next downbeat; the file is 65.000 s.

The grid: 12 triplet-8th steps per bar (3 per beat).  step = 0.14706 s.  Straight 8ths / 16ths are used
only by the clock when time itself starts to slip (bars 17-20).

THE HOOK -- "La Veglia" (the vigil) -- four bars, the tarantella's long-short gallop:

    H1  Dm     D5 - -  A4 - D5  F5 - E5  D5 C#5 D5        DAAA | da-DA | FA-da | di-di-di
    H2  Gm     G5 - -  D5 - G5  Bb5 - A5  G5 F5 E5        the same rhythm a fourth higher
    H3  Bb A7  F5 - E5  D5 - C#5  Bb4 - C#5  E5 - -        the augmented second Bb -> C#
    H4  A7 Dm  A5 G5 F5  E5 D5 C#5  D5 - -  .  A4 A4      the frenzy run down, and the clock's 'tick-tick'

Every element answers a layer an animator can use: kicks (feet), the tamburello's down/up strokes (hands),
the clock (eyes / the patient's stare), the mandolin hook (the lead), accordion stabs (shoulders), violins
(drama, camera moves), bells (reveals), stops (freezes).
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import tar_inst as TI
import yf_inst as Y

BPM = 136.0
BEAT = 60.0 / BPM
ST = BEAT / 3                       # triplet 8th
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 36
LENGTH = NBARS * BAR                # 63.529 s of music
FILE_SECONDS = 65.0
N = int(round(FILE_SECONDS * SR))
FINAL_TICK = NBARS * BAR            # 63.529 s: the isolated tick on the 'next' downbeat (= the loop point)

# ------------------------------------------------------------------ pitches
NOTES = {}
for o in range(0, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("D", 2), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6), ("G", 7),
                   ("Gs", 8), ("A", 9), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)
PCN = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"]


def D_NAME(m):
    return f"{PCN[m % 12]}{m // 12 - 1}"


# ------------------------------------------------------------------ material (step, len, midi, opt)
H1 = [(0, 3, D5, "acc"), (3, 2, A4, ""), (5, 1, D5, ""), (6, 2, F5, "acc"), (8, 1, E5, ""), (9, 1, D5, ""),
      (10, 1, Cs5, ""), (11, 1, D5, "")]
H2 = [(0, 3, G5, "acc"), (3, 2, D5, ""), (5, 1, G5, ""), (6, 2, Bb5, "acc"), (8, 1, A5, ""), (9, 1, G5, ""),
      (10, 1, F5, ""), (11, 1, E5, "")]
H3 = [(0, 2, F5, "acc"), (2, 1, E5, ""), (3, 2, D5, ""), (5, 1, Cs5, ""), (6, 2, Bb4, "acc"), (8, 1, Cs5, ""),
      (9, 3, E5, "long")]
H4 = [(0, 1, A5, "acc"), (1, 1, G5, ""), (2, 1, F5, ""), (3, 1, E5, ""), (4, 1, D5, ""), (5, 1, Cs5, ""),
      (6, 3, D5, "acc"), (10, 1, A4, ""), (11, 1, A4, "")]
HOOK = [H1, H2, H3, H4]
# variations
H1b = [(0, 3, D5, "acc"), (3, 2, A4, ""), (5, 1, D5, ""), (6, 2, G5, "acc"), (8, 1, F5, ""), (9, 1, E5, ""),
       (10, 1, D5, ""), (11, 1, E5, "")]                                   # turns to G minor
R_HI = [(0, 1, A5, ""), (1, 1, Bb5, ""), (2, 1, Cs6, ""), (3, 3, E6, "long"), (6, 1, D6, ""), (7, 1, Cs6, ""),
        (8, 1, Bb5, ""), (9, 3, A5, "long")]                               # the violins fly up (A7b9)
H2_CLIMB = [(0, 3, G5, "acc"), (3, 2, D5, ""), (5, 1, G5, ""), (6, 2, Bb5, "acc"), (8, 1, A5, ""),
            (9, 1, Cs6, ""), (10, 2, E6, "long")]                          # climax: up to E6
CAD = [(0, 2, Bb5, "acc"), (2, 1, A5, ""), (3, 2, G5, ""), (5, 1, F5, ""), (6, 2, E5, "acc"), (8, 1, F5, ""),
       (9, 3, Cs5, "hang")]                                                # the cadence into the end
FILL_RUN = [(0, 1, A4, ""), (1, 1, Cs5, ""), (2, 1, E5, ""), (3, 1, G5, "acc"), (4, 1, Bb5, ""), (5, 1, A5, ""),
            (6, 1, G5, "acc"), (7, 1, E5, ""), (8, 1, Cs5, ""), (9, 1, E5, "acc"), (10, 1, G5, ""), (11, 1, Bb5, "")]
TURN_RUN = [(9, 1, Cs5, ""), (10, 1, D5, ""), (11, 1, E5, "")]           # pickup out of the stop
# the frenzy (peak theme): repeated-note tarantella with a turn
B1 = [(0, 1, A5, "acc"), (1, 1, A5, ""), (2, 1, A5, ""), (3, 1, D6, "acc"), (4, 1, Cs6, ""), (5, 1, D6, ""),
      (6, 1, A5, "acc"), (7, 1, A5, ""), (8, 1, A5, ""), (9, 1, F5, "acc"), (10, 1, E5, ""), (11, 1, D5, "")]
B2 = [(0, 1, Bb5, "acc"), (1, 1, Bb5, ""), (2, 1, Bb5, ""), (3, 1, D6, "acc"), (4, 1, Cs6, ""), (5, 1, D6, ""),
      (6, 1, G5, "acc"), (7, 1, G5, ""), (8, 1, G5, ""), (9, 1, Bb5, "acc"), (10, 1, A5, ""), (11, 1, G5, "")]
B3 = [(0, 1, F5, "acc"), (1, 1, F5, ""), (2, 1, F5, ""), (3, 1, Bb5, "acc"), (4, 1, A5, ""), (5, 1, Bb5, ""),
      (6, 1, D6, "acc"), (7, 1, Cs6, ""), (8, 1, D6, ""), (9, 1, Bb5, "acc"), (10, 1, A5, ""), (11, 1, G5, "")]
B4 = [(0, 1, E5, "acc"), (1, 1, F5, ""), (2, 1, E5, ""), (3, 1, Cs5, "acc"), (4, 1, D5, ""), (5, 1, E5, ""),
      (6, 1, A5, "acc"), (7, 1, Bb5, ""), (8, 1, A5, ""), (9, 1, G5, "acc"), (10, 1, F5, ""), (11, 1, E5, "")]
FRENZY = [B1, B2, B3, B4]
# the hypnotic orbit: a 4-step cell (x, x-1, x, low) against the 3-step beat = 3 cells per bar (hemiola)
ORBIT = {"Dm": [D5, Cs5, D5, A4], "Eb": [Eb5, D5, Eb5, Bb4], "Dm2": [F5, E5, F5, A4],
         "Cdim": [Bb5, A5, Bb5, E5], "Gm": [D5, Cs5, D5, G4], "Eb2": [Eb5, D5, Eb5, G4], "A7": [Bb5, A5, Bb5, Cs5]}
# the head of the hook, slipping: Phrygian / Neapolitan / tritone transpositions of 'DAAA da-DA'
SLIP = {14: (D5, A4), 15: (Eb5, Bb4), 16: (D5, A4), 17: (E5, Bb4), 18: (G5, D5), 19: (A5, E5)}

# ------------------------------------------------------------------ harmony
CHORD = {   # name: (bass root, stab voicing, pad voicing)
    "Dm": (D2, [D4, F4, A4], [A4, D5, F5]), "Gm": (G1, [D4, G4, Bb4], [Bb4, D5, G5]),
    "A7": (A1, [Cs4, E4, G4], [A4, Cs5, G5]), "Bb": (Bb1, [D4, F4, Bb4], [Bb4, D5, F5]),
    "Eb": (Eb2, [Eb4, G4, Bb4], [Bb4, Eb5, G5]), "Cdim": (A1, [E4, G4, Bb4, Cs5], [Bb4, Cs5, G5]),
    "A7b9": (A1, [Cs4, G4, Bb4], [A4, Cs5, Bb5]),
}
HARM = {
    0: [(0, "Dm")], 1: [(0, "Gm"), (9, "A7")],
    2: [(0, "Dm")], 3: [(0, "Gm"), (9, "A7")], 4: [(0, "Bb"), (6, "A7")], 5: [(0, "A7"), (6, "Dm")],
    6: [(0, "Dm"), (9, "A7")],
    7: [(0, "Dm")], 8: [(0, "Gm"), (9, "A7")], 9: [(0, "Bb"), (6, "A7")], 10: [(0, "A7"), (6, "Dm")],
    11: [(0, "Dm"), (6, "Gm")], 12: [(0, "A7b9")], 13: [(0, "A7")],
    14: [(0, "Dm")], 15: [(0, "Eb")], 16: [(0, "Dm")], 17: [(0, "Cdim")], 18: [(0, "Gm"), (6, "Eb")],
    19: [(0, "A7b9")], 20: [(0, "Bb"), (6, "A7")],
    21: [(0, "Dm")], 22: [(0, "Gm")], 23: [(0, "Bb")], 24: [(0, "A7")], 25: [(0, "Dm")],
    26: [(0, "Gm"), (6, "A7")],
    27: [(0, "Dm")], 28: [(0, "Gm"), (9, "A7")], 29: [(0, "Bb"), (6, "A7")], 30: [(0, "A7"), (6, "Dm")],
    31: [(0, "Dm")], 32: [(0, "Gm"), (6, "A7")], 33: [(0, "Bb"), (6, "A7")],
    34: [(0, "Gm"), (6, "A7")], 35: [(0, "Dm")],
}


def chord_at(bar, step):
    c = HARM[bar][0][1]
    for s, ch in HARM[bar]:
        if step >= s:
            c = ch
    return c


# ------------------------------------------------------------------ grid
def t_of(bar, step=0.0):
    return bar * BAR + step * ST


def t16(bar, s16):
    return bar * BAR + s16 * S16


def hum(sd=0.0025):
    return float(D.rng().normal(0, sd))


# ------------------------------------------------------------------ tracks
class Track:
    def __init__(self, name):
        self.name = name
        self.buf = np.zeros((N, 2))

    def add(self, x, t, gain=1.0, pan=0.0):
        if x.ndim == 1:
            x = D.pan(x, pan)
        elif pan:
            x = x * np.array([np.sqrt(1 - max(0, pan)), np.sqrt(1 + min(0, pan))])
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]; i = 0
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["mando", "mando2", "acc", "acc_st", "vln", "vln_pad", "bass", "kick", "clap", "frame", "tamb",
         "tshake", "cast", "tom", "clock", "clock2", "bells", "boom", "cym", "fx"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
VLN, VPAD, BASSN = defaultdict(list), defaultdict(list), []
_SEED = [0]


def seed():
    _SEED[0] += 1
    return _SEED[0]


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, BASSN):
        L.clear()
    EVENTS.clear(); VLN.clear(); VPAD.clear()
    _SEED[0] = 0
    D.reseed(1765)
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, step=step, text=text))


def ev(kind, t):
    EVENTS[kind].append(round(float(t), 4))


def gap(bar, s0, s1, keep=("clock", "clock2", "tshake"), label="stop"):
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))
    accent(t_of(bar, s0), "stop", f"{label}: the band stops, only {', '.join(keep)} keep going", 0.9)
    ev("stop", t_of(bar, s0))


# ------------------------------------------------------------------ melody players
def mando(bar, notes, vel=1.0, tr=0, trk="mando", pan=0.0, log=True, legato=0.96, frm=0, upto=12, bright=1.0,
          thirds=0.0, label="mandolin"):
    """mandolin line.  Long notes (>= 3 steps or 'long'/'hang') are played in tremolo.  thirds > 0 adds a
    second mandolin a diatonic third below (the Neapolitan duet sound) on mando2."""
    for s, l, m, opt in notes:
        if s < frm or s >= upto:
            continue
        m += tr
        t = t_of(bar, s) + hum()
        d = l * ST * legato
        v = vel * (1.06 if opt == "acc" else 1.0) * (1.0 if s % 3 == 0 else 0.9)
        trem = (l >= 3) or opt in ("long", "hang", "end")
        x = TI.mandolin(m, d, v, trem=trem, seed=seed(), bright=bright, ring=0.22 if opt in ("end", "hang") else 0.14)
        T[trk].add(x, t, 1.0, pan)
        if thirds:
            m3 = third_below(m)
            y = TI.mandolin(m3, d, v * 0.9, trem=trem, seed=seed(), bright=bright * 0.95)
            T["mando2"].add(y, t + 0.006, thirds, -0.35)
        if log:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(l * ST, 4), midi=int(m), note=D_NAME(m),
                               bar=bar + 1, step=s, instrument=label, tremolo=bool(trem)))
            ev("melody_note", t_of(bar, s))
        ev("mandolin_note", t_of(bar, s))


SCALE = [2, 4, 5, 7, 9, 10, 13]          # D harmonic minor pitch classes relative to C (D E F G A Bb C#)


def third_below(m):
    pcs = sorted(p % 12 for p in SCALE)
    below = [p for p in range(m - 5, m - 2) if p % 12 in pcs]
    return below[0] if below else m - 3


def acc_line(bar, notes, vel=1.0, tr=0, register="musette", pan=0.12, frm=0, upto=12, legato=0.9, log=False,
             label="accordion"):
    for s, l, m, opt in notes:
        if s < frm or s >= upto:
            continue
        m += tr
        d = l * ST * legato
        v = vel * (1.06 if opt == "acc" else 1.0)
        x = TI.accordion(m, d, v, register, seed=seed(), swell=0.12 if l >= 3 else 0.0)
        T["acc"].add(x, t_of(bar, s) + hum(), 1.0, pan)
        ev("accordion_note", t_of(bar, s))
        if log:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(l * ST, 4), midi=int(m), note=D_NAME(m),
                               bar=bar + 1, step=s, instrument=label, tremolo=False))
            ev("melody_note", t_of(bar, s))


def vln_line(part, bar, notes, vel=1.0, tr=0, frm=0, upto=12, legato=0.98, log=False, label="violins"):
    for s, l, m, opt in notes:
        if s < frm or s >= upto:
            continue
        VLN[part].append((t_of(bar, s), l * ST * legato, m + tr, vel * (1.05 if opt == "acc" else 1.0)))
        ev("violin_note", t_of(bar, s))
        if log:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(l * ST, 4), midi=int(m + tr),
                               note=D_NAME(m + tr), bar=bar + 1, step=s, instrument=label, tremolo=False))
            ev("melody_note", t_of(bar, s))


def skeleton(notes, up=12, cap=F6):
    """long-note outline of a hook bar for the violins: the notes on the beats, held to the next beat"""
    out = []
    pts = [(s, m) for s, l, m, o in notes if s % 3 == 0]
    for i, (s, m) in enumerate(pts):
        e = pts[i + 1][0] if i + 1 < len(pts) else 12
        mm = m + up if m + up <= cap else m
        out.append((s, e - s, mm, "acc" if s == 0 else ""))
    return out


def pad(bar, s0, s1, vel=1.0, part="pad"):
    """sustained violin chord (one bowed line per voice)"""
    ch = chord_at(bar, s0)
    for i, m in enumerate(CHORD[ch][2]):
        VPAD[f"{part}{i}"].append((t_of(bar, s0), (s1 - s0) * ST * 0.98, m, vel))


# ------------------------------------------------------------------ accompaniment
def stabs(bar, vel=1.0, steps=None, register="dry", frm=0, upto=12):
    """accordion 'pa-pa': chord stabs on the 2nd and 3rd triplet of every beat"""
    steps = steps if steps is not None else [b * 3 + k for b in range(4) for k in (1, 2)]
    for s in steps:
        if s < frm or s >= upto:
            continue
        ch = chord_at(bar, s)
        v = vel * (0.82 if s % 3 == 1 else 1.0)
        x = TI.accordion(CHORD[ch][1], ST * 0.55, v, register, seed=seed())
        T["acc_st"].add(x, t_of(bar, s) + hum(0.002), 1.0, -0.22)
        ev("accordion_stab", t_of(bar, s))


def arp(bar, vel=1.0, frm=0, upto=12, pan=0.32, oct_=0):
    """mandolin tarantella accompaniment: continuous triplets over the chord (root-fifth-octave rocking)"""
    for s in range(frm, upto):
        ch = chord_at(bar, s)
        tones = CHORD[ch][2]
        pat = [tones[0], tones[2], tones[1]]
        m = pat[s % 3] - 12 + oct_
        v = vel * (1.0 if s % 3 == 0 else 0.8)
        T["mando2"].add(TI.mandolin(m, ST * 0.8, v, trem=False, seed=seed(), bright=0.85), t_of(bar, s) + hum(),
                        1.0, pan)


def orbit(bar, key, vel=1.0, frm=0, upto=12, pan=0.0):
    cell = ORBIT[key]
    for s in range(frm, upto):
        m = cell[s % 4]
        v = vel * (1.08 if s % 4 == 0 else 0.86)
        T["mando"].add(TI.mandolin(m, ST * 0.9, v, trem=False, seed=seed()), t_of(bar, s) + hum(), 1.0, pan)
        ev("mandolin_note", t_of(bar, s))
        if s % 4 == 0:
            ev("orbit_accent", t_of(bar, s))
        MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(ST, 4), midi=int(m), note=D_NAME(m),
                           bar=bar + 1, step=s, instrument="mandolin (orbit)", tremolo=False))


# bass: (step, midi_offset_from_root, vel, slide)
GALLOP = [(1, 0, 0.9, False), (2, 12, 0.78, True)]
DRIVE = [(0, 0, 0.75, False), (1, 12, 0.85, True), (2, 0, 0.9, True)]


def bass(bar, kind="gallop", vel=1.0, frm=0, upto=12, walk=None):
    pat = {"gallop": GALLOP, "drive": DRIVE}[kind]
    for b in range(4):
        for (k, off, v, sl) in pat:
            s = b * 3 + k
            if s < frm or s >= upto:
                continue
            root = CHORD[chord_at(bar, s)][0]
            m = root + off
            if walk and s in walk:
                m = walk[s]
            BASSN.append((t_of(bar, s), ST * 0.82, m, v * vel, sl))
            ev("bass_note", t_of(bar, s))


def bass_notes(bar, notes, vel=1.0):
    for s, l, m, sl in notes:
        BASSN.append((t_of(bar, s), l * ST * 0.9, m, vel, sl))
        ev("bass_note", t_of(bar, s))


_KK = {}


def kick(bar, steps=(0, 3, 6, 9), vel=1.0):
    if "k" not in _KK:
        _KK["k"] = TI.club_kick(1.0)
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(_KK["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); ev("kick", t)


def clap(bar, steps=(3, 9), vel=1.0, frame=0.8):
    for s in steps:
        t = t_of(bar, s)
        T["clap"].add(TI.sample("clap", seed=seed()), t + 0.001, vel * 0.9, D.rng().uniform(-0.12, 0.12))
        T["clap"].add(TI.snap(), t, vel * 0.6, 0.0)
        if frame:
            T["frame"].add(TI.sample("frameL", seed=seed()), t, vel * frame, -0.1)
        ev("clap", t)


def tamb(bar, vel=1.0, frm=0, upto=12, light=False):
    """the tamburello: accented down-stroke on the beat, up-stroke, down-stroke (continuous triplets)"""
    for s in range(frm, upto):
        k = s % 3
        if light and k == 1:
            continue
        if k == 0:
            x = TI.sample("t_acc", seed=seed()); g = 1.0
            ev("tamb_accent", t_of(bar, s))
        elif k == 1:
            x = TI.sample("t_up", seed=seed()); g = 0.42
        else:
            x = TI.sample("t_down", seed=seed()); g = 0.6
        T["tamb"].add(x, t_of(bar, s) + hum(0.002), g * vel, 0.3 if k else 0.22)


def shake(bar, s, vel=1.0, dur=0.3):
    T["tshake"].add(TI.sample("t_shake", seed=seed(), dur=dur), t_of(bar, s), vel, -0.35)
    ev("tamb_shake", t_of(bar, s))


def roll(bar, s, length_steps, vel=1.0):
    d = length_steps * ST
    x = TI.sample("t_roll", seed=seed(), dur=d + 0.05)
    n = len(x); env = np.linspace(0.25, 1.0, n) ** 1.5
    T["tshake"].add(x * env[:, None], t_of(bar, s), vel, 0.1)
    ev("tamb_roll", t_of(bar, s))
    accent(t_of(bar, s), "roll", "tamburello roll (crescendo)", 0.5)


def cast(bar, s, vel=1.0, roll_=0, pan=-0.45):
    T["cast"].add(TI.castanets(vel, seed=seed(), roll=roll_), t_of(bar, s) - roll_ * 0.021, 1.0, pan)
    ev("castanets", t_of(bar, s))


def clock(bar, mode="beats", vel=1.0, frm=0.0, upto=4.0, trk="clock", pan=0.42):
    """mode: 'beats' (tick-tock on every beat), 'offbeat' (on the 3rd triplet), 'eighths' (straight 8ths:
    2 against the band's 3), 'sixteenths' (racing), 'triplets' (with the band)."""
    if mode == "beats":
        pts = [(b, b * BEAT) for b in range(4)]
    elif mode == "offbeat":
        pts = [(b, b * BEAT + 2 * ST) for b in range(4)]
    elif mode == "eighths":
        pts = [(k, k * BEAT / 2) for k in range(8)]
    elif mode == "sixteenths":
        pts = [(k, k * S16) for k in range(16)]
    elif mode == "triplets":
        pts = [(k, k * ST) for k in range(12)]
    else:
        raise ValueError(mode)
    for k, dt in pts:
        if dt < frm * BEAT - 1e-6 or dt >= upto * BEAT - 1e-6:
            continue
        kind = "tick" if k % 2 == 0 else "tock"
        v = vel * (1.0 if kind == "tick" else 0.85)
        t = bar * BAR + dt
        T[trk].add(TI.clock(kind, v, seed=seed()), t, 1.0, pan if kind == "tick" else -pan * 0.6)
        ev("clock_" + kind, t)


def bell(bar, s=0, label="D4", vel=1.0, shift=0.0, pan=-0.3):
    T["bells"].add(TI.bell_far(label, vel, shift), t_of(bar, s), 1.0, pan)
    ev("bell", t_of(bar, s))
    accent(t_of(bar, s), "bell", f"distant bell ({label}{'+' + str(shift) if shift else ''})", 0.8)


def boom(bar, s=0, vel=1.0):
    T["boom"].add(TI.boom(vel), t_of(bar, s), 1.0, 0.0)
    ev("boom", t_of(bar, s))


def crash(bar, s=0, vel=1.0):
    T["cym"].add(TI.sample("crash", 0), t_of(bar, s), vel, 0.15)
    ev("crash", t_of(bar, s))


def swell(bar, s, vel=1.0):
    x = TI.sample("swell", 0)
    T["cym"].add(x, t_of(bar, s) - len(x) / SR, vel, -0.1)


def toms(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "timp", "timp"]
    for i, s in enumerate(steps):
        k = seq[min(len(seq) - 1, int(i * len(seq) / max(1, len(steps))))]
        T["tom"].add(TI.sample(k, seed=seed()), t_of(bar, s) + hum(0.002), vel * (0.7 + 0.3 * i / max(1, len(steps) - 1)),
                     0.25 - 0.5 * i / max(1, len(steps)))
        ev("tom", t_of(bar, s))
    accent(t_of(bar, steps[0]), "fill", "tom / timpani fill", 0.6)


def riser(bar, s0, s1, vel=1.0):
    d = (s1 - s0) * ST
    x = Y.riser(d, vel, f0=220, f1=5000, tone_from=57, tone_up=12)
    T["fx"].add(x, t_of(bar, s0), 1.0, 0.0)
    ev("riser", t_of(bar, s0))


# ------------------------------------------------------------------ the arrangement
def groove(bar, vel=1.0, kick_on=True, claps_on=True, tamb_on=True, light=False, castanet_beat4=True,
           bass_kind="gallop", stabs_on=True, stab_reg="dry", stab_vel=0.8, frm=0, upto=12):
    if kick_on:
        kick(bar, [s for s in (0, 3, 6, 9) if frm <= s < upto], vel)
    if claps_on:
        clap(bar, [s for s in (3, 9) if frm <= s < upto], vel * 0.9)
    if tamb_on:
        tamb(bar, vel * 0.9, frm, upto, light=light)
    if castanet_beat4 and upto >= 12:
        cast(bar, 11, 0.8 * vel, roll_=2)
    if bass_kind:
        bass(bar, bass_kind, vel, frm, upto)
    if stabs_on:
        stabs(bar, stab_vel * vel, register=stab_reg, frm=frm, upto=upto)


def arrange():
    reset()
    # ============================== INTRO  (bars 1-2, 0.00-3.53): the hook from sample 0 + the clock
    section(0, "intro_hook", "the signature hook on mandolin from 0.000 s, the clock ticking, room for the narrator")
    cue(0, "HOOK at 0.000 s: mandolin tremolo D5 'DAAA' + first clock tick + distant bell D")
    bell(0, 0, "D4", 0.9)
    for b in (0, 1):
        clock(b, "beats", 1.0)
        mando(b, HOOK[b], 0.9)
        stabs(b, 0.45, register="musette")
        for s in (2, 5, 8, 11):
            T["tamb"].add(TI.sample("t_down", seed=seed()), t_of(b, s), 0.32, 0.3)
        T["frame"].add(TI.sample("frameLm", seed=seed()), t_of(b, 0), 0.55, 0.0)
        T["frame"].add(TI.sample("frameLm", seed=seed()), t_of(b, 6), 0.45, 0.0)
        bass_notes(b, [(0, 5, CHORD[chord_at(b, 0)][0] + 12, False)], 0.5)
    cue(1, "the hook climbs a fourth (G minor), accordion 'pa-pa' answers", 0)
    accent(t_of(1, 0), "hook", "hook bar 2 (G5)", 0.6)
    roll(1, 6, 6, 0.7)
    pad(1, 9, 12, 0.7)
    riser(1, 3, 12, 0.6)
    swell(2, 0, 0.35)
    cue(1, "pickup: tamburello roll + violins swell on A7 into the drop", 9)

    # ============================== DROP A  (bars 3-6, 3.53-10.59)
    section(2, "drop", "kick, bass, mandolin, tamburello, accordion: the tarantella explodes")
    cue(2, "DROP: kick + gallop bass + tamburello + full hook (mandolin)")
    accent(t_of(2, 0), "drop", "the kick enters: the dance starts", 1.0)
    boom(2, 0, 0.8); crash(2, 0, 0.55)
    for i, b in enumerate(range(2, 6)):
        groove(b, 1.0, castanet_beat4=(b in (3, 5)))
        mando(b, HOOK[i], 1.0)
        clock(b, "offbeat", 0.55)
        pad(b, 0, 6, 0.45); pad(b, 6, 12, 0.45)
    vln_line("lead", 4, H3, 0.75)
    cue(3, "hook bar 2; castanet 'ria' on beat 4")
    cue(4, "the augmented second Bb -> C#: violins join the hook")
    cue(5, "the frenzy run (A5 down to C#5) and the 'tick-tick' pickup A4 A4")
    toms(5, [9, 10, 11], 0.7)

    # ============================== TURN  (bar 7, 10.59-12.35): stop-time, freeze on the clock
    section(6, "turn", "stop-time: three tutti hits, the clock alone, a mandolin pickup")
    cue(6, "STOP-TIME: tutti hits on the hook rhythm (steps 0, 3, 5), then only the clock")
    for s, v in ((0, 1.0), (3, 0.85), (5, 0.95)):
        kick(6, [s], v)
        T["acc_st"].add(TI.accordion(CHORD["Dm"][1] + [D5], ST * 0.7, v, "master", seed=seed()), t_of(6, s), 1.0, -0.1)
        T["mando2"].add(TI.mandolin(D4, ST * 0.8, v, trem=False, seed=seed(), chord=[D4, A4, D5]), t_of(6, s), 1.0, 0.3)
        T["tamb"].add(TI.sample("t_big", seed=seed()), t_of(6, s), 0.7 * v, 0.2)
        bass_notes(6, [(s, 1, D2, False)], v)
        ev("stab_hit", t_of(6, s)); accent(t_of(6, s), "hit", "tutti stab", 0.8 if s else 1.0)
    clap(6, (3,), 0.8)
    clock(6, "beats", 1.1)
    gap(6, 6, 9, keep=("clock", "tshake", "bells", "fx"), label="freeze")
    shake(6, 6, 0.4, 0.4)
    mando(6, TURN_RUN, 1.0)
    kick(6, [9], 0.8)
    roll(6, 9, 3, 0.6)
    cue(6, "pickup C#5 D5 E5 out of the freeze", 9)

    # ============================== CALL & RESPONSE  (bars 8-14, 12.35-24.71)
    section(7, "call_response", "accordion calls the hook, the violins answer; mandolin tarantella underneath")
    cue(7, "CALL: accordion (musette) plays the hook; mandolin tarantella triplets underneath")
    accent(t_of(7, 0), "section", "call & response starts", 0.9)
    crash(7, 0, 0.4); bell(7, 0, "A4", 0.55, pan=0.35)
    calls = [(7, "acc", H1), (8, "vln", H2), (9, "acc", H3), (10, "vln", H4), (11, "acc", H1b), (12, "vln", R_HI)]
    for b, who, ph in calls:
        groove(b, 1.0, castanet_beat4=(b in (8, 10, 12)), stab_vel=0.62)
        clock(b, "beats" if b < 11 else "eighths", 0.6 if b < 11 else 0.5)
        arp(b, 0.55)
        if who == "acc":
            acc_line(b, ph, 1.0, log=True, label="accordion (call)")
            mando(b, ph, 0.38, log=False, pan=0.2)                        # ghost doubling for definition
        else:
            vln_line("lead", b, ph, 1.0, log=True, label="violins (response)")
            mando(b, ph, 0.3, log=False, pan=-0.2)
            pad(b, 0, 12, 0.35)
    cue(8, "RESPONSE: violins answer with the hook's second bar")
    cue(9, "accordion: the augmented second (Bb -> C#)")
    cue(10, "violins: the frenzy run; distant bell")
    bell(10, 0, "D5", 0.45, pan=0.4)
    cue(11, "accordion turns the hook toward G minor; the clock doubles to straight 8ths")
    cue(12, "violins fly up to E6 over A7(b9)")
    # bar 14: the fill
    section(13, "fill", "mandolin run, toms, the clock races into the hypnotic section")
    cue(13, "FILL: mandolin arpeggio run up and down A7, toms, clock in triplets")
    groove(13, 1.0, castanet_beat4=False, stabs_on=False, upto=12)
    mando(13, FILL_RUN, 1.0)
    clock(13, "triplets", 0.55)
    T["acc_st"].add(TI.accordion(CHORD["A7b9"][1] + [A4], 3 * BEAT, 0.8, "master", seed=seed(), swell=0.6, attack=0.3),
                    t_of(13, 0), 1.0, -0.1)
    toms(13, [6, 7, 8, 9, 10, 11], 0.85)
    roll(13, 6, 6, 0.6)

    # ============================== HYPNOTIC  (bars 15-21, 24.71-37.06)
    section(14, "hypnotic", "the orbit (4 against 3), the hook head slipping by semitones, the clock losing its "
                            "triplet: the patient's perception deteriorates")
    cue(14, "HYPNOTIC: mandolin orbit (4-note cell against the triplet beat), slipping hook head on accordion")
    accent(t_of(14, 0), "section", "hypnotic section", 0.9)
    boom(14, 0, 0.6); bell(14, 0, "D4", 0.6)
    keys = {14: "Dm", 15: "Eb", 16: "Dm2", 17: "Cdim", 18: "Gm", 19: "A7"}
    drowsy = {14: [(0, 12, A5, "acc")], 15: [(0, 6, G5, "acc"), (6, 6, Bb5, "")], 16: [(0, 12, A5, "acc")],
              17: [(0, 6, Bb5, "acc"), (6, 6, G5, "")], 18: [(0, 6, Bb5, "acc"), (6, 6, G5, "")],
              19: [(0, 6, A5, "acc"), (6, 6, Cs6, "")]}
    for b in range(14, 20):
        groove(b, 0.95, light=(b < 16), castanet_beat4=(b % 2 == 1), stab_vel=0.5, stab_reg="musette")
        if b == 18:
            orbit(b, "Gm", 0.85, 0, 6); orbit(b, "Eb2", 0.85, 6, 12)
        else:
            orbit(b, keys[b], 0.85)
        hi, lo = SLIP[b]
        head = [(0, 3, hi, "acc"), (3, 2, lo, ""), (5, 1, hi, "")]
        acc_line(b, head, 0.85, log=False)
        vln_line("drowsy", b, drowsy[b], 0.8, log=False)
        if b in (14, 15):
            clock(b, "beats", 0.7)
        elif b in (16, 17):
            clock(b, "eighths", 0.7)
        else:
            clock(b, "eighths", 0.7)
            clock(b, "sixteenths", 0.35, trk="clock2", pan=-0.5)
    acc_line(16, [(6, 2, F5, "acc"), (8, 1, E5, ""), (9, 1, D5, ""), (10, 1, Cs5, ""), (11, 1, D5, "")], 0.8)
    acc_line(19, [(6, 1, Bb5, "acc"), (7, 1, A5, ""), (8, 1, G5, ""), (9, 1, F5, ""), (10, 1, E5, ""), (11, 1, Cs5, "")], 0.8)
    cue(15, "PHRYGIAN SLIP: the hook head jumps up a semitone to E-flat (Neapolitan chord)")
    cue(16, "back to D minor; the clock drifts into straight 8ths (2 against the band's 3)")
    cue(17, "the head on a tritone (E / Bb) over C#dim7; castanets")
    cue(18, "a second, faster clock joins in 16ths: time is racing")
    cue(19, "A7(b9): the accordion falls (Bb A G F E C#)")
    bell(16, 0, "F4", 0.4, pan=0.4)
    bell(18, 0, "G4", 0.45, pan=-0.4)
    toms(19, [9, 10, 11], 0.6)
    # bar 21: the build
    section(20, "build", "tremolo crescendo, tamburello roll, riser; a 3-tick freeze on beat 4")
    cue(20, "BUILD: mandolin + violins tremolo crescendo, accordion swell, tamburello roll, riser")
    kick(20, [0, 3, 6], 1.0)
    clap(20, (3,), 0.9)
    for s in range(0, 9):
        T["frame"].add(TI.sample("frameS", seed=seed()), t_of(20, s), 0.3 + 0.5 * s / 8, 0.15)
    T["mando"].add(TI.mandolin(A5, 9 * ST, 0.7, trem=True, seed=seed(), trem_cresc=0.8, chord=[A4, A5]), t_of(20, 0), 1.0, 0.0)
    vln_line("lead", 20, [(0, 6, Bb5, "acc"), (6, 3, A5, "")], 0.9)
    T["acc_st"].add(TI.accordion([Bb3, D4, F4, Bb4], 6 * ST, 0.6, "master", seed=seed(), swell=0.8), t_of(20, 0), 1.0, -0.1)
    T["acc_st"].add(TI.accordion([A3, Cs4, E4, G4, A4], 3 * ST, 0.85, "master", seed=seed(), swell=0.5), t_of(20, 6), 1.0, -0.1)
    bass(20, "drive", 1.0, 0, 9)
    roll(20, 0, 9, 0.8)
    riser(20, 0, 9, 0.8)
    clock(20, "triplets", 0.6, upto=3.0)
    gap(20, 9, 12, keep=("clock", "fx", "bells", "cym"), label="freeze")
    clock(20, "triplets", 1.15, frm=3.0)
    swell(21, 0, 0.5)
    cue(20, "FREEZE: three clock ticks alone (tick-tock-tick)", 9)

    # ============================== PEAK  (bars 22-27, 37.06-47.65)
    section(21, "peak", "the strongest dance: drive bass, the frenzy theme, violins' lament, everything moving")
    cue(21, "PEAK DROP: drive bass on every triplet, 'frenzy' theme (repeated-note tarantella), violin lament")
    accent(t_of(21, 0), "drop", "the biggest drop", 1.0)
    boom(21, 0, 1.0); crash(21, 0, 0.7); bell(21, 0, "D4", 0.8)
    lament = {21: [(0, 12, A5, "acc")], 22: [(0, 6, Bb5, "acc"), (6, 6, G5, "")], 23: [(0, 6, F5, "acc"), (6, 6, D6, "")],
              24: [(0, 6, Cs6, "acc"), (6, 6, E6, "")]}
    for i, b in enumerate(range(21, 25)):
        groove(b, 1.06, bass_kind="drive", stab_reg="master", stab_vel=0.7, castanet_beat4=True)
        mando(b, FRENZY[i], 1.0, thirds=0.0 if i < 2 else 0.55)
        acc_line(b, FRENZY[i], 0.5, tr=-12, register="musette", pan=-0.15)
        vln_line("lament", b, lament[b], 1.0)
        clock(b, "beats", 0.55)
    cue(22, "castanet rolls; the frenzy moves to G minor")
    cue(23, "a second mandolin joins in thirds (the Neapolitan duet)")
    bell(23, 0, "F4", 0.5, pan=0.35)
    cue(24, "A7: the violins climb to E6; tom fill")
    toms(24, [9, 10, 11], 0.75)
    # bars 26-27: the bass plays the hook with the band
    cue(25, "THE BASS PLAYS THE HOOK in unison with mandolin and accordion")
    accent(t_of(25, 0), "hook", "hook in unison with the bass", 0.9)
    for b, ph in ((25, H1), (26, H2)):
        groove(b, 1.06, bass_kind=None, stab_reg="master", stab_vel=0.7, castanet_beat4=(b == 25),
               upto=12 if b == 25 else 6)
        mando(b, ph, 1.0, thirds=0.5, upto=12 if b == 25 else 6)
        acc_line(b, ph, 0.75, upto=12 if b == 25 else 6, register="master")
        bass_notes(b, [(s, l, m - 36, True) for s, l, m, o in ph if b == 25 or s < 6], 1.0)
        vln_line("lead", b, skeleton(ph, 0), 0.8, upto=12 if b == 25 else 6)
        clock(b, "beats", 0.55, upto=4 if b == 25 else 2)
    gap(26, 6, 12, keep=("clock", "tshake", "fx", "bells", "cym"), label="freeze")
    clock(26, "beats", 1.1, frm=2.0)
    shake(26, 6, 0.5, 0.5)
    mando(26, [(10, 1, A4, ""), (11, 1, A4, "")], 1.0)
    riser(26, 3, 12, 0.6)
    swell(27, 0, 0.55)
    cue(26, "FREEZE: half a bar of clock alone, then 'tick-tick' A4 A4 into the final hook", 6)

    # ============================== FINAL HOOK  (bars 28-34, 47.65-60.00)
    section(27, "final_hook", "the signature hook returns with everything: mandolins in thirds, accordion, "
                              "violins an octave up, bells, drive bass")
    cue(27, "RETURN OF THE HOOK: full band, violins an octave up, bell")
    accent(t_of(27, 0), "drop", "the hook returns at maximum energy", 1.0)
    boom(27, 0, 1.0); crash(27, 0, 0.75); bell(27, 0, "D4", 0.9)
    final = [(27, H1), (28, H2), (29, H3), (30, H4), (31, H1), (32, H2_CLIMB), (33, H3)]
    for b, ph in final:
        groove(b, 1.08, bass_kind="drive", stab_reg="master", stab_vel=0.72, castanet_beat4=(b % 2 == 0))
        mando(b, ph, 1.05, thirds=0.6 if b >= 29 else 0.0)
        acc_line(b, ph, 0.7, register="musette", pan=-0.12)
        vln_line("lead", b, skeleton(ph, 12), 1.0, frm=0)
        pad(b, 0, 12, 0.5)
        clock(b, "beats", 0.6)
    cue(28, "hook bar 2; castanet roll")
    cue(29, "the augmented second with mandolins in thirds")
    cue(30, "the frenzy run with the whole band")
    cue(31, "hook again: distant bell, a second tamburello layer")
    bell(31, 0, "A4", 0.7, pan=0.35)
    for b in (31, 32, 33):
        for s in range(12):
            T["tshake"].add(TI.sample("t_hit", seed=seed()), t_of(b, s) + 0.004, 0.22 if s % 3 else 0.35, -0.4)
    cue(32, "CLIMAX: the hook climbs to E6")
    cue(33, "the augmented second at full force; toms")
    toms(33, [9, 10, 11], 0.85)

    # ============================== RESOLUTION  (bars 35-36, 60.00-63.53) + the isolated tick
    section(34, "resolution", "a dramatic cadence Gm -> A7, the final D-minor hit, the bells ring out, one clock tick")
    cue(34, "CADENCE: Bb A G F | E F C# (tremolo, hanging on the leading tone), tutti hits on every beat")
    accent(t_of(34, 0), "section", "resolution", 0.9)
    groove(34, 1.1, bass_kind="drive", stab_reg="master", stab_vel=0.85, castanet_beat4=False)
    mando(34, CAD, 1.08, thirds=0.6)
    acc_line(34, CAD, 0.8, register="master")
    vln_line("lead", 34, [(0, 6, Bb5, "acc"), (6, 3, A5, ""), (9, 3, Cs6, "")], 1.0)
    pad(34, 0, 12, 0.6)
    clock(34, "beats", 0.6)
    toms(34, [6, 7, 8, 9, 10, 11], 0.9)
    roll(34, 6, 6, 0.8)
    # the final hit
    cue(35, "FINAL HIT: D minor, low bell, boom; everything rings out")
    accent(t_of(35, 0), "final", "final D-minor hit", 1.0)
    kick(35, [0], 1.15); boom(35, 0, 1.1); crash(35, 0, 0.6); bell(35, 0, "D4", 1.0); bell(35, 0, "D5", 0.45, pan=0.4)
    T["mando"].add(TI.mandolin(D5, 1.6, 1.0, trem=True, seed=seed(), chord=[D4, A4, D5], ring=0.5), t_of(35, 0), 1.0, 0.0)
    MELODY.append(dict(time=round(t_of(35, 0), 4), dur=1.6, midi=D5, note="D5", bar=36, step=0,
                       instrument="mandolin (final)", tremolo=True))
    ev("melody_note", t_of(35, 0))
    T["acc_st"].add(TI.accordion([D3, A3, D4, F4, A4, D5], 1.3, 0.9, "master", seed=seed(), release=0.4),
                    t_of(35, 0), 1.0, -0.1)
    for i, m in enumerate([D4, A4, D5, F5]):
        VPAD[f"end{i}"].append((t_of(35, 0), 1.9, m, 0.9))
    bass_notes(35, [(0, 9, D2, False)], 1.1)
    T["tamb"].add(TI.sample("t_big", seed=seed()), t_of(35, 0), 0.8, 0.2)
    cast(35, 0, 0.8, roll_=3)
    # the isolated tick
    T["clock"].add(TI.clock("tick", 0.6, seed=seed()), FINAL_TICK, 1.0, 0.0)
    ev("clock_tick", FINAL_TICK)
    ev("final_tick", FINAL_TICK)
    accent(FINAL_TICK, "final_tick", "the isolated clock tick (silence around it) = the loop point", 1.0)
    CUES.append(dict(time=round(FINAL_TICK, 4), bar=37, step=0, text="ONE ISOLATED CLOCK TICK (loop point)"))
    render_voices()
    return T


def render_voices():
    """render the continuous parts: violins (per part, phrase-continuous) and the bass line"""
    for part, notes in VLN.items():
        notes = sorted(notes)
        t0 = notes[0][0]
        rel = [(t - t0, d, m, v) for t, d, m, v in notes]
        total = rel[-1][0] + rel[-1][1] + 0.3
        players = 6 if part in ("lament",) else 4
        x = TI.violins(rel, total, players=players, vel=1.0, seed=hash(part) % 997, vib=22,
                       octave_lo=(part == "lament"), accent=0.18)
        T["vln"].add(x, t0, 1.0)
    for part, notes in VPAD.items():
        notes = sorted(notes)
        t0 = notes[0][0]
        rel = [(t - t0, d, m, v) for t, d, m, v in notes]
        total = rel[-1][0] + rel[-1][1] + 0.3
        x = TI.violins(rel, total, players=2, vel=1.0, seed=(hash(part) % 991) + 7, vib=16, accent=0.1, force=0.26)
        T["vln_pad"].add(x, t0, 1.0)
    if BASSN:
        notes = sorted(BASSN)
        t0 = notes[0][0]
        rel = [(t - t0, d, m, v, sl) for t, d, m, v, sl in notes]
        total = rel[-1][0] + rel[-1][1] + 0.4
        x = Y.slide_bass(rel, total, vel=1.0, glide_ms=22, bright=1.0, sub_level=0.9, drive=1.5)
        T["bass"].add(x, t0, 1.0)
