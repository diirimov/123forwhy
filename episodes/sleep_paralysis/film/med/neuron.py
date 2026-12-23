"""One motor neuron in the front of the cord, as a deep-focus micrograph: a grown dendritic tree with spines, a rough soma, an axon that puts on myelin;
cold inhibitory terminals crowd it, one warm terminal carries the order to move. Out-of-focus tissue in front and behind."""
from sculpt import *
import json, sys
SX, SY = 540, 700; paths = {'exc': [], 'inh': [], 'den': [], 'ax': []}
def tree(P, r, x, y, a, l, w, z, dep, idn, spine=True, rec=None, mx=6, dist=0, bend=.2):
    n = max(4, int(l / 30)); C = [[x, y, z, w]]; w1 = w * (.62 if dep else .5); dz = r.uniform(-.35, .35)
    for i in range(n): a += r.normal(0, bend); x += np.cos(a) * l / n; y += np.sin(a) * l / n; z += dz * l / n * .5; C.append([x, y, z, (w + (w1 - w) * ((i + 1) / n) ** (.55 if dep == 0 else .8)) * (1 + .07 * np.sin(i * 1.3 + x * .02))])
    if dep == 0 and rec is not None: S_ = spline(C, 90); q = np.linspace(0, l, 90); S_[:, 3] *= 1 + 1.15 * np.exp(-(q / 78) ** 2); P.tube(S_, idn, 200)
    P.tube(C, idn, n * 14); C = np.array(C)
    if rec is not None and dep < 4: rec.append([dep, round(dist), [[round(float(p[0])), round(float(p[1]))] for p in C]])
    if spine and w1 < 15:
        for i in range(int(l / 9)):
            j = r.uniform(.12, .98) * n; q = int(j); p = C[q] * (1 - j + q) + C[min(n, q + 1)] * (j - q); t = C[min(n, q + 1)] - C[max(0, q - 1)]; aa = np.arctan2(t[1], t[0]) + r.choice([-1, 1]) * r.uniform(1.1, 1.9); sl = p[3] + r.uniform(4, 9); e = [p[0] + np.cos(aa) * sl, p[1] + np.sin(aa) * sl]; P.tube([[p[0], p[1], p[2], 1.1], [e[0], e[1], p[2] + 1, .9]], idn, 4, smooth=False); P.tube([[e[0], e[1], p[2] + 2, r.uniform(1.8, 3)], [e[0] + np.cos(aa), e[1] + np.sin(aa), p[2] + 2, 1.8]], idn, 3, smooth=False)
    if dep < mx and w1 > 1.5:
        m = 2 if r.random() < .82 else 3
        for i in range(m): tree(P, r, x, y, a + ((i - (m - 1) / 2) * r.uniform(.6, 1.0)) + r.normal(0, .1), l * r.uniform(.66, .9), w1 * r.uniform(.72, .92), z, dep + 1, idn, spine, rec, mx, dist + l, bend)
def smoothh(P, sig):
    m = (P.h > -1e5).astype(np.float32); return G(np.where(m > 0, P.h, 0), sig) / np.maximum(G(m, sig), .08), m
def render(P, ramp, name, sm=3.2, rough=1., blur=0, alpha=1., glowrim='#7fb4ff', q=90, fibre=.5, dark=1.):
    X = P.X; hs, m = smoothh(P, sm); tx = fbm(X.shape, 26, 5, 4); ty = fbm(X.shape, 6, 6, 3); hs = hs + rough * (tx * 1.5 + ty * .35); nx, ny = relief(hs, .55); nx = nx + fibre * P.nx; ny = ny + fibre * P.ny; L, nz = light(nx, ny); fr = np.clip(1 - nz, 0, 1); f = np.clip(.3 + .72 * L, 0, 1) * (1 - np.clip(occ(np.where(m > 0, P.h, hs), 14, .03), 0, .7)); D, C, B_, A = map(hexc, ramp); c = mixc(D * np.ones(X.shape + (3,)), C, sstep(0, .35, f)); c = mixc(c, B_, sstep(.25, .65, f)); c = mixc(c, A, sstep(.6, 1.05, f)); c *= (1 + .07 * tx + .05 * ty)[..., None]; c += (fr ** 1.6 * .85)[..., None] * hexc(glowrim) + (gloss(nx, ny, 30) * .4)[..., None] * hexc('#e4ecff'); c *= dark; a = G(m, .8) * alpha
    if blur: am = G(a, blur); c = np.dstack([G(c[..., i] * a, blur) for i in range(3)]) / np.maximum(am, 1e-3)[..., None]; a = am
    save(name, c, a, P, q)
