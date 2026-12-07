"""
HYDROPHOBIA -- Balinese instruments + the water-droplet instrument.

Everything here is tuned to one shared PELOG SELISIR scale (not 12-TET), so the gamelan, the bamboo,
the suling, the bass and the droplets are in tune with each other:

    degree   ding   dong   deng   dung   dang   (ding')
    cents       0    120    290    700    810    1200      relative to E  (~ E  F+20  G-10  B  C+10)

  pelog(n)       scale step n -> fractional MIDI (n = 0 is E4; 5 steps per octave)
  gangsa()       bronze metallophone bar with bamboo resonator, wooden mallet.  Modal synthesis
                 (1 : 2.74 : 4.93 : 7.6), PENGUMBANG + PENGISEP pair detuned so the pair beats at the
                 classic ~6.5 Hz OMBAK shimmer, umbang slightly left / isep slightly right.
                 Hand-damped (tetekep) when the next note comes.
  reyong()       bossed kettle gong: soft downward 'byong' pitch settle, harmonic-ish partials.
  gong()         gong ageng / kempur / klentong from the real VCSL pitched gong (143 Hz) retuned,
                 plus a slow ombak throb on the fundamental.
  kempli()       small horizontal time-keeping gong, damped: a warm 'tuk' (no clang).
  cengceng()     small cymbals (ricik), soft, band-limited (< 9 kHz): the riq/tambourine role.
  rindik()       bamboo xylophone (tingklik / joged bumbung): hollow closed-tube tone, quick decay.
  jegog()        giant bamboo tube bass: odd harmonics (closed tube), rubber-mallet thump.
  angklung()     shaken bamboo tubes: a pitched rattle in 32nd-note pulses.
  suling()       bamboo ring flute: VCSL recorder sample body + breath air + grace-note ornaments.
  droplet()      THE SIGNATURE: a physically shaped water drop (bubble-resonance chirp that settles
                 on a tuned pitch, surface impact, a tiny secondary bubble).  Pitched to the scale.
  bubble_riser() accelerating, rising drops (instead of a cymbal riser).
"""
import numpy as np
import dsp as D
from dsp import SR, lp, hp, bp, peq, hs, noise, onepole_lp, resample_play
import samples as S
import instruments as I

CENTS = [0, 120, 290, 700, 810]
E4 = 64.0


def pelog(n):
    """scale step -> fractional midi (0 = ding = E4)"""
    n = int(n)
    o, d = divmod(n, 5)
    return E4 + 12 * o + CENTS[d] / 100.0


def hz(midi):
    return 440.0 * 2 ** ((midi - 69.0) / 12.0)


def _r(seed):
    return np.random.default_rng(int(seed) % (2 ** 31))


# =========================================================================== gangsa (metallophone)
GANGSA_RATIOS = [1.0, 2.74, 4.93, 7.6]
GANGSA_AMPS = [1.0, 0.46, 0.2, 0.08]
GANGSA_TAU = [1.5, 0.5, 0.2, 0.08]
OMBAK_HZ = 6.5


def _bar(f, n, vel, r, tau_scale=1.0, bright=1.0):
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, (ra, a, ta) in enumerate(zip(GANGSA_RATIOS, GANGSA_AMPS, GANGSA_TAU)):
        fk = f * ra * ((1 + r.normal(0, 0.0015)) if k else 1.0)
        if fk > 15000:
            continue
        amp = a * (bright ** k) * (0.85 + 0.3 * vel if k else 1.0)
        # higher partials decay faster in the upper register
        tk = ta * tau_scale * (440.0 / max(f, 200)) ** (0.35 if k else 0.25)
        y += amp * np.sin(2 * np.pi * fk * t + r.uniform(0, 6.28)) * np.exp(-t / tk)
    return y


