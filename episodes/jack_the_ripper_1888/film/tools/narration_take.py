"""python3 tools/narration_take.py KOKORO_DIR : the one spoken line, Kokoro bm_george (the channel's narrator), one take -> audio/narration_raw_24k.wav; prints candidates"""
import sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)) + "/../audio/"; k = Kokoro(D + "/kokoro-v1.0.onnx", D + "/voices-v1.0.bin"); want = float(sys.argv[2]) if len(sys.argv) > 2 else None
for s in ([want] if want else (1.15, 1.2, 1.25, 1.3, 1.35)):
    a, sr = k.create("In eighteen eighty-eight, a mysterious killer terrorized the streets of London.", voice="bm_george", speed=s, lang="en-gb"); nz = np.where(np.abs(a) > .01)[0]; a = a[max(0, nz[0] - 120):nz[-1] + 1200]; w = int(.03 * sr); e = np.array([np.sqrt(np.mean(a[i:i + w] ** 2)) for i in range(0, len(a) - w, w)]); print(s, round(len(a) / sr, 3), "".join("#" if x > .25 * e.max() else "+" if x > .06 * e.max() else "." for x in e))
    if want: sf.write(H + "narration_raw_24k.wav", a, sr)
