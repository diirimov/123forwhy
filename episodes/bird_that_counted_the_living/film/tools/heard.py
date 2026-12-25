"""python3 tools/heard.py [film.mp4]: a speech recogniser listens to every line of the bird and to the narrator, alone (audio/voices_dry.wav) and in the finished sound"""
import os, sys, json, subprocess, numpy as np, soundfile as sf, sherpa_onnx
from scipy.signal import resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base"); R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en", num_threads=1)
full = F + "/audio/film_mix.wav"
if len(sys.argv) > 1: full = "/tmp/heard.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], full], check=True)
D, _ = sf.read(F + "/audio/voices_dry.wav"); X, _ = sf.read(full); C = json.load(open(F + "/audio/voice_cues.json")); G = [[.02, 5.85, "in 1327 a strange bird appeared outside a village and started counting people"]]
for a, w, d in C:                                                                  # short words are heard together, as a listener hears them
    if G and a - G[-1][1] < .75 and len(G) > 1 and d < 1: G[-1][1] = a + d + .1; G[-1][2] += " " + w
    else: G.append([a - .15, a + d + .25, w])
def hear(x): q = resample_poly(np.pad(x.mean(1), 9600), 1, 3).astype(np.float32); s = R.create_stream(); s.accept_waveform(16000, q / (np.abs(q).max() + 1e-9) * .8); R.decode_stream(s); return s.result.text.strip()
for a, b, w in G: i, j = int(max(a, 0) * 48000), int(b * 48000); print(f"{a:6.2f}  {w[:60]:60s} | alone: {hear(D[i:j])[:60]:60s} | mix: {hear(X[i:j])[:60]}")
