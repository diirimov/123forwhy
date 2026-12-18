"""Instruments for the three COVID-19 hooks. All mono unless stated; the mixer pans and widens.

Every voice is deterministic (fixed oscillator phases, seeded noise), so a note always renders the same.
"""
import numpy as np
from dsp import SR, midi_hz, butter, filt, onepole_lp, softclip
from synthcore import (osc_saw, osc_pulse, osc_sine, osc_tri, ladder, env_adsr, env_perc, pitch_curve)
import samples as S

TAU = 2 * np.pi


def _n(d, tail):
    return int((d + tail) * SR)


def _rng(seed):
    return np.random.default_rng(seed)


# ============================================================================ DRUMS
def kick(vel=1.0, tune=51.9, start=210.0, p_tau=0.022, hold=0.028, decay=0.085, click=0.22, knock=0.18,
         knock_hz=1600.0, drive=1.8, length=0.48, seed=1):
    """Electronic kick: pitch-swept sine body (tuned tail), held then exponentially released, saturated for
    phone-speaker harmonics, plus a short filtered-noise click and a 'knock' transient."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tune + (start - tune) * np.exp(-t / p_tau) + 60 * np.exp(-t / 0.003)
    body = np.sin(TAU * np.cumsum(f) / SR)
    amp = np.where(t < hold, 1.0, np.exp(-(t - hold) / decay)) * np.minimum(t / 0.0008, 1)
    amp *= np.where(t > length - 0.06, np.cos(np.clip((t - (length - 0.06)) / 0.06, 0, 1) * np.pi / 2) ** 2, 1)
    y = softclip(body * amp * drive, 1.0)
    r = _rng(seed)
    nz = butter(r.standard_normal(n), "band", [2500, 9000]) * np.exp(-t / 0.0022)
    kn = np.sin(TAU * knock_hz * t) * np.exp(-t / 0.006)
    y = y + click * nz / (np.max(np.abs(nz)) + 1e-9) + knock * kn
    y = butter(y, "high", 32, order=2)
    y *= np.where(t > length - 0.02, np.cos(np.clip((t - (length - 0.02)) / 0.02, 0, 1) * np.pi / 2), 1)
    return y / np.max(np.abs(y)) * vel


def clap(vel=1.0, idx=0, synth=0.7, real=0.55, tail=0.11, tone=1250.0, seed=3):
    """909-style multi-burst clap layered with a real VCSL solo clap (2-3 ms to peak)."""
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    r = _rng(seed + idx)
    nz = r.standard_normal(n)
    e = np.zeros(n)
    for k, d in enumerate((0.0, 0.0095, 0.0185, 0.0265)):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.0045 if k < 3 else tail))
    y = butter(nz, "band", [700, 7000]) * e
    y = filt(y, "peak", tone, 1.2, 5)
    y = filt(y, "highshelf", 9000, 0.7, -4)
    y = y / (np.max(np.abs(y)) + 1e-9) * synth
    rc = S.hit("clap_solo", idx, 1.0)
    rc = butter(rc, "high", 500)
    m = min(len(rc), n)
    y[:m] += rc[:m] / (np.max(np.abs(rc)) + 1e-9) * real
    return y * vel


def snare_layer(vel=1.0, idx=0, length=0.35, hp=180):
    y = S.hit("snare", idx, 1.0, length=length, decay=0.12)
    return butter(y, "high", hp) * vel


def hat(vel=1.0, idx=0, length=0.075, hp=7000, lp=12500):
    y = S.hit("hat_c", idx, 1.0, length=length + 0.03, decay=length / 2.2)
    y = butter(butter(y, "high", hp, order=2), "low", lp, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def ohat(vel=1.0, idx=0, length=0.32, hp=5500, lp=12000):
    y = S.hit("hat_o", idx, 1.0, length=length + 0.05, decay=length / 2.5)
    y = butter(butter(y, "high", hp, order=2), "low", lp, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def shaker(vel=1.0, idx=0, hp=3500):
    y = S.hit("shaker", idx, 1.0)
    y = butter(butter(y, "high", hp, order=2), "low", 11500, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def tamb(vel=1.0, idx=0, length=0.25):
    y = S.hit("tamb", idx, 1.0, length=length, decay=length / 2)
    y = butter(butter(y, "high", 2500, order=2), "low", 11500, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def rim(vel=1.0, idx=0, length=0.12):
    y = S.hit("rim", idx, 1.0, length=length, decay=0.03)
    y = butter(y, "high", 400)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def clave(vel=1.0, idx=0, pitch=0.0):
    y = S.hit("claves", idx, 1.0, length=0.15, decay=0.04, pitch=pitch)
    return butter(y, "high", 600) / (np.max(np.abs(y)) + 1e-9) * vel


def tom(vel=1.0, f=110.0, dec=0.16, seed=5):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.6 * np.exp(-t / 0.012))
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / dec) * np.minimum(t / 0.001, 1)
    y += butter(_rng(seed).standard_normal(n), "band", [400, 3000]) * np.exp(-t / 0.012) * 0.3
    return softclip(y * 1.3, 1.0) * vel


def crash(vel=1.0, idx=0, length=2.2, hp=900):
    y = S.hit("crash", idx, 1.0, length=length, decay=length / 2.2)
    y = butter(butter(y, "high", hp, order=2), "low", 12500, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def reverse_cymbal(dur=0.7, vel=1.0):
    """A real cymbal swell, reversed and cut to dur seconds: a short 'suck-in' into a downbeat (no long riser)."""
    y = S.hit("crash", 1, 1.0, length=dur + 0.2, decay=None)
    y = y[: int(dur * SR)][::-1].copy()
    t = np.arange(len(y)) / SR
    y *= (t / dur) ** 1.5
    y = butter(butter(y, "high", 1200, order=2), "low", 11000, order=2)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def sub_boom(vel=1.0, f0=95.0, f1=38.0, sweep=0.22, decay=0.45, length=1.3):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (sweep / 3))
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(t / 0.002, 1)
    return softclip(y * 1.4, 1.0) * vel


def noise_sweep(dur=0.6, vel=1.0, f0=600.0, f1=7000.0, seed=11):
    """Short filtered-noise 'whoosh' into a hit (band-pass sweeping up, swelling in)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = _rng(seed).standard_normal(n)
    fc = f0 * (f1 / f0) ** (t / dur)
    from dsp import svf_tv
    y = svf_tv(x, fc, 1.4, 1)
    y *= (t / dur) ** 2.2
    return y / (np.max(np.abs(y)) + 1e-9) * vel