def gangsa(midi, dur, vel=1.0, seed=0, ombak=OMBAK_HZ, damp=True, bright=1.0, tau_scale=1.0):
    """one note of a gangsa PAIR (pengumbang + pengisep). dur: time until the hand damps it. stereo."""
    r = _r(seed * 7 + int(midi * 13))
    f = hz(midi)
    ring = dur + (0.05 if damp else 1.6)
    n = int(ring * SR)
    t = np.arange(n) / SR
    um = _bar(f - ombak / 2, n, vel, r, tau_scale, bright)
    isp = _bar(f + ombak / 2, n, vel, r, tau_scale, bright)
    # wooden panggul: a dry 'tick' + a short woody knock (low-passed: no glassy click)
    k = int(0.02 * SR)
    tick = bp(noise(k), 2300, 0.9) * np.exp(-np.arange(k) / SR / 0.0025) * 0.34 * bright
    knock = np.sin(2 * np.pi * 820 * np.arange(k) / SR) * np.exp(-np.arange(k) / SR / 0.006) * 0.12
    att = np.zeros(n); att[:k] = lp(tick + knock, 6500)
    # attack shape: very fast, slight rounding (wood on bronze)
    a = int(0.0012 * SR); sh = np.ones(n); sh[:a] = np.linspace(0, 1, a)
    um = um * sh + att * 0.5; isp = isp * sh + att * 0.5
    if damp:
        # the hand presses the bar: 35-50 ms decay after dur
        d0 = int(dur * SR)
        g = np.ones(n)
        tail = np.exp(-np.arange(n - d0) / SR / 0.018)
        g[d0:] = tail
        um *= g; isp *= g
    um = lp(um, 12000); isp = lp(isp, 12000)
    out = np.stack([um * 0.78 + isp * 0.42, um * 0.42 + isp * 0.78], 1)
    return out * vel * 0.16


# =========================================================================== reyong (kettle gongs)
def reyong(midi, dur, vel=1.0, seed=0, damp=True, muted=False):
    r = _r(seed * 11 + int(midi * 7))
    f = hz(midi)
    ring = dur + (0.06 if damp else 1.2)
    n = int(ring * SR)
    t = np.arange(n) / SR
    settle = 1 + 0.010 * np.exp(-t / 0.045)              # boss 'byong': settles from slightly sharp
    ph = 2 * np.pi * np.cumsum(f * settle) / SR
    y = np.sin(ph + r.uniform(0, 6)) * np.exp(-t / (0.9 if not muted else 0.07))
    for ra, a, ta in ((2.02, 0.28, 0.35), (3.03, 0.12, 0.18), (4.36, 0.05, 0.08), (5.9, 0.02, 0.05)):
        y += a * np.sin(ra * ph + r.uniform(0, 6)) * np.exp(-t / (ta if not muted else 0.03))
    # second kettle of the pair (ombak) a few Hz away
    y2 = np.sin(2 * np.pi * np.cumsum((f + OMBAK_HZ) * settle) / SR) * np.exp(-t / (0.8 if not muted else 0.06))
    y = y + 0.55 * y2
    k = int(0.015 * SR)
    hit = np.zeros(n); hit[:k] = lp(bp(noise(k), 1600, 1.0), 5000) * np.exp(-np.arange(k) / SR / 0.003) * 0.25
    y = y + hit
    if damp:
        d0 = int(dur * SR); g = np.ones(n); g[d0:] = np.exp(-np.arange(n - d0) / SR / 0.025); y *= g
    y = lp(y, 7500)
    return y * vel * 0.2


# =========================================================================== gongs (real sample, retuned)
_G = {}


def _gong_src(which="p"):
    if which not in _G:
        x = S.onset_trim(S.load(S.VCSL + "/Idiophones/Struck Idiophones/Gong 1/gong_%s.wav" % which), 0.02)
        _G[which] = x / (np.abs(x).max() + 1e-9)
    return _G[which]


GONG_F0 = 143.2


