"""VCSL (CC0) percussion for THE 10 PLAGUES OF EGYPT.

Real recorded hand drums carry most of the Egyptian identity of the groove, so the darbuka, the frame drum
(duff/bendir), the tambourine (our riq jingles), the solo claps and the timpani come from VCSL.  Every hit is
resampled 44.1 -> 48 kHz, onset-trimmed and peak-normalised; hits whose main transient is late (flams) keep the
offset so the MAIN stroke lands on the grid.

Darbuka files (measured, not trusted by name):
  type 1  doum   - low head centre, ~140 Hz, long ring (0.75 s)
  type 2  tek    - rim, 730/1080/1200 Hz, short (0.2 s)
  type 3  ka     - rim with the weaker hand, softer, 740 Hz
  type 4  slap   - grace + slap ~20 ms later (143 + 470 Hz)
  type 5  flam   - two quick grace strokes then the main stroke ~42 ms later
"""
import os
import glob
import pickle
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR

VCSL = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
CACHE = os.environ.get("EGY_CACHE", os.path.expanduser("~/.cache/hms/egypt_cache"))
os.makedirs(CACHE, exist_ok=True)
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
    x = x.mean(axis=1) if mono else x
    _mem[key] = x
    return x


def onset_trim(x, thr=0.03, pre=0.0008):
    a = np.abs(x if x.ndim == 1 else x.max(axis=1))
    i = int(np.argmax(a > thr * a.max()))
    i = max(0, i - int(pre * SR))
    y = x[i:].copy()
    k = min(len(y), int(0.0005 * SR))
    if k > 1:
        w = np.linspace(0, 1, k)
        y[:k] = (y[:k].T * w).T
    return y


def main_offset(x, frac=0.6):
    """time (s) of the main transient: the first point where the 1 ms envelope reaches frac of its maximum."""
    a = np.abs(x)
    e = np.convolve(a, np.ones(48) / 48, "same")
    return float(np.argmax(e > frac * e.max())) / SR


def _fade_tail(x, keep, fade=0.05):
    n = min(len(x), int(keep * SR))
    y = x[:n].copy()
    f = min(n, int(fade * SR))
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


class Kit:
    """a family of hits: dict name -> list of (audio, offset) round robins, per velocity layer."""

    def __init__(self):
        cp = os.path.join(CACHE, "kit_v1.pkl")
        if os.path.exists(cp):
            with open(cp, "rb") as f:
                self.h = pickle.load(f)
            return
        h = {}
        D = os.path.join(VCSL, "Membranophones/Struck Membranophones/Darbuka")
        names = {1: "doum", 2: "tek", 3: "ka", 4: "slap", 5: "flam"}
        for k, nm in names.items():
            for vl in (1, 2):
                L = []
                for p in sorted(glob.glob(os.path.join(D, f"Darbuka_{k}_hit_vl{vl}_rr*.wav"))):
                    x = onset_trim(load(p))
                    x = _fade_tail(x, 0.9 if nm == "doum" else 0.45)
                    off = main_offset(x) if nm in ("slap", "flam") else 0.0
                    L.append((x / (np.abs(x).max() + 1e-9), off))
                h[f"darb_{nm}_{vl}"] = L
        F = os.path.join(VCSL, "Membranophones/Struck Membranophones/Frame Drum")
        for nm, pat in (("duff_dum", "HDrumL_Hit_v3_*.wav"), ("duff_mute", "HDrumL_HitMuted_v3_*.wav"),
                        ("duff_hi", "HDrumS_HitMuted_v3_*.wav"), ("duff_hi_open", "HDrumS_Hit_v3_*.wav")):
            L = []
            for p in sorted(glob.glob(os.path.join(F, pat))):
                x = _fade_tail(onset_trim(load(p)), 0.9)
                L.append((x / (np.abs(x).max() + 1e-9), 0.0))
            h[nm] = L
        T = os.path.join(VCSL, "Idiophones/Struck Idiophones")
        L = []
        for p in sorted(glob.glob(os.path.join(T, "Tambourine 1/Tamb1_Hit_*.wav")) +
                        glob.glob(os.path.join(T, "Tambourine 2/Tamb2_Hit_*.wav"))):
            x = _fade_tail(onset_trim(load(p), thr=0.08), 0.45)
            L.append((x / (np.abs(x).max() + 1e-9), main_offset(x, 0.5)))
        h["tamb_hit"] = L
        L = []
        for p in sorted(glob.glob(os.path.join(T, "Tambourine 1/Tamb1_Shake_*.wav")) +
                        glob.glob(os.path.join(T, "Tambourine 2/Tamb2_Shake_*.wav"))):
            x = _fade_tail(onset_trim(load(p), thr=0.08), 0.4)
            L.append((x / (np.abs(x).max() + 1e-9), main_offset(x, 0.5)))
        h["tamb_shake"] = L
        L = []
        for p in sorted(glob.glob(os.path.join(T, "Claps/SoloClap_vl*.wav"))):
            x = _fade_tail(onset_trim(load(p), thr=0.1), 0.3)
            L.append((x / (np.abs(x).max() + 1e-9), 0.0))
        h["clap"] = L
        L = []
        for p in sorted(glob.glob(os.path.join(T, "Finger Cymbals/*.wav"))):
            x = _fade_tail(onset_trim(load(p), thr=0.1), 1.2, 0.6)
            L.append((x / (np.abs(x).max() + 1e-9), 0.0))
        h["sagat"] = L
        P = os.path.join(VCSL, "Membranophones/Struck Membranophones")
        for nm, pat in (("timp", "Timpani 1/*.wav"), ("bassdrum", "Bass Drum 1/*.wav")):
            L = []
            for p in sorted(glob.glob(os.path.join(P, pat)))[:24]:
                x = _fade_tail(onset_trim(load(p), thr=0.05), 2.0, 0.5)
                L.append((x / (np.abs(x).max() + 1e-9), 0.0, os.path.basename(p)))
            h[nm] = L
        self.h = h
        with open(cp, "wb") as f:
            pickle.dump(h, f)

    def hit(self, name, rr=0):
        L = self.h[name]
        q = L[rr % len(L)]
        return q[0], q[1]


_kit = None


def kit():
    global _kit
    if _kit is None:
        _kit = Kit()
    return _kit
