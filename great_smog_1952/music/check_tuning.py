"""Measure the real pitch of every sample used, versus its file-name pitch (cents)."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import instruments as I
from engine.dsp import SR

def f0(x, fmin, fmax):
    seg = x[int(0.15 * SR): int(0.15 * SR) + 8192]
    if len(seg) < 8192: seg = x[:8192]
    seg = seg * np.hanning(len(seg))
    # harmonic product spectrum with parabolic refinement
    N = 1 << 17
    sp = np.abs(np.fft.rfft(seg, N))
    hps = sp.copy()
    for h in (2, 3):
        d = sp[::h]; hps[: len(d)] *= d
    fr = np.fft.rfftfreq(N, 1 / SR)
    sel = (fr > fmin) & (fr < fmax)
    k = np.argmax(np.where(sel, hps, 0))
    a, b, c = np.log(hps[k - 1:k + 2] + 1e-30)
    p = 0.5 * (a - c) / (a - 2 * b + c)
    return (k + p) * SR / N

for inst in sys.argv[1:]:
    smp = I.Sampler(inst)
    out = []
    for midi, x in smp.zones:
        ref = I.hz(midi)
        f = f0(x, ref * 0.7, ref * 1.4)
        out.append(f"{midi}:{1200*np.log2(f/ref):+.0f}")
    print(f"{inst:14s}", " ".join(out))
