"""Instruments written for CATAPLEXY (new in this episode). Mono unless stated; the mixer pans and widens.

Real recordings (VCSL, CC0), measured and retuned at load:
  * grand piano  (Steinway B, 'NoSus' close mics, 3 velocity layers, sampled every 2 semitones)  -> B's stabs
  * upright piano (Knight, 2 velocity layers, whole-tone sampled; labels are an octave BELOW the sound) -> C
  * marimba (Outrigger mallets, 3 dynamics; labels an octave below) and kalimba (Tanzania; labels an octave
    below, each tine measured and retuned)                                                          -> A's plucks
Synthesised (no sample library has them):
  * clarinet  - a waveguide reed model (cylindrical bore, reed table, breath noise) with scoops, falls,
                vibrato and glissandi: the 'expressive clarinet' of C. Tuned by a measured correction table.
  * pizzicato - Karplus-Strong strings through a violin-body resonance filter, a small section of players
  * brass     - a section of detuned saws per note with lip scoop, a fast-opening 'blat' filter and a short
                body: sharp accents without a harsh top (low-passed at 6.5 kHz)
  * basses    - A 'elastic' rubber bass (pitch boing + octave slides), B 'rolling' dark pulse bass,
                C 'upright' plucked double bass (KS) with a clean sine sub
  * lead      - A 'giggle lead': a bright pulse/saw pluck-lead whose notes chirp up into pitch (a hiccup)
Every voice is deterministic (fixed phases, seeded noise): the same note always renders the same.
"""
import os
import re
import glob
import functools
import numpy as np
from numba import njit
from scipy import signal
from dsp import SR, midi_hz, butter, filt, onepole_lp, softclip
from synthcore import osc_saw, osc_pulse, osc_sine, osc_tri, ladder, env_adsr, pitch_curve
import samples as S

TAU = 2 * np.pi
_NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def _rng(seed):
    return np.random.default_rng(seed)


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


# ============================================================================ tuned sample zones
def _harm_pitch(y, centre, span):
    seg = y[int(0.02 * SR): int(0.35 * SR)]
    seg = seg * np.hanning(len(seg))
    sp = np.abs(np.fft.rfft(seg, 1 << 19))
    fr = np.fft.rfftfreq(1 << 19, 1 / SR)
    best, bm = -1.0, centre
    for c in np.arange(centre - span, centre + span + 1e-6, 0.01):
        f0 = 440 * 2 ** ((c - 69) / 12)
        s = sum(np.interp(f0 * h, fr, sp) / h ** 0.5 for h in range(1, 6))
        if s > best:
            best, bm = s, c
    return float(bm)


@functools.lru_cache(maxsize=None)
def zones(pattern, regex, shift=0, lo=21, hi=108, measure=True):
    """(sounding_midi, wave, file) per sample. The label + `shift` (VCSL octave offsets, verified for this
    episode: marimba, kalimba and the Knight upright sound +12 above their labels) gives the nominal pitch;
    a harmonic-sum estimate within +-0.8 semitone refines it (kalimba tines are up to half a semitone off).
    Low piano notes (inharmonic) keep the nominal pitch."""
    out = []
    for f in sorted(glob.glob(os.path.join(S.VCSL, pattern))):
        mm = re.search(regex, os.path.basename(f))
        if not mm:
            continue
        lm = 12 * (int(mm.group(2)) + 1) + _NOTE[mm.group(1)] + shift
        if lm < lo or lm > hi:
            continue
        y = S.load(f)
        y = S.trim_onset(y.copy(), thresh_db=-36)
        pk = np.max(np.abs(y)) + 1e-12
        m = _harm_pitch(y, lm, 0.8) if (measure and lm >= 45) else float(lm)
        if abs(m - lm) > 0.75:
            m = float(lm)
        out.append((m, y / pk, os.path.basename(f)))
    out.sort(key=lambda z: z[0])
    return tuple(out)


