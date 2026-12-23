"""
THE COLUMN. A Plinian eruption as the younger Pliny drew it: a trunk that shoots up and spreads like the crown of an umbrella pine.
Several hundred cauliflower billows (real displaced geometry, instanced) rise, turn and swell along a stream line; the crevices near the vent glow.
"""
import numpy as np, bl, bpy, math
from geo import noise2
from world import VD
from head import srgb2lin, smooth
from mathutils import Matrix, Euler, Vector, Quaternion
def fbm3(p, seed, f, oct=4):
    from scipy.ndimage import map_coordinates; r = np.random.default_rng(seed); out = 0; a = 1
    for o in range(oct): g = r.random((24, 24, 24)).astype(np.float32); q = (p * f * 2 ** o) % 24; n = map_coordinates(g, q.T, order=1, mode='grid-wrap') * 2 - 1; out = out + a * (1 - 2 * np.abs(n)) ; a *= .5
    return out / 1.9
def billow(seed, n=72, m=46):
    ph, th = np.meshgrid(np.linspace(.02, np.pi - .02, m), np.linspace(0, 2 * np.pi, n, endpoint=False), indexing='ij'); d = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], -1).reshape(-1, 3); r = np.random.default_rng(seed); C = r.normal(0, 1, (26, 3)); C /= np.linalg.norm(C, axis=1, keepdims=True); h = np.zeros(len(d))
    for lvl, (k, w) in enumerate(((26, .55), (90, .24), (320, .10))):                      # bubbles on bubbles
        C = r.normal(0, 1, (k, 3)); C /= np.linalg.norm(C, axis=1, keepdims=True); x = np.sort(np.arccos(np.clip(d @ C.T, -1, 1)), 1)[:, 0]; s = 2.1 / np.sqrt(k); h += w * np.sqrt(np.clip(1 - (x / s) ** 2, 0, 1))
    v = d * (.62 + .62 * h)[:, None]; q = np.arange(m * n).reshape(m, n); a, b = q[:-1], q[1:]; f = np.stack([a, b, np.roll(b, -1, 1), np.roll(a, -1, 1)], -1).reshape(-1, 4); return v, f, h / h.max()
