"""VCSL (CC0, https://github.com/sgossner/VCSL) sampled instruments for THE BOY WHO CHANGED MEDICINE.

Real recordings are the main defence against a "cheap MIDI" sound:
  piano      Yamaha upright ("Upright No. 1"): 3 velocity layers, round robins, every minor third
  grand      Steinway B (close mics): 3 velocity layers, low octaves for the finale's weight
  glock      glockenspiel (the "insulin crystal" motif)
  timpani    timpani rolls / hits (organic risers instead of noise risers)
  claps, tambourine, shaker, hi-hat, rope snare, woodblock, suspended cymbal
Every pitched zone is MEASURED (YIN) at load: VCSL file names are not always the sounding pitch
(CLAUDE.md §4). A measurement that disagrees with the name by more than 0.8 semitone is treated as a
detector octave error and the name is used. Results are cached (pickle) next to the library.
"""
import os
import re
import glob
import pickle
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR, midi_hz

VCSL = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
CACHE = os.environ.get("BWCM_CACHE", os.path.join(os.path.dirname(VCSL.rstrip("/")), "bwcm_cache"))
os.makedirs(CACHE, exist_ok=True)
_mem = {}

NOTE_RE = re.compile(r"_([A-G]#?)(-?\d)(?=_|\.wav)")
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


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


def onset_trim(x, thr=0.02, pre=0.0015):
    a = np.abs(x if x.ndim == 1 else x.max(axis=1))
    i = int(np.argmax(a > thr * a.max()))
    return x[max(0, i - int(pre * SR)):]


def name_midi(path):
    m = NOTE_RE.search(os.path.basename(path))
    if not m:
        return None
    return 12 * (int(m.group(2)) + 1) + PC[m.group(1)]


def measure_f0(x, fmin, fmax):
    import librosa
    seg = x[int(0.08 * SR):int(0.6 * SR)]
    if len(seg) < 4096:
        seg = x[:min(len(x), int(0.5 * SR))]
    f0 = librosa.yin(seg.astype(float), fmin=fmin, fmax=fmax, sr=SR, frame_length=4096)
    return float(np.median(f0))


class Multi:
    """A multisampled pitched instrument: zones[layer] = sorted list of {path, midi, f0, peak, rr}."""

    def __init__(self, name, layer_globs, fmin=25, fmax=4200, octave_fix=0):
        cp = os.path.join(CACHE, f"{name}.pkl")
        if os.path.exists(cp):
            self.zones = pickle.load(open(cp, "rb"))
        else:
            self.zones = {}
            for layer, pat in layer_globs.items():
                zs = []
                for p in sorted(glob.glob(os.path.join(VCSL, pat))):
                    m0 = name_midi(p)
                    if m0 is None:
                        continue
                    m0 += octave_fix
                    x = onset_trim(load(p))
                    f_nom = float(midi_hz(m0))
                    try:
                        f0 = measure_f0(x, max(fmin, f_nom / 1.6), min(fmax, f_nom * 1.6))
                        mt = 69 + 12 * np.log2(f0 / 440)
                    except Exception:
                        mt = m0
                    if abs(mt - m0) > 0.8:
                        mt = m0
                    zs.append(dict(path=p, midi=float(mt), peak=float(np.abs(x[:int(0.2 * SR)]).max()),
                                   rms=float(np.sqrt(np.mean(x[:int(0.4 * SR)] ** 2)))))
                self.zones[layer] = sorted(zs, key=lambda z: z["midi"])
            pickle.dump(self.zones, open(cp, "wb"))
        self.layers = list(self.zones.keys())
        self._rr = {}

    def pick(self, layer, midi):
        zs = self.zones[layer]
        d = np.array([abs(z["midi"] - midi) for z in zs])
        best = d.min()
        cands = [z for z, dd in zip(zs, d) if dd <= best + 0.05]     # round robins of the same note
        k = (layer, round(cands[0]["midi"]))
        i = self._rr.get(k, 0)
        self._rr[k] = i + 1
        return cands[i % len(cands)]


def resample_play(x, ratio, n_out):
    """play x at `ratio` x speed (pitch shift by resampling, linear-phase sinc-ish via polyphase)."""
    if abs(ratio - 1) < 1e-4:
        y = x
    else:
        # rational approximation good to ~0.05 cent
        from fractions import Fraction
        fr = Fraction(ratio).limit_denominator(2000)
        y = signal.resample_poly(x, fr.denominator, fr.numerator)
    if len(y) >= n_out:
        return y[:n_out]
    return np.concatenate([y, np.zeros(n_out - len(y))])


# ------------------------------------------------------------------ instruments
_I = {}
Z = "Chordophones/Zithers/"
ID = "Idiophones/Struck Idiophones/"
MB = "Membranophones/Struck Membranophones/"


