"""
MEDIEVAL LEPROSY -- new instrument models for the three hook previews.

  kick(...)        layered dance kick: tuned sine body with a held "weight" stage, saturated for upper
                   harmonics (a phone can play 100-200 Hz, not 50), a short skin knock, the real attack of a
                   VCSL concert bass drum (high-passed, so only its felt-beater "thock" is used) and a click.
                   Deterministic per call (rr chosen by the caller's rng).
  fat_bass(...)    plucked synth bass: fixed-phase band-limited saw + square through a resonant low-pass whose
                   cutoff snaps open on every note and closes in ~70 ms (the "bounce"), clean sine sub under it,
                   saturation for audible harmonics. Phases are fixed, so every note of the same pitch and
                   velocity has the same level (an earlier synth with random phases varied 4-6 dB per note).
  Plucked(name)    VCSL plucked strings, every zone measured with pYIN and retuned (labels are not trusted):
                   'strum' (Strumstick, a fretted folk lute), 'psal' (plucked psaltery), 'harp' (folk harp),
                   'psal_spic' (bowed psaltery spiccato).
  pluck(...)       one note from a Plucked bank: nearest zone, resampled, damped at the note's end.
"""
import os, glob, pickle
import numpy as np
import soundfile as sf
import librosa
from scipy.signal import resample_poly

from hd_dsp import SR, butter, filt, svf_tv, midi_hz

VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")
CACHE = os.environ.get("LN_CACHE", os.path.expanduser("~/.cache/hms/leprosy_cache"))
os.makedirs(CACHE, exist_ok=True)


def _read(p):
    x, sr = sf.read(p, always_2d=True)
    x = x.mean(1)
    if sr != SR:
        x = resample_poly(x, SR, sr) if sr != 44100 else resample_poly(x, 160, 147)
    return x


def _trim(x, thr=0.04, pre=0.001):
    a = np.abs(x)
    i0 = int(np.argmax(a > thr * a.max()))
    return x[max(0, i0 - int(pre * SR)):]


# ============================================================================ kick
_BD = {}


def _bd_attacks():
    """real felt-beater attacks from the VCSL concert bass drum, high-passed (only the 'thock', no boom)"""
    if "a" not in _BD:
        fs = sorted(glob.glob(os.path.join(VCSL, "Membranophones/Struck Membranophones/Bass Drum 1/"
                                                 "BDrumNew_hit_v5_rr*_Sum.wav")))
        out = []
        for p in fs:
            x = _trim(_read(p))
            x = x[:int(0.06 * SR)]
            x = butter(x, "high", 900, order=4)
            x *= np.exp(-np.arange(len(x)) / (0.012 * SR))
            out.append(x / (np.abs(x).max() + 1e-9))
        _BD["a"] = out
    return _BD["a"]


def kick(vel=1.0, tune=52.0, rng=None, weight=1.0, punch=1.0, length=0.46, hold=0.045, beater=1.0):
    """tune: tail frequency in Hz (tune it to the key); weight scales the body decay; hold = flat 'weight' stage"""
    rng = rng or np.random.default_rng(0)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tune + (118.0 - tune) * np.exp(-t / 0.032) + 170.0 * np.exp(-t / 0.0045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    amp = np.minimum(t / 0.0006, 1.0)
    dec = np.where(t < hold, 1.0, np.exp(-(t - hold) / (0.15 * weight)))
    body = np.sin(ph) * amp * dec
    body = np.tanh(2.2 * body) / np.tanh(2.2)                 # 2nd/3rd harmonics: audible on small speakers
    # skin knock: a damped 140-170 Hz mode
    knock = np.sin(2 * np.pi * 158 * t) * np.exp(-t / 0.024) * 0.32 * punch
    y = body + knock
    # felt beater from a real drum + a tiny synthetic click for definition
    att = _bd_attacks()
    a = att[int(rng.integers(len(att)))]
    y[:len(a)] += a * 0.30 * beater * punch
    k = int(0.003 * SR)
    y[:k] += butter(rng.standard_normal(k), "band", [2500, 7000]) * np.exp(-np.arange(k) / (0.0007 * SR)) * 0.24 * punch
    fo = int(0.04 * SR)
    y[-fo:] *= np.linspace(1, 0, fo) ** 2
    return y * vel * 0.92


# ============================================================================ bass
def _bl_wave(ph, f, kind="saw", fmax=5200.0):
    """band-limited saw or square from fixed phase (additive)"""
    out = np.zeros_like(ph)
    kmax = int(fmax / max(f.max(), 1.0))
    for k in range(1, max(kmax, 1) + 1):
        if kind == "sq" and k % 2 == 0:
            continue
        out += np.sin(k * ph) / k
    return out * (0.55 if kind == "saw" else 0.8)


def fat_bass(midi, dur, vel=1.0, tone=1.0, pop=False, glide_from=None, glide_t=0.045, decay=None,
             reso=1.6, sq=0.45, sub=1.0, drive=1.5, env_t=0.075, suboct=0.0):
    n = int((dur + 0.025) * SR)
    t = np.arange(n) / SR
    f = np.full(n, float(midi_hz(midi)))
    if glide_from is not None:
        f0 = float(midi_hz(glide_from))
        k = np.clip(t / glide_t, 0, 1)
        f = f0 * (f[0] / f0) ** (1 - (1 - k) ** 2)
    f = f * (1 + 0.012 * np.exp(-t / 0.008))                 # tiny attack pitch blip = pluck
    ph = 2 * np.pi * np.cumsum(f) / SR
    osc = _bl_wave(ph, f, "saw") * (1 - sq) + _bl_wave(ph, f, "sq") * sq
    peak = (1700.0 if not pop else 2900.0) * tone * (0.55 + 0.45 * vel)
    fc = 110.0 + f * 1.4 + peak * np.exp(-t / (env_t * (1.3 if pop else 1.0)))
    y = svf_tv(osc, fc, reso, 0)
    y = np.tanh(drive * y) / np.tanh(drive)
    s = np.sin(ph) * sub + np.sin(ph / 2) * suboct
    out = 0.62 * y + 0.85 * s
    amp = np.minimum(t / 0.0025, 1) ** 2 * (0.86 + 0.14 * np.exp(-t / 0.09))
    if decay:
        amp *= np.exp(-t / decay)
    nd = int(dur * SR)
    if nd < n:
        amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.012)
    return out * amp * vel * 0.5


