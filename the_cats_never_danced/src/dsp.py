"""Core DSP: filters, envelopes, reverb, dynamics, metering helpers.

Everything runs at 48 kHz float64. Numba is used for the per-sample loops.
"""
import numpy as np
from numba import njit
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000


# --------------------------------------------------------------------------- #
# Biquads (RBJ cookbook)
# --------------------------------------------------------------------------- #
def _biquad(kind, f0, q=0.707, gain_db=0.0, sr=SR):
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / sr
    cw, sw = np.cos(w0), np.sin(w0)
    alpha = sw / (2 * q)
    if kind == "lp":
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "hp":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "bp":
        b = [alpha, 0, -alpha]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "peak":
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]; a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    elif kind == "lowshelf":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) - (A - 1) * cw + sa), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sa)]
        a = [(A + 1) + (A - 1) * cw + sa, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sa]
    elif kind == "highshelf":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) + (A - 1) * cw + sa), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sa)]
        a = [(A + 1) - (A - 1) * cw + sa, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sa]
    else:
        raise ValueError(kind)
    b = np.array(b) / a[0]; a = np.array(a) / a[0]
    return b, a


def filt(x, kind, f0, q=0.707, gain_db=0.0, sr=SR):
    f0 = min(f0, sr * 0.45)
    b, a = _biquad(kind, f0, q, gain_db, sr)
    return signal.lfilter(b, a, x, axis=-1)


def hp(x, f, q=0.707): return filt(x, "hp", f, q)
def lp(x, f, q=0.707): return filt(x, "lp", f, q)
def bp(x, f, q=1.0): return filt(x, "bp", f, q)
def peq(x, f, g, q=1.0): return filt(x, "peak", f, q, g)
def lshelf(x, f, g, q=0.707): return filt(x, "lowshelf", f, q, g)
def hshelf(x, f, g, q=0.707): return filt(x, "highshelf", f, q, g)


def lr4(x, f, kind):
    """Linkwitz-Riley 4th order (two cascaded Butterworth Q=.707)."""
    return filt(filt(x, kind, f), kind, f)


# --------------------------------------------------------------------------- #
# Time-varying state-variable filter (for bass / synth sweeps)
# --------------------------------------------------------------------------- #
@njit(cache=True)
def svf_lp(x, cutoff, res, sr):
    """Chamberlin/Simper TPT SVF lowpass with per-sample cutoff."""
    n = len(x)
    y = np.zeros(n)
    ic1 = 0.0; ic2 = 0.0
    k = 2.0 - 2.0 * res
    for i in range(n):
        fc = cutoff[i]
        if fc > sr * 0.45: fc = sr * 0.45
        g = np.tan(np.pi * fc / sr)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        y[i] = v2
    return y


# --------------------------------------------------------------------------- #
# Oscillators
# --------------------------------------------------------------------------- #
def phase_from_freq(freq, sr=SR, phase0=0.0):
    return phase0 + 2 * np.pi * np.cumsum(freq) / sr


@njit(cache=True)
def polyblep_saw(freq, sr):
    n = len(freq)
    out = np.zeros(n)
    ph = 0.0
    for i in range(n):
        dt = freq[i] / sr
        v = 2.0 * ph - 1.0
        # polyBLEP correction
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
def polyblep_square(freq, sr, pw):
    n = len(freq)
    out = np.zeros(n)
    ph = 0.0
    for i in range(n):
        dt = freq[i] / sr
        v = 1.0 if ph < pw else -1.0
        # rising edge at 0
        if ph < dt:
            t = ph / dt
            v += t + t - t * t - 1.0
        elif ph > 1.0 - dt:
            t = (ph - 1.0) / dt
            v += t * t + t + t + 1.0
        # falling edge at pw
        p2 = ph - pw
        if p2 < 0: p2 += 1.0
        if p2 < dt:
            t = p2 / dt
            v -= t + t - t * t - 1.0
        elif p2 > 1.0 - dt:
            t = (p2 - 1.0) / dt
            v -= t * t + t + t + 1.0
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


