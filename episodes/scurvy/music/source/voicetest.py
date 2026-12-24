"""python3 voicetest.py NARRATION.wav v1 v2 v3: the locked opening line over each opening (music 4.5 dB down while he speaks, as in the films). Prints when he ends against the drop, voice against music in the
speech band, and what a speech recogniser (Whisper base) understands. The narration is never part of the delivered files."""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfiltfilt
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy"); W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base"); SR = 48000
if __name__ == "__main__":
    v, sr = sf.read(sys.argv[1]); v = resample_poly(v, 2, 1); M = pyln.Meter(SR); v = v * 10 ** ((-14.5 - M.integrated_loudness(v)) / 20); bp = lambda x: sosfiltfilt(butter(4, [300, 4000], "band", fs=SR, output="sos"), x); R = None
    if os.path.isdir(W): import sherpa_onnx; R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en")
    for x in sys.argv[2:]:
        F = importlib.import_module("song_" + x); c = json.load(open(f"{TMP}/cues/{F.NAME}_BEATS.json")); y, _ = sf.read(f"{TMP}/{F.NAME}.wav", frames=6 * SR); m = y.mean(1); t0 = .06; i = int(t0 * SR); vv = np.zeros(len(m)); vv[i:i + len(v)] = v; g = np.convolve(np.where(vv != 0, 10 ** (-4.5 / 20), 1.), np.ones(2400) / 2400, "same"); z = m * g + vv; e = lambda q: 10 * np.log10(np.mean(bp(q)[i:i + len(v)] ** 2)); s = ""
        if R: st = R.create_stream(); q = resample_poly(z[: int(4.3 * SR)], 1, 3).astype(np.float32); st.accept_waveform(16000, q / np.abs(q).max() * .8); R.decode_stream(st); s = st.result.text
        print(f"{x}: he ends at {t0 + len(v) / SR:.2f} s, the drop comes at {c['drop']:.2f} s; voice over music in the speech band {e(vv) - e(m * g):+.1f} dB; recognised: {s}")
