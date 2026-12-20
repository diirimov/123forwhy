"""The loudest pre-master peaks of a hook and the stems that make them. usage: python3 peaks.py NAME BPM [N]"""
import os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
name, bpm = sys.argv[1], float(sys.argv[2])
n = int(sys.argv[3]) if len(sys.argv) > 3 else 6
d = os.path.join(HERE, "..", "stems", name)
pm, sr = sf.read(os.path.join(d, "premaster.flac"))
m = np.abs(pm).max(axis=1)
idx, seen = np.argsort(m)[::-1], []
for i in idx:
    if all(abs(i - j) > 0.05 * sr for j in seen):
        seen.append(i)
    if len(seen) >= n:
        break
bar = 4 * 60 / bpm
stems = {f[:-5]: sf.read(os.path.join(d, f))[0] for f in os.listdir(d) if f.endswith(".flac") and f != "premaster.flac"}
ref = 20 * np.log10(np.percentile(m, 99.5))
for i in seen:
    t = i / sr
    b = int(t // bar)
    ch = int(np.argmax(np.abs(pm[i])))
    c = sorted(((k, float(np.sign(pm[i, ch]) * v[i, ch])) for k, v in stems.items()), key=lambda z: -z[1])[:4]
    print(f"t={t:.3f} bar{b + 1} step{(t - b * bar) / (bar / 16):.2f} {20 * np.log10(m[i]) - ref:+.1f} dB over p99.5",
          [(k, round(x / abs(pm[i, ch]), 2)) for k, x in c])
