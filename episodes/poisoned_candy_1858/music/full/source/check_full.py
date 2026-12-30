"""python3 check_full.py : bar by bar: loudness, low end, how far the kick stands out, energy between the beats, roughness; and the seam of the loop"""
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); x, SR = sf.read(H + "/../POISONED_CANDY_V3A_FULL_MASTER.wav"); beat = 60 / 136; drop = 8 * beat; m = pyln.Meter(SR, block_size=.4)
bp = lambda lo, hi: sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x.mean(1)); low, sub, mid, hi = bp(38, 120), bp(38, 65), bp(120, 2000), bp(5000, 12000); db = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9)
env = np.abs(low); names = {0: "approved", 8: "candle", 10: "morning", 13: "outbreak", 16: "store", 19: "ARSENIC", 20: "body", 24: "midnight", 28: "rain", 30: "fair"}
print("bar   time  LUFS  low  sub  mid  high kick/gap offbeat")
for b in range(-2, 32):
    t = drop + b * 4 * beat; i, j = int(round(t * SR)), int(round((t + 4 * beat) * SR)); s = lambda v: v[i:j]
    k = np.mean([np.sqrt(np.mean(low[int((t + q * beat) * SR):int((t + q * beat + .09) * SR)] ** 2)) for q in range(4)]); g = np.mean([np.sqrt(np.mean(low[int((t + (q + .78) * beat) * SR):int((t + (q + .97) * beat) * SR)] ** 2)) for q in range(4)]); o = np.mean([np.sqrt(np.mean(hi[int((t + (q + .5) * beat) * SR):int((t + (q + .66) * beat) * SR)] ** 2)) for q in range(4)])
    print("%3d %6.2f %5.1f %4.0f %4.0f %4.0f %4.0f  %5.1f  %5.0f  %s" % (b, t, m.integrated_loudness(x[i:j]), db(s(low)), db(s(sub)), db(s(mid)), db(s(hi)), 20 * np.log10(k / (g + 1e-9)), 20 * np.log10(o + 1e-9), names.get(b, "")))
z = np.vstack([x[-SR // 2:], x[:SR // 2]]); d = np.abs(np.diff(z.mean(1))); print("seam: step %.4f, largest step nearby %.4f" % (d[SR // 2 - 1], d.max()))
