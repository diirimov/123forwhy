#!/usr/bin/env python3
"""Sum the SFX stem onto the narration mix (music + voice) -> FILM_MIX.wav, 48 kHz / 24-bit.
Asserts the true peak (4x oversampled) stays <= -1.0 dBTP; reports integrated loudness.

    python3 tools/add_sfx.py --mix FILM_MIX_NOSFX.wav --sfx sfx_open.wav --out FILM_MIX.wav
"""
import argparse
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly

ap = argparse.ArgumentParser()
ap.add_argument('--mix', required=True); ap.add_argument('--sfx', required=True); ap.add_argument('--out', required=True)
A = ap.parse_args()
m, sr = sf.read(A.mix, always_2d=True)
x, sr2 = sf.read(A.sfx, always_2d=True)
assert sr == sr2 == 48000
n = min(len(x), len(m))
y = m.copy()
y[:n] += x[:n]
tp = 20 * np.log10(np.max(np.abs(resample_poly(y, 4, 1, axis=0))) + 1e-12)
lufs = pyln.Meter(sr).integrated_loudness(y)
print(f'FILM_MIX: {lufs:.2f} LUFS, true peak {tp:.2f} dBTP, {len(y)/sr:.3f} s')
assert tp <= -1.0, 'true peak above -1 dBTP: trim the SFX stem'
sf.write(A.out, y, sr, subtype='PCM_24')
