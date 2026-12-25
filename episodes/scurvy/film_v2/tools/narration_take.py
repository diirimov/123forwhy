"""python3 tools/narration_take.py OUT.wav [speed] : the V2 opening line, spoken by the channel's narrator (Kokoro bm_george, British English). "1400s" is written out so that it is spoken "fourteen hundreds". The chosen take is audio/narration_raw_24k.wav (speed 1.19; earlier films of the channel used 1.2 to 1.35)."""
import os, sys, soundfile as sf
from kokoro_onnx import Kokoro
M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
a, sr = k.create("In the fourteen hundreds, a mysterious disease made people lose their teeth, and old wounds reopen.", voice="bm_george", speed=float(sys.argv[2]) if len(sys.argv) > 2 else 1.19, lang="en-gb"); sf.write(sys.argv[1], a, sr); print(len(a) / sr)
