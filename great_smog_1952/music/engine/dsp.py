"""Core DSP utilities for the Great Smog music pipeline.

Everything runs at 48 kHz, float64, arrays shaped (n,) for mono or (n, 2) for stereo.
"""
import numpy as np
import numba
from scipy import signal
from scipy.ndimage import minimum_filter1d

SR = 48000


def db2a(db):
    return 10.0 ** (db / 20.0)


def a2db(a):
    return 20.0 * np.log10(np.maximum(a, 1e-12))


def secs(n):
    return int(round(n * SR))


# ---------------------------------------------------------------- biquads (RBJ)
def biquad_sos(kind, f, q=0.707, gain_db=0.0, sr=SR):
    f = min(max(f, 5.0), sr * 0.49)
    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * f / sr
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
    elif kind == "ls":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) - (A - 1) * cw + sa), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sa)]
        a = [(A + 1) + (A - 1) * cw + sa, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sa]
    elif kind == "hs":
        sa = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) + (A - 1) * cw + sa), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sa)]
        a = [(A + 1) - (A - 1) * cw + sa, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sa]
    else:
        raise ValueError(kind)
    b = np.array(b) / a[0]
    a = np.array(a) / a[0]
    return np.concatenate([b, a])[None, :]


def filt(x, kind, f, q=0.707, g=0.0, order=1):
    sos = np.concatenate([biquad_sos(kind, f, q, g)] * order, axis=0)
    return signal.sosfilt(sos, x, axis=0)


def eq(x, bands):
    """bands: list of (kind, freq, q, gain_db[, order])"""
    for b in bands:
        kind, f, q, g = b[:4]
        order = b[4] if len(b) > 4 else 1
        x = filt(x, kind, f, q, g, order)
    return x


def lp1(x, fc):
    """gentle 6 dB/oct one-pole lowpass"""
    a = np.exp(-2 * np.pi * fc / SR)
    return signal.lfilter([1 - a], [1, -a], x, axis=0)


# ---------------------------------------------------------------- per-sample SVF
@numba.njit(cache=True)
def _svf(x, fc, res, mode, sr):
    y = np.empty_like(x)
    ic1 = 0.0
    ic2 = 0.0
    k = 2.0 - 2.0 * res
    for n in range(x.shape[0]):
        f = fc[n]
        if f > 0.45 * sr:
            f = 0.45 * sr
        if f < 10.0:
            f = 10.0
        g = np.tan(np.pi * f / sr)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[n] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        if mode == 0:
            y[n] = v2
        elif mode == 1:
            y[n] = v1
        else:
            y[n] = x[n] - k * v1 - v2
    return y


def svf(x, fc, res=0.2, mode="lp"):
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape).copy()
    m = {"lp": 0, "bp": 1, "hp": 2}[mode]
    return _svf(np.ascontiguousarray(x, dtype=np.float64), fc, float(res), m, float(SR))


# ---------------------------------------------------------------- oscillators
@numba.njit(cache=True)
def _polyblep(t, dt):
    if t < dt:
        t = t / dt
        return t + t - t * t - 1.0
    elif t > 1.0 - dt:
        t = (t - 1.0) / dt
        return t * t + t + t + 1.0
    return 0.0


@numba.njit(cache=True)
def _osc(freq, shape, phase0, sr):
    n = freq.shape[0]
    y = np.empty(n)
    ph = phase0
    for i in range(n):
        dt = freq[i] / sr
        if shape == 0:  # saw
            v = 2.0 * ph - 1.0
            v -= _polyblep(ph, dt)
        else:  # square
            v = 1.0 if ph < 0.5 else -1.0
            v += _polyblep(ph, dt)
            p2 = ph + 0.5
            if p2 >= 1.0:
                p2 -= 1.0
            v -= _polyblep(p2, dt)
        y[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return y


def saw(freq, phase=0.0):
    return _osc(np.ascontiguousarray(freq, dtype=np.float64), 0, phase, float(SR))


def square(freq, phase=0.0):
    return _osc(np.ascontiguousarray(freq, dtype=np.float64), 1, phase, float(SR))


def sine_from_freq(freq, phase=0.0):
    ph = phase + 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(ph - 2 * np.pi * freq[0] / SR)


# ---------------------------------------------------------------- interpolation
@numba.njit(cache=True)
def cubic_read(src, pos):
    n = pos.shape[0]
    out = np.zeros(n)
    L = src.shape[0]
    for i in range(n):
        p = pos[i]
        k = int(p)
        if k < 1 or k + 2 >= L:
            if 0 <= k < L:
                out[i] = src[k]
            continue
        f = p - k
        y0 = src[k - 1]
        y1 = src[k]
        y2 = src[k + 1]
        y3 = src[k + 2]
        c0 = y1
        c1 = 0.5 * (y2 - y0)
        c2 = y0 - 2.5 * y1 + 2.0 * y2 - 0.5 * y3
        c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2)
        out[i] = ((c3 * f + c2) * f + c1) * f + c0
    return out


