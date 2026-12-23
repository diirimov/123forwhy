"""python3 taste.py v1 : what each part does to the impression. Every bus is mixed alone once; then the listener model (ears.py) hears the whole
with that bus 4 dB up, 4 dB down and muted. A direction finder for the faders, not a judge."""
import sys, importlib, numpy as np
from scipy.signal import resample_poly
from rig import *
import ears
m = sys.argv[1]; M = importlib.import_module("powder_" + m); D = M.song(); kw = getattr(M, "DESK", {}); B = {}
for b, c in M.CH.items():
    if b in D.bus: B[b] = resample_poly(filt(finish(D, {b: {k: v for k, v in c.items() if k != "duck"}}, drumglue=0, **kw)[:D.N], "highshelf", 1800, .7, 2.).mean(1), 1, 3)
T = ears.text(list(ears.TEXT.values()) + ["expensive polished modern club production", "brazilian dance music"]); K = list(ears.TEXT) + ["exp", "br"]


def score(g):
    y = sum(B[b] * db(g.get(b, 0)) for b in B if g.get(b, 0) > -90); y = np.tanh(y / np.abs(y).max() * 1.6); y = (y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32); c = dict(zip(K, 100 * (T @ ears.music(y)))); return np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]), c


s0, c0 = score({}); print(m, "base %+.1f" % s0, " ".join("%s %.0f" % q for q in c0.items()))
for b in B: print("  %-7s up %+.1f  down %+.1f  out %+.1f" % (b, score({b: 4})[0] - s0, score({b: -4})[0] - s0, score({b: -99})[0] - s0))
