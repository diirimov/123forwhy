"""
FORGOTTEN GODS -- score and arrangement.

    114 BPM, 4/4, swung 16ths (58 %), F# minor -> G# minor for the last statement.
    No four-on-the-floor: the kick lands on 1 and 3; the BASS is a pitched log drum that slides.
    The hook is played on the mbira dzaVadzimu ("mbira of the ancestral spirits") and ANSWERED by
    the log drum: a call-and-response between the oldest keys in Africa and the deepest drum.

THE HOOK ("Who Remembers?") -- 16th grid, three rising 'da-da-DUM' cells and a falling answer:

    bar 1  F#m9    C#5 E5 F#5-  | E5 F#5 A5-  | G#5 F#5 E5- | C#5 E5---
    bar 2  Dmaj9   C#5 E5 F#5-  | E5 F#5 C#6- | B5  A5  F#5- | (log drum answers)
    bar 3  Bm9     = bar 1
    bar 4  C#7b9   C#5 E#5 G#5- | E#5 G#5 B5- | A5 G#5 F#5 E#5 | F#5---   (suspended: loops back)

Harmony is a real progression (i - VI - iv - V7b9), not a drone; the 'lift' moves to the relative
major side (Dmaj9 - E6/9 - C#m7 - C#7b9) under a saxello melody built from the hook's own cell.
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import voices as Vc
import samples as S

BPM = 114.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
SWING = 0.58
NBARS = 29
FINAL_T = 29 * BAR
END = FINAL_T + 2.1
N = int(round((END + 1.0) * SR))
NOUT = int(round(END * SR))

# ------------------------------------------------------------------ pitches
Fs1, Gs1, A1, B1, Cs2, D2, E2, Fs2 = 30, 32, 33, 35, 37, 38, 40, 42
Fs4, Gs4, A4, B4, Cs5, D5, E5, Es5, Fs5, Gs5, A5, B5, Cs6, D6 = 66, 68, 69, 71, 73, 74, 76, 77, 78, 80, 81, 83, 85, 86

# chords: root (log drum register) + vibes voicing + chord tones for the kutsinhira ostinato
CH = {
    "F#m9":  (Fs1 + 12, [57, 61, 64, 68], [54, 61, 57, 64]),
    "Dmaj9": (D2, [57, 61, 64, 66], [50, 57, 54, 61]),
    "Bm9":   (B1, [57, 61, 62, 66], [47, 54, 50, 57]),
    "C#7b9": (Cs2, [59, 62, 65, 68], [49, 56, 53, 59]),
    "E69":   (E2, [56, 59, 64, 66], [52, 59, 56, 61]),
    "C#m7":  (Cs2, [56, 59, 64, 68], [49, 56, 52, 59]),
}
PROG = ["F#m9", "Dmaj9", "Bm9", "C#7b9"]
LIFT = ["Dmaj9", "E69", "C#m7", "C#7b9"]

# ------------------------------------------------------------------ the hook: (step, len, midi, accent)
H1 = [(0, 1, Cs5, 0.9), (1, 1, E5, 0.8), (2, 2, Fs5, 1.0), (4, 1, E5, 0.85), (5, 1, Fs5, 0.8), (6, 2, A5, 1.0),
      (8, 1, Gs5, 0.9), (9, 1, Fs5, 0.8), (10, 2, E5, 0.95), (12, 1, Cs5, 0.85), (13, 3, E5, 0.9)]
H2 = [(0, 1, Cs5, 0.9), (1, 1, E5, 0.8), (2, 2, Fs5, 1.0), (4, 1, E5, 0.85), (5, 1, Fs5, 0.8), (6, 2, Cs6, 1.05),
      (8, 1, B5, 0.9), (9, 1, A5, 0.8), (10, 2, Fs5, 0.95)]
H4 = [(0, 1, Cs5, 0.9), (1, 1, Es5, 0.8), (2, 2, Gs5, 1.0), (4, 1, Es5, 0.85), (5, 1, Gs5, 0.8), (6, 2, B5, 1.0),
      (8, 1, A5, 0.9), (9, 1, Gs5, 0.85), (10, 1, Fs5, 0.85), (11, 1, Es5, 0.85), (12, 4, Fs5, 1.0)]
HOOK = [H1, H2, H1, H4]

# the log drum's own lines (step, len, interval-from-root or absolute, vel, glide)
LOG_A = [(0, 3, 0, 1.0, None), (3, 2, 12, 0.8, 0), (6, 1, 7, 0.7, None), (10, 2, 12, 0.85, 7),
         (13, 1, 10, 0.75, None), (14, 2, 12, 0.9, None)]
LOG_B = [(0, 3, 0, 1.0, None), (3, 1, 0, 0.7, None), (6, 2, 12, 0.85, 7), (10, 1, 7, 0.8, None),
         (11, 1, 10, 0.8, None), (12, 2, 12, 0.95, 15), (14, 2, 7, 0.85, 0)]
# answer to H2's gap (steps 12-15): the log drum 'speaks' the hook's cell back, two octaves down
LOG_ANS = [(0, 3, 0, 1.0, None), (3, 2, 12, 0.8, 0), (6, 2, 7, 0.75, None), (12, 1, 7, 0.95, None),
           (13, 1, 10, 0.9, None), (14, 2, 12, 1.0, None)]
LOG_HALF = [(0, 6, 0, 1.0, -2), (6, 2, 12, 0.8, None), (8, 6, 7, 0.95, 5), (14, 2, 12, 0.85, None)]

# saxello melody over LIFT (step, len, midi, opts)
SAX_LIFT = [
    [(0, 1, E5, {}), (1, 1, Fs5, {"slur": 1}), (2, 6, A5, {"scoop": -140, "vib": 25}), (8, 2, Gs5, {}),
     (10, 2, Fs5, {"slur": 1}), (12, 4, E5, {"fall": -60})],
    [(0, 1, E5, {}), (1, 1, Fs5, {"slur": 1}), (2, 6, B5, {"scoop": -140, "vib": 25}), (8, 2, A5, {}),
     (10, 2, Gs5, {"slur": 1}), (12, 4, Fs5, {"vib": 20})],
    [(0, 2, Gs5, {}), (2, 2, E5, {"slur": 1}), (4, 4, Cs5, {"vib": 22}), (8, 2, B4, {}), (10, 2, Cs5, {"slur": 1}),
     (12, 4, E5, {"scoop": -100})],
    [(0, 3, Es5, {"scoop": -80}), (3, 1, Gs5, {"slur": 1}), (4, 2, B5, {"slur": 1}), (6, 2, D6, {"scoop": -60}),
     (8, 4, Cs6, {"vib": 28}), (12, 2, B5, {}), (14, 2, Gs5, {"bend_to": -1})],
]
# saxello counter-line for the final statement (over PROG, transposed with it)
SAX_FINAL = [
    [(0, 6, A5, {"scoop": -120, "vib": 22}), (6, 2, Gs5, {"slur": 1}), (8, 4, Fs5, {"vib": 18}), (12, 4, E5, {"slur": 1})],
    [(0, 6, Fs5, {"scoop": -120, "vib": 22}), (6, 2, E5, {"slur": 1}), (8, 8, Cs6, {"scoop": -150, "vib": 26})],
    [(0, 6, D6, {"scoop": -100, "vib": 24}), (6, 2, Cs6, {"slur": 1}), (8, 4, B5, {}), (12, 4, A5, {"slur": 1})],
    [(0, 4, Gs5, {"vib": 20}), (4, 4, B5, {"slur": 1}), (8, 4, D6, {"scoop": -80}), (12, 4, Cs6, {"vib": 28, "fall": -40})],
]


# ------------------------------------------------------------------ grid
def t_of(bar, step=0.0, swing=True):
    st = float(step)
    if swing:
        whole = np.floor(st); fr = st - whole
        if int(whole) % 2 == 1:
            st = whole + (SWING - 0.5) * 2 + fr * (1 - (SWING - 0.5) * 2)
    return bar * BAR + st * S16


def hum(sd=0.003):
    return D.rng().normal(0, sd)


class Track:
    def __init__(self, name):
        self.buf = np.zeros((N, 2))

    def add(self, x, t, gain=1.0, pan=0.0):
        if x.ndim == 1:
            x = D.pan(x, pan)
        elif pan:
            x = x * np.array([np.sqrt(1 - max(0, pan)), np.sqrt(1 + min(0, pan))])
        i = max(0, int(round(t * SR)))
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["mbira", "mbira2", "kalimba", "vibes", "bowed", "balafon", "sax", "log", "kick", "cajon", "cabasa",
         "guiro", "ocean", "fx"]
T = {}
SECTIONS, CUES, MELODY, KICKS, STOPS = [], [], [], [], []
EVENTS = defaultdict(list)
LOGNOTES = []          # (t_abs, dur, midi, vel, glide)
SAXPH = []             # (t0, notes_rel, total, vel)
TR = np.zeros(NBARS + 2, dtype=int)


def reset():
    T.clear()
    for L in (SECTIONS, CUES, MELODY, KICKS, STOPS, LOGNOTES, SAXPH):
        L.clear()
    EVENTS.clear()
    D.reseed(1934)      # 1934: the year the last Manichaean texts of Turfan were first published in full
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step, False), 4), bar=bar + 1, text=text))


# ------------------------------------------------------------------ kits
KIT = {}


def kits():
    if KIT:
        return KIT
    Q = "Idiophones/Struck Idiophones/"
    K = S.kit
    KIT["slap"] = K(Q + "Cajon/Cajon_hit1_f*.wav") + K(Q + "Cajon/Cajon_hit1_fff*.wav")
    KIT["ghost"] = K(Q + "Cajon/Cajon_hit2_mp*.wav") + K(Q + "Cajon/Cajon_hit2_pp*.wav")
    KIT["tone"] = K(Q + "Cajon/Cajon_hit3_f*.wav")
    KIT["cab"] = K(Q + "Cabasa/Cabasa1_Hit_*.wav")
    KIT["cab_rub"] = K(Q + "Cabasa/Cabasa1_Rub_v2_*.wav")
    KIT["guiro_s"] = K(Q + "Guiro/Legacy/guiro_short*.wav")
    KIT["guiro_l"] = K(Q + "Guiro/Legacy/guiro_long*.wav") + K(Q + "Guiro/Legacy/gurio_long4.wav")
    KIT["guiro_hit"] = K(Q + "Guiro/Guiro_Hit_*.wav")
    KIT["ocean"] = K("Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_*.wav")
    for k, v in KIT.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        KIT[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return KIT


def hit(trk, kitname, t, vel=1.0, pan=0.0, dur=None, idx=None, lpf=None):
    Kt = kits()[kitname]
    x = Kt[D.rng().integers(len(Kt)) if idx is None else idx % len(Kt)]
    if dur is not None:
        n = min(len(x), int(dur * SR))
        x = x[:n].copy()
        r = min(n, int(0.02 * SR))
        x[-r:] *= np.linspace(1, 0, r)[:, None] if x.ndim == 2 else np.linspace(1, 0, r)
    if lpf:
        x = D.lp(x, lpf)
    T[trk].add(x, t + hum(0.0015), vel * D.rng().uniform(0.92, 1.04), pan)


# ------------------------------------------------------------------ parts
def hook(bar, k, vel=1.0, trk="mbira", pan=-0.1, kal=0.0, octave=0, upto=16, frm=0, delay_steps=0.0, log=True):
    tr = TR[bar] + octave
    for i, (s, l, m, a) in enumerate(HOOK[k % 4]):
        if s >= upto or s < frm:
            continue
        mm = m + tr
        t = t_of(bar, s + delay_steps) + hum(0.002)
        ring = max(l * S16 * 1.6, 0.35)
        T[trk].add(Vc.mbira(mm, ring, vel * a, rr=i), t, 1.0, pan)
        if kal and l >= 2:
            T["kalimba"].add(Vc.kalimba(mm + 12, ring, kal * a, rr=i), t + 0.003, 1.0, 0.45)
        if log and trk == "mbira" and delay_steps == 0:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(l * S16, 4), midi=int(mm)))


def kutsinhira(bar, chord, vel=0.6, steps=(3, 7, 11, 15), upto=16):
    """the second mbira player: chord tones on the 'a' of every beat, interlocking with the hook"""
    tones = CH[chord][2]
    for i, s in enumerate(steps):
        if s < upto:
            m = tones[i % len(tones)] + TR[bar] + 12
            T["mbira2"].add(Vc.mbira(m, 0.5, vel, rr=i + 1, buzz=0.5), t_of(bar, s) + hum(0.002), 1.0, 0.45)


def mbira_rain(bar, chord, vel=0.55, upto=16):
    """lift texture: rolling 16th broken chord across two mbiras (left/right hocket)"""
    tones = CH[chord][2]
    seq = [tones[0] + 12, tones[2] + 12, tones[1] + 12, tones[3] + 12, tones[2] + 24, tones[1] + 12]
    for s in range(min(16, upto)):
        m = seq[s % len(seq)] + TR[bar]
        T["mbira2"].add(Vc.mbira(m, 0.35, vel * (1.0 if s % 4 == 0 else 0.7), rr=s, buzz=0.3), t_of(bar, s) + hum(0.002),
                        1.0, -0.5 if s % 2 else 0.5)


def vibes_chord(bar, chord, steps=(0,), dur_steps=6, vel=0.6, motor=0.35, art="soft"):
    for s in steps:
        for j, m in enumerate(CH[chord][1]):
            x = Vc.vibes(m + TR[bar], dur_steps * S16, vel * (0.85 if j == 0 else 1.0), art=art, motor=motor)
            T["vibes" if art == "soft" else "bowed"].add(x, t_of(bar, s) + j * 0.006, 1.0, (-0.35, -0.1, 0.15, 0.4)[j])
    EVENTS["chord"].append(round(t_of(bar, steps[0], False), 4))


def logline(bar, pattern, chord, vel=1.0, upto=16, frm=0):
    root = CH[chord][0] + TR[bar]
    for (s, l, iv, v, g) in pattern:
        if s >= upto or s < frm:
            continue
        LOGNOTES.append((t_of(bar, s), l * S16 * 0.9, root + iv, v * vel, None if g is None else root + g))
    EVENTS["log_bar"].append(round(t_of(bar, 0, False), 4))


def log_hook(bar, k, vel=1.0, upto=16):
    """the log drum plays the hook itself, three octaves down"""
    for (s, l, m, a) in HOOK[k % 4]:
        if s < upto:
            LOGNOTES.append((t_of(bar, s), l * S16 * 0.92, m - 36 + TR[bar], a * vel, None))


def kick(bar, steps=(0, 8), vel=1.0):
    if "k" not in KIT:
        kits()
        KIT["k"] = Vc.kick(1.0)
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(KIT["k"] * vel, t, 1.0, 0.0)
        KICKS.append(t); EVENTS["kick"].append(round(t, 4))


def cajon(bar, vel=1.0, ghosts=True, upto=16, slaps=(4, 12)):
    for s in slaps:
        if s < upto:
            hit("cajon", "slap", t_of(bar, s), vel, 0.08)
            EVENTS["slap"].append(round(t_of(bar, s), 4))
    if ghosts:
        for s, v in ((6, 0.35), (10, 0.3), (15, 0.4), (7, 0.2)):
            if s < upto:
                hit("cajon", "ghost", t_of(bar, s), vel * v, -0.15)


def cabasa(bar, vel=1.0, upto=16, frm=0, density=16):
    for s in range(frm, min(16, upto)):
        if density == 8 and s % 2:
            continue
        acc = (1.0 if s % 4 == 2 else 0.55 if s % 2 == 0 else 0.42)
        hit("cabasa", "cab", t_of(bar, s), vel * acc, 0.4 if s % 2 else 0.25, dur=0.18)


def guiro(bar, s=14, vel=1.0, long=False):
    hit("guiro", "guiro_l" if long else "guiro_s", t_of(bar, s), vel, -0.45, dur=(1.2 if long else 0.3))
    EVENTS["guiro"].append(round(t_of(bar, s), 4))


def ocean(bar, s=0, vel=1.0, dur=2.0):
    x = kits()["ocean"][bar % 3]
    n = min(len(x), int(dur * SR))
    y = D.fade(x[:n], dur * 0.5, dur * 0.4)
    T["ocean"].add(y, t_of(bar, s, False), vel, 0.0)
    EVENTS["ocean"].append(round(t_of(bar, s, False), 4))


def mbira_swell(bar, chord, vel=1.0, length=1.2):
    """a reversed mbira chord swelling INTO the downbeat (instead of a white-noise riser)"""
    tones = CH[chord][2]
    n = int(length * SR)
    acc = np.zeros(n)
    for j, m in enumerate(tones):
        y = Vc.mbira(m + 12 + TR[bar], length, 0.8, rr=j, buzz=0.6)[:n]
        acc[:len(y)] += y
    y = acc[::-1] * np.linspace(0, 1, n) ** 1.5
    T["fx"].add(D.haas(y, 9), t_of(bar, 0, False) - length, vel, 0.0)
    EVENTS["swell"].append(round(t_of(bar, 0, False) - length, 4))


def balafon_offbeats(bar, chord, vel=0.6, upto=16):
    tones = CH[chord][2]
    for i, s in enumerate((2, 6, 10, 14)):
        if s < upto:
            m = tones[0] + 24 + TR[bar] + (12 if i == 3 else 0)
            T["balafon"].add(Vc.balafon(m, 0.3, vel * (1.0 if i % 2 else 0.8), rr=i), t_of(bar, s), 1.0, 0.3)
            T["balafon"].add(Vc.balafon(m - 12, 0.3, vel * 0.5, rr=i + 1), t_of(bar, s) + 0.004, 1.0, -0.3)


def sax_phrase(bar, bars_notes, vel=1.0, tr=0):
    rel = []
    for b, notes in enumerate(bars_notes):
        for (s, l, m, o) in notes:
            rel.append((t_of(bar + b, s) - t_of(bar, 0, False), l * S16 * 0.96, m + tr + TR[bar + b], o))
    tot = len(bars_notes) * BAR + 0.5
    SAXPH.append((t_of(bar, 0, False), rel, tot, vel))


def stop(bar, s0, s1, kind="tape"):
    """'tape' = the whole band slows and drops in pitch (tape stop) between s0 and s1"""
    STOPS.append(dict(t0=t_of(bar, s0, False), t1=t_of(bar, s1, False), kind=kind))


def render_continuous():
    if LOGNOTES:
        LOGNOTES.sort(key=lambda q: q[0])
        t0 = 0.0
        rel = [(t - t0, d, m, v, g) for (t, d, m, v, g) in LOGNOTES]
        y = Vc.logdrum(rel, END + 0.2)
        T["log"].add(y, t0, 1.0, 0.0)
        EVENTS["log"] = [round(q[0], 4) for q in LOGNOTES]
    for i, (t0, notes, tot, vel) in enumerate(SAXPH):
        T["sax"].add(Vc.saxello(notes, tot, vel, seed=i), t0, 1.0, 0.12)


# ================================================================== arrangement
def groove(bar, k, chord, log=LOG_A, kal=0.0, vib=0.0, kutsi=0.0, cab=0.75, caj=1.0, kicks=(0, 8), upto=16):
    hook(bar, k, kal=kal, upto=upto)
    logline(bar, LOG_ANS if k % 4 == 1 else log, chord, upto=upto)
    kick(bar, [s for s in kicks if s < upto])
    cajon(bar, caj, upto=upto)
    cabasa(bar, cab, upto=upto)
    if vib:
        vibes_chord(bar, chord, steps=(0,), dur_steps=7, vel=vib)
        vibes_chord(bar, chord, steps=(10,), dur_steps=3, vel=vib * 0.8, motor=0.0)
    if kutsi:
        kutsinhira(bar, chord, kutsi, upto=upto)


def arrange():
    reset()
    kits()
    TR[22:] = 2                                     # final statement: up a whole tone (F#m -> G#m)

    # ---------------------------------------------------------------- 1-2: the hook at 0.000 s
    section(0, "hook", "the mbira hook from the first sample, the log drum answering; kick on 1 and 3")
    cue(0, "HOOK at 0.000 s: mbira 'da-da-DUM' x3 + log drum + kick")
    for b in range(2):
        groove(b, b, PROG[b], cab=0.6, caj=0.85, kutsi=0.0)
    cue(1, "the hook leaps to C#6; the LOG DRUM answers in the gap", 6)
    guiro(1, 14, 0.8)

    # ---------------------------------------------------------------- 3-10: the groove
    section(2, "groove", "full groove: kutsinhira second mbira interlocks, vibraphone chords, cabasa, cajon")
    cue(2, "second mbira interlocks on the 'a' of every beat; vibraphone chords")
    for b in range(2, 10):
        k = b - 2
        ch = PROG[k % 4]
        groove(b, k, ch, log=(LOG_A if k % 2 == 0 else LOG_B), kal=(0.55 if b >= 6 else 0.0),
               vib=0.5, kutsi=0.55, kicks=((0, 8, 14) if b % 4 == 3 else (0, 8)))
        if b % 2 == 1:
            guiro(b, 14, 0.75)
    cue(4, "chord turn to B minor; guiro scrape answers every second bar")
    cue(5, "C#7(b9): the 'ancient' half-step D over C# -- the hook hangs on F#", 8)
    cue(6, "KALIMBA sparkle doubles the long notes an octave up")
    hit("cajon", "tone", t_of(7, 14), 0.9, 0.0)
    hit("cajon", "tone", t_of(7, 15), 0.8, 0.0)
    cue(7, "cajon bass-tone pickup", 14)
    cue(8, "the hook's third pass: everything interlocks")
    for s in (12, 13, 14, 15):
        hit("cajon", "slap" if s % 2 == 0 else "ghost", t_of(9, s), 0.9 if s % 2 == 0 else 0.6, 0.1)
    mbira_swell(10, LIFT[0], 0.7)
    cue(9, "cajon fill + a reversed mbira chord swells into the lift", 12)

    # ---------------------------------------------------------------- 11-14: the lift (saxello)
    section(10, "lift", "the relative-major lift: a saxello sings a melody grown from the hook's cell; mbiras rain")
    cue(10, "LIFT: Dmaj9 - E6/9 - C#m7 - C#7b9; SAXELLO melody (E-F#-A: the hook's cell, slowed)")
    sax_phrase(10, SAX_LIFT, 1.0)
    for i, b in enumerate(range(10, 14)):
        ch = LIFT[i]
        mbira_rain(b, ch, 0.5)
        logline(b, LOG_HALF if i < 3 else LOG_B, ch, 0.95)
        kick(b, (0, 8) if i < 3 else (0, 8, 11))
        cajon(b, 0.9, ghosts=True)
        cabasa(b, 0.7)
        vibes_chord(b, ch, steps=(0,), dur_steps=14, vel=0.45, motor=0.5)
    T["kalimba"].add(Vc.kalimba(Cs6 + 12, 1.5, 0.6), t_of(11, 6), 1.0, 0.5)
    cue(11, "kalimba star at C#7", 6)
    cue(12, "the sax descends into C#m7; log drum slides down a tone every half-bar")
    guiro(12, 12, 0.8, long=True)
    stop(13, 12, 16, "tape")
    cue(13, "TAPE STOP: the whole band winds down in pitch on beat 4...", 12)

    # ---------------------------------------------------------------- 15-18: log drum takes the hook
    section(14, "log_drum_hook", "the drop: the LOG DRUM plays the hook two octaves down; mbira and balafon answer")
    cue(14, "LOG DRUM DROP: the bass plays the hook; balafon octaves on the offbeats")
    for i, b in enumerate(range(14, 18)):
        ch = PROG[i]
        log_hook(b, i, 1.0)
        # mbira answers only the hook's long notes, an octave up, like an echo
        for (s, l, m, a) in HOOK[i]:
            if l >= 2:
                T["mbira"].add(Vc.mbira(m + 12, 0.5, 0.65 * a, rr=s), t_of(b, s + 1), 1.0, 0.35)
        balafon_offbeats(b, ch, 0.65)
        if i == 1:      # roles reversed: in the hook's gap the MBIRA now answers the log drum
            for j, (s, m) in enumerate(((12, Cs5), (13, E5), (14, Fs5))):
                T["mbira"].add(Vc.mbira(m + 12 * (s == 14), 0.5, 1.0, rr=j), t_of(b, s), 1.0, 0.0)
                T["kalimba"].add(Vc.kalimba(m + 12, 0.5, 0.6, rr=j), t_of(b, s) + 0.003, 1.0, 0.45)
            EVENTS["mbira_answer"].append(round(t_of(b, 12), 4))
        kick(b, (0, 8, 14) if i % 2 else (0, 6, 8))
        cajon(b, 1.0)
        cabasa(b, 0.8)
        kutsinhira(b, ch, 0.45)
        vibes_chord(b, ch, steps=(2, 10), dur_steps=2, vel=0.45, motor=0.0)
    guiro(15, 14, 0.85); guiro(17, 14, 0.85)
    cue(15, "roles reversed: the MBIRA answers the log drum (C#-E-F#)", 12)
    cue(16, "second half of the log-drum hook: the bass climbs to C#")
    cue(17, "the bass hook ends on the hanging F# over C#7", 8)
    ocean(17, 8, 0.7, 2.4)

    # ---------------------------------------------------------------- 19-22: the ancestors (canon)
    section(18, "ancestors", "the hook as a CANON of two mbiras a dotted-8th apart over bowed vibraphone; "
                             "the kick rests for two bars while the log drum keeps walking")
    cue(18, "THE ANCESTORS: the hook in canon (left mbira, then right mbira 3 sixteenths later); bowed vibes")
    for i, b in enumerate(range(18, 22)):
        ch = PROG[i]
        hook(b, i, vel=0.9, pan=-0.55)
        hook(b, i, vel=0.6, trk="mbira2", pan=0.6, delay_steps=3, octave=12 if i >= 2 else 0, log=False)
        vibes_chord(b, ch, steps=(0,), dur_steps=15, vel=0.9, art="bow", motor=0.0)
        logline(b, LOG_A if i % 2 == 0 else LOG_B, ch, 0.85 if i < 2 else 1.0)
        cabasa(b, 0.65 if i < 2 else 0.8)
        if i >= 2:
            kick(b, (0, 8) if i == 2 else (0, 4, 8, 12))
            cajon(b, 0.9)
        else:
            hit("cajon", "slap", t_of(b, 12), 0.6, 0.1)
    cue(20, "kick and cajon return; the canon's second voice jumps an octave up")
    cue(21, "kick on every beat for ONE bar only: the push into the key change")
    sax_phrase(20, [[(0, 16, Cs5, {"scoop": -200, "vib": 18, "v": 0.7})],
                    [(0, 8, Es5, {"vib": 22, "v": 0.85}), (8, 8, Gs5, {"slur": 1, "vib": 26, "v": 1.0})]], 0.9)
    guiro(21, 8, 0.9, long=True)
    for s in (12, 13, 14, 15):
        hit("cajon", "slap" if s in (12, 14) else "tone", t_of(21, s), 1.0, 0.0)
    mbira_swell(22, PROG[0], 0.85)

    # ---------------------------------------------------------------- 23-29: final statement in G# minor
    section(22, "final", "up a whole tone to G# minor: hook + saxello counter-line + kalimba + balafon + everything")
    cue(22, "KEY CHANGE to G# minor: hook + saxello counter-line + kalimba + balafon")
    sax_phrase(22, SAX_FINAL, 0.95)
    for i, b in enumerate(range(22, 26)):
        ch = PROG[i]
        groove(b, i, ch, log=(LOG_A if i % 2 == 0 else LOG_B), kal=0.6, vib=0.5, kutsi=0.5,
               kicks=(0, 8, 14) if i % 2 else (0, 8), cab=0.85)
        balafon_offbeats(b, ch, 0.45)
    cue(23, "the sax climbs to E (G#m key) over the hook's leap")
    guiro(23, 14, 0.85); guiro(25, 14, 0.85)
    cue(24, "the sax peaks on E6 over the iv chord")
    cue(25, "dominant D#7(b9); sax falls home", 8)
    section(26, "final_tag", "the hook's first two bars once more, then the dominant and the last hit")
    cue(26, "TAG: the hook again with everything (log drum, both mbiras, kalimba, balafon)")
    for i, b in enumerate(range(26, 29)):
        k = [0, 1, 3][i]
        ch = PROG[k]
        groove(b, k, ch, log=LOG_B, kal=0.7, vib=0.55, kutsi=0.55, kicks=(0, 8, 14) if i < 2 else (0, 8), cab=0.9)
        balafon_offbeats(b, ch, 0.55)
    sax_phrase(26, [[(0, 6, A5, {"scoop": -120, "vib": 22}), (6, 2, Gs5, {"slur": 1}), (8, 8, Fs5, {"vib": 20})],
                    [(0, 6, Fs5, {"scoop": -100, "vib": 22}), (6, 2, E5, {"slur": 1}), (8, 8, Cs6, {"scoop": -150, "vib": 26})],
                    [(0, 8, B5, {"vib": 22}), (8, 8, Cs6, {"slur": 1, "vib": 28})]], 1.0)
    cue(28, "last dominant: the hook hangs on its suspension...", 0)
    for s in (12, 13, 14, 15):
        hit("cajon", "slap" if s % 2 == 0 else "tone", t_of(28, s), 1.0, 0.0)
    guiro(28, 12, 0.9, long=True)

    # ---------------------------------------------------------------- the final hit (G# minor add9)
    ft = FINAL_T
    tr = TR[NBARS]
    LOGNOTES.append((ft, 0.9, Fs1 + 12 + tr, 1.0, Fs1 + tr))
    kick(NBARS, (0,), 1.0)
    hit("cajon", "slap", ft, 1.0, 0.0)
    for j, m in enumerate((Cs5, Fs5, A5, Cs6, Gs5)):
        T["mbira"].add(Vc.mbira(m + tr, 1.8, 0.9, rr=j), ft + j * 0.012, 1.0, (-0.4, -0.1, 0.2, 0.45, 0.0)[j])
    T["kalimba"].add(Vc.kalimba(Fs5 + 12 + tr, 1.8, 0.7), ft + 0.02, 1.0, 0.5)
    for j, m in enumerate(CH["F#m9"][1]):
        T["vibes"].add(Vc.vibes(m + tr, 1.8, 0.7, motor=0.45), ft + j * 0.008, 1.0, (-0.35, -0.1, 0.15, 0.4)[j])
    T["sax"].add(Vc.saxello([(0, 1.6, Fs5 + tr, {"scoop": -120, "vib": 26, "fall": -80})], 1.8, 0.9, seed=99), ft, 1.0, 0.12)
    ocean(NBARS, 0, 0.6, 2.0)
    EVENTS["final_hit"].append(round(ft, 4))
    CUES.append(dict(time=round(ft, 4), bar=NBARS + 1, text="FINAL HIT: G#m(add9) chord on mbira, kalimba, vibes, sax; "
                                                         "the log drum slides down an octave"))
    render_continuous()
    return T
