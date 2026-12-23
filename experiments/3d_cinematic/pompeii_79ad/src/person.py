"""
A PERSON: head + visible skin + tunic (simulated) + belt + sandals, driven by one pose function per shot.
Skin that is always under cloth is not built, so it cannot poke through.
"""
import os, numpy as np, bl, paint
from scipy.spatial import cKDTree, ConvexHull
from human import Human, base, eul, rot, NBODY
from head import Head, grp, smooth, srgb2lin
from geo import subdivide, normals, tris
from cloth import Cloth
from paths import CACHE
MM = .001

def palm_dir(h, sd):
    """unit normal of the palm at rest, pointing out of the palm (the side the thumb closes on)."""
    p = lambda n: h.head[h.ix[f'{n}.{sd}']]; w = p('wrist'); n = np.cross(p('finger2-1') - w, p('finger5-1') - w); n /= np.linalg.norm(n); th = h.tail[h.ix[f'finger1-3.{sd}']] - (p('finger2-1') + w) / 2; return n * (np.sign(th @ n) or 1.)

class Bound:
    """points that ride on the body: weights copied from the nearest skin vertex."""
    def __init__(s, hum, pts, ids=None):
        ids = np.arange(NBODY) if ids is None else ids; _, j = cKDTree(hum.rest[ids]).query(pts); j = ids[j]; s.h, s.p, s.wi, s.ww = hum, np.asarray(pts, float), hum.wi[j], hum.ww[j]
    def at(s, R, P):
        h = s.h; T = P - np.einsum('nij,nj->ni', R, h.head); A = np.einsum('vk,vkij->vij', s.ww, R[s.wi]); t = np.einsum('vk,vki->vi', s.ww, T[s.wi]); return np.einsum('vij,vj->vi', A, s.p) + t

def loft(rings, close=True):
    """rings (m, n, 3) -> verts, quads around."""
    m, n = rings.shape[:2]; q = np.arange(m * n).reshape(m, n); a = q[:-1]; b = q[1:]; f = np.stack([a, np.roll(a, -1, 1), np.roll(b, -1, 1), b], -1)
    return rings.reshape(-1, 3), (f if close else f[:, :-1]).reshape(-1, 4)

def skin_body(look):
    m, n, out = bl.material('body_' + look['name']); S = look['skin']; r = n.attr('rest', 'Vector'); t1, t2, h = paint.sample(n, r, .55)
    c = n.mix(n.ramp(t1, [(.25, 0), (.80, 1)]), srgb2lin(np.array(S['tone']) * .93), srgb2lin(np.array(S['red']) * .55 + np.array(S['tone']) * .45)); c = n.mix(n.ramp(t2, [(.08, .22), (.4, 0)]), c, srgb2lin(np.array(S['deep'])))
    g = n('NewGeometry'); c = n.mix(n.ramp(g.outputs['Pointiness'], [(.44, .75), (.50, 0)]), c, srgb2lin(np.array(S['deep']) * .7)); b = n('BsdfPrincipled', Base_Color=c, Roughness=.55); b.inputs['Specular IOR Level'].default_value = .35
    n.set(b, 'Normal', n('Bump', Height=h, Strength=.15, Distance=.002)); bl.output(n, out, b, srgb2lin(np.array(S['tone']) * .9)); return m

