"""THE SPANISH FLU: a dance band of 1918 and the desk, shared by the three previews. The scores are in v1_swing.py, v2_blue.py and v3_rag.py.
Real recordings (all CC0): trumpets (open and muted), old trombone, clarinet, tuba, two old upright pianos, double bass, violins, violas, cellos, drum kit, rope drum, woodblock, tambourine, hands.
Synthesised: kicks, the electric basses, part of the claps and hats, the club layers under the leads. No voices of any kind."""
import functools, os, re, zlib
import numpy as np, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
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
    def __init__(s, bpm, up, bars, swing=.5): bars = int(os.environ.get("FLU_BARS", bars)); s.bpm, s.up, s.bars, s.sw = bpm, up, bars, swing; s.beat = 60 / bpm; s.drop = up * s.beat; s.end = (up + bars * 4) * s.beat; s.n = int((s.end + 1.5) * SR)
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
class Bus(dict):
    def __init__(s, n): super().__init__(); s.n = n
    def add(s, name, y, t, g=1., p=None):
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


def clap(i=0, v=1., noise=.5, hands=.5, body=1., p=0.):
    """the backbeat: a real tight snare, one pair of real hands left and right, a short breath of noise. (The first one, layers of clapping noise, dragged all three grooves down in the listening tests)"""
    a = hp(S.drum("sn", .98, idx=i, pitch=p, length=.2), 130); c = hp(S.drum("clap_g", .92, idx=i), 500); d = hp(S.drum("clap_1", .99, idx=i), 500); t = tt(.18); n = bp(rng("n", i).standard_normal(len(t)), 1500, 9000, 1) * np.exp(-t / .045)
    y = mixin((st(rms1(a)), body, 0), (st(rms1(c), -.5), hands, 120), (st(rms1(d), .5), hands, 260), (st(rms1(n)), noise, 0)); k = .35; return over(y, lambda q: k * np.tanh(q / k)) * v


def hat(v=1., i=0, open_=False, tone=1.):
    r = rng("hat", i % 7, open_); d = .085 if open_ else .022; t = tt(.24 if open_ else .09); m = sum(np.sign(np.sin(TAU * f * 1.62 * tone * float(r.uniform(.996, 1.004)) * t + r.uniform(0, 6))) for f in (205.3, 304.4, 369.6, 522.7, 540., 800.)) / 6
    y = hp(lp(bp(m, 5500, 14000) * 1.3 + .5 * r.standard_normal(len(t)), 14000), 6500, 3) * np.exp(-np.maximum(t - (.03 if open_ else 0), 0) / d); q = hp(S.drum("hh_o", .8, length=.20, idx=i) if open_ else S.drum("hh_c", min(.3 + .6 * v, .95), idx=i), 4500); return ends(mixin((rms1(y, .03), .5, 0), (rms1(q, .03), .8, 0)), .0003, .01) * v
def bo(v=1., i=0, p=2., length=.34): return ends(rms1(hp(S.drum("piatti", .9, pitch=p, idx=i, length=length), 500), .08), .0004, .1) * v
def shaker(v=1., i=0): return hp(S.drum("shaker_s", .8, idx=i), 3500) * v
def crash(v=1., p=0.): y = S.drum("crash", .95, pitch=p); return rms1(hp(y, 600), .1) * np.exp(-np.arange(len(y)) / SR / .7) * v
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



# ================================================================ the band of 1918
def tone(m, d, g=1.): t = tt(d); return np.sin(TAU * hz(m) * t) * g
def trumpet(e, i=0, bank="tp", long_="tp_l", side=.25, low=0., drive_=.4):
    """the lead: one trumpet in the middle, two colleagues half as loud left and right (another take, a few cents and milliseconds off). Short notes are real staccatos, long ones a held note with the staccato's bite in front. '~' = vibrato, 's' = the lip shake of a hot trumpet; '<X5' = scooped in from X5"""
    m, d = e["m"], e["d"]; T = np.arange(0, d + .3, .004); o = []
    for j, (g, p, late, c) in enumerate(((1., 0., 0., 0.), (side, -.7, .011, -.07), (side, .7, .007, .06))):
        b = np.full(len(T), c); fl = e["fl"]
        if "~" in fl: b = b + .22 * np.clip((T - .10) / .12, 0, 1) * np.sin(TAU * 5.8 * T + j)
        if "s" in fl: b = b + .85 * np.clip((T - .11) / .05, 0, 1) * (.5 - .5 * np.cos(TAU * 7.6 * (T - .11)))
        if e["to"] is not None: q = np.clip((T - .6 * d) / (.35 * d), 0, 1); b = b + (e["to"] - m) * q * q * (3 - 2 * q)
        bend = list(zip(T, b)); D = max(d * .93, .085); short = d < .19
        if short: y = S.play(bank, m, D, 1., i + j, .055, bend, tilt=False, frm=e["frm"], glide=.045)
        else: a = S.play(bank, m, min(D, .22), 1., i + j, .10, bend, tilt=False, frm=e["frm"], glide=.05); h = S.play(long_, m, D, 1., i + j, .07, bend, start=.03, att=.03, tilt=False, frm=e["frm"], glide=.05); y = mixin((a, .75, 0), (h, .85, 0))
        o.append((st(y, p), g, int(late * SR)))
        if low and j == 0: o.append((st(S.play("ot" if short else "ot_l", m - 12, D, 1., i, .06, [(float(t), float(c_)) for t, c_ in bend], tilt=False, frm=e["frm"] and e["frm"] - 12, glide=.05), .12), low, int(.004 * SR)))
    y = mixin(*o) * 1.8; return over(y, lambda u: np.tanh(drive_ * u) / drive_) * e["v"]
