"""The street dog (sculpted from blended volumes, furred strand by strand), the swallows, the pigeons."""
import os, numpy as np, bl, paint
from geo import normals, tris, subdivide, Attach
from head import srgb2lin, smooth
from human import rot, eul
from paths import CACHE
def capsule(P, a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
class Dog:
    """a lean brown street dog, faces -y, 52 cm at the shoulder."""
    J = dict(chest=(0, -.16, .44), hip=(0, .26, .45), neck=(0, -.25, .50), head=(0, -.36, .63), tail=(0, .33, .47))
    def __init__(s, coll=None):
        p = f'{CACHE}/dog.npz'
        if not os.path.exists(p):
            from skimage.measure import marching_cubes
            h = .006; ax = [np.arange(-.16, .16, h), np.arange(-.64, .68, h), np.arange(-.01, .80, h)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
            d = capsule(G, (0, -.16, .43), (0, .02, .43), .105, .098); d = smin(d, capsule(G, (0, .0, .44), (0, .26, .46), .088, .080), .05); d = smin(d, capsule(G, (0, -.20, .46), (0, -.335, .605), .072, .055), .05)
            hd = capsule(G, (0, -.350, .640), (0, -.400, .634), .064, .053); hd = smin(hd, capsule(G, (0, -.42, .618), (0, -.515, .600), .037, .026), .028); hd = smin(hd, capsule(G, (0, -.40, .590), (0, -.49, .580), .022, .015), .015); hd = smin(hd, capsule(G, (0, -.520, .606), (0, -.528, .605), .013, .012), .006); d = smin(d, hd, .022)
            for q in (-1, 1): d = smin(d, capsule(G, (q * .034, -.405, .652), (q * .037, -.398, .645), .012, .012), .012); E = G.copy(); E[..., 1] = -.330 + (E[..., 1] + .330) * 1.9; d = smin(d, capsule(E, (q * .044, -.330, .678), (q * .072, -.322, .762), .034, .007), .012)
            for q in (-1, 1):
                d = smin(d, capsule(G, (q * .055, -.17, .40), (q * .060, -.15, .27), .052, .030), .035); d = smin(d, capsule(G, (q * .060, -.15, .27), (q * .058, -.17, .06), .025, .0165), .015); d = smin(d, capsule(G, (q * .058, -.17, .045), (q * .058, -.205, .022), .020, .018), .012)
                d = smin(d, capsule(G, (q * .055, .24, .42), (q * .065, .20, .27), .068, .036), .04); d = smin(d, capsule(G, (q * .065, .20, .27), (q * .062, .30, .15), .030, .018), .015); d = smin(d, capsule(G, (q * .062, .30, .15), (q * .060, .275, .045), .017, .015), .012); d = smin(d, capsule(G, (q * .060, .275, .035), (q * .060, .235, .020), .018, .017), .012)
            for a, b, ra, rb in (((0, .33, .49), (0, .42, .50), .024, .020), ((0, .42, .50), (0, .50, .56), .020, .016), ((0, .50, .56), (0, .52, .65), .016, .008)): d = smin(d, capsule(G, a, b, ra, rb), .018)
            v, f, _, _ = marching_cubes(d, 0., spacing=(h, h, h)); v = v + [ax[0][0], ax[1][0], ax[2][0]]; np.savez(p, v=v, f=f[:, ::-1])
        D = np.load(p); s.v, s.f = D['v'], D['f']; v = s.v; n = np.zeros_like(v); fn = np.cross(v[s.f[:, 1]] - v[s.f[:, 0]], v[s.f[:, 2]] - v[s.f[:, 0]]); 
        for k in range(3):
            for a in range(3): n[:, a] += np.bincount(s.f[:, k], fn[:, a], len(v))
        s.n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12); 
        if ((v - v.mean(0)) * s.n).sum(1).mean() < 0: s.n = -s.n; s.f = s.f[:, ::-1]
        # weights: head, neck, tail, legs
        y, z, x = v[:, 1], v[:, 2], v[:, 0]; s.wh = smooth(-.27, -.345, y - (z - .60) * .35) * smooth(.50, .57, z); s.wn = smooth(-.17, -.30, y - (z - .5) * .5) * smooth(.44, .52, z); s.wt = smooth(.32, .40, y) * smooth(.40, .47, z); s.wear = smooth(.690, .725, z) * (y > -.36); s.leg = {}
        for nm, q, yy in (('fl', 1, -.16), ('fr', -1, -.16), ('hl', 1, .25), ('hr', -1, .25)): s.leg[nm] = (smooth(.40, .28, z) * (np.sign(x) == q) * (abs(y - yy) < .16), smooth(.20 if nm[0] == 'h' else .30, .13 if nm[0] == 'h' else .22, z) * (np.sign(x) == q) * (abs(y - yy) < .17))
        rg = np.random.default_rng(3); dark = np.array(srgb2lin((.20, .11, .06))); mid = np.array(srgb2lin((.58, .35, .18))); pale = np.array(srgb2lin((.86, .70, .50))); belly = smooth(.44, .36, z) * (abs(y) < .3) * smooth(.3, -.4, s.n[:, 2]); back = smooth(.2, .9, s.n[:, 2]) * smooth(.45, .52, z); muz = smooth(-.43, -.47, y) * smooth(.5, .54, z); C = mid[None] * (1 - back[:, None] * .75) + dark[None] * back[:, None] * .75; pw = np.clip(belly + muz * .8 * (s.n[:, 2] < .4) + smooth(.12, .05, z) + .8 * smooth(-.24, -.29, y) * smooth(.56, .50, z) * (s.n[:, 1] < -.3), 0, 1)[:, None]; C = C * (1 - pw) + pale * pw; ml = np.exp(-((z - .588 - .10 * np.clip(-.47 - y, -.1, .1)) / .0030) ** 2) * (y < -.425) * (abs(x) > .006); C = C * (1 - .8 * ml[:, None]); ed = np.exp(-(((abs(x) - .036) / .013) ** 2 + ((y + .412) / .02) ** 2 + ((z - .655) / .012) ** 2))[:, None]; C = C * (1 - .8 * ed); C[y < -.522] = srgb2lin((.05, .04, .04)); s.C = C
        m, nn, out = bl.material('dogskin'); b = nn('BsdfPrincipled', Base_Color=nn.attr('col', 'Color'), Roughness=.6); nn.t.links.new(b.outputs[0], out.inputs[0]); s.o = bl.mesh('dog', v, s.f, mats=m, attrs={'col': C * .7}, coll=coll)
        ar = np.linalg.norm(fn, axis=1); ti = rg.choice(len(s.f), 46000, p=ar / ar.sum()); b_ = rg.dirichlet((1, 1, 1), len(ti)); T = s.f[ti]; r = (v[T] * b_[..., None]).sum(1); nr = (s.n[T] * b_[..., None]).sum(1); nr /= np.linalg.norm(nr, axis=1, keepdims=True); flow = np.array([0, 1., -.25]) + (r[:, 2:3] < .33) * np.array([0, -.8, -1.0]); flow = flow - nr * (flow * nr).sum(1, keepdims=True); flow /= np.linalg.norm(flow, axis=1, keepdims=True) + 1e-6; muzz = (r[:, 1] < -.40) & (r[:, 2] > .5); ln = rg.uniform(.010, .020, len(r)) * np.where(muzz, .32, 1) * np.where(r[:, 2] < .2, .5, 1) * np.where((r[:, 1] < -.18) & (r[:, 1] > -.33) & (r[:, 2] > .4), 1.6, 1) * np.where(r[:, 1] > .36, 1.9, 1); ln[r[:, 1] < -.520] = .0003; t = np.linspace(0, 1, 5); d0 = flow + nr * .45 + rg.normal(0, .16, r.shape); d0 /= np.linalg.norm(d0, axis=1, keepdims=True); Q = r[:, None] + d0[:, None] * ln[:, None, None] * t[None, :, None] - nr[:, None] * (ln[:, None, None] * .22 * t[None, :, None] ** 2); s.at = Attach(v, s.f, r); s.at.store(v, Q); cf = (C[T] * b_[..., None]).sum(1) * rg.uniform(.6, 1.45, (len(r), 1))
        m, nn, out = bl.material('dogfur'); hi = nn('HairInfo'); col = nn('CombineXYZ', X=nn.attr('cr'), Y=nn.attr('cg'), Z=nn.attr('cb')); b = nn('BsdfPrincipled', Base_Color=nn.mix(nn.ramp(hi.outputs['Intercept'], [(0, .35), (.7, 0)]), col, (.01, .006, .004)), Roughness=.5); nn.t.links.new(b.outputs[0], out.inputs[0]); s.fur = bl.strands('dogfur', Q, np.interp(t, [0, .5, 1], [.00042, .00036, .00008])[None].repeat(len(Q), 0), m, attrs={'cr': cf[:, 0], 'cg': cf[:, 1], 'cb': cf[:, 2]}, coll=coll)
        from props import ico; ev, ef = ico(.0130, 20, 14); em = bl.simple('dogeye', (.03, .012, .005), .08, .8); s.eye = []
        for q in (1, -1): s.eye.append((bl.mesh('dogeye', ev, ef, mats=em, coll=coll), ev * [1, 1, 1] + np.array([q * .0395, -.4190, .655])))
        s.nose = []
    def warp(s, p, w, pose):
        wh, wn, wt, legs, wear = w; p = p.copy()
        for nm, (a, b) in legs.items():
            u, l = pose.get(nm, (0, 0)); hy = -.16 if nm[0] == 'f' else .24; ky, kz = (-.15, .25) if nm[0] == 'f' else (.29, .16)
            K = np.array([0, ky, kz]); p2 = (p - K) @ rot((1, 0, 0), np.radians(l)).T + K; p = p + (p2 - p) * b[:, None]; K = np.array([0, hy, .40]); p2 = (p - K) @ rot((1, 0, 0), np.radians(u)).T + K; p = p + (p2 - p) * a[:, None]
        tl = np.array([0, .33, .47]); p2 = (p - tl) @ eul(x=pose.get('tailx', 0), z=pose.get('tailz', 0)).T + tl; p = p + (p2 - p) * wt[:, None]
        hd = np.array([0, -.34, .60]); p2 = (p - hd) @ eul(x=pose.get('headx', 0), z=pose.get('headz', 0) * .6, y=pose.get('heady', 0)).T + hd; p = p + (p2 - p) * wh[:, None]; nk = np.array([0, -.20, .47]); p2 = (p - nk) @ eul(x=pose.get('neckx', 0), z=pose.get('headz', 0) * .4).T + nk; p = p + (p2 - p) * wn[:, None]; return p
    def pose(s, at, yaw, pose):
        w = (s.wh, s.wn, s.wt, s.leg, s.wear); br = pose.get('breath', 0); v0 = s.v + s.n * (br * .006 * smooth(.35, .45, s.v[:, 2]) * (abs(s.v[:, 1]) < .22))[:, None]; v = s.warp(v0, w, pose); R = eul(z=yaw); X = lambda p: p @ R.T + np.asarray(at); v = X(v); bl.update(s.o, v); bl.update_strands(s.fur, s.at.apply(v)); one = lambda n, k: np.full(n, k)
        for o, p in s.eye: n = len(p); bl.update(o, X(s.warp(p, (one(n, 1.), one(n, 1.), one(n, 0.), {k: (one(n, 0.),) * 2 for k in s.leg}, one(n, 0.)), pose)))

class Birds:
    """flapping birds as jointed wings on a small body; paths are functions of time."""
    def __init__(s, n, col=(.10, .10, .12), size=.16, coll=None, seed=0):
        s.rg = np.random.default_rng(seed); s.n = n; s.size = size; m = bl.simple('bird%d' % seed, tuple(srgb2lin(col)), .7, .2); from props import ico
        bv, bf = ico(1, 10, 8, (.15, .55, .15)); s.bv, V, F = bv, [bv], [bf]; no = len(bv)
        chord = [(.0, -.22, .20), (.35, -.26, .20), (.75, -.12, .20), (1.15, .06, .22), (1.45, .24, .30)]; s.wing = np.array([[a, b, 0] for a, b, _ in chord] + [[a, c, 0] for a, _, c in chord], float); wf = np.array([[i, i + 1, i + 6, i + 5] for i in range(4)]); tail = np.array([[-.05, .4, 0], [.05, .4, 0], [.22, .85, 0], [-.22, .85, 0]], float); s.tail = tail
        for q in (1, -1): V.append(s.wing * [q, 1, 1]); F.append(wf + no); no += 10
        V.append(tail); F.append(np.array([[0, 1, 2, 3]]) + no); no += 4; s.nv = no; s.F1 = [list(map(int, q)) for f in F for q in f]; s.obj = [bl.mesh(f'bird{seed}_{i}', np.concatenate(V), s.F1, mats=m, smooth=False, coll=coll) for i in range(n)]; s.ph = s.rg.uniform(0, 6.28, n); s.fr = s.rg.uniform(.85, 1.15, n)
    def shape(s, a, fold=0):
        w = s.wing.copy(); x = w[:, 0]; z = np.where(x < .5, x * np.sin(a), .5 * np.sin(a) + (x - .5) * np.sin(a * 1.0 - .55 * np.cos(a * 1.2) + .3)); xx = np.where(x < .5, x * np.cos(a), .5 * np.cos(a) + (x - .5) * np.cos(a - .3)); return np.concatenate([s.bv, np.stack([xx, w[:, 1], z], 1), np.stack([-xx, w[:, 1], z], 1), s.tail])
    def set(s, i, p, d, t, rate=9., amp=.9, bank=0.):
        d = np.asarray(d, float); d = d / (np.linalg.norm(d) + 1e-9); y = -d; x = np.cross(y, [0, 0, 1.]); x /= np.linalg.norm(x) + 1e-9; z = np.cross(x, y); M = np.stack([x, y, z], 1) @ rot((0, 1, 0), bank); bl.update(s.obj[i], (s.shape(amp * np.sin(t * rate * s.fr[i] * 2 * np.pi + s.ph[i]) + .15) * s.size) @ M.T + np.asarray(p))
