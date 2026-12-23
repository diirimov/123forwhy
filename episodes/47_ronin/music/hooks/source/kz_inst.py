"""KONZO hook instruments (new in this episode). Mono unless stated; the mixer pans and widens.

Real recordings (CC0), pitch MEASURED and every take LEVELLED at load:
  * VSCO-2 Community Edition (Versilian Studios, CC0; ~/.cache/hms/VSCO2 or $VSCO2_DIR, fetched by
    setup_vsco2.sh in this folder):
      trumpet (staccato + sustain), old trombone (short + fall), tuba (staccato + sustain), clarinet
      (staccato + sustain), violin-section pizzicato, solo contrabass pizzicato
    Every VSCO-2 brass/woodwind label sounds an OCTAVE ABOVE the label (measured: +11.9..+12.1 st), so
    shift=+12; each take is then measured within +-1.4 st by a harmonic-sum estimate (that range catches a
    file labelled a semitone off: the clarinet susLong 'F#5' takes sound F5; one tuba take is 0.5 st flat).
    Round robins are real: repeated notes cycle through the recorded rr takes (no machine-gun repeats), and
    velocity picks the dynamic layer.
    Each take is re-trimmed at its perceptual onset (where the 2 ms RMS reaches -20 dB of its peak), so a
    staccato brass note speaks ON the grid instead of 30-60 ms late (the Kuru clap lesson, for horns).
  * VCSL (CC0): pianos via cp_inst, percussion via gw_inst / samples.
Synthesised (no library has them):
  * organ      - a tonewheel drawbar organ: sine tonewheels with foldback, percussion on the 3rd harmonic,
                 key click, tonewheel leakage, tube drive. `leslie()` is the rotating speaker (horn + drum,
                 Doppler + AM, two mics), applied to the whole organ track (it is continuous in time).
  * fbass      - A: funk synth bass, saw + square through a ZDF ladder with a snappy filter envelope, a clean
                 sine sub, octave 'pops' (brighter, shorter) and glides
  * ebass      - B: Eurodance offbeat bass: two detuned saws + a square, plucky ladder, a sine on the
                 fundamental (B plays it between Bb1 and F2)
  * supersaw   - B: seven PolyBLEP saws (JP-8000 style detune), stereo spread, ladder filter with a short
                 'bite' envelope, legato glide, slow per-voice drift. Returns STEREO.
  * pluck      - B: a bright saw/square pluck that doubles the lead's attacks
  * bell       - B: a soft FM bell, the sparkle on the piano answer
  * sub808     - C: a tuned 808 sub with a short pitch drop and gentle saturation (phone-speaker harmonics)
Everything is deterministic (fixed phases, seeded noise): the same note always renders the same.
"""
import os
import re
import glob
import functools
import numpy as np
import soundfile as sf
from scipy import signal
from dsp import SR, midi_hz, butter, filt, softclip
from synthcore import osc_saw, osc_pulse, osc_sine, ladder, env_adsr
import cp_inst as C

TAU = 2 * np.pi
_NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
V2 = os.environ.get("VSCO2_DIR") or os.path.expanduser("~/.cache/hms/VSCO2")


def _rng(seed):
    return np.random.default_rng(seed)


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        w = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        y[-f:] *= w[:, None] if y.ndim == 2 else w
    return y


# ============================================================================ the VSCO-2 / VCSL sampler
@functools.lru_cache(maxsize=None)
def _load(path):
    y, sr = sf.read(path, always_2d=True)
    y = y.mean(axis=1)
    if sr != SR:
        y = signal.resample_poly(y, 160, 147) if sr == 44100 else signal.resample_poly(y, SR, sr)
    return y.astype(np.float64)


def _onset_trim(y, thresh_db=-20.0, pre=0.0015):
    e = np.sqrt(np.convolve(y ** 2, np.ones(96) / 96, "same"))
    i = int(np.argmax(e > e.max() * 10 ** (thresh_db / 20)))
    i0 = max(i - int(pre * SR), 0)
    out = y[i0:].copy()
    f = min(int(0.001 * SR), len(out))
    out[:f] *= np.linspace(0, 1, f) ** 2
    return out


