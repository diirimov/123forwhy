"""The players of SCROFULA - THE KING'S EVIL, on top of the house band (lep.py, syph.py, band.py, samp.py, studio.py: frozen copies from earlier episodes).
No musical material lives here. Real recordings: harpsichords, violins, violas, cellos, lyre, psaltery, tagelharpa, choir, bass guitar, drums, bells.
Synthesised: the kick bodies, the sub sine, three basses, the pluck and saw layers under the tunes, the ring of the coins."""
import numpy as np
from lep import *
from lep import _pitch
from syph import _put
import samp as S
from synthcore import osc_saw, osc_pulse, ladder

T3 = lambda d: np.arange(int(d * SR)) / SR


# ------------------------------------------------------------------------------------------------ keys
def cemb(m, d, v=1., idx=0, four=.45, low=.0, body=.35, ring=.24, bend=None, rel=.09, bite=.5):
    """a big double-manual harpsichord: French and Flemish 8-foot left and right, the Italian's short hard pluck in the middle, the 4-foot on top, the 16-foot below (low).
    body = the same note plucked on a viola: wood under the wire. The strings ring at least `ring` s. stereo"""
    d = max(d, ring); n = int((d + rel + .03) * SR); L, R = np.zeros(n), np.zeros(n)
    a = play("hpsi", m, d, 1., 0, rel, bend, tilt=False); b = play("hpsi_f", m + .05, d, 1., 0, rel, bend, tilt=False); _put(L, a, 0, .72); _put(R, a, 0, .34); _put(R, b, 60, .78); _put(L, b, 60, .34)
    if bite: c = play("hpsi_i", m - .02, d, 1., 0, rel, bend, tilt=False); _put(L, c, 0, bite * .7); _put(R, c, 0, bite * .7)
    if four and m + 12 <= 93: c = play("hpsi_u", m + 12, d, 1., 0, rel, bend, tilt=False); _put(L, c, 0, four * .45); _put(R, c, 0, four * .75)
    if low and m - 12 >= 38: c = play("hpsi", m - 12, d, 1., 0, rel, bend, tilt=False); _put(L, c, 24, low * .7); _put(R, c, 0, low * .6)
    o = np.stack([L, R], 1)
    if body: p = pizz(m, min(d, .30), 1., idx, solo=.2); k = min(n, len(p)); o[:k] += p[:k] / 7 * body
    if v < .9: o = o * .55 + .45 * S.flt(o, hi=2200 + 6000 * v, o=1)
    return o * v * 7


def roll_chord(ms, d, v=1., lag=.009, up=True, **k):
    """a chord broken from the bottom, the way a harpsichord gives an accent"""
    q = ms if up else ms[::-1]; n = int((max(d, .24) + .14 + lag * len(ms)) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(q): y = cemb(m, d, v, i, body=.15, **k); a = int(i * lag * SR); j = min(n - a, len(y)); o[a:a + j] += y[:j]
    return o / len(ms) ** .5


def pluck(m, d, to=None, v=1., fc=700., env=4200., dec=.075, pw=.22, det=.10, tail=.16, sub=.5):
    """the electronic layer under a plucked tune: two narrow pulses and a saw an octave below, through a filter that closes at once. stereo"""
    n = int((d + tail) * SR); t = np.arange(n) / SR; f = np.full(n, float(hz(m))); w = np.full(n, pw); e = np.clip(fc + env * v * np.exp(-t / dec), 60, 11000); o = []
    for s in (-1, 1): x = .5 * osc_pulse(f * 2 ** (s * det / 12), w, .2 + .1 * s) + .35 * osc_saw(f * 2 ** (-s * det * .7 / 12), .5) + sub * .5 * osc_saw(f / 2, .1); o.append(ladder(x * .5, e, .22, 1.3))
    return fade(np.stack(o, 1) * (np.exp(-t / .22) * np.where(t < d, 1, np.exp(-(t - d) / (tail * .3))))[:, None], .001, .01) * v


def saws7(m, d, to=None, v=1., bright=5200., dec=.11, base=700., rel=.045, spread=.18, drv=.16):
    """seven saws, bright at the front: the festival under the court. stereo"""
    n = int((d + rel) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec) + 900 * np.exp(-t / .5), 60, 9000)
    for i, c in enumerate((-1, -.6, -.28, 0., .33, .65, 1.)): y = osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i) % 1); o += pan(y, (-.8, .56, -.32, 0, .32, -.56, .8)[i]) * (1. if i == 3 else .75)
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * drv, e, .16, 1.2) for c in range(2)], 1); a = np.minimum(t / .002, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / rel, 0, 1) * np.pi / 2) ** 2) * (.72 + .28 * np.exp(-t / .12)); return o * a[:, None] * v


