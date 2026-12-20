"""SOCIAL ANXIETY V2 demo instruments (new for this rebuild). Mono unless stated; the mixer pans.

The TETANUS engine is used as it is: `tet_inst.py` is TETANUS - THE DEADLY SMILE's `src/instruments.py`
(branch claude/festive-mendel-i3r3yb), byte-identical: the additive bowed fiddle with its violin body, the hammered
dulcimer and pizzicato (extended Karplus-Strong), the dance kick (49 Hz tail, 130 Hz sweep, click and 180 Hz
knock), the PolyBLEP saw bass, and the folk percussion (clap, frame drum, snare, hats, shaker, tambourine, cymbal).
Its dsp is the same library as this engine's `dsp.py` (identical code, minus TETANUS's own 136 BPM grid).

New here:
  * rubber()   - the TETANUS bass voice made ELASTIC: the same two detuned PolyBLEP saws + sub sine, the same
                 filter sweep (fc = 400 + 1700 vel e^(-t/tau)) and amp shape, plus a pitch curve: a fast
                 downward 'snap' (the note starts a few semitones sharp and lands in ~15 ms: a rubber-band pluck)
                 and glides from the previous note. Optional octave-up 'pop' brightness.
  * vsco()     - real orchestral recordings (VSCO-2 Community Edition, CC0): muted (harmon) trumpet, trumpet,
                 clarinet, bassoon, tuba, tenor trombone, French horn and pizzicato strings. Every take's pitch is
                 MEASURED (pYIN) and cached in vsco_tuning.json: these sets sound an octave above their file
                 labels (+11.5..+12.1 st measured for every set used), so labels only seed the search. Zones are
                 levelled to the set's median, velocity picks the dynamic layer, round robins rotate, and notes
                 can scoop, fall, bend and take a delayed vibrato (time-varying resampling).
  * brass()    - a three-part brass stab (trumpet, horn, trombone staccato takes) voiced from a chord.
Everything is deterministic: the same note always renders the same.
"""
import os
import re
import glob
import json
import functools
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR, midi_hz, butter, filt, softclip, svf_tv
import tet_inst as T

V2 = os.environ.get("VSCO2_DIR") or os.path.expanduser("~/.cache/hms/VSCO2")
HERE = os.path.dirname(os.path.abspath(__file__))
TUNING = os.path.join(HERE, "vsco_tuning.json")
_NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}

# set -> (glob under VSCO2, label shift in semitones (measured), kind)
SETS = {
    "tpt_harmon": ("Brass/Trumpet/harmonM-sus/*.wav", 12, "sus"),
    "tpt_stac": ("Brass/Trumpet/stac/*.wav", 12, "stac"),
    "tpt_sus": ("Brass/Trumpet/sus/*.wav", 12, "sus"),
    "clar_stac": ("Woodwinds/Clarinet/stac/*.wav", 12, "stac"),
    "clar_sus": ("Woodwinds/Clarinet/susLong/*.wav", 12, "sus"),
    "bsn_stac": ("Woodwinds/Bassoon/stac/*.wav", 12, "stac"),
    "tuba_stac": ("Brass/Tuba/stac/*.wav", 12, "stac"),
    "tbn_stac": ("Brass/Tenor Trombone/stac/*.wav", 12, "stac"),
    "horn_stac": ("Brass/F Horn/stac/*.wav", 12, "stac"),
    "cello_pizz": ("Strings/Cello Section/pizzT/*.wav", 12, "stac"),
    "viola_pizz": ("Strings/Viola Section/pizz/*.wav", 12, "stac"),
    "vln_pizz": ("Strings/Violin Section/Pizz/*.wav", 12, "stac"),
    "cb_pizz": ("Strings/Solo Contrabass/Pizz/*.wav", 12, "stac"),
}


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


