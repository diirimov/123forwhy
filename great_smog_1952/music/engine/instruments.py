"""Sampled and synthesized instruments.

Sampled instruments come from the open-source tonejs-instruments / Tonejs audio
libraries (see fetch_samples.sh). Each note is resampled from the nearest
recorded pitch with cubic interpolation, with velocity-dependent brightness,
per-note round-robin variation (start offset, micro-detune) and optional pitch
envelopes for scoops, falls and vibrato.
"""
import os
import re
import functools
import numba
import numpy as np
import soundfile as sf
from scipy import signal

from .dsp import SR, secs, db2a, eq, filt, svf, saw, square, cubic_read, sat, adsr, fade, lp1

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.join(HERE, "..", "samples")
NOTE_IDX = {"C": 0, "Cs": 1, "Db": 1, "D": 2, "Ds": 3, "Eb": 3, "E": 4, "F": 5, "Fs": 6, "Gb": 6,
            "G": 7, "Gs": 8, "Ab": 8, "A": 9, "As": 10, "Bb": 10, "B": 11}


def m(name):
    """'C#4' / 'Cs4' / 'Bb2' -> midi"""
    name = name.replace("#", "s")
    mm = re.match(r"([A-G][sb]?)(-?\d)", name)
    return NOTE_IDX[mm.group(1)] + 12 * (int(mm.group(2)) + 1)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


