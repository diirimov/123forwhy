"""
FORGOTTEN GODS (V2) -- synthesis toolkit. Everything is synthesised (no samples).

New techniques for this song (none of them appear in our earlier engines):
  ks_pluck()      Karplus-Strong string (fractional delay + pick-position comb + dispersion), wavefolded:
                  a dark, gritty 'oud-from-another-world' pluck
  pd_bass()       Casio-CZ style PHASE-DISTORTION 'resonant' wave: a windowed cosine whose resonance ratio
                  sweeps down with each note -> a talking, bouncing bass; plus a clean sine sub
  sync_lead()     hard-sync saw (slave re-triggered by the master), slave ratio swept, 4x oversampled
  acid()          4-pole resonant ladder filter (numba, tanh stages) with accent and slide
  ring_bell()     ring-modulated inharmonic bell
  hat808()        six detuned square oscillators -> band-pass (metallic hats, closed/open)
  clap(), snare(), tok(), rim(), shaker()   synthesised percussion
  kick()          two-stage pitch-envelope kick with a wavefolded body and a square-burst click
  resonator()     comb-filter bank on noise tuned to chord tones (a breathing stone drone)
  sweep(), impact(), reverse_tail()          transitions
"""
import numpy as np
from numba import njit
from scipy import signal
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, noise, adsr

SRF = float(SR)


def env_adr(n, a=0.002, d=0.1, s=0.8, r=0.02):
    """attack / exponential decay to sustain / cosine release that ALWAYS completes inside n samples"""
    t = np.arange(n) / SR
    A = max(1, int(a * SR)); R = max(1, min(int(r * SR), n - A - 1)) if n > A + 2 else 1
    e = s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4))
    e[:A] = np.linspace(0, 1, A)
    e[n - R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return e


def fold(x, drive=1.0):
    """sine wavefolder: rich, 'vocal-free' harmonics without hard clipping"""
    return np.sin(np.clip(x * drive, -50, 50) * np.pi / 2)


# =========================================================================== kick
def kick(vel=1.0, tune=44.0, decay=0.24, click=1.0, fold_amt=0.35):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    # stage 1: 4 ms snap from ~1.1 kHz; stage 2: 35 ms dive into the tuned body
    f = tune + 170 * np.exp(-t / 0.035) + 900 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    a = np.exp(-t / decay) * (1 - np.exp(-t / 0.0007))
    a *= 1 - 0.5 * np.clip((t - 0.16) / 0.2, 0, 1)
    body = np.sin(ph) * a
    body = (1 - fold_amt) * np.tanh(2.2 * body) / np.tanh(2.2) + fold_amt * fold(body, 1.25)
    sq = np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.0018) * 0.3
    clk = hp(noise(n), 2500) * np.exp(-t / 0.003) * 0.25
    knock = np.sin(2 * np.pi * 135 * t) * np.exp(-t / 0.025) * 0.3
    y = body + (sq + clk) * click + knock
    y = np.tanh(1.4 * y) / np.tanh(1.4)
    return y * vel


# =========================================================================== bass: phase distortion
def pd_bass(midi, dur, vel=1.0, res0=7.0, res1=1.2, tau=0.07, glide_from=None, glide_t=0.05, sub=0.9, release=0.025,
            grit=0.6):
    """CZ-style 'resonance' waveform with a triangular window (continuous at the cycle wrap, so no
    clicks or aliasing buzz): out = tri(phi) * cos(2*pi*r*(phi - 0.5)), r sweeping res0 -> res1"""
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if glide_from is not None:
        m = midi + (glide_from - midi) * np.exp(-t / glide_t)
    f = mtof(m)
    phi = np.cumsum(f) / SR
    phi -= np.floor(phi)
    r = res1 + (res0 - res1) * np.exp(-t / tau) * vel
    w = (1 - np.abs(2 * phi - 1)) * np.cos(2 * np.pi * r * (phi - 0.5))
    w = w - D.onepole_lp(w, 20.0)                      # remove DC of the window
    w = np.tanh((1.0 + grit) * w) / np.tanh(1.0 + grit)
    s = np.sin(2 * np.pi * np.cumsum(f / 2) / SR)      # sub one octave below
    env = env_adr(n, 0.002, 0.12, 0.8, release)
    y = (lp(w, 4500) * 0.75 + s * sub) * env
    return y * vel * 0.55


