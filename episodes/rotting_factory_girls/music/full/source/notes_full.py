"""python3 notes_full.py : ../NOTATION.txt (bars 9-34, 16th grid) and a list of tuned parts that rub for longer than a 16th"""
import song_full as F, json, os
from strike import *
H = os.path.dirname(os.path.abspath(__file__)); N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1); D = F.new(); six = D.beat / 4; o = [f"THE ROTTING FACTORY GIRLS, bars 9-34 (bars 0-8: ../demos_abc/NOTATION.txt). {F.BPM} BPM, {F.KEY}", ""]; lanes = [k for k in ("lead", "answer", "glow", "bass") if k in D.log]
for b in range(8, F.NB):
    o.append("bar %d  %.2f s  chords: %s   %s" % (b + 1, D.t(b), " ".join("%s@%g" % (c, s) for s, c in F.PLAN[b]), "; ".join(q["what"] for q in D.marks if q["bar"] == b + 1)))
    for k in lanes:
        z = [q for q in D.log[k] if q["bar"] == b + 1]
        if not z: continue
        g = ["."] * 16
        for q in z: a = int(q["step"]); g[a] = nm(q["midi"]); [g.__setitem__(i, "-") for i in range(a + 1, min(a + max(int(round(q["dur"] / six)), 1), 16)) if g[i] == "."]
        o.append("   %-7s" % k + " | ".join(" ".join("%-3s" % x for x in g[i:i + 4]) for i in (0, 4, 8, 12)))
open(H + "/../NOTATION.txt", "w").write("\n".join(o) + "\n")
L = [(k, q["t"], q["t"] + q["dur"], q["midi"], q["bar"], q["step"]) for k in lanes for q in D.log[k]]
for b in range(8, F.NB):                                                      # the chords as they really sound: short, on the offbeats
    for st in (2, 6, 10, 14):
        if b in (16, 17) or b >= 32: continue
        L += [("stab", D.t(b, st), D.t(b, st) + .13, m, b + 1, st) for m in F.low(b, st)]
R = {}
for i, a in enumerate(L):
    for c in L[i + 1:]:
        if a[0] == c[0]: continue
        w = min(a[2], c[2]) - max(a[1], c[1]); iv = abs(a[3] - c[3])
        if w > six * .9 and (iv in (1, 13) or ("bass" in (a[0], c[0]) and iv % 12 in (1, 11) and iv < 30)): t = max(a[1], c[1]); R.setdefault((a[4] if a[1] == t else c[4], a[5] if a[1] == t else c[5]), set()).add("%s %s x %s %s (%.1f)" % (a[0], nm(a[3]), c[0], nm(c[3]), w / six))
[print("bar %d step %g: %s" % (k[0], k[1], "; ".join(sorted(v)))) for k, v in sorted(R.items())]
