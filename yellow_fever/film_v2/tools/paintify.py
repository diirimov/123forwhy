#!/usr/bin/env python3
"""paintify.py IN.png OUT.png [--radius R] [--strokes S] [--ink K] [--seed N]

Turns a code-drawn underpainting (RGBA) into a painted layer:
  1. structure tensor -> local stroke orientation (strokes follow the form, like a painter's)
  2. anisotropic generalized Kuwahara (8 sectors, smooth weights): flat, crisp-edged paint regions
  3. line-integral convolution of noise along the orientation: visible bristle/brush strokes
  4. gentle XDoG ink at strong edges (warm dark brown, never black)
  5. paper fibre + mottled pigment density
Alpha is kept (eroded/roughened slightly so silhouettes read hand-cut, not vector-crisp).
"""
import sys, argparse, numpy as np, cv2

ap = argparse.ArgumentParser()
ap.add_argument('inp'); ap.add_argument('out')
ap.add_argument('--radius', type=float, default=7)
ap.add_argument('--strokes', type=float, default=0.07)
ap.add_argument('--ink', type=float, default=0.35)
ap.add_argument('--seed', type=int, default=1)
ap.add_argument('--stroke_len', type=int, default=14)
ap.add_argument('--mottle', type=float, default=0.05)
ap.add_argument('--sharpen', type=float, default=0.25)
a = ap.parse_args()

img = cv2.imread(a.inp, cv2.IMREAD_UNCHANGED)
if img.shape[2] == 3: img = np.dstack([img, np.full(img.shape[:2], 255, np.uint8)])
bgr = img[..., :3].astype(np.float32) / 255.0
alpha = img[..., 3].astype(np.float32) / 255.0
h, w = alpha.shape
rng = np.random.default_rng(a.seed)

# un-premultiplied colour may be garbage under alpha=0; bleed colour outward so filters don't pull in black
if alpha.min() < 1:
    m = (alpha > 0.02).astype(np.float32)
    acc = bgr * m[..., None]; wsum = m.copy()
    for k in (3, 9, 27, 81):
        acc_b = cv2.blur(acc, (k, k)); w_b = cv2.blur(wsum, (k, k))
        fill = acc_b / np.maximum(w_b[..., None], 1e-4)
        bgr = np.where(m[..., None] > 0, bgr, np.where(w_b[..., None] > 1e-3, fill, bgr))
        acc = bgr * np.maximum(m, (w_b > 1e-3).astype(np.float32))[..., None]; wsum = np.maximum(m, (w_b > 1e-3).astype(np.float32))

