"""python3 notation.py [cues dir] > ../NOTATION.txt : every written part, 16 steps per bar, straight from the cue files. Bar 1 = the drop; bars 0, -1, -2 are the opening"""
import json, glob, os, sys
N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N[int(m) % 12] + str(int(m) // 12 - 1); d = sys.argv[1] if len(sys.argv) > 1 else "../cues"
for f in sorted(glob.glob(f"{d}/SCURVY*_BEATS.json")):
    c = json.load(open(f)); six = 15 / c["bpm"]; print(f"\n=== {os.path.basename(f)[:-11]}   {c['bpm']} BPM, position of the off 16th {c['swing_16th']} (.5 = straight), drop (bar 1) at {c['drop']} s, 60 s   (each cell = one 16th, '-' = still sounding)")
    for lane, L in c["notes"].items():
        if lane in ("kick", "snare"): continue
        print(f"  {lane}"); G = {}
        for z in L:
            k = int(round((z["t"] - c["drop"]) / six - (.13 if c["swing_16th"] > .55 and round((z["t"] - c["drop"]) / six) % 2 else 0))); b, s = k // 16, k % 16; g = G.setdefault(b, ["."] * 16); n = nm(z["midi"]); g[s] = n if g[s] in (".", "-") else g[s] + "/" + n
            for j in range(k + 1, k + max(1, int(round(z["dur"] / six)))):
                h = G.setdefault(j // 16, ["."] * 16); h[j % 16] = "-" if h[j % 16] == "." else h[j % 16]
        last = None
        for b in sorted(G): t = " ".join("%-4s" % x for x in G[b]); print(f"    bar {b + 1:3d}: " + (t if t != last else '(same)')); last = t
    print("  cues: " + "; ".join(f"{q['t']:.2f} {q['what']}" for q in c["cues"]))
