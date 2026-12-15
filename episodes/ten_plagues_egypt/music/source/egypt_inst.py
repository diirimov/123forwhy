"""THE 10 PLAGUES OF EGYPT — instrument models (new for this episode).

No sampled melodic instruments exist for these colours, and the user rejects "cheap MIDI-like instruments",
so every melodic voice is a physical or additive model with per-note humanisation:

  oud()       fretless Arabic lute: double courses (two strings, two polarisations each) on a fractional-delay
              waveguide with a continuous pitch curve (slides, vibrato, scoops), a risha (eagle-feather plectrum)
              excitation with pluck-position comb, risha TREMOLO on long notes, left-hand hammer-ons, finger damping
              between notes and a bowl-back body (Helmholtz + plate modes, nasal 1.2 kHz).
  qanun()     trapezoid zither: triple courses, bright metal-tipped plectra, long ring, played in octaves,
              tremolo and glissando runs (used as the transition "risers" instead of noise sweeps).
  ney()       end-blown reed flute: additive harmonic stack (strong fundamental, weak upper partials) with breath
              noise locked to the harmonics (AM noise), a soft breath onset, scoops, slides, delayed vibrato,
              grace flicks.  The breath is low-passed (< 3.2 kHz): air, never hiss or grit.
  strings()   Egyptian firqa string section (unison violins): additive bowed stack through violin-body formants,
              NO friction model (so no rosin scrape — the grit the user rejected on Vampire V2), 6 desks with
              detune/timing scatter, marcato stabs, slides, tremolo.
  bass_*()    three different electronic basses: bounce (A), heavy/rolling (B), elastic glide (C).
  kick(), snap(), hat(), shaker(), boom(), riq_synth()  — electronic and synthesised percussion.
"""
import numpy as np
from numba import njit
from scipy.ndimage import uniform_filter1d
from scipy.signal import oaconvolve
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, butter, filt, softclip, smooth_noise, svf_tv, string_wg, body_ir


# =====================================================================================================  OUD
def _oud_emph(f):
    # bowl-back lute: warm low-mids, a nasal presence near 1.2 kHz, little air above 4 kHz
    low = np.exp(-0.5 * (np.log(f / 230) / 0.45) ** 2) * 1.0
    nasal = np.exp(-0.5 * (np.log(f / 1250) / 0.30) ** 2) * 0.75
    top = 1.0 / (1 + (f / 4200) ** 3)
    return (0.35 + low + nasal) * top


OUD_MODES = [(108, 0.030, 1.1), (195, 0.022, 0.9), (290, 0.018, 0.8), (410, 0.014, 0.55),
             (570, 0.011, 0.45), (760, 0.009, 0.35), (1180, 0.007, 0.45), (1650, 0.005, 0.25),
             (2500, 0.004, 0.15)]
OUD_BODY = body_ir(41, OUD_MODES, n_rand=60, fmin=100, fmax=5000, decay=(0.005, 0.035), emph=_oud_emph,
                   length=0.16)


def _risha(L, bright, rng, up=False):
    """plectrum excitation: an asymmetric push-and-release, brighter with velocity; up-strokes a bit softer."""
    n = max(8, int(L))
    t = np.linspace(0, 1, n)
    e = np.sin(np.pi * t) ** (1.5 if not up else 2.2)
    e = e * (1.0 - 0.35 * t)
    e = e + rng.standard_normal(n) * 0.25 * e
    e = D.onepole_lp(e, 1500 + 9500 * bright)
    return e


