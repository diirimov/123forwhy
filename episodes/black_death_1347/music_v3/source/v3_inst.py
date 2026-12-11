"""
THE BLACK DEATH V3 -- instruments for the three concepts.

Reused unchanged (see bd2_inst.py for provenance): the Kuru punch kick, rubber bounce bass, sub boom, soft hat,
tight clap, recorder phrasing engine (kwind), Tetanus dulcimer/KS strings, V1 lute and clean fiddle, VCSL hand kit.

New in V3:
  * real plucked folk instruments from VCSL, measured and retuned (v3_samp): folk harp, plucked psaltery,
    strumstick (fretted folk dulcimer), Renaissance organ (8' and 4' flue pipes)
  * pluck_stack(): the "medieval bounce" lead = strumstick + harp + psaltery sparkle, one note = three real plucks
  * synth_line(): a warm two-oscillator lead (polyBLEP saw + pulse, 3-voice unison +-6 c, glide between legato
    notes, per-note filter envelope, delayed vibrato) for the Eurodance concept; no supersaw preset
  * arp_pluck(): a short filtered saw/square pluck for 16th arpeggios
  * euro_bass(): an octave-bouncing saw bass with a sine sub, its filter opened per note
  * organ_stab(): short Renaissance-organ chord stabs (organ-house rhythm on a medieval instrument)
  * frame / riq / claves helpers on VCSL samples
Everything is deterministic (seeded).
"""
import numpy as np

import bd2_inst as I
import kdsp as K
import tinst as TI
import v3_samp as VS
from engine import SR

_r = np.random.default_rng(1349)


def reseed(s):
    global _r
    _r = np.random.default_rng(s)
    I.reseed(s)


def rng():
    return _r


def hum(ms):
    return _r.normal(0, ms / 1000.0)


mtof = K.mtof

# ---------------------------------------------------------------------------- reused (re-exported)
kick = I.kick
bounce_bass = I.bounce_bass
sub_boom = I.sub_boom
soft_hat = I.soft_hat
clap = I.clap
hit = I.hit
dulcimer = I.dulcimer
lute = I.lute
lute_chop = I.lute_chop
fiddle = I.fiddle
gurdy = I.gurdy
church_bell = I.church_bell
recorder_phrase = I.recorder_phrase


# ============================================================================ real plucked folk instruments
def harp(m, dur, vel=1.0, damp=0.25):
    return VS.play("harp" if vel > 0.55 else "harp_soft", m, dur, vel, damp=damp)


def psaltery(m, dur, vel=1.0, damp=0.2):
    return VS.play("psaltery", m, dur, vel, damp=damp)


def strum(m, dur, vel=1.0, damp=0.08):
    return VS.play("strum" if vel > 0.55 else "strum_soft", m, dur, vel, damp=damp)


def pluck_stack(m, dur, vel=1.0, mix=(1.0, 0.5, 0.3, 0.3), ring=1.0):
    """the A lead, a 'twelve-string' of plucks: folk harp at pitch (real, round body + sustain), the V1 lute model
    at pitch (the bite), plucked psaltery at pitch (zither sparkle, where its range allows) and a little strumstick
    an octave below (the fretted twang). The real samples are de-gritted at load (v3_samp.DEGRIT); the strumstick
    is kept low because its jangle measured -12.8 dB grit even after that. Lab measurement on a 16th line:
    grit -19.9 dB, spectral centroid 2.6 kHz."""
    d = dur * ring
    parts = [harp(m, d, vel, damp=0.14) * mix[0], I.lute(m, d, vel) * mix[1]]
    if m <= 90:
        parts.append(psaltery(m, d * 0.8, vel * 0.85, damp=0.1) * mix[2])
    if m - 12 >= 52:
        parts.append(strum(m - 12, d, vel, damp=0.08) * mix[3])
    n = max(len(x) for x in parts)
    y = np.zeros(n)
    for x in parts:
        y[:len(x)] += x
    return y


def organ(m, dur, vel=1.0, rank="organ8", damp=0.045):
    return VS.play(rank, m, dur, vel, damp=damp)


