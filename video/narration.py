#!/usr/bin/env python3
"""Generate narration phrases with Kokoro TTS (offline). Each phrase is a separate file so it can be
placed exactly on the beat by mix.py / the caption timeline."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

MODEL_DIR = os.environ.get('KOKORO_DIR', '/tmp/claude-0/s/436976786874/scratchpad/tts')
VOICE = os.environ.get('VOICE', 'af_heart')
SPEED = float(os.environ.get('SPEED', '0.94'))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration')

PHRASES = {
    'l1': 'In nineteen ninety-three, people began drowning without touching water.',
    'l2': 'It started like the flu.',
    'l3a': 'Fever.', 'l3b': 'Muscle pain.', 'l3c': 'Cough.', 'l3d': 'Then something much worse.',
    'l4': 'Their lungs began filling with fluid.',
    'l5': 'Doctors had never seen anything like it.',
    'l6': 'The killer was hiding beneath their feet.',
    'l7': 'It was hantavirus, carried by deer mice.',
    'l8': 'For many victims, the lungs simply failed.',
    'l9': 'And the virus still exists today.',
}

k = Kokoro(os.path.join(MODEL_DIR, 'kokoro-v1.0.onnx'), os.path.join(MODEL_DIR, 'voices-v1.0.bin'))
os.makedirs(OUT, exist_ok=True)
meta = {}
for key, text in PHRASES.items():
    samples, sr = k.create(text, voice=VOICE, speed=SPEED, lang='en-us')
    s = np.asarray(samples, dtype=np.float32)
    # trim silence
    thr = 0.01 * np.abs(s).max()
    idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - int(0.01 * sr)): idx[-1] + int(0.06 * sr)]
    sf.write(os.path.join(OUT, f'{key}.wav'), s, sr)
    meta[key] = dict(text=text, dur=round(len(s) / sr, 3), sr=sr)
    print(key, meta[key]['dur'], text)
json.dump(meta, open(os.path.join(OUT, 'phrases.json'), 'w'), indent=1)
