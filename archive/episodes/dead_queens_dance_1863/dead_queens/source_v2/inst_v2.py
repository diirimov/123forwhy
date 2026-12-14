"""
THE DEAD QUEEN'S DANCE V2 -- instruments added to the Dancing Plague engine (engine.py, used unchanged).

  recorder()  real VCSL alto-recorder samples (wind.py, from the KURU/English Sweat lineage): the hook's voice
  church_bell() Hemony-style additive church bell (from The Possessed Nuns), deep and round
  organ()     additive pipe organ (from The Possessed Nuns), used as a dark "royal chapel" chord bed
  shawm()     synthesised medieval double reed (from The English Sweat), darkened for this track
  strings()   a dark bowed string section: several detuned Dancing-Plague fiddle voices per chord tone
  stomp()     a crowd stamping one beat together (frame drums with human spread)
"""
import numpy as np
from scipy.ndimage import uniform_filter1d
import engine as E
from engine import SR, mtof, filt, peq
import wind as W

_r = np.random.default_rng(1863)


# =========================================================================== lead
def recorder(notes, step_time, vel=1.0, seed=1, scoop=0.25):
    """notes: dict(s=global 16th, l=len, m=midi, ...) -> list of (t, mono)"""
    return W.phrase(notes, 0.0, step_time, inst="flute", vel=vel, seed=seed, legato=True, default_scoop=scoop)


# =========================================================================== bells
BELL = [(0.5, 0.9, 5.0), (1.0, 0.75, 3.2), (1.19, 0.55, 2.6), (1.5, 0.28, 1.8), (2.0, 0.95, 2.2),
        (2.52, 0.32, 1.3), (2.66, 0.22, 1.1), (3.0, 0.25, 0.9), (4.0, 0.22, 0.6), (5.33, 0.12, 0.35), (6.7, 0.08, 0.25)]


