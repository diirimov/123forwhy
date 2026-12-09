"""Kokoro TTS narration (house voice bm_george) for the V2 hook line. Model files live in ~/.cache/kokoro (never committed).
    python3 tools/make_narration.py [speed]
"""
import os, sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro(os.environ.get("KOKORO_MODEL", os.path.expanduser("~/.cache/kokoro/kokoro-v1.0.onnx")), os.environ.get("KOKORO_VOICES", os.path.expanduser("~/.cache/kokoro/voices-v1.0.bin")))
speed = float(sys.argv[1]) if len(sys.argv) > 1 else 1.3
text = "In nineteen fifty-six, Japan's cats began dancing to their deaths."
a, sr = k.create(text, voice="bm_george", speed=speed, lang="en-gb")
a = np.asarray(a, dtype=np.float32)
nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - int(0.01 * sr)): nz[-1] + int(0.06 * sr)]
out = sys.argv[2] if len(sys.argv) > 2 else "assets/audio/narration.wav"
sf.write(out, a, sr); print(out, sr, len(a) / sr)
