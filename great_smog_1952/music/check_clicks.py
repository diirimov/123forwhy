"""Find clicks: sample-to-sample jumps far above the local high-frequency level."""
import sys, glob, os, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
for f in sorted(sum([glob.glob(p) for p in sys.argv[1:]], [])):
    x, sr = sf.read(f, always_2d=True)
    d = np.abs(np.diff(x, 2, axis=0)).max(axis=1)
    loc = uniform_filter1d(d, 2400) + 1e-6
    ratio = d / loc
    lvl = maximum_filter1d(np.abs(x).max(1), 480)[2:]
    bad = np.where((ratio > 40) & (d > 0.02) & (lvl > 0.01))[0]
    if len(bad):
        groups = np.split(bad, np.where(np.diff(bad) > 480)[0] + 1)
        print(f"{os.path.basename(os.path.dirname(f))}/{os.path.basename(f)}: {len(groups)} suspect clicks at",
              [round(g[0] / sr, 3) for g in groups[:8]])
print("click scan done")
