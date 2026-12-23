"""THE DEADLY BLUE GLOW: the grid, the pattern language and the mixing desk shared by the three scores."""
import json, zlib
import numpy as np, pyloudnorm as pyln
from studio import Desk as _Desk, SR, nn, pan, verb, pump, punch, squash, hp, lp, over, master, limiter_gain
from synthcore import pingpong, chorus
from dsp import filt, db
import samp as S


class Desk(_Desk):
    """micro: where the four 16ths of a beat fall (fractions of the beat). Everybody plays on this grid, so nothing flams"""
    def __init__(s, name, bpm, micro=(0, .25, .5, .75), length=15.):
        super().__init__(name, bpm, .5, length); s.micro = (*micro, 1.); s.chords = []; s.cues = []; s.sections = []; s.ix = {}; s.final_t = None; s.on = {}; S.reset()

    def t(s, bar, st=0.): g = bar * 16 + st; e = np.floor(g / 4); r = g - 4 * e; i = int(r); f = r - i; return float((e + s.micro[i] + f * (s.micro[i + 1] - s.micro[i])) * s.beat)
    def idx(s, k): s.ix[k] = s.ix.get(k, -1) + 1; return s.ix[k]
    def j(s, ms): return float(np.clip(s.r.normal(0, ms), -2 * ms, 2 * ms)) / 1000
    def hit(s, bus, t): s.on.setdefault(bus, []).append(round(float(t), 4))


OPT = {"sc": "scoop", "fa": "fall", "gl": "glide", "gr": "growl"}


def toks(spec, tr=0):
    """'step:len:Note[:v][:sc=..:fa=..]' separated by spaces"""
    for tok in spec.split():
        p = tok.split(":"); v = 1.; kw = {}
        for o in p[3:]:
            if "=" in o: a, b = o.split("="); kw[OPT[a]] = float(b)
            else: v = float(o)
        yield float(p[0]), float(p[1]), nn(p[2]) + tr, v, kw


def mel(D, bar, spec, fn, bus, vel=.95, gate=.95, p=0., tr=0, log=None, hum=2.5, late=0., g=1., **fk):
    for st, l, m, v, kw in toks(spec, tr):
        t = D.t(bar, st); d = D.d(bar, st, l) * gate; y = fn(m, d, v * vel, idx=D.idx(bus), **{**fk, **kw}); D.add(bus, y, t + late / 1000 + (D.j(hum) if bar or st else 0), g, p); D.hit(bus, t)
        if log: D.note(log, bar, st, l, m, v)


def ribbon(D, bar, spec, fn, bus, vel=.95, gate=.97, p=0., tr=0, **k):
    """several notes on one breath: rests longer than a 16th start a new one"""
    N = [(D.t(bar, st), D.d(bar, st, l) * gate, m, v * vel, st, l) for st, l, m, v, _ in toks(spec, tr)]; run = [N[0]]
    for a, b in zip(N, N[1:] + [None]):
        if b is None or b[4] - (a[4] + a[5]) > 1.01: D.add(bus, fn([z[:4] for z in run], seed=D.idx(bus), **k), run[0][0], 1., p); run = []
        if b: run.append(b)


def stabs(D, bar, spec, table, fn, bus, vel=.9, gate=.92, p=0., hum=3., late=0., log=None, **k):
    """'step:len:Chord[:v]': the whole chord goes to fn"""
    for tok in spec.split():
        q = tok.split(":"); st, l, c = float(q[0]), float(q[1]), q[2]; v = float(q[3]) if len(q) > 3 else 1.; ms = [nn(x) for x in table[c].split()]; t = D.t(bar, st); D.add(bus, fn(ms, D.d(bar, st, l) * gate, v * vel, idx=D.idx(bus), **k), t + late / 1000 + (D.j(hum) if bar or st else 0), 1., p); D.hit(bus, t)
        if log: [D.note(log, bar, st, l, m, v) for m in ms]


def bassline(D, bar, spec, fn, vel=1., gate=.92, bus="bass", **k):
    for st, l, m, v, kw in toks(spec): t = D.t(bar, st); D.add(bus, fn(m, D.d(bar, st, l) * gate, v * vel, idx=D.idx("b%d" % m), **k), t); D.note("bass", bar, st, l, m, v)


def grid(p):
    """'9..5' = strokes 1-9 on the 16ths; spaces are ignored"""
    return [(i, int(c) / 9) for i, c in enumerate(p.replace(" ", "")) if c != "."]


