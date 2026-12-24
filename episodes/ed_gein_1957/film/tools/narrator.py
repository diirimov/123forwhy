"""python3 tools/narrator.py KOKORO_DIR : the one spoken line -> audio/narration_dry.wav (48 kHz mono) + the times of its words.
Kokoro am_onyx 72 % + af_nicole (the whispering voice) 28 %, slow; the take is cut at its own two pauses and laid on the music box: "horror" on beat 2 of bar 2, "reason" on beat 2 of bar 3; a whispered double of the same take lies under it."""
import sys, json, os, subprocess, numpy as np, soundfile as sf, pyworld as pw, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
from kokoro_onnx import Kokoro
D = sys.argv[1]; F = os.path.dirname(os.path.abspath(__file__)) + "/.."; k = Kokoro(D + "/kokoro-v1.0.onnx", D + "/voices-v1.0.bin")
st = .72 * k.get_voice_style("am_onyx") + .28 * k.get_voice_style("af_nicole")
a, sr = k.create("This man... inspired horror movies... for a reason.", voice=st.astype(np.float32), speed=.74, lang="en-us"); a = a.astype(np.float64); nz = np.where(np.abs(a) > .008)[0]; a = a[max(0, nz[0] - 240):nz[-1] + 1800]
w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); e /= e.max()
q = lambda lo, hi: (lo + int(np.argmin(np.convolve(e, np.ones(5) / 5, "same")[lo:hi]))) * .01                       # the quietest place between two times (in 10 ms)
p1 = q(88, 102); p2 = q(284, 338); print("cuts", p1, p2)
def fade(x, i=.006, o=.02): x = x.copy(); n = int(i * sr); x[:n] *= np.linspace(0, 1, n); n = int(o * sr); x[-n:] *= np.linspace(1, 0, n) ** 1.5; return x
A = fade(a[:int(p1 * sr)]); B = fade(a[int(p1 * sr):int(p2 * sr)], o=.012); C = fade(a[int(p2 * sr):], o=.10)
def whisper(x):                                                                                                      # the same mouth without the voice: all harmonics replaced by breath
    f0, t = pw.harvest(x, sr, f0_floor=50, f0_ceil=300); sp = pw.cheaptrick(x, f0, t, sr); y = pw.synthesize(np.zeros_like(f0), sp, np.ones_like(sp), sr)[:len(x)]; return np.pad(y, (0, len(x) - len(y)))
def low(x, st=-.7):
    sf.write("/tmp/_n.wav", x, sr, subtype="FLOAT"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_n.wav", "-af", f"rubberband=pitch={2 ** (st / 12)}:formant=preserved:pitchq=quality", "-c:a", "pcm_f32le", "/tmp/_o.wav"], check=True); y, _ = sf.read("/tmp/_o.wav"); os.remove("/tmp/_n.wav"); os.remove("/tmp/_o.wav"); return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
O = [.36, p1 + .45, p2 + .37]; START = .50; N = int(5.4 * sr); v = np.zeros(N); wh = np.zeros(N)                        # seconds in the film at which the three parts start
for o, x in zip(O, (A, B, C)): i = int(o * sr); v[i:i + len(x)] += low(x); wh[i:i + len(x)] += whisper(x)
v, wh = (resample_poly(x, 2, 1) for x in (v, wh)); SR = 48000; bp = lambda x, lo, ty, o=2: sosfilt(butter(o, lo, ty, fs=SR, output="sos"), x)
def pk(x, f, q_, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / q_; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
rms = lambda x: np.sqrt((x[np.abs(v) > .01] ** 2).mean()); wh = bp(wh, 900, "high"); wh *= rms(v) / rms(wh) * 10 ** (-13 / 20)
y = bp(v, 62, "high") + wh; y = pk(pk(pk(pk(y, 128, .8, 2.6), 380, 1.0, -2.0), 3200, .9, 2.6), 7200, 1.2, -1.5)
env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y = y * np.clip((ref / env) ** .35, .5, 1.6)      # levelled: he never raises his voice
y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); y = np.tanh(y * 1.1) / 1.1; sf.write(F + "/audio/narration_dry.wav", y, SR, subtype="PCM_24"); sp = np.where(np.abs(y) > .012)[0]; print("O", [round(o, 3) for o in O], "ends", sp[-1] / SR, "peak", np.abs(y).max())
json.dump(dict(start=START, parts=[round(o, 3) for o in O], cuts=[p1, p2], end=round(sp[-1] / SR, 3)), open(F + "/audio/narration.json", "w"))