def bones(ms, d, v=1., i=0, fall=False, frm=None, spread=.45):
    """low brass: old trombones, a tuba under them. Open fifths, never close chords (those sound like a car horn). fall = a real recorded fall"""
    o = []
    for j, m in enumerate(ms):
        if fall and m <= 59: y = S.play("ot_f", m, max(d, .34), 1., i + j, .10, tilt=False)
        elif d < .2: y = S.play("ot", m, max(d, .10), 1., i + j, .07, tilt=False, frm=frm and m + frm, glide=.06)
        else: y = mixin((S.play("ot", m, .2, 1., i + j, .1, tilt=False, frm=frm and m + frm, glide=.09), .7, 0), (S.play("ot_l", m, d, 1., i + j, .08, start=.03, att=.03, tilt=False, frm=frm and m + frm, glide=.09), .8, 0))
        o.append((st(y, (-spread, spread, 0.)[j % 3]), 1., int(.004 * j * SR)))
    return mixin(*o) * v
def tuba(m, d, v=1., i=0): return S.play("tu", m, max(d, .12), 1., i, .06, tilt=False) * v
def clarinet(seq, i=0, vib=.12, bite=.9):
    """running figures: real staccatos melted into a held tone (long high notes were heard as a car horn: this clarinet always moves)"""
    y = _legato("cl_l", seq, .06, .035, .12, .020, i, 3., .012, vib); t0 = seq[0]["t"]
    for k, e in enumerate(seq): a = S.play("cl", e["m"], min(max(e["d"], .08), .16), 1., i + k, .05, tilt=False); n = int((e["t"] - t0) * SR); a = a[: len(y) - n]; y[n:n + len(a)] += bite * e["v"] * a
    return y
def upright(m, d, v=1., i=0, ring=.13, octave=.3, wide=.45, soft=0., detune=.022, under=0.):
    """an old bar-room upright: the Knight in front, the Yamaha behind it a hair out of tune, the octaves the right hand strikes with it. (Three pianos six cents apart were heard as a mandolin)"""
    D = max(d, ring); f = lambda b, n, c, k=0: S.play(b, n + c, D, 1., i + k, .10, tilt=False); y = [(st(f("kn", m, 0.), -wide * .5), 1., 0), (st(f("ya", m, detune), wide), .42, 40)]
    if octave and m + 12 <= 103: y.append((st(f("kn", m + 12, 0.), wide * .6), octave, 70))
    if under: y.append((st(f("kn", m - 12, 0.), 0.), under, 30))
    y = mixin(*y)
    if soft: y = (1 - soft) * y + soft * lp(y, 1400, 1)
    return y * v
def slap(m, d, v=1., i=0): return S.play("upright", m, max(d, .12), 1., i, .05, tilt=False) * v
def spic(m, v=1., i=0, sect="vn", ring=.42, p=None, two=True):
    """a section of strings, bow off the string: the stroke is left to ring (cut short it sounds like cheap MIDI); two takes, left and right"""
    b = dict(vn="vn_sp", va="va_sp", vc="vc_sp")[sect]; a = S.play(b, m, ring, 1., i, .12, tilt=False)
    if not two: return st(a, p or 0.) * v
    c = S.play(b, m + .05, ring, 1., i + 1, .12, tilt=False); q = .5 if p is None else p; return mixin((st(a, -q), 1., 0), (st(c, q), .9, int(.006 * SR))) * v
