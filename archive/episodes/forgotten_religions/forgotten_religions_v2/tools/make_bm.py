"""Builds src/beat_map.js from the exact score events of FORGOTTEN_GODS_V4_FULL (no audio guessing needed:
the song is generated, so every note time is known to the sample)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, '..', '..', 'forgotten_gods_v4', 'FORGOTTEN_GODS_V4_EVENTS.json')))
ev = E['events']
bells = ev['bell']
ev['ping'] = [b for b in bells if b['step'] == 14]                      # the high "ping" that ends each call bar
ev['call'] = [b for b in bells if b['step'] == 0]                       # first bell of every bar
ev['bellacc'] = [b for b in bells if b['acc'] >= 1.0]                   # accented bells (steps 0, 6, 14)
ev['beat'] = [{'t': round(i * E['beat'], 5)} for i in range(int(E['duration'] / E['beat']) + 1)]
ev['answer'] = []                                                       # first note of each aulos answer phrase
last = -9
for r in ev['reed']:
    if r['t'] - last > 0.5: ev['answer'].append(r)
    last = r['t']
E['sections'] = [
    {'name': 'opening', 'a': 0.0, 'b': E['bars'][2]},
    {'name': 'cybele', 'a': E['bars'][2], 'b': E['bars'][12]},
    {'name': 'mithras', 'a': E['bars'][12], 'b': E['bars'][20]},
    {'name': 'mani', 'a': E['bars'][20], 'b': E['bars'][28]},
    {'name': 'ending', 'a': E['bars'][28], 'b': E['duration']},
]
open(os.path.join(HERE, '..', 'src', 'beat_map.js'), 'w').write('const BM = ' + json.dumps(E) + ';\n')
print({k: len(v) for k, v in ev.items()}, 'button', ev['button'][0]['t'])
