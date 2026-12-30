"""BVH reader: joint positions (cm) and joint frames of a recording, y up. T-pose frame 0 of the cgspeed release is dropped."""
import numpy as np
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); R = np.zeros(a.shape + (3, 3)); R[..., 0, 0] = R[..., 1, 1] = R[..., 2, 2] = 1; i, j = dict(X=(1, 2), Y=(2, 0), Z=(0, 1))[ax]; R[..., i, i] = c; R[..., j, j] = c; R[..., i, j] = -s; R[..., j, i] = s; return R
class Bvh:
    def __init__(s, path, scale=None):
        T = open(path, errors="replace").read().split("MOTION"); w = T[0].split(); s.names, s.par, s.off, s.ch = [], [], [], []; st = []; i = 0; cur = -1
        while i < len(w):
            if w[i] in ("ROOT", "JOINT"): s.names.append(w[i + 1]); s.par.append(st[-1] if st else -1); s.off.append([0, 0, 0]); s.ch.append([]); cur = len(s.names) - 1; i += 2
            elif w[i] == "End": s.names.append(s.names[st[-1]] + "End"); s.par.append(st[-1]); s.off.append([0, 0, 0]); s.ch.append([]); cur = len(s.names) - 1; i += 2
            elif w[i] == "{": st.append(cur); i += 1
            elif w[i] == "}": st.pop(); i += 1
            elif w[i] == "OFFSET": s.off[cur] = [float(x) for x in w[i + 1:i + 4]]; i += 4
            elif w[i] == "CHANNELS": n = int(w[i + 1]); s.ch[cur] = w[i + 2:i + 2 + n]; i += 2 + n
            else: i += 1
        L = T[1].strip().split("\n"); s.dt = float(L[1].split()[-1]); D = np.array([l.split() for l in L[2:] if l.strip()], float)[1:]; s.n = len(D); s.off = np.array(s.off); k = 0; s.R, s.P = {}, {}
        for j, nm in enumerate(s.names):
            R = np.broadcast_to(np.eye(3), (s.n, 3, 3)).copy(); t = np.broadcast_to(s.off[j], (s.n, 3)).copy()
            for c in s.ch[j]:
                v = D[:, k]; k += 1
                if c.endswith("position"): t[:, "XYZ".index(c[0])] = v if s.par[j] < 0 else t[:, "XYZ".index(c[0])] + 0 * v
                else: R = R @ rot(c[0], np.radians(v))
            if s.par[j] < 0: s.P[nm], s.R[nm] = t, R
            else: p = s.names[s.par[j]]; s.P[nm] = s.P[p] + np.einsum("nij,nj->ni", s.R[p], t); s.R[nm] = s.R[p] @ R
        leg = np.linalg.norm(s.off[s.names.index("LeftLeg")]) + np.linalg.norm(s.off[s.names.index("LeftFoot")]); k = 84.5 / leg if scale is None else scale; s.scale = k
        for q in s.P: s.P[q] = s.P[q] * k
        g = np.percentile(np.minimum(s.P["LeftToeBase"][:, 1], s.P["RightToeBase"][:, 1]), 3)
        for q in s.P: s.P[q][:, 1] -= g - 2.5
