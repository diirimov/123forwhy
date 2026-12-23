#!/usr/bin/env python3
"""60 s mix: the approved opening mix (narration + duck) up to 12 s, then the approved soundtrack, untouched, to the last sample."""
import numpy as np, soundfile as sf, pyloudnorm as pyln, sys
from scipy import signal
mus, prev, out = sys.argv[1:4]; m, sr = sf.read(mus, always_2d=True); p, s2 = sf.read(prev, always_2d=True); assert sr == s2 == 48000
N = 60 * sr; assert len(m) >= N, len(m); m = m[:N].copy(); k = 12 * sr; gap = np.abs(p[k - sr:k + sr] - m[k - sr:k + sr]).max(); assert gap < 1e-6, gap
x = m.copy(); x[:k] = p[:k]; sf.write(out, x, sr, subtype='PCM_24'); d = np.abs(x - m).max(1); w = np.nonzero(d > 1e-6)[0]
print('differs from the soundtrack only %.2f-%.2f s; LUFS %.2f; TP %.2f; last 10 ms peak %.4f' % (w[0] / sr, w[-1] / sr, pyln.Meter(sr).integrated_loudness(x), 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max()), np.abs(x[-480:]).max()))