@functools.lru_cache(maxsize=None)
def _load(path):
    x, sr = sf.read(path, always_2d=True)
    x = x.mean(axis=1)
    if sr != SR:
        g = np.gcd(SR, sr)
        x = signal.resample_poly(x, SR // g, sr // g)
    return x


def measure_f0(x, ref):
    """harmonic-product-spectrum pitch estimate near the expected frequency (Hz)"""
    seg = x[int(0.15 * SR): int(0.15 * SR) + 8192]
    if len(seg) < 8192:
        seg = np.pad(x[:8192], (0, max(0, 8192 - len(x))))
    seg = seg * np.hanning(len(seg))
    N = 1 << 17
    sp = np.abs(np.fft.rfft(seg, N))
    hps = sp.copy()
    for h in (2, 3):
        d = sp[::h]
        hps[: len(d)] *= d
    fr = np.fft.rfftfreq(N, 1 / SR)
    sel = (fr > ref * 0.7) & (fr < ref * 1.4)
    k = int(np.argmax(np.where(sel, hps, 0)))
    a, b, c = np.log(hps[k - 1:k + 2] + 1e-30)
    p = 0.5 * (a - c) / (a - 2 * b + c)
    return (k + p) * SR / N


class Sampler:
    def __init__(self, folder, skip_ms=0.0, gate_db=-40.0, gain_db=0.0, base_tone=None,
                 tongue=0.0, max_shift=6, lib="tonejs-instruments/samples", tune=True):
        d = os.path.join(SAMPLES, lib, folder)
        self.zones = []
        for f in sorted(os.listdir(d)):
            if not f.endswith(".wav") or " " in f:
                continue
            x = _load(os.path.join(d, f))
            # trim leading silence relative to the sample peak
            pk = np.max(np.abs(x))
            on = int(np.argmax(np.abs(x) > pk * db2a(gate_db)))
            on = max(0, on - secs(0.001))
            x = x[on:] / pk * 0.7
            if base_tone:
                x = eq(x, base_tone)
            midi = m(f[:-4])
            cents = 1200 * np.log2(measure_f0(x, hz(midi)) / hz(midi))
            if abs(cents) > 60:  # mislabelled sample (e.g. french-horn A1 is really ~D2): skip it
                continue
            self.zones.append((midi, x, -cents if tune else 0.0))
        self.zones.sort(key=lambda z: z[0])
        self.skip = skip_ms / 1000
        self.gain = db2a(gain_db)
        self.tongue = tongue
        self.max_shift = max_shift
        self.rng = np.random.default_rng(abs(hash(folder)) % 2 ** 32)

    def zone(self, midi):
        best = min(self.zones, key=lambda z: (abs(z[0] - midi), z[0] < midi))  # prefer pitching down
        return best

    def note(self, midi, dur, vel=0.8, release=0.08, attack=0.003, bend=None, vib=None,
             bright=None, decay=None, skip=None, detune_c=None, start_var=0.004, tail_max=None, punch=0.0):
        """Render one note (mono).

        bend:  callable t->semitones (array) for scoops/falls
        vib:   (rate_hz, depth_semitones, delay_s)
        decay: optional exponential decay time constant (s) applied during hold (plucks)
        """
        root, src, corr = self.zone(midi)
        if detune_c is None:
            detune_c = self.rng.normal(0, 3.0)
        skip = self.skip if skip is None else skip
        s0 = secs(max(0.0, skip + self.rng.uniform(-start_var, start_var) * (skip > 0)))
        total = dur + release
        if tail_max is not None:
            total = min(total, tail_max)
        n = secs(total)
        t = np.arange(n) / SR
        semis = (midi - root) + (detune_c + corr) / 100.0
        st = np.full(n, semis)
        if bend is not None:
            st = st + bend(t)
        if vib is not None:
            rate, depth, dly = vib
            ramp = np.clip((t - dly) / 0.25, 0, 1)
            st = st + depth * ramp * np.sin(2 * np.pi * rate * t)
        rate_arr = 2 ** (st / 12)
        pos = s0 + np.concatenate([[0.0], np.cumsum(rate_arr)[:-1]])
        valid = pos < len(src) - 3
        y = cubic_read(src, pos) * valid
        # amplitude envelope
        env = np.ones(n)
        if self.skip > 0:  # started past the natural attack: avoid a mid-waveform click
            attack = max(attack, 0.006)
        a = max(secs(attack), 1)
        env[:a] = np.linspace(0, 1, a) ** 1.5
        if decay is not None:
            env *= np.exp(-t / decay)
        if punch:
            env *= 1 + punch * np.exp(-t / 0.035)
        rel_start = secs(dur)
        if rel_start < n:
            tr = t[rel_start:] - dur
            env[rel_start:] *= np.exp(-tr / max(release / 6.9, 1e-4))
        y = y * env
        # tongue / pluck transient: a tiny burst of band-limited noise at the start
        if self.tongue > 0:
            k = min(n, secs(0.02))
            nz = self.rng.standard_normal(k) * np.exp(-np.arange(k) / secs(0.004))
            nz = filt(nz, "bp", min(hz(midi) * 4, 6000), 0.8)
            nz /= np.max(np.abs(nz)) + 1e-9
            y[:k] += nz * self.tongue * 0.7 * vel
        # velocity: level and brightness
        if bright is None:
            bright = 1500 * 10 ** (1.05 * vel)  # ~1.7 kHz at pp, ~17 kHz at ff
        y = filt(y, "lp", bright, 0.6)
        return fade(y * self.gain * (vel ** 1.4), 0.0005, 0.004)


# ======================================================================= synths
def kick(f_start=170.0, f_end=50.0, pitch_tau=0.035, decay=0.32, click=0.5, drive=1.6, length=0.55):
    n = secs(length)
    t = np.arange(n) / SR
    f = f_end + (f_start - f_end) * np.exp(-t / pitch_tau)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / decay)
    body *= np.clip(1.4 - t / length, 0, 1)
    body = sat(body, drive)
    # click: short mid/high transient so the kick reads on phone speakers
    nz = np.random.default_rng(1).standard_normal(n)
    cl = filt(nz, "bp", 3500, 0.9) * np.exp(-t / 0.0025) * click
    thump = np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.004) * 0.25 * click
    y = body + cl + thump
    return fade(y / np.max(np.abs(y)), 0.0003, 0.02)


def clap(seed=0, tone=1300.0, decay=0.16, spread=0.009, n_hits=4):
    rng = np.random.default_rng(seed)
    n = secs(0.5)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    env = np.zeros(n)
    for k in range(n_hits):
        t0 = k * spread * rng.uniform(0.8, 1.2)
        tail = decay if k == n_hits - 1 else 0.006
        env += np.where(t >= t0, np.exp(-(t - t0) / tail), 0) * (0.8 if k < n_hits - 1 else 1.0)
    y = filt(nz, "bp", tone, 0.7) * env
    y = filt(y, "hp", 500, 0.7)
    y += filt(nz, "bp", tone * 2.2, 1.2) * env * 0.35
    return fade(y / np.max(np.abs(y)), 0.0002, 0.02)


