"""HAIR. Thousands of tapered strands combed into locks: roots on the scalp, a flow field from the crown, curls per lock, pushed out of the skull."""
import numpy as np, bl
from scipy.spatial import cKDTree
MM = .001
def smooth(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

class Hair:
    def __init__(s, H, L, coll=None):
        import head as hd
        s.H, s.L = H, L; U = H.U; rg = np.random.default_rng(L.get('seed', 1)); v, N = H.rest, H.N; e = H.eyeC['l']; uv = H.uv(v); th = (uv[:, 0] - .5) * 2 * np.pi; z = (v[:, 2] - e[2]) / U
        ath = np.degrees(abs(th)); sc = H.scalp(L) > .5
        beard = L.get('kind') == 'beard'; bun = L.get('kind') == 'bun'
        if beard: sc = (H.beard_density(v) > .22) & (N[:, 2] > -.93)
        ids = np.where(sc)[0]; s.sc = sc; tree = cKDTree(v)
        crown = np.array([.008 * U, H.yc + .052 * U, v[:, 2].max() - .012 * U]); nC = L['clumps']; per = L['per']; K = L.get('pts', 14); ln0 = L['length'] * U
        # blue-noise-ish clump centres
        cand = rg.choice(ids, min(len(ids), nC * 10), replace=False); chosen = [cand[0]]; nC = min(nC, len(cand) - 1); d = np.linalg.norm(v[cand] - v[cand[0]], axis=1)
        for _ in range(nC - 1): j = d.argmax(); chosen.append(cand[j]); d = np.minimum(d, np.linalg.norm(v[cand] - v[cand[j]], axis=1))
        ch = np.array(chosen); front = smooth(45, 15, ath[ch]) * smooth(.030, .055, z[ch]) ; Q, Rr, RND, CL = [], [], [], []; s.cl_len = []
        cen = np.array([0, H.yc, e[2] + .030 * U])
        def push(p, lift):
            _, j = tree.query(p); q = v[j]; n = N[j]; dd = ((p - q) * n).sum(-1); need = lift - dd; return p + n * np.clip(need, 0, None)[..., None]
        guides = []
        for ci, c in enumerate(ch):
            r0, n0 = v[c], N[c]; f = r0 - crown; f -= n0 * (f @ n0); f /= np.linalg.norm(f) + 1e-6; dn = np.array([0, 0, -1.]) - n0 * -n0[2]; fr = front[ci]
            sw = L.get('sweep', .35) * np.sign(rg.normal(.3 * np.sign(r0[0]) , 1)) ; side = np.cross(n0, f); fw = np.array([.25 * np.sign(r0[0]) + sw * .8, -1, -.25]); fw -= n0 * (fw @ n0) * .8
            d0 = f * .75 + dn * .35 + side * rg.normal(0, .55) + fw * fr * 1.0; d0 /= np.linalg.norm(d0) + 1e-9; ln = ln0 * rg.uniform(.65, 1.2) * np.interp(ath[c], [0, 40, 75, 100, 180], L.get('lenmap', [1.0, .95, .62, .62, .72])); lift = L.get('lift', .55) * rg.uniform(.7, 1.3)
            if beard: d0 = np.array([.15 * np.sign(r0[0]), -.25, -1.]) + rg.normal(0, .22, 3); d0 -= n0 * (d0 @ n0) * .7; d0 /= np.linalg.norm(d0); ln = ln0 * rg.uniform(.6, 1.25) * (1.0 + .5 * smooth(H.lipB, H.lipB - .03 * U, r0[2])) * (.55 if r0[2] > H.lipB else 1)
            p = r0 - n0 * .001; g = [p]; dv = n0 * lift + d0 * (1 - lift * .5); dv /= np.linalg.norm(dv); st = ln / (K - 1); ph = rg.uniform(0, 6.28); cr = L['curl'] * U * rg.uniform(.6, 1.3); wn = L.get('turns', 1.6) * rg.uniform(.7, 1.3) * rg.choice([-1, 1])
            for i in range(1, K):
                t = i / (K - 1); dv = dv + (np.array([0, 0, -1.]) * L.get('grav', .16) + d0 * .06) ; dv /= np.linalg.norm(dv); p = p + dv * st; g.append(p)
            if bun:
                B0 = np.array([0, v[:, 1].max() + .012 * U, e[2] + L.get('bunz', .035) * U]); t_ = np.linspace(0, 1, K)[:, None]; g = list(push(r0 * (1 - t_) + B0 * t_ + (r0 - cen) * np.sin(np.pi * t_) * .25, (.002 + .010 * np.sin(np.pi * t_[:, 0]) * rg.uniform(.4, 1)) * U)); cr *= .35
            g = np.array(g); tn = np.gradient(g, axis=0); tn /= np.linalg.norm(tn, axis=1, keepdims=True); b1 = np.cross(tn, n0 + 1e-3); b1 /= np.linalg.norm(b1, axis=1, keepdims=True) + 1e-9; b2 = np.cross(tn, b1); t = np.linspace(0, 1, K); amp = cr * smooth(0, .45, t)
            g = g + b1 * (amp * np.sin(ph + wn * 2 * np.pi * t) - 0 * amp)[:, None] + b2 * (amp * .8 * np.cos(ph + wn * 2 * np.pi * t))[:, None]; g = push(g, (.0012 + .010 * rg.random() * np.minimum(t * 3, 1)) * U * L.get('body', 1)); g[0] = r0 - n0 * .001; guides.append(g)
            # strands of this lock
            m = max(3, int(per * rg.uniform(.6, 1.4))); rad = L.get('lock', .0052) * U * rg.uniform(.7, 1.25); a = rg.uniform(0, 6.28, m); rr = rad * np.sqrt(rg.random(m)); tn = np.gradient(g, axis=0); tn /= np.linalg.norm(tn, axis=1, keepdims=True) + 1e-9; b1 = np.cross(tn, [.3, .2, .93]); b1 /= np.linalg.norm(b1, axis=1, keepdims=True) + 1e-9; b2 = np.cross(tn, b1)
            w = (1.0 - .72 * smooth(.25, 1, t)); fz = rg.normal(0, 1, (m, 3)); stray = (rg.random(m) < L.get('stray', .10))[:, None, None]; tw = rg.uniform(-1, 1) * 1.6
            aa = a[:, None] + tw * t[None]; st = g[None] + (b1[None] * np.cos(aa)[..., None] + b2[None] * np.sin(aa)[..., None]) * (rr[:, None] * w[None])[..., None] + fz[:, None] * (t[None, :, None] ** 1.6) * (.0010 + .0060 * stray) * U
            cut = rg.uniform(.80, 1.0, m); 
            tt = t[None] * cut[:, None]; ix = tt * (K - 1); i0 = np.clip(ix.astype(int), 0, K - 2); fx = (ix - i0)[..., None]; r_ = np.arange(m)[:, None]; st = st[r_, i0] * (1 - fx) + st[r_, i0 + 1] * fx
            rt = push(st[:, 0], -.0008); st = st + (rt - st[:, 0])[:, None] * (1 - smooth(0, .3, t))[None, :, None]; Q.append(st); w0 = L.get('width', .00030) * U * rg.uniform(.65, 1.35, (m, 1)); Rr.append(w0 * np.interp(t, [0, .3, .75, 1], [.8, 1, .8, .12])[None]); RND.append(np.clip(rg.normal(rg.uniform(.2, .75), .16, m), 0, 1)); CL.append(np.full(m, ci))
        if L.get('fore'):                                              # loose wet strands across the forehead
            for _ in range(L['fore']):
                sg = rg.choice([-1, 1]); x0 = sg * rg.uniform(3, 44) * MM * U; zt_ = e[2] + (L['line'][0] + 4 - abs(x0) / MM / U * .28) * MM * U; ln = rg.uniform(36, 74) * MM * U; sl = sg * rg.uniform(.05, .85); t = np.linspace(0, 1, K); x = x0 + ln * sl * t ** 1.25 * .75 + rg.normal(0, 2.2) * MM * np.sin(t * rg.uniform(3, 7)); z = zt_ - ln * t * (1 - .22 * abs(sl)); hook = rg.uniform(0, .010) * sg * rg.choice([-1, 1]); x = x + hook * np.clip(t - .72, 0, 1) ** 2 * 9; g = H.surf(x, z); lf = (.006 * np.sin(np.pi * np.clip(t * 1.1, 0, 1)) + .0016) * U; g[:, 1] -= lf; g[0] = g[0] + [0, .002, .004]; m = rg.integers(5, 13); of = rg.normal(0, .00085 * U, (m, 3)); w_ = np.interp(t, [0, .5, 1], [1.2, 1.0, .12]); Q.append(g[None] + of[:, None] * w_[None, :, None] + rg.normal(0, .0016 * U, (m, 1, 3)) * (t[None, :, None] ** 3)); Rr.append((.00030 * U * np.interp(t, [0, .3, .8, 1], [.7, 1, .7, .1]))[None].repeat(m, 0)); RND.append(rg.uniform(0, .12, m)); CL.append(np.full(m, rg.integers(0, nC)))
        if bun:                                                       # the knot itself: strands wound round a ball
            B0 = np.array([0, v[:, 1].max() + .020 * U, e[2] + L.get('bunz', .035) * U]); m = 1500; ax = rg.normal(0, 1, (m, 3)) * [1, .35, 1]; ax /= np.linalg.norm(ax, axis=1, keepdims=True); a = np.cross(ax, rg.normal(0, 1, (m, 3))); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(ax, a); w_ = np.linspace(0, 2.6, K); rr = .034 * U * rg.uniform(.86, 1.05, m)
            Q.append(B0 + (a[:, None] * np.cos(w_)[None, :, None] + b[:, None] * np.sin(w_)[None, :, None]) * rr[:, None, None] * np.array([1.05, .8, 1.0])); Rr.append(np.full((m, K), L.get('width', .0003) * 1.4 * U)); RND.append(np.clip(rg.normal(.45, .2, m), 0, 1)); CL.append(np.zeros(m, int))
        s.Q = np.concatenate(Q); s.CL = np.concatenate(CL); s.t = np.linspace(0, 1, K); s.push = push; g0 = np.array(guides); s.gl = g0; s.phase = rg.uniform(0, 6.28, nC); s.free = np.clip((np.linalg.norm(g0[:, -1] - g0[:, 0], axis=1) / ln0), .2, 1)
        s.Q[:, 1:] = push(s.Q[:, 1:], .0006 * U)
        s.mat = hd.hair_mat(L.get('kind', '') + '_' + H.look['name'], L['color'], L['tip'], L.get('rough', .42), .55); s.o = bl.strands(H.look['name'] + '_' + L.get('kind', 'hair'), s.Q, np.concatenate(Rr), s.mat, attrs={'rnd': np.concatenate(RND)}, coll=coll); H.objs.append(s.o)
    def pose(s, t, wind=(0, 0, 0), sway=0.0, acc=(0, 0, 0)):
        """rigid with the head, plus lock-by-lock bending (wind and inertia, in head space)."""
        H = s.H; u = s.t ** 1.7; f = s.free[s.CL]; ph = s.phase[s.CL]; w = np.asarray(wind) @ H.RH; a = np.asarray(acc) @ H.RH
        k = (.62 + .38 * np.sin(t * 7.3 + ph) + .25 * np.sin(t * 13.1 + ph * 2.1))[:, None] * w[None] - a[None] * .012; k = k + sway * np.stack([np.sin(t * 2.1 + ph), np.cos(t * 1.7 + ph), 0 * ph], 1)
        off = (k * f[:, None])[:, None] * u[None, :, None]; Q = s.Q + off
        L = np.linalg.norm(s.Q - s.Q[:, :1], axis=2, keepdims=True); d = Q - Q[:, :1]; Q = Q[:, :1] + d * np.minimum(1, (L + 1e-6) / (np.linalg.norm(d, axis=2, keepdims=True) + 1e-9))
        bl.update_strands(s.o, Q @ H.RH.T + H.TH)
