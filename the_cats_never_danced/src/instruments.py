"""Instrument models. Each render_* returns a mono float64 array (peak ~<= 1)."""
import numpy as np
from numba import njit
from dsp import (SR, hp, lp, bp, peq, hshelf, lshelf, svf_lp, polyblep_saw, polyblep_square,
                 phase_from_freq, adsr, softsat)

RNG = np.random.default_rng(20261209)


def mtof(m):
    return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)


# --------------------------------------------------------------------------- #
# Extended Karplus-Strong string with Lagrange fractional delay + sawari buzz
# --------------------------------------------------------------------------- #
@njit(cache=True)
def ks_string(exc, freq, sr, g_loop, pole, sawari, saw_th):
    n = len(freq)
    N = 16384
    buf = np.zeros(N)
    out = np.zeros(n)
    w = 0
    lps = 0.0
    lp_delay = pole / (1.0 - pole)
    ne = len(exc)
    for i in range(n):
        D = sr / freq[i] - lp_delay
        if D < 3.0:
            D = 3.0
        p = w - D
        ip = int(np.floor(p))
        mu = p - ip
        xm1 = buf[(ip - 1) % N]
        x0 = buf[ip % N]
        x1 = buf[(ip + 1) % N]
        x2 = buf[(ip + 2) % N]
        s = (xm1 * (-mu * (mu - 1.0) * (mu - 2.0) / 6.0)
             + x0 * ((mu + 1.0) * (mu - 1.0) * (mu - 2.0) / 2.0)
             + x1 * (-(mu + 1.0) * mu * (mu - 2.0) / 2.0)
             + x2 * ((mu + 1.0) * mu * (mu - 1.0) / 6.0))
        lps = (1.0 - pole) * s + pole * lps
        v = g_loop * lps
        # sawari: one-sided soft contact with the neck -> sustained buzz
        if sawari > 0.0 and v < -saw_th:
            over = -saw_th - v
            # string wraps onto the curved sawari surface: mild loss, strong upper partials
            v = v + sawari * over * (0.45 - 0.25 * over / (1.0 + over))
        e = exc[i] if i < ne else 0.0
        buf[w % N] = v + e
        out[i] = v
        w += 1
    return out


def _loop_gain(f0, t60, pole):
    g_total = 10 ** (-3.0 / (t60 * f0))
    w = 2 * np.pi * f0 / SR
    H = abs((1 - pole) / (1 - pole * np.exp(-1j * w)))
    return float(min(0.99995, g_total / H))


