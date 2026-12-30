"""python3 energy.py [DIR] : loudness of every section, of every 5 s window and of every bar, against the first drop; level steps at the section borders; holes (the quietest half beats); the seam at 60 s; with bus_*.npy (render.py --buses) also who plays how loud where"""
import sys, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln, warnings
from scipy.signal import resample_poly, butter, sosfiltfilt
warnings.filterwarnings("ignore"); H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else H + "/.."; SR = 48000; N_ = "AACHEN_FULL_SOUNDTRACK_V2"; b = 60 / 134
y = sf.read(f"{D}/{N_}.wav")[0]; J = json.load(open(f"{D}/cues/AACHEN_FULL_BEATMAP.json")); M = pyln.Meter(SR); L = lambda x: M.integrated_loudness(x) if len(x) > .42 * SR else float("nan"); db = lambda v: 20 * np.log10(np.maximum(v, 1e-9)); r = lambda x: np.sqrt((x ** 2).mean()); cut = lambda a, e, x=y: x[int(round(a * SR)):int(round(e * SR))]
low = sosfiltfilt(butter(4, 120, "low", fs=SR, output="sos"), y.mean(1)); air = sosfiltfilt(butter(4, 4000, "high", fs=SR, output="sos"), y.mean(1)); drop = L(cut(7 * b, 35 * b))
print("whole %.2f LUFS, true peak %.2f dB, samples %s; first drop (beats 7-35) %.2f LUFS" % (L(y), db(np.abs(resample_poly(y, 4, 1, axis=0)).max()), y.shape, drop))
for s in J["sections"]:
    a, e = s["start"], s["end"]; x = cut(a, e); sd = (x[:, 0] - x[:, 1]) / 2; md = x.mean(1); print("  %-34s %6.2f-%6.2f s  %6.1f LUFS (%+.1f)  under 120 Hz %.1f  over 4 kHz %.1f  width %.1f dB" % (s["name"], a, e, L(x), L(x) - drop, db(r(cut(a, e, low))), db(r(cut(a, e, air))), db(r(sd)) - db(r(md))))
print("5 s windows (every 2.5 s), against the first drop:", " ".join("%g:%+.1f" % (t, L(cut(t, t + 5)) - drop) for t in np.arange(2.5, 55.1, 2.5)))
print("bars:", " ".join("%d:%+.1f" % (k, L(cut((7 + 4 * k) * b, (11 + 4 * k) * b)) - drop) for k in range(31)))
h = [(db(r(cut(k * b / 2, (k + 1) * b / 2))), k / 2) for k in range(268)]; print("quietest half beats:", " ".join("beat %.1f %.1f dB" % (q[1], q[0]) for q in sorted(h)[:8]), "| median %.1f" % np.median([q[0] for q in h]))
sm = np.concatenate([y[-SR:], y[:SR]]); st = np.abs(np.diff(sm, axis=0)).max(1); print("seam: last sample %.5f, first %.5f; largest step within 2 ms of the seam %.4f, elsewhere in that second median of 10 ms maxima %.4f; level 100 ms before %.1f, after %.1f dB" % (np.abs(y[-1]).max(), np.abs(y[0]).max(), st[SR - 96:SR + 96].max(), np.median([st[i:i + 480].max() for i in range(0, len(st) - 480, 480)]), db(r(sm[SR - 4800:SR])), db(r(sm[SR:SR + 4800]))))
if "-b" in sys.argv:
    import glob; Z = {os.path.basename(f)[4:-4]: np.load(f, mmap_mode="r") for f in sorted(glob.glob(D + "/bus_*.npy"))}; sec = [(s["name"][:11], s["start"], s["end"]) for s in J["sections"]]; print("%-9s" % "", " ".join("%11s" % s[0] for s in sec))
    for k in Z: x = Z[k]; print("%-9s" % k, " ".join("%11s" % ("%.1f/%.0f" % (L(cut(a, e, x)), db(np.abs(cut(a, e, x)).max())) if e - a > .45 and r(cut(a, e, x)) > 1e-4 else ("(%.0f)" % db(r(cut(a, e, x))) if r(cut(a, e, x)) > 1e-4 else ".")) for _, a, e in sec))
