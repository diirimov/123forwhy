"""quick analysis of a sketch/prototype: benchmark fingerprint (analyse.py) + per-stem loudness share"""
import sys, json
import numpy as np, pyloudnorm as pyln
import analyse as A
from dsp import SR

def fingerprint(path, bpm, swing, start=0.0, nbars=4):
    r = A.analyse(path, path, bpm, start, nbars, swing)
    keys = ["lufs", "kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db", "octaves_db", "bass_8ths_first_bars",
            "bass_octave_jumps_per_bar", "mid_space_frac(<-9dB)", "side_to_mid_db", "profile16_db"]
    return {k: r[k] for k in keys}

def stem_share(report):
    meter = pyln.Meter(SR)
    out = {}
    for k, y in report.items():
        if np.max(np.abs(y)) < 1e-6:
            continue
        L = meter.integrated_loudness(y)
        out[k] = round(L, 1)
    return dict(sorted(out.items(), key=lambda kv: -kv[1]))

if __name__ == "__main__":
    p, bpm, sw = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    st = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
    nb = int(sys.argv[5]) if len(sys.argv) > 5 else 4
    print(json.dumps(fingerprint(p, bpm, sw, st, nb), indent=0))
