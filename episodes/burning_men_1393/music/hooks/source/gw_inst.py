"""GUINEA WORM instruments (new in this episode). Mono unless stated; the mixer pans and widens.

Real recordings (VCSL, CC0), pitch MEASURED at load and every zone LEVELLED by its RMS (first 150 ms), so a
melody never jumps in level when it crosses a sample boundary (music_hooks.md §5):
  * balafon     - West African frame xylophone with gourd resonators and buzzing membranes (hard / soft /
                  traditional mallets, 3 velocity layers; labels sound an octave higher)
  * marimba     - Outrigger mallets, 3 dynamics (labels an octave below the sound)
  * xylophone   - hard mallets (bright, dry: C's fast wooden patterns)
  * kalimba     - Kenya (mbira6) and Tanzania (mbira3) thumb pianos, each tine measured and retuned
  * nyunga      - nyunga-nyunga mbira (Mozambique), as in Kuru V2
  * log drum, agogo, congas / tumba / quinto, bongos, cajon, shakers, cabasa, claves, frame drum
Hybrid / synthesised:
  * djembe      - no djembe exists in VCSL: the BASS is a struck-membrane model (pitch-dropping body + palm
                  thud) layered with a real tumba pitched down; the TONE is a real conga open tone pitched up;
                  the SLAP is a real muted quinto pitched up with a short bright crack
  * water drops - tuned bubble model (Minnaert resonance whose pitch rises as the bubble closes, an impact
                  tick and a faint second bubble): plays notes, so the water can carry the melody
  * basses      - 'bounce' (Kuru's rubber bass: waveshaped sine + sub, octave pops), 'deep_roll' (B: round
                  sine-heavy pulse with a soft filter pluck), 'stomp' (C: square/saw punch with drive for phone
                  speakers and a clean sub)
Every voice is deterministic (fixed phases, seeded noise).
"""
import os
import re
import glob
import functools
import numpy as np
from dsp import SR, midi_hz, butter, filt, softclip
from synthcore import osc_saw, osc_pulse, osc_sine, ladder, env_adsr
import samples as S
import cp_inst as C

TAU = 2 * np.pi
_NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
VC = S.VCSL
ID = "Idiophones/Struck Idiophones"
PI = "Idiophones/Plucked Idiophones"
MB = "Membranophones/Struck Membranophones"


def _rng(seed):
    return np.random.default_rng(seed)


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-12)


# ============================================================================ tuned, levelled zones
def _refine(y, m):
    """Refine a zone's measured pitch: the strongest spectral peak within +-60 cents of it over 30-200 ms (the
    part of the ring the ear tunes to; Hann, zero-padded to 2^18, parabolic interpolation). It cannot jump an
    octave, only correct a few cents."""
    seg = y[int(0.03 * SR): int(0.2 * SR)]
    if len(seg) < int(0.1 * SR):
        return m
    nfft = 1 << 18
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), nfft))
    fr = np.fft.rfftfreq(nfft, 1 / SR)
    f0 = midi_hz(m)
    w = np.where((fr > f0 * 2 ** (-60 / 1200)) & (fr < f0 * 2 ** (60 / 1200)))[0]
    if len(w) < 3:
        return m
    k = w[np.argmax(spec[w])]
    a, b, c = np.log(spec[k - 1:k + 2] + 1e-12)
    d = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) != 0 else 0.0
    f = (k + d) * SR / nfft
    return float(69 + 12 * np.log2(f / 440.0))


def _onset(y, thresh_db=-24.0, pre=0.0015):
    """Re-trim a zone at its real strike: the first point where the 2 ms RMS reaches thresh_db below its maximum
    (some VCSL takes carry a faint handling click tens of ms before the note, which a peak threshold keeps)."""
    e = np.sqrt(np.convolve(y ** 2, np.ones(96) / 96, "same"))
    i = int(np.argmax(e > e.max() * 10 ** (thresh_db / 20)))
    i0 = max(i - int(pre * SR), 0)
    out = y[i0:].copy()
    f = min(int(0.0005 * SR), len(out))
    out[:f] *= np.linspace(0, 1, f)
    return out


