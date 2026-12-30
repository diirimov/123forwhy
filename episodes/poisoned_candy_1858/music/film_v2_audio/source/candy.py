"""THE POISONED CANDY (Bradford, 1858), SET 2: the players and the desk shared by the three previews.
The scores are v1_shop.py, v2_waltz.py and v3_sweet.py.

Real recordings: violins, violas, cellos, upright and grand piano, harpsichord, organ pipes, harps, glockenspiel,
tubular bells, choir (epic-choir, from VocalSet, CC BY 4.0), drums, hands. Synthesised: kicks, basses, part of the
claps and hats, the comb of the music box, the fairground whistle, the church bell partials, the clock, the plucked
synth of V3. The desk and several drum voices come from this channel's CHOLERA episode."""
import functools, re, zlib
import numpy as np, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
from dsp import SR, filt, compressor_gain, limiter_gain
from synthcore import osc_saw, osc_pulse, ladder, pingpong

TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))


def bw(x, kind, f, o=2, zero=False):
    s = butter(o, f, kind, fs=SR, output="sos")
    return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)


hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
bp = lambda x, a, b, o=2: bw(x, "band", [a, b], o)


def tt(d):
    return np.arange(int(d * SR)) / SR


def st(y, p=0.):
    """mono -> stereo with constant power pan, p in -1..1"""
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5


def ends(y, a=.0005, r=.004):
    y = y.copy()
    i, j = max(int(a * SR), 1), max(int(r * SR), 1)
    i, j = min(i, len(y)), min(j, len(y))
    w, z = np.linspace(0, 1, i), np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    y[:i] *= w if y.ndim == 1 else w[:, None]
    y[-j:] *= z if y.ndim == 1 else z[:, None]
    return y


def over(x, fn, k=4):
    return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[: len(x)]


def drive(x, g, bias=0.):
    return over(x, lambda u: (np.tanh(g * u + bias) - np.tanh(bias)) / (np.tanh(g * .7 + bias) - np.tanh(bias)) * .7)


def unit(x, p=1.):
    return x / (np.abs(x).max() + 1e-12) * p


def rms1(x, d=.12):
    return x / (np.sqrt((x[: int(d * SR)] ** 2).mean()) + 1e-9) * .1


def mixin(*ys):
    """(signal, gain, offset in samples) ... -> sum"""
    n = max(len(y) + int(o) for y, g, o in ys)
    z = np.zeros((n,) + ys[0][0].shape[1:])
    for y, g, o in ys:
        z[int(o):int(o) + len(y)] += g * y
    return z


# ================================================================ score
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def nn(s):
    g = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s)
    return 12 * (int(g[3]) + 1) + PC[g[1]] + {"#": 1, "b": -1, "": 0}[g[2]]


BEATS_BEFORE_DROP = 8       # FILM V2: exactly two bars under the shorter line (the approved cut had one pick-up beat more)


class Clock:
    """Bar 0 begins on the DROP. Bars -2 and -1 (and the last beat of bar -3) are the opening.
    steps = grid per bar: 16 (sixteenths) or 12 (triplets, the waltz of V2). swing = place of the second
    sixteenth inside its pair (.5 = straight), only on the sixteenth grid."""

    def __init__(s, bpm, bars, steps=16, swing=.5):
        s.bpm, s.bars, s.steps, s.sw = bpm, bars, steps, swing
        s.beat = 60 / bpm
        s.bar = 4 * s.beat
        s.drop = BEATS_BEFORE_DROP * s.beat
        s.end = s.drop + bars * s.bar
        s.n = int((s.end + 2.0) * SR)

    def t(s, bar, x=0.):
        g = bar * s.steps + x
        if s.steps == 12:
            return s.drop + g * s.beat / 3
        e = np.floor(g / 2)
        r = g - 2 * e
        p = r * 2 * s.sw if r <= 1 else 2 * s.sw + (r - 1) * 2 * (1 - s.sw)
        return s.drop + (2 * e + p) * s.beat / 4

    def d(s, bar, x, length):
        return s.t(bar, x + length) - s.t(bar, x)


def line(C, bar, tx):
    """'step length note [strength] [<X5 slides up from X5] | ...' -> list of note dicts"""
    out = []
    for q in tx.split("|"):
        w = q.split()
        if not w:
            continue
        e = dict(s=float(w[0]), l=float(w[1]), m=nn(w[2]), v=1., frm=None, bar=bar)
        e["t"], e["d"] = C.t(bar, e["s"]), C.d(bar, e["s"], e["l"])
        for x in w[3:]:
            if x[0] == "<":
                e["frm"] = nn(x[1:])
            else:
                e["v"] = float(x)
        out.append(e)
    return out


