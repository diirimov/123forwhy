"""What lies under his skin, seen from above as he lies on his back: striated muscle in anatomical groups, collar bones, ribs; brainstem, cord and nerves.
Every muscle is a real bundle: fibres are swept from an origin line to an insertion line, belly in between, pale tendon at both ends."""
from sculpt import *
import json
k = 2.6; BOX = (-480, 170, 480, 1000); BONE = 900
def line(P, n): C = spline(P, 40) if len(P) > 1 else np.repeat(np.asarray(P, float), 40, 0); d = np.r_[0, np.cumsum(np.hypot(*np.diff(C[:, :2], axis=0).T))]; d = d / max(d[-1], 1e-6); u = np.linspace(0, 1, n); return np.c_[np.interp(u, d + np.arange(40) * 1e-9, C[:, 0]), np.interp(u, d + np.arange(40) * 1e-9, C[:, 1])]
rr = np.random.default_rng(5)
def muscle(P, idn, O, I, n, belly, lift, z0=0, bow=(0, 0), sd=1):
    O, I = line(O, n), line(I, n); 
    for f in range(n):
        s = f / max(n - 1, 1); cr = np.sqrt(max(0, 1 - (2 * s - 1) ** 2)) ; C = []; j = rr.normal(0, .8, 2); w = np.hypot(*(O[f] - I[f])); gap = belly * rr.uniform(.85, 1.15)
        for u in np.linspace(0, 1, 26): b = np.sin(np.pi * u) ** .8; x, y = O[f] * (1 - u) + I[f] * u; x += (bow[0] + j[0]) * b; y += (bow[1] + j[1]) * b; C.append([sd * x, y, z0 + lift * b * (.35 + .65 * cr) + .3 * j[0], gap * (.32 + .68 * b)])
        P.tube(C, idn * 100 + f, 60)
def shade(P, tone, name, fade=False):
    m = P.id > 0; h = np.where(m, P.h, -20 * k); hs = G(np.where(m, P.h, 0), 7) / np.maximum(G(m.astype(np.float32), 7), .05); nx, ny = relief(hs, .62); nx = nx + .62 * P.nx; ny = ny + .62 * P.ny; L, nz = light(nx, ny); f = np.clip(.40 + .66 * L, 0, 1); ao = np.clip(occ(np.where(m, P.h, hs), 6 * k, .07), 0, .85); f *= 1 - ao; X = P.X
    st = .5 + .5 * np.sin(P.u * 1.9 + 3 * fbm(X.shape, 20, 8, 2)); grain = fbm(X.shape, 7, 3, 3); col = tone(P, f, grain, st); col += (gloss(nx, ny, 34) * .34 * m)[..., None] * hexc('#d6e0ff') + (((1 - nz) ** 2) * .16)[..., None] * hexc('#6f8ff0'); a = G(m.astype(np.float32), .7) * m; fr = P.u / np.maximum(P.tot[np.clip(P.id, 0, len(P.tot) - 1)], 1e-3) if fade else 1; a = a * (sstep(0, .10, np.minimum(fr, 1 - fr)) if fade else 1); a = np.where(P.id >= 5900, G(m.astype(np.float32), .7), a); save(name, col, a, P)
def flesh(P, f, g, st):
    D, C, B_, A = map(hexc, ('#120718', '#4a1226', '#96323f', '#dc8478')); c = mixc(D * np.ones(f.shape + (3,)), C, sstep(0, .3, f)); c = mixc(c, B_, sstep(.2, .6, f)); c = mixc(c, A, sstep(.55, 1.05, f)); c *= (.93 + .07 * st + .05 * g)[..., None]
    fr = P.u / np.maximum(P.tot[np.clip(P.id, 0, len(P.tot) - 1)], 1e-3); t = np.clip(1 - np.minimum(fr / .13, (1 - fr) / .17), 0, 1) ** 1.0; ten = mixc(hexc('#3a3350') * np.ones(f.shape + (3,)), hexc('#efe3dc'), np.clip(f * 1.15, 0, 1)); return mixc(c, ten, .85 * t)
