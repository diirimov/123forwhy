"""
YELLOW FEVER -- instruments added on top of the shared engine (instruments.py / sweat_inst.py).

  marimba()      sampled marimba (VCSL, outrigger mallets, 3 dynamics), retuned
  balafon()      sampled West-African/Caribbean frame xylophone (buzzing gourd resonators)
  harp()         sampled folk harp (plucked strings: the intro hook and arpeggios)
  ocarina()      sampled clay ocarina (the 'mysterious flute' colour)
  mosquito()     THE SIGNATURE: a soft wing-flutter tone, pitched to the harmony.  Additive reed-like
                 tone (no edge, low-passed), tempo-locked wing flutter (32nd triplets), a tiny doppler
                 glide and a fly-by pan.  Never loud, never above ~3.5 kHz of real energy.
  slide_bass()   monophonic 'rubber' dance bass: continuous oscillator with portamento between notes,
                 per-note pluck filter, saturation and a pure sub underneath.
  violin()       clean bowed fiddle: the waveguide from instruments.py with no rosin noise, a softer
                 force, and a de-grit stage (no scraping overtones).
  cannon()       a distant cannon (Philadelphia 1793 fired cannons in the streets to 'purify the air'):
                 a deep, round, filtered boom with a long hall-like tail.
"""
import glob, os
import numpy as np
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, pink, adsr, resample_play, rng, onepole_lp
import samples as S
import instruments as I

_P = {}


def _pitched(name):
    if name in _P:
        return _P[name]
    Q = "Idiophones/Struck Idiophones/"
    if name == "marimba":
        o = S.Pitched("marimba", {"soft": Q + "Marimba/*_soft_*.wav", "med": Q + "Marimba/*_med_*.wav",
                                  "loud": Q + "Marimba/*_loud_*.wav"}, 60, 2200, octave_fix=12)
    elif name == "balafon":
        o = S.Pitched("balafon", {"soft": Q + "Balafon/Soft Mallet/*_vl2_*.wav",
                                  "hard": Q + "Balafon/Hard Mallet/*_vl2_*.wav"}, 100, 2400, octave_fix=12)
    elif name == "harp":
        C = "Chordophones/Composite Chordophones/Folk Harp/"
        o = S.Pitched("harp", {"v2": C + "*_v2_*.wav", "v3": C + "*_v3_*.wav"}, 40, 2000, octave_fix=12)
    elif name == "ocarina":
        A = "Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/"
        o = S.Pitched("ocarina", {"sus": A + "Sus/*.wav", "vib": A + "SusVib/*.wav"}, 300, 2200, octave_fix=12)
    else:
        raise KeyError(name)
    _P[name] = o
    return o


def _play(o, art, midi, dur, vel, release, norm="peak", level=0.3, n_extra=0.0):
    z = o.pick(art, midi)
    x = o.audio(z)
    ratio = mtof(midi) / z["f0"]
    n = int((dur + release + n_extra) * SR)
    y = resample_play(x, ratio, n_out=n)
    ref = z["peak"] if norm == "peak" else z["rms"]
    y = y / (ref + 1e-9) * level * vel
    R = int(release * SR)
    if R > 0 and len(y) > R:
        y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return y


# =========================================================================== mallets / plucks
def marimba(midi, dur, vel=1.0, release=0.12):
    art = "soft" if vel < 0.55 else ("med" if vel < 0.9 else "loud")
    return _play(_pitched("marimba"), art, midi, dur, vel, release, level=0.32)


def balafon(midi, dur, vel=1.0, release=0.1, mallet="soft"):
    return _play(_pitched("balafon"), mallet, midi, dur, vel, release, level=0.3)


def harp(midi, dur, vel=1.0, release=0.25):
    art = "v3" if vel > 0.75 else "v2"
    return _play(_pitched("harp"), art, midi, dur, vel, release, level=0.32)


def ocarina(midi, dur, vel=1.0, release=0.08, vib=False, scoop=0.0):
    o = _pitched("ocarina")
    art = "vib" if (vib and "vib" in o.zones and o.zones["vib"]) else "sus"
    z = o.pick(art, midi)
    x = o.audio(z)
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    c = scoop * np.exp(-t / 0.02)
    ratio = mtof(midi) / z["f0"] * 2 ** (c / 1200)
    y = resample_play(x, ratio, n_out=n)
    w = x[int(0.05 * SR):int(0.3 * SR)]
    y = y / (np.sqrt(np.mean(w ** 2)) + 1e-9) * 0.1 * vel
    R = int(release * SR)
    y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    k = int(0.01 * SR); y[:k] *= np.linspace(0, 1, k)
    return y


