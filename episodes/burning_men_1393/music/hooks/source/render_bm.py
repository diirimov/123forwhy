"""python3 render_bm.py 1 2 3 [--stems DIR]  -> ../BURNING_MEN_V*.wav (48 kHz / 24-bit, 15.000 s) + ../cues/*.json
Needs VCSL_DIR and VSCO2_DIR (CC0, github.com/sgossner/VCSL and /VSCO-2-CE). Deterministic."""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
MODS = {"1": "v1_royal_madness", "2": "v2_dance_until_you_burn", "3": "v3_kings_last_ball"}


def tone(x): return filt(filt(x, "peak", 260, .8, -1.2), "highshelf", 11500, .7, -1.0)


def render(k, stems=None):
    mod = importlib.import_module(MODS[k]); s = mod.build(); m, st = mix(s, mod.MIX, mod.DELAY)
    out, info = master(m, s.N, -12.5, tone=tone, fade_out=.12)
    sf.write(f"{OUT}/{s.name}.wav", dither24(out, seed=ord(k)), SR, subtype="PCM_24"); info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
    os.makedirs(OUT + "/cues", exist_ok=True)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, beat_s=s.beat, bar_s=s.bar, duration_s=15.0, final_hit_s=round(s.final_t, 4), stops=getattr(s, 'stop_marks', []), sections=s.sections,
                   chords=s.chords, cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)], beats=[round(i * s.beat, 4) for i in range(int(15 / s.beat) + 1)], notes=s.notes, master=info),
              open(f"{OUT}/cues/{s.name}_BEATS.json", "w"), indent=1)
    if stems:
        d = os.path.join(stems, "v" + k); os.makedirs(d, exist_ok=True)
        for nm, y in dict(st, premaster=m).items(): sf.write(f"{d}/{nm}.wav", y[:s.N], SR, subtype="FLOAT")
    print(s.name, json.dumps(info))


if __name__ == "__main__":
    a = sys.argv[1:]; d = a.pop(a.index("--stems") + 1) if "--stems" in a else None
    from multiprocessing import get_context
    with get_context("spawn").Pool(3) as p: p.starmap(render, [(k, d) for k in [x for x in a if x != "--stems"] or "123"], 1)
