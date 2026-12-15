#!/usr/bin/env python3
"""Cut the film mix to the opening preview (645 frames = 10.75 s at 60 fps).
The approved music is untouched up to FADE0; the last bar fades out (raised cosine) to silence exactly at the bar-7
downbeat 10.7463 s, so the next impact's attack never leaks into the last 4 ms. Asserts identity before FADE0."""
import sys, numpy as np, soundfile as sf
src, dst = sys.argv[1], sys.argv[2]
x, sr = sf.read(src, always_2d=True)
N = round(645 / 60 * sr)                      # 516000 samples
FADE0, FADE1 = 10.45, 10.7463
y = x[:N].copy(); t = np.arange(N) / sr
g = np.ones(N); m = (t >= FADE0) & (t < FADE1); g[m] = 0.5 + 0.5 * np.cos(np.pi * (t[m] - FADE0) / (FADE1 - FADE0)); g[t >= FADE1] = 0
y *= g[:, None]
k = int(FADE0 * sr); assert np.array_equal(y[:k], x[:k]), 'preview mix differs from the film mix before the fade'
sf.write(dst, y, sr, subtype='PCM_24')
print(f'{dst}: {N} samples = {N / sr:.4f} s; identical to the film mix up to {FADE0} s; fade {FADE0}-{FADE1} s')