# =========================================================================== THE MOSQUITO
def mosquito(notes, total, vel=1.0, flutter_hz=None, bpm=140.0, glide_ms=28, doppler=18, pan_from=-0.6,
             pan_to=0.6, seed=0, bright=1.0, swarm=1):
    """notes: [(t_rel, dur, midi, v)] -- a short legato figure.  Returns stereo.

    Sound: a soft reed-like tone (partials 1..7, steep roll-off) passed through a gentle
    'wing' formant; amplitude flutters at a tempo-locked rate (default: 32nd-note triplets =
    bpm/60*12 Hz, 28 Hz at 140 BPM) which the ear hears as wings, but because it is locked to
    the grid it also reads as a tiny rhythmic tremolo.  Pitch glides between notes (portamento),
    with a small doppler rise-and-fall over the figure and a fly-by pan.  Low-passed hard: the
    unpleasant 4-8 kHz band of a real mosquito is never produced."""
    n = int((total + 0.25) * SR)
    r = np.random.default_rng(seed)
    fl = flutter_hz or bpm / 60 * 12 / 2       # 32nd-triplet pairs -> 14 Hz: wing 'shimmer', not a drone
    out = np.zeros((n, 2))
    for sw in range(swarm):
        mc = np.full(n, float(notes[0][2])); amp = np.zeros(n)
        for (t, d, m, v) in notes:
            a = max(0, int(t * SR)); b = min(n, int((t + d) * SR))
            mc[a:] = m
            amp[a:b] = np.maximum(amp[a:b], v)
        g = max(1, int(glide_ms / 1000 * SR))
        mc = uniform_filter1d(mc, g)
        amp = uniform_filter1d(amp, int(0.018 * SR))
        tt = np.arange(n) / SR
        # doppler: rise as it approaches (first half), fall after it passes
        dop = doppler * np.tanh((tt - total * 0.5) / max(total * 0.25, 0.05)) * -1.0
        jitter = onepole_lp(r.standard_normal(n), 9.0)
        jitter = jitter / (np.abs(jitter).max() + 1e-9) * 6
        det = (sw - (swarm - 1) / 2) * 9.0
        f = mtof(mc + (dop + jitter + det) / 100)
        ph = 2 * np.pi * np.cumsum(f) / SR + r.uniform(0, 6)
        y = np.zeros(n)
        for k in range(1, 8):
            y += np.sin(k * ph) * (1.0 / k ** 1.9) * (1.15 if k == 2 else 1.0)
        # the wing: soft flutter AM (never to zero) + a slight 'breath' of air on the 2nd partial
        wing = 0.62 + 0.38 * (0.5 + 0.5 * np.sin(2 * np.pi * fl * tt + r.uniform(0, 6))) ** 1.5
        air = bp(noise(n), 1.0, 1.0) if False else 0.0
        y = y * wing
        y = y + bp(noise(n) * wing, 900 + 300 * sw, 2.5) * 0.05
        y = peq(y, 1400, 3.0 * bright, 1.6)     # gentle 'nasal' wing formant
        y = lp(lp(y, 3200), 3600)               # nothing sharp
        y = hp(y, 260)
        y *= amp
        p = np.linspace(pan_from, pan_to, n) + (sw - (swarm - 1) / 2) * 0.35
        p = np.clip(p, -1, 1)
        th = (p + 1) * np.pi / 4
        out[:, 0] += y * np.cos(th); out[:, 1] += y * np.sin(th)
    out /= np.sqrt(swarm)
    act = amp > 0.2
    rms = np.sqrt(np.mean(out[act] ** 2)) if np.any(act) else 1.0
    return out / (rms + 1e-9) * 0.05 * vel


