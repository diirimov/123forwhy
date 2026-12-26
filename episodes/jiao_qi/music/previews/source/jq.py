"""JIAO QI: the instruments, the singers and the desk shared by the three previews. The scores are in v1_dynasty.py, v2_curse.py and v3_nightmare.py.
Real recordings: guzheng, dan tranh (its Vietnamese sister), strumstick, flute (turned into a dizi by a buzzing membrane), women's choir (VocalSet, forte takes: their 'Aaah' is the open one), gongs, cymbals, drums, wood.
Synthesised: kicks, basses, part of the claps and hats, chord stabs."""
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
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("JIAO_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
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
def kick(f1=47., mid=95., knock=300., tm=.024, tk=.006, hold=.055, dec=.060, length=.32, g=1.7, click=.30, wood=.25, seed="k"):
    """a club drum: deep sine that falls in two stages, a knock in the chest, a beater, a trace of a real drum"""
    t = tt(length); f = f1 + mid * np.exp(-t / tm) + knock * np.exp(-t / tk) + 1500 * np.exp(-t / .0011); y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1., np.exp(-(t - hold) / dec)); y = drive(y, g, .08)
    r = rng(seed); c = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .0020) + .7 * bp(r.standard_normal(len(t)), 900, 3500) * np.exp(-t / .006); b = hp(S.drum("kick_r", .98, idx=0)[: len(t)], 500); b = np.pad(b, (0, len(t) - len(b))); return ends(unit(y) + click * unit(c) * .55 + wood * unit(b) * np.exp(-t / .03), .0002, .02)


