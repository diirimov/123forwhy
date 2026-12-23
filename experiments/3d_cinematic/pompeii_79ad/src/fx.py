"""Close-up effects: sweat, and the fire that the cornea mirrors."""
import numpy as np, bl, bpy, cv2
from geo import Attach, noise2
from head import MM, smooth
from props import ico
class Sweat:
    def __init__(s, H, n=120, seed=2, coll=None):
        rg = np.random.default_rng(seed); U = H.U; s.H = H; eL = np.array([H.eyeC['l'][0], H.eyeC['l'][2]]); P, R = [], []
        while len(P) < n:
            k = rg.random(); sg = rg.choice([-1, 1])
            if k < .50: x, z = rg.normal(0, 30), rg.uniform(27, 62)
            elif k < .72: x, z = sg * rg.uniform(44, 62), rg.uniform(-30, 30)
            elif k < .86: x, z = sg * rg.uniform(22, 46), rg.uniform(-62, -26)
            elif k < .93: x, z = rg.normal(0, 7), rg.uniform(-46, -20)
            else: x, z = rg.normal(0, 18), rg.uniform(-66, -60)
            if abs(x) > 64: continue
            P.append(H.surf(x * MM * U, eL[1] + z * MM * U)); R.append(min(rg.gamma(3.0, .27), 1.9) * MM * U)
        s.P, s.R = np.array(P), np.array(R); s.at = Attach(H.rest, H.T, s.P); bv, bf = ico(1., 12, 9); bv = bv[:, [0, 1, 2]]; s.bv, s.bf = bv, bf; s.runs = []
        for x0, z0, x1, z1, t0, dur, r in ((50, 30, 47, -70, .25, 2.6, 1.55), (-13, 44, -21, 27, .1, 2.0, 1.2), (30, 48, 41, 24, .8, 1.6, 1.25), (33, -26, 38, -84, 1.0, 2.6, 1.35), (-46, 18, -44, -60, .3, 3.0, 1.3)):
            t = np.linspace(0, 1, 160); x = x0 + (x1 - x0) * t + 1.8 * np.sin(t * 9 + x0) * np.sin(np.pi * t); z = z0 + (z1 - z0) * t; p = H.surf(x * MM * U, eL[1] + z * MM * U); s.runs.append(dict(a=Attach(H.rest, H.T, p), t0=t0, dur=dur, r=r * MM * U))
        m, N, out = bl.material('sweat'); lw = N('LayerWeight', Blend=.35); g = N('BsdfGlossy', Color=(1, .97, .92), Roughness=.06); tr = N('BsdfTransparent', Color=(.93, .86, .80)); mx = N('MixShader'); N.t.links.new(N.math('ADD', N.math('MULTIPLY', lw.outputs['Fresnel'], .9), .10), mx.inputs[0]); N.t.links.new(tr.outputs[0], mx.inputs[1]); N.t.links.new(g.outputs[0], mx.inputs[2]); N.t.links.new(mx.outputs[0], out.inputs[0])
        nb = n + len(s.runs) * 14; s.nb = nb; V = np.zeros((nb * len(bv), 3)); F = np.concatenate([bf + i * len(bv) for i in range(nb)]); s.o = bl.mesh('sweat', V, F, mats=m, coll=coll); s.o.visible_shadow = False; H.objs.append(s.o)
    def set(s, t, k=1.):
        H = s.H; o, F = s.at.frame(H.V); pul = 1 + .05 * np.sin(t * 5 + np.arange(len(o))); V = []; b = s.bv
        for i in range(len(o)): V.append((b * [1, 1, .55] * s.R[i] * pul[i] * k) @ F[i] + o[i] + F[i][2] * s.R[i] * .18)
        for r in s.runs:
            u = np.clip((t - r['t0']) / r['dur'], 0, 1); u = u + .05 * np.sin(u * 19) * (u < 1) * (u > 0); u = np.clip(u, 0, 1); o, F = r['a'].frame(H.V); i = int(u * 159); d = o[min(159, i + 3)] - o[max(0, i - 3)]; on = float(0 < u < 1)
            for j in range(14):                                         # head of the drop and its wet trail
                q = max(0, i - j * 4) if j else i; rr = r['r'] * (1. if j == 0 else .36 * (1 - j / 15)) * on; st = 1.5 if j == 0 else 2.4; n = F[q][2]; dn = d / (np.linalg.norm(d) + 1e-9); sd = np.cross(n, dn); M = np.stack([sd, dn, n]); V.append((b * [1, st, .55] * rr * k) @ M + o[q] + n * rr * .15)
        bl.update(s.o, np.concatenate(V))
class FireCard:
    """seen only by mirror rays: the burning mountain, as it hangs in his eyes."""
    def __init__(s, size=3.2, power=26., coll=None):
        s.n = 256; s.im = bpy.data.images.new('firecard', s.n, s.n, float_buffer=True); m, N, out = bl.material('firecard'); e = N('Emission', Color=N.image(s.im, N('UVMap').outputs[0], ext='EXTEND').outputs[0]); e.inputs[1].default_value = power; N.t.links.new(e.outputs[0], out.inputs[0]); s.e = e
        h = size / 2; s.o = bl.mesh('firecard', [[-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h]], np.array([[0, 1, 2, 3]]), uv=[(0, 0), (1, 0), (1, 1), (0, 1)], mats=m, coll=coll)
        for a in ('visible_camera', 'visible_diffuse', 'visible_shadow', 'visible_transmission'): setattr(s.o, a, False)
        s.N1, s.N2 = noise2((512, 256), 46, 3, 3), noise2((512, 256), 20, 4, 2)
    def set(s, t, k=1.):
        n = s.n; y, x = np.mgrid[0:n, 0:n] / n; g = lambda N, v, w: N[(np.floor((y * n - t * v)).astype(int)) % 512, (np.floor(x * n + w * np.sin(t * 2 + y * 6))).astype(int) % 256]
        a = g(s.N1, 95, 6); b = g(s.N2, 150, 4); X = (x - .5) * 2; col = np.exp(-(X / (.16 + .30 * y ** 2.2)) ** 2) * smooth(.30, .36, y) * (.65 + .5 * a); crown = np.exp(-((y - .86) / .11) ** 2) * np.exp(-(X / .75) ** 2) * (.45 + .4 * a); fl = np.clip(1.15 - y / (.26 + .15 * a + .10 * b + .08 * np.cos(X * 5)), 0, 1) ** .7 * (np.abs(X) < .97); mtn = (y < .36 - .40 * np.abs(X)) * (y > .20)
        h = np.clip(np.maximum(col * .85 + crown * .55, 0) * (1 - .8 * mtn) + fl * 1.05, 0, 1.4); im = np.zeros((n, n, 4), np.float32); im[..., 0] = h ** 1.0; im[..., 1] = .62 * h ** 2.0; im[..., 2] = .22 * h ** 3.6; im[..., :3] *= k; im[..., 3] = 1; s.im.pixels.foreach_set(im.ravel()); s.im.update()