def gong(midi, vel=1.0, length=5.0, which="p", throb=2.6, seed=0):
    """gong ageng (midi ~ 40), kempur (~ 52), klentong (~ 71). stereo."""
    src = _gong_src(which)
    ratio = hz(midi) / GONG_F0
    n = int(length * SR)
    y = resample_play(src, ratio, n_out=n)
    t = np.arange(n) / SR
    # ombak throb on the fundamental (the 'breathing' of a big Balinese gong)
    f = hz(midi)
    r = _r(seed)
    hum = np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * (1 - np.exp(-t / 0.03)) * np.exp(-t / (length * 0.45))
    am = 0.72 + 0.28 * np.sin(2 * np.pi * throb * t + r.uniform(0, 6))
    y = y * (0.75 + 0.25 * am) + hum * am * 0.35
    y = lp(y, 2200 if midi < 50 else 4500)
    R = int(0.4 * SR); y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    out = np.stack([y, D.lp(y, 1500) * 0.15 + y * 0.85], 1)     # tiny width (room), still bass-mono-friendly
    return out * vel * 0.5


# =========================================================================== kempli / kajar
def kempli(vel=1.0, seed=0, midi=None, muted=True):
    r = _r(seed)
    f = hz(midi if midi is not None else pelog(5) + 0.0)       # E5-ish small gong
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    tau = 0.045 if muted else 0.25
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    y += 0.25 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / (tau * 0.5))
    y += 0.08 * np.sin(2 * np.pi * f * 2.97 * t) * np.exp(-t / (tau * 0.3))
    k = int(0.01 * SR)
    y[:k] += lp(noise(k), 3000) * np.exp(-np.arange(k) / SR / 0.0015) * 0.3
    y = lp(y, 6000)
    return y * vel * 0.25 * r.uniform(0.93, 1.05)


# =========================================================================== ceng-ceng ricik
def cengceng(vel=1.0, seed=0, open_=False):
    """soft small-cymbal 'tchk' -- inharmonic partials kept under 9 kHz, fast decay, no wash."""
    r = _r(seed)
    n = int((0.25 if open_ else 0.1) * SR)
    t = np.arange(n) / SR
    tau = 0.06 if open_ else 0.022
    y = np.zeros(n)
    for f in (3150, 3920, 4710, 5380, 6240, 7050):
        y += np.sin(2 * np.pi * f * r.uniform(0.985, 1.015) * t + r.uniform(0, 6)) * r.uniform(0.4, 1.0)
    y *= np.exp(-t / tau) * 0.12
    nz = bp(noise(n), 5200, 0.7) * np.exp(-t / (tau * 0.6)) * 0.9
    y = y + nz
    y = lp(lp(y, 8800), 9500)
    y = hp(y, 1800)
    return y * vel * 0.35


# =========================================================================== bamboo
def rindik(midi, dur=0.25, vel=1.0, seed=0, hollow=1.0):
    """bamboo xylophone key over a tube: hollow, round, quick."""
    r = _r(seed * 5 + int(midi * 3))
    f = hz(midi)
    n = int((min(dur, 0.6) + 0.25) * SR)
    t = np.arange(n) / SR
    tau = 0.22 * (330 / f) ** 0.3
    y = np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t / tau)
    y += 0.30 * hollow * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / (tau * 0.25))    # closed tube: odd harmonics
    y += 0.10 * np.sin(2 * np.pi * f * 4.85 * t) * np.exp(-t / (tau * 0.12))           # the bamboo slat itself
    k = int(0.03 * SR)
    knock = bp(noise(k), 1100 + 0.6 * f, 1.6) * np.exp(-np.arange(k) / SR / 0.006) * 0.35
    y[:k] += knock
    a = int(0.0015 * SR); y[:a] *= np.linspace(0, 1, a)
    y = lp(y, 7000)
    return y * vel * 0.3


