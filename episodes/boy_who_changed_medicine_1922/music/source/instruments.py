"""Instrument engines: bowed fiddle (additive + body), pizzicato (extended Karplus-Strong), dance kick/bass,
percussion, heartbeat.

Inherited from the TETANUS engine (approved 2026-12-06). Changes for THE BOY WHO CHANGED MEDICINE:
  * fiddle: rosin/scrape noise reduced ~4x and band-limited to 1.5-5 kHz, plus the Yellow Fever de-grit stage
    (top band compressed against the body of the tone) -> no grinding (CLAUDE.md §9);
  * heartbeat() and sub_boom() moved here from TETANUS sfx.py (no breaths, gasps or voices in this track);
  * kick tail tuned to A1 (55 Hz), the key of the song.""" 
import numpy as np
from numba import njit
from dsp import (SR, midi_hz, smooth_noise, svf_tv, butter, filt, body_ir, softclip,
                 onepole_lp)

# ============================================================================
# BOWED FIDDLE
# ============================================================================
VIOLIN_MODES = [(275, 0.020, 0.7), (440, 0.014, 0.9), (530, 0.012, 1.0), (700, 0.010, 0.45),
                (1000, 0.008, 0.35), (2400, 0.004, 0.55), (3000, 0.0035, 0.5), (3600, 0.003, 0.3)]
CELLO_MODES = [(100, 0.03, 0.8), (190, 0.02, 1.0), (230, 0.02, 0.8), (400, 0.012, 0.5),
               (800, 0.008, 0.3), (1500, 0.005, 0.3)]


def _violin_emph(f):
    hill = np.exp(-0.5 * (np.log(f / 2700) / 0.25) ** 2)
    low = np.exp(-0.5 * (np.log(f / 480) / 0.35) ** 2)
    nasal = 1 - 0.5 * np.exp(-0.5 * (np.log(f / 1500) / 0.2) ** 2)
    return (0.4 + hill * 1.2 + low * 0.8) * nasal


VIOLIN_BODY = body_ir(11, VIOLIN_MODES, n_rand=70, emph=_violin_emph)
CELLO_BODY = body_ir(12, CELLO_MODES, n_rand=50, fmin=90, fmax=4000, decay=(0.006, 0.04))


@njit(cache=True)
def _additive(phase, f0, amps_k, n):
    out = np.zeros(n)
    for k in range(amps_k.shape[0]):
        a = amps_k[k]
        if a == 0.0:
            continue
        kk = k + 1
        for i in range(n):
            if f0[i] * kk < 19000.0:
                out[i] += a * np.sin(kk * phase[i])
    return out


