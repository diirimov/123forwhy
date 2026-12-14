"""
THE ENGLISH SWEAT -- instruments added on top of the shared engine (instruments.py).

  harpsi()        sampled English harpsichord (VCSL Zuckermann kit, normal + lute stop)
  shawm()         synthesised Tudor shawm / crumhorn: band-limited reed pulse, reed buzz, nasal formants
  heart()         heartbeat drum: muffled low 'lub' / 'DUB' thumps, tuned to the key
  sick_bell()     tubular / hand bell, cracked: waveshaped, ring-modulated and doubled 40 cents flat
  glass()         bowed wine glass (VCSL), retuned, with a fever wobble and optional 16th tremolo
  sizzle()        'sweat': airy high noise on the 16th grid
  riser()         tension riser: filtered noise sweep + gliding glass
"""
import glob, os
import numpy as np
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, noise, pink, adsr, resample_play, rng, onepole_lp
import samples as S
import instruments as I


# =========================================================================== harpsichord
_harp = {}


def _harpsi_inst():
    if "h" not in _harp:
        C = "Chordophones/Zithers/Harpsichord, English/Sustains/"
        _harp["h"] = S.Pitched("harpsi_en", {"norm": C + "**/*_Normal_Sus_*_rr1.wav", "lute": C + "**/*_Lute_Sus_*_rr1.wav"},
                               28, 2200, octave_fix=12)
    return _harp["h"]


def harpsi(midi, dur, vel=1.0, stop="norm", release=0.06):
    """one harpsichord note; dur = time until the damper falls"""
    H = _harpsi_inst()
    z = H.pick(stop, midi)
    x = H.audio(z)
    ratio = mtof(midi) / z["f0"]
    n = int((dur + release) * SR)
    y = resample_play(x, ratio, n_out=n)
    y = y / (z["peak"] + 1e-9) * 0.3 * vel
    R = int(release * SR)
    y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    # damper 'thunk': tiny low-mid noise burst at release (real harpsichords click when the jack falls)
    k = int(0.012 * SR)
    if n > R + k:
        y[n - R:n - R + k] += bp(noise(k), 900, 1.5) * np.exp(-np.arange(k) / (0.003 * SR)) * 0.015 * vel
    return y


# =========================================================================== shawm
def shawm(notes, total, vel=1.0, seed=0, vib=14, vib_rate=5.8, detune=0.0, legato=0.86, bright=1.0):
    """continuous double-reed line. notes: [(t_rel, dur, midi, v)]. Each note is tongued (a short
    amplitude dip + buzzy attack); fingered pitch changes take 9 ms."""
    n = int((total + 0.25) * SR)
    r = np.random.default_rng(seed)
    mc = np.full(n, float(notes[0][2])); amp = np.zeros(n); tongue = np.zeros(n)
    for (t, d, m, v) in notes:
        a = max(0, int(t * SR)); b = min(n, int((t + d * legato) * SR))
        mc[a:] = m
        amp[a:b] = np.maximum(amp[a:b], v)
        L = min(b - a, int(0.05 * SR))
        if L > 0:
            tongue[a:a + L] = np.maximum(tongue[a:a + L], np.exp(-np.arange(L) / (0.012 * SR)) * v)
    mc = uniform_filter1d(mc, int(0.009 * SR))
    amp = uniform_filter1d(amp, int(0.012 * SR))
    t = np.arange(n) / SR
    vw = uniform_filter1d((amp > 0.05).astype(float), int(0.25 * SR))
    vibc = vib * vw * np.sin(2 * np.pi * vib_rate * r.uniform(0.95, 1.05) * t + r.uniform(0, 6))
    drift = onepole_lp(r.standard_normal(n), 2.0); drift = drift / (np.abs(drift).max() + 1e-9) * 5
    f = mtof(mc + (vibc + drift + detune + 25 * tongue) / 100)     # tongued notes start slightly sharp
    ph = 2 * np.pi * np.cumsum(f) / SR
    fmax = f.max()
    K = int(min(48, 15000 / fmax))
    y = np.zeros(n)
    for k in range(1, K + 1):
        # reed spectrum: strong odd AND even partials, slow roll-off (bright, nasal)
        y += np.sin(k * ph) * (1.0 / k ** 0.72) * (0.8 if k % 2 == 0 else 1.0)
    y /= np.abs(y).max() + 1e-9
    # reed buzz: dynamic waveshaping, harder on loud / tongued moments
    drive = 1.2 + 1.8 * amp + 2.0 * tongue
    y = np.tanh(y * drive) / np.tanh(drive)
    # bore + bell formants (nasal Tudor double reed)
    y = hp(y, 220)
    y = peq(y, 1150, 7.0, 1.6)
    y = peq(y, 2500, 4.5 * bright, 2.2)
    y = peq(y, 3600, 2.0 * bright, 2.5)
    y = peq(y, 600, -3.0, 1.0)
    y = lp(y, 7500)
    y += bp(noise(n), 2200, 0.9) * (0.03 + 0.12 * tongue) * amp
    y *= amp
    rms = np.sqrt(np.mean(y[amp > 0.3] ** 2)) if np.any(amp > 0.3) else 1.0
    return y / (rms + 1e-9) * 0.07 * vel


