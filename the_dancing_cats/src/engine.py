"""Rendering engine on top of skia: colours, paints, paths, noise, layers, camera, post."""
import math, os, functools
import numpy as np
import skia
from scipy import ndimage

W, H, FPS = 1080, 1920, 60
PAD = 260                     # parallax margin for prerendered layers
LW, LH = W + 2 * PAD, H + 2 * PAD
FONTS = {
    "sub": "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf",
    "title": "/usr/share/fonts/opentype/inter/InterDisplay-Light.otf",
    "title_b": "/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf",
    "jp": "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
}


@functools.lru_cache(None)
def typeface(name):
    return skia.Typeface.MakeFromFile(FONTS[name])


# --------------------------------------------------------------------------- #
# colour
# --------------------------------------------------------------------------- #
def rgb(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        if len(c) == 3:
            c = "".join(ch * 2 for ch in c)
        return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    c = np.asarray(c, float)
    return c / 255 if c.max() > 1.0 else c


def mixc(a, b, t):
    return rgb(a) * (1 - t) + rgb(b) * t


def shade(c, k):
    """k<0 darken, k>0 lighten."""
    c = rgb(c)
    return c * (1 + k) if k < 0 else c + (1 - c) * k


def col(c, a=1.0):
    c = np.clip(rgb(c), 0, 1)
    return skia.Color4f(float(c[0]), float(c[1]), float(c[2]), float(np.clip(a, 0, 1))).toColor()


def paint(c="#000000", a=1.0, stroke=0.0, blur=0.0, shader=None, blend=None, cap="round", aa=True):
    p = skia.Paint(AntiAlias=aa)
    p.setColor(col(c, a))
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        p.setStrokeCap(skia.Paint.kRound_Cap if cap == "round" else skia.Paint.kButt_Cap)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    if blur > 0.3:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if shader is not None:
        p.setShader(shader)
        p.setAlphaf(float(np.clip(a, 0, 1)))
    if blend is not None:
        p.setBlendMode(getattr(skia.BlendMode, "k" + blend))
    return p


def linear(p0, p1, cols, pos=None, alphas=None):
    cs = [col(c, 1 if alphas is None else alphas[i]) for i, c in enumerate(cols)]
    return skia.GradientShader.MakeLinear([skia.Point(*p0), skia.Point(*p1)], cs, pos)


def radial(c, r, cols, pos=None, alphas=None):
    cs = [col(cc, 1 if alphas is None else alphas[i]) for i, cc in enumerate(cols)]
    return skia.GradientShader.MakeRadial(skia.Point(*c), max(r, 1e-3), cs, pos)


# --------------------------------------------------------------------------- #
# paths
# --------------------------------------------------------------------------- #
def poly(pts, closed=True):
    p = skia.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if closed:
        p.close()
    return p


def smooth(pts, closed=True, tension=0.5):
    """Catmull-Rom through points -> cubic path."""
    pts = [tuple(map(float, q)) for q in pts]
    n = len(pts)
    p = skia.Path()
    if n < 3:
        return poly(pts, closed)
    p.moveTo(*pts[0])
    rng_ = range(n) if closed else range(n - 1)
    for i in rng_:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        k = tension / 3 * 2
        c1 = (p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2)
        c2 = (p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2)
        p.cubicTo(*c1, *c2, *p2)
    if closed:
        p.close()
    return p


def ellipse(cx, cy, rx, ry):
    p = skia.Path()
    p.addOval(skia.Rect.MakeLTRB(cx - rx, cy - ry, cx + rx, cy + ry))
    return p


def tapered(pts, w0, w1=None, wfn=None):
    """Filled organic stroke along a polyline with varying width (limbs, tails, brush marks)."""
    pts = np.asarray(pts, float)
    if len(pts) < 2:
        return skia.Path()
    if w1 is None:
        w1 = w0
    # resample along curve for smoothness
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
    L = np.concatenate([[0], np.cumsum(seg)])
    if L[-1] < 1e-6:
        return skia.Path()
    n = max(4, min(40, int(L[-1] / 6) + 4))
    s = np.linspace(0, L[-1], n)
    xs = np.interp(s, L, pts[:, 0]); ys = np.interp(s, L, pts[:, 1])
    P = np.stack([xs, ys], 1)
    d = np.gradient(P, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    nrm = np.stack([-d[:, 1], d[:, 0]], 1)
    u = s / L[-1]
    w = wfn(u) if wfn is not None else w0 + (w1 - w0) * u
    left = P + nrm * (w[:, None] / 2)
    right = P - nrm * (w[:, None] / 2)
    path = smooth(list(left) + list(right[::-1]), closed=True, tension=0.4)
    c0 = skia.Path(); c0.addCircle(P[0, 0], P[0, 1], w[0] / 2)
    c1 = skia.Path(); c1.addCircle(P[-1, 0], P[-1, 1], w[-1] / 2)
    out = skia.Op(path, c0, skia.PathOp.kUnion_PathOp) or path
    out = skia.Op(out, c1, skia.PathOp.kUnion_PathOp) or out
    return out


def blob(cx, cy, rx, ry, rough=0.15, n=14, seed=0, rot=0.0):
    r = np.random.default_rng(seed)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    k = 1 + rough * (r.random(n) - 0.5) * 2
    pts = [(cx + math.cos(t + rot) * rx * kk, cy + math.sin(t + rot) * ry * kk) for t, kk in zip(a, k)]
    return smooth(pts)


# --------------------------------------------------------------------------- #
# noise / textures
# --------------------------------------------------------------------------- #
def fractal_noise(w, h, scale=64, octaves=5, seed=0, aniso=(1.0, 1.0)):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    sc = float(scale)
    for o in range(octaves):
        gh = max(2, int(h / (sc * aniso[1])) + 2); gw = max(2, int(w / (sc * aniso[0])) + 2)
        g = r.random((gh, gw)).astype(np.float32)
        z = ndimage.zoom(g, (h / gh * 1.02, w / gw * 1.02), order=3)[:h, :w]
        if z.shape != (h, w):
            z = np.pad(z, ((0, h - z.shape[0]), (0, w - z.shape[1])), mode="edge")
        out += amp * z
        tot += amp
        amp *= 0.5; sc /= 2
        if sc < 1.5:
            break
    out /= tot
    out = (out - out.min()) / (out.max() - out.min() + 1e-9)
    return out


def np_to_image(arr):
    """arr float [0,1] or uint8, HxWx4 RGBA straight alpha -> skia Image (premul handled)."""
    if arr.dtype != np.uint8:
        arr = (np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8)
    arr = np.ascontiguousarray(arr)
    return skia.Image.fromarray(arr, colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kUnpremul_AlphaType)


def image_to_np(img):
    """-> HxWx4 uint8 RGBA (unpremultiplied)."""
    info = skia.ImageInfo.Make(img.width(), img.height(), skia.kRGBA_8888_ColorType, skia.kUnpremul_AlphaType)
    arr = np.zeros((img.height(), img.width(), 4), np.uint8)
    img.readPixels(info, arr, img.width() * 4, 0, 0)
    return arr


def surface(w=LW, h=LH):
    return skia.Surface.MakeRaster(skia.ImageInfo.Make(w, h, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType))


def painterly(img, strength=0.10, seed=0, streak=(6.0, 1.0), grain=0.025):
    """Brushed paint texture: directional luminance modulation + fine grain, only on painted pixels."""
    a = image_to_np(img).astype(np.float32) / 255
    h, w = a.shape[:2]
    n1 = fractal_noise(w, h, 40, 4, seed, aniso=streak)
    n2 = fractal_noise(w, h, 9, 2, seed + 1)
    mod = 1 + strength * (n1 - 0.5) * 2 + grain * (n2 - 0.5) * 2
    a[..., :3] = np.clip(a[..., :3] * mod[..., None], 0, 1)
    return np_to_image(a)


def blur_image(img, sigma):
    if sigma < 0.3:
        return img
    s = surface(img.width(), img.height())
    c = s.getCanvas()
    p = skia.Paint(ImageFilter=skia.ImageFilters.Blur(sigma, sigma, skia.TileMode.kDecal))
    c.drawImage(img, 0, 0, skia.SamplingOptions(), p)
    return s.makeImageSnapshot()


@functools.lru_cache(None)
def soft_dot(r=32):
    s = surface(2 * r, 2 * r)
    c = s.getCanvas()
    c.drawCircle(r, r, r, paint(shader=radial((r, r), r, ["#ffffff", "#ffffff", "#ffffff"], [0, 0.35, 1], [1, 0.45, 0])))
    return s.makeImageSnapshot()


# --------------------------------------------------------------------------- #
# Camera with depth parallax
# --------------------------------------------------------------------------- #
class Cam:
    def __init__(self, x=0.0, y=0.0, z=1.0, rot=0.0, shake=(0.0, 0.0)):
        self.x, self.y, self.z, self.rot, self.shake = x, y, z, rot, shake

    def push(self, canvas, depth=1.0):
        canvas.save()
        s = self.z ** depth
        canvas.translate(W / 2 + self.shake[0] * depth, H / 2 + self.shake[1] * depth)
        if self.rot:
            canvas.rotate(self.rot * min(depth, 1.5))
        canvas.scale(s, s)
        canvas.translate(-W / 2 - self.x * depth, -H / 2 - self.y * depth)

    def pop(self, canvas):
        canvas.restore()


def draw_layer(canvas, cam, img, depth, alpha=1.0, blend=None, dx=0.0, dy=0.0):
    cam.push(canvas, depth)
    p = skia.Paint(AntiAlias=True)
    if alpha < 1:
        p.setAlphaf(float(alpha))
    if blend:
        p.setBlendMode(getattr(skia.BlendMode, "k" + blend))
    canvas.drawImage(img, -PAD + dx, -PAD + dy, skia.SamplingOptions(skia.FilterMode.kLinear), p)
    cam.pop(canvas)


# --------------------------------------------------------------------------- #
# simple perspective projection for building 3D-ish sets
# --------------------------------------------------------------------------- #
class Proj:
    """Pinhole camera looking down +Z. Y up (metres). Screen y grows downward."""

    def __init__(self, cam_h=1.4, f=1150.0, vpx=W / 2, vpy=H * 0.42, cam_x=0.0, pitch=0.0):
        self.h, self.f, self.vpx, self.vpy, self.cx, self.pitch = cam_h, f, vpx, vpy, cam_x, pitch

    def __call__(self, X, Y, Z):
        Z = max(Z, 0.05)
        yy = Y - self.h
        # small pitch: rotate around X axis
        if self.pitch:
            c, s = math.cos(self.pitch), math.sin(self.pitch)
            yy, Z = yy * c - Z * s, yy * s + Z * c
            Z = max(Z, 0.05)
        return (self.vpx + (X - self.cx) * self.f / Z, self.vpy - yy * self.f / Z)

    def scale(self, Z):
        return self.f / max(Z, 0.05)

    def quad(self, pts3):
        return poly([self(*p) for p in pts3])


def fogged(c, z, fog, zf=40.0, k=1.0, maxf=0.92):
    t = min(maxf, (1 - math.exp(-max(z, 0) / zf)) * k)
    return mixc(c, fog, t)


# --------------------------------------------------------------------------- #
# Easing / timing helpers
# --------------------------------------------------------------------------- #
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_in(t):
    t = clamp(t)
    return t ** 3


def lerp(a, b, t):
    return a + (b - a) * t


def vnoise1(t, seed=0, freq=1.0):
    """Smooth 1-D value noise in [-1, 1]."""
    x = t * freq + seed * 17.13
    i = math.floor(x); f = x - i
    def h(n):
        n = (n * 374761393 + seed * 668265263) & 0xFFFFFFFF
        n = (n ^ (n >> 13)) * 1274126177 & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFF) / 32767.5 - 1
    u = f * f * (3 - 2 * f)
    return h(i) * (1 - u) + h(i + 1) * u


def tremor(t, amp=1.0, seed=0, hz=8.0):
    return amp * (0.6 * math.sin(2 * math.pi * hz * t + seed) + 0.4 * vnoise1(t, seed, hz * 1.7))


def text(canvas, s, x, y, size, face="sub", c="#ffffff", a=1.0, align="center", stroke=0.0, stroke_c="#000000",
         blur=0.0, tracking=0.0):
    """Draw a single line. Returns its width."""
    font = skia.Font(typeface(face), size)
    font.setSubpixel(True)
    font.setEdging(skia.Font.Edging.kAntiAlias)
    glyphs = font.textToGlyphs(s)
    widths = font.getWidths(glyphs)
    total = float(sum(widths) + tracking * max(0, len(widths) - 1))
    x0 = x - total / 2 if align == "center" else (x - total if align == "right" else x)
    pos, cx = [], x0
    for wd in widths:
        pos.append(skia.Point(cx, y)); cx += wd + tracking
    tb = skia.TextBlob.MakeFromPosText(s, pos, font)
    if tb is None:
        return total
    if stroke:
        canvas.drawTextBlob(tb, 0, 0, paint(stroke_c, a, stroke=stroke, blur=blur))
    canvas.drawTextBlob(tb, 0, 0, paint(c, a))
    return total
