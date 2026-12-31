"""python3 make_beats.py : the film's clock. Score events of the approved V2 (../../music/cues) verified against transients measured in the
approved WAV, 60 fps loudness envelopes from the WAV and stems, narration word times (pocketsphinx forced alignment) -> ../src/ye_beats.js, ../BEATMAP.md"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '../..'); N = 'Y2K_V2_DANCE_BEFORE_THE_END'
C = json.load(open(f'{R}/music/cues/{N}_BEATMAP.json')); y, sr = sf.read(f'{R}/music/music_only/{N}_MUSIC_ONLY.wav'); m = y.mean(1); J = json.load(open(H + '/../audio/narration.json'))
ev = {k: [e for e in v if e['t'] < 15] for k, v in C['events'].items()}
def flux(x, h=48):
    e = np.sqrt(np.convolve(x ** 2, np.ones(h * 2) / (h * 2), 'same'))[::h]; return np.maximum(0, np.diff(np.log(e + 1e-3), prepend=0))
rep = []
def verify(name, src, band=None):
    x = src if band is None else sosfilt(butter(4, band, 'band', fs=sr, output='sos'), src); f = flux(x); d = []
    for e in ev[name]:
        i = int(e['t'] * 1000); w = f[max(0, i - 30):i + 45]; d.append(int(np.argmax(np.convolve(w, np.ones(5), 'same'))) - min(30, i))
    d = np.array(d); rep.append((name, len(d), float(np.median(d)), int((np.abs(d - np.median(d)) <= 15).sum()))); return d
def stem(n): 
    s, _ = sf.read(f'{R}/music/stems/{N}/{n}.flac'); return s.mean(1) if s.ndim > 1 else s
k_mix = verify('kick', m, [40, 130]); print('kick offsets in the MIX, ms', k_mix.tolist())
for n in ('kick', 'clap', 'bell', 'answer'):
    try: verify(n, stem(n))
    except Exception as x: print(n, x)
env = lambda x: [round(float(v), 3) for v in (lambda e: e / e.max())(np.array([np.sqrt((x[i * 800:(i + 1) * 800] ** 2).mean()) for i in range(900)]))]
v, vs = sf.read(H + '/../audio/narration.wav')
from pocketsphinx import Decoder
d = Decoder(samprate=16000, loglevel='FATAL'); d.set_align_text('in nineteen ninety nine some people thought this would be their last new year'); d.start_utt(); d.process_raw((np.clip(resample_poly(v, 1, 3), -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
W = [[g.word.split('(')[0], round(J['start'] + g.start_frame * .01, 3), round(J['start'] + (g.end_frame + 1) * .01, 3)] for g in d.seg() if not g.word.startswith('<')]
mel = lambda k: [[round(e['t'], 4), e.get('midi', 0), round(e.get('dur', .2), 3)] for e in ev[k]]
L = dict(bpm=135, drop=round(C['drop_s'], 4), kicks=[round(e['t'], 4) for e in ev['kick']], claps=[round(e['t'], 4) for e in ev['clap']], slide=mel('bell'), harp=mel('answer'), bass=mel('bass'), ticks=[round(e['t'], 4) for e in ev.get('tick', [])], beeps=[round(e['t'], 4) for e in ev.get('beep', [])], crowd=[round(e['t'], 4) for e in ev.get('crowd', [])], words=W, env=env(m), low=env(sosfilt(butter(4, 130, 'low', fs=sr, output='sos'), m)))
open(H + '/../src/ye_beats.js', 'w').write('// written by tools/make_beats.py: seconds; slide = bell hook, harp = synth answer [t, midi, seconds]; words [word, start, end]; env/low 60 per second\nconst LAB_ = ' + json.dumps(L) + ';\n')
md = ['# Beat map of the 15 s opening', '', f'Clock: the approved `{N}_MUSIC_ONLY.wav`, 135 BPM, beat 0.4444 s, bar 1.7778 s, first kick (drop) **{L["drop"]:.4f} s** = frame {round(L["drop"] * 60)}.', '', 'Score events against transients measured in the audio:', '', '| events | n | median offset (ms) | within 15 ms of it |', '|---|---|---|---|'] + [f'| {a} | {b} | {c:+.0f} | {e} |' for a, b, c, e in rep] + ['', '(First `kick` row: found in the full mix, 40-130 Hz. The others: in their stems.)', '', '| word | start | end |', '|---|---|---|'] + [f'| {w} | {a:.2f} | {b:.2f} |' for w, a, b in W]
open(H + '/../BEATMAP.md', 'w').write('\n'.join(md) + '\n'); print('\n'.join(md)); print({k: len(v) for k, v in L.items() if isinstance(v, list)}, L['ticks'], L['beeps'], L['crowd'])
