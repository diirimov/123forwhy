"""Market stalls and everything on them. Loose things are separate objects so that they can shake, roll and fall."""
import numpy as np, bl, bpy
from env import *
from mathutils import Matrix, Euler, Vector
def ico(r=1., n=18, m=12, sq=(1, 1, 1), dimple=0., bump=0., seed=0):
    ph = np.linspace(0, np.pi, m); pr = [(np.sin(p) * (1 - dimple * np.exp(-(p / .35) ** 2)), np.cos(p) * (1 - dimple * 1.6 * np.exp(-(p / .45) ** 2)) - dimple * .5 * np.exp(-((np.pi - p) / .3) ** 2) * -1) for p in ph[::-1]]; v, f = lathe([(max(a, .002), b) for a, b in pr], n); v = v * r * np.asarray(sq); rg = np.random.default_rng(seed); return v + (rg.normal(0, bump * r, v.shape) if bump else 0), f
def loaf(r=.13, h=.085):
    """panis quadratus: the round loaf cut into eight, as found carbonised in the ovens of Pompeii."""
    n = 64; pr = []
    for a in np.linspace(0, 1, 16): pr.append(a)
    an = np.linspace(0, 2 * np.pi, n, endpoint=False); cut = np.exp(-(((an * 8 / (2 * np.pi) + .5) % 1 - .5) / .11) ** 2); rings = [np.column_stack([np.cos(an) * r * .86, np.sin(an) * r * .86, np.zeros(n)])]
    for t in np.linspace(0, 1, 14): p = t * np.pi / 2; rr = r * np.cos(p) ** .75; z = h * (.18 + .82 * np.sin(p) ** .8); w = 1 - .10 * cut * (t < .75); rings.append(np.column_stack([np.cos(an) * rr * w, np.sin(an) * rr * w, z - .018 * cut * np.sin(np.pi * min(1, t * 1.05)) ** .5 - .010 * np.exp(-((rr - r * .62) / .008) ** 2)]))
    return loft(np.array(rings))

class Thing:
    """a loose object with a rest place and an optional trajectory."""
    def __init__(s, o, loc, rot=(0, 0, 0), k=1.): s.o, s.loc, s.rot, s.k = o, np.array(loc, float), np.array(rot, float), k; s.set(s.loc, s.rot)
    def set(s, loc, rot): s.o.matrix_world = Matrix.LocRotScale(Vector(loc), Euler(rot), Vector((s.k,) * 3))

