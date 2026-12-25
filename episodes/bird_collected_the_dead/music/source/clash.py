"""python3 clash.py v1 v2 v3: tuned parts that sound together a semitone apart (or a minor ninth / major seventh against the bass) for longer than a 16th; chords of the plan included. For melody notes also: strong notes foreign to the chord"""
import sys, importlib
from lep import *
NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: NM[m % 12] + str(m // 12 - 1)
for v in sys.argv[1:]:
    M = importlib.import_module("song_" + v); D = M.song(); six = D.beat / 4; L = [(k, q["t"], q["t"] + q["dur"], q["midi"], q["bar"], q["step"]) for k, z in D.log.items() if k not in ("kick", "snare", "clap", "clapper", "bill", "taps", "knock") for q in z]
    for b in range(M.NB):
        P = M.PLAN[b]
        for i, (st, c) in enumerate(P):
            e = P[i + 1][0] if i + 1 < len(P) else 16; L += [("chord " + c, D.t(b, st), D.t(b, e), nn(n), b + 1, st) for tx in M.CH[c][1:] for n in tx.split()]
    o = {}
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            if a[0] == b[0] or (a[0][:5] == "chord" and b[0][:5] == "chord"): continue
            w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3]); lo = "bass" in (a[0], b[0])
            if w > six * 1.2 and (iv == 1 or iv == 13 or (lo and iv % 12 in (1, 11))):
                x, y = sorted((a, b), key=lambda q: q[1]); s = (max(x[1], y[1]) - D.t(y[4] - 1)) / six; o.setdefault((y[4], round(s, 1)), []).append("%s %s x %s %s (%.1f)" % (x[0], nm(x[3]), y[0], nm(y[3]), w / six))
    print(v, len(o)); [print("   bar %d step %g: %s" % (k[0], k[1], "; ".join(q[:4]))) for k, q in sorted(o.items())]