def _play(zs, midi, vel, length, release, level_db=None):
    m0, y, _ = min(zs, key=lambda z: abs(z[0] - midi))
    r = 2 ** ((midi - m0) / 12.0)
    n = int(min(len(y) / r, (length + release * 4) * SR))
    out = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    nd = min(int(length * SR), n)
    if nd < n:
        out[nd:] *= np.exp(-np.arange(n - nd) / (release * SR))
    return _taper(out) * vel


# ---- pianos
GRAND = "Chordophones/Zithers/Grand Piano, Steinway B/NoSus/JHPiano_NoSus_Close_*_vl{L}_rr1.wav"
UPRIGHT = "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl{L}_rr1_*.wav"


@functools.lru_cache(maxsize=None)
def _piano_rms(kind, L):
    """per-zone loudness correction: every zone is scaled to the median RMS of its layer (first 300 ms), so a
    stab never jumps 3-6 dB when the melody crosses a sample boundary."""
    zs = piano_zones(kind, L)
    r = np.array([np.sqrt(np.mean(z[1][int(0.005 * SR): int(0.3 * SR)] ** 2)) for z in zs])
    return np.median(r) / np.maximum(r, 1e-9)


@functools.lru_cache(maxsize=None)
def piano_zones(kind, L):
    if kind == "grand":
        return zones(GRAND.format(L=L), r"_([A-G]#?)(-?\d)_vl", 0)
    return zones(UPRIGHT.format(L=L), r"_([A-G]#?)(-?\d)\.wav", 12)


def piano(midi, dur, vel=1.0, kind="grand", release=0.07, bright=0.0):
    """A real piano note held for `dur` then damped (release s). Velocity picks the layer (grand: 2-4, upright
    1-2) and scales the level; `bright` (dB) tilts the top for stabs that must cut through."""
    if kind == "grand":
        L = 2 if vel < 0.55 else (3 if vel < 0.85 else 4)
    else:
        L = 1 if vel < 0.7 else 2
    zs = piano_zones(kind, L)
    k = min(range(len(zs)), key=lambda i: abs(zs[i][0] - midi))
    y = _play((zs[k],), midi, 1.0, dur, release) * _piano_rms(kind, L)[k]
    if bright:
        y = filt(y, "highshelf", 2500, 0.7, bright)
    return y * vel


def chord_piano(midis, dur, vel=1.0, kind="grand", spread_ms=6.0, release=0.07, bright=0.0, seed=0):
    """A chord, lowest note first, rolled by a few ms (a human hand); top note slightly louder."""
    r = _rng(seed)
    out = np.zeros(int((dur + release * 5 + 0.05) * SR))
    for i, m in enumerate(sorted(midis)):
        y = piano(m, dur, vel * (0.86 + 0.14 * (i == len(midis) - 1)) * r.uniform(0.95, 1.03), kind, release,
                  bright)
        o = int(i * spread_ms * 0.001 * SR)
        e = min(len(out), o + len(y))
        out[o:e] += y[: e - o]
    return out


# ---- mallets / tines
MARIMBA = "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_*_{d}_01.wav"
KALIMBA = "Idiophones/Plucked Idiophones/Kalimba, Tanzania/MBira3_pluck_Main_*.wav"


def marimba(midi, dur=0.5, vel=1.0, release=0.12):
    d = "soft" if vel < 0.5 else ("med" if vel < 0.85 else "loud")
    zs = zones(MARIMBA.format(d=d), r"_([A-G]#?)(\d)_(?:soft|med|loud)", 12)
    return _play(zs, midi, vel, max(dur, 0.25), release)


def kalimba(midi, dur=0.6, vel=1.0, release=0.15):
    zs = zones(KALIMBA, r"_Main_([A-G]#?)(\d)_k", 12, lo=40)
    y = _play(zs, midi, vel, max(dur, 0.3), release)
    return butter(y, "high", 160)


