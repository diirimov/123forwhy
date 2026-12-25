"""python3 pack.py: sings both choirs and writes every choir recording they really use to ../samples (24-bit FLAC + index). The approved band keeps playing from ../../previews_v2/samples"""
import importlib, os, samp, render_choir as RC, song_v1 as V
from choirlib import sing_part
from scrof2 import Court
samp.reset(); D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP)
for v in "ab":
    C = importlib.import_module("choir_" + v)
    for part in "SATB": k = dict(C.MIX[part]); g = k.pop("g"); p = k.pop("p"); sing_part(D, "x", part, {b: getattr(C, part + "_")[o] for b, o in C.ORDER.items()}, g, p, **k)
samp.pack(samp.USED); r = {k: v for k, v in samp.USED.items() if k[1].startswith("roy")}; print(len(r), "sections,", sum(len(v) for v in r.values()), "recordings")
