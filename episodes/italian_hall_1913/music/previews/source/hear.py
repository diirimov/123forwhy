"""python3 hear.py DIR v1 [bus ...] : what a sound classifier (YAMNet, 521 classes) calls each finished bus of a draft written by render.py --tmp DIR. If the violins are not called violins, they are not good enough yet"""
import sys, warnings; warnings.filterwarnings("ignore")
import numpy as np
from hall_inst import *
import ears
D = sys.argv[1]
for x in [a for a in sys.argv[2:] if a in ("v1", "v2", "v3")]:
    Z = np.load(f"{D}/{x}.npz"); only = [a for a in sys.argv[2:] if a not in ("v1", "v2", "v3")]
    for k in Z:
        if not k.startswith("b_") or only and k[2:] not in only: continue
        y = Z[k].astype(float); y = y + .25 * hall(y, 1.1, .012, 5); y = resample_poly(y.mean(1), 1, 3); p = np.array([np.mean(y[i:i + 4000] ** 2) for i in range(0, len(y) - 4000, 4000)])
        if p.max() < 1e-9: continue
        y = (y / np.sqrt(np.mean(p[p > p.max() * .05])) * .1).astype(np.float32); ears.yam(y[:16000]); mo, names = ears._c["yam"]; F = np.array(mo(np.clip(y, -1, 1))[0]); e = np.array([np.mean(y[int(i * 7680): int(i * 7680) + 15360] ** 2) for i in range(len(F))]); F = F[e > e.max() * .05].mean(0); s = dict(zip(names, F)); print("%s %-8s" % (x, k[2:]), "  ".join("%s %.0f" % (n[:26], 100 * v) for n, v in sorted(s.items(), key=lambda q: -q[1]) if n not in ("Music", "Musical instrument"))[:170], flush=True)
