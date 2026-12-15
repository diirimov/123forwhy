"""ADHD episode — electronic instrument engine (all synthesis, no samples, no voices).

Built on the TETANUS DSP core (dsp.py, unchanged).  Everything is deterministic: every instrument takes an
explicit numpy Generator.  Mono instruments return 1-D arrays, wide ones return (n, 2).

  oscillators : band-limited (polyBLEP) saw / pulse, supersaw, FM pairs
  melodic     : pluck, glass bell, chip lead (bends), saw lead (bends/vibrato), whistle, hollow lead, e-piano
  chords      : supersaw stab / pad
  bass        : bounce (squelchy octave bass), reese (rolling), funk (slides)
  drums       : kick, clap, snare, hat, shaker, rim, tom, blip, conga, splash, swell, zap
  desk foley  : clock tick / tock, pen click, keyboard key, space bar   (hook B)
"""
import numpy as np
from numba import njit
from dsp import SR, midi_hz, filt, butter, svf_tv, softclip

TAU = 2 * np.pi


# ------------------------------------------------------------------------------------ oscillators
@njit(cache=True)
def _saw(f, phase0):
    n = f.shape[0]
    out = np.zeros(n)
    ph = phase0
    for i in range(n):
        dt = f[i] / 48000.0
        v = 2.0 * ph - 1.0
        if ph < dt:
            x = ph / dt
            v -= x + x - x * x - 1.0
        elif ph > 1.0 - dt:
            x = (ph - 1.0) / dt
            v -= x * x + x + x + 1.0
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


def saw(f, ph=0.0):
    return _saw(np.ascontiguousarray(f, dtype=np.float64), float(ph) % 1.0)


def pulse(f, pw=0.5, ph=0.0):
    """band-limited pulse = difference of two saws"""
    return (saw(f, ph) - saw(f, ph + pw)) * 0.5


def sine(f, ph=0.0):
    return np.sin(TAU * (np.cumsum(f) / SR + ph))


def tri(f, ph=0.0):
    p = (np.cumsum(f) / SR + ph) % 1.0
    return 4 * np.abs(p - 0.5) - 1


def _t(n):
    return np.arange(n) / SR


def gate(n, nd, a=0.002, r=0.03):
    """attack ramp, full level until sample nd, exponential release"""
    t = _t(n)
    e = np.minimum(t / a, 1.0)
    if nd < n:
        e[nd:] *= np.exp(-(t[nd:] - t[nd]) / (r / 4))
    return e


def pitch(midi, n, nd=None, scoop=None, fall=None, vib=None, glide=None):
    """per-sample frequency for a note.
    scoop=(semis, time)  start `semis` away and settle (playful bend into the note)
    glide=(from_midi, time) portamento from the previous note
    fall=(semis, time)   bend away over the last `time` seconds of the held note
    vib=(rate_hz, depth_semis, delay_s)"""
    t = _t(n)
    p = np.full(n, float(midi))
    if scoop:
        s, tm = scoop
        p += s * np.exp(-t / (tm / 3.0))
    if glide:
        frm, tm = glide
        p += (frm - midi) * np.clip(1 - t / tm, 0, 1) ** 2
    if fall:
        s, tm = fall
        t0 = (nd if nd is not None else n) / SR - tm
        p += s * np.clip((t - t0) / tm, 0, 1) ** 1.5
    if vib:
        rate, depth, delay = vib
        p += depth * np.sin(TAU * rate * t) * np.clip((t - delay) / 0.1, 0, 1)
    return midi_hz(p)


def supersaw(f, rng, voices=5, det=0.11, width=0.85):
    """detuned saw stack -> stereo (n, 2)"""
    L = np.zeros(len(f)); R = np.zeros(len(f))
    for k, o in enumerate(np.linspace(-1, 1, voices)):
        s = saw(f * 2 ** (o * det / 12), rng.uniform())
        pn = o * width
        L += s * np.sqrt((1 - pn) / 2); R += s * np.sqrt((1 + pn) / 2)
    return np.stack([L, R], axis=1) / np.sqrt(voices)


def lp_st(x, fc, q=0.9):
    return np.stack([svf_tv(np.ascontiguousarray(x[:, 0]), fc, q, 0),
                     svf_tv(np.ascontiguousarray(x[:, 1]), fc, q, 0)], axis=1)


