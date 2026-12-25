"""Players written for THE PEOPLE WHO SAW TINY HUMANS, on top of band.py.

THE SIZE TRICK. A smaller instrument is not a higher note: its whole body shrinks. So the tiny ones are the SAME piano, chimes and strings as the
big ones, taken from an octave below and played back twice as fast (`zone=-12`): pitch, hammer, wood and decay all shrink together. Giants are the
opposite (`zone=+7`). The tiny ones are dry and close, never in the band's room, and never in the same place twice."""
import functools
from band import *
from synthcore import osc_saw, osc_tri, ladder, env_adsr

_kick = functools.lru_cache(maxsize=None)(kick)                              # the same drum machine hit is computed once
import band as _band; _band.kick = _kick

SPOT = (-.85, .8, -.55, .9, .35, -.95, .6, -.3)                    # left ear, right shelf, behind the lamp ...


def spot(D): return SPOT[D.k("spot") % len(SPOT)]


def key(bank, m, d, vel=1., idx=0, zone=0., rel=.06, bend=None, start=0.): return play(bank, m, d, vel, idx, rel, bend, start, zone=zone, tilt=False) * 7


def pub(D, bus, b, st, l, m, v=1., g=1., wide=.35, zone=0.):
    """the old upright in the corner: two strings that no longer agree"""
    d = D.d(b, st, l); t = D.t(b, st); D.add(bus, key("kpno", m, d, v, 0, zone), t, g * .75, -wide); D.add(bus, key("kpno", m + .13, d, v, 0, zone + 2.2), t + .004, g * .5, wide)


def tiny(D, b, st, ms, step=1., v=1., p=None, banks=("kpno", "chime", "vn_pz"), mix=(1., .55, .7), bus="tiny", log="tiny", gate=.85):
    """a row of notes played by the tiny ones, all in one place"""
    p = spot(D) if p is None else p
    for i, m in enumerate(ms):
        if m is None: continue
        t = D.t(b, st + i * step); d = max(D.d(b, st + i * step, step * gate), .05)
        for bk, g in zip(banks, mix): D.add(bus, key(bk, m, d, v, D.k("ty" + bk), zone=-12, rel=.05), t, g, p)
        D.note(log, b, st + i * step, step, m, v)


def tclap(D, b, st, v=1., p=None, pitch=5, n=5, spread=.0035, bus="tclap"):
    """tiny hands, all at once: real claps, twice too small. n of them, a few milliseconds apart, in one place"""
    p = spot(D) if p is None else p
    for i in range(n): D.add(bus, drum("clap_t", .9, pitch=pitch + (0, 1.3, -1.1, 2.1, .6)[i % 5]) * 10, D.t(b, st) + (abs(D.hum(spread)) if i else 0), v / n ** .5, float(np.clip(p + (0, .08, -.08, .14, -.14)[i % 5], -1, 1)))
    D.note("claps", b, st, 1, 84, v)


def seq(m, d, fc=700., env=1400., dec=.07, res=.35, vel=1., wave="saw", det=.06):
    """the sequencer: a small ladder-filter synth"""
    n = int((d + .03) * SR); f = np.full(n, float(hz(m))); x = osc_saw(f, .1) if wave == "saw" else np.sign(osc_tri(f, .1)) * .7; x = .6 * x + .4 * osc_saw(f * 2 ** (det / 12), .6); t = np.arange(n) / SR
    y = ladder(x * .5, fc + env * np.exp(-t / dec) * vel, res, 1.4); return fade(y * np.exp(-np.maximum(t - d, 0) / .008), .002, .008) * vel


