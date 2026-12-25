"""python3 words_heard.py FILE.wav ... : a speech recogniser (Whisper base.en) that does not know the line listens to the first seconds of the finished preview: plain, in mono through a phone speaker (400 Hz to 7 kHz), and with street noise"""
import os, sys, glob, numpy as np, soundfile as sf, sherpa_onnx
from scipy.signal import resample_poly, butter, sosfilt
M = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base.en"); R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{M}/base.en-encoder.int8.onnx", decoder=f"{M}/base.en-decoder.int8.onnx", tokens=f"{M}/base.en-tokens.txt", num_threads=4)
def ear(x): s = R.create_stream(); s.accept_waveform(16000, x.astype(np.float32)); R.decode_stream(s); return s.result.text.strip()
for p in sys.argv[1:]:
    y, sr = sf.read(p, frames=int(4.35 * 48000)); m = resample_poly(y.mean(1), 1, 3); m = m / np.abs(m).max() * .7; f = sosfilt(butter(4, [400, 7000], "band", fs=16000, output="sos"), m); n = np.random.default_rng(1).standard_normal(len(m)); n = sosfilt(butter(1, 800, "low", fs=16000, output="sos"), n); n *= np.sqrt(np.mean(f ** 2) / np.mean(n ** 2)) * 10 ** (-6 / 20)
    print(os.path.basename(p)); [print("   %-8s" % k, ear(v)) for k, v in (("plain", m), ("phone", f), ("street", f + n))]
