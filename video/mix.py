#!/usr/bin/env python3
"""Mix the approved soundtrack with beat-placed narration. Voice is cleaned up, compressed and given a
small room; the music ducks under the voice. Output: out/final_mix.wav (48 kHz / 24-bit)."""
import json, os
import numpy as np, soundfile as sf, scipy.signal as ss, pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
PLACE = {'l1': .30, 'l2': 5.735, 'l3a': 11.03, 'l3b': 11.91, 'l3c': 12.79, 'l3d': 14.12, 'l4': 18.09,
         'l5': 26.91, 'l6': 35.74, 'l7': 42.79, 'l8': 49.85, 'l9': 56.91}
music, sr = sf.read(os.path.join(HERE, '../music/hantavirus/HANTAVIRUS_DROWNING_ON_DRY_LAND.wav')); music = music.T
assert sr == SR
N = music.shape[1]
voice = np.zeros(N)
for k, t in PLACE.items():
    v, vsr = sf.read(os.path.join(HERE, 'narration', f'{k}.wav'))
    v = ss.resample_poly(v, SR, vsr)
    i = int(t * SR); voice[i:i + len(v)] += v[:N - i]
# voice chain: HPF, de-mud, presence, gentle compression
sos = np.vstack([ss.butter(2, 85, 'high', fs=SR, output='sos')])
voice = ss.sosfilt(sos, voice)
def peq(x, f, g, q):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return ss.lfilter(b, a, x)
voice = peq(voice, 300, -2.5, 1.0); voice = peq(voice, 3200, 3.0, 0.9); voice = peq(voice, 120, 1.5, 0.8)
env = ss.lfilter([1 - np.exp(-1 / (0.01 * SR))], [1, -np.exp(-1 / (0.01 * SR))], np.abs(voice))
db = 20 * np.log10(env + 1e-9); thr = db.max() - 14
g = 10 ** (-np.maximum(0, db - thr) * (1 - 1 / 3) / 20)
voice = voice * g
voice /= np.abs(voice).max()
# small room
rng = np.random.default_rng(3); n = int(.5 * SR); tt = np.arange(n) / SR
ir = rng.standard_normal((2, n)) * np.exp(-tt / .12); ir[:, :int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum() / 2)
wet = np.array([ss.fftconvolve(voice, ir[c])[:N] for c in range(2)]) * .06
vst = np.array([voice, voice]) + wet
# duck music under voice (smooth)
venv = ss.lfilter([1 - np.exp(-1 / (0.08 * SR))], [1, -np.exp(-1 / (0.08 * SR))], np.abs(voice))
venv = np.clip(venv / (np.percentile(venv[venv > 1e-4], 60) + 1e-9), 0, 1)
duck = 10 ** (-5.5 * venv / 20)
meter = pyln.Meter(SR)
m_l = meter.integrated_loudness(music.T)
v_l = meter.integrated_loudness(vst[:, np.abs(voice) > 0].T if False else vst.T)
# set voice about 5 LU above the ducked bed while speaking
vgain = 10 ** ((m_l + 1.5 - v_l) / 20)
mix = music * duck + vst * vgain
# master: loudness -11 LUFS, true peak -1 dBTP
L = meter.integrated_loudness(mix.T)
mix *= 10 ** ((-11 - L) / 20)
up = ss.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max()
lim = 10 ** (-1.2 / 20)
if pk > lim:
    a = np.abs(mix).max(0); gl = np.minimum(1, lim / (a + 1e-9))
    from scipy.ndimage import minimum_filter1d
    gl = minimum_filter1d(gl, 97); gl = np.convolve(gl, np.ones(96) / 96, 'same'); mix *= gl
    up = ss.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max()
    if pk > lim: mix *= lim / pk
sf.write(os.path.join(HERE, 'out', 'final_mix.wav'), mix.T, SR, subtype='PCM_24')
print('mix LUFS %.2f  TP %.2f dB' % (meter.integrated_loudness(mix.T), 20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=-1)).max())))
