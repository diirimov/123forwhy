"""Malaria previews: DSP, CC0 sampler, synth kick/bass, buses, mix and master. 48 kHz, float64, stereo (n,2).
Deterministic: every random value comes from a seed built from its own key."""
import os, re, glob, zlib, functools
from fractions import Fraction
import numpy as np, soundfile as sf, pyloudnorm as pyln
from numba import njit
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
SMP = os.environ.get("MAL_SAMPLES", "/home/user/smp")
TAU = 2 * np.pi
db = lambda x: 10.0 ** (np.asarray(x, float) / 20)
hz = lambda m: 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))
NAMES = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11, "Db": 1, "Eb": 3, "Gb": 6, "Ab": 8, "Bb": 10}
def N(s):
    m = re.fullmatch(r"([A-G][#b]?)(-?\d)", s); return 12 * (int(m[2]) + 1) + NAMES[m[1]]

def sos(x, kind, f, o=2): return signal.sosfilt(signal.butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
hp = lambda x, f, o=2: sos(x, "high", f, o)
lp = lambda x, f, o=2: sos(x, "low", f, o)
bp = lambda x, a, b, o=2: sos(x, "band", [a, b], o)
def peq(x, f, g, q=1.0):
    a = 10 ** (g / 40); w = TAU * f / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * a, -2 * np.cos(w), 1 - al * a]); d = np.array([1 + al / a, -2 * np.cos(w), 1 - al / a])
    return signal.lfilter(b / d[0], d / d[0], x, axis=0)
def tt(d): return np.arange(int(d * SR)) / SR
def pan(y, p=0.0):
    if y.ndim == 2:
        return y * np.array([min(1, 1 - p), min(1, 1 + p)])
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** 0.5
def fade(y, a=0.0008, r=0.01):
    y = y.copy(); i, j = max(int(a * SR), 1), min(max(int(r * SR), 1), len(y))
    u = np.linspace(0, 1, i); d = np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    y[:i] *= u if y.ndim == 1 else u[:, None]; y[-j:] *= d if y.ndim == 1 else d[:, None]
    return y
