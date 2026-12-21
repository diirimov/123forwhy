"""Per-bar chroma of a master (100 Hz - 2.5 kHz) to verify harmony matches the intended chords."""
import sys, numpy as np, soundfile as sf
from scipy import signal
NAMES = "C C# D D# E F F# G G# A A# B".split()
path, bpm = sys.argv[1], float(sys.argv[2])
chords = sys.argv[3].split(",")
x, sr = sf.read(path); x = x.mean(1)
f, t, Z = signal.stft(x, sr, nperseg=8192, noverlap=8192 - 1024)
P = np.abs(Z) ** 2
sel = (f > 100) & (f < 2500)
pc = np.round(12 * np.log2(f[sel] / 440.0) + 9).astype(int) % 12
bar = 240 / bpm
for b, ch in enumerate(chords):
    cols = (t >= b * bar) & (t < (b + 1) * bar)
    e = P[sel][:, cols].sum(axis=1)
    chroma = np.array([e[pc == k].sum() for k in range(12)])
    chroma /= chroma.max()
    top = np.argsort(chroma)[::-1][:5]
    print(f"bar {b+1} {ch:6s} ", "  ".join(f"{NAMES[k]}:{chroma[k]:.2f}" for k in top))