# =========================================================================== heartbeat
def heart(vel=1.0, kind="dub", tune=49.0):
    """'lub' (shorter, higher) / 'dub' (deeper, longer): a muffled chest thump with a soft valve click"""
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    if kind == "lub":
        f0, tau, g = tune * 1.35, 0.055, 0.7
    else:
        f0, tau, g = tune, 0.085, 1.0
    f = f0 + f0 * 1.4 * np.exp(-t / 0.018)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) * (1 - np.exp(-t / 0.004))
    body = np.tanh(body * 2.0) / np.tanh(2.0)
    thud = lp(noise(n), 160) * np.exp(-t / 0.03) * 0.7
    knock = np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.03) * 0.25          # audible on phones
    click = bp(noise(n), 700, 1.2) * np.exp(-t / 0.006) * 0.12
    y = lp(body + thud + knock + click, 900)
    return y * g * vel * 0.9


# =========================================================================== bells
def _chime(label):
    ps = sorted(glob.glob(os.path.join(S.VCSL, f"Idiophones/Struck Idiophones/Tubular Bells 1/chimes_{label}_ff_*.wav")))
    if not ps:
        ps = sorted(glob.glob(os.path.join(S.VCSL, f"Idiophones/Struck Idiophones/Tubular Bells 1/chimes_{label}_*.wav")))
    return S.onset_trim(S.load(ps[0], mono=False), 0.02)


def sick_bell(label="D4", shift=0.0, vel=1.0, crack=0.55, length=6.0, ring_hz=211.0, flat_cents=-38):
    """a cracked church bell: the chime, waveshaped (distortion), ring-modulated (inharmonic
    clang) and doubled a little flat so it beats against itself."""
    x = _chime(label)
    n = min(len(x), int(length * SR))
    x = x[:n]
    def tr(y, semis):
        rr = 2 ** (semis / 12)
        return np.stack([resample_play(y[:, c], rr, n_out=n) for c in range(2)], 1)
    a = tr(x, shift)
    b = tr(x, shift + flat_cents / 100)
    a /= np.abs(a).max() + 1e-9; b /= np.abs(b).max() + 1e-9
    t = np.arange(n) / SR
    ring = a * np.sin(2 * np.pi * ring_hz * t)[:, None]
    dist = np.tanh(a * 5.0) / np.tanh(5.0)
    y = a * (1 - crack) + crack * (0.55 * dist + 0.45 * ring) + 0.6 * b
    y = hp(y, 140)
    y = peq(y, 2800, -3.0, 1.0)
    env = np.ones(n); R = int(0.6 * SR)
    if n > 2 * R:
        env[-R:] = np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    y = y * env[:, None]
    return y / (np.abs(y).max() + 1e-9) * vel


