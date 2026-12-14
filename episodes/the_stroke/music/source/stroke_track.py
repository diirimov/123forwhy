#!/usr/bin/env python3
"""STROKE - original dark dance track (128 BPM, 4/4, F Phrygian, 32 bars = 60.0 s).

Everything is synthesized here with numpy/scipy (+numba for the per-sample
filters/oscillators). No samples are loaded from anywhere.

Usage:
  python3 stroke_track.py hooks            -> ../hooks/hook_A.wav, hook_B.wav, hook_C.wav (8 bars each)
  python3 stroke_track.py full A|B|C       -> ../track_master.wav (pre-ffmpeg master, 60.0 s)
"""
import os
import sys

import numpy as np
from numba import njit
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

SR = 48000
BPM = 128
T16 = 60.0 / BPM / 4          # 0.1171875 s
S16 = 5625                     # samples per 16th at 48 kHz (exact)
BAR_STEPS = 16
NBARS = 32
N_TOTAL = SR * 60              # 2 880 000 samples = 60.000 s
SWING = 0.03                   # 3 % of a 16th, applied to odd 16ths
TARGET_LUFS = -14.0
TP_CEIL_DB = -1.5              # leaves room for MP3 overshoot under -1 dBTP

rng = np.random.default_rng(20261214)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def step_time(step, swing=True):
    t = step * T16
    if swing and step % 2 == 1:
        t += SWING * T16
    return t


# --------------------------------------------------------------------------
# DSP primitives
# --------------------------------------------------------------------------
@njit(cache=True)
def _saw(freq, sr, ph):
    n = freq.shape[0]
    out = np.empty(n)
    for i in range(n):
        dt = freq[i] / sr
        v = 2.0 * ph - 1.0
        if ph < dt:
            t = ph / dt
            v -= t + t - t * t - 1.0
        elif ph > 1.0 - dt:
            t = (ph - 1.0) / dt
            v -= t * t + t + t + 1.0
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


@njit(cache=True)
def _svf(x, fc, k, sr, mode):
    """TPT state-variable filter, per-sample cutoff. mode 0=LP 1=BP 2=HP."""
    ic1 = 0.0
    ic2 = 0.0
    out = np.empty_like(x)
    for i in range(x.shape[0]):
        f = fc[i]
        if f > sr * 0.45:
            f = sr * 0.45
        if f < 10.0:
            f = 10.0
        g = np.tan(np.pi * f / sr)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        if mode == 0:
            out[i] = v2
        elif mode == 1:
            out[i] = v1
        else:
            out[i] = x[i] - k * v1 - v2
    return out


def saw(freq, ph=None):
    freq = np.asarray(freq, dtype=np.float64)
    return _saw(freq, float(SR), rng.random() if ph is None else ph)


def square(freq):
    ph = rng.random()
    return 0.5 * (saw(freq, ph) - saw(freq, (ph + 0.5) % 1.0))


def lp(x, fc, k=1.414):
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape).copy()
    return _svf(x.astype(np.float64), fc, float(k), float(SR), 0)


_SOS = {}


def bw(x, kind, f, order=4, zero_phase=False):
    key = (kind, f if np.isscalar(f) else tuple(f), order)
    if key not in _SOS:
        _SOS[key] = butter(order, f, btype=kind, fs=SR, output="sos")
    return (sosfiltfilt if zero_phase else sosfilt)(_SOS[key], x, axis=-1)


def tvec(dur):
    return np.arange(int(dur * SR)) / SR


def gate_env(t, dur, rel):
    """1 until dur, then a short release ramp to 0."""
    e = np.ones_like(t)
    m = t > dur
    e[m] = np.clip(1 - (t[m] - dur) / rel, 0, 1)
    return e


def fade_tail(x, ms=8):
    n = min(len(x), int(ms * SR / 1000))
    if n > 0:
        x[-n:] *= np.linspace(1, 0, n)
    return x


def noise(n):
    return rng.standard_normal(n)


def sat(x, drive):
    return np.tanh(drive * x) / np.tanh(drive)


