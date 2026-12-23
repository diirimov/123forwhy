"""The players. Everything here turns a written note into a performance on a real recording (samp.py), except the ghost voice of A
(a theremin-like synth, deliberately not a human voice) and the electronic layer under the kick and the bass."""
import numpy as np
from studio import *
import samp as S
from samp import play, drum, flt

ST = lambda x: x if x.ndim == 2 else np.stack([x, x], 1)


class Band(Desk):
    """Desk with an upbeat: bar 0 starts `up` beats after sample 0; negative steps are the upbeat"""
    def __init__(s, name, bpm, swing=.5, length=15., up=0): super().__init__(name, bpm, swing, length); s.up = up; s.n_ = {}
    def t(s, bar, st=0.): return super().t(bar, st) + s.up * s.beat
    def k(s, key): s.n_[key] = s.n_.get(key, -1) + 1; return s.n_[key]
    def hum(s, a=.0022): return float(np.clip(s.r.normal(0, a), -2.2 * a, 2.2 * a))


def line(txt):
    """'st len note [vel] [flags]' separated by |  ->  [(st, len, midi, vel, flags)]"""
    o = []
    for q in txt.split("|"):
        f = q.split()
        if not f: continue
        v = .9; fl = []
        for x in f[3:]:
            try: v = float(x)
            except ValueError: fl.append(x)
        o.append((float(f[0]), float(f[1]), nn(f[2]), v, fl))
    return o


# ------------------------------------------------------------------------------------------------ rhythm section
def kick4(D, bar, sts, g=1., f1=52, hold=.05, dec=.09, real=.35, click=.35):
    for st in sts:
        t = D.t(bar, st); k = kick(f1, 215, .021, hold, dec, .32, 1.8, click); r = flt(drum("kick_r", .9), 70, 6000) * real * 6; m = max(len(k), len(r)); y = np.zeros(m); y[:len(k)] += k; y[:len(r)] += r * .5; y = over(y * .95, lambda u: np.tanh(1.35 * u) / 1.35); D.add("kick", y, t, g); D.kicks.append(t); D.note("kick", bar, st, 1, 36, g)


def bass_note(bank, m, d, vel=1., idx=0, frm=None, glide=.05, sub=1., bright=1., pop=0., fall=0.):
    """a real bass guitar above 95 Hz, a clean sine tracking the same note below: weight on every speaker, no mud"""
    bd = [(0, 0), (max(d - .07, .01), 0), (d + .04, -fall)] if fall else None
    y = sum(g * play(b, m, d, vel, idx, .028, frm=frm, glide=glide, bend=bd, tilt=False) for b, g in (bank.items() if isinstance(bank, dict) else [(bank, 1.)])); n = len(y); t = np.arange(n) / SR; p = np.full(n, float(m))
    if frm is not None: s = np.clip(t / glide, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    if bd: p += np.interp(t, [q[0] for q in bd], [q[1] for q in bd])
    f = hz(p); ph = TAU * np.cumsum(f) / SR; a = np.minimum(t / .004, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .028, 0, 1) * np.pi / 2) ** 2) * (.72 + .28 * np.exp(-t / .12))
    low = np.sin(ph) if m < 41 else (.75 * np.sin(ph) + .45 * np.sin(ph / 2)); w = drive(hp(y, 95) * 7., 1.5, .08) * (.55 + .45 * bright)
    if pop: w = w + pop * punch(ST(hp(y, 900) * 9), 8)[:, 0]
    return fade(.62 * low * a * vel * sub + .62 * w, .0015, .004)


def hats(D, bar, pat, bank="hh_c", bus="hat", p=-.2, length=None, g=1., hum=.0018, lay=None):
    for i, v in steps(pat): D.add(bus, drum(bank, v, length=length) * 10, D.t(bar, i) + D.hum(hum), g, p)


def hits(D, bar, pat, bank, bus, g=1., p=0., pitch=0., length=None, late=0., hum=.0018, key=None):
    for i, v in steps(pat):
        D.add(bus, drum(bank, v, pitch=pitch, length=length) * 10, D.t(bar, i) + late + D.hum(hum), g, p)
        if key: D.note(key, bar, i, 1, 38, v)


def backbeat(D, bar, sts=(4, 12), sn="sn", clap_=True, g=1., synth=.5):
    for st in sts:
        t = D.t(bar, st); D.add("snare", drum(sn, .95) * 10, t, g * .8); D.add("snare", drum("sn_o", .9) * 10, t, g * .35)
        if clap_: D.add("clap", clap(1., bar * 3 + st), t, g * synth); [D.add("clap", drum("clap_g", .9) * 10, t + D.hum(.004) + .002, g * .6, q) for q in (-.5, .45)]
        D.note("snare", bar, st, 1, 38, g)


