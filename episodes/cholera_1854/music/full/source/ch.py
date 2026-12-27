"""CHOLERA (1854): the players and the desk shared by the three previews. The scores are v1_waltz.py, v2_blackwater.py, v3_lastdrink.py.
Real recordings: violins, violas, cellos, upright piano, harps, button accordion, glockenspiels, tuba, bassoon, drums, hands. Synthesised: kicks, basses, part of the claps and hats, the comb of the music box, drops of water. No voices of any kind."""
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
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("CHOLERA_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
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
        if 14.985 < t < 15.: t = 15.                                   # the preview is a plain cut at 15.000 s, which lies on the grid: no stroke may start a hair before it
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


def clap(i=0, v=1., hall=1., real=1., snare=.7):
    """hands left, right and in the middle, a noise clap, a dry snare"""
    r = rng("clap", i); u = rms1; t = tt(.26); n = np.zeros(len(t)); B = (0., .0095, .0185, .027)
    for j, b in enumerate(B): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.070 if j == 3 else .0042)) * (1. if j == 3 else .85)
    n = u(hp(bp(n, 850, 8000), 500)); m = [(st(n, 0.), .75, 0), (st(u(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)), (st(u(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)), (st(u(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0), (st(u(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    y = mixin(*m); k = .32; return over(y, lambda q: k * np.tanh(q / k)) * v


def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_); d = .085 if open_ else .022; t = tt(.24 if open_ else .09); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 14000) * 1.3 + .5 * r.standard_normal(len(t)), 14000), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d); q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500); return ends(mixin((rms1(y, .03), .5, 0), (rms1(q, .03), .8, 0)), .0003, .01) * v
def shaker(v=1., i=0): return hp(S.drum("shaker_s", .8, idx=i), 3500) * v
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


# ================================================================ players
_put = lambda y, x, o=0, g=1.: y.__setitem__(slice(o, min(o + len(x), len(y))), y[o:min(o + len(x), len(y))] + x[: max(min(o + len(x), len(y)) - o, 0)] * g)
def _bend(d, frm, to, vib, tin=.05):
    T = np.arange(0, d + .7, .004); p = np.zeros(len(T))
    if frm: q = np.clip((T - .01) / tin, 0, 1); p += frm * (1 - q * q * (3 - 2 * q))
    if to: q = np.clip((T - .5 * d) / max(.35 * d, .03), 0, 1); p += to * q * q * (3 - 2 * q)
    if vib: p += vib * np.clip((T - .12) / .12, 0, 1) * np.sin(TAU * 5.6 * (T - .12))
    return [(float(a), float(c)) for a, c in zip(T, p)] if (frm or to or vib) else None
def violins(m, d, v=1., i=0, frm=None, to=None, solo=1., sec=1., long=0.):
    """staccato violins: one bowed violin in the middle, the section's short bows left and right. (Chosen from thirteen blends: with a solo spiccato or high cellos in it a sound recogniser hears a car horn, with these two it hears violins.) Every stroke rings out by itself"""
    n = int((max(d, .20) + .40) * SR); o = np.zeros((n, 2)); b = _bend(.4, frm and frm - m, to and to - m, 0.)
    def add(y, p, g, at=0): w = st(y, p); k = max(min(n - at, len(w)), 0); o[at:at + k] += g * w[:k]
    add(S.play("violin", m, max(d, .16), 1., i, .24, b, tilt=False), .05, .85 * solo)
    add(S.play("vn_sp", m, .30, 1., i * 2, .20, b, tilt=False), -.7, .5 * sec, 30); add(S.play("vn_sp", m, .30, 1., i * 2 + 1, .20, b, zone=2.2, tilt=False), .7, .5 * sec, 60)
    if long and d > .2: add(S.play("vn_su", m, d, 1., i, .14, b, .25, .03, tilt=False), -.5, long); add(S.play("vn_su", m, d, 1., i + 1, .14, b, .35, .03, zone=2.2, tilt=False), .5, long)
    return o * v
def low_strings(ms, v=1., i=0, d=.26):
    """violas and cellos, short bows, close to the bridge"""
    n = int((d + .18) * SR); o = np.zeros((n, 2))
    for j, m in enumerate(ms): p = (-.45, .45, 0.)[j % 3]; k = "va_sp" if m >= 60 else "vc_sp"; y = np.zeros(n); _put(y, S.play(k, m, d, 1., i + j, .14, tilt=False)); z = np.zeros(n); _put(z, S.play("kc_st", m, d, 1., i + j, .14, tilt=False), 40); o += st(y, p) + .8 * st(z, -.6 * p)
    return o * v / len(ms) ** .5
def bowed(bank, seq, i=0, rel=.14, X=.05, vib=.10):
    """a sung line on bowed strings, one recording per note, sliding from note to note -> [(wave, t)]"""
    out = []
    for k, e in enumerate(seq):
        pr = seq[k - 1] if k and e["t"] - seq[k - 1]["t"] - seq[k - 1]["d"] < .03 and "n" not in e["fl"] else None; T = np.arange(0, e["d"] + rel + .02, .005); y = S.play(bank, e["m"], e["d"], 1., i + k, rel, [(float(a), float(vib * np.clip((a - .15) / .2, 0, 1) * np.sin(TAU * 5.4 * a))) for a in T], start=.18 if pr else .03, att=X if pr else .03, tilt=False, frm=e["m"] + float(np.clip(pr["m"] - e["m"], -4, 4)) if pr else None, glide=.08); out.append((y * e["v"], e["t"]))
    return out
def pizz(m, v=1., i=0, low=0., solo=.45, d=.34):
    """plucked strings: violas, violins, the leader's finger; low = a cello an octave below"""
    n = int((d + .25) * SR); o = np.zeros((n, 2))
    def add(bk, q, g, p, z=0., at=0): y = st(S.play(bk, q, d, 1., i, .22, zone=z, tilt=False), p); k = min(n - at, len(y)); o[at:at + k] += g * y[:k]
    if m >= 50: add("va_pz", m, .8, -.3); add("va_pz", m, .45, .55, 3.2, 110)
    if m >= 57: add("vn_pz", m, .55, .35, 0, 50)
    if m < 57: add("vc_pz", m, .9, .15)
    if solo and m >= 55: add("vsolo_pz", m, solo, 0.)
    if low: add("kc_pz", m - 12, low, .1)
    return o * v
def upright(m, d, v=1., i=0, sour=7., ring=.0, oct=0., rel=.09):
    """an old upright piano (Knight) whose two strings no longer agree: the same key twice, `sour` cents apart, left and right"""
    d = max(d, ring, .07); a = S.play("kpno", m - sour / 200, d, 1., i, rel, tilt=False); b = S.play("kpno", m + sour / 200, d, 1., i, rel, zone=2.2, tilt=False); y = mixin((st(a, -.45), .8, 0), (st(b, .45), .65, 40))
    if oct: y = mixin((y, 1., 0), (st(S.play("kpno", m + 12, d, 1., i, rel, tilt=False), .1), oct, 20))
    return y * v
def harp(m, v=1., i=0, d=.55, nylon=.7, rel=.25):
    """two harps on one string: the concert harp and a small wire-bright folk harp"""
    return mixin((st(S.play("harp", m, d, 1., i, rel, tilt=False), -.3), 1., 0), (st(S.play("fharp", m, d, 1., i, rel, tilt=False), .4), nylon, 60)) * v
def darkpluck(m, d, v=1., i=0, frm=None, to=None, wide=.6):
    """the plucked lead of BLACK WATER: violas and violins plucked hard, a harp under them, a felted synth string that holds the note for a moment, everything an octave deep"""
    D = max(d, .26); b = _bend(D, frm and frm - m, to and to - m, 0.); t = tt(D + .16); f = hz(m + np.interp(t, *zip(*b)) if b else np.full(len(t), float(m)))
    s = sum(osc_saw(f * 2 ** (c / 1200), p) for c, p in ((-7, .1), (6, .43))) * .5 + .5 * osc_pulse(f * .5, np.full(len(t), .42), .2); s = ladder(s * .5, np.clip(420 + 3600 * v * np.exp(-t / .050) + 700 * np.exp(-t / .22), 60, 9000), .22, 1.3); s = rms1(ends(s * np.exp(-t / .19), .001, .06)); P = lambda bk, z=0., k=0: S.play(bk, m, D, 1., i + k, .18, b, zone=z, tilt=False)
    y = [(st(P("va_pz"), -.35), .9, 0), (st(P("vn_pz"), .4), .8, 45), (st(P("vsolo_pz"), 0.), .8, 0), (st(P("fharp"), -wide), .55, 70), (st(P("harp"), wide), .55, 20), (st(s, 0.), .62, 0)]; return mixin(*y) * v
def musicbox(m, v=1., i=0, dec=.42, wood=1., real=.55):
    """a steel comb plucked by pins: three partials of a tine, the click of the pin, the wooden case; blended with a real glockenspiel hit softly"""
    t = tt(1.0); f = float(hz(m)); r = rng("mbox", m); y = sum(a * np.sin(TAU * f * q * t + r.uniform(0, 6)) * np.exp(-t / (dec * k)) for q, a, k in ((1., 1., 1.), (1.0016, .5, 1.25), (2.003, .20, .45), (6.27, .10, .055), (3.01, .05, .2))); y *= np.minimum(t / .0006, 1); c = bp(rng("pin", i % 9).standard_normal(len(t)), 2500, 7000) * np.exp(-t / .0016); b = bp(rng("case", i % 5).standard_normal(len(t)), 380, 900) * np.exp(-t / .012)
    y = rms1(y + .05 * unit(c) + .16 * wood * unit(b)); g = S.play("glock", m, .5, 1., i, .4, tilt=False); return ends(mixin((st(y, -.12), 1., 0), (st(lp(g, 9000, 1), .3), real, 20)), .0003, .05) * v
def accordion(ms, d, v=1., i=0, frm=None, to=None, low=0., musette=.6, att=.006, bell=.25):
    """a button accordion squeezed from the elbow: the reed twice, a few cents apart (musette), a push at the front of every note"""
    ms = [ms] if np.isscalar(ms) else ms; o = []; T = d
    for j, m in enumerate(ms):
        b = _bend(T, frm and frm - m, to and to - m, 0.); a = S.play("acc", m, T, 1., i, .05, b, att=att, tilt=False); c = S.play("acc", m + .09, T, 1., i, .05, b, att=att, zone=2.6, tilt=False); o += [(st(a, -.35 + .2 * j), 1., 0), (st(c, .45 - .2 * j), musette, 130)]
        if low: o.append((st(S.play("acc", m - 12, T, 1., i, .05, b, att=att, tilt=False), 0.), low, 30))
    y = mixin(*o) / len(ms) ** .5; w = np.arange(len(y)) / SR; return y * (.72 + bell * np.exp(-w / .05) + .12 * np.sin(np.pi * np.clip(w / T, 0, 1)))[:, None] * v
def tuba(m, d=.2, v=1., i=0): return S.play("tuba_st", m, max(d, .2), 1., i, .10, tilt=False) * v
def bassoon(m, d=.2, v=1., i=0): return S.play("bsn_st", m, max(d, .2), 1., i, .08, tilt=False) * v
# ---------------------------------------------------------------- small things
def drop(m, v=1., i=0, up=4., dec=.050):
    """a drop that falls into a well: a round blip whose pitch curls up as the bubble closes, tuned to the key"""
    t = tt(.22); f = hz(m) * 2 ** (up / 12 * (1 - np.exp(-t / .035))); p = TAU * np.cumsum(f) / SR; y = np.sin(p) * np.exp(-t / dec) * np.minimum(t / .0015, 1) + .22 * np.sin(2 * p) * np.exp(-t / (dec * .4)); c = bp(rng("drop", i).standard_normal(len(t)), 1800, 6000) * np.exp(-t / .0018); return ends(y + .10 * unit(c), .0004, .03) * v
def kit(name, v=1., i=0, p=0., hp_=0, dec=None, length=None): y = S.drum(name, float(np.clip(.25 + .74 * v, 0, .999)), pitch=p, idx=i, decay=dec, length=length); return (hp(y, hp_) if hp_ else y) * v
def crash(v=1., i=0, dec=.55, p=0.): y = S.drum("crash", .9, idx=i, pitch=p); return rms1(hp(y, 700), .1) * np.exp(-np.arange(len(y)) / SR / dec) * v
def swell(d, v=1., seed=0): n = int(d * SR); r = rng("swell", seed); a = bp(r.standard_normal((n, 2)), 900, 9000); return ends(a / np.abs(a).max() * (np.linspace(0, 1, n) ** 3)[:, None], .002, .004) * v
def stab(ms, d, v=1., bright=3600., dec=.09, base=500., spread=.14):
    """chord stab of a modern club: detuned saws, a filter that closes at once, wide"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.4, .35, 1.)): y = osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i + .31 * j) % 1); o += st(y, (-.9, .5, -.5, .9)[i]) * .5
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .22 / len(ms) ** .5, e, .18, 1.3) for c in (0, 1)], 1); return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.5 + .5 * np.exp(-t / .1)))[:, None], .001, .003) * v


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
def level(x, w):
    """loudness inside the window; a bus that is silent there is measured where it does play"""
    l = loudness(x[w]); return l if np.isfinite(l) and l > -65 else 20 * np.log10(np.sqrt((x[np.abs(x).max(1) > 1e-5] ** 2).mean() * 2) + 1e-9) if np.abs(x).max() > 1e-5 else -20.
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
        x = x * db(p["l"] - level(x, intro if k.startswith("i_") else busy))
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
