"""
POMPEII. One street, built as geometry: polygonal basalt paving with ruts and stepping stones, raised pavements, shop fronts with counters,
painted plaster (every facade gets its own hand-painted texture), tiled roofs, balconies, awnings, stalls, pottery, and Vesuvius beyond the arch.
x across the street, +y north to the mountain, z up. Metres.
"""
import os, math, numpy as np, skia, cv2, bpy
from scipy.spatial import Voronoi
import bl, paint
from geo import noise2
from paths import CACHE, ROOT
from head import srgb2lin, smooth
from person import loft
RW = 2.55                                    # half roadway
PW = 1.25                                    # pavement width
CURB = .28

class Batch:
    """parts gathered into one mesh per material."""
    def __init__(s, name, mat): s.name, s.mat, s.V, s.F, s.R, s.no = name, mat, [], [], [], 0; s.U = []
    def add(s, v, f, rnd=None, uv=None):
        v = np.asarray(v, float); f = np.asarray(f); s.V.append(v); s.F += [tuple(int(a) + s.no for a in q) for q in f]; s.no += len(v); s.R.append(np.full(len(v), np.random.default_rng(s.no).random() if rnd is None else rnd))
        if uv is not None: s.U.append(np.asarray(uv, float).reshape(-1, 2))
    def build(s, smooth_=False, coll=None, bevel=0):
        if not s.V: return None
        v = np.concatenate(s.V); o = bl.mesh(s.name, v, [list(dict.fromkeys(q)) for q in s.F] if not s.U else s.F, uv=np.concatenate(s.U) if s.U else None, mats=s.mat, attrs={'rest': v, 'rnd': np.concatenate(s.R)}, smooth=smooth_, coll=coll)
        if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
        return o

BF = np.array([[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]])
def box(c, s, rz=0, rx=0, ry=0, taper=1.0):
    x, y, z = np.asarray(s) / 2; v = np.array([[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x * taper, -y * taper, z], [x * taper, -y * taper, z], [x * taper, y * taper, z], [-x * taper, y * taper, z]])
    from human import eul
    return v @ eul(rx, ry, rz).T + np.asarray(c), BF
def lathe(prof, n=28, c=(0, 0, 0), k=1., wob=0, seed=0):
    prof = np.asarray(prof, float) * k; an = np.linspace(0, 2 * np.pi, n, endpoint=False); r = np.random.default_rng(seed); w = 1 + wob * np.sin(an * 2 + r.uniform(0, 6)); rg = np.stack([np.stack([p[0] * w * np.cos(an), p[0] * w * np.sin(an), np.full(n, p[1])], 1) for p in prof]); v, f = loft(rg); return v + np.asarray(c), f[:, ::-1]
def tube(path, r, n=8):
    path = np.asarray(path, float); r = np.broadcast_to(r, len(path)); t = np.gradient(path, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; a = np.cross(t, [.13, .21, .97]); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(t, a); an = np.linspace(0, 2 * np.pi, n, endpoint=False)
    return loft(path[:, None] + (a[:, None] * np.cos(an)[None, :, None] + b[:, None] * np.sin(an)[None, :, None]) * r[:, None, None])

# ---------------------------------------------------------------- materials
def mat_painted(name, c1, c2, scale=8., rough=.8, dark=.35, light=1.45, stretch=(1, 1, 1), bump=.3, spec=.25, edge=.5, dist=.004):
    """a painted solid: two tones broken by brush strokes, darker in the corners, dry-brushed on the edges."""
    m, n, out = bl.material(name); r = n.attr('rest', 'Vector'); t, t2, h = paint.sample(n, r, 9. / scale, stretch); a, b_ = srgb2lin(c1), srgb2lin(c2); rn = n.attr('rnd')
    c = n.mix(n.ramp(t, [(.22, 0), (.80, 1)]), a, b_); hs = n('HueSaturation', Color=c); n.set(hs, 'Value', n.math('ADD', .74, n.math('MULTIPLY', rn, .52))); n.set(hs, 'Hue', n.math('ADD', .488, n.math('MULTIPLY', rn, .024))); c = hs.outputs[0]
    c = n.mix(n.ramp(t2, [(.12, .42), (.42, 0)]), c, a * dark); c = n.mix(n.ramp(t2, [(.70, 0), (.95, .35)]), c, np.minimum(b_ * light + .02, 1)); g = n('NewGeometry'); p = g.outputs['Pointiness']; c = n.mix(n.ramp(p, [(.42, .8), (.497, 0)]), c, a * dark * .7); c = n.mix(n.ramp(p, [(.51, 0), (.60, edge)]), c, np.minimum(b_ * light + .02, 1))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=rough); b.inputs['Specular IOR Level'].default_value = spec
    if bump: n.set(b, 'Normal', n('Bump', Height=h, Strength=min(1, bump * 1.6), Distance=dist * 2.5))
    bl.output(n, out, b, (a + b_) * .45); return m
