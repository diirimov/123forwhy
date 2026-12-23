"""python3 look.py a [b c]: numbers and a picture of a demo and its stems (render.py x --stems --tmp first)"""
import sys, os, json, importlib, warnings
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
import samp; warnings.filterwarnings("ignore")
TMP = os.environ.get("WMD_TMP", "/tmp/wmd"); SR = 48000; M = pyln.Meter(SR); q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); band = lambda m, lo, hi: sosfiltfilt(butter(4, [lo, min(hi, 23000)], "band", fs=SR, output="sos"), m, axis=0)


def heard(y):
    import onnxruntime as ort
    m = resample_poly(y.mean(1), 147, 320).astype(np.float32); s = ort.InferenceSession(os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx"), providers=["CPUExecutionProvider"]); L = 43844; hop = L - 30 * 256; m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); out = []
    for i in range(0, len(m) - L + 1, hop): r = s.run(None, {s.get_inputs()[0].name: m[i:i + L][None, :, None]}); z = max([v[0] for v in r if v.shape[-1] == 88], key=lambda q: q.sum()); out.append(z[15:-15])
    return np.concatenate(out)


def go(x, pic=True):
    m = importlib.import_module(f"song_{x}"); n = m.NAME; p = f"{TMP}/{n}.wav"; p = p if os.path.exists(p) else f"../{n}.wav"; c = json.load(open(f"{os.path.dirname(p)}/cues/{n}_BEATS.json")); y, _ = sf.read(p); mo = y.mean(1); st = {f[:-4]: sf.read(f"{TMP}/stems/{n}/{f}")[0] for f in sorted(os.listdir(f"{TMP}/stems/{n}"))}
    mix = sum(st.values()); g0 = -12.5 - M.integrated_loudness(mix); u = 15 / m.BPM; o0 = c["first_downbeat"]
    b = np.array([q(band(mo, f / 2 ** .5, f * 2 ** .5)) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); print(f"== {n}: {M.integrated_loudness(y):.1f} LUFS, TP {20*np.log10(np.abs(resample_poly(y,4,1,axis=0)).max()):.2f}, crest {20*np.log10(np.abs(mo).max())-q(mo):.1f}, side {q((y[:,0]-y[:,1])/2)-q(mo):.1f}"); print("   octaves 63..8k:", " ".join("%.0f" % v for v in b - b.max()), "  (charts 0 -2 -6 -9 -12 -15 -18 -22)")
    bars = [(o0 + k * 16 * u) for k in range(int((15 - o0) / (16 * u)) + 1)]; print("   per bar LUFS", " ".join("%.1f" % M.integrated_loudness(y[int(a * SR):int(min(a + 16 * u, 15) * SR)]) for a in bars if 15 - a > .5))
    print("   stems LUFS:", " ".join(f"{k}:{M.integrated_loudness(v)+g0:.1f}" for k, v in sorted(st.items(), key=lambda z: -M.integrated_loudness(z[1])) if np.isfinite(M.integrated_loudness(v))))
    low = band(mo, 40, 250); a = c["full_groove"]; e = np.array([[q(low[int((a + (r * 16 + k) * u) * SR):int((a + (r * 16 + k + .95) * u) * SR)]) for k in range(16)] for r in range(3)]).mean(0); off = e[[2, 3, 6, 7, 10, 11, 14, 15]].mean() - e[[0, 4, 8, 12]].mean(); print("   low end per 16th:", " ".join("%.0f" % v for v in e - e.max()), "| off_gap %.1f (refs -1.5..-3.5)" % off)
    L = sum(st[k] for k in m.LEADS if k in st); R = mix - L; ln = c["notes"]["lead"]; w = lambda s, z: q(band(s, 350, 4500)[int(z["t"] * SR):int((z["t"] + min(z["dur"], .4)) * SR)].mean(1)); L_, R_ = band(L, 350, 4500).mean(1), band(R, 350, 4500).mean(1); d = [q(L_[int(z["t"] * SR):int((z["t"] + z["dur"]) * SR)]) - q(R_[int(z["t"] * SR):int((z["t"] + z["dur"]) * SR)]) for z in ln]; print("   lead over band 350-4.5k: median %.1f dB, worst %.1f at %.2f s" % (np.median(d), min(d), ln[int(np.argmin(d))]["t"]))
    for lay, tr in m.PARTS:
        if lay not in c["notes"] or tr not in st: continue
        er = []
        for z in c["notes"][lay]:
            if z["dur"] < .1: continue
            s = st[tr].mean(1)[int((z["t"] + .03) * SR): int((z["t"] + max(.1, min(z["dur"] * .7, .5))) * SR)]; s = np.pad(s, (0, max(0, 14000 - len(s)))); er.append((100 * (samp.f0_near(s, z["midi"], 0, .5, .7) - z["midi"]), z))
        w_ = [100 * v for v in ()]; print(f"   {lay} on {tr}: median {np.median([v for v, _ in er]):+.0f} c, beyond 45 c: {sum(abs(v) > 45 for v, _ in er)}/{len(er)}", [(z["t"], z["midi"], int(v)) for v, z in er if abs(v) > 45][:5])
    A = heard(y); fr = 22050 / 256; hit = 0; top = 0; miss = []
    for z in ln:
        i0 = int((z["t"] + .02) * fr); w = A[i0:i0 + max(3, int(min(z["dur"], .25) * fr))].max(0); k = z["midi"] - 21; v = max(w[k], w[k - 12], w[k + 12]); hit += v > .3; top += v >= w[60 - 21:].max() - .05
        if v <= .3: miss.append(z["t"])
    print("   stranger's ear: hears %.0f %% of the tune in the mix, loudest pitch %.0f %%; misses at" % (100 * hit / len(ln), 100 * top / len(ln)), miss[:12])
    if pic:
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt, librosa
        f, ax = plt.subplots(2, 1, figsize=(20, 10), gridspec_kw=dict(height_ratios=[3, 1])); C = librosa.amplitude_to_db(np.abs(librosa.cqt(resample_poly(mo, 1, 2), sr=24000, hop_length=240, fmin=32.7, n_bins=96 * 3 - 36, bins_per_octave=36)), ref=np.max); ax[0].imshow(C, origin="lower", aspect="auto", vmin=-55, vmax=0, extent=[0, 15, 24, 24 + C.shape[0] / 3], cmap="magma")
        for z in ln: ax[0].plot([z["t"], z["t"] + z["dur"]], [z["midi"]] * 2, "c", lw=1)
        for a in bars: ax[0].axvline(a, color="w", lw=.5)
        t = np.arange(0, len(mo), 480) / SR; ax[1].plot(t, [np.abs(mo[i:i + 480]).max() for i in range(0, len(mo), 480)], lw=.6); ax[1].set_xlim(0, 15); plt.tight_layout(); plt.savefig(f"{TMP}/{n}.png", dpi=60)


if __name__ == "__main__":
    for x in sys.argv[1:]: go(x)
