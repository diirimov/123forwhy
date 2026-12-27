"""python3 ablate.py DIR v1 : takes every layer of a draft away in turn (and +4 dB) and asks the music/text model what that does to the verdict. A compass, not a judge: Kuru scores -7, Tetanus -9, the approved Jiao Qi +8."""
import sys, os; os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
import numpy as np, ears as E
from scipy.signal import resample_poly
D, x = sys.argv[1:3]; Z = np.load(f"{D}/{x}.npz"); B = {k[2:]: Z[k][int(3.7 * 48000):].astype(np.float64) for k in Z if k.startswith("b_") and not k.startswith("b_i_")}; g = float(Z["gain"]); T = E.text(list(E.TEXT.values()))
def score(w):
    y = sum(B[k] * w.get(k, 1.) for k in B) * g; y = np.tanh(y * 1.0).mean(1); y = resample_poly(y, 1, 3); y = (y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32); c = dict(zip(E.TEXT, T @ E.music(y))); return np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]), c
b, c = score({}); print(x, "as it is %+.1f" % (100 * b), {k: round(100 * float(v)) for k, v in c.items()})
R = [(k, 100 * (score({k: 0.})[0] - b), 100 * (score({k: 1.58})[0] - b)) for k in B if k not in ("impact", "night")]
for k, o, u in sorted(R, key=lambda r: -r[1]): print("   %-7s gone %+.1f   +4 dB %+.1f" % (k, o, u))
