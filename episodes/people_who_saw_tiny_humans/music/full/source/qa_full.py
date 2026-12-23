"""python3 qa_full.py FULL.wav STEMS_DIR DEMO.wav BEATS.json : identity with the approved demo, loudness per bar, low end, tuning per written note, seam, mono, tone"""
import sys, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln, samp
from scipy.signal import butter, sosfiltfilt, resample_poly
F, ST, DEMO, BJ = sys.argv[1:5]; SR = 48000; y = sf.read(F)[0]; d = sf.read(DEMO)[0]; M = pyln.Meter(SR); B = 240 / 124; q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); c = json.load(open(BJ))
print("length %.4f s, %.1f LUFS, true peak %.2f, first bars per bar:" % (len(y) / SR, M.integrated_loudness(y), 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())))
n = int(8 * B * SR) - 2000; a, b = y[:n].mean(1), d[:n].mean(1); g = np.dot(a, b) / np.dot(b, b); print("bars 1-8 against the demo: gain %.2f dB, difference %.1f dB under it, correlation %.4f" % (20 * np.log10(g), q(b * g) - q(a - g * b), np.corrcoef(a, b)[0, 1]))
print("LUFS per bar:", " ".join("%d:%.1f" % (k + 1, M.integrated_loudness(y[int(k * B * SR):int((k + 1) * B * SR)])) for k in range(34)))
l = sosfiltfilt(butter(4, [40, 250], "band", fs=SR, output="sos"), y.mean(1)); u = B / 16; o = []
for k in (2, 3, 6, 8, 9, 10, 13, 16, 17, 18, 19, 20, 27, 28, 29, 32): e = np.array([q(l[int((k * 16 + s) * u * SR):int((k * 16 + s + .95) * u * SR)]) for s in range(12)]); o.append("%d:%.1f" % (k + 1, e[[2, 3, 6, 7, 10, 11]].mean() - e[[0, 4, 8]].mean()))
print("low end between the kicks (approved -1.5..-3.5):", " ".join(o))
st = {f[:-4]: sf.read(f"{ST}/{f}")[0].mean(1) for f in os.listdir(ST)}; bad = []
def tune(stem, lane, bars, off=0):
    e = []
    for z in c["notes"].get(lane, []):
        if z["bar"] not in bars or z["dur"] < .1: continue
        w = st[stem][int((z["t"] + .04) * SR):int((z["t"] + max(.12, min(z["dur"] * .7, .5))) * SR)]; w = np.pad(w, (0, max(0, 14000 - len(w)))); e.append((100 * (samp.f0_near(w, z["midi"] + off, 0, .5, .7) - z["midi"] - off), z["bar"], z["step"], z["midi"]))
    v = np.array([x[0] for x in e]); print("  %-6s %-8s n %3d median %+.0f c, beyond 40 c: %s" % (stem, lane, len(e), np.median(v) if len(v) else 0, [(x[1], x[2], x[3], int(x[0])) for x in e if abs(x[0]) > 40][:8]))
tune("bass", "bass", range(1, 35)); tune("pub", "lead", [9, 10, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 33, 34]); tune("shade", "lead", [11, 13], -24); tune("calm", "lead", [24, 25]); tune("flute", "lead", [24, 25]); tune("high", "counter", range(17, 31)); tune("vns", "lead", [15, 16, 17, 28, 30]); tune("stare", "lead", [27])
k = SR // 50; z = np.concatenate([y[-SR:], y[:SR]]); print("seam jump %.4f" % np.abs(z[SR] - z[SR - 1]).max(), "| mono loses %.1f LU" % (M.integrated_loudness(y) - M.integrated_loudness(np.repeat(y.mean(1, keepdims=True), 2, 1))))
print("stems LUFS:", " ".join(f"{k}:{M.integrated_loudness(np.stack([v, v], 1)):.0f}" for k, v in sorted(st.items(), key=lambda q: -np.mean(q[1] ** 2))))
