"""python3 balance.py : loudness of every instrument in every section, from the stems of the last mix (render_full.py mix --stems)"""
import os, numpy as np, pyloudnorm as pyln, warnings; warnings.filterwarnings("ignore")
import v1_full as F; from concurrent.futures import ThreadPoolExecutor
S = np.load(os.environ.get("TMPJ", "/tmp/jiao_full") + "/stems.npz"); M = pyln.Meter(48000); C = F.C; T = lambda b: int(C.t(b) * 48000)
SEC = (("A1", 0, 4), ("A2", 4, 8), ("field", 8, 12), ("swell", 12, 15), ("crawl", 15, 19), ("heart", 19, 23), ("lamp", 23, 26), ("all", 26, 31))
print("%-9s" % "", " ".join("%6s" % s[0] for s in SEC))
def row(k):
    x = S[k].astype(float); o = []
    for _, a, b in SEC: v = M.integrated_loudness(x[T(a):min(T(b), 60 * 48000)]); o.append("   .  " if not np.isfinite(v) or v < -60 else "%6.1f" % v)
    return "%-9s" % k + " " + " ".join(o)
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(row, [k for k in S.files if not k.startswith("i_")]): print(r)
