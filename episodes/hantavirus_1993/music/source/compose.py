#!/usr/bin/env python3
"""
HANTAVIRUS — DROWNING ON DRY LAND
Dark Western x dark dance. 136 BPM, D minor / D harmonic minor (+ Phrygian Eb, Hungarian G#).

Fully procedural: every sound is synthesised here (Karplus-Strong strings with
pitch warping, polyBLEP saws, synthesized drums and organic percussion),
arranged on a 16th-note grid, mixed on buses with sidechain, reverb and delay,
and mastered (glue compression, true-peak-safe limiting, loudness target).

Run:  python3 compose.py            -> HANTAVIRUS_DROWNING_ON_DRY_LAND.wav (+ cue sheet)
"""
import json
import os
import sys

import numpy as np
import scipy.signal as ss
import soundfile as sf

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
SR = 48000
BPM = 136.0
BEAT = 60.0 / BPM
STEP = BEAT / 4.0
BAR = BEAT * 4.0
NBARS = 36                      # 36 full bars + a final hit on bar 37's downbeat
TAIL = 1.25
LEN = int((NBARS * BAR + TAIL) * SR)
SWING = 0.06                    # fraction of a 16th that odd 16ths are delayed
TARGET_LUFS = -9.0
CEILING_DBTP = -1.0

RNG = np.random.default_rng(1993)


# ----------------------------------------------------------------------------- helpers
def mtof(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def T(bar, step=0.0):
    """Time in seconds of a grid position (bar, 16th step), with swing on odd 16ths."""
    s = bar * 16 + step
    t = s * STEP
    if abs(s - round(s)) < 1e-9 and int(round(s)) % 2 == 1:
        t += SWING * STEP
    return t


def sos_lp(fc, order=2):
    return ss.butter(order, min(fc, SR * 0.45), 'low', fs=SR, output='sos')


def sos_hp(fc, order=2):
    return ss.butter(order, fc, 'high', fs=SR, output='sos')


def sos_bp(lo, hi, order=2):
    return ss.butter(order, [lo, min(hi, SR * 0.45)], 'band', fs=SR, output='sos')


def filt(x, sos):
    return ss.sosfilt(sos, x, axis=-1)


def biquad(kind, f0, gain_db=0.0, q=0.707):
    """RBJ cookbook biquads -> sos row."""
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * q)
    cw = np.cos(w0)
    if kind == 'peak':
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]
        a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    elif kind == 'lowshelf':
        sq = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) - (A - 1) * cw + sq), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sq)]
        a = [(A + 1) + (A - 1) * cw + sq, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sq]
    elif kind == 'highshelf':
        sq = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) + (A - 1) * cw + sq), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sq)]
        a = [(A + 1) - (A - 1) * cw + sq, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sq]
    else:
        raise ValueError(kind)
    b = np.array(b) / a[0]
    a = np.array(a) / a[0]
    return np.concatenate([b, a])[None, :]


def eq(x, *rows):
    return ss.sosfilt(np.vstack(rows), x, axis=-1)


def noise(n, rng=RNG):
    return rng.standard_normal(n)


def tvec(n):
    return np.arange(n) / SR


def fade_tail(x, ms=8):
    m = min(len(x), int(ms * SR / 1000))
    if m > 1:
        x[-m:] *= np.linspace(1, 0, m) ** 2
    return x