def jegog(midi, dur=1.0, vel=1.0, seed=0):
    """giant bamboo bass tube (Jembrana): soft rubber mallet, odd harmonics, slow bloom."""
    r = _r(seed * 3 + int(midi))
    f = hz(midi)
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    bend = 1 + 0.012 * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f * bend) / SR
    y = np.sin(ph) * np.exp(-t / 1.4)
    y += 0.42 * np.sin(3 * ph + r.uniform(0, 6)) * np.exp(-t / 0.35)
    y += 0.16 * np.sin(5 * ph + r.uniform(0, 6)) * np.exp(-t / 0.15)
    y += 0.08 * np.sin(2 * ph) * np.exp(-t / 0.25)
    k = int(0.06 * SR)
    thump = lp(noise(k), 260) * np.exp(-np.arange(k) / SR / 0.012) * 0.8
    tube = bp(noise(k), 3 * f, 4.0) * np.exp(-np.arange(k) / SR / 0.02) * 0.6        # air in the tube
    y[:k] += thump + tube
    a = int(0.004 * SR); y[:a] *= np.linspace(0, 1, a)
    R = int(0.08 * SR); d0 = int(dur * SR)
    g = np.ones(n); g[d0:] = np.exp(-np.arange(n - d0) / SR / 0.09); y *= g
    return lp(y, 2500) * vel * 0.5


