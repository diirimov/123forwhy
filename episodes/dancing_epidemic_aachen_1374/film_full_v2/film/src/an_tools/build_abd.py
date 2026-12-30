"""AACHEN 1374, the room of the belly from the front: python3 build_abd.py -> ../data/at_ab_belly.js
org: the organs as they lie (visible shapes with drawn shadows), rg / al: strokes round and along the gut, over liver and stomach, v their tone, tm a small map of tone; ob: the oblique muscles with their fibres; loops: middles of the loops of the small gut in their order, for the wave that runs through them; ribs: the arch of the ribs"""
import sys, os, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body import *
from vector import *
OUT = os.environ.get("OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../data")); S = 2900
VW = View(yaw=0, s=S, c=(0, 1.055, 0), w=1240, h=1300); L_ = np.array((-.45, .60, .66)); L_ /= np.linalg.norm(L_)
O = find(r"^Hepatovenous segment|^Caudate lobe of liver|^Gallbladder$|^Stomach$|colon$|^Appendix$|jejunum|part of ileum|^Spleen$|^Duodenum$|^Rectum$|^Parenchyma of pancreas|^Mesentery of small|^Transverse mesocolon")
LIV = [i for i in O if re.search("Hepato|Caudate lobe", PARTS[i]["name"])]
idm, zb, n = buffers(O, VW); LI = LIV[0] + 1; idm = np.where(np.isin(idm, np.array(LIV) + 1), LI, idm); fg = idm > 0
n = np.stack([cv2.GaussianBlur(n[..., a].astype(np.float32), (0, 0), 3.4) for a in range(3)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; z = np.where(fg, zb, 0); f = lambda s: cv2.GaussianBlur(z.astype(np.float32), (0, 0), s) / np.maximum(cv2.GaussianBlur(fg.astype(np.float32), (0, 0), s), 1e-3); occ = np.clip((f(13) - z) / 16., -.6, 1.) * fg; tone = n @ L_ - .50 * np.maximum(occ, 0) - .10 * np.minimum(occ, 0)
q = lambda M, p: M[np.clip(p[:, 1].round().astype(int), 0, M.shape[0] - 1), np.clip(p[:, 0].round().astype(int), 0, M.shape[1] - 1)]; dig = lambda p: "".join(str(int(v)) for v in np.clip((q(tone, p) + .45) / 1.45 * 9.99, 0, 9))
def field_lines(m, dx, dy, sep, minl, step, seed=1):
    dx, dy = (cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2.4).astype(np.float64) for a in (dx, dy)); o = np.random.default_rng(seed).permutation(np.flatnonzero(m.ravel()))[:60000]; pts, st = trace(m, dx, dy, sep, minl, o); st = np.r_[st, len(pts)]; K = []
    for a, b in zip(st[:-1], st[1:]):
        p = pts[a:b]; T = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        if T[-1] < minl: continue
        k = max(3, int(T[-1] / step)); t = np.linspace(0, T[-1], k); K.append(np.stack([np.interp(t, T, p[:, 0]), np.interp(t, T, p[:, 1])], 1))
    return K
org, RG, AL = [], [], []; sg = lambda nm: "liver" if "Hepato" in nm else "small" if re.search("jejunum|ileum", nm) else "colon" if re.search("colon|Appendix|Rectum", nm) else "stomach" if re.search("Stomach|Duoden", nm) else "mes" if "Mes" in nm or "meso" in nm else "gall" if "Gall" in nm else "spleen" if "Spleen" in nm else "pan"
for i in np.unique(idm):
    if not i: continue
    m = idm == i
    if m.sum() < 400: continue
    nm = PARTS[i - 1]["name"]; k = sg(nm); org.append(dict(n=nm, k=k, z=float(zb[m].mean()), p=polys(m, np.zeros(2, np.float32), .7, 260), s=polys(m & (tone < .34), np.zeros(2, np.float32), .9, 30, 1.6), d=polys(m & (tone < .02), np.zeros(2, np.float32), .9, 30, 1.6), h=polys(m & (tone > .84), np.zeros(2, np.float32), .9, 30, 1.6))); er = cv2.erode(m.astype(np.uint8), np.ones((3, 3))) > 0
    if m.sum() < 300: continue
    if k in ("small", "colon", "stomach"): RG += field_lines(er, n[..., 0], -n[..., 1], 6.0 if k != "stomach" else 7.5, 12, 7); AL += field_lines(er, n[..., 1], n[..., 0], 9, 26, 11, 2)
    elif k in ("liver", "spleen"): AL += field_lines(er, np.full(m.shape, .8) + n[..., 1], np.full(m.shape, -.35) + n[..., 0], 8, 40, 12, 3)
    else: AL += field_lines(er, n[..., 0], -n[..., 1], 8, 16, 9, 4)
org.sort(key=lambda d: d["z"]); c = 6; dn = cv2.resize(tone.astype(np.float32), (VW.w // c, VW.h // c), interpolation=cv2.INTER_AREA); tm = base64.b64encode(np.clip((dn + .45) / 1.45 * 255, 0, 255).astype(np.uint8).tobytes()).decode()
order = ["Proximal part of jejunum", "Middle part of jejunum", "Distal part of jejunum", "Proximal part of ileum", "Middle part of ileum", "Distal part of ileum"]; loops = []
for k, nm in enumerate(order):
    ix = find("^" + nm + "$"); C = [verts(i).mean(0) for i in ix]; R = [np.ptp(VW(verts(i))[:, :2], axis=0).max() / 2 for i in ix]; left = list(range(len(ix))); cur = min(left, key=lambda j: np.linalg.norm(C[j] - (np.array(loops[-1][3]) if loops else np.array([.03, 1.09, .03]))))
    while left:
        left.remove(cur); P = VW(C[cur]); loops.append([float(P[0]), float(P[1]), float(R[cur]), C[cur].tolist()])
        if left: cur = min(left, key=lambda j: np.linalg.norm(C[j] - C[cur]))
ob = plate(find("^(Left|Right) external oblique$"), VW, fib=6.5, ao=(12., 1e9), light=tuple(L_), rim=(.9, .2, -.05)); RIB = plate(find(r"^(Left|Right) (sixth|seventh|eighth|ninth|tenth) (rib|costal cartilage)$|hip bone$|^Left hip bone|^Right hip bone"), VW, fib=0, light=tuple(L_)); la = plate(find("^Linea alba$"), VW, fib=0, light=tuple(L_))
data = dict(w=VW.w, h=VW.h, s=S, parts=pack(org), ob=pack(ob), la=pack(la), rib=pack(RIB), rg=[enc(RG), [dig(p) for p in RG]], al=[enc(AL), [dig(p) for p in AL]], tm=dict(c=c, w=VW.w // c, h=VW.h // c, d=tm), sil=enc(polys(fg, np.zeros(2, np.float32), .8, 400, 1.)), loops=[[round(a, 1) for a in l[:3]] for l in loops])
print(len(org), len(RG), len(AL), len(loops), [len(d.get("f", [])) for d in ob]); write(os.path.join(OUT, "at_ab_belly.js"), "ab_belly", data)