def bouton(P, r, x, y, aim, idn, R=17, z=60):          # a terminal: its mouth is flattened against the membrane
    for j in range(4): P.tube([[x + r.uniform(-5, 5), y + r.uniform(-5, 5), z, R * r.uniform(.75, 1)], [x + np.cos(aim) * R * .5, y + np.sin(aim) * R * .5, z - 4, R * r.uniform(.8, 1)]], idn, 5, smooth=False)
def main_():
    r = np.random.default_rng(17); P = Plate(-330, -330, 1410, 2060, 1.6)
    for a, l, w in ((-2.55, 250, 40), (-1.75, 270, 44), (-.95, 260, 42), (-.15, 240, 36), (.75, 220, 28), (2.45, 240, 34), (3.2, 250, 36)): tree(P, r, SX + 34 * np.cos(a), SY + 42 * np.sin(a), a, l + 50, w, 0, 0, 1, True, paths['den'])
    for i in range(260): a = i * 2.39996; q = (i / 260) ** .5; rr_ = 1 + .05 * np.sin(3 * a + 1) + .04 * np.sin(5 * a); P.tube([[SX + 74 * q * rr_ * np.cos(a), SY + 88 * q * rr_ * np.sin(a), 44 * np.sqrt(1 - .9 * q * q) - 18, 42]] * 2, 1, 2, smooth=False)
    ax = spline([[SX + 14, SY + 70], [SX + 30, SY + 190], [SX + 92, SY + 330], [SX + 96, SY + 520], [SX + 30, SY + 720], [SX + 70, SY + 960], [SX + 60, SY + 1300]], 200); paths['ax'] = [[round(float(a), 1), round(float(b), 1)] for a, b in ax[::4]]
    P.tube([[p[0], p[1], 0, 30 * np.exp(-i / 9) + 9.5] for i, p in enumerate(ax[:46])], 1, 120); P.tube([[p[0], p[1], 0, 8] for p in ax[40:]], 1, 160); render(P, ('#070b22', '#1c2f66', '#5c86c4', '#dbeaff'), 'neuron', 7, 1.25, fibre=.28)
    M = Plate(300, 850, 900, 2060, 1.6)
    for i0 in range(48, 196, 25):
        for q in range(7): off = (q - 3) * 5.4; seg = ax[i0:min(200, i0 + 23)]; n = len(seg); t = np.gradient(seg, axis=0); nn = np.c_[-t[:, 1], t[:, 0]] / np.hypot(*t.T)[:, None]; M.tube([[p[0] + v[0] * off * e, p[1] + v[1] * off * e, 10 + (8 - abs(q - 3) * 2.4) * e, 5.6 * e + .8] for j, (p, v) in enumerate(zip(seg, nn)) for e in [min(1, .25 + (min(j, n - 1 - j) / 3.2)) ]], 3 + q, 70)
    render(M, ('#0d0a22', '#3c3a6c', '#a49cc0', '#f7efe8'), 'myelin', 3, .5, glowrim='#8f8cff')
    json.dump(paths['den'], open(HERE + '/out/_den.json', 'w'))