def mat_image(name, path, rough=.88, bump=.35):
    flat = srgb2lin(cv2.resize(cv2.imread(path), (1, 1), interpolation=cv2.INTER_AREA)[0, 0, ::-1] / 255.)
    m, n, out = bl.material(name); im = n.image(path, n('UVMap').outputs[0], ext='EXTEND'); b = n('BsdfPrincipled', Base_Color=im.outputs[0], Roughness=rough); b.inputs['Specular IOR Level'].default_value = .15; bw = n.t.nodes.new('ShaderNodeRGBToBW'); n.t.links.new(im.outputs[0], bw.inputs[0]); n.set(b, 'Normal', n('Bump', Height=bw.outputs[0], Strength=bump, Distance=.012)); bl.output(n, out, b, flat); return m

class Mats:
    def __init__(s):
        P = mat_painted; s.basalt = P('basalt', (.30, .30, .32), (.44, .42, .42), 5, .62, bump=.25, spec=.4, edge=.7, dist=.003); s.earth = P('earth', (.36, .30, .23), (.50, .42, .32), 6, .95, bump=.5); s.tufa = P('tufa', (.62, .55, .44), (.78, .71, .58), 5, .85, bump=.5, dist=.008); s.marble = P('marble', (.78, .74, .68), (.90, .87, .81), 3, .5, dark=.55, bump=.15)
        s.wood = P('wood', (.30, .19, .11), (.46, .31, .19), 7, .75, stretch=(1, 1, 7), bump=.5); s.woodx = P('woodx', (.33, .21, .12), (.50, .35, .21), 7, .75, stretch=(1, 9, 9), bump=.5); s.woody = P('woody', (.33, .21, .12), (.50, .35, .21), 7, .75, stretch=(9, 1, 9), bump=.5)
        s.tile = P('tile', (.56, .27, .17), (.74, .42, .28), 4, .85, bump=.4); s.clay = P('clay', (.60, .33, .20), (.76, .48, .32), 14, .7, bump=.25, edge=.4, dist=.002); s.sigil = P('sigil', (.55, .16, .09), (.68, .24, .14), 20, .30, spec=.5, bump=.02, dist=.0006); s.dark = P('dark', (.07, .05, .04), (.12, .09, .07), 3, .95, bump=.1)
        s.bronze = P('bronze', (.32, .22, .10), (.50, .37, .18), 20, .38, spec=.6, bump=.1); s.bread = P('bread', (.62, .36, .15), (.82, .57, .29), 26, .8, dark=.45, bump=.3, dist=.0015); s.wicker = P('wicker', (.50, .35, .18), (.74, .57, .33), 40, .8, bump=.2, dist=.001)
        s.apple = P('apple', (.62, .10, .06), (.80, .42, .12), 9, .32, spec=.5, bump=.05); s.fig = P('fig', (.17, .09, .18), (.33, .17, .28), 16, .5, bump=.1); s.pomeg = P('pomeg', (.60, .14, .10), (.78, .30, .16), 10, .4, bump=.1); s.lemon = P('pear', (.68, .62, .20), (.82, .74, .32), 12, .45, bump=.1); s.grape = P('grape', (.22, .08, .22), (.40, .16, .34), 12, .3, spec=.5, bump=.05); s.green = P('green', (.16, .25, .08), (.30, .40, .15), 12, .6, bump=.2); s.plaster = P('plaster', (.74, .66, .54), (.86, .79, .67), 2.5, .92, bump=.3)

