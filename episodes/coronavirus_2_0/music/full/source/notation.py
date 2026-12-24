"""python3 notation.py > ../NOTATION.txt : the written parts of the three demos, 16 steps per bar, straight from the cue files"""
import json, glob, os, sys
N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N[int(m) % 12] + str(int(m) // 12 - 1); d = sys.argv[1] if len(sys.argv) > 1 else "../cues"
for f in sorted(glob.glob(f"{d}/CORONAVIRUS*_BEATS.json")):
    c = json.load(open(f)); print(f"\n=== {os.path.basename(f)[:-11]}   {c['bpm']} BPM, swing {c['swing_16th']}, bar 1 at {c['first_downbeat']} s, full groove at {c['full_groove']} s, final hit {c['final_hit']} s   (each cell = one 16th, '-' = still sounding; bar 0 = upbeat)")
    for lane, L in c["notes"].items():
        if lane in ("kick", "snare"): continue
        print(f"  {lane}"); bars = sorted({(z["bar"] if z["step"] >= 0 else z["bar"] - 1) for z in L}); six = 15 / c["bpm"]
        for b in bars:
            g = ["."] * 16
            for z in L:
                bb, st = (z["bar"], z["step"]) if z["step"] >= 0 else (z["bar"] - 1, z["step"] + 16)
                if bb != b: continue
                k = int(st); n = nm(z["midi"]); g[k] = n if g[k] in (".", "-") else g[k] + "/" + n
                for j in range(k + 1, min(16, k + max(1, int(round(z["dur"] / six))))): g[j] = "-" if g[j] == "." else g[j]
            print(f"    bar {b}: " + " ".join("%-4s" % x for x in g))
    print("  cues: " + "; ".join(f"{q['t']:.2f} {q['what']}" for q in c["cues"]))