def hits(D, bar, bus, name, pat, vel=1., p=0., late=0., hum=2., pitch=0., length=None, decay=None, upto=16, frm=0):
    """a drum of samp.KIT or a function(vel, seed)"""
    for st, v in grid(pat):
        if not frm <= st < upto: continue
        i = D.idx(bus + (name if isinstance(name, str) else "*")); w = float(np.clip(v * D.r.uniform(.93, 1.05), 0, 1)); y = S.drum(name, w, idx=i, pitch=pitch + float(D.r.uniform(-.12, .12)), length=length, decay=decay) if isinstance(name, str) else name(w, i); t = D.t(bar, st); D.add(bus, y, t + late / 1000 + (D.j(hum) if hum and (bar or st) else 0), vel, p); D.hit(bus, t)


def kicks(D, bar, sts, y, v=1.):
    for st in sts: t = D.t(bar, st); D.add("kick", y, t, v); D.kicks.append(t); D.hit("kick", t)


# ------------------------------------------------------------------------------------------------ the desk
LU = lambda x: pyln.Meter(SR).integrated_loudness(x)


def mixdown(D, MIX, T, dly, rides=(), log=None):
    """MIX[bus] = dict(hp, lp, eq=((f, q, dB),..), sat, wide, sc (dB under each kick), rel, room/plate/hall/dly = send dB); T[bus] = level in LU re the kick.
    rides: (bus or '*', bar from, step, bar to, step, dB) fader moves. Returns {bus: stereo}, they add up to the mix"""
    n = D.n; N = D.N; miss = set(D.bus) ^ set(MIX)
    if set(D.bus) - set(MIX): raise SystemExit(f"no channel for {set(D.bus) - set(MIX)}")
    k0 = LU(D.bus["kick"][:N]); out = {}; send = {q: np.zeros((n, 2)) for q in ("room", "plate", "hall", "dly")}
    for b, x in D.bus.items():
        c = MIX[b]; x = x.copy()
        if "hp" in c: x = hp(x, c["hp"])
        if "lp" in c: x = lp(x, c["lp"])
        for f, q, g in c.get("eq", ()): x = filt(x, "peak", f, q, g)
        if "air" in c: x = filt(x, "highshelf", 7500, .7, c["air"])
        if "punch" in c: x = punch(x, c["punch"])
        if "sat" in c: s = np.abs(x).max() + 1e-9; x = over(x / s, lambda u: np.tanh(c["sat"] * u) / np.tanh(c["sat"])) * s
        if "wide" in c: m = x.mean(1, keepdims=True); e = x - m; h = hp(m[:, 0], 300); e = e + c["wide"] * np.stack([np.roll(h, 431), -np.roll(h, 431)], 1) * .5; x = m + e
        if "chorus" in c: x = chorus(x, mix=c["chorus"])
        if c.get("sc"): x = x * (1 - (1 - db(-c["sc"])) * (1 - pump(n, D.kicks, 1., .02, c.get("rel", .13), 1.4)))[:, None]
        g = T.get(b, -12) - (LU(x[:N]) - k0) if b != "kick" else 0.; x = x * db(g)
        for bb, b0, s0, b1, s1, a in rides:
            if bb in (b, "*"): i, j = int(D.t(b0, s0) * SR), int(D.t(b1, s1) * SR); w = np.zeros(n); w[i:j] = 1; r = int(.012 * SR); w = np.convolve(w, np.ones(r) / r, "same"); x = x * db(a * w)[:, None]
        out[b] = x
        for q in send:
            if q in c: send[q] += x * db(c[q])
    out["fx_room"] = verb(send["room"], .38, .002, 1.1, 5, .24) * db(-3); out["fx_plate"] = verb(send["plate"], 1.15, .012, 1.1, 8); out["fx_hall"] = verb(send["hall"], 2.3, .022, .9, 11); w = pingpong(send["dly"], dly, .38, 4200, 380); out["fx_dly"] = w; duckw = (1 - .45 * (1 - pump(n, D.kicks, 1., .02, .16, 1.4)))[:, None]
    for q in ("fx_plate", "fx_hall", "fx_dly"): out[q] = out[q] * duckw
    if log is not None: log.update({b: round(LU(x[:N]) - k0, 1) for b, x in out.items() if np.any(x[:N])})
    return out
