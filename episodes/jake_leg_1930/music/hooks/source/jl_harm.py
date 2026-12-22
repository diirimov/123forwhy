"""python3 jl_harm.py: sounding-together check. Lists lead notes a semitone or minor ninth from a simultaneous bass/brass/answer note."""
import importlib
for k in "abc":
    s = importlib.import_module("hook_" + k).build(); out = []
    N = [(z["t"], z.get("d", .15), z.get("midi", z.get("m")), l) for l, v in s.notes.items() for z in v]
    N = [(t, d, m if isinstance(m, (int, float)) else None, l) for t, d, m, l in N]
    for t, d, m, l in N:
        if l != "lead" or m is None: continue
        for t2, d2, m2, l2 in N:
            if l2 != "lead" and m2 is not None and min(t + d, t2 + d2) - max(t, t2) > .09 and (m - m2) % 12 in (1, 11): out.append((round(t, 2), m, m2, l2))
    print(s.name, out)
