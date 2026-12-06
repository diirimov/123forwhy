import os
"""
THE VAMPIRE EPIDEMIC -- 1732 : instruments built for this track (on top of the shared engine).

Real recorded sources (VCSL, CC0) where it matters, physical / modal synthesis elsewhere:

  dulcimer()      modal hammered dulcimer: 3 detuned strings per course, stiff-string partials,
                  two-stage (prompt / aftersound) decay, felt-on-wire hammer, soundboard body
  lute()          English harpsichord, lute stop (VCSL) -- the dry, nasal 'mysterious pluck'
  harp()          folk harp (VCSL) -- low, round plucks
  organ()         pipe organ, manual 3 open + pedal (VCSL), any chord, any length
  violins()       bowed-string waveguide section (shared engine) with a brighter violin body
  heart()         heartbeat 'lub' / 'DUB' drum, tuned to the key
  e_kick()        electronic kick with a heartbeat chest layer
  creak()         coffin-lid creak: stick-slip friction pulses through a wooden-board resonator,
                  its pulse rate GLIDES TO A NOTE so it plays a pitch in the key
  lid_slam()      heavy coffin-lid / wooden impact
  shovel()        spade into earth: metal clank (VCSL anvil, pitched) + dirt crunch + handle thud
  bat_flutter()   leathery wing beats locked to the 32nd-triplet grid, flying across the stereo field
  wind()          night wind whose resonant whistles are tuned to the chord
  church_bell()   distant tubular bell an octave down, with a low hum partial
  riser() impact()
"""
import glob, os
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy import signal
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, pink, adsr, resample_play, rng, onepole_lp
import samples as S
import instruments as I

V = S.VCSL
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def _st(x):
    return x if x.ndim == 2 else np.stack([x, x], 1)


# =========================================================================== hammered dulcimer (modal)
_dcache = {}


def _dulcimer_core(midi, vel, bright, length, rr):
    f0 = float(mtof(midi))
    n = int(length * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(int(midi * 100 + rr * 7 + vel * 10))
    B = 0.00012 * (f0 / 300) ** 0.5                     # stiffness of the wire
    p = 0.115                                             # hammer strike point
    fc = 1800 + 4200 * vel * bright                       # hammer brightness (harder blow = brighter)
    tau1 = 1.15 * (196.0 / f0) ** 0.35                     # fundamental decay
    out = np.zeros((n, 2))
    detunes = [-2.6, 0.4, 3.1]                            # cents: the course is never perfectly in tune
    pans = [-0.35, 0.0, 0.35]
    for j, dc in enumerate(detunes):
        dc += r.normal(0, 0.6)
        y = np.zeros(n)
        k = 1
        while True:
            fk = k * f0 * np.sqrt(1 + B * k * k) * 2 ** (dc / 1200)
            if fk > 15000 or k > 34:
                break
            a = abs(np.sin(np.pi * k * p)) / k ** 0.55 / (1 + (fk / fc) ** 2)
            tk = tau1 / (1 + fk / 2600 + (fk / 7000) ** 2)
            # prompt sound + aftersound (coupled strings): fast drop then slow ring
            env = 0.62 * np.exp(-t / (tk * 0.28)) + 0.38 * np.exp(-t / tk)
            y += a * np.sin(2 * np.pi * fk * t + r.uniform(0, 2 * np.pi)) * env
            k += 1
        th = (pans[j] + 1) * np.pi / 4
        out[:, 0] += y * np.cos(th); out[:, 1] += y * np.sin(th)
    # hammer: felt-on-wire 'tik' + small wooden thump
    m = min(n, int(0.03 * SR))
    tt = t[:m]
    ham = bp(r.standard_normal(m), 2600 + 2000 * vel, 0.9) * np.exp(-tt / 0.0025) * 0.35 * vel * bright
    ham += np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.008) * 0.12
    out[:m] += ham[:, None]
    # soundboard
    for f, g, q in [(260, 3.0, 1.6), (520, 2.0, 2.0), (1150, 2.5, 1.8), (2400, 1.5, 1.5)]:
        out = peq(out, f, g, q)
    out = hp(out, 110)
    a = int(0.0015 * SR)
    out[:a] *= np.linspace(0, 1, a)[:, None]
    return out / (np.abs(out).max() + 1e-9)


