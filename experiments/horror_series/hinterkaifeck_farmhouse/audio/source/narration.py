"""Narrator takes with Kokoro (deep American male blend). python3 narration.py OUTDIR [--audition]
Each phrase is made on its own so that the pauses are set by hand in mix.py."""
import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.environ.get('KOKORO_DIR', os.path.expanduser('~/.cache/kokoro'))
k = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin')
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
def blend(d): return sum(w * k.get_voice_style(v) for v, w in d.items()).astype(np.float32)
LINES = {'n1a': ('He heard footsteps', .80), 'n1b': ('in his attic.', .80), 'n1': ('He heard footsteps in his attic.', .82),
         'n2': ('The next morning, he found footprints in the snow.', .86), 'n3': ('But none leading away.', .78)}
def f0(x, sr):
    fr = []; n = 1024
    for i in range(0, len(x) - 2 * n, 512):
        w = x[i:i + 2 * n] * np.hanning(2 * n)
        if np.sqrt((w ** 2).mean()) < .02: continue
        a = np.fft.irfft(np.abs(np.fft.rfft(w, 4 * n)) ** 2); lo, hi = int(sr / 260), int(sr / 55); j = lo + int(np.argmax(a[lo:hi]))
        if a[j] > .4 * a[0]: fr.append(sr / j)
    return (float(np.median(fr)), float(np.percentile(fr, 10)), float(np.percentile(fr, 90))) if fr else (0, 0, 0)
def cent(x, sr): s = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / sr); return float((s * f).sum() / s.sum())
def trim(x, th=.006):
    e = np.convolve(np.abs(x), np.ones(120) / 120, 'same'); i = np.where(e > th)[0]; return x[max(0, i[0] - 200):i[-1] + 1400]
V = {'onyx': {'am_onyx': 1}, 'michael': {'am_michael': 1}, 'fenrir': {'am_fenrir': 1}, 'adam': {'am_adam': 1}, 'eric': {'am_eric': 1}, 'mix_om': {'am_onyx': .6, 'am_michael': .4}, 'mix_of': {'am_onyx': .65, 'am_fenrir': .35}}
if '--audition' in sys.argv:
    for n, d in V.items():
        x, sr = k.create(LINES['n2'][0], voice=blend(d), speed=.86, lang='en-us'); y = trim(x); sf.write(f'{OUT}/aud_{n}.wav', y, sr)
        print(f'{n:9s} dur {len(y)/sr:.2f}  f0 med/10/90 %.0f %.0f %.0f' % f0(y, sr), 'centroid %.0f' % cent(y, sr))
else:
    vo = blend(V['mix_om']); rep = {}
    for n, (t, s) in LINES.items():
        x, sr = k.create(t, voice=vo, speed=s, lang='en-us'); y = trim(x); sf.write(f'{OUT}/{n}.wav', y, sr, subtype='FLOAT'); rep[n] = {'text': t, 'speed': s, 'dur': round(len(y) / sr, 3), 'f0': [round(v) for v in f0(y, sr)]}
    json.dump({'voice': V['mix_om'], 'lines': rep}, open(f'{OUT}/narration.json', 'w'), indent=1); print(json.dumps(rep, indent=1))
