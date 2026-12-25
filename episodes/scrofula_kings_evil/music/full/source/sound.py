"""THE INSTRUMENTS, built new for this version. Rule of the house: between 200 and 900 Hz only the choir may HOLD a note; whatever else sounds there is struck or plucked and gone in a tenth of a second. No instrument has a filter that opens and closes (that is how a synthesiser says 'mwah'), and nobody plays the tune an octave below the violin."""
import functools, zlib
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
from dsp import SR, filt
from vowel import open_, hz, closed
TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x, float) / 20)
def bw(x, k, f, o=2, zero=False): s = butter(o, f, k, fs=SR, output="sos"); return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
def tt(d): return np.arange(int(d * SR)) / SR
def rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))
def st(y, p=0.): a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5
def ends(y, a=.0005, r=.004):
    y = y.copy(); i, j = max(int(a * SR), 1), max(int(r * SR), 1); w = np.linspace(0, 1, i); z = np.cos(np.linspace(0, np.pi / 2, j)) ** 2; y[:i] *= w if y.ndim == 1 else w[:, None]; y[-j:] *= z if y.ndim == 1 else z[:, None]; return y
def over(x, fn, k=4): return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[: len(x)]
def mixin(*ys):
    """[(wave, gain, start in samples)] -> one wave"""
    n = max(len(y) + o for y, g, o in ys); z = np.zeros((n,) + ys[0][0].shape[1:])
    for y, g, o in ys: z[o:o + len(y)] += g * y
    return z


# ---------------------------------------------------------------- floor
def kick(v=1.):
    """a round, dry drum: 47 Hz at the bottom, a knock at 100, a wooden beater; over before the bass comes in"""
    t = tt(.30); f = 47 + 62 * np.exp(-t / .030) + 210 * np.exp(-t / .0065); y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < .085, 1, np.exp(-(t - .085) / .042)); y = over(y, lambda u: np.tanh(1.5 * u) / np.tanh(1.5))
    r = rng("kick"); c = hp(r.standard_normal(len(t)) * np.exp(-t / .0022), 1800); b = hp(S.drum("kick_r", .98)[: len(t)], 700); b = np.pad(b, (0, len(t) - len(b))) / (np.abs(b).max() + 1e-9); return ends(y + .10 * c + .22 * b * np.exp(-t / .02), .0002, .02) * v


HARM = (1., .62, .42, .30, .20, .13, .08, .05)                         # the overtones of the bass, fixed: nothing sweeps
def bass(m, d, v=1.):
    """sine by sine: a deep fundamental that stays, seven overtones that make it readable on a phone and die at once. No filter, no drive, no wobble: it cannot talk. Every note starts at the same phase"""
    t = tt(d + .03); f0 = float(hz(m)); f = f0 * (1 + .35 * np.exp(-t / .007)); ph = TAU * np.cumsum(f) / SR; y = 0.
    for k, a in enumerate(HARM, 1):
        if f0 * k > 520: break
        y = y + a * np.sin(k * ph) * (np.exp(-t / .55) if k == 1 else .25 * np.exp(-t / .35) + .75 * np.exp(-t / (.11 / k ** .35)))
    y *= np.clip(t / .003, 0, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .026, 0, 1) * np.pi / 2) ** 2); return ends(y, .0005, .003) * v


def finger(m, d, v=1., i=0):
    """a real bass guitar, plucked by a finger, an octave over the deep notes: wood and string for the synthetic fundamental. Mono, short"""
    y = S.play("jbass_f", m, min(d, .16), 1., i, .05, None, tilt=False); return y * np.exp(-np.arange(len(y)) / SR / .16) * v


def air(d):
    """the breath before the drop: wind, no tone in it"""
    t = tt(d); r = rng("air"); y = np.stack([bw(r.standard_normal(len(t)), "band", [500, 5500], 1) for _ in (0, 1)], 1); return ends(y * ((t / d) ** 2.6)[:, None], .01, .003)


