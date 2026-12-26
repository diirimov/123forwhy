"""python3 build_na.py : the plates of the climb from the foot to the heart (shot A1): the man turned 36 degrees to HIS right and seen a little from above, so that the right foot lies in profile from its inner side and the heart stands free.
at_na_body  feet to neck, 2400 px = 1 m: his right leg and arm are laid open (deep muscles, limb vessels), his left ones still wear their surface muscles; the wall of the belly is taken away
at_na_foot  the right foot and lower leg, 4800 px = 1 m;  at_na_chest  the chest, 5000 px = 1 m: org (heart, great vessels, bronchi, diaphragm), back (spine, the ribs behind), ribs (the ribs, cartilages, breastbone and collar bones in front of the heart)
Every plate has x0, h0: the body point (cm, x to the right of the picture, h up from the ground on the paper) of its upper left corner."""
from build import *
YAW, PIT = -36, 6; C0 = (0, .73, 0)
def V(cx, ch, s, w, h):
    """a view whose middle is the paper point (cx, ch) in metres of the common projection"""
    v = View(YAW, PIT, s, C0, w, h); c = np.array(C0) + v.R.T @ np.array([cx, ch, 0.]); return View(YAW, PIT, s, c, w, h)
def frame(cx, ch, s, w, h): return dict(x0=round((cx - w / 2 / s) * 100, 3), h0=round((ch + h / 2 / s + .73) * 100, 3), cm=s / 100)
side = lambda i: "left" if re.search("left", PARTS[i]["name"], re.I) else "right" if re.search("right", PARTS[i]["name"], re.I) else ("left" if verts(i)[:, 0].mean() > .01 else "right" if verts(i)[:, 0].mean() < -.01 else "mid")
limb = lambda i: verts(i)[:, 1].mean() < .92 or abs(verts(i)[:, 0].mean()) > .15
SKN = find("^Skin$")
class Geo:
    """meshes for the plates: vessels that run on into each other are one piece (no ring of ink where two names meet), and structures can be cut along a smooth surface f(points) > 0 instead of triangle by triangle"""
    def __init__(g, groups=(), f=None): g.gr = {q[0]: q for q in groups}; g.f = f; g.c = {}
    def drop(g, ix): out = {i for q in g.gr.values() for i in q[1:]}; return [i for i in dict.fromkeys(ix) if i not in out]
    def __call__(g, i):
        i = int(i)
        if i not in g.c:
            L = [mesh(k) for k in g.gr.get(i, [i])]; o = np.cumsum([0] + [len(V) for V, _ in L]); V = np.concatenate([V for V, _ in L]); F = np.concatenate([F + a for (_, F), a in zip(L, o)]); g.c[i] = (V, F) if g.f is None else cut(V, F, g.f(V, i))
        return g.c[i]
def cut(V, F, h):
    V = list(map(tuple, V)); n0 = len(V); O = []; E = {}
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in E: t = h[a] / (h[a] - h[b]); E[k] = len(V); V.append(tuple(np.array(V[a]) + (np.array(V[b]) - np.array(V[a])) * t))
        return E[k]
    for t in F:
        p = [j for j in range(3) if h[t[j]] > 0]
        if len(p) == 3: O.append(tuple(t))
        elif len(p) == 1: a, b, c = t[p[0]], t[(p[0] + 1) % 3], t[(p[0] + 2) % 3]; O.append((a, mid(a, b), mid(a, c)))
        elif len(p) == 2: q = 3 - sum(p); c, a, b = t[q], t[(q + 1) % 3], t[(q + 2) % 3]; m1, m2 = mid(a, c), mid(b, c); O += [(a, b, m2), (a, m2, m1)]
    return np.array(V, float), np.array(O if O else np.zeros((0, 3)), int).reshape(-1, 3)
grp = lambda rx, sy=None: find(rx, sy)
GRP = [q for q in (grp("^(Arch of aorta|Ascending aorta|Descending thoracic aorta|Descending aorta|Abdominal aorta|Brachiocephalic artery|(Left|Right) common carotid artery|(Left|Right) subclavian artery|(Left|Right) common iliac artery|(Left|Right) external iliac artery|(Left|Right) renal artery)$"), grp("^(Pulmonary trunk|Trunk of (left|right) pulmonary artery|(Left|Right) pulmonary artery)$"), grp("^(Superior vena cava|(Left|Right) brachiocephalic vein|(Left|Right) subclavian vein|(Left|Right) internal jugular vein)$"), grp("^(Inferior vena cava|(Left|Right) common iliac vein|(Left|Right) external iliac vein|(Left|Right) renal vein)$")) if q]
def body():
    cx, ch, s, w, h = 0., .02, 2400, 1720, 3800; v = V(cx, ch, s, w, h); F = frame(cx, ch, s, w, h); shallow = [i for i in MUSC + SINEW if i not in DEEP and side(i) == "left" and limb(i)]; calf = [i for i in MUSC + SINEW if i not in DEEP and side(i) == "right" and re.search("soleus|calcaneal|gastrocnemius|tibialis anterior|extensor digitorum longus", PARTS[i]["name"], re.I)]
    ix = [i for i in DEEP if not re.search("intercostal|diaphragm|subcostal", PARTS[i]["name"], re.I)] + [i for i in BONES if not re.search("rib$|costal cart|sternum|manubrium|xiphoid", PARTS[i]["name"], re.I)] + LIMBV + GREAT + shallow + calf; G = Geo(GRP)
    write(OUT + "/at_na_body.js", "na_body", D(v, **F, parts=T(G.drop(ix), v, fib=7, geo=G), sil=enc(outline(SKN, v)), nerves=nv(v, ix, keep=lambda o: True)))
