"""python3 choir_score.py > ../CHOIR_PARTS.txt : both choirs in letters under the approved tune, 16 steps per bar"""
import json, importlib
from scrof2 import line
N = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1); L = json.load(open("../../previews_v2/cues/SCROFULA_V1_ROYAL_TOUCH_BEATS.json"))["notes"]; six = 15 / 134
def row(ev):
    g = ["."] * 16
    for st, l, m in ev:
        a = int(st); g[a] = nm(m)
        for i in range(a + 1, min(int(round(st + l)), 16)):
            if g[i] == ".": g[i] = "-"
    return " | ".join(" ".join("%-3s" % x for x in g[i:i + 4]) for i in (0, 4, 8, 12))
print("SCROFULA, ROYAL TOUCH: the two choirs ('Aaah') under the approved tune. 134 BPM, D minor, 16 steps per bar; '-' holds, '.' rests.\nBar 1 begins on the drop (4.478 s). The 15 s previews end inside bar 6, at step 14. The rows tune, run, bass and staff are the approved track.")
for v in "ab":
    C = importlib.import_module("choir_" + v); print("\n\n" + C.__doc__ + "\n")
    for b in range(6):
        print("bar %d   choir chords: %s" % (b + 1, C.CHORDS[b]))
        for k in ("lead", "run", "bass", "staff"):
            e = [(q["step"], q["dur"] / six, q["midi"]) for q in L.get(k, []) if q["bar"] == b + 1]
            if e: print("   %-9s" % dict(lead="tune").get(k, k), row(e))
        for p, nme in zip("SATB", ("soprano", "alto", "tenor", "bass sing.")): print("   %-9s" % nme, row([(s, l, m) for s, l, m, _, _ in line(getattr(C, p + "_")[b])]))
    print("then: " + ", ".join("bar %d = bar %d" % (b + 1, o + 1) for b, o in C.ORDER.items() if b > 5))