# --------------------------------------------------------------------------
# Instruments (all return mono float arrays unless noted)
# --------------------------------------------------------------------------
def kick(vel=1.0, heavy=False):
    t = tvec(0.44)
    f0 = 175 if heavy else 150
    f = 45 + (f0 - 45) * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.36 if heavy else 0.28)) * (1 - np.exp(-t / 0.0008))
    click = bw(noise(len(t)), "highpass", 1500, 2) * np.exp(-t / 0.0025) * 0.30
    click += np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.0018) * 0.22
    x = sat((body + click) * vel, 1.7 if heavy else 1.4)
    return fade_tail(x, 30)


def bass_note(m, dur, vel=1.0):
    t = tvec(dur + 0.03)
    f = np.full(len(t), mtof(m))
    s = saw(f) * 0.8 + square(f) * 0.25
    fc = 160 + 1700 * vel * np.exp(-t / 0.032)
    y = lp(s, fc, 1.1)
    env = (1 - np.exp(-t / 0.0015)) * gate_env(t, dur, 0.02) * (0.65 + 0.35 * np.exp(-t / 0.08))
    return fade_tail(sat(y * env * vel * 1.3, 1.6), 3)


def bass_dist(m, dur, vel=1.0):
    t = tvec(dur + 0.03)
    f = np.full(len(t), mtof(m))
    s = saw(f * 2 ** (6 / 1200)) + saw(f * 2 ** (-6 / 1200)) + square(f * 2)
    y = sat(s * 2.5, 4.0)
    y = bw(bw(y, "highpass", 260, 2), "lowpass", 2600, 2)
    env = (1 - np.exp(-t / 0.002)) * gate_env(t, dur, 0.02) * (0.6 + 0.4 * np.exp(-t / 0.06))
    return fade_tail(y * env * vel, 3)


def lead_note(m, dur, vel=1.0, bright=1.0, bend=None):
    """2 detuned saws + square an octave down, resonant LP with fast decay,
    pluck envelope, light saturation. Returns stereo (2, n).
    bend: function t -> cents."""
    t = tvec(dur + 0.45)
    f = np.full(len(t), mtof(m))
    if bend is not None:
        f = f * 2 ** (bend(t) / 1200.0)
    s1 = saw(f * 2 ** (-9 / 1200))
    s2 = saw(f * 2 ** (9 / 1200))
    sq = square(f / 2)
    fc = 950 * bright + 6000 * bright * vel * np.exp(-t / 0.075)
    k = 0.55  # resonant
    L = lp(s1 * 0.85 + s2 * 0.40 + sq * 0.55, fc, k)
    R = lp(s2 * 0.85 + s1 * 0.40 + sq * 0.55, fc, k)
    env = (1 - np.exp(-t / 0.0012)) * np.exp(-t / 0.20) * gate_env(t, dur + 0.04, 0.07)
    out = np.stack([L, R]) * env * vel
    return fade_tail_st(sat(out * 0.9, 1.8), 5)


def fade_tail_st(x, ms):
    n = min(x.shape[-1], int(ms * SR / 1000))
    if n:
        x[..., -n:] *= np.linspace(1, 0, n)
    return x


def clap(vel=1.0):
    t = tvec(0.35)
    n = noise(len(t))
    env = np.zeros_like(t)
    for d in (0.0, 0.009, 0.019):
        m = t >= d
        env[m] += np.exp(-(t[m] - d) / 0.004)
    env += 0.55 * np.exp(-np.maximum(t - 0.024, 0) / 0.11) * (t >= 0.024)
    c = bw(n, "bandpass", (850, 2600), 2) * env
    sn = np.sin(2 * np.pi * np.cumsum(190 + 60 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.05) * 0.45
    sn += bw(noise(len(t)), "highpass", 2500, 2) * np.exp(-t / 0.09) * 0.35
    return fade_tail(sat((c * 0.9 + sn) * vel, 1.5), 10)


def snare(vel=1.0):
    t = tvec(0.16)
    tone = np.sin(2 * np.pi * np.cumsum(220 + 80 * np.exp(-t / 0.008)) / SR) * np.exp(-t / 0.035)
    nz = bw(noise(len(t)), "bandpass", (1200, 8000), 2) * np.exp(-t / 0.045)
    return fade_tail((tone * 0.5 + nz * 0.8) * vel, 6)


_HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 1.6


def open_hat(vel=1.0):
    t = tvec(0.26)
    metal = np.zeros(len(t))
    for fr in _HAT_F:
        metal += np.sign(np.sin(2 * np.pi * fr * t + rng.random() * 6.28))
    x = bw(metal * 0.12 + noise(len(t)) * 0.6, "highpass", 7000, 4)
    x *= np.exp(-t / 0.075) * (1 - np.exp(-t / 0.0006))
    return fade_tail(x * vel, 12)


def closed_hat(vel=1.0):
    t = tvec(0.05)
    x = bw(noise(len(t)), "highpass", 8500, 4) * np.exp(-t / 0.011)
    return fade_tail(x * vel, 4)


def rim(vel=1.0):
    t = tvec(0.06)
    x = np.sin(2 * np.pi * 1750 * t) * np.exp(-t / 0.008) + bw(noise(len(t)), "bandpass", (1500, 5000), 2) * np.exp(-t / 0.004)
    return fade_tail(x * vel * 0.6, 4)


def tom(m, vel=1.0, decay=0.20):
    t = tvec(0.42)
    f0 = mtof(m)
    f = f0 * (1 + 0.55 * np.exp(-t / 0.018))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay) * (1 - np.exp(-t / 0.001))
    skin = bw(noise(len(t)), "lowpass", 1400, 2) * np.exp(-t / 0.008) * 0.25
    return fade_tail(sat((body + skin) * vel, 1.3), 20)


