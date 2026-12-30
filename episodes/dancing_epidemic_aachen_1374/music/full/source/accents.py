"""python3 accents.py [DIR] : how hard every beat really lands in the finished mix: rise of the level (whole, under 120 Hz, over 2 kHz) in the 90 ms after the beat against the 90 ms before, and the level of those 90 ms; then the strongest beats and the listed accents"""
import sys, os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else H + "/.."; SR = 48000; y = sf.read(D + "/AACHEN_FULL_SOUNDTRACK_V2.wav")[0].mean(1); J = json.load(open(D + "/cues/AACHEN_FULL_BEATMAP.json")); y2 = np.concatenate([y[-SR:], y, y[:SR]]); db = lambda v: 20 * np.log10(np.maximum(v, 1e-6))
B = dict(all=y2, low=sosfiltfilt(butter(4, 120, "low", fs=SR, output="sos"), y2), high=sosfiltfilt(butter(4, 2000, "high", fs=SR, output="sos"), y2)); w = int(.09 * SR); r = lambda x: np.sqrt((x ** 2).mean()); out = []
for k, t in enumerate(J["beats"]):
    i = SR + int(t * SR); out.append([db(r(B[q][i:i + w])) for q in B] + [db(r(B[q][i:i + w])) - db(r(B[q][i - w - 480:i - 480])) for q in B])
A = np.array(out); s = A[:, 0] + .35 * A[:, 5] + .15 * A[:, 3]; o = np.argsort(-s); rank = {int(k): j + 1 for j, k in enumerate(o)}
print("strongest beats:", " ".join("%d(%.2f s)" % (k, J["beats"][k]) for k in o[:16]))
for a in J["accents"]: k = a["beat"]; print("  beat %3d %7.3f s  level %.1f dB, low %.1f, rise all %+.1f low %+.1f high %+.1f, rank %d of 134  %s" % (k, a["t"], A[k, 0], A[k, 1], A[k, 3], A[k, 4], A[k, 5], rank[k], a["what"]))
