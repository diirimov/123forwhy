"""DANCE soundtrack concepts (D1-D3): the sounds that are new here. Voices are REAL recordings only (house rule):
chant() = men from samples/chant (Speech Commands, CC BY 4.0), oohs() = the woman of samples/human/ooh_c4.wav."""
import os, json, functools
import numpy as np
import cp_inst as C
import gw_inst as GW
import instruments as I
import kz_inst as K
import samples as S
import sp_kit as P
from dsp import SR, butter, filt, midi_hz, softclip
from synthcore import osc_saw, osc_pulse, osc_sine, ladder, env_adsr

TAU = 2 * np.pi
CH = os.path.join(P.ROOT, "chant")
META = json.load(open(f"{CH}/voices.json"))


def _unit(y):
    return y / (np.abs(y).max() + 1e-9)


def _st(parts):
    """[(mono, pan, gain)] -> stereo"""
    o = np.zeros((max(len(p[0]) for p in parts), 2))
    for y, p, g in parts:
        a = (p + 1) * np.pi / 4
        o[:len(y), 0] += y * np.cos(a) * g
        o[:len(y), 1] += y * np.sin(a) * g
    return o


# --------------------------------------------------------------------------------------------- voices
@functools.lru_cache(maxsize=None)
def _group(kind, midi, men, seed, length):
    r = np.random.default_rng(seed)
    f = midi_hz(midi)
    c = sorted((k for k, v in META.items() if k.startswith(kind) and v["len"] - v["lead"] > .11), key=lambda k: abs(np.log2(META[k]["f0"] / f)))[:men + 4]
    c = [c[i] for i in r.permutation(len(c))[:men]]
    parts = []
    for i, k in enumerate(c):
        st = float(np.clip(12 * np.log2(f / META[k]["f0"]), -6, 6)) + r.normal(0, .12)
        y = P._rate(P._load(f"{CH}/{k}"), st)
        a = int(max(0, META[k]["lead"] / 2 ** (st / 12) - .03) * SR)          # 30 ms of breath, then the vowel on the grid
        y = P._fade(y[a:a + int(length * SR)], .045, .004)
        d = int(abs(r.normal(0, .006)) * SR)
        parts.append((np.concatenate([np.zeros(d), y / np.sqrt((y ** 2).mean())]), np.linspace(-.85, .85, men)[i], 1.0))
    y = _st(parts)
    y = filt(filt(butter(y, "high", 95), "peak", 1500, .8, 3.0), "peak", 330, 1.0, -2.0)
    return np.tanh(1.3 * y / np.abs(y).max())


def chant(kind, midi, vel=1.0, men=6, seed=0, length=.26):
    """a group of men on one syllable; place it .03 s early for 'ha' (its breath)"""
    return _group(kind, midi, men, seed, length) * vel


def oohs(midi, dur, vel=1.0, glide=None):
    a, b = P.ooh(midi - .06, dur, 1, glide), P.ooh(midi + .07, dur, 1, glide)
    return _st([(a, -.6, .7), (np.concatenate([np.zeros(380), b]), .6, .7)]) * vel


# --------------------------------------------------------------------------------------------- leads
def _z(pat, rx, shift, lo=30, hi=100):
    return GW.lzones(pat, rx, shift, lo=lo, hi=hi)


def psaltery(m, d, vel=1.0):
    return butter(GW._play(_z("Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/*_Pluck_*.wav", r"_([A-G]#?)(\d)_Main_Pluck", 12), m, vel, max(d, .16), .07), "high", 180)


def tranh(m, d, vel=1.0):
    return butter(GW._play(_z("Chordophones/Zithers/Dan Tranh/Normal/*[0-9]_ff_1.wav", r"^([A-G]#?)(\d)_ff", 12), m, vel, max(d, .14), .06), "high", 130)


def hypno(m, d, vel=1.0, seed=0, bright=1.0):
    """D1 lead: plucked psaltery for the attack, a saw pluck for the body, a marimba bar an octave down for the wood"""
    a, b, c = _unit(psaltery(m, d)), _unit(K.pluck(m, d, .95, seed, bright, .15)), _unit(GW.marimba(m - 12, d, 1.0))
    e = _unit(K.pluck(m + .09, d, .9, seed + 5, bright, .13))
    return _st([(a, -.15, .62), (b, -.4, .5), (e, .5, .5), (c, .1, .5)]) * vel


