"""Synthesis primitives written for the COVID-19 hooks (new in this episode).

* band-limited PolyBLEP saw / pulse oscillators driven by a per-sample frequency array (glides, vibrato,
  pitch envelopes) with FIXED start phases, so the same note always has the same level (the PTSD/Lake Nyos
  lesson: random oscillator phases made notes differ by up to 6 dB)
* a zero-delay-feedback 4-pole ladder low-pass with per-sample cutoff and soft saturation (Moog/Juno style)
* Juno-style stereo chorus, a filtered ping-pong delay, asymmetric tape saturation
* note-pitch builder (glide, scoop, vibrato, fall) and envelopes
"""
import numpy as np
from numba import njit
from dsp import SR, midi_hz, butter, onepole_lp

TAU = 2 * np.pi


# ------------------------------------------------------------------ oscillators
@njit(cache=True)
def _blep(t, dt):
    if t < dt:
        t = t / dt
        return t + t - t * t - 1.0
    elif t > 1.0 - dt:
        t = (t - 1.0) / dt
        return t * t + t + t + 1.0
    return 0.0


@njit(cache=True)
def osc_saw(freq, phase0):
    n = freq.shape[0]
    y = np.empty(n)
    ph = phase0 % 1.0
    for i in range(n):
        dt = freq[i] / 48000.0
        y[i] = 2.0 * ph - 1.0 - _blep(ph, dt)
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return y


@njit(cache=True)
def osc_pulse(freq, pw, phase0):
    """pw: per-sample pulse width array (0..1)."""
    n = freq.shape[0]
    y = np.empty(n)
    ph = phase0 % 1.0
    for i in range(n):
        dt = freq[i] / 48000.0
        w = pw[i]
        v = 1.0 if ph < w else -1.0
        v += _blep(ph, dt)
        p2 = ph - w
        if p2 < 0.0:
            p2 += 1.0
        v -= _blep(p2, dt)
        y[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return y


def osc_sine(freq, phase0=0.0):
    return np.sin(TAU * (np.cumsum(freq) / SR + phase0))


def osc_tri(freq, phase0=0.0):
    ph = (np.cumsum(freq) / SR + phase0) % 1.0
    return 4 * np.abs(ph - 0.5) - 1


# ------------------------------------------------------------------ ladder filter
@njit(cache=True)
def ladder(x, fc, res, drive):
    """ZDF (TPT) 4-pole ladder low-pass, per-sample cutoff fc (Hz), resonance 0..~1.1, input drive.
    Saturation is applied at the input (tanh), which keeps it stable and warm."""
    n = x.shape[0]
    y = np.zeros(n)
    s1 = 0.0
    s2 = 0.0
    s3 = 0.0
    s4 = 0.0
    k = 4.0 * res
    for i in range(n):
        f = fc[i]
        if f < 10.0:
            f = 10.0
        if f > 20000.0:
            f = 20000.0
        g = np.tan(np.pi * f / 48000.0)
        G = g / (1.0 + g)
        # estimate of output (zero-delay feedback, linearised)
        S = (G * G * G * s1 + G * G * s2 + G * s3 + s4) / (1.0 + g)
        GG = G * G * G * G
        u = (np.tanh(x[i] * drive) - k * S) / (1.0 + k * GG)
        v = (u - s1) * G
        lp1 = v + s1
        s1 = lp1 + v
        v = (lp1 - s2) * G
        lp2 = v + s2
        s2 = lp2 + v
        v = (lp2 - s3) * G
        lp3 = v + s3
        s3 = lp3 + v
        v = (lp3 - s4) * G
        lp4 = v + s4
        s4 = lp4 + v
        y[i] = lp4
    return y


# ------------------------------------------------------------------ envelopes / pitch
def env_adsr(n, nd, a=0.003, d=0.1, s=0.7, r=0.05, curve=4.0):
    """Exponential ADSR over n samples with a gate of nd samples."""
    t = np.arange(n) / SR
    na = max(int(a * SR), 1)
    e = np.empty(n)
    att = np.minimum(t / max(a, 1e-4), 1.0)
    dec = s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4))
    e = np.where(np.arange(n) < na, att, dec)
    if nd < n:
        lvl = e[max(nd - 1, 0)]
        tr = (np.arange(n - nd)) / SR
        e[nd:] = lvl * np.exp(-tr / max(r, 1e-4) * (curve / 4.0) * 1.6)
    return e


