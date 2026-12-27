"""python3 build_an.py [sec|deep|mus|chest ...] : the plates of the painter an (the airways). The middle plane through head, throat and chest, seen from his left (he looks to the left of the picture): what the plane cuts, what lies behind it; the muscles under the skin; the chest from the front with the fork of the windpipe and the lobes of the lungs.
Paper of the first three: 10 units = 1 mm, X = (0.125 - z) * 10000, Y = (1.76 - y) * 10000 (z forward, y up, metres)."""
import sys, os, time, re, json
from vector import *
OUT = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/../../src/data"); os.makedirs(OUT, exist_ok=True)
S = 10000.; Z0, Y0 = .125, 1.76; X_CUT = .0015
nm = lambda i: PARTS[i]["name"]
def cutmask(i, x0, s=S, pad=3):
    """structure i in the plane x = x0: its filled outline -> mask, offset (paper units at scale s)"""
    V, F = mesh(i); h = V[:, 0] - x0
    if h.min() >= 0 or h.max() <= 0: return None
    q = F[(h[F].min(1) < 0) & (h[F].max(1) >= 0)]; seg = []
    for t in q:
        p = [V[t[j]] + (V[t[(j + 1) % 3]] - V[t[j]]) * h[t[j]] / (h[t[j]] - h[t[(j + 1) % 3]]) for j in range(3) if (h[t[j]] < 0) != (h[t[(j + 1) % 3]] < 0)]
        if len(p) == 2: seg.append([[(Z0 - a[2]) * s, (Y0 - a[1]) * s] for a in p])
    if not seg: return None
    g = np.array(seg); o = np.floor(g.reshape(-1, 2).min(0)) - pad; w, hh = (np.ceil(g.reshape(-1, 2).max(0)) - o + pad).astype(int)
    if w > 9000 or hh > 12000: return None
    m = np.zeros((hh + 1, w + 1), np.uint8)
    for a, b in np.round((g - o) * 16).astype(int): cv2.line(m, tuple(int(e) for e in a), tuple(int(e) for e in b), 255, 2, cv2.LINE_8, 4)
    f = m.copy(); cv2.floodFill(f, None, (0, 0), 255); return ((f == 0) | (m > 0)), o.astype(np.float32), m > 0
def D(**k): return dict(w=2950, h=5900, s=S, **k)
def sec():
    out = []; seen = set()
    for i in range(len(PARTS)):
        V = verts(i)
        if V[:, 1].max() < 1.17 or nm(i) in seen: continue
        r = cutmask(i, X_CUT)
        if r is None: continue
        f, o, m = r
        if f.sum() < 900: continue
        seen.add(nm(i)); L = polys(f if nm(i) != "Skin" else m, o, 1.3, 60, 1.6)
        if L: out.append(dict(n=nm(i), k=kind(i), z=0, p=L))
    write(OUT + "/at_an_sec.js", "an_sec", D(parts=pack(out))); print(len(out))

def slim(P, drop=()): return [{k: v for k, v in d.items() if k not in drop} for d in P]
def deep():
    """what lies behind the plane: the inner face of the right half of the brain, the muscles and arches of the neck and back. half scale (1 unit = 0.2 mm)"""
    v = View(-90, 0, S / 2, (0, Y0 - .295, Z0 - .1475), 1475, 2950); clip = lambda C, i: C[:, 0] < X_CUT - .0005; up = lambda i: verts(i)[:, 1].max() > 1.2
    B = [i for i in range(len(PARTS)) if PARTS[i]["system"] == "nervous" and up(i) and verts(i)[:, 1].min() > 1.52 and not re.search("nerve|ganglion|chiasm|tract|canal", nm(i))] + find("^Tentorium|callosomarginal artery|pericallosal artery|medial occipital artery|medial frontobasal|splenial artery|^Third ventricle|^Fourth ventricle|lateral ventricle$|^Pituitary|^Pineal|septum of telen")
    write(OUT + "/at_an_brain.js", "an_brain", dict(w=v.w, h=v.h, s=v.s, parts=pack(slim(plate(list(dict.fromkeys(B)), v, clip=clip, fib=0, ao=(10., 14.)), ("r",)))))
    M = [i for i in range(len(PARTS)) if kind(i) in "mbt" and up(i) and re.search("vertebra|atlas|axis|trapezius|semispinalis|splenius|spinalis|rhomboid|serratus posterior|longissimus|obliquus capitis|rectus capitis post|levator scap|rotator|multifid|interspin|longus c|rib$|Occipital|parietal bone|Frontal bone", nm(i), re.I) and not re.search("Superior oblique|deltoid", nm(i))]
    P = [d for d in plate(M, v, clip=clip, fib=9., ao=(10., 14.)) if d["n"]]; write(OUT + "/at_an_back.js", "an_back", dict(w=v.w, h=v.h, s=v.s, parts=pack(slim(P, ("r", "t")))))
