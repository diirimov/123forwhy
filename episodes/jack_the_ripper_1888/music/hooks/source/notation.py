"""python3 notation.py : writes ../NOTATION.txt, the written parts of the three previews on a 16-step grid (from the cue files)"""
import json, os
from render import MOD, OUT, TMP
import sys, importlib
N = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: f"{N[int(round(m)) % 12]}{int(round(m)) // 12 - 1}"; src = TMP if "--tmp" in sys.argv else OUT; o = []
for x in "123":
    m = importlib.import_module(MOD[x]); c = json.load(open(f"{src}/cues/{m.NAME}_BEATS.json")); o += ["=" * 150, f"{m.NAME}   {c['bpm']} BPM, position of the 2nd 16th in its 8th: {c['swing_16th']}", "", *(m.__doc__ or "").split("\n"), "", "each cell is a 16th; '-' = the note goes on; bar | beat 1 | beat 2 | beat 3 | beat 4", ""]
    for b in range(1, 10):
        rows = []
        for lane, q in c["notes"].items():
            g = ["."] * 16; hit = False; st16 = 15 / c["bpm"]
            for z in sorted(q, key=lambda z: z["step"]):
                if z["bar"] != b: continue
                i = int(z["step"]); hit = True; tok = nm(z["midi"]) if lane not in ("kick", "snare", "clock", "hoof", "claps") else {"clock": "tk", "hoof": "hf"}.get(lane, "x"); g[i] = tok if g[i] == "." else g[i] + "+" + tok
                for j in range(i + 1, min(16, i + int(round(z["dur"] / st16 + .2)))): g[j] = "-" if g[j] == "." else g[j]
            if hit: rows.append(f"  {lane:8s}| " + " | ".join(" ".join(f"{v:4s}" for v in g[k:k + 4]) for k in (0, 4, 8, 12)))
        if rows: o += [f"bar {b}"] + rows
open(f"{OUT}/NOTATION.txt", "w").write("\n".join(o) + "\n"); print(len(o), "lines")
