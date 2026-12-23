"""Beyond the street: the arch, the roofs of the town, cypresses, the plain, Vesuvius as it stood before 79 (one tall green cone), painted skies."""
import os, numpy as np, cv2, bpy, bl, scipy.ndimage as ndi
from env import *
import paint
from geo import noise2
VD = 2600.                                   # distance of the summit; the cone is scaled so that it fills the end of the street
def ridged(x, y, seed, f0, oct=6):
    r = np.random.default_rng(seed); out = 0; a = 1; tot = 0
    for o in range(oct):
        n = 256; g = ndi.gaussian_filter(np.random.default_rng(seed + o).random((n, n)).astype(np.float32), 1.0, mode='wrap'); g = (g - g.mean()) / g.std() * .45; u, v = (x * f0 * 2 ** o) % n, (y * f0 * 2 ** o) % n
        g2 = np.pad(g, 1, mode='wrap'); s = cv2.remap(g2, (u + 1).astype(np.float32), (v + 1).astype(np.float32), cv2.INTER_LINEAR); out = out + a * (1 - np.abs(s) * 1.6); tot += a; a *= .52
    return out / tot
def vesuvius(coll=None, top=880., erupt=False, name='vesuvius'):
    """polar height field: gullied flanks, vineyards and woods below, bare rock above, the crater rim."""
    na, nr = 620, 230; th = np.linspace(np.pi, 2 * np.pi, na); rr = np.concatenate([np.linspace(0, 1, nr) ** 1.25]) * 2350; T, R = np.meshgrid(th, rr, indexing='ij'); X, Y = R * np.cos(T), R * np.sin(T); u = R / 2350
    prof = np.interp(u, [0, .035, .055, .075, .14, .25, .40, .60, .80, 1.0], [.90, .905, .985, 1.0, .86, .62, .38, .18, .075, .02]); 
    sm = ridged(X + 500, Y + 700, 31, .012, 5); gul = ridged(T * 620 + 40 * np.sin(R / 160), R * .10 + 90, 12, .055, 4); Z = top * prof * (1 + .05 * np.sin(T * 3 + 1)) + (gul - .55) * 120 * np.clip(u * 6, 0, 1) * (1 - u) ** .8 + (sm - .5) * 62 * (1 - u * .6)
    if erupt: Z = Z - top * .09 * np.exp(-(R / 150) ** 2)
    q = np.arange(na * nr).reshape(na, nr); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); hh = Z / top + (sm - .5) * .55 + (gul - .5) * .15; t2 = ridged(X, Y, 71, .05, 4); mixc = lambda a, b, w: np.asarray(a) * (1 - w[..., None]) + np.asarray(b) * w[..., None]; fx, fy = X * .9 + Y * .4, Y * .9 - X * .4; cell = np.random.default_rng(5).random((97, 89))[(np.floor(fx / 62 + .3 * np.sin(fy / 90)).astype(int)) % 97, (np.floor(fy / 46 + .3 * np.sin(fx / 80)).astype(int)) % 89]
    fields = mixc((.36, .45, .20), (.70, .62, .34), cell) * (1 - .25 * (np.sin(fx / 5.) > .4) * (cell > .4))[..., None]; w1 = smooth(.35, .75, t2); wood = mixc((.12, .20, .11), (.32, .40, .19), w1); rock = mixc((.33, .29, .27), (.62, .53, .43), w1); C = mixc(fields, wood, smooth(.14, .28, hh)); C = mixc(C, rock, smooth(.60, .84, hh)); lap = Z - ndi.uniform_filter(Z, (9, 5)); C = C * (1 - .55 * smooth(0, -7, lap))[..., None]; C = mixc(C, (.72, .66, .50), .45 * smooth(1, 9, lap)); C = mixc(C, np.array([.30, .24, .22]) * (.6 + .8 * w1[..., None]), np.full(C.shape[:2], .78)) if erupt else C; C = srgb2lin(np.clip(C, 0, 1))
    m, n, out = bl.material(name); r = n.attr('rest', 'Vector'); sp = n('SeparateXYZ', Vector=r); h = n.math('DIVIDE', sp.outputs[2], top); c = n.attr('col', 'Color')
    b = n('BsdfDiffuse', Color=c); s_ = n.t.nodes.new('ShaderNodeValue'); s_.outputs[0].default_value = 0.; em = n('Emission', Color=(.45, .56, .72)); em.inputs[1].default_value = 1.; mx = n('MixShader'); hz = n.t.nodes.new('ShaderNodeValue'); hz.outputs[0].default_value = .40; n.t.links.new(n.math('MULTIPLY', hz.outputs[0], n.ramp(h, [(0, 1.0), (1, .62)])), mx.inputs[0]); n.t.links.new(b.outputs[0], mx.inputs[1]); n.t.links.new(em.outputs[0], mx.inputs[2]); n.t.links.new(mx.outputs[0], out.inputs[0])
    v = np.stack([X * 1.05, Y + VD, Z - 14], -1).reshape(-1, 3); o = bl.mesh(name, v, f, mats=m, attrs={'rest': v, 'col': C.reshape(-1, 3)}, coll=coll); o['x'] = 1; return o, em, hz, top