def pluck(m, d, v=1., bright=4200., dec=.075, base=420., spread=.09, sub=.35, octave=.35):
    """the club layer under a lead: a short, closed saw with a sine body; heard as weight, not as an instrument of its own"""
    n = int((d + .06) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for i, c in enumerate((-1., -.35, .4, 1.)): o += st(osc_saw(np.full(n, float(hz(m + c * spread))), (.21 * i) % 1), (-.8, .4, -.4, .8)[i]) * .3
    if octave: o += st(osc_pulse(np.full(n, float(hz(m + 12))), np.full(n, .5), .3), 0.) * octave * .3
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .5, e, .16, 1.3) for c in (0, 1)], 1) + st(np.sin(TAU * hz(m) * t), 0.) * sub * .3; return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .055, 0, 1) * np.pi / 2) ** 2) * (.45 + .55 * np.exp(-t / .12)))[:, None], .0012, .003) * v
def rope(v=1., i=0, p=0., low=False, decay=None): return S.drum("rope_l" if low else "rope", min(.99, v), pitch=p, idx=i, decay=decay) / max(v, .05) * v
def ghost(v=1., i=0): return S.drum("sn_g", .9, idx=i) * v
def cross(v=1., i=0, p=0.): return S.drum("cross", .95, idx=i, pitch=p) * v
def ride(v=1., i=0): return hp(S.drum("ride_r", .4 + .55 * min(v, 1), idx=i, length=.32), 1800) * v
def block(v=1., i=0, p=0): return S.drum("wood_f", .95, pitch=p, idx=i) * np.exp(-np.arange(int(len(S.drum("wood_f", .95, pitch=p, idx=i)))) / SR / .045) * v
def tamb(v=1., i=0): return hp(S.drum("tamb2", .9, idx=i, length=.16), 2500) * v
def snap(v=1., i=0): return S.drum("snap", .95, idx=i) * v
def stomp(v=1., i=0): return S.drum("stomp2", .95, idx=i) * v
def bdrum(v=1., i=0, p=0., length=.5): return S.drum("gran", .9, pitch=p, idx=i, length=length) * v
def press(add, t0, t1, v0, v1, n, f=rope, p=0.):
    """a press roll on the rope drum, straight into the beat"""
    for k in range(n): u = k / n; add(st(f(1., k, p), (-.2, .2)[k % 2]), t0 + (t1 - t0) * u, v0 + (v1 - v0) * u ** 1.3)


# ================================================================ basses of this episode
def bounce(m, d, to=None, frm=None, v=1., g=2.1, sub=.95, bark=2.7, wood=.30, i=0):
    """V1: half rubber, half double bass: an FM bark that closes at once, a round body, the slap of a real string on top"""
    t, p = _curve(m, d, to, frm, .45, .45, 4., .008, .05); f = hz(p); ph = TAU * np.cumsum(f) / SR; y = np.sin(ph + (.45 + bark * v * np.exp(-t / .055)) * np.sin(ph)) + .42 * np.sin(2 * ph + 1.3 * np.exp(-t / .05) * np.sin(ph)) * np.exp(-t / .14); y = drive(lp(y, 2600, 1) * .6, g, .10) + sub * .55 * np.sin(ph)
    w = hp(slap(m + 12 if m < 36 else m, d, 1., i), 260); k = min(len(w), len(y)); y[:k] += wood * unit(w[:k]) * np.exp(-np.arange(k) / SR / .06); return _gate(y * (.70 + .30 * np.exp(-t / .13)), t, d, .018) * v
def deep(m, d, to=None, frm=None, v=1., g=2.4, sub=1.05, fc=210., env_=1250., dec=.055, res=.30):
    """V2: the bass you feel in the floor: two saws and a square behind a filter that snaps, a heavy clean sine under them, a hard front"""
    t, p = _curve(m, d, to, frm, .45, .45, 5., .007, .05); f = hz(p); x = .55 * osc_saw(f * .9965, .1) + .55 * osc_saw(f * 1.0035, .6) + .45 * osc_pulse(f, np.full(len(f), .42), .3); y = ladder(x * .5, np.clip(fc + env_ * v * np.exp(-t / dec) + 130 * np.exp(-t / .25), 60, 9000), res, 1.7); ph = TAU * np.cumsum(f) / SR
    y = drive(y, g, .12) + sub * .5 * np.sin(ph) + .10 * np.sin(2 * ph) * np.exp(-t / .2); return _gate(y * (.68 + .32 * np.exp(-t / .12)), t, d, .016) * v