def piano():
    """Knight upright (VSCO 2 Pro): whole-tone sampled, 2 layers. Its file names are ONE OCTAVE BELOW the
    sounding pitch (measured: 'A3' sounds A4 = 69.06), hence octave_fix=12."""
    if "piano" not in _I:
        _I["piano"] = Multi("upright_knight", {
            1: Z + "Upright Piano, Knight/Sustains/*_vl1_*.wav",
            2: Z + "Upright Piano, Knight/Sustains/*_vl2_*.wav"}, octave_fix=12)
    return _I["piano"]


def piano_release(midi, rng):
    """the real damper/key-release noise of the Knight upright (nearest sampled key)."""
    pat = os.path.join(VCSL, Z + "Upright Piano, Knight/Releases/*.wav")
    paths = _I.get("rel")
    if paths is None:
        paths = sorted(glob.glob(pat))
        _I["rel"] = paths = [(name_midi(p) + 12, p) for p in paths if name_midi(p) is not None]
    m, p = min(paths, key=lambda q: abs(q[0] - midi))
    x = load(p)
    return x / (np.abs(x).max() + 1e-9)


def grand():
    if "grand" not in _I:
        _I["grand"] = Multi("grand_steinway", {
            2: Z + "Grand Piano, Steinway B/Sus/*_vl2_*.wav",
            3: Z + "Grand Piano, Steinway B/Sus/*_vl3_*.wav",
            4: Z + "Grand Piano, Steinway B/Sus/*_vl4_*.wav"})
    return _I["grand"]


def glock():
    """VCSL glockenspiel: sounds ONE OCTAVE above its file names (measured: 'C5' = 84.12), samples on C and G."""
    if "glock" not in _I:
        _I["glock"] = Multi("glock", {1: ID + "Glockenspiel/glock_medium_*.wav",
                                      2: ID + "Glockenspiel/glock_loud_*.wav"}, fmin=400, fmax=9000, octave_fix=12)
    return _I["glock"]


def piano_note(midi, dur, vel, inst="piano", pedal=False, rng=None):
    """One piano note with a velocity-layer pick + crossfade weight, round robin, natural damper release.
    vel 0..1. dur = key-down time; the damper then stops the string in ~0.12-0.3 s (pedal: much longer)."""
    P = piano() if inst == "piano" else grand()
    L = P.layers
    # map velocity to a layer (soft/medium/hard) with a little overlap randomisation
    pos = np.clip(vel, 0, 1) * (len(L) - 1) + (rng.uniform(-0.25, 0.25) if rng is not None else 0)
    layer = L[int(np.clip(round(pos), 0, len(L) - 1))]
    z = P.pick(layer, midi)
    x = onset_trim(load(z["path"]))
    ratio = 2 ** ((midi - z["midi"]) / 12.0)
    rel = (0.9 if pedal else 0.16) * (1.0 + 0.6 * max(0, (60 - midi) / 36))
    n = int((dur + rel + 0.02) * SR)
    y = resample_play(x, ratio, n)
    y = y / (z["peak"] + 1e-9)
    # gain: a soft layer sounds softer even after normalising; keep the velocity curve musical
    g = (0.25 + 0.75 * vel ** 1.6)
    t = np.arange(n) / SR
    nd = int(dur * SR)
    env = np.ones(n)
    env[nd:] = np.exp(-(t[nd:] - t[nd]) / (rel / 4.0))
    y = y * env * g
    if inst == "piano" and not pedal and rng is not None:
        r = piano_release(midi, rng) * 0.018 * g
        i0 = nd
        j = min(len(r), n - i0)
        if j > 0:
            y[i0:i0 + j] += r[:j]
    k = min(int(0.008 * SR), n)                     # QA: fade the array end to zero (it was a click)
    y[n - k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    return y


def sample_hit(pattern, vel, rng, gain=1.0, mono=True, rr_key=None):
    """unpitched one-shots: random round robin from a glob."""
    paths = _I.get(("kit", pattern))
    if paths is None:
        paths = sorted(glob.glob(os.path.join(VCSL, pattern), recursive=True))
        if not paths:
            raise FileNotFoundError(pattern)
        _I[("kit", pattern)] = paths
    p = paths[int(rng.integers(len(paths)))]
    x = onset_trim(load(p, mono=mono), 0.03, 0.0008)
    x = x / (np.abs(x).max() + 1e-9)
    return x * vel * gain


def pitched_hit(inst, midi, vel, n_sec=2.5):
    z = inst.pick(inst.layers[0], midi)
    x = onset_trim(load(z["path"]))
    y = resample_play(x, 2 ** ((midi - z["midi"]) / 12.0), int(n_sec * SR))
    return y / (z["peak"] + 1e-9) * vel


def listing():
    """print what each kit pattern resolves to (debug)."""
    for k, v in _I.items():
        if isinstance(k, tuple):
            print(k[1], len(v))
