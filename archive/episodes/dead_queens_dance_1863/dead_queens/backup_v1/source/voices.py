"""
THE DEAD QUEEN'S DANCE -- voices.

  valiha   : real dan tranh recordings (steel strings over a long resonant body: the nearest relative of the
             Malagasy bamboo tube-zither valiha in the CC0 library), resampled to exact pitch, 3 dynamics.
  vpluck   : modern band-limited pluck that doubles the valiha an octave up in the drops (clarity, not fizz).
  ghost    : real bowed-psaltery long bows: the "spirit" voice (slow swells, no synthetic vocals).
  sodina   : the Malagasy end-blown flute, played by real recorder samples with scoops/slurs (wind.py).
  pad      : dark, filtered, detuned-saw chord bed (sidechained).
  bamboo   : stamped bamboo tube (tuned hollow thump: resonant tube modes + knock).
  crowd_clap / crowd_stomp : dozens of real solo claps / frame-drum stomps with human timing spread.
"""
import numpy as np
import dsp as D
from dsp import SR
import samples as S
import instruments as I
import wind as W

_r = np.random.default_rng(1863)       # 1863: the Ramanenjana


def rng():
    return _r


_VAL = {}


def _val(dyn):
    if dyn not in _VAL:
        _VAL[dyn] = S.dantranh(dyn)
    return _VAL[dyn]


def valiha(midi, dur, vel=0.8, ring=0.45, bright=0.0, detune=0.0):
    """one valiha string. dur = time until the hand damps it; ring = extra decay after that."""
    o = _val("ff" if vel > 0.85 else "f" if vel > 0.55 else "mf")
    z = min(o.zones, key=lambda z: abs(z["midi"] - midi) + (0.3 if z["midi"] < midi else 0.0))
    x = o.audio(z)
    cents = detune + _r.normal(0, 3.0)
    ratio = 2 ** ((midi - z["midi"] + cents / 100) / 12)
    n_out = int(min(len(x) / ratio - 2, (dur + ring + 0.5) * SR))
    y = D.resample_play(x, ratio, n_out)
    t = np.arange(len(y)) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / max(ring, 0.01)))
    y = y * env
    y *= (0.5 + 0.5 * vel) / max(z["rms"], 1e-4) * 0.05
    if bright:
        y = D.hs(y, 2500, bright * 6)
    k = int(0.004 * SR)
    if len(y) > k:
        y[-k:] *= np.linspace(1, 0, k)
    return y


def vpluck(midi, dur, vel=0.7, bright=1.2, decay=0.16):
    return I.pluck(midi, dur, vel, bright=bright, decay=decay, det=6.0, fmax=8000)


_GH = {}


def ghost(midi, dur, vel=0.6, att=0.35, rel=0.6, vib=8.0):
    """bowed psaltery long bow, resampled; slow attack swell + release; very slight vibrato"""
    if "o" not in _GH:
        _GH["o"] = S.psaltery("LongBow")
    o = _GH["o"]
    z = min(o.zones, key=lambda z: abs(z["midi"] - midi))
    x = o.audio(z)
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    ph = _r.uniform(0, 6)
    p = (midi - z["midi"]) + (vib / 100) * np.sin(2 * np.pi * 4.6 * t + ph) * np.clip(t / 0.6, 0, 1)
    ratio = 2 ** (p / 12)
    start = int(0.12 * SR)
    if start + ratio.sum() + 4 > len(x):           # too long for the sample: crossfade-loop the steady part
        need = int(ratio.sum() + start + 8)
        seg = x[int(0.6 * SR):len(x) - int(0.3 * SR)]
        reps = [x[:int(0.6 * SR)]]
        cf = int(0.25 * SR)
        while sum(len(r) for r in reps) < need:
            reps.append(seg)
        y0 = reps[0]
        for r in reps[1:]:
            w = np.linspace(0, 1, cf)
            y0 = np.concatenate([y0[:-cf], y0[-cf:] * np.sqrt(1 - w) + r[:cf] * np.sqrt(w), r[cf:]])
        x = y0
    y = D.resample_play(x, ratio, start=start)[:n]
    env = np.clip(t / att, 0, 1) ** 1.5
    env *= np.where(t < dur, 1.0, np.cos(np.clip((t - dur) / rel, 0, 1) * np.pi / 2) ** 2)
    rms = np.sqrt(np.mean(x[int(0.3 * SR):int(1.5 * SR)] ** 2)) + 1e-6
    return y * env * vel * 0.05 / rms


