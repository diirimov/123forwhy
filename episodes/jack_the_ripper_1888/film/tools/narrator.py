"""python3 tools/narrator.py : audio/narration_raw_24k.wav (Kokoro bm_george, tools/narration_take.py) -> audio/narration_dry.wav (48 kHz mono, -16 LUFS) + audio/narration.json (word times).
One take; only the pause after "eighty-eight" is shortened, so the line is over before the title falls at 3.582."""
import json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; a, sr = sf.read(F + "/audio/narration_raw_24k.wav"); START, CUT = .04, .15
w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); q = [i for i in range(78, 116) if e[i] < .02 * e.max()]; lo, hi = q[0] * .01, (q[-1] + 1) * .01; mid = (lo + hi) / 2; print("pause", round(lo, 2), round(hi, 2)); assert hi - lo > CUT + .02
A, B = a[:int((mid - CUT / 2) * sr)].copy(), a[int((mid + CUT / 2) * sr):].copy(); n = int(.012 * sr); A[-n:] *= np.linspace(1, 0, n); B[:n] *= np.linspace(0, 1, n); v = np.concatenate([np.zeros(int(START * sr)), A, B]); v[-int(.04 * sr):] *= np.linspace(1, 0, int(.04 * sr))
v = resample_poly(v, 2, 1); SR = 48000
def pk(x, f, Q, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 1.8), 380, 1., -2.), 3000, .9, 2.8)
env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .35, .5, 1.6)
y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); y = np.tanh(y * 1.05) / 1.05; sf.write(F + "/audio/narration_dry.wav", y, SR, subtype="PCM_24"); s = np.where(np.abs(y) > .012)[0]
from pocketsphinx import Decoder
x16 = resample_poly(y, 1, 3); d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text("in eighteen eighty eight a mysterious killer terrorized the streets of london"); d.start_utt(); d.process_raw((np.clip(x16, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
W = [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]; print(W); json.dump(dict(start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(F + "/audio/narration.json", "w")); print("speech", s[0] / SR, s[-1] / SR, "peak", np.abs(y).max())
