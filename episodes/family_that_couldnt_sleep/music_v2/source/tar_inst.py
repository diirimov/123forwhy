"""
THE FAMILY THAT COULDN'T SLEEP -- the Italian tarantella palette, built on the shared engine
(dsp.py, instruments.py, yf_inst.py, samples.py).

  mandolin()        Neapolitan mandolin: two steel strings per course (slightly detuned, picked a few ms
                    apart), modal synthesis with a plectrum spectrum, frequency-dependent decay, a short
                    pick click and the bowl-back body.  Long notes use the tempo-locked TREMOLO (sextuplet
                    16ths = 13.6 Hz at 136 BPM, alternating down/up strokes) -- the sound of Italy.
                    All partials are harmonic (stretched by a tiny steel inharmonicity), so it can't 'grind'.
  accordion()       piano accordion with an Italian MUSETTE register: three 8' reeds tuned -13 / 0 / +13
                    cents (the wet beating), optional 16' bassoon reed and 4' piccolo reed, reed-chamber
                    formants and bellows pressure.  Used for rhythmic 'pa-pa' stabs and melodic calls.
  violins()         a small dramatic section on the de-gritted waveguide fiddle (yf_inst.violin): detuned,
                    spread in time and pan; optional bowed tremolo.
  tamb()            tamburello (VCSL tambourines, CC0): down/up strokes, accent hits, jingle shakes, rolls.
  castanets()       wooden clack (modal, clean), with the 'ria' roll.
  clock()           a clock escapement TUNED TO THE KEY: 'tick' rings on A, 'tock' on D.  A short metal
                    pallet click into a wooden case.  Musical, never harsh.
  bell_far()        distant church bell from the VCSL tubular bells (darkened; the hall does the distance).
  club_kick()       deep, punchy electronic kick with a long sub bloom (the house kick + a tuned sub tail).
  boom()            low impact under section downbeats.
"""
import glob, os
import numpy as np
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, adsr, resample_play
import samples as S
import instruments as I
import yf_inst as Y

BPM = 140.0
TREM_HZ = BPM / 60 * 6            # sextuplet 16ths: 14.0 Hz at 140 BPM, locked to the grid
MANDO = dict(hf=0.5e-6, k_extra=0.1, click=0.6, fc0=1800, fc1=3000, carry=0.45, nmax_hz=9000)


def _r(seed):
    return np.random.default_rng(int(seed) % (2 ** 31))


# =========================================================================== MANDOLIN
def _string(f0, n, strokes, seed, beta=0.13, bright=1.0, decay=1.0, stop=None):
    """one steel string, phase-continuous, re-excited by every pick stroke (so a tremolo never cancels itself).
    strokes: [(t, vel, up)].  Partial amplitudes come from the plectrum position (varies a little per stroke)
    and the stroke's velocity; each partial decays at its own rate; a new stroke resets the amplitude (with a
    little of the old vibration carried over).  stop: time (s) the finger releases the string."""
    r = _r(seed)
    t = np.arange(n) / SR
    B = 0.00006
    nmax = int(min(36, MANDO['nmax_hz'] / f0))
    tau0 = 1.25 * decay * (300.0 / f0) ** 0.45
    st = np.array([s[0] for s in strokes])
    seg = np.clip(np.searchsorted(st, t, side="right") - 1, 0, len(st) - 1)
    tloc = t - st[seg]
    pre = t < st[0]
    y = np.zeros(n)
    for k in range(1, nmax + 1):
        fk = k * f0 * np.sqrt(1 + B * k * k)
        if fk > 12500:
            break
        inv_tau = 1.0 / tau0 + MANDO['hf'] * fk * fk + MANDO['k_extra'] * (k > 1)
        A = np.zeros(len(st))
        carry = 0.0
        for j, (ts, v, up) in enumerate(strokes):
            b = beta * r.uniform(0.88, 1.12) * (1.15 if up else 1.0)
            fc = (MANDO['fc0'] + MANDO['fc1'] * v) * bright * (0.9 if up else 1.0)
            ex = abs(np.sin(np.pi * k * b)) / k ** 0.92 / (1.0 + (fk / fc) ** 2) * v
            if j > 0:
                carry = A[j - 1] * np.exp(-(ts - st[j - 1]) * inv_tau)
            A[j] = np.sqrt(ex * ex + (MANDO['carry'] * carry) ** 2)
        if A.max() < 1e-4:
            continue
        env = A[seg] * np.exp(-tloc * inv_tau)
        env[pre] = 0.0
        y += env * np.sin(2 * np.pi * fk * t + r.uniform(0, 0.5))
    # each stroke takes ~0.7 ms to leave the string: smooth the re-excitation steps (no clicks)
    if stop is not None:
        L = int(stop * SR)
        if L < n:
            y[L:] *= np.exp(-np.arange(n - L) / (0.035 * SR))
    return y


