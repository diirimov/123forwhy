"""THE HAUNTED DANCE -- instruments.

Synthesised (additive / physical models, written for this track or adapted from the Tetanus engine):
  * bayan     : chromatic button accordion, additive free-reed model: two 8' reeds tuned a few cents apart
                (slow beating = the "memory" shimmer), an optional 16' reed an octave down, a reed-chamber
                formant, pressure-dependent brightness, bellows swell / bellows-shake, crisp grace notes.
  * violin    : Tetanus bowed fiddle (additive + body IR) with lower rosin noise (grit-safe), slides.
  * cimbalom  : Karplus-Strong 4-string courses, felt hammers, damper; tremolo rolls.
  * bass      : PolyBLEP saw + sine sub, round and short, played between the kicks.
  * kick      : long sub-bloom dance kick (Tetanus design, 46 Hz tail).
Sampled (VCSL, CC0): darbuka (doum / tek / ka), large frame drum, concert bass drum (tapan colour),
tambourine, claps.
"""
import os, glob
import numpy as np
import soundfile as sf
from numba import njit
from scipy.signal import oaconvolve, resample_poly
from dsp import (SR, midi_hz, smooth_noise, svf_tv, butter, filt, body_ir, softclip, onepole_lp)

VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")


@njit(cache=True)
def _additive(phase, f0, amps_k, n, fmax):
    out = np.zeros(n)
    for k in range(amps_k.shape[0]):
        a = amps_k[k]
        if a == 0.0:
            continue
        kk = k + 1
        for i in range(n):
            fk = f0[i] * kk
            if fk < fmax:
                # soft fade of each partial as it approaches fmax (no aliasing / no zipper)
                w = 1.0
                if fk > 0.8 * fmax:
                    w = (fmax - fk) / (0.2 * fmax)
                out[i] += a * w * np.sin(kk * phase[i])
    return out


# ============================================================================
# BAYAN (button accordion)
# ============================================================================
def _line_tracks(notes, n, scoop=-14.0, legato_dip=0.82, att=0.028, rel=0.045, rng=None):
    """Monophonic line -> per-sample pitch (midi, float), amplitude envelope and a 'pressure' curve."""
    pitch = np.full(n, np.nan)
    amp = np.zeros(n)
    cents = np.zeros(n)
    shake = np.zeros(n)
    notes = sorted(notes, key=lambda e: e["t"])
    for j, e in enumerate(notes):
        if e["t"] < 0:                       # pickup grace before t=0: squeeze it into the start
            e = dict(e, dur=max(e["dur"] + e["t"], 0.02), t=0.0)
        i0 = int(round(e["t"] * SR))
        nd = max(int(e["dur"] * SR), 8)
        i1 = min(i0 + nd, n)
        if i0 >= n:
            continue
        nxt = notes[j + 1] if j + 1 < len(notes) else None
        legato_next = nxt is not None and nxt.get("art") in ("leg", "grace_leg") and \
            int(round(nxt["t"] * SR)) <= i1 + int(0.01 * SR)
        r = 0 if legato_next else int(rel * SR)
        iend = min(i1 + r, n)
        pitch[i0:iend] = e["midi"]
        t = np.arange(iend - i0) / SR
        v = e.get("vel", 0.8)
        art = e.get("art", "tongue")
        if art in ("leg", "grace_leg"):
            a = np.ones_like(t) * v
            a *= 1 - (1 - legato_dip) * np.exp(-t / 0.010)
        else:
            aa = e.get("att", att)
            a = v * (1 - np.exp(-t / (aa / 3))) ** 1.3
            c = scoop * np.exp(-t / 0.03)
            cents[i0:iend] += c
        sw = e.get("swell", 0.0)            # bellows swell over the note (+/- fraction)
        if sw:
            a *= 1 + sw * np.clip(t / max(e["dur"], 0.05), 0, 1)
        if r:
            k = int(min(nd, iend - i0))
            a[k:] *= np.exp(-(t[k:] - t[k]) / (rel / 3.5))
        amp[i0:iend] = np.maximum(amp[i0:iend], a) if art not in ("leg", "grace_leg") else a
        if e.get("shake"):
            rate = e["shake"]
            sh = 0.5 * (1 - np.cos(2 * np.pi * rate * t))
            on = np.clip((t - e.get("shake_from", 0.0)) / 0.04, 0, 1)
            shake[i0:iend] = np.maximum(shake[i0:iend], sh * on * e.get("shake_depth", 0.55))
        if e.get("vib"):
            dep = e["vib"] * np.clip((t - 0.18) / 0.25, 0, 1)
            cents[i0:iend] += dep * np.sin(2 * np.pi * 5.2 * t)
    # fill pitch gaps (keep the oscillator running on the last pitch -> no phase resets)
    idx = np.where(~np.isnan(pitch))[0]
    if len(idx) == 0:
        return None
    first = idx[0]
    pitch[:first] = pitch[first]
    # forward fill
    m = np.isnan(pitch)
    ii = np.where(~m, np.arange(n), 0)
    np.maximum.accumulate(ii, out=ii)
    pitch = pitch[ii]
    # pitch steps smoothed over ~3 ms (button change), plus cents
    pitch = onepole_lp(pitch, 55.0)
    amp = onepole_lp(amp, 400.0)
    return pitch + cents / 100.0, amp, shake


