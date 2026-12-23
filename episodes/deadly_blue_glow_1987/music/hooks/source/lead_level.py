"""python3 lead_level.py STEMS_DIR k ... : the tune against everything else, 0.5-5 kHz, bar by bar (dB), from the stems"""
import sys, glob, os, importlib, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
bp = lambda x: sosfilt(butter(4, [500, 5000], "band", fs=48000, output="sos"), x, axis=0); L = {"a": ("lead", "lead_st", "lead_rh", "lead_gt", "answer"), "b": ("piano", "piano2", "sax", "tick"), "c": ("tpt", "sax", "tbn", "lead_rh", "flute", "flute_v")}
for k in sys.argv[2:]:
    M = importlib.import_module("glow_" + k); S = {os.path.basename(f)[:-5]: bp(sf.read(f)[0]) for f in glob.glob(f"{sys.argv[1]}/{k}/*.flac")}; pre = S.pop("premaster"); l = sum(S[b] for b in L[k]); r = pre - l; n = int(240 / M.BPM * 48000); q = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
    print(k, "tune vs rest per bar", " ".join("%+.1f" % (q(l[b * n:(b + 1) * n]) - q(r[b * n:(b + 1) * n])) for b in range(8))); e = sorted(((q(x[2 * n:6 * n]) - q(pre[2 * n:6 * n]), b) for b, x in S.items()), reverse=True)[:12]; print("   loudest there, bars 3-6:", " ".join("%s %.0f" % (b, v) for v, b in e))