def oud(notes, total, seed=0, course_detune=1.3, pos=(0.11, 0.17), bright=1.0, t60_scale=1.0,
        tick=0.035, body_mix=0.75):
    """notes: list of dicts {t, dur, m (midi), v, glide (s, slide from previous pitch; 0 = new pluck),
         slide_from (midi: scoop/slide into the note from this pitch over 'glide'), vib (cents),
         trem (strokes per second for risha tremolo, 0 = none), hammer (True: left-hand only, no pluck),
         ring (True: don't damp at the next note)}.   Returns mono (dry + body)."""
    rng = np.random.default_rng(seed)
    n_tot = int((total + 2.0) * SR)
    out = np.zeros(n_tot)
    clicks = np.zeros(n_tot)
    notes = sorted(notes, key=lambda q: q["t"])
    prev_m = None
    for idx, nt in enumerate(notes):
        m = float(nt["m"])
        v = float(nt.get("v", 0.8)) * rng.uniform(0.94, 1.04)
        t0 = nt["t"] + rng.normal(0, 0.0012)
        dur = nt["dur"]
        # end of the note: the next note's start (finger damping) unless it rings
        nxt = notes[idx + 1]["t"] if idx + 1 < len(notes) else t0 + dur + 0.6
        ring = nt.get("ring", False)
        t_end = t0 + max(dur, 0.04) + (0.9 if ring else 0.0)
        if not ring:
            t_end = min(t_end + 0.25, max(nxt + 0.012, t0 + 0.05))
        n = int((t_end - t0 + 0.06) * SR)
        if n <= 0:
            continue
        tt = np.arange(n) / SR
        # ---- pitch curve -----------------------------------------------------------------------
        cents = np.zeros(n)
        sf_ = nt.get("slide_from", None)
        gl = nt.get("glide", 0.0)
        if sf_ is None and gl > 0 and prev_m is not None:
            sf_ = prev_m
        if sf_ is not None and gl > 0:
            k = int(gl * SR)
            seg = (sf_ - m) * 100.0 * (1 - (0.5 - 0.5 * np.cos(np.pi * np.clip(np.arange(n) / max(k, 1), 0, 1))))
            cents += seg
        else:
            cents += -8.0 * np.exp(-tt / 0.012)          # tiny pluck pitch-bend (string tension)
        vib = nt.get("vib", 0.0)
        if vib > 0 and dur > 0.2:
            rate = 5.6 + rng.uniform(-0.4, 0.4)
            grow = np.clip((tt - 0.12) / 0.18, 0, 1)
            cents += vib * grow * np.sin(2 * np.pi * rate * tt + rng.uniform(0, 6.28))
        cents += 1.8 * smooth_noise(n, 7.0, rng)
        f = mtof(m) * 2 ** (cents / 1200.0)
        # ---- excitation(s) -------------------------------------------------------------------
        f0 = float(mtof(m))
        Lp = SR / f0
        exc = np.zeros(n)
        strokes = []
        if not nt.get("hammer", False):
            strokes.append((0.0, v, False))
            trem = nt.get("trem", 0.0)
            if trem > 0 and dur > 2.2 / trem:
                k = 1
                while k / trem < dur - 0.03:
                    tv = v * (0.62 + 0.18 * np.sin(k * 1.7)) * rng.uniform(0.9, 1.05)
                    strokes.append((k / trem + rng.normal(0, 0.003), tv, k % 2 == 1))
                    k += 1
        else:
            strokes.append((0.0, v * 0.45, True))
        for (ts, sv, up) in strokes:
            i = int(ts * SR)
            if i >= n:
                continue
            br = np.clip(bright * (0.35 + 0.75 * sv), 0.1, 1.3)
            width = Lp * (0.32 + 0.25 * (1 - sv)) * (1.25 if up else 1.0)
            e = _risha(width, br, rng, up) * sv
            P = max(1, int(Lp * rng.uniform(*pos)))
            e = np.concatenate([e, np.zeros(P)]) - np.concatenate([np.zeros(P), e]) * 0.92
            j = min(n, i + len(e))
            exc[i:j] += e[:j - i]
            # plectrum tick (feather on gut): tiny, band-limited
            ci = int((t0 + ts) * SR)
            K = int(0.004 * SR)
            if 0 <= ci < n_tot - K:
                clicks[ci:ci + K] += rng.standard_normal(K) * np.exp(-np.arange(K) / (0.0008 * SR)) * sv * tick
        # ---- damping at the end (finger lifts / next note) --------------------------------------
        damp = np.ones(n)
        kd = int((t_end - t0) * SR)
        if kd < n:
            damp[kd:] = 0.985
        # ---- two strings of the course, two polarisations each --------------------------------
        t60 = t60_scale * 1.9 * (196.0 / f0) ** 0.42
        y = np.zeros(n)
        for si, det in enumerate((-course_detune / 2, course_detune / 2)):
            delay = int((0.0016 + rng.uniform(0, 0.0022)) * SR) * si
            ex = np.concatenate([np.zeros(delay), exc[:n - delay]]) if delay else exc
            for pol, (pd, gm, s, lev) in enumerate(((0.0, 1.0, 0.16, 0.65), (0.7, 0.997, 0.24, 0.35))):
                fc = f * 2 ** ((det + pd) / 1200.0)
                y += string_wg(fc, ex * (1.0 if pol == 0 else 0.75), t60 * gm, s=s, damp=damp) * lev
        # end fade (avoid clicks when the note is cut)
        fe = int(0.03 * SR)
        if n > fe:
            y[-fe:] *= np.cos(np.linspace(0, np.pi / 2, fe)) ** 2
        D.add_at(out, y, int(t0 * SR))
        prev_m = m
    wet = oaconvolve(out, OUD_BODY)[: len(out)]
    y = body_mix * wet / (np.std(wet) + 1e-12) + (1 - body_mix) * out / (np.std(out) + 1e-12)
    y = y * np.std(out)
    y += butter(clicks, "band", [1800, 5200]) * 0.6
    y = hp(y, 75)
    y = peq(y, 330, -1.5, 0.9)          # de-box
    y = filt(y, "highshelf", 5500, 0.7, -4.0)
    return y[: int(total * SR)]


