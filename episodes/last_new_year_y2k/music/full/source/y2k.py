"""THE LAST NEW YEAR ON EARTH (Y2K): instruments, mix and master shared by the three previews.

Built on the channel's synth primitives (dsp.py, synthcore.py, frozen copies). Recordings are real and listed in
../samples/README.md: VCSL (CC0) piano, claps, hats, sleigh bells, tambourine, snare, cymbals, glockenspiel; real
sopranos from epic-choir/VocalSet (CC BY 4.0); real people from Google Speech Commands (CC BY 4.0) for the crowd.
No synthesised voices."""
import functools, glob, os, re, zlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
from dsp import SR, filt, compressor_gain, limiter_gain
from synthcore import osc_saw, osc_pulse, ladder, pingpong, chorus

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.normpath(HERE + "/../samples")
VCSL = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
IDIO = VCSL + "/Idiophones/Struck Idiophones"
TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))
M = pyln.Meter(SR)

PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def nn(s):
    g = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s)
    return 12 * (int(g[3]) + 1) + PC[g[1]] + {"#": 1, "b": -1, "": 0}[g[2]]


def ns(s):
    return [nn(x) for x in s.split()]


def bw(x, kind, f, o=2, zero=False):
    s = butter(o, f, kind, fs=SR, output="sos")
    return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)


hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
bp = lambda x, a, b, o=2: bw(x, "band", [a, b], o)
tt = lambda d: np.arange(int(d * SR)) / SR


def st(y, p=0.):
    if y.ndim == 2:
        return y
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5


def ends(y, a=.001, r=.006):
    y = y.copy()
    i, j = max(int(a * SR), 1), min(max(int(r * SR), 1), len(y))
    w = np.linspace(0, 1, i)[:len(y)]
    z = np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    y[:len(w)] *= w if y.ndim == 1 else w[:, None]
    y[-j:] *= z if y.ndim == 1 else z[:, None]
    return y


def gate(n, d, rel):
    t = np.arange(n) / SR
    return np.where(t < d, 1., np.cos(np.clip((t - d) / rel, 0, 1) * np.pi / 2) ** 2)


def over(x, fn, k=4):
    return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[:len(x)]


def drive(x, g):
    return over(x, lambda u: np.tanh(g * u) / np.tanh(g * .8) * .8)


def unit(x, p=1.):
    return x / (np.abs(x).max() + 1e-12) * p


# ====================================================================== clock and score
class Clock:
    """bar 0 begins on the DROP; `up` = beats of the opening before it"""

    def __init__(s, bpm, bars=16, up=8):
        s.bpm, s.beat, s.bars, s.up = bpm, 60 / bpm, bars, up
        s.step = s.beat / 4
        s.bar = 4 * s.beat
        s.drop = up * s.beat
        s.end = s.drop + bars * s.bar
        s.n = int((s.end + 2.) * SR)

    def t(s, bar, step=0.):
        return s.drop + bar * s.bar + step * s.step


class Song:
    def __init__(s, C):
        s.C, s.B, s.LOG, s.KICKS = C, {}, {}, []

    def add(s, bus, y, t, g=1., p=0., ev=None, midi=None, dur=None):
        x = s.B.setdefault(bus, np.zeros((s.C.n, 2)))
        y = st(y, p)
        i = int(round(t * SR))
        if i < 0:
            y, i = y[-i:], 0
        k = min(len(y), s.C.n - i)
        if k > 0:
            x[i:i + k] += g * y[:k]
        if ev:
            e = dict(t=round(float(t), 4))
            if midi is not None:
                e.update(midi=int(midi), dur=round(float(dur), 4))
            s.LOG.setdefault(ev, []).append(e)

    def kick(s, y, t, g=1.):
        s.add("kick", y, t, g, ev="kick")
        s.KICKS.append(t)


