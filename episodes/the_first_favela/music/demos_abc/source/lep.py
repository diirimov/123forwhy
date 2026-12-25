"""Frozen copy. The players of LEPROSY - THE MEDIEVAL CURSE, on top of the house band (syph.py, band.py, samp.py, studio.py).
New here, all real recordings: a ten-string lyre, a bass tagelharpa, a plucked and bowed psaltery, a Renaissance organ, a zither, a choir of twenty singers, small bells, a rope drum, frame drums.
Synthesised: the kick body, the sub sine, three basses, the synth layer under two of the tunes."""
import numpy as np
from syph import *
from syph import _put
import samp as S
from synthcore import osc_saw, osc_pulse, ladder

BIG = lambda x: x if x.ndim == 2 else np.stack([x, x], 1)


def tog(*xs):
    """sounds of different length on top of each other"""
    n = max(len(x) for x in xs); o = np.zeros((n, 2))
    for x in xs: o[: len(x)] += BIG(x)
    return o


# ------------------------------------------------------------------------------------------------ keys and pipes
def org(m, d, v=1., idx=0, regs=(("renf", 0, 1., -.25), ("organ", 0, .5, .3)), rel=.07, chiff=.0):
    """an organ: regs = (bank, semitones, gain, place). Short notes keep the pipe's own speech at the front. stereo"""
    n = int((d + rel + .02) * SR); o = np.zeros((n, 2))
    for bk, up, g, p in regs: y = pan(play(bk, m + up, d, 1., idx, rel, start=.0, att=.003, tilt=False), p); k = min(n, len(y)); o[:k] += g * y[:k]
    if chiff: t = tt(.03); c = bp(rng("chiff", idx).standard_normal(len(t)), 1500, 6000) * np.exp(-t / .006); o[: len(t)] += chiff * .02 * c[:, None]
    return o * 7 * v


# ------------------------------------------------------------------------------------------------ plucked
def lyre(m, d=.3, v=1., idx=0, body=.55, shine=.35, wide=.35, mute=False):
    """a lyre stroked with the nail and with the finger at once (two takes, left and right), the psaltery's wire on top, the bass tagelharpa an octave below. It rings by itself. stereo"""
    d = max(d, .10 if mute else .26); n = int((d + .16) * SR); o = np.zeros((n, 2))
    def add(bk, q, g, p, z=0.): y = pan(play(bk, q, d, v, idx, .14, zone=z, tilt=False), p); k = min(n, len(y)); o[:k] += g * y[:k]
    if mute: add("lyre_m", m, 1., -wide); add("lyre_m", m, .8, wide, 1.)
    else: add("lyre", m, 1., -wide); add("lyre_f", m, .8, wide)
    if shine and m >= 67: add("psal_p", m, shine, wide * .6)
    if body and 38 <= m - 12 <= 67: add("tagel_n", m - 12, body, 0.)
    return o * 7


def tagel(m, d, v=1., idx=0, nail=.5, bend=None):
    """bass tagelharpa, plucked hard: horsehair strings. mono"""
    return (play("tagel", m, d, v, idx, .05, bend, tilt=False) + nail * play("tagel_n", m, d, v, idx + 1, .05, bend, tilt=False)) * 5


def strum(ms, d, v=1., up=False, idx=0, lag=.007, bank="zith", rel=.05):
    """a strummed zither, one string after the other. stereo"""
    n = int((d + rel + .1) * SR); o = np.zeros((n, 2)); q = ms[::-1] if up else ms
    for i, m in enumerate(q): y = pan(play(bank, m, d, v, idx + i, rel, tilt=False), .5 * (2 * i / max(len(q) - 1, 1) - 1)); a = int(i * lag * SR); k = min(n - a, len(y)); o[a:a + k] += y[:k] * (1 - .08 * i)
    return o * 7 / len(ms) ** .5


def bell(m, v=1., idx=0, ring=.5, small=12):
    """a small bell: a tubular bell taken from an octave below and played twice as fast (its whole body shrinks), and a hand chime for the pure note. mono"""
    y = play("tube", m, ring, 1., idx, .25, zone=-small, tilt=False) * .8; z = play("chime", m, ring, 1., idx, .25, zone=-small, tilt=False); k = max(len(y), len(z)); o = np.zeros(k); o[: len(y)] += y; o[: len(z)] += z; t = np.arange(k) / SR; return o * np.exp(-t / (ring * .9)) * 7 * v