def clap(i=0, v=1.):
    """hands of a small court left, right and in the middle, on a dry snare"""
    a, b, c = (hp(S.drum(n, q), f) for n, q, f in (("clap_g", .92, 420), ("clap_1", .99, 500), ("sn", .97, 170))); d = hp(S.drum("clap_w", .95), 500); r = rng("clap", i); u = lambda y: y / (np.sqrt((y[: 4000] ** 2).mean()) + 1e-9) * .1
    y = mixin((st(u(a), -.6), .8, int(r.uniform(0, 90))), (st(u(d), .6), .8, int(r.uniform(40, 160))), (st(u(b), 0.), .8, 0), (st(u(c), 0.), .75, 0)); k = .32; return over(y, lambda q: k * np.tanh(q / k)) * v                    # the first spike rounded off


def staff(v=1., i=0):
    """the usher's staff on a palace floor: a wooden box struck low, a concert drum far below, the crack of oak"""
    a = S.drum("gran", .95, pitch=8, length=.18, idx=5 + i); b = S.drum("caj_l", .98, idx=i); c = S.drum("caj_h", .9, pitch=-3, idx=i); d = S.drum("wood", .9, pitch=-7, decay=.03, length=.12, idx=i + 1); y = mixin((a, .4, 0), (b, 1., 0), (c, .55, 0), (d, .7, 0)); return ends(y, .0003, .01) * v


# ---------------------------------------------------------------- strings and keys
def pluck(bank, m, d, rel=.06, zone=0.): return S.play(bank, m, d, 1., 0, rel, None, tilt=False, zone=zone)
def harpsi(m, d, v=1., i=0, ring=.30):
    """two harpsichords left and right at the WRITTEN pitch, a third with a short pluck in the middle, the four-foot an octave above. They ring as they ring: damped by an envelope a listener network called them "cowbell". What is gone is the octave below (V1B had it, held for .4 s in the middle of the voices)"""
    d = max(d, ring); y = [(st(pluck("hpsi", m, d, .09), -.45), .75, 0), (st(pluck("hpsi_f", m, d, .09), .45), .75, 48), (st(pluck("hpsi_i", m, d, .09), 0.), .55, 0)]
    if m + 12 <= 93: y.append((st(pluck("hpsi_u", m + 12, d, .09), .15), .40, 0))
    return mixin(*y) * v


def violins(m, d, v=1., i=0, leg=.88):
    """the leader in the middle, bowed in one breath per note, with the bite of a short stroke; her section left and right, off the string. Real bows and real releases (faded by an envelope they were heard as a car horn)"""
    a = S.play("violin", m, max(d * leg, .10), 1., i, .07, None, start=.04, att=.008, tilt=False); b = S.play("vsolo_sp", m, .26, 1., i, .12, tilt=False); c = S.play("vn_sp", m, .30, 1., 2 * i, .14, tilt=False); e = S.play("vn_sp", m, .30, 1., 2 * i + 1, .14, zone=2.2, tilt=False)
    return mixin((st(a, -.05), 1., 0), (st(b, .05), .5, 0), (st(c, -.7), .5, 0), (st(e, .7), .5, 170)) * v


def stab(ms, v=1., i=0):
    """the 'pah' on the offbeat: violins and violas plucked, two harpsichords with them, short"""
    y = [(np.zeros((8, 2)), 0., 0)]
    for j, m in enumerate(ms): p = (-.65, .1, .65)[j % 3]; y.append((st(S.play("vn_pz" if m >= 67 else "va_pz", m, .20, 1., i + j, .10, tilt=False), p), .9, 60 * j)); y.append((st(pluck(("hpsi", "hpsi_f")[j % 2], m, .12, .07), -p), .7, 60 * j))
    return mixin(*y) * v / len(ms) ** .5


