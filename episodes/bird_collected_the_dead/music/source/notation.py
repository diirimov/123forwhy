"""python3 notation.py v1 v2 v3 > ../NOTATION.txt: every written part on the 16th grid (a dash holds the note, a dot is a rest)"""
import sys, importlib
N = "C C# D Eb E F F# G Ab A Bb B".split(); NS = "C C# D D# E F F# G G# A A# B".split()
def go(v):
    m = importlib.import_module("song_" + v); D = m.song(); sharp = "sharp" in m.KEY; G = getattr(m, "GRID", 16); U = 16 / G; per = G // 4; T = NS if sharp else N; print(f"\n=== {m.NAME}  {m.BPM} BPM  {m.KEY}  swing {m.SW}\n"); lanes = [k for k in D.log if k not in ("kick", "snare", "clap")]
    for b in range(m.NB + 1):
        print("bar %d  %.2f s  chords: %s   %s" % (b + 1, D.t(b), " ".join("%s@%g" % (c, s) for s, c in m.PLAN.get(b, [])), "; ".join(q["what"] for q in D.marks if q["bar"] == b + 1)))
        for k in lanes:
            z = [q for q in D.log[k] if q["bar"] == b + 1]
            if not z: continue
            g = ["."] * G
            for q in z:
                s = q["step"]; s = int(round((q["t"] - D.t(b)) / (D.beat / 4) - .2)) if s < 0 else s
                s = s / U
                if s >= G - .01: continue
                a = int(round(s)); g[a] = T[q["midi"] % 12] + str(q["midi"] // 12 - 1); [g.__setitem__(i, "-") for i in range(a + 1, min(a + max(int(round(q["dur"] / (D.beat / per))), 1), G)) if g[i] == "."]
            print("   %-9s" % k, " | ".join(" ".join("%-3s" % x for x in g[i:i + per]) for i in range(0, G, per)))
for v in sys.argv[1:]: go(v)
