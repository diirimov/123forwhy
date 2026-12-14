#!/usr/bin/env python3
"""Sum the SFX stem onto the music+narration mix (mix_film.py output). The music and the voice are not changed; the
SFX only adds. Reports loudness, the SFX level relative to the music, and the true peak (4x oversampled)."""
import sys, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
mv, sr = sf.read(sys.argv[1], always_2d=True); sfx, sr2 = sf.read(sys.argv[2], always_2d=True); out = sys.argv[3]
assert sr == sr2 == 48000
n = len(mv); sfx = np.pad(sfx, ((0, max(0, n - len(sfx))), (0, 0)))[:n]
mix = mv + sfx
m = pyln.Meter(sr)
tp = 20 * np.log10(np.max(np.abs(resample_poly(mix, 4, 1, axis=0))) + 1e-12)
rep = {'mix_lufs': round(m.integrated_loudness(mix), 2), 'music_voice_lufs': round(m.integrated_loudness(mv), 2), 'sfx_lufs': round(m.integrated_loudness(sfx), 2), 'true_peak_dbtp': round(tp, 2)}
rep['sfx_under_music_lu'] = round(rep['music_voice_lufs'] - rep['sfx_lufs'], 1)
assert tp <= -1.0, f'true peak {tp:.2f} dBTP is above -1'
sf.write(out, mix, sr, subtype='PCM_24'); print(json.dumps(rep, indent=1)); json.dump(rep, open(out.replace('.wav', '_sfx_report.json'), 'w'), indent=1)