def pan_gains(p):
    """constant-power pan, p in [-1, 1]"""
    a = (p + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


class Bus:
    def __init__(self, name):
        self.name = name
        self.x = np.zeros((2, LEN))

    def put(self, sig, t, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= LEN:
            return
        if i < 0:
            sig = sig[..., -i:]
            i = 0
        if sig.ndim == 1:
            gl, gr = pan_gains(pan)
            n = min(len(sig), LEN - i)
            self.x[0, i:i + n] += sig[:n] * gl * gain
            self.x[1, i:i + n] += sig[:n] * gr * gain
        else:
            n = min(sig.shape[1], LEN - i)
            self.x[:, i:i + n] += sig[:, :n] * gain


# ----------------------------------------------------------------------------- reverb / delay
def make_ir(t60, length, predelay, hf_ratio, seed, er=True):
    rng = np.random.default_rng(seed)
    n = int(length * SR)
    t = tvec(n)
    chans = []
    for ch in range(2):
        nz = rng.standard_normal(n)
        lo = filt(nz, sos_lp(450))
        mid = filt(nz, sos_bp(450, 4000))
        hi = filt(nz, sos_hp(4000))
        env = lambda T60: 10 ** (-3 * t / T60)
        ir = lo * env(t60 * 1.1) + mid * env(t60) + hi * env(t60 * hf_ratio)
        ir *= np.minimum(1, t / 0.012)              # soft onset (diffuse build-up)
        if er:                                      # a few early reflections
            for k in range(7):
                d = int((0.004 + rng.uniform(0, 0.045)) * SR)
                ir[d] += rng.uniform(0.3, 0.8) * (-1) ** rng.integers(2) * 6
        pd = int(predelay * SR)
        ir = np.concatenate([np.zeros(pd), ir])[:n]
        chans.append(ir)
    ir = np.array(chans)
    ir /= np.sqrt(np.sum(ir ** 2) / 2)
    return ir


def convolve_st(x, ir):
    out = np.zeros_like(x)
    for ch in range(2):
        out[ch] = ss.fftconvolve(x[ch], ir[ch])[:LEN]
    return out


def pingpong(x, delay_s, fb, taps, lp_hz=3500, hp_hz=300):
    d = int(round(delay_s * SR))
    mono = 0.5 * (x[0] + x[1])
    sig = filt(mono, sos_hp(hp_hz))
    out = np.zeros_like(x)
    lp = sos_lp(lp_hz, 1)
    for k in range(1, taps + 1):
        sig = filt(sig, lp)
        ch = (k + 1) % 2
        out[ch, k * d:] += (fb ** (k - 1)) * sig[:LEN - k * d]
    return out


# ----------------------------------------------------------------------------- oscillators
def saw_blep(freq, n, phase0=0.0):
    f = np.broadcast_to(np.asarray(freq, float), (n,))
    dt = f / SR
    ph = (phase0 + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    tt = ph[m] / dt[m]
    y[m] -= tt + tt - tt * tt - 1
    m = ph > 1 - dt
    tt = (ph[m] - 1) / dt[m]
    y[m] -= tt * tt + tt + tt + 1
    return y


def warp(x, semis):
    """Variable-rate playback: semis is a per-output-sample pitch offset curve."""
    r = 2 ** (semis / 12.0)
    pos = np.cumsum(r) - r[0]
    pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x)


# ----------------------------------------------------------------------------- Karplus-Strong string
_ks_cache = {}


def ks(freq, dur, t60, bright=0.5, pick=0.13, s=0.5, seed=0):
    key = (round(freq, 3), round(dur, 4), t60, bright, pick, s, seed)
    if key in _ks_cache:
        return _ks_cache[key]
    n = int(dur * SR)
    P = SR / freq
    N = int(np.floor(P - s - 0.1))
    d = P - s - N
    c = (1 - d) / (1 + d)
    g = 10 ** (-3 / (t60 * freq))
    a = np.zeros(N + 3)
    a[0] = 1.0
    a[1] += c
    a[N] -= g * (1 - s) * c
    a[N + 1] -= g * ((1 - s) + s * c)
    a[N + 2] -= g * s
    b = [1.0, c]
    rng = np.random.default_rng(seed + int(freq * 10))
    L = int(round(P))
    exc = rng.uniform(-1, 1, L)
    p = 1 - bright
    exc = ss.lfilter([1 - p], [1, -p], exc)
    k = max(1, int(pick * L))
    exc = exc - np.concatenate([np.zeros(k), exc[:-k]])
    exc -= exc.mean()
    exc /= np.max(np.abs(exc)) + 1e-9
    x = np.zeros(n)
    x[:min(L, n)] = exc[:min(L, n)]
    y = ss.lfilter(b, a, x)
    y = filt(y, sos_hp(40, 1))
    _ks_cache[key] = y
    return y


# ----------------------------------------------------------------------------- instruments
def pluck_note(midi, hold, vel=1.0, seed=0, bright=0.82):
    """Sinister plucked string: bright KS, nasal pick position, short twang pitch-drop."""
    f = mtof(midi)
    ring = hold + 0.09
    y = ks(f, ring + 0.05, t60=0.75, bright=bright, pick=0.11, s=0.45, seed=seed % 4)
    t = tvec(len(y))
    y = warp(y, 0.32 * np.exp(-t / 0.012))
    t = tvec(len(y))
    env = np.where(t < hold, 1.0, np.exp(-(t - hold) / 0.035))
    y = y * env
    y = y[:int(ring * SR)]
    return fade_tail(y, 5) * vel


def guitar_note(midi, hold, art='', vel=1.0, seed=0):
    """Twangy desert guitar: softer pick, long sustain, slides and delayed vibrato."""
    f = mtof(midi)
    total = hold + 0.25
    y = ks(f, total + 0.4, t60=2.6, bright=0.55, pick=0.22, s=0.5, seed=seed % 3)
    t = tvec(len(y))
    semis = np.zeros(len(y))
    if 'slide' in art:
        semis += -2.0 * np.clip(1 - t / 0.085, 0, 1) ** 2
    if 'bend' in art:
        semis += -1.0 * np.clip(1 - (t - 0.12) / 0.12, 0, 1) * (t > 0.0)
    if 'drop' in art:   # fall-off at the end
        semis += -5.0 * np.clip((t - hold + 0.12) / 0.2, 0, 1) ** 2
    if 'vib' in art:
        depth = 0.32 * np.clip((t - 0.22) / 0.35, 0, 1)
        semis += depth * np.sin(2 * np.pi * 5.4 * t)
    else:
        semis += 0.06 * np.sin(2 * np.pi * 4.8 * t)
    y = warp(y, semis)
    t = tvec(len(y))
    env = np.where(t < hold, 1.0, np.exp(-(t - hold) / 0.07))
    y = (y * env)[:int(total * SR)]
    return fade_tail(y, 6) * vel


def glass_note(midi, hold, vel=1.0):
    """Haunting glass lead (pure partials, no noise)."""
    f = mtof(midi)
    n = int((hold + 0.35) * SR)
    t = tvec(n)
    vib = 0.14 * np.clip((t - 0.18) / 0.3, 0, 1) * np.sin(2 * np.pi * 5.1 * t)
    glide = -0.6 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(f * 2 ** ((vib + glide) / 12)) / SR
    y = np.sin(ph) + 0.22 * np.sin(2 * ph + 0.3) + 0.07 * np.sin(3 * ph) + 0.04 * np.sin(5 * ph)
    env = np.minimum(1, t / 0.035) * np.where(t < hold, 1.0, np.exp(-(t - hold) / 0.11))
    env *= 1 - 0.12 * np.exp(-t / 0.2)
    return fade_tail(y * env, 10) * vel * 0.5


def bass_note(midi, hold, vel=1.0, bright=1.0):
    f = mtof(midi)
    n = int((hold + 0.03) * SR)
    t = tvec(n)
    s = 0.6 * saw_blep(f, n) + 0.4 * saw_blep(f * 1.0045, n, 0.37)
    sub = np.sin(2 * np.pi * f * t)
    dark = filt(s, sos_lp(210))
    brt = filt(s, sos_lp(1700 * bright))
    fenv = np.exp(-t / 0.075) * vel
    mid = dark + (brt - dark) * fenv
    x = 0.95 * sub + 0.6 * mid
    env = np.minimum(1, t / 0.0025) * np.where(t < hold, 1.0, np.exp(-(t - hold) / 0.012))
    x = np.tanh(1.4 * x * env) / np.tanh(1.4)
    return fade_tail(x, 4) * (0.75 + 0.25 * vel)


def saw_stack(midis, n, detune_cents=10, voices=3, seed=0):
    rng = np.random.default_rng(seed)
    L = np.zeros(n)
    R = np.zeros(n)
    for m in midis:
        f = mtof(m)
        for v in range(voices):
            dc = (v - (voices - 1) / 2) * detune_cents / max(1, (voices - 1) / 2)
            y = saw_blep(f * 2 ** (dc / 1200), n, rng.uniform())
            p = (v - (voices - 1) / 2) / max(1, (voices - 1) / 2) * 0.7
            gl, gr = pan_gains(p)
            L += y * gl
            R += y * gr
    return np.array([L, R]) / (len(midis) * voices) ** 0.5


def pad_chord(midis, dur):
    n = int((dur + 0.3) * SR)
    x = saw_stack(midis, n, 14, 3, seed=int(sum(midis)))
    x = filt(x, sos_lp(1300))
    t = tvec(n)
    env = np.minimum(1, t / 0.06) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.12))
    return x * env


