"""
THE DEAD QUEEN'S DANCE -- instrument models (inherited from the KURU engine; new voices in voices.py).

Organic layer : real balafon / marimba / kalimba / congas / bongos / slit drum / claves (VCSL, CC0),
                resampled to exact pitch, velocity layers + round robin.
Electronic    : modal "wood" tone (exact pitch, tames sample pitch-shift colour), additive pluck,
                Karplus-Strong kora pluck, rubber bounce bass, sub, punch kick, soft impacts.

Every function returns a mono or (n, 2) float64 array starting at the note onset.
"""
import numpy as np
from numba import njit
import dsp as D
from dsp import SR
import samples as S

_r = np.random.default_rng(1957)          # 1957: Gajdusek and Zigas first describe kuru


def reseed(s):
    global _r
    _r = np.random.default_rng(s)
    D.reseed(s + 1)


def rng():
    return _r


def hum(ms):
    return _r.normal(0, ms / 1000.0)


# ============================================================================ sampled pitched
_INST = {}


def _inst(name):
    if name not in _INST:
        _INST[name] = {"bal": lambda: S.balafon("hard"), "baltr": lambda: S.balafon("trad"),
                       "balsoft": lambda: S.balafon("soft"),
                       "mar": S.marimba, "kal": S.kalimba}[name]()
    return _INST[name]


def sampled(name, midi, dur, vel, ring=0.35, bright=0.0):
    """play the nearest zone resampled to `midi`; damp after `dur` (+ ring time)"""
    o = _inst(name)
    layer = 1 if vel < 0.55 else 2 if vel < 0.82 else 3
    z = o.pick(midi, layer)
    x = o.audio(z)
    ratio = 2 ** ((midi - z["midi"]) / 12)
    n_out = int(min(len(x) / ratio - 2, (dur + ring + 0.6) * SR))
    y = D.resample_play(x, ratio, n_out)
    n = len(y)
    # damping: natural decay until dur, then an extra exponential so notes don't smear
    t = np.arange(n) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / max(ring, 0.01)))
    y = y * env
    # velocity inside the layer
    y *= (0.55 + 0.45 * vel) / max(z["rms"], 1e-4) * 0.05
    if bright:
        y = D.hs(y, 3000, bright * 6)
    k = int(0.004 * SR)
    if n > k:
        y[-k:] *= np.linspace(1, 0, k)
    return y


# ============================================================================ modal wood (exact pitch)
def wood(midi, dur, vel, hard=0.6, ratios=(1.0, 3.98, 9.2), tube=True):
    """tuned wooden bar: 3 modes (marimba-like 1:4:10), mallet noise, optional resonator tube"""
    f = D.mtof(midi)
    L = dur + 0.9
    n = int(L * SR)
    t = np.arange(n) / SR
    tau = float(np.clip(0.55 * (300.0 / f) ** 0.55, 0.12, 0.9))
    y = np.zeros(n)
    amps = (1.0, 0.30 * (0.4 + hard), 0.10 * hard)
    taus = (tau, tau * 0.22, tau * 0.07)
    for r, a, tt in zip(ratios, amps, taus):
        fr = f * r
        if fr > 15000:
            continue
        ph = _r.uniform(0, 2 * np.pi)
        y += a * np.sin(2 * np.pi * fr * t + ph) * np.exp(-t / tt)
    if tube:  # resonator: slightly delayed bloom of the fundamental
        y += 0.25 * np.sin(2 * np.pi * f * t) * (1 - np.exp(-t / 0.012)) * np.exp(-t / (tau * 1.3))
    # mallet contact noise
    m = int(0.006 * SR)
    nz = D.bp(_r.standard_normal(m), min(f * 2.5, 6000), 1.2) * np.exp(-np.arange(m) / (0.0012 * SR))
    y[:m] += nz * 0.12 * hard
    att = int(0.003 * SR)
    y[:att] *= np.linspace(0, 1, att)
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.15))
    return y * env * vel * 0.35


# ============================================================================ additive pluck (modern layer)
def pluck(midi, dur, vel, bright=1.0, decay=0.22, det=7.0, fmax=9000):
    """band-limited 2-voice saw pluck with a per-harmonic 'filter envelope' (no aliasing, no fizz)"""
    f0 = D.mtof(midi)
    L = dur + decay * 2.5
    n = int(L * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for dc in (-det, det):
        f = f0 * 2 ** (dc / 1200)
        K = int(min(fmax / f, 40))
        ph0 = _r.uniform(0, 2 * np.pi)
        for k in range(1, K + 1):
            tk = decay / (1 + bright * 0.0 + (k - 1) * 0.55 / bright)
            y += (1.0 / k) * np.sin(2 * np.pi * f * k * t + ph0 * k) * np.exp(-t / tk)
    env = np.minimum(1, t / 0.004) * np.exp(-t / (decay * 1.6))
    env *= np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.06))
    return y * env * vel * 0.16


