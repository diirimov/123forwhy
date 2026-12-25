"""python3 tools/narration_take.py [speed=1.28] : the opening line, spoken by the channel's narrator (Kokoro bm_george, British English) -> audio/narration_raw_24k.wav"""
import os, sys, soundfile as sf
from kokoro_onnx import Kokoro
M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
a, sr = k.create("In medieval Europe, one disease could cost you your face, your family, and your home.", voice="bm_george", speed=float(sys.argv[1]) if len(sys.argv) > 1 else 1.28, lang="en-gb"); sf.write(os.path.dirname(os.path.abspath(__file__)) + "/../audio/narration_raw_24k.wav", a, sr); print(len(a) / sr)
