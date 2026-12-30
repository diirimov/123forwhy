"""python3 clicks.py FILE_OR_DIR ... : isolated spikes above 6 kHz (a sample that jumps out of its surroundings),
listed by file and time. Drum transients can show up; a lone spike between the beats is a click to fix."""
import sys, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

sos = butter(4, 6000, btype="high", fs=48000, output="sos")
paths = []
for a in sys.argv[1:]:
    paths += [os.path.join(a, f) for f in sorted(os.listdir(a))] if os.path.isdir(a) else [a]
for p in paths:
    x = sf.read(p)[0].mean(1)
    h = sosfilt(sos, x)
    spk = np.abs(np.diff(h, 2))
    loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
    ts = np.unique((np.where(spk > 25 * (loc + 1e-5))[0] / 48000).round(2))
    print(os.path.basename(p), len(ts), ts[:20].tolist())
