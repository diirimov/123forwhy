"""python3 export.py name=file.npz ... : solved dances -> ../film/src/dt_moves.js (base64 float32, 320 moments a phrase, 70 numbers a moment)"""
import sys, os, json, base64, numpy as np, dance as D, jax.numpy as jnp
from scipy.ndimage import gaussian_filter1d as gs
H = os.path.dirname(os.path.abspath(__file__)); nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def table(path):
    z = np.load(path, allow_pickle=True); p = json.loads(str(z["p"])) if "p" in z else D.BASE; x = jnp.array(z["x"]); o = {k: np.array(v) for k, v in D.body(x, p).items()}; g = lambda k: np.array(x[:, D.OFF[k][0]:D.OFF[k][1]]); P, C, Hd = o["P"], o["C"], o["H"]; col = [o["pel"], P[:, :, 0], P[:, :, 1], C[:, :, 0], C[:, :, 1], Hd[:, :, 0], Hd[:, :, 1], (o["N"] - o["base"]) / 55]
    for a in "AB": c = g("cl" + a); col.append(np.concatenate([0 * c[:, :1], c], 1))
    for a in "AB": col += [o["ua" + a], o["fa" + a], o["ha" + a]]
    for a, sd in (("A", -1), ("B", 1)):   # the palm: towards the body when the arm hangs, forward and a little down when it opens, back and down when the hand crosses the belly
        X = C[:, :, 0] * -sd; Y = C[:, :, 1]; Z = C[:, :, 2]; h = o["W" + a] - o["N"]; up = np.clip(((h * Y).sum(1) + 50) / 38, 0, 1); up = up * up * (3 - 2 * up); cr = np.clip((14 - (h * X).sum(1) * -1) / 14, 0, 1) * (1 - up); n = X * (1 - .75 * up - .6 * cr)[:, None] + Z * (.62 * up - .75 * cr - .15)[:, None] - Y * (.10 + .62 * up + .35 * cr)[:, None]; n = gs(n, 6, axis=0, mode="wrap"); n = np.roll(n, 3, 0); w = np.exp(-(((D.f - 8.12) / .20) ** 4))[:, None]; n = n * (1 - w) + X * w;   # at the clap the palms look at each other
        f = o["ha" + a]; col.append(nz(n - f * (n * f).sum(1, keepdims=True)))
    for a in "AB": col.append(g("f" + a))
    col += [np.array(g("pA")), np.array(g("pB")), np.full((D.N, 1), -p["out"]), np.full((D.N, 1), p["out"])]
    for a in "AB": h, k, q = o["hip" + a], o["kn" + a], o["an" + a]; d = nz(q - h); e = k - h; col.append(nz(e - d * (e * d).sum(1, keepdims=True)))
    return np.concatenate(col, 1).astype("<f4")
if __name__ == "__main__":
    J = {}
    for a in sys.argv[1:]: n, f = a.split("="); T = table(f); J[n] = base64.b64encode(T.tobytes()).decode(); print(n, T.shape)
    open(H + "/../film/src/dt_moves.js", "w").write("// AACHEN 1374, dance test V4 · the dance, written by motion/dance.py and motion/export.py: one phrase of eight counts, 320 moments, for every dancer\n'use strict';\nconst DTW = %d, DTN = %d, DTD = %s;\n" % (T.shape[1], T.shape[0], json.dumps(J)))
