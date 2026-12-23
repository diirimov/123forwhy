"""A small deterministic sculpting renderer for the V3 medical plates (numpy + numba). Anatomy is built as height maps: tubes, ribbons and folded
surfaces in a z-buffer; light, occlusion and wet highlights are computed from the relief, so nothing is an outline with a gradient in it.
Units are his face units (eye line y = 0, chin 230), x to screen right, y down. Moon from the upper left, as in every other shot."""
import numpy as np, io, base64, os
from numba import njit
from scipy import ndimage as ndi
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); G = ndi.gaussian_filter
hexc = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, k): return a + (b - a) * k[..., None]
def fbm(shape, base, seed, octv=4, gain=.5):
    r = np.random.default_rng(seed); o = np.zeros(shape, np.float32); a = 1.
    for i in range(octv):
        s = max(.6, base / 2 ** i); sh = (int(shape[0] / s) + 4, int(shape[1] / s) + 4); n = r.standard_normal(sh).astype(np.float32)
        yy = np.arange(shape[0]) / s + 1; xx = np.arange(shape[1]) / s + 1
        o += a * ndi.map_coordinates(n, np.meshgrid(yy, xx, indexing='ij'), order=2 if s > 6 else 1).astype(np.float32); a *= gain
    return o / o.std()
def spline(P, n=60):
    P = np.asarray(P, float); m = len(P) - 1; out = []
    for u in np.linspace(0, m, n):
        j = min(m - 1, int(u)); f = u - j; q = [P[np.clip(j + k, 0, m)] for k in (-1, 0, 1, 2)]
        out.append(.5 * (2 * q[1] + (q[2] - q[0]) * f + (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * f * f + (3 * q[1] - q[0] - 3 * q[2] + q[3]) * f ** 3))
    return np.array(out)
@njit(cache=True)
def _tube(C, hz, nx, ny, mid, uu, vv, ident, flat):
    H, W = hz.shape; L = 0.
    for i in range(len(C) - 1):
        x0, y0, z0, r0 = C[i]; x1, y1, z1, r1 = C[i + 1]; R = max(r0, r1) + 1; dx = x1 - x0; dy = y1 - y0; l2 = dx * dx + dy * dy + 1e-9; l = l2 ** .5
        for y in range(max(0, int(min(y0, y1) - R)), min(H, int(max(y0, y1) + R) + 2)):
            for x in range(max(0, int(min(x0, x1) - R)), min(W, int(max(x0, x1) + R) + 2)):
                t = ((x - x0) * dx + (y - y0) * dy) / l2; t = min(1., max(0., t)); px = x0 + dx * t; py = y0 + dy * t; r = r0 + (r1 - r0) * t; ex = x - px; ey = y - py; d = (ex * ex + ey * ey) ** .5
                if d > r: continue
                k = d / max(r, 1e-6); h = z0 + (z1 - z0) * t + r * flat * (1 - k * k) ** .5
                if h > hz[y, x]:
                    hz[y, x] = h; nx[y, x] = ex / max(r, 1e-6); ny[y, x] = ey / max(r, 1e-6); mid[y, x] = ident; uu[y, x] = L + l * t; vv[y, x] = k * (1. if ex * dy - ey * dx > 0 else -1.)
        L += l
class Plate:
    def __init__(s, x0, y0, x1, y1, k):
        s.x0, s.y0, s.x1, s.y1, s.k = x0, y0, x1, y1, k; s.W, s.H = int((x1 - x0) * k), int((y1 - y0) * k); sh = (s.H, s.W)
        s.h = np.full(sh, -1e6, np.float32); s.nx = np.zeros(sh, np.float32); s.ny = np.zeros(sh, np.float32); s.id = np.zeros(sh, np.int32); s.u = np.zeros(sh, np.float32); s.v = np.zeros(sh, np.float32); s.L = np.zeros(sh, np.float32)
        s.X, s.Y = np.meshgrid(np.arange(s.W) / k + x0, np.arange(s.H) / k + y0); s.X = s.X.astype(np.float32); s.Y = s.Y.astype(np.float32)
    def tube(s, P, ident, n=60, flat=1., smooth=True):          # P: [x, y, z, r] ...
        C = spline(P, n) if smooth else np.asarray(P, float); C = C.copy(); C[:, 3] = np.maximum(C[:, 3], .02); C[:, 0] = (C[:, 0] - s.x0) * s.k; C[:, 1] = (C[:, 1] - s.y0) * s.k; C[:, 2:] *= s.k; _tube(C, s.h, s.nx, s.ny, s.id, s.u, s.v, ident, flat); return C
    def soft(s, d): return G(s.L * 0 + d, 1)
def relief(h, k=1.): gy, gx = np.gradient(h); return -gx * k, -gy * k
def light(nx, ny, L=(-.55, -.62, .56)):
    nz = 1 / np.sqrt(1 + nx * nx + ny * ny); L = np.array(L) / np.linalg.norm(L); return (nx * L[0] + ny * L[1] + L[2]) * nz, nz
def gloss(nx, ny, p=40, L=(-.42, -.5, .75)):
    nz = 1 / np.sqrt(1 + nx * nx + ny * ny); L = np.array(L) / np.linalg.norm(L); Hh = L + np.array([0, 0, 1]); Hh /= np.linalg.norm(Hh); return np.clip((nx * Hh[0] + ny * Hh[1] + Hh[2]) * nz, 0, 1) ** p
def occ(h, sig, k): m = h; return np.clip((G(m, sig) - m) * k, 0, 1)
def save(name, rgb, a, P=None, q=93):
    im = np.dstack([np.clip(rgb, 0, 1) ** 1, np.clip(a, 0, 1)]); im = Image.fromarray((im * 255 + .5).astype(np.uint8), 'RGBA'); os.makedirs(HERE + '/out', exist_ok=True); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4, exact=False)
    box = [P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0] if P is not None else [0, 0, im.width, im.height]
    open(f'{HERE}/out/{name}.js', 'w').write(f"(window.MED ??= {{}})['{name}'] = {{ box: {[float(round(v, 3)) for v in box]}, src: 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}' }};\n"); im.save(f"{os.environ['LAB']}/med_{name}.png") if os.environ.get('LAB') else None; print(name, im.size, len(b.getvalue()) // 1024, 'KB')
