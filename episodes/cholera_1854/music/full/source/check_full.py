"""python3 check_full.py DIR : what the long song does section by section: loudness, tune over the band, low end, brightness, what a sound classifier hears, and seams"""
import sys, os; D = sys.argv[1]; sys.argv = ["x", D]
import numpy as np, soundfile as sf, v1_full as m
from ch import *
H = {}; exec(open("hear.py").read().split("MOD = ")[0], H); ear = H["ear"]
Z = np.load(f"{D}/full.npz"); B = {k[2:]: Z[k] for k in Z.files if k.startswith("b_")}; mus = Z["mus"]; C = m.C; L = M.integrated_loudness
tune = sum(B[k] for k in ("lead", "lead_p") if k in B); band = sum(v for k, v in B.items() if k not in ("lead", "lead_p", "lead2", "lead_lo", "hall", "room", "echo", "reply"))
for a, b, n in ((0, 6, "approved"), (8, 12, "hook, strings"), (12, 16, "second tune"), (16, 17, "run-up"), (17, 21, "SECOND DROP"), (21, 25, "richer hook"), (25, 31, "last")):
    w = slice(int(C.t(a) * SR), int(C.t(b) * SR)); x = mus[w]; F = np.abs(np.fft.rfft(x.mean(1) * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); o = [10 * np.log10(F[(f > c / 2 ** .5) & (f < c * 2 ** .5)].sum()) for c in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]; q = lambda y: L(bp(y[w], 350, 4500))
    print("%-14s %5.1f-%4.1f s | %.1f LUFS | tune over band %+.1f dB | octaves 63..8k %s | crest %.1f" % (n, C.t(a), C.t(b), L(x), q(tune) - q(band), " ".join("%.0f" % (v - max(o)) for v in o), 20 * np.log10(np.abs(x).max() / np.sqrt((x ** 2).mean())))); print("    ", ear(x)[:230])
j = np.abs(np.diff(mus, axis=0)).max(1); t = np.argsort(-j)[:3]; print("steepest sample steps", [(round(i / SR, 3), round(float(j[i]), 3)) for i in t], "| inside the approved part", round(float(j[: 15 * SR].max()), 3))
