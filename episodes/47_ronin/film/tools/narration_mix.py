#!/usr/bin/env python3
"""Opening narration + preview mix. The approved soundtrack is only ducked under the line; everywhere else it is untouched
(except the last 0.11 s, a short fade because the preview stops inside bar 9).
usage: narration_mix.py RAW_VOICE.wav MUSIC_FINAL.wav OUTDIR   (raw voice: Kokoro bm_george, en-gb, speed 1.26, 24 kHz)"""
import sys, json, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Limiter
import pyloudnorm as pyln
raw, mus, out = sys.argv[1:4]; SR = 48000; DUR = 15.0; START = 0.70; DUCK = 7.5
a, sr = sf.read(raw); assert sr == 24000
CUT = [(1.10, 1.275), (3.45, 3.68)]                       # silence shortened inside the two pauses
keep = [(0, CUT[0][0]), (CUT[0][1], CUT[1][0]), (CUT[1][1], len(a) / sr)]; seg = [a[int(p * sr):int(q * sr)].copy() for p, q in keep]
f = int(.004 * sr)
for s in seg: s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
v = signal.resample_poly(np.concatenate(seg), 2, 1)
v = Pedalboard([HighpassFilter(80), LowShelfFilter(160, 1.5), PeakFilter(3000, 2.5, 1.0), Compressor(-24, 4, 3, 60), Limiter(-4, 80)])(v.astype(np.float32)[None], SR)[0].astype(float)
M = pyln.Meter(SR); v *= 10 ** ((-11.5 - M.integrated_loudness(v)) / 20)
def warp(t): return START + t - sum(max(0, min(t, q) - p) for p, q in CUT)
W = [('In', .02), ('1701,', .17), ('forty-seven', 1.32), ('samurai', 1.94), ('swore', 2.50), ('revenge', 2.80), ('for', 3.72), ('the', 3.80), ('death', 3.88), ('of', 4.19), ('their', 4.25), ('master.', 4.36)]
words = [[w, round(warp(t), 3)] for w, t in W]; end = round(warp(4.72), 3)
open(f'{out}/../../src/rn_narr.js', 'w').write("'use strict';\nconst NARR = " + json.dumps({'words': words, 'end': end}) + ';\n')
m, _ = sf.read(mus, always_2d=True); N = int(DUR * SR); m = m[:N].copy(); V = np.zeros(N); i = int(START * SR); V[i:i + len(v)] = v
g = np.zeros(N); at, rl = int(.12 * SR), int(.10 * SR); s0, s1 = i, int(end * SR); g[s0:s1] = 1; g[s0 - at:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at)); g[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl))
bed = m * (10 ** (-DUCK * g / 20))[:, None]; mix = bed + V[:, None]
up = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); need = np.minimum(1, 10 ** (-1.3 / 20) / np.maximum(up, 1e-9)); w = int(.004 * SR); lim = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); lim[s1 + rl + SR // 10:] = 1; mix *= lim[:, None]
fd = int(.11 * SR); mix[-fd:] *= (.5 + .5 * np.cos(np.linspace(0, np.pi, fd)))[:, None]
sf.write(f'{out}/narration.wav', v, SR, subtype='PCM_24'); sf.write(f'{out}/PREVIEW_MIX.wav', mix, SR, subtype='PCM_24')
far = np.r_[np.zeros(s1 + rl + SR // 5, bool), np.ones(N - s1 - rl - SR // 5 - fd, bool), np.zeros(fd, bool)]
bd = lambda x, lo, hi: np.sqrt(np.mean(signal.sosfilt(signal.butter(4, [lo, hi], 'bp', fs=SR, output='sos'), x)[s0:s1] ** 2))
print('words', words, 'end', end); print('LUFS %.2f TP %.2f limiter %.2f dB; music identical outside the line: %s' % (M.integrated_loudness(mix), 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()), 20 * np.log10(lim.min()), bool(np.abs(mix - m)[far].max() < 1e-9)))
for lo, hi in ((300, 3400), (1000, 5000)): print(f'voice over ducked music {lo}-{hi} Hz: %.1f dB' % (20 * np.log10(bd(V, lo, hi) / bd(bed.mean(1), lo, hi))))