def dulcimer(midi, vel=1.0, bright=1.0, length=1.4, damp=None):
    """one struck course. damp: seconds until the player's hand mutes it (None = ring)"""
    key = (round(midi * 4) / 4, round(vel * 4) / 4, round(bright * 4) / 4, round(length, 1), rng().integers(3))
    if key not in _dcache:
        _dcache[key] = _dulcimer_core(key[0], max(0.25, key[1]), key[2], key[3], key[4])
    y = _dcache[key].copy()
    if damp is not None:
        i = int(damp * SR); R = int(0.06 * SR)
        if i + R < len(y):
            y[i:i + R] *= np.linspace(1, 0, R)[:, None] ** 2
            y[i + R:] = 0
    return y * vel * 0.32


def dulcimer_roll(midi, dur, vel=1.0, rate=None, s16=0.1119):
    """tremolo (two-hammer roll) on one course -- the cimbalom shimmer"""
    rate = rate or 1 / (s16 / 2)
    n = int((dur + 1.0) * SR)
    out = np.zeros((n, 2))
    k = int(dur * rate)
    for i in range(k):
        v = vel * (0.55 + 0.45 * (i % 2 == 0)) * (0.8 + 0.2 * i / max(1, k))
        y = dulcimer(midi, v, 0.8, length=0.9)
        j = int(i / rate * SR)
        m = min(len(y), n - j)
        out[j:j + m] += y[:m]
    return out


# =========================================================================== sampled plucks
_P = {}


def _pitched(name):
    if name not in _P:
        C = "Chordophones/"
        if name == "lute":
            _P[name] = S.Pitched("vamp_lute", {"lute": C + "Zithers/Harpsichord, English/Sustains/Lute/*_rr1.wav"},
                                 28, 2200, octave_fix=12)
        elif name == "harp":
            _P[name] = S.Pitched("vamp_harp", {"v3": C + "Composite Chordophones/Folk Harp/*_v3_RR1.wav",
                                               "v2": C + "Composite Chordophones/Folk Harp/*_v2_RR1.wav"},
                                 30, 2000, octave_fix=12)
    return _P[name]


def _play_zone(P, art, midi, dur, vel, release, gain):
    z = P.pick(art, midi)
    x = P.audio(z)
    ratio = mtof(midi) / z["f0"]
    n = int((dur + release) * SR)
    y = resample_play(x, ratio, n_out=n)
    y = y / (z["peak"] + 1e-9) * gain * vel
    R = int(release * SR)
    if R > 1:
        y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return y


def lute(midi, dur, vel=1.0, release=0.07):
    return _play_zone(_pitched("lute"), "lute", midi, dur, vel, release, 0.3)


def harp(midi, dur, vel=1.0, release=0.12, layer="v3"):
    return _play_zone(_pitched("harp"), layer, midi, dur, vel, release, 0.3)


# =========================================================================== pipe organ
_org = {}


def _organ_bank(kind):
    if kind not in _org:
        sub = "Loud" if kind == "man" else "Loud Pedal"
        zs = []
        for p in sorted(glob.glob(os.path.join(V, f"Aerophones/Edge-blown Aerophones/Pipe Organ/{sub}/*.wav"))):
            m = __import__("re").search(r"_([A-G]#?)(\d)\.wav$", p)
            midi = 12 * (int(m.group(2)) + 1) + PC[m.group(1)]
            zs.append((midi, p))
        _org[kind] = sorted(zs)
    return _org[kind]


_org_audio = {}


def _organ_src(p):
    if p not in _org_audio:
        x = S.load(p, mono=False)
        x = S.onset_trim(x, 0.01, pre=0.005)
        _org_audio[p] = x / (np.abs(x).max() + 1e-9) * 0.5
    return _org_audio[p]


def organ_note(midi, dur, vel=1.0, kind="man", release=0.35, attack=0.0, skip=0.0):
    bank = _organ_bank(kind)
    d = [abs(m - midi) for m, _ in bank]
    m0, p = bank[int(np.argmin(d))]
    x = _organ_src(p)
    if skip > 0:                       # start after the pipe has spoken: instant, punchy organ
        x = x[int(skip * SR):]
    ratio = 2 ** ((midi - m0) / 12)
    n = int((dur + release) * SR)
    y = np.stack([resample_play(x[:, c], ratio, n_out=n) for c in range(2)], 1)
    R = int(release * SR)
    env = np.ones(n)
    env[-R:] = np.exp(-np.linspace(0, 5, R))
    A = max(int(attack * SR), int(0.004 * SR) if skip > 0 else 0)
    if A > 0:
        env[:A] *= np.linspace(0, 1, A) ** 1.5
    return y * env[:, None] * vel * 0.25


