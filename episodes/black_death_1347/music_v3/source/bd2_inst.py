"""
THE BLACK DEATH V2 -- instrument layer. Proven parts are reused, not reinvented:

  from KURU V2/V3 (approved)   kick (punch kick, tail tuned to the tonic), rubber bounce bass (waveshaped sine that
                               "thwacks" then rounds into a deep body, octave pops, slides), sub boom, gentle closed
                               hat, tight backbeat clap (solo claps + 3-burst snap), reverse swell, recorder phrasing
                               engine (kwind.py: scoops, slurs, delayed vibrato, breath, falls)
  from TETANUS (approved)      hammered dulcimer (3-course extended Karplus-Strong + soundboard; courses detuned only
                               +-0.6 cent here, grit-safe), plucked string (pizz) KS model
  from BLACK DEATH V1          lute (KS courses 0.9 cent), hurdy-gurdy line (pitch-synchronous wheel, no rosin
                               noise), clean fiddle, tuned church bells, VCSL sampler with measured pitch

New here: gurdy "coup de poignet" (rhythmic wrist accents on the drone strings: a tonal pulse, no buzz noise),
lute chops (damped plucks), and the VCSL hand-percussion kit (bongos as nakers, cajon body, woodblock, small
shaker, sleigh bells, tumba, darbuka, frame drum, tambourine).
Everything is deterministic (seeded).
"""
import numpy as np

import bd_inst as B
import kdsp as K
import kwind as W
import tinst as TI
from engine import SR

_r = np.random.default_rng(1348)


def reseed(s):
    global _r
    _r = np.random.default_rng(s)
    K.reseed(s + 1)


def rng():
    return _r


def hum(ms):
    return _r.normal(0, ms / 1000.0)


# ============================================================================ drums (Kuru)
def kick(vel=1.0, tone=0.45, L=0.26, fend=49.0):
    """Kuru punch kick; tail tuned to G1 (the tonic) so it locks with the bass"""
    n = int(L * SR)
    t = np.arange(n) / SR
    f = fend + (175 - fend) * np.exp(-t / 0.027) + 60 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.15 * tone)) * np.minimum(1, t / 0.0008)
    body = body + 0.2 * np.sin(2 * np.pi * 112 * t) * np.exp(-t / 0.035)
    body = np.tanh(2.0 * body) / np.tanh(2.0)
    k = int(0.004 * SR)
    click = K.bp(_r.standard_normal(k), 3200, 0.8) * np.exp(-np.arange(k) / (0.0009 * SR)) * 0.6
    body[:k] += click
    fo = int(0.03 * SR)
    body[-fo:] *= np.linspace(1, 0, fo)
    return body * vel * 0.9


def bounce_bass(pts, dur, vel, pop=False, drive0=3.2, drive1=1.25, dtau=0.07, glide=0.035, decay=None, lpf=None,
                sub_oct=0.0):
    """Kuru rubber bounce bass. pts = [(t_rel, midi), ...] (one point = steady note). V3: optional sub_oct."""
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
    f = K.mtof(m)
    ph = 2 * np.pi * np.cumsum(f) / SR
    drv = drive1 + (drive0 - drive1) * np.exp(-t / dtau)
    if pop:
        drv = drv * 1.35
    body = np.tanh(drv * np.sin(ph)) / np.tanh(drv)
    sub = np.sin(ph) * 0.55
    y = 0.62 * body + sub + 0.12 * np.sin(2 * ph) * np.exp(-t / 0.15)
    if sub_oct:                                   # V3: a sine one octave below (weight under a high root)
        y = y + sub_oct * np.sin(ph / 2)
    env = np.minimum(1, t / 0.0025)
    env *= np.where(t < dur, 0.78 + 0.22 * np.exp(-t / 0.09), 0)
    r = int(0.012 * SR)
    end = int(dur * SR)
    if 0 < end < n:
        env[end:end + r] = env[end - 1] * np.linspace(1, 0, len(env[end:end + r]))
    if decay:
        env = env * np.exp(-t / decay)
    y = K.lp(y * env, lpf or (1800 if not pop else 2600))
    return y * vel * 0.42


def sub_boom(vel=1.0, f0=55, f1=30, L=1.6):
    n = int(L * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.28)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.6) * np.minimum(1, t / 0.004)
    return np.tanh(1.6 * y) / np.tanh(1.6) * vel * 0.7


