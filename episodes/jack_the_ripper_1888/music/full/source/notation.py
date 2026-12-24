"""python3 notation.py : ../NOTATION.txt, the written parts of the whole song on a 16-step grid"""
import json, os
import devils_violin as m
O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); c = json.load(open(f"{O}/{m.NAME}_BEATS.json")); N = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda q: f"{N[int(round(q)) % 12]}{int(round(q)) // 12 - 1}"
o = [m.__doc__, "", "each cell is a 16th; '-' = the note goes on; bar | beat 1 | beat 2 | beat 3 | beat 4", ""]
for b in range(1, 35):
    rows = []
    for lane, q in c["notes"].items():
        g = ["."] * 16; hit = False; st16 = 15 / c["bpm"]
        for z in sorted(q, key=lambda z: z["step"]):
            if z["bar"] != b: continue
            i = int(z["step"]); hit = True; tok = nm(z["midi"]) if lane not in ("kick", "snare", "clock") else {"clock": "tk"}.get(lane, "x"); g[i] = tok if g[i] == "." else g[i] + "+" + tok
            for j in range(i + 1, min(16, i + int(round(z["dur"] / st16 + .2)))): g[j] = "-" if g[j] == "." else g[j]
        if hit: rows.append(f"  {lane:8s}| " + " | ".join(" ".join(f"{v:4s}" for v in g[k:k + 4]) for k in ((0, 4) if b == 25 else (0, 4, 8, 12))))
    o += [f"bar {b}   {c['bars'][b - 1]:.2f} s   chop chord {m.CHOP[b - 1]}   bass {m.ROOT[b - 1]}"] + rows
open(f"{O}/NOTATION.txt", "w").write("\n".join(o) + "\n"); print(len(o), "lines")
