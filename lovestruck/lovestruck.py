#!/usr/bin/env python3
"""LOVESTRUCK — original 60 s instrumental, 132 BPM, synthesized from scratch.

Everything here (melody, harmony, sounds) is generated procedurally with numpy.
Run:  python3 lovestruck.py   ->  renders mix, masters, writes WAV/MP3/BEAT_MAP.json
"""
import json, os, subprocess, sys
import numpy as np
import numba
import soundfile as sf
import scipy.signal as ss
import pyloudnorm as pyln

OUT = os.path.dirname(os.path.abspath(__file__))
SR = 48000
BPM = 132.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
DUR = 60.0
N = int(round(DUR * SR))
rng = np.random.default_rng(14022026)

def T(bar, step=0.0):
    """time (s) of 16th-note `step` inside `bar` (0-based)."""
    return (bar * 16 + step) * S16

def mtof(m):
    return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)

NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def nm(s):
    p = NAMES[s[0]]; i = 1
    while i < len(s) and s[i] in '#b':
        p += 1 if s[i] == '#' else -1; i += 1
    return p + 12 * (int(s[i:]) + 1)

# ----------------------------------------------------------------------------- DSP core
@numba.njit(cache=True)
def svf(x, fc, q, mode, sr):
    """TPT state-variable filter, per-sample cutoff. mode 0=lp 1=bp 2=hp."""
    out = np.empty_like(x)
    ic1 = 0.0; ic2 = 0.0; k = 1.0 / q
    for i in range(x.shape[0]):
        f = fc[i]
        if f > 0.45 * sr: f = 0.45 * sr
        if f < 10.0: f = 10.0
        g = np.tan(np.pi * f / sr)
        a1 = 1.0 / (1.0 + g * (g + k)); a2 = g * a1; a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2
        if mode == 0: out[i] = v2
        elif mode == 1: out[i] = v1
        else: out[i] = x[i] - k * v1 - v2
    return out

def filt(x, fc, q=0.707, mode='lp'):
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape[-1:]).copy()
    m = {'lp': 0, 'bp': 1, 'hp': 2}[mode]
    if x.ndim == 2:
        return np.stack([svf(np.ascontiguousarray(x[c]), fc, q, m, SR) for c in range(2)])
    return svf(np.ascontiguousarray(x), fc, q, m, SR)

@numba.njit(cache=True)
def onepole(x, coef):
    y = np.empty_like(x); s = x[0]
    for i in range(x.shape[0]):
        s += coef * (x[i] - s); y[i] = s
    return y

def saw(freq, n, phase=0.0):
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    dt = f / SR
    ph = (phase + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    t = ph[m] / dt[m]; y[m] -= t + t - t * t - 1
    m = ph > 1 - dt
    t = (ph[m] - 1) / dt[m]; y[m] -= t * t + t + t + 1
    return y

def square(freq, n, phase=0.0):
    return 0.5 * (saw(freq, n, phase) - saw(freq, n, phase + 0.5))

def sine(freq, n, phase=0.0):
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    return np.sin(2 * np.pi * (phase + np.cumsum(f) / SR))

def env_adsr(n, gate, a, d, s, r):
    t = np.arange(n) / SR
    g = gate / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    lvl_at_gate = (g / max(a, 1e-4)) if g < a else s + (1 - s) * np.exp(-(g - a) / max(d, 1e-4))
    rel = lvl_at_gate * np.exp(-(t - g) / max(r, 1e-4))
    return np.where(t < g, e, rel)

def pan2(x, pan):
    """constant-power pan, pan in [-1,1]."""
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])

def auto(points, n=N):
    """piecewise-linear automation from [(time_s, value), ...]."""
    ts = np.array([p[0] for p in points]) * SR
    vs = np.array([p[1] for p in points], dtype=float)
    return np.interp(np.arange(n), ts, vs)

class Bus:
    def __init__(self):
        self.x = np.zeros((2, N))
    def add(self, sig, t, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            sig = pan2(sig, pan)
        i = int(round(t * SR))
        if i >= N: return
        s0 = 0
        if i < 0: s0 = -i; i = 0
        L = min(sig.shape[1] - s0, N - i)
        if L <= 0: return
        self.x[:, i:i + L] += gain * sig[:, s0:s0 + L]

def make_ir(rt60=2.2, length=2.8, pre=0.018, bright=9000, dark=1800, seed=1):
    r = np.random.default_rng(seed)
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n))
    env = 10 ** (-3 * t / rt60) * np.minimum(1, t / 0.01)
    fc = bright * (dark / bright) ** (t / length)
    for c in range(2):
        nz = r.standard_normal(n) * env
        ir[c] = svf(nz, fc, 0.7, 0, SR)
    ir = np.roll(ir, int(pre * SR), axis=1); ir[:, :int(pre * SR)] = 0
    return ir / np.sqrt(np.sum(ir ** 2) / 2)

def reverb(x, ir):
    y = np.stack([ss.fftconvolve(x[c], ir[c])[:N] for c in range(2)])
    return y

def pingpong(x, delay, fb=0.45, taps=7, lp=5000):
    y = np.zeros_like(x)
    d = int(round(delay * SR))
    src = filt(0.5 * (x[0] + x[1]), lp)
    g = 1.0
    for k in range(1, taps + 1):
        g *= fb
        ch = (k + 1) % 2
        sh = d * k
        if sh >= N: break
        y[ch, sh:] += g * src[:N - sh]
    return y

def sidechain(times, depth, rel=0.9 * BEAT, curve=2.2):
    g = np.ones(N)
    L = int(rel * SR)
    shape = 1 - depth * (1 - (np.arange(L) / L)) ** curve
    att = int(0.002 * SR)
    for t in times:
        i = int(round(t * SR))
        if i >= N: continue
        seg = shape[:min(L, N - i)].copy()
        a0 = max(0, i - att)
        g[a0:i] = np.minimum(g[a0:i], np.linspace(1, seg[0], i - a0)) if i > a0 else g[a0:i]
        g[i:i + len(seg)] = np.minimum(g[i:i + len(seg)], seg)
    return g

