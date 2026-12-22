"""python3 jl_qa.py [DIR]: loudness, groove vs the KURU / TETANUS numbers, stem balance, phone proxy, onset of the hook."""
import sys, json, glob, os, numpy as np, soundfile as sf, pyloudnorm as pyln
import sa2_groove as G
from scipy.signal import butter, sosfilt
d = sys.argv[1] if len(sys.argv) > 1 else ".."
M = lambda y: pyln.Meter(48000).integrated_loudness(y)
for f in sorted(glob.glob(f"{d}/JAKE_LEG_*.wav")):
    n = os.path.basename(f)[:-4]; c = json.load(open(f"{d}/cues/{n}_BEATS.json")); y, sr = sf.read(f)
    bar = 240 / c["bpm"]; print("==", n, "LUFS %.2f" % M(y), "peak %.2f" % (20 * np.log10(np.abs(y).max())), len(y) / sr, c["master"])
    for st, nb in ((0, 3), (4, 3)):
        m = G.measure(f, c["bpm"], st * bar, nb, c["swing_16th"]); print("  bars", st + 1, {k: m[k] for k in ("pah", "low_e", "hi_flat", "lufs", "crest", "kick_bloom_ms")}); print("    bands", {k: float(v) for k, v in m["bands"].items()}); print("    low16", m["low16"])
    print("  per bar LUFS", [round(M(y[int(b * bar * sr):int((b + 1) * bar * sr)]), 1) for b in range(8)])
    ph = sosfilt(butter(4, [350, 9000], "band", fs=sr, output="sos"), y, axis=0); print("  phone drop %.2f LU  mono %.2f LU  first 0.5s %.1f LUFS" % (M(ph) - M(y), M(np.repeat(y.mean(1)[:, None], 2, 1)) - M(y), M(y[:sr // 2])))
    S = {}
    for g in glob.glob(f"{d}/stems/{n}/*.flac"):
        x, _ = sf.read(g); S[os.path.basename(g)[:-5]] = (round(M(x), 1), round(M(sosfilt(butter(4, [350, 9000], "band", fs=sr, output="sos"), x, axis=0)), 1), round(20 * np.log10(np.abs(x).max() + 1e-9), 1))
    print("  stems (LUFS, phone-band LUFS, peak)", dict(sorted(S.items(), key=lambda z: -z[1][0])))
