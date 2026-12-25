"""Second round of SCROFULA: new players and the rules measured on Tetanus, Kuru and Dancing Plague (see ../README.md). No musical material here.
1. under the narrator: one instrument, no bass, (almost) no kick   2. one beat of breath   3. everything at once
4. kick and bass alternate on eighths, the bass lets go before every kick   5. the tune stands 5 to 8 dB in front of the band   6. few layers"""
import numpy as np
from scrof import *
from scrof import _put, _pitch
import samp as S
from synthcore import osc_saw, osc_pulse, ladder


# ------------------------------------------------------------------------------------------------ leads
def leadsaw(seg, cut=2600., env=1.3, det=.11, voices=5, port=.035, vib=.16, rel=.05, oct_=0, seed=0):
    """one legato line of stacked saws, sliding where a violin would slide. seg = [(t, dur, midi, vel, flags)] -> [(stereo, t)] per breath"""
    out = []; br = [[seg[0]]]
    for z in seg[1:]: p = br[-1][-1]; (br[-1].append(z) if z[0] - p[0] - p[1] < .03 else br.append([z]))
    for q, sg in enumerate(br):
        t0 = sg[0][0]; n = int((sg[-1][0] + sg[-1][1] - t0 + rel + .03) * SR); t = np.arange(n) / SR; p = np.full(n, float(sg[0][2])); a_ = np.zeros(n); br_ = np.zeros(n); r = rng("ls", seed, q)
        for i, (a, d, m, v, fl) in enumerate(sg):
            a -= t0; b = a + d
            if i: s = np.clip((t - a) / port, 0, 1); p += (m - sg[i - 1][2]) * s * s * (3 - 2 * s)
            a_ = np.maximum(a_, v * np.clip((t - a) / .004, 0, 1) * np.clip((b + rel - t) / rel, 0, 1)); br_ = np.maximum(br_, np.where(t >= a, np.exp(-np.maximum(t - a, 0) / .08), 0))
            if d > .28: p += vib * np.clip((t - a - .14) / .15, 0, 1) * (t < b) * np.sin(TAU * 5.5 * t)
        y = np.zeros((n, 2))
        for k in range(voices): w = (k - (voices - 1) / 2) / ((voices - 1) / 2); y += pan(osc_saw(hz(p + oct_ + det * w), float(r.random())), .7 * w) / voices ** .5
        c = np.clip(cut * (1 + env * br_), 80, 14000); y = np.stack([ladder(np.ascontiguousarray(y[:, j]) * .5, c, .12, 1.3) for j in (0, 1)], 1) * a_[:, None]; out.append((fade(y, .001, .01), t0))
    return out


def bowed(D, bus, sg, g=1., p=0., idx=0, vib=.22, legato=.96):
    """the solo violin in front: each note its own recorded bow, sliding into the next, with vibrato on the long ones and the bite of a short stroke at every attack"""
    q = [(t, d * legato, m, v, fl) for t, d, m, v, fl in sg]
    for y, t in sing(q, "violin", glide=.05, idx=idx, vib=vib, bite="vsolo_sp", start=.10, att=.012): D.add(bus, y, t - .012, g, p)


def answer_run(D, bus, b, st, notes, step=1., v0=.7, v1=1., d=1.1, g=1., player=None):
    N = [nn(x) for x in notes.split()]
    for i, m in enumerate(N): v = v0 + (v1 - v0) * i / max(len(N) - 1, 1); D.add(bus, (player or royal)(m, D.beat / 4 * step * d, v, i), D.t(b, st + i * step), g); D.note("run", b, st + i * step, step, m, v)


# ------------------------------------------------------------------------------------------------ signatures
def staff(v=1., pitch=0., idx=0):
    """the usher's staff struck on a palace floor: oak on hollow boards. A real wooden box (cajon) struck low, a concert drum far below it, the crack of a wood block. mono"""
    a = S.drum("gran", .95, pitch=pitch + 7, length=.22, idx=5 + idx) * 10; b = S.drum("caj_l", .98, pitch=pitch - 2, idx=idx) * 10; c = S.drum("caj_h", .9, pitch=pitch - 4, idx=idx) * 10; d = S.drum("wood", .9, pitch=pitch - 7, decay=.03, length=.12, idx=idx + 1) * 10; n = max(map(len, (a, b, c, d))); o = np.zeros(n)
    for x, g in ((a, .45), (b, 1.), (c, .5), (d, .55)): o[: len(x)] += g * x
    return drive(o * .9, 1.4, .05) * v


def air(d=.40):
    """the breath before the drop: a real pair of cymbals, backwards, soft, no tone. stereo"""
    x = S.drum("piatti", .99, idx=0) * 10; x = x[int(.01 * SR): int((.01 + d) * SR)][::-1]; x = x * np.linspace(0, 1, len(x)) ** 1.8; return fade(BIG(hp(lp(x, 7000), 400)), .01, .004)


def chink(v=1., m=100, idx=0, dec=.045):
    """gold on wood: the short clink of one coin"""
    return coin(m, v, idx, dec)


def settle(D, bus, t0, d, n=13, m=101, v=1.):
    """a coin dropped on a table: it rings, wobbles, and its rim beats faster and faster until it lies flat - exactly on the drop"""
    for i in range(n):
        u = i / n; q = 1 - (1 - u) ** 1.75; D.add(bus, chink(1., m - .9 * u, i, .060 - .03 * u), t0 + d * q, v * (1. - .45 * u), .45 * np.sin(2.4 * i) * (1 - u))


def drop_hit(D, t, v=1., f=44.):
    """the floor of the drop: real concert drum, falling sine, cymbals"""
    D.add("boom", S.drum("gran", .95, idx=5) * 10, t, v); D.add("boom", impact(1, f) * .55, t, v); D.add("crash", S.drum("piatti", .99) * 10, t, v, -.12); D.add("crash", S.drum("crash", .95) * 10, t, .5 * v, .3)


def four(D, b, sts=(0, 4, 8, 12), g=1., f1=50, bus="kick", **k):
    a = dict(f0=245, tp=.018, hold=.085, dec=.105, length=.42, g=2.0, click=.5, real=.35); a.update(k); thump(D, b, sts, g, f1=f1, **a)


def muffle(D, b, sts, g=1., f1=50):
    """the same kick heard through a palace door"""
    for st in sts: q = kick(f1=f1, f0=150, tp=.020, hold=.05, dec=.08, length=.3, g=1.4, click=0.); D.add("door", lp(q, 170, 2), D.t(b, st), g); D.note("door kick", b, st, 1, 36, g)


def pahs(D, bus, b, sts, ms, l=1.3, v=1., harp=1., piz=.8, wide=.5):
    """the 'pah' of oom-pah: harpsichord and plucked strings, short, on the offbeats"""
    for st in sts:
        for i, m in enumerate(ms):
            p = wide * (2 * i / max(len(ms) - 1, 1) - 1); t = D.t(b, st) + .004 * i
            if harp: D.add(bus, cemb(m, D.d(b, st, l), v, i, four=.3, body=0., bite=.8, ring=.16, rel=.05), t, harp / len(ms) ** .5, p)
            if piz: D.add(bus, pizz(m, .2, v, D.k("pz"), solo=.2), t, piz / len(ms) ** .5, -p)
