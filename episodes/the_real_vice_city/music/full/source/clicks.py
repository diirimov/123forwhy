import glob, os, numpy as np, soundfile as sf
from render import TMP
from scipy.signal import butter, sosfilt
for d in sorted(glob.glob(f"{TMP}/stems/*")):
    for f in sorted(glob.glob(d + "/*.wav")):
        k = os.path.basename(f)[:-4]
        if k in ("kick", "snare", "clap", "hat", "ohat", "tamb", "ghosts", "clock", "whip", "crash", "shk", "hoof", "conga", "bongo", "march", "timp", "rise", "whistle", "bell", "snap", "cow", "egg", "tumba", "timb", "tom", "shak", "spur", "pop", "chop"): continue
        x, sr = sf.read(f); m = x.mean(1); h = sosfilt(butter(4, 9000, "high", fs=sr, output="sos"), m); e = np.abs(h); w = 96; E = np.sqrt(np.convolve(e ** 2, np.ones(4800) / 4800, "same")) + 1e-7; r = e / E; i = np.where((r > 14) & (e > 10 ** (-38 / 20) * np.abs(m).max()))[0]; g = [i[0]] if len(i) else []; [g.append(j) for j in i if j - g[-1] > 480]
        if g: print(os.path.basename(d)[-1:], k, len(g), "at", [round(j / sr, 3) for j in g][:12])
