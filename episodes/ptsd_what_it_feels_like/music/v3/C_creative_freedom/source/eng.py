"""PTSD V3-C engine: clock, tracks, instrument wrappers, mix bus and master.

Reuses (copied, unmodified) the Tetanus DSP core (dsp.py) and instrument models (instruments.py: kick, clap,
fiddle, Karplus-Strong), plus VCSL sample banks (samples.py, every pitched zone measured and retuned).
Deterministic: every random choice comes from seeded generators.
"""
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

from dsp import (SR, pan as dpan, make_ir, convolve_st, sidechain_env, compressor_gain, limiter_gain, filt,
                 butter, db, softclip, svf_tv, smooth_noise)
import instruments as ins
import samples as S

_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
       "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    """'Eb5' -> midi"""
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]


class Clock:
    def __init__(self, bpm, swing=0.5, beats_per_bar=4):
        self.bpm, self.swing = bpm, swing
        self.beat = 60.0 / bpm
        self.s16 = self.beat / 4
        self.bar = self.beat * beats_per_bar
        self.spb = 4 * beats_per_bar

    def t(self, bar, step=0.0):
        """time of 16th `step` inside `bar` (0-based); odd 16ths pushed late by the swing"""
        g = bar * self.spb + step
        pair = np.floor(g / 2)
        r = g - 2 * pair
        frac = r * self.swing if r <= 1 else self.swing + (r - 1) * (1 - self.swing)
        return float((pair + frac) * 2 * self.s16)


class Song:
    def __init__(self, dur, seed=7):
        self.dur = dur
        self.N = int(round(dur * SR))
        self.T = {}
        self.spec = {}
        self.kicks = []
        self.rng = np.random.default_rng(seed)
        self.events = []

    def track(self, name, pan=0.0, gain=0.0, send=None, duck=2.0, hp=None, lp=None, lvl=None):
        """send: (hall dB, room dB); duck: sidechain depth dB from the kick"""
        if name not in self.T:
            self.T[name] = np.zeros((self.N + SR, 2))
        self.spec[name] = dict(pan=pan, gain=gain, send=send or (None, None), duck=duck, hp=hp, lp=lp, lvl=lvl)

    def add(self, name, x, t, gain=1.0, pan=None):
        if x.ndim == 1:
            p = self.spec[name]["pan"] if pan is None else pan
            x = dpan(x, p)
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]
            i = 0
        m = min(len(x), len(self.T[name]) - i)
        if m > 0:
            self.T[name][i:i + m] += x[:m] * gain

    def ev(self, t, kind, label):
        self.events.append((round(t, 4), kind, label))


# ============================================================================ instruments
def kick(vel=1.0, tail_hz=49.0, length=0.46, rng=None):
    return ins.kick(vel, rng or np.random.default_rng(1), tail_hz=tail_hz, length=length)


def bass(midi, dur, vel=1.0, bright=1.0, sub=0.9):
    """deep round bass: fixed-phase sine sub + soft filtered saw (level-consistent note to note)"""
    nn = int((dur + 0.04) * SR)
    t = np.arange(nn) / SR
    f0 = 440 * 2 ** ((midi - 69) / 12)
    f = np.full(nn, f0) * (1 + 0.006 * np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph)
    saw = ins._polyblep_saw(f, 0.0)
    fc = 120 + (900 * bright) * np.exp(-t / 0.06) + 260 * bright
    tone = svf_tv(saw * 0.5, fc, 0.9, 0)
    a = np.minimum(t / 0.004, 1)
    nd = int(dur * SR)
    a[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.012)
    y = (sub * s + softclip(tone * 1.6, 1.4) * 0.5) * a
    return y * vel


def kalimba(midi, vel=0.8, ring=1.6, rel=0.25):
    return S.pitched_note("kalimba", midi, 0.0, vel, ring=ring, rel=rel)


def harp(midi, vel=0.8, ring=1.2, rel=0.2):
    return S.pitched_note("harp", midi, 0.0, vel, ring=ring, rel=rel)


def vibes_bowed(midi, dur, vel=0.8, rel=0.3, att=0.08):
    y = S.pitched_note("vibes_bowed", midi, dur, vel, rel=rel)
    t = np.arange(len(y)) / SR
    return y * np.minimum(t / att, 1)


def flute(midi, dur, vel=0.8, prev=None, slur=False, scoop=0.0, vib=None, fall=0.0, breath=0.12, rel=0.06,
          seed=0):
    """breathy low flute from VCSL recorders (measured zones): scoops, slurs, delayed vibrato, air noise"""
    r = np.random.default_rng(seed)
    zones = S.bank("flute_vib") if (vib or 0) > 25 else S.bank("flute_sus")
    z = S.pick(zones, midi)
    x = z["x"].astype(np.float64)
    L = dur + rel + 0.02
    nn = int(L * SR)
    t = np.arange(nn) / SR
    p = np.full(nn, midi - z["midi"])
    if slur and prev is not None:
        p += (prev - midi) * np.exp(-t / 0.012)
    if scoop:
        p -= scoop * np.exp(-t / 0.025)
    if vib is None:
        vib = 20 if dur > 0.34 else 0
    if vib and dur > 0.22 and vib <= 25:
        ramp = np.clip((t - min(0.16, dur * 0.4)) / 0.2, 0, 1)
        rate = 5.2 + 0.3 * np.sin(2 * np.pi * 0.7 * t + r.uniform(0, 6))
        p += (vib / 100) * ramp * np.sin(2 * np.pi * np.cumsum(rate) / SR + r.uniform(0, 6))
    if fall:
        p -= fall * np.clip((t - (dur - 0.12)) / 0.12, 0, 1) ** 2
    p += 0.04 * np.sin(2 * np.pi * 0.9 * t + r.uniform(0, 6))
    ratio = 2 ** (p / 12)
    if slur:
        start = int(0.16 * SR)
    else:
        # recorder samples swell in slowly (and slower still when transposed down): enter where the sample
        # reaches half its early level, then shape our own short tongued attack + air chiff
        e = np.convolve(np.abs(x[:int(0.5 * SR)]), np.ones(240) / 240, "same")
        start = max(0, int(np.argmax(e > 0.5 * e.max())) - int(0.008 * SR))
    y = S.resample_play(x[start:], ratio, nn)
    env = np.ones(nn)
    a = int((0.02 if slur else 0.012) * SR)
    env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if dur > 0.3:
        env *= 0.9 + 0.12 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    e0 = int(dur * SR)
    R = int(rel * SR)
    if e0 < nn:
        m = min(R, nn - e0)
        env[e0:e0 + m] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
        env[e0 + m:] = 0
    y = y * env
    if breath:
        nz = butter(r.standard_normal(nn), "band", [1400, 4200])
        ae = env * (1.0 + 1.6 * np.exp(-t / 0.05) * (not slur))
        y += nz * ae * breath * 0.25 * z["lev"] / 0.05
    return y * vel * (0.08 / z["lev"])


def flute_phrase(notes, clock, bar0, vel=0.8, seed=1, gate=0.92):
    """notes: (step, len, midi[, opts]) in 16ths relative to bar0. adjacent notes slur."""
    out = []
    for k, nt in enumerate(notes):
        st, ln, m = nt[:3]
        o = nt[3] if len(nt) > 3 else {}
        t0 = clock.t(bar0, st)
        t1 = clock.t(bar0, st + ln)
        nxt = k + 1 < len(notes) and abs(notes[k + 1][0] - (st + ln)) < 1e-6
        prv = k > 0 and abs(notes[k - 1][0] + notes[k - 1][1] - st) < 1e-6 and notes[k - 1][2] != m
        d = (t1 - t0) * (1.0 if nxt else o.get("gate", gate))
        y = flute(m, d, vel * o.get("v", 1.0), prev=notes[k - 1][2] if prv else None, slur=prv and not o.get("tongue"),
                  scoop=o.get("scoop", 0.0), vib=o.get("vib"), fall=o.get("fall", 0.0), breath=o.get("breath", 0.12),
                  rel=0.03 if nxt else 0.07, seed=seed * 131 + k)
        out.append((t0 - (0.012 if prv else 0.0), y))
    return out


def clap(vel, rng):
    return ins.clap(vel, rng)


def shaker_syn(vel, rng):
    return ins.shaker(vel, rng)


# ============================================================================ mix + master
def mix(song, hall_t60=1.9, room_t60=0.5, bass_duck=8.0, report=None):
    N = song.N
    hall = make_ir(hall_t60, predelay=0.02, bright=0.7, seed=31, width=1.0)
    room = make_ir(room_t60, predelay=0.006, bright=0.85, seed=32, er_density=20, er_time=0.03, width=0.8)
    kt = song.kicks
    dry = np.zeros((N, 2)); hin = np.zeros((N, 2)); rin = np.zeros((N, 2))
    cache = {}
    for k, x in song.T.items():
        sp = song.spec[k]
        y = x[:N]
        if sp["hp"]:
            y = butter(y, "high", sp["hp"])
        if sp["lp"]:
            y = butter(y, "low", sp["lp"])
        if sp["lvl"] is not None and np.max(np.abs(y)) > 1e-7:
            # level by target stem loudness (LUFS), so balance is set by intent, not by raw sample levels
            L = pyln.Meter(SR).integrated_loudness(y)
            y = y * db(sp["lvl"] - L)
        y = y * db(sp["gain"])
        if sp["duck"] and kt:
            key = (sp["duck"], 0.13 if sp["duck"] >= 5 else 0.18)
            if key not in cache:
                cache[key] = sidechain_env(kt, N, key[0], release=key[1])
            y = y * cache[key][:, None]
        dry += y
        if report is not None:
            report[k] = y
        h, r = sp["send"]
        if h is not None:
            hin += y * db(h)
        if r is not None:
            rin += y * db(r)
    wet = convolve_st(hin, hall) + convolve_st(rin, room)
    wet = butter(wet, "high", 200)
    if kt:
        wet *= sidechain_env(kt, N, 3.0, release=0.22)[:, None]
    m = dry + wet
    m = butter(m, "high", 27, order=2)
    m = filt(m, "peak", 270, 0.8, -3.0)
    m = filt(m, "highshelf", 7500, 0.7, -3.0)
    m = butter(m, "low", 15500, order=2)
    lo = butter(m, "low", 120, order=4)
    m = m + (lo.mean(axis=1, keepdims=True) - lo)
    return m


def master(m, target=-13.0, ceiling=-1.2, fade_out=0.25):
    meter = pyln.Meter(SR)
    N = len(m)
    m = m * db(-16.0 - meter.integrated_loudness(m))
    det = np.max(np.abs(m), axis=1)
    glue = compressor_gain(det, -10.0, 1.7, 0.02, 0.2, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = m * glue[:, None] * pre
        lim = limiter_gain(y, ceiling_db=ceiling - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
    gain = glue * pre * lim
    info = dict(glue_gr=round(-20 * np.log10(glue.min()), 2), lim_gr=round(-20 * np.log10(lim.min()), 2),
                lim_gr_p99=round(-20 * np.log10(np.percentile(lim, 1)), 2))
    fi = np.minimum(np.arange(N) / (0.003 * SR), 1)
    x = np.clip((np.arange(N) / SR - (N / SR - fade_out)) / fade_out, 0, 1)
    fo = np.cos(x * np.pi / 2)
    out = m * (gain * fi * fo)[:, None]
    # final exact loudness trim (fades change it slightly), then TPDF dither at 24 bit
    out *= db(target - meter.integrated_loudness(out))
    lsb = 1.0 / (2 ** 23)
    r = np.random.default_rng(2026)
    out = out + (r.random(out.shape) - r.random(out.shape)) * lsb
    return out, info


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def write(path, out):
    sf.write(path, out, SR, subtype="PCM_24")


def afro_kick(vel=1.0, tail_hz=65.41, length=0.5, soft=1.0):
    """Revision 2: soft, round afro-house kick tuned to C2 (65.4 Hz). Gentle pitch drop, 3 ms rounded onset,
    no noise click, a little felt 'knock' on the 2nd harmonic, long sub bloom."""
    nn = int(length * SR)
    t = np.arange(nn) / SR
    f = tail_hz + 85 * np.exp(-t / 0.032) + 25 * np.exp(-t / 0.006)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.26) * np.sin(np.pi / 2 * np.minimum(t / (0.003 * soft), 1))
    body *= np.where(t > length - 0.08, np.cos(np.clip((t - (length - 0.08)) / 0.08, 0, 1) * np.pi / 2), 1)
    knock = np.sin(2 * ph) * np.exp(-t / 0.018) * 0.12
    thump = butter(np.random.default_rng(5).standard_normal(nn), "band", [300, 1400]) * np.exp(-t / 0.004) * 0.04
    return softclip(body * 1.25 + knock + thump, 1.15) * vel
