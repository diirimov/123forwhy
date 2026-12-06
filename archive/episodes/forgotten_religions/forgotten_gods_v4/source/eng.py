"""
FORGOTTEN GODS v4 — a new instrument engine written for this song only (no presets from earlier tracks).
Instruments: bronze temple bells (FM + inharmonic partials, the lead), aulos (double-reed pipe with drone pipe),
gliding distorted 808, punch kick, layered clap, darbuka (doum / tek / roll), metallic hats, sistrum shaker,
bronze crash, low temple drone, reverse swell. Spaces: stereo FDN hall, ping-pong delay.
"""
import numpy as np
from scipy import signal

SR = 48000
_rng = np.random.default_rng(2026)


def seed(s):
    global _rng
    _rng = np.random.default_rng(s)


def noise(n):
    return _rng.standard_normal(n)


def mtof(m):
    return 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)


def db(x):
    return 10 ** (x / 20)


# ---------------------------------------------------------------- filters
def _sos(kind, f, order=2):
    f = np.clip(f, 10, SR * 0.49)
    return signal.butter(order, f, btype=kind, fs=SR, output='sos')


def lp(x, f, order=2):
    return signal.sosfilt(_sos('lowpass', f, order), x, axis=0)


def hp(x, f, order=2):
    return signal.sosfilt(_sos('highpass', f, order), x, axis=0)


def bp(x, f, q=1.0):
    b, a = signal.iirpeak(min(f, SR * 0.45), q, fs=SR)
    return signal.lfilter(b, a, x, axis=0)


def peak_eq(x, f, gain_db, q=1.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(b, a, x, axis=0)


def shelf(x, f, gain_db, high=True):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 * np.sqrt(2); c = np.cos(w); sA = 2 * np.sqrt(A) * al
    if high:
        b = [A * ((A + 1) + (A - 1) * c + sA), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - sA)]
        a = [(A + 1) - (A - 1) * c + sA, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - sA]
    else:
        b = [A * ((A + 1) - (A - 1) * c + sA), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - sA)]
        a = [(A + 1) + (A - 1) * c + sA, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - sA]
    return signal.lfilter(b, a, x, axis=0)


def env(n, a=0.002, d=0.2, s=0.0, r=0.05, hold=None):
    t = np.arange(n) / SR
    hold = n / SR - r if hold is None else hold
    e = np.where(t < a, t / max(a, 1e-6), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-6)))
    rel = np.clip((t - hold) / max(r, 1e-6), 0, 1)
    return e * (1 - rel)


def pan(x, p):
    th = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)


# ---------------------------------------------------------------- the bronze bell (lead)
def bell(f, dur=0.6, vel=1.0, bright=1.0, ring=1.0):
    """tuned bronze temple bell: 2-op FM bite + tuned octave + inharmonic bronze partials + strike."""
    n = int((dur + 0.9 * ring) * SR); t = np.arange(n) / SR
    idx = (2.2 * bright * vel) * np.exp(-t / 0.05) + 0.35
    car = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 4.0 * t))
    body = car * np.exp(-t / (0.32 * ring))
    octv = np.sin(2 * np.pi * 2 * f * t + 0.6) * 0.42 * np.exp(-t / (0.22 * ring))
    inh = sum(a * np.sin(2 * np.pi * f * r * t + _rng.uniform(0, 6)) * np.exp(-t / (d * ring))
              for r, a, d in ((2.76, 0.30, 0.10), (4.07, 0.20, 0.06), (5.40, 0.14, 0.04), (6.95, 0.08, 0.03))) * bright
    sub = 0.0
    strike = hp(noise(n), 5000) * np.exp(-t / 0.0035) * 0.35 * bright
    y = (body + octv + inh + sub + strike) * (1 - np.exp(-t / 0.0006))
    # damp after the written length (player chokes the bell to keep the rhythm crisp)
    choke = np.where(t > dur, np.exp(-(t - dur) / (0.09 * ring + 0.02)), 1.0)
    return np.tanh(1.3 * y * choke) * vel * 0.55