@functools.lru_cache(maxsize=None)
def vset(root, pattern, regex=r"_([A-G]#?)(-?\d)_", shift=12, vregex=r"_v(\d)", rrregex=r"[_-][rR][rR](\d)",
         measure=True, lo=0, hi=127, onset_db=-20.0):
    """Every take of a sample set: tuple of dict(m=measured midi, L=velocity layer, rr=round robin, y=wave).
    Each take is scaled to unit RMS over its first 20-160 ms after the onset, so notes and takes match in level
    (music_hooks.md section 5: per-note spread must stay within about 1 dB); dynamics come from the layer's
    timbre and the caller's velocity."""
    out = []
    for f in sorted(glob.glob(os.path.join(root, pattern))):
        b = os.path.basename(f)
        mm = re.search(regex, b)
        if not mm:
            continue
        lm = 12 * (int(mm.group(2)) + 1) + _NOTE[mm.group(1)] + shift
        if lm < lo or lm > hi:
            continue
        vm = re.search(vregex, b) if vregex else None
        rm = re.search(rrregex, b) if rrregex else None
        y = _onset_trim(_load(f), onset_db)
        # measured pitch; the search reaches 1.4 semitones so a file labelled one semitone off is caught (VSCO-2's
        # clarinet susLong 'F#5' takes sound F5). A result at the edge of the search is not trusted.
        m = C._harm_pitch(y, lm, 1.4) if (measure and lm >= 36) else float(lm)
        if abs(m - lm) > 1.3:
            m = float(lm)
        seg = y[int(0.02 * SR): int(0.16 * SR)]
        r = np.sqrt(np.mean(seg ** 2)) + 1e-9
        out.append(dict(m=float(m), L=int(vm.group(1)) if vm else 1, rr=int(rm.group(1)) if rm else 1, y=y / r,
                        f=b))
    if not out:
        raise FileNotFoundError(os.path.join(root, pattern))
    out.sort(key=lambda z: (z["m"], z["L"], z["rr"]))
    return tuple(out)


def vplay(zs, midi, dur, vel=1.0, idx=0, release=0.06, layer=None, tail=None):
    """Play the nearest recorded note (resampled by the remainder), the dynamic layer closest to `layer`
    (or chosen from vel), round robin `idx`. The note is held for `dur` (or its natural length if shorter)
    then released exponentially; `tail` caps the natural ring (s)."""
    notes = sorted({round(z["m"], 2) for z in zs}, key=lambda m: abs(m - midi))
    near = notes[0]
    cand = [z for z in zs if abs(z["m"] - near) < 0.05]
    Ls = sorted({z["L"] for z in cand})
    if layer is None:
        k = min(int(vel * len(Ls) - 1e-9), len(Ls) - 1) if len(Ls) > 1 else 0
        L = Ls[max(k, 0)]
    else:
        L = min(Ls, key=lambda l: abs(l - layer))
    takes = [z for z in cand if z["L"] == L]
    z = takes[idx % len(takes)]
    y = z["y"]
    r = 2 ** ((midi - z["m"]) / 12.0)
    total = dur + release * 5 if tail is None else min(dur + release * 5, tail)
    n = int(min(len(y) / r, total * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    nd = min(int(dur * SR), n)
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR))
    return _taper(out, 5.0) * vel


# ---- brass and woodwinds (VSCO-2)
TPT_STAC = "Brass/Trumpet/stac/Sum_SHTrumpet_stac_*.wav"
TPT_SUS = "Brass/Trumpet/sus/*.wav"
TBN_SHORT = "Brass/OldTrombone/Short/Trombone_Short_*.wav"
TBN_FALL = "Brass/OldTrombone/Fall/*.wav"
TUBA_STAC = "Brass/Tuba/stac/Tuba3_stac_*.wav"
TUBA_SUS = "Brass/Tuba/sus/*.wav"
CLAR_STAC = "Woodwinds/Clarinet/stac/*.wav"
CLAR_SUS = "Woodwinds/Clarinet/susLong/*.wav"
VLN_PIZZ = "Strings/Violin Section/Pizz/*.wav"
CB_PIZZ = "Strings/Solo Contrabass/Pizz/*.wav"