def angklung(midi, dur, vel=1.0, rate=None, bpm=138.0, seed=0):
    """shaken bamboo (two tubes in octaves): pitched rattle pulses locked to 32nd notes."""
    r = _r(seed)
    rate = rate or bpm / 60 * 8
    n = int((dur + 0.2) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for m, a in ((midi, 1.0), (midi + 12, 0.45)):
        f = hz(m)
        y += a * (np.sin(2 * np.pi * f * t + r.uniform(0, 6)) + 0.2 * np.sin(2 * np.pi * 3 * f * t))
    pulses = np.zeros(n)
    step = SR / rate
    k = 0
    while k * step < dur * SR:
        i = int(k * step + r.normal(0, 0.002) * SR)
        if 0 <= i < n:
            m = min(n - i, int(0.06 * SR))
            pulses[i:i + m] += np.exp(-np.arange(m) / SR / 0.018) * r.uniform(0.7, 1.0)
        k += 1
    rattle = bp(noise(n), 1800, 1.2) * pulses * 0.12
    y = y * onepole_lp(pulses, 80) * 1.0 + rattle
    return lp(y, 7000) * vel * 0.12


# =========================================================================== suling (bamboo flute)
def suling(midi, dur, vel=1.0, which="alto", grace=None, vib=None, scoop=0.0, fall=0.0, breath=0.6, seed=0):
    """VCSL recorder body (real air column) + extra breath + suling ornaments.
    grace: (interval_semitones, len_s) quick upper/lower neighbour before the note (a 'flick')."""
    r = _r(seed)
    y = I.recorder(midi, dur, vel, which=which, scoop=scoop, vib=vib, fall=fall, breath=breath, release=0.06)
    if grace is not None:
        iv, gl = grace
        g = I.recorder(midi + iv, gl, vel * 0.7, which=which, art="stac", release=0.012)
        k = int(gl * SR)
        out = np.zeros(len(y) + k)
        out[:len(g)] += g
        out[k:k + len(y)] += y
        y = out
    # bamboo: a little more air in 2-5 kHz, a touch less of the recorder's edge
    y = peq(y, 3300, -1.5, 1.0)
    y = y + bp(noise(len(y)), 2800, 0.7) * np.abs(D.onepole_lp(y, 30)) * 0.25 * breath
    return y


# =========================================================================== THE WATER DROPLET
def droplet(midi, vel=1.0, seed=0, kind="plink", tau=None, rise=None, impact=1.0, bubble2=True):
    """A drop of water falling into still water, tuned to `midi`.

    Physics-shaped (after van den Doel's bubble model): the drop entrains a small air bubble whose
    resonance (Minnaert frequency) chirps upward as the bubble is pushed to the surface, while it rings
    down exponentially.  Here the chirp is short and SETTLES on the target pitch, so the ear hears a
    clean, tuned 'plink' (a water marimba) rather than a cartoon 'bloop'.
      kind: 'plink' (high, bright, short) | 'plunk' (deep drop in a well) | 'tick' (tiny unpitched-ish drip)
    Returns mono."""
    r = _r(seed)
    f = hz(midi) * 2 ** (r.normal(0, 4) / 1200)
    if kind == "plunk":
        tau = tau or 0.11 * (500 / max(f, 150)) ** 0.3; rise = 0.22 if rise is None else rise; L = 0.6
    elif kind == "tick":
        tau = tau or 0.018; rise = 0.3 if rise is None else rise; L = 0.15
    else:
        tau = tau or 0.055 * (1000 / max(f, 300)) ** 0.35; rise = 0.16 if rise is None else rise; L = 0.4
    tau *= r.uniform(0.9, 1.12)
    n = int(L * SR)
    t = np.arange(n) / SR
    # bubble chirp: starts (1-rise) below, settles within ~12-20 ms, then a slight upward drift
    trise = 0.010 if kind != "plunk" else 0.022
    fr = f * (1 - rise * np.exp(-t / trise)) * (1 + 0.012 * (1 - np.exp(-t / 0.08)))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.exp(-t / tau) * (1 - np.exp(-t / 0.0006))
    y = np.sin(ph) * env + 0.06 * np.sin(2 * ph) * env ** 2
    # secondary smaller bubble (the 'ri' of a drip): higher, later, quieter
    if bubble2 and r.random() < 0.55:
        d2 = int(r.uniform(0.012, 0.03) * SR)
        f2 = f * r.choice([1.5, 2.0, 1.335])
        e2 = np.exp(-t[:n - d2] / (tau * 0.4)) * (1 - np.exp(-t[:n - d2] / 0.0005))
        ph2 = 2 * np.pi * np.cumsum(f2 * (1 - 0.2 * np.exp(-t[:n - d2] / 0.006))) / SR
        y[d2:] += np.sin(ph2) * e2 * r.uniform(0.08, 0.18)
    # surface impact: soft broadband 'tk' (low-passed, very short) + a tiny splash
    k = int(0.012 * SR)
    imp = lp(noise(k), 5500) * np.exp(-np.arange(k) / SR / 0.0012) * 0.22 * impact
    spl = bp(noise(k), 4200, 0.8) * np.exp(-np.arange(k) / SR / 0.004) * 0.05 * impact
    y[:k] += imp + spl
    if kind == "plunk":
        m = int(0.08 * SR)
        y[:m] += np.sin(2 * np.pi * 95 * t[:m]) * np.exp(-t[:m] / 0.02) * 0.35         # body of water
    y = lp(y, 9000)
    y = hp(y, 120 if kind != "plunk" else 60)
    return y * vel * 0.5


def bubble_riser(steps, s16, top_midi, vel=1.0, seed=0, scale_fn=None, span=10):
    """accelerating drops climbing the scale over `steps` 16ths; returns (mono, list of (t, midi))."""
    r = _r(seed)
    total = steps * s16
    n = int((total + 0.5) * SR)
    y = np.zeros(n)
    ev = []
    # times: rate accelerates (geometric), from 8th notes to 32nds
    ts = []
    tt = 0.0
    k = 0
    while tt < total - 0.02:
        ts.append(tt)
        frac = tt / total
        tt += s16 * (2.0 * (1 - frac) + 0.5 * frac)
        k += 1
    top = top_midi
    for i, t0 in enumerate(ts):
        frac = i / max(1, len(ts) - 1)
        deg = int(round(-span + span * frac))
        m = scale_fn(deg) if scale_fn else top - (1 - frac) * 14
        v = vel * (0.45 + 0.55 * frac) * r.uniform(0.85, 1.05)
        d = droplet(m, v, seed=seed * 100 + i, kind="plink", impact=0.6)
        j = int(t0 * SR)
        mm = min(len(d), n - j)
        y[j:j + mm] += d[:mm]
        ev.append((t0, m))
    return y, ev
