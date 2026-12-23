"""THE DEADLY BLUE GLOW: the band. Real recordings where a player matters (basses, Rhodes, guitar, piano, sax, horns, flute, strings, live drums: samp.py),
modelled circuits where a machine is meant (kick, sub, the 1987 FM bass, the ondes, the counter's click). Every function returns a clip that starts on its attack."""
import numpy as np
import samp as S
from studio import SR, TAU, hz, nn, rng, hp, lp, bp, tt, over, drive, fade, peak, kick, clap, snare, hat, rim, shake, Desk, verb, pan, punch, squash, pump, steps
from synthcore import osc_saw, osc_pulse, ladder, chorus, pingpong
from dsp import filt, svf_tv, smooth_noise, db


def ch(s): return [nn(x) for x in s.split()]
def st2(l, r): n = max(len(l), len(r)); o = np.zeros((n, 2)); o[:len(l), 0] = l; o[:len(r), 1] = r; return o
def rel(n, d, r): t = np.arange(n) / SR; return np.where(t < d, 1., np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2)


# ------------------------------------------------------------------------------------------------ basses
def _sub(m, d, r=.03, att=.004, dec=1.2, lo=35):
    """the note's own fundamental; notes above A flat 2 get the octave below mixed in, so the floor never drops out between the kicks"""
    n = int((d + r) * SR); t = np.arange(n) / SR; ph = TAU * hz(m) * t; k = np.clip((m - lo) / 9, 0, 1); y = (1 - .45 * k) * np.sin(ph) + .75 * k * np.sin(ph / 2); return y * np.minimum(t / att, 1) * np.exp(-t / dec) * rel(n, d, r)


_e = {}
def _even(fn, m, *k):
    q = (fn.__name__, round(m), *k)
    if q not in _e: y = hp(fn(round(m), .20, 1., 0, *k), 35); _e[q] = .062 / (float(np.sqrt(np.mean(y ** 2))) + 1e-9)
    return _e[q]


def finger(m, d, v=1., idx=0, bankname="eb_f", sub=1.):
    """a fretted electric bass, fingers near the neck: string, a little amplifier, and its fundamental underneath"""
    n = int((d + .05) * SR); y = S.play(bankname, m, d, 1., idx, rel=.05, tilt=False); y = y[:n] / (np.sqrt(np.mean(y[: int(.12 * SR)] ** 2)) + 1e-9) * .2; y = lp(drive(y, 1.8, .12), 3800); s = _sub(m, d, .04) * .34 * sub; o = np.zeros(max(len(y), len(s))); o[:len(y)] += hp(y, 55) * .8; o[:len(s)] += s; return fade(o, .0006, .006)


def ebass(m, d, v=1., idx=0, bankname="eb_f"): return finger(m, d, v, idx, bankname) * _even(finger, m, bankname) * v


def _fmb(m, d, v=1., idx=0, bite=1.):
    """the 1987 FM bass: a hard wooden knock that turns into a round tone (two operators at 1:1, one at 1:3 for the knock)"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; p = hz(m + 1.6 * np.exp(-t / .007)); ph = TAU * np.cumsum(p) / SR; i1 = bite * (2.6 * np.exp(-t / .055) + .85); i2 = bite * 1.1 * np.exp(-t / .018)
    y = np.sin(ph + i1 * np.sin(ph) + i2 * np.sin(3 * ph)); y = lp(over(y, lambda u: np.tanh(1.3 * u)), 5200); s = _sub(m, d, .03, .002); return fade((.62 * hp(y, 50) * (.45 + .55 * np.exp(-t / .16)) + .55 * s) * np.minimum(t / .0012, 1) * rel(n, d, .022), .0005, .004)


def fmbass(m, d, v=1., idx=0): return _fmb(m, d, 1.) * _even(_fmb, m) * v


def _roll(m, d, v=1., idx=0):
    """the hypnotist: a fretted bass and an old sequencer playing the same line"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; f = hz(m + .8 * np.exp(-t / .008)); y = .7 * osc_saw(f, 0.) + .5 * osc_pulse(f * 1.003, np.full(n, .42), .2); y = ladder(y, np.clip(180 + 1700 * np.exp(-t / .075), 60, 9000), .38, 2.); y = hp(drive(y * 1.3, 1.8, .1), 70) * np.minimum(t / .0015, 1) * rel(n, d, .02); a = finger(m, d, 1., idx); k = min(len(a), n); a[:k] += .30 * y[:k]; return fade(a, .0005, .004)