# =====================================================================================================  QANUN
QANUN_BODY = body_ir(52, [(160, 0.03, 0.6), (270, 0.025, 0.9), (420, 0.02, 0.8), (690, 0.014, 0.6),
                          (1150, 0.010, 0.7), (1900, 0.007, 0.55), (2900, 0.005, 0.35)],
                     n_rand=24, fmin=140, fmax=3500, decay=(0.003, 0.015), length=0.12)


def qanun(notes, total, seed=0, octave=0.45, bright=1.0, ring=1.0, pos=(0.09, 0.13)):
    """notes: dicts {t, dur, m, v, oct (bool: add the lower octave, default True), trem (strokes/s)}.
    Each note: a triple course plucked by a metal-tipped plectrum, rings until damped (the left hand damps
    with the other finger: we damp at dur + 0.15 s unless 'let' is set)."""
    rng = np.random.default_rng(seed)
    n_tot = int((total + 3.0) * SR)
    out = np.zeros(n_tot)
    for nt in notes:
        m0 = float(nt["m"])
        v0 = float(nt.get("v", 0.8))
        layers = [(m0, v0)]
        if nt.get("oct", True) and octave > 0:
            layers.append((m0 - 12, v0 * octave))
        for li, (m, v) in enumerate(layers):
            v = v * rng.uniform(0.93, 1.04)
            t0 = nt["t"] + rng.normal(0, 0.0015) + (0.004 * li)
            dur = nt["dur"]
            hold = dur + (2.0 * ring if nt.get("let", False) else 0.15 * ring)
            n = int((hold + 0.12) * SR)
            f0 = float(mtof(m))
            Lp = SR / f0
            f = np.full(n, f0) * 2 ** ((-5 * np.exp(-np.arange(n) / SR / 0.01)) / 1200)
            exc = np.zeros(n)
            strokes = [(0.0, v)]
            tr = nt.get("trem", 0.0)
            if tr > 0:
                k = 1
                while k / tr < dur - 0.03:
                    strokes.append((k / tr + rng.normal(0, 0.002), v * rng.uniform(0.55, 0.75)))
                    k += 1
            for (ts, sv) in strokes:
                i = int(ts * SR)
                w = max(6, int(Lp * (0.16 + 0.12 * (1 - sv))))
                e = np.hanning(w) * (1 + 0.06 * rng.standard_normal(w))
                e = D.onepole_lp(e, 2500 + 7000 * bright * sv) * sv
                P = max(1, int(Lp * rng.uniform(*pos)))
                e = np.concatenate([e, np.zeros(P)]) - np.concatenate([np.zeros(P), e]) * 0.9
                j = min(n, i + len(e))
                exc[i:j] += e[:j - i]
            damp = np.ones(n)
            kd = int(hold * SR)
            damp[kd:] = 0.982
            t60 = ring * 2.6 * (262.0 / f0) ** 0.35
            y = np.zeros(n)
            for det in (-1.8, 0.2, 1.9):
                ff = f * 2 ** ((det + rng.normal(0, 0.4)) / 1200)
                y += string_wg(ff, exc, t60 * rng.uniform(0.92, 1.05), s=0.07, damp=damp)
            fe = int(0.02 * SR)
            y[-fe:] *= np.cos(np.linspace(0, np.pi / 2, fe)) ** 2
            D.add_at(out, y / 3, int(t0 * SR))
    wet = oaconvolve(out, QANUN_BODY)[: len(out)]
    y = 0.35 * wet / (np.std(wet) + 1e-12) + 0.65 * out / (np.std(out) + 1e-12)
    y = y * np.std(out)
    y = hp(y, 120)
    y = peq(y, 2600, 2.0, 1.0)
    y = filt(y, "highshelf", 7500, 0.7, -5.0)
    y = butter(y, "low", 11000)
    return y[: int(total * SR)]


