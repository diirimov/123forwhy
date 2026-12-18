"""QA picture: log-frequency spectrogram of the master with bar/beat grid + per-stem RMS lanes.

usage: python3 viz.py K STEMS_DIR OUT.png
"""
import sys
import glob
import os
import json
import numpy as np
import soundfile as sf
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import signal

k, sd, out = sys.argv[1], sys.argv[2], sys.argv[3]
HERE = os.path.dirname(os.path.abspath(__file__))
wav = sorted(glob.glob(os.path.join(HERE, "..", f"COVID19_HOOK_0{k}_*.wav")))[0]
meta = json.load(open(glob.glob(os.path.join(HERE, "..", "cues", f"COVID19_HOOK_0{k}_*_BEATS.json"))[0]))
y, sr = sf.read(wav)
m = y.mean(axis=1)
stems = sorted(glob.glob(os.path.join(sd, f"{k}_*.wav")))
stems = [s for s in stems if "premaster" not in s]
fig = plt.figure(figsize=(22, 6 + 0.35 * len(stems)))
gs = fig.add_gridspec(2, 1, height_ratios=[5, 0.35 * len(stems) + 0.5])
ax = fig.add_subplot(gs[0])
f, t, S = signal.spectrogram(m, sr, nperseg=4096, noverlap=4096 - 256)
S = 10 * np.log10(S + 1e-14)
ax.pcolormesh(t, f, S, vmin=S.max() - 85, vmax=S.max(), shading="auto", cmap="magma")
ax.set_yscale("log")
ax.set_ylim(30, 16000)
for b in meta["beats"]:
    ax.axvline(b["t"], color="w" if b["downbeat"] else "c", lw=0.8 if b["downbeat"] else 0.25, alpha=0.6)
ax.set_title(meta["file"] + f"  {meta['bpm']} BPM  {meta['key']}")
ax2 = fig.add_subplot(gs[1], sharex=ax)
hop = int(0.01 * sr)
for i, s in enumerate(stems):
    x, _ = sf.read(s)
    x = x.mean(axis=1) if x.ndim == 2 else x
    r = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12)
    rd = 20 * np.log10(r)
    rd = np.clip((rd + 60) / 60, 0, 1)
    tt = np.arange(len(rd)) * 0.01
    ax2.fill_between(tt, i, i + rd * 0.9, lw=0)
    ax2.text(0.02, i + 0.3, os.path.basename(s)[2:-4], fontsize=8)
for b in meta["beats"]:
    ax2.axvline(b["t"], color="k" if b["downbeat"] else "0.8", lw=0.6 if b["downbeat"] else 0.25)
ax2.set_ylim(0, len(stems))
ax2.set_xlim(0, 15)
plt.tight_layout()
plt.savefig(out, dpi=70)