class Column:
    def __init__(s, base=(0, VD, 830), H=2350, n=330, coll=None, seed=5):
        s.heat = 3.2; s.base = np.array(base, float); s.H = H; rg = np.random.default_rng(seed); m, N, out = bl.material('ash'); cav = N.attr('cav'); oi = N('ObjectInfo'); heat = N('SeparateColor', Color=oi.outputs['Color']); g = N('NewGeometry')
        c = N.mix(N.ramp(cav, [(.15, 0), (.85, 1)]), srgb2lin((.09, .07, .07)), srgb2lin((.38, .33, .31))); c = N.mix(N.math('MULTIPLY', oi.outputs['Random'], .55), c, srgb2lin((.15, .12, .13))); import paint; tc = N('TexCoord').outputs['Object']; pt, pf, pb = paint.sample(N, tc, 1.1); c = N.mix(N.ramp(pf, [(.15, .6), (.5, 0)]), c, srgb2lin((.07, .055, .055))); c = N.mix(N.ramp(pt, [(.6, 0), (.95, .35)]), c, srgb2lin((.50, .43, .39))); d = N('BsdfDiffuse', Color=c); N.set(d, 'Normal', N('Bump', Height=pb, Strength=.9, Distance=.10))
        em = N('Emission', Color=N.ramp(cav, [(.05, (1., .30, .05)), (.30, (.75, .08, .01)), (.55, (.10, .01, .0))])); N.set(em, 'Strength', N.math('MULTIPLY', heat.outputs[0], N.ramp(cav, [(.08, 1), (.55, 0)]))); ad = N('AddShader'); N.t.links.new(d.outputs[0], ad.inputs[0]); N.t.links.new(em.outputs[0], ad.inputs[1])
        s.fl = N.t.nodes.new('ShaderNodeValue'); s.fl.outputs[0].default_value = 0; e2 = N('Emission', Color=(.75, .70, 1.)); N.set(e2, 'Strength', N.math('MULTIPLY', N.math('MULTIPLY', heat.outputs[1], s.fl), N.ramp(cav, [(.1, .2), (.7, 1)]))); a2 = N('AddShader'); N.t.links.new(ad.outputs[0], a2.inputs[0]); N.t.links.new(e2.outputs[0], a2.inputs[1])
        hz = N('Emission', Color=(.22, .105, .055)); mx = N('MixShader', Fac=.20); s.hz = mx; N.t.links.new(a2.outputs[0], mx.inputs[1]); N.t.links.new(hz.outputs[0], mx.inputs[2]); N.t.links.new(mx.outputs[0], out.inputs[0])
        P = []
        for i in range(7): v, f, h = billow(20 + i); o = bl.mesh(f'billow{i}', v, f, mats=m, attrs={'cav': h}, coll=coll); o.hide_render = True; P.append(o.data)
        s.o = []; s.n = n; s.u0 = rg.random(n); s.th = rg.uniform(0, 2 * np.pi, n); s.rr = np.sqrt(rg.random(n)); s.q = [Quaternion(rg.normal(0, 1, 4)).normalized() for _ in range(n)]; s.sp = rg.uniform(.85, 1.15, n); s.sz = rg.uniform(.75, 1.3, n); s.bolt = (rg.random(n) < .12).astype(float)
        for i in range(n): o = bpy.data.objects.new(f'puff{i}', P[i % 7]); bl.link(o, coll); s.o.append(o)
        # umbrella crown: a slower population
        s.kind = (np.arange(n) > n * .56).astype(int)
    def set(s, t, rise=.055, grow=1.):
        """t seconds since the blast; grow 0..1 how far the column has climbed."""
        H = s.H; B = s.base
        for i, o in enumerate(s.o):
            if s.kind[i] == 0:                                                     # trunk
                u = (s.u0[i] + t * rise * s.sp[i]) % 1.; z = u ** .82; R = 95 + 250 * z ** 1.5 + 60 * z; a = s.th[i] + t * .10 + z * 1.6; r = R * (.35 + .65 * s.rr[i]); k = (92 + 215 * z ** 1.1) * s.sz[i]; vis = z < grow; p = B + [np.cos(a) * r, np.sin(a) * r * .8, z * H - 30]; heat = np.clip(1.15 - z * 2.6, 0, 1) ** 1.6
            else:                                                                  # crown rolls outwards and curls down at the rim
                u = (s.u0[i] + t * rise * .45 * s.sp[i]) % 1.; r = 230 + 2100 * u ** .85 * (.65 + .35 * s.rr[i]); a = s.th[i] + t * .012; z = 1.0 + .16 * np.sin(u * 2.4) - .20 * u ** 2 + .10 * (s.rr[i] - .5); k = (250 + 330 * u) * s.sz[i]; vis = z * .92 < grow; p = B + [np.cos(a) * r, np.sin(a) * r * .85, z * H]; heat = .0
            if not vis: o.hide_render = True; continue
            o.hide_render = False; q = Quaternion(Vector((-np.sin(a), np.cos(a), 0)), t * .22 * (1 if s.kind[i] == 0 else .5)) @ s.q[i]; o.matrix_world = Matrix.LocRotScale(Vector(p), q, Vector((k,) * 3)); o.color = (heat * s.heat, s.bolt[i], 0, 1)

