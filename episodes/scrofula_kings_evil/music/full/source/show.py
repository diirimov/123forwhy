"""python3 show.py > ../SCORE.txt : the whole song in letters, 16 steps a bar; and clash check of long notes"""
import score as N, sys
NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: NM[m % 12] + str(m // 12 - 1)
def row(b, tx):
    g = ["."] * 16
    for t, d, m, v, f, s in N.line(b, tx):
        a = int(s); g[a] = nm(m); l = next(float(q.split()[1]) for q in tx.split("|") if float(q.split()[0]) == s)
        for i in range(a + 1, min(int(round(s + l)), 16)):
            if g[i] == ".": g[i] = "-"
    return " | ".join(" ".join("%-3s" % x for x in g[i:i + 4]) for i in (0, 4, 8, 12))
print("SCROFULA, ROYAL TOUCH: 134 BPM, D minor. Bar 0 = drop at 4.478 s, bar 31 = 60.000 s. '-' holds, '.' rests. Sopranos sing the choir melody an octave higher as well.")
for b in range(N.NB):
    print("\nbar %d  %.2f s  chords: %s" % (b, N.T(b), "  ".join(c for _, c in N.PLAN[b])))
    for k, P in (("tune", N.TUNE), ("choir mel", N.MEL), ("choir mid", N.MID), ("choir low", N.LOW)): print("   %-10s" % k, row(b, P[b]))
    print("   %-10s" % "bass", row(b, N.bass(b)))
st = {}
for b in range(N.NB):
    ev = [(k, float(q.split()[0]), float(q.split()[0]) + float(q.split()[1]), N.nn(q.split()[2])) for k, P in (("tune", N.TUNE[b]), ("mel", N.MEL[b]), ("mid", N.MID[b]), ("low", N.LOW[b]), ("bass", N.bass(b))) for q in P.split("|")]
    ev += [("chord", s, s + 8, N.nn(x)) for s, c in N.PLAN[b] for x in N.CHORD[c][1].split()]
    for i, x in enumerate(ev):
        for y in ev[i + 1:]:
            w = min(x[2], y[2]) - max(x[1], y[1]); d = abs(x[3] - y[3]) % 12
            if w >= 1.8 and d in (1, 11) and x[0] != y[0]: st.setdefault(b, []).append("%s %s x %s %s (step %g, %.1f)" % (x[0], nm(x[3]), y[0], nm(y[3]), max(x[1], y[1]), w))
print("\nSEMITONE RUBS LONGER THAN 1.8 STEPS", file=sys.stderr); [print("bar", b, "; ".join(v), file=sys.stderr) for b, v in st.items()]