# ============================================================================ BASS
def bass_roll(midi, dur, vel=1.0, glide=None, cut=1.0, seed=0, sub_split=50):
    """V1 'lockdown' bass: saw + narrow pulse through a ladder whose envelope snaps open on every note, plus a
    clean sub. Short, round, rubbery: built to roll between the kicks."""
    n = _n(dur, 0.03)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.035, drop=0.35, drop_t=0.012)
    saw = osc_saw(f, 0.13)
    pw = np.full(n, 0.33)
    pul = osc_pulse(f, pw, 0.61)
    t = np.arange(n) / SR
    fc = (170 + 1500 * cut * vel * np.exp(-t / 0.055)) + 90
    tone = ladder(0.55 * saw + 0.45 * pul, fc, 0.28, 1.6)
    sub = osc_sine(f * (0.5 if midi >= sub_split else 1.0), 0.25)
    amp = env_adsr(n, nd, a=0.0025, d=0.09, s=0.72, r=0.018)
    y = (tone * 1.25 + sub * 0.85) * amp
    return y * vel


def bass_disco(midi, dur, vel=1.0, glide=None, cut=1.0, seed=0, sub_split=99):
    """V2 'nostalgia' octave bass: warm Moog-like saw with a resonant bump, sub underneath, slight glide."""
    n = _n(dur, 0.04)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.05)
    saw = osc_saw(f, 0.42) + 0.5 * osc_saw(f * 1.003, 0.77)
    t = np.arange(n) / SR
    fc = 230 + 1200 * cut * vel * np.exp(-t / 0.085)
    tone = ladder(saw * 0.6, fc, 0.42, 1.3)
    sub = osc_sine(f, 0.0) * 0.8
    if midi >= sub_split:      # high octave notes: keep the body at pitch, add a lighter sub an octave down
        sub = sub * 0.62 + osc_sine(f * 0.5, 0.0) * 0.42
    amp = env_adsr(n, nd, a=0.003, d=0.16, s=0.6, r=0.03)
    return (tone * 1.35 + sub) * amp * vel