def organ(midis, dur, vel=1.0, pedal=None, release=0.35, attack=0.0, skip=0.0):
    n = int((dur + release) * SR)
    out = np.zeros((n, 2))
    for m in midis:
        y = organ_note(m, dur, vel / np.sqrt(len(midis)) * 1.4, "man", release, attack, skip)
        out[:len(y)] += y[:n]
    if pedal is not None:
        y = organ_note(pedal, dur, vel * 1.1, "ped", release, attack, skip)
        out[:len(y)] += y[:n]
    return out


# =========================================================================== violins
def _violin_body(y):
    y = hp(y, 190)
    y = peq(y, 290, 2.5, 2.0)      # air
    y = peq(y, 470, 2.0, 2.5)      # wood
    y = peq(y, 1000, -2.0, 1.5)
    y = peq(y, 2600, 3.5, 1.3)     # bridge hill
    y = peq(y, 3500, 1.0, 2.0)
    y = peq(y, 4500, -2.5, 1.5)
    return lp(y, 9000)


def violins(notes, total, players=4, vel=1.0, seed=0, spread_c=9, vib=16, accent=0.45, width=0.7, force=0.78, beta=0.14):
    """section of bowed strings; notes [(t, dur, midi, v)] relative to phrase start; stereo"""
    n = int((total + 0.3) * SR)
    out = np.zeros((n, 2))
    pans = np.linspace(-width, width, players) if players > 1 else [0.0]
    for pl in range(players):
        dt = (pl - (players - 1) / 2) * spread_c / max(1, players - 1) * 2
        off = abs(rng().normal(0, 0.006))
        nn = [(t + off, d, m, v * rng().uniform(0.9, 1.0)) for (t, d, m, v) in notes]
        y = I.fiddle(nn, total, vel=vel, detune=dt, seed=seed * 11 + pl, vib=vib, accent=accent, force=force,
                     beta=beta)[:n]
        y = _violin_body(I._fiddle_body(y) * 0.6 + y * 0.4)
        th = (pans[pl] + 1) * np.pi / 4
        out[:len(y), 0] += y * np.cos(th); out[:len(y), 1] += y * np.sin(th)
    return out / np.sqrt(players)


# =========================================================================== heartbeat + kick
def heart(vel=1.0, kind="dub", tune=46.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    if kind == "lub":
        f0, tau, g = tune * 1.4, 0.05, 0.62
    else:
        f0, tau, g = tune, 0.09, 1.0
    f = f0 + f0 * 1.5 * np.exp(-t / 0.016)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) * (1 - np.exp(-t / 0.003))
    body = np.tanh(body * 2.2) / np.tanh(2.2)
    thud = lp(noise(n), 150) * np.exp(-t / 0.028) * 0.8
    knock = np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.028) * 0.3
    valve = bp(noise(n), 650, 1.4) * np.exp(-t / 0.006) * 0.14
    y = lp(body + thud + knock + valve, 1000)
    return y * g * vel


def e_kick(vel=1.0, tune=50.0, decay=0.13, click=1.1):
    k = I.kick(vel=1.0, tune=tune, decay=decay, click=click)
    h = heart(1.0, "dub", tune) * 0.8
    n = max(len(k), len(h))
    y = np.zeros(n)
    y[:len(k)] += k
    y[:len(h)] += h * 0.45
    return y * vel


