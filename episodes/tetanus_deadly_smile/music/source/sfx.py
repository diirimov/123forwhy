"""Signature sound design for TETANUS: tuned blacksmith anvil, clean metal ping,
clenched-teeth inhalation, teeth chatter, heartbeat, sub accent."""
import numpy as np
from dsp import SR, midi_hz, butter, filt, smooth_noise, svf_tv, softclip

# Anvil partial ratios (measured-style inharmonic set of a steel block),
# tuned so the dominant ring sits on E6 / B5 -> it is pitched INTO the key.
ANVIL_RATIOS = np.array([1.0, 1.503, 2.006, 2.72, 3.41, 4.18, 5.03, 6.37])
ANVIL_AMPS = np.array([1.0, 0.55, 0.42, 0.33, 0.22, 0.18, 0.12, 0.08])
ANVIL_T60 = np.array([1.5, 1.1, 0.9, 0.6, 0.45, 0.35, 0.28, 0.2])


def anvil(vel=1.0, rng=None, heavy=True, root_midi=88):
    """Blacksmith hammer on anvil. heavy=True: full strike (CLANG),
    heavy=False: light rebound 'tink' on the anvil horn."""
    rng = rng or np.random.default_rng()
    f0 = float(midi_hz(root_midi)) * 2 ** (rng.uniform(-6, 6) / 1200)
    length = 1.9 if heavy else 0.7
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    sc = 1.0 if heavy else 0.35
    for r, a, T in zip(ANVIL_RATIOS, ANVIL_AMPS, ANVIL_T60):
        f = f0 * r * (1 + rng.uniform(-0.004, 0.004))
        if f > 18000:
            continue
        br = (1.0 if heavy else 1.3) * (0.6 + 0.4 * vel)
        aa = a * (br ** (r - 1) if r > 1 else 1)
        # slight beating pair per mode (real anvils are not perfectly symmetric)
        y += aa * (np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) +
                   0.35 * np.sin(2 * np.pi * f * 1.0018 * t)) * np.exp(-6.9 * t / (T * sc))
    # sub-octave body of the anvil block (heavy strikes only)
    if heavy:
        y += 0.5 * np.sin(2 * np.pi * f0 / 2 * t) * np.exp(-6.9 * t / 0.5)
    # impact: hammer face contact (short broadband) + hammer mass thud
    imp = butter(rng.standard_normal(n), "band", [1500, 12000]) * np.exp(-t / 0.0015)
    thud = np.sin(2 * np.pi * (140 if heavy else 260) * t) * np.exp(-t / (0.02 if heavy else 0.008))
    y = y / np.max(np.abs(y)) * 0.8 + imp * (0.9 if heavy else 0.5) + thud * (0.5 if heavy else 0.2)
    y *= np.minimum(t / 0.0004, 1)
    return y * vel


def metal_ping(vel=1.0, rng=None, midi=83):
    """Short clean metallic impact (small tuned steel plate)."""
    rng = rng or np.random.default_rng()
    f0 = float(midi_hz(midi))
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for r, a, T in ((1.0, 1.0, 0.35), (2.76, 0.5, 0.18), (5.40, 0.3, 0.09), (8.93, 0.15, 0.05)):
        y += a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-6.9 * t / T)
    y += butter(rng.standard_normal(n), "high", 4000) * np.exp(-t / 0.001) * 0.6
    return y * vel * 0.6


