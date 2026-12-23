"""VCSL (CC0) sample access for the COVID-19 hooks: real hi-hats, shakers, tambourine, solo claps, snare,
crash, suspended-cymbal swells, glockenspiel and hard-mallet vibraphone.

Every file is loaded at 48 kHz, trimmed to its onset (so hits land on the grid; the Kuru lesson: slow-attack
group claps made the backbeat late), and, for tuned instruments, its sounding pitch is MEASURED (VCSL labels
are often an octave off) and the note is retuned by resampling.
"""
import os
import glob
import functools
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR

VCSL = os.environ.get("VCSL_DIR") or next((p for p in (os.path.expanduser("~/.cache/hms/VCSL"), os.path.expanduser("~/.cache/VCSL")) if os.path.isdir(p)), os.path.expanduser("~/.cache/VCSL"))
ID = "Idiophones/Struck Idiophones"
MB = "Membranophones/Struck Membranophones"

KITS = {
    "hat_c": f"{ID}/Hi-Hat Cymbal/HiHat_HitC_v*_rr*_Mid.wav",
    "hat_close": f"{ID}/Hi-Hat Cymbal/HiHat_Close_rr*_Mid.wav",
    "hat_loose": f"{ID}/Hi-Hat Cymbal/HiHat_HitLoose_rr*_Mid.wav",
    "hat_o": f"{ID}/Hi-Hat Cymbal/HiHat_HitO_rr*_Mid.wav",
    "shaker": f"{ID}/Shaker, Small/Mid_ShakerHighFaster_*_rr*.wav",
    "shaker_dbl": f"{ID}/Shaker, Small/Mid_ShakerDouble_*_rr*.wav",
    "tamb": f"{ID}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav",
    "tamb2": f"{ID}/Tambourine 2/Tamb2_Hit_v*_Mid.wav",
    "clap_solo": f"{ID}/Claps/SoloClap_vl*.wav",
    "snare": f"{MB}/Snare Drum, Modern 1/Snare2_HitSN_v*_rr*_Mid.wav",
    "snare_ns": f"{MB}/Snare Drum, Modern 1/Snare2_HitNS_v*_rr*_Mid.wav",
    "rim": f"{MB}/Snare Drum, Modern 1/Snare2_stick_v1_rr*_Mid.wav",
    "crash": f"{ID}/Clash Cymbals 1/cymbal_crash1_mf*.wav",
    "crash_short": f"{ID}/Clash Cymbals 1/cymbal_crash1_short*.wav",
    "sus_hit": f"{ID}/Suspended Cymbal 1/susCymb1_hit_f1.wav",
    "sus_cresc": f"{ID}/Suspended Cymbal 1/susCymb1_cresc_1.5s.wav",
    "claves": f"{ID}/Claves/Claves1_Hit_v*_rr1_Mid.wav",
    "cabasa": f"{ID}/Cabasa/Cabasa1_Hit_rr*_Mid.wav",
    # added for STOCKHOLM SYNDROME 1973
    "conga": f"{MB}/Conga/Conga_HitN_v*_rr*_Sum.wav",
    "conga_mute": f"{MB}/Conga/Conga_HitFM_v*_rr*_Sum.wav",
    "quinto": f"{MB}/Conga/Quinto_HitN_v*_rr*_Sum.wav",
    "quinto_mute": f"{MB}/Conga/Quinto_HitFM1_v*_rr*_Sum.wav",
    "bongo_h": f"{MB}/Bongos/BongoH_Hit1_v*_rr*_Mid.wav",
    "bongo_l": f"{MB}/Bongos/BongoL_Hit1_v*_rr*_Mid.wav",
    "bongo_hm": f"{MB}/Bongos/BongoH_HitMuted1_v*_rr*_Mid.wav",
    "cowbell": f"{ID}/Cowbells/Cowbell1_Muted_v*_rr1_Mid.wav",
    "guiro": f"{ID}/Guiro/*.wav",
    "woodblock": f"{ID}/Woodblock/*.wav",
}


