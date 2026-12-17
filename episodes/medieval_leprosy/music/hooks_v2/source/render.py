"""MEDIEVAL LEPROSY hooks V2 -- render one or all previews.

usage:  python3 render.py 1|2|3|all [--stems]
writes  ../LEPROSY_V2_HOOK_<X>_<NAME>.wav (48 kHz / 24-bit, -13.0 LUFS, <= -1.3 dBTP), ../cues/<X>_CUES.json,
        with --stems ../stems/<X>/<track>.wav (post-fader, pre-master, same gain as the master's input stage)
"""
import os, sys, json, importlib, time
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import v2
from engine import SR

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))
NAMES = {"1": "LEPROSY_V2_HOOK_1_MEDIEVAL_BOUNCE", "2": "LEPROSY_V2_HOOK_2_DARK_FOLK_CLUB",
         "3": "LEPROSY_V2_HOOK_3_CURSED_FESTIVAL"}


def render(v, stems=False):
    t0 = time.time()
    mod = importlib.import_module(f"score_{v}")
    S = mod.build()
    st = v2.mix(S, mod.MIX)
    full = sum(st.values())
    y, info = v2.master(full, S.dur)
    p = os.path.join(OUT, NAMES[v] + ".wav")
    sf.write(p, y, SR, subtype="PCM_24")
    rep = dict(file=os.path.basename(p), lufs=round(pyln.Meter(SR).integrated_loudness(y), 2),
               true_peak_dbtp=round(v2.true_peak(y), 2), duration_s=round(len(y) / SR, 3),
               **{k: v for k, v in info.items() if k not in ("pre", "drive")}, render_s=round(time.time() - t0, 1))
    print(json.dumps(rep))
    os.makedirs(os.path.join(OUT, "cues"), exist_ok=True)
    json.dump(v2.cue_sheet(S, dict(master=rep)), open(os.path.join(OUT, "cues", f"{v}_CUES.json"), "w"), indent=1)
    if stems:
        d = os.path.join(OUT, "stems", v)
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            os.remove(os.path.join(d, f))
        g = info["pre"] * info["drive"]
        for k, x in st.items():
            sf.write(os.path.join(d, k + ".wav"), (x[:len(y)] * g * 0.5).astype(np.float32), SR, subtype="FLOAT")
    return rep


if __name__ == "__main__":
    a = sys.argv[1:]
    for v in (["1", "2", "3"] if a[0] == "all" else [a[0]]):
        render(v, "--stems" in a)