def soft_hat(vel=0.5, L=0.05, open_=False):
    """Kuru gentle hat: band-limited noise, low-passed at 10 kHz (no fizz)"""
    L = 0.2 if open_ else L
    n = int(L * SR)
    t = np.arange(n) / SR
    x = K.lp(K.bp(_r.standard_normal(n), 7000, 0.7), 10000)
    env = np.exp(-t / (0.055 if open_ else 0.012)) * np.minimum(1, t / 0.0005)
    return x * env * vel * 0.18


def clap(vel=1.0):
    """tight backbeat clap: two VCSL solo claps (fast attack) + a 3-burst snap exactly on the beat (Kuru)"""
    n = int(0.4 * SR)
    y = np.zeros((n, 2))
    for k, (v, d) in enumerate(((1.0, 0.0), (0.75, 0.006))):
        a = B.perc("clap", v)
        a = a / (np.abs(a).max() + 1e-9)
        i = int(d * SR)
        m = min(n - i, len(a))
        y[i:i + m] += a[:m] * (np.array([1.0, 0.8]) if k == 0 else np.array([0.8, 1.0]))
    t = np.arange(n) / SR
    env = np.zeros(n)
    for k, off in enumerate((0.0, 0.0055, 0.011)):
        i0 = int(off * SR)
        env[i0:] += np.exp(-(t[i0:] - off) / 0.0035) * (0.8 if k < 2 else 1.0)
    env += 0.32 * np.exp(-t / 0.07) * np.minimum(1, t / 0.012)
    snap = K.lp(K.bp(_r.standard_normal(n) * env, 1500, 0.7), 6000)
    y += (snap / (np.abs(snap).max() + 1e-9) * 0.5)[:, None]
    y = K.peq(K.lp(y, 9000), 1100, 1.5, 0.9)
    return y * vel * 0.6


def reverse_swell(x, L):
    x = K.to_st(x)
    ir = K.make_ir(1.8, 0.01, 5000, 150, seed=11)
    w = K.convolve_st(np.concatenate([x, np.zeros((int(2.2 * SR), 2))]), ir)
    w = w[:int(L * SR)][::-1]
    w *= (np.linspace(0, 1, len(w)) ** 2)[:, None]
    return w


# ============================================================================ hand percussion (VCSL, CC0)
KIT = {
    "bongo_hi": "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v[23]_*",
    "bongo_hi_soft": "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v1_*",
    "bongo_hi_mute": "Membranophones/Struck Membranophones/Bongos/BongoH_HitMuted1_v*",
    "bongo_lo": "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v[23]_*",
    "bongo_lo_mute": "Membranophones/Struck Membranophones/Bongos/BongoL_HitMuted2_v*",
    "cajon_bass": "Idiophones/Struck Idiophones/Cajon/Cajon_hit1_f_*",
    "cajon_slap": "Idiophones/Struck Idiophones/Cajon/Cajon_hit3_f_*",
    "cajon_ghost": "Idiophones/Struck Idiophones/Cajon/Cajon_hit3_mp_*",
    "wood": "Idiophones/Struck Idiophones/Woodblock/wood_click_f_*",
    "wood_soft": "Idiophones/Struck Idiophones/Woodblock/wood_click_mp*",
    "shk_down": "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_*",
    "shk_up": "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Up_*",
    "sleigh": "Idiophones/Struck Idiophones/Sleigh Bells/Sleighbells_Hit_*",
    "tumba": "Membranophones/Struck Membranophones/Conga/Tumba_HitN_v[12]_*",
    "tumba_open": "Membranophones/Struck Membranophones/Conga/Tumba_HitFM_v*",
    "conga": "Membranophones/Struck Membranophones/Conga/Conga_HitN_v[12]_*",
}
KIT.update(B.PERC)


def hit(name, vel=1.0, maxlen=None, pitch=0.0):
    x = B.SMP.hit(KIT[name] + ".wav", 1.0, maxlen=maxlen, rate=2 ** (pitch / 12) if pitch else 1.0)
    if x is None:
        raise RuntimeError(f"no VCSL files for {name}: {KIT[name]}")
    return x / (np.abs(x).max() + 1e-9) * vel * 0.5


# ============================================================================ medieval melodic voices
def recorder_phrase(notes, step_time, vel=1.0, seed=1, legato="marked"):
    """Kuru's recorder phrasing on the VCSL baroque alto/tenor recorders. notes: dict(s, l, m, ...)"""
    return W.phrase(notes, 0, step_time, inst="flute", vel=vel, seed=seed, legato=legato)


def lute(m, dur, vel=1.0, bright=0.62):
    return B.lute2(m, dur, vel, bright)


