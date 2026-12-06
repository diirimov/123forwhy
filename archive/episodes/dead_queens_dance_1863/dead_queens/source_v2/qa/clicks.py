"""QA: look for clicks / discontinuities: samples where the 2nd difference of a stem jumps far above its local level."""
import sys, glob, os, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000
for p in sorted(glob.glob(sys.argv[1] + "/stems/*.wav")) + sys.argv[2:]:
    x, _ = sf.read(p); m = x.mean(1)
    d2 = np.abs(np.diff(m, 2))
    loc = uniform_filter1d(d2, 480) + 1e-6
    r = d2 / loc
    idx = np.flatnonzero((r > 40) & (d2 > 0.02))
    # cluster
    ev = []
    for i in idx:
        if not ev or i - ev[-1] > 2400: ev.append(i)
    print(f"{os.path.basename(p):32s} suspicious: {len(ev):3d}  " + " ".join(f"{i/SR:.2f}" for i in ev[:12]))
