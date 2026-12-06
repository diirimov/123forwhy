"""
FORGOTTEN GODS V3 'Dark Ritual Bounce' -- instruments. All synthesised, none reused from V1/V2.

  jaw_harp()     the lead CHARACTER. A buzzing reed drone (fixed fundamental) through a high-Q mouth
                 resonance that selects one HARMONIC at a time: the melody lives in the natural harmonic
                 series (7th and 11th harmonics are 'out of tune' -> eerie, ancient, a bit unsettling).
                 Formant glides between harmonics give the 'boing' / 'wah' talking articulation.
  temple_block() tuned wooden blocks (modal: hollow wood modes)
  bronze()       gamelan-like gong-chime with a beating twin and a downward pitch sag
  berimbau()     struck wire + gourd resonance opened/closed against the belly + stone 'press' bend
  tribal_kick()  sine body + membrane 'tom' mode + soft beater: deep, round, physical
  rubber_bass()  sine + 2nd harmonic with a fast downward 'boing' into each note, short and bouncy
  tom()          modal membrane (open / muted / slap), pitch sag on impact
  rattle()       seed rattle (caxixi): random grain bursts
  clack()        two sticks / wooden clapper
  snap()         dry finger-snap-like crack
  sub_drop(), whoosh()
"""
import numpy as np
from numba import njit
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, noise

SRF = float(SR)


# =========================================================================== jaw harp
@njit(cache=True)
def _svf_bp(x, fc, q):
    """per-sample state-variable band-pass (time-varying centre)"""
    n = len(x)
    y = np.zeros(n)
    lo = 0.0; band = 0.0
    for i in range(n):
        f = 2.0 * np.sin(np.pi * min(fc[i], 0.22 * 48000.0) / 48000.0)
        hi = x[i] - lo - band / q[i]
        band += f * hi
        lo += f * band
        y[i] = band
    return y


