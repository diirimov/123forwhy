"""python3 compare.py contacts.json : the real foot contacts against the real strokes of the exported sound -> SYNC_REPORT.md"""
import sys, os, json, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(sys.argv[1])); M = json.load(open(H + "/beatmap.json")); K = np.array([k["t"] for k in M["kicks"]]); P = np.array([o["t"] for o in M["percussion"]]); L = []; A = []
for n, d in C.items():
    for i, t in d["contacts"]:
        k = K[np.abs(K - t).argmin()]; o = P[np.abs(P - t).argmin()]
        if abs(k - t) < .06: A.append((n, "kick", 1000 * (t - k), k))
        elif abs(o - t) < .06: A.append((n, "offbeat", 1000 * (t - o), o))
        else: A.append((n, "free", 0, t))
kk = np.array([a[2] for a in A if a[1] == "kick"]); oo = np.array([a[2] for a in A if a[1] == "offbeat"]); miss = [round(float(k), 3) for k in K for n in C if not any(a[0] == n and a[1] == "kick" and abs(a[3] - k) < 1e-6 for a in A)]
L += ["# Synchronisation, measured", "", "Sound: `music/AACHEN_V2_DROP_6S.wav`, strokes from its waveform (`beatmap.py`). Feet: height of heel and ball over the stones, read a thousand times a second from the same functions that draw the film.", "", "| | number | median | earliest | latest |", "|---|---|---|---|---|", "| foot on a kick | %d | %+.1f ms | %+.1f | %+.1f |" % (len(kk), np.median(kk), kk.min(), kk.max()), "| light step on an offbeat stroke | %d | %+.1f ms | %+.1f | %+.1f |" % (len(oo), np.median(oo), oo.min(), oo.max()), "", "Contacts that belong to no stroke: %d. Kicks without a foot: %s." % (sum(a[1] == "free" for a in A), miss or "none"), ""]
L += ["| kick | seconds | frame | LIES | BRUNO | TILL | AGNES | ILSE |", "|---|---|---|---|---|---|---|---|"]
for j, k in enumerate(K): L.append("| %d | %.4f | %.2f | " % (j + 1, k, 60 * k) + " | ".join(" ".join("%+.0f ms" % a[2] for a in A if a[0] == n and a[1] == "kick" and abs(a[3] - k) < 1e-6) or "-" for n in ("lies", "bruno", "till", "agnes", "ilse")) + " |")
open(H + "/SYNC_REPORT.md", "w").write("\n".join(L) + "\n"); print("\n".join(L))