# ----------------------------------------------------------------------------- instruments
def kick(vel=1.0, punch=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 46 + 190 * np.exp(-t / 0.032) + 40 * np.exp(-t / 0.006)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(1, t / 0.0008)
    body = np.tanh(1.8 * body) / np.tanh(1.8)
    click = filt(rng.standard_normal(n) * np.exp(-t / 0.0035), 3500, 0.8, 'bp') * 0.55 * punch
    knock = np.sin(2 * np.pi * 1100 * t) * np.exp(-t / 0.006) * 0.15 * punch
    return vel * (body + click + knock)

def heart(vel=1.0, pitch=1.0):
    """one heartbeat thump (phone-audible: sub + 140 Hz body + soft knock)."""
    n = int(0.30 * SR); t = np.arange(n) / SR
    f = (52 + 38 * np.exp(-t / 0.03)) * pitch
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.10) * np.minimum(1, t / 0.006)
    h = np.sin(2 * np.pi * np.cumsum(2.7 * f) / SR) * np.exp(-t / 0.045) * 0.35
    k = filt(rng.standard_normal(n) * np.exp(-t / 0.02), 260, 1.2, 'bp') * 1.2
    return vel * np.tanh(1.5 * (b + h + k))

def clap(vel=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    e = np.zeros(n)
    for k, off in enumerate([0, 0.009, 0.018, 0.026]):
        tt = t - off
        e += np.where(tt >= 0, np.exp(-np.maximum(tt, 0) / 0.004), 0) * (0.7 if k < 3 else 1.0)
    tail = np.where(t >= 0.026, np.exp(-np.maximum(t - 0.026, 0) / 0.11), 0)
    nz = rng.standard_normal(n)
    x = filt(nz * (e + 0.6 * tail), 1500, 1.1, 'bp') * 1.6 + filt(nz * tail, 6000, 0.7, 'hp') * 0.25
    return vel * x

def snare(vel=1.0, tone=200, length=0.22):
    n = int(length * SR + 0.05 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(tone * (1 + 0.5 * np.exp(-t / 0.01))) / SR) * np.exp(-t / 0.05)
    nz = filt(rng.standard_normal(n), 2500, 0.6, 'hp') * np.exp(-t / (length * 0.45))
    return vel * (0.55 * body + 0.8 * nz)

def hat(vel=1.0, open_=False):
    n = int((0.32 if open_ else 0.07) * SR); t = np.arange(n) / SR
    met = sum(square(f, n, rng.random()) for f in [317, 421, 553, 671, 811, 977]) / 6
    x = filt(0.6 * met + 0.7 * rng.standard_normal(n), 8000, 0.8, 'hp')
    return vel * x * np.exp(-t / (0.11 if open_ else 0.018))

def shaker(vel=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / 0.012) * np.exp(-t / 0.03)
    return vel * filt(rng.standard_normal(n) * e, 7000, 1.0, 'bp')

def crash(vel=1.0, length=2.4):
    n = int(length * SR); t = np.arange(n) / SR
    met = sum(square(f, n, rng.random()) for f in [287, 391, 513, 647, 873, 1063, 1291]) / 7
    x = filt(0.5 * met + rng.standard_normal(n), 4500, 0.7, 'hp')
    x = x * (np.exp(-t / (length * 0.32)) * 0.85 + 0.15 * np.exp(-t / 0.05))
    return vel * np.stack([x, np.roll(x, 211)])

def revcrash(length):
    c = crash(1.0, length + 0.1)[:, :int(length * SR)]
    return c[:, ::-1] * np.linspace(0, 1, c.shape[1]) ** 1.5

def impact(vel=1.0):
    n = int(2.2 * SR); t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t / 0.08)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7) * np.minimum(1, t / 0.002)
    sub = np.tanh(1.6 * sub)
    nz = filt(rng.standard_normal(n), auto([(0, 6000), (1.5, 300)], n), 0.7, 'lp') * np.exp(-t / 0.35) * 0.4
    return vel * (sub + nz)

def tom(vel=1.0, f0=140):
    n = int(0.3 * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t / 0.02))
    return vel * np.tanh(1.4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12))

def click(vel=1.0):
    n = int(0.03 * SR); t = np.arange(n) / SR
    return vel * filt(rng.standard_normal(n) * np.exp(-t / 0.0025), 3200, 2.5, 'bp')

def bell(f, dur, vel=1.0, ratio=2.0, index=2.5, tine=True, decay=1.1):
    n = int((dur + decay * 1.6) * SR); t = np.arange(n) / SR
    I = index * np.exp(-t / 0.25)
    mod = np.sin(2 * np.pi * f * ratio * t) * I
    car = np.sin(2 * np.pi * f * t + mod)
    if tine:
        car += 0.22 * np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / 0.05)
        car += 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4)
    e = np.exp(-t / decay) * np.minimum(1, t / 0.0015)
    return vel * car * e

def pluck(f, dur, vel=1.0, bright=1.0, decay=0.22):
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR
    x = 0.55 * saw(f, n, rng.random()) + 0.35 * square(f, n, rng.random()) + 0.25 * saw(f * 1.006, n, rng.random())
    fc = 350 + 7500 * bright * np.exp(-t / 0.07) + 1200 * bright * np.exp(-t / 0.4)
    x = filt(x, fc, 1.1)
    a = np.exp(-t / decay) * np.minimum(1, t / 0.002)
    a *= np.where(t < dur, 1, np.exp(-(t - dur) / 0.06))
    return vel * x * a

def bass_note(f, dur, vel=1.0, bright=1.0):
    n = int((dur + 0.08) * SR); t = np.arange(n) / SR
    x = saw(f, n) * 0.7 + square(f * 0.5, n) * 0.25
    fc = 160 + 1700 * bright * np.exp(-t / 0.06) + 350 * bright
    x = filt(x, fc, 1.3)
    sub = np.sin(2 * np.pi * f * 0.5 * t) * 0.6
    a = env_adsr(n, int(dur * SR), 0.003, 0.15, 0.75, 0.03)
    y = np.tanh(2.2 * (x * 0.9 + sub)) * a
    return vel * y

