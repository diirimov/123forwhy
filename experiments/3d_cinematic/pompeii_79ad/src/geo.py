"""Geometry utilities: Catmull-Clark as a sparse matrix, triangle rasteriser, noise, surface attachment."""
import numpy as np, scipy.sparse as sp
from numba import njit

def catmull(F, nv):
    """One Catmull-Clark step for quads. Returns sparse S (new = S @ old) and the new quads."""
    F = np.asarray(F); nf = len(F)
    e = np.stack([F, np.roll(F, -1, 1)], -1).reshape(-1, 2); es = np.sort(e, 1)
    key = es[:, 0].astype(np.int64) * nv + es[:, 1]; uk, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
    ne = len(uk); E = np.stack([uk // nv, uk % nv], 1); fe = inv.reshape(nf, 4)
    I, J, V = [], [], []
    def put(i, j, v): I.append(np.asarray(i).ravel()); J.append(np.asarray(j).ravel()); V.append(np.broadcast_to(v, np.asarray(i).shape).ravel().astype(float))
    of, oe = nv, nv + nf
    fi = np.repeat(np.arange(nf), 4); put(of + fi, F.ravel(), .25)
    bnd = cnt == 1; ei = np.arange(ne)
    for c in (0, 1): put(oe + ei, E[:, c], np.where(bnd, .5, .25))
    # inner edges: + 1/4 of the two face points
    fidx = np.repeat(np.arange(nf), 4); el = fe.ravel(); ok = ~bnd[el]
    for c in range(4): put(oe + el[ok], F[fidx[ok], c], .25 * .25)
    val = np.bincount(F.ravel(), minlength=nv).astype(float); bv = np.zeros(nv, bool); bv[E[bnd].ravel()] = True
    used = val > 0
    # interior vertex: (Q + 2R + (n-3)S)/n, Q mean face points, R mean edge midpoints
    n = np.maximum(val, 1); iv = used & ~bv; r = np.where(iv)[0]
    put(r, r, (n[r] - 3) / n[r])
    m = iv[F.ravel()]; vv = F.ravel()[m]; ff = fi[m]
    for c in range(4): put(vv, F[ff, c], 1 / n[vv] / n[vv] * .25)
    for c in (0, 1):
        a = E[:, c]; m = iv[a]
        for d in (0, 1): put(a[m], E[m, d], 2 / n[a[m]] / n[a[m]] * .5)
    b = np.where(bv)[0]; put(b, b, .75)
    be = E[bnd]
    for c in (0, 1): put(be[:, c], be[:, 1 - c], .125)
    lone = np.where(~used)[0]; put(lone, lone, 1.0)
    S = sp.csr_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), shape=(nv + nf + ne, nv))
    Q = np.stack([F, oe + fe, np.broadcast_to((of + np.arange(nf))[:, None], (nf, 4)), oe + np.roll(fe, 1, 1)], -1).reshape(-1, 4)
    return S, Q

def subdivide(F, nv, level):
    """Compact to the used vertices, subdivide `level` times. Returns (S over the original nv vertices, quads)."""
    used = np.unique(F); mp = -np.ones(nv, int); mp[used] = np.arange(len(used)); f = mp[F]; n = len(used)
    S = sp.csr_matrix((np.ones(n), (np.arange(n), used)), shape=(n, nv))
    for _ in range(level):
        T, f = catmull(f, n); S = T @ S; n = T.shape[0]
    return S.tocsr(), f

def normals(v, f):
    a, b, c, d = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]], v[f[:, 3]]
    fn = np.cross(c - a, d - b); n = np.zeros_like(v)
    for k in range(4):
        for ax in range(3): n[:, ax] += np.bincount(f[:, k], fn[:, ax], len(v))
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def tris(q): return np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])

