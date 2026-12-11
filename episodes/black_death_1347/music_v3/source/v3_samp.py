"""
THE BLACK DEATH V3 -- real plucked folk instruments from VCSL (CC0): folk harp, plucked psaltery, strumstick
(a fretted folk dulcimer), plus the soprano recorder via kwind.

House rule (CLAUDE.md §4): VCSL file names are not trusted for pitch. Every zone is measured (pYIN median over
the first stable 0.25 s after the attack), the octave is taken from the measurement, and every note is resampled
to the exact target pitch. Measurements are cached in ../work/cache.
"""
import glob
import os
import pickle
import re

import librosa
import numpy as np
import soundfile as sf

import kdsp as D
from kdsp import SR

VCSL_DIR = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "work", "cache")
os.makedirs(CACHE, exist_ok=True)

DEGRIT = {"strum": 16, "strum_soft": 16, "psaltery": 12, "harp": 10, "harp_soft": 10}   # dB on the residual


def degrit(x, att_db, f0=1800.0):
    """Vampire Epidemic's degrit() (engine/audio/vampire_degrit/render.py), mono: STFT median separation into
    sustained partials (median along time) and clean transients (median along frequency); the residual (fret
    squeak, pick scrape, zither jangle) above f0 is attenuated by att_db. Notes and attacks are untouched."""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = 10 ** (-att_db / 20)
    f, t, Z = stft(x, SR, nperseg=2048, noverlap=1536)
    M = np.abs(Z) + 1e-12
    H = median_filter(M, size=(1, 17))
    P = median_filter(M, size=(17, 1))
    K = np.minimum(np.maximum(H, P), M)
    R = M - K
    g = np.sqrt(K ** 2 + (a * R) ** 2) / M
    w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]
    g = 1 - w * (1 - g)
    _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
    return np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]


BANKS = {
    "harp": ("Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_*_v3_*.wav", "v3"),
    "harp_soft": ("Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_*_v2_*.wav", "v2"),
    "psaltery": ("Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/*.wav", ""),
    "strum": ("Chordophones/Composite Chordophones/Strumstick/Finger/*_vl3_*.wav", "vl3"),
    "organ8": ("Aerophones/Edge-blown Aerophones/Renaissance Organ/8'/*.wav", ""),
    "organ4": ("Aerophones/Edge-blown Aerophones/Renaissance Organ/4'/*.wav", ""),
    "strum_soft": ("Chordophones/Composite Chordophones/Strumstick/Finger/*_vl2_*.wav", "vl2"),
}
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
_cache = {}


def _label_midi(path):
    m = re.search(r"_([A-G])(#|b)?(-?\d)_", os.path.basename(path)) or \
        re.search(r"_([A-G])(#|b)?(-?\d)[._]", os.path.basename(path))
    if not m:
        return None
    pc = NAMES[m.group(1)] + (1 if m.group(2) == "#" else -1 if m.group(2) == "b" else 0)
    return 12 * (int(m.group(3)) + 1) + pc


def _measure(files, key):
    cp = os.path.join(CACHE, f"samp_{key}{'_dg' + str(DEGRIT[key]) if key in DEGRIT else ''}.pkl")
    if os.path.exists(cp):
        return pickle.load(open(cp, "rb"))
    zones = []
    for p in files:
        x, sr = sf.read(p, always_2d=True)
        m = x.mean(1)
        if sr != SR:
            m = librosa.resample(m, orig_sr=sr, target_sr=SR)
        a = np.abs(m)
        i0 = int(np.argmax(a > 0.05 * a.max()))
        m = m[max(0, i0 - int(0.001 * SR)):]
        lab = _label_midi(p) or 60
        if lab < 40:                       # below E2: never used as a melodic zone here
            continue
        seg = m[int(0.04 * SR):int(0.32 * SR)]
        fl = max(librosa.midi_to_hz(lab - 14), 40.0)
        fh = min(librosa.midi_to_hz(lab + 14), 4000)
        f0, vf, _ = librosa.pyin(seg, fmin=fl, fmax=fh, sr=SR, frame_length=4096)
        f = np.nanmedian(f0[vf]) if np.any(vf) else np.nanmedian(f0)
        if not np.isfinite(f):
            f = librosa.midi_to_hz(lab)
        mid = 69 + 12 * np.log2(f / 440)
        pk = float(np.abs(m[: int(0.05 * SR)]).max() + 1e-6)
        if key in DEGRIT:
            m = degrit(m, DEGRIT[key])
        zones.append(dict(path=p, x=m.astype(np.float32), midi=float(mid), label=lab, peak=pk))
    pickle.dump(zones, open(cp, "wb"))
    return zones


def bank(name):
    if name not in _cache:
        pat, _ = BANKS[name]
        files = sorted(glob.glob(os.path.join(VCSL_DIR, pat)))
        if not files:
            raise RuntimeError(f"no VCSL files for {name}: {pat} (VCSL_DIR={VCSL_DIR})")
        _cache[name] = _measure(files, name)
    return _cache[name]


def report(name):
    return [(os.path.basename(z["path"]), z["label"], round(z["midi"], 2)) for z in bank(name)]


def play(name, midi, dur, vel=1.0, damp=0.06, maxlen=None, rr=0):
    """resampled note: nearest measured zone (prefer shifting down), held for dur then damped (s)"""
    zones = bank(name)
    d = [abs(z["midi"] - midi) + (0.4 if z["midi"] < midi - 0.05 else 0.0) for z in zones]
    order = np.argsort(d)
    z = zones[int(order[min(rr, 1) if d[order[min(rr, 1)]] < d[order[0]] + 1.2 else 0])]
    ratio = 2 ** ((midi - z["midi"]) / 12)
    L = min(maxlen or 4.0, dur + damp * 6 + 0.02)
    n = int(L * SR)
    x = z["x"].astype(np.float64)
    y = D.resample_play(x, np.full(n, ratio))
    t = np.arange(len(y)) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / max(damp, 1e-3)))
    a = int(0.0008 * SR)
    env[:a] *= np.linspace(0, 1, a)
    return y * env * vel * (0.5 / z["peak"])