def rollbass(m, d, v=1., idx=0): return _roll(m, d, 1., idx) * _even(_roll, m) * v


def beater(k, v=1., g=.5):
    """a real 24-inch drum under the machine's kick: felt on skin, no extra low end"""
    y = hp(S.drum("bd", .9, idx=0), 130, 3); o = k.copy(); n = min(len(o), len(y)); o[:n] += g * y[:n] / (np.abs(y).max() + 1e-9); return o * v


# ------------------------------------------------------------------------------------------------ keys, guitar
def rhodes(ms, d, v=.9, idx=0, hard=False, spread=.004):
    ms = list(ms) if np.iterable(ms) else [ms]; n = int((d + .20) * SR); y = np.zeros(n + 2000)
    for i, m in enumerate(ms): S.put(y, S.play("rh_h" if hard else "rh", m, d, 1., idx, rel=.18, tilt=False), int(i * spread * SR), 1 / len(ms) ** .5)
    t = np.arange(len(y)) / SR; w = .22 * np.sin(TAU * 5.1 * t); return np.stack([y * (1 + w), y * (1 - w)], 1) * v


def piano(ms, d, v=.9, idx=0, spread=.002):
    ms = list(ms) if np.iterable(ms) else [ms]; n = int((d + .10) * SR); o = np.zeros((n + 600, 2))
    for i, m in enumerate(ms): y = S.play("pno", m, d, 1., idx, rel=.09, tilt=False); q = np.clip((m - 66) / 30, -.6, .6); S.put(o[:, 0], y, int(i * spread * SR), np.cos((q + 1) * np.pi / 4) / len(ms) ** .5 * 1.4); S.put(o[:, 1], y, int(i * spread * SR), np.sin((q + 1) * np.pi / 4) / len(ms) ** .5 * 1.4)
    return o * v


def chop(ms, d=.07, v=.9, idx=0, wah=None, up=False, bank="gt_st"):
    """the funk strum: damped strings across four notes, through a pedal that opens (wah = (from Hz, to Hz))"""
    ms = list(ms)[::-1] if up else list(ms); n = int((d + .06) * SR); y = np.zeros(n)
    for i, m in enumerate(ms): S.put(y, S.play(bank, m, d, 1., idx + i, rel=.03, tilt=False), int(i * (.0035 if not up else .0028) * SR), 1 / len(ms) ** .5)
    y = hp(y, 220)
    if wah: fc = np.geomspace(wah[0], wah[1], n); y = .35 * y + 1.5 * svf_tv(y, fc, 2.4, 1)
    return y * v


def gline(m, d, v=.9, idx=0, bank="gt_f", **k): return drive(hp(S.play(bank, m, d, 1., idx, rel=.05, tilt=False, **k), 150) * 4, 1.6) / 4 * v


