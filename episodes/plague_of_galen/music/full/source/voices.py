"""python3 voices.py MUSIC.wav : is there anything in the song without the narrator that a sound recogniser (YAMNet) takes for a voice? One-second windows, every half second"""
import sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, ears as E
from scipy.signal import resample_poly
x, sr = sf.read(sys.argv[1]); m = resample_poly(x.mean(1), 1, 3).astype(np.float32); W = "speech sing choir chant shout yell scream whisper cough breath gasp laugh cry child human_voice humming rapping groan sigh vocal conversation".split(); best = {}; top = {}
for a in np.arange(0, len(m) / 16000 - 1, .5):
    s = E.yam(m[int(a * 16000):int(a * 16000) + 16000]); [best.__setitem__(k, max(best.get(k, (0, 0)), (round(float(v), 3), float(a)))) for k, v in s.items() if any(w in k.lower().replace(" ", "_") for w in W)]; q = max(s, key=lambda k: s[k]); top[q] = top.get(q, 0) + 1
print("strongest voice-like guess:", sorted(((v, k) for k, v in best.items()), reverse=True)[:5]); print("what it hears most:", sorted(top.items(), key=lambda q: -q[1])[:5])