def stab_chord(midis, vel=1.0):
    n = int(0.28 * SR)
    x = saw_stack(midis, n, 9, 3, seed=int(sum(midis)) + 7)
    t = tvec(n)
    dark = filt(x, sos_lp(700))
    brt = filt(x, sos_lp(4200))
    fe = np.exp(-t / 0.05)
    x = dark + (brt - dark) * fe
    env = np.minimum(1, t / 0.002) * np.exp(-t / 0.085)
    return np.array([fade_tail(c, 10) for c in x * env]) * vel


# ----- drums & percussion
def kick(vel=1.0):
    n = int(0.42 * SR)
    t = tvec(n)
    f = 49 + 175 * np.exp(-t / 0.021) + 55 * np.exp(-t / 0.11)
    ph = 2 * np.pi * np.cumsum(f) / SR
    amp = np.minimum(1, t / 0.0008) * np.exp(-t / 0.27)
    body = np.tanh(1.8 * np.sin(ph) * amp) / np.tanh(1.8)
    click = filt(noise(n), sos_bp(1500, 7000)) * np.exp(-t / 0.0035) * 0.28
    click += np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.0025) * 0.18
    return fade_tail(body + click, 30) * vel


def snare(vel=1.0):
    n = int(0.3 * SR)
    t = tvec(n)
    body = np.sin(2 * np.pi * (182 + 50 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.055)
    nz = filt(noise(n), sos_bp(1800, 9000)) * np.exp(-t / 0.11)
    return fade_tail(0.65 * body + 0.55 * nz, 20) * vel


def clap(vel=1.0, seed=None):
    rng = np.random.default_rng(seed)
    n = int(0.4 * SR)
    t = tvec(n)
    nz = filt(rng.standard_normal(n), sos_bp(950, 3200))
    env = np.zeros(n)
    for o in (0.0, 0.0085, 0.0165, 0.0245):
        env += np.exp(-np.clip(t - o, 0, None) / 0.0055) * (t >= o)
    env += 0.75 * np.exp(-np.clip(t - 0.0245, 0, None) / 0.085) * (t >= 0.0245)
    return fade_tail(nz * env * 0.55, 30) * vel


def hat(open_=False, vel=1.0):
    n = int((0.32 if open_ else 0.08) * SR)
    t = tvec(n)
    nz = filt(noise(n), sos_hp(7200, 2))
    nz = eq(nz, biquad('peak', 10500, 4, 1.2))
    env = np.exp(-t / (0.12 if open_ else 0.022)) * np.minimum(1, t / 0.0006)
    return fade_tail(nz * env * 0.35, 10) * vel


def shaker(vel=1.0):
    n = int(0.11 * SR)
    t = tvec(n)
    nz = filt(noise(n), sos_bp(4200, 11000))
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.032)
    return fade_tail(nz * env * 0.6, 8) * vel