def gallop(ms, v=1., i=0):
    """cellos and violas, a hard short stroke in fifths: the baroque engine under the dance. Damped at once, it leaves no tone behind"""
    y = []
    for j, m in enumerate(ms): p = (-.45, .45)[j % 2]; a = S.play("vc_sp" if m < 60 else "va_sp", m, .16, 1., i + j, .06, tilt=False); b = S.play("kc_st", m, .16, 1., i + j, .06, tilt=False); y += [(st(a, p), .8, 0), (st(b, -p), .8, 48)]
    y = mixin(*y); return y * np.exp(-np.arange(len(y)) / SR / .060)[:, None] * v / len(ms) ** .5


def brass(ms, d, v=1.):
    y = [(st(S.play(b, m, d, 1., 0, .08, None, tilt=False), p), 1., int(.003 * j * SR)) for j, (b, m, p) in enumerate(zip(("tbn", "horn_st", "tbn"), ms, (-.35, .35, 0.)))]; return mixin(*y) * v


# ---------------------------------------------------------------- the choir
OPT = dict(slide=2.5, glide=.055, swell=.22, rel=.16, enter=.10, held=.50, late=1., open=0.)
def aah(part, m, d, v=1., rec=0, frm=None, on=False, accent=False, dyn="mf", late=0., o=OPT):
    """one group of real singers (VocalSet) on one note, sung as people sing: a small slide from the note before (a whole tone at most: a longer one bends the recorded vowel), the tone opens and closes a little, one note melts into the next just before the beat.
    Two groups never use the same recording. The voices are left as they were recorded: a filter that held the vowel open (vowel.py, option open=) made a listener network hear a synthesizer instead of a choir; the vowel is protected by the arrangement"""
    bk = f"roy{part.lower()}_{dyn}"; z = sorted((q[0] for q in S.bank(bk)), key=lambda q: abs(q - m) + 1.5 * (int(round(q)) in closed(part, dyn)))[rec]; X, early = .06, .015; tied = frm is not None; lead = X / 2 + early if tied else 0.; D = lead + d + (X / 2 - early if on else o["rel"]); f = m + float(np.clip(frm - m, -o["slide"], o["slide"])) if tied else None
    high_t = part == "T" and m >= 65; start = (.55 if high_t else o["held"]) if tied else .55 if high_t else .30 if part == "S" and 73 <= m <= 75 else o["enter"]
    y = S.play(bk, m, D, 1., 0, .005, None, start=start, att=0., zone=z - m, tilt=False, frm=f, glide=o["glide"]); w = np.arange(len(y)) / SR; q = np.clip(w / o["glide"], 0, 1)
    if o["open"]: y = open_(y, part, m, hz(m + (0. if f is None else f - m) * (1 - q * q * (3 - 2 * q))), strength=o["open"])
    w = w - lead; u = np.clip(w / max(d, .05), 0, 1); e = 1 - o["swell"] + o["swell"] * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1)); p = np.maximum(w, 0); e = e * (1 + .35 * np.exp(-p / .09) if accent else 1 + .14 * np.exp(-p / .07) if tied else 1.)
    e = e * (np.sin(np.pi / 2 * np.clip((w + lead) / X, 0, 1)) if tied else np.clip(w / .014, 0, 1) ** .7) * (np.cos(np.pi / 2 * np.clip((w - d + X / 2 + early) / X, 0, 1)) if on else np.cos(np.pi / 2 * np.clip((w - d) / o["rel"], 0, 1)) ** 2); return y * e * v, lead if tied else .012


def sing(add, part, notes, places, dyn=("mf", "mf"), shift=0, o=OPT):
    """a section: notes = score lines in order; places = [(gain, pan, seconds late)] for each group"""
    for j, (g, p, late) in enumerate(places):
        for i, (t, d, m, v, fl, _) in enumerate(notes):
            pr, nx = notes[i - 1] if i else None, notes[i + 1] if i + 1 < len(notes) else None; tied = lambda a, c: a is not None and c is not None and "n" not in c[4] and c[0] - a[0] - a[1] < .03; y, h = aah(part, m + shift, d, v, j, pr[2] + shift if tied(pr, notes[i]) else None, tied(notes[i], nx), "a" in fl, dyn[j], late, o); add(st(y, p), t - h + late * o["late"], g)
