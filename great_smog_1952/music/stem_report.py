"""Per-stem loudness (pre-master) to judge balance: python3 stem_report.py <stems_dir>"""
import sys, os, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
meter = pyln.Meter(48000)
rows = []
tot = None
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.wav"))):
    x, sr = sf.read(f, always_2d=True)
    tot = x if tot is None else tot + x
    L = meter.integrated_loudness(x) if np.any(x) else -99
    fr, p = signal.welch(x.mean(1), sr, nperseg=8192)
    cen = np.sum(fr * p) / np.sum(p)
    rows.append((os.path.basename(f)[:-4], L, 20 * np.log10(np.max(np.abs(x)) + 1e-12), cen))
T = meter.integrated_loudness(tot)
for n, L, pk, c in sorted(rows, key=lambda r: -r[1]):
    print(f"{n:12s} {L - T:6.1f} LU rel   peak {pk:6.1f} dBFS   centroid {c:7.0f} Hz")
