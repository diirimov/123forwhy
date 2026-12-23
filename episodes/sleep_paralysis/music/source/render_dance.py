"""python3 render_dance.py [1 2 3] [--stems DIR] -> ../dance/*.wav (48 kHz / 24-bit stereo, 20.000 s) + ../dance/cues/*.json
Needs VCSL_DIR and VSCO2_DIR (see ../README.md). Deterministic."""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt, butter
from gw_mix import mix
from kz_master import master, dither24
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../dance"))
TARGET = -11.5


def tone(x):
    """bus: mud dip, presence and air, mono below 120 Hz, then a gentle soft-clip so the limiter does not have to pump"""
    x = filt(filt(x, "peak", 280, .8, -1.5), "highshelf", 7500, .7, -3.0)
    side = butter((x[:, 0] - x[:, 1]) / 2, "high", 120)
    mid = x.mean(1)
    side = side + .55 * butter(side, "high", 250)
    x = np.stack([mid + side, mid - side], 1)
    k = np.abs(x).max() * .8                                   # only the tallest peaks are rounded
    return np.tanh(x / k * .8) * k / .8


def render(k, stems=None):
    mod = importlib.import_module(f"dance{k}")
    s = mod.build()
    m, st = mix(s, mod.MIX, mod.DELAY)
    out, info = master(m, s.N, TARGET, tone=tone, fade_out=.06)
    sf.write(f"{OUT}/{s.name}.wav", dither24(out, seed=int(k)), SR, subtype="PCM_24")
    info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, duration_s=s.length, final_hit_s=round(s.final_t, 4), stops=s.stop_marks, sections=s.sections, chords=s.chords,
                   cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)], notes=s.notes, master=info), open(f"{OUT}/cues/{s.name}_BEATS.json", "w"), indent=1)
    if stems:
        d = f"{stems}/{s.name}"; os.makedirs(d, exist_ok=True)
        for nm, y in dict(st, premaster=m).items():
            sf.write(f"{d}/{nm}.wav", y[:s.N], SR, subtype="FLOAT")
    print(s.name, json.dumps(info), flush=True)


if __name__ == "__main__":
    a = sys.argv[1:]
    d = a.pop(a.index("--stems") + 1) if "--stems" in a else None
    for k in [x for x in a if x != "--stems"] or "123":
        render(k, d)