def grid(tx):
    return [(i, int(c) / 9) for i, c in enumerate(tx.replace(" ", "").replace("|", "")) if c != "."]


class Bus(dict):
    def __init__(s, n):
        super().__init__()
        s.n = n
        s.log = {}

    def add(s, name, y, t, g=1., p=None):
        if 14.985 < t < 15.:
            t = 15.                              # the preview is a plain cut at 15.000 s: no stroke starts a hair before it
        if p is not None:
            y = st(y, p)
        x = s.setdefault(name, np.zeros((s.n, 2)))
        i = int(round(t * SR))
        y = y if y.ndim == 2 else np.stack([y, y], 1)
        if i < 0:
            y = y[-i:]
            i = 0
        k = min(len(y), s.n - i)
        if k > 0:
            x[i:i + k] += g * y[:k]

    def note(s, part, t, m, d=0., v=1.):
        """remember a placed note for the cue files"""
        s.log.setdefault(part, []).append([round(float(t), 4), int(m), round(float(d), 4), round(float(v), 2)])

    def hit(s, part, t):
        s.log.setdefault(part, []).append(round(float(t), 4))


# ================================================================ drums
def kick(f1=49., mid=95., knock=300., tm=.024, tk=.006, hold=.050, dec=.070, length=.32, g=1.8, click=.32, wood=.25,
         seed="k"):
    """club drum: a deep sine that falls in two stages, a knock in the chest, a beater click, a trace of a real drum"""
    t = tt(length)
    f = f1 + mid * np.exp(-t / tm) + knock * np.exp(-t / tk) + 1500 * np.exp(-t / .0011)
    y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1., np.exp(-(t - hold) / dec))
    y = drive(y, g, .08)
    r = rng(seed)
    c = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .0020) + .7 * bp(r.standard_normal(len(t)), 900, 3500) * np.exp(-t / .006)
    b = hp(S.drum("kick_r", .98, idx=0)[: len(t)], 500)
    b = np.pad(b, (0, max(len(t) - len(b), 0)))[: len(t)]
    return ends(unit(y) + click * unit(c) * .55 + wood * unit(b) * np.exp(-t / .03), .0002, .02)


def clap(i=0, v=1., real=1., snare=.7):
    """hands left, right and in the middle, a noise clap, a dry snare"""
    r = rng("clap", i)
    t = tt(.26)
    n = np.zeros(len(t))
    for j, b in enumerate((0., .0095, .0185, .027)):
        q = np.maximum(t - b, 0)
        n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.070 if j == 3 else .0042)) * (1. if j == 3 else .85)
    n = rms1(hp(bp(n, 850, 8000), 500))
    m = [(st(n, 0.), .75, 0),
         (st(rms1(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)),
         (st(rms1(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)),
         (st(rms1(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0),
         (st(rms1(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    y = mixin(*m)
    k = .32
    return over(y, lambda q: k * np.tanh(q / k)) * v


def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_)
    d = .085 if open_ else .022
    t = tt(.24 if open_ else .09)
    m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6)))
            for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 13000) * 1.3 + .5 * r.standard_normal(len(t)), 12500), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d)
    q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500)
    return ends(mixin((rms1(y, .03), .5, 0), (lp(rms1(q, .03), 12500), .8, 0)), .0012, .01) * v


def shaker(v=1., i=0):
    return lp(hp(S.drum("shaker_s", .8, idx=i), 3500), 12000) * v


def kit(name, v=1., i=0, p=0., hp_=0, dec=None, length=None):
    y = S.drum(name, float(np.clip(.25 + .74 * v, 0, .999)), pitch=p, idx=i, decay=dec, length=length)
    return (hp(y, hp_) if hp_ else y) * v


def boom(f=46., d=.9, v=1.):
    t = tt(d)
    return ends(np.sin(TAU * np.cumsum(f + 70 * np.exp(-t / .045)) / SR) * np.exp(-t / (d * .33)), .001, .05) * v


def crash(v=1., i=0, dec=.55, p=0.):
    y = S.drum("crash", .9, idx=i, pitch=p)
    return lp(rms1(hp(y, 700), .1), 11000) * np.exp(-np.arange(len(y)) / SR / dec) * v


