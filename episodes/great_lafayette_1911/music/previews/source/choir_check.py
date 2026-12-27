"""python3 choir_check.py DIR v1 v2 v3 [NAME=choir.flac ...]: does the choir sing 'Aaah' or does it hum? Every tenth of a second: the ring (1.9-4.5 kHz) against the body (150-1900 Hz) of every choir layer with its hall; an 'M' has no ring. Yardstick: the choir the user approved in SCROFULA. And what a listener network calls the layer alone"""
import sys, os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from laf import *
import ears
N = 4096; w = np.hanning(N); f = np.fft.rfftfreq(N, 1 / SR)
def ring(x, t):
    i = int(t * SR); q = x[i:i + N]
    if len(q) < N: return None
    P = sum(np.abs(np.fft.rfft(q[:, c] * w)) ** 2 for c in (0, 1)); e = lambda a, b: P[(f >= a) & (f < b)].sum() + 1e-12; return 10 * np.log10(e(1900, 4500) / e(150, 1900)), 10 * np.log10(e(150, 4500))
def show(n, x):
    R = [(t, ring(x, t)) for t in np.arange(0, len(x) / SR - .1, .1)]; R = [(t, r) for t, r in R if r]; top = max(r[1] for _, r in R); R = [(t, r[0]) for t, r in R if r[1] > top - 18]; v = np.array([r for _, r in R]); lo = [t for t, r in R if r < -22]; p = f"/tmp/choir_{os.getpid()}.wav"; sf.write(p, x / np.abs(x).max() * .7, SR); s = ears.yam(ears.audio(p)); os.remove(p); k = sorted(s, key=lambda q: -s[q])[:6]
    print("%-14s ring median %.0f, weakest tenth %.0f dB | hums (below -22) at %s | %s" % (n, np.median(v), np.percentile(v, 10), ", ".join("%.1f" % t for t in lo[:14]) or "-", ", ".join("%s %.0f" % (q, 100 * s[q]) for q in k)), flush=True)
D = sys.argv[1]
for a in sys.argv[2:]:
    if "=" in a: n, p = a.split("="); show(n, sf.read(p)[0]); continue
    Z = np.load(f"{D}/{a}.npz"); g = float(Z["gain"])
    for b in ("i_choir", "choir", "shout"):
        if "b_" + b not in Z: continue
        x = Z["b_" + b].astype(float)
        if np.abs(x).max() < 1e-4: continue
        y = x + hall(x, 1.5, .024, 1, 380, 8500, 7000) * db(-6); i = np.where(np.abs(x).max(1) > .002)[0]; show(a + " " + b, y[max(i[0] - 200, 0):i[-1]])
