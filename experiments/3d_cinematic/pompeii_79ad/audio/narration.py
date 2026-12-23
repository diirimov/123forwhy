"""Narrator: Kokoro TTS (Apache-2.0), voice bm_george. Two lines, placed by mix.py."""
import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.expanduser('~/.cache/kokoro'); k = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin'); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice'); os.makedirs(O, exist_ok=True)
for n, t, s in (('l1a', "You're in Pompeii.", 1.0), ('l1b', "And the mountain just exploded.", .98), ('l2', "That morning, everything seemed normal.", .90)):
    a, sr = k.create(t, voice='bm_george', speed=s, lang='en-gb'); i = np.where(np.abs(a) > .012)[0]; a = a[max(0, i[0] - 400): i[-1] + 2400]; sf.write(f'{O}/{n}.wav', a, sr); print(n, round(len(a) / sr, 2), sr, round(float(np.abs(a).max()), 2))