def _mando_body(y):
    y = hp(y, 140)
    y = peq(y, 200, 3.0, 2.2)          # bowl air
    y = peq(y, 420, 2.5, 2.0)          # top plate
    y = peq(y, 850, -2.0, 1.6)         # de-box
    y = peq(y, 1500, 1.5, 1.8)
    y = peq(y, 2400, 1.0, 1.3)         # steel presence that reads on phones ...
    y = peq(y, 4500, -3.0, 1.0)        # ... without the fizz (keeps the grit check clean)
    y = lp(y, 6500)
    return y


def _pick_clicks(n, strokes, seed):
    r = _r(seed)
    out = np.zeros(n)
    k = int(0.006 * SR); tt = np.arange(k) / SR
    for (ts, v, up) in strokes:
        i = int(ts * SR)
        if i >= n:
            continue
        c = bp(r.standard_normal(k), 3200 if not up else 3600, 0.8) * np.exp(-tt / 0.0011) * 0.09 * (0.5 + v) * MANDO['click']
        c += np.sin(2 * np.pi * 230 * tt) * np.exp(-tt / 0.004) * 0.05 * v
        m = min(k, n - i)
        out[i:i + m] += c[:m]
    return out


def mandolin(midi, dur, vel=1.0, trem=None, seed=0, bright=1.0, ring=0.16, decay=1.0, trem_cresc=0.0,
             chord=None, trem_hz=None):
    """one mandolin note (or a double-stop with chord=[midi, ...]).  trem: None = auto (tremolo when the note is
    longer than ~0.36 s), True / False to force.  Returns mono."""
    r = _r(seed * 7919 + int(midi * 13))
    notes = chord if chord else [midi]
    if trem is None:
        trem = dur > 0.36
    n = int((dur + ring + 0.05) * SR)
    strokes = [(0.0, vel, False)]
    if trem:
        P = 1.0 / (trem_hz or TREM_HZ)
        k, t = 1, P
        while t < dur - 0.03:
            up = (k % 2 == 1)
            v = vel * (0.80 if up else 0.95) * r.uniform(0.92, 1.06) * (1.0 + trem_cresc * t / max(dur, 1e-3))
            strokes.append((t + r.normal(0, 0.0022), v, up))
            k += 1; t += P
    out = np.zeros(n)
    for j, m in enumerate(notes):
        f0 = float(mtof(m))
        dc = r.uniform(1.2, 3.2)
        off = r.uniform(0.0012, 0.0035) + j * 0.006
        s1 = _string(f0 * 2 ** (-dc / 2400), n, strokes, seed * 31 + j * 5 + 1, bright=bright, decay=decay, stop=dur)
        s2 = _string(f0 * 2 ** (dc / 2400), n, [(t + off, v * 0.9, u) for t, v, u in strokes],
                     seed * 31 + j * 5 + 2, beta=0.15, bright=bright, decay=decay, stop=dur + off)
        out += (s1 + 0.9 * s2) * (1 - 0.08 * j)
    out += _pick_clicks(n, strokes, seed + 5)
    a = int(0.0006 * SR); out[:a] *= np.linspace(0, 1, a)
    return _mando_body(out) * 0.55


# =========================================================================== ACCORDION (musette)
def _reed(f, n, seed, bright=1.0, press=None):
    r = _r(seed)
    t = np.arange(n) / SR
    y = np.zeros(n)
    nmax = int(min(40, 9000 / f))
    # tiny pitch instability of a reed under bellows pressure
    drift = D.onepole_lp(r.standard_normal(n), 1.5)
    drift = drift / (np.abs(drift).max() + 1e-9) * 1.5
    fi = f * 2 ** (drift / 1200)
    ph = 2 * np.pi * np.cumsum(fi) / SR + r.uniform(0, 6)
    for k in range(1, nmax + 1):
        fk = k * f
        a = 1.0 / k ** 0.95
        a *= 1.0 / (1.0 + (fk / (3200 * bright)) ** 2)
        if k % 2 == 0:
            a *= 0.78                       # a free reed is slightly odd-heavy
        y += a * np.sin(k * ph)
    return y


