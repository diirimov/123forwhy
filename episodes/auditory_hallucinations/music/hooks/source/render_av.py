"""Render the hooks: python3 render_av.py 1 2 3 [--stems DIR]. Writes ../VOICES_MUSIC_V*.wav (48 kHz/24-bit, 15.000 s)
and ../cues/*_BEATS.json. Needs VCSL_DIR and VSCO2_DIR (CC0 libraries, see ../README.md). Deterministic."""
import os, sys, json, importlib
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def tone(x):
    x = filt(x, "peak", 260, .8, -1.2)
    return filt(x, "highshelf", 11500, .7, -1.5)


def render(k, stems=None):
    mod = importlib.import_module(f"av_v{k}")
    s = mod.build()
    m, st = mix(s, mod.MIX, mod.DELAY)
    out, info = master(m, s.N, -12.5, tone=tone, fade_out=.12)
    sf.write(os.path.join(OUT, s.name + ".wav"), dither24(out, seed=ord(str(k))), SR, subtype="PCM_24")
    info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
    os.makedirs(os.path.join(OUT, "cues"), exist_ok=True)
    meta = dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, beat_s=s.beat, bar_s=s.bar,
                duration_s=s.length, payoff_s=round(s.t(2), 4), final_hit_s=round(s.final_t, 4), stops=s.stop_marks,
                sections=s.sections, chords=s.chords, cues=s.cues, kicks=[round(t, 4) for t in sorted(s.kicks)],
                beats=[round(i * s.beat, 4) for i in range(int(s.length / s.beat) + 1)], notes=s.notes, master=info)
    json.dump(meta, open(os.path.join(OUT, "cues", s.name + "_BEATS.json"), "w"), indent=1)
    if stems:
        d = os.path.join(stems, s.name)
        os.makedirs(d, exist_ok=True)
        for nm, y in dict(st, premaster=m).items():
            sf.write(os.path.join(d, nm + ".wav"), y[:s.N], SR, subtype="FLOAT")
    print(s.name, json.dumps(info))


if __name__ == "__main__":
    a = sys.argv[1:]
    d = a.pop(a.index("--stems") + 1) if "--stems" in a else None
    for k in [x for x in a if x != "--stems"] or "123":
        render(k, d)