def foot():
    cx, ch, s, w, h = -.085, -.535, 4800, 1700, 2300; v = V(cx, ch, s, w, h); F = frame(cx, ch, s, w, h); B = LEG(BONES); M = [i for i in LEG(MUSC) + LEG(SINEW) if i in DEEP or re.search("soleus|calcaneal|gastrocnemius|tibialis anterior|extensor digitorum longus", PARTS[i]["name"], re.I)]; ix = B + M + LEG(LIMBV)
    write(OUT + "/at_na_foot.js", "na_foot", D(v, **F, parts=T(ix, v, fib=9), sil=enc(outline(SKN, v, clip=lambda C, i: C[:, 0] < -.002)), nerves=nv(v, ix, keep=lambda o: o["side"] == -1)))
def chest():
    cx, ch, s, w, h = .0, .555, 5000, 2300, 2700; v = V(cx, ch, s, w, h); F = frame(cx, ch, s, w, h); R = [i for i in BONES if re.search("rib|sternum|manubrium|xiphoid|costal|clavicle|scapula|thoracic vertebra|cervical vertebra|thoracic.*disk|disk of .*(thoracic|cervical)|disc|sacrum", PARTS[i]["name"], re.I)]; vd = v.R[2] * [1, 0, 1]; RIB = {i for i in R if re.search("rib|costal", PARTS[i]["name"], re.I)}; FR = {i for i in R if re.search("sternum|manubrium|xiphoid|clavicle", PARTS[i]["name"], re.I)}
    def f(V, i):
        """> 0: in front of the heart and the lungs"""
        if i in FR: return np.ones(len(V))
        if i not in RIB: return -np.ones(len(V))
        d = V @ vd; x, z = V[:, 0], V[:, 2]; h = d + .032 if side(i) == "left" else np.maximum(np.minimum(d + .12, z + .022), d + .03); h = np.minimum(h, np.maximum(np.abs(x) - .062, z)); return np.minimum(h, z - .02) if re.search("^Right (eighth|ninth|tenth|eleventh|twelfth) rib", PARTS[i]["name"]) else h
    GF, GB, GO = Geo(f=f), Geo(f=lambda V, i: -f(V, i)), Geo(GRP)
    CR = [i for i in R if re.search("rib|sternum|manubrium|xiphoid|costal|clavicle", PARTS[i]["name"], re.I)]; org = [i for i in ORG if "Diaphragm" in PARTS[i]["name"]] + GREAT + WALL + CORA + CORV + [i for i in AIR if re.search('trachea', PARTS[i]['name'], re.I)]
    m, _, _ = buffers([i for i in CR if "lavicle" not in PARTS[i]["name"]], v); K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)); m = cv2.resize((m > 0).astype(np.uint8), None, fx=.25, fy=.25); m = np.pad(m, 80); m = cv2.erode(cv2.morphologyEx(m, cv2.MORPH_CLOSE, K), np.ones((3, 3), np.uint8))[80:-80, 80:-80]; cage = [q * 4 for q in polys(m > 0, np.zeros(2, np.float32), .8, 400, 2.)]
    write(OUT + "/at_na_chest.js", "na_chest", D(v, **F, parts=[], cage=enc(cage), ribs=T(CR, v, geo=GF), back=T(R, v, geo=GB), org=T(GO.drop(org), v, fib=9, geo=GO), air=T([i for i in AIR if not re.search('trachea', PARTS[i]['name'], re.I)], v), sil=enc(outline(SKN, v)), hsil=enc(outline(WALL, v)), nerves=nv(v, [], keep=lambda o: re.search("vagus|phrenic|inter|cord|plexus|sympath", o["n"]))))
ALL = dict(body=body, foot=foot, chest=chest)
if __name__ == "__main__":
    for n in sys.argv[1:] or ALL: t = time.time(); ALL[n](); print(n, round(time.time() - t), "s")
