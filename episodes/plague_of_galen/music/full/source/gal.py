"""THE PLAGUE OF GALEN: the instruments and the desk shared by the three previews. The scores are v1_imperial.py, v2_fever.py and v3_falling.py.
Real recordings: a seven-string lyre (cithara), a nylon and a fretted string (the Roman lute, pandura), oboe and reed pipes (the aulos, the double pipe of antiquity), old trombones, tuba, horn and trumpet (cornu and buccina), frame drums, darbuka, castanets (krotala), wood, hand cymbals, a jazz bass.
Synthesised: kicks, two of the basses, part of the claps and hats, chord stabs. There is no voice in it and nothing that imitates one."""
import functools, os, re, zlib
import numpy as np, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
from numba import njit
from dsp import SR, filt, compressor_gain, limiter_gain
from synthcore import osc_saw, osc_pulse, ladder, pingpong
TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
rng = lambda *k: np.random.default_rng(zlib.crc32(repr(k).encode()))
def bw(x, k, f, o=2, zero=False): s = butter(o, f, k, fs=SR, output="sos"); return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
bp = lambda x, a, b, o=2: bw(x, "band", [a, b], o)
def memo(f): return functools.lru_cache(maxsize=4096)(f)
def tt(d): return np.arange(int(d * SR)) / SR
def st(y, p=0.): a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5
def ends(y, a=.0005, r=.004):
    y = y.copy(); i, j = max(int(a * SR), 1), max(int(r * SR), 1); j = min(j, len(y)); w = np.linspace(0, 1, i); z = np.cos(np.linspace(0, np.pi / 2, j)) ** 2; y[:i] *= w if y.ndim == 1 else w[:, None]; y[-j:] *= z if y.ndim == 1 else z[:, None]; return y
def over(x, fn, k=4): return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[: len(x)]
def drive(x, g, bias=0.): return over(x, lambda u: (np.tanh(g * u + bias) - np.tanh(bias)) / (np.tanh(g * .7 + bias) - np.tanh(bias)) * .7)
def unit(x, p=1.): return x / (np.abs(x).max() + 1e-12) * p
def rms1(x, d=.12): return x / (np.sqrt((x[: int(d * SR)] ** 2).mean()) + 1e-9) * .1
def mixin(*ys):
    n = max(len(y) + int(o) for y, g, o in ys); z = np.zeros((n,) + ys[0][0].shape[1:])
    for y, g, o in ys: z[int(o):int(o) + len(y)] += g * y
    return z


# ================================================================ score
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nn(s): g = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s); return 12 * (int(g[3]) + 1) + PC[g[1]] + {"#": 1, "b": -1, "": 0}[g[2]]
def ns(s): return [nn(x) for x in s.split()]
class Clock:
    """bar 0 begins on the DROP; `up` beats of opening before it; swing = where the second sixteenth of a pair falls (.5 = straight)"""
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("GALEN_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
    def t(s, bar, x=0.):
        g = bar * 16 + x; e = np.floor(g / 2); r = g - 2 * e; p = r * 2 * s.sw if r <= 1 else 2 * s.sw + (r - 1) * 2 * (1 - s.sw); return s.drop + (2 * e + p) * s.beat / 4
    def d(s, bar, x, l): return s.t(bar, x + l) - s.t(bar, x)
def line(C, bar, tx):
    """'step length note [strength] [<X5 slides up from X5] [>X5 slides on to X5] [~ vibrato] [g grace note] [n sung anew]' | ... -> list of dicts"""
    o = []
    for q in tx.split("|"):
        w = q.split()
        if not w: continue
        e = dict(s=float(w[0]), l=float(w[1]), m=nn(w[2]), v=1., frm=None, to=None, fl="", bar=bar); e["t"], e["d"] = C.t(bar, e["s"]), C.d(bar, e["s"], e["l"])
        for x in w[3:]:
            if x[0] == "<": e["frm"] = nn(x[1:])
            elif x[0] == ">": e["to"] = nn(x[1:])
            elif x[0].isdigit() or x[0] == ".": e["v"] = float(x)
            else: e["fl"] += x
        o.append(e)
    return o
def grid(tx): return [(i, int(c) / 9) for i, c in enumerate(tx.replace(" ", "").replace("|", "")) if c != "."]
HANDS = dict(lead=.0022, low=.003, pizz=.004, drum=.0028, darb=.0026, cong=.003, wood=.003, krot=.003, riq=.003, shaker=.003, horn=.003, chop=.003, mute=.003, lead2=.0022, ost=.003, reply=.003)
class Bus(dict):
    """every layer is a track; what is played by hand is never exactly on the grid (a few thousandths of a second, always the same ones), what is a machine is"""
    def __init__(s, n): super().__init__(); s.n = n; s.k = 0
    def add(s, name, y, t, g=1., p=None):
        q = HANDS.get(name)
        if q and t > .05: t += float(np.clip(rng("hand", name, round(t, 3)).normal(0, q), -2 * q, 2 * q))
        if p is not None: y = st(y, p)
        x = s.setdefault(name, np.zeros((s.n, 2))); i = int(round(t * SR)); y = y if y.ndim == 2 else np.stack([y, y], 1)
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), s.n - i)
        if k > 0: x[i:i + k] += g * y[:k]


