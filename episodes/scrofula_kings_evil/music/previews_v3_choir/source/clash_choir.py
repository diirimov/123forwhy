"""python3 clash_choir.py a b : every choir note against the tune and the bass (semitones and major sevenths / minor ninths longer than a 16th), the four parts against each other, and parallel or crossed parts"""
import sys, json, importlib
from scrof2 import line
NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: NM[m % 12] + str(m // 12 - 1)
N = json.load(open("../../previews_v2/cues/SCROFULA_V1_ROYAL_TOUCH_BEATS.json"))["notes"]
for v in sys.argv[1:]:
    C = importlib.import_module("choir_" + v); o = {}
    for bar in range(6):
        L = [(k, q["step"], q["step"] + q["dur"] / (15 / 134), q["midi"]) for k in ("lead", "bass", "run") for q in N[k] if q["bar"] == bar + 1]; K = [(p, st, st + l, m) for p in "SATB" for st, l, m, _, _ in line(getattr(C, p + "_")[bar])]
        for a in K:
            for b in L + [x for x in K if x[0] > a[0]]:
                w = min(a[2], b[2]) - max(a[1], b[1]); i = abs(a[3] - b[3])
                if w > 1.05 and (i in (1, 13) or (b[0] == "bass" and i % 12 in (1, 11))): o.setdefault((bar + 1, round(max(a[1], b[1]), 1)), []).append("%s %s x %s %s (%.1f)" % (a[0], nm(a[3]), b[0], nm(b[3]), w))
        for a in K:
            for b in K:
                if "SATB".index(b[0]) == "SATB".index(a[0]) + 1 and min(a[2], b[2]) - max(a[1], b[1]) > .5 and b[3] > a[3]: o.setdefault((bar + 1, a[1]), []).append("crossed %s %s / %s %s" % (a[0], nm(a[3]), b[0], nm(b[3])))
    print("V1" + v.upper(), len(o)); [print("   bar %d step %g: %s" % (*k, "; ".join(q))) for k, q in sorted(o.items())]