# ====================================================================== drums
@functools.lru_cache(None)
def wav(path):
    x, sr = sf.read(path, always_2d=True)
    x = x.mean(1)
    if sr != SR:
        g = int(np.gcd(sr, SR))
        x = resample_poly(x, SR // g, sr // g)
    on = np.where(np.abs(x) > .04 * np.abs(x).max())[0]
    x = x[max(on[0] - 48, 0):]
    return x / (np.abs(x).max() + 1e-9)


@functools.lru_cache(None)
def kick(f=50., punch=190., dec=.13, click=.35, g=2.2, seed=0):
    """clean dance kick: two-stage pitch fall, saturated so its harmonics carry on a phone, short beater click"""
    t = tt(.34)
    fr = f + punch * np.exp(-t / .014) + 55 * np.exp(-t / .055)
    amp = np.where(t < .07, 1., np.exp(-(t - .07) / dec))
    y = drive(np.sin(TAU * np.cumsum(fr) / SR) * amp, g)
    c = bp(rng("click", seed).standard_normal(len(t)), 1800, 7000) * np.exp(-t / .0028)
    return ends(unit(y) + click * unit(c) * .6, .0002, .03)


@functools.lru_cache(None)
def clap(i=0, snap=1.):
    r = rng("clap", i)
    t = tt(.24)
    e = sum(np.where(t >= o, np.exp(-np.maximum(t - o, 0) / .0065), 0) for o in (0, .009, .018)) + .55 * np.where(t >= .024, np.exp(-np.maximum(t - .024, 0) / .060), 0)
    y = unit(bp(r.standard_normal(len(t)) * e, 800, 5200))
    s = wav(IDIO + f"/Claps/Clap_rr{i % 6 + 1}.wav")[:len(t)]
    s = np.pad(s, (0, len(t) - len(s)))
    return ends(unit(.75 * y + .65 * snap * lp(s, 9000)), .0003, .03)


@functools.lru_cache(None)
def snare(i=0, v=4):
    y = wav(VCSL + f"/Membranophones/Struck Membranophones/Snare Drum, Modern 2/Snare3M_HitSN_v{v}_rr{i % 2 + 1}_Mid.wav")[:int(.22 * SR)]
    t = np.arange(len(y)) / SR
    return ends(hp(y, 180) * np.exp(-t / .09), .0003, .02)


@functools.lru_cache(None)
def hat(i=0, open_=False):
    r = rng("hat", i, open_)
    t = tt(.26 if open_ else .08)
    d = .085 if open_ else .018
    m = sum(np.sign(np.sin(TAU * f * 1.62 * r.uniform(.997, 1.003) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = lp(hp(bp(m, 6000, 12500) * 1.2 + .45 * r.standard_normal(len(t)), 6800, 3), 12500, 3)
    y = y * np.exp(-np.maximum(t - (.025 if open_ else 0), 0) / d)
    return ends(unit(y), .0004, .012)


@functools.lru_cache(None)
def shaker(i=0):
    y = wav(IDIO + "/Shaker, Small/Mid_ShakerHighFaster_%s_rr%d.wav" % (("Down", "Up")[i % 2], i // 2 % 2 + 1))[:int(.09 * SR)]
    return ends(lp(hp(y, 4000), 11000), .002, .02)


@functools.lru_cache(None)
def sleigh(i=0):
    n = ["Sleighbells_Hit_rr1_Mid", "Sleighbells_Hit_rr2_Mid", "sleighbell2_hit_2"][i % 3]
    y = wav(IDIO + f"/Sleigh Bells/{n}.wav")[:int(.20 * SR)]
    t = np.arange(len(y)) / SR
    return ends(lp(hp(y, 2500), 11000) * np.exp(-t / .07), .0005, .03)


@functools.lru_cache(None)
def tamb(i=0):
    y = wav(IDIO + f"/Tambourine 1/Tamb1_Hit_v{i % 2 + 1}_rr1_Mid.wav")[:int(.14 * SR)]
    t = np.arange(len(y)) / SR
    return ends(lp(hp(y, 3000), 11500) * np.exp(-t / .05), .0005, .02)


@functools.lru_cache(None)
def crash(v=1):
    y = wav(IDIO + "/Suspended Cymbal 1/susCymb1_hit_f1.wav")[:int(2.4 * SR)]
    t = np.arange(len(y)) / SR
    return ends(lp(hp(y, 600), 11000) * np.exp(-t / .65), .001, .3)


@functools.lru_cache(None)
def tom(m, d=.22):
    t = tt(d)
    f = hz(m) * (1 + .5 * np.exp(-t / .018))
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / (d * .35))
    y += .18 * unit(bp(rng("tom", m).standard_normal(len(t)), 300, 3000)) * np.exp(-t / .012)
    return ends(drive(y, 1.6), .0004, .03)


@functools.lru_cache(None)
def tick(tock=False):
    """a clock mechanism: a dry click and a tiny wooden resonance"""
    t = tt(.05)
    f = 1850. if tock else 2450.
    y = np.sin(TAU * f * t) * np.exp(-t / .006) + .5 * np.sin(TAU * f * 2.0 * t) * np.exp(-t / .003)
    y += .7 * unit(bp(rng("tick", tock).standard_normal(len(t)), 3000, 9000)) * np.exp(-t / .0016)
    return ends(unit(y), .0002, .008)


@functools.lru_cache(None)
def impact(f=46.):
    t = tt(1.1)
    y = np.sin(TAU * np.cumsum(f + 60 * np.exp(-t / .05)) / SR) * np.exp(-t / .3)
    return ends(drive(y, 1.8), .001, .1)


def riser(d, seed="r"):
    """short filtered-noise swell into the drop (no pitch sweep)"""
    t = tt(d)
    u = t / d
    y = rng(seed).standard_normal(len(t))
    y = ladder(y * .5, 500 + 7500 * u ** 2.2, .15, 1.0)
    return ends(unit(hp(y, 350)) * u ** 2, .01, .012)


# ====================================================================== synths
def supersaw(m, d, v=1., cut=6200., a=.004, dec=.16, sus=.62, rel=.07, det=.17, seed=0):
    """vintage seven-saw lead: wide, rounded on top"""
    n = int((d + rel + .02) * SR)
    t = np.arange(n) / SR
    o = np.zeros((n, 2))
    offs = (-1., -.62, -.28, 0., .31, .66, 1.)
    pans = (-.95, .6, -.35, 0., .35, -.6, .95)
    r = rng("ss", m, seed)
    for c, p in zip(offs, pans):
        y = osc_saw(np.full(n, float(hz(m + c * det))), float(r.random()))
        o += st(y, p) * (1. if c == 0 else .72)
    cf = np.clip(cut * (.62 + .38 * np.exp(-t / .12)) * (.75 + .25 * v), 200, 9000)
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .19, cf, .08, 1.0) for c in (0, 1)], 1)
    env = np.clip(t / a, 0, 1) * (sus + (1 - sus) * np.exp(-t / dec)) * gate(n, d, rel)
    return ends(hp(o, 220) * env[:, None], .0008, .004) * v


def pluck(m, d=.18, v=1., base=380., env=4200., dec=.07, res=.22, sq=.45):
    n = int((d + .12) * SR)
    t = np.arange(n) / SR
    f = np.full(n, float(hz(m)))
    x = .6 * osc_saw(f, .13) + sq * osc_pulse(f, np.full(n, .34), .37) + .35 * osc_saw(f * 1.0046, .61)
    y = ladder(x * .45, np.clip(base + env * v * np.exp(-t / dec), 80, 9500), res, 1.3)
    return ends(y * np.exp(-t / (d * .9 + .05)) * gate(n, d + .06, .05), .0012, .01) * v


def square_lead(m, d, v=1., cut=2600., det=.07):
    """the dark electronic answer: two hollow pulses and a saw an octave down, filtered, no distortion"""
    n = int((d + .06) * SR)
    t = np.arange(n) / SR
    pw = .5 + .16 * np.sin(TAU * 3.1 * t)
    y = osc_pulse(np.full(n, float(hz(m - det))), pw, .1) + osc_pulse(np.full(n, float(hz(m + det))), 1 - pw, .55) + .7 * osc_saw(np.full(n, float(hz(m - 12))), .3)
    y = ladder(y * .28, np.clip(500 + cut * (.45 + .55 * np.exp(-t / .09)) * v, 100, 8000), .34, 1.35)
    return ends(y * (.7 + .3 * np.exp(-t / .1)) * gate(n, d, .045), .002, .006) * v


def bell(m, d=.9, v=1., dec=.42, bright=1.):
    """a small mysterious bell: near-harmonic partials (no clangour), a soft strike"""
    t = tt(d)
    f = float(hz(m))
    y = np.zeros(len(t))
    for ratio, a, k in ((1, 1., 1.), (2.0, .46, .65), (3.0, .24 * bright, .42), (4.17, .11 * bright, .22), (5.43, .05 * bright, .13)):
        if f * ratio < 12000:
            y += a * np.sin(TAU * f * ratio * t) * np.exp(-t / (dec * k))
    y += .35 * np.sin(TAU * f * 1.0035 * t) * np.exp(-t / dec)          # a slow shimmer
    y += .10 * unit(bp(rng("bell", m).standard_normal(len(t)), 2500, 7000)) * np.exp(-t / .004)
    return ends(y * .5, .0015, .06) * v


def pad(ms, d, v=1., cut=1500., a=.12, rel=.25, seed=0):
    n = int((d + rel) * SR)
    t = np.arange(n) / SR
    o = np.zeros((n, 2))
    r = rng("pad", tuple(ms), seed)
    for m in ms:
        for c, p in ((-.11, -.85), (0., 0.), (.12, .85)):
            o += st(osc_saw(np.full(n, float(hz(m + c))), float(r.random())), p)
    cf = np.full(n, float(cut))
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .30 / len(ms), cf, .05, 1.0) for c in (0, 1)], 1)
    env = np.sin(np.clip(t / a, 0, 1) * np.pi / 2) ** 2 * gate(n, d, rel)
    return ends(o * env[:, None], .002, .01) * v


