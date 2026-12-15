"""ALZHEIMER'S - THE FADING MEMORIES: new instruments for the hook previews.

Added on top of the TETANUS engine (dsp.py / instruments.py, copied unchanged):

* music_box   modal steel-comb tooth: a dominant fundamental with slow beating (two close modes), the
              tooth's inharmonic partials (5.4x, 8.9x, 13.3x) that die fast, a soft pin "tick" and a small
              wooden box body. Every tooth is a separate seed, so repeated notes never machine-gun.
* accordion   additive free-reed synthesis: three reeds per note (dry centre + musette pair at +/-13 cents),
              optional bassoon reed an octave down, bellows envelope, reed-chamber formants, gentle air.
* ensemble    chamber-string section built from the TETANUS bowed fiddle (several desks, detuned,
              time-scattered, legato glides), so the strings breathe instead of sounding like one synth.
* tape        vintage character: slow wow + faster flutter as a varying delay, soft saturation and a
              gentle top roll-off. Used on the "memory" instruments only, never on the drums.

No voices of any kind are synthesised here (house rule: PRODUCTION_MEMORY 3).
"""
import numpy as np
from numba import njit
from scipy import signal
from dsp import SR, midi_hz, smooth_noise, butter, filt, body_ir, softclip, onepole_lp
from instruments import fiddle_note, VIOLIN_BODY, CELLO_BODY

# =============================================================================================
# MUSIC BOX
# =============================================================================================
BOX_BODY = body_ir(31, [(420, 0.010, 0.8), (780, 0.008, 1.0), (1350, 0.006, 0.7), (2300, 0.004, 0.5),
                        (3900, 0.003, 0.3)], n_rand=40, fmin=300, fmax=8000, decay=(0.002, 0.012),
                   length=0.08)


def music_box_note(midi, vel, rng, ring=None):
    f0 = float(midi_hz(midi))
    ring = ring or float(np.clip(1.5 * (523.0 / f0) ** 0.6, 0.6, 2.2))
    n = int((ring * 1.2 + 0.05) * SR)
    t = np.arange(n) / SR
    beat = rng.uniform(0.35, 0.9)                     # Hz: shimmer from two near-identical modes
    det = rng.uniform(-3, 3) / 1200.0                 # comb tuned by hand: a few cents off
    f = f0 * 2 ** det
    ph = rng.uniform(0, 6.28, 6)
    y = 0.62 * np.sin(2 * np.pi * f * t + ph[0]) * np.exp(-t / (ring * 0.42))
    y += 0.38 * np.sin(2 * np.pi * (f + beat) * t + ph[1]) * np.exp(-t / (ring * 0.36))
    # the tooth's flexural partials (inharmonic, quick): the "metal" of the music box
    for r, a, tau in ((5.40, 0.20, 0.050), (8.93, 0.10, 0.026), (13.34, 0.05, 0.014), (2.0, 0.06, 0.25)):
        if f * r < 17000:
            y += a * np.sin(2 * np.pi * f * r * t + ph[2]) * np.exp(-t / tau)
    att = np.minimum(t / 0.0012, 1.0)
    y *= att
    # pin pluck tick (very short, band-passed): the mechanism
    k = int(0.006 * SR)
    tick = butter(rng.standard_normal(k), "band", [2500, 7000]) * np.exp(-np.arange(k) / (0.0012 * SR))
    y[:k] += tick * 0.09
    y = 0.6 * y + 0.4 * signal.oaconvolve(y, BOX_BODY)[:n]
    return y * vel


def render_music_box(notes, total_n, seed=41):
    rng = np.random.default_rng(seed)
    out = np.zeros(total_n + 5 * SR)
    for nt in notes:
        y = music_box_note(nt["midi"], nt.get("vel", 0.8), rng, nt.get("ring"))
        jitter = rng.uniform(-0.002, 0.004)            # spring-driven cylinder: slightly loose
        i0 = max(int(round((nt["t"] + jitter) * SR)), 0)
        i1 = min(i0 + len(y), len(out))
        out[i0:i1] += y[: i1 - i0]
    out = filt(out, "hp", 260, 0.7)
    out = filt(out, "peak", 1800, 0.8, 1.5)
    out = filt(out, "highshelf", 9000, 0.7, -4)
    return out[:total_n]


# =============================================================================================
# ACCORDION (free reeds)
# =============================================================================================
@njit(cache=True)
def _reed(phase, f, amps, n):
    out = np.zeros(n)
    for k in range(amps.shape[0]):
        kk = k + 1
        a = amps[k]
        for i in range(n):
            if f[i] * kk < 16000.0:
                out[i] += a * np.sin(kk * phase[i])
    return out


def _reed_amps(f0, bright=1.0):
    K = int(min(40, 15000 / f0))
    k = np.arange(1, K + 1)
    # free reed: a strong, slightly odd-weighted spectrum that rolls off ~ 1/k^0.95
    amps = 1.0 / k ** (1.05 - 0.15 * bright)
    amps *= 1 + 0.25 * (k % 2)
    return amps


