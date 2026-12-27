"""THE SPANISH FLU, second round: a club track made of five things: kick, bass, backbeat, hat, and one singing reed synthesizer. The scores are in v1_reed.py, v2_hypno.py and v3_smile.py.
Everything pitched is synthesised here; the only recordings are a few drum strokes and hands (CC0, ../samples). No voices, no orchestra, no chords."""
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
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("FLU_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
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


# ================================================================ drums
def kick(f1=50., v=1., hold=.165, dec=.024, length=.29, mid=88., knock=260., g=1.5, click=.6, wood=.25, seed="k"):
    """long and round: the pitch is down after 40 ms, then a flat tone that carries until the bass takes over; a dry beater in front"""
    t = tt(length); f = f1 + mid * np.exp(-t / .017) + knock * np.exp(-t / .0045) + 1500 * np.exp(-t / .0010); y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1 - .12 * t / hold, .88 * np.exp(-np.maximum(t - hold, 0) / dec)); y = drive(y, g, .05)
    r = rng(seed); c = hp(r.standard_normal(len(t)), 3000) * np.exp(-t / .0016) + .8 * bp(r.standard_normal(len(t)), 1200, 4500) * np.exp(-t / .005); b = hp(S.drum("kick_r", .98, idx=0)[: len(t)], 700); b = np.pad(b, (0, len(t) - len(b))); return ends(unit(y) + click * unit(c) * .5 + wood * unit(b) * np.exp(-t / .025), .0002, .02) * v


def clap(i=0, v=1., snare=.45, length=.15):
    """crisp and clean: four short bursts of filtered noise like the old drum machines, a pair of real hands, a dry snare inside"""
    r = rng("clap", i); t = tt(length + .03); n = np.zeros(len(t))
    for j, b in enumerate((0., .009, .018, .026)): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.045 if j == 3 else .0035)) * (1. if j == 3 else .8)
    n = rms1(bp(n, 950, 5200, 1)); c = rms1(hp(S.drum("clap_g", .92, idx=i), 600)); d = rms1(hp(S.drum("clap_1", .99, idx=i), 600)); a = rms1(hp(S.drum("sn", .98, idx=i, length=.16), 170)); y = mixin((st(n), 1., 0), (st(c, -.6), .45, 300), (st(d, .6), .45, 520), (st(a), snare, 0)); k = .34; return ends(over(y, lambda q: k * np.tanh(q / k)), .0003, .02) * v