class Flakes:
    """ash: thousands of small tumbling flakes in a box that follows the camera; embers glow."""
    def __init__(s, n=900, size=(.0015, .006), col=(.42, .38, .36), glow=0., coll=None, seed=1, name='ash', shape='flake'):
        rg = np.random.default_rng(seed); s.n = n; s.p = rg.random((n, 3)); s.v = rg.normal(0, 1, (n, 3)); s.ph = rg.uniform(0, 6.28, (n, 3)); s.k = rg.uniform(*size, n) * np.where(rg.random(n) < .06, 1.7, 1); a = np.linspace(0, 2 * np.pi, 6, endpoint=False); s.sh = np.stack([np.cos(a), np.sin(a), .25 * np.cos(2 * a)], 1)[None] * rg.uniform(.45, 1.1, (n, 6, 1)); f = np.arange(n * 6).reshape(n, 6); m, N, out = bl.material('fl_' + name)
        if glow: e = N('Emission', Color=(1., .32, .06)); r = N.attr('rnd'); N.set(e, 'Strength', N.math('MULTIPLY', r, glow)); N.t.links.new(e.outputs[0], out.inputs[0])
        else: b = N('BsdfDiffuse', Color=srgb2lin(col)); tr = N('BsdfTranslucent', Color=srgb2lin(col)); mx = N('MixShader', Fac=.35); N.t.links.new(b.outputs[0], mx.inputs[1]); N.t.links.new(tr.outputs[0], mx.inputs[2]); N.t.links.new(mx.outputs[0], out.inputs[0])
        s.o = bl.mesh('fl_' + name, np.zeros((n * 6, 3)), f, mats=m, attrs={'rnd': np.repeat(rg.random(n), 6)}, smooth=False, coll=coll); s.o.visible_shadow = False
    def set(s, t, box0, box1, vel=(0, 0, -.35), swirl=.12, k=1.):
        """positions wrap inside the box; vel in m/s."""
        b0, b1 = np.asarray(box0, float), np.asarray(box1, float); L = b1 - b0; p = s.p * L + np.asarray(vel) * t * (1 + .35 * s.v[:, :1]) + swirl * np.stack([np.sin(t * 1.9 + s.ph[:, 0]), np.cos(t * 1.6 + s.ph[:, 1]), .5 * np.sin(t * 2.3 + s.ph[:, 2])], 1); p = b0 + np.mod(p - np.floor(b0 / L) * 0, L); a, b = s.ph[:, 0] + t * s.v[:, 0] * 2.2, s.ph[:, 1] + t * s.v[:, 1] * 2.2; ca, sa, cb, sb = np.cos(a), np.sin(a), np.cos(b), np.sin(b); z = np.zeros(s.n); R = np.stack([np.stack([ca, -sa * cb, sa * sb], 1), np.stack([sa, ca * cb, -ca * sb], 1), np.stack([z, sb, cb], 1)], 1); v = np.einsum('nij,nkj->nki', R, s.sh) * (s.k * k)[:, None, None] + p[:, None]; bl.update(s.o, v.reshape(-1, 3))

class Bombs:
    """incandescent blocks thrown from the vent, each with a fading trail."""
    def __init__(s, n=46, base=(0, VD, 850), coll=None):
        rg = np.random.default_rng(8); s.n = n; s.b = np.array(base, float); a = rg.uniform(0, 2 * np.pi, n); el = np.radians(rg.uniform(38, 84, n)); sp = rg.uniform(190, 420, n); s.v = np.stack([np.cos(a) * np.cos(el), np.sin(a) * np.cos(el), np.sin(el)], 1) * sp[:, None]; s.t0 = rg.uniform(-3., 1.4, n); s.r = rg.uniform(3.0, 9., n); m, N, out = bl.material('bomb'); e = N('Emission', Color=N.ramp(N.attr('k'), [(0, (.5, .03, .0)), (.6, (1., .22, .03)), (1, (1., .75, .35))])); N.set(e, 'Strength', N.math('MULTIPLY', N.attr('k'), 14.)); N.t.links.new(e.outputs[0], out.inputs[0]); s.K = 12; q = np.arange(s.K * 6).reshape(s.K, 6); a_, b_ = q[:-1], q[1:]; f = np.stack([a_, np.roll(a_, -1, 1), np.roll(b_, -1, 1), b_], -1).reshape(-1, 4); s.o = bl.mesh('bombs', np.zeros((n * s.K * 6, 3)), np.concatenate([f + i * s.K * 6 for i in range(n)]), mats=m, attrs={'k': np.tile(np.repeat(np.linspace(0, 1, s.K) ** 1.5, 6), n)}, coll=coll)
    def set(s, t):
        V = []; an = np.linspace(0, 2 * np.pi, 6, endpoint=False)
        for i in range(s.n):
            u = np.linspace(max(0, t - s.t0[i] - .85), max(0, t - s.t0[i]), s.K); p = s.b + s.v[i] * u[:, None] + np.array([0, 0, -42.]) * u[:, None] ** 2; r = s.r[i] * np.linspace(.10, 1, s.K) * (t > s.t0[i]) * (p[-1, 2] > 60); V.append(p[:, None] + (np.array([1., 0, 0]) * np.cos(an)[:, None] + np.array([0, 0, 1.]) * np.sin(an)[:, None])[None] * r[:, None, None])
        bl.update(s.o, np.concatenate(V).reshape(-1, 3))