# ------------------------------------------------------------------------------------------------ the ghost (A)
def ghost(seg, seed=0, late=0., flat=0., vib=.32, rate=5.4, port=.085, dark=1., sag=.5):
    """one breath: seg = [(t, dur, midi, vel, flags)]; slides between notes, vibrato that wakes up late, and a sag at the end of 's' notes"""
    t0 = seg[0][0]; T = seg[-1][0] + seg[-1][1] - t0 + .16; n = int(T * SR); t = np.arange(n) / SR; p = np.full(n, float(seg[0][2])); amp = np.zeros(n); dep = np.zeros(n); r = rng("ghost", seed)
    p += -2.2 * np.exp(-t / .028)
    for i, (a, d, m, v, fl) in enumerate(seg):
        a -= t0; b = a + d
        if i: m0 = seg[i - 1][2]; s = np.clip((t - (a - .018)) / port, 0, 1); p += (m - m0) * s * s * (3 - 2 * s)
        if "s" in fl: s = np.clip((t - (a + .45 * d)) / (.62 * d), 0, 1); p -= sag * s ** 1.6 * (t < b + .16) if i == len(seg) - 1 else sag * s ** 1.6 * np.clip((b - t) / .03, 0, 1)
        if "S" in fl: s = np.clip((t - (a + .25 * d)) / (.8 * d), 0, 1); p -= 7 * s ** 2.2
        e = np.clip((t - a) / .022, 0, 1) * np.clip((b + .02 - t) / .05, 0, 1); amp = np.maximum(amp, v * e * (.80 + .20 * np.sin(np.pi * np.clip((t - a) / d, 0, 1)))); dep = np.maximum(dep, np.clip((t - a - .11) / .22, 0, 1) * (t < b))
    p += vib * lp(dep, 12, 1) * np.sin(TAU * rate * t + r.uniform(0, 6)) + .035 * lp(r.standard_normal(n), 5, 1) * 60 + flat; f = hz(p); ph = TAU * np.cumsum(f) / SR; h = (1., .62, .40, .20, .13, .07, .045, .025); y = np.zeros(n)
    for k, a in enumerate(h, 1): y += a * dark ** (k - 1) * np.sin(k * ph + .3 * k * k) * (f * k < 9000)
    y = drive(y * .42, 1.6, .10); y = filt(filt(y, "peak", 620, 1.1, 3.), "peak", 2300, 1.2, 2.5); y = y * lp(amp, 40, 1); return fade(y, .002, .03), t0 + late


def legato(bank, seg, rel=.07, glide=.06, idx=0, start=.05, att=.02, maxgl=5):
    """a bowed or blown sample line with real portamento between neighbours: [(wave, t)]"""
    o = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i else None; tied = pr is not None and t - (pr[0] + pr[1]) < .03; frm = pr[2] if tied and abs(pr[2] - m) <= maxgl else (m - .8 if "u" in fl else None); bd = [(0, 0), (.45 * d, 0), (d, -.5), (d + rel, -.7)] if "s" in fl else None
        o.append((play(bank, m, d, v, idx + i, rel, bd, start, att if not tied else .008, frm=frm, glide=glide, tilt=False) * 7, t))
    return o


# ------------------------------------------------------------------------------------------------ the pack (B)
def howl(m, d, up=5., rise=.16, fall=5., fall_t=.24, vel=1., idx=0, vib=.28, rate=5.0, mic=.28, seed=0):
    """a real alto sax bent like a howl: climbs into the note, opens up, slides away"""
    y = 0
    for b, g in (("sax", 1.), ("sax_g", mic)):
        n = int((d + .1) * SR); t = np.arange(0, d + .1, .004); s = np.clip(t / rise, 0, 1); q = np.clip((t - (d - fall_t)) / (fall_t + .05), 0, 1); c = -up * (1 - s) ** 1.7 - fall * q ** 1.5 + vib * np.clip((t - rise - .08) / .2, 0, 1) * np.sin(TAU * rate * t)
        y = y + g * play(b, m, d, 1., idx, .09, list(zip(t, c)), .03, .02, tilt=False) * 7
    n = len(y); t = np.arange(n) / SR; e = .62 + .38 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7; return y * e * vel


def horn(bank, m, d, vel=1., idx=0, scoop=.6, fall=0., att=0., start=.004):
    bd = [(0, -scoop), (.035, 0), (max(d - .06, .04), 0), (d + .05, -fall)]; return play(bank, m, d, vel, idx, .05, bd, start, att, tilt=False) * 7


def section(D, bus, banks, bar, st, l, ms, vel=1., scoop=.5, fall=0., key=None, width=.45, spread=.004):
    """a horn section: one player per note, never exactly together, seated left to right"""
    d = D.d(bar, st, l)
    for i, m in enumerate(ms):
        b = banks[i % len(banks)]; D.add(bus, horn(b, m, d, vel, D.k(b), scoop, fall), D.t(bar, st) + abs(D.hum(spread)), 1. / len(ms) ** .5, width * (2 * i / max(len(ms) - 1, 1) - 1))
    if key: D.note(key, bar, st, l, ms[-1], vel)