def smooth_noise(n, rate, r):
    step = max(int(SR / rate), 1); pts = r.standard_normal(n // step + 3)
    return np.interp(np.arange(n) / step, np.arange(len(pts)), pts)
def drive(x, g):
    u = signal.resample_poly(x, 4, 1, axis=0); u = np.tanh(g * u) / np.tanh(g)
    return signal.resample_poly(u, 1, 4, axis=0)[: len(x)]


# ------------------------------------------------------------------ clock
class Clock:
    def __init__(s, bpm, bars, swing=0.5, drop_bar=2):
        s.bpm, s.bars, s.swing, s.drop_bar = bpm, bars, swing, drop_bar
        s.beat = 60 / bpm; s.bar = 4 * s.beat; s.s16 = s.beat / 4
        s.drop = drop_bar * s.bar; s.end = bars * s.bar; s.n = int(round(s.end * SR)) + SR
    def t(s, bar, step=0.0):
        """time of a 16th step (may be fractional) in a bar, swung"""
        i = int(np.floor(step)); f = step - i; pair = i // 2; odd = i % 2
        base = bar * s.bar + pair * 2 * s.s16 + (2 * s.s16 * s.swing if odd else 0)
        span = 2 * s.s16 * (1 - s.swing) if odd else 2 * s.s16 * s.swing
        return base + f * span


# ------------------------------------------------------------------ samples
USED = set()
@functools.lru_cache(maxsize=None)
def load(path):
    x, sr = sf.read(path, always_2d=True); USED.add(path)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[:, :2]
    if sr != SR:
        f = Fraction(SR, sr); x = signal.resample_poly(x, f.numerator, f.denominator, axis=0)
    a = np.abs(x).max(1); on = np.argmax(a > 0.04 * a.max()); x = x[max(0, on - int(0.0015 * SR)):]
    return x / (np.abs(x).max() + 1e-9)

def hit(pattern, k=0, dur=None, gain=1.0, tune=0.0):
    """unpitched one-shot: round robin k over the files matching pattern (relative to the sample root)"""
    fs = sorted(glob.glob(os.path.join(SMP, pattern)))
    assert fs, pattern
    USED.update(fs)
    y = load(fs[k % len(fs)])
    if tune:
        r = 2 ** (tune / 12); y = np.stack([np.interp(np.arange(0, len(y) - 1, r), np.arange(len(y)), y[:, c]) for c in (0, 1)], 1)
    if dur: y = y[: int(dur * SR)]
    return fade(y, 0.0005, min(0.03, len(y) / SR / 3)) * gain

def f0_of(x):
    m = x.mean(1); i = int(0.04 * SR); seg = m[i: i + 16384]
    if len(seg) < 4096: seg = m[:16384]
    seg = seg - seg.mean(); F = np.fft.rfft(seg, 2 * len(seg)); ac = np.fft.irfft(np.abs(F) ** 2)[: len(seg)]
    lo, hi = int(SR / 2500), min(int(SR / 30), len(ac) - 2); d = np.argmax(ac < 0); lo = max(lo, d)
    c = ac[lo:hi]; pk = c.max()
    peaks = [j for j in range(1, len(c) - 1) if c[j] > 0.85 * pk and c[j] >= c[j - 1] and c[j] >= c[j + 1]]
    if not peaks: return None
    idx = lo + peaks[0]; a, b, cc = ac[idx - 1], ac[idx], ac[idx + 1]; return SR / (idx + 0.5 * (a - cc) / (a - 2 * b + cc))

class Inst:
    """pitched sample set. File names carry the note; the octave offset of the library is measured once,
    and each zone is fine-tuned to the measured pitch when that is within 0.6 semitone of the name."""
    def __init__(s, pattern, note_re=r"_([A-G]#?)(-?\d)_"):
        fs = sorted(glob.glob(os.path.join(SMP, pattern))); assert fs, pattern
        s.z = []
        for f in fs:
            m = re.search(note_re, os.path.basename(f)); s.z.append([12 * (int(m[2]) + 1) + NAMES[m[1].capitalize()], f])
        f0 = [f0_of(load(f)) for n, f in s.z]
        diffs = [(69 + 12 * np.log2(v / 440) - n) if v else np.nan for (n, f), v in zip(s.z, f0)]
        s.off = int(12 * np.round(np.nanmedian(diffs) / 12)); s.diffs = diffs
        for z, d in zip(s.z, diffs):
            e = (d - s.off + 6) % 12 - 6
            z[0] = z[0] + s.off + (e if abs(e) < 0.6 else 0)
        s.rr = 0
    def zone(s, midi, vel):
        best = min(abs(z[0] - midi) for z in s.z); c = [f for n, f in s.z if abs(n - midi) <= best + 0.35]
        root = next(n for n, f in s.z if f == c[0])
        vl = [f for f in c if ("_v3" in f or "_ff" in f or "_vl3" in f or "loud" in f)]
        vs = [f for f in c if ("_v1" in f or "_mf" in f or "_vl1" in f or "soft" in f)]
        pool = (vl if vel > 0.85 and vl else vs if vel < 0.5 and vs else [f for f in c if f not in vl and f not in vs] or c)
        s.rr += 1; f = pool[s.rr % len(pool)]
        return next(n for n, g in s.z if g == f), f
    def note(s, midi, dur, vel=1.0, rel=0.06, scoop=0.0, vib=0.0, vib_rate=5.5, cents=0.0, bend=(), att=0.004, ring=False):
        """dur in s; scoop = semitones below at the onset; bend = [(time, semitones)] breakpoints"""
        root, f = s.zone(midi, vel); src = load(f)
        up = load_up(f)
        n = int((dur + rel) * SR) if not ring else int(len(src) / 2 ** ((midi - root) / 12))
        t = np.arange(n) / SR; semi = np.full(n, midi - root + cents / 100)
        if scoop: semi -= scoop * np.exp(-t / 0.022)
        if vib: semi += vib * np.clip((t - 0.12) / 0.2, 0, 1) * np.sin(TAU * vib_rate * t)
        if bend: semi += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
        pos = np.cumsum(2 ** (semi / 12)) * 4; pos -= pos[0]
        m = np.searchsorted(pos, len(up) - 2)
        pos = pos[:m]
        y = np.stack([np.interp(pos, np.arange(len(up)), up[:, c]) for c in (0, 1)], 1)
        if not ring:
            k = int(dur * SR)
            if k < len(y): y[k:] *= np.exp(-np.arange(len(y) - k) / SR / (rel / 4))[:, None]
        # level by the loudness of the attack so all zones match
        lvl = np.sqrt(np.mean(y[: int(0.12 * SR)] ** 2)) + 1e-9
        return fade(y / lvl * 0.16 * vel, att, 0.02)

@functools.lru_cache(maxsize=None)
def load_up(f): return signal.resample_poly(load(f), 4, 1, axis=0)


# ------------------------------------------------------------------ synthesis
def kick(f_end=48, f_start=170, ptau=0.024, atau=0.17, click=0.35, g=1.6):
    t = tt(0.42); f = f_end + (f_start - f_end) * np.exp(-t / ptau) + 25 * np.exp(-t / 0.11)
    ph = TAU * np.cumsum(f) / SR
    a = np.minimum(t / 0.001, 1) * np.where(t < 0.045, 1, np.exp(-(t - 0.045) / atau))
    y = np.tanh(g * np.sin(ph) * a) / np.tanh(g)
    c = hp(rng("click").standard_normal(len(t)), 1800) * np.exp(-t / 0.0022)
    return pan(fade(y + click * 0.5 * c, 0.0002, 0.08))

def logbass(m, dur, vel=1.0):
    """bouncing log-drum bass: short knock, round body, saturated so that a phone hears it"""
    t = tt(dur + 0.09); f = hz(m) * 2 ** (4 * np.exp(-t / 0.012) / 12); ph = TAU * np.cumsum(f) / SR
    a = np.minimum(t / 0.003, 1) * np.exp(-t / 0.34) * np.clip((dur + 0.07 - t) / 0.07, 0, 1)
    y = np.sin(ph) + 0.42 * np.sin(2 * ph) * np.exp(-t / 0.10) + 0.25 * np.sin(3 * ph) * np.exp(-t / 0.07) + 0.12 * np.sin(5 * ph) * np.exp(-t / 0.03)
    y = drive(y * a * 1.6, 2.3) + 0.10 * bp(np.tanh(4 * y * a), 250, 900)
    return pan(fade(y, 0.001, 0.02)) * vel

@njit(cache=True)
def svf_lp(x, fc, q):
    y = np.zeros(len(x)); a = 0.0; b = 0.0; k = 1.0 / q
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 18000.0) / 48000.0); a1 = 1 / (1 + g * (g + k)); a2 = g * a1
        v3 = x[i] - b; v1 = a1 * a + a2 * v3; v2 = b + a2 * a + g * a2 * v3
        a = 2 * v1 - a; b = 2 * v2 - b; y[i] = v2
    return y