def bayan(notes, total_n, seed=11, detune=7.0, low=0.30, bright=1.0, air=0.006, fmax=7000.0,
          reed_tilt=0.85, beat_fmax=1500.0, beat_hz=None, keyclick=0.0, phrases=None):
    """Render a monophonic bayan line (mono).
    beat_hz  : if given, the second reed is offset by a constant number of Hz (constant tremolo rate
               between the reeds at every pitch, like a 'musette' tuned accordion) instead of `detune` cents.
    keyclick : level of the short key/valve onset (pallet opening: a noisy click + a soft low thump)
               on every tongued (non-legato) note.
    phrases  : list of (t0, t1): a bellows-pressure arc per phrase (push swells, then sags towards the
               bellows change) with a tiny dip at the reversal."""
    rng = np.random.default_rng(seed)
    tr = _line_tracks(notes, total_n, rng=rng)
    if tr is None:
        return np.zeros(total_n)
    pm, amp, shake = tr
    n = total_n
    out = np.zeros(n)
    act = np.where(amp > 1e-4)[0]
    if len(act) == 0:
        return out
    # bellows pressure per phrase
    press = np.ones(n)
    if phrases:
        tt = np.arange(n) / SR
        for t0, t1 in phrases:
            m = (tt >= t0) & (tt < t1)
            u = (tt[m] - t0) / (t1 - t0)
            press[m] = 0.86 + 0.2 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 0.7 - 0.06 * u
            k = int(t0 * SR)                              # reversal dip
            d = int(0.06 * SR)
            if 0 < k < n - d:
                press[k:k + d] *= 1 - 0.18 * np.sin(np.pi * np.arange(d) / d)
        press *= 1 + 0.025 * smooth_noise(n, 1.3, rng)
        press = onepole_lp(press, 30.0)
    # only synthesise where something sounds (speed)
    segs = []
    i = act[0]
    s0 = act[0]
    gaps = np.where(np.diff(act) > int(0.05 * SR))[0]
    starts = [act[0]] + [act[g + 1] for g in gaps]
    ends = [act[g] for g in gaps] + [act[-1]]
    for s, e in zip(starts, ends):
        s = max(s - 64, 0)
        e = min(e + 64, n)
        f = midi_hz(pm[s:e])
        seg = np.zeros(e - s)
        # the second reed (tuned `detune` cents apart) only carries the lower partials: the slow beating
        # lives in the warm body of the tone, while the top stays steady (beating upper partials read as
        # grit/buzz -- measured with grit_check.py)
        reeds = [(-0.35 * detune, 1.0, 0, fmax), (0.65 * detune, 0.9, 1, beat_fmax)]
        if low > 0:
            reeds.append((-1200 + 1.5, low, 2, fmax / 2))
        for cents, g, kseed, fm in reeds:
            r2 = np.random.default_rng(seed * 10 + kseed)
            ff = f * 2 ** ((cents + 0.8 * smooth_noise(len(f), 2.0, r2)) / 1200)
            if beat_hz is not None and kseed < 2:
                hz = (-0.35 if kseed == 0 else 0.65) * beat_hz
                ff = f * 2 ** (0.8 * smooth_noise(len(f), 2.0, r2) / 1200) + hz
            ph = 2 * np.pi * np.cumsum(ff) / SR + r2.uniform(0, 6.28)
            K = 40
            k = np.arange(1, K + 1)
            amps = k ** (-reed_tilt) * (1 + 0.18 * r2.standard_normal(K))
            amps[1] *= 0.85
            amps = np.abs(amps)
            seg += g * _additive(ph, ff, amps, len(f), fm)
        a = amp[s:e] * (1 - shake[s:e]) * press[s:e]
        # pressure-dependent brightness: louder bellows -> more upper partials
        fc = np.minimum(f * (2.5 + 7.0 * bright * np.clip(a, 0, 1.3)) + 500, 7000)
        y = svf_tv(seg * a, fc, 0.65, 0)
        nz = butter(rng.standard_normal(len(y)), "band", [900, 3800])
        y += nz * a * air
        out[s:e] += y
    # key / pallet onset on tongued notes
    if keyclick > 0:
        for e in notes:
            if e.get("art", "tongue") in ("leg", "grace_leg") or e["t"] < 0:
                continue
            i0 = int(e["t"] * SR)
            L = int(0.03 * SR)
            if i0 + L >= n:
                continue
            t = np.arange(L) / SR
            nz = butter(rng.standard_normal(L), "band", [1200, 5000]) * np.exp(-t / 0.004)
            th = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.008) * 0.5
            out[i0:i0 + L] += (nz + th) * keyclick * e.get("vel", 0.8)
    # reed chamber / cassotto formants
    out = filt(out, "peak", 1050, 1.1, 4.0)
    out = filt(out, "peak", 2500, 1.6, 2.5)
    out = filt(out, "peak", 420, 0.9, -2.0)
    out = filt(out, "highshelf", 5200, 0.7, -7.0)
    out = filt(out, "hp", 110, 0.7)
    return out * 0.32


