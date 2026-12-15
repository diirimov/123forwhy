"""QA for the ADHD hooks: loudness, true peak, band balance (vs a reference master if given), per-bar and
first-second energy, stereo, tempo, stems, grit and a spectrogram sheet.
usage: python3 qa.py OUTDIR [REFERENCE.wav]"""
import sys, os, json, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
from grit_check import windows

out = sys.argv[1]; ref = sys.argv[2] if len(sys.argv) > 2 else None
meter = pyln.Meter(48000); lines = []
BANDS = ((20, 45), (45, 90), (90, 180), (180, 350), (350, 700), (700, 1400), (1400, 2800), (2800, 5600),
         (5600, 11000), (11000, 24000))


def P(*a):
    s = " ".join(str(x) for x in a); print(s); lines.append(s)


def bands(x, sr):
    S = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr)
    return np.array([10 * np.log10(S[(f >= lo) & (f < hi)].sum() / S.sum() + 1e-12) for lo, hi in BANDS])


rb = None
if ref:
    x, sr = sf.read(ref); rb = bands(x.mean(axis=1), sr)
    P("bands (Hz)        " + " ".join(f"{lo:>6}" for lo, _ in BANDS))
    P(f"REF {os.path.basename(ref)[:13]:13s} " + " ".join(f"{v:6.1f}" for v in rb))
for wav in sorted(glob.glob(os.path.join(out, "ADHD_HOOK_*.wav"))):
    name = os.path.basename(wav)[:-4]
    meta = json.load(open(os.path.join(out, name + "_BEATS.json")))
    x, sr = sf.read(wav); mono = x.mean(axis=1)
    P(f"\n=== {name}  {meta['bpm']} BPM  {meta['key']}")
    P(f"duration {len(x)/sr:.3f} s | {meta['lufs_integrated']} LUFS | TP {meta['true_peak_dbtp']} dBTP | limiter GR {meta['limiter_max_gr_db']} dB")
    P(f"first sound at {np.flatnonzero(np.abs(mono) > 0.01)[0]/sr*1000:.1f} ms | RMS first 0.5 s {20*np.log10(np.sqrt(np.mean(mono[:sr//2]**2))):.1f} dBFS, whole {20*np.log10(np.sqrt(np.mean(mono**2))):.1f} dBFS")
    y22 = librosa.resample(mono, orig_sr=sr, target_sr=22050)
    tempo, _ = librosa.beat.beat_track(y=y22, sr=22050, start_bpm=meta["bpm"])
    P(f"librosa tempo {float(np.atleast_1d(tempo)[0]):.1f} BPM")
    side = (x[:, 0] - x[:, 1]) / 2
    lo = librosa.effects.preemphasis  # noqa
    P(f"side/mid {np.sqrt(np.mean(side**2))/np.sqrt(np.mean(mono**2)):.2f}  L/R corr {np.corrcoef(x[:,0], x[:,1])[0,1]:.2f}  mono fold-down {meter.integrated_loudness(np.stack([mono, mono], 1)) - meter.integrated_loudness(x):+.2f} LU")
    b = bands(mono, sr)
    P("bands             " + " ".join(f"{v:6.1f}" for v in b))
    if rb is not None:
        P("  vs reference    " + " ".join(f"{v:+6.1f}" for v in b - rb))
    crest = 20 * np.log10(np.max(np.abs(mono)) / np.sqrt(np.mean(mono ** 2)))
    P(f"crest factor {crest:.1f} dB")
    bar = meta["bar_s"]; per = []
    for i in range(8):
        seg = x[int(i * bar * sr):int((i + 1) * bar * sr)]
        per.append(round(meter.integrated_loudness(seg), 1))
    P(f"per-bar LUFS {per}")
    g = windows(mono, sr)
    P(f"grit median {np.median(g):.1f} dB  worst {g.max():.1f} dB @ {int(g.argmax())} s  (clean <= -22 / -14)")
    sd = os.path.join(out, "stems", name)
    if os.path.isdir(sd):
        P("stems:")
        for f in sorted(glob.glob(os.path.join(sd, "*.flac"))):
            s, _ = sf.read(f)
            L = meter.integrated_loudness(s) if np.max(np.abs(s)) > 1e-5 else -99
            gs = windows(s.mean(axis=1), sr)
            P(f"  {os.path.basename(f)[len(name)+6:-5]:<8} {L:6.1f} LUFS  peak {20*np.log10(np.max(np.abs(s))+1e-12):6.1f} dBFS  grit {np.median(gs):6.1f}")
    try:
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
        M = librosa.feature.melspectrogram(y=y22, sr=22050, n_fft=2048, hop_length=256, n_mels=128, fmax=11025)
        fig, ax = plt.subplots(2, 1, figsize=(15, 7), gridspec_kw=dict(height_ratios=[3, 1]))
        librosa.display.specshow(librosa.power_to_db(M, ref=np.max), sr=22050, hop_length=256, x_axis="time",
                                 y_axis="mel", fmax=11025, ax=ax[0], vmin=-70)
        for i in range(9): ax[0].axvline(i * bar, color="w", lw=.5, alpha=.6)
        ax[0].set_title(name)
        t = np.arange(len(mono)) / sr; ax[1].plot(t, mono, lw=.3); ax[1].set_xlim(0, len(mono) / sr)
        fig.tight_layout(); fig.savefig(os.path.join(out, name + "_spec.png"), dpi=70); plt.close(fig)
    except ImportError:
        pass
open(os.path.join(out, "qa_report.txt"), "w").write("\n".join(lines) + "\n")