def bass_bounce(midi, dur, vel=1.0, glide=None, cut=1.0, drop=5.0, seed=0, sub_split=99):
    """V3 'pandemic bounce' bass: a rubbery slap-house bass. Each note starts a few semitones sharp and drops
    onto pitch in ~25 ms (the 'boing'), with a squelchy resonant filter pluck and a solid sub."""
    n = _n(dur, 0.03)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.03, drop=drop, drop_t=0.022)
    pw = np.full(n, 0.5)
    sq = osc_pulse(f, pw, 0.31)
    saw = osc_saw(f * 1.002, 0.58)
    t = np.arange(n) / SR
    fc = 260 + 2300 * cut * vel * np.exp(-t / 0.05)
    tone = ladder(0.5 * sq + 0.5 * saw, fc, 0.52, 2.0)
    sub = osc_sine(f * (0.5 if midi >= sub_split else 1.0), 0.0)
    amp = env_adsr(n, nd, a=0.0018, d=0.12, s=0.55, r=0.02)
    return (tone * 1.3 + sub * 0.9) * amp * vel


# ============================================================================ LEADS
def lead_sinister(midi, dur, vel=1.0, glide=None, vib=0.0, bright=1.0, seed=0):
    """V1 lead: a dark, slightly hollow pulse/saw voice with a breathing filter, delayed vibrato on long
    notes and a short portamento between legato notes. Mysterious rather than harsh (LP keeps it under 4 kHz)."""
    n = _n(dur, 0.12)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.045, vib=vib, vib_delay=0.16, vib_rate=5.4)
    t = np.arange(n) / SR
    pw = 0.30 + 0.08 * np.sin(TAU * 0.7 * t)
    pul = osc_pulse(f, pw, 0.2)
    saw = osc_saw(f * 2 ** (6 / 1200), 0.66)
    fc = 750 + 2300 * bright * vel * np.exp(-t / 0.11) + 500 * bright
    y = ladder(0.6 * pul + 0.4 * saw, fc, 0.33, 1.4)
    amp = env_adsr(n, nd, a=0.004, d=0.18, s=0.68, r=0.09)
    return y * amp * vel


def glass(midi, dur, vel=1.0, seed=0):
    """FM 'glass' layer (harmonic 2:1 ratio, decaying index): a cold shimmer an octave over the V1 lead."""
    n = _n(dur, 0.4)
    nd = int(dur * SR)
    f = midi_hz(midi)
    t = np.arange(n) / SR
    idx = 0.25 + 2.2 * np.exp(-t / 0.09)
    mod = np.sin(TAU * 2.0 * f * t) * idx
    y = np.sin(TAU * f * t + mod)
    amp = env_adsr(n, nd, a=0.002, d=0.35, s=0.25, r=0.25)
    return y * amp * vel


def lead_warm(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0):
    """V2 lead: a warm vintage poly-synth voice (three detuned saws + sub square), plucky filter envelope with
    a sustained body; the chorus and tape warmth are added on the bus."""
    n = _n(dur, 0.2)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.06, vib=vib, vib_delay=0.22, vib_rate=5.0)
    t = np.arange(n) / SR
    s = osc_saw(f, 0.1) + osc_saw(f * 2 ** (8 / 1200), 0.45) + osc_saw(f * 2 ** (-9 / 1200), 0.8)
    sq = osc_pulse(f * 0.5, np.full(n, 0.5), 0.3)
    fc = 650 + 3600 * vel * np.exp(-t / 0.2) + 700
    y = ladder(0.33 * s + 0.3 * sq, fc, 0.18, 1.2)
    amp = env_adsr(n, nd, a=0.004, d=0.32, s=0.55, r=0.16)
    return y * amp * vel


def ep(midi, dur, vel=1.0, layer=2):
    """Real TX81Z 'FM Piano' (VCSL) - the vintage digital keyboard colour."""
    return S.tx(midi, vel, length=dur, patch="FM Piano", layer=layer, release=0.12)


def stab(midis, dur, vel=1.0, bright=1.0, seed=0):
    """V3 dark house stab: organ-like additive partials + detuned saws through a snapping filter. Chord in,
    mono out (chorus on the bus)."""
    n = _n(dur, 0.12)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, m in enumerate(midis):
        f = np.full(n, midi_hz(m))
        org = sum(a * np.sin(TAU * h * f[0] * t + 0.3 * h) for h, a in ((1, 1.0), (2, 0.55), (3, 0.32),
                                                                          (4, 0.22), (6, 0.08)))
        sw = osc_saw(f * 2 ** (7 / 1200), 0.2 + 0.17 * k) + osc_saw(f * 2 ** (-7 / 1200), 0.5 + 0.11 * k)
        y += 0.5 * org + 0.45 * sw
    fc = 500 + 3800 * bright * vel * np.exp(-t / 0.07)
    y = ladder(y / len(midis), fc, 0.22, 1.5)
    amp = env_adsr(n, nd, a=0.002, d=0.12, s=0.35, r=0.06)
    return y * amp * vel