# ============================================================================ Karplus-Strong (kora / harp pluck)
@njit(cache=True)
def _ks(n, period, damp, bright, seed):
    np.random.seed(seed)
    N = int(period)
    frac = period - N
    buf = np.random.uniform(-1, 1, N + 2)
    # pre-filter excitation (pluck position / brightness)
    for i in range(1, N + 2):
        buf[i] = bright * buf[i] + (1 - bright) * buf[i - 1]
    out = np.zeros(n)
    L = N + 2
    idx = 0
    prev = 0.0
    for i in range(n):
        j0 = idx % L
        j1 = (idx + 1) % L
        s = (1 - frac) * buf[j0] + frac * buf[j1]
        v = damp * (0.5 * s + 0.5 * prev)
        prev = s
        out[i] = s
        buf[(idx + N) % L] = v
        idx += 1
    return out


def kora(midi, dur, vel, bright=0.55, sustain=0.996):
    f = D.mtof(midi)
    n = int((dur + 1.2) * SR)
    y = _ks(n, SR / f - 0.5, sustain, bright, int(_r.integers(1 << 30)))
    y = D.hp(y, 70)
    t = np.arange(n) / SR
    y *= np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.25))
    a = int(0.001 * SR)
    y[:a] *= np.linspace(0, 1, a)
    return y * vel * 0.22


# ============================================================================ bass
def bounce_bass(pts, dur, vel, pop=False, drive0=3.2, drive1=1.25, dtau=0.07, glide=0.035, decay=None):
    """rubber bounce bass. pts = [(t_rel, midi), ...] for slides (one point = steady note).
    waveshaped sine: bright 'thwack' that rounds off into a deep body; +sub sine underneath."""
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(pts[0][1]))
    for (ta, ma), (tb, mb) in zip(pts, pts[1:] + [(1e9, pts[-1][1])]):
        i = int(ta * SR)
        if i >= n:
            break
        g = int(glide * SR)
        seg = np.full(n - i, float(ma))
        if ta > 0 and g > 0:
            prev = m[i - 1] if i > 0 else ma
            k = min(g, n - i)
            seg[:k] = prev + (ma - prev) * (1 - np.exp(-np.arange(k) / (g / 3)))
        m[i:] = seg
    f = D.mtof(m)
    ph = 2 * np.pi * np.cumsum(f) / SR
    drv = drive1 + (drive0 - drive1) * np.exp(-t / dtau)
    if pop:
        drv = drv * 1.35
    body = np.tanh(drv * np.sin(ph)) / np.tanh(drv)
    sub = np.sin(ph) * 0.55
    y = 0.62 * body + sub + 0.12 * np.sin(2 * ph) * np.exp(-t / 0.15)
    env = np.minimum(1, t / 0.0025)
    env *= np.where(t < dur, 0.78 + 0.22 * np.exp(-t / 0.09), 0)
    r = int(0.012 * SR)
    end = int(dur * SR)
    if end < n:
        env[end:end + r] = env[end - 1] * np.linspace(1, 0, len(env[end:end + r])) if end > 0 else 0
    if decay:
        env = env * np.exp(-t / decay)
    y = y * env
    y = D.lp(y, 1800 if not pop else 2600)
    return y * vel * 0.42


def sub_boom(vel=1.0, f0=58, f1=31, L=2.2):
    n = int(L * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.75) * np.minimum(1, t / 0.004)
    y = np.tanh(1.6 * y) / np.tanh(1.6)
    return y * vel * 0.7


# ============================================================================ drums
def kick(vel=1.0, tone=1.0, L=0.36, fend=55.0):
    """punch kick tuned to A1 (the dominant of D minor) so its tail never clashes with the bass"""
    n = int(L * SR)
    t = np.arange(n) / SR
    f = fend + (180 - fend) * np.exp(-t / 0.026) + 60 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.13 * tone)) * np.minimum(1, t / 0.0008)
    body = body + 0.22 * np.sin(2 * np.pi * 118 * t) * np.exp(-t / 0.035)
    body = np.tanh(2.0 * body) / np.tanh(2.0)
    k = int(0.004 * SR)
    click = D.bp(_r.standard_normal(k), 3200, 0.8) * np.exp(-np.arange(k) / (0.0009 * SR)) * 0.7
    body[:k] += click
    fo = int(0.03 * SR)
    body[-fo:] *= np.linspace(1, 0, fo)
    return body * vel * 0.9