def accordion(midis, dur, vel=1.0, register="musette", seed=0, attack=None, release=0.045, bright=1.0,
              swell=0.0):
    """midis: one note or a chord (list).  register: 'musette' (3 reeds, wet), 'dry' (1 reed + 16'),
    'bandoneon' (8' + 16', darker), 'master' (16' + musette + 4').  Returns mono."""
    if np.isscalar(midis):
        midis = [midis]
    r = _r(seed)
    n = int((dur + release + 0.01) * SR)
    t = np.arange(n) / SR
    reeds = {"musette": [(0, -13, 1.0), (0, 0, 1.0), (0, 13, 0.9)],
             "dry": [(0, 0, 1.0), (-12, 0, 0.55)],
             "bandoneon": [(0, -4, 1.0), (-12, 3, 0.75)],
             "master": [(0, -13, 0.8), (0, 0, 0.9), (0, 13, 0.75), (-12, 0, 0.6), (12, 2, 0.28)]}[register]
    y = np.zeros(n)
    for j, m in enumerate(midis):
        for (oct_, cents, g) in reeds:
            f = float(mtof(m + oct_)) * 2 ** ((cents + r.normal(0, 1.2)) / 1200)
            y += _reed(f, n, seed * 131 + j * 17 + oct_ + cents, bright=bright) * g
    y /= max(1.0, np.sqrt(len(midis) * len(reeds)))
    # reed-chamber / grille formants
    y = hp(y, 110)
    y = peq(y, 650, 1.5, 1.2)
    y = peq(y, 1250, 2.0, 1.4)
    y = peq(y, 2700, 1.0, 1.6)
    y = peq(y, 5000, -3.0, 1.0)
    y = lp(y, 8500)
    # bellows: attack, slight pressure swell, release
    a = attack if attack is not None else (0.008 if dur < 0.2 else 0.022)
    env = np.clip(t / a, 0, 1) ** 1.5
    env *= 1.0 + swell * np.clip(t / max(dur, 1e-3), 0, 1)
    env *= 1.0 + 0.025 * np.sin(2 * np.pi * 0.8 * t + r.uniform(0, 6))
    L = int(dur * SR)
    if L < n:
        env[L:] *= np.exp(-np.arange(n - L) / (release / 3 * SR))
    # the reed 'speaks': a breath of air in the first milliseconds
    k = min(n, int(0.03 * SR))
    y[:k] += bp(noise(k), 1800, 0.9) * np.exp(-np.arange(k) / (0.006 * SR)) * 0.05
    return y * env * vel * 0.22


# =========================================================================== VIOLINS
def violins(notes, total, players=4, vel=1.0, seed=0, spread_c=9, vib=20, trem=0.0, accent=0.25, force=0.3,
            octave_lo=False):
    """dramatic violin section. notes: [(t_rel, dur, midi, v)].  trem > 0 adds bowed tremolo (re-bowing at
    16ths-sextuplets) as a bow-speed pulsation.  Returns stereo."""
    n = int((total + 0.4) * SR)
    out = np.zeros((n, 2))
    pans = np.linspace(-0.6, 0.6, players) if players > 1 else [0.0]
    r = _r(seed)
    for p in range(players):
        dt = (p - (players - 1) / 2) * spread_c / max(1, players - 1) * 2
        off = abs(r.normal(0, 0.007))
        nn = [(tt + off, d, m - (12 if (octave_lo and p % 2 == 1) else 0), v) for (tt, d, m, v) in notes]
        y = Y.violin(nn, total, vel=vel, vib=vib * r.uniform(0.85, 1.15), vib_rate=5.4 * r.uniform(0.95, 1.06),
                     seed=seed * 17 + p * 5 + 3, detune=dt, accent=accent, force=force)[:n]
        if trem:
            tt = np.arange(len(y)) / SR
            y = y * (1 - trem * 0.5 * (1 - np.abs(np.cos(np.pi * TREM_HZ * tt + p * 0.7))))
        th = (pans[p] + 1) * np.pi / 4
        out[:len(y), 0] += y * np.cos(th); out[:len(y), 1] += y * np.sin(th)
    return out / np.sqrt(players)


# =========================================================================== PERCUSSION
_K = {}