# --------------------------------------------------------------------------- #
# Envelopes
# --------------------------------------------------------------------------- #
def adsr(n, a, d, s, r, gate, sr=SR):
    """Linear-attack / exp-decay ADSR. a,d,r in seconds, gate in samples."""
    t = np.arange(n) / sr
    env = np.zeros(n)
    a = max(a, 1e-4)
    att = t < a
    env[att] = t[att] / a
    dec = ~att
    env[dec] = s + (1 - s) * np.exp(-(t[dec] - a) / max(d, 1e-4))
    if gate < n:
        g = int(gate)
        lvl = env[g - 1] if g > 0 else 0
        tr = np.arange(n - g) / sr
        env[g:] = lvl * np.exp(-tr / max(r, 1e-4))
    return env


def fade(x, fin=0.0, fout=0.0, sr=SR):
    x = x.copy()
    ni, no = int(fin * sr), int(fout * sr)
    if ni > 0:
        x[..., :ni] *= np.sin(np.linspace(0, np.pi / 2, ni)) ** 2
    if no > 0:
        x[..., -no:] *= np.cos(np.linspace(0, np.pi / 2, no)) ** 2
    return x


# --------------------------------------------------------------------------- #
# Stereo helpers
# --------------------------------------------------------------------------- #
def pan(mono, p):
    """Constant-power pan, p in [-1, 1]."""
    ang = (p + 1) * np.pi / 4
    return np.vstack([mono * np.cos(ang), mono * np.sin(ang)])


def add_at(dst, src, start):
    """Add src (1-D or 2-D [ch, n]) into dst at sample offset start (clipped)."""
    n = src.shape[-1]
    if start >= dst.shape[-1]:
        return
    s0 = max(0, start)
    off = s0 - start
    e = min(dst.shape[-1], start + n)
    if e <= s0:
        return
    dst[..., s0:e] += src[..., off:off + (e - s0)]


def haas_widen(st, ms=9.0, amount=0.35):
    """Mid/side widening using a short delayed side component."""
    d = int(ms * SR / 1000)
    mid = (st[0] + st[1]) * 0.5
    side = (st[0] - st[1]) * 0.5
    dl = np.concatenate([np.zeros(d), mid[:-d]])
    side = side + amount * hp(dl, 300)
    return np.vstack([mid + side, mid - side])


# --------------------------------------------------------------------------- #
# Saturation
# --------------------------------------------------------------------------- #
def softsat(x, drive=1.0):
    return np.tanh(drive * x) / np.tanh(drive)


def tape_sat(x, drive=1.5, mix=1.0):
    """Asymmetric gentle saturation (adds a bit of even harmonics)."""
    y = np.tanh(drive * (x + 0.08 * x * x)) / drive
    y = y - np.mean(y)
    return (1 - mix) * x + mix * y


# --------------------------------------------------------------------------- #
# Synthetic stereo reverb IR + convolution
# --------------------------------------------------------------------------- #
def make_ir(t60_low=2.2, t60_mid=1.8, t60_high=0.9, length=3.0, predelay=0.018,
            early=True, seed=1, density_ms=0.0, sr=SR):
    rng = np.random.default_rng(seed)
    n = int(length * sr)
    t = np.arange(n) / sr
    chans = []
    for ch in range(2):
        nz = rng.standard_normal(n)
        lo = lr4(nz, 350, "lp")
        hi = lr4(nz, 3500, "hp")
        mid = nz - lo - hi
        e = lambda t60: np.exp(-6.9078 * t / t60)
        ir = lo * e(t60_low) + mid * e(t60_mid) + hi * e(t60_high)
        # smooth onset to avoid a hard click and give a little "bloom"
        bloom = 1 - np.exp(-t / 0.012)
        ir *= bloom
        if early:
            er = np.zeros(n)
            for k in range(14):
                tk = rng.uniform(0.004, 0.075)
                er[int(tk * sr)] += rng.uniform(0.25, 0.7) * (1 - tk / 0.09) * rng.choice([-1, 1])
            er = lp(er, 7000)
            ir += er * 3.0
        pd = int(predelay * sr)
        ir = np.concatenate([np.zeros(pd), ir])[:n]
        chans.append(ir)
    ir = np.vstack(chans)
    ir /= np.sqrt(np.sum(ir ** 2) / 2)
    return ir


def convolve_st(x_st, ir):
    out = np.zeros((2, x_st.shape[1] + ir.shape[1] - 1))
    out[0] = signal.fftconvolve(x_st[0], ir[0])
    out[1] = signal.fftconvolve(x_st[1], ir[1])
    return out[:, :x_st.shape[1]]


