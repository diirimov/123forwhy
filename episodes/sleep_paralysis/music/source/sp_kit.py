"""SLEEP PARALYSIS: the sounds that are new in this episode. Everything else is the house engine, unchanged.

HUMAN  breath() / ha() / ooh() play REAL recordings (samples/human, provenance in samples/README.md). The house rule
       stands: no synthesised voices.
SLOTS  whisper_slot() is where a spoken whisper belongs. If samples/elevenlabs/<take>.wav exists it is used, trimmed
       and levelled; if not, the slot is held by a two-puff real breath with the rhythm of the words. No word is faked.
"""
import os, glob, functools
import numpy as np
import soundfile as sf
import av_kit as A
import gw_inst as GW
import kz_inst as K
import kz2_inst as Z
import samples as S
import instruments as I
from dsp import SR, butter, filt, db

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "samples")
USED_SLOTS = []


@functools.lru_cache(maxsize=None)
def _load(p):
    x, sr = sf.read(p, always_2d=True)
    x = x.mean(1)
    if sr != SR:
        from scipy.signal import resample_poly
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g)
    return x / (np.abs(x).max() + 1e-9)


def _rate(y, semis):
    if not semis:
        return y.copy()
    r = 2 ** (semis / 12)
    return np.interp(np.arange(int(len(y) / r)) * r, np.arange(len(y)), y)


def _fade(y, fo=.02, fi=.002):
    y = y.copy()
    a, b = min(int(fi * SR), len(y) // 3), min(int(fo * SR), len(y) // 2)
    y[:a] *= np.linspace(0, 1, a)
    y[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


def attack(y, frac=.45):
    e = np.convolve(np.abs(y), np.ones(192) / 192, "same")
    return int(np.argmax(e > frac * e.max())) / SR


def breath(name, vel=1.0, length=None, pitch=0.0, rev=False, hp=300, air=3.0, tight=None):
    y = _rate(_load(f"{ROOT}/human/{name}.wav"), pitch)
    if tight:                                              # percussion: start on the attack, fast decay
        y = y[max(0, int((attack(y) - .006) * SR)):]
        y = y * np.exp(-np.arange(len(y)) / SR / tight)
    if length:
        y = y[:int(length * SR)]
    if rev:
        y = y[::-1]
    y = filt(butter(y, "high", hp), "peak", 5200, .8, air)  # the browser recordings stop at 8 kHz: a little air back
    y = _fade(y, .012 if rev else .03, .02 if rev else .002)
    return y / (np.abs(y).max() + 1e-9) * vel


def near(y, side):
    return A.near(y, side)


def travel(y, p0, p1):
    """a breath that crosses the head from p0 to p1 (-1 left .. +1 right), equal power"""
    p = np.linspace(p0, p1, len(y))
    th = (p + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)], 1) * 1.2


def ha(k, midi, vel=1.0, drive=2.2, length=.2):
    """a real male laugh syllable slowed far down (F3 to A2 and below) with warm saturation: the shadow's voice"""
    f0 = {1: 172, 2: 173, 3: 177, 4: 161}[k]
    y = _rate(_load(f"{ROOT}/human/ha{k}.wav"), midi - (69 + 12 * np.log2(f0 / 440)))[:int(length * SR)]
    y = np.tanh(drive * y / np.abs(y).max()) / np.tanh(drive)
    y = butter(filt(y, "peak", 900, .8, 3), "low", 4200)
    return _fade(y, .03) * vel


def ooh(midi, dur, vel=1.0, glide_from=None):
    """a real woman holding a soft open vowel on C4, played as an instrument (within a fourth of her own pitch)"""
    x = _load(f"{ROOT}/human/ooh_c4.wav")
    n = int((dur + .12) * SR)
    t = np.arange(n) / SR
    m = np.full(n, midi - 60.48)
    if glide_from is not None:
        m = m + (glide_from - midi) * np.exp(-t / .03)
    m = m + .16 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .15) / .2, 0, 1)
    pos = np.cumsum(2 ** (m / 12)) + .1 * SR
    y = np.interp(np.minimum(pos, len(x) - 2), np.arange(len(x)), x)
    e = np.minimum(t / .035, 1) * np.where(t < dur, 1, np.exp(-(t - dur) / .03))
    return _fade(butter(butter(y * e, "high", 160), "low", 5200), .02) * vel