# ================================================================ drums
def kick(f1=47., mid=95., knock=300., tm=.024, tk=.006, hold=.055, dec=.060, length=.32, g=1.7, click=.30, wood=.25, seed="k"):
    """a club drum: deep sine that falls in two stages, a knock in the chest, a beater, a trace of a real drum"""
    t = tt(length); f = f1 + mid * np.exp(-t / tm) + knock * np.exp(-t / tk) + 1500 * np.exp(-t / .0011); y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1., np.exp(-(t - hold) / dec)); y = drive(y, g, .08)
    r = rng(seed); c = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .0020) + .7 * bp(r.standard_normal(len(t)), 900, 3500) * np.exp(-t / .006); b = hp(S.drum("kick_r", .98, idx=0)[: len(t)], 500); b = np.pad(b, (0, len(t) - len(b))); return ends(unit(y) + click * unit(c) * .55 + wood * unit(b) * np.exp(-t / .03), .0002, .02)


@memo
def clap(i=0, v=1., real=1., snare=.7):
    """hands left, right and in the middle, a noise clap, a dry snare"""
    r = rng("clap", i); u = rms1; t = tt(.26); n = np.zeros(len(t)); B = (0., .0095, .0185, .027)
    for j, b in enumerate(B): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.070 if j == 3 else .0042)) * (1. if j == 3 else .85)
    n = u(hp(bp(n, 850, 8000), 500)); m = [(st(n, 0.), .75, 0), (st(u(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)), (st(u(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)), (st(u(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0), (st(u(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    y = mixin(*m); k = .32; return over(y, lambda q: k * np.tanh(q / k)) * v


@memo
def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_); d = .085 if open_ else .022; t = tt(.24 if open_ else .09); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 14000) * 1.3 + .5 * r.standard_normal(len(t)), 14000), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d); q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500); return ends(mixin((rms1(y, .03), .5, 0), (rms1(q, .03), .8, 0)), .0003, .01) * v
@memo
def shaker(v=1., i=0): return hp(S.drum("shaker_s", .8, idx=i), 3500) * v
@memo
def crash(v=1., p=2.): y = S.drum("bo_l", .9, pitch=p); return rms1(hp(y, 700), .1) * np.exp(-np.arange(len(y)) / SR / .55) * v
def boom(f=46., d=.9, v=1.): t = tt(d); return ends(np.sin(TAU * np.cumsum(f + 70 * np.exp(-t / .045)) / SR) * np.exp(-t / (d * .33)), .001, .05) * v


# ================================================================ basses: (midi, seconds, slide to)
def _curve(m, d, to, frm=None, gat=.45, gt=.45, snap=0., ts=.010, gin=.05):
    t = tt(d + .03); p = np.full(len(t), float(m))
    if frm is not None: q = np.clip(t / gin, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    if to is not None: q = np.clip((t - gat * d) / max(gt * d, .001), 0, 1); p += (to - m) * q * q * (3 - 2 * q)
    return t, p + snap * np.exp(-t / ts)
def _gate(y, t, d, r=.020): return ends(y * np.where(t < d, 1, np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2), .0012, .003)
def elastic(m, d, to=None, frm=None, v=1., idx=2.9, tau=.070, floor=.55, sub=.85, g=1.9):
    """V1: a rubber string. One sine bends another (FM): the front barks, the body stays round, the pitch stretches from note to note"""
    t, p = _curve(m, d, to, frm, .40, .52, 5., .009, .06); ph = TAU * np.cumsum(hz(p)) / SR; I = floor + idx * v * np.exp(-t / tau); y = np.sin(ph + I * np.sin(ph)) + .30 * np.sin(2 * ph + .6 * I * np.sin(ph)) * np.exp(-t / .12); y = lp(y, 2600, 1); y = drive(y * .6, g, .10) + sub * .55 * np.sin(ph); return _gate(y * (.72 + .28 * np.exp(-t / .16)), t, d) * v
def roller(m, d, to=None, frm=None, v=1., fc=230., env=1500., dec=.036, res=.32, g=2.1, sub=.75):
    """V2: the engine of a rolling bass: saw and square through a filter that snaps shut on every sixteenth, a clean sine below"""
    t, p = _curve(m, d, to, frm, .45, .45, 3., .006); f = hz(p); x = .62 * osc_saw(f, .1) + .42 * osc_pulse(f, np.full(len(f), .44), .3) + .22 * osc_saw(f * 2.006, .6); y = ladder(x * .55, np.clip(fc * 2 ** ((p - m) / 24) + env * v * np.exp(-t / dec) + 160 * np.exp(-t / .2), 60, 9000), res, 1.6)
    y = drive(y, g, .10) + sub * .42 * np.sin(TAU * np.cumsum(f) / SR); return _gate(y * (.7 + .3 * np.exp(-t / .1)), t, d, .012) * v
def donk(m, d, to=None, frm=None, v=1., g=2.0, sub=.8, bark=3.6):
    """V3: a festival donk: a hollow, wooden bounce (two FM pairs an octave apart), square shoulders, a clean sub"""
    t, p = _curve(m, d, to, frm, .45, .40, 7., .008); f = hz(p); ph = TAU * np.cumsum(f) / SR; a = np.sin(ph + (.5 + bark * v * np.exp(-t / .045)) * np.sin(2 * ph)) + .55 * np.sin(2 * ph + 1.9 * np.exp(-t / .030) * np.sin(6 * ph)) * np.exp(-t / .085); q = ladder(osc_pulse(f, np.full(len(f), .5), .25) * .5, np.clip(260 + 1300 * v * np.exp(-t / .06), 60, 6000), .25, 1.4)
    y = drive(lp(a, 3200, 1) * .5 + .55 * q, g, .12) + sub * .5 * np.sin(ph); return _gate(y * (.65 + .35 * np.exp(-t / .13)), t, d, .016) * v


# ================================================================ strings that bend
def _bend(d, frm, to, vib, tin=.055, up=.5):
    b = []; T = np.arange(0, d + .7, .004); p = np.zeros(len(T))
    if frm: q = np.clip((T - .018) / tin, 0, 1); p += frm * (1 - q * q * (3 - 2 * q))
    if to: q = np.clip((T - up * d) / max(.35 * d, .03), 0, 1); p += to * q * q * (3 - 2 * q)
    if vib: p += vib * np.clip((T - .13) / .12, 0, 1) * np.sin(TAU * 5.7 * (T - .13))
    return [(float(a), float(c)) for a, c in zip(T, p)] if (frm or to or vib) else None
def nail(i=0, f=(2600, 7500), dec=.0032): t = tt(.03); return ends(unit(bp(rng("nail", i).standard_normal(len(t)), *f) * np.exp(-t / dec)), .0002, .004)
def stab(ms, d, v=1., bright=3600., dec=.09, base=500., spread=.14):
    """chord stab of a modern club: detuned saws, a filter that closes at once, wide"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.4, .35, 1.)): y = osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i + .31 * j) % 1); o += st(y, (-.9, .5, -.5, .9)[i]) * .5
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .22 / len(ms) ** .5, e, .18, 1.3) for c in (0, 1)], 1); return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.5 + .5 * np.exp(-t / .1)))[:, None], .001, .003) * v


# ================================================================ one breath, many notes
def _legato(bank, seq, rel=.09, glide=.07, start=.10, X=.045, idx=0, maxs=5., att=.02, vib=0., rate=5.6, fall=0., zone=0.):
    """one recording per note, each sliding in from the note before; -> wave, offset of its first sample"""
    n = int((max(e["t"] + e["d"] for e in seq) - seq[0]["t"] + rel + .2) * SR); y = np.zeros(n); t0 = seq[0]["t"]
    for i, e in enumerate(seq):
        pr = seq[i - 1] if i else None; nx = seq[i + 1] if i + 1 < len(seq) else None; tied = pr is not None and e["t"] - pr["t"] - pr["d"] < .02; on = nx is not None and nx["t"] - e["t"] - e["d"] < .02; frm = e["frm"] if e["frm"] is not None else pr["m"] if tied else None
        if frm is not None: frm = e["m"] + float(np.clip(frm - e["m"], -maxs, maxs))
        lead = X if tied else 0.; D = e["d"] + lead; T = np.arange(0, D + rel + .02, .005); b = np.zeros(len(T))
        if vib: b += vib * np.clip((T - .16) / .18, 0, 1) * np.sin(TAU * rate * T)
        if e["to"] is not None: q = np.clip((T - .55 * D) / (.4 * D), 0, 1); b += (e["to"] - e["m"]) * q * q * (3 - 2 * q)
        if fall and not on: b -= fall * np.clip((T - D) / rel, 0, 1)
        z = S.play(bank, e["m"], D, 1., idx + i, X if on else rel, list(zip(T, b)), start=start if tied or start < .05 else .02, att=X if tied else att, tilt=False, frm=frm, glide=glide if e["frm"] is None else max(glide, .11), zone=zone); o = int((e["t"] - lead - t0) * SR); a = max(o, 0); z = z[a - o:]; z = z[: n - a]; y[a:a + len(z)] += z * e["v"]
    return y
# ================================================================ percussion of antiquity
@memo
def tympanum(v=1., i=0, p=0., kind="d", length=.45):
    """the frame drum: d = open stroke, k = finger at the rim, m = muted"""
    if kind == "d": a = S.drum("frame", min(.99, .3 + .7 * v), pitch=p, idx=i, length=length); b = S.drum("dar_d", min(.99, .3 + .7 * v), pitch=p - 3, idx=i, length=.3); return ends(mixin((a, 1., 0), (b, .5, 0)), .0003, .02) * v
    if kind == "m": return ends(mixin((S.drum("frame_m", min(.99, .3 + .7 * v), pitch=p + 2, idx=i), 1., 0), (S.drum("frame_sm", .9, pitch=p + 1, idx=i), .6, 0)), .0003, .02) * v
    return ends(mixin((S.drum("frame_sm", min(.99, .3 + .7 * v), pitch=p + 5, idx=i, decay=.09), .8, 0), (S.drum("dar_k", min(.99, .3 + .7 * v), pitch=p + 1, idx=i), .7, 0)), .0003, .01) * v
@memo
def darbuka(v=1., i=0, kind="d", p=0.):
    q = dict(d=("w_doum", "dar_d"), t=("w_tak", "dar_t"), k=("w_pa", "dar_k"))[kind]; return ends(mixin((S.drum(q[0], .9, pitch=p, idx=i), 1., 0), (S.drum(q[1], min(.99, .3 + .7 * v), pitch=p, idx=i), .55, 0)), .0003, .012) * v
@memo
def krotala(v=1., i=0, p=0.): return hp(S.drum("cast", .9, pitch=p, idx=i, decay=.05), 700) * v                       # hand clappers, the castanets of Rome
@memo
def scabellum(v=1., i=0, p=0.): return mixin((S.drum("wood", .5 + .45 * v, pitch=p - 4, idx=i, decay=.05), .8, 0), (S.drum("claves", .9, pitch=p - 9, idx=i, decay=.03), .35, 0)) * v   # the wooden clapper under a dancer's foot
@memo
def log(v=1., i=0, p=0., low=False): return ends(S.drum("log_l" if low else "log_h", .9, pitch=p, idx=i, decay=.10), .0003, .01) * v
@memo
def riq(v=1., i=0): return hp(mixin((S.drum("w_tamb", .9, idx=i, decay=.07), .8, 0), (S.drum("tamb2", .9, idx=i, decay=.05), .4, 0)), 1500) * v
@memo
def cymbala(v=1., i=0, p=0., d=.35): y = S.drum("fcym", .9, pitch=p, idx=i, length=d + .2); return ends(rms1(hp(y, 1200), .05) * np.exp(-np.arange(len(y)) / SR / d), .0003, .05) * v
@memo
def conga(v=1., i=0, kind="o", p=0.): return S.drum(dict(o="conga", m="conga_m", l="tumba")[kind], min(.99, .35 + .6 * v), pitch=p, idx=i, length=.32) * v


# ================================================================ plucked strings of antiquity
def pick(i=0, f=(2200, 7000), dec=.0030): t = tt(.03); return ends(unit(bp(rng("pick", i).standard_normal(len(t)), *f) * np.exp(-t / dec)), .0002, .004)
def _deep(k, m, D, i, b, z=0.):
    """one string: the lyre where it was recorded (E4 to B5), a tenth further at most"""
    return S.play(k, m, D, 1., i, .13, b, tilt=False, zone=z)
def lyre(m, d, v=1., i=0, frm=None, to=None, vib=0., ring=.34, wide=.55, body=.40, air=.18, bite=.6):
    """the lead of V1: a real lyre struck with a plectrum in the middle, two other takes (finger, nail) left and right, a nylon string below for wood and weight, a trace of the octave above"""
    D = max(d, ring); b = _bend(D, frm and frm - m, to and to - m, vib); y = [(st(_deep("lyre", m, D, i, b)), 1., 0), (st(_deep("lyre_f", m, D, i + 1, b), -.75), wide, 110), (st(_deep("lyre", m, D, i + 2, b), .75), wide, 260), (st(S.play("cg", m, D, 1., i, .10, b, tilt=False), .05), body, 20)]
    if m <= 79: y.append((st(S.play("dt_ff", m + 12, D * .7, 1., i, .10, b, tilt=False), .25), air, 40))
    y = mixin(*y); n = st(pick(i)) * .05 * bite; y[: len(n)] += n; return y * v
@memo
def lyre_mute(m, v=1., i=0): return mixin((S.play("lyre_m", m, .10, 1., i, .05, tilt=False), 1., 0), (S.play("cg", m, .06, 1., i, .05, tilt=False), .35, 0)) * v
def pandura(m, d, v=1., i=0, frm=None, to=None, vib=0., ring=.20, wide=.5, bite=.8, steel=.55):
    """the lead of V3: the long-necked lute of Rome. Double courses: a nylon string and a fretted steel string struck together, another pair a hair later on each side, a hard plectrum"""
    D = max(d, ring); b = _bend(D, frm and frm - m, to and to - m, vib, tin=.045); g = lambda c, z=0.: S.play("cg", m + c, D, 1., i, .09, b, tilt=False, zone=z); s = lambda c, z=0.: S.play("strum", min(m, 83) + c, D, 1., i, .08, b, tilt=False, zone=z)
    y = mixin((st(g(0.)), .9, 0), (st(s(.03), .1), steel, 60), (st(g(-.06, 3), -.7), wide, 300), (st(s(.07, 2), .7), wide * .8, 420), (st(S.play("lyre", m, D * .8, 1., i, .09, b, tilt=False), -.1), .30, 30)); n = st(pick(i, (2600, 8000), .0026)) * .06 * bite; y[: len(n)] += n; return y * v
def rake(add, notes, t0, t1, v0=.4, v1=.9, p0=-.6, p1=.6, k="lyre"):
    """the plectrum runs over all the strings"""
    for j, m in enumerate(notes): u = j / (len(notes) - 1); add(st(mixin((S.play(k, m, .45, 1., j, .2, tilt=False), .8, 0), (S.play("cg", m, .4, 1., j, .2, tilt=False), .4, 30)), p0 + (p1 - p0) * u), t0 + (t1 - t0) * u, v0 + (v1 - v0) * u)
def chop(ms, v=1., i=0, d=.055):
    """a short strummed chord, damped with the hand"""
    return mixin(*[(st(mixin((S.play("cg", m, d, 1., i, .04, tilt=False), .8, 0), (S.play("strum", min(m, 83), d, 1., i, .035, tilt=False), .5, 0)), -.5 + j / max(len(ms) - 1, 1)), 1., int(.007 * j * SR)) for j, m in enumerate(ms)]) * v


# ================================================================ the double pipe and the horns
def ornament(q, up, k=.036):
    """m = a quick turn over the note above, g = a grace note from below, t = a trill on the second half; `up(m, n)` gives the n-th neighbour in the scale of the piece"""
    o = []
    for e in q:
        a = min(k, e["d"] / 4)
        if "m" in e["fl"]: o += [{**e, "d": a}, {**e, "t": e["t"] + a, "d": a, "m": up(e["m"], 1), "frm": None}, {**e, "t": e["t"] + 2 * a, "d": e["d"] - 2 * a, "frm": None}]
        elif "g" in e["fl"]: o += [{**e, "d": a, "m": up(e["m"], -1), "v": e["v"] * .85}, {**e, "t": e["t"] + a, "d": e["d"] - a, "frm": None}]
        elif "t" in e["fl"]:
            h = e["d"] * .42; n = max(int((e["d"] - h) / .052) // 2 * 2, 2); s = (e["d"] - h) / n; o.append({**e, "d": h}); o += [{**e, "t": e["t"] + h + j * s, "d": s, "m": up(e["m"], 1) if j % 2 == 0 else e["m"], "frm": None} for j in range(n)]
        else: o.append(e)
    return o
def aulos(seq, idx=0, vib=.16, bite=.75, second=.55, breath=.012):
    """the double pipe with reeds: an oboe and a reed pipe play the same line, the second pipe a hair higher and to the side; a hard tongue on every new note; the reed rasps when it is blown hard. -> stereo"""
    a = _legato("ob_v", seq, .05, .030, .10, .018, idx, 4., .008, vib, 6.1); b = _legato("sq_l", seq, .05, .030, .12, .018, idx + 1, 4., .008, vib * .6, 5.6); c = _legato("ob_s", [{**e, "m": e["m"] + .09} for e in seq], .05, .034, .10, .020, idx + 1, 4., .010, vib * .8, 5.7); n = min(len(a), len(b), len(c)); a, b, c = a[:n], b[:n], c[:n]; t0 = seq[0]["t"]
    for j, e in enumerate(seq):
        pr = seq[j - 1] if j else None
        if pr is None or e["t"] - pr["t"] - pr["d"] > .02 or e["d"] > .09: q = S.play("ob_st", e["m"], min(e["d"], .10), 1., idx + j, .05, tilt=False) * e["v"]; o = int((e["t"] - t0) * SR); q = q[: n - o]; a[o:o + len(q)] += .55 * q
    x = a + .55 * b; x = drive(unit(eq(x, ("peak", 1150, .9, 3.), ("peak", 2500, 1., 1.), ("highshelf", 4500, .7, -4.))), 1.35, .15); f = np.sqrt(lp(x ** 2, 40, 1).clip(0)); r = bp(rng("reed", idx).standard_normal(n), 1500, 6500, 1) * f; m = x + breath * r; s = drive(unit(eq(c, ("peak", 1300, .9, 2.), ("highshelf", 4500, .7, -4.))), 1.2, .12); k = np.sqrt((x ** 2).mean() / ((s ** 2).mean() + 1e-12)); return mixin((st(m, -.12), 1., 0), (st(s * k, .6), second, 420), (st(b / (np.abs(b).max() + 1e-9) * .5, -.7), .35, 700)) * .1 / (np.sqrt((x ** 2).mean()) + 1e-9)
def cornu(ms, d=.22, v=1., i=0, dark=3100., rasp=1.3):
    """the curved war horn: old trombones, a tuba below, horn and trumpet above; low open fifths, short, a rough edge. One player is never exactly with the other"""
    y = [] if ms[0] < 45 else [(st(S.play("tuba_st", ms[0] - 12, d, 1., i, .07, tilt=False)), .7, 0)]          # short and bright, a listener network took them for a car horn; longer, darker and with a tuba below, for trombones
    for j, m in enumerate(ms):
        r = rng("cornu", i, j); o = int(r.uniform(0, .009) * SR); p = float(r.uniform(-.7, .7)); K = [("tuba_st", 1.)] if m < 41 else [("otb", 1.), ("tbn", .6)] if m < 57 else [("otb" if m <= 65 else "tpt", .9), ("horn_st" if m <= 62 else "tpt", .6)]
        for q, (k, g) in enumerate(K): y.append((st(S.play(k, m, d, 1., i + q, .07, tilt=False), p * (1 if q else -1)), g, o + 90 * q))
    y = mixin(*y); y = lp(over(y / (np.abs(y).max() + 1e-9), lambda u: (np.tanh(rasp * u + .12) - np.tanh(.12)) / np.tanh(rasp)), dark, 1); a = int(.012 * SR); y[:a] *= np.linspace(0, 1, a)[:, None] ** .7; return y * .3 * v


# ================================================================ the third bass: a real one
def finger(m, d, to=None, frm=None, v=1., i=0, sub=.8, g=1.7):
    """V3: a real jazz bass under the fingers, its own fundamental replaced by a clean sine so that every note weighs the same"""
    t, p = _curve(m, d, to, frm, .55, .40, 0.); b = [(float(a), float(c)) for a, c in zip(t[::200], (p - m)[::200])]; y = S.play("jbass_f", m, len(t) / SR - .03, 1., i, .03, b, tilt=False)[: len(t)]; y = np.pad(y, (0, len(t) - len(y))); y = hp(y, 1.35 * float(hz(m)), 2); y = drive(unit(y) * .8, g, .12); y = lp(y, 2600, 1); s = np.sin(TAU * np.cumsum(hz(p)) / SR); s = s + .18 * np.sin(2 * TAU * np.cumsum(hz(p)) / SR); return _gate((.62 * y + sub * .62 * s) * (.68 + .32 * np.exp(-t / .14)), t, d, .018) * v


# ================================================================ desk
M = pyln.Meter(SR)
@functools.lru_cache(None)
def ir(t60, pre, seed, bright=6500):
    n = int(t60 * 1.25 * SR); t = np.arange(n) / SR; o = []
    for c in (0, 1): r = rng("ir", seed, c); w = r.standard_normal(n); a = lp(w, bright, 1) * np.exp(-6.9 * t / t60) * np.clip(t / .006, 0, 1); b = lp(w, 2200, 1) * np.exp(-6.9 * t / (t60 * 1.15)) * np.clip(t / .006, 0, 1); o.append(.75 * a + .25 * b)
    y = np.stack(o, 1); y /= np.sqrt((y ** 2).sum(0)); return np.pad(y, ((int(pre * SR), 0), (0, 0)))
def hall(x, t60=1.4, pre=.02, seed=1, lo=300, hi=8000, bright=6500): y = np.stack([fftconvolve(x[:, c], ir(t60, pre, seed, bright)[:, c])[: len(x)] for c in (0, 1)], 1); return lp(hp(y, lo), hi)
def eq(x, *bands):
    for b in bands: x = filt(x, *b)
    return x
def side(x, g, f=250): m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; s = s + (db(g) - 1) * hp(s, f); return np.stack([m + s, m - s], 1)
@njit(cache=True)
def _follow(e, ga, gr):
    o = np.empty(len(e)); c = 0.
    for i in range(len(e)): v = e[i]; c = v + (c - v) * (ga if v > c else gr); o[i] = c
    return o
def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = 48; e = e[: len(e) // k * k].reshape(-1, k).max(1); o = _follow(e, np.exp(-.001 / a), np.exp(-.001 / r))
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)
def kickdip(n, kicks, depth, hold=.03, rel=.12):
    """what the kick does to the others: 0 on the beat, back to 1 in a smooth curve"""
    g = np.ones(n)
    for t in kicks:
        i = int((t - .004) * SR); k = int((.004 + hold + rel) * SR); q = np.arange(k) / SR; u = np.clip((q - .004 - hold) / rel, 0, 1); w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u)); j = min(k, n - i)
        if j > 0: g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]
def make_room(x, band, key, f, most, ref):
    """x steps back by at most `most` dB inside `band` while `key` sounds there"""
    k = env(bw(key, "band", f, 2, True), .006, .12); k = np.clip(k / (np.percentile(k[ref], 80) + 1e-9), 0, 1); part = bw(x, "band", band, 1, True); return x - part * (1 - db(-most * k))[:, None]
def loudness(y): return M.integrated_loudness(y if len(y) > .5 * SR else np.concatenate([y] * 3))
def desk(B, C, spec, kicks, busy):
    """spec: bus -> dict(l = loudness in the drop, or under the narrator for buses that start with 'i_'; hp, lp, eq, wide, dip = (depth, hold, release), hall, room, echo = sends in dB). `busy` = slice of the drop the levels are measured on -> dict of finished buses"""
    O, sends = {}, dict(hall=[], room=[], echo=[]); intro = slice(int(.02 * SR), int(C.drop * SR)); dips = {}
    for k, p in spec.items():
        if k not in B: continue
        x = B[k]; full_n = len(x)
        if k.startswith("i_"): x = x[: int((C.drop + 2.5) * SR)]                # the opening is over by then: no need to filter silence
        if p.get("hp"): x = hp(x, p["hp"], p.get("o", 2))
        if p.get("lp"): x = lp(x, p["lp"])
        x = eq(x, *p.get("eq", ()))
        if p.get("wide"): x = side(x, p["wide"])
        if p.get("mono"): q = x.mean(1); x = np.stack([q, q], 1)
        x = x * db(p["l"] - loudness(x[intro if k.startswith("i_") else busy if "win" not in p else slice(int(C.t(p["win"][0]) * SR), int(C.t(p["win"][1]) * SR))]))
        if p.get("soft"): c = db(p["l"] + p["soft"]); x = over(x, lambda u: np.sign(u) * np.where(np.abs(u) < .5 * c, np.abs(u), .5 * c + .5 * c * np.tanh((np.abs(u) - .5 * c) / (.5 * c))))          # the points of the plucks rounded off, so that the master does not have to
        if len(x) < full_n: x = np.pad(x, ((0, full_n - len(x)), (0, 0)))
        for s in sends:
            if s in p: sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips: dips[p["dip"]] = kickdip(len(x), kicks, *p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(len(next(iter(O.values()))), kicks, .5, .03, .17)
    if sends["hall"]: O["hall"] = hall(sum(sends["hall"]), spec["_"].get("t60", 1.6), .024, 1, 380, 8500, 7000) * pump
    if sends["room"]: O["room"] = hall(sum(sends["room"]), .45, .004, 2, 260, 9500, 8000)
    if sends["echo"]: e = sum(sends["echo"]); O["echo"] = pingpong(hp(e, 500), C.beat * .75, .34, 4200., 500., C.beat * .75) * pump
    return O


def master(x, C, target=-11.0, ceil=-2.4, n=6, tone=(("peak", 300, .8, -1.), ("highshelf", 6500, .7, -1.5)), z=20.):
    """glue of a decibel, a soft clipper on the drum tips, a last limiter; the bottom is mono. Worked out on the drop of the preview"""
    x = hp(x, 26); lo = lp(x, 120, 4); x = eq(x - lo + lo.mean(1, keepdims=True), *tone); w = slice(int(C.drop * SR), int(z * SR)); g0 = db(-14. - M.integrated_loudness(x[w])); g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]; c = db(ceil); k = 1.
    def clip(u): a = np.abs(u); e = .74 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    for _ in range(n): y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; k *= db(target - M.integrated_loudness((y * lim)[w]))
    y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; pk = np.abs(x * g * g0 * k)[w].max(); return y * lim, dict(gain_db=round(float(20 * np.log10(g0 * k)), 1), glue_db=round(float(-20 * np.log10(g[w].min())), 1), clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[w].min())), 2))
