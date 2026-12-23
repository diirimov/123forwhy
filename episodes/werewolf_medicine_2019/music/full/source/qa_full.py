"""python3 qa_full.py : section loudness, low end between the kicks, lead clarity, intonation, note recognition, for the full track (render.py full --stems --tmp first)"""
import os, sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln, warnings
from scipy.signal import resample_poly
import samp, song_full as m, look as K; warnings.filterwarnings("ignore")
T = os.environ.get("WMD_TMP", "/tmp/wmd"); SR = 48000; M = K.M; q = K.q; p = f"{T}/{m.NAME}.wav" if len(sys.argv) < 2 else sys.argv[1]; y, _ = sf.read(p); c = json.load(open(f"{T}/cues/{m.NAME}_BEATS.json")); st = {f[:-4]: sf.read(f"{T}/stems/{m.NAME}/{f}")[0] for f in sorted(os.listdir(f"{T}/stems/{m.NAME}"))}; u = 15 / m.BPM; bar = 16 * u; mo = y.mean(1)
print("%.2f LUFS, true peak %.2f, %d frames, first/last sample %.4f %.4f" % (M.integrated_loudness(y), 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()), len(y), abs(y[0]).max(), abs(y[-1]).max()))
low = K.band(mo, 40, 250); L = sum(st[k] for k in m.LEADS if k in st); R = sum(st.values()) - L; L_, R_ = K.band(L, 350, 4500).mean(1), K.band(R, 350, 4500).mean(1); A = K.heard(y); fr = 22050 / 256
for nm, a, b in (("demo 1-2", 0, 2), ("demo 3-7", 2, 7), ("verse 8-11", 7, 11), ("chorus 12-15", 11, 15), ("bridge 16-19", 15, 19), ("break 20-21", 19, 21), ("drop 22-27", 21, 27), ("major 28-31", 27, 31)):
    s = slice(int(a * bar * SR), int(b * bar * SR)); e = np.array([[q(low[int((r * 16 + k) * u * SR):int((r * 16 + k + .95) * u * SR)]) for k in range(16)] for r in range(a, b)]); off = np.median(e[:, [2, 3, 6, 7, 10, 11, 14, 15]].mean(1) - e[:, [0, 4, 8, 12]].mean(1)); ln = [z for z in c["notes"]["lead"] if a * bar - .01 <= z["t"] < b * bar - .01]; d = [q(L_[int(z["t"] * SR):int((z["t"] + z["dur"]) * SR)]) - q(R_[int(z["t"] * SR):int((z["t"] + z["dur"]) * SR)]) for z in ln]; hit = 0
    for z in ln: i0 = int((z["t"] + .02) * fr); w = A[i0:i0 + max(3, int(min(z["dur"], .25) * fr))].max(0); k = z["midi"] - 21; hit += max(w[k], w[k - 12], w[k + 12]) > .3
    print("%-13s %.1f LUFS | off_gap %.1f | tune over band %+.1f dB (worst %+.1f) | heard %d/%d" % (nm, M.integrated_loudness(y[s]), off, np.median(d), min(d), hit, len(ln)))
for lay, tr in m.PARTS:
    er = []
    for z in c["notes"][lay]:
        if z["dur"] < .1: continue
        s = st[tr].mean(1)[int((z["t"] + .03) * SR): int((z["t"] + max(.1, min(z["dur"] * .7, .5))) * SR)]; s = np.pad(s, (0, max(0, 14000 - len(s)))); er.append((100 * (samp.f0_near(s, z["midi"], 0, .5, .7) - z["midi"]), z))
    print(f"{lay}: median {np.median([v for v, _ in er]):+.0f} c, beyond 45 c {sum(abs(v) > 45 for v, _ in er)}/{len(er)}", [(z["bar"], z["step"], z["midi"], int(v)) for v, z in er if abs(v) > 45][:6])
print("stems re kick:", " ".join(f"{k}:{M.integrated_loudness(v) - M.integrated_loudness(st['kick']):+.0f}" for k, v in st.items() if np.isfinite(M.integrated_loudness(v))))
