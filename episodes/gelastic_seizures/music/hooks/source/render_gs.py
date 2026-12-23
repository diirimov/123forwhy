"""python3 render_gs.py [1 2 3]  ->  ../0N_*.wav (48 kHz / 24-bit / 15.000 s), ../instrumentals/, stems in $GS_STEMS.
The instrumental is the same session without the voice group, mastered to the same loudness."""
import importlib
import json
import os
import sys
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, filt
from song import N
import mix as M
from cp_mix import mix

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
TARGET = -12.0


def tone(x):
    return filt(filt(x, "peak", 260, .8, -1.2), "highshelf", 11500, .7, -1.0)


def render(k):
    mod = importlib.import_module(f"hook_{k}")
    s = mod.build()
    m, st = mix(s, mod.MIX, mod.DELAY)
    out, info = M.master(m, TARGET, tone=tone, fade_out=.25)
    sf.write(f"{OUT}/{s.name}.wav", M.dither24(out, k), SR, subtype="PCM_24")
    for t in [t for t in s.tracks if t.startswith("laugh")]:
        del s.tracks[t]
    m2, _ = mix(s, mod.MIX, mod.DELAY)
    o2, _ = M.master(m2, TARGET, tone=tone, fade_out=.25)
    os.makedirs(f"{OUT}/instrumentals", exist_ok=True); os.makedirs(f"{OUT}/cues", exist_ok=True)
    sf.write(f"{OUT}/instrumentals/{s.name}_NO_LAUGH.wav", M.dither24(o2, k), SR, subtype="PCM_24")
    if os.environ.get("GS_STEMS"):
        d = os.path.join(os.environ["GS_STEMS"], str(k)); os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            if f.endswith(".npy"):
                os.remove(os.path.join(d, f))
        for n_, y in st.items():
            np.save(f"{d}/{n_}.npy", y[:N].astype(np.float32))
    info.update(lufs=round(pyln.Meter(SR).integrated_loudness(out), 2))
    json.dump(dict(title=s.title, bpm=s.bpm, key=s.key, swing_16th=s.swing, final_hit_s=round(s.final_t, 4), chords=s.chords,
                   kicks=[round(float(t), 4) for t in s.kicks], laughs=s.laughs, cues=sorted(s.cues, key=lambda c: c["t"]),
                   notes=s.notes, master={a: float(b) for a, b in info.items()}), open(f"{OUT}/cues/{s.name}.json", "w"), indent=1)
    print(k, s.name, info, flush=True)


if __name__ == "__main__":
    for k in ([int(a) for a in sys.argv[1:]] or [1, 2, 3]):
        render(k)
