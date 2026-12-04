"""
KURU V2 -- night-jungle ambience (insects, tree frogs, distant birds, leaves). Physically modelled, quiet,
dark (nothing above ~6 kHz is loud, no broadband hiss), always behind the music.

  crickets : stridulation = short tonal syllables (4-5.2 kHz) with tooth-strike AM, grouped into chirps
  frogs    : pulsed calls (carrier 1.4-2.4 kHz, pulse rate 90-140 Hz); the "groove frogs" call on the grid
  coqui    : two-note "ko-KEE" tree frog, far away
  birds    : distant whistles (slow glides) and soft low night hoots
  rustle   : leaf rustle made of thousands of tiny band-limited grains under a gust envelope
"""
import numpy as np
import common as C
import dsp as D
from dsp import SR

_r = np.random.default_rng(1957)


def cricket_chirp(f=4600.0, syl=3, syl_len=0.016, gap=0.019, vel=1.0):
    n = int((syl * (syl_len + gap) + 0.02) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(syl):
        a = k * (syl_len + gap)
        tt = t - a
        m = (tt >= 0) & (tt < syl_len)
        u = tt[m] / syl_len
        env = np.sin(np.pi * u) ** 0.7 * (1 - 0.25 * u)
        fr = f * (1.0 - 0.012 * u)                       # each syllable droops a little
        ph = 2 * np.pi * np.cumsum(fr) / SR
        am = 0.75 + 0.25 * np.sin(2 * np.pi * 260 * tt[m])  # file teeth
        y[m] += env * am * (np.sin(ph) + 0.08 * np.sin(2 * ph))
    return y * vel


def crickets(t0, t1, n_ind=4, level=1.0, seed=3):
    r = np.random.default_rng(seed)
    L = int((t1 - t0) * SR)
    out = np.zeros((L, 2))
    for i in range(n_ind):
        f = r.uniform(4200, 5200)
        per = r.uniform(0.38, 0.62)
        syl = int(r.integers(3, 5))
        pan = r.uniform(-0.85, 0.85)
        dist = r.uniform(0.35, 1.0)
        t = r.uniform(0, per)
        while t < (t1 - t0):
            c = cricket_chirp(f * r.uniform(0.997, 1.003), syl, vel=dist * r.uniform(0.75, 1.0))
            i0 = int(t * SR)
            m = min(len(c), L - i0)
            if m > 0:
                out[i0:i0 + m] += D.pan(c[:m], pan)
            t += per * r.uniform(0.93, 1.07) + (r.uniform(0.5, 1.5) if r.random() < 0.07 else 0)
    out = D.lp(out, 6500)
    return out * 0.012 * level


def frog_call(f=1900.0, pr=115.0, dur=0.09, vel=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int((dur + 0.02) * SR)
    t = np.arange(n) / SR
    pulse = (0.5 + 0.5 * np.cos(2 * np.pi * pr * t)) ** 6          # sharp pulses
    env = np.minimum(1, t / 0.008) * np.exp(-np.maximum(0, t - dur * 0.6) / (dur * 0.25))
    fr = f * (1 + 0.04 * np.minimum(1, t / dur))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph + 0.5) + 0.12 * np.sin(3 * ph)) * pulse * env
    y = D.bp(y, f * 1.1, 0.8) * 1.6 + y * 0.3
    return y * vel


def coqui(vel=1.0):
    a = int(0.10 * SR); g = int(0.05 * SR); b = int(0.16 * SR)
    t1 = np.arange(a) / SR
    ko = np.sin(2 * np.pi * 1150 * t1) * np.abs(np.sin(np.pi * t1 / t1[-1])) ** 0.8
    t2 = np.arange(b) / SR
    fr = 1850 + 300 * np.minimum(1, t2 / 0.05)
    kee = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.abs(np.sin(np.pi * t2 / t2[-1])) ** 0.6
    return np.concatenate([ko * 0.7, np.zeros(g), kee]) * vel


