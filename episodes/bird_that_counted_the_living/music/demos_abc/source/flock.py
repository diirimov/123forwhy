"""The players of THE BIRD THAT COUNTED THE LIVING, on top of the house band (scrof.py, lep.py, syph.py, band.py, samp.py, studio.py: frozen copies from earlier episodes).
No musical material lives here. Real recordings: strumstick, folk harp, harpsichords, psaltery, piano strings (together the hammered dulcimer), solo cello and violin (the hurdy-gurdy's strings),
bagpipe drones, clarinet, bassoon, bass and tenor recorder, violins, violas, cellos, bass tagelharpa, bass guitar, organ pipes, bells, skins, wood, hands, cymbals.
Synthesised: kick bodies, the sub sine, basses of A and B, the pluck and saw layers, the tower bell, the rattling bridge of the gurdy, risers. No voices in the music."""
import numpy as np
from scrof import *
from scrof import _put, _pitch
import samp as S
from synthcore import osc_saw, osc_pulse, ladder
HO = 9.
WINTERS = 67.                                                                  # the episode lasts 67 s; every tempo is chosen so that a whole number of half bars fills it exactly


def tempo(bars): return bars * 240. / WINTERS


# ------------------------------------------------------------------------------------------------ struck and plucked
def dulcimer(m, d, v=1., idx=0, hi=.30, wood=.45, body=.35):
    """a hammered dulcimer put together from its relatives: steel strings (strumstick), a harpsichord for the hammer, a harp for the box, the psaltery for the ring, the old piano an octave below. stereo"""
    d = max(d, .26); n = int((d + .30) * SR); o = np.zeros((n, 2)); q = m if m <= 82 else m - 12
    _s(o, play("stick", q, d, 1., idx, .26, tilt=False), -.25, .95); _s(o, play("stick", q + .07, d, 1., idx + 1, .26, zone=1.5, tilt=False), .30, .65, 230)
    _s(o, play("hpsi", m, d, 1., 0, .24, tilt=False), .1, .34); _s(o, play("fharp3", m, d, 1., idx, .26, tilt=False), -.05, wood)
    if 67 < m < 87: _s(o, play("psal_p", m, d, 1., idx, .26, tilt=False), .2, .32)
    if hi and m + 12 <= 90: _s(o, play("psal_p" if m + 12 < 87 else "fharp3", m + 12, d, 1., idx, .26, tilt=False), .35, hi)
    if body and m - 12 >= 36: _s(o, play("kpno", m - 12, min(d, .3), 1., 0, .12, tilt=False), -.1, body)
    o = hp(o, 170)
    if v < .9: o = (.45 + .55 * v) * o + (.55 - .55 * v) * S.flt(o, hi=1500 + 5500 * v, o=1)                # a softer hammer is a duller hammer
    return o * v * HO * .75


def _s(o, x, p=0., g=1., i=0): y = pan(x, p); k = max(min(len(o) - i, len(y)), 0); o[i:i + k] += y[:k] * g