# ---------------------------------------------------------------- painted facades
SCHEMES = [dict(dado=(.55, .13, .09), wall=(.90, .83, .70), band=(.93, .78, .42)), dict(dado=(.16, .13, .13), wall=(.86, .64, .28), band=(.62, .14, .10)), dict(dado=(.60, .17, .10), wall=(.80, .32, .19), band=(.93, .84, .66)), dict(dado=(.72, .48, .18), wall=(.92, .87, .76), band=(.55, .13, .10)), dict(dado=(.20, .26, .27), wall=(.62, .72, .70), band=(.90, .82, .64)), dict(dado=(.50, .12, .10), wall=(.87, .73, .55), band=(.24, .30, .28))]
DIPINTI = ['C·IVLIVM·POLYBIVM', 'AED·OVF', 'HELVIVM·SABINVM', 'M·HOLCONIVM·II·VIR', 'VICINI·ROGANT', 'POMARI·VNIVERSI', 'SALVE·LVCRVM', 'CN·HELVIVM·AED', 'PISTORES·ROG', 'FELICITAS']
def facade_tex(i, W, H, sch, holes, sign=True, ppm=190, dado=1.35):
    p = f'{CACHE}/facade_{i}.png'
    if os.path.exists(p): return p
    rg = np.random.default_rng(100 + i); w, h = int(W * ppm), int(H * ppm); S = SCHEMES[sch]; n1, n2, n3 = noise2((h, w), ppm * 1.8, 5 * i, 4), noise2((h, w), ppm * .35, 5 * i + 1, 3), noise2((h, w), ppm * .06, 5 * i + 2, 2)
    zz = (H - np.arange(h) / ppm)[:, None] + .02 * n2; wall, da, band = [np.array(S[k], np.float32) for k in ('wall', 'dado', 'band')]; im = np.where((zz < dado)[..., None], da, wall).astype(np.float32)
    im = np.where(((zz > dado) & (zz < dado + .07))[..., None], band, im); im = np.where(((zz > dado + .10) & (zz < dado + .125))[..., None], da * .8, im)
    im *= (1 + .10 * n1 + .07 * n2 + .05 * n3)[..., None]; dirt = np.clip(smooth(.5, 0., zz) * .75 + .35 * smooth(.25, .75, n1 + .5 * n2), 0, 1)[..., None]; im = im * (1 - dirt * .5) + np.array([.42, .34, .25]) * dirt * .5
    fade = smooth(.15, .55, n1 * .6 + n2 * .7)[..., None] * .45; im = im * (1 - fade) + (np.array([.88, .82, .71]) * (1 + .05 * n3[..., None])) * fade
    im = (np.clip(im, 0, 1) * 255).astype(np.uint8); rgba = np.dstack([im, np.full((h, w), 255, np.uint8)]).copy(); sf = skia.Surface.MakeRasterN32Premul(w, h); cv = sf.getCanvas(); cv.drawImage(skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType), 0, 0)
    X = lambda x: float(x * ppm); Y = lambda z: float((H - z) * ppm); P = lambda c, a, lw=1, blur=0, st=True: _pen(c, a, lw, blur, st)
    for _ in range(int(W * H * 95)):                                      # brush work
        x, y = rg.uniform(0, w), rg.uniform(0, h); c = im[int(y), int(x)] / 255. * rg.uniform(.86, 1.13); a = rg.normal(0, .35) + (np.pi / 2 if rg.random() < .35 else 0); l = rg.uniform(.04, .20) * ppm; cv.drawLine(x, y, float(x + np.cos(a) * l), float(y + np.sin(a) * l), P(np.clip(c, 0, 1), rg.uniform(.15, .45), rg.uniform(.010, .035) * ppm))
    if sign:                                                             # panel frames and painted notices
        x = rg.uniform(.2, .5)
        while x < W - .8:
            pw = rg.uniform(1.0, 1.7)
            if not any(x < b + .1 and x + pw > a - .1 for a, b, *_ in holes) and x + pw < W - .15: cv.drawRect(skia.Rect.MakeLTRB(X(x), Y(dado - .12), X(x + pw), Y(.42)), P(S['band'], .55, .016 * ppm)); cv.drawRect(skia.Rect.MakeLTRB(X(x + .05), Y(dado - .17), X(x + pw - .05), Y(.47)), P(S['band'], .35, .007 * ppm))
            x += pw + rg.uniform(.1, .5)
        tf = skia.Typeface.MakeFromFile(f'{ROOT}/assets/Cinzel-VF.ttf')
        for _ in range(3):
            t = DIPINTI[rg.integers(len(DIPINTI))]; fs = rg.uniform(.15, .27); f = skia.Font(tf, fs * ppm); f.setScaleX(.72); tw = f.measureText(t) / ppm
            for _t in range(12):
                x = rg.uniform(.15, max(.2, W - tw - .15)); z = rg.uniform(dado + .22, dado + 1.0)
                if x + tw < W - .1 and not any(x < b + .05 and x + tw > a - .05 and z < d_ + .1 for a, b, c_, d_, *_ in holes): cv.save(); cv.translate(X(x), Y(z)); cv.rotate(float(rg.normal(0, .8))); cv.drawString(t, 0, 0, f, P((.56, .10, .07), rg.uniform(.55, .85), 1, .004 * ppm, False)); cv.restore(); holes = list(holes) + [(x, x + tw, z, z + fs)]; break
    for _ in range(int(W * 1.6)):                                          # fallen plaster shows stone and brick
        if rg.random() < .55:
            cx, cz = rg.uniform(0, W), rg.choice([rg.uniform(0, .7), rg.uniform(.2, H)]); r = rg.uniform(.10, .38); an = np.linspace(0, 2 * np.pi, 22, endpoint=False); rr = r * (1 + .45 * np.sin(an * 3 + rg.uniform(0, 6)) * rg.random() + rg.normal(0, .13, 22)); path = skia.Path(); path.addPoly([skia.Point(X(cx + a * 1.35 * np.cos(b)), Y(cz + a * .8 * np.sin(b))) for a, b in zip(rr, an)], True)
            cv.save(); cv.clipPath(path, True); cv.drawPath(path, P((.52, .40, .30), 1, 1, 0, False)); z = cz - .5
            while z < cz + .5:
                x = cx - .7 + rg.uniform(0, .1); hh = rg.choice([.045, .06])
                while x < cx + .7: l = rg.uniform(.10, .22); c = np.array([.60, .31, .20]) * rg.uniform(.7, 1.2) if rg.random() < .7 else np.array([.58, .52, .42]) * rg.uniform(.8, 1.15); cv.drawRoundRect(skia.Rect.MakeXYWH(X(x), Y(z), X(l - .012), X(hh - .010)), 3, 3, P(np.clip(c, 0, 1), 1, 1, 0, False)); x += l
                z += hh
            cv.restore(); cv.drawPath(path, P((.20, .14, .10), .75, .010 * ppm, .004 * ppm)); 
    for _ in range(int(W * 1.8)):                                          # cracks
        x, z = rg.uniform(0, W), rg.uniform(.4, H); a = rg.uniform(0, 6.28); path = skia.Path(); path.moveTo(X(x), Y(z))
        for _k in range(rg.integers(6, 18)): a += rg.normal(0, .5); x += np.cos(a) * .06; z += np.sin(a) * .06; path.lineTo(X(x), Y(z))
        cv.drawPath(path, P((.17, .12, .09), rg.uniform(.3, .65), rg.uniform(.004, .009) * ppm))
    for a, b, c_, d_, *_ in holes[:6]:                                      # rain streaks under sills
        for _k in range(7): x = rg.uniform(a, b); l = rg.uniform(.2, .8); cv.drawLine(X(x), Y(c_), X(x), Y(c_ - l), P((.25, .19, .14), .14, rg.uniform(.01, .05) * ppm, .01 * ppm))
    cv2.imwrite(p, sf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType)[..., :3]); return p
