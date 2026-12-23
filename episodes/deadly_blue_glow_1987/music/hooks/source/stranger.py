"""python3 stranger.py WAV BEATS.json ... : a transcription network (Spotify basic-pitch) hears only the finished mix. How many of the written tune notes does it find, and how many does it rank first in the tune's register?"""
import sys, os, json, numpy as np, soundfile as sf, onnxruntime as ort
from scipy.signal import resample_poly
s = ort.InferenceSession(os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx"), providers=["CPUExecutionProvider"]); nm = s.get_inputs()[0].name; names = [o.name for o in s.get_outputs()]
for w, j in zip(sys.argv[1::2], sys.argv[2::2]):
    y = sf.read(w)[0]; m = resample_poly(y.mean(1), 147, 320).astype(np.float32); L = 43844; hop = L - 30 * 256; m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); out = []
    for i in range(0, len(m) - L + 1, hop): r = [v[0] for v in s.run(None, {nm: m[i:i + L][None, :, None]}) if v.shape[-1] == 88]; out.append(max(r, key=lambda q: q.sum())[15:-15])
    A = np.concatenate(out); fr = 22050 / 256; N = json.load(open(j))["notes"]["lead"]; hit = top = 0; miss = []
    for n in N:
        a = int((n["t"] + .02) * fr); b = max(a + 3, int((n["t"] + min(n["dur"], .2)) * fr)); q = A[a:b].max(0); p = int(round(n["midi"])) - 21; v = max(q[x] for x in (p - 12, p, p + 12) if 0 <= x < 88); hit += v > .3; r = q[60 - 21: 90 - 21]; ok = (np.argmax(r) + 60 - 21 - p) % 12 == 0; top += ok
        if v <= .3: miss.append((n["bar"], n["step"], n["midi"]))
    print(os.path.basename(w), "%d notes: hears %.0f %%, ranks first %.0f %%" % (len(N), 100 * hit / len(N), 100 * top / len(N)), "missed (bar, step, midi):", miss[:10])