# --------------------------------------------------------------------------------------- melodic
def pluck(midi, dur, vel, rng, bright=1.0, decay=0.17, rel=0.12):
    """bright synth pluck: saw + pulse into a snapping low-pass"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n) * (1 + 0.006 * np.exp(-t / 0.008))
    o = saw(f, rng.uniform()) + 0.55 * pulse(f * 1.004, 0.36, rng.uniform()) + 0.35 * saw(f * 0.997, rng.uniform())
    fc = 420 + (1700 + 3600 * vel * bright) * np.exp(-t / 0.065) + 600 * bright
    y = svf_tv(o * 0.5, fc, 1.5, 0)
    amp = (0.25 + 0.75 * np.exp(-t / decay)) * gate(n, nd, 0.0012, rel)
    return softclip(y * 1.3, 1.2) * amp * vel


def bell(midi, dur, vel, rng, ratio=3.0, ring=0.38, rel=0.25):
    """glassy FM bell — soft top (low-passed), no inharmonic clang"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f0 = float(midi_hz(midi))
    idx = (1.4 * vel + 0.35) * np.exp(-t / 0.10) + 0.2
    m = np.sin(TAU * f0 * ratio * t + rng.uniform(0, TAU))
    y = np.sin(TAU * f0 * t + idx * m)
    y += 0.30 * np.sin(TAU * f0 * 2 * t + 0.6 * idx * m) * np.exp(-t / 0.12)
    y += 0.18 * np.sin(TAU * f0 * 0.5 * t)
    click = butter(rng.standard_normal(n), "band", [2500, 7000]) * np.exp(-t / 0.002) * 0.12
    amp = np.exp(-t / ring) * gate(n, nd, 0.001, rel)
    y = (y * 0.6 + click) * amp * vel
    return butter(y, "low", 6500, order=2)


def chip(midi, dur, vel, rng, scoop=None, fall=None, vib=None, glide=None, pw=0.25, rel=0.035):
    """playful square 'chip' lead with pitch bends"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    f = pitch(midi, n, nd, scoop, fall, vib, glide)
    y = pulse(f, pw, rng.uniform()) + 0.45 * tri(f, rng.uniform()) + 0.2 * pulse(f * 2.0, 0.5, rng.uniform())
    y = butter(butter(y, "low", 3800, order=2), "high", 180, order=1)
    t = _t(n)
    amp = (0.8 + 0.2 * np.exp(-t / 0.05)) * gate(n, nd, 0.003, rel)
    return y * amp * vel * 0.7


def lead(midi, dur, vel, rng, scoop=None, fall=None, vib=None, glide=None, bright=1.0, rel=0.06, det=0.07,
         drive=1.4):
    """expressive saw/square lead: 2 detuned saws + sub square, filter follows the note"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n, nd, scoop, fall, vib, glide)
    o = saw(f * 2 ** (det / 12), rng.uniform()) + saw(f * 2 ** (-det / 12), rng.uniform()) \
        + 0.5 * pulse(f * 0.5, 0.5, rng.uniform()) + 0.35 * pulse(f, 0.3, rng.uniform())
    fc = 700 + 3500 * bright * vel * (0.45 + 0.55 * np.exp(-t / 0.22))
    y = svf_tv(o * 0.4, fc, 1.25, 0)
    amp = (0.82 + 0.18 * np.exp(-t / 0.08)) * gate(n, nd, 0.004, rel)
    return softclip(y * drive, 1.3) * amp * vel


def whistle(midi, dur, vel, rng, scoop=None, fall=None, vib=None, glide=None, rel=0.07):
    """pure sine 'whistle' layer (no breath noise)"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    f = pitch(midi, n, nd, scoop, fall, vib, glide)
    y = sine(f) + 0.12 * sine(f * 2) + 0.05 * sine(f * 3)
    return y * gate(n, nd, 0.012, rel) * vel * 0.6


def hollow(midi, dur, vel, rng, glide=None, vib=None, fall=None, scoop=None, rel=0.09):
    """dark hollow lead (square + octave sine, darker filter) for the mysterious melody"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n, nd, scoop, fall, vib, glide)
    o = pulse(f, 0.5, rng.uniform()) + 0.4 * saw(f * 1.003, rng.uniform()) + 0.5 * sine(f * 0.5)
    fc = 900 + 2600 * vel * (0.5 + 0.5 * np.exp(-t / 0.3))
    y = svf_tv(o * 0.5, fc, 1.6, 0)
    amp = (0.85 + 0.15 * np.exp(-t / 0.1)) * gate(n, nd, 0.006, rel)
    return softclip(y * 1.3, 1.2) * amp * vel


