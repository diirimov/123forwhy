"""python3 abl.py a [start]: what does the listener model think of the mix when one part is taken away (or 3 dB louder)? Positive = the mix gets better without it."""
import sys, os, glob, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
TMP = os.environ.get("BIRD_TMP", "/tmp/bird"); M = importlib.import_module("song_" + sys.argv[1]); st = float(sys.argv[2]) if len(sys.argv) > 2 else 720 / M.BPM
F = sorted(glob.glob(f"{TMP}/stems/{M.NAME}/*.wav")); X = {}
for f in F: y, sr = sf.read(f, start=int(st * 48000), frames=15 * 48000); X[os.path.basename(f)[:-4]] = resample_poly(y.mean(1), 1, 3).astype(np.float32)
T = ears.text(list(ears.TEXT.values())); K = list(ears.TEXT)
def score(y): y = np.tanh(y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .12 / .5) * .5; c = dict(zip(K, T @ ears.music(y.astype(np.float32)))); return 100 * (np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]])), 100 * c["midi"], 100 * c["game"]
full = sum(X.values()); s0, m0, g0 = score(full); print(sys.argv[1], "full %+.1f midi %.0f game %.0f" % (s0, m0, g0)); o = []
for b in X: a = score(full - X[b]); u = score(full + .41 * X[b]); o.append((a[0] - s0, u[0] - s0, a[1] - m0, b))
print("  without / +3 dB / midi:", "  ".join("%s %+.1f/%+.1f/%+.0f" % (b, a, u, m) for a, u, m, b in sorted(o, reverse=True)))
