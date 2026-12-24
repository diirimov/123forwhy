"""python3 clash_full.py: tuned parts of bars 9-34 that sound together a semitone apart (or a major seventh / minor ninth against the bass) for longer than one 16th, chords included"""
from syph import *
import song_full as M
D, _ = M.song(); six = D.beat / 4; L = [(k, q["t"], q["t"] + q["dur"], q["midi"], q["bar"], q["step"]) for k, z in D.log.items() if k not in ("kick", "snare", "glass") for q in z if q["midi"] and q["t"] > 14.5]
for b, P in M.PLAN.items():
    for i, (st, c) in enumerate(P):
        e = P[i + 1][0] if i + 1 < len(P) else 16; L += [("chord " + c, D.t(b, st), D.t(b, e), nn(n), b + 1, st) for n in " ".join(M.CH[c][1:]).split()]
o = {}
for i, a in enumerate(L):
    for b in L[i + 1:]:
        w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3]); lo = "bass" in a[0] or "bass" in b[0]
        if w > six * 1.15 and a[0] != b[0] and (iv in (1, 13) or (lo and iv % 12 in (1, 11))): x, y = sorted((a, b), key=lambda q: q[1]); o[(y[4], y[5], x[0], x[3] % 12, y[0], y[3] % 12)] = "bar %d st %-4g %-10s %-4s x %-10s %-4s %.1f steps" % (y[4], y[5], x[0], M.NM(x[3]), y[0], M.NM(y[3]), w / six)
print(len(o)); [print("  ", o[k]) for k in sorted(o, key=str)]