def sodina(notes, t0_fn, vel=1.0, seed=1):
    """notes: list of dict(s, l, m, ...) in global 16th steps -> list of (t, mono)"""
    return W.phrase(notes, 0.0, t0_fn, inst="flute", vel=vel, seed=seed, legato=True, default_scoop=0.35)


def pad(midis, dur, vel=0.5, cutoff=1400, att=0.25, rel=0.5):
    """dark detuned-saw chord (band-limited additive), low-passed; stereo"""
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in midis:
        f0 = D.mtof(m)
        for c, dets in enumerate(((-9, 4), (-4, 10))):
            for dc in dets:
                f = f0 * 2 ** (dc / 1200)
                K = int(min(cutoff * 2.2 / f, 30))
                ph0 = _r.uniform(0, 2 * np.pi)
                for k in range(1, K + 1):
                    out[:, c] += np.sin(2 * np.pi * f * k * t + ph0 * k) / k
    out = D.lp(out, cutoff, 0.6)
    env = np.clip(t / att, 0, 1) ** 2 * np.where(t < dur, 1.0, np.cos(np.clip((t - dur) / rel, 0, 1) * np.pi / 2) ** 2)
    return out * env[:, None] * vel * 0.05 / np.sqrt(len(midis))


def bamboo(midi, vel=0.8, L=0.32):
    """stamped bamboo tube: open-closed tube modes (1, 3, 5 x f) + a dry knock; tuned"""
    f = D.mtof(midi)
    n = int(L * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, a, tau in ((1, 1.0, 0.085), (3, 0.35, 0.03), (5, 0.12, 0.014)):
        fk = f * k * (1 + _r.normal(0, 0.002))
        y += a * np.sin(2 * np.pi * fk * t * (1 + 0.04 * np.exp(-t / 0.01))) * np.exp(-t / tau)
    m = int(0.012 * SR)
    knock = D.bp(_r.standard_normal(m), 1800, 0.9) * np.exp(-np.arange(m) / (0.0018 * SR))
    y[:m] += knock * 0.5
    a = int(0.0008 * SR)
    y[:a] *= np.linspace(0, 1, a)
    return np.tanh(1.4 * y) * vel * 0.5


def crowd_clap(vel=1.0, people=14, spread=0.011):
    """a crowd clapping one beat together: many real solo claps, human spread, panned across the field"""
    n = int(0.5 * SR)
    y = np.zeros((n, 2))
    for k in range(people):
        x = I.play_kit("clap", "solo", 1.0)
        off = abs(_r.normal(0, spread))
        i = int(off * SR)
        p = _r.uniform(-0.85, 0.85)
        g = _r.uniform(0.45, 1.0) * (1 - off * 25)
        x = D.to_st(x.mean(1))
        x = x * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * 1.41
        pitch = _r.normal(0, 0.8)
        if abs(pitch) > 0.2:
            x = np.stack([D.resample_play(x[:, c], 2 ** (pitch / 12)) for c in range(2)], 1)
        m = min(len(x), n - i)
        y[i:i + m] += x[:m] * max(g, 0.1)
    return y / np.sqrt(people) * vel


def crowd_stomp(vel=1.0, people=10, spread=0.012):
    n = int(0.6 * SR)
    y = np.zeros((n, 2))
    for k in range(people):
        x = I.play_kit("frame", "lo_m" if k % 2 else "lo", 1.0, pitch=_r.normal(-3, 1.0))
        i = int(abs(_r.normal(0, spread)) * SR)
        p = _r.uniform(-0.7, 0.7)
        x = D.to_st(x.mean(1)) * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * 1.41
        m = min(len(x), n - i)
        y[i:i + m] += x[:m] * _r.uniform(0.5, 1.0)
    return D.lp(y, 2500) / np.sqrt(people) * vel
