"""Augment the measured beat map: measured hats/shakers, measured clap band, story chapters, ranked accents.
writes tools/bm/beat_map.json (augmented), src/beat_map.js and (later, with the edit) FORGOTTEN_GODS_BEATMAP.json"""
import json, numpy as np, soundfile as sf, librosa
from scipy import signal
B = json.load(open('tools/bm/beat_map.json'))
y, sr = sf.read('assets/audio/FORGOTTEN_GODS_V2_FINAL.wav', always_2d=True); m = y.mean(1)
def band(lo, hi, delta, wait):
    sos = signal.butter(4, [lo/(sr/2), min(hi/(sr/2), .99)], 'bandpass', output='sos')
    b = librosa.resample(signal.sosfiltfilt(sos, m), orig_sr=sr, target_sr=22050)
    env = librosa.onset.onset_strength(y=b, sr=22050, hop_length=128)
    return np.array(librosa.onset.onset_detect(onset_envelope=env, sr=22050, hop_length=128, units='time', delta=delta, wait=3))
s16 = B['s16']
grid = np.arange(0, B['duration'], s16)
def snap(times, lat, tol=0.035):     # keep detections that sit on the (swung) 16th grid, latency removed
    out = []
    for t in times - lat:
        k = np.argmin(np.abs(grid - t))
        sw = grid[k] + (0.535 - 0.5) * 2 * s16 if k % 2 else grid[k]
        if min(abs(t - grid[k]), abs(t - sw)) < tol: out.append(round(float(t), 4))
    return sorted(set(out))
B['events']['hat'] = snap(band(6000, 12000, 0.05, 3), 0.012)
B['events']['perc'] = snap(band(250, 900, 0.08, 3), 0.014)
B['events']['downbeat'] = [round(b, 4) for b in B['bars'][:-1]]
# story chapters on the V2 sections
B['sections'] = [
    dict(name='opening', music='hook (call + echo)', start=0.0, end=B['bars'][2]),
    dict(name='cybele', music='hook + groove (acid echo, break at 14.31, octave lead + bells from 14.77)', start=B['bars'][2], end=B['bars'][12]),
    dict(name='mithras', music='ritual (bass calls, lead echoes; Db-Eb-C) + build (snare roll, riser, stutter, half-bar silence)', start=B['bars'][12], end=B['bars'][20]),
    dict(name='manichaeism', music='drop (octave lead, bells, acid wide, stabs, triplet fill)', start=B['bars'][20], end=B['bars'][28]),
    dict(name='ending', music='finale (call/echo every 2 beats) + final hit', start=B['bars'][28], end=B['duration']),
]
json.dump(B, open('tools/bm/beat_map.json', 'w'))
open('src/beat_map.js', 'w').write('const BM = ' + json.dumps(B) + ';\n')
print({k: len(v) for k, v in B['events'].items()})
print('breaks', B['breaks'], 'final', B['events']['final_hit'])