@functools.lru_cache(maxsize=None)
def lzones(pattern, regex, shift, lo=21, hi=110):
    """cp_inst.zones + a pitch refinement (_refine) + per-zone levelling: each zone is scaled so that the RMS
    of its attack (4-60 ms) and of its first 150 ms both sit near the instrument's median (geometric blend),
    so neither the strike nor the ring jumps when a melody crosses a zone boundary."""
    zs = C.zones(pattern, regex, shift, lo, hi)
    if not zs:
        raise FileNotFoundError(pattern)
    zs = [(_refine(y, m), _onset(y), f) for m, y, f in zs]
    r1 = np.array([np.sqrt(np.mean(z[1][int(0.004 * SR): int(0.06 * SR)] ** 2)) for z in zs])
    r2 = np.array([np.sqrt(np.mean(z[1][int(0.004 * SR): int(0.15 * SR)] ** 2)) for z in zs])
    k = np.sqrt((np.median(r1) / np.maximum(r1, 1e-9)) * (np.median(r2) / np.maximum(r2, 1e-9)))
    return tuple((m, y * g, f) for (m, y, f), g in zip(zs, k))


def _play(zs, midi, vel, length, release):
    m0, y, _ = min(zs, key=lambda z: abs(z[0] - midi))
    r = 2 ** ((midi - m0) / 12.0)
    n = int(min(len(y) / r, (length + release * 4) * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    nd = min(int(length * SR), n)
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR))
    return _taper(out) * vel


BALAFON = {"hard": f"{ID}/Balafon/Hard Mallet/EthnicXylo_hardM_*_vl{{L}}_rr1_Mid.wav",
           "soft": f"{ID}/Balafon/Soft Mallet/EthnicXylo_softM_*_vl{{L}}_rr*_Mid.wav"}


def balafon(midi, dur=0.4, vel=1.0, mallet="hard", release=0.09):
    L = 1 if vel < 0.45 else (2 if vel < 0.8 else 3)
    zs = lzones(BALAFON[mallet].format(L=L), r"_([A-G]#?)(\d)_vl", 12)
    return butter(_play(zs, midi, vel, max(dur, 0.12), release), "high", 120)


MARIMBA = f"{ID}/Marimba/Marimba_hit_Outrigger_*_{{d}}_01.wav"


def marimba(midi, dur=0.4, vel=1.0, release=0.1):
    d = "soft" if vel < 0.5 else ("med" if vel < 0.85 else "loud")
    zs = lzones(MARIMBA.format(d=d), r"_([A-G]#?)(\d)_(?:soft|med|loud)", 12)
    return butter(_play(zs, midi, vel, max(dur, 0.15), release), "high", 90)


XYLO = f"{ID}/Xylophone/Hard Mallets/Xylo_Hard_*_{{d}}_01_far.wav"


def xylo(midi, dur=0.25, vel=1.0, release=0.07):
    d = "pp" if vel < 0.6 else "ff"
    zs = lzones(XYLO.format(d=d), r"_([A-G]#?)(\d)_(?:pp|ff)", 12)     # sounds an octave above the label
    return butter(_play(zs, midi, vel, max(dur, 0.08), release), "high", 200)


KAL_TZ = f"{PI}/Kalimba, Tanzania/MBira3_pluck_Main_*.wav"
KAL_KE = f"{PI}/Kalimba, Kenya/Mbira6_Normal_MainSpirit_*_vl3_rr*.wav"


def kalimba(midi, dur=0.5, vel=1.0, kind="tz", release=0.14):
    if kind == "tz":
        zs = lzones(KAL_TZ, r"_Main_([A-G]#?)(\d)_k", 12, lo=48)       # the three lowest tines are buzz, not pitch
    else:
        zs = lzones(KAL_KE, r"_MainSpirit_([A-G]#?)(\d)_k", 12, lo=48, hi=82)
    return butter(_play(zs, midi, vel, max(dur, 0.2), release), "high", 150)


NYUNGA = f"{PI}/Nyunga Nyunga, Mozambique, Low F/*.wav"


def nyunga(midi, dur=0.5, vel=1.0, release=0.2):
    zs = lzones(NYUNGA, r"_([A-G]#?)(\d)_", 12, lo=40)
    return butter(_play(zs, midi, vel, max(dur, 0.2), release), "high", 150)


