"""New instruments for STOCKHOLM SYNDROME 1973 (the three hook previews).

* phone_ring     a 1970s two-gong telephone bell (modal synthesis), the clapper locked to the tempo grid and the
                 gongs TUNED to chord tones, low-passed so it rings warm instead of piercing
* dial_click / dial_wind   rotary-dial pulses and the wind-up ratchet, used as percussion on the 16th grid
* guitar_chord   Karplus-Strong electric guitar: strummed chords, palm-muted chops, dead "chk" scratches,
                 optional envelope wah, small amp + cabinet
* strings        a 1970s disco string section (detuned ensemble with independent vibrato per player) and
  strings_rip    the upward glissando "rip" into a downbeat
* moog_lead      a three-oscillator analog mono lead with portamento and slow analog drift
* heartbeat      a muffled lub / dub thump, tuned, with enough 2nd harmonic to survive phone speakers
* siren_voice    the two-tone (hi-lo) police siren turned into a soft pitched voice: tuned to the key, rounded,
                 filtered, its switching locked to the beat
* bell_pluck     a soft synth pluck for V2's hypnotic line
* conga / bongo / cowbell / harp / clav : VCSL (CC0) real-instrument wrappers

Everything is deterministic (fixed oscillator phases, seeded noise).
"""
import numpy as np
from numba import njit
from scipy.signal import fftconvolve
from dsp import SR, midi_hz, butter, filt, onepole_lp, softclip, svf_tv
from synthcore import osc_saw, osc_pulse, osc_sine, osc_tri, ladder, env_adsr, pitch_curve
import wm_samp as S  # only the synthesised voices of this file are used here

TAU = 2 * np.pi


def _rng(seed):
    return np.random.default_rng(seed)


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-12)


def _tail(y, ms=4.0):
    k = min(int(ms * 0.001 * SR), len(y))
    y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return y


# ============================================================================ TELEPHONE
_GONG = ((1.0, 1.0, 0.95), (2.012, 0.32, 0.55), (2.76, 0.42, 0.42), (3.98, 0.16, 0.26), (5.40, 0.10, 0.16))


def _gong_ir(f0, length=1.4, seed=0, damp=1.0):
    """Modal impulse response of a small steel telephone gong (ratio, amp, T60-ish decay s)."""
    n = int(length * SR)
    t = np.arange(n) / SR
    r = _rng(seed)
    y = np.zeros(n)
    for k, (ra, a, d) in enumerate(_GONG):
        f = f0 * ra * (1 + r.uniform(-0.0015, 0.0015))
        if f > 9000:
            continue
        beat = 1 + 0.06 * np.sin(TAU * (0.9 + 0.7 * k) * t + r.uniform(0, 6))      # slight doublet beating
        y += a * np.sin(TAU * f * t + r.uniform(0, 6)) * np.exp(-t / (d * damp)) * beat
    return y