def env_perc(n, a=0.001, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-5), 1.0) * np.exp(-t / d)


def pitch_curve(midi, n, glide_from=None, glide_t=0.04, scoop=0.0, scoop_t=0.05, vib=0.0, vib_rate=5.2,
                vib_delay=0.18, fall=0.0, fall_t=0.12, nd=None, drop=0.0, drop_t=0.03):
    """Per-sample frequency (Hz) for one note. scoop: semitones below, rising in scoop_t.
    drop: semitones ABOVE at the attack falling to pitch in drop_t (the 'bounce'). fall: semitones fall at release."""
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if glide_from is not None:
        m += (glide_from - midi) * np.exp(-t / max(glide_t / 3.0, 1e-4))
    if scoop:
        m -= scoop * np.exp(-t / (scoop_t / 3.0))
    if drop:
        m += drop * np.exp(-t / drop_t)
    if vib:
        ramp = np.clip((t - vib_delay) / 0.25, 0, 1)
        m += vib * ramp * np.sin(TAU * vib_rate * t)
    if fall and nd is not None:
        tr = np.maximum(t - nd / SR + fall_t, 0)
        m -= fall * (tr / fall_t) ** 2
    return midi_hz(m)


# ------------------------------------------------------------------ effects
def tape(x, drive=1.2, asym=0.08, tone=14000):
    """Warm asymmetric saturation + gentle top roll-off; level-preserving for small signals."""
    y = np.tanh(drive * (x + asym)) - np.tanh(drive * asym)
    y /= drive * (1 - np.tanh(drive * asym) ** 2)
    if tone:
        y = onepole_lp(y, tone)
    return y


def chorus(x, rate=(0.51, 0.83), depth_ms=(1.9, 2.3), base_ms=6.5, mix=0.5, seed=0):
    """Juno-style stereo chorus. x mono or stereo -> stereo."""
    if x.ndim == 2:
        m = x.mean(axis=1)
        dry = x
    else:
        m = x
        dry = np.stack([x, x], axis=1)
    n = len(m)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    idx = np.arange(n)
    for ch in range(2):
        r = rate[ch % 2]
        lfo = np.sin(TAU * r * t + (0 if ch == 0 else np.pi * 0.5) + seed)
        d = (base_ms + depth_ms[ch % 2] * lfo) * 0.001 * SR
        out[:, ch] = np.interp(idx - d, idx, m, left=0.0)
    wet = np.stack([out[:, 0] - 0.3 * out[:, 1], out[:, 1] - 0.3 * out[:, 0]], axis=1)
    return dry * (1 - mix * 0.5) + wet * mix


@njit(cache=True)
def _pingpong(xl, xr, dl, dr, fb, a_lp):
    n = xl.shape[0]
    L = np.zeros(n)
    R = np.zeros(n)
    bl = np.zeros(n + dl + 1)
    br = np.zeros(n + dr + 1)
    zl = 0.0
    zr = 0.0
    for i in range(n):
        yl = bl[i - dl] if i >= dl else 0.0
        yr = br[i - dr] if i >= dr else 0.0
        zl = zl + a_lp * (yl - zl)
        zr = zr + a_lp * (yr - zr)
        L[i] = zl
        R[i] = zr
        # cross feedback: left input feeds right line and vice versa (ping-pong)
        bl[i] = xl[i] + fb * zr
        br[i] = xr[i] + fb * zl
    return L, R


def pingpong(x, delay_s, fb=0.35, lp=5000.0, hp=300.0, offset_s=None):
    """Filtered ping-pong delay. Returns the WET signal only (stereo)."""
    if x.ndim == 1:
        x = np.stack([x, x * 0.0], axis=1)
    dl = int(delay_s * SR)
    dr = int((offset_s if offset_s is not None else delay_s) * SR)
    a = 1 - np.exp(-TAU * lp / SR)
    L, R = _pingpong(x[:, 0] + 0.0, x[:, 1] + 0.0, dl, dr, fb, a)
    y = np.stack([L, R], axis=1)
    return butter(y, "high", hp)


def haas(x, ms=9.0, side=0.5):
    """Mono -> stereo widening by a short delayed copy on one side (keep < 120 Hz mono at the mix bus)."""
    d = int(ms * 0.001 * SR)
    r = np.concatenate([np.zeros(d), x[:-d]])
    return np.stack([x, x * (1 - side) + r * side], axis=1)