def tick(v=1., high=True, i=0):
    """the escapement of a mantel clock: a dry click, a small resonance, the wooden case"""
    r = rng("tick", high, i % 5)
    t = tt(.07)
    f = 3050. if high else 2250.
    c = bp(r.standard_normal(len(t)), 1800, 6500) * np.exp(-t / .0016)
    ring = np.sin(TAU * f * t) * np.exp(-t / .0055) + .4 * np.sin(TAU * f * 1.71 * t) * np.exp(-t / .003)
    case = bp(r.standard_normal(len(t)), 600, 1200) * np.exp(-t / .009)
    return ends(unit(c) * .7 + ring * .5 + unit(case) * .35, .0002, .006) * v * .5


# ================================================================ basses
def _curve(m, d, to=None, frm=None, gat=.45, gt=.45, snap=0., ts=.010, gin=.05):
    t = tt(d + .03)
    p = np.full(len(t), float(m))
    if frm is not None:
        q = np.clip(t / gin, 0, 1)
        p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to is not None:
        q = np.clip((t - gat * d) / max(gt * d, .001), 0, 1)
        p += (to - m) * q * q * (3 - 2 * q)
    return t, p + snap * np.exp(-t / ts)


def _gate(y, t, d, r=.018):
    return ends(y * np.where(t < d, 1, np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2), .0012, .003)


def bounce_bass(m, d, v=1., to=None):
    """V1: a springy fairground bass: square and saw through a filter that opens and shuts on every note
    ('bwup'), a clean sine underneath, a little bite for small speakers"""
    t, p = _curve(m, d, to, None, .5, .45, 4., .012)
    f = hz(p)
    x = .55 * osc_pulse(f, np.full(len(f), .46), .1) + .45 * osc_saw(f * 1.004, .55)
    fc = 190 + 1500 * v * (1 - np.exp(-t / .006)) * np.exp(-t / .055) + 260 * np.exp(-t / .25)
    y = ladder(x * .55, np.clip(fc * 2 ** ((p - m) / 24), 60, 9000), .34, 1.5)
    y = drive(y, 2.2, .12) + .62 * np.sin(TAU * np.cumsum(f) / SR) + .10 * np.sin(2 * TAU * np.cumsum(f) / SR) * np.exp(-t / .12)
    return _gate(y * (.70 + .30 * np.exp(-t / .09)), t, d) * v


def roll_bass(m, d, v=1., to=None):
    """V2: a deep rolling house bass: two detuned saws, a low snapping filter, a round sub"""
    t, p = _curve(m, d, to, None, .5, .45, 2., .006)
    f = hz(p)
    x = .5 * osc_saw(f, .2) + .4 * osc_saw(f * 1.0065, .7) + .25 * osc_pulse(f, np.full(len(f), .5), .4)
    fc = 150 + 950 * v * np.exp(-t / .045) + 170 * np.exp(-t / .3)
    y = ladder(x * .5, np.clip(fc, 60, 9000), .28, 1.5)
    y = drive(y, 1.9, .08) + .75 * np.sin(TAU * np.cumsum(f) / SR)
    return _gate(y * (.75 + .25 * np.exp(-t / .1)), t, d, .014) * v


def donk_bass(m, d, v=1., to=None, frm=None):
    """V3: a hollow wooden bounce (two FM pairs an octave apart) with a clean sub"""
    t, p = _curve(m, d, to, frm, .45, .40, 7., .008)
    f = hz(p)
    ph = TAU * np.cumsum(f) / SR
    a = (np.sin(ph + (.5 + 3.4 * v * np.exp(-t / .040)) * np.sin(2 * ph))
         + .55 * np.sin(2 * ph + 1.9 * np.exp(-t / .030) * np.sin(6 * ph)) * np.exp(-t / .085))
    q = ladder(osc_pulse(f, np.full(len(f), .5), .25) * .5, np.clip(240 + 1300 * v * np.exp(-t / .055), 60, 6000), .25, 1.4)
    y = drive(lp(a, 3200, 1) * .5 + .55 * q, 1.9, .12) + .55 * np.sin(ph)
    return _gate(y * (.65 + .35 * np.exp(-t / .12)), t, d, .016) * v


def tuba_bass(m, d, v=1., i=0):
    """SET 2, V1: a fairground tuba: a real staccato tuba with a clean sine under it"""
    D = max(d, .12)
    y = rms1(S.play("tuba_st", m, D, 1., i, .05, tilt=False), .1)
    t = np.arange(len(y)) / SR
    f = hz(m)
    ph = TAU * f * t + 2.5 * np.exp(-t / .02)
    sub = .14 * (np.sin(ph) + .30 * np.sin(2 * ph) * np.exp(-t / .09)) * np.where(t < D, 1., np.cos(np.clip((t - D) / .03, 0, 1) * np.pi / 2) ** 2)
    return ends(drive(y * 1.1 + sub, 1.5, .05), .002, .01) * v