def zurna(m, d, vel=1.0, glide=None, orn=None, seed=0, bright=1.0):
    """D2 lead: a double-reed shawm. Two players a few cents apart; a scoop into each note, an optional upper mordent."""
    n = int((d + .05) * SR); t = np.arange(n) / SR
    out = []
    for i, (c, p) in enumerate(((-5, -.35), (6, .35))):
        mm = np.full(n, m + c / 100.)
        mm += (glide - m) * np.exp(-t / .012) if glide is not None else -.7 * np.exp(-t / .013)
        if orn:
            mm += orn * ((t > .035) & (t < .078))
        mm += .22 * np.sin(TAU * (5.9 + .3 * i) * t + i) * np.clip((t - .14) / .12, 0, 1)
        k = int(.003 * SR); mm = np.convolve(np.pad(mm, (k, k), "edge"), np.ones(k) / k, "same")[k:-k]
        f = midi_hz(mm)
        x = .75 * osc_pulse(f, np.full(n, .13 + .02 * i), .2 * i) + .35 * osc_saw(f, .4)
        x = butter(x, "high", 420)
        for f0, q, g in ((980, 1.6, 8), (2350, 2.0, 7), (3600, 2.0, 3)):
            x = filt(x, "peak", f0 * (1 + .03 * i), q, g)
        nz = butter(np.random.default_rng(seed + i).standard_normal(n), "band", [1800, 6000]) * (.05 + .25 * np.exp(-t / .012))
        x = butter(np.tanh(.8 * (_unit(x) + nz)), "low", 6800 * bright)
        out.append((x * env_adsr(n, int(d * SR), a=.006, d=.07, s=.8, r=.022), p, .7))
    return _st(out) * vel


def box(m, d, vel=1.0, seed=0):
    """D3 lead: glockenspiel comb + kalimba tines + a short FM bell; two teeth beating a few cents apart, left and right"""
    a = P.mbox(m, d, 1.0, seed, -12)
    b = _unit(K.bell(m, d, 1.0)); b = b * np.exp(-np.arange(len(b)) / SR / .13)
    c = P._rate(b, .1)
    e = _unit(K.pluck(m - 12, d, .8, seed, .6, .12))
    return _st([(a, 0, .8), (b, -.55, .3), (c, .55, .3), (e, 0, .42)]) * vel


def chime(m, vel=1.0):
    """the bedside clock: a hand-bell FM strike with a woodblock on the front, short"""
    t = np.arange(int(.5 * SR)) / SR; f = midi_hz(m)
    y = sum(a * np.sin(TAU * f * r * t) * np.exp(-t / d) for r, a, d in ((1, 1, .16), (2.01, .5, .1), (2.76, .5, .07), (5.4, .3, .03)))
    w = S.hit("woodblock", 3, 1.0, length=.05, pitch=4)
    y = _unit(y) * np.minimum(t / .0006, 1); y[:len(w)] += .5 * w
    return _unit(P._fade(y, .05, .0003)) * vel


# --------------------------------------------------------------------------------------------- bass and chords
def rubber(m, d, vel=1.0, glide=None, growl=.5):
    """D1 bass: clean sine sub under a detuned saw pair whose filter snaps open and shut (the 'dwow' that bounces)"""
    n = int((d + .03) * SR); t = np.arange(n) / SR
    mm = np.full(n, float(m)) + 4 * np.exp(-t / .009)
    if glide is not None:
        mm += (glide - m) * np.exp(-t / .02)
    f = midi_hz(mm)
    g = f if m < 43 else f / 2
    s = np.sin(TAU * np.cumsum(g) / SR) + (.5 * np.sin(TAU * np.cumsum(f) / SR) if m >= 43 else 0)
    x = .5 * osc_saw(f * 1.006, .1) + .5 * osc_saw(f * .994, .6) + .3 * osc_pulse(f, np.full(n, .3), .3)
    x = ladder(x, 160 + (2100 * growl + 500) * vel * np.sin(np.pi * np.clip(t / .11, 0, 1)) ** 1.2 * np.exp(-t / .1) + 260, .55, 2.6)
    e = env_adsr(n, int(d * SR), a=.002, d=.09, s=.75, r=.015)
    return softclip((s * .95 + 1.0 * x) * e * 1.15, 1.0) * vel * .5


