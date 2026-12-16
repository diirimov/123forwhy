"""Verify the pitch of each lead layer (stems) against the score: median cents error per held note."""
import os, sys
import numpy as np, soundfile as sf, librosa
import proto as P
HERE = os.path.dirname(os.path.abspath(__file__))
E, C, _ = P.build()
D = os.path.join(HERE, "..", "sketches", "stems")
res = {}
for stem, key, fmin in (("lead", "lead", 300), ("vln", "vln", 300), ("dbl", "dbl", 300), ("lead2", "lead2", 150)):
    y, sr = sf.read(os.path.join(D, stem + ".wav"))
    y = y.mean(1).astype(np.float32)
    f0, vf, _ = librosa.pyin(y, fmin=fmin, fmax=1400, sr=sr, frame_length=4096, hop_length=480)
    t = np.arange(len(f0)) * 0.01
    errs = []
    for e in E[key]:
        d = e.get("dur", e.get("damp", 0.3))
        if d < 0.2:
            continue
        m = (t > e["t"] + 0.06) & (t < e["t"] + min(d, 0.5) - 0.03)
        v = librosa.hz_to_midi(f0[m])
        v = v[~np.isnan(v)]
        if len(v) > 3:
            c = 100 * (np.median(v) - e["midi"])
            c = (c + 600) % 1200 - 600          # fold octave errors (tracker), report pitch class accuracy
            errs.append(c)
    errs = np.array(errs)
    res[stem] = (len(errs), round(float(np.median(errs)), 1), round(float(np.percentile(np.abs(errs), 90)), 1))
    print(stem, "notes", len(errs), "median cents", res[stem][1], "p90 |cents|", res[stem][2])