def _blend_long(stac, sus, midi, dur, vel, idx, release, xf=0.07):
    """A held horn note that still speaks on the grid: the staccato take's tongued attack crossfades into the
    sustain take's body after `xf` seconds (sustain samples swell in over 150-180 ms)."""
    a = vplay(stac, midi, min(dur, 0.25), vel, idx, release=0.05)
    b = vplay(sus, midi, dur + 0.2, vel, idx, release=release)
    # start the sustain take at its own plateau (skip its slow swell) and crossfade
    k0 = int(0.12 * SR)
    b = b[k0:] if len(b) > k0 + int(0.05 * SR) else b
    nd = int(dur * SR)
    n = max(len(a), min(len(b), nd + int(release * 5 * SR)))
    out = np.zeros(n)
    xs = int(xf * SR)
    w = np.ones(len(a))
    w[xs: xs + int(0.06 * SR)] = np.cos(np.linspace(0, np.pi / 2, len(w[xs: xs + int(0.06 * SR)]))) ** 2
    w[xs + int(0.06 * SR):] = 0.0
    out[:len(a)] += a * w
    bb = b[: max(n - xs, 0)]
    wb = np.ones(len(bb))
    q = min(int(0.06 * SR), len(wb))
    wb[:q] = np.sin(np.linspace(0, np.pi / 2, q)) ** 2
    out[xs: xs + len(bb)] += bb * wb * 0.92
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR))
    return _taper(out, 6.0)


def trumpet(midi, dur, vel=1.0, idx=0, release=0.05, long=None):
    stac = vset(V2, TPT_STAC)
    if long is None:
        long = dur > 0.3
    if not long:
        return butter(vplay(stac, midi, dur, vel, idx, release=release, tail=dur + 0.18), "high", 160)
    return butter(_blend_long(stac, vset(V2, TPT_SUS, vregex=None), midi, dur, vel, idx, release), "high", 160)


def trombone(midi, dur, vel=1.0, idx=0, release=0.05, fall=False):
    if fall:
        zs = vset(V2, TBN_FALL, measure=False)
        return butter(vplay(zs, midi, dur, vel, idx, release=0.08), "high", 70)
    return butter(vplay(vset(V2, TBN_SHORT), midi, dur, vel, idx, release=release, tail=dur + 0.15), "high", 60)


def tuba(midi, dur, vel=1.0, idx=0, release=0.05):
    stac = vset(V2, TUBA_STAC)
    if dur > 0.36:
        return butter(_blend_long(stac, vset(V2, TUBA_SUS, vregex=None), midi, dur, vel, idx, release, xf=0.08),
                      "high", 30)
    return butter(vplay(stac, midi, dur, vel, idx, release=release, tail=dur + 0.12), "high", 30)


def clarinet_s(midi, dur, vel=1.0, idx=0, release=0.05, long=None):
    stac = vset(V2, CLAR_STAC)
    if long is None:
        long = dur > 0.28
    if not long:
        return butter(vplay(stac, midi, dur, vel, idx, release=release, tail=dur + 0.12), "high", 150)
    return butter(_blend_long(stac, vset(V2, CLAR_SUS, vregex=r"_v(\d)"), midi, dur, vel, idx, release, xf=0.05),
                  "high", 150)


def pizz_vln(midi, dur=0.4, vel=1.0, idx=0):
    return butter(vplay(vset(V2, VLN_PIZZ, vregex=r"_v(\d)"), midi, max(dur, 0.25), vel, idx, release=0.12),
                  "high", 180)


# ============================================================================ organ (tonewheel) + leslie
# drawbar footages as harmonic ratios: 16', 5 1/3', 8', 4', 2 2/3', 2', 1 3/5', 1 1/3', 1'
_DRAW = (0.5, 1.5, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0)