def accordion_note(midi, dur, vel, rng, musette=13.0, bassoon=0.0, bright=1.0, legato=False):
    rel = 0.06
    n = int((dur + rel + 0.01) * SR)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    out = np.zeros(n)
    bellows = 1 + 0.025 * smooth_noise(n, 3.0, rng)
    voices = [(0.0, 1.0), (musette, 0.8), (-musette, 0.8)]
    if bassoon > 0:
        voices.append((-1200 + rng.uniform(-2, 2), bassoon))
    amps = _reed_amps(f0, bright)
    for cents, g in voices:
        c = cents + rng.uniform(-1.5, 1.5)
        f = f0 * 2 ** (c / 1200.0) * (1 + 0.0007 * smooth_noise(n, 5.0, rng)) * np.ones(n)
        ph = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6.28)
        a2 = amps if cents > -600 else _reed_amps(f0 / 2, bright * 0.8)
        out += g * _reed(ph, f, a2, n)
    a = 0.012 if legato else 0.022
    nd = int(dur * SR)
    env = np.minimum(t / a, 1.0) ** 1.3 * (0.88 + 0.12 * np.exp(-t / 0.05)) * bellows
    env[nd:] = env[max(nd - 1, 0)] * np.exp(-(t[nd:] - t[nd]) / 0.018)
    y = out * env
    # reed chamber + cassotto formants
    y = filt(y, "peak", 1050, 1.2, 3.0)
    y = filt(y, "peak", 2600, 1.5, 2.0)
    y = filt(y, "lowshelf", 300, 0.7, -2.0)
    air = butter(rng.standard_normal(n), "band", [1500, 6000]) * env * 0.006
    return (y * 0.11 + air) * vel


def render_accordion(notes, total_n, seed=51, **kw):
    rng = np.random.default_rng(seed)
    out = np.zeros(total_n + SR)
    for nt in notes:
        y = accordion_note(nt["midi"], nt["dur"], nt.get("vel", 0.8), rng, legato=nt.get("legato", False), **kw)
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(out))
        out[i0:i1] += y[: i1 - i0]
    out = butter(out, "low", 9500, order=2)
    out = filt(out, "hp", 150, 0.7)
    return out[:total_n]


# =============================================================================================
# CHAMBER STRING ENSEMBLE (built from the TETANUS bowed fiddle)
# =============================================================================================
def render_ensemble(notes, total_n, desks=3, seed=61, body="violin", bright=0.8, spread_ms=14.0,
                    detune=6.0, vib=0.9, width=0.8):
    """notes: {t, dur, midi, vel, art, glide}. Returns stereo (n,2), each desk panned."""
    rng = np.random.default_rng(seed)
    out = np.zeros((total_n + SR, 2))
    pans = np.linspace(-width, width, desks) if desks > 1 else [0.0]
    ir = VIOLIN_BODY if body == "violin" else CELLO_BODY
    for d in range(desks):
        dry = np.zeros(total_n + SR)
        dr = np.random.default_rng(seed * 31 + d)
        dc = dr.uniform(-detune, detune)
        for nt in notes:
            y = fiddle_note(nt["midi"] + dc / 100.0, nt["dur"], nt.get("vel", 0.7), nt.get("art", "legato"),
                            nt.get("glide"), dr, vib=vib * dr.uniform(0.7, 1.2), bright=bright)
            i0 = int(round((nt["t"] + dr.uniform(0, spread_ms) * 0.001) * SR))
            if i0 < 0:
                continue
            i1 = min(i0 + len(y), len(dry))
            dry[i0:i1] += y[: i1 - i0]
        wet = signal.oaconvolve(dry, ir)[: len(dry)]
        th = (pans[d] + 1) * np.pi / 4
        out[:, 0] += wet * np.cos(th)
        out[:, 1] += wet * np.sin(th)
    out = filt(out, "hp", 120 if body == "violin" else 40, 0.7)
    out = filt(out, "highshelf", 6000, 0.7, -5)
    out = butter(out, "low", 9000)
    return out[:total_n] / np.sqrt(desks)


# =============================================================================================
# TAPE / VINTAGE CHARACTER
# =============================================================================================
def tape(x, wow=0.0006, flutter=0.0, sat=1.2, top=7500, seed=71):
    """x mono or stereo. Varying delay (wow 0.55 Hz + drift, flutter 6.5 Hz), saturation, top roll-off."""
    rng = np.random.default_rng(seed)
    st = x.ndim == 2
    X = x if st else x[:, None]
    n = X.shape[0]
    t = np.arange(n) / SR
    d = wow * (0.6 * np.sin(2 * np.pi * 0.55 * t) + 0.4 * smooth_noise(n, 0.8, rng)) \
        + flutter * np.sin(2 * np.pi * 6.5 * t + 1.0)
    d = (d - d.min()) * SR + 2
    idx = np.arange(n) - d
    i0 = np.clip(np.floor(idx).astype(int), 0, n - 1)
    fr = idx - np.floor(idx)
    i1 = np.clip(i0 + 1, 0, n - 1)
    Y = X[i0] * (1 - fr)[:, None] + X[i1] * fr[:, None]
    pk = np.max(np.abs(Y)) + 1e-9
    Y = softclip(Y / pk * sat, 1.0) * pk / sat
    Y = butter(Y, "low", top, order=2)
    return Y if st else Y[:, 0]


def gentle_crackle(n, rate=7.0, level=0.0025, seed=81):
    """very soft, warm vinyl ticks (band-limited 1-5 kHz, no hiss bed, no pops). Stereo."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    m = int(rate * n / SR)
    for _ in range(m):
        i = rng.integers(0, n - 400)
        k = rng.integers(40, 160)
        a = rng.uniform(0.2, 1.0) ** 2
        blip = rng.standard_normal(k) * np.exp(-np.arange(k) / (k / 4))
        p = rng.uniform(-0.7, 0.7)
        out[i:i + k, 0] += blip * a * (1 - p) * 0.5
        out[i:i + k, 1] += blip * a * (1 + p) * 0.5
    out = butter(out, "band", [1000, 5000])
    return out * level / (np.std(out) + 1e-12) * 0.1
