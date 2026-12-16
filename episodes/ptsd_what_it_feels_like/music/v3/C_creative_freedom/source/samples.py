"""VCSL (CC0) sample banks for PTSD V3-C, with every pitched zone MEASURED (pYIN) and retuned at load.

VCSL kalimba / recorder / harp / vibraphone labels are not trusted: each zone's sounding pitch is measured over its
steady part and notes are resampled from the nearest measured zone (preferring zones at or above the target, so
shifting goes down and transients stay natural). Levels are normalised per zone so no note jumps out.
"""
import os, glob, pickle, re
import numpy as np
import soundfile as sf
import librosa
from dsp import SR, butter, filt

VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")
CACHE = os.environ.get("PTSDC_CACHE", "/tmp/claude-0/s/281592273194/scratchpad/Ccache")
os.makedirs(CACHE, exist_ok=True)

PITCHED = {
    "kalimba": ["Idiophones/Plucked Idiophones/Kalimba, Tanzania/*.wav"],
    "flute_sus": ["Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Sustain/*.wav",
                  "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sustain/*.wav"],
    "flute_vib": ["Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib/*.wav",
                  "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*.wav"],
    "vibes_bowed": ["Idiophones/Struck Idiophones/Vibraphone/Bowed/*.wav"],
    "vibes_soft": ["Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*v2*.wav"],
    "harp": ["Chordophones/Composite Chordophones/Concert Harp/*_mf*.wav"],
}
_cache = {}


def _load(p):
    x, sr = sf.read(p, always_2d=True)
    m = x.mean(1)
    if sr != SR:
        m = librosa.resample(m, orig_sr=sr, target_sr=SR)
    a = np.abs(m)
    i0 = int(np.argmax(a > 0.02 * a.max()))
    return m[max(0, i0 - int(0.001 * SR)):]


def bank(name):
    if name in _cache:
        return _cache[name]
    cp = os.path.join(CACHE, f"bank_{name}.pkl")
    if os.path.exists(cp):
        z = pickle.load(open(cp, "rb"))
        _cache[name] = z
        return z
    files = sorted(sum([glob.glob(os.path.join(VCSL, g)) for g in PITCHED[name]], []))
    zones = []
    for p in files:
        m = _load(p)
        if len(m) < 0.15 * SR:
            continue
        plucked = name in ("kalimba", "harp", "vibes_soft")
        lab = re.search(r"_([A-G]#?\d)_", os.path.basename(p))
        if name == "kalimba":
            # inharmonic tines + sympathetic ringing fool pYIN: take the strongest spectral peak within
            # +-1.5 semitones of (label + 1 octave) -- these files sound an octave above their labels
            exp = librosa.note_to_midi(lab.group(1)) + 12
            seg = m[int(0.03 * SR):int(0.5 * SR)]
            NF = 1 << 18
            X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n=NF))
            fr = np.fft.rfftfreq(NF, 1 / SR)
            fe = 440 * 2 ** ((exp - 69) / 12)
            w = np.where((fr > fe * 2 ** (-1.5 / 12)) & (fr < fe * 2 ** (1.5 / 12)))[0]
            k = w[np.argmax(X[w])]
            a, b, c = np.log(X[k - 1:k + 2] + 1e-12)
            dk = 0.5 * (a - c) / (a - 2 * b + c)
            f = (k + dk) * SR / NF
            # reject zones whose fundamental is weak relative to the strongest component (sympathetic mess)
            if X[k] < 0.35 * X[(fr > 40) & (fr < 4000)].max():
                print("  [kalimba] reject", os.path.basename(p))
                continue
        else:
            seg = m[int(0.04 * SR):int(0.6 * SR)] if plucked else m[int(0.15 * SR):int(1.2 * SR)]
            f0, vf, _ = librosa.pyin(seg, fmin=55, fmax=2500, sr=SR, frame_length=4096)
            if np.all(np.isnan(f0)):
                continue
            f = float(np.nanmedian(f0))
        mid = 69 + 12 * np.log2(f / 440)
        if plucked:
            lev = float(np.sqrt(np.mean(m[:int(0.08 * SR)] ** 2)) + 1e-6)
        else:
            lev = float(np.sqrt(np.mean(m[int(0.2 * SR):int(0.8 * SR)] ** 2)) + 1e-6)
        zones.append(dict(path=p, x=m.astype(np.float32), midi=mid, lev=lev))
        print(f"  [{name}] {os.path.basename(p)} -> measured {mid:.2f}")
    pickle.dump(zones, open(cp, "wb"))
    _cache[name] = zones
    return zones


def pick(zones, midi):
    d = [abs(z["midi"] - midi) + (0.6 if z["midi"] < midi - 0.05 else 0.0) for z in zones]
    return zones[int(np.argmin(d))]