# ============================================================================
# VIOLIN (Tetanus bowed fiddle, quieter rosin noise)
# ============================================================================
VIOLIN_MODES = [(275, 0.020, 0.7), (440, 0.014, 0.9), (530, 0.012, 1.0), (700, 0.010, 0.45),
                (1000, 0.008, 0.35), (2400, 0.004, 0.55), (3000, 0.0035, 0.5), (3600, 0.003, 0.3)]


def _violin_emph(f):
    hill = np.exp(-0.5 * (np.log(f / 2700) / 0.25) ** 2)
    lowb = np.exp(-0.5 * (np.log(f / 480) / 0.35) ** 2)
    nasal = 1 - 0.5 * np.exp(-0.5 * (np.log(f / 1500) / 0.2) ** 2)
    return (0.4 + hill * 1.2 + lowb * 0.8) * nasal


VIOLIN_BODY = body_ir(11, VIOLIN_MODES, n_rand=70, emph=_violin_emph)


def fiddle_note(midi, dur, vel=0.8, art="detache", glide_from=None, rng=None, vib=1.0, bright=1.0,
                glide_t=None, noise=0.5, att=None):
    rng = rng or np.random.default_rng()
    rel = {"accent": 0.06, "detache": 0.07, "legato": 0.10}[art]
    n = int((dur + rel + 0.01) * SR)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    cents = np.zeros(n)
    if glide_from is not None:
        d = (glide_from - midi) * 100.0
        gt = glide_t or 0.06
        cents += d * np.clip(1 - t / gt, 0, 1) ** 2      # audible portamento slide
    else:
        scoop = {"accent": -18, "detache": -14, "legato": -22}[art]
        cents += scoop * np.exp(-t / 0.04)
    if dur > 0.2:
        rate = 5.5 + rng.uniform(-0.3, 0.3)
        depth = 18.0 * vib * (1 - np.exp(-np.maximum(t - 0.12, 0) / 0.14))
        cents += depth * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6.28))
    cents += 2.0 * smooth_noise(n, 9.0, rng)
    f = f0 * 2 ** (cents / 1200.0)
    phase = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6.28)
    K = int(min(40, 12000 / f0))
    k = np.arange(1, K + 1)
    beta = rng.uniform(0.09, 0.12)
    slope = 1.1 + 0.45 * (1 - vel)
    amps = (1.0 / k ** slope) * (0.25 + 0.75 * np.abs(np.sin(np.pi * k * beta)))
    src = _additive(phase, f, amps, n, 12000.0)
    nd = int(dur * SR)
    a = att or {"accent": 0.012, "detache": 0.03, "legato": 0.07}[art]
    peak = {"accent": 1.35, "detache": 1.08, "legato": 1.0}[art]
    sus = {"accent": 0.8, "detache": 0.92, "legato": 0.96}[art]
    att = np.minimum(t / a, 1.0) ** 1.4
    dec = sus + (peak - sus) * np.exp(-np.maximum(t - a, 0) / 0.07)
    swell = 1 + 0.15 * np.clip((t - 0.15) / max(dur, 0.2), 0, 1)
    env = att * dec * swell
    env[nd:] = env[nd - 1 if nd > 0 else 0] * np.exp(-(t[nd:] - t[nd]) / (rel / 3.5))
    env *= 1 + 0.035 * smooth_noise(n, 12.0, rng)
    bite = np.exp(-t / 0.03)
    fc = np.minimum(f0 * (3.5 + 7.0 * vel * bright * np.clip(env, 0, 1.4) + 5.0 * bite * vel) + 800, 6500)
    y = svf_tv(src * env, fc, 0.6, 0)
    nz = butter(rng.standard_normal(n), "band", [1500, 5000])
    y += nz * env * (0.006 + 0.03 * bite) * vel * noise
    return y * vel


