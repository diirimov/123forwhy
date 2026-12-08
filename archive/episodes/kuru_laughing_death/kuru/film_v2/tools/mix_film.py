"""Film mix: KURU_JUNGLE_DANCE_V3.wav (the approved soundtrack) + the opening voice-over.

The music is not re-mastered, limited or edited. The only change is a gentle -4 dB dip under the voice
(0.00-5.5 s, 0.15 s in, 0.5 s out) so the one spoken line is clear; from 6.0 s on the samples are bit-identical
to the soundtrack. Voice: Kokoro bm_george, speed 1.2, placed at 0.06 s.
"""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(ROOT, '..', 'source')); sys.argv = sys.argv[:1]
import dsp as D
SR = 48000
mus, sr = sf.read(os.path.join(ROOT, '..', 'KURU_JUNGLE_DANCE_V3.wav'), always_2d=True); assert sr == SR
v, vsr = sf.read(os.path.join(ROOT, 'assets', 'narration_opening_bm_george.wav'))
if v.ndim > 1: v = v.mean(1)
v = signal.resample_poly(v, SR, vsr)
v = D.hp(v[:, None].repeat(2, 1), 90)
v = D.peq(v, 230, 1.5, 1.0); v = D.peq(v, 3200, 3.0, 0.9); v = D.peq(v, 7500, -2.0, 1.0)
v = D.compress(v, -22, 3.0, 0.004, 0.08)
v = v / np.sqrt(np.mean(v[np.abs(v[:, 0]) > 0.01] ** 2)) * D.db(-13.0)
from render import limiter          # peak-limit the VOICE only (never the music)
v, _g = limiter(v, -9.0)
T0 = 0.06
VEND = T0 + len(v) / SR
n = len(mus); t = np.arange(n) / SR
dk = D.db(-4.0)
duck = np.ones(n)
duck[t < VEND] = dk
att = t < 0.15; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / 0.15))
rel = (t >= VEND) & (t < VEND + 0.5); u = (t[rel] - VEND) / 0.5; duck[rel] = dk + (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * u))
out = mus * duck[:, None]
i0 = int(T0 * SR); out[i0:i0 + len(v)] += v[:n - i0]
tp = D.true_peak_db(out)
print(f'voice ends {VEND:.2f} s; mix LUFS {D.lufs(out):.2f}, TP {tp:.2f} dBTP; music untouched from {VEND + 0.5:.2f} s:',
      bool(np.array_equal(out[int((VEND + 0.5) * SR) + 1:], mus[int((VEND + 0.5) * SR) + 1:])))
assert tp < -0.5
sf.write(os.path.join(ROOT, 'KURU_FILM_V2_MIX.wav'), out, SR, subtype='PCM_24')