def sub808(m, d, v=1., to=None, frm=None):
    """SET 2, V3: a deep bouncing sine that slides between notes, with just enough harmonics for a phone speaker"""
    t, p = _curve(m, d, to, frm, .40, .50, 9., .014, .07)
    ph = TAU * np.cumsum(hz(p)) / SR
    y = np.sin(ph) + .28 * np.sin(2 * ph) * np.exp(-t / .16) + .16 * np.sin(3 * ph) * np.exp(-t / .06)
    y = drive(y * .8, 2.3, .12) + .35 * np.sin(ph)
    return _gate(y * (.60 + .40 * np.exp(-t / .14)), t, d, .020) * v


# ================================================================ players
def _bend(d, frm=None, vib=0., tin=.07, rate=5.6, vdelay=.10):
    T = np.arange(0, d + .8, .004)
    p = np.zeros(len(T))
    if frm:
        q = np.clip(T / tin, 0, 1)
        p += frm * (1 - q * q * (3 - 2 * q))
    if vib:
        p += vib * np.clip((T - vdelay) / .14, 0, 1) * np.sin(TAU * rate * (T - vdelay))
    return [(float(a), float(c)) for a, c in zip(T, p)] if (frm or vib) else None


def musicbox(m, v=1., i=0, dec=.55, wood=1., real=.40):
    """a steel comb plucked by pins: the tine (a clamped bar rings at 1 : 6.27), the click of the pin, the wooden
    case, and a real glockenspiel played softly behind it"""
    t = tt(1.3)
    f = float(hz(m))
    r = rng("mbox", m)
    d = dec * (1000. / f) ** .35
    y = sum(a * np.sin(TAU * f * q * t + r.uniform(0, 6)) * np.exp(-t / (d * k))
            for q, a, k in ((1., 1., 1.), (1.0014, .42, 1.3), (2.0, .16, .5), (3.01, .05, .25), (6.27, .13, .07))
            if f * q < 15000)
    y *= np.minimum(t / .0006, 1)
    c = bp(rng("pin", i % 9).standard_normal(len(t)), 2500, 7500) * np.exp(-t / .0015)
    b = bp(rng("case", i % 5).standard_normal(len(t)), 380, 950) * np.exp(-t / .011)
    y = rms1(y + .045 * unit(c) + .15 * wood * unit(b))
    g = S.play("glock", m, .6, 1., i, .5, tilt=False)
    return ends(mixin((st(y, -.14), 1., 0), (st(lp(g, 8000, 1), .28), real, 24)), .0003, .06) * v


def carousel(m, d, v=1., i=0, whistle=.24, trem=.20):
    """a fairground organ: two ranks of real pipes (eight foot and four foot), a bright whistle pipe with its puff
    of wind, and the tremulant that makes a barrel organ shiver"""
    d = max(d, .07)
    vib = _bend(d, None, .10, rate=6.6, vdelay=.03)
    a = S.play("ren8", m, d, 1., i, .05, vib, att=.010, tilt=False)
    b = S.play("ren4", m + 12 if m <= 74 else m, d, 1., i, .05, vib, att=.008, tilt=False)
    n = len(a)
    t = np.arange(n) / SR
    f = hz(m) * 2 ** (.10 / 12 * np.sin(TAU * 6.6 * t))
    ph = TAU * np.cumsum(f) / SR
    w = np.sin(ph) + .30 * np.sin(2 * ph) + .16 * np.sin(3 * ph) + .05 * np.sin(5 * ph)
    chiff = bp(rng("chiff", i % 11).standard_normal(n), 1400, 5200) * np.exp(-t / .012)
    air = bp(rng("air", i % 7).standard_normal(n), 900, 4000)
    env = np.clip(t / .009, 0, 1) * np.where(t < d, 1., np.cos(np.clip((t - d) / .045, 0, 1) * np.pi / 2) ** 2)
    w = rms1(w * env + .10 * unit(chiff) + .02 * unit(air) * env)
    y = mixin((st(rms1(a), -.45), .75, 0), (st(rms1(b[:n]), .45), .50, 30), (st(w, .05), whistle, 0))
    tr = 1 + trem * np.sin(TAU * 6.6 * np.arange(len(y)) / SR - 1.2)
    return ends(y * tr[:, None], .001, .01) * v * .8


