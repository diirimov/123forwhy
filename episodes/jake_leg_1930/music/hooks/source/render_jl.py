"""Render the JAKE LEG hooks:  python3 render_jl.py [a b c|all] [--stems] [--out DIR]
-> ../JAKE_LEG_<X>_*.wav (48 kHz / 24 bit), ../cues/<NAME>_BEATS.json (every footstep with foot and kind, for the walk
animation), optional ../stems/<NAME>/*.flac. Deterministic. Shared mix (gw_mix) and master (kz_master), -13 LUFS."""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix
import mix as MX
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, ".."))


def tone(x):
    x = filt(x, "peak", 260, 0.8, -1.0)
    return filt(x, "highshelf", 11500, 0.7, -1.5)


def render(k, out=OUT, stems=False):
    mod = importlib.import_module(f"hook_{k}")
    if MX._IR is None: MX._IR = MX._irs()
    s = mod.build(); m, st = mix(s, mod.MIX, mod.DELAY)
    if hasattr(mod, "BUS"): m = mod.BUS(s, m)
    y, info = master(m, s.N, -13.0, tone=getattr(mod, "TONE", tone), fade_out=0.25)
    y = dither24(y, seed=ord(k)); p = os.path.join(out, s.name + ".wav"); os.makedirs(out, exist_ok=True)
    sf.write(p, y, SR, subtype="PCM_24")
    info.update(lufs=round(pyln.Meter(SR).integrated_loudness(y), 2), seconds=round(len(y) / SR, 3))
    beats = [dict(i=i, t=round(s.t(i // 4, 4 * (i % 4)), 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(int(s.length / s.beat) + 1) if s.t(i // 4, 4 * (i % 4)) < s.length]
    os.makedirs(f"{out}/cues", exist_ok=True)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, duration_s=s.length, final_hit_s=round(s.final_t, 4),
                   footsteps=sorted(s.steps, key=lambda z: z["t"]), sections=s.sections, chords=s.chords, cues=sorted(s.cues, key=lambda c: c["t"]),
                   kicks=[round(t, 4) for t in sorted(s.kicks)], beats=beats, notes={a: sorted(b, key=lambda z: z["t"]) for a, b in s.notes.items()}, master=info),
              open(f"{out}/cues/{s.name}_BEATS.json", "w"), indent=1)
    if stems:
        d = f"{out}/stems/{s.name}"; os.makedirs(d, exist_ok=True)
        g = min(1.0, 0.89 / max(np.abs(v[:s.N]).max() for v in [m, *st.values()]))
        for a, b in {**st, "premaster": m}.items():
            if np.any(b[:s.N]): sf.write(f"{d}/{a}.flac", b[:s.N] * g, SR, subtype="PCM_24")
    print(s.name, json.dumps(info)); return p, s


if __name__ == "__main__":
    a = sys.argv[1:]; out = a[a.index("--out") + 1] if "--out" in a else OUT
    ks = [x for x in a if x in ("a", "b", "c")] or ["a", "b", "c"]
    for k in ks: render(k, out, "--stems" in a)
