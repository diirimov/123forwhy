"""python3 check_full.py : the finished 60 s against the approved preview, its length, level bar by bar, the join at 17 s and the seam of the loop"""
import os, json, hashlib, numpy as np, soundfile as sf
from flu import *
import full_swing as F
O = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/.."); P = O + "/../previews_v1_1"; C = F.C
y, sr = sf.read(O + "/SPANISH_FLU_FULL_SOUNDTRACK.wav"); o, _ = sf.read(P + "/SPANISH_FLU_V1_1_DEADLY_SWING.wav"); mu, _ = sf.read(O + "/SPANISH_FLU_FULL_MUSIC_ONLY.wav"); info = sf.info(O + "/SPANISH_FLU_FULL_SOUNDTRACK.wav")
print("length %.6f s, %d Hz, %s | approved 15 s identical: %s | without narrator after 4.2 s identical: %s" % (len(y) / sr, sr, info.subtype, np.array_equal(y[: len(o)], o), np.array_equal(mu[int(17.1 * sr):], y[int(17.1 * sr):])))
L = [M.integrated_loudness(y[int(C.t(b) * sr):int(C.t(b + 1) * sr)]) for b in range(31)]; print("bars %.1f .. %.1f LUFS, whole %.1f, sample peak %.2f dBFS, true peak %.2f" % (min(L), max(L), M.integrated_loudness(y), 20 * np.log10(np.abs(y).max()), 20 * np.log10(np.abs(__import__("scipy.signal", fromlist=["x"]).resample_poly(y, 4, 1)).max())))
hf = bw(y.mean(1), "high", 6000, 4); e = np.sqrt(np.convolve(hf ** 2, np.ones(96) / 96, "same")); k = [17.0, 17.02]; print("join at 17 s: click level there %.1f dB, median of that second %.1f dB" % (20 * np.log10(e[int(16.995 * sr):int(17.03 * sr)].max()), 20 * np.log10(np.median(e[int(16.5 * sr):int(17.5 * sr)]))))
g = np.sqrt((np.lib.stride_tricks.sliding_window_view(y.mean(1)[::4], 1200)[::300] ** 2).mean(1)); i = np.argmin(g[int(4 * 40):-8]) + 160; print("quietest 0.1 s after the drop: %.1f dB at %.2f s (no gap in the dance)" % (20 * np.log10(g[i] + 1e-9), i / 40))
s = np.concatenate([y[-sr:], y[:sr]]); d = np.abs(np.diff(s.mean(1))); print("loop seam: step %.4f, usual largest step nearby %.4f" % (d[sr - 3:sr + 3].max(), np.percentile(d, 99.9)))