def clap(i=0, v=1., hall=1., real=1., snare=.7, bang=0.):
    """hands left, right and in the middle, a noise clap, a dry snare; bang = the bamboo clapper of the opera"""
    r = rng("clap", i); u = rms1; t = tt(.26); n = np.zeros(len(t)); B = (0., .0095, .0185, .027)
    for j, b in enumerate(B): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.070 if j == 3 else .0042)) * (1. if j == 3 else .85)
    n = u(hp(bp(n, 850, 8000), 500)); m = [(st(n, 0.), .75, 0), (st(u(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)), (st(u(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)), (st(u(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0), (st(u(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    if bang: m.append((st(u(bangzi(1., i)), .1), bang, 0))
    y = mixin(*m); k = .32; return over(y, lambda q: k * np.tanh(q / k)) * v


def bangzi(v=1., i=0, p=4): y = S.drum("wood_f", .95, pitch=p, idx=i); return y * np.exp(-np.arange(len(y)) / SR / .035) * v
def muyu(v=1., i=0, p=5): a = S.drum("log_h", .9, pitch=p, idx=i, decay=.055); b = S.drum("wood", .5, pitch=p - 6, idx=i, decay=.02); return mixin((a, 1., 0), (b, .35, 0)) * v
def tanggu(v=1., i=0, p=0., length=.45):
    """the big drum of the temple: ox hide struck with a stick, a body that falls a little in pitch"""
    a = S.drum("tang_t", min(.99, .3 + .7 * v), pitch=p - 2, idx=i, length=length); b = S.drum("tang", min(.99, .3 + .7 * v), pitch=p + 7, idx=i, length=length); t = tt(length); f = 92 * 2 ** (p / 12) * (1 + .35 * np.exp(-t / .018)); s = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .11); c = S.drum("clap_1", .4, pitch=-7, idx=i, decay=.008)
    return ends(mixin((a, 1., 0), (hp(b, 90), .8, 0), (s, .16, 0), (hp(c, 1200), .35, 0)), .0003, .02) * v
def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_); d = .085 if open_ else .022; t = tt(.24 if open_ else .09); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 14000) * 1.3 + .5 * r.standard_normal(len(t)), 14000), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d); q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500); return ends(mixin((rms1(y, .03), .5, 0), (rms1(q, .03), .8, 0)), .0003, .01) * v
def _gong(): S.USED.setdefault(("kit", "gong"), set()).add(len(S.takes("gong")[0])); return S.takes("gong")[1][0]
def _curl(x, p, c, tau, length): n = int(length * SR); t = np.arange(n) / SR; q = p + c * np.exp(-t / tau); return ends(S.interp(x, 1 + np.cumsum(2 ** (q / 12)) - 2 ** (q[0] / 12)), .0005, .15 * length)
def xiaoluo(v=1., i=0, p=7, length=.9):
    """the small gong of the opera with a hand cymbal on it: its pitch curls upward a little (more, and a listener network hears a siren)"""
    y = _curl(_gong(), p, -.7, .06, length); y = y * np.exp(-np.arange(len(y)) / SR / .30); return mixin((rms1(hp(y, 160), .1), .75, 0), (bo(1., i, 3.5, .40), .8, 0)) * v
def daluo(v=1., p=0, length=2.8):
    """the big gong, left to ring; its pitch sinks"""
    y = _curl(_gong(), p, .5, .20, length); return rms1(hp(y, 90), .2) * np.exp(-np.arange(len(y)) / SR / (length * .40)) * v
def bo(v=1., i=0, p=2., length=.34): return ends(rms1(hp(S.drum("bo", .9, pitch=p, idx=i, length=length), 500), .08), .0004, .1) * v
def shaker(v=1., i=0): return hp(S.drum("shaker_s", .8, idx=i), 3500) * v
def crash(v=1., p=2.): y = S.drum("bo_l", .9, pitch=p); return rms1(hp(y, 700), .1) * np.exp(-np.arange(len(y)) / SR / .55) * v
def boom(f=46., d=.9, v=1.): t = tt(d); return ends(np.sin(TAU * np.cumsum(f + 70 * np.exp(-t / .045)) / SR) * np.exp(-t / (d * .33)), .001, .05) * v


# ================================================================ basses: (midi, seconds, slide to)
def _curve(m, d, to, frm=None, gat=.45, gt=.45, snap=0., ts=.010, gin=.05):
    t = tt(d + .03); p = np.full(len(t), float(m))
    if frm is not None: q = np.clip(t / gin, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to is not None: q = np.clip((t - gat * d) / max(gt * d, .001), 0, 1); p += (to - m) * q * q * (3 - 2 * q)
    return t, p + snap * np.exp(-t / ts)
def _gate(y, t, d, r=.020): return ends(y * np.where(t < d, 1, np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2), .0012, .003)
def elastic(m, d, to=None, frm=None, v=1., idx=2.9, tau=.070, floor=.55, sub=.85, g=1.9):
    """V1: a rubber string. One sine bends another (FM): the front barks, the body stays round, the pitch stretches from note to note"""
    t, p = _curve(m, d, to, frm, .40, .52, 5., .009, .06); ph = TAU * np.cumsum(hz(p)) / SR; I = floor + idx * v * np.exp(-t / tau); y = np.sin(ph + I * np.sin(ph)) + .30 * np.sin(2 * ph + .6 * I * np.sin(ph)) * np.exp(-t / .12); y = lp(y, 2600, 1); y = drive(y * .6, g, .10) + sub * .55 * np.sin(ph); return _gate(y * (.72 + .28 * np.exp(-t / .16)), t, d) * v
def roller(m, d, to=None, frm=None, v=1., fc=230., env=1500., dec=.036, res=.32, g=2.1, sub=.75):
    """V2: the engine of a rolling bass: saw and square through a filter that snaps shut on every sixteenth, a clean sine below"""
    t, p = _curve(m, d, to, frm, .45, .45, 3., .006); f = hz(p); x = .62 * osc_saw(f, .1) + .42 * osc_pulse(f, np.full(len(f), .44), .3) + .22 * osc_saw(f * 2.006, .6); y = ladder(x * .55, np.clip(fc * 2 ** ((p - m) / 24) + env * v * np.exp(-t / dec) + 160 * np.exp(-t / .2), 60, 9000), res, 1.6)
    y = drive(y, g, .10) + sub * .42 * np.sin(TAU * np.cumsum(f) / SR); return _gate(y * (.7 + .3 * np.exp(-t / .1)), t, d, .012) * v
def donk(m, d, to=None, frm=None, v=1., g=2.0, sub=.8, bark=3.6):
    """V3: a festival donk: a hollow, wooden bounce (two FM pairs an octave apart), square shoulders, a clean sub"""
    t, p = _curve(m, d, to, frm, .45, .40, 7., .008); f = hz(p); ph = TAU * np.cumsum(f) / SR; a = np.sin(ph + (.5 + bark * v * np.exp(-t / .045)) * np.sin(2 * ph)) + .55 * np.sin(2 * ph + 1.9 * np.exp(-t / .030) * np.sin(6 * ph)) * np.exp(-t / .085); q = ladder(osc_pulse(f, np.full(len(f), .5), .25) * .5, np.clip(260 + 1300 * v * np.exp(-t / .06), 60, 6000), .25, 1.4)
    y = drive(lp(a, 3200, 1) * .5 + .55 * q, g, .12) + sub * .5 * np.sin(ph); return _gate(y * (.65 + .35 * np.exp(-t / .13)), t, d, .016) * v


# ================================================================ plucked strings
def _bend(d, frm, to, vib, tin=.055, up=.5):
    b = []; T = np.arange(0, d + .7, .004); p = np.zeros(len(T))
    if frm: q = np.clip((T - .018) / tin, 0, 1); p += frm * (1 - q * q * (3 - 2 * q))
    if to: q = np.clip((T - up * d) / max(.35 * d, .03), 0, 1); p += to * q * q * (3 - 2 * q)
    if vib: p += vib * np.clip((T - .13) / .12, 0, 1) * np.sin(TAU * 5.7 * (T - .13))
    return [(float(a), float(c)) for a, c in zip(T, p)] if (frm or to or vib) else None
def nail(i=0, f=(2600, 7500), dec=.0032): t = tt(.03); return ends(unit(bp(rng("nail", i).standard_normal(len(t)), *f) * np.exp(-t / dec)), .0002, .004)
def zheng(m, d, v=1., i=0, frm=None, to=None, vib=0., ring=.42, wide=.55, shine=.42, bite=.5, low=0.):
    """the lead: a real guzheng in the middle (a dan tranh above F5, where the guzheng recordings are not clean), two other takes of the dan tranh left and right, the octave above it for light, the horn nail on the string. The left hand presses the string (slides, vibrato)"""
    D = max(d, ring); b = _bend(D, frm and frm - m, to and to - m, vib); P = lambda k, n, z=0.: S.play(k, n, D, 1., i, .13, b, tilt=False, zone=z); y = [(st(P("gz" if m <= 77 else "dt_v", m)), 1., 0), (st(P("dt_ff", m), -.75), wide, 90), (st(P("dt", m, .8), .75), wide, 230)]
    if m + 12 <= 86: y.append((st(P("dt_ff", m + 12), .3), shine * .55, 40)); y.append((st(P("dt", m + 12, -.8), -.3), shine * .45, 130))
    else: y.append((st(P("dt", m - 12), .2), shine * .6, 60))              # the top notes get a body from below instead
    if low: y.append((st(P("gz", m - 12)), low, 20))
    y = mixin(*y); n = st(nail(i), 0.) * .055 * bite; y[: len(n)] += n; return y * v


def pipa(m, d, v=1., i=0, frm=None, to=None, ring=.20, wide=.35):
    """the lute with frets: a dan tranh struck near the bridge through a pear-shaped body, a real fretted string (strumstick) inside, the nail in front; short. (A modelled string was tried: a listener network took it for a cowbell)"""
    D = max(d, ring); b = _bend(D, frm and frm - m, to and to - m, 0); a = eq(hp(S.play("dt", m, D, 1., i, .07, b, tilt=False), 200), ("peak", 1300, 1., 4.), ("peak", 2900, 1., 4.)); y = [(st(a, -.1), 1., 0), (st(S.play("strum", min(m, 83), D, 1., i, .06, b, tilt=False), wide), .45, 0)]; y = mixin(*y); n = st(nail(i, (3000, 9000), .0022)) * .05; y[: len(n)] += n; return y * v
def lunzhi(m, d, v=1., i=0, frm=None, to=None, swell=.25):
    """the five-finger roll that lets a plucked string sing: a real tremolo (dan tranh); slides are pressed into the string"""
    D = d; T = np.arange(0, D + .12, .004); p = np.zeros(len(T))
    if frm: q = np.clip((T - .02) / .13, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to: q = np.clip((T - .5 * D) / (.45 * D), 0, 1); p += (to - m) * q * q * (3 - 2 * q)
    y = S.play("dt_tr", m, D, 1., i, .08, list(zip(T, p)), tilt=False); w = np.arange(len(y)) / SR / D; e = np.sqrt(lp(y ** 2, 5, 1).clip(0)) + 1e-5; y = y * np.clip((np.percentile(e, 70) / e) ** .7, .5, 2.2); return hp(y, 180) * (1 - swell + swell * np.sin(np.pi * np.clip(w, 0, 1))) * v
def sweep(add, notes, t0, t1, v0=.35, v1=.9, p0=-.7, p1=.7, curve=1.):
    """guayin: the hand runs over all the strings"""
    for k, m in enumerate(notes): u = k / (len(notes) - 1); y = mixin((S.play("gz", m, .5, 1., k, .2, tilt=False), .7, 0), (S.play("dt", m, .5, 1., k, .2, tilt=False), .6, 40)); add(st(y, p0 + (p1 - p0) * u), t0 + (t1 - t0) * u ** curve, v0 + (v1 - v0) * u)
def stab(ms, d, v=1., bright=3600., dec=.09, base=500., spread=.14):
    """chord stab of a modern club: detuned saws, a filter that closes at once, wide"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.4, .35, 1.)): y = osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i + .31 * j) % 1); o += st(y, (-.9, .5, -.5, .9)[i]) * .5
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .22 / len(ms) ** .5, e, .18, 1.3) for c in (0, 1)], 1); return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.5 + .5 * np.exp(-t / .1)))[:, None], .001, .003) * v


# ================================================================ wind, bow, voices
def _legato(bank, seq, rel=.09, glide=.07, start=.10, X=.045, idx=0, maxs=5., att=.02, vib=0., rate=5.6, fall=0., zone=0.):
    """one recording per note, each sliding in from the note before; -> wave, offset of its first sample"""
    n = int((max(e["t"] + e["d"] for e in seq) - seq[0]["t"] + rel + .2) * SR); y = np.zeros(n); t0 = seq[0]["t"]
    for i, e in enumerate(seq):
        pr = seq[i - 1] if i else None; nx = seq[i + 1] if i + 1 < len(seq) else None; tied = pr is not None and e["t"] - pr["t"] - pr["d"] < .02; on = nx is not None and nx["t"] - e["t"] - e["d"] < .02; frm = e["frm"] if e["frm"] is not None else pr["m"] if tied else None
        if frm is not None: frm = e["m"] + float(np.clip(frm - e["m"], -maxs, maxs))
        lead = X if tied else 0.; D = e["d"] + lead; T = np.arange(0, D + rel + .02, .005); b = np.zeros(len(T))
        if vib: b += vib * np.clip((T - .16) / .18, 0, 1) * np.sin(TAU * rate * T)
        if e["to"] is not None: q = np.clip((T - .55 * D) / (.4 * D), 0, 1); b += (e["to"] - e["m"]) * q * q * (3 - 2 * q)
        if fall and not on: b -= fall * np.clip((T - D) / rel, 0, 1)
        z = S.play(bank, e["m"], D, 1., idx + i, X if on else rel, list(zip(T, b)), start=start if tied or start < .05 else .02, att=X if tied else att, tilt=False, frm=frm, glide=glide if e["frm"] is None else max(glide, .11), zone=zone); o = int((e["t"] - lead - t0) * SR); a = max(o, 0); z = z[a - o:]; z = z[: n - a]; y[a:a + len(z)] += z * e["v"]
    return y
def dizi(seq, idx=0, buzz=.55, breath=.05, vib=.22, grace=True):
    """the bamboo flute: a real flute, quick grace notes from above, and the rice-paper membrane that rattles with every wave"""
    q = []
    for e in seq:
        if grace and "g" in e["fl"]: k = min(.045, e["d"] * .3); up = {**e, "m": e["m"] + 2, "d": k, "v": e["v"] * .8, "to": None, "frm": e["frm"]}; q += [up, {**e, "t": e["t"] + k, "d": e["d"] - k, "frm": None}]
        else: q.append(e)
    y = _legato("flute_v", q, .08, .035, .16, .022, idx, 4., .010, vib); e = np.sqrt(lp(y ** 2, 40, 1).clip(0)) + 1e-6; u = y / (e.max() + 1e-9); r = over(u, lambda x: np.maximum(np.abs(np.tanh(2.6 * x + .35)) - .18, 0) * np.sign(x)); r = bp(r, 2600, 8500, 1); n = bp(rng("dizi", idx).standard_normal(len(y)), 1800, 7000, 1) * e; return y + buzz * r * e.max() * .55 + breath * n
AH = dict(rel=.22, held=.45, enter=.22)
def aah(part, m, d, v=1., rec=0, frm=None, on=False, att=.03, rel=.22, swell=.12, slide=2.5, glide=.07, dyn="f", enter=None, to=None):
    """one group of real women on one note, 'Aaah': the recording is entered where the vowel already stands open, so nothing hums in front of it"""
    bk = f"roy{part.lower()}_{dyn}"; z = sorted((q[0] for q in S.bank(bk)), key=lambda q: abs(q - m))[rec]; X = .06; lead = X if frm is not None else 0.; D = lead + d; f = m + float(np.clip(frm - m, -slide, slide)) if frm is not None else None; b = None
    if to is not None: T = np.arange(0, D + rel + .02, .01); q = np.clip((T - lead - .35 * d) / (.55 * d), 0, 1); b = list(zip(T, (to - m) * q * q * (3 - 2 * q)))
    y = S.play(bk, m, D, 1., 0, X if on else rel, b, start=AH["held"] if frm is not None else (AH["enter"] if enter is None else enter), att=0., zone=z - m, tilt=False, frm=f, glide=glide); w = np.arange(len(y)) / SR; a = X if frm is not None else att; u = np.clip((w - lead) / max(d, .05), 0, 1); return y * np.sin(np.pi / 2 * np.clip(w / a, 0, 1)) * (1 - swell + swell * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1))) * v, lead
def women(add, seq, part="S", places=((1., -.45, 0.), (.9, .45, .011)), dyn=("mf", "f"), **k):
    """a section: two groups, a soft and a strong recording, left and right (together they are heard as a choir; the strong one keeps the vowel open); tied notes melt into each other, 'n' = sung anew"""
    for j, (g, p, late) in enumerate(places):
        for i, e in enumerate(seq):
            pr = seq[i - 1] if i else None; nx = seq[i + 1] if i + 1 < len(seq) else None; tie = lambda a, c: a is not None and c is not None and "n" not in c["fl"] and c["t"] - a["t"] - a["d"] < .03; y, h = aah(part, e["m"], e["d"], e["v"], 0, e["frm"] if e["frm"] is not None else pr["m"] if tie(pr, e) else None, tie(e, nx), to=e["to"], dyn=dyn[j], **k); add(st(y, p), e["t"] - h + late, g)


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
