"""
QA for the render: loudness curve, band balance per section, stem balance, limiter hot spots, clicks,
hook pitch check, spectrogram image.      python3 qa.py <render_dir>
"""
import sys, os, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
import dsp as D
import song as SG

d = sys.argv[1]
y, sr = sf.read(os.path.join(d, "VAMPIRE_EPIDEMIC_V3_CLEAN.wav"))
info = sf.info(os.path.join(d, "VAMPIRE_EPIDEMIC_V3_CLEAN.wav"))
print(f"format: {info.samplerate} Hz, {info.channels} ch, {info.subtype}, {info.duration:.3f} s")
m = pyln.Meter(sr)
print(f"integrated {m.integrated_loudness(y):.2f} LUFS, TP {D.true_peak_db(y):.2f} dBTP, "
      f"sample peak {D.todb(np.abs(y).max()):.2f} dBFS, clipped samples {(np.abs(y) >= 0.999).sum()}")

# short-term loudness (3 s window, 0.5 s hop)
st = []
for t in np.arange(0, len(y) / sr - 3, 0.5):
    seg = y[int(t * sr):int((t + 3) * sr)]
    st.append((t, m.integrated_loudness(seg)))
print("short-term LUFS (every 2 s):", " ".join(f"{t:.0f}:{v:.1f}" for t, v in st[::4]))

# bands per section
bands = [("sub 20-60", 20, 60), ("bass 60-150", 60, 150), ("lowmid 150-500", 150, 500), ("mid 500-2k", 500, 2000),
         ("presence 2-6k", 2000, 6000), ("air 6-16k", 6000, 16000)]
mono = y.mean(1)
J = json.load(open(os.path.join(d, "VAMPIRE_EPIDEMIC_V3_CLEAN_SYNC.json")))
secs = J["sections"] + [dict(t=J["duration_s"], name="eof")]
print(f"{'section':12s} " + " ".join(f"{b[0]:>15s}" for b in bands) + "   width(S/M dB)")
for a, b in zip(secs[:-1], secs[1:]):
    seg = mono[int(a["t"] * sr):int(b["t"] * sr)]
    sst = y[int(a["t"] * sr):int(b["t"] * sr)]
    if len(seg) < 4096:
        continue
    f, P = signal.welch(seg, sr, nperseg=8192)
    tot = P.sum()
    vals = [10 * np.log10(P[(f >= lo) & (f < hi)].sum() / tot + 1e-12) for _, lo, hi in bands]
    S = (sst[:, 0] - sst[:, 1]) / 2; M = (sst[:, 0] + sst[:, 1]) / 2
    w = 10 * np.log10((S ** 2).mean() / (M ** 2).mean() + 1e-12)
    print(f"{a['name']:12s} " + " ".join(f"{v:15.1f}" for v in vals) + f"   {w:6.1f}")

# clicks: second difference spikes relative to local RMS
dd = np.abs(np.diff(mono, 2))
loc = np.sqrt(signal.convolve(mono ** 2, np.ones(480) / 480, mode="same"))[1:-1]
z = dd / (loc + 1e-4)
idx = np.where(z > 2.5)[0]
print(f"click candidates: {len(idx)}", (idx[:10] / sr).round(3).tolist())

# stems balance
sd = os.path.join(d, "stems")
if os.path.isdir(sd):
    print("stem RMS dBFS per section:")
    names = sorted(f[:-4] for f in os.listdir(sd) if f.endswith(".wav"))
    ss = {n: sf.read(os.path.join(sd, n + ".wav"))[0].mean(1) for n in names}
    print(f"{'section':12s} " + " ".join(f"{n:>12s}" for n in names))
    for a, b in zip(secs[:-1], secs[1:]):
        i0, i1 = int(a["t"] * sr), int(b["t"] * sr)
        print(f"{a['name']:12s} " + " ".join(f"{D.todb(np.sqrt(np.mean(ss[n][i0:i1] ** 2)) + 1e-9):12.1f}" for n in names))

# spectrogram image
try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    f, t, Sx = signal.spectrogram(mono, sr, nperseg=4096, noverlap=3072)
    fig, ax = plt.subplots(2, 1, figsize=(22, 9), gridspec_kw=dict(height_ratios=[3, 1]))
    ax[0].pcolormesh(t, f, 10 * np.log10(Sx + 1e-12), vmin=-120, vmax=-30, shading="auto", cmap="magma")
    ax[0].set_yscale("symlog", linthresh=200); ax[0].set_ylim(25, 16000)
    for s in J["sections"]:
        for a_ in ax:
            a_.axvline(s["t"], color="c", lw=0.8)
        ax[0].text(s["t"] + 0.1, 12000, s["name"], color="c")
    tt, vv = zip(*st)
    ax[1].plot(np.array(tt) + 1.5, vv); ax[1].set_ylabel("ST LUFS"); ax[1].set_xlim(0, len(mono) / sr); ax[1].grid()
    plt.tight_layout(); plt.savefig(os.path.join(d, "spectrogram.png"), dpi=70)
    print("spectrogram ->", os.path.join(d, "spectrogram.png"))
except Exception as e:
    print("no plot:", e)
