"""
KURU -- sample access (VCSL, CC0: https://github.com/sgossner/VCSL).

Pitched instruments are measured, not trusted by file name: the VCSL balafon files
are labelled an octave below the pitch they sound (C4 file -> ~C5) and the bars are
tuned by ear (a few cents off equal temperament), so every zone stores its measured
f0 and is resampled to the exact target pitch. Unpitched kits keep all velocity
layers and round-robins so repeated hits never machine-gun.
"""
import os, glob, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR

VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")
CACHE = os.environ.get("OM_CACHE", "/tmp/claude-0/s/281592273194/scratchpad/om_cache")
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


def onset_trim(x, thr=0.03, pre=0.0015):
    a = np.abs(x if x.ndim == 1 else x.max(axis=1))
    i = int(np.argmax(a > thr * a.max()))
    i = max(0, i - int(pre * SR))
    y = x[i:].copy()
    k = min(len(y), int(0.0008 * SR))              # tiny fade-in so a trimmed start never clicks
    if k > 1:
        w = np.linspace(0, 1, k)
        y[:k] = (y[:k].T * w).T
    return y


def measure_f0(x, fmin, fmax):
    """strongest spectral peak in [fmin, fmax] over 30-400 ms (mallets: fundamental dominates)"""
    seg = x[int(0.03 * SR):int(0.40 * SR)]
    N = 1 << 18
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), N))
    fr = np.fft.rfftfreq(N, 1 / SR)
    m = (fr > fmin) & (fr < fmax)
    k = np.argmax(S[m])
    i = np.flatnonzero(m)[k]
    # parabolic interpolation
    a, b, c = np.log(S[i - 1:i + 2] + 1e-12)
    d = 0.5 * (a - c) / (a - 2 * b + c)
    return float((i + d) * SR / N)


class Pitched:
    """zones: list of dict(path, f0, midi, vel) ; `play` resamples the nearest zone"""

    def __init__(self, name, files, rng_hz, vel_of=lambda p: 3):
        cp = os.path.join(CACHE, f"{name}.pkl")
        if os.path.exists(cp):
            with open(cp, "rb") as f:
                self.zones = pickle.load(f)
            return
        self.zones = []
        for p in files:
            x = onset_trim(load(p))
            f0 = measure_f0(x, *rng_hz(p))
            self.zones.append(dict(path=p, f0=f0, midi=69 + 12 * np.log2(f0 / 440), vel=vel_of(p),
                                   rms=float(np.sqrt(np.mean(x[:int(0.3 * SR)] ** 2)))))
        with open(cp, "wb") as f:
            pickle.dump(self.zones, f)

    def pick(self, midi, vel_layer):
        cands = [z for z in self.zones if z["vel"] == vel_layer] or self.zones
        # prefer shifting DOWN (shorter, darker artefacts than shifting up)
        d = [abs(z["midi"] - midi) + (0.4 if z["midi"] < midi else 0.0) for z in cands]
        return cands[int(np.argmin(d))]

    def audio(self, z):
        key = ("trim", z["path"])
        if key not in _mem:
            _mem[key] = onset_trim(load(z["path"]))
        return _mem[key]


def _vl(p):
    for k in (1, 2, 3, 4):
        if f"_vl{k}_" in os.path.basename(p) or f"_v{k}_" in os.path.basename(p):
            return k
    return 3


def balafon(mallet="hard"):
    files = sorted(glob.glob(os.path.join(VCSL, f"Idiophones/Struck Idiophones/Balafon/*/EthnicXylo_{mallet}M_*.wav")))
    # labels are an octave low: search one octave above the written note
    def rng(p):
        nm = os.path.basename(p).split("_")[2]
        oc = int(nm[-1]) + 1
        pc = {"C": 0, "C#": 1, "F": 5}[nm[:-1]]
        f = 440 * 2 ** ((12 * (oc + 1) + pc - 69) / 12)
        return f * 0.8, f * 1.25
    return Pitched(f"balafon_{mallet}", files, rng, _vl)


def marimba():
    files = sorted(glob.glob(os.path.join(VCSL, "Idiophones/Struck Idiophones/Marimba/*.wav")))
    PC = {"C": 0, "F": 5, "G": 7, "B": 11}

    def rng(p):
        nm = os.path.basename(p).split("_")[3]
        m = 12 * (int(nm[-1]) + 2) + PC[nm[:-1]]      # labels an octave low
        f = 440 * 2 ** ((m - 69) / 12)
        return f * 0.85, f * 1.18

    def vel(p):
        return {"soft": 1, "med": 2, "loud": 3}[os.path.basename(p).split("_")[4]]
    return Pitched("marimba", files, rng, vel)