def qanun_gliss(t_end, m_from, m_to, scale, dur=0.45, v=0.6):
    """a fast glissando run (scale degrees as midi pitch classes) landing exactly at t_end on m_to."""
    pcs = sorted(set(int(p) % 12 for p in scale))
    lo, hi = min(m_from, m_to), max(m_from, m_to)
    seq = [p for p in range(int(lo), int(hi) + 1) if p % 12 in pcs]
    if m_from > m_to:
        seq = seq[::-1]
    k = len(seq)
    out = []
    for i, p in enumerate(seq):
        u = i / max(k - 1, 1)
        tt = t_end - dur * (1 - u) ** 0.85
        out.append(dict(t=tt, dur=0.12, m=p, v=v * (0.45 + 0.55 * u), oct=False))
    return out


# =====================================================================================================  NEY
@njit(cache=True)
def _harm_sum(phase, f, amps, n, fmax):
    out = np.zeros(n)
    K = amps.shape[0]
    for k in range(K):
        kk = k + 1
        for i in range(n):
            if f[i] * kk < fmax:
                out[i] += amps[k, i] * np.sin(kk * phase[i])
    return out


def ney(notes, total, seed=0, breath=0.22, vib_cents=14.0, dark=1.0, flick=True):
    """One continuous breath line (adjacent notes are slurred; a gap > 60 ms re-attacks).
    notes: dicts {t, dur, m, v, scoop (cents, default -45 on attacks), glide (s, slur time from the previous
    note), vib (cents), grace (midi of an upper-neighbour flick before the note, 35 ms), accent (0..1)}."""
    rng = np.random.default_rng(seed)
    n = int((total + 1.0) * SR)
    tt = np.arange(n) / SR
    base = np.zeros(n)
    amp = np.zeros(n)
    cents = np.zeros(n)
    vibd = np.zeros(n)
    acc = np.zeros(n)
    notes = sorted(notes, key=lambda q: q["t"])
    prev_end = -1.0
    prev_m = None
    first = True
    for nt in notes:
        m = float(nt["m"])
        a = int(nt["t"] * SR)
        b = min(n, int((nt["t"] + nt["dur"]) * SR))
        if a >= n:
            continue
        attack = (nt["t"] - prev_end) > 0.06 or prev_m is None
        gl = nt.get("glide", 0.0 if attack else 0.035)
        if first:
            base[:] = m
            first = False
        if not attack and prev_m is not None and gl > 0:
            k = int(gl * SR)
            seg = prev_m + (m - prev_m) * (0.5 - 0.5 * np.cos(np.pi * np.clip(np.arange(k) / k, 0, 1)))
            base[a:a + k] = seg[:len(base[a:a + k])]
            base[a + k:] = m
        else:
            base[a:] = m
        if attack:
            sc = nt.get("scoop", -45.0)
            k = int(0.12 * SR)
            cents[a:a + k] += (sc * np.exp(-np.arange(k) / (0.028 * SR)))[:len(cents[a:a + k])]
        g = nt.get("grace", None)
        if g is not None:
            k = int(0.038 * SR)
            a0 = max(0, a - k)
            cents[a0:a] += (g - m) * 100.0
        L = b - a
        att = int((0.045 if attack else 0.012) * SR)
        rel = int(0.07 * SR)
        e = np.ones(L + rel)
        e[:att] = np.sin(np.linspace(0, np.pi / 2, att)) ** 2 * (1.0 if attack else 0.85) + (0 if attack else 0.15)
        e[L:] *= np.cos(np.linspace(0, np.pi / 2, rel)) ** 2
        # breath shape inside the note: a small swell, then tapering
        sw = 0.9 + 0.1 * np.sin(np.linspace(0, np.pi, L + rel))
        e = e * sw * nt.get("v", 0.8)
        j = min(n, a + len(e))
        amp[a:j] = np.maximum(amp[a:j], e[:j - a])
        vd = nt.get("vib", vib_cents)
        if L > int(0.25 * SR):
            gr = np.clip((np.arange(L) / SR - 0.16) / 0.25, 0, 1)
            vibd[a:b] = np.maximum(vibd[a:b], gr[:b - a] * vd)
        ac = nt.get("accent", 0.4 if attack else 0.0)
        if ac:
            k = int(0.06 * SR)
            acc[a:a + k] = np.maximum(acc[a:a + k], (ac * np.exp(-np.arange(k) / (0.02 * SR)))[:len(acc[a:a + k])])
        prev_end = nt["t"] + nt["dur"]
        prev_m = m
    amp = uniform_filter1d(amp, int(0.006 * SR))
    rate = 5.3 * (1 + 0.06 * np.sin(2 * np.pi * 0.31 * tt + rng.uniform(0, 6)))
    vib = np.sin(2 * np.pi * np.cumsum(rate) / SR)
    cents = cents + vib * vibd + uniform_filter1d(rng.standard_normal(n), int(0.04 * SR)) * 14.0
    midi = base + cents / 100.0
    f0 = mtof(midi)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    K = 10
    amps = np.zeros((K, n))
    # ney spectrum: strong fundamental, weak upper partials, the 2nd and 3rd present (reedy, hollow)
    rel = np.array([1.0, 0.36, 0.20, 0.09, 0.06, 0.035, 0.022, 0.014, 0.009, 0.006]) ** (1.0 * dark)
    for k in range(K):
        flutter = 1 + 0.18 * uniform_filter1d(rng.standard_normal(n), int(0.03 * SR)) * 4 * min(1.0, (k + 1) / 4)
        boost = 1 + (1.6 * acc if 1 <= k <= 4 else 0.0)
        amps[k] = rel[k] * np.clip(flutter, 0.4, 1.7) * boost * amp * (1 + 0.08 * vib * (k == 0))
    tone = _harm_sum(ph, f0, amps, n, 9000.0)
    # breath locked to the harmonics: noise amplitude-modulated by the tone's own period (air in the bore)
    nz = rng.standard_normal(n)
    hl = (np.sin(ph) * 0.7 + np.sin(2 * ph) * 0.35 + np.sin(3 * ph) * 0.15 + 0.12)
    air = butter(hp(nz * hl, 300), "low", 2800, order=4) * breath * amp * (0.75 + 0.6 * acc)
    # onset puff: a short, soft low-passed air burst on attacks (the lips on the rim), well below the tone
    y = tone + air
    y = hp(y, 180)
    y = peq(y, 2200, -2.0, 0.8)
    y = butter(y, "low", 7000)
    return y[: int(total * SR)]


