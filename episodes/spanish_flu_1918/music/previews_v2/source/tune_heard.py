"""python3 tune_heard.py DIR v1 v2 v3: a transcription network (Spotify basic-pitch) that does not know the score listens to the finished mix: how much of the written tune does it find, bar by bar?"""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, onnxruntime as ort
from scipy.signal import resample_poly
from club import line
D = sys.argv[1]; so = ort.SessionOptions(); so.log_severity_level = 3; S = ort.InferenceSession(os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx"), so, providers=["CPUExecutionProvider"])
def heard(y):
    m = resample_poly(y.mean(1), 147, 320).astype(np.float32); L = 43844; hop = L - 30 * 256; m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); o = []
    for i in range(0, len(m) - L + 1, hop): r = S.run(None, {S.get_inputs()[0].name: m[i:i + L][None, :, None]}); z = max([v[0] for v in r if v.shape[-1] == 88], key=lambda q: q.sum()); o.append(z[15:-15])
    return np.concatenate(o)
for v in sys.argv[2:]:
    M = importlib.import_module({"v1": "v1_reed", "v2": "v2_hypno", "v3": "v3_smile"}[v]); y, _ = sf.read(f"{D}/music_only/{M.NAME}_MUSIC.wav"); A = heard(y); fr = 22050 * 142 / 36164; out = []
    for b in range(7):
        n = h = 0; miss = []
        for e in line(M.C, b, M.LEAD[M.FORM[b]]):
            if e["t"] > 14.9: continue
            i = int((e["t"] + .015) * fr); w = A[i:i + max(3, int(min(e["d"], .25) * fr))].max(0); j = e["m"] - 21; x = max(w[j], w[j - 12], w[j + 12] if j + 12 < 88 else 0); n += 1; h += x > .3; miss += [f"{e['s']:g}"] if x <= .3 else []
        out.append(f"bar{b} {h}/{n}" + (f" (miss {','.join(miss)})" if miss else ""))
    print(v, " ".join(out))