# =========================================================================== Karplus-Strong pluck
@njit(cache=True)
def _ks(exc, delay_samples, n, loss, bright, disp):
    buf_len = 8192
    buf = np.zeros(buf_len)
    out = np.zeros(n)
    w = 0
    lpz = 0.0
    apz_x = 0.0; apz_y = 0.0
    for i in range(n):
        d = delay_samples[i]
        rp = w - d
        while rp < 0:
            rp += buf_len
        i0 = int(rp); fr = rp - i0
        y0 = buf[i0 % buf_len]; y1 = buf[(i0 + 1) % buf_len]
        y = y0 + (y1 - y0) * fr
        # loop low-pass (string damping) and a one-pole allpass for stiffness / dispersion
        lpz = bright * y + (1 - bright) * lpz
        ap = disp * lpz + apz_x - disp * apz_y
        apz_x = lpz; apz_y = ap
        v = ap * loss
        if i < len(exc):
            v += exc[i]
        buf[w] = v
        out[i] = v
        w = (w + 1) % buf_len
    return out


def ks_pluck(midi, dur, vel=1.0, bright=0.62, pick=0.18, decay=0.9, fold_drive=1.6, release=0.05, bend=0.0,
             bend_t=0.06, seed=0):
    f = mtof(midi)
    n = int((dur + release) * SR)
    r = np.random.default_rng(seed)
    L = SR / f
    k = int(L)
    exc = r.uniform(-1, 1, k)
    exc = D.lp(exc, 2500 + 6000 * vel)
    p = max(1, int(pick * k))
    exc = exc - np.concatenate([np.zeros(p), exc[:-p]])        # pick-position comb
    t = np.arange(n) / SR
    cents = bend * 100 * np.clip(t / bend_t, 0, 1) ** 0.6 if bend else np.zeros(n)
    dl = (SR / (f * 2 ** (cents / 1200))) - 2.1          # loop filter + dispersion all-pass add ~1.6 samples
    loss = 0.5 ** (1.0 / (decay * f))                           # -6 dB per `decay` seconds
    y = _ks(exc * vel, dl.astype(np.float64), n, loss, bright, -0.25)
    y = y / (np.abs(y).max() + 1e-9)
    # body + grit: a dark resonant body, then a wavefolder for teeth
    y = peq(y, 230, 4.0, 1.5)
    y = peq(y, 1400, 3.0, 1.2)
    y = 0.55 * y + 0.45 * fold(y, fold_drive)
    y = lp(y, 9500)
    env = np.ones(n); R = int(release * SR)
    env[-R:] = np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return y * env * vel * 0.5


# =========================================================================== hard-sync lead
@njit(cache=True)
def _sync(fm, fs, sr):
    n = len(fm)
    out = np.zeros(n)
    pm = 0.0; ps = 0.0
    for i in range(n):
        pm += fm[i] / sr
        ps += fs[i] / sr
        if pm >= 1.0:
            pm -= 1.0
            ps = pm * fs[i] / fm[i]          # hard sync: slave restarts with the master
        ps -= np.floor(ps)
        out[i] = 2.0 * ps - 1.0
    return out