class Market:
    def __init__(s, S, coll=None):
        s.S, s.M, s.coll = S, S.M, coll; s.things = []; s.cloths = []; M = s.M; mk = lambda nm, vf, mat, sm=True: bl.mesh(nm, vf[0], vf[1], mats=mat, attrs={'rest': vf[0], 'rnd': np.full(len(vf[0]), .5)}, smooth=sm, coll=coll); s.P = {}
        rg = np.random.default_rng(4)
        def proto(nm, vf, mats):
            s.P[nm] = []
            for i, m in enumerate(mats):
                v = np.asarray(vf[0]); me = mk(f'{nm}{i}', vf, m); me.data.attributes['rnd'].data.foreach_set('value', np.full(len(v), rg.random(), np.float32)); me.hide_render = True; s.P[nm].append(me)
        proto('apple', ico(.037, 20, 14, (1, 1, .92), .22), [M.apple] * 4); proto('pomeg', ico(.047, 20, 14, (1, 1, .95), .0, .008), [M.pomeg] * 3); proto('fig', ico(.026, 14, 10, (1, 1, 1.25), -.15), [M.fig] * 3); proto('pear', ico(.034, 16, 12, (1, 1, 1.3), -.12), [M.lemon] * 3); proto('grape', ico(.0105, 10, 8), [M.grape] * 3)
        proto('loaf', loaf(), [M.bread] * 5); proto('cup', lathe(CUP, 48), [M.sigil]); proto('bowl', lathe([(.0, .006), (.05, .006), (.055, 0), (.058, .006), (.05, .014), (.10, .035), (.135, .062), (.145, .085), (.140, .087), (.13, .066), (.09, .042), (.0, .024)], 44), [M.sigil, M.clay]); proto('amph', lathe(AMPH, 26), [M.clay] * 4); proto('jug', lathe(JUG, 26), [M.clay] * 3)
        bk = []; an = np.linspace(0, 2 * np.pi, 56, endpoint=False)
        for j_, t in enumerate(np.linspace(0, 1, 23)): r = np.interp(t, [0, .1, .6, .92, 1], [.17, .185, .225, .235, .23]) + .0055 * np.sin(an * 14 + (np.pi if (j_ // 2) % 2 else 0)) * (j_ % 2 * .6 + .7); bk.append(np.column_stack([np.cos(an) * r, np.sin(an) * r, np.full(56, t * .17)]))
        for t in np.linspace(1, 0, 5): r = np.interp(t, [0, .1, .6, 1], [.16, .175, .21, .215]) * np.ones(56); bk.append(np.column_stack([np.cos(an) * r, np.sin(an) * r, np.full(56, .012 + t * .158)]))
        bk.append(np.column_stack([np.cos(an) * .01, np.sin(an) * .01, np.full(56, .012)])); proto('basket', loft(np.array(bk)), [M.wicker] * 3); s.n = 0
    def put(s, kind, loc, rot=(0, 0, 0), k=1., rg=None, tag=None):
        L = s.P[kind]; o = bpy.data.objects.new(f'{kind}_{s.n}', L[s.n % len(L)].data); s.n += 1; bl.link(o, s.coll); t = Thing(o, loc, rot, k); t.kind = kind; t.tag = tag; s.things.append(t); return t
    def basket(s, kind, c, n, rg, r=.19, k=1., tilt=0, tag=None):
        s.put('basket', c, (tilt, 0, rg.uniform(0, 6)), k, tag=tag); d = {'apple': .072, 'pomeg': .090, 'fig': .050, 'pear': .068}[kind]; i = 0; lay = 0; z = .105 * k
        while i < n:
            R = r * k - lay * d * .62
            if R < d * .40: break
            pts = [(0, 0)] if R < d * .6 else [(a * d * 1.02 + (b % 2) * d * .51, b * d * .89) for a in range(-6, 7) for b in range(-6, 7) if np.hypot(a * d * 1.02 + (b % 2) * d * .51, b * d * .89) < R]
            for x, y in pts:
                if i >= n: break
                p = np.array([x + rg.normal(0, .004), y + rg.normal(0, .004), z + rg.normal(0, .004)]); p = np.array([p[0], p[1] * np.cos(tilt) - p[2] * np.sin(tilt), p[1] * np.sin(tilt) + p[2] * np.cos(tilt)]); s.put(kind, np.asarray(c) + p, rg.uniform(-.7, .7, 3) + [0, 0, rg.uniform(0, 6)], rg.uniform(.9, 1.08), tag=tag); i += 1
            lay += 1; z += d * .72
            if lay > 5: break
    def table(s, c, w, d, h, rg, cloth=None, along='y'):
        """trestle table; its long side runs along the street."""
        b = s.S.b; x, y, z0 = c; nb = max(3, int(d / .17))
        for i in range(nb): b('woody', box((x - d / 2 + d * (i + .5) / nb, y, z0 + h - .02 + rg.normal(0, .0015)), (d / nb - .006, w + rg.uniform(-.03, .03), .04)), rg.random())
        for sy in (-1, 1):
            for sx in (-1, 1): b('wood', box((x + sx * (d / 2 - .10), y + sy * (w / 2 - .22), z0 + (h - .04) / 2), (.06, .06, h - .04), 0, sy * 4, 0), rg.random())
            b('woodx', box((x, y + sy * (w / 2 - .22), z0 + h - .10), (d - .1, .05, .09)), rg.random()); b('woodx', box((x, y + sy * (w / 2 - .22), z0 + .22), (d - .1, .04, .05)), rg.random())
        b('woody', box((x, y, z0 + .24), (.05, w - .4, .05)), rg.random())
    def canopy(s, c, w, d, h, cols, rg, i):
        """cloth roof on four poles."""
        x, y, z0 = c; sg = -np.sign(x) or 1
        for sy in (-1, 1):
            for sx, hh in ((-sg, h + .25), (sg, h - .12)): s.S.b('wood', lathe([(.030, 0), (.026, hh)], 8, (x + sx * d / 2, y + sy * w / 2, z0)), rg.random())
        for sx, hh in ((-sg, h + .25), (sg, h - .12)): s.S.b('woody', box((x + sx * d / 2, y, z0 + hh), (.04, w + .15, .04)), rg.random())
        S = s.S; m, n, out = bl.material(f'can{i}'); u = n.attr('ru'); t = paint.sample(n, n.attr('rest', 'Vector'), 1.2)[1]; st = n.math('GREATER_THAN', n.math('SINE', n.math('MULTIPLY', u, 24.)), .2); c_ = n.mix(st, srgb2lin(cols[0]), srgb2lin(cols[1])); c_ = n.mix(n.ramp(t, [(.10, .5), (.5, 0)]), c_, srgb2lin(np.array(cols[0]) * .45)); df = n('BsdfDiffuse', Color=c_); tr = n('BsdfTranslucent', Color=c_); mx = n('MixShader', Fac=.45); n.t.links.new(df.outputs[0], mx.inputs[1]); n.t.links.new(tr.outputs[0], mx.inputs[2]); n.t.links.new(mx.outputs[0], out.inputs[0])
        nu, nv = 34, 26; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); q = np.arange(nu * nv).reshape(nu, nv); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); A = dict(sd=-sg, x0=x - sg * d / 2, ya=y - w / 2 - .05, yb=y + w / 2 + .05, z=z0 + h + .27, dep=d + .02, U=U, V=V, ph=rg.uniform(0, 6), drop=.37); v = S.awn_shape(A, 0, .15); A['o'] = bl.mesh(f'canopy{i}', v, f, mats=m, attrs={'ru': U.ravel() * w / 2.4, 'rest': v}, coll=s.coll); so = A['o'].modifiers.new('s', 'SOLIDIFY'); so.thickness = .006; S.awn.append(A)
    def hang(s, x, y, z, w, l, col, i, along='y'):
        """a length of dyed cloth over a pole."""
        import person as pr
        nu, nv = 40, 26; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); q = np.arange(nu * nv).reshape(nu, nv); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); A = dict(p=(x, y, z), w=w, l=l, U=U, V=V, ph=i * 1.7); v = s.hang_shape(A, 0, .1); A['o'] = bl.mesh(f'hang{i}', v, f, mats=pr.cloth_mat(f'hang{i}', col), attrs={'rest': np.stack([U.ravel() * w, 0 * U.ravel(), V.ravel() * l], 1)}, coll=s.coll); so = A['o'].modifiers.new('s', 'SOLIDIFY'); so.thickness = .004; s.cloths.append(A)
    def hang_shape(s, A, t, wind):
        U, V, ph = A['U'], A['V'], A['ph']; x, y, z = A['p']; pl = .035 * np.sin(U * 6 * np.pi + ph) * (.4 + .6 * V); sw = V ** 1.4 * (wind * (.55 + .30 * np.sin(t * 8 + ph + U * 3) + .22 * np.sin(t * 13 - U * 6 + ph)) + .03 * np.sin(t * 1.3 + ph)); return np.stack([x + pl + sw * A['l'] * .8, y + (U - .5) * A['w'] * (1 - .06 * V), z - V * A['l'] * np.sqrt(np.clip(1 - (sw * .7) ** 2, .2, 1))], -1).reshape(-1, 3)
    def animate(s, t, wind):
        for A in s.cloths: bl.update(A['o'], s.hang_shape(A, t, wind))
    def finish(s): pass

