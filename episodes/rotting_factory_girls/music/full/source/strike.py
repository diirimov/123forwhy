"""The players of THE ROTTING FACTORY GIRLS, on top of the house band (flock.py, scrof.py, lep.py, syph.py, tiny.py, band.py, samp.py, studio.py: frozen copies from earlier episodes).
No musical material lives here. Real recordings: violins, cellos, chromatic harmonica (the squeezebox), harpsichords, an old upright piano, clarinet, bassoon, double bass, bass guitar, guitar, drums, wood, hands.
Synthesised: kick bodies, the sub sine, the gliding saws, two basses, the glass voice, and the sounds of the factory (match, matchbox, tick-tock, hammer, steam, piston). No voices in the music."""
import numpy as np
from flock import *
from flock import _s
from scrof import _put, _pitch
import samp as S
from synthcore import osc_saw, osc_pulse, ladder


class Shop(Band):
    """the desk. bar 0 is the DROP; the bars under the narrator are negative. A stroke that would begin in the last 14 ms before the cut at 15 s waits for the beat, so no sliver of it is left in the preview"""
    def __init__(s, name, bpm, sw, up, nb): super().__init__(name, bpm, sw, (up / 4 + nb) * 240 / bpm, up)
    def add(s, bus, x, t, g=1., p=0.): return super().add(bus, x, 15. if 14.986 < t < 15. else t, g, p)


