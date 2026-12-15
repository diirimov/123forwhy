"""Core DSP utilities for THE 10 PLAGUES OF EGYPT soundtracks.

Derived from the TETANUS engine's dsp.py (the house DSP: RBJ biquads, time-varying SVF, envelope follower,
compressor, kick sidechain, 4x-oversampled look-ahead limiter, synthetic frequency-dependent reverbs, wooden
body IRs). Changes for this episode: the tempo is not a module constant any more (three tracks, three tempi):
`Grid` holds BPM and swing; plus a fractional-delay waveguide string (`string_wg`) for oud and qanun.

Everything is rendered offline at 48 kHz, float64, stereo arrays shaped (n, 2).
"""
import numpy as np
from numba import njit
from scipy import signal

SR = 48000


class Grid:
    """Musical time. bar and step are 0-based; step is a 16th inside the bar (may be fractional).
    swing: delay of every odd 16th as a fraction of a 16th (0 = straight, 0.12 = light shuffle)."""

    def __init__(self, bpm, swing=0.0, bars=36):
        self.bpm = float(bpm)
        self.beat = 60.0 / self.bpm
        self.six = self.beat / 4.0
        self.bar = self.beat * 4.0
        self.swing = float(swing)
        self.bars = bars

    def t(self, bar, step=0.0):
        s = float(step)
        i = int(np.floor(s))
        frac = s - i
        sw = self.swing * self.six if (i % 2 == 1) else 0.0
        # interpolate the swing offset for fractional steps so ornaments stay monotonic
        if frac > 0:
            sw_next = self.swing * self.six if ((i + 1) % 2 == 1) else 0.0
            sw = sw + (sw_next - sw) * frac
        return bar * self.bar + s * self.six + sw

    def steps(self, n16):
        return n16 * self.six


def mtof(m):
    return 440.0 * 2.0 ** ((np.asarray(m, dtype=float) - 69.0) / 12.0)


def midi_hz(m):
    return mtof(m)


def midi_hz(m):
    return 440.0 * 2.0 ** ((np.asarray(m, dtype=float) - 69.0) / 12.0)


def db(x):
    return 10.0 ** (x / 20.0)


# --------------------------------------------------------------------------
# filters
# --------------------------------------------------------------------------
def biquad(kind, f0, q=0.707, gain_db=0.0, sr=SR):
    """RBJ cookbook biquad -> (b, a)."""
    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * min(f0, sr * 0.49) / sr
    cw, sw = np.cos(w0), np.sin(w0)
    alpha = sw / (2 * q)
    if kind == "lp":
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]
        a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "hp":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
        a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "bp":
        b = [alpha, 0, -alpha]
        a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "peak":
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]
        a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    elif kind == "lowshelf":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) - (A - 1) * cw + sa), 2 * A * ((A - 1) - (A + 1) * cw),
             A * ((A + 1) - (A - 1) * cw - sa)]
        a = [(A + 1) + (A - 1) * cw + sa, -2 * ((A - 1) + (A + 1) * cw),
             (A + 1) + (A - 1) * cw - sa]
    elif kind == "highshelf":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) + (A - 1) * cw + sa), -2 * A * ((A - 1) + (A + 1) * cw),
             A * ((A + 1) + (A - 1) * cw - sa)]
        a = [(A + 1) - (A - 1) * cw + sa, 2 * ((A - 1) - (A + 1) * cw),
             (A + 1) - (A - 1) * cw - sa]
    else:
        raise ValueError(kind)
    b = np.array(b) / a[0]
    a = np.array(a) / a[0]
    return b, a


def filt(x, kind, f0, q=0.707, gain_db=0.0):
    b, a = biquad(kind, f0, q, gain_db)
    return signal.lfilter(b, a, x, axis=0)


