#!/usr/bin/env python3
"""PTSD preview: one soft balloon pop under the narration (inside the narration window, where the mix may differ from
the approved WAV). Synthesised: a 9 ms click of low-passed noise + a short 150 Hz skin thump. No voices, nothing harsh.
  python3 tools/pt_sfx.py FILM_MIX.wav 1.7391 FILM_MIX.wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
src, t0, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
x, sr = sf.read(src, always_2d=True); rng = np.random.default_rng(7)
n = int(0.22 * sr); t = np.arange(n) / sr
noise = rng.standard_normal(n) * np.exp(-t / 0.012)
noise = signal.sosfilt(signal.butter(2, [500, 3800], 'bp', fs=sr, output='sos'), noise)
thump = np.sin(2 * np.pi * (150 * t - 180 * t * t)) * np.exp(-t / 0.045)
p = 0.8 * noise / np.abs(noise).max() + 0.6 * thump; p *= np.minimum(1, t / 0.0015)
p = p / np.abs(p).max() * 10 ** (-15 / 20)              # peak -15 dBFS: felt, not loud
i = int(round(t0 * sr)); y = x.copy(); y[i:i + n, 0] += p * 0.85; y[i:i + n, 1] += p * 1.0     # the balloon is screen right
pk = 20 * np.log10(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max())
assert pk < -1.0, pk
sf.write(out, y, sr, subtype='PCM_24'); print('pop at', t0, 'true peak', round(pk, 2))
