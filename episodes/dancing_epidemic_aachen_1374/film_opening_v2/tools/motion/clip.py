"""A recording cleaned for the drawn figures: ground, contacts, planted feet, directions of all bones. Everything at 120 per second, cm, y up; left = +x when facing +z."""
import numpy as np, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from bvh import Bvh
from scipy.ndimage import gaussian_filter1d as gs, uniform_filter1d as uf, minimum_filter1d as mf, binary_closing, binary_opening
DATA = os.environ.get("CMU", "/home/user/una-dinosauria/cmu-mocap/data")
nz = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
def runs(m):
    d = np.diff(np.r_[0, m.astype(int), 0]); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
class Clip:
    def __init__(s, name, mirror=False, reverse=False, scale=None):
        B = Bvh("%s/%03d/%s.bvh" % (DATA, int(name.split("_")[0]), name), scale); s.scale = B.scale; s.dt = B.dt; P, R = B.P, B.R; S1 = gs
        sm = lambda v, k=1.6: gs(v, k, axis=0)
        L = {}; up = (P["LeftUpLeg"] + P["RightUpLeg"]) / 2; ax = lambda M, i: M[:, :, i]
        L["pel"] = sm(up + 4 * ax(R["Hips"], 1)); L["Px"], L["Py"] = sm(ax(R["Hips"], 0)), sm(ax(R["Hips"], 1)); L["Cx"], L["Cy"] = sm(ax(R["Spine1"], 0)), sm(ax(R["Spine1"], 1)); L["Hx"], L["Hy"] = sm(ax(R["Head"], 0), 2.2), sm(ax(R["Head"], 1), 2.2)
        nk = P["Neck1"]; md = P["Spine1"]; ln = np.median(np.linalg.norm(nk - up, axis=1)); L["nk"] = sm((nk - up) / ln); L["md"] = sm((md - up) / ln - 0.0); L["hd"] = nz(sm(P["Head"] - nk))
        for a, b in (("L", "Left"), ("R", "Right")):
            loc = lambda v: np.einsum("nji,nj->ni", R["Spine1"], v); c = loc(P[b + "Arm"] - nk); L["cl" + a] = sm(c - np.median(c, axis=0)); L["ua" + a] = nz(sm(P[b + "ForeArm"] - P[b + "Arm"])); L["fa" + a] = nz(sm(P[b + "Hand"] - P[b + "ForeArm"])); sg = 1 if a == "L" else -1
            L["hx" + a] = nz(sm(sg * ax(R[b + "Hand"], 0), 2.5)); L["hn" + a] = nz(sm(-ax(R[b + "Hand"], 1), 2.5)); L["kn" + a] = sm(P[b + "Leg"]); L["ak" + a] = sm(P[b + "Foot"]); L["bl" + a] = sm(P[b + "ToeBase"])
        if mirror:
            M = np.array([-1, 1, 1.]); Q = {}
            for k, v in L.items():
                w = v * M; k2 = k
                if k[-1] in "LR" and len(k) == 3: k2 = k[:2] + ("R" if k[-1] == "L" else "L")
                if k in ("Px", "Cx", "Hx"): w = -w
                Q[k2] = w
            L = Q
        if reverse: L = {k: v[::-1] for k, v in L.items()}
        s.L, s.n = L, len(L["pel"]); s.toes = 0 if name.startswith("140") else 1; s.feet()
    def feet(s):
        L = s.L; s.con = {}
        g = np.percentile(np.r_[L["blL"][:, 1], L["blR"][:, 1]], 4)
        for a in "LR":
            b, k = L["bl" + a], L["ak" + a]; b[:, 1] -= g; k[:, 1] -= g; v = np.linalg.norm(np.gradient(b[:, [0, 2]], axis=0), axis=1) / s.dt; m = (b[:, 1] < 5.0) & (uf(v, 5) < 62); m = binary_opening(binary_closing(m, np.ones(9)), np.ones(7)); s.con[a] = m; d = k - b; h = np.hypot(d[:, 0], d[:, 2]); sl = np.arctan2(d[:, 1], h); flat = np.median(sl[m]) if m.any() else .6; L["pt" + a] = (sl - flat)[:, None]; f = -d.copy(); f[:, 1] = 0; hd = np.arctan2(f[:, 0], f[:, 2])
            if getattr(s, "toes", 1): # a foot that hangs straight down has no heading of its own: past the vertical it still belongs to the same leg and does not turn round
                r = np.unwrap(np.arctan2(-L["Px"][:, 2], L["Px"][:, 0])); q = (hd - r + np.pi) % (2 * np.pi) - np.pi; fl = np.abs(q) > 1.9; q = np.where(fl, (q + 2 * np.pi) % (2 * np.pi) - np.pi, q); L["pt" + a] = gs(np.clip(np.where(fl, np.pi - sl, sl) - flat, -.6, 1.15), 3)[:, None]; w = (h / np.maximum(1e-6, np.linalg.norm(d, axis=1))) ** 2 + .02; hd = r + np.clip(gs(w * q, 5) / gs(w, 5), -1.5, 1.5)
            else: hd = np.unwrap(hd)
            L["fh" + a] = gs(hd, 2)[:, None]
            # planted: the ball of the foot does not move while it carries; the way through the air takes up the difference
            off = np.zeros((s.n, 3)); R = runs(m); off_ = []
            for i, j in R: off_.append((i, j, np.array([np.mean(b[i:j, 0]), 0, np.mean(b[i:j, 2])]) - b[i:j]))
            for q, (i, j, o) in enumerate(off_): off[i:j] = o
            ends = [(-1, None, None)] + off_ + [(s.n + 1, None, None)]
            for q in range(len(ends) - 1):
                A, C = ends[q], ends[q + 1]; i0 = A[1] if A[1] is not None else 0; i1 = C[0] if C[1] is not None else s.n; o0 = A[2][-1] if A[2] is not None else (C[2][0] if C[2] is not None else np.zeros(3)); o1 = C[2][0] if C[2] is not None else o0
                if i1 > i0: u = np.linspace(0, 1, i1 - i0)[:, None]; u = u * u * (3 - 2 * u); off[i0:i1] = o0 * (1 - u) + o1 * u
            b2 = b + off; b2[:, 1] = np.maximum(b2[:, 1], 0); L["bl" + a] = b2
    def falls(s):
        """footfalls (s): when a foot begins to carry"""
        F = []
        for a in "LR": F += [(i * s.dt, a) for i, j in runs(s.con[a]) if i > 3]
        return sorted(F)
if __name__ == "__main__":
    for nm in sys.argv[1:]:
        c = Clip(nm); F = [t for t, _ in c.falls()]; I = np.diff(F); I = I[(I > .12) & (I < 1.2)]; p = c.L["pel"]; y = p[:, 1] - gs(p[:, 1], 60); f = np.fft.rfft(y * np.hanning(len(y)), 1 << 16); hz = np.fft.rfftfreq(1 << 16, c.dt); w = (hz > 1.0) & (hz < 5); pk = hz[w][np.argmax(np.abs(f[w]))]
        ext = [p[:, i].max() - p[:, i].min() for i in (0, 2)]; print(nm, "%.1fs" % (c.n * c.dt), "falls", len(F), "median gap %.3f" % np.median(I), "bounce %.2f Hz = %.0f/min" % (pk, pk * 60), "extent %d x %d" % tuple(ext), "carry L %.0f%% R %.0f%%" % (100 * c.con["L"].mean(), 100 * c.con["R"].mean()))