def organ(midis, dur, vel=1.0, reg="888600000", perc=0.55, perc_tau=0.16, click=0.08, drive=1.5, seed=0,
          release=0.035, fold=5920.0, shelf=-2.5):
    """One organ chord (or note): every key's drawbar sines (foldback above C8), a percussion partial on the
    3rd harmonic that decays fast (struck feel, the house-organ 'bop'), a soft key click (contacts closing a
    few ms apart), a trace of tonewheel leakage, and tube drive. Mono; pass the track through leslie()."""
    if np.ndim(midis) == 0:
        midis = (midis,)
    r = _rng(seed)
    n = int((dur + release * 6 + 0.01) * SR)
    t = np.arange(n) / SR
    nd = int(dur * SR)
    out = np.zeros(n)
    lv = [int(c) / 8.0 for c in reg]
    for k, m in enumerate(midis):
        f0 = float(midi_hz(m))
        x = np.zeros(n)
        for ratio, a in zip(_DRAW, lv):
            if a <= 0:
                continue
            f = f0 * ratio
            while f > fold:                    # tonewheel foldback: above the top wheel (F#8) it wraps down
                f *= 0.5
            amp = 10 ** ((a * 8 - 8) * 3 / 20)  # each drawbar step is 3 dB
            x += amp * np.sin(TAU * f * t + r.uniform(0, TAU))
        if perc:
            f3 = f0 * 3.0
            while f3 > fold:
                f3 *= 0.5
            x += perc * np.sin(TAU * f3 * t + r.uniform(0, TAU)) * np.exp(-t / perc_tau)
        # leakage: a whisper of the neighbouring tonewheels (-42 dB)
        x += 0.008 * np.sin(TAU * f0 * 2 ** (7 / 12) * t) + 0.006 * np.sin(TAU * f0 * 2 ** (-5 / 12) * t)
        # each key's contacts close 0-4 ms apart: a tiny stagger per key; a 0.7 ms ramp on each key keeps the
        # contact click (the noise burst below) but removes the bare step of a sine starting mid-cycle
        ramp = int(0.0007 * SR)
        x[:ramp] *= np.linspace(0, 1, ramp)
        d = int(r.uniform(0, 0.003) * SR) + k * int(0.0012 * SR)
        x = np.concatenate([np.zeros(d), x[: n - d]])
        out += x
    env = np.minimum(t / 0.0025, 1.0)
    if nd < n:
        env[nd:] *= np.exp(-(t[nd:] - t[nd]) / release)
    out *= env
    if click:
        cn = butter(r.standard_normal(int(0.006 * SR)), "band", [900, 4200])
        cn *= np.exp(-np.arange(len(cn)) / (0.0012 * SR))
        out[: len(cn)] += click * cn / (np.max(np.abs(cn)) + 1e-9) * np.max(np.abs(out[: int(0.02 * SR)]) + 1e-9)
    out = softclip(out / (len(midis) ** 0.5 * 2.2) * drive, 1.0) / drive * 2.2
    out = filt(out, "highshelf", 6500, 0.7, shelf)
    return _taper(out) * vel


def leslie(x, horn_hz=6.4, drum_hz=5.7, split=800.0, horn_depth_ms=0.42, drum_depth_ms=0.25, am=0.24, seed=0):
    """Rotating speaker on a mono track -> stereo. The treble horn and the bass drum rotate at slightly different
    speeds; each mic hears the Doppler (a modulated delay) and the amplitude swing, the two mics 90 degrees
    apart. Deterministic (fixed phases)."""
    lo = butter(x, "low", split, order=2)
    hi = x - lo
    n = len(x)
    t = np.arange(n) / SR
    idx = np.arange(n, dtype=np.float64)
    out = np.zeros((n, 2))
    for band, hz, dep, a_m, ph0 in ((hi, horn_hz, horn_depth_ms, am, 0.3 + seed), (lo, drum_hz, drum_depth_ms,
                                                                                       am * 0.5, 1.1 + seed)):
        for ch, off in ((0, 0.0), (1, np.pi / 2)):
            ph = TAU * hz * t + ph0 + off
            dly = (1.2 + dep * np.sin(ph)) * 0.001 * SR
            y = np.interp(idx - dly, idx, band, left=0.0)
            out[:, ch] += y * (1.0 + a_m * np.cos(ph))
    return out / (1.0 + am)


