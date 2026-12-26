"""python3 build_ht.py : the plates of the heart shots (prefix ht), written to ../../src/data/at_ht_front.js, at_ht_apex.js, at_ht_sec.js
Every layer (great arteries, veins, pulmonary arteries, the heart itself) is laid flat ALONE, so that nothing is missing behind its neighbour when it moves. Besides the outlines and drawn shadow shapes of vector.py a layer holds
  f    fibre lines of every part (heart: the true run of the superficial muscle, from the base obliquely to the left and round the tip; vessels: rings), g  lines along a vessel
  c    the middle lines of the coronary vessels (layers *_co)
  nm   a small map of the way the surface faces ( x, y ) and of how deep it lies between its neighbours, for the choice of the pen's colour
  mo   how every place moves on the paper, a coarse grid for each of the movements of a beat: sink (the base comes down to the tip), wring (the walls close in), twist, atr (the small chambers close), rv (the right chamber is drawn to the septum)"""
import sys, base64
sys.dont_write_bytecode = True
from build import *
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import distance_transform_edt
one = lambda q: verts(find("^" + q + "$"))
LA, LV, RA, RV = [one("Cavity of " + q) for q in ("left atrium", "left ventricle", "right atrium", "right ventricle")]
def ann(A, B, r=.10): d, _ = cKDTree(A).query(B); k = np.argsort(d)[:max(30, int(len(B) * r))]; return B[k].mean(0)
MV, TV = ann(LA, LV), ann(RA, RV); APEX = LV[np.argmax(np.linalg.norm(LV - LA.mean(0), axis=1))]; BASE = .55 * MV + .45 * TV; AX = APEX - BASE; LEN = np.linalg.norm(AX) * 1.10; AX /= np.linalg.norm(AX); AV_ = one("Anterior cusp of aortic valve").mean(0)
SEPN = np.cross(AX, [0, 0, 1.]); SEPN /= np.linalg.norm(SEPN)
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def fibre_v(i):
    """superficial muscle of the ventricles: steep on the walls, more and more round near the tip"""
    V, F = mesh(i); n = norms(V, F); q = V - BASE; u = np.clip((q @ AX) / LEN, -.3, 1.05); t = unit(np.cross(np.repeat(AX[None], len(V), 0), n)); l = unit(AX - (n @ AX)[:, None] * n); t = t * np.sign(TWS)
    al = np.radians(np.interp(u, [-.2, .1, .5, .8, .93, 1.02], [60, 66, 64, 50, 26, 4])); return np.cos(al)[:, None] * t + np.sin(al)[:, None] * l
TWS = -1.      # the turn of the outer layer: on the front from the right side of the base down to the left, over the groove, round the tip
def fibre_a(i):
    """the small chambers: bundles that run across, from the crest between the two hollow veins to the ear"""
    V, F = mesh(i); n = norms(V, F); up = np.array([.10, 1, 0.]); t = unit(np.cross(np.repeat(up[None], len(V), 0), n)); l = unit(up - (n @ up)[:, None] * n); w = .42 + .25 * np.sin(V[:, 1] * 160 + V[:, 0] * 90); return unit(t + w[:, None] * l)
def merged(ids):
    Vs, Fs, k = [], [], 0
    for i in ids: V, F = mesh(i); Vs.append(V); Fs.append(F + k); k += len(V)
    return np.concatenate(Vs), np.concatenate(Fs)