def fiddle_note(midi, dur, vel=0.8, art="detache", glide_from=None, rng=None,
                vib=1.0, bright=1.0, body="violin"):
    """Render one bowed note (mono, dry, pre-body). Returns array incl. release."""
    rng = rng or np.random.default_rng()
    rel = {"spiccato": 0.03, "marcato": 0.03, "accent": 0.06, "detache": 0.06,
           "legato": 0.09, "tremolo": 0.06}[art]
    n = int((dur + rel + 0.01) * SR)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    # ---- pitch contour -------------------------------------------------------
    cents = np.zeros(n)
    if glide_from is not None:
        d = (glide_from - midi) * 100.0
        gt = 0.028 if art == "legato" else 0.018
        cents += d * np.exp(-t / gt * 2.5)
    else:
        scoop = {"spiccato": -6, "marcato": -10, "accent": -18, "detache": -14,
                 "legato": -20, "tremolo": -8}[art]
        cents += scoop * np.exp(-t / 0.035)
    if dur > 0.22 and art in ("detache", "legato", "accent", "tremolo"):
        rate = 5.7 + rng.uniform(-0.3, 0.3)
        depth = 16.0 * vib * (1 - np.exp(-np.maximum(t - 0.13, 0) / 0.12))
        cents += depth * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6.28))
    cents += 2.5 * smooth_noise(n, 9.0, rng)
    f = f0 * 2 ** (cents / 1200.0)
    phase = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6.28)
    # ---- harmonic recipe: sawtooth-like bowed spectrum with bow-position comb
    K = int(min(48, 17000 / f0))
    k = np.arange(1, K + 1)
    beta = rng.uniform(0.09, 0.12)
    slope = 1.05 + 0.45 * (1 - vel)
    amps = (1.0 / k ** slope) * (0.25 + 0.75 * np.abs(np.sin(np.pi * k * beta)))
    src = _additive(phase, f, amps, n)
    # ---- amplitude envelope per articulation ---------------------------------
    nd = int(dur * SR)
    env = np.zeros(n)
    if art == "spiccato":
        a = 0.004
        env = np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / 0.055)
        env[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.012)
    elif art == "marcato":
        a = 0.005
        env = np.minimum(t / a, 1) * (0.55 + 0.45 * np.exp(-np.maximum(t - a, 0) / 0.045))
        env[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.015)
    else:
        a = {"accent": 0.010, "detache": 0.024, "legato": 0.045, "tremolo": 0.01}[art]
        if glide_from is not None and art == "legato":
            a = 0.012
        peak = {"accent": 1.45, "detache": 1.12, "legato": 1.0, "tremolo": 1.1}[art]
        sus = {"accent": 0.78, "detache": 0.9, "legato": 0.95, "tremolo": 0.85}[art]
        att = np.minimum(t / a, 1.0) ** 1.4
        dec = sus + (peak - sus) * np.exp(-np.maximum(t - a, 0) / 0.07)
        swell = 1 + 0.10 * np.clip((t - 0.15) / max(dur, 0.2), 0, 1)
        env = att * dec * swell
        tail = np.exp(-(t[nd:] - t[nd]) / (rel / 3.5))
        env[nd:] = env[nd - 1 if nd > 0 else 0] * tail
        if art == "tremolo":
            env *= 0.55 + 0.45 * np.abs(np.sin(np.pi * 15.0 * t))
    env *= 1 + 0.04 * smooth_noise(n, 14.0, rng)
    # ---- bow-pressure dependent brightness (time-varying low-pass) ------------
    bite = np.exp(-t / 0.03)
    fc = np.minimum(f0 * (4.0 + 9.0 * vel * bright * np.clip(env, 0, 1.5) + 7.0 * bite * vel) + 900, 7500)
    y = svf_tv(src * env, fc, 0.6, 0)
    # ---- bow noise (rosin hiss + attack scrape) -----------------------------
    nz = rng.standard_normal(n)
    nz = butter(nz, "band", [1500, 5000])
    nlev = 0.005 + 0.022 * bite * (1.4 if art in ("accent", "marcato", "spiccato") else 0.7)
    y += nz * env * nlev * vel
    return y * vel


def degrit(y, split=3000.0, ratio=0.25, keep=0.55, top=5600.0):
    """Yellow Fever de-grit: split at ~3.3 kHz and hold the top band below `ratio` x the body envelope, so
    bow transients cannot spit; then roll the very top off. (engine/audio/yellow_fever_ext/yf_inst.py)"""
    from scipy.ndimage import uniform_filter1d
    from dsp import env_follow
    lo = butter(y, "low", split, order=2)
    hi = y - lo
    e_hi = env_follow(hi, 0.001, 0.03)
    e_lo = env_follow(lo, 0.005, 0.08)
    g = np.minimum(1.0, ratio * e_lo / (e_hi + 1e-6))
    g = uniform_filter1d(g, int(0.004 * SR))
    out = lo + hi * g * keep
    return butter(out, "low", top, order=2)


_COMP = {}


def comp_table(kind):
    """Per-MIDI loudness compensation (linear gain) for the body-filtered string models.
    The synthetic body IRs have strong random resonances: uncorrected, loudness swung by 11.6 dB between C6 and
    Bb5. Each pitch is rendered once through the full chain (body, EQ, de-grit) and corrected by 85 % of its
    deviation from the median, leaving a little natural colour. Deterministic; cached in memory."""
    if kind in _COMP:
        return _COMP[kind]
    lo, hi = {"violin": (52, 101), "cello": (28, 76), "pizz_violin": (52, 101), "pizz_cello": (28, 76)}[kind]
    lv = {}
    for m in range(lo, hi + 1):
        if kind in ("violin", "cello"):
            y = render_fiddle([dict(t=0.0, dur=0.6, midi=m, vel=0.8, art="detache")], int(0.8 * SR), seed=1,
                              body=kind, comp=False)
        else:
            y = render_pizz([dict(t=0.0, midi=m, vel=0.8)], int(0.5 * SR), seed=1,
                            body="violin" if kind == "pizz_violin" else "cello", comp=False)
        lv[m] = 10 * np.log10(np.mean(y ** 2) + 1e-12)
    med = np.median(list(lv.values()))
    tab = {m: 10 ** (-0.85 * (v - med) / 20) for m, v in lv.items()}
    _COMP[kind] = (lo, hi, tab)
    return _COMP[kind]