def mus():
    """under the skin of his left side: muscles, bones, vessels of head, neck, shoulder"""
    v = View(-90, 0, S * .4, (0, Y0 - .295, Z0 - .1475), 1180, 2360); up = [i for i in range(len(PARTS)) if verts(i)[:, 1].max() > 1.17 and verts(i)[:, 0].max() > -.002]
    ix = [i for i in up if kind(i) in "mtbcg" and not re.search("Superior oblique|Hair|ligament|raphe|membrane", nm(i))] + [i for i in up if re.search("^Left (facial|superficial temporal|external jugular|internal jugular|external carotid|common carotid|retromandibular|occipital) ?(artery|vein)$", nm(i), re.I)] + find("parotid gland|submandibular gland|Left eyeball|^Left sclera|^Left cornea|auricular|^Lip$")
    write(OUT + "/at_an_mus.js", "an_mus", dict(w=v.w, h=v.h, s=v.s, parts=pack(slim(plate(list(dict.fromkeys(ix)), v, fib=8., ao=(9., 12.)), ("r",)))))
from build import *                                            # the lobes of the lungs (from build_hb.py of the film JIAO QI V2): the room between ribs, heart and diaphragm, cut along the fissures
from skimage.measure import marching_cubes
from scipy.spatial import ConvexHull
from scipy.ndimage import gaussian_filter, map_coordinates
XM = {}
def add(name, system, V, F): PARTS.append(dict(name=name, system=system, chunk=-1)); i = len(PARTS) - 1; XM[i] = (np.asarray(V, float), np.asarray(F)); return i
def geo(i): return XM[int(i)] if int(i) in XM else mesh(i)
def dome(X, Z):
    """height of the upper face of the diaphragm over the floor plan"""
    import scipy.ndimage as nd
    V, F = mesh(find("^Diaphragm$")[0]); T = V[F]; w = np.array([(i, j, 6 - i - j) for i in range(7) for j in range(7 - i)]) / 6; a = np.einsum('ka,fab->fkb', w, T).reshape(-1, 3); h = X[1] - X[0]; D = np.full((len(X), len(Z)), -9.); ix = ((a[:, 0] - X[0]) / h).round().astype(int); iz = ((a[:, 2] - Z[0]) / h).round().astype(int); ok = (ix >= 0) & (ix < len(X)) & (iz >= 0) & (iz < len(Z)); np.maximum.at(D, (ix[ok], iz[ok]), a[ok, 1]); m = nd.binary_closing(D > 0, iterations=4); E = D[tuple(nd.distance_transform_edt(D < 0, return_distances=False, return_indices=True))]; return np.where(m, gaussian_filter(nd.median_filter(E, 5), 1.), -9.)
