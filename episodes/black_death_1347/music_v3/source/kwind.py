"""
Vendored (via Black Death V2) from KURU V2 (kuru/v2/wind.py, approved V3 track) for THE BLACK DEATH V2 -- wind voices from real recordings (VCSL, CC0): the "bamboo flute" and the ocarina; V3 adds the soprano recorder banks ("sop").

The VCSL baroque recorders and ocarinas are labelled an octave below the pitch they sound; every zone is
measured (pYIN median over the steady part) and resampled to the exact target pitch.

What makes a recorder sound like a bamboo flute here:
  * scoops   : most accented notes start up to a semitone flat and bend up (finger slide / half-holing)
  * slurs    : legato notes skip the sample's tongued attack and glide from the previous pitch
  * vibrato  : delayed, slightly irregular breath vibrato on held notes only
  * breath   : a little band-passed air that follows the note envelope (bansuri-like breathiness)
  * falls    : phrase ends can droop a little in pitch as the breath runs out
  * tone     : darker top (low-pass), a soft 1.2 kHz body bump, no baroque brilliance
"""
import os, glob, pickle
import numpy as np
import soundfile as sf
import librosa
import kdsp as D
from kdsp import SR

VCSL_DIR = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "work", "cache")
os.makedirs(CACHE, exist_ok=True)

V = VCSL_DIR
EB = os.path.join(V, "Aerophones/Edge-blown Aerophones")
_cache = {}


def _measure(files, key):
    cp = os.path.join(CACHE, f"wind_{key}.pkl")
    if os.path.exists(cp):
        return pickle.load(open(cp, "rb"))
    zones = []
    for p in files:
        x, sr = sf.read(p, always_2d=True)
        m = x.mean(1)
        if sr != SR:
            m = librosa.resample(m, orig_sr=sr, target_sr=SR)
        a = np.abs(m)
        i0 = int(np.argmax(a > 0.03 * a.max()))
        m = m[max(0, i0 - int(0.002 * SR)):]
        seg = m[int(0.12 * SR):int(0.9 * SR)] if len(m) > 1.0 * SR else m[int(0.02 * SR):]
        f0, _, _ = librosa.pyin(seg, fmin=150, fmax=2400, sr=SR, frame_length=4096)
        f = float(np.nanmedian(f0))
        # steady-part RMS for level matching
        st = m[int(0.15 * SR):int(0.6 * SR)] if len(m) > 0.7 * SR else m[:int(0.2 * SR)]
        zones.append(dict(path=p, x=m.astype(np.float32), midi=69 + 12 * np.log2(f / 440),
                          rms=float(np.sqrt(np.mean(st ** 2)) + 1e-6), dur=len(m) / SR))
    pickle.dump(zones, open(cp, "wb"))
    return zones


def bank(name):
    if name in _cache:
        return _cache[name]
    G = {
        "flute_sus": [f"{EB}/Baroque Alto Recorder/Sustain/*.wav", f"{EB}/Baroque Tenor Recorder/Sustain/*.wav"],
        "flute_vib": [f"{EB}/Baroque Alto Recorder/SusVib/*.wav"],
        "flute_stac": [f"{EB}/Baroque Alto Recorder/Staccato/*.wav", f"{EB}/Baroque Tenor Recorder/Staccato/*.wav"],
        "sop_sus": [f"{EB}/Baroque Soprano Recorder/Sustain/*.wav"],
        "sop_stac": [f"{EB}/Baroque Soprano Recorder/Staccato/*.wav"],
        "oca_sus": [f"{EB}/Ocarina, Typical/Sustains/Sus/*.wav"],
        "oca_vib": [f"{EB}/Ocarina, Typical/Sustains/SusVib/*.wav"],
    }[name]
    files = sorted(sum([glob.glob(g) for g in G], []))
    z = _measure(files, name)
    _cache[name] = z
    return z


def _pick(zones, midi):
    # prefer a zone at or just above the target (shifting down keeps the air noise natural)
    d = [abs(z["midi"] - midi) + (0.35 if z["midi"] < midi - 0.05 else 0.0) for z in zones]
    return zones[int(np.argmin(d))]


