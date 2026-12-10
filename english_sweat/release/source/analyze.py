"""
Objective QA for the full-length release.

    python3 analyze.py <master.wav> <release_markers.json> <out_png> [--orig ../../THE_ENGLISH_SWEAT_FINAL.wav]

Prints: EBU R128 (integrated, LRA, momentary/short-term max), sample / true peak (4x), clipped
samples, DC, crest / PLR, stereo correlation and mono-fold loss, side/mid ratio below 120 Hz,
spectral balance per band, tempo (librosa) against 135 BPM, per-section loudness, silence gaps,
and similarity of the first 20 bars to the approved soundtrack. Draws a spectrogram with the
section map and the short-term loudness curve.
"""
import sys, json
import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, __import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "source"))
import dsp as D

path, markers, out_png = sys.argv[1:4]
x, sr = sf.read(path, always_2d=True)
M = json.load(open(markers))
n = len(x)
print(f"file {path}\n  {sr} Hz, {x.shape[1]} ch, {n / sr:.3f} s, subtype {sf.info(path).subtype}")

# ---------------------------------------------------------------- level
lu = D.lufs(x)
tp = D.true_peak_db(x)
sp = 20 * np.log10(np.abs(x).max())
clip = int(np.sum(np.abs(x) >= 0.9999))
dc = x.mean(axis=0)
print(f"  integrated {lu:.2f} LUFS | sample peak {sp:.2f} dBFS | true peak (4x) {tp:.2f} dBTP | clipped samples {clip}"
      f" | DC {dc[0]:.1e} {dc[1]:.1e}")

# short-term (3 s) loudness every 0.5 s with the K-weighting of dsp.lufs
def st_loud(y, win=3.0, hop=0.5):
    out = []
    t = 0.0
    while t + win <= len(y) / sr:
        seg = y[int(t * sr):int((t + win) * sr)]
        out.append((t + win / 2, D.lufs(seg) if np.any(seg) else -70))
        t += hop
    return np.array(out)
ST = st_loud(x)
print(f"  short-term loudness: max {ST[:, 1].max():.1f}, min (music) {ST[ST[:, 0] < n / sr - 5, 1].min():.1f} LUFS")
rms = 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f"  PLR (true peak - integrated) {tp - lu:.1f} LU | crest (peak - RMS) {sp - rms:.1f} dB")

# ---------------------------------------------------------------- stereo
L, Rr = x[:, 0], x[:, 1]
mid, side = (L + Rr) / 2, (L - Rr) / 2
corr = np.corrcoef(L, Rr)[0, 1]
mono_loss = D.lufs(np.stack([mid, mid], 1)) - lu
def band(y, lo, hi):
    sos = signal.butter(4, [lo, hi], btype="band", fs=sr, output="sos") if lo > 0 else signal.butter(4, hi, fs=sr, output="sos")
    return signal.sosfilt(sos, y)
lo_side = 20 * np.log10(np.sqrt(np.mean(band(side, 0, 120) ** 2)) / (np.sqrt(np.mean(band(mid, 0, 120) ** 2)) + 1e-12) + 1e-12)
sm = 20 * np.log10(np.sqrt(np.mean(side ** 2)) / np.sqrt(np.mean(mid ** 2)))
print(f"  stereo: L/R correlation {corr:.2f} | side/mid {sm:.1f} dB | side/mid below 120 Hz {lo_side:.1f} dB"
      f" | mono fold-down loudness change {mono_loss:+.2f} LU")

# ---------------------------------------------------------------- spectrum
f, P = signal.welch(mid, sr, nperseg=8192)
def bandpow(a, b):
    m = (f >= a) & (f < b)
    return 10 * np.log10(np.sum(P[m]) + 1e-20)
tot = 10 * np.log10(np.sum(P))
bands = [(20, 60, "sub"), (60, 120, "bass"), (120, 300, "low-mid"), (300, 1000, "mid"), (1000, 3000, "upper-mid"),
         (3000, 6000, "presence"), (6000, 12000, "brilliance"), (12000, 20000, "air")]
print("  spectral balance (share of total energy): " +
      ", ".join(f"{nm} {bandpow(a, b) - tot:+.1f} dB" for a, b, nm in bands))