@functools.lru_cache(None)
def lobes(h=.0025):
    X, Y, Z = np.arange(-.150, .151, h), np.arange(1.090, 1.456, h), np.arange(-.135, .125, h); R = verts([i for i in BONES if re.search(r"(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) (rib|costal cart)|sternum|manubrium", PARTS[i]["name"], re.I)]); G = np.zeros((len(X), len(Y), len(Z)), np.float32); gx, gz = np.meshgrid(X, Z, indexing="ij")
    from matplotlib.path import Path
    H = []
    for j, y in enumerate(Y):                                             # the room inside the ribs
        q = R[np.abs(R[:, 1] - y) < .011][:, [0, 2]]
        if len(q) < 30: H.append(None); continue
        q = q[ConvexHull(q).vertices]; c = q.mean(0); H.append(q); e = q[1:].tolist() + [q[0].tolist()]; e = np.array(e); d = np.full(gx.shape, 1e9); 
        for a, b in zip(q, e): t = b - a; l = np.hypot(*t) + 1e-12; n = np.array([-t[1], t[0]]) / l; d = np.minimum(d, (gx - a[0]) * n[0] + (gz - a[1]) * n[1])
        G[:, j] = d - .0085                                                        # distance from the inner side of the ribs
    top = np.array([[(x - (.032 if x > 0 else -.032)), z + .022] for x in X for z in Z]).reshape(len(X), len(Z), 2); cup = 1.440 - 6.5 * (top[..., 0] ** 2 + top[..., 1] ** 2)     # the dome of the tip above the first rib
    for j, y in enumerate(Y): G[:, j] = np.minimum(G[:, j], (cup - y) * .7)
    D = dome(X, Z); import scipy.ndimage as nd
    under = Y[None, :, None] < D[:, None, :] - .020 * np.clip((Z[None, None, :] + .01) / .03, 0, 1); G = np.minimum(G, nd.distance_transform_edt(~under) * h - .003)
    hv = verts(HEART + WALL + [i for i in GREAT if re.search("aorta|vena cava|trunk", PARTS[i]["name"], re.I)] + find("^(Trachea|Left main bronchus|Right main bronchus)$")); occ = np.zeros(G.shape, bool); q = ((hv - [X[0], Y[0], Z[0]]) / h).round().astype(int); ok = ((q >= 0) & (q < G.shape)).all(1); occ[tuple(q[ok].T)] = 1; far = nd.distance_transform_edt(~nd.binary_closing(occ, iterations=5)) * h; G = np.minimum(G, far - .004)
    vv = verts([i for i in BONES if re.search("thoracic vertebra", PARTS[i]["name"], re.I)]); occ[:] = 0; q = ((vv - [X[0], Y[0], Z[0]]) / h).round().astype(int); ok = ((q >= 0) & (q < G.shape)).all(1); occ[tuple(q[ok].T)] = 1; far = nd.distance_transform_edt(~nd.binary_closing(occ, iterations=4)) * h; G = np.minimum(G, far - .004)
    L = lungs(); xx, yy = np.meshgrid(X, Y, indexing="ij"); out = {}
    for S, sg in (("R", -1), ("L", 1)):
        P = L[S]; pd = np.full(xx.shape, 1e9); E = np.roll(P, -1, 0)
        for a, b in zip(P, E): t = b - a; u = np.clip(((xx - a[0]) * t[0] + (yy - a[1]) * t[1]) / (t @ t), 0, 1); pd = np.minimum(pd, np.hypot(xx - a[0] - u * t[0], yy - a[1] - u * t[1]))
        ins = Path(P).contains_points(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape); sd = np.where(ins, pd, -pd); g = G.copy(); g = np.minimum(g, (sg * X - .010)[:, None, None])
        for k, z in enumerate(Z):
            w = float(np.clip((z - .010) / .030, 0, 1)); g[:, :, k] = np.minimum(g[:, :, k], sd + (1 - w) * .055)      # its border as drawn in front; behind, it reaches lower and further in
            g[:, :, k] = np.minimum(g[:, :, k], (Y - (1.158 + .16 * min(z, 0)) + .0008 * 0)[None, :] * .8)
        op = nd.binary_opening(g > 0, iterations=1); lb, nl = nd.label(op); keep = lb == (1 + np.argmax(nd.sum(op, lb, range(1, nl + 1)))); g = np.where(nd.binary_dilation(keep, iterations=1), g, np.minimum(g, -.001)); g = nd.grey_closing(np.clip(g, -.02, .02), 5); g = gaussian_filter(g, 1.5); zz = Z[None, None, :]; YY = Y[None, :, None]; XX = X[:, None, None]; w = .0025 * np.sin(XX * 95 + zz * 40) + .0015 * np.sin(zz * 130); ob = (YY - (1.288 - .98 * zz) + w) * .714; hz = YY - (1.296 + .10 * zz) + .003 * np.sin(XX * 70 + 1); gp = .0011
        for nm, c in ({"Superior lobe of right lung": np.minimum(ob, hz) - gp, "Middle lobe of right lung": np.minimum(ob, -hz) - gp, "Inferior lobe of right lung": -ob - gp} if S == "R" else {"Superior lobe of left lung": ob - gp, "Inferior lobe of left lung": -ob - gp}).items():
            f = gaussian_filter(np.minimum(g, c), .8); V, F, _, _ = marching_cubes(f, 0); V = V * h + [X[0], Y[0], Z[0]]; out[nm] = (V, F[:, ::-1])
    return out