def church_bell(m, vel=1.0, length=4.5, dark=1.0):
    """m = the strike pitch; the hum partial sounds an octave below. dark>1 shortens the upper partials."""
    f = mtof(m)
    n = int(length * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for r, a, d in BELL:
        fr = f * r
        if fr > 9000:
            continue
        d = d / (dark if r > 2.1 else 1.0)
        beat = 0.4 + _r.random() * 1.2
        L += a * np.sin(2 * np.pi * (fr - beat / 2) * t + _r.random() * 6) * np.exp(-t / d)
        R += a * np.sin(2 * np.pi * (fr + beat / 2) * t + _r.random() * 6) * np.exp(-t / d)
    strike = filt(_r.normal(0, 1, n), "low", 3000) * np.exp(-t / 0.006) * 1.2
    att = np.minimum(1, t / 0.002)
    fade = np.clip((length - t) / 0.6, 0, 1)
    return np.stack([(L + strike) * att * fade, (R + strike) * att * fade], 1) * 0.09 * vel


# =========================================================================== organ
ORGAN_REG = [(0.5, 0.55), (1.0, 1.0), (2.0, 0.45), (3.0, 0.18), (4.0, 0.16), (6.0, 0.05)]


def organ(midis, dur, vel=0.6, att=0.06, rel=0.25):
    n = int((dur + rel + 0.03) * SR); t = np.arange(n) / SR
    out = np.zeros((n, 2))
    trem = 1 + 0.015 * np.sin(2 * np.pi * 5.1 * t + _r.random() * 6)
    for m in midis:
        f = mtof(m)
        for h, a in ORGAN_REG:
            fh = f * h
            if fh > 6000:
                continue
            for c, det in ((0, -1.4), (1, 1.4)):
                out[:, c] += a * np.sin(2 * np.pi * fh * 2 ** ((det + _r.normal(0, 0.5)) / 1200) * t + _r.random() * 6)
    e = np.minimum(1, t / att) * np.where(t < dur, 1.0, np.exp(-(t - dur) / (rel / 3)))
    ch = filt(_r.normal(0, 1, n), "bp", (600, 3000)) * np.exp(-t / 0.02) * 0.25
    out = (out * trem[:, None] + ch[:, None]) * e[:, None]
    return filt(out, "low", 4500) * vel * 0.05 / np.sqrt(len(midis))


# =========================================================================== shawm
def shawm(notes, total, vel=1.0, seed=0, vib=12, vib_rate=5.6, legato=0.88, bright=0.6):
    """continuous double-reed line (English Sweat model, darker formants). notes: [(t_rel, dur, midi, v)]"""
    n = int((total + 0.25) * SR)
    r = np.random.default_rng(seed)
    mc = np.full(n, float(notes[0][2])); amp = np.zeros(n); tongue = np.zeros(n)
    for (t, d, m, v) in notes:
        a = max(0, int(t * SR)); b = min(n, int((t + d * legato) * SR))
        mc[a:] = m
        amp[a:b] = np.maximum(amp[a:b], v)
        L = min(b - a, int(0.05 * SR))
        if L > 0:
            tongue[a:a + L] = np.maximum(tongue[a:a + L], np.exp(-np.arange(L) / (0.012 * SR)) * v)
    mc = uniform_filter1d(mc, int(0.009 * SR))
    amp = uniform_filter1d(amp, int(0.012 * SR))
    t = np.arange(n) / SR
    vw = uniform_filter1d((amp > 0.05).astype(float), int(0.25 * SR))
    vibc = vib * vw * np.sin(2 * np.pi * vib_rate * r.uniform(0.95, 1.05) * t + r.uniform(0, 6))
    drift = filt(r.standard_normal(n), "low", 2.0); drift = drift / (np.abs(drift).max() + 1e-9) * 4
    f = mtof(mc + (vibc + drift + 18 * tongue) / 100)
    ph = 2 * np.pi * np.cumsum(f) / SR
    K = int(min(40, 9000 / f.max()))
    y = np.zeros(n)
    for k in range(1, K + 1):
        y += np.sin(k * ph) * (1.0 / k ** 0.85) * (0.8 if k % 2 == 0 else 1.0)
    y /= np.abs(y).max() + 1e-9
    drive = 1.1 + 1.4 * amp + 1.6 * tongue
    y = np.tanh(y * drive) / np.tanh(drive)
    y = filt(y, "high", 200)
    y = peq(y, 1000, 6.0, 1.5)
    y = peq(y, 2300, 3.0 * bright, 2.2)
    y = peq(y, 550, -2.5, 1.0)
    y = filt(y, "low", 5200)
    y += filt(r.standard_normal(n), "bp", (1500, 3200)) * (0.02 + 0.08 * tongue) * amp
    y *= amp
    rms = np.sqrt(np.mean(y[amp > 0.3] ** 2)) if np.any(amp > 0.3) else 1.0
    return y / (rms + 1e-9) * 0.07 * vel


# =========================================================================== strings
def strings(midis, dur, vel=0.6, att=0.09, voices=2, spic=False):
    """dark section chord: each tone played by `voices` detuned fiddles (Dancing Plague bowed model)"""
    out = None
    for m in midis:
        for v in range(voices):
            det = (v - (voices - 1) / 2) * 7 + _r.normal(0, 2)
            if spic:
                x = E.fiddle(m, dur, vel, art="spic", det=det)
            else:
                f1 = mtof(m) * 2 ** (det / 1200)
                x = E.bowed(lambda tt: np.full_like(tt, f1), dur, harm=24, vib=0.0045, att=att, rel=0.18)
                for f0, g, q in ((260, 4, 1.6), (480, 2, 2.5), (1050, 2, 1.8), (3000, -4, 1.0)):
                    x = peq(x, f0, g, q)
                x = filt(filt(x, "high", 70), "low", 3800) * vel * 0.06
            p = _r.uniform(-0.7, 0.7)
            st = np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.41
            if out is None or len(st) > len(out):
                o2 = np.zeros((len(st), 2))
                if out is not None:
                    o2[:len(out)] += out
                out = o2
            out[:len(st)] += st
    return out / np.sqrt(len(midis) * voices)


# =========================================================================== crowd
def stomp(vel=1.0, people=10, spread=0.012):
    n = int(0.45 * SR)
    y = np.zeros((n, 2))
    for k in range(people):
        x = E.frame(_r.uniform(0.6, 1.0), pitch=_r.uniform(70, 95), open_=False)
        x += E.filt(_r.normal(0, 1, len(x)), "bp", (150, 900)) * np.exp(-np.arange(len(x)) / (0.012 * SR)) * 0.08
        i = int(abs(_r.normal(0, spread)) * SR)
        p = _r.uniform(-0.8, 0.8)
        m = min(len(x), n - i)
        y[i:i + m, 0] += x[:m] * np.cos((p + 1) * np.pi / 4) * 1.41
        y[i:i + m, 1] += x[:m] * np.sin((p + 1) * np.pi / 4) * 1.41
    return y / np.sqrt(people) * vel


def crowd_clap(vel=1.0, people=12, spread=0.01):
    n = int(0.35 * SR)
    y = np.zeros((n, 2))
    for k in range(people):
        x = E.clap(_r.uniform(0.5, 1.0))
        i = int(abs(_r.normal(0, spread)) * SR)
        p = _r.uniform(-0.85, 0.85)
        m = min(len(x), n - i)
        y[i:i + m, 0] += x[:m] * np.cos((p + 1) * np.pi / 4) * 1.41
        y[i:i + m, 1] += x[:m] * np.sin((p + 1) * np.pi / 4) * 1.41
    return y / np.sqrt(people) * vel
