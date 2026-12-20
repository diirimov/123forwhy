"""Instruments written for WHAT SOCIAL ANXIETY FEELS LIKE (the three hook previews).

Synthesised (VCSL has no bowed strings, no guitar, no whistling and no finger snaps):
  * pizz_section  A: a pizzicato string SECTION. Each player is a two-polarisation Karplus-Strong string
                  (two loops a cent apart with different losses, so the decay beats and blooms like a real
                  string), a soft finger excitation shaped by the pluck position, a fingertip 'thup', and a wooden
                  body impulse response (violin or cello: the measured main modes plus dense random wood modes).
                  Players are a few cents and milliseconds apart and spread across the stereo field.
  * whistle_phrase C: human whistling rendered as one continuous breath per phrase: a near-sinusoidal tone
                  (2nd harmonic at about -27 dB), a scoop up into every detached note, portamento between legato
                  notes, a tongued dip between repeated notes, delayed vibrato on held notes, slow pitch drift,
                  breath noise band-passed around the pitch and a little air hiss. No samples, no formants.
  * snap          C: a finger snap: the sharp click of the finger hitting the palm and the short resonance of the
                  cupped hand (1.8-2.4 kHz), each take slightly different.
  * gloss_pluck   B: the glossy detuned pluck: five saws spread +-14 cents and across the stereo field, an octave
                  square for body, a filter that snaps open and closes in about 70 ms, a glassy FM 'ping'.
  * gloss_lead    B: the second melody: a soft three-saw ensemble, legato with portamento and late vibrato.
  * gloss_pad     B: the chord bed: detuned saws per note with a slow auto-pan (subtle stereo movement).
  * funk_bass     C: the elastic funk bass (CATAPLEXY's bass_elastic voice) with finger 'pops' on the octaves and
                  muted dead notes.
  * glock         C: a VCSL glockenspiel (CC0), zones measured at load (labelled an octave low).
  * tick / blip   B: dry electronic ticks for the fast percussion (band-limited, nothing above 11 kHz).
Everything is deterministic (fixed phases, seeded noise).
"""
import numpy as np
from numba import njit
from dsp import SR, midi_hz, butter, filt, onepole_lp, softclip, body_ir, svf_tv
from synthcore import osc_saw, osc_pulse, osc_sine, ladder, env_adsr, pitch_curve
import cp_inst as CP

TAU = 2 * np.pi


def _rng(seed):
    return np.random.default_rng(int(seed) & 0x7FFFFFFF)


def _taper(y, ms=4.0):
    k = min(int(ms * 0.001 * SR), len(y))
    if k > 1:
        w = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        y = y.copy()
        if y.ndim == 1:
            y[-k:] *= w
        else:
            y[-k:] *= w[:, None]
    return y


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-12)


# ============================================================================ PIZZICATO SECTION
@njit(cache=True)
def _ks2(exc, n, L1, f1, loss1, b1, L2, f2, loss2, b2, mix2):
    """Two KS loops (two polarisations) fed by the same excitation, summed."""
    out = np.zeros(n)
    for pol in range(2):
        L = L1 if pol == 0 else L2
        frac = f1 if pol == 0 else f2
        loss = loss1 if pol == 0 else loss2
        bright = b1 if pol == 0 else b2
        g = 1.0 - mix2 if pol == 0 else mix2
        buf = np.zeros(L + 2)
        a = (1.0 - frac) / (1.0 + frac)
        apx = 0.0
        apy = 0.0
        prev = 0.0
        w = 0
        for i in range(n):
            o = buf[w]
            ay = a * o + apx - a * apy
            apx = o
            apy = ay
            lp = loss * (bright * ay + (1.0 - bright) * 0.5 * (ay + prev))
            prev = ay
            x = exc[i] if i < exc.shape[0] else 0.0
            v = x + lp
            buf[w] = v
            out[i] += g * v
            w += 1
            if w >= L:
                w = 0
    return out


def _ks_params(f, bright):
    period = SR / f
    total = period - 0.5 * (1.0 - bright)
    L = int(np.floor(total - 0.1))
    return L, total - L