def jaw_harp(events, total, f0=110.0, vel=1.0, drone=0.035, q=26.0, glide=0.028, seed=0):
    """events: [(t_rel, dur, harmonic, opts)] opts: pluck(bool, default True), v, sweep_from (harmonic),
    sweep_t. The reed keeps vibrating between notes (it is one instrument), each pluck re-excites it."""
    n = int((total + 0.6) * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    # reed excitation envelope: plucks
    amp = np.zeros(n)
    harm = np.full(n, float(events[0][2]))
    tgt_idx = []
    for (t0, d, h, o) in events:
        a = int(t0 * SR)
        if o.get("pluck", True):
            L = n - a
            tt = np.arange(L) / SR
            e = (0.10 + 0.90 * np.exp(-tt / 0.05)) * np.exp(-tt / 0.32) * o.get("v", 1.0)
            e *= 1 - np.exp(-tt / 0.0015)
            amp[a:] = np.maximum(amp[a:] * np.exp(-tt / 0.02), e)
        sw = o.get("sweep_from")
        if sw is not None:
            L = int(o.get("sweep_t", 0.06) * SR)
            harm[a:a + L] = np.linspace(sw, h, L)[:max(0, min(L, n - a))]
            harm[a + L:] = h
        else:
            harm[a:] = h
        # silence after the note if requested (choke with the tongue)
        if o.get("choke"):
            b = int((t0 + d) * SR)
            k = int(0.03 * SR)
            if b < n:
                amp[b:b + k] *= np.linspace(1, 0, min(k, n - b))
                amp[b + k:] = 0
    # glide the mouth resonance
    harm = D.onepole_lp(harm, 1.0 / (2 * np.pi * glide))
    # the reed: a slightly unstable fundamental, bright pulse-like spectrum
    jitter = D.onepole_lp(r.standard_normal(n), 6.0)
    jitter = jitter / (np.abs(jitter).max() + 1e-9) * 0.004
    f = f0 * (1 + jitter)
    ph = 2 * np.pi * np.cumsum(f) / SR
    K = int(min(70, 14000 / f0))
    reed = np.zeros(n)
    for k in range(1, K + 1):
        reed += np.sin(k * ph + 0.3 * k) / k ** 0.55
    reed = np.tanh(1.6 * reed / np.abs(reed).max() * 2)        # the metal tongue slapping the frame: buzz
    reed *= amp
    fc = harm * f0
    res = _svf_bp(reed, fc, np.full(n, q))
    res2 = _svf_bp(reed, fc * 2.0, np.full(n, q * 0.6)) * 0.25   # second mouth resonance follows
    body = lp(reed, 700) * drone                                   # the drone you always hear
    buzz = bp(reed, 3400, 0.7) * 0.16
    y = res * 1.0 + res2 + body + buzz
    y = hp(y, 70)
    return y / (np.abs(y).max() + 1e-9) * 0.6 * vel


# =========================================================================== wood & metal
def temple_block(midi, vel=1.0, decay=0.11):
    f = mtof(midi)
    n = int((decay * 5) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, a, dk in ((1.0, 1.0, 1.0), (2.76, 0.35, 0.45), (5.40, 0.18, 0.25), (8.9, 0.08, 0.15)):
        y += a * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / (decay * dk))
    y += bp(noise(n), f * 3, 2.0) * np.exp(-t / 0.004) * 0.6
    y *= 1 - np.exp(-t / 0.0006)
    return np.tanh(1.3 * y) * vel * 0.5


def bronze(midi, dur=1.2, vel=1.0, sag=-35.0, seed=0):
    """gong-chime: inharmonic partials, a twin tuned 6 Hz apart (beating, like Balinese ombak),
    pitch sags downward as it rings: slightly 'wrong', hypnotic"""
    f = mtof(midi)
    n = int(dur * SR)
    t = np.arange(n) / SR
    cents = sag * (1 - np.exp(-t / 0.35))
    fr = f * 2 ** (cents / 1200)
    y = np.zeros(n)
    for ratio, a, dk in ((1.0, 1.0, 1.0), (2.02, 0.45, 0.55), (2.94, 0.3, 0.35), (4.13, 0.2, 0.22), (5.3, 0.1, 0.15)):
        ph = 2 * np.pi * np.cumsum(fr * ratio) / SR
        ph2 = 2 * np.pi * np.cumsum(fr * ratio + 6.0 * ratio ** 0.5) / SR
        e = np.exp(-t / (dur * 0.45 * dk))
        y += a * (np.sin(ph) + 0.8 * np.sin(ph2)) * e
    y += hp(noise(n), 2500) * np.exp(-t / 0.003) * 0.6
    y *= 1 - np.exp(-t / 0.001)
    return y * vel * 0.25


def berimbau(midi, dur=0.5, vel=1.0, press=0.0, wah=1.0, seed=0):
    """struck steel wire (modal, slightly stiff) through a gourd resonance that opens and closes"""
    f = mtof(midi)
    n = int((dur + 0.1) * SR)
    t = np.arange(n) / SR
    cents = press * 100 * np.clip((t - 0.06) / 0.04, 0, 1)
    y = np.zeros(n)
    for k in range(1, 18):
        fk = f * k * (1 + 0.0009 * k * k) * 2 ** (cents / 1200)
        y += np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-t / (0.5 / k ** 0.6)) / k ** 0.8
    gourd = 350 + 900 * wah * (0.5 + 0.5 * np.sin(2 * np.pi * 3.0 * t - np.pi / 2))
    y = D.tv_lp(y, gourd, 2.2)
    y += bp(noise(n), 3000, 1.5) * np.exp(-t / 0.003) * 0.4
    return y * vel * 0.5


# =========================================================================== drums
def tribal_kick(vel=1.0, tune=47.0, weight=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = tune * (1 + 1.7 * np.exp(-t / 0.022))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.2 * weight)) * (1 - np.exp(-t / 0.001))
    skin = np.sin(2 * np.pi * np.cumsum(96 * (1 + 0.3 * np.exp(-t / 0.015))) / SR) * np.exp(-t / 0.07) * 0.45
    beater = lp(noise(n), 1800) * np.exp(-t / 0.005) * 0.35
    y = np.tanh(1.8 * (body + skin + beater)) / np.tanh(1.8)
    return y * vel