def whisper_slot(take, idx=0, vel=1.0, length=.62, gap=.22):
    """-> (audio, seconds from its start to the first attack)"""
    fs = sorted(glob.glob(f"{ROOT}/elevenlabs/{take}*.wav"))
    USED_SLOTS.append((take, bool(fs)))
    if fs:
        y = _load(fs[idx % len(fs)])
        on = np.where(np.abs(y) > db(-34))[0]
        y = _fade(butter(y[max(0, on[0] - 480):on[-1] + 960], "high", 160), .04)
        return y / np.abs(y).max() * vel, min(attack(y), .12)
    n = int((gap + .3) * SR)
    y = np.zeros(n)
    for t, nm, v, L in ((0, f"puff{1 + idx % 6}", .75, .2), (gap, f"puff{1 + (idx + 3) % 6}", 1.0, .26)):
        p = breath(nm, v, L, tight=.09)
        i = int(t * SR)
        y[i:i + len(p)] += p[:n - i]
    return y / np.abs(y).max() * vel, .006


# ------------------------------------------------------------------------------------------------ instruments
def bedpluck(m, dur, vel=1.0, cents=11.0, seed=0):
    """V1 lead: kalimba tines, two copies mistuned apart (left flat, right sharp), a lute-stop harpsichord attack and
    a soft synth body an octave below. Stereo."""
    r = np.random.default_rng(seed)
    c = cents * r.uniform(.85, 1.15) / 100
    d = max(dur, .16)
    L, R = GW.kalimba(m - c, d, vel), GW.kalimba(m + c, d, vel)
    mid = A.lute(m, d, vel * .55)
    low = K.pluck(m - 12, d * .9, vel * .45, bright=.8, decay=.15)
    n = max(map(len, (L, R, mid, low)))
    o = np.zeros((n, 2))
    o[:len(L), 0] += L; o[:len(L), 1] += .35 * L
    o[:len(R), 1] += R; o[:len(R), 0] += .35 * R
    pk = np.abs(o).max()
    for y in (mid, low):
        o[:len(y)] += (y / (np.abs(y).max() + 1e-9) * .32 * pk)[:, None]
    return o


def mbox(m, dur, vel=1.0, seed=0, sour=-14.0):
    """V3 lead: a small music box. Real glockenspiel bars damped short plus kalimba tines an octave down; a second comb
    tooth sits a few cents away so each note beats slowly, and the cylinder runs slightly uneven."""
    r = np.random.default_rng(seed)
    w = r.uniform(-4, 4) / 100
    d = max(dur, .3)
    g = S.tuned("glock", m + w, 1.0, length=d + .15)
    g = g * np.exp(-np.arange(len(g)) / SR / .22)            # finger-damped, never a long ring
    g2 = S.tuned("glock", m + w + sour / 100, .4, length=d) 
    g2 = g2 * np.exp(-np.arange(len(g2)) / SR / .16)
    k = GW.kalimba(m - 12 + w, d, .9)
    n = max(len(g), len(g2), len(k))
    y = np.zeros(n)
    y[:len(g)] += .55 * g / np.abs(g).max()
    y[:len(g2)] += .2 * g2 / np.abs(g2).max()
    y[:len(k)] += .7 * k / np.abs(k).max()
    return _fade(butter(y, "low", 8500), .02, .0005) * vel


def knock(vel=1.0, idx=0, tune=0.0):
    """knuckles on a heavy door: slit drum + cajon + low woodblock, dry"""
    a = GW.perc("log_lo", 1.0, idx, pitch=-3 + tune, length=.24, decay=.06)
    b = GW.perc("cajon_slap", .45, idx, pitch=-5 + tune, length=.12, decay=.03)
    c = A.woodblock(.4, idx=2, pitch=-9 + tune, length=.1)
    y = np.zeros(max(len(a), len(b), len(c)))
    for z in (a, b, c):
        y[:len(z)] += z
    y = filt(y, "peak", 190, 1.0, 4)
    return _fade(y / np.abs(y).max(), .01, .0003) * vel


def tick(vel=1.0, idx=0, hi=True):
    """a bedside clock, from a real clave: tick / tock"""
    y = I.clave(1.0, idx, 5 if hi else 1)[:2400]
    return _fade(butter(y / np.abs(y).max(), "high", 900), .01, .0003) * vel