def newP(): P = Plate(*BOX, k); return P
def fin(P): P.tot = np.zeros(P.id.max() + 2, np.float32); np.maximum.at(P.tot, P.id.ravel(), P.u.ravel()); return P
def ivory(P, f, g, st): c = mixc(hexc('#231c3c') * np.ones(f.shape + (3,)), hexc('#d8cdc6'), np.clip(f * 1.1, 0, 1)); return c * (1 + .05 * g)[..., None]
# deep: ribs, sternum, pelvis edge
P = newP(); 
for sd in (-1, 1):
    for i in range(10): y = 345 + i * 38; w = 118 + 92 * np.sin(min(1, (i + 1) / 7) * 1.5); P.tube([[sd * (12 + max(0, i - 6) * 20), y + 20 + max(0, i - 6) * -4, 6, 5.5], [sd * w * .5, y + 26, 18, 6.2], [sd * w * .88, y + 6, 8, 6.8], [sd * w, y - 26, -14, 6.2]], BONE + i + (50 if sd > 0 else 0))
P.tube([[0, 330, 12, 17], [0, 372, 14, 13], [0, 460, 14, 12], [0, 545, 12, 13], [0, 575, 10, 5]], BONE + 99, flat=.5); fin(P); shade(P, ivory, 'ribs')
# groups that go quiet one after another
g = {n: newP() for n in ('neck', 'chest', 'arm', 'fore', 'trunk')}
for sd in (-1, 1):
    b = 0 if sd < 0 else 40; q = lambda i: 1 + i + b
    P = g['trunk']
    for i in range(6): y = 500 + i * 42; muscle(P, q(i), [(214 - i * 3, y - 24), (212 - i * 3, y + 20)], [(84, y + 74), (84, y + 122)], 13, 2.7, 7, -4, (12, 10), sd)       # external oblique, in digitations
    for i in range(4): y0, y1 = 566 + i * 88, 566 + (i + 1) * 88; muscle(P, q(10 + i), [(9, y0), (74, y0 + 7)], [(9, y1), (72, y1 + 5)], 19, 2.5, 13, 2, (3, 0), sd)      # rectus, with its tendinous bands
    P = g['chest']; muscle(P, q(0), [(150, 338), (70, 338), (15, 352), (14, 440), (24, 520), (92, 556)], [(262, 402), (270, 418), (272, 438), (262, 452)], 46, 3.7, 19, 3, (6, 12), sd)
    muscle(P, q(1), [(150, 330), (228, 326), (290, 340), (346, 384)], [(322, 520), (330, 528), (338, 530), (346, 528)], 34, 3.5, 24, 9, (20, -4), sd)
    P = g['neck']; muscle(P, q(0), [(70, 176), (84, 190)], [(8, 320), (52, 316)], 13, 2.7, 10, 3, (0, 0), sd); muscle(P, q(1), [(74, 212), (82, 250)], [(150, 318), (250, 322)], 18, 2.8, 8, -6, (6, -4), sd); muscle(P, q(2), [(8, 200), (30, 200)], [(6, 322), (22, 322)], 9, 2.0, 5, -2, (0, 0), sd)
    P.tube([[sd * 12, 326, 10, 7.5], [sd * 80, 314, 14, 6], [sd * 165, 322, 14, 6], [sd * 262, 330, 12, 7.5]], 5900 + b, flat=.8)
    P = g['arm']; muscle(P, q(0), [(318, 470), (352, 478)], [(372, 652), (392, 648)], 15, 3.2, 12, -4, (22, 0), sd); muscle(P, q(1), [(276, 432), (308, 440)], [(334, 652), (356, 656)], 18, 3.3, 24, 4, (4, 0), sd)
    P = g['fore']
    for i, (a, c, bw) in enumerate(((388, 398, 12), (366, 388, 5), (346, 374, -3), (328, 358, -10))): muscle(P, q(i), [(a - 9, 632 + 8 * (i % 2)), (a + 9, 636)], [(c - 6, 812), (c + 5, 814)], 11, 2.7, 13 - 3 * abs(i - 1.5), 2 + i, (bw, 0), sd)