def butter(x, kind, f, order=2):
    sos = signal.butter(order, f, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return signal.lfilter([1 - a], [1, -a], x, axis=0)


# --------------------------------------------------------------------------
# time-varying state-variable filter (for filter envelopes / sweeps)
# --------------------------------------------------------------------------
@njit(cache=True)
def svf_tv(x, fc, q, mode):
    """Chamberlin/Simper SVF with per-sample cutoff. mode 0=lp 1=bp 2=hp."""
    n = x.shape[0]
    y = np.zeros(n)
    ic1 = 0.0
    ic2 = 0.0
    k = 1.0 / q
    for i in range(n):
        f = fc[i]
        if f > 20000.0:
            f = 20000.0
        g = np.tan(np.pi * f / 48000.0)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        if mode == 0:
            y[i] = v2
        elif mode == 1:
            y[i] = v1
        else:
            y[i] = x[i] - k * v1 - v2
    return y


# --------------------------------------------------------------------------
# envelopes, noise, panning
# --------------------------------------------------------------------------
def adsr(n, a, d, s, r, sustain_len=None):
    """Sample-domain ADSR. a,d,r in seconds; total length n samples."""
    env = np.zeros(n)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = max(na, 1)
    if sustain_len is None:
        sustain_len = n - na - nd - nr
    ns = max(int(sustain_len), 0)
    i = 0
    seg = np.linspace(0, 1, na, endpoint=False) ** 1.0
    env[i:i + na] = seg[: max(0, min(na, n - i))]
    i += na
    if i < n:
        m = min(nd, n - i)
        env[i:i + m] = 1 + (s - 1) * (1 - np.exp(-5 * np.arange(m) / max(nd, 1)))
        i += m
    if i < n:
        m = min(ns, n - i)
        env[i:i + m] = env[i - 1] if i > 0 else s
        i += m
    if i < n:
        m = min(nr, n - i)
        start = env[i - 1] if i > 0 else s
        env[i:i + m] = start * np.exp(-6.9 * np.arange(m) / max(nr, 1))
        i += m
    return env


def smooth_noise(n, rate_hz, rng):
    """Band-limited random wobble in [-1, 1]-ish, for humanised modulation."""
    step = max(int(SR / rate_hz), 1)
    pts = rng.standard_normal(n // step + 3)
    xp = np.arange(len(pts)) * step
    y = np.interp(np.arange(n), xp, pts)
    return onepole_lp(y, rate_hz)


def pan(mono, p, width=0.0, rng=None):
    """Equal-power pan, p in [-1, 1]. Optional micro-delay width."""
    th = (p + 1) * np.pi / 4
    L = mono * np.cos(th)
    R = mono * np.sin(th)
    out = np.stack([L, R], axis=1)
    if width > 0:
        d = int(width * 0.001 * SR)
        if d > 0:
            out[:, 1] = np.concatenate([np.zeros(d), out[:-d, 1]]) * 0.5 + out[:, 1] * 0.5
    return out


def place(bus, x, t_sec, gain=1.0):
    """Add stereo (or mono->centre) clip x into bus at time t."""
    if x.ndim == 1:
        x = np.stack([x, x], axis=1) * 0.7071
    i0 = int(round(t_sec * SR))
    if i0 < 0:
        x = x[-i0:]
        i0 = 0
    i1 = min(i0 + len(x), len(bus))
    if i1 > i0:
        bus[i0:i1] += x[: i1 - i0] * gain


# --------------------------------------------------------------------------
# saturation / dynamics
# --------------------------------------------------------------------------
def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def env_follow(x, attack, release):
    """Peak envelope follower (mono input)."""
    return _env_follow(np.abs(x), np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR)))


@njit(cache=True)
def _env_follow(x, ga, gr):
    y = np.zeros_like(x)
    e = 0.0
    for i in range(x.shape[0]):
        v = x[i]
        if v > e:
            e = ga * e + (1 - ga) * v
        else:
            e = gr * e + (1 - gr) * v
        y[i] = e
    return y


def compressor_gain(det, thresh_db, ratio, attack, release, knee=6.0):
    """Gain curve (linear) from a mono detector signal."""
    e = env_follow(det, attack, release) + 1e-9
    lvl = 20 * np.log10(e)
    over = lvl - thresh_db
    gr = np.where(over <= -knee / 2, 0.0,
                  np.where(over >= knee / 2, over * (1 - 1 / ratio),
                           (1 - 1 / ratio) * (over + knee / 2) ** 2 / (2 * knee)))
    return 10 ** (-gr / 20)