def comp_gain(kind, midi):
    lo, hi, tab = comp_table(kind)
    m = int(np.clip(round(midi), lo, hi))
    return tab[m]


def render_fiddle(notes, total_n, seed=3, body="violin", bright=1.0, vib=1.0, clean=True, comp=True):
    """notes: list of dicts {t, dur, midi, vel, art, glide}. Returns mono with body."""
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + SR)
    for nt in notes:
        y = fiddle_note(nt["midi"], nt["dur"], nt.get("vel", 0.8), nt.get("art", "detache"),
                        nt.get("glide"), rng, vib=nt.get("vib", vib), bright=bright)
        if comp:
            y = y * comp_gain(body, nt["midi"])
        i0 = int(round(nt["t"] * SR))
        if i0 < 0:
            continue
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    ir = VIOLIN_BODY if body == "violin" else CELLO_BODY
    from scipy.signal import oaconvolve
    wet = oaconvolve(dry, ir)[: len(dry)]
    if body == "violin":
        wet = filt(wet, "peak", 2800, 0.9, 4.0)      # bridge hill: projection
        wet = filt(wet, "peak", 600, 1.2, -2.5)      # less boxy fundamental zone
    wet = filt(wet, "highshelf", 6500, 0.7, -6)
    wet = butter(wet, "low", 9000, order=2)
    wet = filt(wet, "hp", 140 if body == "violin" else 45, 0.7)
    if clean:
        wet = degrit(wet)
    return wet[:total_n]


# ============================================================================
# EXTENDED KARPLUS-STRONG (dulcimer, pizzicato)
# ============================================================================
@njit(cache=True)
def _ks(n, period, exc, g, s, apc):
    """Waveguide string. period in samples (float). s: loop low-pass weight.
    apc: allpass coefficient for fractional delay. exc: excitation injected."""
    N = int(period - s - 0.5)
    if N < 2:
        N = 2
    buf = np.zeros(N + 2)
    out = np.zeros(n)
    idx = 0
    prev = 0.0
    ap_x1 = 0.0
    ap_y1 = 0.0
    ne = exc.shape[0]
    for i in range(n):
        x = buf[idx]
        # loop filter: one-zero low-pass
        lp = (1.0 - s) * x + s * prev
        prev = x
        # fractional delay allpass
        ap = apc * lp + ap_x1 - apc * ap_y1
        ap_x1 = lp
        ap_y1 = ap
        v = g * ap
        if i < ne:
            v += exc[i]
        buf[idx] = v
        out[i] = x
        idx += 1
        if idx >= N:
            idx = 0
    return out


def ks_string(f0, dur, exc, t60=2.0, s=0.2):
    period = SR / f0
    N = int(period - s - 0.5)
    frac = period - s - N
    frac = min(max(frac, 0.05), 0.95)
    apc = (1 - frac) / (1 + frac)
    g = 10 ** (-3.0 / (t60 * f0))
    n = int(dur * SR)
    return _ks(n, period, exc.astype(np.float64), g, s, apc)


def hammer_exc(width_ms, vel, rng, pos=0.13, f0=440.0):
    w = max(int(width_ms * 0.001 * SR), 2)
    e = np.sin(np.pi * np.arange(w) / w) ** 2
    e = e + 0.15 * rng.standard_normal(w) * e
    # strike-position comb: e[n] - e[n - pos*period]
    d = max(int(pos * SR / f0), 1)
    e2 = np.concatenate([e, np.zeros(d)])
    e2[d:] -= e * 0.85
    return e2 * vel


DULC_BODY = body_ir(21, [(140, 0.03, 0.6), (240, 0.025, 1.0), (380, 0.02, 0.7), (620, 0.012, 0.5),
                         (1100, 0.008, 0.3)], n_rand=60, fmin=120, fmax=6000, decay=(0.005, 0.05),
                    length=0.25)


def dulcimer_note(midi, vel, rng, ring=1.6, hard=1.0):
    f0 = float(midi_hz(midi))
    out = 0
    for det in (-1.4, 0.0, 1.6):           # three-string course
        f = f0 * 2 ** (det / 1200)
        exc = hammer_exc(0.55 / hard + rng.uniform(-0.05, 0.05), vel, rng, pos=0.11, f0=f)
        t60 = ring * (440 / f0) ** 0.35 * rng.uniform(0.9, 1.1)
        out = out + ks_string(f, min(ring * 1.3, 2.5), exc, t60=t60, s=0.12 + 0.05 * (1 - vel))
    n = len(out)
    t = np.arange(n) / SR
    # natural damping toward the end so long notes do not smear the mix
    out *= np.where(t < ring, 1.0, np.exp(-(t - ring) / 0.15))
    return out / 3