_BODY_CACHE = {}
BODY_MIX = 0.0   # wood-mode IR share. Measured: any IR share >= 0.15 made single notes lose their fundamental by
                 # 8-18 dB (mode phases cancelling it), so the body is the smooth peaking EQ below
# static body resonances (peaking EQ: Hz, Q, dB) on top of the faint wood-mode IR: the main air and wood modes and
# the bridge hill, smooth enough that no note loses its fundamental
BODY_EQ = {"vln": ((280, 1.4, 3.5), (470, 1.8, 3.0), (560, 2.0, 2.0), (1400, 1.0, -1.5), (2700, 1.0, 3.0),
                   (5500, 0.9, -4.0)),
           "vla": ((235, 1.4, 3.5), (400, 1.8, 2.5), (950, 1.2, 1.0), (2300, 1.0, 2.5), (5000, 0.9, -4.0)),
           "vc": ((100, 1.4, 3.0), (200, 1.6, 3.5), (420, 1.6, 1.5), (1500, 1.0, 2.0), (4000, 0.9, -5.0))}


def _body(kind):
    if kind not in _BODY_CACHE:
        if kind == "vln":
            modes = ((275, 0.014, 0.9), (405, 0.010, 0.5), (465, 0.009, 1.0), (545, 0.008, 0.8), (700, 0.006, 0.4),
                     (1150, 0.004, 0.25))
            emph = lambda f: 1.0 + 1.2 * np.exp(-((np.log(f / 2600.0)) ** 2) / 0.18)   # the bridge hill
            ir = body_ir(17, (), n_rand=70, fmin=200, fmax=7500, decay=(0.0008, 0.0035), emph=emph, length=0.05)
        elif kind == "vla":
            modes = ((230, 0.015, 0.9), (350, 0.011, 0.6), (395, 0.010, 0.9), (470, 0.008, 0.6), (950, 0.005, 0.3))
            emph = lambda f: 1.0 + 0.9 * np.exp(-((np.log(f / 2200.0)) ** 2) / 0.2)
            ir = body_ir(23, (), n_rand=60, fmin=170, fmax=6500, decay=(0.0008, 0.0035), emph=emph, length=0.05)
        else:  # cello
            modes = ((98, 0.025, 0.9), (175, 0.016, 0.7), (205, 0.015, 1.0), (300, 0.010, 0.5), (420, 0.008, 0.4),
                     (700, 0.006, 0.25))
            emph = lambda f: 1.0 + 0.7 * np.exp(-((np.log(f / 1500.0)) ** 2) / 0.25)
            ir = body_ir(29, (), n_rand=60, fmin=90, fmax=5000, decay=(0.001, 0.004), emph=emph, length=0.06)
        # the direct (bridge) path dominates and the wood modes colour it: a raw body IR is so irregular that single
        # notes lost their fundamental by 20-30 dB (0.8-1 kHz on the violin)
        md = ir.copy()
        md[0] = 0.0
        md /= np.sqrt(np.sum(md ** 2)) + 1e-12
        ir = np.zeros_like(md)
        ir[0] = 1.0
        ir += BODY_MIX * md
        _BODY_CACHE[kind] = ir
    return _BODY_CACHE[kind]