def hat(open_=False, seed=0, tone=9000.0, decay=None):
    rng = np.random.default_rng(seed)
    dur = 0.45 if open_ else 0.08
    decay = decay or (0.12 if open_ else 0.018)
    n = secs(dur)
    t = np.arange(n) / SR
    # six detuned square partials (classic metallic hat) blended with noise, softened
    fs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0]
    met = sum(np.sign(np.sin(2 * np.pi * f * 1.7 * t + rng.uniform(0, 6))) for f in fs)
    nz = rng.standard_normal(n)
    y = 0.35 * met / 6 + nz
    y = filt(y, "hp", tone * 0.75, 0.8, 0, 2)
    y = filt(y, "lp", 15000, 0.7)
    y = filt(y, "peak", tone, 1.0, 3.0)
    y *= np.exp(-t / decay)
    return fade(y / np.max(np.abs(y)), 0.0003, 0.01)


def shaker(seed=0, decay=0.03):
    rng = np.random.default_rng(seed)
    n = secs(0.09)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t / decay)
    y = filt(rng.standard_normal(n), "bp", 6500, 0.9) * env
    return fade(y / np.max(np.abs(y)), 0.0005, 0.01)


def snare_body(f=190.0, decay=0.12, noise_decay=0.14, tone_mix=0.5, seed=0):
    rng = np.random.default_rng(seed)
    n = secs(0.4)
    t = np.arange(n) / SR
    fr = f * (1 + 0.6 * np.exp(-t / 0.01))
    body = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / decay)
    nz = filt(rng.standard_normal(n), "bp", 4000, 0.5) * np.exp(-t / noise_decay)
    y = tone_mix * body + nz
    return fade(y / np.max(np.abs(y)), 0.0002, 0.02)


def rim(f=1700.0, seed=0):
    n = secs(0.06)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.008) + 0.6 * np.sin(2 * np.pi * f * 2.73 * t) * np.exp(-t / 0.004)
    nz = np.random.default_rng(seed).standard_normal(n) * np.exp(-t / 0.002) * 0.5
    y = filt(y + filt(nz, "bp", 5000, 1), "hp", 400)
    return fade(y / np.max(np.abs(y)), 0.0001, 0.005)


def woodblock(f=1200.0, decay=0.025, seed=0):
    """clock 'tick' / 'tock': damped modal wood resonance with a soft click"""
    n = secs(0.12)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
         + 0.35 * np.sin(2 * np.pi * f * 2.57 * t) * np.exp(-t / (decay * 0.45))
         + 0.12 * np.sin(2 * np.pi * f * 4.1 * t) * np.exp(-t / (decay * 0.25)))
    nz = np.random.default_rng(seed).standard_normal(n) * np.exp(-t / 0.0012)
    y += filt(nz, "hp", 3000) * 0.4
    return fade(y / np.max(np.abs(y)), 0.0001, 0.005)


def bell(f0, dur=3.5, strike=1.0, seed=0, bright=1.0, tierce=0.45):
    """church bell by additive synthesis of the classic partial series
    (hum, prime, tierce, quint, nominal, upper partials) with beating doublets."""
    rng = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    partials = [  # ratio, amp, decay(s)
        (0.5, 0.55, dur * 0.9), (1.0, 0.8, dur * 0.55), (1.183, tierce, dur * 0.35),
        (1.506, 0.22, dur * 0.25), (2.0, 0.6, dur * 0.3), (2.514, 0.22 * bright, dur * 0.16),
        (2.662, 0.18 * bright, dur * 0.14), (3.011, 0.16 * bright, dur * 0.1), (4.166, 0.10 * bright, dur * 0.06),
        (5.433, 0.06 * bright, dur * 0.04),
    ]
    y = np.zeros(n)
    for r, a, d in partials:
        f = f0 * r
        if f > 16000:
            continue
        for det in (-0.6, 0.6):  # doublet -> slow beating like a real cast bell
            y += a * 0.5 * np.sin(2 * np.pi * (f + det * r) * t + rng.uniform(0, 6)) * np.exp(-t / d)
    nz = filt(rng.standard_normal(n), "bp", f0 * 3, 0.7) * np.exp(-t / 0.006) * 0.6 * strike
    y = y + nz
    return fade(y / np.max(np.abs(y)), 0.0005, 0.2)