def phone_ring(dur, f_lo, f_hi, rate, vel=1.0, seed=0, decay=1.0, lp=5200.0, tail=0.9):
    """'brrring': the clapper alternates between two gongs `rate` times per second for `dur` seconds.
    f_lo/f_hi are gong fundamentals in Hz (tune them to chord tones). Returns stereo (low gong left of centre,
    high gong right of centre, as on a desk phone heard close)."""
    n = int((dur + tail) * SR)
    r = _rng(seed)
    imp_lo = np.zeros(n)
    imp_hi = np.zeros(n)
    k = 0
    tt = 0.0
    while tt < dur:
        i = int(tt * SR)
        a = 0.85 + 0.15 * r.random()
        # the first strokes of a ring are stronger (the clapper swings out), then settle
        a *= 1.0 + 0.35 * np.exp(-tt / 0.06)
        if k % 2 == 0:
            imp_lo[i] += a
        else:
            imp_hi[i] += a * 0.9
        k += 1
        tt += 1.0 / rate
    g_lo = fftconvolve(imp_lo, _gong_ir(f_lo, seed=seed + 1, damp=decay))[:n]
    g_hi = fftconvolve(imp_hi, _gong_ir(f_hi, seed=seed + 2, damp=decay))[:n]
    # clapper contact: a tiny dull tick each stroke (not a metallic scrape)
    tick = butter(_rng(seed + 5).standard_normal(int(0.004 * SR)), "band", [900, 3200]) * np.hanning(int(0.004 * SR))
    ck = fftconvolve(imp_lo + imp_hi, tick)[:n] * 0.25
    t = np.arange(n) / SR
    # when the ring stops, the clapper rests on a gong and damps it quickly
    damp = np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.16))
    L = (0.75 * g_lo + 0.35 * g_hi + ck) * damp
    R = (0.35 * g_lo + 0.75 * g_hi + ck) * damp
    y = np.stack([L, R], axis=1)
    y = butter(butter(y, "low", lp, order=2), "high", 400, order=2)
    y = filt(y, "peak", 3400, 1.0, -3.0)                                  # tame the ear-sensitive zone
    y = y / (np.max(np.abs(y)) + 1e-12) * vel
    y[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))[:, None]
    return y


def phone_single(f, vel=1.0, seed=0, length=0.9):
    """One soft stroke on one gong (a tuned 'ting' for melodic answers)."""
    y = _gong_ir(f, length=length, seed=seed, damp=0.7)
    t = np.arange(len(y)) / SR
    y *= np.minimum(t / 0.0008, 1)
    y = butter(butter(y, "low", 5200, order=2), "high", 400, order=2)
    return _tail(_norm(y) * vel)


# ============================================================================ ROTARY DIAL
def dial_click(vel=1.0, idx=0, tone=1.0):
    """One pulse of a rotary dial's return: the contact 'tick' inside a bakelite housing (short modal body)."""
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    r = _rng(100 + idx)
    y = np.zeros(n)
    for f, a, d in ((1150, 1.0, 0.007), (2380, 0.7, 0.005), (3900, 0.35, 0.003), (620, 0.5, 0.009)):
        y += a * np.sin(TAU * f * tone * (1 + r.uniform(-0.01, 0.01)) * t + r.uniform(0, 6)) * np.exp(-t / d)
    nz = butter(r.standard_normal(n), "band", [1500, 6000]) * np.exp(-t / 0.0015)
    y = y + 0.6 * _norm(nz)
    y *= np.minimum(t / 0.0003, 1)
    y = butter(y, "high", 350)
    return _tail(_norm(y) * vel)


def dial_wind(dur, vel=1.0, seed=0, n_teeth=None):
    """The finger winding the dial forward: an accelerating-then-slowing ratchet (soft clicks) + a little
    friction noise. dur ~ 0.2-0.5 s."""
    n = int((dur + 0.05) * SR)
    r = _rng(seed)
    out = np.zeros(n)
    k = n_teeth or int(dur * 38)
    # click times follow an ease-in-out curve (finger speeds up, then slows to the stop)
    u = np.linspace(0, 1, k)
    times = dur * (0.5 - 0.5 * np.cos(np.pi * u))
    for j, tt in enumerate(times):
        c = dial_click(0.35 + 0.2 * r.random(), idx=seed * 31 + j, tone=1.35)
        i = int(tt * SR)
        m = min(len(c), n - i)
        out[i:i + m] += c[:m]
    fr = butter(r.standard_normal(n), "band", [1800, 5000]) * 0.04
    t = np.arange(n) / SR
    out += fr * np.sin(np.pi * np.clip(t / dur, 0, 1))
    return _tail(out * vel)


