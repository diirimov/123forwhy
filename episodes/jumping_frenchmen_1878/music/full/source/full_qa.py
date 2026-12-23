"""python3 full_qa.py DIR: the full track against the approved preview and itself: per-bar loudness, off-beat groove, low band per 16th, loop seam,
bass on kick, peaks. Meters are those of the hooks (jf_qa.py)."""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
D = sys.argv[1]; y, sr = sf.read(f"{D}/JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK.wav"); c = json.load(open(f"{D}/cues/JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK_BEATS.json")); p, _ = sf.read(sys.argv[2] if len(sys.argv) > 2 else "../../hooks/JUMPING_FRENCHMEN_V2_OBEY_THE_RHYTHM.wav")
B = 240 / 136; M = pyln.Meter(sr, block_size=.4); L = lambda x: M.integrated_loudness(x); n = len(y); print("samples", n, "LUFS %.2f peak %.2f" % (L(y), 20 * np.log10(abs(y).max())))
lo = signal.sosfiltfilt(signal.butter(4, [40, 250], "band", fs=sr, output="sos"), y.mean(1)); s16 = B / 16
for a in range(34):
    x = y[int(a * B * sr):int((a + 1) * B * sr)]; q = [np.sqrt(np.mean(lo[int((a * B + (i + .1) * s16) * sr):int((a * B + (i + .9) * s16) * sr)] ** 2)) for i in range(16)]; on = np.mean([q[i] ** 2 for i in (0, 4, 8, 12)]); off = np.mean([q[i] ** 2 for i in (2, 6, 10, 14)])
    sec = [s["name"] for s in c["sections"] if s["bars"][0] <= a + 1 <= s["bars"][1]][0]; mid = signal.sosfiltfilt(signal.butter(2, [300, 4000], "band", fs=sr, output="sos"), x, axis=0)
    print("%2d %6.2f %-9s LUFS %6.1f  off/on %5.1f  mids %5.1f  crest %4.1f" % (a + 1, a * B, sec, L(x), 10 * np.log10(off / on), 20 * np.log10(np.sqrt((mid ** 2).mean())), 20 * np.log10(abs(x).max() / np.sqrt((x ** 2).mean()))))
m = min(len(p), int(14 * sr)); a, b = y[:m].mean(1), p[:m].mean(1)
for i in range(8): u, v = a[int(i * B * sr):int((i + 1) * B * sr)], b[int(i * B * sr):int((i + 1) * B * sr)]; k = min(len(u), len(v)); print("bar", i + 1, "corr with the preview %.3f" % np.corrcoef(u[:k], v[:k])[0, 1], end=" | ")
j = np.concatenate([y[-2400:], y[:2400]]).mean(1); print("\nloop step at the seam %.4f, largest step nearby %.4f" % (abs(j[2400] - j[2399]), np.abs(np.diff(j)).max()))
K = np.array(c["kicks"]); bad = [z["t"] for z in c["notes"]["bass"] if z["t"] > .01 and np.min(np.abs(K - z["t"])) < .03]; print("bass notes on a kick:", bad)