def epiano(midis, dur, vel, rng, rel=0.18):
    """FM electric-piano / house-piano stab (stereo by slight per-note pan)"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    out = np.zeros((n, 2))
    for k, m in enumerate(midis):
        f0 = float(midi_hz(m))
        idx = (1.5 * vel + 0.3) * np.exp(-t / 0.16) + 0.25
        y = np.sin(TAU * f0 * t + idx * np.sin(TAU * f0 * t + rng.uniform(0, TAU)))
        y += 0.22 * np.sin(TAU * f0 * t + 1.2 * np.exp(-t / 0.03) * np.sin(TAU * f0 * 7 * t)) * np.exp(-t / 0.08)
        y *= (0.35 + 0.65 * np.exp(-t / 0.35))
        pn = (k / max(len(midis) - 1, 1) * 2 - 1) * 0.55
        out[:, 0] += y * np.sqrt((1 - pn) / 2); out[:, 1] += y * np.sqrt((1 + pn) / 2)
    out *= gate(n, nd, 0.002, rel)[:, None] * vel / np.sqrt(len(midis))
    return butter(butter(out, "low", 7000, order=2), "high", 180, order=2)


def stab(midis, dur, vel, rng, cutoff=4200, decay=0.14, rel=0.07, det=0.12, sustain=0.25):
    """supersaw chord stab / pad (stereo)"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    x = np.zeros((n, 2))
    for m in midis:
        x += supersaw(np.full(n, float(midi_hz(m))), rng, 5, det)
    x /= np.sqrt(len(midis))
    fc = 350 + cutoff * vel * (sustain + (1 - sustain) * np.exp(-t / decay))
    y = butter(lp_st(x, fc, 1.0), "high", 200, order=2)
    return y * (gate(n, nd, 0.003, rel) * vel)[:, None]


# ------------------------------------------------------------------------------------------ bass
def bass_bounce(midi, dur, vel, rng, glide=None, rel=0.02):
    """squelchy bouncing bass: pulse + saw through a resonant envelope, clean sine sub underneath"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n, nd, glide=glide)
    o = pulse(f, 0.42, rng.uniform()) + 0.7 * saw(f * 1.003, rng.uniform())
    fc = 170 + 2600 * vel * np.exp(-t / 0.04) + 180
    y = svf_tv(o * 0.6, fc, 2.2, 0)
    sub = sine(f)
    amp = (0.7 + 0.3 * np.exp(-t / 0.06)) * gate(n, nd, 0.003, rel)
    return (softclip(y * 1.6, 1.4) * 0.55 + sub * 0.8) * amp * vel


def bass_reese(midi, dur, vel, rng, glide=None, rel=0.025, open_=1.0):
    """rolling reese bass: three detuned saws, dark filter with a small bite, mono sub"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n, nd, glide=glide)
    o = saw(f, rng.uniform()) + saw(f * 2 ** (0.14 / 12), rng.uniform()) + saw(f * 2 ** (-0.14 / 12), rng.uniform())
    o2 = pulse(f * 2, 0.5, rng.uniform()) * 0.35
    fc = 210 + (500 + 1400 * vel * open_) * np.exp(-t / 0.05) + 260 * open_
    y = svf_tv((o / 3 + o2) * 0.9, fc, 1.3, 0)
    sub = sine(f)
    amp = (0.78 + 0.22 * np.exp(-t / 0.05)) * gate(n, nd, 0.003, rel)
    return (softclip(y * 1.5, 1.3) * 0.6 + sub * 0.8) * amp * vel


def bass_funk(midi, dur, vel, rng, glide=None, rel=0.025, pop=False):
    """funky synth bass with a 'quack' envelope; pop=True is the bright octave pop"""
    nd = int(dur * SR); n = nd + int(rel * SR)
    t = _t(n)
    f = pitch(midi, n, nd, glide=glide)
    o = saw(f, rng.uniform()) + 0.8 * pulse(f * 1.002, 0.3, rng.uniform())
    top = 4200 if pop else 2400
    fc = 160 + top * vel * np.exp(-t / (0.05 if pop else 0.07)) + 220
    y = svf_tv(o * 0.55, fc, 2.6, 0)
    sub = sine(f) * (0.45 if pop else 0.85)
    amp = (0.72 + 0.28 * np.exp(-t / 0.05)) * gate(n, nd, 0.003, rel)
    return (softclip(y * 1.5, 1.4) * 0.6 + sub) * amp * vel