# ------------------------------------------------------------------------------------------------ basses (t, dur, midi, slide-to, vel)
def lion(m, d, to=None, v=1., fc=240., env=2600., dec=.070, res=.42, g=2.6, fm=.9, snap=7., gat=.45, gt=.4):
    """V1: a snarling bass. Saw and square an octave apart, the oscillators pushed by a sine two octaves up at the attack (the snarl), a filter that snaps shut, hard drive"""
    t, p = _pitch(m, to, d, gat, gt, snap, .010); f = hz(p); w = np.sin(TAU * np.cumsum(f * 3.0) / SR) * np.exp(-t / .055) * fm; f2 = np.clip(f * (1 + w), 20, 6000)
    x = .55 * osc_saw(f2, .1) + .45 * osc_pulse(f, np.full(len(f), .46), .3) + .32 * osc_saw(f * 2 * 1.004, .55); c = fc * 2 ** ((p - m) / 24) + env * v * np.exp(-t / dec) + 420 * np.exp(-t / .25)
    y = ladder(x * .55, np.clip(c, 60, 9000), res, 1.7); y = drive(y, g, .16) * (.65 + .35 * np.exp(-t / .14)); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .016, 0, 1) * np.pi / 2) ** 2); return fade(y, .0012, .003) * v


def iron(m, d, to=None, v=1., fc=300., env=1500., dec=.13, res=.30, g=3.2, beat=.055, snap=5., gat=.55, gt=.35, mouth=0.):
    """V2: a heavy bass. Two saws that beat against each other, a square below them, thick drive before AND after the filter; mouth > 0 opens the filter a second time inside the note"""
    t, p = _pitch(m, to, d, gat, gt, snap, .012); f = hz(p); x = .5 * osc_saw(f * 2 ** (beat / 12), .1) + .5 * osc_saw(f * 2 ** (-beat / 12), .62) + .5 * osc_pulse(f, np.full(len(f), .5), .3); x = np.tanh(1.6 * x)
    c = fc + env * v * np.exp(-t / dec) + mouth * np.exp(-((t - .62 * d) / (.18 * d + .01)) ** 2); y = ladder(x * .5, np.clip(c, 60, 9000), res, 1.8); y = drive(y, g, .10) * (.72 + .28 * np.exp(-t / .2)); y *= np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2); return fade(y, .0015, .003) * v


def funk(m, d, to=None, v=1., idx=0, slap=0., mute=False):
    """V3: a real electric bass played with the fingers (Karoryfer Growlybass), slides on the string; slap = the thumb's knock on top. mono, without its own sub"""
    b = [(0, 0)] if to is None else [(0, 0), (d * .55, 0), (d * .9, to - m)]; y = play("jbass" if v > .8 else "jbass_f", m, d, 1., idx, .03, b, tilt=False)
    if mute: y = y * np.exp(-np.arange(len(y)) / SR / .045)
    w = drive(hp(y, 85) * 7., 1.7, .1)
    if slap: w = w + slap * punch(ST(hp(y, 1100) * 9), 8)[:, 0]
    return fade(w, .0012, .006) * v


ST = lambda x: x if x.ndim == 2 else np.stack([x, x], 1)


# ------------------------------------------------------------------------------------------------ gold
def coin(m=100, v=1., idx=0, dec=.16, spin=0.):
    """a gold coin: a thin round plate has its own crooked scale (1, 1.73, 2.33, 3.91, 4.11 ...). Struck on another coin (a real finger cymbal, cut short); spin = it wobbles as it lands"""
    t = T3(.7); f = float(hz(m)); y = sum(a * np.sin(TAU * f * r * t * (1 + .0007 * i) + i) * np.exp(-t / (dec * q)) for i, (r, a, q) in enumerate(((1., 1., 1.), (1.004, .55, .8), (1.73, .55, .7), (2.33, .32, .45), (3.91, .10, .2)))); y *= np.minimum(t / .0006, 1)
    if spin: y *= .55 + .45 * np.cos(TAU * (9 * t + spin * 22 * t ** 2))
    k = S.drum("fcym", 1., idx=0) * 10; k = hp(k[: int(.12 * SR)], 2500); k = k * np.exp(-np.arange(len(k)) / SR / .03); y = .3 * y; y[: len(k)] += .12 * k; return fade(lp(y, 10500, 1), .0004, .04) * v


# ------------------------------------------------------------------------------------------------ drums
def doom(D, b, st, v=1., pitch=0., bus="doom", p=0., skin=.8, frm=.7):
    """the ceremonial drum: a concert bass drum, a big frame drum and a low tom struck together"""
    t = D.t(b, st); D.add(bus, S.drum("gran", min(.95 * v, .99), pitch=pitch + 3) * 10, t, v, p); D.add(bus, S.drum("frame", min(.95 * v, .99), pitch=pitch) * 10, t + abs(D.hum(.002)), v * frm, p - .2); D.add(bus, S.drum("tom_l", min(.95 * v, .99), pitch=pitch - 2) * 10, t + abs(D.hum(.002)), v * skin, p + .2); D.note("doom", b, st, 1, 36 + int(pitch), v)