def beep(m, d=.04, v=1.):
    """a little computer tone"""
    t = tt(d)
    y = np.sin(TAU * float(hz(m)) * t) + .22 * np.sin(TAU * 3 * float(hz(m)) * t)
    return ends(y * .8, .003, .008) * v


# ---------------------------------------------------------------- basses
def _f(m, n, snap=0., ts=.008):
    t = np.arange(n) / SR
    return t, hz(m + snap * np.exp(-t / ts))


def bass_off(m, d, v=1.):
    """V1: the bouncing 90s off-beat bass: saw and square through a quick filter over a clean sub"""
    n = int((d + .02) * SR)
    t, f = _f(m, n, 3.)
    x = .6 * osc_saw(f, .2) + .5 * osc_pulse(f * 2.003, np.full(n, .5), .4) + .3 * osc_saw(f * 1.006, .7)
    y = ladder(x * .5, np.clip(280 + 2100 * v * np.exp(-t / .055), 60, 6000), .28, 1.5)
    y = drive(y, 1.9) + .62 * np.sin(TAU * np.cumsum(f) / SR)
    return ends(y * (.75 + .25 * np.exp(-t / .08)) * gate(n, d, .018), .0015, .004) * v * .8


def bass_elastic(m, d, v=1.):
    """V2: a rubber string (one sine bends another): the front barks, the body stays round"""
    n = int((d + .025) * SR)
    t, f = _f(m, n, 5., .009)
    ph = TAU * np.cumsum(f) / SR
    I = .7 + 3.1 * v * np.exp(-t / .055)
    y = np.sin(ph + I * np.sin(ph)) + .34 * np.sin(2 * ph + .7 * I * np.sin(ph)) * np.exp(-t / .1)
    y = lp(y, 3200, 1)
    y = drive(y * .62, 2.1) + .55 * np.sin(ph)
    return ends(y * (.7 + .3 * np.exp(-t / .12)) * gate(n, d, .022), .0012, .004) * v * .75