def play_kit(kit, layer, vel=1.0, rr=None, pitch=0.0, damp=None):
    xs = S.kit(kit)[layer]
    if not xs:
        return np.zeros((10, 2))
    x = xs[int(_r.integers(len(xs))) if rr is None else rr % len(xs)]
    x = D.to_st(x)
    if pitch:
        r = 2 ** (pitch / 12)
        x = np.stack([D.resample_play(x[:, c], r) for c in range(2)], axis=1)
    if damp:
        n = len(x)
        t = np.arange(n) / SR
        x = x * np.exp(-np.maximum(0, t - damp[0]) / damp[1])[:, None]
    pk = np.abs(x).max() + 1e-9
    return x / pk * vel * 0.5


def clap(vel=1.0):
    """tight backbeat clap: two solo claps (1-2 ms attack) + a 3-burst synthetic snap ON the beat;
    the VCSL group clap (17-28 ms smeared attack) is only a quiet width layer, aligned by its peak"""
    n = int(0.45 * SR)
    y = np.zeros((n, 2))
    a = play_kit("clap", "solo", 1.0)
    b = play_kit("clap", "solo", 0.8)
    d = int(0.006 * SR)
    y[:min(n, len(a))] += a[:n]
    y[d:d + len(b)][:n - d] += b[:n - d, ::-1] if len(b) >= n - d else b[:, ::-1]
    # synthetic snap: three noise micro-bursts + short tail, band 900 Hz - 5 kHz
    t = np.arange(n) / SR
    nz = _r.standard_normal(n)
    env = np.zeros(n)
    for k, off in enumerate((0.0, 0.0055, 0.011)):
        i0 = int(off * SR)
        env[i0:] += np.exp(-(t[i0:] - off) / 0.0035) * (0.8 if k < 2 else 1.0)
    env += 0.35 * np.exp(-t / 0.07) * np.minimum(1, t / 0.012)
    snap = D.bp(nz * env, 1500, 0.7)
    snap = D.lp(snap, 6000)
    y += D.pan(snap / (np.abs(snap).max() + 1e-9) * 0.55, 0.0)
    g = play_kit("clap", "group", 0.35)
    gm = np.abs(g.mean(1))
    pk = int(np.argmax(np.convolve(gm, np.ones(48) / 48, "same")))
    sh = max(0, pk - int(0.008 * SR))
    g = g[sh:]
    m = min(n, len(g))
    y[:m] += g[:m] * np.array([0.7, 1.0])
    y = D.lp(y, 9000)
    y = D.peq(y, 1100, 1.5, 0.9)
    return y * vel * 0.7


def soft_hat(vel=0.5, L=0.05, open_=False):
    """gentle closed hat: band-limited noise, low-passed at 10 kHz (no harsh fizz)"""
    L = 0.22 if open_ else L
    n = int(L * SR)
    t = np.arange(n) / SR
    x = _r.standard_normal(n)
    x = D.bp(x, 7000, 0.7)
    x = D.lp(x, 10000)
    env = np.exp(-t / (0.06 if open_ else 0.012)) * np.minimum(1, t / 0.0005)
    return x * env * vel * 0.18


# ============================================================================ transitions (musical, soft)
def riser(L, vel=0.5, f0=250, f1=2600):
    """filtered noise swell (pink, band-passed, sweeping), never brighter than ~3 kHz"""
    n = int(L * SR)
    t = np.arange(n) / SR
    x = D.pink(n)
    fc = f0 * (f1 / f0) ** ((t / L) ** 1.6)
    y = np.zeros(n)
    blk = 256
    for i in range(0, n, blk):
        seg = x[max(0, i - 512):i + blk]
        yy = D.bp(seg, float(fc[min(i, n - 1)]), 1.6)
        y[i:i + blk] = yy[-len(x[i:i + blk]):]
    env = (t / L) ** 2.2
    return y * env * vel * 0.25


def reverse_swell(x, L):
    """reverse of a reverberated hit -> swells INTO the downbeat"""
    x = D.to_st(x)
    ir = D.make_ir(1.8, 0.01, 5000, 150, seed=11)
    w = D.convolve_st(np.concatenate([x, np.zeros((int(2.2 * SR), 2))]), ir)
    w = w[:int(L * SR)][::-1]
    n = len(w)
    w *= (np.linspace(0, 1, n) ** 2)[:, None]
    return w