def supersaw_chord(notes, dur, n_voices=7, detune=0.22, cutoff=2600, attack=0.06, release=0.35, width=0.9):
    n = int((dur + release * 3) * SR)
    out = np.zeros((2, n))
    offs = np.linspace(-1, 1, n_voices)
    for m in notes:
        f = mtof(m)
        for k, o in enumerate(offs):
            cents = o * detune * 100 * (0.6 + 0.4 * abs(o))
            v = saw(f * 2 ** (cents / 1200), n, rng.random())
            out += pan2(v, o * width) * (0.6 if k != n_voices // 2 else 1.0)
    out /= (len(notes) * n_voices) ** 0.5
    out = filt(out, cutoff, 0.8)
    e = env_adsr(n, int(dur * SR), attack, 0.4, 0.85, release)
    return out * e

# ----------------------------------------------------------------------------- score
def parse(start_bar, text):
    """'D6:3 B5:3 r:2 | ...' -> list of (time_s, dur_s, midi). durations in 16ths."""
    notes = []; pos = 0
    for tok in text.split():
        if tok == '|':
            assert pos % 16 == 0, (start_bar, text, pos); continue
        p, d = tok.split(':'); d = float(d)
        if p != 'r':
            notes.append((T(start_bar, pos), d * S16, nm(p)))
        pos += d
    return notes

HOOK1 = "D6:3 B5:3 A5:2 B5:2 D6:1 E6:3 D6:2 | C#6:6 A5:2 E5:4 A5:2 B5:2"
HOOK2 = "C#6:3 A5:3 F#5:2 A5:2 C#6:1 E6:3 D6:2 | B5:6 A5:2 F#5:4 r:2 F#5:1 A5:1"
HOOK3 = "D6:3 B5:3 A5:2 B5:2 D6:1 E6:3 F#6:2 | E6:6 C#6:2 A5:2 B5:2 C#6:2 E6:2"
DEV = ("D6:2 D6:1 B5:1 r:1 D6:2 E6:1 r:2 D6:1 B5:2 A5:1 B5:2 | C#6:3 E6:3 C#6:2 A5:4 B5:2 C#6:2 | "
       "C#6:2 C#6:1 A5:1 r:1 C#6:2 E6:1 r:2 C#6:1 A5:2 F#5:1 A5:2 | B5:3 D6:3 F#6:4 E6:2 D6:2 C#6:2 | "
       "B5:3 G5:3 B5:2 D6:2 E6:1 G6:3 F#6:2 | E6:6 C#6:2 A5:2 C#6:2 E6:2 F#6:2 | G6:4 F#6:4 E6:4 D6:2 C#6:2")
ANTIC = "D6:3 B5:3 A5:2 r:8 | D6:3 B5:3 A5:2 B5:2 D6:1 E6:3 r:2 | E6:2 r:2 E6:2 r:2 E6:1 r:1 E6:1 r:1 r:4"
REVEAL = ("A5:3 D6:3 E6:2 F#6:4 E6:2 F#6:2 | A6:6 F#6:2 E6:4 C#6:2 E6:2 | "
          "F#6:3 D6:3 B5:2 D6:2 F#6:1 A6:3 F#6:2 | G6:6 F#6:2 D6:4 E6:2 F#6:2 | "
          "E6:4 F#6:2 E6:2 C#6:4 A5:2 C#6:2")
RUN = "G5:2 A5:2 B5:2 D6:2 D#6:2 F#6:2 A6:2 B6:2"
FINALE = ("E6:3 C#6:3 B5:2 C#6:2 E6:1 F#6:3 E6:2 | D#6:6 B5:2 F#5:4 B5:2 C#6:2 | "
          "E6:3 C#6:3 G#5:2 C#6:2 E6:1 G#6:3 F#6:2 | E6:4 F#6:2 G#6:2 F#6:4 D#6:2 F#6:2 | E6:14")

lead_notes = []
lead_notes += parse(2, HOOK1 + " | " + HOOK2)
lead_notes += parse(6, HOOK3)
lead_notes += parse(8, DEV)
lead_notes += parse(15, ANTIC)
lead_notes += parse(18, REVEAL)
lead_notes += parse(23, HOOK1 + " | " + HOOK2)
lead_notes += parse(27, RUN)
lead_notes += parse(28, FINALE)
intro_notes = parse(0, HOOK1)

D_MAJ = [2, 4, 6, 7, 9, 11, 1]
E_MAJ = [4, 6, 8, 9, 11, 1, 3]
def dia_shift(m, steps, scale):
    pc = m % 12
    if pc not in scale:
        return m - 4 if steps < 0 else m + 3
    i = scale.index(pc); j = i + steps
    oct_, jj = divmod(j, 7)
    return m - pc + scale[jj] + 12 * oct_ + (12 if scale[jj] < scale[i] and steps > 0 and oct_ == 0 else 0) \
        - (12 if scale[jj] > pc and steps < 0 and oct_ == 0 else 0)

def harmony(notes, steps, scale):
    out = []
    for t, d, m in notes:
        h = m + {-2: -3, 2: 4}[steps]
        # snap to diatonic third
        for cand in ([m - 3, m - 4] if steps < 0 else [m + 3, m + 4]):
            if cand % 12 in scale: h = cand; break
        out.append((t, d, h))
    return out

# chord timeline: (bar, beat, beats, name)
CH = {
    'G': ([55, 59, 62, 66, 69], 31), 'A': ([57, 61, 64, 69, 71], 33), 'F#m': ([54, 57, 61, 64, 69], 30),
    'Bm': ([59, 62, 66, 69, 74], 35), 'Em9': ([52, 55, 59, 62, 66], 28), 'Asus': ([57, 62, 64, 69, 71], 33),
    'D': ([57, 62, 66, 69, 74], 38), 'A/C#': ([57, 61, 64, 69, 73], 37), 'B7': ([59, 63, 66, 69, 75], 35),
    'EA': ([57, 61, 64, 68, 71], 33), 'EB': ([59, 63, 66, 70, 71], 35), 'C#m': ([56, 61, 64, 68, 71], 37),
    'E': ([52, 56, 59, 64, 66, 68, 71], 40), 'G#m': ([56, 59, 63, 66, 71], 32),
}
prog = {0: 'G', 1: 'A', 2: 'G', 3: 'A', 4: 'F#m', 5: 'Bm', 6: 'G', 7: 'A',
        8: 'G', 9: 'A', 10: 'F#m', 11: 'Bm', 12: 'Em9', 13: 'F#m', 14: 'G',
        15: 'Em9', 16: 'G', 17: 'Asus', 18: 'D', 19: 'A/C#', 20: 'Bm', 21: 'G', 22: 'A',
        23: 'G', 24: 'A', 25: 'F#m', 26: 'Bm', 28: 'EA', 29: 'EB', 30: 'C#m', 32: 'E'}
chords = []
for b in range(33):
    if b == 27:
        chords += [(b, 0, 2, 'G'), (b, 2, 2, 'B7')]
    elif b == 31:
        chords += [(b, 0, 2, 'EA'), (b, 2, 2, 'EB')]
    else:
        chords.append((b, 0, 4, prog[b]))

SECTIONS = [
    ("intro_hook", 0, 2, "Romantic hook on music-box bells + resting heartbeat; space for narration"),
    ("attraction", 2, 8, "Beat drops: main hook, bouncy bass, racing pulse (dopamine)"),
    ("development", 8, 15, "Melody develops: syncopated variation, harmony thirds, sparkling arps"),
    ("anticipation", 15, 18, "Waiting for the message: filtered, ticking clicks, heartbeat racing, suspended chords"),
    ("release_mutual", 18, 23, "Message arrives (chime) -> first tonic chord: rising 'revelation' melody"),
    ("build_climax", 23, 28, "Hook returns with octave layers, stronger bass, snare roll + key-change run"),
    ("finale_couple", 28, 33, "Key change up a whole step: biggest, most euphoric hook; final cadence + heartbeat"),
]

# ----------------------------------------------------------------------------- render
def render():
    B = {k: Bus() for k in ['kick', 'heart', 'perc', 'clap', 'hat', 'cym', 'fx', 'bass', 'pad',
                            'lead', 'leadhi', 'harm', 'arp', 'bell', 'stab', 'spark']}
    events = []  # for the beat map

    def ev(t, kind, **kw):
        events.append(dict(time=round(t, 4), type=kind, **kw))

    # ---------------- drums
    kick_times = []
    full_drum_bars = [b for b in range(2, 33)]
    for b in full_drum_bars:
        for q in range(4):
            if b == 17 and q == 3: continue          # the "gap" where the message chime lands
            if b == 32 and q > 0: continue
            t = T(b, q * 4)
            if b in (15, 16, 17):
                v = 0.78
            else:
                v = 1.0
            B['kick'].add(kick(v, punch=1.0 if b not in (15, 16, 17) else 0.6), t)
            kick_times.append(t)
            ev(t, 'kick', bar=b, beat=q + 1)
    # heartbeat: resting (intro) -> integrated "dub" after kick -> racing (anticipation) -> final
    for b in (0, 1):
        for q in (0, 2):
            t = T(b, q * 4)
            B['heart'].add(heart(1.0), t); B['heart'].add(heart(0.6, 1.15), t + 1.5 * S16)
            ev(t, 'heartbeat', bar=b, beat=q + 1, note='lub-dub (resting)')
    for b in list(range(2, 15)) + list(range(18, 32)):
        t = T(b, 0)
        B['heart'].add(heart(0.45, 1.15), t + 1.5 * S16)
    for b in (15, 16, 17):
        for q in range(4):
            if b == 17 and q == 3: continue
            t = T(b, q * 4)
            B['heart'].add(heart(0.9), t); B['heart'].add(heart(0.55, 1.15), t + 1.5 * S16)
            ev(t, 'heartbeat', bar=b, beat=q + 1, note='racing')
    for q in (2,):
        t = T(32, q * 4)
        B['heart'].add(heart(0.8), t); B['heart'].add(heart(0.5, 1.15), t + 1.5 * S16)
        ev(t, 'heartbeat', bar=32, beat=3, note='two hearts, final')
    # claps / snares
    for b in range(2, 32):
        for q in (1, 3):
            if b == 17 and q == 3: continue
            t = T(b, q * 4)
            v = 0.55 if b in (15, 16) else 1.0
            if b == 17: v = 0.7
            B['clap'].add(clap(v), t)
            if b >= 18: B['clap'].add(snare(0.45, 210), t)
            ev(t, 'clap', bar=b, beat=q + 1)
    # hats + shakers
    for b in range(2, 32):
        for s in range(16):
            t = T(b, s)
            if b == 17 and s >= 12: continue
            if s % 4 == 2:
                op = (b >= 8 and b not in (15, 16, 17))
                B['hat'].add(hat(0.55 if op else 0.6, open_=op), t, pan=0.15)
                if op and b >= 23: B['hat'].add(hat(0.4), t, pan=-0.2)
            elif b >= 8 and b not in (15, 16):
                acc = 0.5 if s % 2 == 0 else 0.33
                B['hat'].add(shaker(acc), t + (0.006 if s % 2 else 0), pan=-0.35)
            elif b >= 2 and s % 2 == 1:
                B['hat'].add(shaker(0.28), t + 0.006, pan=-0.35)
    # syncopated rim/clave (3-3-2) in development & beyond
    for b in list(range(8, 15)) + list(range(18, 32)):
        for s in (0, 3, 6, 10, 13):
            if b >= 28 or s != 0:
                B['perc'].add(click(0.55) + 0.4 * tom(0.3, 900)[:1440], T(b, s), pan=0.45 if s % 2 else -0.4)
    # anticipation: "typing" clicks
    for b in (15, 16):
        for beat in range(4):
            for k in range(3):
                t = T(b, beat * 4) + (k + 0.5) * BEAT / 3 * 0.55 + BEAT * 0.2
                B['perc'].add(click(0.5 + 0.15 * k), t, pan=-0.3 + 0.3 * k)
    # snare rolls / fills
    def roll(bar_from, step_from, bar_to, step_to, div_curve, v0=0.25, v1=0.9, tone0=190, tone1=320):
        t0 = T(bar_from, step_from); t1 = T(bar_to, step_to)
        t = t0; i = 0
        while t < t1 - 1e-6:
            x = (t - t0) / (t1 - t0)
            step = div_curve(x)
            B['perc'].add(snare(v0 + (v1 - v0) * x ** 1.3, tone0 + (tone1 - tone0) * x, 0.15), t, pan=0.1)
            t += step
    roll(1, 8, 2, 0, lambda x: S16 if x < 0.5 else S16 / 2)
    ev(T(1, 8), 'snare_roll_start', bar=1)
    roll(17, 0, 17, 12, lambda x: 2 * S16 if x < 0.34 else (S16 if x < 0.75 else S16 / 2), 0.3, 0.95)
    ev(T(17, 0), 'snare_roll_start', bar=17)
    roll(27, 0, 28, 0, lambda x: 2 * S16 if x < 0.25 else (S16 if x < 0.75 else S16 / 2), 0.3, 1.0, 180, 360)
    ev(T(27, 0), 'snare_roll_start', bar=27)
    for b, f0s in ((7, [190, 160, 135, 110]), (14, [200, 170, 140, 115]), (22, [210, 180, 150, 120])):
        for k, f0 in enumerate(f0s):
            t = T(b, 12 + k)
            B['perc'].add(tom(0.8, f0), t, pan=0.4 - 0.27 * k)
        ev(T(b, 12), 'tom_fill', bar=b)
    # cymbals / impacts / sweeps
    for b, big in ((2, True), (6, False), (8, True), (12, False), (18, True), (20, False), (23, True),
                   (25, False), (28, True), (30, False), (32, True)):
        B['cym'].add(crash(0.85 if big else 0.5, 2.6 if big else 1.6), T(b))
        ev(T(b), 'crash', bar=b, strength='big' if big else 'small')
    for b in (2, 18, 28, 32):
        B['fx'].add(impact(1.0 if b != 2 else 0.8), T(b))
        kick_times.append(T(b))
        ev(T(b), 'impact', bar=b)
    for b, L in ((2, BAR), (8, BEAT * 2), (18, BAR * 0.9), (23, BEAT * 2), (28, BAR)):
        B['cym'].add(revcrash(L) * 0.55, T(b) - L)
        ev(T(b) - L, 'reverse_cymbal_start', target_bar=b)

    def riser(t0, t1, vel=1.0, f0=300, f1=9000):
        n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
        nz = rng.standard_normal((2, n))
        y = filt(nz, f0 * (f1 / f0) ** x, 2.0, 'bp') * (x ** 1.8)
        ps = saw(mtof(57) * 2 ** (x * 1.0), n) + saw(mtof(57) * 1.004 * 2 ** (x * 1.0), n)
        y += pan2(filt(ps, 400 + 5000 * x ** 2, 0.8) * 0.18 * x ** 1.5, 0)
        B['fx'].add(y * vel, t0)
        ev(t0, 'riser_start', end=round(t1, 4))
    riser(T(1, 0), T(2), 0.55)
    riser(T(6, 8), T(8), 0.45)
    riser(T(15), T(17, 12), 0.6, 200, 7000)
    riser(T(26), T(28), 0.7)

    def downlift(t, L=1.5, vel=0.4):
        n = int(L * SR); x = np.linspace(0, 1, n)
        y = filt(rng.standard_normal((2, n)), 8000 * (200 / 8000) ** x, 1.5, 'bp') * (1 - x) ** 2
        B['fx'].add(y * vel, t)
    for b in (2, 18, 28):
        downlift(T(b))

    # ---------------- butterflies (ascending sparkle runs)
    def butterflies(t0, length_steps, root_scale, start_m, vel=0.5, rate=0.5):
        scale = root_scale; m = start_m; t = t0; k = 0
        pcs = sorted(scale)
        while t < t0 + length_steps * S16 - 1e-6:
            f = mtof(m)
            s = bell(f, 0.05, vel * (0.5 + 0.5 * k / (length_steps / rate)), ratio=3.0, index=1.2, tine=False, decay=0.35)
            B['spark'].add(s, t, pan=-0.8 + 1.6 * ((k * 0.37) % 1))
            # next scale tone up
            m += 1
            while m % 12 not in scale: m += 1
            t += S16 * rate; k += 1
        ev(t0, 'butterflies', duration=round(length_steps * S16, 3))
    for b, st, L in ((1, 0, 16), (7, 8, 8), (13, 8, 8), (14, 0, 16), (16, 8, 8), (17, 0, 12),
                     (21, 8, 8), (22, 8, 8), (26, 0, 16), (27, 0, 16)):
        sc = D_MAJ if b != 27 else [11, 1, 3, 4, 6, 8, 9]
        butterflies(T(b, st), L, sc, 81 if L <= 8 else 74, 0.45)
    for b in (28, 29, 30, 31):
        butterflies(T(b, 8), 8, E_MAJ, 83, 0.4)

    # ---------------- bass
    for (b, beat, beats, name) in chords:
        root = CH[name][1]
        if b < 2 or b == 32: continue
        nxt = None
        for q in range(beat, beat + beats):
            if b == 17 and q == 3: continue
            if b in (15, 16, 17):
                pat = [(2, 1.6, 0, 0.55)]
                br = 0.25 + 0.25 * (b - 15)
            elif b < 8:
                pat = [(2, 1.5, 0, 1.0), (3, 0.9, 12, 0.8)]
                br = 0.8
            else:
                pat = [(1, 0.8, 0, 0.7), (2, 1.2, 0, 1.0), (3, 0.9, 12, 0.85)]
                br = 0.9 if b < 23 else 1.1
            for s, d, o, v in pat:
                t = T(b, q * 4 + s)
                B['bass'].add(bass_note(mtof(root + 12 + o), d * S16, v, br), t)
    # finale/final sustained bass note
    B['bass'].add(bass_note(mtof(40), 1.2, 1.0, 0.6) * np.linspace(1, 0, int(1.28 * SR)) ** 2, T(32))

    # ---------------- pad (wide supersaw chords)
    for (b, beat, beats, name) in chords:
        notes = CH[name][0]
        t = T(b, beat * 4); d = beats * BEAT
        if b < 2:
            p = supersaw_chord(notes, d, cutoff=900, attack=0.25, release=0.4) * 0.6
        elif b in (15, 16, 17):
            p = supersaw_chord(notes, d, cutoff=700 + 500 * (b - 15), attack=0.15) * 0.9
        elif b == 32:
            p = supersaw_chord(notes + [76, 80], 1.0, cutoff=5200, attack=0.004, release=0.9) * 1.2
        else:
            cut = 2200 if b < 18 else (3000 if b < 28 else 4200)
            p = supersaw_chord(notes, d, cutoff=cut, attack=0.02, release=0.3)
        B['pad'].add(p, t)

    # ---------------- chord stabs on off-beats (finale + reveal)
    for (b, beat, beats, name) in chords:
        if not (18 <= b <= 31): continue
        notes = [m + 12 for m in CH[name][0][1:4]]
        for q in range(beat, beat + beats):
            if b in range(23, 28) and q % 2 == 0: continue
            s = supersaw_chord(notes, S16 * 1.3, n_voices=5, detune=0.15, cutoff=5500, attack=0.002, release=0.06)
            B['stab'].add(s, T(b, q * 4 + 2))

    # ---------------- arps (sparkling plucks)
    arp_pat = [0, 2, 4, 1, 3, 5, 2, 4]
    for (b, beat, beats, name) in chords:
        if b < 8 or b == 32: continue
        tones = sorted(set([m + 12 for m in CH[name][0]] + [m + 24 for m in CH[name][0][:3]]))
        for s in range(beat * 4, (beat + beats) * 4):
            if b == 17 and s >= 12: continue
            if b in (15, 16, 17) and s % 2: continue
            idx = arp_pat[s % 8] % len(tones)
            m = tones[idx]
            v = 0.85 if s % 4 == 0 else 0.6
            br = 0.45 if b in (15, 16, 17) else (0.95 if b < 28 else 1.15)
            B['arp'].add(pluck(mtof(m), S16 * 0.9, v, br, 0.16), T(b, s), pan=0.0)
    # A section: plucks double the hook an octave down-ish rhythmically (melodic pluck layer)
    for (t, d, m) in lead_notes:
        if T(2) <= t < T(8):
            B['arp'].add(pluck(mtof(m - 12), d * 0.9, 0.55, 0.9, 0.25), t)

    # ---------------- intro + recurring music-box bell hook
    for (t, d, m) in intro_notes:
        B['bell'].add(bell(mtof(m), d, 0.8), t)
        B['bell'].add(bell(mtof(m + 12), d, 0.18, ratio=3.0, index=1.0), t)
    for (t, d, m) in lead_notes:
        if T(18) <= t < T(23) or t >= T(28):
            B['bell'].add(bell(mtof(m + 12), d, 0.32, ratio=2.0, index=1.5, decay=0.6), t)
    # message chime ("it's mutual")
    B['bell'].add(bell(mtof(nm('A6')), 0.2, 1.0, ratio=1.0, index=0.8, decay=1.2), T(17, 12))
    B['bell'].add(bell(mtof(nm('D7')), 0.5, 1.0, ratio=1.0, index=0.8, decay=1.6), T(17, 14))
    ev(T(17, 12), 'message_chime', note='A6'); ev(T(17, 14), 'message_chime', note='D7')

    # ---------------- lead synth (monophonic supersaw with glide + vibrato)
    def render_lead(notes, transp=0, voices=7, detune=0.18, glide=0.03, vib=1.0):
        logf = np.full(N, np.nan); gate = np.zeros(N); vibenv = np.zeros(N); attk = np.zeros(N)
        ns = sorted(notes)
        for j, (t, d, m) in enumerate(ns):
            i0 = int(t * SR); i1 = min(N, int((t + d) * SR))
            logf[i0:i1] = np.log2(mtof(m + transp))
            L = i1 - i0; tt = np.arange(L) / SR
            # re-articulate repeated pitches with a tiny gap; otherwise legato (glide)
            rep = j + 1 < len(ns) and ns[j + 1][2] == m and abs(ns[j + 1][0] - (t + d)) < 1e-3
            gate[i0:i1 - (int(0.018 * SR) if rep else 0)] = 1.0
            attk[i0:min(N, i0 + int(0.25 * SR))] = np.exp(-np.arange(min(N, i0 + int(0.25 * SR)) - i0) / SR / 0.06)
            if d > 0.3:
                vibenv[i0:i1] = np.clip((tt - 0.18) / 0.25, 0, 1)
        # hold pitch in gaps
        idx = np.where(~np.isnan(logf), np.arange(N), 0)
        np.maximum.accumulate(idx, out=idx)
        first = np.argmax(~np.isnan(logf))
        logf = logf[idx]; logf[:first] = logf[first]
        logf = onepole(logf, 1 - np.exp(-1 / (glide * SR)))
        tt = np.arange(N) / SR
        logf = logf + vib * vibenv * (18 / 1200) * np.sin(2 * np.pi * 5.6 * tt)
        f = 2 ** logf
        amp = onepole(gate, 1 - np.exp(-1 / (0.004 * SR)))
        amp = np.maximum(amp, onepole(gate, 1 - np.exp(-1 / (0.07 * SR))))  # soft release tail
        out = np.zeros((2, N))
        offs = np.linspace(-1, 1, voices)
        for k, o in enumerate(offs):
            cents = o * detune * 100 * (0.5 + 0.5 * abs(o))
            v = saw(f * 2 ** (cents / 1200), N, rng.random())
            out += pan2(v, o * 0.6) * (1.0 if abs(o) < 0.01 else 0.62)
        out += pan2(square(f * 0.5, N) * 0.45 + sine(f, N) * 0.5, 0)
        out /= voices ** 0.5
        return out, amp, attk

    lead, amp, attk = render_lead(lead_notes)
    cut_auto = auto([(0, 2500), (T(2), 3800), (T(8), 4600), (T(15), 1300), (T(17, 12), 2200), (T(18), 4400),
                     (T(23), 4000), (T(28), 5600), (60, 5600)])
    lead = filt(lead, cut_auto * (1 + 1.1 * attk), 0.9)
    lead *= amp
    B['lead'].x += lead
    # octave-up layer + harmony in development/build/finale
    hi_notes = [n for n in lead_notes if n[0] >= T(23)]
    hi, amp2, attk2 = render_lead(hi_notes, 12, voices=5, detune=0.12)
    hi = filt(hi, 6500 * (1 + 0.5 * attk2), 0.7) * amp2
    B['leadhi'].x += hi
    harm_notes = harmony([n for n in lead_notes if T(8) <= n[0] < T(15)], -2, D_MAJ) + \
                 harmony([n for n in lead_notes if T(18) <= n[0] < T(27)], -2, D_MAJ) + \
                 harmony([n for n in lead_notes if n[0] >= T(28)], -2, E_MAJ)
    hm, amp3, attk3 = render_lead(harm_notes, 0, voices=5, detune=0.14)
    hm = filt(hm, 3200 * (1 + 0.6 * attk3), 0.7) * amp3
    B['harm'].x += hm
    for (t, d, m) in lead_notes:
        ev(t, 'melody_note', midi=int(m), dur=round(d, 4))
    return B, kick_times, events

# ----------------------------------------------------------------------------- mix + master
GAINS = dict(kick=0.85, heart=0.55, perc=0.34, clap=0.5, hat=0.42, cym=0.2, fx=0.38, bass=0.42,
             pad=0.42, lead=0.58, leadhi=0.2, harm=0.18, arp=0.30, bell=0.30, stab=0.2, spark=0.14)
SC = dict(bass=0.85, pad=0.75, lead=0.32, leadhi=0.3, harm=0.4, arp=0.45, stab=0.5, bell=0.15, spark=0.3, fx=0.25,
          heart=0.0)
REV = dict(lead=0.20, leadhi=0.30, harm=0.25, arp=0.22, bell=0.45, spark=0.6, pad=0.25, clap=0.12, perc=0.1,
           stab=0.15, fx=0.2, heart=0.04)
DLY = dict(lead=0.13, arp=0.25, bell=0.2, leadhi=0.18, spark=0.2)

def mix(B, kick_times):
    sc = {}
    ir = make_ir(2.4, 3.0)
    rev_send = np.zeros((2, N)); dly_send = np.zeros((2, N)); dry = np.zeros((2, N))
    for k, bus in B.items():
        x = bus.x * GAINS[k]
        if k in SC and SC[k] > 0:
            key = round(SC[k], 3)
            if key not in sc: sc[key] = sidechain(kick_times, SC[k])
            x = x * sc[key]
        if k in ('bass',):
            x = np.stack([x.mean(0)] * 2)  # mono low end
        if k in ('pad', 'stab'):
            x = filt(x, 180, 0.7, 'hp')
        if k in ('lead', 'leadhi', 'harm', 'arp', 'bell', 'spark'):
            x = filt(x, 220, 0.7, 'hp')
        dry += x
        rev_send += x * REV.get(k, 0)
        dly_send += x * DLY.get(k, 0)
    dly = pingpong(dly_send, 3 * S16, fb=0.42, taps=6, lp=4500)
    rev_send += dly * 0.3
    rev = reverb(filt(rev_send, 300, 0.7, 'hp'), ir)
    rev *= sidechain(kick_times, 0.5)
    out = dry + dly + rev * 0.55
    arc = auto([(0, 0.5), (T(1, 8), 0.5), (T(2) - 0.002, 0.78), (T(2), 0.9), (T(8), 1.0), (T(15), 0.86),
                (T(17, 12), 0.92), (T(18), 1.04), (T(23), 1.0), (T(27), 1.06), (T(28), 1.16), (T(32), 1.2), (60, 1.2)])
    return out * arc

@numba.njit(cache=True)
def comp_gain(det, thr_db, ratio, att, rel, sr):
    g = np.ones_like(det); env = 0.0
    a = np.exp(-1 / (att * sr)); r = np.exp(-1 / (rel * sr))
    for i in range(det.shape[0]):
        x = det[i]
        env = a * env + (1 - a) * x if x > env else r * env + (1 - r) * x
        lvl = 20 * np.log10(env + 1e-9)
        over = lvl - thr_db
        if over > 0:
            g[i] = 10 ** (-over * (1 - 1 / ratio) / 20)
    return g

@numba.njit(cache=True)
def limiter_gain(peak, ceil, la, rel_coef):
    n = peak.shape[0]
    req = np.ones(n)
    for i in range(n):
        if peak[i] > ceil: req[i] = ceil / peak[i]
    # lookahead min
    mn = np.ones(n)
    for i in range(n):
        m = 1.0
        for j in range(i, min(n, i + la)):
            if req[j] < m: m = req[j]
        mn[i] = m
    g = np.ones(n); s = 1.0
    for i in range(n):
        if mn[i] < s: s = mn[i]
        else: s = s + rel_coef * (mn[i] - s)
        g[i] = s
    # smooth attack over lookahead window
    out = np.ones(n)
    acc = 0.0
    for i in range(n):
        acc += g[i]
        if i >= la: acc -= g[i - la]
        out[i] = acc / min(i + 1, la)
    return out

def true_peak_db(x):
    up = ss.resample_poly(x, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)

def limit(x, ceil_db):
    ceil = 10 ** (ceil_db / 20)
    la = int(0.0015 * SR)
    up = ss.resample_poly(x, 4, 1, axis=1)
    pk = np.abs(up).max(0).reshape(-1, 4).max(1)[:N]
    g = limiter_gain(pk, ceil, la, 1 - np.exp(-1 / (0.06 * SR)))
    # gain was computed with lookahead from sample i forward; apply directly (lookahead built in)
    return x * g

def master(mixed):
    x = mixed.copy()
    # gentle tone shaping: tighten sub, add air, smile
    x = filt(x, 28, 0.7, 'hp')
    air = filt(x, 9000, 0.7, 'hp'); x = x + 0.35 * air
    pres = filt(x, 3000, 0.9, 'bp'); x = x + 0.25 * pres
    low = filt(x, 70, 0.7, 'lp'); x = x - 0.25 * low
    # glue compressor
    det = np.abs(x).max(0)
    g = comp_gain(det, -14.0 + 20 * np.log10(np.abs(x).max() + 1e-9), 2.0, 0.012, 0.15, SR)
    x = x * g
    # mild soft clip for density
    pk = np.abs(x).max(); x = x / pk
    x = np.tanh(1.3 * x) / np.tanh(1.3)
    meter = pyln.Meter(SR)
    target = -14.0
    for it in range(6):
        L = meter.integrated_loudness(x.T)
        y = x * 10 ** ((target - L) / 20)
        y = limit(y, -1.3)
        L2 = meter.integrated_loudness(y.T)
        if abs(L2 - target) < 0.05: break
        x = x * 10 ** ((target - L2) / 20)
    # fades: tiny fade-in, end tail fade to silence at exactly 60 s
    fi = int(0.004 * SR); y[:, :fi] *= np.linspace(0, 1, fi)
    fo = int(1.1 * SR); y[:, -fo:] *= np.linspace(1, 0, fo) ** 1.6
    return y

def analyze(y, label=''):
    meter = pyln.Meter(SR)
    L = meter.integrated_loudness(y.T)
    tp = true_peak_db(y)
    print(f'[{label}] integrated {L:.2f} LUFS | true peak {tp:.2f} dBTP | len {y.shape[1] / SR:.3f}s')
    # short-term loudness per section
    for name, b0, b1, _ in SECTIONS:
        seg = y[:, int(T(b0) * SR):int(min(T(b1), 60) * SR)]
        if seg.shape[1] > SR * 0.5:
            print(f'   {name:16s} {meter.integrated_loudness(seg.T):6.1f} LUFS')
    return L, tp

def beat_map(events):
    beats = []
    for i in range(132):
        t = i * BEAT
        b, q = divmod(i, 4)
        beats.append(dict(index=i, time=round(t, 4), bar=b + 1, beat=q + 1, downbeat=q == 0))
    secs = [dict(name=n, start=round(T(b0), 4), end=round(min(T(b1), 60.0), 4), bar_start=b0 + 1,
                 bar_end=b1, description=d) for n, b0, b1, d in SECTIONS]
    chords_out = [dict(time=round(T(b, beat * 4), 4), bar=b + 1, chord=name.replace('EA', 'A').replace('EB', 'B'),
                       key='D major' if b < 28 else 'E major') for b, beat, beats_, name in chords]
    accents = sorted([e for e in events if e['type'] not in ('melody_note',)], key=lambda e: e['time'])
    for e in accents:
        if 'bar' in e: e['bar'] = e['bar'] + 1
        if 'target_bar' in e: e['target_bar'] = e['target_bar'] + 1
    melody = sorted([e for e in events if e['type'] == 'melody_note'], key=lambda e: e['time'])
    markers = [
        dict(time=0.0, label='Hook + resting heartbeat (narration space 0-3.6s)', kind='emotion'),
        dict(time=round(T(2), 4), label='BEAT DROP - attraction / dopamine', kind='transition', strength=0.8),
        dict(time=round(T(8), 4), label='Development - butterflies, sparkling arps', kind='transition', strength=0.6),
        dict(time=round(T(15), 4), label='Nervous anticipation - waiting for the message', kind='transition', strength=0.5),
        dict(time=round(T(17, 12), 4), label='Message arrives (chime #1)', kind='story', strength=0.9),
        dict(time=round(T(17, 14), 4), label='Message read (chime #2)', kind='story', strength=0.9),
        dict(time=round(T(18), 4), label='EUPHORIC RELEASE - feelings are mutual (first tonic chord)', kind='climax', strength=0.9),
        dict(time=round(T(23), 4), label='Build toward climax - hook returns doubled', kind='transition', strength=0.7),
        dict(time=round(T(27), 4), label='Snare roll + ascending run (key-change lift)', kind='build', strength=0.8),
        dict(time=round(T(28), 4), label='CLIMAX - key change up, confession, they become a couple', kind='climax', strength=1.0),
        dict(time=round(T(32), 4), label='Final cadence hit (E major) - "official couple" moment', kind='climax', strength=1.0),
        dict(time=round(T(32, 8), 4), label='Two heartbeats together (final)', kind='story', strength=0.6),
        dict(time=60.0, label='End', kind='end'),
    ]
    return dict(
        title='LOVESTRUCK', bpm=BPM, time_signature='4/4', duration_seconds=60.0, sample_rate=SR,
        beat_seconds=round(BEAT, 6), bar_seconds=round(BAR, 6), total_bars=33, total_beats=132,
        notes='All times in seconds from t=0. Bars/beats are 1-based. Grid: 16th note = %.6f s.' % S16,
        sections=secs, emotional_markers=markers, chords=chords_out, beats=beats, accents=accents,
        melody_onsets=melody,
    )

if __name__ == '__main__':
    B, kt, events = render()
    print('rendered buses'); sys.stdout.flush()
    for k, b in B.items():
        r = np.sqrt(np.mean(b.x ** 2)) * GAINS[k]
        print(f'  {k:7s} rms {20 * np.log10(r + 1e-12):6.1f} dB  peak {20 * np.log10(np.abs(b.x).max() * GAINS[k] + 1e-12):6.1f}')
    m = mix(B, kt)
    np.save(os.path.join(OUT, '..', '.mix_cache.npy'), m.astype(np.float32)) if '--cache' in sys.argv else None
    y = master(m)
    analyze(y, 'master')
    wav = os.path.join(OUT, 'LOVESTRUCK_FINAL.wav')
    sf.write(wav, y.T, SR, subtype='PCM_24')
    mp3 = os.path.join(OUT, 'LOVESTRUCK_FINAL.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '320k',
                    '-ar', '48000', mp3], check=True)
    with open(os.path.join(OUT, 'BEAT_MAP.json'), 'w') as f:
        json.dump(beat_map(events), f, indent=1)
    print('done')
