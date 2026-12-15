#!/usr/bin/env python3
"""ALZHEIMER'S opening V2 narration: ONE spoken sentence, then no voice for the rest of the film.

  "She remembered her first love... but forgot her own daughter."
Kokoro bm_george, speed 1.2, rendered as two takes so each half sits on the music: "love" ends on the bar-2 downbeat
(the memory -> present cut at 1.846) and "daughter" ends before the drop (3.692). Everything after is subtitles only.

Mix: the LOCKED soundtrack (music/full/ALZHEIMERS_FINAL.wav, unchanged) is dipped by DUCK dB in ONE continuous dip
under the sentence (no pumping between the halves) and comes back to full level with an 80 ms raised-cosine release
that ends before the drop, so the drop hits at full energy. Outside 0-3.68 s the music is bit-identical to the master.
  python3 tools/az_voice_v2.py   -> assets/audio/NARRATION_V2.flac, NARRATION_V2.json, FILM_MIX_V2.flac
"""
import json, os, numpy as np, soundfile as sf
from scipy import signal
import pyloudnorm as pyln
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, HighShelfFilter, Compressor, Limiter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MUSIC = os.path.join(ROOT, '..', 'music', 'full', 'ALZHEIMERS_FINAL.wav')
SR = 48000
VOICE_LUFS, DUCK = -13.0, 5.5
DROP = 3.69231
# (text, start or None, end or None)
LINES = [("She remembered her first love...", 0.05, None, 1.2),
         ("but forgot her own daughter.", None, 3.62, 1.26)]
from kokoro_onnx import Kokoro
K = Kokoro(os.path.expanduser('~/.cache/kokoro/kokoro-v1.0.onnx'), os.path.expanduser('~/.cache/kokoro/voices-v1.0.bin'))
M = pyln.Meter(SR)
# house voice chain + a little presence and air so the voice reads clearly over the music box
chain = Pedalboard([HighpassFilter(85), LowShelfFilter(170, 1.5), PeakFilter(3200, 3.0, 1.0), HighShelfFilter(9000, 1.5),
                    Compressor(-24, 4, 3, 60)])
from scipy.ndimage import minimum_filter1d, uniform_filter1d
def limit(x, ceil_db=-3.5, la=0.004):   # look-ahead peak limiter (pedalboard's Limiter re-normalises its output to 0 dBFS)
    n = int(la * SR); need = np.minimum(1.0, 10 ** (ceil_db / 20) / np.maximum(np.abs(x), 1e-9))
    g = uniform_filter1d(minimum_filter1d(need, 2 * n + 1), 2 * n + 1)
    return x * np.minimum(g, minimum_filter1d(need, 3))
mus, msr = sf.read(MUSIC, always_2d=True); assert msr == SR
voice = np.zeros(len(mus)); meta = []
for i, (text, st, en, sp) in enumerate(LINES):
    a, sr = K.create(text, voice='bm_george', speed=sp, lang='en-gb')
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 120): nz[-1] + 1800]
    v = signal.resample_poly(a, SR // 1000, sr // 1000).astype(np.float32)
    v = chain(v[None, :], SR)[0].astype(np.float64)
    v *= 10 ** ((VOICE_LUFS - M.integrated_loudness(v)) / 20)
    v = limit(v)   # level first, then catch the peaks
    fade = np.ones(len(v)); f = int(0.012 * SR); fade[:f] = np.linspace(0, 1, f); fade[-f * 4:] = np.linspace(1, 0, f * 4); v *= fade
    t0 = st if st is not None else en - len(v) / SR
    i0 = int(round(t0 * SR)); voice[i0:i0 + len(v)] += v
    meta.append(dict(text=text, voice='bm_george', speed=sp, t0=round(t0, 3), t1=round(t0 + len(v) / SR, 3)))
    print(f'{t0:6.3f}-{t0 + len(v) / SR:6.3f}  {text}')
t_end = meta[-1]['t1']; assert t_end < DROP - 0.06, t_end
# one dip: full depth from 0 (the music starts with the voice), 80 ms raised-cosine release finishing before the drop
n = len(mus); tt = np.arange(n) / SR; depth = 1 - 10 ** (-DUCK / 20)
rel0, rel1 = t_end - 0.03, DROP - 0.012   # the tail is already fading; back to full just before the drop
d = np.where(tt < rel0, depth, np.where(tt < rel1, depth * 0.5 * (1 + np.cos(np.pi * (tt - rel0) / (rel1 - rel0))), 0.0))
mix = mus * (1 - d)[:, None] + voice[:, None]
up = signal.resample_poly(mix[: int(4 * SR)], 4, 1, axis=0); tp = 20 * np.log10(np.abs(up).max() + 1e-12)
print('voice-region true peak %.2f dBTP' % tp)
assert tp <= -1.0, 'lower VOICE_LUFS or raise DUCK'
assert np.array_equal(mix[int(DROP * SR):], mus[int(DROP * SR):]), 'music after the drop must be untouched'
os.makedirs(os.path.join(ROOT, 'assets', 'audio'), exist_ok=True)
sf.write(os.path.join(ROOT, 'assets', 'audio', 'NARRATION_V2.flac'), voice, SR, subtype='PCM_24')
sf.write(os.path.join(ROOT, 'FILM_MIX_V2.flac'), mix, SR, subtype='PCM_24')
json.dump(dict(lines=meta, duck_db=DUCK, release=[round(rel0, 3), round(rel1, 3)], voice_lufs=VOICE_LUFS), open(os.path.join(ROOT, 'assets', 'audio', 'NARRATION_V2.json'), 'w'), indent=1)
Mb = pyln.Meter(SR, block_size=0.2)
for m in meta:
    a, b = int(m['t0'] * SR), int(m['t1'] * SR)
    print('  %-40s voice %.1f LUFS, music under it %.1f LUFS (was %.1f)' % (m['text'][:40], Mb.integrated_loudness(voice[a:b]), Mb.integrated_loudness(mix[a:b] - voice[a:b, None]), Mb.integrated_loudness(mus[a:b])))
up = signal.resample_poly(mix, 4, 1, axis=0)
print('mix LUFS %.2f  TP %.2f dBTP' % (M.integrated_loudness(mix), 20 * np.log10(np.abs(up).max())))