def bass_roll(m, d, v=1.):
    """V3: deep rolling trance bass: a filtered saw that closes on every sixteenth, a round sine under it"""
    n = int((d + .02) * SR)
    t, f = _f(m, n, 1.5)
    x = .65 * osc_saw(f, .1) + .4 * osc_pulse(f, np.full(n, .42), .3) + .28 * osc_saw(f * 2.004, .6)
    y = ladder(x * .55, np.clip(230 + 1500 * v * np.exp(-t / .045), 60, 6000), .22, 1.5)
    y = drive(y, 1.8) + .7 * np.sin(TAU * np.cumsum(f) / SR)
    return ends(y * (.8 + .2 * np.exp(-t / .07)) * gate(n, d, .014), .003, .004) * v * .75


# ====================================================================== sampled instruments
@functools.lru_cache(None)
def _zones(folder, pat):
    z = []
    for p in sorted(glob.glob(folder + "/*.wav")):
        g = re.search(pat, os.path.basename(p))
        if g:
            z.append((nn(g[1]), p))
    return z


def _measure(y, m, lo=.04, hi=.5):
    """the sounding pitch near midi m (library labels can be an octave or some cents off)"""
    s = y[int(lo * SR):int(hi * SR)]
    s = s * np.hanning(len(s))
    N = 1 << 17
    sp = np.abs(np.fft.rfft(s, N))
    best = None
    for o in (-12, 0, 12):
        f = float(hz(m + o))
        a, b = int(f * 2 ** (-.6 / 12) * N / SR), int(f * 2 ** (.6 / 12) * N / SR) + 2
        k = a + int(np.argmax(sp[a:b]))
        sc = sp[k] * (1.25 if o == 0 else 1.)
        if best is None or sc > best[0]:
            al, be, ga = np.log(sp[k - 1:k + 2] + 1e-12)
            best = sc, (k + .5 * (al - ga) / (al - 2 * be + ga)) * SR / N
    return 69 + 12 * np.log2(best[1] / 440)