def pizz_string(midi, vel=1.0, kind="vln", seed=0, damp=None, length=None, pos=0.22, t60=None):
    """One plucked string of a pizzicato section (mono). damp: seconds after which the player stops the string
    (staccato); None lets it ring. pos: pluck position as a fraction of the string (near the fingerboard)."""
    f = float(midi_hz(midi))
    r = _rng(seed * 131 + int(midi * 10))
    if t60 is None:
        base = {"vln": 0.55, "vla": 0.75, "vc": 1.25}[kind]
        t60 = base * (440.0 / f) ** 0.33 if kind != "vc" else base * (130.0 / f) ** 0.3
    length = length if length is not None else min(1.4, t60 * 1.6 + 0.05)
    n = int(length * SR)
    # soft finger excitation: a raised-cosine displacement over part of the period, with a little noise, through
    # the pluck-position comb, low-passed by velocity (a gentle pluck is round, a hard one bright)
    per = SR / f
    ne = max(int(per * (0.9 - 0.35 * vel)), 8)
    tt = np.linspace(0, 1, ne)
    exc = np.sin(np.pi * tt) ** 2 * (1.0 + 0.25 * r.standard_normal(ne))
    d = max(int(pos * per), 1)
    exc = exc - np.concatenate([np.zeros(d), exc[:-d]])[:ne]
    exc = onepole_lp(np.concatenate([exc, np.zeros(64)]), 1400 + 3600 * vel)
    bright = 0.42 + 0.3 * vel
    L1, fr1 = _ks_params(f, bright)
    L2, fr2 = _ks_params(f * 2 ** (1.3 / 1200), bright * 0.92)
    loss1 = 10 ** (-3.0 / (t60 * f))
    loss2 = 10 ** (-3.0 / (t60 * 0.7 * f))
    y = _ks2(exc.astype(np.float64), n, L1, fr1, loss1, bright, L2, fr2, loss2, bright * 0.92, 0.38)
    # the fingertip 'thup' on the board (short, low, through the body too)
    t = np.arange(n) / SR
    th = butter(r.standard_normal(n), "low", 900) * np.exp(-t / 0.0035) * 0.22 * vel
    y = _norm(y) + th
    if BODY_MIX > 0:
        y = np.convolve(y, _body(kind))[:n]
    for f0, q, g in BODY_EQ[kind]:
        y = filt(y, "peak", f0, q, g)
    if damp is not None:
        nd = int(damp * SR)
        if nd < n:
            y[nd:] *= np.exp(-np.arange(n - nd) / (0.018 * SR))
    y = butter(y, "high", 70 if kind == "vc" else 160)
    y *= np.minimum(t / 0.0008, 1)
    return _taper(_norm(y) * vel, 12)


def pizz_section(midi, vel=1.0, kind="vln", players=4, seed=0, damp=None, spread=0.55, length=None):
    """A section of `players` strings, a few cents and 0-14 ms apart, spread across the field. Stereo."""
    r = _rng(seed * 17 + int(midi) * 3 + {"vln": 0, "vla": 5, "vc": 11}[kind])
    outs = []
    lens = []
    for p in range(players):
        det = r.uniform(-5.0, 5.0) / 100.0 if p else 0.0
        o = 0 if p == 0 else int(r.uniform(0.002, 0.014) * SR)
        v = vel * (1.0 if p == 0 else r.uniform(0.62, 0.82))
        dm = None if damp is None else damp * r.uniform(0.85, 1.15)
        y = pizz_string(midi + det, v, kind, seed=seed * 7 + p * 101, damp=dm, length=length,
                        pos=r.uniform(0.17, 0.28))
        outs.append((o, y, (p / max(players - 1, 1) - 0.5) * 2 * spread if players > 1 else 0.0))
        lens.append(o + len(y))
    n = max(lens)
    st = np.zeros((n, 2))
    for o, y, pan in outs:
        a = (pan + 1) * np.pi / 4
        st[o:o + len(y), 0] += y * np.cos(a)
        st[o:o + len(y), 1] += y * np.sin(a)
    st /= (np.max(np.abs(st)) + 1e-12)
    return _taper(st * vel, 10)


