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
ALL = dict(sec=sec, deep=deep, mus=mus)
if __name__ == "__main__":
    for n in sys.argv[1:] or list(ALL): t = time.time(); ALL[n](); print(n, round(time.time() - t), "s", flush=True)
