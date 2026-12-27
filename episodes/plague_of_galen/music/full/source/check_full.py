"""python3 check_full.py DIR : the whole song by numbers: is the opening the approved one, clashes, tuning of the pipes, level of every layer, balance per section"""
import sys, json, numpy as np, soundfile as sf
from gal import *
import v2_full as m
D = sys.argv[1]; C = m.C; Z = np.load(D + "/bus.npz"); g = float(Z["gain"]); q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); T = lambda b: int(C.t(b) * SR)
full, _ = sf.read(D + "/full.wav"); ap, _ = sf.read("../../previews/GALEN_V2_THE_BLACK_FEVER.wav"); n = 20 * SR - 480; print("first %.3f s identical to the approved file:" % (n / SR), bool(np.array_equal(full[:n], ap[:n])), "| length", len(full) / SR, "| step at the joint %.4f" % np.abs(np.diff(full[20 * SR - 3:20 * SR + 3], axis=0)).max(), "| loop: last %.4f first %.4f" % (np.abs(full[-1]).max(), np.abs(full[0]).max()))
N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda x: N[int(x) % 12] + str(int(x) // 12 - 1); allow = {(6, 7)}
for b in range(8, 32):
    f = m.FORM[b]; r = nn(m.ROOT.get(f, "F#1")); A = line(C, b, m.L_[f]); H = [(h[0], x) for h in m.HORN.get(f, ()) for x in ns(h[2])]; B2 = line(C, b, m.L2[f]) if f in m.L2 and b >= 24 else []; R = line(C, b, m.REP.get(f, ""))
    for e in A + B2 + R:
        o = [f"bass {nm(r)}"] if (e["m"] - r) % 12 in (1, 11) and e["l"] >= 2 else []; o += [f"horn {nm(x)}" for s, x in H if e["s"] <= s < e["s"] + e["l"] and (e["m"] - x) % 12 in (1, 11) and e["l"] >= 2]
        if o: print("  bar", b, "step", int(e["s"]), nm(e["m"]), "length", int(e["l"]), "against", sorted(set(o)))
    for e in A:
        for z in B2:
            ov = min(e["s"] + e["l"], z["s"] + z["l"]) - max(e["s"], z["s"])
            if ov >= 2 and (e["m"] - z["m"]) % 12 in (1, 11): print("  bar", b, "pipes", nm(e["m"]), nm(z["m"]), "together for", ov)
for k, L, w in (("b_lead", m.L_, range(9, 31)), ("b_lead2", {x: m.L2[x] for x in m.L2}, range(24, 31))):
    x = Z[k].mean(1); off, bad = [], []
    for b in w:
        if m.FORM[b] not in L: continue
        for e in line(C, b, L[m.FORM[b]]):
            i = int(e["t"] * SR); d = e["d"]; a = i + int(min(.10 if set(e["fl"]) & set("mg") else .045, d * .45) * SR); z = i + int(min(d * (.42 if "t" in e["fl"] else .92), .3) * SR); s = x[a:z]
            if len(s) < 1200: continue
            X = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = SR / (1 << 17); c = np.arange(e["m"] - 1.6, e["m"] + 1.6, .02); sc = sum(np.interp(hz(c) * h, np.arange(len(X)) * fr, X) / h ** .5 for h in (1, 2, 3, 4)); p = c[int(np.argmax(sc))] - e["m"]; off.append(abs(p) * 100)
            if abs(p) > .25: bad.append((b, int(e["s"]), nm(e["m"]), round(p * 100)))
    print(k, "notes", len(off), "median off %.0f cents" % np.median(off), "out of tune:", bad[:10])
for a, b in ((0, 8), (8, 12), (12, 16), (16, 20), (20, 24), (24, 28), (28, 31)):
    s = slice(T(a), T(b)); lead = Z["b_lead"][s].mean(1); rest = sum(Z[k][s] for k in Z if k.startswith("b_") and k != "b_lead").mean(1); B_ = lambda x: bw(x, "band", [350, 4500], 4, True); print("bars %2d-%2d tune over band %+.1f dB |" % (a, b - 1, q(B_(lead)) - q(B_(rest))), " ".join("%s:%.0f" % (k[2:], M.integrated_loudness(Z[k][s]) + 20 * np.log10(g)) for k in Z if k.startswith("b_") and not k.startswith("b_i_") and np.isfinite(M.integrated_loudness(Z[k][s]))))