def pad(midis, dur, vel=1.0, cutoff=1300.0, attack=0.18, release=0.5, seed=0):
    """Soft detuned-saw pad (5 voices per note, fixed phases)."""
    n = _n(dur, release + 0.1)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    det = (-14, -6, 0, 7, 13)
    for k, m in enumerate(midis):
        for j, c in enumerate(det):
            y += osc_saw(np.full(n, midi_hz(m) * 2 ** (c / 1200)), (0.13 * j + 0.29 * k) % 1.0)
    y /= len(midis) * len(det) ** 0.5
    fc = np.full(n, cutoff) * (1 + 0.12 * np.sin(TAU * 0.25 * t))
    y = ladder(y, fc, 0.1, 1.0)
    amp = env_adsr(n, nd, a=attack, d=0.5, s=0.85, r=release)
    return y * amp * vel


def pluck_arp(midi, dur, vel=1.0, seed=0):
    """Short bright pluck for arpeggios (pulse + saw, fast filter)."""
    n = _n(dur, 0.12)
    nd = int(dur * SR)
    f = np.full(n, midi_hz(midi))
    t = np.arange(n) / SR
    y = osc_pulse(f, np.full(n, 0.25), 0.1) * 0.6 + osc_saw(f * 1.004, 0.5) * 0.4
    y = ladder(y, 500 + 5000 * np.exp(-t / 0.045), 0.15, 1.1)
    return y * env_adsr(n, nd, a=0.001, d=0.08, s=0.15, r=0.06) * vel


# ============================================================================ SIGNATURE SOUNDS
def monitor(midi, dur=0.075, vel=1.0):
    """A soft medical-monitor tone, made musical: a pitched sine blip with a gentle 2nd harmonic, 1.5 ms attack,
    rounded tail, low-passed so it never pierces."""
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    y = np.sin(TAU * f * t) + 0.12 * np.sin(TAU * 2 * f * t + 0.4) + 0.03 * np.sin(TAU * 3 * f * t)
    nd = int(dur * SR)
    amp = np.minimum(t / 0.0015, 1.0) * np.where(np.arange(n) < nd, 1.0 - 0.25 * t / dur,
                                                 0.75 * np.exp(-(t - dur) / 0.012))
    y = onepole_lp(y * amp, 4500)
    return y * vel


def notification(midi, vel=1.0, length=1.0):
    """Stylised phone-notification bell: a real VCSL glockenspiel note doubled by a soft FM sine bell
    (harmonic ratio, quickly settling) so it reads 'device' and stays in tune with the track."""
    g = S.tuned("glock", midi, 1.0, length=length)
    n = len(g)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    fm = np.sin(TAU * f * t + (0.9 * np.exp(-t / 0.05)) * np.sin(TAU * 2 * f * t)) * np.exp(-t / 0.22)
    fm *= np.minimum(t / 0.001, 1)
    y = 0.65 * g / (np.max(np.abs(g)) + 1e-9) + 0.45 * fm
    y = butter(y, "high", 350)
    return y * vel


def pulse_blip(midi, vel=1.0, dec=0.045):
    """V3 'soft electronic pulse': a muted triangle blip with a tiny pitch dip."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi) * (1 + 0.04 * np.exp(-t / 0.008))
    y = osc_tri(f) * np.exp(-t / dec) * np.minimum(t / 0.001, 1)
    return onepole_lp(y, 3000) * vel


def lead_bounce(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0):
    """V3 lead: a playful, slightly dark 'bounce' pluck - hollow square + saw, each note dropping 2 semitones
    onto pitch in 15 ms (the slap-house 'boing' in the lead register), snappy filter, short body."""
    n = _n(dur, 0.1)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.03, drop=2.0, drop_t=0.015, vib=vib, vib_delay=0.15)
    t = np.arange(n) / SR
    sq = osc_pulse(f, np.full(n, 0.42), 0.17)
    sw = osc_saw(f * 2 ** (5 / 1200), 0.52)
    fc = 900 + 4200 * vel * np.exp(-t / 0.07) + 600
    y = ladder(0.55 * sq + 0.45 * sw, fc, 0.3, 1.5)
    amp = env_adsr(n, nd, a=0.0015, d=0.11, s=0.45, r=0.06)
    return y * amp * vel