def layout(S):
    """the market in the stretch of street where the story happens."""
    M = Market(S); rg = np.random.default_rng(12); xl, xr = -(RW + .02), RW + .02; h = .86
    # fruit stall, left, y 1.6 (the brothers stop here; the cup stands on its near corner)
    c = (-1.95, 1.7, -.02); M.table(c, 2.1, .84, h, rg); M.canopy((-1.98, 1.7, -.03), 2.5, 1.25, 2.12, ((.88, .79, .62), (.60, .14, .10)), rg, 1); z = h - .02
    for kd, dx, dy, n in (('pear', -.16, .74, 56), ('apple', .13, .32, 58), ('pomeg', -.20, -.12, 34), ('fig', .10, .82, 90)): M.basket(kd, (c[0] + dx + (.1 if dx > 0 else 0), c[1] + dy, z), n, rg, tag='fruit')
    M.cup = M.put('cup', (c[0] + .27, c[1] - .52, z), (0, 0, .4), 1.25, tag='cup'); M.put('jug', (c[0] - .02, c[1] - .78, z), (0, 0, 1), .27); M.put('bowl', (c[0] + .02, c[1] - .50, z), (0, 0, .2), 1.); [M.put('fig', (c[0] + .02 + a, c[1] - .50 + b, z + .045), (.3 * i, .4, i), 1.) for i, (a, b) in enumerate(((0, .02), (.05, -.02), (-.045, -.015), (.01, -.06), (.03, .06)))]; M.put('loaf', (c[0] + .22, c[1] - .86, z), (0, 0, .5), .9)
    # bread stall, right, y 4.6
    c = (1.98, 4.7, -.02); M.table(c, 2.2, .84, h, rg); M.canopy((2.0, 4.7, -.03), 2.6, 1.25, 2.15, ((.86, .76, .56), (.23, .36, .40)), rg, 2)
    for i in range(3):
        for j in range(6): M.put('loaf', (c[0] - .27 + i * .27, c[1] - .78 + j * .31, h - .02), (0, 0, rg.uniform(0, 6)), 1., tag='bread'); (i + j) % 2 and M.put('loaf', (c[0] - .15 + i * .22, c[1] - .66 + j * .28, h + .06), (rg.uniform(-.1, .1), rg.uniform(-.1, .1), rg.uniform(0, 6)), 1., tag='bread')
    # pottery, left, y 5.6: jars on the ground and on a bench
    c = (-2.02, 5.9, -.02); M.table(c, 1.9, .66, .62, rg); [M.put('jug' if i % 3 else 'amph', (c[0] + rg.uniform(-.2, .2), c[1] - .8 + i * .26, .60), (0, 0, i), rg.uniform(.34, .46), tag='pots') for i in range(7)]
    for i, (a, b) in enumerate(((.62, -.9), (.60, -.35), (.66, .2), (.58, .75), (.85, -.62))): M.put('jug', (c[0] + a, c[1] + b, -.03), (0, 0, i), rg.uniform(.62, .85), tag='pots')
    for i in range(6): M.put('amph', (-3.62, 7.1 + i * .36, CURB), (0, -.16, i), .95, tag='amph')
    for i in range(5): M.put('amph', (3.60, 1.2 + i * .38, CURB), (0, .16, i), .95, tag='amph')
    # cloth merchant, right, y 8.6
    c = (2.0, 8.8, 0); 
    for k_, x in enumerate((1.55, 2.25)):
        for sy in (-1.2, 1.2): S.b('wood', lathe([(.035, 0), (.03, 2.25)], 8, (x, c[1] + sy, -.03)), rg.random())
        S.b('woody', box((x, c[1], 2.2), (.045, 2.6, .045)), rg.random())
        for j, col in enumerate((((.58, .13, .12), (.86, .62, .20), (.24, .38, .44)) if k_ == 0 else ((.34, .16, .32), (.80, .72, .56), (.36, .44, .24)))): M.hang(x, c[1] - .8 + j * .8, 2.2, .70, 1.45, col, j + 3 * k_)
    # hanging garlands of garlic and onions at the fruit stall, crates and sacks
    for i, (x, y) in enumerate(((2.35, 2.6), (2.1, 2.95), (-2.35, 3.4), (2.3, 6.6))): 
        for j in range(5): S.b('woody' if j % 2 else 'woodx', box((x, y, .05 + j * .085 - .03), (.42, .55, .065), i * 9), rg.random())
        M.basket(('apple', 'pomeg', 'pear', 'apple')[i], (x, y, .39), 40, rg, tag='crate')
    return M
