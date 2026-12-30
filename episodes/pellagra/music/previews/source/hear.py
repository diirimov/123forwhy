"""python3 hear.py DIR v1 [stem ...]: what a sound classifier (YAMNet, 521 classes) calls every stem of a render, drop only. If the banjo is not called a banjo, it is not good enough yet"""
import sys, glob, os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import ears
D, v, only = sys.argv[1], sys.argv[2], sys.argv[3:]
d = sorted(glob.glob(f"{D}/stems/PELLAGRA_{v.upper()}*"))[0]
for p in sorted(glob.glob(d + "/*.flac")):
    k = os.path.basename(p)[:-5]
    if only and not any(o in k for o in only): continue
    y, sr = sf.read(p); y = y[int((0 if "narr" in k or "drone" in k else 3.6) * sr):].mean(1); y = resample_poly(y, 1, 3)
    if np.sqrt(np.mean(y ** 2)) < 1e-5: continue
    y = (y / np.sqrt(np.mean(y ** 2)) * .1).astype(np.float32); s = ears.yam(y); print("%s %-16s" % (v, k), "  ".join("%s %.0f" % (n[:24], 100 * q) for n, q in sorted(s.items(), key=lambda q: -q[1]) if n not in ("Music", "Musical instrument"))[:190], flush=True)