# =====================================================================================================  STRINGS
def _violin_formant(f):
    g = 0.2
    for fc, bw, a in ((290, 120, 0.6), (480, 220, 0.9), (1050, 500, 0.45), (2800, 900, 0.9), (4200, 900, 0.25)):
        g = g + a / (1 + ((f - fc) / (bw / 2)) ** 2)
    g = g * (1 / (1 + (f / 6500) ** 4))
    return g


def strings(notes, total, seed=0, desks=6, detune=7.0, scatter=0.009, vib_cents=18.0, bright=1.0):
    """Unison section. notes: dicts {t, dur, m, v, art ('marcato'|'stab'|'legato'|'trem'), slide_from (midi),
    glide (s)}.  Additive bowed tone (no friction model = no rosin scrape)."""
    rng = np.random.default_rng(seed)
    n = int((total + 1.0) * SR)
    out = np.zeros((n, 2))
    for d in range(desks):
        r = np.random.default_rng(seed * 31 + d)
        det = r.normal(0, detune / 2.5)
        p = -0.7 + 1.4 * d / max(desks - 1, 1)
        base = np.zeros(n)
        amp = np.zeros(n)
        acc = np.zeros(n)
        cents = np.zeros(n)
        first = True
        for nt in sorted(notes, key=lambda q: q["t"]):
            m = float(nt["m"])
            t0 = nt["t"] + r.normal(0, scatter) + (0.004 if nt.get("art") == "legato" else 0.0)
            a = max(0, int(t0 * SR))
            if a >= n:
                continue
            L = int(nt["dur"] * SR)
            if first:
                base[:] = m
                first = False
            sf_ = nt.get("slide_from", None)
            gl = nt.get("glide", 0.0)
            if sf_ is not None and gl > 0:
                k = int(gl * SR)
                seg = sf_ + (m - sf_) * (1 - np.exp(-np.arange(k) / (k / 3.0)))
                base[a:a + k] = seg[:len(base[a:a + k])]
                base[a + k:] = m
            else:
                base[a:] = m
            art = nt.get("art", "marcato")
            v = nt.get("v", 0.8) * r.uniform(0.9, 1.05)
            if art in ("stab", "marcato"):
                at, rl = 0.006, (0.05 if art == "stab" else 0.08)
            elif art == "trem":
                at, rl = 0.02, 0.1
            else:
                at, rl = 0.05, 0.14
            na, nr = int(at * SR), int(rl * SR)
            e = np.ones(L + nr)
            e[:na] = np.linspace(0, 1, na) ** 1.3
            if art == "stab":
                e[:L] *= 0.45 + 0.55 * np.exp(-np.arange(L) / (0.06 * SR))
            elif art == "marcato":
                e[:L] *= 0.7 + 0.3 * np.exp(-np.arange(L) / (0.09 * SR))
            elif art == "trem":
                tr = 0.55 + 0.45 * np.abs(np.sin(np.pi * 13.0 * np.arange(L) / SR + r.uniform(0, 3)))
                e[:L] *= tr
            e[L:] *= np.exp(-np.arange(nr) / (nr / 4.0))
            j = min(n, a + len(e))
            amp[a:j] = np.maximum(amp[a:j], (e * v)[:j - a])
            if art in ("stab", "marcato"):
                k = int(0.05 * SR)
                acc[a:a + k] = np.maximum(acc[a:a + k], np.exp(-np.arange(k) / (0.014 * SR))[:len(acc[a:a + k])])
                k2 = int(0.05 * SR)
                cents[a:a + k2] += (-22 * np.exp(-np.arange(k2) / (0.012 * SR)))[:len(cents[a:a + k2])]
        amp = uniform_filter1d(amp, int(0.003 * SR))
        tt = np.arange(n) / SR
        vib = np.sin(2 * np.pi * (5.6 + r.uniform(-0.5, 0.5)) * tt + r.uniform(0, 6))
        held = uniform_filter1d((amp > 0.05).astype(float), int(0.35 * SR))
        cents2 = cents + det + vib * vib_cents * np.clip(held * 1.5 - 0.5, 0, 1) + \
            uniform_filter1d(r.standard_normal(n), int(0.03 * SR)) * 9
        f0 = mtof(base + cents2 / 100)
        ph = 2 * np.pi * np.cumsum(f0) / SR + r.uniform(0, 6)
        fmed = float(np.median(f0[amp > 0.05])) if np.any(amp > 0.05) else 440.0
        K = int(min(26, 8000 / fmed))
        amps = np.zeros((K, n))
        for k in range(K):
            fk = fmed * (k + 1)
            g = _violin_formant(fk) * (k + 1) ** -0.9
            g = g * (1 + 1.4 * acc * bright * min(1.0, (k + 1) / 5))
            sh = 1 + 0.15 * uniform_filter1d(r.standard_normal(n), int(0.05 * SR)) * 3
            amps[k] = g * np.clip(sh, 0.5, 1.6) * amp
        y = _harm_sum(ph, f0, amps, n, 9500.0)
        out += D.pan(y, p)
    y = out / desks
    y = hp(y, 170)
    y = peq(y, 2700, 1.5, 0.9)
    y = filt(y, "highshelf", 6000, 0.7, -5.0)
    return y[: int(total * SR)]


