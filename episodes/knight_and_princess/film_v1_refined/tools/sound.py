#!/usr/bin/env python3
"""The sound of the full film: the supplied recording, untouched, 60 s from 5.3967 s of the file, and under it a very quiet layer of real things
(steps, steel, grass, cloth, two knocks on wood, two on steel). Everything is made here from noise and damped modes; no voices, no booms, no whooshes.
  python3 tools/sound.py OUT_DIR   -> MUSIC_60S.wav  SFX_60S.wav  MIX_60S.wav   (the first and the last contain the song: never commit them)"""
import sys, subprocess as sp, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; D = 60.0; N = int(SR * D); OUT = sys.argv[1]; R = np.random.default_rng(7)
BAR = 1.144915; BT = BAR / 3; KB = lambda n, b=0: 0.013 + n * BAR + b * BT; ST = BAR / 2
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def T(d): return np.arange(int(SR * d)) / SR
def noise(d): return R.standard_normal(int(SR * d))
bus = {k: np.zeros((N + SR * 4, 2)) for k in ('dry', 'nave', 'hall', 'air')}
def put(b, t, x, g=1.0, pan=0.0):
    i = int(round(t * SR)); x = np.asarray(x) * g; a = (pan + 1) * np.pi / 4
    if i < 0: x = x[-i:]; i = 0
    j = min(len(bus[b]), i + len(x)); bus[b][i:j, 0] += x[:j - i] * np.cos(a) * 1.414; bus[b][i:j, 1] += x[:j - i] * np.sin(a) * 1.414
def modes(d, F, Q, A, att=0.0008):
    t = T(d); y = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t * np.pi * f / q) for f, q, a, p in zip(F, Q, A, R.uniform(0, 6, len(F)))); return y * np.minimum(1, t / att)
# ---- things
def slipper(): t = T(0.16); return lp(noise(0.16), 900) * np.exp(-t / 0.018) * 1.2 + bp(noise(0.16), 900, 3200) * np.exp(-((t - 0.03) / 0.02) ** 2) * 0.10
def boot(): t = T(0.22); return lp(noise(0.22), 420) * np.exp(-t / 0.026) * 2.0 + bp(noise(0.22), 1200, 3800) * np.exp(-t / 0.007) * 0.25
def grassstep(): t = T(0.22); return bp(noise(0.22), 1400, 6500) * np.exp(-((t - 0.05) / 0.038) ** 2) * 0.5 + lp(noise(0.22), 260) * np.exp(-t / 0.03) * 1.1
def gravel(): t = T(0.24); g = np.zeros(len(t)); [g.__iadd__(np.exp(-((t - c) / 0.004) ** 2) * R.uniform(0.3, 1)) for c in R.uniform(0.01, 0.15, 14)]; return bp(noise(0.24), 1800, 6000) * g * 0.5 + lp(noise(0.24), 300) * np.exp(-t / 0.03) * 0.8
def woodtap(k=1.0): return modes(0.30, [372 * k, 655 * k, 1010 * k, 1580 * k, 2320 * k], [14, 16, 18, 20, 18], [1, .7, .42, .22, .10]) * 0.8 + lp(noise(0.30), 1500) * np.exp(-T(0.30) / 0.004) * 0.5     # knuckles on a hollow bucket
def steeltap(k=1.0): return modes(0.55, [820 * k, 1390 * k, 2110 * k, 2960 * k, 4120 * k], [46, 60, 70, 80, 70], [.8, 1, .5, .28, .10]) * 0.40 + lp(noise(0.55), 1200) * np.exp(-T(0.55) / 0.005) * 0.7      # finger tips on a plate that is worn, not a bell
def plates(d=0.35, n=5, k=1.0):                                                    # armour that shifts: a few small plates touch, leather gives
    y = np.zeros(int(SR * (d + 0.3)));
    for c in np.sort(R.uniform(0, d, n)): x = modes(0.25, [1150 * k * R.uniform(.9, 1.1), 1900 * k * R.uniform(.9, 1.1), 3050 * k * R.uniform(.92, 1.08)], [26, 32, 34], [1, .6, .3]) * R.uniform(.3, 1); i = int(c * SR); y[i:i + len(x)] += x[:len(y) - i]
    t = np.arange(len(y)) / SR; return y * 0.35 + bp(R.standard_normal(len(y)), 250, 900) * np.exp(-((t - d / 2) / (d / 2.6)) ** 2) * 0.30
def cloth(d=0.5, f=(700, 3600)): t = T(d); e = np.exp(-((t - d * 0.45) / (d * 0.24)) ** 2); m = 0.6 + 0.4 * np.sin(2 * np.pi * R.uniform(9, 14) * t + R.uniform(0, 6)); return bp(noise(d), *f) * e * m
def bed(d, lo, hi, rate=0.5, dep=0.6):                                             # wind: noise whose strength wanders
    n = int(SR * d); w = np.interp(np.arange(n) / SR, np.arange(0, d + 2, 1 / (rate * 4)), 1 + dep * R.uniform(-1, 1, len(np.arange(0, d + 2, 1 / (rate * 4))))); w = lp(np.r_[np.full(2400, w[0]), w], 3)[2400:]; return bp(R.standard_normal(n), lo, hi) * w
