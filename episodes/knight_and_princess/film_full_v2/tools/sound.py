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
# ---- childhood: grass, wind, running (film V2)
w = fade(bed(13.8, 350, 2600, 0.5), 0.9, 1.2); put('air', 12.45, w, 0.030, -0.3); put('air', 12.45, fade(bed(13.8, 500, 4200, 0.6), 0.9, 1.2), 0.020, 0.4)
put('dry', 13.20, woodtap(0.7), 0.030, -0.1); put('dry', 13.30, cloth(0.35), 0.040, -0.1); put('dry', 13.80, cloth(0.35), 0.050, 0.1); put('dry', 13.84, woodtap(0.75), 0.035, 0.1)
for n in range(37, 42): t = 0.013 + n * BT; put('dry', t, grassstep(), 0.14, -0.2); put('dry', t - 0.03, grassstep(), 0.10, 0.2); put('dry', t + 0.12, cloth(0.3), 0.035, 0.2)
put('dry', 16.18, grassstep(), 0.22, -0.2); put('dry', 16.30, cloth(0.35), 0.055, -0.1); put('dry', 16.42, grassstep(), 0.17, -0.1); put('dry', 16.60, grassstep(), 0.13, 0.1); put('dry', 16.66, grassstep(), 0.11, -0.1); put('dry', 16.45, woodtap(0.72), 0.045, 0.3)
put('dry', 17.30, cloth(0.4), 0.035, 0.1); put('dry', 17.95, cloth(0.35), 0.030, 0.0); put('dry', 18.33, woodtap(0.62), 0.12, -0.1); put('dry', 18.71, woodtap(0.70), 0.13, -0.1); put('dry', 18.76, woodtap(0.85), 0.07, -0.1)
for t in (KB(18), KB(18, 0.5)): put('dry', t, woodtap(0.98), 0.30 if t < 20.7 else 0.25, 0.0)
put('dry', 21.36, woodtap(0.8), 0.030, -0.1); put('dry', 21.62, woodtap(0.72), 0.060, -0.1); put('dry', 22.55, grassstep(), 0.06, -0.1); put('dry', 22.66, cloth(0.4), 0.035, 0.1); put('dry', 23.0, cloth(0.3), 0.022, 0.0)
for t, f in ((13.9, 3900), (17.4, 3500), (19.5, 4100), (22.9, 3700), (27.0, 3600), (29.8, 3900)): put('air', t, bird(f, 3), 0.010, R.uniform(-.7, .7))
put('air', 24.6, fade(bed(1.9, 900, 5200, 0.8), 0.7, 0.8), 0.014, -0.2)
# ---- youth
for t in (KB(24), KB(24, 1.5)): d = T(0.3); put('dry', t, lp(noise(0.3), 500) * np.exp(-d / 0.03) * 1.6 + bp(noise(0.3), 900, 3800) * np.exp(-d / 0.02) * 0.35, 0.16, 0.2); put('dry', t - 0.09, cloth(0.2, (900, 3000)), 0.05)
put('dry', KB(24) - 0.03, boot(), 0.09, -0.1); put('dry', KB(25, 0.25) - 0.08, cloth(0.25, (900, 3000)), 0.05); put('dry', KB(25, 0.25) + 0.09, boot(), 0.12, 0.0); put('dry', KB(25, 0.25) + 0.52, gravel(), 0.06, -0.1); put('dry', 29.18, cloth(0.35), 0.030, 0.1); put('dry', 30.22, cloth(0.4), 0.032, 0.0)
# summer rain: a fine hiss outside the crown, single drops from the leaves
rn = fade(bed(8.6, 1800, 7200, 0.8, 0.35), 0.5, 0.35); rn2 = fade(bed(8.6, 500, 2600, 0.6, 0.4), 0.5, 0.35); k = np.interp(np.arange(len(rn)) / SR, [0, 1.6, 5, 8.6], [1, 1, .55, .35]); put('air', KB(27) - 0.25, rn * k, 0.034, -0.45); put('air', KB(27) - 0.25, rn2 * k, 0.020, 0.35)
for c in np.sort(R.uniform(KB(27), KB(34) - 0.2, 46)): put('dry', c, bp(noise(0.03), 1200, 5200) * np.exp(-T(0.03) / 0.004), 0.020 * R.uniform(.3, 1), R.uniform(-.8, .8))
for n in range(81, 84): t = 0.013 + n * BT; put('dry', t, grassstep(), 0.13, -0.3); put('dry', t - 0.02, grassstep(), 0.10, 0.0); put('dry', t + 0.1, cloth(0.3), 0.045, -0.1)
put('dry', 32.75, cloth(0.4), 0.026, 0.0); put('dry', 35.30, cloth(0.4), 0.022, 0.0); put('dry', 37.4, cloth(0.7), 0.024, 0.0)
# ---- the hall: parchment, half a step in steel, the fist, the bow
put('hall', KB(34) + 0.25, cloth(0.7, (2200, 8000)), 0.030, -0.3); put('hall', KB(35) + 0.05, cloth(0.5, (2200, 8000)), 0.024, -0.3); put('hall', KB(34, 2) + 0.05, cloth(0.45), 0.035, 0.0); put('hall', KB(37, 2) + 0.14, plates(0.42, 6, 0.95), 0.070, 0.1); put('hall', KB(37, 2) + 0.46, boot(), 0.16, 0.1); put('hall', KB(37, 2) + 0.80, plates(0.35, 4, 0.9), 0.045, 0.1); put('dry', KB(38, 2) + 0.02, plates(0.30, 7, 1.1), 0.060, 0.0); put('hall', KB(39) + 0.20, plates(0.65, 6, 0.9), 0.062, 0.2); put('hall', KB(39) + 0.25, cloth(0.6, (400, 2400)), 0.035, 0.2)
# ---- the balcony
put('air', 45.6, fade(bed(6.5, 180, 900, 0.3), 0.6, 0.7), 0.034); put('air', 45.6, fade(bed(6.5, 700, 3000, 0.4), 0.6, 0.7), 0.012, 0.3)
put('hall', KB(40) + 0.12, plates(0.35, 5, 0.9), 0.055, -0.2); put('hall', KB(40) + 0.45, plates(0.5, 6, 1.0), 0.060, -0.2); put('hall', KB(40) + 1.18, plates(0.25, 3, 0.8), 0.045, -0.3)
for t in (45.98, 46.47, 46.80): put('hall', t, slipper(), 0.20, 0.35); put('hall', t + 0.05, cloth(0.35), 0.030, 0.3)
put('dry', 47.45, cloth(0.45), 0.030, 0.0); put('dry', 48.3, cloth(0.6), 0.022, 0.0); put('dry', 49.32, cloth(0.5), 0.045, 0.0); put('dry', 49.62, plates(0.30, 3, 0.85), 0.035, -0.1); put('dry', 50.35, plates(0.75, 6, 0.85), 0.045, 0.0); put('dry', 51.05, cloth(0.6, (500, 2600)), 0.034, 0.0)
# ---- the wedding again
for k in range(91, 95):
    t = (k * 0.5 - 0.30) * 1.144915
    if t > 51.8: put('nave', t, slipper(), 0.24, 0.1); put('nave', t - 0.02, boot(), 0.13, 0.3); put('nave', t + 0.05, cloth(0.42), 0.045, 0.1)
