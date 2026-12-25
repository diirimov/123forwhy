"""python3 look.py v1 [--pic]: numbers of a finished piece and its stems (render.py x --stems --tmp first): balance, groove, tune against band, tuning, holes, the joint at 15 s"""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
import samp
TMP = os.environ.get("CENSUS_TMP", "/tmp/census"); SR = 48000; M = pyln.Meter(SR); L_ = M.integrated_loudness
q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9)
def band(m, lo=None, hi=None): return sosfiltfilt(butter(4, [lo, min(hi, 23000)] if lo and hi else lo or hi, "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), m, axis=0)
REF = {"Jack": (0, -5, -9, -9, -11, -14, -16, -19), "Kuru": (0, -4, -13, -12, -11, -16, -19, -25), "Syph": (0, -4, -10, -11, -8, -12, -17, -20), "Burn": (0, -6, -10, -7, -5, -11, -16, -21), "Dance": (0, -6, -13, -12, -16, -17, -19, -21)}


def go(x, pic=False):
    m = importlib.import_module(f"song_{x}"); n = m.NAME; p = f"{TMP}/continuous/{n}_CONTINUOUS.wav"; c = json.load(open(f"{TMP}/cues/{n}_BEATS.json")); y, _ = sf.read(p); T0 = m.UP * 60 / m.BPM; I0 = int(T0 * SR); full = y; y = y[I0:]; mo = y.mean(1); sd = (y[:, 0] - y[:, 1]) / 2; B = 240 / m.BPM; nb = int(len(y) / SR / B + .01)
    st = {f[:-4]: sf.read(f"{TMP}/stems/{n}/{f}", dtype="float32")[0][I0:] for f in sorted(os.listdir(f"{TMP}/stems/{n}"))}; mix = sum(st.values()); g0 = -12.5 - L_(mix)
    print(f"== {n}: {len(y)/SR:.3f} s, {L_(y):.1f} LUFS, TP {20*np.log10(np.abs(resample_poly(y,4,1,axis=0)).max()):.2f}, crest {20*np.log10(np.abs(mo).max())-q(mo):.1f}, side {q(sd)-q(mo):.1f} (>300 Hz {q(band(sd,300))-q(band(mo,300)):.1f}), mono {L_(np.stack([mo,mo],1))-L_(y):+.2f}, phone {L_(band(y,350))-L_(y):.1f}, 3-8k {q(band(mo,3000,8000))-q(mo):.1f}")
    lo_ = band(full.mean(1), None, 110); bt = 60 / m.BPM; print("   opening: LUFS under the voice %.1f, breath %.1f, first two beats of the drop %.1f | below 110 Hz %.0f / %.0f / %.0f dB" % (L_(full[:int((T0 - bt) * SR)]), L_(full[int((T0 - bt) * SR):I0]), L_(full[I0:I0 + int(2 * bt * SR)]), q(lo_[:int((T0 - bt) * SR)]), q(lo_[int((T0 - bt) * SR):I0]), q(lo_[I0:I0 + int(2 * bt * SR)])))
    b = np.array([q(band(mo, f / 2 ** .5, f * 2 ** .5)) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); print("   octaves 63..8k:", " ".join("%.0f" % v for v in b - b.max()), "| refs", "  ".join(k + " " + " ".join("%d" % v for v in r) for k, r in REF.items()))
    print("   per bar LUFS", " ".join("%d:%.1f" % (k, L_(y[int(k * B * SR):int((k + 1) * B * SR)])) for k in range(nb)))
    print("   stems LUFS:", " ".join(f"{k}:{L_(v)+g0:.1f}" for k, v in sorted(st.items(), key=lambda z: -L_(z[1])) if np.isfinite(L_(v))))
    lowb = band(mo, 40, 250); six = B / 16
    for a, z, nm in m.CHECK:
        e = np.array([[np.mean(lowb[int((r * 16 + k) * six * SR):int((r * 16 + k + .95) * six * SR)] ** 2) for k in range(16)] for r in range(a, z)]).mean(0); e = 10 * np.log10(e); on = 10 * np.log10(np.mean(10 ** (e[[0, 4, 8, 12]] / 10))); of = 10 * np.log10(np.mean(10 ** (e[[2, 3, 6, 7, 10, 11, 14, 15]] / 10)))
        seg = slice(int(a * B * SR), int(z * B * SR)); L = sum(st[k][seg] for k in m.LEADS if k in st); R = mix[seg] - L; l1, r1 = band(L, 350, 4500).mean(1), band(R, 350, 4500).mean(1); d = []
        for z_ in [w for k in m.TUNES for w in c["notes"].get(k, [])]:
            i, j = int((z_["t"] - T0) * SR) - seg.start, int((z_["t"] - T0 + min(z_["dur"], .4)) * SR) - seg.start
            if i >= 0 and j < len(l1): d.append(q(l1[i:j]) - q(r1[i:j]))
        o = np.array([q(band(mo[seg], f / 2 ** .5, f * 2 ** .5)) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)])
        print(f"   {nm:14s} bars {a}-{z-1}: {L_(y[seg]):.1f} LUFS | off_gap {of-on:+.1f} | lead over band {np.median(d) if d else 0:+.1f} (worst tenth {np.percentile(d,10) if d else 0:+.1f}) | oct", " ".join("%.0f" % v for v in o - o.max()), "| 16ths", " ".join("%.0f" % v for v in e - e.max()))
    w = int(.1 * SR); r = np.array([q(mo[i:i + w]) for i in range(0, len(mo) - w, w // 2)]); md = np.median(r); k = np.argsort(r[: int((15. - T0) / .05)])[:5]; print("   quietest 0.1 s in the preview: ", ", ".join("%.2f s %.1f dB" % (T0 + i * .05, r[i] - md) for i in sorted(k)), "| around 15 s:", " ".join("%.1f" % (q(mo[int((t - T0) * SR):int((t - T0 + B / 4) * SR)]) - md) for t in np.arange(13, 17.2, B / 4)))
    for lay, tr in m.PARTS:
        er = []
        for z in c["notes"].get(lay, []):
            if z["dur"] < .09 or z["t"] < T0: continue
            s = st[tr].mean(1)[max(int((z["t"] - T0 + .03) * SR), 0): max(int((z["t"] - T0 + max(.1, min(z["dur"] * .7, .5))) * SR), 0)].astype(float); s = np.pad(s, (0, max(0, 14000 - len(s)))); er.append((100 * (samp.f0_near(s, z["midi"], 0, .5, .7) - z["midi"]), z))
        if er: print(f"   tuning {lay} on {tr}: median {np.median([v for v, _ in er]):+.0f} c, beyond 40 c: {sum(abs(v) > 40 for v, _ in er)}/{len(er)}", [(z["bar"], z["step"], z["midi"], int(v)) for v, z in er if abs(v) > 40][:6])
    import librosa
    o = librosa.onset.onset_strength(y=resample_poly(mo, 1, 2), sr=24000, hop_length=128, aggregate=np.median); o = o - o.mean(); a = np.correlate(o, o, "full")[len(o) - 1:]; a /= a[0]; pk = lambda u: a[int(round(u * B / 4 * 24000 / 128)) - 2: int(round(u * B / 4 * 24000 / 128)) + 3].max(); print("   pulse at 1/2/4 beats %.2f/%.2f/%.2f (approved tracks .6 to .9)" % (pk(1), pk(2), pk(4)))
    if pic:
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
        f, ax = plt.subplots(2, 1, figsize=(24, 11), gridspec_kw=dict(height_ratios=[3, 1])); C = librosa.amplitude_to_db(np.abs(librosa.cqt(resample_poly(mo, 1, 2), sr=24000, hop_length=512, fmin=32.7, n_bins=96 * 3 - 36, bins_per_octave=36)), ref=np.max); ax[0].imshow(C, origin="lower", aspect="auto", vmin=-55, vmax=0, extent=[0, len(mo) / SR, 24, 24 + C.shape[0] / 3], cmap="magma")
        [ax[0].axvline(k * B, color="w", lw=.4) for k in range(nb + 1)]; t = np.arange(0, len(mo), 480) / SR; ax[1].plot(t, [np.abs(mo[i:i + 480]).max() for i in range(0, len(mo), 480)], lw=.6); ax[1].set_xlim(0, len(mo) / SR); plt.tight_layout(); plt.savefig(f"{TMP}/{n}.png", dpi=55)


if __name__ == "__main__": [go(x, "--pic" in sys.argv) for x in sys.argv[1:] if x[0] != "-"]