@njit(cache=True)
def raster(uv, tri, depth, W, H):
    """uv in pixels (n,2). Largest `depth` wins. Returns triangle index and barycentrics."""
    ti = -np.ones((H, W), np.int32); zb = -1e30 * np.ones((H, W)); bc = np.zeros((H, W, 3), np.float32)
    for t in range(tri.shape[0]):
        a, b, c = tri[t]; x0, y0 = uv[a]; x1, y1 = uv[b]; x2, y2 = uv[c]
        d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-12: continue
        mx, Mx = max(0, int(np.floor(min(x0, x1, x2)))), min(W - 1, int(np.ceil(max(x0, x1, x2))))
        my, My = max(0, int(np.floor(min(y0, y1, y2)))), min(H - 1, int(np.ceil(max(y0, y1, y2))))
        if Mx - mx > W * .5: continue
        for y in range(my, My + 1):
            for x in range(mx, Mx + 1):
                l0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d; l1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d; l2 = 1 - l0 - l1
                if l0 < -.02 or l1 < -.02 or l2 < -.02: continue
                z = l0 * depth[a] + l1 * depth[b] + l2 * depth[c]
                if z > zb[y, x]: zb[y, x] = z; ti[y, x] = t; bc[y, x, 0] = l0; bc[y, x, 1] = l1; bc[y, x, 2] = l2
    return ti, bc

def interp(attr, tri, ti, bc, fill=0.0):
    a = attr if attr.ndim > 1 else attr[:, None]; m = ti >= 0; out = np.full(ti.shape + (a.shape[1],), fill, np.float32)
    T = tri[ti[m]]; out[m] = (a[T] * bc[m][:, :, None]).sum(1)
    return out if attr.ndim > 1 else out[..., 0]

def noise2(shape, cell, seed=0, octaves=1, gain=.5):
    """Tileable value noise, roughly -1..1."""
    import cv2
    r = np.random.default_rng(seed); H, W = shape; out = np.zeros(shape, np.float32); a, tot = 1.0, 0
    for o in range(octaves):
        c = max(cell / 2 ** o, 1.01); h, w = max(2, int(round(H / c))), max(2, int(round(W / c)))
        g = r.random((h, w)).astype(np.float32) * 2 - 1; g = np.pad(g, 3, mode='wrap')
        M = np.float32([[W / w, 0, -3 * W / w], [0, H / h, -3 * H / h]])
        out += a * cv2.warpAffine(g, M, (W, H), flags=cv2.INTER_CUBIC); tot += a; a *= gain
    return out / tot

class Attach:
    """Points glued to a deforming mesh: barycentric root + offset in the local tangent frame."""
    def __init__(s, v, tri, roots):
        from scipy.spatial import cKDTree
        cen = v[tri].mean(1); _, cand = cKDTree(cen).query(roots, k=12)
        best = np.full(len(roots), 1e9); s.t = np.zeros(len(roots), int); s.b = np.zeros((len(roots), 3))
        for k in range(cand.shape[1]):
            T = tri[cand[:, k]]; a, b, c = v[T[:, 0]], v[T[:, 1]], v[T[:, 2]]
            e0, e1, p = b - a, c - a, roots - a; d00, d01, d11 = (e0*e0).sum(1), (e0*e1).sum(1), (e1*e1).sum(1); d20, d21 = (p*e0).sum(1), (p*e1).sum(1)
            den = d00*d11 - d01*d01 + 1e-20; w1 = np.clip((d11*d20 - d01*d21)/den, 0, 1); w2 = np.clip((d00*d21 - d01*d20)/den, 0, 1); q = w1 + w2; m = q > 1; w1[m] /= q[m]; w2[m] /= q[m]
            B = np.stack([1 - w1 - w2, w1, w2], 1); d = np.linalg.norm((v[T] * B[:, :, None]).sum(1) - roots, axis=1); u = d < best
            best[u] = d[u]; s.t[u] = cand[u, k]; s.b[u] = B[u]
        s.T = tri[s.t]
    def frame(s, v):
        P = v[s.T]; o = (P * s.b[:, :, None]).sum(1); e = P[:, 1] - P[:, 0]; n = np.cross(e, P[:, 2] - P[:, 0])
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-15; e /= np.linalg.norm(e, axis=1, keepdims=True) + 1e-15; b = np.cross(n, e)
        return o, np.stack([e, b, n], 1)                       # rows: tangent, bitangent, normal
    def store(s, v, pts):                                     # pts (n, k, 3) at rest
        o, Fm = s.frame(v); s.loc = np.einsum('nij,nkj->nki', Fm, pts - o[:, None])
    def apply(s, v):
        o, Fm = s.frame(v); return o[:, None] + np.einsum('nij,nki->nkj', Fm, s.loc)
