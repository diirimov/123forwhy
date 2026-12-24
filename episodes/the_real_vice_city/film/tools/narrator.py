"""python3 tools/narrator.py KOKORO_DIR : the one spoken line -> audio/narration_dry.wav (48 kHz mono) and audio/narration.json (times of the words).
An American showman, not a documentary: Kokoro am_fenrir 60 % + am_puck 40 % (the two liveliest of eleven male blends measured: a pitch range of 11 semitones). The take is cut at its own comma,
and the second half is placed so that "Cowboys" comes in one 16th before the downbeat where the timbales start (3.478 s) and is over before the drop (4.348 s)."""
import sys, json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
from kokoro_onnx import Kokoro
D = sys.argv[1]; F = os.path.dirname(os.path.abspath(__file__)) + "/.."; k = Kokoro(D + "/kokoro-v1.0.onnx", D + "/voices-v1.0.bin")
st = (.6 * k.get_voice_style("am_fenrir") + .4 * k.get_voice_style("am_puck")).astype(np.float32)
a, sr = k.create("Before GTA Vice City, Miami had the Cocaine Cowboys.", voice=st, speed=1.02, lang="en-us"); a = a.astype(np.float64); nz = np.where(np.abs(a) > .008)[0]; a = a[max(0, nz[0] - 240):nz[-1] + 1800]
w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); e /= e.max()
if "show" in sys.argv: print(len(a) / sr); print(" ".join("%.2f:%02d" % (i * .02, 99 * e[2 * i:2 * i + 2].mean()) for i in range(len(e) // 2)))
q = lambda lo, hi: (lo + int(np.argmin(np.convolve(e, np.ones(4) / 4, "same")[lo:hi]))) * .01
CUT, COW = q(125, 170), float(os.environ.get("COW", 0)) or 2.700                                      # the comma, and the closure before "Cowboys"
def fade(x, i=.006, o=.03): x = x.copy(); n = int(i * sr); x[:n] *= np.linspace(0, 1, n); n = int(o * sr); x[-n:] *= np.linspace(1, 0, n) ** 1.5; return x
A = fade(a[:int(CUT * sr)]); B = fade(a[int(CUT * sr):], o=.10); SA = .20; SB = 3.370 - (COW - CUT); N = int(5.2 * sr); v = np.zeros(N)
for o, x in ((SA, A), (SB, B)): i = int(o * sr); v[i:i + len(x)] += x
v = resample_poly(v, 2, 1); SR = 48000; bp = lambda x, lo, ty, o=2: sosfilt(butter(o, lo, ty, fs=SR, output="sos"), x)
def pk(x, f, q_, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / q_; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
y = pk(pk(pk(bp(v, 75, "high"), 150, .8, 1.8), 380, 1., -2.), 3400, .9, 3.); env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y = y * np.clip((ref / env) ** .28, .6, 1.5)
y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); y = np.tanh(y * 1.1) / 1.1; sp = np.where(np.abs(y) > .012)[0]; os.makedirs(F + "/audio", exist_ok=True); sf.write(F + "/audio/narration_dry.wav", y, SR, subtype="PCM_24")
J = dict(start=SA, comma=round(SA + CUT, 3), second=round(SB, 3), cowboys=round(SB + COW - CUT, 3), end=round(sp[-1] / SR, 3)); json.dump(J, open(F + "/audio/narration.json", "w")); print(J, "gap %.2f" % (SB - SA - CUT))
