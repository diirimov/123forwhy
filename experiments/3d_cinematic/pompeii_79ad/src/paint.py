"""A tileable sheet of brush strokes. Channels: R broad tone, G fine strokes and speckle, B relief. Every material samples it by box projection,
which replaces per-sample procedural noise (three times faster to trace, and it looks painted rather than computed)."""
import os, numpy as np, skia, cv2
from geo import noise2
from paths import CACHE
def tile(n=2048):
    p = f'{CACHE}/paint_tile.png'
    if os.path.exists(p): return p
    rg = np.random.default_rng(77); base = noise2((n, n), 420, 1, 3) * .8 + noise2((n, n), 120, 2, 3) * .5
    def strokes(img, count, ln, wd, jit, alpha, seed, flow):
        r = np.random.default_rng(seed); g = np.clip(img, 0, 1); rgba = np.dstack([(g * 255).astype(np.uint8)] * 3 + [np.full((n, n), 255, np.uint8)]).copy(); s = skia.Surface.MakeRasterN32Premul(n, n); c = s.getCanvas(); c.drawImage(skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType), 0, 0)
        for _ in range(count):
            x, y = r.uniform(0, n, 2); v = float(np.clip(g[int(y) % n, int(x) % n] + r.normal(0, jit), 0, 1)); a = flow[int(y) % n, int(x) % n] * 3.1 + r.normal(0, .35); l = r.uniform(*ln); w = r.uniform(*wd); dx, dy = np.cos(a) * l / 2, np.sin(a) * l / 2; bx, by = -np.sin(a) * l * r.normal(0, .12), np.cos(a) * l * r.normal(0, .12); q = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeCap=skia.Paint.kRound_Cap, StrokeWidth=float(w), Color4f=skia.Color4f(v, v, v, float(r.uniform(*alpha))))
            for ox in (-n, 0, n):
                for oy in (-n, 0, n):
                    if -200 < x + ox < n + 200 and -200 < y + oy < n + 200: h = skia.Path(); h.moveTo(float(x + ox - dx), float(y + oy - dy)); h.quadTo(float(x + ox + bx), float(y + oy + by), float(x + ox + dx), float(y + oy + dy)); c.drawPath(h, q)
        return s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType)[..., 0].astype(np.float32) / 255
    flow = noise2((n, n), 700, 5, 2); R = strokes(.5 + .42 * base, 9000, (50, 190), (10, 34), .09, (.25, .7), 3, flow); G = strokes(.5 + .25 * noise2((n, n), 60, 6, 3), 26000, (16, 70), (1.5, 6), .20, (.25, .8), 4, flow + .3); sp = noise2((n, n), 5, 8, 2); G = np.clip(G + .10 * sp, 0, 1)
    B = np.clip(.5 + .30 * noise2((n, n), 90, 9, 5) + .9 * (cv2.GaussianBlur(G, (0, 0), 1.2) - .5) * .5 + .12 * sp, 0, 1); f = lambda a: np.clip((a - np.percentile(a, 1)) / (np.percentile(a, 99) - np.percentile(a, 1)), 0, 1)
    cv2.imwrite(p, (np.dstack([f(B), f(G), f(R)]) * 255).astype(np.uint8)); return p
def sample(n, vec, size=2., stretch=(1, 1, 1)):
    """-> (tone, fine, relief) sockets."""
    m = n('Mapping', Vector=vec, Scale=tuple(a / size for a in stretch)); im = n.image(tile(), m, colorspace='Non-Color'); im.projection = 'BOX'; im.projection_blend = .25; s = n('SeparateColor', Color=im.outputs[0]); return s.outputs[0], s.outputs[1], s.outputs[2]
