"""python3 build_mo.py [open ecor leg] : the plates of the last chapter (M2-M4), written to ../../src/data/at_mo_<name>.js. Same body, same helpers as build.py
open: the front man with his chest and belly laid open (breastbone, rib cartilages, wall of the trunk taken off; ribs cut at the side), without skull. ecor: the muscle man of the front, neck without its skin muscle, belly wall open in the middle (the straight muscle is painted by hand). leg: right lower leg and foot from its inner side"""
from build import *
NM = lambda i: PARTS[i]["name"]
FRONT = lambda: View(0, 0, 2400, (0, .862, 0), 1720, 4260)
SKULL = re.compile("occipital|temporal bone|parietal|sphenoid|frontal bone|mandible|maxilla|zygomatic|nasal bone|vomer|ethmoid|palatine|lacrimal|concha|hyoid", re.I)
def open_():
    v = FRONT(); wall = re.compile("papillary|pectoralis|oblique|transversus|linea alba|platysma|serratus|rectus (abd|sup|inf)|(lateral|medial|inferior|superior) rectus|levator palp|palati|perineal|sphincter|coccyg|puborect|transversus thor|costarum|semispin|longissimus|digastric|stylohyoid|longus capitis|Trochlea", re.I); fr = re.compile("sternum|xiphoid|manubrium|costal cartilage", re.I); rib = re.compile("rib$|intercostal", re.I); ab = re.compile("tensor fasciae|iliotibial|gluteus", re.I)
    ix = [i for i in MUSC + SINEW + BONES if not wall.search(NM(i)) and not fr.search(NM(i)) and not SKULL.search(NM(i)) and not ab.search(NM(i))]
    def clip(C, i):
        if not rib.search(NM(i)): return np.ones(len(C), bool)
        return C[:, 2] < -.004 - .10 * np.maximum(0, C[:, 1] - 1.36)                  # the cut runs down his side
    write(OUT + "/at_mo_open.js", "mo_open", D(v, parts=T(ix, v, fib=8, clip=clip)))
def ecor():
    v = FRONT(); no = re.compile("papillary|platysma|perineal|sphincter|palati|linea alba|puborect", re.I); ob = re.compile("external oblique", re.I)
    clip = lambda C, i: np.abs(C[:, 0]) > np.interp(C[:, 1], [.96, 1.02, 1.12, 1.20], [.045, .070, .082, .088]) if ob.search(NM(i)) else np.ones(len(C), bool)
    write(OUT + "/at_mo_ecor.js", "mo_ecor", D(v, parts=T([i for i in MUSC + SINEW + BONES if not no.search(NM(i)) and not SKULL.search(NM(i))], v, fib=8, clip=clip)))
RIB = re.compile("rib$", re.I); FR = re.compile("sternum|xiphoid|manubrium|costal cartilage", re.I); CUT = lambda C: C[:, 2] < -.004 - .10 * np.maximum(0, C[:, 1] - 1.36)
def skel():
    """the skeleton without the front of the rib cage and without the skull; the skull; the front of the cage: three plates that lie one on the other"""
    v = FRONT(); B = [i for i in BONES + TEETH if not FR.search(NM(i))]; sk = [i for i in B if SKULL.search(NM(i)) or i in TEETH]; write(OUT + "/at_mo_skel.js", "mo_skel", D(v, parts=T([i for i in B if i not in sk], v, clip=lambda C, i: CUT(C) if RIB.search(NM(i)) else np.ones(len(C), bool)))); write(OUT + "/at_mo_skull.js", "mo_skull", D(v, parts=T(sk, v)))
    write(OUT + "/at_mo_cage.js", "mo_cage", D(v, parts=T([i for i in BONES if RIB.search(NM(i)) or FR.search(NM(i))], v, clip=lambda C, i: ~CUT(C) if RIB.search(NM(i)) else np.ones(len(C), bool))))
def leg():
    """his right leg below the knee and the foot, from the inner side (toes to the left, the foot turned toward us so that its toes lie side by side, as in the first picture of the film); calf muscles taken off (they are painted by hand behind the nerve): shin bone, deep muscles, tendons behind the inner ankle, vessels, nerve"""
    v = View(-86, 9, 4000, (-.085, .27, .02), 1700, 2450); B, M, S, X = LEG(BONES), LEG(MUSC), LEG(SINEW), LEG(LIMBV); no = re.compile("gastrocnemius|soleus|abductor hallucis|flexor digitorum brevis|sartorius|gracilis|semitend|semimemb|adductor magn|adductor long|adductor brev|vastus|rectus|biceps fem|iliotib|popliteus|plantaris|calcaneal tendon|interosse|lumbrical|flexor hallucis brevis|opponens|digiti minimi", re.I)
    an = verts(find("^Right talus$")).mean(0); th = np.radians(36.); R = np.array([[np.cos(th), 0, np.sin(th)], [0, 1, 0], [-np.sin(th), 0, np.cos(th)]])
    def turn(P): P = np.asarray(P, float); k = np.clip((.125 - P[..., 1]) / .07, 0, 1); k = (k * k * (3 - 2 * k))[..., None]; return P * (1 - k) + ((P - an) @ R.T + an) * k
    class G:
        def __call__(s_, i): V, F = mesh(i); return turn(V), F
    g = G(); ms = [i for i in M + S if not no.search(NM(i))]; own = lambda o: o["side"] == -1 and o["p"][:, 1].max() < .75 and o["p"][:, 0].max() < .02; n = nv(v, B, move=turn, keep=own, geo=g)
    mk = {}
    for q, t in enumerate("big second third fourth little".split()):
        f = lambda rx: v(turn(verts(find(rx)))); P = f(f"^Proximal phalanx of right {t} toe$"); Dp = f(f"^Distal phalanx of right {t} toe$"); mk[t] = [round(float(a)) for a in (*P[np.argsort(P[:, 0])[-40:]].mean(0)[:2], *Dp[np.argsort(Dp[:, 0])[:40]].mean(0)[:2])]
    mk["talus"] = [round(float(a)) for a in v(an)[:2]]; mk["heel"] = [round(float(a)) for a in v(turn(verts(find("^Right calcaneus$")))).max(0)[:2]]
    lc = lambda C, i: (C[:, 0] < -.012) & (C[:, 1] < .62); write(OUT + "/at_mo_leg.js", "mo_leg", D(v, parts=T_(B, ms, v, g), sil=enc(outline(find("^Skin$"), v, g, clip=lc)), marks=mk)); write(OUT + "/at_mo_legv.js", "mo_legv", D(v, parts=T(X, v, geo=g), nerves=n)); RAY = "First Second Third Fourth Fifth".split(); rays = []
    for q, t in reversed(list(enumerate("big second third fourth little".split()))):
        ix = find(f"^Right {RAY[q].lower()} metatarsal bone$|phalanx of right {t} toe$"); w = View(-86, 9, 4000, (-.085, .27, .02), 1700, 2450)
        for d in T(ix, w, geo=g): d["ray"] = t; rays.append(d)
    write(OUT + "/at_mo_rays.js", "mo_rays", D(v, parts=rays)); print(mk, len(n))
def T_(B, ms, v, g): return T(B + ms, v, geo=g, fib=9)
ALLM = dict(leg=leg, open=open_, ecor=ecor, skel=skel)
if __name__ == "__main__":
    for n in sys.argv[1:] or list(ALLM): t = time.time(); ALLM[n](); print(n, round(time.time() - t), "s")
