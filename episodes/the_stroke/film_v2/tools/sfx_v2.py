#!/usr/bin/env python3
"""THE STROKE V2 - the synthesised SFX stem (subtle, beat-placed, never voices).

Every sound is synthesised here from noise and sine partials, high-passed at 90 Hz (the low end belongs to the music)
except the heartbeat, which is a soft low thump by design. Times match the picture (src/st2_*.js):
  0.9375  the mug hits the table (ceramic knock + wood thud), it tumbles (1.02, 1.10) and topples (1.14)
  0.95    the coffee splash (wet noise burst + droplets)
  7.62    three soft phone key taps (she dials)
  8.2     a distant siren starts under the call and grows (11.25 fades into the medical world)
  9.45..  heartbeats (ST_HB) during the push into his eye
  29.6    the ambulance passes (wail with a doppler drop, panned left -> right)
  31.875  hospital room tone + monitor beeps (ER), slower and softer in the night ward (37.5 - 41.25)
  43.1    the mug rattles on the rehab table (fading as her hand steadies it, 43.9 - 44.6)
  49.85   a gentle ceramic lift-off clink (the mug leaves the table)
Writes ../assets/audio/SFX_V2.wav (48 kHz, stereo, 24-bit), the same length as the soundtrack.
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'audio', 'SFX_V2.wav')
MUSIC = os.path.join(HERE, '..', '..', 'music_v2', 'THE_STROKE_V2_FINAL.wav')
rng = np.random.default_rng(20261214)

dur = sf.info(MUSIC).duration
N = int(round(dur * SR))
L = np.zeros(N); R = np.zeros(N)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'low', output='sos'), x)


def env(n, a, d):
    t = np.arange(n) / SR
    return (1 - np.exp(-t / max(a, 1e-4))) * np.exp(-t / d)


def place(x, t0, gain_db=0.0, pan=0.0):
    """add mono x at t0 (s) with gain and equal-power pan (-1 left .. 1 right)"""
    i = int(round(t0 * SR)); g = 10 ** (gain_db / 20)
    if i >= N: return
    x = x[:N - i] * g
    a = (pan + 1) * np.pi / 4
    L[i:i + len(x)] += x * np.cos(a); R[i:i + len(x)] += x * np.sin(a)


def ceramic(strength=1.0, modes=(2150, 3420, 5230, 7100), dec=0.09, seed=0):
    n = int(0.35 * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    y = np.zeros(n)
    for k, f in enumerate(modes):
        y += np.sin(2 * np.pi * f * (1 + 0.004 * r.standard_normal()) * t + r.random() * 6) * np.exp(-t / (dec / (1 + 0.35 * k))) / (1 + k * 0.6)
    click = bp(r.standard_normal(n), 1500, 9000) * env(n, 0.0004, 0.006)
    thud = lp(r.standard_normal(n), 400) * env(n, 0.001, 0.03) * 3.0          # the wood under it
    y = y * 0.5 + click * 0.8 + thud
    return hp(y, 90) * strength


def splash(seed=1):
    n = int(0.9 * SR); r = np.random.default_rng(seed); t = np.arange(n) / SR
    body = bp(r.standard_normal(n), 500, 3800) * env(n, 0.004, 0.16)
    # droplets: short bright ticks scattered over 0.5 s
    drops = np.zeros(n)
    for k in range(26):
        i = int(r.uniform(0.03, 0.55) * SR); m = int(0.02 * SR)
        f = r.uniform(1800, 4200); tt = np.arange(m) / SR
        drops[i:i + m] += np.sin(2 * np.pi * f * tt * (1 - 2.5 * tt)) * np.exp(-tt / 0.006) * r.uniform(0.15, 0.45) * np.exp(-i / SR / 0.4)
    return hp(body * 0.9 + drops, 120)


def tap(seed=2):
    n = int(0.05 * SR); r = np.random.default_rng(seed)
    return hp(bp(r.standard_normal(n), 2500, 7000) * env(n, 0.0003, 0.004) + 0.3 * np.sin(2 * np.pi * 1400 * np.arange(n) / SR) * env(n, 0.0005, 0.01), 200)


def siren(t_len, f0=700, f1=960, rate=0.36, lp_f=1800, dop=None):
    """wail: a smooth up/down sweep (no harsh square wave), a few harmonics, low-passed"""
    n = int(t_len * SR); t = np.arange(n) / SR
    sweep = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t))
    if dop is not None: sweep = sweep * dop(t)
    ph = 2 * np.pi * np.cumsum(sweep) / SR
    y = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return hp(lp(y, lp_f, 4), 250)


def heartbeat():
    n = int(0.5 * SR); t = np.arange(n) / SR
    lub = np.sin(2 * np.pi * 52 * t) * env(n, 0.006, 0.07)
    dub = np.zeros(n); i = int(0.2 * SR); dub[i:] = (np.sin(2 * np.pi * 66 * t[:n - i]) * env(n - i, 0.005, 0.05)) * 0.7
    return lp(lub + dub, 180)


def beep(f=1000, ln=0.085):
    n = int(ln * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / 0.004) * np.minimum(1, (ln - t) / 0.01)
    return np.sin(2 * np.pi * f * t) * e


def room_tone(t_len, seed=5):
    n = int(t_len * SR); r = np.random.default_rng(seed)
    y = bp(r.standard_normal(n), 120, 1400) * 0.25 + 0.05 * np.sin(2 * np.pi * 120 * np.arange(n) / SR)   # air handling + a faint mains hum
    fade = np.minimum(1, np.arange(n) / (0.15 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR))
    return hp(y, 90) * fade


# ------------------------------------------------------------------ the cue list
MUG_T = 0.9375
place(ceramic(1.0, seed=1), MUG_T, -6, -0.1)
place(ceramic(0.45, modes=(2400, 3900, 5600), dec=0.06, seed=2), 1.02, -11, -0.05)
place(ceramic(0.35, modes=(2300, 3700, 6000), dec=0.05, seed=3), 1.10, -13, 0.0)
place(ceramic(0.5, modes=(1900, 3100, 4800), dec=0.12, seed=4), 1.14, -11, 0.05)
place(splash(), 0.95, -9, 0.1)
for k, tt in enumerate([7.62, 7.75, 7.88]): place(tap(10 + k), tt, -20, 0.25)
# the distant siren under the call (very low, growing), it dissolves into the eye push
s1 = siren(3.4, 680, 900, 0.32, 1400); fade = np.linspace(0, 1, len(s1)) ** 1.6 * np.minimum(1, (len(s1) - np.arange(len(s1))) / (0.5 * SR)); place(s1 * fade, 8.2, -30, 0.35)
for h in [9.45, 9.72, 10.28, 10.55, 11.1]: place(heartbeat(), h, -10, 0.0)
# the ambulance passes: approaching (higher), passing at ~30.55, receding (lower); pan L -> R in chunks
dl = 2.4; s2 = siren(dl, 720, 980, 0.42, 2200, dop=lambda t: np.where(t < 0.95, 1.06, 0.94 + 0.12 * np.exp(-(t - 0.95) * 6)))
amp = np.exp(-((np.arange(len(s2)) / SR - 0.95) / 0.75) ** 2) * 0.85 + 0.15
seg = len(s2) // 8
for k in range(8): place((s2 * amp)[k * seg:(k + 1) * seg] * np.hanning(seg) * 1.0, 29.6 + k * seg / SR * 0.5 + 0, -22, -0.8 + 1.6 * k / 7)
# hospital: room tone + monitor beeps (ER pace 104 bpm; night ward 72 bpm, softer)
place(room_tone(37.5 - 31.875), 31.875, -30, 0.0)
for k in range(int((37.5 - 32.0) / (60 / 104))): place(beep(1000), 32.0 + k * 60 / 104, -27, 0.3)
place(room_tone(41.25 - 37.5, seed=6) * 0.6, 37.5, -32, 0.0)
for k in range(int((41.25 - 37.7) / (60 / 72))): place(beep(880, 0.07), 37.7 + k * 60 / 72, -31, -0.35)
# rehab: the mug rattles against the table while his hand trembles, steadier when her hand arrives
r = np.random.default_rng(9); tt = 43.15
while tt < 44.6:
    steady = min(1, max(0, (tt - 43.9) / 0.7)); place(ceramic(0.18 * (1 - 0.8 * steady), modes=(2600, 4100, 6200), dec=0.025, seed=int(tt * 1000)), tt, -20, 0.1)
    tt += r.uniform(0.07, 0.13) * (1 + 1.5 * steady)
# the lift: a gentle ceramic clink as it leaves the wood
place(ceramic(0.4, modes=(2300, 3600, 5400, 7600), dec=0.16, seed=21), 49.85, -16, -0.1)

st = np.stack([L, R], 1)
pk = np.max(np.abs(st)); print('sfx peak', 20 * np.log10(pk + 1e-12))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, st, SR, subtype='PCM_24')
print('wrote', OUT, f'{dur:.3f}s')
