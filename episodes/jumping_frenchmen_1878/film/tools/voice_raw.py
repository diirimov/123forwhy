"""the opening line, Kokoro bm_george (the channel's narrator). python3 tools/voice_raw.py OUTDIR speed..."""
import sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro(os.path.expanduser("~/.cache/kokoro/kokoro-v1.0.onnx"), os.path.expanduser("~/.cache/kokoro/voices-v1.0.bin")); T = "In eighteen seventy-eight, some men couldn't resist sudden commands."
for sp in map(float, sys.argv[2:]):
    a, sr = K.create(T, voice="bm_george", speed=sp, lang="en-gb"); e = np.abs(a) > .012; i, j = np.argmax(e), len(a) - np.argmax(e[::-1]); a = a[max(i - 120, 0):j + 1200]; sf.write(f"{sys.argv[1]}/raw_{sp}.wav", a, sr); print(sp, sr, "%.3f s" % (len(a) / sr))
    r = np.array([np.sqrt(np.mean(a[k:k + 240] ** 2)) for k in range(0, len(a) - 240, 240)]); q = r < .02; s = None
    for k, b in enumerate(q):
        if b and s is None: s = k
        if not b and s is not None:
            if k - s >= 5: print("   pause %.2f-%.2f" % (s * .01, k * .01))
            s = None