def axis_of(V, F, start):
    """along a tube: the way from one end over the surface; its slope is the direction of the vessel"""
    uq, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.ravel(); G = inv[F]; E = np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]); near = cKDTree(uq).query_pairs(.0022, output_type="ndarray"); E = np.concatenate([E, near]); w = np.linalg.norm(uq[E[:, 0]] - uq[E[:, 1]], axis=1) + 1e-6; M = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(uq),) * 2).tocsr(); M.sum_duplicates(); s = np.argsort(np.linalg.norm(uq - start, axis=1))[:14]; d = dijkstra(M, indices=s).min(0); d[~np.isfinite(d)] = 0; d = d[inv]
    t = cKDTree(V); _, nb = t.query(V, 34); P = V[nb] - V[nb].mean(1, keepdims=True); y = d[nb] - d[nb].mean(1, keepdims=True); C = np.einsum("nki,nkj->nij", P, P) + np.eye(3) * 1e-9; b = np.einsum("nki,nk->ni", P, y); g = unit(np.linalg.solve(C, b[..., None])[..., 0]); _, nb = t.query(V, 60); return unit(g[nb].mean(1))
def lines(idm, zb, view, V, F, D, k, sep, minl, seed=3):
    m = idm == k; ys, xs = np.nonzero(m)
    if len(ys) < 400: return []
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; M = m[y0:y1, x0:x1]; h, w = M.shape; g = D @ view.R.T; g = np.stack([g[:, 0], -g[:, 1]], 1); P = view(V); dx, dy, uu = np.zeros((h, w)), np.zeros((h, w)), np.zeros((h, w)); rast_dir(P - np.array([x0, y0, 0.]), F, g, np.ones(len(V)), 1, np.where(M, 1, 0).astype(np.int32), zb[y0:y1, x0:x1].copy(), dx, dy, uu); W = np.maximum(cv2.GaussianBlur((uu > 0).astype(np.float32), (0, 0), 5), 1e-3); dx, dy = (cv2.GaussianBlur(q.astype(np.float32), (0, 0), 5) / W for q in (dx, dy)); o = np.random.default_rng(seed).permutation(np.flatnonzero(M.ravel()))[:90000]; pts, st = trace(M, dx.astype(np.float64), dy.astype(np.float64), sep, minl, o); st = np.r_[st, len(pts)]; off = np.array([x0, y0], np.float32); return [cv2.approxPolyDP(pts[a:b][:, None], .8, False)[:, 0] + off for a, b in zip(st[:-1], st[1:])]
def b64(a): return base64.b64encode(a.tobytes()).decode()
def nmap(idm, n, occ, cell=5):
    m = idm > 0; h, w = m.shape; ys, xs = np.nonzero(m); x0, x1, y0, y1 = max(xs.min() - 20, 0), min(xs.max() + 20, w), max(ys.min() - 20, 0), min(ys.max() + 20, h); N = n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9); N = np.where(m[..., None], N, 0); wt = np.maximum(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3), 1e-3); A = np.stack([cv2.GaussianBlur((q * m).astype(np.float32), (0, 0), 3) / wt for q in (N[..., 0], -N[..., 1], occ)], -1); ix = distance_transform_edt(~m, return_distances=False, return_indices=True); A = A[ix[0], ix[1]][y0:y1:cell, x0:x1:cell]; return dict(x=int(x0), y=int(y0), c=cell, w=int(A.shape[1]), h=int(A.shape[0]), d=b64(np.clip(A * 127 + 128, 0, 255).astype(np.uint8)))