lum = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
# ---- 1. structure tensor
gx = cv2.Sobel(lum, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(lum, cv2.CV_32F, 0, 1, ksize=3)
sig = 2.5 + a.radius * 0.35
Exx = cv2.GaussianBlur(gx * gx, (0, 0), sig); Eyy = cv2.GaussianBlur(gy * gy, (0, 0), sig); Exy = cv2.GaussianBlur(gx * gy, (0, 0), sig)
lam1 = 0.5 * (Exx + Eyy + np.sqrt((Exx - Eyy) ** 2 + 4 * Exy ** 2)); lam2 = 0.5 * (Exx + Eyy - np.sqrt((Exx - Eyy) ** 2 + 4 * Exy ** 2))
# tangent (along edges)
tx = lam1 - Exx; ty = -Exy
nrm = np.sqrt(tx * tx + ty * ty); flat = nrm < 1e-8
tx = np.where(flat, 1.0, tx / np.maximum(nrm, 1e-8)); ty = np.where(flat, 0.0, ty / np.maximum(nrm, 1e-8))
aniso = np.where(lam1 + lam2 > 1e-8, (lam1 - lam2) / (lam1 + lam2 + 1e-8), 0)
# in calm areas the tensor is noise: use a painter's default direction field (slow diagonal sweeps) instead
energy = lam1 + lam2
conf = np.clip(aniso * np.clip(energy / (np.percentile(energy, 75) + 1e-9), 0, 1), 0, 1) ** 0.7
gy_, gx_ = np.mgrid[0:h, 0:w].astype(np.float32)
th = -0.3 + 0.18 * np.sin(gx_ / 640.0 + 1.3) * np.cos(gy_ / 900.0) + 0.08 * np.sin((gx_ + gy_) / 420.0)
dx_, dy_ = np.cos(th), np.sin(th)
sgn_ = np.sign(tx * dx_ + ty * dy_ + 1e-6)
tx = tx * sgn_ * conf + dx_ * (1 - conf); ty = ty * sgn_ * conf + dy_ * (1 - conf)
nn = np.sqrt(tx * tx + ty * ty) + 1e-8; tx /= nn; ty /= nn

# ---- 2. generalized Kuwahara (isotropic sectors; orientation is used by the strokes)
R = max(2, int(round(a.radius)))
N = 8
yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
ang = np.arctan2(yy, xx); rad = np.sqrt(xx * xx + yy * yy)
gauss = np.exp(-(rad ** 2) / (2 * (R / 2.0) ** 2)) * (rad <= R)
num = np.zeros_like(bgr); den = np.zeros_like(lum)
for k in range(N):
    c = 2 * np.pi * k / N
    d = np.angle(np.exp(1j * (ang - c)))
    wk = np.exp(-(d ** 2) / (2 * (np.pi / N) ** 2)) * gauss
    wk[R, R] = gauss[R, R] / N
    wk = (wk / wk.sum()).astype(np.float32)
    m = cv2.filter2D(bgr, -1, wk, borderType=cv2.BORDER_REFLECT)
    s2 = cv2.filter2D(bgr * bgr, -1, wk, borderType=cv2.BORDER_REFLECT)
    var = np.abs(s2 - m * m).sum(2)
    wgt = 1.0 / (1.0 + (var * 255.0 * 255.0 / 3.0) ** 4 * 1e-8 + 1e-6)
    wgt = 1.0 / (1e-4 + var ** 2)  # q = 4 on std
    num += m * wgt[..., None]; den += wgt
kuw = num / den[..., None]

# ---- 3. LIC brush strokes
noise = rng.random((h, w)).astype(np.float32)
noise = cv2.GaussianBlur(noise, (0, 0), 1.3)
# bristle clumps: sparse brighter/darker seeds make discrete strokes rather than uniform hatching
noise = noise + 0.6 * (rng.random((h, w)).astype(np.float32) < 0.012) - 0.6 * (rng.random((h, w)).astype(np.float32) < 0.012)
noise = cv2.GaussianBlur(noise, (0, 0), 1.1)
L = a.stroke_len
acc = noise.copy(); px = np.tile(np.arange(w, dtype=np.float32), (h, 1)); py = np.tile(np.arange(h, dtype=np.float32)[:, None], (1, w))
for sgn in (1, -1):
    x = px.copy(); y = py.copy()
    for i in range(L):
        vx = cv2.remap(tx, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); vy = cv2.remap(ty, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        x = x + sgn * vx; y = y + sgn * vy
        acc += cv2.remap(noise, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
lic = acc / (2 * L + 1)
lic = (lic - lic.mean()) / (lic.std() + 1e-6)
# strokes are stronger on flat regions, weaker across hard edges (keeps detail legible)
edge = np.sqrt(gx * gx + gy * gy)
calm = np.exp(-edge * 6)
busy = np.clip(cv2.GaussianBlur(energy, (0, 0), 6) / (np.percentile(energy, 70) + 1e-9), 0, 1) ** 0.5
kuw = kuw * (1 + a.strokes * lic[..., None] * ((0.22 + 0.78 * busy) * (0.6 + 0.4 * calm))[..., None])

# ---- unsharp to keep architecture crisp under the paint
if a.sharpen > 0:
    bl = cv2.GaussianBlur(kuw, (0, 0), 1.6)
    kuw = kuw + a.sharpen * (kuw - bl)

# ---- 4. XDoG ink
if a.ink > 0:
    l2 = cv2.cvtColor(np.clip(kuw, 0, 1).astype(np.float32), cv2.COLOR_BGR2GRAY)
    g1 = cv2.GaussianBlur(l2, (0, 0), 0.9); g2 = cv2.GaussianBlur(l2, (0, 0), 0.9 * 1.6)
    dog = g1 - 0.985 * g2
    ink = np.clip(-dog * 22, 0, 1) ** 1.3
    eg = cv2.GaussianBlur(np.sqrt(gx * gx + gy * gy), (0, 0), 1.0)
    ink = ink * np.clip((eg - 0.12) * 4, 0, 1)
    ink = cv2.GaussianBlur(ink, (0, 0), 0.6)
    inkcol = np.array([0.10, 0.12, 0.20], np.float32)  # BGR warm dark brown
    k = (a.ink * ink)[..., None]
    kuw = kuw * (1 - k) + (kuw * 0.35 + inkcol * 0.65) * k

# ---- 5. paper + mottle
mot = cv2.resize(rng.random((max(2, h // 160), max(2, w // 160))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
mot += 0.5 * cv2.resize(rng.random((max(2, h // 50), max(2, w // 50))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
mot = (mot - mot.mean()) / (mot.std() + 1e-6)
fib = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 0.7); fib = (fib - fib.mean()) / (fib.std() + 1e-6)
kuw = kuw * (1 + a.mottle * mot[..., None] + 0.012 * fib[..., None])

out = np.clip(kuw, 0, 1)
# alpha: roughen edges a touch (hand-cut), keep interior
if alpha.min() < 1:
    an = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 1.2)
    an = (an - an.mean()) / (an.std() + 1e-6)
    al = np.clip(alpha + 0.08 * an * (alpha * (1 - alpha) * 4), 0, 1)
else:
    al = alpha
res = np.dstack([out * 255, al * 255]).round().astype(np.uint8)
cv2.imwrite(a.out, res)
print('paintify', a.inp, '->', a.out, w, 'x', h)