def sidechain_env(trigger_times, n, depth_db, release=0.16, hold=0.01, attack=0.002):
    """Ducking gain curve from a list of trigger times (kick hits)."""
    g = np.zeros(n)
    tt = np.arange(int((hold + release * 4) * SR)) / SR
    shape = np.where(tt < attack, tt / attack,
                     np.where(tt < attack + hold, 1.0,
                              np.exp(-(tt - attack - hold) / (release / 3.0))))
    for t in trigger_times:
        i0 = int(t * SR) - int(attack * SR)
        i1 = min(i0 + len(shape), n)
        if i0 < 0:
            continue
        g[i0:i1] = np.maximum(g[i0:i1], shape[: i1 - i0])
    return 10 ** (-depth_db * g / 20)


def limiter_gain(x_st, ceiling_db=-1.0, lookahead=0.004, release=0.08, os=4):
    """Look-ahead brickwall limiter gain (linear, per-sample) for a stereo mix.
    Peak detection on a 4x oversampled signal to approximate true peak."""
    ceil = db(ceiling_db)
    up = signal.resample_poly(x_st, os, 1, axis=0)
    pk = np.max(np.abs(up), axis=1).reshape(-1, os).max(axis=1)[: len(x_st)]
    if len(pk) < len(x_st):
        pk = np.pad(pk, (0, len(x_st) - len(pk)))
    need = np.minimum(1.0, ceil / (pk + 1e-12))
    la = int(lookahead * SR)
    # running minimum over the look-ahead window (future samples)
    from scipy.ndimage import minimum_filter1d
    need = minimum_filter1d(need, size=2 * la + 1, origin=0)
    need = np.concatenate([need[la:], np.ones(la)])
    # smooth: instant attack (already looked ahead), exponential release
    g = _lim_smooth(need, np.exp(-1 / (release * SR)), np.exp(-1 / (0.0008 * SR)))
    g = np.minimum(g, np.concatenate([need[:]]))
    return g


@njit(cache=True)
def _lim_smooth(need, gr, ga):
    y = np.zeros_like(need)
    g = 1.0
    for i in range(need.shape[0]):
        t = need[i]
        if t < g:
            g = ga * g + (1 - ga) * t
        else:
            g = gr * g + (1 - gr) * t
        y[i] = g
    return y


# --------------------------------------------------------------------------
# convolution reverb with synthetic, frequency-dependent impulse responses
# --------------------------------------------------------------------------
def make_ir(t60_mid=1.6, length=None, predelay=0.012, bright=1.0, seed=1,
            er_density=14, er_time=0.07, width=1.0):
    rng = np.random.default_rng(seed)
    if length is None:
        length = t60_mid * 1.3
    n = int(length * SR)
    t = np.arange(n) / SR
    bands = [(60, 250, 1.15), (250, 700, 1.05), (700, 2000, 1.0), (2000, 5000, 0.75 * bright),
             (5000, 12000, 0.45 * bright)]
    ir = np.zeros((n, 2))
    for lo, hi, k in bands:
        for ch in range(2):
            nz = rng.standard_normal(n)
            sos = signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos")
            nz = signal.sosfilt(sos, nz)
            ir[:, ch] += nz * np.exp(-6.9 * t / (t60_mid * k))
    # soft onset of the diffuse tail
    ir *= np.clip(t / er_time, 0, 1)[:, None] ** 1.5
    # early reflections
    for _ in range(er_density):
        tt = rng.uniform(0.004, er_time)
        g = rng.uniform(0.25, 0.8) * np.exp(-tt / 0.06)
        for ch in range(2):
            i = int((tt + rng.uniform(0, 0.003)) * SR)
            ir[i, ch] += g * (1 if rng.random() > 0.5 else -1)
    # stereo width
    mid = (ir[:, 0] + ir[:, 1]) / 2
    side = (ir[:, 0] - ir[:, 1]) / 2 * width
    ir = np.stack([mid + side, mid - side], axis=1)
    pd = int(predelay * SR)
    ir = np.concatenate([np.zeros((pd, 2)), ir])
    ir /= np.sqrt(np.sum(ir ** 2) / 2)
    return ir


