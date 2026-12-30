"""python3 scorecheck.py: reads the three scores (no sound). Melody and bass notes that rub (a semitone, minor ninth or major seventh for more than a 16th), and how alike the hooks are"""
import importlib, sys, os; os.environ.setdefault("LAF_BARS", "4")
from studio import *
NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: NM[m % 12] + str(m // 12 - 1)
for f, melo in [q for q in (("v1_cornfields", ("lead", "fiddle")), ("v2_devils_barn", ("lead", "answer")), ("v3_fever", ("slide", "harp"))) if len(sys.argv) < 2 or q[0][:2] in sys.argv[1:]]:
    M = importlib.import_module(f); C = M.C; M.make(); six = C.beat / 4; L = [(k, *q) for k in (*melo, "bass") for q in M.LOG[k]]; seen = set()
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            if a[0] == b[0]: continue
            w = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]); iv = abs(a[2] - b[2]); lo = "bass" in (a[0], b[0])
            if w > six * .9 and (iv in (1, 13) or lo and iv % 12 in (1, 11)):
                t = max(a[1], b[1]) - C.drop; bar = int(t / (4 * C.beat)); key = (bar % 4, a[2], b[2], round((t - bar * 4 * C.beat) / six))
                if key not in seen: seen.add(key); print(f, "bar %d step %.1f: %s %s x %s %s (%.1f sixteenths)" % (bar, (t - bar * 4 * C.beat) / six, a[0], nm(a[2]), b[0], nm(b[2]), w / six))