# ============================================================================ plucked strings (VCSL)
_PATS = {
    "strum": ("Chordophones/Composite Chordophones/Strumstick/Finger/*_vl{v}_*.wav", (70, 900)),
    "psal": ("Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/*.wav", (150, 1400)),
    "psal_spic": ("Chordophones/Zithers/Psaltery, Bowed and Plucked/Spiccato/*.wav", (150, 1400)),
    "harp": ("Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_*_v3_*.wav", (30, 2000)),
    "psal_bow": ("Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow/*.wav", (150, 1400)),
}


class Plucked:
    def __init__(self, name, v=3):
        self.name = name
        pat, (lo, hi) = _PATS[name]
        cp = os.path.join(CACHE, f"pl_{name}_{v}.pkl")
        if os.path.exists(cp):
            self.zones = pickle.load(open(cp, "rb"))
            return
        fs = sorted(glob.glob(os.path.join(VCSL, pat.format(v=v))))
        assert fs, name
        zones = []
        for p in fs:
            x = _trim(_read(p))
            seg = x[int(0.03 * SR):int(0.45 * SR)]
            f0, vf, _ = librosa.pyin(seg, fmin=lo, fmax=hi, sr=SR, frame_length=4096)
            f = np.nanmedian(f0[vf]) if np.any(vf) else np.nan
            if not np.isfinite(f):
                continue
            zones.append(dict(path=p, x=x.astype(np.float32), midi=float(69 + 12 * np.log2(f / 440)),
                              rms=float(np.sqrt(np.mean(x[:int(0.25 * SR)] ** 2)) + 1e-6)))
        pickle.dump(zones, open(cp, "wb"))
        self.zones = zones

    def pick(self, midi):
        d = [abs(z["midi"] - midi) + (0.3 if z["midi"] < midi else 0.0) for z in self.zones]
        return self.zones[int(np.argmin(d))]


_BANKS = {}


def bank(name, v=3):
    k = (name, v)
    if k not in _BANKS:
        _BANKS[k] = Plucked(name, v)
    return _BANKS[k]


def pluck(name, midi, dur, vel=0.8, ring=0.18, bright=0.0, v=3, maxlen=2.5):
    """one plucked note; dur = time until the string is damped (then `ring` s of release)"""
    z = bank(name, v).pick(midi)
    x = z["x"].astype(np.float64)
    r = 2 ** ((midi - z["midi"]) / 12)
    L = min(dur + ring + 0.02, maxlen)
    n = int(L * SR)
    pos = np.arange(n) * r
    pos = pos[pos < len(x) - 2]
    i = pos.astype(np.int64)
    fr = pos - i
    y = x[i] * (1 - fr) + x[i + 1] * fr
    m = len(y)
    t = np.arange(m) / SR
    env = np.ones(m)
    nd = int(dur * SR)
    if nd < m:
        env[nd:] = np.exp(-(t[nd:] - t[nd]) / max(ring / 4, 0.004))
    y = y * env
    if bright:
        y = filt(y, "highshelf", 2500, 0.7, bright)
    y *= 0.05 / z["rms"] * vel
    return y
