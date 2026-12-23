"""python3 notation.py [dir with cues] : every written part of the three demos on a 16-step grid, from the cue files"""
import json, sys, os
N = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1); d = sys.argv[1] if len(sys.argv) > 1 else ".."
for x in "ABC":
    c = json.load(open(f"{d}/cues/THE_WEREWOLF_MEDICINE_{x}_BEATS.json")); print(f"\n=== {x}: {c['bpm']} BPM, 16th swing {c['swing_16th']}, upbeat {c['upbeat_beats']} beat(s), full groove at {c['full_groove']} s (bar 3)")
    for k, v in c["notes"].items():
        if k in ("kick", "snare"): continue
        print(f"[{k}]"); g = {}
        for z in v:
            b, s = z["bar"], z["step"]
            if s < 0: b, s = b - 1, s + 16
            elif s >= 16: b, s = b + 1, s - 16
            g.setdefault(b, {})[int(s)] = (nm(int(z["midi"])), z["dur"])
        st = 15 / c["bpm"]
        for b in sorted(g):
            r = ["."] * 16
            for s, (n, du) in g[b].items():
                r[s] = n
                for q in range(s + 1, min(16, s + max(1, int(round(du / st + .15))))):
                    if r[q] == ".": r[q] = "-"
            for s, (n, du) in g[b].items(): r[s] = n
            print(f"  b{b}  " + " | ".join(" ".join(r[i:i + 4]) for i in range(0, 16, 4)))