# =====================================================================================================  BASSES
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


def _mono_line(notes, n, glide_default=0.0):
    """continuous pitch (midi) + gate + per-note trigger list for a monophonic synth line."""
    pitch = np.full(n, float(notes[0]["m"]) if notes else 36.0)
    gate = np.zeros(n)
    trig = []
    prev = None
    for nt in sorted(notes, key=lambda q: q["t"]):
        a = int(nt["t"] * SR)
        b = min(n, int((nt["t"] + nt["dur"]) * SR))
        if a >= n:
            continue
        m = float(nt["m"])
        gl = nt.get("glide", glide_default)
        if prev is not None and gl > 0:
            k = int(gl * SR)
            seg = prev + (m - prev) * (1 - np.exp(-np.arange(k) / (k / 3.5)))
            pitch[a:a + k] = seg[:len(pitch[a:a + k])]
            pitch[a + k:] = m
        else:
            pitch[a:] = m
        gate[a:b] = np.maximum(gate[a:b], nt.get("v", 1.0))
        trig.append((a, b, nt.get("v", 1.0), nt))
        prev = m
    return pitch, gate, trig


def bass_bounce(notes, total, seed=0, cutoff=1600, drive=1.4, sub=0.8):
    """A: punchy offbeat 'oom-pah' bass. Two detuned saws through a plucky low-pass + a pure sub sine."""
    rng = np.random.default_rng(seed)
    n = int((total + 0.5) * SR)
    pitch, gate, trig = _mono_line(notes, n)
    f = mtof(pitch)
    s1 = _polyblep_saw(f, rng.uniform())
    s2 = _polyblep_saw(f * 2 ** (7 / 1200), rng.uniform())
    fenv = np.zeros(n)
    aenv = np.zeros(n)
    for (a, b, v, nt) in trig:
        L = min(n, b + int(0.06 * SR)) - a
        tt = np.arange(L) / SR
        fe = np.exp(-tt / nt.get("pluck", 0.07)) * v
        fenv[a:a + L] = np.maximum(fenv[a:a + L], fe)
        ae = np.minimum(tt / 0.0025, 1) * (0.8 + 0.2 * np.exp(-tt / 0.06))
        rel_i = b - a
        if rel_i < L:
            ae[rel_i:] *= np.exp(-(tt[rel_i:] - tt[rel_i]) / 0.007)
        aenv[a:a + L] = np.maximum(aenv[a:a + L], ae * v)
    fc = 90 + cutoff * fenv + 140
    tone = svf_tv((s1 + 0.7 * s2) * 0.5, fc, 1.25, 0)
    sb = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = (softclip(tone * drive, 1.3) * 0.6 + sb * sub) * aenv
    return y[: int(total * SR)]


