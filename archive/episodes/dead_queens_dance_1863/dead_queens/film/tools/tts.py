"""Kokoro TTS for the single opening line. python3 tools/tts.py SPEED OUT.wav"""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
M = os.path.expanduser('~/.cache/kokoro')
k = Kokoro(os.path.join(M, 'kokoro-v1.0.onnx'), os.path.join(M, 'voices-v1.0.bin'))
text = "In eighteen sixty-three, Madagascar danced for its dead queen."
a, sr = k.create(text, voice=sys.argv[3] if len(sys.argv) > 3 else 'bm_george', speed=float(sys.argv[1]), lang='en-gb')
nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 120): nz[-1] + 1200]
v = signal.resample_poly(a, 2, 1)
sf.write(sys.argv[2], v, 48000, subtype='PCM_24')
w = int(0.01 * 48000); e = np.array([np.sqrt(np.mean(v[i:i + w] ** 2)) for i in range(0, len(v) - w, w)])
print(f"dur {len(v)/48000:.3f}s")
q = e < e.max() * 0.04; i = 0; gaps = []
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        if (j - i) >= 4 and i > 0 and j < len(q): gaps.append((round(i * 0.01, 2), round(j * 0.01, 2)))
        i = j
    else: i += 1
print("gaps", gaps)
