"""His brain from the front, as we look down at him on the pillow: two frontal lobes, the fissure, temporal poles, vessels under a wet pia; skull rim."""
from sculpt import *
k = 7; P = Plate(-172, -274, 172, -20, k); X, Y = P.X, P.Y; r = np.random.default_rng(4)
wob = fbm(X.shape, 200, 3, 2) * 2.2
# one hemisphere: egg, flatter toward the fissure; the orbital face rises to the middle
def hemi(sd):
    x = X * sd + sd * .35 * wob - 1.1 - 1.3 * np.clip((-Y - 196) / 40, 0, 1) - 2.2 * np.clip((Y + 92) / 30, 0, 1) ** 2; u = np.clip(x, 0, None); yy = (Y + 145 - 4 * np.sin(u * .02)) / 88
    e = (u / 127) ** 2.35 + np.abs(yy) ** 2.3 + .10 * np.clip(1 - x.clip(0) / 16, 0, 1) ** 2 * np.abs(yy) + .02 * wob / 2.2; return np.where(x < 0, 9, e), x
E = []; 
for sd in (-1, 1):
    e, x = hemi(sd); E.append((e, x))
eL, eR = E[0][0], E[1][0]; side = np.where(X < wob * -.5 * 0, 0, 1); e = np.minimum(np.where(E[0][1] > 0, eL, 9), np.where(E[1][1] > 0, eR, 9)); inside = e < 1
dome = np.sqrt(np.clip(1 - e, 0, 1)) * 62 + 26 * np.sqrt(np.clip(1 - (X / 150) ** 2 - ((Y + 130) / 150) ** 2, 0, 1))
# folds: a labyrinth grown by Swift-Hohenberg pattern formation (the wrinkling of a layer that is growing faster than what is under it)
def labyrinth(shape, wl, seed, steps=130, eps=.75, aniso=None):
    rr = np.random.default_rng(seed); u = G(rr.standard_normal(shape), 2) * 2; ky = np.fft.fftfreq(shape[0]) * 2 * np.pi; kx = np.fft.rfftfreq(shape[1]) * 2 * np.pi; k2 = ky[:, None] ** 2 + kx[None] ** 2; q = 2 * np.pi / wl; lin = eps - (1 - k2 / q ** 2) ** 2; dt = .5; den = 1 / (1 - dt * lin)
    for i in range(steps): u = np.fft.irfft2((np.fft.rfft2(u + dt * (-u ** 3))) * den, s=shape)
    return u