# ------------------------------------------------------------------------------------------------ strings, winds, horns
def strings(ms, d, v=.9, idx=0, att=.09, r=.22, parts=("vn_su", "va_su"), glide=None, glide_t=.10, bright=1.):
    """a section: every voice is played by two different desks, a few cents and a few milliseconds apart, left and right"""
    ms = list(ms) if np.iterable(ms) else [ms]; n = int((d + r) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(ms):
        for j, p in enumerate(parts):
            for c, (dt, dl, z) in enumerate(((-.05, .000, 0.), (.06, .011, 2.6))):
                b = [(0, dt + (glide if glide else 0)), (glide_t, dt), (d + r, dt)] if glide else [(0, dt), (d + r, dt)]; y = S.play(p, m, d, 1., idx + c, rel=r, bend=b, start=.10, zone=z * (1 if (i + j) % 2 else -1), tilt=False); k = int(dl * SR); y = np.pad(y, (k, 0))[:n]; g = .85 if (c + i + j) % 2 else .5; o[:len(y), 0] += y * g; o[:len(y), 1] += y * (1.35 - g)
    t = np.arange(n) / SR; return o * (np.clip(t / att, 0, 1) ** .8 * bright)[:, None] * v / (len(ms) * len(parts)) ** .5


def spic(ms, d=.16, v=.9, idx=0, parts=("vn_sp", "va_sp")):
    ms = list(ms) if np.iterable(ms) else [ms]; n = int((d + .10) * SR); o = np.zeros((n + 800, 2))
    for i, m in enumerate(ms):
        for c, p in enumerate(parts): y = S.play(p, m, d, 1., idx + i + c, rel=.09, tilt=False); S.put(o[:, 0], y, int(.004 * c * SR), .9 if c == 0 else .5); S.put(o[:, 1], y, int(.004 * c * SR) + 200 * c, .5 if c == 0 else .9)
    return o * v / (len(ms) * len(parts)) ** .5


def _vib(d, depth, rate=5.4, delay=.16, seed=0): t = np.linspace(0, d, 60); return depth * np.clip((t - delay) / .22, 0, 1) * np.sin(TAU * rate * t + seed), t


def sax(m, d, v=.95, idx=0, scoop=.0, fall=0., vib=.22, growl=0.):
    w, t = _vib(d + .1, vib, 5.2, .18, idx); b = list(zip(t, w)); y = S.play("sax" if v > .55 else "sax_p", m, d, 1., idx, rel=.05, scoop=scoop, scoop_t=.09, fall=fall, fall_t=.14, bend=b, tilt=False); y = drive(y * 4, 1.5 + growl, .15) / 4
    if growl: u = np.arange(len(y)) / SR; y *= 1 + .28 * growl * np.sin(TAU * 78 * u)
    return hp(y, 130) * v


def horn(m, d, v=.95, idx=0, kind="tpt", fall=0., scoop=0.):
    """short = the staccato stroke; long = the same stroke crossfaded into a held note"""
    a = S.play(kind, m, min(d, .26), 1., idx, rel=.06, fall=fall if d < .22 else 0, scoop=scoop, tilt=False)
    if d < .22: return hp(a, 120) * v
    w, t = _vib(d + .1, .14, 5.5, .22, idx); b = S.play(kind + "_s", m, d, 1., idx, rel=.07, fall=fall, scoop=scoop, bend=list(zip(t, w)), tilt=False); n = max(len(a), len(b)); o = np.zeros(n); q = np.clip(np.arange(n) / SR / .12, 0, 1); o[:len(a)] += a * (1 - q[:len(a)]) ** .5; o[:len(b)] += b * q[:len(b)] ** .5; return hp(o, 120) * v


def brass(ms, d, v=.95, idx=0, fall=0., scoop=0.):
    """trumpets on top, trombones below, spread like a section on a stand"""
    ms = list(ms) if np.iterable(ms) else [ms]; o = None
    for i, m in enumerate(ms): y = pan(horn(m, d, 1., idx + i, "tpt" if m >= 62 else "tbn", fall, scoop), -.45 + .9 * i / max(len(ms) - 1, 1)); o = np.zeros((int((d + .4) * SR), 2)) if o is None else o; k = min(len(y), len(o)); o[:k] += y[:k] / len(ms) ** .5
    return o * v


def flute(m, d, v=.9, idx=0, scoop=0., fall=0.):
    a = S.play("fl", m, min(d, .30), 1., idx, rel=.06, scoop=scoop, fall=fall if d < .25 else 0, tilt=False)
    if d < .25: return hp(a, 250) * v
    b = S.play("fl_s", m, d, 1., idx, rel=.08, start=.12, fall=fall, tilt=False); n = max(len(a), len(b)); o = np.zeros(n); q = np.clip(np.arange(n) / SR / .14, 0, 1); o[:len(a)] += a * (1 - q[:len(a)]) ** .5; o[:len(b)] += b * q[:len(b)] ** .5; return hp(o, 250) * v


def vibes(m, d, v=.9, idx=0, hard=False, motor=.30, rate=5.6):
    y = S.play("vibe_h" if hard else "vibe", m, d, 1., idx, rel=.25, tilt=False); t = np.arange(len(y)) / SR; w = motor * np.sin(TAU * rate * t); return np.stack([y * (1 + w), y * (1 - w)], 1) * v


def bell(m, d, v=.9, idx=0): return S.play("chime", m, d, 1., idx, rel=.3, tilt=False) * v


def ondes(notes, tone=1., vib=.20, port=.075, air=.018, seed=0):
    """one breath of an ondes Martenot: notes = [(start s, length s, midi, velocity)] on one ribbon. The pitch slides, the hand trembles late in long notes,
    and nothing in it is sharp: six partials, a warm speaker"""
    t0 = notes[0][0]; end = notes[-1][0] + notes[-1][1]; n = int((end - t0 + .30) * SR); t = np.arange(n) / SR; p = np.full(n, float(notes[0][2])); a = np.zeros(n); vb = np.zeros(n)
    for i, (s, d, m, v) in enumerate(notes):
        k = int((s - t0) * SR); u = np.maximum(t[k:] - (s - t0), 0)
        if i: p[k:] = notes[i - 1][2] + (m - notes[i - 1][2]) * (1 - np.exp(-(u / (port * (.7 + .05 * abs(m - notes[i - 1][2])))) ** 1.6))
        else: p[k:] = m - .7 * np.exp(-u / .03)
        e = np.minimum(u / .016, 1) * (.80 + .20 * np.exp(-u / .10)) * v; leg = i + 1 < len(notes) and notes[i + 1][0] - (s + d) < .035; w = np.where(u < d, 1, np.exp(-(u - d) / (.045 if not leg else .2))); a[k:] = np.where(u < .016, np.maximum(a[k:] * np.exp(-u / .02), e), e * w); vb[k:] = np.clip((u - .20) / .25, 0, 1)
    r = rng("ondes", seed); p = p + vib * vb * np.sin(TAU * 5.6 * t + .5 * np.cumsum(smooth_noise(n, 3, r)) / SR * 6) + .03 * smooth_noise(n, 5, r); f = hz(p); ph = TAU * np.cumsum(f) / SR
    y = sum(g * np.sin(h * ph + q) for h, g, q in ((1, 1., 0), (2, .42 * tone, .4), (3, .30 * tone, .9), (4, .13 * tone, 1.7), (5, .08 * tone, .2), (6, .04 * tone, 2.))); a = lp(a, 60, 1); y = drive(y * .5, 1.5, .1) + air * bp(r.standard_normal(n), 900, 5200); y = filt(filt(y, "peak", 950, 1.1, 3.), "peak", 2300, 1.4, 2.); return fade(lp(y * a, 6500), .002, .02)


# ------------------------------------------------------------------------------------------------ the counter, small effects
def click(v=1., seed=0, f=2350.):
    """a Geiger counter's own voice: a pulse one tenth of a millisecond long in a small round loudspeaker. Dry, wooden, never a beep"""
    r = rng("clk", seed); t = tt(.030); x = np.zeros(len(t)); x[2:7] = 1.; x[7:16] = -.45; g = f * float(r.uniform(.985, 1.015)); y = np.zeros(len(t))
    for fr, dc, a in ((g, .0022, 1.), (g * .47, .0045, .85), (g * 1.83, .0011, .45), (430, .006, .35)): y += a * np.sin(TAU * fr * t) * np.exp(-t / dc)
    return fade(peak(lp(y + .5 * x, 9000)), .0001, .004) * v


def syndrum(v=1., f0=420., f1=120., d=.26):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t / .055); return fade(peak(drive(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .10), 1.6)), .0005, .02) * v


def reverse(y, d):
    n = int(d * SR); y = y[:n] if len(y) >= n else np.pad(y, ((0, n - len(y)),) + ((0, 0),) * (y.ndim - 1)); y = y[::-1].copy(); w = (np.arange(n) / n) ** 1.6; w[-96:] *= np.linspace(1, 0, 96); return y * (w[:, None] if y.ndim == 2 else w)


def boom(v=1., f=49., d=.5):
    t = tt(d); return fade(np.sin(TAU * (f * t + 1.6 * (1 - np.exp(-t / .03)))) * np.exp(-t / .19), .001, .05) * v