# ============================================================================ KARPLUS-STRONG GUITAR
@njit(cache=True)
def _ks(exc, n, L, frac, loss, bright):
    """Extended KS string: delay line of length L+frac (first-order allpass fractional delay), a two-point
    damping filter with brightness, per-sample loss."""
    buf = np.zeros(L + 2)
    y = np.zeros(n)
    ap_x1 = 0.0
    ap_y1 = 0.0
    c = (1.0 - frac) / (1.0 + frac)
    prev = 0.0
    idx = 0
    ne = exc.shape[0]
    for i in range(n):
        out = buf[idx]
        # allpass fractional delay
        ap = c * out + ap_x1 - c * ap_y1
        ap_x1 = out
        ap_y1 = ap
        # loop filter
        lp = bright * ap + (1.0 - bright) * prev
        prev = ap
        v = lp * loss
        if i < ne:
            v += exc[i]
        buf[idx] = v
        y[i] = ap
        idx += 1
        if idx >= L:
            idx = 0
    return y


def ks_string(midi, dur, vel=1.0, t60=2.0, bright=0.7, pick_pos=0.18, pick_tone=3500.0, seed=0, ring=None):
    f = midi_hz(midi)
    period = SR / f
    lf = 1.0 - bright              # group delay of the two-point loop filter (samples)
    L = int(np.floor(period - lf - 0.1))
    frac = period - lf - L         # the allpass supplies the rest
    frac = min(max(frac, 0.01), 0.99)
    n = int((dur + (ring if ring is not None else 0.05)) * SR)
    loss = 10 ** (-3.0 / (t60 * f))
    r = _rng(seed)
    ne = L
    exc = r.uniform(-1, 1, ne)
    exc = onepole_lp(exc, pick_tone)
    d = max(int(pick_pos * ne), 1)
    exc = exc - np.concatenate([np.zeros(d), exc[:-d]])          # pick-position comb
    exc *= np.hanning(ne) ** 0.3
    y = _ks(exc.astype(np.float64), n, L, frac, loss, bright)
    nd = int(dur * SR)
    if nd < n:                                                   # string muted by the fretting hand
        y[nd:] *= np.exp(-np.arange(n - nd) / (0.012 * SR))
    return _tail(y * vel)


# guitar voicings (low -> high), chosen in the 'funk' register (strings 2-5 area, no low E thud)
def guitar_chord(midis, dur, vel=1.0, mode="chop", up=False, seed=0, wah=None, spread_ms=None):
    """mode: 'chop' (short bright chord stab, partly muted), 'mute' (palm-muted, dull), 'dead' (fretting hand
    lightly on the strings: the percussive 'chk'), 'ring' (let it ring). wah: None or (f_lo, f_hi) sweep
    across the stroke. Returns mono (amp + cab applied)."""
    prm = dict(chop=(0.9, 0.62, 3800, 0.035), mute=(0.35, 0.35, 1800, 0.05), dead=(0.03, 0.25, 2600, 0.0),
               ring=(1.6, 0.6, 3600, 0.04))[mode]
    t60, bright, ptone, ring = prm
    order = list(midis)[::-1] if up else list(midis)
    sp = (spread_ms if spread_ms is not None else (7.0 if mode != "dead" else 4.0)) * 0.001
    n = int((dur + 0.25) * SR)
    y = np.zeros(n)
    for k, m in enumerate(order):
        if mode == "dead":
            s = ks_string(m, 0.035, vel * (0.9 - 0.08 * k), t60=0.03, bright=0.3, pick_tone=2600,
                          seed=seed * 7 + k, ring=0.03)
        else:
            s = ks_string(m, dur, vel * (1.0 - 0.07 * k), t60=t60, bright=bright, pick_tone=ptone,
                          seed=seed * 7 + k, ring=ring)
        i = int(k * sp * SR)
        mm = min(len(s), n - i)
        y[i:i + mm] += s[:mm]
    if mode == "dead":   # pick scrape across muted strings: short, dull, band-limited (no metallic sizzle)
        nz = butter(_rng(seed + 9).standard_normal(int(0.03 * SR)), "band", [700, 3000])
        nz *= np.exp(-np.arange(len(nz)) / (0.006 * SR))
        y[:len(nz)] += _norm(nz) * 0.15 * vel * np.max(np.abs(y[:2000]) + 1e-9)
    if wah is not None:
        t = np.arange(n) / SR
        lo, hi = wah
        u = np.clip(t / max(dur, 0.05), 0, 1)
        fc = lo * (hi / lo) ** np.sin(np.pi * 0.5 * np.minimum(u * 1.6, 1.0))
        w = svf_tv(y, fc, 3.2, 1)
        y = 0.25 * y + 1.3 * w
    return _amp(y)


