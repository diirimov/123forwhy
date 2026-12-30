"""python3 hum_check.py RENDER_DIR [first seconds only] : the women's stem of V2 in 50 ms steps. A closed 'Mmm' has no ring: its 1.9-4.5 kHz falls far under its 150-1900 Hz. Prints the weakest moments (the open 'Aaah' of the raw recordings stands above about -30 dB)"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
y, sr = sf.read(f"{sys.argv[1]}/stems/07_women.flac", frames=int(float(sys.argv[2] if len(sys.argv) > 2 else 99) * 48000)); y = y.mean(1)
B = lambda a, b: sosfiltfilt(butter(4, [a, b], "band", fs=sr, output="sos"), y)
lo, hi = B(150, 1900), B(1900, 4500); w = int(.05 * sr); n = len(y) // w
L = 10 * np.log10((lo[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); H = 10 * np.log10((hi[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12)
on = L > L.max() - 18; r = (H - L)[on]; t = (np.arange(n) * .05)[on]; k = np.argsort(r)
print("ring of the vowel, dB: median %.1f, weakest twentieth %.1f, moments under -30: %d of %d" % (np.median(r), np.percentile(r, 5), (r < -30).sum(), len(r)))
print("weakest at (s):", " ".join("%.2f:%.0f" % (t[i], r[i]) for i in k[:8]))