def rubber_bass(midi, dur, vel=1.0, boing=7.0, boing_t=0.035, slide_to=None, release=0.03):
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    m = midi + boing * np.exp(-t / boing_t)
    if slide_to is not None:
        q = np.clip((t - dur * 0.55) / (dur * 0.45), 0, 1)
        m = m + (slide_to - midi) * q ** 2
    ph = 2 * np.pi * np.cumsum(mtof(m)) / SR
    y = np.sin(ph) + 0.42 * np.sin(2 * ph + 0.5) + 0.12 * np.sin(3 * ph)
    env = np.exp(-t / max(0.12, dur * 0.9)) * (1 - np.exp(-t / 0.002))
    R = int(release * SR)
    env[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    y = np.tanh(1.9 * y * env) / np.tanh(1.9)
    return y * vel * 0.6


def tom(f0=180.0, vel=1.0, kind="open"):
    decay = {"open": 0.18, "mute": 0.05, "slap": 0.04}[kind]
    n = int((decay * 5 + 0.02) * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.18 * np.exp(-t / 0.02))
    y = np.zeros(n)
    for ratio, a, dk in ((1.0, 1.0, 1.0), (1.59, 0.45, 0.6), (2.14, 0.3, 0.4), (2.30, 0.25, 0.35)):
        y += a * np.sin(2 * np.pi * np.cumsum(f * ratio) / SR) * np.exp(-t / (decay * dk))
    slap = 0.9 if kind == "slap" else 0.25
    y += bp(noise(n), 2400 if kind == "slap" else 1200, 1.0) * np.exp(-t / 0.006) * slap
    y *= 1 - np.exp(-t / 0.0007)
    return np.tanh(1.4 * y) * vel * 0.5


def rattle(vel=1.0, length=0.09, seed=0):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    grains = (r.random(n) < 0.035).astype(float) * r.uniform(-1, 1, n)
    y = bp(grains, 5200, 0.9) + 0.5 * bp(grains, 8500, 1.2)
    env = (1 - np.exp(-t / 0.012)) * np.exp(-t / 0.03)
    return y * env * vel * 1.6


def clack(vel=1.0, f=1250.0):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in ((1, 1, 0.012), (2.71, 0.5, 0.007), (4.2, 0.3, 0.004)))
    y += hp(noise(n), 3000) * np.exp(-t / 0.0025) * 0.7
    return y * vel * 0.5


def snap(vel=1.0):
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    y = bp(noise(n), 2100, 1.4) * np.exp(-t / 0.011) + bp(noise(n), 5200, 1.5) * np.exp(-t / 0.004) * 0.5
    return y * vel * 0.9


def sub_drop(vel=1.0, f0=55.0, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 1.0 * np.exp(-t / 0.08))
    return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.4))) * vel * 0.8


def whoosh(dur=0.5, vel=1.0, up=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    fc = 300 * (9000 / 300) ** (u if up else 1 - u)
    z = np.stack([D.tv_lp(noise(n), fc, 3.0), D.tv_lp(noise(n), fc * 1.05, 3.0)], 1)
    z /= np.abs(z).max() + 1e-9
    env = (u ** 2) if up else np.exp(-u * 5)
    return z * env[:, None] * vel * 0.5


def bull_roarer(dur=2.5, vel=1.0, f0=150.0, rot=2.6, seed=0, rise=True):
    """the bull-roarer: a wooden slat whirled on a cord (used in ancient mystery rites). Its pitch and
    loudness pulse with every rotation; it rises as the player spins it faster. Stereo."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    speed = (0.6 + 0.4 * t / dur) if rise else np.ones(n)
    phase = 2 * np.pi * np.cumsum(rot * speed) / SR
    fc = f0 * speed * (1 + 0.35 * np.sin(phase))
    out = np.zeros((n, 2))
    for c in range(2):
        src = r.standard_normal(n)
        y = D.tv_lp(src, fc * 2.2, 6.0) - D.tv_lp(src, fc * 0.6, 0.7)
        hum = np.sin(2 * np.pi * np.cumsum(fc) / SR) * 0.6
        am = 0.55 + 0.45 * np.sin(phase + (0.6 if c else 0.0)) ** 2        # doppler sweep across the stereo field
        out[:, c] = (y / (np.abs(y).max() + 1e-9) + hum * 0.5) * am
    env = np.clip(t / (dur * 0.6), 0, 1) ** (1.6 if rise else 0.5) * np.clip((dur - t) / 0.08, 0, 1)
    return out * env[:, None] * vel * 0.45


def clink(midi=93, vel=1.0):
    """forge clink: a short, bright, unsagging bronze strike (the smith-god's hammer)"""
    x = bronze(midi, 0.3, vel, sag=0.0)[:int(0.22 * SR)]
    return x * np.exp(-np.arange(len(x)) / (0.05 * SR))
