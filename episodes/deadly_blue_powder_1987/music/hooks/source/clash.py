"""python3 clash.py : written notes of all tuned parts that sound together a semitone (or minor ninth / major seventh against the bass) apart for longer than one 16th"""
import importlib
from rig import *
for v in ("v1", "v2", "v3"):
    M = importlib.import_module("powder_" + v); D = M.song(); L = [(k, q["t"], q["t"] + q["dur"], q["midi"], q["bar"], q["step"]) for k in ("lead", "voice", "bass") for q in D.log.get(k, []) if q["midi"]]; six = D.beat / 4; ch = getattr(M, "CHORD", None)
    if v == "v2": L += [("pad", D.t(b), D.t(b, 12), nn(c), b + 1, 0) for b in range(8) for c in M.PAD[b]] + [("cav", D.t(b, 2), D.t(b, 4), nn(c), b + 1, 2) for b in range(8) for c in M.CAV[b]] + [("halo", D.t(b, 7), D.t(b, 15), M.HALO[b], b + 1, 7) for b in range(8)]
    if v == "v1": L += [("stab", D.t(b, st), D.t(b, st + 1.5), nn(c), b + 1, st) for b in range(4, 8) for st in (3, 6, 12, 15) for c in ch[M.ROOT[b]]]
    out = []
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            o = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3])
            if o > six * 1.15 and (iv == 1 or (iv % 12 in (1, 11) and "bass" in (a[0], b[0])) or iv == 13): out.append("bar %d: %s %d (st %g) / %s %d (st %g) %.1f steps" % (max(a[4], b[4]), a[0], a[3], a[5], b[0], b[3], b[5], o / six))
    print(v, len(out)); [print("   ", z) for z in out[:14]]