def pizz(m, v=1., i=0, low=0., solo=.40, d=.34):
    """plucked strings: violas, violins and the leader's finger; low adds cellos an octave down"""
    n = int((d + .25) * SR)
    o = np.zeros((n, 2))

    def add(bk, q, g, p, z=0., at=0):
        y = st(S.play(bk, q, d, 1., i, .22, zone=z, tilt=False), p)
        k = min(n - at, len(y))
        o[at:at + k] += g * y[:k]

    if m >= 55:
        add("va_pz", m, .7, -.35)
        add("vn_pz", m, .7, .40, 0, 50)
        if solo:
            add("vsolo_pz", m, solo, 0.)
    elif m >= 48:
        add("va_pz", m, .8, -.3)
        add("vc_pz", m, .7, .3, 0, 40)
    else:
        add("vc_pz", m, .9, .15)
        add("cb_pz", m, .7, -.15, 0, 40)
    if low:
        add("vc_pz", m - 12, low, .1)
    return o * v


def upright(m, d, v=1., i=0, sour=9., oct_=0., rel=.10):
    """a Victorian upright whose strings no longer agree: the same key twice, `sour` cents apart, left and right"""
    d = max(d, .08)
    a = S.play("kpno", m - sour / 200, d, 1., i, rel, tilt=False)
    b = S.play("kpno", m + sour / 200, d, 1., i, rel, zone=2.2, tilt=False)
    y = mixin((st(a, -.45), .8, 0), (st(b, .45), .68, 45))
    if oct_:
        y = mixin((y, 1., 0), (st(S.play("kpno", m + 12, d, 1., i, rel, tilt=False), .1), oct_, 20))
    return y * v


def grand(m, d, v=1., i=0, rel=.22):
    """the dark piano of V2: a grand, played low and heavy"""
    y = S.play("piano_m", m, max(d, .12), 1., i, rel, tilt=False)
    return st(y, -.1 if m < 50 else .1) * v


def violins_short(m, d, v=1., i=0):
    """staccato violins: the section's short bows left and right, one solo violin biting in the middle"""
    D = max(d, .14)
    n = int((D + .35) * SR)
    o = np.zeros((n, 2))

    def add(y, p, g, at=0):
        w = st(y, p)
        k = max(min(n - at, len(w)), 0)
        o[at:at + k] += g * w[:k]

    add(S.play("vn_sp", m, D + .08, 1., i * 2, .18, tilt=False), -.6, .75, 0)
    add(S.play("vn_sp", m, D + .08, 1., i * 2 + 1, .18, zone=2.2, tilt=False), .6, .75, 50)
    add(S.play("violin", m, D, 1., i, .09, tilt=False), .05, .42, 0)
    if d > .18:                                  # longer strokes get the body of the section's held bows
        add(S.play("vn_su", m, d, 1., i, .12, att=.02, start=.10, tilt=False), -.3, .45, 0)
        add(S.play("vn_su", m, d, 1., i + 1, .12, att=.02, start=.16, zone=2.2, tilt=False), .35, .40, 70)
    return o * v


def violin_sing(m, d, v=1., i=0, frm=None, solo=1., section=.8, vib=.13):
    """the singing violins of V2: a solo violin with a slide into the note and a late vibrato, the section around it"""
    b = _bend(d, frm - m if frm else None, vib, tin=.09, vdelay=.09)
    a = S.play("violin", m, d, 1., i, .10, b, att=.012, tilt=False)
    n = len(a)
    y = [(st(rms1(a, .2), .08), solo, 0)]
    for k, (p, z) in enumerate(((-.62, 0.), (.62, 2.2))):
        s = S.play("vn_su", m, d, 1., i + k, .14, b, .09, .03, zone=z, tilt=False)
        y.append((st(rms1(s, .2), p), section * .75, 40 * k))
    return mixin(*y)[: n + 200] * v


def strings_short(m, v=1., i=0, d=.13):
    """violas or cellos, short bows close to the bridge: the engine of the ostinato"""
    bank = "va_sp" if m >= 55 else "vc_sp"
    a = S.play(bank, m, d, 1., i, .12, tilt=False)
    b = S.play(bank, m, d, 1., i + 1, .12, zone=2.2, tilt=False)
    n = max(len(a), len(b))
    a, b = np.pad(a, (0, n - len(a))), np.pad(b, (0, n - len(b)))
    return (st(a, -.5) + st(b, .5) * .8) * v * .7


def strings_long(m, d, v=1., i=0, att=.05, rel=.16):
    """held violas/cellos for beds and swells"""
    bank = "va_su" if m >= 55 else "vc_su"
    a = S.play(bank, m, d, 1., i, rel, att=att, start=.06, tilt=False)
    b = S.play(bank, m, d, 1., i + 1, rel, att=att, start=.12, zone=2.2, tilt=False)
    return (st(a, -.55) + st(b, .55)) * v * .7