def render_dulcimer(notes, total_n, seed=5, ring=1.4):
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + 3 * SR)
    for nt in notes:
        y = dulcimer_note(nt["midi"], nt.get("vel", 0.8), rng, ring=nt.get("ring", ring),
                          hard=nt.get("hard", 1.0))
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    from scipy.signal import oaconvolve
    wet = 0.55 * oaconvolve(dry, DULC_BODY)[: len(dry)] + 0.45 * dry
    wet = filt(wet, "hp", 160, 0.7)
    wet = filt(wet, "peak", 3200, 1.0, 2.5)
    return wet[:total_n]


def pizz_note(midi, vel, rng, decay=0.45):
    f0 = float(midi_hz(midi))
    exc = hammer_exc(1.8, vel, rng, pos=0.2, f0=f0)
    y = ks_string(f0 * 2 ** (rng.uniform(-4, 4) / 1200), decay * 1.6, exc,
                  t60=decay * (330 / f0) ** 0.25, s=0.38)
    return y


def render_pizz(notes, total_n, seed=7, body="violin", comp=True):
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + SR)
    for nt in notes:
        y = pizz_note(nt["midi"], nt.get("vel", 0.8), rng, nt.get("decay", 0.45))
        if comp:
            y = y * comp_gain("pizz_" + body, nt["midi"])
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    from scipy.signal import oaconvolve
    ir = VIOLIN_BODY if body == "violin" else CELLO_BODY
    wet = oaconvolve(dry, ir)[: len(dry)]
    wet = filt(wet, "hp", 90, 0.7)
    return wet[:total_n]


# ============================================================================
# BASS + KICK
# ============================================================================
@njit(cache=True)
def _polyblep_saw(f, phase0):
    n = f.shape[0]
    out = np.zeros(n)
    ph = phase0
    for i in range(n):
        dt = f[i] / 48000.0
        v = 2.0 * ph - 1.0
        if ph < dt:
            x = ph / dt
            v -= x + x - x * x - 1.0
        elif ph > 1.0 - dt:
            x = (ph - 1.0) / dt
            v -= x * x + x + x + 1.0
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


def bass_note(midi, dur, vel=1.0, rng=None, style="pah"):
    rng = rng or np.random.default_rng()
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    f = np.full(n, f0) * (1 + 0.004 * np.exp(-t / 0.01))
    saw = _polyblep_saw(f, rng.uniform())
    saw2 = _polyblep_saw(f * 1.004, rng.uniform())
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
    fenv = np.exp(-t / (0.05 if style == "pah" else 0.035))
    fc = 140 + 1700 * vel * fenv + 260
    tone = svf_tv((saw + 0.6 * saw2) * 0.5, fc, 1.1, 0)
    amp = np.minimum(t / 0.003, 1) * (0.82 + 0.18 * np.exp(-t / 0.05))
    nd = int(dur * SR)
    amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.008)
    y = (softclip(tone * 1.8, 1.5) * 0.55 + sub * 0.75) * amp * vel
    k = min(int(0.006 * SR), n)                     # QA: no step at the array end (it was a click)
    y[n - k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    return y


def render_bass(notes, total_n, seed=9):
    rng = np.random.default_rng(seed)
    out = np.zeros(total_n + SR)
    for nt in notes:
        y = bass_note(nt["midi"], nt["dur"], nt.get("vel", 1.0), rng, nt.get("style", "pah"))
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(out))
        out[i0:i1] += y[: i1 - i0]
    return out[:total_n]


def kick(vel=1.0, rng=None, tail_hz=55.0, length=0.42):
    rng = rng or np.random.default_rng()
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tail_hz + 130 * np.exp(-t / 0.028) + 40 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.20) * np.minimum(t / 0.0015, 1)
    body *= np.where(t > length - 0.06, np.exp(-(t - (length - 0.06)) / 0.015), 1)
    click = butter(rng.standard_normal(n), "band", [1200, 6000]) * np.exp(-t / 0.0025) * 0.25
    knock = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.012) * 0.25
    y = softclip(body * 1.6 + knock, 1.3) + click
    k = int(0.006 * SR)                              # QA: the tail ends at exactly zero (no -60 dB step)
    y[n - k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    return y * vel


# ============================================================================
# PERCUSSION
# ============================================================================
def clap(vel, rng):
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    e = np.zeros(n)
    for k, d in enumerate([0.0, 0.009, 0.019, 0.026]):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.006 if k < 3 else 0.07))
    y = butter(nz, "band", [900, 5000]) * e
    y = filt(y, "peak", 1300, 1.5, 4)
    return y * vel * 0.6