def music_box(f0, dur=1.8, seed=0):
    """comb-tine model: cantilever modes 1 : 6.27 : 17.55, plus pluck click and
    a soft 2nd harmonic from the resonating box."""
    rng = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    det = rng.normal(0, 0.0012)
    f = f0 * (1 + det)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
         + 0.22 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.35)
         + 0.18 * np.sin(2 * np.pi * f * 6.27 * t) * np.exp(-t / 0.08)
         + 0.05 * np.sin(2 * np.pi * f * 17.55 * t) * np.exp(-t / 0.02))
    y *= 1 - np.exp(-t / 0.0007)
    click = filt(rng.standard_normal(n), "bp", 7000, 1.5) * np.exp(-t / 0.0015) * 0.12
    y = y + click
    return fade(y / np.max(np.abs(y)), 0.0002, 0.05)


def sub(freq, dur, release=0.05, attack=0.004, drive=1.2, harm=0.18):
    """clean sine sub with a touch of 2nd/3rd harmonic so it is audible on small speakers"""
    n = secs(dur + release)
    f = np.broadcast_to(np.asarray(freq, dtype=np.float64), (n,)) if np.ndim(freq) else np.full(n, float(freq))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + harm * np.sin(2 * ph) + harm * 0.5 * np.sin(3 * ph)
    y = sat(y, drive)
    env = adsr(n, attack, 0.2, 1.0, release, hold=dur)
    return fade(y * env, 0.002, 0.004)


def synth_bass(freq, dur, vel=1.0, cutoff=(2600.0, 260.0), ftau=0.07, res=0.35, drive=2.2,
               release=0.03, sub_mix=0.8, square_mix=0.45, glide=None):
    """aggressive bouncy bass: saw+square through an enveloped SVF, saturated, with sine sub"""
    n = secs(dur + release)
    t = np.arange(n) / SR
    f = np.full(n, float(freq))
    if glide is not None:  # (from_freq, time)
        f0, gt = glide
        f = freq * (f0 / freq) ** np.exp(-t / gt * 3) if gt > 0 else f
    osc = saw(f * 1.003) * 0.6 + saw(f * 0.997) * 0.4 + square_mix * square(f * 0.5 * 2)
    c0, c1 = cutoff
    fc = c1 + (c0 - c1) * vel * np.exp(-t / ftau)
    y = svf(osc, fc, res, "lp")
    y = sat(y * 1.2, drive)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = y + sub_mix * np.sin(ph)
    env = adsr(n, 0.002, 0.25, 0.85, release, hold=dur)
    return fade(y * env * vel, 0.002, 0.004)


def reese(freq, dur, release=0.08, cutoff=380.0, glide=None):
    n = secs(dur + release)
    t = np.arange(n) / SR
    f = np.full(n, float(freq))
    if glide is not None:
        f0, gt = glide
        f = freq * (f0 / freq) ** np.exp(-t / max(gt, 1e-3) * 3)
    y = saw(f * 1.006) + saw(f * 0.994) + 0.5 * saw(f * 0.5 * 1.001 * 2)
    y = svf(y, np.full(n, cutoff) * (1 + 1.5 * np.exp(-t / 0.05)), 0.15, "lp")
    y = sat(y, 1.5)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = 0.5 * y + 0.9 * np.sin(ph)
    env = adsr(n, 0.004, 0.3, 0.9, release, hold=dur)
    return fade(y * env, 0.002, 0.004)


def steam(dur=0.25, seed=0, tone=4500.0):
    """short pressurised-valve hiss used rhythmically as an open-hat layer"""
    rng = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t / 0.012)) * np.exp(-t / (dur * 0.35))
    sweep = tone * (1 + 0.25 * np.exp(-t / 0.05))
    y = svf(rng.standard_normal(n), sweep, 0.25, "bp")
    y = filt(y, "hp", 2500, 0.7)
    return fade(y * env / np.max(np.abs(y * env) + 1e-9), 0.001, 0.02)


