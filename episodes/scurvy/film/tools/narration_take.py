"""python3 tools/narration_take.py OUT.wav [speed] : the opening line, spoken by the channel's narrator (Kokoro bm_george, British English). The chosen take is audio/narration_raw_24k.wav (speed 1.2)."""
import os, sys, soundfile as sf
from kokoro_onnx import Kokoro
M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
a, sr = k.create("Imagine your teeth falling out and your old wounds reopening.", voice="bm_george", speed=float(sys.argv[2]) if len(sys.argv) > 2 else 1.2, lang="en-gb"); sf.write(sys.argv[1], a, sr); print(len(a) / sr)
