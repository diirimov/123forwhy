"""Film mix: VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav + the opening voice-over.
voice (Kokoro bm_george, speed 1.35) at 0.04 s; the music is ducked under it (-10 dB) and swells back over
0.45 s once the line ends; an extra impact (the score's own opening hit) underlines "vampires" on bar 1 (1.791 s)."""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', '..', 'source')
ARGS = sys.argv[1:]   # optional: music wav, output wav (defaults: the clean V2 master -> FILM_MIX_V2)
sys.path.insert(0, SRC); sys.argv = sys.argv[:1]
import dsp as D
SR = 48000
mus, sr = sf.read(ARGS[0] if ARGS else os.path.join(SRC, '..', 'VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav')); assert sr == SR
v, vsr = sf.read(os.path.join(HERE, '..', 'assets', 'narration_opening_bm_george.wav'))
v = signal.resample_poly(v, SR, vsr)
v = D.hp(v[:, None].repeat(2, 1), 90)
v = D.peq(v, 220, 1.5, 1.0); v = D.peq(v, 3200, 3.0, 0.9); v = D.peq(v, 7000, -2.0, 1.0)   # chest + presence, soft sibilance
v = D.compress(v, -22, 3.0, 0.004, 0.08)
v = v / np.sqrt(np.mean(v[np.abs(v[:, 0]) > 0.01] ** 2)) * D.db(-12.0)
T0, VEND = 0.04, 0.04 + 2.66
out = mus.copy()
n = len(out); t = np.arange(n) / SR
duck = np.ones(n) * 1.0
dk = D.db(-10.0)
duck[t < VEND] = dk
rel = (t >= VEND) & (t < VEND + 0.45); u = (t[rel] - VEND) / 0.45
duck[rel] = dk + (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * u))
# keep the very first hit (coffin slam at 0.00) punchy: the duck eases in over 0.12 s
att = t < 0.12; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / 0.12))
out *= duck[:, None]
# accent on "vampires": the score's own impact hit (from the clean master's opening 1.2 s, low-passed so it is a boom, not a slam)
imp = mus[:int(1.2 * SR)] * np.linspace(1, 0, int(1.2 * SR))[:, None] ** 2
imp = D.lp(imp, 900) * D.db(-1.0)
a = int(1.791 * SR) - int(0.004 * SR); out[a:a + len(imp)] += imp
i0 = int(T0 * SR); out[i0:i0 + len(v)] += v[:n - i0]
# safety: true-peak limit to -1.0 dBTP
from render import limiter
y, g = limiter(out, -1.0)
print('max GR', round(float(D.todb(g).min()), 2), 'dB; LUFS', round(D.lufs(y), 2), 'TP', round(D.true_peak_db(y), 2))
sf.write(ARGS[1] if len(ARGS) > 1 else os.path.join(HERE, '..', 'VAMPIRE_EPIDEMIC_FILM_MIX_V2.wav'), y.astype(np.float32), SR, subtype='PCM_24')