def violin(notes, total_n, seed=3, bright=1.0, vib=1.0):
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + SR)
    for nt in notes:
        y = fiddle_note(nt["midi"], nt["dur"], nt.get("vel", 0.8), nt.get("art", "detache"),
                        nt.get("glide"), rng, vib=nt.get("vib", vib), bright=bright,
                        glide_t=nt.get("glide_t"))
        i0 = int(round(nt["t"] * SR))
        if i0 < 0:
            continue
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    wet = oaconvolve(dry, VIOLIN_BODY)[: len(dry)]
    wet = filt(wet, "peak", 2800, 0.9, 3.0)
    wet = filt(wet, "peak", 600, 1.2, -2.5)
    wet = filt(wet, "highshelf", 6000, 0.7, -7)
    wet = butter(wet, "low", 8500, order=2)
    wet = filt(wet, "hp", 160, 0.7)
    return wet[:total_n]


CELLO_MODES = [(100, 0.03, 0.8), (190, 0.02, 1.0), (230, 0.02, 0.8), (400, 0.012, 0.5),
               (800, 0.008, 0.3), (1500, 0.005, 0.3)]
CELLO_BODY = body_ir(12, CELLO_MODES, n_rand=50, fmin=90, fmax=4000, decay=(0.006, 0.04))


