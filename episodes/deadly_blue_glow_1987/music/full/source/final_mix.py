"""python3 final_mix.py [--sfx film/assets/SFX.wav] [--out FILE]: the finished soundtrack = the full music with the channel narrator over its first bars.
Same voice, same words, same placement, same duck as in the approved demo B (music/hooks/source/demo.py). After 4.7 s the file is the music, sample for sample.
With --sfx the film's quiet sound-effects stem is added: that is the sound of the MP4; the music itself is never changed."""
import os, sys, json
import numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); EP = os.path.normpath(H + "/../../.."); sys.path.insert(0, EP + "/music/hooks/source")
from demo import voice, bp, rm, lin, dbs, M, SR, LINE
a = sys.argv[1:]; opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
DUCK, LOW = 6., 2.
m = sf.read(f"{EP}/music/full/THE_DEADLY_BLUE_GLOW_MUSIC.wav")[0]; N = len(m); V, words, end = voice("b", N); d = np.zeros(N); s0, s1 = int(max(words[0][1], .1) * SR), int((end - .06) * SR); at, r = int(.09 * SR), int(.16 * SR)
d[s0:s1] = 1; d[s0 - at:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at)); d[s1:s1 + r] = .5 + .5 * np.cos(np.linspace(0, np.pi, r)); w1 = s1 + r; q = np.concatenate([m[SR:0:-1], m, m[-2:-SR - 2:-1]]); lo = signal.sosfiltfilt(signal.butter(2, 190, "low", fs=SR, output="sos"), q, axis=0)[SR:SR + N]
bed = m.copy(); bed[:w1] = (lo * lin(-LOW * d)[:, None] + (m - lo) * lin(-DUCK * d)[:, None])[:w1]; mix = bed + V[:, None]; sfx = opt("--sfx")
if sfx: x = sf.read(sfx)[0]; assert x.shape == mix.shape, (x.shape, mix.shape); mix = mix + x
w = int(.004 * SR); tp = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); g = uniform_filter1d(minimum_filter1d(np.minimum(1, lin(-1.5) / np.maximum(tp, 1e-9)), 2 * w + 1), w); e = int(4.7 * SR)
if not sfx: g[e:] = 1
mix *= g[:, None]; out = opt("--out", f"{EP}/THE_DEADLY_BLUE_GLOW.wav"); sf.write(out, mix, SR, subtype="PCM_24"); y = sf.read(out)[0]
json.dump(dict(line=LINE, voice="Kokoro bm_george, en-gb, speed 1.05", words=words, end=end, duck_db=dict(above_190hz=DUCK, below=LOW), duck_over_s=round(w1 / SR, 3)), open(f"{EP}/music/full/NARRATION_TIMES.json", "w"), indent=1)
z = slice(s0, s1); vb = [dbs(rm(bp(V, l, h)[z])) - dbs(rm(bp(bed.mean(1), l, h)[z])) for l, h in ((300, 3400), (1000, 4000))]
print(f"{out}: {N / SR:.3f} s, {M.integrated_loudness(y):.2f} LUFS, true peak {dbs(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP, clipped {int((np.abs(y) >= 1).sum())}; voice over music {vb[0]:+.1f} / {vb[1]:+.1f} dB; safety gain {dbs(g.min()):.2f} dB; voice ends {end:.2f}; difference to the music after 4.7 s: {np.abs((y - m)[e:]).max():.2e}")