# ----------------------------------------------------------------------------------------- drums
def kick(vel, rng, tail=48.0, length=0.34, punch=1.0, decay=0.15, click=0.25):
    n = int(length * SR)
    t = _t(n)
    f = tail + 150 * punch * np.exp(-t / 0.024) + 260 * punch * np.exp(-t / 0.0045)
    body = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(t / 0.0012, 1)
    body *= np.where(t > length - 0.05, np.exp(-(t - (length - 0.05)) / 0.012), 1)
    ck = butter(rng.standard_normal(n), "band", [1500, 6500]) * np.exp(-t / 0.002) * click
    knock = np.sin(TAU * 170 * t) * np.exp(-t / 0.011) * 0.22
    return (softclip(body * 1.7 + knock, 1.4) + ck) * vel


def clap(vel, rng, tail=0.075):
    """layered hand-clap -> stereo (slightly different noise per side)"""
    n = int(0.3 * SR)
    t = _t(n)
    e = np.zeros(n)
    for k, d in enumerate([0.0, 0.008, 0.017, 0.024]):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.005 if k < 3 else tail))
    out = np.zeros((n, 2))
    for ch in range(2):
        y = butter(rng.standard_normal(n), "band", [850, 5200]) * e
        out[:, ch] = filt(y, "peak", 1250, 1.4, 4)
    return out * vel * 0.6


def snare(vel, rng, tone=195.0, tail=0.07):
    n = int(0.26 * SR)
    t = _t(n)
    tn = np.sin(TAU * tone * t * (1 + 0.16 * np.exp(-t / 0.009))) * np.exp(-t / 0.05)
    tn += 0.5 * np.sin(TAU * tone * 1.6 * t) * np.exp(-t / 0.03)
    nz = butter(rng.standard_normal(n), "band", [1400, 7000]) * np.exp(-t / tail)
    return (tn * 0.6 + nz * 0.7) * vel


_HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 1.6


def hat(vel, rng, open_=False, dec=None):
    dec = dec or (0.16 if open_ else 0.028)
    n = int(dec * 5 * SR)
    t = _t(n)
    sq = sum(np.sign(np.sin(TAU * f * t + rng.uniform(0, 6))) for f in _HAT_F)
    y = butter(sq * 0.22 + rng.standard_normal(n) * 0.6, "high", 6800, order=2)
    y = butter(y, "low", 9800, order=4)             # house rule: nothing harsh above ~11 kHz
    return y * np.exp(-t / dec) * np.minimum(t / 0.0006, 1) * vel * 0.5


def shaker(vel, rng):
    n = int(0.11 * SR)
    t = _t(n)
    e = (t / 0.011) ** 2 * np.exp(-t / 0.016)
    return butter(rng.standard_normal(n), "band", [4200, 10000]) * e / e.max() * vel * 0.35


def rim(vel, rng, f=1750.0):
    n = int(0.06 * SR)
    t = _t(n)
    y = np.sin(TAU * f * t) * np.exp(-t / 0.008) + 0.5 * np.sin(TAU * f * 0.47 * t) * np.exp(-t / 0.012)
    y += butter(rng.standard_normal(n), "band", [1500, 6000]) * np.exp(-t / 0.0025) * 0.7
    return y * vel * 0.5


def tom(vel, rng, f=110.0, dec=0.13):
    n = int(0.4 * SR)
    t = _t(n)
    fr = f * (1 + 0.7 * np.exp(-t / 0.02))
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / dec) * np.minimum(t / 0.001, 1)
    y += butter(rng.standard_normal(n), "band", [400, 3000]) * np.exp(-t / 0.012) * 0.3
    return softclip(y * 1.3, 1.2) * vel


def blip(midi, vel, rng, dec=0.05, drop=7.0):
    """playful pitched 'bloop' percussion: a sine that falls into its note"""
    n = int(dec * 6 * SR)
    t = _t(n)
    f = midi_hz(midi + drop * np.exp(-t / 0.012))
    y = np.sin(TAU * np.cumsum(f) / SR) + 0.25 * np.sin(2 * TAU * np.cumsum(f) / SR)
    return y * np.exp(-t / dec) * np.minimum(t / 0.001, 1) * vel * 0.6


def conga(vel, rng, f=260.0, slap=False):
    n = int(0.22 * SR)
    t = _t(n)
    fr = f * (1 + 0.25 * np.exp(-t / 0.012))
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / (0.05 if slap else 0.085))
    y += 0.35 * np.sin(TAU * np.cumsum(fr * 1.52) / SR) * np.exp(-t / 0.03)
    y += butter(rng.standard_normal(n), "band", [900, 4500]) * np.exp(-t / (0.006 if slap else 0.004)) * (0.6 if slap else 0.3)
    return y * np.minimum(t / 0.0008, 1) * vel * 0.7