# ---------------------------------------------------------------- stereo helpers
def pan(mono, p=0.0):
    """constant-power pan, p in [-1, 1]"""
    ang = (p + 1) * np.pi / 4
    return np.stack([mono * np.cos(ang), mono * np.sin(ang)], axis=1) * np.sqrt(2)


def to_stereo(x):
    return x if x.ndim == 2 else np.stack([x, x], axis=1)


def width(x, w):
    """mid/side width; w=1 unchanged, 0 mono, >1 wider"""
    m = (x[:, 0] + x[:, 1]) / 2
    s = (x[:, 0] - x[:, 1]) / 2 * w
    return np.stack([m + s, m - s], axis=1)


def haas(mono, ms=12.0, side=1):
    d = secs(ms / 1000)
    a = mono
    b = np.concatenate([np.zeros(d), mono[:-d]])
    return np.stack([a, b] if side > 0 else [b, a], axis=1)


def mono_below(x, fc=140.0):
    """make everything under fc mono (keeps sub centred and phone-safe)"""
    lo = filt(x, "lp", fc, 0.707, 0, 2)
    hi = x - lo
    lom = lo.mean(axis=1, keepdims=True)
    return hi + np.repeat(lom, 2, axis=1)


# ---------------------------------------------------------------- saturation
def sat(x, drive=1.0, asym=0.0):
    """smooth tanh saturation normalised to unity small-signal gain"""
    if drive <= 0:
        return x
    return np.tanh(drive * (x + asym)) / np.tanh(drive) - np.tanh(drive * asym) / np.tanh(drive)


# ---------------------------------------------------------------- envelopes
def adsr(n, a=0.002, d=0.1, s=1.0, r=0.05, hold=None):
    """hold = seconds before release starts (defaults to n minus release)"""
    t = np.arange(n) / SR
    if hold is None:
        hold = n / SR - r
    env = np.where(t < a, t / max(a, 1e-6), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-6)))
    rel = np.where(t > hold, np.exp(-(t - hold) / max(r / 6.9, 1e-6)), 1.0)
    return env * rel


