"""python3 clash.py : every note of the three tunes held for an eighth or longer against bass root, chord and horns: a semitone or a minor ninth that is not in the plan is printed"""
import importlib
from gal import *
N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1)
for mod in ("v1_imperial", "v2_fever", "v3_falling"):
    m = importlib.import_module(mod); k = 0
    for b in range(12):
        f = m.FORM[b]
        for e in line(m.C, b, m.LEAD[f]):
            if e["l"] < 2: continue
            s = int(e["s"]); o = []
            if hasattr(m, "HARM"): H = m.HARM[f].split(); r = H[s * len(H) // 16]; o.append(("root", nn(r))); o += [("chord", x) for x in ns(m.CH[r])]
            else: o.append(("root", nn(m.ROOT.get(f, "F#1"))))
            for h in getattr(m, "HORN", {}).get(f, ()): o += [("horn", x) for x in ns(h[2])] if s <= h[0] < s + e["l"] else []
            for h in getattr(m, "ANS", {}).get(f, ()): o += [("answer", x) for x in [nn(h[2].strip("*"))] + ns(m.FIFTH[h[2]])] if s <= h[0] < s + e["l"] else []
            c = sorted({f"{w} {nm(x)}" for w, x in o if (e["m"] - x) % 12 in (1, 11)})
            if c: k += 1; print(f"{mod} bar {b} step {s} {nm(e['m'])} length {e['l']:.0f}: against", ", ".join(c))
    print(mod, "-", k, "places")
