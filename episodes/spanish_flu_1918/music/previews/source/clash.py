"""python3 clash.py : everything the three scores let sound together (tune, second voices, answers, bass, brass, chords), checked for semitones and minor ninths that last longer than a sixteenth, and for semitones against the bass"""
import inspect
import v1_swing as V1, v2_blue as V2, v3_rag as V3
from flu import *
N = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1)
def notes(M, v):
    C = M.C; o = []; six = C.beat / 4; put = lambda k, m, t, d: o.append((k, m, t, t + d))
    for b in range(8):
        f = M.FORM[b]; H = M.HARM[f].split(); H = H * 2 if len(H) == 1 else H
        for i, e in enumerate(line(C, b, M.LEAD[f])): put("tune", e["m"], e["t"], e["d"] * .9)
        if v == 1:
            for e in line(C, b, M.BASS[M.HARM[f]]): put("bass", e["m"], e["t"], e["d"] * .9)
            for e in line(C, b, M.ALTO.get(f, "")): put("alto", e["m"], e["t"], e["d"] * .9)
            for s, l, ms, *_ in M.HITS.get(f, ()): [put("brass", m, C.t(b, s), C.d(b, s, l)) for m in ns(ms)]
            for s in (2, 6, 7, 10, 14, 15, 3, 11): [put("chord", m + (12 if s in (3, 7, 11) else 0), C.t(b, s), C.d(b, s, 1.2)) for m in ns(M.CH[H[s >= 7]])]
        else:
            src = [l.strip() for l in inspect.getsource(M.play).split("\n") if l.strip().startswith("P = [")][0]
            if v == 2: c = H[0]; r = nn(M.ROOT[c]); up = r + 12; fifth = nn(dict(Bbm="F4", Ebm="Bb4", F7="C5")[c])
            else: r1, r2 = (nn(M.ROOT[x]) for x in H); nx = nn(M.ROOT[M.HARM[M.FORM[b + 1]].split()[0]])
            for s, l, m, _ in eval(src[4:], globals(), locals()): put("bass", m, C.t(b, s), C.d(b, s, l) * .9)
            if v == 2:
                for e in line(C, b, M.REPLY2[b] if b in M.REPLY2 else M.REPLY.get(f, "")): put("answer", e["m"] + 12 * (b in M.REPLY2), e["t"], e["d"] * .9)
                for s in (3, 6, 11, 14): [put("chord", m, C.t(b, s), C.d(b, s, 1.3)) for m in ns(M.CH[c]) if not (s == 3 and f < 3 and m == fifth)]
            else:
                for D in (M.CLAR, M.BONE, M.WRONG): [put("answer", e["m"], e["t"], e["d"] * .9) for e in line(C, b, D.get(f, ""))]
                for e in line(C, b, M.THIRD.get(f, "")): put("alto", e["m"], e["t"], e["d"] * .9)
                for s in (2, 6, 10, 14): [put("chord", m + 12 * k, C.t(b, s), C.d(b, s, 1.2)) for m in ns(M.CH[H[s // 8]]) for k in (0, 1)]
    return o, C, six
for v, M in ((1, V1), (2, V2), (3, V3)):
    o, C, six = notes(M, v); bad = {}
    for i, a in enumerate(o):
        for b in o[i + 1:]:
            if a[0] == b[0]: continue
            w = min(a[3], b[3]) - max(a[2], b[2]); iv = abs(a[1] - b[1])
            if w > .9 * six and (iv in (1, 13) or ("bass" in (a[0], b[0]) and iv % 12 == 1)): t = max(a[2], b[2]); x = (t - C.drop) / six; bad.setdefault((int(x // 16), round(x % 16, 1)), set()).add(f"{a[0]} {nm(a[1])} x {b[0]} {nm(b[1])} ({w / six:.1f})")
    print(M.NAME, len(bad)); [print("   bar %d step %g: %s" % (*k, "; ".join(sorted(q)))) for k, q in sorted(bad.items())]
