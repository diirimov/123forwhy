"""JACK THE RIPPER (1888): what the three previews share. Players, the low end, the desk's tone. No musical material lives here.
Built on the studio of THE PEOPLE WHO SAW TINY HUMANS (studio, band, tiny, samp): real recordings for everything Victorian, circuits for the club."""
import functools, numpy as np
from band import *
import band as _band, samp
from synthcore import osc_saw, osc_pulse, ladder, chorus
from tiny import key, lines, breaths, rev, house
_kick = functools.lru_cache(maxsize=None)(kick); _band.kick = kick = _kick
C = lambda s: [nn(x) for x in s.split()]


# ------------------------------------------------------------------------------------------------ low end
def subnote(m, d, to=None, gt=.05, g=1.5, dec=.8, harm=.22, ph=0., frm=None):
    """the clean sine under a bass, with a chosen starting phase; to = slides away, frm = slides in"""
    t = tt(d + .02); p = np.full(len(t), float(m))
    if to is not None: p += (to - m) * np.clip((t - .45 * d) / gt, 0, 1) ** .8
    if frm is not None: s = np.clip(t / gt, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    q = TAU * np.cumsum(hz(p)) / SR + ph; y = np.sin(q) + harm * (.5 * np.sin(2 * q) + .33 * np.sin(3 * q)) * np.exp(-t / .16); y = drive(y * np.exp(-t / dec), g, .1)
    return fade(y * np.where(t < d, 1, np.cos(np.clip((t - d) / .018, 0, 1) * np.pi / 2) ** 2), .003, .003)


def sub_in_phase(D, L, bus="sub", bal=.5, **k):
    """L = [(t, dur, midi, vel, frm)]. A note near the kick's tail can cancel it: each one starts in the phase (of 12) that adds to that kick"""
    kb = D.bus["kick"].mean(1)
    for t, d, m, v, frm in L:
        i = int(round(t * SR)); w = int(min(d, .22) * SR); best = 0.; top = -1.
        if any(-.01 < t - q < .20 for q in D.kicks):
            for ph in np.arange(12) * TAU / 12:
                y = subnote(m, d, ph=ph, frm=frm, **k)[:w]; z = lp(kb[i:i + len(y)] + bal * y * v, 160); e = float(np.mean(z ** 2))
                if e > top: best, top = ph, e
        D.add(bus, subnote(m, d, ph=best, frm=frm, **k) * v, t)


def growl(m, d, fc=260., env=1500., dec=.09, res=.35, dr=1.8, vel=1., pw=.42, det=.07, sus=.0, frm=None, gt=.05, wob=None):
    """the part of a club bass a phone can play: saw and pulse through a ladder filter that shuts like a trap. wob = [(s, cutoff factor)]"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
    if frm is not None: s = np.clip(t / gt, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    f = hz(p); x = .5 * osc_saw(f, .1) + .32 * osc_pulse(f * 2 ** (det / 12), np.full(n, pw), .6) + .28 * osc_saw(f * 2 ** (-det / 12), .35); c = fc + env * vel * (sus + (1 - sus) * np.exp(-t / dec))
    if wob: c = c * np.interp(t, [q[0] for q in wob], [q[1] for q in wob])
    y = drive(ladder(x * .55, np.clip(c, 40, 15000), res, 1.5), dr, .12); return fade(y * np.exp(-np.maximum(t - d, 0) / .007), .0015, .008) * vel


# ------------------------------------------------------------------------------------------------ violins
def saws(seg, cut=3200., port=.045, voices=5, det=.13, seed=0, vib=.10, rel=.035, env=.0, res=.12, oct_=0, att=.004):
    """one legato line of stacked saws -> [(stereo, t)] per breath; it slides where the violin slides"""
    o = []
    for q, sg in enumerate(breaths(seg, .012)):
        t0 = sg[0][0]; T = sg[-1][0] + sg[-1][1] - t0 + rel + .03; n = int(T * SR); t = np.arange(n) / SR; p = np.full(n, float(sg[0][2])); a_ = np.zeros(n); r = rng("saws", seed, q); bright = np.zeros(n)
        for i, (a, d, m, v, fl) in enumerate(sg):
            a -= t0; b = a + d
            if i: s = np.clip((t - a) / (port * (2.2 if "g" in fl else 1.)), 0, 1); p += (m - sg[i - 1][2]) * s * s * (3 - 2 * s)
            a_ = np.maximum(a_, v * np.clip((t - a) / att, 0, 1) * np.clip((b + rel - t) / rel, 0, 1)); bright = np.maximum(bright, np.where(t >= a, np.exp(-np.maximum(t - a, 0) / .07), 0)); 
            if d > .3: p += vib * np.clip((t - a - .15) / .15, 0, 1) * (t < b) * np.sin(TAU * 5.6 * t)
        y = np.zeros((n, 2))
        for k in range(voices):
            w = (k - (voices - 1) / 2) / max((voices - 1) / 2, 1); f = hz(p + oct_ + det * w + float(r.normal(0, .01))); y += pan(osc_saw(f, float(r.random())), .75 * w) / voices ** .5
        c = np.clip(cut * (1 + env * bright), 80, 16000); y = np.stack([ladder(np.ascontiguousarray(y[:, j]) * .5, c, res, 1.2) for j in (0, 1)], 1) * a_[:, None]; o.append((fade(y, .001, .01), t0))
    return o


def fiddle(D, bus, seg, v=1., p=0., bite=.8, start=.07, port=.05, oct_=0, tr=13., late=0., rel=.045, bank="violin", spb="vsolo_sp"):
    """a solo violin played hard: the bow's bite from a real off-the-string stroke, the tone from a real sustained note.
    flags: u = scoops up into the note, g = slides from the note before, t = trill, x = a very short stroke, f = falls off at the end"""
    for i, (t, d, m, ve, fl) in enumerate(seg):
        m = m + oct_; pr = seg[i - 1] if i else None; tied = pr is not None and t - pr[0] - pr[1] < .02; frm = pr[2] + oct_ if "g" in fl and pr else (m - 1.2 if "u" in fl else (pr[2] + oct_ if tied and abs(pr[2] + oct_ - m) <= 2 else None)); gl = .10 if "g" in fl else (.06 if "u" in fl else port); bd = None
        if "t" in fl:
            q = np.arange(0, d + rel + .02, .001); w = .5 + .5 * np.tanh(4 * np.sin(TAU * tr * q - np.pi / 2)); w = w * np.clip((q - .05) / .03, 0, 1); bd = list(zip(q, w * 1.))
        elif "f" in fl: bd = [(0, 0), (d * .55, 0), (d + rel, -4.)]
        elif d > .28: q = np.arange(0, d + rel + .02, .004); bd = list(zip(q, .30 * np.clip((q - .12) / .14, 0, 1) * np.sin(TAU * 6.0 * q)))
        y = play(bank, m, d, ve, i, rel, bd, start, .010 if tied else .006, frm=frm, glide=gl, tilt=False) * 7; D.add(bus, y * v * (1.12 if d > .3 else 1.), t + late - .004, 1., p)
        if bite and "g" not in fl: D.add(bus, key(spb, m, .13, ve, i, rel=.05), t + late - .010, bite * v, p)


def section_line(D, bus, seg, banks=("vn_su", "vn_sp"), oct_=0, v=1., bite=.8, start=.10, wide=.5, rel=.06, body=1.):
    """a desk of violins (or violas, cellos) on the same line, left and right a little apart"""
    for i, (t, d, m, ve, fl) in enumerate(seg):
        m = m + oct_; pr = seg[i - 1] if i else None; frm = pr[2] + oct_ if "g" in fl and pr else None
        for s in (-1, 1):
            if body: D.add(bus, play(banks[0], m, d, ve, i, rel, None, start + .03 * (s > 0), .012, zone=2.5 * (s > 0), frm=frm, glide=.09, tilt=False) * 7 * body, t + abs(D.hum(.003)) - .006, .7 * v, wide * s)
            if bite and "g" not in fl: D.add(bus, key(banks[1], m, .15, ve, D.k(banks[1]), rel=.06), t + D.hum(.002) - .012, .6 * bite * v, wide * s * .8)


def chops(D, bus, b, sts, notes, v=1., d=.09, bank="va_sp", hi="vn_sp", split=62, wide=.5, log=None):
    """short string chords, one player per note"""
    for st in sts:
        for i, m in enumerate(notes): bk = hi if m >= split else bank; D.add(bus, key(bk, m, d, v, D.k(bk), rel=.05), D.t(b, st) + D.hum(.002) - .010, v / len(notes) ** .5, wide * (2 * i / max(len(notes) - 1, 1) - 1))
        if log: D.note(log, b, st, 1, notes[-1], v)


def brass(D, bus, b, st, l, notes, v=1., scoop=.4, fall=0., log="brass"):
    """trombones below, trumpets above, stopped together"""
    d = D.d(b, st, l); n = len(notes)
    for i, m in enumerate(notes):
        bk = ("tpt" if d < .3 else "tpt_s") if m >= 60 else ("tbn" if d < .3 else "tbn_s"); D.add(bus, horn(bk, m, d, v, D.k(bk), scoop, fall), D.t(b, st) + abs(D.hum(.003)), 1 / n ** .5, .5 * (2 * i / max(n - 1, 1) - 1))
    D.note(log, b, st, l, notes[-1], v)


# ------------------------------------------------------------------------------------------------ Victorian percussion
def clock(D, b, pat, v=1., bus="clock", p=(-.45, .45)):
    """a mantel clock: 'k' tick, 'o' tock. A struck claves and a struck wood block, cut to a few milliseconds, with a hair of brass in them"""
    for i, c in enumerate(pat.replace(" ", "")):
        if c in ".|": continue
        hi = c in "kK"; g = v * (1.25 if c.isupper() else 1.); y = drum("claves", .9, pitch=7 if hi else 2.5, decay=.010 if hi else .014, length=.07) * 10; t = tt(.05); r = np.sin(TAU * (4870 if hi else 3650) * t) * np.exp(-t / .006) + .5 * np.sin(TAU * (7310 if hi else 5480) * t) * np.exp(-t / .004); n = max(len(y), len(r)); z = np.zeros(n); z[:len(y)] += y; z[:len(r)] += .10 * r
        D.add(bus, z, D.t(b, i), g, p[0] if hi else p[1])
        D.note("clock", b, i, 1, 90 if hi else 84, g)


def hoof(D, b, pat, v=1., bus="hoof", p=.35):
    """a cab horse on cobbles: 'c' clip, 'l' clop. Wood blocks tuned low, with a stamp under them"""
    for i, c in enumerate(pat.replace(" ", "")):
        if c in ".|": continue
        hi = c in "cC"; g = v * (1.2 if c.isupper() else 1.); D.add(bus, drum("wood", .8, pitch=-5 if hi else -9, decay=.05, length=.13) * 10, D.t(b, i) + D.hum(.003), g, p + (.1 if hi else -.1)); D.note("hoof", b, i, 1, 76 if hi else 71, g)


def riser(d, lo=700, hi=9000, seed=0):
    r = rng("riser", seed); n = int(d * SR); u = np.arange(n) / n; x = r.standard_normal((n, 2)); from dsp import svf_tv; f = lo * (hi / lo) ** u; return np.stack([svf_tv(np.ascontiguousarray(x[:, c]), f, 1.6, "bp") for c in (0, 1)], 1) * (u ** 2)[:, None] * .5


def cut(D, b, pat): return "".join(pat.replace(" ", "").replace("|", ""))


def put(D, bus, name, b, pat, g=1., p=0., pitch=0., length=None, hum=.002, late=0., log=None):
    for i, v in steps(pat):
        D.add(bus, drum(name, v, pitch=pitch, length=length) * 10, D.t(b, i) + late + D.hum(hum), g, p)
        if log: D.note(log, b, i, 1, 38, v)


def tone(air=-3., low=3., sub=-1.5, mud=-1., wide=0.):
    """the shape of the songs already approved on this channel: weight at 90 Hz where phones and small speakers still answer, a little less below 50, no glare. wide = dB on the sides above 300 Hz (the middle, and so mono, stays as it is)"""
    def f(x):
        if wide: s = (x[:, 0] - x[:, 1]) / 2; s = (db(wide) - 1) * hp(s, 300); x = x + np.stack([s, -s], 1)
        return filt(filt(filt(filt(x, "highshelf", 4200, .7, air), "peak", 95, .9, low), "lowshelf", 48, .8, sub), "peak", 330, .8, mud)
    return f
