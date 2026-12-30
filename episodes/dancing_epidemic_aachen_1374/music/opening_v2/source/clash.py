"""python3 clash.py : tuned parts of the new opening that sound together a semitone, a major seventh or a minor ninth apart for longer than a sixteenth. In the approved opening the F of the figure over the E of drone and bell is the colour of the mode; it is counted apart"""
import possession_opening as m
from aachen import ns, nn
C = m.C; six = C.beat / 4; NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda q: NM[q % 12] + str(q // 12 - 1); up = lambda t: max(t, 0)
L = [("voice", up(t), t + d, q) for b, tx in m.SLOW for e in m.line(C, b, tx) for t, d, q in [(e["t"], e["d"], e["m"])]]
L += [("drone", 0, C.t(-1, 12) + .1, q) for q in ns("E2 B2 E3")] + [("bell", 0, 2.2, nn("E4")), ("bell", 0, 2.2, nn("B4")), ("bell", C.t(-1), C.t(-1) + 2.2, nn("E4"))]
L += [("run", C.t(-1, s), C.t(-1, s) + .2, nn(q)) for s, q in ((12, "E3"), (13, "F3"), (14, "G3"), (15, "B3"))] + [("hook", C.t(0, 0), C.t(0, 3), nn("E5"))]
bad = mode = 0
for i, a in enumerate(L):
    for b in L[i + 1:]:
        w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3])
        if a[0] != b[0] and w > 1.05 * six and iv % 12 in (1, 11):
            k = {a[3] % 12, b[3] % 12} == {4, 5} and "voice" in (a[0], b[0]); old = {a[0], b[0]} == {"bell", "run"}; mode += k; bad += not (k or old); print("  %s %s x %s %s: %d semitones, %.2f s from %.2f s%s" % (a[0], nm(a[3]), b[0], nm(b[3]), iv, w, max(a[1], b[1]), "  (the mode, as in the approved opening)" if k else "  (this bell and this run are the approved ones)" if old else "  CLASH"))
        elif a[0] == b[0] == "run" and w > 0 and iv == 1: print("  run %s-%s overlap %.2f s (approved notes)" % (nm(a[3]), nm(b[3]), w))
print("clashes: %d; F over E of the mode: %d" % (bad, mode))