def mono(segs, shape="glass", port=.09, vib=.22, rate=4.6, seed=0, detune=0.):
    """one line of a gliding electronic voice. glass: nearly pure, like a wet finger on a rim; reed: a soft hollow organ"""
    o = []
    for q, sg in enumerate(segs):
        t0 = sg[0][0]; T = sg[-1][0] + sg[-1][1] - t0 + .25; n = int(T * SR); t = np.arange(n) / SR; p = np.full(n, float(sg[0][2])); a_ = np.zeros(n); r = rng("mono", seed, q); w = np.zeros(n)
        for i, (a, d, m, v, fl) in enumerate(sg):
            a -= t0; b = a + d
            if i: m0 = sg[i - 1][2]; s = np.clip((t - (a - .02)) / port, 0, 1); p += (m - m0) * s * s * (3 - 2 * s)
            e = np.clip((t - a) / .035, 0, 1) * np.clip((b + .04 - t) / .12, 0, 1); a_ = np.maximum(a_, v * e); w = np.maximum(w, np.clip((t - a - .22) / .35, 0, 1) * (t < b))
        p += vib * lp(w, 10, 1) * np.sin(TAU * rate * t + r.uniform(0, 6)) + detune; f = hz(p); ph = TAU * np.cumsum(f) / SR
        y = (np.sin(ph + .35 * np.sin(2 * ph)) + .22 * np.sin(2 * ph) + .16 * np.sin(3 * ph + .4) + .05 * np.sin(5.02 * ph)) if shape == "glass" else (np.sin(ph) + .33 * np.sin(3 * ph) + .2 * np.sin(5 * ph) * .7 + .1 * np.sin(7 * ph))
        o.append((fade(drive(y * .4, 1.25, .06) * lp(a_, 30, 1), .003, .04), t0))
    return o


def bando(D, bus, b, st, l, ms, v=1., swell=0., bank="harm", g=1., p=0., log=None, cut=True):
    """a squeeze-box made of a real chromatic harmonica: two ranks of reeds, the second an octave lower and a hair sharp, pushed and cut off dead"""
    d = D.d(b, st, l); t = D.t(b, st)
    for i, m in enumerate(ms):
        y = key(bank, m, d, 1., 0, rel=.028 if cut else .09, start=.015) + .62 * key(bank, m - 12 + .07, d, 1., 0, rel=.028 if cut else .09, start=.02) if m - 12 >= 48 else key(bank, m, d, 1., 0, rel=.028 if cut else .09, start=.015) * 1.3
        q = np.arange(len(y)) / SR; e = (1 - swell) + swell * np.clip(q / d, 0, 1) ** 1.4; e = e * (1 + .35 * np.exp(-q / .03) * (swell == 0)); D.add(bus, y * e * v, t, g / len(ms) ** .5, p + .25 * (2 * i / max(len(ms) - 1, 1) - 1))
    if log: D.note(log, b, st, l, ms[-1], v)


def lines(D, bars, log="lead", oct_=0):
    """{bar: 'st len note vel flags | ...'} -> [(t, dur, midi, vel, flags)], and logs them"""
    o = []
    for b, tx in bars.items():
        for st, l, m, v, fl in line(tx):
            o.append((D.t(b, st), D.d(b, st, l), m + oct_, v, fl))
            if log: D.note(log, b, st, l, m, v)
    return sorted(o, key=lambda z: z[0])


def breaths(sg, gap=.05):
    """splits a line where it breathes"""
    o = [[sg[0]]]
    for z in sg[1:]: p = o[-1][-1]; (o[-1].append(z) if z[0] - (p[0] + p[1]) < gap and "b" not in z[4] else o.append([z]))
    return o


def rev(x, d, a=.02): y = x[: int(d * SR)][::-1]; return fade(y, a, .003)


def slowdown(x, t0, d, depth=.62):
    """the tape is grabbed: from t0 the whole mix sinks for d seconds, then time is back where it should be"""
    i0 = int(t0 * SR); n = int(d * SR); u = np.arange(n) / n; r = 1 - depth * u ** 1.5; pos = i0 + np.cumsum(r) - r[0]; y = x.copy()
    for c in range(2): y[i0:i0 + n, c] = S.interp(x[:, c].copy(), pos)
    k = int(.03 * SR); y[i0 + n - k:i0 + n] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; return y


def house(air=-4., low=2., mud=-1.5):
    """the tone of the songs the user approved this month: a little darker on top, a little heavier at 80 Hz than this band plays by itself"""
    return lambda x: filt(filt(filt(x, "highshelf", 4200, .7, air), "peak", 78, .9, low), "peak", 330, .8, mud)