# ---------------------------------------------------------------- aulos: double reed pipe + drone pipe
def aulos(notes, n_total, drone=None, bright=1.0, breath=1.0, vib=1.0):
    """notes: list of (t0, dur, midi, vel). Legato line rendered as one continuous reed with scoops and grace."""
    f = np.full(n_total, np.nan); a = np.zeros(n_total)
    for (t0, d, m, v) in notes:
        i0, i1 = int(t0 * SR), int((t0 + d) * SR)
        if i0 >= n_total:
            continue
        i1 = min(i1, n_total); L = i1 - i0; tt = np.arange(L) / SR
        fr = mtof(m) * 2 ** ((-0.55 * np.exp(-tt / 0.035)) / 12)        # reed scoop up into the note
        f[i0:i1] = fr
        e = np.minimum(1, tt / 0.012) * np.minimum(1, (L / SR - tt) / 0.03 + 0.0) * v
        e *= 1 + 0.25 * np.exp(-tt / 0.06)                              # tongued accent
        a[i0:i1] = np.maximum(a[i0:i1], np.clip(e, 0, None))
    # hold pitch through gaps (so slurs glide), smooth glides 25 ms
    idx = np.where(~np.isnan(f))[0]
    if len(idx) == 0:
        return np.zeros((n_total, 2))
    f = np.interp(np.arange(n_total), idx, f[idx])
    k = int(0.025 * SR); f = np.convolve(np.pad(f, (k, k), mode='edge'), np.ones(k) / k, 'same')[k:-k]
    a = np.convolve(a, np.ones(96) / 96, 'same')
    t = np.arange(n_total) / SR
    vibr = 1 + vib * 0.0045 * np.sin(2 * np.pi * 5.6 * t) * np.clip(a * 1.5 - 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vibr) / SR
    y = np.zeros(n_total)
    for h in range(1, 22):
        amp = (1 / h ** 0.85) * (0.62 if h % 2 == 0 else 1.0)
        mask = np.clip((9000 - f * h) / 1500, 0, 1)
        y += amp * np.sin(h * ph) * mask
    y = bp(y, 1150, 0.9) * 1.6 + bp(y, 2600, 1.6) * 0.8 + lp(y, 700) * 0.6    # reed formants
    br = bp(noise(n_total), 1700, 0.7) * 0.07 * breath
    y = (y + br) * a
    out = pan(y, -0.08)
    if drone is not None:                                                  # second pipe: low held drone
        dm, dv, dmask = drone
        fd = mtof(dm); phd = 2 * np.pi * fd * t
        yd = sum((1 / h ** 1.1) * np.sin(h * phd) * (0.6 if h % 2 == 0 else 1) for h in range(1, 14))
        yd = bp(yd, 1000, 0.8) + lp(yd, 500) * 0.5
        out += pan(yd * dv * dmask, 0.22)
    return np.tanh(out * 0.9 * bright)


# ---------------------------------------------------------------- the gliding 808
def bass808(notes, n_total, drive=2.4):
    """notes: (t0, dur, midi, vel, glide_from_prev_bool). One voice, glides between notes."""
    f = np.full(n_total, np.nan); a = np.zeros(n_total); clicks = np.zeros(n_total)
    prev_m = None
    for (t0, d, m, v, gl) in notes:
        i0 = int(t0 * SR); i1 = min(int((t0 + d) * SR), n_total)
        if i0 >= n_total:
            continue
        L = i1 - i0; tt = np.arange(L) / SR
        if gl and prev_m is not None:
            gt = min(0.11, d * 0.6)
            mm = prev_m + (m - prev_m) * np.clip(tt / gt, 0, 1) ** 0.6
            f[i0:i1] = mtof(mm)
        else:
            f[i0:i1] = mtof(m) * (1 + 0.9 * np.exp(-tt / 0.012))
            clicks[i0] += v
        e = np.minimum(1, tt / 0.003) * (0.45 + 0.55 * np.exp(-tt / 0.13)) * np.clip((L / SR - tt) / 0.025, 0, 1) * v
        a[i0:i1] = e
        prev_m = m
    idx = np.where(~np.isnan(f))[0]
    f = np.interp(np.arange(n_total), idx, f[idx])
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.18 * np.sin(2 * ph + 0.3)) * a
    y = np.tanh(drive * y) / np.tanh(drive)
    grit = lp(np.tanh(4 * y) - y * 0.5, 1800) * 0.35          # upper harmonics so the bass reads on phones
    ck = lp(signal.lfilter([1], [1, -0.6], clicks), 3000) * 0.4
    return y * 0.9 + grit + ck


