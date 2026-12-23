"""python3 ablate.py a : tries balances on the rendered stems and asks the listener (ears.py). A compass, not a judge."""
import sys, os, importlib, numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
TMP = os.environ.get("WMD_TMP", "/tmp/wmd"); D = ("kick", "snare", "clap", "snap", "hat", "ohat", "tamb", "egg", "maraca", "conga", "cow", "timb", "guiro", "ghosts", "tom")
def go(x):
    m = importlib.import_module(f"song_{x}"); S = {f[:-4]: sf.read(f"{TMP}/stems/{m.NAME}/{f}")[0] for f in os.listdir(f"{TMP}/stems/{m.NAME}")}; L = set(m.LEADS); db = lambda v: 10 ** (v / 20); V = {"as is": {}}
    dr = lambda g: {k: g for k in S if k in D}; ot = lambda g: {k: g for k in S if k not in D and k != "bass" and k not in L}
    V.update({"drums +3": dr(3), "drums +5": dr(5), "bass +2": {"bass": 2}, "drums +3 bass +2": {**dr(3), "bass": 2}, "others -4": ot(-4), "drums +3 bass +2 others -3": {**dr(3), "bass": 2, **ot(-3)}, "lead -2": {k: -2 for k in L}, "lead +2": {k: 2 for k in L}, "hats +5": {k: 5 for k in S if k in ("hat", "ohat", "tamb", "egg", "maraca", "cow")}, "dry": {"space": -8}, "no strings": {k: -60 for k in S if k in ("high", "run", "vln8", "vhook", "gallop", "whole", "flute")}})
    T = ears.text(list(ears.TEXT.values())); K = list(ears.TEXT)
    for n, g in V.items():
        y = sum(v * db(g.get(k, 0)) for k, v in S.items()).mean(1); y = np.tanh(y / np.sqrt(np.mean(y ** 2)) * .22 * 1.2); y = resample_poly(y, 1, 3); y = (y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32); c = dict(zip(K, 100 * T @ ears.music(y))); print("%s %-28s dance %.0f club %.0f viral %.0f | bg %.0f game %.0f cine %.0f midi %.0f | %+.1f" % (x, n, *(c[k] for k in K), np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]])), flush=True)
for x in sys.argv[1:]: go(x)