# ============================================================================ percussion (VCSL)
KIT = {
    "tumba": f"{MB}/Conga/Tumba_HitN_v*_rr*_Sum.wav",
    "tumba_m": f"{MB}/Conga/Tumba_HitFM_v*_rr*_Sum.wav",
    "conga": f"{MB}/Conga/Conga_HitN_v*_rr*_Sum.wav",
    "conga_m": f"{MB}/Conga/Conga_HitFM_v*_rr*_Sum.wav",
    "quinto": f"{MB}/Conga/Quinto_HitN_v*_rr*_Sum.wav",
    "quinto_m": f"{MB}/Conga/Quinto_HitFM1_v*_rr*_Sum.wav",
    "bongo_h": f"{MB}/Bongos/BongoH_Hit1_v*_rr*_Mid.wav",
    "bongo_l": f"{MB}/Bongos/BongoL_Hit1_v*_rr*_Mid.wav",
    "bongo_hm": f"{MB}/Bongos/BongoH_HitMuted1_v*_rr*_Mid.wav",
    "log_hi": f"{ID}/Slit Drum/LogDrumHi_MedM_v*_rr1_Sum.wav",
    "log_lo": f"{ID}/Slit Drum/LogDrumLo_MedM_v*_rr1_Sum.wav",
    "agogo_hi": f"{ID}/Agogo Bells/Agogo_High_v*_rr1_Mid.wav",
    "agogo_lo": f"{ID}/Agogo Bells/Agogo_Low_v*_rr1_Mid.wav",
    "cajon_slap": f"{ID}/Cajon/Cajon_hit3_f_*.wav",
    "cajon_bass": f"{ID}/Cajon/Cajon_hit1_f_*.wav",
    "cajon_ghost": f"{ID}/Cajon/Cajon_hit3_mp_*.wav",
    "frame_lo": f"{MB}/Frame Drum/HDrumL_Hit_v*_Sum.wav",
    "frame_hi": f"{MB}/Frame Drum/HDrumS_Hit_v*_Sum.wav",
    "frame_m": f"{MB}/Frame Drum/HDrumS_HitMuted_v*_Sum.wav",
    "lshaker": f"{ID}/Shaker, Large/LShaker_Shake1*_Mid.wav",
    "darbuka": f"{MB}/Darbuka/Darbuka_3_hit_vl*.wav",        # KONZO: the glob had a typo (hitl) and never matched
    "darbuka_doum": f"{MB}/Darbuka/Darbuka_1_hit_vl*.wav",   # the low centre stroke (peak 145 Hz)
}


@functools.lru_cache(maxsize=None)
def takes(name):
    fs = sorted(glob.glob(os.path.join(VC, KIT[name])))
    if not fs:
        raise FileNotFoundError(KIT[name])
    out = []
    for f in fs:
        y = S.trim_onset(S.load(f).copy(), thresh_db=-30)
        out.append(_norm(y))
    return tuple(out)


def perc(name, vel=1.0, idx=0, pitch=0.0, length=0.6, decay=None, hp=None):
    y = takes(name)[idx % len(takes(name))]
    if pitch:
        r = 2 ** (pitch / 12.0)
        y = y[: int(length * SR * r) + 4]          # only what is heard (BURNING MEN: speed, same output)
        y = np.interp(np.arange(int(len(y) / r)) * r, np.arange(len(y)), y)
    y = y[: int(length * SR)].copy()
    if decay:
        y *= np.exp(-np.arange(len(y)) / SR / decay)
    if hp:
        y = butter(y, "high", hp)
    f = min(int(0.008 * SR), len(y))
    y[-f:] *= np.linspace(1, 0, f)
    return y * vel


