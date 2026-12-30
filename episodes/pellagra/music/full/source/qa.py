"""python3 qa.py DIR: measures the finished previews: format, silence before the drop, how exactly the drop sits, clicks, clipping, low end in mono, level steadiness, and how well the tune stands out of the band"""
import sys, glob, json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
D = sys.argv[1]; dB = lambda x: 20 * np.log10(np.maximum(x, 1e-9))
bp = lambda x, a, b, sr: sosfiltfilt(butter(4, [a, b], "band", fs=sr, output="sos"), x, axis=0)
rms = lambda x: np.sqrt(np.mean(x ** 2))
for p in sorted(glob.glob(D + "/PELLAGRA_V?_*.wav")):
    if "MUSIC_ONLY" in p: continue
    n = os.path.basename(p)[:-4]; y, sr = sf.read(p); mu, _ = sf.read(p.replace(".wav", "_MUSIC_ONLY.wav")); J = json.load(open(f"{D}/cues/{n}_BEATMAP.json")); d = J["drop_s"]; M = pyln.Meter(sr); i = sf.info(p)
    print(f"\n{n}: {i.samplerate} Hz {i.subtype} {i.channels} ch, {len(y)} samples = {len(y) / sr:.3f} s; {J['bpm']} BPM; drop {d:.3f} s; voice {J['narrator']['start']}-{J['narrator']['end']} s")
    print("  true peak %.2f dBTP, samples at full scale %d; whole %.1f LUFS, drop %.1f, music under the voice %.1f, voice above it %.1f LU" % (dB(np.abs(resample_poly(y, 4, 1, axis=0)).max()), (np.abs(y) > .999).sum(), M.integrated_loudness(y), M.integrated_loudness(y[int(d * sr):]), M.integrated_loudness(mu[:int(d * sr)]), M.integrated_loudness(y[:int(d * sr)] - mu[:int(d * sr)]) - M.integrated_loudness(mu[:int(d * sr)])))
    w = int(.02 * sr); e = dB(np.array([rms(mu[k:k + w]) for k in range(0, len(mu) - w, w)])); a = int((d - .5) / .02); b = int(d / .02); print("  music level, 20 ms steps: first 0.1 s %.0f dB, quietest in the half second before the drop %.0f dB, first 0.1 s of the drop %.0f dB; quietest 0.1 s of the drop %.0f dB" % (e[:5].mean(), e[a:b].min(), e[b:b + 5].mean(), min(e[k:k + 5].mean() for k in range(b, len(e) - 5))))
    lo = np.abs(bp(mu.mean(1), 35, 110, sr)); g = np.convolve(lo, np.ones(240) / 240, "same"); off = [];
    for t in J["kicks"]:
        if t + .1 < 15: k = int((t - .03) * sr); q = np.abs(bp(mu[max(k - 4000, 0):k + 8000].mean(1), 1500, 6000, sr))[4000:4000 + int(.08 * sr)]; off.append((np.argmax(q > .35 * q.max()) / sr - .03) * 1000)
    print("  attack against the kick grid: median %.1f ms, worst %.1f ms (%d kicks)" % (np.median(off), max(off, key=abs), len(off)))
    h = np.abs(np.diff(y.mean(1), 2)); z = h / (np.convolve(h, np.ones(2400) / 2400, "same") + 1e-4); ks = np.where((z > 60) & (h > .15))[0]; print("  isolated sample jumps (clicks): %d" % len(ks), ["%.3f" % (k / sr) for k in ks[:6]])
    s = (y[:, 0] - y[:, 1]) / 2; m = y.mean(1); print("  under 120 Hz side/mid %.0f dB; mono loses %.2f LU" % (dB(rms(bp(s, 25, 110, sr)) / rms(bp(m, 25, 110, sr))), M.integrated_loudness(y) - M.integrated_loudness(np.stack([m, m], 1))))
    H = [dB(rms(y[int((d + k * .5) * sr):int((d + k * .5 + .5) * sr)])) for k in range(int((15 - d) / .5))]; print("  half seconds of the drop: %.1f to %.1f dB, last half second %.1f dB" % (min(H), max(H), dB(rms(y[-sr // 2:]))))
    st = {os.path.basename(q)[:-5]: sf.read(q)[0].mean(1) for q in glob.glob(f"{D}/stems/{n}/*.flac")}; lead = {"1": ("07", "09"), "2": ("07", "10"), "3": ("11", "12")}[n[10]]; L = sum(x for k, x in st.items() if k[:2] in lead); R = sum(x for k, x in st.items() if k[:2] not in lead and "narr" not in k); w = slice(int(d * sr), 15 * sr); print("  tune against the rest of the band, dB:", " ".join("%d-%d Hz %+.0f" % (a, b, dB(rms(bp(L, a, b, sr)[w]) / rms(bp(R, a, b, sr)[w]))) for a, b in ((200, 500), (500, 1000), (1000, 2000), (2000, 4000))))
