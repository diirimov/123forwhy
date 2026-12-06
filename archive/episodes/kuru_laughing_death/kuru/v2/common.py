"""
KURU V2 (DARK JUNGLE DANCE) -- shared clock, track buses and links to the V1 engine (../source: dsp, samples,
instruments are reused unchanged; V1 itself is not touched).

Clock: 140 BPM, 4/4, 16th grid with a light shuffle; 38 bars + ring-out = 67.593 s (same length as the film).
"""
import os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "source"))
import dsp as D            # noqa: E402
from dsp import SR         # noqa: E402

VCSL = os.environ.get("VCSL_DIR", "/home/user/sgossner/vcsl")
CACHE = os.environ.get("KURU_CACHE", "/tmp/claude-0/-home-user-123forwhy/c201df70-f566-5698-a5d8-93cbb425d491/scratchpad/kuru_cache")
os.makedirs(CACHE, exist_ok=True)
LAUGH_DIR = os.path.join(HERE, "laughs_src")

BPM = 140.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 38
TOTAL = 67.593                      # = the film's length (38 bars + 2.45 s ring-out)
SWING = 0.535
N = int(round(TOTAL * SR)) + SR


def ts(gs):
    """time (s) of global 16th index gs (float ok); off-16ths are pushed late by the shuffle"""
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
SPEC = {}            # name -> (pan, gain_db)
EVENTS = []          # (t, kind, label, strength)
SECTIONS = []        # (bar, name, description)
KICKS = []
BACKBEAT = []
LAUGH_HITS = []      # onsets of laugh chops (for ducking the flute a touch)


def track(name, pan=0.0, gain_db=0.0):
    if name not in T:
        T[name] = np.zeros((N, 2))
    SPEC[name] = (pan, gain_db)


def add(name, x, t, pan=None, gain=1.0):
    if name not in T:
        track(name)
    if t < 0:
        if t > -0.012:
            t = 0.0
        else:
            x = x[int(-t * SR):]
            t = 0.0
    p = SPEC[name][0] if pan is None else pan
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


def reset():
    T.clear(); SPEC.clear(); EVENTS.clear(); SECTIONS.clear(); KICKS.clear(); BACKBEAT.clear(); LAUGH_HITS.clear()


_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
       "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]
