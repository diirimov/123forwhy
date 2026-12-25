"""python3 voice_raw.py -> narrator_take_24k.wav (model: ~/.cache/kokoro). The voice and speed of THE DEADLY BLUE GLOW (Kokoro bm_george, 1.05), one take, with American phonemes: rhotic r, "forgot'n", fuh-VEL-uh."""
import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.environ.get("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro")); H = os.path.dirname(os.path.abspath(__file__))
LINE = "Brazil's first famous favela was built by forgotten soldiers."
PH = "bɹəzˈɪlz fˈɜɹst fˈAməs fəvˈɛlə wʌz bˈɪlt bI fəɹɡˈɑʔᵊn sˈOlʤəɹz."
a, sr = Kokoro(f"{D}/kokoro-v1.0.onnx", f"{D}/voices-v1.0.bin").create(PH, voice="bm_george", speed=1.05, lang="en-us", is_phonemes=True); nz = np.where(np.abs(a) > .01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 2400]
sf.write(f"{H}/narrator_take_24k.wav", a, sr, subtype="PCM_24"); print(LINE, len(a) / sr)