# ============================================================================ CLARINET (waveguide)
@njit(cache=True)
def _clarinet(delay, breath, noise, reed_off, reed_slope, refl, lp_a):
    n = delay.shape[0]
    L = 8192
    buf = np.zeros(L)
    y = np.zeros(n)
    w = 0
    lp = 0.0
    for i in range(n):
        rp = w - delay[i]
        while rp < 0:
            rp += L
        i0 = int(rp)
        fr = rp - i0
        o = buf[i0 % L] * (1.0 - fr) + buf[(i0 + 1) % L] * fr
        lp = lp + lp_a * (o - lp)                  # bore + bell losses (one-pole low-pass)
        p = breath[i] * (1.0 + noise[i])
        diff = -refl * lp - p                       # reflected pressure minus mouth pressure
        r = reed_off + reed_slope * diff            # reed reflection table
        if r > 1.0:
            r = 1.0
        elif r < -1.0:
            r = -1.0
        v = p + diff * r
        buf[w] = v
        y[i] = v
        w = (w + 1) % L
    return y


# measured pitch correction (cents) of the raw model vs nominal, by MIDI note (see tune_clarinet())
_CLAR_CORR = None


def _clar_delay(m):
    """Loop delay (samples) for MIDI pitch array m: half a period of the bore, minus the loss filter's group
    delay; the measured residual is removed by the correction table."""
    global _CLAR_CORR
    if _CLAR_CORR is None:
        _CLAR_CORR = _load_clar_corr()
    c = np.interp(m, _CLAR_CORR[0], _CLAR_CORR[1])
    f = midi_hz(m + c / 100.0)
    return SR / f * 0.5 - 1.0


def _load_clar_corr():
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "clarinet_tuning.json")
    if os.path.exists(p):
        import json
        d = json.load(open(p))
        return np.array(d["midi"], float), np.array(d["corr_cents"], float)
    return np.array([40.0, 100.0]), np.array([0.0, 0.0])


