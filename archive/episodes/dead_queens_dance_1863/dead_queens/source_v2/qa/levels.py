"""QA: post-fader level of every channel per section (dB RMS over active 50 ms windows) + master per-bar LUFS-S."""
import os, sys, pickle
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import numpy as np, soundfile as sf, pyloudnorm as pyln
import common as C, dsp as D, render as R
from dsp import SR
T, sections, events, kicks, hooks, snares = pickle.load(open(os.path.join(C.CACHE, "dq_tracks.pkl"), "rb"))
n = len(next(iter(T.values())))
secs = [(b, nm) for b, nm, _ in sections] + [(C.NBARS, "end")]
want = sys.argv[1].split(",") if len(sys.argv) > 1 else list(T)
print(f"{'track':10s} " + " ".join(f"{nm[:8]:>8s}" for _, nm in secs[:-1]))
for name in want:
    if name not in T or not np.any(T[name]): continue
    y = R.channel(name, T[name], kicks, n).mean(1)
    row = []
    for (b0, _), (b1, _) in zip(secs, secs[1:]):
        seg = y[int(C.bt(b0) * SR):int(C.bt(b1) * SR)]
        w = int(0.05 * SR); r = np.sqrt(np.mean(seg[:len(seg) // w * w].reshape(-1, w) ** 2, 1))
        act = r[r > 10 ** (-60 / 20)]
        row.append(20 * np.log10(np.sqrt(np.mean(act ** 2))) if len(act) > 2 else -99)
    print(f"{name:10s} " + " ".join(f"{v:8.1f}" for v in row))
