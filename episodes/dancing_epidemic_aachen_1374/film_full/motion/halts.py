"""python3 halts.py f.npz ... : does a hand, foot, hip or head stop in the middle of a way and start again? speed must rise once and fall once between two rests"""
import sys, numpy as np, view as V, dance as D
for p in sys.argv[1:]:
    o = V.load(p); out = []
    for k in ("fA", "fB", "WA", "WB", "HC", "pel"):
        q = np.array(o[k]); v = np.linalg.norm(np.roll(q, -1, 0) - np.roll(q, 1, 0), axis=1) / (2 * D.dt) / 60      # cm a picture
        n = D.N; mx = [i for i in range(n) if v[i] > v[i - 1] and v[i] >= v[(i + 1) % n] and v[i] > 1.2]
        for a, b in zip(mx, mx[1:] + [mx[0] + n] if mx else []):
            m = np.arange(a, b + 1) % n; j = m[v[m].argmin()]; u = (np.roll(q, -4, 0)[j] - q[j]); w = (q[j] - np.roll(q, 4, 0)[j]); same = (u * w).sum() / (np.linalg.norm(u) * np.linalg.norm(w) + 1e-9)
            if v[j] < .55 * min(v[a % n], v[b % n]) and same > .5 and b - a < 34: out.append("%s at %.2f: %.1f>%.1f>%.1f" % (k, D.f[j], v[a % n], v[j], v[b % n]))
        out.append("%s max %.1f" % (k, v.max())) if k[0] == "f" else 0
    print(p.split("/")[-1], " | ".join(out))