def garage(m, d, vel=1.0, glide=None):
    """D3 bass: the hollow FM organ-bass of UK garage (2:1 and 3:1 modulators that die fast) over a sine sub"""
    n = int((d + .03) * SR); t = np.arange(n) / SR
    mm = np.full(n, float(m)) + ((glide - m) * np.exp(-t / .022) if glide is not None else 0)
    ph = TAU * np.cumsum(midi_hz(mm)) / SR
    q = ph if m < 43 else ph / 2
    x = np.sin(ph + 1.9 * np.exp(-t / .09) * np.sin(2 * ph) + .5 * np.exp(-t / .05) * np.sin(3 * ph)) + .3 * np.sin(3 * ph) * np.exp(-t / .12)
    y = np.tanh(1.5 * (.7 * x + .8 * np.sin(q))) * env_adsr(n, int(d * SR), a=.002, d=.12, s=.72, r=.016)
    return butter(y, "low", 3200) * vel * .5


def stab(ms, d, vel=1.0, bright=1.0, seed=0):
    o = [K.supersaw(m, d, .8, detune=1.1, bright=.55 * bright, seed=seed + i, release=.03) for i, m in enumerate(ms)]
    y = np.zeros((max(map(len, o)), 2))
    for z in o:
        y[:len(z)] += z
    t = np.arange(len(y)) / SR
    return y * np.exp(-t / .13)[:, None] / len(ms) ** .5 * vel


def org(ms, d, vel=1.0, seed=0):
    return K.organ(ms, d, vel, reg="886400000", perc=.8, drive=1.8, seed=seed)


# --------------------------------------------------------------------------------------------- drums
@functools.lru_cache(maxsize=None)
def _tk(pat):
    import glob
    return tuple(_unit(S.trim_onset(S.load(f).copy())) for f in sorted(glob.glob(os.path.join(S.VCSL, pat), recursive=True)))


MB, ID = "Membranophones/Struck Membranophones", "Idiophones/Struck Idiophones"
DK = {"dum": (f"{MB}/Darbuka/Darbuka_1_hit_vl[2-4]*.wav", 0, .22), "tek": (f"{MB}/Darbuka/Darbuka_3_hit_vl[2-4]*.wav", 0, .10), "ka": (f"{MB}/Darbuka/Darbuka_4_hit_vl[1-3]*.wav", 0, .08),
      "tom": (f"{MB}/Tom 1/**/TomH_HitM_v[34]*.wav", -5, .22), "bd": (f"{MB}/Bass Drum 1/**/BDrumNew_hit_v[45]*.wav", 2, .16), "fcym": (f"{ID}/Finger Cymbals/*.wav", 0, .2)}


def dk(name, vel=1.0, idx=0, tune=0.0):
    p, st, dec = DK[name]
    z = _tk(p)
    y = P._rate(z[idx % len(z)], st + tune)[:int(dec * 4 * SR)]
    return P._fade(y * np.exp(-np.arange(len(y)) / SR / dec), .02, .0003) * vel


def kick(vel=1.0, decay=.16, tune=50., drive=2.4):
    return I.kick(vel, tune=tune, start=250., p_tau=.019, hold=.05, decay=decay, click=.3, knock=.28, knock_hz=1700., drive=drive, length=.42)


def rise(d, vel=1.0, seed=0):
    return I.noise_sweep(d, vel, 500, 8000, seed)


# --------------------------------------------------------------------------------------------- full track (3:33 AM)
def garage_punch(m, d, vel=1.0, glide=None):
    """the D3 bass, same voice, hit harder: a pitch thump and a short knock on the front, a faster drop after it, more second and
    third harmonic so the line is heard on a phone"""
    n = int((d + .03) * SR); t = np.arange(n) / SR
    mm = np.full(n, float(m)) + 7 * np.exp(-t / .007) + ((glide - m) * np.exp(-t / .02) if glide is not None else 0)
    ph = TAU * np.cumsum(midi_hz(mm)) / SR
    q = ph if m < 43 else ph / 2
    x = np.sin(ph + 2.5 * np.exp(-t / .075) * np.sin(2 * ph) + .8 * np.exp(-t / .045) * np.sin(3 * ph)) + .4 * np.sin(2 * ph) * np.exp(-t / .1) + .35 * np.sin(3 * ph) * np.exp(-t / .09)
    e = env_adsr(n, int(d * SR), a=.0012, d=.085, s=.6, r=.014)
    y = np.tanh(1.9 * (.7 * x + .8 * np.sin(q)) * (.8 + .5 * np.exp(-t / .03))) * e
    k = np.sin(TAU * 1150 * t) * np.exp(-t / .005) * .22
    return butter(y + k, "low", 3800) * vel * .5


def sawlead(m, d, vel=1.0, glide=None, seed=0):
    return K.supersaw(m, d, .85, glide_from=glide, detune=.8, bright=.7, seed=seed, release=.05, vib=.12) * vel
