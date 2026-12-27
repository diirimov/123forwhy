"""The desk shared by the three NODDING SYNDROME previews: grid, note lines, buses, effects, mix and master.
Taken from the channel's approved JIAO QI / SCROFULA builds; it holds no music. The instruments are in nod.py, the scores in v1_cursed.py, v2_uncontrollable.py, v3_village.py."""
import functools, os, re, zlib
import numpy as np, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
from dsp import SR, filt, compressor_gain, limiter_gain
from synthcore import osc_saw, osc_pulse, ladder, pingpong
TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))
def bw(x, k, f, o=2, zero=False): s = butter(o, f, k, fs=SR, output="sos"); return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
bp = lambda x, a, b, o=2: bw(x, "band", [a, b], o)
def tt(d): return np.arange(int(d * SR)) / SR
def st(y, p=0.): a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5
def ends(y, a=.0005, r=.004):
    y = y.copy(); i, j = max(int(a * SR), 1), max(int(r * SR), 1); j = min(j, len(y)); w = np.linspace(0, 1, i); z = np.cos(np.linspace(0, np.pi / 2, j)) ** 2; y[:i] *= w if y.ndim == 1 else w[:, None]; y[-j:] *= z if y.ndim == 1 else z[:, None]; return y
def over(x, fn, k=4): return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[: len(x)]
def drive(x, g, bias=0.): return over(x, lambda u: (np.tanh(g * u + bias) - np.tanh(bias)) / (np.tanh(g * .7 + bias) - np.tanh(bias)) * .7)
def unit(x, p=1.): return x / (np.abs(x).max() + 1e-12) * p
def rms1(x, d=.12): return x / (np.sqrt((x[: int(d * SR)] ** 2).mean()) + 1e-9) * .1
def mixin(*ys):
    n = max(len(y) + int(o) for y, g, o in ys); z = np.zeros((n,) + ys[0][0].shape[1:])
    for y, g, o in ys: z[int(o):int(o) + len(y)] += g * y
    return z


# ================================================================ score
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nn(s): g = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s); return 12 * (int(g[3]) + 1) + PC[g[1]] + {"#": 1, "b": -1, "": 0}[g[2]]
def ns(s): return [nn(x) for x in s.split()]
class Clock:
    """bar 0 begins on the DROP; `up` beats of opening before it; swing = where the second sixteenth of a pair falls (.5 = straight)"""
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("NOD_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
    def t(s, bar, x=0.):
        g = bar * 16 + x; e = np.floor(g / 2); r = g - 2 * e; p = r * 2 * s.sw if r <= 1 else 2 * s.sw + (r - 1) * 2 * (1 - s.sw); return s.drop + (2 * e + p) * s.beat / 4
    def d(s, bar, x, l): return s.t(bar, x + l) - s.t(bar, x)
def line(C, bar, tx):
    """'step length note [strength] [<X5 slides up from X5] [>X5 slides on to X5] [~ vibrato] [g grace note] [n sung anew]' | ... -> list of dicts"""
    o = []
    for q in tx.split("|"):
        w = q.split()
        if not w: continue
        e = dict(s=float(w[0]), l=float(w[1]), m=nn(w[2]), v=1., frm=None, to=None, fl="", bar=bar); e["t"], e["d"] = C.t(bar, e["s"]), C.d(bar, e["s"], e["l"])
        for x in w[3:]:
            if x[0] == "<": e["frm"] = nn(x[1:])
            elif x[0] == ">": e["to"] = nn(x[1:])
            elif x[0].isdigit() or x[0] == ".": e["v"] = float(x)
            else: e["fl"] += x
        o.append(e)
    return o
def grid(tx): return [(i, int(c) / 9) for i, c in enumerate(tx.replace(" ", "").replace("|", "")) if c != "."]
class Bus(dict):
    def __init__(s, n): super().__init__(); s.n = n
    def add(s, name, y, t, g=1., p=None):
        if p is not None: y = st(y, p)
        x = s.setdefault(name, np.zeros((s.n, 2))); i = int(round(t * SR)); y = y if y.ndim == 2 else np.stack([y, y], 1)
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), s.n - i)
        if k > 0: x[i:i + k] += g * y[:k]


def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_); d = .085 if open_ else .022; t = tt(.24 if open_ else .09); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 14000) * 1.3 + .5 * r.standard_normal(len(t)), 14000), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d); q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500); return ends(mixin((rms1(y, .03), .5, 0), (rms1(q, .03), .8, 0)), .0003, .01) * v
def boom(f=46., d=.9, v=1.): t = tt(d); return ends(np.sin(TAU * np.cumsum(f + 70 * np.exp(-t / .045)) / SR) * np.exp(-t / (d * .33)), .001, .05) * v