def polysaw(f, n, phase=0.0):
    dt = np.broadcast_to(f, n) / SR; ph = (np.cumsum(dt) + phase) % 1.0; y = 2 * ph - 1
    m = ph < dt; u = ph[m] / dt[m]; y[m] -= u + u - u * u - 1
    m = ph > 1 - dt; u = (ph[m] - 1) / dt[m]; y[m] -= u * u + u + u + 1
    return y

def synbass(m, dur, vel=1.0, cut=900.0, q=2.2, env=1600.0, etau=0.05, sub=0.75, g=2.0):
    t = tt(dur + 0.02); n = len(t); f = hz(m)
    o = 0.6 * polysaw(f, n) + 0.35 * np.sign(np.sin(TAU * f * 1.004 * t))
    y = svf_lp(o, cut * 0.35 + env * vel * np.exp(-t / etau) + 0.0 * t, q)
    y = drive(y * g * 0.6, 1.8)
    y = hp(y, 90) + sub * np.sin(TAU * f * t)
    a = np.minimum(t / 0.004, 1) * np.clip((dur + 0.012 - t) / 0.014, 0, 1)
    return pan(fade(y * a, 0.001, 0.006)) * vel

def noise_hat(dur, vel, key, lo=6500, hi=10800):
    t = tt(dur * 3); y = bp(rng("hat", key).standard_normal((len(t), 2)), lo, hi, 3)
    return fade(y * np.exp(-t / dur)[:, None], 0.001, 0.005) * vel * 0.5

def snap(vel, key):
    t = tt(0.16); r = rng("snap", key); y = bp(r.standard_normal((len(t), 2)), 1100, 5200, 2)
    e = sum(np.where(t >= d, np.exp(-np.maximum(t - d, 0) / 0.006), 0) for d in (0, 0.009, 0.017)) * 0.5 + np.where(t > 0.02, np.exp(-np.maximum(t - 0.02, 0) / 0.05), 0)
    return fade(y * e[:, None], 0.0003, 0.02) * vel * 0.55

