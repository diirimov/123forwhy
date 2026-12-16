"""QA of the prototype: groove fingerprint per section, stem levels, short-term loudness, clicks."""
import os, sys, json, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln
import analyse as A
from proto import C, BPM, SWING
HERE = os.path.dirname(os.path.abspath(__file__))
W = os.path.join(HERE, "..", "..", "PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav")
x, sr = sf.read(W)
m = pyln.Meter(sr)
out = {}
for name, b0, nb in (("statement", 0, 3), ("climax", 4, 4)):
    r = A.analyse(name, W, BPM, C.t(b0, 0), nb, SWING)
    out[name] = {k: r[k] for k in ("lufs", "kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db",
                                   "bass_distinct_per_bar", "bass_octave_jumps_per_bar", "bass_8ths_first_bars",
                                   "side_to_mid_db", "mid_space_frac(<-9dB)")}
    out[name]["oct"] = r["octaves_db"]
    out[name]["sub16"] = r["profile16_db"]["sub"]
    out[name]["bass16"] = r["profile16_db"]["bass"]
    out[name]["high16"] = r["profile16_db"]["high"]
# short-term loudness (3 s windows, 1 s hop)
st = []
for t in np.arange(0, 15.1, 1.0):
    seg = x[int(t * sr): int((t + 3) * sr)]
    st.append(round(m.integrated_loudness(seg), 1))
out["short_term_3s"] = st
# stems
sd = os.path.join(HERE, "..", "sketches", "stems")
lv = {}
for p in sorted(glob.glob(sd + "/*.wav")):
    y, _ = sf.read(p)
    L = m.integrated_loudness(y) if np.abs(y).max() > 1e-6 else -99
    lv[os.path.basename(p)[:-4]] = round(L, 1)
out["stem_lufs_premaster"] = lv
# clicks: sample-to-sample jumps vs local level
d = np.abs(np.diff(x, axis=0)).max(1)
out["max_diff"] = round(float(d.max()), 3)
print(json.dumps(out, indent=0))