def cello_pad(notes, total_n, seed=41):
    """warm, soft bowed low-string pad (full_v3 warm section only): slow bow attack, gentle vibrato,
    almost no rosin noise, dark top."""
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + SR)
    for nt in notes:
        y = fiddle_note(nt["midi"], nt["dur"], nt.get("vel", 0.6), "legato", None, rng, vib=0.5,
                        bright=0.45, noise=0.15, att=nt.get("att", 0.35))
        i0 = int(round(nt["t"] * SR))
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    wet = oaconvolve(dry, CELLO_BODY)[: len(dry)]
    wet = butter(wet, "low", 2500, order=2)
    wet = filt(wet, "hp", 50, 0.7)
    return wet[:total_n]


# ============================================================================
# CIMBALOM (KS courses, felt hammers)
# ============================================================================
@njit(cache=True)
def _ks(n, period, exc, g, s, apc):
    N = int(period - s - 0.5)
    if N < 2:
        N = 2
    buf = np.zeros(N + 2)
    out = np.zeros(n)
    idx = 0
    prev = 0.0
    ap_x1 = 0.0
    ap_y1 = 0.0
    ne = exc.shape[0]
    for i in range(n):
        x = buf[idx]
        lp = (1.0 - s) * x + s * prev
        prev = x
        ap = apc * lp + ap_x1 - apc * ap_y1
        ap_x1 = lp
        ap_y1 = ap
        v = g * ap
        if i < ne:
            v += exc[i]
        buf[idx] = v
        out[i] = x
        idx += 1
        if idx >= N:
            idx = 0
    return out


def ks_string(f0, dur, exc, t60=2.0, s=0.2):
    period = SR / f0
    N = int(period - s - 0.5)
    frac = min(max(period - s - N, 0.05), 0.95)
    apc = (1 - frac) / (1 + frac)
    g = 10 ** (-3.0 / (t60 * f0))
    return _ks(int(dur * SR), period, exc.astype(np.float64), g, s, apc)


def hammer_exc(width_ms, vel, rng, pos=0.13, f0=440.0):
    w = max(int(width_ms * 0.001 * SR), 2)
    e = np.sin(np.pi * np.arange(w) / w) ** 2
    e = e + 0.08 * rng.standard_normal(w) * e
    d = max(int(pos * SR / f0), 1)
    e2 = np.concatenate([e, np.zeros(d)])
    e2[d:] -= e * 0.8
    return e2 * vel


CIMB_BODY = body_ir(21, [(110, 0.04, 0.6), (190, 0.03, 1.0), (330, 0.02, 0.7), (560, 0.012, 0.5),
                         (1000, 0.008, 0.3)], n_rand=60, fmin=100, fmax=5000, decay=(0.006, 0.06),
                    length=0.3)


def cimbalom_note(midi, vel, rng, ring=1.2, hard=0.8, damp=None):
    f0 = float(midi_hz(midi))
    out = 0
    for det in (-1.8, -0.4, 0.7, 2.1):            # four-string course
        f = f0 * 2 ** (det / 1200)
        exc = hammer_exc(0.9 / hard + rng.uniform(-0.05, 0.05), vel, rng, pos=0.12, f0=f)
        t60 = ring * (440 / f0) ** 0.3 * rng.uniform(0.9, 1.1)
        out = out + ks_string(f, min(ring * 1.2, 2.2), exc, t60=t60, s=0.22 + 0.08 * (1 - vel))
    n = len(out)
    t = np.arange(n) / SR
    if damp is not None:
        out *= np.where(t < damp, 1.0, np.exp(-(t - damp) / 0.05))
    return out / 4


def cimbalom(notes, total_n, seed=5, ring=1.0):
    rng = np.random.default_rng(seed)
    dry = np.zeros(total_n + 3 * SR)
    for nt in notes:
        y = cimbalom_note(nt["midi"], nt.get("vel", 0.8), rng, ring=nt.get("ring", ring),
                          hard=nt.get("hard", 0.8), damp=nt.get("damp"))
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(dry))
        dry[i0:i1] += y[: i1 - i0]
    wet = 0.6 * oaconvolve(dry, CIMB_BODY)[: len(dry)] + 0.4 * dry
    wet = filt(wet, "hp", 140, 0.7)
    wet = filt(wet, "peak", 2400, 1.0, 1.5)
    wet = filt(wet, "highshelf", 6000, 0.7, -5)
    return wet[:total_n]