def organ_stab(ms, dur, vel=1.0, ranks=("organ8", "organ4"), w4=0.45):
    """chord stab: each pipe note on the 8' rank (+ the 4' an octave higher, softer); attack-to-release ~dur"""
    out = None
    for k, m in enumerate(ms):
        y = organ(m, dur, vel * (1.0 - 0.06 * k))
        if "organ4" in ranks:
            y4 = organ(m, dur, vel * w4, rank="organ4")
            n = max(len(y), len(y4)); z = np.zeros(n); z[:len(y)] += y; z[:len(y4)] += y4; y = z
        if out is None:
            out = y
        else:
            n = max(len(out), len(y)); z = np.zeros(n); z[:len(out)] += out; z[:len(y)] += y; out = z
    return out / max(1.0, len(ms) ** 0.5)


# ============================================================================ synths (Eurodance concept)
def _saw(f, ph0):
    return TI._polyblep_saw(np.ascontiguousarray(f, dtype=np.float64), float(ph0))


def synth_line(notes, n_total, bright=1.0, glide=0.022, unison=1, det=0.0, pulse=0.45, vib=0,
               cutoff=(900, 5200), fdecay=0.16, res=0.9, sub_oct=0.0, oct_down=0.35, glide_min=5):
    """notes: list of (t, dur, midi, vel, legato) sorted, t in seconds from the phrase start. Returns mono.
    Warm lead: saw + pulse (two phase-shifted saws) + a saw an octave below for body, a short glide only into
    legato LEAPS, per-note amplitude gate and filter envelope (attack bump then settle).
    Lab finding (grit_check on the C hooks): unison detune, vibrato and long glides all make the saw's 30+
    partials beat or sweep, which reads as grit (-11 to -16 dB); one voice, no vibrato, 22 ms glides on leaps
    only, measures about -25 dB. Width comes from the sends and the recorder doubling, not from detune."""
    n = n_total
    t = np.arange(n) / SR
    midi = np.zeros(n)
    amp = np.zeros(n)
    fenv = np.zeros(n)
    vibd = np.zeros(n)
    if not notes:
        return np.zeros(n)
    cur = notes[0][2]
    for k, (t0, d, m, v, leg) in enumerate(notes):
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + d) * SR))
        nxt = notes[k + 1][0] if k + 1 < len(notes) else t0 + d + 1.0
        i2 = min(n, int(nxt * SR))
        seg = np.arange(i0, i2) - i0
        if leg and k > 0 and abs(m - cur) >= glide_min and glide > 0:
            g = int(glide * SR)
            midi[i0:i2] = m + (cur - m) * np.exp(-seg / max(g / 3, 1))
        else:
            midi[i0:i2] = m
        cur = m
        # amplitude: 4 ms attack (2 ms slur), hold to the gate, 30 ms release
        a = int((0.002 if leg else 0.004) * SR)
        e = np.ones(i2 - i0)
        if not leg:
            e[:a] = np.linspace(0, 1, a)
        rel = int(0.03 * SR)
        L = i1 - i0
        if L < len(e):
            e[L:L + rel] *= np.linspace(1, 0, len(e[L:L + rel]))
            e[L + rel:] = 0
        amp[i0:i2] = np.maximum(amp[i0:i2], e * v)
        tt = seg / SR
        fenv[i0:i2] = np.maximum(fenv[i0:i2], (0.55 if leg else 1.0) * np.exp(-tt / fdecay) * v)
        if d > 0.3:
            vibd[i0:i2] = np.clip((tt - 0.18) / 0.15, 0, 1) * (tt < d)
    vr = 5.6 + 0.3 * np.sin(2 * np.pi * 0.4 * t)
    vph = 2 * np.pi * np.cumsum(vr) / SR
    mm = midi + (vib / 100.0) * vibd * np.sin(vph)
    f = mtof(mm)
    y = np.zeros(n)
    dets = np.linspace(-det, det, unison) if unison > 1 else [0.0]
    for k, dc in enumerate(dets):
        ff = f * 2 ** (dc / 1200)
        p0 = _r.uniform()
        s1 = _saw(ff, p0)
        s2 = _saw(ff, (p0 + pulse) % 1.0)
        y += 0.6 * s1 + 0.45 * (s1 - s2)
        if oct_down:
            y += oct_down * _saw(ff / 2, (p0 + 0.25) % 1.0)
    if sub_oct:
        y += sub_oct * np.sin(2 * np.pi * np.cumsum(f / 2) / SR) * 2
    y /= len(dets)
    fc = cutoff[0] + (cutoff[1] - cutoff[0]) * bright * fenv
    fc = np.minimum(fc * (f / 600) ** 0.35, 12000)
    y = K.tv_lp(y, fc, q=res, block=32)
    y = K.lp(y, 9000)
    return y * amp * 0.35


