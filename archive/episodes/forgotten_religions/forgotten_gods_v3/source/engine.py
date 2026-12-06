"""
FORGOTTEN GODS (V2) -- engine: grid, tracks, groove helpers, mix bus, master.
"""
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR

BPM = 130.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
LAST_GAIN = None
PERC_SWING = 0.535          # only hats / shakers / toks swing; kick, bass and lead stay on the grid


def t_of(bar, step=0.0, swing=False):
    st = float(step)
    if swing:
        w = np.floor(st); fr = st - w
        if int(w) % 2 == 1:
            st = w + (PERC_SWING - 0.5) * 2 + fr * (1 - (PERC_SWING - 0.5) * 2)
    return bar * BAR + st * S16


class Song:
    def __init__(self, length_s, names, seed=130):
        self.N = int(length_s * SR)
        self.T = {k: np.zeros((self.N, 2)) for k in names}
        self.kicks = []
        self.rng = np.random.default_rng(seed)

    def add(self, trk, x, t, gain=1.0, pan=0.0):
        if x.ndim == 1:
            x = D.pan(x, pan)
        elif pan:
            x = x * np.array([np.sqrt(1 - max(0, pan)), np.sqrt(1 + min(0, pan))])
        i = max(0, int(round(t * SR)))
        m = min(len(x), self.N - i)
        if m > 0:
            self.T[trk][i:i + m] += x[:m] * gain

    def human(self, sd=0.0025):
        return self.rng.normal(0, sd)


def pump(x, kicks, depth_db=-6.0, rel=0.18, shape=1.6):
    """kick sidechain with a curved release (the dance 'breath')"""
    n = len(x)
    g = np.zeros(n)
    R = int(rel * SR)
    curve = (1 - np.linspace(0, 1, R)) ** shape
    A = int(0.003 * SR)
    for t in kicks:
        i = int(t * SR)
        if i >= n:
            continue
        seg = np.concatenate([np.linspace(0, 1, A), curve])[:n - i]
        g[i:i + len(seg)] = np.maximum(g[i:i + len(seg)], seg)
    gain = D.db(depth_db * g)
    return x * gain[:, None]


def chain(x, hp=None, lp=None, eq=(), comp=None, sat=0.0, width=1.0):
    if hp:
        x = D.hp(x, hp)
    if lp:
        x = D.lp(x, lp)
    for f, g, q in eq:
        x = D.peq(x, f, g, q)
    if sat:
        pk = np.abs(x).max() + 1e-9
        x = np.tanh(x / pk * sat) / np.tanh(sat) * pk
    if comp:
        x = D.compress(x, *comp)
    if width != 1.0:
        x = D.width(x, width)
    return x


def limiter(x, ceil_db=-1.0, look=0.002, rel=0.06, os_=4):
    up = signal.resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1).reshape(-1, os_).max(axis=1)[:len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    g = np.minimum(1.0, D.db(ceil_db) / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def soft_clip(x, thr_db=-3.0):
    t = D.db(thr_db)
    a = np.abs(x)
    y = x.copy()
    o = a > t
    y[o] = np.sign(x[o]) * (t + (1 - t) * np.tanh((a[o] - t) / (1 - t)))
    return y


def master(x, target=-10.0, ceil=-1.0):
    x = D.hp(D.hp(x, 30), 30)
    x = D.compress(x, -14, 1.8, 0.02, 0.15, knee=8)        # glue
    gain = 0.0
    for _ in range(12):
        z = soft_clip(x * D.db(gain), -2.2)
        y, g = limiter(z, ceil)
        lu = D.lufs(y)
        gain += target - lu
        if abs(target - lu) < 0.02:
            break
    global LAST_GAIN
    LAST_GAIN = g
    tp = D.true_peak_db(y)
    if tp > ceil + 0.03:
        y *= D.db(ceil - tp)
    return y, float(D.todb(g.min()))