def splash(vel, rng, dec=0.45, length=1.2):
    """soft band-limited crash/splash (stereo)"""
    n = int(length * SR)
    t = _t(n)
    out = np.zeros((n, 2))
    for ch in range(2):
        y = butter(rng.standard_normal(n), "band", [3200, 9500], order=2)
        out[:, ch] = y * np.exp(-t / dec) * np.minimum(t / 0.002, 1)
    return out * vel * 0.3


def swell(T, vel, rng, f0=500.0, f1=5200.0):
    """short reverse 'suck-in' swell that ends exactly at its last sample (stereo)"""
    n = int(T * SR)
    t = _t(n)
    fc = f0 * (f1 / f0) ** (t / T)
    out = np.zeros((n, 2))
    for ch in range(2):
        out[:, ch] = svf_tv(rng.standard_normal(n), fc, 2.5, 1)
    e = (t / T) ** 3
    e[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return out * e[:, None] * vel * 0.25


def zap(vel, rng, f0=2400.0, f1=180.0, T=0.09):
    """quick downward sine 'zip' (soft, no noise)"""
    n = int((T + 0.03) * SR)
    t = _t(n)
    f = f1 + (f0 - f1) * np.exp(-t / (T / 3.5))
    y = np.sin(TAU * np.cumsum(f) / SR) + 0.2 * np.sin(2 * TAU * np.cumsum(f) / SR)
    return butter(y, "low", 6000) * np.exp(-t / (T / 1.5)) * np.minimum(t / 0.001, 1) * vel * 0.5


# ------------------------------------------------------------------------------------ desk foley
def _res_click(n, rng, modes, body_ms=1.5, noise=(1500, 6000)):
    t = _t(n)
    exc = butter(rng.standard_normal(n), "band", list(noise)) * np.exp(-t / (body_ms / 1000.0))
    y = exc * 0.6
    for f, tau, g in modes:
        y += g * np.sin(TAU * f * t + rng.uniform(0, TAU)) * np.exp(-t / tau)
    return y * np.minimum(t / 0.0003, 1)


def tick(vel, rng, tock=False):
    """mechanical clock escapement: tiny double-strike with a small wooden-case resonance"""
    n = int(0.09 * SR)
    k = 0.78 if tock else 1.0
    modes = [(2900 * k, 0.0045, 0.9), (4300 * k, 0.003, 0.5), (1250 * k, 0.007, 0.45), (620 * k, 0.012, 0.3)]
    y = _res_click(n, rng, modes, 0.8, (2000, 6500))
    d = int(0.011 * SR)                                   # pallet rebound
    y[d:] += 0.35 * _res_click(n, rng, modes, 0.6, (2500, 7000))[:n - d]
    return butter(y, "low", 9000) * vel * 0.5


def pen_click(vel, rng):
    """retractable pen: spring 'cli' then latch 'ck' 55 ms later"""
    n = int(0.16 * SR)
    a = _res_click(n, rng, [(3400, 0.004, 0.9), (5200, 0.002, 0.35), (1150, 0.008, 0.5)], 1.2, (1800, 6000))
    b = _res_click(n, rng, [(2700, 0.005, 0.9), (4100, 0.003, 0.3), (900, 0.010, 0.6)], 1.5, (1500, 5000))
    d = int(0.055 * SR)
    y = a.copy()
    y[d:] += 0.8 * b[:n - d]
    return butter(y, "low", 8500) * vel * 0.5


def key(vel, rng, space=False):
    """keyboard key: plastic down-stroke with a low 'thock', faint up-stroke"""
    n = int(0.16 * SR)
    lo = rng.uniform(170, 210) if space else rng.uniform(280, 420)
    hi = rng.uniform(1500, 1900) if space else rng.uniform(2100, 3200)
    y = _res_click(n, rng, [(hi, 0.003, 0.7), (lo, 0.016 if space else 0.011, 1.0), (lo * 2.3, 0.006, 0.4)],
                   2.2 if space else 1.6, (1200, 5000))
    d = int(rng.uniform(0.06, 0.075) * SR)
    y[d:] += 0.22 * _res_click(n, rng, [(hi * 1.2, 0.002, 0.6), (lo * 1.4, 0.006, 0.4)], 1.0, (2000, 6000))[:n - d]
    return butter(y, "low", 8000) * vel * 0.5