@functools.lru_cache(None)
def _zone(path, label):
    x, sr = sf.read(path, always_2d=True)
    if sr != SR:
        g = int(np.gcd(sr, SR))
        x = resample_poly(x, SR // g, sr // g, axis=0)
    mono = x.mean(1)
    on = np.where(np.abs(mono) > .03 * np.abs(mono).max())[0][0]
    x = x[max(on - 96, 0):][:int(5 * SR)]
    mono = x.mean(1)
    m = _measure(mono, label)
    x = x / (np.sqrt((mono[:int(.3 * SR)] ** 2).mean()) + 1e-9) * .12
    return x, m


def _repitch(x, semis):
    r = 2 ** (semis / 12)
    n = int(len(x) / r) - 2
    i = np.arange(n) * r
    return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)


PIANO = VCSL + "/Chordophones/Zithers/Grand Piano, Steinway B/Sus"


def piano(m, d, v=1., vel=3, rel=.09, bright=0.):
    zs = [(k, p) for k, p in _zones(PIANO, r"_([A-G]#?\d)_vl%d_" % vel)]
    k, p = min(zs, key=lambda q: abs(q[0] - m))
    x, real = _zone(p, k)
    y = _repitch(x, m - real)
    n = min(int((d + rel) * SR), len(y))
    y = y[:n] * gate(n, min(d, n / SR - rel), rel)[:, None]
    if bright:
        y = y + bright * hp(y, 2200)
    return ends(y, .0008, .01) * v


def glock(m, d=.8, v=1.):
    zs = _zones(IDIO + "/Glockenspiel", r"glock_medium_([A-G]#?\d)_")
    k, p = min(zs, key=lambda q: abs(q[0] + 12 - m))
    x, real = _zone(p, k + 12)
    y = _repitch(x, m - real)[:int(d * SR)]
    t = np.arange(len(y)) / SR
    return ends(lp(y, 10000) * np.exp(-t / .35)[:, None], .0008, .05) * v


@functools.lru_cache(None)
def _choir(name):
    x, sr = sf.read(f"{SAMPLES}/choir/{name}.flac", always_2d=True)
    g = int(np.gcd(sr, SR))
    return resample_poly(x, SR // g, sr // g, axis=0) if sr != SR else x


NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]


def aah(m, d, v=1., dyn="mf", att=.07, rel=.22):
    """real sopranos on an open 'ah' (one sample per whole tone, repitched by at most a semitone)"""
    have = {}
    for p in glob.glob(f"{SAMPLES}/choir/S_ah_{dyn}_*.flac"):
        s = re.search(r"_([A-G]s?)(\d)\.flac", p)
        have[12 * (int(s[2]) + 1) + NAMES.index(s[1])] = os.path.basename(p)[:-5]
    k = min(have, key=lambda q: abs(q - m))
    x = _repitch(_choir(have[k]), m - k)
    on = np.where(np.abs(x).max(1) > .25 * np.abs(x).max())[0][0]
    x = x[on:]          # enter where the vowel already stands open
    n = min(int((d + rel) * SR), len(x))
    t = np.arange(n) / SR
    y = x[:n] * (np.sin(np.clip(t / att, 0, 1) * np.pi / 2) * gate(n, min(d, n / SR - rel), rel))[:, None]
    return ends(hp(y, 250), .002, .01) * v / (np.sqrt((x[:int(.6 * SR)] ** 2).mean()) + 1e-9) * .1


@functools.lru_cache(None)
def shout(k=0):
    """a distant crowd: many real people saying one word together (built by crowd.py)"""
    x, _ = sf.read(f"{SAMPLES}/crowd_{k}.flac", always_2d=True)
    return x


# ====================================================================== desk
@functools.lru_cache(None)
def ir(t60, pre, seed, bright):
    n = int(t60 * 1.2 * SR)
    t = np.arange(n) / SR
    o = []
    for c in (0, 1):
        w = rng("ir", seed, c).standard_normal(n)
        o.append(lp(w, bright, 1) * np.exp(-6.9 * t / t60) * np.clip(t / .008, 0, 1))
    y = np.stack(o, 1)
    y /= np.sqrt((y ** 2).sum(0))
    return np.pad(y, ((int(pre * SR), 0), (0, 0)))


