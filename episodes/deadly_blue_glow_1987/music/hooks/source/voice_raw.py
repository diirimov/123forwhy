"""The locked opening line, one take, the channel narrator with the settings of THE BURNING MEN: Kokoro bm_george, en-gb, speed 1.05.
python3 voice_raw.py [speed]   (model: ~/.cache/kokoro or KOKORO_DIR)  -> ../../samples/voice/narration_raw_24k.wav"""
import os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.environ.get("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro")); H = os.path.dirname(os.path.abspath(__file__)); sp = float(sys.argv[1]) if len(sys.argv) > 1 else 1.05
LINE = "People found a beautiful glowing powder. It was radioactive."
a, sr = Kokoro(f"{D}/kokoro-v1.0.onnx", f"{D}/voices-v1.0.bin").create(LINE, voice="bm_george", speed=sp, lang="en-gb"); nz = np.where(np.abs(a) > .01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 2400]
out = sys.argv[2] if len(sys.argv) > 2 else f"{H}/../../samples/voice/narration_raw_24k.wav"; sf.write(out, a, sr, subtype="PCM_24"); print(out, len(a) / sr)