def moves(idm, zb, view, cell=40):
    """every place of the visible surface is moved as the real wall moves (in space), and the movement is laid on the paper"""
    m = idm > 0; ix = distance_transform_edt(~m, return_distances=False, return_indices=True); z = zb[ix[0], ix[1]].astype(np.float32); z = cv2.GaussianBlur(z, (0, 0), 14); h, w = m.shape; gy, gx = np.meshgrid(np.arange(0, h + cell, cell), np.arange(0, w + cell, cell), indexing="ij"); Z = z[np.clip(gy, 0, h - 1), np.clip(gx, 0, w - 1)]; Q = np.stack([(gx - w / 2) / view.s, (h / 2 - gy) / view.s, Z / view.s], -1) @ view.R + view.c; q = Q - BASE; a = q @ AX; u = a / LEN; rho = q - a[..., None] * AX; side = (Q - .5 * (MV + TV)) @ unit(TV - MV); sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    fall = np.where(u >= 0, (1 - np.clip(u, 0, 1)) ** 1.15, sm(1 + u / .78)); lat = 1 + .55 * sm(side / .045) - .18 * np.exp(-((np.linalg.norm(Q - AV_, axis=-1) / .022) ** 2)); d1 = AX * (LEN * .17 * fall * lat)[..., None]; bell = sm((u + .10) / .45) * (1 - .55 * sm((u - .62) / .42)); d2 = -rho * (.15 * bell)[..., None]; th = np.radians(np.interp(u, [-.6, 0, .35, 1.], [0, -4.5, 0, 13.])); d3 = np.cross(AX, rho) * th[..., None]; C = np.where((side > .012)[..., None], RA.mean(0), LA.mean(0)); d4 = (C - Q) * (.16 * sm((-u + .10) / .22) * sm((u + .95) / .3) * sm((.062 - np.linalg.norm(Q - C, axis=-1)) / .022))[..., None]; right = sm((side + .004) / .030); d5 = -unit(TV - MV) * (.013 * right * bell)[..., None] + np.array([0, 0, -.004]) * (right * bell)[..., None]; G = {}
    for k, d in dict(sink=d1, wring=d2, twist=d3, atr=d4, rv=d5).items(): e = d @ view.R.T; G[k] = b64(np.clip(np.stack([e[..., 0], -e[..., 1]], -1) * view.s * 8, -32000, 32000).astype("<i2"))
    return dict(c=cell, w=int(gx.shape[1]), h=int(gx.shape[0]), **G), (view(BASE)[:2].round().tolist(), view(APEX)[:2].round().tolist())
def layer(name, groups, view, dirs, sep, clip=None, mo=False, ao=(22., 40.), keep=None, extra=None):
    """groups: lists of structures, each list is ONE thing on the paper; dirs(first id) -> (V, F) -> direction or None"""
    heads = [g[0] for g in groups]; G = {g[0]: merged(g) for g in groups}; geo = lambda i: G[i]; idm, zb, n = buffers(heads, view, geo, clip); parts = plate(heads, view, geo=geo, clip=clip, fib=0, ao=ao); m = idm > 0; zm = np.where(m, zb, 0).astype(np.float32); w1 = cv2.GaussianBlur(m.astype(np.float32), (0, 0), ao[0]); occ = np.clip((cv2.GaussianBlur(zm, (0, 0), ao[0]) / np.maximum(w1, 1e-3) - zm) / ao[1], -.6, 1.) * m
    if keep: parts = [d for d in parts if d["i"] in keep]
    for d in parts:
        i = d["i"]; V, F = G[i]
        if keep: b = np.floor(np.min([q.min(0) for q in d["p"]], 0)).astype(int) - 3; e_ = np.ceil(np.max([q.max(0) for q in d["p"]], 0)).astype(int) + 4; b = np.maximum(b, 0); d["c"] = strokes(skeletonize(idm[b[1]:e_[1], b[0]:e_[0]] == i + 1), b.astype(np.float32), 9, .8)
        if clip is not None: F = F[clip(V[F].mean(1), i)]
        for key, D_ in (dirs(i, V, F) or {}).items(): d[key] = lines(idm, zb, view, V, F, D_, i + 1, sep[key] if isinstance(sep, dict) else sep, 26)
    o = dict(parts=[{**{k: enc(d[k]) if isinstance(d.get(k), list) else d[k] for k in ("n", "k", "p", "s", "d", "h", "r", "l", "f", "g", "c") if d.get(k)}, "z": round(d["z"])} for d in parts], nm=nmap(idm, n, occ), sil=enc(polys(m, np.zeros(2, np.float32), .8, 60, 1.5)))
    if mo: o["mo"], (o["base"], o["apex"]) = moves(idm, zb, view)
    o.update(extra or {}); return name, D(view, **o)
