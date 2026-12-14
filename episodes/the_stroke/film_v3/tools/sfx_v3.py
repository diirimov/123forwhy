#!/usr/bin/env python3
"""THE STROKE V3 - the synthesised SFX stem (subtle, beat-placed, never voices).

V3 cue list (times match src/st2_*.js and src/st3_*.js):
  0.9375  a distinct ceramic impact (body ring + bright modes + wood thud), tumbles, topples; splash, then a trickle
          off the table edge and single drips (1.2 - 2.6)
  6.5625  his weak hand drops onto the table (a soft skin-on-wood thud); drips continue under the overhead shot
  7.62    phone taps; 8.2 the distant siren; 9.45.. heartbeats (unchanged from V2)
  24.4    the ambulance siren swells (M5 pull-out), then inside the moving ambulance 25.31 - 30: road rumble, the siren
          muffled through the walls, a soft air swell as each streetlight passes, a monitor beep; a heartbeat on the squeeze
  31.875  ER room tone + monitor (V2); night ward 37.5 - 39.375
  39.375  rehab room tone; R1 the mug lifts off (39.86), rattles harder as it rises, and drops back with a clack (40.78)
          and a slosh; R3 rattles that ease as her hand arrives (42.2 - 43.05); R4 a gentle lift-off (43.4)
  49.3    a fingertip on the handle; 49.85 the lift-off clink; a small slosh as it rises
  52.5..  a soft air whoosh as each B.E. FAST card slides in
Everything is high-passed at 90 Hz except the heartbeat and the hand thud. No voices.
Writes ../assets/audio/SFX_V2.wav (48 kHz, stereo, 24-bit), the same length as the soundtrack.
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'audio', 'SFX_V3.wav')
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


# ------------------------------------------------------------------ helpers new in V3
def trickle(t_len, seed=30):
    """liquid running off a table edge: band-passed bubbling noise with a slow random amplitude"""
    n = int(t_len * SR); r = np.random.default_rng(seed)
    am = lp(np.abs(r.standard_normal(n)), 18) * 3; am = am / (am.max() + 1e-9)
    y = bp(r.standard_normal(n), 700, 3200) * (0.4 + 0.6 * am)
    fade = np.minimum(1, np.arange(n) / (0.08 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.4 * SR))
    return hp(y, 120) * fade


def drip(seed=40, f=None):
    r = np.random.default_rng(seed); n = int(0.08 * SR); t = np.arange(n) / SR
    f0 = f or r.uniform(900, 1500)
    return np.sin(2 * np.pi * f0 * t * (1 + 6 * t)) * np.exp(-t / 0.012) + 0.3 * bp(r.standard_normal(n), 1500, 5000) * env(n, 0.0005, 0.003)


def thud(seed=50, f=140):
    r = np.random.default_rng(seed); n = int(0.25 * SR); t = np.arange(n) / SR
    return lp(r.standard_normal(n), 500) * env(n, 0.002, 0.03) * 1.5 + np.sin(2 * np.pi * f * t) * env(n, 0.002, 0.05)


def whoosh(t_len=0.35, seed=60, lo=300, hi=2400):
    n = int(t_len * SR); r = np.random.default_rng(seed); t = np.arange(n) / SR
    e = np.sin(np.pi * t / t_len) ** 2
    return hp(bp(r.standard_normal(n), lo, hi) * e, 120)


def rumble(t_len, seed=70):
    n = int(t_len * SR); r = np.random.default_rng(seed); t = np.arange(n) / SR
    y = bp(r.standard_normal(n), 90, 320, 2) * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * t)) + 0.15 * bp(r.standard_normal(n), 300, 900)
    fade = np.minimum(1, t / 0.25) * np.minimum(1, (t_len - t) / 0.5)
    return hp(y, 90) * fade


def rattle(t0, t1, k0, k1, seed=80, pan=0.1, gain=-20):
    r = np.random.default_rng(seed); tt = t0
    while tt < t1:
        u = (tt - t0) / max(1e-6, t1 - t0); k = k0 + (k1 - k0) * u
        place(ceramic(0.18 * k, modes=(2600, 4100, 6200), dec=0.025, seed=int(tt * 1000)), tt, gain, pan)
        tt += r.uniform(0.06, 0.12) / max(0.35, k)


# ------------------------------------------------------------------ the cue list
MUG_T = 0.9375
# the impact: a low ceramic body ring (the mug's own note) under the bright modes, so it reads as a mug, not a click
place(ceramic(1.0, modes=(1180, 2150, 3420, 5230, 7100), dec=0.14, seed=1), MUG_T, -5.5, -0.1)
place(ceramic(0.45, modes=(2400, 3900, 5600), dec=0.06, seed=2), 1.02, -10, -0.05)
place(ceramic(0.35, modes=(2300, 3700, 6000), dec=0.05, seed=3), 1.10, -12, 0.0)
place(ceramic(0.5, modes=(1250, 1900, 3100, 4800), dec=0.12, seed=4), 1.14, -9, 0.05)
place(splash(), 0.97, -9, 0.1)
place(trickle(1.5), 1.2, -21, 0.25)
for k, tt in enumerate([1.62, 1.95, 2.31, 2.6, 5.75, 6.2, 6.95, 7.3]): place(drip(40 + k), tt, -22 - (3 if tt > 5 else 0), 0.3)
place(thud(51), 6.5625, -12, -0.2)
for k, tt in enumerate([7.62, 7.75, 7.88]): place(tap(10 + k), tt, -20, 0.25)
s1 = siren(3.4, 680, 900, 0.32, 1400); fade = np.linspace(0, 1, len(s1)) ** 1.6 * np.minimum(1, (len(s1) - np.arange(len(s1))) / (0.5 * SR)); place(s1 * fade, 8.2, -30, 0.35)
for h in [9.45, 9.72, 10.28, 10.55, 11.1]: place(heartbeat(), h, -10, 0.0)
# the ambulance: outside, the siren swells into the pull-out (24.4 - 25.31), then we are inside
AMB0, AMB1 = 25.3125, 30.0
s2 = siren(AMB0 - 24.4 + 0.05, 720, 980, 0.42, 2200); s2 = s2 * np.linspace(0.2, 1, len(s2)) ** 1.5; place(s2, 24.4, -21, 0.2)
place(rumble(AMB1 - AMB0 + 0.4), AMB0, -24, 0.0)
s3 = siren(AMB1 - AMB0 + 0.4, 700, 960, 0.42, 900); s3 = s3 * np.minimum(1, np.arange(len(s3)) / (0.05 * SR)) * np.minimum(1, (len(s3) - np.arange(len(s3))) / (0.5 * SR)); place(s3, AMB0, -31, -0.15)
k = 0; tt = AMB0 + 0.2
while tt < AMB1 - 0.2: place(whoosh(0.55, 60 + k, 250, 1600), tt, -31, -0.6 + 1.2 * ((k % 2))); tt += 1.15; k += 1
for k in range(int((AMB1 - AMB0) / (60 / 110))): place(beep(960, 0.07), AMB0 + 0.15 + k * 60 / 110, -32, 0.35)
place(heartbeat(), 27.656, -14, 0.0)
# hospital: ER (V2), night ward (shortened)
place(room_tone(37.5 - 31.875), 31.875, -30, 0.0)
for k in range(int((37.5 - 32.0) / (60 / 104))): place(beep(1000), 32.0 + k * 60 / 104, -27, 0.3)
place(room_tone(39.375 - 37.5, seed=6) * 0.6, 37.5, -32, 0.0)
for k in range(int((39.375 - 37.7) / (60 / 72))): place(beep(880, 0.07), 37.7 + k * 60 / 72, -31, -0.35)
# rehab
place(room_tone(45.0 - 39.375, seed=7) * 0.5, 39.375, -34, 0.0)
place(ceramic(0.3, modes=(2300, 3600, 5400), dec=0.08, seed=31), 39.86, -19, -0.2)
rattle(39.95, 40.55, 0.35, 1.0, seed=81, pan=-0.2, gain=-19)
FAIL = 40.78125
place(ceramic(1.0, modes=(1180, 2200, 3500, 5300), dec=0.1, seed=32), FAIL, -8, -0.2)
place(splash(seed=33) * np.linspace(1, 0.3, int(0.9 * SR)), FAIL + 0.01, -17, -0.15)
rattle(42.22, 43.05, 1.0, 0.25, seed=82, pan=0.05, gain=-19)
place(ceramic(0.3, modes=(2300, 3600, 5400), dec=0.08, seed=34), 43.4, -21, -0.1)
# the final breakfast
place(ceramic(0.15, modes=(2800, 4400, 6600), dec=0.02, seed=35), 49.3, -24, -0.2)
place(ceramic(0.4, modes=(2300, 3600, 5400, 7600), dec=0.16, seed=21), 49.85, -16, -0.1)
place(splash(seed=36) * np.linspace(0.4, 0.0, int(0.9 * SR)), 50.05, -27, -0.1)
# B.E. FAST cards
for k in range(6): place(whoosh(0.3, 90 + k, 400, 3000), 52.5 + k * 0.9375 - 0.08, -28, 0.3 - 0.12 * k)

st = np.stack([L, R], 1)
pk = np.max(np.abs(st)); print('sfx peak', 20 * np.log10(pk + 1e-12))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, st, SR, subtype='PCM_24')
print('wrote', OUT, f'{dur:.3f}s')