def _amp(y, drive=1.6):
    y = butter(y, "high", 110, order=2)
    y = filt(y, "peak", 750, 0.8, 1.5)
    y = np.tanh(drive * y / (np.max(np.abs(y)) + 1e-9)) / np.tanh(drive)
    y = filt(y, "peak", 1900, 1.1, 2.5)                     # cab resonance
    y = butter(y, "low", 4300, order=2)
    y = filt(y, "peak", 3300, 1.3, -2.5)
    return y


# ============================================================================ STRING SECTION
def strings(midis, dur, vel=1.0, attack=0.06, release=0.35, bright=1.0, players=5, seed=0, stab=False,
            glide_from=None, glide_t=0.08):
    """A 1970s string section: per note `players` detuned saw 'players' each with its own vibrato (rate,
    depth, delay) and a small attack scoop, through a bowed-body EQ. Mono out (chorus + hall on the bus)."""
    n = int((dur + release + 0.1) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    r = _rng(seed)
    y = np.zeros(n)
    for k, m in enumerate(midis):
        for p in range(players):
            det = r.uniform(-11, 11)
            rate = r.uniform(4.6, 6.1)
            depth = r.uniform(0.08, 0.16)
            vd = r.uniform(0.08, 0.22)
            mm = np.full(n, m + det / 100.0)
            if glide_from is not None:
                g0 = glide_from[k] if hasattr(glide_from, "__len__") else glide_from
                mm += (g0 - m) * np.exp(-t / (glide_t / 3))
            mm -= 0.25 * np.exp(-t / r.uniform(0.02, 0.05))          # bow attack scoop
            ramp = np.clip((t - vd) / 0.3, 0, 1)
            mm += depth * ramp * np.sin(TAU * rate * t + r.uniform(0, 6))
            f = midi_hz(mm)
            y += osc_saw(f, (0.17 * p + 0.31 * k) % 1.0)
    y /= (len(midis) * players) ** 0.5
    if stab:
        fc = 900 + 5200 * bright * np.exp(-t / 0.09)
        amp = env_adsr(n, nd, a=0.008, d=0.12, s=0.45, r=release)
    else:
        fc = np.full(n, 2600 + 2600 * bright) * (0.75 + 0.25 * np.minimum(t / max(attack, 0.01), 1))
        amp = env_adsr(n, nd, a=attack, d=0.4, s=0.88, r=release)
    y = ladder(y * 0.7, fc, 0.05, 1.0)
    y = filt(y, "peak", 420, 1.0, 2.0)
    y = filt(y, "peak", 1300, 1.2, -2.0)
    y = filt(y, "peak", 2900, 1.4, 2.0)
    y = filt(y, "highshelf", 6500, 0.7, -5.0)
    y = butter(y, "high", 160, order=2)
    return _tail(y * amp * vel)


def strings_rip(m_from, m_to, dur, vel=1.0, seed=0, players=6, voices=(0, 12)):
    """The disco 'rip': a fast upward glissando (curved, accelerating) that crescendos into the downbeat.
    voices: octave doublings relative to the path."""
    n = int((dur + 0.06) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / dur, 0, 1)
    path = m_from + (m_to - m_from) * (u ** 1.7)
    r = _rng(seed)
    y = np.zeros(n)
    for v in voices:
        for p in range(players):
            mm = path + v + r.uniform(-0.12, 0.12) + 0.08 * np.sin(TAU * r.uniform(5, 6.5) * t + r.uniform(0, 6))
            y += osc_saw(midi_hz(mm), (0.21 * p + 0.4 * v / 12) % 1.0)
    y /= (len(voices) * players) ** 0.5
    fc = 1500 + 4500 * u ** 1.5
    y = ladder(y * 0.7, fc, 0.05, 1.0)
    y = filt(y, "peak", 2900, 1.4, 1.5)
    y = filt(y, "highshelf", 6500, 0.7, -5.0)
    y = butter(y, "high", 200, order=2)
    amp = (0.15 + 0.85 * u ** 1.4) * np.minimum(t / 0.02, 1)
    amp *= np.where(t > dur, np.exp(-(t - dur) / 0.015), 1.0)
    return _tail(y * amp * vel)


# ============================================================================ ANALOG MONO LEAD
def moog_lead(midi, dur, vel=1.0, glide=None, vib=0.0, bright=1.0, seed=0, glide_t=0.055, res=0.32):
    """Three-oscillator analog lead: saw + saw (+7 c) + square an octave down, a ladder filter with a snappy
    contour, portamento and a slow analog drift. Round and vocal, not fizzy."""
    n = int((dur + 0.14) * SR)
    nd = int(dur * SR)
    f = pitch_curve(midi, n, glide_from=glide, glide_t=glide_t, vib=vib, vib_delay=0.17, vib_rate=5.3)
    t = np.arange(n) / SR
    f = f * (1 + 0.0009 * np.sin(TAU * 0.37 * t + seed))
    y = 0.42 * osc_saw(f, 0.11) + 0.34 * osc_saw(f * 2 ** (7 / 1200), 0.53) + \
        0.38 * osc_pulse(f * 0.5, np.full(n, 0.5), 0.77)
    fc = 520 + 2600 * bright * vel * np.exp(-t / 0.13) + 900 * bright
    y = ladder(y, fc, res, 1.7)
    amp = env_adsr(n, nd, a=0.003, d=0.2, s=0.72, r=0.07)
    return _tail(y * amp * vel)


def synth_brass(midis, dur, vel=1.0, seed=0, bright=1.0):
    """Vintage poly 'brass' stab (Prophet/OB style): two detuned saws per note, a filter that swells open over
    40 ms then settles. Used for V3's answering chords."""
    n = int((dur + 0.18) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, m in enumerate(midis):
        f = np.full(n, midi_hz(m))
        y += osc_saw(f * 2 ** (5 / 1200), 0.1 + 0.2 * k) + osc_saw(f * 2 ** (-6 / 1200), 0.6 + 0.13 * k)
    y /= len(midis) ** 0.5 * 2
    sw = np.minimum(t / 0.045, 1.0)
    fc = 500 + 2600 * bright * (sw * np.exp(-np.maximum(t - 0.045, 0) / 0.25) * 0.6 + 0.4 * sw)
    y = ladder(y, fc, 0.18, 1.3)
    amp = env_adsr(n, nd, a=0.012, d=0.25, s=0.75, r=0.12)
    return _tail(y * amp * vel)


# ============================================================================ HEARTBEAT
def heartbeat(vel=1.0, f=54.0, dec=0.075, length=0.32, knock=0.35, seed=0):
    """One heart sound (lub or dub): a muffled low sine thump with a slight pitch fall and a soft 'knock'
    around 110-140 Hz; gently saturated so the 2nd harmonic reads on small speakers."""
    n = int(length * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.35 * np.exp(-t / 0.02))
    body = np.sin(TAU * np.cumsum(fr) / SR)
    env = np.minimum(t / 0.006, 1) * np.exp(-t / dec)
    kn = np.sin(TAU * 2.3 * f * t + 0.5) * np.exp(-t / (dec * 0.45)) * knock
    y = softclip((body + kn) * env * 1.8, 1.0)
    y = onepole_lp(y, 420)
    return _tail(_norm(y) * vel, 15)


# ============================================================================ SIREN VOICE
def siren_voice(notes, vel=1.0, glide=0.035, seed=0, bright=1.0, vib=0.06):
    """notes: list of (t_rel, dur, midi) segments that are joined into one continuous voice: the pitch glides
    between them like a two-tone siren switching (35 ms), but the tone is a rounded horn (pulse + triangle
    through a formant band-pass), filtered and soft. Returns mono."""
    end = max(a + d for a, d, _ in notes)
    n = int((end + 0.25) * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(notes[0][2]))
    gate = np.zeros(n)
    prev = notes[0][2]
    for a, d, mm in notes:
        i0, i1 = int(a * SR), int((a + d) * SR)
        seg = np.arange(n - i0) / SR
        m[i0:] = mm + (prev - mm) * np.exp(-seg / (glide / 3))
        gate[i0:i1] = 1.0
        prev = mm
    m += vib * np.sin(TAU * 5.6 * t + seed)
    f = midi_hz(m)
    y = 0.55 * osc_pulse(f, np.full(n, 0.38), 0.2) + 0.6 * osc_tri(f, 0.4)
    y = svf_tv(y, np.full(n, 1150.0 * bright), 1.1, 1) * 1.4 + 0.35 * y
    y = ladder(y, np.full(n, 2600.0 * bright), 0.1, 1.2)
    g = onepole_lp(gate, 40.0)
    return _tail(y * g * vel)


# ============================================================================ PLUCKS / MALLETS
def bell_pluck(midi, dur, vel=1.0, seed=0, bright=1.0):
    """V2's hypnotic voice: a soft FM-bell + square pluck hybrid (dark mallet, glassy tail). Mono."""
    n = int((dur + 0.45) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    idx = 0.4 + 2.0 * bright * np.exp(-t / 0.05)
    fm = np.sin(TAU * f * t + idx * np.sin(TAU * 3.0 * f * t + 0.3))
    sq = osc_pulse(np.full(n, f), np.full(n, 0.5), 0.25)
    sq = ladder(sq, 400 + 3000 * bright * np.exp(-t / 0.06), 0.2, 1.2)
    y = 0.6 * fm * np.exp(-t / 0.5) + 0.55 * sq * np.exp(-t / 0.16)
    amp = np.minimum(t / 0.0015, 1) * np.where(np.arange(n) < nd, 1.0, np.exp(-(t - dur) / 0.08))
    return _tail(y * amp * vel)


# ============================================================================ VCSL wrappers
def conga(vel=1.0, idx=0, kind="conga", hp=80):
    y = S.hit(kind, idx, 1.0, length=0.45, decay=0.14)
    y = butter(y, "high", hp)
    return _norm(y) * vel


def cowbell(vel=1.0, idx=0, pitch=0.0):
    y = S.hit("cowbell", idx, 1.0, length=0.25, decay=0.06, pitch=pitch)
    y = butter(butter(y, "high", 500), "low", 7000)
    return _norm(y) * vel


def harp(midi, dur, vel=1.0, seed=0):
    y = S.harp(midi, 1.0, length=max(dur, 0.05), release=0.12)
    # level by the RMS of the pluck (the VCSL zones differ by up to 6 dB in peak-normalised loudness)
    r = np.sqrt(np.mean(y[: int(0.12 * SR)] ** 2)) + 1e-9
    y = y * (0.22 / r)
    return y * vel


def clav(midi, dur, vel=1.0, seed=0, layer=2):
    y = S.tx(midi, 1.0, length=max(dur, 0.04), patch="Clavisynth", layer=layer, release=0.02)
    return _norm(y) * vel


def syndrum(vel=1.0, f0=420.0, f1=120.0, sweep=0.09, dec=0.16, seed=0):
    """The 1970s disco 'Syndrum' tom: a sine whose pitch falls fast (the 'pew'), a soft stick noise on top."""
    n = int((dec * 4) * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (sweep / 3))
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / dec) * np.minimum(t / 0.0008, 1)
    nz = butter(_rng(seed).standard_normal(n), "band", [500, 3500]) * np.exp(-t / 0.008)
    y = softclip(y * 1.2 + 0.15 * _norm(nz), 1.0)
    return _tail(_norm(y) * vel)