def arch(S, y, coll=None):
    """the arch across the end of the street."""
    k = 1.0; W, H, op, oh = 7.6, 6.6, 3.3, 3.5; D = 1.7; n = 26; an = np.linspace(0, np.pi, n); cx = np.cos(an) * op / 2; cz = oh - op / 2 + 0 + np.sin(an) * op / 2; B = S.B['tufa']
    for yy, fl in ((y, 1), (y + D, -1)):
        prevt = None
        for i in range(n - 1):
            a, b = (cx[i], cz[i]), (cx[i + 1], cz[i + 1]); B.add([[a[0], yy, a[1]], [b[0], yy, b[1]], [b[0], yy, H], [a[0], yy, H]], [[0, 1, 2, 3][::fl]], .6)
        for s_ in (-1, 1): B.add([[s_ * op / 2, yy, -.1], [s_ * W / 2, yy, -.1], [s_ * W / 2, yy, H], [s_ * op / 2, yy, H]], [[0, 1, 2, 3][::fl * s_]], .6); B.add([[s_ * op / 2, yy, -.1], [s_ * op / 2, yy, H], [s_ * op / 2, yy, oh - op / 2]], [[0, 1, 2]], .6)
    rg = np.random.default_rng(2); path = [(s_ * op / 2, z) for s_, z in ((1, -.1), (1, oh - op / 2))] + list(zip(cx, cz)) + [(-op / 2, -.1)]
    for a, b in zip(path[:-1], path[1:]): B.add([[a[0], y, a[1]], [a[0], y + D, a[1]], [b[0], y + D, b[1]], [b[0], y, b[1]]], [[0, 1, 2, 3]], .35)
    for i in range(13): t = np.pi * (i + .5) / 13; c = np.array([np.cos(t) * (op / 2 + .22), y - .04, oh - op / 2 + np.sin(t) * (op / 2 + .22)]); S.b('marble', box(c, (.44, .14, .385), 0, 0, -np.degrees(t)), rg.random())
    for z, h, d in ((oh + .75, .12, .28), (oh + .9, .16, .42), (H - .1, .14, .34), (H + .06, .2, .55)): S.b('marble', box((0, y + D / 2, z), (W + d, D + d, h)), .5)
    for s_ in (-1, 1):
        for x in (op / 2 + .32, W / 2 - .28): S.b('marble', lathe([(.27, 0), (.27, .16), (.22, .22), (.205, .3), (.185, 3.55), (.22, 3.62), (.27, 3.78), (.27, 3.95)], 20, (s_ * x, y - .26, 0)), .6)
        for q in range(9):
            for r_ in range(9): S.b('tufa', box((s_ * (W / 2 + .02), y + D * (q + .5) / 9, .4 + r_ * .66), (.05, D / 9 - .015, .64)), rg.random()) if False else None
    for r_ in range(int(H / .52)):                                        # coursed blocks on the front
        off = .35 * (r_ % 2)
        for x in np.arange(-W / 2 + off - .35, W / 2, .7):
            x0, x1 = max(x, -W / 2), min(x + .69, W / 2); z0, z1 = r_ * .52, r_ * .52 + .505
            if x1 - x0 < .1 or z1 > H - .1: continue
            if (abs(x0) < op / 2 + .42 or abs(x1) < op / 2 + .42) and z0 < oh + .5: continue
            S.b('tufa', box(((x0 + x1) / 2, y - .02, (z0 + z1) / 2), (x1 - x0, .07, z1 - z0)), rg.random())
    # bronze rider group simplified to a statue base with an urn, and a garland
    S.b('marble', box((0, y + D / 2, H + .5), (2.2, 1.2, .7)), .6); [S.b('bronze', lathe(JUG, 18, (x, y + D / 2, H + .85), 1.0), .5) for x in (-.7, .7)]

