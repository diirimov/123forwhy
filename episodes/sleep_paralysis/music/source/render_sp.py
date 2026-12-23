"""python3 render_sp.py [1 2 3 full full_r2] [--stems DIR]: writes ../SLEEP_PARALYSIS_V*.wav (48 kHz / 24-bit stereo, 15.000 s) and
../cues/*_BEATS.json. Needs VCSL_DIR and VSCO2_DIR (see ../README.md). Deterministic."""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix
import sp_kit as P
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
TARGET = -12.5


def tone(x):
    return filt(filt(x, "peak", 260, .8, -1.2), "highshelf", 11500, .7, -1.5)


def render(k, stems=None):
    mod = importlib.import_module({"full": "sp_v2_full", "full_r2": "sp_v2_full_r2"}.get(k, f"sp_v{k}"))
    s = mod.build()
    m, st = mix(s, mod.MIX, mod.DELAY)
    out, info = master(m, s.N, TARGET, tone=tone, fade_out=.004 if k.startswith("full") else .12)   # the full track loops: no fade
    sf.write(f"{OUT}/{s.name}.wav", dither24(out, seed=2 if k.startswith("full") else int(k)), SR, subtype="PCM_24")
    info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
    meta = dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, beat_s=s.beat, bar_s=s.bar,
                duration_s=s.length, final_hit_s=round(s.final_t, 4), stops=s.stop_marks, sections=s.sections, chords=s.chords,
                cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)],
                beats=[round(i * s.beat, 4) for i in range(int(round(s.length / s.beat, 6)) + 1)], notes=s.notes, mix=mod.MIX, master=info,
                whisper_slots_filled=sorted({f"{a}:{b}" for a, b in P.USED_SLOTS}))
    json.dump(meta, open(f"{OUT}/cues/{s.name}_BEATS.json", "w"), indent=1)
    if stems:
        d = f"{stems}/{s.name}"; os.makedirs(d, exist_ok=True)
        for f in os.listdir(d): os.remove(f"{d}/{f}")
        for nm, y in dict(st, premaster=m).items():
            sf.write(f"{d}/{nm}.wav", y[:s.N], SR, subtype="FLOAT")
    print(s.name, json.dumps(info))


if __name__ == "__main__":
    a = sys.argv[1:]
    d = a.pop(a.index("--stems") + 1) if "--stems" in a else None
    for k in [x for x in a if x != "--stems"] or "123":
        render(k, d)
