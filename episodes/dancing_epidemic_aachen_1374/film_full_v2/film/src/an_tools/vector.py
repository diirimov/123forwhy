"""From the projected reference to drawing data: per structure its visible outline, two drawn shadow shapes, a light shape, a rim, inner contour lines and fibre lines. All of it flat 2D lines in pixels of the plate"""
import numpy as np, cv2, functools
from numba import njit
from skimage.morphology import skeletonize
from atlas import *
MUS = re.compile("fibularis (brevis|longus|tertius)|tibialis|subscapularis|levator scapulae", re.I)
def kind(i):
    p = PARTS[i]; n, s = p["name"], p["system"]
    if s == "skeletal": return "m" if MUS.search(n) else "t" if "iliotibial" in n.lower() else "g" if "ingiva" in n else "c" if re.search("cartilage|disk|disc", n, re.I) else "b"
    if re.search("[Tt]runk of .*pulmonary artery|^(Left|Right) pulmonary artery|[Pp]ulmonary trunk|segmental artery|lingular artery", n) and s == "arterial" and not re.search("hepatic|renal", n, re.I): return "v"      # carries blue blood
    return {"muscular": "m", "connective": "t", "arterial": "a", "venous": "v", "nervous": "n", "cardiac": "h", "respiratory": "r", "digestive": "d", "integumentary": "s", "sensory": "e", "urinary": "u", "endocrine": "u", "lymphatic": "u", "reproductive": "u"}[s]


# ---------------------------------------------------------------- fibres: along the axis of the muscle, gathering where it grows narrow and spreading where it grows wide
AXIS = [("external oblique", (.55, -.75, .2)), ("internal oblique", (.6, .75, .1)), ("transversus abdominis", (1, 0, .3)), ("rectus abdominis", (0, 1, 0)), ("trapezius", None), ("gluteus maximus", (.75, -.6, .1)), ("intercostal", (.45, -.8, .2)), ("latissimus", (.55, .8, 0)), ("serratus anterior", (.7, .25, .6)), ("Diaphragm", None)]          # broad sheets: the direction is not that of their greatest length (x: away from the middle)
@functools.lru_cache(None)
def flow(i):
    """for every corner of the mesh the direction of the fibres (3D), and how thin the muscle is there (0..1)"""
    V, F = mesh(i); nm = PARTS[i]["name"]; c0 = V.mean(0); ax = next((q for k, q in AXIS if k.lower() in nm.lower()), "pca")
    if ax not in ("pca", None): d = np.array(ax, float); D = np.repeat(d[None], len(V), 0); D[:, 0] *= np.sign(V[:, 0] - .0 + 1e-9); return D / np.linalg.norm(D, axis=1, keepdims=True), np.ones(len(V))
    w, E = np.linalg.eigh(np.cov((V - c0).T)); e = E[:, 2]; a = (V - c0) @ e; lo, hi = a.min(), a.max(); K = 18; t = (a - lo) / (hi - lo + 1e-12); g = np.linspace(0, 1, K); W = np.exp(-((t[:, None] - g) / (.75 / K)) ** 2); W /= W.sum(0) + 1e-9; C = W.T @ V; s1, s2 = E[:, 1], E[:, 0]; sd = lambda q: np.sqrt(np.maximum((W * (((V @ q)[:, None] - (C @ q)[None]) ** 2)).sum(0), 1e-10)) + .0012; sm = lambda q: np.apply_along_axis(lambda y: np.convolve(np.pad(y, 2, "edge"), [.1, .2, .4, .2, .1], "valid"), 0, q); C, a1, a2 = sm(C), sm(sd(s1)), sm(sd(s2)); h = (hi - lo) / (K - 1); at = lambda y: np.stack([np.interp(t, g, y[:, k]) for k in range(y.shape[1])], 1) if y.ndim == 2 else np.interp(t, g, y); c, dc = at(C), at(np.gradient(C, h, axis=0)); q1, q2 = at(np.gradient(np.log(a1), h)), at(np.gradient(np.log(a2), h)); r = V - c; D = dc + (np.clip(q1, -14, 14) * (r @ s1))[:, None] * s1 + (np.clip(q2, -14, 14) * (r @ s2))[:, None] * s2; N = norms(V, F); D = D - (D * N).sum(1, keepdims=True) * N; ar = a1 * a2; return D / (np.linalg.norm(D, axis=1, keepdims=True) + 1e-12), at(ar / ar.max())