# =========================================================================== fever textures
def _glass_src():
    if "g" not in _harp:
        G = os.path.join(S.VCSL, "Idiophones/Friction Idiophones/Wine Glasses/Sustains/")
        G2 = G
        p = sorted(glob.glob(G + "**/glass4_D5_Slow*Main.wav", recursive=True))[0]
        x = S.onset_trim(S.load(p), 0.02)
        _harp["g"] = (x, 74.0)
    return _harp["g"]


def glass(midi, dur, vel=1.0, wobble=22, wobble_hz=0.9, trem=0.0, trem_hz=None, gliss=0.0, attack=0.4,
          release=0.5, seed=0):
    """bowed wine glass, retuned; slow sickly pitch wobble; optional amplitude tremolo; optional gliss"""
    x, m0 = _glass_src()
    # loop the steady middle of the sample to any length (crossfaded)
    a0, a1 = int(1.0 * SR), int(min(len(x) / SR - 0.5, 5.0) * SR)
    core = x[a0:a1]
    n = int((dur + release) * SR)
    need = int(n * 2 ** ((midi + max(gliss, 0) - m0) / 12)) + SR
    reps = [x[:a0]]
    L = len(core); xf = int(0.25 * SR)
    w = np.linspace(0, 1, xf)
    buf = x[:a1].copy()
    while len(buf) < need:
        nxt = core.copy()
        buf[-xf:] = buf[-xf:] * (1 - w) + nxt[:xf] * w
        buf = np.concatenate([buf, nxt[xf:]])
    r = np.random.default_rng(seed)
    t = np.arange(n) / SR
    cents = wobble * np.sin(2 * np.pi * wobble_hz * t + r.uniform(0, 6)) + gliss * 100 * np.clip(t / max(dur, 1e-3), 0, 1) ** 2
    ratio = 2 ** ((midi - m0) / 12) * 2 ** (cents / 1200)
    y = resample_play(buf, ratio)
    y = y / (np.sqrt(np.mean(y[int(0.5 * SR):] ** 2)) + 1e-9) * 0.05 * vel
    env = adsr(n, attack, 0.1, 1.0, release)
    if trem:
        th = trem_hz or 6.0
        env *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * th * t))
    return y * env


def sizzle(n_steps, s16, vel=1.0, accent_every=4, decay=0.035):
    """'sweat': a hiss of high, airy noise on each 16th (like heat haze); stereo"""
    n = int((n_steps * s16 + 0.2) * SR)
    out = np.zeros((n, 2))
    L = int(0.12 * SR)
    tt = np.arange(L) / SR
    for k in range(n_steps):
        v = vel * (1.0 if k % accent_every == 2 else 0.55)
        a = int(k * s16 * SR)
        for c in range(2):
            z = bp(noise(L), rng().uniform(6500, 9000), 1.8) * np.exp(-tt / decay) * v
            out[a:a + L, c] += z[:n - a]
    return out * 0.25


def riser(dur, vel=1.0, f0=250.0, f1=9000.0, glass_from=74, glass_up=12):
    """tension riser: pink noise through an opening lowpass + a gliding glass, both crescendo; stereo"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = f0 * (f1 / f0) ** ((t / dur) ** 1.4)
    z = np.stack([D.tv_lp(pink(n), fc, 1.4), D.tv_lp(pink(n), fc * 1.07, 1.4)], 1)
    env = (t / dur) ** 2.2
    z = z * env[:, None] / (np.abs(z).max() + 1e-9)
    g = glass(glass_from, dur, 1.0, wobble=10, gliss=glass_up, attack=dur * 0.6, release=0.02)[:n]
    g = g / (np.abs(g).max() + 1e-9)
    out = z * 0.7 + np.stack([g, g * 0.9], 1) * 0.35 * env[:, None]
    return out * vel