def bass_heavy(notes, total, seed=0, growl=0.35, sub=0.9):
    """B: heavy rhythmic bass. Clean sine sub + a mid 'growl' layer (detuned saws, low-passed at 900 Hz,
    gently saturated: weight on phone speakers without grind) whose filter opens on accents."""
    rng = np.random.default_rng(seed)
    n = int((total + 0.5) * SR)
    pitch, gate, trig = _mono_line(notes, n)
    f = mtof(pitch)
    s = sum(_polyblep_saw(f * 2 ** (d / 1200), rng.uniform()) for d in (-9, 0, 11)) / 3
    fenv = np.zeros(n)
    aenv = np.zeros(n)
    for (a, b, v, nt) in trig:
        L = min(n, b + int(0.07 * SR)) - a
        tt = np.arange(L) / SR
        fe = np.exp(-tt / nt.get("pluck", 0.05)) * (v ** 1.5)
        fenv[a:a + L] = np.maximum(fenv[a:a + L], fe)
        ae = np.minimum(tt / 0.002, 1) * (0.85 + 0.15 * np.exp(-tt / 0.05))
        rel_i = b - a
        if rel_i < L:
            ae[rel_i:] *= np.exp(-(tt[rel_i:] - tt[rel_i]) / 0.008)
        aenv[a:a + L] = np.maximum(aenv[a:a + L], ae * v)
    fc = 160 + 1100 * fenv
    mid = svf_tv(s, fc, 1.4, 0)
    mid = softclip(mid * 2.0, 1.6)
    mid = lp(mid, 900)
    mid = hp(mid, 90)
    sb = np.sin(2 * np.pi * np.cumsum(f) / SR)
    sb = softclip(sb * 1.15, 1.1)
    y = (sb * sub + mid * growl) * aenv
    return y[: int(total * SR)]


def bass_elastic(notes, total, seed=0, glide=0.07, wah=1.0, sub=0.75):
    """C: elastic glide bass — portamento between notes (the 'rubber'), a resonant filter 'wow' on each note
    and a sub underneath. Notes with 'glide' > 0 slide from the previous pitch."""
    rng = np.random.default_rng(seed)
    n = int((total + 0.5) * SR)
    pitch, gate, trig = _mono_line(notes, n, glide_default=0.0)
    f = mtof(pitch)
    sq = _polyblep_saw(f, rng.uniform()) - _polyblep_saw(f, rng.uniform() * 0 + 0.5)    # pulse-ish (saw - saw)
    sw = _polyblep_saw(f * 2 ** (4 / 1200), rng.uniform())
    fenv = np.zeros(n)
    aenv = np.zeros(n)
    for (a, b, v, nt) in trig:
        L = min(n, b + int(0.1 * SR)) - a
        tt = np.arange(L) / SR
        # 'wow': the filter rises over ~25 ms then falls (a rubbery vowel)
        fe = (1 - np.exp(-tt / 0.012)) * np.exp(-tt / nt.get("pluck", 0.11)) * v
        fenv[a:a + L] = np.maximum(fenv[a:a + L], fe)
        ae = np.minimum(tt / 0.004, 1) * (0.88 + 0.12 * np.exp(-tt / 0.08))
        rel_i = b - a
        if rel_i < L:
            ae[rel_i:] *= np.exp(-(tt[rel_i:] - tt[rel_i]) / 0.012)
        aenv[a:a + L] = np.maximum(aenv[a:a + L], ae * v)
    fc = 120 + 1500 * wah * fenv + 0.0 * f
    tone = svf_tv((0.55 * sq + 0.45 * sw), fc, 2.2, 0)
    tone = softclip(tone * 1.6, 1.3)
    sb = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = (tone * 0.62 + sb * sub) * aenv
    return y[: int(total * SR)]