def part(D, bars, log="lead", off=0, oct_=0, gate=1.):
    """{bar: 'st len note vel flags | ...'} -> [(t, dur, midi, vel, flags)], logged. off = steps the bar line is moved (the opening of A starts in the middle of a bar)"""
    o = []
    for b, tx in bars.items():
        for st, l, m, v, fl in line(tx):
            q = st + off; bb, ss = b + int(q // 16), q % 16; o.append((D.t(bb, ss), D.d(bb, ss, l) * gate, m + oct_, v, fl))
            if log: D.note(log, bb, ss, l, m + oct_, v)
    return sorted(o, key=lambda z: z[0])


def up8(sg, k=12): return [(t, d, m + k, v, f) for t, d, m, v, f in sg]


# ------------------------------------------------------------------------------------------------ the factory
def ignite(v=1., idx=0, scratch=.12, flare=.75, low=1.):
    """a match: the head drags over sandpaper, catches, and the flame takes its first breath: it swells, it does not bang. The top is kept soft. stereo"""
    n = int((scratch + flare) * SR); t = np.arange(n) / SR; r = rng("match", idx); w = r.standard_normal((n, 2)); q = np.maximum(t - scratch, 0)
    am = np.clip(lp(r.standard_normal(n), 60, 1) * 14 + .6, .1, 1.3); a = bp(w, 1300, 4600) * (am * np.clip(t / scratch, 0, 1) ** .6 * np.exp(-q / .03))[:, None]
    e = 1 - np.exp(-q / .045); lo_ = bp(w, 260, 900); fl = np.clip(1 + lp(r.standard_normal(n), 16, 1) * 9, .5, 1.5); b = lo_ / np.abs(lo_).max() * (e * fl * np.exp(-q / (.34 * flare)))[:, None] * low; hi_ = bp(w, 900, 4200); c = hi_ / np.abs(hi_).max() * (e * np.exp(-q / (.20 * flare)))[:, None]
    y = a / np.abs(a).max() * .75 + .8 * b + .7 * c; return fade(y / np.abs(y).max(), .004, .08) * v


def rattle(v=1., idx=0, n=13, d=.050):
    """a full matchbox shaken once: a handful of little sticks land one after the other. stereo"""
    r = rng("box", idx); o = np.zeros((int((d + .04) * SR), 2))
    for i in range(n): t = tt(.018); f = float(r.uniform(1250, 2700)); c = np.sin(TAU * f * t) * np.exp(-t / .0022) + .5 * np.sin(TAU * f * 1.62 * t) * np.exp(-t / .0014); a = int(abs(r.normal(.35, .28)) % 1 * d * SR); _s(o, c * float(r.uniform(.4, 1.)), float(r.uniform(-.7, .7)), 1., a)
    return fade(lp(o, 6500, 1) / np.abs(o).max(), .0004, .006) * v


def tock(m, v=1., idx=0, dec=.020):
    """one beat of the factory clock: a wooden escapement tuned to a note (the woodblock's click, a short bar of wood under it). mono"""
    t = tt(.12); f = float(hz(m)); y = np.sin(TAU * f * t) * np.exp(-t / dec) + .30 * np.sin(TAU * f * 2.76 * t) * np.exp(-t / (dec * .35)); y *= np.minimum(t / .0005, 1); k = S.drum("wood", .8, idx=idx % 2) * 10; y[: len(k)] += .30 * k[: len(y)]; return fade(lp(y, 6500, 1), .0004, .01) * v


def hammer(m=52, v=1., idx=0, dec=.15):
    """a hammer on a press: a block of cast iron, struck once and damped. Low partials, nothing that scrapes. stereo"""
    t = tt(.55); f = float(hz(m)); L = np.zeros(len(t)); R = np.zeros(len(t))
    for i, (r, a, q) in enumerate(((1., 1., 1.), (1.505, .8, .8), (2.36, .62, .55), (3.11, .42, .38), (4.63, .26, .24), (6.2, .14, .16))): w = a * np.exp(-t / (dec * q)); L += w * np.sin(TAU * f * r * 1.002 * t + i); R += w * np.sin(TAU * f * r * .998 * t + i * 1.7)
    y = np.stack([L, R], 1) * .3; k = S.drum("tom_l", .95, idx=idx) * 10; j = min(len(k), len(y)); y[:j] += .35 * k[:j, None]; c = S.drum("wood", .95, pitch=-5, idx=idx % 2) * 10; y[: len(c)] += .22 * c[:, None]; y *= np.minimum(t / .0006, 1)[:, None]; return fade(lp(np.tanh(1.5 * y), 6000, 1), .0004, .05) * v


def steam(d=.12, v=1., idx=0, lo=1300, hi=6500, att=.006, hold=0.):
    """a valve opens and shuts. stereo"""
    n = int((d * 3 + hold + .03) * SR); t = np.arange(n) / SR; w = bp(rng("steam", idx).standard_normal((n, 2)), lo, hi); e = np.minimum(t / att, 1) * np.where(t < hold, 1, np.exp(-np.maximum(t - hold, 0) / d)); y = w * e[:, None]; return fade(y / np.abs(y).max(), .001, .02) * v


def piston(v=1., idx=0, f=74.):
    """a cylinder: a push of warm air and the knock of the rod. mono"""
    t = tt(.26); y = np.sin(TAU * np.cumsum(f + 46 * np.exp(-t / .02)) / SR) * np.exp(-t / .055) + bp(rng("pis", idx % 4).standard_normal(len(t)), 160, 900) * np.minimum(t / .008, 1) * np.exp(-t / .045) * .9; return fade(y, .001, .03) * v


def heart(D, b, sts, g=1., hi=170, bus="heart"):
    """the kick heard through a factory wall"""
    for st in sts: y = kick(49, 150, .024, .05, .10, .34, 1.6, .15); D.add(bus, lp(y, hi, 2), D.t(b, st), g); D.note("heart", b, st, 1, 36, g)


# ------------------------------------------------------------------------------------------------ players
def gsaw(m, d, frm=None, gl=.06, v=1., base=650., env=3600., dec=.12, rel=.05, spread=.14, res=.18, sub=.35, vib=0., drv=.17, late=0.):
    """saws in unison that really slide from the note before (frm) into this one; bright at the front. stereo"""
    n = int((d + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
    if frm is not None: s = np.clip((t - late) / gl, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    if vib: p += vib * np.clip((t - .16) / .2, 0, 1) * np.sin(TAU * 5.3 * t)
    e = np.clip(base + env * v * np.exp(-t / dec) + 500 * np.exp(-t / .5), 60, 9000); o = np.zeros((n, 2))
    for i, c in enumerate((-1., -.45, 0., .5, 1.)): o += pan(osc_saw(hz(p + c * spread), (.21 * i) % 1), (-.8, .5, 0., -.5, .8)[i]) * (1. if i == 2 else .75)
    if sub: o += (sub * osc_pulse(hz(p - 12), np.full(n, .5), .2))[:, None]
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * drv, e, res, 1.3) for c in (0, 1)], 1); a = np.minimum(t / .003, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / rel, 0, 1) * np.pi / 2) ** 2) * (.75 + .25 * np.exp(-t / .15)); return o * a[:, None] * v


