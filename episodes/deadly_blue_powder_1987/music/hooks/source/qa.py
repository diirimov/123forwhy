"""python3 qa.py OUT v1|v2|v3 : renders, then measures groove, pulse, balance per bar and tune-versus-band, from the real stems"""
import sys, warnings; warnings.filterwarnings("ignore")
import importlib, numpy as np, librosa
from rig import *
import render
out, m = sys.argv[1], sys.argv[2]; M = importlib.import_module("powder_" + m); D, P, y = render.run(m, out, "--stems" in sys.argv); r = groove(y, M.BPM, M.SW, 8, m)
mono = y.mean(1); o = librosa.onset.onset_strength(y=mono, sr=SR, hop_length=256, aggregate=np.median); o = o - o.mean(); a = np.correlate(o, o, "full")[len(o) - 1:]; a /= a[0]; pk = lambda b: a[int(round(b * D.beat * SR / 256)) - 2: int(round(b * D.beat * SR / 256)) + 3].max()
q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); n = int(4 * D.beat * SR); L = P["hook"][:D.N] + P.get("voice", np.zeros((D.N, 2)))[:D.N]; R = sum(v[:D.N] for k, v in P.items() if k not in ("hook", "voice", "space")); f = lambda x: bp(x, 400, 5000); L, R = f(L), f(R)
import pyloudnorm as pyln; mt = pyln.Meter(SR, block_size=.4)
print("   pulse 1/2/4 beats %.2f %.2f %.2f" % (pk(1), pk(2), pk(4)), "| tune+voice vs band 0.4-5k per bar", " ".join("%+.0f" % (q(L[b * n:(b + 1) * n]) - q(R[b * n:(b + 1) * n])) for b in range(8)), "| LUFS per bar", " ".join("%.1f" % mt.integrated_loudness(y[b * n:(b + 1) * n]) for b in range(8)))
print("   phone (>350 Hz) %.1f LU | mono %.2f LU" % (mt.integrated_loudness(hp(y, 350, 4)) - mt.integrated_loudness(y), mt.integrated_loudness(np.repeat(y.mean(1, keepdims=True), 2, 1)) - mt.integrated_loudness(y)), "| first 0.5 s vs whole %.1f dB" % (q(y[:SR // 2]) - q(y)))