def mosquito(dur, midi, key=1):
    """one brief pass of a mosquito: wing tone with jitter, tuned to the song, left to right, rising into the drop"""
    t = tt(dur); n = len(t); r = rng("mosq", key)
    f = hz(midi) * (1 + 0.011 * smooth_noise(n, 23, r) + 0.004 * smooth_noise(n, 90, r)) * 2 ** (0.7 * (t / dur) ** 2 / 12)
    ph = TAU * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + k) * a for k, a in ((1, 1.0), (2, 0.62), (3, 0.38), (4, 0.2), (5, 0.1), (6, 0.05)))
    y *= 1 + 0.18 * np.sin(TAU * 31 * t) + 0.08 * smooth_noise(n, 55, r)
    y = lp(y, 4200) * np.minimum(1, 0.08 + (t / (dur * 0.86)) ** 2.2) * np.clip((dur - t) / 0.018, 0, 1)
    p = -0.85 + 1.5 * (t / dur); a = (p + 1) * np.pi / 4
    return fade(np.stack([y * np.cos(a), y * np.sin(a)], 1), 0.01, 0.012) / 2.3

def reverb_ir(rt, pre=0.012, lo=250, hi=5200, key=3):
    t = tt(rt); y = rng("ir", key).standard_normal((len(t), 2)) * np.exp(-6.9 * t / rt)[:, None]
    y = lp(hp(y, lo), hi) * np.minimum(1, t / 0.006)[:, None]
    y = np.concatenate([np.zeros((int(pre * SR), 2)), y]); return y / np.sqrt((y ** 2).sum(0))

def convolve(x, ir): return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)


# ------------------------------------------------------------------ buses
class Mix:
    def __init__(s, C):
        s.C = C; s.b = {}; s.log = {}
    def add(s, bus, y, t, gain=1.0, p=None, ev=None, midi=None, dur=None, jitter=0.0):
        if bus not in s.b: s.b[bus] = np.zeros((s.C.n, 2))
        if y.ndim == 1: y = pan(y, p or 0.0)
        elif p is not None: y = pan(y, p)
        if jitter: t = t + float(rng("j", bus, round(t, 4)).normal(0, jitter))
        i = int(round(max(t, 0) * SR)); j = min(i + len(y), s.C.n)
        if j > i: s.b[bus][i:j] += y[: j - i] * gain
        if ev:
            e = dict(t=round(float(max(t, 0)), 4))
            if midi is not None: e["midi"] = int(round(midi))
            if dur is not None: e["dur"] = round(float(dur), 4)
            s.log.setdefault(ev, []).append(e)

def duck_env(n, times, depth_db, rel=0.16, att=0.004):
    """sidechain: gain curve dipping at every kick"""
    g = np.ones(n); d = db(-depth_db); L = int((att + rel) * SR)
    shape = np.concatenate([np.linspace(1, d, int(att * SR)), d + (1 - d) * (0.5 - 0.5 * np.cos(np.pi * np.linspace(0, 1, L - int(att * SR))))])
    for t in times:
        i = int(round((t - att) * SR)); a = max(i, 0); j = min(i + L, n)
        if j > a: g[a:j] = np.minimum(g[a:j], shape[a - i: j - i])
    return g

def compress(x, thr, ratio, att, rel):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    env = _follow(e, np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)))
    gr = db(np.minimum(0, (thr - 20 * np.log10(np.maximum(env, 1e-9))) * (1 - 1 / ratio)))
    return x * (gr[:, None] if x.ndim == 2 else gr)

@njit(cache=True)
def _follow(e, ka, kr):
    o = np.empty(len(e)); v = 0.0
    for i in range(len(e)):
        k = ka if e[i] > v else kr; v = k * v + (1 - k) * e[i]; o[i] = v
    return o

def limit(x, ceil_db=-1.6, look=0.004):
    c = db(ceil_db)
    for _ in range(3):
        up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(1)[: 4 * len(x)].reshape(-1, 4).max(1)
        need = np.minimum(1, c / np.maximum(up, 1e-9)); w = int(look * SR)
        g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w)
        x = x * np.minimum(g, need)[:, None]
    return x

METER = pyln.Meter(SR)
lufs = METER.integrated_loudness
def true_peak(x): return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-12)

def mono_low(x, f=130):
    s = signal.butter(4, f, "high", fs=SR, output="sos")
    m = x.mean(1); sd = signal.sosfilt(s, (x[:, 0] - x[:, 1]) / 2)
    return np.stack([m + sd, m - sd], 1)