# =========================================================================== slide bass
def slide_bass(notes, total, vel=1.0, glide_ms=26, bright=1.0, sub_level=0.9, drive=1.6, seed=0):
    """notes: [(t_rel, dur, midi, v, slide_from_prev)] -> mono.  Each note re-triggers the pluck
    envelope; when slide is True the pitch glides from the previous note (rubber bounce)."""
    n = int((total + 0.3) * SR)
    mc = np.full(n, float(notes[0][2])); amp = np.zeros(n); pl = np.zeros(n)
    tt = np.arange(n) / SR
    prev = notes[0][2]
    G = int(glide_ms / 1000 * SR)
    for (t, d, m, v, sl) in notes:
        a = max(0, int(t * SR)); b = min(n, int((t + d) * SR))
        if sl and a < n:
            k = min(G, n - a)
            mc[a:a + k] = prev + (m - prev) * (1 - np.exp(-np.arange(k) / (k / 3.2)))
            mc[a + k:] = m
        else:
            mc[a:] = m
        prev = m
        L = b - a
        if L <= 0:
            continue
        e = np.ones(L)
        A = int(0.003 * SR); e[:A] = np.linspace(0, 1, A)
        Rr = min(L, int(0.025 * SR)); e[-Rr:] *= np.linspace(1, 0, Rr)
        amp[a:b] = np.maximum(amp[a:b], e * v * (0.82 + 0.18 * np.exp(-np.arange(L) / (0.12 * SR))))
        pl[a:min(n, a + int(0.25 * SR))] = np.maximum(pl[a:min(n, a + int(0.25 * SR))],
                                                     np.exp(-np.arange(min(n, a + int(0.25 * SR)) - a) / (0.06 * SR)) * v)
    f = mtof(mc)
    ph = 2 * np.pi * np.cumsum(f) / SR
    core = np.sin(ph)
    # harmonics with a plucked brightness envelope (crossfade dark/bright copies: no zipper)
    harm = np.zeros(n)
    for k in range(2, 14):
        harm += np.sin(k * ph) / k ** 1.25 * (-1) ** k
    dark = lp(harm, 220, 0.8)
    brt = lp(harm, 1400 * bright, 0.9)
    hh = dark + (brt - dark) * pl
    y = core * 1.0 + hh * 0.85
    y = np.tanh(drive * y * amp) / np.tanh(drive)
    y = peq(y, 110, 2.5, 1.0)
    y = peq(y, 700, 1.5, 1.2)               # phone-speaker 'knock'
    sub = np.sin(ph - 0.0) * amp * sub_level
    sub = lp(sub, 120)
    return (y * 0.5 + sub * 0.35) * vel


# =========================================================================== clean fiddle
def violin(notes, total, vel=1.0, vib=16, vib_rate=5.7, seed=0, detune=0.0, accent=0.22, force=0.3):
    """fiddle without the scrape: the waveguide string (no rosin jitter) + body, then a de-grit stage:
    the 3.5-8 kHz band is compressed against the fundamental region and the top rolled off."""
    y = I.fiddle(notes, total, vel=vel, vib=vib, vib_rate=vib_rate, seed=seed, detune=detune, accent=accent,
                 force=force)
    # de-grit: split the top band and compress it hard so bow transients cannot spit
    lo = lp(y, 3300)
    hi = y - lo
    e_hi = D.env_follow(hi, 0.001, 0.03)
    e_lo = D.env_follow(lo, 0.005, 0.08)
    g = np.minimum(1.0, 0.35 * e_lo / (e_hi + 1e-6))
    g = uniform_filter1d(g, int(0.004 * SR))
    y = lo + hi * g * 0.7
    y = lp(y, 6200)
    y = peq(y, 2400, 1.0, 1.0)
    return y


# =========================================================================== cannon
def cannon(vel=1.0, length=2.6, seed=0):
    """distant cannon: a round sub boom, a muffled report and a rolling low tail (stereo)"""
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 38 + 50 * np.exp(-t / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32) * (1 - np.exp(-t / 0.006))
    rep = lp(r.standard_normal(n), 420) * np.exp(-t / 0.06) * 1.2
    roll = lp(r.standard_normal(n), 150) * np.exp(-t / 0.9) * (1 - np.exp(-t / 0.08)) * 0.9
    y = boom * 1.1 + rep + roll
    y = lp(y, 900)
    y = np.tanh(y * 1.4)
    L = y.copy(); Rr = np.concatenate([np.zeros(int(0.011 * SR)), y])[:n]
    out = np.stack([L, Rr * 0.92], 1)
    return out / (np.abs(out).max() + 1e-9) * vel


# =========================================================================== soft riser
def riser(dur, vel=1.0, f0=200.0, f1=6000.0, tone_from=57, tone_up=12):
    """tension riser without whine: pink noise through an opening band-pass (capped at 6 kHz) and a
    soft rising sine swell an octave below the melody; stereo, crescendo to the downbeat"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = f0 * (f1 / f0) ** ((t / dur) ** 1.5)
    z = np.stack([D.tv_lp(pink(n), fc, 1.2), D.tv_lp(pink(n), fc * 1.05, 1.2)], 1)
    z = hp(z, 180)
    env = (t / dur) ** 2.4
    z = z * env[:, None] / (np.abs(z).max() + 1e-9)
    m = tone_from + tone_up * (t / dur) ** 1.3
    ph = 2 * np.pi * np.cumsum(mtof(m)) / SR
    tone = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * env
    out = z * 0.75 + np.stack([tone, tone], 1) * 0.18
    return out * vel
