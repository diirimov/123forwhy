"""Voice prominence: at every VOX cue, the voice stems' level vs the rest of the mix in the 300 Hz - 5 kHz band
(where a shout is heard), over the syllable (cue - 30 ms .. cue + 220 ms).
usage: python3 voxcheck.py NAME"""
import os, sys, json
import numpy as np, soundfile as sf
from groove import band, db
HERE = os.path.dirname(os.path.abspath(__file__))
name = sys.argv[1]
d = os.path.join(HERE, "..", "stems", name)
meta = json.load(open(os.path.join(HERE, "..", "cues", name + "_BEATS.json")))
pm, sr = sf.read(os.path.join(d, "premaster.flac"))
vox = sum(sf.read(os.path.join(d, f))[0] for f in os.listdir(d) if f.startswith(("vox", "fx_voice")))
mus = pm - vox
bv, bm = band(vox.mean(axis=1), 300, 5000, sr), band(mus.mean(axis=1), 300, 5000, sr)
for c in meta["cues"]:
    if c["kind"] != "VOX":
        continue
    a, b = int((c["t"] - 0.03) * sr), int((c["t"] + 0.22) * sr)
    print(f'{c["t"]:7.3f}  voice-vs-music {db(np.sqrt(np.mean(bv[a:b]**2))) - db(np.sqrt(np.mean(bm[a:b]**2))):+5.1f} dB  {c["label"]}')
