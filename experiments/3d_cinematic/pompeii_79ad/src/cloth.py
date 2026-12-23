"""Cloth: extended position-based dynamics (distance + bending constraints), wind, body collision against the nearest skin point."""
import numpy as np
from numba import njit
from scipy.spatial import cKDTree

@njit(cache=True, fastmath=True)
def _step(x, xp, v, w, ei, ej, L, comp, dt, sub, it, g, wind, cn, cp, thick, pin, pk, damp, fric, tri):
    n = x.shape[0]; h = dt / sub
    for s in range(sub):
        # wind on faces
        for t in range(tri.shape[0]):
            a, b, c = tri[t, 0], tri[t, 1], tri[t, 2]
            e1x, e1y, e1z = x[b,0]-x[a,0], x[b,1]-x[a,1], x[b,2]-x[a,2]; e2x, e2y, e2z = x[c,0]-x[a,0], x[c,1]-x[a,1], x[c,2]-x[a,2]
            nx, ny, nz = e1y*e2z-e1z*e2y, e1z*e2x-e1x*e2z, e1x*e2y-e1y*e2x; l = (nx*nx+ny*ny+nz*nz)**.5 + 1e-12
            rx, ry, rz = wind[a,0]-(v[a,0]), wind[a,1]-(v[a,1]), wind[a,2]-(v[a,2]); d = (rx*nx+ry*ny+rz*nz)/l
            k = d * h * 1.6
            for q in (a, b, c):
                if w[q] > 0: v[q,0] += k*nx/l; v[q,1] += k*ny/l; v[q,2] += k*nz/l
        for i in range(n):
            if w[i] == 0: continue
            v[i, 2] -= g * h
            for a in range(3): v[i, a] *= damp; xp[i, a] = x[i, a]; x[i, a] += v[i, a] * h
        u = (s + 1.0) / sub
        for i in range(n):
            if w[i] == 0:
                for a in range(3): xp[i, a] = x[i, a]; x[i, a] += (pin[i, a] - x[i, a]) / (sub - s)
        for q in range(it):
            for e in range(ei.shape[0]):
                a, b = ei[e], ej[e]; ws = w[a] + w[b]
                if ws == 0: continue
                dx, dy, dz = x[a,0]-x[b,0], x[a,1]-x[b,1], x[a,2]-x[b,2]; l = (dx*dx+dy*dy+dz*dz)**.5 + 1e-12; C = l - L[e]
                if comp[e] > 1e-3 and C > 0 : pass
                lam = C / (ws + comp[e] / (h * h) * 1e-4) / l
                x[a,0] -= w[a]*lam*dx; x[a,1] -= w[a]*lam*dy; x[a,2] -= w[a]*lam*dz; x[b,0] += w[b]*lam*dx; x[b,1] += w[b]*lam*dy; x[b,2] += w[b]*lam*dz
            for i in range(n):                                    # soft pins and body
                if w[i] == 0: continue
                if pk[i] > 0:
                    for a in range(3): x[i, a] += (pin[i, a] - x[i, a]) * pk[i]
                d = (x[i,0]-cp[i,0])*cn[i,0] + (x[i,1]-cp[i,1])*cn[i,1] + (x[i,2]-cp[i,2])*cn[i,2]
                if d < thick[i] and d > -.09:
                    m = thick[i] - d
                    for a in range(3): x[i, a] += m * cn[i, a]
                    tx, ty, tz = x[i,0]-xp[i,0], x[i,1]-xp[i,1], x[i,2]-xp[i,2]; dn = tx*cn[i,0]+ty*cn[i,1]+tz*cn[i,2]
                    x[i,0] -= fric*(tx-dn*cn[i,0]); x[i,1] -= fric*(ty-dn*cn[i,1]); x[i,2] -= fric*(tz-dn*cn[i,2])
                if x[i, 2] < .012: x[i, 2] = .012
        for i in range(n):
            for a in range(3): v[i, a] = (x[i, a] - xp[i, a]) / h

class Cloth:
    def __init__(s, rest, quads, pinned, soft, thick=.008, bend=.6, stretch=1.0, damp=.995, fric=.12, sub=5, it=7, flat=None):
        """pinned: bool mask (follows the skinned position exactly); soft: 0..1 per-iteration pull to the skinned position."""
        s.n = len(rest); F = np.asarray(quads); e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); e = np.unique(np.sort(e, 1), axis=0)
        sh = np.concatenate([F[:, [0, 2]], F[:, [1, 3]]])
        # bending: opposite vertices across every inner edge, two rings apart
        from collections import defaultdict
        nb = defaultdict(set); [ (nb[a].add(b), nb[b].add(a)) for a, b in e.tolist() ]; fs = set(map(tuple, np.sort(sh, 1).tolist())); bd = set()
        for a in nb:
            for b in nb[a]:
                best = None; d0 = rest[b] - rest[a]
                for c in nb[b]:
                    if c != a and c not in nb[a] and (min(a, c), max(a, c)) not in fs:
                        d1 = rest[c] - rest[b]; k = d0 @ d1 / (np.linalg.norm(d0) * np.linalg.norm(d1) + 1e-12)
                        if best is None or k > best[0]: best = (k, c)
                if best and best[0] > .5: bd.add((min(a, best[1]), max(a, best[1])))
        bd = np.array(sorted(bd)) if bd else np.zeros((0, 2), int); E = np.concatenate([e, sh, bd]); rng = np.random.default_rng(0); G = rest if flat is None else flat; D = G[E[:, 0]] - G[E[:, 1]]
        if flat is not None: W = np.ptp(flat[:, 0]) * len(flat) / len(flat); P0 = s.period = flat[:, 3].max(); D = D[:, :3]; D[:, 0] = (D[:, 0] + P0 / 2) % P0 - P0 / 2
        L = np.linalg.norm(D[:, :3], axis=1) * stretch
        c = np.concatenate([np.full(len(e), 1e-4), np.full(len(sh), .08), np.full(len(bd), bend)]); p = rng.permutation(len(E)); s.E, s.L, s.c = E[p], L[p], c[p]
        s.w = np.where(pinned, 0., 1.); s.pk = np.where(pinned, 0, soft).astype(float); s.tri = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); s.thick = np.broadcast_to(np.asarray(thick, float), (s.n,)).copy(); s.damp, s.fric, s.sub, s.it = damp, fric, sub, it; s.x = None
    def step(s, pin, skin_v, skin_n, wind, dt=1 / 60, g=9.8):
        if s.x is None: s.x = pin.astype(float).copy(); s.v = np.zeros_like(s.x); s.xp = s.x.copy()
        T = cKDTree(skin_v); d, j = T.query(s.x, k=3); w = 1 / (d + 1e-4) ** 2; w /= w.sum(1, keepdims=True); cp = (skin_v[j] * w[..., None]).sum(1); cn = (skin_n[j] * w[..., None]).sum(1); cn /= np.linalg.norm(cn, axis=1, keepdims=True) + 1e-12
        W = np.broadcast_to(np.asarray(wind, float), s.x.shape).copy()
        _step(s.x, s.xp, s.v, s.w, s.E[:, 0], s.E[:, 1], s.L, s.c, dt, s.sub, s.it, g, W, cn, cp, s.thick, pin.astype(float), s.pk, s.damp, s.fric, s.tri)
        return s.x
