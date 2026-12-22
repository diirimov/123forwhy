"""python3 jl_check.py DIR: lead and bass pitch vs score, clicks, clipping, first sound, melody distance (interval-rhythm)."""
import sys, json, glob, os, numpy as np, soundfile as sf, itertools
from jl_inst import f0_near
d = sys.argv[1]
def seq(c, t0, bars):
    b = 240 / c["bpm"]; return [(round((z["t"] - t0) / b * 16), z.get("midi", z.get("m"))) for z in c["notes"]["lead"] if t0 - .01 <= z["t"] < t0 + bars * b]
for f in sorted(glob.glob(f"{d}/JAKE_LEG_*.wav")):
    n = os.path.basename(f)[:-4]; c = json.load(open(f"{d}/cues/{n}_BEATS.json")); y, sr = sf.read(f); m = y.mean(1)
    print("==", n, "first |x|>.05 at %.1f ms" % (1000 * np.argmax(np.abs(m) > .05) / sr), "end rms", float(np.sqrt((m[-480:] ** 2).mean())), "notes", {k: len(v) for k, v in c["notes"].items()}, "steps", len(c["footsteps"]), "corr %.2f" % np.corrcoef(y.T)[0, 1])
    for lay, tr in (("lead", dict(A=["harp"], B=["tpt", "harp"], C=["gtr"])[n[9]]), ("bass", ["bass"])):
        ns = c["notes"].get(lay)
        if not ns: print("   no log for", lay, c["notes"].keys()); continue
        x = sum(sf.read(f"{d}/stems/{n}/{k}.flac")[0].mean(1) for k in tr); er = []
        for z in ns:
            mi = z.get("midi", z.get("m")); i = int(z["t"] * sr); q = x[i + int(.03 * sr): i + int(max(.09, z["d"] if "d" in z else .12) * sr)]
            if len(q) < 3000: q = np.pad(q, (0, 3000 - len(q)))
            er.append(100 * (f0_near(q, mi, 0, .4)[0] - mi))
        print("  ", lay, "median %.0f c, |max| %.0f c" % (np.median(er), np.max(np.abs(er))), "off>35c:", [(round(z["t"], 2), z.get("midi", z.get("m")), int(e)) for z, e in zip(ns, er) if abs(e) > 35][:8])
    print("   bar1-2:", seq(c, 0, 2))