def pulse(m, vel=1.0):
    t = tvec(0.07)
    f = np.full(len(t), mtof(m))
    x = lp(square(f), np.full(len(t), 5000.0), 1.0) * np.exp(-t / 0.018) * (1 - np.exp(-t / 0.0005))
    return fade_tail(x * vel, 5)


def stab(notes, vel=1.0):
    t = tvec(0.32)
    L = np.zeros(len(t))
    R = np.zeros(len(t))
    for m in notes:
        f = np.full(len(t), mtof(m))
        L += saw(f * 2 ** (-11 / 1200))
        R += saw(f * 2 ** (11 / 1200))
    fc = 300 + 4200 * np.exp(-t / 0.045)
    env = np.exp(-t / 0.10) * (1 - np.exp(-t / 0.001))
    out = np.stack([lp(L, fc, 0.8), lp(R, fc, 0.8)]) * env * vel / len(notes)
    return fade_tail_st(sat(out * 1.6, 2.0), 15)


def pad(notes, dur, bright=1.0):
    t = tvec(dur + 0.5)
    L = np.zeros(len(t))
    R = np.zeros(len(t))
    for m in notes:
        f = np.full(len(t), mtof(m))
        for c, w in ((-13, (1.0, 0.3)), (0, (0.6, 0.6)), (13, (0.3, 1.0))):
            s = saw(f * 2 ** (c / 1200))
            L += s * w[0]
            R += s * w[1]
    fc = np.full(len(t), 1300.0 * bright)
    out = np.stack([lp(L, fc, 1.3), lp(R, fc, 1.3)])
    env = np.clip(t / 0.25, 0, 1) * gate_env(t, dur, 0.45)
    return out * env / (len(notes) * 2.2)


def impact():
    """Final big bass impact: sub boom falling to F1 + distorted F2 hit."""
    t = tvec(1.85)
    f = mtof(29) * (1 + 1.2 * np.exp(-t / 0.06))
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55) * (1 - np.exp(-t / 0.001))
    grit = bass_dist(41, 0.9, 1.0)
    grit = np.pad(grit, (0, len(t) - len(grit))) * np.exp(-t / 0.35)
    x = sat(sub * 1.1, 1.5) + grit * 0.35
    return fade_tail(x, 300)


# --------------------------------------------------------------------------
# Mixer
# --------------------------------------------------------------------------
PAD_SAMPLES = SR * 3


class Mix:
    def __init__(self, n):
        self.n = n
        self.buses = {}
        self.events = []

    def bus(self, name):
        if name not in self.buses:
            self.buses[name] = np.zeros((2, self.n + PAD_SAMPLES))
        return self.buses[name]

    def add(self, name, sig, t, gain=1.0, pan=0.0):
        b = self.bus(name)
        self.events.append((name, round(float(t), 5)))
        i = int(round(t * SR))
        if sig.ndim == 1:
            a = (pan + 1) * np.pi / 4
            sig = np.stack([sig * np.cos(a), sig * np.sin(a)]) * np.sqrt(2)
        n = min(sig.shape[1], b.shape[1] - i)
        if n > 0:
            b[:, i:i + n] += sig[:, :n] * gain


