"""python3 vowel_check.py [folder of another version's source]: every part of the choir alone, note by note: is the vowel open from the first moment to the last? (vowel.margin, a frame every 20 ms, from 40 ms after the attack to 40 ms before the end)"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); OLD = sys.argv[1] if len(sys.argv) > 1 else None; sys.path.insert(0, OLD or HERE); sys.path.append(HERE)
import numpy as np, warnings; warnings.filterwarnings("ignore")
import choir_b as C, song_v1 as V, samp
from scrof2 import Court, line
from choirlib import sing_part
from vowel import margin
SR = 48000; allm = []
for p in "SATB":
    k = dict(C.MIX[p]); k.pop("g"); q = k.pop("p"); B = getattr(C, p + "_"); D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP); samp.reset(); sing_part(D, "x", p, B, 1., q, **k); x = D.bus["x"].mean(1); o = []; e0 = []
    for b in B:
        for st, l, m, _, _ in line(B[b]):
            t = D.t(b, st); d = D.d(b, st, l); a = margin(x[int((t + .02) * SR): int((t + d - .02) * SR)], p, m); a = a[1:-1] if len(a) > 3 else a; o.append((a.min(), (a < 0).mean(), b + 1, st, m, t)); allm += list(a); e0 += list(a[:4] < 0)
    n = np.concatenate([[z[1]] for z in o]); print("%s: closed frames %.0f %% (first 0.1 s of the notes %.0f %%); most closed notes: %s" % (p, 100 * n.mean(), 100 * np.mean(e0), ", ".join("%.2f s bar %d step %g midi %d (%.0f %%)" % (z[5], z[2], z[3], z[4], 100 * z[1]) for z in sorted(o, key=lambda z: -z[1])[:5] if z[1] > 0)))
print("all four parts: closed frames %.1f %%" % (100 * (np.array(allm) < 0).mean()))