# ============================================================================ WHISTLE
def whistle_phrase(notes, total, seed=0, vib=0.16, scoop=0.55, breath=1.0, bright=1.0):
    """notes: list of dict(t, d, m, v[, leg, fall, chirp]) with t relative to the start of the buffer (s).
    `leg`: glide in from the previous note (portamento) instead of a fresh scooped attack.
    `fall`: semitones the note sags at its end (a let-down). `chirp`: an upward flick into the note.
    Returns a mono buffer of `total` seconds."""
    n = int(total * SR)
    r = _rng(seed + 9001)
    t = np.arange(n) / SR
    m = np.zeros(n)
    amp = np.zeros(n)
    att_noise = np.zeros(n)
    last_m = notes[0]["m"]
    for k, nt in enumerate(notes):
        i0 = int(nt["t"] * SR)
        nd = int(nt["d"] * SR)
        nxt = notes[k + 1] if k + 1 < len(notes) else None
        i_end = min(n, i0 + nd)
        tt = np.arange(i_end - i0) / SR
        leg = nt.get("leg", False)
        # a legato note continues the previous breath only if that note really runs into it; after a gap it
        # keeps its glide but gets a fresh soft attack (an instant 0.72 start after silence is a click)
        joined = k > 0 and abs(notes[k - 1]["t"] + notes[k - 1]["d"] - nt["t"]) < 0.01
        mm = np.full(len(tt), float(nt["m"]))
        if leg:
            gt = 0.045 if abs(nt["m"] - last_m) > 4 else 0.03
            mm += (last_m - nt["m"]) * np.exp(-tt / (gt / 3.0))
        else:
            sc = scoop * (0.7 + 0.6 * r.random()) + nt.get("chirp", 0.0)
            mm -= sc * np.exp(-tt / 0.012)
        if nt["d"] > 0.2:                              # vibrato on held notes, after a short straight start
            rate = 5.7 + 0.5 * r.random()
            ramp = np.clip((tt - 0.12) / 0.2, 0, 1)
            mm += vib * ramp * np.sin(TAU * rate * tt + r.uniform(0, 6.28))
        if nt.get("fall"):
            u = np.clip((tt - nt["d"] * 0.35) / (nt["d"] * 0.65), 0, 1)
            mm -= nt["fall"] * u ** 1.6
        m[i0:i_end] = mm
        # amplitude: soft breath attack, gentle decay through the note, short release (or a tongued dip into a
        # legato neighbour)
        a = np.ones(len(tt))
        att = 0.022 if not (leg and joined) else 0.008
        a *= np.minimum(tt / att, 1) ** 1.5 if not (leg and joined) else (0.72 + 0.28 * np.minimum(tt / att, 1))
        a *= 1.0 - 0.18 * np.clip(tt / max(nt["d"], 0.05), 0, 1)
        rel = 0.03
        if not (nxt and nxt.get("leg") and abs(nxt["t"] - (nt["t"] + nt["d"])) < 0.01):
            a *= np.clip((nt["d"] - tt) / rel, 0, 1) ** 0.8
        if nt.get("fall"):
            a *= 1.0 - 0.6 * np.clip((tt - nt["d"] * 0.5) / (nt["d"] * 0.5), 0, 1)
        amp[i0:i_end] = np.maximum(amp[i0:i_end], a * nt["v"])
        if not leg:
            ch = min(int(0.018 * SR), n - i0)
            att_noise[i0:i0 + ch] += np.exp(-np.arange(ch) / (0.005 * SR)) * nt["v"]
        last_m = nt["m"]
    # hold the pitch through the gaps (the lips keep their shape), so the next attack scoops from nearby
    filled = m.copy()
    cur = notes[0]["m"]
    for i in range(n):
        if amp[i] > 0:
            cur = filled[i]
        else:
            filled[i] = cur
    m = filled
    # slow drift (+-4 cents) and a fast micro-jitter
    drift = np.interp(t, np.linspace(0, total, max(int(total * 7), 2)), r.uniform(-0.04, 0.04, max(int(total * 7), 2)))
    m = m + drift
    f = midi_hz(m)
    ph = TAU * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.045 * np.sin(2 * ph + 0.4) + 0.012 * bright * np.sin(3 * ph + 1.1)
    # breath: noise band-passed around the pitch (the turbulent jet), air hiss, attack puffs
    nz = r.standard_normal(n)
    jet = svf_tv(nz, np.minimum(f, 9000.0), 7.0, 1)
    jet = jet / (np.std(jet) + 1e-9)
    hiss = butter(r.standard_normal(n), "band", [2500, 8500], order=2)
    hiss = hiss / (np.std(hiss) + 1e-9)
    puff = butter(r.standard_normal(n), "band", [900, 4500], order=2) * att_noise
    y = tone * amp + breath * (0.045 * jet * amp + 0.012 * hiss * amp + 0.06 * puff)
    y = butter(y, "low", 9500, order=2)
    y = butter(y, "high", 300, order=2)
    return _taper(y, 20)