@functools.lru_cache(maxsize=None)
def load(path):
    y, sr = sf.read(path, always_2d=True)
    y = y.mean(axis=1)
    if sr != SR:
        y = signal.resample_poly(y, SR, sr)
    return y


def trim_onset(y, thresh_db=-30.0, pre=0.0008):
    env = np.abs(y)
    pk = env.max() + 1e-12
    idx = np.where(env > pk * 10 ** (thresh_db / 20))[0]
    i0 = max(int(idx[0] - pre * SR), 0) if len(idx) else 0
    y = y[i0:]
    fade = min(int(0.0005 * SR), len(y))
    y[:fade] *= np.linspace(0, 1, fade)
    return y


@functools.lru_cache(maxsize=None)
def kit(name):
    files = sorted(glob.glob(os.path.join(VCSL, KITS[name])))
    if not files:
        raise FileNotFoundError(KITS[name])
    out = []
    for f in files:
        y = trim_onset(load(f).copy())
        y = y / (np.max(np.abs(y)) + 1e-12)
        out.append(y)
    return tuple(out)


def hit(name, idx, vel=1.0, length=None, decay=None, pitch=0.0):
    """Deterministic round robin: idx picks the take. pitch in semitones (resampling)."""
    takes = kit(name)
    y = takes[idx % len(takes)]
    if pitch:
        r = 2 ** (pitch / 12.0)
        n = int(len(y) / r)
        y = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    if length is not None:
        y = y[: int(length * SR)].copy()
        f = min(int(0.01 * SR), len(y))
        y[-f:] *= np.linspace(1, 0, f)
    if decay is not None:
        y = y * np.exp(-np.arange(len(y)) / SR / decay)
    return y * vel


# ------------------------------------------------------------------ tuned instruments
def _measure_f0(y, fmin=150.0, fmax=5000.0):
    seg = y[int(0.02 * SR): int(0.3 * SR)]
    seg = seg * np.hanning(len(seg))
    n = 1 << 18
    sp = np.abs(np.fft.rfft(seg, n))
    fr = np.fft.rfftfreq(n, 1 / SR)
    band = (fr > fmin) & (fr < fmax)
    return fr[band][np.argmax(sp[band])]


@functools.lru_cache(maxsize=None)
def tuned_set(kind):
    """Returns tuple of (measured_midi, wave) for the instrument."""
    if kind == "glock":
        pat = f"{ID}/Glockenspiel/glock_medium_*.wav"
    elif kind == "vibes":
        pat = f"{ID}/Vibraphone/Hard Mallets/Vibes_hard_*_v3_rr1_Main.wav"
    else:
        raise ValueError(kind)
    out = []
    for f in sorted(glob.glob(os.path.join(VCSL, pat))):
        y = trim_onset(load(f).copy())
        y = y / (np.max(np.abs(y)) + 1e-12)
        f0 = _measure_f0(y)
        m = 69 + 12 * np.log2(f0 / 440.0)
        out.append((float(m), y))
    out.sort(key=lambda z: z[0])
    return tuple(out)


@functools.lru_cache(maxsize=None)
def label_set(pattern, regex=r"_([A-G]#?)(-?\d)_", lo=24, hi=108):
    """(measured_midi, wave) zones of any VCSL instrument whose file names carry the note. The label only picks
    the +-13 semitone search window; a harmonic-sum estimate gives the pitch actually used for retuning (several
    VCSL instruments sound an octave away from their labels)."""
    import re
    out = []
    for f in sorted(glob.glob(os.path.join(VCSL, pattern))):
        mm = re.search(regex, os.path.basename(f))
        if not mm:
            continue
        lm = 12 * (int(mm.group(2)) + 1) + _NOTE[mm.group(1)]
        if lm < lo or lm > hi:
            continue
        y = trim_onset(load(f).copy())
        y = y / (np.max(np.abs(y)) + 1e-12)
        seg = y[int(0.02 * SR): int(0.35 * SR)]
        seg = seg * np.hanning(len(seg))
        sp = np.abs(np.fft.rfft(seg, 1 << 19))
        fr = np.fft.rfftfreq(1 << 19, 1 / SR)
        best, bm = -1, None
        for cand in np.arange(lm - 13, lm + 13.01, 0.02):
            f0 = 440 * 2 ** ((cand - 69) / 12)
            sc = sum(np.interp(f0 * h, fr, sp) / h ** 0.5 for h in range(1, 6))
            if sc > best:
                best, bm = sc, cand
        if abs(bm - lm) > 1.5:          # octave/fifth confusion of the estimator or a mislabelled file: skip
            continue
        out.append((float(bm), y, lm))
    out.sort(key=lambda z: z[0])
    return tuple(out)


