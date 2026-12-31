"""python3 make_beats_full.py : the clock of the 60 s film. Score events of ../../music/full/cues checked against transients measured in the
finished soundtrack, 60 fps loudness envelopes, narration word times taken over from the approved opening -> ../src/ye_beats.js, ../BEATMAP.md"""
import json, os, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/../..'
C = json.load(open(R + '/music/full/cues/Y2K_FULL_BEATMAP.json')); ev = C['events']
y, sr = sf.read(R + '/music/full/music_only/Y2K_FULL_SOUNDTRACK_V2_MUSIC_ONLY.wav'); m = y.mean(1); NF = 3600
old = json.loads(re.search(r'const LAB_ = (.*);', open(R + '/film_opening/src/ye_beats.js').read()).group(1))
low = sosfilt(butter(4, [40, 130], 'band', fs=sr, output='sos'), m)
def flux(x, h=48):
    e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, 'same'))[::h]; return np.maximum(0, np.diff(np.log(e + 1e-3), prepend=0))
f = flux(low); d = []
for e in ev['kick']:
    i = int(e['t'] * 1000); w = f[max(0, i - 30):i + 45]; d.append(int(np.argmax(np.convolve(w, np.ones(5), 'same'))) - min(30, i))
d = np.array(d); med = float(np.median(d)); ok = int((np.abs(d - med) <= 15).sum())
env = lambda x: [round(float(v), 3) for v in (lambda e: e / e.max())(np.array([np.sqrt((x[i * 800:(i + 1) * 800] ** 2).mean()) for i in range(NF)]))]
T = lambda k: [round(e['t'], 4) for e in ev.get(k, [])]; mel = lambda k: [[round(e['t'], 4), e.get('midi', 0), round(e.get('dur', .2), 3)] for e in ev[k]]
L = dict(bpm=135, drop=old['drop'], midnight=round(C['midnight_s'], 4), kicks=T('kick'), claps=T('clap'), slide=mel('bell'), harp=mel('answer'), lead=mel('lead'), bass=mel('bass'), ticks=T('tick'), beeps=T('beep'), crowd=T('crowd'), data=T('data'), counts=[[round(e['t'], 4), e['n']] for e in ev['count']], fireworks=T('firework'), till=T('till'), words=old['words'], env=env(m), low=env(sosfilt(butter(4, 130, 'low', fs=sr, output='sos'), m)))
for k in ('kicks', 'claps', 'slide', 'harp'): assert L[k][:10] == old[k][:10], k
open(H + '/../src/ye_beats.js', 'w').write('// written by tools/make_beats_full.py: seconds; slide = bell hook, harp = synth answer, lead [t, midi, seconds]; counts [t, number]; words [word, start, end]; env/low 60 per second\nconst LAB_ = ' + json.dumps(L) + ';\n')
g = m[int(44.26 * sr):int(44.43 * sr)]
md = f"""# Beat map of the 60 s film

Clock: 135 BPM, beat 0.4444 s, bar 1.7778 s; first drop {L['drop']} s (frame 213), midnight {L['midnight']} s (frame {round(L['midnight']*60)}), silence {C['gap_s']} s before it (measured level there: {20*np.log10(np.abs(g).max()+1e-9):.0f} dBFS).

Kicks: {len(d)} in the score; the same transient found in the finished mix (40-130 Hz) with a median offset of {med:+.0f} ms, {ok} of {len(d)} within 15 ms of it. The others are masked by bass or the crowd.

| count | time | frame |
|---|---|---|
""" + '\n'.join(f"| {n} | {t:.3f} | {round(t*60)} |" for t, n in L['counts']) + f"\n\nFireworks in the sound: {', '.join(f'{t:.2f}' for t in L['fireworks'])}. Till: {L['till'][0]:.2f}.\n"
open(H + '/../BEATMAP.md', 'w').write(md); print(md)