def terminals():
    r = np.random.default_rng(23); I = Plate(-330, -330, 1410, 2060, 1.6)
    for i in range(13):
        a = -2.95 + i * .47 + r.uniform(-.1, .1); side = r.random() < .5; q = r.uniform(.80, .99); x, y = SX + 104 * q * np.cos(a), SY + 122 * q * np.sin(a); out = a + r.uniform(-.5, .5); R_ = r.uniform(16, 23); C = [[x + 16 * np.cos(a), y + 16 * np.sin(a)]]; h = out; px, py = C[0]
        for j in range(26): h += r.normal(0, .17) + (.05 if side else -.05) * (j < 8); st = 14 if j < 3 else 46; px += np.cos(h) * st; py += np.sin(h) * st; C.append([px, py])
        C = spline(C[::-1], 200); z = 46 + 7 * (i % 4); sw = r.uniform(0, 6)
        I.tube([[p[0], p[1], z, 2.7 + 3.4 * max(0, np.sin(j * .19 + sw)) ** 14 + 9 * np.exp(-(199 - j) / 5)] for j, p in enumerate(C)], 2, 420); bouton(I, r, x + 13 * np.cos(a), y + 13 * np.sin(a), a + np.pi, 2, R_, z + 10); paths['inh'].append([[round(float(p[0]), 1), round(float(p[1]), 1)] for p in C[::4]])
    render(I, ('#04142c', '#0d5a86', '#3fb4d8', '#d8fbff'), 'inhib', 3.4, .8, glowrim='#5ad8ff')
    E_ = Plate(-330, -330, 1410, 2060, 1.6); den = json.load(open(HERE + '/out/_den.json'))
    D0 = next(d for d in den if d[0] == 0)[2]; tx_, ty_ = D0[int(len(D0) * .72)]; tx_ += 6; ty_ -= 16
    C = spline([[-330, -300], [-90, -190], [20, 40], [170, 170], [tx_ - 60, ty_ - 190], [tx_ + 26, ty_ - 90], [tx_ + 2, ty_ - 14]], 80); E_.tube([[p[0], p[1], 60, 4.4 + 2.6 * max(0, np.sin(j * .42)) ** 12 + 11 * np.exp(-(79 - j) / 2.4)] for j, p in enumerate(C)], 2, 220); paths['syn'] = [round(float(tx_)), round(float(ty_ + 14))]; bouton(E_, r, tx_, ty_, 1.4, 2, 25, 78); paths['exc'] = [[round(float(p[0]), 1), round(float(p[1]), 1)] for p in C]; render(E_, ('#220a10', '#7a3020', '#d88a48', '#ffe9c0'), 'excit', 3.4, .8, glowrim='#ffb060')
    open(HERE + '/out/npaths.js', 'w').write('window.MEDN = ' + json.dumps({**paths, 'den': den}) + ';\n')
def tissue():
    r = np.random.default_rng(3); P = Plate(-330, -330, 1410, 2060, .8)        # far: other cells of the same column, soft
    for x, y, s in ((140, 1330, .8), (1010, 250, .75), (1080, 1290, .9), (70, 160, .6)):
        for a in r.uniform(0, 6.28, 6): tree(P, r, x, y, a, 230 * s, 26 * s, 0, 0, 1, False, None, 5)
        for i in range(8): P.tube([[x + r.uniform(-30, 30) * s, y + r.uniform(-34, 34) * s, 10, 52 * s]] * 2, 1, 2, smooth=False)
    render(P, ('#05081c', '#142050', '#35508e', '#86a6d8'), 'far', 3, .8, 5.5, .8, '#4a74c8', 80)
    P = Plate(-330, -330, 1410, 2060, .8)
    for i in range(46): x, y, a = r.uniform(-330, 1410), r.uniform(-330, 2060), r.normal(1.3, .55); l = r.uniform(500, 1200); C = [[x - np.cos(a) * l / 2, y - np.sin(a) * l / 2, 0, 3]]; [C.append([C[-1][0] + np.cos(a + r.normal(0, .25)) * l / 6, C[-1][1] + np.sin(a + r.normal(0, .25)) * l / 6, 0, r.uniform(2.5, 6)]) for _ in range(6)]; P.tube(C, 1, 60)
    for i in range(12): x, y = r.uniform(-300, 1380), r.uniform(-300, 2030); [P.tube([[x + r.uniform(-9, 9), y + r.uniform(-9, 9), 6, r.uniform(14, 26)]] * 2, 1, 2, smooth=False) for _ in range(3)]; [tree(P, r, x, y, a, 70, 5, 0, 0, 1, False, None, 3, 0, .4) for a in r.uniform(0, 6.28, 7)]
    render(P, ('#07081c', '#251a4c', '#5a3f80', '#a88ac0'), 'neuropil', 2, .6, 9, .75, '#5a4aa0', 78)
    P = Plate(-330, -330, 1410, 2060, .4)       # near: passes in front of the lens
    for x, y, a in ((-300, 1500, -.5), (1400, 1650, -2.2), (1380, -200, 2.4)): tree(P, r, x, y, a, 380, 42, 0, 0, 1, False, None, 4)
    render(P, ('#04061a', '#0e1a44', '#2a4584', '#6a90cc'), 'near', 2, .5, 11, .9, '#4a78d0', 70)
{'m': lambda: (main_(), terminals()), 't': tissue}[sys.argv[1]]()