def resample_play(x, ratio, n_out):
    if np.isscalar(ratio):
        pos = np.arange(n_out) * ratio
    else:
        pos = np.concatenate([[0], np.cumsum(ratio[:n_out - 1])])
    valid = pos < len(x) - 3
    pos = np.minimum(pos, len(x) - 3)
    i = pos.astype(np.int64)
    f = pos - i
    xm1 = x[np.maximum(i - 1, 0)]; x0 = x[i]; x1 = x[i + 1]; x2 = x[i + 2]
    a = -0.5 * xm1 + 1.5 * x0 - 1.5 * x1 + 0.5 * x2
    b = xm1 - 2.5 * x0 + 2 * x1 - 0.5 * x2
    c = -0.5 * xm1 + 0.5 * x1
    return (((a * f + b) * f + c) * f + x0) * valid


def pitched_note(name, midi, dur, vel=0.8, ring=None, rel=0.08, cents=None):
    """generic pitched sample note. ring: seconds to let it ring past dur (plucked)."""
    zones = bank(name)
    z = pick(zones, midi)
    x = z["x"].astype(np.float64)
    L = dur + (ring if ring is not None else rel)
    n = int(L * SR) + 1
    p = np.full(n, midi - z["midi"])
    if cents is not None:
        p = p + cents[:n] / 100.0 if hasattr(cents, "__len__") else p + cents / 100.0
    ratio = 2 ** (p / 12)
    y = resample_play(x, ratio, n)
    env = np.ones(n)
    e0 = int(dur * SR) if ring is None else int((dur + ring - rel) * SR)
    R = int(rel * SR)
    if e0 < n:
        env[e0:] = 0
        m = min(R, n - e0)
        env[e0:e0 + m] = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return y * env * vel * (0.08 / z["lev"])


# ---------------------------------------------------------------- one-shot percussion banks
PERC = {
    "conga_open": "Membranophones/Struck Membranophones/Conga/Conga_HitN_v*_rr*_Sum.wav",
    "conga_mute": "Membranophones/Struck Membranophones/Conga/Conga_HitFM_v*_rr*_Sum.wav",
    "tumba": "Membranophones/Struck Membranophones/Conga/Tumba_HitN_v*_rr*_Sum.wav",
    "quinto": "Membranophones/Struck Membranophones/Conga/Quinto_HitN_v*_rr*_Sum.wav",
    "frame": "Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v*_rr*_Sum.wav",
    "frame_mute": "Membranophones/Struck Membranophones/Frame Drum/HDrumL_HitMuted_v*_rr*_Sum.wav",
    "frame_s": "Membranophones/Struck Membranophones/Frame Drum/HDrumS_Hit_v*_rr*_Sum.wav",
    "shaker": "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerHighFaster_*_rr*.wav",
    "shaker_dbl": "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_*_rr*.wav",
    "tamb": "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v*_rr*_Mid.wav",
    "claves": "Idiophones/Struck Idiophones/Claves/Claves1_Hit_v*_rr*_Mid.wav",
    "cajon_bass": "Idiophones/Struck Idiophones/Cajon/Cajon_hit1_*.wav",
    "cajon_slap": "Idiophones/Struck Idiophones/Cajon/Cajon_hit3_*.wav",
    "log_lo": "Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v*_rr1_Sum.wav",
    "log_hi": "Idiophones/Struck Idiophones/Slit Drum/LogDrumHi_MedM_v*_rr1_Sum.wav",
    "bongo_h": "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v*_rr*_Mid.wav",
    "bongo_l": "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v*_rr*_Mid.wav",
    "darbuka": "Membranophones/Struck Membranophones/Darbuka/Darbuka_1_hit_vl*_rr*.wav",
    "darbuka_tek": "Membranophones/Struck Membranophones/Darbuka/Darbuka_3_hit_vl*_rr*.wav",
}
_pc = {}


def perc(name, rr=0):
    """one-shot, peak-normalised to 0.5, rr selects the round-robin (deterministic)."""
    if name not in _pc:
        fs = sorted(glob.glob(os.path.join(VCSL, PERC[name])))
        assert fs, name
        hits = []
        for p in fs:
            m = _load(p)
            m = m[:int(1.6 * SR)]
            m = m / (np.max(np.abs(m)) + 1e-9) * 0.5
            t = np.arange(len(m)) / SR
            m *= np.where(t > len(m) / SR - 0.05, np.cos(np.clip((t - (len(m) / SR - 0.05)) / 0.05, 0, 1) * np.pi / 2), 1)
            hits.append(m)
        _pc[name] = hits
    h = _pc[name]
    return h[rr % len(h)]