def hall(x, t60=1.5, pre=.02, seed=1, lo=350, hi=8000):
    h = ir(t60, pre, seed, 7000)
    y = np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
    return lp(hp(y, lo), hi)


def kickdip(n, kicks, depth, hold=.02, rel=.14):
    g = np.ones(n)
    k = int((.004 + hold + rel) * SR)
    q = np.arange(k) / SR
    u = np.clip((q - .004 - hold) / rel, 0, 1)
    w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u))
    for t in kicks:
        i = int((t - .004) * SR)
        j = min(k, n - i)
        if j > 0:
            g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]


def side(x, g, f=250):
    m = x.mean(1)
    s = (x[:, 0] - x[:, 1]) / 2
    s = s + (db(g) - 1) * hp(s, f)
    return np.stack([m + s, m - s], 1)


def env(x, a=.008, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    k = 48
    e = e[:len(e) // k * k].reshape(-1, k).max(1)
    o = np.empty(len(e))
    c, ga, gr = 0., np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e):
        c = v + (c - v) * (ga if v > c else gr)
        o[i] = c
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)


def desk(S, spec, t60=1.5):
    """spec: bus -> dict(l = loudness of the bus over its own playing time in the drop, hp, lp, eq, wide,
    dip = sidechain depth, hall, echo = send dB). Buses named 'i_*' play under the narrator and are levelled there."""
    C = S.C
    n = C.n
    intro = slice(0, int(C.drop * SR))
    body = slice(int(C.drop * SR), int((C.drop + 6 * C.bar) * SR))
    O, sends = {}, dict(hall=[], echo=[])
    dips = {}
    for k, x in S.B.items():
        p = spec[k]
        if p.get("hp"):
            x = hp(x, p["hp"])
        if p.get("lp"):
            x = lp(x, p["lp"])
        for b in p.get("eq", ()):
            x = filt(x, *b)
        if p.get("wide"):
            x = side(x, p["wide"])
        seg = x[intro if k.startswith("i_") else body]
        # level on the parts that actually sound, so that a sparse element is not pushed up by its own rests
        e = np.abs(seg).max(1)
        act = seg[env(seg, .002, .25) > .06 * e.max()]
        if len(act) < SR // 2:
            act = np.concatenate([act] * (SR // max(len(act), 1) + 1))
        x = x * db(p["l"] - M.integrated_loudness(act))
        for s in sends:
            if s in p:
                sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips:
                dips[p["dip"]] = kickdip(n, S.KICKS, p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(n, S.KICKS, .55, .02, .18)
    if sends["hall"]:
        O["hall"] = hall(sum(sends["hall"]), t60) * pump
    if sends["echo"]:
        e = sum(sends["echo"])
        O["echo"] = pingpong(hp(e, 500), C.beat * .75, .33, 4200., 500., C.beat * .75) * pump
    return O


def master(x, C, target=-10.8, ceil=-1.8, tone=(("peak", 320, .8, -1.6), ("peak", 3400, .9, -1.0), ("highshelf", 7500, .7, -1.5))):
    """mono bottom, gentle glue, a soft clipper on the drum tips, a true-peak limiter. Levelled on the drop."""
    x = hp(x, 28)
    lo = lp(x, 120, 4)
    x = x - lo + lo.mean(1, keepdims=True)
    for b in tone:
        x = filt(x, *b)
    w = slice(int(C.drop * SR), int(15 * SR))
    g0 = db(-14. - M.integrated_loudness(x[w]))
    g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .02, .12, knee=6.)[:, None]
    c = db(ceil)
    k = 1.

    def clip(u):
        a = np.abs(u)
        e = .72 * c
        return np.sign(u) * np.where(a <= e, a, e + (.99 * c - e) * np.tanh((a - e) / (.99 * c - e)))

    for _ in range(6):
        y = over(x * g * g0 * k, clip)
        lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]
        k *= db(target - M.integrated_loudness((y * lim)[w]))
    y = over(x * g * g0 * k, clip)
    lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]
    return y * lim, dict(gain_db=round(float(20 * np.log10(g0 * k)), 2), limiter_db=round(float(-20 * np.log10(lim[w].min())), 2))
