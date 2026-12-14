"""
THE DEAD QUEEN'S DANCE (1863) -- shared clock, track buses, event log.

Clock: 142 BPM, 4/4, 16th grid with a light salegy-style shuffle on the off-16ths.
38 bars (64.225 s) + ring-out -> 65.0 s.  Beat i is at exactly i * 60/142 s (swing moves only off-16ths).
"""
import os
import numpy as np
import dsp as D
from dsp import SR

HERE = os.path.dirname(os.path.abspath(__file__))
VCSL = os.environ.get("VCSL_DIR", "/home/user/sgossner/vcsl")
CACHE = os.environ.get("DQ_CACHE", "/tmp/dq_cache")
os.makedirs(CACHE, exist_ok=True)

BPM = 142.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 38
LOOP_POINT = NBARS * BAR            # 64.225 s: the downbeat that loops back to bar 1
TOTAL = 65.0
SWING = 0.53
N = int(round(TOTAL * SR)) + 2 * SR


def ts(gs):
    """time (s) of global 16th index gs (float ok); odd 16ths are pushed slightly late (shuffle)"""
    gs = float(gs)
    pair = np.floor(gs / 2)
    r = gs - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def at(bar, step=0.0):
    return bar * 16 + step


def bt(bar, step=0.0):
    return ts(at(bar, step))


# ============================================================================ tracks
T = {}
SPEC = {}            # name -> pan
EVENTS = []          # (t, kind, label, strength)
SECTIONS = []        # (bar, name, description)
KICKS = []
SNARES = []
HOOKS = []           # (t, label)  onsets of the signature melody phrases


def track(name, pan=0.0):
    if name not in T:
        T[name] = np.zeros((N, 2))
    SPEC[name] = pan


def add(name, x, t, pan=None, gain=1.0):
    if name not in T:
        track(name)
    if t < 0:
        if t > -0.012:
            t = 0.0
        else:
            x = x[int(-t * SR):]
            t = 0.0
    p = SPEC[name] if pan is None else pan
    x = D.pan(x, p) if x.ndim == 1 else x
    i = int(round(t * SR))
    if i >= N or len(x) == 0:
        return
    m = min(len(x), N - i)
    T[name][i:i + m] += x[:m] * gain


def ev(t, kind, label, strength=1):
    EVENTS.append((round(float(t), 4), kind, label, strength))


def section(bar, name, desc):
    SECTIONS.append((bar, name, desc))


_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
       "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11, "B#": 12}


def n(s):
    """note name -> midi ('G#5', 'B#4' = C5)"""
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]