def fade(x, a, b): n = len(x); e = np.minimum(1, np.arange(n) / (a * SR)) * np.minimum(1, np.arange(n)[::-1] / (b * SR)); return x * e
def bird(f, n): y = [];  [y.extend([np.sin(2 * np.pi * np.cumsum(f * R.uniform(.96, 1.06) * (1 + 0.10 * np.sin(np.pi * T(.07) / .07) * R.choice([-1, 1]))) / SR) * np.sin(np.pi * T(.07) / .07) ** 2, np.zeros(int(SR * R.uniform(.03, .09)))]) for _ in range(n)]; return np.concatenate(y)
# ---- the opening
for i in range(1, 7): t = ST * i - 0.0687; put('nave', t, slipper(), 0.30, 0.0); put('nave', t + 0.05, cloth(0.42), 0.050, 0.1)
put('nave', 3.95, cloth(0.5, (400, 2400)), 0.05, -0.2); put('nave', 6.05, plates(0.5, 5), 0.070, 0.1); put('nave', 6.20, plates(0.55, 8, 1.15), 0.085, 0.0); put('nave', 6.78, plates(0.3, 3, 0.9), 0.05, 0.05)
# ---- childhood: grass, wind, running
w = fade(bed(9.0, 350, 2600, 0.5), 0.9, 1.2); put('air', 12.45, w, 0.030, -0.3); put('air', 12.45, fade(bed(9.0, 500, 4200, 0.6), 0.9, 1.2), 0.022, 0.4)
for t in (13.752, 13.943): put('dry', t, woodtap(), 0.27 if t < 13.8 else 0.22, -0.1)
for t in (24.056, 24.247): put('dry', t, woodtap(0.98), 0.27 if t < 24.1 else 0.22, -0.1)
put('dry', 15.10, cloth(0.35), 0.06)
t = KB(13, 2) + 0.013
for i in range(6): put('dry', t + i * BT, grassstep(), 0.13, -0.2); put('dry', t + i * BT + 0.03, grassstep(), 0.11, 0.2); put('dry', t + i * BT + 0.12, cloth(0.3), 0.035, 0.2)
put('dry', 17.55, woodtap(0.8), 0.13, -0.2); put('dry', 17.70, cloth(0.25), 0.05, -0.2); put('dry', 17.83, grassstep(), 0.20, -0.2); put('dry', 18.08, grassstep(), 0.17, -0.1); put('dry', 18.30, grassstep(), 0.13, -0.1); put('dry', 18.95, woodtap(0.78), 0.05, -0.1); put('dry', 19.52, woodtap(0.75), 0.06, -0.1)
put('air', 20.4, fade(bed(8.6, 300, 2200, 0.4), 0.8, 0.8), 0.030, 0.2); put('air', 20.4, fade(bed(8.6, 1200, 5200, 0.7), 0.8, 0.8), 0.012, -0.4); put('dry', 22.2, cloth(0.3, (900, 4000)), 0.04); put('dry', 24.62, woodtap(0.72), 0.05, -0.1)
for t, f in ((16.1, 3900), (21.3, 3500), (23.2, 4100), (30.4, 3600)): put('air', t, bird(f, 3), 0.010, R.uniform(-.7, .7))
# ---- youth
for t in (KB(25, 1), KB(25, 2)): d = T(0.3); put('dry', t, lp(noise(0.3), 500) * np.exp(-d / 0.03) * 1.6 + bp(noise(0.3), 900, 3800) * np.exp(-d / 0.02) * 0.35, 0.16, 0.2); put('dry', t - 0.09, cloth(0.2, (900, 3000)), 0.05)
put('dry', KB(26) + 0.14, boot(), 0.10, -0.1)
for i in range(3): put('dry', KB(28) + BT * (i + 1) - 0.0458, gravel(), 0.10, -0.1); put('dry', KB(28) + BT * (i + 1) - 0.03, gravel(), 0.07, 0.15)
put('dry', 33.24, cloth(0.25), 0.035); put('dry', 33.95, cloth(0.35), 0.035)
put('air', 34.1, fade(bed(7.3, 250, 1800, 0.35), 1.0, 0.5), 0.026, -0.2); lap = fade(bed(7.3, 200, 900, 1.1, 0.95), 1.0, 0.5); put('air', 34.1, lap, 0.020, 0.3); put('dry', 37.2, cloth(0.45), 0.030); put('dry', 39.7, cloth(0.7), 0.035); put('dry', 39.9, plates(0.4, 3, 0.85), 0.028)
# ---- the hall, the night
put('hall', KB(36) + 0.10, slipper(), 0.20); put('hall', KB(37, 2) + 0.10, boot(), 0.10, 0.1); put('hall', KB(38, 1) + 0.25, cloth(0.5), 0.05); put('hall', KB(39, 1) + 0.32, plates(0.5, 5), 0.060, -0.1); put('hall', KB(40) + 0.35, plates(0.5, 4, 0.9), 0.055)
put('air', 46.7, fade(bed(5.0, 180, 900, 0.3), 0.8, 0.8), 0.030); put('hall', KB(41) + 0.02, plates(0.3, 4, 0.9), 0.07, -0.2); put('hall', KB(41) + 0.55, plates(0.2, 3, 0.8), 0.05, -0.3)
for i in range(3): put('hall', KB(41) + BT * (i + 1) - 0.0763, slipper(), 0.22, 0.3)
put('dry', 48.45, cloth(0.5), 0.030); put('dry', 49.02, plates(0.3, 3, 0.9), 0.030); put('dry', 51.0, cloth(0.5), 0.022)
# ---- the wedding again
put('nave', KB(46) + 0.04, plates(0.32, 9, 1.1), 0.12)
n0 = int(np.ceil((KB(46, 2) + 0.0229) / ST))
for i in range(n0, n0 + 9):
    t = ST * i - 0.0229
    if t < 58.4: g = 1.0 if t < 56 else 0.6; put('nave', t, slipper(), 0.24 * g, -0.05); put('nave', t - 0.02, boot(), 0.13 * g, 0.15); put('nave', t + 0.05, cloth(0.42), 0.045 * g)