def ping_pong(x, delay_s, fb, taps=7):
    """Dotted-eighth ping-pong delay, filtered repeats. x stereo -> wet stereo."""
    d = int(round(delay_s * SR))
    mono = x.mean(axis=0)
    wet = np.zeros_like(x)
    tap = bw(mono, "highpass", 350, 2)
    for k in range(1, taps + 1):
        tap = bw(tap, "lowpass", 3800, 1)
        ch = 1 if k % 2 else 0
        sh = k * d
        if sh < x.shape[1]:
            wet[ch, sh:] += tap[:-sh] * fb ** k
    return wet


def make_ir(dur=1.4, decay=0.32):
    t = tvec(dur)
    env = np.exp(-t / decay) * (1 - np.exp(-t / 0.004))
    ir = np.stack([noise(len(t)), noise(len(t))]) * env
    ir = bw(ir, "highpass", 300, 2)
    ir = bw(ir, "lowpass", 6000, 1)
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def sidechain_curve(n, kick_times, depth, recover=0.20, attack=0.004):
    g = np.ones(n)
    L = int(recover * SR)
    t = np.arange(L) / SR
    a = np.clip(t / attack, 0, 1)
    rec = np.clip((t - attack) / (recover - attack), 0, 1)
    shape = depth * a * (1 - rec * rec * (3 - 2 * rec))  # smoothstep recovery
    # attack ramp begins slightly before the kick so the dip is in place on the hit
    pre = int(attack * SR)
    for tk in kick_times:
        i = int(round(tk * SR)) - pre
        j0 = max(i, 0)
        seg = shape[j0 - i:]
        m = min(len(seg), n - j0)
        if m > 0:
            g[j0:j0 + m] = np.minimum(g[j0:j0 + m], 1 - seg[:m])
    return g


# --------------------------------------------------------------------------
# Hooks (2 bars = 32 sixteenth steps). (step, midi, length_in_steps)
# --------------------------------------------------------------------------
F4, Gb4, Ab4, Bb4, C4, Eb4 = 65, 66, 68, 70, 60, 63
C5, Db5, Eb5, F5 = 72, 73, 75, 77

HOOKS = {
    # User's hook: "F4 . . F4 . . Gb4 . F4 . . C4 . . Eb4 . | F4 . . F4 . . Ab4 . Gb4 . . F4 . . . ."
    "A": [(0, F4, 3), (3, F4, 3), (6, Gb4, 2), (8, F4, 3), (11, C4, 3), (14, Eb4, 2),
          (16, F4, 3), (19, F4, 3), (22, Ab4, 2), (24, Gb4, 3), (27, F4, 5)],
    # B "Ricochet": stubborn repeated F then a climb to C5/Db5 and a staircase back home.
    "B": [(0, F4, 2), (2, F4, 2), (4, Ab4, 3), (7, Gb4, 3), (10, F4, 2), (12, Eb4, 2), (14, F4, 2),
          (16, C5, 3), (19, Db5, 3), (22, C5, 2), (24, Ab4, 3), (27, Gb4, 3), (30, F4, 2)],
    # C "Octave call": low F answered by the octave, a 3-3-2 bounce; bar 2 falls from the top.
    "C": [(0, F4, 3), (3, F5, 3), (6, F4, 2), (8, Eb4, 3), (11, F4, 3), (14, Gb4, 2),
          (16, F4, 3), (19, F5, 3), (22, Eb5, 2), (24, Db5, 3), (27, C5, 5)],
}

# Replacements for the hook's last half-beat (steps 30-31), rotated every 2 bars.
PICKUPS = [
    None,                              # original tail
    [(30, Eb4, 1), (31, C4, 1)],
    [(30, Ab4, 1), (31, Gb4, 1)],
    [(30, F5, 2)],
    [(30, F4, 1), (31, F4, 1)],
]


def hook_notes(name, pickup):
    notes = HOOKS[name]
    if pickup is None:
        return list(notes)
    out = []
    for s, m, ln in notes:
        if s >= 30:
            continue
        out.append((s, m, min(ln, 30 - s)))
    return out + list(pickup)