# =========================================================================== coffin creak
def creak(dur, m_from, m_to, vel=1.0, rough=0.06, seed=None, curve=1.6):
    """stick-slip creak whose pulse rate glides from m_from to m_to (midi) -> it SINGS a note"""
    r = np.random.default_rng(seed if seed is not None else rng().integers(1 << 30))
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    f = mtof(m_from + (m_to - m_from) * (1 - (1 - t) ** curve))
    f = f * (1 + rough * onepole_lp(r.standard_normal(n), 30) * 3)
    ph = np.cumsum(f / SR)
    idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    pulses = np.zeros(n)
    amp = 0.6 + 0.4 * onepole_lp(r.standard_normal(n), 6) * 4
    pulses[idx] = np.clip(amp[idx], 0.1, 1.5) * (1 + r.normal(0, 0.25, len(idx)))
    # each slip: a sharp asymmetric kick
    ker = np.exp(-np.arange(int(0.0025 * SR)) / (0.0005 * SR))
    src = signal.fftconvolve(pulses, ker)[:n]
    # wooden board resonances
    y = (bp(src, 190, 3.0) * 1.0 + bp(src, 430, 5.0) * 0.9 + bp(src, 980, 6.0) * 0.7 +
         bp(src, 1850, 7.0) * 0.45 + bp(src, 3300, 5.0) * 0.2 + lp(src, 400) * 0.6)
    env = np.sin(np.linspace(0, np.pi, n)) ** 0.35
    env *= np.clip(np.linspace(0, 1, n) * 12, 0, 1)
    y = y * env
    return y / (np.abs(y).max() + 1e-9) * vel * 0.5


def lid_slam(vel=1.0):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.25)
    wood = (bp(noise(n), 210, 2.5) * 1.6 + bp(noise(n), 520, 3.0) * 0.8) * np.exp(-t / 0.07)
    crack = hp(noise(n), 1500) * np.exp(-t / 0.012) * 0.5
    rattle = bp(noise(n), 2400, 2.0) * np.exp(-t / 0.05) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))) * 0.2
    y = np.tanh((boom * 1.1 + wood + crack + rattle) * 1.4)
    return y * vel * 0.8


# =========================================================================== shovel
_anvil = []


def shovel(vel=1.0, pitch=-7, dirt=1.0):
    if os.environ.get("VAMP_SHOVEL") == "clean":
        return shovel_clean(vel, pitch, dirt)
    if not _anvil:
        for p in sorted(glob.glob(os.path.join(V, "Idiophones/Struck Idiophones/Anvil/*_v2_*.wav")) +
                        sorted(glob.glob(os.path.join(V, "Idiophones/Struck Idiophones/Anvil/*_v3_*.wav")))):
            _anvil.append(S.onset_trim(S.load(p), 0.02))
    a = _anvil[rng().integers(len(_anvil))]
    m = resample_play(a, 2 ** (pitch / 12))
    n = int(0.5 * SR)
    m = np.pad(m, (0, max(0, n - len(m))))[:n]
    t = np.arange(n) / SR
    m = hp(m, 300) * np.exp(-t / 0.09)                       # a spade rings shorter than an anvil
    m = peq(m, 2200, 3, 1.2)
    # dirt: dense random grains (soil and gravel)
    g = np.zeros(n)
    k = int(0.09 * SR)
    idx = rng().integers(0, k, 260)
    g[idx] = rng().standard_normal(260) * np.exp(-idx / (0.03 * SR))
    grains = bp(g, 2600, 0.8) + bp(g, 900, 1.0) * 0.6
    thud = lp(noise(n), 220) * np.exp(-t / 0.035) * 0.9
    y = m * 0.8 + grains * 1.4 * dirt + thud * dirt
    return y / (np.abs(y).max() + 1e-9) * vel * 0.6