def fade(x, fin=0.002, fout=0.005):
    n = x.shape[0]
    a = min(secs(fin), n // 2)
    b = min(secs(fout), n // 2)
    env = np.ones(n)
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if b > 0:
        env[n - b:] *= np.linspace(1, 0, b) ** 2
    return x * (env if x.ndim == 1 else env[:, None])


def duck_env(n, times, depth=0.6, attack=0.003, hold=0.01, release=0.14, curve=2.0):
    """sidechain-style gain curve from a list of trigger times (seconds)"""
    L = secs(attack + hold + release)
    t = np.arange(L) / SR
    dip = np.ones(L)
    a = t < attack
    dip[a] = 1 - depth * t[a] / attack
    h = (t >= attack) & (t < attack + hold)
    dip[h] = 1 - depth
    r = t >= attack + hold
    rec = np.clip((t[r] - attack - hold) / release, 0, 1)
    dip[r] = 1 - depth * (1 - rec) ** curve
    g = np.ones(n)
    for tt in times:
        i = secs(tt)
        if i >= n or i < 0:
            continue
        seg = dip[: n - i]
        g[i: i + len(seg)] = np.minimum(g[i: i + len(seg)], seg)
    return g


# ---------------------------------------------------------------- delay / reverb / dynamics
def delay(x, time_s, fb=0.3, mix=1.0, lp=5000.0, hp=200.0, pingpong=True):
    """tempo delay, returns wet only (stereo)"""
    x = to_stereo(x)
    d = secs(time_s)
    n = x.shape[0]
    out = np.zeros_like(x)
    tap = x.copy()
    g = 1.0
    for k in range(1, 8):
        g *= fb if k > 1 else 1.0
        if g < 0.01 or d * k >= n:
            break
        tap = eq(tap, [("lp", lp, 0.707, 0), ("hp", hp, 0.707, 0)])
        sh = np.zeros_like(x)
        sh[d * k:] = tap[: n - d * k]
        if pingpong and k % 2 == 1:
            sh = sh[:, ::-1]
        out += sh * g
    return out * mix


def reverb(x, room=0.6, damp=0.5, wid=1.0, pre_ms=10.0, hp=250.0, lp=9000.0):
    from pedalboard import Reverb
    x = to_stereo(x)
    pre = secs(pre_ms / 1000)
    xin = np.concatenate([np.zeros((pre, 2)), x])[: x.shape[0]]
    xin = eq(xin, [("hp", hp, 0.707, 0), ("lp", lp, 0.707, 0)])
    rv = Reverb(room_size=room, damping=damp, wet_level=1.0, dry_level=0.0, width=wid)
    y = rv(xin.T.astype(np.float32), SR).T.astype(np.float64)
    return eq(y, [("hp", hp, 0.707, 0)])


def compress(x, thr=-18.0, ratio=3.0, att=10.0, rel=120.0, makeup=0.0):
    from pedalboard import Compressor
    x2 = to_stereo(x)
    c = Compressor(threshold_db=thr, ratio=ratio, attack_ms=att, release_ms=rel)
    y = c(x2.T.astype(np.float32), SR).T.astype(np.float64)
    return y * db2a(makeup)


def oversampled_peak(x, factor=4):
    x = to_stereo(x)
    up = signal.resample_poly(x, factor, 1, axis=0)
    return np.max(np.abs(up))


def true_peak_db(x):
    return a2db(oversampled_peak(x))


@numba.njit(cache=True)
def _release_smooth(g, rel_coef):
    y = np.empty_like(g)
    cur = 1.0
    for i in range(g.shape[0]):
        if g[i] < cur:
            cur = g[i]
        else:
            cur = g[i] + (cur - g[i]) * rel_coef
        y[i] = cur
    return y


def limiter(x, ceiling_db=-1.0, lookahead_ms=1.5, release_ms=60.0):
    """lookahead brickwall limiter driven by 4x-oversampled peaks (true-peak aware)"""
    x = to_stereo(x)
    ceil = db2a(ceiling_db)
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.max(np.abs(up), axis=1)
    pk = pk[: (len(pk) // 4) * 4].reshape(-1, 4).max(axis=1)
    pk = np.concatenate([pk, np.zeros(x.shape[0] - len(pk))])
    target = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    w = max(secs(lookahead_ms / 1000), 2)
    # min over the upcoming window, then box-smooth: gain is fully down before each peak
    m = minimum_filter1d(target, size=w, origin=-(w // 2))
    m = _release_smooth(m, np.exp(-1.0 / (release_ms / 1000 * SR)))
    box = np.ones(w) / w
    g = np.convolve(np.concatenate([np.ones(w - 1) * m[0], m]), box, mode="valid")
    g = np.minimum(g, m)
    # delay the audio by the lookahead so the gain lands on the peak
    xd = np.concatenate([np.zeros((w // 2, 2)), x])[: x.shape[0]]
    gd = np.concatenate([np.ones(w // 2) * g[0], g])[: x.shape[0]]
    gd = np.minimum(gd, g)
    return xd * gd[:, None], w // 2


def soft_clip(x, thr_db=-2.0):
    """oversampled smooth clipper for transient-heavy drum buses"""
    t = db2a(thr_db)
    up = signal.resample_poly(x, 4, 1, axis=0)
    y = np.where(np.abs(up) <= t, up, np.sign(up) * (t + (1 - t) * np.tanh((np.abs(up) - t) / (1 - t))))
    return signal.resample_poly(y, 1, 4, axis=0)


def lufs(x):
    import pyloudnorm as pyln
    return pyln.Meter(SR).integrated_loudness(to_stereo(x))