for c in R.uniform(KB(45, 1), KB(47), 70): put('nave', c, bp(noise(0.05), 700, 2400) * np.exp(-T(0.05) / 0.008), 0.011 * R.uniform(.4, 1), R.uniform(-1, 1))
put('dry', 53.30, cloth(0.35), 0.025, 0.1)
for t in (KB(47), KB(47, 0.5)): put('dry', t, steeltap(), 0.33 if t < 53.9 else 0.28, 0.0); put('nave', t, steeltap(), 0.10)
for t in (KB(47, 1.5), KB(47, 2)): put('air', t, woodtap(0.98), 0.20 if t < 54.5 else 0.17, 0.0)
put('air', KB(47, 1), fade(bed(1.2, 350, 2600, 0.5), 0.15, 0.2), 0.026, 0.0); put('air', 54.92, woodtap(0.72), 0.030, 0.0)
put('dry', KB(48, 1) + 0.06, plates(0.55, 7, 0.95), 0.060, -0.2); put('dry', KB(48, 1) + 1.10, plates(0.6, 5, 0.85), 0.045, -0.2)
for k in range(5): put('nave', KB(48, 1) + 0.18 + k * 0.5725, slipper(), 0.10 * (1 - 0.13 * k), 0.4); put('nave', KB(48, 1) + 0.16 + k * 0.5725, boot(), 0.07 * (1 - 0.13 * k), 0.5)
# ---- his breath inside the helmet: held, shaking, let go. Air only, no voice
def breath(d, lo, hi, shake): t = T(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3 * (1 - shake * 0.5 * (1 + np.sin(2 * np.pi * (6.5 * t + 0.8 * np.sin(2 * np.pi * 1.3 * t))))); return (bp(noise(d), lo, hi) + 0.5 * bp(noise(d), lo * 0.55, lo * 1.1)) * e
put('dry', KB(50) + 0.18, breath(0.62, 700, 2600, 0.55), 0.030, 0.0); put('dry', KB(50) + 1.42, breath(1.05, 450, 1700, 0.60), 0.034, 0.0)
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
