"""python3 voicetest.py: does the opening leave room for the future narrator? The channel's narrator (Kokoro bm_george) says the planned line over bars 1-2; prints how long the line
takes and how far the voice stands above the music in 300 Hz - 4 kHz while it speaks, with no ducking and with 3 dB. TEST ONLY: no preview contains a voice."""
import os, sys, glob, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfiltfilt
import pyloudnorm as pyln
K = os.path.expanduser("~/.cache/hms/kokoro"); V = f"{K}/line.wav"; T = "In the eighteen hundreds, syphilis was spreading across Europe."; B = lambda x: sosfiltfilt(butter(4, [300, 4000], "band", fs=48000, output="sos"), x, axis=0); e = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
for sp in (1.05, 1.15):
    f = V.replace(".wav", f"_{sp}.wav")
    if not os.path.exists(f):
        from kokoro_onnx import Kokoro
        y, sr = Kokoro(f"{K}/kokoro-v1.0.onnx", f"{K}/voices-v1.0.bin").create(T, voice="bm_george", speed=sp, lang="en-gb"); y = resample_poly(y, 2, 1); a = np.flatnonzero(np.abs(y) > .02 * np.abs(y).max()); sf.write(f, y[a[0]:a[-1] + 1], 48000)
    v, _ = sf.read(f); v = v * 10 ** ((-14.5 - pyln.Meter(48000).integrated_loudness(v)) / 20); print("speed %.2f: line lasts %.2f s" % (sp, len(v) / 48000))
    for p in sys.argv[1:]:
        m, _ = sf.read(p); o = int(.12 * 48000); s = m[o:o + len(v)].mean(1); w = 4800; act = [i for i in range(0, len(v) - w, w) if e(v[i:i + w]) > e(v) - 12]; d = [e(B(v)[i:i + w]) - e(B(s)[i:i + w]) for i in act]
        ov = o / 48000 + len(v) / 48000; print("   %-34s voice over music: median %+.1f dB, weakest tenth %+.1f dB | voice ends %.2f s" % (os.path.basename(p)[:-4], np.median(d), np.percentile(d, 10), ov))