def breath(kind="out", dur=0.35, seed=0):
    """soft human breath through a gas mask: noise shaped by two vowel formants
    (deliberately unvoiced and quiet - texture, not a vocal)."""
    rng = np.random.default_rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    if kind == "out":
        env = (1 - np.exp(-t / 0.02)) * np.exp(-t / (dur * 0.4))
        y = filt(nz, "bp", 1100, 2.0) + 0.7 * filt(nz, "bp", 2400, 3.0) + 0.3 * filt(nz, "bp", 600, 2.5)
    else:  # inhale: rising, slightly brighter, quick cut
        env = np.clip(t / dur, 0, 1) ** 1.8 * (t < dur * 0.92)
        y = filt(nz, "bp", 1700, 2.5) + 0.8 * filt(nz, "bp", 3000, 3.0)
    y = filt(y, "hp", 450, 0.7)
    y = y * env
    return fade(y / np.max(np.abs(y) + 1e-9), 0.003, 0.02)


def pipe(f=310.0, decay=0.09, seed=0, knock=0.8):
    """struck iron pipe: a few inharmonic modes, short and round (no scraping)"""
    rng = np.random.default_rng(seed)
    n = secs(0.35)
    t = np.arange(n) / SR
    modes = [(1.0, 1.0, 1.0), (2.76, 0.45, 0.6), (5.40, 0.22, 0.35), (8.93, 0.08, 0.2)]
    y = sum(a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6)) * np.exp(-t / (decay * d)) for r, a, d in modes)
    nz = filt(rng.standard_normal(n), "bp", 1800, 1.0) * np.exp(-t / 0.003) * knock
    y = filt(y + nz, "lp", 7000)
    return fade(y / np.max(np.abs(y)), 0.0002, 0.01)


def thump(f=70.0, decay=0.09, seed=0):
    """industrial press / piston thud: low sine drop plus dull noise"""
    rng = np.random.default_rng(seed)
    n = secs(0.3)
    t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t / 0.015))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / decay)
    y += filt(rng.standard_normal(n), "lp", 900) * np.exp(-t / 0.02) * 0.6
    return fade(sat(y / np.max(np.abs(y)), 1.5), 0.0002, 0.02)


def vinyl(n, seed=0, crackle=1.0, hiss_db=-58.0):
    """78rpm-style surface: sparse soft crackles + band-limited hiss + slow rumble"""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    hiss = filt(rng.standard_normal((n, 2)), "bp", 3500, 0.4) * db2a(hiss_db) * 3
    out += hiss
    k = int(n / SR * 14 * crackle)
    for _ in range(k):
        i = rng.integers(0, n - 400)
        L = rng.integers(20, 300)
        amp = rng.uniform(0.002, 0.012) * (1.8 if rng.random() < 0.1 else 1.0)
        burst = rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 5)) * amp
        ch = rng.integers(0, 2)
        out[i:i + L, ch] += burst
        out[i:i + L, 1 - ch] += burst * rng.uniform(0.3, 0.9)
    out = eq(out, [("hp", 700, 0.7, 0), ("lp", 9000, 0.7, 0)])
    return out


def ks_pluck(f, dur, bright=0.5, seed=0, decay=0.996):
    """Karplus-Strong plucked string (used as attack layer for pizzicato / upright)"""
    rng = np.random.default_rng(seed)
    n = secs(dur)
    N = max(int(SR / f), 2)
    buf = rng.uniform(-1, 1, N)
    buf = lp1(buf, 800 + 10000 * bright)
    out = np.zeros(n)
    out[:N] = buf
    return _ks_jit(out, N, decay)


@numba.njit(cache=True)
def _ks_jit(out, N, decay):
    for i in range(N, out.shape[0]):
        out[i] = decay * 0.5 * (out[i - N] + out[i - N - 1 if i - N - 1 >= 0 else 0])
    return out


def drum(kit, name, hp=None, lp=None, trim_db=-45.0):
    """load a one-shot from the Tonejs drum-samples library (mono, 48 kHz, peak 1.0)"""
    x = _load(os.path.join(SAMPLES, "audio", "drum-samples", kit, name + ".mp3"))
    pk = np.max(np.abs(x))
    on = max(0, int(np.argmax(np.abs(x) > pk * db2a(trim_db))) - secs(0.0005))
    x = x[on:] / pk
    if hp:
        x = filt(x, "hp", hp, 0.707)
    if lp:
        x = filt(x, "lp", lp, 0.707)
    return fade(x / np.max(np.abs(x)), 0.0002, 0.01)
