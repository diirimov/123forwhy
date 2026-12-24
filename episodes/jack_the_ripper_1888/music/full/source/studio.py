"""A small club studio written for this reset. Nothing here plays an acoustic instrument: drum-machine circuits, bent basses,
real voices cut into chops, and a mixing desk built around the kick.

Principles (the opposite of the old engine): few parts, all of them loud; every sound short unless it is meant to hang;
the sidechain is part of the rhythm; a rest is an event; the master is club-loud with the transients kept."""
import functools, zlib
import numpy as np
from numba import njit
from scipy.signal import butter as _b, sosfilt, resample_poly, fftconvolve
from dsp import SR, db, filt, make_ir, convolve_st, compressor_gain, limiter_gain
from synthcore import osc_saw, osc_pulse, ladder, pingpong

TAU = 2 * np.pi
hz = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))
_N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nn(s):
    m = _N[s[0]]; i = 1
    while s[i] in "#b": m += 1 if s[i] == "#" else -1; i += 1
    return m + 12 * (int(s[i:]) + 1)


def hp(x, f, o=2): return sosfilt(_b(o, f, "high", fs=SR, output="sos"), x, axis=0)
def lp(x, f, o=2): return sosfilt(_b(o, f, "low", fs=SR, output="sos"), x, axis=0)
def bp(x, a, b, o=2): return sosfilt(_b(o, [a, b], "band", fs=SR, output="sos"), x, axis=0)
def tt(d): return np.arange(int(d * SR)) / SR


def over(x, fn, k=4):
    """a non-linear stage run at 4x, so it adds warmth and not aliasing"""
    if x.ndim == 2: return np.stack([over(np.ascontiguousarray(x[:, c]), fn, k) for c in range(x.shape[1])], 1)
    u = resample_poly(x, k, 1); return resample_poly(fn(u), 1, k)[: len(x)]


def drive(x, g, bias=0.):
    """level-matched soft saturation; bias adds even harmonics"""
    f = lambda u: (np.tanh(g * u + bias) - np.tanh(bias)) / (np.tanh(g * .7 + bias) - np.tanh(bias)) * .7; return over(x, f)


def floor_(x):
    """-300 dB of noise: silent tails would otherwise reach denormal numbers and make every filter five times slower"""
    return x + 1e-15 * np.random.default_rng(1).standard_normal(x.shape)


def fade(x, a=.0008, r=.004):
    x = x.copy(); n = len(x); k = min(int(a * SR), n); j = min(int(r * SR), n)
    w = np.ones(n); w[:k] *= np.linspace(0, 1, k); w[n - j:] *= np.cos(np.linspace(0, np.pi / 2, j)) ** 2; return x * (w[:, None] if x.ndim == 2 else w)


def peak(x, p=1.): return x / (np.abs(x).max() + 1e-12) * p


# ------------------------------------------------------------------------------------------------ drum machine
def kick(f1=50., f0=210., tp=.022, hold=.045, dec=.085, length=.30, g=1.7, click=.35, body=.0, f2=900., t2=.0035):
    """analogue bass-drum circuit: a sine whose pitch falls in two stages, held for a moment, then let go; driven; plus the click"""
    t = tt(length); f = f1 + (f0 - f1) * np.exp(-t / tp) + f2 * np.exp(-t / t2); y = np.sin(TAU * np.cumsum(f) / SR + .3); y *= np.where(t < hold, 1., np.exp(-(t - hold) / dec)); y = drive(y, g, .12)
    if body: y += body * np.sin(TAU * 182 * t) * np.exp(-t / .03)
    r = rng("kick"); c = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .0022); c += .8 * bp(r.standard_normal(len(t)), 900, 3200) * np.exp(-t / .006); y = y + click * peak(c) * .55; return fade(peak(y), .0003, .02)


def sub808(m, d, glide=None, gt=.05, g=1.6, dec=.55, punch=.0, harm=.0):
    """the long tuned boom: glide = the note it slides to"""
    t = tt(d + .02); p = np.full(len(t), float(m))
    if glide is not None: a = d * .42; p += (glide - m) * np.clip((t - a) / max(gt, .001), 0, 1) ** .8
    f = hz(p) + punch * np.exp(-t / .018); ph = TAU * np.cumsum(f) / SR; y = np.sin(ph) + harm * (.5 * np.sin(2 * ph) + .33 * np.sin(3 * ph)) * np.exp(-t / .16); y = drive(y * np.exp(-t / dec), g, .18); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .018, 0, 1) * np.pi / 2) ** 2); return fade(y, .001, .003)