def _excitation(f0, length_ms, pick_pos, vel, bright_hz, kind="noise"):
    n = max(8, int(length_ms * SR / 1000))
    if kind == "noise":
        e = RNG.standard_normal(n)
    else:  # triangle-ish displacement (koto tsume)
        e = np.concatenate([np.linspace(0, 1, n // 3), np.linspace(1, -0.3, n - n // 3)])
        e += 0.25 * RNG.standard_normal(n)
    e *= np.hanning(n) ** 0.5
    e = np.concatenate([e, np.zeros(int(SR / f0) + 64)])
    # pick position comb: x[n] - x[n - beta*P]
    d = max(1, int(round(pick_pos * SR / f0)))
    e = e - np.concatenate([np.zeros(d), e[:-d]])
    e = lp(e, bright_hz)
    e /= np.max(np.abs(e)) + 1e-9
    return e * vel


def _freq_curve(f0, n, attack_cents=0.0, attack_t=0.02, slide_from=None, slide_t=0.06,
                bend=None):
    t = np.arange(n) / SR
    cents = attack_cents * np.exp(-t / attack_t)
    if slide_from is not None:
        start = 1200 * np.log2(slide_from / f0)
        cents += start * np.exp(-t / (slide_t / 3.0))
    if bend is not None:  # (delay_s, cents, rise_s, hold/return)
        bd, bc, br = bend[0], bend[1], bend[2]
        x = np.clip((t - bd) / br, 0, 1)
        cents += bc * (0.5 - 0.5 * np.cos(np.pi * x))
        if len(bend) > 3 and bend[3] is not None:  # release back down at time bend[3]
            x2 = np.clip((t - bend[3]) / br, 0, 1)
            cents -= bc * (0.5 - 0.5 * np.cos(np.pi * x2))
    return f0 * 2 ** (cents / 1200)


# --------------------------------------------------------------------------- #
# SHAMISEN: bright string + bachi strike on the skin + sawari
# --------------------------------------------------------------------------- #
def render_shamisen(midi, dur, vel=0.9, ring=0.10, slide_from=None, sawari=0.35,
                    bend=None, tone=1.0):
    f0 = float(mtof(midi))
    n = int((dur + ring + 0.05) * SR)
    t60 = float(np.interp(f0, [130, 800], [2.6, 1.4]))
    pole = 0.07 + 0.08 * (1 - vel)
    g = _loop_gain(f0, t60, pole)
    exc = _excitation(f0, 0.9, 0.085, 1.0, 9000 * tone * (0.6 + 0.4 * vel))
    sf = mtof(slide_from) if slide_from is not None else None
    fc = _freq_curve(f0, n, attack_cents=14 * vel, attack_t=0.025, slide_from=sf, bend=bend)
    s = ks_string(exc, fc, SR, g, pole, sawari, 0.42)
    s = hp(s, 90)
    # skin body resonances (shamisen body is a small drum)
    s = peq(s, 480, 4.0, 1.6)
    s = peq(s, 1150, 2.5, 2.0)
    s = peq(s, 3100, 4.5, 1.4)
    s = hshelf(s, 7000, -3.0)
    # bachi strike: the plectrum slaps the skin -> crisp transient + low thump
    m = int(0.06 * SR)
    tt = np.arange(m) / SR
    nz = RNG.standard_normal(m)
    slap = bp(nz, 2600, 0.9) * np.exp(-tt / 0.006) * 0.9
    slap += bp(nz, 6000, 1.2) * np.exp(-tt / 0.0025) * 0.4
    thump = np.sin(2 * np.pi * 210 * tt * (1 - 0.25 * tt / 0.06)) * np.exp(-tt / 0.018) * 0.45
    strike = (slap + thump) * vel
    s[:m] += strike * (np.max(np.abs(s[:4000])) + 1e-6)
    # damp (player mutes) after dur + ring
    env = np.ones(n)
    off = int((dur + ring) * SR)
    rel = np.exp(-np.arange(n - off) / (0.025 * SR))
    env[off:] = rel
    s *= env
    return s / (np.max(np.abs(s)) + 1e-9) * vel


# --------------------------------------------------------------------------- #
# KOTO: longer-sustaining silk-ish string, tsume (nail pick) attack, bends
# --------------------------------------------------------------------------- #
def render_koto(midi, dur, vel=0.8, ring=1.2, bend=None, slide_from=None):
    f0 = float(mtof(midi))
    n = int((dur + ring + 0.05) * SR)
    t60 = float(np.interp(f0, [100, 1000], [3.2, 1.3]))
    pole = 0.22 + 0.12 * (1 - vel)
    g = _loop_gain(f0, t60, pole)
    exc = _excitation(f0, 1.4, 0.2, 1.0, 7000 * (0.6 + 0.4 * vel), kind="tri")
    sf = mtof(slide_from) if slide_from is not None else None
    fc = _freq_curve(f0, n, attack_cents=6 * vel, attack_t=0.03, bend=bend, slide_from=sf, slide_t=0.09)
    s = ks_string(exc, fc, SR, g, pole, 0.0, 1.0)
    s = hp(s, 70)
    s = peq(s, 190, 3.0, 1.2)
    s = peq(s, 620, 2.0, 1.5)
    s = peq(s, 2300, 3.0, 1.3)
    # tsume click
    m = int(0.015 * SR)
    tt = np.arange(m) / SR
    click = hp(RNG.standard_normal(m), 3000) * np.exp(-tt / 0.0018) * 0.5 * vel
    s[:m] += click * (np.max(np.abs(s[:3000])) + 1e-6)
    env = np.ones(n)
    off = int((dur + ring) * SR)
    env[off:] = np.exp(-np.arange(n - off) / (0.05 * SR))
    s *= env
    return s / (np.max(np.abs(s)) + 1e-9) * vel


# --------------------------------------------------------------------------- #
# SHAKUHACHI: additive tone + shaped breath, scoop (meri->kari), delayed vibrato
# --------------------------------------------------------------------------- #
def render_shakuhachi(midi, dur, vel=0.8, scoop=-80.0, vib_depth=18.0, vib_rate=5.4,
                      vib_delay=0.32, breath=0.28, muraiki=0.0, end_fall=0.0,
                      glide_to=None, glide_at=0.5, release=0.16, swell=0.0):
    f0 = float(mtof(midi))
    n = int((dur + release + 0.05) * SR)
    t = np.arange(n) / SR
    cents = scoop * np.exp(-t / 0.045)
    vr = np.clip((t - vib_delay) / 0.35, 0, 1)
    jitter = lp(RNG.standard_normal(n), 3) * 30
    cents += vib_depth * vr * np.sin(2 * np.pi * vib_rate * t + 0.6 * np.cumsum(jitter) / SR)
    if glide_to is not None:
        gstart = glide_at * dur
        x = np.clip((t - gstart) / 0.12, 0, 1)
        cents += 100 * (glide_to - midi) * (0.5 - 0.5 * np.cos(np.pi * x))
    if end_fall:
        x = np.clip((t - dur + 0.05) / (release + 0.05), 0, 1)
        cents += end_fall * x ** 1.5
    f = f0 * 2 ** (cents / 1200)
    ph = phase_from_freq(f)
    att = 0.02 if muraiki > 0 else 0.075
    env = adsr(n, att, 0.25, 0.82, release, int(dur * SR))
    if swell:
        env *= 1 + swell * np.clip(t / max(dur, 1e-3), 0, 1)
    flutter = 1 + 0.05 * lp(RNG.standard_normal(n), 18) * 6
    env = env * flutter
    amps = np.array([1.0, 0.46, 0.21, 0.13, 0.07, 0.045, 0.028])
    tone = np.zeros(n)
    for k, a in enumerate(amps):
        hk = k + 1
        if f0 * hk > 14000:
            break
        bright = np.clip(env, 0, 1.3) ** (0.35 * k)
        tone += a * bright * np.sin(hk * ph + 0.3 * k)
    nz = RNG.standard_normal(n)
    br = bp(nz, f0, 6.0) * 1.6 + bp(nz, 2 * f0, 5.0) * 0.6 + hp(nz, 2500) * 0.18
    br = lp(br, 9000)
    out = tone * env + breath * br * env
    if muraiki > 0:
        mt = int(0.16 * SR)
        mm = hp(RNG.standard_normal(mt), 400) * np.exp(-np.arange(mt) / (0.05 * SR))
        out[:mt] += muraiki * lp(mm, 6000)
    out = hp(out, 120)
    return out / (np.max(np.abs(out)) + 1e-9) * vel


# --------------------------------------------------------------------------- #
# TAIKO family (modal membrane synthesis)
# --------------------------------------------------------------------------- #
_MEMBRANE = (np.array([1.0, 1.59, 2.14, 2.30, 2.65, 2.92, 3.16]),
             np.array([1.0, 0.55, 0.36, 0.30, 0.18, 0.12, 0.08]),
             np.array([1.0, 0.55, 0.42, 0.38, 0.28, 0.22, 0.18]))


def render_taiko(kind="chu", vel=0.9, detune=0.0):
    if kind == "odaiko":
        f0, dec, bend, nlen, ncol, thump = 60.0, 0.80, 0.55, 0.012, 2200, 0.8
    elif kind == "chu":
        f0, dec, bend, nlen, ncol, thump = 112.0, 0.42, 0.45, 0.008, 2600, 0.7
    elif kind == "chu_hi":
        f0, dec, bend, nlen, ncol, thump = 142.0, 0.34, 0.40, 0.007, 3000, 0.6
    elif kind == "shime":
        f0, dec, bend, nlen, ncol, thump = 395.0, 0.085, 0.18, 0.004, 6500, 0.2
    else:
        raise ValueError(kind)
    f0 *= 2 ** (detune / 1200)
    n = int((dec * 4 + 0.05) * SR)
    t = np.arange(n) / SR
    pitch = 1 + bend * vel * np.exp(-t / 0.035)
    out = np.zeros(n)
    ratios, amps, decs = _MEMBRANE
    for r, a, d in zip(ratios, amps, decs):
        ph = phase_from_freq(f0 * r * pitch)
        bright = vel ** (1 + 2 * (r - 1))
        out += a * bright * np.sin(ph) * np.exp(-t / (dec * d))
    # stick attack
    m = int(0.05 * SR)
    nz = lp(RNG.standard_normal(m), ncol) * np.exp(-np.arange(m) / (nlen * SR))
    out[:m] += nz * 0.55 * vel
    # air thump / shell
    out += thump * np.sin(phase_from_freq(f0 * 0.68 * (1 + 0.5 * np.exp(-t / 0.02)))) * np.exp(-t / 0.07) * 0.6
    out = softsat(out * 1.3, 1.4)
    return out / (np.max(np.abs(out)) + 1e-9) * vel


def render_kachi(vel=0.8):
    """Stick on the taiko rim (fuchi) - dry wooden click."""
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for fr, a, d in [(1180, 1.0, 0.020), (2650, 0.6, 0.012), (4200, 0.35, 0.007)]:
        out += a * np.sin(2 * np.pi * fr * (1 + RNG.uniform(-.01, .01)) * t) * np.exp(-t / d)
    out[:240] += hp(RNG.standard_normal(240), 2000) * np.exp(-np.arange(240) / 40) * 0.6
    return out / np.max(np.abs(out)) * vel


def render_hyoshigi(vel=0.9):
    """Hardwood clapper sticks - bright, very sharp. Used as the backbeat."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for fr, a, d in [(1870, 1.0, 0.055), (2960, 0.65, 0.035), (4580, 0.4, 0.022), (6300, 0.2, 0.012)]:
        out += a * np.sin(2 * np.pi * fr * (1 + RNG.uniform(-.006, .006)) * t + RNG.uniform(0, 6)) * np.exp(-t / d)
    out[:300] += hp(RNG.standard_normal(300), 3000) * np.exp(-np.arange(300) / 50) * 1.2
    return out / np.max(np.abs(out)) * vel


# --------------------------------------------------------------------------- #
# Electronic drums
# --------------------------------------------------------------------------- #
def render_kick(vel=1.0, tail_hz=50.0, length=0.42):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tail_hz + (230 - tail_hz) * np.exp(-t / 0.028) + 40 * np.exp(-t / 0.004)
    body = np.sin(phase_from_freq(f)) * np.exp(-t / 0.20)
    body *= np.clip(1 - (t / length) ** 4, 0, 1)
    click = hp(RNG.standard_normal(n), 2500) * np.exp(-t / 0.0022) * 0.35
    out = softsat(body * 1.6 + click, 1.5)
    return out / np.max(np.abs(out)) * vel


def render_clap(vel=0.8):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    nz = RNG.standard_normal(n)
    env = np.zeros(n)
    for k, off in enumerate([0.0, 0.009, 0.018]):
        tk = np.clip(t - off, 0, None)
        env += (t >= off) * np.exp(-tk / 0.0045) * (0.8 if k < 2 else 1.0)
    env += (t >= 0.018) * np.exp(-np.clip(t - 0.018, 0, None) / 0.11) * 0.55
    out = bp(nz, 1250, 0.9) * env
    out = hp(out, 600) + 0.3 * bp(nz, 3500, 1.0) * env
    return out / np.max(np.abs(out)) * vel


def render_hat(vel=0.6, open_=False):
    n = int((0.32 if open_ else 0.07) * SR)
    t = np.arange(n) / SR
    fr = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 2.1
    x = sum(np.sign(np.sin(2 * np.pi * f * t + i)) for i, f in enumerate(fr))
    x = x + 0.6 * RNG.standard_normal(n)
    x = hp(bp(x, 10000, 0.8), 7000)
    env = np.exp(-t / (0.11 if open_ else 0.018))
    out = x * env
    return out / np.max(np.abs(out)) * vel


def render_suzu(vel=0.5):
    """Shrine bell-tree / suzu rattle: shimmering jingle cluster."""
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for _ in range(7):
        f = RNG.uniform(4200, 9500)
        on = RNG.uniform(0, 0.012)
        tk = np.clip(t - on, 0, None)
        out += (t >= on) * np.sin(2 * np.pi * f * tk) * np.exp(-tk / RNG.uniform(0.05, 0.16)) * RNG.uniform(.3, 1)
    out += hp(RNG.standard_normal(n), 6000) * np.exp(-t / 0.012) * 1.2
    return out / np.max(np.abs(out)) * vel


# --------------------------------------------------------------------------- #
# Electronic bass: sub sine + filtered saturated saw (punchy, deep)
# --------------------------------------------------------------------------- #
def render_bass(midi, dur, vel=0.9, cutoff=900.0, env_amt=2200.0, decay=0.07, res=0.25,
                slide_from=None, sub=1.0):
    f0 = float(mtof(midi))
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    f = np.full(n, f0)
    if slide_from is not None:
        f = f0 * 2 ** ((slide_from - midi) / 12 * np.exp(-t / 0.025))
    saw = polyblep_saw(f, SR) * 0.6 + polyblep_square(f * 1.003, SR, 0.5) * 0.35
    cut = cutoff + env_amt * vel * np.exp(-t / decay)
    mid = svf_lp(saw, cut, res, SR)
    mid = np.tanh(mid * 2.2)
    subw = np.sin(phase_from_freq(f)) * sub
    x = subw * 0.9 + hp(mid, 90) * 0.55
    env = adsr(n, 0.003, 0.18, 0.75, 0.018, int(dur * SR))
    out = x * env
    return out * vel


# --------------------------------------------------------------------------- #
# The "mew": a pitched, formant-shaped glide that reads as cat-like,
# tuned to the scale and used only as a musical answer phrase.
# --------------------------------------------------------------------------- #
@njit(cache=True)
def svf_bp(x, cutoff, q, sr):
    n = len(x)
    y = np.zeros(n)
    ic1 = 0.0; ic2 = 0.0
    k = 1.0 / q
    for i in range(n):
        g = np.tan(np.pi * min(cutoff[i], sr * 0.45) / sr)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        y[i] = v1
    return y


def render_mew(midi_start, midi_peak, midi_end, dur=0.62, vel=0.6):
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    x = t / dur
    # pitch: rise to peak at 35 %, fall to end note
    m = np.where(x < 0.35, midi_start + (midi_peak - midi_start) * np.sin(np.pi / 2 * x / 0.35),
                 midi_peak + (midi_end - midi_peak) * (0.5 - 0.5 * np.cos(np.pi * np.clip((x - 0.35) / 0.65, 0, 1))))
    m = m + 0.25 * np.sin(2 * np.pi * 6.5 * t) * np.clip(x * 2 - 0.6, 0, 1)
    f = mtof(m)
    src = polyblep_saw(f, SR) * 0.8 + 0.12 * RNG.standard_normal(n)
    src = lp(src, 5000)
    # formant trajectories:  "m-i" -> "a" -> "o/u"
    def traj(a, b, c):
        return np.where(x < 0.35, a + (b - a) * x / 0.35, b + (c - b) * np.clip((x - 0.35) / 0.65, 0, 1))
    F1 = traj(380, 850, 480)
    F2 = traj(2300, 1450, 900)
    F3 = traj(3100, 2700, 2500)
    out = svf_bp(src, F1, 6.0, SR) * 1.0 + svf_bp(src, F2, 9.0, SR) * 0.55 + svf_bp(src, F3, 12.0, SR) * 0.25
    env = np.clip(x / 0.12, 0, 1) ** 1.5 * np.clip((1.0 - x) / 0.35, 0, 1) ** 1.2
    out *= env
    out = hp(out, 250)
    return out / (np.max(np.abs(out)) + 1e-9) * vel