# ============================================================================ FINGER SNAP
def snap(vel=1.0, idx=0, tone=0.0):
    r = _rng(700 + idx * 13)
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f0 = 2100.0 * 2 ** ((((idx * 7) % 5) - 2) * 0.035 + tone / 12.0)
    click = butter(r.standard_normal(n), "band", [1600, 9500], order=2) * np.exp(-t / 0.0006)
    slap = butter(r.standard_normal(n), "band", [700, 5200], order=2) * np.exp(-t / 0.004)
    ph = r.uniform(0, 6.28)
    res = np.sin(TAU * f0 * t + ph) * np.exp(-t / 0.0065) + 0.45 * np.sin(TAU * f0 * 1.47 * t + ph * 0.7) * \
        np.exp(-t / 0.004) + 0.3 * np.sin(TAU * 820 * t) * np.exp(-t / 0.005)
    y = 1.4 * _norm(click) + 0.9 * _norm(slap) + 0.75 * res
    y = filt(y, "peak", f0, 2.2, 4.0)
    y = butter(y, "high", 650, order=2)
    y = butter(y, "low", 10500, order=2)
    y *= np.minimum(t / 0.0003, 1)
    return _taper(_norm(y) * vel, 8)


# ============================================================================ B: GLOSS PLUCK / LEAD
def gloss_pluck(midi, dur, vel=1.0, seed=0, bright=1.0, width=0.7, decay=0.17):
    n = int((dur + 0.4) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = float(midi_hz(midi))
    cents = (-14.0, -6.5, 0.0, 6.5, 14.0)
    pans = (-1.0, -0.5, 0.0, 0.5, 1.0)
    st = np.zeros((n, 2))
    for k, (c, p) in enumerate(zip(cents, pans)):
        s = osc_saw(np.full(n, f * 2 ** (c / 1200)), (0.13 + 0.29 * k) % 1.0)
        a = (p * width + 1) * np.pi / 4
        st[:, 0] += s * np.cos(a)
        st[:, 1] += s * np.sin(a)
    sub = osc_pulse(np.full(n, f / 2), np.full(n, 0.5), 0.1) * 0.35
    st += sub[:, None] * 0.22
    fc = 650 + 5600 * bright * vel * np.exp(-t / 0.07) + 450 * bright
    for ch in range(2):
        st[:, ch] = ladder(st[:, ch] / 3.0, fc, 0.22, 1.25)
    ping = np.sin(TAU * f * 2 * t + 1.1 * np.sin(TAU * f * 3 * t)) * np.exp(-t / 0.05) * 0.28 * bright
    st += ping[:, None]
    env = np.minimum(t / 0.0015, 1) * (0.22 + 0.78 * np.exp(-t / decay))
    env *= np.where(np.arange(n) < nd, 1.0, np.exp(-(t - dur) / 0.07))
    st *= env[:, None]
    return _taper(st * vel / (np.max(np.abs(st)) + 1e-9), 6)


def gloss_lead(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0, bright=1.0, width=0.5):
    n = int((dur + 0.25) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=0.07, vib=vib, vib_delay=0.22, vib_rate=5.4)
    st = np.zeros((n, 2))
    for k, (c, p) in enumerate(((-9.0, -1.0), (0.0, 0.0), (9.0, 1.0))):
        s = osc_saw(f * 2 ** (c / 1200), (0.21 + 0.37 * k) % 1.0)
        a = (p * width + 1) * np.pi / 4
        st[:, 0] += s * np.cos(a)
        st[:, 1] += s * np.sin(a)
    tri = osc_sine(f, 0.0) * 0.5
    st += tri[:, None]
    fc = 1500 * bright + 900 * np.exp(-t / 0.25) + 300 * vel
    for ch in range(2):
        st[:, ch] = ladder(st[:, ch] / 2.5, fc, 0.18, 1.2)
    amp = env_adsr(n, nd, a=0.03 if glide is None else 0.01, d=0.3, s=0.8, r=0.16)
    st *= amp[:, None]
    return _taper(st * vel, 6)


def gloss_pad(midis, dur, vel=1.0, cutoff=1400.0, attack=0.04, release=0.35, width=0.8, drift=0.35, seed=0):
    """B: the glossy chord bed. Per note five saws (+-12 cents) spread across the field; the whole chord sways
    slowly left-right (drift: depth of a 0.29 Hz auto-pan, a different phase per note) - the 'subtle stereo
    movement'. A gentle ladder, soft attack so it pumps nicely under the sidechain."""
    n = int((dur + release + 0.1) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    st = np.zeros((n, 2))
    cents = (-12.0, -5.0, 0.0, 5.0, 12.0)
    pans = (-1.0, -0.5, 0.0, 0.5, 1.0)
    for k, m in enumerate(midis):
        f = float(midi_hz(m))
        lfo = drift * np.sin(TAU * 0.29 * t + 1.7 * k + 0.9 * seed)
        for j, (c, p) in enumerate(zip(cents, pans)):
            sw = osc_saw(np.full(n, f * 2 ** (c / 1200)), (0.17 * j + 0.31 * k + 0.07 * seed) % 1.0)
            a = (np.clip(p * width + lfo, -1, 1) + 1) * np.pi / 4
            st[:, 0] += sw * np.cos(a)
            st[:, 1] += sw * np.sin(a)
    st /= len(midis) * len(cents) ** 0.5
    fc = cutoff * (1 + 0.15 * np.sin(TAU * 0.23 * t + seed))
    for ch in range(2):
        st[:, ch] = ladder(st[:, ch], fc, 0.12, 1.05)
    amp = env_adsr(n, nd, a=attack, d=0.4, s=0.8, r=release)
    st *= amp[:, None]
    return _taper(st * vel, 6)


def tick(vel=1.0, idx=0, f0=6500.0, dec=0.012):
    r = _rng(4400 + idx)
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    y = butter(r.standard_normal(n), "band", [f0 * 0.75, min(f0 * 1.6, 11000)], order=2) * np.exp(-t / dec)
    return _taper(_norm(y) * vel, 3)


def blip(midi, vel=1.0, dec=0.05):
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    f = float(midi_hz(midi))
    y = np.sin(TAU * f * t + 0.8 * np.sin(TAU * 2 * f * t) * np.exp(-t / 0.01)) * np.exp(-t / dec)
    y *= np.minimum(t / 0.0006, 1)
    return _taper(y * vel, 4)


# ============================================================================ C: GLOCKENSPIEL (VCSL, CC0)
GLOCK = "Idiophones/Struck Idiophones/Glockenspiel/glock_loud_*_01.wav"


def _glock_zones():
    global _GZ
    try:
        return _GZ
    except NameError:
        # VCSL labels the glockenspiel an octave below its sounding pitch (label C5 sounds C6 = MIDI 84):
        # measured on every zone at load (cp_inst.zones refines the pitch to within +-0.8 semitone)
        _GZ = CP.zones(GLOCK, r"glock_loud_([A-G]#?)(\d)_", shift=12, lo=60, hi=110, measure=True)
        return _GZ


def glock(midi, dur=0.5, vel=1.0, release=0.2):
    """A soft glockenspiel note (VCSL loud zones, repitched to the nearest measured zone), low-passed so the
    bar's shimmer never pierces on a phone."""
    y = CP._play(_glock_zones(), midi, vel, dur, release)
    y = butter(y, "low", 9000, order=2)
    return _taper(y, 10)


# ============================================================================ C: FUNK BASS
def funk_bass(midi, dur, vel=1.0, glide=None, pop=False, dead=False, bend=0.0, seed=0):
    if dead:
        y = CP.bass_elastic(midi, 0.045, vel * 0.55, bright=0.35, seed=seed)
        n = len(y)
        t = np.arange(n) / SR
        r = _rng(seed + int(midi))
        y = y + butter(r.standard_normal(n), "band", [300, 1600], order=2) * np.exp(-t / 0.006) * 0.25 * vel
        return _taper(y, 6)
    y = CP.bass_elastic(midi, dur, vel, glide=glide, boing=0.0, bend=bend, bright=1.35 if pop else 0.85, seed=seed)
    if pop:
        n = len(y)
        t = np.arange(n) / SR
        r = _rng(seed + 31 + int(midi))
        y = y + butter(r.standard_normal(n), "band", [1500, 4200], order=2) * np.exp(-t / 0.004) * 0.18 * vel
    return y
