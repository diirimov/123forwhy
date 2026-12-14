"""QA: master per-bar short-term loudness, band balance per section, spectrogram png."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import numpy as np, soundfile as sf, pyloudnorm as pyln
import common as C
SR = 48000
x, _ = sf.read(sys.argv[1]); m = x.mean(1)
meter = pyln.Meter(SR)
print("per-bar loudness (LUFS, 1-bar window):")
row = []
for b in range(C.NBARS):
    seg = x[int(C.bt(b) * SR):int(C.bt(b + 1) * SR)]
    try: row.append(meter.integrated_loudness(seg))
    except Exception: row.append(-99)
for i in range(0, C.NBARS, 10):
    print("  bars %2d-%2d: " % (i + 1, min(i + 10, C.NBARS)) + " ".join(f"{v:6.1f}" for v in row[i:i + 10]))
edges = [20, 40, 80, 160, 315, 630, 1250, 2500, 5000, 10000, 20000]
print("band balance per section (dB re total):  " + " ".join(f"{a}" for a in edges[:-1]))
for b0, b1, nm in [(0, 2, "intro"), (2, 4, "rise"), (4, 12, "drop1"), (12, 19, "spirit"), (19, 27, "drop2"), (27, 35, "frenzy"), (35, 38, "end")]:
    seg = m[int(C.bt(b0) * SR):int(C.bt(b1) * SR)]
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR); tot = S.sum()
    print(f"  {nm:7s} " + " ".join(f"{10*np.log10(S[(f>=a)&(f<c)].sum()/tot+1e-12):6.1f}" for a, c in zip(edges, edges[1:])))
side = (x[:, 0] - x[:, 1]) / 2; mid = (x[:, 0] + x[:, 1]) / 2
print(f"side/mid energy: {10*np.log10(np.mean(side**2)/np.mean(mid**2)):.1f} dB; corr {np.corrcoef(x[:,0],x[:,1])[0,1]:.2f}")
if len(sys.argv) > 2:
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    t0, t1 = (float(v) for v in sys.argv[3].split(",")) if len(sys.argv) > 3 else (0, len(m) / SR)
    seg = m[int(t0 * SR):int(t1 * SR)]
    fig, ax = plt.subplots(figsize=(18, 7))
    ax.specgram(seg, NFFT=4096, Fs=SR, noverlap=3072, cmap="magma", vmin=-130)
    ax.set_yscale("symlog", linthresh=200); ax.set_ylim(30, 16000)
    for b in range(C.NBARS + 1):
        tb = C.bt(b) - t0
        if 0 <= tb <= t1 - t0: ax.axvline(tb, color="w", lw=0.4, alpha=0.4)
    plt.tight_layout(); plt.savefig(sys.argv[2], dpi=70)
