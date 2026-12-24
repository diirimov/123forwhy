"""python3 voicetest.py v1 v2 v3: does the opening leave room for the future narrator? The channel's narrator (Kokoro bm_george) says the approved hook over the first bars; prints how long the
line takes, when it ends against the drop, and how far the voice stands above the music in 300 Hz - 4 kHz with no ducking and with 4 dB. TEST ONLY: no delivered file contains a voice."""
import os, sys, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfiltfilt
import pyloudnorm as pyln
K = os.path.expanduser("~/.cache/kokoro"); TMP = os.environ.get("LEP_TMP", "/tmp/leprosy"); T = "In medieval Europe, one disease could cost you your face, your family, and your home."; B = lambda x: sosfiltfilt(butter(4, [300, 4000], "band", fs=48000, output="sos"), x, axis=0); e = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
def line(sp):
    f = f"{TMP}/line_{sp}.wav"
    if not os.path.exists(f):
        from kokoro_onnx import Kokoro
        y, sr = Kokoro(f"{K}/kokoro-v1.0.onnx", f"{K}/voices-v1.0.bin").create(T, voice="bm_george", speed=sp, lang="en-gb"); y = resample_poly(y, 2, 1); a = np.flatnonzero(np.abs(y) > .02 * np.abs(y).max()); sf.write(f, y[a[0]:a[-1] + 1], 48000)
    v, _ = sf.read(f); return v * 10 ** ((-14.5 - pyln.Meter(48000).integrated_loudness(v)) / 20)
for x in sys.argv[1:]:
    M = importlib.import_module("song_" + x); drop = 3 * 240 / M.BPM; sp = {134: 1.1, 138: 1.15, 132: 1.05}[M.BPM]; v = line(sp); m, _ = sf.read(f"{TMP}/{M.NAME}.wav"); o = int(.12 * 48000); s = m[o:o + len(v)].mean(1); w = 4800; act = [i for i in range(0, len(v) - w, w) if e(v[i:i + w]) > e(v) - 12]; d = [e(B(v)[i:i + w]) - e(B(s)[i:i + w]) for i in act]
    print("%-34s narrator speed %.2f: 0.12 - %.2f s, drop at %.2f s | voice over music, no duck: median %+.1f dB, weakest tenth %+.1f | with a 4 dB duck %+.1f / %+.1f" % (M.NAME, sp, .12 + len(v) / 48000, drop, np.median(d), np.percentile(d, 10), np.median(d) + 4, np.percentile(d, 10) + 4))
