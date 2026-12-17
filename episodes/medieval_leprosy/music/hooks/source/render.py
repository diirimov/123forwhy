"""MEDIEVAL LEPROSY -- render one or all hook previews.

usage:  python3 render.py 1|2|3|all [--cand K] [--stems] [--out DIR]
writes  ../LEPROSY_HOOK_<X>_<NAME>.wav (48 kHz / 24-bit stereo, -13.0 LUFS, <= -1.2 dBTP) and ../cues/<X>_CUES.json
"""
import os, sys, json, importlib, time
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import song as SG
from song import SR

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))
NAMES = {"1": "LEPROSY_HOOK_1_MEDIEVAL_BOUNCE", "2": "LEPROSY_HOOK_2_DARK_FOLK_CLUB", "3": "LEPROSY_HOOK_3_CURSED_FESTIVAL"}
TARGET = -13.0


def render(v, cand=None, stems=False, out=OUT, tag=""):
    t0 = time.time()
    mod = importlib.import_module(f"score_{v}")
    S = mod.build(cand) if cand else mod.build()
    m, st = SG.mix(S, mod.MIX)
    y, info = SG.master(m, S.dur, target=TARGET)
    name = NAMES[v] + tag
    p = os.path.join(out, name + ".wav")
    sf.write(p, y, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    rep = dict(file=os.path.basename(p), lufs=round(meter.integrated_loudness(y), 2),
               true_peak_dbtp=round(SG.true_peak(y), 2), duration_s=round(len(y) / SR, 3), **info,
               render_s=round(time.time() - t0, 1))
    print(json.dumps(rep))
    os.makedirs(os.path.join(out, "cues"), exist_ok=True)
    json.dump(SG.cue_sheet(S, dict(master=rep)), open(os.path.join(out, "cues", f"{v.upper()}{tag}_CUES.json"), "w"),
              indent=1)
    if stems:
        d = os.path.join(out, "stems", v)
        os.makedirs(d, exist_ok=True)
        n = len(y)
        for k, x in st.items():
            sf.write(os.path.join(d, k + ".wav"), x[:n].astype(np.float32), SR, subtype="FLOAT")
    return p, rep


if __name__ == "__main__":
    a = sys.argv[1:]
    cand = int(a[a.index("--cand") + 1]) if "--cand" in a else None
    out = a[a.index("--out") + 1] if "--out" in a else OUT
    tag = f"_cand{cand}" if cand else ""
    for v in (["1", "2", "3"] if a[0] == "all" else [a[0]]):
        render(v, cand, "--stems" in a, out, tag)
