"""python3 voicetest.py WAV DROP ...: does the opening leave room for the future narrator? The channel's narrator (Kokoro bm_george) says the locked line; prints when it ends, against the drop, and how far
the voice stands above the music in 300 Hz - 4 kHz with no ducking. TEST ONLY: no demo contains a voice."""
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfiltfilt
K = os.path.expanduser("~/.cache/hms/kokoro"); T = "Before GTA Vice City, Miami had the Cocaine Cowboys."; SP = 1.1; f = f"{K}/line_{SP}.wav"
B = lambda x: sosfiltfilt(butter(4, [300, 4000], "band", fs=48000, output="sos"), x, axis=0); e = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
if not os.path.exists(f):
    from kokoro_onnx import Kokoro
    y, sr = Kokoro(f"{K}/kokoro-v1.0.onnx", f"{K}/voices-v1.0.bin").create(T, voice="bm_george", speed=SP, lang="en-gb"); y = resample_poly(y, 2, 1); a = np.flatnonzero(np.abs(y) > .02 * np.abs(y).max()); sf.write(f, y[a[0]:a[-1] + 1], 48000)
v, _ = sf.read(f); v = v * 10 ** ((-14.5 - pyln.Meter(48000).integrated_loudness(v)) / 20)
for p, dr in zip(sys.argv[1::2], sys.argv[2::2]):
    m, _ = sf.read(p); o = int(.12 * 48000); s = m[o:o + len(v)].mean(1); w = 4800; act = [i for i in range(0, len(v) - w, w) if e(v[i:i + w]) > e(v) - 12]; d = [e(B(v)[i:i + w]) - e(B(s)[i:i + w]) for i in act]
    print("%-28s voice over music: median %+.1f dB, weakest tenth %+.1f dB | voice 0.12-%.2f s, drop %s s" % (os.path.basename(p)[:-4], np.median(d), np.percentile(d, 10), .12 + len(v) / 48000, dr))
