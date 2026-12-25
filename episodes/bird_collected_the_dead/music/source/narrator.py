"""python3 narrator.py [speed=.95]: the opening line by the channel's narrator (Kokoro bm_george, British English) -> ../../audio/narration_dry.wav (48 kHz mono, -16 LUFS) + narration.json with word times.
The voice chain is the one of the LEPROSY episode (film/tools/narrator.py); no silence is cut here, the line keeps its own pauses."""
import os, sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../audio")); K = os.path.expanduser("~/.cache/kokoro"); SP = float(sys.argv[1]) if len(sys.argv) > 1 else .95; SR = 48000; START = .14
TEXT = "During the Black Death, something started stealing bodies from their graves."
from kokoro_onnx import Kokoro
a, sr = Kokoro(f"{K}/kokoro-v1.0.onnx", f"{K}/voices-v1.0.bin").create(TEXT, voice="bm_george", speed=SP, lang="en-gb"); sf.write(f"{O}/narration_raw_24k.wav", a, sr)
w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); on = np.where(e > .02 * e.max())[0]; a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.05 * sr))].copy()
n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-3 * n:] *= np.linspace(1, 0, 3 * n); v = resample_poly(np.concatenate([np.zeros(int((START - .012) * sr)), a]), 2, 1)
def pk(x, f, Q, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 2.2), 380, 1., -2.), 3000, .9, 3.0); env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .35, .5, 1.6)
y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); y = np.tanh(y * 1.05) / 1.05; sf.write(f"{O}/narration_dry.wav", y, SR, subtype="PCM_24"); s = np.where(np.abs(y) > .012)[0]
from pocketsphinx import Decoder
d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text("during the black death something started stealing bodies from their graves"); d.start_utt(); d.process_raw((np.clip(resample_poly(y, 1, 3), -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
W = [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]; json.dump(dict(text=TEXT, voice="bm_george", speed=SP, start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(f"{O}/narration.json", "w")); print("speech %.2f - %.2f s" % (s[0] / SR, s[-1] / SR), W)
