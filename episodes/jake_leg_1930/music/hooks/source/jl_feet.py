"""python3 jl_feet.py DIR: how clearly each footstep reads over the rest of the mix (dB, best of 3 bands, first 40 ms)."""
import sys, json, glob, os, numpy as np, soundfile as sf
import jl_inst as J
d = sys.argv[1]
for f in sorted(glob.glob(f"{d}/JAKE_LEG_*.wav")):
    n = os.path.basename(f)[:-4]; c = json.load(open(f"{d}/cues/{n}_BEATS.json")); S = f"{d}/stems/{n}/"
    a = sf.read(S + "steps.flac")[0].mean(1); r = sf.read(S + "premaster.flac")[0].mean(1) - a; out = {}
    B = [(J.flt(a, lo, hi, 4), J.flt(r, lo, hi, 4)) for lo, hi in ((200, 700), (700, 2500), (2500, 8000))]
    for z in c["footsteps"]:
        i = int((z["t"] - .004) * 48000); w = slice(max(i, 0), i + 1920)
        g = max(10 * np.log10((p[w] ** 2).mean() / (q[w] ** 2).mean() + 1e-9) for p, q in B); st = round((z["t"] * c["bpm"] / 60 % 4) * 4, 1)
        out.setdefault((z["kind"][0]), []).append((g, round(z["t"], 2)))
    print(n, {k: ("median %.1f" % np.median([g for g, _ in v]), "min %.1f" % min(v)[0], len(v)) for k, v in out.items()})
