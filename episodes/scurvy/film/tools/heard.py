"""python3 tools/heard.py FILE : what a speech recogniser (Whisper base, sherpa-onnx) understands in the first 4.2 s of a mix or film; loudness and true peak of the whole file as it will be played"""
import sys, os, subprocess, numpy as np, pyloudnorm as pyln, sherpa_onnx
from scipy.signal import resample_poly
W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base"); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout; y = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
print(f"{len(y) / 48000:.3f} s, {pyln.Meter(48000).integrated_loudness(y):.2f} LUFS, true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP")
R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en"); st = R.create_stream(); q = resample_poly(y[:int(4.2 * 48000)].mean(1), 1, 3).astype(np.float32); st.accept_waveform(16000, q / np.abs(q).max() * .8); R.decode_stream(st); print("heard:", st.result.text)
