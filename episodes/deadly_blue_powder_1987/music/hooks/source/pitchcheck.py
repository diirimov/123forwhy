"""python3 pitchcheck.py v1 v2 v3 : the pitch every tuned part really sounds at, against the written note (cents), measured in the middle of each note"""
import sys, importlib, numpy as np
from rig import *
LINES = {"v1": [("reed", "lead", 0), ("rub", "bass", 12), ("sub", "bass", 0)], "v2": [("warm", "lead", 0), ("glass", "lead", 0), ("roll", "bass", 0), ("sub", "bass", 0)], "v3": [("lead", "lead", -12), ("ela", "bass", 0), ("sub", "bass", 0)]}


def f0(x, m):
    n = len(x); w = x * np.hanning(n); X = np.abs(np.fft.rfft(w, 1 << 17)); fr = SR / (1 << 17); c = np.arange(m - 2.5, m + 2.5, .02); f = hz(c); s = sum(np.interp(f * h, np.arange(len(X)) * fr, X) / h ** .7 for h in range(1, 6)); return c[int(np.argmax(s))]


for v in sys.argv[1:]:
    M = importlib.import_module("powder_" + v); D = M.song()
    for bus, lane, tr in LINES[v]:
        x = D.bus[bus].mean(1); e = []; bad = []
        for q in D.log[lane]:
            m = q["midi"] + tr; a = int((q["t"] + max(.045, q["dur"] * .35)) * SR); b = int((q["t"] + q["dur"] * .85) * SR); b = max(b, a + int(.05 * SR))
            if q["t"] > 14.9: continue
            c = 100 * (f0(x[a:b], m) - m); e.append(c)
            if abs(c) > 45: bad.append((q["bar"], q["step"], q["midi"], round(c)))
        print(v, bus, "notes %d median %+.0f cents, spread %.0f" % (len(e), np.median(e), np.percentile(np.abs(np.array(e) - np.median(e)), 90)), "off:", bad[:12])