def clarinet(midi, dur, vel=1.0, glide=None, vib=0.0, scoop=0.0, fall=0.0, seed=0, bright=1.0,
             glide_t=0.06, attack=0.022, release=0.05, growl=0.0, vib_rate=5.6):
    """Expressive clarinet. scoop: semitones bent up into the note; fall: semitones dropped at the end (a
    'laughing' fall-off); glide: portamento from a previous pitch (legato smears); vib: pitch vibrato depth in
    semitones (jazz clarinet), delayed; growl: a little flutter of the breath."""
    n = int((dur + release + 0.12) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if glide is not None:
        m += (glide - midi) * np.exp(-t / max(glide_t / 3.0, 1e-4))
    if scoop:
        m -= scoop * np.exp(-t / 0.028)
    if vib:
        ramp = np.clip((t - 0.12) / 0.18, 0, 1)
        m += vib * ramp * np.sin(TAU * vib_rate * t + 0.3)
    if fall:
        tf = np.clip((t - (dur - 0.09)) / 0.11, 0, None)
        m -= fall * tf ** 1.6
    delay = _clar_delay(m)
    p0 = 0.58 + 0.24 * vel
    att = np.minimum(t / attack, 1.0) ** 1.4
    rel = np.where(np.arange(n) < nd, 1.0, np.exp(-(t - dur) / (release / 3)))
    breath = p0 * att * rel
    if growl:
        breath *= 1 + growl * np.sin(TAU * 31 * t)
    r = _rng(seed + 17)
    nz = butter(r.standard_normal(n), "band", [600, 3500]) * 0.06
    nz *= (0.5 + 1.2 * np.exp(-t / 0.05))           # more air in the attack (the 'chiff' of the tongue)
    lp_a = 1 - np.exp(-TAU * (2600 + 2200 * bright * vel) / SR)
    y = _clarinet(delay, breath, nz, 0.7, -0.3, 0.95, lp_a)
    y = y - np.mean(y[: min(len(y), 2400)])
    # a real clarinet's even harmonics are weak only below the tone-hole cutoff (~1.5 kHz); above it they are
    # about as strong as the odd ones. The bare bore model is too 'square': add the upper evens back.
    ev = butter(y * y, "high", 1300, order=2)
    y = y + 0.3 * ev / (np.max(np.abs(ev)) + 1e-9) * np.max(np.abs(y)) * (0.6 + 0.5 * vel)
    # radiation (bell) + body: high-pass, a soft presence, a gentle top roll-off; a whisper of breath on top
    y = butter(y, "high", 140, order=2)
    y = filt(y, "peak", 1700, 0.9, 2.5)
    y = filt(y, "peak", 3400, 1.2, -2.0)
    y = butter(y, "low", 4800, order=4)
    air = butter(r.standard_normal(n), "band", [2000, 6000]) * breath * 0.005
    y = y + air
    return _taper(y) * vel


def tune_clarinet(path=None):
    """Measure the model's pitch across the range and write the correction table (run once; the table is
    committed so the render is deterministic)."""
    import json
    global _CLAR_CORR
    _CLAR_CORR = (np.array([40.0, 100.0]), np.array([0.0, 0.0]))
    ms = list(range(50, 92, 2))
    corr = []
    for mm in ms:
        y = clarinet(mm, 0.7, 0.8)
        seg = y[int(0.25 * SR): int(0.65 * SR)]
        seg = seg * np.hanning(len(seg))
        sp = np.abs(np.fft.rfft(seg, 1 << 20))
        fr = np.fft.rfftfreq(1 << 20, 1 / SR)
        best, bc = -1, 0
        for c in np.arange(-150, 150.1, 0.5):
            f0 = midi_hz(mm + c / 100.0)
            s = sum(np.interp(f0 * h, fr, sp) for h in (1, 3, 5))
            if s > best:
                best, bc = s, c
        corr.append(-bc)
    d = dict(midi=ms, corr_cents=[round(c, 2) for c in corr])
    p = path or os.path.join(os.path.dirname(os.path.abspath(__file__)), "clarinet_tuning.json")
    json.dump(d, open(p, "w"), indent=1)
    _CLAR_CORR = None
    return d


# ============================================================================ PIZZICATO strings
@njit(cache=True)
def _ks_loop(exc, n, L, frac, loss, bright):
    """Karplus-Strong: delay L + allpass fractional delay, two-point averaging low-pass weighted by `bright`."""
    buf = np.zeros(L + 2)
    y = np.zeros(n)
    a = (1.0 - frac) / (1.0 + frac)
    ap_x = 0.0
    ap_y = 0.0
    prev = 0.0
    w = 0
    for i in range(n):
        o = buf[w]
        # fractional delay (allpass)
        ay = a * o + ap_x - a * ap_y
        ap_x = o
        ap_y = ay
        lpv = loss * (bright * ay + (1.0 - bright) * 0.5 * (ay + prev))
        prev = ay
        x = exc[i] if i < exc.shape[0] else 0.0
        v = x + lpv
        buf[w] = v
        y[i] = v
        w += 1
        if w >= L:
            w = 0
    return y


def _ks(midi, n, exc, t60, bright):
    f = float(midi_hz(midi))
    period = SR / f
    # group delay of the averaging filter (0.5*(1-bright)) + allpass, keep the allpass frac in 0.1..1.1
    total = period - 0.5 * (1.0 - bright)
    L = int(np.floor(total - 0.1))
    frac = total - L
    loss = 10 ** (-3.0 / (t60 * f))
    return _ks_loop(exc, n, L, frac, loss, bright)


_BODY = ((280, 1.6, 6.0), (460, 2.2, 3.5), (950, 1.8, 2.0), (2900, 1.4, 1.5), (5200, 1.0, -6.0))


def pizz(midi, vel=1.0, t60=0.45, players=3, seed=0, body=True, length=0.9):
    """A pizzicato string section: `players` KS strings (finger-plucked: a soft, short excitation), each a few
    cents and 4-9 ms apart, through a violin-body resonance filter. Bright when loud, round when soft."""
    n = int(length * SR)
    r = _rng(seed * 7 + int(midi))
    out = np.zeros(n + 600)
    for p in range(players):
        exc_n = int(SR / midi_hz(midi) * (0.6 + 0.15 * p))
        exc = r.standard_normal(exc_n) * np.hanning(exc_n)
        exc = onepole_lp(exc, 1500 + 2200 * vel)
        det = (p - (players - 1) / 2) * 0.06 if players > 1 else 0.0
        y = _ks(midi + det, n, exc, t60 * (0.9 + 0.1 * p), 0.55 + 0.25 * vel)
        o = int(r.uniform(0.0, 0.009) * SR) if p else 0
        out[o:o + n] += y * (1.0 if p == 0 else 0.7)
    y = out[:n]
    if body:
        for f0, q, g in _BODY:
            y = filt(y, "peak", f0, q, g)
    y = butter(y, "high", 120)
    y = y / (np.max(np.abs(y)) + 1e-9)
    t = np.arange(n) / SR
    y *= np.minimum(t / 0.0015, 1)
    return _taper(y, 20) * vel


# ============================================================================ BRASS section
def brass(midis, dur, vel=1.0, seed=0, players=3, scoop=0.6, fall=0.0, bright=1.0, attack=0.012, release=0.06):
    """Sharp brass accent (trumpets + trombones feel): per note `players` detuned saws with a lip scoop up into
    pitch, a filter that bursts open in ~10 ms ('blat') and settles, a 1.2 kHz brass formant. fall: semitones
    the section falls off at the end (a 'doit-fall' accent). Low-passed at 6.5 kHz: sharp, never harsh."""
    n = int((dur + release * 4 + 0.05) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    r = _rng(seed)
    y = np.zeros(n)
    for k, m in enumerate(midis):
        for p in range(players):
            c = (p - (players - 1) / 2) * 7.0 + r.uniform(-2, 2)
            f = pitch_curve(m + c / 100.0, n, scoop=scoop * r.uniform(0.7, 1.2), scoop_t=0.04)
            if fall:
                tf = np.clip((t - dur * 0.55) / max(dur * 0.45, 0.05), 0, 1)
                f = f * 2 ** (-fall * tf ** 2 / 12)
            o = int(r.uniform(0, 0.006) * SR)
            s = osc_saw(f, (0.17 * p + 0.31 * k) % 1.0)
            if o:
                s = np.concatenate([np.zeros(o), s[:-o]])
            y += s
    y /= len(midis) * players ** 0.5
    fc = 400 + (4200 * bright * vel) * (np.minimum(t / 0.012, 1) * np.exp(-np.maximum(t - 0.012, 0) / 0.09)) \
        + 1300 * bright * vel
    y = ladder(y, fc, 0.12, 1.4)
    y = filt(y, "peak", 1200, 1.0, 4.0)
    y = filt(y, "peak", 2600, 1.4, 1.5)
    y = butter(y, "low", 6500, order=2)
    amp = env_adsr(n, nd, a=attack, d=0.12, s=0.62, r=release)
    return _taper(y * amp) * vel


# ============================================================================ BASSES
def bass_elastic(midi, dur, vel=1.0, glide=None, boing=0.0, bend=0.0, seed=0, bright=1.0):
    """A: the elastic rubber bass. Rounded square + saw through a resonant ladder that snaps open on every
    note, a clean sub. boing: semitones above that fall onto pitch in ~30 ms; bend: semitones from below that
    stretch up into the note (~60 ms) - the 'elastic' pull; glide: portamento from the previous note."""
    n = int((dur + 0.04) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    mm = np.full(n, float(midi))
    if glide is not None:
        mm += (glide - midi) * np.exp(-t / 0.018)
    if boing:
        mm += boing * np.exp(-t / 0.022)
    if bend:
        mm -= bend * np.exp(-t / 0.045)
    f = midi_hz(mm)
    sq = osc_pulse(f, np.full(n, 0.45), 0.23)
    sw = osc_saw(f * 1.0015, 0.61)
    fc = 210 + 1900 * bright * vel * np.exp(-t / 0.055) + 140
    tone = ladder(0.55 * sq + 0.45 * sw, fc, 0.42, 1.8)
    sub = osc_sine(f * (0.5 if midi >= 43 else 1.0), 0.0) * (0.55 if midi >= 43 else 0.95)
    if midi >= 43:
        sub += osc_sine(f, 0.0) * 0.45
    amp = env_adsr(n, nd, a=0.002, d=0.11, s=0.62, r=0.022)
    y = (tone * 1.25 + sub) * amp
    return _taper(y) * vel


def bass_rolling(midi, dur, vel=1.0, glide=None, cut=1.0, seed=0, growl=0.0):
    """B: the dark rolling bass. Narrow pulse + saw, a ladder that pumps open on each 16th (darker than the
    COVID roll), a strong sine fundamental (the weight) and a little saturation for phone harmonics."""
    n = int((dur + 0.03) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.025, drop=0.5, drop_t=0.01)
    pul = osc_pulse(f, np.full(n, 0.3), 0.4)
    saw = osc_saw(f * 0.999, 0.15)
    fc = 120 + 1150 * cut * vel * np.exp(-t / 0.04) + 120
    tone = ladder(0.5 * pul + 0.5 * saw, fc, 0.35, 2.0 + growl)
    sub = osc_sine(f, 0.0)
    amp = env_adsr(n, nd, a=0.0025, d=0.06, s=0.7, r=0.014)
    y = softclip((tone * 1.3 + sub * 0.95) * amp * 1.15, 1.0)
    return _taper(y) * vel


def bass_upright(midi, dur, vel=1.0, glide=None, seed=0, slap=0.0):
    """C: a plucked double bass (KS string, round finger pluck, short body) with a sine sub under it, so the
    swing bass has both the woody 'thum' on phone speakers and real weight on a system. slap: a little
    fingerboard click on accents."""
    n = int((dur + 0.06) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    r = _rng(seed + int(midi) * 3)
    exc_n = int(SR / midi_hz(midi) * 0.5)
    exc = r.standard_normal(exc_n) * np.hanning(exc_n)
    exc = onepole_lp(exc, 900 + 500 * vel)
    ks = _ks(midi, n, exc, 1.6, 0.35)
    ks = filt(ks, "peak", 110, 1.2, 3.0)
    ks = filt(ks, "peak", 700, 1.5, 2.5)
    ks = ks / (np.max(np.abs(ks)) + 1e-9)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.03)
    sub = osc_sine(f, 0.0) * np.exp(-t / 0.35)
    y = ks * 0.85 + sub * 0.75
    # a gentle tanh: rounds the KS attack spike (11 dB over the mix RMS otherwise, the master limiter's main
    # customer) and adds a little low-mid harmonic 'wood' that phone speakers can reproduce
    y = np.tanh(1.6 * y) / np.tanh(1.6)
    if slap:
        y += butter(r.standard_normal(n), "band", [1200, 4000], order=4) * np.exp(-t / 0.006) * slap * 0.4 \
            * np.minimum(t / 0.001, 1)
    amp = env_adsr(n, nd, a=0.0015, d=0.25, s=0.75, r=0.03)
    # a real double bass has almost nothing above ~5 kHz: keep the pluck free of high clicks
    return _taper(butter(y * amp, "low", 5000, order=2)) * vel


# ============================================================================ A's LEAD
def lead_giggle(midi, dur, vel=1.0, glide=None, vib=0.0, chirp=1.0, seed=0, bright=1.0):
    """A: the 'giggle' lead. Pulse (28 %) + saw a few cents apart + a sine an octave up for a whistle-like
    top; every note chirps up into pitch from `chirp` semitones below in 14 ms (a little hiccup, like the
    catch in a laugh); short portamento between legato notes; snappy filter with a sustained body."""
    n = int((dur + 0.12) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.04, scoop=chirp, scoop_t=0.04, vib=vib,
                    vib_delay=0.14, vib_rate=5.8)
    pul = osc_pulse(f, np.full(n, 0.28), 0.37)
    saw = osc_saw(f * 2 ** (7 / 1200), 0.81)
    wh = osc_sine(f * 2, 0.0)
    fc = 900 + 4300 * bright * vel * np.exp(-t / 0.09) + 900 * bright
    y = ladder(0.55 * pul + 0.45 * saw, fc, 0.28, 1.5) + 0.16 * wh * np.exp(-t / 0.25)
    amp = env_adsr(n, nd, a=0.002, d=0.14, s=0.62, r=0.07)
    return _taper(y * amp) * vel