def convolve_st(x, ir):
    """x mono or stereo, ir stereo -> stereo, same length as x."""
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    out = np.zeros_like(x)
    m = x.mean(axis=1)
    for ch in range(2):
        out[:, ch] = signal.oaconvolve(x[:, ch] * 0.5 + m * 0.5, ir[:, ch])[: len(x)]
    return out


def body_ir(seed, modes, n_rand=50, fmin=180, fmax=7000, decay=(0.004, 0.03),
            emph=None, length=0.12):
    """Wooden body impulse response: explicit modes + dense random modes."""
    rng = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    ir = np.zeros(n)
    ir[0] = 1.0  # direct string sound
    for f, tau, g in modes:
        ir += g * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / tau)
    fr = np.exp(rng.uniform(np.log(fmin), np.log(fmax), n_rand))
    for f in fr:
        tau = rng.uniform(*decay) * (800 / f) ** 0.3
        g = rng.uniform(0.1, 0.5) * (emph(f) if emph else 1.0)
        ir += g * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / tau) * \
            (1 if rng.random() > 0.5 else -1)
    ir /= np.sqrt(np.sum(ir ** 2))
    return ir


# --------------------------------------------------------------------------
# helpers added for this episode
# --------------------------------------------------------------------------
def lp(x, f, q=0.707):
    return filt(x, "lp", f, q)


def hp(x, f, q=0.707):
    return filt(x, "hp", f, q)


def bp(x, f, q=1.0):
    return filt(x, "bp", f, q)


def peq(x, f, g, q=1.0):
    return filt(x, "peak", f, q, g)


def add_at(bus, x, i0):
    """Add mono/stereo x into bus (same ndim) at sample i0, clipped to the bus."""
    if i0 < 0:
        x = x[-i0:]
        i0 = 0
    i1 = min(i0 + len(x), len(bus))
    if i1 > i0:
        bus[i0:i1] += x[: i1 - i0]


@njit(cache=True)
def _string_wg(n, period, exc, damp, g0, s, out):
    """Digital waveguide string with a per-sample period (cubic Lagrange fractional delay), a one-pole loop
    low-pass (s = its pole: higher = darker, faster decay of the upper partials), loop gain g0 and a per-sample
    extra damping multiplier (finger muting).  exc is injected into the loop.  From DON'T FALL ASLEEP V2."""
    M = 8192
    buf = np.zeros(M)
    w = 0
    yl = 0.0
    for i in range(n):
        L = period[i] - s / (1.0 - s)
        if L < 4.0:
            L = 4.0
        rp = w - L
        while rp < 0:
            rp += M
        k = int(rp)
        f = rp - k
        x0 = buf[(k - 1) % M]
        x1 = buf[k % M]
        x2 = buf[(k + 1) % M]
        x3 = buf[(k + 2) % M]
        c0 = x1
        c1 = x2 - x0 / 3.0 - x1 / 2.0 - x3 / 6.0
        c2 = (x0 + x2) / 2.0 - x1
        c3 = (x3 - x0) / 6.0 + (x1 - x2) / 2.0
        v = ((c3 * f + c2) * f + c1) * f + c0
        yl = (1.0 - s) * v + s * yl
        y = yl * g0 * damp[i]
        buf[w] = y + exc[i]
        out[i] += y
        w = (w + 1) % M


def string_wg(f_curve, exc, t60, s=0.12, damp=None):
    """Run one string. f_curve: per-sample frequency (Hz); exc: excitation (same length)."""
    n = len(f_curve)
    period = SR / np.maximum(f_curve, 20.0)
    f_mean = float(np.median(f_curve))
    g0 = 10 ** (-3.0 / (t60 * f_mean))
    out = np.zeros(n)
    _string_wg(n, period, exc.astype(np.float64), np.ones(n) if damp is None else damp, g0, s, out)
    return out


def stereo(x, p=0.0):
    return pan(x, p)


def norm_peak(x, peak=1.0):
    m = np.max(np.abs(x))
    return x / (m + 1e-12) * peak
