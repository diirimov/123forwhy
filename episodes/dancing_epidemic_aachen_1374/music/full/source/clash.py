"""python3 clash.py : every tuned part of bars 7-31 that sounds together with another a semitone, major seventh or minor ninth apart for longer than a sixteenth and a half (bass and bells included), and the notes of the tunes that are foreign to the chord on a strong place"""
import possession_full as m
from aachen import ns, nn
C = m.C; six = C.beat / 4; NM = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda q: NM[q % 12] + str(q // 12 - 1); L = []
def add(k, b, tx, art=.9, up=0): L.extend((k, e["t"], e["t"] + e["d"] * art, e["m"] + up, b, e["s"]) for e in m.line(C, b, tx))
for b in range(7, 32):
    if b in m.CALL: add("top", b, m.CALL[b][0]); add("alto", b, m.CALL[b][1] + (" | " + m.REPLY[b] if b in m.REPLY else "")); add("answer", b, m.ANSWER[b])
    if b in m.RISE: add("top", b, m.RISE[b][0]); add("alto", b, m.RISE[b][1])
    for D in (m.PEAK, m.LIFT):
        if b in D: [add(k, b, tx) for k, tx in zip(("top", "mid", "alto", "floor"), D[b])]
    if b in m.CHANT: [add(k, b, tx, .96) for k, tx in zip(("chant", "fifth", "far"), m.CHANT[b])]
    if b in m.HOME: add("top", b, m.HOME[b][0]); add("alto", b, m.HOME[b][1]); (add("alto", b, m.ECHO[b]) if b in m.ECHO else None)
    if b in m.ALONE: add("alone", b, m.ALONE[b])
    if b in m.WAVE: L += [("wave", C.t(b), C.t(b, 8 if b == 18 else 16), q, b, 0) for q in ns(m.WAVE[b])]
    if b in m.FORM and b not in (18, 19, 20, 21, 22, 23, 30): L += [("pad", C.t(b), C.t(b, 16), q, b, 0) for q in ns(m.PAD.get(b, m.CH[m.FORM[b]][1]))]
    if 20 <= b < 24: [add("organ", b, m.CHANT[b][q], .97, -o) for q, o in ((0, 12), (1, 12), (0, 24), (1, 0))]
out = {}
for i, a in enumerate(L):
    for c in L[i + 1:]:
        if a[0] == c[0]: continue
        w = min(a[2], c[2]) - max(a[1], c[1]); iv = abs(a[3] - c[3])
        if w > 1.5 * six and iv % 12 in (1, 11): out.setdefault((a[4], round((max(a[1], c[1]) - C.t(a[4])) / six)), []).append("%s %s / %s %s (%d, %.1f)" % (a[0], nm(a[3]), c[0], nm(c[3]), iv, w / six))
for k, v in sorted(out.items()): print("bar %d step %d (%.2f s): %s" % (k[0], k[1], C.t(*k), "; ".join(v)))
print("places:", len(out))