if True:                                                                          # the guests: soft gloved hands, far away under the vault, no voices
    n = 120
    for c in R.uniform(KB(46, 2), 56.0, n): put('nave', c, bp(noise(0.05), 700, 2400) * np.exp(-T(0.05) / 0.008), 0.012 * R.uniform(.4, 1), R.uniform(-1, 1))
for t in (KB(49), KB(49, 0.5)): put('dry', t, steeltap(), 0.31 if t < 56.2 else 0.26, 0.05); put('nave', t, steeltap(), 0.10)
for t in (13.752, 13.943): put('air', KB(49, 1) + 0.085 + t - 13.752, woodtap(), 0.13 if t < 13.8 else 0.11, -0.1)
# ---- rooms
def room(sec, lo, hi, pre): t = T(sec); h = np.stack([bp(R.standard_normal(len(t)), lo, hi) * 10 ** (-3 * t / sec) for _ in range(2)], 1); h[:int(pre * SR)] = 0; return h / np.sqrt((h ** 2).sum(0))
def wet(x, h): return np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
S = bus['dry'] + bus['air'] + 0.55 * bus['nave'] + 0.60 * wet(bus['nave'], room(2.6, 150, 3800, .012)) + 0.55 * bus['hall'] + 0.60 * wet(bus['hall'], room(1.7, 150, 3400, .009))
S = hp(S.T, 70).T[:N]; k = np.ones(N); a = int((KB(52)) * SR); k[a:] = np.maximum(0, 1 - np.arange(N - a) / (0.12 * SR)); S *= k[:, None]; S *= 1.10
# ---- the song, exactly as supplied
src = '../music/SOURCE_golden_brown_slowed_reverb.mp3'; import os; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
M = np.frombuffer(sp.check_output(['ffmpeg', '-v', 'error', '-i', src, '-af', 'atrim=start_sample=237993:end_sample=%d,asetpts=N/SR/TB' % (237993 + 44100 * 60), '-f', 'f32le', '-ac', '2', '-']), np.float32).reshape(-1, 2).astype(float)[:N]
assert len(M) == N, len(M)
X = M + S; e = int(0.006 * SR); X[-e:] *= np.linspace(1, 0, e)[:, None]                # 6 ms at the very end so that the file does not click
def save(n, x): sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', f'{OUT}/{n}'], input=x.astype(np.float32).tobytes(), check=True)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12); pk = np.abs(X).max(); print('music rms %.1f dB, sfx rms %.1f dB, mix peak %.2f dBFS' % (db(M), db(S), 20 * np.log10(pk)))
g = min(1, 10 ** (-1.2 / 20) / pk); print('gain of the whole mix %.2f dB' % (20 * np.log10(g)))
for i in range(0, 60, 4): a, b = i * SR, (i + 4) * SR; print('%2d-%2d s: music %.1f  sfx %.1f' % (i, i + 4, db(M[a:b]), db(S[a:b])), ' loudest sfx 50 ms %.1f' % max(db(S[j:j + 2400]) for j in range(a, b, 2400)))
save('MUSIC_60S.wav', M); save('SFX_60S.wav', S); save('MIX_60S.wav', X * g)