# ============================================================================ djembe (hybrid)
def djembe(kind="tone", vel=1.0, idx=0, tune=0.0):
    """kind: 'bass' (palm in the centre), 'tone' (open edge), 'slap' (cracking edge), 'ghost' (light finger)."""
    r = _rng(1000 + idx * 7 + {"bass": 0, "tone": 1, "slap": 2, "ghost": 3}[kind])
    if kind == "bass":
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        f = (68 + 3 * tune) + 60 * np.exp(-t / 0.018)
        body = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(t / 0.0012, 1)
        thud = butter(r.standard_normal(n), "low", 900) * np.exp(-t / 0.012)
        real = perc("tumba", 1.0, idx, pitch=-4 + tune, length=0.5, decay=0.18)
        m = min(n, len(real))
        y = softclip(body * 1.3, 1.0) * 0.8 + 0.25 * _norm(thud)
        y[:m] += 0.55 * real[:m]
        return _taper(_norm(y) * vel)
    if kind == "tone":
        y = perc("conga", 1.0, idx, pitch=2.5 + tune, length=0.4, decay=0.13, hp=110)
        return _taper(_norm(y) * vel)
    if kind == "slap":
        y = perc("quinto_m", 1.0, idx, pitch=2.0 + tune, length=0.25, decay=0.06, hp=200)
        n = len(y)
        t = np.arange(n) / SR
        crack = butter(r.standard_normal(n), "band", [1400, 6500]) * np.exp(-t / 0.007)
        y = _norm(y) + 0.45 * _norm(crack)
        return _taper(_norm(y) * vel)
    y = perc("conga_m", 1.0, idx, pitch=3.0 + tune, length=0.15, decay=0.04, hp=250)
    return _taper(_norm(y) * vel * 0.6)


# ============================================================================ talking drum (A)
QUINTO_MIDI = 56.6          # measured pitch of the VCSL quinto open tone (pYIN and spectral peak agree)


def talking(start, end, vel=1.0, bend=0.09, delay=0.012, idx=0, length=0.42):
    """A talking drum from a REAL hand-drum hit: the VCSL quinto open tone, played back at a varying speed so
    its pitch moves from `start` to `end` (MIDI) the way a player squeezes the cords after the stroke: the
    stroke rings at `start` for `delay` s, then glides to `end` with time constant `bend`/3. start == end is
    a plain tuned stroke."""
    y = perc("quinto", 1.0, idx, length=0.6, decay=0.22, hp=90)
    n = int(length * SR)
    t = np.arange(n) / SR
    m = np.where(t < delay, start, end + (start - end) * np.exp(-(t - delay) / max(bend / 3, 1e-4)))
    pos = np.cumsum(2 ** ((m - QUINTO_MIDI) / 12.0)) - 1.0
    ok = pos < len(y) - 1
    out = np.zeros(n)
    out[ok] = np.interp(pos[ok], np.arange(len(y)), y)
    return _taper(_norm(out) * vel)


# ============================================================================ water drops (tuned)
def drop(midi, vel=1.0, size=1.0, decay=None, rise=4.0, seed=0, tick=0.25, second=0.18, drift=0.12, second_iv=12):
    """A tuned water drop. The bubble's resonance starts `rise` semitones LOW and closes up onto `midi` in
    ~18 ms (the 'plink' upward chirp everyone recognises as water), then rings with a soft upward drift. A
    small impact tick precedes it; a faint second bubble `second_iv` semitones higher (an octave: it can never
    clash with a chord) trails 12-25 ms later. size > 1 = a bigger,
    rounder, longer drop (the 'bloop'). `drift` (semitones) is the soft rise while it rings, centred on the
    note so the drop stays in tune with the instruments that double it."""
    r = _rng(seed)
    dec = decay if decay is not None else 0.085 * size
    n = int((dec * 6 + 0.06) * SR)
    t = np.arange(n) / SR
    m = midi - rise * np.exp(-t / (0.006 * size)) + drift * (1 - np.exp(-t / 0.08)) - drift * 0.35
    f = midi_hz(m)
    ph = TAU * np.cumsum(f) / SR + r.uniform(0, 0.3)
    env = np.minimum(t / 0.0015, 1) * np.exp(-t / dec)
    y = np.sin(ph) * env + 0.08 * np.sin(2 * ph) * env ** 2
    d2 = int(r.uniform(0.012, 0.025) * SR)
    f2 = midi_hz(midi + second_iv + r.uniform(-0.3, 0.3) - 3 * np.exp(-t[:-d2 or None] / 0.004)) if d2 else None
    if d2 and second:
        ph2 = TAU * np.cumsum(f2) / SR
        e2 = np.minimum(t[:n - d2] / 0.001, 1) * np.exp(-t[:n - d2] / (dec * 0.45))
        y[d2:] += second * np.sin(ph2) * e2
    if tick:
        k = int(0.004 * SR)
        nz = butter(r.standard_normal(k), "band", [1800, 7000]) * np.exp(-np.arange(k) / (0.0007 * SR))
        y[:k] += tick * _norm(nz) * 0.6
    y = butter(y, "high", 180)
    return _taper(_norm(y) * vel)


