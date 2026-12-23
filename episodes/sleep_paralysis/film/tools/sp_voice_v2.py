"""Opening line, the channel's narrator (Kokoro bm_george, house voice chain). Two phrases with a controlled pause.
writes assets/voice/narration_v2.wav (48 kHz mono, starts at 0) and prints phrase / word timings."""
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from kokoro_onnx import Kokoro
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Limiter
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.expanduser('~/.cache/kokoro/')
k = Kokoro(C + 'kokoro-v1.0.onnx', C + 'voices-v1.0.bin'); SR = 48000
def say(t, sp):
    a, sr = k.create(t, voice='bm_george', speed=sp, lang='en-gb'); nz = np.where(np.abs(a) > .012)[0]
    return signal.resample_poly(a[max(0, nz[0] - 120):nz[-1] + 900], 2, 1).astype(float)
sp = float(sys.argv[1]) if len(sys.argv) > 1 else 1.25
A, B = say("You're awake.", sp), say("You can't move.", sp * .98); GAP = float(sys.argv[2]) if len(sys.argv) > 2 else .12
v = np.concatenate([A, np.zeros(int(GAP * SR)), B])
v = Pedalboard([HighpassFilter(80), LowShelfFilter(160, 1.5), PeakFilter(3000, 2.5, 1.0), Compressor(-24, 4, 3, 60), Limiter(-4, 80)])(v.astype(np.float32)[None], SR)[0].astype(float)
v *= 10 ** ((-12.0 - pyln.Meter(SR).integrated_loudness(v)) / 20)
sf.write(H + '/../assets/voice/narration_v2.wav', v, SR, subtype='PCM_24'); print('A', len(A) / SR, 'B from', len(A) / SR + GAP, 'total', len(v) / SR)
e = np.sqrt(np.convolve(v ** 2, np.ones(960) / 960, 'same'))[::960]; print(''.join(' .:-=+*#%@'[int(min(9, q / e.max() * 10))] for q in e))
