"""QA: post-fader active RMS (dB) of every track per section (uses the cached composed tracks)."""
import os, sys, pickle
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import numpy as np
import render as R, score as S
from engine import SR
T, secs, *_ = pickle.load(open("/tmp/dq_cache/dq2_tracks.pkl", "rb"))
sc = R.sidechain(T)
bounds = [(b, nm) for b, nm, _ in secs] + [(S.NBARS, "end")]
print(f"{'track':10s}" + "".join(f"{nm[:7]:>8s}" for _, nm in bounds[:-1]))
for k, tr in T.items():
    if not np.any(tr.buf): continue
    y = R.channel(k, tr, sc).mean(1)
    row = []
    for (b0, _), (b1, _) in zip(bounds, bounds[1:]):
        seg = y[int(S.tt(b0) * SR):int(S.tt(b1) * SR)]
        w = int(0.05 * SR); r = np.sqrt(np.mean(seg[:len(seg) // w * w].reshape(-1, w) ** 2, 1))
        a = r[r > 1e-3]
        row.append(20 * np.log10(np.sqrt(np.mean(a ** 2))) if len(a) > 2 else -99)
    print(f"{k:10s}" + "".join(f"{v:8.1f}" for v in row))
