"""The anatomical reference of the film: BodyParts3D 4.0 (c) The Database Center for Life Science, CC BY 4.0 (a real adult man, 2,234 structures), read from github.com/ashemag/human-atlas.
Nothing of it is shown in the film as a model: atlas.py lays the structures flat on the paper (parallel projection) and writes their true outlines, drawn shadow shapes, inner contours and muscle fibres as 2D lines. The picture itself is inked and painted by our own canvas code (src/at_lib.js)."""
import json, os, re, functools
import numpy as np, cv2
from numba import njit
ROOT = os.environ.get("ATLAS", "/home/user/ashemag/human-atlas/public/models")
A = json.load(open(ROOT + "/atlas.json")); PARTS = A["parts"]; CON = {c["name"].lower(): set(c["elements"]) for c in A["concepts"]}
_ch = {}
def chunk(i):
    if i not in _ch: _ch[i] = open(f"{ROOT}/body-{i}.bin", "rb").read()
    return _ch[i]
@functools.lru_cache(None)
def _mesh(i):
    p = PARTS[i]; b = chunk(p["chunk"]); n = p["vertexCount"]; V = np.frombuffer(b, "<f4", n * 3, p["positions"]).reshape(-1, 3).astype(np.float64); m = p["indexCount"]; size = 4
    I = np.frombuffer(b, "<u2" if size == 2 else "<u4", m, p["indices"]).reshape(-1, 3).astype(np.int64)
    if I.max() >= n: I = np.frombuffer(b, "<u4", m, p["indices"]).reshape(-1, 3).astype(np.int64)
    return V, I
def mesh(i): return _mesh(int(i))
def find(rx, system=None): r = re.compile(rx, re.I); return [i for i, p in enumerate(PARTS) if r.search(p["name"]) and (system is None or p["system"] in ([system] if isinstance(system, str) else system))]
def concept(name): s = CON[name.lower()]; return [i for i, p in enumerate(PARTS) if p["id"] in s]
def sysm(*s): return [i for i, p in enumerate(PARTS) if p["system"] in s]
def verts(ix): return np.concatenate([mesh(i)[0] for i in ([ix] if isinstance(ix, (int, np.integer)) else ix)])
def norms(V, I): n = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); o = np.zeros_like(V); [np.add.at(o, I[:, k], n) for k in range(3)]; return o / (np.linalg.norm(o, axis=1, keepdims=True) + 1e-12)
class View:
    """parallel projection. yaw turns the man to HIS left (we then see more of his right side) in degrees, pitch looks from above; s pixels per metre; c = world point that lands on (w/2, h/2)"""
    def __init__(v, yaw=0, pitch=0, s=1000., c=(0, .85, 0), w=1400, h=2000, roll=0):
        y, p, r = np.radians([yaw, pitch, roll]); Ry = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); Rx = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]]); Rz = np.array([[np.cos(r), -np.sin(r), 0], [np.sin(r), np.cos(r), 0], [0, 0, 1]])
        v.R = Rz @ Rx @ Ry; v.s, v.c, v.w, v.h = s, np.array(c, float), w, h
    def __call__(v, P): q = (np.asarray(P, float) - v.c) @ v.R.T; return np.stack([v.w / 2 + q[..., 0] * v.s, v.h / 2 - q[..., 1] * v.s, q[..., 2] * v.s], -1)          # x, y on the paper, z toward us (all in pixels)
    def n(v, N): return N @ v.R.T
@njit(cache=True)
def raster(P, N, F, idm, zb, nx, ny, nz, k):
    h, w = zb.shape
    for f in range(len(F)):
        a, b, c = F[f]; x0, y0, z0 = P[a]; x1, y1, z1 = P[b]; x2, y2, z2 = P[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        ix0 = max(0, int(np.floor(min(x0, x1, x2)))); ix1 = min(w - 1, int(np.ceil(max(x0, x1, x2)))); iy0 = max(0, int(np.floor(min(y0, y1, y2)))); iy1 = min(h - 1, int(np.ceil(max(y0, y1, y2))))
        for y in range(iy0, iy1 + 1):
            for x in range(ix0, ix1 + 1):
                u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d; v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / d
                if u < -1e-6 or v < -1e-6 or u + v > 1 + 1e-6: continue
                z = z0 + u * (z1 - z0) + v * (z2 - z0)
                if z > zb[y, x]:
                    zb[y, x] = z; idm[y, x] = k; q = 1 - u - v; nx[y, x] = q * N[a, 0] + u * N[b, 0] + v * N[c, 0]; ny[y, x] = q * N[a, 1] + u * N[b, 1] + v * N[c, 1]; nz[y, x] = q * N[a, 2] + u * N[b, 2] + v * N[c, 2]
def buffers(ix, view, geo=None, clip=None):
    """everything in ix seen together: which structure is in front (id + 1), its depth, its surface direction. geo(i) may return a posed mesh"""
    w, h = view.w, view.h; idm = np.zeros((h, w), np.int32); zb = np.full((h, w), -1e9); nx, ny, nz = (np.zeros((h, w)) for _ in range(3))
    for i in ix:
        V, F = (geo or mesh)(i)
        if clip is not None: F = F[clip(V[F].mean(1), i)]
        if not len(F): continue
        P = view(V)
        if P[:, 0].max() < 0 or P[:, 0].min() > w or P[:, 1].max() < 0 or P[:, 1].min() > h: continue
        N = view.n(norms(V, F)); raster(P, N, F, idm, zb, nx, ny, nz, i + 1)
    return idm, zb, np.stack([nx, ny, nz], -1)
def quick(ix, view, geo=None, out="/tmp/x.png", col=None, clip=None):
    """a grey working proof, only for looking"""
    idm, zb, n = buffers(ix, view, geo, clip); L = np.array([-.4, .6, .7]); L /= np.linalg.norm(L); s = np.clip(np.abs(n @ L), 0, 1) * .75 + .25; C = {"skeletal": (190, 215, 225), "muscular": (70, 70, 190), "arterial": (50, 50, 220), "venous": (200, 110, 50), "nervous": (80, 210, 240), "cardiac": (70, 60, 170), "respiratory": (200, 170, 220), "digestive": (110, 140, 190)}; im = np.full(idm.shape + (3,), 40, np.uint8)
    for i in np.unique(idm):
        if i: m = idm == i; im[m] = np.clip(np.array(C.get(PARTS[i - 1]["system"], (180, 180, 180))) * s[m][:, None], 0, 255)
    cv2.imwrite(out, im); return idm, zb, n