def clap(vel=1., seed=0, bursts=(0., .0095, .0185, .027), tail=.075, lo=900, hi=7500, tone=1150):
    """noise through a band-pass, fired four times by hands that are not quite together, then the room"""
    r = rng("clap", seed); t = tt(.30); y = np.zeros(len(t))
    for i, b in enumerate(bursts):
        u = np.maximum(t - b - float(r.uniform(-.0008, .0008)) * (i > 0), 0); on = t >= b; last = i == len(bursts) - 1; y += on * r.standard_normal(len(t)) * np.exp(-u / (tail if last else .0042)) * (1. if last else .85)
    y = bp(y, lo, hi) + .9 * filt(y, "peak", tone, 1.4, 9.) * .35; return fade(peak(hp(y, 500)), .0002, .01) * vel


def snare(vel=1., seed=0, f=196., tail=.075, noise=1., lo=1300, snap=.6):
    r = rng("sn", seed); t = tt(.28); b = (np.sin(TAU * (f * t + 26 * (1 - np.exp(-t / .012)) * .1)) * .9 + .5 * np.sin(TAU * f * 1.68 * t)) * np.exp(-t / .048); n = hp(r.standard_normal(len(t)), lo) * np.exp(-t / tail); c = hp(r.standard_normal(len(t)), 3500) * np.exp(-t / .003); return fade(peak(drive(peak(b) * .62 + noise * peak(n) * .75 + snap * peak(c) * .7, 1.5)), .0002, .01) * vel


_M = (205.3, 304.4, 369.6, 522.7, 540.0, 800.0)


def hat(vel=1., dec=.03, seed=0, tone=1., lo=7000, hold=0., grit=.45):
    """six square oscillators that disagree (the old metal circuit) and a breath of noise, high-passed"""
    r = rng("hat", seed); t = tt(min(.6, dec * 7 + hold + .02)); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in _M) / 6; y = bp(m, 5200, 14500) * 1.6 + grit * r.standard_normal(len(t)); y = hp(lp(y, 14500), lo, 3); e = np.where(t < hold, 1., np.exp(-(t - hold) / dec)); return fade(peak(y * e), .0003, .004) * vel


def rim(vel=1., f=1720., f2=510., dec=.011, seed=0): t = tt(.07); r = rng("rim", seed); y = np.sin(TAU * f * t) * np.exp(-t / dec) + .7 * np.sin(TAU * f2 * t) * np.exp(-t / (dec * 1.6)) + .3 * hp(r.standard_normal(len(t)), 2000) * np.exp(-t / .002); return fade(peak(drive(y, 2.)), .0002) * vel


def shake(vel=1., seed=0, dec=.022, att=.010, lo=4500, hi=12500):
    r = rng("shk", seed); t = tt(.10); e = np.minimum(t / att, 1) ** 1.5 * np.exp(-np.maximum(t - att, 0) / dec); return fade(peak(bp(r.standard_normal(len(t)), lo, hi) * e), .001) * vel


# ------------------------------------------------------------------------------------------------ space
@functools.lru_cache(maxsize=None)
def ir(t60, pre=.0, bright=1., seed=5, width=1., gate=None):
    h = make_ir(t60, predelay=pre, bright=bright, seed=seed, width=width)
    if gate: n = int(gate * SR); h = h[:n + 480].copy(); h[n:] *= np.linspace(1, 0, len(h) - n)[:, None]
    return h


def verb(x, t60=.8, pre=.0, bright=1., seed=5, gate=None, lo=250, hi=9000): s = x if x.ndim == 2 else np.stack([x, x], 1); return lp(hp(convolve_st(s, ir(t60, pre, bright, seed, 1., gate)), lo), hi)


def pan(x, p):
    if x.ndim == 2: l, r = np.cos(max(p, 0) * np.pi / 2), np.cos(max(-p, 0) * np.pi / 2); return x * np.array([l, r])
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 2 ** .5


def punch(x, att=4., sus=0., fast=.0015, slow=.022):
    """transient shaper: att / sus in dB, following the difference between a fast and a slow envelope"""
    m = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); f, s = _ef(m, fast, .012), _ef(m, slow, .05); d = np.clip((f - s) / (s + f + 1e-6) * 2, -1, 1); g = 10 ** ((att * np.clip(d, 0, 1) + sus * np.clip(-d, 0, 1)) / 20); return x * (g[:, None] if x.ndim == 2 else g)


@njit(cache=True)
def _efk(m, a, r):
    y = np.zeros_like(m); e = 0.
    for i in range(len(m)): c = a if m[i] > e else r; e = c * e + (1 - c) * m[i]; y[i] = e
    return y


def _ef(m, a, r): return _efk(m, np.exp(-1 / (a * SR)), np.exp(-1 / (r * SR)))