def inhale(dur=0.26, vel=1.0, rng=None, teeth=0.65):
    """Sharp inhalation through clenched teeth (trismus). Noise source shaped by
    a sibilant 'tss' band (air through teeth) + throat/oral breath formants,
    with turbulent amplitude flutter and a glottal stop at the end."""
    rng = rng or np.random.default_rng()
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = t / dur
    # envelope: fast build, accelerating airflow, abrupt glottal closure
    env = (x ** 1.6) * (1 - np.exp(-(1 - x) / 0.035))
    env *= 1 + 0.18 * smooth_noise(n, 35, rng) + 0.08 * smooth_noise(n, 90, rng)
    env = np.clip(env, 0, None)
    src = rng.standard_normal(n)
    # sibilant through-teeth component: centre rises as airflow speeds up
    fc_s = 4600 + 1500 * x + 250 * smooth_noise(n, 6, rng)
    sib = svf_tv(src, fc_s, 2.2, 1) * 0.9
    sib += butter(src, "band", [6500, 10500]) * 0.25
    # oral / throat breath component: broad formants of an open-ish vocal tract
    br = np.zeros(n)
    for f, q, g in ((650, 3.0, 0.6), (1250, 3.5, 0.5), (2500, 4.0, 0.45), (3400, 5, 0.25)):
        br += filt(src, "bp", f * rng.uniform(0.95, 1.05), q) * g
    br = butter(br, "high", 250)
    y = (teeth * sib + (1 - teeth) * br * 1.6) * env
    y = filt(y, "highshelf", 9000, 0.7, -4)
    y /= np.max(np.abs(y)) + 1e-9
    # tiny pre-roll silence so the inhale ends exactly at the beat
    return y * vel * 0.5


def teeth_chatter(n_clicks=6, interval=None, vel=1.0, rng=None):
    """Rapid teeth chatter: dry enamel-on-enamel ticks at ~18 Hz (a 32nd note
    at 136 BPM), each with slightly different contact and resonance."""
    from dsp import SIX
    rng = rng or np.random.default_rng()
    interval = interval or SIX / 2
    n = int((n_clicks * interval + 0.06) * SR)
    y = np.zeros(n)
    for k in range(n_clicks):
        t0 = k * interval + rng.normal(0, 0.0035)
        i0 = max(int(t0 * SR), 0)
        m = int(0.02 * SR)
        tt = np.arange(m) / SR
        imp = np.zeros(m)
        imp[0] = 1.0
        imp[1] = -0.6
        click = np.zeros(m)
        for f, q, g in ((2300, 9, 0.7), (3900, 11, 1.0), (6200, 12, 0.6), (900, 4, 0.25)):
            click += filt(imp, "bp", f * rng.uniform(0.9, 1.12), q) * g
        click += rng.standard_normal(m) * np.exp(-tt / 0.0007) * 0.15
        click *= np.exp(-tt / 0.004)
        amp = vel * rng.uniform(0.55, 1.0) * (1 - 0.06 * k)
        y[i0:i0 + m] += click[: len(y[i0:i0 + m])] * amp
    y /= np.max(np.abs(y)) + 1e-9
    return y * 0.5


def heartbeat(vel=1.0, rng=None, dub_delay=0.29):
    """Lub-dub. Low, felt more than heard; a touch of 100-200 Hz so it
    survives phone speakers."""
    rng = rng or np.random.default_rng()
    n = int((dub_delay + 0.25) * SR)
    t = np.arange(n) / SR

    def thump(f, dec, a, t0):
        tt = np.maximum(t - t0, 0)
        fr = f * (1 + 0.6 * np.exp(-tt / 0.015))
        ph = 2 * np.pi * np.cumsum(fr * (t >= t0)) / SR
        return a * np.sin(ph) * np.exp(-tt / dec) * (t >= t0) * np.minimum(tt / 0.004, 1)

    y = thump(52, 0.07, 1.0, 0) + thump(110, 0.03, 0.25, 0)
    y += thump(64, 0.05, 0.7, dub_delay) + thump(135, 0.022, 0.2, dub_delay)
    y = butter(y, "low", 260)
    return softclip(y * 1.2, 1.2) * vel


def sub_boom(vel=1.0, midi_from=40, midi_to=28, length=0.9):
    """Bass accent of the signature hit: pitched drop E2 -> E1 with harmonics."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = float(midi_hz(midi_to)) + (float(midi_hz(midi_from)) - float(midi_hz(midi_to))) * np.exp(-t / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.32) * np.minimum(t / 0.002, 1)
    y = softclip(y * 2.2, 2.0)      # harmonics for small speakers
    y = butter(y, "low", 900)
    return y * vel