# ============================================================================
# BASS + KICK
# ============================================================================
@njit(cache=True)
def _polyblep_saw(f, phase0):
    n = f.shape[0]
    out = np.zeros(n)
    ph = phase0
    for i in range(n):
        dt = f[i] / 48000.0
        v = 2.0 * ph - 1.0
        if ph < dt:
            x = ph / dt
            v -= x + x - x * x - 1.0
        elif ph > 1.0 - dt:
            x = (ph - 1.0) / dt
            v -= x * x + x + x + 1.0
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


def bass_note(midi, dur, vel=1.0, rng=None, tone=1.0, decay=None):
    rng = rng or np.random.default_rng()
    n = int((dur + 0.07) * SR)          # room for a smooth release (no click when a note ends in the open)
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi))
    f = np.full(n, f0) * (1 + 0.006 * np.exp(-t / 0.012))
    saw = _polyblep_saw(f, rng.uniform())
    saw2 = _polyblep_saw(f * 1.003, rng.uniform())
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
    fenv = np.exp(-t / 0.045)
    fc = 120 + 1100 * vel * tone * fenv + 220 * tone
    body = svf_tv((saw + 0.6 * saw2) * 0.5, fc, 1.0, 0)
    amp = np.minimum(t / 0.004, 1) * (0.8 + 0.2 * np.exp(-t / 0.06))
    nd = int(dur * SR)
    amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.012) * np.clip(1 - (t[nd:] - t[nd]) / 0.07, 0, 1)
    if decay:                      # a ringing final note (natural decay instead of a held cut)
        amp *= np.exp(-t / decay)
    return (softclip(body * 1.6, 1.4) * 0.5 + sub * 0.85) * amp * vel


def bass(notes, total_n, seed=9, tone=1.0):
    rng = np.random.default_rng(seed)
    out = np.zeros(total_n + SR)
    for nt in notes:
        y = bass_note(nt["midi"], nt["dur"], nt.get("vel", 1.0), rng, nt.get("tone", tone), nt.get("decay"))
        i0 = max(int(round(nt["t"] * SR)), 0)
        i1 = min(i0 + len(y), len(out))
        out[i0:i1] += y[: i1 - i0]
    return out[:total_n]


def kick(vel=1.0, rng=None, tail_hz=46.0, length=0.48, decay=0.21):
    rng = rng or np.random.default_rng()
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tail_hz + 120 * np.exp(-t / 0.030) + 45 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / decay) * np.minimum(t / 0.0015, 1)
    body *= np.where(t > length - 0.07, np.exp(-(t - (length - 0.07)) / 0.018), 1)
    click = butter(rng.standard_normal(n), "band", [1500, 5000]) * np.exp(-t / 0.002) * 0.18
    knock = np.sin(2 * np.pi * 170 * t) * np.exp(-t / 0.012) * 0.22
    return (softclip(body * 1.5 + knock, 1.25) + click) * vel


def kick_d(vel=1.0, rng=None, skin=0.35):
    """B's own kick: deep and round, tuned to D (tail D1 36.7 Hz + a D2 73.4 Hz body partial so it
    still reads on small speakers), slower pitch drop, soft knock, layered with the tapan's skin."""
    rng = rng or np.random.default_rng()
    length = 0.55
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 36.71 + 95 * np.exp(-t / 0.040) + 30 * np.exp(-t / 0.006)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t / 0.24) * np.minimum(t / 0.002, 1)
    # the D1 fundamental is kept modest (phones cannot play it, and it would eat headroom); the D2 partial
    # carries the round body
    body = 0.55 * np.sin(ph) * env + 0.85 * np.sin(2 * ph + 0.4) * np.exp(-t / 0.15) * np.minimum(t / 0.002, 1)
    body *= np.where(t > length - 0.08, np.exp(-(t - (length - 0.08)) / 0.02), 1)
    knock = np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.010) * 0.15
    y = softclip(body * 1.35 + knock, 1.15)
    sk = hit("tapan", 1.0, rng, 0.25).mean(1)
    sk = butter(sk, "high", 110, order=2)
    sk = sk / (np.abs(sk).max() + 1e-9)
    m = min(len(sk), n)
    y[:m] += sk[:m] * skin
    return y * vel


