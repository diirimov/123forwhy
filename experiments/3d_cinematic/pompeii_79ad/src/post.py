"""Finishing: linear EXR -> graded frame. Drawn contour lines from the normal and depth passes, depth haze, bloom, light shafts, film curve, grain, titles."""
import sys, os, math, numpy as np, cv2, OpenEXR
from paths import ROOT
def smooth(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def key(t, *ks): return float(np.interp(t, [k[0] for k in ks], [k[1] for k in ks]))
def raw(p):
    with OpenEXR.File(p, separate_channels=True) as f: ch = {k: v.pixels for q in f.parts for k, v in q.channels.items()}
    g = lambda *s: next(v for k, v in ch.items() if any(k.endswith(q) for q in s)); return {'R': g('Combined.R', 'R'), 'G': g('Combined.G', 'G'), 'B': g('Combined.B', 'B'), 'Z': np.minimum(g('Depth.Z', '.Depth.Z', 'Z'), 6e4).astype(np.float16), 'NX': g('Normal.X', 'NX').astype(np.float16), 'NY': g('Normal.Y', 'NY').astype(np.float16), 'NZ': g('Normal.Z', 'NZ').astype(np.float16)}
def compact(src, dst, focus=0., ap=0., cam=None):
    """keep only what the finishing needs, about a tenth of the size"""
    d = -cam.matrix_world.col[2].to_3d() if cam else (0, 1, 0)
    OpenEXR.File({'yaw': float(math.atan2(d[0], d[1])), 'pitch': float(math.asin(max(-1, min(1, d[2])))), 'lens': float(cam.data.lens if cam else 50), 'compression': OpenEXR.DWAA_COMPRESSION, 'type': OpenEXR.scanlineimage, 'focus': float(focus), 'ap': float(ap)}, {k: np.ascontiguousarray(v) for k, v in raw(src).items()}).write(dst)
def load(p):
    c = {k: v.astype(np.float32) for k, v in raw(p).items()}
    with OpenEXR.File(p, header_only=True) as f: h = f.header()
    global FOCUS, CAM; FOCUS = (h.get('focus', 0.), h.get('ap', 0.)); CAM = (h.get('yaw', 0.), h.get('pitch', 0.), h.get('lens', 35.)); return np.dstack([c['R'], c['G'], c['B']]), c['Z'], np.dstack([c['NX'], c['NY'], c['NZ']])
def blur(a, s):
    if s < 3: return cv2.GaussianBlur(a, (0, 0), s)
    k = 2 ** int(np.log2(s / 1.5)); h, w = a.shape[:2]; b = cv2.resize(a, (max(2, w // k), max(2, h // k)), interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(b, (0, 0), s / k), (w, h), interpolation=cv2.INTER_CUBIC)
FOCUS = (0., 0.); CAM = (0., 0., 35.)
def ink(N, D, k):
    """contours where the surface turns away or the depth jumps; widths wobble a little, like a brush pen."""
    D = cv2.medianBlur(np.minimum(D, 5e3).astype(np.float32), 5); f, ap = FOCUS; coc = ap * np.abs(D - f) / np.maximum(D, .05) / max(f * 1000, 50) / 36 * D.shape[0] if f else 0 * D; sharp = smooth(2.6 * k + .6, .8 * k + .2, cv2.GaussianBlur(cv2.dilate(coc.astype(np.float32), np.ones((5, 5))), (0, 0), 3 * k)); N = np.dstack([cv2.medianBlur(N[..., c].astype(np.float32), 3) for c in range(3)])
    N = cv2.GaussianBlur(N, (0, 0), .8 * k); s = lambda a, x, y: cv2.Sobel(a, cv2.CV_32F, x, y, ksize=3) / 8; gn = np.sqrt(sum((s(N[..., c], 1, 0) ** 2 + s(N[..., c], 0, 1) ** 2) for c in range(3))) * k; L = np.log(np.maximum(D, .15)); L = cv2.GaussianBlur(L, (0, 0), .6 * k); gd = np.sqrt(s(L, 1, 0) ** 2 + s(L, 0, 1) ** 2) * k
    e = np.maximum(smooth(.20, .50, gn) * .26, smooth(.03, .11, gd)); e = cv2.GaussianBlur(e, (0, 0), .55 * k); return np.clip(e, 0, 1) * sharp
def film(x, c=1.): 
    a = lambda v: np.clip((v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14), 0, 1); L = (x * [.2627, .678, .0593]).sum(-1, keepdims=True); pc = a(x * .62); hl = np.clip(x / (L + 1e-5) * a(L * .62), 0, 1.2); return np.clip(pc * .78 + hl * .22, 0, 1)
def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - .055)
GRADE = {
 'erupt': dict(ev=.30, ink=.50, inkc=(.055, .022, .020), haze=(.22, .085, .038), hz=(26, 190, .60), bloom=.15, thr=1.15, sat=1.04, lift=(.008, .005, .014), gain=(1.03, 1., .98), con=1.10, vig=.34),
 'title': dict(ev=.55, ink=0, inkc=(0, 0, 0), haze=(0, 0, 0), hz=(1, 2, 0), bloom=.28, thr=.8, sat=1., lift=(.006, .005, .010), gain=(1, 1, 1), con=1.05, vig=.30),
 'morning': dict(ev=.50, ink=.36, inkc=(.10, .055, .045), haze=(.95, .80, .60), hz=(10, 260, .34), bloom=.13, thr=1.0, sat=1.14, lift=(.012, .012, .016), gain=(1.03, 1.0, .965), con=1.10, vig=.20)}
_FOG = {}
def fog(kind, h, w):
    """tileable clouds for the drifting air"""
    if (kind, h) not in _FOG:
        from geo import noise2; n = 1024; a = noise2((n, n), 300 if kind == 'ash' else 420, 3 if kind == 'ash' else 8, 5); _FOG[(kind, h)] = np.clip(.5 + .75 * a, 0, 1).astype(np.float32)
    return _FOG[(kind, h)]
def air(C, D, f, kind):
    """atmosphere between the things: drifting layers at real depths, turned with the camera so that they stay in the street, not on the lens."""
    h, w = D.shape; t = f / 60; yaw, pit, lens = CAM; fp = lens / 36 * h; q = 4; yy, xx = np.mgrid[0:h // q, 0:w // q].astype(np.float32) * q; ax = np.arctan((xx - w / 2) / fp) + yaw; ay = np.arctan((yy - h / 2) / fp) - pit
    if kind == 'erupt':
        g = float(smooth(156, 200, f)); N = fog('ash', h, w)
        if g <= 0: return C
        for dep, op, sc, vx, vy, col in ((3.5, .10, 760, .5, -.10, (.34, .17, .10)), (9., .20, 980, .32, -.06, (.42, .18, .09)), (22., .26, 1300, .2, -.04, (.46, .17, .075))):
            u, v = np.mod(ax * sc + t * vx * 200 + dep * 37, 1023), np.mod(ay * sc + t * vy * 200 + dep * 91, 1023); n = cv2.remap(N, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR); n = cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); a = (np.clip(n - .25, 0, 1) * op * g * smooth(dep, dep * 1.7, D))[..., None]; C = C * (1 - a) + np.array(col, np.float32) * a
        return C
    N = fog('air', h, w); s_ = (ax * .62 + ay * .78) * 900                                      # sun shafts fall from the right
    n = cv2.remap(N, np.mod(s_ + t * 6, 1023).astype(np.float32), np.mod(s_ * .02 + t * 3, 1023).astype(np.float32), cv2.INTER_LINEAR); n = cv2.resize(cv2.GaussianBlur(n, (0, 0), 3), (w, h), interpolation=cv2.INTER_CUBIC); top = np.clip(1.15 - np.arange(h)[:, None] / h * .8, .2, 1)
    a = (smooth(.50, .95, n) * .30 * smooth(4., 16., D) * (D < 5e3) * top)[..., None]; return C + np.array([1.0, .78, .48], np.float32) * a * .42
def ink_gain(f): return float(smooth(212, 236, f) * smooth(263, 254, f)) if f < 270 else float(.30 + .70 * smooth(842, 862, f)) if f >= 786 else .55 if 498 <= f < 630 else 1.
def finish(p, f, kind, t, out=None):
    G = GRADE[kind]; C, D, N = load(p); h, w = D.shape; k = w / 1080.; C = np.maximum(C, 0) * 2 ** (G['ev'] + (.32 * float(smooth(155, 225, f)) if f < 270 else .30 if 498 <= f < 630 else .22 if 630 <= f < 714 else .30 * float(smooth(852, 828, f)) if f >= 786 else 0)); C = np.minimum(C, 60)
    if G['ink']: e = ink(N, D, max(k, .5)) * G['ink'] * ink_gain(f) * (1 - .78 * smooth(6, 30, D) - .22 * smooth(60, 400, D)); C = C * (1 - e[..., None]) + np.asarray(G['inkc']) * C.clip(0, 1) * e[..., None] * 1.4 + np.asarray(G['inkc']) * .05 * e[..., None]
    a, b, m = G['hz']
    if m: q = (smooth(a, b, D) ** .75 * m * (D < 5e4) + .0)[..., None]; C = C * (1 - q) + np.asarray(G['haze'], np.float32) * q
    if kind != 'title': C = air(C, D, f, kind)
    B = np.maximum(C - G['thr'], 0); B = np.minimum(B, 14); bl = blur(B, 6 * k) * .5 + blur(B, 22 * k) * .32 + blur(B, 80 * k) * .30 + blur(B, 220 * k) * .16; C = C + bl * G['bloom'] * 4
    x = film(C); x = srgb(x); L = (x * [.299, .587, .114]).sum(-1, keepdims=True); x = L + (x - L) * G['sat']; x = np.clip(x, 0, 1); s = x * x * (3 - 2 * x); x = x + (s - x) * (G['con'] - 1) * 2.4; x = x * G['gain'] + np.asarray(G['lift']) * (1 - x)
    if f >= 846: u = float(smooth(850, 896, f)); L = (x * [.299, .587, .114]).sum(-1, keepdims=True); x = (L + (x - L) * (1 - .26 * u)) * (1 - .17 * u) * (1 + u * np.array([-.035, .0, .045]))      # the colour drains a little
    yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx / w - .5) * 1.05, (yy / h - .5) * .92); x = x * (1 - G['vig'] * smooth(.30, .74, r))[..., None]
    rg = np.random.default_rng(1000 + f); g = rg.normal(0, 1, (h // 2 + 1, w // 2 + 1)).astype(np.float32); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_LINEAR); x = x + (g * .011)[..., None] * (1 - .5 * x); return np.clip(x, 0, 1).astype(np.float32)
def kind_of(f): return 'erupt' if f < 270 else 'title' if f < 360 else 'morning'
if __name__ == '__main__':
    src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
    for a in sys.argv[3:]: f = int(a); cv2.imwrite(f'{dst}/{f:04d}.png', (finish(f'{src}/{f:04d}.exr', f, kind_of(f), f / 60)[..., ::-1] * 255).astype(np.uint8))