def harpsi(m, d, v=1., i=0, four=.38):
    """a French harpsichord with its four-foot stop drawn"""
    d = max(d, .10)
    a = S.play("hpsi", m, d, 1., i, .12, tilt=False)
    y = [(st(rms1(a), -.3), 1., 0)]
    if four:
        y.append((st(rms1(S.play("hpsi", m + 12, d, 1., i + 1, .12, tilt=False)), .4), four, 35))
    return mixin(*y) * v


def church_bell(m, v=1., i=0, length=3.2):
    """a church bell: the hum an octave under the strike note, the minor-third partial that makes it mournful,
    each partial doubled and slightly apart so that it beats; a tubular bell gives the stroke"""
    t = tt(length)
    f = float(hz(m))
    r = rng("bell", m, i)
    y = np.zeros(len(t))
    for q, a, tau in ((.5, .50, 2.4), (1., .60, 1.7), (1.2, .50, 1.3), (1.5, .22, .9), (2., .85, 1.2), (2.51, .22, .6),
                      (3.01, .16, .45), (4.02, .14, .28)):
        for det, g in ((1., 1.), (1.0021, .55)):
            y += g * a * np.sin(TAU * f * q * det * t + r.uniform(0, 6)) * np.exp(-t / tau)
    y *= np.minimum(t / .002, 1)
    s = bp(r.standard_normal(len(t)), 800, 3000) * np.exp(-t / .008)
    y = rms1(y + .08 * unit(s), .3)
    z = S.play("tube", m, min(length, 2.0), 1., i, .4, tilt=False)
    return ends(mixin((st(y, 0.), 1., 0), (st(rms1(lp(z, 5000), .3), .15), .45, 0)), .001, .25) * v


def rev_bell(m, length, v=1., i=0):
    """a bell running backwards: it grows out of nothing and stops dead where it is placed to end"""
    y = church_bell(m, 1., i, length + .1)[: int(length * SR)][::-1].copy()
    y *= np.linspace(0, 1, len(y))[:, None] ** 1.6
    return ends(y, .01, .004) * v


def tingle(m, v=1., i=0):
    """a small metal bell: a glockenspiel stroke and a finger cymbal"""
    g = S.play("glock", m, .5, 1., i, .35, tilt=False)
    c = hp(S.drum("fcym", .7, idx=i, length=.6, decay=.18), 2500)
    n = max(len(g), len(c))
    g, c = np.pad(g, (0, n - len(g))), np.pad(c, (0, n - len(c)))
    return ends(st(rms1(g), -.25) + .45 * st(rms1(lp(c, 11000)), .35), .0003, .05) * v


def harp_pluck(m, v=1., i=0, d=.5, folk=.7):
    """two harps on one string: the concert harp and a bright little folk harp"""
    a = S.play("harp", m, d, 1., i, .25, tilt=False)
    b = S.play("fharp", m, d, 1., i, .25, tilt=False)
    return mixin((st(rms1(a), -.3), 1., 0), (st(rms1(b), .4), folk, 60)) * v


def choir_ah(ms, d, v=1., i=0, att=.014, rel=.17):
    """a short open 'Ah!' of real sopranos (no words, no hum: only the open vowel, only short)"""
    ys = []
    for j, m in enumerate(ms):
        a = S.play("roys_f", m, d, 1., i + j, rel, att=att, start=.07, tilt=False)
        b = S.play("roys_f", m + .07, d, 1., i + j + 3, rel, att=att, start=.11, zone=2.0, tilt=False)
        n = max(len(a), len(b))
        a, b = np.pad(a, (0, n - len(a))), np.pad(b, (0, n - len(b)))
        ys.append((st(rms1(a, .15), -.55 + .5 * j) + st(rms1(b, .15), .55 - .4 * j), 1., 0))
    return mixin(*ys) * v / len(ms) ** .5


def pluck_lead(m, d, v=1., i=0, frm=None):
    """V3's answering voice: a dark, rubbery synth pluck (saws and a square through a closing filter)"""
    D = max(d, .12)
    t = tt(D + .14)
    f = hz(m) * np.ones(len(t))
    if frm:
        q = np.clip(t / .045, 0, 1)
        f = hz(m + (frm - m) * (1 - q * q * (3 - 2 * q)))
    out = []
    for c, ph in ((-8., .11), (8., .57)):
        x = .6 * osc_saw(f * 2 ** (c / 1200), ph) + .5 * osc_pulse(f * 2 ** (-c / 2400), np.full(len(t), .30), ph * .5)
        x += .35 * osc_pulse(f * .5, np.full(len(t), .5), .3)
        fc = np.clip(380 + 3200 * v * np.exp(-t / .070) + 500 * np.exp(-t / .35), 60, 9000)
        y = ladder(x * .45, fc, .36, 1.4)
        env = np.minimum(t / .002, 1) * (.35 + .65 * np.exp(-t / .16)) * np.where(t < D, 1., np.cos(np.clip((t - D) / .09, 0, 1) * np.pi / 2) ** 2)
        out.append(y * env)
    l, r = out
    return ends(np.stack([rms1(l) + .35 * rms1(r), rms1(r) + .35 * rms1(l)], 1), .0005, .01) * v * .75


