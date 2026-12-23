"""python3 qa_full.py STEMS_DIR : opening vs the approved preview, loudness per bar, stem balance per section, pitch, clicks."""
import sys, json, glob, os
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; M = pyln.Meter(SR); db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-18)
y = sf.read(H + "/../47_RONIN_MUSIC_FINAL.wav")[0]; p = sf.read(H + "/../../hooks/47_RONIN_V2_THE_MARCH_OF_47.wav")[0]; J = json.load(open(H + "/../47_RONIN_MUSIC_FINAL_BEATMAP.json")); bar = J["bar_s"]
n = int(13.85 * SR); a, b = y[:n], p[:n]; g = (a * b).sum() / (b * b).sum(); print(f"len {len(y)/SR:.3f}  LUFS {M.integrated_loudness(y):.2f}  TP {db(np.abs(signal.resample_poly(y,4,1,axis=0)).max()):.2f}  clipped {(np.abs(y)>=.999).sum()}")
print(f"0-13.85 s vs preview: correlation {np.corrcoef(a.ravel(), b.ravel())[0,1]:.4f}, gain {db(abs(g)):+.2f} dB, residual {db(rms(a-g*b)/rms(a)):.1f} dB")
print("LUFS/bar", " ".join(f"{i+1}:{M.integrated_loudness(y[int(i*bar*SR):int((i+1)*bar*SR)]):.1f}" for i in range(34)))
st = {os.path.basename(f)[:-4]: sf.read(f)[0] for f in glob.glob(sys.argv[1] + "/*.wav")}; pm = st.pop("premaster"); secs = J["sections"] + [dict(t=60., name="end")]
for i in range(len(secs) - 1):
    q = slice(int(secs[i]["t"] * SR), int(secs[i + 1]["t"] * SR)); T = db(rms(pm[q])); print(f"{secs[i]['name']:12s}", " ".join(f"{k}:{db(rms(x[q]))-T:.0f}" for k, x in sorted(st.items(), key=lambda z: -rms(z[1][q])) if rms(x[q]) > 1e-5))
bd = lambda x: signal.sosfiltfilt(signal.butter(4, [500, 5000], "band", fs=SR, output="sos"), x.mean(1))
def f0(w, m):
    Y = np.abs(np.fft.rfft(w * np.hanning(len(w)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); c = np.arange(-1.6, 1.6, .02); return 100 * c[np.argmax([sum(np.interp(k * 440 * 2 ** ((m + x - 69) / 12), f, Y) / k ** .5 for k in range(1, 6)) for x in c])]
for k in ("lead", "runs", "flute"):
    X, Rr = bd(st[k]), bd(pm - st[k]); o = {}; off = []
    for q in J["notes"][k]:
        i, j = int((q["t"] + .004) * SR), int((q["t"] + min(q["dur"], .16)) * SR); sec = [z["name"] for z in secs if z["t"] <= q["t"] + .01][-1]; o.setdefault(sec, []).append(db(rms(X[i:j])) - db(rms(Rr[i:j])))
        i2 = int((q["t"] + min(.09, q["dur"] * .4)) * SR); j2 = int((q["t"] + min(q["dur"], .3)) * SR)
        if j2 - i2 > 2000: c = f0(st[k].mean(1)[i2:j2], q["midi"]); off.append((abs(c), round(q["t"], 2), q["midi"], round(float(c))))
    print(k, "vs rest dB", {z: round(float(np.median(v)), 1) for z, v in o.items()}, "median cents", np.median([c[0] for c in off]), "off>35", [c[1:] for c in off if c[0] > 35][:10])