def sync_lead(midi, dur, vel=1.0, r0=3.2, r1=1.6, tau=0.09, release=0.04, detune=8.0, os_=4, glide_from=None):
    """hard-sync saw pair (detuned), slave/master ratio swept r0 -> r1 per note, 4x oversampled"""
    n = int((dur + release) * SR)
    no = n * os_
    t = np.arange(no) / (SR * os_)
    m = np.full(no, float(midi))
    if glide_from is not None:
        m = midi + (glide_from - midi) * np.exp(-t / 0.04)
    ratio = r1 + (r0 - r1) * np.exp(-t / tau)
    out = np.zeros(no)
    for dc in (-detune, detune):
        f = mtof(m) * 2 ** (dc / 1200)
        out += _sync(f, f * ratio, float(SR * os_))
    out = signal.resample_poly(out, 1, os_)[:n] / 2
    env = env_adr(n, 0.003, 0.15, 0.7, release)
    return lp(out, 9000) * env * vel * 0.3


# =========================================================================== acid
@njit(cache=True)
def _ladder(x, fc, res, drive):
    n = len(x)
    y = np.zeros(n)
    s = np.zeros(4)
    for i in range(n):
        g = np.tan(np.pi * min(fc[i], 0.45 * 48000.0) / 48000.0)
        G = g / (1 + g)
        u = np.tanh(drive * (x[i] - res[i] * s[3]))
        for k in range(4):
            v = (u - s[k]) * G
            lpk = v + s[k]
            s[k] = lpk + v
            u = np.tanh(lpk)
        y[i] = u
    return y


def acid(notes, total, vel=1.0, cutoff=500.0, env_amt=2600.0, res=3.4, decay=0.14, wave="saw"):
    """notes: [(t_rel, dur, midi, accent(bool), slide(bool))] -> one continuous mono voice"""
    n = int((total + 0.3) * SR)
    pitch = np.full(n, float(notes[0][2]))
    gate = np.zeros(n); fenv = np.zeros(n); acc = np.zeros(n)
    for i, (t, d, m, a, sl) in enumerate(notes):
        i0 = int(t * SR); i1 = min(n, int((t + d) * SR))
        if sl and i > 0:
            k = int(0.06 * SR)
            prev = pitch[i0 - 1] if i0 > 0 else m
            pitch[i0:i0 + k] = np.linspace(prev, m, k)[:max(0, min(k, n - i0))]
            pitch[i0 + k:] = m
        else:
            pitch[i0:] = m
        gate[i0:i1] = 1.0
        if not sl:
            L = n - i0
            tt = np.arange(L) / SR
            fenv[i0:] = np.exp(-tt / (decay * (0.6 if a else 1.0)))
        acc[i0:i1] = 1.0 if a else 0.0
    f = mtof(pitch)
    ph = np.cumsum(f) / SR
    if wave == "saw":
        osc = 2 * (ph - np.floor(ph)) - 1
    else:
        osc = np.sign(np.sin(2 * np.pi * ph))
    osc = lp(osc, 12000)
    fc = cutoff + env_amt * fenv * (1 + 0.8 * acc)
    gate_s = D.onepole_lp(gate, 300)
    y = _ladder(osc * gate_s, fc, np.full(n, res), 1.6 + 1.2 * float(vel))
    y *= (0.75 + 0.35 * acc)
    return y * vel * 0.5


# =========================================================================== ring-mod bell
def ring_bell(midi, dur=1.2, vel=1.0, ratio=1.414, decay=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(midi)
    car = np.sin(2 * np.pi * f * t)
    mod = np.sin(2 * np.pi * f * ratio * t + 0.3)
    y = (0.6 * car + 0.8 * car * mod) * np.exp(-t / decay) * (1 - np.exp(-t / 0.001))
    y += np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / (decay * 0.3)) * 0.3
    return y * vel * 0.4


# =========================================================================== percussion
_HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 1.25


def hat808(vel=1.0, open_=False, tone=1.0):
    L = 0.32 if open_ else 0.07
    n = int(L * SR)
    t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * tone * t + i)) for i, f in enumerate(_HAT_F))
    x = bp(x, 9000, 0.9)
    x = hp(x, 6500)
    env = np.exp(-t / (0.09 if open_ else 0.014)) * (1 - np.exp(-t / 0.0004))
    return x * env * vel * 0.25