def town(S, y0, coll=None):
    rg = np.random.default_rng(17)
    for i in range(46):
        x, y = rg.uniform(-60, 60), rg.uniform(y0, y0 + 150); 
        if abs(x) < 6 and y < y0 + 30: continue
        w, d, h = rg.uniform(5, 11), rg.uniform(5, 12), rg.uniform(3.4, 6.2); S.b('plaster', box((x, y, h / 2), (w, d, h)), rg.random()); 
        for s_ in (-1, 1): S.B['tile'].add([[x - w / 2 - .4, y + s_ * (d / 2 + .4), h - .1], [x + w / 2 + .4, y + s_ * (d / 2 + .4), h - .1], [x + w / 2 + .4, y, h + d * .17], [x - w / 2 - .4, y, h + d * .17]], [[0, 1, 2, 3][::-s_]], rg.random())
    for i in range(60):
        x, y = rg.uniform(-70, 70), rg.uniform(y0 + 5, y0 + 220); 
        if abs(x) < 4: x += 7
        h = rg.uniform(6, 11); cy = rg.random() < .6
        if cy: v, f = lathe([(.05, .5), (.75, 1.5), (.95, h * .35), (.7, h * .7), (.3, h * .92), (.0, h)], 12, (x, y, 0), 1, .06, i)
        else: v, f = lathe([(.0, h * .62), (h * .28, h * .66), (h * .36, h * .74), (h * .26, h * .84), (.0, h * .88)], 14, (x, y, 0), 1, .08, i); S.b('wood', lathe([(.22, 0), (.15, h * .7)], 7, (x, y, 0)))
        v = v + rg.normal(0, .10, v.shape); S.B['green'].add(v, f, rg.random())
    S.B['green'].add([[-900, y0 + 24, -1.5], [900, y0 + 24, -1.5], [2600, 2400, -8], [-2600, 2400, -8]], [[0, 1, 2, 3]], .6)

def sky_tex(kind, W=4096, H=2048):
    p = f'{CACHE}/sky_{kind}.png'
    if os.path.exists(p): return p
    el = (np.arange(H)[::-1] + .5) / H * 180 - 90; e = el[:, None]; az = ((np.arange(W) + .5) / W * 360)[None]; n = lambda c, s, o=5: noise2((H, W), c, s, o)
    if kind == 'morning':
        im = np.stack([np.interp(el, [-90, -1, 0, 6, 18, 45, 90], a) for a in ((.60, .70, .99, .93, .62, .30, .20), (.58, .68, .86, .87, .77, .53, .42), (.55, .64, .66, .78, .88, .82, .74))], -1)[:, None].repeat(W, 1)
        cl = n(420, 1) * .55 + n(150, 2) * .35 + n(46, 3, 3) * .22; cl = cl + .20 * np.exp(-((e - 24) / 14) ** 2); wisp = noise2((H, W), 60, 9, 4); a = smooth(.10, .50, cl)[..., None] * smooth(3, 12, e)[..., None]; sh = smooth(-.3, .5, cv2.warpAffine(cl.astype(np.float32), np.float32([[1, 0, 26], [0, 1, 20]]), (W, H), borderMode=cv2.BORDER_WRAP) - cl + .12)[..., None]
        cc = np.array([1.0, .95, .86]) * (1 - sh) + np.array([.70, .74, .84]) * sh; im = im * (1 - a * .92) + cc * a * .92 + .02 * wisp[..., None]
    else:
        im = np.stack([np.interp(el, [-90, -1, 0, 8, 22, 50, 90], a) for a in ((.30, .52, .86, .60, .30, .15, .10), (.16, .24, .40, .24, .13, .085, .07), (.10, .13, .17, .13, .11, .095, .09))], -1)[:, None].repeat(W, 1)
        c = n(520, 5) * .6 + n(180, 6) * .4 + n(60, 7, 4) * .25; im = im * (1 + .85 * c[..., None]) ; g = np.exp(-(((az - 180 + 180) % 360 - 180) / 60) ** 2 - ((e - 4) / 20) ** 2)[..., None]; im = im + g * np.array([.35, .13, .02]) * (1 + .5 * c[..., None])
    cv2.imwrite(p, (np.clip(im, 0, 1) * 255).astype(np.uint8)[..., ::-1]); return p
def sky(kind, strength=1., amb=None, ambs=.6):
    """camera sees the painted sky; the scene is lit by a smooth version of it."""
    w = bpy.context.scene.world; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); n = bl.N(t); tc = n('TexCoord'); mp = n('Mapping', Vector=tc.outputs['Generated'], Rotation=(0, 0, math.radians(90))); e = n.t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(sky_tex(kind)); n.t.links.new(mp.outputs[0], e.inputs[0]); b = n('Background'); n.t.links.new(e.outputs[0], b.inputs[0]); b.inputs[1].default_value = strength
    b2 = n('Background'); b2.inputs[0].default_value = tuple(amb or (.5, .6, .8)) + (1,); b2.inputs[1].default_value = ambs; lp = n('LightPath'); mx = n('MixShader'); n.t.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); n.t.links.new(b2.outputs[0], mx.inputs[1]); n.t.links.new(b.outputs[0], mx.inputs[2]); o = t.nodes.new('ShaderNodeOutputWorld'); t.links.new(mx.outputs[0], o.inputs[0]); w.cycles.sampling_method = 'NONE' if hasattr(w, 'cycles') else 'NONE'; return b, b2
