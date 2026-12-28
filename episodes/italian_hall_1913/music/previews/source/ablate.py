"""python3 ablate.py v1 DIR : changes one fader at a time (dB) in the finished buses of a draft and asks the music listener (MusicCoCa) what makes the piece more of a dance track. Average of two windows"""
import sys, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np
from hall_inst import *
import ears
X, D = sys.argv[1:3]; m = importlib.import_module({"v1": "v1_cursed", "v2": "v2_lastdance", "v3": "v3_musicbox"}[X]); C = m.C; Z = np.load(f"{D}/{X}.npz"); O = {k[2:]: Z[k].astype(float) for k in Z if k.startswith("b_")}; O = {k: v for k, v in O.items() if not k.startswith("i_")}
i0 = int(C.drop * SR); T = ears.text(list(ears.TEXT.values())); keys = list(ears.TEXT)
def mix(g):
    x = sum(v * db(g.get(k, 0.)) for k, v in O.items())[i0:]; x = hp(x, 26); x = x * db(-11 - M.integrated_loudness(x)); c = db(-2.4); return over(x, lambda u: np.sign(u) * np.where(np.abs(u) <= .74 * c, np.abs(u), .74 * c + .245 * c * np.tanh((np.abs(u) - .74 * c) / (.245 * c))))
def score(x):
    y = x.mean(1); o = []
    for a, b in ((0, 8), (2.7, 10.9)): z = resample_poly(y[int(a * SR):int(b * SR)], 1, 3); z = (z / np.sqrt(np.mean(z ** 2)) * .12).astype(np.float32); z = np.tile(z, 3)[:240000]; o.append(T @ ears.music(z))
    s = dict(zip(keys, 100 * np.mean(o, 0))); return np.mean([s["dance!"], s["club"], s["viral"]]) - np.mean([s["bg"], s["game"], s["cine"], s["midi"]]), s
V = {"as is": {}}
for k in sorted(O, key=lambda k: -np.mean(O[k][i0:] ** 2))[:16]:
    if k not in ("hall", "room", "echo", "impact"): V[f"{k} +3"] = {k: 3}; V[f"{k} -5"] = {k: -5}
R = [(n, *score(mix(g))) for n, g in V.items()]; base = R[0][1]
for n, s, d in sorted(R, key=lambda r: -r[1]): print("%s %-12s %+.1f (%+.1f)  dance %.0f club %.0f viral %.0f | bg %.0f game %.0f cine %.0f midi %.0f" % (X, n, s, s - base, *(d[k] for k in keys)))
