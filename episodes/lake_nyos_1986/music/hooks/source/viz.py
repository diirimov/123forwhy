"""spectrogram + stem activity overview PNG for a preview (a visual 'listen')."""
import os, sys, json
import numpy as np, soundfile as sf, librosa, librosa.display
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(os.path.join(HERE, ".."))
NAMES = {"a": "LAKE_NYOS_A_CURSED_LAKE", "b": "LAKE_NYOS_B_MIDNIGHT_CAMEROON", "c": "LAKE_NYOS_C_INVISIBLE_DEATH"}
v = sys.argv[1]; dst = sys.argv[2]
x, sr = sf.read(os.path.join(OUT, NAMES[v] + ".wav")); m = x.mean(1)
cues = json.load(open(os.path.join(OUT, "cues", f"{v.upper()}_CUES.json")))
d = os.path.join(OUT, "stems", v)
stems = sorted(f[:-4] for f in os.listdir(d)) if os.path.isdir(d) else []
fig, ax = plt.subplots(3, 1, figsize=(16, 12), gridspec_kw=dict(height_ratios=[3, 2, 3]))
S = librosa.amplitude_to_db(np.abs(librosa.stft(m, n_fft=4096, hop_length=512)), ref=np.max)
librosa.display.specshow(S, sr=sr, hop_length=512, x_axis="time", y_axis="log", ax=ax[0], vmin=-80)
ax[0].set_ylim(30, 16000); ax[0].set_title(NAMES[v])
for t in cues["downbeats"]: ax[0].axvline(t, color="w", lw=0.5, alpha=0.5)
# stem activity (RMS env, dB)
for i, k in enumerate(stems):
    y = sf.read(os.path.join(d, k + ".wav"))[0].mean(1)
    e = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
    e = 20 * np.log10(e + 1e-6); t = np.arange(len(e)) * 256 / sr
    ax[1].plot(t, np.clip(e, -60, 0) / 60 + i, lw=0.6)
ax[1].set_yticks(np.arange(len(stems))); ax[1].set_yticklabels(stems, fontsize=7); ax[1].set_xlim(0, len(m) / sr)
# melodic notes piano roll
cols = {}
for nt in cues["notes"]:
    c = cols.setdefault(nt["track"], f"C{len(cols)}")
    ax[2].plot([nt["t"], nt["t"] + nt["dur"]], [nt["midi"], nt["midi"]], color=c, lw=4, solid_capstyle="butt")
for k, c in cols.items(): ax[2].plot([], [], color=c, lw=4, label=k)
ax[2].legend(fontsize=8, loc="upper right"); ax[2].set_xlim(0, len(m) / sr); ax[2].grid(alpha=0.3)
for t in cues["downbeats"]: ax[2].axvline(t, color="k", lw=0.5, alpha=0.4)
plt.tight_layout(); plt.savefig(dst, dpi=70)
