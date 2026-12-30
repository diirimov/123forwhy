"""python3 pulse.py f.npz ... : is there a groove? For every beat, measured on the solved body against the kicks of the exported sound (../sync/beatmap.json): when the foot touches, when the hips are lowest,
when they are highest between the beats, when the hands' gesture arrives (their speed has fallen to a third of its peak), how fast hips and hands go. Milliseconds after the kick; minus = before"""
import sys, os, json, numpy as np, view as V, dance as D
K = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../sync/beatmap.json"))); off = K["kick_offset_s"]; n = D.N; T = 1000 * D.JB; up = 8; m = n * up
def fine(q): return np.stack([np.interp(np.arange(m) / up, np.arange(n + 1), np.r_[q[:, i], q[0, i]]) for i in range(q.shape[1])], 1)
def run(path, say=True):
    o = V.load(path); k = o["p_"]["k"] if "p_" in o else .945; P = fine(o["pel"]); t = lambda i: 8 * i / m; R = []; vy = (np.roll(P[:, 1], -4) - np.roll(P[:, 1], 4)) / (8 * D.PER / m) * k / 100
    F = {a: fine(o["f" + a]) for a in "AB"}; HE = {a: fine(o["heel" + a]) for a in "AB"}; rel = {a: fine(o["W" + a]) for a in "AB"}; vh = sum(np.linalg.norm(np.roll(rel[a], -4, 0) - np.roll(rel[a], 4, 0), axis=1) / (8 * D.PER / m) * k / 100 for a in "AB") / 2
    vb = sum(np.maximum.reduce([np.linalg.norm(np.roll(rel[a], -4, 0) - np.roll(rel[a], 4, 0), axis=1) / (8 * D.PER / m) * k / 100 for a in "AB"]) for _ in [0])
    for b in range(8):
        c = int(round(b * m / 8)); w = lambda a, z: (c + np.arange(int(a * m / 8), int(z * m / 8))) % m; row = {}
        td = []
        for a in "AB":
            low = np.minimum(F[a][:, 1], HE[a][:, 1]) < .45; W = w(-.35, .35); r = np.where(low[W] & ~low[(W - 1) % m])[0]
            for j in r:
                if F[a][(W[j] - int(.08 * m / 8)) % m, 1] > 1.5: td.append((j - int(.35 * m / 8)) * T * 8 / m)
        row["foot"] = td; W = w(-.1, .5); row["low"] = (P[W, 1].argmin() - int(.1 * m / 8)) * T * 8 / m; W = w(.3, .98); row["top"] = (P[W, 1].argmax() + int(.3 * m / 8)) * T * 8 / m; row["fall"] = vy[w(-.3, .12)].min(); row["rise"] = vy[w(.1, .7)].max(); row["bounce"] = (P[w(.3, .98), 1].max() - P[w(-.1, .5), 1].min()) * k
        W = w(-.35, .1); i = vb[W].argmax(); q = vb[(W[i] + np.arange(m // 8)) % m]; row["hand"] = (i - int(.35 * m / 8) + np.argmax(q < q[0] / 3)) * T * 8 / m; row["vh"] = q[0]; row["still"] = vb[w(.02, .30)].min(); R.append(row)
    if say:
        print(os.path.basename(path)); 
        for b, r in enumerate(R): print("  %d  foot %-16s lowest %+4.0f  highest %+4.0f  bounce %4.1f cm  down %.1f up %.1f m/s | hands %.1f m/s, arrive %+4.0f, then %.1f" % (b + 1, " ".join("%+.0f" % (v - 1000 * off) for v in r["foot"]) + " ms", r["low"], r["top"], r["bounce"], -r["fall"], r["rise"], r["vh"], r["hand"], r["still"]))
    return R
if __name__ == "__main__":
    for p in sys.argv[1:]: run(p)