class Surge:
    """the wall of ash that comes down the street: rolling billows behind a front that is a function of time."""
    def __init__(s, mesh_from, n=95, coll=None, seed=13):
        rg = np.random.default_rng(seed); s.n = n; P = list({o.data.name: o.data for o in mesh_from.o}.values()); s.o = []
        for i in range(n): o = bpy.data.objects.new(f'surge{i}', P[i % len(P)]); bl.link(o, coll); s.o.append(o); o.hide_render = True
        s.x = rg.uniform(-7.5, 7.5, n); s.z = rg.random(n) ** 1.4; s.dy = rg.random(n) ** 1.3 * 22; s.k = rg.uniform(2.0, 4.2, n); s.q = [Quaternion(rg.normal(0, 1, 4)).normalized() for _ in range(n)]; s.w = rg.uniform(.6, 1.3, n); s.h = (rg.random(n) < .5) * rg.uniform(.15, .9, n)
    def set(s, t, front):
        """front: y of the leading edge, or None when it has not reached the street"""
        for i, o in enumerate(s.o):
            if front is None: o.hide_render = True; continue
            o.hide_render = False; lead = np.clip(1 - s.dy[i] / 22, 0, 1); z = .6 + s.z[i] * (4 + 11 * (1 - lead) ** .6); y = front + s.dy[i] + 1.3 * z * .35; k = s.k[i] * (.75 + .5 * (1 - lead)); q = Quaternion(Vector((1, 0, 0)), t * 5.5 * s.w[i]) @ s.q[i]; o.matrix_world = Matrix.LocRotScale(Vector((s.x[i] + .5 * np.sin(t * 3 + i), y, z)), q, Vector((k,) * 3)); o.color = (s.h[i], 0, 0, 1)
class Lightning:
    """branching bolts inside the column (volcanic lightning), alive for a few frames each"""
    def __init__(s, times, base=(0, VD, 830), H=2350, seed=3, coll=None):
        from env import tube; rg = np.random.default_rng(seed); m, N, out = bl.material('bolt'); e = N('Emission', Color=(.72, .70, 1.)); e.inputs[1].default_value = 22.; N.t.links.new(e.outputs[0], out.inputs[0]); s.times = times; s.o = []
        for j, _ in enumerate(times):
            V, F, no = [], [], 0; a0 = rg.uniform(-.9, .9); p = np.array(base) + [np.sin(a0) * 330 + rg.normal(0, 60), -430, H * rg.uniform(.30, .75)]; d = np.array([rg.normal(0, .5), -.15, -1.])
            def walk(p, d, n, r, lvl):
                nonlocal no
                path = [p]
                for _i in range(n): d = d + rg.normal(0, .55, 3) * [1, .2, .6]; d /= np.linalg.norm(d); p = p + d * rg.uniform(34, 70); path.append(p); (lvl < 2 and rg.random() < .28) and walk(p, d + rg.normal(0, .8, 3) * [1, .2, .5], n // 2, r * .55, lvl + 1)
                v, f = tube(path, np.linspace(r, r * .35, len(path)), 5); V.append(v); F.append(f + no); no += len(v)
            walk(p, d, 14, 5.0, 0); o = bl.mesh(f'bolt{j}', np.concatenate(V), np.concatenate(F), mats=m, coll=coll); o.visible_shadow = False; s.o.append(o)
    def set(s, t):
        k = 0.
        for o, t0 in zip(s.o, s.times): u = t - t0; on = 0 <= u < .11 and not (.035 < u < .055); o.hide_render = not on; k = max(k, 1. if on else 0.)
        return k
