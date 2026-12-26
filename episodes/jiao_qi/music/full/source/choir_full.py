"""python3 choir_full.py : do the women sing 'Aaah' or hum? ring (1.9-4.5 kHz) against body (150-1900 Hz) every tenth of a second, new bars against the approved ones"""
import os, numpy as np
import v1_full as F
S = np.load(os.environ["TMPJ"] + "/stems.npz"); SR = 48000; N = 4096; w = np.hanning(N); f = np.fft.rfftfreq(N, 1 / SR); C = F.C
def go(k, a, b):
    x = S[k]; R = []
    for t in np.arange(C.t(a), min(C.t(b), 59.8), .1):
        i = int(t * SR); P = sum(np.abs(np.fft.rfft(x[i:i + N, c] * w)) ** 2 for c in (0, 1)); e = lambda p, q: P[(f >= p) & (f < q)].sum() + 1e-12; R.append((t, 10 * np.log10(e(1900, 4500) / e(150, 1900)), 10 * np.log10(e(150, 4500))))
    top = max(r[2] for r in R); v = [(t, r) for t, r, l in R if l > top - 18]; q = np.array([r for _, r in v]); lo = [round(t, 1) for t, r in v if r < -22]; print("%-6s bars %2d-%2d ring median %.1f, weakest tenth %.1f dB, below -22: %d of %d %s" % (k, a, b, np.median(q), np.percentile(q, 10), len(lo), len(v), lo[:12]))
go("choir", 0, 8); go("choir", 12, 15); go("choir", 15, 19); go("choir", 19, 23); go("choir", 25, 26); go("sing", 26, 31)