def hat(v=1., i=0, open_=True, dec=.075):
    """one open hat on every off-beat: machine metal and a real cymbal, no hiss after it"""
    r = rng("hat", i % 5, open_); t = tt(.20 if open_ else .05); m = sum(np.sign(np.sin(TAU * f * 1.68 * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6; y = hp(lp(bp(m, 6000, 13000) * 1.2 + .45 * r.standard_normal(len(t)), 13500), 6500, 3); q = hp(S.drum("hh_o" if open_ else "hh_c", .8, length=.18 if open_ else .05, idx=i % 3), 5200)
    y = mixin((rms1(y, .03), .7, 0), (rms1(q, .03), .6, 0)); return ends(y * np.exp(-np.arange(len(y)) / SR / (dec if open_ else .012)), .0004, .01) * v
def shaker(v=1., i=0): return hp(S.drum("shaker_s", .8, idx=i), 4000) * v
def tick(v=1., f=2400., d=.012): t = tt(.05); return ends(np.sin(TAU * f * t) * np.exp(-t / d), .0004, .01) * v
def tok(v=1., f=620., d=.022): t = tt(.09); return ends(np.sin(TAU * np.cumsum(f * (1 + .5 * np.exp(-t / .004))) / SR) * np.exp(-t / d), .0004, .01) * v
def splash(v=1.): t = tt(1.1); r = rng("cr"); return ends(np.stack([hp(r.standard_normal(len(t)), 5000) for _ in (0, 1)], 1) * (np.exp(-t / .16))[:, None], .001, .1) * .12 * v
def lift(d, v=1.):
    """a short breath of noise that opens into the drop"""
    n = int(d * SR); u = np.arange(n) / n; r = rng("lift"); o = np.stack([r.standard_normal(n) for _ in (0, 1)], 1); lo = hp(lp(o, 3500), 900); hi = hp(o, 5000); return ends((lo * (1 - u)[:, None] + hi * u[:, None]) * (u ** 2.2)[:, None], .01, .004) * .1 * v


# ================================================================ bass
def rubber(m, d, v=1., frm=None, to=None, bark=1.7, body=.55, tau=.05, snap=3.5):
    """deep, round, elastic: a sine that is bent by itself for a moment (the 'b' of bounce), a warm second and third harmonic, no distortion. frm / to: the string is pulled from or to another note"""
    t = tt(d + .025); p = np.full(len(t), float(m))
    if frm is not None: q = np.clip(t / .055, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to is not None: q = np.clip((t - .45 * d) / (.45 * d), 0, 1); p += (to - m) * q * q * (3 - 2 * q)
    p += snap * np.exp(-t / .008); ph = TAU * np.cumsum(hz(p)) / SR; I = .35 + bark * v * np.exp(-t / tau); y = np.sin(ph + I * np.sin(ph)) + body * (.7 * np.sin(2 * ph) + .42 * np.sin(3 * ph) * np.exp(-t / .16) + .2 * np.sin(4 * ph) * np.exp(-t / .07)); y = lp(y, 1500, 1); y = over(y, lambda u: np.tanh(1.1 * u)) + .45 * np.sin(ph)
    a = np.clip(t / .004, 0, 1); e = np.where(t < d, 1., np.cos(np.clip((t - d) / .022, 0, 1) * np.pi / 2) ** 2); return y * a * e * (.82 + .18 * np.exp(-t / .1)) * v * .6


# ================================================================ the reed
def _glide(seq, tau, n, t0, slide=.62, gate=.55, carry=0., scoop=.62):
    """one voice, one line: the pitch never jumps. A tied note is reached by portamento, a free one is scooped from just below; '<X5' = pulled up from X5, '>X5' = bends away at the end, '/' = a long slide from the note before, 'k' = clipped short (gate), '~' = vibrato; carry = how much a free note still remembers the one before (an old mono synth glides even over a gap)"""
    p = np.zeros(n); lv = np.zeros(n); op = np.zeros(n); ac = np.zeros(n); vb = np.zeros(n); last = None; k = np.arange(n) / SR
    for i, e in enumerate(seq):
        nx = seq[i + 1] if i + 1 < len(seq) else None; tied = nx is not None and nx["t"] - e["t"] - e["d"] < .012 and "k" not in e["fl"]; a = int((e["t"] - t0) * SR); b = int((nx["t"] - t0) * SR) if nx is not None else n; u = k[a:b] - k[a]; m = e["m"]; legato = last is not None and e["t"] - last[1] < .012
        start = e["frm"] if e["frm"] is not None else last[0] if legato or "/" in e["fl"] and last is not None else m - .6 if last is None else m - .6 + carry * (last[0] - m + .6); L = min(slide * e["d"], .30) if "/" in e["fl"] else min(scoop * e["d"], .24) if e["frm"] is not None else None
        if L: q = np.clip(u / L, 0, 1); x = m + (start - m) * (1 - q * q * (3 - 2 * q))
        else: x = m + (start - m) * np.exp(-u / tau)
        if e["to"] is not None: q = np.clip((u - .62 * e["d"]) / (.38 * e["d"]), 0, 1); x = x + (e["to"] - m) * q * q
        p[a:b] = x; g = e["d"] * (gate if "k" in e["fl"] else .94); base = .60 if legato else 0.; w = base + (1 - base) * np.clip(u / (.014 if legato else .006), 0, 1) ** .8; w = w * (.88 + .12 * np.exp(-u / .12))
        if not tied: w = w * np.where(u < g, 1., np.exp(-np.maximum(u - g, 0) / .010))
        lv[a:b] = w * e["v"]; ac[a:b] = np.exp(-u / .055) * e["v"]; op[a:b] = np.clip(u / .07, 0, 1) * np.exp(-np.maximum(u - .15, 0) / .35)
        if "~" in e["fl"]: vb[a:b] = np.clip((u - .16) / .15, 0, 1)
        last = (e["to"] if e["to"] is not None else m, e["t"] + e["d"] if tied else e["t"] + g)
    return p, lv, op, ac, vb


def reed(seq, duty=.5, nasal=.35, tau=.016, bright=1., octave=.35, vib=.24, rate=5.6, mouth=(620., 1050.), breath=.02, wide=.07, lowcut=130., sub=0., slide=.62, gate=.55, carry=0.):
    """the singer of all three tracks: an electronic reed. A hollow square wave (odd overtones only, like a clarinet), a narrow pulse for the nose, a mouth that opens on every accent, a little breath, a second reed an octave above. -> stereo wave, time of its first sample"""
    t0 = seq[0]["t"] - .004; n = int((seq[-1]["t"] + seq[-1]["d"] - t0 + .12) * SR); p, lv, op, ac, vb = _glide(seq, tau, n, t0, slide, gate, carry); t = np.arange(n) / SR; p = p + vib * vb * np.sin(TAU * rate * t); out = np.zeros((n, 2)); lv = bw(lv, "low", 90, 1, True).clip(0)
    for j, (c, pan, g) in enumerate(((0., 0., 1.), (-wide, -.8, .33), (wide, .8, .33))):
        f = hz(p + c); x = osc_pulse(f, duty + .012 * np.sin(TAU * .7 * t + j), (.13 * j) % 1) + nasal * osc_pulse(f, .22 + .03 * op, (.31 * j) % 1)
        if octave: x = x + octave * osc_pulse(2 * f, np.full(n, .5), (.17 * j) % 1)
        if sub: x = x + sub * osc_pulse(.5 * f, np.full(n, .5), (.07 * j) % 1)
        fc = np.clip((700 + 2.9 * f + 1500 * ac + 500 * op) * bright, 200, 9000); y = ladder(x * .35, fc, .16, 1.15); a = eq(y, ("peak", mouth[0], 1.5, 6.), ("peak", 2300, 1.2, 1.)); b = eq(y, ("peak", mouth[1], 1.5, 7.5), ("peak", 1650, 2.2, -3.), ("peak", 2700, 1.4, 4.)); y = a * (1 - op) + b * op; out += st(y * lv, pan) * g
    nz = bp(rng("breath").standard_normal(n), 2200, 7500, 1) * lv * (.5 + ac); out = out + st(nz, 0.) * breath; return hp(over(out, lambda u: np.tanh(1.2 * u) / 1.2), lowcut), t0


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
        x = x * db(p["l"] - loudness(x[intro if k.startswith("i_") else busy]))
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