def rattle(dur, vel=1.0, rate=58.0, cresc=True, seed=None):
    """Rattlesnake-style rattle: bandpassed noise chopped by a fast, slightly irregular pulse."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = tvec(n)
    nz = filt(rng.standard_normal(n), sos_bp(3200, 10500))
    jitter = np.cumsum(rng.standard_normal(n)) / SR * 6
    am = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t + jitter)) ** 6
    env = (t / dur) ** 1.4 if cresc else np.exp(-t / (dur * 0.5))
    env *= np.minimum(1, t / 0.01)
    return fade_tail(nz * am * env * 0.8, 25) * vel


def tick(high=True, vel=1.0):
    """Clock tick / tock: woody resonant click."""
    n = int(0.04 * SR)
    t = tvec(n)
    f1, f2 = (3300, 5200) if high else (2250, 3600)
    y = np.sin(2 * np.pi * f1 * t) * np.exp(-t / 0.0045) + 0.6 * np.sin(2 * np.pi * f2 * t) * np.exp(-t / 0.0025)
    y += filt(noise(n), sos_bp(2000, 8000)) * np.exp(-t / 0.0012) * 0.4
    return fade_tail(y * 0.45, 5) * vel


def woodblock(vel=1.0, f=1020):
    n = int(0.08 * SR)
    t = tvec(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.016) + 0.5 * np.sin(2 * np.pi * f * 1.58 * t) * np.exp(-t / 0.009)
    return fade_tail(y * 0.5, 6) * vel


def tom(freq, vel=1.0, decay=0.26):
    n = int((decay * 2.2) * SR)
    t = tvec(n)
    f = freq * (1 + 0.45 * np.exp(-t / 0.028))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / decay) + 0.15 * np.sin(2 * ph) * np.exp(-t / (decay * 0.5))
    y += filt(noise(n), sos_bp(300, 2500)) * np.exp(-t / 0.012) * 0.35
    return fade_tail(np.tanh(1.3 * y), 20) * vel


def frame_drum(vel=1.0, slap=False):
    n = int(0.35 * SR)
    t = tvec(n)
    f = 92 * (1 + 0.3 * np.exp(-t / 0.02))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13)
    y += filt(noise(n), sos_bp(700, 3500 if slap else 1800)) * np.exp(-t / (0.02 if slap else 0.01)) * (0.7 if slap else 0.3)
    return fade_tail(y * 0.7, 20) * vel


def impact(vel=1.0):
    n = int(2.0 * SR)
    t = tvec(n)
    f = 30 + 52 * np.exp(-t / 0.35)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.75) * np.minimum(1, t / 0.002)
    thump = filt(noise(n), sos_lp(380)) * np.exp(-t / 0.16) * 1.2
    return fade_tail(np.tanh(1.2 * (sub + thump)), 300) * vel


def dust_crash(vel=1.0, dur=1.6):
    """Soft, non-metallic 'sand' crash for section downbeats."""
    n = int(dur * SR)
    t = tvec(n)
    L = filt(noise(n), sos_bp(2600, 13000)) * np.exp(-t / (dur * 0.33))
    R = filt(noise(n), sos_bp(2600, 13000)) * np.exp(-t / (dur * 0.33))
    env = np.minimum(1, t / 0.003)
    return np.array([fade_tail(L * env, 200), fade_tail(R * env, 200)]) * 0.35 * vel


def whip(vel=1.0):
    pre = 0.07
    n = int((pre + 0.12) * SR)
    t = tvec(n)
    nz = noise(n)
    sw = filt(nz, sos_bp(900, 5000)) * np.clip(t / pre, 0, 1) ** 3 * (t < pre) * 0.25
    tc = t - pre
    crack = filt(nz, sos_bp(1800, 9000)) * np.exp(-np.clip(tc, 0, None) / 0.0028) * (tc >= 0) * 0.75
    crack += filt(nz, sos_bp(1200, 6000)) * np.exp(-np.clip(tc, 0, None) / 0.03) * (tc >= 0) * 0.18
    return fade_tail(sw + crack, 20) * vel, pre     # (signal, pre-roll before the crack)


def reverse_whoosh(dur, vel=1.0, seed=None):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = tvec(n)
    chans = []
    for ch in range(2):
        nz = rng.standard_normal(n)
        lo = filt(nz, sos_bp(300, 2000))
        hi = filt(nz, sos_bp(2000, 9000))
        x = t / dur
        y = (lo * (1 - x) + hi * x) * x ** 2.6
        chans.append(y)
    y = np.array(chans) * 0.5 * vel
    y[:, -int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return y


# ----------------------------------------------------------------------------- composition data
# chords: bass root, pad voicing (voice-led), stab voicing
CH = {
    'Dm': dict(root=38, pad=[50, 53, 57, 62], stab=[62, 65, 69, 74]),
    'Bb': dict(root=34, pad=[50, 53, 58, 62], stab=[62, 65, 70, 74]),
    'Gm': dict(root=31, pad=[50, 55, 58, 62], stab=[62, 67, 70, 74]),
    'A':  dict(root=33, pad=[49, 52, 57, 61], stab=[61, 64, 69, 73]),
    'Eb': dict(root=39, pad=[51, 55, 58, 63], stab=[63, 67, 70, 75]),
}

# Hook: (step, semitone offset from HOOK_BASE). Bars 1 & 3 share a shape (sequence up a 4th).
HOOK_BASE = 74      # D5
H1 = [(0, 0), (2, 0), (3, 3), (4, 7), (6, 6), (7, 7), (10, 3), (11, 2), (12, 0), (14, 2), (15, 3)]
H2 = [(0, 3), (2, 3), (3, 7), (4, 10), (6, 8), (7, 7), (10, 3), (11, 5), (12, 7), (14, 0)]
H3 = [(0, 5), (2, 5), (3, 8), (4, 12), (6, 11), (7, 12), (10, 8), (11, 7), (12, 5), (14, 7), (15, 8)]
H4 = [(0, 7), (2, 11), (3, 14), (4, 7), (6, 5), (7, 3), (8, 2), (10, -1), (11, 0), (12, 2), (14, -1), (15, -5)]
H1b = [(0, 0), (2, 0), (3, 3), (4, 7), (6, 6), (7, 7), (10, 3), (11, 2), (12, 0), (13, -1), (14, 0), (15, 7)]
H1_Eb = [(s, n + 1) for s, n in H1]
HOOK = {'Dm': H1, 'Bb': H2, 'Gm': H3, 'A': H4, 'Eb': H1_Eb}

PROG_A = ['Dm', 'Bb', 'Gm', 'A']
PROG_T = ['Dm', 'Eb', 'Dm', 'A']

SECTIONS = [  # (name, first bar, last bar inclusive, progression)
    ('HOOK INTRO', 0, 3, PROG_A),
    ('GROOVE A', 4, 11, PROG_A),
    ('DUST DEVIL (tension)', 12, 15, PROG_T),
    ('DROP 1', 16, 23, PROG_A),
    ('DRY LAND (switch-up)', 24, 27, PROG_T),
    ('FINAL DROP', 28, 35, PROG_A),
    ('FINAL HIT', 36, 36, ['Dm']),
]


def section_of(bar):
    for name, a, b, prog in SECTIONS:
        if a <= bar <= b:
            return name, a, prog
    raise ValueError(bar)


def chord_at(bar):
    name, a, prog = section_of(bar)
    if bar == 27 and False:
        return 'A'
    c = prog[(bar - a) % len(prog)]
    if name.startswith('DUST') and bar == 14:
        return 'Dm'
    return c


def hook_for(bar):
    c = chord_at(bar)
    name, a, _ = section_of(bar)
    if (name.startswith('DUST') or name.startswith('DRY')) and (bar - a) == 2:
        return H1b
    return HOOK[c]


# D harmonic minor for diatonic harmony (G# folded to G, Eb folded to D)
SCALE = [0, 2, 3, 5, 7, 8, 11]


def diatonic_below(midi, degrees=2, root=62):
    pc = (midi - root) % 12
    octv = (midi - root) // 12
    idx = max(i for i, s in enumerate(SCALE) if s <= pc)
    j = idx - degrees
    o = octv + (j // 7)
    return root + 12 * o + SCALE[j % 7]


# Desert guitar melody (beat offset, beats, midi, articulation); sounds an octave below the written pitch
GTR_A = [
    [(0, 1.5, 69, 'slide'), (1.5, 0.5, 74, ''), (2, 2, 77, 'vib')],
    [(0, 0.75, 76, ''), (0.75, 0.75, 77, ''), (1.5, 2.5, 74, 'vib')],
    [(0, 1.5, 70, 'slide'), (1.5, 0.5, 74, ''), (2, 1, 79, ''), (3, 1, 77, '')],
    [(0, 1, 76, ''), (1, 1, 73, ''), (2, 2, 69, 'bend vib')],
]
GTR_B = [
    [(0, 1.5, 69, 'slide'), (1.5, 0.5, 74, ''), (2, 1, 77, ''), (3, 0.5, 79, ''), (3.5, 0.5, 81, '')],
    [(0, 2, 82, 'slide vib'), (2, 1, 81, ''), (3, 1, 77, '')],
    [(0, 1, 79, ''), (1, 1, 77, ''), (2, 1, 74, ''), (3, 1, 70, '')],
    [(0, 1.5, 73, 'slide'), (1.5, 0.5, 76, ''), (2, 2, 73, 'vib drop')],
]
GTR_SWITCH = [
    [(0, 0.5, 62, ''), (0.5, 0.5, 65, ''), (1, 0.5, 69, ''), (1.5, 0.5, 68, ''), (2, 2, 69, 'vib')],
    [(0, 0.5, 63, ''), (0.5, 0.5, 67, ''), (1, 0.5, 70, ''), (1.5, 0.5, 69, ''), (2, 2, 67, 'vib')],
    [(0, 0.5, 62, ''), (0.5, 0.5, 65, ''), (1, 0.5, 69, ''), (1.5, 0.5, 74, ''), (2, 1.5, 77, 'slide vib'), (3.5, 0.5, 76, '')],
    [(0, 1, 73, ''), (1, 0.5, 70, ''), (1.5, 0.5, 69, ''), (2, 1.75, 61, 'slide vib')],
]
GLASS = [
    [(0, 2, 81), (2, 2, 82)],
    [(0, 4, 81)],
    [(0, 2, 79), (2, 2, 82)],
    [(0, 4, 85)],
]
GLASS_FINAL_LAST = [(0, 2, 85), (2, 1, 86), (3, 1, 88)]


# ----------------------------------------------------------------------------- arrangement
def build():
    drums = Bus('drums')
    perc = Bus('perc')
    bass = Bus('bass')
    plk = Bus('pluck')
    gtr = Bus('guitar')
    glass = Bus('glass')
    pad = Bus('pad')
    fx = Bus('fx')
    cues = []
    kick_times = []

    def cue(t, what):
        cues.append((round(t, 3), what))

    # -------------------------------------------------------------- per-bar loop
    for bar in range(NBARS + 1):
        sec, sa, prog = section_of(bar)
        c = chord_at(bar)
        ch = CH[c]
        rel = bar - sa
        final = bar == NBARS
        drop = sec in ('DROP 1', 'FINAL DROP')
        tension = sec.startswith('DUST')
        switch = sec.startswith('DRY')
        intro = sec == 'HOOK INTRO'
        grooveA = sec == 'GROOVE A'
        stop_beat4 = bar == 15           # one-beat drop-out before Drop 1
        stop_half = bar == 27            # half-bar snare-roll lift into final drop

        if rel == 0:
            cue(T(bar), f'SECTION: {sec}')

        # ---------------- kick
        if final:
            drums.put(kick(1.1), T(bar))
            kick_times.append(T(bar))
        else:
            for b in range(4):
                if stop_beat4 and b == 3:
                    continue
                drums.put(kick(1.0 if b % 2 == 0 else 0.96), T(bar, b * 4))
                kick_times.append(T(bar, b * 4))
            # extra kick pickup in drops on every 4th bar (sync accent)
            if drop and rel % 4 == 3:
                drums.put(kick(0.7), T(bar, 15))
                kick_times.append(T(bar, 15))

        # ---------------- section downbeat accents
        if bar in (0, 4, 16, 28, 36):
            drums.put(impact(1.0 if bar in (0, 16, 28, 36) else 0.7), T(bar))
            perc.put(dust_crash(1.0 if bar != 4 else 0.8), T(bar))
            cue(T(bar), 'IMPACT + sand crash')
        if bar in (0, 16, 24, 28, 36):
            w, pre = whip(0.5 if bar else 0.6)
            perc.put(w, T(bar) - pre, pan=0.25)
            cue(T(bar), 'WHIP CRACK')
        if bar in (8, 12, 20, 24, 32):
            perc.put(dust_crash(0.6), T(bar))

        if final:
            continue

        # ---------------- clap / snare backbeat
        if not intro or rel >= 2:
            for b in (1, 3):
                if stop_beat4 and b == 3:
                    continue
                if switch:
                    perc.put(woodblock(0.9, 980), T(bar, b * 4), pan=-0.15)
                    drums.put(snare(0.55), T(bar, b * 4))
                    continue
                drums.put(clap(1.0, seed=bar * 4 + b), T(bar, b * 4))
                if drop or grooveA:
                    drums.put(snare(0.6), T(bar, b * 4))
            if sec == 'FINAL DROP' and rel % 2 == 1:
                drums.put(clap(0.55, seed=999 + bar), T(bar, 15))

        # ---------------- hats
        if grooveA or drop or (intro and rel >= 2):
            for s in range(16):
                if s % 4 == 2:
                    if not intro:
                        perc.put(hat(True, 0.8), T(bar, s), pan=0.2)
                    else:
                        perc.put(hat(False, 0.9), T(bar, s), pan=0.2)
                elif not intro or s % 2 == 0:
                    v = 0.55 if s % 2 == 0 else 0.38
                    v *= RNG.uniform(0.85, 1.1)
                    perc.put(hat(False, v), T(bar, s) + RNG.normal(0, 0.0015), pan=0.3)
        if switch:
            for s in range(2, 16, 4):
                perc.put(hat(False, 0.7), T(bar, s), pan=0.3)

        # ---------------- shaker (rattle-like 16ths)
        if not stop_half or True:
            for s in range(16):
                if stop_beat4 and s >= 12:
                    continue
                acc = 1.0 if s % 4 == 2 else (0.7 if s % 2 == 0 else 0.5)
                lvl = 0.45 if intro and rel < 2 else 0.7
                if drop:
                    lvl = 0.8
                perc.put(shaker(acc * lvl * RNG.uniform(0.85, 1.1)), T(bar, s) + RNG.normal(0, 0.002), pan=-0.4)

        # ---------------- clock ticking (tick-tock)
        tick_res = 1 if (tension or switch) else 2
        for s in range(0, 16, tick_res):
            if stop_beat4 and s >= 12:
                continue
            hi = (s // tick_res) % 2 == 0
            v = 0.55 if tension else 0.4
            if s % 4 == 0:
                v *= 1.2
            perc.put(tick(hi, v), T(bar, s), pan=-0.55 if hi else 0.55)

        # ---------------- organic percussion
        if (grooveA and rel >= 4) or drop:
            for s, sl, v in ((3, False, 0.6), (6, True, 0.55), (10, False, 0.45), (11, False, 0.5), (14, True, 0.6)):
                perc.put(frame_drum(v, sl), T(bar, s), pan=0.15 if sl else -0.1)
        if tension:
            for s, f, v in ((3, 130, 0.6), (6, 98, 0.6), (11, 130, 0.55), (14, 82, 0.7)):
                if stop_beat4 and s >= 12:
                    continue
                perc.put(tom(f, v), T(bar, s), pan=-0.3 if f > 100 else 0.3)
        if switch:   # tribal tom groove keeps the energy high
            pat = [(0, 82, 0.6), (3, 98, 0.55), (6, 130, 0.6), (8, 82, 0.5), (10, 98, 0.6), (13, 130, 0.55), (14, 110, 0.6)]
            for s, f, v in pat:
                if stop_half and s >= 8:
                    continue
                perc.put(tom(f, v), T(bar, s), pan={82: 0.35, 98: 0.0, 110: -0.15, 130: -0.35}[f])
                if s in (0, 8):
                    perc.put(frame_drum(0.6, True), T(bar, s + 2), pan=0.1)

        # ---------------- fills & transitions (something new every 2 bars)
        if bar == 3 or bar == 19 or bar == 31:       # tom fill, last beat
            cue(T(bar, 12), 'TOM FILL (4 hits, descending)')
            for i, (s, f) in enumerate(((12, 150), (13, 130), (14, 110), (15, 88))):
                perc.put(tom(f, 0.62), T(bar, s), pan=-0.4 + 0.27 * i)
            fx.put(reverse_whoosh(BEAT, 0.6, seed=bar), T(bar + 1) - BEAT)
        if bar in (7, 23, 35):                       # rattle + whoosh turnaround
            perc.put(rattle(BEAT * 2, 0.9, seed=bar), T(bar, 8), pan=0.35)
            cue(T(bar, 8), 'RATTLE swell (2 beats)')
        if bar in (11, 23, 35):                      # snare roll, last 2 beats
            cue(T(bar, 8), 'SNARE ROLL (2 beats, crescendo)')
            for s in range(8, 16):
                drums.put(snare(0.35 + 0.5 * (s - 8) / 7), T(bar, s))
            for s in (14.5, 15.5):
                drums.put(snare(0.8), T(bar, s))
            fx.put(reverse_whoosh(BEAT * 2, 0.8, seed=bar + 50), T(bar + 1) - BEAT * 2)
        if tension:
            perc.put(rattle(BEAT * 1.2, 0.6, rate=62, seed=bar + 100), T(bar, 11), pan=-0.35)
        if bar == 15:                                # beat-4 stop into the drop
            cue(T(bar, 12), 'STOP — one beat of air (guitar slide + whoosh)')
            fx.put(reverse_whoosh(BEAT, 1.0, seed=777), T(bar, 12))
            perc.put(rattle(BEAT, 1.0, rate=70, seed=5), T(bar, 12), pan=0.0)
        if bar == 27:
            cue(T(bar, 8), 'LIFT — snare roll 16ths->32nds into FINAL DROP')
            for s in np.arange(8, 12, 1.0):
                drums.put(snare(0.45 + 0.05 * (s - 8)), T(bar, s))
            for s in np.arange(12, 16, 0.5):
                drums.put(snare(0.6 + 0.06 * (s - 12)), T(bar, s))
            fx.put(reverse_whoosh(BEAT * 2, 1.0, seed=2727), T(bar + 1) - BEAT * 2)
            perc.put(rattle(BEAT * 2, 1.0, rate=66, seed=27), T(bar, 8))
        if bar % 2 == 1 and bar not in (3, 7, 11, 15, 19, 23, 27, 31, 35) and not tension:
            # small turnaround: frame-drum pickups on the 'a' of 4
            perc.put(frame_drum(0.6, True), T(bar, 13), pan=0.2)
            perc.put(frame_drum(0.5, False), T(bar, 15), pan=-0.2)

        # ---------------- bass
        root = ch['root']
        notes = []      # (step, len_steps, midi, vel)
        if intro and rel < 2:
            pass
        elif intro or grooveA:
            for b in range(4):
                notes.append((b * 4 + 2, 1.6, root, 1.0))
            notes += [(7, 0.8, root + 12, 0.8), (15, 0.8, root + 10, 0.8)]
            if grooveA and rel % 4 == 3:
                notes += [(11, 0.8, root + 7, 0.8), (13, 0.8, root + 12, 0.8)]
        elif tension or drop:
            for b in range(4):
                if stop_beat4 and b == 3:
                    continue
                notes += [(b * 4 + 1, 0.9, root, 0.75), (b * 4 + 2, 0.9, root, 0.95), (b * 4 + 3, 0.9, root + 12, 0.85)]
            if drop and rel % 2 == 1:      # turnaround run
                notes = [n for n in notes if n[0] < 13] + [(13, 0.9, root + 7, 0.9), (14, 0.9, root + 10, 0.9), (15, 0.9, root + 12, 1.0)]
        elif switch:
            pat = [(2, 1.5, 0, 1.0), (3, 0.8, 12, 0.7), (6, 1.5, 0, 1.0), (7, 0.8, 7, 0.8), (10, 1.5, 0, 1.0),
                   (11, 0.8, 12, 0.7), (14, 0.8, 3, 0.9), (15, 0.8, 7, 0.9)]
            for s, L, o, v in pat:
                if stop_half and s >= 8:
                    continue
                notes.append((s, L, root + o, v))
        for s, L, m, v in notes:
            bright = 1.25 if drop and m > root else 1.0
            bass.put(bass_note(m, L * STEP * 0.92, v, bright), T(bar, s))

        # ---------------- pad & stabs
        if not intro and not stop_beat4:
            pad.put(pad_chord(ch['pad'], BAR - 0.02), T(bar), gain=0.9 if drop else 0.6)
        elif stop_beat4:
            pad.put(pad_chord(ch['pad'], BEAT * 3), T(bar), gain=0.6)
        if drop or (grooveA and rel >= 4):
            for b in range(4):
                if stop_beat4 and b == 3:
                    continue
                pad.put(stab_chord(ch['stab'], 0.8 if drop else 0.5), T(bar, b * 4 + 2))

        # ---------------- pluck hook
        hk = hook_for(bar)
        if tension:
            # tremolo-picked high line (mandolin-style 32nds), sinister and different
            line = {12: [74], 13: [75], 14: [77], 15: [76, 73]}[bar]
            n32 = 32 if bar != 15 else 24
            for i in range(n32):
                m = line[0] if len(line) == 1 or i < 16 else line[1]
                v = (0.75 if i % 2 == 0 else 0.5) * RNG.uniform(0.85, 1.05)
                plk.put(pluck_note(m, STEP / 2 * 0.95, v, seed=i, bright=0.7), T(bar) + i * STEP / 2, pan=0.15 if i % 2 else -0.15)
        else:
            for i, (s, o) in enumerate(hk):
                if switch and s < 8:
                    continue            # call & response: guitar calls, pluck answers
                nxt = hk[i + 1][0] if i + 1 < len(hk) else 16
                hold = (nxt - s) * STEP * 0.9
                m = HOOK_BASE + o
                acc = 1.0 if s in (0, 4, 8, 12) else 0.85
                lvl = 1.0
                if grooveA:
                    lvl = 0.8
                plk.put(pluck_note(m, hold, acc * lvl, seed=i), T(bar, s), pan=-0.45)
                plk.put(pluck_note(m + 0.07, hold, acc * lvl * 0.85, seed=i + 1), T(bar, s) + 0.006, pan=0.45)
                if drop:      # octave-up sparkle
                    plk.put(pluck_note(m + 12, hold, acc * 0.35, seed=i + 2, bright=0.9), T(bar, s) + 0.003, pan=0.5)
                if sec == 'FINAL DROP':   # diatonic third below
                    plk.put(pluck_note(diatonic_below(m), hold, acc * 0.55, seed=i + 3), T(bar, s) + 0.004, pan=-0.5)
                if switch and False:
                    pass

        # ---------------- guitar
        if grooveA:
            phrase = (GTR_A + GTR_B)[rel]
            for b0, L, m, art in phrase:
                gtr.put(guitar_note(m - 12, L * BEAT * 0.97, art, 1.0, seed=int(b0 * 2)), T(bar, b0 * 4), pan=0.1)
        elif tension:
            # twangy baritone riff doubling the hook two octaves down
            for i, (s, o) in enumerate(hk):
                if stop_beat4 and s >= 12:
                    continue
                nxt = hk[i + 1][0] if i + 1 < len(hk) else 16
                gtr.put(guitar_note(HOOK_BASE - 24 + o, (nxt - s) * STEP * 0.8, '', 0.9, seed=i), T(bar, s), pan=0.1)
            if bar == 15:     # slide into the drop
                gtr.put(guitar_note(50, BEAT * 0.95, 'slide vib', 1.0), T(bar, 12), pan=0.0)
        elif sec == 'DROP 1' and rel >= 4:
            phrase = GTR_A[rel - 4]
            for b0, L, m, art in phrase:
                gtr.put(guitar_note(m - 12, L * BEAT * 0.97, art, 0.75, seed=int(b0 * 2)), T(bar, b0 * 4), pan=0.1)
        elif switch:
            phrase = GTR_SWITCH[rel]
            for b0, L, m, art in phrase:
                gtr.put(guitar_note(m, L * BEAT * 0.97, art, 1.0, seed=int(b0 * 2)), T(bar, b0 * 4), pan=0.0)
                if rel == 3 and b0 == 2:
                    pass
        elif sec == 'FINAL DROP':
            phrase = (GTR_A + GTR_B)[rel]
            for b0, L, m, art in phrase:
                gtr.put(guitar_note(m - 12, L * BEAT * 0.97, art, 0.85, seed=int(b0 * 2)), T(bar, b0 * 4), pan=-0.12)
                gtr.put(guitar_note(m, L * BEAT * 0.97, art, 0.45, seed=int(b0 * 2) + 1), T(bar, b0 * 4) + 0.008, pan=0.3)

        # ---------------- glass counter-melody
        if (sec == 'DROP 1' and rel >= 4) or sec == 'FINAL DROP':
            phrase = GLASS[rel % 4]
            if bar == 35:
                phrase = GLASS_FINAL_LAST
            for b0, L, m in phrase:
                glass.put(glass_note(m, L * BEAT * 0.95, 0.85), T(bar, b0 * 4), pan=0.35 if b0 == 0 else -0.35)

        # section-level cues for sync
        if rel % 2 == 0 and rel > 0:
            cue(T(bar), f'2-bar phrase ({sec})')

    # -------------------------------------------------------------- final hit (bar 36)
    t0 = T(NBARS)
    bass.put(bass_note(26, 1.1, 1.0, 1.2), t0)
    bass.put(bass_note(38, 0.9, 0.8), t0)
    for i, m in enumerate([50, 57, 62, 65, 69, 74, 77, 86]):        # strummed D minor
        plk.put(pluck_note(m, 1.0, 0.8, seed=i, bright=0.75), t0 + i * 0.011, pan=-0.6 + 0.17 * i)
    gtr.put(guitar_note(50, 0.9, 'slide vib drop', 1.0), t0, pan=0.0)
    pad.put(stab_chord(CH['Dm']['stab'], 1.0), t0)
    glass.put(glass_note(86, 0.7, 0.7), t0)
    perc.put(rattle(0.9, 0.7, cresc=False, seed=36), t0 + 0.05, pan=0.3)
    cue(t0, 'FINAL HIT — D minor strum, sub drop, tail')

    return dict(drums=drums, perc=perc, bass=bass, plk=plk, gtr=gtr, glass=glass, pad=pad, fx=fx), kick_times, cues


def sidechain_curve(kick_times, depth, release, attack=0.002):
    duck = np.zeros(LEN)
    m = int(release * 6 * SR)
    t = tvec(m)
    shape = np.exp(-t / release)
    a = int(attack * SR)
    for tk in kick_times:
        i = int(round(tk * SR)) - a
        if i < 0:
            i = 0
        seg = shape.copy()
        seg[:a] = np.linspace(0, 1, a) if a > 0 else seg[:a]
        n = min(m, LEN - i)
        duck[i:i + n] = np.maximum(duck[i:i + n], seg[:n])
    return 1 - depth * duck


# ----------------------------------------------------------------------------- mixing & mastering
def compressor(x, thresh_db, ratio, att=0.01, rel=0.12, knee_db=6, makeup_db=0.0):
    det = np.max(np.abs(x), axis=0)
    # two one-pole smoothers approximating attack/release on a peak-ish detector
    det = ss.lfilter([1 - np.exp(-1 / (rel * SR))], [1, -np.exp(-1 / (rel * SR))], det)
    det_db = 20 * np.log10(det + 1e-9)
    over = det_db - thresh_db
    gr = np.where(over <= -knee_db / 2, 0,
                  np.where(over >= knee_db / 2, over * (1 - 1 / ratio),
                           (1 - 1 / ratio) * (over + knee_db / 2) ** 2 / (2 * knee_db)))
    g = 10 ** ((-gr + makeup_db) / 20)
    g = ss.lfilter([1 - np.exp(-1 / (att * SR))], [1, -np.exp(-1 / (att * SR))], g)
    return x * g


def limiter(x, ceiling_db, look_ms=1.5, release_ms=60):
    ceil = 10 ** (ceiling_db / 20)
    up = ss.resample_poly(x, 4, 1, axis=-1)                   # true-peak aware detector
    peak = np.max(np.abs(up), axis=0)[:4 * x.shape[1]].reshape(-1, 4).max(axis=1)
    g_raw = np.minimum(1.0, ceil / (peak + 1e-12))
    L = int(look_ms * SR / 1000)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(g_raw, size=2 * L + 1)
    # release smoothing (instant attack, exponential release) — sequential
    a = np.exp(-1 / (release_ms * SR / 1000))
    out = np.empty_like(g)
    prev = 1.0
    for i in range(len(g)):
        v = g[i]
        prev = v if v < prev else v + (prev - v) * a
        out[i] = prev
    # smooth the attack edge (moving average of window L) – stays below g_raw at peaks
    k = np.ones(L) / L
    out = np.minimum(out, np.convolve(out, k, mode='same'))
    return x * out


def true_peak_db(x):
    up = ss.resample_poly(x, 4, 1, axis=-1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def mixdown(buses, kick_times):
    sc_hard = sidechain_curve(kick_times, 0.88, 0.075)
    sc_mid = sidechain_curve(kick_times, 0.55, 0.11)
    sc_soft = sidechain_curve(kick_times, 0.25, 0.09)

    def stem(name):
        return buses[name].x.copy()

    drums = stem('drums')
    drums = eq(drums, biquad('peak', 60, 1.5, 0.9), biquad('peak', 380, -2.5, 1.0), biquad('highshelf', 9000, 1.0))
    perc = stem('perc')
    perc = filt(perc, sos_hp(150))

    bass = stem('bass')
    bass = 0.5 * (bass[0] + bass[1])
    bass = filt(bass, sos_hp(28, 2))
    bass = eq(bass, biquad('peak', 85, 1.5, 1.0), biquad('peak', 250, -2.0, 1.2), biquad('peak', 900, 1.5, 1.0))
    bass = np.array([bass, bass]) * sc_hard

    plk = stem('plk')
    plk = filt(plk, sos_hp(220))
    plk = eq(plk, biquad('peak', 2600, 2.0, 1.0), biquad('peak', 600, -2.0, 1.0))
    plk *= sc_soft

    gtr = stem('gtr')
    trem = 1 - 0.28 * (0.5 + 0.5 * np.sin(2 * np.pi * (BPM / 60 * 3) * tvec(LEN)))     # 8th-triplet tremolo
    gtr = np.tanh(1.2 * gtr) / 1.2
    gtr = filt(gtr, sos_hp(110))
    gtr = eq(gtr, biquad('peak', 180, 2.0, 1.0), biquad('peak', 2300, 3.0, 1.2), biquad('peak', 5500, -2.5, 1.0))
    gtr = filt(gtr, sos_lp(7500))
    gtr = gtr * trem
    gtr_slap = np.zeros_like(gtr)
    d = int(STEP * SR)                                   # slapback = exactly one 16th
    gtr_slap[:, d:] = filt(gtr[:, :-d], sos_lp(3000)) * 0.32
    gtr = gtr + gtr_slap[::-1] * 1.0
    gtr *= sc_soft

    glass = stem('glass')
    glass = filt(glass, sos_hp(300))

    pad = stem('pad')
    pad = filt(pad, sos_hp(140))
    pad *= sc_mid

    fx = stem('fx')

    # ---- sends
    hall = make_ir(2.3, 3.0, 0.022, 0.45, seed=11)
    room = make_ir(0.65, 1.0, 0.006, 0.6, seed=22)
    send_hall = 0.22 * plk + 0.34 * gtr + 0.5 * glass + 0.12 * pad + 0.25 * fx
    send_room = 0.16 * drums + 0.3 * perc
    wet_hall = filt(convolve_st(send_hall, hall), sos_hp(250))
    wet_hall = filt(wet_hall, sos_lp(7000)) * sc_mid
    wet_room = filt(convolve_st(send_room, room), sos_hp(200)) * sc_soft
    dly = pingpong(0.5 * plk + 0.35 * gtr + 0.3 * glass, BEAT * 0.75, 0.42, 6, 3200, 400) * sc_mid

    stems = dict(
        drums=drums * 0.62,
        perc=perc * 1.0,
        bass=bass * 0.62,
        pluck=plk * 1.55,
        guitar=gtr * 1.7,
        glass=glass * 0.65,
        pad=pad * 0.4,
        fx=fx * 1.2,
        returns=wet_hall * 0.9 + wet_room * 0.5 + dly * 0.75,
    )
    return stems


def master(mix):
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    x = filt(mix, sos_hp(24, 2))
    x = eq(x, biquad('highshelf', 11000, 1.5, 0.7), biquad('peak', 3200, 0.8, 0.9), biquad('lowshelf', 70, 0.8, 0.7))
    x = compressor(x, -14, 2.0, att=0.012, rel=0.15, knee_db=8)
    gain_db = 0.0
    for it in range(4):
        y = x * 10 ** (gain_db / 20)
        y = np.tanh(y * 1.05) / 1.05 * 0.6 + y * 0.4          # gentle soft-clip blend on transients
        y = limiter(y, CEILING_DBTP - 0.3)
        lufs = meter.integrated_loudness(y.T)
        print(f'  master pass {it}: pre-gain {gain_db:+.2f} dB -> {lufs:.2f} LUFS', flush=True)
        if abs(lufs - TARGET_LUFS) < 0.15:
            break
        gain_db += (TARGET_LUFS - lufs)
    tp = true_peak_db(y)
    if tp > CEILING_DBTP:
        y *= 10 ** ((CEILING_DBTP - tp) / 20)
    # fade the very end
    m = int(0.25 * SR)
    y[:, -m:] *= np.linspace(1, 0, m) ** 2
    return y, meter.integrated_loudness(y.T), true_peak_db(y)


def main():
    print('arranging & synthesising…', flush=True)
    buses, kicks, cues = build()
    print('mixing…', flush=True)
    stems = mixdown(buses, kicks)
    mix = sum(stems.values())
    print('mastering…', flush=True)
    out, lufs, tp = master(mix)
    path = os.path.join(OUT_DIR, 'HANTAVIRUS_DROWNING_ON_DRY_LAND.wav')
    sf.write(path, out.T, SR, subtype='PCM_24')
    print(f'wrote {path}: {out.shape[1] / SR:.2f}s, {lufs:.2f} LUFS-I, {tp:.2f} dBTP')

    if '--stems' in sys.argv:
        sd = os.path.join(OUT_DIR, 'stems')
        os.makedirs(sd, exist_ok=True)
        for k, v in stems.items():
            sf.write(os.path.join(sd, f'{k}.wav'), (v * 0.5).T, SR, subtype='PCM_24')

    # cue sheet for animation sync
    cues.sort()
    beats = [round(i * BEAT, 4) for i in range(int(NBARS * 4) + 1)]
    with open(os.path.join(OUT_DIR, 'cue_sheet.json'), 'w') as f:
        json.dump(dict(title='HANTAVIRUS — DROWNING ON DRY LAND', bpm=BPM, time_signature='4/4', key='D minor (harmonic, Phrygian & Hungarian colour)',
                       duration_s=round(out.shape[1] / SR, 3), beat_s=BEAT, bar_s=BAR, swing_16th=SWING,
                       sections=[dict(name=n, start_s=round(T(a), 3), end_s=round(T(b + 1) if b < NBARS else out.shape[1] / SR, 3), bars=f'{a + 1}-{b + 1}')
                                 for n, a, b, _ in SECTIONS],
                       cues=[dict(t=t, event=e) for t, e in cues],
                       kick_times_s=[round(k, 4) for k in sorted(set(kicks))],
                       beat_grid_s=beats), f, indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