def fl(P, f, g_, st): c = flesh(P, f, g_, st); m = P.id >= 5900; return np.where(m[..., None], ivory(P, f, g_, st), c)
for n, P in g.items(): fin(P); shade(P, fl, n, True)
# what keeps working: the diaphragm, a dome of muscle around a pale tendon, and two lungs of spongy tissue above it
P = newP()
for sd in (-1, 1): muscle(P, 41 + (sd > 0), [(0, 560), (40, 548), (92, 556), (112, 590)], [(6, 660), (70, 742), (150, 752), (206, 690)], 48, 3.9, 12, 4, (10, -8), sd)
fin(P); shade(P, fl, 'dia', True)
P = newP(); X, Y = P.X, P.Y; ax_ = np.abs(X) + fbm(X.shape, 60, 71, 2) * 1.6; top, bot = 322., 598 - 34 * np.sin(np.clip((ax_ - 20) / 150, 0, 1) * np.pi); vv = np.clip((Y - top) / (bot - top), 0, 1); wd = 78 * np.sin(np.clip(vv * 1.02, 0, 1) * np.pi * .5 + .02) ** .62; cx = 26 + wd * .98 + 6; cx = np.where((X > 0) & (vv > .45), cx + 16 * np.sin((vv - .45) / .55 * np.pi), cx); e = np.abs((ax_ - cx) / np.maximum(wd, 1)); ins = (e < 1) & (Y > top) & (Y < bot); d = ndi.distance_transform_edt(ins) / k
cell = fbm(X.shape, 15, 72, 3); cell2 = fbm(X.shape, 6, 73, 2); fis = np.exp(-np.abs(Y - (520 - .52 * (ax_ - 30))) / 1.5); h = 34 * np.sqrt(np.clip(1 - (1 - np.clip(d / 44, 0, 1)) ** 2, 0, 1)) + 1.1 * np.abs(cell) + .5 * cell2 - 3 * fis; nx, ny = relief(G(h, 1.2) * k, .6); L, nz = light(nx, ny); f = np.clip(.4 + .62 * L, 0, 1) * (1 - .6 * fis) * (.86 + .14 * np.clip(np.abs(cell) * 1.4, 0, 1)); c = flesh.__globals__['mixc'](hexc('#160a20') * np.ones(X.shape + (3,)), hexc('#7a3448'), sstep(0, .42, f)); c = mixc(c, hexc('#eaa79a'), sstep(.36, 1, f)); c += (gloss(nx, ny, 26) * .2)[..., None] * hexc('#dfe8ff'); save('lungs', c, sstep(0, 1.4, d) * ins, P)
# --- brainstem and cord. A plate for the face (fine) and one for the body
paths = {}
def nerve(P, S, first=False):
    r = np.random.default_rng(9)
    if P.y0 < 100:
        P.tube([[0, -14, 0, 27], [0, 14, 4, 24]], 1, flat=.6); P.tube([[-21, -10, 8, 10], [-13, 12, 12, 9], [-9, 26, 12, 8]], 1); P.tube([[21, -10, 8, 10], [13, 12, 12, 9], [9, 26, 12, 8]], 1)      # midbrain and its two peduncles
        for i in range(19): y = 25 + i * 2.9; w = 34 * np.sqrt(max(.05, 1 - ((y - 51) / 31) ** 2)) + 3; P.tube([[-w - 9, y + 3, -2, 2.0], [-w * .5, y - .5, 17, 2.3], [0, y, 16, 2.1], [w * .5, y - .5, 17, 2.3], [w + 9, y + 3, -2, 2.0]], 2 + i % 2)      # pons: transverse fibres
        for sd in (-1, 1):
            P.tube([[sd * 9, 82, 10, 9.5], [sd * 8, 104, 14, 8.6], [sd * 5, 140, 10, 6]], 4); P.tube([[sd * 20, 86, 3, 7], [sd * 20, 100, 8, 8.5], [sd * 16, 124, 3, 5]], 5)       # pyramids, olives
            for y, l, a in ((46, 44, .1), (84, 40, .5), (90, 48, .8), (98, 46, 1.0), (108, 44, 1.2), (120, 40, 1.4)): P.tube([[sd * 20, y, 0, 1.9], [sd * (20 + l * .5), y + a * 10, -3, 1.6], [sd * (20 + l), y + a * 26, -8, .8]], 6)      # cranial nerves
    R = lambda y: np.interp(y, [84, 150, 230, 330, 420, 620, 800, 880], [21, 12.5, 13.5, 12.5, 9.2, 8.6, 9.5, 2]); P.tube([[0, y, 0, R(y)] for y in np.linspace(max(P.y0 - 20, 84), 880, 40)], 7, 200, flat=.75)
    P.tube([[.4 * np.sin(y * .05), y, R(y) * .75 + .4, .8] for y in np.linspace(max(P.y0 - 20, 90), 860, 60)], 8, 240)       # anterior spinal artery
    for i in range(27):
        y = 172 + i * 25.5
        for sd in (-1, 1):
            arm = 2 <= i <= 6; drop = 16 + i * 1.7
            for j in range(5): P.tube([[sd * R(y) * .72, y + (j - 2) * 4, 5, .95], [sd * (R(y) + 11), y + drop * .4 + (j - 2) * 1.8, 2, .9], [sd * (R(y) + 22), y + drop * .8, 0, 1.2]], 6)
            x0 = R(y) + 21; P.tube([[sd * x0, y + drop * .8, 0, 3.4], [sd * (x0 + 8), y + drop, 0, 2.4]], 6)
            if arm: C = [[sd * (x0 + 6), y + drop, 0, 2.6], [sd * 95, 292 + i * 9, 0, 2.7], [sd * 175, 338 + i * 6, 0, 2.7], [sd * 262, 408 + i * 5, 0, 2.6], [sd * (314 + i * 2), 520, 0, 2.4], [sd * (337 + i * 6), 650, 0, 2.0], [sd * (344 + i * 9), 810, 0, 1.4]]
            else: C = [[sd * (x0 + 6), y + drop, 0, 1.9], [sd * (x0 + 60), y + drop + 10, 0, 1.6], [sd * (x0 + 130), y + drop + 34, 0, 1.2], [sd * (x0 + 172), y + drop + 70, 0, .6]] if i > 6 else [[sd * (x0 + 6), y + drop, 0, 1.9], [sd * 70, y + drop + 26, 0, 1.3], [sd * 105, y + drop + 62, 0, .6]]
            P.tube(C, 6, 80); 
            if first: paths[f'{"L" if sd < 0 else "R"}{i}'] = [[round(float(a), 1), round(float(b_), 1)] for a, b_ in spline(np.array(C)[:, :2], 26)]
def ner(P, f, g, st):
    D, C, A = map(hexc, ('#141536', '#7f86b8', '#f4eee8')); c = mixc(D * np.ones(f.shape + (3,)), C, sstep(0, .45, f)); c = mixc(c, A, sstep(.4, 1, f)); r = P.id == 8; c = np.where(r[..., None], mixc(hexc('#4a0c1c') * np.ones(f.shape + (3,)), hexc('#d4544c'), f), c); return c * (.97 + .04 * g)[..., None]
P = Plate(-80, -34, 80, 400, 7); nerve(P, 1); s7 = k; shade(P, ner, 'stem'); P = Plate(-480, -34, 480, 1000, 2.6); nerve(P, 1, True); shade(P, ner, 'cord')
open(HERE + '/out/paths.js', 'w').write('window.MEDP = ' + json.dumps(paths) + ';\n')