# ---------------------------------------------------------------- drums
def kick(vel=1.0, tone=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR
    fr = 46.25 + 115 * np.exp(-t / 0.028) + 40 * np.exp(-t / 0.004)   # tuned to F#1
    body = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / (0.16 * tone))
    click = hp(noise(n), 2500) * np.exp(-t / 0.0025) * 0.5
    knock = bp(noise(n), 280, 1.2) * np.exp(-t / 0.018) * 0.8
    return np.tanh(1.8 * (body + click + knock)) * vel


def clap(vel=1.0, room=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    nz = bp(noise(n), 1400, 0.9) + bp(noise(n), 2600, 1.2) * 0.6
    for k, off in enumerate((0, 0.009, 0.019, 0.026)):
        i = int(off * SR); m = n - i
        y[i:] += nz[:m] * np.exp(-np.arange(m) / SR / 0.0055) * (0.75 + 0.1 * k)
    y += nz * np.exp(-t / (0.11 * room)) * 0.35
    return y * vel * 0.9


def snap_snare(vel=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * np.cumsum(240 * (1 + 0.4 * np.exp(-t / 0.01))) / SR) * np.exp(-t / 0.05)
    nz = hp(noise(n), 1800) * np.exp(-t / 0.07)
    return (tone * 0.6 + nz) * vel * 0.7


def hat(vel=1.0, open_=False):
    dur = 0.3 if open_ else 0.06; n = int(dur * SR); t = np.arange(n) / SR
    sq = sum(np.sign(np.sin(2 * np.pi * fr * t)) for fr in (317, 421, 563, 709, 847, 1013))
    y = hp(sq * 0.15 + noise(n) * 0.6, 7000)
    return y * np.exp(-t / (0.11 if open_ else 0.014)) * vel * 0.45


def darbuka(kind='doum', vel=1.0):
    if kind == 'doum':
        n = int(0.5 * SR); t = np.arange(n) / SR
        b = np.sin(2 * np.pi * np.cumsum(92 * (1 + 0.35 * np.exp(-t / 0.02))) / SR) * np.exp(-t / 0.2)
        sk = bp(noise(n), 900, 2) * np.exp(-t / 0.02) * 0.3
        return (b + sk) * vel * 0.8
    if kind == 'tek':
        n = int(0.16 * SR); t = np.arange(n) / SR
        ring = np.sin(2 * np.pi * 740 * t) * np.exp(-t / 0.028) * 0.6 + np.sin(2 * np.pi * 1108.7 * t) * np.exp(-t / 0.018) * 0.35
        sl = bp(noise(n), 3200, 1.4) * np.exp(-t / 0.008)
        return (ring + sl) * vel * 0.6
    # 'ka' (soft finger tek)
    n = int(0.1 * SR); t = np.arange(n) / SR
    return (bp(noise(n), 2400, 1.5) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 740 * t) * np.exp(-t / 0.015) * 0.3) * vel * 0.35


