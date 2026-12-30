"""python3 longer.py : writes ../samples_extra: recordings of the women that the approved piece only needed for short notes, kept long enough for the slow figure of the new intro (needs the full sample bank in ~/.cache/hms; only to be run again if the intro asks for other notes)"""
import json, os, pickle, glob, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + "/../samples_extra"; PACK = HERE + "/../../previews/samples"; os.makedirs(OUT, exist_ok=True)
WANT = dict(roys_f=(70, 74), roya_f=(70, 74)); KEEP = 1.6
for name, notes in WANT.items():
    full = pickle.load(open(glob.glob(os.path.expanduser(f"~/.cache/hms/laf_cache/bank_{name}_*.pkl"))[0], "rb")); Z = json.load(open(f"{PACK}/bank_{name}.json"))["zones"]; assert [round(m, 6) for m, _ in full] == [round(z[0], 6) for z in Z]
    a, I = sf.read(f"{PACK}/bank_{name}.flac")[0], json.load(open(f"{PACK}/bank_{name}.json")); out, o = [], 0; L = []
    for i, (m, x) in enumerate(full):
        if not any(abs(m - n) < .3 for n in notes): continue
        x = x[: int(KEEP * 48000)]; q = a[Z[i][1]: Z[i][1] + Z[i][2]] * I["scale"]; print(name, i, round(m, 2), "%.2f -> %.2f s, same recording: %.1e" % (len(q) / 48000, len(x) / 48000, np.abs(x[: len(q)] - q).max())); L.append([i, o, len(x)]); o += len(x); out.append(x)
    y = np.concatenate(out); sc = float(np.abs(y).max() / .95); sf.write(f"{OUT}/bank_{name}.flac", y / sc, 48000, subtype="PCM_24"); json.dump(dict(scale=sc, longer=L), open(f"{OUT}/bank_{name}.json", "w"))