def from_set(zones, midi, vel=1.0, length=1.5, release=0.03):
    m0, y = min(((z[0], z[1]) for z in zones), key=lambda z: abs(z[0] - midi))
    r = 2 ** ((midi - m0) / 12.0)
    n = int(min(len(y) / r, (length + release) * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    nd = min(int(length * SR), n)
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR / 4))
    f = min(int(0.004 * SR), n)
    out[-f:] *= np.linspace(1, 0, f)
    return out * vel


HARP = "Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_[fm]*1.wav"


def harp(midi, vel=1.0, length=1.2, release=0.08):
    return from_set(label_set(HARP), midi, vel, length, release)


def tuned(kind, midi, vel=1.0, length=1.5):
    zones = tuned_set(kind)
    m0, y = min(zones, key=lambda z: abs(z[0] - midi))
    r = 2 ** ((midi - m0) / 12.0)
    n = int(min(len(y) / r, length * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    f = min(int(0.03 * SR), n)
    out[-f:] *= np.linspace(1, 0, f)
    return out * vel


# ------------------------------------------------------------------ TX81Z (real vintage FM synth recordings)
_NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def _label_midi(fname):
    import re
    m = re.search(r"_([A-G]#?)(-?\d)_vl", fname)
    return 12 * (int(m.group(2)) + 1) + _NOTE[m.group(1)]


@functools.lru_cache(maxsize=None)
def tx_set(patch="FM Piano", layer=2):
    """(measured_midi, wave) zones of a TX81Z patch. The label is used only to pick the octave window
    for the pitch measurement; the measured value is what retuning uses."""
    out = []
    for f in sorted(glob.glob(os.path.join(VCSL, "Electrophones/TX81Z", patch, f"*_vl{layer}.wav"))):
        lm = _label_midi(os.path.basename(f))
        if lm < 36 or lm > 96:
            continue
        y = trim_onset(load(f).copy())
        y = y / (np.max(np.abs(y)) + 1e-12)
        # harmonic-sum pitch estimate around the labelled pitch (+-1 octave)
        seg = y[int(0.03 * SR): int(0.4 * SR)]
        seg = seg * np.hanning(len(seg))
        sp = np.abs(np.fft.rfft(seg, 1 << 19))
        fr = np.fft.rfftfreq(1 << 19, 1 / SR)
        best, bm = -1, None
        for cand in np.arange(lm - 13, lm + 13.01, 0.02):
            f0 = 440 * 2 ** ((cand - 69) / 12)
            s = sum(np.interp(f0 * h, fr, sp) / h ** 0.5 for h in range(1, 6))
            if s > best:
                best, bm = s, cand
        out.append((float(bm), y))
    out.sort(key=lambda z: z[0])
    return tuple(out)


def tx(midi, vel=1.0, length=1.2, patch="FM Piano", layer=2, release=0.08):
    zones = tx_set(patch, layer)
    m0, y = min(zones, key=lambda z: abs(z[0] - midi))
    r = 2 ** ((midi - m0) / 12.0)
    n = int(min(len(y) / r, (length + release) * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    nd = int(length * SR)
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR / 4))
    return out * vel
