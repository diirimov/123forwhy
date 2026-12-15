"""VCSL (CC0) sample access for the PTSD hook previews (copied from the COTARD hooks; new zones added:
Dan Tranh, Steinway B grand, hand chimes).

Pitched instruments are measured, not trusted by name (house lesson: several VCSL folders are labelled an
octave off; the Knight upright uses A-1 for the lowest A = MIDI 21). Each zone stores its measured f0 and is
resampled to the exact target pitch. Results are cached.
"""
import os, re, glob, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR

VCSL = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
CACHE = os.environ.get("PTSD_CACHE", os.path.expanduser("~/.cache/hms/ptsd_cache"))
os.makedirs(CACHE, exist_ok=True)
_mem = {}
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
    x = x.mean(axis=1) if mono else x
    _mem[key] = x
    return x


def onset_trim(x, thr=0.02, pre=0.0015):
    a = np.abs(x if x.ndim == 1 else x.max(axis=1))
    i = int(np.argmax(a > thr * a.max()))
    i = max(0, i - int(pre * SR))
    y = x[i:].copy()
    k = min(len(y), int(0.0006 * SR))
    if k > 1:
        w = np.linspace(0, 1, k)
        y[:k] = (y[:k].T * w).T
    return y


def name_midi(fname):
    mm = re.search(r"(?:^|_)([A-G]#?)(-?\d)(?:_|\.wav)", os.path.basename(fname))
    if not mm:
        return None
    return 12 * (int(mm.group(2)) + 1) + PC[mm.group(1)]


def yin_f0(x, fmin, fmax):
    import librosa
    seg = x[int(0.05 * SR):int(0.6 * SR)]
    f = librosa.yin(seg, fmin=fmin, fmax=fmax, sr=SR, frame_length=8192)
    return float(np.median(f))


class Sampler:
    """multisampled pitched instrument. layers: dict name -> glob."""

    def __init__(self, name, layers, octave_fix=0):
        cp = os.path.join(CACHE, f"{name}.pkl")
        if os.path.exists(cp):
            with open(cp, "rb") as f:
                self.zones = pickle.load(f)
            return
        self.zones = {}
        for lay, pat in layers.items():
            z = []
            for p in sorted(glob.glob(os.path.join(VCSL, pat))):
                m0 = name_midi(p)
                if m0 is None:
                    continue
                nominal = m0 + octave_fix
                x = onset_trim(load(p))
                f_nom = 440 * 2 ** ((nominal - 69) / 12)
                try:   # measure over +/- an octave, keep the measured octave, check the pitch class
                    f0 = yin_f0(x, max(f_nom / 2.3, 25), min(f_nom * 2.3, 9000))
                    mt = 69 + 12 * np.log2(f0 / 440)
                    off = mt - nominal
                    if abs(off - 12 * round(off / 12)) > 0.6:
                        mt = nominal
                except Exception:
                    mt = nominal
                rms = float(np.sqrt(np.mean(x[:int(0.4 * SR)] ** 2)))
                z.append(dict(path=p, midi=float(mt), rms=rms))
            self.zones[lay] = sorted(z, key=lambda d: d["midi"])
        with open(cp, "wb") as f:
            pickle.dump(self.zones, f)

    def note(self, midi, layer, max_len=None):
        z = self.zones[layer]
        d = [abs(q["midi"] - midi) for q in z]
        q = z[int(np.argmin(d))]
        x = onset_trim(load(q["path"]))
        if max_len:
            x = x[:int(max_len * SR)]
        ratio = 2 ** ((midi - q["midi"]) / 12)
        if abs(ratio - 1) > 1e-4:
            n_out = int(len(x) / ratio)
            x = np.interp(np.arange(n_out) * ratio, np.arange(len(x)), x)
        return x, q["rms"]


def kit(pattern, mono=True, trim=0.02):
    out = []
    for p in sorted(glob.glob(os.path.join(VCSL, pattern))):
        out.append(onset_trim(load(p, mono=mono), trim, pre=0.0008))
    return out


_inst = {}


def inst(name):
    if name in _inst:
        return _inst[name]
    Z = "Chordophones/Zithers/"
    if name == "knight":            # old upright ("player" piano): the vintage piano
        o = Sampler("knight", {"soft": Z + "Upright Piano, Knight/Sustains/Player_vl1_*.wav",
                               "hard": Z + "Upright Piano, Knight/Sustains/Player_vl2_*.wav"}, octave_fix=12)
    elif name == "harp":
        o = Sampler("harp", {"f": "Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_f*.wav",
                             "mf": "Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_mf*.wav"})
    elif name == "harmonica":        # real free reed (chromatic harmonica): the reed core of the accordion
        H = "Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/"
        o = Sampler("harmonica", {"normal": H + "Normal/*.wav", "acc": H + "Accented/*.wav"})
    elif name == "sax":              # real tenor saxophone, staccato (the electro-swing horn stabs)
        T = "Aerophones/Reed Aerophones/Tenor Saxophone/Staccato/"
        o = Sampler("sax", {"soft": T + "BrettTenor_Staccato_Main_*_vl1_*.wav",
                            "hard": T + "BrettTenor_Staccato_Main_*_vl2_*.wav"},
                    octave_fix=12)   # sounds an octave above its labels (spectrum-checked: C4 file peaks at 524 Hz)
    elif name == "vibes":            # soft-mallet vibraphone (motor off)
        V = "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/"
        o = Sampler("vibes", {"soft": V + "Vibes_soft_*_v1_*.wav", "med": V + "Vibes_soft_*_v2_*.wav"},
                    octave_fix=12)   # sounds an octave above its labels (spectrum-checked)
    elif name == "glock":
        o = Sampler("glock", {"soft": "Idiophones/Struck Idiophones/Glockenspiel/glock_soft_*.wav",
                              "med": "Idiophones/Struck Idiophones/Glockenspiel/glock_medium_*.wav"},
                    octave_fix=12)   # sounds an octave above its labels
    elif name == "dantranh":         # Vietnamese 16-string zither, steel strings, plucked with picks (hook B lead)
        D = "Chordophones/Zithers/Dan Tranh/Normal/"
        o = Sampler("dantranh", {"mf": D + "*_mf_1.wav", "f": D + "*_f_1.wav", "ff": D + "*_ff_1.wav"})
    elif name == "steinway":         # Steinway B grand, sustain pedal down, close mics (hook C)
        P = "Chordophones/Zithers/Grand Piano, Steinway B/Sus/"
        o = Sampler("steinway", {"p": P + "JHPiano_Sus_Close_*_vl2_rr1.wav", "m": P + "JHPiano_Sus_Close_*_vl3_rr1.wav",
                                 "f": P + "JHPiano_Sus_Close_*_vl4_rr1.wav"})
    elif name == "chimes":           # hand chimes (soft aluminium bells)
        o = Sampler("chimes", {"sus": "Idiophones/Struck Idiophones/Hand Chimes/sus_*_r01_main.wav"})
    else:
        raise KeyError(name)
    _inst[name] = o
    return o