def _kit():
    if _K:
        return _K
    Q = "Idiophones/Struck Idiophones/"
    P = "Membranophones/Struck Membranophones/"
    _K["t_acc"] = S.kit(Q + "Tambourine 5 - Legacy/tamb3_rr*.wav")
    _K["t_hit"] = S.kit(Q + "Tambourine 4 - Legacy/tamb2_rr*.wav")
    _K["t_down"] = S.kit(Q + "Tambourine 3 - Legacy/tambourine_down_rr*.wav")
    _K["t_up"] = S.kit(Q + "Tambourine 3 - Legacy/tambourine_up_rr*.wav")
    _K["t_big"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav") + S.kit(Q + "Tambourine 2/Tamb2_Hit_*.wav")
    _K["t_shake"] = S.kit(Q + "Tambourine 1/Tamb1_Shake_*.wav") + S.kit(Q + "Tambourine 2/Tamb2_Shake_*.wav")
    _K["t_roll"] = S.kit(Q + "Tambourine 4 - Legacy/tamb2_rollFast.wav") + S.kit(Q + "Tambourine 1/Tamb1_Roll_v3*.wav")
    _K["frameL"] = S.kit(P + "Frame Drum/HDrumL_Hit_v3_*.wav")
    _K["frameLm"] = S.kit(P + "Frame Drum/HDrumL_HitMuted_v3_*.wav")
    _K["frameS"] = S.kit(P + "Frame Drum/HDrumS_Hit_v3_*.wav")
    _K["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    _K["wood"] = S.kit(Q + "Woodblock/wood_click_f_*.wav")
    _K["bd"] = S.kit(P + "Bass Drum 1/BDrumNew_hit_v7*.wav")
    _K["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    _K["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    _K["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav")
    _K["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav")
    _K["timp"] = S.kit(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav")
    # V2: the dance kit (all VCSL, CC0)
    H = Q + "Hi-Hat Cymbal/"
    _K["hat_c"] = S.kit(H + "HiHat_Close_rr*_Mid.wav") + S.kit(H + "HiHat_HitC_v2_rr*_Mid.wav")
    _K["hat_cs"] = S.kit(H + "HiHat_HitC_v1_rr*_Mid.wav")
    _K["hat_o"] = S.kit(H + "HiHat_HitO_rr*_Mid.wav")
    _K["hat_loose"] = S.kit(H + "HiHat_HitLoose_rr*_Mid.wav")
    _K["clapG"] = S.kit(Q + "Claps/Clap_rr*.wav")
    _K["snare"] = S.kit(P + "Snare Drum, Modern 2/Snare3M_HitSN_v4_rr*_Mid.wav")
    _K["snare_soft"] = S.kit(P + "Snare Drum, Modern 2/Snare3M_HitSN_v2_rr*_Mid.wav")
    _K["snare_roll"] = S.kit(P + "Snare Drum, Modern 2/Snare3M_rollSN_v4_rr*_Mid.wav")
    _K["dum"] = S.kit(P + "Darbuka/Darbuka_1_hit_vl2_rr*.wav")
    _K["tek"] = S.kit(P + "Darbuka/Darbuka_3_hit_vl2_rr*.wav") + S.kit(P + "Darbuka/Darbuka_3_hit_vl1_rr*.wav")
    _K["ka"] = S.kit(P + "Darbuka/Darbuka_2_hit_vl1_rr*.wav") + S.kit(P + "Darbuka/Darbuka_2_hit_vl2_rr*.wav")
    _K["shk_d"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_Down_rr*.wav")
    _K["shk_u"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_Up_rr*.wav")
    for k, v in _K.items():
        if not v:
            raise RuntimeError("empty kit " + k)
        _K[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return _K


def sample(kind, idx=None, seed=0, dur=None, pitch=0.0):
    K = _kit()[kind]
    r = _r(seed)
    x = K[(r.integers(len(K)) if idx is None else idx) % len(K)]
    if dur is not None:
        m = min(len(x), int(dur * SR)); x = x[:m].copy()
        q = min(m, int(0.025 * SR))
        x[-q:] *= (np.linspace(1, 0, q)[:, None] if x.ndim == 2 else np.linspace(1, 0, q))
    if pitch:
        rr = 2 ** (pitch / 12)
        x = np.stack([resample_play(x[:, c], rr) for c in range(2)], 1) if x.ndim == 2 else resample_play(x, rr)
    return x


def castanets(vel=1.0, seed=0, roll=0, gap=0.021):
    """wooden castanet clack(s): two small shells, modal and dry.  roll>0 -> a 'ria' of roll+1 clacks."""
    r = _r(seed)
    n = int((0.08 + roll * gap) * SR)
    out = np.zeros(n)
    for j in range(roll + 1):
        k = int(0.05 * SR); t = np.arange(k) / SR
        f1 = 2150 * r.uniform(0.97, 1.03); f2 = 3480 * r.uniform(0.97, 1.03)
        y = (np.sin(2 * np.pi * f1 * t) * np.exp(-t / 0.006) + 0.6 * np.sin(2 * np.pi * f2 * t) * np.exp(-t / 0.004)
             + 0.35 * np.sin(2 * np.pi * 1250 * t) * np.exp(-t / 0.008))
        y += bp(noise(k), 2600, 1.2) * np.exp(-t / 0.0015) * 0.7
        v = vel * (0.55 + 0.45 * (j + 1) / (roll + 1)) if roll else vel
        i = int(j * gap * r.uniform(0.92, 1.08) * SR)
        out[i:i + k] += y[:n - i] * v
    return out * 0.32


def clock(kind="tick", vel=1.0, seed=0):
    """clock escapement, tuned to the key: tick rings on A6/A5, tock on D6/D5 (both in D minor).
    A crisp pallet click (metal) into a small wooden case.  ~60 ms, clean, no noise haze."""
    r = _r(seed)
    n = int(0.09 * SR); t = np.arange(n) / SR
    base = float(mtof(93 if kind == "tick" else 86))     # A6 / D6
    case = float(mtof(81 if kind == "tick" else 74))     # A5 / D5 wooden case
    y = np.sin(2 * np.pi * base * t) * np.exp(-t / 0.011)
    y += 0.45 * np.sin(2 * np.pi * base * 2.01 * t) * np.exp(-t / 0.005)
    y += 0.55 * np.sin(2 * np.pi * case * t) * np.exp(-t / 0.016)
    y += 0.3 * np.sin(2 * np.pi * case * 0.5 * t) * np.exp(-t / 0.012)     # the box
    k = int(0.0025 * SR)
    y[:k] += bp(noise(k), 3600, 1.2) * np.exp(-np.arange(k) / (0.0008 * SR)) * 0.55  # the pallet snap
    y *= np.minimum(1, t / 0.0004)
    return hp(y, 300) * vel * 0.3 * r.uniform(0.95, 1.03)


def bell_far(label="D4", vel=1.0, shift=0.0, length=5.0):
    """distant church bell: VCSL tubular bell, darkened and softened (the hall send makes the distance)."""
    ps = sorted(glob.glob(os.path.join(S.VCSL, f"Idiophones/Struck Idiophones/Tubular Bells 2/TB_hit_{label}_v4_*.wav")))
    if not ps:
        ps = sorted(glob.glob(os.path.join(S.VCSL, f"Idiophones/Struck Idiophones/Tubular Bells 1/chimes_{label}_*.wav")))
    x = S.onset_trim(S.load(ps[0], mono=False), 0.02)
    if shift:
        rr = 2 ** (shift / 12)
        x = np.stack([resample_play(x[:, c], rr) for c in range(2)], 1)
    n = min(len(x), int(length * SR))
    x = x[:n] / (np.abs(x).max() + 1e-9)
    x = lp(x, 3800)
    x = peq(x, 2200, -3.0, 1.0)
    q = int(0.6 * SR)
    if n > q:
        x[-q:] *= np.linspace(1, 0, q)[:, None]
    k = int(0.004 * SR); x[:k] *= np.linspace(0, 1, k)[:, None]   # soften the strike
    return x * vel


def club_kick(vel=1.0, tune=47.0, decay=0.24, click=1.0):
    """deep punchy kick: the house kick body + a tuned sub bloom (long, clean)"""
    y = I.kick(1.0, tune=tune, decay=0.16, click=click)
    n = int(0.62 * SR); t = np.arange(n) / SR
    f = tune + 70 * np.exp(-t / 0.03)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(1, t / 0.002)
    sub *= 1 - 0.5 * np.clip((t - 0.28) / 0.3, 0, 1)
    out = np.zeros(n); out[:len(y)] += y
    out += sub * 0.55
    return np.tanh(out * 1.15) / np.tanh(1.15) * vel


def boom(vel=1.0):
    n = int(1.5 * SR); t = np.arange(n) / SR
    f = 36 + 55 * np.exp(-t / 0.06)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) * np.minimum(1, t / 0.003)
    y += lp(noise(n), 300) * np.exp(-t / 0.07) * 0.25
    return np.tanh(y * 1.3) * vel * 0.5


def snap(vel=1.0):
    """tight synthetic snap layered under the clap (keeps 2 and 4 exactly on time -- the Kuru lesson)"""
    n = int(0.1 * SR); t = np.arange(n) / SR
    y = bp(noise(n), 2200, 1.1) * np.exp(-t / 0.01) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.004) * 0.3
    return y * vel * 0.35
