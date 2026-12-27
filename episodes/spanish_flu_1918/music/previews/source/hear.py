"""python3 hear.py DIR v1 v2 v3 : what a sound classifier (YAMNet, 521 classes) calls each finished bus of a draft (render.py --tmp DIR). If the trumpet is not called a trumpet, it is not good enough yet."""
import sys, os, warnings; warnings.filterwarnings("ignore"); os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np, ears
from flu import hall, SR
from scipy.signal import resample_poly
D = sys.argv[1]; ears.yam(np.zeros(16000, np.float32)); mo, names = ears._c["yam"]
for v in sys.argv[2:]:
    Z = np.load(f"{D}/{v}.npz")
    for k in Z:
        if not k.startswith("b_") or k[2:] in ("hall", "room", "echo", "impact"): continue
        y = Z[k].astype(float); y = resample_poly((y + .3 * hall(y, 1.1, .012, 1)).mean(1), 1, 3); p = np.array([np.mean(y[i:i + 4000] ** 2) for i in range(0, len(y) - 4000, 4000)])
        if p.max() < 1e-12: continue
        y = (y / np.sqrt(np.mean(p[p > p.max() * .05])) * .1).astype(np.float32); F = np.array(mo(np.clip(y, -1, 1))[0]); e = np.array([np.mean(y[int(i * 7680): int(i * 7680) + 15360] ** 2) for i in range(len(F))]); F = F[e > e.max() * .05].mean(0)
        print("%s %-10s" % (v, k[2:]), "  ".join("%s %.0f" % (n[:24], 100 * s) for n, s in sorted(zip(names, F), key=lambda q: -q[1]) if n not in ("Music", "Musical instrument"))[:150])
