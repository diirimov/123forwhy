"""python3 qa_full.py : what can be measured on the whole song, bar by bar, against the approved V1"""
import json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; N = "JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN"; y, sr = sf.read(f"{H}/{N}.wav"); v, _ = sf.read(f"{H}/../hooks/JACK_THE_RIPPER_V1_DEVILS_VIOLIN.wav"); B = json.load(open(f"{H}/{N}_BEATS.json")); T = B["bars"] + [60.]
M = pyln.Meter(sr); bp = lambda x, lo, hi: sosfilt(butter(4, [lo, hi], "band", fs=sr, output="sos"), x, axis=0); low = bp(y, 40, 120); mid = bp(y, 350, 5000); r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print(f"{len(y) / sr:.4f} s  {M.integrated_loudness(y):.2f} LUFS  true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP")
for b in range(34):
    a, c = int(T[b] * sr), int(T[b + 1] * sr); s = y[a:c]; k = ""
    if c <= int(14.3281 * sr) + 1: p = v[a:c]; g = (p * s).sum() / (p ** 2).sum(); k = f"  against V1: r {np.corrcoef(p[:, 0], s[:, 0])[0, 1]:.4f} gain {20 * np.log10(g):+.2f} dB"
    print(f"bar {b + 1:2d} {T[b]:6.2f}  all {r(s):6.1f}  low {r(low[a:c]):6.1f}  phone {r(mid[a:c]):6.1f}{k}")
# notes that sound together: lead, answer, second voice, top line against bass and chords
Q = B["notes"]; nm = "C C# D Eb E F F# G Ab A Bb B".split(); L = [(q["t"], q["t"] + q["dur"], q["midi"], l, q["bar"], q["step"]) for l in ("lead", "answer", "second", "top", "bass", "brass", "chops") for q in Q.get(l, [])]; o = {}
for i, a in enumerate(L):
    for b in L[i + 1:]:
        if a[3] == b[3]: continue
        ov = min(a[1], b[1]) - max(a[0], b[0]); d = abs(a[2] - b[2]) % 12
        if ov > .16 and d in (1, 11): o.setdefault((max(a[4], b[4]), max(a[0], b[0])), []).append(f"{a[3]} {nm[a[2] % 12]}{a[2] // 12 - 1} / {b[3]} {nm[b[2] % 12]}{b[2] // 12 - 1} {ov:.2f} s")
print("semitone rubs longer than 0.16 s:"); [print("  bar", k[0], "%.2f" % k[1], " | ".join(q)) for k, q in sorted(o.items())]