# --------------------------------------------------------------------------
# Arrangement
# --------------------------------------------------------------------------
BASS_ROOTS = [41, 41, 42, 39]  # F2 F2 Gb2 Eb2, one per beat
CHORDS = {  # emotional section (F Phrygian: Fm, Db, Gb, Ebm)
    "Fm": ([53, 56, 60, 65], 41),
    "Db": ([53, 56, 61, 65], 37),
    "Gb": ([54, 58, 61, 66], 42),
    "Ebm": ([54, 58, 63, 66], 39),
}
EMO = {25: "Fm", 26: "Db", 27: "Gb", 28: "Ebm", 29: "Fm", 30: "Db"}
STAB_CH = {0: [65, 68, 72], 1: [65, 68, 72], 2: [66, 70, 73], 3: [63, 66, 70]}


def render(hook="A", nbars=NBARS, final=True):
    n = int(nbars * 16 * S16)
    mix = Mix(n)
    kick_times = []
    cut_ranges = []          # (start_s, end_s) where everything is muted
    hook_pairs = {}

    def T(bar, step, swing=True):
        return (bar - 1) * 16 * T16 + step_time(step, swing)

    for bar in range(1, nbars + 1):
        pair = (bar - 1) // 2
        hb = (bar - 1) % 2                       # 0 = hook bar 1, 1 = hook bar 2
        last = final and bar == NBARS
        emo = bar in EMO
        wrong = 9 <= bar <= 16
        climax = 17 <= bar <= 24
        cut_bar = climax and bar in (20, 24)

        # ---- kick: every beat
        for b in range(4):
            if last and b > 0:
                break
            if cut_bar and b == 3:
                continue
            heavy = (bar in (17, 21, 25) and b == 0) or last
            vel = 1.0 if b == 0 else 0.95
            mix.add("kick", kick(vel, heavy), T(bar, b * 4, False))
            kick_times.append(T(bar, b * 4, False))

        if last:
            mix.add("sub", impact(), T(bar, 0, False), 0.95)
            mix.add("lead", lead_note(F4, 1.0, 1.0, 1.1), T(bar, 0, False), 0.9)
            mix.add("lead", lead_note(F5, 1.0, 0.8, 1.1), T(bar, 0, False), 0.35)
            mix.add("stab", stab([53, 56, 60, 65], 1.0), T(bar, 0, False), 0.7)
            mix.add("tom", tom(48, 0.9, 0.3), T(bar, 0, False), 0.5)
            mix.add("clap", clap(1.0), T(bar, 0, False), 0.5)
            continue

        # ---- rolling bass on the offbeat 16ths
        for b in range(4):
            if cut_bar and b == 3:
                continue
            root = CHORDS[EMO[bar]][1] if emo else BASS_ROOTS[b]
            for k, v in ((1, 1.0), (2, 0.78), (3, 0.9)):
                m = root
                # every 2 bars: octave pop on the very last 16th as a fill
                if bar % 2 == 0 and b == 3 and k == 3 and bar not in (20, 24):
                    m = root + 12
                st = b * 4 + k
                mix.add("bass", bass_note(m, T16 * 0.92, v), T(bar, st))
                if climax:
                    mix.add("bassdist", bass_dist(m, T16 * 0.9, v), T(bar, st), 1.0, 0.0)

        # ---- hook (lead)
        pk = PICKUPS[pair % len(PICKUPS)]
        if bar >= 31:
            pk = PICKUPS[0]
        notes = hook_notes(hook, pk)
        notes = [x for x in notes if (x[0] >= 16) == (hb == 1)]
        transpose = 12 if emo else 0
        bright = {1: 0.8, 2: 0.8, 3: 0.9, 4: 0.9, 5: 1.2, 6: 1.25, 7: 1.0, 8: 1.0,
                  13: 0.72, 14: 0.72}.get(bar, 1.2 if climax else 0.92)
        if emo:
            bright = 0.85 if bar < 29 else 1.0
        if bar == 31:
            bright = 1.25
        top = max(m for s, m, l in HOOKS[hook] if s >= 16)
        bend_amt = {10: -35, 12: -55, 14: -80, 16: -110}.get(bar, 0)
        for s, m, ln in notes:
            st = s - 16 * hb
            if cut_bar and st >= 12:
                continue
            dur = ln * T16 * 0.9
            bend = None
            if bend_amt and m == top and s >= 16:
                a = bend_amt
                bend = (lambda a: (lambda t: a * np.clip((t - 0.04) / 0.22, 0, 1)))(a)
            vel = 1.0 if st % 4 == 0 else 0.9
            mix.add("lead", lead_note(m + transpose, dur, vel, bright, bend), T(bar, st))
            if climax and bar >= 21 or bar == 31:
                mix.add("lead", lead_note(m + 12, dur, vel * 0.8, bright, bend), T(bar, st), 0.33)
            if emo and bar >= 29:
                mix.add("lead", lead_note(m, dur, vel * 0.8, 0.8, bend), T(bar, st), 0.35)

        if bar <= 2 and nbars > 0:
            # bars 1-2: hook + kick + bass only, one open hat leads into bar 3
            if bar == 2:
                mix.add("hat", open_hat(0.6), T(bar, 14), 1.0, 0.2)
            continue

        # ---- clap / snare on 2 and 4
        clap_on = not (25 <= bar <= 26)
        clap_g = 0.55 if bar in (27, 28) else 1.0
        if clap_on:
            for b in (1, 3):
                if cut_bar and b == 3:
                    continue
                mix.add("clap", clap(1.0), T(bar, b * 4, False), clap_g)
        if bar == 4:  # flam fill
            mix.add("clap", clap(0.6), T(bar, 15), 0.6)
        if bar == 8:  # snare fill last beat
            for i, st in enumerate((12, 13, 14, 15)):
                mix.add("snare", snare(0.4 + 0.15 * i), T(bar, st), 1.0, (-0.3, 0.3)[i % 2])
        if bar == 16:  # crescendo roll over last two beats
            for i, st in enumerate(range(8, 16)):
                mix.add("snare", snare(0.25 + 0.1 * i), T(bar, st), 1.0, (-0.2, 0.2)[i % 2])
        if bar in (19, 23):  # build: 8ths
            for i, st in enumerate(range(0, 16, 2)):
                mix.add("snare", snare(0.25 + 0.04 * i), T(bar, st), 1.0)
        if bar in (20, 24):  # build: 16ths up to the cut
            for i, st in enumerate(range(0, 12)):
                mix.add("snare", snare(0.55 + 0.04 * i), T(bar, st), 1.0, (-0.25, 0.25)[i % 2])
            cut_ranges.append((T(bar, 12, False), T(bar + 1, 0, False)))
        if bar == 30:
            for i, st in enumerate((12, 13, 14, 15)):
                mix.add("snare", snare(0.45 + 0.15 * i), T(bar, st), 1.0)

        # ---- open hat on every offbeat
        hats_on = not (25 <= bar <= 26)
        if hats_on:
            for b in range(4):
                if cut_bar and b == 3:
                    continue
                acc = 1.0
                if 11 <= bar <= 16:
                    acc = 1.0 if ((bar - 1) * 16 + b * 4 + 2) % 3 == 0 else 0.6
                mix.add("hat", open_hat(0.75 * acc * (0.7 if bar in (27, 28) else 1.0)), T(bar, b * 4 + 2), 1.0, 0.18)

        # ---- ghost 16ths with velocity variation (+ 3-against-4 accents when "wrong")
        ghosts_on = not (25 <= bar <= 26)
        if ghosts_on:
            for st in range(16):
                if st % 2 == 0:
                    continue
                if cut_bar and st >= 12:
                    continue
                gs = (bar - 1) * 16 + st
                v = rng.uniform(0.18, 0.42)
                if wrong and gs % 3 == 0:
                    v = 0.85
                mix.add("ghost", closed_hat(v), T(bar, st), 1.0, rng.uniform(-0.45, 0.45))
                if bar >= 5 and (st in (7, 15) or (wrong and gs % 3 == 0)):
                    mix.add("ghost", rim(v * 0.8), T(bar, st), 0.8, -0.35)

        # ---- heartbeat (lub-dub) as tuned low toms, locked to the grid
        if wrong or climax:
            beats = [b * 4 + 2 for b in range(4)]       # 128 bpm: racing
            hg = 0.75 if climax else 0.9
        else:
            beats = [6, 14]                              # 64 bpm: resting
            hg = 1.0 if emo else 0.85
        for st in beats:
            if cut_bar and st >= 12:
                continue
            mix.add("tom", tom(48, 1.0), T(bar, st), hg, -0.05)        # lub  C3
            mix.add("tom", tom(53, 0.6, 0.13), T(bar, st + 1), hg, 0.05)  # dub  F3

        # ---- nervous high pulses, 3 against 4 (every 3 sixteenths)
        if wrong:
            for st in range(16):
                gs = (bar - 1) * 16 + st
                if gs % 3 == 0:
                    m = (84, 89)[(gs // 3) % 2] + (12 if bar >= 13 else 0)
                    mix.add("pulse", pulse(m, 0.6), T(bar, st), 1.0, (-0.6, 0.6)[(gs // 3) % 2])

        # ---- climax stabs
        if climax:
            sts = (2, 10) if bar <= 20 else (2, 7, 10, 14)
            for st in sts:
                if cut_bar and st >= 12:
                    continue
                mix.add("stab", stab(STAB_CH[st // 4], 1.0), T(bar, st))

        # ---- emotional pads
        if emo:
            notes_c, _ = CHORDS[EMO[bar]]
            mix.add("pad", pad(notes_c, 16 * T16 - 0.02, 1.0 if bar < 27 else 1.3), T(bar, 0, False))

    # ------------------------------------------------------------------
    # Bus processing
    # ------------------------------------------------------------------
    L = n + PAD_SAMPLES
    B = mix.buses
    get = lambda k: B.get(k, np.zeros((2, L)))
    sc_full = sidechain_curve(L, kick_times, 0.92, 0.17)
    sc_pad = sidechain_curve(L, kick_times, 0.60, 0.22)
    sc_lead = sidechain_curve(L, kick_times, 0.32, 0.16)
    sc_stab = sidechain_curve(L, kick_times, 0.50, 0.18)

    lead = bw(get("lead"), "highpass", 110, 2)
    lead_wet = ping_pong(lead, 3 * T16, 0.38)
    lead_wet = bw(lead_wet, "highpass", 300, 2)

    ir = make_ir()
    send = (bw(get("clap"), "highpass", 300, 2) * 0.22 + get("pad") * 0.35 + get("stab") * 0.30
            + lead * 0.10 + bw(get("tom"), "highpass", 200, 2) * 0.10 + get("snare") * 0.15)
    verb = np.stack([fftconvolve(send[0], ir[0])[:L], fftconvolve(send[1], ir[1])[:L]])
    verb = bw(verb, "highpass", 250, 2)

    gains = dict(kick=0.95, bass=0.45, bassdist=0.18, sub=0.85, lead=0.62, delay=0.20,
                 clap=0.40, snare=0.26, hat=0.20, ghost=0.20, tom=0.36, pulse=0.06,
                 stab=0.20, pad=0.30, verb=0.16)

    out = np.zeros((2, L))
    out += get("kick") * gains["kick"]
    out += get("sub") * gains["sub"]
    out += bw(get("bass"), "highpass", 38, 2) * sc_full * gains["bass"]
    out += bw(get("bassdist"), "highpass", 250, 2) * sc_full * gains["bassdist"]
    out += lead * sc_lead * gains["lead"]
    out += lead_wet * sc_pad * gains["delay"]
    out += bw(get("clap"), "highpass", 160, 2) * gains["clap"]
    out += bw(get("snare"), "highpass", 160, 2) * gains["snare"]
    out += bw(get("hat"), "highpass", 6000, 2) * gains["hat"]
    out += bw(get("ghost"), "highpass", 1200, 2) * gains["ghost"]
    out += bw(get("tom"), "highpass", 95, 2) * gains["tom"]
    out += bw(get("pulse"), "highpass", 600, 2) * gains["pulse"]
    out += bw(get("stab"), "highpass", 160, 2) * sc_stab * gains["stab"]
    out += bw(get("pad"), "highpass", 150, 2) * sc_pad * gains["pad"]
    out += verb * sc_pad * gains["verb"]

    # beat cuts: everything (incl. tails) silent, short ramps so no clicks
    g = np.ones(L)
    rmp = int(0.003 * SR)
    for a, b in cut_ranges:
        i, j = int(round(a * SR)), int(round(b * SR))
        g[i:j] = 0
        g[i - rmp:i] = np.minimum(g[i - rmp:i], np.linspace(1, 0, rmp))
        g[j - rmp:j] = np.minimum(g[j - rmp:j], np.linspace(0, 1, rmp))  # kick at j lands at full
        # pre-ramp at j-rmp..j keeps 0->1 before the slam: fine
    out *= g

    out = out[:, :n]
    global LAST_EVENTS, LAST_CUTS
    LAST_EVENTS, LAST_CUTS = mix.events, cut_ranges
    return master(out, final)


def mono_lows(x, fc=120):
    mid = x.mean(axis=0)
    side = (x[0] - x[1]) / 2
    side = bw(side, "highpass", fc, 4, zero_phase=True)
    return np.stack([mid + side, mid - side])


def true_peak(x):
    up = resample_poly(x, 4, 1, axis=-1)
    return np.abs(up).max()


def tp_limiter(x, ceil_db):
    """Look-ahead true-peak limiter (4x oversampled detection)."""
    thr = 10 ** (ceil_db / 20)
    up = np.abs(resample_poly(x, 4, 1, axis=-1)).max(axis=0)
    pk = up.reshape(-1, 4).max(axis=1)[: x.shape[1]]
    pk = np.pad(pk, (0, x.shape[1] - len(pk)))
    need = np.minimum(1.0, thr / np.maximum(pk, 1e-9))
    w = int(0.002 * SR)
    need = -maximum_filter1d(-need, size=2 * w + 1)     # sliding min (look-ahead + hold)
    sm = uniform_filter1d(need, size=w)                 # smooth attack
    sm = np.minimum(sm, need)
    # release
    rel = np.exp(-1 / (0.06 * SR))
    from scipy.signal import lfilter
    inv = 1 - sm
    # peak-hold style release on the reduction amount
    red = np.empty_like(inv)
    r = 0.0
    # vectorized approx: use lfilter on reduction then take max with instantaneous
    rr = lfilter([1 - rel], [1, -rel], inv)
    red = np.maximum(inv, rr)
    return x * (1 - red)


def master(x, final=True):
    x = bw(x, "highpass", 22, 2, zero_phase=True)
    x = mono_lows(x, 120)
    meter = pyln.Meter(SR)
    for _ in range(4):
        lufs = meter.integrated_loudness(x.T)
        x = x * 10 ** ((TARGET_LUFS - lufs) / 20)
        x = tp_limiter(x, TP_CEIL_DB - 0.1)
    lufs = meter.integrated_loudness(x.T)
    if final:
        # clean tail: last 0.35 s fade to exact silence
        k = int(0.35 * SR)
        x[:, -k:] *= np.linspace(1, 0, k) ** 2
    return x, lufs, 20 * np.log10(true_peak(x))


def write_wav(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = np.clip(np.round(x.T * 32767), -32768, 32767).astype(np.int16)
    wavfile.write(path, SR, pcm)


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "hooks"
    if mode == "hooks":
        for h in "ABC":
            x, lufs, tp = render(h, nbars=8, final=False)
            k = int(0.25 * SR)
            x[:, -k:] *= np.linspace(1, 0, k)
            write_wav(os.path.join(ROOT, "hooks", f"hook_{h}.wav"), x)
            print(f"hook_{h}: {x.shape[1] / SR:.3f}s  {lufs:.2f} LUFS  TP {tp:.2f} dBTP")
    else:
        h = sys.argv[2] if len(sys.argv) > 2 else "A"
        x, lufs, tp = render(h, NBARS, True)
        assert x.shape[1] == N_TOTAL, x.shape
        write_wav(os.path.join(ROOT, "THE_STROKE_FINAL.wav"), x)
        import json
        ev = {}
        for name, t in LAST_EVENTS:
            ev.setdefault(name, []).append(t)
        json.dump(dict(bpm=BPM, bar=16 * T16, beat=4 * T16, s16=T16, swing=SWING, bars=NBARS, duration=60.0,
                       cuts=LAST_CUTS, events={k: sorted(set(v)) for k, v in ev.items()}),
                  open(os.path.join(ROOT, "score_events.json"), "w"), indent=0)
        print(f"full ({h}): {x.shape[1] / SR:.3f}s  {lufs:.2f} LUFS  TP {tp:.2f} dBTP")