def clarinet(m, d, v=1., i=0, frm=None):
    """SET 2, V3's answering voice: a real staccato clarinet, two takes, with a soft hollow synth under it"""
    D = max(d, .14)
    a = S.play("clar_st", m, D, 1., i, .08, tilt=False)
    b = S.play("clar_st", m + .06, D, 1., i + 1, .08, zone=2.2, tilt=False)
    n = max(len(a), len(b))
    a, b = np.pad(a, (0, n - len(a))), np.pad(b, (0, n - len(b)))
    t = np.arange(n) / SR
    f = hz(m) * np.ones(n)
    if frm:
        q = np.clip(t / .05, 0, 1)
        f = hz(m + (frm - m) * (1 - q * q * (3 - 2 * q)))
    ph = TAU * np.cumsum(f) / SR
    w = (np.sin(ph) + .34 * np.sin(3 * ph) * np.exp(-t / .2) + .14 * np.sin(5 * ph) * np.exp(-t / .08))
    w *= np.minimum(t / .006, 1) * np.exp(-t / .5) * np.where(t < D, 1., np.cos(np.clip((t - D) / .07, 0, 1) * np.pi / 2) ** 2)
    return ends(st(rms1(a), -.3) * .75 + st(rms1(b), .3) * .6 + st(rms1(w), 0.) * .5, .001, .02) * v


def psaltery(m, v=1., i=0, d=.5):
    """a plucked psaltery"""
    return st(rms1(S.play("psal_p", m, d, 1., i, .3, tilt=False)), .2) * v


def swell(d, v=1., seed=0):
    """a short breath of air into a downbeat (one beat, never a long riser)"""
    n = int(d * SR)
    r = rng("swell", seed)
    a = bp(r.standard_normal((n, 2)), 900, 8000)
    return ends(a / np.abs(a).max() * (np.linspace(0, 1, n) ** 3)[:, None], .002, .004) * v


# ================================================================ desk
M = pyln.Meter(SR)


@functools.lru_cache(None)
def ir(t60, pre, seed, bright=6500):
    n = int(t60 * 1.25 * SR)
    t = np.arange(n) / SR
    o = []
    for c in (0, 1):
        r = rng("ir", seed, c)
        w = r.standard_normal(n)
        a = lp(w, bright, 1) * np.exp(-6.9 * t / t60) * np.clip(t / .006, 0, 1)
        b = lp(w, 2200, 1) * np.exp(-6.9 * t / (t60 * 1.15)) * np.clip(t / .006, 0, 1)
        o.append(.75 * a + .25 * b)
    y = np.stack(o, 1)
    y /= np.sqrt((y ** 2).sum(0))
    return np.pad(y, ((int(pre * SR), 0), (0, 0)))


def hall(x, t60=1.4, pre=.02, seed=1, lo=300, hi=8000, bright=6500):
    y = np.stack([fftconvolve(x[:, c], ir(t60, pre, seed, bright)[:, c])[: len(x)] for c in (0, 1)], 1)
    return lp(hp(y, lo), hi)


def eq(x, *bands):
    for b in bands:
        x = filt(x, *b)
    return x


def degrit(x, att_db, f0=1700.):
    """take the bow and rosin scrape out of a string layer without touching its notes (the method of the VAMPIRE
    episode): what is neither a sustained partial (median along time) nor a clean attack (median along frequency)
    is turned down above f0"""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = db(-att_db)
    y = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        mag = np.abs(Z) + 1e-12
        H = median_filter(mag, size=(1, 17))
        P = median_filter(mag, size=(17, 1))
        K = np.minimum(np.maximum(H, P), mag)
        g = np.sqrt(K ** 2 + (a * (mag - K)) ** 2) / mag
        w = np.clip((f - f0 * .75) / (f0 * .5), 0, 1)[:, None]
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y


def side(x, g, f=250):
    m = x.mean(1)
    s = (x[:, 0] - x[:, 1]) / 2
    s = s + (db(g) - 1) * hp(s, f)
    return np.stack([m + s, m - s], 1)