def saws(D, bus, sg, g=1., maxs=12, **k):
    """a line for gsaw: a note tied to the one before slides out of it"""
    for i, (t, d, m, v, f) in enumerate(sg): pr = sg[i - 1] if i else None; tied = pr is not None and t - pr[0] - pr[1] < .06 and abs(pr[2] - m) <= maxs and ("S" in f or "s" in f); D.add(bus, gsaw(m, d, pr[2] if tied else (m - 3 if "u" in f else None), .11 if "S" in f else .06, v, **k), t, g)


def squeeze(D, bus, sg, g=1., p=.12, low=True, vib=False):
    """a squeezebox made of a real chromatic harmonica: the written note, the octave below a hair sharp; the bellows push every note and stop it"""
    for i, (t, d, m, v, f) in enumerate(sg):
        a = key("harm_v" if vib and d > .3 else "harm", m, d, 1., 0, rel=.04, start=.015); D.add(bus, a * v, t, g, p)
        if low: D.add(bus, key("harm", m - 12 + .07, d, 1., 0, rel=.04, start=.02) * v, t, g * .8, -p)


def reeds(D, bus, sg, g=1., banks=(("cl_sus", "cl_st", 0, 1., -.15), ("bsn", "bsn_st", 0, .5, .25)), glide=.05, bite=.5, idx=0):
    """clarinet (and bassoon) in one breath, tongued where the note is short"""
    for bk, st, up, a, p in banks:
        s = [(t, d, m + up, v, f) for t, d, m, v, f in sg]
        for y, t in sing(s, bk, glide=glide, rel=.07, xf=.03, start=.08, att=.012, idx=idx, maxs=4): D.add(bus, y, t - .008, g * a, p)
        if bite: [D.add(bus, play(st, m, min(d, .22), 1., i, .07, tilt=False) * 7 * v, t - .008, g * a * bite, p) for i, (t, d, m, v, f) in enumerate(s)]


def tack(m, d, v=1., wide=.45, sour=.11):
    """the piano of a public house: two strings per key that no longer agree, the octave below knocking along. It rings at least a quarter of a second. stereo"""
    d = max(d, .24); n = int((d + .10) * SR); o = np.zeros((n, 2)); _s(o, key("kpno", m, d, 1., 0, rel=.09), -wide, .8); _s(o, key("kpno", m + sour, d, 1., 0, 2.2, rel=.09), wide, .6, 160); _s(o, key("kpno", m - 12, d, 1., 0, rel=.09), -.1, .55); return o * v


def upbass(m, d, v=1., idx=0):
    """a double bass and a bass guitar plucking the same note; the sine below comes from subline(). mono"""
    a = play("upright", m, d, 1., idx, .05, tilt=False) * 7; b = play("jb", m, d, 1., idx, .05, tilt=False) * 7; k = max(len(a), len(b)); y = np.zeros(k); y[: len(a)] += a; y[: len(b)] += .8 * b; return fade(drive(hp(y, 85), 1.5, .08), .001, .01) * v


def glass(D, bus, sg, g=1., p=.2, vib=.18):
    """what is seen when the lamp goes out: a wet finger on the rim of a glass. Gliding, nearly pure"""
    for y, t in mono(breaths(sg), "glass", port=.13, vib=vib, rate=4.2, seed=3): D.add(bus, y, t, g, p); D.add(bus, y, t + .013, g * .5, -p * 2)
