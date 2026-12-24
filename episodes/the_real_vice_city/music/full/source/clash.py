"""python3 clash.py v1 v2 v3: tuned parts that sound together a semitone apart (or a minor ninth / major seventh against the bass) for longer than one 16th, chords of the comping included"""
import sys, importlib
from vice import *
for v in sys.argv[1:]:
    M = importlib.import_module("song_" + v); D = M.song(); six = D.beat / 4; L = [(k, q["t"], q["t"] + q["dur"], q["midi"], q["bar"], q["step"]) for k, z in D.log.items() if k not in ("kick", "snare", "mercury", "glass") for q in z if q["midi"]]
    for b in range(len(M.BARS)):
        P = M.PLAN[b]
        for i, (st, c) in enumerate(P):
            tx = M.CH[c]; tx = " ".join(x for x in tx if isinstance(x, str)) if isinstance(tx, tuple) else tx; e = P[i + 1][0] if i + 1 < len(P) else M.BARS[b]
            L += [("chord " + c, D.t(b, st), D.t(b, e), nn(n), b + 1, st) for n in tx.split()]
    o = set()
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3]); low = "bass" in a[0] or "bass" in b[0]
            if w > six * 1.15 and (iv == 1 or iv == 13 or (low and iv % 12 in (1, 11))) and a[0] != b[0]: x, y = sorted((a, b), key=lambda q: q[1]); o.add("bar %d st %-5g %s %s  x  %s %s  (%.1f steps)" % (y[4], y[5], x[0], S.N_(x[3]) if hasattr(S, "N_") else x[3], y[0], y[3], w / six))
    print(v, len(o)); [print("   ", q) for q in sorted(o)]