def frame_drum(vel, rng, f=150):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.5 * np.exp(-t / 0.01))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.09)
    y += butter(rng.standard_normal(n), "band", [300, 2500]) * np.exp(-t / 0.02) * 0.6
    return y * vel * 0.8


def snare(vel, rng):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t * (1 + 0.15 * np.exp(-t / 0.01))) * np.exp(-t / 0.05)
    nz = butter(rng.standard_normal(n), "band", [1500, 9000]) * np.exp(-t / 0.075)
    return (tone * 0.6 + nz * 0.7) * vel


HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 1.0


def hat(vel, rng, open_=False):
    dec = 0.22 if open_ else 0.035
    n = int((dec * 5) * SR)
    t = np.arange(n) / SR
    sq = sum(np.sign(np.sin(2 * np.pi * f * 1.6 * t + rng.uniform(0, 6))) for f in HAT_F)
    nz = rng.standard_normal(n)
    y = butter(sq * 0.25 + nz * 0.6, "high", 7000, order=2)
    y = filt(y, "peak", 10000, 1.0, 3)
    y *= np.exp(-t / dec) * np.minimum(t / 0.0006, 1)
    return y * vel * 0.5


def shaker(vel, rng):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    e = (t / 0.012) ** 2 * np.exp(-t / 0.018)
    e /= e.max()
    y = butter(rng.standard_normal(n), "band", [4500, 11000]) * e
    return y * vel * 0.35


def tambourine(vel, rng):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for j in range(10):              # individual jingles, slightly scattered in time
        d = rng.uniform(0, 0.012)
        f0 = rng.uniform(5200, 9800)
        tt = np.maximum(t - d, 0)
        for r, a in ((1.0, 1.0), (1.47, 0.6), (2.13, 0.35)):
            y += a * np.sin(2 * np.pi * f0 * r * tt + rng.uniform(0, 6)) * np.exp(-tt / 0.06) * (t >= d)
    y += butter(rng.standard_normal(n), "high", 6000) * np.exp(-t / 0.03) * 2
    skin = np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.02) * 1.5
    return (y * 0.08 + skin * 0.1) * vel


def cymbal(vel, rng, length=2.2):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    fr = np.exp(rng.uniform(np.log(300), np.log(9000), 90))
    for f in fr:
        y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / rng.uniform(0.3, 1.2)) \
            * rng.uniform(0.2, 1)
    y = butter(y, "high", 400)
    nz = butter(rng.standard_normal(n), "high", 3000) * np.exp(-t / 0.5)
    y = y / np.max(np.abs(y)) + nz * 0.5
    return y * vel * 0.25


# ============================================================================
# HEARTBEAT (the thematic percussion layer) and sub accent  (from TETANUS sfx.py)
# ============================================================================
def heartbeat(vel=1.0, rng=None, dub_delay=0.29, dub=1.0):
    """Lub-dub. Low, felt more than heard; a touch of 100-200 Hz so it survives phone speakers.
    dub_delay = lub->dub gap (s); dub = relative level of the second sound."""
    n = int((dub_delay + 0.25) * SR)
    t = np.arange(n) / SR

    def thump(f, dec, a, t0):
        tt = np.maximum(t - t0, 0)
        fr = f * (1 + 0.6 * np.exp(-tt / 0.015))
        ph = 2 * np.pi * np.cumsum(fr * (t >= t0)) / SR
        return a * np.sin(ph) * np.exp(-tt / dec) * (t >= t0) * np.minimum(tt / 0.004, 1)

    y = thump(52, 0.07, 1.0, 0) + thump(110, 0.03, 0.25, 0)
    y += dub * (thump(64, 0.05, 0.7, dub_delay) + thump(135, 0.022, 0.2, dub_delay))
    y = butter(y, "low", 260)
    return softclip(y * 1.2, 1.2) * vel


def sub_boom(vel=1.0, midi_from=45, midi_to=33, length=0.9):
    """Pitched sub drop (A2 -> A1) with harmonics so it reads on small speakers."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = float(midi_hz(midi_to)) + (float(midi_hz(midi_from)) - float(midi_hz(midi_to))) * np.exp(-t / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.32) * np.minimum(t / 0.002, 1)
    y = softclip(y * 2.2, 2.0)
    y = butter(y, "low", 900)
    return y * vel
