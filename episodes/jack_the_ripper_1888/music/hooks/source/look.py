"""python3 look.py 1 2 3 : numbers and a picture of each preview and its stems (render.py N --stems --tmp first). Measurements, not a listening test."""
import sys, os, json, importlib, warnings
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
import samp; from render import MOD, TMP; warnings.filterwarnings("ignore")
SR = 48000; M = pyln.Meter(SR); q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); band = lambda m, lo, hi: sosfiltfilt(butter(4, [lo, min(hi, 23000)], "band", fs=SR, output="sos"), m, axis=0)
def lk(z):
    try: return M.integrated_loudness(z)
    except Exception: return -99.


def go(x, pic=True):
    m = importlib.import_module(MOD[x]); n = m.NAME; p = f"{TMP}/{n}.wav"; c = json.load(open(f"{TMP}/cues/{n}_BEATS.json")); y, _ = sf.read(p); mo = y.mean(1); st = {f[:-4]: sf.read(f"{TMP}/stems/{n}/{f}")[0] for f in sorted(os.listdir(f"{TMP}/stems/{n}"))}
    mix = sum(st.values()); L0 = lk(y); g0 = L0 - lk(mix); u = 15 / m.BPM; B = 16 * u
    b = np.array([q(band(mo, f / 2 ** .5, f * 2 ** .5)) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); print(f"== {n}: {L0:.1f} LUFS, TP {20*np.log10(np.abs(resample_poly(y,4,1,axis=0)).max()):.2f}, crest {20*np.log10(np.abs(mo).max())-q(mo):.1f}, side {q((y[:,0]-y[:,1])/2)-q(mo):.1f}, mono loss {L0-lk(np.stack([mo,mo],1)):.1f}, phone>350 {lk(band(y,350,9000))-L0:.1f}")
    print("   octaves 63..8k:", " ".join("%.0f" % v for v in b - b.max()), "  (approved: 0 -5 -10 -9 -9 -12 -16 -21)")
    print("   per bar LUFS", " ".join("%.1f" % lk(y[int(k * B * SR):int((k + 1) * B * SR)]) for k in range(8)), "| 0-1 s %.1f" % lk(y[:SR]))
    print("   stems LUFS:", " ".join(f"{k}:{v:.1f}" for k, v in sorted(((k, lk(v) + g0) for k, v in st.items()), key=lambda z: -z[1])))
    low = band(mo, 40, 250)
    for nm, r in (("bars 1-3", (0, 1, 2)), ("bars 5-7", (4, 5, 6))):
        e = np.array([[q(low[int(((r_ * 16 + k) * u) * SR):int(((r_ * 16 + k + .95) * u) * SR)]) for k in range(16)] for r_ in r]).mean(0); off = e[[2, 3, 6, 7, 10, 11, 14, 15]].mean() - e[[0, 4, 8, 12]].mean(); print(f"   low end per 16th {nm}:", " ".join("%.0f" % v for v in e - e.max()), "| off_gap %.1f (approved -1.5..-3.5)" % off)
    import librosa
    o = librosa.onset.onset_strength(y=librosa.resample(mo, orig_sr=SR, target_sr=22050), sr=22050, hop_length=256); fr = 22050 / 256; oo = o - o.mean(); ac = lambda s: float(np.dot(oo[:-int(round(s * fr))], oo[int(round(s * fr)):]) / np.dot(oo, oo)); bt = 4 * u; print("   beat pulse %.2f (approved .59-.83)  bar pulse %.2f (.65-.87)" % (max(ac(bt + d) for d in np.linspace(-.02, .02, 9)), max(ac(4 * bt + d) for d in np.linspace(-.03, .03, 9))))
    L = sum(st[k] for k in m.LEADS if k in st); R = mix - L; ln = [z for z in c["notes"]["lead"] if z["t"] < 14.9]; w0, w1 = band(L, 350, 5000).mean(1), band(R, 350, 5000).mean(1); s_ = lambda w, z: q(w[int(z["t"] * SR):int((z["t"] + max(z["dur"], .06)) * SR)]); d = [s_(w0, z) - s_(w1, z) for z in ln]; print("   lead over band 350-5k: median %+.1f dB, worst %+.1f at %.2f s" % (np.median(d), min(d), ln[int(np.argmin(d))]["t"]))
    for lay, tr in m.PARTS:
        if lay not in c["notes"] or tr not in st: continue
        er = []
        for z in c["notes"][lay]:
            if z["dur"] < .08 or z["t"] > 14.8: continue
            a = z["t"] + min(.05, z["dur"] * .4); s = st[tr].mean(1)[int(a * SR): int((z["t"] + min(z["dur"], .5)) * SR)]; s = np.pad(s, (0, max(0, 16000 - len(s)))); er.append((100 * (samp.f0_near(s, z["midi"], 0, .33, .9) - z["midi"]), z))
        if er: print(f"   {lay} on {tr}: median {np.median([v for v, _ in er]):+.0f} c, beyond 45 c: {sum(abs(v) > 45 for v, _ in er)}/{len(er)}", [(z["bar"], z["step"], int(v)) for v, z in er if abs(v) > 45][:10])
    if pic:
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
        f, ax = plt.subplots(2, 1, figsize=(20, 10), gridspec_kw=dict(height_ratios=[3, 1])); Q = librosa.amplitude_to_db(np.abs(librosa.cqt(resample_poly(mo, 1, 2), sr=24000, hop_length=240, fmin=32.7, n_bins=96 * 3 - 36, bins_per_octave=36)), ref=np.max); ax[0].imshow(Q, origin="lower", aspect="auto", vmin=-55, vmax=0, extent=[0, 15, 24, 24 + Q.shape[0] / 3], cmap="magma")
        for z in ln: ax[0].plot([z["t"], z["t"] + z["dur"]], [z["midi"]] * 2, "c", lw=1)
        [ax[0].axvline(k * B, color="w", lw=.5) for k in range(9)]; t = np.arange(0, len(mo), 480) / SR; ax[1].plot(t, [np.abs(mo[i:i + 480]).max() for i in range(0, len(mo), 480)], lw=.6); ax[1].set_xlim(0, 15); plt.tight_layout(); plt.savefig(f"{TMP}/{n}.png", dpi=60)


if __name__ == "__main__": [go(x) for x in sys.argv[1:]]