def _pen(c, a, lw, blur, st):
    p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style if st else skia.Paint.kFill_Style, StrokeCap=skia.Paint.kRound_Cap, StrokeWidth=float(lw), Color4f=skia.Color4f(*[float(q) for q in c[:3]], float(a)))
    if blur: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, float(blur)))
    return p

# ---------------------------------------------------------------- the street
class Street:
    def __init__(s, y0=-13, y1=34, coll=None, seed=3, density=1.0):
        s.M = M = Mats(); s.coll = coll; s.y0, s.y1 = y0, y1; s.B = {k: Batch(k, getattr(M, k)) for k in vars(M)}; s.rg = np.random.default_rng(seed); s.awn = []; s.dyn = []
        s.paving(); s.pavements()
        y = {-1: y0, 1: y0}; i = 0; s.houses = []
        plan = {-1: [('shop', 5.4, 0), ('house', 4.6, 1), ('shop', 5.8, 3), ('shop', 5.0, 2), ('house', 5.2, 5), ('shop', 5.4, 0), ('house', 4.8, 4), ('shop', 5.4, 1), ('house', 6, 3)], 1: [('house', 4.4, 3), ('shop', 5.6, 2), ('shop', 5.2, 5), ('house', 5.0, 0), ('shop', 5.8, 1), ('house', 4.6, 4), ('shop', 5.2, 3), ('house', 5.4, 2), ('shop', 5.6, 0)]}
        for sd in (-1, 1):
            for kind, w, sch in plan[sd]:
                if y[sd] > y1: break
                s.house(i, sd, y[sd], w, kind, sch); y[sd] += w + .04; i += 1
        s.yend = min(y.values())
    def b(s, m, vf, rnd=None): s.B[m].add(*vf, rnd=rnd)
    def paving(s):
        rg = np.random.default_rng(7); L = s.y1 + 26 - s.y0; n = int(L * 2 * RW / .30); p = np.stack([rg.uniform(-RW, RW, n), rg.uniform(s.y0 - 3, s.y1 + 23, n)], 1)
        for _ in range(7):
            q = np.concatenate([p, p * [-1, 1] + [2 * RW, 0], p * [-1, 1] - [2 * RW, 0]]); vo = Voronoi(q); c = p.copy()
            for i in range(n):
                r = vo.regions[vo.point_region[i]]
                if -1 not in r and len(r): c[i] = np.clip(vo.vertices[r].mean(0), [-RW, s.y0 - 3], [RW, s.y1 + 23])
            p = p + (c - p) * .7
        q = np.concatenate([p, p * [-1, 1] + [2 * RW, 0], p * [-1, 1] - [2 * RW, 0]]); vo = Voronoi(q)
        def hgt(x, y): return -.035 * (x / RW) ** 2 - .022 * np.exp(-((abs(x) - .78) / .10) ** 2)
        for i in range(n):
            r = vo.regions[vo.point_region[i]]
            if -1 in r or len(r) < 3: continue
            P = vo.vertices[r]; c = P.mean(0); a = np.arctan2(*(P - c).T[::-1]); P = P[np.argsort(a)]
            if np.ptp(P[:, 0]) > 1.6 or np.ptp(P[:, 1]) > 1.6: continue
            P = np.concatenate([P * (1 - t) + np.roll(P, -1, 0) * t for t in (0.,)]); m = len(P); t = np.linspace(0, 1, 3, endpoint=False); D = np.concatenate([P[j] * (1 - t[:, None]) + P[(j + 1) % m] * t[:, None] for j in range(m)]); D = D * .5 + (np.roll(D, 1, 0) + np.roll(D, -1, 0)) * .25; h0 = rg.normal(0, .007); d = D - c; rad = np.linalg.norm(d, axis=1, keepdims=True)
            rings = [np.column_stack([c + d * (1 - .012 / rad), np.full(len(D), -.09)]), np.column_stack([c + d * (1 - .014 / rad), hgt(D[:, 0], 0) + h0 - .030]), np.column_stack([c + d * (1 - .030 / rad), hgt(D[:, 0], 0) + h0 - .008]), np.column_stack([c + d * (1 - .070 / rad), hgt(D[:, 0], 0) + h0]), np.column_stack([c + d * .45, hgt((c + d * .45)[:, 0], 0) + h0 + .004]), np.column_stack([c + d * .02, hgt((c + d * .02)[:, 0], 0) + h0 + .006])]
            v, f = loft(np.array(rings)); s.B['basalt'].add(v, f)
        s.B['earth'].add([[-RW - .1, s.y0 - 3, -.055], [RW + .1, s.y0 - 3, -.055], [RW + .1, s.y1 + 24, -.055], [-RW - .1, s.y1 + 24, -.055]], [[0, 1, 2, 3]], .4)
        for yy in (7.6, 21.5):                                                      # stepping stones
            for x in (-1.55, 0, 1.55): an = np.linspace(0, 2 * np.pi, 22, endpoint=False); e = np.stack([np.sign(np.cos(an)) * abs(np.cos(an)) ** .6 * .30, np.sign(np.sin(an)) * abs(np.sin(an)) ** .6 * .52], 1); s.B['basalt'].add(*loft(np.array([np.column_stack([e * k_ + [x, yy], np.full(22, z)]) for k_, z in ((1.02, -.08), (1.02, .15), (.98, .205), (.90, .225), (.4, .232), (.02, .234))])), .75)
    def pavements(s):
        rg = np.random.default_rng(9)
        for sd in (-1, 1):
            y = s.y0 - 3
            while y < s.y1 + 23: l = rg.uniform(.55, 1.25); s.b('tufa', box((sd * (RW + .16 + rg.normal(0, .008)), y + l / 2, CURB / 2 - .06 + rg.normal(0, .006)), (.30, l - .018, CURB + .12), rg.normal(0, .5))); y += l
            nx, ny = 8, int((s.y1 + 26 - s.y0) / .3); X, Y = np.meshgrid(np.linspace(RW + .29, RW + PW + .5, nx), np.linspace(s.y0 - 3, s.y1 + 23, ny), indexing='ij'); Z = CURB - .012 + rg.normal(0, .006, X.shape); q = np.arange(nx * ny).reshape(nx, ny); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); s.B['earth'].add(np.stack([sd * X, Y, Z], -1).reshape(-1, 3), f if sd > 0 else f[:, ::-1], .85)
    def house(s, i, sd, y, w, kind, sch):
        rg = np.random.default_rng(40 + i); H = rg.uniform(5.9, 7.4) if rg.random() < .7 else rg.uniform(4.2, 4.8); x0 = sd * (RW + PW); D = .34; holes = []; two = H > 5.4
        if kind == 'shop': a = rg.uniform(.45, .8); holes.append((a, a + rg.uniform(2.5, 3.0), .0, 2.75, 'shop')); (w - holes[0][1] > 1.35) and holes.append((holes[0][1] + .35, holes[0][1] + 1.2, 0, 2.25, 'door'))
        else: a = w / 2 - .65 + rg.uniform(-.5, .5); holes.append((a, a + 1.3, 0, 2.85, 'door')); holes.append((a - 1.05, a - .55, 1.75, 2.35, 'win')) if a > 1.3 else None
        if two:
            for q in np.arange(.8, w - .9, rg.uniform(1.5, 2.0)): holes.append((q, q + .62, 4.0, 4.95, 'win'))
        z0 = CURB - .02; tex = facade_tex(i, w, H, sch, [h for h in holes]); mt = mat_image(f'fac{i}', tex); xs = np.unique(np.round(np.concatenate([np.arange(0, w, .42), [w]] + [[h[0], h[1]] for h in holes]), 4)); zs = np.unique(np.round(np.concatenate([np.arange(0, H, .42), [H]] + [[h[2], h[3]] for h in holes]), 4)); xs = xs[np.r_[True, np.diff(xs) > 1e-3]]; zs = zs[np.r_[True, np.diff(zs) > 1e-3]]
        V, F, U = [], [], []; bmp = lambda u, z: .012 * np.sin(u * 2.1 + i) * np.sin(z * 1.7 + i * 2) + .006 * np.sin(u * 5.3 + z * 4.1)
        G = np.array([[[x0 - sd * 0 + sd * -bmp(a, z) * 1, y + a, z + z0] for z in zs] for a in xs]); q = np.arange(len(xs) * len(zs)).reshape(len(xs), len(zs))
        for a in range(len(xs) - 1):
            for c in range(len(zs) - 1):
                mx, mz = (xs[a] + xs[a + 1]) / 2, (zs[c] + zs[c + 1]) / 2
                if any(h[0] < mx < h[1] and h[2] < mz < h[3] for h in holes): continue
                fq = [q[a, c], q[a + 1, c], q[a + 1, c + 1], q[a, c + 1]]; uq = [(xs[a], zs[c]), (xs[a + 1], zs[c]), (xs[a + 1], zs[c + 1]), (xs[a], zs[c + 1])]
                if sd > 0: fq = fq[::-1]; uq = uq[::-1]
                F.append(fq); U += [(m if sd < 0 else w - m, n) for m, n in uq] if False else [(m, n) for m, n in uq]
        o = bl.mesh(f'house{i}', G.reshape(-1, 3), np.array(F), uv=np.array(U) / [w, H], mats=mt, coll=s.coll)
        s.b('plaster', box((x0 + sd * 2.5, y + .02, H / 2 + z0), (4.9, .06, H)), .5); s.b('plaster', box((x0 + sd * 2.5, y + w - .02, H / 2 + z0), (4.9, .06, H)), .5)
        for a, b, c, d, k in holes:                                                 # reveals, frames, what is behind
            cx = x0 + sd * D / 2; 
            for q, hh in ((a, 1), (b, 1)): s.b('plaster', box((cx + sd * .01, y + q + (.015 if q == a else -.015), (c + d) / 2 + z0), (D, .03, d - c)), .42)
            s.b('woody', box((x0 + sd * .10, y + (a + b) / 2, d + z0 - .07), (.32, b - a + .34, .15)), rg.random())
            if k == 'win': s.b('dark', box((x0 + sd * (D + .1), y + (a + b) / 2, (c + d) / 2 + z0), (.02, b - a, d - c)), .3); s.b('tufa', box((x0 - sd * .03, y + (a + b) / 2, c + z0 - .03), (.22, b - a + .16, .07))); [s.b('wood', box((x0 + sd * .14, y + a + (b - a) * t, (c + d) / 2 + z0), (.03, .03, d - c))) for t in (.25, .5, .75)]; s.b('woody', box((x0 + sd * .15, y + (a + b) / 2, (c + d) / 2 + z0), (.03, b - a, .03)))
            elif k == 'door':
                nb = 6; [s.b('wood', box((x0 + sd * (D - .04), y + a + (b - a) * (t + .5) / nb, (c + d) / 2 + z0 - .06), (.05, (b - a) / nb - .008, d - c - .12)), rg.random()) for t in range(nb)]; [s.b('woody', box((x0 + sd * (D - .085), y + (a + b) / 2, c + z0 + h_), (.04, b - a - .05, .12))) for h_ in (.35, 1.15, 2.0)]; [s.b('bronze', box((x0 + sd * (D - .11), y + a + (b - a) * u, c + z0 + h_), (.03, .035, .035), 45)) for u in (.12, .37, .63, .88) for h_ in (.35, 1.15, 2.0)]
                if b - a > 1.1: [s.b('tufa', (lambda vf: vf)(lathe([(.16, 0), (.16, .10), (.125, .14), (.12, 2.45), (.15, 2.52), (.17, 2.60), (.17, 2.72)], 18, (x0 - sd * .10, y + q, z0)))) for q in (a - .17, b + .17)]; s.b('tufa', box((x0 - sd * .10, y + (a + b) / 2, z0 + 2.80), (.42, b - a + .8, .18))); s.b('tufa', box((x0 - sd * .13, y + (a + b) / 2, z0 + 2.93), (.52, b - a + .95, .08)))
            else: s.shop(sd, x0, y + a, y + b, z0, rg)
        # roof: eaves, rafters, tiles
        ov = .62; zr = H + z0; s.b('woody', box((x0 - sd * .03, y + w / 2, zr + .02), (.16, w, .14)), .4)
        for q in np.arange(.2, w, .55): s.b('woodx', box((x0 - sd * (ov / 2 - .1), y + q, zr + .06), (ov + .3, .08, .10), 0, 0, sd * 14), rg.random())
        sl = math.tan(math.radians(15)); xa, xb = x0 - sd * ov, x0 + sd * 2.6
        for q in np.arange(.13, w, .27):
            n = 8
            for t in range(n):
                xm = xa + (xb - xa) * (t + .5) / n; zm = zr + .10 + abs(xm - x0 + sd * ov) * sl - ov * sl + ov * sl * .0; ln = abs(xb - xa) / n + .05; s.b('tile', box((xm, y + q, zm), (ln, .25, .022), 0, 0, -sd * 15), rg.random())
                an = np.linspace(0, np.pi, 6); rg_ = np.array([np.column_stack([np.full(6, 0.), np.cos(an) * r_, np.sin(an) * r_ * .85]) for r_ in (.062, .050)]); u0, u1 = xm - sd * ln / 2, xm + sd * ln / 2; z_ = lambda x_: zr + .11 + abs(x_ - xa) * sl; A = rg_[0] + [u0, y + q + .135, z_(u0)]; B_ = rg_[1] + [u1, y + q + .135, z_(u1)]; s.B['tile'].add(*loft(np.array([A, B_]), close=False), rg.random())
                if t == 0: s.B['tile'].add(np.vstack([A, [[u0, y + q + .135, z_(u0)]]]), [[j, j + 1, 6, 6] for j in range(5)], rg.random())
        if two and rg.random() < .5 and kind == 'house': s.balcony(sd, x0, y + .5, y + w - .5, 3.45 + z0, rg)
        if kind == 'shop': s.awning(sd, x0, y + holes[0][0] - .25, y + holes[0][1] + .25, 3.05 + z0, rg, i)
        s.houses.append((sd, y, w, H, kind, holes))
    def balcony(s, sd, x0, ya, yb, z, rg):
        for q in np.linspace(ya + .1, yb - .1, max(3, int((yb - ya) / .7))): s.b('woodx', box((x0 - sd * .45, q, z), (1.1, .10, .14))); s.b('wood', box((x0 - sd * .92, q, z + .55), (.06, .06, 1.0)))
        for t in range(5): s.b('woody', box((x0 - sd * (.08 + .2 * t), (ya + yb) / 2, z + .09), (.19, yb - ya, .04)), rg.random())
        for h_ in (.35, .7, 1.05): s.b('woody', box((x0 - sd * .92, (ya + yb) / 2, z + h_), (.045, yb - ya, .05)))
        for q in np.arange(ya + .4, yb - .3, .9): s.b('clay', lathe([(.05, 0), (.10, .01), (.13, .12), (.12, .2), (.135, .21), (.11, .2)], 16, (x0 - sd * .80, q, z + .11))); s.plant((x0 - sd * .80, q, z + .30), .22, rg)
    def plant(s, c, r, rg):
        for _ in range(46): d = rg.normal(0, 1, 3); d[2] = abs(d[2]) * .8; d /= np.linalg.norm(d); p = np.asarray(c) + d * r * rg.uniform(.4, 1); t = np.cross(d, rg.normal(0, 1, 3)); t /= np.linalg.norm(t); l = rg.uniform(.05, .10); s.B['green'].add([p, p + d * l * .5 + t * l * .22, p + d * l, p + d * l * .5 - t * l * .22], [[0, 1, 2, 3]], rg.random())
    def shop(s, sd, x0, ya, yb, z0, rg):
        yc = (ya + yb) / 2; s.b('dark', box((x0 + sd * 2.4, yc, z0 + 1.5), (.05, yb - ya + .9, 3.2)), .5); [s.b('dark', box((x0 + sd * 1.4, yc + q * ((yb - ya) / 2 + .42), z0 + 1.5), (2.2, .05, 3.2)), .6) for q in (-1, 1)]; s.b('dark', box((x0 + sd * 1.3, yc, z0 + 2.95), (2.6, yb - ya + .9, .05)), .4); s.b('earth', box((x0 + sd * 1.3, yc, z0 + .0), (2.6, yb - ya + .9, .04)), .3)
        l = yb - ya; k = .62; s.b('plaster', box((x0 + sd * .30, ya + l * k / 2 + .05, z0 + .46), (.62, l * k, .92)), .9); s.b('marble', box((x0 + sd * .28, ya + l * k / 2 + .05, z0 + .945), (.72, l * k + .06, .05)), .6)
        for q in np.linspace(ya + .4, ya + l * k - .3, 3): s.b('clay', lathe([(.17, 0), (.20, .015), (.17, .03), (.13, .02), (.12, -.1)], 24, (x0 + sd * .28, q, z0 + .97)))
        for h_ in (1.25, 1.85): s.b('woody', box((x0 + sd * 2.2, (ya + yb) / 2, z0 + h_), (.36, l + .8, .05))); [s.b('clay', lathe(AMPH2 if rg.random() < .5 else JUG, 14, (x0 + sd * 2.15, q, z0 + h_ + .03), rg.uniform(.28, .40)), rg.random()) for q in np.arange(ya - .1, yb, .27)]
        for j in range(4): s.b('wicker', lathe([(.0, 0), (.09, 0), (.12, .10), (.125, .12), (.10, .11)], 14, (x0 + sd * .25, yb - .25 - j * .3, z0 + 2.45 - .1 * (j % 2)), 1.0))
    def awning(s, sd, x0, ya, yb, z, rg, i):
        cols = [((.86, .77, .60), (.60, .15, .10)), ((.88, .80, .64), (.20, .33, .38)), ((.78, .50, .18), (.88, .80, .62)), ((.88, .82, .70), (.45, .30, .16))][i % 4]; m, n, out = bl.material(f'awn{i}'); u = n.attr('ru'); t = paint.sample(n, n.attr('rest', 'Vector'), 1.2)[1]; st = n.math('GREATER_THAN', n.math('SINE', n.math('MULTIPLY', u, 26.)), .25); c = n.mix(st, srgb2lin(cols[0]), srgb2lin(cols[1])); c = n.mix(n.ramp(t, [(.10, .5), (.5, 0)]), c, srgb2lin(np.array(cols[0]) * .5)); d = n('BsdfDiffuse', Color=c); tr = n('BsdfTranslucent', Color=c); mx = n('MixShader', Fac=.42); n.t.links.new(d.outputs[0], mx.inputs[1]); n.t.links.new(tr.outputs[0], mx.inputs[2]); n.t.links.new(mx.outputs[0], out.inputs[0])
        nu, nv = 34, 20; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); dep = rg.uniform(1.02, 1.12); q = np.arange(nu * nv).reshape(nu, nv); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4)
        A = dict(sd=sd, x0=x0, ya=ya, yb=yb, z=z, dep=dep, U=U, V=V, ph=rg.uniform(0, 6), drop=rg.uniform(.45, .65)); v = s.awn_shape(A, 0, .15); A['o'] = bl.mesh(f'awning{i}', v, f, mats=m, attrs={'ru': U.ravel() * (yb - ya) / 3.2, 'rest': v}, coll=s.coll); so = A['o'].modifiers.new('s', 'SOLIDIFY'); so.thickness = .006; s.awn.append(A)
        for q_ in (ya, yb): e = np.array([x0 - sd * dep, q_, z - A['drop']]); s.b('wood', box((e[0], q_, (e[2] + CURB) / 2 - .02), (.055, .055, e[2] - CURB + .05)), rg.random())
        s.b('woody', box((x0 - sd * dep, (ya + yb) / 2, z - A['drop']), (.05, yb - ya + .1, .05)))
    def awn_shape(s, A, t, wind):
        U, V = A['U'], A['V']; y = A['ya'] + U * (A['yb'] - A['ya']); fl = 1 / .80; W = np.clip(V * fl, 0, 1); hang = np.clip((V - .80) / .20, 0, 1); sag = np.sin(np.pi * U) * np.sin(np.pi * W); ph = A['ph']
        b = np.sin(U * 7 - t * 9 + ph + W * 3) * .5 + np.sin(U * 13 + t * 13.7 + ph * 2 - W * 5) * .3 + np.sin(W * 6 - t * 11 + ph) * .45; z = A['z'] - A['drop'] * W - .10 * sag * (1 - wind * .6) + wind * .20 * b * np.sin(np.pi * U) ** .5 * np.sin(np.pi * W) ** .6 + wind * .14 * sag
        sc = .035 * np.abs(np.sin(U * np.pi * 7)); hl = .24 * hang; an = wind * (1.1 * np.sin(t * 10 + U * 9 + ph) + .8 * np.sin(t * 17 + U * 21)) + .10 * np.sin(t * 1.7 + U * 5) ; z = z - hl * np.cos(an) - hang * sc; x = A['x0'] - A['sd'] * (A['dep'] * W + hl * np.sin(an)); return np.stack([x, y, z], -1).reshape(-1, 3)
    def animate(s, t, wind):
        for A in s.awn: bl.update(A['o'], s.awn_shape(A, t, wind))
    def finish(s):
        s.O = {}
        for k, b in s.B.items(): s.O[k] = b.build(smooth_=k in ('basalt', 'clay', 'sigil', 'bronze', 'bread', 'apple', 'fig', 'pomeg', 'lemon', 'grape', 'marble'), coll=s.coll, bevel=0)
AMPH = [(.02, 0), (.05, .02), (.07, .12), (.16, .42), (.20, .68), (.19, .82), (.12, .93), (.065, .98), (.055, 1.14), (.075, 1.17), (.08, 1.21), (.05, 1.20), (.045, 1.1)]
AMPH2 = [(.02, 0), (.10, .02), (.22, .25), (.26, .5), (.22, .72), (.12, .86), (.08, .92), (.08, 1.0), (.11, 1.03), (.07, 1.02)]
JUG = [(.02, 0), (.16, 0), (.18, .03), (.27, .28), (.26, .48), (.16, .68), (.11, .76), (.12, .92), (.15, .97), (.11, .95)]
CUP = [(.0, .004), (.022, .004), (.024, .0), (.026, .003), (.020, .010), (.020, .013), (.036, .022), (.043, .040), (.045, .062), (.047, .072), (.0455, .0735), (.0435, .072), (.0415, .060), (.039, .040), (.030, .024), (.0, .020)]