# ---------------------------------------------------------------- tempo
import librosa
m22 = librosa.resample(mid.astype(np.float32), orig_sr=sr, target_sr=22050)
tempo, beats = librosa.beat.beat_track(y=m22, sr=22050, start_bpm=135, units="time")
tempo = float(np.atleast_1d(tempo)[0])
on = librosa.onset.onset_detect(y=m22, sr=22050, units="time", backtrack=True)
grid = 60 / 135
off = ((on + grid / 2) % grid) - grid / 2
print(f"  tempo (librosa beat tracker) {tempo:.2f} BPM | onsets (backtracked) vs the 135 BPM grid: median {np.median(off) * 1000:+.1f} ms")

# ---------------------------------------------------------------- sections
print("  sections (integrated loudness per section):")
secs = M["sections"]
for i, s in enumerate(secs):
    t0 = s["time"]; t1 = secs[i + 1]["time"] if i + 1 < len(secs) else n / sr
    seg = x[int(t0 * sr):int(t1 * sr)]
    print(f"    {t0:7.2f}-{t1:7.2f}  {s['name']:15s} {D.lufs(seg):6.1f} LUFS  peak {20 * np.log10(np.abs(seg).max()):6.1f} dBFS")

# ---------------------------------------------------------------- silences inside the music
env = np.sqrt(np.convolve(mid ** 2, np.ones(int(0.05 * sr)) / int(0.05 * sr), mode="same"))
edb = 20 * np.log10(env + 1e-9)
quiet = edb[: int((n / sr - 5) * sr)] < lu - 35
print(f"  dropouts (50 ms RMS more than 35 dB under the integrated level, before the ring-out): {np.sum(quiet) / sr:.2f} s")

# ---------------------------------------------------------------- similarity with the approved soundtrack
if "--orig" in sys.argv:
    o, _ = sf.read(sys.argv[sys.argv.index("--orig") + 1], always_2d=True)
    nb = int(20 * 1.77777777 * sr)
    a = o[:nb].mean(axis=1); b = x[:nb].mean(axis=1)
    S1 = np.abs(librosa.stft(librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=22050), n_fft=2048))
    S2 = np.abs(librosa.stft(librosa.resample(b.astype(np.float32), orig_sr=sr, target_sr=22050), n_fft=2048))
    S1 = librosa.amplitude_to_db(S1); S2 = librosa.amplitude_to_db(S2)
    c = np.corrcoef(S1.ravel(), S2.ravel())[0, 1]
    g = 20 * np.log10(np.sqrt(np.mean(b ** 2)) / np.sqrt(np.mean(a ** 2)))
    print(f"  first 20 bars vs the approved soundtrack: spectrogram correlation {c:.3f}, level {g:+.1f} dB (master)")
    C1 = librosa.feature.chroma_cqt(y=librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=22050), sr=22050)
    C2 = librosa.feature.chroma_cqt(y=librosa.resample(b.astype(np.float32), orig_sr=sr, target_sr=22050), sr=22050)
    print(f"  chroma correlation (melody / harmony) {np.corrcoef(C1.ravel(), C2.ravel())[0, 1]:.3f}")

# ---------------------------------------------------------------- picture
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
fig, ax = plt.subplots(3, 1, figsize=(22, 11), sharex=True, gridspec_kw=dict(height_ratios=[3, 1.3, 1]))
Sg = librosa.amplitude_to_db(np.abs(librosa.stft(m22, n_fft=2048, hop_length=512)), ref=np.max)
librosa.display.specshow(Sg, sr=22050, hop_length=512, x_axis="time", y_axis="log", ax=ax[0], cmap="magma", vmin=-80)
C = librosa.feature.chroma_cqt(y=m22, sr=22050, hop_length=2048)
librosa.display.specshow(C, sr=22050, hop_length=2048, x_axis="time", y_axis="chroma", ax=ax[1], cmap="Greys")
ax[2].plot(ST[:, 0], ST[:, 1], color="k"); ax[2].set_ylabel("short-term LUFS"); ax[2].set_ylim(-30, -5); ax[2].grid(alpha=.3)
for s in secs:
    for a_ in ax:
        a_.axvline(s["time"], color="c", lw=1)
    ax[0].text(s["time"] + 0.3, 9000, s["name"], color="w", fontsize=9, rotation=90, va="top")
for a, b in [(s["start"], s["end"]) for s in M["stops"]]:
    ax[2].axvspan(a, b, color="r", alpha=0.25)
plt.tight_layout(); plt.savefig(out_png, dpi=60)
print(f"  plot -> {out_png}")
