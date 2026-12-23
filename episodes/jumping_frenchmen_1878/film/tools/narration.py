"""python3 tools/narration.py RAW.wav: the opening line. One pause shortened, the channel's voice chain, word times -> src/jf_narr.js, assets/voice/narration.wav"""
import sys, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Limiter
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 48000; START = 0.44; a, sr = sf.read(sys.argv[1]); assert sr == 24000
CUT = [(0.80, 0.945)]; keep = [(0, .80), (.945, len(a) / sr)]; seg = [a[int(p * sr):int(q * sr)].copy() for p, q in keep]; f = int(.004 * sr)
for s in seg: s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
v = signal.resample_poly(np.concatenate(seg), 2, 1); v = Pedalboard([HighpassFilter(85), LowShelfFilter(170, 1.5), PeakFilter(3000, 3.0, 1.0), PeakFilter(420, -1.5, 1.0), Compressor(-24, 4, 3, 60), Limiter(-4, 80)])(v.astype(np.float32)[None], SR)[0].astype(float)
M = pyln.Meter(SR); v *= 10 ** ((-15.6 - M.integrated_loudness(v)) / 20); warp = lambda t: START + t - sum(max(0, min(t, q) - p) for p, q in CUT)
W = [("In", 0.0), ("1878,", .05), ("some", .97), ("men", 1.11), ("couldn’t", 1.30), ("resist", 1.50), ("sudden", 1.83), ("commands.", 2.10)]; words = [[w, round(warp(t), 3)] for w, t in W]; end = round(warp(2.58), 3)
os.makedirs(f"{H}/assets/voice", exist_ok=True); sf.write(f"{H}/assets/voice/narration.wav", v, SR, subtype="PCM_24"); open(f"{H}/src/jf_narr.js", "w").write("'use strict';\nconst NARR = " + json.dumps(dict(words=words, start=START, end=end), ensure_ascii=False) + ";\n"); json.dump(dict(start=START, end=end, words=words), open(f"{H}/assets/voice/narration.json", "w"), indent=1); print(words, end, "%.2f s" % (len(v) / SR))
