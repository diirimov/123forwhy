"""Spectrogram + loudness lanes of a rendered hook (for visual review): python3 spectro.py WAV OUT.png"""
import sys
import numpy as np
import soundfile as sf
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import signal

x, sr = sf.read(sys.argv[1], always_2d=True)
m = x.mean(axis=1)
f, t, S = signal.spectrogram(m, sr, nperseg=4096, noverlap=4096 - 512)
fig, ax = plt.subplots(2, 1, figsize=(16, 9), gridspec_kw=dict(height_ratios=[3, 1]))
ax[0].pcolormesh(t, f, 10 * np.log10(S + 1e-12), shading="auto", vmin=-110, vmax=-30, cmap="magma")
ax[0].set_yscale("symlog", linthresh=200)
ax[0].set_ylim(30, 16000)
ax[0].set_ylabel("Hz")
for lo, hi, c in ((30, 120, "r"), (120, 500, "y"), (500, 2000, "g"), (2000, 6000, "c"), (6000, 16000, "m")):
    sos = signal.butter(4, [lo, hi], "band", fs=sr, output="sos")
    y = signal.sosfilt(sos, m)
    e = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same"))[::240]
    ax[1].plot(np.arange(len(e)) * 240 / sr, 20 * np.log10(e + 1e-9), c, lw=0.6, label=f"{lo}-{hi}")
ax[1].set_ylim(-70, -5)
ax[1].legend(loc="lower right", fontsize=7)
ax[1].set_xlim(0, len(m) / sr)
plt.tight_layout()
plt.savefig(sys.argv[2], dpi=70)