def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    k = 48
    e = e[: len(e) // k * k].reshape(-1, k).max(1)
    o = np.empty(len(e))
    c = 0.
    ga, gr = np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e):
        c = v + (c - v) * (ga if v > c else gr)
        o[i] = c
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)


def kickdip(n, kicks, depth, hold=.03, rel=.12):
    """what the kick does to the others: down on the beat, back to 1 in a smooth curve"""
    g = np.ones(n)
    for t in kicks:
        i = int((t - .004) * SR)
        k = int((.004 + hold + rel) * SR)
        q = np.arange(k) / SR
        u = np.clip((q - .004 - hold) / rel, 0, 1)
        w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u))
        j = min(k, n - i)
        if j > 0:
            g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]


def loudness(y):
    return M.integrated_loudness(y if len(y) > .5 * SR else np.concatenate([y] * 3))


def level(x, w):
    """loudness inside the window; a bus that is silent there is measured where it does play"""
    l = loudness(x[w])
    if np.isfinite(l) and l > -65:
        return l
    on = np.abs(x).max(1) > 1e-5
    return 20 * np.log10(np.sqrt((x[on] ** 2).mean() * 2) + 1e-9) if on.any() else -20.


def desk(B, C, spec, kicks, busy):
    """spec: bus -> dict(l = loudness in the drop, or under the narrator for buses that start with 'i_'; hp, lp,
    eq, wide, mono, soft, dip = (depth, hold, release), hall, room, echo = send levels in dB).
    busy = slice of the drop the levels are measured on -> dict of finished buses"""
    O, sends = {}, dict(hall=[], room=[], echo=[])
    intro = slice(int(.02 * SR), int(C.drop * SR))
    dips = {}
    missing = [k for k in B if k not in spec]
    assert not missing, f"buses without a fader: {missing}"
    for k, p in spec.items():
        if k not in B:
            continue
        x = B[k]
        if p.get("hp"):
            x = hp(x, p["hp"], p.get("o", 2))
        if p.get("lp"):
            x = lp(x, p["lp"])
        if p.get("degrit"):
            x = degrit(x, p["degrit"])
        x = eq(x, *p.get("eq", ()))
        if p.get("wide"):
            x = side(x, p["wide"])
        if p.get("mono"):
            q = x.mean(1)
            x = np.stack([q, q], 1)
        x = x * db(p["l"] - level(x, intro if k.startswith("i_") else busy))
        if p.get("soft"):
            c = db(p["l"] + p["soft"])                   # round off the points so that the master does not have to
            x = over(x, lambda u: np.sign(u) * np.where(np.abs(u) < .5 * c, np.abs(u), .5 * c + .5 * c * np.tanh((np.abs(u) - .5 * c) / (.5 * c))))
        for s in sends:
            if s in p:
                sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips:
                dips[p["dip"]] = kickdip(len(x), kicks, *p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(len(next(iter(O.values()))), kicks, .45, .03, .17)
    if sends["hall"]:
        O["hall"] = hall(sum(sends["hall"]), spec["_"].get("t60", 1.6), .024, 1, 380, 8000, 6500) * pump
    if sends["room"]:
        O["room"] = hall(sum(sends["room"]), .45, .004, 2, 260, 9000, 7500)
    if sends["echo"]:
        e = sum(sends["echo"])
        O["echo"] = pingpong(hp(e, 500), C.beat * .75, .32, 4200., 500., C.beat * .75) * pump
    return O


def master(x, C, target=-11.0, ceil=-2.2, n=6, tone=(("peak", 300, .8, -1.), ("highshelf", 7000, .7, -1.5)), z=15.):
    """a decibel of glue, a soft clipper on the drum tips, a last limiter; the bottom is mono.
    The gain is worked out on the drop of the preview."""
    x = hp(x, 28, 4)
    lo = lp(x, 120, 4)
    x = eq(x - lo + lo.mean(1, keepdims=True), *tone)
    w = slice(int(C.drop * SR), int(z * SR))
    g0 = db(-14. - M.integrated_loudness(x[w]))
    g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]
    c = db(ceil)
    k = 1.

    def clip(u):
        a = np.abs(u)
        e = .74 * c
        return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))

    for _ in range(n):
        y = over(x * g * g0 * k, clip)
        lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]
        k *= db(target - M.integrated_loudness((y * lim)[w]))
    y = over(x * g * g0 * k, clip)
    lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]
    pk = np.abs(x * g * g0 * k)[w].max()
    info = dict(gain_db=round(float(20 * np.log10(g0 * k)), 1), glue_db=round(float(-20 * np.log10(g[w].min())), 1),
                clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[w].min())), 2))
    return y * lim, info
