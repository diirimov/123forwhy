"""python3 tune_heard.py v1 v2 v3: a transcription network (Spotify basic-pitch) that does not know the score listens to the finished mix: how much of the written tune does it find, section by section?"""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, onnxruntime as ort
from scipy.signal import resample_poly
TMP = os.environ.get("SCROF_TMP", "/tmp/scrofula")
def heard(y):
    m = resample_poly(y.mean(1), 147, 320).astype(np.float32); s = ort.InferenceSession(os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx"), providers=["CPUExecutionProvider"]); L = 43844; hop = L - 30 * 256; m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); out = []
    for i in range(0, len(m) - L + 1, hop): r = s.run(None, {s.get_inputs()[0].name: m[i:i + L][None, :, None]}); z = max([v[0] for v in r if v.shape[-1] == 88], key=lambda q: q.sum()); out.append(z[15:-15])
    return np.concatenate(out)
for v in sys.argv[1:]:
    M = importlib.import_module("song_" + v); p = f"{TMP}/music_only/{M.NAME}_CONTINUOUS.wav"; y, sr = sf.read(p); c = json.load(open(f"{TMP}/cues/{M.NAME}_BEATS.json")); A = heard(y); fr = 22050 * 142 / 36164; o = []                                    # 142 frames per hop of 36164 samples
    for a, z, nm in M.CHECK:
        hit = n = 0; miss = {}
        for k in M.TUNES + getattr(M, "ALSO", []):
            for q in c["notes"].get(k, []):
                if not a + 1 <= q["bar"] <= z: continue
                i = int((q["t"] + .02) * fr); w = A[i:i + max(3, int(min(q["dur"], .25) * fr))].max(0); j = q["midi"] - 21; x = max(w[j], w[j - 12], w[j + 12] if j + 12 < 88 else 0); n += 1; hit += x > .3
                if x <= .3: miss[(q["bar"], q["step"])] = q["midi"]
        o.append("%s %.0f %%%s" % (nm, 100 * hit / max(n, 1), (" (misses " + " ".join("%d:%g" % k for k in list(miss)[:5]) + ")") if miss else ""))
    print(M.NAME, "|", "  ".join(o))