# ============================================================================ basses
def fbass(midi, dur, vel=1.0, pop=False, glide_from=None, glide_t=0.045, seed=0, bright=1.0, dead=False, sub_from=40):
    """A: the funk synth bass. Saw + square (pw 0.38) through the ladder; the cutoff snaps open and closes in
    ~90 ms (the 'wow'), a clean sine sub an octave below the oscillators for pitches above E2. `pop`: an octave
    'pop' (shorter, brighter, more resonance). `dead`: a muted ghost note (pitchless thump). `sub_from`: the
    lowest MIDI note whose sine goes an octave down (KONZO V2 C passes 52, so every root up to D#3 keeps its
    sine on the fundamental and no chord drops a 41-46 Hz sub)."""
    n = int((dur + 0.06) * SR)
    t = np.arange(n) / SR
    nd = min(int(dur * SR), n)
    m = np.full(n, float(midi))
    if glide_from is not None:
        m += (glide_from - midi) * np.exp(-t / (glide_t / 3.0))
    f = midi_hz(m)
    r = _rng(seed)
    if dead:
        y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.018)
        y += 0.5 * butter(r.standard_normal(n), "band", [180, 900]) * np.exp(-t / 0.01)
        return _taper(softclip(y * 1.2, 1.0)) * vel * 0.55
    saw = osc_saw(f, 0.11)
    sq = osc_pulse(f, np.full(n, 0.38), 0.37)
    x = 0.62 * saw + 0.48 * sq
    base = midi_hz(midi) * (2.6 if not pop else 4.0) * bright
    peak = (2200.0 if not pop else 3600.0) * bright * (0.6 + 0.4 * vel)
    fc = base + peak * np.exp(-t / (0.085 if not pop else 0.05))
    y = ladder(x * 0.6, fc, 0.18 if not pop else 0.34, 1.5)
    sub_m = midi - 12 if midi >= sub_from else midi
    sub = osc_sine(midi_hz(np.maximum(m - (midi - sub_m), 12)), 0.25)
    y = y + (0.75 if not pop else 0.35) * sub
    env = env_adsr(n, nd, a=0.002, d=0.16, s=0.72 if not pop else 0.45, r=0.025)
    y = softclip(y * env * 1.25, 1.0)
    return _taper(y) * vel


def ebass(midi, dur, vel=1.0, seed=0, cut=1.0, glide_from=None, bend=None):
    """B: the offbeat Eurodance bass ('pah'): two saws 7 cents apart + a square on the note, the ladder
    opening on each note and closing in ~120 ms (pluck), a pure sine on the fundamental for weight (B plays it
    between Bb1 and F2, so the sine is the sub). bend=(target_midi, start_s, time_s): a smooth slide at the
    end of the note (the slide into B's drop)."""
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    nd = min(int(dur * SR), n)
    m = np.full(n, float(midi))
    if glide_from is not None:
        m += (glide_from - midi) * np.exp(-t / 0.012)
    if bend is not None:
        tgt, t0, tb = bend
        u = np.clip((t - t0) / tb, 0.0, 1.0)
        m += (tgt - midi) * u * u * (3.0 - 2.0 * u)
    f = midi_hz(m)
    x = 0.5 * osc_saw(f * 2 ** (3.5 / 1200), 0.13) + 0.5 * osc_saw(f * 2 ** (-3.5 / 1200), 0.61)
    x += 0.4 * osc_pulse(f, np.full(n, 0.5), 0.29)
    fc = midi_hz(midi) * 2.2 + 2600.0 * cut * (0.55 + 0.45 * vel) * np.exp(-t / 0.11)
    y = ladder(x * 0.55, fc, 0.22, 1.6)
    y += 0.8 * osc_sine(f, 0.25)                 # sine on the fundamental (58-87 Hz in B's register)
    env = env_adsr(n, nd, a=0.0015, d=0.2, s=0.8, r=0.02)
    return _taper(softclip(y * env * 1.2, 1.0)) * vel


def sub808(midi, dur, vel=1.0, drop=7.0, drop_t=0.035, drive=1.6, glide_from=None):
    """C: tuned 808 sub: a sine that starts `drop` semitones high and falls onto the note in ~35 ms, held for dur
    then released; saturated a little so its 2nd/3rd harmonics read on phones."""
    n = int((dur + 0.09) * SR)
    t = np.arange(n) / SR
    nd = min(int(dur * SR), n)
    m = midi + drop * np.exp(-t / drop_t)
    if glide_from is not None:
        m = m + (glide_from - midi) * np.exp(-t / 0.05)
    y = np.sin(TAU * np.cumsum(midi_hz(m)) / SR)
    env = np.minimum(t / 0.0015, 1.0)
    env = np.where(np.arange(n) < nd, env, env * np.exp(-(t - nd / SR) / 0.03))
    y = softclip(y * env * drive, 1.0) / np.tanh(drive)
    return _taper(y) * vel


