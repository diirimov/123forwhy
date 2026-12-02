"""
Sample library access (VCSL, CC0: https://github.com/sgossner/VCSL).

Every sample is loaded as mono or stereo float64 at 48 kHz and trimmed to its onset.
"""
import os, re, glob, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR

VCSL = os.environ.get("VCSL_DIR", "/tmp/claude-0/-home-user-123forwhy/e0402a19-ab95-513d-84ae-ef6fe2d185cb/scratchpad/vcsl")   # git clone https://github.com/sgossner/VCSL
CACHE_DIR = os.environ.get("GODS_CACHE", os.path.join(os.path.dirname(VCSL), "gods2_cache"))
os.makedirs(CACHE_DIR, exist_ok=True)

_mem = {}


def load(path, mono=True):
    key = (path, mono)
    if key in _mem:
        return _mem[key]
    x, sr = sf.read(path, always_2d=True)
    x = x.astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = signal.resample_poly(x, SR // g, sr // g, axis=0)
    if mono:
        x = x.mean(axis=1)
    _mem[key] = x
    return x


def onset_trim(x, thr=0.02, pre=0.002):
    a = np.abs(x if x.ndim == 1 else x.max(axis=1))
    i = int(np.argmax(a > thr * a.max()))
    i = max(0, i - int(pre * SR))
    return x[i:]


NOTE_RE = re.compile(r"_([A-G]#?)(\d)_")
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def name_midi(fname):
    m = NOTE_RE.search(os.path.basename(fname))
    if not m:
        return None
    return 12 * (int(m.group(2)) + 1) + PC[m.group(1)]


# --------------------------------------------------------------------------- unpitched kits
def kit(pattern, mono=False, trim=0.02):
    paths = sorted(glob.glob(os.path.join(VCSL, pattern)))
    out = []
    for p in paths:
        x = load(p, mono=mono)
        x = onset_trim(x, trim, pre=0.001)
        out.append(x)
    return out