def cloth_mat(name, color, stripe=None, sw=(.062, .088), rough=.85, hem=None, dirt=.35, weave=1.0):
    """painted wool / linen: folds darkened, ridges dry-brushed, clavi stripes, dirty hem."""
    m, n, out = bl.material('cloth_' + name); r = n.attr('rest', 'Vector'); sp = n('SeparateXYZ', Vector=r); c0 = srgb2lin(color); t1, t2, h2_ = paint.sample(n, r, .75, (1, 1, .45)); t3 = t2
    c = n.mix(n.ramp(t1, [(.2, 0), (.82, 1)]), c0 * .74, np.minimum(c0 * 1.16, 1))
    if stripe is not None:
        ax = n.math('ABSOLUTE', n.math('ADD', sp.outputs[0], n.math('MULTIPLY', n.math('SUBTRACT', t1, .5), .006))); s_ = n.math('MULTIPLY', n.math('GREATER_THAN', ax, sw[0]), n.math('LESS_THAN', ax, sw[1])); c = n.mix(n.math('MULTIPLY', s_, .97), c, srgb2lin(stripe))
    if hem is not None:
        h = n.math('LESS_THAN', sp.outputs[2], hem[0]); h2 = n.math('GREATER_THAN', sp.outputs[2], hem[0] - .022); c = n.mix(n.math('MULTIPLY', n.math('MULTIPLY', h, h2), .9), c, srgb2lin(hem[1]))
        c = n.mix(n.math('MULTIPLY', n.ramp(sp.outputs[2], [(max(0, hem[0] - .10), 1), (min(1, hem[0] + .16), 0)]), n.math('MULTIPLY', t1, dirt * 1.6)), c, srgb2lin((.33, .25, .18)))
    c = n.mix(n.ramp(t2, [(.06, .34 * weave), (.42, 0)]), c, c0 * .45); c = n.mix(n.ramp(t3, [(.68, 0), (.95, .26 * weave)]), c, np.minimum(c0 * 1.7 + .02, 1))
    g = n('NewGeometry'); pt = g.outputs['Pointiness']; c = n.mix(n.ramp(pt, [(.455, .72), (.498, 0)]), c, c0 * np.array([.30, .24, .26])); c = n.mix(n.ramp(pt, [(.505, 0), (.545, .45)]), c, np.minimum(c0 * 1.55 + .03, 1))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=rough); b.inputs['Specular IOR Level'].default_value = .18; b.inputs['Sheen Weight'].default_value = .12; n.set(b, 'Normal', n('Bump', Height=t2, Strength=.22, Distance=.0015)); bl.output(n, out, b, c0 * .9); return m

def leather(name, c=(.30, .16, .08)):
    m, n, out = bl.material('leather_' + name); r = n.attr('rest', 'Vector'); t = paint.sample(n, r, .2)[1]; b = n('BsdfPrincipled', Base_Color=n.mix(t, srgb2lin(np.array(c) * .6), srgb2lin(np.minimum(np.array(c) * 1.5, 1))), Roughness=.5); n.set(b, 'Normal', n('Bump', Height=t, Strength=.3, Distance=.002)); n.t.links.new(b.outputs[0], out.inputs[0]); return m