def gtr_chord(ms, d, vel=1., up=False, idx=0, bank="gtr", strum=.011, rel=.03):
    n = int((d + rel + .06) * SR); y = np.zeros(n); q = ms[::-1] if up else ms
    for i, m in enumerate(q): x = play(bank, m, d, .9, idx + i, rel, tilt=False) * 7; S_ = int(i * strum * SR); k = min(len(x), n - S_); y[S_:S_ + k] += x[:k]
    return y / len(ms) ** .5 * vel


def wah(x, t0, bpm, lo=420, hi=2100, q=3.2, per=1., phase=0., env=None):
    """a pedal rocked in time with the beat (per = beats for one down-up)"""
    n = len(x); t = np.arange(n) / SR + t0; c = .5 - .5 * np.cos(TAU * (t * bpm / 60 / per + phase)); fc = lo * (hi / lo) ** (c if env is None else env); from dsp import svf_tv; return svf_tv(x, fc, q, "bp") * 1.6 + .18 * x


# ------------------------------------------------------------------------------------------------ keys and strings
def organ(ms, d, vel=1., idx=0): return sum(play("organ", m, d, .9, idx, .035, start=.06, att=.004, tilt=False) for m in ms) * 7 / len(ms) ** .5 * vel
def piano(ms, d, vel=1., bank="piano"): return sum(play(bank if vel > .75 else "piano_m", m, d, 1., 0, .05, tilt=False) for m in ms) * 7 / len(ms) ** .5 * vel


def strings(D, bus, bar, st, l, ms, vel=1., bank=("vn_su", "va_su"), att=.05, start=.10, rel=.10, swell=0., frm=None, bend=None):
    d = D.d(bar, st, l); 
    for i, m in enumerate(ms):
        b = bank[0] if m >= 62 or len(bank) == 1 else bank[1]
        for p, dz in ((-.55, 0), (.5, 2.5)):
            y = play(b, m, d, vel, D.k(b), rel, bend, start + .03 * (p > 0), att, zone=dz, frm=frm, glide=.09, tilt=False) * 7
            if swell: t = np.arange(len(y)) / SR; y = y * (1 - swell + swell * np.clip(t / d, 0, 1) ** 1.5)
            D.add(bus, y, D.t(bar, st) + abs(D.hum(.004)), .7 / len(ms) ** .5, p)


def spic(D, bus, bar, st, m, vel=1., bank="vn_sp", d=.16, oct_=None):
    for q in ([m] if oct_ is None else [m, m + oct_]): D.add(bus, play(bank, q, d, vel, D.k(bank), .08, tilt=False) * 7, D.t(bar, st) + D.hum(.0025) - .012, .8, .35 * (-1) ** D.k("sp"))


# ------------------------------------------------------------------------------------------------ the desk
FIXED = {}                                                              # (bus, n-th call) -> gain in dB: the fader positions of the approved demo
_LV = {"bus": None, "n": 0, "rec": None}


def level(x, target, M=None):
    """trim a bus to a loudness (gated, so rests do not count)"""
    import pyloudnorm as pyln
    k = (_LV["bus"], _LV["n"]); _LV["n"] += 1
    if k in FIXED: return x * db(FIXED[k])
    l = pyln.Meter(SR).integrated_loudness(x); g = target - l if np.isfinite(l) else 0.
    if _LV["rec"] is not None: _LV["rec"][k] = float(g)
    return x if not np.isfinite(l) else x * db(g)


def mixdown(D, T, FX, intro=None):
    """T: loudness target of every bus (LUFS). FX: bus -> dict(hp, lp, eq=[(kind, f, q, g)], pump, room, plate, echo, width). Returns stems that add up to the mix"""
    n = D.n; pm = lambda d, h=.03, r=.17: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2))
    for b, x in D.bus.items():
        f = FX.get(b, {}); y = floor_(x); _LV.update(bus=b, n=0)
        if f.get("hp"): y = hp(y, f["hp"])
        if f.get("lp"): y = lp(y, f["lp"])
        for e in f.get("eq", []): y = filt(y, *e)
        if f.get("punch"): y = punch(y, f["punch"])
        if f.get("squash"): y = squash(level(y, -18), *f["squash"])
        if f.get("mono"): y = np.repeat(y.mean(1, keepdims=True), 2, 1)
        if f.get("soft"): y = level(y, -18); c_ = db(f["soft"]); y = over(y, lambda u: c_ * np.tanh(u / c_))                # rounds the needle peaks, keeps the body
        y = level(y, T[b])
        if intro and b in intro: k = int(D.t(2) * SR) - 240; g = np.full(n, 1.); g[:k] = db(intro[b]); g[k:k + 240] = np.linspace(db(intro[b]), 1, 240); y = y * g[:, None]
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .17))
        rm += y * f.get("room", 0); pl += y * f.get("plate", 0); ec += y * f.get("echo", 0); out[b] = y
    d = D.beat * D.__dict__.get("echo", .75); space = verb(rm, .45, .004, 1.1, 5, .30) + verb(pl, D.__dict__.get("t60", 1.4), .018, .9, 9, None, 300, 8000) * pm(.45) + pingpong(ec, d, .34, 3800, 380) * pm(.35)
    out["space"] = space; return out