def shovel_clean(vel=1.0, pitch=-7, dirt=1.0):
    """clean-master spade: same hit, same timing, but the metallic anvil ring and the 2.6 kHz gravel
    grains (the scrape) are gone -- a dry earth thump with a soft soil crunch below 1.2 kHz"""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    g = np.zeros(n)
    k = int(0.05 * SR)
    idx = rng().integers(0, k, 120)
    g[idx] = rng().standard_normal(120) * np.exp(-idx / (0.02 * SR))
    soil = lp(bp(g, 650 * 2 ** ((pitch + 7) / 24), 0.9), 1200)
    thud = lp(noise(n), 260) * np.exp(-t / 0.04)
    body = np.sin(2 * np.pi * np.cumsum(110 * 2 ** ((pitch + 7) / 24) * (1 + 0.6 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.05)
    y = thud * 0.9 + body * 0.7 + soil * 0.9 * dirt
    return y / (np.abs(y).max() + 1e-9) * vel * 0.6


# =========================================================================== bat flutter
def bat_flutter(dur, rate, vel=1.0, p0=-0.8, p1=0.8, f_lo=900, f_hi=2600, seed=None):
    """wing beats exactly at `rate` Hz (use the 32nd-triplet grid): down-stroke louder than up-stroke,
    flies across the stereo field with a pitch (Doppler) arc"""
    r = np.random.default_rng(seed if seed is not None else rng().integers(1 << 30))
    n = int((dur + 0.1) * SR)
    out = np.zeros((n, 2))
    k = int(dur * rate)
    L = int(0.04 * SR)
    tt = np.arange(L) / SR
    for i in range(k):
        x = i / max(1, k - 1)
        arc = np.sin(np.pi * x)
        f = f_lo + (f_hi - f_lo) * arc
        down = (i % 2 == 0)
        a = (1.0 if down else 0.55) * (0.35 + 0.65 * arc) * r.uniform(0.85, 1.1)
        src = r.standard_normal(L)
        flap = bp(src, f * r.uniform(0.9, 1.1), 1.6) * np.exp(-tt / 0.009) * (1 - np.exp(-tt / 0.0015))
        whump = lp(src, 350) * np.exp(-tt / 0.012) * 1.6 * (1 if down else 0.3)
        crinkle = hp(src, 4500) * np.exp(-tt / 0.004) * 0.25
        y = (flap + whump + crinkle) * a
        pnv = p0 + (p1 - p0) * x
        th = (pnv + 1) * np.pi / 4
        j = int(i / rate * SR)
        m = min(L, n - j)
        out[j:j + m, 0] += y[:m] * np.cos(th); out[j:j + m, 1] += y[:m] * np.sin(th)
    return out / (np.abs(out).max() + 1e-9) * vel * 0.5


# =========================================================================== night wind (tuned)
def tv_bp(x, fc, q, block=128):
    n = len(x)
    y = np.zeros_like(x)
    zi = None
    for i in range(0, n, block):
        b, a = D._biquad("bp", float(np.mean(fc[i:i + block])), q)
        if zi is None:
            zi = np.zeros(2)
        y[i:i + block], zi = signal.lfilter(b, a, x[i:i + block], zi=zi)
    return y


def wind(dur, midis, vel=1.0, swell="arch", seed=None, gust=0.5):
    """night wind: broadband air + resonant whistles that drift around the chord tones"""
    r = np.random.default_rng(seed if seed is not None else rng().integers(1 << 30))
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    out = np.zeros((n, 2))
    gusts = 0.6 + gust * onepole_lp(r.standard_normal(n), 1.5) * 14
    gusts = np.clip(gusts, 0.15, 1.6)
    air = lp(hp(pink(n), 200), 2500) * 0.12
    for c in range(2):
        y = air * gusts
        for m in midis:
            drift = onepole_lp(r.standard_normal(n), 0.8) * 40
            fc = mtof(m + 0.6 * np.clip(drift, -1, 1)) * np.ones(n)
            y = y + tv_bp(pink(n), fc, 28) * 0.9 * gusts
        out[:, c] = y
    if swell == "arch":
        env = np.sin(np.pi * t) ** 1.2
    elif swell == "up":
        env = t ** 1.8
    elif swell == "down":
        env = (1 - t) ** 1.5
    else:
        env = np.ones(n)
    out *= env[:, None]
    return out / (np.abs(out).max() + 1e-9) * vel * 0.4


# =========================================================================== bells
def _chime(label, dyn="ff"):
    ps = sorted(glob.glob(os.path.join(V, f"Idiophones/Struck Idiophones/Tubular Bells 1/chimes_{label}_{dyn}*_*.wav")))
    if not ps:
        ps = sorted(glob.glob(os.path.join(V, f"Idiophones/Struck Idiophones/Tubular Bells 1/chimes_{label}_*.wav")))
    return S.onset_trim(S.load(ps[0], mono=False), 0.02)


def church_bell(label="D4", shift=-12, vel=1.0, length=5.0, hum_midi=None):
    x = _chime(label)
    rr = 2 ** (shift / 12)
    y = np.stack([resample_play(x[:, c], rr) for c in range(2)], 1)
    n = min(len(y), int(length * SR))
    y = y[:n]
    t = np.arange(n) / SR
    if hum_midi is not None:          # the bell's hum note (an octave under the strike), slow beating
        h = np.sin(2 * np.pi * mtof(hum_midi) * t) * 0.5 + np.sin(2 * np.pi * mtof(hum_midi) * 1.003 * t) * 0.5
        y += (h * np.exp(-t / 2.5) * (1 - np.exp(-t / 0.02)) * 0.25)[:, None]
    y = y / (np.abs(y).max() + 1e-9)
    R = int(0.6 * SR)
    y[-R:] *= np.linspace(1, 0, R)[:, None]
    return y * vel


# =========================================================================== risers / impacts
_cym = {}


def _cym_cresc(which="2s"):
    if which not in _cym:
        p = os.path.join(V, f"Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_{which}.wav")
        _cym[which] = S.onset_trim(S.load(p, mono=False), 0.005)
    return _cym[which]


def riser(dur, vel=1.0, m_end=74, cym=True):
    """ends exactly at `dur`: noise sweep + rising whistle + suspended-cymbal crescendo"""
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    nz = noise(n)
    fc = 300 * (40 ** t ** 1.5)
    sweep = tv_bp(nz, fc, 2.0) * t ** 2
    wh = np.sin(2 * np.pi * np.cumsum(mtof(m_end - 12 + 12 * t ** 1.3)) / SR) * t ** 2.5 * 0.12
    y = _st(sweep * 0.5 + wh)
    y = D.width(np.stack([y[:, 0], np.roll(y[:, 1], 240)], 1), 1.3)
    if cym:
        c = _cym_cresc("2s" if dur < 2.5 else "4s")
        # the crescendo peaks around the nominal length: align its peak with the end
        nom = int((2.0 if dur < 2.5 else 4.0) * SR)
        seg = c[max(0, nom - n):nom]
        seg = np.pad(seg, ((n - len(seg), 0), (0, 0)))
        y = y + seg / (np.abs(seg).max() + 1e-9) * 0.5 * t[:, None] ** 0.5
    y[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))[:, None]
    return y / (np.abs(y).max() + 1e-9) * vel * 0.5


_imp = {}


def impact(vel=1.0, gong=True):
    if "g" not in _imp:
        _imp["g"] = S.onset_trim(S.load(os.path.join(V, "Idiophones/Struck Idiophones/Gong 1/gong_f.wav"), mono=False))
        _imp["c"] = S.onset_trim(S.load(sorted(glob.glob(os.path.join(V, "Idiophones/Struck Idiophones/Clash Cymbals 1/cymbal_crash1_ff*.wav")))[0], mono=False))
        _imp["t"] = S.onset_trim(S.load(sorted(glob.glob(os.path.join(V, "Membranophones/Struck Membranophones/Timpani 1/Hit/Timpani1_Hit_v4_*.wav")))[0], mono=False))
    n = int(3.0 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(33 + 60 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.7)
    out = _st(np.tanh(sub * 1.5) * 0.9)
    tim = _imp["t"][:n]; out[:len(tim)] += tim / np.abs(tim).max() * 0.6
    if gong:
        g = np.stack([resample_play(_imp["g"][:, c], 0.75) for c in range(2)], 1)[:n]
        out[:len(g)] += g / np.abs(g).max() * 0.35
    c = _imp["c"][:n]; out[:len(c)] += hp(c, 400) / np.abs(c).max() * 0.35
    out = lp(out, 12000)
    return out / np.abs(out).max() * vel


# =========================================================================== bass
def bass(midi, dur, vel=1.0, bright=1.0, growl=0.0):
    """bouncing bass: shared physical synth bass + pick + optional gothic 'reese' growl layer"""
    y = I.bass2(midi, dur, vel, bright=bright, release=0.025)
    if growl > 0:
        n = len(y)
        t = np.arange(n) / SR
        f = mtof(midi)
        saw = np.zeros(n)
        for dc in (-14, 0, 13):
            ph = 2 * np.pi * f * 2 ** (dc / 1200) * t + rng().uniform(0, 6)
            s = np.zeros(n)
            for k in range(1, int(min(30, 7000 / f))):
                s += np.sin(k * ph) / k
            saw += s
        g = lp(saw, 650 + 900 * vel, 1.2) * adsr(n, 0.004, 0.08, 0.7, 0.025)
        g = hp(g, 140)
        y = y + np.tanh(g * 1.5) * 0.12 * growl * vel
    return y


def sub_bass(midi, dur, vel=1.0):
    return I.sub(midi, dur, vel, release=0.03)


# =========================================================================== V2 additions
def bass_v2(midi, dur, vel=1.0, slide=0.0, growl=0.6, bright=1.0):
    """rubber bounce bass: the V1 bass with a pitch slide into the note (portamento from `slide` semitones)
    and a mid-range growl so the bounce reads on phone speakers"""
    growl = growl * float(os.environ.get("VAMP_GROWL", "1.0"))
    n = int((dur + 0.025) * SR)
    t = np.arange(n) / SR
    f = mtof(midi) * 2 ** ((slide * np.exp(-t / 0.028)) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    core = np.sin(ph) + 0.25 * np.sin(2 * ph)
    saw = np.zeros(n)
    for k in range(2, int(min(36, 9000 / mtof(midi)))):
        saw += np.sin(k * ph) / k * (-1) ** k
    k_env = np.exp(-t / 0.06)
    dark = lp(saw, 220, 0.9)
    brt = lp(saw, 300 + 1700 * bright * vel, 1.1)
    body = core + 0.9 * (dark + (brt - dark) * k_env)
    env = adsr(n, 0.002, 0.07, 0.75, 0.022)
    y = np.tanh(2.2 * body * env) / np.tanh(2.2)
    if growl > 0:
        g = hp(np.tanh(4 * y), 300)
        g = bp(g, 900, 0.8) * 0.5 + bp(g, 1800, 1.0) * 0.25
        y = y + g * growl * 0.35
    pick = bp(noise(n), 1500, 1.0) * np.exp(-t / 0.005) * 0.12 * vel
    return (y + pick) * vel * 0.5


_wb = []


def coffin_knock(vel=1.0, pitch=-9, body=1.0):
    """knuckles on a coffin lid: woodblock pitched down + hollow box resonance"""
    if not _wb:
        for p in sorted(glob.glob(os.path.join(V, "Idiophones/Struck Idiophones/Woodblock/wood_click_f*.wav")) +
                        sorted(glob.glob(os.path.join(V, "Idiophones/Struck Idiophones/Woodblock/wood_click_mp*.wav")))):
            x = S.onset_trim(S.load(p), 0.02)
            _wb.append(x / (np.abs(x).max() + 1e-9))
    x = _wb[rng().integers(len(_wb))]
    y = resample_play(x, 2 ** (pitch / 12))
    n = int(0.3 * SR)
    y = np.pad(y, (0, max(0, n - len(y))))[:n]
    t = np.arange(n) / SR
    box = (bp(noise(n), 240, 4.0) * 1.2 + bp(noise(n), 520, 5.0) * 0.6) * np.exp(-t / 0.05) * body
    thump = np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.03) * 0.5 * body
    y = y * np.exp(-t / 0.06) + box * 0.5 + thump
    return y / (np.abs(y).max() + 1e-9) * vel * 0.6


_BELL_LABELS = {"C3": 48, "D3": 50, "E3": 52, "F#3": 54, "G#3": 56, "A#3": 58, "C4": 60, "D4": 62, "E4": 64}


def bell_note(midi, vel=1.0, length=2.5):
    """carillon: the tubular bell nearest to `midi`, retuned (bells an octave+ below the lead)"""
    lab = min(_BELL_LABELS, key=lambda k: abs(_BELL_LABELS[k] - midi))
    x = _chime(lab)
    rr = 2 ** ((midi - _BELL_LABELS[lab]) / 12)
    y = np.stack([resample_play(x[:, c], rr) for c in range(2)], 1)
    n = min(len(y), int(length * SR))
    y = y[:n] / (np.abs(y[:n]).max() + 1e-9)
    R = int(0.4 * SR)
    y[-R:] *= np.linspace(1, 0, R)[:, None] ** 2
    return y * vel


def pizz(midi, vel=1.0):
    """violin pizzicato: plucked string (Karplus-Strong-like modal) through the violin body"""
    f0 = float(mtof(midi))
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 18):
        fk = k * f0
        if fk > 12000:
            break
        a = abs(np.sin(np.pi * k * 0.22)) / k ** 0.9
        y += a * np.sin(2 * np.pi * fk * t + rng().uniform(0, 6)) * np.exp(-t / (0.32 / (1 + fk / 1500)))
    y += bp(noise(n), 2500, 1.0) * np.exp(-t / 0.003) * 0.3
    y = peq(peq(peq(hp(y, 200), 290, 3, 2), 2700, 3, 1.3), 1000, -2, 1.5)
    a = int(0.001 * SR)
    y[:a] *= np.linspace(0, 1, a)
    return y / (np.abs(y).max() + 1e-9) * vel * 0.4