# ============================================================================ leads (B)
_SS_DET = (-0.110, -0.063, -0.020, 0.0, 0.019, 0.061, 0.107)      # JP-8000-like spread (fraction of 1 st)
_SS_PAN = (-0.9, 0.6, -0.35, 0.0, 0.35, -0.6, 0.9)


def supersaw(midi, dur, vel=1.0, glide_from=None, glide_t=0.035, detune=1.0, bright=1.0, seed=0, vib=0.0,
             release=0.09, attack=0.004, width=1.0):
    """Seven saws (detune in semitones x `detune`), each with its own fixed phase and a slow drift, spread across
    the stereo field; centre voice + a sub-octave triangle for body. A ladder low-pass opens with the note
    (bite) and settles; brightness follows velocity. Returns STEREO (n, 2)."""
    n = int((dur + release * 5) * SR)
    t = np.arange(n) / SR
    nd = min(int(dur * SR), n)
    m = np.full(n, float(midi))
    if glide_from is not None:
        m += (glide_from - midi) * np.exp(-t / (glide_t / 3.0))
    if vib:
        m += vib * np.clip((t - 0.22) / 0.2, 0, 1) * np.sin(TAU * 5.4 * t)
    r = _rng(seed)
    L = np.zeros(n)
    R = np.zeros(n)
    for k, (d, p) in enumerate(zip(_SS_DET, _SS_PAN)):
        drift = 0.012 * np.sin(TAU * (0.21 + 0.07 * k) * t + k)
        f = midi_hz(m + d * detune + drift)
        v = osc_saw(f, (0.137 * k * 7.3) % 1.0) * (1.0 if k == 3 else 0.78)
        g_l = np.cos((p * width + 1) * np.pi / 4)
        g_r = np.sin((p * width + 1) * np.pi / 4)
        L += v * g_l
        R += v * g_r
    body = 0.35 * (4 * np.abs(((np.cumsum(midi_hz(m - 12)) / SR) % 1.0) - 0.5) - 1)
    L += body
    R += body
    fc = np.minimum(midi_hz(midi) * 5 + (2600 + 4200 * vel) * bright * (0.62 + 0.38 * np.exp(-t / 0.12)), 15000)
    env = env_adsr(n, nd, a=attack, d=0.25, s=0.86, r=release)
    yl = ladder(L * 0.32, fc, 0.08, 1.15) * env
    yr = ladder(R * 0.32, fc, 0.08, 1.15) * env
    y = np.stack([yl, yr], axis=1)
    y = filt(y, "highshelf", 7500, 0.7, -4.0)
    return _taper(y, 6.0) * vel


def pluck(midi, dur, vel=1.0, seed=0, bright=1.0, decay=0.16):
    """A bright pluck: saw + square an octave up at -12 dB, ladder snapping open and closing in `decay`."""
    n = int((min(dur, 0.6) + 0.25) * SR)
    t = np.arange(n) / SR
    f = np.full(n, float(midi_hz(midi)))
    x = 0.7 * osc_saw(f, 0.31) + 0.25 * osc_pulse(f * 2, np.full(n, 0.5), 0.07)
    fc = f * 1.5 + 6500 * bright * vel * np.exp(-t / decay)
    y = ladder(x * 0.5, fc, 0.2, 1.3) * np.exp(-t / (decay * 2.6)) * np.minimum(t / 0.001, 1)
    return _taper(y) * vel


def bell(midi, dur=0.5, vel=1.0, seed=0):
    """A soft FM bell (2:1 + 3.5:1 inharmonic shimmer, very short), for sparkle on the answering line."""
    n = int((0.9) * SR)
    t = np.arange(n) / SR
    f = float(midi_hz(midi))
    mod = 1.6 * np.exp(-t / 0.08) * np.sin(TAU * f * 2.0 * t)
    y = np.sin(TAU * f * t + mod) * np.exp(-t / 0.35) + 0.18 * np.sin(TAU * f * 3.5 * t) * np.exp(-t / 0.05)
    y *= np.minimum(t / 0.0008, 1)
    return _taper(y) * vel