def field(i, geo, view):
    """per corner: the way the fibres run there, on the paper"""
    V, F = geo(i); D, thin = flow(i); T = geo.turn(i, D) if hasattr(geo, "turn") else D; g = T @ view.R.T; return np.stack([g[:, 0], -g[:, 1]], 1), thin
@njit(cache=True)
def rast_dir(P, F, g, u, k, idm, zb, dx, dy, uu):
    h, w = zb.shape
    for f in range(len(F)):
        a, b, c = F[f]; x0, y0, z0 = P[a]; x1, y1, z1 = P[b]; x2, y2, z2 = P[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        for y in range(max(0, int(np.floor(min(y0, y1, y2)))), min(h - 1, int(np.ceil(max(y0, y1, y2)))) + 1):
            for x in range(max(0, int(np.floor(min(x0, x1, x2)))), min(w - 1, int(np.ceil(max(x0, x1, x2)))) + 1):
                if idm[y, x] != k: continue
                s = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d; v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / d
                if s < -1e-6 or v < -1e-6 or s + v > 1 + 1e-6: continue
                if z0 + s * (z1 - z0) + v * (z2 - z0) >= zb[y, x] - .01: q = 1 - s - v; dx[y, x] = q * g[a, 0] + s * g[b, 0] + v * g[c, 0]; dy[y, x] = q * g[a, 1] + s * g[b, 1] + v * g[c, 1]; uu[y, x] = q * u[a] + s * u[b] + v * u[c]
@njit(cache=True)
def trace(mask, dx, dy, sep, minlen, order, step=1.5):
    """evenly spaced field lines inside mask"""
    h, w = mask.shape; occ = np.zeros((h, w), np.int32); out = np.empty((400000, 2), np.float32); st = np.empty(20000, np.int64); m = 0; nl = 0; r = int(sep); r2 = max(1, int(sep * .55))
    for q in order:
        y0, x0 = q // w, q % w
        if not mask[y0, x0]: continue
        bad = False
        for yy in range(max(0, y0 - r), min(h, y0 + r + 1)):
            for xx in range(max(0, x0 - r), min(w, x0 + r + 1)):
                if occ[yy, xx] and (yy - y0) ** 2 + (xx - x0) ** 2 < sep * sep: bad = True; break
            if bad: break
        if bad: continue
        tmp = np.empty((4000, 2), np.float32); c = [0, 0]
        for sg in (0, 1):
            x, y = float(x0), float(y0); n = 0; px, py = 0., 0.
            while n < 1990:
                xi, yi = int(x + .5), int(y + .5)
                if xi < 0 or yi < 0 or xi >= w or yi >= h or not mask[yi, xi]: break
                if n > 3:
                    hit = False
                    for yy in range(max(0, yi - r2), min(h, yi + r2 + 1)):
                        for xx in range(max(0, xi - r2), min(w, xi + r2 + 1)):
                            if occ[yy, xx] and occ[yy, xx] != nl + 1: hit = True; break
                        if hit: break
                    if hit: break
                tmp[sg * 2000 + n, 0] = x; tmp[sg * 2000 + n, 1] = y; n += 1; vx, vy = dx[yi, xi], dy[yi, xi]; l = (vx * vx + vy * vy) ** .5
                if l < .05: break
                vx /= l; vy /= l
                if n == 1:
                    if sg: vx, vy = -vx, -vy
                elif vx * px + vy * py < 0: vx, vy = -vx, -vy
                px, py = vx, vy; x += vx * step; y += vy * step
            c[sg] = n
        N = c[0] + c[1] - 1
        if N * step < minlen or m + N > 399000 or nl > 19990: continue
        st[nl] = m; nl += 1
        for j in range(c[1] - 1, 0, -1): out[m] = tmp[2000 + j]; m += 1
        for j in range(c[0]): out[m] = tmp[j]; m += 1
        for j in range(st[nl - 1], m): occ[int(out[j, 1] + .5), int(out[j, 0] + .5)] = nl
    return out[:m], st[:nl]


# ---------------------------------------------------------------- lines
def polys(m, off, eps=.7, least=10, blur=1.):
    """mask -> smooth closed outlines (outer ones and holes)"""
    if blur: m = (cv2.GaussianBlur(np.pad(m.astype(np.float32), 4), (0, 0), blur) > .5).astype(np.uint8)
    else: m = np.pad(m.astype(np.uint8), 4)
    cs, _ = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); o = []
    for c in cs:
        if cv2.contourArea(c) < least: continue
        q = c[:, 0].astype(np.float32); n = len(q); k = min(5, n // 4 * 2 + 1)
        if k >= 3: ker = np.hanning(k + 2)[1:-1]; ker /= ker.sum(); q = np.stack([np.convolve(np.r_[q[-(k // 2):, a], q[:, a], q[:k // 2, a]], ker, "valid") for a in (0, 1)], 1)
        q = cv2.approxPolyDP(q[:, None].astype(np.float32), eps, True)[:, 0]
        if len(q) > 2: o.append(q - 4 + off)
    return o
def strokes(sk, off, minlen=7, eps=.6):
    """a thinned picture -> open lines"""
    sk = np.pad(sk.astype(np.uint8), 1); P = {(y, x) for y, x in zip(*np.nonzero(sk))}; nb = lambda p: [(p[0] + a, p[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (p[0] + a, p[1] + b) in P]; o = []; ends = [p for p in P if len(nb(p)) == 1] + sorted(P)
    for e in ends:
        if e not in P: continue
        L = [e]; P.discard(e); d = None
        while True:
            c = nb(L[-1])
            if not c: break
            if len(L) > 3: v = (L[-1][0] - L[-4][0], L[-1][1] - L[-4][1]); c.sort(key=lambda p: -((p[0] - L[-1][0]) * v[0] + (p[1] - L[-1][1]) * v[1]))
            L.append(c[0]); P.discard(c[0])
            for q in c[1:]: P.discard(q) if abs(q[0] - L[-2][0]) + abs(q[1] - L[-2][1]) <= 1 else None
        if len(L) >= minlen:
            q = np.array(L, np.float32)[:, ::-1] - 1
            if len(q) > 6: q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
            o.append(cv2.approxPolyDP(q[:, None].astype(np.float32), eps, False)[:, 0] + off)
    return o


def plate(ix, view, geo=None, clip=None, light=(-.55, .55, .63), rim=(.92, .15, -.05), fib=7., least=12, tone=(.42, .10, .86), ao=(14., 10.), names=None, seed=1):
    """ix: the structures that are seen together. -> list of dicts, far ones first"""
    geo = geo or mesh; idm, zb, n = buffers(ix, view, geo, clip); L = np.array(light) / np.linalg.norm(light); R = np.array(rim) / np.linalg.norm(rim); fg = idm > 0; z = np.where(fg, zb, np.nan); zm = np.where(fg, zb, 0); w1 = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), ao[0]); zs = cv2.GaussianBlur(zm.astype(np.float32), (0, 0), ao[0]) / np.maximum(w1, 1e-3); occl = np.clip((zs - zm) / ao[1], -.6, 1.) * fg; rng_ = np.random.default_rng(seed); out = []
    for i in np.unique(idm):
        if not i: continue
        ys, xs = np.nonzero(idm == i)
        if len(ys) < least: continue
        y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7; m = idm[y0:y1, x0:x1] == i; off = np.array([x0, y0], np.float32); k = kind(i - 1); g = np.minimum(1 + (len(ys) ** .5) / 90, 3.5); M = m.astype(np.float32); wt = np.maximum(cv2.GaussianBlur(M, (0, 0), g), 1e-3); N = np.stack([cv2.GaussianBlur((n[y0:y1, x0:x1, a] * m).astype(np.float32), (0, 0), g) / wt for a in range(3)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        s = N @ L - .55 * occl[y0:y1, x0:x1]; d = dict(i=int(i - 1), n=PARTS[i - 1]["name"], k=k, z=float(zb[y0:y1, x0:x1][m].mean()), p=polys(m, off, .7, 6)); big = len(ys) > 160
        if not d["p"]: continue
        if big:
            d["s"] = polys(m & (s < tone[0]), off, .9, 24, 1.6); d["d"] = polys(m & (s < tone[1]), off, .9, 24, 1.6); d["h"] = polys(m & (s > tone[2]), off, .9, 24, 1.6); d["r"] = polys(m & (N @ R > .62) & (N[..., 2] < .62), off, .9, 16, 1.)
            Z = np.where(m, zb[y0:y1, x0:x1], np.nan); a = np.abs(np.diff(Z, axis=1, prepend=np.nan)), np.abs(np.diff(Z, axis=0, prepend=np.nan)); sl = np.sqrt(1 - np.clip(np.abs(N[..., 2]), .12, 1) ** 2) / np.clip(np.abs(N[..., 2]), .12, 1); e = (np.nan_to_num(np.maximum(*a)) > 2.2 * sl + 2.2 + .0022 * view.s) & (cv2.erode(M, np.ones((3, 3))) > 0); d["l"] = strokes(skeletonize(cv2.dilate(e.astype(np.uint8), np.ones((2, 2))) > 0), off, 9) if e.any() else []
        if k == "m" and big and fib:
            G, th = field(i - 1, geo, view); V, F = geo(i - 1); P = view(V); h, w = m.shape; dx, dy, uu = np.zeros((h, w)), np.zeros((h, w)), np.zeros((h, w)); rast_dir(P - np.array([x0, y0, 0.]), F, G, th, i, np.where(m, i, 0).astype(np.int32), zb[y0:y1, x0:x1].copy(), dx, dy, uu); dx, dy = (cv2.GaussianBlur(q.astype(np.float32), (0, 0), 2.2) for q in (dx, dy)); o = np.flatnonzero(m.ravel()); o = rng_.permutation(o)[: 60000]; pts, st = trace(m, dx.astype(np.float64), dy.astype(np.float64), fib, fib * 3, o); st = np.r_[st, len(pts)]; d["f"] = [cv2.approxPolyDP(pts[a:b][:, None], .6, False)[:, 0] + off for a, b in zip(st[:-1], st[1:])]
            d["t"] = polys(m & (uu < .10), off, .9, 24, 2.2)                            # where it is thin it is sinew
        out.append(d)
    out.sort(key=lambda d: d["z"]); return out
def outline(ix, view, geo=None, eps=.8, clip=None): idm, _, _ = buffers(ix, view, geo, clip); return polys(idm > 0, np.zeros(2, np.float32), eps, 60, 1.5)


# ---------------------------------------------------------------- writing: whole numbers, each point as the step from the one before, in base-90 text
def enc(L, q=1.):
    o = []
    for P in L or []: a = np.round(np.asarray(P)[:, :2] * q).astype(int); o.append(np.r_[a[:1].ravel(), np.diff(a, axis=0).ravel()].tolist())
    return o
def pack(parts, q=1.): return [{**{k: d[k] for k in ("n", "k")}, "z": round(d["z"]), **{k: enc(d[k], q) for k in ("p", "s", "d", "h", "r", "l", "f", "t") if d.get(k)}, **({"c": d["c"]} if "c" in d else {})} for d in parts]
def write(path, name, data): open(path, "w").write(f"// written by tools/anatomy (reference: BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0): flat outlines, drawn shadows, inner contours, fibres. Points are steps from the point before\n'use strict';\nvar AT = typeof AT === 'undefined' ? {{}} : AT; AT.{name} = " + json.dumps(data, separators=(",", ":")) + ";\n"); print(path, round(os.path.getsize(path) / 1e6, 2), "MB")