def whistle(f0=3000, f1=2100, dur=0.45, vib=6.0, vel=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    fr = f0 + (f1 - f0) * (u ** 0.8) + 40 * np.sin(2 * np.pi * vib * t)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.sin(np.pi * u) ** 0.9
    y = (np.sin(ph) + 0.06 * np.sin(2 * ph)) * env
    return y * vel


def hoot(f=430.0, dur=0.42, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.03 * np.sin(np.pi * t / dur))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.sin(np.pi * t / dur) ** 1.2
    y = np.sin(ph) + 0.15 * np.sin(2 * ph) + 0.05 * _r.standard_normal(n)
    return D.lp(y * env, 1500) * vel


def bird_call(kind, vel=1.0, seed=0):
    r = np.random.default_rng(seed)
    if kind == "fall":        # long falling whistle, twice
        a = whistle(r.uniform(2800, 3300), r.uniform(1900, 2200), 0.5, 5, 1.0, seed)
        b = whistle(r.uniform(2700, 3100), r.uniform(1800, 2100), 0.42, 5, 0.8, seed + 1)
        y = np.concatenate([a, np.zeros(int(0.12 * SR)), b])
    elif kind == "trill":     # quick rising notes
        parts = []
        for k in range(5):
            f = 2400 + k * 180
            parts += [whistle(f, f * 1.12, 0.07, 0, 1.0 - k * 0.08, seed + k), np.zeros(int(0.045 * SR))]
        y = np.concatenate(parts)
    elif kind == "hoot":      # two soft low hoots (night bird)
        y = np.concatenate([hoot(440, 0.36), np.zeros(int(0.2 * SR)), hoot(392, 0.5, 0.85)])
    else:                     # "wolf" up-down
        y = np.concatenate([whistle(1800, 3000, 0.18, 0, 1.0, seed), np.zeros(int(0.05 * SR)),
                            whistle(3100, 1700, 0.38, 4, 0.9, seed + 2)])
    return y * vel


def rustle(dur, vel=1.0, seed=0, shape=None):
    """leaves: dense band-limited grains, density/level under a gust envelope"""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5 if shape is None else shape(t / dur)
    y = np.zeros((n, 2))
    rate = 900                                  # grains per second at full gust
    cnt = int(rate * dur)
    pos = r.uniform(0, dur, cnt)
    for p in pos:
        i = int(p * SR)
        e = env[min(i, n - 1)]
        if r.random() > e:
            continue
        gl = int(r.uniform(0.0008, 0.004) * SR)
        g = r.standard_normal(gl) * np.hanning(gl) * r.uniform(0.3, 1.0)
        pn = r.uniform(-0.7, 0.7)
        if i + gl < n:
            y[i:i + gl, 0] += g * (1 - pn) * 0.5
            y[i:i + gl, 1] += g * (1 + pn) * 0.5
    y = D.hp(y, 1300)
    y = D.lp(y, 7000)
    y = D.peq(y, 3200, 2.0, 0.8)
    return y * 0.11 * vel


def place_amb(name, x, t, pan=0.0, gain=1.0):
    C.add(name, x if x.ndim == 2 else D.pan(x, pan), t, gain=gain)


def drip(f=900.0, vel=1.0, seed=0):
    """a water drop falling into a pool: a short sine whose pitch sweeps UP (the bubble resonance)"""
    r = np.random.default_rng(seed)
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 1.4 * (1 - np.exp(-t / 0.012)))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.minimum(1, t / 0.0015) * np.exp(-t / 0.022)
    y = np.sin(ph) * env
    return D.hp(y, 400) * vel


def cicada_swell(dur, vel=1.0, seed=0):
    """a cicada chorus swelling up: pulsed (~ 90 Hz) band of noise around 3.6 kHz, kept soft and dark"""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    nz = r.standard_normal((n, 2))
    nz = D.bp(nz, 3600, 3.0)
    pulse = (0.6 + 0.4 * np.sin(2 * np.pi * 92 * t)) ** 2
    env = (t / dur) ** 2.2
    y = nz * (pulse * env)[:, None]
    return D.lp(y, 5000) * 0.6 * vel