def _curve(m, d, to, frm=None, gat=.45, gt=.45, snap=0., ts=.010, gin=.05):
    t = tt(d + .03); p = np.full(len(t), float(m))
    if frm is not None: q = np.clip(t / gin, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to is not None: q = np.clip((t - gat * d) / max(gt * d, .001), 0, 1); p += (to - m) * q * q * (3 - 2 * q)
    return t, p + snap * np.exp(-t / ts)
def _gate(y, t, d, r=.020): return ends(y * np.where(t < d, 1, np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2), .0012, .003)
# ================================================================ desk
M = pyln.Meter(SR)
@functools.lru_cache(None)
def ir(t60, pre, seed, bright=6500):
    n = int(t60 * 1.25 * SR); t = np.arange(n) / SR; o = []
    for c in (0, 1): r = rng("ir", seed, c); w = r.standard_normal(n); a = lp(w, bright, 1) * np.exp(-6.9 * t / t60) * np.clip(t / .006, 0, 1); b = lp(w, 2200, 1) * np.exp(-6.9 * t / (t60 * 1.15)) * np.clip(t / .006, 0, 1); o.append(.75 * a + .25 * b)
    y = np.stack(o, 1); y /= np.sqrt((y ** 2).sum(0)); return np.pad(y, ((int(pre * SR), 0), (0, 0)))
def hall(x, t60=1.4, pre=.02, seed=1, lo=300, hi=8000, bright=6500): y = np.stack([fftconvolve(x[:, c], ir(t60, pre, seed, bright)[:, c])[: len(x)] for c in (0, 1)], 1); return lp(hp(y, lo), hi)
def eq(x, *bands):
    for b in bands: x = filt(x, *b)
    return x
def side(x, g, f=250): m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; s = s + (db(g) - 1) * hp(s, f); return np.stack([m + s, m - s], 1)
def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = 48; e = e[: len(e) // k * k].reshape(-1, k).max(1); o = np.empty(len(e)); c = 0.; ga, gr = np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e): c = v + (c - v) * (ga if v > c else gr); o[i] = c
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)
def kickdip(n, kicks, depth, hold=.03, rel=.12):
    """what the kick does to the others: 0 on the beat, back to 1 in a smooth curve"""
    g = np.ones(n)
    for t in kicks:
        i = int((t - .004) * SR); k = int((.004 + hold + rel) * SR); q = np.arange(k) / SR; u = np.clip((q - .004 - hold) / rel, 0, 1); w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u)); j = min(k, n - i)
        if j > 0: g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]
def make_room(x, band, key, f, most, ref):
    """x steps back by at most `most` dB inside `band` while `key` sounds there"""
    k = env(bw(key, "band", f, 2, True), .006, .12); k = np.clip(k / (np.percentile(k[ref], 80) + 1e-9), 0, 1); part = bw(x, "band", band, 1, True); return x - part * (1 - db(-most * k))[:, None]
def loudness(y): return M.integrated_loudness(y if len(y) > .5 * SR else np.concatenate([y] * 3))
def desk(B, C, spec, kicks, busy):
    """spec: bus -> dict(l = loudness in the drop, or under the narrator for buses that start with 'i_'; hp, lp, eq, wide, dip = (depth, hold, release), hall, room, echo = sends in dB). `busy` = slice of the drop the levels are measured on -> dict of finished buses"""
    O, sends = {}, dict(hall=[], room=[], echo=[]); intro = slice(int(.02 * SR), int(C.drop * SR)); dips = {}
    for k, p in spec.items():
        if k not in B: continue
        x = B[k]
        if p.get("hp"): x = hp(x, p["hp"], p.get("o", 2))
        if p.get("lp"): x = lp(x, p["lp"])
        x = eq(x, *p.get("eq", ()))
        if p.get("wide"): x = side(x, p["wide"])
        if p.get("mono"): q = x.mean(1); x = np.stack([q, q], 1)
        x = x * db(p["l"] - loudness(x if p.get("late") else x[intro if k.startswith("i_") else busy]))   # late = a layer that only comes in after the preview
        if p.get("soft"): c = db(p["l"] + p["soft"]); x = over(x, lambda u: np.sign(u) * np.where(np.abs(u) < .5 * c, np.abs(u), .5 * c + .5 * c * np.tanh((np.abs(u) - .5 * c) / (.5 * c))))          # the points of the plucks rounded off, so that the master does not have to
        for s in sends:
            if s in p: sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips: dips[p["dip"]] = kickdip(len(x), kicks, *p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(len(next(iter(O.values()))), kicks, .5, .03, .17)
    if sends["hall"]: O["hall"] = hall(sum(sends["hall"]), spec["_"].get("t60", 1.6), .024, 1, 380, 8500, 7000) * pump
    if sends["room"]: O["room"] = hall(sum(sends["room"]), .45, .004, 2, 260, 9500, 8000)
    if sends["echo"]: e = sum(sends["echo"]); O["echo"] = pingpong(hp(e, 500), C.beat * .75, .34, 4200., 500., C.beat * .75) * pump
    return O


def master(x, C, target=-11.0, ceil=-2.4, n=6, tone=(("peak", 300, .8, -1.), ("highshelf", 6500, .7, -1.5)), z=15.):
    """glue of a decibel, a soft clipper on the drum tips, a last limiter; the bottom is mono. Worked out on the drop of the preview"""
    x = hp(x, 26); lo = lp(x, 120, 4); x = eq(x - lo + lo.mean(1, keepdims=True), *tone); w = slice(int(C.drop * SR), int(z * SR)); g0 = db(-14. - M.integrated_loudness(x[w])); g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]; c = db(ceil); k = 1.
    def clip(u): a = np.abs(u); e = .74 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    for _ in range(n): y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; k *= db(target - M.integrated_loudness((y * lim)[w]))
    y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; pk = np.abs(x * g * g0 * k)[w].max(); return y * lim, dict(gain_db=round(float(20 * np.log10(g0 * k)), 1), glue_db=round(float(-20 * np.log10(g[w].min())), 1), clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[w].min())), 2))
