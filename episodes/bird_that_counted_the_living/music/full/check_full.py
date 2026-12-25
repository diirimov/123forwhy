"""python3 check_full.py: loudness per bar, balance per section, peak, semitone clashes of the new bars, seam of the loop. Reads $CENSUS_TMP"""
import sys, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + "/../demos_abc/source"); from scipy.signal import butter, sosfiltfilt, resample_poly
T = os.environ["CENSUS_TMP"]; N = "BIRD_FULL_SOUNDTRACK_67S"; y, SR = sf.read(f"{T}/{N}.wav"); J = json.load(open(f"{T}/{N}_BEATS.json")); M = pyln.Meter(SR); B = 240 / J["bpm"]; six = B / 16; L = M.integrated_loudness; q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9)
band = lambda m, a, b: sosfiltfilt(butter(4, [a, b], "band", fs=SR, output="sos"), m); mo = y.mean(1); bar = lambda b: slice(int(b * B * SR), int((b + 1) * B * SR))
print("%.3f s, %.1f LUFS, true peak %.2f" % (len(y) / SR, L(y), 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()))); print("per bar", " ".join("%d:%.1f" % (b + 1, L(y[bar(b)])) for b in range(39)))
F = (63, 125, 250, 500, 1000, 2000, 4000, 8000); O = [band(mo, f / 2 ** .5, min(f * 2 ** .5, 20000)) for f in F]; lb = band(mo, 40, 250)
for s in J["sections"]:
    a, z = int(s["t0"] * SR), int(s["t1"] * SR); o = np.array([q(x[a:z]) for x in O]); e = np.array([[np.mean(lb[int((r * 16 + k) * six * SR):int((r * 16 + k + .95) * six * SR)] ** 2) for k in range(16)] for r in range(s["bars"][0] - 1, s["bars"][1])]).mean(0); print("%-14s %5.2f-%5.2f %.1f LUFS  oct %s  low between kicks %.1f" % (s["name"], s["t0"], s["t1"], L(y[a:z]), " ".join("%.0f" % v for v in o - o.max()), 10 * np.log10(np.mean(e[[2, 3, 6, 7, 10, 11, 14]]) / np.mean(e[[0, 4, 8]]))))
NM = "C C# D Eb E F F# G Ab A Bb B".split(); W = [(k, z["t"], z["t"] + z["dur"], z["midi"], z["bar"], z["step"]) for k, l in J["notes"].items() if k not in ("kick", "snare", "doom", "echo") for z in l if z["bar"] > 16]
for i, a in enumerate(W):
    for b in W[i + 1:]:
        w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3])
        if a[0] != b[0] and w > six * 1.2 and iv in (1, 13) or (a[0] != b[0] and "bass" in (a[0], b[0]) and iv % 12 in (1, 11) and w > six * 1.6): print("   rub bar %d: %s %s at %g / %s %s at %g (%.1f steps)" % (a[4], a[0], NM[a[3] % 12], a[5], b[0], NM[b[3] % 12], b[5], w / six))
print("loop: last 0.3 s %.1f dB, first 0.1 s %.1f dB" % (q(mo[-int(.3 * SR):]), q(mo[:int(.1 * SR)])))
