"""python3 check_full.py : the finished song section by section against the approved bars (A1): spectrum, low end, tune over band, width, joints, true peak"""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from jq import *
import v1_full as F
C = F.C; T = lambda b: int(C.t(b) * SR); y, _ = sf.read("../JIAO_QI_FULL_V1.wav"); mu, _ = sf.read("../JIAO_QI_FULL_V1_MUSIC.wav"); Z = np.load(os.environ.get("TMPJ", "/tmp/jiao_full") + "/stems.npz"); q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True)
SEC = (("A1", 0, 4), ("A2", 4, 8), ("field", 8, 12), ("swell", 12, 15), ("crawl", 15, 19), ("heart", 19, 23), ("lamp", 23, 26), ("all", 26, 30.5)); TUNE = ("lead", "dizi", "xiao", "crawl", "sing")
print("samples", len(y), "= %.3f s" % (len(y) / SR), "true peak %.2f dBTP" % (20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())), "whole %.1f LUFS" % M.integrated_loudness(y)); st_ = {k: Z[k] for k in Z.files if not k.startswith("i_")}
fo = (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000); mo = mu.mean(1); O = {f: B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000)) for f in fo}; lo = B_(mo, 30, 150)
tune = B_(sum(st_[k] for k in TUNE if k in st_).mean(1).astype(float), 350, 4500); rest = B_(sum(v for k, v in st_.items() if k not in TUNE).mean(1).astype(float), 350, 4500)
for n, a, b in SEC:
    s = slice(T(a), min(T(b) if b == int(b) else int(60 * SR), 60 * SR)); o = np.array([q(O[f][s]) for f in fo]); e = np.zeros(16)
    for bar in range(a, int(b)):
        for k in range(16): i, j = int(C.t(bar, k) * SR), int(C.t(bar, k + .85) * SR); e[k] += np.mean(lo[i:j] ** 2)
    e = 10 * np.log10(e + 1e-12); print("%-6s %.1f LUFS | octaves %s | low per 16th %s | tune over band %+.1f | side/mid %.1f" % (n, M.integrated_loudness(y[s]), " ".join("%3.0f" % w for w in o - o.max()), " ".join("%3.0f" % w for w in e - e.max()), q(tune[s]) - q(rest[s]), q((mu[s][:, 0] - mu[s][:, 1]) / 2) - q(mo[s])))
print("loudness every half bar:", " ".join("%.0f" % M.integrated_loudness(mu[int(C.t(b, s) * SR):int(C.t(b, s + 8) * SR)]) for b in range(0, 30) for s in (0, 8)))
d = np.abs(np.diff(y, axis=0)).max(1); i = int(15 * SR); print("joint at 15 s: biggest step between samples %.4f, normal there %.4f" % (d[i - 600:i + 600].max(), np.percentile(d[i - SR:i + SR], 99.9)), "| last sample", y[-1])