def pingpong(x_st, delay_s, fb=0.35, mix=1.0, hp_f=500, lp_f=5000, taps=6):
    """Tempo-synced ping-pong delay (feed-forward tap expansion, filtered)."""
    d = int(round(delay_s * SR))
    out = np.zeros_like(x_st)
    mono = 0.5 * (x_st[0] + x_st[1])
    src = lp(hp(mono, hp_f), lp_f)
    g = 1.0
    for k in range(1, taps + 1):
        g *= fb if k > 1 else 1.0
        ch = (k - 1) % 2
        sh = d * k
        if sh >= len(src):
            break
        tap = np.concatenate([np.zeros(sh), src[:-sh]]) * g
        out[ch] += tap
        src = lp(src, lp_f * 0.9)  # darker each repeat
    return out * mix


# --------------------------------------------------------------------------- #
# Dynamics
# --------------------------------------------------------------------------- #
@njit(cache=True)
def _env_follow(x, att, rel):
    y = np.zeros(len(x))
    e = 0.0
    for i in range(len(x)):
        v = x[i]
        c = att if v > e else rel
        e = c * e + (1 - c) * v
        y[i] = e
    return y


def compressor(x_st, thresh_db=-18, ratio=3.0, attack=0.010, release=0.12, makeup_db=0.0,
               knee_db=6.0, sidechain=None, mix=1.0):
    det = np.max(np.abs(x_st), axis=0) if sidechain is None else np.abs(sidechain)
    att = np.exp(-1 / (attack * SR)); rel = np.exp(-1 / (release * SR))
    env = _env_follow(det, att, rel)
    lvl = 20 * np.log10(env + 1e-9)
    over = lvl - thresh_db
    gr = np.where(over <= -knee_db / 2, 0.0,
                  np.where(over >= knee_db / 2, over * (1 - 1 / ratio),
                           (1 - 1 / ratio) * (over + knee_db / 2) ** 2 / (2 * knee_db)))
    g = 10 ** ((-gr + makeup_db) / 20)
    return (1 - mix) * x_st + mix * x_st * g, gr


@njit(cache=True)
def _release_smooth(g, rel):
    y = np.zeros(len(g))
    cur = 1.0
    for i in range(len(g)):
        if g[i] < cur:
            cur = g[i]
        else:
            cur = rel * cur + (1 - rel) * g[i]
        y[i] = cur
    return y


def limiter(x_st, ceiling_db=-1.0, lookahead_ms=1.5, release_ms=60.0):
    ceil = 10 ** (ceiling_db / 20)
    L = max(2, int(lookahead_ms * SR / 1000))
    peak = np.max(np.abs(x_st), axis=0)
    gt = np.minimum(1.0, ceil / np.maximum(peak, 1e-12))
    # forward-looking minimum over the next L samples
    gmin = minimum_filter1d(gt, size=2 * L + 1, mode="nearest")
    rel = np.exp(-1 / (release_ms * SR / 1000))
    gs = _release_smooth(gmin, rel)
    gs = uniform_filter1d(gs, size=L, mode="nearest")
    gs = np.minimum(gs, gmin)  # never exceed instantaneous requirement
    return x_st * gs, gs


def true_peak_db(x_st, os=4):
    up = signal.resample_poly(x_st, os, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def db(x):
    return 20 * np.log10(np.maximum(np.abs(x), 1e-12))


def rms_db(x):
    return 10 * np.log10(np.mean(x ** 2) + 1e-20)


def tp_limiter(x_st, ceiling_db=-1.0, lookahead_ms=1.5, release_ms=60.0, os=4):
    """True-peak limiter: gain computed on the 4x oversampled signal."""
    up = signal.resample_poly(x_st, os, 1, axis=1)
    ceil = 10 ** (ceiling_db / 20)
    L = max(2, int(lookahead_ms * SR * os / 1000))
    peak = np.max(np.abs(up), axis=0)
    gt = np.minimum(1.0, ceil / np.maximum(peak, 1e-12))
    gmin = minimum_filter1d(gt, size=2 * L + 1, mode="nearest")
    rel = np.exp(-1 / (release_ms * SR * os / 1000))
    gs = _release_smooth(gmin, rel)
    gs = uniform_filter1d(gs, size=L, mode="nearest")
    gs = np.minimum(gs, gmin)
    g = gs[::os][:x_st.shape[1]]
    # tiny safety: take the min across each os-block so no in-between peak escapes
    gb = gs[:len(g) * os].reshape(-1, os).min(axis=1)
    return x_st * gb, gb