def clap(vel=1.0, spread=0.0095, tail=0.13):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    z = bp(noise(n), 1250, 0.9) + 0.6 * bp(noise(n), 2600, 1.2)
    env = np.zeros(n)
    for k in range(4):
        tk = t - k * spread
        env += np.where(tk >= 0, np.exp(-np.maximum(tk, 0) / 0.0045), 0) * (0.75 if k < 3 else 1.0)
    tk = t - 3 * spread
    env += np.where(tk >= 0, np.exp(-np.maximum(tk, 0) / tail) * 0.35, 0)
    return z * env * vel * 0.55


def snare(vel=1.0):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * np.cumsum(185 + 90 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.06)
    nz = hp(noise(n), 1500) * np.exp(-t / 0.11)
    return (tone * 0.6 + nz * 0.7) * vel * 0.6


def tok(vel=1.0, f0=330.0, decay=0.07):
    """hand-drum 'tok' (modal membrane: two modes + slap noise)"""
    n = int((decay * 5) * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.exp(-t / 0.012))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay)
    y += 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.59) / SR) * np.exp(-t / (decay * 0.6))
    y += bp(noise(n), 2200, 1.0) * np.exp(-t / 0.004) * 0.5
    return y * vel * 0.55


def rim(vel=1.0):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.018) + bp(noise(n), 1800, 2.0) * np.exp(-t / 0.006) * 0.8
    return y * vel * 0.4


def shaker(vel=1.0, length=0.07):
    n = int(length * SR)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t / 0.008)) * np.exp(-t / 0.025)
    return bp(noise(n), 6500, 1.2) * env * vel * 0.5


# =========================================================================== atmosphere & transitions
def resonator(midis, dur, vel=1.0, q_fb=0.985, seed=0):
    """comb-filter bank on pink noise, tuned to the given pitches: a breathing, stony drone (stereo)"""
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    for c in range(2):
        src = D.pink(n) * 0.05
        acc = np.zeros(n)
        for m in midis:
            dly = SR / mtof(m)
            d = int(round(dly))
            b = np.zeros(d + 1); b[0] = 1
            a = np.zeros(d + 1); a[0] = 1; a[-1] = -q_fb
            acc += signal.lfilter(b, a, src)
        out[:, c] = lp(acc, 2500)
    t = np.arange(n) / SR
    out *= (0.75 + 0.25 * np.sin(2 * np.pi * 0.27 * t))[:, None]
    return out / (np.abs(out).max() + 1e-9) * vel * 0.3


def sweep(dur, vel=1.0, up=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    fc = 400 * (12000 / 400) ** (u if up else 1 - u)
    z = np.stack([D.tv_lp(noise(n), fc, 2.0), D.tv_lp(noise(n), fc * 1.04, 2.0)], 1)
    z /= np.abs(z).max() + 1e-9
    env = u ** 2.5 if up else np.exp(-u * 4)
    return z * env[:, None] * vel * 0.5


def impact(vel=1.0, tune=44.0):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(tune * (1 + 1.5 * np.exp(-t / 0.08))) / SR) * np.exp(-t / 0.5)
    crack = hp(noise(n), 800) * np.exp(-t / 0.05)
    y = np.tanh(1.5 * boom) * 0.9 + crack * 0.35
    return y * vel


def reverse_tail(x, length=0.9):
    """reverse-reverb swell of a short sound x (mono): convolve with a decaying noise tail, reverse"""
    n = int(length * SR)
    t = np.arange(n) / SR
    ir = noise(n) * np.exp(-t / (length * 0.3))
    y = signal.fftconvolve(x[:n], ir)[:n]
    y = y[::-1] / (np.abs(y).max() + 1e-9)
    return y * np.linspace(0, 1, n) ** 2
