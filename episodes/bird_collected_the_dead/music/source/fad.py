"""python3 fad.py a "kick+2 organ-3" "..." : the listener model's opinion of fader moves (dB) on the stems of a finished render, from the drop on and from the start"""
import sys, os, glob, importlib, re, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
TMP = os.environ.get("BIRD_TMP", "/tmp/bird"); M = importlib.import_module("song_" + sys.argv[1]); X = {}
for f in sorted(glob.glob(f"{TMP}/stems/{M.NAME}/*.wav")): y, sr = sf.read(f); X[os.path.basename(f)[:-4]] = resample_poly(M.TONE(y).mean(1), 1, 3).astype(np.float32)
T = ears.text(list(ears.TEXT.values())); K = list(ears.TEXT); a = int(720 / M.BPM * 16000)
def score(g):
    y = sum(X[b] * 10 ** (g.get(b, 0) / 20) for b in X); o = []
    for st in (0, a): z = y[st:st + 240000]; z = z / (np.sqrt(np.mean(z ** 2)) + 1e-9) * .16; z = np.where(abs(z) < .4, z, np.sign(z) * (.4 + .35 * np.tanh((abs(z) - .4) / .35))); c = dict(zip(K, 100 * (T @ ears.music((z * .75).astype(np.float32))))); o.append(np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]))
    return o
for s in [""] + sys.argv[2:]:
    g = {b: float(v) for b, v in re.findall(r"(\w+)([+-][\d.]+)", s)}; o = score(g); print(sys.argv[1], "start %+.1f  drop %+.1f  | %s" % (*o, s or "as it is"), flush=True)
