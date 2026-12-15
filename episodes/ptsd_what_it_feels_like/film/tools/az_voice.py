#!/usr/bin/env python3
"""ALZHEIMER'S narration: Kokoro TTS lines placed on the film's clock, then the film mix.

Each line is rendered alone (so its start can sit on a musical beat), cleaned with the house voice chain and levelled
to the same loudness. --end places a line so that it ENDS at that time (the key word on a hit).
  python3 tools/az_voice.py            # writes assets/audio/NARRATION.flac, NARRATION.json, FILM_MIX.flac

Mix (house method): the LOCKED soundtrack is dipped only while a voice speaks (raised-cosine ease, --duck dB, attack
0.12 s, release 0.45 s); the result is checked for true peak <= -1.0 dBTP. Outside the dips the music is untouched.
"""
import argparse, json, os, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
import pyloudnorm as pyln
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Limiter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MUSIC = os.path.join(ROOT, '..', 'music', 'full', 'ALZHEIMERS_FINAL.wav')
SR = 48000
# (text, voice, speed, start or None, end or None, duck dB)
LINES = [
    ("She remembered her first love...", 'bm_george', 1.2, 0.05, None, 4.0),
    ("but forgot her own daughter.", 'bm_george', 1.2, None, 3.665, 4.0),
    ("A lifetime once filled with memories.", "bm_george", 1.2, 4.15, None, 5.5),
]
ap = argparse.ArgumentParser(); ap.add_argument('--only', type=int, default=None, help='first N lines only')
A = ap.parse_args()
from kokoro_onnx import Kokoro
K = Kokoro(os.path.expanduser('~/.cache/kokoro/kokoro-v1.0.onnx'), os.path.expanduser('~/.cache/kokoro/voices-v1.0.bin'))
M = pyln.Meter(SR)
chain = Pedalboard([HighpassFilter(80), LowShelfFilter(160, 1.5), PeakFilter(3000, 2.5, 1.0), Compressor(-24, 4, 3, 60), Limiter(-4, 80)])

mus, msr = sf.read(MUSIC, always_2d=True); assert msr == SR
voice = np.zeros(len(mus)); duckmap = np.zeros(len(mus)); meta = []
for i, (text, vo, sp, st, en, duck) in enumerate(LINES[:A.only] if A.only else LINES):
    a, sr = K.create(text, voice=vo, speed=sp, lang='en-gb' if vo.startswith('b') else 'en-us')
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 120): nz[-1] + 1800]
    v = signal.resample_poly(a, SR // 1000, sr // 1000).astype(np.float32)
    v = chain(v[None, :], SR)[0].astype(np.float64)
    v *= 10 ** ((-14.0 - M.integrated_loudness(v)) / 20)
    fade = np.ones(len(v)); f = int(0.012 * SR); fade[:f] = np.linspace(0, 1, f); fade[-f * 4:] = np.linspace(1, 0, f * 4); v *= fade
    t0 = st if st is not None else en - len(v) / SR
    i0 = int(round(t0 * SR)); voice[i0:i0 + len(v)] += v[:len(voice) - i0]
    # duck envelope for this line: 1 while speaking, eased in/out
    act = np.zeros(len(mus)); act[i0:i0 + len(v)] = 1
    duckmap = np.maximum(duckmap, act * (1 - 10 ** (-duck / 20)))
    meta.append(dict(i=i, text=text, voice=vo, speed=sp, t0=round(t0, 3), t1=round(t0 + len(v) / SR, 3), duck_db=duck))
    print(f'{i}: {t0:6.3f}-{t0 + len(v) / SR:6.3f}  {text}')
# smooth the duck: attack 0.12 s before, release 0.45 s after (raised cosine via repeated box filters)
att, rel = int(0.12 * SR), int(0.45 * SR)
d = duckmap.copy()
lead = np.concatenate([d[att:], np.zeros(att)]); d = np.maximum(d, lead)              # start dipping before the voice
for _ in range(3): d = uniform_filter1d(d, size=max(3, rel // 3), origin=0)
d = np.maximum(d, duckmap * 0.98)
g = 1 - d
mix = mus * g[:, None] + voice[:, None]
up = signal.resample_poly(mix, 4, 1, axis=0); tp = 20 * np.log10(np.abs(up).max() + 1e-12)
if tp > -1.0:
    pk = np.argmax(np.abs(up).max(axis=1)) / 4 / SR; print('TP %.2f at %.2fs, trimming' % (tp, pk)); mix *= 10 ** ((-1.05 - tp) / 20)
os.makedirs(os.path.join(ROOT, 'assets', 'audio'), exist_ok=True)
sf.write(os.path.join(ROOT, 'assets', 'audio', 'NARRATION.flac'), voice, SR, subtype='PCM_24')
sf.write(os.path.join(ROOT, 'FILM_MIX.flac'), mix, SR, subtype='PCM_24')
json.dump(meta, open(os.path.join(ROOT, 'assets', 'audio', 'NARRATION.json'), 'w'), indent=1)
up = signal.resample_poly(mix, 4, 1, axis=0)
print('mix LUFS %.2f  TP %.2f dBTP' % (M.integrated_loudness(mix), 20 * np.log10(np.abs(up).max())))
