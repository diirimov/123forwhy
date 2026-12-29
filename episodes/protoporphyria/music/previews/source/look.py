"""python3 look.py DIR OUT.png : does every note of the tune stand out at its own pitch in the finished mix, does the kick arrive on time, do kick and bass take turns?"""
import sys, glob, json, os, numpy as np, soundfile as sf; import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; from scipy.signal import stft
SR = 48000; fs = sorted(glob.glob(sys.argv[1] + "/continuous/*.wav")); F, A = plt.subplots(len(fs), 1, figsize=(17, 13))
for a, p in zip(A, fs):
    x, _ = sf.read(p); n = os.path.basename(p)[:-15]; J = json.load(open(f"{sys.argv[1]}/cues/{n}_BEATMAP.json")); m = x.mean(1); O = np.load(f"{sys.argv[1]}/{n}_buses.npz"); hit = tot = 0
    for q in J["notes"]:
        if not q["part"].startswith(("hook", "tune")) or q["t"] < J["drop_s"] or q["t"] > 20: continue
        i = int((q["t"] + .015) * SR); y = m[i:i + int(max(min(q["dur"], .25), .10) * SR)]; S = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 16)); f = np.arange(len(S)) * SR / 65536; f0 = 440 * 2 ** ((q["midi"] - 69) / 12); s = lambda c: S[(f > c * 2 ** (-.4 / 12)) & (f < c * 2 ** (.4 / 12))].max(); near = max(s(f0 * 2 ** (k / 12)) for k in (-3, -2, 2, 3)); hit += s(f0) > near; tot += 1
    k, b = O["kick"].mean(1), O["bass"].mean(1); w = 480; e = lambda u: np.sqrt((u[: len(u) // w * w].reshape(-1, w) ** 2).mean(1)); K, B = e(k), e(b); ov = np.minimum(K, B).sum() / np.minimum(K.sum(), B.sum()); print(f"{n}: tune notes that stand out in the mix {hit}/{tot}; kick/bass overlap {100*ov:.0f} %")
    f, t, Z = stft(m[: 20 * SR], SR, nperseg=4096, noverlap=3072); a.pcolormesh(t, f, 20 * np.log10(np.abs(Z) + 1e-6), vmin=-95, vmax=-25, cmap="magma"); a.set_yscale("log"); a.set_ylim(40, 14000); a.axvline(J["drop_s"], c="c"); a.axvline(15, c="w", ls="--"); a.set_title(n)
F.tight_layout(); F.savefig(sys.argv[2], dpi=60)