# =====================================================================================================  DRUMS
def kick(vel=1.0, tail_hz=47.0, length=0.38, punch=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = tail_hz + 150 * np.exp(-t / 0.024) * punch + 55 * np.exp(-t / 0.003)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.19) * np.minimum(t / 0.001, 1)
    body *= np.where(t > length - 0.06, np.exp(-(t - (length - 0.06)) / 0.014), 1)
    click = butter(r.standard_normal(n), "band", [1500, 5500]) * np.exp(-t / 0.0018) * 0.22
    knock = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.010) * 0.3 * punch
    y = softclip(body * 1.7 + knock, 1.4) + click
    return _endfade(y, 0.04) * vel


def snap(vel=1.0, seed=0):
    """a tight synthetic snap to sit under the real clap (keeps the backbeat sharp and on time)."""
    r = np.random.default_rng(seed)
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    y = butter(r.standard_normal(n), "band", [1200, 6500]) * np.exp(-t / 0.011)
    y += np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.015) * 0.5
    return y * vel


HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0])


def hat(vel=1.0, open_=False, seed=0):
    r = np.random.default_rng(seed)
    dec = 0.16 if open_ else 0.028
    n = int(dec * 5 * SR)
    t = np.arange(n) / SR
    sq = sum(np.sign(np.sin(2 * np.pi * f * 1.6 * t + r.uniform(0, 6))) for f in HAT_F)
    nz = r.standard_normal(n)
    y = butter(sq * 0.2 + nz * 0.6, "high", 6500, order=2)
    y = butter(y, "low", 11000, order=2)               # house rule: nothing harsh above ~11 kHz
    y *= np.exp(-t / dec) * np.minimum(t / 0.0006, 1)
    return y * vel * 0.5


def shaker(vel=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    e = (t / 0.01) ** 2 * np.exp(-t / 0.016)
    e /= e.max()
    y = butter(r.standard_normal(n), "band", [3800, 9500]) * e
    return y * vel * 0.35


def _endfade(y, sec):
    """raised-cosine fade over the last `sec` seconds, so a one-shot never ends on a step."""
    k = min(len(y), int(sec * SR))
    y = y.copy()
    y[-k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    return y


def boom(vel=1.0, f_start=70.0, f_end=34.0, length=1.4, seed=0):
    """sub impact for section downbeats: a falling sine with a soft attack and no noise above 300 Hz."""
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f_end + (f_start - f_end) * np.exp(-t / 0.10)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.42) * (1 - np.exp(-t / 0.003))
    y += lp(r.standard_normal(n), 260) * np.exp(-t / 0.04) * 0.35
    y = softclip(y * 1.25, 1.2)
    return _endfade(lp(y, 600), 0.25) * vel


def tabl(vel=1.0, f0=72.0, seed=0, length=0.7):
    """tabl baladi (big double-headed drum, the 'dum' of the zaffa): stick on the low head."""
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    drop = 1 + 0.25 * np.exp(-t / 0.02)
    y = np.zeros(n)
    for ratio, dec, a in ((1.0, 0.28, 1.0), (1.59, 0.16, 0.45), (2.14, 0.11, 0.3), (2.65, 0.08, 0.2)):
        y += np.sin(2 * np.pi * np.cumsum(f0 * ratio * drop) / SR + r.uniform(0, 6)) * np.exp(-t / dec) * a
    y += lp(r.standard_normal(n), 900) * np.exp(-t / 0.012) * 0.8
    y = softclip(y * 1.3, 1.3)
    return _endfade(hp(y, 35), 0.12) * vel / (np.abs(y).max() + 1e-9)
