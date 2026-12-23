"""Render the hooks: python3 render_be.py [1 2 3] [--stems DIR]. Writes ../BORROWED_EYES_V*.wav (48 kHz, 24-bit, 15.000 s) and
../cues/*_BEATS.json. Needs VCSL_DIR and VSCO2_DIR (CC0 libraries, see ../README.md). Deterministic."""
import importlib
import json
import os
import sys
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from be_master import dither24, master
from dsp import SR
from gw_mix import mix

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def render(k, stems=None):
    mod = importlib.import_module(f"be_v{k}")
    s = mod.build()
    m, st = mix(s, mod.MIX, mod.DELAY)
    loop = getattr(mod, "LOOP", False)
    out, info = master(m, s.N, tone=getattr(mod, "tone", None), loop=loop)
    sf.write(os.path.join(OUT, s.name + ".wav"), dither24(out, seed=ord(str(k))), SR, subtype="PCM_24")
    info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
    os.makedirs(os.path.join(OUT, "cues"), exist_ok=True)
    meta = dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, beat_s=s.beat, bar_s=s.bar, duration_s=s.length,
                seamless_loop=loop, sections=s.sections, chords=s.chords, cues=sorted(s.cues, key=lambda c: c["t"]),
                kicks=[round(t, 4) for t in sorted(s.kicks)], beats=[round(i * s.beat, 4) for i in range(int(s.length / s.beat - 1e-6) + 1)],
                notes=s.notes, master=info)
    json.dump(meta, open(os.path.join(OUT, "cues", s.name + "_BEATS.json"), "w"), indent=1)
    if stems:
        d = os.path.join(stems, s.name)
        os.makedirs(d, exist_ok=True)
        for nm, y in dict(st, premaster=m).items():
            sf.write(os.path.join(d, nm + ".wav"), y, SR, subtype="FLOAT")
    print(s.name, json.dumps(info))


if __name__ == "__main__":
    a = sys.argv[1:]
    d = a.pop(a.index("--stems") + 1) if "--stems" in a else None
    for k in [x for x in a if x != "--stems"] or "123":
        render(k, d)