# ------------------------------------------------------------------------------------------------ voices
def choir(ms, d, v=1., vow="ah", rel=.09, start=.05, att=.012, idx=0, bite=0.):
    """a section of real singers per note (VocalSet, CC BY 4.0). ms from low to high; the part is chosen by range. stereo"""
    n = int((d + rel + .02) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(ms):
        P = [("chb", -.35)] if m < 52 else [("chb", -.45), ("cht", .4)] if m < 61 else [("cht", .5), ("cha", -.5)] if m < 67 else [("cha", -.6), ("chs", .6)]
        for bk, p in P: y = pan(play(f"{bk}_{vow}", m, d, 1., idx, rel, start=start, att=att, tilt=False), p); k = min(n, len(y)); o[:k] += y[:k] / len(P) ** .5
    o *= 7 / len(ms) ** .5 * v
    if bite: o = drive(o, 1 + bite, .05)
    return o


# ------------------------------------------------------------------------------------------------ winds
def pipe(seg, banks=(("flute_v", 0, 1., 0.), ("rec_t", 0, .55, .25)), rel=.055, idx=0, breath=.05, vib=0., rate=5.2):
    """a wooden pipe, two players in unison. flags: 'c' cut (a flick of the finger from above), 'r' roll (cut and pat on one note), 'u' slide up into it, 'f' falls off, '-' tied to the note before by a slide"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        for j, (bk, o, g, p) in enumerate(banks):
            q = [(0, 0)]
            if "c" in fl: q = [(0, 3), (.026, 3), (.036, 0)]
            if "u" in fl: q = [(0, -2.2), (.07, 0)]
            if "-" in fl and i: q = [(0, float(np.clip(seg[i - 1][2] - m, -5, 5))), (.05, 0)]
            if "r" in fl: b = max(d * .42, .09); q += [(b, 0), (b + .01, 3), (b + .034, 3), (b + .044, 0), (b + .10, 0), (b + .11, -2), (b + .134, -2), (b + .144, 0)]
            if "f" in fl: q += [(d * .6, 0), (d + rel, -2.6)]
            if vib and d > .3: w = np.arange(.16, d, .01); q = [z for z in q if z[0] < .16] + [(float(a), float(vib * min((a - .16) / .2, 1) * np.sin(TAU * rate * a))) for a in w]
            y = play(bk, m + o, d, 1., idx + i + j, rel, sorted(q), .015, .006, tilt=False) * 7
            if d < .2 and j == 0: z = play("flute", m + o, min(d, .12), 1., idx + i, .05, tilt=False) * 7; k = min(len(y), len(z)); y[:k] = y[:k] * np.linspace(.6, 1, k) + .6 * z[:k]
            out.append((y * v * g, t - .010, p))
        if breath: b = tt(.05); out.append((bp(rng("br", idx, i).standard_normal(len(b)), 1800, 7000) * np.exp(-b / .014) * breath * v, t - .012, 0.))
    return out


# ------------------------------------------------------------------------------------------------ synthetic basses (the notes come with their slides: (t, dur, midi, slide-to, vel))
def _pitch(m, to, d, gat, gt, snap=0., st=.012, dip=0.):
    t = tt(d + .03); p = np.full(len(t), float(m))
    if to is not None: s = np.clip((t - gat * d) / max(gt * d, .001), 0, 1); p += (to - m) * s * s * (3 - 2 * s)
    return t, p + snap * np.exp(-t / st)


def rubber(m, d, to=None, v=1., fc=230., env=2600., dec=.085, res=.62, g=2.4, sub=.0, wob=0., rate=9., snap=9., gat=.35, gt=.5):
    """an elastic techno bass: saw and pulse an octave apart, the pitch snaps into place, a resonant filter closes like a mouth; the slide bends the whole string"""
    t, p = _pitch(m, to, d, gat, gt, snap); f = hz(p); x = .62 * osc_saw(f, .1) + .5 * osc_pulse(f, np.full(len(f), .42), .3) + .30 * osc_saw(f * 2 * 1.003, .6)
    c = fc * 2 ** ((p - m) / 24) + env * v * np.exp(-t / dec) + wob * (.5 - .5 * np.cos(TAU * rate * t)); y = ladder(x * .55, np.clip(c, 60, 9000), res, 1.6); y = drive(y, g, .12) * (.6 + .4 * np.exp(-t / .16)); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2); return fade(y, .0015, .003) * v


def oak(m, d, to=None, v=1., g=1.8, dec=.30, knock=.5, gat=.45, gt=.4):
    """a round house bass: four drawbars and a wooden knock"""
    t, p = _pitch(m, to, d, gat, gt, 5., .009); ph = TAU * np.cumsum(hz(p)) / SR; y = np.sin(ph) + .62 * np.sin(2 * ph + .4) * (.45 + .55 * np.exp(-t / .12)) + .42 * np.sin(3 * ph) * np.exp(-t / .10) + .22 * np.sin(4 * ph) * np.exp(-t / .06) + knock * .5 * np.sin(6 * ph) * np.exp(-t / .018)
    y = drive(y * .5 * (.55 + .45 * np.exp(-t / dec)), g, .15); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .022, 0, 1) * np.pi / 2) ** 2); return fade(y, .002, .003) * v


def pumpbass(m, d, to=None, v=1., fc=320., env=2300., dec=.13, res=.30, g=2.1, gat=.5, gt=.35):
    """a festival bass: five detuned saws and a square, short and bright at the front"""
    t, p = _pitch(m, to, d, gat, gt, 4., .010); x = sum(osc_saw(hz(p + c / 100), .17 * i) for i, c in enumerate((-13, -5, 0, 6, 12))) / 5 * 1.5 + .45 * osc_pulse(hz(p), np.full(len(p), .5), .2); y = ladder(x * .5, np.clip(fc + env * v * np.exp(-t / dec), 60, 9000), res, 1.5); y = drive(y, g, .10) * (.7 + .3 * np.exp(-t / .2)); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2); return fade(y, .0015, .003) * v


def play_bass(D, L, fn, bus="synb", **k): [D.add(bus, fn(m, d, to, v, **k), t) for t, d, m, to, v in L]


# ------------------------------------------------------------------------------------------------ small things
def roll(D, bus, bank, b, st, l, n, v0=.3, v1=.95, p=0., pitch=0., g=1.):
    """a drum roll that grows"""
    for i in range(n): u = i / max(n - 1, 1); D.add(bus, S.drum(bank, v0 + (v1 - v0) * u, pitch=pitch) * 10, D.t(b, st + l * i / n) + D.hum(.0012), g * (.45 + .55 * u ** 1.3), p)


def rise(d, seed=0, lo=500, hi=9000, curve=2.2):
    """air that opens: filtered noise whose band climbs"""
    n = int(d * SR); r = rng("rise", seed).standard_normal((n, 2)); u = np.linspace(0, 1, n); k = 12; o = np.zeros((n, 2)); E = np.geomspace(lo, hi, k + 1)
    for i in range(k): c = (i + .5) / k; w = np.exp(-((u - c) / .16) ** 2); o += bp(r, E[i], E[i + 1]) * w[:, None] / (E[i + 1] - E[i]) ** .5
    return fade(o / np.abs(o).max() * (u ** curve)[:, None], .002, .004)


def impact(seed=0, f=46., d=1.1):
    """the low end of a drop: a falling sine under a real bass drum"""
    t = tt(d); return fade(np.sin(TAU * np.cumsum(f + 60 * np.exp(-t / .05)) / SR) * np.exp(-t / (d * .32)), .001, .05)


def bars_of(D, tune, bars, oct_=0, log=None):
    """tune: list of one-bar strings; bars: list of (bar, index)"""
    return lines(D, {b: tune[i] for b, i in bars}, log=log, oct_=oct_)


def tr(txt, k):
    """a written bar, k semitones higher"""
    N = "C C# D D# E F F# G G# A A# B".split(); o = []
    for q in txt.split("|"): f = q.split(); m = nn(f[2]) + k; f[2] = N[m % 12] + str(m // 12 - 1); o.append(" ".join(f))
    return " | ".join(o)


# ------------------------------------------------------------------------------------------------ the desk (syph.mixdown, one process per bus)
_J = {}


def _busjob(b):
    D, T, FX = _J["D"], _J["T"], _J["FX"]; f = FX.get(b, {}); y = floor_(D.bus[b])
    if f.get("hp"): y = hp(y, f["hp"], f.get("hpo", 2))
    if f.get("lp"): y = lp(y, f["lp"])
    for e in f.get("eq", []): y = filt(y, *e)
    if f.get("punch"): y = punch(y, f["punch"], f.get("sus", 0.))
    if f.get("mono"): y = np.repeat(y.mean(1, keepdims=True), 2, 1)
    if f.get("sat"): y = drive(level(y, -16), f["sat"], .08)
    if f.get("soft"): y = level(y, -18); c_ = db(f["soft"]); y = over(y, lambda u: c_ * np.tanh(u / c_))
    if f.get("wide"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; h = hp(m, 450); s = s + f["wide"] * (np.roll(h, 13 * 48) - np.roll(h, 7 * 48)) * .5; y = np.stack([m + s, m - s], 1)
    if f.get("ms"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2 * db(f["ms"]); y = np.stack([m + s, m - s], 1)            # more side, same middle
    return level(y, T[b])


def mixdown(D, T, FX, intro=None, ibars=2, rides=None):
    """T: loudness of every bus (LUFS, gated). FX: hp lp eq punch soft mono wide ms pump(hold, rel) duck=(bus, dB) room plate echo. rides: bus -> [(bar, dB)]"""
    import multiprocessing as mp, os
    n = D.n; pm = lambda d, h=.03, r=.15: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2)); names = [b for b in D.bus if np.abs(D.bus[b]).max() > 0]; _J.update(D=D, T=T, FX=FX); jobs = int(os.environ.get("CENSUS_JOBS", "4"))
    _busjob(names[0])                                                         # compiles the numba parts once, before the fork
    with mp.get_context("fork").Pool(jobs) as p: pre = dict(zip(names, p.map(_busjob, names, 1)))
    def ride(q): r = np.zeros(n); [r.__setitem__(slice(max(int(D.t(b) * SR) - 120, 0), None), g) for b, g in q]; return db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
    for b, y in pre.items():
        f = FX.get(b, {})
        if intro and b in intro: y = y * ride([(0, intro[b]), (ibars, 0.)])
        if rides and b in rides: y = y * ride(rides[b])
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        if f.get("duck"): y = y * duck(pre[f["duck"][0]], f["duck"][1])
        for k, z in (("room", rm), ("plate", pl), ("echo", ec)):
            if f.get(k): z += y * f[k]
        out[b] = y
    d = D.beat * D.__dict__.get("echo", .75); out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.__dict__.get("t60", 1.3), .016, .9, 9, None, 320, 8500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35); return out