# ============================================================================
# SAMPLED PERCUSSION (VCSL)
# ============================================================================
_KIT = {}
_PATS = {
    "doum": "Membranophones/Struck Membranophones/Darbuka/Darbuka_1_hit_vl*_rr*.wav",
    "tek": "Membranophones/Struck Membranophones/Darbuka/Darbuka_2_hit_vl*_rr*.wav",
    "ka": "Membranophones/Struck Membranophones/Darbuka/Darbuka_3_hit_vl*_rr*.wav",
    "slap": "Membranophones/Struck Membranophones/Darbuka/Darbuka_4_hit_vl*_rr*.wav",
    "frame": "Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr*_Sum.wav",
    "frame_m": "Membranophones/Struck Membranophones/Frame Drum/HDrumL_HitMuted_v3_rr*_Sum.wav",
    "tapan": "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v5_rr*_Sum.wav",
    "tamb": "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v2_rr1_Mid.wav",
    "tamb2": "Idiophones/Struck Idiophones/Tambourine 2/Tamb2_Hit_v*_Mid.wav",
    "tshake": "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Shake_rr2_Mid.wav",
    "clap": "Idiophones/Struck Idiophones/Claps/Clap_rr*.wav",
}


def _load(p):
    x, sr = sf.read(p, always_2d=True)
    if sr == 44100:
        x = resample_poly(x, 160, 147, axis=0)
    else:
        assert sr == SR, sr
    a = np.abs(x).max(1)
    i0 = int(np.argmax(a > 0.05 * a.max()))
    x = x[max(i0 - 24, 0):]
    # fade tail
    m = len(x)
    fl = min(int(0.03 * SR), m // 4)
    x[-fl:] *= np.linspace(1, 0, fl)[:, None]
    return x / (np.abs(x).max() + 1e-9)


def kit(name):
    if name not in _KIT:
        fs = sorted(glob.glob(os.path.join(VCSL, _PATS[name])))
        assert fs, name
        _KIT[name] = [_load(p) for p in fs]
    return _KIT[name]


def hit(name, vel, rng, maxlen=None):
    xs = kit(name)
    x = xs[int(rng.integers(len(xs)))].copy()
    if maxlen:
        m = int(maxlen * SR)
        if len(x) > m:
            x = x[:m]
            fl = int(0.02 * SR)
            x[-fl:] *= np.linspace(1, 0, fl)[:, None]
    return x * vel


def clap(vel, rng):
    """real VCSL group clap layered with a tight synthetic clap (keeps the attack on the grid)"""
    a = hit("clap", vel * 0.8, rng, 0.45).mean(1)
    b = synth_clap(vel, rng)
    out = np.zeros(max(len(a), len(b)))
    out[:len(a)] += a
    out[:len(b)] += b
    return out


def synth_clap(vel, rng):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    e = np.zeros(n)
    for k, d in enumerate([0.0, 0.008, 0.017, 0.024]):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.005 if k < 3 else 0.06))
    y = butter(nz, "band", [900, 4800]) * e
    y = filt(y, "peak", 1250, 1.5, 4)
    return y * vel * 0.5


def shaker(vel, rng):
    n = int(0.11 * SR)
    t = np.arange(n) / SR
    e = (t / 0.010) ** 2 * np.exp(-t / 0.016)
    e /= e.max()
    y = butter(rng.standard_normal(n), "band", [3500, 9500]) * e
    return y * vel * 0.3