def grid(D, name, bus, bars, pat, g=1., p=0., pitch=0., length=None, hum=.0018, log=None, late=0.):
    """the same pattern in many bars. pat: 'x..x' digits 1-9"""
    for b in bars:
        for i, v in steps(pat): D.add(bus, S.drum(name, v, pitch=pitch, length=length) * 10, D.t(b, i) + late + D.hum(hum), g, p)
        if log: [D.note(log, b, i, 1, 38, v) for i, v in steps(pat)]


def at_(plan, b, st): return [c for s, c in plan[b] if s <= st][-1]


# ------------------------------------------------------------------------------------------------ voices
def vox(ms, d, v=1., vow="oh", fall=0., scoop=0., rel=.10, start=.05, idx=0, dyn=""):
    """a short call of real singers (the same choir), with the pitch gestures singers make: scoop = comes up into the note, fall = lets go of it. stereo"""
    n = int((d + rel + .02) * SR); o = np.zeros((n, 2)); b = [(0, -scoop), (min(.07, d * .4), 0), (d * .45, 0), (d + rel, -fall)] if fall or scoop else None
    for i, m in enumerate(ms):
        P = [("chb", -.3), ("cht", .3)] if m < 61 else [("cht", -.5), ("cha", .5)] if m < 67 else [("cha", -.6), ("chs", .6)] if m < 77 else [("chs", .0)]
        for bk, p in P: y = pan(play(f"{bk}_{vow}{dyn}", m, d, 1., idx, rel, b, start, .008, tilt=False), p); k = min(n, len(y)); o[:k] += y[:k] / len(P) ** .5
    return o * 7 / len(ms) ** .5 * v


# ------------------------------------------------------------------------------------------------ recipes found on the bench (a sound classifier heard the same phrase played in different ways)
def tromb(D, bus, b, st, l, ms, v=1.):
    """low brass: trombone, horn, trombone on open octaves and fifths, no scoop. Close chords with a trumpet on top were heard as a car horn"""
    d = max(D.d(b, st, l), .22)
    for i, (bk, m) in enumerate(zip(("tbn", "horn_st", "tbn"), ms)): D.add(bus, horn(bk, m, d, v, D.k(bk), 0.), D.t(b, st) + .003 * i, v / 3 ** .5, (-.35, .35, 0.)[i])


def soloist(D, bus, sg, g=1., p=-.1, shadow=.35, idx=0):
    """one violin sings (every note its own bow, the finger slides between them); a second player behind him, far quieter. Never doubled in octaves: that turned the violin into an organ"""
    for y, t in sing(sg, "violin", glide=.07, idx=idx, bite="vsolo_sp"): D.add(bus, y, t - .012, g, p)
    if shadow:
        for y, t in sing(sg, "vn_su", glide=.09, idx=idx + 2, start=.16, att=.03): D.add(bus, y, t - .006, g * shadow, -p * 4)


def royal(m, d, v=1., idx=0):
    """V1's lead stop: the harpsichord's rich middle octave (8-foot, an octave under the written note), the 4-foot drawn loud so that the written pitch sings on top, a little 16-foot, viola wood.
    Tested inside the finished mix against twelve other recipes: the bare upper octave was heard as "video game", this one was not"""
    return cemb(m - 12, d, v, idx, four=.9, low=.4, body=.8, ring=.38, bite=.5)


def courses(m, d, v=1., idx=0, shine=.45):
    """V2's lead: the lyre an octave under the written note with its tagelharpa body, the psaltery's wire at pitch. Written pitch = the upper string"""
    return tog(lyre(m - 12, d, v, idx, body=.6, shine=0.), shine * lyre(m, d, v, idx, body=0., shine=.8), .28 * cemb(m - 12, d, v, idx, four=.7, low=0., bite=.8, body=.3))


def tone_(air=-2., low=2.5, sub=-1.5, mud=-1.2, wide=0., pres=0.):
    """the last equaliser: weight moved from 50 Hz (which a phone cannot play) to 100 Hz (which it can), less at 330, a soft top. wide = dB on the sides above 300 Hz"""
    def f(x):
        if wide: s = (x[:, 0] - x[:, 1]) / 2; s = (db(wide) - 1) * hp(s, 300); x = x + np.stack([s, -s], 1)
        x = filt(filt(filt(filt(x, "highshelf", 4200, .7, air), "peak", 105, .9, low), "lowshelf", 48, .8, sub), "peak", 330, .8, mud); return filt(x, "peak", 2100, .7, pres) if pres else x
    return f


class Court(Band):
    """the desk. 15.000 s falls exactly on a 16th in all three tempos: a stroke that would start in the last 14 ms before the cut (bows start a little early) waits for the beat, so that no sliver of it is left at the end of the preview"""
    def add(s, bus, x, t, g=1., p=0.): return super().add(bus, x, 15. if 14.986 < t < 15. else t, g, p)