def kalimba():
    files = sorted(glob.glob(os.path.join(VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav")))
    PC = {"A": 9, "B": 11, "C#": 1, "D#": 3, "F#": 6, "G#": 8}

    def rng(p):
        nm = os.path.basename(p).split("_")[3]
        m = 12 * (int(nm[-1]) + 2) + PC[nm[:-1]]      # labels an octave low
        f = 440 * 2 ** ((m - 69) / 12)
        return f * 0.9, f * 1.12
    return Pitched("kalimba", files, rng, lambda p: 3)


# --------------------------------------------------------------------------- unpitched kits
_kits = {}


def kit(name):
    """returns {layer_name: [arrays]} for a named percussion kit"""
    if name in _kits:
        return _kits[name]
    S = os.path.join(VCSL, "Idiophones/Struck Idiophones/")
    M = os.path.join(VCSL, "Membranophones/Struck Membranophones/")
    pats = {
        "conga": {"open": M + "Conga/Conga_HitN_*", "mute": M + "Conga/Conga_HitFM_*",
                  "q_open": M + "Conga/Quinto_HitN_*", "q_mute": M + "Conga/Quinto_HitFM*",
                  "tumba": M + "Conga/Tumba_HitN_*", "tumba_m": M + "Conga/Tumba_HitFM_*"},
        "bongo": {"hi": M + "Bongos/BongoH_Hit1_*", "hi_m": M + "Bongos/BongoH_HitMuted1_*",
                  "lo": M + "Bongos/BongoL_Hit1_*", "lo_m": M + "Bongos/BongoL_HitMuted2_*"},
        "slit": {"hi": S + "Slit Drum/LogDrumHi_*", "lo": S + "Slit Drum/LogDrumLo_*"},
        "clave": {"c1": S + "Claves/Claves1_Hit_*", "c2": S + "Claves/Claves2_Hit_*"},
        "wood": {"click": S + "Woodblock/wood_click*"},
        "shaker": {"down": S + "Shaker, Small/Mid_ShakerHighFaster_Down*", "up": S + "Shaker, Small/Mid_ShakerHighFaster_Up*",
                   "d2": S + "Shaker, Small/Mid_ShakerLowFaster_Down*", "u2": S + "Shaker, Small/Mid_ShakerLowFaster_Up*",
                   "slap": S + "Shaker, Small/Mid_Shaker_Slap*", "roll": S + "Shaker, Small/Mid_Shaker_Roll_Fast*"},
        "cabasa": {"hit": S + "Cabasa/Cabasa1_Hit*"},
        "clap": {"group": S + "Claps/Clap_rr*", "solo": S + "Claps/SoloClap*"},
        "frame": {"lo": M + "Frame Drum/HDrumL_Hit_*", "lo_m": M + "Frame Drum/HDrumL_HitMuted*",
                  "hi": M + "Frame Drum/HDrumS_Hit_*", "hi_m": M + "Frame Drum/HDrumS_HitMuted*"},
        "darbuka": {"d1": M + "Darbuka/Darbuka_1_*", "d2": M + "Darbuka/Darbuka_2_*", "d3": M + "Darbuka/Darbuka_3_*",
                    "d4": M + "Darbuka/Darbuka_4_*", "d5": M + "Darbuka/Darbuka_5_*"},
        "tom": {"hit": M + "Tom 1/*/TomH_HitM_*", "stick": M + "Tom 1/*/TomH_HitS_*", "rim": M + "Tom 1/*/TomH_rimS*"},
        "agogo": {"hi": S + "Agogo Bells/Agogo_High*", "lo": S + "Agogo Bells/Agogo_Low*"},
        # added for THE OLD MAGIC (PTSD V3 A)
        "cajon": {"slap": S + "Cajon/Cajon_hit3_f_*", "slap_mp": S + "Cajon/Cajon_hit3_mp_*",
                  "tone": S + "Cajon/Cajon_hit2_f_*", "bass": S + "Cajon/Cajon_hit1_f_*"},
        "tamb": {"hit": S + "Tambourine 2/Tamb2_Hit_*", "hit1": S + "Tambourine 1/Tamb1_Hit_*",
                 "shake": S + "Tambourine 2/Tamb2_Shake_*"},
    }[name]
    out = {}
    for k, pat in pats.items():
        fs = sorted(p for p in glob.glob(pat + ".wav") + glob.glob(pat) if p.endswith(".wav") and "Legacy" not in p)
        fs = sorted(set(fs))
        out[k] = [onset_trim(load(p, mono=False)) for p in fs]
    _kits[name] = out
    return out