def lungparts():
    if not any("lobe" in PARTS[i]["name"] for i in XM):
        for n, (V, F) in lobes().items(): add(n, "respiratory", V, F)
    return [i for i in XM if "lobe" in PARTS[i]["name"]]
def chest():
    """the chest from the front, he is turned a little to the left of the picture (as in the section): 1 unit = 0.2 mm. lungs, windpipe with bronchi, vessels of the lungs, heart and great vessels, ribs and spine behind"""
    v = View(-24, 0, S / 2, (.004, 1.330, 0), 1560, 1900); OUT_ = OUT + "/at_an_"; N = len(PARTS); L = lungparts(); K = dict(geo=geo, fib=0, ao=(16., 24.)); sl = lambda P: slim(P, ("r", "l")); wr = lambda n, P, **k: write(OUT_ + n + ".js", "an_" + n, dict(w=v.w, h=v.h, s=v.s, parts=pack(P), **k))
    wr("lung", slim(plate(L, v, **K), ("r",)))
    air = [i for i in AIR if i < N]; lar = list({nm(i): i for i in find("^(Cricoid cartilage|Thyroid cartilage|Hyoid bone|(Left|Right) thyrohyoid membrane|Median (thyrohyoid|cricothyroid) ligament|(Straight|Oblique) part of (left|right) cricothyroid|(Left|Right) thyrohyoid|.*thyroid gland.*)$")}.values()); print([nm(i) for i in lar]); wr("tree", slim(plate(air + lar, v, **K), ("r",)))
    PV = [i for i in range(N) if PARTS[i]["system"] in ("arterial", "venous") and re.search("pulmon|segmental (artery|vein)|lingular|basal|lobar", nm(i), re.I) and not re.search("hepat|renal|portal", nm(i), re.I)]; wr("lves", slim(plate(PV, v, **K), ("r", "l", "h")))
    G = WALL + CORA + CORV + [i for i in GREAT if not re.search("iliac|renal|abdominal", nm(i), re.I)] + find("^Esophagus$"); wr("heart", slim(plate(G, v, **K), ("r",)))
    R = [i for i in BONES if re.search("rib$|thoracic vertebra|costal cart", nm(i), re.I)]; wr("ribs", slim(plate(R, v, clip=lambda C, i: C[:, 2] < .0, **K), ("r", "h")))
    Rf = [i for i in BONES if re.search("rib$|costal cart", nm(i), re.I)]; wr("ribf", slim(plate(Rf, v, clip=lambda C, i: (np.abs(C[:, 0]) > .108) & (C[:, 2] > -.045), **K), ("r",))); f = OUT_ + 'ribs.js'; t = open(OUT_ + 'ribf.js').read(); open(f, 'a').write(t[t.index('AT.an_ribf'):]); os.remove(OUT_ + 'ribf.js')       # the near flanks of the cage: the lungs slide under them
    A = [verts(i) for i in find("^Trachea$")][0]; ax = [v(A[np.abs(A[:, 1] - y) < .004].mean(0))[:2].round().tolist() for y in np.linspace(1.36, 1.455, 9)]; print("windpipe", ax)
ALL = dict(sec=sec, deep=deep, mus=mus, chest=chest)
if __name__ == "__main__":
    for n in sys.argv[1:] or list(ALL): t = time.time(); ALL[n](); print(n, round(time.time() - t), "s", flush=True)
