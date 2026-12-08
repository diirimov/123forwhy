"""Film mix: KURU_THE_LAUGHING_DEATH_FINAL.wav (untouched) + the opening voice-over.
Voice (Kokoro bm_george, speed 1.4) placed at 0.06 s; the music is ducked -8 dB under it, eases to -4 dB on the
groove's first downbeat (5.143 s) so the drop still lands, and swells back to full over 0.4 s once the line ends."""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', '..', 'source')
sys.path.insert(0, SRC); sys.argv = sys.argv[:1]
import dsp as D
SR = 48000
mus, sr = sf.read(os.path.join(HERE, '..', '..', 'KURU_THE_LAUGHING_DEATH_FINAL.wav')); assert sr == SR
v, vsr = sf.read(os.path.join(HERE, '..', 'assets', 'narration_opening_bm_george.wav'))
if v.ndim > 1: v = v.mean(1)
v = signal.resample_poly(v, SR, vsr)
v = D.hp(v[:, None].repeat(2, 1), 90)
v = D.peq(v, 220, 1.5, 1.0); v = D.peq(v, 3200, 3.0, 0.9); v = D.peq(v, 7000, -2.0, 1.0)
v = D.compress(v, -22, 3.0, 0.004, 0.08)
v = v / np.sqrt(np.mean(v[np.abs(v[:, 0]) > 0.01] ** 2)) * D.db(-14.0)
T0, DROP, VEND = 0.06, 5.143, 0.06 + 5.47
out = mus.copy(); n = len(out); t = np.arange(n) / SR
dk, dk2 = D.db(-8.0), D.db(-4.0)
duck = np.ones(n)
duck[t < DROP] = dk
m = (t >= DROP) & (t < VEND); duck[m] = dk2
rel = (t >= VEND) & (t < VEND + 0.4); u = (t[rel] - VEND) / 0.4; duck[rel] = dk2 + (1 - dk2) * (0.5 - 0.5 * np.cos(np.pi * u))
att = t < 0.15; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / 0.15))
# smooth the step at the drop (10 ms)
from scipy.ndimage import uniform_filter1d
duck = uniform_filter1d(duck, int(0.01 * SR))
out *= duck[:, None]
i0 = int(T0 * SR); out[i0:i0 + len(v)] += v[:n - i0]
from render import limiter
y, g = limiter(out, -1.0)
y *= D.db(-1.0)   # headroom for the AAC encode
print('max GR', round(float(D.todb(g).min()), 2), 'dB; LUFS', round(D.lufs(y), 2), 'TP', round(D.true_peak_db(y), 2))
sf.write(os.path.join(HERE, '..', 'KURU_FILM_MIX.wav'), y.astype(np.float32), SR, subtype='PCM_24')