ds = 4; sh = (P.H // ds, P.W // ds); gL, gR = [labyrinth(sh, 21 * k / ds, s) for s in (8, 21)]
up = lambda a: ndi.zoom(a, (P.H / sh[0], P.W / sh[1]), order=3)[:P.H, :P.W]
w1, w2 = fbm(X.shape, 150, 9, 3) * 20, fbm(X.shape, 150, 10, 3) * 20; iy, ix = np.meshgrid(np.arange(P.H), np.arange(P.W), indexing='ij')
fold = np.where(X < 0, *[ndi.map_coordinates(up(g), [np.clip(iy + w1, 0, P.H - 1), np.clip(ix + w2, 0, P.W - 1)], order=1) for g in (gL, gR)])
gm = np.hypot(*np.gradient(G(fold, 2))) + 1e-4; sul = np.abs(fold) / gm < 2.1; rim = np.minimum(ndi.distance_transform_edt(inside), 1e4); d = ndi.distance_transform_edt(~sul & inside); wide = 7.4 * k
gy = np.sqrt(np.clip(1 - (1 - np.clip(d / (wide * .62), 0, 1)) ** 2, 0, 1)); gy = G(gy, 2.2) * (1 - .0); deep = np.exp(-d / (1.5 * k))
fine = fbm(X.shape, 9, 5, 3); micro = fbm(X.shape, 26, 6, 3)
h = dome + 5.2 * gy + .16 * micro * gy + .05 * fine
nx, ny = relief(G(h, 1.1) * k, .82); L, nz = light(nx, ny); ao = np.clip(occ(G(h, 1), 5 * k, .24) + .7 * deep, 0, 1); sp = gloss(nx, ny, 46) * (.6 + .4 * sstep(-.5, 1, micro)); fres = (1 - nz) ** 2.2
A, B_, C, D = map(hexc, ('#f0bfae', '#c98583', '#6b2f48', '#1d0f2c')); f = np.clip(.42 + .62 * L, 0, 1) * (1 - .82 * ao)
rgb = mixc(D * np.ones(X.shape + (3,)), C, sstep(0, .32, f)); rgb = mixc(rgb, B_, sstep(.22, .6, f)); rgb = mixc(rgb, A, sstep(.52, 1, f)); rgb *= (1 + .045 * micro + .03 * fine)[..., None]
# capillary blush, then the vessels that run in and over the furrows
rgb = mixc(rgb, hexc('#a63446'), .24 * sstep(.3, 1.8, fbm(X.shape, 60, 12, 4)) * inside)
V = Plate(P.x0, P.y0, P.x1, P.y1, k); vr = np.random.default_rng(31)
def vessel(x, y, a, l, w, idn, dep=0):
    n = max(5, int(l / 5)); L_ = [[x, y, 0, w]]
    for i in range(n):
        a += vr.normal(0, .30); x += np.cos(a) * l / n; y += np.sin(a) * l / n; ww = w * (1 - .72 * (i + 1) / n); L_.append([x, y, 0, ww])
        if dep < 3 and i > 0 and vr.random() < (.55 if dep == 0 else .42): vessel(x, y, a + vr.choice([-1, 1]) * vr.uniform(.5, 1.1), l * vr.uniform(.38, .6), ww * .68, idn, dep + 1)
    V.tube(L_, idn, n * 6)
for sd in (-1, 1):
    for y0 in (-226, -205, -178, -150, -122, -96): vessel(sd * .6, y0 + vr.uniform(-5, 5), (0 if sd > 0 else np.pi) + sd * vr.uniform(-.35, .5), vr.uniform(64, 98), vr.uniform(1.25, 1.75), 1)      # bridging veins to the midline sinus
    for x0, y0, a in ((112, -76, -1.9), (84, -64, -1.5), (52, -62, -1.35), (118, -100, -2.4)): vessel(sd * x0, y0, a if sd > 0 else np.pi - a, vr.uniform(70, 105), vr.uniform(.85, 1.2), 2)                 # arteries from below
vm = V.id > 0; vh = np.where(vm, np.sqrt(np.clip(1 - V.v ** 2, 0, 1)), 0); shw = G((vm).astype(np.float32), 9); rgb *= (1 - .55 * np.roll(np.roll(shw, 9, 0), 7, 1) * ~vm)[..., None]
vn, vny = V.nx, V.ny; vl = np.clip(.5 + .5 * (-vn * .55 - vny * .6 + .3), 0, 1); ve = np.where((V.id == 1)[..., None], mixc(hexc('#1c1838') * np.ones(X.shape + (3,)), hexc('#6d5a92'), vl), mixc(hexc('#4a0c1c') * np.ones(X.shape + (3,)), hexc('#d4544c'), vl)); ve += (.5 * np.clip(vl - .72, 0, 1) * 2)[..., None]; va = G(vm.astype(np.float32), .8) * (.55 + .4 * vm); rgb = mixc(rgb, ve, va)
rgb += (sp * .5 * (1 - ao))[..., None] * hexc('#dfe8ff') + (fres * .26)[..., None] * hexc('#6f8ff0'); shade = np.clip(1.06 - .0030 * (X + 40).clip(0) - .0022 * (Y + 170).clip(0), .5, 1.1); rgb *= shade[..., None]
a = sstep(0, 1.1 * k, rim); a = np.where(inside, a, 0); rgb *= (1 - .75 * np.exp(-np.abs(X) / 2.6) * (np.abs(X) < 12))[..., None]; save('brain', rgb, a, P)
# --- what is cut to see it: scalp, fat, bone with its spongy middle, dura. One irregular opening above the brows
w = fbm(X.shape, 130, 40, 3) * 1.5; ox, oy = X, Y + w; q = (np.abs(ox) / 140) ** 2.35 + (np.abs(oy + 142) / np.where(oy < -142, 104, 97)) ** 2.35; f = np.minimum(q, 9); op = f < 1; din = ndi.distance_transform_edt(op) / k; dout = ndi.distance_transform_edt(~op) / k; sdist = np.where(op, -din, dout) + .5 * fbm(X.shape, 70, 41, 2) * .5
rg_ = np.zeros(X.shape + (3,), np.float32); al = np.zeros(X.shape, np.float32); spong = fbm(X.shape, 13, 42, 3); hh = np.zeros(X.shape, np.float32)
for lo, hi, c0, c1, ht, tex in ((-3.6, -2.7, '#8d86b8', '#c9c6ea', 1.0, 0), (-2.7, 1.9, '#a99c96', '#efe2cc', 3.2, 1), (1.9, 2.7, '#7a2438', '#c05a5a', 2.2, 0), (2.7, 4.1, '#b98452', '#eec48c', 2.6, 2), (4.1, 5.2, '#a86a5c', '#e2a890', 3.0, 0)):
    m = sstep(lo - .18, lo + .18, sdist) * (1 - sstep(hi - .18, hi + .18, sdist)); mid = np.clip((sdist - lo) / (hi - lo), 0, 1); b = np.sin(np.pi * mid) ** .5
    if tex == 1: core = sstep(.18, .3, mid) * (1 - sstep(.7, .82, mid)); b = b * (1 - .55 * core * (spong < -.15)) ; c = mixc(hexc(c0) * np.ones(X.shape + (3,)), hexc(c1), np.clip(.75 + .12 * micro - .75 * core * (spong < -.1), 0, 1))
    elif tex == 2: c = mixc(hexc(c0) * np.ones(X.shape + (3,)), hexc(c1), np.clip(.5 + .4 * fbm(X.shape, 12, 44, 2), 0, 1)); b = b * (.8 + .16 * fbm(X.shape, 12, 44, 2))
    else: c = mixc(hexc(c0) * np.ones(X.shape + (3,)), hexc(c1), np.clip(.5 + .2 * fine, 0, 1))
    rg_ = mixc(rg_, c, m); al = np.maximum(al, m); hh += m * ht * b
nx, ny = relief(G(hh, 1.2) * k, .55); L, nz = light(nx, ny); rg_ *= np.clip(.34 + .78 * L, 0, 1.2)[..., None]; rg_ += (gloss(nx, ny, 30) * .3)[..., None] * hexc('#dfe8ff'); rg_ *= shade[..., None]
save('rim', rg_, al * .96, P); inner = sstep(-2, -7, sdist); cav = mixc(hexc('#0a0a22') * np.ones(X.shape + (3,)), hexc('#2a1838'), np.clip(.4 + .2 * micro, 0, 1)) * (1 - .65 * np.exp(sdist.clip(-60, 0) / 9))[..., None]; save('cavity', cav, np.clip(inner + (sdist < -2), 0, 1), P)