def pump(m, d, to=None, frm=None, v=1., g=1.9, sub=.95, i=0):
    """V3: the left hand of the piano as a club bass: a hollow organ tone with a knock, square shoulders"""
    t, p = _curve(m, d, to, frm, .45, .40, 6., .008, .05); f = hz(p); ph = TAU * np.cumsum(f) / SR; a = np.sin(ph) + .55 * np.sin(2 * ph) + .30 * np.sin(3 * ph) * np.exp(-t / .16) + .22 * np.sin(4 * ph) * np.exp(-t / .10) + .9 * v * np.sin(ph * 5 + .5) * np.exp(-t / .022); q = ladder(osc_pulse(f, np.full(len(f), .5), .25) * .5, np.clip(300 + 1500 * v * np.exp(-t / .05), 60, 6000), .22, 1.4)
    y = drive(a * .38 + .5 * q, g, .10) + sub * .45 * np.sin(ph); return _gate(y * (.72 + .28 * np.exp(-t / .13)), t, d, .016) * v


def both(*q): n = min(len(y) for y, g in q); return sum(g * y[:n] for y, g in q)


# ================================================================ helpers
def _bend(d, frm, to, vib, tin=.055, up=.5):
    b = []; T = np.arange(0, d + .7, .004); p = np.zeros(len(T))
    if frm: q = np.clip((T - .018) / tin, 0, 1); p += frm * (1 - q * q * (3 - 2 * q))
    if to: q = np.clip((T - up * d) / max(.35 * d, .03), 0, 1); p += to * q * q * (3 - 2 * q)
    if vib: p += vib * np.clip((T - .13) / .12, 0, 1) * np.sin(TAU * 5.7 * (T - .13))
    return [(float(a), float(c)) for a, c in zip(T, p)] if (frm or to or vib) else None
def stab(ms, d, v=1., bright=3600., dec=.09, base=500., spread=.14):
    """chord stab of a modern club: detuned saws, a filter that closes at once, wide"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.4, .35, 1.)): y = osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i + .31 * j) % 1); o += st(y, (-.9, .5, -.5, .9)[i]) * .5
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .22 / len(ms) ** .5, e, .18, 1.3) for c in (0, 1)], 1); return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.5 + .5 * np.exp(-t / .1)))[:, None], .001, .003) * v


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
def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = 48; e = e[: len(e) // k * k].reshape(-1, k).max(1); o = np.empty(len(e)); c = 0.; ga, gr = np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e): c = v + (c - v) * (ga if v > c else gr); o[i] = c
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
        x = B[k]
        if p.get("hp"): x = hp(x, p["hp"], p.get("o", 2))
        if p.get("lp"): x = lp(x, p["lp"])
        x = eq(x, *p.get("eq", ()))
        if p.get("wide"): x = side(x, p["wide"])
        if p.get("mono"): q = x.mean(1); x = np.stack([q, q], 1)
        at = p.get("at"); x = x * db(p["l"] - loudness(x[intro if k.startswith("i_") else slice(int(C.t(at[0]) * SR), int(C.t(at[1]) * SR)) if at else busy]))          # at = (bar, bar): a player who only comes in later is levelled where he plays
        if p.get("soft"): c = db(p["l"] + p["soft"]); x = over(x, lambda u: np.sign(u) * np.where(np.abs(u) < .5 * c, np.abs(u), .5 * c + .5 * c * np.tanh((np.abs(u) - .5 * c) / (.5 * c))))          # the points of the plucks rounded off, so that the master does not have to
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


def master(x, C, target=-11.0, ceil=-2.4, n=6, tone=(("peak", 300, .8, -1.), ("highshelf", 6500, .7, -1.5)), z=15.):
    """glue of a decibel, a soft clipper on the drum tips, a last limiter; the bottom is mono. Worked out on the drop of the preview"""
    x = hp(x, 26); lo = lp(x, 120, 4); x = eq(x - lo + lo.mean(1, keepdims=True), *tone); w = slice(int(C.drop * SR), int(z * SR)); g0 = db(-14. - M.integrated_loudness(x[w])); g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]; c = db(ceil); k = 1.
    def clip(u): a = np.abs(u); e = .74 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    for _ in range(n): y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; k *= db(target - M.integrated_loudness((y * lim)[w]))
    y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; pk = np.abs(x * g * g0 * k)[w].max(); return y * lim, dict(gain_db=round(float(20 * np.log10(g0 * k)), 1), glue_db=round(float(-20 * np.log10(g[w].min())), 1), clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[w].min())), 2))