# ============================================================================ basses
def bounce(midi, dur, vel=1.0, pop=False, drive0=3.2, drive1=1.25, dtau=0.07, glide_from=None, glide=0.035,
           decay=None, lp=1800.0):
    """Kuru V2's rubber bounce bass (the 1M-view groove): a waveshaped sine that starts as a bright 'thwack'
    and rounds into a deep body, a clean sub underneath; `pop` = brighter octave pop."""
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if glide_from is not None:
        m += (glide_from - midi) * np.exp(-t / (glide / 3))
    f = midi_hz(m)
    ph = TAU * np.cumsum(f) / SR
    drv = drive1 + (drive0 - drive1) * np.exp(-t / dtau)
    if pop:
        drv = drv * 1.35
    body = np.tanh(drv * np.sin(ph)) / np.tanh(drv)
    sub = np.sin(ph) * 0.55
    y = 0.62 * body + sub + 0.12 * np.sin(2 * ph) * np.exp(-t / 0.15)
    env = np.minimum(1, t / 0.0025)
    env *= np.where(t < dur, 0.78 + 0.22 * np.exp(-t / 0.09), 0)
    rr = int(0.012 * SR)
    end = int(dur * SR)
    if 0 < end < n:
        env[end:end + rr] = env[end - 1] * np.linspace(1, 0, len(env[end:end + rr]))
    if decay:
        env = env * np.exp(-t / decay)
    y = butter(y * env, "low", lp if not pop else lp * 1.45, order=2)
    return _taper(y) * vel * 0.42


def deep_roll(midi, dur, vel=1.0, glide_from=None, cut=1.0):
    """B: the deep rolling bass. A sine-heavy body (the weight you feel), a narrow pulse through a ladder that
    plucks open a little on each note (the roll you hear on a phone), soft saturation."""
    n = int((dur + 0.03) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    mm = np.full(n, float(midi))
    if glide_from is not None:
        mm += (glide_from - midi) * np.exp(-t / 0.02)
    mm -= 0.6 * np.exp(-t / 0.008)
    f = midi_hz(mm)
    pul = osc_pulse(f, np.full(n, 0.28), 0.37)
    fc = 140 + 900 * cut * vel * np.exp(-t / 0.035) + 110
    tone = ladder(pul, fc, 0.3, 1.6)
    sub = osc_sine(f, 0.0)
    amp = env_adsr(n, nd, a=0.003, d=0.08, s=0.78, r=0.02)
    y = softclip((tone * 0.9 + sub * 1.05) * amp * 1.2, 1.0)
    return _taper(y) * vel * 0.5


def stomp(midi, dur, vel=1.0, glide_from=None, boing=0.0, bright=1.0):
    """C: the festival stomp bass. Square + saw with a hard ladder snap, a pitch 'boing' on accents, drive for
    phone harmonics, and a clean sine sub (an octave down for the high notes) so the floor still shakes."""
    n = int((dur + 0.035) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    mm = np.full(n, float(midi))
    if glide_from is not None:
        mm += (glide_from - midi) * np.exp(-t / 0.016)
    if boing:
        mm += boing * np.exp(-t / 0.02)
    f = midi_hz(mm)
    sq = osc_pulse(f, np.full(n, 0.5), 0.12)
    sw = osc_saw(f * 1.002, 0.47)
    fc = 230 + 2600 * bright * vel * np.exp(-t / 0.045) + 120
    tone = ladder(0.55 * sq + 0.45 * sw, fc, 0.45, 2.4)
    hi = midi >= 45
    sub = osc_sine(f * (0.5 if hi else 1.0), 0.0) * (0.6 if hi else 1.0)
    if hi:
        sub += 0.45 * osc_sine(f, 0.0)
    amp = env_adsr(n, nd, a=0.0018, d=0.1, s=0.6, r=0.016)
    y = softclip((tone * 1.2 + sub) * amp * 1.1, 1.0)
    return _taper(y) * vel * 0.55
