"""python3 hearsel.py song:bus,bus ...: YAMNet names only for the chosen parts (one model load)"""
import sys, os, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
TMP = os.environ.get("BIRD_TMP", "/tmp/bird")
for a in sys.argv[1:]:
    s, bs = a.split(":"); n = importlib.import_module("song_" + s).NAME
    for b in bs.split(","):
        y, sr = sf.read(f"{TMP}/stems/{n}/{b}.wav"); y = resample_poly(y.mean(1), 1, 3); p = np.array([np.mean(y[i:i + 4000] ** 2) for i in range(0, len(y) - 4000, 4000)]); y = (y / np.sqrt(np.mean(p[p > p.max() * .05])) * .1).astype(np.float32); ears.yam(y[:16000]); mo, names = ears._c["yam"]
        F = np.array(mo(np.clip(y, -1, 1))[0]); e = np.array([np.mean(y[int(i * 7680): int(i * 7680) + 15360] ** 2) for i in range(len(F))]); F = F[e > e.max() * .05].mean(0); print(s, "%-7s" % b, "  ".join("%s %.0f" % (k[:22], 100 * v) for k, v in sorted(zip(names, F), key=lambda q: -q[1])[:9] if k not in ("Music", "Musical instrument")))
