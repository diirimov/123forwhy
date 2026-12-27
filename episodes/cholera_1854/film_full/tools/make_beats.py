"""python3 tools/make_beats.py : writes src/ch_beats.js (the song's events, 0-60 s) from the approved soundtrack's cue file"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(H + '/../../music/full/cues/CHOLERA_FULL_SOUNDTRACK_V1_BEATS.json'))
K = [round(k, 4) for k in d['kicks']]; B = [round(b, 4) for b in d['beats']]
out = {'bpm': 134, 'drop': 4.0299, 'drop2': 34.4776, 'kicks': K, 'snares': [b for i, b in enumerate(B) if b > 4.2 and i % 2 == 0 and any(abs(b - k) < 0.02 for k in K)], 'brass': [], 'lead': [[round(l[0], 4), l[2], round(l[1], 3)] for l in d['lead']], 'words': d['words']}
open(H + '/../src/ch_beats.js', 'w').write('// from music/full/cues (tools/make_beats.py): seconds. kicks; lead = [time, midi, length]; words = [word, start, end]\nconst GB = ' + json.dumps(out, separators=(',', ':')) + ';\n')
