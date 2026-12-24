"""python3 ablate.py 1 : moves every layer of the rendered stems up, down and out, and asks the listener model (ears.py). A compass, not a judge."""
import sys, os, importlib, numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
from render import MOD, TMP
m = importlib.import_module(MOD[sys.argv[1]]); d = f"{TMP}/stems/{m.NAME}"; S = {f[:-4]: resample_poly(sf.read(f"{d}/{f}")[0].mean(1), 1, 3) for f in os.listdir(d)}; dr = {"kick", "snare", "clap", "hat", "ohat", "tamb", "ghosts", "clock", "whip", "crash", "shk", "hoof", "conga", "bongo", "march", "timp"}; db = lambda v: 10 ** (v / 20)
V = {"as is": {}, "drums +3": {k: 3 for k in dr}, "low +2": {"bass": 2, "sub": 2}, "lead +3": {k: 3 for k in m.LEADS}, "lead -3": {k: -3 for k in m.LEADS}, "hats +5": {k: 5 for k in ("hat", "ohat", "tamb", "shk")}}
V.update({f"{k} {g:+d}": {k: g} for k in sorted(S) if k not in ("kick", "sub", "crash", "rise", "rev") for g in (4, -60)}); T = ears.text(list(ears.TEXT.values())); K = list(ears.TEXT); base = None
for n, g in V.items():
    y = sum(v * db(g.get(k, 0)) for k, v in S.items()); y = np.tanh(y / np.sqrt(np.mean(y ** 2)) * .26); c = dict(zip(K, 100 * T @ ears.music((y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32)))); s = np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]); base = s if base is None else base
    print("%s %-14s %+.1f (%+.1f)  dance %.0f club %.0f viral %.0f | bg %.0f game %.0f cine %.0f midi %.0f" % (sys.argv[1], n, s, s - base, *(c[k] for k in K)), flush=True)