def note(midi, dur, vel=0.8, inst="flute", art="tongue", prev=None, scoop=0.0, scoop_t=0.06, vib=None,
         fall=0.0, fall_t=0.12, breath=0.12, rel=0.05, seed=0):
    """render one wind note (mono). art: 'tongue' (sample attack) | 'slur' (glide from prev, no attack) |
    'stac' (short tongued staccato sample). vib: None = auto (held notes), 0 = off, else depth in cents."""
    r = np.random.default_rng(seed)
    if inst == "sop":
        zones = bank("sop_stac") if art == "stac" else bank("sop_sus")
    elif art == "stac" and inst == "flute":
        zones = bank("flute_stac")
    elif inst == "flute":
        zones = bank("flute_vib") if (vib or 0) > 25 else bank("flute_sus")
    else:
        zones = bank("oca_vib") if (vib or 0) > 25 else bank("oca_sus")
    z = _pick(zones, midi)
    x = z["x"].astype(np.float64)
    L = dur + rel + 0.02
    n = int(L * SR)
    t = np.arange(n) / SR
    # ---- pitch curve (semitones relative to the zone)
    p = np.full(n, midi - z["midi"])
    if art == "slur" and prev is not None:
        g = 0.035
        p += (prev - midi) * np.exp(-t / (g / 3))
    if scoop:
        p -= scoop * np.exp(-t / (scoop_t / 2.5))
    if vib is None:
        vib = 22 if dur > 0.32 else 0
    if vib and dur > 0.22:
        onset = min(0.16, dur * 0.4)
        ramp = np.clip((t - onset) / 0.18, 0, 1)
        rate = 5.3 + 0.4 * np.sin(2 * np.pi * 0.7 * t + r.uniform(0, 6))
        ph = 2 * np.pi * np.cumsum(rate) / SR + r.uniform(0, 6)
        p += (vib / 100) * ramp * np.sin(ph) * (t < dur + 0.01)
    if fall:
        p -= fall * np.clip((t - (dur - fall_t)) / fall_t, 0, 1) ** 2
    # tiny pitch drift (a held breath is never perfectly still)
    p += 0.04 * np.sin(2 * np.pi * 0.9 * t + r.uniform(0, 6))
    ratio = 2 ** (p / 12)
    start = 0.0
    if art == "slur":
        start = 0.18 * SR          # skip the tongued attack, enter on the steady tone
    need = start + np.sum(ratio) + 4
    if need > len(x):              # sustain sample too short (very long note): loop-free stretch of the tail
        start = max(0.0, len(x) - np.sum(ratio) - 4)
    y = D.resample_play(x, ratio, start=start)
    # ---- envelope
    env = np.ones(n)
    if art == "slur":
        a = int(0.018 * SR)
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    else:
        a = int(0.003 * SR)
        env[:a] = np.linspace(0, 1, a)
    # held notes breathe: a little swell then ease
    if dur > 0.3:
        env *= 0.9 + 0.12 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    e0 = int(dur * SR)
    R = int(rel * SR)
    if e0 < n:
        env[e0:e0 + R] *= np.cos(np.linspace(0, np.pi / 2, min(R, n - e0))) ** 2
        env[e0 + R:] = 0
    y = y * env
    # ---- breath: air noise shaped like the note
    if breath:
        nz = D.bp(r.standard_normal(n), 1800 if inst == "oca" else 2600, 0.9)
        nz = D.lp(nz, 6500)
        ae = env * (1.0 + 1.8 * np.exp(-t / 0.05) * (art != "slur"))
        y += nz * ae * breath * 0.18 * z["rms"] / 0.05
    y *= vel * (0.06 / z["rms"])
    return y


def phrase(notes, t0, step_time, inst="flute", vel=1.0, seed=1, legato=True, default_scoop=0.0):
    """notes: list of dict(s=start_step, l=len_steps, m=midi, art?, scoop?, vib?, fall?, v?)
    step_time(s) -> seconds (absolute grid time). returns list of (t, mono_audio)."""
    # articulation: a note slurs from its predecessor when it starts exactly where that one ends
    arts = []
    for k, nt in enumerate(notes):
        a = nt.get("art")
        if a is None:
            adj = k > 0 and abs(notes[k - 1]["s"] + notes[k - 1]["l"] - nt["s"]) < 1e-6
            same = k > 0 and notes[k - 1]["m"] == nt["m"]
            want = nt.get("slur") if legato == "marked" else (legato and not nt.get("tongue"))
            a = "slur" if (want and adj and not same) else "tongue"
        arts.append(a)
    out = []
    for k, nt in enumerate(notes):
        ts = step_time(nt["s"])
        te = step_time(nt["s"] + nt["l"])
        nxt_slur = k + 1 < len(notes) and arts[k + 1] == "slur"
        gate = 1.0 if nxt_slur else nt.get("gate", 0.9)
        d = (te - ts) * gate
        art = arts[k]
        prev = notes[k - 1]["m"] if (k > 0 and art == "slur") else None
        y = note(nt["m"], d, vel * nt.get("v", 1.0), inst, art, prev, nt.get("scoop", default_scoop),
                 nt.get("scoop_t", 0.06), nt.get("vib"), nt.get("fall", 0.0), nt.get("fall_t", 0.12),
                 nt.get("breath", 0.12), rel=0.03 if nxt_slur else 0.05, seed=seed * 101 + k)
        tt = ts - (0.012 if art == "slur" else 0.0)
        out.append((tt, y))
    return out