def sistrum(vel=1.0):
    """ancient bronze rattle (Isis/Cybele processions): jingle cluster"""
    n = int(0.18 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(5):
        i = int(abs(_rng.normal(0.006 * k, 0.003)) * SR); m = n - i; tt = np.arange(m) / SR
        y[i:] += sum(np.sin(2 * np.pi * fr * tt) for fr in _rng.uniform(4500, 9000, 3)) * np.exp(-tt / 0.03)
    return hp(y, 3500) * vel * 0.12


def crash(vel=1.0, dur=2.4):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for fr in _rng.uniform(1800, 11000, 60):
        y += np.sin(2 * np.pi * fr * t + _rng.uniform(0, 6)) * np.exp(-t / _rng.uniform(0.3, dur * 0.45))
    y = y / 30 + hp(noise(n), 3500) * np.exp(-t / 0.5) * 0.6
    return y * (1 - np.exp(-t / 0.001)) * vel * 0.5


def impact(vel=1.0):
    n = int(2.0 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.6)
    return np.tanh(1.5 * (s + lp(noise(n), 200) * np.exp(-t / 0.15) * 0.5)) * vel


def reverse_swell(dur=1.0, f0=600):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    y = bp(noise(n), f0, 0.6) + hp(noise(n), 4000) * 0.4
    return y * u ** 3 * 0.5


def temple_drone(midis, n_total, level=1.0):
    """low bowed-bronze drone: slowly beating partials, no voices"""
    t = np.arange(n_total) / SR; y = np.zeros(n_total)
    for m in midis:
        f = mtof(m)
        for dt, a in ((-6, 1), (5, 1), (0, 0.7)):
            ff = f * 2 ** (dt / 1200)
            y += a * (np.sin(2 * np.pi * ff * t) + 0.35 * np.sin(4 * np.pi * ff * t) + 0.15 * np.sin(6 * np.pi * ff * t))
    y = lp(y, 900) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.23 * t))
    return y * level / (len(midis) * 3)


# ---------------------------------------------------------------- spaces
def fdn_reverb(x, rt=2.2, damp=5000, pre=0.02, size=1.0):
    """8-line stereo FDN hall"""
    x = np.asarray(x); n = len(x); mono = x.mean(1) if x.ndim == 2 else x
    pd = int(pre * SR); xin = np.concatenate([np.zeros(pd), mono])[:n]
    lens = (np.array([1031, 1327, 1523, 1741, 1999, 2203, 2459, 2713]) * size).astype(int)
    g = 10 ** (-3 * lens / SR / rt)
    from scipy.linalg import hadamard
    H = np.array(hadamard(8), float) / np.sqrt(8)
    bufs = [np.zeros(L) for L in lens]; ptr = np.zeros(8, int)
    outL = np.zeros(n); outR = np.zeros(n)
    lpst = np.zeros(8); a_lp = np.exp(-2 * np.pi * damp / SR)
    blk = int(lens.min())
    # block processing (block shorter than the shortest delay keeps it exact)
    for s0 in range(0, n, blk):
        s1 = min(n, s0 + blk); m = s1 - s0
        reads = np.stack([np.take(bufs[i], (ptr[i] + np.arange(m)) % lens[i]) for i in range(8)])   # 8 x m
        # one-pole damping per line (sample loop over m kept vectorised via lfilter)
        damped = np.zeros_like(reads)
        for i in range(8):
            damped[i], zf = signal.lfilter([1 - a_lp], [1, -a_lp], reads[i], zi=[lpst[i] * a_lp])
            lpst[i] = damped[i][-1]
        outL[s0:s1] = damped[0::2].sum(0); outR[s0:s1] = damped[1::2].sum(0)
        fb = H @ (damped * g[:, None]) + xin[s0:s1][None, :] * 0.35
        for i in range(8):
            idx = (ptr[i] + np.arange(m)) % lens[i]
            bufs[i][idx] = fb[i]
            ptr[i] = (ptr[i] + m) % lens[i]
    return np.stack([outL, outR], 1) * 0.5


def pingpong(x, t, fb=0.35, lpf=4500, hpf=400, n_rep=6):
    """echo every t seconds, alternating left/right"""
    n = len(x); mono = x.mean(1) if x.ndim == 2 else x
    src = hp(lp(mono, lpf), hpf); out = np.zeros((n, 2))
    for k in range(1, n_rep + 1):
        d = int(k * t * SR)
        if d >= n:
            break
        out[d:, (k + 1) % 2] += src[:n - d] * fb ** (k - 1)
    return out


def sidechain(trig_times, n_total, depth_db=-9, att=0.004, rel=0.16):
    g = np.ones(n_total); depth = 1 - db(depth_db)
    L = int((att + rel * 4) * SR); t = np.arange(L) / SR
    shape = np.where(t < att, t / att, np.exp(-(t - att) / rel))
    for tt in trig_times:
        i = int(tt * SR)
        if i >= n_total:
            continue
        m = min(L, n_total - i)
        g[i:i + m] = np.minimum(g[i:i + m], 1 - depth * shape[:m])
    return g