def lute_chop(m, dur, vel=1.0, bright=0.7):
    """damped pluck: the lute played as a rhythm instrument (left-hand mute after the note)"""
    y = B.lute2(m, dur + 0.05, vel, bright)
    n = len(y)
    t = np.arange(n) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.018))
    return y * (env if y.ndim == 1 else env[:, None])


def ks_tuned(f0, dur, exc, t60=2.0, s=0.2):
    """Tetanus' Karplus-Strong string with the fractional delay NOT clipped: the loop is int(P - s - 0.5)
    samples + the one-zero filter (s) + a first-order allpass of delay d in [0.5, 1.5). The original clipped d to
    0.95, which left high strings up to half a sample long (+23 cents on G6)."""
    period = SR / f0
    N = int(period - s - 0.5)
    d = period - s - N
    apc = (1 - d) / (1 + d)
    g = 10 ** (-3.0 / (t60 * f0))
    return TI._ks(int(dur * SR), period, exc.astype(np.float64), g, s, apc)


def dulcimer(m, vel=0.8, ring=1.0, hard=1.0):
    """Tetanus hammered dulcimer (3-course extended Karplus-Strong + soundboard) with a soft felt hammer:
    1.3 ms raised-cosine strike, no strike noise, darker loop filter, courses +-0.6 cent. Measured grit
    -27 dB on a 16th arpeggio (the hard Tetanus hammer read -9 dB in this mix)."""
    f0 = float(TI.midi_hz(m))
    out = 0
    for det in (-0.6, 0.0, 0.6):
        f = f0 * 2 ** (det / 1200)
        w = max(int((1.3 / hard + _r.uniform(-0.08, 0.08)) * 0.001 * SR), 2)
        e = np.sin(np.pi * np.arange(w) / w) ** 2
        d = max(int(0.17 * SR / f), 1)
        exc = np.concatenate([e, np.zeros(d)])
        exc[d:] -= e * 0.85
        t60 = ring * (440 / f0) ** 0.35 * _r.uniform(0.92, 1.08)
        out = out + ks_tuned(f, min(ring * 1.3, 2.5), exc * vel, t60=t60, s=0.26)
    t = np.arange(len(out)) / SR
    out = out * np.where(t < ring, 1.0, np.exp(-(t - ring) / 0.15)) / 3
    from scipy.signal import oaconvolve
    wet = 0.5 * oaconvolve(out, TI.DULC_BODY)[:len(out)] + 0.5 * out
    wet = TI.filt(TI.filt(wet, "hp", 170, 0.7), "peak", 2800, 1.0, 0.8)
    return K.lp(wet, 7500)


def gurdy(notes, vel=1.0, bright=0.75):
    """short wheel strokes; darker and with a gentler wheel accent than V1 (staccato notes read as grit)"""
    y = B.gurdy_line(notes, vel=vel, bright=bright, accent=0.15)
    return K.lp(K.lp(y, 5500), 5500)            # fast staccato strokes: keep the attack edge out of the top octave


def gurdy_drone_pulse(root, dur, pulses, vel=0.5):
    """the drone strings with 'coup de poignet' wrist strokes: a tonal swell on each pulse time (relative s).
    Open fifth (root + 5th + octave), band-limited additive, no buzz-bridge noise (grit-safe)."""
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for mm, a in ((root, 1.0), (root + 7, 0.55), (root + 12, 0.45)):
        f = K.mtof(mm)
        for h in range(1, 24):
            if f * h > 7000:
                break
            y += a * (1 / h ** 1.3) * (0.7 if h % 2 == 0 else 1.0) * np.sin(2 * np.pi * f * h * t + _r.uniform(0, 6.28))
    env = np.full(n, 0.35)
    for p in pulses:
        env += 0.65 * np.exp(-np.maximum(t - p, 0) / 0.09) * (t >= p) * np.minimum(1, np.maximum(t - p, 0) / 0.006)
    env *= np.minimum(1, t / 0.02) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.02))
    y = K.hp(K.lp(y * env, 3800), 150)
    return y * vel * 0.05


def church_bell(m, vel=1.0, length=3.0, size=0.7):
    return B.church_bell(m, vel, length=length, size=size, strike_layer=False)


def carillon(m, vel=1.0, length=1.6):
    return B.carillon(m, vel, length=length)


def fiddle(m, dur, vel=1.0, spic=False, slide_from=None):
    return B.fiddle_clean(m, dur, vel, spic=spic, slide_from=slide_from)