class Person:
    def __init__(s, look, level=2, sub=1, build=True, coll=None, fine=1):
        s.look = look; s.h = h = Human(look['shape']); s.name = look['name']; s.level = level; b = base(); r = h.rest; T = look.get('tunic', {}); s.T = T
        s.H = Head(h, look, level=level); s.zw = r[grp('helper-skirt')][:, 2].max(); s.hgt = r[:NBODY, 2].max(); k = s.hgt / 1.72; s.k = k
        # collision skin: the whole body at base resolution without head and hands
        body = b['f'][b['g'] == 'body']; s.body = body; bn = np.array(h.order); dom = bn[h.wi[:NBODY, 0]]; arm = np.array([d.startswith(('lowerarm', 'wrist', 'finger', 'metacarpal')) for d in dom]); s.cid = np.where(~arm & (r[:NBODY, 2] < h.head[h.ix['neck02']][2]))[0]
        # tunic: bodice from the arm-and-torso layer, skirt from the skirt layer
        t = b['f'][b['g'] == 'helper-tights']; c = r[t].mean(1); el = h.head[h.ix['lowerarm01.L']]; sh = h.head[h.ix['upperarm01.L']]; ax = el - sh; aL = np.linalg.norm(ax); u = ((c * [np.sign(1), 1, 1] - 0) * 1.0); xs = np.abs(c[:, 0]); cc = np.stack([xs, c[:, 1], c[:, 2]], 1); al = ((cc - sh) @ ax) / aL ** 2
        far = (al > T.get('sleeve', .72)) & (xs > sh[0] * .9); nk = h.head[h.ix['neck01']]; dn = np.linalg.norm((c - nk) * [1, 1, .9], axis=1); top = (c[:, 2] > nk[2] - .012 * k) & (xs < .062 * k) | (dn < .078 * k) | (c[:, 2] > nk[2] + .004 * k); s.belted = T.get('belt', True); s.zb = s.zw - .045 * k
        sel = ~far & ~top & (c[:, 2] > s.zb); s.Sb, s.Fb = subdivide(t[sel], len(b['v']), 1); sk = b['f'][b['g'] == 'helper-skirt']; cz = r[sk].mean(1)[:, 2]; s.hem = T.get('hem', .52) * k; s.Ss, s.Fs = subdivide(sk[cz > s.hem], len(b['v']), fine)
        rb = s.Sb @ r; Nb = normals(rb, s.Fb); 
        nb = len(rb); A = np.zeros((nb,)); import scipy.sparse as sp; e = np.concatenate([s.Fb[:, [0, 1]], s.Fb[:, [1, 2]], s.Fb[:, [2, 3]], s.Fb[:, [3, 0]]]); M = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(nb, nb)).tocsr(); M.data[:] = 1; deg = np.asarray(M.sum(1)).ravel(); q = rb.copy()
        ecnt = {}; 
        for a, d in np.sort(e, 1).tolist(): ecnt[(a, d)] = ecnt.get((a, d), 0) + 1
        bv = np.zeros(nb, bool); bv[np.array([k_ for k_, c_ in ecnt.items() if c_ == 1]).ravel()] = True
        for _ in range(14): L = (M @ q) / deg[:, None]; q = np.where(bv[:, None], q, q * .4 + L * .6)
        Nq = normals(q, s.Fb); xa = np.abs(rb[:, 0]); cc = np.stack([xa, rb[:, 1], rb[:, 2]], 1); al = ((cc - sh) @ ax) / aL ** 2; slv = smooth(.10, .85, al) * (xa > sh[0] * .8); hgt = smooth(s.zw + .30 * k, s.zw + .02 * k, rb[:, 2]) * (1 - slv); ease = T.get('ease', 1.0)
        off = (.012 + .030 * slv * ease + .026 * hgt * ease) * k; q = q + Nq * off[:, None]; fa = np.arctan2(rb[:, 0], -rb[:, 1]); zz_ = (rb[:, 2] - s.zw) / k; fold = smooth(-.03, .05, zz_) * np.sin(fa * 13 + 2.2 * np.sin(fa * 4 + 1) + zz_ * 5) * smooth(.34, .02, zz_) * .0075 + np.sin(rb[:, 0] / k * 62 + 9 * zz_ * np.sign(rb[:, 0]) + 2 * np.sin(zz_ * 11)) * smooth(.12, .30, zz_) * .0035; sa_ = np.sin(al * 34 + 2.5 * rb[:, 1] / k * 14) * .005; q = q + Nq * ((fold * (1 - slv) + sa_ * slv) * k)[:, None]; q[:, 2] -= .012 * slv * k; waist = smooth(s.zw + .025 * k, s.zw - .01 * k, rb[:, 2]); s.waistb = waist; s.bRest = q; s.slv = slv; s.bneck = bv & (rb[:, 2] > nk[2] - .06 * k) & (al < .3); s.bhem = bv & (al > .4)
        i = np.where(s.bneck)[0]; a_ = np.arctan2(q[i, 0], -(q[i, 1] - nk[1])); r_ = np.hypot(q[i, 0], q[i, 1] - nk[1]); D = np.column_stack([np.ones(len(i)), np.cos(a_), np.sin(a_) * 0, np.cos(2 * a_), np.cos(3 * a_)]); fr = D @ np.linalg.lstsq(D, r_, rcond=None)[0]; fz = D @ np.linalg.lstsq(D, q[i, 2], rcond=None)[0]; q0 = q.copy(); q[i] = np.column_stack([np.sin(a_) * fr, nk[1] - np.cos(a_) * fr, fz + .004 * k])
        near = cKDTree(q0[i]).query(q0, k=4); w_ = (np.exp(-(near[0].min(1) / (.022 * k)) ** 2) * (~s.bneck))[:, None]; dq = (q[i] - q0[i])[near[1]].mean(1); q = q + dq * w_
        s.bBind = Bound(h, q, s.cid if False else None); s.bBind.wi, s.bBind.ww = s._sw(s.Sb)
        rs = s.Ss @ r; ce = np.array([0, rs[rs[:, 2] > s.zw - .06 * k][:, 1].mean()]); an = np.arctan2(rs[:, 0], -(rs[:, 1] - ce[1])); bi = ((an + np.pi) / (2 * np.pi) * 24).astype(int) % 24; tz = np.array([rs[bi == i][:, 2].max() for i in range(24)]); zt = np.interp(an, (np.arange(24) + .5) / 24 * 2 * np.pi - np.pi, tz, period=2 * np.pi); rs[:, 2] += (s.zw - zt) * smooth(s.zw - .30 * k, s.zw - .06 * k, rs[:, 2]); cz = rs[:, 2]; ce = np.array([0, rs[cz > s.zw - .05 * k][:, 1].mean()]); d = rs[:, :2] - ce; an = np.arctan2(d[:, 0], -d[:, 1]); down = smooth(s.zw - .01 * k, s.zw - .16 * k, cz); full = T.get('full', 1.75); pl = T.get('pleats', 19); s.sAng = an
        rad = np.hypot(d[:, 0], d[:, 1]); hip = np.median(rad[(cz > s.zw - .22 * k) & (cz < s.zw - .10 * k)]); L0 = 2 * np.pi * hip * full; s.flat = np.stack([an / (2 * np.pi) * L0, np.zeros(len(an)), cz, np.full(len(an), L0)], 1); s.sRest = rs
        lim = rad * (1 - down) + np.minimum(rad, hip * (1.05 + .25 * np.clip((s.zw - cz) / (.5 * k), 0, 1.4))) * down; ph = an * pl + 1.7 * np.sin(an * 3 + 1) + .8 * np.sin(an * 5); s.sPin = rs.copy(); s.sPin[:, :2] = ce + d / rad[:, None] * (lim + (.004 + .004 * (cz > s.zw - .035 * k) + T.get('pleat', .021) * down) * k * (1 + np.sin(ph)))[:, None]; s.sPinned = cz > s.zw - .035 * k; s.sBind = Bound(h, s.sPin); s.sBind.wi, s.sBind.ww = s._sw(s.Ss)
        # belt
        ring = np.concatenate([s.sPin[cz > s.zw - .030 * k], q[rb[:, 2] < s.zw - .004 * k]]); an2 = np.linspace(-np.pi, np.pi, 72, endpoint=False); aa = np.arctan2(ring[:, 0], -(ring[:, 1] - ce[1])); rr = np.hypot(ring[:, 0], ring[:, 1] - ce[1]); ib = ((aa + np.pi) / (2 * np.pi) * 36).astype(int) % 36; Rm = np.array([rr[ib == i].max() if (ib == i).any() else np.nan for i in range(36)]); ok = ~np.isnan(Rm); R0 = np.interp(an2, (np.arange(36)[ok] + .5) / 36 * 2 * np.pi - np.pi, Rm[ok], period=2 * np.pi); from scipy.ndimage import gaussian_filter1d as gf; R0 = gf(R0, 2.0, mode='wrap')
        prof = np.array([[-.026, -.010], [-.026, .009], [-.018, .013], [0, .0135], [.018, .013], [.026, .009], [.026, -.010]]) * k; s.beltP = np.stack([np.stack([np.sin(an2) * (R0 + p[1]), ce[1] - np.cos(an2) * (R0 + p[1]), np.full(72, s.zw - .022 * k) + p[0] + .004 * np.cos(an2) * k], 1) for p in prof])
        s.beltB = Bound(h, s.beltP.reshape(-1, 3), np.where((r[:NBODY, 2] < s.zw + .06) & (r[:NBODY, 2] > s.zw - .08) & (np.abs(r[:NBODY, 0]) < .2))[0])
        if build: s.make(sub, coll)

    def _sw(s, S):
        W = S @ s.h.W; top = np.argsort(-W, 1)[:, :6]; ww = np.take_along_axis(W, top, 1); return top, ww / ww.sum(1, keepdims=True)

    def make(s, sub=1, coll=None, hair=True, sss=0.):
        h, b, r, k, T, L = s.h, base(), s.h.rest, s.k, s.T, s.look; bn = np.array(h.order); dom = bn[h.wi[:NBODY, 0]]; s.H.build(sss=sss, hair=hair, coll=coll); s.objs = list(s.H.objs)
        c = r[s.body].mean(1); inhead = s.H.sel; armf = np.array([any(dom[i].startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal')) for i in q) for q in s.body]); leg = (c[:, 2] < s.hem + .20 * k) & (np.abs(c[:, 0]) < .30 * k) & ~armf; keep = (armf | leg) & ~inhead
        if T.get('hem', .52) < .25: keep = (armf | ((c[:, 2] < .30 * k) & ~armf)) & ~inhead
        s.Sk, s.Fk = subdivide(s.body[keep], len(b['v']), sub); s.kB = s._sw(s.Sk); rk = s.Sk @ r; s.rk = rk; s.oBody = bl.mesh(s.name + '_skin', rk, s.Fk, mats=skin_body(L), attrs={'rest': rk}, coll=coll); s.objs.append(s.oBody)
        cm = cloth_mat(s.name, T.get('color', (.8, .74, .62)), T.get('stripe'), hem=(s.hem + .035 * k, T.get('hemc', T.get('stripe') or tuple(np.array(T.get('color', (.8, .74, .62))) * .6))))
        s.oBod = bl.mesh(s.name + '_bodice', s.bRest, s.Fb, mats=cm, attrs={'rest': s.Sb @ r}, subsurf=1, coll=coll); s.oSk = bl.mesh(s.name + '_skirt', s.sPin, s.Fs, mats=cm, attrs={'rest': s.Ss @ r}, subsurf=1, coll=coll)
        for o in (s.oBod, s.oSk): m = o.modifiers.new('sol', 'SOLIDIFY'); m.thickness = .0035 * k; m.offset = 0
        s.objs += [s.oBod, s.oSk]; lm = leather(s.name, T.get('leather', (.33, .18, .09)))
        if s.belted: v, f = loft(s.beltP); s.oBelt = bl.mesh(s.name + '_belt', v, f, mats=lm, attrs={'rest': v}, coll=coll); s.objs.append(s.oBelt)
        s._sandals(lm, coll); s.extras = []
        for fn in L.get('extras', []): fn(s, coll)

    def _sandals(s, lm, coll):
        h, k = s.h, s.k; r = h.rest[:NBODY]; V, F, no = [], [], 0; ids = np.where(r[:, 2] < .16 * k)[0]
        for sg in (1, -1):
            ft = ids[r[ids, 0] * sg > 0]; lo = r[ft][r[ft, 2] < .022 * k][:, :2]; hu = lo[ConvexHull(lo).vertices]; c = hu.mean(0); an = np.linspace(-np.pi, np.pi, 40, endpoint=False); d = hu - c; aa = np.arctan2(d[:, 0], d[:, 1]); o = np.argsort(aa); t = np.linspace(0, 1, 8, endpoint=False); dens = np.concatenate([hu[o][i] * (1 - t[:, None]) + np.roll(hu[o], -1, 0)[i] * t[:, None] for i in range(len(hu))]); d = dens - c; aa = np.arctan2(d[:, 0], d[:, 1]); o = np.argsort(aa); R = np.interp(an, aa[o], np.hypot(*d[o].T), period=2 * np.pi) + .004 * k
            P = c + np.stack([np.sin(an) * R, np.cos(an) * R], 1); zz = [(-.012, .97), (-.010, 1.), (.001, 1.), (.003, .96), (.003, .5), (.003, .02)]; rg = np.stack([np.concatenate([c + (P - c) * q, np.full((40, 1), z * k)], 1) for z, q in zz]); v, f = loft(rg); V.append(v); F.append(f + no); no += len(v); bot = [(-.012, .97), (-.012, .02)]
            def strap(o, nrm, w, half=False):
                nonlocal no
                nrm = np.asarray(nrm, float) / np.linalg.norm(nrm); d = (r[ft] - o) @ nrm; p = r[ft][np.abs(d) < .011 * k]; a = np.cross(nrm, [1, 0, 0]); a /= np.linalg.norm(a); bb = np.cross(nrm, a); q = np.stack([(p - o) @ a, (p - o) @ bb], 1)
                if len(q) < 6: return
                hu = q[ConvexHull(q).vertices]; hc = hu.mean(0); t = np.linspace(0, 1, 8, endpoint=False); de = np.concatenate([hu[i] * (1 - t[:, None]) + hu[(i + 1) % len(hu)] * t[:, None] for i in range(len(hu))]); dd = de - hc; aa = np.arctan2(dd[:, 0], dd[:, 1]); oo = np.argsort(aa); an = np.linspace(-np.pi, np.pi, 28, endpoint=False); R = np.interp(an, aa[oo], np.hypot(*dd[oo].T), period=2 * np.pi)
                rings = []
                for z, e in ((-w, .000), (-w, .0028), (-w * .5, .0036), (w * .5, .0036), (w, .0028), (w, 0)): Rq = R + e * k; q2 = hc + np.stack([np.sin(an) * Rq, np.cos(an) * Rq], 1); rings.append(o + a * q2[:, :1] + bb * q2[:, 1:] + nrm * z * k)
                v, f = loft(np.array(rings)); V.append(v); F.append(f + no); no += len(v)
            an_ = h.head[h.ix['foot.L' if sg > 0 else 'foot.R']]; toe = h.head[h.ix['toe2-1.L' if sg > 0 else 'toe2-1.R']]; m = toe - an_; m[2] = 0; m /= np.linalg.norm(m)
            strap(np.array([toe[0], toe[1], .02]) - m * .012 * k, m, .006); strap(np.array([toe[0], toe[1], .03]) - m * .052 * k, m + [0, 0, .15], .005); strap(an_ + [0, 0, .035 * k], [0, 0, 1], .006); strap(an_ + [0, 0, .068 * k], [0, -.1, 1], .005); strap(an_ + m * .035 * k + [0, 0, -.004], m * .8 + [0, 0, .75], .005)
        v = np.concatenate(V); s.sanB = Bound(h, v, ids); s.oSan = bl.mesh(s.name + '_sandals', v, np.concatenate(F), mats=lm, attrs={'rest': v}, coll=coll); s.objs.append(s.oSan)

    # ------------------------------------------------------------ simulation and pose
    def bones(s, p):
        """p: dict(RW, root, extra, yaw, local, lift)."""
        R, P = s.h.fkw(p['RW'], p['root'], p.get('extra'), p.get('yaw'), p.get('local')); return R, P + np.asarray(p.get('at', (0, 0, 0)), float)
    def ground(s, fn, f0, f1, win=12):
        """vertical correction per frame so that the lower foot stands on the floor (a run keeps its flight phase)."""
        from scipy.ndimage import minimum_filter1d, gaussian_filter1d
        ids = np.where(s.h.rest[:NBODY, 2] < .05 * s.k)[0]; z = []
        for f in range(f0, f1 + 1): R, P = s.bones(fn(f)); z.append(s.h.skin(s.h.rest[ids], R, P, ids)[:, 2].min())
        z = gaussian_filter1d(minimum_filter1d(np.array(z), 2 * win + 1, mode='nearest'), win * .5, mode='nearest'); return lambda f: .012 * s.k - z[int(np.clip(f - f0, 0, len(z) - 1))]
    def fingers(s, L=.35, Rr=.35, spread=0.):
        """relaxed or curled hands in rest axes."""
        o = {}; h = s.h; p = lambda n: h.head[h.ix[n]]
        for sd, amt in (('L', L), ('R', Rr)):
            w = p(f'wrist.{sd}'); a = p(f'finger2-1.{sd}') - w; pn = palm_dir(h, sd)
            for f in range(2, 6):
                k, t = p(f'finger{f}-1.{sd}'), h.tail[h.ix[f'finger{f}-3.{sd}']]; ax = np.cross(t - k, pn); ax /= np.linalg.norm(ax)
                for j, q in ((1, .55), (2, .95), (3, .7)): o[f'finger{f}-{j}.{sd}'] = rot(ax, amt * q * (1 + .08 * (f - 3)))
            k, t = p(f'finger1-2.{sd}'), h.tail[h.ix[f'finger1-3.{sd}']]; ax = np.cross(t - k, pn * .6 + a / np.linalg.norm(a) * .4); ax /= np.linalg.norm(ax)
            for j, q in ((2, .35), (3, .45)): o[f'finger1-{j}.{sd}'] = rot(ax, amt * q)
        return o
    def simulate(s, fn, f0, f1, wind=lambda f, x: np.zeros(3), warm=40, tag=None, force=False):
        """fn(frame) -> pose dict. Cached per shot."""
        p = f'{CACHE}/sim_{tag}_{s.name}.npz'
        if tag and os.path.exists(p) and not force: d = np.load(p); s.sim = (int(d['f0']), d['b'], d['k']); return
        k = s.k; T = s.T; cb = Cloth(s.bRest, s.Fb, s.bneck, np.clip(.12 * (s.waistb > .95) + .022 + .012 * (1 - s.slv) * (1 - s.waistb), 0, .6), thick=.006 * k + .004 * k * s.slv, stretch=T.get('loose', 1.035), bend=.5, damp=.985); ck = Cloth(s.sRest, s.Fs, s.sPinned, T.get('hold', .010), thick=.010 * k, bend=.25, damp=.988, fric=.10, flat=s.flat); s.cid2 = s.cid; f = s.body[np.isin(s.body, s.cid).all(1)]; mp = -np.ones(NBODY, int); mp[s.cid] = np.arange(len(s.cid)); ff = mp[f]; B, K = [], []; last = None
        for fr in range(f0 - warm, f1 + 1):
            R, P = s.bones(fn(max(fr, f0) if s.look.get('hold', False) else fr)); v = s.h.skin(s.h.rest[s.cid], R, P, s.cid); n = normals(v, ff); hip = P[s.h.ix['spine03']]; hy = R[s.h.ix['spine03']]
            if last is not None and cb.x is not None:                      # simulate in the body's frame: carry the cloth along, keep a little drag
                from scipy.spatial.transform import Rotation as Ro
                dR = hy @ last[1].T; dR = Ro.from_rotvec(Ro.from_matrix(dR).as_rotvec() * .85).as_matrix()
                for c in (cb, ck): c.x = (c.x - last[0]) @ dR.T + last[0] + (hip - last[0]) * .93; c.v = c.v @ dR.T
            last = (hip.copy(), hy.copy()); xb = cb.step(s.bBind.at(R, P), v, n, wind(fr, s)); xk = ck.step(s.sBind.at(R, P), v, n, wind(fr, s))
            if fr >= f0: B.append(xb.astype(np.float32).copy()); K.append(xk.astype(np.float32).copy())
        s.sim = (f0, np.array(B), np.array(K))
        if tag: np.savez(p, f0=f0, b=s.sim[1], k=s.sim[2])
    def pose(s, p, fr, e=None, gaze=(0, 0), pupil=.36, hair=None):
        R, P = s.bones(p); s.R, s.P = R, P; h = s.h; T = P - np.einsum('nij,nj->ni', R, h.head)
        def lbs(v, w): A = np.einsum('vk,vkij->vij', w[1], R[w[0]]); t = np.einsum('vk,vki->vi', w[1], T[w[0]]); return np.einsum('vij,vj->vi', A, v) + t
        bl.update(s.oBody, lbs(s.rk, s.kB)); f0, B, K = s.sim; i = int(np.clip(fr - f0, 0, len(B) - 1)); bl.update(s.oBod, B[i]); bl.update(s.oSk, K[i])
        if s.belted: bl.update(s.oBelt, s.beltB.at(R, P))
        bl.update(s.oSan, s.sanB.at(R, P)); s.H.pose(e or {}, R, P, gaze, pupil)
        if s.H.hair: s.H.hair.pose(fr / 60, **(hair or {}))
        for x in s.extras: x(R, P, fr)