def slash(ms, d, v=1., idx=0, lag=.010, **k):
    """the stroke that crosses four others: the hammer runs over the strings and stops on the highest"""
    n = int((max(d, .26) + .32 + lag * len(ms)) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(ms): y = dulcimer(m, d, v * (.55 + .45 * (i == len(ms) - 1)), idx + i, **k); a = int(i * lag * SR); j = min(n - a, len(y)); o[a:a + j] += y[:j]
    return o


def tick(v=1., pitch=0., idx=0): return S.drum("wood", min(.99, v), pitch=pitch, idx=idx) * 10


# ------------------------------------------------------------------------------------------------ the hurdy-gurdy
def gurdy(D, bus, notes, jerks, g=1., dr=(), buzz=.5, drg=.42, p=-.10, oct_=0., rub=1.):
    """a wheel rubs melody and drone strings and never stops; every jerk of the wrist makes the loose bridge ('the dog') bark.
    notes = [(t, dur, midi, vel, flags)] one phrase; jerks = [(t, strength)]"""
    t0 = notes[0][0] - .03; T = notes[-1][0] + notes[-1][1] - t0; n = int((T + .14) * SR); y = np.zeros(n); t = np.arange(n) / SR; e = np.zeros(n)
    for a, s in jerks:
        i = max(int((a - t0) * SR), 0)
        if i < n: q = np.arange(n - i) / SR; e[i:] = np.maximum(e[i:], s * np.minimum(q / .012, 1) * np.exp(-q / .11))
    for bank, up, a_, st in (("kc_su", 0, .85, .30), ("violin", 0, .60, .35), ("violin", 0, .30, .45)) + ((("kc_su", -12, oct_, .30),) if oct_ else ()):
        for i, (x, w) in enumerate(sing([(q, l, m + up, v, f) for q, l, m, v, f in notes], bank, glide=.030, rel=.05, xf=.030, start=st, att=.022, idx=0 if a_ != .30 else 1, maxs=2.5)): _put(y, x / 7, max(int((w - t0) * SR) - 280, 0), a_)
    z = np.zeros(n)
    for m in dr:
        for k in range(int(T / 2.4) + 1):
            if T - 2.4 * k > .05: _put(z, play("kc_su", m, min(2.5, T - 2.4 * k + .08), 1., k, .12, None, .3, .02 if not k else .12, tilt=False), int(k * 2.4 * SR))
    f = float(hz(dr[0] if dr else notes[0][2])); f *= 2 if f < 110 else 1; w = (np.sin(TAU * f * t) > .80).astype(float); r = bp(w + .22 * rng("dog", D.k("dog")).standard_normal(n) * w, 800, 3800); r /= np.abs(r).max() + 1e-9
    x = (rub * y + drg * z) * (.72 + .40 * np.minimum(e, 1)); D.add(bus, pan(x * HO, p) + pan(r * e * buzz * .55, .22), t0 - .004, g)


def bagdrone(D, bus, t0, d, ms, g=1.):
    """the bag's drones, held, one long breath per chord"""
    for i, m in enumerate(ms):
        y = np.zeros(int((d + .12) * SR)); t = 0.; k = 0
        while t < d: q = min(4.6, d - t + .06); _put(y, play("bagp", m + .03 * (-1) ** i, q, 1., 0, .10, None, .3 + .2 * (k % 3), .05, tilt=False), int(t * SR)); t += 4.4; k += 1
        D.add(bus, y * HO * g, t0, 1., (-.45, .45, .1)[i % 3])


# ------------------------------------------------------------------------------------------------ low winds
def low_winds(D, bus, sg, g=1., banks=(("clar", 0, 1., -.18), ("bsn", 0, .75, .20), ("rec_b", 0, .55, .02)), glide=.05, bite=.45, breath=.06, idx=0):
    """clarinet, bassoon and bass recorder in unison, one breath per phrase: the finger moves, the air does not stop"""
    for bk, up, a, p in banks:
        s = [(t, d, m + up, v, f) for t, d, m, v, f in sg]; tongue = {"clar": "clar_st", "bsn": "bsn_st", "rec_b": "rec_bs"}.get(bk)
        for y, t in sing(s, bk, glide=glide, rel=.08, xf=.035, start=.10, att=.014, idx=idx, maxs=3): D.add(bus, y, t - .010, g * a, p)
        if bite and tongue: [D.add(bus, play(tongue, m, min(d, .2), 1., i, .07, tilt=False) * 7 * v, t - .010, g * a * bite, p) for i, (t, d, m, v, f) in enumerate(s)]
    if breath: [D.add(bus, bp(rng("air", i).standard_normal(int(.06 * SR)), 700, 4200) * np.exp(-np.arange(int(.06 * SR)) / SR / .018) * breath * v, t - .014, g) for i, (t, d, m, v, f) in enumerate(sg)]


# ------------------------------------------------------------------------------------------------ the bell in the tower
_BP = ((.5, .32, 1.9), (1., .75, 1.1), (1.189, .55, .9), (1.5, .24, .7), (2., 1., .62), (2.52, .28, .34), (3.01, .34, .28), (4.02, .20, .18), (5.35, .10, .10))


def tower(m, v=1., dec=.55, idx=0, strike=.4, crack=0.):
    """a church bell cast to a note (hum, prime, the minor third every old bell has, quint, nominal), a wooden clapper; crack = its two halves disagree by so many cents. stereo"""
    t = tt(min(dec * 4.2, 3.2)); f = float(hz(m)); L = np.zeros(len(t)); R = np.zeros(len(t)); c = 2 ** (crack / 2400)
    for k, (r, a, q) in enumerate(_BP):
        if f * r > 12000: continue
        w = a * np.exp(-t / (dec * q)); L += w * np.sin(TAU * f * r * 1.0007 * c * t + k * 1.7); R += w * np.sin(TAU * f * r * .9993 / c * t + k * 1.7 + .5)
    y = np.stack([L, R], 1) * .30; q = S.drum("wood", .95, pitch=-3, idx=idx) * 10; j = min(len(q), len(y)); y[:j] += q[:j, None] * strike * .35; y *= np.minimum(t / .0006, 1)[:, None]; return fade(lp(y, 9500, 1), .0004, .06) * v


# ------------------------------------------------------------------------------------------------ synthetic
def frost(m, d, v=1., bright=2.2, ks=(2., 3.), ring=.20):
    """a glassy FM string whose edge melts in a tenth of a second. The same every time. stereo"""
    d = max(d, .10); t = tt(d + .16); o = []
    for c, k in ((-.05, ks[0]), (.05, ks[1])): f = float(hz(m + c)); I = bright * v * np.exp(-t / .06) + .2; o.append(np.sin(TAU * f * t + I * np.sin(TAU * f * k * t + .3)) + .35 * np.sin(TAU * f * .5 * t))
    e = np.exp(-t / ring) * np.where(t < d, 1, np.exp(-(t - d) / .04)); return fade(np.stack([.75 * o[0] + .35 * o[1], .35 * o[0] + .75 * o[1]], 1) * e[:, None], .0012, .02) * v * .6


def stab(ms, d, v=1., fc=3000.):
    """a chord grabbed whole on a medieval organ and cut: the house stab before there were houses. stereo"""
    n = int((d + .05) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(ms): _s(o, play("renf", m, d, 1., i, .035, None, .04, .003, tilt=False), (-.4, .4, 0., -.2)[i % 4], 1.); _s(o, play("organ", m, d, 1., i, .035, None, .06, .003, tilt=False), (.3, -.3, .1, .2)[i % 4], .5)
    o = over(o * 5 / len(ms) ** .5, lambda u: np.tanh(1.8 * u) / 1.4); t = np.arange(n) / SR; e = fc * (.35 + .65 * np.exp(-t / .10)); return np.stack([ladder(np.ascontiguousarray(o[:, c]) * .5, e, .10, 1.2) for c in (0, 1)], 1) * 2 * v


def round_bass(m, d, to=None, v=1., fc=330., env=1300., dec=.055, g=1.7, gat=.5, gt=.4):
    """A: the bass of small rooms: a rounded square an octave above its own sine, a finger on the front"""
    t, p = _pitch(m, to, d, gat, gt, 4., .009); f = hz(p); x = .55 * osc_pulse(f, np.full(len(f), .44), .3) + .35 * osc_saw(f * 1.003, .1); y = ladder(x * .5, np.clip(fc * 2 ** ((p - m) / 24) + env * v * np.exp(-t / dec), 60, 9000), .24, 1.5) * 1.5 + .45 * np.sin(TAU * np.cumsum(f) / SR)
    y = drive(y * .6, g, .10) * (.68 + .32 * np.exp(-t / .16)); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2); return fade(y, .0015, .003) * v


def seq(m, d, v=1., cut=900., env=1500., res=.35, dec=.07):
    """C: one voice of an old sequencer: a saw and its lower octave through a filter that hardly opens. The same every time. mono"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; f = np.full(n, float(hz(m))); x = .6 * osc_saw(f, .2) + .5 * osc_pulse(f * 1.004, np.full(n, .3), .6); y = ladder(x * .5, np.clip(cut * (.6 + .4 * v) + env * v * np.exp(-t / dec), 60, 9000), res, 1.6); return fade(y * np.exp(-t / .16) * np.where(t < d, 1, np.exp(-(t - d) / .008)), .0015, .006) * v


def lay(D, bus, seq, fn, dt=0., g=1., p=0., **k): [D.add(bus, fn(m, d, v, i, **k), t + dt, g, p) for i, (t, d, m, v, f) in enumerate(seq)]
