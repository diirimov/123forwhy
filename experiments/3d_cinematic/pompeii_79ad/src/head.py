"""
HEADS. The skin is painted: a 4K canvas wrapped round the head, painted with strokes (skin zones, brush work, freckles, stubble,
creases, lips) in the manner of the 8c873fc portrait study, but laid on real anatomy and lit by a path tracer. Brows, lashes,
hair and sweat are separate geometry glued to the deforming surface.
"""
import os, numpy as np, skia, cv2, bpy
import bl
from human import Human, base, eul, rot, NBODY, expand
from geo import subdivide, normals, tris, raster, interp, noise2, Attach
from paths import CACHE, MPFB
from scipy.spatial import cKDTree
import scipy.ndimage as ndi

MM = .001
def srgb2lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def smooth(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

def grp(g): b = base(); return np.unique(b['f'][b['g'] == g])

def masks():
    """lips / eyelids masks of the base mesh, per base vertex."""
    b = base(); uv = np.zeros((len(b['v']), 2)); uv[b['f'].ravel()] = b['vt'][b['fuv'].ravel()]; out = {}
    for k in ('lips', 'eyelids', 'ears', 'inside-mouth'):
        im = cv2.imread(f'{MPFB}/textures/mpfb_{k}.jpg', 0); h, w = im.shape
        im = cv2.GaussianBlur(im, (0, 0), w / 400); x = np.clip((uv[:, 0] * w).astype(int), 0, w - 1); y = np.clip(((1 - uv[:, 1]) * h).astype(int), 0, h - 1); out[k] = im[y, x] / 255.
    return out

class Head:
    def __init__(s, hum, look, level=2, cut=None):
        s.h, s.look, s.level = hum, look, level; b = base(); r = hum.rest
        s.eyeC = {}; s.eyeR = {}
        for k in 'lr':
            p = r[grp(f'helper-{k}-eye')]; s.eyeC[k] = np.array([(p[:, 0].min() + p[:, 0].max()) / 2, p[:, 1].max() - (np.ptp(p[:, 0]) / 2) * 1.0, (p[:, 2].min() + p[:, 2].max()) / 2]); s.eyeR[k] = np.ptp(p[:, 0]) / 2
        s.neck = hum.head[hum.ix['neck01']]; s.U = np.linalg.norm(s.eyeC['l'] - s.eyeC['r']) / .058     # size of this head against the adult default
        body = b['f'][b['g'] == 'body']; c = r[body].mean(1)
        s.cut = (s.neck[2] - .075 * s.U) if cut is None else cut
        s.sel = (c[:, 2] > s.cut) & (abs(c[:, 0]) < .17 * s.U)
        s.F0 = body[s.sel]; s.S, s.F = subdivide(s.F0, len(b['v']), level); s.T = tris(s.F)
        s.rest = s.S @ r; s.N = normals(s.rest, s.F)
        s.yc = hum.head[hum.ix['head']][1] - .012 * s.U; s.z0, s.z1 = s.rest[:, 2].min(), s.rest[:, 2].max()
        m = masks(); s.mask = {k: s.S @ np.concatenate([v, np.zeros(len(b['v']) - len(v))]) if len(v) < len(b['v']) else s.S @ v for k, v in m.items()}
        s._landmarks()

    # ------------------------------------------------------------ canvas mapping
    def uv(s, p):
        th = np.arctan2(p[..., 0], -(p[..., 1] - s.yc)); return np.stack([.5 + th / (2 * np.pi), (p[..., 2] - s.z0) / (s.z1 - s.z0)], -1)
    def _landmarks(s):
        v = s.rest; f = (s.N[:, 1] < -.15)
        W = 900; s.fx = .1 * s.U; zc = s.eyeC['l'][2]; s.fz0 = zc - .16 * s.U; s.fk = W / (2 * s.fx)
        px = np.stack([(v[:, 0] + s.fx) * s.fk, (v[:, 2] - s.fz0) * s.fk], 1); H = int(.30 * s.U * s.fk)
        ti, bc = raster(px, s.T, -v[:, 1], W, H); s.fy = interp(v[:, 1], s.T, ti, bc, 9.); s.fy = np.where(s.fy > 8, ndi.minimum_filter(s.fy, 9), s.fy); s.fy = np.where(s.fy > 8, v[:, 1].mean(), s.fy); op = ndi.minimum_filter(s.fy, 15); s.fy = np.where(s.fy > op + .006 * s.U, op, s.fy).astype(np.float32)
        lip = s.mask['lips'] > .5; L = v[lip & f]; s.mouthL = L[L[:, 0].argmax()]; s.mouthR = L[L[:, 0].argmin()]; s.mouthC = np.array([0, L[:, 1].min(), (s.mouthL[2] + s.mouthR[2]) / 2])
        s.lipT, s.lipB = L[:, 2].max(), L[:, 2].min()
        fr = v[(abs(v[:, 0]) < .012 * s.U) & (v[:, 2] < zc) & (v[:, 2] > s.lipT)]; s.nose = fr[fr[:, 1].argmin()]
        ch = v[(abs(v[:, 0]) < .01 * s.U) & (v[:, 2] < s.lipB - .012 * s.U) & (v[:, 2] > s.lipB - .06 * s.U)]; s.chin = ch[ch[:, 1].argmin()]
        top = v[v[:, 2].argmax()]; s.top = top
        # lid margins: the two shores of the eye opening, inner corner to outer corner
        s.lid = {}
        for k, sg in (('l', 1), ('r', -1)):
            C, R = s.eyeC[k], s.eyeR[k]; d = np.linalg.norm(v - C, axis=1); c = np.where((d < R * 1.16) & (v[:, 1] < C[1] - R * .10))[0]; x = (v[c, 0] - C[0]) * sg; up, lo = [], []
            for a in np.linspace(-1.05, 1.15, 34):
                j = c[abs(x - a * R) < R * .075]
                if len(j) < 4: continue
                o = j[np.argsort(v[j, 2])]; g = np.diff(v[o, 2]); m = g.argmax()
                if g[m] > R * .12: lo.append(o[m]); up.append(o[m + 1])
            s.lid[k] = dict(up=np.array(list(dict.fromkeys(up))), lo=np.array(list(dict.fromkeys(lo))))
    def surf(s, x, z):
        """front-view point (world x, z) dropped on the face."""
        x, z = np.asarray(x, float), np.asarray(z, float)
        a = ndi.map_coordinates(s.fy, [((z - s.fz0) * s.fk).ravel(), ((x + s.fx) * s.fk).ravel()], order=1, mode='nearest').reshape(x.shape)
        return np.stack([x, a, z], -1)

    def scalp(s, L, soft=0.):
        """0..1 mask of the hair-bearing scalp on the rest surface."""
        v = s.rest; e = s.eyeC['l']; U = s.U; ath = np.degrees(abs((s.uv(v)[:, 0] - .5) * 2 * np.pi)); z = (v[:, 2] - e[2]) / U
        hl = np.interp(ath, [0, 25, 45, 62, 72, 80, 88, 100, 118, 180], np.array(L.get('line', [66, 66, 60, 42, 20, -8, 8, 6, -28, -62])) * MM); m = smooth(hl - soft, hl + soft + 1e-5, z) * (s.mask['ears'] < .15)
        if 'top' in L: m = m * np.maximum(smooth(L['top'] * MM + soft, L['top'] * MM - soft - 1e-5, z), smooth(116, 124, ath))
        return m
    def beard_density(s, p):
        U = s.U; x, z = abs(p[:, 0]) / MM / U, (p[:, 2] - s.mouthC[2]) / MM / U; fr = s.uv(p)[:, 0]; th = abs(fr - .5) * 360; mx = s.mouthL[0] / MM / U
        d = smooth(12, 2, z - np.clip((x - 28) * .9, 0, 40)) * smooth(-75, -50, z) * smooth(100, 82, th)
        d *= 1 - smooth(mx + 7, mx + 1, x) * smooth(-13, -9, z)                                   # lips and the corners stay clear
        mo = smooth(24, 18, x) * smooth(6, 8, z) * smooth(20, 15, z) * .85; soul = smooth(5, 3, x) * smooth(-20, -10, z) * smooth(-9, -10, z) * .7
        burn = smooth(74, 80, th) * smooth(98, 90, th) * smooth(-5, 5, z) * smooth(75, 62, z)
        return np.maximum.reduce([d, mo, soul, burn]) * (s.N[:, 2] > -.97 if len(p) == len(s.rest) else 1)

    # ------------------------------------------------------------ painting
    def paint(s, force=False):
        L = s.look['skin']; res = L.get('res', 2048); tag = f"{CACHE}/skin_{s.look['name']}"; files = [f'{tag}_{k}.png' for k in ('col', 'fear', 'bump', 'rough')]
        if all(os.path.exists(f) for f in files) and not force: return files
        rg = np.random.default_rng(11 + len(s.look['name'])); U = s.U
        # position map on the canvas (half size)
        q = res // 2; uv = s.uv(s.rest); px = np.stack([uv[:, 0] * q, (1 - uv[:, 1]) * q], 1); rad = np.hypot(s.rest[:, 0], s.rest[:, 1] - s.yc)
        ti, bc = raster(px, s.T, rad, q, q); P = interp(s.rest, s.T, ti, bc); hole = (ti < 0).astype(np.uint8); Nm = interp(s.N, s.T, ti, bc)
        lipm = interp(s.mask['lips'], s.T, ti, bc); lidm = interp(s.mask['eyelids'], s.T, ti, bc); earm = interp(s.mask['ears'], s.T, ti, bc)
        hy = np.arange(q)[:, None].repeat(q, 1); P[..., 2] = np.where(hole > 0, s.z0 + (1 - hy / q) * (s.z1 - s.z0), P[..., 2])
        def blob(c, r, asp=(1, 1, 1)): d = (P - np.asarray(c)) / (np.asarray(asp) * r * U); return np.exp(-(d ** 2).sum(-1))
        C = lambda k: np.asarray(L[k], np.float32)
        col = np.ones((q, q, 3), np.float32) * C('tone')
        def over(c, a): nonlocal col; a = np.clip(a, 0, 1)[..., None]; col = col * (1 - a) + np.asarray(c, np.float32) * a
        n1, n2, n3 = noise2((q, q), q / 9, 1, 3), noise2((q, q), q / 28, 2, 3), noise2((q, q), q / 90, 3, 2)
        zc = s.eyeC['l'][2]; eyeL, eyeR = s.eyeC['l'], s.eyeC['r']
        over(C('yellow'), .55 * smooth(zc + .025 * U, zc + .06 * U, P[..., 2]))                                       # golden forehead
        for k, sg in (('l', 1), ('r', -1)):
            e = s.eyeC[k]; over(C('red'), .62 * blob(e + np.array([sg * .012, 0, -.036]) * U, .026, (1.15, 1.6, .85)) * (1 + .5 * n2))    # cheeks
            over(C('deep'), .42 * blob(e + np.array([-sg * .006, -.014, .010]) * U, .017, (1.25, 1, .8)))                # socket
            over(C('red') * .82, .40 * blob(e + np.array([0, -.014, -.013]) * U, .013, (1.5, 1, .6)))                    # under the eye
        over(C('red'), .62 * blob(s.nose + np.array([0, .004, 0]), .0155, (1.1, 1.3, 1)) * (1 + .4 * n2))
        over(C('red'), .30 * blob(s.nose + np.array([0, .01, .022]) * 1, .012))
        over(C('red'), .55 * earm)
        over(C('red'), .28 * blob(s.chin, .014)); over(C('cool'), L['stubble'] * .52 * smooth(s.lipT + .012 * U, s.lipB - .004 * U, P[..., 2]) * smooth(s.cut + .06 * U, s.cut + .10 * U, P[..., 2]) * np.clip(1.2 - lipm, 0, 1) * (1 + .3 * n1))
        over(C('cool') * .8, L['stubble'] * .4 * np.maximum(blob(s.nose + np.array([.013, .004, -.014]) * U, .009, (1.5, 1, .6)), blob(s.nose + np.array([-.013, .004, -.014]) * U, .009, (1.5, 1, .6))))
        over(C('deep'), .30 * smooth(s.neck[2] + .06 * U, s.neck[2] + .0 * U, P[..., 2]) * smooth(-.3, .5, -Nm[..., 1] * 0 + .2 - Nm[..., 2]))
        over(C('deep'), np.clip(lidm, 0, 1) * .30)
        lm = smooth(.25, .75, lipm); over(C('lip'), lm * .9); over(C('lip') * .72, lm * .6 * smooth(s.mouthC[2] + .000, s.mouthC[2] + .006 * U, P[..., 2])); over(C('deep') * .7, lm * .7 * blob(s.mouthC, .03, (1, 2, 1)) ** .3 * np.exp(-((P[..., 2] - s.mouthC[2]) / (.0016 * U)) ** 2))
        if s.look.get('hair'): hm = interp(s.scalp(s.look['hair'], .006), s.T, ti, bc); over(np.clip(np.array(s.look['hair']['color']) ** .4545 * .9, 0, 1), .88 * hm * (1 + .3 * n3))
        if s.look.get('beard'): bm = interp(s.beard_density(s.rest), s.T, ti, bc); over(np.clip(np.array(s.look['beard']['color']) ** .4545 * .95, 0, 1), .72 * np.clip(bm, 0, 1) * (1 + .4 * n3))
        col *= (1 + .035 * n1 + .03 * n2 + .025 * n3)[..., None]
        col = cv2.inpaint((np.clip(col, 0, 1) * 255).astype(np.uint8), cv2.resize(hole, (q, q)), 3, cv2.INPAINT_TELEA) if hole.mean() < .3 else (np.clip(col, 0, 1) * 255).astype(np.uint8)
        big = cv2.resize(col, (res, res), interpolation=cv2.INTER_CUBIC)
        rgba = np.dstack([big, np.full((res, res), 255, np.uint8)]).copy(); surf = skia.Surface.MakeRasterN32Premul(res, res); cv = surf.getCanvas(); cv.drawImage(skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType), 0, 0)
        def pt(p): u = s.uv(np.asarray(p)); return np.stack([u[..., 0] * res, (1 - u[..., 1]) * res], -1)
        k = res / 4096 * 7.2 / U                                                                                        # canvas px per mm
        def pen(c, a, w=1., blur=0): 
            p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join, StrokeWidth=w, Color4f=skia.Color4f(*[float(x) for x in c], float(np.clip(a, 0, 1))))
            if blur: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
            return p
        def tapered(q2, c, a, w, blur=0, power=.8):                                                                      # a brush line, thin at both ends
            q2 = np.asarray(q2); n = len(q2); t = np.linspace(0, 1, n); r = w * np.sin(np.pi * np.clip(t, .02, .98)) ** power / 2
            d = np.gradient(q2, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; nrm = np.stack([-d[:, 1], d[:, 0]], 1); poly = np.concatenate([q2 + nrm * r[:, None], (q2 - nrm * r[:, None])[::-1]])
            path = skia.Path(); path.addPoly([skia.Point(float(x), float(y)) for x, y in poly], True); p = pen(c, a, 1, blur); p.setStyle(skia.Paint.kFill_Style); cv.drawPath(path, p)
        smp = np.asarray(col, np.float32) / 255
        # brush work: short overlapping strokes that follow the form, each a little off the local colour
        vis = np.where(s.rest[:, 2] > s.cut)[0]; nst = int(L.get('strokes', 5200)); ids = rg.choice(vis, nst)
        for i in ids:
            p0 = s.rest[i]; n = s.N[i]; tdir = np.cross(n, [0, 0, 1.]); tdir /= np.linalg.norm(tdir) + 1e-9; dn = np.cross(tdir, n); a = rg.normal(.55, .5) * (1 if p0[0] > 0 else -1); d = np.cos(a) * dn + np.sin(a) * tdir
            ln = rg.uniform(3, 9) * MM * U; u = np.linspace(-.5, .5, 7)[:, None]; bend = rg.normal(0, .25); path = p0 + d * ln * u + np.cross(d, n) * ln * bend * u ** 2; q2 = pt(path)
            if np.ptp(q2[:, 0]) > res * .2: continue
            c0 = smp[int(np.clip(q2[3, 1] / 2, 0, q - 1)), int(np.clip(q2[3, 0] / 2, 0, q - 1))]; dv = rg.normal(0, .070); c1 = np.clip(c0 * (1 + dv) + np.array([.018, -.002, -.02]) * rg.normal(0, 1), 0, 1); tapered(q2, c1, rg.uniform(.18, .50), rg.uniform(1.2, 3.4) * k, blur=.22 * k, power=.45)
        ink = np.asarray(L['deep']) * .55
        def line(xz, w, a, c=ink, blur=.15, jit=.12):
            xz = np.asarray(xz, float) * MM * U + s.nose[[0, 2]] * [0, 1]; t = np.linspace(0, 1, len(xz)); tt = np.linspace(0, 1, 40); from scipy.interpolate import PchipInterpolator as PI
            x = PI(t, xz[:, 0])(tt); z = PI(t, xz[:, 1])(tt); w0 = rg.normal(0, 1, 6); x = x + jit * MM * np.interp(tt, np.linspace(0, 1, 6), w0); tapered(pt(s.surf(x, z)), c, a, w * k, blur * k)
        eL = (s.eyeC['l'][[0, 2]] - [0, s.nose[2]]) / MM / U; age = L['age']; mL = (s.mouthL[[0, 2]] - [0, s.nose[2]]) / MM / U
        # freckles
        for _ in range(L['freckles']):
            sg = rg.choice([-1, 1]); x = sg * abs(rg.normal(24, 15)); z = rg.normal(eL[1] - 23, 11)
            if rg.random() < .22: x = rg.normal(0, 8); z = rg.normal(eL[1] - 20, 11)
            if rg.random() < .16: x = rg.normal(0, 34); z = rg.normal(eL[1] + 42, 14)
            p = pt(s.surf(x * MM * U, s.nose[2] + z * MM * U)); r = rg.gamma(4, .15) * k; a = rg.uniform(.25, .70); c = np.array([.42, .20, .10]) * rg.uniform(.8, 1.25)
            pp = pen(c, a, 1, .22 * k); pp.setStyle(skia.Paint.kFill_Style); cv.save(); cv.translate(float(p[0]), float(p[1])); cv.rotate(float(rg.uniform(0, 180))); cv.drawOval(skia.Rect.MakeXYWH(-r, -r * .72, 2 * r, 1.44 * r), pp); cv.restore()
        for _ in range(L['moles']):
            p = pt(s.surf(rg.uniform(-30, 30) * MM * U, s.nose[2] + rg.uniform(-12, 62) * MM * U)); pp = pen((.22, .10, .06), .6, 1, .15 * k); pp.setStyle(skia.Paint.kFill_Style); cv.drawCircle(float(p[0]), float(p[1]), float(rg.uniform(.45, .95) * k), pp)
        # drawn creases: lid fold, tear trough, nose wing, philtrum, smile line, under lip
        for sg in (1, -1):
            f = lambda pts: [(sg * a, b) for a, b in pts]
            um = s.rest[s.lid['l' if sg > 0 else 'r']['up']]; ux, uz = um[:, 0] / MM / U, (um[:, 2] - s.nose[2]) / MM / U; o = np.argsort(abs(ux)); ux, uz = ux[o], uz[o]; g = np.linspace(0, len(ux) - 1, 7).astype(int); lift = np.array([.6, 2.6, 3.8, 4.2, 4.0, 3.0, 1.4])
            line(np.stack([ux[g] + sg * np.linspace(-1.5, 2.5, 7), uz[g] + lift], 1), 1.1, .50, blur=.4); line(np.stack([ux[g], uz[g] + .5], 1), 1.6, .55, blur=.4)
            lm_ = s.rest[s.lid['l' if sg > 0 else 'r']['lo']]; lx, lz = lm_[:, 0] / MM / U, (lm_[:, 2] - s.nose[2]) / MM / U; o = np.argsort(abs(lx)); g = np.linspace(0, len(lx) - 1, 7).astype(int); line(np.stack([lx[o][g], lz[o][g] - .6], 1), 1.0, .32, blur=.4)
            line(f([(eL[0] - 15, eL[1] - 9), (eL[0] - 6, eL[1] - 16), (eL[0] + 5, eL[1] - 18.5), (eL[0] + 15, eL[1] - 14)]), .75, .26 + .3 * age, blur=.4)
            line(f([(eL[0] + 21, eL[1] - 2), (eL[0] + 27, eL[1] - 5), (eL[0] + 32, eL[1] - 10)]), .5, .10 + .5 * age); line(f([(eL[0] + 21, eL[1] + 1), (eL[0] + 28, eL[1] + 1), (eL[0] + 34, eL[1] + 2)]), .5, .06 + .5 * age)
            wg = s.look['shape'].get('gender', 1) > .5 and s.look['shape'].get('age', .5) > .4; wg and line(f([(13.5, 9), (18, 5), (19, -2), (16, -7)]), .9, .42 if s.look['name'] == 'marcus' else .18, blur=.5); line(f([(4, -10), (3.5, -14), (5, -19)]), .8, .16, blur=.5)
            line(f([(18, 3), (25, -8), (mL[0] + 4, mL[1] + 6), (mL[0] + 7, mL[1] - 4)]), 1.1, .10 + .5 * age, blur=.7)
            line(f([(mL[0] - 2.5, mL[1]), (mL[0] + 1.5, mL[1] - .5), (mL[0] + 3.5, mL[1] - 3.5)]), 1.0, .6, blur=.25)
        line([(-13, mL[1] - 13), (0, mL[1] - 15.5), (13, mL[1] - 13)], 1.6, .22, blur=.8)
        for x in np.linspace(-20, 20, 34):                                                                               # lip creases
            z = mL[1]; j = rg.normal(0, .5); line([(x + j, z + 1), (x * 1.03 + j, z + 6.5 - abs(x) * .16)], .45, .28, blur=.15, jit=0); line([(x + j, z - 1), (x * .97 + j, z - 8 + abs(x) * .2)], .45, .28, blur=.15, jit=0)
        # stubble
        beard = s.beard_density(s.rest); idb = np.where(beard > .02)[0]
        if L['stubble'] > 0 and len(idb):
            pr = beard[idb] / beard[idb].sum()
            for i in rg.choice(idb, int(17000 * L['stubble']), p=pr):
                n = s.N[i]; g = np.array([.25 * np.sign(s.rest[i, 0]), 0, -1.]); g -= n * (g @ n); g /= np.linalg.norm(g) + 1e-9; sd = np.cross(n, g)
                p = s.rest[i] + (sd * rg.normal(0, 1.2) + g * rg.normal(0, 1.2)) * MM * U; q2 = pt(np.stack([p, p + (g + sd * rg.normal(0, .35)) * rg.uniform(.45, 1.15) * MM * U]))
                if np.linalg.norm(q2[1] - q2[0]) > 40 * k: continue
                cv.drawLine(*[float(a) for a in q2.ravel()], pen((.13, .08, .065), rg.uniform(.16, .50), rg.uniform(.16, .30) * k))
        s.look.get('extra', lambda *_: None)(s, line, eL, mL)
        out = surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType)[..., :3]; cv2.imwrite(files[0], out)
        # fear layer: same painting, deeper creases, flushed and drained zones
        for i, zz in enumerate((30, 37.5, 45, 53)):
            w = 27 - i * 1.5; j = rg.normal(0, .8, 6); line([(-w - 3, zz - 4 + j[0]), (-w * .6, zz + 1.8 + j[1]), (-w * .2, zz - .4 + j[2]), (w * .2, zz - .8 + j[3]), (w * .6, zz + 1.6 + j[4]), (w + 3, zz - 4 + j[5])] + np.array([0, eL[1]]), 1.15, .60, blur=.28)
        for sg in (1, -1):
            f = lambda pts: [(sg * a, b) for a, b in pts]
            line(f([(3.8, eL[1] + 8), (5.6, eL[1] + 16), (4.4, eL[1] + 25)]), 1.3, .66, blur=.28); line(f([(8.5, eL[1] + 14), (9.8, eL[1] + 20), (8.8, eL[1] + 26)]), .8, .4, blur=.28)
            line(f([(17, 5), (25, -7), (mL[0] + 6, mL[1] + 4), (mL[0] + 9, mL[1] - 10)]), 2.2, .38, blur=.9); line(f([(eL[0] - 15, eL[1] - 10), (eL[0] - 4, eL[1] - 19), (eL[0] + 8, eL[1] - 22)]), 1.0, .40, blur=.4)
            for a in range(3): line(f([(eL[0] + 22, eL[1] - 1 - a * 3), (eL[0] + 29, eL[1] - 1 - a * 5), (eL[0] + 34, eL[1] + 1 - a * 7)]), .6, .30)
        out = surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType)[..., :3]; cv2.imwrite(files[1], out)
        # bump: pores, fine wrinkles, stroke relief
        g = cv2.cvtColor(out, cv2.COLOR_BGR2GRAY).astype(np.float32); hp = np.clip((g - cv2.GaussianBlur(g, (0, 0), 6 * k / 7.2 * 2)) / 40, -1, 1)
        pores = noise2((res, res), 5.5 * res / 4096, 8, 2); pores = -np.clip(pores - .25, 0, 1); fine = noise2((res, res), 26 * res / 4096, 9, 3)
        cv2.imwrite(files[2], (np.clip(.5 + .28 * hp + .20 * pores + .07 * fine, 0, 1) * 255).astype(np.uint8))
        zone = np.clip(.8 * blob(s.nose, .02) + .9 * smooth(zc + .02 * U, zc + .05 * U, P[..., 2]) + .5 * blob(s.eyeC['l'] + np.array([.01, 0, -.03]) * U, .02) + .5 * blob(s.eyeC['r'] + np.array([-.01, 0, -.03]) * U, .02), 0, 1)
        ro = .60 - .13 * zone - .08 * lm + .06 * n2 + .05 * n3; ro = cv2.resize(ro, (res // 2, res // 2)); cv2.imwrite(files[3], (np.clip(ro, 0, 1) * 255).astype(np.uint8))
        return files

    # ------------------------------------------------------------ geometry
    def skin_mat(s, files, sss=.0):
        m, n, out = bl.material('skin_' + s.look['name']); uv = n('UVMap').outputs[0]
        s.nFear = n.t.nodes.new('ShaderNodeValue'); s.nWet = n.t.nodes.new('ShaderNodeValue'); s.nFlush = n.t.nodes.new('ShaderNodeValue')
        for k, v in ((s.nFear, 0), (s.nWet, 0), (s.nFlush, 0)): k.outputs[0].default_value = v
        c = n.mix(s.nFear, n.image(files[0], uv).outputs[0], n.image(files[1], uv).outputs[0])
        ink = n.attr('cav'); c = n.mix(ink, c, srgb2lin(np.asarray(s.look['skin']['deep']) * .45))                         # painted dark in the folds, nostrils, mouth corners
        b = n('BsdfPrincipled', Base_Color=c); ro = n.image(files[3], uv, colorspace='Non-Color').outputs[0]
        n.set(b, 'Roughness', n.math('SUBTRACT', ro, n.math('MULTIPLY', s.nWet, .20))); b.inputs['Specular IOR Level'].default_value = .38
        bu = n('Bump', Height=n.image(files[2], uv, colorspace='Non-Color').outputs[0], Strength=.35, Distance=.0009); n.set(b, 'Normal', bu)
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .30, .16); b.inputs['Subsurface Scale'].default_value = .006
        bl.output(n, out, b, srgb2lin(np.asarray(s.look['skin']['tone']) * .92)); s.mat = m; return m

    def build(s, sss=.0, hair=True, coll=None):
        U = s.U; rg = np.random.default_rng(5 + s.look.get('hair', {}).get('seed', 0)); L = s.look
        files = s.paint(); uv = s.uv(s.rest)[s.F]; w = np.ptp(uv[..., 0], 1) > .5; uv[w] = np.where(uv[w][..., :1] < .5, uv[w] + [1, 0], uv[w])
        # cavity: concave places collect ink
        A = np.zeros(len(s.rest)); cnt = np.bincount(s.F.ravel(), minlength=len(s.rest)); nb = np.zeros_like(s.rest)
        for a, c in ((0, 1), (1, 2), (2, 3), (3, 0)):
            for ax in range(3): nb[:, ax] += np.bincount(s.F[:, a], s.rest[s.F[:, c], ax], len(s.rest)) + np.bincount(s.F[:, c], s.rest[s.F[:, a], ax], len(s.rest))
        cur = ((nb / (2 * cnt[:, None]) - s.rest) * s.N).sum(1); cav = smooth(.00009, .00050, cur / U / 4 ** (2 - s.level)) * .62
        inm = s.rest[:, 1] > np.interp(s.rest[:, 2], [s.lipB, s.mouthC[2], s.lipT], [s.mouthC[1] + .016 * U, s.mouthC[1] + .010 * U, s.mouthC[1] + .016 * U]); inside = inm & (abs(s.rest[:, 0]) < s.mouthL[0] * 1.02) & (s.rest[:, 2] < s.lipT + .012 * U) & (s.rest[:, 2] > s.lipB - .012 * U) & (s.N[:, 1] > -.98) & (s.rest[:, 1] < s.yc + .03)
        front = s.surf(s.rest[:, 0], s.rest[:, 2])[:, 1]; deepin = (s.rest[:, 1] > front + .006 * U) & (abs(s.rest[:, 0]) < .032 * U) & (s.rest[:, 2] < s.lipT + .001 * U) & (s.rest[:, 2] > s.lipB - .02 * U) & (s.rest[:, 1] < s.yc + .02)
        cav = np.maximum(cav, deepin * .9); deg = np.bincount(s.F.ravel(), minlength=len(cav)) * 2.
        for _ in range(5): q_ = sum(np.bincount(s.F[:, a], cav[s.F[:, (a + 1) % 4]], len(cav)) + np.bincount(s.F[:, (a + 1) % 4], cav[s.F[:, a]], len(cav)) for a in range(4)); cav = .4 * cav + .6 * q_ / deg
        s.oSkin = bl.mesh(L['name'] + '_head', s.rest, s.F, uv=uv.reshape(-1, 2), mats=s.skin_mat(files, sss), attrs={'cav': cav}, coll=coll)
        s.objs = [s.oSkin]; s._eyes(coll); s._teeth(coll); s._lashes(rg, coll); s._brows(rg, coll)
        if hair and L.get('hair'):
            import hair as hr; s.hair = hr.Hair(s, L['hair'], coll)
        else: s.hair = None
        if hair and L.get('beard'):
            import hair as hr; s.beard = hr.Hair(s, dict(L['beard'], kind='beard'), coll); s.aBeard = Attach(s.rest, s.T, s.beard.Q[:, 0]); s.aBeard.store(s.rest, s.beard.Q)
        else: s.beard = None

    # eyes: a sphere with a sunken iris under a separate cornea that carries the reflections
    def _eyes(s, coll):
        E = s.look['eyes']; n1, n2 = 72, 56; ai = E.get('irisA', .54); s.ai = ai
        ph = np.concatenate([np.linspace(0, ai * 1.25, 30), np.linspace(ai * 1.25, np.pi * .72, n2 - 29)[1:]]); th = np.linspace(0, 2 * np.pi, n1, endpoint=False)
        PH, TH = np.meshgrid(ph, th, indexing='ij'); d = np.stack([np.sin(PH) * np.cos(TH), -np.cos(PH), np.sin(PH) * np.sin(TH)], -1).reshape(-1, 3); a = PH.ravel()
        q = np.arange(len(ph) * n1).reshape(len(ph), n1); f = np.stack([q[:-1], np.roll(q, -1, 1)[:-1], np.roll(q, -1, 1)[1:], q[1:]], -1).reshape(-1, 4)
        ball = d * (1 - .13 * smooth(ai * 1.06, ai * .55, a))[:, None]; cor = d * (1.004 + .075 * np.clip(1 - (a / (ai * 1.22)) ** 2, 0, 1) ** 1.0)[:, None]
        cor = cor[a < ai * 3.2]; fc = f[(f < len(cor)).all(1)]; s.ballv, s.corv = ball, cor
        m, n, out = bl.material('eye_' + s.look['name']); er, ea = n.attr('er'), n.attr('ea'); s.nPupil = n.t.nodes.new('ShaderNodeValue'); s.nPupil.outputs[0].default_value = .36
        t = n.math('DIVIDE', n.math('SUBTRACT', er, s.nPupil), n.math('SUBTRACT', 1.0, s.nPupil)); cmb = n('CombineXYZ', X=ea, Y=t)
        iris = n.image(s._iris_tex(), cmb, ext='EXTEND').outputs[0]; pup = n.ramp(n.math('ADD', n.math('MULTIPLY', t, 6.0), .5), [(.35, 0), (.62, 1)])
        ic = n.mix(pup, (.004, .003, .003), iris); sc = n.image(s._sclera_tex(), n('CombineXYZ', X=ea, Y=n.math('DIVIDE', er, 5.2)), ext='EXTEND').outputs[0]
        c = n.mix(n.ramp(er, [(.965, 0), (1.0, 1)]), ic, sc) if False else n.mix(n.math('MULTIPLY', n.math('SUBTRACT', er, .95), 11.0), ic, sc)
        b = n('BsdfPrincipled', Base_Color=c, Roughness=.35); b.inputs['Specular IOR Level'].default_value = .1; s.nGlow = n.t.nodes.new('ShaderNodeValue'); s.nGlow.outputs[0].default_value = E.get('glow', .06)
        n.set(b, 'Emission Color', c); n.set(b, 'Emission Strength', s.nGlow); n.t.links.new(b.outputs[0], out.inputs[0])
        mc, n, out = bl.material('cornea'); g = n('BsdfGlossy', Color=(1, 1, 1), Roughness=.03); tr = n('BsdfTransparent'); mx = n('MixShader'); lw = n('LayerWeight', Blend=.18)
        n.t.links.new(n.math('ADD', n.math('MULTIPLY', lw.outputs[0], .8), .075), mx.inputs[0]); n.t.links.new(tr.outputs[0], mx.inputs[1]); n.t.links.new(g.outputs[0], mx.inputs[2]); n.t.links.new(mx.outputs[0], out.inputs[0]); s.matCornea = mc
        s.oBall, s.oCor = {}, {}
        for k in 'lr':
            s.oBall[k] = bl.mesh(f'eye_{k}', ball, f, mats=m, attrs={'er': a / ai, 'ea': TH.ravel() / (2 * np.pi)}, coll=coll); s.oCor[k] = bl.mesh(f'cornea_{k}', cor, fc, mats=mc, coll=coll); s.oCor[k].visible_shadow = False
            s.objs += [s.oBall[k], s.oCor[k]]
    def _iris_tex(s):
        p = f"{CACHE}/iris_{s.look['name']}.png"
        if os.path.exists(p): return p
        E = s.look['eyes']; W, H = 2048, 256; rg = np.random.default_rng(3); t = np.linspace(0, 1, H)[:, None, None]; a, r, i = [np.array(E[k], np.float32) for k in ('iris', 'ring', 'inner')]
        im = a * np.ones((H, W, 3), np.float32); im = im + (i - im) * (smooth(.45, .12, t) * .75); im = im + (r - im) * smooth(.74, .99, t)
        fib = np.zeros((H, W), np.float32)
        for _ in range(900):
            x = rg.uniform(0, W); y0 = rg.uniform(0, .35) * H; y1 = rg.uniform(.45, 1) * H; x1 = x + rg.normal(0, 14); g = rg.choice([-1, 1], p=[.45, .55]) * rg.uniform(.10, .5)
            for o in (-W, 0, W): cv2.line(fib, (int(x + o), int(y0)), (int(x1 + o), int(y1)), float(g), int(rg.integers(2, 7)), cv2.LINE_AA)
        fib = cv2.GaussianBlur(fib, (0, 0), 1.6); im = im * (1 + .85 * fib[..., None]); im = im * (1 - .55 * smooth(.10, .0, t)); im = np.clip(im, 0, 1); cv2.imwrite(p, (im[::-1, :, ::-1] * 255).astype(np.uint8)); return p
    def _sclera_tex(s):
        p = f'{CACHE}/sclera.png'
        if os.path.exists(p): return p
        W, H = 2048, 1024; rg = np.random.default_rng(8); im = np.ones((H, W, 3), np.float32) * np.array([.90, .865, .82]); t = np.linspace(0, 1, H)[:, None, None]
        im = im * (1 - .30 * smooth(.45, .9, t) * np.array([.3, 1, 1])); im = im * (1 - .30 * smooth(.235, .19, t)); im = (im * 255).astype(np.uint8).copy()
        for _ in range(46):
            x, y, d = rg.uniform(0, W), H * rg.uniform(.55, .8), rg.normal(0, .5)
            w = rg.uniform(1.2, 3.4)
            for st in range(rg.integers(12, 34)):
                d = d * .8 + rg.normal(0, .55); nx, ny = x + d * 11, y - rg.uniform(5, 13); w *= .955; a = np.clip((y / H - .25) * 2.2, .1, .75)
                if ny < H * .24: break
                ov = im.copy(); cv2.line(ov, (int(x), int(y)), (int(nx), int(ny)), (176, 62, 52), max(1, int(w)), cv2.LINE_AA); x0, x1b, y0, y1b = int(max(0, min(x, nx) - 6)), int(max(x, nx) + 6), int(max(0, min(y, ny) - 6)), int(max(y, ny) + 6)
                im[y0:y1b, x0:x1b] = (im[y0:y1b, x0:x1b] * (1 - a) + ov[y0:y1b, x0:x1b] * a).astype(np.uint8); x, y = nx, ny
        cv2.imwrite(p, im[::-1, :, ::-1]); return p

    # teeth: fourteen modelled teeth per jaw, gums, tongue
    def _teeth(s, coll):
        U = s.U; r = s.h.rest; rg = np.random.default_rng(21); out = {}; mt = bl.simple('teeth', (.80, .70, .52), .28, .45); mg = bl.simple('gum', (.36, .075, .06), .35, .5); mt.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.8, .6, .4, 1); mt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .035
        for jaw, g in (('up', 'helper-upper-teeth'), ('lo', 'helper-lower-teeth')):
            p = r[grp(g)]; yF, yB, hw = p[:, 1].min() + (.0016 if jaw == 'up' else .0030) * U, p[:, 1].max(), np.ptp(p[:, 0]) / 2 * .80; zt = p[:, 2].min() - .0036 * U if jaw == 'up' else p[:, 2].max() - .0032 * U; sg = 1 if jaw == 'up' else -1
            fi = np.linspace(-np.pi / 2, np.pi / 2, 400); cx, cy = hw * np.sin(fi), yB - (yB - yF) * np.cos(fi) ** .85; ar = np.concatenate([[0], np.cumsum(np.hypot(np.diff(cx), np.diff(cy)))]); mid = ar[200]
            wd = np.array([8.4, 6.6, 7.4, 6.8, 6.8, 9.5, 9.5] if jaw == 'up' else [5.4, 5.9, 6.7, 6.8, 7, 10, 10]) * MM * U * .96; ht = np.array([10.2, 8.8, 9.8, 8.0, 7.4, 6.8, 6.5] if jaw == 'up' else [8.4, 8.4, 9.2, 8, 7.5, 7, 6.5]) * MM * U
            u, w = np.meshgrid(np.linspace(0, 2 * np.pi, 32, endpoint=False), np.linspace(0, 1, 16) ** 1.9, indexing='ij'); V, Fq, no = [], [], 0; q = np.arange(512).reshape(32, 16); fq = np.stack([q[:, :-1], np.roll(q, -1, 0)[:, :-1], np.roll(q, -1, 0)[:, 1:], q[:, 1:]], -1).reshape(-1, 4)
            for side in (1, -1):
                acc = 0
                for i in range(7):
                    c = mid + side * (acc + wd[i] / 2); acc += wd[i] * 1.01; x, y = np.interp(c, ar, cx), np.interp(c, ar, cy); tx, ty = np.interp(c + .001, ar, cx) - x, np.interp(c + .001, ar, cy) - y; l = np.hypot(tx, ty); tx, ty = tx / l, ty / l
                    e = 2.7; cu, su = np.cos(u), np.sin(u); sx, sy = np.sign(cu) * abs(cu) ** (2 / e), np.sign(su) * abs(su) ** (2 / e); tap = 1 - .16 * w ** 2 - .55 * smooth(.80, 1.0, 1 - w) * .30; end = np.sqrt(np.clip(1 - np.clip(1 - w / .16, 0, 1) ** 2, 0, 1)) * .42 + .58
                    dp = (3.6 if i < 3 else 6.5) * MM * U; lx = sx * wd[i] / 2 * .985 * tap * end; ly = sy * dp / 2 * (.35 + .65 * smooth(0, .5, w)); jz = rg.normal(0, .28) * MM; z = zt + sg * (w * ht[i] + jz + (.8 * MM if i == 1 else 0) - .4 * MM); an = rg.normal(0, .05); ca, sa = np.cos(an), np.sin(an)
                    X = np.stack([x + tx * (lx * ca - ly * sa) - ty * (lx * sa + ly * ca), y + ty * (lx * ca - ly * sa) + tx * (lx * sa + ly * ca), z], -1).reshape(-1, 3); V.append(X); Fq.append(fq + no); no += 512
                    cap = X.reshape(32, 16, 3)[:, 0]; V.append(cap.mean(0, keepdims=True)); base_i = no; no += 1; Fq.append(np.array([[q[a, 0] + base_i - 512, base_i, base_i, q[(a + 1) % 32, 0] + base_i - 512] for a in range(32)]))
            v = np.concatenate(V); f = np.concatenate(Fq); f2 = [list(dict.fromkeys(a)) for a in f.tolist()]; o = bl.mesh('teeth_' + jaw, v, f2, mats=mt, coll=coll); out[jaw] = (o, v)
            t = np.linspace(-1.35, 1.35, 60); gx, gy = hw * np.sin(t), yB - (yB - yF) * np.cos(t) ** .85; ph = np.linspace(0, 2 * np.pi, 12, endpoint=False); GV = np.stack([(gx[:, None] - np.sin(t)[:, None] * 0 + np.sin(t)[:, None] * .0052 * U * np.cos(ph)), gy[:, None] - np.cos(t)[:, None] * .0052 * U * np.cos(ph), np.broadcast_to(zt + sg * (11.6 * MM * U) + .0052 * U * np.sin(ph) * 1.1 + .0006 * np.cos(t[:, None] * 26), (60, 12))], -1).reshape(-1, 3)
            q2 = np.arange(720).reshape(60, 12); gf = np.stack([q2[:-1], np.roll(q2, -1, 1)[:-1], np.roll(q2, -1, 1)[1:], q2[1:]], -1).reshape(-1, 4); out['gum' + jaw] = (bl.mesh('gum_' + jaw, GV, gf, mats=mg, coll=coll), GV)
        b = base(); ft = b['f'][b['g'] == 'helper-tongue']; St, Ft = subdivide(ft, len(b['v']), 1); s.St = St; tg = bl.simple('tongue', (.42, .10, .085), .38, .5); s.oTongue = bl.mesh('tongue', St @ r, Ft, mats=tg, coll=coll); s.teeth = out; s.idLo = grp('helper-lower-teeth'); s.objs += [o for o, _ in out.values()] + [s.oTongue]

    def _lashes(s, rg, coll):
        U = s.U; allp, allr = [], []; m = bl.simple('lash', (.012, .008, .007), .5, .3)
        s.lash = [(k, 1 if q == 'up' else -1, s.lid[k][q]) for k in 'lr' for q in ('up', 'lo')]
        # roots come from the lid margin of the skin itself
        for k, up, ro in s.lash:
            C, R = s.eyeC[k], s.eyeR[k]; sg = 1 if k == 'l' else -1; line = ndi.gaussian_filter1d(s.rest[ro], 1.0, axis=0, mode='nearest'); t = np.linspace(0, 1, len(ro)); n = 84 if up > 0 else 46; tt = np.sort(np.clip(.10 + .90 * (np.arange(n) + rg.uniform(-.4, .4, n)) / n, 0, 1))
            P = np.stack([np.interp(tt, t, line[:, a]) for a in range(3)], 1); P[:, 1] -= .0004 * U
            o = (P - C); o[:, 2] = 0; o /= np.linalg.norm(o, axis=1, keepdims=True) + 1e-9; ln = (np.interp(tt, [0, .35, .8, 1], [4.0, 7.2, 9.8, 7.5]) if up > 0 else np.interp(tt, [0, .5, .85, 1], [2, 3.6, 4.6, 3.2])) * MM * U * rg.uniform(.75, 1.12, n) * s.look.get('lashLen', .85 if s.look['shape'].get('gender', 1) < .5 else .55)
            fan = np.stack([np.sign(P[:, 0] - C[0]) * np.clip(abs(P[:, 0] - C[0]) / .012 / U, 0, 1) * .55 + sg * .12 + rg.normal(0, .10, n), np.full(n, -.95), np.full(n, .12 * up)], 1); u = np.linspace(0, 1, 7)[None, :, None]
            Q = P[:, None] + fan[:, None] * ln[:, None, None] * u + np.array([0, 0, 1.]) * up * (ln[:, None, None] * u ** 2 * (.95 if up > 0 else .6)); allp.append(Q); allr.append((np.linspace(1, .18, 7)[None] * (.20 if up > 0 else .13) * MM * U * s.look.get('lashThick', 1)).repeat(n, 0))
        Q = np.concatenate(allp); s.aLash = Attach(s.rest, s.T, Q[:, 0]); s.lashD = Q - Q[:, :1] + np.array([0, -.0006, 0]) * U; n0_ = 0; s.lashS = []
        for (k, up, _), q_ in zip(s.lash, allp): s.lashS.append((k, up, slice(n0_, n0_ + len(q_)))); n0_ += len(q_)
        s.oLash = bl.strands('lashes', Q, np.concatenate(allr), m, coll=coll); s.objs.append(s.oLash)

    def _brows(s, rg, coll):
        B = s.look['brows']; U = s.U; allq, allr = [], []; K = 8; eL = np.array([s.eyeC['l'][0], s.eyeC['l'][2]]) / MM / U
        for sg in (1, -1):
            for _ in range(int(B['n'])):
                t = rg.beta(1.05, 1.15); cx = np.interp(t, [0, .3, .65, 1], [eL[0] - 19, eL[0] - 6, eL[0] + 10, eL[0] + 25]); cz = eL[1] + np.interp(t, [0, .3, .65, 1], [16.5, 20.5, 22.5, 15.0]) + B.get('dz', 0); th = np.interp(t, [0, .12, .5, 1], [3.6, 5.0, 3.8, 1.1]) * B['thick']
                off = rg.normal(0, .42) * th; x0, z0 = cx + rg.normal(0, .8), cz + off; an = np.interp(t, [0, .15, .45, 1], [80, 52, 22, -26]) + rg.normal(0, 10) - off * 5.5; ln = np.interp(t, [0, .3, 1], [6.5, 9.5, 6.5]) * rg.uniform(.7, 1.2); a = np.radians(an); u = np.linspace(0, 1, K); be = -.5 * (1 if an > 0 else .3)
                x = x0 + ln * (np.cos(a) * u - np.sin(a) * be * .25 * u ** 2); z = z0 + ln * (np.sin(a) * u + np.cos(a) * be * .45 * u ** 2); p = s.surf(sg * x * MM * U, z * MM * U); p[:, 1] -= (np.sin(np.pi * np.clip(u * .9 + .05, 0, 1)) * rg.uniform(.5, 1.5) + .15) * MM * U; allq.append(p); allr.append(np.interp(u, [0, .25, 1], [.7, 1, .15]) * rg.uniform(.16, .30) * MM * U * B.get('w', 1))
        Q = np.array(allq); m = hair_mat('brow_' + s.look['name'], B['color'], np.minimum(np.array(B['color']) * 2.0, 1), .55); s.aBrow = Attach(s.rest, s.T, Q[:, K // 3]); s.aBrow.store(s.rest, Q); s.oBrow = bl.strands('brows', Q, np.array(allr), m, attrs={'rnd': rg.random(len(Q))}, coll=coll); s.objs.append(s.oBrow)

    # ------------------------------------------------------------ per frame
    def pose(s, e, R, P, gaze=(0, 0), pupil=.36, extra=None):
        """e: expression units (+ 'jaw' in degrees, 'worry' 0..1). R, P: bone matrices. Moves everything on the head."""
        h = s.h; v = h.morph({k: w for k, w in e.items() if k not in ('jaw', 'worry', 'fear', 'wet')}); 
        w = e.get('worry', 0)
        V = s.S @ v
        if w:
            z = (V[:, 2] - s.eyeC['l'][2]) / MM / s.U; x = V[:, 0] / MM / s.U; band = smooth(24, 31, z) * smooth(62, 50, z) * smooth(46, 26, abs(x)) * smooth(-.2, -.6, s.N[:, 1])
            V = V + s.N * (w * band * .00075 * s.U * np.sin((z + 2.2 * np.cos(x / 13)) / 7.6 * 2 * np.pi))[:, None]; g = np.exp(-((abs(x) - 5.2) / 1.9) ** 2) * smooth(4, 12, z) * smooth(30, 20, z) * (s.N[:, 1] < -.3); V = V - s.N * (w * g * .0011 * s.U)[:, None]
        if extra is not None: V = extra(V)
        wi, ww = s._w(); T = P - np.einsum('nij,nj->ni', R, h.head); jw = e.get('jaw', 0)
        if jw: pass
        A = np.einsum('vk,vkij->vij', ww, R[wi]); t = np.einsum('vk,vki->vi', ww, T[wi]); W = np.einsum('vij,vj->vi', A, V) + t
        s.V = W; bl.update(s.oSkin, W); hb = h.ix['head']; RH, TH = R[hb], T[hb]; s.RH, s.TH = RH, TH; X = lambda p: p @ RH.T + TH
        for k in 'lr':
            G = eul(x=-gaze[1], z=gaze[0] + (1 if k == 'l' else -1) * -s.look.get('verge', 1.0)); C = s.eyeC[k]; q = s.eyeR[k] * s.look.get('eyeK', 1.0)
            bl.update(s.oBall[k], X((s.ballv * q) @ G.T + C)); bl.update(s.oCor[k], X((s.corv * q) @ G.T + C))
        lo0 = h.rest[s.idLo]; lo1 = v[s.idLo]; c0, c1 = lo0.mean(0), lo1.mean(0); Um, _, Vt = np.linalg.svd((lo0 - c0).T @ (lo1 - c1)); D = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ Um.T))]); Rj = Vt.T @ D @ Um.T
        for k, (o, q) in s.teeth.items(): bl.update(o, X((q - c0) @ Rj.T + c1 if k.endswith('lo') else q))
        tg = s.St @ h.rest; tg = tg + [0, .004 * s.U, -.0055 * s.U]; bl.update(s.oTongue, X((tg - c0) @ Rj.T + c1)); o_, _ = s.aLash.frame(W); D_ = s.lashD.copy()                          # lashes keep their own direction: up with the open lid, down with the closed one
        eL_ = expand(e)
        for k_, up_, sl in s.lashS:
            c_ = eL_.get('close' + k_.upper(), 0) + .35 * eL_.get('slit' + k_.upper(), 0); a_ = (np.radians(62) * np.clip(c_, 0, 1.1) + np.radians(5) * np.clip(eL_.get('wide' + k_.upper(), 0), 0, 3)) if up_ > 0 else 0.
            if a_: D_[sl] = D_[sl] @ rot((1, 0, 0), a_).T
        bl.update_strands(s.oLash, o_[:, None] + D_ @ RH.T); bl.update_strands(s.oBrow, s.aBrow.apply(W))
        if s.beard: bl.update_strands(s.beard.o, s.aBeard.apply(W))
        s.nPupil.outputs[0].default_value = pupil; s.nFear.outputs[0].default_value = e.get('fear', w); s.nWet.outputs[0].default_value = e.get('wet', 0)
    def _w(s):
        if not hasattr(s, '_wc'):
            W = s.S @ s.h.W; top = np.argsort(-W, 1)[:, :6]; ww = np.take_along_axis(W, top, 1); s._wc = (top, ww / ww.sum(1, keepdims=True))
        return s._wc

def hair_mat(name, color, tip, rough=.45, spec=.5):
    m, n, out = bl.material(name); ci = n('HairInfo'); t = ci.outputs['Intercept']; rnd = n.attr('rnd'); c = n.mix(n.ramp(t, [(.15, 0), (1, .9)]), srgb2lin(color) if False else color, tip)
    c = n.mix(n.math('MULTIPLY', rnd, .55), c, tip); hs = n('HueSaturation', Color=c); n.set(hs, 'Value', n.math('ADD', .62, n.math('MULTIPLY', rnd, .75))); b = n('BsdfPrincipled', Base_Color=hs.outputs[0], Roughness=rough); b.inputs['Specular IOR Level'].default_value = spec
    n.t.links.new(b.outputs[0], out.inputs[0]); return m