def arp_pluck(m, dur, vel=1.0, bright=1.0, decay=0.11):
    """short synth pluck: saw + square-ish, filter snapping shut (16th arpeggios)"""
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    f = np.full(n, mtof(m))
    p0 = _r.uniform()
    s1 = _saw(f, p0)
    s2 = _saw(f * 1.003, (p0 + 0.5) % 1)
    y = 0.6 * s1 + 0.4 * (s1 - s2)
    fc = 350 + 4200 * bright * vel * np.exp(-t / decay)
    y = K.tv_lp(y, fc, q=1.1, block=32)
    env = np.minimum(1, t / 0.002) * np.exp(-t / (decay * 1.6))
    env *= np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.02))
    return y * env * vel * 0.3


def euro_bass(m, dur, vel=1.0, bright=1.0):
    """saw bass + sine sub, filter opened on each note then closing: the octave-bouncing Eurodance bass"""
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    f = np.full(n, mtof(m)) * (1 + 0.006 * np.exp(-t / 0.008))
    p0 = _r.uniform()
    s = _saw(f, p0) + 0.7 * _saw(f * 1.005, (p0 + 0.3) % 1)
    fc = 160 + 1500 * bright * vel * np.exp(-t / 0.06) + 120
    tone = K.tv_lp(s * 0.5, fc, q=1.2, block=32)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
    amp = np.minimum(t / 0.003, 1) * (0.8 + 0.2 * np.exp(-t / 0.05))
    nd = int(dur * SR)
    amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.01)
    y = (np.tanh(tone * 1.6) * 0.55 + sub * 0.8) * amp * vel
    return K.lp(y, 3000) * 0.45


def euro_kick(vel=1.0):
    """punchier Eurodance kick: the Kuru kick with a longer pitch drop and a brighter beater; short tail so the
    offbeat bass owns the low end"""
    k = I.kick(vel, tone=0.5, L=0.27, fend=46.0)
    n = int(0.006 * SR)
    beat = K.bp(_r.standard_normal(n), 4200, 0.9) * np.exp(-np.arange(n) / (0.0011 * SR)) * 0.35 * vel
    k[:n] += beat
    return k


# ============================================================================ percussion helpers (VCSL)
def frame(vel=1.0, kind="frame_open"):
    return I.hit(kind, vel, maxlen=0.45)


def riq(vel=1.0):
    return I.hit("tamb2", vel, maxlen=0.3)


def tamb(vel=1.0):
    return I.hit("tamb", vel, maxlen=0.3)


def claves(vel=1.0):
    return VS_hit("Idiophones/Struck Idiophones/Claves/Claves1_Hit_v*", vel, 0.2)


def lshaker(vel=1.0, up=False):
    return VS_hit("Idiophones/Struck Idiophones/Shaker, Large/LShaker_Shake1" + ("U" if up else "D") + "*", vel, 0.2)


_hits = {}


def VS_hit(pattern, vel, maxlen):
    import glob
    import os
    import soundfile as sf
    import librosa
    if pattern not in _hits:
        fs = sorted(glob.glob(os.path.join(VS.VCSL_DIR, pattern + ".wav")))
        xs = []
        for p in fs:
            x, sr = sf.read(p, always_2d=True)
            x = x.mean(1)
            if sr != SR:
                x = librosa.resample(x, orig_sr=sr, target_sr=SR)
            i0 = int(np.argmax(np.abs(x) > 0.03 * np.abs(x).max()))
            x = x[max(0, i0 - 24):]
            xs.append(x / (np.abs(x).max() + 1e-9))
        if not xs:
            raise RuntimeError("no VCSL files: " + pattern)
        _hits[pattern] = xs
    xs = _hits[pattern]
    x = xs[_r.integers(len(xs))]
    x = x[: int(maxlen * SR)].copy()
    fo = min(len(x), int(0.01 * SR))
    x[-fo:] *= np.linspace(1, 0, fo)
    return x * vel * 0.5