def _load(path):
    x, sr = sf.read(path, always_2d=True)
    x = x.mean(axis=1).astype(np.float64)
    if sr != SR:
        g = np.gcd(SR, sr)
        x = signal.resample_poly(x, SR // g, sr // g)
    e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same"))
    i = int(np.argmax(e > e.max() * 10 ** (-30 / 20)))
    x = x[max(i - int(0.0015 * SR), 0):].copy()
    f = min(int(0.0005 * SR), len(x))
    x[:f] *= np.linspace(0, 1, f)
    return x


def _label(fname):
    m = re.search(r"_([A-G]#?)(-?\d)_", fname)
    if not m:
        return None
    return 12 * (int(m.group(2)) + 1) + _NOTE[m.group(1)]


def _measure(x, guess, kind):
    import librosa
    seg = x[int(0.015 * SR): int(0.16 * SR)] if kind == "stac" else x[int(0.25 * SR): int(0.9 * SR)]
    if len(seg) < 2048:
        seg = x[: int(0.3 * SR)]
    fl = 4096 if guess < 52 else 2048
    f0, _, _ = librosa.pyin(seg, fmin=midi_hz(guess - 8.0), fmax=midi_hz(guess + 8.0), sr=SR, frame_length=fl)
    if not np.any(~np.isnan(f0)):
        return float(guess)
    m = float(np.nanmedian(librosa.hz_to_midi(f0[~np.isnan(f0)])))
    return m if abs(m - guess) <= 1.0 else float(guess)


def _tuning_cache():
    if os.path.exists(TUNING):
        return json.load(open(TUNING))
    return {}


@functools.lru_cache(maxsize=None)
def bank(key):
    """All takes of a set: tuple of dict(m=measured midi, L=layer, rr, x, lev, f)."""
    pat, shift, kind = SETS[key]
    cache = _tuning_cache()
    dirty = False
    out = []
    for f in sorted(glob.glob(os.path.join(V2, pat))):
        b = os.path.basename(f)
        lab = _label(b)
        if lab is None:
            continue
        L = re.search(r"_v(\d)", b)
        rr = re.search(r"_[rR][rR](\d)", b)
        x = _load(f)
        ck = f"{key}/{b}"
        if ck in cache:
            m = cache[ck]
        else:
            m = round(_measure(x, lab + shift, kind), 3)
            cache[ck] = m
            dirty = True
        a, bb = (int(0.005 * SR), int(0.08 * SR)) if kind == "stac" else (int(0.1 * SR), int(0.5 * SR))
        lev = float(np.sqrt(np.mean(x[a:bb] ** 2)) + 1e-9)
        out.append(dict(m=m, L=int(L.group(1)) if L else 1, rr=int(rr.group(1)) if rr else 1, x=x, lev=lev, f=b))
    if not out:
        raise FileNotFoundError(pat)
    if dirty:
        cache = {**_tuning_cache(), **cache}
        json.dump(dict(sorted(cache.items())), open(TUNING, "w"), indent=0)
    # every take levelled to the same steady RMS (0.2); lower dynamic layers 3 dB per step below the top one, so a
    # melody crossing zones does not jump and velocity still changes the colour
    Ls = sorted({z["L"] for z in out})
    for z in out:
        z["g"] = 0.2 / z["lev"] * db_(-3.0 * (len(Ls) - 1 - Ls.index(z["L"])))
    out.sort(key=lambda z: (z["m"], z["L"], z["rr"]))
    return tuple(out)


def db_(x):
    return 10 ** (x / 20.0)


def _pick(key, midi, vel, idx, prefer_above=False):
    zs = bank(key)
    ms = sorted({round(z["m"], 2) for z in zs})
    near = min(ms, key=lambda m: abs(m - midi) + (0.35 if prefer_above and m < midi - 0.05 else 0.0))
    # a zone is every take within 0.3 semitone of the nearest one: takes of one note measure a few cents apart, and
    # grouping by the exact measurement split the zone (the lone pp take became the only choice for B4 and C5)
    cand = [z for z in zs if abs(z["m"] - near) < 0.3]
    Ls = sorted({z["L"] for z in cand})
    L = Ls[min(int(vel * len(Ls) - 1e-9), len(Ls) - 1)] if len(Ls) > 1 else Ls[0]
    takes = [z for z in cand if z["L"] == L]
    return takes[idx % len(takes)]


def _vplay(x, semis, start=0.0):
    """Play x from `start` with a time-varying pitch offset (semitones). Past the end of the take it is silent
    (the take is padded with zeros and its last 5 ms faded), so a note longer than its recording never holds a
    DC step."""
    x = x.copy()
    f = min(int(0.005 * SR), len(x))
    x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    x = np.concatenate([x, np.zeros(4)])
    ratio = 2 ** (semis / 12.0)
    pos = start + np.cumsum(ratio) - ratio[0]
    pos = np.clip(pos, 0, len(x) - 2)
    i = pos.astype(np.int64)
    fr = pos - i
    return x[i] * (1 - fr) + x[i + 1] * fr


def vsco(key, midi, dur, vel=0.8, idx=0, rel=0.05, scoop=0.0, scoop_t=0.05, fall=0.0, fall_t=0.1, glide=None,
         glide_t=0.035, vib=0.0, vib_rate=5.4, vib_delay=0.16, bend=None, layer_vel=None, skip=0.0, lp=None):
    """One note from a VSCO-2 set (mono). dur: sounding length (s) before the release. scoop: start that many
    semitones flat and bend up over scoop_t. fall: drop that many semitones over the last fall_t of the note.
    glide: previous midi - the note starts there and slides in over glide_t (a slur). vib: delayed vibrato depth
    in cents. bend: optional callable t -> semitones added. layer_vel: velocity used to choose the dynamic layer
    (defaults to vel). skip: seconds of the take's attack to skip (a softer, slurred start)."""
    z = _pick(key, midi, vel if layer_vel is None else layer_vel, idx)
    x = z["x"]
    n = int((dur + rel * 5 + 0.01) * SR)
    t = np.arange(n) / SR
    semis = np.full(n, midi - z["m"])
    if scoop:
        semis -= scoop * np.exp(-t / max(scoop_t / 3.0, 1e-4))
    if glide is not None:
        semis += (glide - midi) * np.exp(-t / max(glide_t / 3.0, 1e-4))
    if vib:
        ramp = np.clip((t - vib_delay) / 0.15, 0, 1)
        semis += vib / 100.0 * ramp * np.sin(2 * np.pi * vib_rate * t + 0.7)
    if fall:
        u = np.clip((t - (dur - fall_t)) / max(fall_t, 1e-3), 0, None)
        semis -= fall * u ** 2
    if bend is not None:
        semis += bend(t)
    y = _vplay(x, semis, start=skip * SR)
    nd = min(int(dur * SR), n)
    env = np.ones(n)
    fi = int(0.0015 * SR)                      # 1.5 ms raised-cosine fade-in: hard-tongued takes never click
    env[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
    env[nd:] = np.exp(-(t[nd:] - t[nd]) / max(rel, 1e-3))
    if skip:
        env *= np.minimum(t / 0.012, 1.0)
    y = y * env
    if lp:
        y = butter(y, "low", lp, order=2)
    return _taper(y) * z["g"] * vel


def brass(midis, dur, vel=0.85, idx=0, rel=0.04, parts=("tpt_stac", "horn_stac", "tbn_stac")):
    """A brass-section stab: each chord tone on the instrument whose range suits it (D4 and up = trumpet, whose
    samples lie within ~1 semitone there; below = French horn, whose upper zones are 4-6 semitones apart; only below
    C3 the trombone: the loud low trombone staccato takes carry crackle spikes in the recordings), slightly spread in
    time like players, levelled per part."""
    ms = sorted(midis)
    y = None
    for k, m in enumerate(ms):
        part = parts[2] if m < 48 else (parts[1] if m < 62 else parts[0])
        z = vsco(part, m, dur, vel * (0.92 if part != parts[0] else 1.0), idx=idx + k, rel=rel)
        z = np.concatenate([np.zeros(int((0.002 + 0.0035 * ((k * 5 + idx) % 3)) * SR)), z])
        y = z if y is None else _sum(y, z)
    return y / np.sqrt(len(ms))


def _sum(a, b):
    n = max(len(a), len(b))
    out = np.zeros(n)
    out[: len(a)] += a
    out[: len(b)] += b
    return out


# ============================================================================ elastic bass (TETANUS voice)
def rubber(midi, dur, vel=1.0, snap=2.5, snap_t=0.016, glide=None, glide_t=0.03, tau=0.05, sub=0.75, drive=1.8,
           bright=1.0, seed=0, sub_oct=0):
    """TETANUS bass_note (two PolyBLEP saws 0.4 % apart + sub sine, svf low-pass swept from 400 + 1700*vel Hz down
    with tau, amp 0.82 + 0.18 e^(-t/0.05), 8 ms release, softclip x1.8 * 0.55 + sub * 0.75) with an elastic
    pitch curve: `snap` semitones above at the onset, landing over `snap_t` (a rubber-band pluck), and an
    optional glide from the previous note."""
    rng = np.random.default_rng(seed + int(midi * 7))
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    semis = snap * np.exp(-t / max(snap_t, 1e-4))
    if glide is not None:
        semis += (glide - midi) * np.exp(-t / max(glide_t / 3.0, 1e-4))
    f = f0 * 2 ** (semis / 12.0)
    saw = T._polyblep_saw(f, rng.uniform())
    saw2 = T._polyblep_saw(f * 1.004, rng.uniform())
    subf = f * 2 ** sub_oct
    s = np.sin(2 * np.pi * np.cumsum(subf) / SR)
    fenv = np.exp(-t / tau)
    fc = np.minimum(140 + 1700 * vel * bright * fenv + 260, 9000)
    tone = svf_tv((saw + 0.6 * saw2) * 0.5, fc, 1.1, 0)
    amp = np.minimum(t / 0.003, 1) * (0.82 + 0.18 * np.exp(-t / 0.05))
    nd = int(dur * SR)
    amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.008)
    return (softclip(tone * drive, 1.5) * 0.55 + s * sub) * amp * vel


def sub_boom(vel=1.0, f0=90.0, f1=40.0, sweep=0.18, decay=0.4, length=1.1):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / sweep)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(t / 0.004, 1)
    return _taper(softclip(y * 1.3, 1.2)) * vel
