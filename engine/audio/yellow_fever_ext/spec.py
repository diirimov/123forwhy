import sys, numpy as np, soundfile as sf, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt, librosa, librosa.display
p, out = sys.argv[1], sys.argv[2]; t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0; t1 = float(sys.argv[4]) if len(sys.argv) > 4 else 60
x, sr = sf.read(p); m = x.mean(1)[int(t0*sr):int(t1*sr)]
S = librosa.feature.melspectrogram(y=m, sr=sr, n_fft=4096, hop_length=512, n_mels=160, fmax=16000)
fig, ax = plt.subplots(figsize=(18, 6))
librosa.display.specshow(librosa.power_to_db(S, ref=np.max), sr=sr, hop_length=512, x_axis="time", y_axis="mel", fmax=16000, ax=ax, vmin=-70)
ax.set_xticks(np.arange(0, t1-t0, 60/140*4)); ax.set_xticklabels([f"{t0+v:.1f}" for v in np.arange(0, t1-t0, 60/140*4)], fontsize=6)
plt.tight_layout(); plt.savefig(out, dpi=70)