def write_all(path, L):
    with open(path, "w") as f:
        f.write("// written by tools/anatomy/build_ht.py (reference: BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0): flat outlines, drawn shadows, fibres, how a place faces and moves\n'use strict';\nvar AT = typeof AT === 'undefined' ? {} : AT;\n")
        for n, o in L: f.write(f"AT.{n} = " + json.dumps(o, separators=(",", ":")) + ";\n")
    print(path, round(os.path.getsize(path) / 1e6, 2), "MB")
f1 = lambda q: find("^" + q + "$"); WV, WL, WR = f1("Wall of ventricle"), f1("Wall of left atrium"), f1("Wall of right atrium")
SMALLV = [i for i in CORV if not re.search("coronary sinus|great cardiac", PARTS[i]["name"], re.I)]
AORTA = f1("Ascending aorta") + f1("Arch of aorta") + f1("Descending thoracic aorta"); BRA = [f1("Brachiocephalic artery") + f1("Right common carotid artery"), f1("Right subclavian artery"), f1("Left common carotid artery"), f1("Left subclavian artery")]
def tube(start): return lambda V, F: (lambda a: dict(f=unit(np.cross(a, norms(V, F))), g=a))(axis_of(V, F, np.array(start, float)))
def ves_dirs(i, V, F):
    c = V[np.argmin(V[:, 1])] if i != AORTA[0] else AV_; return tube(c)(V, F)
def heart_dirs(i, V, F): return dict(f=fibre_v(i)) if i in WV else dict(f=fibre_a(i)) if i in WR + WL else None
def front():
    c = verts(WALL); c = (c.min(0) + c.max(0)) / 2; v = View(-12, 3, 9000, c + np.array([.004, .018, 0]), 1900, 2200); L = []; S = dict(f=11., g=17.)
    L.append(layer("ht_f_ao", [AORTA + sum(BRA, [])], v, ves_dirs, S)); L.append(layer("ht_f_pt", [f1("Pulmonary trunk") + f1("Left pulmonary artery") + find("Trunk of left pulmonary artery")], v, ves_dirs, S)); L.append(layer("ht_f_back", [f1("Right pulmonary artery"), f1("Right superior pulmonary vein"), f1("Right inferior pulmonary vein"), f1("Left superior pulmonary vein"), f1("Left inferior pulmonary vein")], v, ves_dirs, S)); L.append(layer("ht_f_ve", [f1("Superior vena cava") + f1("Right brachiocephalic vein") + f1("Right internal jugular vein") + f1("Left brachiocephalic vein"), f1("Inferior vena cava")], v, ves_dirs, S))
    L.append(layer("ht_f_h", [[i] for i in WV + WR + WL], v, heart_dirs, dict(f=7.), mo=True)); L.append(layer("ht_f_co", [[i] for i in WV + WR + WL + CORA + SMALLV], v, lambda *a: None, 7., keep=CORA + SMALLV)); write_all(OUT + "/at_ht_front.js", L)
def apex():
    c = verts(WALL); c = (c.min(0) + c.max(0)) / 2; v = View(-36, -30, 9000, c + np.array([.004, 0, 0]), 1900, 1900); L = []; S = dict(f=11., g=17.)
    L.append(layer("ht_a_g", [AORTA, f1("Pulmonary trunk") + f1("Left pulmonary artery"), f1("Superior vena cava"), f1("Inferior vena cava"), f1("Left inferior pulmonary vein"), f1("Left superior pulmonary vein")], v, ves_dirs, S)); L.append(layer("ht_a_h", [[i] for i in WV + WR + WL], v, heart_dirs, dict(f=7.), mo=True)); L.append(layer("ht_a_co", [[i] for i in WV + WR + WL + CORA + SMALLV], v, lambda *a: None, 7., keep=CORA + SMALLV)); write_all(OUT + "/at_ht_apex.js", L)