def squash(x, thr=-22., ratio=6., a=.002, r=.09, mix=.5, up=8.):
    """parallel compression"""
    g = compressor_gain(np.abs(x).max(1), thr, ratio, a, r); return x * (1 - mix) + x * (g * db(up))[:, None] * mix


def pump(n, kicks, depth=1., hold=.03, rel=.16, curve=1.6):
    """the breathing: everything not a kick is pushed down by it and swells back. depth 1 = to silence"""
    g = np.ones(n); L = int((hold + rel) * SR); t = np.arange(L) / SR; s = 1 - depth * (1 - np.clip((t - hold) / rel, 0, 1) ** curve)
    for k in kicks: i = int(k * SR); j = min(i + L, n); g[i:j] = np.minimum(g[i:j], s[: j - i])
    a = int(.0015 * SR)
    for k in kicks:
        i = int(k * SR)
        if i > a: g[i - a:i] = np.minimum(g[i - a:i], np.linspace(1, g[i], a))
    return g


# ------------------------------------------------------------------------------------------------ desk
class Desk:
    """buses in, a mix out. swing: position of the 2nd 16th inside its 8th (.5 straight .. .66 triplet)"""
    def __init__(s, name, bpm, swing=.5, length=15.):
        s.name, s.bpm, s.swing, s.length = name, bpm, swing, length; s.beat = 60 / bpm; s.N = int(round(length * SR)); s.n = s.N + 2 * SR; s.bus = {}; s.kicks = []; s.log = {}; s.marks = []; s.r = np.random.default_rng(zlib.crc32(name.encode()))

    def t(s, bar, st=0.):
        g = bar * 16 + st; e = np.floor(g / 2); r = g - 2 * e; s8 = s.beat / 2; return float(e * s8 + (r * s.swing if r <= 1 else s.swing + (r - 1) * (1 - s.swing)) * s8)

    def d(s, bar, st, l): return s.t(bar, st + l) - s.t(bar, st)

    def add(s, bus, x, t, g=1., p=0.):
        x = pan(x, p); b = s.bus.setdefault(bus, np.zeros((s.n, 2))); i = int(round(t * SR))
        if i < 0: x = x[-i:]; i = 0
        j = min(i + len(x), s.n)
        if j > i: b[i:j] += x[: j - i] * g

    def note(s, lane, bar, st, l, m, v=1.): s.log.setdefault(lane, []).append(dict(t=round(s.t(bar, st), 4), bar=bar + 1, step=st, dur=round(s.d(bar, st, l), 4), midi=m, vel=round(float(v), 2)))

    def mark(s, bar, st, what, k=2): s.marks.append(dict(t=round(s.t(bar, st), 4), bar=bar + 1, step=st, what=what, strength=k))


def duck(v, depth):
    """makes room for a voice: up to `depth` dB down while it speaks"""
    e = _ef(np.abs(v).max(1), .004, .12); e = np.clip(e / (np.percentile(e[e > 1e-4], 90) if np.any(e > 1e-4) else 1.), 0, 1); return (10 ** (-depth * e / 20))[:, None]


def desk_out(d, air, parts):
    """the mix, or its six stems (they add up to it)"""
    d = {k: filt(v, "highshelf", 7000, .7, air) for k, v in d.items()}; return d if parts else sum(d.values())


def steps(p):
    """'x..x' style grids: digits are strength 1-9, '.' rest, spaces ignored"""
    return [(i, int(c) / 9) for i, c in enumerate(p.replace(" ", "").replace("|", "")) if c != "."]


def master(x, n, lufs=-8.5, ceiling=-1.6, tone=None, knee=.55, glue=(-14., 2., .012, .12), fixed=None):
    """HP 25 -> tone -> bus glue -> clipper (drum tips) -> limiter, iterated to the target loudness"""
    import pyloudnorm as pyln
    x = hp(floor_(x), 25); lo = lp(x, 110, 4); x = x - lo + lo.mean(1, keepdims=True)
    if tone: x = tone(x)
    M = pyln.Meter(SR); g0 = fixed[0] if fixed else db(-15. - M.integrated_loudness(x[:n])); x = x * g0; g = compressor_gain(np.abs(x).max(1), *glue, knee=6.)[:, None]; pre = 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    if fixed: y = over(x * g * fixed[1], cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; pre = fixed[1]
    else:
        for _ in range(7): y = over(x * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; used = pre; pre *= db(lufs - M.integrated_loudness(out[:n]))
        pre = used
    info = dict(g0=float(g0), pre=float(pre), lufs=round(float(M.integrated_loudness(out[:n])), 2), glue_db=round(float(-20 * np.log10(g.min())), 1), clip_db=round(float(20 * np.log10(np.abs(x[:n] * g[:n] * pre).max() / c)), 1), limiter_db=round(float(-20 * np.log10(lim[:n].min())), 2)); return out[:n], info
