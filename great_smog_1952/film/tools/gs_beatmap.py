#!/usr/bin/env python3
"""THE GREAT SMOG OF LONDON: the film's music clock, from the approved soundtrack (never modified).
Reads ../music/output/full/TOXIC_LONDON_BEATMAP.json (written by the composition script, so every event is exact)
and TOXIC_LONDON_FINAL.wav (for a 60 Hz loudness envelope); writes src/beat_map.js (const BM = {...}).
BM: bpm, beat, bar, s16, swing, duration, bars[] (bar starts, 0-based), sections[], events{hook, snare, stab, fill,
pipe, melodyB, kick}, envRate 60, env{mix, kick} (0..1 as chars 48..122; decoded by envArr in k2_base.js).
    python3 tools/gs_beatmap.py
"""
import json, os, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); MUS = os.path.join(ROOT, '..', 'music', 'output', 'full')
d = json.load(open(os.path.join(MUS, 'TOXIC_LONDON_BEATMAP.json')))
a, sr = sf.read(os.path.join(MUS, 'TOXIC_LONDON_FINAL.wav'), always_2d=True); m = a.mean(1)
hop = sr // 60; n = len(m) // hop
rms = np.sqrt(np.array([np.mean(m[i * hop:(i + 1) * hop] ** 2) for i in range(n)]) + 1e-12)
db = 20 * np.log10(rms); e = np.clip((db + 40) / 34, 0, 1)
enc = lambda v: ''.join(chr(48 + int(round(x * 74))) for x in v).replace('\\', '[')
kick = np.zeros(n)
for t in d['kicks']:
    i = int(t * 60)
    for k in range(0, 18):
        if i + k < n: kick[i + k] = max(kick[i + k], np.exp(-k / 5))
BM = {'bpm': d['bpm'], 'beat': d['seconds_per_beat'], 'bar': d['seconds_per_bar'], 's16': d['seconds_per_beat'] / 4,
      'swing': d['swing_16th'], 'duration': d['duration'], 'button': d['button_hit'],
      'bars': [round(i * d['seconds_per_bar'], 5) for i in range(35)],
      'sections': d['sections'], 'events': dict(d['events'], kick=d['kicks']), 'envRate': 60, 'env': {'mix': enc(e), 'kick': enc(kick)}}
open(os.path.join(ROOT, 'src', 'beat_map.js'), 'w').write('// THE GREAT SMOG OF LONDON - music clock (tools/gs_beatmap.py; from TOXIC_LONDON_FINAL.wav, 134 BPM)\nconst BM = ' + json.dumps(BM, separators=(',', ':')) + ';\n')
print('bars', len(BM['bars']), 'env', n)