def sec():
    n = np.cross(MV - TV, APEX - TV); n = unit(n if n[2] > 0 else -n); c = np.mean([MV, TV, APEX], 0); c = c - n * ((c - TV) @ n) + n * .0015; yaw = np.degrees(np.arctan2(-n[0], n[2])); pit = np.degrees(np.arcsin(np.clip(n[1], -1, 1))); a = View(yaw, pit, 1).R @ AX; v = View(yaw, pit, 9500, c, 1800, 1900, np.degrees(np.arctan2(-.86, .50) - np.arctan2(a[1], a[0])))
    ix = [i for i in dict.fromkeys(HEART + WALL + find("papillary|^Ascending aorta|^Arch of aorta|^Pulmonary trunk|pulmonary vein$|coronary sinus|vena cava|pulmonary artery$") + CORA + SMALLV) if not re.search("^Cavity|entricular foramen|Third|Fourth|lateral ventricle", PARTS[i]["name"]) and 1.15 < verts(i)[:, 1].mean() < 1.45]
    def dirs(i, V, F):
        if i in WV: N = norms(V, F); q = V - BASE; l = unit(AX - (N @ AX)[:, None] * N); t = unit(np.cross(N, l)); w = .32 * np.sin(V[:, 0] * 210 + V[:, 1] * 330) + .15 * np.sin(V[:, 2] * 500); return dict(f=unit(l + w[:, None] * t))
        if i in WR + WL: return dict(f=fibre_a(i))
        if kind(i) == "m" and "apillary" in PARTS[i]["name"]: return dict(f=axis_of(V, F, V[np.argmax((V - BASE) @ AX)]))
        return None
    clip = lambda C, i: (C - c) @ n < 0; bare = [i for i in ix if not re.search("leaflet|cusp|^(Left|Right) pulmonary artery|Pulmonary trunk|orta", PARTS[i]["name"]) and i not in CORA + SMALLV]; name, o = layer("ht_s", [[i] for i in bare], v,          # the leaflets are drawn by hand in every frame
                       dirs, dict(f=13.), clip=clip); cut = []
    def slab(i, h0=0.):
        V, F = mesh(i); h = (V - c) @ n - h0; im = np.zeros((v.h, v.w), np.uint8); any_ = False
        for t in F[(h[F].min(1) < 0) & (h[F].max(1) >= 0)]:
            q = [V[t[j]] + (V[t[(j + 1) % 3]] - V[t[j]]) * h[t[j]] / (h[t[j]] - h[t[(j + 1) % 3]]) for j in range(3) if (h[t[j]] < 0) != (h[t[(j + 1) % 3]] < 0)]
            if len(q) == 2: any_ = True; cv2.line(im, *[tuple(int(e) for e in np.round(v(x)[:2])) for x in q], 255, 2)
        if not any_: return None
        o = im.copy(); cv2.floodFill(o, None, (0, 0), 255); return (o == 0) | (im > 0)
    cv = {i: slab(i) for i in find("^Cavity of (left|right)")}; hollow = np.any([m for m in cv.values() if m is not None], 0)
    for i in ix + list(cv):
        f = cv[i] if i in cv else slab(i)
        if f is None: continue
        if i in WALL: f = f & ~cv2.erode(hollow.astype(np.uint8), np.ones((5, 5))).astype(bool)
        P_ = polys(f, np.zeros(2, np.float32), .7, 30)
        if P_: cut.append(dict(n=PARTS[i]["name"], k="cav" if "Cavity" in PARTS[i]["name"] else kind(i), p=enc(P_)))
    o.update(cut=cut, mv=v(MV)[:2].round().tolist(), tv=v(TV)[:2].round().tolist(), apex=v(APEX)[:2].round().tolist(), base=v(BASE)[:2].round().tolist()); print("cut", round(yaw), round(pit), [(q["n"], len(q["p"])) for q in cut]); write_all(OUT + "/at_ht_sec.js", [(name, o)])
if __name__ == "__main__":
    for q in sys.argv[1:] or ["front", "apex", "sec"]: t = time.time(); globals()[q](); print(q, round(time.time() - t, 1), "s")
