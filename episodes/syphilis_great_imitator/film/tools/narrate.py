"""python3 tools/narrate.py : the one spoken line, Kokoro bm_george en-gb, speed 1.05 -> audio/narration_raw_24k.wav, and where its syllables start"""
import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
C = os.path.expanduser("~/.cache/hms/kokoro/"); F = os.path.dirname(os.path.abspath(__file__)) + "/.."
k = Kokoro(C + "kokoro-v1.0.onnx", C + "voices-v1.0.bin"); y, sr = k.create("In the eighteen hundreds, syphilis was spreading across Europe.", voice="bm_george", speed=1.05, lang="en-gb")
e = np.abs(y); on = np.where(e > .012)[0]; y = y[max(0, on[0] - int(.012 * sr)):on[-1] + int(.10 * sr)]; y[-int(.06 * sr):] *= np.linspace(1, 0, int(.06 * sr)); sf.write(F + "/audio/narration_raw_24k.wav", y, sr, subtype="PCM_24")
h = int(.01 * sr); r = np.sqrt(np.convolve(y ** 2, np.ones(h * 2) / h / 2, "same"))[::h]; r /= r.max(); print(len(y) / sr, "s"); print(" ".join("%d" % min(9, v * 10) for v in r))
